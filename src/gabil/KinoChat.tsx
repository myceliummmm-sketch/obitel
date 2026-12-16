/** Кинотерапия v3 — чат с Вергилией. Лента сама едет вниз, игрок только выбирает. Механики (колесо, лесенка, выбор, билет) живут внутри чата. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T } from '../theme';
import { HERO } from '../assets';
import { Back } from '../ui/kit';
import { Txt } from '../ui/text';
import { Steps3H as Steps3 } from './Steps3H';
import { WheelH } from './WheelH';
import { EMO_BY, type EmoId } from '../content/rooms/emo';
import { FILMS, type Film } from './Kino';

const V = HOUSE_THEME.virgilia;
const BRASS = '#c9a35a', CREAM = '#f6ead6', INK = '#1a120b';
const LV = ['тихо', 'обычно', 'громко'];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Msg =
  | { k: 'v'; text: string; big?: boolean }
  | { k: 'me'; text: string }
  | { k: 'w'; id: string };

/** Появление сообщения: мягко снизу */
export function Rise({ children }: { children: React.ReactNode }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [a]);
  return <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>{children}</Animated.View>;
}
export function Ava() {
  return <Image source={HERO.virgilia.av} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: V.accent }} />;
}
export function VMsg({ text, big }: { text: string; big?: boolean }) {
  return (
    <Rise>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', paddingRight: 36 }}>
        <Ava />
        <View style={{ flexShrink: 1, backgroundColor: V.s2, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 14, paddingVertical: 10 }}>
          <Txt style={big ? { fontFamily: F.serif, fontSize: 22, lineHeight: 27, color: C.cream } : [T.body, { color: C.cream }]}>{text}</Txt>
        </View>
      </View>
    </Rise>
  );
}
export function MeMsg({ text }: { text: string }) {
  return (
    <Rise>
      <View style={{ alignSelf: 'flex-end', marginLeft: 60, backgroundColor: C.peach, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 14, paddingVertical: 8 }}>
        <Txt style={{ fontFamily: F.hand, fontSize: 21, lineHeight: 25, color: C.night }}>{text}</Txt>
      </View>
    </Rise>
  );
}
function Typing() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.timing(a, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: false })); l.start(); return () => l.stop(); }, [a]);
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
      <Ava />
      <View style={{ flexDirection: 'row', gap: 5, backgroundColor: V.s2, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 14 }}>
        {[0, 1, 2].map((i) => (
          <Animated.View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: V.soft, opacity: a.interpolate({ inputRange: [0, (i + 0.5) / 3.5, 1], outputRange: [0.25, 1, 0.25] }) }} />
        ))}
      </View>
    </View>
  );
}
/** Кнопка-выбор в чате: при наведении/касании явно поднимается и светится */
export function Pick({ title, onPress, wide, tone = 'dark' }: { title: string; onPress: () => void; wide?: boolean; tone?: 'dark' | 'peach' | 'go' | 'mute' }) {
  const [h, setH] = useState(false);
  const peach = tone === 'peach';
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (tone !== 'go') return; const l = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 700, useNativeDriver: false }), Animated.timing(glow, { toValue: 0, duration: 700, useNativeDriver: false })])); l.start(); return () => l.stop(); }, [tone]);
  if (tone === 'go' || tone === 'mute') {
    const go = tone === 'go';
    return (
      <Pressable onPress={onPress} onHoverIn={() => setH(true)} onHoverOut={() => setH(false)} onPressIn={() => setH(true)} onPressOut={() => setH(false)} style={{ flex: wide ? 1 : undefined }}>
        <Animated.View style={{ paddingHorizontal: 12, paddingVertical: 13, borderRadius: R.pill, alignItems: 'center', borderWidth: 1.5,
          backgroundColor: go ? (h ? '#5fd68a' : '#3fb86a') : 'rgba(246,234,214,0.05)', borderColor: go ? '#b8f5cc' : 'rgba(246,234,214,0.14)',
          transform: [{ translateY: h ? -3 : 0 }, { scale: go ? glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) : 1 }],
          ...(go ? { shadowColor: '#3fb86a', shadowRadius: glow.interpolate({ inputRange: [0, 1], outputRange: [4, 18] }) as unknown as number, shadowOpacity: 0.8, shadowOffset: { width: 0, height: 0 } } : {}) }}>
          <Txt numberOfLines={1} style={{ fontFamily: F.sansBold, fontSize: 14, color: go ? '#0b2a16' : 'rgba(246,234,214,0.45)' }}>{title}</Txt>
        </Animated.View>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} onHoverIn={() => setH(true)} onHoverOut={() => setH(false)} onPressIn={() => setH(true)} onPressOut={() => setH(false)}
      style={{ flex: wide ? 1 : undefined, paddingHorizontal: 12, paddingVertical: 13, borderRadius: R.pill, alignItems: 'center',
        backgroundColor: h ? C.coral : peach ? C.peach : 'rgba(246,234,214,0.08)', borderWidth: 1.5, borderColor: h ? '#fff3d6' : peach ? C.peach : 'rgba(246,234,214,0.28)',
        transform: [{ translateY: h ? -3 : 0 }], boxShadow: h ? '0px 8px 22px rgba(224,112,63,0.45)' : undefined }}>
      <Txt numberOfLines={1} style={{ fontFamily: F.sansBold, fontSize: 14, color: h || peach ? C.night : C.cream }}>{title}</Txt>
    </Pressable>
  );
}

