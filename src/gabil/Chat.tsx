/** Общий чат с героем — по образцу Кинотерапии: герой пишет, игрок только выбирает, механики живут прямо в ленте. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, HOUSE_THEME, T } from '../theme';
import { HERO } from '../assets';
import { Back } from '../ui/kit';
import { Txt } from '../ui/text';
import { Pick, Rise } from './KinoChat';
import { HERO_NAME } from './data';

type H = keyof typeof HOUSE_THEME;
export type Msg = { k: 'h'; text: string; big?: boolean } | { k: 'me'; text: string } | { k: 'w'; id: string };
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** движок ленты: say — герой печатает и пишет, me — ответ игрока, widget — механика, ждущая ответа, show — просто картинка в ленте */
export function useChat() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [ask, setAsk] = useState<string | null>(null);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  const push = (m: Msg) => setMsgs((x) => [...x, m]);
  const say = async (text: string, big?: boolean) => {
    if (!alive.current) return;
    setTyping(true); await wait(Math.min(1400, 450 + text.length * 13)); if (!alive.current) return;
    setTyping(false); push({ k: 'h', text, big }); await wait(220);
  };
  const me = (text: string) => { setAsk(null); push({ k: 'me', text }); };
  const widget = (id: string) => { push({ k: 'w', id }); setAsk(id); };
  const show = (id: string) => push({ k: 'w', id });
  return { msgs, typing, ask, setAsk, say, me, widget, show, alive };
}
export type Chat = ReturnType<typeof useChat>;

function Ava({ h, size = 30 }: { h: H; size?: number }) {
  return <Image source={HERO[h].av} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: size > 32 ? 2 : 1.5, borderColor: HOUSE_THEME[h].accent }} />;
}
function HMsg({ h, text, big }: { h: H; text: string; big?: boolean }) {
  const t = HOUSE_THEME[h];
  return (
    <Rise>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', paddingRight: 36 }}>
        <Ava h={h} />
        <View style={{ flexShrink: 1, backgroundColor: t.s2, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 14, paddingVertical: 10 }}>
          <Txt style={big ? { fontFamily: F.serif, fontSize: 22, lineHeight: 27, color: C.cream } : [T.body, { color: C.cream }]}>{text}</Txt>
        </View>
      </View>
    </Rise>
  );
}
function MeMsg({ text }: { text: string }) {
  return (
    <Rise>
      <View style={{ alignSelf: 'flex-end', marginLeft: 60, backgroundColor: C.peach, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 14, paddingVertical: 8 }}>
        <Txt style={{ fontFamily: F.hand, fontSize: 21, lineHeight: 25, color: C.night }}>{text}</Txt>
      </View>
    </Rise>
  );
}
function Typing({ h }: { h: H }) {
  const t = HOUSE_THEME[h];
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.timing(a, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: false })); l.start(); return () => l.stop(); }, [a]);
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
      <Ava h={h} />
      <View style={{ flexDirection: 'row', gap: 5, backgroundColor: t.s2, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 14 }}>
        {[0, 1, 2].map((i) => <Animated.View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.soft, opacity: a.interpolate({ inputRange: [0, (i + 0.5) / 3.5, 1], outputRange: [0.25, 1, 0.25] }) }} />)}
      </View>
    </View>
  );
}

/** экран чата. render(id, live, last): live — механика ждёт ответа, last — последнее появление этого id в ленте */
export function ChatScreen({ h, title, close, chat, render }: { h: H; title: string; close: () => void; chat: Chat; render: (id: string, live: boolean, last: boolean) => React.ReactNode }) {
  const ins = useSafeAreaInsets();
  const sc = useRef<any>(null);
  const t = HOUSE_THEME[h];
  const { msgs, typing, ask } = chat;
  const lastIdx: Record<string, number> = {};
  msgs.forEach((m, i) => { if (m.k === 'w') lastIdx[m.id] = i; });
  return (
    <View style={{ flex: 1, backgroundColor: '#0e0a14' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: Math.max(ins.top, 12), paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(246,234,214,0.08)', backgroundColor: t.s1 }}>
        <Back onPress={close} />
        <Ava h={h} size={38} />
        <View style={{ flex: 1 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 22, color: C.cream }}>{HERO_NAME[h]}</Txt>
          <Txt style={[T.caption, { color: typing ? t.soft : C.text2, fontSize: 12, lineHeight: 15 }]}>{typing ? 'печатает…' : title}</Txt>
        </View>
      </View>
      <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 160 + ins.bottom, gap: 12 }}
        onContentSizeChange={() => sc.current?.scrollToEnd({ animated: true })} showsVerticalScrollIndicator={false}>
        {msgs.map((m, i) => m.k === 'h' ? <HMsg key={i} h={h} text={m.text} big={m.big} /> : m.k === 'me' ? <MeMsg key={i} text={m.text} /> : (
          <View key={i}>{render(m.id, ask === m.id && lastIdx[m.id] === i, lastIdx[m.id] === i)}</View>
        ))}
        {typing ? <Typing h={h} /> : null}
      </ScrollView>
    </View>
  );
}

/** ряд кнопок-ответов под репликой героя */
export function Picks({ items, col }: { items: { t: string; on: () => void; tone?: 'dark' | 'peach' | 'go' | 'mute' }[]; col?: boolean }) {
  return (
    <Rise>
      <View style={{ flexDirection: col ? 'column' : 'row', gap: 10, marginLeft: 38 }}>
        {items.map((x) => <Pick key={x.t} wide={!col} tone={x.tone} title={x.t} onPress={x.on} />)}
      </View>
    </Rise>
  );
}

/** поле ответа в чате: пишешь своё и отправляешь стрелкой */
export function ChatInput({ ph, color, onSend, onSkip }: { ph: string; color: string; onSend: (v: string) => void; onSkip: () => void }) {
  const [v, setV] = useState('');
  const ok = !!v.trim();
  return (
    <Rise>
      <View style={{ marginLeft: 38, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(246,234,214,0.06)', borderRadius: 26, borderWidth: 1.5, borderColor: ok ? color : 'rgba(246,234,214,0.22)', paddingLeft: 16, paddingRight: 6, paddingVertical: 6 }}>
          <TextInput value={v} onChangeText={setV} placeholder={ph} placeholderTextColor="rgba(246,234,214,0.35)" maxLength={120} accessibilityLabel="твой ответ"
            onSubmitEditing={() => ok && onSend(v.trim())} selectionColor={C.coral}
            style={{ flex: 1, minHeight: 36, color: C.cream, fontFamily: F.sans, fontSize: 16, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) }} />
          <Pressable accessibilityLabel="отправить" disabled={!ok} onPress={() => onSend(v.trim())}
            style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? color : 'rgba(246,234,214,0.08)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 20, color: ok ? C.night : 'rgba(246,234,214,0.35)' }}>↑</Txt>
          </Pressable>
        </View>
        <Pressable onPress={onSkip} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
          <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, textDecorationLine: 'underline' }}>пропустить — без следа</Txt>
        </Pressable>
      </View>
    </Rise>
  );
}

/** карточка-вставка в ленте (картинка, схема, предмет) */
export function Inset({ children, pad = 14, tint }: { children: React.ReactNode; pad?: number; tint?: string }) {
  return (
    <Rise>
      <View style={{ marginLeft: 38, borderRadius: 22, padding: pad, backgroundColor: tint ?? 'rgba(246,234,214,0.04)', borderWidth: 1, borderColor: 'rgba(246,234,214,0.10)', alignItems: 'center', gap: 10 }}>{children}</View>
    </Rise>
  );
}
