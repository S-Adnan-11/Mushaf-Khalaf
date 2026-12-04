import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { layoutViewportPage } from '../src/reading/pageLayout.ts';
import { glyphSvg, READING_GREEN } from '../src/reading/svg.ts';
import { lineKinds } from '../src/reading/lineKinds.ts';
import type { GlyphDictionary, GlyphPage } from '../src/reading/layout.ts';

const root = new URL('../assets/edition/', import.meta.url);
const load = (number: number): GlyphPage => JSON.parse(fs.readFileSync(new URL(`pages/${String(number).padStart(3, '0')}.qpg`, root), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(new URL('manifest.json', root), 'utf8'));
const prefix = `${manifest.metadataFontSha256.slice(0, 16)}-`;
const dictionary: GlyphDictionary = JSON.parse(fs.readFileSync(new URL('glyphs.json', root), 'utf8'));

test('phone composition enlarges actual reading groups and fills a tall viewport without changing content', () => {
  const page = load(3), before = structuredClone(page);
  const rows = layoutViewportPage(page, 364, 719, prefix);
  const groups = page.lines.flatMap(line => line.words);
  assert.deepEqual(rows.flatMap(row => row.words.map(item => item.word)), groups);
  assert.ok(rows.length > page.lines.length);
  assert.ok(rows.length >= 14 && rows.length <= 20);
  const span = Math.max(...groups.map(w => w.x + w.w)) - Math.min(...groups.map(w => w.x));
  assert.ok(rows[0]!.words[0]!.scale > 364 / span * 1.4);
  const ink = rows.flatMap(row => row.words.map(item => ({ top: row.baseline + item.word.t * item.scale, bottom: row.baseline + item.word.b * item.scale })));
  assert.ok(Math.max(...ink.map(b => b.bottom)) - Math.min(...ink.map(b => b.top)) > 719 * .94);
  assert.deepEqual(page, before);
});

test('shared-surah metadata and centred source groups stay intact', () => {
  for (const number of [50, 515, 604]) {
    const page = load(number), rows = layoutViewportPage(page, 320, 660, prefix);
    assert.deepEqual(rows.flatMap(row => row.words.map(w => w.word)), page.lines.flatMap(line => line.words));
    for (const line of page.lines.filter(line => line.words.some(word => word.g.some(g => g[0].startsWith(prefix))))) {
      assert.ok(rows.some(row => row.words.length === line.words.length && row.words.every((item, i) => item.word === line.words[i])));
    }
    for (const row of rows) for (const item of row.words) {
      assert.ok(item.x >= -.001 && item.x + item.word.w * item.scale <= 320.001);
      assert.ok(row.baseline + item.word.t * item.scale >= -.001);
      assert.ok(row.baseline + item.word.b * item.scale <= 660.001);
    }
  }
});

test('opening pages have seven centered reading lines, a tapered ending and intact Khalaf groups', () => {
  for (const number of [1, 2]) for (const [width, height] of [[288, 520], [364, 719], [760, 1080], [320, 240]]) {
    const page = load(number), before = structuredClone(page);
    const rows = layoutViewportPage(page, width!, height!, prefix);
    assert.equal(rows.length, 9);
    assert.deepEqual(rows.slice(0, 3).map(row => row.kind), ['heading', 'metadata', 'basmala']);
    assert.deepEqual(rows.flatMap(row => row.words.map(item => item.word)), page.lines.flatMap(line => line.words));
    const spans = rows.map(row => {
      const left = Math.min(...row.words.map(item => item.x));
      const right = Math.max(...row.words.map(item => item.x + item.word.w * item.scale));
      assert.ok(Math.abs(left - (width! - right)) < .001, 'Every opening line must be centered');
      return right - left;
    });
    assert.ok(spans.at(-1)! < Math.max(...spans.slice(2)) * .5, 'The final line must taper');
    const top = Math.min(...rows.flatMap(row => row.words.map(item => row.baseline + item.word.t * item.scale)));
    const bottom = Math.max(...rows.flatMap(row => row.words.map(item => row.baseline + item.word.b * item.scale)));
    assert.ok(top > height! * .04);
    assert.ok(Math.abs(top - (height! - bottom)) < 12);
    assert.deepEqual(page, before);
  }
});

test('source structure identifies every chapter heading and basmalah without coloring body lines', () => {
  const chapters = JSON.parse(fs.readFileSync(new URL('../src/data/chapters.json', import.meta.url), 'utf8')) as { number: number; startPage: number }[];
  let headings = 0, basmalah = 0;
  for (let number = 1; number <= 604; number++) {
    const page = load(number), kinds = lineKinds(page, prefix);
    const starts = chapters.filter(chapter => chapter.startPage === number);
    assert.equal(kinds.filter(kind => kind === 'heading').length, starts.length, `Page ${number} headings`);
    assert.equal(kinds.filter(kind => kind === 'basmala').length, starts.filter(chapter => chapter.number !== 9).length, `Page ${number} basmalah`);
    headings += kinds.filter(kind => kind === 'heading').length;
    basmalah += kinds.filter(kind => kind === 'basmala').length;
  }
  assert.equal(headings, 114); assert.equal(basmalah, 113);
  const page = load(604), rows = layoutViewportPage(page, 364, 719, prefix);
  const actual = [...glyphSvg(rows, dictionary, 364, 719).matchAll(/<use xlink:href="#g([^"]+)" fill="([^"]+)"/g)];
  let cursor = 0;
  for (const row of rows) for (const { word } of row.words) for (const glyph of word.g) {
    const emitted = actual[cursor++]!;
    assert.equal(emitted[1], glyph[0]);
    if (row.kind === 'body' || glyph[4] !== '#000000') assert.equal(emitted[2], glyph[4]);
    else assert.equal(emitted[2], READING_GREEN);
  }
  assert.ok(rows.some(row => row.kind === 'body'));
});

test('Al-Fath title is green and centered even though the source line is not flagged centered', () => {
  const page = load(511);
  assert.equal(page.lines[0]!.centered, false);
  const rows = layoutViewportPage(page, 364, 719, prefix);
  assert.deepEqual(rows.slice(0, 3).map(row => row.kind), ['heading', 'metadata', 'basmala']);
  assert.deepEqual(rows[0]!.words.map(item => item.word), page.lines[0]!.words);
  const row = rows[0]!, left = Math.min(...row.words.map(item => item.x));
  const right = Math.max(...row.words.map(item => item.x + item.word.w * item.scale));
  assert.ok(Math.abs(left - (364 - right)) < .001);
  const svg = glyphSvg(rows, dictionary, 364, 719);
  const actual = [...svg.matchAll(/<use xlink:href="#g([^"]+)" fill="([^"]+)"/g)];
  const titleGlyphs = page.lines[0]!.words.reduce((count, word) => count + word.g.length, 0);
  assert.ok(actual.slice(0, titleGlyphs).every(g => g[2] === READING_GREEN));
});

test('the native SVG document retains the complete original glyph sequence and colour spans', () => {
  const page = load(329);
  const rows = layoutViewportPage(page, 364, 719, prefix);
  const svg = glyphSvg(rows, dictionary, 364, 719, 2);
  const actual = [...svg.matchAll(/<use xlink:href="#g([^"]+)" fill="([^"]+)"/g)].map(match => [match[1], match[2]]);
  assert.deepEqual(actual, page.lines.flatMap(line => line.words.flatMap(word => word.g.map(g => [g[0], g[4]]))));
  assert.equal([...svg.matchAll(/<path id=/g)].length, new Set(actual.map(g => g[0])).size);
  assert.ok(svg.includes('width="728" height="1438" viewBox="0 0 364 719"'));
  assert.doesNotMatch(svg, /(?:xlink:)?href="https?:|<image/);
});

test('invalid viewports and empty pages fail explicitly', () => {
  for (const invalid of [0, -1, NaN, Infinity]) assert.throws(() => layoutViewportPage(load(3), invalid, 700));
  assert.throws(() => layoutViewportPage({ page: 1, lines: [] }, 320, 600));
});
