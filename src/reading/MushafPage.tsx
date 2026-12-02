import React, { useMemo } from 'react';
import { PixelRatio, Platform, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { GlyphDefinitions, GlyphDrawing } from './GlyphDrawing';
import type { GlyphPage } from './layout';
import { layoutMushafPage } from './mushafLayout';
import { Txt } from '../ui';
import { fonts } from '../theme';
import { glyphRenderScale } from './renderScale';

export function MushafPage({ page, width, height, resolution = 1 }: { page: GlyphPage; width: number; height: number; resolution?: number }) {
  const rows = useMemo(() => layoutMushafPage(page, width, height), [height, page, width]);
  const edge = width * .022;
  const corner = width * .055;
  // Android SVG views cache a bitmap; refresh its detail when the page is enlarged.
  const detail = Platform.OS === 'android' ? glyphRenderScale(width, height, PixelRatio.get(), resolution) : 1;
  return <View style={{ width, height, backgroundColor: '#FFF', overflow: 'hidden' }}>
    <Svg width={width * detail} height={height * detail} viewBox={`0 0 ${width} ${height}`} accessible={false}
      style={{ position: 'absolute', left: width * (1 - detail) / 2, top: height * (1 - detail) / 2, transform: [{ scale: 1 / detail }] }}>
      <Rect x={edge} y={edge} width={width - edge * 2} height={height - edge * 2} stroke="#C5B17C" strokeWidth={.65} fill="none" />
      <Rect x={edge + 3} y={edge + 3} width={width - edge * 2 - 6} height={height - edge * 2 - 6} stroke="#DFD5BA" strokeWidth={.5} fill="none" />
      <Path d={`M${edge} ${edge + corner}V${edge}H${edge + corner} M${width - edge - corner} ${edge}H${width - edge}V${edge + corner} M${edge} ${height - edge - corner}V${height - edge}H${edge + corner} M${width - edge - corner} ${height - edge}H${width - edge}V${height - edge - corner}`}
        stroke="#8A713A" strokeWidth={1.4} fill="none" />
      <GlyphDefinitions rows={rows} />
      {rows.map(row => <GlyphDrawing key={row.key} row={row} />)}
    </Svg>
    <View pointerEvents="none" accessible={false} style={{ position: 'absolute', bottom: edge - 5, alignSelf: 'center', backgroundColor: '#FFF', paddingHorizontal: 10 }}>
      <Txt style={{ fontFamily: fonts.display, color: '#796437', fontSize: Math.max(11, width * .045), lineHeight: Math.max(14, width * .052) }}>{page.page}</Txt>
    </View>
  </View>;
}
