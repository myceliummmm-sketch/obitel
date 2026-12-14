/** Предметы дома PHOENIX · карты 36, 37, 39–42 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME } from '../../theme';
import { short } from '../../content/text';
import { Txt } from '../../ui/text';
import { ART } from '../../assets';
import { Chalk, Halo, Ink, Label, P, Paper, Pic, Tape, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const H = HOUSE_THEME.fenix;
const RED_DARK = '#8f2418';
const KRAFT = '#d8b981', KRAFT_LIT = '#e6cc9a', KRAFT_DARK = '#b8935a';

/** Предмет в уменьшенном виде: тот же рисунок, меньше места */
function Scaled({ w, h, k, children }: { w: number; h: number; k: number; children: React.ReactNode }) {
  return (
    <View style={{ width: w * k, height: h * k }}>
      <View style={{ width: w, height: h, transformOrigin: 'left top', transform: [{ scale: k }] }}>{children}</View>
    </View>
  );
}
/** Печатный заголовок на вещи */
const Print = ({ children, size, color = P.black, center }: { children: React.ReactNode; size: number; color?: string; center?: boolean }) => (
  <Txt style={{ fontFamily: F.serif, fontSize: size, lineHeight: Math.round(size * 1.14), color, textAlign: center ? 'center' : 'left' }}>{children}</Txt>
);

/* ---------- 36 · Аноним · ящик для записок ---------- */
const initials = (a: ObjProps['a']): string[] =>
  val(a, 'who').split(/[^A-Za-zА-Яа-яЁё]+/).filter(Boolean).slice(0, 3).map((w) => w.charAt(0).toUpperCase() + '.');

