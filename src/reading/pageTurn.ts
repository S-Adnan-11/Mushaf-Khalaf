export function panIntent(translationX: number, translationY: number, scale: number): number {
  'worklet';
  if (Math.max(Math.abs(translationX), Math.abs(translationY)) < 8) return 0;
  return scale <= 1.05 && Math.abs(translationX) > Math.abs(translationY) * 1.3 ? 1 : 2;
}

export function swipeTarget(page: number, translation: number, velocity: number, width: number, rightToLeft: boolean, canceled: boolean): number | null {
  'worklet';
  if (canceled) return null;
  const enough = Math.abs(translation) > Math.min(72, width * .2) || Math.abs(velocity) > 650 && Math.abs(translation) > 20;
  const projected = translation + velocity * .12;
  if (!enough || projected * translation <= 0) return null;
  const target = page + (projected > 0 ? 1 : -1) * (rightToLeft ? 1 : -1);
  return target >= 1 && target <= 604 ? target : null;
}
