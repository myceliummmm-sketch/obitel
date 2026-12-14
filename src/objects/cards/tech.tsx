/** Предметы дома TECH PRIEST · карты 22–28 */
import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME } from '../../theme';
import { Lock } from '../../ui/icons';
import { Txt } from '../../ui/text';
import { short } from '../../content/text';
import { ART } from '../../assets';
import { Chalk, Ghost, Halo, Ink, Label, P, Paper, Pic, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const H = HOUSE_THEME.tech;
const DIM = 'rgba(246,234,214,0.5)';
const HAIR = 'rgba(246,234,214,0.12)';

/* ---------- 22 · Пульс · лента из трёх ударов ---------- */
const BEATS: [string, string][] = [['сейчас', 'now'], ['силы', 'energy'], ['держит', 'hold']];
/** линия ленты: n ударов из трёх, по одному над каждой колонкой */
function trace(w: number, y: number, n: number, k = 1) {
  let d = `M0 ${y}`;
  for (let i = 0; i < n; i++) {
    const c = (w / 3) * (i + 0.5);
    d += ` L${c - 17 * k} ${y} L${c - 11 * k} ${y - 6 * k} L${c - 6 * k} ${y} L${c - 2 * k} ${y - 24 * k} L${c + 4 * k} ${y + 20 * k} L${c + 8 * k} ${y} L${c + 14 * k} ${y - 7 * k} L${c + 19 * k} ${y}`;
  }
  return d + ` L${w} ${y}`;
}
function grid(w: number, h: number, step: number) {
  let d = '';
  for (let x = step; x < w; x += step) d += `M${x} 0V${h}`;
  for (let y = step; y < h; y += step) d += `M0 ${y}H${w}`;
  return d;
}
function PulseTape({ a, mode, active, w, h, ecg, size, tilt }: ObjProps & { w: number; h: number; ecg: number; size: number; tilt: number }) {
  const big = size > 20;
  const blank = mode === 'scene' || mode === 'empty';
  const n = blank ? 0 : BEATS.filter(([, k]) => val(a, k)).length;
  return (
    <Paper w={w} h={h} pad={0} tilt={tilt}>
      <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Path d={grid(w, h, 12)} stroke={P.brown} strokeOpacity={0.13} strokeWidth={1} fill="none" />
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 9 }}>
        <Label size={9}>лента 22</Label>
        <Label size={9}>3 удара</Label>
      </View>
      <Svg width={w} height={ecg}>
        <Path d={trace(w, ecg * 0.56, n, ecg / 56)} stroke={C.coral} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      </Svg>
      <View style={{ flex: 1, flexDirection: 'row', paddingHorizontal: 6, paddingBottom: 8, overflow: 'hidden' }}>
        {BEATS.map(([l, k]) => {
          const t = blank ? '' : val(a, k);
          const cur = mode === 'live' && active === k;
          return (
            <View key={k} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4, gap: 2 }}>
              <Label size={9} color={cur ? C.coral : P.brown}>{l}</Label>
              <Ink text={t} mode={mode} size={big ? fit(t, size, 15, 12) : fit(t, size, 12, 11)} lines={big ? 4 : 3} center ph="· · ·" />
            </View>
          );
        })}
      </View>
    </Paper>
  );
}
function Pulse(p: ObjProps) {
  const { mode } = p;
  if (mode === 'live') return <View style={{ width: 320, height: 164, alignItems: 'center', justifyContent: 'center' }}><PulseTape {...p} w={312} h={152} ecg={46} size={18} tilt={-1.5} /></View>;
  if (mode !== 'scene') return <View style={{ width: 320, height: 220, alignItems: 'center', justifyContent: 'center' }}><PulseTape {...p} w={312} h={200} ecg={64} size={24} tilt={-2.5} /></View>;
  return (
    <View style={{ width: 320, height: 258 }}>
      <View style={{ position: 'absolute', left: 16, top: 134 }}><PulseTape {...p} w={270} h={118} ecg={40} size={17} tilt={-2.5} /></View>
      <View style={{ position: 'absolute', left: 0, top: 0, width: 250, height: 142, borderRadius: 16, backgroundColor: P.black, borderWidth: 1, borderColor: HAIR, padding: 10, boxShadow: shadow() }}>
        <View style={{ flex: 1, borderRadius: 8, backgroundColor: H.bg, borderWidth: 1, borderColor: H.s3, overflow: 'hidden' }}>
          <Svg width={228} height={88}>
            <Path d={grid(228, 88, 22)} stroke={H.accent} strokeOpacity={0.1} strokeWidth={1} fill="none" />
            <Path d={trace(228, 50, 2, 1.1)} stroke={H.accent} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" fill="none" />
          </Svg>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 9, marginLeft: 2 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.coral }} />
          <Label size={9} color={H.accent}>жду три ответа</Label>
        </View>
      </View>
    </View>
  );
}

