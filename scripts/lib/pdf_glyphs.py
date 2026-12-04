"""Read positioned glyphs from horizontal, embedded-font PDF text.

This extracts drawn glyph identities, not an Arabic Unicode transcription.
Only pypdf and fontTools are required; neither is an application dependency.
"""
from copy import deepcopy
from dataclasses import dataclass
from io import BytesIO
import hashlib
import math

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from pypdf.generic import ContentStream, TextStringObject

IDENTITY = (1, 0, 0, 1, 0, 0)


def multiply(left, right):
    a, b, c, d, e, f = left
    g, h, i, j, k, l = right
    return (a*g+c*h, b*g+d*h, a*i+c*j, b*i+d*j, a*k+c*l+e, b*k+d*l+f)


def move(matrix, x, y):
    return multiply(matrix, (1, 0, 0, 1, x, y))


def byte_string(value):
    return value.original_bytes if isinstance(value, TextStringObject) else bytes(value)


@dataclass
class State:
    ctm: tuple = IDENTITY
    font: str = ""
    size: float = 1
    char_space: float = 0
    word_space: float = 0
    horizontal: float = 1
    leading: float = 0
    rise: float = 0
    color: tuple = (0, 0, 0)
    color_space: str = "/DeviceGray"
    render_mode: int = 0
    opacity: float = 1


class Font:
    def __init__(self, value, metadata_font=None):
        value = value.get_object()
        self.name = str(value['/BaseFont']).lstrip('/')
        self.family = self.name.split('+', 1)[-1]
        self.composite = value.get('/Subtype') == '/Type0'
        self.widths = {}
        self.cid_map = None
        self.default_width = 0
        if self.composite:
            if value.get('/Encoding') != '/Identity-H':
                raise ValueError(f'Unsupported composite encoding: {self.name}')
            descendant = value['/DescendantFonts'][0].get_object()
            self.default_width = float(descendant.get('/DW', 1000))
            widths = descendant.get('/W', [])
            i = 0
            while i < len(widths):
                start = int(widths[i]); following = widths[i + 1]; i += 2
                if isinstance(following, list):
                    self.widths.update((start + n, float(w)) for n, w in enumerate(following))
                else:
                    end = int(following); width = float(widths[i]); i += 1
                    self.widths.update((n, width) for n in range(start, end + 1))
            descriptor = descendant['/FontDescriptor'].get_object()
            cid_map = descendant.get('/CIDToGIDMap')
            if cid_map is not None and cid_map != '/Identity':
                self.cid_map = cid_map.get_object().get_data()
        else:
            descriptor = value.get('/FontDescriptor', {}).get_object() if value.get('/FontDescriptor') else {}
            first = int(value.get('/FirstChar', 0))
            self.widths = {first + i: float(w) for i, w in enumerate(value.get('/Widths', []))}
            self.default_width = float(descriptor.get('/MissingWidth', 0))
        data = descriptor.get('/FontFile2')
        self.data = data.get_object().get_data() if data else None
        self.metadata_fallback = False
        if self.data is None and not self.composite and self.family == 'TimesNewRomanPSMT' and metadata_font:
            # Only ordinary chapter metadata may use an explicitly supplied font.
            self.data = metadata_font
            self.metadata_fallback = True
        self.font = TTFont(BytesIO(self.data)) if self.data else None
        self.identity = hashlib.sha256(self.data).hexdigest()[:16] if self.data else self.family
        self.glyphs = self.font.getGlyphSet() if self.font else None
        self.order = self.font.getGlyphOrder() if self.font else None
        self.cmap = self.font.getBestCmap() or {} if self.font else {}
        self.cache = {}

    def codes(self, value):
        data = byte_string(value)
        if self.composite:
            if len(data) % 2:
                raise ValueError('Truncated Identity-H character code')
            return [int.from_bytes(data[i:i + 2], 'big') for i in range(0, len(data), 2)]
        return list(data)

    def glyph_id(self, code):
        if self.composite:
            if self.cid_map is None:
                return code
            offset = code * 2
            if offset + 2 > len(self.cid_map):
                raise ValueError('CID is outside its glyph map')
            return int.from_bytes(self.cid_map[offset:offset + 2], 'big')
        # Simple fonts use their encoding, not Identity-H glyph numbers.
        name = self.cmap.get(code) or self.cmap.get(code + 0xF000)
        if name is None:
            if code == 32:
                return None
            raise ValueError(f'No simple-font mapping for {self.family}:{code}')
        return self.font.getGlyphID(name)

    def outline(self, code):
        if self.metadata_fallback and code not in b' ()0123456789*':
            # Never substitute a font for Quranic letters or recitation marks.
            return {'unavailable': True}
        if self.font is None:
            if code == 32:
                return None
            return {'unavailable': True}
        gid = self.glyph_id(code)
        if gid is None:
            return None
        if gid not in self.cache:
            if gid <= 0 or gid >= len(self.order):
                raise ValueError(f'Invalid source glyph {self.family}:{gid}')
            glyph = self.glyphs[self.order[gid]]
            scale = 1000 / self.font['head'].unitsPerEm
            path = SVGPathPen(self.glyphs)
            glyph.draw(TransformPen(path, (scale, 0, 0, scale, 0, 0)))
            bounds = BoundsPen(self.glyphs)
            glyph.draw(TransformPen(bounds, (scale, 0, 0, scale, 0, 0)))
            self.cache[gid] = {
                'id': f'{self.identity}-{gid}', 'gid': gid,
                'path': path.getCommands(), 'bounds': bounds.bounds,
            } if bounds.bounds else None
        return self.cache[gid]


