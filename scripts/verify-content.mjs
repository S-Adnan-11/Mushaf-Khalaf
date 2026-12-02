import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const read = p => fs.readFile(new URL(p, root));
const chapters = JSON.parse(await read('src/data/chapters.json'));
const manifest = JSON.parse(await read('src/data/content-manifest.json'));
const map = (await read('src/data/pageAssets.ts')).toString();
assert.equal(chapters.length, 114);
assert.equal(manifest.pages.length, 604);
const ids = new Set();
let bytes = 0;
for (const [i, page] of manifest.pages.entries()) {
  assert.equal(page.page, i + 1);
  assert.equal(ids.has(page.page), false); ids.add(page.page);
  const asset = await read(page.file);
  assert.equal(crypto.createHash('sha256').update(asset).digest('hex'), page.sha256, `Page ${page.page} checksum`);
  const decoded = await sharp(asset).metadata();
  assert.equal(decoded.width, page.width); assert.equal(decoded.height, page.height);
  assert.ok(page.width >= 1500 && page.height >= 1500, `Page ${page.page} resolution`);
  assert.ok(map.includes(`  ${page.page}: require('../../${page.file}'),`));
  assert.ok(chapters.some(c => page.page >= c.startPage && page.page <= c.endPage), `Unmapped page ${page.page}`);
  bytes += asset.length;
}
for (const [i, chapter] of chapters.entries()) {
  assert.equal(chapter.number, i + 1);
  assert.ok(chapter.name && chapter.meaning && chapter.arabic);
  assert.ok(chapter.startPage >= 1 && chapter.endPage <= 604 && chapter.startPage <= chapter.endPage);
  if (i) assert.ok(chapter.startPage >= chapters[i - 1].startPage);
}
assert.equal(chapters[39].name, 'Ghafir'); assert.equal(chapters[40].arabic, 'فصلت'); assert.equal(chapters[73].arabic, 'المدثر');
const originals = new URL('quran_pages/', root);
try {
  await fs.access(originals);
  for (const chapter of chapters) {
    const directory = new URL(`${chapter.number}/`, originals);
    const pages = [];
    for (const name of await fs.readdir(directory)) {
      const match = name.match(/-(\d+)\.jpg$/);
      if (!match) continue;
      const page = Number(match[1]) + 1;
      pages.push(page);
      const original = await fs.readFile(new URL(encodeURIComponent(name), directory));
      assert.equal(crypto.createHash('sha256').update(original).digest('hex'), manifest.pages[page - 1].sourceSha256, `Original scan ${page}`);
    }
    assert.equal(Math.min(...pages), chapter.startPage);
    assert.equal(Math.max(...pages), chapter.endPage);
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  // Store build archives intentionally exclude the original, unoptimized copies.
  console.log('Original scan directory absent; packaged assets verified independently.');
}
console.log(`Verified 114 chapters and all 604 assets, checksums, image dimensions, and page references (${(bytes / 1024 / 1024).toFixed(1)} MiB).`);
