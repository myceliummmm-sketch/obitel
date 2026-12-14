/**
 * Комната «Кто я?»: маяк с семью стёклами, карта навыка, вещи из коробки и сцены-заглушки.
 * Заглушка — простой рисунок в стиле «Ночного сада», пока нет картинки Павла.
 * Картинка кадра: assets/art/room-ktoya-<id>.webp (например room-ktoya-1-06.webp) — тогда вместо заглушки показывается она.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HC, HOUSE_THEME, type HouseId } from '../theme';
import { ART, HERO } from '../assets';
import { ORDER } from '../content/houses';
import type { Scene } from '../content/rooms/ktoya';
import type { Skill } from '../content/skills';
import { ObitelMark } from './svg';
import { Txt } from '../ui/text';

const GOLD = '#d6b470';
/** картинка кадра: «1-06» — эпизод 1, «emo-1-05» — эпизод 2 (ключ как есть) */
export const roomArt = (id: string) => ART.room?.[id.startsWith('emo-') ? id : 'ktoya-' + id];

/* ---------- маяк ---------- */
/** Башня маяка; lit — цвета горящих стёкол по порядку (до 7), lamp — лампа в центре: off | on | rainbow */
export function Lighthouse({ lit, lamp = 'off', w = 160, beams = 0, colors }: { lit: HouseId[]; lamp?: 'off' | 'on' | 'rainbow'; w?: number; beams?: number; colors?: string[] }) {
  const h = w * 1.6;
  const panes = Array.from({ length: 7 }, (_, i) => lit[i]);
  const rays = lamp === 'rainbow' ? ORDER.map((x) => HC[x]) : colors && colors.length ? colors : Array.from({ length: beams }, () => '#fff1c9');
  return (
    <Svg width={w} height={h} viewBox="0 0 160 256">
      <Defs>
        <RadialGradient id="lhLamp" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#fff6d8" stopOpacity={1} /><Stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></RadialGradient>
        <LinearGradient id="lhTower" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#e9e2d6" /><Stop offset="1" stopColor="#9d968c" /></LinearGradient>
      </Defs>
      {/* лучи */}
      {lamp !== 'off' && rays.map((c, i) => {
        const n = rays.length, a = (-150 + (120 / Math.max(1, n - 1)) * i) * (Math.PI / 180);
        const x = 80 + Math.cos(a) * 200, y = 52 + Math.sin(a) * 200;
        return <Polygon key={i} points={`80,52 ${x - 14},${y} ${x + 14},${y}`} fill={c} opacity={0.32} />;
      })}
      {lamp !== 'off' ? <Circle cx={80} cy={52} r={34} fill="url(#lhLamp)" /> : null}
      {/* фонарь: семь стёкол дугой */}
      <Rect x={44} y={34} width={72} height={34} rx={4} fill="#14110f" stroke={GOLD} strokeWidth={1} />
      {panes.map((p, i) => (
        <Rect key={i} x={47 + i * 9.6} y={37} width={8} height={28} rx={1.5} fill={p ? HC[p] : '#26211d'} opacity={p ? 1 : 0.9} />
      ))}
      <Circle cx={80} cy={51} r={5} fill={lamp === 'off' ? '#3a332c' : '#fff6d8'} />
      <Path d="M40 34 L80 14 L120 34 Z" fill="#2a2420" stroke={GOLD} strokeWidth={1} />
      <Rect x={38} y={68} width={84} height={6} rx={2} fill="#2a2420" />
      {/* башня в полоску */}
      <Path d="M50 74 L110 74 L122 236 L38 236 Z" fill="url(#lhTower)" />
      {[0, 1, 2].map((k) => <Path key={k} d={`M${47 - k * 3} ${104 + k * 44} L${113 + k * 3} ${104 + k * 44} L${115 + k * 3} ${124 + k * 44} L${45 - k * 3} ${124 + k * 44} Z`} fill="#b8432f" />)}
      <Rect x={72} y={204} width={16} height={32} rx={8} fill="#2a2420" />
      <Ellipse cx={80} cy={240} rx={70} ry={10} fill="#0b1410" />
    </Svg>
  );
}

