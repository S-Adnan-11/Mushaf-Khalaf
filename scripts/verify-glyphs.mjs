import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { validatePage } from '../src/reading/validate.ts';
import { layoutPage } from '../src/reading/layout.ts';
import { layoutViewportPage } from '../src/reading/pageLayout.ts';
import { glyphSvg } from '../src/reading/svg.ts';

const root = new URL('../assets/edition/', import.meta.url);
const read = file => fs.readFile(new URL(file, root));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const manifest = JSON.parse(await read('manifest.json'));
assert.equal(manifest.version, 1);
assert.equal(manifest.edition, "Khalaf 'an Hamzah");
assert.equal(manifest.source.sha256, '332f7c051172158d4ab03e93b09f1d3a9b7d0dd15b37c0aa625cc514357a619d');
assert.equal(manifest.unicodeText, false, 'Glyph data must never claim a Unicode transcription');
assert.equal(manifest.pages.length, 604);
const dictionaryBytes = await read('glyphs.json');
assert.equal(hash(dictionaryBytes), manifest.glyphDictionary.sha256);
const dictionary = JSON.parse(dictionaryBytes);
assert.equal(Object.keys(dictionary).length, manifest.glyphDictionary.entries);
for (const [id, glyph] of Object.entries(dictionary)) {
  assert.match(id, /^[0-9a-f]{16}-\d+$/);
  assert.match(glyph.d, /^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\-\s]+$/);
  assert.ok(Array.isArray(glyph.b) && glyph.b.length === 4 && glyph.b.every(Number.isFinite));
}
const references = (await fs.readFile(new URL('../src/data/glyphPageAssets.ts', import.meta.url), 'utf8'));
let glyphs = 0;
for (const [i, entry] of manifest.pages.entries()) {
  assert.equal(entry.page, i + 1);
  assert.equal(entry.file, `pages/${String(i + 1).padStart(3, '0')}.qpg`);
  const bytes = await read(entry.file);
  assert.equal(hash(bytes), entry.sha256, `Glyph page ${entry.page} checksum`);
  const page = JSON.parse(bytes);
  validatePage(page, entry.page, dictionary);
  const count = page.lines.reduce((total, line) => total + line.words.reduce((sum, word) => sum + word.g.length, 0), 0);
  assert.equal(count, entry.glyphs);
  assert.ok(references.includes(`${entry.page}: require('../../assets/edition/${entry.file}')`));
  const rows = layoutPage(page, 288, 56, `${manifest.metadataFontSha256.slice(0, 16)}-`);
  assert.equal(rows.reduce((sum, row) => sum + row.words.reduce((n, item) => n + item.word.g.length, 0), 0), count);
  for (const row of rows) for (const item of row.words) {
    assert.ok(item.x >= -.001 && item.x + item.word.w * item.scale <= 288.001);
    assert.ok(row.baseline + item.word.t * item.scale >= 0);
    assert.ok(row.baseline + item.word.b * item.scale <= row.height);
  }
  glyphs += count;
  for (const [width, height] of [[288, 520], [360, 720], [760, 1080], [320, 240]]) {
    const composed = layoutViewportPage(page, width, height, `${manifest.metadataFontSha256.slice(0, 16)}-`);
    assert.deepEqual(composed.flatMap(row => row.words.map(item => item.word)), page.lines.flatMap(line => line.words));
    for (const row of composed) for (const item of row.words) {
      assert.ok(item.x >= -.001 && item.x + item.word.w * item.scale <= width + .001, `Page ${page.page} horizontal bounds`);
      assert.ok(row.baseline + item.word.t * item.scale >= -.001 && row.baseline + item.word.b * item.scale <= height + .001, `Page ${page.page} vertical bounds`);
    }
    if (width === 360) {
      const svg = glyphSvg(composed, dictionary, width, height);
      assert.deepEqual([...svg.matchAll(/<use xlink:href="#g([^"]+)" fill="([^"]+)"/g)].map(match => [match[1], match[2]]),
        page.lines.flatMap(line => line.words.flatMap(word => word.g.map(g => [g[0], g[4]]))));
    }
  }
}
console.log(`Verified 604 glyph pages, ${glyphs} placements, hashes, native SVG sequence/colours and phone/tablet layouts.`);