/* ---------- 23 · Персона · бейдж без должности ---------- */
const clean = (w: string) => w.replace(/^[\s.,!?;:«»"'()—–…-]+|[\s.,!?;:«»"'()—–…-]+$/g, '');
/** слова фразы, из которых выбирают три: без союзов и повторов */
function tiles(phrase: string): string[] {
  const all = phrase.split(/\s+/).map(clean).filter(Boolean);
  const long = all.filter((w) => w.length > 2);
  const seen = new Set<string>();
  return (long.length ? long : all).filter((w) => { const k = w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 10);
}
const picked = (a: ObjProps['a']) => val(a, 'w3').split(' ').filter(Boolean);
/** рисованная лента с латунным карабином (part-23-badge: 202×640, держатель начинается с y≈348) — видна только верхняя часть до прозрачного кармана */
const BADGE_IMG = { w: 202, h: 640, holder: 348 };
function Lanyard({ s, from, w, strap }: { s: number; from: number; w: number; strap?: boolean }) {
  const ch = Math.round((BADGE_IMG.holder - from) * s);
  const old = (
    <View style={{ width: w, alignItems: 'center' }}>
      {strap ? (
        <Svg width={w} height={30}>
          <Path d={`M${w / 2 - 40} 0 L${w / 2 - 7} 30 M${w / 2 + 40} 0 L${w / 2 + 7} 30`} stroke={H.ink} strokeWidth={7} strokeLinecap="butt" fill="none" />
        </Svg>
      ) : null}
      <View style={{ width: 38, height: 18, borderRadius: 4, backgroundColor: P.steel, borderWidth: 1, borderColor: 'rgba(0,0,0,0.25)', marginBottom: -9, zIndex: 2 }} />
    </View>
  );
  if (!ART.parts['23-badge']) return old;
  const iw = BADGE_IMG.w * s;
  return (
    <View pointerEvents="none" style={{ width: iw, height: ch, overflow: 'hidden', marginBottom: -2 }}>
      <Pic k="23-badge" w={iw} h={BADGE_IMG.h * s} style={{ position: 'absolute', left: 0, top: -from * s }} />
    </View>
  );
}
function Badge({ a, mode, w, row, size, strap, s, from }: { a: ObjProps['a']; mode: Mode; w: number; row: number; size: number; strap?: boolean; s: number; from: number }) {
  const ws = mode === 'scene' || mode === 'empty' ? [] : picked(a);
  const painted = !!ART.parts['23-badge'];
  return (
    <View style={{ width: w, alignItems: 'center' }}>
      <Lanyard s={s} from={from} w={w} strap={strap} />
      {/* прозрачный карман бейджа с латунной кромкой, как у рисованного держателя */}
      <View style={painted ? { width: w, padding: 4, borderRadius: 12, backgroundColor: 'rgba(246,234,214,0.14)', borderWidth: 1.5, borderColor: 'rgba(230,189,120,0.7)', boxShadow: shadow() } : { width: w }}>
        <View style={{ borderRadius: 9, backgroundColor: P.paper, overflow: 'hidden', boxShadow: painted ? undefined : shadow() }}>
          <View style={{ backgroundColor: H.accent, paddingTop: painted ? 10 : 15, paddingBottom: 8, alignItems: 'center' }}>
            <Label size={10} color={C.night}>привет · меня зовут</Label>
          </View>
          <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Label size={9}>должность:</Label>
              <View style={{ backgroundColor: C.coral, paddingVertical: 3, paddingHorizontal: 12, transform: [{ rotate: '-2deg' }] }}>
                <Label size={9} color={C.night}>нельзя</Label>
              </View>
            </View>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ height: row, flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingBottom: 4, borderBottomWidth: 1, borderColor: P.rule }}>
                <Label size={9} style={{ marginBottom: 4 }}>{i + 1}</Label>
                <View style={{ flex: 1 }}><Ink text={ws[i] || ''} mode={mode} size={fit(ws[i] || '', size, 14, 11)} lines={1} ph="· · ·" /></View>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
function Persona({ a, mode, onPick }: ObjProps) {
  if (mode !== 'live') return <View style={{ width: 300, height: 268, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: mode === 'scene' ? '0deg' : '-2deg' }] }}><Badge a={a} mode={mode} w={250} row={36} size={28} strap s={0.75} from={250} /></View></View>;
  const sel = picked(a);
  const tap = (w: string) => {
    const next = sel.includes(w) ? sel.filter((x) => x !== w) : sel.length < 3 ? [...sel, w] : sel;
    onPick?.(next.join(' '));
  };
  return (
    <View style={{ width: 300, height: 304, alignItems: 'center' }}>
      <View style={{ width: 300, height: 112, flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignContent: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
        {tiles(val(a, 'me')).map((w) => {
          const n = sel.indexOf(w);
          const on = n >= 0;
          return (
            <Pressable key={w} testID="pick" accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => tap(w)}
              style={{ height: 32, paddingHorizontal: 11, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: on ? C.coral : H.s3, borderWidth: 1, borderColor: on ? C.coral : HAIR }}>
              <Txt style={{ fontFamily: F.hand, fontSize: 18, lineHeight: 22, color: on ? C.night : C.cream }}>{w}</Txt>
              {on ? <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' }}><Txt style={{ fontFamily: F.sansBold, fontSize: 10, lineHeight: 12, color: C.cream }}>{n + 1}</Txt></View> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ marginTop: 6 }}><Badge a={a} mode={mode} w={224} row={26} size={21} s={0.5} from={300} /></View>
    </View>
  );
}

/* ---------- 25 · Афиша · стеллаж историй ---------- */
const STARS: [number, number][] = [[0.16, 0.2], [0.78, 0.14], [0.88, 0.36], [0.1, 0.52], [0.7, 0.66], [0.3, 0.8], [0.52, 0.1]];
/** обложка истории игрока: постер, книга или коробка игры — по типу */
function Cover({ a, mode, w, h, big, hot }: { a: ObjProps['a']; mode: Mode; w: number; h: number; big?: boolean; hot?: boolean }) {
  const kind = val(a, 'kind').toLowerCase();
  const name = val(a, 'name');
  const left = val(a, 'left');
  const film = kind === 'фильм' || kind === 'сериал';
  const book = kind === 'книга';
  const game = kind === 'игра';
  const band = Math.round(h * 0.15);
  return (
    <View style={{ width: w, height: h, borderRadius: big ? 5 : 4, backgroundColor: P.black, overflow: 'hidden', borderWidth: 1.5, borderColor: hot ? C.coral : 'rgba(246,234,214,0.1)' }}>
      <Svg width={w} height={h} style={{ position: 'absolute', left: -1.5, top: -1.5 }}>
        <Defs>
          <LinearGradient id="c25sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={H.glow} /><Stop offset="0.6" stopColor={H.bg} /><Stop offset="1" stopColor={P.black} />
          </LinearGradient>
          <RadialGradient id="c25sun" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={P.brassLit} stopOpacity={0.5} /><Stop offset="1" stopColor={P.brass} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={w} height={h} fill="url(#c25sky)" />
        <Circle cx={w / 2} cy={h * 0.47} r={w * 0.46} fill="url(#c25sun)" />
        {STARS.map(([x, y], i) => <Circle key={i} cx={w * x} cy={h * y} r={big ? 1.1 : 0.8} fill={C.cream} opacity={0.5} />)}
      </Svg>
      {game ? <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: band, backgroundColor: H.accent }} /> : null}
      {book ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.round(w * 0.09), backgroundColor: 'rgba(0,0,0,0.42)', borderRightWidth: 1, borderColor: HAIR }} /> : null}
      {film ? (
        <View style={{ position: 'absolute', right: big ? 5 : 3, top: 6, bottom: 6, justifyContent: 'space-between' }}>
          {Array.from({ length: big ? 14 : 9 }, (_, i) => <View key={i} style={{ width: big ? 6 : 4, height: big ? 8 : 6, borderRadius: 1, backgroundColor: 'rgba(246,234,214,0.78)' }} />)}
        </View>
      ) : null}
      <View style={{ height: band, alignItems: 'center', justifyContent: 'center', marginTop: game ? 0 : big ? 6 : 3 }}>
        <Label size={big ? 11 : 8} color={game ? C.night : C.cream}>{short(kind, 14) || 'история'}</Label>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingLeft: book ? w * 0.14 : w * 0.08, paddingRight: film ? w * 0.13 : w * 0.08 }}>
        <Chalk text={name} mode={mode} size={big ? fit(name, 30, 18, 10) : fit(name, 18, 11, 9)} lines={4} center ph="· · ·" />
      </View>
      <View style={{ height: big ? 62 : 34, alignItems: 'center', justifyContent: 'center' }}>
        {left ? (
          <View style={{ borderWidth: 1.5, borderColor: C.coral, borderRadius: 3, paddingVertical: big ? 4 : 2, paddingHorizontal: big ? 9 : 5, transform: [{ rotate: '-6deg' }], backgroundColor: 'rgba(12,16,21,0.6)' }}>
            <Label size={big ? 10 : 7} color={C.coral} style={{ textAlign: 'center' }}>{'осталась\n' + left}</Label>
          </View>
        ) : (
          <View style={{ gap: 4, alignItems: 'center' }}>
            <View style={{ width: w * 0.5, height: 1, backgroundColor: 'rgba(246,234,214,0.28)' }} />
            <View style={{ width: w * 0.34, height: 1, backgroundColor: 'rgba(246,234,214,0.18)' }} />
          </View>
        )}
      </View>
    </View>
  );
}
/** рисованные вещи стеллажа: соотношение сторон обрезанных картинок part-25-* */
const SHELF_ART: [string, string, number][] = [['25-book', 'книга', 392 / 640], ['25-game', 'игра', 426 / 640], ['25-film', 'фильм', 501 / 640]];
/** старая плоская вещь — запасной рисунок, если картинки нет */
function FlatItem({ kind, w, h }: { kind: string; w: number; h: number }) {
  if (kind === 'игра') {
    return (
      <View style={{ width: w, height: h, borderRadius: 3, backgroundColor: H.s3, overflow: 'hidden' }}>
        <View style={{ height: 20, backgroundColor: H.accent, alignItems: 'center', justifyContent: 'center' }}><Label size={8} color={C.night}>игра</Label></View>
      </View>
    );
  }
  if (kind === 'фильм') {
    return <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'flex-end' }}><View style={{ width: w, height: w, borderRadius: w / 2, backgroundColor: P.steel, borderWidth: 3, borderColor: P.black }} /></View>;
  }
  return (
    <View style={{ width: w, height: h, borderRadius: 3, backgroundColor: P.wood, overflow: 'hidden', alignItems: 'center', paddingTop: 10 }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 7, backgroundColor: P.woodDark }} />
      <Label size={8} color={P.brassLit}>книга</Label>
    </View>
  );
}
/** книга, коробка игры и коробка с плёнкой стоят на полке; hs — высоты */
function ShelfItems({ hs, gap, dim }: { hs: [number, number, number]; gap: number; dim?: number }) {
  return (
    <>
      {SHELF_ART.map(([k, kind, r], i) => {
        const h = hs[i], w = Math.round(h * r);
        return (
          <View key={k} style={{ marginLeft: i ? gap : 0, marginBottom: -2, transform: [{ rotate: i === 1 ? '-3deg' : '0deg' }] }}>
            <Pic k={k} w={w} h={h} dim={dim} fb={<FlatItem kind={kind} w={w} h={h} />} />
          </View>
        );
      })}
    </>
  );
}
/** деревянная полка с тенью от вещей */
function Plank({ w }: { w: number }) {
  return (
    <View style={{ width: w, alignSelf: 'center' }}>
      <Svg width={w} height={16}>
        <Defs>
          <LinearGradient id="c25plank" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8a5a2e" /><Stop offset="0.35" stopColor={P.wood} /><Stop offset="1" stopColor={P.woodDark} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={16} rx={2} fill="url(#c25plank)" />
        <Rect x={0} y={0} width={w} height={1.5} fill={P.brassLit} opacity={0.35} />
        <Path d={`M10 8 C ${w * 0.3} 6 ${w * 0.6} 10 ${w - 10} 7`} stroke={P.woodDark} strokeOpacity={0.5} strokeWidth={1} fill="none" />
      </Svg>
      <View style={{ height: 10, marginHorizontal: 8, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: 'rgba(0,0,0,0.28)' }} />
    </View>
  );
}
function Shelf({ a, mode, active }: ObjProps) {
  if (mode === 'empty') {
    return (
      <View style={{ width: 300, height: 270, justifyContent: 'flex-end' }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 6 }}>
          <ShelfItems hs={[104, 94, 72]} gap={6} dim={0.9} />
          <Ghost w={92} h={200} r={5} style={{ marginLeft: 10 }}>
            <Label size={9} color={DIM} style={{ position: 'absolute', top: 16, textAlign: 'center' }}>{'твоя\nистория'}</Label>
            <Chalk text="" mode="empty" size={30} ph="· · ·" center />
          </Ghost>
        </View>
        <Plank w={292} />
      </View>
    );
  }
  if (mode === 'done' || mode === 'show' || mode === 'hidden') {
    return (
      <View style={{ width: 300, height: 270, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ padding: 6, borderRadius: 8, backgroundColor: P.black, borderWidth: 1, borderColor: P.brassDark, boxShadow: shadow(12, 26, 0.45), transform: [{ rotate: '-2deg' }] }}>
          <Cover a={a} mode={mode} w={184} h={244} big />
        </View>
      </View>
    );
  }
  const mine = mode === 'live';
  return (
    <View style={{ width: 300, height: mine ? 164 : 232, justifyContent: 'flex-end' }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
        {mine ? <ShelfItems hs={[92, 84, 64]} gap={5} dim={0.8} /> : <ShelfItems hs={[108, 96, 76]} gap={6} />}
        <View style={{ marginLeft: mine ? 8 : 10 }}>
          {mine
            ? <Cover a={a} mode={mode} w={112} h={136} hot={active === 'kind' || active === 'name'} />
            : <Ghost w={80} h={186} r={4}><Label size={9} color={DIM}>твоя</Label></Ghost>}
        </View>
      </View>
      <Plank w={mine ? 296 : 292} />
    </View>
  );
}

/* ---------- 26 · Астролаб · печенье с предсказанием ---------- */
function Cookie({ w, ghost }: { w: number; ghost?: boolean }) {
  const body = 'M9 62 C7 28 32 8 60 8 C88 8 113 28 111 62 C111 77 98 83 90 75 C84 65 73 58 60 57 C47 58 36 65 30 75 C22 83 9 77 9 62Z';
  const size = { width: w, height: (w * 90) / 120, viewBox: '0 0 120 90' };
  if (ghost) return <Svg {...size}><Path d={body} fill="none" stroke="rgba(246,234,214,0.4)" strokeWidth={1.5} strokeDasharray="5 4" /></Svg>;
  return (
    <Svg {...size}>
      <Defs>
        <LinearGradient id="c26dough" x1="0.15" y1="0" x2="0.85" y2="1">
          <Stop offset="0" stopColor="#f2d190" /><Stop offset="0.55" stopColor={P.brass} /><Stop offset="1" stopColor="#9a682c" />
        </LinearGradient>
      </Defs>
      <Path d={body} fill="url(#c26dough)" />
      <Path d="M60 8 C88 8 113 28 111 62 C111 77 98 83 90 75 C84 65 73 58 60 57 C64 42 64 23 60 8Z" fill={P.brassDark} opacity={0.26} />
      <Path d="M60 57 C64 42 64 23 60 8" stroke={P.brassDark} strokeOpacity={0.6} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Path d="M30 75 C36 65 47 58 60 57 C73 58 84 65 90 75" stroke={P.brassDark} strokeOpacity={0.45} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Ellipse cx={33} cy={33} rx={15} ry={5.5} fill={P.paperLit} opacity={0.3} transform="rotate(-50 33 33)" />
    </Svg>
  );
}
function Fortune({ a, mode, w, size, tilt }: { a: ObjProps['a']; mode: Mode; w: number; size: number; tilt: number }) {
  const blank = mode === 'scene' || mode === 'empty';
  const who = blank ? '' : val(a, 'who');
  const pred = blank ? '' : val(a, 'pred');
  const t = pred ? 'через 1–3 года ты ' + pred : '';
  return (
    <Paper w={w} tilt={tilt} pad={0} style={{ flexDirection: 'row' }}>
      <View style={{ width: 4, backgroundColor: C.coral }} />
      <View style={{ flex: 1, paddingVertical: 11, paddingLeft: 12, paddingRight: 14, gap: 5 }}>
        <Label size={9}>{'предсказание · ' + (mode === 'empty' ? 'мне' : who || 'кому-то из близких')}</Label>
        <Ink text={t} mode={mode} size={fit(t, size, 15, 46)} ph="через 1–3 года ты…" />
      </View>
    </Paper>
  );
}
const COOKIE_W = 200;
function Astrolabe({ a, mode }: ObjProps) {
  if (mode === 'live') return <View style={{ width: 300, height: 150, alignItems: 'center', justifyContent: 'center' }}><Fortune a={a} mode={mode} w={286} size={22} tilt={-1.5} /></View>;
  const baked = isDone(a, mode);
  return (
    <View style={{ width: 300, height: 270 }}>
      {baked ? <Halo size={230} o={0.3} style={{ left: -23, top: -66 }} /> : null}
      {/* рисованное печенье (part-26-cookie, 640×342) разломано на две половинки, из него выпала бумажка */}
      <View style={{ position: 'absolute', left: 52, top: 4 }}>
        <Pic k="26-cookie" w={COOKIE_W} h={Math.round(COOKIE_W * 342 / 640)} dim={mode === 'empty' ? 0.75 : 1}
          fb={<View style={{ transform: [{ rotate: '-14deg' }] }}><Cookie w={124} ghost={mode === 'empty'} /></View>} />
      </View>
      <View style={{ position: 'absolute', left: 6, top: 104 }}><Fortune a={a} mode={mode} w={286} size={mode === 'scene' ? 24 : 26} tilt={-3} /></View>
    </View>
  );
}

/* ---------- 27 · Зрение · кадр в видоискателе ---------- */
const GHOSTS: [number, number][] = [[-7, -1], [6, 2], [-2, 4], [3, -4]];
function Corner({ at }: { at: 'tl' | 'tr' | 'bl' | 'br' }) {
  const t = at[0] === 't', l = at[1] === 'l';
  return <View style={{ position: 'absolute', [t ? 'top' : 'bottom']: 16, [l ? 'left' : 'right']: 16, width: 30, height: 24, borderColor: C.cream, opacity: 0.85, borderTopWidth: t ? 1.5 : 0, borderBottomWidth: t ? 0 : 1.5, borderLeftWidth: l ? 1.5 : 0, borderRightWidth: l ? 0 : 1.5 }} />;
}
function Finder({ a, mode, w, h }: { a: ObjProps['a']; mode: Mode; w: number; h: number }) {
  const blank = mode === 'scene' || mode === 'empty';
  const t = blank ? '' : val(a, 'see');
  const sharp = !!t && (mode === 'show' || (mode === 'live' && !!a._mg));
  const blur = !!t && mode === 'live' && !a._mg;
  const size = fit(t, 30, 17, 14);
  const sw = w - 18, sh = h - 18;
  return (
    <View style={{ width: w, height: h, borderRadius: 18, backgroundColor: P.black, borderWidth: 1, borderColor: HAIR, padding: 8, boxShadow: shadow() }}>
      <View style={{ flex: 1, borderRadius: 10, overflow: 'hidden', backgroundColor: H.bg }}>
        <Svg width={sw} height={sh} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Defs>
            <RadialGradient id="c27lens" cx="50%" cy="45%" r="70%">
              <Stop offset="0" stopColor={H.glow} /><Stop offset="1" stopColor={H.bg} />
            </RadialGradient>
          </Defs>
          <Rect width={sw} height={sh} fill="url(#c27lens)" />
          {!t || blur ? <Circle cx={sw / 2} cy={sh / 2} r={11} fill="none" stroke={C.cream} strokeOpacity={0.35} strokeWidth={1} /> : null}
        </Svg>
        <Corner at="tl" /><Corner at="tr" /><Corner at="bl" /><Corner at="br" />
        {blank ? null : (
          <View style={{ position: 'absolute', left: 26, top: 23, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.coral }} />
            <Label size={8} color={C.coral}>rec</Label>
          </View>
        )}
        {sharp ? <Label size={8} color={P.brassLit} style={{ position: 'absolute', right: 26, bottom: 22 }}>фокус 100%</Label> : null}
        <View style={{ position: 'absolute', left: 30, right: 30, top: 40, bottom: 40, alignItems: 'center', justifyContent: 'center' }}>
          {blur
            ? GHOSTS.map(([x, y], i) => (
              <Txt key={i} numberOfLines={4} style={{ position: 'absolute', left: 0, right: 0, fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.12), textAlign: 'center', color: C.cream, opacity: 0.17, transform: [{ translateX: x }, { translateY: y }] }}>{t}</Txt>
            ))
            : <Chalk text={t} mode={mode === 'done' ? 'show' : mode} size={size} lines={4} center />}
        </View>
      </View>
    </View>
  );
}
function FocusRing({ on }: { on: boolean }) {
  const w = 300;
  return (
    <View style={{ width: w, height: 36, borderRadius: 18, backgroundColor: P.black, borderWidth: 1, borderColor: HAIR, overflow: 'hidden', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: 44, right: 54, top: 9, bottom: 9, flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 34 }, (_, i) => <View key={i} style={{ width: 1.5, alignSelf: 'center', height: i % 4 === 0 ? 18 : 10, backgroundColor: C.cream, opacity: i % 4 === 0 ? 0.4 : 0.2 }} />)}
      </View>
      <Svg width={18} height={10} viewBox="0 0 24 12" style={{ position: 'absolute', left: 14 }}>
        <Path d="M4 6C4 2 9 2 12 6C15 10 20 10 20 6C20 2 15 2 12 6C9 10 4 10 4 6Z" fill="none" stroke={DIM} strokeWidth={1.6} />
      </Svg>
      <Label size={8} color={DIM} style={{ position: 'absolute', right: 12 }}>0.5 м</Label>
      <View style={{ position: 'absolute', left: on ? w / 2 - 2 : 84, top: 4, bottom: 4, width: 4, borderRadius: 2, backgroundColor: on ? C.coral : P.brass }} />
    </View>
  );
}
function Perfs({ top }: { top?: boolean }) {
  return (
    <View style={{ position: 'absolute', left: 8, right: 8, [top ? 'top' : 'bottom']: 6, flexDirection: 'row', justifyContent: 'space-between' }}>
      {Array.from({ length: 17 }, (_, i) => <View key={i} style={{ width: 9, height: 7, borderRadius: 1.5, backgroundColor: 'rgba(246,234,214,0.82)' }} />)}
    </View>
  );
}
function Vision({ a, mode }: ObjProps) {
  if (mode === 'live') {
    return (
      <View style={{ width: 300, height: 256, justifyContent: 'space-between' }}>
        <Finder a={a} mode={mode} w={300} h={206} />
        <FocusRing on={!!a._mg} />
      </View>
    );
  }
  if (mode === 'done') {
    const t = val(a, 'see');
    return (
      <View style={{ width: 300, height: 226, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 288, height: 200, backgroundColor: P.black, borderRadius: 4, paddingVertical: 20, paddingHorizontal: 12, boxShadow: shadow(), transform: [{ rotate: '-3deg' }] }}>
          <Perfs top /><Perfs />
          <View style={{ flex: 1, borderRadius: 3, backgroundColor: P.paper, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 12 }}>
            <Ink text={t} mode={mode} size={fit(t, 30, 16, 14)} lines={4} center />
            <Label size={8} style={{ position: 'absolute', right: 9, bottom: 6 }}>27 · кадр 01</Label>
          </View>
        </View>
      </View>
    );
  }
  return (
    <View style={{ width: 300, height: 226, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ transform: [{ rotate: mode === 'scene' ? '0deg' : '-2deg' }] }}><Finder a={a} mode={mode} w={296} h={206} /></View>
    </View>
  );
}

