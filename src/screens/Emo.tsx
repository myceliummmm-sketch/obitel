/**
 * Эпизод 2 «Духи чувств» v5 — плеер кадров (content/rooms/emo.ts). Каркас кадра, реплики и плашки — общие с «Кто я?» (Room.tsx).
 * Прогресс — store.rooms.emo.at, ответы — store.rooms.emo.a.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, COMPACT, F, HOUSE_THEME, T, TINY } from '../theme';
import { ART } from '../assets';
import {
  EFRAMES, EMO, EMO_BY, GUESS, LADDER_MAIN, LADDER_MORE, LEVELS, MINE, MOTTO, STORIES, WARM, YOU_SAY, ME, emoResult, islandNo, oppHint,
  type EmoFrame, type EmoId, type Story,
} from '../content/rooms/emo';
import { COMPLEX, type Complex } from '../content/emoDeck';
import { emoSet, finishEmo, get, go, hapticsOn, useStore } from '../state/store';
import { track } from '../state/track';
import { tx } from '../content/text';
import { Button, Button2, Kicker, g, Meta as KMeta, Rich, Spacer, TextBtn, Txt, toast } from '../ui/kit';
import { Share as ShareIcon, Key as KeyIcon } from '../ui/icons';
import { Embers, Floaty } from '../ui/hero';
import { roomArt } from '../objects/room';
import { ObitelMark } from '../objects/svg';
import { BackCtx, Big, FrameCtx, Glow2, Plate, Say, Shell, Soft, StoryBar, TapNext, plateEnd, sayDur, useReveal } from './Room';
import { GIFT_URL, canShareFiles, captureFrameWeb, downloadWeb, shareAny, shareFilesWeb } from '../state/share';

const nat = Platform.OS !== 'web';
const GOLD = '#d6b470';
const VIOLET = HOUSE_THEME.virgilia.label;
const buzz = (ok: boolean) => { if (nat && hapticsOn()) Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); };
/** перемешать слова лесенки, но не в правильном порядке */
const shuffle3 = (a: string[], seed: number) => { const o = [[1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]][seed % 5]; return o.map((i) => a[i]); };

type Nav = { next: () => void; leave: () => void };

export function Emo() {
  const s = useStore();
  const r = s.rooms.emo;
  useEffect(() => { if (!r) go({ tab: 'hist', scr: 'hist' }); }, [r]);
  if (!r) return null;
  const i = Math.max(0, EFRAMES.findIndex((f) => f.id === r.at));
  const f = EFRAMES[i];
  const next = () => {
    if (i + 1 >= EFRAMES.length) { const res = emoResult(r.a); track('emo_finish', { run: r.runs, colors: res.colors, loud: res.loud, people: res.people, total: res.total, sec: res.avgSec, gift: res.gift }); finishEmo(res); return; }
    track('emo_frame', { id: EFRAMES[i + 1].id, n: i + 1, run: r.runs });
    emoSet((x) => { x.at = EFRAMES[i + 1].id; });
  };
  const leave = () => { track('emo_leave', { at: f.id, n: i, run: r.runs }); go({ tab: 'hist', scr: 'hist' }); };
  const back = i > 0 ? () => emoSet((x) => { x.at = EFRAMES[i - 1].id; }) : null;
  return (
    <FrameCtx.Provider value={'2·' + f.id}>
      <BackCtx.Provider value={back}>
        <EFrame key={f.id} f={f} next={next} leave={leave} />
      </BackCtx.Provider>
    </FrameCtx.Provider>
  );
}

function EFrame({ f, next, leave }: { f: EmoFrame } & Nav) {
  switch (f.t) {
    case 'cover': return <Cover next={next} leave={leave} />;
    case 'promise': return <Promise f={f} next={next} leave={leave} />;
    case 'beat': return <Beat f={f} next={next} leave={leave} />;
    case 'guess': return <Guess next={next} leave={leave} />;
    case 'wheel': return <WheelQ q={f.q} next={next} leave={leave} />;
    case 'ladder': return <LadderStep emo={LADDER_MAIN[f.i]} kick={f.kick} next={next} leave={leave} />;
    case 'more': return f.what === 'story' ? <MoreStory next={next} leave={leave} /> : <More next={next} leave={leave} />;
    case 'story': return <StoryStep i={f.i} next={next} leave={leave} />;
    case 'board': return <Board stage={f.stage} next={next} leave={leave} />;
    case 'you': return <You next={next} leave={leave} />;
    case 'gift': return <Gift next={next} leave={leave} />;
    case 'diploma': return <DiplomaStep next={next} leave={leave} />;
    case 'wrap': return <Wrap w={f.w} next={next} leave={leave} />;
  }
}

/* ---------- флакон и капли ---------- */
/** Флакон «Духи чувств» (арт без фона) с живым свечением семи цветов; парит */
function Flacon({ size }: { size: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const e = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, duration: 2600, easing: e, useNativeDriver: nat }), Animated.timing(bob, { toValue: 0, duration: 2600, easing: e, useNativeDriver: nat })]));
    l.start(); return () => l.stop();
  }, []);
  const spin = ART.room['emo-flacon3d-01'];
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <Glow2 top="50%" size={size * 1.25} color="#c8a2ff" />
      <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }}>
        {spin ? <Spin size={size} /> : <Image source={ART.room['act2-flacon']} style={{ width: size * 0.82, height: size * 0.82 }} resizeMode="contain" />}
      </Animated.View>
    </View>
  );
}
/** 3D-флакон из Blender: петля из кадров emo-flacon3d-01…NN (scripts/blender/flacon.py), 15 кадров в секунду */
const SPIN_N = 60;
function Spin({ size }: { size: number }) {
  const [n, setN] = useState(1);
  useEffect(() => { const t = setInterval(() => setN((x) => (x % SPIN_N) + 1), 1000 / 15); return () => clearInterval(t); }, []);
  const k = (x: number) => ART.room['emo-flacon3d-' + String(x).padStart(2, '0')];
  return (
    <View style={{ width: size, height: size }}>
      {[1, 2].map((d) => { const p = k(((n + d - 1) % SPIN_N) + 1); return p ? <Image key={d} source={p} style={{ position: 'absolute', width: size, height: size, opacity: 0 }} resizeMode="contain" /> : null; })}
      <Image source={k(n) || k(1)} style={{ width: size, height: size }} resizeMode="contain" fadeDuration={0} />
    </View>
  );
}
/** капля чувства; без цвета — серая, в тумане */
function Drop({ size, color, dim }: { size: number; color?: string; dim?: boolean }) {
  const c = color || '#6b645d';
  const id = (color ? c.slice(1) : 'fog') + (dim ? 'd' : '');
  /* стеклянная капля: тело с объёмом, блик, ободок; цветная — с мягким ореолом */
  return (
    <Svg width={size} height={size * 1.25} viewBox="-4 -2 48 56">
      <Defs>
        <RadialGradient id={'dh' + id} cx="50%" cy="62%" r="50%"><Stop offset="0" stopColor={c} stopOpacity={color ? 0.55 : 0} /><Stop offset="1" stopColor={c} stopOpacity={0} /></RadialGradient>
        <RadialGradient id={'db' + id} cx="36%" cy="52%" r="70%"><Stop offset="0" stopColor="#ffffff" stopOpacity={color ? 0.5 : 0.2} /><Stop offset="0.3" stopColor={c} stopOpacity={1} /><Stop offset="1" stopColor={color ? '#000000' : c} stopOpacity={color ? 0.35 : 0.9} /></RadialGradient>
        <LinearGradient id={'dc' + id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c} stopOpacity={0} /><Stop offset="1" stopColor={c} stopOpacity={0.9} /></LinearGradient>
      </Defs>
      {color && !dim ? <Ellipse cx={20} cy={33} rx={23} ry={22} fill={`url(#dh${id})`} /> : null}
      <G opacity={dim ? 0.38 : 1}>
        <Path d="M20 2 C20 2 4 22 4 32 A16 16 0 0 0 36 32 C36 22 20 2 20 2 Z" fill={`url(#db${id})`} />
        <Path d="M20 2 C20 2 4 22 4 32 A16 16 0 0 0 36 32 C36 22 20 2 20 2 Z" fill={`url(#dc${id})`} opacity={0.35} />
        <Path d="M20 2 C20 2 4 22 4 32 A16 16 0 0 0 36 32 C36 22 20 2 20 2 Z" fill="none" stroke={color ? 'rgba(255,255,255,0.55)' : 'rgba(246,234,214,0.3)'} strokeWidth={1.1} />
        <Path d="M11 30 C11 24 14 19 17 15" stroke="#ffffff" strokeOpacity={color ? 0.75 : 0.3} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <Circle cx={13} cy={36} r={1.6} fill="#ffffff" opacity={color ? 0.6 : 0.2} />
        <Path d="M10 40 C14 45 26 45 30 40" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={1.2} strokeLinecap="round" fill="none" />
      </G>
    </Svg>
  );
}

/* ---------- 1-01 обложка ---------- */
function Cover({ next, leave }: Nav) {
  const { height } = useWindowDimensions();
  const sz = Math.min(300, height * (TINY ? 0.3 : 0.36));
  return (
    <Shell leave={leave} kick="акт I · эпизод 2" bg="emo-1-01" foot={<Pulse><Button title="Открыть" onPress={next} /></Pulse>}>
      <Floaty delay={150}>
        <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 44 : COMPACT ? 50 : 56, lineHeight: TINY ? 48 : COMPACT ? 54 : 60, color: '#efe0ff', textAlign: 'center', textShadowColor: 'rgba(190,150,255,0.6)', textShadowRadius: 22 }}>Духи чувств</Txt>
      </Floaty>
      <Spacer />
      {roomArt('emo-1-01') ? null : <View style={{ alignItems: 'center' }}><Flacon size={sz} /></View>}
      {roomArt('emo-1-01') ? null : <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {EMO.map((e, k) => <Floaty key={e.id} delay={500 + k * 120}><Drop size={34} color={e.color} /></Floaty>)}
      </View>}
      <Spacer />
      <Soft delay={1300}>
        <Txt style={[T.body, { color: C.cream, textAlign: 'center', fontSize: TINY ? 22 : 25, lineHeight: TINY ? 30 : 34 }]}>Чувства — это дверь к людям.{'\n'}Кто различает свои, понимает и других.</Txt>
      </Soft>
    </Shell>
  );
}

/** подписи в эпизоде крупнее, чем в колоде */
const Meta = ({ children, style }: { children: React.ReactNode; style?: object }) => <KMeta style={[{ fontSize: 17, lineHeight: 23 }, style]}>{children}</KMeta>;
/** кнопка слегка пульсирует: светящийся ореол за ней (сама кнопка и текст без трансформаций — так Safari не рисует рамки) */
function Pulse({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return (
    <View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -6, right: -6, top: -6, bottom: -6, borderRadius: 40, backgroundColor: C.peach,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.45] }), transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.03] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.15] }) }] }} />
      {children}
    </View>
  );
}

/** подсветка места выбора: пульсирующая рамка вокруг вариантов, пока игрок ещё не выбрал */
export function PickGlow({ on, children }: { on: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) { v.setValue(0); return; }
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    l.start(); return () => l.stop();
  }, [on]);
  return (
    <View style={{ padding: 6 }}>
      {on ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -4, right: -4, top: 0, bottom: 0, borderRadius: 26, borderWidth: 2, borderColor: C.peach,
        backgroundColor: 'rgba(240,160,110,0.08)', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }), boxShadow: '0px 0px 22px rgba(240,160,110,0.45)' }} /> : null}
      {children}
    </View>
  );
}

