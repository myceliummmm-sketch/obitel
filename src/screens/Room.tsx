/**
 * Комната «Кто я?» v11 — плеер кадров. Один экран рисует любой кадр по его типу (content/rooms/ktoya.ts).
 * Прогресс хранится в store.rooms.ktoya.at (ключ кадра), поэтому выход и возврат продолжают с того же места.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, Modal, Platform, Pressable, ScrollView, Switch, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, COMPACT, F, HC, HOUSE_THEME, R, S, T, TINY, type HouseId } from '../theme';
import { ART } from '../assets';
import { ORDER } from '../content/houses';
import {
  AFTER_PROLOGUE, EGG, FRAMES, HERO_GEN, HERO_NAME, ITEMS, MEET, NAME_EXAMPLE, WHO, askSkills, meme, type Frame, type Line,
} from '../content/rooms/ktoya';
import { LIKE, SKILLS, roomResult, type RoomResult, type Skill } from '../content/skills';
import { finishRoom, get, go, hapticsOn, roomSet, set, spendRoomKey, takeRoomKey, useStore } from '../state/store';
import { tx } from '../content/text';
import { Avatar, Backdrop, Button, Button2, Chip, Chips, Kicker, Meta, Option, Rich, Screen, Spacer, TextBtn, Txt, toast } from '../ui/kit';
import { Key as KeyIcon, Share as ShareIcon } from '../ui/icons';
import { Embers, Floaty, LiveHero } from '../ui/hero';
import { devOpen } from './DevMap';
import { BrassKey, ItemIcon, Lighthouse, SceneArt, SkillCard, Visit, roomArt } from '../objects/room';
import { CardBack, Fade, ObitelMark } from '../objects/svg';
import { APP_URL, GIFT_URL, canShareFiles, captureFrameWeb, downloadWeb, shareAny, shareFilesWeb, shareFrameNative } from '../state/share';

const nat = Platform.OS !== 'web';
/** шаг назад по кадрам комнаты (null — некуда) */
/** кадры с надписью на картинке: без наезда камеры, картинка целиком по ширине */
const STILL = ['1-12'];
export const BackCtx = React.createContext<(() => void) | null>(null);
/** номер кадра для разбора («1-14») — виден в верхней строке */
export const FrameCtx = React.createContext('');
/** скорость печати: мс на слово (реплики) и на букву (плашки) */
const WORD = 210, CHAR = 42;
const plain = (t: string) => tx(t, get().p.g).replace(/<\/?em>/g, '');
/** когда допечатается плашка, начатая с задержкой 250 */
export const plateEnd = (t: string) => 250 + (plain(t).length + 6) * CHAR + 400;
export const sayDur = (t: string) => plain(t).split(' ').length * WORD + 500;
const ACC = '#f3c46b';
/** реплики по тапу: тап показывает следующую, после последней — дальше; «назад» сперва прячет реплику */
export function useReveal(total: number, next: () => void) {
  const [k, setK] = useState(1);
  const outer = React.useContext(BackCtx);
  /* на телефоне тап, которым ушли с прошлого кадра, долетает и до нового (повторный click) — первые 600 мс и
     тапы чаще чем раз в 450 мс не считаем, поэтому реплики выходят строго по одной */
  const last = useRef(Date.now() + 150);
  const tap = () => {
    const now = Date.now();
    if (now - last.current < 450) return;
    last.current = now;
    if (k < total) setK(k + 1); else next();
  };
  return { k, more: k < total, tap, back: k > 1 ? () => setK(k - 1) : outer };
}
const GOLD = 'rgba(201,168,106,0.7)';
export type Step = { key: string; f: Frame; sub?: number };

/** Порядок кадров: пасхалка встаёт после вспышки, «на кого похож» — по экрану на героя */
export function sequence(res: RoomResult | null): Step[] {
  const out: Step[] = [];
  FRAMES.forEach((f) => {
    if (f.t === 'wrap' && f.w === 'like') { (res?.like.length ? res.like : [null]).forEach((_, i) => out.push({ key: `${f.id}#${i}`, f, sub: i })); return; }
    out.push({ key: f.id, f });
    if (f.id === '3-02' && res?.rare) EGG.forEach((e) => out.push({ key: e.id, f: e }));
  });
  return out;
}

export function Room() {
  const s = useStore();
  const r = s.rooms.ktoya;
  /* стор меняет объект на месте — ключи кэша по содержимому, а не по ссылке */
  const pk = ORDER.map((h) => r?.picks[h] || '').join(','), tk = (r?.top3 || []).join(',');
  const picks = useMemo(() => pk.split(',').filter(Boolean), [pk]);
  /* итог считается сразу по поступкам («на кого похож» идёт до выбора трёх); суперсила и имя — после выбора */
  const res = useMemo(() => (picks.length ? roomResult(picks, tk ? tk.split(',') : []) : null), [picks, tk]);
  const seq = useMemo(() => sequence(res), [res]);
  useEffect(() => { if (!r) go({ tab: 'hist', scr: 'hist' }); }, [r]);
  if (!r) return null;
  const i = Math.max(0, seq.findIndex((x) => x.key === r.at));
  const st = seq[i];
  const next = () => {
    if (i + 1 >= seq.length) { if (res) finishRoom({ name: res.name, meta: res.meta.name, like: res.like[0].h }); return; }
    roomSet((x) => { x.at = seq[i + 1].key; });
  };
  const leave = () => go({ tab: 'hist', scr: 'hist' });
  const back = i > 0 ? () => roomSet((x) => { x.at = seq[i - 1].key; }) : null;
  return <FrameCtx.Provider value={st.key.replace('#', '·')}><BackCtx.Provider value={back}><FrameView key={st.key} st={st} next={next} leave={leave} res={res} /></BackCtx.Provider></FrameCtx.Provider>;
}

/* ---------- общий каркас кадра ---------- */
export function Shell({ house, kick, skip, foot, children, onTap, leave, bg, fx }: {
  house?: HouseId | null; kick?: string; skip?: boolean; foot?: React.ReactNode; children: React.ReactNode; onTap?: () => void; leave: () => void;
  /** id кадра: если для него есть картинка, она ложится на весь экран */
  bg?: string;
  /** живые слои поверх картинки */
  fx?: React.ReactNode;
}) {
  const img = bg ? roomArt(bg) : undefined;
  const back = React.useContext(BackCtx);
  const fid = React.useContext(FrameCtx);
  const body = (
    <View style={{ flex: 1, gap: COMPACT ? S.s2 : S.s3 }}>{children}</View>
  );
  return (
    <Screen house={house} bg={img} bgFx={img ? fx : undefined} bgStill={bg ? STILL.includes(bg) : false} scroll={false} foot={foot ?? (onTap ? <TapNext onPress={onTap} /> : null)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 32, gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Выйти из эпизода" hitSlop={10} onPress={leave} style={{ paddingVertical: 4, paddingRight: 6 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 20, lineHeight: 22, color: C.text2 }}>×</Txt>
        </Pressable>
        {back ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Предыдущий кадр" hitSlop={10} onPress={back}
            style={{ height: 30, paddingHorizontal: 10, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(12,10,9,0.45)', borderWidth: 1, borderColor: 'rgba(246,234,214,0.18)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 18, color: C.cream }}>‹</Txt>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, color: C.cream, letterSpacing: 1 }}>НАЗАД</Txt>
          </Pressable>
        ) : null}
        {/* долгое нажатие на номер кадра — карта кадров для разработчика */}
        {fid ? <Pressable onLongPress={() => devOpen(true)} delayLongPress={600} style={{ paddingHorizontal: 7, height: 20, borderRadius: 6, justifyContent: 'center', backgroundColor: 'rgba(12,10,9,0.6)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.4)' }}><Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, color: '#d6b470' }}>{fid}</Txt></Pressable> : null}
        <Kicker color={img ? C.cream : C.text2} style={{ flexShrink: 1, fontSize: 11 }}>{kick || 'кто я?'}</Kicker>
        {skip ? (
          <Pressable accessibilityRole="button" hitSlop={8} style={{ marginLeft: 'auto' }} onPress={() => { roomSet((x) => { x.at = FRAMES[AFTER_PROLOGUE].id; }); takeRoomKey(); }}>
            <Txt style={[T.caption, { color: C.text2, fontSize: 13 }]}>пропустить пролог</Txt>
          </Pressable>
        ) : null}
      </View>
      {/* обёртка есть всегда (без onTap тап по ней ничего не делает; disabled нельзя — в вебе он глушит кнопки внутри): если она появляется или пропадает, React пересоздаёт
          содержимое — и реплики заново проигрывают появление. Роль тоже постоянная: в вебе её смена пересоздаёт элемент */}
      <Pressable accessibilityRole="button" accessibilityLabel={onTap ? 'Дальше' : 'Кадр'} onPress={onTap} style={{ flex: 1, cursor: onTap ? 'pointer' : 'auto' } as never}>{body}</Pressable>
    </Screen>
  );
}
export const TapNext = ({ onPress }: { onPress: () => void }) => <TextBtn title="тап — дальше" onPress={onPress} />;

/** Плавное появление блока: мягкий подъём и проявление (без пружины). После анимации — обычный слой без прозрачности
 *  и трансформаций (правило Safari для текста). */
