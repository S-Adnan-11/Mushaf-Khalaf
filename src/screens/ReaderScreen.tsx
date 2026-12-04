import React, { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Pressable, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { GestureDetector, useCompetingGestures, useExclusiveGestures, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { chaptersAt, pageTitle } from '../catalog';
import { TOTAL_PAGES } from '../model';
import { pageAssets } from '../data/pageAssets';
import manifest from '../data/content-manifest.json';
import { useReading } from '../store';
import { fonts } from '../theme';
import { Button, Eyebrow, Icon, IconButton, Sheet, Txt } from '../ui';
import { AdaptivePage } from '../reading/AdaptivePage';
import { MAX_READING_SIZE, MIN_READING_SIZE } from '../reading/layout';
import { MUSHAF_ASPECT } from '../reading/mushafLayout';
import { MushafPage } from '../reading/MushafPage';
import { useGlyphPage } from '../reading/useGlyphPage';
import { readingViews } from '../reading/views';

function ZoomPage({ page, width, height, landscape, onTurn, onStep, onFocus, registerZoom, view, showOriginal }: { page: number; width: number; height: number; landscape: boolean; onTurn: (delta: number) => void; onStep: (delta: number) => void; onFocus: () => void; registerZoom: (fn: (amount: number) => void) => void; view: 'mushaf' | 'original'; showOriginal: () => void }) {
  const { theme } = useReading();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [glyphResolution, setGlyphResolution] = useState(1);
  const glyphs = useGlyphPage(page, view === 'mushaf');
  const entry = manifest.pages[page - 1]!;
  const sourceWidth = view === 'mushaf' ? MUSHAF_ASPECT * 1000 : entry.width;
  const sourceHeight = view === 'mushaf' ? 1000 : entry.height;
  const fit = landscape ? Math.max(1, width - 24) / sourceWidth : Math.min(Math.max(1, width - 16) / sourceWidth, Math.max(1, height - 12) / sourceHeight);
  const imageWidth = sourceWidth * fit;
  const imageHeight = sourceHeight * fit;
  const scale = useSharedValue(1);
  const baseScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(Math.max(0, (imageHeight - height) / 2));
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(0);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  useEffect(() => {
    const boundX = Math.max(0, (imageWidth * scale.get() - width) / 2);
    const boundY = Math.max(0, (imageHeight * scale.get() - height) / 2);
    x.set(Math.max(-boundX, Math.min(boundX, x.get())));
    y.set(Math.max(-boundY, Math.min(boundY, y.get())));
  }, [height, imageHeight, imageWidth, scale, width, x, y]);
  const constrain = (value: number, bound: number) => {
    'worklet';
    return Math.max(-Math.max(0, bound), Math.min(Math.max(0, bound), value));
  };
  const zoom = useCallback((amount: number) => {
    const previous = scale.get();
    const target = amount === 0 ? (previous > 1.1 ? 1 : 2) : Math.max(1, Math.min(4, previous + amount));
    if (view === 'mushaf') setGlyphResolution(Math.ceil(target));
    scale.set(withTiming(target, { duration: 180 }));
    const boundX = Math.max(0, (imageWidth * target - width) / 2);
    const boundY = Math.max(0, (imageHeight * target - height) / 2);
    x.set(withTiming(Math.max(-boundX, Math.min(boundX, x.get() * target / previous)), { duration: 180 }));
    y.set(withTiming(Math.max(-boundY, Math.min(boundY, y.get() * target / previous)), { duration: 180 }));
    AccessibilityInfo.announceForAccessibility(`Zoom ${Math.round(target * 100)} percent`);
  }, [height, imageHeight, imageWidth, scale, view, width, x, y]);
  useEffect(() => { registerZoom(zoom); }, [registerZoom, zoom]);
  const pinch = usePinchGesture({
    onActivate: e => { baseScale.set(scale.get()); baseX.set(x.get()); baseY.set(y.get()); focalX.set(e.focalX - width / 2); focalY.set(e.focalY - height / 2); if (view === 'mushaf') scheduleOnRN(setGlyphResolution, 4); },
    onUpdate: e => {
      const target = Math.max(1, Math.min(4, baseScale.get() * e.scale));
      const ratio = target / baseScale.get();
      scale.set(target);
      x.set(constrain((baseX.get() - focalX.get()) * ratio + focalX.get(), (imageWidth * target - width) / 2));
      y.set(constrain((baseY.get() - focalY.get()) * ratio + focalY.get(), (imageHeight * target - height) / 2));
    },
    onDeactivate: () => { if (view === 'mushaf') scheduleOnRN(setGlyphResolution, Math.ceil(scale.get())); },
  });
  const pan = usePanGesture({
    minDistance: 12, maxPointers: 1,
    onActivate: () => { baseX.set(x.get()); baseY.set(y.get()); baseScale.set(scale.get()); },
    onUpdate: e => {
      if (baseScale.get() <= 1.05 && imageHeight <= height && imageWidth <= width) return;
      x.set(constrain(baseX.get() + e.translationX, (imageWidth * scale.get() - width) / 2));
      y.set(constrain(baseY.get() + e.translationY, (imageHeight * scale.get() - height) / 2));
    },
    onDeactivate: e => {
      if (!e.canceled && baseScale.get() <= 1.05 && Math.abs(e.translationX) >= 48 && Math.abs(e.translationX) > Math.abs(e.translationY) * 1.3) scheduleOnRN(onTurn, e.translationX > 0 ? 1 : -1);
    },
  });
  const doubleTap = useTapGesture({ numberOfTaps: 2, maxDelay: 260, maxDuration: 250, maxDistance: 10, runOnJS: true, onActivate: () => zoom(0) });
  const tap = useTapGesture({ numberOfTaps: 1, maxDuration: 220, maxDistance: 8, runOnJS: true, onActivate: onFocus });
  const taps = useExclusiveGestures(doubleTap, tap);
  const movement = useSimultaneousGestures(pinch, pan);
  const gestures = useCompetingGestures(movement, taps);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }] }));
  return <View style={{ width, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    <GestureDetector gesture={gestures}><View collapsable={false} accessible accessibilityRole="image" accessibilityLabel={`${view === 'mushaf' ? glyphs.data ? 'Typeset Mushaf' : 'Loading Mushaf' : 'Qur’an scan'}, page ${page}. ${pageTitle(page)}. Use zoom controls to enlarge.`} accessibilityActions={[{ name: 'activate', label: 'Show or hide reading controls' }, { name: 'increment', label: 'Next page' }, { name: 'decrement', label: 'Previous page' }, { name: 'panDown', label: 'Read further down this page' }, { name: 'panUp', label: 'Read further up this page' }]} onAccessibilityAction={e => {
      const action = e.nativeEvent.actionName;
      if (action === 'activate') onFocus();
      else if (action === 'increment' || action === 'decrement') onStep(action === 'increment' ? 1 : -1);
      else {
        const bound = Math.max(0, (imageHeight * scale.get() - height) / 2);
        y.set(withTiming(Math.max(-bound, Math.min(bound, y.get() + (action === 'panDown' ? -1 : 1) * height * 0.75))));
      }
    }} style={{ width, height, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View style={[{ width: imageWidth, height: imageHeight, backgroundColor: '#FFF', borderRadius: 2 }, style]}>
        {view === 'mushaf' ? glyphs.data && <MushafPage page={glyphs.data} width={imageWidth} height={imageHeight} resolution={glyphResolution} />
          : <Image key={attempt} source={pageAssets[page]} recyclingKey={`${page}-${attempt}`} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={0} cachePolicy="memory" allowDownscaling={false} onLoad={() => setLoading(false)} onError={() => { setLoading(false); setFailed(true); }} />}
      </Animated.View>
    </View></GestureDetector>
    {(view === 'mushaf' ? !glyphs.data && !glyphs.failed : loading) && <ActivityIndicator accessibilityLabel="Loading page" color={theme.accent} style={{ position: 'absolute' }} />}
    {(view === 'mushaf' ? glyphs.failed : failed) && <View style={{ position: 'absolute', backgroundColor: theme.surface, borderRadius: 20, padding: 24, gap: 16, width: '85%' }}><Txt>This page could not be opened.</Txt>{view === 'mushaf'
      ? <Button label="Open original scan" onPress={showOriginal} />
      : <Button label="Try again" onPress={() => { setFailed(false); setLoading(true); setAttempt(n => n + 1); }} />}</View>}
  </View>;
}

export function ReaderScreen({ page, setPage, close, jump, focus, setFocus }: { page: number; setPage: (page: number) => void; close: () => void; jump: () => void; focus: boolean; setFocus: (value: boolean) => void }) {
  const { state, dispatch, theme, feedback } = useReading();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const landscape = screenWidth > screenHeight && screenHeight < 600;
  const [viewport, setViewport] = useState({ width: screenWidth, height: 500 });
  const [zoomFn, setZoomFn] = useState<(amount: number) => void>(() => () => {});
  const [announcement, setAnnouncement] = useState('');
  const [viewPicker, setViewPicker] = useState(false);
  const registerZoom = useCallback((fn: (amount: number) => void) => setZoomFn(() => fn), []);
  const selected = state.bookmarks.some(b => b.page === page);
  const adaptive = state.settings.readingView === 'adaptive';
  const resize = (amount: number) => {
    if (!adaptive) { zoomFn(amount * .5); return; }
    const readingSize = Math.max(MIN_READING_SIZE, Math.min(MAX_READING_SIZE, state.settings.readingSize + amount * 4));
    dispatch({ type: 'settings', settings: { readingSize } });
    AccessibilityInfo.announceForAccessibility(`Reading size ${readingSize}`);
  };
  const chapter = chaptersAt(page)[0];
  const move = useCallback((delta: number) => {
    const target = page + delta;
    if (target < 1 || target > TOTAL_PAGES) {
      AccessibilityInfo.announceForAccessibility(target < 1 ? 'First page of the Mushaf' : 'Last page of the Mushaf');
      return;
    }
    feedback();
    setPage(target);
  }, [feedback, page, setPage]);
  const swipe = useCallback((direction: number) => move(state.settings.rightToLeft ? direction : -direction), [move, state.settings.rightToLeft]);
  useEffect(() => {
    if (state.settings.keepAwake) void activateKeepAwakeAsync('mushaf-reader').catch(() => {});
    return () => { void deactivateKeepAwake('mushaf-reader').catch(() => {}); };
  }, [state.settings.keepAwake]);
  useEffect(() => {
    if (!announcement) return;
    const timeout = setTimeout(() => setAnnouncement(''), 2200);
    return () => clearTimeout(timeout);
  }, [announcement]);
  return <View style={{ flex: 1, backgroundColor: theme.bg }}>
    {!focus && <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: landscape ? 2 : 9, borderBottomWidth: 1, borderColor: theme.line }}>
      <IconButton icon="left" label="Close reader" onPress={close} /><Pressable accessibilityRole="button" accessibilityLabel={`Page ${page}. Go to a page`} onPress={jump} style={{ flex: 1, paddingHorizontal: 8 }}><Txt numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 14 }}>{pageTitle(page)}</Txt><Txt style={{ fontSize: 10, color: theme.muted, lineHeight: 16, letterSpacing: 0.8 }}>KHALAF ‘AN HAMZAH · PAGE {page}</Txt></Pressable>
      <IconButton icon={readingViews.find(view => view.value === state.settings.readingView)!.icon} label="Change reading view" onPress={() => setViewPicker(true)} />
      <IconButton icon="bookmark" label={selected ? `Remove bookmark from page ${page}` : `Bookmark page ${page}`} selected={selected} onPress={() => { dispatch({ type: 'toggleBookmark', page, at: new Date().toISOString() }); feedback(); const message = selected ? 'Bookmark removed' : 'Page saved to bookmarks'; setAnnouncement(message); AccessibilityInfo.announceForAccessibility(message); }} />
    </View>}
    <View onLayout={e => { const { width, height } = e.nativeEvent.layout; setViewport({ width, height }); }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {adaptive ? <AdaptivePage key={page} page={page} width={viewport.width} size={state.settings.readingSize} onTurn={swipe} onFocus={() => setFocus(!focus)} showOriginal={() => dispatch({ type: 'settings', settings: { readingView: 'original' } })} />
        : <ZoomPage key={`${page}-${viewport.width}-${state.settings.readingView}`} page={page} width={viewport.width} height={viewport.height} landscape={landscape} onTurn={swipe} onStep={move} onFocus={() => setFocus(!focus)} registerZoom={registerZoom} view={state.settings.readingView === 'mushaf' ? 'mushaf' : 'original'} showOriginal={() => dispatch({ type: 'settings', settings: { readingView: 'original' } })} />}
      {!!announcement && <View pointerEvents="none" style={{ position: 'absolute', bottom: 14, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 30, backgroundColor: theme.hero }}><Txt accessibilityLiveRegion="polite" style={{ color: theme.heroText, fontSize: 12 }}>{announcement}</Txt></View>}
    </View>
    {focus ? <Pressable accessibilityRole="button" accessibilityLabel="Show reading controls" onPress={() => setFocus(false)} style={{ position: 'absolute', right: 12, bottom: 14, minHeight: 44, minWidth: 72, borderRadius: 22, paddingHorizontal: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line, justifyContent: 'center', alignItems: 'center', opacity: 0.85 }}><Txt style={{ fontSize: 11 }}>{page} / {TOTAL_PAGES}</Txt></Pressable> : landscape ? <View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: theme.line, paddingHorizontal: 14, paddingVertical: 5, gap: 12 }}>
      <View style={{ flex: 1, flexDirection: state.settings.rightToLeft ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}>
        <IconButton icon={state.settings.rightToLeft ? 'right' : 'left'} label="Previous page" disabled={page === 1} onPress={() => move(-1)} />
        <Pressable accessibilityRole="button" accessibilityLabel={`Page ${page} of ${TOTAL_PAGES}. Go to page`} onPress={jump} style={{ flex: 1, alignItems: 'center', paddingVertical: 3 }}><Txt style={{ fontFamily: fonts.medium, fontSize: 13 }}>{page} / {TOTAL_PAGES}</Txt><Eyebrow>DRAG TO READ</Eyebrow></Pressable>
        <IconButton icon={state.settings.rightToLeft ? 'left' : 'right'} label="Next page" disabled={page === TOTAL_PAGES} onPress={() => move(1)} />
      </View>
      <View style={{ width: 1, height: 24, backgroundColor: theme.line }} />
      <IconButton icon="minus" label={adaptive ? 'Decrease reading size' : 'Zoom out'} disabled={adaptive && state.settings.readingSize <= MIN_READING_SIZE} onPress={() => resize(-1)} /><IconButton icon="plus" label={adaptive ? 'Increase reading size' : 'Zoom in'} disabled={adaptive && state.settings.readingSize >= MAX_READING_SIZE} onPress={() => resize(1)} /><IconButton icon="expand" label="Enter focus mode" onPress={() => setFocus(true)} />
    </View> : <View style={{ borderTopWidth: 1, borderColor: theme.line, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8 }}>
      <View style={{ flexDirection: state.settings.rightToLeft ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <IconButton icon={state.settings.rightToLeft ? 'right' : 'left'} label="Previous page" disabled={page === 1} onPress={() => move(-1)} style={{ backgroundColor: theme.soft }} />
        <Pressable accessibilityRole="button" accessibilityLabel={`Page ${page} of ${TOTAL_PAGES}. Go to page`} onPress={jump} style={{ flex: 1, alignItems: 'center', paddingVertical: 5 }}><Txt style={{ fontFamily: fonts.display, fontSize: 27, lineHeight: 31 }}>{page}<Txt style={{ color: theme.muted, fontSize: 12 }}> / {TOTAL_PAGES}</Txt></Txt><Txt style={{ fontFamily: fonts.arabic, fontSize: 15, lineHeight: 24, color: theme.muted }}>{chapter?.arabic}</Txt></Pressable>
        <IconButton icon={state.settings.rightToLeft ? 'left' : 'right'} label="Next page" disabled={page === TOTAL_PAGES} onPress={() => move(1)} style={{ backgroundColor: theme.soft }} />
      </View>
      <View accessible accessibilityRole="progressbar" accessibilityLabel="Position in the Mushaf" accessibilityValue={{ min: 1, max: TOTAL_PAGES, now: page }} style={{ height: 3, borderRadius: 3, backgroundColor: theme.line, marginTop: 11, marginBottom: 7, overflow: 'hidden', flexDirection: state.settings.rightToLeft ? 'row-reverse' : 'row' }}><View style={{ width: `${page / TOTAL_PAGES * 100}%`, backgroundColor: theme.accent, height: 3 }} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><View style={{ flexDirection: 'row' }}><IconButton icon="minus" label={adaptive ? 'Decrease reading size' : 'Zoom out'} disabled={adaptive && state.settings.readingSize <= MIN_READING_SIZE} onPress={() => resize(-1)} /><IconButton icon="plus" label={adaptive ? 'Increase reading size' : 'Zoom in'} disabled={adaptive && state.settings.readingSize >= MAX_READING_SIZE} onPress={() => resize(1)} /></View><Eyebrow>{adaptive ? 'READING SIZE' : 'PINCH TO ZOOM'}</Eyebrow><IconButton icon="expand" label="Enter focus mode" onPress={() => setFocus(true)} /></View>
    </View>}
    <Sheet title="Reading view" visible={viewPicker} onClose={() => setViewPicker(false)}><View style={{ gap: 10 }}>
      {readingViews.map(view => <Pressable key={view.value} accessibilityRole="radio" accessibilityLabel={`${view.value} reading view`} accessibilityState={{ checked: state.settings.readingView === view.value }} onPress={() => {
        dispatch({ type: 'settings', settings: { readingView: view.value } }); setViewPicker(false); feedback();
      }} style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14, minHeight: 76, borderRadius: 16, borderWidth: 1, borderColor: state.settings.readingView === view.value ? theme.accent : theme.line, backgroundColor: state.settings.readingView === view.value ? theme.soft : theme.surface }}>
        <Icon name={view.icon} /><View style={{ flex: 1, gap: 4 }}><Txt style={{ fontFamily: fonts.bold, fontSize: 15 }}>{view.label}</Txt><Txt style={{ color: theme.muted, fontSize: 12, lineHeight: 19 }}>{view.detail}</Txt></View>{state.settings.readingView === view.value && <Icon name="check" size={18} />}
      </Pressable>)}
    </View></Sheet>
  </View>;
}
