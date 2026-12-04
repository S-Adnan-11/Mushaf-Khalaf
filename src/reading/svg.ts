import type { GlyphDictionary, ReadingRow } from './layout.ts';

export const READING_PAPER = '#FFFAF1';

// Render on one native surface while retaining every source outline and colour.
export function glyphSvg(rows: ReadingRow[], dictionary: GlyphDictionary, width: number, height: number, pixels = 1): string {
  const ids = [...new Set(rows.flatMap(row => row.words.flatMap(item => item.word.g.map(g => g[0]))))];
  const definitions = ids.map(id => `<path id="g${id}" d="${dictionary[id]!.d}"/>`).join('');
  const drawing = rows.flatMap(row => row.words.flatMap(item => item.word.g.map(([id, x, y, size, color]) =>
    `<use xlink:href="#g${id}" fill="${color}" transform="translate(${item.x + x * item.scale} ${row.baseline + y * item.scale}) scale(${size * item.scale / 1000} ${-size * item.scale / 1000})"/>`))).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.ceil(width * pixels)}" height="${Math.ceil(height * pixels)}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${READING_PAPER}"/><defs>${definitions}</defs>${drawing}</svg>`;
}
