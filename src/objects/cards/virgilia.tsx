/** Предметы дома VIRGILIA · карты 29–35 */
import React from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Image as SvgImage, Line, LinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ART } from '../../assets';
import { C, F, HOUSE_THEME } from '../../theme';
import { Txt } from '../../ui/text';
import { today } from '../../content/text';
import { headline } from '../../content/cards/virgilia';
import { Chalk, Ink, Label, P, Paper, Pic, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const H = HOUSE_THEME.virgilia;
const CREAM = (o: number) => `rgba(246,234,214,${o})`;
/** тёмная типографская краска на бумаге */
const PRINT = '#2a2320';


/** Рисованные предметы ART.obj лежат на холсте 600×600 с полями: рамка рисунка (x0, y0, x1, y1) */
const OBJ_BOX: Record<string, [number, number, number, number]> = {
  '29': [139, 4, 460, 596], '30': [68, 4, 531, 596], '30-b': [68, 4, 531, 596], '31': [191, 4, 408, 596],
};
/** ширина рисунка предмета при высоте h */
const objW = (k: string, h: number) => { const [x0, y0, x1, y1] = OBJ_BOX[k]; return Math.round(((x1 - x0) * h) / (y1 - y0)); };
/** Рисованный предмет целиком, обрезанный по рамке рисунка, высотой h. Нет картинки — запасной рисунок fb */
function ObjArt({ k, h, fb, dim, style }: { k: string; h: number; fb?: React.ReactNode; dim?: number; style?: StyleProp<ViewStyle> }) {
  const src = ART.obj[k];
  if (!src) return <>{fb ?? null}</>;
  const [x0, y0, , y1] = OBJ_BOX[k];
  const s = h / (y1 - y0);
  return (
    <View pointerEvents="none" style={[{ width: objW(k, h), height: h, overflow: 'hidden' }, style]}>
      <Image source={src} resizeMode="stretch" style={{ position: 'absolute', left: -x0 * s, top: -y0 * s, width: 600 * s, height: 600 * s, opacity: dim ?? 1 }} />
    </View>
  );
}

/* ---------- 29 · Инсайт · запотевшее зеркало ---------- */
/** Контур зеркала: сверху арка, снизу скруглённые углы */
function arch(w: number, h: number, rt: number, rb: number, d = 0) {
  const x0 = d, y0 = d, x1 = w - d, y1 = h - d, t = Math.max(1, rt - d), b = Math.max(1, rb - d);
  return `M${x0} ${y1 - b} L${x0} ${y0 + t} A${t} ${t} 0 0 1 ${x0 + t} ${y0} L${x1 - t} ${y0} A${t} ${t} 0 0 1 ${x1} ${y0 + t} L${x1} ${y1 - b} A${b} ${b} 0 0 1 ${x1 - b} ${y1} L${x0 + b} ${y1} A${b} ${b} 0 0 1 ${x0} ${y1 - b}Z`;
}
const MIRROR_ROWS: [string, string][] = [['дошло', 'got'], ['теперь вижу', 'see']];
function MirrorBody({ a, mode, active, w, h, small }: ObjProps & { w: number; h: number; small?: boolean }) {
  const clear = isDone(a, mode);
  const fr = small ? 7 : 9;
  const rt = small ? 92 : w / 2;
  const rows = MIRROR_ROWS.filter(([, k]) => !small || val(a, k) || active === k);
  return (
    <View style={{ width: w, height: h, borderTopLeftRadius: rt, borderTopRightRadius: rt, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, boxShadow: shadow() }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="c29frame" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={P.brassLit} /><Stop offset="0.38" stopColor={P.brassDark} />
            <Stop offset="0.6" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brassDark} />
          </LinearGradient>
          <LinearGradient id="c29fog" x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0" stopColor="#d6d2e2" /><Stop offset="0.55" stopColor="#aaa6c0" /><Stop offset="1" stopColor="#c4c0d4" />
          </LinearGradient>
          <LinearGradient id="c29clear" x1="0" y1="0" x2="0.5" y2="1">
            <Stop offset="0" stopColor="#4a3f6e" /><Stop offset="0.5" stopColor={H.s3} /><Stop offset="1" stopColor="#171026" />
          </LinearGradient>
          <RadialGradient id="c29mist" cx="40%" cy="42%" r="60%">
            <Stop offset="0" stopColor={C.cream} stopOpacity={0.45} /><Stop offset="1" stopColor={C.cream} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Path d={arch(w, h, rt, 16)} fill="url(#c29frame)" />
        <Path d={arch(w, h, rt, 16, fr)} fill={clear ? 'url(#c29clear)' : 'url(#c29fog)'} />
        {clear ? (
          <>
            <Line x1={w * 0.62} y1={h * 0.3} x2={w * 0.8} y2={h * 0.17} stroke={CREAM(0.2)} strokeWidth={small ? 5 : 7} strokeLinecap="round" />
            <Line x1={w * 0.7} y1={h * 0.34} x2={w * 0.82} y2={h * 0.25} stroke={CREAM(0.12)} strokeWidth={small ? 2.5 : 3.5} strokeLinecap="round" />
          </>
        ) : <Path d={arch(w, h, rt, 16, fr)} fill="url(#c29mist)" />}
        <Path d={arch(w, h, rt, 16, fr)} fill="none" stroke="rgba(20,12,30,0.35)" strokeWidth={1.5} />
      </Svg>
      <View style={{ position: 'absolute', left: fr + (small ? 22 : 16), right: fr + (small ? 22 : 16), top: fr + (small ? 14 : 54), bottom: fr + (small ? 8 : 14), alignItems: 'center', justifyContent: 'center', gap: small ? 5 : 9 }}>
        {mode === 'empty' ? <Txt style={{ fontFamily: F.hand, fontSize: 64, lineHeight: 70, color: '#8f8aa8' }}>?</Txt> : null}
        {mode !== 'empty' && mode !== 'scene' ? rows.map(([l, k]) => {
          const t = val(a, k);
          const cur = mode === 'live' && active === k;
          const size = small ? fit(t, 17, 12, 26) : fit(t, 25, 14, 26);
          return (
            <View key={k} style={{ alignItems: 'center', alignSelf: 'stretch', gap: 1 }}>
              <Label size={small ? 8 : 9} color={cur ? C.coralDeep : clear ? H.soft : '#6f6a8a'}>{l}</Label>
              {clear
                ? <Chalk text={t} mode={mode} size={size} lines={small ? 3 : 4} center />
                : t ? <Ink text={t} mode={mode} size={size} lines={small ? 3 : 4} color="#3a3357" center />
                  : <Txt style={{ fontFamily: F.hand, fontSize: 17, lineHeight: 19, color: '#8f8aa8' }}>· · ·</Txt>}
            </View>
          );
        }) : null}
      </View>
    </View>
  );
}
/** Стекло на рисунке obj-29 (координаты холста 600×600): ось, края стекла, где кончается арка */
const GLASS = { cx: 295, l: 226, r: 366, arch: 78, bottom: 468 };
/** Ближний план зеркала: верх рамы со стеклом, низ уходит в темноту; слова — на запотевшем стекле */
function MirrorClose({ a, mode, active, w, h, s, small }: ObjProps & { w: number; h: number; s: number; small?: boolean }) {
  const src = ART.obj['29'];
  if (!src) return <MirrorBody a={a} mode={mode} active={active} w={small ? 236 : 222} h={small ? 168 : 262} small={small} />;
  const clear = isDone(a, mode);
  const ox = w / 2 - GLASS.cx * s, oy = (small ? 2 : 6) - 4 * s;
  const gl = ox + GLASS.l * s, gw = (GLASS.r - GLASS.l) * s;
  const top = oy + GLASS.arch * s * (small ? 0.78 : 0.86);
  const fade = small ? 0.8 : 0.78;
  const rows = MIRROR_ROWS.filter(([, k]) => !small || val(a, k) || active === k);
  const id = small ? 'c29fadeS' : 'c29fadeL';
  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Defs>
          <LinearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={1} /><Stop offset={fade} stopColor="#ffffff" stopOpacity={1} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </LinearGradient>
          <Mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <Rect x={0} y={0} width={w} height={h} fill={`url(#${id}g)`} />
          </Mask>
          <RadialGradient id={id + 'm'} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#efeaf4" stopOpacity={clear ? 0.78 : 0.6} />
            <Stop offset="0.7" stopColor="#e4deec" stopOpacity={clear ? 0.5 : 0.35} />
            <Stop offset="1" stopColor="#e4deec" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <G mask={`url(#${id})`}>
          <SvgImage href={src} x={ox} y={oy} width={600 * s} height={600 * s} preserveAspectRatio="none" />
          {mode === 'scene' ? null : <Ellipse cx={gl + gw / 2} cy={(top + h * fade) / 2} rx={gw * 0.62} ry={(h * fade - top) * 0.62} fill={`url(#${id}m)`} />}
        </G>
      </Svg>
      <View style={{ position: 'absolute', left: gl + (small ? 7 : 5), width: gw - (small ? 14 : 10), top, height: h * fade - top, alignItems: 'center', justifyContent: 'center', gap: small ? 4 : 8 }}>
        {mode !== 'scene' ? rows.map(([l, k]) => {
          const t = val(a, k);
          const cur = mode === 'live' && active === k;
          const size = small ? fit(t, 15, 11, 20) : fit(t, 21, 13, 20);
          return (
            <View key={k} style={{ alignItems: 'center', alignSelf: 'stretch', gap: 1 }}>
              <Label size={small ? 7 : 8} color={cur ? C.coralDeep : '#5d577a'}>{l}</Label>
              {t ? <Ink text={t} mode={mode} size={size} lines={small ? 3 : 4} color="#2f2850" center />
                : <Txt style={{ fontFamily: F.hand, fontSize: 16, lineHeight: 18, color: '#6f6a8a' }}>· · ·</Txt>}
            </View>
          );
        }) : null}
      </View>
    </View>
  );
}
function Mirror(p: ObjProps) {
  if (p.mode === 'live') return <View style={{ width: 260, height: 168, alignItems: 'center' }}><MirrorClose {...p} w={260} h={168} s={0.8} small /></View>;
  if (p.mode === 'empty') {
    // пустое зеркало целиком: стекло запотело и ждёт первую надпись
    const hh = 268, s = hh / 592, ox = (260 - objW('29', hh)) / 2;
    return (
      <View style={{ width: 260, height: 274, alignItems: 'center', justifyContent: 'center' }}>
        <ObjArt k="29" h={hh} fb={<MirrorBody {...p} w={222} h={262} />} />
        {ART.obj['29'] ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: ox + (GLASS.l - 139) * s, width: (GLASS.r - GLASS.l) * s, top: 3 + (GLASS.arch - 4) * s, height: (GLASS.bottom - GLASS.arch) * s, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.hand, fontSize: 48, lineHeight: 52, color: 'rgba(58,51,87,0.55)' }}>?</Txt>
          </View>
        ) : null}
      </View>
    );
  }
  if (p.mode === 'scene') return <View style={{ width: 260, height: 274, alignItems: 'center', justifyContent: 'flex-end' }}><ObjArt k="29" h={262} fb={<MirrorBody {...p} w={196} h={236} />} /></View>;
  return <View style={{ width: 260, height: 274 }}><MirrorClose {...p} w={260} h={274} s={1.02} /></View>;
}