/* ---------- 28 · Mycelium AI · пульт границы ---------- */
/** дела на пульте в итоге и сторис: номер дела в списке шага → подпись, положение по умолчанию */
const ROWS: [number, string, boolean][] = [[0, 'разобрать почту', true], [5, 'решить, куда переехать', false], [10, 'утешить друга', false]];
function Switch({ ai, dim }: { ai: boolean; dim?: boolean }) {
  return (
    <View style={{ width: 48, height: 24, borderRadius: 12, backgroundColor: ai ? H.accent : C.coral, opacity: dim ? 0.45 : 1, justifyContent: 'center' }}>
      <Label size={9} color={C.night} style={{ position: 'absolute', [ai ? 'left' : 'right']: ai ? 8 : 10 }}>{ai ? 'AI' : 'Я'}</Label>
      <View style={{ position: 'absolute', [ai ? 'right' : 'left']: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: C.cream }} />
    </View>
  );
}
function Console({ a, mode }: ObjProps) {
  const blank = mode === 'scene' || mode === 'empty';
  const live = mode === 'live';
  const t = blank ? '' : val(a, 'never');
  const have = blank ? [] : a.have || [];
  const rows = live ? [] : mode === 'scene' ? ROWS.slice(0, 2) : ROWS;
  const pw = 274, ph = live ? 92 : 84;
  const dark = P.woodDark;
  return (
    <View style={{ width: 300, height: live ? 150 : mode === 'scene' ? 208 : 240, justifyContent: 'center' }}>
      <View style={{ backgroundColor: P.black, borderRadius: 14, borderWidth: 1, borderColor: H.s3, padding: 12, gap: 10, boxShadow: shadow(), transform: [{ rotate: live || mode === 'scene' ? '0deg' : '-2deg' }] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 2 }}>
          <Label size={10} color={H.accent}>mycelium</Label>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Label size={10} color={H.accent}>AI</Label>
            <Svg width={16} height={10} viewBox="0 0 16 10">
              <Path d="M1 3H14M11 0.8L14 3L11 5.2M15 7H2M5 4.8L2 7L5 9.2" fill="none" stroke={DIM} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Label size={10} color={C.coral}>Я</Label>
          </View>
        </View>
        <View style={{ width: pw, height: ph, borderRadius: 5, overflow: 'hidden', paddingVertical: 9, paddingHorizontal: 14, gap: 3 }}>
          <Svg width={pw} height={ph} style={{ position: 'absolute', left: 0, top: 0 }}>
            <Defs>
              <LinearGradient id="c28brass" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={P.brassLit} /><Stop offset="0.55" stopColor={P.brass} /><Stop offset="1" stopColor="#a8702e" />
              </LinearGradient>
            </Defs>
            <Rect width={pw} height={ph} fill="url(#c28brass)" />
            {[[7, 7], [pw - 7, 7], [7, ph - 7], [pw - 7, ph - 7]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2} fill={P.brassDark} opacity={0.7} />)}
          </Svg>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 4 }}>
            <Lock size={13} color={dark} />
            <Label size={9} color={dark}>никогда не отдам</Label>
          </View>
          <View style={{ flex: 1, justifyContent: 'center', marginLeft: 4 }}>
            {t
              ? <Ink text={t} mode={mode} size={fit(t, 27, 15, 16)} lines={2} color={dark} />
              : <Txt style={{ fontFamily: F.hand, fontSize: 24, lineHeight: 27, color: 'rgba(58,36,18,0.4)' }}>· · ·</Txt>}
          </View>
        </View>
        {rows.length ? (
          <View style={{ paddingHorizontal: 2 }}>
            {rows.map(([i, l, def], n) => (
              <View key={i} style={{ height: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: n ? 1 : 0, borderColor: HAIR }}>
                <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, lineHeight: 17, color: blank ? C.text2 : C.cream }}>{l}</Txt>
                <Switch ai={have[i] ? have[i] === 'y' : def} dim={blank} />
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export const TECH_OBJ: Record<string, ObjDef> = {
  '22': { w: 320, h: (m) => (m === 'live' ? 164 : m === 'scene' ? 258 : 220), Obj: Pulse },
  '23': { w: 300, h: (m) => (m === 'live' ? 304 : 268), Obj: Persona },
  '25': { w: 300, h: (m) => (m === 'live' ? 164 : m === 'scene' ? 232 : 270), Obj: Shelf },
  '26': { w: 300, h: (m) => (m === 'live' ? 150 : 270), Obj: Astrolabe },
  '27': { w: 300, h: (m) => (m === 'live' ? 256 : 226), Obj: Vision },
  '28': { w: 300, h: (m) => (m === 'live' ? 150 : m === 'scene' ? 208 : 240), Obj: Console },
};