/* ---------- 1-02…04 что ты унесёшь ---------- */
function Promise({ f, next, leave }: { f: Extract<EmoFrame, { t: 'promise' }> } & Nav) {
  const { height } = useWindowDimensions();
  const h = Math.min(260, height * 0.3);
  /* 2/3: ступени крупнее, текст внизу */
  const hs = Math.min(400, height * 0.44);
  const last = f.n === 3;
  return (
    <Shell leave={leave} kick={f.kick} bg={`emo-1-0${f.n + 1}`} foot={<Pulse><Button title={last ? 'Войти' : 'Дальше →'} icon={last ? <KeyIcon size={18} color={C.night} /> : undefined} onPress={next} /></Pulse>}>
      <Spacer />
      {/* 1/3 и 3/3: предмет уже на арте (круг чувств, колба) — рисуем только ступени 2/3; текст внизу */}
      {f.n !== 2 ? null : <View style={{ height: f.n === 2 ? hs : h, alignItems: 'center', justifyContent: 'center' }}>
        {f.n === 2 ? <Steps3 color="#e2523f" words={['раздражение', 'гнев', 'ярость']} lit h={hs} fill /> : <Flask a="#f2c94c" b="#5b84dc" size={h * 0.85} mix />}
      </View>}
      <Floaty delay={250} style={{ gap: 8 }}>
        <Rich s={f.title} style={[T.display, { fontSize: TINY ? 40 : 48, lineHeight: TINY ? 44 : 54 }]} accent={{ fontSize: TINY ? 40 : 48, color: '#c8a2ff' }} />
        <Txt style={[T.body, { color: C.cream, fontSize: TINY ? 22 : 25, lineHeight: TINY ? 30 : 34 }]}>{f.text}</Txt>
      </Floaty>
    </Shell>
  );
}
/* ---------- кадры истории ---------- */
function bgOf(f: { id: string; bg?: string }) {
  if (roomArt('emo-' + f.id)) return 'emo-' + f.id;
  return f.bg;
}
function Beat({ f, next, leave }: { f: Extract<EmoFrame, { t: 'beat' }> } & Nav) {
  const ls = f.lines;
  const rv = useReveal(Math.max(1, ls.length), next);
  const start = f.plate ? plateEnd(f.plate) : 300;
  const done = !rv.more;
  const foot = f.btn ? (done ? <Button title={f.btn} onPress={next} /> : <TapNext onPress={rv.tap} />) : undefined;
  const bg = bgOf(f);
  return (
    <BackCtx.Provider value={rv.back}>
      <Shell leave={leave} kick={f.kick} bg={bg} onTap={f.btn && done ? undefined : rv.tap} foot={foot}>
        {f.plate ? <Plate t={f.plate} /> : null}
        <Spacer />
        {!bg ? <View style={{ alignItems: 'center' }}><Flacon size={150} /></View> : null}
        {!bg ? <Spacer /> : null}
        {ls.slice(0, rv.k).map((l, i) => <Say key={i} l={l} delay={i === 0 ? start : 150} />)}
      </Shell>
    </BackCtx.Provider>
  );
}