export function Ticket({ film, e }: { film: Film; e: (typeof EMO_BY)[EmoId] }) {
  const holes = (k: string) => <View style={{ flexDirection: 'row', gap: 9, paddingHorizontal: 10 }}>{Array.from({ length: 11 }, (_, i) => <View key={k + i} style={{ width: 13, height: 8, borderRadius: 2, backgroundColor: '#2e2743' }} />)}</View>;
  return (
    <Rise>
      <View style={{ borderRadius: 20, backgroundColor: CREAM, overflow: 'hidden', marginLeft: 38 }}>
        <View style={{ backgroundColor: '#140f1f', paddingVertical: 8, gap: 10 }}>
          {holes('a')}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 }}>
            <Svg width={46} height={46} viewBox="0 0 58 58"><Circle cx={29} cy={29} r={27} fill={e.color} opacity={0.25} /><Path d="M29 12 C37 25 41 31 41 37 A12 12 0 0 1 17 37 C17 31 21 25 29 12 Z" fill={e.color} /></Svg>
            <View><Txt style={[T.kicker, { color: '#f3d9a4', fontSize: 10 }]}>БИЛЕТ ОТ ВЕРГИЛИИ</Txt><Txt style={[T.caption, { color: '#d9cbb4' }]}>{`${film.c} · ${film.y} · ${Math.floor(film.min / 60)} ч ${film.min % 60} мин`}</Txt></View>
          </View>
          {holes('b')}
        </View>
        <View style={{ padding: 14, gap: 6 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 32, color: INK }}>{film.t}</Txt>
          <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 21, color: '#4a3626' }}>{film.d}</Txt>
        </View>
      </View>
    </Rise>
  );
}
export function Fact({ text }: { text: string }) {
  return (
    <Rise>
      <View style={{ marginLeft: 38, borderRadius: 18, backgroundColor: '#f6d36b', padding: 14, gap: 4 }}>
        <Txt style={[T.kicker, { color: '#6b4a10', fontSize: 10 }]}>ФАКТ СО СЪЁМОК</Txt>
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 21, color: INK }}>{text}</Txt>
      </View>
    </Rise>
  );
}

