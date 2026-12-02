import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layoutMushafPage } from '../src/reading/mushafLayout.ts';
import type { GlyphPage, GlyphWord } from '../src/reading/layout.ts';

const word = (x: number, id: string): GlyphWord => ({ x, w: 30, t: -18, b: 5, g: [[id, 2, -1, 14, '#ff00ff']] });
const page = (number: number, count: number): GlyphPage => ({ page: number, lines: Array.from({ length: count }, (_, i) => ({
  y: 120 + i * 36, centered: i === 0, words: [word(300, `r${i}`), word(180, `l${i}`)],
})) });

test('traditional pages keep source lines, word spacing, shapes and colours without mutation', () => {
  const source = page(50, 11); const before = structuredClone(source);
  const rows = layoutMushafPage(source, 320, 320 / .7);
  assert.equal(rows.length, source.lines.length);
  assert.deepEqual(rows.flatMap(row => row.words.map(item => item.word.g)), source.lines.flatMap(line => line.words.map(w => w.g)));
  const scale = rows[0]!.words[0]!.scale;
  for (const row of rows) {
    assert.ok(row.words.every(item => item.scale === scale));
    assert.ok(Math.abs((row.words[0]!.x - row.words[1]!.x) / scale - 120) < .001);
  }
  assert.deepEqual(source, before);
  const pitches = rows.slice(1).map((row, i) => row.baseline - rows[i]!.baseline);
  assert.ok(pitches.every(pitch => Math.abs(pitch - pitches[0]!) < .001));
});

test('sparse opening pages centre their text while dense pages fit the available paper', () => {
  const opening = page(1, 7);
  const rows = layoutMushafPage(opening, 288, 288 / .7);
  const top = rows[0]!.baseline + opening.lines[0]!.words[0]!.t * rows[0]!.words[0]!.scale;
  const last = rows.at(-1)!;
  const bottom = last.baseline + opening.lines.at(-1)!.words[0]!.b * last.words[0]!.scale;
  assert.ok(Math.abs(top - (288 / .7 - bottom)) < .001);
  for (const [width, height] of [[288, 411], [700, 1000], [100, 100]] as const) {
    const dense = page(600, 17);
    for (const row of layoutMushafPage(dense, width, height)) for (const item of row.words) {
      assert.ok(item.x >= 0 && item.x + item.word.w * item.scale <= width);
      assert.ok(row.baseline + item.word.t * item.scale >= 0);
      assert.ok(row.baseline + item.word.b * item.scale <= height);
    }
  }
});

test('invalid page dimensions and empty source bounds fail explicitly', () => {
  for (const value of [0, -1, NaN, Infinity]) assert.throws(() => layoutMushafPage(page(1, 7), value, 400));
  assert.throws(() => layoutMushafPage({ page: 1, lines: [] }, 320, 450));
});