/* ---------- вещи из коробки ---------- */
export function ItemIcon({ i, size = 56 }: { i: number; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {i === 0 ? (<G><Path d="M16 20h26v26a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#f4efe6" /><Path d="M42 26h5a6 6 0 0 1 0 12h-5" fill="none" stroke="#f4efe6" strokeWidth={4} /><Path d="M24 10c0 4 4 4 4 8M32 10c0 4 4 4 4 8" stroke="#c9bfb2" strokeWidth={2} fill="none" /></G>) : null}
      {i === 1 ? (<G><Path d="M18 40h28l-4 18H22z" fill="#d9773f" /><Rect x={16} y={36} width={32} height={6} rx={2} fill="#e98b52" /><Path d="M32 36V12a7 7 0 0 1 7 7v17" fill="#4f9a5b" /><Path d="M25 36V22a6 6 0 0 1 6-6v20" fill="#5fae6a" /><Path d="M39 30h6a5 5 0 0 0 0-10" fill="none" stroke="#4f9a5b" strokeWidth={5} strokeLinecap="round" /></G>) : null}
      {i === 2 ? (<G><Rect x={14} y={8} width={36} height={48} rx={4} fill="#2c3e6b" /><Rect x={18} y={8} width={3} height={48} fill="#22315a" /><Rect x={42} y={8} width={4} height={48} fill="#c94b3a" opacity={0.85} /><Rect x={24} y={18} width={14} height={2} fill="#9fb0d8" /></G>) : null}
      {i === 3 ? (<G><Path d="M12 38a20 20 0 0 1 40 0" fill="none" stroke="#3b3734" strokeWidth={6} /><Rect x={8} y={34} width={12} height={20} rx={5} fill="#e98b52" /><Rect x={44} y={34} width={12} height={20} rx={5} fill="#e98b52" /></G>) : null}
    </Svg>
  );
}