/* ---------- игровая карта: прототип «Игровая карта» и спека e1327 (30.11) ---------- */
const INK = 'rgba(214,180,112,0.5)';
export const Q = ({ t }: { t: string }) => <Txt style={[T.question, { textAlign: 'center' }]}>{t}</Txt>;
export const Hint = ({ t, ok }: { t: string; ok?: boolean }) => (
  <Soft key={t}><Txt style={[T.body, { fontSize: 19, lineHeight: 26, textAlign: 'center', color: ok ? '#9fd8b0' : C.peach }]}>{t}</Txt></Soft>
);
function useShake() {
  const v = useRef(new Animated.Value(0)).current;
  return {
    style: { transform: [{ translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] },
    run: () => Animated.sequence([0, 1, -1, 1, 0].map((t) => Animated.timing(v, { toValue: t, duration: 60, useNativeDriver: nat }))).start(),
  };
}
/** имя под туманом: размытое пятно той же длины, настоящего слова на экране нет */
function FogName({ name, fog, color }: { name: string; fog: boolean; color: string }) {
  return (
    <Txt accessibilityLabel={fog ? 'название скрыто туманом' : name} numberOfLines={1} adjustsFontSizeToFit
      style={{ fontFamily: F.serif, fontSize: TINY ? 34 : 42, lineHeight: TINY ? 38 : 46, textAlign: 'center',
        color: fog ? 'transparent' : '#fff6e6', textShadowColor: fog ? 'rgba(246,234,214,0.6)' : color, textShadowRadius: fog ? 14 : 12, textShadowOffset: { width: 0, height: 0 } }}>
      {fog ? 'о'.repeat(name.length) : name}
    </Txt>
  );
}
/**
 * Карта чувства. Состояния: в тумане (серая, имя размыто) → открыта (цвет растекается кругом от центра — награда)
 * → оборот (карта переворачивается). След игрока («часто», «замечаю: тихо», «это про меня») — метка внизу карты.
 */
export function PlayCard({ w, h, color, labels, name, fog, open, flipped, front, back, trace }: {
  w: number; h: number; color: string; labels: [string, string]; name: string; fog?: boolean; open?: boolean; flipped?: boolean;
  front?: React.ReactNode; back?: React.ReactNode; trace?: string;
}) {
  const spread = useRef(new Animated.Value(open ? 1 : 0)).current;
  const turn = useRef(new Animated.Value(1)).current;
  const [side, setSide] = useState(flipped ? 1 : 0);
  const [turning, setTurning] = useState(false);
  useEffect(() => { if (open) Animated.timing(spread, { toValue: 1, duration: 1200, easing: Easing.out(Easing.cubic), useNativeDriver: nat }).start(); }, [open]);
  useEffect(() => {
    const want = flipped ? 1 : 0;
    if (want === side) return;
    setTurning(true);
    Animated.timing(turn, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: nat }).start(() => {
      setSide(want);
      /* в конце кадр без transform — правило Safari */
      Animated.timing(turn, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: nat }).start(() => setTurning(false));
    });
  }, [flipped]);
  const lit = !!open || side === 1;
  const frame = lit ? color : INK;
  const corner = (st: object) => <View style={[{ position: 'absolute', width: 8, height: 8, transform: [{ rotate: '45deg' }], backgroundColor: frame }, st]} />;
  return (
    <Animated.View style={{ alignSelf: 'center', width: w, height: h, ...(turning ? { transform: [{ scaleX: turn }] } : null) }}>
      <View style={{ flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#15110d', borderWidth: 1.5, borderColor: frame,
        boxShadow: lit ? `0px 0px 34px ${color}77` : '0px 16px 36px rgba(0,0,0,0.55)' }}>
        {/* цвет растекается кругом от центра (слой без текста) */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - w, top: h * 0.5 - w, width: w * 2, height: w * 2, borderRadius: w, backgroundColor: color,
          opacity: side === 1 ? 0.2 : spread.interpolate({ inputRange: [0, 1], outputRange: [0, 0.24] }),
          transform: [{ scale: side === 1 ? 1.3 : spread.interpolate({ inputRange: [0, 1], outputRange: [0.04, 1.3] }) }] }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: 8, bottom: 8, borderRadius: 16, borderWidth: 1, borderColor: lit ? color + 'aa' : 'rgba(214,180,112,0.28)' }} />
        {corner({ left: 10, top: 10 })}{corner({ right: 10, top: 10 })}{corner({ left: 10, bottom: 10 })}{corner({ right: 10, bottom: 10 })}
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 18, paddingBottom: trace ? 40 : 18, gap: 6 }}>
          <Kicker color={lit ? color : C.text2} style={{ fontSize: 12, letterSpacing: 1.6, textAlign: 'center' }}>{labels[side]}</Kicker>
          <FogName name={name} fog={!!fog && side === 0} color={color} />
          {side ? back : front}
        </View>
        {trace ? (
          <View style={{ position: 'absolute', bottom: 14, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.72)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 14, lineHeight: 18, letterSpacing: 0.8, color: C.cream }}>{trace}</Txt>
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}
/** лицо простой карты: капля и «как ощущается» */
export function SimpleFront({ e, lit, w }: { e: (typeof EMO)[number]; lit: boolean; w: number }) {
  return (
    <>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Drop size={w * 0.2} color={lit ? e.color : undefined} dim={!lit} /></View>
      <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 23 : 28, lineHeight: TINY ? 28 : 34, color: C.cream, textAlign: 'center' }}>«{e.desc}»</Txt>
    </>
  );
}
/** оборот простой карты: три ступени силы — тихо · обычно · громко */
function Slots({ color, words, paint, onSlot }: { color: string; words: (string | null)[]; paint: boolean; onSlot?: (i: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {[0, 1, 2].map((i) => {
        const dark = paint && i === 2;
        return (
          <Pressable key={i} disabled={!onSlot || !words[i]} onPress={() => onSlot?.(i)} accessibilityRole="button" accessibilityLabel={`${LEVELS[i]}: ${words[i] || 'пусто'}`}
            style={{ flex: 1, minHeight: 64, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', gap: 3,
              borderWidth: 1.5, borderStyle: paint ? 'solid' : 'dashed', borderColor: paint ? color : 'rgba(246,234,214,0.35)',
              backgroundColor: paint ? color + ['55', '99', 'ee'][i] : 'rgba(255,255,255,0.06)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.4, color: dark ? '#1a120b' : 'rgba(246,234,214,0.75)' }}>{LEVELS[i].toUpperCase()}</Txt>
            <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: (words[i] || '').length > 10 ? 13 : (words[i] || '').length > 8 ? 14.5 : 16, lineHeight: 20, color: dark ? '#1a120b' : '#fff6e6' }}>{words[i] ?? '?'}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
/** лицо сложной карты: описание (скрыто до рецепта) и пример */
export function ComplexFront({ c, hideDesc }: { c: Complex; hideDesc: boolean }) {
  const [desc, ex] = c.face.split('\n');
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
      {hideDesc ? null : <Soft><Txt style={{ fontFamily: F.sans, fontSize: TINY ? 18 : 20, lineHeight: TINY ? 23 : 27, color: C.cream, textAlign: 'center' }}>{desc}</Txt></Soft>}
      <Txt style={{ fontFamily: F.serifItalic, fontSize: TINY ? 21 : 25, lineHeight: TINY ? 26 : 31, color: C.cream, opacity: 0.9, textAlign: 'center' }}>{ex}</Txt>
    </View>
  );
}
/** оборот сложной карты: из каких двух чувств и почему */
export function ComplexBack({ c }: { c: Complex }) {
  const [p, q] = c.mix.map((id) => EMO_BY[id]);
  const one = (x: typeof p) => (
    <View style={{ alignItems: 'center', gap: 4, minWidth: 84 }}>
      <Drop size={34} color={x.color} />
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 19, color: C.cream }}>{x.name}</Txt>
    </View>
  );
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {one(p)}<Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.cream }}>+</Txt>{one(q)}
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: TINY ? 17 : 19, lineHeight: TINY ? 22 : 25, color: C.cream, textAlign: 'center' }}>{c.why}</Txt>
    </View>
  );
}
/** 8 капель без цвета, крупно под палец; цвет получает только верная — после ответа */
export function DropGrid({ W, sel, bad, good, off, onTap, flash }: { W: number; sel?: EmoId[]; bad?: EmoId[]; good?: EmoId[]; off?: boolean; onTap: (id: EmoId) => void; flash?: EmoId[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
      {EMO.map((x) => {
        const s = !!sel?.includes(x.id), b = !!bad?.includes(x.id) && !flash?.includes(x.id), gd = !!good?.includes(x.id), fl = !!flash?.includes(x.id);
        return (
          <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.name} accessibilityState={{ selected: s, disabled: off || b }} disabled={off || b} onPress={() => onTap(x.id)}
            style={{ width: (W - 24) / 4, minHeight: TINY ? 68 : 80, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8,
              backgroundColor: fl ? 'rgba(226,82,63,0.35)' : b ? 'rgba(120,30,24,0.35)' : gd ? x.color + '33' : s ? 'rgba(240,160,110,0.16)' : 'rgba(18,15,12,0.82)',
              borderWidth: gd || s || fl || b ? 2 : 1, borderColor: fl ? '#e2523f' : b ? 'rgba(226,82,63,0.6)' : gd ? x.color : s ? C.peach : 'rgba(214,180,112,0.32)', opacity: b ? 0.6 : 1,
              boxShadow: fl ? '0px 0px 18px rgba(226,82,63,0.7)' : undefined }}>
            <Drop size={28} color={gd ? x.color : undefined} />
            <Txt numberOfLines={1} style={{ fontFamily: F.sansSemi, fontSize: x.name.length > 9 ? 11.5 : x.name.length > 7 ? 13.5 : TINY ? 14 : 15.5, lineHeight: 19, color: b ? '#ff9a8a' : C.cream, textAlign: 'center', textDecorationLine: b ? 'line-through' : 'none' }}>{x.name}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
/** ход «Моё»: один тап после хода — это след в профиле */
export function Chips<T extends string>({ opts, value, color, onPick }: { opts: readonly T[]; value?: number; color: string; onPick: (i: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
      {opts.map((m, q) => {
        const on = value === q;
        return (
          <Pressable key={m} accessibilityRole="button" accessibilityLabel={m} accessibilityState={{ selected: on }} onPress={() => onPick(q)}
            style={{ flexGrow: 1, minWidth: 96, minHeight: 56, borderRadius: 28, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
              borderWidth: on ? 1.5 : 1, borderColor: on ? color : 'rgba(214,180,112,0.4)', backgroundColor: on ? color + '33' : 'rgba(18,15,12,0.82)' }}>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 19, lineHeight: 23, color: C.cream }}>{m}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
export function useCardSize(k = 1.05, share = 0.44) {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, 520) - (COMPACT ? 32 : 40);
  const cw = Math.min(W, height * share / k);
  return { W, cw, ch: cw * k };
}

/* ---------- 2-02 испытание 1: угадай чувство ---------- */
/** три огонька попыток: гаснут с каждой ошибкой */
export function Tries({ left }: { left: number }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', gap: 6 }} accessibilityLabel={`Осталось попыток: ${left} из 3`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 18, letterSpacing: 2, color: C.text2 }}>ПОПЫТКИ</Txt>
      {[0, 1, 2].map((i) => <View key={i} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: i < left ? C.peach : 'rgba(120,20,14,0.25)', borderWidth: 2.5, borderColor: i < left ? '#ffd7b8' : 'rgba(226,82,63,0.8)',
        boxShadow: i < left ? '0px 0px 16px rgba(240,160,110,0.55)' : undefined, alignItems: 'center', justifyContent: 'center' }}>
        {i < left ? null : ['45deg', '-45deg'].map((r) => <View key={r} style={{ position: 'absolute', width: 22, height: 3, borderRadius: 2, backgroundColor: '#ff6a55', transform: [{ rotate: r }] }} />)}
      </View>)}
      </View>
    </View>
  );
}
/** рамка карты загорается: красным при ошибке (вспышка), зелёным при верном ответе (остаётся) */
export function CardGlow({ tone, n }: { tone: 'bad' | 'ok' | null; n: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!tone) { a.setValue(0); return; }
    a.setValue(0);
    Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 160, useNativeDriver: false }),
      Animated.delay(tone === 'ok' ? 0 : 650),
      Animated.timing(a, { toValue: tone === 'ok' ? 0.85 : 0, duration: tone === 'ok' ? 500 : 600, useNativeDriver: false }),
    ]).start();
  }, [tone, n]);
  const c = tone === 'ok' ? '#5fd38a' : '#e2523f';
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -3, right: -3, top: -3, bottom: -3, borderRadius: 24, borderWidth: 3, borderColor: c,
    backgroundColor: tone === 'ok' ? 'rgba(95,211,138,0.10)' : 'rgba(226,82,63,0.22)', boxShadow: `0px 0px 26px ${c}`, opacity: a }} />;
}
/** печать «Мимо»: падает на карту в момент проигрыша, красная вспышка по краю */
export function LoseStamp() {
  const a = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2)), useNativeDriver: Platform.OS !== 'web' }).start(() => setDone(true)); }, []);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 22, borderWidth: 3, borderColor: '#e2523f', backgroundColor: 'rgba(120,20,14,0.28)', opacity: a.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0.85] }) }} />
      <Animated.View style={{ paddingHorizontal: 22, paddingVertical: 8, borderRadius: 12, borderWidth: 3, borderColor: '#ff6a55', backgroundColor: 'rgba(30,6,4,0.75)', opacity: a,
        transform: done ? [{ rotate: '-8deg' }] : [{ rotate: '-8deg' }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) }] }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 34, lineHeight: 40, letterSpacing: 4, color: '#ff6a55' }}>МИМО</Txt>
      </Animated.View>
    </View>
  );
}
/** время андроида по картам: разное, но в среднем ровно 0,2 с (как на табло и в реплике Техножреца) */
const ANDROID_SEC = ['0,2', '0,1', '0,3', '0,2', '0,3', '0,1', '0,2', '0,2'];
function Guess({ next, leave }: Nav) {
  const a = useStore().rooms.emo!.a;
  /* вход в испытание (и возврат назад) — играем заново, ничего не выбрано заранее */
  useEffect(() => { emoSet((x) => { x.a.guess = []; x.a.mine = {}; }); }, []);
  const [k, setK] = useState(0);
  const right = GUESS[k];
  /* три попытки: ошибки копятся (капли зачёркнуты красным), на третьей — проигрыш с печатью «Мимо» */
  const [misses, setMisses] = useState<EmoId[]>([]);
  const miss = misses[misses.length - 1] || null;
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const t0 = useRef(Date.now());
  const sh = useShake();
  const cardSh = useShake();
  const { W, cw, ch } = useCardSize(1.05, 0.4);
  const pick = (id: EmoId) => {
    if (res != null) return;
    if (id === right) {
      buzz(true);
      const v = misses.length ? 1 : 0;
      setRes(v);
      emoSet((x) => { x.a.guess[k] = v; x.a.ms.push(Date.now() - t0.current); });
      return;
    }
    buzz(false); sh.run(); cardSh.run(); setFlash([id]); setTimeout(() => setFlash([]), 650);
    const m = [...misses, id];
    setMisses(m);
    if (m.length < 3) return;
    setTimeout(() => { setRes(2); emoSet((x) => { x.a.guess[k] = 2; x.a.ms.push(Date.now() - t0.current); }); }, 450);
  };
  const go2 = () => {
    if (k + 1 >= GUESS.length) { next(); return; }
    setMisses([]); setRes(null); t0.current = Date.now(); setK(k + 1);
  };
  const e = EMO_BY[right];
  const open = res != null;
  const mine = a.mine?.[right];
  const left = 3 - misses.length;
  const hint = open ? (res === 2 ? `Попытки закончились. Это ${e.name.toLowerCase()}.` : 'Точно. Цвет растёкся по карте.') : miss ? `Не «${EMO_BY[miss].name}». ${oppHint(right)}` : '';
  return (
    <Shell leave={leave} kick={`угадай чувство · ${k + 1} из ${GUESS.length}`}
      foot={open ? <Button title={k + 1 >= GUESS.length ? 'Дальше' : 'Следующая карта'} disabled={mine == null} onPress={go2} /> : undefined}>
      {open ? null : <Tries left={left} />}
      <Spacer />
      <Animated.View style={[{ alignSelf: 'center' }, cardSh.style]}>
        <PlayCard key={k} w={cw} h={ch} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog={!open} open={open}
          trace={mine != null ? MINE[mine] : undefined} front={<SimpleFront e={e} lit={open && res !== 2} w={cw} />} />
        <CardGlow tone={res === 2 ? null : res != null ? 'ok' : misses.length ? 'bad' : null} n={misses.length} />
        {res === 2 ? <LoseStamp key={'l' + k} /> : null}
      </Animated.View>
      {hint ? <Hint t={hint} ok={open && res !== 2} /> : null}
      {open ? <Meta style={{ textAlign: 'center' }}>{res === 0 ? 'С первой попытки.' : res === 1 ? (misses.length === 1 ? 'Со второй попытки.' : 'С третьей попытки.') : 'Проигрыш на этой карте.'}  Андроид: {ANDROID_SEC[k % ANDROID_SEC.length]} с.</Meta> : null}
      <Spacer />
      <Q t={open ? 'Как это чувство живёт в тебе?' : 'Какое это чувство?'} />
      {open
        ? <Chips opts={MINE} value={mine} color={e.color} onPick={(q) => emoSet((x) => { x.a.mine = { ...(x.a.mine || {}), [right]: q as 0 | 1 | 2 }; })} />
        : <Animated.View style={sh.style}><PickGlow on={!misses.length}><DropGrid W={W - 8} bad={misses} flash={flash} onTap={pick} /></PickGlow></Animated.View>}
    </Shell>
  );
}

