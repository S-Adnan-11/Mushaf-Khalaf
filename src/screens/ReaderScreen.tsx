import React, { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { pageTitle } from '../catalog';
import { TOTAL_PAGES } from '../model';
import { useReading } from '../store';
import { fonts } from '../theme';
import { IconButton, Sheet, Txt } from '../ui';
import { MushafPager } from '../reading/MushafPager';
import { READING_CHROME, READING_CHROME_MUTED, READING_CHROME_TEXT, READING_PAPER } from '../reading/svg';

export function ReaderScreen({ page, setPage, close, jump, focus, setFocus }: {
  page: number; setPage: (page: number) => void; close: () => void; jump: () => void; focus: boolean; setFocus: (value: boolean) => void;
}) {
  const { state, dispatch, theme, feedback } = useReading();
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [zoomFn, setZoomFn] = useState<(amount: number) => void>(() => () => {});
  const [turnFn, setTurnFn] = useState<(delta: number) => void>(() => () => {});
  const [announcement, setAnnouncement] = useState('');
  const [options, setOptions] = useState(false);
  const registerZoom = useCallback((fn: (amount: number) => void) => setZoomFn(() => fn), []);
  const registerTurn = useCallback((fn: (delta: number) => void) => setTurnFn(() => fn), []);
  const selected = state.bookmarks.some(b => b.page === page);
  const ink = READING_CHROME_TEXT, muted = READING_CHROME_MUTED, line = '#517568';
  const resize = (amount: number) => {
    zoomFn(amount * .5); setOptions(false);
  };
  const navigate = useCallback((target: number) => { feedback(); setPage(target); }, [feedback, setPage]);
  const move = useCallback((delta: number) => {
    const target = page + delta;
    if (target < 1 || target > TOTAL_PAGES) return;
    turnFn(delta);
  }, [page, turnFn]);
  const toggleFocus = useCallback(() => setFocus(!focus), [focus, setFocus]);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(`Page ${page}`); }, [page]);
  useEffect(() => {
    if (state.settings.keepAwake) void activateKeepAwakeAsync('mushaf-reader').catch(() => {});
    return () => { void deactivateKeepAwake('mushaf-reader').catch(() => {}); };
  }, [state.settings.keepAwake]);
  useEffect(() => {
    if (!announcement) return;
    const timeout = setTimeout(() => setAnnouncement(''), 1800);
    return () => clearTimeout(timeout);
  }, [announcement]);
  return <View style={{ flex: 1, backgroundColor: READING_PAPER }}>
    <View style={{ backgroundColor: READING_CHROME }}><View style={{ height: 62, width: '100%', maxWidth: 784, alignSelf: 'center', paddingHorizontal: focus ? 15 : 6, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      {focus ? <><Txt numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ flex: 1, fontFamily: fonts.display, fontSize: 23, lineHeight: 30, color: muted }}>{pageTitle(page)}</Txt><Txt numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: muted, fontSize: 11, lineHeight: 18, letterSpacing: .5 }}>KHALAF ‘AN HAMZAH</Txt></> : <>
        <IconButton icon="left" label="Close reader" onPress={close} color={ink} />
        <Pressable accessibilityRole="button" accessibilityLabel={`Page ${page}. Go to a page`} onPress={jump} style={{ flex: 1, paddingHorizontal: 3 }}><Txt numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: ink }}>{pageTitle(page)}</Txt><Txt maxFontSizeMultiplier={1.1} style={{ fontSize: 10, color: muted, lineHeight: 16, letterSpacing: .4 }}>KHALAF ‘AN HAMZAH</Txt></Pressable>
        <IconButton icon="plus" label="Reading options" onPress={() => setOptions(true)} color={ink} />
        <IconButton icon="bookmark" label={selected ? `Remove bookmark from page ${page}` : `Bookmark page ${page}`} selected={selected} color={ink} style={selected ? { backgroundColor: '#315D4D' } : undefined} onPress={() => {
          dispatch({ type: 'toggleBookmark', page, at: new Date().toISOString() }); feedback();
          const message = selected ? 'Bookmark removed' : 'Page saved to bookmarks'; setAnnouncement(message); AccessibilityInfo.announceForAccessibility(message);
        }} />
      </>}
    </View></View>
    <View onLayout={event => { const { width, height } = event.nativeEvent.layout; setViewport(previous => previous.width === width && previous.height === height ? previous : { width, height }); }} style={{ flex: 1, overflow: 'hidden' }}>
      {viewport.width > 0 && viewport.height > 0 && <MushafPager key={`${viewport.width}:${viewport.height}:${state.settings.rightToLeft}`} page={page} width={viewport.width} height={viewport.height} rightToLeft={state.settings.rightToLeft}
        onPage={navigate} onFocus={toggleFocus} registerZoom={registerZoom} registerTurn={registerTurn} />}
      {!!announcement && <View pointerEvents="none" style={{ position: 'absolute', bottom: 12, alignSelf: 'center', borderRadius: 24, paddingVertical: 9, paddingHorizontal: 16, backgroundColor: theme.hero }}><Txt accessibilityLiveRegion="polite" style={{ color: theme.heroText, fontSize: 12 }}>{announcement}</Txt></View>}
    </View>
    <View style={{ backgroundColor: READING_CHROME }}><View style={{ height: 64, width: '100%', maxWidth: 784, alignSelf: 'center', paddingHorizontal: 10, justifyContent: 'center' }}>
      {focus ? <Pressable accessibilityRole="button" accessibilityLabel="Show reading controls" onPress={() => setFocus(false)} style={{ minHeight: 48, minWidth: 100, alignSelf: 'center', flexDirection: 'row', gap: 14, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 24, height: 1, backgroundColor: line }} /><Txt maxFontSizeMultiplier={1.3} style={{ fontFamily: fonts.display, fontSize: 25, lineHeight: 31, color: muted }}>{page}</Txt><View style={{ width: 24, height: 1, backgroundColor: line }} />
      </Pressable> : <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 3 }}>
        <IconButton icon={state.settings.rightToLeft ? 'left' : 'right'} label="Next page" disabled={page === TOTAL_PAGES} onPress={() => move(1)} color={ink} />
        <Pressable accessibilityRole="button" accessibilityLabel={`Page ${page} of ${TOTAL_PAGES}. Go to page`} onPress={jump} style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7 }}><Txt maxFontSizeMultiplier={1.3} style={{ color: ink, fontFamily: fonts.display, fontSize: 24, lineHeight: 31 }}>{page}</Txt><Txt maxFontSizeMultiplier={1.2} style={{ color: muted, fontSize: 11 }}> / {TOTAL_PAGES}</Txt></Pressable>
        <IconButton icon={state.settings.rightToLeft ? 'right' : 'left'} label="Previous page" disabled={page === 1} onPress={() => move(-1)} color={ink} />
        <IconButton icon="expand" label="Enter focus mode" onPress={() => setFocus(true)} color={muted} />
      </View>}
    </View></View>
    <Sheet title="Reading options" visible={options} onClose={() => setOptions(false)}><View style={{ gap: 10 }}>
      <Txt style={{ color: theme.muted }}>Pinch or double tap the page to zoom. Drag to move around.</Txt>
      <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Txt>Page zoom</Txt><View style={{ flexDirection: 'row', gap: 8 }}>
        <IconButton icon="minus" label="Zoom out" onPress={() => resize(-1)} />
        <IconButton icon="plus" label="Zoom in" onPress={() => resize(1)} />
      </View></View>
    </View></Sheet>
  </View>;
}