/* ---------- карта навыка ---------- */
/** Описание карты проявляется мягко (подъём + проявление); после анимации — обычный слой без прозрачности (правило Safari) */
function DescIn({ children }: { children: React.ReactNode }) {
  const a = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 900, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => { if (finished) setDone(true); }); }, []);
  return <Animated.View style={done ? undefined : { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>{children}</Animated.View>;
}

/** desc: undefined — описание видно сразу; false — место занято, текста нет (карта ещё летит); true — проявляется */
export function SkillCard({ s, w = 120, side = 'light', light, shadow, glow, num, desc }: { s: Skill; w?: number; side?: 'light' | 'shadow'; light?: string; shadow?: string; glow?: boolean; num?: string; desc?: boolean }) {
  const h = w * 1.45, t = HOUSE_THEME[s.house], dark = side === 'shadow';
  const k = w / 120;
  /** рисунок карты с вайтборда «49 навыков» (Nano Banana): room-skill-<номер>-l|s.webp */
  const pic = num ? ART.room[`skill-${num}-${dark ? 's' : 'l'}`] : undefined;
  return (
    <View style={{ width: w, height: h, borderRadius: 10 * k, overflow: 'hidden', borderWidth: 1.5, borderColor: dark ? 'rgba(214,180,112,0.5)' : t.accent, backgroundColor: dark ? '#141019' : t.s2,
      boxShadow: glow ? `0px 0px ${24 * k}px ${t.accent}` : '0px 6px 16px rgba(0,0,0,0.45)' }}>
      {pic ? (
        <View style={{ position: 'absolute', top: 0, left: 0, width: w, height: h * 0.47 }}>
          <Image source={pic} resizeMode="cover" style={{ width: w, height: h * 0.47 }} />
          {/* мягкий переход картинки в тело карты */}
          <Svg width={w} height={h * 0.12} style={{ position: 'absolute', bottom: 0 }}>
            <Defs><LinearGradient id={'skf' + s.id + side} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={dark ? '#141019' : t.s2} stopOpacity={0} /><Stop offset="1" stopColor={dark ? '#141019' : t.s2} stopOpacity={1} /></LinearGradient></Defs>
            <Rect x={0} y={0} width={w} height={h * 0.12} fill={`url(#skf${s.id}${side})`} />
          </Svg>
        </View>
      ) : <>
      <Svg width={w} height={h * 0.5} style={{ position: 'absolute', top: 0 }}>
        <Defs><LinearGradient id={'sk' + s.id + side} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={dark ? '#0a0810' : t.accent} stopOpacity={dark ? 1 : 0.55} /><Stop offset="1" stopColor={dark ? '#141019' : t.s2} stopOpacity={1} /></LinearGradient></Defs>
        <Rect x={0} y={0} width={w} height={h * 0.5} fill={`url(#sk${s.id}${side})`} />
        <Circle cx={w / 2} cy={h * 0.25} r={w * 0.3} fill={dark ? '#2a2333' : '#fff6e2'} opacity={dark ? 0.5 : 0.22} />
        {dark ? <Circle cx={w * 0.74} cy={h * 0.1} r={w * 0.07} fill="#e8dcc4" opacity={0.8} /> : null}
        {dark ? <Circle cx={w * 0.77} cy={h * 0.09} r={w * 0.065} fill="#141019" /> : null}
      </Svg>
      {/* цветок дома — рисунок карты; в тени он тёмный */}
      <Image source={HERO[s.house].fl} resizeMode="contain" style={{ position: 'absolute', left: w * 0.22, top: h * 0.04, width: w * 0.56, height: h * 0.42, opacity: dark ? 0.28 : 1 }} />
      </>}
      <View pointerEvents="none" style={{ position: 'absolute', left: 4 * k, right: 4 * k, top: 4 * k, bottom: 4 * k, borderRadius: 7 * k, borderWidth: 0.8, borderColor: dark ? 'rgba(214,180,112,0.35)' : 'rgba(255,246,226,0.35)' }} />
      <View style={{ position: 'absolute', left: 6 * k, right: 6 * k, top: h * 0.48, alignItems: 'center', gap: 2 * k }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 7.5 * k, lineHeight: 10 * k, letterSpacing: 1.2 * k, color: dark ? GOLD : t.label }}>{dark ? '☾ ТЕНЬ' : '☀ СВЕТ'}</Txt>
        <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: Math.min(19 * k, (w - 16 * k) / (s.name.length * 0.55)), lineHeight: 22 * k, color: C.cream, textAlign: 'center' }}>{s.name}</Txt>
        {(dark ? shadow : light) ? (() => {
          const t = <Txt style={{ fontFamily: F.sans, fontSize: 8.5 * k, lineHeight: 11 * k, color: desc === false ? 'transparent' : C.text2, textAlign: 'center' }} numberOfLines={3}>{dark ? shadow : light}</Txt>;
          /* key по стороне: после переворота текст другой стороны проявляется так же */
          return desc ? <DescIn key={side}>{t}</DescIn> : t;
        })() : null}
      </View>
    </View>
  );
}
export const HOUSE_LABEL: Record<HouseId, string> = { zen: 'ZEN', ever: 'EVER', prisma: 'PRISMA', tech: 'TECH PRIEST', virgilia: 'VIRGILIA', fenix: 'PHOENIX', toxic: 'TOXIC' };
/** Пустой слот руки */
export const Slot = ({ w = 34, s }: { w?: number; s?: Skill }) => (
  <View style={{ width: w, height: w * 1.45, borderRadius: 5, borderWidth: 1, borderStyle: s ? 'solid' : 'dashed', borderColor: s ? HC[s.house] : 'rgba(246,234,214,0.3)', backgroundColor: s ? HOUSE_THEME[s.house].s3 : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
    {s ? <Txt numberOfLines={2} style={{ fontFamily: F.sansBold, fontSize: Math.min(8, (w - 4) / (Math.max(...s.name.split(/[ -]/).map((x) => x.length)) * 0.58)), lineHeight: 10, color: C.cream, textAlign: 'center' }}>{s.name}</Txt> : null}
  </View>
);

/* ---------- визитка Обители ---------- */
export function Visit({ w = 220, name, tilt = -6 }: { w?: number; name?: string; tilt?: number }) {
  const h = w * 0.58;
  return (
    <View style={{ width: w, height: h, borderRadius: 8, backgroundColor: '#17120e', borderWidth: 1, borderColor: GOLD, transform: [{ rotate: tilt + 'deg' }], alignItems: 'center', justifyContent: 'center', gap: 4, boxShadow: '0px 14px 30px rgba(0,0,0,0.6)' }}>
      <Svg width={h * 0.42} height={h * 0.42}><ObitelMark cx={h * 0.21} cy={h * 0.21} size={h * 0.42} /></Svg>
      {name ? <Txt style={{ fontFamily: F.serif, fontSize: w * 0.085, lineHeight: w * 0.1, color: '#f3dfb0', textAlign: 'center', paddingHorizontal: 10 }}>{name}</Txt>
        : <Txt style={{ fontFamily: F.serif, fontSize: w * 0.09, lineHeight: w * 0.11, color: '#f3dfb0', letterSpacing: 4 }}>ОБИТЕЛЬ</Txt>}
    </View>
  );
}

/* ---------- ключ ---------- */
export const BrassKey = ({ w = 120 }: { w?: number }) => (
  <Svg width={w} height={w * 0.42} viewBox="0 0 140 58">
    <Defs><LinearGradient id="bk" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#ffe3a6" /><Stop offset="0.5" stopColor="#d6a85c" /><Stop offset="1" stopColor="#8a6030" /></LinearGradient></Defs>
    <Circle cx={28} cy={29} r={20} fill="none" stroke="url(#bk)" strokeWidth={8} />
    <Rect x={46} y={25} width={86} height={8} rx={3} fill="url(#bk)" />
    <Rect x={108} y={33} width={8} height={14} rx={2} fill="url(#bk)" /><Rect x={122} y={33} width={8} height={10} rx={2} fill="url(#bk)" />
  </Svg>
);

/* ---------- сцены-заглушки ---------- */
const SKY: Partial<Record<Scene, [string, string]>> = {
  office: ['#1b2a3a', '#0d141c'], turnstile: ['#1a2633', '#0b1118'], robot: ['#18232e', '#0b1015'], kitchen: ['#121a2a', '#080b12'],
  bar: ['#2a1a12', '#0e0906'], tv: ['#2a1210', '#0d0606'], stranger: ['#2b1c12', '#0d0806'], 'stranger-red': ['#3a1010', '#0d0505'],
  glasses: ['#33220f', '#0e0906'], whisper: ['#1e1a22', '#0b090c'], island: ['#141c26', '#08090c'], card: ['#2b1c12', '#0d0806'],
  key: ['#2b1c12', '#0d0806'], plane: ['#0c1424', '#05070d'], landing: ['#0d1322', '#04060b'], trap: ['#0d1322', '#04060b'],
  lens: ['#121826', '#05070d'], tower: ['#0d1322', '#04060b'], city: ['#2a2238', '#0c0a12'],
};

/** Сцена кадра: картинка Павла, если есть, иначе рисунок-заглушка */
export function SceneArt({ id, scene, w, h, item }: { id: string; scene: Scene; w: number; h: number; item?: number }) {
  const img = roomArt(id);
  if (img) return <Image source={img} style={{ width: w, height: h, borderRadius: 18 }} resizeMode="cover" />;
  const sky = SKY[scene] || ['#1a1512', '#0b0908'];
  const cx = w / 2;
  return (
    <View style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden' }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id={'sc' + id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={sky[0]} /><Stop offset="1" stopColor={sky[1]} /></LinearGradient>
          <RadialGradient id={'lamp' + id} cx="50%" cy="30%" r="60%"><Stop offset="0" stopColor="#ffcf8a" stopOpacity={0.45} /><Stop offset="1" stopColor="#ffcf8a" stopOpacity={0} /></RadialGradient>
          <RadialGradient id={'red' + id} cx="20%" cy="10%" r="70%"><Stop offset="0" stopColor="#ff3b2f" stopOpacity={0.45} /><Stop offset="1" stopColor="#ff3b2f" stopOpacity={0} /></RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill={`url(#sc${id})`} />
        {Draw(scene, w, h, cx, id)}
      </Svg>
      {scene === 'box' || scene === 'key' ? null : null}
      {item != null && (scene === 'tower') ? <View style={{ position: 'absolute', left: cx - 70, bottom: 10 }}><ItemIcon i={item} size={34} /></View> : null}
    </View>
  );
}

function Draw(scene: Scene, w: number, h: number, cx: number, id: string): React.ReactNode {
  const floor = h * 0.72;
  const counter = <Rect x={0} y={floor} width={w} height={h - floor} fill="#3a2418" />;
  const lamp = <G><Rect x={0} y={0} width={w} height={h} fill={`url(#lamp${id})`} /><Line x1={cx} y1={0} x2={cx} y2={h * 0.22} stroke="#5a4a3a" strokeWidth={1.5} /><Path d={`M${cx - 18} ${h * 0.22}h36l-8 14h-20z`} fill="#c08a52" /><Circle cx={cx} cy={h * 0.22 + 18} r={6} fill="#ffe7b8" /></G>;
  const hood = (x: number, s = 1, rim = GOLD) => <Path d={`M${x - 46 * s} ${floor}c0-${60 * s} ${10 * s}-${110 * s} ${46 * s}-${110 * s}s${46 * s} ${50 * s} ${46 * s} ${110 * s}z`} fill="#0b0908" stroke={rim} strokeWidth={1.5} />;
  const stars = Array.from({ length: 18 }, (_, i) => <Circle key={i} cx={(i * 97) % w} cy={(i * 53) % (h * 0.5)} r={i % 3 ? 0.8 : 1.4} fill="#fff" opacity={0.6} />);
  const seven = (x: number, y: number, r: number) => (
    <G>{Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7; return <Circle key={i} cx={x + r * Math.cos(a)} cy={y + r * Math.sin(a)} r={r * 0.16} fill="#ffd98a" />; })}<Circle cx={x} cy={y} r={r * 0.24} fill="#ffd98a" /></G>
  );
  switch (scene) {
    case 'city': return <G>{stars}{Array.from({ length: 9 }, (_, i) => <Rect key={i} x={i * (w / 9)} y={h * (0.45 + ((i * 37) % 30) / 100)} width={w / 9 - 4} height={h} fill="#151021" />)}{Array.from({ length: 30 }, (_, i) => <Rect key={'l' + i} x={(i * 41) % w} y={h * 0.6 + ((i * 29) % (h * 0.35))} width={3} height={4} fill="#ffcf7a" opacity={0.8} />)}<Rect x={w * 0.12} y={h * 0.1} width={w * 0.76} height={h * 0.8} rx={14} fill="none" stroke={GOLD} strokeWidth={1.2} opacity={0.7} /></G>;
    case 'office': return <G><Rect x={w * 0.55} y={h * 0.08} width={w * 0.38} height={h * 0.5} fill="#2f4a66" opacity={0.6} /><Rect x={0} y={floor} width={w} height={8} fill="#3a4654" /><Rect x={cx - 50} y={floor - 60} width={70} height={46} rx={3} fill="#0e1620" stroke="#6d89a8" /><Rect x={cx + 30} y={floor - 22} width={14} height={20} rx={2} fill="#f4efe6" /><Path d={`M${cx - 20} ${h} c0-60 10-90 30-90 s30 30 30 90z`} fill="#0b1118" /></G>;
    case 'turnstile': return <G><Rect x={cx - 70} y={floor - 90} width={40} height={90} fill="#24323f" /><Rect x={cx + 30} y={floor - 90} width={40} height={90} fill="#24323f" /><Rect x={cx - 64} y={floor - 80} width={28} height={14} rx={2} fill="#ff3b2f" /><Rect x={0} y={floor} width={w} height={h} fill="#141c24" /><Path d={`M${cx - 10} ${h} c0-40 10-60 30-60 s28 20 28 60z`} fill="#0b1118" /></G>;
    case 'robot': return <G><Rect x={w * 0.08} y={h * 0.08} width={w * 0.84} height={h * 0.62} fill="#9fc0dd" opacity={0.08} stroke="#6d89a8" /><Rect x={cx - 26} y={h * 0.3} width={52} height={44} rx={10} fill="#e8eef3" /><Circle cx={cx - 10} cy={h * 0.3 + 20} r={4} fill="#3b9ad9" /><Circle cx={cx + 10} cy={h * 0.3 + 20} r={4} fill="#3b9ad9" /><Rect x={cx - 34} y={h * 0.3 + 48} width={68} height={50} rx={10} fill="#dfe6ec" /><Rect x={0} y={floor} width={w} height={8} fill="#3a4654" /><Path d={`M${w * 0.88} ${floor - 12}h16l-3 12h-10z`} fill="#d9773f" /></G>;
    case 'box': return <G><Rect x={cx - 120} y={h * 0.15} width={240} height={h * 0.7} rx={6} fill="#a8794a" /><Rect x={cx - 110} y={h * 0.2} width={220} height={h * 0.6} rx={4} fill="#6e4a2a" /></G>;
    case 'kitchen': return <G><Rect x={w * 0.12} y={h * 0.08} width={w * 0.76} height={h * 0.6} rx={4} fill="#0a1020" stroke="#2f3a52" strokeWidth={6} />{Array.from({ length: 14 }, (_, i) => <Circle key={i} cx={w * 0.15 + ((i * 53) % (w * 0.7))} cy={h * 0.4 + ((i * 31) % (h * 0.25))} r={3} fill="#ffcf7a" opacity={0.6} />)}{Array.from({ length: 16 }, (_, i) => <Line key={'r' + i} x1={w * 0.15 + ((i * 47) % (w * 0.7))} y1={h * 0.1 + ((i * 23) % (h * 0.3))} x2={w * 0.15 + ((i * 47) % (w * 0.7)) - 3} y2={h * 0.1 + ((i * 23) % (h * 0.3)) + 12} stroke="#8fb0d8" opacity={0.5} />)}<Rect x={0} y={floor} width={w} height={h} fill="#1c2232" /><Rect x={cx + 40} y={floor - 18} width={16} height={18} rx={2} fill="#f4efe6" /></G>;
    case 'bar': return <G>{lamp}<Rect x={cx - 70} y={h * 0.08} width={140} height={74} rx={4} fill="#050505" stroke="#2a2a2a" />{counter}<Rect x={cx - 20} y={floor - 34} width={20} height={34} rx={3} fill="#e0a73a" /><Rect x={cx + 50} y={floor - 46} width={52} height={46} fill="#a8794a" /></G>;
    case 'tv': return <G><Rect x={cx - 110} y={h * 0.06} width={220} height={130} rx={6} fill="#111" stroke="#333" /><Rect x={cx - 104} y={h * 0.06 + 6} width={208} height={118} fill="#2a3446" /><Circle cx={cx} cy={h * 0.06 + 52} r={22} fill="#c9c9c9" /><Rect x={cx - 26} y={h * 0.06 + 74} width={52} height={46} fill="#8a8f96" /><Rect x={cx - 4} y={h * 0.06 + 76} width={8} height={30} fill="#c22" /><Rect x={cx + 60} y={h * 0.06 + 12} width={36} height={12} rx={3} fill="#e2261d" /><Rect x={cx - 104} y={h * 0.06 + 106} width={208} height={16} fill="#b51d16" />{counter}</G>;
    case 'stranger': return <G>{lamp}{counter}{hood(cx + 60)}<Path d={`M${cx - 110} ${floor}c0-50 10-80 34-80s34 30 34 80z`} fill="#140f0c" /></G>;
    case 'stranger-red': return <G><Rect x={0} y={0} width={w} height={h} fill={`url(#red${id})`} />{counter}{hood(cx, 1.6, '#c0392b')}</G>;
    case 'glasses': return <G>{lamp}{counter}<Rect x={cx - 30} y={floor - 40} width={22} height={40} rx={3} fill="#e0a73a" /><Rect x={cx + 8} y={floor - 30} width={18} height={30} rx={3} fill="#8a8f96" opacity={0.7} /><Rect x={0} y={floor - 70} width={56} height={70} fill="#a8794a" /></G>;
    case 'whisper': return <G><Rect x={w * 0.1} y={h * 0.06} width={w * 0.8} height={h * 0.5} rx={6} fill="#2a2e3a" opacity={0.8} />{seven(cx, h * 0.3, 40)}{counter}{hood(cx + 40, 1.1)}</G>;
    case 'island': return <G><Rect x={w * 0.1} y={h * 0.06} width={w * 0.8} height={h * 0.62} rx={6} fill="#2a2e3a" opacity={0.8} />{seven(cx, h * 0.24, 34)}<Path d={`M${cx - 90} ${h * 0.58} q40 -50 90 -40 q60 -20 90 40 z`} fill="#3f7a5c" /><Rect x={0} y={0} width={w} height={h} fill={`url(#red${id})`} opacity={0.5} /></G>;
    case 'card': case 'key': return <G>{lamp}{counter}</G>;
    case 'plane': return <G><Ellipse cx={cx} cy={h * 0.45} rx={w * 0.36} ry={h * 0.4} fill="#0a1a2a" stroke="#3a4456" strokeWidth={10} /><Path d={`M${cx - 70} ${h * 0.6} q30 -40 70 -30 q50 -15 70 30 z`} fill="#3f7a5c" />{ORDER.map((x, i) => <Polygon key={x} points={`${cx},${h * 0.42} ${cx - 50 + i * 16},${h * 0.1} ${cx - 44 + i * 16},${h * 0.1}`} fill={HC[x]} opacity={0.55} />)}<Rect x={cx - 3} y={h * 0.42} width={6} height={18} fill="#e9e2d6" /></G>;
    case 'landing': case 'trap': case 'tower': return <G>{stars}<Path d={`M0 ${h * 0.8} q${w / 2} -40 ${w} 0 v${h} h-${w}z`} fill="#0b1410" /></G>;
    case 'lens': return <G><Circle cx={cx} cy={h * 0.45} r={h * 0.36} fill="#0f1420" stroke={GOLD} strokeWidth={1} />{Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7; return <Circle key={i} cx={cx + h * 0.28 * Math.cos(a)} cy={h * 0.45 + h * 0.28 * Math.sin(a)} r={h * 0.06} fill="#22262f" stroke="#3a4050" />; })}<Circle cx={cx} cy={h * 0.45} r={h * 0.12} fill="#9fb6cc" opacity={0.35} /></G>;
    default: return null;
  }
}
