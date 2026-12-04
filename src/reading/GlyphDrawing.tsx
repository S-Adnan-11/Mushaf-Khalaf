import React from 'react';
import { Defs, G, Path, Use } from 'react-native-svg';
import { glyphDictionary } from './edition';
import type { ReadingRow } from './layout';

export function GlyphDefinitions({ rows }: { rows: ReadingRow[] }) {
  const ids = [...new Set(rows.flatMap(row => row.words.flatMap(item => item.word.g.map(g => g[0]))))];
  return <Defs>{ids.map(id => <Path id={id} key={id} d={glyphDictionary[id]!.d} />)}</Defs>;
}

export function GlyphDrawing({ row }: { row: ReadingRow }) {
  return <G>{row.words.map((item, index) => <G key={index}>{item.word.g.map(([id, x, y, size, color], i) => <Use key={i} href={`#${id}`} fill={color}
    transform={`translate(${item.x + x * item.scale} ${row.baseline + y * item.scale}) scale(${size * item.scale / 1000} ${-size * item.scale / 1000})`} />)}</G>)}</G>;
}