/* ---------- 2-03/04 колесо: что живёт во мне ---------- */
function WheelQ({ q, next, leave }: { q: 'often' | 'rare' } & Nav) {
  const a = useStore().rooms.emo!.a;
  const cur = q === 'often' ? a.often : a.rare;
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 40, 360, height * 0.46);
  const set1 = (id: EmoId) => emoSet((x) => { if (q === 'often') x.a.often = id; else x.a.rare = id; });
  return (
    <Shell leave={leave} kick="краски · про тебя" foot={<Button title="Дальше" disabled={!cur} onPress={next} />}>
      <Plate t={q === 'often' ? 'Какое чувство живёт в тебе <em>чаще всего</em>?' : 'Какое чувство ты замечаешь в себе <em>реже всего</em>?'} />
      <Spacer />
      <View style={{ alignItems: 'center' }}><Wheel size={size} on={cur} off={q === 'rare' ? a.often : undefined} onPick={set1} /></View>
      <Meta style={{ textAlign: 'center' }}>{cur ? EMO_BY[cur].name : 'Тапни по колесу'}</Meta>
      <Spacer />
    </Shell>
  );
}
/** колесо восьми чувств: сектор на чувство, выбранный — ярко, остальные приглушены */
export function Wheel({ size, on, off, onPick }: { size: number; on?: EmoId; off?: EmoId; onPick?: (id: EmoId) => void }) {
  const r = size / 2, R = r - 10, ri = r * 0.3;
  const arc = (i: number, push = 0) => {
    const a0 = ((i - 0.5) / 8) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 0.5) / 8) * Math.PI * 2 - Math.PI / 2, am = (a0 + a1) / 2;
    const ox = push * Math.cos(am), oy = push * Math.sin(am);
    const p = (rr: number, a: number) => `${r + ox + rr * Math.cos(a)} ${r + oy + rr * Math.sin(a)}`;
    return `M ${p(ri, a0)} L ${p(R, a0)} A ${R} ${R} 0 0 1 ${p(R, a1)} L ${p(ri, a1)} A ${ri} ${ri} 0 0 0 ${p(ri, a0)} Z`;
  };
  const sel = on ? EMO_BY[on] : null;
  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="wrim" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f3d9a4" /><Stop offset="0.45" stopColor="#a87b3d" /><Stop offset="0.7" stopColor="#e6c483" /><Stop offset="1" stopColor="#6e4f24" /></LinearGradient>
        <RadialGradient id="whub" cx="40%" cy="35%" r="70%"><Stop offset="0" stopColor="#f6dfa8" /><Stop offset="0.5" stopColor="#b88a45" /><Stop offset="1" stopColor="#5e421c" /></RadialGradient>
        {EMO.map((e) => (
          <RadialGradient key={e.id} id={'ws' + e.id} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <Stop offset="0.3" stopColor={e.color} stopOpacity={0.75} /><Stop offset="0.85" stopColor={e.color} stopOpacity={1} /><Stop offset="1" stopColor="#000000" stopOpacity={0.35} />
          </RadialGradient>
        ))}
        {sel ? <RadialGradient id="wglow" cx="50%" cy="50%" r="50%"><Stop offset="0.55" stopColor={sel.color} stopOpacity={0.5} /><Stop offset="1" stopColor={sel.color} stopOpacity={0} /></RadialGradient> : null}
      </Defs>
      {sel ? <Circle cx={r} cy={r} r={r} fill="url(#wglow)" /> : null}
      {/* латунный обод */}
      <Circle cx={r} cy={r} r={r - 4} fill="#120d09" stroke="url(#wrim)" strokeWidth={6} />
      {EMO.map((e, i) => {
        const am = (i / 8) * Math.PI * 2 - Math.PI / 2, lr = (R + ri) / 2 + 4;
        const dim = (on && on !== e.id) || off === e.id, act = on === e.id, push = act ? 6 : 0;
        return (
          <G key={e.id} onPress={onPick && off !== e.id ? () => onPick(e.id) : undefined}>
            <Path d={arc(i, push)} fill={`url(#ws${e.id})`} opacity={dim ? 0.42 : act ? 1 : 0.86} stroke={act ? '#fff3d6' : '#1a120b'} strokeWidth={act ? 2.5 : 2} />
            <SvgText x={r + Math.cos(am) * (lr + push)} y={r + Math.sin(am) * (lr + push) + 4} fontSize={size * 0.041} fontWeight="700" fill={dim ? 'rgba(246,234,214,0.62)' : '#140f0b'} textAnchor="middle">{e.name}</SvgText>
          </G>
        );
      })}
      {/* ступица: латунь, в центре — капля выбранного цвета */}
      <Circle cx={r} cy={r} r={ri - 3} fill="url(#whub)" stroke="#5e421c" strokeWidth={1.5} />
      <Circle cx={r} cy={r} r={ri - 10} fill="#140f0b" stroke="#f3d9a4" strokeOpacity={0.5} strokeWidth={1} />
      {sel ? <Circle cx={r} cy={r} r={ri - 16} fill={sel.color} opacity={0.95} /> : null}
      {sel ? <Circle cx={r - (ri - 16) * 0.35} cy={r - (ri - 16) * 0.35} r={(ri - 16) * 0.28} fill="#ffffff" opacity={0.55} /> : null}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8; return <Circle key={k} cx={r + (r - 4) * Math.cos(a)} cy={r + (r - 4) * Math.sin(a)} r={2.2} fill="#f3d9a4" stroke="#6e4f24" strokeWidth={0.8} />; })}
    </Svg>
  );
}

/* ---------- 2-10… испытание 2: лесенка ---------- */
export function Steps3({ color, words, lit, h, level, onLevel, fill, grad }: { color: string; words: (string | null)[]; lit?: boolean; h: number; level?: number; onLevel?: (i: number) => void; /** сочный статичный градиент через всю лесенку (для врапа) */ grad?: boolean; /** ступени по очереди наливаются цветом снизу вверх, по кругу */ fill?: boolean }) {
  const bw = Math.min(118, h * 0.42);
  const fv = useRef([0, 1, 2].map(() => new Animated.Value(fill ? 0 : 1))).current;
  useEffect(() => {
    if (!fill) return;
    const up = (i: number) => Animated.timing(fv[i], { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    const l = Animated.loop(Animated.sequence([
      Animated.delay(350), up(0), Animated.delay(150), up(1), Animated.delay(150), up(2), Animated.delay(1800),
      Animated.parallel(fv.map((v) => Animated.timing(v, { toValue: 0, duration: 500, easing: Easing.in(Easing.quad), useNativeDriver: false }))),
    ]));
    l.start(); return () => l.stop();
  }, [fill]);
  const gid = 'st' + color.slice(1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: grad ? h + 56 : h }}>
      {words.map((w, i) => {
        const on = level === i, full = !!(w || lit), bh = h * (0.42 + i * 0.29);
        const col = (
          <Pressable key={i} disabled={!onLevel} onPress={() => onLevel?.(i)} accessibilityRole={onLevel ? 'button' : undefined} accessibilityLabel={onLevel ? LEVELS[i] : undefined}
            style={{ width: bw, height: bh, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 12, paddingHorizontal: 4,
              backgroundColor: full ? '#120d0a' : 'rgba(246,234,214,0.04)', borderWidth: on ? 2.5 : 1.5, borderColor: on ? '#fff3d6' : full ? '#c9a35a' : 'rgba(246,234,214,0.22)', borderStyle: full ? 'solid' : 'dashed',
              boxShadow: on ? `0px 0px 22px ${color}` : grad ? `0px 0px 16px ${color}88` : full ? '0px 8px 18px rgba(0,0,0,0.45)' : undefined }}>
            {full ? (
              /* светящийся столбик: снизу темнее, сверху ярче, с бликом стекла (слой без текста) */
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', height: fv[i].interpolate({ inputRange: [0, 1], outputRange: [0, bh] }) }}>
              <Svg pointerEvents="none" width={bw} height={bh} style={{ position: 'absolute', left: 0, bottom: 0 }}>
                <Defs>
                  <LinearGradient id={gid + i} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={color} stopOpacity={[0.62, 0.8, 0.98][i]} /><Stop offset="1" stopColor={color} stopOpacity={[0.16, 0.28, 0.42][i]} />
                  </LinearGradient>
                  {/* градиент одной полосой через все три ступени: тёплый свет → цвет чувства → глубокий */}
                  <LinearGradient id={gid + 'w' + i} gradientUnits="userSpaceOnUse" x1={-i * (bw + 10)} y1={bh} x2={3 * bw + 20 - i * (bw + 10)} y2={bh - h}>
                    <Stop offset="0" stopColor="#ffd88a" /><Stop offset="0.5" stopColor={color} /><Stop offset="1" stopColor="#4a123a" />
                  </LinearGradient>
                  <LinearGradient id={gid + 'v' + i} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#ffffff" stopOpacity={0.22} /><Stop offset="0.4" stopColor="#ffffff" stopOpacity={0} /><Stop offset="1" stopColor="#000000" stopOpacity={0.3} />
                  </LinearGradient>
                  <LinearGradient id={gid + 'g'} x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#ffffff" stopOpacity={0.16} /><Stop offset="0.35" stopColor="#ffffff" stopOpacity={0} /><Stop offset="1" stopColor="#000000" stopOpacity={0.18} />
                  </LinearGradient>
                </Defs>
                {grad ? <><Rect width={bw} height={bh} y={0} fill={`url(#${gid}w${i})`} /><Rect width={bw} height={bh} fill={`url(#${gid}v${i})`} /></> : <Rect width={bw} height={bh} fill={`url(#${gid}${i})`} />}
                <Rect width={bw} height={bh} fill={`url(#${gid}g)`} />
                <Rect x={6} y={5} width={bw - 12} height={2} rx={1} fill="#ffffff" opacity={0.22} />
              </Svg>
              </Animated.View>
            ) : null}
            {/* слово проявляется сменой цвета, когда ступень налилась (без прозрачности слоя — для Safari) */}
            {grad ? null : (
              <Animated.Text numberOfLines={1} style={{ fontFamily: F.serif, fontSize: Math.max(10, Math.min(TINY ? 17 : 19, (bw - 12) / Math.max(1, (w || '').length * 0.5))), lineHeight: 22, textAlign: 'center', textShadowRadius: 6, color: fv[i].interpolate({ inputRange: [0, 0.75, 1], outputRange: ['rgba(255,246,230,0)', 'rgba(255,246,230,0)', 'rgba(255,246,230,1)'] }), textShadowColor: fv[i].interpolate({ inputRange: [0, 0.75, 1], outputRange: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)'] }) }}>{w || ''}</Animated.Text>
            )}
{grad ? null : (
              <View style={{ position: 'absolute', bottom: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(10,8,6,0.5)' }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.4, color: full ? '#f3d9a4' : 'rgba(246,234,214,0.6)' }}>{LEVELS[i].toUpperCase()}</Txt>
            </View>
            )}
            {on ? <View style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff3d6' }} /> : null}
          </Pressable>
        );
        if (!grad) return col;
        /* на врапе слово стоит над ступенькой, на тёмном фоне: читается на любом цвете чувства */
        return (
          <View key={i} style={{ alignItems: 'center', gap: 8 }}>
            <Txt numberOfLines={1} style={{ width: bw + 10, textAlign: 'center', fontFamily: on ? F.serifItalic : F.serif, fontSize: Math.max(11, Math.min(on ? 22 : 18, (bw + 6) / Math.max(1, (w || '').length * 0.5))), lineHeight: 26,
              color: on ? color : C.cream, textShadowColor: on ? color : 'rgba(0,0,0,0.6)', textShadowRadius: on ? 12 : 6 }}>{w || ''}</Txt>
            {col}
            <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.6, color: on ? color : '#c9a86a' }}>{LEVELS[i].toUpperCase()}</Txt>
          </View>
        );
      })}
    </View>
  );
}
/** Лесенка: три ступени на весь экран — тихая низкая, громкая высокая. Слова ставятся по тапу, снимаются тапом по последней. */
/** волна по кромке воды: синусоида шириной в две ступени, едет по кругу (слой без текста) */
function Wave({ w, color }: { w: number; color: string }) {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1800, easing: Easing.linear, useNativeDriver: nat })); l.start(); return () => l.stop(); }, []);
  const n = 4, seg = (w * 2) / n;
  let d = `M0 6`;
  for (let k = 0; k < n; k++) d += ` Q${k * seg + seg / 4} 0 ${k * seg + seg / 2} 6 T${(k + 1) * seg} 6`;
  d += ` V14 H0 Z`;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: -6, width: w * 2, height: 14, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, -w] }) }] }}>
      <Svg width={w * 2} height={14}><Path d={d} fill={color} /></Svg>
    </Animated.View>
  );
}
/** 2-12 лесенка: верное слово — ступень заполняется водой цвета чувства снизу вверх */
function Stairs({ e, words, state, onStep, W, H, good, badI }: { e: (typeof EMO)[number]; words: (string | null)[]; state: 'play' | 'bad' | 'ok'; onStep: (i: number) => void; W: number; H: number; good: boolean[]; badI: number }) {
  const bw = Math.floor((W - 20) / 3);
  const lv = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    good.forEach((g, i) => Animated.timing(lv[i], { toValue: g ? 1 : 0, duration: g ? 1100 : 250, easing: g ? Easing.out(Easing.cubic) : Easing.in(Easing.quad), useNativeDriver: false }).start());
  }, [good.join()]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: H }}>
      {[0, 1, 2].map((i) => {
        const w = words[i], bad = badI === i || state === 'bad', ok = good[i], bh = H * [0.46, 0.73, 1][i];
        return (
          <Pressable key={i} disabled={!w || ok || state !== 'play'} onPress={() => onStep(i)} accessibilityRole="button" accessibilityLabel={`${LEVELS[i]}: ${w || 'пусто'}`}
            style={{ width: bw, height: bh, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 4,
              backgroundColor: bad ? 'rgba(226,82,63,0.35)' : w ? 'rgba(246,234,214,0.08)' : 'rgba(246,234,214,0.04)',
              borderWidth: 2, borderStyle: w || ok ? 'solid' : 'dashed', borderColor: bad ? '#e2523f' : ok ? e.color : w ? 'rgba(246,234,214,0.6)' : 'rgba(246,234,214,0.3)',
              boxShadow: ok ? `0px 0px 22px ${e.color}88` : bad ? '0px 0px 22px rgba(226,82,63,0.7)' : undefined }}>
            {/* вода: поднимается снизу, по кромке бежит волна (слой без текста) */}
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, opacity: lv[i].interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] }), height: lv[i].interpolate({ inputRange: [0, 1], outputRange: [0, bh + 8] }) }}>
              <Wave w={bw} color={e.color + 'dd'} />
              <View style={{ position: 'absolute', left: 0, right: 0, top: 7, bottom: 0, backgroundColor: e.color + 'dd' }} />
              <View style={{ position: 'absolute', left: 0, right: 0, top: 7, height: 26, backgroundColor: 'rgba(255,255,255,0.14)' }} />
            </Animated.View>
            <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: Math.max(13, Math.min(22, (bw - 10) / Math.max(1, (w || '').length * 0.5))), lineHeight: 26, color: '#fff6e6', textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 6 }}>{w || ''}</Txt>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 16, letterSpacing: 1.6, color: ok ? '#fff6e6' : 'rgba(246,234,214,0.7)', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 }}>{LEVELS[i].toUpperCase()}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
