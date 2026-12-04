import React, { memo, useEffect, useMemo, useState } from 'react';
import { PixelRatio, Platform } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { requireOptionalNativeModule } from 'expo';
import { glyphDictionary } from './edition';
import { glyphRenderScale } from './renderScale';
import { glyphSvg } from './svg';
import type { ReadingRow } from './layout';

const nativeRenderer = requireOptionalNativeModule<{ renderAsync: (document: string, width: number, height: number) => Promise<ImageRef> }>('KhalafGlyphRenderer');

export const GlyphImage = memo(function GlyphImage({ rows, width, height, resolution = 1, onLoad, onError }: {
  rows: ReadingRow[]; width: number; height: number; resolution?: number; onLoad?: () => void; onError?: () => void;
}) {
  const [image, setImage] = useState<ImageRef | null>(null);
  const input = useMemo(() => {
    const density = PixelRatio.get();
    const pixels = density * glyphRenderScale(width, height, density, resolution);
    return { document: glyphSvg(rows, glyphDictionary, width, height, pixels), width: Math.max(1, Math.floor(width * pixels)), height: Math.max(1, Math.floor(height * pixels)) };
  }, [height, resolution, rows, width]);
  useEffect(() => {
    let active = true;
    const rendering = Platform.OS === 'android' && nativeRenderer
      ? nativeRenderer.renderAsync(input.document, input.width, input.height)
      : Image.loadAsync({ uri: `data:image/svg+xml;base64,${btoa(input.document)}` }, { maxWidth: input.width, maxHeight: input.height });
    rendering.then(value => { if (active) setImage(value); else value.release(); }).catch(() => { if (active) onError?.(); });
    return () => { active = false; };
  }, [input, onError]);
  return image && <Image source={image} style={{ width, height }} contentFit="contain" transition={0} cachePolicy="none" accessible={false} onLoad={onLoad} onError={onError} />;
});
