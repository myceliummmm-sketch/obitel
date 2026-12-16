/**
 * «Погода внутри»: живое небо в латунном иллюминаторе.
 * 0 Ясно · 1 Светлеет · 2 Облачно · 3 Туман · 4 Дождь · 5 Гроза · 6 Буря.
 * Каждая погода двигается по-своему: лучи солнца медленно вращаются, облака плывут, туман тянется полосами,
 * дождь льёт, молния вспыхивает, ветер гонит струи и листья. Смена погоды — мягкое перетекание и «вздох» рамки.
 * «Уменьшить движение» в системе — небо без циклов, только смена.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { hapticsOn } from '../state/store';
import { C } from '../theme';

const native = Platform.OS !== 'web';
const FRAME = 214;
const W = 184; // окно
const GOLD = C.gold;

const SKY: [string, string][] = [
  ['#3d7ea3', '#f2b98c'], ['#4a6c8a', '#d39e7c'], ['#47525f', '#6f6b72'], ['#5a576b', '#8c8794'],
  ['#2b3846', '#46525e'], ['#1d1832', '#3b2f57'], ['#21404c', '#4c6d77'],
];

/** Бесконечный цикл 0→1 (или туда-обратно) */
function useLoop(ms: number, on: boolean, opts: { back?: boolean; delay?: number; ease?: (t: number) => number } = {}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) { v.setValue(0); return; }
    const ease = opts.ease || Easing.linear;
    const one = Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native });
    const seq = opts.back
      ? Animated.sequence([one, Animated.timing(v, { toValue: 0, duration: ms, easing: ease, useNativeDriver: native })])
      : Animated.sequence([one, Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native })]);
    const loop = Animated.loop(opts.delay ? Animated.sequence([Animated.delay(opts.delay), seq]) : seq);
    loop.start();
    return () => loop.stop();
  }, [on, ms]);
  return v;
}

const Abs = ({ children, style }: { children: React.ReactNode; style?: object }) => (
  <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: W, height: W }, style]}>{children}</Animated.View>
);

function Cloud({ w, tone = '#e9dfd2', op = 1 }: { w: number; tone?: string; op?: number }) {
  return (
    <Svg width={w} height={w * 0.5} viewBox="0 0 100 50">
      <G fill={tone} opacity={op}>
        <Ellipse cx={30} cy={34} rx={22} ry={14} /><Ellipse cx={52} cy={24} rx={22} ry={18} />
        <Ellipse cx={72} cy={33} rx={20} ry={13} /><Rect x={12} y={34} width={78} height={14} rx={7} />
      </G>
      <Ellipse cx={50} cy={44} rx={38} ry={5} fill="#000" opacity={0.08 * op} />
    </Svg>
  );
}

function Sun({ on, r = 26, cx = W / 2, cy = W * 0.44, dim = 1 }: { on: boolean; r?: number; cx?: number; cy?: number; dim?: number }) {
  const spin = useLoop(24000, on);
  const pulse = useLoop(2200, on, { back: true, ease: Easing.inOut(Easing.sin) });
  const R = r * 3.2;
  return (
    <>
      <Abs style={{ left: cx - R, top: cy - R, width: R * 2, height: R * 2, opacity: 0.55 * dim, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={R * 2} height={R * 2}>
          <G stroke="#ffe3b8" strokeWidth={2} strokeLinecap="round" opacity={0.8}>
            {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <Line key={k} x1={R + Math.cos(a) * r * 1.5} y1={R + Math.sin(a) * r * 1.5} x2={R + Math.cos(a) * r * (k % 2 ? 2.2 : 2.7)} y2={R + Math.sin(a) * r * (k % 2 ? 2.2 : 2.7)} />; })}
          </G>
        </Svg>
      </Abs>
      <Abs style={{ left: cx - R, top: cy - R, width: R * 2, height: R * 2, opacity: dim, transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] }) }] }}>
        <Svg width={R * 2} height={R * 2}>
          <Defs>
            <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#ffd7a8" stopOpacity={0.55} /><Stop offset="1" stopColor="#ffd7a8" stopOpacity={0} /></RadialGradient>
            <RadialGradient id="sunBody" cx="40%" cy="38%" r="65%"><Stop offset="0" stopColor="#fff0d6" /><Stop offset="1" stopColor={C.peach} /></RadialGradient>
          </Defs>
          <Circle cx={R} cy={R} r={R} fill="url(#sunGlow)" />
          <Circle cx={R} cy={R} r={r} fill="url(#sunBody)" />
        </Svg>
      </Abs>
    </>
  );
}