function LadderStep({ emo, kick, next, leave }: { emo: EmoId; kick: string; next: () => void; leave: () => void }) {
  const e = EMO_BY[emo];
  const seed = EMO.findIndex((x) => x.id === emo);
  const chips = useMemo(() => shuffle3([...e.steps], seed), [emo]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<'play' | 'bad' | 'ok'>('play');
  const sh = useShake();
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, 520) - (COMPACT ? 32 : 40);
  const t0 = useRef(Date.now());
  /* вернулся назад — играем заново */
  useEffect(() => { emoSet((x) => { delete x.a.ladderOk[emo]; delete x.a.ladder[emo]; }); }, [emo]);
  const [badI, setBadI] = useState(-1);
  /* каждое слово проверяется сразу: верное — ступень наливается водой, неверное — ступень вспыхивает красным и слово снимается */
  const put = (w: string) => {
    if (state !== 'play' || placed.includes(w) || placed.length >= 3) return;
    const i = placed.length;
    if (w !== e.steps[i]) {
      buzz(false); sh.run(); setBadI(i); setPlaced([...placed, w]); setTries(tries + 1);
      setTimeout(() => { setPlaced(placed); setBadI(-1); }, 650);
      return;
    }
    const p = [...placed, w];
    setPlaced(p); buzz(true);
    if (p.length === 3) setTimeout(() => { setState('ok'); emoSet((x) => { x.a.ladderOk[emo] = tries === 0; x.a.ms.push(Date.now() - t0.current); }); }, 900);
  };
  const words = [0, 1, 2].map((i) => placed[i] || null);
  const good = [0, 1, 2].map((i) => placed[i] === e.steps[i] && badI !== i);
  const [cw, setCw] = useState(0);
  const hint = state === 'ok' ? 'Верно! Ступени наполнились.' : tries ? 'Не та ступень. Начни с самого слабого — того, что едва заметно.' : '';
  return (
    <Shell leave={leave} kick={kick} foot={state === 'ok' ? <Button title="Дальше" onPress={next} /> : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Drop size={34} color={e.color} />
        <Txt style={[T.display, { fontSize: TINY ? 36 : 44, lineHeight: TINY ? 40 : 48 }]}>{e.name}</Txt>
      </View>
      <Q t="Расставь от слабого к сильному" />
      {hint ? <Hint t={hint} ok={state === 'ok'} /> : null}
      <Spacer />
      {/* ширину берём у самого блока, а не у окна: в широком окне приложение уже экрана */}
      <Animated.View onLayout={(ev) => setCw(ev.nativeEvent.layout.width)} style={[{ alignSelf: 'stretch', alignItems: 'center' }, sh.style]}>
        <Stairs e={e} words={words} state={state} onStep={() => {}} W={Math.min(W, cw || W)} H={Math.min(360, height * 0.4)} good={good} badI={badI} />
      </Animated.View>
      <Spacer />
      {state !== 'ok' ? (
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {chips.map((w) => (
            <Pressable key={w} onPress={() => put(w)} disabled={placed.includes(w)} accessibilityRole="button" accessibilityLabel={w}
              style={{ minHeight: 56, paddingHorizontal: 20, borderRadius: 28, justifyContent: 'center', backgroundColor: 'rgba(18,15,12,0.82)', borderWidth: 1.5, borderColor: e.color, opacity: placed.includes(w) ? 0.25 : 1 }}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 18, lineHeight: 22, color: C.cream }}>{w}</Txt>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Shell>
  );
}
/** 2-12m «Хочу ещё»: пять лесенок по желанию */
function More({ next, leave }: Nav) {
  const [i, setI] = useState(-1);
  if (i >= 0) return <LadderStep key={i} emo={LADDER_MORE[i]} kick={`ещё лесенки · ${i + 1} из ${LADDER_MORE.length}`} next={() => (i + 1 < LADDER_MORE.length ? setI(i + 1) : next())} leave={leave} />;
  return (
    <Shell leave={leave} kick="испытание 2 · громкость" bg="emo-2-12m" foot={<View style={{ gap: 10 }}><Pulse><Button title={`Хочу ещё · ${LADDER_MORE.length} чувства`} onPress={() => setI(0)} /></Pulse><Button2 title="Дальше" onPress={next} /></View>}>
      {/* четыре новые капли над ступеньками на арте мерцают по очереди — ждут, когда их зажгут */}
      <MoreGlows />
      <Spacer />
      <Say l={{ who: 'virgilia', t: 'Гнев, страх, радость и грусть ты слышишь. Хочешь — зажжём ещё четыре чувства. Или дальше.' }} />
    </Shell>
  );
}
/** 2-12m: цветные искры четырёх незажжённых чувств поднимаются по экрану (слои без текста) */
const MORE_COLORS = ['#5fd3c8', '#a98af0', '#6fd36a', '#f0a040'];
function MoreGlows() {
  const [sz, setSz] = useState<{ w: number; h: number } | null>(null);
  return (
    <View pointerEvents="none" onLayout={(e) => setSz({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {sz ? MORE_COLORS.map((c) => <View key={c} style={{ position: 'absolute', left: 0, top: 0 }}><Embers w={sz.w} h={sz.h * 0.75} color={c} n={3} /></View>) : null}
    </View>
  );
}

/* ---------- 2-16… испытание 3: чужое чувство ---------- */
/** Колба: две капли падают и смешиваются в цвет сложного чувства */
function Flask({ a, b, size, mix }: { a: string; b: string; size: number; mix?: boolean }) {
  const m = useRef(new Animated.Value(mix ? 0 : 1)).current;
  const bub = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => { if (mix) Animated.timing(m, { toValue: 1, duration: 1400, delay: 300, easing: Easing.inOut(Easing.cubic), useNativeDriver: nat }).start(); }, [mix]);
  useEffect(() => {
    const ls = bub.map((v, i) => Animated.loop(Animated.sequence([Animated.delay(i * 700), Animated.timing(v, { toValue: 1, duration: 2100, easing: Easing.out(Easing.quad), useNativeDriver: nat }), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: nat })])));
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, []);
  const w = size * 0.7, H = size * 0.8;
  const id = a.slice(1) + b.slice(1);
  /* координаты колбы в рисунке: viewBox 0 -8 70 86 */
  const Y = (u: number) => size - H + ((u + 8) / 86) * H, X = (u: number) => (u / 70) * w;
  return (
    <View style={{ width: w, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      {/* капли падают (слой без текста) */}
      {[a, b].map((c, i) => (
        <Animated.View key={i} style={{ position: 'absolute', top: 0, left: w / 2 - 12 + (i ? 14 : -14), opacity: m.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: m.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.55] }) }] }}>
          <Drop size={22} color={c} />
        </Animated.View>
      ))}
      <Svg width={w} height={H} viewBox="0 -8 70 86">
        <Defs>
          <LinearGradient id={'lq' + id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={a} stopOpacity={1} /><Stop offset="1" stopColor={b} stopOpacity={1} /></LinearGradient>
          <RadialGradient id={'gw' + id} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={a} stopOpacity={0.45} /><Stop offset="1" stopColor={b} stopOpacity={0} /></RadialGradient>
          <LinearGradient id={'gl' + id} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#ffffff" stopOpacity={0.14} /><Stop offset="0.45" stopColor="#ffffff" stopOpacity={0.03} /><Stop offset="1" stopColor="#ffffff" stopOpacity={0.1} /></LinearGradient>
        </Defs>
        {/* тень и свечение жидкости */}
        <Ellipse cx={35} cy={74} rx={26} ry={3.2} fill="#000" opacity={0.4} />
        <Ellipse cx={35} cy={52} rx={40} ry={26} fill={`url(#gw${id})`} />
        {/* стекло */}
        <Path d="M27 2 H43 V22 C58 28 66 40 66 50 A31 20 0 0 1 4 50 C4 40 12 28 27 22 Z" fill={`url(#gl${id})`} />
        {/* жидкость, поверхность с мениском */}
        <Path d="M6.5 46 C12 43 58 43 63.5 46 C65 48 66 49 66 50 A31 20 0 0 1 4 50 C4 49 5 48 6.5 46 Z" fill={`url(#lq${id})`} opacity={0.92} />
        <Ellipse cx={35} cy={45.2} rx={28.6} ry={2.6} fill={a} opacity={0.75} />
        <Ellipse cx={35} cy={45.2} rx={28.6} ry={2.6} fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={0.7} />
        <Path d="M27 2 H43 V22 C58 28 66 40 66 50 A31 20 0 0 1 4 50 C4 40 12 28 27 22 Z" fill="none" stroke="rgba(246,234,214,0.7)" strokeWidth={1.4} />
        {/* блики */}
        <Path d="M12 46 C12 38 18 31 26 27" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d="M30.5 5 V20" stroke="#ffffff" strokeOpacity={0.28} strokeWidth={1.6} strokeLinecap="round" />
        <Path d="M56 58 C53 63 47 66 41 67" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        {/* горлышко и пробка */}
        <Rect x={25} y={1.5} width={20} height={3} rx={1.5} fill="rgba(246,234,214,0.6)" />
        <Path d="M28 -7 H42 L41 2 H29 Z" fill="#8f5f34" />
        <Rect x={28} y={-7} width={14} height={2.4} rx={1} fill="#b98250" />
        <Path d="M31 -4 V1 M35 -4 V1 M39 -4 V1" stroke="#6d4524" strokeWidth={0.7} />
      </Svg>
      {/* пузырьки поднимаются к поверхности (слой без текста) */}
      {bub.map((v, i) => (
        <Animated.View key={'b' + i} pointerEvents="none" style={{ position: 'absolute', left: X([24, 38, 47][i]), top: Y(62), width: [5, 4, 6][i], height: [5, 4, 6][i], borderRadius: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)', backgroundColor: 'rgba(255,255,255,0.18)',
          opacity: v.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Y(46) - Y(62)] }) }] }} />
      ))}
    </View>
  );
}
/** «Рецепт» (спека 30.11): лицо сложной карты, описание скрыто; выбрать две капли → карта переворачивается; потом «Узнаёшь в себе?» */
function RecipeScreen({ c, id, kick, house, bg, top, reply, leave, foot, onSolved }: {
  c: Complex; id: string; kick: string; house?: Story['h']; bg?: string; top?: React.ReactNode; reply?: string; leave: () => void;
  foot: (ready: boolean) => React.ReactNode; onSolved?: () => void;
}) {
  const a = useStore().rooms.emo!.a;
  /* вход и возврат назад — рецепт заново */
  useEffect(() => { emoSet((x) => { if (x.a.recipe) delete x.a.recipe[id]; if (x.a.me) delete x.a.me[id]; x.a.aboutMe = (x.a.aboutMe || []).filter((q) => q !== id); }); }, [id]);
  const [pick, setPick] = useState<EmoId[]>([]);
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState('');
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(false);
  const me = a.me?.[id];
  const sh = useShake();
  const { W, cw, ch } = useCardSize(1.1);
  const color = EMO_BY[c.mix[0]].color;
  const finish = (first: boolean, t: string) => {
    emoSet((x) => { x.a.recipe = { ...(x.a.recipe || {}), [id]: first }; });
    onSolved?.();
    setHint(t); setOpen(true);
    setTimeout(() => setFlip(true), 800);
  };
  const tap = (q: EmoId) => {
    if (open) return;
    if (pick.includes(q)) { setPick(pick.filter((x) => x !== q)); return; }
    const p = [...pick, q];
    setPick(p);
    if (p.length < 2) return;
    const hit = p.filter((x) => c.mix.includes(x)).length;
    if (hit === 2) { buzz(true); finish(tries === 0, 'Точно. Карта перевернулась.'); return; }
    buzz(false); sh.run(); setFlash(p); setTimeout(() => setFlash([]), 650);
    if (tries === 0) { setTries(1); setHint(hit === 1 ? 'Одна капля верная. Ищи вторую!' : 'Обе мимо. Перечитай пример на карте!'); setTimeout(() => setPick([]), 420); return; }
    finish(false, 'Вот из чего оно сложено.');
  };
  const setMe = (v: number) => emoSet((x) => {
    x.a.me = { ...(x.a.me || {}), [id]: v as 0 | 1 };
    const l = (x.a.aboutMe || []).filter((q) => q !== id);
    x.a.aboutMe = v === 0 ? [...l, id] : l;
  });
  return (
    <Shell leave={leave} house={house} bg={bg} kick={kick} foot={foot(flip && me != null)}>
      {top}
      <PlayCard w={cw} h={ch} color={color} labels={[c.conflict ? 'две противоположности' : 'сложное чувство', 'из двух чувств']} name={c.name}
        open={open} flipped={flip} trace={me != null ? ME[me] : undefined} front={<ComplexFront c={c} hideDesc={!open} />} back={<ComplexBack c={c} />} />
      {hint ? <View style={{ alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, backgroundColor: bg ? 'rgba(10,8,6,0.72)' : 'transparent' }}><Hint t={hint} ok={open} /></View> : null}
      {flip && me != null && reply ? <Say l={{ who: 'virgilia', t: reply }} /> : null}
      <Spacer />
      <View style={{ gap: 8, padding: bg ? 12 : 0, borderRadius: 22, backgroundColor: bg ? 'rgba(10,8,6,0.72)' : 'transparent' }}>
        {!flip ? (
          <>
            <Q t="Из каких двух чувств оно сложено?" />
            <Meta style={{ textAlign: 'center' }}>Подсказка — пример на карте</Meta>
            <Animated.View style={sh.style}><DropGrid W={W - (bg ? 24 : 0)} sel={pick} good={open ? c.mix : undefined} off={open} flash={flash} onTap={tap} /></Animated.View>
          </>
        ) : (
          <>
            <Q t="Узнаёшь в себе?" />
            <Chips opts={ME} value={me} color={color} onPick={setMe} />
          </>
        )}
      </View>
    </Shell>
  );
}
function StoryStep({ i, next, leave }: { i: number } & Nav) {
  const st = STORIES[i];
  /* вход и возврат назад — история заново */
  useEffect(() => { emoSet((x) => { delete x.a.story[st.id]; if (x.a.storyHit) delete x.a.storyHit[st.id]; }); }, [st.id]);
  const [miss, setMiss] = useState<number | null>(null);
  const [res, setRes] = useState<boolean | null>(null);
  const [read, setRead] = useState(1);
  const t0 = useRef(Date.now());
  const open = res != null;
  const pick = (k: number) => {
    if (open) return;
    if (k === st.right) { buzz(true); setRes(miss == null); emoSet((x) => { x.a.story[st.id] = miss == null; (x.a.storyHit ||= {})[st.id] = true; x.a.ms.push(Date.now() - t0.current); }); return; }
    buzz(false);
    if (miss == null) { setMiss(k); return; }
    setRes(false); emoSet((x) => { x.a.story[st.id] = false; x.a.ms.push(Date.now() - t0.current); });
  };
  const reading = read < st.text.length;
  const H = HOUSE_THEME[st.h];
  const name = st.opts[st.right];
  const kick = `чужое чувство · ${i + 1} из ${STORIES.length} · ${st.who}`;
  if (open) {
    const c = COMPLEX.find((x) => x.name.toLowerCase() === name.toLowerCase()) || { id: st.id, name: name[0].toUpperCase() + name.slice(1), mix: st.mix, face: '\n' + st.text[st.text.length - 1], why: '' };
    return (
      <RecipeScreen key={st.id} c={c} id={st.id} kick={kick} house={st.h} reply={st.reply} leave={leave}
        top={<View style={{ alignSelf: 'center' }}><Meta style={{ textAlign: 'center' }}>{res ? 'С первой попытки.' : 'Вот что она чувствовала.'} Теперь — рецепт.</Meta></View>}
        foot={(ready) => (ready ? <Button title="Дальше" onPress={next} /> : undefined)} />
    );
  }
  return (
    <Shell leave={leave} house={st.h} bg={`emo-story-${st.id}`} kick={kick} onTap={reading ? () => setRead(read + 1) : undefined}
      foot={reading ? <TapNext onPress={() => setRead(read + 1)} /> : undefined}>
      {st.text.slice(0, read).map((t, k) => <Plate key={k} t={t} />)}
      {!reading ? (
        <>
          <Spacer />
          {miss != null ? <Soft><Txt style={[T.body, { color: H.label, textAlign: 'center' }]}>{st.hint}</Txt></Soft> : null}
          <Txt style={[T.question, { textAlign: 'center' }]}>Что чувствовала Вергилия?</Txt>
          <View style={{ gap: 10 }}>
            {st.opts.map((o, k) => (
              <Pressable key={o} onPress={() => pick(k)} disabled={miss === k} accessibilityRole="button" accessibilityLabel={o}
                style={{ minHeight: 54, borderRadius: 18, justifyContent: 'center', paddingHorizontal: 18, backgroundColor: 'rgba(18,15,12,0.82)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.4)', opacity: miss === k ? 0.35 : 1 }}>
                <Txt style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 26, color: C.cream }}>{o}</Txt>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
    </Shell>
  );
}
/** сложные карты колоды, которых нет среди пяти историй — для «Хочу ещё» */
const STORY_NAMES = STORIES.map((x) => x.opts[x.right].toLowerCase());
const DECK_MORE: Complex[] = COMPLEX.filter((c) => !STORY_NAMES.includes(c.name.toLowerCase()));
/** 2-22m «Хочу ещё»: остальные сложные карты (24 смеси + 4 противоположности) тем же «Рецептом»; в счёт табло не идут */
function MoreStory({ next, leave }: Nav) {
  const [i, setI] = useState(-1);
  const c = i >= 0 ? DECK_MORE[i] : null;
  const go2 = () => { if (i + 1 >= DECK_MORE.length) { next(); return; } setI(i + 1); };
  if (!c) return (
    <Shell leave={leave} kick="испытание 3 · люди" bg="emo-2-22m" foot={<View style={{ gap: 10 }}><Pulse><Button title={`Хочу ещё · ${DECK_MORE.length} карты`} onPress={() => setI(0)} /></Pulse><Button2 title="Идём к счёту" onPress={next} /></View>}>
      <MoreGlows />
      <Spacer />
      <Say l={{ who: 'virgilia', t: 'Хочешь — полистаем дальше и узнаем, из чего сложены остальные чувства. Или идём к счёту.' }} />
      <Meta style={{ textAlign: 'center' }}>Эти карты не идут в счёт табло — только в твою коллекцию.</Meta>
    </Shell>
  );
  const add = () => emoSet((x) => { const l = x.a.extra || []; if (!l.includes(c.id)) x.a.extra = [...l, c.id]; });
  return (
    <RecipeScreen key={c.id} c={c} id={c.id} kick={`рецепт · ${i + 1} из ${DECK_MORE.length}`} leave={leave} onSolved={add}
      foot={(ready) => (ready
        ? <View style={{ gap: 6 }}><Button title={i + 1 >= DECK_MORE.length ? 'К счёту' : 'Следующее чувство'} onPress={go2} /><TextBtn title="Хватит, идём к счёту" onPress={next} /></View>
        : <TextBtn title="Хватит, идём к счёту" onPress={next} />)} />
  );
}

/* ---------- табло ---------- */
const BOARD_SET = [
  { who: 'virgilia', t: 'Эвер, считать будешь ты. Ты ни за кого.' },
  { who: 'ever', t: 'Я считаю <em>только цифры</em>. Баллы ставлю после каждого раунда.' },
] as const;
const SET_PLATE = 'Эвер выкатывает табло: две номинации — скорость и восприятие.';
/** имя игрока для табло; если не знаем — «ты» */
function playerName() { const s = get(); return (s.p.name || '').trim() || 'ты'; }
/** фон табло: свой кадр (emo-1-16 / 3-01 / 3-02), а пока нет — мастерская с табло под тканью */
function boardBg(stage: 'set' | 'speed' | 'percept') {
  const id = 'emo-' + (stage === 'set' ? '1-16' : stage === 'speed' ? '3-01' : '3-02');
  return roomArt(id) ? id : stage !== 'percept' && roomArt('emo-1-16') ? 'emo-1-16' : undefined;
}
function Board({ stage, next, leave }: { stage: 'set' | 'speed' | 'percept' } & Nav) {
  const r = useStore().rooms.emo!;
  const res = emoResult(r.a);
  const who = playerName();
  const lines = stage === 'set' ? [...BOARD_SET] : stage === 'speed'
    ? [{ who: 'ever', t: 'Номинация «Скорость»… Первое место — <em>андроид</em>!' }, { who: 'tech', t: 'Я же говорил!' }]
    : [{ who: 'ever', t: `Номинация «Восприятие»… первое место… <em>${who}</em>!` }];
  const rv = useReveal(lines.length, next);
  const done = !rv.more;
  return (
    <BackCtx.Provider value={rv.back}>
      <Shell leave={leave} kick={stage === 'set' ? 'мастерская · табло' : 'финал · табло'} bg={boardBg(stage)} onTap={done ? undefined : rv.tap}
        foot={done ? <Button title={stage === 'set' ? 'Начать соревнование' : 'Дальше'} onPress={next} /> : <TapNext onPress={rv.tap} />}>
        {stage === 'set' && !TINY ? <Plate t={SET_PLATE} /> : stage === 'percept' ? <Plate t="Техножрец молчит." /> : null}
        <Spacer />
        <Scoreboard stage={stage} you={res} />
        <Spacer />
        {lines.slice(0, rv.k).map((l, i) => <Say key={i} l={l as never} delay={i === 0 ? (stage === 'percept' ? plateEnd('Техножрец молчит.') : stage === 'set' ? (TINY ? 500 : plateEnd(SET_PLATE)) : 500) : 150} />)}
      </Shell>
    </BackCtx.Provider>
  );
}
/** Табло: две строки (скорость, восприятие), до финала — под покрывалом */
function Scoreboard({ stage, you }: { stage: 'set' | 'speed' | 'percept'; you: ReturnType<typeof emoResult> }) {
  const me = playerName();
  /* ячейка как ламповый индикатор: утопленное стекло, тёплые цифры */
  const cell = (t: string, on?: boolean, red?: boolean) => (
    <View style={{ flex: 1, minHeight: 48, borderRadius: 10, backgroundColor: '#060504', borderWidth: 1, borderColor: on ? '#f3d48a' : 'rgba(214,180,112,0.22)', borderTopColor: on ? '#f3d48a' : 'rgba(0,0,0,0.9)',
      alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, boxShadow: on ? '0px 0px 16px rgba(243,212,138,0.35)' : 'inset 0px 2px 6px rgba(0,0,0,0.8)' }}>
      <Txt style={{ fontFamily: F.sansBold, fontSize: TINY ? 15 : 18, lineHeight: 22, fontVariant: ['tabular-nums'], color: red ? '#ff6f5e' : on ? '#ffd27a' : 'rgba(246,234,214,0.85)', textAlign: 'center',
        textShadowColor: red ? 'rgba(255,90,70,0.8)' : on ? 'rgba(255,190,90,0.85)' : 'transparent', textShadowRadius: 10 }}>{t}</Txt>
    </View>
  );
  const row = (title: string, a: React.ReactNode, b: React.ReactNode) => (
    <View style={{ gap: 7 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Kicker color={GOLD} style={{ fontSize: 11, letterSpacing: 2 }}>{title}</Kicker>
        <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(214,180,112,0.25)' }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>{a}{b}</View>
    </View>
  );
  const rivet = (pos: object) => <View style={[{ position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: '#d6b470', borderWidth: 1.5, borderColor: '#7a5a2c' }, pos]} />;
  return (
    <View style={{ borderRadius: 22, padding: 4, backgroundColor: '#8a6a3a', boxShadow: '0px 20px 44px rgba(0,0,0,0.65)' }}>
      <View style={{ borderRadius: 18, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 18, gap: 14, backgroundColor: '#17110c', borderWidth: 1, borderColor: '#d6b470', overflow: 'hidden' }}>
        {/* медная табличка */}
        <View style={{ alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 3, borderRadius: 6, backgroundColor: '#2a1f14', borderWidth: 1, borderColor: '#b48a4a' }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 22, color: '#f3d9a4', letterSpacing: 1 }}>Табло</Txt>
        </View>
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[['андроид', '#d0874a'], [me, '#f3d9a4']].map(([t, c]) => (
              <View key={t} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c }} />
                <Kicker color={c} style={{ fontSize: 12.5, letterSpacing: 1.6 }}>{t}</Kicker>
              </View>
            ))}
          </View>
          {row('скорость', cell(stage === 'set' ? '—' : '0,2 с', stage !== 'set'), cell(stage === 'set' ? '—' : you.avgSec ? `${String(you.avgSec).replace('.', ',')} с` : '—'))}
        </View>
        {row('восприятие', cell(stage === 'percept' ? `4 из ${GUESS.length + LADDER_MAIN.length + STORIES.length}` : '—', false, stage === 'percept'), cell(stage === 'percept' ? `${you.total} из ${GUESS.length + LADDER_MAIN.length + STORIES.length}` : '—', stage === 'percept'))}
      </View>
      {rivet({ left: 9, top: 9 })}{rivet({ right: 9, top: 9 })}{rivet({ left: 9, bottom: 9 })}{rivet({ right: 9, bottom: 9 })}
    </View>
  );
}

/* ---------- 3-04 твой ответ андроиду ---------- */
function You({ next, leave }: Nav) {
  const a = useStore().rooms.emo!.a;
  const g = get().p.g;
  return (
    <Shell leave={leave} kick="финал" bg="emo-3-04" foot={a.you != null ? <Button title="Дальше" onPress={next} /> : undefined}>
      <Plate t="Что ты ответишь андроиду?" />
      <Spacer />
      {a.you == null ? (
        <View style={{ gap: 10 }}>
          {YOU_SAY.map((t, k) => (
            <Pressable key={k} onPress={() => emoSet((x) => { x.a.you = k; })} accessibilityRole="button" accessibilityLabel={tx(t, g)}
              style={{ borderRadius: 18, padding: 16, backgroundColor: 'rgba(18,15,12,0.86)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.45)' }}>
              <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 18 : 20, lineHeight: TINY ? 23 : 25, color: C.cream }}>{tx(t, g)}</Txt>
            </Pressable>
          ))}
        </View>
      ) : <Say l={{ who: 'you', t: YOU_SAY[a.you] }} />}
    </Shell>
  );
}

