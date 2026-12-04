import React, { Component, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { clampPage, parsePageInput, TOTAL_PAGES } from './model';
import { ReadingProvider, useReading } from './store';
import { fonts } from './theme';
import { Button, Icon, IconName, Sheet, Txt } from './ui';
import { MushafScreen } from './screens/MushafScreen';
import { SavedScreen } from './screens/SavedScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ReaderScreen } from './screens/ReaderScreen';
import { READING_PAPER } from './reading/svg';

void SplashScreen.preventAutoHideAsync().catch(() => {});
type Tab = 'mushaf' | 'saved' | 'settings';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { void SplashScreen.hideAsync().catch(() => {}); }
  render() {
    if (this.state.failed) return <View style={{ flex: 1, backgroundColor: '#F7F5EE', justifyContent: 'center', padding: 32, gap: 20 }}><Text style={{ color: '#163D33', fontSize: 26 }}>The reader needs a fresh start.</Text><Text style={{ color: '#163D33', fontSize: 16 }}>Your saved pages remain on this device.</Text><Pressable accessibilityRole="button" onPress={() => this.setState({ failed: false })} style={{ backgroundColor: '#123F35', borderRadius: 12, padding: 18 }}><Text style={{ color: '#FFF', textAlign: 'center' }}>Try again</Text></Pressable></View>;
    return this.props.children;
  }
}