export function Soft({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: object }) {
  const a = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 1100, delay, easing: Easing.out(Easing.cubic), useNativeDriver: nat }).start(({ finished }) => { if (finished) setDone(true); });
  }, []);
  return <Animated.View style={done ? style : [style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>{children}</Animated.View>;
}
/** цвет с прозрачностью: hex акцента или кремовый */
const tint = (hex: string | null, a: number) => {
  if (hex && /^#[0-9a-f]{6}$/i.test(hex)) return hex + Math.round(a * 255).toString(16).padStart(2, '0');
  return `rgba(246,234,214,${a.toFixed(2)})`;
};
/** Имена героев в любом тексте подсвечиваются цветом их дома (в том числе в падежах: «Призме», «Эвера»). */
const NAME_RE = /(Мелон[а-я]*|Бакс[а-я]*|Зен|Эвер[а-я]*|Призм[а-я]*|Техножрец[а-я]*|Вергили[а-я]*|Феникс[а-я]*|Токсик[а-я]*)/g;
const NAME_HOUSE: [string, HouseId][] = [['Зен', 'zen'], ['Эвер', 'ever'], ['Призм', 'prisma'], ['Техножрец', 'tech'], ['Вергили', 'virgilia'], ['Феникс', 'fenix'], ['Токсик', 'toxic']];
const MELON = '#ff7a6b';
const nameColor = (w: string): string | null => { if (/^(Мелон|Бакс)/.test(w)) return MELON; const m = NAME_HOUSE.find(([k]) => w.startsWith(k)); return m ? HOUSE_THEME[m[1]].label : null; };
/** шаг анимации текста (мс) и за сколько шагов проявляется одно слово / буква */
const TICK_MS = 60;

/** Реплика «кино-субтитр»: без облачка, текст прямо на сцене по центру, имя между двумя золотыми линиями.
 *  Слова проявляются по одному и плавно — каждое набирает цвет за ~0,5 с, следующие начинают раньше, чем закончилось
 *  предыдущее (меняется только цвет текста, без прозрачности слоя — безопасно для Safari). <em>…</em> — акцентным цветом. */
export function Say({ l, delay = 300, accent = ACC }: { l: Line; delay?: number; accent?: string }) {
  const house = l.who in HERO_NAME ? (l.who as HouseId) : null;
  const name = house ? HERO_NAME[house] : WHO[l.who as keyof typeof WHO];
  const color = house ? HOUSE_THEME[house].label : l.who === 'melon' ? '#ff7a6b' : '#d6b470';
  const words = useMemo(() => {
    let em = false, c7 = false;
    return tx(l.t, get().p.g).split(' ').map((w) => {
      if (w.includes('<em>')) em = true;
      if (w.includes('<c7>')) c7 = true;
      const t = w.replace(/<\/?(em|c7)>/g, '');
      const o = { t, em, c7, name: nameColor(t) };
      if (w.includes('</em>')) em = false;
      if (w.includes('</c7>')) c7 = false;
      return o;
    });
  }, [l.t]);
  const step = WORD / TICK_MS, fade = 9;
  const end = words.some((w) => w.c7) ? Infinity : Math.ceil(words.length * step + fade);
  const [n, setN] = useState(0);
  useEffect(() => {
    let k = 0, iv: ReturnType<typeof setInterval> | null = null;
    const t0 = setTimeout(() => { iv = setInterval(() => { k += 1; setN(k); if (k >= end && iv) clearInterval(iv); }, TICK_MS); }, delay);
    return () => { clearTimeout(t0); if (iv) clearInterval(iv); };
  }, [words]);
  const big = l.who === 'melon';
  const line = <View style={{ flex: 1, height: 1, backgroundColor: color, opacity: 0.6 }} />;
  return (
    <Soft delay={Math.max(0, delay - 250)} style={{ alignItems: 'center', gap: 6, paddingVertical: 4, borderRadius: 28, backgroundColor: 'rgba(6,5,4,0.5)', boxShadow: '0px 0px 26px 16px rgba(6,5,4,0.5)' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', paddingHorizontal: 8 }}>
        {line}
        <Txt style={[T.kicker, { fontSize: 13, lineHeight: 16, letterSpacing: 2.4, color, textTransform: 'uppercase' }]}>{name}</Txt>
        {line}
      </View>
      <Txt style={{ fontFamily: F.serif, fontSize: (TINY ? 20 : COMPACT ? 22 : 25) + (big ? 4 : 0), lineHeight: (TINY ? 25 : COMPACT ? 27 : 31) + (big ? 5 : 0), color: C.cream, textAlign: 'center' }}>
        {words.map((w, i) => {
          const a = Math.max(0, Math.min(1, (n - i * step) / fade));
          const base = w.name || (w.em ? accent : null);
          const st = a >= 1
            ? { color: base || C.cream, textShadowColor: 'rgba(0,0,0,0.85)', textShadowRadius: 10 }
            : { color: a > 0 ? tint(base, a) : 'transparent', textShadowColor: `rgba(0,0,0,${(0.85 * a).toFixed(2)})`, textShadowRadius: 10 };
          const sp = i < words.length - 1 ? ' ' : '';
          /* <c7>: буквы переливаются цветами семи домов (смена цвета текста, без прозрачности слоя) */
          if (w.c7 && a >= 1) return <Txt key={i} style={st}>{[...w.t].map((ch, q) => <Txt key={q} style={{ color: HC[ORDER[(q + i * 3 + Math.floor(n / 6)) % 7]] }}>{ch}</Txt>)}{sp}</Txt>;
          return <Txt key={i} style={st}>{w.t}{sp}</Txt>;
        })}
      </Txt>
    </Soft>
  );
}
/** Текст печатается по буквам, хвост из нескольких последних букв ещё проявляется — печать выглядит мягкой.
 *  Остаток строки уже занимает место (прозрачный), поэтому вёрстка не прыгает.
 *  Только смена цвета текста, без прозрачности и трансформаций слоя — так Safari не рисует рамки вокруг букв. <em>…</em> — акцентом. */
function Type({ t, style, delay = 250, speed = CHAR, accent = ACC }: { t: string; style: object; delay?: number; speed?: number; accent?: string }) {
  const full = tx(t, get().p.g);
  const chars = useMemo(() => {
    const out: { c: string; em: boolean; name: string | null }[] = [];
    full.split(/(<em>.*?<\/em>)/).filter(Boolean).forEach((x) => { const em = x.startsWith('<em>'); for (const c of x.replace(/<\/?em>/g, '')) out.push({ c, em, name: null as string | null }); });
    /* имена героев — цветом их дома */
    const plainText = out.map((o) => o.c).join('');
    for (const m of plainText.matchAll(NAME_RE)) { const col = nameColor(m[0]); for (let q = m.index!; q < m.index! + m[0].length; q++) out[q].name = col; }
    return out;
  }, [full]);
  const TAIL = 6;
  const [n, setN] = useState(0);
  useEffect(() => {
    let k = 0, iv: ReturnType<typeof setInterval> | null = null;
    const t0 = setTimeout(() => { iv = setInterval(() => { k += 1; setN(k); if (k >= chars.length + TAIL && iv) clearInterval(iv); }, speed); }, delay);
    return () => { clearTimeout(t0); if (iv) clearInterval(iv); };
  }, [full]);
  /* соседние буквы с одинаковым цветом — одним куском */
  const parts: { s: string; col: string }[] = [];
  chars.forEach((ch, i) => {
    const a = Math.max(0, Math.min(1, (n - i) / TAIL));
    const base = ch.name || (ch.em ? accent : null);
    const col = a >= 1 ? (base || '') : a > 0 ? tint(base, a) : 'transparent';
    const last = parts[parts.length - 1];
    if (last && last.col === col) last.s += ch.c; else parts.push({ s: ch.c, col });
  });
  return (
    <Txt style={style}>
      {parts.map((pt, i) => <Txt key={i} style={pt.col === '' ? null : pt.col === 'transparent' ? { color: 'transparent', textShadowColor: 'transparent' } : { color: pt.col }}>{pt.s}</Txt>)}
    </Txt>
  );
}
/** Подпись рассказчика: тёмная стеклянная плашка, крупно, печатается */
export const Plate = ({ t, accent }: { t: string; accent?: string }) => (
  <Soft delay={60}>
    <View style={{ backgroundColor: 'rgba(12,10,9,0.78)', borderRadius: 18, borderWidth: 1, borderColor: 'rgba(214,180,112,0.45)', paddingVertical: COMPACT ? 12 : 14, paddingHorizontal: 18, boxShadow: '0px 10px 30px rgba(0,0,0,0.45)' }}>
      <Type t={t} style={[T.question, { color: C.cream }]} accent={accent} />
    </View>
  </Soft>
);
/** Крупная фраза: печатается медленно, после того как допечатался текст над ней */
export const Big = ({ t, delay = 900, color = C.cream }: { t: string; delay?: number; color?: string }) => (
  <Soft delay={Math.max(0, delay - 300)}>
    <Type t={t} delay={delay} speed={85} accent={color} style={[T.display, { fontSize: TINY ? 32 : COMPACT ? 36 : 42, lineHeight: TINY ? 37 : COMPACT ? 42 : 48, color, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 14 }]} />
  </Soft>
);

/** Свечение и искры поверх картинки (без текста): огонь вопроса, табличка имени */
export function Glow2({ top, size, color = '#ffd98a', sparks = 0, rise = false }: { top: string; size: number; color?: string; sparks?: number; rise?: boolean }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
      Animated.timing(p, { toValue: 0, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: top as never, alignItems: 'center' }}>
      <Animated.View style={{ width: size, height: size, marginTop: -size / 2, opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.85] }), transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] }) }] }}>
        <Svg width={size} height={size}><Defs><RadialGradient id={'g2' + top} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={color} stopOpacity={0.75} /><Stop offset="1" stopColor={color} stopOpacity={0} /></RadialGradient></Defs><Rect width={size} height={size} fill={`url(#g2${top})`} /></Svg>
      </Animated.View>
      {sparks ? <View style={{ position: 'absolute', top: rise ? size * 0.1 : -size * 0.4, width: size, height: size * (rise ? 1.4 : 0.9) }}><Embers w={size} h={size * (rise ? 1.4 : 0.9)} color={color} n={sparks} /></View> : null}
    </View>
  );
}

/** Сцена: ширина колонки, высота — по экрану */
export function useArtSize(k = 0.42) {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, 440) - (COMPACT ? 40 : 48);
  return { w, h: Math.round(Math.min(w * 1.05, height * k)) };
}

/* ---------- кадр ---------- */
function FrameView({ st, next, leave, res }: { st: Step; next: () => void; leave: () => void; res: RoomResult | null }) {
  const f = st.f;
  switch (f.t) {
    case 'cover': return <Cover next={next} leave={leave} />;
    case 'promise': return <Promise f={f} next={next} leave={leave} />;
    case 'beat': return <Beat f={f} next={next} leave={leave} />;
    case 'pick': return <Pick next={next} leave={leave} />;
    case 'gender': return <Gender next={next} leave={leave} />;
    case 'meet': return <Meet f={f} next={next} leave={leave} />;
    case 'end2': return <End2 next={next} leave={leave} />;
    case 'final3': return <Final3 next={next} leave={leave} res={res} />;
    case 'flash': return <Flash next={next} leave={leave} res={res} />;
    case 'egg': return <Egg e={f.e} next={next} leave={leave} />;
    case 'wrap': return res ? <Wrap w={f.w} sub={st.sub || 0} res={res} next={next} leave={leave} /> : null;
  }
}

/* ---------- 1/3 · 01 карточка комнаты ---------- */
function Cover({ next, leave }: { next: () => void; leave: () => void }) {
  const { w } = useArtSize();
  const { height } = useWindowDimensions();
  const cw = Math.min(w * 0.55, 220, height * (TINY ? 0.17 : 0.22));
  const art = roomArt('1-01');
  const bob = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const e = Easing.inOut(Easing.sin);
    const a = Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, duration: 2600, easing: e, useNativeDriver: nat }), Animated.timing(bob, { toValue: 0, duration: 2600, easing: e, useNativeDriver: nat })]));
    const b = Animated.loop(Animated.sequence([Animated.delay(1400), Animated.timing(ring, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: nat }), Animated.timing(ring, { toValue: 0, duration: 0, useNativeDriver: nat })]));
    a.start(); b.start(); return () => { a.stop(); b.stop(); };
  }, []);
  const promises: [string, string][] = [['#3fae7a', 'На кого из героев ты похож'], ['#a98bd6', 'Твоя суперсила'], ['#e9a23b', 'Твоё двойное имя']];
  /* «Войти» с волной: волна — отдельный слой без текста */
  const foot = (
    <View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 30, borderWidth: 2, borderColor: C.peach, opacity: ring.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.8, 0] }), transform: [{ scaleX: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }, { scaleY: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }] }} />
      <Button title="Войти" onPress={next} />
    </View>
  );
  return (
    <Shell leave={leave} kick="акт I · эпизод 1" foot={foot}>
      <Floaty delay={150}>
        <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 44 : COMPACT ? 50 : 58, lineHeight: TINY ? 48 : COMPACT ? 54 : 62, color: '#f6e3bd', textAlign: 'center', textShadowColor: 'rgba(255,190,100,0.55)', textShadowRadius: 22 }}>Кто я?</Txt>
      </Floaty>
      <Spacer />
      {/* карта комнаты парит, за ней дышит тёплый свет (в карте нет текста — трансформация безопасна) */}
      <View style={{ alignItems: 'center' }}>
        <Glow2 top="50%" size={cw * 1.9} color="#ffcf8a" />
        <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-1.2deg', '1.2deg'] }) }] }}>
          <View style={{ width: cw, height: cw * 1.32, borderRadius: 20, borderWidth: 1.5, borderColor: '#d6b470', backgroundColor: '#120f0d', overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', boxShadow: '0px 24px 48px rgba(0,0,0,0.65)' }}>
            {art ? <Image source={art} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : (
              <View style={{ position: 'absolute', top: 14, alignItems: 'center' }}><Lighthouse lit={[]} lamp="on" beams={3} w={cw * 0.5} /></View>
            )}
          </View>
        </Animated.View>
      </View>
      <Spacer />
      <Floaty delay={450} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
        <View style={{ width: 40, height: 1, backgroundColor: 'rgba(214,180,112,0.7)' }} />
        <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 16, letterSpacing: 2.4, color: '#d6b470' }}>ТЫ УЗНАЕШЬ</Txt>
        <View style={{ width: 40, height: 1, backgroundColor: 'rgba(214,180,112,0.7)' }} />
      </Floaty>
      <View style={{ gap: TINY ? 8 : 10 }}>
        {promises.map(([, t], k) => (
          <Floaty key={t} delay={700 + k * 380}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: TINY ? 8 : 11, paddingHorizontal: 14, borderRadius: 18, backgroundColor: 'rgba(12,10,9,0.62)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.3)' }}>
              {/* золотой медальон с цифрой: один цвет у всех трёх */}
              <View style={{ width: TINY ? 36 : 42, height: TINY ? 36 : 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e2bd72', borderWidth: 2, borderColor: '#f6deaa', boxShadow: '0px 0px 16px rgba(240,196,110,0.55)' }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: TINY ? 17 : 20, lineHeight: TINY ? 20 : 24, color: '#2a1d0e' }}>{k + 1}</Txt>
              </View>
              <Txt style={{ flex: 1, fontFamily: F.serif, fontSize: TINY ? 19 : COMPACT ? 21 : 23, lineHeight: TINY ? 23 : COMPACT ? 26 : 28, color: C.cream }}>{t}</Txt>
            </View>
          </Floaty>
        ))}
      </View>
      <Spacer />
    </Shell>
  );
}

