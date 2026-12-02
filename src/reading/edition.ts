import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { glyphPageAssets } from '../data/glyphPageAssets';
import { createPageCache } from './cache';
import type { GlyphDictionary, GlyphPage } from './layout';
import { validatePage } from './validate';

export const glyphDictionary = require('../../assets/edition/glyphs.json') as GlyphDictionary;
const manifest = require('../../assets/edition/manifest.json') as { metadataFontSha256: string };
export const metadataFontPrefix = `${manifest.metadataFontSha256.slice(0, 16)}-`;

export const getGlyphPage = createPageCache(async page => {
  const assetId = glyphPageAssets[page];
  if (!assetId) throw Error('Missing reading page');
  const asset = Asset.fromModule(assetId);
  if (!__DEV__ && /^https?:/i.test(asset.uri)) throw Error('Reading page is not bundled');
  await asset.downloadAsync();
  if (!asset.localUri) throw Error('Reading page is unavailable');
  const raw = await new File(asset.localUri).text();
  const value: unknown = JSON.parse(raw);
  validatePage(value, page, glyphDictionary);
  return value as GlyphPage;
}, 5);