function AppContent() {
  const { state, ready, issue, retry, dispatch, theme, feedback } = useReading();
  const [tab, setTab] = useState<Tab>('mushaf');
  const [page, setPage] = useState<number | null>(null);
  const [focus, setFocus] = useState(true);
  const [jumping, setJumping] = useState(false);
  const [pageInput, setPageInput] = useState('');
  const [pageError, setPageError] = useState(false);
  const insets = useSafeAreaInsets();
  const [loaded, fontError] = useFonts({
    DMSans: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    DMSansMedium: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
    DMSansBold: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
    Cormorant: require('@expo-google-fonts/cormorant-garamond/500Medium/CormorantGaramond_500Medium.ttf'),
    Naskh: require('@expo-google-fonts/noto-naskh-arabic/400Regular/NotoNaskhArabic_400Regular.ttf'),
  });
  useEffect(() => {
    if ((loaded || fontError) && (ready || issue)) void SplashScreen.hideAsync().catch(() => {});
  }, [loaded, fontError, ready, issue]);
  const openPage = useCallback((target: number) => {
    const valid = clampPage(target);
    setPage(valid);
    dispatch({ type: 'read', page: valid, at: new Date().toISOString() });
  }, [dispatch]);
  const closeReader = useCallback(() => { setPage(null); setFocus(true); }, []);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page !== null && focus) { setFocus(false); return true; }
      if (page !== null) { closeReader(); return true; }
      if (tab !== 'mushaf') { setTab('mushaf'); return true; }
      return false;
    });
    return () => listener.remove();
  }, [closeReader, focus, page, tab]);
  const jump = () => { setPageInput(''); setPageError(false); setJumping(true); };
  const submitPage = () => {
    const target = parsePageInput(pageInput);
    if (target === null) { setPageError(true); return; }
    openPage(target); setJumping(false); feedback();
  };
  if ((!loaded && !fontError) || !ready) return <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 20 }}><StatusBar style={theme.dark ? 'light' : 'dark'} />{issue ? <><Txt>{issue}</Txt><Button label="Retry opening saved reading" onPress={retry} /></> : <ActivityIndicator color={theme.accent} accessibilityLabel="Opening Mushaf" />}</SafeAreaView>;
  const tabs: { key: Tab; label: string; icon: IconName }[] = [{ key: 'mushaf', label: 'Mushaf', icon: 'book' }, { key: 'saved', label: 'Saved', icon: 'bookmark' }, { key: 'settings', label: 'Settings', icon: 'settings' }];
  const fullscreen = page !== null && focus;
  return <SafeAreaView edges={fullscreen ? ['left', 'right'] : ['top', 'left', 'right']} style={{ flex: 1, backgroundColor: page === null ? theme.bg : fullscreen ? READING_PAPER : theme.readingBar }}>
    <StatusBar hidden={fullscreen && !jumping} style={theme.dark ? 'light' : 'dark'} /><NavigationBar hidden={fullscreen && !jumping} style={theme.dark ? 'light' : 'dark'} />
    {!!issue && <Pressable accessibilityRole="button" accessibilityLabel={issue} onPress={retry} style={{ padding: 12, backgroundColor: theme.soft }}><Txt accessibilityLiveRegion="polite" style={{ fontSize: 12, textAlign: 'center' }}>{issue}</Txt></Pressable>}
    <View style={{ flex: 1, width: '100%', maxWidth: page === null ? 760 : undefined, alignSelf: 'center' }}>
      <View style={{ flex: 1, display: page === null && tab === 'mushaf' ? 'flex' : 'none' }}><MushafScreen openPage={openPage} jump={jump} /></View>
      <View style={{ flex: 1, display: page === null && tab === 'saved' ? 'flex' : 'none' }}><SavedScreen openPage={openPage} /></View>
      <View style={{ flex: 1, display: page === null && tab === 'settings' ? 'flex' : 'none' }}><SettingsScreen /></View>
      {page !== null && <ReaderScreen page={page} setPage={openPage} close={closeReader} jump={jump} focus={focus} setFocus={setFocus} />}
    </View>
    {page === null ? <View style={{ borderTopWidth: 1, borderColor: theme.line, backgroundColor: theme.surface, paddingBottom: Math.max(insets.bottom, 10), paddingTop: 9 }}><View style={{ flexDirection: 'row', width: '100%', maxWidth: 650, alignSelf: 'center' }}>{tabs.map(item => <Pressable key={item.key} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected: tab === item.key }} onPress={() => { setTab(item.key); feedback(); }} style={{ flex: 1, minHeight: 57, alignItems: 'center', justifyContent: 'center', gap: 4 }}><View style={{ width: 52, height: 29, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === item.key ? theme.greenSoft : theme.surface, overflow: 'hidden' }}><Icon name={item.icon} size={21} color={tab === item.key ? theme.ink : theme.muted} /></View><Txt style={{ fontFamily: tab === item.key ? fonts.bold : fonts.body, fontSize: 10, lineHeight: 16, color: tab === item.key ? theme.ink : theme.muted }}>{item.label}</Txt></Pressable>)}</View></View> : !fullscreen && <View style={{ height: insets.bottom, backgroundColor: theme.readingBar }} />}
    <Sheet title="Go to a page" visible={jumping} onClose={() => setJumping(false)}>
      <Txt style={{ color: theme.muted, marginBottom: 18 }}>Jump to any page by typing it&apos;s page number.</Txt>
      <TextInput autoFocus accessibilityLabel="Page number" value={pageInput} onChangeText={value => { setPageInput(value); setPageError(false); }} placeholder={String(page || state.lastPage || 1)} placeholderTextColor={theme.muted} keyboardType="number-pad" returnKeyType="go" onSubmitEditing={submitPage} maxLength={3} selectTextOnFocus style={{ borderWidth: 1, borderColor: pageError ? theme.danger : theme.line, color: theme.ink, fontFamily: fonts.medium, fontVariant: ['lining-nums', 'tabular-nums'], fontSize: 38, textAlign: 'center', padding: 12, borderRadius: 16, backgroundColor: theme.bg, minHeight: 76 }} />
      {pageError && <Txt accessibilityLiveRegion="polite" style={{ color: theme.danger, fontSize: 12, marginTop: 8 }}>Enter a whole page number between 1 and {TOTAL_PAGES}.</Txt>}
      <View style={{ marginTop: 18 }}><Button label="Open page" icon="book" onPress={submitPage} /></View>
    </Sheet>
  </SafeAreaView>;
}

export default function App() {
  return <ErrorBoundary><GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><ReadingProvider><AppContent /></ReadingProvider></SafeAreaProvider></GestureHandlerRootView></ErrorBoundary>;
}
