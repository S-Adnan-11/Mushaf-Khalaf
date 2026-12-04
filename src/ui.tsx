import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle, KeyboardAvoidingView, Platform } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReading } from './store';
import { fonts } from './theme';

export type IconName = 'book' | 'bookmark' | 'settings' | 'search' | 'left' | 'right' | 'close' | 'check' | 'sun' | 'moon' | 'expand' | 'plus' | 'minus' | 'grid' | 'info' | 'edit' | 'arrow' | 'leaf' | 'github' | 'globe';
const paths: Record<IconName, string> = {
  github: 'M9 19c-4.3 1.4-4.3-2.5-6-3M15 22v-3.9a3.4 3.4 0 0 0-1-2.6c3.3-.4 6.7-1.6 6.7-7.3A5.7 5.7 0 0 0 19 4.3a5.3 5.3 0 0 0-.1-3.8S17.6.1 15 1.9a13.4 13.4 0 0 0-7 0C5.4.1 4.1.5 4.1.5A5.3 5.3 0 0 0 4 4.3a5.7 5.7 0 0 0-1.7 4c0 5.7 3.4 6.9 6.7 7.3A3.4 3.4 0 0 0 8 18.1V22',
  globe: 'M2 12h20M12 2a17 17 0 0 1 0 20 17 17 0 0 1 0-20Z',
  book: 'M12 5C9 3 5.5 2.8 2 3.5v15C5.5 17.8 9 18 12 20c3-2 6.5-2.2 10-1.5v-15C18.5 2.8 15 3 12 5Zm0 0v15M5 7c1.5 0 3 .3 4 1M15 8c1-.7 2.5-1 4-1',
  bookmark: 'M6 3h12v18l-6-4-6 4V3Z',
  settings: 'M10 3h4l.6 3 2.4 1.4 2.9-1 2 3.4-2.3 2v2.8l2.3 2-2 3.4-2.9-1-2.4 1.4-.6 3h-4l-.6-3L7 19l-2.9 1-2-3.4 2.3-2v-2.8l-2.3-2 2-3.4 2.9 1L9.4 6 10 3Z',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12l4 4L19 6', sun: 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z', expand: 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', grid: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
  info: 'M12 11v6M12 7v.1', edit: 'M15 4l5 5M3 21l5-1L21 7a2 2 0 0 0-5-5L3 15v6Z', arrow: 'M4 12h16M14 6l6 6-6 6',
  leaf: 'M19 3C10 1 3 7 4 14c1 6 12 8 15-1 1-4 0-7 0-10ZM6 18l9-10',
};
export function Icon({ name, size = 22, color, filled = false }: { name: IconName; size?: number; color?: string; filled?: boolean }) {
  const { theme } = useReading();
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
    <Path d={paths[name]} stroke={color || theme.ink} fill={filled && name === 'bookmark' ? color || theme.ink : 'none'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    {(name === 'sun' || name === 'settings' || name === 'info') && <Circle cx="12" cy={name === 'settings' ? '13' : '12'} r={name === 'info' ? 10 : 4} stroke={color || theme.ink} strokeWidth={1.6} />}
    {name === 'globe' && <Circle cx="12" cy="12" r="10" stroke={color || theme.ink} strokeWidth={1.6} />}
  </Svg>;
}
export function Txt({ style, ...props }: TextProps) {
  const { theme } = useReading();
  return <Text {...props} style={[{ color: theme.ink, fontFamily: fonts.body, fontSize: 15, lineHeight: 23 }, style]} />;
}
export function Eyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  const { theme } = useReading();
  return <Txt style={{ fontFamily: fonts.bold, fontSize: 10, lineHeight: 16, letterSpacing: 2, color: color || theme.accent }}>{children}</Txt>;
}
export function IconButton({ icon, label, onPress, selected, disabled, color, style }: { icon: IconName; label: string; onPress: () => void; selected?: boolean; disabled?: boolean; color?: string; style?: ViewStyle }) {
  const { theme } = useReading();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? theme.greenSoft : 'transparent', opacity: disabled ? 0.25 : pressed ? 0.55 : 1 }, style]}><Icon name={icon} color={color} filled={selected} /></Pressable>;
}
export function Button({ label, onPress, secondary, icon, disabled }: { label: string; onPress: () => void; secondary?: boolean; icon?: IconName; disabled?: boolean }) {
  const { theme } = useReading();
  return <Pressable disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }} onPress={onPress} style={({ pressed }) => [{ minHeight: 52, borderRadius: 15, paddingHorizontal: 20, paddingVertical: 13, flexDirection: 'row', gap: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: secondary ? theme.soft : theme.green, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
    <Txt style={{ fontFamily: fonts.bold, color: secondary ? theme.ink : theme.bg }}>{label}</Txt>{icon && <Icon name={icon} size={19} color={secondary ? theme.ink : theme.bg} />}
  </Pressable>;
}
export function Pattern({ size = 220, color = '#E3CD91', opacity = 0.15 }: { size?: number; color?: string; opacity?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 200 200" accessible={false}>
    <G stroke={color} strokeWidth="0.8" fill="none" opacity={opacity}>
      {[30, 70, 110, 150, 190].flatMap(x => [10, 50, 90, 130, 170].map(y => <G key={`${x}-${y}`}><Rect x={x - 20} y={y - 20} width="40" height="40" transform={`rotate(45 ${x} ${y})`} /><Rect x={x - 20} y={y - 20} width="40" height="40" /></G>))}
    </G>
  </Svg>;
}
export function PageHeader({ title, subtitle, trailing }: { title: string; subtitle: string; trailing?: React.ReactNode }) {
  return <View style={{ paddingHorizontal: 26, paddingTop: 24, paddingBottom: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
    <View style={{ flex: 1 }}>{!!subtitle && <Eyebrow>{subtitle}</Eyebrow>}{!!title && <Txt accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 42, lineHeight: 50, marginTop: 3 }}>{title}</Txt>}</View>{trailing}
  </View>;
}
export function Sheet({ title, visible, onClose, children }: { title: string; visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const { theme } = useReading();
  const insets = useSafeAreaInsets();
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
    <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Pressable accessibilityLabel="Close dialog" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: '#071A16AA' }]} />
      <View accessibilityViewIsModal style={{ backgroundColor: theme.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 26, paddingBottom: Math.max(insets.bottom, 24), width: '100%', maxWidth: 620, alignSelf: 'center', maxHeight: '90%' }}>
        <View style={{ width: 32, height: 4, borderRadius: 3, backgroundColor: theme.line, alignSelf: 'center', marginBottom: 14 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}><Txt accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 38, flex: 1 }}>{title}</Txt><IconButton icon="close" label="Close dialog" onPress={onClose} /></View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
export function EmptyState({ icon, title, detail, action }: { icon: IconName; title: string; detail: string; action?: React.ReactNode }) {
  const { theme } = useReading();
  return <View style={{ padding: 30, alignItems: 'center', gap: 16 }}><View style={{ padding: 20, backgroundColor: theme.soft, borderRadius: 50 }}><Icon name={icon} size={30} /></View><Txt style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 38, textAlign: 'center' }}>{title}</Txt><Txt style={{ color: theme.muted, textAlign: 'center', maxWidth: 290 }}>{detail}</Txt>{action}</View>;
}