/** Облако, которое плывёт туда-обратно */
function Drift({ on, x, y, w, amp, ms, tone, op, delay }: { on: boolean; x: number; y: number; w: number; amp: number; ms: number; tone?: string; op?: number; delay?: number }) {
  const t = useLoop(ms, on, { back: true, ease: Easing.inOut(Easing.sin), delay });
  return <Abs style={{ left: x, top: y, width: w, height: w / 2, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-amp, amp] }) }] }}><Cloud w={w} tone={tone} op={op} /></Abs>;
}

/** Полоса, которая тянется через окно: ветер пролетает насквозь, туман медленно колышется туда-обратно */
function Stream({ on, y, ms, children, h, w, from, to, back, delay = 0 }: { on: boolean; y: number; ms: number; children: React.ReactNode; h: number; w: number; from: number; to: number; back?: boolean; delay?: number }) {
  const t = useLoop(ms, on, { delay, back, ease: back ? Easing.inOut(Easing.sin) : Easing.in(Easing.quad) });
  return <Abs style={{ top: y, height: h, width: w, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }] }}>{children}</Abs>;
}

function Rain({ on, heavy }: { on: boolean; heavy?: boolean }) {
  const t = useLoop(heavy ? 520 : 760, on);
  const drops = Array.from({ length: heavy ? 34 : 24 }, (_, k) => ({ x: (k * 53) % W, y: (k * 97) % W, l: 10 + (k % 3) * 4 }));
  const tile = (
    <Svg width={W} height={W}>
      <G stroke="#a9c3d6" strokeWidth={1.6} strokeLinecap="round" opacity={0.75}>
        {drops.map((d, k) => <Line key={k} x1={d.x} y1={d.y} x2={d.x - 3} y2={d.y + d.l} />)}
      </G>
    </Svg>
  );
  return (
    <Abs style={{ height: W * 2, top: -W, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, W] }) }] }}>
      {tile}{tile}
    </Abs>
  );
}

function Lightning({ on }: { on: boolean }) {
  const f = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    const flash = Animated.loop(Animated.sequence([
      Animated.delay(1400),
      Animated.timing(f, { toValue: 1, duration: 60, useNativeDriver: native }),
      Animated.timing(f, { toValue: 0.2, duration: 80, useNativeDriver: native }),
      Animated.timing(f, { toValue: 1, duration: 50, useNativeDriver: native }),
      Animated.timing(f, { toValue: 0, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.delay(900),
    ]));
    flash.start();
    return () => flash.stop();
  }, [on]);
  return (
    <>
      <Abs style={{ opacity: f.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }), backgroundColor: '#e9e0ff' }}><View /></Abs>
      <Abs style={{ opacity: f }}>
        <Svg width={W} height={W}><Path d="M104 52 L82 104 H100 L88 150 L128 92 H108 L120 52Z" fill="#ffe2b0" stroke="#fff6e0" strokeWidth={1.5} strokeLinejoin="round" /></Svg>
      </Abs>
    </>
  );
}

function Leaf({ on, y, ms, delay }: { on: boolean; y: number; ms: number; delay: number }) {
  const t = useLoop(ms, on, { delay });
  return (
    <Abs style={{ width: 16, height: 10, top: y, left: 0, transform: [
      { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-20, W + 20] }) },
      { translateY: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -12, 4, -8, 6] }) },
      { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] }) },
    ] }}>
      <Svg width={16} height={10}><Path d="M1 5 C5 -1 12 0 15 5 C12 10 5 11 1 5Z" fill={C.peach} opacity={0.9} /></Svg>
    </Abs>
  );
}

