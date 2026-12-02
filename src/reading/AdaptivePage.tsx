import React, { memo, useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import Svg from 'react-native-svg';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { metadataFontPrefix } from './edition';
import { layoutPage, type GlyphPage, type GlyphWord, type ReadingRow } from './layout';
import { Button, Txt } from '../ui';
import { useReading } from '../store';
import { GlyphDefinitions, GlyphDrawing } from './GlyphDrawing';
import { useGlyphPage } from './useGlyphPage';

const Row = memo(function Row({ row, onFocus }: { row: ReadingRow; onFocus: () => void }) {
  return <Pressable onPress={onFocus} accessible={false} style={{ width: row.width, height: row.height }}>
    <Svg width={row.width} height={row.height} viewBox={`0 0 ${row.width} ${row.height}`} accessible={false}>
      <GlyphDefinitions rows={[row]} /><GlyphDrawing row={row} />
    </Svg>
  </Pressable>;
});

function LoadedPage({ page, width, size, onTurn, onFocus }: {
  page: GlyphPage; width: number; size: number; onTurn: (direction: number) => void; onFocus: () => void;
}) {
  const contentWidth = Math.max(1, Math.min(760, width - 32));
  const rows = useMemo(() => layoutPage(page, contentWidth, size, metadataFontPrefix), [contentWidth, page, size]);
  const list = useRef<FlatList<ReadingRow>>(null);
  const anchor = useRef<GlyphWord | null>(null);
  const viewability = useMemo(() => ({ itemVisiblePercentThreshold: 25, minimumViewTime: 100 }), []);
  const trackPosition = useCallback(({ viewableItems }: { viewableItems: { item: ReadingRow; isViewable: boolean }[] }) => {
    const first = viewableItems.find(item => item.isViewable);
    if (first) anchor.current = first.item.words[0]?.word ?? null;
  }, []);
  const offsets = useMemo(() => {
    let offset = 24;
    const result = [];
    for (const row of rows) { result.push(offset); offset += row.height; }
    return result;
  }, [rows]);
  useLayoutEffect(() => {
    const index = rows.findIndex(row => row.words.some(item => item.word === anchor.current));
    if (index >= 0) list.current?.scrollToOffset({ offset: offsets[index]!, animated: false });
  }, [offsets, rows]);
  const pan = usePanGesture({ activeOffsetX: [-35, 35], failOffsetY: [-16, 16], maxPointers: 1,
    runOnJS: true, onDeactivate: event => {
      if (!event.canceled && Math.abs(event.translationX) >= 55 && Math.abs(event.translationX) > Math.abs(event.translationY) * 2) {
        onTurn(event.translationX > 0 ? 1 : -1);
      }
    } });
  return <GestureDetector gesture={pan}><View collapsable={false} style={{ flex: 1, width }}>
    <FlatList ref={list} data={rows} keyExtractor={row => row.key}
      getItemLayout={(_, index) => ({ index, length: rows[index]!.height, offset: offsets[index]! })}
      viewabilityConfig={viewability} onViewableItemsChanged={trackPosition}
      accessibilityLabel={`Adaptive reading, page ${page.page}`} initialNumToRender={7} maxToRenderPerBatch={5} windowSize={5}
      contentContainerStyle={{ alignItems: 'center', paddingTop: 24, paddingBottom: 48 }}
      showsVerticalScrollIndicator={false} renderItem={({ item }) => <Row row={item} onFocus={onFocus} />} />
  </View></GestureDetector>;
}

export function AdaptivePage({ page, width, size, onTurn, onFocus, showOriginal }: {
  page: number; width: number; size: number; onTurn: (direction: number) => void; onFocus: () => void; showOriginal: () => void;
}) {
  const { theme } = useReading();
  const { data: loaded, failed } = useGlyphPage(page);
  if (failed) return <View style={{ flex: 1, justifyContent: 'center', padding: 28, gap: 20 }}><Txt>This reading view could not be opened.</Txt><Button label="Open original page" onPress={showOriginal} /></View>;
  if (!loaded || loaded.page !== page) return <ActivityIndicator accessibilityLabel="Opening reading page" color={theme.accent} />;
  return <View style={{ flex: 1, width, backgroundColor: '#FFF' }}><LoadedPage page={loaded} width={width} size={size} onTurn={onTurn} onFocus={onFocus} /></View>;
}