/* ---------- 30 · Инь · обратная сторона монеты ---------- */
function SunMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={6} fill={color} />
      {Array.from({ length: 8 }, (_, i) => {
        const t = (i * Math.PI) / 4, c = Math.cos(t), s = Math.sin(t);
        return <Line key={i} x1={16 + c * 9.5} y1={16 + s * 9.5} x2={16 + c * 14} y2={16 + s * 14} stroke={color} strokeWidth={2.2} strokeLinecap="round" />;
      })}
    </Svg>
  );
}
function MoonMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Path d="M20 3 A13 13 0 1 0 29 20 A10 10 0 0 1 20 3Z" fill={color} />
    </Svg>
  );
}
function Coin({ d, side, children }: { d: number; side: 'sun' | 'moon'; children?: React.ReactNode }) {
  const r = d / 2, sun = side === 'sun';
  return (
    <View style={{ width: d, height: d + 5 }}>
      <Svg width={d} height={d + 5}>
        <Defs>
          <RadialGradient id="c30sun" cx="35%" cy="30%" r="75%">
            <Stop offset="0" stopColor="#f6dba0" /><Stop offset="0.55" stopColor={P.brass} /><Stop offset="1" stopColor={P.brassDark} />
          </RadialGradient>
          <RadialGradient id="c30moon" cx="35%" cy="30%" r="78%">
            <Stop offset="0" stopColor="#8d83b5" /><Stop offset="0.55" stopColor="#4a3f72" /><Stop offset="1" stopColor="#1e1733" />
          </RadialGradient>
        </Defs>
        <Circle cx={r} cy={r + 5} r={r} fill={sun ? '#5c3a14' : '#120c20'} />
        <Circle cx={r} cy={r} r={r} fill={sun ? 'url(#c30sun)' : 'url(#c30moon)'} />
        <Circle cx={r} cy={r} r={r - Math.max(5, d * 0.045)} fill="none" stroke={sun ? 'rgba(90,58,30,0.55)' : 'rgba(185,160,240,0.5)'} strokeWidth={1.5} />
      </Svg>
      <View style={{ position: 'absolute', left: 0, top: 0, width: d, height: d, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}
function SunSide({ d }: { d: number }) {
  return (
    <Coin d={d} side="sun">
      <SunMark size={d * 0.3} color={P.woodDark} />
      <Label size={Math.max(8, d * 0.055)} color={P.woodDark} style={{ marginTop: d * 0.03 }}>ян · 16</Label>
    </Coin>
  );
}
function MoonSide({ d, text, mode }: { d: number; text: string; mode: Mode }) {
  return (
    <Coin d={d} side="moon">
      <MoonMark size={d * (text ? 0.15 : 0.26)} color={C.cream} />
      <Label size={Math.max(8, d * 0.048)} color={H.soft} style={{ marginTop: d * 0.025, marginBottom: text ? d * 0.02 : 0 }}>инь · 30</Label>
      {text ? <View style={{ width: d * 0.7, alignItems: 'center' }}><Chalk text={text} mode={mode} size={fit(text, 26, 15, 22)} lines={4} center /></View> : null}
    </Coin>
  );
}
/** Записка «инь» рядом с монетой: на рельефном золоте почерк не читается */
function YinNote({ text, mode, w, tilt = 3 }: { text: string; mode: Mode; w: number; tilt?: number }) {
  const empty = mode === 'empty';
  return (
    <Paper w={w} tilt={tilt} pad={11} style={{ alignItems: 'center', paddingBottom: 13 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <MoonMark size={11} color={P.brown} />
        <Label size={9} color={P.brown}>инь · ношу внутри</Label>
      </View>
      <Ink text={empty ? '' : text} mode={mode} size={empty ? 40 : fit(text, 24, 14, 18)} lines={4} ph={empty ? '?' : '· · ·'} center style={{ marginTop: 5 }} />
    </Paper>
  );
}
function YinCoin({ a, mode }: ObjProps) {
  const t = val(a, 'yin');
  const box = { width: 300, height: 270, alignItems: 'center', justifyContent: 'center' } as const;
  if (!ART.obj['30'] || !ART.obj['30-b']) return <YinCoinFlat a={a} mode={mode} />;
  if (mode === 'scene' || (mode === 'live' && !a._mg)) return <View style={box}><ObjArt k="30" h={250} /></View>;
  const both = mode === 'done' || mode === 'show';
  return (
    <View style={{ width: 300, height: 270 }}>
      {both ? <View style={{ position: 'absolute', right: 8, top: 0, transform: [{ rotate: '10deg' }] }}><ObjArt k="30" h={104} /></View> : null}
      <View style={{ position: 'absolute', left: 10, top: both ? 14 : 6 }}><ObjArt k="30-b" h={both ? 212 : 220} /></View>
      <View style={{ position: 'absolute', right: 6, bottom: 8 }}><YinNote text={t} mode={mode} w={176} /></View>
    </View>
  );
}
/** Прежняя плоская монета — если рисунка нет */
function YinCoinFlat({ a, mode }: ObjProps) {
  const t = val(a, 'yin');
  const box = { width: 300, height: 270, alignItems: 'center', justifyContent: 'center' } as const;
  if (mode === 'empty') {
    return (
      <View style={box}>
        <View style={{ width: 214, height: 214, borderRadius: 107, borderWidth: 1.5, borderStyle: 'dashed', borderColor: CREAM(0.4), alignItems: 'center', justifyContent: 'center' }}>
          <MoonMark size={44} color={CREAM(0.5)} />
          <Label size={10} color={CREAM(0.5)} style={{ marginTop: 6 }}>инь · 30</Label>
          <Txt style={{ fontFamily: F.hand, fontSize: 46, lineHeight: 50, color: CREAM(0.45) }}>?</Txt>
        </View>
      </View>
    );
  }
  if (mode === 'scene' || (mode === 'live' && !a._mg)) return <View style={box}><SunSide d={214} /></View>;
  if (mode === 'live' || mode === 'hidden') return <View style={box}><MoonSide d={mode === 'hidden' ? 226 : 214} text={t} mode={mode} /></View>;
  return (
    <View style={{ width: 300, height: 270 }}>
      <View style={{ position: 'absolute', left: 6, top: 2, transform: [{ rotate: '-8deg' }] }}><SunSide d={118} /></View>
      <View style={{ position: 'absolute', left: 84, top: 52 }}><MoonSide d={210} text={t} mode={mode} /></View>
    </View>
  );
}

/* ---------- 31 · Студия · автомат с капсулами ---------- */
const CAPS: [number, number, string, number][] = [
  [62, 126, H.soft, -24], [100, 138, P.brassLit, 14], [138, 124, H.accent, 38],
  [80, 94, P.brassLit, 62], [120, 96, C.coral, -18], [100, 62, H.soft, 8],
];
function Machine() {
  return (
    <Svg width={200} height={270} viewBox="0 0 200 270">
      <Defs>
        <RadialGradient id="c31dome" cx="34%" cy="28%" r="80%">
          <Stop offset="0" stopColor={C.cream} stopOpacity={0.34} /><Stop offset="0.5" stopColor={C.cream} stopOpacity={0.12} />
          <Stop offset="1" stopColor={C.cream} stopOpacity={0.2} />
        </RadialGradient>
        <LinearGradient id="c31body" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={H.accent} /><Stop offset="1" stopColor="#4b3696" />
        </LinearGradient>
        <RadialGradient id="c31knob" cx="38%" cy="32%" r="75%">
          <Stop offset="0" stopColor="#f6dba0" /><Stop offset="0.6" stopColor={P.brass} /><Stop offset="1" stopColor={P.brassDark} />
        </RadialGradient>
      </Defs>
      <Rect x={24} y={252} width={152} height={14} rx={6} fill={P.woodDark} />
      <Rect x={34} y={172} width={132} height={86} rx={14} fill="url(#c31body)" />
      <Rect x={42} y={164} width={116} height={12} rx={4} fill={P.brass} />
      <Circle cx={100} cy={90} r={86} fill="url(#c31dome)" />
      {CAPS.map(([x, y, c, rot], i) => (
        <G key={i} rotation={rot} origin={`${x}, ${y}`}>
          <Path d={`M${x - 17} ${y} A17 17 0 0 1 ${x + 17} ${y}Z`} fill={c} />
          <Path d={`M${x - 17} ${y} A17 17 0 0 0 ${x + 17} ${y}Z`} fill={P.paper} />
        </G>
      ))}
      <Circle cx={100} cy={90} r={86} fill="none" stroke={CREAM(0.6)} strokeWidth={2} />
      <Path d="M44 62 A62 62 0 0 1 78 28" fill="none" stroke={CREAM(0.7)} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={76} cy={215} r={20} fill="url(#c31knob)" />
      <Rect x={72.5} y={199} width={7} height={32} rx={3.5} fill={P.brassDark} />
      <Rect x={112} y={198} width={38} height={36} rx={7} fill={P.black} />
      <Rect x={117} y={222} width={28} height={7} rx={3.5} fill="rgba(246,234,214,0.14)" />
    </Svg>
  );
}
/** Раскрытая капсула: две половинки */
function OpenCapsule({ w }: { w: number }) {
  return (
    <Svg width={w} height={(w * 64) / 130} viewBox="0 0 130 64">
      <G rotation={-14} origin="36, 34">
        <Path d="M8 30 A28 28 0 0 0 64 30Z" fill={C.coral} />
        <Ellipse cx={36} cy={30} rx={28} ry={5} fill={C.coralDeep} />
      </G>
      <G rotation={24} origin="94, 30">
        <Path d="M66 34 A28 28 0 0 1 122 34Z" fill={P.paper} />
        <Path d="M76 22 A20 20 0 0 1 92 10" fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={3} strokeLinecap="round" />
      </G>
    </Svg>
  );
}
function NoteMark({ size = 12, color = P.brown }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M6 3 L13 1.5 V10.5" fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={4} cy={12.5} rx={2.6} ry={2} fill={color} /><Ellipse cx={11} cy={11} rx={2.6} ry={2} fill={color} />
      <Line x1={6} y1={3} x2={6} y2={12.5} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
function SongSlip({ a, mode, active, w, big }: ObjProps & { w: number; big?: boolean }) {
  const title = val(a, 'title'), line = val(a, 'line');
  const started = !!title || active === 'title';
  return (
    <Paper w={w} tilt={-2} pad={big ? 14 : 10} style={{ alignItems: 'center', paddingBottom: big ? 16 : 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <NoteMark size={big ? 13 : 11} color={active === 'title' || active === 'line' ? C.coralDeep : P.brown} />
        <Label size={big ? 10 : 9} color={active === 'title' || active === 'line' ? C.coralDeep : P.brown}>песня</Label>
      </View>
      {started ? (
        <>
          <Ink text={title ? '«' + title + '»' : ''} mode={mode} size={big ? fit(title, 30, 18, 16) : fit(title, 21, 14, 22)} lines={2} ph="«…»" center style={{ marginTop: big ? 6 : 4 }} />
          {line || active === 'line'
            ? <Ink text={line} mode={mode} size={big ? fit(line, 22, 14, 26) : fit(line, 17, 12, 34)} lines={big ? 3 : 2} ph="· · ·" center style={{ marginTop: big ? 6 : 3 }} />
            : null}
        </>
      ) : (
        <Txt style={{ fontFamily: F.sans, fontSize: 12, lineHeight: 16, color: P.pencil, textAlign: 'center', marginTop: 5, maxWidth: 200 }}>название + одна строка припева про сегодняшний вечер</Txt>
      )}
    </Paper>
  );
}
/** Раскрытая капсула: рисунок, без него — прежние плоские половинки */
const Capsule = ({ w }: { w: number }) => <Pic k="31-capsule" w={w} h={Math.round((w * 450) / 640)} fb={<OpenCapsule w={w} />} />;
/** Автомат с капсулами: рисунок, без него — прежний плоский */
const MachineArt = ({ h }: { h: number }) => <ObjArt k="31" h={h} fb={<Machine />} />;
function Studio(p: ObjProps) {
  const { a, mode } = p;
  if (mode === 'scene' || mode === 'empty') return <View style={{ width: 300, height: 270, alignItems: 'center', justifyContent: 'flex-end' }}><MachineArt h={266} /></View>;
  if (mode === 'live') {
    // до поворота ручки автомат стоит целиком: шаг без слов даёт ему место выше и ниже
    if (!a._mg) return <View style={{ width: 300, height: 170, alignItems: 'center' }}><View style={{ position: 'absolute', top: ART.obj['31'] ? -46 : -50, left: ART.obj['31'] ? (300 - objW('31', 262)) / 2 : 50 }}><MachineArt h={262} /></View></View>;
    return (
      <View style={{ width: 300, height: 170, alignItems: 'center' }}>
        <Capsule w={84} />
        <View style={{ marginTop: -12 }}><SongSlip {...p} w={272} /></View>
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: 250, alignItems: 'center', justifyContent: 'center' }}>
      <Capsule w={124} />
      <View style={{ marginTop: -14 }}><SongSlip {...p} w={288} big /></View>
    </View>
  );
}

/* ---------- 32 · Нарратив · газетная заметка ---------- */
const NEWS_ROWS: [string, string][] = [['где', 'where'], ['что', 'what'], ['как', 'how']];
function Rubric() {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: P.woodDark, paddingVertical: 2, paddingHorizontal: 7 }}>
      <Label size={8} color={P.paperLit}>рубрика · поворот</Label>
    </View>
  );
}
function News({ a, mode, active }: ObjProps) {
  const live = mode === 'live';
  const blank = mode === 'scene' || mode === 'empty';
  const hl = blank ? '' : headline(a);
  const showHl = !live && !!hl;
  return (
    <View style={{ width: 310, height: live ? 168 : 280, alignItems: mode === 'scene' ? 'flex-start' : 'center', justifyContent: mode === 'scene' ? 'flex-end' : 'center', paddingBottom: mode === 'scene' ? 14 : 0, paddingLeft: mode === 'scene' ? 4 : 0 }}>
      <Paper w={live ? 306 : mode === 'scene' ? 236 : 290} pad={live ? 10 : 12} tilt={live ? -1 : mode === 'scene' ? -3 : -1.5} color={P.paperLit}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: live ? 16 : 21, lineHeight: live ? 18 : 23, color: PRINT, letterSpacing: 0.4 }}>ВЕЧЕРНИЕ ВЕСТИ</Txt>
          {live ? <View style={{ marginBottom: 2 }}><Rubric /></View> : null}
          <Label size={8} color={P.pencil} style={{ marginLeft: 'auto', marginBottom: 2 }}>{mode === 'empty' ? '№ ?' : today()}</Label>
        </View>
        <View style={{ height: 2, backgroundColor: PRINT, marginTop: 3 }} />
        {live ? null : <View style={{ height: 1, backgroundColor: PRINT, marginTop: 2 }} />}
        {live ? null : (
          <View style={{ marginTop: 7, gap: 5 }}>
            <Rubric />
            {mode === 'hidden' && hl
              ? <Ink text={hl} mode="hidden" size={22} color={PRINT} />
              : <Txt numberOfLines={2} style={{ fontFamily: F.serif, fontSize: showHl ? fit(hl, 24, 17, 14) : 21, lineHeight: showHl ? Math.round(fit(hl, 24, 17, 14) * 1.08) : 23, color: showHl ? PRINT : P.paperEdge, textTransform: 'uppercase' }}>
                {showHl ? hl : mode === 'empty' ? 'Твоя история' : 'Заголовок — твой'}
              </Txt>}
          </View>
        )}
        {NEWS_ROWS.map(([l, k], i) => {
          const t = blank ? '' : val(a, k);
          const cur = live && active === k;
          const size = live ? fit(t, 15, 12, 34) : k === 'where' ? fit(t, 18, 13, 26) : fit(t, 18, 12, 30);
          return (
            <View key={k} style={{ flexDirection: 'row', gap: 6, marginTop: live ? 5 : 6, paddingTop: live ? 4 : 5, borderTopWidth: i === 0 && live ? 0 : 1, borderTopColor: P.rule }}>
              <Label size={8} color={cur ? C.coralDeep : P.brown} style={{ width: 28, marginTop: 3 }}>{l}</Label>
              <View style={{ flex: 1 }}><Ink text={t} mode={mode === 'scene' ? 'empty' : mode} size={size} lines={live ? 2 : k === 'where' ? 2 : 3} ph="…" /></View>
            </View>
          );
        })}
      </Paper>
    </View>
  );
}

/* ---------- 33 · Волчица · список «хочу» ---------- */
function More({ text, size }: { text: string; size: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'baseline' }}>
      <Txt style={{ fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.2), color: C.coralDeep }}>+</Txt>
      <Txt style={{ fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.2), color: 'rgba(39,57,122,0.45)' }}>{text}</Txt>
    </View>
  );
}
function WantList({ a, mode, active }: ObjProps) {
  const live = mode === 'live';
  const want = val(a, 'want'), enough = val(a, 'enough');
  const turned = !live || active === 'enough' || !!enough;
  const line = mode !== 'scene' && turned;
  const more = mode === 'scene' || (mode !== 'empty' && (!live || !turned));
  const w = live ? 292 : mode === 'scene' ? 232 : 284;
  const m: Mode = mode === 'scene' ? 'empty' : mode;
  return (
    <View style={{ width: 300, height: live ? 168 : 256, alignItems: mode === 'scene' ? 'flex-start' : 'center', justifyContent: mode === 'scene' ? 'flex-end' : 'center', paddingBottom: mode === 'scene' ? 14 : 0, paddingLeft: mode === 'scene' ? 6 : 0 }}>
      <View style={{ width: w, transform: [{ rotate: live ? '-1deg' : '-2deg' }] }}>
        <View style={{ backgroundColor: P.paperLit, borderRadius: 4, boxShadow: shadow(), paddingLeft: 42, paddingRight: 14, paddingTop: live ? 17 : 24, paddingBottom: live ? 10 : 16, overflow: 'hidden' }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 29, top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(191,86,49,0.4)' }} />
          <Label size={live ? 9 : 10} color={live && active === 'want' ? C.coralDeep : P.brown}>хочу</Label>
          <Ink text={want} mode={m} size={live ? (turned ? fit(want, 18, 13, 26) : fit(want, 23, 15, 18)) : fit(want, 27, 16, 16)} lines={live && turned ? 1 : 2} ph={mode === 'empty' ? '?' : '· · ·'} style={{ marginTop: 2 }} />
          {more ? <View style={{ marginTop: 2 }}><More text="ещё" size={live ? 18 : 20} /><More text="и ещё…" size={live ? 18 : 20} /></View> : null}
          {line ? (
            <>
              <Label size={8} color={C.coralDeep} style={{ alignSelf: 'flex-end', marginTop: live ? 2 : 8 }}>достаточно</Label>
              <View style={{ height: 2.5, backgroundColor: C.coralDeep, marginLeft: -24, marginRight: -6, marginTop: 1, marginBottom: live ? 4 : 7, borderRadius: 2 }} />
              <Ink text={enough} mode={m} size={live ? fit(enough, 21, 14, 20) : fit(enough, 27, 16, 18)} lines={3} ph={mode === 'empty' ? '?' : '· · ·'} />
            </>
          ) : null}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, top: -7, flexDirection: 'row', justifyContent: 'space-between' }}>
          {Array.from({ length: 15 }, (_, i) => <View key={i} style={{ width: 5, height: 16, borderRadius: 3, backgroundColor: P.steel, boxShadow: '0px 1px 2px rgba(0,0,0,0.35)' }} />)}
        </View>
      </View>
    </View>
  );
}

