import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, AppState, useColorScheme } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as SystemUI from 'expo-system-ui';
import { Action, createWriter, decodeState, initialState, ReadingState, reducer } from './model';
import { dark, light } from './theme';

const KEY = '@mushaf-khalaf/reading/v1';
const Context = createContext<{
  state: ReadingState; ready: boolean; issue: string | null; retry: () => void;
  dispatch: (action: Action) => void; feedback: () => void; theme: typeof light;
} | null>(null);

export function ReadingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [issue, setIssue] = useState<string | null>(null);
  const current = useRef(state);
  const writable = useRef(false);
  const writer = useRef(createWriter(value => AsyncStorage.setItem(KEY, value)));
  const system = useColorScheme();
  const theme = state.settings.appearance === 'dark' || (state.settings.appearance === 'system' && system === 'dark') ? dark : light;

  const save = useCallback((value: ReadingState) => {
    if (!writable.current) return;
    void writer.current(value).then(() => setIssue(null)).catch(() => setIssue('Your changes could not be saved on this device. Tap to retry.'));
  }, []);
  const hydrate = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      let restored: ReadingState;
      try { restored = decodeState(raw); }
      catch {
        // Keep a recovery copy rather than silently discarding an unreadable record.
        if (raw) await AsyncStorage.setItem(`${KEY}/recovery`, raw);
        restored = initialState;
        setIssue('Saved data was unreadable. A recovery copy was kept on this device.');
      }
      current.current = restored;
      setState(restored);
      writable.current = true;
      setReady(true);
    } catch { setIssue('Your saved reading could not be opened. Tap to retry.'); }
  }, []);
  // Hydration awaits AsyncStorage before updating React state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void hydrate(); }, [hydrate]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', status => { if (status !== 'active') save(current.current); });
    return () => listener.remove();
  }, [save]);
  useEffect(() => {
    Appearance.setColorScheme(state.settings.appearance === 'system' ? 'unspecified' : state.settings.appearance);
    void SystemUI.setBackgroundColorAsync(theme.bg).catch(() => {});
  }, [state.settings.appearance, theme.bg]);
  const dispatch = useCallback((action: Action) => {
    if (!writable.current) return;
    const next = reducer(current.current, action);
    current.current = next;
    setState(next);
    save(next);
  }, [save]);
  const feedback = useCallback(() => {
    if (current.current.settings.haptics) void Haptics.selectionAsync().catch(() => {});
  }, []);

  return <Context.Provider value={{ state, ready, issue, dispatch, feedback, theme, retry: () => {
    setIssue(null);
    if (!ready) void hydrate(); else save(current.current);
  } }}>{children}</Context.Provider>;
}

export function useReading() {
  const value = useContext(Context);
  if (!value) throw Error('ReadingProvider is required');
  return value;
}
