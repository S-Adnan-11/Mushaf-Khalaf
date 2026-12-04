import type { GlyphPage, LineKind } from './layout.ts';

// These are the two drawn basmalah forms in the checksum-pinned source edition.
const basmalaForms = new Set([
  'd99297961820831a-198,d99297961820831a-199,d99297961820831a-200',
  'c96cef53e720fe11-72,c96cef53e720fe11-73,c96cef53e720fe11-74',
]);

export function lineKinds(page: GlyphPage, metadataPrefix?: string): LineKind[] {
  const kinds: LineKind[] = page.lines.map(() => 'body');
  page.lines.forEach((line, index) => {
    if (line.words.length === 1 && basmalaForms.has(line.words[0]!.g.map(g => g[0]).join(','))) kinds[index] = 'basmala';
    if (metadataPrefix && line.words.some(word => word.g.some(g => g[0].startsWith(metadataPrefix)))) {
      const previous = page.lines[index - 1];
      if (previous?.centered && kinds[index - 1] === 'body') {
        kinds[index - 1] = 'heading'; kinds[index] = 'metadata';
      } else kinds[index] = 'heading';
    }
  });
  // Aal-e-Imran's chapter count is a source ligature, without metadata-font digits.
  if (page.page === 50) { kinds[0] = 'heading'; kinds[1] = 'metadata'; }
  // Al-Fatihah's basmalah is its first numbered ayah, drawn as separate groups.
  if (page.page === 1) kinds[2] = 'basmala';
  return kinds;
}
