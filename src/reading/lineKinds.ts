import type { GlyphPage, LineKind } from './layout.ts';

// These are the two drawn basmalah forms in the checksum-pinned source edition.
const basmalaForms = new Set([
  'd99297961820831a-198,d99297961820831a-199,d99297961820831a-200',
  'c96cef53e720fe11-72,c96cef53e720fe11-73,c96cef53e720fe11-74',
]);

export function lineKinds(page: GlyphPage, metadataPrefix?: string): LineKind[] {
  const kinds: LineKind[] = page.lines.map(() => 'body');
  page.lines.forEach((line, index) => {
    const ids = new Set(line.words.flatMap(word => word.g.map(g => g[0])));
    const heading = (ids.has('1c87ad9113dbeb7e-193') && ids.has('1c87ad9113dbeb7e-194'))
      || (ids.has('bbe688e060cbbfb3-155') && ids.has('bbe688e060cbbfb3-156'));
    if (line.words.length === 1 && basmalaForms.has(line.words[0]!.g.map(g => g[0]).join(','))) kinds[index] = 'basmala';
    // Both source ornament pairs identify titles independently of alignment.
    if (heading) kinds[index] = 'heading';
    else if (metadataPrefix && line.words.some(word => word.g.some(g => g[0].startsWith(metadataPrefix)))) kinds[index] = 'metadata';
  });
  // Aal-e-Imran's chapter count is a source ligature, without metadata-font digits.
  if (page.page === 50) kinds[1] = 'metadata';
  // Al-Fatihah's basmalah is its first numbered ayah, drawn as separate groups.
  if (page.page === 1) kinds[2] = 'basmala';
  return kinds;
}
