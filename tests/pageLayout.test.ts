import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { layoutViewportPage } from '../src/reading/pageLayout.ts';
import { glyphSvg } from '../src/reading/svg.ts';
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

test('opening pages remain compact and vertically balanced', () => {
  const rows = layoutViewportPage(load(1), 364, 719, prefix);
  const top = Math.min(...rows.flatMap(row => row.words.map(item => row.baseline + item.word.t * item.scale)));
  const bottom = Math.max(...rows.flatMap(row => row.words.map(item => row.baseline + item.word.b * item.scale)));
  assert.ok(top > 40);
  assert.ok(Math.abs(top - (719 - bottom)) < 12);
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
