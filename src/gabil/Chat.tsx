/** Общий чат с героем — по образцу Кинотерапии: герой пишет, игрок только выбирает, механики живут прямо в ленте. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, HOUSE_THEME, T } from '../theme';
import { ART, HERO } from '../assets';
import { doneOf } from './progress';
import { Back } from '../ui/kit';
import { Txt } from '../ui/text';
import { Pick, Rise } from './KinoChat';
import { HERO_NAME } from './data';

type H = keyof typeof HOUSE_THEME;
export type Msg = { k: 'h'; text: string; big?: boolean } | { k: 'me'; text: string } | { k: 'w'; id: string };
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** движок ленты. Темп задаёт игрок: после каждой реплики лента ждёт тапа («Дальше»), ничего не едет само.
 *  say(text) — герой пишет и ждёт тапа; say(text, { go: true }) — без ожидания (сразу за ней механика).
 *  widget — механика, ждущая ответа; show — картинка в ленте (тоже ждёт тапа, если не go). */
export function useChat() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [ask, setAsk] = useState<string | null>(null);
  const [hold, setHold] = useState(false);
  const alive = useRef(true);
  const res = useRef<null | (() => void)>(null);
  useEffect(() => () => { alive.current = false; }, []);
  const push = (m: Msg) => setMsgs((x) => [...x, m]);
  const tap = () => new Promise<void>((r) => { res.current = r; setHold(true); });
  const next = () => { const r = res.current; if (!r) return; res.current = null; setHold(false); r(); };
  const say = async (text: string, o?: { big?: boolean; go?: boolean }) => {
    if (!alive.current) return;
    setTyping(true); await wait(Math.min(1000, 380 + text.length * 7)); if (!alive.current) return;
    setTyping(false); push({ k: 'h', text, big: o?.big }); await wait(200);
    if (!o?.go) await tap();
  };
  const me = (text: string) => { setAsk(null); push({ k: 'me', text }); };
  const widget = (id: string) => { push({ k: 'w', id }); setAsk(id); };
  const show = async (id: string, go?: boolean) => { push({ k: 'w', id }); await wait(350); if (!go) await tap(); };
  return { msgs, typing, ask, setAsk, hold, next, say, me, widget, show, alive };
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
      <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 120 + ins.bottom }}
        onContentSizeChange={() => { setTimeout(() => sc.current?.scrollToEnd({ animated: true }), 60); }} showsVerticalScrollIndicator={false}>
        <Pressable onPress={chat.hold ? chat.next : undefined} style={{ gap: 12, cursor: chat.hold ? 'pointer' : 'auto' } as object}>
          {msgs.map((m, i) => m.k === 'h' ? <HMsg key={i} h={h} text={m.text} big={m.big} /> : m.k === 'me' ? <MeMsg key={i} text={m.text} /> : (
            <View key={i}>{render(m.id, ask === m.id && lastIdx[m.id] === i, lastIdx[m.id] === i)}</View>
          ))}
          {typing ? <Typing h={h} /> : null}
        </Pressable>
      </ScrollView>
      {chat.hold ? <NextBar h={h} onPress={chat.next} bottom={ins.bottom} /> : null}
    </View>
  );
}

/** «Дальше» внизу: тап по ней или по ленте — следующая реплика */
function NextBar({ h, onPress, bottom }: { h: H; onPress: () => void; bottom: number }) {
  const t = HOUSE_THEME[h];
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 800, useNativeDriver: false }), Animated.timing(a, { toValue: 0, duration: 800, useNativeDriver: false })])); l.start(); return () => l.stop(); }, []);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 22, paddingBottom: 16 + bottom, backgroundColor: 'transparent' }}>
      <Pressable accessibilityLabel="дальше" onPress={onPress} style={{ height: 54, borderRadius: 27, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, boxShadow: '0px 8px 26px rgba(0,0,0,0.5)' } as object}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 16, color: C.night }}>Дальше</Txt>
        <Animated.View style={{ transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] }}><Txt style={{ fontFamily: F.sansBold, fontSize: 18, color: C.night }}>›</Txt></Animated.View>
      </Pressable>
    </View>
  );
}

