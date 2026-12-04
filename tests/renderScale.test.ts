import assert from 'node:assert/strict';
import { test } from 'node:test';
import { glyphRenderScale, MAX_GLYPH_DIMENSION, MAX_GLYPH_PIXELS } from '../src/reading/renderScale.ts';

test('phone zoom redraws at higher detail and returns to native detail at rest', () => {
  assert.equal(glyphRenderScale(340, 486, 2, 1), 1);
  assert.equal(glyphRenderScale(340, 486, 2, 2), 2);
  assert.ok(glyphRenderScale(340, 486, 2, 4) > 3);
});

test('high-density phone and tablet page bitmaps stay within memory and dimension budgets', () => {
  for (const [width, height, density] of [[340, 486, 3], [760, 1086, 2], [1200, 1714, 3]] as const) {
    const scale = glyphRenderScale(width, height, density, 4);
    const w = width * density * scale; const h = height * density * scale;
    assert.ok(w * h <= MAX_GLYPH_PIXELS + .01);
    assert.ok(Math.max(w, h) <= MAX_GLYPH_DIMENSION + .01);
  }
  assert.throws(() => glyphRenderScale(0, 400, 2, 2));
  assert.throws(() => glyphRenderScale(300, 400, Infinity, 2));
});
