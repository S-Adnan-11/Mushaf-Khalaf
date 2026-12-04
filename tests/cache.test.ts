import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPageCache } from '../src/reading/cache.ts';
import type { GlyphPage } from '../src/reading/layout.ts';
import { validatePage } from '../src/reading/validate.ts';

const data = (page: number): GlyphPage => ({ page, lines: [{ y: 1, centered: false, words: [] }] });

test('page reads are deduplicated and recent pages are retained in a bounded cache', async () => {
  const reads: number[] = [];
  const get = createPageCache(async page => { reads.push(page); return data(page); }, 2);
  await Promise.all([get(1), get(1), get(2)]);
  assert.deepEqual(reads, [1, 2]);
  await get(1); await get(3); await get(2);
  assert.deepEqual(reads, [1, 2, 3, 2]);
});

test('failed or incorrect page reads can retry and invalid pages never reach storage', async () => {
  let attempts = 0;
  const get = createPageCache(async page => {
    attempts++;
    if (attempts === 1) throw Error('unreadable');
    if (attempts === 2) return data(page + 1);
    return data(page);
  });
  await assert.rejects(get(1), /unreadable/);
  await assert.rejects(get(1), /Incorrect reading page/);
  assert.equal((await get(1)).page, 1);
  for (const page of [0, 605, 1.5, NaN]) await assert.rejects(get(page), /Invalid reading page/);
  assert.equal(attempts, 3);
});

test('corrupt page data is rejected before it can reach the renderer', () => {
  const page = { page: 1, lines: [{ y: 1, centered: false, words: [{ x: 0, w: 12, t: -10, b: 3, g: [['shape', 0, 0, 14, '#000000']] }] }] };
  const glyphs = { shape: { d: 'M0 0L1 0L1 1Z', b: [0, 0, 1, 1] } };
  validatePage(page, 1, glyphs);
  assert.throws(() => validatePage(page, 2, glyphs), /Incorrect reading page/);
  assert.throws(() => validatePage(page, 1, {}), /Invalid reading glyph/);
  const damaged = structuredClone(page);
  damaged.lines[0]!.words[0]!.w = NaN;
  assert.throws(() => validatePage(damaged, 1, glyphs), /Invalid reading group/);
});