/* ---------- 1/3 · 02–04 обещания ---------- */
function Promise({ f, next, leave }: { f: Extract<Frame, { t: 'promise' }>; next: () => void; leave: () => void }) {
  const { h } = useArtSize(0.36);
  const art = roomArt(f.id);
  return (
    <Shell leave={leave} kick={f.pill} foot={<Button title="Дальше →" onPress={next} />} bg={f.id} fx={f.n === 1 ? <Glow2 top="58%" size={220} color="#fff1c9" /> : f.n === 2 ? <Glow2 top="45%" size={340} sparks={7} /> : <Glow2 top="62%" size={260} sparks={9} rise />}>
      {/* на 1-04 текст сверху, в тёмном небе — чтобы не ложился на героя */}
      {art ? (f.n === 3 ? null : <Spacer />) : (
        <View style={{ height: h, alignItems: 'center', justifyContent: 'center' }}>
          {f.n === 1 ? <HeroesBeam h={h} /> : f.n === 2 ? <Mystery h={h} /> : <NamePlate h={h} />}
        </View>
      )}
      <Floaty delay={250} style={{ gap: 8 }}>
        <Rich s={f.title} style={T.display} accent={{ fontSize: T.display.fontSize }} />
        {f.text ? <Txt style={[T.body, { color: C.text2, fontSize: 17, lineHeight: 24 }]}>{f.text}</Txt> : null}
      </Floaty>
      {art && f.n === 3 ? <Spacer /> : null}
    </Shell>
  );
}
/* ---------- 1/3 · 04b как к тебе обращаться ---------- */
/** В стиле остальных кадров: картинка с героем на фоне, плашка рассказчика, три живые плитки выбора */
function Gender({ next, leave }: { next: () => void; leave: () => void }) {
  const s = useStore();
  const { width } = useWindowDimensions();
  const tw = Math.floor((Math.min(width, 440) - (COMPACT ? 40 : 48) - 14) / 2);
  const opts = [['m', 'он', 'работал'], ['f', 'она', 'работала']] as const;
  const [picked, setPicked] = useState(false);
  return (
    <Shell leave={leave} kick="перед началом" bg="1-04" fx={<Glow2 top="60%" size={240} sparks={6} rise />} foot={<Button title="Начать" disabled={!picked} onPress={next} />}>
      <Plate t="Перед началом — один вопрос." />
      <Spacer />
      <Soft delay={1400}>
        <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 30 : COMPACT ? 34 : 38, lineHeight: TINY ? 35 : COMPACT ? 39 : 44, color: C.cream, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 14 }}>Как к тебе обращаться?</Txt>
      </Soft>
      <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center' }}>
        {opts.map(([k, t, sub], i) => (
          <PickTile key={k} i={i} w={tw} h={TINY ? 92 : 108} delay={1800 + i * 160} title={t} sub={`«${sub}»`} on={picked && s.p.g === k} any={picked}
            onPress={() => { setPicked(true); set((x) => { x.p.g = k; }); }}
            icon={<View style={{ width: 16, height: 22, borderRadius: 10, backgroundColor: ['#e9a23b', '#a98bd6'][i], boxShadow: `0px 0px 16px ${['#e9a23b', '#a98bd6'][i]}` }} />} />
        ))}
      </View>
    </Shell>
  );
}
/** 7 героев в тумане, луч выхватывает одного */
function HeroesBeam({ h }: { h: number }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 1600, useNativeDriver: nat }), Animated.timing(pulse, { toValue: 0, duration: 1600, useNativeDriver: nat })])); l.start(); return () => l.stop(); }, []);
  const hh = h * 0.62;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: h }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: '42%', width: '18%', top: 0, bottom: 0, backgroundColor: 'rgba(255,236,190,0.16)', opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }), transform: [{ skewX: '-6deg' }] }} />
      {ORDER.map((x, i) => <Image key={x} source={ART.full[x]} style={{ width: hh * 0.42, height: hh, marginHorizontal: -6, opacity: i === 3 ? 1 : 0.25, tintColor: i === 3 ? undefined : '#0c0b0a' }} resizeMode="contain" />)}
    </View>
  );
}
/** Три карты рубашкой вверх и светящийся знак вопроса */
function Mystery({ h }: { h: number }) {
  return (
    <View style={{ height: h, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <CardBack w={h * 0.3} rotate={-10} /><CardBack w={h * 0.3} /><CardBack w={h * 0.3} rotate={10} />
      </View>
      <Txt style={{ position: 'absolute', fontFamily: F.serif, fontSize: h * 0.42, lineHeight: h * 0.5, color: '#ffe3a6', textShadowColor: '#ffb238', textShadowRadius: 24 }}>?</Txt>
    </View>
  );
}
/** Три огня и табличка с примером имени */
function NamePlate({ h }: { h: number }) {
  return (
    <View style={{ height: h, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <View style={{ paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12, borderWidth: 1, borderColor: '#d6b470', backgroundColor: 'rgba(40,30,18,0.9)', boxShadow: '0px 0px 30px rgba(255,190,90,0.35)' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: '#f3dfb0' }}>{NAME_EXAMPLE}</Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 40 }}>{['#3fae7a', '#a98bd6', '#e9a23b'].map((c) => <View key={c} style={{ width: 16, height: 22, borderRadius: 10, backgroundColor: c, boxShadow: `0px 0px 16px ${c}` }} />)}</View>
    </View>
  );
}

/* ---------- 1/3 · кадры истории ---------- */
/** Порядок: сверху рассказчик (печатается сам), снизу реплики — первая после плашки, следующие по тапу,
 *  крупная фраза — после последней реплики. Ничего не печатается одновременно. */
function Beat({ f, next, leave }: { f: Extract<Frame, { t: 'beat' }>; next: () => void; leave: () => void }) {
  const s = useStore();
  const ls = f.lines || [];
  const rv = useReveal(ls.length || 1, next);
  const nl = ls.length + (f.plate ? 1 : 0) + (f.big ? 1 : 0);
  const { w, h } = useArtSize(nl >= 3 ? 0.34 : nl === 2 ? 0.42 : 0.5);
  const num = parseInt(f.id.slice(2), 10);
  const first = f.id.startsWith('1-') && num < 20;
  const act = () => { if (f.key) takeRoomKey(); next(); };
  const kick = first ? 'пролог' : f.id === '1-05' ? 'кто я?' : 'остров';
  const full = !!roomArt(f.id);
  const start = f.plate ? plateEnd(f.plate) : 300;
  const lastDelay = ls.length <= 1 ? start : 150;
  const bigDelay = ls.length ? lastDelay + sayDur(ls[ls.length - 1].t) + 500 : f.plate ? start : 600;
  const done = !rv.more;
  const foot = f.btn ? (done ? <Button title={f.btn} onPress={act} /> : <TapNext onPress={rv.tap} />) : undefined;
  return (
    <BackCtx.Provider value={rv.back}>
      <Shell leave={leave} kick={kick} skip={f.skip} bg={f.id} fx={f.id === '1-12' ? <TvFx /> : undefined} onTap={f.btn && done ? undefined : rv.tap} foot={foot}>
        {f.plate ? <Plate t={f.plate} accent={f.accent} /> : null}
        {full ? <Spacer /> : <View style={{ alignItems: 'center' }}>
          <View>
            <SceneArt id={f.id} scene={f.scene!} w={w} h={h} />
            <SceneOverlay id={f.id} w={w} h={h} item={s.rooms.ktoya?.item} />
          </View>
        </View>}
        {ls.slice(0, rv.k).map((l, i) => <Say key={i} l={l} accent={f.accent} delay={i === 0 ? start : 150} />)}
        {f.big && done ? <Big t={f.big} delay={bigDelay} color={f.accent} /> : null}
      </Shell>
    </BackCtx.Provider>
  );
}
/** 1-12: живой телевизор поверх картинки — бегущая строка вместо нарисованной подписи и мигающий LIVE.
 *  Картинка лежит целиком (contain), поэтому координаты считаем в пикселях исходника 720×1290.
 *  Бегущая строка — сменой текста, без трансформаций; мигает слой без текста (шторка над нарисованным LIVE). */
const TICK = 'МИЛЛИАРДЕР МЕЛОН БАКС В ИНТЕРВЬЮ TECHLIFE ПРО БУДУЩЕЕ  •  МАШИНЫ ЗАМЕНИЛИ УЖЕ МИЛЛИАРД ЛЮДЕЙ  •  ';
function TvFx() {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [o, setO] = useState(0);
  const blink = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const iv = setInterval(() => setO((x) => (x + 1) % TICK.length), 120);
    const l = Animated.loop(Animated.sequence([
      Animated.delay(500), Animated.timing(blink, { toValue: 1, duration: 280, useNativeDriver: nat }),
      Animated.delay(350), Animated.timing(blink, { toValue: 0, duration: 280, useNativeDriver: nat }),
    ]));
    l.start(); return () => { clearInterval(iv); l.stop(); };
  }, []);
  let layer = null;
  if (box) {
    const k = Math.min(box.w / 720, box.h / 1290), ox = (box.w - 720 * k) / 2, oy = (box.h - 1290 * k) / 2;
    const X = (v: number) => ox + v * k, Y = (v: number) => oy + v * k;
    layer = (
      <>
        <View style={{ position: 'absolute', left: X(72), top: Y(512), width: 580 * k, height: 50 * k, backgroundColor: '#80201c', overflow: 'hidden', justifyContent: 'center', paddingLeft: 10 * k, borderRadius: 3 * k }}>
          {/* строка в широком слое без ограничения строк: плашка её просто обрезает, без «…» */}
          <View {...({ dataSet: { clip: 'ticker' } } as object)} style={{ position: 'absolute', left: 10 * k, top: 0, bottom: 0, width: 4000, justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 26 * k, lineHeight: 32 * k, color: '#fff4ea' }}>{(TICK + TICK).slice(o, o + 60)}</Txt>
          </View>
        </View>
        <Animated.View style={{ position: 'absolute', left: X(590), top: Y(222), width: 68 * k, height: 32 * k, backgroundColor: 'rgb(28,30,48)', opacity: blink }} />
      </>
    );
  }
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>{layer}</View>;
}
/** Что поверх заглушки: эфир Мелона, визитка, ключ, герои, маяк */
function SceneOverlay({ id, w, h, item }: { id: string; w: number; h: number; item?: number }) {
  if (roomArt(id)) return null;
  const box = (c: React.ReactNode, st: object = {}) => <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, st]}>{c}</View>;
  switch (id) {
    case '1-07': return box(<Txt style={{ fontFamily: F.sansBold, fontSize: 9, color: '#fff', marginLeft: -w * 0.32, marginTop: -h * 0.17 }}>ДОСТУП ОТКЛОНЁН</Txt>);
    case '1-08': return box(<View style={{ position: 'absolute', right: 14, top: 14, padding: 6, borderRadius: 6, backgroundColor: 'rgba(10,16,22,0.9)', borderWidth: 1, borderColor: '#3b9ad9' }}>
      <Txt style={{ fontFamily: F.sansBold, fontSize: 8, lineHeight: 11, color: '#9fd0ff' }}>КОНТРАКТ ЗАВЕРШЁН{'\n'}ФУНКЦИЯ АВТОМАТИЗИРОВАНА{'\n'}СПАСИБО ЗА ВКЛАД В КОМПАНИЮ ROBOCORP</Txt></View>);
    case '1-12': return box(
      <View style={{ position: 'absolute', left: w / 2 - 104, top: h * 0.06 + 6, width: 208 }}>
        <View style={{ position: 'absolute', left: 6, top: 80, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: 'rgba(0,0,0,0.75)' }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 11, color: '#fff' }}>МЕЛОН БАКС</Txt><Txt style={{ fontFamily: F.sans, fontSize: 8, lineHeight: 10, color: '#ddd' }}>основатель RoboCorp</Txt>
        </View>
        <Txt style={{ position: 'absolute', right: 8, top: 7, fontFamily: F.sansBold, fontSize: 7, color: '#fff' }}>● В ЭФИРЕ</Txt>
        <Txt numberOfLines={1} style={{ position: 'absolute', left: 4, right: 4, top: 102, fontFamily: F.sansBold, fontSize: 7.5, color: '#fff' }}>МЕЛОН БАКС, САМЫЙ БОГАТЫЙ ЧЕЛОВЕК МИРА. ЕГО МАШИНЫ ЗАМЕНИЛИ УЖЕ МИЛЛИАРД ЛЮДЕЙ</Txt>
      </View>);
    case '1-18': return box(<Visit w={w * 0.55} />, { top: h * 0.3 });
    case '1-19': return box(<View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Visit w={w * 0.38} tilt={-4} /><BrassKey w={w * 0.36} /></View>, { top: h * 0.3 });
    case '1-21': return box(<Lighthouse lit={[]} w={h * 0.4} />, { top: -h * 0.12 });
    case '1-22': return box(<View style={{ flexDirection: 'row', alignItems: 'flex-end', width: w, justifyContent: 'space-between', paddingHorizontal: 18 }}><Image source={ART.full.zen} style={{ width: h * 0.32, height: h * 0.78 }} resizeMode="contain" /><Lighthouse lit={[]} w={h * 0.28} /></View>, { justifyContent: 'flex-end' });
    case '1-24': return box(<Lighthouse lit={[]} w={h * 0.5} />, { justifyContent: 'flex-end' });
    default: return null;
  }
}

