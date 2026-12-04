import type { GlyphPage, GlyphWord, LineKind, ReadingRow } from './layout.ts';
import { lineKinds } from './lineKinds.ts';

type Block = { fixed: boolean; centered: boolean; kind: LineKind; words: GlyphWord[] };
type Line = Block & { scale: number; top: number; height: number };

function layoutOpening(page: GlyphPage, width: number, height: number, kinds: LineKind[]): ReadingRow[] {
  const groups = page.lines.flatMap(line => line.words);
  // Group boundaries from this edition, arranged in the seven centered reading
  // lines of the opening spread. No replacement text or verse numbering is used.
  const cuts = page.page === 1 ? [9, 14, 19, 25, 30, 37, 40, 43] : [10, 11, 21, 28, 36, 44, 49, 52];
  if (groups.length !== cuts.at(-1)) throw Error('Unexpected opening-page groups');
  const lines = [page.lines[0]!.words, page.lines[1]!.words,
    ...cuts.slice(0, -1).map((start, i) => groups.slice(start, cuts[i + 1]))];
  const gap = 3.2;
  const spans = lines.map((words, index) => index < 2
    ? Math.max(...words.map(w => w.x + w.w)) - Math.min(...words.map(w => w.x))
    : words.reduce((sum, w) => sum + w.w, 0) + gap * (words.length - 1));
  const top = Math.min(...groups.map(w => w.t)), bottom = Math.max(...groups.map(w => w.b));
  const leading = Math.max(35.5, bottom - top + 8);
  const sourceHeight = leading * (lines.length - 1) + bottom - top;
  const scale = Math.min(width * .96 / Math.max(...spans), height * .88 / sourceHeight);
  const y = (height - sourceHeight * scale) / 2 - top * scale;
  return lines.map((words, index) => {
    let right = (width + spans[index]! * scale) / 2;
    const left = Math.min(...words.map(w => w.x));
    return { key: `opening:${page.page}:${index}`, width, height: leading * scale,
      baseline: y + index * leading * scale, kind: index < 2 ? kinds[index]! : index === 2 ? 'basmala' : 'body',
      words: words.map(word => {
        right -= word.w * scale;
        const x = index < 2 ? (width - spans[index]! * scale) / 2 + (word.x - left) * scale : right;
        right -= gap * scale;
        return { word, x, scale };
      }) };
  });
}

function partition(words: GlyphWord[], width: number, scale: number): GlyphWord[][] | null {
  const count = words.length;
  const best = Array<number>(count + 1).fill(Infinity);
  const next = Array<number>(count).fill(0);
  best[count] = 0;
  for (let i = count - 1; i >= 0; i--) {
    let ink = 0;
    for (let j = i; j < count; j++) {
      ink += words[j]!.w * scale;
      const length = j - i + 1;
      const minimum = ink + (length - 1) * 3.2 * scale;
      if (minimum > width + .0001) break;
      const spacing = length > 1 ? (width - ink) / (length - 1) : width - ink;
      let cost = 1 + Math.max(0, (spacing / scale - 4) / 4) ** 2 * .24;
      if (j === count - 1 && minimum < width * .68) cost = 4 + (1 - minimum / width) ** 2 * 8;
      if (length === 1) cost += 40;
      if (cost + best[j + 1]! < best[i]!) { best[i] = cost + best[j + 1]!; next[i] = j + 1; }
    }
  }
  if (!Number.isFinite(best[0])) return null;
  const rows: GlyphWord[][] = [];
  for (let i = 0; i < count;) { const end = next[i]!; rows.push(words.slice(i, end)); i = end; }
  return rows;
}

