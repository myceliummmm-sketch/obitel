/** Предметы дома TOXIC · карты 13, 24, 38 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME } from '../../theme';
import { Txt } from '../../ui/text';
import { ART } from '../../assets';
import { Chalk, Halo, Ink, Label, P, Paper, Pic, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const T = HOUSE_THEME.toxic;

/* ---------- 13 · Надгробие · что напишут друзья ---------- */
function Stone({ w }: { w: number }) {
  return (
    <Svg width={w} height={(w * 250) / 240} viewBox="0 0 240 250">
      <Defs>
        <LinearGradient id="c13stone" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#66737c" /><Stop offset="0.5" stopColor="#47525a" /><Stop offset="1" stopColor="#2c353b" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={120} cy={243} rx={116} ry={7} fill="#000" opacity={0.4} />
      <Rect x={6} y={218} width={228} height={24} rx={3} fill="#283036" />
      <Rect x={6} y={218} width={228} height={4} rx={2} fill={C.cream} opacity={0.14} />
      <Path d="M22 220V92A98 78 0 0 1 218 92V220Z" fill="url(#c13stone)" />
      <Path d="M34 212V94A86 68 0 0 1 206 94V212Z" fill="none" stroke="#000" strokeOpacity={0.28} strokeWidth={2} />
      <Path d="M35 212V94A85 67 0 0 1 205 94" fill="none" stroke={C.cream} strokeOpacity={0.22} strokeWidth={1.5} transform="translate(1 1)" />
      {[24, 216].map((x) => (
        <React.Fragment key={x}><Circle cx={x} cy={214} r={7} fill={P.brassLit} /><Circle cx={x} cy={214} r={3} fill={C.coral} /></React.Fragment>
      ))}
    </Svg>
  );
}
/** плита 13-stone (427×640): лицевая сторона ~12–92% по ширине, ~8–92% по высоте */
function Tomb({ a, mode }: ObjProps) {
  const t = mode === 'scene' ? '' : val(a, 'epi');
  const lit = isDone(a, mode);
  const art = !!ART.parts['13-stone'];
  const W = 250, k = W / 240;
  const sh = 274, sw = Math.round((sh * 427) / 640), sl = Math.round(150 - sw * 0.53), st = 2;
  const text = (
    <>
      <Label size={9} color={art ? 'rgba(52,40,36,0.72)' : 'rgba(246,234,214,0.6)'}>друзья напишут</Label>
      <View style={{ width: 40, height: 1.5, marginTop: 7, backgroundColor: art ? 'rgba(52,40,36,0.35)' : 'rgba(246,234,214,0.35)' }} />
      <View style={{ flex: 1, alignSelf: 'stretch', justifyContent: 'center' }}>
        <Chalk text={t} mode={mode} size={fit(t, art ? 25 : 26, 16, art ? 20 : 24)} lines={5} center ph={mode === 'empty' ? '_ _ _ _' : ''}
          color={lit ? (art ? '#0e5f5a' : T.soft) : art ? 'rgba(52,40,36,0.5)' : 'rgba(246,234,214,0.34)'}
           />
      </View>
    </>
  );
  if (!art) {
    return (
      <View style={{ width: 300, height: 280, alignItems: 'center', justifyContent: 'center' }}>
        {lit && mode !== 'hidden' ? <Halo size={320} color={T.soft} o={0.28} style={{ left: -10, top: -30 }} /> : null}
        <View style={{ width: W, height: 250 * k }}>
          <Stone w={W} />
          <View style={{ position: 'absolute', left: 44 * k, width: 152 * k, top: 50 * k, height: 154 * k, alignItems: 'center' }}>{text}</View>
        </View>
      </View>
    );
  }
  const fx = sl + sw * 0.15, fw = sw * 0.74;
  return (
    <View style={{ width: 300, height: 280 }}>
      {lit && mode !== 'hidden' ? <Halo size={330} color={T.soft} o={0.26} style={{ left: -15, top: -30 }} /> : null}
      <View style={{ position: 'absolute', left: sl + sw * 0.1, top: st + sh - 8, width: sw * 0.8, height: 10, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.22)' }} />
      <Pic k="13-stone" w={sw} h={sh} style={{ position: 'absolute', left: sl, top: st }} />
      {/* надпись высечена прямо в камне: без тёмной подложки, тёмно-бирюзовым */}
      <View style={{ position: 'absolute', left: fx + 4, top: st + sh * 0.18, width: fw - 8, height: sh * 0.63, paddingTop: sh * 0.07, paddingBottom: sh * 0.05, paddingHorizontal: 4, alignItems: 'center' }}>{text}</View>
    </View>
  );
}

/* ---------- 24 · Воскрешение · лист из корзины ---------- */
const BALL = 'M0 22L9 4L20 0L35 6L44 20L37 38L22 44L7 35Z';
const FOLD = 'M9 15L22 24L33 11M18 35L24 22';
function Bin() {
  const balls: [number, number, number, boolean][] = [[26, 16, 1, false], [114, 22, 0.9, false], [58, -4, 0.75, false], [70, 6, 1.1, true]];
  return (
    <Svg width={230} height={236} viewBox="-4 -12 178 183">
      <Defs>
        <LinearGradient id="c24bin" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#20282c" /><Stop offset="0.5" stopColor="#4b565c" /><Stop offset="1" stopColor="#20282c" />
        </LinearGradient>
      </Defs>
      {balls.map(([x, y, s, warm], i) => (
        <React.Fragment key={i}>
          <Path d={BALL} transform={`translate(${x} ${y}) scale(${s})`} fill={warm ? P.paperLit : P.paperShade} stroke={P.paperEdge} strokeWidth={1.2} strokeLinejoin="round" />
          <Path d={FOLD} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={P.paperEdge} strokeWidth={1} strokeLinejoin="round" />
        </React.Fragment>
      ))}
      <Path d="M10 50L160 50L142 166L28 166Z" fill="url(#c24bin)" opacity={0.55} />
      {Array.from({ length: 11 }, (_, i) => <Line key={i} x1={20 + i * 14} x2={30 + i * 11.3} y1={52} y2={164} stroke={P.steel} strokeWidth={2} />)}
      <Rect x={27} y={161} width={116} height={6} rx={3} fill="#5d676d" />
      <Rect x={6} y={46} width={158} height={9} rx={4.5} fill={P.steel} />
    </Svg>
  );
}
const Scissors = ({ color }: { color: string }) => (
  <Svg width={16} height={12} viewBox="0 0 16 12"><Circle cx={3} cy={3} r={2.2} fill="none" stroke={color} strokeWidth={1.3} /><Circle cx={3} cy={9} r={2.2} fill="none" stroke={color} strokeWidth={1.3} /><Path d="M5 4L15 10M5 8L15 2" stroke={color} strokeWidth={1.3} strokeLinecap="round" /></Svg>
);
/** рваный край: зубцы вверх или вниз */
function Torn({ w, up, color = P.paperLit }: { w: number; up?: boolean; color?: string }) {
  const n = Math.round(w / 9), hs = [5, 9, 3, 8, 4, 10, 6, 2, 7];
  let d = `M0 ${up ? 11 : 0}`;
  for (let i = 0; i <= n; i++) d += `L${((i * w) / n).toFixed(1)} ${up ? 11 - hs[i % 9] : hs[(i + 3) % 9]}`;
  d += `L${w} ${up ? 11 : 0}Z`;
  return <Svg width={w} height={11}><Path d={d} fill={color} /></Svg>;
}
const Creases = ({ w, h }: { w: number; h: number }) => (
  <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
    <Svg width={w} height={h}><Path d={`M${w * 0.34} 0L${w * 0.27} ${h}M0 ${h * 0.42}L${w} ${h * 0.3}M${w * 0.74} 0L${w * 0.8} ${h}`} stroke={P.brown} strokeOpacity={0.16} strokeWidth={1} fill="none" /></Svg>
  </View>
);
function Sheet({ a, mode, active }: ObjProps) {
  const quit = val(a, 'quit'), take = val(a, 'take');
  if (mode === 'scene') {
    return (
      <View style={{ width: 300, height: 244, alignItems: 'center' }}>
        <Halo size={150} o={0.6} style={{ left: 95, top: -22 }} />
        <Bin />
      </View>
    );
  }
  if (mode === 'live' || mode === 'empty') {
    const cut = active === 'take' ? C.coral : P.pencil;
    return (
      <View style={{ width: 300, height: 168, alignItems: 'center', justifyContent: 'center' }}>
        <Paper w={280} pad={0} tilt={-1.5} color={P.paperLit} style={{ paddingVertical: 12 }}>
          <Creases w={280} h={170} />
          <View style={{ paddingHorizontal: 16, gap: 3 }}>
            <Label color={P.pencil} size={9}>лист из корзины</Label>
            <Ink text={quit} mode={mode} size={fit(quit, 23, 15, 22)} lines={2} ph="· · ·" />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 8, paddingLeft: 6 }}>
            <Scissors color={cut} />
            <View style={{ flex: 1, height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: cut }} />
          </View>
          <View style={{ paddingHorizontal: 16 }}>
            <Ink text={take ? 'забираю: ' + take : ''} mode={mode} size={fit(take, 22, 15, 14)} lines={2} ph="забираю: ?" />
          </View>
        </Paper>
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: 262, justifyContent: 'center', gap: 16 }}>
      <View style={{ width: 246, transform: [{ rotate: '-3deg' }] }}>
        <Paper w={246} pad={0} color={P.paperLit} style={{ paddingVertical: 12, paddingHorizontal: 16, gap: 3, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
          <Creases w={246} h={130} />
          <Label color={P.pencil} size={9}>лист из корзины</Label>
          <Ink text={quit} mode={mode} size={fit(quit, 24, 15, 22)} lines={3} />
        </Paper>
        <Torn w={246} />
      </View>
      <View style={{ width: 250, marginLeft: 46, transform: [{ rotate: '2.5deg' }] }}>
        <Torn w={250} up />
        <Paper w={250} pad={0} color={P.paperLit} style={{ paddingTop: 6, paddingBottom: 12, paddingHorizontal: 16, gap: 2, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
          <Label color={C.leafDeep}>забираю с собой</Label>
          <Ink text={take} mode={mode} size={fit(take, 32, 17, 12)} lines={2} />
        </Paper>
      </View>
    </View>
  );
}

/* ---------- 38 · Creek · строка на проверке ---------- */
const PRE = ['Я', 'говорю', 'себе,', 'что'];
const clean = (w: string) => w.replace(/[.,!?…«»"():;]/g, '');
const Bar = ({ w = '100%' }: { w?: `${number}%` }) => <View style={{ width: w, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(107,98,87,0.17)' }} />;
function Marker() {
  return (
    <Svg width={22} height={128} viewBox="0 0 22 128">
      <Path d="M7 0H15L17 12H5Z" fill={P.black} />
      <Rect x={3} y={11} width={16} height={84} rx={3} fill={C.coral} />
      <Rect x={3} y={26} width={16} height={5} fill={C.coralDeep} />
      <Rect x={5} y={94} width={12} height={12} fill={P.black} />
      <Path d="M6 106H16L13 124H9Z" fill={C.coralDeep} />
    </Svg>
  );
}
/** Подсказка «тапни слово»: подсветка маркера волной бежит по словам, маркер рядом покачивается */
function useHintWave(on: boolean, n: number) {
  const v = useRef(new Animated.Value(-1)).current;
  useEffect(() => {
    if (!on || !n) return;
    const nat = Platform.OS !== 'web';
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: -1, duration: 0, useNativeDriver: nat }),
      Animated.delay(500),
      Animated.timing(v, { toValue: n, duration: 420 * (n + 1), easing: Easing.linear, useNativeDriver: nat }),
      Animated.delay(900),
    ]));
    l.start(); return () => l.stop();
  }, [on, n]);
  return v;
}
function FloatMarker({ on }: { on: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    const nat = Platform.OS !== 'web', e = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 900, easing: e, useNativeDriver: nat }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: e, useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, [on]);
  if (!on) return null;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', right: -6, top: 44, transformOrigin: 'center bottom', transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
      { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['28deg', '20deg'] }) },
    ] }}><Marker /></Animated.View>
  );
}