/** награда по ТЗ навыков: главный навык героя +1 (виден), 3 навыка в тумане (откроются в подписке) */
export function CoreReward({ h, skill, decks, fog }: { h: H; skill: string; decks: string[]; fog: [string, string, string] }) {
  const t = HOUSE_THEME[h];
  const pts = decks.reduce((n, d) => n + doneOf(d).length, 0);
  const lvl = Math.floor(pts / 3) + 1, inLvl = pts % 3;
  const a = useRef(new Animated.Value(Math.max(0, inLvl - 1) / 3)).current;
  useEffect(() => { Animated.timing(a, { toValue: (inLvl || 3) / 3, duration: 1100, delay: 300, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, []);
  return (
    <Rise>
      <View style={{ marginLeft: 38, borderRadius: 22, padding: 16, gap: 12, backgroundColor: t.s2, borderWidth: 1, borderColor: t.s3, alignItems: 'center' }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.5, color: t.label }}>{HERO_NAME[h].toUpperCase()} · ГЛАВНЫЙ НАВЫК</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: C.cream, textAlign: 'center' }}>{skill}</Txt>
        <View style={{ alignSelf: 'stretch', height: 12, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
          <Animated.View style={{ height: '100%', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), backgroundColor: t.accent, borderRadius: 6 }} />
        </View>
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: t.accent }}>+1 · уровень {lvl}</Txt>
        <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: 'rgba(246,234,214,0.1)' }} />
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.cream }}>+3 навыка проявились в тумане</Txt>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {fog.map((k) => (
            <View key={k} style={{ width: 62, height: 72, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: t.s3 }}>
              <Image source={(ART.room as Record<string, never>)[k]} blurRadius={9} style={{ width: '100%', height: '100%', opacity: 0.55 }} />
            </View>
          ))}
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2, textAlign: 'center' }}>Какие именно — откроются в подписке. Прогресс копится уже сейчас.</Txt>
      </View>
    </Rise>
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
export function ChatInput({ ph, color, onSend, onSkip, label, ex, hint, skip = 'пропустить — без следа' }: { ph: string; color: string; onSend: (v: string) => void; onSkip: () => void; label?: string; ex?: string[]; hint?: string; skip?: string }) {
  const [v, setV] = useState('');
  const ok = !!v.trim();
  return (
    <Rise>
      <View style={{ marginLeft: 38, gap: 10 }}>
        {label ? <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.3, color: C.text2 }}>{label.toUpperCase()}</Txt> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(246,234,214,0.06)', borderRadius: 26, borderWidth: 1.5, borderColor: ok ? color : 'rgba(246,234,214,0.22)', paddingLeft: 16, paddingRight: 6, paddingVertical: 6 }}>
          <TextInput value={v} onChangeText={setV} placeholder={ph} placeholderTextColor="rgba(246,234,214,0.35)" maxLength={120} accessibilityLabel="твой ответ"
            onSubmitEditing={() => ok && onSend(v.trim())} selectionColor={C.coral}
            style={{ flex: 1, minHeight: 36, color: C.cream, fontFamily: F.sans, fontSize: 16, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) }} />
          <Pressable accessibilityLabel="отправить" disabled={!ok} onPress={() => onSend(v.trim())}
            style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? color : 'rgba(246,234,214,0.08)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 20, color: ok ? C.night : 'rgba(246,234,214,0.35)' }}>↑</Txt>
          </Pressable>
        </View>
        {hint ? <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>{hint}</Txt> : null}
        {ex?.length ? (
          <View style={{ gap: 6 }}>
            <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>или выбери:</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {ex.map((x) => (
                <Pressable key={x} onPress={() => setV(x)} style={({ hovered }: any) => ({ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: v === x ? color : hovered ? 'rgba(246,234,214,0.5)' : 'rgba(246,234,214,0.22)', backgroundColor: v === x ? 'rgba(246,234,214,0.08)' : 'transparent' })}>
                  <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.cream }}>{x}</Txt>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        <Pressable onPress={onSkip} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
          <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, textDecorationLine: 'underline' }}>{skip}</Txt>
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
