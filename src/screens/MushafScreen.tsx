import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { Chapter, findChapters, pageTitle } from '../catalog';
import { useReading } from '../store';
import { fonts } from '../theme';
import { Button, EmptyState, Eyebrow, Icon, IconButton, PageHeader, Pattern, Txt } from '../ui';

export function MushafScreen({ openPage, jump }: { openPage: (page: number) => void; jump: () => void }) {
  const { state, theme } = useReading();
  const [query, setQuery] = useState('');
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const chapters = useMemo(() => findChapters(query), [query]);
  const last = state.lastPage;
  const renderChapter = ({ item }: { item: Chapter }) => <Pressable accessibilityRole="button" accessibilityLabel={`${item.number}. ${item.name}, ${item.arabic}. Open page ${item.startPage}`} onPress={() => openPage(item.startPage)} style={({ pressed }) => ({ paddingVertical: 18, marginHorizontal: 26, borderBottomWidth: 1, borderColor: theme.line, flexDirection: 'row', alignItems: 'center', gap: 16, opacity: pressed ? 0.5 : 1 })}>
    <View style={{ width: 38, height: 38, justifyContent: 'center', alignItems: 'center' }}><View style={{ position: 'absolute', width: 29, height: 29, borderWidth: 1, borderColor: theme.line, transform: [{ rotate: '45deg' }], borderRadius: 4 }} /><Txt style={{ fontSize: 12, fontFamily: fonts.medium, color: theme.accent }}>{item.number}</Txt></View>
    <View style={{ flex: 1, gap: 2 }}><Txt style={{ fontFamily: fonts.bold, fontSize: 15 }}>{item.name}</Txt><Txt numberOfLines={1} style={{ color: theme.muted, fontSize: 12, lineHeight: 18 }}>{item.meaning}</Txt></View>
    <View style={{ alignItems: 'flex-end', maxWidth: '38%' }}><Txt style={{ fontFamily: fonts.arabic, fontSize: 24, lineHeight: 36, writingDirection: 'rtl' }}>{item.arabic}</Txt><Txt style={{ fontSize: 10, lineHeight: 15, color: theme.muted }}>PAGE {item.startPage}</Txt></View>
  </Pressable>;
  return <FlatList data={chapters} renderItem={renderChapter} keyExtractor={item => String(item.number)} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 26 }} initialNumToRender={12} maxToRenderPerBatch={12} windowSize={7}
    ListHeaderComponent={<>
      <PageHeader title="Mushaf" subtitle="KHALAF ‘AN HAMZAH" trailing={<IconButton icon="grid" label="Go to a page" onPress={jump} style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line }} />} />
      {!query && <>
        <Pressable accessibilityRole="button" accessibilityLabel={last ? `Continue reading ${pageTitle(last)}, page ${last}` : 'Begin reading Al-Fatihah'} onPress={() => openPage(last || 1)} style={({ pressed }) => ({ backgroundColor: theme.hero, borderRadius: 23, marginHorizontal: 22, padding: 26, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}>
          <View pointerEvents="none" style={{ position: 'absolute', right: -80, top: -34, transform: [{ rotate: '8deg' }] }}><Pattern size={290} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><View style={{ width: 5, height: 5, borderRadius: 5, backgroundColor: theme.brass }} /><Eyebrow color={theme.brass}>{last ? 'YOUR READING PLACE' : 'A MOMENT WITH THE QUR’AN'}</Eyebrow></View>
          <Txt style={{ fontFamily: fonts.arabic, color: theme.heroText, fontSize: 35, lineHeight: 57, marginTop: 16, writingDirection: 'rtl', textAlign: 'left' }}>القرآن الكريم</Txt>
          <Txt style={{ fontFamily: fonts.display, color: theme.heroText, fontSize: 33, lineHeight: 39, marginTop: 3 }}>{last ? 'Continue your recitation' : 'Begin your recitation'}</Txt>
          <Txt numberOfLines={1} style={{ color: '#D5DFCA', fontSize: 13, marginTop: 6, marginBottom: 24 }}>{last ? `${pageTitle(last)}  ·  Page ${last}` : 'Al-Fatihah  ·  The Opening'}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#53745C', paddingTop: 17 }}><Txt style={{ color: theme.brass, fontSize: 13, fontFamily: fonts.bold }}>{last ? 'Return to your page' : 'Open the Mushaf'}</Txt><Icon name="arrow" color={theme.brass} size={20} /></View>
        </Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7, alignItems: 'center', paddingVertical: 20 }}><Icon name="check" size={13} color={theme.muted} /><Txt style={{ fontSize: 11, color: theme.muted }}>604 pages, always available offline</Txt></View>
      </>}
      <View style={{ marginHorizontal: 26, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line }}>
        <Icon name="search" size={19} color={theme.muted} /><TextInput ref={input} accessibilityLabel="Search surahs by name or number" placeholder="Find a surah · ابحث عن سورة" placeholderTextColor={theme.muted} value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" returnKeyType="search" style={{ color: theme.ink, fontFamily: fonts.body, fontSize: 14, flex: 1, minHeight: 53, paddingVertical: 12 }} />
        {query !== '' && <IconButton icon="close" label="Clear search" onPress={() => { setQuery(''); input.current?.focus(); }} style={{ width: 36, height: 44 }} />}
      </View>
      <View style={{ marginHorizontal: 26, marginTop: 28, paddingBottom: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Eyebrow>{query ? 'SEARCH RESULTS' : 'SURAH INDEX'}</Eyebrow><Txt style={{ fontSize: 11, color: theme.muted }}>{chapters.length} {query ? 'found' : 'surahs'}</Txt></View>
    </>}
    ListEmptyComponent={<EmptyState icon="search" title="No surahs found" detail="Try an Arabic or English name, a meaning, or a surah number from 1 to 114." action={<Button secondary label="Clear search" onPress={() => setQuery('')} />} />}
    ListFooterComponent={!query ? <Txt style={{ textAlign: 'center', color: theme.muted, fontSize: 11, marginTop: 25 }}>رواية خلف عن حمزة</Txt> : undefined}
  />;
}