/* ---------- 3-07 что ты хочешь дарить людям ---------- */
function Gift({ next, leave }: Nav) {
  const a = useStore().rooms.emo!.a;
  const { width } = useWindowDimensions();
  const W = Math.min(width, 440) - (COMPACT ? 40 : 48);
  const cw = (W - 20) / 3;
  return (
    <Shell leave={leave} kick="финал · подарок" foot={<Button title="Дальше" disabled={a.gift == null} onPress={next} />}>
      <Say l={{ who: 'virgilia', t: 'Слушай, а ты {сам|сама} что хочешь дарить людям? Какое чувство?' }} />
      <Spacer />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {WARM.map((w, k) => {
          const on = a.gift === k;
          return (
            <Pressable key={w.name} onPress={() => emoSet((x) => { x.a.gift = k; })} accessibilityRole="button" accessibilityLabel={w.name}
              style={{ width: cw, height: cw * 1.32, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: on ? w.color + '44' : 'rgba(18,15,12,0.82)', borderWidth: on ? 2 : 1, borderColor: on ? w.color : 'rgba(214,180,112,0.35)', boxShadow: on ? `0px 0px 24px ${w.color}99` : undefined }}>
              {roomArt('emo-warm-' + k) ? <Image source={roomArt('emo-warm-' + k)} style={{ width: cw * 0.62, height: cw * 0.62 }} resizeMode="contain" /> : <Drop size={30} color={w.color} />}
              <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 17 : 19, lineHeight: 22, color: C.cream, textAlign: 'center' }}>{w.name}</Txt>
            </Pressable>
          );
        })}
      </View>
      <Spacer />
    </Shell>
  );
}

