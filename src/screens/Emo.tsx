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
  EFRAMES, EMO, EMO_BY, GUESS, LADDER_MAIN, LADDER_MORE, LEVELS, MOTTO, STORIES, WARM, YOU_SAY, emoResult, islandNo, missHint,
  type EmoFrame, type EmoId,
} from '../content/rooms/emo';
import { emoSet, finishEmo, get, go, useStore } from '../state/store';
import { track } from '../state/track';
import { tx } from '../content/text';
import { Button, Button2, Kicker, g, Meta, Rich, Spacer, TextBtn, Txt, toast } from '../ui/kit';
import { Share as ShareIcon, Key as KeyIcon } from '../ui/icons';
import { Floaty } from '../ui/hero';
import { roomArt } from '../objects/room';
import { BackCtx, Big, FrameCtx, Glow2, Plate, Say, Shell, Soft, StoryBar, TapNext, plateEnd, sayDur, useReveal } from './Room';
import { GIFT_URL, canShareFiles, captureFrameWeb, downloadWeb, shareAny, shareFilesWeb } from '../state/share';

const nat = Platform.OS !== 'web';
const GOLD = '#d6b470';
const VIOLET = HOUSE_THEME.virgilia.label;
const buzz = (ok: boolean) => { if (nat) Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); };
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
    case 'more': return <More next={next} leave={leave} />;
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
    <Shell leave={leave} kick="акт I · эпизод 2" bg="emo-1-01" foot={<Button title="Открыть" onPress={next} />}>
      <Floaty delay={150}>
        <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 44 : COMPACT ? 50 : 56, lineHeight: TINY ? 48 : COMPACT ? 54 : 60, color: '#efe0ff', textAlign: 'center', textShadowColor: 'rgba(190,150,255,0.6)', textShadowRadius: 22 }}>Духи чувств</Txt>
      </Floaty>
      <Spacer />
      {roomArt('emo-1-01') ? null : <View style={{ alignItems: 'center' }}><Flacon size={sz} /></View>}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {EMO.map((e, k) => <Floaty key={e.id} delay={500 + k * 120}><Drop size={18} color={e.color} /></Floaty>)}
      </View>
      <Spacer />
      <Soft delay={1300}>
        <Txt style={[T.body, { color: C.cream, textAlign: 'center', fontSize: 18, lineHeight: 25 }]}>Чувства — это дверь к людям.{'\n'}Кто различает свои, понимает и других.</Txt>
      </Soft>
    </Shell>
  );
}

/* ---------- 1-02…04 что ты унесёшь ---------- */
function Promise({ f, next, leave }: { f: Extract<EmoFrame, { t: 'promise' }> } & Nav) {
  const { height } = useWindowDimensions();
  const h = Math.min(260, height * 0.3);
  const last = f.n === 3;
  return (
    <Shell leave={leave} kick={f.kick} bg={`emo-1-0${f.n + 1}`} foot={<Button title={last ? 'Войти' : 'Дальше →'} icon={last ? <KeyIcon size={18} color={C.night} /> : undefined} onPress={next} />}>
      <Spacer />
      <View style={{ height: h, alignItems: 'center', justifyContent: 'center' }}>
        {f.n === 1 ? <FogDrops w={Math.min(320, h * 1.3)} /> : f.n === 2 ? <Steps3 color="#e2523f" words={['раздражение', 'гнев', 'ярость']} lit h={h * 0.8} /> : <Flask a="#f2c94c" b="#5b84dc" size={h * 0.85} mix />}
      </View>
      <Floaty delay={250} style={{ gap: 8 }}>
        <Rich s={f.title} style={T.display} accent={{ fontSize: T.display.fontSize, color: '#c8a2ff' }} />
        <Txt style={[T.body, { color: C.text2, fontSize: 17, lineHeight: 24 }]}>{f.text}</Txt>
      </Floaty>
      <Spacer />
    </Shell>
  );
}
/** восемь капель выходят из тумана по очереди */
function FogDrops({ w }: { w: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.timing(a, { toValue: 8, duration: 6400, easing: Easing.linear, useNativeDriver: false })); l.start(); return () => l.stop(); }, []);
  const [k, setK] = useState(0);
  useEffect(() => { const id = a.addListener(({ value }) => setK(Math.floor(value))); return () => a.removeListener(id); }, []);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: w + 36, justifyContent: 'center', gap: 14, padding: 18, borderRadius: 26, backgroundColor: 'rgba(10,8,6,0.78)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.3)' }}>
      {EMO.map((e, i) => <Drop key={e.id} size={w / 6} color={i === k ? e.color : undefined} dim={i !== k} />)}
    </View>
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