function Proof({ a, mode, active, onPick }: ObjProps) {
  const blank = mode === 'scene' || mode === 'empty';
  const lie = blank ? '' : val(a, 'lie'), crack = val(a, 'crack'), gain = blank ? '' : val(a, 'gain');
  const live = mode === 'live';
  const size = fit(lie, 22, 16, 24);
  const printed = { fontFamily: F.serif, fontSize: 19, lineHeight: size + 8, color: P.black };
  const words = lie.split(/\s+/).filter(Boolean);
  const hint = live && !!onPick && !crack && words.length > 0;
  const wave = useHintWave(hint, words.length);
  const line = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 5, rowGap: 1 }}>
      {PRE.map((w) => <Txt key={w} style={printed}>{w}</Txt>)}
      {blank || !lie ? <View style={{ width: 86, height: 1.5, marginBottom: 7, backgroundColor: P.pencil }} /> : null}
      {lie && mode === 'hidden' ? <View style={{ flexBasis: '100%' }}><Ink text={lie} mode={mode} size={size} /></View> : null}
      {lie && mode !== 'hidden' ? words.map((w, i) => {
        const key = clean(w), on = !!crack && key === crack;
        const st = { paddingHorizontal: 3, marginHorizontal: -3, borderRadius: 3, backgroundColor: on ? 'rgba(234,106,60,0.4)' : 'transparent' };
        const body = <Ink text={w} mode={mode} size={size} style={{ lineHeight: size + 8 }} />;
        /* подсказка: под словом пунктир, сверху пробегает полупрозрачная подсветка маркера */
        const glow = hint ? (
          <>
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 2, bottom: 2, borderRadius: 3, backgroundColor: 'rgba(234,106,60,0.32)',
              opacity: wave.interpolate({ inputRange: [i - 1, i - 0.4, i + 0.3, i + 1.2], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }),
              transformOrigin: 'left center', transform: [{ scaleX: wave.interpolate({ inputRange: [i - 1, i - 0.4], outputRange: [0.2, 1], extrapolate: 'clamp' }) }] }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: 3, right: 3, bottom: 3, borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(234,106,60,0.55)' }} />
          </>
        ) : null;
        return onPick && key
          ? <Pressable key={i} testID="pick" accessibilityRole="button" accessibilityLabel={key} onPress={() => onPick(key)} style={st}>{glow}{body}</Pressable>
          : <View key={i} style={st}>{body}</View>;
      }) : null}
    </View>
  );
  const note = gain || (live && active === 'gain') ? (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, transform: [{ rotate: '-1.5deg' }] }}>
      <View style={{ marginTop: 5 }}><Svg width={18} height={12} viewBox="0 0 18 12"><Path d="M17 6H2M7 1L2 6L7 11" stroke={C.coral} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg></View>
      <View style={{ flex: 1 }}><Ink text={gain} mode={mode} color={C.coralDeep} size={fit(gain, 20, 14, 24)} lines={2} ph="· · ·" /></View>
    </View>
  ) : null;
  const head = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Label color={P.pencil} size={9}>проверка</Label><Label color={P.pencil} size={9}>стр. 38</Label></View>
  );
  if (live) {
    return (
      <View style={{ width: 300, height: 168, justifyContent: 'center' }}>
        <Paper w={300} pad={14} color={P.paperLit} style={{ gap: 7 }}>{head}{line}{note}</Paper>
        <FloatMarker on={hint} />
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: mode === 'scene' ? 196 : 256, justifyContent: 'center', alignItems: mode === 'scene' ? 'flex-start' : 'center' }}>
      <Paper w={mode === 'scene' ? 262 : 286} pad={16} tilt={mode === 'scene' ? -4 : -2} color={P.paperLit} style={{ gap: 9 }}>
        {head}
        <Bar /><Bar w="72%" />
        {line}
        <Bar />{mode === 'scene' ? null : <Bar w="58%" />}
        {note}
      </Paper>
      {mode === 'scene' ? <View style={{ position: 'absolute', right: 14, top: 26, transform: [{ rotate: '22deg' }] }}><Marker /></View> : null}
    </View>
  );
}

export const TOXIC_OBJ: Record<string, ObjDef> = {
  '13': { w: 300, h: 280, Obj: Tomb },
  '24': { w: 300, h: (m: Mode) => (m === 'live' || m === 'empty' ? 168 : m === 'scene' ? 244 : 262), Obj: Sheet },
  '38': { w: 300, h: (m: Mode) => (m === 'live' ? 168 : m === 'scene' ? 196 : 256), Obj: Proof },
};
