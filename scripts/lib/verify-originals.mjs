import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

export async function verifyOriginals(originals, chapters, manifestPages) {
  try {
    await fs.access(originals);
  } catch (error) {
    // Build archives omit the entire source directory, never individual chapters.
    if (error.code === 'ENOENT') return false;
    throw error;
  }
  const expected = new Map(manifestPages.map(page => [page.page, page.sourceSha256]));
  for (const chapter of chapters) {
    const directory = new URL(`${chapter.number}/`, originals);
    const pages = [];
    for (const name of await fs.readdir(directory)) {
      const match = name.match(/-(\d+)\.jpg$/);
      if (!match) continue;
      const page = Number(match[1]) + 1;
      assert.ok(expected.has(page), `Unexpected original scan ${page}`);
      pages.push(page);
      const original = await fs.readFile(new URL(encodeURIComponent(name), directory));
      assert.equal(crypto.createHash('sha256').update(original).digest('hex'), expected.get(page), `Original scan ${page}`);
    }
    const range = Array.from({ length: chapter.endPage - chapter.startPage + 1 }, (_, i) => chapter.startPage + i);
    assert.deepEqual(pages.sort((a, b) => a - b), range, `Original scan sequence for chapter ${chapter.number}`);
  }
  return true;
}