/** Рисованный ящик (part-36-box, 406×640): надпись гравировкой поверх латунной таблички */
const BOX_AR = 640 / 406;
function MailBox({ w, plate = 'записки' }: { w: number; plate?: string }) {
  const h = Math.round(w * BOX_AR);
  if (!ART.parts['36-box']) return <MailBoxFlat w={w} plate={plate} />;
  // табличка на картинке: x 92–313, y 330–475 из 406×640
  const pl = w * 92 / 406, pw = w * 221 / 406, pt = h * 330 / 640, ph = h * 145 / 640;
  const two = plate.includes(' ');
  const longest = Math.max(...plate.split(' ').map((x) => x.length));
  const size = Math.min(pw * 0.16, (pw * 0.78) / (longest * 0.78), two ? ph * 0.26 : ph * 0.36);
  return (
    <View style={{ width: w, height: h }}>
      <Pic k="36-box" w={w} h={h} />
      <View style={{ position: 'absolute', left: pl, top: pt, width: pw, height: ph, alignItems: 'center', justifyContent: 'center' }}>
        <Label size={Math.max(6, pw * 0.075)} color="rgba(58,36,18,0.75)" style={{ letterSpacing: pw * 0.012, marginBottom: ph * 0.03 }}>анонимно</Label>
        <Txt numberOfLines={2} style={{ fontFamily: F.serif, fontSize: size, lineHeight: Math.round(size * 1.08), letterSpacing: size * 0.06, color: '#3a2412', textAlign: 'center', textTransform: 'uppercase', textShadowColor: 'rgba(246,224,170,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }}>{two ? plate.replace(' ', '\n') : plate}</Txt>
      </View>
    </View>
  );
}
/** Запасной плоский ящик, если картинки нет */
function MailBoxFlat({ w, plate = 'записки' }: { w: number; plate?: string }) {
  const k = w / 200;
  return (
    <View style={{ width: w, height: 212 * k }}>
      <Svg width={w} height={212 * k} viewBox="0 0 200 212">
        <Defs>
          <LinearGradient id="c36body" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={H.soft} /><Stop offset="0.45" stopColor={H.accent} /><Stop offset="1" stopColor={RED_DARK} />
          </LinearGradient>
          <LinearGradient id="c36lid" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={H.soft} /><Stop offset="1" stopColor={H.accent} />
          </LinearGradient>
        </Defs>
        <Path d="M12 24 H188 L182 200 Q181 210 171 210 H29 Q19 210 18 200Z" fill="url(#c36body)" />
        <Rect x={12} y={34} width={176} height={8} fill="#000" opacity={0.18} />
        <Rect x={0} y={0} width={200} height={36} rx={9} fill="url(#c36lid)" />
        <Rect x={46} y={62} width={108} height={11} rx={5.5} fill="#1a0705" />
        <Rect x={46} y={71} width={108} height={2} rx={1} fill={H.soft} opacity={0.5} />
      </Svg>
      <View style={{ position: 'absolute', left: 38 * k, top: 104 * k, width: 124 * k, paddingVertical: 7 * k, backgroundColor: P.paper, borderRadius: 4 * k, alignItems: 'center', transform: [{ rotate: '-3deg' }], boxShadow: shadow(4, 8, 0.3) }}>
        <Label size={Math.max(6, 8 * k)} color={H.accent}>анонимно</Label>
        <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: (plate.length > 8 ? 13 : 20) * k, lineHeight: 26 * k, letterSpacing: (plate.length > 8 ? 0.8 : 1.5) * k, color: P.black, textTransform: 'uppercase' }}>{plate}</Txt>
      </View>
    </View>
  );
}
function FromSlip({ a, mode, w, tilt }: { a: ObjProps['a']; mode: Mode; w: number; tilt: number }) {
  const who = initials(a).join(' · ');
  return (
    <Paper w={w} tilt={tilt} pad={9} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <Label size={8}>от</Label>
      <Ink text={who} mode={mode === 'hidden' ? 'show' : mode} size={19} ph="· · ·" />
    </Paper>
  );
}
function GuessNote({ a, mode, w, size, tilt }: { a: ObjProps['a']; mode: Mode; w: number; size: number; tilt: number }) {
  const t = val(a, 'guess');
  return (
    <Paper w={w} tilt={tilt} pad={13} fold style={{ paddingBottom: 15 }}>
      <Label size={9}>думаю, напишут…</Label>
      <Ink text={t} mode={mode} size={fit(t, size, size > 22 ? 18 : 15, 20)} lines={5} ph="· · ·" style={{ marginTop: 6 }} />
    </Paper>
  );
}
function Anon({ a, mode }: ObjProps) {
  if (mode === 'live') {
    const ls = initials(a);
    return (
      <View style={{ width: 300, height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Label color={C.text2} style={{ marginRight: 2 }}>от</Label>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: P.paper, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: [-5, 3, -2][i] + 'deg' }], boxShadow: shadow(6, 12, 0.3) }}>
            <Ink text={ls[i] || ''} mode="live" size={25} ph="·" center />
          </View>
        ))}
      </View>
    );
  }
  if (mode === 'scene' || mode === 'empty') {
    return <View style={{ width: 300, height: 240, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-2deg' }] }}><MailBox w={148} plate={mode === 'empty' ? 'твоя записка' : 'записки'} /></View></View>;
  }
  const big = mode !== 'done';
  return (
    <View style={{ width: 300, height: big ? 270 : 240 }}>
      <View style={{ position: 'absolute', left: 4, bottom: 4, transform: [{ rotate: '-2deg' }] }}><MailBox w={big ? 122 : 132} /></View>
      <View style={{ position: 'absolute', right: 4, bottom: big ? 26 : 34 }}><FromSlip a={a} mode={mode} w={138} tilt={3} /></View>
      <View style={{ position: 'absolute', right: big ? 12 : 2, top: big ? 4 : 10 }}><GuessNote a={a} mode={mode} w={big ? 238 : 172} size={big ? 27 : 20} tilt={big ? -3 : 4} /></View>
    </View>
  );
}

/* ---------- 37 · Письмо · конверт с маркой ---------- */
const EW = 280, EH = 180;
/** Рисованный конверт (part-37-env, 640×453): марка и сургуч уже нарисованы */
const PW = 270, PH = Math.round((PW * 453) / 640);
const PAINTED = !!ART.parts['37-env'];
const LW = PAINTED ? PW : EW, LH = PAINTED ? PH : EH;
function Stamp({ covered }: { covered: boolean }) {
  return (
    <View style={{ position: 'absolute', right: 18, top: 16, width: 56, height: 68, backgroundColor: covered ? '#9c978c' : P.paperLit, borderWidth: 2, borderStyle: 'dotted', borderColor: covered ? '#6f6a60' : H.accent, alignItems: 'center', justifyContent: 'center', gap: 3, transform: [{ rotate: '3deg' }], overflow: 'hidden' }}>
      {covered ? (
        <>
          <Svg width={56} height={68} style={{ position: 'absolute', left: -2, top: -2 }}>
            {Array.from({ length: 12 }, (_, i) => <Line key={i} x1={-20 + i * 10} y1={68} x2={12 + i * 10} y2={0} stroke="#bdb8ad" strokeWidth={3} opacity={0.55} />)}
          </Svg>
          <Label size={8} color="#3c3a35">сотри</Label>
        </>
      ) : (
        <>
          <Label size={7} color={H.accent}>повод</Label>
          <Svg width={20} height={18} viewBox="0 0 20 18"><Path d="M10 16.500 C4 12 1.500 9 1.500 5.800 C1.500 3.300 3.400 1.500 5.700 1.500 C7.400 1.500 9 2.500 10 4.200 C11 2.500 12.600 1.500 14.300 1.500 C16.600 1.500 18.500 3.300 18.500 5.800 C18.500 9 16 12 10 16.500Z" fill={H.accent} /></Svg>
          <Label size={7} color={H.accent}>спасибо</Label>
        </>
      )}
    </View>
  );
}
function Envelope(props: { a: ObjProps['a']; mode: Mode; to: string; sealed?: boolean; covered?: boolean }) {
  if (!PAINTED) return <EnvelopeFlat {...props} />;
  const { mode, to, covered } = props;
  return (
    <View style={{ width: PW, height: PH }}>
      <Pic k="37-env" w={PW} h={PH} />
      {covered ? (
        // марка затёрта серым — жест «сотри» (марка на картинке: x 405–530, y 27–125)
        <View style={{ position: 'absolute', left: (PW * 402) / 640, top: (PH * 24) / 453, width: (PW * 132) / 640, height: (PH * 104) / 453, borderRadius: 3, backgroundColor: '#9c978c', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: [{ rotate: '1deg' }] }}>
          <Svg width={60} height={50} style={{ position: 'absolute', left: -2, top: -2 }}>
            {Array.from({ length: 12 }, (_, i) => <Line key={i} x1={-20 + i * 10} y1={50} x2={8 + i * 10} y2={0} stroke="#bdb8ad" strokeWidth={3} opacity={0.55} />)}
          </Svg>
          <Label size={8} color="#3c3a35">сотри</Label>
        </View>
      ) : null}
      <View style={{ position: 'absolute', left: PW * 0.09, width: PW * 0.4, bottom: PH * 0.1, flexDirection: 'row', alignItems: 'flex-end', gap: 6, borderBottomWidth: 1, borderColor: 'rgba(90,58,30,0.55)', paddingBottom: 2, minHeight: 28 }}>
        <Label size={8} color={P.wood} style={{ marginBottom: 3 }}>кому:</Label>
        <View style={{ flex: 1 }}><Ink text={to} mode={mode} size={fit(to, 21, 14, 8)} lines={1} /></View>
      </View>
    </View>
  );
}
/** Запасной плоский конверт, если картинки нет */
function EnvelopeFlat({ a, mode, to, sealed, covered }: { a: ObjProps['a']; mode: Mode; to: string; sealed?: boolean; covered?: boolean }) {
  return (
    <View style={{ width: EW, height: EH, boxShadow: shadow(), borderRadius: 5 }}>
      <Svg width={EW} height={EH} viewBox={`0 0 ${EW} ${EH}`}>
        <Defs>
          <LinearGradient id="c37env" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={KRAFT_LIT} /><Stop offset="1" stopColor={KRAFT} /></LinearGradient>
          <LinearGradient id="c37flap" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={KRAFT} /><Stop offset="1" stopColor={KRAFT_DARK} /></LinearGradient>
          <RadialGradient id="c37wax" cx="38%" cy="32%" r="75%"><Stop offset="0" stopColor={H.soft} /><Stop offset="0.55" stopColor={H.accent} /><Stop offset="1" stopColor={RED_DARK} /></RadialGradient>
        </Defs>
        <Rect width={EW} height={EH} rx={5} fill="url(#c37env)" />
        <Path d={`M0 ${EH} L104 92 M${EW} ${EH} L176 92`} stroke={KRAFT_DARK} strokeWidth={1} opacity={0.5} />
        <Path d={`M0 3 Q0 0 4 0 H${EW - 4} Q${EW} 0 ${EW} 3 L148 98 Q140 104 132 98Z`} fill="url(#c37flap)" />
        <Path d={`M0 3 L132 98 Q140 104 148 98 L${EW} 3`} stroke="#8f6c3c" strokeWidth={1} fill="none" opacity={0.55} />
        {sealed ? (
          <>
            <Circle cx={140} cy={98} r={21} fill="url(#c37wax)" />
            <Circle cx={140} cy={98} r={12.5} fill="none" stroke={RED_DARK} strokeWidth={1.5} opacity={0.7} />
            <Path d="M140 90 C144 94 146 97 146 100.500 C146 104 143.300 106.500 140 106.500 C136.700 106.500 134 104 134 100.500 C134 97 136 94 140 90Z" fill={RED_DARK} opacity={0.75} />
          </>
        ) : null}
      </Svg>
      <Stamp covered={!!covered} />
      <View style={{ position: 'absolute', left: 22, right: 96, bottom: 22, flexDirection: 'row', alignItems: 'flex-end', gap: 7, borderBottomWidth: 1, borderColor: 'rgba(90,58,30,0.5)', paddingBottom: 3, minHeight: 30 }}>
        <Label size={9} color={P.wood} style={{ marginBottom: 3 }}>кому:</Label>
        <View style={{ flex: 1 }}><Ink text={to} mode={mode} size={fit(to, 22, 15, 10)} lines={1} /></View>
      </View>
    </View>
  );
}
function Letter({ a, mode }: ObjProps) {
  const who = val(a, 'who'), first = val(a, 'first');
  const init = who ? who.charAt(0).toUpperCase() + '.' : '';
  if (mode === 'scene' || mode === 'empty') {
    return <View style={{ width: 300, height: 204, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-2deg' }] }}><Envelope a={a} mode={mode} to="" covered /></View></View>;
  }
  if (mode === 'live') {
    return <View style={{ width: 300, height: 152, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-2deg' }] }}><Scaled w={LW} h={LH} k={0.74}><Envelope a={a} mode={mode} to={short(who, 22)} /></Scaled></View></View>;
  }
  if (mode === 'done') {
    return (
      <View style={{ width: 300, height: 252 }}>
        <Paper w={214} h={150} tilt={3} fold pad={14} style={{ position: 'absolute', left: 52, top: 4 }}>
          <Ink text={first} mode={mode} size={fit(first, 19, 14, 30)} lines={3} />
        </Paper>
        <View style={{ position: 'absolute', left: 12, top: 56, transform: [{ rotate: '-2deg' }] }}><Envelope a={a} mode={mode} to={init} sealed /></View>
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: 276 }}>
      <View style={{ position: 'absolute', left: 52, top: 126, transform: [{ rotate: '3deg' }] }}><Scaled w={LW} h={LH} k={0.74}><Envelope a={a} mode={mode === 'hidden' ? 'show' : mode} to={init} sealed /></Scaled></View>
      <Paper w={262} minH={104} tilt={-2} fold pad={15} style={{ position: 'absolute', left: 10, top: 6, paddingBottom: 16 }}>
        <Ink text={first} mode={mode} size={fit(first, 26, 18, 26)} lines={5} />
      </Paper>
    </View>
  );
}

/* ---------- 39 · Анонс · объявление с язычками ---------- */
const TABS = ['я в деле', 'помогу', 'знаю кого', 'с тобой'];
const NW = 250, NH = 250;
function Notice({ a, mode }: { a: ObjProps['a']; mode: Mode }) {
  const t = mode === 'scene' ? '' : val(a, 'seek');
  const pinned = (mode === 'done' || mode === 'show' || mode === 'hidden') && !val(a, 'where').startsWith('Оставить');
  return (
    <View style={{ width: NW, height: NH, justifyContent: 'center', transform: [{ rotate: '-2deg' }] }}>
      <View>
        <Paper w={NW} pad={0}>
          <View style={{ paddingTop: 22, paddingHorizontal: 16, paddingBottom: 12, alignItems: 'center' }}>
            <Label color={H.accent} size={10}>объявление</Label>
            <Print size={32} center>Я ИЩУ…</Print>
            <View style={{ minHeight: 62, alignSelf: 'stretch', justifyContent: 'center', marginTop: 4 }}>
              {t || mode === 'empty'
                ? <Ink text={t} mode={mode} size={fit(t, 25, 17, 30)} lines={4} center ph="· · ·" />
                : <View style={{ alignSelf: 'center', width: 150, height: 1.5, backgroundColor: P.inkSoft }} />}
            </View>
          </View>
          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderStyle: 'dashed', borderColor: P.paperEdge }}>
            {TABS.map((x, i) => {
              const on = mode === 'empty' && i === 3;
              return (
                <View key={x} style={{ flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', borderLeftWidth: i ? 1 : 0, borderStyle: 'dashed', borderColor: P.paperEdge, backgroundColor: on ? C.coral : 'transparent' }}>
                  <Label size={8} color={on ? C.night : P.brown} style={{ width: 64, textAlign: 'center', transform: [{ rotate: '-90deg' }] }}>{x}</Label>
                </View>
              );
            })}
          </View>
        </Paper>
        <Tape w={50} tilt={-5} style={{ left: 26, top: -8 }} />
        <Tape w={50} tilt={4} style={{ right: 26, top: -8 }} />
        {pinned ? (
          <View style={{ position: 'absolute', left: NW / 2 - 9, top: -6, width: 18, height: 18, borderRadius: 9, backgroundColor: C.coral, boxShadow: shadow(3, 5, 0.4) }}>
            <View style={{ position: 'absolute', left: 4, top: 3, width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,236,224,0.6)' }} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
function Announce({ a, mode }: ObjProps) {
  if (mode === 'live') return <View style={{ width: NW, alignItems: 'center' }}><Scaled w={NW} h={NH} k={0.68}><Notice a={a} mode={mode} /></Scaled></View>;
  return <Notice a={a} mode={mode} />;
}

/* ---------- 40 · Трибуна · карточка спикера ---------- */
const THESIS = 'Скука — лучший учитель взрослых';
/** Речь режется на три пункта карточки */
function points(text: string): string[] {
  const p = (text.match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter(Boolean);
  return p.length > 3 ? [p[0], p[1], p.slice(2).join(' ')] : p;
}
function Cue({ w, thesis, children, tilt = 0 }: { w: number; thesis: string; children?: React.ReactNode; tilt?: number }) {
  return (
    <View style={{ width: w, backgroundColor: P.paper, borderRadius: 6, overflow: 'hidden', boxShadow: shadow(), transform: [{ rotate: tilt + 'deg' }] }}>
      <View style={{ height: 6, backgroundColor: H.accent }} />
      <View style={{ paddingTop: 10, paddingHorizontal: 15, paddingBottom: 14 }}>
        <Label color={H.accent} size={9}>тезис</Label>
        <View style={{ marginTop: 3 }}><Print size={thesis.length > 3 ? 21 : 34}>{thesis}</Print></View>
        {children}
      </View>
    </View>
  );
}
function Mic() {
  return (
    <Svg width={74} height={236} viewBox="0 0 74 236">
      <Defs>
        <LinearGradient id="c40head" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#59616b" /><Stop offset="0.4" stopColor="#aab4c0" /><Stop offset="1" stopColor="#4a515a" /></LinearGradient>
        <LinearGradient id="c40brass" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.45" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brassDark} /></LinearGradient>
      </Defs>
      <Rect x={34} y={96} width={6} height={124} fill="url(#c40brass)" />
      <Path d="M10 236 Q10 220 37 220 Q64 220 64 236Z" fill={P.black} />
      <Rect x={15} y={2} width={44} height={70} rx={22} fill="url(#c40head)" />
      {[18, 30, 42, 54].map((y) => <Line key={y} x1={17} y1={y} x2={57} y2={y} stroke={P.black} strokeWidth={1.5} opacity={0.45} />)}
      {[26, 37, 48].map((x) => <Line key={x} x1={x} y1={6} x2={x} y2={68} stroke={P.black} strokeWidth={1.5} opacity={0.3} />)}
      <Rect x={11} y={64} width={52} height={12} rx={3} fill="url(#c40brass)" />
      <Path d="M22 76 H52 L44 98 H30Z" fill={P.black} />
    </Svg>
  );
}
function Tribune({ a, mode, active }: ObjProps) {
  const speech = val(a, 'speech');
  const blanks = (
    <View style={{ marginTop: 10, gap: 6 }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', height: 22 }}>
          <Ink text={i + 1 + '.'} mode="show" size={17} color={P.paperEdge} style={{ width: 16 }} />
          <View style={{ flex: 1, height: 1, backgroundColor: P.rule }} />
        </View>
      ))}
    </View>
  );
  if (mode === 'scene') {
    return (
      <View style={{ width: 300, height: 240 }}>
        <Halo size={300} color="#ffd9a0" o={0.3} style={{ left: -30, top: -40 }} />
        <View style={{ position: 'absolute', left: 8, top: 2 }}><Mic /></View>
        <View style={{ position: 'absolute', left: 62, bottom: 12 }}><Cue w={178} thesis="?" tilt={4} /></View>
      </View>
    );
  }
  if (mode === 'empty') return <View style={{ width: 300, height: 200, alignItems: 'center', justifyContent: 'center' }}><Cue w={272} thesis="?" tilt={-2}>{blanks}</Cue></View>;
  const said = isDone(a, mode);
  if (mode === 'live' && active === 'speech') return <View style={{ width: 300, height: 104, alignItems: 'center', justifyContent: 'center' }}><Cue w={284} thesis={THESIS} tilt={-1} /></View>;
  const pts = points(speech);
  const size = fit(speech, 19, 16, 90);
  const lines = pts.length <= 1 ? 8 : pts.length === 2 ? 4 : 3;
  return (
    <View style={{ width: 300, height: mode === 'live' ? 104 : 270, alignItems: 'center', justifyContent: 'center' }}>
      {said ? <Halo size={340} color="#ffd9a0" o={0.28} style={{ left: -20, top: mode === 'live' ? -118 : -35 }} /> : null}
      <Cue w={284} thesis={THESIS} tilt={said ? -1.5 : 2}>
        {said ? (
          <View style={{ marginTop: 10, gap: 6 }}>
            {pts.map((p, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 6 }}>
                <Ink text={i + 1 + '.'} mode="show" size={size} color={H.accent} style={{ width: 16 }} />
                <View style={{ flex: 1 }}><Ink text={p} mode={mode} size={size} lines={lines} /></View>
              </View>
            ))}
          </View>
        ) : blanks}
      </Cue>
    </View>
  );
}

/* ---------- 41 · Я легенда · хлопушка ---------- */
const CW = 290;
function Stick({ flip }: { flip?: boolean }) {
  return (
    <Svg width={CW} height={26} viewBox={`0 0 ${CW} 26`}>
      <Rect width={CW} height={26} rx={3} fill={P.black} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = 8 + i * 38;
        return <Path key={i} d={flip ? `M${x} 0 h19 l12 26 h-19Z` : `M${x + 12} 0 h19 l-12 26 h-19Z`} fill={C.cream} />;
      })}
    </Svg>
  );
}
const Cell = ({ l, v }: { l: string; v: string }) => (
  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
    <Label size={9} color="rgba(246,234,214,0.5)">{l}</Label>
    <Txt style={{ fontFamily: F.serif, fontSize: 21, lineHeight: 23, color: C.cream }}>{v}</Txt>
  </View>
);
/** Рисованная хлопушка (part-41-clap, 640×478, плотная часть x 126–524, y 39–432).
 *  Картинка шире рамки из-за мягкой тени по краям — рисуем крупнее и обрезаем. */
const CL_W = 450, CL_H = Math.round((CL_W * 478) / 640);
const CL_X = -Math.round((CL_W * 126) / 640) + 10, CL_Y = -Math.round((CL_H * 39) / 478) + 2;
/** чёрная доска на картинке: x 135–520, y 185–430 */
const SL = { l: CL_X + (CL_W * 140) / 640, t: CL_Y + (CL_H * 190) / 478, w: (CL_W * 374) / 640, h: (CL_H * 236) / 478 };
function Clapper(props: ObjProps) {
  if (!ART.parts['41-clap']) return <ClapperFlat {...props} />;
  const { a, mode } = props;
  const blank = mode === 'scene' || mode === 'empty';
  const syn = blank ? '' : val(a, 'scene'), title = blank ? '' : val(a, 'title');
  const dim = 'rgba(246,234,214,0.55)';
  const rule = <View style={{ height: 1, backgroundColor: 'rgba(246,234,214,0.18)' }} />;
  const cell = (l: string, v: string) => (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Label size={8} color={dim}>{l}</Label>
      <Txt style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 20, color: C.cream }}>{v}</Txt>
    </View>
  );
  return (
    <View style={{ width: 300, height: 280, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: CL_X, top: CL_Y }}><Pic k="41-clap" w={CL_W} h={CL_H} /></View>
      <View style={{ position: 'absolute', left: SL.l, top: SL.t, width: SL.w, height: SL.h, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, gap: 5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 26 }}>
          <Label size={8} color={dim}>фильм</Label>
          <View style={{ flex: 1 }}>
            {title
              ? <Chalk text={title} mode={mode} size={fit(title, 22, 13, 14)} lines={1} />
              : <Chalk text={mode === 'scene' ? 'о тебе' : '?'} mode="show" size={22} color="rgba(246,234,214,0.6)" />}
          </View>
        </View>
        {rule}
        <View style={{ flexDirection: 'row', height: 22 }}>{cell('сцена', '1')}{cell('дубль', '1')}{cell('год', '20··')}</View>
        {rule}
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Chalk text={syn} mode={mode} size={fit(syn, 21, 14, 36)} lines={4} ph="· · ·" />
        </View>
      </View>
    </View>
  );
}
/** Запасная плоская хлопушка, если картинки нет */
function ClapperFlat({ a, mode }: ObjProps) {
  const closed = isDone(a, mode);
  const blank = mode === 'scene' || mode === 'empty';
  const syn = blank ? '' : val(a, 'scene'), title = blank ? '' : val(a, 'title');
  const rule = <View style={{ height: 1, backgroundColor: 'rgba(246,234,214,0.16)' }} />;
  return (
    <View style={{ width: 300, height: 280, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 }}>
      <View style={{ width: CW, transform: [{ rotate: '-2deg' }] }}>
        <View style={{ transformOrigin: 'left bottom', transform: [{ rotate: closed ? '0deg' : '-7deg' }] }}><Stick /></View>
        <Stick flip />
        <View style={{ position: 'absolute', left: 5, top: 20, width: 12, height: 12, borderRadius: 6, backgroundColor: P.brass, borderWidth: 2, borderColor: P.brassDark }} />
        <View style={{ backgroundColor: P.black, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, paddingHorizontal: 14, paddingTop: 9, paddingBottom: 12, gap: 7, boxShadow: shadow() }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, height: 26 }}>
            <Label size={9} color="rgba(246,234,214,0.5)">фильм</Label>
            <View style={{ flex: 1 }}>
              {title
                ? <Chalk text={title} mode={mode} size={fit(title, 24, 13, 14)} lines={1} />
                : <Chalk text={mode === 'scene' ? 'о тебе' : '?'} mode="show" size={23} color="rgba(246,234,214,0.6)" />}
            </View>
          </View>
          {rule}
          <View style={{ flexDirection: 'row' }}><Cell l="сцена" v="1" /><Cell l="дубль" v="1" /><Cell l="год" v="20··" /></View>
          {rule}
          <View style={{ height: 88, justifyContent: 'center' }}>
            <Chalk text={syn} mode={mode} size={fit(syn, 23, 15, 36)} lines={5} ph="· · ·" />
          </View>
        </View>
      </View>
    </View>
  );
}