export function layoutViewportPage(page: GlyphPage, width: number, height: number, metadataPrefix?: string): ReadingRow[] {
  if (![width, height].every(n => Number.isFinite(n) && n > 0) || !page.lines.length) {
    throw Error('A nonempty page and positive dimensions are required');
  }
  const kinds = lineKinds(page, metadataPrefix);
  if (page.page <= 2) return layoutOpening(page, width, height, kinds);
  const blocks: Block[] = [];
  for (const [index, line] of page.lines.entries()) {
    const kind = kinds[index]!;
    const fixed = kind === 'heading' || kind === 'metadata';
    const centered = line.centered || kind === 'basmala';
    const previous = blocks.at(-1);
    if (!fixed && !centered && previous && !previous.fixed && !previous.centered) previous.words.push(...line.words);
    else blocks.push({ fixed, centered, kind, words: [...line.words] });
  }
  const body = blocks.filter(block => !block.fixed).flatMap(block => block.words);
  if (!body.length) throw Error('A page must contain reading glyphs');
  const top = Math.min(...body.map(word => word.t));
  const bottom = Math.max(...body.map(word => word.b));
  if (!(bottom > top) || body.some(word => !(word.w > 0))) throw Error('Invalid source page bounds');
  const compose = (scale: number): { rows: Line[]; total: number; scale: number } | null => {
    const rows: Line[] = [];
    let total = 0;
    for (const block of blocks) {
      const span = block.fixed ? Math.max(...block.words.map(w => w.x + w.w)) - Math.min(...block.words.map(w => w.x)) : 0;
      const fitted = block.fixed ? Math.min(scale, width / span) : scale;
      const lines = block.fixed || block.centered ? [block.words] : partition(block.words, width, fitted);
      if (!lines) return null;
      for (const words of lines) {
        const ink = words.reduce((sum, word) => sum + word.w * fitted, 0);
        if (!block.fixed && ink + (words.length - 1) * (block.centered ? 4 : 3.2) * fitted > width) return null;
        const ascent = block.fixed ? Math.min(...words.map(w => w.t)) : top;
        const descent = block.fixed ? Math.max(...words.map(w => w.b)) : bottom;
        const lineHeight = (descent - ascent + 3) * fitted;
        rows.push({ ...block, words, scale: fitted, top: ascent, height: lineHeight });
        total += lineHeight;
      }
    }
    return { rows, total, scale };
  };
  let result: ReturnType<typeof compose> = null;
  const maximum = Math.min(5, Math.max(2.6, width / 250));
  for (let scale = maximum; scale > .02; scale -= .025) {
    const candidate = compose(scale);
    if (candidate && candidate.total <= height) { result = candidate; break; }
  }
  if (!result) { const minimum = compose(.001); if (minimum && minimum.total <= height) result = minimum; }
  if (!result) throw Error('The reading page could not fit this viewport');
  for (let scale = result.scale + .024; scale > result.scale; scale -= .001) {
    const candidate = compose(scale);
    if (candidate && candidate.total <= height) { result = candidate; break; }
  }
  const remainder = Math.max(0, height - result.total);
  const extra = remainder / Math.max(1, result.rows.length - 1);
  let y = 0;
  return result.rows.map((row, index) => {
    const { words, scale } = row;
    const ink = words.reduce((sum, word) => sum + word.w * scale, 0);
    const span = row.fixed ? Math.max(...words.map(w => w.x + w.w)) - Math.min(...words.map(w => w.x)) : ink;
    const natural = ink + (words.length - 1) * 4 * scale;
    const justify = !row.fixed && !row.centered && words.length > 1 && (width - ink) / (words.length - 1) < scale * 13;
    const gap = justify ? (width - ink) / (words.length - 1) : 4 * scale;
    let right = row.centered ? (width + natural) / 2 : width;
    const left = row.fixed ? Math.min(...words.map(w => w.x)) : 0;
    const baseline = y - row.top * scale;
    const placed = words.map(word => {
      right -= word.w * scale;
      const x = row.fixed ? (width - span * scale) / 2 + (word.x - left) * scale : right;
      right -= gap;
      return { word, x, scale };
    });
    y += row.height + extra;
    return { key: `mushaf:${page.page}:${index}`, width, height: row.height, baseline, kind: row.kind, words: placed };
  });
}