/* ---------- 1/3 · 09 коробка ---------- */
function Pick({ next, leave }: { next: () => void; leave: () => void }) {
  const r = useStore().rooms.ktoya!;
  const { w, h } = useArtSize(0.34);
  const [gw, setGw] = useState(0);
  const tw2 = Math.max(0, Math.floor((gw - 12) / 2));
  /* с картинкой: коробка нарисована на фоне, выбор — кнопками внизу */
  if (roomArt('1-09')) return (
    <Shell leave={leave} kick="пролог" skip bg="1-09" foot={<Button title="Взять" disabled={r.item == null} onPress={next} />}>
      <Plate t="Осталась только коробка с вещами. Что заберёшь первым?" />
      <Spacer />
      <Floaty delay={250} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(214,180,112,0.5)' }} />
        <Txt style={[T.caption, { color: C.cream, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 8 }]}>Возьми одну. Остальное останется здесь.</Txt>
        <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(214,180,112,0.5)' }} />
      </Floaty>
      <View onLayout={(e) => setGw(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', alignSelf: 'stretch' }}>
        {gw > 0 && ITEMS.map((t, i) => <PickTile key={t} i={i} w={tw2} h={TINY ? 96 : 118} delay={350 + i * 120} title={t} icon={<ItemIcon i={i} size={TINY ? 38 : 46} />} on={r.item === i} any={r.item != null} onPress={() => roomSet((x) => { x.item = i; })} />)}
      </View>
    </Shell>
  );
  return (
    <Shell leave={leave} kick="пролог" skip bg="1-09" foot={<Button title="Взять" disabled={r.item == null} onPress={next} />}>
      <Plate t="Осталась только коробка с вещами. Что заберёшь первым?" />
      <View style={{ alignItems: 'center' }}>
        <View>
          {roomArt('1-09') ? <View style={{ width: w, height: h * 1.75 }} /> : <SceneArt id="1-09" scene="box" w={w} h={h} />}
          {roomArt('1-09') ? null : <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}>
            {ITEMS.map((t, i) => (
              <Pressable key={t} accessibilityRole="button" accessibilityLabel={t} onPress={() => roomSet((x) => { x.item = i; })}
                style={{ width: 74, height: 74, borderRadius: 37, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: r.item === i ? C.peach : 'transparent', backgroundColor: r.item === i ? 'rgba(244,180,138,0.22)' : roomArt('1-09') ? 'rgba(12,10,9,0.55)' : 'transparent' }}>
                <ItemIcon i={i} size={54} />
              </Pressable>
            ))}
          </View>}
        </View>
      </View>
      <Meta>Возьми одну. Остальное останется здесь.</Meta>
      <Chips center>{ITEMS.map((t, i) => <Chip key={t} title={t} on={r.item === i} onPress={() => roomSet((x) => { x.item = i; })} />)}</Chips>
    </Shell>
  );
}

/* ---------- 2/3 · встречи ---------- */
function Meet({ f, next, leave }: { f: Extract<Frame, { t: 'meet' }>; next: () => void; leave: () => void }) {
  const r = useStore().rooms.ktoya!;
  const h = f.h, m = MEET[h], n = ORDER.indexOf(h) + 1;
  const { w, h: ah } = useArtSize(0.4);
  const kickBase = `встреча ${n} из 7`;
  const art = roomArt(f.id);
  const rv = useReveal(f.step === 'intro' ? m.intro.length : 1, next);
  const heroArt = (k = 1) => art
    ? null
    : <View style={{ height: ah * k, alignItems: 'center', justifyContent: 'flex-end' }}><LiveHero h={h} height={ah * k} maxWidth={w * 0.7} /></View>;
  /* знакомство: короткая зацепка, потом «кто я» — по тапу */
  if (f.step === 'intro') return (
    <BackCtx.Provider value={rv.back}>
      <Shell house={h} bg={f.id} leave={leave} kick={`${kickBase} · знакомство · ${m.place}`} onTap={rv.tap}>
        {m.lead ? <Plate t={m.lead} /> : null}
        <Spacer />{heroArt()}
        {/* реплики внизу, у ног — не закрывают лицо героя */}
        {m.intro.slice(0, rv.k).map((t, i) => <Say key={i} l={{ who: h, t }} delay={i ? 150 : m.lead ? plateEnd(m.lead) : 400} />)}
      </Shell>
    </BackCtx.Provider>
  );
  /* ситуация: сверху рассказчик на тёмной плашке, вопрос героя — внизу, у кнопки */
  if (f.step === 'sit') return (
    <Shell house={h} bg={f.id} leave={leave} kick={`${kickBase} · ситуация`} foot={<Button title="Помочь" onPress={next} />}>
      <Plate t={m.sit} />
      <Spacer />{heroArt(0.9)}
      <Say l={{ who: h, t: m.ask }} delay={plateEnd(m.sit)} />
    </Shell>
  );
  if (f.step === 'ask') {
    const sel = r.picks[h];
    return (
      <Shell house={h} bg={f.id} leave={leave} kick={`${kickBase} · выбор`} foot={<Button title="Далее" disabled={!sel} onPress={next} />}>
        <ScrollView style={{ flex: 1, marginHorizontal: COMPACT ? -12 : -14 }} contentContainerStyle={{ flexGrow: 1, gap: TINY ? 6 : COMPACT ? 8 : 10, paddingBottom: 6, paddingHorizontal: 2 }} showsVerticalScrollIndicator={false}>
          <Floaty delay={60} style={{ paddingHorizontal: COMPACT ? 10 : 12 }}><Txt style={{ fontFamily: F.serif, fontSize: TINY ? 28 : COMPACT ? 32 : 38, lineHeight: TINY ? 32 : COMPACT ? 37 : 43, color: C.cream, marginBottom: COMPACT ? 2 : 6, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 12 }}>{m.q}</Txt></Floaty>
          {askSkills(h).map((k, i) => <AskOption key={k.id} i={i} h={h} title={k.deed} on={sel === k.id} any={!!sel} onPress={() => roomSet((x) => { x.picks[h] = k.id; })} />)}
        </ScrollView>
      </Shell>
    );
  }
  if (f.step === 'skill') return <SkillGot id={f.id} h={h} n={n} next={next} leave={leave} />;
  /* переход */
  const nh = ORDER[n];
  return (
    <Shell house={h} bg={f.id} leave={leave} kick={`${kickBase} · переход`} onTap={next}>
      <Say l={{ who: h, t: m.go! }} />
      <Spacer />{heroArt(0.75)}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.35)' }}>
        <Lighthouse lit={ORDER.slice(0, n).map((x) => SKILLS[r.picks[x]!]?.house).filter(Boolean) as HouseId[]} w={22} />
        <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 20, color: HC[SKILLS[r.picks[h]!]?.house || h] }}>{n} из 7</Txt>
        <Meta>дальше — {HERO_NAME[nh]} →</Meta>
      </View>
    </Shell>
  );
}

/** Плитка выбора (вещь из коробки, обращение): стеклянная карточка, рисунок сверху, подпись снизу с запасом до рамки.
 *  Выбор: тёплая вспышка, плитка «подпрыгивает», рисунок подскакивает, в углу галочка; остальные приглушаются цветом
 *  (без прозрачности слоя с текстом). */
function PickTile({ i, w, h, delay, title, sub, icon, on, any, onPress }: {
  i: number; w: number; h: number; delay: number; title: string; sub?: string; icon: React.ReactNode; on: boolean; any: boolean; onPress: () => void;
}) {
  const jump = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(on ? 1 : 0)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    Animated.timing(glow, { toValue: on ? 1 : 0, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
    if (!on) return;
    jump.setValue(0);
    Animated.sequence([
      Animated.timing(jump, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: nat }),
      Animated.timing(jump, { toValue: 0, duration: 560, easing: Easing.inOut(Easing.cubic), useNativeDriver: nat }),
    ]).start();
    if (nat && hapticsOn()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [on]);
  const dim = any && !on;
  const ic = TINY ? 46 : 56;
  return (
    <Soft delay={delay}>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={title} onPress={onPress} style={{ outlineStyle: 'none' } as never}>
        <Animated.View style={[{ width: w, height: h, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: TINY ? 6 : 8, paddingHorizontal: 10, paddingVertical: 10,
          backgroundColor: glow.interpolate({ inputRange: [0, 1], outputRange: ['rgba(14,12,10,0.8)', 'rgba(60,40,26,0.94)'] }), borderWidth: 1.5,
          borderColor: glow.interpolate({ inputRange: [0, 1], outputRange: ['rgba(214,180,112,0.4)', C.peach] }),
          boxShadow: on ? '0px 0px 22px rgba(244,180,138,0.45)' : '0px 8px 22px rgba(0,0,0,0.45)' }]}>
          {/* тёплое свечение — отдельный слой без текста, плавно */}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 22, backgroundColor: C.peach, opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.14] }) }} />
          {/* рисунок подскакивает (в слое нет текста, кроме знака-символа) */}
          <Animated.View style={{ width: ic, height: ic, borderRadius: ic / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'rgba(244,180,138,0.2)' : 'rgba(246,234,214,0.06)', borderWidth: 1, borderColor: on ? 'rgba(244,180,138,0.6)' : 'rgba(214,180,112,0.2)',
            transform: [{ translateY: jump.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }, { rotate: jump.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-5deg'] }) }] }}>
            {icon}
          </Animated.View>
          <View style={{ alignItems: 'center' }}>
            <Txt numberOfLines={1} style={{ fontFamily: F.sansSemi, fontSize: COMPACT ? 15 : 16, lineHeight: 20, color: dim ? '#9a9080' : C.cream, textAlign: 'center' }}>{title}</Txt>
            {sub ? <Txt numberOfLines={1} style={{ fontFamily: F.sans, fontSize: 12, lineHeight: 16, color: dim ? '#7d7466' : '#c9b48a', textAlign: 'center' }}>{sub}</Txt> : null}
          </View>
          {on ? <View style={{ position: 'absolute', right: 8, top: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 14, color: C.night }}>✓</Txt></View> : null}
        </Animated.View>
      </Pressable>
    </Soft>
  );
}

const ROMAN7 = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** Вариант ответа на встрече: тёмное стекло с золотой нитью и римской цифрой, растягивается по высоте экрана.
 *  Выбор: карточка вспыхивает цветом дома, коротко «прыгает», цифра превращается в галочку, остальные приглушаются.
 *  Трансформация только на время вспышки (правило Safari про слои с текстом), приглушение — цветом, не прозрачностью. */
function AskOption({ i, h, title, on, any, onPress }: { i: number; h: HouseId; title: string; on: boolean; any: boolean; onPress: () => void }) {
  const t = HOUSE_THEME[h];
  const glow = useRef(new Animated.Value(on ? 1 : 0)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    Animated.timing(glow, { toValue: on ? 1 : 0, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
    if (!on) return;
    if (nat && hapticsOn()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [on]);
  const dim = any && !on;
  return (
    <Floaty delay={140 + i * 70} style={{ flexGrow: 1, flexBasis: 0, minHeight: TINY ? 52 : 60, maxHeight: 120 }}>
      {/* outline: убираем оранжевую рамку фокуса браузера вокруг выбранного ответа */}
      <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={title} onPress={onPress} style={{ flex: 1, outlineStyle: 'none' } as never}>
        <Animated.View style={[{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 18,
          backgroundColor: glow.interpolate({ inputRange: [0, 1], outputRange: ['rgba(18,15,12,0.84)', t.s3] }), borderWidth: 1.5,
          borderColor: glow.interpolate({ inputRange: [0, 1], outputRange: ['rgba(214,180,112,0.5)', t.accent] }),
          boxShadow: on ? `0px 0px 16px ${t.accent}66` : '0px 6px 18px rgba(0,0,0,0.35)' }]}>
          {/* вспышка в цвете дома: отдельный слой без текста */}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 18, backgroundColor: t.accent, opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.16] }) }} />
          <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? t.accent : 'rgba(214,180,112,0.55)', backgroundColor: on ? t.accent : 'transparent' }}>
            {on ? <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 19, color: t.onAccent }}>✓</Txt>
              : <Txt style={{ fontFamily: F.serif, fontSize: 15, lineHeight: 18, color: dim ? '#8a7a5c' : '#d6b470' }}>{ROMAN7[i]}</Txt>}
          </View>
          <Txt style={{ flex: 1, fontFamily: F.sansSemi, fontSize: TINY ? 16 : COMPACT ? 17.5 : 19, lineHeight: TINY ? 20 : COMPACT ? 22 : 24, color: dim ? '#b4a890' : '#fbf1e0' }}>{title}</Txt>
        </Animated.View>
      </Pressable>
    </Floaty>
  );
}

