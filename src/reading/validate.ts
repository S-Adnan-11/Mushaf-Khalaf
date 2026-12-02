import type { GlyphDictionary, GlyphPage } from './layout.ts';

export function validatePage(value: unknown, page: number, dictionary: GlyphDictionary): asserts value is GlyphPage {
  if (!value || typeof value !== 'object') throw Error('Unreadable reading page');
  const data = value as GlyphPage;
  if (data.page !== page || !Array.isArray(data.lines) || !data.lines.length) throw Error('Incorrect reading page');
  const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n);
  for (const line of data.lines) {
    if (!finite(line.y) || typeof line.centered !== 'boolean' || !Array.isArray(line.words) || !line.words.length) throw Error('Invalid reading line');
    for (const word of line.words) {
      if (![word.x, word.w, word.t, word.b].every(finite) || word.w <= 0 || word.b < word.t || !Array.isArray(word.g) || !word.g.length) throw Error('Invalid reading group');
      for (const glyph of word.g) {
        if (!Array.isArray(glyph) || glyph.length !== 5 || !Object.hasOwn(dictionary, glyph[0])
          || !glyph.slice(1, 4).every(finite) || glyph[3] <= 0 || !/^#[0-9a-f]{6}$/.test(glyph[4])) {
          throw Error('Invalid reading glyph');
        }
      }
    }
  }
}