/* ---------- 34 · Вкус · банка варенья ---------- */
const CLOTH = (() => {
  let d = 'M22 57 Q22 14 110 10 Q198 14 198 57 L206 70';
  for (let i = 1; i <= 24; i++) d += ` L${206 - i * 8} ${i % 2 ? 79 : 70}`;
  return d + ' L22 57Z';
})();
function JarFlat({ k, sealed, title, text, mode }: { k: number; sealed: boolean; title: string; text: string; mode: Mode }) {
  const top = sealed ? 84 : 94;
  return (
    <View style={{ width: 220 * k, height: 270 * k }}>
      <Svg width={220 * k} height={270 * k} viewBox="0 0 220 270">
        <Defs>
          <LinearGradient id="c34jam" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8a2a52" /><Stop offset="1" stopColor="#3a0f26" />
          </LinearGradient>
          <LinearGradient id="c34cloth" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#cdb9f6" /><Stop offset="1" stopColor={H.accent} />
          </LinearGradient>
        </Defs>
        <Rect x={30} y={42} width={160} height={30} rx={8} fill={CREAM(0.12)} stroke={CREAM(0.5)} strokeWidth={2} />
        <Rect x={12} y={62} width={196} height={204} rx={30} fill={CREAM(0.1)} stroke={CREAM(0.55)} strokeWidth={2.5} />
        <Path d={`M20 ${top} H200 V234 A24 24 0 0 1 176 258 H44 A24 24 0 0 1 20 234Z`} fill="url(#c34jam)" />
        <Rect x={20} y={top} width={180} height={3} fill="#b04a74" />
        <Rect x={27} y={78} width={9} height={150} rx={4.5} fill={CREAM(0.3)} />
        {sealed ? (
          <>
            <Path d={CLOTH} fill="url(#c34cloth)" />
            {[[62, 19, 57], [86, 13, 84], [110, 11, 110], [134, 13, 136], [158, 19, 163]].map(([x1, y1, x2], i) => <Line key={i} x1={x1} y1={y1} x2={x2} y2={50} stroke="#6a4fc0" strokeOpacity={0.4} strokeWidth={7} />)}
            <Rect x={22} y={51} width={176} height={6} rx={3} fill={P.brass} />
            <Path d="M104 54 q-14 -12 -18 2 q4 10 18 -2Z M116 54 q14 -12 18 2 q-4 10 -18 -2Z" fill={P.brassLit} />
          </>
        ) : <Ellipse cx={110} cy={44} rx={80} ry={9} fill={CREAM(0.1)} stroke={CREAM(0.6)} strokeWidth={2} />}
      </Svg>
      <View style={{ position: 'absolute', left: 30 * k, right: 30 * k, top: 96 * k, height: 156 * k, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ alignSelf: 'stretch', backgroundColor: P.paper, borderRadius: 6, borderWidth: 1, borderColor: P.paperEdge, paddingVertical: k < 0.7 ? 5 : 9, paddingHorizontal: k < 0.7 ? 5 : 8, alignItems: 'center', gap: 2, boxShadow: shadow(3, 8, 0.3) }}>
          <Label size={k < 0.7 ? 7 : k < 1 ? 8 : 9} color={P.brown} style={{ textAlign: 'center' }}>{title}</Label>
          <Ink text={text} mode={mode === 'scene' ? 'empty' : mode} size={k < 0.7 ? 22 : fit(text, 24, 15, 26)} lines={5} ph="?" center />
        </View>
      </View>
      {sealed ? (
        <View style={{ position: 'absolute', right: -6, top: 70 * k, backgroundColor: H.s3, borderWidth: 1, borderColor: C.gold, borderRadius: 5, paddingVertical: 2, paddingHorizontal: 6, transform: [{ rotate: '8deg' }] }}>
          <Label size={8} color={C.cream}>{today()}</Label>
        </View>
      ) : null}
    </View>
  );
}
/** Рисованная банка (part-34-jar 507×640): ответ — на её чистой этикетке */
const JAR_AR = 507 / 640, EMPTY_AR = 467 / 640;
/** этикетка на рисунке, доли ширины и высоты */
const JAR_LABEL = { l: 0.235, r: 0.775, t: 0.452, b: 0.71 };
function Jar({ h, sealed, title, text, mode }: { h: number; sealed: boolean; title: string; text: string; mode: Mode }) {
  const w = Math.round(h * JAR_AR), small = h < 200;
  const k = h / 270;
  if (!ART.parts['34-jar']) return <JarFlat k={k} sealed={sealed} title={title} text={text} mode={mode} />;
  return (
    <View style={{ width: w, height: h }}>
      <Pic k="34-jar" w={w} h={h} />
      <View style={{ position: 'absolute', left: w * JAR_LABEL.l, width: w * (JAR_LABEL.r - JAR_LABEL.l), top: h * JAR_LABEL.t, height: h * (JAR_LABEL.b - JAR_LABEL.t), alignItems: 'center', justifyContent: 'center', gap: small ? 0 : 2, transform: [{ rotate: '-1.5deg' }] }}>
        <Label size={small ? 6.5 : 8} color={P.brown} style={{ textAlign: 'center', letterSpacing: small ? 0.8 : 1.2, lineHeight: small ? 9 : 11 }}>{title.replace(' · ', '\n')}</Label>
        <Ink text={text} mode={mode === 'scene' ? 'empty' : mode} size={small ? 15 : fit(text, 22, 12, 16)} lines={small ? 2 : 4} ph="?" center />
      </View>
      {sealed ? (
        <View style={{ position: 'absolute', right: -4, top: h * 0.2, backgroundColor: H.s3, borderWidth: 1, borderColor: C.gold, borderRadius: 5, paddingVertical: 2, paddingHorizontal: 6, transform: [{ rotate: '8deg' }], boxShadow: shadow(3, 8, 0.35) }}>
          <Label size={8} color={C.cream}>{today()}</Label>
        </View>
      ) : null}
    </View>
  );
}
/** Пустая банка без крышки (сторис «твоя очередь»): этикетка ждёт подписи */
function EmptyJar({ h, title }: { h: number; title: string }) {
  const w = Math.round(h * EMPTY_AR);
  if (!ART.parts['34-empty']) return <JarFlat k={h / 270} sealed={false} title={title} text="" mode="empty" />;
  return (
    <View style={{ width: w, height: h }}>
      <Pic k="34-empty" w={w} h={h} />
      <View style={{ position: 'absolute', left: w * 0.2, width: w * 0.6, top: h * 0.44, alignItems: 'center' }}>
        <View style={{ alignSelf: 'stretch', backgroundColor: P.paper, borderRadius: 4, borderWidth: 1, borderColor: P.paperEdge, paddingVertical: 8, paddingHorizontal: 6, alignItems: 'center', gap: 2, boxShadow: shadow(3, 8, 0.3), transform: [{ rotate: '-2deg' }] }}>
          <Label size={8} color={P.brown} style={{ textAlign: 'center', letterSpacing: 1.2, lineHeight: 11 }}>{title.replace(' · ', '\n')}</Label>
          <Txt style={{ fontFamily: F.hand, fontSize: 34, lineHeight: 38, color: P.paperEdge }}>?</Txt>
        </View>
      </View>
    </View>
  );
}
function Jam({ a, mode }: ObjProps) {
  const ctx = val(a, 'ctx');
  const title = mode === 'empty' ? 'твоя неделя · на вкус' : ctx ? ctx + ' · на вкус' : 'что пробуем? · на вкус';
  const live = mode === 'live';
  return (
    <View style={{ width: 240, height: live ? 168 : 274, alignItems: mode === 'scene' ? 'flex-start' : 'center', justifyContent: mode === 'scene' ? 'flex-end' : 'center' }}>
      {mode === 'empty'
        ? <EmptyJar h={262} title={title} />
        : <Jar h={live ? 164 : mode === 'scene' ? 218 : 266} sealed={mode === 'done' || mode === 'show' || mode === 'hidden'} title={title} text={val(a, 'taste')} mode={mode} />}
    </View>
  );
}