/** Пятна тумана за картой навыка: размер (в ширинах карты), прозрачность, путь по кругу (x, y) и «дыхание» (scale) за один оборот */
const FOG = [
  { s: 2.2, o: 0.7, x: [-0.35, 0, 0.3, 0, -0.35], y: [-0.3, -0.45, -0.1, 0.1, -0.3], k: [1, 1.12, 0.94, 1.08, 1] },
  { s: 1.9, o: 0.65, x: [0.35, 0.1, -0.3, -0.05, 0.35], y: [0.4, 0.55, 0.3, 0.1, 0.4], k: [1.05, 0.92, 1.1, 0.96, 1.05] },
  { s: 1.6, o: 0.6, x: [0, 0.4, 0.1, -0.4, 0], y: [0.05, -0.15, 0.35, 0.15, 0.05], k: [0.95, 1.08, 1, 1.12, 0.95] },
  { s: 1.25, o: 0.35, x: [0.1, -0.15, -0.05, 0.2, 0.1], y: [-0.05, 0.1, -0.2, 0, -0.05], k: [1, 1.15, 1, 0.9, 1] },
];
/** Новый навык: вспышка, большая карта, заметная кнопка «перевернуть» и одна строка про стекло маяка */
function SkillGot({ id, h, n, next, leave }: { id: string; h: HouseId; n: number; next: () => void; leave: () => void }) {
  const r = useStore().rooms.ktoya!;
  const k = SKILLS[r.picks[h]!];
  const { width, height } = useWindowDimensions();
  const cw = Math.round(Math.min(Math.min(width, 440) * 0.84, (height - (TINY ? 250 : 300)) / 1.45, 340));
  const [side, setSide] = useState<'light' | 'shadow'>('light');
  const burst = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const flip = useRef(new Animated.Value(1)).current;
  const drop = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  /* карта влетает сверху, кувыркаясь (видно то лицо, то тень), и ложится светлой стороной */
  const [landing, setLanding] = useState(true);
  const [flipping, setFlipping] = useState(false);
  /* хоть раз перевернул — кнопка «Дальше» оживает */
  const [seen, setSeen] = useState(false);
  /* блик: на миг сквозь карту просвечивает тёмная сторона */
  const [glint, setGlint] = useState(false);
  useEffect(() => {
    let off = false;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: nat }));
    const b = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 1300, useNativeDriver: nat }), Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: nat })]));
    a.start(); b.start();
    /* карта опускается сверху, как лист: качается из стороны в сторону и дважды медленно показывает тень */
    Animated.timing(drop, { toValue: 1, duration: 3400, easing: Easing.bezier(0.33, 0.1, 0.35, 1), useNativeDriver: nat }).start(() => {
      if (off) return;
      setLanding(false);
      Animated.timing(burst, { toValue: 1, duration: 1600, easing: Easing.out(Easing.cubic), useNativeDriver: nat }).start();
      if (nat && hapticsOn()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    });
    let left = 2;
    const half = (cb: () => void) => Animated.timing(flip, { toValue: 0, duration: 420, easing: Easing.in(Easing.sin), useNativeDriver: nat }).start(cb);
    const open = (cb: () => void) => Animated.timing(flip, { toValue: 1, duration: 420, easing: Easing.out(Easing.sin), useNativeDriver: nat }).start(cb);
    const tumble = () => {
      if (off || !left) return;
      left -= 1;
      half(() => { if (off) return; setSide((x) => (x === 'light' ? 'shadow' : 'light')); open(() => setTimeout(tumble, 380)); });
    };
    setTimeout(tumble, 300);
    return () => { off = true; a.stop(); b.stop(); };
  }, []);
  /* карта медленно «переливается»: за ~1,5 с проступает рисунок тёмной стороны, держится ~2 с и так же медленно уходит; пауза 2,5 с */
  useEffect(() => {
    if (landing || flipping || side !== 'light') return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        setGlint(true); shine.setValue(0);
        Animated.timing(shine, { toValue: 1, duration: 8500, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }).start(() => { setGlint(false); loop(); });
      }, 3500);
    };
    loop();
    return () => clearTimeout(t);
  }, [landing, flipping, side]);
  if (!k) { next(); return null; }
  const kt = HOUSE_THEME[k.house];
  /* переворот по тапу: карта сжимается в ребро, меняет сторону и раскрывается (трансформация только на время переворота) */
  const turn = () => {
    if (flipping || landing) return;
    setFlipping(true); setGlint(false);
    Animated.timing(flip, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: nat }).start(() => {
      setSide((x) => (x === 'light' ? 'shadow' : 'light'));
      Animated.timing(flip, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: nat }).start(() => { setFlipping(false); setSeen(true); });
    });
  };
  const R = cw * 2.3;
  const moving = landing || flipping;
  return (
    <Shell house={h} leave={leave} kick={`встреча ${n} из 7 · новый навык`} foot={<Button title="Дальше" disabled={!seen} onPress={next} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {/* туман цвета дома: несколько мягких пятен медленно блуждают и дышат вокруг карты (слои без текста) */}
        {FOG.map((g, q) => {
          const S = cw * g.s;
          const loop = (a: number[]) => spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: a.map((v) => v * cw * 1.7) });
          return (
            <Animated.View key={q} pointerEvents="none" style={{ position: 'absolute', width: S, height: S,
              opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0, g.o] }),
              transform: [{ translateX: loop(g.x) }, { translateY: loop(g.y) }, { scale: spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: g.k }) }] }}>
              <Svg width={S} height={S}><Defs><RadialGradient id={'fog' + q} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={q === 3 ? '#ffe6b0' : kt.accent} stopOpacity={0.75} /><Stop offset="0.45" stopColor={q === 3 ? '#ffd98a' : kt.accent} stopOpacity={0.32} /><Stop offset="1" stopColor={kt.accent} stopOpacity={0} />
              </RadialGradient></Defs><Rect width={S} height={S} fill={`url(#fog${q})`} /></Svg>
            </Animated.View>
          );
        })}
        {landing ? null : <View style={{ position: 'absolute', width: cw * 1.8, height: cw * 1.8 }}><Embers w={cw * 1.8} h={cw * 1.8} color="#ffd98a" n={8} /></View>}
        <Pressable accessibilityRole="button" accessibilityLabel="Перевернуть карту" onPress={turn} style={{ outlineStyle: 'none' } as never}>
          {/* трансформации только пока карта летит или переворачивается — потом обычный слой (правило Safari) */}
          <Animated.View style={moving ? { transform: [
            { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-height * 0.8, 0] }) },
            { translateX: drop.interpolate({ inputRange: [0, 0.22, 0.45, 0.68, 0.86, 1], outputRange: [-cw * 0.22, cw * 0.2, -cw * 0.14, cw * 0.08, -cw * 0.03, 0] }) },
            { rotate: drop.interpolate({ inputRange: [0, 0.22, 0.45, 0.68, 0.86, 1], outputRange: ['-16deg', '13deg', '-9deg', '5deg', '-2deg', '0deg'] }) },
            { scaleX: flip },
          ] } : undefined}>
            <SkillCard s={k} w={cw} side={side} light={k.light} shadow={k.shadow} num={k.num} glow={side === 'light'} desc={!landing} />
            {/* переливание: тёмная сторона плавно проступает сквозь светлую и уходит, поверх идёт мягкая полоса света.
                Слои монтируются только на время переливания, поэтому прозрачность не остаётся на тексте. */}
            {glint ? (
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: cw, height: cw * 1.45 * 0.47, overflow: 'hidden', borderTopLeftRadius: cw / 12, borderTopRightRadius: cw / 12, opacity: shine.interpolate({ inputRange: [0, 0.3, 0.65, 1], outputRange: [0, 0.9, 0.9, 0] }) }}>
                {/* только рисунок тёмной стороны: текст карты не двоится */}
                <SkillCard s={k} w={cw} side="shadow" light={k.light} shadow={k.shadow} num={k.num} />
              </Animated.View>
            ) : null}
            {glint ? (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: cw / 12, overflow: 'hidden' }}>
                <Animated.View style={{ position: 'absolute', top: -cw * 0.3, width: cw * 0.7, height: cw * 2.1, transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-cw * 0.8, cw * 1.1] }) }, { rotate: '18deg' }] }}>
                  <Svg width={cw * 0.7} height={cw * 2.1}>
                    <Defs><SvgLinear id="sheen" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor="#fff3d6" stopOpacity={0} /><Stop offset="0.5" stopColor="#fff3d6" stopOpacity={0.16} /><Stop offset="1" stopColor="#fff3d6" stopOpacity={0} />
                    </SvgLinear></Defs>
                    <Rect width={cw * 0.7} height={cw * 2.1} fill="url(#sheen)" />
                  </Svg>
                </Animated.View>
              </View>
            ) : null}
          </Animated.View>
          {/* значок «переверни»: пульсирует вместе с переливанием, исчезает после первого переворота (стрелка — SVG, не текст) */}
          {!seen && !moving ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', right: cw * 0.05, top: cw * 0.05, width: cw * 0.16, height: cw * 0.16, borderRadius: cw * 0.08, backgroundColor: 'rgba(14,11,9,0.78)', borderWidth: 1.5, borderColor: '#ffd98a', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 0px 14px rgba(255,217,138,0.7)',
              transform: [{ scale: glint ? shine.interpolate({ inputRange: [0, 0.3, 0.65, 1], outputRange: [1, 1.22, 1.22, 1] }) : 1 }] }}>
              <Svg width={cw * 0.1} height={cw * 0.1} viewBox="0 0 24 24">
                <Path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="#ffd98a" strokeWidth={2.6} strokeLinecap="round" />
                <Path d="M20.5 3.5v5h-5" fill="none" stroke="#ffd98a" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Animated.View>
          ) : null}
        </Pressable>
      </View>
      {/* маяк: какое стекло загорелось — одна строка */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, backgroundColor: 'rgba(12,10,9,0.6)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.3)' }}>
        <View style={{ width: 36, height: 60, alignItems: 'center' }}>
          {/* кастомный маяк (Nano Banana), лампа светится цветом дома нового навыка */}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 4, left: 8, width: 21, height: 21, borderRadius: 11, backgroundColor: kt.accent, opacity: pulse.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.35, 0.8, 0.35] }), boxShadow: `0px 0px 16px ${kt.accent}` }} />
          <Image source={ART.room['ktoya-lh']} style={{ width: 36, height: 60 }} resizeMode="contain" />
        </View>
        <Txt style={{ flex: 1, fontFamily: F.sansSemi, fontSize: COMPACT ? 15 : 16, lineHeight: COMPACT ? 20 : 22, color: C.cream }}>
          На маяке загорелась <Txt style={{ color: kt.label, fontFamily: F.sansBold }}>{n} из 7</Txt> ламп
        </Txt>
      </View>
    </Shell>
  );
}

