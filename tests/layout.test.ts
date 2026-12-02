import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layoutPage, type GlyphPage, type GlyphWord } from '../src/reading/layout.ts';

const word = (id: string, width: number, top = -14, bottom = 5): GlyphWord => ({
  x: 0, w: width, t: top, b: bottom, g: [[id, 0, 0, 14, '#ff0000']],
});

test('narrow reading layouts wrap whole groups in RTL order without losing marks or colours', () => {
  const words = [word('a', 31), word('b', 38, -20, 7), word('c', 44), word('d', 26)];
  const page: GlyphPage = { page: 1, lines: [{ y: 120, centered: false, words }] };
  const rows = layoutPage(page, 180, 32);
  assert.ok(rows.length > 1);
  assert.deepEqual(rows.flatMap(row => row.words.map(item => item.word)), words);
  for (const row of rows) {
    for (const [i, item] of row.words.entries()) {
      assert.ok(item.x >= -.001 && item.x + item.word.w * item.scale <= row.width + .001);
      assert.ok(row.baseline + item.word.t * item.scale >= 0);
      assert.ok(row.baseline + item.word.b * item.scale <= row.height);
      if (i) assert.ok(item.x < row.words[i - 1]!.x);
    }
  }
});

test('large source ligatures fit intact and centred lines retain balanced margins', () => {
  const phrase = word('phrase', 160, -21, 7);
  const rows = layoutPage({ page: 2, lines: [{ y: 40, centered: true, words: [phrase] }] }, 280, 56);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]!.words[0]!.word, phrase);
  assert.ok(Math.abs(rows[0]!.words[0]!.x) < .001);
  const centred = layoutPage({ page: 1, lines: [{ y: 10, centered: true, words: [word('a', 20), word('b', 20)] }] }, 320, 24)[0]!;
  const first = centred.words[0]!; const last = centred.words.at(-1)!;
  assert.ok(Math.abs((320 - first.x - first.word.w * first.scale) - last.x) < .001);
});

test('resizing and rotation change wrapping while preserving every source group', () => {
  const words = Array.from({ length: 60 }, (_, i) => word(String(i), 15 + i % 8));
  const page: GlyphPage = { page: 604, lines: [{ y: 10, centered: false, words }] };
  const narrow = layoutPage(page, 288, 48);
  const wide = layoutPage(page, 720, 32);
  assert.ok(narrow.length > wide.length);
  assert.deepEqual(narrow.flatMap(r => r.words.map(w => w.word.g)), wide.flatMap(r => r.words.map(w => w.word.g)));
  for (const width of [NaN, 0, -1, Infinity]) assert.throws(() => layoutPage(page, width, 32));
  assert.throws(() => layoutPage(page, 320, NaN));
});

test('body text flows across printed line breaks while centred headings stay separate', () => {
  const heading = word('heading', 20);
  const a = word('a', 30); const b = word('b', 30); const c = word('c', 30);
  const rows = layoutPage({ page: 1, lines: [
    { y: 10, centered: true, words: [heading] },
    { y: 30, centered: false, words: [a] },
    { y: 50, centered: false, words: [b, c] },
    { y: 70, centered: true, words: [heading] },
  ] }, 320, 32);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[1]!.words.map(item => item.word), [a, b, c]);
  assert.deepEqual(rows[0]!.words.map(item => item.word), [heading]);
  assert.deepEqual(rows[2]!.words.map(item => item.word), [heading]);
});

test('chapter-count lines retain source punctuation positions and fit intact on narrow screens', () => {
  const title = { ...word('title', 120), x: 260 };
  const count = { ...word('meta-digits', 80), x: 130 };
  const punctuation = { ...word('punctuation', 40), x: 70 };
  const body = word('body', 30);
  const rows = layoutPage({ page: 2, lines: [
    { y: 10, centered: true, words: [title, count, punctuation] },
    { y: 30, centered: false, words: [body] },
  ] }, 288, 56, 'meta-');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0]!.words.map(item => item.word), [title, count, punctuation]);
  const first = rows[0]!.words[0]!; const last = rows[0]!.words[2]!;
  assert.ok(Math.abs((first.x - last.x) / first.scale - (title.x - punctuation.x)) < .001);
  assert.equal(rows[1]!.words[0]!.scale, 56 / 13.98);
  for (const item of rows[0]!.words) assert.ok(item.x >= -.001 && item.x + item.word.w * item.scale <= 288.001);
});
