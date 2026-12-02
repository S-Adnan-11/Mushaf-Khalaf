import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { metadataFontPrefix } from './edition';
import { layoutViewportPage } from './pageLayout';
import { READING_PAPER } from './svg';
import { useGlyphPage } from './useGlyphPage';
import { GlyphImage } from './GlyphImage';

export const TypesetPage = memo(function TypesetPage({ page, width, height, resolution = 1, onReady, onFailure }: {
  page: number; width: number; height: number; resolution?: number; onReady: (page: number) => void; onFailure: (page: number) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const handleLoad = useCallback(() => { setDrawn(true); onReady(page); }, [onReady, page]);
  const handleError = useCallback(() => setImageFailed(true), []);
  const { data, failed } = useGlyphPage(page);
  useEffect(() => { if (failed || imageFailed) onFailure(page); }, [failed, imageFailed, onFailure, page]);
  const rows = useMemo(() => data ? layoutViewportPage(data, width, height, metadataFontPrefix) : null, [data, height, width]);
  return <View style={{ width, height, backgroundColor: READING_PAPER }}>
    {rows && <GlyphImage rows={rows} width={width} height={height} resolution={resolution} onLoad={handleLoad} onError={handleError} />}
    {!drawn && !failed && !imageFailed && <ActivityIndicator accessibilityLabel="Opening reading page" color="#846B3D" style={{ position: 'absolute', alignSelf: 'center', top: '48%' }} />}
  </View>;
});
