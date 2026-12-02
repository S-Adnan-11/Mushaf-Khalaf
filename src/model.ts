import { DEFAULT_READING_SIZE, MAX_READING_SIZE, MIN_READING_SIZE } from './reading/layout.ts';

export const TOTAL_PAGES = 604;
export type Appearance = 'system' | 'light' | 'dark';
export type Bookmark = { page: number; label: string; createdAt: string };
export type Settings = {
  appearance: Appearance; keepAwake: boolean; haptics: boolean; rightToLeft: boolean;
  readingView: 'mushaf' | 'adaptive' | 'original'; readingSize: number;
};
export type ReadingState = {
  version: 1;
  lastPage: number | null;
  lastReadAt: string | null;
  bookmarks: Bookmark[];
  settings: Settings;
};
export const initialState: ReadingState = {
  version: 1, lastPage: null, lastReadAt: null, bookmarks: [],
  settings: { appearance: 'system', keepAwake: true, haptics: true, rightToLeft: true,
    readingView: 'mushaf', readingSize: DEFAULT_READING_SIZE },
};
export const isPage = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= TOTAL_PAGES;
export const clampPage = (value: number) => Number.isFinite(value) ? Math.min(TOTAL_PAGES, Math.max(1, Math.round(value))) : 1;

export function normalizeSearch(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[‘’'`\-\s]/g, '')
    .replace(/[٠-٩]/g, n => String('٠١٢٣٤٥٦٧٨٩'.indexOf(n)));
}

export function parsePageInput(text: string): number | null {
  const normalized = text.trim().replace(/[٠-٩]/g, n => String('٠١٢٣٤٥٦٧٨٩'.indexOf(n)));
  if (!/^\d{1,3}$/.test(normalized)) return null;
  const page = Number(normalized);
  return isPage(page) ? page : null;
}

// Persisted data is untrusted: validate every field and recover valid bookmarks independently.
export function decodeState(raw: string | null): ReadingState {
  if (!raw) return { ...initialState, bookmarks: [], settings: { ...initialState.settings } };
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || data.version !== 1) throw Error('Unsupported saved data');
  const bookmarks: Bookmark[] = [];
  for (const item of Array.isArray(data.bookmarks) ? data.bookmarks : []) {
    if (item && isPage(item.page) && !bookmarks.some(b => b.page === item.page)) {
      bookmarks.push({ page: item.page, label: typeof item.label === 'string' ? item.label.slice(0, 100) : '', createdAt: typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt)) ? item.createdAt : new Date(0).toISOString() });
    }
  }
  const settings = data.settings || {};
  return {
    version: 1, lastPage: isPage(data.lastPage) ? data.lastPage : null,
    lastReadAt: typeof data.lastReadAt === 'string' && !Number.isNaN(Date.parse(data.lastReadAt)) ? data.lastReadAt : null,
    bookmarks,
    settings: {
      appearance: ['system', 'light', 'dark'].includes(settings.appearance) ? settings.appearance : 'system',
      keepAwake: typeof settings.keepAwake === 'boolean' ? settings.keepAwake : true,
      haptics: typeof settings.haptics === 'boolean' ? settings.haptics : true,
      rightToLeft: typeof settings.rightToLeft === 'boolean' ? settings.rightToLeft : true,
      readingView: settings.readingView === 'original' || settings.readingView === 'adaptive' ? settings.readingView : 'mushaf',
      readingSize: typeof settings.readingSize === 'number' && Number.isFinite(settings.readingSize)
        ? Math.max(MIN_READING_SIZE, Math.min(MAX_READING_SIZE, settings.readingSize)) : DEFAULT_READING_SIZE,
    },
  };
}

export type Action =
  | { type: 'read'; page: number; at: string }
  | { type: 'toggleBookmark'; page: number; at: string }
  | { type: 'renameBookmark'; page: number; label: string }
  | { type: 'settings'; settings: Partial<Settings> };

export function reducer(state: ReadingState, action: Action): ReadingState {
  switch (action.type) {
    case 'read': return isPage(action.page) ? { ...state, lastPage: action.page, lastReadAt: action.at } : state;
    case 'toggleBookmark': return !isPage(action.page) ? state : {
      ...state, bookmarks: state.bookmarks.some(b => b.page === action.page)
        ? state.bookmarks.filter(b => b.page !== action.page)
        : [{ page: action.page, label: '', createdAt: action.at }, ...state.bookmarks],
    };
    case 'renameBookmark': return { ...state, bookmarks: state.bookmarks.map(b => b.page === action.page ? { ...b, label: action.label.trim().slice(0, 100) } : b) };
    case 'settings': return { ...state, settings: { ...state.settings, ...action.settings } };
  }
}

// Serialize writes so fast page turns cannot overwrite a more recent reading position.
export function createWriter(write: (value: string) => Promise<void>) {
  let queue = Promise.resolve();
  return (state: ReadingState) => {
    const snapshot = JSON.stringify(state);
    const pending = queue.catch(() => {}).then(() => write(snapshot));
    queue = pending;
    return pending;
  };
}
