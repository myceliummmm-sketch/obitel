/**
 * Предметы онбординга и рубашка колоды. Плоская гуашь: без градиентов, обводок и теней.
 * Золото — только линией (рубашка, рамка иконки, «цветок жизни»).
 */
import React from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { ART } from '../assets';
import { Txt } from '../ui/text';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { C, HC } from '../theme';
import { ORDER } from '../content/houses';
import { short } from '../content/text';
import type { HouseId } from '../theme';

const GOLD = C.gold;

export function FlowerOfLife({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const cs = [[cx, cy]];
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; cs.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return (
    <G fill="none" stroke={GOLD} strokeWidth={1}>
      {cs.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={r} />)}
      <Circle cx={cx} cy={cy} r={r * 2} />
    </G>
  );
}

/** Знак Обители: семь домов, связанных одной нитью (новое лого). Рисуется в квадрате size×size с центром в cx, cy */
export const MARK_P: [number, number][] = [[512, 117], [828, 270], [906, 612], [688, 887], [336, 887], [117, 612], [196, 270]];
export const MARK_C = ['#e3cdb0', '#91abcf', '#aa8ed6', '#c9d2da', '#318886', '#ff9b3d', '#42e3e6'];
const MARK_E: [number, number][] = [[0, 2], [0, 3], [6, 2], [6, 4], [1, 5], [1, 4], [5, 3]];
export function ObitelMark({ cx, cy, size }: { cx: number; cy: number; size: number }) {
  const k = size / 1024;
  return (
    <G transform={`translate(${cx - size / 2} ${cy - size / 2}) scale(${k})`}>
      <G stroke="#f2ece6" strokeWidth={36} opacity={0.7}>
        {MARK_E.map(([a, b], i) => <Line key={i} x1={MARK_P[a][0]} y1={MARK_P[a][1]} x2={MARK_P[b][0]} y2={MARK_P[b][1]} />)}
      </G>
      {MARK_P.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={74} fill={MARK_C[i]} stroke="#1f1835" strokeWidth={26} />)}
    </G>
  );
}

/** Рубашка: чёрная карта, золотые дуги по углам, знак Обители в центре */
export function CardBack({ w = 132, rotate = 0, h: hh }: { w?: number; rotate?: number; h?: number }) {
  const h = hh ?? (w * 196) / 132;
  return (
    <View style={{ width: w, height: h, borderRadius: 18, backgroundColor: C.nightDeep, borderWidth: 1, borderColor: C.line, transform: [{ rotate: rotate + 'deg' }] }}>
      <Svg width={w} height={h} viewBox="0 0 132 196" preserveAspectRatio="none">
        <Rect x={8} y={8} width={116} height={180} rx={12} fill="none" stroke={GOLD} strokeWidth={1} />
        <G fill="none" stroke={GOLD} strokeWidth={1}>
          <Path d="M8 40 A32 32 0 0 0 40 8" /><Path d="M92 8 A32 32 0 0 0 124 40" />
          <Path d="M8 156 A32 32 0 0 1 40 188" /><Path d="M92 188 A32 32 0 0 1 124 156" />
        </G>
        <ObitelMark cx={66} cy={98} size={84} />
      </Svg>
    </View>
  );
}
export function Deck({ w = 132 }: { w?: number }) {
  const h = (w * 196) / 132;
  return (
    <View style={{ width: w + 18, height: h + 18 }}>
      <View style={{ position: 'absolute', left: 9, top: 9 }}><CardBack w={w} rotate={-7} /></View>
      <View style={{ position: 'absolute', left: 9, top: 9 }}><CardBack w={w} rotate={5} /></View>
      <View style={{ position: 'absolute', left: 9, top: 9 }}><CardBack w={w} /></View>
    </View>
  );
}

