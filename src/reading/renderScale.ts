export const MAX_GLYPH_PIXELS = 8 * 1024 * 1024;
export const MAX_GLYPH_DIMENSION = 4094;

export function glyphRenderScale(width: number, height: number, density: number, zoom: number): number {
  if (![width, height, density, zoom].every(value => Number.isFinite(value) && value > 0)) {
    throw Error('Positive render dimensions, density and zoom are required');
  }
  const pixelWidth = width * density; const pixelHeight = height * density;
  return Math.min(Math.max(1, Math.min(4, zoom)),
    MAX_GLYPH_DIMENSION / Math.max(pixelWidth, pixelHeight),
    Math.sqrt(MAX_GLYPH_PIXELS / (pixelWidth * pixelHeight)));
}
