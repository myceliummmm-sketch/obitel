/** Предметы дома PRISMA · карты 15–21 */
import React from 'react';
import { Image, View } from 'react-native';
import { ART } from '../../assets';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME } from '../../theme';
import { Txt } from '../../ui/text';
import { Chalk, Halo, Ink, Label, P, Paper, Pic, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const H = HOUSE_THEME.prisma;
const DIM = 'rgba(246,234,214,0.38)';
/** Вещь по центру поля заданного размера */
const Box = ({ w, h, children }: { w: number; h: number; children: React.ReactNode }) => (
  <View style={{ width: w, height: h }}>{children}</View>
);
const at = (left: number, top: number) => ({ position: 'absolute' as const, left, top });
/** есть ли рисованная деталь (assets/art/part-<k>.webp); нет — рисуем старую SVG-деталь */
const has = (k: string) => !!ART.parts[k];
/** Пропорции рисованных деталей (ширина / высота, картинки обрезаны по содержимому) */
const AR: Record<string, number> = {
  '15-fire': 1.231, '15-box': 1.86, '16-badge': 1.0, '17-kettle': 0.847, '18-closed': 1.331, '18-open': 1.155,
  '19-tree': 0.423, '21-blue': 0.481, '21-wine': 0.416, '21-shaker': 0.436, '21-glass': 0.647,
};
/** Кусок рисованной детали w×h: только прямоугольник [x0..x1]×[y0..y1] (доли), на своём месте */
function Crop({ k, w, h, x0, y0, x1 = 1, y1 = 1, dim, tint }: { k: string; w: number; h: number; x0: number; y0: number; x1?: number; y1?: number; dim?: number; tint?: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x0 * w, top: y0 * h, width: (x1 - x0) * w, height: (y1 - y0) * h, overflow: 'hidden' }}>
      <Image source={ART.parts[k]} resizeMode="contain" style={{ position: 'absolute', left: -x0 * w, top: -y0 * h, width: w, height: h, opacity: dim ?? 1, tintColor: tint }} />
    </View>
  );
}

/* ---------- 15 · Костёр · спичечный коробок ---------- */
/** На коробке ответы стоят в именительном: «друзья · истории» */
const NOM: Record<string, string> = {
  'семью': 'семья', 'друзей': 'друзья', 'коллег': 'коллеги', 'новых людей': 'новые люди',
  'рассказывать истории': 'истории', 'жарить еду': 'еда', 'петь песни': 'песни', 'строить планы': 'планы',
};
const boxWords = (a: ObjProps['a']) => [val(a, 'who'), val(a, 'what')].filter(Boolean).map((x) => NOM[x] || x).join(' · ');

function Striker() {
  return (
    <View style={{ width: 15, borderRadius: 2, backgroundColor: '#3b2216', paddingVertical: 5, justifyContent: 'space-between', alignItems: 'center' }}>
      {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 9, height: 1.5, borderRadius: 1, backgroundColor: 'rgba(246,234,214,0.14)' }} />)}
    </View>
  );
}
function Matchbox({ a, mode }: { a: ObjProps['a']; mode: Mode }) {
  const t = boxWords(a);
  return (
    <View style={{ width: 236, height: 124, borderRadius: 5, backgroundColor: C.coralDeep, flexDirection: 'row', padding: 8, gap: 8, boxShadow: shadow(12, 24, 0.45) }}>
      <Striker />
      <View style={{ flex: 1, backgroundColor: P.paper, borderRadius: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, gap: 4 }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 4, right: 4, top: 4, bottom: 4, borderWidth: 1, borderColor: 'rgba(191,86,49,0.35)', borderRadius: 1 }} />
        <Label color={C.coralDeep} size={9}>К костру</Label>
        <Ink text={t} mode={mode} size={mode === 'scene' ? 44 : fit(t, 27, 12, 11)} lines={4} center ph={mode === 'scene' ? '?' : '· · ·'} />
      </View>
      <Striker />
    </View>
  );
}
function Match() {
  return (
    <View style={{ width: 96, height: 10, flexDirection: 'row', alignItems: 'center', transform: [{ rotate: '-38deg' }] }}>
      <View style={{ flex: 1, height: 6, borderTopLeftRadius: 2, borderBottomLeftRadius: 2, backgroundColor: '#e2c893', boxShadow: shadow(4, 8, 0.4) }} />
      <View style={{ width: 15, height: 10, borderRadius: 5, marginLeft: -4, backgroundColor: '#7a2c1c' }} />
    </View>
  );
}
function Tongue({ w, h, id }: { w: number; h: number; id: string }) {
  return (
    <Svg width={w} height={h} viewBox="0 0 60 100" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="74%" r="62%">
          <Stop offset="0" stopColor="#fffbe0" /><Stop offset="0.26" stopColor="#ffd45a" />
          <Stop offset="0.58" stopColor="#ff8a2a" /><Stop offset="1" stopColor="#ff501e" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d="M30 0 C42 28 58 46 58 68 C58 87 46 100 30 100 C14 100 2 87 2 68 C2 46 18 28 30 0Z" fill={`url(#${id})`} />
    </Svg>
  );
}
/** Рисованный коробок (вид сверху): слова — на кремовой крышке слева, справа видны спички */
function MatchboxArt({ a, mode, w }: { a: ObjProps['a']; mode: Mode; w: number }) {
  const t = boxWords(a);
  const h = w / AR['15-box'];
  return (
    <View style={{ width: w, height: h }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: w * 0.02, top: h * 0.06, width: w * 0.92, height: h * 0.9, borderRadius: 4, boxShadow: shadow(12, 22, 0.45) }} />
      <Pic k="15-box" w={w} h={h} style={{ position: 'absolute' }} />
      <View style={{ position: 'absolute', left: w * 0.05, top: h * 0.12, width: w * 0.51, height: h * 0.76, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderWidth: 1, borderColor: 'rgba(191,86,49,0.32)', borderRadius: 2 }} />
        <Label color={C.coralDeep} size={9}>К костру</Label>
        <Ink text={t} mode={mode} size={mode === 'scene' ? 40 : fit(t, Math.round(w * 0.1), 12, 11)} lines={3} center ph={mode === 'scene' ? '?' : '· · ·'} style={{ paddingHorizontal: 6 }} />
      </View>
    </View>
  );
}
function Campfire({ a, mode }: ObjProps) {
  const lit = isDone(a, mode);
  if (has('15-fire') && has('15-box')) {
    const fw = 262, fh = fw / AR['15-fire'];
    return (
      <Box w={300} h={256}>
        {lit ? (
          <>
            <Halo size={340} o={0.42} style={at(-20, -96)} />
            <View style={at(19, 2)}><Pic k="15-fire" w={fw} h={fh} /></View>
          </>
        ) : null}
        <View style={[at(lit ? 46 : 18, lit ? 140 : 62), { transform: [{ rotate: lit ? '-3deg' : '-5deg' }] }]}><MatchboxArt a={a} mode={mode} w={lit ? 208 : 264} /></View>
      </Box>
    );
  }
  return (
    <Box w={300} h={256}>
      {lit ? (
        <>
          <Halo size={320} o={0.5} style={at(-10, -60)} />
          <View style={[at(96, 62), { transform: [{ rotate: '-13deg' }] }]}><Tongue w={50} h={84} id="c15f2" /></View>
          <View style={[at(160, 58), { transform: [{ rotate: '14deg' }] }]}><Tongue w={48} h={82} id="c15f3" /></View>
          <View style={at(108, 0)}><Tongue w={84} h={156} id="c15f1" /></View>
          {[[92, 40], [204, 26], [176, 4]].map(([x, y], i) => <View key={i} style={[at(x, y), { width: 4, height: 4, borderRadius: 2, backgroundColor: '#ffd45a', boxShadow: '0px 0px 8px #ffb238' }]} />)}
        </>
      ) : null}
      <View style={[at(32, lit ? 126 : 76), { transform: [{ rotate: lit ? '-3deg' : '-5deg' }] }]}><Matchbox a={a} mode={mode} /></View>
      {lit ? null : <View style={at(186, 50)}><Match /></View>}
    </Box>
  );
}

