import chapters from './data/chapters.json';
import { normalizeSearch } from './model';

export type Chapter = { number: number; name: string; meaning: string; arabic: string; startPage: number; endPage: number };
export const CHAPTERS: Chapter[] = chapters;
export const chaptersAt = (page: number) => CHAPTERS.filter(c => page >= c.startPage && page <= c.endPage);
export const pageTitle = (page: number) => chaptersAt(page).map(c => c.name).join(' · ');
export function findChapters(query: string) {
  const term = normalizeSearch(query);
  return CHAPTERS.filter(c => [String(c.number), c.name, c.meaning, c.arabic, ...(c.number === 40 ? ['Al-Mumin', 'المؤمن'] : []), ...(c.number === 17 ? ['Bani Israil', 'بني إسرائيل'] : [])].some(v => normalizeSearch(v).includes(term)));
}