/** Плавное затемнение края картинки под текст */
export function Fade({ w, h, color, from, style }: { w: number; h: number; color: string; from: 'top' | 'bottom'; style?: StyleProp<ViewStyle> }) {
  const id = 'fade' + from + color.replace('#', '') + h;
  return (
    <View pointerEvents="none" style={style}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id={id} x1="0" y1={from === 'top' ? '0' : '1'} x2="0" y2={from === 'top' ? '1' : '0'}>
            <Stop offset="0" stopColor={color} stopOpacity={0.92} />
            <Stop offset="0.55" stopColor={color} stopOpacity={0.55} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Обложка колоды: семь героев в ночном саду. Под ней — две рубашки. */
export function DeckCover({ w = 170 }: { w?: number }) {
  const h = w * 1.5;
  return (
    <View style={{ width: w + 22, height: h + 22 }}>
      <View style={{ position: 'absolute', left: 11, top: 11 }}><CardBack w={w} h={h} rotate={-7} /></View>
      <View style={{ position: 'absolute', left: 11, top: 11 }}><CardBack w={w} h={h} rotate={5} /></View>
      <View style={{ position: 'absolute', left: 11, top: 11, width: w, height: h, borderRadius: 18, overflow: 'hidden', backgroundColor: C.nightDeep, boxShadow: '0px 14px 30px rgba(0,0,0,0.5)' }}>
        {ART.cover ? <Image source={ART.cover} style={{ width: w, height: h }} resizeMode="cover" /> : null}
        <Fade w={w} h={h * 0.4} color="#070203" from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 6, right: 6, top: 6, bottom: 6, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(201,168,106,0.6)' }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 14, alignItems: 'center', gap: 1 }}>
          <Txt style={{ fontFamily: 'Cormorant-SemiBold', fontSize: w * 0.15, lineHeight: w * 0.17 }}>Обитель</Txt>
          <Txt style={{ fontFamily: 'Manrope-ExtraBold', fontSize: Math.min(8, w * 0.062), lineHeight: 11, letterSpacing: w < 140 ? 0.6 : 1.6, color: C.peach }} numberOfLines={1}>42 КАРТЫ · 7 ФРАКЦИЙ</Txt>
        </View>
      </View>
    </View>
  );
}

/** Печать Обители: гептаграмма с 7 точками цветов домов */
export function Seal({ lit, size = 180 }: { lit?: HouseId | null; size?: number }) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7; pts.push([90 + 62 * Math.cos(a), 90 + 62 * Math.sin(a)]); }
  return (
    <Svg width={size} height={size} viewBox="0 0 180 180">
      <Circle cx={90} cy={90} r={84} fill="#141312" />
      <Circle cx={90} cy={90} r={84} fill="none" stroke={GOLD} strokeWidth={1} />
      <Circle cx={90} cy={90} r={74} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.5} />
      <G stroke={GOLD} strokeWidth={1} opacity={0.8}>
        {pts.map((p, i) => { const q = pts[(i + 3) % 7]; return <Line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />; })}
      </G>
      {ORDER.map((h, i) => <Circle key={h} cx={pts[i][0]} cy={pts[i][1]} r={lit === h ? 10 : 7} fill={HC[h]} opacity={lit && lit !== h ? 0.45 : 1} />)}
    </Svg>
  );
}

/** Значок погоды тонкой линией: 0 ясно · 1 светлеет · 2 облачно · 3 туман · 4 дождь · 5 гроза · 6 буря */
export function WeatherIcon({ i, size = 22, color = C.cream }: { i: number; size?: number; color?: string }) {
  const ln = { fill: 'none', stroke: color, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const cloud = 'M7 18h10a4 4 0 000-8 5.500 5.500 0 00-10.600 1.500A3.300 3.300 0 007 18z';
  const sun = (cx: number, cy: number, r: number) => (
    <G>
      <Circle cx={cx} cy={cy} r={r} {...ln} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const a = (d * Math.PI) / 180; return <Line key={d} x1={cx + (r + 2.200) * Math.cos(a)} y1={cy + (r + 2.200) * Math.sin(a)} x2={cx + (r + 4.200) * Math.cos(a)} y2={cy + (r + 4.200) * Math.sin(a)} {...ln} />; })}
    </G>
  );
  const P: React.ReactNode[] = [
    sun(12, 12, 4),
    <G key={1}>{sun(8.500, 8.500, 2.800)}<Path d="M9 19h8.500a3.500 3.500 0 000-7 4.800 4.800 0 00-9.200 1.300A2.900 2.900 0 009 19z" {...ln} /></G>,
    <Path key={2} d={cloud} {...ln} />,
    <G key={3}><Path d="M4 9h13M7 13h13M4 17h11" {...ln} /></G>,
    <G key={4}><Path d="M7 14h10a4 4 0 000-8 5.500 5.500 0 00-10.600 1.500A3.300 3.300 0 007 14z" {...ln} /><Path d="M9 17.500l-1 3M13 17.500l-1 3M17 17.500l-1 3" {...ln} /></G>,
    <G key={5}><Path d="M7 13h10a4 4 0 000-8 5.500 5.500 0 00-10.600 1.500A3.300 3.300 0 007 13z" {...ln} /><Path d="M13 13l-3 5h3.500l-1.500 4" {...ln} /></G>,
    <G key={6}><Path d="M3 9h11a2.500 2.500 0 10-2.500-2.500M3 13h15a2.500 2.500 0 11-2.500 2.500M3 17h7" {...ln} /></G>,
  ];
  return <Svg width={size} height={size} viewBox="0 0 24 24">{P[i]}</Svg>;
}