/* ---------- 16 · Ян · значок ---------- */
function YinYang({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx={100} cy={100} r={96} fill={P.paper} />
      <Path d="M100 4 A96 96 0 0 1 100 196 A48 48 0 0 1 100 100 A48 48 0 0 0 100 4Z" fill={H.bg} />
      <Circle cx={100} cy={52} r={13} fill={H.bg} />
      <Circle cx={100} cy={148} r={13} fill={P.paper} />
      <Circle cx={100} cy={100} r={96} fill="none" stroke={C.gold} strokeWidth={2.5} />
    </Svg>
  );
}
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const a0 = (i * 30 - 7.5) * (Math.PI / 180), a1 = (i * 30 + 7.5) * (Math.PI / 180), r = 80;
  const p = (a: number) => `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
  return `M100 100 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}Z`;
}).join(' ');
/** Круглый значок на булавке: латунный обод, эмаль с лучами, слово — от руки */
function Badge({ a, mode, size, tilt = -7, lift }: { a: ObjProps['a']; mode: Mode; size: number; tilt?: number; lift?: boolean }) {
  const t = val(a, 'word');
  const inner = size * 0.7;
  if (has('16-badge')) {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: tilt + 'deg' }], boxShadow: lift ? shadow(22, 30, 0.5) : shadow(8, 16, 0.45) }}>
        <Pic k="16-badge" w={size} h={size} style={{ position: 'absolute', left: 0, top: 0 }} />
        <View style={{ width: size * 0.74, alignItems: 'center' }}>
          <Ink text={t} mode={mode} size={fit(t, size * 0.2, Math.max(12, size * 0.09), 7)} lines={2} center ph="· · ·" />
        </View>
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: tilt + 'deg' }], boxShadow: lift ? shadow(22, 30, 0.5) : shadow(8, 16, 0.45) }}>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="c16rim" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={P.brassLit} /><Stop offset="0.5" stopColor={P.brass} /><Stop offset="1" stopColor={P.brassDark} />
          </LinearGradient>
        </Defs>
        <Circle cx={100} cy={100} r={99} fill="url(#c16rim)" />
        <Circle cx={100} cy={100} r={86} fill={P.paper} />
        <Path d={RAYS} fill={P.brassLit} opacity={0.34} />
        <Circle cx={100} cy={100} r={86} fill="none" stroke={P.brassDark} strokeWidth={1.5} opacity={0.6} />
        <Circle cx={100} cy={100} r={80} fill="none" stroke={C.gold} strokeWidth={1} />
      </Svg>
      <View style={{ width: inner, alignItems: 'center' }}>
        <Ink text={t} mode={mode} size={fit(t, size * 0.2, Math.max(12, size * 0.09), 7)} lines={2} center ph="· · ·" />
      </View>
    </View>
  );
}
function Lapel() {
  return (
    <Svg width={280} height={250} viewBox="0 0 280 250">
      <Defs>
        <LinearGradient id="c16lap" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={H.glow} /><Stop offset="1" stopColor={H.s2} />
        </LinearGradient>
      </Defs>
      <Rect width={280} height={250} rx={18} fill={H.s1} />
      <Path d="M18 0 H176 L214 96 L176 118 L108 250 H0 V18 A18 18 0 0 1 18 0Z" fill="url(#c16lap)" />
      <Path d="M176 0 L214 96 L176 118 L108 250" fill="none" stroke={H.soft} strokeWidth={1} opacity={0.28} />
      <Path d="M166 6 L200 94 L168 112 L100 244" fill="none" stroke={DIM} strokeWidth={1.2} strokeDasharray="5 5" opacity={0.6} />
      <Path d="M214 96 L262 76" stroke={H.s3} strokeWidth={2} />
      <Circle cx={236} cy={196} r={9} fill={H.s3} />
      <Circle cx={233} cy={196} r={1.4} fill={H.s1} /><Circle cx={239} cy={196} r={1.4} fill={H.s1} />
    </Svg>
  );
}
function Yang({ a, mode }: ObjProps) {
  if (mode === 'scene') {
    return (
      <Box w={300} h={236}>
        <View style={at(50, 0)}><YinYang size={200} /></View>
        <Label color={C.cream} size={11} style={at(88, 212)}>Ян</Label>
        <Label color={DIM} size={11} style={at(186, 212)}>Инь</Label>
      </Box>
    );
  }
  if (mode === 'live' || mode === 'done') {
    const pinned = isDone(a, mode);
    return (
      <Box w={300} h={250}>
        <View style={at(10, 0)}><Lapel /></View>
        {pinned ? null : <View style={[at(28, 62), { width: 150, height: 150, borderRadius: 75, borderWidth: 1.5, borderStyle: 'dashed', borderColor: DIM }]} />}
        <View style={pinned ? at(22, 56) : at(128, 18)}><Badge a={a} mode={mode} size={pinned ? 162 : 150} tilt={pinned ? -7 : 8} lift={!pinned} /></View>
      </Box>
    );
  }
  if (mode === 'empty') return <Box w={300} h={220}><View style={at(50, 10)}><Badge a={a} mode={mode} size={200} /></View></Box>;
  const d = val(a, 'def');
  return (
    <Box w={300} h={278}>
      <View style={at(68, 0)}><Badge a={a} mode={mode} size={164} /></View>
      <View style={[at(0, 176), { width: 300, height: 102, justifyContent: 'center' }]}>
        <Chalk text={d} mode={mode} size={fit(d, 27, 19, 40)} lines={4} center />
      </View>
    </Box>
  );
}

/* ---------- 17 · Лев · чайник ---------- */
const FLAMES = [44, 60, 76, 92, 108, 124, 140, 156];
/** Эмалированный чайник на плите. hot — свистит на большом огне, off — плита выключена */
function Kettle({ size, hot, off }: { size: number; hot?: boolean; off?: boolean }) {
  const k = size / 200;
  const fh = hot ? 20 : 8;
  const ang = hot ? 52 : -52;
  if (has('17-kettle')) {
    const h = size / AR['17-kettle'];
    const d = Math.max(16, 22 * k);
    return (
      <View style={{ width: size, height: h }}>
        {hot ? <Halo size={size * 0.9} color="#5b9be8" o={0.35} style={{ left: size * 0.12, top: h * 0.66 }} /> : null}
        {hot ? <Pic k="17-kettle" w={size} h={h} style={{ position: 'absolute' }} /> : (
          <>
            {/* без пара: верхняя полоса — без клуба слева, нижняя — без хвостика пара */}
            <Crop k="17-kettle" w={size} h={h} x0={0.31} y0={0} y1={0.26} />
            <Crop k="17-kettle" w={size} h={h} x0={0.26} y0={0.26} y1={0.37} />
            <Crop k="17-kettle" w={size} h={h} x0={0.2} y0={0.37} />
          </>
        )}
        {off ? <View pointerEvents="none" style={{ position: 'absolute', left: size * 0.36, top: h * 0.83, width: size * 0.3, height: h * 0.06, borderRadius: 99, backgroundColor: '#2a2e36' }} /> : null}
        {/* ручка конфорки: мин — макс */}
        <View style={{ position: 'absolute', left: size * 0.5 - d * 2.4, bottom: -d * 0.35, width: d * 4.8, height: d * 1.15, borderRadius: d, backgroundColor: P.black, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: d * 0.3, boxShadow: shadow(4, 8, 0.4), borderWidth: 1, borderColor: 'rgba(246,234,214,0.12)' }}>
          <Label size={Math.max(6.5, 7 * k)} color={hot || off ? DIM : C.leaf} style={{ letterSpacing: 0.8 }}>мин</Label>
          <Svg width={d * 0.8} height={d * 0.8} viewBox="0 0 28 28">
            <Defs>
              <LinearGradient id="c17knob" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#e9edf1" /><Stop offset="1" stopColor={P.steel} /></LinearGradient>
            </Defs>
            <Circle cx={14} cy={14} r={13} fill="url(#c17knob)" />
            <Line x1={14} y1={14} x2={14} y2={4} stroke={hot ? C.coral : P.black} strokeWidth={3} strokeLinecap="round" transform={`rotate(${off ? -90 : ang} 14 14)`} />
          </Svg>
          <Label size={Math.max(6.5, 7 * k)} color={hot ? C.coral : DIM} style={{ letterSpacing: 0.8 }}>макс</Label>
        </View>
      </View>
    );
  }
  return (
    <View style={{ width: size, height: 234 * k }}>
      <Svg width={size} height={234 * k} viewBox="0 0 200 234">
        <Defs>
          <RadialGradient id="c17body" cx="36%" cy="30%" r="82%">
            <Stop offset="0" stopColor="#f6a07c" /><Stop offset="0.45" stopColor={C.coral} /><Stop offset="1" stopColor="#8a3516" />
          </RadialGradient>
          <LinearGradient id="c17lid" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.45" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brass} />
          </LinearGradient>
          <LinearGradient id="c17gas" x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor={H.soft} /><Stop offset="0.5" stopColor="#5b9be8" /><Stop offset="1" stopColor="#5b9be8" stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="c17knob" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#e9edf1" /><Stop offset="1" stopColor={P.steel} />
          </LinearGradient>
        </Defs>
        {hot ? (
          <G fill="none" stroke={C.cream} strokeLinecap="round">
            <Path d="M186 62 C178 52 196 46 188 36 C180 26 196 20 190 8" strokeWidth={4} opacity={0.8} />
            <Path d="M170 50 C164 42 176 38 170 28" strokeWidth={3} opacity={0.45} />
          </G>
        ) : null}
        {/* чайник */}
        <Path d="M150 110 Q176 100 186 72 L194 76 Q186 108 156 126Z" fill="url(#c17body)" />
        <Rect x={181} y={62} width={16} height={12} rx={3} fill="url(#c17lid)" transform="rotate(-28 189 68)" />
        <Path d="M62 80 Q100 14 138 80" fill="none" stroke={P.black} strokeWidth={11} strokeLinecap="round" />
        <Path d="M30 170 Q20 116 54 90 Q100 64 146 90 Q180 116 170 170Z" fill="url(#c17body)" />
        <Path d="M50 104 Q56 88 74 82" fill="none" stroke={C.cream} strokeOpacity={0.5} strokeWidth={6} strokeLinecap="round" />
        <Rect x={28} y={162} width={144} height={12} rx={6} fill="#7a2e14" />
        <Ellipse cx={100} cy={86} rx={36} ry={9} fill="url(#c17lid)" />
        <Path d="M90 84 Q100 66 110 84Z" fill={P.black} />
        {/* конфорка и огонь */}
        {off ? null : FLAMES.map((x) => <Path key={x} d={`M${x} 194 Q${x - 6} ${194 - fh * 0.5} ${x} ${194 - fh} Q${x + 6} ${194 - fh * 0.5} ${x} 194Z`} fill="url(#c17gas)" />)}
        <Rect x={22} y={174} width={156} height={4} rx={2} fill="#3a4250" />
        <Rect x={30} y={178} width={6} height={16} fill="#3a4250" /><Rect x={164} y={178} width={6} height={16} fill="#3a4250" />
        {/* панель плиты с ручкой */}
        <Rect x={8} y={194} width={184} height={40} rx={8} fill={P.black} />
        <Rect x={8.5} y={194.5} width={183} height={39} rx={7.5} fill="none" stroke="rgba(246,234,214,0.1)" />
        <Circle cx={100} cy={214} r={14} fill="url(#c17knob)" />
        <Line x1={100} y1={214} x2={100} y2={203} stroke={hot ? C.coral : P.black} strokeWidth={3} strokeLinecap="round" transform={`rotate(${off ? -52 : ang} 100 214)`} />
      </Svg>
      <Label size={Math.max(7, 8 * k)} color={hot || off ? DIM : C.leaf} style={{ position: 'absolute', left: 22 * k, top: 208 * k }}>мин</Label>
      <Label size={Math.max(7, 8 * k)} color={hot ? C.coral : DIM} style={{ position: 'absolute', right: 18 * k, top: 208 * k }}>макс</Label>
    </View>
  );
}
function Lion({ a, mode, active }: ObjProps) {
  if (mode === 'scene') return <Box w={320} h={250}>{has('17-kettle') ? <View style={at(62, 2)}><Kettle size={196} hot /></View> : <View style={at(54, 2)}><Kettle size={212} hot /></View>}</Box>;
  const quiet = isDone(a, mode);
  const no = val(a, 'no'), t = val(a, 'instead');
  if (mode === 'live') {
    return (
      <Box w={320} h={170}>
        {has('17-kettle') ? <View style={at(10, 2)}><Kettle size={132} hot={!quiet} /></View> : <View style={at(6, 2)}><Kettle size={143} hot={!quiet} /></View>}
        <Paper w={156} minH={150} tilt={2} pad={11} style={[at(158, 8), { gap: 3 }]}>
          <Label size={8}>когда слышу «нет»</Label>
          <Ink text={no} mode={mode} size={fit(no, 16, 12, 16)} lines={2} color={P.pencil} />
          <View style={{ height: 1, backgroundColor: P.rule, marginVertical: 4 }} />
          <Label size={8} color={active === 'instead' ? C.coralDeep : P.brown}>вместо давления</Label>
          <Ink text={t} mode={mode} size={fit(t, 18, 11, 16)} lines={5} ph="· · ·" />
        </Paper>
      </Box>
    );
  }
  return (
    <Box w={320} h={236}>
      <View style={at(0, has('17-kettle') ? 22 : 36)}><Kettle size={168} off={mode === 'empty'} /></View>
      <Paper w={158} minH={176} tilt={2} pad={13} style={[at(160, 44), { gap: 6 }]}>
        <Label size={9}>вместо давления</Label>
        <Ink text={t} mode={mode} size={fit(t, 27, 15, 24)} lines={8} ph="· · ·" />
      </Paper>
    </Box>
  );
}

/* ---------- 18 · Мастерская · лист сборки ---------- */
const PARTS: [string, string, string][] = [['A', 'a', 'главное'], ['B', 'b', 'делает сильнее'], ['C', 'c', 'делает сильнее']];
const CARDBOARD = '#b88a56', CARDBOARD_LIT = '#cba06a', CARDBOARD_DARK = '#8f6638';
function Dot({ l, on, size = 24, dashed }: { l: string; on?: boolean; size?: number; dashed?: boolean }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' },
      dashed ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: DIM } : { backgroundColor: on ? P.brass : P.black }]}>
      <Txt style={{ fontFamily: F.sansBold, fontSize: size * 0.46, lineHeight: size * 0.6, color: dashed ? C.cream : on ? P.black : P.paper }}>{l}</Txt>
    </View>
  );
}
function PartRow({ a, mode, part, active, lines }: { a: ObjProps['a']; mode: Mode; part: [string, string, string]; active?: string; lines: number }) {
  const [l, k, name] = part;
  const t = val(a, k);
  const cur = mode === 'live' && active === k;
  const core = k === 'a';
  return (
    <View style={[{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 4, paddingHorizontal: 7, borderWidth: 1.5 },
      cur ? { backgroundColor: C.coral, borderColor: C.coral } : core ? { borderColor: P.brass, backgroundColor: 'rgba(200,150,74,0.12)' } : { borderColor: P.paperEdge, borderStyle: 'dashed' }]}>
      <Dot l={l} on={core && !cur} size={22} />
      <View style={{ flex: 1 }}>
        <Label size={7.5} color={cur ? C.night : P.brown}>{name}</Label>
        <Ink text={t} mode={mode} size={fit(t, 17, 11, 20)} lines={lines} color={cur ? C.night : P.ink} />
      </View>
    </View>
  );
}
function CardboardBox({ a, mode, open }: { a: ObjProps['a']; mode: Mode; open: boolean }) {
  const t = val(a, 'what');
  if (has('18-closed') && has('18-open')) {
    const tag = (w: number) => (
      <Paper w={w} pad={7} tilt={-3} style={{ alignItems: 'center', gap: 1, boxShadow: shadow(3, 6, 0.3) }}>
        <Label size={8}>собираю</Label>
        <Ink text={t} mode={mode} size={fit(t, 17, 11, 16)} lines={2} center ph="· · ·" />
      </Paper>
    );
    if (!open) {
      const bh = 162, bw = bh * AR['18-closed'];
      return (
        <Box w={300} h={170}>
          <View style={at((300 - bw) / 2, 4)}><Pic k="18-closed" w={bw} h={bh} /></View>
          <View style={at(58, 92)}>{tag(132)}</View>
        </Box>
      );
    }
    const bh = 138, bw = bh * AR['18-open'];
    return (
      <Box w={300} h={170}>
        <View style={at((300 - bw) / 2, 30)}><Pic k="18-open" w={bw} h={bh} /></View>
        <View style={[at(84, 0), { width: 132, flexDirection: 'row', justifyContent: 'space-between' }]}>
          <View style={{ marginTop: 6 }}><Dot l="A" on size={34} /></View><Dot l="B" dashed size={34} /><View style={{ marginTop: 6 }}><Dot l="C" dashed size={34} /></View>
        </View>
        <View style={at(56, 112)}>{tag(124)}</View>
      </Box>
    );
  }
  return (
    <Box w={300} h={170}>
      {open ? (
        <>
          <View style={[at(74, 0), { width: 152, flexDirection: 'row', justifyContent: 'space-between' }]}>
            <Dot l="A" on size={38} /><Dot l="B" dashed size={38} /><Dot l="C" dashed size={38} />
          </View>
          <View style={[at(26, 50), { width: 74, height: 13, borderRadius: 2, backgroundColor: CARDBOARD_LIT, transformOrigin: 'right bottom', transform: [{ rotate: '24deg' }] }]} />
          <View style={[at(200, 50), { width: 74, height: 13, borderRadius: 2, backgroundColor: CARDBOARD_LIT, transformOrigin: 'left bottom', transform: [{ rotate: '-24deg' }] }]} />
          <View style={[at(56, 60), { width: 188, height: 12, backgroundColor: P.woodDark }]} />
        </>
      ) : (
        <View style={[at(50, 46), { width: 200, height: 20, borderRadius: 2, backgroundColor: CARDBOARD_LIT, boxShadow: shadow(3, 6, 0.25) }]} />
      )}
      <View style={[at(56, 64), { width: 188, height: 104, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: CARDBOARD, alignItems: 'center', justifyContent: 'center', boxShadow: shadow(10, 20, 0.4) }]}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, backgroundColor: CARDBOARD_DARK, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }} />
        <Paper w={156} pad={8} style={{ alignItems: 'center', gap: 2, boxShadow: shadow(2, 4, 0.2) }}>
          <Label size={8}>собираю</Label>
          <Ink text={t} mode={mode} size={fit(t, 17, 11, 18)} lines={3} center ph="· · ·" />
        </Paper>
      </View>
      {open ? null : <View style={[at(138, 40), { width: 24, height: 50, backgroundColor: 'rgba(233,205,150,0.8)' }]} />}
    </Box>
  );
}
function Workshop({ a, mode, active }: ObjProps) {
  if (mode === 'live' && !active) return <CardboardBox a={a} mode={mode} open={!!a._mg} />;
  if (mode === 'live') {
    return (
      <Box w={300} h={170}>
        <Paper w={300} h={166} pad={8} style={{ gap: 5 }}>
          {PARTS.map((p) => <PartRow key={p[1]} a={a} mode={mode} part={p} active={active} lines={2} />)}
        </Paper>
      </Box>
    );
  }
  const t = val(a, 'what');
  const blank = mode === 'scene' || mode === 'empty';
  return (
    <Box w={300} h={280}>
      <Paper w={272} h={274} pad={13} tilt={-1.5} style={at(14, 3)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6, borderBottomWidth: 1.5, borderColor: P.black }}>
          <Label size={10} color={P.black}>Инструкция · 30 дней</Label>
          <Dot l="1" size={18} />
        </View>
        <Label size={8} style={{ marginTop: 8 }}>собираю</Label>
        <View style={{ height: 46, justifyContent: 'center' }}>
          <Ink text={blank ? '' : t} mode={mode} size={fit(t, 22, 13, 20)} lines={2} ph="· · ·" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          {Array.from({ length: 30 }, (_, i) => <View key={i} style={{ width: 6, height: 5, borderRadius: 1, backgroundColor: blank ? P.paperShade : P.brass }} />)}
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          {PARTS.map((p) => <PartRow key={p[1]} a={blank ? {} : a} mode={mode} part={p} lines={2} />)}
        </View>
      </Paper>
    </Box>
  );
}

/* ---------- 19 · Обоняние · ёлочка на зеркале ---------- */
const SCENT: Record<string, string> = {
  'зелёный': '#3f9a5c', 'янтарный': '#dfa246', 'красный': '#c9482f', 'синий': '#5b86d6',
  'фиолетовый': '#9a6ad0', 'тёплый коричневый': '#8c6a46', 'белый': '#efe3cd', 'чёрный': '#3a3531',
};
const TREE = 'M60 4 L84 44 H72 L98 84 H84 L112 126 H69 V154 H51 V126 H8 L36 84 H22 L48 44 H36Z';
function Tree({ w, color, ghost }: { w: number; color: string; ghost?: boolean }) {
  return (
    <Svg width={w} height={(w * 160) / 120} viewBox="0 0 120 160">
      {ghost
        ? <Path d={TREE} fill="rgba(246,234,214,0.08)" stroke="rgba(246,234,214,0.6)" strokeWidth={1.6} strokeDasharray="6 5" strokeLinejoin="round" />
        : (
          <>
            <Path d={TREE} fill={color} stroke={color} strokeWidth={5} strokeLinejoin="round" />
            <Path d="M60 4 L84 44 H72 L98 84 H84 L112 126 H69 V154 H60Z" fill="#000" opacity={0.14} />
            <Path d={TREE} fill="none" stroke="rgba(246,234,214,0.3)" strokeWidth={1} strokeLinejoin="round" />
          </>
        )}
      <Circle cx={60} cy={24} r={4.5} fill={H.bg} stroke={ghost ? DIM : 'rgba(0,0,0,0.25)'} strokeWidth={1} />
    </Svg>
  );
}
/** Рисованная ёлочка на нитке. Цвет запаха — лессировкой поверх картона (нитка не красится);
 *  ghost — некрашеная кремовая заготовка для «твоя очередь» */
function TreeArt({ h, tint, ghost }: { h: number; tint: string; ghost?: boolean }) {
  const w = h * AR['19-tree'];
  const c = ghost ? '#efe3cd' : tint === 'зелёный' ? '' : SCENT[tint] || '';
  const y0 = 0.22;
  return (
    <View style={{ width: w, height: h }}>
      <Pic k="19-tree" w={w} h={h} style={{ position: 'absolute' }} />
      {c ? (
        <>
          <Crop k="19-tree" w={w} h={h} x0={0} y0={y0} tint={c} dim={ghost ? 0.9 : 0.84} />
          <Crop k="19-tree" w={w} h={h} x0={0} y0={y0} dim={ghost ? 0.2 : 0.24} />
        </>
      ) : null}
    </View>
  );
}
function Mirror() {
  return (
    <View style={{ width: 214, height: 46, borderRadius: 14, backgroundColor: P.black, padding: 5, boxShadow: shadow(8, 16, 0.5) }}>
      <View style={{ flex: 1, borderRadius: 9, backgroundColor: H.s3, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(197,218,242,0.25)' }}>
        <View style={{ position: 'absolute', left: 70, top: -30, width: 26, height: 100, backgroundColor: 'rgba(197,218,242,0.14)', transform: [{ rotate: '28deg' }] }} />
        <View style={{ position: 'absolute', left: 108, top: -30, width: 8, height: 100, backgroundColor: 'rgba(197,218,242,0.1)', transform: [{ rotate: '28deg' }] }} />
      </View>
    </View>
  );
}
function ScentTag({ a, mode, w, size }: { a: ObjProps['a']; mode: Mode; w: number; size: number }) {
  const t = val(a, 'smell');
  return (
    <Paper w={w} pad={10} tilt={-4} style={{ alignItems: 'center', gap: 3, paddingBottom: 12 }}>
      <Label size={8} color={C.coralDeep}>Мой проект пахнет:</Label>
      <Ink text={t} mode={mode} size={mode === 'scene' ? 40 : fit(t, size, 13, 14)} lines={3} center ph={mode === 'scene' ? '?' : '· · ·'} />
    </Paper>
  );
}
function Smell({ a, mode }: ObjProps) {
  const color = SCENT[val(a, 'color')] || SCENT['зелёный'];
  if (has('19-tree')) {
    const tint = val(a, 'color') || 'зелёный';
    if (mode === 'live') {
      return (
        <Box w={300} h={170}>
          <View style={at(22, -4)}><TreeArt h={176} tint={tint} /></View>
          <View style={at(112, 40)}><ScentTag a={a} mode={mode} w={184} size={21} /></View>
        </Box>
      );
    }
    return (
      <Box w={300} h={278}>
        <View style={at(91, -6)}><TreeArt h={280} tint={tint} ghost={mode === 'empty'} /></View>
        <View style={at(54, 168)}><ScentTag a={a} mode={mode} w={192} size={24} /></View>
      </Box>
    );
  }
  if (mode === 'live') {
    return (
      <Box w={300} h={170}>
        <View style={[at(60, 0), { width: 1.5, height: 14, backgroundColor: DIM }]} />
        <View style={at(4, 6)}><Tree w={114} color={color} /></View>
        <View style={at(112, 34)}><ScentTag a={a} mode={mode} w={184} size={21} /></View>
      </Box>
    );
  }
  return (
    <Box w={300} h={278}>
      <View style={at(43, 0)}><Mirror /></View>
      <View style={[at(149, 46), { width: 1.5, height: 22, backgroundColor: DIM }]} />
      <View style={at(70, 60)}><Tree w={160} color={color} ghost={mode === 'empty'} /></View>
      <View style={at(54, 176)}><ScentTag a={a} mode={mode} w={192} size={24} /></View>
    </Box>
  );
}

/* ---------- 20 · Collab · пазл на двоих ---------- */
const PIECE_A = 'M0 0 H100 V34.75 A13 13 0 1 1 100 55.25 V90 H0Z';
const PIECE_B = 'M0 0 H110 V90 H0 V55.25 A13 13 0 1 0 0 34.75Z';
function Pieces({ a, mode, k, joined }: { a: ObjProps['a']; mode: Mode; k: number; joined: boolean }) {
  const gap = joined ? 0 : 36;
  const W = 210 + gap;
  const ghost = mode === 'empty';
  const who = val(a, 'who');
  const bx = (100 + gap) * k;
  return (
    <View style={{ width: W * k, height: 90 * k }}>
      <Svg width={W * k} height={90 * k} viewBox={`0 0 ${W} 90`}>
        <Defs>
          <LinearGradient id="c20a" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brass} /></LinearGradient>
          <LinearGradient id="c20b" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={H.soft} /><Stop offset="1" stopColor={H.accent} /></LinearGradient>
        </Defs>
        {ghost ? (
          <G fill="rgba(246,234,214,0.05)" stroke={DIM} strokeWidth={1.5} strokeDasharray="6 5">
            <Path d={PIECE_B} transform={`translate(${100 + gap} 0)`} /><Path d={PIECE_A} />
          </G>
        ) : (
          <>
            <Path d={PIECE_B} transform={`translate(${100 + gap} 0)`} fill="url(#c20b)" />
            <Path d={PIECE_A} fill="url(#c20a)" />
            <Path d={PIECE_A} fill="none" stroke="rgba(58,36,18,0.35)" strokeWidth={1} />
          </>
        )}
      </Svg>
      {ghost ? null : (
        <>
          <View style={{ position: 'absolute', left: 0, top: 0, width: 100 * k, height: 90 * k, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.hand, fontSize: 46 * k, lineHeight: 52 * k, color: P.woodDark }}>я</Txt>
          </View>
          <View style={{ position: 'absolute', left: bx + 22 * k, top: 0, width: 84 * k, height: 90 * k, alignItems: 'center', justifyContent: 'center' }}>
            <Ink text={who} mode={mode} size={fit(who, 44 * k, 16, 3)} lines={2} center ph={mode === 'scene' ? '?' : ''} style={mode === 'scene' ? { color: P.ink, opacity: 0.55 } : undefined} />
          </View>
        </>
      )}
    </View>
  );
}
function Collab({ a, mode, active }: ObjProps) {
  const t = val(a, 'together');
  const joined = isDone(a, mode);
  if (mode === 'scene' || mode === 'empty') return <Box w={300} h={120}><View style={at(4.8, 6)}><Pieces a={a} mode={mode} k={1.18} joined={false} /></View></Box>;
  if (mode === 'live') {
    return (
      <Box w={300} h={170}>
        <View style={{ alignItems: 'center', paddingTop: 4 }}><Pieces a={a} mode={mode} k={1} joined={joined} /></View>
        <View style={{ height: 70, justifyContent: 'center', paddingHorizontal: 10 }}>
          <Chalk text={t} mode={mode} size={fit(t, 19, 14, 40)} lines={3} center color={active === 'together' ? C.peach : C.cream} ph="· · ·" />
        </View>
      </Box>
    );
  }
  return (
    <Box w={300} h={262}>
      <View style={{ alignItems: 'center', paddingTop: 6 }}><Pieces a={a} mode={mode} k={1.3} joined /></View>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 6 }}>
        <Chalk text={t} mode={mode} size={fit(t, 29, 19, 44)} lines={5} center />
      </View>
    </Box>
  );
}

/* ---------- 21 · Симбиоз · коктейль ---------- */
function Bottle({ a, mode, k, s, glass, dark, cur }: { a: ObjProps['a']; mode: Mode; k: string; s: number; glass: string; dark: string; cur?: boolean }) {
  const t = val(a, k);
  const ghost = mode === 'empty';
  const id = 'c21b' + k;
  return (
    <View style={{ width: 84 * s, height: 150 * s }}>
      <Svg width={84 * s} height={150 * s} viewBox="0 0 84 150">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={glass} /><Stop offset="1" stopColor={dark} /></LinearGradient>
        </Defs>
        <Rect x={35} y={10} width={14} height={32} fill={`url(#${id})`} opacity={ghost ? 0.45 : 1} />
        <Path d="M8 64 Q8 42 34 40 H50 Q76 42 76 64 V138 Q76 148 66 148 H18 Q8 148 8 138Z" fill={`url(#${id})`} opacity={ghost ? 0.45 : 1} />
        <Rect x={15} y={56} width={5} height={78} rx={2.5} fill={C.cream} opacity={0.22} />
        <Rect x={32} y={0} width={20} height={12} rx={3} fill={P.brass} />
      </Svg>
      <View style={{ position: 'absolute', left: 6 * s, top: 72 * s, width: 72 * s, height: 56 * s, borderRadius: 2, backgroundColor: cur ? C.coral : P.paper, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, boxShadow: shadow(2, 4, 0.25) }}>
        <Ink text={t} mode={mode} size={mode === 'scene' ? 26 * s : fit(t, 18 * s, 10, 8)} lines={3} center color={cur ? C.night : P.ink} ph={mode === 'scene' ? '?' : '· · ·'} />
      </View>
    </View>
  );
}
function Shaker({ s }: { s: number }) {
  return (
    <Svg width={70 * s} height={150 * s} viewBox="0 0 70 150">
      <Defs>
        <LinearGradient id="c21steel" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#66707c" /><Stop offset="0.38" stopColor="#eef1f4" /><Stop offset="0.7" stopColor={P.steel} /><Stop offset="1" stopColor="#4f5863" />
        </LinearGradient>
      </Defs>
      <Rect x={25} y={0} width={20} height={18} rx={5} fill="url(#c21steel)" />
      <Path d="M13 46 Q13 18 35 16 Q57 18 57 46Z" fill="url(#c21steel)" />
      <Rect x={10} y={46} width={50} height={7} rx={2} fill="#4f5863" />
      <Path d="M11 53 H59 L52 144 Q51.5 150 46 150 H24 Q18.5 150 18 144Z" fill="url(#c21steel)" />
    </Svg>
  );
}
function Coupe({ s, full }: { s: number; full: boolean }) {
  return (
    <Svg width={100 * s} height={150 * s} viewBox="0 0 100 150">
      <Defs>
        <LinearGradient id="c21drink" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.peach} /><Stop offset="1" stopColor={C.coral} /></LinearGradient>
      </Defs>
      <Rect x={48.5} y={76} width={3} height={58} fill={C.cream} opacity={0.6} />
      <Ellipse cx={50} cy={136} rx={24} ry={5} fill={C.cream} opacity={0.6} />
      {full ? <Path d="M10.5 32 H89.5 Q84 72 50 76 Q16 72 10.5 32Z" fill="url(#c21drink)" /> : null}
      <Path d="M8 18 H92 Q92 72 50 78 Q8 72 8 18Z" fill="rgba(246,234,214,0.07)" stroke={C.cream} strokeOpacity={0.75} strokeWidth={2} strokeDasharray={full ? undefined : '6 5'} />
    </Svg>
  );
}
/** Кремовые этикетки на рисованных бутылках (доли картинки) */
const LABEL: Record<string, [number, number, number, number]> = { '21-blue': [0.15, 0.51, 0.87, 0.79], '21-wine': [0.165, 0.556, 0.865, 0.794] };
function BottleArt({ a, mode, k, pic, h, cur }: { a: ObjProps['a']; mode: Mode; k: string; pic: string; h: number; cur?: boolean }) {
  const t = val(a, k);
  const w = h * AR[pic];
  const [x0, y0, x1, y1] = LABEL[pic];
  const lw = (x1 - x0) * w;
  return (
    <View style={{ width: w, height: h }}>
      <Pic k={pic} w={w} h={h} />
      <View style={{ position: 'absolute', left: x0 * w, top: y0 * h, width: lw, height: (y1 - y0) * h, borderRadius: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, backgroundColor: cur ? C.coral : 'transparent' }}>
        <Ink text={t} mode={mode} size={mode === 'scene' ? h * 0.13 : fit(t, Math.min(h * 0.1, lw * 0.3), 10, 6)} lines={3} center color={cur ? C.night : P.ink} ph={mode === 'scene' ? '?' : '· · ·'} />
      </View>
    </View>
  );
}
function Symbiosis({ a, mode, active }: ObjProps) {
  const t = val(a, 'mid');
  const mixed = isDone(a, mode);
  const live = mode === 'live';
  if (has('21-blue') && has('21-wine') && has('21-shaker') && has('21-glass')) {
    const h = live ? 132 : mode === 'scene' || mode === 'empty' ? 166 : 178;
    const art = (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: h * 0.06 }}>
        <BottleArt a={a} mode={mode} k="x" pic="21-blue" h={h * 0.94} cur={live && active === 'x'} />
        <View style={{ width: h * AR['21-glass'], alignItems: 'center' }}>
          {mixed
            ? <Pic k="21-glass" w={h * AR['21-glass']} h={h} />
            : <View style={{ transform: [{ rotate: '8deg' }] }}><Pic k="21-shaker" w={h * 0.92 * AR['21-shaker']} h={h * 0.92} /></View>}
        </View>
        <BottleArt a={a} mode={mode} k="y" pic="21-wine" h={h * 0.94} cur={live && active === 'y'} />
      </View>
    );
    if (mode === 'scene' || mode === 'empty') return <Box w={300} h={172}><View style={{ paddingTop: 3 }}>{art}</View></Box>;
    if (live) {
      return (
        <Box w={300} h={170}>
          {art}
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 10 }}>
            <Chalk text={t} mode={mode} size={fit(t, 17, 12, 30)} lines={2} center color={active === 'mid' ? C.peach : C.cream} />
          </View>
        </Box>
      );
    }
    return (
      <Box w={300} h={276}>
        <Halo size={260} color={C.peach} o={0.22} style={at(20, -50)} />
        {art}
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 6 }}>
          <Chalk text={t} mode={mode} size={fit(t, 26, 18, 40)} lines={4} center />
        </View>
      </Box>
    );
  }
  const s = live ? 0.88 : 1.12;
  const row = (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 * s }}>
      <Bottle a={a} mode={mode} k="x" s={s} glass="#6f9fd8" dark="#2f578c" cur={live && active === 'x'} />
      <View style={{ width: 100 * s, alignItems: 'center' }}>
        {mixed || mode === 'empty' ? <Coupe s={s} full={mixed} /> : <View style={{ transform: [{ rotate: '8deg' }] }}><Shaker s={s} /></View>}
      </View>
      <Bottle a={a} mode={mode} k="y" s={s} glass="#b56a8c" dark="#6e2f4d" cur={live && active === 'y'} />
    </View>
  );
  if (mode === 'scene' || mode === 'empty') return <Box w={300} h={172}><View style={{ paddingTop: 2 }}>{row}</View></Box>;
  if (live) {
    return (
      <Box w={300} h={170}>
        {row}
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 10 }}>
          <Chalk text={t} mode={mode} size={fit(t, 17, 12, 30)} lines={2} center color={active === 'mid' ? C.peach : C.cream} />
        </View>
      </Box>
    );
  }
  return (
    <Box w={300} h={276}>
      {row}
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 6 }}>
        <Chalk text={t} mode={mode} size={fit(t, 26, 18, 40)} lines={4} center />
      </View>
    </Box>
  );
}

export const PRISMA_OBJ: Record<string, ObjDef> = {
  '15': { w: 300, h: 256, Obj: Campfire },
  '16': { w: 300, h: (m) => (m === 'scene' ? 236 : m === 'empty' ? 220 : m === 'live' || m === 'done' ? 250 : 278), Obj: Yang },
  '17': { w: 320, h: (m) => (m === 'live' ? 170 : m === 'scene' ? 250 : 236), Obj: Lion },
  '18': { w: 300, h: (m) => (m === 'live' ? 170 : 280), Obj: Workshop },
  '19': { w: 300, h: (m) => (m === 'live' ? 170 : 278), Obj: Smell },
  '20': { w: 300, h: (m) => (m === 'live' ? 170 : m === 'scene' || m === 'empty' ? 120 : 262), Obj: Collab },
  '21': { w: 300, h: (m) => (m === 'live' ? 170 : m === 'scene' || m === 'empty' ? 172 : 276), Obj: Symbiosis },
};
