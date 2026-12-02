"""Extract a reviewable, source-positioned glyph edition without OCR."""
import argparse
from bisect import bisect_right
import hashlib
import json
import logging
from pathlib import Path
import statistics

from pypdf import PdfReader
from lib.pdf_glyphs import Document, source_lines

logging.getLogger('fontTools.ttLib.tables._h_e_a_d').setLevel(logging.ERROR)
BASE_SIZE = 13.98


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def rounded(value):
    return round(value, 4)


def ink_bounds(record):
    left, bottom, right, top = record['outline']['bounds']
    size = record['matrix'][0] / 1000
    return (record['x'] + left * size, record['y'] - top * size,
            record['x'] + right * size, record['y'] - bottom * size)


def make_page(number, records, dictionary):
    lines = []
    glyph_count = 0
    for baseline, records in source_lines(records):
        visible = [r for r in records if r['outline']]
        boxes = [ink_bounds(r) for r in visible]
        left, right = min(b[0] for b in boxes), max(b[2] for b in boxes)
        # A break is permitted only at a source space and never through any ink.
        cuts = sorted({rounded(r['x'] + r['advance'] / 2) for r in records
                       if not r['outline'] and r['advance'] > .1
                       and left < r['x'] + r['advance'] / 2 < right})
        cuts = [cut for cut in cuts if not any(b[0] - .02 <= cut <= b[2] + .02 for b in boxes)]
        groups = [[] for _ in range(len(cuts) + 1)]
        for r in visible:
            groups[bisect_right(cuts, r['x'])].append(r)
        words = []
        # Source text is painted in pieces; horizontal position supplies RTL order.
        for group in reversed(groups):
            if not group:
                continue
            bounds = [ink_bounds(r) for r in group]
            x0, x1 = min(b[0] for b in bounds), max(b[2] for b in bounds)
            top, bottom = min(b[1] for b in bounds), max(b[3] for b in bounds)
            placements = []
            for r in group:
                outline = r['outline']
                key = outline['id']
                if key not in dictionary:
                    dictionary[key] = {'d': outline['path'], 'b': [rounded(n) for n in outline['bounds']]}
                color = '#' + ''.join(f'{max(0, min(255, round(c * 255))):02x}' for c in r['color'])
                placements.append([key, rounded(r['x'] - x0), rounded(r['y'] - baseline),
                                   rounded(r['matrix'][0]), color])
                glyph_count += 1
            words.append({'x': rounded(x0), 'w': rounded(x1 - x0), 't': rounded(top - baseline),
                          'b': rounded(bottom - baseline), 'g': placements})
        # Small centred source lines (headings, basmalah, short endings) stay centred.
        lines.append({'y': rounded(baseline), 'left': left, 'right': right, 'words': words})
    width = max(line['right'] - line['left'] for line in lines)
    center = statistics.median((line['right'] + line['left']) / 2 for line in lines)
    for line in lines:
        line['centered'] = (line['right'] - line['left'] < width * .8
                            and abs((line['right'] + line['left']) / 2 - center) < width * .1)
        del line['left']; del line['right']
    return {'page': number, 'lines': lines}, glyph_count


def extract(source, output, source_url, metadata_font=None):
    if output.exists():
        raise ValueError('Choose a new output directory; existing extraction is never overwritten')
    output.mkdir(parents=True)
    (output / 'pages').mkdir()
    metadata_bytes = metadata_font.read_bytes() if metadata_font else None
    document = Document(PdfReader(source), metadata_bytes)
    if len(document.reader.pages) not in (604, 606):
        raise ValueError('Expected 604 reading pages, optionally followed by two appendices')
    dictionary = {}
    entries = []
    for number in range(1, 605):
        page, count = make_page(number, document.page(number), dictionary)
        data = encoded(page)
        filename = f'pages/{number:03}.json'
        (output / filename).write_bytes(data)
        entries.append({'page': number, 'file': filename, 'sha256': digest(data),
                        'glyphs': count, 'groups': sum(len(l['words']) for l in page['lines'])})
        if number % 50 == 0:
            print(f'Extracted {number}/604', flush=True)
    data = encoded(dictionary)
    (output / 'glyphs.json').write_bytes(data)
    manifest = {
        'version': 1, 'edition': "Khalaf 'an Hamzah", 'representation': 'positioned-glyphs',
        'unicodeText': False, 'baseSize': BASE_SIZE,
        'source': {'url': source_url, 'sha256': digest(source.read_bytes())},
        'metadataFontSha256': digest(metadata_bytes) if metadata_bytes else None,
        'glyphDictionary': {'file': 'glyphs.json', 'sha256': digest(data), 'entries': len(dictionary)},
        'pages': entries,
    }
    (output / 'manifest.json').write_bytes(encoded(manifest))
    print(f'Extracted {sum(p["glyphs"] for p in entries)} source glyphs; Unicode transcription was not performed.')
    return manifest


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--source-url', required=True)
    parser.add_argument('--metadata-font', type=Path, help='Font for unembedded ASCII chapter counts; never Quranic letters')
    args = parser.parse_args()
    extract(args.source, args.output, args.source_url, args.metadata_font)