export function Compass({ i }: { i: number | null }) {
  const ang = i == null ? -20 : [-50, 30, 140, 220][i];
  return (
    <Svg width={180} height={180} viewBox="0 0 200 200">
      <Circle cx={100} cy={100} r={92} fill="#7a4e1e" />
      <Circle cx={100} cy={100} r={88} fill="#c8964a" />
      <Circle cx={100} cy={100} r={79} fill="#141210" />
      <Circle cx={100} cy={100} r={66} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.4} />
      <G fill={C.text2}>
        <SvgText x={100} y={40} fontSize={13} fontWeight="800" textAnchor="middle">С</SvgText>
        <SvgText x={100} y={170} fontSize={13} fontWeight="800" textAnchor="middle">Ю</SvgText>
        <SvgText x={34} y={105} fontSize={13} fontWeight="800" textAnchor="middle">З</SvgText>
        <SvgText x={166} y={105} fontSize={13} fontWeight="800" textAnchor="middle">В</SvgText>
      </G>
      <G rotation={ang} origin="100, 100">
        <Path d="M100 40 L110 100 L90 100Z" fill={C.coral} />
        <Path d="M100 160 L110 100 L90 100Z" fill={C.cream} opacity={0.55} />
      </G>
      <Circle cx={100} cy={100} r={7} fill={C.peach} />
    </Svg>
  );
}

/** Песочные часы «Ночной сад»: латунные крышки с золотой линией, точёные стойки из тёмного дерева,
 *  стекло с бликом, тёплый песок со свечением. v 1..5 — сколько песка уже внизу */
