/** Предметы дома ZEN · карты 01–07 */
import React from 'react';
import { Image, View } from 'react-native';
import { ART } from '../../assets';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C } from '../../theme';
import { Check } from '../../ui/icons';
import { Chalk, Ghost, Halo, Ink, Label, P, Paper, fit, Pic, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

/* ---------- 01 · Оракул · записка с желанием ---------- */
function Bowl({ w }: { w: number }) {
  return (
    <Svg width={w} height={(w * 105) / 190} viewBox="0 0 190 105">
      <Defs>
        <LinearGradient id="c01bowl" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.4" stopColor={P.brassLit} />
          <Stop offset="0.72" stopColor="#a8702e" /><Stop offset="1" stopColor="#6b4218" />
        </LinearGradient>
      </Defs>
      <Rect x={42} y={76} width={18} height={29} rx={4} fill={P.wood} />
      <Rect x={130} y={76} width={18} height={29} rx={4} fill={P.wood} />
      <Path d="M5 12 H185 C185 62 145 88 95 88 C45 88 5 62 5 12Z" fill="url(#c01bowl)" />
      <Ellipse cx={95} cy={12} rx={95} ry={12} fill={P.brass} />
      <Ellipse cx={95} cy={13} rx={84} ry={8.5} fill={P.woodDark} />
    </Svg>
  );
}
function Flame({ w, h }: { w: number; h: number }) {
  return (
    <Svg width={w} height={h} viewBox="0 0 60 100" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id="c01flame" cx="50%" cy="72%" r="62%">
          <Stop offset="0" stopColor="#fffbe0" /><Stop offset="0.24" stopColor="#ffd45a" />
          <Stop offset="0.56" stopColor="#ff8a2a" /><Stop offset="1" stopColor="#ff501e" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d="M30 0 C42 28 58 46 58 68 C58 87 46 100 30 100 C14 100 2 87 2 68 C2 46 18 28 30 0Z" fill="url(#c01flame)" />
    </Svg>
  );
}
function WishNote({ a, mode, w, size, tilt }: { a: ObjProps['a']; mode: Mode; w: number; size: number; tilt: number }) {
  const t = val(a, 'wish');
  return (
    <Paper w={w} tilt={tilt} lines fold pad={12} style={{ paddingBottom: 14 }}>
      <Label>Оракул, хочу —</Label>
      <Ink text={t} mode={mode} size={fit(t, size, 15)} ph="· · ·" style={{ marginTop: 6 }} />
    </Paper>
  );
}
/** доля высоты картинки чаши, где кончается её тёмное нутро и начинается передняя стенка */
const BOWL_LIP = 0.45;
function Oracle({ a, mode }: ObjProps) {
  if (mode === 'live') return <View style={{ width: 300, height: 104, justifyContent: 'center' }}><WishNote a={a} mode={mode} w={220} size={24} tilt={-3} /></View>;
  const burnt = mode === 'done';
  const front = mode === 'show' || mode === 'hidden' || mode === 'empty';
  return (
    <View style={{ width: 300, height: 260 }}>
      <Halo size={burnt ? 320 : 260} o={burnt ? 0.55 : 0.4} style={{ left: burnt ? -10 : 20, top: burnt ? -40 : 10 }} />
      <View style={{ position: 'absolute', left: 30, top: 128 }}><Pic k="01-bowl" w={240} h={132} fb={<View style={{ marginLeft: 15, marginTop: 16 }}><Bowl w={210} /></View>} /></View>
      <View style={{ position: 'absolute', left: burnt ? 90 : 110, top: burnt ? -30 : 60 }}><Pic k="01-flame" w={burnt ? 120 : 80} h={burnt ? 200 : 104} fb={<View style={{ marginLeft: burnt ? 16 : 12, marginTop: 6 }}><Flame w={burnt ? 68 : 56} h={burnt ? 158 : 92} /></View>} /></View>
      {burnt ? (
        <>
          {[[150, 60], [186, 34], [128, 22], [168, 0], [200, 78]].map(([x, y], i) => <View key={i} style={{ position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 3, backgroundColor: '#ffd45a', boxShadow: '0px 0px 8px #ffb238' }} />)}
          <View style={{ position: 'absolute', left: 92, top: 122 }}><WishNote a={a} mode={mode} w={128} size={16} tilt={18} /></View>
        </>
      ) : null}
      {front ? <View style={{ position: 'absolute', left: 30, top: 60 }}><WishNote a={a} mode={mode} w={236} size={28} tilt={-4} /></View> : null}
      {/* передняя стенка чаши поверх пламени и записки: они оказываются внутри чаши, а не за ней */}
      {burnt && ART.parts['01-bowl'] ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 30, top: 128 + 132 * BOWL_LIP, width: 240, height: 132 * (1 - BOWL_LIP), overflow: 'hidden' }}>
          <View style={{ marginTop: -132 * BOWL_LIP }}><Pic k="01-bowl" w={240} h={132} /></View>
        </View>
      ) : null}
    </View>
  );
}