/* ---------- Эмодиплом ---------- */
function Diploma({ w }: { w: number }) {
  const s = get();
  const r = s.rooms.emo!;
  const res = emoResult(r.a);
  /* имя игрока; если его нет — строку не показываем */
  const name = (s.rooms.ktoya?.res?.name || s.p.name || '').trim();
  const k = w / 320;
  const h = w * 4 / 3; // фон-пергамент 3:4 (Nano Banana): рамка, капли в углах, печать справа внизу
  const INK = '#3b2614', VIO = '#6b3f8a', SUB = '#6a4e30';
  const dots = (n: number, of: number, c: string) => (
    <View style={{ flexDirection: 'row', gap: 3 * k, alignItems: 'center' }}>
      {Array.from({ length: of }, (_, q) => <View key={q} style={{ width: 7 * k, height: 7 * k, borderRadius: 4 * k, backgroundColor: q < n ? c : 'transparent', borderWidth: 1, borderColor: q < n ? c : 'rgba(90,65,40,0.45)' }} />)}
      <Txt style={{ fontFamily: F.sansBold, fontSize: 11 * k, lineHeight: 14 * k, color: VIO, marginLeft: 3 * k }}>{n}/{of}</Txt>
    </View>
  );
  const row = (t: string, sub: string, n: number, first: number, of: number, c: string) => (
    <View style={{ gap: 1 * k }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 19 * k, lineHeight: 23 * k, color: INK }}>{t}</Txt>
        {dots(n, of, c)}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Txt style={{ fontFamily: F.sans, fontSize: 10 * k, lineHeight: 13 * k, color: SUB }}>{sub}</Txt>
        <Txt style={{ fontFamily: F.sans, fontSize: 10 * k, lineHeight: 13 * k, color: SUB }}>с 1-й попытки: {first}</Txt>
      </View>
    </View>
  );
  const rule = <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * k, marginVertical: 3 * k }}><View style={{ flex: 1, height: 1, backgroundColor: '#b8924f' }} /><View style={{ width: 5 * k, height: 5 * k, transform: [{ rotate: '45deg' }], backgroundColor: '#b8924f' }} /><View style={{ flex: 1, height: 1, backgroundColor: '#b8924f' }} /></View>;
  return (
    <View style={{ width: w, height: h, borderRadius: 8 * k, overflow: 'hidden', boxShadow: '0px 22px 54px rgba(0,0,0,0.6)' }}>
      <Image source={ART.room['emo-diploma']} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }} resizeMode="cover" />
      {/* верх: заголовок, имя, три навыка */}
      <View style={{ position: 'absolute', left: 34 * k, right: 34 * k, top: 30 * k, gap: 5 * k }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 9 * k, lineHeight: 12 * k, letterSpacing: 2, color: '#8a6a3a', textAlign: 'center' }}>ОБИТЕЛЬ · ЭПИЗОД 2 · № {islandNo(name + (r.doneAt || ''))}</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 40 * k, lineHeight: 44 * k, color: INK, textAlign: 'center', textShadowColor: 'rgba(255,255,255,0.6)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } }}>Эмодиплом</Txt>
        {name ? <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 21 * k, lineHeight: 25 * k, color: VIO, textAlign: 'center' }}>{name}</Txt> : null}
        {rule}
        {row('Краски', 'узнаю чувство по описанию', res.colorsAll, res.colors, 8, '#c9892f')}
        {row('Громкость', 'слышу силу чувства', res.loudAll, res.loud, LADDER_MAIN.length, '#c0503e')}
        {row('Люди', 'понимаю другого', res.peopleAll, res.people, 5, VIO)}
        {rule}
      </View>
      {/* низ слева: подарок, девиз, фиолетовая роспись; справа — печать с фона */}
      <View style={{ position: 'absolute', left: 34 * k, width: 160 * k, bottom: 42 * k, gap: 4 * k }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 9 * k, lineHeight: 12 * k, letterSpacing: 1.6, color: '#8a6a3a' }}>ДАРЮ ЛЮДЯМ</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 24 * k, lineHeight: 27 * k, color: VIO }}>{res.gift || '…'}</Txt>
        <Txt style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 13 * k, lineHeight: 17 * k, color: SUB }}>«{MOTTO}»</Txt>
        <Svg width={130 * k} height={44 * k} viewBox="0 0 130 44" style={{ marginTop: 4 * k }}>
          <Path d="M6 30 C10 12 18 6 22 12 C26 18 16 34 12 36 C9 37 12 26 20 22 C28 18 30 30 36 28 C42 26 40 16 46 16 C52 16 48 30 54 30 C60 30 60 18 66 20 C72 22 66 32 74 31 C82 30 84 14 90 12 C94 11 92 24 86 30 C82 34 96 26 104 24 C112 22 118 22 124 20" fill="none" stroke="#5a2f8a" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M14 40 C40 36 80 38 120 33" fill="none" stroke="#5a2f8a" strokeWidth={1.2} strokeLinecap="round" opacity={0.8} />
        </Svg>
      </View>
    </View>
  );
}
function DiplomaStep({ next, leave }: Nav) {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width - 48, 340, height * 0.48);
  return (
    <Shell leave={leave} kick="финал · Эмодиплом" bg="emo-3-08" foot={<Button title="Получить диплом" onPress={next} />}>
      <Say l={{ who: 'virgilia', t: 'Держи. Это твой Эмодиплом — с моей печатью.' }} />
      <Spacer />
      <Floaty delay={600} style={{ alignItems: 'center' }}><Diploma w={w} /></Floaty>
      <Spacer />
    </Shell>
  );
}

