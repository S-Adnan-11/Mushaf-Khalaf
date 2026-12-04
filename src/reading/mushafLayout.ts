import type { GlyphPage, ReadingRow } from './layout.ts';

export const MUSHAF_ASPECT = .7;

export function layoutMushafPage(page: GlyphPage, width: number, height: number): ReadingRow[] {
  if (![width, height].every(n => Number.isFinite(n) && n > 0) || !page.lines.length) {
    throw Error('A nonempty page and positive dimensions are required');
  }
  const horizontalInset = width * .065;
  const verticalInset = height * .065;
  const availableWidth = width - horizontalInset * 2;
  const availableHeight = height - verticalInset * 2;
  const words = page.lines.flatMap(line => line.words);
  const left = Math.min(...words.map(word => word.x));
  const right = Math.max(...words.map(word => word.x + word.w));
  const top = Math.min(...page.lines.flatMap(line => line.words.map(word => line.y + word.t)));
  const bottom = Math.max(...page.lines.flatMap(line => line.words.map(word => line.y + word.b)));
  if (!(right > left && bottom > top)) throw Error('Invalid source page bounds');
  const scale = Math.min(availableWidth / (right - left), availableHeight / (bottom - top));
  const remainingHeight = Math.max(0, availableHeight - (bottom - top) * scale);
  const sparse = page.page <= 2 || page.lines.length < 8;
  const leading = sparse ? 0 : remainingHeight / (page.lines.length - 1);
  const offsetX = (width - (right - left) * scale) / 2;
  const offsetY = verticalInset + (sparse ? remainingHeight / 2 : 0);
  return page.lines.map((line, index) => ({
    key: `mushaf:${page.page}:${index}`, width,
    height: (Math.max(...line.words.map(word => word.b)) - Math.min(...line.words.map(word => word.t))) * scale,
    baseline: offsetY + (line.y - top) * scale + index * leading,
    words: line.words.map(word => ({ word, x: offsetX + (word.x - left) * scale, scale })),
  }));
}
