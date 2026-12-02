import React, { useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { pageTitle } from '../catalog';
import { Bookmark } from '../model';
import { useReading } from '../store';
import { fonts } from '../theme';
import { Button, EmptyState, Eyebrow, Icon, IconButton, PageHeader, Sheet, Txt } from '../ui';

export function SavedScreen({ openPage }: { openPage: (page: number) => void }) {
  const { state, dispatch, theme, feedback } = useReading();
  const [editing, setEditing] = useState<Bookmark | null>(null);
  const [label, setLabel] = useState('');
  return <View style={{ flex: 1 }}><PageHeader title="Saved pages" subtitle="RETURN WITH EASE" />
    <FlatList data={state.bookmarks} keyExtractor={item => String(item.page)} contentContainerStyle={{ padding: 24, paddingTop: 0, gap: 12, flexGrow: 1 }} showsVerticalScrollIndicator={false}
      ListHeaderComponent={<Txt style={{ color: theme.muted, fontSize: 13, marginBottom: 14 }}>{state.bookmarks.length ? `${state.bookmarks.length} saved ${state.bookmarks.length === 1 ? 'page' : 'pages'} · kept on this device` : 'Your places in the Qur’an, kept close.'}</Txt>}
      ListEmptyComponent={<View style={{ flex: 1, justifyContent: 'center', paddingBottom: 80 }}><EmptyState icon="bookmark" title="Keep a place to return" detail="Tap the bookmark in the reader to save a page. Add a personal label to find it again easily." action={<Button label={state.lastPage ? 'Return to reading' : 'Begin reading'} icon="book" onPress={() => openPage(state.lastPage || 1)} />} /></View>}
      renderItem={({ item }) => <View style={{ borderWidth: 1, borderColor: theme.line, backgroundColor: theme.surface, borderRadius: 18, flexDirection: 'row', alignItems: 'center', padding: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Read saved page ${item.page}, ${item.label || pageTitle(item.page)}`} onPress={() => openPage(item.page)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 15, padding: 4, opacity: pressed ? 0.5 : 1 })}>
          <View style={{ width: 46, height: 58, backgroundColor: theme.greenSoft, borderRadius: 9, justifyContent: 'center', alignItems: 'center', gap: 3 }}><Icon name="bookmark" size={17} color={theme.green} filled /><Txt style={{ fontSize: 12, fontFamily: fonts.bold }}>{item.page}</Txt></View>
          <View style={{ flex: 1 }}><Eyebrow>PAGE {item.page}</Eyebrow><Txt numberOfLines={2} style={{ fontFamily: fonts.bold, marginTop: 3 }}>{item.label || pageTitle(item.page)}</Txt>{!!item.label && <Txt numberOfLines={1} style={{ fontSize: 11, color: theme.muted }}>{pageTitle(item.page)}</Txt>}</View>
        </Pressable><IconButton icon="edit" label={`Edit bookmark for page ${item.page}`} onPress={() => { setEditing(item); setLabel(item.label); }} />
      </View>}
    />
    <Sheet title="A name for this place" visible={editing !== null} onClose={() => setEditing(null)}>
      <Txt style={{ color: theme.muted, marginBottom: 17 }}>Page {editing?.page} · {editing && pageTitle(editing.page)}</Txt>
      <TextInput accessibilityLabel="Bookmark label" value={label} onChangeText={setLabel} maxLength={100} placeholder="For example, evening recitation" placeholderTextColor={theme.muted} returnKeyType="done" style={{ minHeight: 56, borderWidth: 1, borderColor: theme.line, backgroundColor: theme.bg, color: theme.ink, fontFamily: fonts.body, padding: 16, borderRadius: 12, marginBottom: 17 }} />
      <Button label="Save label" onPress={() => { if (editing) dispatch({ type: 'renameBookmark', page: editing.page, label }); setEditing(null); feedback(); }} />
      <Pressable accessibilityRole="button" onPress={() => { if (editing) dispatch({ type: 'toggleBookmark', page: editing.page, at: new Date().toISOString() }); setEditing(null); feedback(); }} style={{ minHeight: 52, justifyContent: 'center', alignItems: 'center', marginTop: 6 }}><Txt style={{ color: theme.danger }}>Remove saved page</Txt></Pressable>
    </Sheet>
  </View>;
}