/* ---------- 2/3 · 35 конец второй трети ---------- */
function End2({ next, leave }: { next: () => void; leave: () => void }) {
  const { h } = useArtSize(0.46);
  const L = [{ who: 'oracle' as const, t: 'Все 7 фонарей работают. Маяк снова работает <em>благодаря тебе</em>.' }];
  const rv = useReveal(L.length, next);
  const [ready, setReady] = useState(false);
  return (
    <BackCtx.Provider value={rv.back}>
      <Shell leave={leave} kick="после семи встреч" onTap={() => { if (ready) rv.tap(); }} foot={!ready ? <View style={{ height: 44 }} /> : rv.more ? <TapNext onPress={rv.tap} /> : <Button title="Подняться на маяк" onPress={next} />}>
        <View style={{ alignItems: 'center', height: h, justifyContent: 'center' }}>{/* обработчик тапа у Shell постоянный: если он появляется позже, разметка перестраивается и маяк собирается заново */}<LitTower h={h} assemble onDone={() => setReady(true)} /></View>
        {ready ? L.slice(0, rv.k).map((l, i) => <Say key={i} l={l} delay={i ? 150 : 300} />) : null}
      </Shell>
    </BackCtx.Provider>
  );
}
/** Кастомный маяк (Nano Banana): вокруг лампы медленно кружат семь огней цветов домов (слои без текста) */
function LitTower({ h, assemble, onDone }: { h: number; assemble?: boolean; onDone?: () => void }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  /* сборка: семь огней по одному влетают с краёв экрана и встают вокруг лампы; кружить начинают после седьмого */
  const fly = useRef(ORDER.map(() => new Animated.Value(assemble ? 0 : 1))).current;
  const { width: W } = useWindowDimensions();
  useEffect(() => {
    let off = false;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: nat }));
    const b = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }), Animated.timing(pulse, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: nat })]));
    b.start();
    if (!assemble) { a.start(); onDone?.(); }
    else Animated.stagger(480, fly.map((v) => Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: nat }))).start(() => {
      if (off) return;
      if (nat && hapticsOn()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      a.start(); setTimeout(() => { if (!off) onDone?.(); }, 700);
    });
    return () => { off = true; a.stop(); b.stop(); };
  }, []);
  const w = h * (58 / 96), cx = w * (30 / 58), cy = h * (23 / 96), rr = h * 0.13, d = h * 0.045;
  return (
    <View style={{ width: w, height: h }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - h * 0.2, top: cy - h * 0.2, width: h * 0.4, height: h * 0.4, borderRadius: h * 0.2, backgroundColor: '#ffe2a0', opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.55] }), boxShadow: `0px 0px ${Math.round(h * 0.15)}px #ffd98a` }} />
      <Image source={ART.room['ktoya-lh']} style={{ width: w, height: h }} resizeMode="contain" />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - rr, top: cy - rr, width: rr * 2, height: rr * 2, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        {ORDER.map((x, q) => {
          const a = (q / 7) * Math.PI * 2, far = Math.max(W, h) * 0.9;
          /* у каждого огня свой край: летит издалека по направлению своего места на кольце */
          return <Animated.View key={x} style={{ position: 'absolute', left: rr + Math.cos(a) * rr - d / 2, top: rr + Math.sin(a) * rr - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: HC[x], boxShadow: `0px 0px ${Math.round(d * 1.4)}px ${HC[x]}`,
            opacity: fly[q].interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }),
            transform: [{ translateX: fly[q].interpolate({ inputRange: [0, 1], outputRange: [Math.cos(a) * far, 0] }) }, { translateY: fly[q].interpolate({ inputRange: [0, 1], outputRange: [Math.sin(a) * far, 0] }) }, { scale: fly[q].interpolate({ inputRange: [0, 0.85, 1], outputRange: [2.2, 1.4, 1] }) }] }} />;
        })}
      </Animated.View>
    </View>
  );
}

/* ---------- 3/3 · 01 выбор трёх ---------- */
function Final3({ next, leave, res }: { next: () => void; leave: () => void; res: RoomResult | null }) {
  const r = useStore().rooms.ktoya!;
  const mine = ORDER.map((x) => SKILLS[r.picks[x]!]).filter(Boolean);
  const { width, height } = useWindowDimensions();
  /* карты на почти весь экран: 3 в ряд (3+3+1) или 4 в ряд (4+3) — что даёт карту крупнее при этой высоте */
  const W = Math.min(width, 440) - (COMPACT ? 40 : 48), Hav = height - (TINY ? 250 : 280);
  const cw3 = Math.min((W - 2 * 10) / 3, (Hav - 2 * 10) / 3 / 1.45), cw4 = Math.min((W - 3 * 10) / 4, (Hav - 10) / 2 / 1.45);
  const cw = Math.floor(Math.max(cw3, cw4));
  const toggle = (id: string) => roomSet((x) => {
    if (x.top3.includes(id)) x.top3 = x.top3.filter((y) => y !== id);
    else if (x.top3.length < 3) x.top3 = [...x.top3, id];
    else toast('Уже выбрано три — сними одну карту');
  });
  const chosen = r.top3.map((id) => SKILLS[id]);
  const byHouse = ORDER.map((h) => [h, chosen.filter((k) => k.house === h)] as const).filter(([, ks]) => ks.length);
  return (
    <Shell leave={leave} kick="финал · выбор трёх" foot={<Button title="Готово" disabled={r.top3.length !== 3} onPress={next} />}>
      <StoryBar i={wrapIdx('final3', 0, res)} n={wrapLen(res)} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
        <Txt style={[T.question, { flex: 1 }]}>Выбери <Txt style={{ color: C.peach }}>3 навыка</Txt>, которые лучше всего про тебя</Txt>
        <View style={{ alignItems: 'center', paddingBottom: 4 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: r.top3.length === 3 ? C.peach : C.cream }}>{r.top3.length}</Txt>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, lineHeight: 14, color: C.text2 }}>из 3</Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
        {mine.map((k) => {
          const on = r.top3.includes(k.id);
          return (
            <Pressable key={k.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={k.name} onPress={() => toggle(k.id)}
              style={{ transform: [{ translateY: on ? -6 : 0 }], opacity: r.top3.length === 3 && !on ? 0.55 : 1 }}>
              <SkillCard s={k} w={cw} light={k.light} num={k.num} glow={on} />
              {on ? <View style={{ position: 'absolute', right: -5, top: -5, width: 24, height: 24, borderRadius: 12, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 14, color: C.night }}>✓</Txt></View> : null}
            </Pressable>
          );
        })}
      </View>
      {byHouse.length ? (
        <Txt style={[T.caption, { textAlign: 'center', color: C.text2 }]}>
          {byHouse.map(([h, ks], i) => (
            <Txt key={h}>{i ? ', ' : ''}{ks.map((k, j) => <Txt key={k.id} style={{ color: HOUSE_THEME[h].label, fontFamily: F.sansBold }}>{j ? ' и ' : ''}{k.name}</Txt>)} — фракция {HERO_GEN[h]}</Txt>
          ))}
        </Txt>
      ) : null}
    </Shell>
  );
}

/* ---------- 3/3 · 02 ключ Обители → тизер итогов ---------- */
/** Замок на двери маяка (Nano Banana): где на картинке скважина — доли ширины/высоты исходника 720×1290 */
const LOCK = { ar: 720 / 1290, hx: 0.5, hy: 0.47 };
/** 3D-анимация (Blender, scripts/blender/key-door.py): дверь — тот же арт, ключ — модель.
 *  Ожидание: петля key3d-i01…i24; по тапу: key3d-a01…a96 — ключ входит, поворачивается, дверь открывается в свет. 24 к/с. */