/* ---------- 02 · Сумрачный лес · плёнка дня ---------- */
const FRAMES: [string, string][] = [['утро', 'm'], ['день', 'd'], ['вечер', 'e']];
function Perf({ top }: { top?: boolean }) {
  return (
    <View style={{ position: 'absolute', left: 6, right: 6, [top ? 'top' : 'bottom']: 5, flexDirection: 'row', justifyContent: 'space-between' }}>
      {Array.from({ length: 19 }, (_, i) => <View key={i} style={{ width: 9, height: 6, borderRadius: 1.5, backgroundColor: 'rgba(246,234,214,0.82)' }} />)}
    </View>
  );
}
function Film({ a, mode, active }: ObjProps) {
  const blank = mode === 'scene' || mode === 'empty';
  return (
    <View style={{ width: 320, height: 156, justifyContent: 'center' }}>
      <View style={{ height: 148, backgroundColor: ART.parts['02-film'] ? 'transparent' : P.black, borderRadius: 4, flexDirection: 'row', gap: 6, paddingVertical: 20, paddingHorizontal: 12, boxShadow: ART.parts['02-film'] ? undefined : shadow(), transform: [{ rotate: blank ? '-3deg' : '-1.5deg' }] }}>
        {ART.parts['02-film'] ? <Image source={ART.parts['02-film']} resizeMode="stretch" style={{ position: 'absolute', left: -6, right: -6, top: -4, bottom: -4, width: undefined, height: undefined }} /> : <><Perf top /><Perf /></>}
        {FRAMES.map(([l, k], i) => {
          const t = blank ? '' : val(a, k);
          const cur = mode === 'live' && active === k;
          const dev = !!t && !cur;
          const have = (mode === 'done' || mode === 'show') && (a.have || [])[i] === 'y';
          return (
            <View key={k} style={{ flex: 1, borderRadius: 3, padding: 7, gap: 3, backgroundColor: cur ? C.coral : dev ? P.paper : '#3a2a1c' }}>
              <Label size={9} color={cur ? C.night : dev ? P.brown : '#c98a4e'}>{l}</Label>
              {dev || cur
                ? <Ink text={t} mode={mode} size={fit(t, 17, 11, 14)} lines={5} color={cur ? C.night : P.ink} />
                : <Ink text="· · ·" mode="live" size={17} color="rgba(246,234,214,0.3)" style={{ marginTop: 'auto' }} />}
              {have ? <View style={{ position: 'absolute', right: 4, bottom: 4, width: 18, height: 18, borderRadius: 9, backgroundColor: C.leaf, alignItems: 'center', justifyContent: 'center' }}><Check size={12} color={C.night} /></View> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- 03 · Осязание · книга образцов ---------- */
const TEX = ['наждачка', 'шёлк', 'камень', 'шерсть', 'лёд', 'глина', 'бархат', 'колючка'];
const GRID = TEX.slice(0, 6);
const TEX_KEY: Record<string, string> = { 'наждачка': 'sand', 'шёлк': 'silk', 'камень': 'stone', 'шерсть': 'wool', 'лёд': 'ice', 'глина': 'clay', 'бархат': 'velvet', 'колючка': 'thorn' };
/** точки ткани одной линией: короткие штрихи с круглыми концами */
function dots(w: number, h: number, step: number, o = 0) {
  let d = '';
  for (let y = o + step / 2; y < h; y += step) for (let x = o + step / 2; x < w; x += step) d += `M${x.toFixed(1)} ${y.toFixed(1)}h0.01`;
  return d;
}
function cross(w: number, h: number, step: number) {
  let d = '';
  for (let x = -h; x < w; x += step) d += `M${x} 0L${x + h} ${h}M${x} ${h}L${x + h} 0`;
  return d;
}
function Weave({ kind, w, h }: { kind: string; w: number; h: number }) {
  const id = 'c03t' + TEX.indexOf(kind);
  const D = (step: number, color: string, sw: number, o = 0) => <Path d={dots(w, h, step, o)} stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none" />;
  const grad = (stops: [number, string][], radial?: boolean) => (
    <>
      <Defs>
        {radial
          ? <RadialGradient id={id} cx="32%" cy="30%" r="80%">{stops.map(([o, c]) => <Stop key={o} offset={o} stopColor={c} />)}</RadialGradient>
          : <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{stops.map(([o, c]) => <Stop key={o} offset={o} stopColor={c} />)}</LinearGradient>}
      </Defs>
      <Rect width={w} height={h} fill={`url(#${id})`} />
    </>
  );
  let body: React.ReactNode;
  switch (kind) {
    case 'наждачка': body = <><Rect width={w} height={h} fill="#b8915e" />{D(5, '#7a5a3a', 1.5)}{D(6, '#d9c39c', 1.4, 2.5)}</>; break;
    case 'шёлк': body = grad([[0, '#f6e7f0'], [0.4, '#d9b8cf'], [0.56, '#fff4fb'], [1, '#c9a3bf']]); break;
    case 'камень': body = <><Rect width={w} height={h} fill="#9a968e" />{D(7, '#7d7a74', 2.2)}{D(8, '#b8b4ad', 2, 3.5)}</>; break;
    case 'шерсть': body = <><Rect width={w} height={h} fill="#e3d3bc" />{D(16, '#f8efe2', 7)}{D(16, '#efe2cf', 6, 8)}</>; break;
    case 'лёд': body = grad([[0, '#eaf8ff'], [0.5, '#a9d9ef'], [0.62, '#f4fbff'], [1, '#8cc5e0']]); break;
    case 'глина': body = <><Rect width={w} height={h} fill="#c27a52" />{D(6, '#8a4a2a', 1.9)}</>; break;
    case 'бархат': body = grad([[0, '#c0405a'], [0.75, '#7a1530'], [1, '#64102a']], true); break;
    case 'колючка': body = <><Rect width={w} height={h} fill="#a8c49a" /><Path d={cross(w, h, 11)} stroke="#3f6b3a" strokeWidth={2.6} fill="none" /></>; break;
    default: body = <Rect width={w} height={h} fill={P.paperShade} />;
  }
  return <Svg width={w} height={h}>{body}</Svg>;
}
/** Образец ткани с бумажным ярлыком */
function Swatch({ kind, w, h, label, hide, tilt = 0, cur }: { kind: string; w: number; h: number; label?: string; hide?: boolean; tilt?: number; cur?: boolean }) {
  return (
    <View style={{ width: w, height: h, borderRadius: 7, overflow: 'hidden', boxShadow: shadow(8, 16, 0.32), transform: [{ rotate: tilt + 'deg' }], borderWidth: cur ? 2 : 0, borderColor: C.coral }}>
      {ART.parts['03-' + TEX_KEY[kind]] ? <Image source={ART.parts['03-' + TEX_KEY[kind]]} resizeMode="cover" style={{ width: w, height: h }} /> : <Weave kind={kind} w={w} h={h} />}
      {label ? (
        <View style={{ position: 'absolute', left: 6, bottom: 6, maxWidth: w - 12, backgroundColor: P.paperLit, borderRadius: 3, paddingVertical: 2, paddingHorizontal: 6 }}>
          {hide ? <View style={{ width: 44, height: 6, marginVertical: 3, borderRadius: 3, backgroundColor: P.inkSoft }} /> : <Label size={9} color={P.woodDark}>{label}</Label>}
        </View>
      ) : null}
    </View>
  );
}
function SwatchSlot({ a, k, name, w, h, cur, tilt }: { a: ObjProps['a']; k: string; name: string; w: number; h: number; cur?: boolean; tilt?: number }) {
  const v = val(a, k);
  if (v) return <Swatch kind={v} w={w} h={h} label={`${name}: ${v}`} tilt={tilt} cur={cur} />;
  return <Ghost w={w} h={h} r={7} style={cur ? { borderColor: C.coral, borderStyle: 'solid' } : undefined}><Label color={cur ? C.coral : 'rgba(246,234,214,0.5)'}>{name}</Label></Ghost>;
}
const Arrow = ({ w = 26 }: { w?: number }) => (
  <Svg width={w} height={14} viewBox="0 0 26 14"><Path d="M1 7H23M17 2L23 7L17 12" stroke={P.brass} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
);
function Swatches({ a, mode, active }: ObjProps) {
  const tag = val(a, 'tag');
  if (mode === 'scene') {
    return (
      <View style={{ width: 300, height: 236, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 268, backgroundColor: P.woodDark, borderRadius: 6, paddingVertical: 11, paddingRight: 11, paddingLeft: 27, gap: 5, boxShadow: shadow(), transform: [{ rotate: '-4deg' }] }}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 17, backgroundColor: P.black, borderTopLeftRadius: 6, borderBottomLeftRadius: 6 }} />
          {[0, 1, 2].map((i) => <View key={i} style={{ position: 'absolute', left: 5, top: 30 + i * 70, width: 7, height: 7, borderRadius: 4, backgroundColor: P.brass }} />)}
          {['наждачка', 'шерсть', 'шёлк', 'бархат'].map((k) => (
            <View key={k} style={{ height: 46, borderRadius: 3, overflow: 'hidden' }}>
              <Weave kind={k} w={230} h={46} />
              <View style={{ position: 'absolute', left: 8, top: 14, backgroundColor: P.paperLit, borderRadius: 2, paddingVertical: 2, paddingHorizontal: 7 }}><Label size={9} color={P.woodDark}>{k}</Label></View>
            </View>
          ))}
        </View>
      </View>
    );
  }
  if (mode === 'live') {
    return (
      <View style={{ width: 300, height: 140, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <SwatchSlot a={a} k="now" name="сейчас" w={124} h={86} cur={active === 'now'} />
          <Arrow />
          <SwatchSlot a={a} k="want" name="хочу" w={124} h={86} cur={active === 'want'} />
        </View>
        {active === 'tag' || tag ? (
          <Paper w={250} h={40} pad={0} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, borderWidth: active === 'tag' ? 1.5 : 0, borderColor: C.coral }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: P.woodDark }} />
            <View style={{ flex: 1 }}><Ink text={tag} mode={mode} size={fit(tag, 18, 12, 24)} lines={2} ph="· · ·" /></View>
          </Paper>
        ) : null}
      </View>
    );
  }
  if (mode === 'empty' || mode === 'hidden') {
    return (
      <View style={{ width: 300, height: 262, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <View style={{ width: 298, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GRID.map((k, i) => <Swatch key={k} kind={k} w={94} h={78} label={k} hide={mode === 'hidden'} tilt={[-2, 1, -1, 1, -1, 2][i]} />)}
        </View>
        {mode === 'hidden' ? <HangTag text={tag} mode={mode} w={220} /> : null}
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: 262, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <SwatchSlot a={a} k="now" name="сейчас" w={126} h={108} tilt={-3} />
        <Arrow />
        <SwatchSlot a={a} k="want" name="хочу" w={126} h={108} tilt={3} />
      </View>
      <HangTag text={tag} mode={mode} w={252} />
    </View>
  );
}
/** Бирка с проколом */
function HangTag({ text, mode, w }: { text: string; mode: Mode; w: number }) {
  return (
    <Paper w={w} tilt={-2} pad={0} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 12, paddingRight: 14 }}>
      <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: P.woodDark }} />
      <View style={{ flex: 1 }}>
        <Label>сшито для того, кто</Label>
        <Ink text={text} mode={mode} size={fit(text, 24, 16, 26)} lines={3} ph="· · ·" style={{ marginTop: 2 }} />
      </View>
    </Paper>
  );
}

/* ---------- 04 · Город мастеров · клеймо мастера ---------- */
const BURN = '#3a2412';
function Board({ a, mode, sketch }: { a: ObjProps['a']; mode: Mode; sketch?: boolean }) {
  const t = val(a, 'craft');
  const blank = mode === 'scene' || mode === 'empty' || !t;
  const burnt = !blank && !sketch;
  /* клеймо: размер по самому длинному слову, чтобы оно не рвалось в круге */
  const longest = Math.max(1, ...t.split(/\s+/).map((w) => w.length));
  const size = Math.max(13, Math.min(26, Math.floor(128 / (longest * 0.6)), fit(t, 26, 13, 14)));
  return (
    <View style={{ width: 210, height: 180, transform: [{ rotate: '-3deg' }], boxShadow: shadow(), borderRadius: 5 }}>
      {ART.parts['04-board'] ? <><Image source={ART.parts['04-board']} resizeMode="stretch" style={{ position: 'absolute', left: 0, top: 0, width: 210, height: 180, borderRadius: 5 }} /><View style={{ position: 'absolute', left: 0, top: 0, width: 210, height: 180, borderRadius: 5, backgroundColor: 'rgba(110,60,25,0.22)' }} /></> : null}
      <Svg width={210} height={180} viewBox="0 0 210 180" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Defs>
          <LinearGradient id="c04wood" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#d6a86c" /><Stop offset="0.55" stopColor="#c4925a" /><Stop offset="1" stopColor="#a87840" />
          </LinearGradient>
        </Defs>
        {ART.parts['04-board'] ? null : <>
          <Rect width={210} height={180} rx={5} fill="url(#c04wood)" />
          {Array.from({ length: 13 }, (_, i) => <Line key={i} x1={0} x2={210} y1={11 + i * 13.2} y2={11 + i * 13.2 + (i % 3 === 0 ? 2 : -1)} stroke={P.wood} strokeOpacity={0.22} strokeWidth={1} />)}
          <Rect x={0.75} y={0.75} width={208.5} height={178.5} rx={5} fill="none" stroke={P.woodDark} strokeOpacity={0.35} strokeWidth={1.5} />
        </>}
        {burnt
          ? <><Circle cx={105} cy={90} r={70} fill={BURN} fillOpacity={0.1} stroke={BURN} strokeWidth={5} /><Circle cx={105} cy={90} r={62} fill="none" stroke={BURN} strokeOpacity={0.55} strokeWidth={1.2} /></>
          : <Circle cx={105} cy={90} r={66} fill="none" stroke={BURN} strokeOpacity={0.5} strokeWidth={1.6} strokeDasharray="5 6" />}
      </Svg>
      <View style={{ position: 'absolute', left: 40, top: 25, width: 130, height: 130, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] }}>
        {blank
          ? <Ink text="?" mode="live" size={46} color="rgba(58,36,18,0.45)" center />
          : <Ink text={t} mode={mode} size={size} lines={4} center color={sketch ? 'rgba(58,36,18,0.4)' : BURN} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }} />}
      </View>
    </View>
  );
}
function Stamp() {
  return (
    <Svg width={70} height={138} viewBox="0 0 70 138">
      <Defs>
        <LinearGradient id="c04handle" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={P.woodDark} /><Stop offset="0.45" stopColor="#8a5c30" /><Stop offset="1" stopColor={P.woodDark} />
        </LinearGradient>
        <LinearGradient id="c04brass" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.4" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brassDark} />
        </LinearGradient>
      </Defs>
      <Rect x={24} y={0} width={22} height={98} rx={10} fill="url(#c04handle)" />
      <Rect x={16} y={92} width={38} height={12} rx={3} fill="url(#c04brass)" />
      <Rect x={3} y={103} width={64} height={24} rx={4} fill="url(#c04brass)" />
      <Rect x={3} y={126} width={64} height={9} rx={3} fill={P.black} />
    </Svg>
  );
}
function Brand({ a, mode }: ObjProps) {
  if (mode === 'done') return <View style={{ width: 300, height: 200, alignItems: 'center', justifyContent: 'center' }}><Board a={a} mode={mode} /></View>;
  if (mode === 'show' || mode === 'hidden') {
    const g = val(a, 'gift');
    return (
      <View style={{ width: 300, height: 276, alignItems: 'center', gap: 12 }}>
        <View style={{ marginTop: 6 }}><Board a={a} mode={mode} /></View>
        <View style={{ width: 280, alignItems: 'center', gap: 2 }}>
          <Label color={P.brass}>люди благодарны за</Label>
          <Chalk text={g} mode={mode} size={fit(g, 22, 16, 34)} lines={3} center />
        </View>
      </View>
    );
  }
  const hit = mode === 'live' && !!a._mg;
  return (
    <View style={{ width: 300, height: 270 }}>
      {hit ? <Halo size={280} color="#ff8a2a" o={0.3} style={{ left: 0, top: 20 }} /> : null}
      <View style={{ position: 'absolute', left: 24, top: 78 }}><Board a={a} mode={mode} sketch={mode === 'live' && !hit} /></View>
      {mode === 'empty' ? null : (
        <View style={{ position: 'absolute', left: hit ? 190 : 140, top: hit ? 22 : 0, transform: [{ rotate: hit ? '24deg' : '14deg' }] }}><Pic k="04-stamp" w={96} h={150} fb={<Stamp />} /></View>
      )}
    </View>
  );
}

/* ---------- 05 · Место в круге · счастливый билет ---------- */
function Stripes({ w, h, a, b, step = 12 }: { w: number; h: number; a: string; b: string; step?: number }) {
  let d = '';
  for (let x = -h; x < w + h; x += step) d += `M${x} ${h}L${x + h} 0`;
  return (
    <Svg width={w} height={h}>
      <Rect width={w} height={h} fill={a} />
      <Path d={d} stroke={b} strokeWidth={step * 0.36} fill="none" />
    </Svg>
  );
}
function Coin({ size = 66 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 66 66">
      <Defs>
        <RadialGradient id="c05coin" cx="36%" cy="30%" r="80%">
          <Stop offset="0" stopColor="#f3d08a" /><Stop offset="0.55" stopColor={P.brass} /><Stop offset="1" stopColor={P.brassDark} />
        </RadialGradient>
      </Defs>
      <Circle cx={33} cy={33} r={32} fill="url(#c05coin)" />
      <Circle cx={33} cy={33} r={25.5} fill="none" stroke={P.brassDark} strokeOpacity={0.55} strokeWidth={1.4} />
      <Path d="M27 25L35 20V46M28 46H42" stroke={P.brassDark} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
const CoinPic = ({ size = 66 }: { size?: number }) => <Pic k="05-coin" w={size} h={size} fb={<Coin size={size} />} />;
function Ticket({ a, mode }: ObjProps) {
  const blank = mode === 'scene' || mode === 'empty';
  const plan = blank ? '' : val(a, 'plan'), who = blank ? '' : val(a, 'who'), role = blank ? '' : val(a, 'role');
  const coin = mode === 'scene' || mode === 'hidden';
  return (
    <View style={{ width: 320, height: 178, justifyContent: 'center' }}>
      <View style={{ width: 312, backgroundColor: P.paperLit, borderRadius: 5, overflow: 'hidden', boxShadow: shadow(), transform: [{ rotate: '-2.5deg' }] }}>
        <View style={{ height: 28, justifyContent: 'center' }}>
          <View style={{ position: 'absolute', left: 0, top: 0 }}><Stripes w={312} h={28} a="#a8432d" b={P.brass} /></View>
          <View style={{ alignSelf: 'flex-start', marginLeft: 10, backgroundColor: '#a8432d', paddingVertical: 2, paddingHorizontal: 8, borderRadius: 2 }}><Label color={P.paperLit}>счастливый билет</Label></View>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, padding: 10, gap: 5 }}>
            <Label>{blank ? 'ситуация' : 'пустое место'}</Label>
            <View style={{ height: 76, borderRadius: 4, borderWidth: 1, borderStyle: 'dashed', borderColor: P.paperEdge, overflow: 'hidden', justifyContent: 'center', paddingHorizontal: blank ? 0 : 8 }}>
              {blank ? (
                <>
                  <View style={{ position: 'absolute', left: 0, top: 0 }}><Stripes w={200} h={76} a="#aaa69c" b="#8f8b82" step={7} /></View>
                  <View style={{ alignSelf: 'center', backgroundColor: '#aaa69c', paddingVertical: 2, paddingHorizontal: 8, borderRadius: 2 }}><Label color="#55524b">сотри монеткой</Label></View>
                </>
              ) : <Ink text={plan} mode={mode} size={fit(plan, 20, 15, 30)} lines={4} ph="· · ·" />}
            </View>
          </View>
          <View style={{ width: 104, paddingVertical: 10, paddingHorizontal: 10, gap: 3, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: P.paperEdge }}>
            <Label>позову</Label>
            <View style={{ height: 30, justifyContent: 'center' }}><Ink text={who} mode={mode} size={fit(who, 17, 12, 9)} lines={2} ph="· · ·" /></View>
            <Label>моё место</Label>
            <View style={{ height: 30, justifyContent: 'center' }}><Ink text={role} mode={mode} size={fit(role, 17, 11, 9)} lines={2} ph="· · ·" /></View>
          </View>
        </View>
      </View>
      {coin ? <View style={{ position: 'absolute', right: 0, bottom: 0, boxShadow: shadow(6, 12, 0.4), borderRadius: 33 }}><CoinPic /></View> : null}
    </View>
  );
}

/* ---------- 06 · Леопард · три карты ---------- */
type Leo = 'dark' | 'mid' | 'light';
const LEO: Record<Leo, { bg: string; ring: string; med: string; rim: string; paw: string }> = {
  dark: { bg: '#2e2216', ring: '#c48b3d', med: '#1f1710', rim: '#c48b3d', paw: '#e2b673' },
  mid: { bg: '#cf9a4f', ring: '#5a3a1a', med: '#fff3dc', rim: '#5a3a1a', paw: '#5a3a1a' },
  light: { bg: '#f3e4c8', ring: '#c9a271', med: '#fffaf0', rim: '#c9a271', paw: '#a0703e' },
};
const LEO_ORDER: Leo[] = ['dark', 'mid', 'light'];
const leoOf = (a: ObjProps['a']): Leo | '' => { const v = val(a, 'card'); return !v ? '' : v.startsWith('тём') ? 'dark' : v.startsWith('свет') ? 'light' : 'mid'; };
const ROSE: [number, number][] = [
  ...[0, 1, 2, 3, 4, 5].flatMap((r) => [17, 39, 61, 83].map((x) => [x, 17.5 + r * 21] as [number, number])),
  ...[0, 1, 2, 3, 4].flatMap((r) => [28, 50, 72].map((x) => [x, 28 + r * 21] as [number, number])),
].filter(([x, y]) => Math.hypot(x - 50, y - 70) > 26);
function LeoCard({ kind, w, tilt = 0, cur, dim }: { kind: Leo; w: number; tilt?: number; cur?: boolean; dim?: boolean }) {
  const c = LEO[kind], h = w * 1.4;
  const art = ART.parts['06-' + kind];
  if (art) return (
    <View style={{ width: w, height: h, borderRadius: w * 0.1, boxShadow: cur ? `0px 0px 0px 3px ${C.coral}, ${shadow(12, 22, 0.4)}` : shadow(10, 18, 0.35), transform: [{ rotate: tilt + 'deg' }], opacity: dim ? 0.45 : 1, overflow: 'hidden' }}>
      <Image source={art} resizeMode="cover" style={{ width: w, height: h }} />
    </View>
  );
  return (
    <View style={{ width: w, height: h, borderRadius: w * 0.1, boxShadow: cur ? `0px 0px 0px 3px ${C.coral}, ${shadow(12, 22, 0.4)}` : shadow(10, 18, 0.35), transform: [{ rotate: tilt + 'deg' }], opacity: dim ? 0.45 : 1 }}>
      <Svg width={w} height={h} viewBox="0 0 100 140">
        <Rect width={100} height={140} rx={10} fill={P.paperLit} />
        <Rect x={5} y={5} width={90} height={130} rx={6} fill={c.bg} />
        {ROSE.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={5.6} fill="none" stroke={c.ring} strokeWidth={2.2} />)}
        {ROSE.map(([x, y], i) => <Circle key={'d' + i} cx={x} cy={y} r={1.5} fill={c.ring} />)}
        <Circle cx={50} cy={70} r={20} fill={c.med} stroke={c.rim} strokeWidth={2} />
        <Ellipse cx={50} cy={75.5} rx={6.6} ry={5.2} fill={c.paw} />
        {[[41.5, 68.5], [46.8, 63.6], [53.2, 63.6], [58.5, 68.5]].map(([x, y], i) => <Circle key={'p' + i} cx={x} cy={y} r={2.7} fill={c.paw} />)}
      </Svg>
    </View>
  );
}
function Leopard({ a, mode }: ObjProps) {
  const pick = leoOf(a);
  if (mode === 'scene' || mode === 'empty') {
    return (
      <View style={{ width: 300, height: 184 }}>
        <View style={{ position: 'absolute', left: 6, top: 44 }}>
          <Svg width={288} height={134}><Ellipse cx={144} cy={67} rx={141} ry={64} fill="none" stroke={P.brass} strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray="5 6" /></Svg>
        </View>
        {LEO_ORDER.map((k, i) => (
          <View key={k} style={{ position: 'absolute', left: 24 + i * 85, top: i === 1 ? 14 : 28 }}>
            {mode === 'empty'
              ? <Ghost w={82} h={115} r={9} style={{ transform: [{ rotate: (i - 1) * 8 + 'deg' }], backgroundColor: 'rgba(246,234,214,0.06)' }} />
              : <LeoCard kind={k} w={82} tilt={(i - 1) * 8} />}
          </View>
        ))}
      </View>
    );
  }
  if (mode === 'live') {
    return (
      <View style={{ width: 300, height: 150 }}>
        {LEO_ORDER.map((k, i) => (
          <View key={k} style={{ position: 'absolute', left: 25 + i * 88, top: pick === k ? 8 : 24 }}><LeoCard kind={k} w={76} cur={pick === k} dim={!!pick && pick !== k} /></View>
        ))}
      </View>
    );
  }
  const k = pick || 'mid';
  if (mode === 'done') {
    return (
      <View style={{ width: 300, height: 190 }}>
        <View style={{ position: 'absolute', left: 134, top: 86 }}>
          <Svg width={160} height={20} viewBox="0 0 160 20"><Path d="M2 10H146" stroke={C.leaf} strokeWidth={2} strokeDasharray="7 6" strokeLinecap="round" fill="none" /><Path d="M144 3L154 10L144 17" stroke={C.leaf} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
        </View>
        <View style={{ position: 'absolute', left: 26, top: 12 }}><LeoCard kind={k} w={118} tilt={-5} /></View>
      </View>
    );
  }
  const later = val(a, 'later'), direct = val(a, 'direct');
  return (
    <View style={{ width: 300, height: 240, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <LeoCard kind={k} w={96} tilt={-5} />
      <View style={{ flex: 1, gap: 12 }}>
        <View style={{ gap: 2 }}><Label color={P.brass} size={9}>говорю «посмотрим», когда</Label><Chalk text={later} mode={mode} size={fit(later, 20, 15, 26)} lines={4} /></View>
        <View style={{ gap: 2 }}><Label color={P.brass} size={9}>если прямо</Label><Chalk text={direct} mode={mode} size={fit(direct, 20, 15, 26)} lines={4} /></View>
      </View>
    </View>
  );
}

/* ---------- 07 · Внутренняя цитадель · три огня ---------- */
const FIRES: { k: string; l: string; id: string; lit: string; c: string }[] = [
  { k: 'think', l: 'я думаю', id: 'c07r', lit: '#ffb3a3', c: '#e0452e' },
  { k: 'say', l: 'я говорю', id: 'c07y', lit: '#fff0b0', c: '#e8b23a' },
  { k: 'do', l: 'я делаю', id: 'c07g', lit: '#d4ffcb', c: '#4fa34a' },
];
function Lamp({ f, on, size }: { f: (typeof FIRES)[number]; on: boolean; size: number }) {
  if (ART.parts['07-on']) return <Pic k={on ? '07-on' : '07-off'} w={size * 1.25} h={size * 1.25} style={{ marginHorizontal: -size * 0.125, marginVertical: -size * 0.125 }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, boxShadow: on ? `0px 0px ${Math.round(size * 0.45)}px ${f.c}` : undefined }}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <RadialGradient id={f.id} cx="40%" cy="35%" r="62%"><Stop offset="0" stopColor={f.lit} /><Stop offset="1" stopColor={f.c} /></RadialGradient>
        </Defs>
        <Circle cx={20} cy={20} r={19} fill={on ? `url(#${f.id})` : '#3a342c'} stroke={on ? 'none' : 'rgba(246,234,214,0.14)'} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}
const Bolt = ({ h = 30 }: { h?: number }) => (
  <Svg width={(h * 20) / 30} height={h} viewBox="0 0 20 30"><Path d="M12 0L2 17H9L7 30L18 11H11Z" fill={C.coral} stroke={P.black} strokeWidth={1.2} strokeLinejoin="round" /></Svg>
);
function Lights({ a, mode, active }: ObjProps) {
  const live = mode === 'live';
  const rowH = live ? 48 : 76, gap = live ? 5 : 6, lamp = live ? 28 : 44, pad = live ? 6 : 8;
  const gapV = mode === 'empty' || mode === 'scene' ? '' : val(a, 'gap');
  const gi = !gapV ? -1 : gapV.startsWith('говорю') ? 1 : gapV.endsWith('говорю') ? 0 : 2;
  const boltTop = gi === 2 ? pad + rowH + gap + rowH / 2 - 19 : pad + (gi + 1) * (rowH + gap) - gap / 2 - 15;
  return (
    <View style={{ width: 300, height: live ? 166 : 256, justifyContent: 'center' }}>
      <View style={{ backgroundColor: P.black, borderRadius: live ? 18 : 22, padding: pad, gap, boxShadow: shadow() }}>
        {FIRES.map((f) => {
          const t = mode === 'scene' ? '' : val(a, f.k);
          const cur = live && active === f.k;
          const on = mode === 'empty' ? false : live ? !!t || cur || active === 'topic' : true;
          return (
            <View key={f.k} style={{ height: rowH, borderRadius: live ? 12 : 15, backgroundColor: '#2b2622', borderWidth: 1.5, borderColor: cur ? C.coral : 'transparent', flexDirection: 'row', alignItems: 'center', gap: live ? 10 : 12, paddingLeft: live ? 9 : 12, paddingRight: live ? 30 : 34 }}>
              <Lamp f={f} on={on} size={lamp} />
              <View style={{ flex: 1, gap: 1 }}>
                <Label size={live ? 8 : 10} color={on ? P.brassLit : 'rgba(246,234,214,0.4)'}>{f.l}</Label>
                <Chalk text={t} mode={mode} size={live ? fit(t, 17, 12, 26) : fit(t, 21, 14, 24)} lines={live ? 2 : 3} />
              </View>
            </View>
          );
        })}
        {gi >= 0 ? <View style={{ position: 'absolute', right: 10, top: boltTop }}><Bolt h={gi === 2 ? 38 : 30} /></View> : null}
      </View>
    </View>
  );
}

export const ZEN_OBJ: Record<string, ObjDef> = {
  '01': { w: 300, h: (m) => (m === 'live' ? 104 : 260), Obj: Oracle },
  '02': { w: 320, h: 156, Obj: Film },
  '03': { w: 300, h: (m) => (m === 'live' ? 140 : m === 'scene' ? 236 : 262), Obj: Swatches },
  '04': { w: 300, h: (m) => (m === 'done' ? 200 : m === 'show' || m === 'hidden' ? 276 : 270), Obj: Brand },
  '05': { w: 320, h: 178, Obj: Ticket },
  '06': { w: 300, h: (m) => (m === 'live' ? 150 : m === 'done' ? 190 : m === 'scene' || m === 'empty' ? 184 : 240), Obj: Leopard },
  '07': { w: 300, h: (m) => (m === 'live' ? 166 : 256), Obj: Lights },
};