export function Hourglass({ v }: { v: number }) {
  const lvl = [0.12, 0.3, 0.5, 0.7, 0.9][Math.max(1, Math.min(5, v)) - 1];
  const TOP = 'M38 26 H102 C102 62 80 80 72.5 95 H67.5 C60 80 38 62 38 26Z';
  const BOT = 'M67.5 95 H72.5 C80 110 102 128 102 164 H38 C38 128 60 110 67.5 95Z';
  const topY = 92 - (1 - lvl) * 58;          // уровень песка сверху: опускается к горлышку
  const botY = 164 - lvl * 54;               // вершина кучки внизу
  const post = (x: number) => (
    <G key={x}>
      <Rect x={x - 3.5} y={20} width={7} height={150} rx={3.5} fill="url(#hgWood)" />
      {[48, 95, 142].map((y) => <Ellipse key={y} cx={x} cy={y} rx={5.2} ry={3} fill="#5a3a22" />)}
      <Rect x={x - 1} y={22} width={1.4} height={146} fill="rgba(255,220,170,0.18)" />
    </G>
  );
  const cap = (y: number) => (
    <G>
      <Rect x={12} y={y} width={116} height={14} rx={6} fill="url(#hgBrass)" />
      <Rect x={18} y={y + 3.5} width={104} height={7} rx={3.5} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.7} />
      {[30, 70, 110].map((x) => <Circle key={x} cx={x} cy={y + 7} r={1.6} fill={GOLD} opacity={0.85} />)}
    </G>
  );
  return (
    <Svg width={130} height={176} viewBox="0 0 140 190">
      <Defs>
        <LinearGradient id="hgWood" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#2a180c" /><Stop offset="0.45" stopColor="#6b4426" /><Stop offset="1" stopColor="#24150a" />
        </LinearGradient>
        <LinearGradient id="hgBrass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#c9a36b" /><Stop offset="0.5" stopColor="#8a6436" /><Stop offset="1" stopColor="#4a3218" />
        </LinearGradient>
        <LinearGradient id="hgSand" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffd2a8" /><Stop offset="1" stopColor="#d98a5c" />
        </LinearGradient>
        <LinearGradient id="hgGlass" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#f6ead6" stopOpacity={0.14} /><Stop offset="0.5" stopColor="#f6ead6" stopOpacity={0.03} /><Stop offset="1" stopColor="#f6ead6" stopOpacity={0.1} />
        </LinearGradient>
        <ClipPath id="hgTop"><Path d={TOP} /></ClipPath>
        <ClipPath id="hgBot"><Path d={BOT} /></ClipPath>
      </Defs>
      {/* стекло */}
      <Path d={TOP + ' ' + BOT} fill="url(#hgGlass)" />
      {/* песок сверху */}
      {lvl < 0.98 ? <Rect x={30} y={topY} width={80} height={96 - topY} fill="url(#hgSand)" clipPath="url(#hgTop)" /> : null}
      {lvl < 0.98 ? <Ellipse cx={70} cy={topY} rx={30} ry={2.4} fill="#ffe0c0" opacity={0.6} clipPath="url(#hgTop)" /> : null}
      {/* струйка */}
      <Rect x={69.2} y={94} width={1.6} height={botY - 94} fill="#ffd2a8" opacity={0.9} />
      {/* кучка внизу */}
      <Path d={`M30 170 V164 C46 ${164 - lvl * 12} 58 ${botY + 4} 70 ${botY} C82 ${botY + 4} 94 ${164 - lvl * 12} 110 164 V170Z`} fill="url(#hgSand)" clipPath="url(#hgBot)" />
      {/* контур и блики стекла */}
      <Path d={TOP} fill="none" stroke="rgba(246,234,214,0.38)" strokeWidth={1.1} />
      <Path d={BOT} fill="none" stroke="rgba(246,234,214,0.38)" strokeWidth={1.1} />
      <Path d="M45 32 C46 54 56 68 63 80" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeLinecap="round" />
      <Path d="M45 158 C46 136 54 122 61 112" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} strokeLinecap="round" />
      {post(22)}{post(118)}
      {cap(6)}{cap(170)}
    </Svg>
  );
}

export function Sky({ i }: { i: number }) {
  const P: React.ReactNode[] = [
    <G key={0}><Rect width={200} height={200} fill="#2f5d73" /><Circle cx={100} cy={92} r={48} fill={C.peach} opacity={0.18} /><Circle cx={100} cy={92} r={34} fill={C.peach} /></G>,
    <G key={1}><Rect width={200} height={200} fill="#3c4f63" /><Rect y={130} width={200} height={70} fill="#5b4a3a" /><Circle cx={96} cy={112} r={30} fill={C.peach} /><Ellipse cx={128} cy={122} rx={52} ry={22} fill={C.text2} /></G>,
    <G key={2}><Rect width={200} height={200} fill="#3a3f46" /><Ellipse cx={70} cy={80} rx={60} ry={24} fill="#6f6a66" /><Ellipse cx={140} cy={110} rx={70} ry={26} fill="#57534f" /><Ellipse cx={90} cy={150} rx={80} ry={24} fill="#6f6a66" /></G>,
    <G key={3}><Rect width={200} height={200} fill="#4a4752" /><Circle cx={100} cy={86} r={26} fill={C.text2} opacity={0.7} /><Rect y={70} width={200} height={12} fill="#6b6774" opacity={0.8} /><Rect y={104} width={200} height={14} fill="#6b6774" opacity={0.8} /><Rect y={138} width={200} height={12} fill="#6b6774" opacity={0.8} /></G>,
    <G key={4}><Rect width={200} height={200} fill="#2b3038" /><Ellipse cx={100} cy={60} rx={80} ry={30} fill="#4a4f58" />
      <G stroke="#7fa0b8" strokeWidth={3} strokeLinecap="round">{[[60, 100], [90, 105], [120, 98], [150, 104], [75, 140], [130, 142]].map(([x, y], k) => <Line key={k} x1={x} y1={y} x2={x - 10} y2={y + 25} />)}</G></G>,
    <G key={5}><Rect width={200} height={200} fill="#2a2140" /><Ellipse cx={100} cy={58} rx={84} ry={32} fill="#43385e" /><Path d="M104 76 L84 120 H102 L90 160 L126 108 H106 L118 76Z" fill={C.peach} /></G>,
    <G key={6}><Rect width={200} height={200} fill="#22323b" /><Ellipse cx={60} cy={56} rx={60} ry={24} fill="#3c4e59" /><Ellipse cx={150} cy={70} rx={60} ry={22} fill="#33434d" />
      <G fill="none" stroke="#7fa0b8" strokeWidth={3} strokeLinecap="round"><Path d="M20 120 C60 100 90 140 130 120 S180 110 190 116" /><Path d="M10 150 C50 132 90 168 130 148 S180 140 196 146" /></G></G>,
  ];
  return (
    <View style={{ width: 214, height: 214, borderRadius: 107, backgroundColor: C.surface300, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 190, height: 190, borderRadius: 95, overflow: 'hidden' }}>
        <Svg width={190} height={190} viewBox="0 0 200 200">{P[i]}</Svg>
      </View>
    </View>
  );
}