const FPS = 24;
const IDLE_N = 24, ACT_N = 96, F_IN = 29, F_TURN = 50;
const pad2 = (n: number) => String(n).padStart(2, '0');
const k3 = (kind: 'i' | 'a', n: number) => ART.room['ktoya-key3d-' + kind + pad2(n)];
function Flash({ next, leave, res }: { next: () => void; leave: () => void; res: RoomResult | null }) {
  const r = useStore().rooms.ktoya!;
  const [on, setOn] = useState(!r.key);
  const [busy, setBusy] = useState(false);
  const [fr, setFr] = useState<{ k: 'i' | 'a'; n: number }>({ k: 'i', n: 1 });
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [back, setBack] = useState<ImageSourcePropType | null>(null);
  const fl = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const has3d = !!k3('a', 1);
  useEffect(() => {
    const b = Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }), Animated.timing(bob, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: nat })]));
    b.start(); return () => b.stop();
  }, []);
  /* ожидание: ключ парит у скважины (петля) */
  useEffect(() => {
    if (busy || on || !has3d) return;
    const t = setInterval(() => setFr((f) => ({ k: 'i', n: f.k === 'i' ? (f.n % IDLE_N) + 1 : 1 })), 1000 / FPS);
    return () => clearInterval(t);
  }, [busy, on]);
  const done = () => {
    Animated.timing(fl, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: nat }).start(() => { spendRoomKey(); setOn(true); });
  };
  /* тап: ключ входит в скважину → поворот, щелчок → дверь открывается в свет → итоги */
  const turn = () => {
    if (busy || on) return;
    setBusy(true);
    if (!has3d) { done(); return; }
    const t0 = Date.now();
    let last = 0;
    const tick = () => {
      const n = Math.min(ACT_N, 1 + Math.floor(((Date.now() - t0) / 1000) * FPS));
      if (n !== last) {
        if (nat && hapticsOn() && last < F_IN && n >= F_IN) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        if (nat && hapticsOn() && last < F_TURN && n >= F_TURN) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        last = n; setFr({ k: 'a', n });
      }
      if (n >= ACT_N) { done(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (on) return <WrapTeaser next={next} leave={leave} res={res} />;
  /* кадры лежат cover, как исходный арт: считаем, где на экране скважина */
  let scene: React.ReactNode = null;
  if (box) {
    const s = Math.max(box.w / LOCK.ar, box.h), iw = s * LOCK.ar, ih = s;
    const ox = (box.w - iw) / 2, oy = (box.h - ih) / 2;
    const hx = ox + LOCK.hx * iw, hy = oy + LOCK.hy * ih;
    const g = iw * 0.5;
    const src = (has3d ? k3(fr.k, fr.n) : null) || ART.room['ktoya-3-02-lock'];
    /* следующие кадры уже смонтированы невидимыми — чтобы декодировались заранее и не мигали */
    const pre = has3d ? [1, 2, 3, 4, 5, 6].map((d) => fr.k === 'a' ? (fr.n + d <= ACT_N ? k3('a', fr.n + d) : null) : busy ? k3('a', d) : k3('i', ((fr.n + d - 1) % IDLE_N) + 1)) : [];
    scene = (
      <>
        {pre.map((p, i) => p ? <Image key={'p' + i} source={p} style={{ position: 'absolute', left: ox, top: oy, width: iw, height: ih, opacity: 0 }} resizeMode="cover" /> : null)}
        {!busy ? [1, 2, 3].map((d) => <Image key={'a' + d} source={k3('a', d)} style={{ position: 'absolute', left: ox, top: oy, width: iw, height: ih, opacity: 0 }} resizeMode="cover" />) : null}
        {/* под текущим кадром — последний показанный: если новый ещё не готов, видно его, а не пустоту (без мелькания) */}
        {back ? <Image source={back} style={{ position: 'absolute', left: ox, top: oy, width: iw, height: ih }} resizeMode="cover" fadeDuration={0} /> : null}
        <Image source={src} onLoad={() => setBack(src)} style={{ position: 'absolute', left: ox, top: oy, width: iw, height: ih }} resizeMode="cover" fadeDuration={0} />
        {/* скважина зовёт: тёплое свечение пульсирует, пока ключ не тронут (слой без текста) */}
        {!busy ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: hx - g / 2, top: hy - g / 2, width: g, height: g, opacity: bob.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] }) }}>
            <Svg width={g} height={g}><Defs><RadialGradient id="kh" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#ffd98a" stopOpacity={0.5} /><Stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></RadialGradient></Defs><Rect width={g} height={g} fill="url(#kh)" /></Svg>
          </Animated.View>
        ) : null}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#fff3d6', opacity: fl }} />
      </>
    );
  }
  return (
    <Shell leave={leave} kick="финал · ключ Обители" foot={<Button title="Повернуть ключ" disabled={busy} icon={<KeyIcon size={18} color={C.night} />} onPress={turn} />}>
      <Txt style={[T.question, { textAlign: 'center' }]}>Вставь ключ в замок маяка</Txt>
      <Pressable accessibilityRole="button" accessibilityLabel="Вставить ключ в замок" onPress={turn} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        style={{ flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#0b0a12', borderWidth: 1, borderColor: 'rgba(214,180,112,0.35)', outlineStyle: 'none' } as never}>
        {scene}
      </Pressable>
    </Shell>
  );
}

/** Полоска «как у сторис» через весь врап: тизер — первый отрезок, дальше по экрану на отрезок.
 *  Пройденные — светлые, текущий заполняется на входе (слой без текста), будущие — тусклые. */
export function StoryBar({ i, n }: { i: number; n: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 4, flexShrink: 0, height: 3 }}>
      {Array.from({ length: n }, (_, q) => (
        <View key={q} style={{ flex: 1, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: q < i ? '#f3dfb0' : 'rgba(246,234,214,0.22)' }}>
          {q === i ? <Animated.View style={{ height: 3, backgroundColor: '#f3dfb0', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /> : null}
        </View>
      ))}
    </View>
  );
}
/** сколько отрезков у врапа: тизер + экраны «на кого похож» (по герою) + остальные 7 */
const wrapLen = (res: RoomResult | null) => 1 + (res?.like.length || 1) + 1 + 7;
/** место экрана в полоске: тизер · похожие герои · выбор трёх · остальные экраны итогов */
const wrapIdx = (w: W | 'final3', sub: number, res: RoomResult | null) => {
  const L = res?.like.length || 1;
  return w === 'like' ? 1 + sub : w === 'final3' ? 1 + L : L + 1 + WRAP_ORDER.indexOf(w);
};

/** Тизер итогов: что покажут следующие экраны-«сторис» (похожие герои, суперсила, двойное имя), без спойлеров */
function WrapTeaser({ next, leave, res }: { next: () => void; leave: () => void; res: RoomResult | null }) {
  const g = get().p.g;
  const dawn = useRef(new Animated.Value(1)).current;
  const [lit, setLit] = useState(true);
  useEffect(() => { Animated.timing(dawn, { toValue: 0, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: nat }).start(() => setLit(false)); }, []);
  const ROWS: { t: string; s: string; pic: React.ReactNode }[] = [
    { t: tx('На кого из героев ты {похож|похожа}', g), s: 'трое из семи — ближе всех к тебе', pic: (
      <View style={{ flexDirection: 'row' }}>{(['ever', 'zen', 'fenix'] as HouseId[]).map((x, i) => <Image key={x} source={ART.full[x]} style={{ width: 30, height: 62, marginHorizontal: -5, tintColor: ['#8f7bd0', '#e7b0c8', '#e98b52'][i] }} resizeMode="contain" />)}</View>
    ) },
    { t: 'Твоя суперсила', s: 'из трёх навыков, которые ты выберешь', pic: (
      <View style={{ width: 44, height: 62, borderRadius: 7, borderWidth: 1.5, borderColor: '#d6b470', backgroundColor: '#2a2013', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 0px 14px rgba(255,217,138,0.45)' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: '#f3dfb0' }}>?</Txt>
      </View>
    ) },
    { t: 'Твоё двойное имя', s: 'его не будет больше ни у кого', pic: (
      <View style={{ paddingHorizontal: 8, height: 34, borderRadius: 8, borderWidth: 1.5, borderColor: '#ffa978', backgroundColor: 'rgba(40,24,16,0.9)', justifyContent: 'center', boxShadow: '0px 0px 14px rgba(255,169,120,0.45)' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 15, lineHeight: 18, color: '#ffd8bf', letterSpacing: 1 }}>•••• •••</Txt>
      </View>
    ) },
  ];
  return (
    <Shell leave={leave} kick="финал · маяк открыл ответы" bg="3-02t" fx={<Glow2 top="76%" size={360} color="#ffd98a" sparks={10} rise />} foot={<Button title="Смотреть итоги" onPress={next} />}>
      {/* полоска как у сторис: итоги листаются экранами */}
      <StoryBar i={0} n={wrapLen(res)} />
      <Soft delay={500}>
        <Txt style={[T.display, { textAlign: 'center' }]}>Твои итоги готовы</Txt>
        <Txt style={[T.body, { color: C.text2, textAlign: 'center', marginTop: 6 }]}>Маяк собрал всё, что ты делал{g === 'f' ? 'а' : g === 'n' ? '(а)' : ''} на острове. {wrapLen(res) - 1} коротких экранов о тебе.</Txt>
      </Soft>
      <View style={{ gap: 12 }}>
        {ROWS.map((x, i) => {
          /* у каждой плашки свой цвет: фиолетовый · золотой · персиковый */
          const ac = ['#b39cff', '#ffd98a', '#ffa978'][i];
          return (
          <Soft key={i} delay={900 + i * 350}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 88, paddingVertical: 10, paddingLeft: 8, paddingRight: 12, borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(14,10,8,0.78)', borderWidth: 1, borderColor: ac + '8c', boxShadow: `0px 8px 22px rgba(0,0,0,0.5), 0px 0px 18px ${ac}2e` }}>
              {/* мягкий градиент цвета плашки слева направо и блик сверху (слой без текста) */}
              <Svg pointerEvents="none" width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
                <Defs>
                  <SvgLinear id={'tz' + i} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={ac} stopOpacity={0.26} /><Stop offset="0.45" stopColor={ac} stopOpacity={0.07} /><Stop offset="1" stopColor={ac} stopOpacity={0} /></SvgLinear>
                  <SvgLinear id={'tzh' + i} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff3d6" stopOpacity={0.09} /><Stop offset="0.5" stopColor="#fff3d6" stopOpacity={0} /></SvgLinear>
                </Defs>
                <Rect width="100%" height="100%" fill={`url(#tz${i})`} />
                <Rect width="100%" height="100%" fill={`url(#tzh${i})`} />
              </Svg>
              {/* медальон со свечением под картинкой */}
              <View style={{ width: 74, height: 72, alignItems: 'center', justifyContent: 'center' }}>
                <Svg pointerEvents="none" width={74} height={72} style={{ position: 'absolute' }}>
                  <Defs><RadialGradient id={'tzr' + i} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={ac} stopOpacity={0.42} /><Stop offset="0.6" stopColor={ac} stopOpacity={0.1} /><Stop offset="1" stopColor={ac} stopOpacity={0} /></RadialGradient></Defs>
                  <Rect width={74} height={72} fill={`url(#tzr${i})`} />
                </Svg>
                {x.pic}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Txt style={{ fontFamily: F.sansSemi, fontSize: COMPACT ? 17 : 18, lineHeight: COMPACT ? 21 : 23, color: C.cream }}>{x.t}</Txt>
                <Txt style={{ fontFamily: F.sans, fontSize: 13, lineHeight: 17, color: ac + 'd9' }}>{x.s}</Txt>
              </View>
              {/* номер в кружке */}
              <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: ac + 'aa', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.35)' }}>
                <Txt style={{ fontFamily: F.serif, fontSize: 13, lineHeight: 16, color: ac }}>{ROMAN7[i]}</Txt>
              </View>
            </View>
          </Soft>
          );
        })}
      </View>
      <Soft delay={2100}><Meta style={{ textAlign: 'center', color: C.cream, textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 }}>В конце — карточка, которую можно сохранить или отправить другу</Meta></Soft>
      <Spacer />
      {/* свет от ключа медленно рассеивается (слой без текста, только на время перехода) */}
      {lit ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -40, right: -40, top: -200, bottom: -200, backgroundColor: '#fff3d6', opacity: dawn }} /> : null}
    </Shell>
  );
}

/* ---------- пасхалка ---------- */
function Egg({ e, next, leave }: { e: 'beam' | 'card'; next: () => void; leave: () => void }) {
  const r = useStore().rooms.ktoya!;
  const lit = ORDER.map((x) => SKILLS[r.picks[x]!]?.house).filter(Boolean) as HouseId[];
  const { h } = useArtSize(0.5);
  if (e === 'beam') return (
    <Shell leave={leave} kick="пасхалка" onTap={next}>
      <View style={{ alignItems: 'center', height: h, justifyContent: 'center' }}><Lighthouse lit={lit} lamp="rainbow" w={h * 0.6} /></View>
      <Plate t="Маяк узнал всех семерых." />
    </Shell>
  );
  return (
    <Shell leave={leave} kick="пасхалка · редкое имя" onTap={next}>
      <Spacer />
      <View style={{ alignSelf: 'center', width: 220, height: 310, borderRadius: 18, borderWidth: 3, borderColor: '#d6b470', backgroundColor: '#100d0b', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0px 0px 40px rgba(255,220,140,0.35)' }}>
        <View style={{ position: 'absolute', left: 6, right: 6, top: 6, bottom: 6, borderRadius: 14, borderWidth: 2, borderColor: HC.virgilia, opacity: 0.6 }} />
        <Lighthouse lit={ORDER} lamp="on" w={60} />
        <Kicker color={C.peach}>редкое имя</Kicker>
        <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: '#f3dfb0', textAlign: 'center' }}>Хранитель Маяка</Txt>
        <Meta>≈ 1 из 160</Meta>
      </View>
      <Meta style={{ textAlign: 'center' }}>Все семь твоих навыков — из разных фракций.</Meta>
      <Spacer />
    </Shell>
  );
}

/* ---------- 3/3 · врап-сторис ---------- */
const SW = 342, SH = 608;
type W = Extract<Frame, { t: 'wrap' }>['w'];
/** «Ты на N% …» — тип человека по дому героя (формы по полу игрока) */
const ARCH: Record<HouseId, string> = {
  zen: 'Эмпат', ever: 'Визионер', prisma: 'Стратег', tech: 'Архитектор',
  virgilia: 'Сказатель', fenix: 'Душа компании', toxic: 'Правдоруб',
};
/** слово архетипа в одну строку на ширине кадра (294): короткие — 54, длинные мельче */
const archFs = (t: string) => Math.min(54, Math.floor(294 / (t.length * 0.56)));
const WRAP_ORDER: W[] = ['like', 'acts', 'gold', 'why', 'name', 'meaning', 'card', 'gift'];

