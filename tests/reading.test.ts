import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampPage, createWriter, decodeState, initialState, isPage, normalizeSearch, parsePageInput, reducer } from '../src/model.ts';

test('reader accepts only real pages and clamps navigation safely', () => {
  for (const invalid of [-1, 0, 605, 1.5, NaN, Infinity, '2', null]) assert.equal(isPage(invalid), false);
  assert.equal(isPage(1), true); assert.equal(isPage(604), true);
  assert.equal(clampPage(605), 604); assert.equal(clampPage(-20), 1); assert.equal(clampPage(NaN), 1);
  assert.equal(parsePageInput('٦٠٤'), 604); assert.equal(parsePageInput(' 42 '), 42);
  for (const invalid of ['0', '605', '1e2', '1.2', '-1', '', '  ']) assert.equal(parsePageInput(invalid), null);
});

test('Arabic search tolerates tashkeel and alef variants; English tolerates punctuation', () => {
  assert.equal(normalizeSearch('الْفَاتِحَة'), normalizeSearch('الفاتحه'));
  assert.equal(normalizeSearch('إبراهيم'), normalizeSearch('ابراهيم'));
  assert.equal(normalizeSearch('Al-Mu’minun'), normalizeSearch('al muminun'));
  assert.equal(normalizeSearch('١١٤'), '114');
});

test('reading, bookmarks, labels and preferences survive a full storage round trip', () => {
  let state = reducer(initialState, { type: 'read', page: 604, at: '2026-12-02T10:00:00Z' });
  state = reducer(state, { type: 'toggleBookmark', page: 604, at: '2026-12-02T10:00:00Z' });
  state = reducer(state, { type: 'renameBookmark', page: 604, label: '  Evening recitation  ' });
  state = reducer(state, { type: 'settings', settings: { appearance: 'dark', keepAwake: false, rightToLeft: false } });
  assert.deepEqual(decodeState(JSON.stringify(state)), state);
  assert.equal(state.bookmarks[0]?.label, 'Evening recitation');
  assert.equal(reducer(state, { type: 'toggleBookmark', page: 604, at: '' }).bookmarks.length, 0);
  assert.deepEqual(initialState.bookmarks, []);
});

test('malformed records do not become navigation targets or duplicate bookmarks', () => {
  assert.throws(() => decodeState('{bad'));
  assert.throws(() => decodeState('{"version":2}'));
  const state = decodeState(JSON.stringify({ version: 1, lastPage: 605, bookmarks: [null, { page: 0 }, { page: 7 }, { page: 7, label: 'duplicate' }, { page: 604, label: 'x'.repeat(1000) }], settings: { appearance: 'anything', keepAwake: 'true', haptics: false } }));
  assert.equal(state.lastPage, null); assert.equal(state.bookmarks.length, 2);
  assert.equal(state.bookmarks[1]?.label.length, 100); assert.equal(state.settings.appearance, 'system');
  assert.equal(state.settings.keepAwake, true); assert.equal(state.settings.haptics, false);
  assert.equal(reducer(state, { type: 'read', page: -1, at: '' }), state);
});

test('existing saved places migrate to reading-view preferences without changing bookmarks', () => {
  const old = { version: 1, lastPage: 192, bookmarks: [{ page: 604, label: 'Saved', createdAt: '2026-12-02T10:00:00Z' }], settings: { appearance: 'dark', rightToLeft: false } };
  const restored = decodeState(JSON.stringify(old));
  assert.equal(restored.lastPage, 192); assert.equal(restored.bookmarks[0]?.label, 'Saved');
  assert.equal(restored.settings.readingView, 'mushaf'); assert.equal(restored.settings.readingSize, 32);
  assert.equal(restored.settings.appearance, 'dark'); assert.equal(restored.settings.rightToLeft, false);
  const original = decodeState(JSON.stringify({ ...old, settings: { ...old.settings, readingView: 'original', readingSize: 44 } }));
  assert.equal(original.settings.readingView, 'mushaf');
  assert.equal(original.settings.readingSize, 44);
  assert.deepEqual(original.bookmarks, restored.bookmarks);
  assert.equal(decodeState(JSON.stringify({ ...old, settings: { readingSize: 10000 } })).settings.readingSize, 56);
  for (const readingView of ['adaptive', 'mushaf'] as const) {
    const saved = reducer(restored, { type: 'settings', settings: { readingView, readingSize: 40 } });
    assert.deepEqual(decodeState(JSON.stringify(saved)), saved);
  }
});

test('fast navigation writes in order and recovers after a failed storage write', async () => {
  const pages: number[] = [];
  let release: () => void = () => {};
  const barrier = new Promise<void>(resolve => { release = resolve; });
  const write = createWriter(async raw => {
    const page = JSON.parse(raw).lastPage;
    if (page === 1) await barrier;
    if (page === 2) throw Error('disk full');
    pages.push(page);
  });
  const first = write({ ...initialState, lastPage: 1 });
  const failed = write({ ...initialState, lastPage: 2 });
  const third = write({ ...initialState, lastPage: 3 });
  release(); await first; await assert.rejects(failed); await third;
  assert.deepEqual(pages, [1, 3]);
});
