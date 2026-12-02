import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
import { verifyOriginals } from '../scripts/lib/verify-originals.mjs';

const chapters = [{ number: 1, startPage: 1, endPage: 3 }];
const bytes = Buffer.from('scan fixture');
const sourceSha256 = crypto.createHash('sha256').update(bytes).digest('hex');
const pages = [1, 2, 3].map(page => ({ page, sourceSha256 }));

async function fixture(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'mushaf-content-'));
  assert.equal(path.dirname(directory), path.resolve(os.tmpdir()));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return pathToFileURL(directory + path.sep);
}

test('build archives may omit the entire original scan directory', async t => {
  const root = new URL('originals/', await fixture(t));
  assert.equal(await verifyOriginals(root, chapters, pages), false);
});

test('an existing original root cannot hide a missing chapter', async t => {
  const root = await fixture(t);
  await assert.rejects(verifyOriginals(root, chapters, pages), { code: 'ENOENT' });
});

test('an original chapter must contain every page in its range', async t => {
  const root = await fixture(t);
  const chapter = new URL('1/', root);
  await fs.mkdir(chapter);
  for (const page of [1, 3]) await fs.writeFile(new URL(`scan-${page - 1}.jpg`, chapter), bytes);
  await assert.rejects(verifyOriginals(root, chapters, pages), /Original scan sequence/);
});

test('complete originals pass and altered bytes fail their checksum', async t => {
  const root = await fixture(t);
  const chapter = new URL('1/', root);
  await fs.mkdir(chapter);
  for (const page of [1, 2, 3]) await fs.writeFile(new URL(`scan%20%23-${page - 1}.jpg`, chapter), bytes);
  assert.equal(await verifyOriginals(root, chapters, pages), true);
  await fs.writeFile(new URL('scan%20%23-1.jpg', chapter), 'altered fixture');
  await assert.rejects(verifyOriginals(root, chapters, pages), /Original scan 2/);
});