/* ---------- 42 · Резонанс · записка в кошельке ---------- */
/** Рисованный кошелёк (part-42-wallet, 640×534); без картинки — плоский запасной */
function Wallet({ w }: { w: number }) {
  return <Pic k="42-wallet" w={w} h={Math.round((w * 534) / 640)} style={{ boxShadow: shadow(10, 18, 0.3), borderRadius: w * 0.06 }} fb={<WalletFlat w={w} />} />;
}
function WalletFlat({ w }: { w: number }) {
  return (
    <Svg width={w} height={(w * 140) / 220} viewBox="0 0 220 140">
      <Defs>
        <LinearGradient id="c42skin" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#8a5230" /><Stop offset="0.5" stopColor="#6a3a1f" /><Stop offset="1" stopColor="#452312" /></LinearGradient>
        <RadialGradient id="c42snap" cx="38%" cy="32%" r="70%"><Stop offset="0" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brassDark} /></RadialGradient>
      </Defs>
      <Rect x={10} y={0} width={200} height={60} rx={12} fill="#3a1d0e" />
      <Rect x={0} y={22} width={220} height={118} rx={14} fill="url(#c42skin)" />
      <Rect x={8} y={30} width={204} height={102} rx={9} fill="none" stroke={P.brassLit} strokeWidth={1.3} strokeDasharray="6 5" opacity={0.6} />
      <Circle cx={192} cy={81} r={8} fill="url(#c42snap)" />
    </Svg>
  );
}
function Keep({ a, mode, w, big, lim, tight }: { a: ObjProps['a']; mode: Mode; w: number; big?: boolean; lim?: boolean; tight?: boolean }) {
  const t = val(a, 'phrase'), why = val(a, 'why');
  return (
    <Paper w={w} pad={big ? 16 : 13} fold style={{ paddingBottom: big ? 18 : 14 }}>
      <Label color={H.accent} size={9}>осталось со мной</Label>
      {mode === 'empty'
        ? <Ink text="" mode={mode} size={44} ph="?" style={{ marginTop: 4 }} />
        : <Ink text={t} mode={mode} size={big ? fit(t, 26, 18, 26) : fit(t, 18, lim ? 14 : 13, 30)} lines={lim ? 3 : tight ? 4 : 5} ph="· · ·" style={{ marginTop: 6 }} />}
      {why && !lim ? (
        <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderColor: P.rule }}>
          <Ink text={why} mode={mode} size={big ? fit(why, 18, 14, 36) : 13} lines={tight ? 2 : 3} color={P.pencil} />
        </View>
      ) : null}
    </Paper>
  );
}
function Resonance({ a, mode }: ObjProps) {
  if (mode === 'live') return <View style={{ width: 300, height: 112, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-1.5deg' }] }}><Keep a={a} mode={mode} w={280} lim /></View></View>;
  if (mode === 'scene') {
    return (
      <View style={{ width: 300, height: 204 }}>
        <Paper w={112} h={120} tilt={5} lines fold style={{ position: 'absolute', left: 104, top: 4 }} />
        <View style={{ position: 'absolute', left: 58, bottom: 6, transform: [{ rotate: '-3deg' }] }}><Wallet w={184} /></View>
      </View>
    );
  }
  if (mode === 'empty') {
    return (
      <View style={{ width: 300, height: 204 }}>
        <View style={{ position: 'absolute', left: 8, top: 6, transform: [{ rotate: '-2deg' }] }}><Keep a={a} mode={mode} w={212} /></View>
        <View style={{ position: 'absolute', right: 6, bottom: 6, transform: [{ rotate: '5deg' }] }}><Wallet w={136} /></View>
      </View>
    );
  }
  if (mode === 'done') {
    const to = val(a, 'to');
    return (
      <View style={{ width: 300, height: 252 }}>
        <View style={{ position: 'absolute', left: 2, top: 6, transform: [{ rotate: '-3deg' }] }}><Keep a={a} mode={mode} w={172} tight /></View>
        {to ? (
          <Paper w={112} tilt={5} pad={9} style={{ position: 'absolute', right: 6, bottom: 88, paddingBottom: 34 }}>
            <Label size={8}>передать</Label>
            <Ink text={to} mode={mode} size={14} lines={2} style={{ marginTop: 2 }} />
          </Paper>
        ) : null}
        <View style={{ position: 'absolute', right: 4, bottom: 6, transform: [{ rotate: '3deg' }] }}><Wallet w={112} /></View>
      </View>
    );
  }
  return <View style={{ width: 300, height: 252, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: '-2deg' }] }}><Keep a={a} mode={mode} w={272} big /></View></View>;
}

export const FENIX_OBJ: Record<string, ObjDef> = {
  '36': { w: 300, h: (m) => (m === 'live' ? 72 : m === 'show' || m === 'hidden' ? 270 : 240), Obj: Anon },
  '37': { w: 300, h: (m) => (m === 'live' ? 152 : m === 'scene' || m === 'empty' ? 204 : m === 'done' ? 252 : 276), Obj: Letter },
  '39': { w: NW, h: (m) => (m === 'live' ? NH * 0.68 : NH), Obj: Announce },
  '40': { w: 300, h: (m) => (m === 'scene' ? 240 : m === 'empty' ? 200 : m === 'live' ? 104 : 270), Obj: Tribune },
  '41': { w: 300, h: 280, Obj: Clapper },
  '42': { w: 300, h: (m) => (m === 'live' ? 112 : m === 'scene' || m === 'empty' ? 204 : 252), Obj: Resonance },
};