const Fog = ({ w, op }: { w: number; op: number }) => (
  <Svg width={w} height={18}><Rect x={0} y={3} width={w} height={12} rx={6} fill="#d8d2dc" opacity={op} /></Svg>
);
const Gust = ({ w }: { w: number }) => (
  <Svg width={w} height={24}><Path d={`M0 12 H${w - 30} C${w - 10} 12 ${w - 8} -2 ${w - 22} 2`} fill="none" stroke="#b9d2dc" strokeWidth={2.2} strokeLinecap="round" opacity={0.7} /></Svg>
);

/** Одна погода целиком */
function Scene({ i, on }: { i: number; on: boolean }) {
  const [a, b] = SKY[i];
  return (
    <View style={{ position: 'absolute', width: W, height: W }}>
      <Svg width={W} height={W}>
        <Defs><LinearGradient id={`sky${i}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs>
        <Rect width={W} height={W} fill={`url(#sky${i})`} />
        {i <= 1 ? <Path d={`M0 ${W * 0.82} C${W * 0.3} ${W * 0.74} ${W * 0.6} ${W * 0.86} ${W} ${W * 0.78} V${W} H0Z`} fill="#3a2a2a" opacity={0.55} /> : null}
        {i === 2 || i === 3 ? <Path d={`M0 ${W * 0.84} C${W * 0.35} ${W * 0.8} ${W * 0.6} ${W * 0.88} ${W} ${W * 0.82} V${W} H0Z`} fill="#2e2b33" opacity={0.6} /> : null}
      </Svg>
      {i === 0 ? <Sun on={on} /> : null}
      {i === 1 ? <><Sun on={on} cx={W * 0.4} cy={W * 0.4} /><Drift on={on} x={W * 0.38} y={W * 0.42} w={100} amp={10} ms={4200} /><Drift on={on} x={8} y={W * 0.2} w={60} amp={8} ms={5200} op={0.8} delay={300} /></> : null}
      {i === 2 ? <>
        <Drift on={on} x={-6} y={W * 0.16} w={110} amp={12} ms={5600} tone="#bdb6b4" />
        <Drift on={on} x={W * 0.45} y={W * 0.3} w={104} amp={10} ms={4600} tone="#d7cfc9" delay={400} />
        <Drift on={on} x={W * 0.1} y={W * 0.5} w={124} amp={14} ms={6400} tone="#a8a2a3" delay={200} />
      </> : null}
      {i === 3 ? <>
        <Sun on={false} r={20} cy={W * 0.38} dim={0.45} />
        {[0.3, 0.46, 0.62, 0.76].map((y, k) => (
          <Stream key={k} on={on} y={W * y} h={18} w={W * 1.4} from={k % 2 ? -W * 0.4 : 0} to={k % 2 ? 0 : -W * 0.4} back ms={4200 + k * 900}><Fog w={W * 1.4} op={0.3 + (k % 2) * 0.14} /></Stream>
        ))}
      </> : null}
      {i === 4 ? <>
        <Rain on={on} />
        <Drift on={on} x={-14} y={W * 0.04} w={130} amp={8} ms={5200} tone="#8995a1" />
        <Drift on={on} x={W * 0.4} y={W * 0.12} w={124} amp={8} ms={4600} tone="#6f7b87" delay={300} />
      </> : null}
      {i === 5 ? <>
        <Rain on={on} heavy />
        <Lightning on={on} />
        <Drift on={on} x={-16} y={W * 0.04} w={140} amp={10} ms={4200} tone="#6a5c92" />
        <Drift on={on} x={W * 0.38} y={W * 0.12} w={132} amp={10} ms={3800} tone="#54487a" delay={200} />
      </> : null}
      {i === 6 ? <>
        <Drift on={on} x={W * 0.2} y={W * 0.06} w={120} amp={30} ms={2600} tone="#7d8e95" />
        {[0.36, 0.52, 0.7].map((y, k) => <Stream key={k} on={on} y={W * y} h={24} w={90 + k * 20} from={-120} to={W + 20} ms={1300 + k * 300} delay={k * 350}><Gust w={90 + k * 20} /></Stream>)}
        <Leaf on={on} y={W * 0.42} ms={2400} delay={0} />
        <Leaf on={on} y={W * 0.62} ms={2900} delay={900} />
      </> : null}
    </View>
  );
}

export function LiveSky({ i }: { i: number }) {
  const [reduce, setReduce] = useState(false);
  const [prev, setPrev] = useState<number | null>(null);
  const cur = useRef(i);
  const fade = useRef(new Animated.Value(1)).current;
  const breathe = useRef(new Animated.Value(1)).current;
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => {
    if (cur.current === i) return;
    setPrev(cur.current); cur.current = i;
    if (Platform.OS !== 'web' && hapticsOn()) Haptics.selectionAsync().catch(() => {});
    fade.setValue(0); breathe.setValue(0.95);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 520, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
      Animated.spring(breathe, { toValue: 1, friction: 4, tension: 120, useNativeDriver: native }),
    ]).start(({ finished }) => { if (finished) setPrev(null); });
  }, [i]);
  const live = !reduce;
  return (
    <Animated.View style={{ width: FRAME, height: FRAME, alignItems: 'center', justifyContent: 'center', transform: [{ scale: breathe }] }}>
      {/* латунная рамка */}
      <Svg width={FRAME} height={FRAME} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="pBrass" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#d6b27a" /><Stop offset="0.5" stopColor="#8a6436" /><Stop offset="1" stopColor="#3e2a14" /></LinearGradient>
          <LinearGradient id="pInner" x1="1" y1="1" x2="0" y2="0"><Stop offset="0" stopColor="#c9a36b" /><Stop offset="1" stopColor="#4a3218" /></LinearGradient>
        </Defs>
        <Circle cx={FRAME / 2} cy={FRAME / 2} r={FRAME / 2} fill="url(#pBrass)" />
        <Circle cx={FRAME / 2} cy={FRAME / 2} r={FRAME / 2 - 6} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.6} />
        <Circle cx={FRAME / 2} cy={FRAME / 2} r={W / 2 + 3} fill="url(#pInner)" />
        {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; const rr = (FRAME + W) / 4 + 1; return <Circle key={k} cx={FRAME / 2 + Math.cos(a) * rr} cy={FRAME / 2 + Math.sin(a) * rr} r={2.6} fill="#f0d7a6" stroke="#5a3e1e" strokeWidth={0.8} />; })}
      </Svg>
      {/* окно */}
      <View style={{ width: W, height: W, borderRadius: W / 2, overflow: 'hidden', backgroundColor: SKY[i][0] }}>
        {prev !== null ? <Scene key={'p' + prev} i={prev} on={false} /> : null}
        <Animated.View style={{ position: 'absolute', width: W, height: W, opacity: fade }}>
          <Scene key={'c' + i} i={i} on={live} />
        </Animated.View>
        {/* стекло: блик и внутренняя тень */}
        <Svg width={W} height={W} style={{ position: 'absolute' }} pointerEvents="none">
          <Defs><RadialGradient id="pShade" cx="50%" cy="50%" r="50%"><Stop offset="0.78" stopColor="#000" stopOpacity={0} /><Stop offset="1" stopColor="#000" stopOpacity={0.45} /></RadialGradient></Defs>
          <Rect width={W} height={W} fill="url(#pShade)" />
          <Path d={`M${W * 0.2} ${W * 0.3} A${W * 0.38} ${W * 0.38} 0 0 1 ${W * 0.42} ${W * 0.13}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.22} />
          <Circle cx={W * 0.17} cy={W * 0.4} r={2.4} fill="#fff" opacity={0.3} />
        </Svg>
      </View>
    </Animated.View>
  );
}
