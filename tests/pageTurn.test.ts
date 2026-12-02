import assert from 'node:assert/strict';
import { test } from 'node:test';
import { panIntent, swipeTarget } from '../src/reading/pageTurn.ts';

test('zero and tiny activation updates do not lock a horizontal swipe into vertical panning', () => {
  assert.equal(panIntent(0, 0, 1), 0);
  assert.equal(panIntent(2, 1, 1), 0);
  assert.equal(panIntent(30, 2, 1), 1);
  assert.equal(panIntent(2, 30, 1), 2);
  assert.equal(panIntent(30, 2, 2), 2);
});

test('direction follows the reading preference and page boundaries', () => {
  assert.equal(swipeTarget(329, 160, 200, 360, true, false), 330);
  assert.equal(swipeTarget(329, 160, 200, 360, false, false), 328);
  assert.equal(swipeTarget(329, -160, -200, 360, false, false), 330);
  assert.equal(swipeTarget(604, 160, 200, 360, true, false), null);
  assert.equal(swipeTarget(1, -160, -200, 360, true, false), null);
});

test('cancelled, short and reversed drags do not unexpectedly turn a page', () => {
  assert.equal(swipeTarget(329, 160, 1000, 360, true, true), null);
  assert.equal(swipeTarget(329, 16, 200, 360, true, false), null);
  assert.equal(swipeTarget(329, 40, -1000, 360, true, false), null);
  assert.equal(swipeTarget(329, 35, 1000, 360, true, false), 330);
});