export function KinoChat({ title, close }: { title: string; close: () => void }) {
  const ins = useSafeAreaInsets();
  const sc = useRef<any>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [ask, setAsk] = useState<string | null>(null); // какой виджет сейчас ждёт ответа
  const [emo, setEmo] = useState<EmoId | undefined>();
  const [lvl, setLvl] = useState<number | undefined>();
  const [need, setNeed] = useState<'stay' | 'out' | null>(null);
  const [film, setFilm] = useState<Film | null>(null);
  const seen = useRef<string[]>([]);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const push = (m: Msg) => setMsgs((x) => [...x, m]);
  const say = async (text: string, big?: boolean) => {
    if (!alive.current) return;
    setTyping(true); await wait(Math.min(1500, 500 + text.length * 14)); if (!alive.current) return;
    setTyping(false); push({ k: 'v', text, big }); await wait(250);
  };
  const me = (text: string) => push({ k: 'me', text });
  const widget = (id: string) => { push({ k: 'w', id }); setAsk(id); };

  useEffect(() => { (async () => {
    await say('Привет. Я Вергилия — подберу фильм под то, что у тебя внутри.');
    await say('Что ты сейчас чувствуешь? Тапни по колесу.');
    widget('wheel');
  })(); }, []);

  const nextFilm = (e: EmoId, n: 'stay' | 'out') => {
    const fresh = FILMS.filter((f) => !f.rare && !seen.current.includes(f.t));
    const any = (xs: Film[]) => (xs.length ? xs[Math.floor(Math.random() * xs.length)] : null);
    const L = (lvl ?? 1) + 1;
    return any(fresh.filter((f) => f.e.includes(e) && f.need === n && (f.lv ?? L) === L))
      || any(fresh.filter((f) => f.e.includes(e) && f.need === n))
      || any(fresh.filter((f) => f.e.includes(e)))
      || any(fresh);
  };
  const showFilm = async (e: EmoId, n: 'stay' | 'out', again?: boolean) => {
    const f = nextFilm(e, n);
    if (!f) { await say('Фильмы под это чувство у меня пока закончились. Ночью я найду ещё.'); widget('end'); return; }
    seen.current.push(f.t); setFilm(f);
    await say(again ? (f.lv ? `Тогда другой. ${f.why}` : 'Тогда другой.') : f.lv && f.e.includes(e) ? f.why : f.e.includes(e) ? `Есть фильм ровно про это — где ${f.why}.` : 'Под это чувство фильмы закончились — вот близкий по настроению.');
    push({ k: 'w', id: 'ticket:' + f.t }); await wait(500);
    widget('seen');
  };

  const onWheel = async (id: EmoId) => {
    setEmo(id); setAsk(null); me(EMO_BY[id].name);
    await say(`${EMO_BY[id].name}. Насколько громко звучит ${EMO_BY[id].name.toLowerCase()}?`);
    widget('ladder');
  };
  const onLadder = async (i: number) => {
    const e = EMO_BY[emo!];
    setLvl(i); setAsk(null); me(`${e.steps[i]} · ${LV[i]}`);
    await say(`${e.name}. Хочешь прожить это чувство — или переключиться на другое?`);
    widget('need');
  };
  const onNeed = async (n: 'stay' | 'out') => {
    setNeed(n); setAsk(null); me(n === 'stay' ? 'Прожить это чувство' : 'Переключиться на другое');
    await showFilm(emo!, n);
  };
  const onRare = async () => {
    setAsk(null); me('Я киноман — удиви меня');
    const r = FILMS.filter((f) => f.rare && !seen.current.includes(f.t));
    const f = r.find((x) => x.e.includes(emo!)) || r[0];
    if (!f) { await say('Редкие на сегодня закончились. Ночью я соберу настоящую полку киномана.'); widget('seen'); return; }
    seen.current.push(f.t); setFilm(f);
    await say('Тогда держи не из подборок — его знают немногие.');
    push({ k: 'w', id: 'ticket:' + f.t }); await wait(500);
    widget('seen');
  };
  const onSeen = async (known: boolean) => {
    setAsk(null); me(known ? 'Этот уже был' : 'Смотрю');
    if (known) { await showFilm(emo!, need!, true); return; }
    const f = film!;
    await say('Сцена, ради которой стоит смотреть:');
    await say(f.scene, true);
    await say('И кое-что со съёмок.');
    push({ k: 'w', id: 'fact:0' }); await wait(1400);
    if (f.facts[1]) { push({ k: 'w', id: 'fact:1' }); await wait(900); }
    widget('want');
  };
  const onWant = async (yes: boolean) => {
    setAsk(null); me(yes ? 'Хочу посмотреть' : 'Не сейчас');
    await say(yes ? 'Добавила в твой список «Хочу посмотреть».' : 'Хорошо. Он подождёт.');
    await say('Скажи честно: фильм попал в твоё настроение?');
    widget('rate');
  };
  const onRate = async (hit: boolean) => {
    setAsk(null); me(hit ? 'В точку' : 'Мимо');
    await say(hit ? 'Значит, я тебя слышу. Завтра подберу ещё один.' : 'Спасибо за честность. Завтра попаду точнее.');
    widget('end');
  };

  const e = emo ? EMO_BY[emo] : null;
  const renderW = (id: string, i: number) => {
    const live = ask === id && i === msgs.length - 1 - msgs.slice().reverse().findIndex((m) => m.k === 'w' && m.id === id);
    if (id === 'wheel') return <Rise><View style={{ alignItems: 'center', opacity: live ? 1 : 0.9 }}><WheelH size={300} on={emo} onPick={live ? onWheel : undefined} /></View></Rise>;
    if (id === 'ladder' && e) return <Rise><View style={{ alignItems: 'center' }}><Steps3 color={e.color} words={e.steps} lit h={200} level={lvl} onLevel={live ? onLadder : undefined} /></View></Rise>;
    if (id === 'need' && e) return <NeedCards e={e} live={live} chosen={need} onPick={onNeed} />;
    if (id.startsWith('ticket:') && e) { const f = FILMS.find((x) => x.t === id.slice(7)); return f ? <Ticket film={f} e={e} /> : null; }
    if (id.startsWith('fact:') && film) return <Fact text={film.facts[+id.slice(5)]} />;
    if (!live) return null;
    if (id === 'seen') return <Rise><View style={{ flexDirection: 'row', gap: 10, marginLeft: 38 }}><Pick wide tone="mute" title="Этот уже был" onPress={() => onSeen(true)} /><Pick wide tone="go" title="Смотрю" onPress={() => onSeen(false)} /></View></Rise>;
    if (id === 'want') return <Rise><View style={{ flexDirection: 'row', gap: 10, marginLeft: 38 }}><Pick wide tone="peach" title="Хочу посмотреть" onPress={() => onWant(true)} /><Pick wide title="Не сейчас" onPress={() => onWant(false)} /></View></Rise>;
    if (id === 'rate') return <Rise><View style={{ flexDirection: 'row', gap: 10, marginLeft: 38 }}><Pick wide title="В точку" onPress={() => onRate(true)} /><Pick wide title="Мимо" onPress={() => onRate(false)} /></View></Rise>;
    if (id === 'end') return <Rise><View style={{ marginLeft: 38 }}><Pick tone="peach" title="К колодам" onPress={close} /></View></Rise>;
    return null;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0e0a1a' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: Math.max(ins.top, 12), paddingHorizontal: S.s4, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(246,234,214,0.08)', backgroundColor: '#130d24' }}>
        <Back onPress={close} />
        <Image source={HERO.virgilia.av} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: V.accent }} />
        <View style={{ flex: 1 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 22, color: C.cream }}>Вергилия</Txt>
          <Txt style={[T.caption, { color: typing ? V.soft : C.text2, fontSize: 12, lineHeight: 15 }]}>{typing ? 'печатает…' : title}</Txt>
        </View>
      </View>
      <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ padding: S.s4, paddingBottom: 140 + ins.bottom, gap: 12 }}
        onContentSizeChange={() => sc.current?.scrollToEnd({ animated: true })} showsVerticalScrollIndicator={false}>
        {msgs.map((m, i) => m.k === 'v' ? <VMsg key={i} text={m.text} big={m.big} /> : m.k === 'me' ? <MeMsg key={i} text={m.text} /> : <View key={i}>{renderW(m.id, i)}</View>)}
        {typing ? <Typing /> : null}
      </ScrollView>
    </View>
  );
}

