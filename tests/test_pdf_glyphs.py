"""Exercise PDF text placement with a generated font, not Quran content."""
from io import BytesIO
from pathlib import Path
import sys
import unittest

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DecodedStreamObject, DictionaryObject, NameObject, NumberObject

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts/lib'))
from pdf_glyphs import Document, source_lines


def key(value):
    return NameObject('/' + value)


def font_bytes():
    builder = FontBuilder(1000, isTTF=True)
    order = ['.notdef', 'space', 'block', 'mark']
    builder.setupGlyphOrder(order)
    shapes = {}
    for name in order:
        pen = TTGlyphPen(None)
        if name == 'block':
            pen.moveTo((0, 0)); pen.lineTo((400, 0)); pen.lineTo((400, 700)); pen.lineTo((0, 700)); pen.closePath()
        if name == 'mark':
            pen.moveTo((-200, 720)); pen.lineTo((-100, 820)); pen.lineTo((0, 720)); pen.closePath()
        shapes[name] = pen.glyph()
    builder.setupGlyf(shapes)
    builder.setupHorizontalMetrics({'.notdef': (0, 0), 'space': (250, 0), 'block': (500, 0), 'mark': (0, -200)})
    builder.setupHorizontalHeader(ascent=900, descent=-200)
    builder.setupCharacterMap({32: 'space', 65: 'block', 769: 'mark'})
    builder.setupNameTable({'familyName': 'Fixture', 'styleName': 'Regular', 'uniqueFontIdentifier': 'Fixture', 'fullName': 'Fixture', 'psName': 'Fixture'})
    builder.setupOS2(sTypoAscender=900, sTypoDescender=-200, usWinAscent=900, usWinDescent=200)
    builder.setupPost(); builder.setupMaxp()
    data = BytesIO(); builder.save(data)
    return data.getvalue()


def document(stream):
    writer = PdfWriter(); page = writer.add_blank_page(200, 200)
    embedded = DecodedStreamObject(); embedded.set_data(font_bytes())
    descriptor = DictionaryObject({key('Type'): key('FontDescriptor'), key('FontName'): key('Fixture'), key('FontFile2'): writer._add_object(embedded)})
    descendant = DictionaryObject({key('Type'): key('Font'), key('Subtype'): key('CIDFontType2'), key('BaseFont'): key('HQPBFixture'),
        key('FontDescriptor'): writer._add_object(descriptor), key('DW'): NumberObject(1000),
        key('W'): ArrayObject([NumberObject(1), ArrayObject([NumberObject(250), NumberObject(500), NumberObject(0)])])})
    font = DictionaryObject({key('Type'): key('Font'), key('Subtype'): key('Type0'), key('BaseFont'): key('HQPBFixture'),
        key('Encoding'): key('Identity-H'), key('DescendantFonts'): ArrayObject([writer._add_object(descendant)])})
    page[key('Resources')] = DictionaryObject({key('Font'): DictionaryObject({key('F'): writer._add_object(font)})})
    content = DecodedStreamObject(); content.set_data(stream)
    page[key('Contents')] = writer._add_object(content)
    raw = BytesIO(); writer.write(raw); raw.seek(0)
    return Document(PdfReader(raw))


class GlyphTests(unittest.TestCase):
    def test_positions_colors_and_combining_marks(self):
        rows = document(b'BT /F 14 Tf 1 0 0 1 30 80 Tm 1 0 0 rg <0002> Tj 0 0 1 rg <0003> Tj ET').page(1)
        self.assertEqual([r['gid'] for r in rows], [2, 3])
        self.assertAlmostEqual(rows[0]['x'], 30)
        self.assertAlmostEqual(rows[1]['x'], 37)
        self.assertEqual(rows[0]['y'], 120)
        self.assertEqual(rows[0]['color'], (1, 0, 0))
        self.assertEqual(rows[1]['color'], (0, 0, 1))
        self.assertEqual(len(source_lines(rows)), 1)

    def test_text_matrix_spacing_adjustments_and_new_lines(self):
        rows = document(b'BT /F 1 Tf 14 0 0 14 20 100 Tm .1 Tc [<0002> -100 <0002>] TJ 0 -2 TD <0002> Tj T* <0002> Tj ET').page(1)
        self.assertAlmostEqual(rows[1]['x'], 29.8)
        self.assertAlmostEqual(rows[2]['y'], 128)
        self.assertAlmostEqual(rows[3]['y'], 156)

    def test_graphics_state_restores_source_color(self):
        rows = document(b'0 0 1 rg q 1 0 0 rg BT /F 14 Tf 1 0 0 1 20 100 Tm <0002> Tj ET Q BT /F 14 Tf 1 0 0 1 40 100 Tm <0002> Tj ET').page(1)
        self.assertEqual([r['color'] for r in rows], [(1, 0, 0), (0, 0, 1)])

    def test_unsupported_or_truncated_text_is_rejected(self):
        with self.assertRaisesRegex(ValueError, 'Truncated'):
            document(b'BT /F 14 Tf <00> Tj ET').page(1)
        rows = document(b'BT /F 14 Tf 0 1 -1 0 20 100 Tm <0002> Tj ET').page(1)
        with self.assertRaisesRegex(ValueError, 'rotated'):
            source_lines(rows)


if __name__ == '__main__':
    unittest.main()