/* ---------- 2-02 испытание 1: угадай чувство ---------- */
function Guess({ next, leave }: Nav) {
  const a = useStore().rooms.emo!.a;
  const all = a.guess.length >= GUESS.length;
  /* номер карты держим локально: ответ сразу пишется в стор, а карта должна остаться открытой до «Дальше» */
  const [k, setK] = useState(Math.min(a.guess.length, GUESS.length - 1));
  const right = GUESS[k];
  const [miss, setMiss] = useState<EmoId | null>(null);
  const [res, setRes] = useState<0 | 1 | 2 | null>(all ? (a.guess[GUESS.length - 1] as 0 | 1 | 2) : null);
  const t0 = useRef(Date.now());
  const shake = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const W = Math.min(width, 440) - (COMPACT ? 40 : 48);
  const pick = (id: EmoId) => {
    if (res != null) return;
    if (id === right) {
      buzz(true);
      const v = miss ? 1 : 0;
      setRes(v);
      emoSet((x) => { x.a.guess[k] = v; x.a.ms.push(Date.now() - t0.current); });
      return;
    }
    buzz(false);
    Animated.sequence([0, 1, -1, 1, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: nat }))).start();
    if (!miss) { setMiss(id); return; }
    setRes(2);
    emoSet((x) => { x.a.guess[k] = 2; x.a.ms.push(Date.now() - t0.current); });
  };
  const go2 = () => {
    if (k + 1 >= GUESS.length) { next(); return; }
    setMiss(null); setRes(null); t0.current = Date.now(); setK(k + 1);
    if (all) emoSet((x) => { x.a.guess = x.a.guess.slice(0, k + 1); });
  };
  const e = EMO_BY[right];
  const open = res != null;
  const cw = Math.min(W, 300);
  return (
    <Shell leave={leave} kick={`краски · ${k + 1} из 8`} foot={open ? <Button title={k + 1 >= GUESS.length ? 'Дальше' : 'Следующее чувство'} onPress={go2} /> : undefined}>
      <EmoCard key={k} e={e} open={open} w={cw} />
      {miss && !open ? <Plate key={'m' + miss} t={missHint(miss, right)} /> : null}
      {open ? <Soft><Txt style={[T.caption, { textAlign: 'center', color: C.text2 }]}>{res === 0 ? 'С первой попытки.' : res === 1 ? 'Со второй попытки.' : `Это была ${e.name.toLowerCase()}.`}  Андроид: 0,2 с.</Txt></Soft> : null}
      <Spacer />
      <Animated.View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
        {EMO.map((x) => {
          const isRight = open && x.id === right, wrong = miss === x.id;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.name} onPress={() => pick(x.id)} disabled={open || wrong}
              style={{ width: (W - 24) / 4, minHeight: 78, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8,
                backgroundColor: isRight ? x.color + '33' : 'rgba(18,15,12,0.78)', borderWidth: isRight ? 1.5 : 1, borderColor: isRight ? x.color : 'rgba(214,180,112,0.32)', opacity: wrong ? 0.35 : 1,
                boxShadow: isRight ? `0px 0px 18px ${x.color}88` : '0px 6px 14px rgba(0,0,0,0.35)' }}>
              <Drop size={24} color={isRight ? x.color : undefined} />
              <Txt style={{ fontFamily: F.sansSemi, fontSize: TINY ? 11 : 12, lineHeight: 15, color: C.cream, textAlign: 'center' }} numberOfLines={1}>{x.name}</Txt>
            </Pressable>
          );
        })}
      </Animated.View>
    </Shell>
  );
}
/** Карта чувства: в тумане — серая, описание видно, название скрыто; открытая — цвет растекается кругом от центра */
function EmoCard({ e, open, w }: { e: (typeof EMO)[number]; open: boolean; w: number }) {
  const spread = useRef(new Animated.Value(open ? 1 : 0)).current;
  const fog = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (open) Animated.timing(spread, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: nat }).start(); }, [open]);
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(fog, { toValue: 1, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }), Animated.timing(fog, { toValue: 0, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: nat })])); l.start(); return () => l.stop(); }, []);
  const h = w * 0.82;
  const frame = open ? e.color : 'rgba(214,180,112,0.55)';
  const corner = (st: object) => <View style={[{ position: 'absolute', width: 8, height: 8, transform: [{ rotate: '45deg' }], backgroundColor: frame }, st]} />;
  return (
    <View style={{ alignSelf: 'center', width: w, height: h, borderRadius: 22, overflow: 'hidden', backgroundColor: '#15110d', borderWidth: 1.5, borderColor: open ? e.color : 'rgba(214,180,112,0.5)', boxShadow: open ? `0px 0px 38px ${e.color}88` : '0px 16px 36px rgba(0,0,0,0.55)' }}>
      {/* слой цвета (без текста): круг растёт от центра */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - w, top: h / 2 - w, width: w * 2, height: w * 2, borderRadius: w, backgroundColor: e.color, opacity: spread.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] }), transform: [{ scale: spread.interpolate({ inputRange: [0, 1], outputRange: [0.05, 1] }) }] }} />
      {/* туман: два медленных облака, рассеиваются, когда карта открыта (слой без текста) */}
      {[0, 1].map((k) => (
        <Animated.View key={k} pointerEvents="none" style={{ position: 'absolute', top: k ? h * 0.42 : -h * 0.1, left: -w * 0.3, width: w * 1.6, height: h * 0.7,
          opacity: open ? spread.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }) : 0.9,
          transform: [{ translateX: fog.interpolate({ inputRange: [0, 1], outputRange: k ? [w * 0.12, -w * 0.12] : [-w * 0.1, w * 0.1] }) }] }}>
          <Svg width="100%" height="100%" viewBox="0 0 160 70" preserveAspectRatio="none">
            <Defs><RadialGradient id={'fg' + k} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#cfc6bb" stopOpacity={0.2} /><Stop offset="1" stopColor="#cfc6bb" stopOpacity={0} /></RadialGradient></Defs>
            <Ellipse cx={k ? 60 : 100} cy={35} rx={70} ry={30} fill={`url(#fg${k})`} />
            <Ellipse cx={k ? 120 : 40} cy={40} rx={50} ry={22} fill={`url(#fg${k})`} />
          </Svg>
        </Animated.View>
      ))}
      {/* внутренняя рамка с уголками, как у карт колоды */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: 8, bottom: 8, borderRadius: 16, borderWidth: 1, borderColor: open ? e.color + 'aa' : 'rgba(214,180,112,0.28)' }} />
      {corner({ left: 10, top: 10 })}{corner({ right: 10, top: 10 })}{corner({ left: 10, bottom: 10 })}{corner({ right: 10, bottom: 10 })}
      <View style={{ flex: 1, paddingHorizontal: 22, paddingVertical: 20, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Drop size={30} color={open ? e.color : undefined} />
          <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: open ? '#fff6e6' : 'rgba(246,234,214,0.35)', textShadowColor: open ? e.color : 'transparent', textShadowRadius: 14 }}>{open ? e.name : '· · ·'}</Txt>
        </View>
        <Txt style={{ fontFamily: F.serif, fontSize: TINY ? 19 : 22, lineHeight: TINY ? 24 : 28, color: C.cream }}>«{e.desc}»</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: open ? e.color + '88' : 'rgba(214,180,112,0.25)' }} />
          <Kicker color={open ? e.color : C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>{open ? 'карта открыта' : 'дух чувства · в тумане'}</Kicker>
          <View style={{ flex: 1, height: 1, backgroundColor: open ? e.color + '88' : 'rgba(214,180,112,0.25)' }} />
        </View>
      </View>
    </View>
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
export function Steps3({ color, words, lit, h, level, onLevel }: { color: string; words: (string | null)[]; lit?: boolean; h: number; level?: number; onLevel?: (i: number) => void }) {
  const bw = Math.min(104, h * 0.42);
  const gid = 'st' + color.slice(1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: h }}>
      {words.map((w, i) => {
        const on = level === i, full = !!(w || lit), bh = h * (0.42 + i * 0.29);
        return (
          <Pressable key={i} disabled={!onLevel} onPress={() => onLevel?.(i)} accessibilityRole={onLevel ? 'button' : undefined} accessibilityLabel={onLevel ? LEVELS[i] : undefined}
            style={{ width: bw, height: bh, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 12, paddingHorizontal: 4,
              backgroundColor: full ? '#120d0a' : 'rgba(246,234,214,0.04)', borderWidth: on ? 2.5 : 1.5, borderColor: on ? '#fff3d6' : full ? '#c9a35a' : 'rgba(246,234,214,0.22)', borderStyle: full ? 'solid' : 'dashed',
              boxShadow: on ? `0px 0px 22px ${color}` : full ? '0px 8px 18px rgba(0,0,0,0.45)' : undefined }}>
            {full ? (
              /* светящийся столбик: снизу темнее, сверху ярче, с бликом стекла (слой без текста) */
              <Svg pointerEvents="none" width={bw} height={bh} style={{ position: 'absolute', left: 0, top: 0 }}>
                <Defs>
                  <LinearGradient id={gid + i} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={color} stopOpacity={[0.62, 0.8, 0.98][i]} /><Stop offset="1" stopColor={color} stopOpacity={[0.16, 0.28, 0.42][i]} />
                  </LinearGradient>
                  <LinearGradient id={gid + 'g'} x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#ffffff" stopOpacity={0.16} /><Stop offset="0.35" stopColor="#ffffff" stopOpacity={0} /><Stop offset="1" stopColor="#000000" stopOpacity={0.18} />
                  </LinearGradient>
                </Defs>
                <Rect width={bw} height={bh} fill={`url(#${gid}${i})`} />
                <Rect width={bw} height={bh} fill={`url(#${gid}g)`} />
                <Rect x={6} y={5} width={bw - 12} height={2} rx={1} fill="#ffffff" opacity={0.22} />
              </Svg>
            ) : null}
            <Txt style={{ fontFamily: F.serif, fontSize: (w || '').length > 10 ? (bw < 90 ? 13 : 15) : TINY ? 17 : 19, lineHeight: 22, color: '#fff6e6', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 6 }} numberOfLines={1}>{w || ''}</Txt>
            <View style={{ position: 'absolute', bottom: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(10,8,6,0.5)' }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.4, color: full ? '#f3d9a4' : 'rgba(246,234,214,0.6)' }}>{LEVELS[i].toUpperCase()}</Txt>
            </View>
            {on ? <View style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff3d6' }} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
function LadderStep({ emo, kick, next, leave }: { emo: EmoId; kick: string; next: () => void; leave: () => void }) {
  const a = useStore().rooms.emo!.a;
  const e = EMO_BY[emo];
  const seed = EMO.findIndex((x) => x.id === emo);
  const chips = useMemo(() => shuffle3([...e.steps], seed), [emo]);
  const [placed, setPlaced] = useState<string[]>(a.ladderOk[emo] != null ? [...e.steps] : []);
  const [tries, setTries] = useState(0);
  const [ok, setOk] = useState<boolean | null>(a.ladderOk[emo] ?? null);
  const shake = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();
  const t0 = useRef(Date.now());
  const put = (w: string) => {
    if (ok != null || placed.includes(w)) return;
    const p = [...placed, w];
    setPlaced(p);
    if (p.length < 3) return;
    const good = p.every((x, i) => x === e.steps[i]);
    if (good) { buzz(true); setOk(true); emoSet((x) => { x.a.ladderOk[emo] = tries === 0; x.a.ms.push(Date.now() - t0.current); }); return; }
    buzz(false);
    Animated.sequence([0, 1, -1, 1, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 70, useNativeDriver: nat }))).start();
    if (tries === 0) { setTries(1); setTimeout(() => setPlaced([]), 450); return; }
    setTimeout(() => { setPlaced([...e.steps]); setOk(false); emoSet((x) => { x.a.ladderOk[emo] = false; x.a.ms.push(Date.now() - t0.current); }); }, 450);
  };
  const lvl = a.ladder[emo];
  const words = [0, 1, 2].map((i) => placed[i] || null);
  return (
    <Shell leave={leave} kick={kick} foot={ok != null ? <Button title="Дальше" disabled={lvl == null} onPress={next} /> : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Drop size={26} color={e.color} />
        <Txt style={[T.display, { fontSize: TINY ? 30 : 34, lineHeight: TINY ? 34 : 38 }]}>{e.name}</Txt>
      </View>
      {ok == null ? <Txt style={[T.body, { color: C.text2 }]}>{tries ? 'Не тот порядок. Ещё раз: от тихого к громкому.' : 'Тапни слова по порядку: от тихого к громкому.'}</Txt>
        : <Plate key="lv" t={ok ? 'Верно. А где ты обычно бываешь? Тапни ступень.' : `Вот так: ${e.steps.join(' → ')}. А где ты обычно бываешь?`} />}
      <Spacer />
      <Animated.View style={{ alignItems: 'center', transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
        <Steps3 color={e.color} words={words} h={Math.min(230, height * 0.3)} level={lvl} onLevel={ok != null ? (i) => emoSet((x) => { x.a.ladder[emo] = i as 0 | 1 | 2; }) : undefined} />
      </Animated.View>
      <Spacer />
      {ok == null ? (
        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          {chips.map((w) => (
            <Pressable key={w} onPress={() => put(w)} disabled={placed.includes(w)} accessibilityRole="button" accessibilityLabel={w}
              style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 24, justifyContent: 'center', backgroundColor: 'rgba(18,15,12,0.8)', borderWidth: 1, borderColor: e.color, opacity: placed.includes(w) ? 0.25 : 1 }}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, lineHeight: 20, color: C.cream }}>{w}</Txt>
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
  if (i >= 0) return <LadderStep key={i} emo={LADDER_MORE[i]} kick={`ещё лесенки · ${i + 1} из 5`} next={() => (i + 1 < LADDER_MORE.length ? setI(i + 1) : next())} leave={leave} />;
  return (
    <Shell leave={leave} kick="испытание 2 · громкость" foot={<View style={{ gap: 10 }}><Button title="Дальше" onPress={next} /><Button2 title="Хочу ещё · 5 чувств" onPress={() => setI(0)} /></View>}>
      <Spacer />
      <Say l={{ who: 'virgilia', t: 'Гнев, страх и радость ты слышишь. Хочешь — пройдём ещё пять чувств. Или дальше.' }} />
      <Spacer />
    </Shell>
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
function StoryStep({ i, next, leave }: { i: number } & Nav) {
  const st = STORIES[i];
  const a = useStore().rooms.emo!.a;
  const done0 = a.story[st.id] != null;
  const [miss, setMiss] = useState<number | null>(null);
  const [res, setRes] = useState<boolean | null>(done0 ? !!a.story[st.id] : null);
  const [read, setRead] = useState(done0 ? st.text.length : 1);
  const t0 = useRef(Date.now());
  const open = res != null;
  const pick = (k: number) => {
    if (open) return;
    if (k === st.right) { buzz(true); setRes(miss == null); emoSet((x) => { x.a.story[st.id] = miss == null; x.a.ms.push(Date.now() - t0.current); }); return; }
    buzz(false);
    if (miss == null) { setMiss(k); return; }
    setRes(false); emoSet((x) => { x.a.story[st.id] = false; x.a.ms.push(Date.now() - t0.current); });
  };
  const reading = read < st.text.length;
  const H = HOUSE_THEME[st.h];
  return (
    <Shell leave={leave} house={st.h} bg={`emo-story-${st.id}`} kick={`чужое чувство · ${i + 1} из 5 · ${st.who}`} onTap={reading ? () => setRead(read + 1) : undefined}
      foot={reading ? <TapNext onPress={() => setRead(read + 1)} /> : open ? <Button title="Дальше" onPress={next} /> : undefined}>
      {!open ? st.text.slice(0, read).map((t, k) => <Plate key={k} t={t} />) : null}
      {open ? (
        <>
          {/* колба ниже лица героини на картинке и на тёмной подложке */}
          <Spacer />
          <View style={{ alignItems: 'center', gap: 6, alignSelf: 'center', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 22, backgroundColor: 'rgba(10,8,6,0.72)' }}>
            <Flask a={EMO_BY[st.mix[0]].color} b={EMO_BY[st.mix[1]].color} size={130} mix />
            <Soft delay={1500}><Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: C.cream, textAlign: 'center' }}>{st.opts[st.right][0].toUpperCase() + st.opts[st.right].slice(1)}</Txt></Soft>
            <Soft delay={1800}><Meta style={{ textAlign: 'center' }}>{EMO_BY[st.mix[0]].name.toLowerCase()} + {EMO_BY[st.mix[1]].name.toLowerCase()}</Meta></Soft>
          </View>
          <View style={{ height: 14 }} />
          <Say l={{ who: 'virgilia', t: st.reply }} delay={2300} />
        </>
      ) : null}
      {!open && !reading ? (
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

/* ---------- табло ---------- */
const BOARD_SET = [
  { who: 'virgilia', t: 'Эвер, считать будешь ты. Ты ни за кого.' },
  { who: 'ever', t: 'Я считаю <em>только цифры</em>. Баллы ставлю после каждого раунда.' },
] as const;
const SET_PLATE = 'Эвер выкатывает табло острова: две номинации — скорость и восприятие.';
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
          <Txt style={{ fontFamily: F.serif, fontSize: 15, lineHeight: 18, color: '#f3d9a4', letterSpacing: 1 }}>Табло острова</Txt>
        </View>
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[['андроид', '#d0874a'], [me, '#f3d9a4']].map(([t, c]) => (
              <View key={t} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c }} />
                <Kicker color={c} style={{ fontSize: 10.5, letterSpacing: 1.6 }}>{t}</Kicker>
              </View>
            ))}
          </View>
          {row('скорость', cell(stage === 'set' ? '—' : '0,2 с', stage !== 'set'), cell(stage === 'set' ? '—' : you.avgSec ? `${String(you.avgSec).replace('.', ',')} с` : '—'))}
        </View>
        {row('восприятие', cell(stage === 'percept' ? '4 из 16' : '—', false, stage === 'percept'), cell(stage === 'percept' ? `${you.total} из 16` : '—', stage === 'percept'))}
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
  const name = s.rooms.ktoya?.res?.name || s.p.name || 'Житель острова';
  const k = w / 320;
  const [hh, setHh] = useState(w * 1.3);
  const INK = '#3b2614', VIO = '#6b3f8a', BR = '#b8924f';
  /* шкала из точек вместо «6/8»: закрашено столько, сколько набрано */
  const dots = (n: number, of: number, c: string) => (
    <View style={{ flexDirection: 'row', gap: 3 * k, alignItems: 'center' }}>
      {Array.from({ length: of }, (_, q) => <View key={q} style={{ width: 7 * k, height: 7 * k, borderRadius: 4 * k, backgroundColor: q < n ? c : 'transparent', borderWidth: 1, borderColor: q < n ? c : 'rgba(90,65,40,0.45)' }} />)}
      <Txt style={{ fontFamily: F.sansBold, fontSize: 11 * k, lineHeight: 14 * k, color: VIO, marginLeft: 3 * k }}>{n}/{of}</Txt>
    </View>
  );
  const row = (t: string, sub: string, n: number, of: number, c: string) => (
    <View style={{ gap: 3 * k }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 20 * k, lineHeight: 24 * k, color: INK }}>{t}</Txt>
        {dots(n, of, c)}
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 11.5 * k, lineHeight: 15 * k, color: '#5a4128' }}>{sub}</Txt>
    </View>
  );
  const rule = <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * k, marginVertical: 2 * k }}><View style={{ flex: 1, height: 1, backgroundColor: BR }} /><View style={{ width: 6 * k, height: 6 * k, transform: [{ rotate: '45deg' }], backgroundColor: BR }} /><View style={{ flex: 1, height: 1, backgroundColor: BR }} /></View>;
  /* уголок-завиток рамки */
  const curl = (st: object, rot: string) => (
    <Svg width={30 * k} height={30 * k} viewBox="0 0 30 30" style={[{ position: 'absolute', transform: [{ rotate: rot }] }, st]}>
      <Path d="M2 28 V10 C2 5 5 2 10 2 H28" fill="none" stroke={BR} strokeWidth={1.6} />
      <Path d="M7 28 V13 C7 9.5 9.5 7 13 7 H28" fill="none" stroke={BR} strokeWidth={0.8} />
      <Circle cx={10} cy={10} r={2.6} fill={BR} />
    </Svg>
  );
  return (
    <View onLayout={(e) => setHh(e.nativeEvent.layout.height)} style={{ width: w, borderRadius: 10 * k, padding: 22 * k, paddingTop: 20 * k, gap: 9 * k, borderWidth: 3 * k, borderColor: BR, backgroundColor: '#efe2c4', overflow: 'hidden', boxShadow: '0px 22px 54px rgba(0,0,0,0.6)' }}>
      {/* пергамент: светлее в центре, темнее к краям, пара пятен (слой без текста) */}
      <Svg pointerEvents="none" width={w} height={hh} style={{ position: 'absolute', left: -3 * k, top: -3 * k }}>
        <Defs>
          <RadialGradient id="parch" cx="50%" cy="45%" r="70%"><Stop offset="0" stopColor="#f7ecd2" /><Stop offset="0.7" stopColor="#ead9b2" /><Stop offset="1" stopColor="#c9ab74" /></RadialGradient>
          <RadialGradient id="stain" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#a07a3e" stopOpacity={0.14} /><Stop offset="1" stopColor="#a07a3e" stopOpacity={0} /></RadialGradient>
        </Defs>
        <Rect width={w} height={hh} fill="url(#parch)" />
        <Ellipse cx={w * 0.82} cy={hh * 0.18} rx={w * 0.16} ry={w * 0.11} fill="url(#stain)" />
        <Ellipse cx={w * 0.16} cy={hh * 0.78} rx={w * 0.2} ry={w * 0.12} fill="url(#stain)" />
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: 7 * k, right: 7 * k, top: 7 * k, bottom: 7 * k, borderWidth: 1, borderColor: BR, borderRadius: 5 * k }} />
      {curl({ left: 4 * k, top: 4 * k }, '0deg')}{curl({ right: 4 * k, top: 4 * k }, '90deg')}{curl({ right: 4 * k, bottom: 4 * k }, '180deg')}{curl({ left: 4 * k, bottom: 4 * k }, '270deg')}
      <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5 * k, lineHeight: 13 * k, letterSpacing: 2, color: '#8a6a3a', textAlign: 'center' }}>ОБИТЕЛЬ · ЭПИЗОД 2 · № {islandNo(name + (r.doneAt || ''))}</Txt>
      <Txt style={{ fontFamily: F.serif, fontSize: 42 * k, lineHeight: 46 * k, color: INK, textAlign: 'center', textShadowColor: 'rgba(255,255,255,0.6)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } }}>Эмодиплом</Txt>
      <Txt style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 21 * k, lineHeight: 25 * k, color: VIO, textAlign: 'center' }}>{name}</Txt>
      {rule}
      {row('Краски', 'узнаю чувство по описанию', res.colors, 8, '#c9892f')}
      {row('Громкость', 'слышу силу чувства', res.loud, 3, '#c0503e')}
      {row('Люди', 'понимаю, что чувствует другой', res.people, 5, VIO)}
      {rule}
      <Txt style={{ fontFamily: F.serif, fontSize: 19 * k, lineHeight: 23 * k, color: INK, textAlign: 'center' }}>Дарю людям: <Txt style={{ color: VIO }}>{res.gift || '…'}</Txt></Txt>
      <Txt style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 16 * k, lineHeight: 20 * k, color: '#5a4128', textAlign: 'center' }}>«{MOTTO}»</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 * k }}>
        <View>
          <Txt style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 24 * k, lineHeight: 26 * k, color: '#4a2f6a' }}>Вергилия</Txt>
          <Svg width={110 * k} height={8 * k} viewBox="0 0 110 8"><Path d="M2 5 C20 1 40 7 60 4 S95 2 108 5" fill="none" stroke="#4a2f6a" strokeWidth={1.2} strokeLinecap="round" /></Svg>
          <Txt style={{ fontFamily: F.sans, fontSize: 9.5 * k, lineHeight: 12 * k, color: '#8a6a3a' }}>хранительница памяти острова</Txt>
        </View>
        {/* восковая печать Вергилии с лентами */}
        <Svg width={70 * k} height={78 * k} viewBox="0 0 70 78">
          <Defs><RadialGradient id="seal" cx="40%" cy="35%" r="70%"><Stop offset="0" stopColor="#b48be0" /><Stop offset="1" stopColor="#4e2675" /></RadialGradient></Defs>
          <Path d="M24 50 L16 76 L24 70 L30 76 L33 52 Z" fill="#7a4fa8" />
          <Path d="M46 50 L54 76 L46 70 L40 76 L37 52 Z" fill="#6b3f8a" />
          <G transform="translate(3 0)">
            <Path d="M32 3 L37 8 L44 6 L47 12 L54 13 L54 20 L60 24 L57 31 L61 37 L55 42 L56 49 L49 51 L46 58 L39 56 L32 61 L25 56 L18 58 L15 51 L8 49 L9 42 L3 37 L7 31 L4 24 L10 20 L10 13 L17 12 L20 6 L27 8 Z" fill="url(#seal)" />
            <Circle cx={32} cy={32} r={17} fill="none" stroke="#e7d2ff" strokeWidth={1.2} opacity={0.7} />
            <Circle cx={32} cy={32} r={21} fill="none" stroke="#2e1446" strokeWidth={0.8} opacity={0.5} />
            <SvgText x={32} y={39} fontSize={20} fontWeight="700" fill="#efe1ff" textAnchor="middle">В</SvgText>
            <Path d="M20 18 C24 14 30 13 34 14" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round" fill="none" />
          </G>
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
  const head = (t: string) => (
    <View style={{ position: 'absolute', left: 24, right: 24, top: 26, flexDirection: 'row', justifyContent: 'space-between' }}>
      <Kicker color={C.cream} style={{ fontSize: 10, letterSpacing: 1.8 }}>обитель · духи чувств</Kicker>
      <Kicker color="#c8a2ff" style={{ fontSize: 10, letterSpacing: 1.6 }}>{t}</Kicker>
    </View>
  );
  const often = a.often ? EMO_BY[a.often] : null;
  const ang = a.ladder.anger, joy = a.ladder.joy;
  const motto = ang != null && joy != null ? `Злюсь ${LOUD_WORD[ang]}. Радуюсь ${LOUD_WORD[joy]}.` : '';
  return (
    <View style={{ width: SW, height: SH, borderRadius: 26, overflow: 'hidden', backgroundColor: '#120d18' }}>
      <Svg width={SW} height={SH} style={{ position: 'absolute' }}><Defs><RadialGradient id={'wp' + w} cx="50%" cy="45%" r="70%"><Stop offset="0" stopColor={often?.color || '#8a62c8'} stopOpacity={0.4} /><Stop offset="1" stopColor="#120d18" stopOpacity={0} /></RadialGradient></Defs><Rect width={SW} height={SH} fill={`url(#wp${w})`} /></Svg>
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
          {a.rare ? <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 20, color: C.text2 }}>Реже всего замечаю — {EMO_BY[a.rare].name.toLowerCase()}.</Txt> : null}
        </>) : null}
        {w === 'loud' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.cream }}>{motto || 'Мой радар чувств'}</Txt>
          <View style={{ gap: 14, marginTop: 10 }}>
            {LADDER_MAIN.map((id) => { const e = EMO_BY[id], l = a.ladder[id]; return (
              <View key={id} style={{ gap: 6 }}>
                <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 19, color: C.cream }}>{e.name} · замечаю, когда {l != null ? e.steps[l] : '…'}</Txt>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end', height: 46 }}>{[0, 1, 2].map((q) => (
                  <View key={q} style={{ flex: 1, height: 16 + q * 14, borderRadius: 7, overflow: 'hidden', borderWidth: l === q ? 1.5 : 1, borderColor: l === q ? '#fff3d6' : 'rgba(201,163,90,0.45)', boxShadow: l === q ? `0px 0px 14px ${e.color}` : undefined, backgroundColor: e.color + (l === q ? '' : '30') }}>
                    {l === q ? <View style={{ position: 'absolute', left: 4, right: 4, top: 3, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.45)' }} /> : null}
                  </View>
                ))}</View>
              </View>
            ); })}
          </View>
        </>) : null}
        {w === 'people' ? (<>
          <Txt style={{ fontFamily: F.serif, fontSize: 64, lineHeight: 66, color: '#d9bdff', textShadowColor: 'rgba(170,120,255,0.75)', textShadowRadius: 18 }}>{res.people} из 5</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 31, color: C.cream }}>чужих чувств я понял{s.p.g === 'f' ? 'а' : s.p.g === 'n' ? '(а)' : ''} с первого раза</Txt>
          <View style={{ alignItems: 'center', marginTop: 6 }}><Flask a={EMO_BY.joy.color} b={EMO_BY.sad.color} size={150} /></View>
          <Txt style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 27, color: C.cream, textAlign: 'center' }}>Светлая грусть = радость + грусть.{'\n'}<Txt style={{ color: C.peach }}>А ты знал?</Txt></Txt>
        </>) : null}
        {w === 'diploma' ? <View style={{ alignItems: 'center', marginTop: 20 }}><Diploma w={290} /></View> : null}
        {w === 'invite' ? (
          <View style={{ alignItems: 'center', gap: 20, marginTop: 50 }}>
            <Flacon size={220} />
            <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.cream, textAlign: 'center' }}>А ты различаешь свои чувства?</Txt>
            <Txt style={[T.caption, { color: C.text2 }]}>пройди «Духи чувств» в Обители</Txt>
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