/* ---------- 35 · Legacy · обложка твоей книги ---------- */
function BookFlat({ a, mode, w, h, small }: ObjProps & { w: number; h: number; small?: boolean }) {
  const title = val(a, 'title'), about = val(a, 'about');
  const cw = w - 6, ch = h - 8;
  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', left: 10, top: 5, width: w - 10, height: h - 6, backgroundColor: P.paperShade, borderRadius: 3, boxShadow: shadow(12, 24, 0.4) }} />
      <View style={{ position: 'absolute', left: 10, top: 5, width: w - 12, height: h - 9, backgroundColor: P.paperLit, borderRadius: 3 }} />
      <Svg width={cw} height={ch} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Defs>
          <LinearGradient id="c35cover" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#5f49a8" /><Stop offset="1" stopColor="#2b205a" />
          </LinearGradient>
        </Defs>
        <Path d={`M3 0 H${cw - 8} A8 8 0 0 1 ${cw} 8 V${ch - 8} A8 8 0 0 1 ${cw - 8} ${ch} H3 A3 3 0 0 1 0 ${ch - 3} V3 A3 3 0 0 1 3 0Z`} fill="url(#c35cover)" />
        <Rect x={0} y={0} width={small ? 9 : 14} height={ch} rx={3} fill="rgba(0,0,0,0.24)" />
        <Rect x={small ? 9 : 14} y={0} width={1.5} height={ch} fill="rgba(255,255,255,0.1)" />
      </Svg>
      <View style={{ position: 'absolute', left: small ? 16 : 24, top: small ? 8 : 12, width: cw - (small ? 24 : 36), height: ch - (small ? 16 : 24), borderWidth: 1, borderColor: 'rgba(201,168,106,0.8)', borderRadius: 3, paddingHorizontal: small ? 7 : 12, paddingVertical: small ? 8 : 14, alignItems: 'center', justifyContent: 'center', gap: small ? 6 : 12 }}>
        {mode === 'scene'
          ? <Label size={small ? 9 : 12} color={CREAM(0.55)} style={{ textAlign: 'center' }}>без названия</Label>
          : mode === 'empty'
            ? <Txt style={{ fontFamily: F.hand, fontSize: 60, lineHeight: 66, color: CREAM(0.4) }}>?</Txt>
            : (
              <>
                <Chalk text={title} mode={mode} size={small ? fit(title, 20, 11, 12) : fit(title, 30, 18, 16)} lines={small ? 5 : 4} ph="· · ·" center />
                {small ? null : <View style={{ width: 28, height: 1, backgroundColor: C.gold }} />}
                {small ? null : <Chalk text={about} mode={mode} size={fit(about, 18, 13, 44)} lines={6} color={CREAM(0.82)} center />}
              </>
            )}
      </View>
    </View>
  );
}
/** Рисованная книга (part-35-book 473×640): название и «про что» — на обложке, внутри тонкой золотой рамки */
const BOOK_AR = 473 / 640;
/** лёгкая тень под буквами, чтобы надпись читалась на мазках обложки */
const EMBOSS = { textShadowColor: 'rgba(24,12,44,0.7)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 } as const;
const BOOK_FACE = { l: 0.19, r: 0.8, t: 0.1, b: 0.82 };
function Book(p: ObjProps & { w: number; h: number; small?: boolean }) {
  const { a, mode, h, small } = p;
  if (!ART.parts['35-book']) return <BookFlat {...p} />;
  const w = Math.round(h * BOOK_AR);
  const title = val(a, 'title'), about = val(a, 'about');
  return (
    <View style={{ width: w, height: h }}>
      <Pic k="35-book" w={w} h={h} />
      <View style={{ position: 'absolute', left: w * BOOK_FACE.l, width: w * (BOOK_FACE.r - BOOK_FACE.l), top: h * BOOK_FACE.t, height: h * (BOOK_FACE.b - BOOK_FACE.t), alignItems: 'center', justifyContent: 'center', gap: small ? 5 : 10 }}>
        {mode === 'scene'
          ? <Label size={small ? 8 : 11} color={CREAM(0.6)} style={{ textAlign: 'center' }}>без названия</Label>
          : mode === 'empty'
            ? <Txt style={{ fontFamily: F.hand, fontSize: 60, lineHeight: 66, color: CREAM(0.5) }}>?</Txt>
            : (
              <>
                <Chalk text={title} mode={mode} size={small ? fit(title, 18, 11, 12) : fit(title, 27, 16, 14)} lines={small ? 5 : 4} ph="· · ·" center color={C.cream} style={EMBOSS} />
                {small ? null : <View style={{ width: 28, height: 1, backgroundColor: C.gold }} />}
                {small ? null : <Chalk text={about} mode={mode} size={fit(about, 16, 12, 40)} lines={6} color={CREAM(0.85)} center style={EMBOSS} />}
              </>
            )}
      </View>
    </View>
  );
}
function Cover(p: ObjProps) {
  if (p.mode === 'live') return <View style={{ width: 230, height: 168, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-2deg' }] }}><Book {...p} w={122} h={164} small /></View></View>;
  if (p.mode === 'scene') return <View style={{ width: 230, height: 280, justifyContent: 'flex-end' }}><View style={{ marginLeft: 8, marginBottom: 10, transform: [{ rotate: '-4deg' }] }}><Book {...p} w={172} h={232} /></View></View>;
  return (
    <View style={{ width: 230, height: 280, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ transform: [{ rotate: '-2deg' }] }}><Book {...p} w={202} h={272} /></View>
    </View>
  );
}

export const VIRGILIA_OBJ: Record<string, ObjDef> = {
  '29': { w: 260, h: (m) => (m === 'live' ? 168 : 274), Obj: Mirror },
  '30': { w: 300, h: 270, Obj: YinCoin },
  '31': { w: 300, h: (m) => (m === 'live' ? 170 : m === 'scene' || m === 'empty' ? 270 : 250), Obj: Studio },
  '32': { w: 310, h: (m) => (m === 'live' ? 168 : 280), Obj: News },
  '33': { w: 300, h: (m) => (m === 'live' ? 168 : 256), Obj: WantList },
  '34': { w: 240, h: (m) => (m === 'live' ? 168 : 274), Obj: Jam },
  '35': { w: 230, h: (m) => (m === 'live' ? 168 : 280), Obj: Cover },
};
