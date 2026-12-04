export type GlyphPlacement = [id: string, x: number, y: number, size: number, color: string];
export type GlyphWord = { x: number; w: number; t: number; b: number; g: GlyphPlacement[] };
export type GlyphLine = { y: number; centered: boolean; words: GlyphWord[] };
export type GlyphPage = { page: number; lines: GlyphLine[] };
export type GlyphDictionary = Record<string, { d: string; b: number[] }>;
export type ReadingRow = {
  key: string; width: number; height: number; baseline: number;
  words: { word: GlyphWord; x: number; scale: number }[];
};

export const BASE_SIZE = 13.98;
export const MIN_READING_SIZE = 24;
export const MAX_READING_SIZE = 56;
export const DEFAULT_READING_SIZE = 32;

export function layoutPage(page: GlyphPage, width: number, size: number, metadataFontPrefix?: string): ReadingRow[] {
  if (!Number.isFinite(width) || width < 1 || !Number.isFinite(size) || size <= 0) {
    throw Error('A positive viewport and reading size are required');
  }
  const scale = size / BASE_SIZE;
  const gap = size * .23;
  const padding = Math.max(3, size * .1);
  const rows: ReadingRow[] = [];
  const blocks: { centered: boolean; fixed: boolean; words: GlyphWord[] }[] = [];
  for (const line of page.lines) {
    const fixed = !!metadataFontPrefix && line.words.some(word => word.g.some(glyph => glyph[0].startsWith(metadataFontPrefix)));
    const previous = blocks.at(-1);
    if (!fixed && !line.centered && previous && !previous.centered && !previous.fixed) previous.words.push(...line.words);
    else blocks.push({ centered: line.centered, fixed, words: [...line.words] });
  }
  for (const [lineIndex, line] of blocks.entries()) {
    if (line.fixed) {
      const left = Math.min(...line.words.map(word => word.x));
      const span = Math.max(...line.words.map(word => word.x + word.w)) - left;
      const fitted = Math.min(scale, width / span);
      const top = Math.min(...line.words.map(word => word.t * fitted));
      const bottom = Math.max(...line.words.map(word => word.b * fitted));
      rows.push({ key: `${page.page}:${lineIndex}:0`, width,
        height: Math.ceil(bottom - top + padding * 2 + size * .32), baseline: padding - top,
        words: line.words.map(word => ({ word, scale: fitted, x: (width - span * fitted) / 2 + (word.x - left) * fitted })) });
      continue;
    }
    let pending: { word: GlyphWord; scale: number }[] = [];
    let used = 0;
    let rowIndex = 0;
    const finish = (last: boolean) => {
      if (!pending.length) return;
      const inkWidth = pending.reduce((total, item) => total + item.word.w * item.scale, 0);
      const naturalWidth = inkWidth + gap * (pending.length - 1);
      const justify = !line.centered && !last && pending.length > 1
        && (width - inkWidth) / (pending.length - 1) <= size * .65;
      const spacing = justify ? (width - inkWidth) / (pending.length - 1) : gap;
      let right = line.centered ? (width + naturalWidth) / 2 : width;
      const top = Math.min(...pending.map(item => item.word.t * item.scale));
      const bottom = Math.max(...pending.map(item => item.word.b * item.scale));
      const words = pending.map(item => {
        right -= item.word.w * item.scale;
        const placed = { ...item, x: right };
        right -= spacing;
        return placed;
      });
      rows.push({ key: `${page.page}:${lineIndex}:${rowIndex++}`, width,
        height: Math.ceil(bottom - top + padding * 2 + size * .32),
        baseline: padding - top, words });
      pending = []; used = 0;
    };
    for (const word of line.words) {
      if (!Number.isFinite(word.w) || word.w <= 0 || !Number.isFinite(word.t)
        || !Number.isFinite(word.b) || word.b < word.t || !word.g.length) {
        throw Error('Invalid source glyph group');
      }
      // Some source ligatures contain a complete phrase. Fit the intact group.
      const fitted = Math.min(scale, width / word.w);
      const required = word.w * fitted + (pending.length ? gap : 0);
      if (pending.length && used + required > width + .001) finish(false);
      used += word.w * fitted + (pending.length ? gap : 0);
      pending.push({ word, scale: fitted });
    }
    finish(true);
  }
  return rows;
}
