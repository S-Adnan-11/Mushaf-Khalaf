import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { GestureDetector, useCompetingGestures, useExclusiveGestures, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { pageTitle } from '../catalog';
import { TOTAL_PAGES } from '../model';
import { TypesetPage } from './TypesetPage';
import { READING_PAPER } from './svg';
import { panIntent, swipeTarget } from './pageTurn';
import { Button, Txt } from '../ui';

type Motion = { center: SharedValue<number>; slide: SharedValue<number>; scale: SharedValue<number>; x: SharedValue<number>; y: SharedValue<number> };
const Surface = memo(function Surface({ page, width, height, canvasWidth, canvasHeight, direction, motion, resolution, onReady, onFailure }: {
  page: number; width: number; height: number; canvasWidth: number; canvasHeight: number; direction: number;
  motion: Motion; resolution: number; onReady: (page: number) => void; onFailure: (page: number) => void;
}) {
  const outer = useAnimatedStyle(() => ({ transform: [{ translateX: (page - motion.center.get()) * direction * width + motion.slide.get() }] }));
  const inner = useAnimatedStyle(() => {
    const active = page === motion.center.get();
    return { transform: [{ translateX: active ? motion.x.get() : 0 }, { translateY: active ? motion.y.get() : Math.max(0, (canvasHeight - height) / 2) }, { scale: active ? motion.scale.get() : 1 }] };
  });
  return <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={[{ position: 'absolute', width, height, alignItems: 'center', justifyContent: 'center', backgroundColor: READING_PAPER }, outer]}>
    <Animated.View style={[{ width: canvasWidth, height: canvasHeight }, inner]}><TypesetPage page={page} width={canvasWidth} height={canvasHeight} resolution={resolution} onReady={onReady} onFailure={onFailure} /></Animated.View>
  </Animated.View>;
});

export function MushafPager({ page, width, height, rightToLeft, onPage, onFocus, registerZoom, registerTurn }: {
  page: number; width: number; height: number; rightToLeft: boolean; onPage: (page: number) => void; onFocus: () => void;
  registerZoom: (fn: (amount: number) => void) => void; registerTurn: (fn: (delta: number) => void) => void;
}) {
  const canvasWidth = Math.max(1, Math.min(784, width) - 24);
  const canvasHeight = width > height * 1.35 ? Math.max(height, canvasWidth * 1.8) : height;
  const initialY = Math.max(0, (canvasHeight - height) / 2);
  const direction = rightToLeft ? -1 : 1;
  const center = useSharedValue(page);
  const slide = useSharedValue(0);
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(initialY);
  const turning = useSharedValue(false);
  const ready = useSharedValue<Record<number, boolean>>({});
  const axis = useSharedValue(0);
  const baseScale = useSharedValue(1);
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(initialY);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  const [resolution, setResolution] = useState(1);
  const commitPage = useCallback((target: number) => { setResolution(1); onPage(target); }, [onPage]);
  const [loaded, setLoaded] = useState<number[]>([]);
  const [failedPage, setFailedPage] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const onFailure = useCallback((number: number) => setFailedPage(number), []);
  const motion = useMemo(() => ({ center, slide, scale, x, y }), [center, scale, slide, x, y]);
  const pages = [page - 1, page, page + 1].filter(n => n >= 1 && n <= TOTAL_PAGES);
  const onReady = useCallback((number: number) => {
    const current = center.get();
    ready.set(previous => ({ ...Object.fromEntries(Object.entries(previous).filter(([n]) => Math.abs(Number(n) - current) <= 2)), [number]: true }));
    setLoaded(previous => [...previous.filter(n => n !== number && Math.abs(n - current) <= 2), number]);
  }, [center, ready]);
  useEffect(() => {
    if (center.get() !== page) { center.set(page); slide.set(0); }
    scale.set(1); x.set(0); y.set(initialY); turning.set(false);
  }, [center, initialY, page, scale, slide, turning, x, y]);
  const clamp = (value: number, bound: number) => {
    'worklet';
    return Math.max(-Math.max(0, bound), Math.min(Math.max(0, bound), value));
  };
  const turn = useCallback((delta: number) => {
    if (turning.get()) return;
    const current = center.get(), target = current + delta;
    if (target < 1 || target > TOTAL_PAGES) return;
    if (!ready.get()[target]) { commitPage(target); return; }
    turning.set(true);
    slide.set(withTiming(-delta * direction * width, { duration: 200 }, finished => {
      if (finished) { scale.set(1); x.set(0); y.set(initialY); center.set(target); slide.set(0); scheduleOnRN(commitPage, target); }
    }));
  }, [center, commitPage, direction, initialY, ready, scale, slide, turning, width, x, y]);
  const zoom = useCallback((amount: number) => {
    if (turning.get()) return;
    const previous = scale.get();
    const target = amount === 0 ? (previous > 1.1 ? 1 : 2) : Math.max(1, Math.min(4, previous + amount));
    setResolution(Math.ceil(target));
    scale.set(withTiming(target, { duration: 180 }));
    x.set(withTiming(clamp(x.get() * target / previous, (canvasWidth * target - width) / 2), { duration: 180 }));
    y.set(withTiming(clamp(y.get() * target / previous, (canvasHeight * target - height) / 2), { duration: 180 }));
    AccessibilityInfo.announceForAccessibility(`Zoom ${Math.round(target * 100)} percent`);
  }, [canvasHeight, canvasWidth, height, scale, turning, width, x, y]);
  useEffect(() => { registerZoom(zoom); registerTurn(turn); }, [registerTurn, registerZoom, turn, zoom]);
  const pan = usePanGesture({ minDistance: 12, maxPointers: 1,
    onActivate: () => { axis.set(0); baseScale.set(scale.get()); baseX.set(x.get()); baseY.set(y.get()); },
    onUpdate: event => {
      if (turning.get()) return;
      if (!axis.get()) axis.set(panIntent(event.translationX, event.translationY, baseScale.get()));
      if (!axis.get()) return;
      if (axis.get() === 1) {
        const physical = event.translationX > 0 ? 1 : -1;
        const target = center.get() - physical * direction;
        const allowed = target >= 1 && target <= TOTAL_PAGES && ready.get()[target];
        slide.set(clamp(event.translationX * (allowed ? 1 : .16), width));
      } else {
        x.set(clamp(baseX.get() + event.translationX, (canvasWidth * scale.get() - width) / 2));
        y.set(clamp(baseY.get() + event.translationY, (canvasHeight * scale.get() - height) / 2));
      }
    },
    onDeactivate: event => {
      if (turning.get() || axis.get() !== 1) return;
      const target = swipeTarget(center.get(), event.translationX, event.velocityX, width, rightToLeft, event.canceled);
      if (target !== null && ready.get()[target]) {
        turning.set(true);
        const delta = target - center.get();
        slide.set(withTiming(-delta * direction * width, { duration: 180 }, finished => {
          if (finished) { scale.set(1); x.set(0); y.set(initialY); center.set(target); slide.set(0); scheduleOnRN(commitPage, target); }
        }));
      } else slide.set(withTiming(0, { duration: 160 }));
    },
  });
  const pinch = usePinchGesture({
    onActivate: event => {
      if (turning.get()) return;
      baseScale.set(scale.get()); baseX.set(x.get()); baseY.set(y.get());
      focalX.set(event.focalX - width / 2); focalY.set(event.focalY - height / 2);
      slide.set(0); scheduleOnRN(setResolution, 4);
    },
    onUpdate: event => {
      if (turning.get()) return;
      const target = Math.max(1, Math.min(4, baseScale.get() * event.scale));
      const ratio = target / baseScale.get();
      scale.set(target);
      x.set(clamp((baseX.get() - focalX.get()) * ratio + focalX.get(), (canvasWidth * target - width) / 2));
      y.set(clamp((baseY.get() - focalY.get()) * ratio + focalY.get(), (canvasHeight * target - height) / 2));
    },
    onDeactivate: () => scheduleOnRN(setResolution, Math.ceil(scale.get())),
  });
  const doubleTap = useTapGesture({ numberOfTaps: 2, maxDelay: 260, maxDuration: 250, maxDistance: 10, runOnJS: true, onActivate: () => zoom(0) });
  const tap = useTapGesture({ numberOfTaps: 1, maxDuration: 220, maxDistance: 8, runOnJS: true, onActivate: onFocus });
  const gestures = useCompetingGestures(useSimultaneousGestures(pinch, pan), useExclusiveGestures(doubleTap, tap));
  return <View style={{ width, height }}><GestureDetector gesture={gestures}><View collapsable={false} accessible accessibilityRole="image"
    accessibilityLabel={`${loaded.includes(page) ? 'Typeset Mushaf' : 'Loading Mushaf'}, page ${page}. ${pageTitle(page)}. Pinch or use reading options to zoom.`}
    accessibilityHint="Tap once to show or hide reading controls."
    onAccessibilityTap={onFocus}
    accessibilityActions={[{ name: 'activate', label: 'Show or hide reading controls' }, { name: 'increment', label: 'Next page' }, { name: 'decrement', label: 'Previous page' }, { name: 'panDown', label: 'Read further down this page' }, { name: 'panUp', label: 'Read further up this page' }]}
    onAccessibilityAction={event => {
      const name = event.nativeEvent.actionName;
      if (name === 'activate') onFocus();
      else if (name === 'increment' || name === 'decrement') turn(name === 'increment' ? 1 : -1);
      else y.set(withTiming(clamp(y.get() + (name === 'panDown' ? -1 : 1) * height * .7, (canvasHeight * scale.get() - height) / 2)));
    }} style={{ width, height, overflow: 'hidden', backgroundColor: READING_PAPER }}>
    {pages.map(number => <Surface key={`${number}:${revision}`} page={number} width={width} height={height} canvasWidth={canvasWidth} canvasHeight={canvasHeight}
      direction={direction} motion={motion} resolution={number === page ? resolution : 1} onReady={onReady} onFailure={onFailure} />)}
  </View></GestureDetector>
    {failedPage === page && <View style={{ position: 'absolute', top: '28%', left: 24, right: 24, backgroundColor: READING_PAPER, padding: 20, gap: 16 }}><Txt style={{ color: '#163D33' }}>This page could not be opened.</Txt><Button label="Try opening this page again" onPress={() => {
      ready.set({}); setLoaded([]); setFailedPage(null); setResolution(1); setRevision(value => value + 1);
    }} /></View>}
  </View>;
}