export function PathBook() {
  return (
    <Svg width={170} height={187} viewBox="0 0 200 220">
      <Rect x={22} y={10} width={160} height={200} rx={10} fill={C.surface300} />
      <Rect x={22} y={10} width={18} height={200} rx={6} fill={C.surface100} />
      <Rect x={52} y={26} width={116} height={168} rx={8} fill="none" stroke={GOLD} strokeWidth={1} />
      <ObitelMark cx={110} cy={96} size={92} />
      {ORDER.map((h, i) => <Circle key={h} cx={68 + i * 14} cy={170} r={4} fill={HC[h]} />)}
    </Svg>
  );
}

/** Рюкзак карты 0: еда, вода, одежда, карта пути и «твоё место» */
export function Backpack({ item }: { item?: string }) {
  return (
    <Svg width={250} height={212} viewBox="0 0 260 220">
      <Path d="M40 70 Q40 40 70 40 H190 Q220 40 220 70 V200 Q220 214 206 214 H54 Q40 214 40 200Z" fill={C.leafDeep} />
      <Path d="M60 40 Q60 14 90 14 H170 Q200 14 200 40" fill="none" stroke="#163f25" strokeWidth={10} />
      <Rect x={58} y={60} width={144} height={140} rx={12} fill="#163f25" />
      <Rect x={70} y={72} width={46} height={34} rx={8} fill={C.peach} />
      <Rect x={128} y={68} width={22} height={44} rx={6} fill={C.turquoise} />
      <Rect x={160} y={74} width={32} height={32} rx={8} fill={C.coral} />
      <Rect x={70} y={120} width={56} height={30} rx={4} fill={C.surface300} />
      <G fill={C.cream}>
        <SvgText x={93} y={116} fontSize={8} fontWeight="800" textAnchor="middle">ЕДА</SvgText>
        <SvgText x={139} y={124} fontSize={8} fontWeight="800" textAnchor="middle">ВОДА</SvgText>
        <SvgText x={176} y={117} fontSize={8} fontWeight="800" textAnchor="middle">ОДЕЖДА</SvgText>
        <SvgText x={98} y={162} fontSize={8} fontWeight="800" textAnchor="middle">КАРТА ПУТИ</SvgText>
      </G>
      <Rect x={136} y={134} width={58} height={56} rx={10} fill={item ? C.surface300 : 'none'} stroke={C.peach} strokeWidth={2} strokeDasharray={item ? undefined : '6 5'} />
      {item
        ? <SvgText x={165} y={167} fontSize={13} fontFamily="Neucha" fill={C.cream} textAnchor="middle">{short(item, 9)}</SvgText>
        : <SvgText x={165} y={166} fontSize={7} fontWeight="800" fill={C.peach} textAnchor="middle">ТВОЁ МЕСТО</SvgText>}
    </Svg>
  );
}