export function NeedCards({ e, live, chosen, onPick }: { e: (typeof EMO_BY)[EmoId]; live: boolean; chosen: 'stay' | 'out' | null; onPick: (n: 'stay' | 'out') => void }) {
  const [h, setH] = useState<string | null>(null);
  return (
    <Rise>
      <View style={{ flexDirection: 'row', gap: 10, height: 210 }}>
        {(['stay', 'out'] as const).map((k) => {
          const top = k === 'stay', on = live ? h === k : chosen === k, off = live ? !!h && h !== k : chosen !== k;
          return (
            <Pressable key={k} disabled={!live} onPress={() => onPick(k)} onHoverIn={() => setH(k)} onHoverOut={() => setH(null)} onPressIn={() => setH(k)}
              style={{ flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: top ? '#1b2747' : '#f0a37e', padding: 14, justifyContent: 'flex-end',
                borderWidth: 3, borderColor: on ? '#fff3d6' : 'transparent', opacity: off ? 0.4 : 1, transform: [{ translateY: on ? -5 : 0 }, { scale: on ? 1.03 : 1 }],
                boxShadow: on ? `0px 0px 28px ${top ? e.color : '#f6d36b'}` : undefined }}>
              {top ? (
                <Svg width={120} height={120} viewBox="0 0 190 190" style={{ position: 'absolute', right: -20, top: -10 }}>
                  <Circle cx={95} cy={95} r={80} fill={e.color} opacity={0.22} /><Circle cx={95} cy={95} r={48} fill={e.color} opacity={0.35} />
                  <Path d="M95 55 C110 80 118 92 118 106 A23 23 0 0 1 72 106 C72 92 80 80 95 55 Z" fill={e.color} />
                </Svg>
              ) : (
                <Svg width={130} height={130} viewBox="0 0 200 200" style={{ position: 'absolute', right: -24, top: -24 }}>
                  <Circle cx={100} cy={100} r={46} fill="#f6d36b" />
                  <G stroke="#f6d36b" strokeWidth={6} strokeLinecap="round">{['M100 22 V38', 'M100 162 V178', 'M22 100 H38', 'M162 100 H178', 'M45 45 L56 56', 'M144 144 L155 155', 'M45 155 L56 144', 'M144 56 L155 45'].map((d) => <Path key={d} d={d} />)}</G>
                </Svg>
              )}
              <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 23, color: top ? CREAM : INK }}>{top ? 'Прожить это чувство' : 'Переключиться на другое'}</Txt>
              <Txt style={{ fontFamily: F.sans, fontSize: 12, lineHeight: 16, color: top ? '#d6e0f7' : '#3a2618', marginTop: 4 }}>{top ? 'Фильм, который проживёт его вместе с тобой' : 'Фильм, после которого внутри станет по-другому'}</Txt>
            </Pressable>
          );
        })}
      </View>
    </Rise>
  );
}