class Document:
    def __init__(self, reader, metadata_font=None):
        self.reader = reader
        self.fonts = {}
        self.metadata_font = metadata_font

    def page(self, number):
        page = self.reader.pages[number - 1]
        if page.get('/Rotate', 0):
            raise ValueError('Rotated source pages require an explicit transform')
        height = float(page.mediabox.height)
        resources = page['/Resources']
        fonts = {}
        for key, reference in resources.get('/Font', {}).items():
            value = reference.get_object()
            identity = (getattr(reference, 'idnum', None), str(value.get('/BaseFont')))
            if identity not in self.fonts:
                self.fonts[identity] = Font(value, self.metadata_font)
            fonts[str(key)] = self.fonts[identity]
        state = State()
        stack = []
        text_matrix = line_matrix = IDENTITY
        result = []

        def show(value):
            nonlocal text_matrix
            font = fonts[state.font]
            for code in font.codes(value):
                matrix = multiply(state.ctm, move(text_matrix, 0, state.rise))
                outline = font.outline(code)
                advance = font.widths.get(code, font.default_width) / 1000 * state.size + state.char_space
                if code == 32 and not font.composite:
                    advance += state.word_space
                result.append({
                    'font': font.family, 'fontIdentity': font.identity, 'code': code,
                    'gid': font.glyph_id(code) if font.font and not (outline and outline.get('unavailable')) else None,
                    'outline': outline, 'x': matrix[4], 'y': height - matrix[5],
                    'matrix': (matrix[0] * state.size * state.horizontal, matrix[1] * state.size * state.horizontal,
                               matrix[2] * state.size, matrix[3] * state.size),
                    'color': state.color, 'mode': state.render_mode, 'opacity': state.opacity,
                    'space': code == 32 and not font.composite,
                    'advance': advance * state.horizontal * matrix[0],
                })
                text_matrix = move(text_matrix, advance * state.horizontal, 0)

        for args, op in ContentStream(page.get_contents(), self.reader).operations:
            values = [float(v) for v in args] if op in {b'cm', b'Tm', b'Td', b'TD'} else None
            if op == b'q': stack.append(deepcopy(state))
            elif op == b'Q': state = stack.pop()
            elif op == b'cm': state.ctm = multiply(state.ctm, tuple(values))
            elif op == b'BT': text_matrix = line_matrix = IDENTITY
            elif op == b'Tf': state.font, state.size = str(args[0]), float(args[1])
            elif op == b'Tc': state.char_space = float(args[0])
            elif op == b'Tw': state.word_space = float(args[0])
            elif op == b'Tz': state.horizontal = float(args[0]) / 100
            elif op == b'TL': state.leading = float(args[0])
            elif op == b'Ts': state.rise = float(args[0])
            elif op == b'Tr': state.render_mode = int(args[0])
            elif op == b'Tm': text_matrix = line_matrix = tuple(values)
            elif op in {b'Td', b'TD'}:
                if op == b'TD': state.leading = -values[1]
                text_matrix = line_matrix = move(line_matrix, *values)
            elif op == b'T*': text_matrix = line_matrix = move(line_matrix, 0, -state.leading)
            elif op == b'Tj': show(args[0])
            elif op == b'TJ':
                for value in args[0]:
                    if isinstance(value, (str, bytes)):
                        show(value)
                    else:
                        text_matrix = move(text_matrix, -float(value) / 1000 * state.size * state.horizontal, 0)
            elif op in {b"'", b'"'}:
                if op == b'"': state.word_space, state.char_space = float(args[0]), float(args[1])
                text_matrix = line_matrix = move(line_matrix, 0, -state.leading)
                show(args[-1])
            elif op == b'cs': state.color_space = str(args[0])
            elif op in {b'g', b'rg', b'k', b'sc', b'scn'}:
                color = tuple(float(v) for v in args)
                if len(color) == 1: state.color = color * 3
                elif len(color) == 3: state.color = color
                else: raise ValueError('Only explicit grayscale/RGB source colours are supported')
            elif op == b'gs':
                graphics = resources['/ExtGState'][args[0]].get_object()
                state.opacity = float(graphics.get('/ca', state.opacity))
            elif op == b'Do':
                raise ValueError('Nested XObjects are not supported by this extractor')
        return result


def source_lines(records):
    """Use Quran-font baselines to exclude headers, footers and colour legends."""
    core = [r for r in records if r['font'].startswith(('HQPB', 'Hamd', 'MSH-Quraan')) and r['outline']]
    if not core:
        raise ValueError('No Quran glyphs found on the source page')
    baselines = []
    for r in sorted(core, key=lambda g: g['y']):
        if not baselines or abs(r['y'] - baselines[-1]) > 1:
            baselines.append(r['y'])
    lines = [[] for _ in baselines]
    for record in records:
        closest = min(range(len(baselines)), key=lambda i: abs(baselines[i] - record['y']))
        if abs(baselines[closest] - record['y']) > 1:
            continue
        if record['mode'] != 0 or record['opacity'] != 1:
            raise ValueError('Selected text uses unsupported rendering or opacity')
        a, b, c, d = record['matrix']
        if abs(b) > .0001 or abs(c) > .0001 or a <= 0 or not math.isclose(a, d, abs_tol=.0001):
            raise ValueError('Selected glyphs are rotated, stretched or reflected')
        if record['outline'] and record['outline'].get('unavailable'):
            raise ValueError('A selected source glyph has no embedded outline')
        lines[closest].append(record)
    return [(baseline, line) for baseline, line in zip(baselines, lines) if any(r['outline'] for r in line)]