/** Кадр сторис-открытки (то, что уходит в Instagram). Реплика Оракула сюда не входит. */
function Post({ w, sub, res, item }: { w: W; sub: number; res: RoomResult; item?: number }) {
  const like = res.like[sub] || res.like[0];
  const house: HouseId = w === 'like' ? like.h : res.meta.h;
  const H = HOUSE_THEME[house];
  const three = get().rooms.ktoya!.top3.map((id) => SKILLS[id]);
  const lastLike = w === 'like' && sub === res.like.length - 1;
  const hook = lastLike ? 'А на кого похож ты?' : w === 'why' ? 'А какая суперсила у тебя?' : w === 'card' ? 'А как зовут на острове тебя?' : '';
  const small = (t: string) => <Kicker color={C.cream} style={{ fontSize: 10, letterSpacing: 1.8 }}>{t}</Kicker>;
  /* «на кого похож» с полным артом героя: крупно «Ты на N% Архетип», картинка на весь кадр */
  const pic = w === 'like' ? ART.room['wrap-' + like.h] : undefined;
  if (pic) return (
    <View style={{ width: SW, height: SH, borderRadius: 26, overflow: 'hidden', backgroundColor: H.bg }}>
      <Image source={pic} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH }} resizeMode="cover" />
      <Fade w={SW} h={300} color="#050404" from="top" style={{ position: 'absolute', left: 0, top: 0 }} />
      <Fade w={SW} h={150} color="#050404" from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 10, bottom: 10, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(201,168,106,0.45)' }} />
      <View style={{ position: 'absolute', left: 24, right: 24, top: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Svg width={20} height={20}><ObitelMark cx={10} cy={10} size={20} /></Svg>{small('обитель · кто я?')}</View>
        <Kicker color={H.label} style={{ fontSize: 10, letterSpacing: 1.6 }}>на кого похож</Kicker>
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, top: 68 }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 44, color: C.cream, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 12 }}>{sub ? 'Я на' : 'Ты на'} <Txt style={{ color: H.label }}>{like.pct}%</Txt></Txt>
        <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: archFs(tx(ARCH[like.h], get().p.g)), lineHeight: 60, color: H.label, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 14 }}>{tx(ARCH[like.h], get().p.g)}</Txt>
        <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 20, color: C.cream, marginTop: 6, maxWidth: 270, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 8 }}>{LIKE[like.h]}</Txt>
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, bottom: 24, gap: 3 }}>
        {hook ? <Txt style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 22, color: C.peach, marginBottom: 6 }}>{hook} Узнай за 5 минут</Txt> : null}
      </View>
    </View>
  );
  /* фоны Nano Banana в стиле эпизода: суперсила — фонарь маяка, имя — маяк над морем, подарок — ключ у двери */
  const bg = w === 'gift' ? 'kw-gift' : w === 'name' || w === 'meaning' || w === 'card' ? 'kw-name' : 'kw-power';
  /* самое длинное слово имени целиком в строку */
  const nameFs = Math.min(54, (SW - 52) / (Math.max(...res.name.split(' ').map((x) => x.length)) * 0.56));
  const shade = { textShadowColor: 'rgba(0,0,0,0.85)', textShadowRadius: 12, textShadowOffset: { width: 0, height: 1 } };
  return (
    <View style={{ width: SW, height: SH, borderRadius: 26, overflow: 'hidden', backgroundColor: '#0b0912' }}>
      <Image source={ART.room[bg]} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH }} resizeMode="cover" />
      <Fade w={SW} h={150} color="#050404" from="top" style={{ position: 'absolute', left: 0, top: 0 }} />
      <Fade w={SW} h={w === 'why' ? 330 : 220} color="#050404" from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 10, bottom: 10, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(201,168,106,0.45)' }} />
      {/* шапка: только знак и название */}
      <View style={{ position: 'absolute', left: 24, right: 24, top: 26, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Svg width={20} height={20}><ObitelMark cx={10} cy={10} size={20} /></Svg>{small('обитель · кто я?')}
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, top: 66, bottom: 60 }}>
        {w === 'like' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 64, lineHeight: 66, color: H.label }}>{like.pct}%</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.cream }}>{sub ? 'Я на' : 'Ты на'} {like.pct}% {tx(ARCH[like.h], get().p.g)}</Txt>
        </>) : null}
        {w === 'acts' ? (<>
          <Txt style={[{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: '#f3dfb0', textAlign: 'center' }, shade]}>Моя суперсила</Txt>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 }}>{three.map((k) => <SkillCard key={k.id} s={k} w={88} light={k.light} num={k.num} />)}</View>
          <Txt style={[{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: '#f3dfb0', textAlign: 'center', marginTop: 10 }, shade]}>=</Txt>
          <GoldCard name="?" w={110} style={{ alignSelf: 'center', marginTop: 8 }} />
        </>) : null}
        {w === 'gold' ? (<>
          <Txt style={[{ fontFamily: F.serif, fontSize: 19, lineHeight: 24, color: '#f3dfb0', textAlign: 'center' }, shade]}>{three.map((k) => k.name).join(' + ')}</Txt>
          <GoldCard name={res.meta.name} w={180} style={{ alignSelf: 'center', marginTop: 70 }} />
        </>) : null}
        {w === 'why' ? (<>
          <GoldCard name={res.meta.name} w={150} style={{ alignSelf: 'center', marginTop: 30 }} />
          <Txt style={[{ position: 'absolute', left: 0, right: 0, bottom: 46, fontFamily: F.serif, fontSize: 25, lineHeight: 30, color: C.cream, textAlign: 'center' }, shade]}>{res.meta.why}</Txt>
        </>) : null}
        {w === 'name' ? <Txt style={[{ fontFamily: F.serif, fontSize: nameFs, lineHeight: nameFs * 1.08, color: '#f3dfb0', marginTop: 30 }, shade]}>{res.name}</Txt> : null}
        {w === 'meaning' ? <Txt style={[{ fontFamily: F.serif, fontSize: 32, lineHeight: 37, color: C.cream, marginTop: 30 }, shade]}>{res.meaning}</Txt> : null}
        {w === 'card' ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <View style={{ width: 280, paddingVertical: 26, paddingHorizontal: 18, borderRadius: 12, backgroundColor: 'rgba(23,18,14,0.88)', borderWidth: 1, borderColor: '#d6b470', alignItems: 'center', gap: 8, boxShadow: '0px 0px 40px rgba(255,210,130,0.35)' }}>
              <Svg width={44} height={44}><ObitelMark cx={22} cy={22} size={44} /></Svg>
              <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 24, color: C.text2 }}>Я не функция. Я —</Txt>
              <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: '#f3dfb0', textAlign: 'center' }}>{res.name}</Txt>
            </View>
          </View>
        ) : null}
        {w === 'gift' ? (
          <Txt style={[{ position: 'absolute', left: 0, right: 0, bottom: 40, fontFamily: F.serif, fontSize: 36, lineHeight: 40, color: C.cream, textAlign: 'center' }, shade]}>Дарю тебе ключ Обители</Txt>
        ) : null}
        {hook ? <Txt style={[{ position: 'absolute', left: 0, bottom: 4, fontFamily: F.serif, fontSize: 21, lineHeight: 25, color: C.peach }, shade]}>{hook}</Txt> : null}
      </View>
      {/* одна строка-ссылка */}
      <View style={{ position: 'absolute', left: 24, right: 24, bottom: 26 }}>
        <Kicker color="#b39cff" style={{ fontSize: 9.5, letterSpacing: 1.4 }}>узнать, кто я → игра «обитель»</Kicker>
      </View>
    </View>
  );
}
function GoldCard({ name, w, style }: { name: string; w: number; style?: object }) {
  /* самое длинное слово должно влезть в карту целиком */
  const longest = Math.max(...name.split(' ').map((x) => x.length));
  const fs = Math.min(w * 0.15, (w - 16) / (longest * 0.52));
  return (
    <View style={[{ width: w, height: w * 1.4, borderRadius: w * 0.08, borderWidth: 2, borderColor: '#f3d48a', backgroundColor: '#3a2a10', alignItems: 'center', justifyContent: 'center', gap: w * 0.05, boxShadow: '0px 0px 30px rgba(255,200,90,0.5)' }, style]}>
      <Kicker color="#f3d48a" style={{ fontSize: Math.max(7, w * 0.06), letterSpacing: 1.2 }}>метанавык</Kicker>
      <Svg width={w * 0.3} height={w * 0.3}><ObitelMark cx={w * 0.15} cy={w * 0.15} size={w * 0.3} /></Svg>
      <Txt style={{ fontFamily: F.serif, fontSize: fs, lineHeight: fs * 1.2, color: '#fff1c9', textAlign: 'center', paddingHorizontal: 6 }}>{name}</Txt>
    </View>
  );
}

function Wrap({ w, sub, res, next, leave }: { w: W; sub: number; res: RoomResult; next: () => void; leave: () => void }) {
  const r = useStore().rooms.ktoya!;
  const [k, setK] = useState(1);
  const [ask, setAsk] = useState(false);
  const frameRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const gift = w === 'gift';
  const giftShare = async () => { const out = await shareAny(`Дарю тебе ключ Обители — эпизод «Кто я?», сразу в бар, без регистрации. ${GIFT_URL}`); if (out === 'copied') toast('Ссылка скопирована'); };
  const foot = gift
    ? <><Button title="Подарить ключ другу" icon={<KeyIcon size={18} color={C.night} />} onPress={giftShare} /><TextBtn title="Готово" onPress={next} /></>
    : <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Button2 title="Поделиться" icon={<ShareIcon size={18} color={C.cream} />} onPress={() => setAsk(true)} /></View><View style={{ flex: 1 }}><Button title="Дальше" onPress={next} /></View></View>;
  return (
    <Shell house={w === 'like' ? (res.like[sub] || res.like[0]).h : res.meta.h} leave={leave} kick="итоги" foot={foot}>
      <StoryBar i={wrapIdx(w, sub, res)} n={wrapLen(res)} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setK(Math.min(1, width / SW, height / SH)); }}>
        <View style={{ width: SW * k, height: SH * k }}>
          <View ref={frameRef} collapsable={false} style={{ width: SW, height: SH, transformOrigin: 'left top', transform: [{ scale: k }] }}>
            <Post w={w} sub={sub} res={res} item={r.item} />
          </View>
        </View>
      </View>
      {w === 'name' ? <Say l={{ who: 'oracle', t: 'Помнишь вопрос «кто я без работы?» Вот ответ.' }} delay={600} /> : null}
      <Consent open={ask} close={() => setAsk(false)} res={res} item={r.item} />
    </Shell>
  );
}

/** 3/3 · 12 согласие: превью всей серии, у каждого экрана переключатель (по умолчанию все включены) */
function Consent({ open, close, res, item }: { open: boolean; close: () => void; res: RoomResult; item?: number }) {
  const list = useMemo(() => [...res.like.map((_, i) => ['like', i] as const), ...WRAP_ORDER.filter((x) => x !== 'like').map((x) => [x, 0] as const)], [res]);
  const [on, setOn] = useState<boolean[]>(() => list.map(() => true));
  const refs = useRef<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [shots, setShots] = useState<(File | null)[]>([]);
  const web = Platform.OS === 'web';
  const tk = 0.26;
  useEffect(() => {
    if (!open || !web) return;
    let alive = true;
    const t = setTimeout(async () => {
      const out: (File | null)[] = [];
      for (let i = 0; i < list.length; i++) { const r = await captureFrameWeb(refs.current[i], { w: SW, h: SH }, `obitel-ktoya-${i + 1}`); out.push(r?.file || null); }
      if (alive) setShots(out);
    }, 600);
    return () => { alive = false; clearTimeout(t); };
  }, [open]);
  const text = `${meme(res.name)} · Узнай, кто ты, за 5 минут: ${APP_URL}`;
  const send = () => {
    if (!web) { const i = on.findIndex(Boolean); if (i < 0) return; shareFrameNative(refs.current[i], text).then((r) => { if (r === 'fail') toast('Не получилось поделиться'); }); return; }
    const files = shots.filter((f, i) => f && on[i]) as File[];
    if (!files.length) { toast(shots.length ? 'Включи хотя бы один экран' : 'Готовим картинки — нажми ещё раз через секунду'); return; }
    if (canShareFiles(files)) { shareFilesWeb(files, text).then((r) => { if (r === 'shared') close(); }); return; }
    files.forEach((f) => downloadWeb(URL.createObjectURL(f), f.name.replace('.png', '')));
    toast('Картинки сохранены — добавь их в сторис');
    close();
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: 'rgba(5,4,4,0.94)', paddingTop: 40, paddingHorizontal: 18, paddingBottom: 24, gap: 12, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: 440, flex: 1, gap: 12 }}>
          <Txt style={[T.question, { color: C.cream }]}>Это уйдёт в сторис — ок?</Txt>
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {list.map(([w, sub], i) => (
              <View key={w + sub} style={{ alignItems: 'center', gap: 6, opacity: on[i] ? 1 : 0.4 }}>
                <View style={{ width: SW * tk, height: SH * tk, borderRadius: 8, overflow: 'hidden' }}>
                  <View ref={(x) => { refs.current[i] = x; }} collapsable={false} style={{ width: SW, height: SH, transformOrigin: 'left top', transform: [{ scale: tk }] }}>
                    <Post w={w} sub={sub} res={res} item={item} />
                  </View>
                </View>
                <Switch value={on[i]} onValueChange={(v) => setOn(on.map((x, j) => (j === i ? v : x)))} trackColor={{ true: '#3fae7a', false: '#444' }} />
              </View>
            ))}
          </ScrollView>
          <Meta style={{ textAlign: 'center' }}>Все включены — любой экран можно выключить.</Meta>
          <Button title="Поделиться" onPress={send} />
          <Button2 title="Оставить себе" onPress={close} />
        </View>
      </View>
    </Modal>
  );
}

/** Комната I на вкладке «История»: дверь светится, когда комната открыта */
export function RoomRow({ onPress }: { onPress: () => void }) {
  const r = useStore().rooms.ktoya;
  const sub = !r ? 'кто похож на тебя · суперсила · имя' : r.done ? (r.res ? `${r.res.name} · ${r.res.meta}` : 'пройдено') : 'начато — продолжить';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Эпизод 1: Кто я?" onPress={onPress}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: R.lg, backgroundColor: 'rgba(214,180,112,0.07)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.45)' }, pressed && { opacity: 0.85 }]}>
      <OpenDoor done={!!r?.done} />
      <View style={{ flex: 1, gap: 4 }}>
        <Kicker color={C.peach} style={{ fontSize: 10, letterSpacing: 1.6 }}>эпизод 1{r?.done ? ' · пройдено' : ''}</Kicker>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: C.cream }}>Кто я?</Txt>
        <Meta style={{ fontSize: 13 }}>{sub}</Meta>
        {r && !r.done ? null : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <KeyIcon size={14} /><Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: C.peach }}>{!r ? '1 ключ · подарит Оракул' : '1 ключ · ещё раз'}</Txt>
          </View>
        )}
      </View>
      <Txt style={{ fontFamily: F.sansBold, fontSize: 22, color: C.peach }}>›</Txt>
    </Pressable>
  );
}
/** Приоткрытая дверь: из щели льётся тёплый свет маяка */
function OpenDoor({ done }: { done: boolean }) {
  return (
    <Svg width={64} height={88} viewBox="0 0 64 88">
      <Defs>
        <RadialGradient id="odGlow" cx="50%" cy="60%" r="60%"><Stop offset="0" stopColor="#ffe3a6" stopOpacity={0.95} /><Stop offset="1" stopColor="#f4b48a" stopOpacity={0.15} /></RadialGradient>
      </Defs>
      <Path d="M6 86V32a26 26 0 0152 0v54z" fill="url(#odGlow)" stroke="#d6b470" strokeWidth={1.4} />
      <Path d="M6 86V32a26 26 0 0126-26v80z" fill="#3a2518" stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
      <Rect x={24} y={50} width={3} height={8} rx={1.5} fill="#d6b470" />
      {done ? <Path d="M40 40l5 5 9-11" stroke="#1b1511" strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
    </Svg>
  );
}
