import type { GlyphPage } from './layout.ts';

export function createPageCache(read: (page: number) => Promise<GlyphPage>, capacity = 3) {
  if (!Number.isInteger(capacity) || capacity < 1) throw Error('A positive page cache capacity is required');
  const cache = new Map<number, Promise<GlyphPage>>();
  return (page: number): Promise<GlyphPage> => {
    if (!Number.isInteger(page) || page < 1 || page > 604) return Promise.reject(Error('Invalid reading page'));
    const existing = cache.get(page);
    if (existing) { cache.delete(page); cache.set(page, existing); return existing; }
    const pending = Promise.resolve().then(() => read(page)).then(value => {
      if (value.page !== page || !Array.isArray(value.lines) || !value.lines.length) throw Error('Incorrect reading page');
      return value;
    }).catch(error => {
      if (cache.get(page) === pending) cache.delete(page);
      throw error;
    });
    cache.set(page, pending);
    while (cache.size > capacity) cache.delete(cache.keys().next().value!);
    return pending;
  };
}
