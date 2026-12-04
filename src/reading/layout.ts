export type GlyphPlacement = [id: string, x: number, y: number, size: number, color: string];
export type GlyphWord = { x: number; w: number; t: number; b: number; g: GlyphPlacement[] };
export type GlyphLine = { y: number; centered: boolean; words: GlyphWord[] };
export type GlyphPage = { page: number; lines: GlyphLine[] };
export type GlyphDictionary = Record<string, { d: string; b: number[] }>;
export type LineKind = 'heading' | 'metadata' | 'basmala' | 'body';
export type ReadingRow = {
  key: string; width: number; height: number; baseline: number;
  kind: LineKind;
  words: { word: GlyphWord; x: number; scale: number }[];
};