/* ---------- итоги-сторис ---------- */
const SW = 342, SH = 608;
/** звёзды фона итогов: x, y (доли), радиус, прозрачность — постоянные, чтобы картинка не прыгала */
const STARS: [number, number, number, number][] = Array.from({ length: 46 }, (_, q) => { const h = (n: number) => { const v = Math.sin(q * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }; return [h(1), h(2), 0.4 + h(3) * 1.1, 0.15 + h(4) * 0.45]; });
const WRAPS = ['palette', 'loud', 'people', 'diploma', 'invite'] as const;
const LOUD_WORD = ['шёпотом', 'вполголоса', 'на весь дом'];
function Post({ w }: { w: (typeof WRAPS)[number] }) {
  const s = get();
  const a = s.rooms.emo!.a;
  const res = emoResult(a);
  const head = (_t: string) => (
    <View style={{ position: 'absolute', left: 24, right: 24, top: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {/* знак Обители, как на врапах «Кто я?» */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Svg width={20} height={20}><ObitelMark cx={10} cy={10} size={20} /></Svg><Kicker color={C.cream} style={{ fontSize: 11, letterSpacing: 1.8 }}>обитель · духи чувств</Kicker></View>
    </View>
  );
  const often = a.often ? EMO_BY[a.often] : null;
  /* «Мой рецепт»: первая отмеченная «это про меня» история, иначе светлая грусть */
  const mineSt = STORIES.find((x) => (a.aboutMe || []).includes(x.id)) || STORIES[STORIES.length - 1];
  const ang = a.ladder.anger, joy = a.ladder.joy;
  const motto = '';
  const art = roomArt('emo-wrap-' + w);
  return (
    <View style={{ width: SW, height: SH, borderRadius: 26, overflow: 'hidden', backgroundColor: '#120d18' }}>
      {art ? <Image source={art} resizeMode="cover" style={{ position: 'absolute', width: SW, height: SH, opacity: w === 'loud' ? 0.35 : 1 }} /> : null}
      <Svg width={SW} height={SH} style={{ position: 'absolute' }}><Defs><LinearGradient id={'wd' + w} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0c0910" stopOpacity={0.6} /><Stop offset="0.5" stopColor="#0c0910" stopOpacity={0.5} /><Stop offset="0.75" stopColor="#0c0910" stopOpacity={0.15} /><Stop offset="1" stopColor="#0c0910" stopOpacity={0} /></LinearGradient></Defs><Rect width={SW} height={SH} fill={`url(#wd${w})`} /></Svg>
      <Svg width={SW} height={SH} style={{ position: 'absolute', opacity: art ? 0.5 : 1 }}><Defs><RadialGradient id={'wp' + w} cx="50%" cy="45%" r="70%"><Stop offset="0" stopColor={often?.color || '#8a62c8'} stopOpacity={0.4} /><Stop offset="1" stopColor="#120d18" stopOpacity={0} /></RadialGradient></Defs><Rect width={SW} height={SH} fill={`url(#wp${w})`} /></Svg>
      {/* звёздная пыль (слой без текста) */}
      <Svg pointerEvents="none" width={SW} height={SH} style={{ position: 'absolute' }}>
        {STARS.map(([x, y, r, o], q) => <Circle key={q} cx={x * SW} cy={y * SH} r={r} fill="#f6ead6" opacity={o} />)}
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 10, bottom: 10, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(201,168,106,0.5)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 15, right: 15, top: 15, bottom: 15, borderRadius: 14, borderWidth: 0.5, borderColor: 'rgba(201,168,106,0.25)' }} />
      {[{ left: 6, top: 6 }, { right: 6, top: 6 }, { left: 6, bottom: 6 }, { right: 6, bottom: 6 }].map((st, q) => <View key={q} pointerEvents="none" style={[{ position: 'absolute', width: 8, height: 8, transform: [{ rotate: '45deg' }], backgroundColor: '#c9a86a' }, st]} />)}
      {head(w === 'palette' ? 'моя палитра' : w === 'loud' ? 'мой радар' : w === 'people' ? 'люди' : w === 'diploma' ? 'эмодиплом' : 'приглашение')}
      <View style={{ position: 'absolute', left: 24, right: 24, top: 70, bottom: 40, gap: 14 }}>
        {w === 'palette' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.cream }}>Чаще всего во мне живёт — <Txt style={{ color: often?.color }}>{often?.name.toLowerCase() || '…'}</Txt></Txt>
          <View style={{ alignItems: 'center', marginTop: 8 }}><Wheel size={250} on={a.often} /></View>
          {/* строки «реже всего» и «прячу» убраны — на арте они ложатся на краски */}
        </>) : null}
        {w === 'loud' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.cream }}>{motto || 'Мой радар чувств'}</Txt>
          {/* одна лесенка: самое громкое из отмеченных чувств (при равенстве — первое) */}
          {(() => {
            const id = LADDER_MAIN.reduce((b, x) => ((a.ladder[x] ?? -1) > (a.ladder[b] ?? -1) ? x : b), LADDER_MAIN[0]);
            const e = EMO_BY[id], l = a.ladder[id];
            return (
              <View style={{ gap: 16, marginTop: 6 }}>
                <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 31, color: C.cream }}>
                  {e.name}{l != null ? <> у меня звучит как <Txt style={{ fontFamily: F.serifItalic, color: e.color }}>{e.steps[l]}</Txt></> : null}
                </Txt>
                <View style={{ alignItems: 'center' }}><Steps3 color={e.color} words={e.steps} lit grad h={215} level={l ?? undefined} /></View>
              </View>
            );
          })()}
        </>) : null}
        {w === 'people' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 76, lineHeight: 80, color: '#d9bdff', textShadowColor: 'rgba(170,120,255,0.75)', textShadowRadius: 18 }}>{res.people} из 5</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 35, color: C.cream }}>чужих чувств я угадал{s.p.g === 'f' ? 'а' : s.p.g === 'n' ? '(а)' : ''} с первого раза</Txt>
          {art ? null : <View style={{ alignItems: 'center', marginTop: 6 }}><Flask a={EMO_BY[mineSt.mix[0]].color} b={EMO_BY[mineSt.mix[1]].color} size={150} /></View>}
          <View style={{ marginTop: 18, gap: 6, padding: 16, borderRadius: 16, backgroundColor: 'rgba(12,9,16,0.6)', borderWidth: 1, borderColor: 'rgba(201,168,106,0.45)' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 17, letterSpacing: 1.6, color: '#c8a2ff' }}>МОЙ РЕЦЕПТ ЧУВСТВА</Txt>
            {/* формула читается слева направо: чувство + чувство = смесь; знаки отдельным шрифтом и цветом */}
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 10 }}>
              <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 34, color: EMO_BY[mineSt.mix[0]].color }}>{EMO_BY[mineSt.mix[0]].name.toLowerCase()}</Txt>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 30, lineHeight: 34, color: C.peach }}>+</Txt>
              <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 34, color: EMO_BY[mineSt.mix[1]].color }}>{EMO_BY[mineSt.mix[1]].name.toLowerCase()}</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 30, lineHeight: 34, color: C.peach }}>=</Txt>
              {/* статичный градиент: цвет первого чувства → цвет второго */}
              <Svg width={250} height={40} accessibilityLabel={mineSt.opts[mineSt.right]}>
                <Defs><LinearGradient id="mixfill" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={EMO_BY[mineSt.mix[0]].color} /><Stop offset="1" stopColor={EMO_BY[mineSt.mix[1]].color} /></LinearGradient></Defs>
                <SvgText x={0} y={30} fontFamily={F.serif} fontSize={32} fill="url(#mixfill)">{mineSt.opts[mineSt.right]}</SvgText>
              </Svg>
            </View>
          </View>
        </>) : null}
        {w === 'diploma' ? <View style={{ alignItems: 'center', marginTop: 20 }}><Diploma w={290} /></View> : null}
        {w === 'invite' ? (
          <View style={{ alignItems: 'center', gap: 20, marginTop: art ? 0 : 50 }}>
            {art ? null : <Flacon size={220} />}
            <Txt style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 44, color: C.cream, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 10 }}>А ты различаешь{'\n'}<Txt style={{ fontFamily: F.serifItalic, color: '#d9bdff', textShadowColor: 'rgba(170,120,255,0.9)', textShadowRadius: 18 }}>свои чувства?</Txt></Txt>
            <View style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, backgroundColor: 'rgba(240,150,110,0.16)', borderWidth: 1.5, borderColor: C.peach, boxShadow: '0px 0px 18px rgba(240,150,110,0.45)' }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 21, color: C.peach, textAlign: 'center' }} numberOfLines={1} adjustsFontSizeToFit>пройди «Духи чувств» в Обители</Txt>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
function Wrap({ w, next, leave }: { w: (typeof WRAPS)[number] } & Nav) {
  const [k, setK] = useState(1);
  const ref = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const share = async () => {
    if (Platform.OS === 'web') {
      const shot = await captureFrameWeb(ref.current, { w: SW, h: SH }, `obitel-emo-${w}`);
      if (!shot) { toast('Не получилось сохранить картинку'); return; }
      track('emo_share', { w });
      if (canShareFiles([shot.file])) { await shareFilesWeb([shot.file], 'Духи чувств · Обитель'); return; }
      downloadWeb(shot.url, `obitel-emo-${w}`); toast('Картинка сохранена — добавь её в сторис'); return;
    }
    track('emo_share', { w });
    await shareAny(g('Я {прошёл|прошла} «Духи чувств» в Обители. А ты различаешь свои чувства?'));
  };
  const last = w === 'invite';
  const gift = async () => { const out = await shareAny(`Дарю тебе ключ Обители — эпизод «Кто я?», сразу в бар, без регистрации. ${GIFT_URL}`); if (out === 'copied') toast('Ссылка скопирована'); };
  const foot = last
    ? <><Button title="Подарить ключ другу" icon={<KeyIcon size={18} color={C.night} />} onPress={gift} /><TextBtn title="Готово" onPress={next} /></>
    : <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Button2 title="Поделиться" icon={<ShareIcon size={18} color={C.cream} />} onPress={share} /></View><View style={{ flex: 1 }}><Button title="Дальше" onPress={next} /></View></View>;
  return (
    <Shell leave={leave} kick="итоги" foot={foot}>
      <StoryBar i={WRAPS.indexOf(w)} n={WRAPS.length} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setK(Math.min(1, width / SW, height / SH)); }}>
        <View style={{ width: SW * k, height: SH * k }}>
          <View ref={ref} collapsable={false} style={{ width: SW, height: SH, transformOrigin: 'left top', transform: [{ scale: k }] }}><Post w={w} /></View>
        </View>
      </View>
    </Shell>
  );
}
