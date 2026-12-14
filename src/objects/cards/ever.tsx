/** Предметы дома EVER GREEN · карты 08–12, 14 */
import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { ART } from '../../assets';
import { C, F, HOUSE_THEME } from '../../theme';
import { Check } from '../../ui/icons';
import { Txt } from '../../ui/text';
import { Halo, Ink, Label, P, Paper, Pic, fit, isDone, shadow, val, type Mode, type ObjDef, type ObjProps } from '../parts';

const H = HOUSE_THEME.ever;
const abs = { position: 'absolute' } as const;
/** канцелярская кнопка */
const Pin = ({ color = C.coral, size = 16 }: { color?: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, boxShadow: shadow(3, 5, 0.4) }}>
    <View style={{ ...abs, left: size * 0.22, top: size * 0.18, width: size * 0.3, height: size * 0.3, borderRadius: size, backgroundColor: 'rgba(246,234,214,0.55)' }} />
  </View>
);

/* ---------- 08 · Сад · росток с табличкой ---------- */
const LEAF = 'M0 0C18-20 52-20 66 0C52 20 18 20 0 0Z';
function Leaf({ x, y, r, k }: { x: number; y: number; r: number; k: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
      <Path d={LEAF} fill="url(#c08leaf)" />
      <Path d="M5 0H58" stroke={C.leafDeep} strokeWidth={1.6} opacity={0.6} />
    </G>
  );
}
/** старая плоская лейка — запасной рисунок */
function CanSvg() {
  return (
    <Svg width={92} height={64} viewBox="0 0 92 64">
      <Defs>
        <LinearGradient id="c08can" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.45" stopColor={P.brassLit} /><Stop offset="1" stopColor={P.brass} />
        </LinearGradient>
      </Defs>
      <Path d="M30 30C10 28 10 54 30 52" fill="none" stroke={P.brass} strokeWidth={4.5} strokeLinecap="round" />
      <Path d="M36 24C38 8 60 8 62 24" fill="none" stroke={P.brass} strokeWidth={4} strokeLinecap="round" />
      <Path d="M64 50L82 21L88 25L71 56Z" fill={P.brass} />
      <Rect x={28} y={22} width={42} height={38} rx={6} fill="url(#c08can)" />
      <Rect x={28} y={30} width={42} height={3} fill={P.brassDark} opacity={0.45} />
      <Path d="M78 18L92 27L89 31L76 22Z" fill={P.brassLit} />
    </Svg>
  );
}
/** лейка: рисованная (носик влево — отражаем, чтобы лила вправо, на росток) */
function Can({ pour }: { pour: boolean }) {
  return (
    <View style={{ ...abs, left: -2, top: -14, width: 104, height: 95, transform: [{ scaleX: -1 }, { rotate: pour ? '-4deg' : '-24deg' }] }}>
      <Pic k="08-can" w={104} h={95} fb={<View style={{ transform: [{ scaleX: -1 }, { rotate: pour ? '26deg' : '0deg' }] }}><CanSvg /></View>} />
    </View>
  );
}
/** старый плоский горшок — запасной рисунок (в координатах 192×100, верх обода y=0) */
function PotSvg({ w }: { w: number }) {
  return (
    <Svg width={w} height={(w * 92) / 132} viewBox="30 170 132 92">
      <Defs>
        <LinearGradient id="c08pot" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#7d4424" /><Stop offset="0.35" stopColor="#c27543" /><Stop offset="0.7" stopColor="#94522b" /><Stop offset="1" stopColor="#5c3119" />
        </LinearGradient>
        <LinearGradient id="c08rim" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8f4f2a" /><Stop offset="0.35" stopColor="#d68850" /><Stop offset="0.7" stopColor="#a65e33" /><Stop offset="1" stopColor="#6b3a1d" />
        </LinearGradient>
      </Defs>
      <Path d="M38 188H154L143 250Q142 260 132 260H60Q50 260 49 250Z" fill="url(#c08pot)" />
      <Rect x={30} y={170} width={132} height={22} rx={6} fill="url(#c08rim)" />
      <Ellipse cx={96} cy={174} rx={57} ry={5.5} fill={P.woodDark} />
    </Svg>
  );
}
/** горшок 08-pot: 553×640, земля — центр по ширине, ~15% сверху */
const POT_AR = 553 / 640;
function Sprout({ a, mode }: ObjProps) {
  const t = val(a, 'serve');
  const grown = isDone(a, mode);
  const live = mode === 'live';
  const scene = mode === 'scene';
  // горшок: в сцене — крупно и по центру, иначе слева под табличкой
  const ph = scene ? 206 : grown ? 150 : 172;
  const pw = Math.round(ph * POT_AR);
  const pl = scene ? Math.round(150 - pw / 2) : 16;
  const pt = 262 - ph;
  const cx = pl + pw / 2, soil = pt + ph * 0.14;
  // стебель после полива: подрос (live), окреп (итог)
  const len = live ? 66 : 92;
  const top = soil - len;
  const k = live ? 0.62 : 0.76;
  return (
    <View style={{ width: 300, height: 270 }}>
      <Halo size={250} color={C.leaf} o={grown ? 0.3 : 0.18} style={{ left: cx - 125, top: grown ? 0 : 30 }} />
      <View style={{ ...abs, left: cx - pw * 0.42, bottom: 7, width: pw * 0.84, height: 6, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.3)', boxShadow: '0px 0px 14px 8px rgba(0,0,0,0.32)' }} />
      <Pic k="08-pot" w={pw} h={ph} style={{ ...abs, left: pl, top: pt }} fb={<View style={{ ...abs, left: pl, top: pt + ph - (pw * 92) / 132 }}><PotSvg w={pw} /></View>} />
      {grown ? (
        <Svg width={300} height={270} style={abs}>
          <Defs>
            <LinearGradient id="c08leaf" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={C.leafDeep} /><Stop offset="1" stopColor={C.leaf} /></LinearGradient>
            <LinearGradient id="c08stem" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={C.leafDeep} /><Stop offset="0.5" stopColor={C.leaf} /><Stop offset="1" stopColor={C.leafDeep} /></LinearGradient>
          </Defs>
          <Path d={`M${cx} ${soil + 4}C${cx + 1} ${top + len * 0.55} ${cx - 4} ${top + len * 0.3} ${cx + 1} ${top}`} fill="none" stroke="url(#c08stem)" strokeWidth={6} strokeLinecap="round" />
          <Leaf x={cx - 1} y={top + len * 0.48} r={-16} k={k * 0.8} />
          <Leaf x={cx - 1} y={top + len * 0.55} r={196} k={k * 0.72} />
          <Leaf x={cx + 1} y={top + 3} r={-34} k={k} />
          <Leaf x={cx + 1} y={top + 5} r={212} k={k * 0.9} />
          {live ? [[cx + 19, top + 4, 4.5], [cx + 15, top + 18, 4], [cx + 11, top + 31, 3.5]].map(([x, y, r], i) => (
            <Path key={i} d={`M${x} ${y - r * 1.9}C${x + r * 1.3} ${y - r * 0.4} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r * 1.3} ${y - r * 0.4} ${x} ${y - r * 1.9}Z`} fill="#9cc4f0" opacity={0.9} />
          )) : null}
        </Svg>
      ) : null}
      {live ? <Can pour={grown} /> : null}
      {!scene ? (
        <View style={{ ...abs, left: 130, bottom: 6, width: 166, alignItems: 'center', transform: [{ rotate: '3deg' }] }}>
          <Paper w={166} pad={12} style={{ alignItems: 'center', borderRadius: 5 }}>
            <Label style={{ textAlign: 'center' }}>Моё сокровище</Label>
            <Ink text={t} mode={mode} size={fit(t, 27, 17, 13)} lines={4} center ph="· · ·" style={{ marginTop: 4 }} />
          </Paper>
          <View style={{ width: 9, height: 30, backgroundColor: P.brass, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, marginTop: -1 }} />
        </View>
      ) : null}
    </View>
  );
}

/* ---------- 09 · Метафора · чек «это моё» ---------- */
const SAMPLE = ['свобода', 'ветер', 'дорога'];
const ZIG = (() => { let d = 'M0 0'; for (let i = 1; i <= 24; i++) d += `L${i * 9.5} ${i % 2 ? 9 : 0}`; return d + 'L228 0Z'; })();
function Receipt({ a, mode }: ObjProps) {
  const sample = mode === 'scene';
  const live = mode === 'live';
  const words = sample ? SAMPLE : ['w1', 'w2', 'w3'].map((k) => val(a, k));
  const total = sample ? 'Путь' : isDone(a, mode) ? val(a, 'word') : '';
  const im: Mode = sample ? 'done' : mode;
  const hit = live && !!a._mg;
  return (
    <View style={{ width: 264, height: live ? 272 : 218, alignItems: 'center' }}>
      {/* касса — позади чека: чек выходит из неё */}
      {live ? (
        <View pointerEvents="none" style={{ ...abs, left: 0, top: 0, width: 264, height: 272 }}>
          <Pic k="09-reg" w={250} h={217} style={{ ...abs, left: 7, top: 55 }} fb={<View style={{ ...abs, left: 0, top: 184, width: 264, height: 86, borderRadius: 12, backgroundColor: P.black, borderWidth: 1, borderColor: 'rgba(246,234,214,0.1)', boxShadow: shadow(), alignItems: 'center' }}>
            <View style={{ width: 236, height: 7, marginTop: 7, borderRadius: 4, backgroundColor: '#000' }} />
            <View style={{ marginTop: 16, width: 156, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: hit ? P.brassDark : C.coral, borderBottomWidth: hit ? 1 : 4, borderColor: hit ? '#4a2e10' : C.coralDeep, transform: [{ translateY: hit ? 3 : 0 }] }}>
              <Label size={13} color={hit ? P.brassLit : C.night}>Итого</Label>
            </View>
          </View>} />
          {ART.parts['09-reg'] ? (
            <View style={{ ...abs, left: 82, top: 226, width: 100, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: hit ? P.brassDark : C.coral, borderWidth: 1, borderColor: hit ? '#4a2e10' : P.brassLit, borderBottomWidth: hit ? 1 : 3, borderBottomColor: hit ? '#4a2e10' : C.coralDeep, boxShadow: shadow(3, 6, 0.4), transform: [{ translateY: hit ? 2 : 0 }] }}>
              <Label size={11} color={hit ? P.brassLit : C.night}>Итого</Label>
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={{ width: 228, marginTop: live ? 0 : 4, transform: [{ rotate: live ? '0deg' : '-3deg' }] }}>
        <Paper w={228} h={192} pad={0} style={{ paddingHorizontal: 18, paddingTop: 13, borderRadius: 2 }}>
          <Label size={11} style={{ textAlign: 'center' }}>Это моё</Label>
          <View style={{ height: 1, backgroundColor: P.rule, marginTop: 7 }} />
          {words.map((w, i) => (
            <View key={i} style={{ height: 33, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderColor: P.rule }}>
              <View style={{ flex: 1 }}><Ink text={w} mode={im} size={fit(w, 22, 14, 12)} lines={1} color={sample ? P.pencil : P.ink} ph="· · ·" /></View>
              <Check size={15} color={mode === 'empty' ? P.paperEdge : P.brown} />
            </View>
          ))}
          <View style={{ height: 50, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Label size={12}>Итого</Label>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              {total
                ? <Ink text={total} mode={im} size={fit(total, 33, 17, 7)} lines={1} color={C.coralDeep} />
                : <Ink text="?" mode="done" size={33} color={P.paperEdge} />}
            </View>
          </View>
        </Paper>
        {live ? null : <Svg width={228} height={9} viewBox="0 0 228 9"><Path d={ZIG} fill={P.paper} /></Svg>}
      </View>
    </View>
  );
}

/* ---------- 10 · Семинария · доска идей ---------- */
const clean = (w: string) => w.replace(/^[^0-9A-Za-zА-Яа-яЁё]+|[^0-9A-Za-zА-Яа-яЁё]+$/g, '');
const TILT = [-3, 2, -1, 3, -2, 1, 2, -3, 1, -1, 3, -2, -2, 1, 3, -1, 2, -3, 1, -2, 2, -1];
function BoardSvg({ slot, dim }: { slot: boolean; dim: boolean }) {
  return (
    <View style={{ width: 300, height: 204, borderRadius: 7, borderWidth: 8, borderColor: P.wood, backgroundColor: '#a67a4c', boxShadow: shadow(), flexDirection: 'row', flexWrap: 'wrap', paddingLeft: 10, paddingTop: 12, columnGap: 10, rowGap: 13 }}>
      {TILT.map((r, i) => (
        <View key={i} style={{ width: 36, height: 30, backgroundColor: i % 3 === 1 ? P.paperShade : P.paper, borderRadius: 1.5, opacity: dim ? 0.4 : 1, transform: [{ rotate: r + 'deg' }], alignItems: 'center', boxShadow: shadow(2, 3, 0.25) }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: -2, backgroundColor: i % 4 === 2 ? H.accent : P.brassDark }} />
          <View style={{ width: 22, height: 1.5, marginTop: 7, backgroundColor: P.inkSoft }} />
          <View style={{ width: 16, height: 1.5, marginTop: 5, backgroundColor: P.inkSoft, alignSelf: 'flex-start', marginLeft: 7 }} />
        </View>
      ))}
      {slot ? (
        <View style={{ width: 82, height: 30, borderRadius: 3, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.75)', alignItems: 'center', justifyContent: 'center' }}>
          <Label size={11} color={C.cream}>74</Label>
        </View>
      ) : null}
    </View>
  );
}
/** пробковая доска 10-board (640×474): рисованная, место для идеи 74 — пунктир поверх */
function Board({ slot, dim }: { slot: boolean; dim: boolean }) {
  if (!ART.parts['10-board']) return <BoardSvg slot={slot} dim={dim} />;
  return (
    <View style={{ width: 300, height: 204, alignItems: 'center' }}>
      <View style={{ width: 276, height: 204, boxShadow: shadow(), borderRadius: 6 }}>
        <Pic k="10-board" w={276} h={204} dim={dim ? 0.62 : 1} />
      </View>
      {slot ? (
        <View style={{ ...abs, left: 196, top: 144, width: 64, height: 36, borderRadius: 3, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.85)', backgroundColor: 'rgba(42,26,12,0.72)', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-2deg' }] }}>
          <Label size={11} color={C.cream}>74</Label>
        </View>
      ) : null}
    </View>
  );
}
function IdeaWords({ t, pickd, size, onPick }: { t: string; pickd: string; size: number; onPick?: (w: string) => void }) {
  let found = false;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 3, rowGap: 1 }}>
      {t.split(/\s+/).filter(Boolean).map((w, i) => {
        const c = clean(w);
        const on = !!c && !found && c === pickd;
        if (on) found = true;
        const box = { paddingHorizontal: 4, borderWidth: 1.5, borderRadius: 999, borderColor: on ? C.coral : 'transparent' };
        const word = <Txt style={{ fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.16), color: P.ink }}>{w}</Txt>;
        return onPick && c
          ? <Pressable key={i} testID="pick" accessibilityRole="button" onPress={() => onPick(c)} style={box}>{word}</Pressable>
          : <View key={i} style={box}>{word}</View>;
      })}
    </View>
  );
}
function IdeaBoard({ a, mode, onPick }: ObjProps) {
  const t = val(a, 'idea');
  if (mode === 'scene') return <View style={{ width: 300, height: 208 }}><Board slot dim={false} /></View>;
  const pinned = isDone(a, mode);
  const plain = mode === 'hidden' || mode === 'empty';
  return (
    <View style={{ width: 300, height: 262 }}>
      <Board slot={false} dim={pinned} />
      <View style={{ ...abs, left: 24, bottom: pinned ? 4 : 0, width: 252, alignItems: 'center', transform: [{ rotate: pinned ? '-2deg' : '-5deg' }] }}>
        <Paper w={252} pad={14} style={{ paddingTop: 16, paddingHorizontal: 9, boxShadow: pinned ? shadow() : shadow(18, 30, 0.5) }}>
          <Label size={11} color={C.coralDeep} style={{ marginLeft: 5 }}>{mode === 'empty' ? 'Идея 75' : 'Идея 74'}</Label>
          <Label size={8} color={P.pencil} style={{ marginTop: 3, marginLeft: 5 }}>Если бы не деньги, я бы создал(а) —</Label>
          {plain
            ? <Ink text={t} mode={mode} size={fit(t, 25, 17, 20)} ph="· · ·" style={{ marginTop: 4, marginLeft: 5 }} />
            : <IdeaWords t={t} pickd={val(a, 'spark')} size={fit(t, 25, 17, 20)} onPick={onPick} />}
        </Paper>
        {pinned ? <View style={{ ...abs, top: -7 }}><Pin /></View> : null}
      </View>
    </View>
  );
}

/* ---------- 11 · Слух · колокольчик у двери ---------- */
const BELL = 'M0 0C-4 0-6 3-6 6C-20 10-24 30-26 50C-27 58-32 62-34 66H34C32 62 27 58 26 50C24 30 20 10 6 6C6 3 4 0 0 0Z';
const arc = (r: number) => { const x = r * 0.82, y = r * 0.57; return `M${x} ${-y}A${r} ${r} 0 0 1 ${x} ${y}`; };
/** старая плоская дверь — запасной вариант, если нет рисунка */
function DoorBellSvg({ a, mode }: ObjProps) {
  const t = val(a, 'sound');
  const rung = isDone(a, mode);
  const tag = mode !== 'scene';
  const px = 192, py = 52;
  const cx = rung ? px + 18 : px, cy = rung ? py + 72 : py + 74;
  const lit = P.brassLit;
  return (
    <View style={{ width: 300, height: 270 }}>
      {rung ? <Halo size={210} o={0.34} style={{ left: 96, top: -20 }} /> : null}
      {/* дверь */}
      <View style={{ ...abs, left: 8, top: 12, width: 126, height: 240, backgroundColor: P.wood, borderTopLeftRadius: 63, borderTopRightRadius: 63, paddingTop: 7, paddingHorizontal: 7, boxShadow: shadow() }}>
        <View style={{ flex: 1, backgroundColor: H.accent, borderTopLeftRadius: 56, borderTopRightRadius: 56, alignItems: 'center', paddingTop: 15 }}>
          <View style={{ width: 76, height: 80, borderTopLeftRadius: 38, borderTopRightRadius: 38, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: lit, overflow: 'hidden', boxShadow: rung ? '0px 0px 18px rgba(230,189,120,0.55)' : undefined }}>
            <View style={{ ...abs, left: 36, top: 0, width: 4, height: 80, backgroundColor: H.accent }} />
            <View style={{ ...abs, left: 0, top: 44, width: 76, height: 4, backgroundColor: H.accent }} />
          </View>
          <View style={{ width: 76, height: 46, marginTop: 14, borderRadius: 4, borderWidth: 2, borderColor: 'rgba(3,20,7,0.38)' }} />
          <View style={{ width: 76, height: 46, marginTop: 10, borderRadius: 4, borderWidth: 2, borderColor: 'rgba(3,20,7,0.38)' }} />
          <View style={{ ...abs, right: 8, top: 128, width: 9, height: 9, borderRadius: 5, backgroundColor: P.brassLit }} />
        </View>
      </View>
      <View style={{ ...abs, left: 0, top: 252, width: 142, height: 8, borderRadius: 2, backgroundColor: P.woodDark }} />
      {/* кронштейн, колокольчик, звук */}
      <Svg width={300} height={270} style={abs}>
        <Defs>
          <LinearGradient id="c11bell" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={P.brassDark} /><Stop offset="0.36" stopColor={P.brassLit} /><Stop offset="0.7" stopColor={P.brass} /><Stop offset="1" stopColor="#8a5a22" />
          </LinearGradient>
        </Defs>
        <Path d={`M128 ${py - 8}H${px + 6}C${px + 20} ${py - 8} ${px + 22} ${py - 22} ${px + 10} ${py - 22}`} fill="none" stroke={P.brassDark} strokeWidth={5} strokeLinecap="round" />
        <Path d={`M130 ${py + 22}C152 ${py + 18} 168 ${py + 8} 174 ${py - 6}`} fill="none" stroke={P.brassDark} strokeWidth={3} strokeLinecap="round" />
        {tag ? <Path d={`M${cx} ${cy + 4}L214 163`} stroke="rgba(246,234,214,0.6)" strokeWidth={1.5} /> : null}
        <G transform={`translate(${px} ${py}) rotate(${rung ? -14 : 0})`}>
          <Path d="M0 -8V2" stroke={P.brassDark} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={0} cy={74} r={6} fill={P.brassDark} />
          <Path d={BELL} fill="url(#c11bell)" />
          <Rect x={-36} y={63} width={72} height={7} rx={3.5} fill={P.brassLit} />
        </G>
        {rung ? (
          <G transform={`translate(${px + 12} ${py + 40}) rotate(-14)`}>
            {[50, 62, 74].map((r, i) => <Path key={r} d={arc(r)} fill="none" stroke={C.coral} strokeWidth={3} strokeLinecap="round" opacity={[0.95, 0.6, 0.32][i]} />)}
          </G>
        ) : null}
      </Svg>
      {tag ? (
        <View style={{ ...abs, left: 130, top: 152, transform: [{ rotate: rung ? '2deg' : '-2deg' }] }}>
          <Paper w={168} pad={12} style={{ paddingTop: 19, borderRadius: 5 }}>
            <View style={{ ...abs, left: 80, top: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: H.bg }} />
            <Label size={9}>Мой дом звучит как</Label>
            <Ink text={t} mode={mode} size={fit(t, 28, 17, 18)} lines={4} ph="· · ·" style={{ marginTop: 4 }} />
          </Paper>
        </View>
      ) : null}
    </View>
  );
}

/** дверь 11-door (468×640): колокольчик справа вверху (~88%, 20%) */
function DoorBell(p: ObjProps) {
  const { a, mode } = p;
  if (!ART.parts['11-door']) return <DoorBellSvg {...p} />;
  const t = val(a, 'sound');
  const rung = isDone(a, mode);
  const tag = mode !== 'scene';
  const dh = 254, dw = Math.round((dh * 468) / 640), dl = 4, dt = 6;
  const bx = dl + dw * 0.885, by = dt + dh * 0.215;
  return (
    <View style={{ width: 300, height: 270 }}>
      <Halo size={rung ? 200 : 150} o={rung ? 0.4 : 0.18} style={{ left: bx - (rung ? 100 : 75), top: by - (rung ? 100 : 75) }} />
      <View style={{ ...abs, left: dl - 4, top: dt + dh - 8, width: dw + 8, height: 12, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.35)' }} />
      <Pic k="11-door" w={dw} h={dh} style={{ ...abs, left: dl, top: dt }} />
      <Svg width={300} height={270} style={abs} pointerEvents="none">
        {tag ? <Path d={`M${bx} ${by + 12}Q${bx + 30} ${by + 70} 214 142`} fill="none" stroke="rgba(246,234,214,0.6)" strokeWidth={1.5} /> : null}
        {rung ? (
          <G transform={`translate(${bx + 6} ${by}) rotate(-10)`}>
            {[24, 36, 48].map((r, i) => <Path key={r} d={arc(r)} fill="none" stroke={C.coral} strokeWidth={3} strokeLinecap="round" opacity={[0.95, 0.6, 0.32][i]} />)}
          </G>
        ) : null}
      </Svg>
      {tag ? (
        <View style={{ ...abs, left: 130, top: 132, transform: [{ rotate: rung ? '2deg' : '-2deg' }] }}>
          <Paper w={168} pad={12} style={{ paddingTop: 19, borderRadius: 5 }}>
            <View style={{ ...abs, left: 80, top: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: H.bg }} />
            <Label size={9}>Мой дом звучит как</Label>
            <Ink text={t} mode={mode} size={fit(t, 28, 17, 18)} lines={4} ph="· · ·" style={{ marginTop: 4 }} />
          </Paper>
        </View>
      ) : null}
    </View>
  );
}

/* ---------- 12 · Лаба · колба с вопросом ---------- */
const FLASK = 'M132 46V104L36 240Q26 262 50 262H250Q274 262 264 240L168 104V46';
/** старая плоская колба — запасной вариант, если нет рисунка */
function FlaskSvg({ a, mode }: ObjProps) {
  const t = val(a, 'topic');
  const react = isDone(a, mode);
  const filled = react || (mode === 'live' && !!t);
  const lv = react ? 124 : 140;
  const xl = 132 - (lv - 104) * 0.706 + 3;
  const xr = 300 - xl;
  const liq = `M${xl} ${lv}H${xr}L261 240Q268 259 250 259H50Q32 259 39 240Z`;
  return (
    <View style={{ width: 300, height: 270 }}>
      <Halo size={280} o={react ? 0.5 : 0.2} style={{ left: 10, top: 10 }} />
      <Svg width={300} height={270} style={abs}>
        <Defs>
          <LinearGradient id="c12calm" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.leaf} /><Stop offset="1" stopColor={H.accent} /></LinearGradient>
          <LinearGradient id="c12hot" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.peach} /><Stop offset="0.45" stopColor={C.coral} /><Stop offset="1" stopColor={C.coralDeep} /></LinearGradient>
        </Defs>
        <G transform={mode === 'live' ? 'translate(18 31) scale(0.88)' : undefined}>
        <Path d={FLASK + 'Z'} fill="rgba(246,234,214,0.07)" />
        {filled ? (
          <>
            <Path d={liq} fill={react ? 'url(#c12hot)' : 'url(#c12calm)'} opacity={0.94} />
            <Ellipse cx={150} cy={lv} rx={(xr - xl) / 2} ry={4} fill={react ? '#ffd9bf' : '#8fd29a'} opacity={0.75} />
          </>
        ) : null}
        {react ? [[138, 112, 5], [160, 98, 4], [148, 80, 5.5], [156, 62, 3.5], [143, 54, 2.5], [122, 138, 3], [181, 140, 3.5]].map(([x, y, r], i) => (
          <Circle key={i} cx={x} cy={y} r={r} fill="none" stroke={y < 124 ? C.peach : C.cream} strokeWidth={1.6} opacity={0.9} />
        )) : null}
        <Path d={FLASK} fill="none" stroke="rgba(246,234,214,0.62)" strokeWidth={2.5} strokeLinejoin="round" />
        <Rect x={125} y={38} width={50} height={9} rx={4.5} fill="none" stroke="rgba(246,234,214,0.78)" strokeWidth={2.5} />
        <Path d="M119 128L58 216" stroke="rgba(246,234,214,0.3)" strokeWidth={4} strokeLinecap="round" />
        </G>
        {mode === 'live' ? (
          <G transform="translate(153 49) rotate(58) scale(1.2)">
            <Rect x={-4} y={-58} width={8} height={40} rx={3} fill="rgba(246,234,214,0.16)" stroke="rgba(246,234,214,0.7)" strokeWidth={1.6} />
            <Path d="M-3 -18L0 -4L3 -18Z" fill="rgba(246,234,214,0.7)" />
            <Rect x={-7} y={-78} width={14} height={22} rx={7} fill={C.coral} />
            {react ? null : <Rect x={-2.5} y={-40} width={5} height={20} rx={2} fill={C.coral} opacity={0.85} />}
          </G>
        ) : null}
        {mode === 'live' && !react ? <Path d="M151 50C155.500 56 156 59 151 62C146 59 146.500 56 151 50Z" fill={C.coral} /> : null}
      </Svg>
      <View style={{ ...abs, left: 68, bottom: 20, width: 164 }}>
        <Paper w={164} pad={11} style={{ alignItems: 'center', borderRadius: 4, borderWidth: 1, borderColor: P.paperEdge }}>
          <Label style={{ textAlign: 'center' }}>{mode === 'empty' ? 'Твой вопрос' : 'Мой вопрос'}</Label>
          {mode === 'scene'
            ? <Ink text="?" mode="done" size={30} color={P.brown} center />
            : <Ink text={t} mode={mode} size={fit(t, 27, 17, 24)} lines={5} center ph="· · ·" style={{ marginTop: 3 }} />}
        </Paper>
      </View>
    </View>
  );
}

/** колба на латунной подставке: 12-flask (с жидкостью) / 12-empty, 329×640; горлышко ~67% по ширине, ~4% сверху */
function Flask(p: ObjProps) {
  const { a, mode } = p;
  if (!ART.parts['12-flask']) return <FlaskSvg {...p} />;
  const t = val(a, 'topic');
  const react = isDone(a, mode);
  const live = mode === 'live';
  const filled = react || (live && !!t);
  const fh = live ? 214 : 250, fw = Math.round((fh * 329) / 640);
  const fl = Math.round(150 - fw * 0.55), ft = live ? 52 : 4;
  const nx = fl + fw * 0.67, ny = ft + fh * 0.03;
  const bx = fl + fw * 0.62, byc = ft + fh * 0.33;
  return (
    <View style={{ width: 300, height: 270 }}>
      <Halo size={react ? 300 : 230} color={react ? '#ffb48a' : '#ffb450'} o={react ? 0.5 : 0.16} style={{ left: bx - (react ? 150 : 115), top: byc - (react ? 150 : 115) }} />
      <View style={{ ...abs, left: fl - 6, top: ft + fh - 8, width: fw + 12, height: 12, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.35)' }} />
      <Pic k={filled ? '12-flask' : '12-empty'} w={fw} h={fh} style={{ ...abs, left: fl, top: ft }} />
      {live ? (
        <Svg width={300} height={270} style={abs} pointerEvents="none">
          <G transform={`translate(${nx} ${ny - 6}) rotate(58) scale(1.2)`}>
            <Rect x={-4} y={-58} width={8} height={40} rx={3} fill="rgba(246,234,214,0.16)" stroke="rgba(246,234,214,0.7)" strokeWidth={1.6} />
            <Path d="M-3 -18L0 -4L3 -18Z" fill="rgba(246,234,214,0.7)" />
            <Rect x={-7} y={-78} width={14} height={22} rx={7} fill={C.coral} />
            {react ? null : <Rect x={-2.5} y={-40} width={5} height={20} rx={2} fill={C.coral} opacity={0.85} />}
          </G>
          {react ? null : <Path d={`M${nx} ${ny - 2}C${nx + 4.5} ${ny + 4} ${nx + 5} ${ny + 7} ${nx} ${ny + 10}C${nx - 5} ${ny + 7} ${nx - 4.5} ${ny + 4} ${nx} ${ny - 2}Z`} fill={C.coral} />}
        </Svg>
      ) : null}
      <View style={{ ...abs, left: 68, bottom: 8, width: 164 }}>
        <Paper w={164} pad={11} style={{ alignItems: 'center', borderRadius: 4, borderWidth: 1, borderColor: P.paperEdge }}>
          <Label style={{ textAlign: 'center' }}>{mode === 'empty' ? 'Твой вопрос' : 'Мой вопрос'}</Label>
          {mode === 'scene'
            ? <Ink text="?" mode="done" size={30} color={P.brown} center />
            : <Ink text={t} mode={mode} size={fit(t, 27, 17, 24)} lines={5} center ph="· · ·" style={{ marginTop: 3 }} />}
        </Paper>
      </View>
    </View>
  );
}

/* ---------- 14 · Mycelium University · студенческий ---------- */
const COLS = [22, 54, 86, 158, 190, 222];
function PorticoSvg({ open, k = 1 }: { open: boolean; k?: number }) {
  return (
    <View style={{ width: 260, height: 170, transformOrigin: 'center top', transform: [{ scale: k }] }}>
      {open ? <Halo size={170} o={0.5} style={{ left: 45, top: 36 }} /> : null}
      <Svg width={260} height={170} viewBox="0 0 260 170">
        <Defs>
          <LinearGradient id="c14col" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={P.paperLit} /><Stop offset="0.6" stopColor={P.paper} /><Stop offset="1" stopColor={P.paperEdge} /></LinearGradient>
          <LinearGradient id="c14gate" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff3cf" /><Stop offset="1" stopColor={P.brassLit} /></LinearGradient>
        </Defs>
        <Rect x={18} y={78} width={224} height={74} fill={H.s3} />
        <Path d="M8 62L130 8L252 62Z" fill={P.paperShade} />
        <Path d="M34 56L130 15L226 56Z" fill="none" stroke={P.paperEdge} strokeWidth={2} />
        <Circle cx={130} cy={42} r={7.5} fill={H.accent} />
        <Rect x={10} y={60} width={240} height={18} fill={P.paper} />
        <Rect x={10} y={76} width={240} height={2.5} fill={P.paperEdge} />
        {COLS.map((x) => (
          <G key={x}>
            <Rect x={x} y={84} width={16} height={64} fill="url(#c14col)" />
            <Rect x={x - 2} y={79} width={20} height={6} rx={1} fill={P.paperLit} />
            <Rect x={x - 2} y={147} width={20} height={5} rx={1} fill={P.paperShade} />
          </G>
        ))}
        <Path d="M110 152V106A20 20 0 0 1 150 106V152Z" fill={open ? 'url(#c14gate)' : H.bg} />
        {open
          ? <><Path d="M110 152V108L103 112V152Z" fill={P.brassDark} /><Path d="M150 152V108L157 112V152Z" fill={P.brassDark} /></>
          : [116, 123, 130, 137, 144].map((x) => <Path key={x} d={`M${x} 152V${x === 130 ? 87 : x === 123 || x === 137 ? 89 : 95}`} stroke={P.brass} strokeWidth={2.2} strokeLinecap="round" />)}
        <Path d="M110 152V106A20 20 0 0 1 150 106V152" fill="none" stroke={P.brass} strokeWidth={3} />
        <Rect x={6} y={152} width={248} height={8} fill={P.paperShade} />
        <Rect x={0} y={160} width={260} height={9} rx={1} fill={P.paperEdge} />
      </Svg>
      <View style={{ ...abs, left: 10, top: 62, width: 240, alignItems: 'center' }}><Label size={7.5} color={P.wood}>Mycelium University</Label></View>
    </View>
  );
}
/** портал 14-gate (497×640): проём ~30–72% по ширине, ~42–97% по высоте; закрыт — латунная решётка в проёме */
function Portico({ open, k = 1 }: { open: boolean; k?: number }) {
  if (!ART.parts['14-gate']) return <PorticoSvg open={open} k={k} />;
  const gh = 176, gw = Math.round((gh * 497) / 640), gl = Math.round(130 - gw / 2);
  const x0 = gl + gw * 0.31, x1 = gl + gw * 0.71, y0 = gh * 0.43, y1 = gh * 0.96;
  const bars = Array.from({ length: 6 }, (_, i) => x0 + 5 + (i * (x1 - x0 - 10)) / 5);
  return (
    <View style={{ width: 260, height: 170, transformOrigin: 'center top', transform: [{ scale: k }] }}>
      <Halo size={open ? 230 : 170} o={open ? 0.55 : 0.18} style={{ left: 130 - (open ? 115 : 85), top: open ? 0 : 30 }} />
      <Pic k="14-gate" w={gw} h={gh} style={{ ...abs, left: gl, top: -4 }} />
      {open ? null : (
        <Svg width={260} height={170} style={abs} pointerEvents="none">
          <Rect x={x0} y={y0 - 4} width={x1 - x0} height={y1 - y0} fill="#0d1a12" opacity={0.55} />
          {bars.map((x) => <Path key={x} d={`M${x} ${y1 - 4}V${y0}`} stroke={P.brass} strokeWidth={2.4} strokeLinecap="round" />)}
          <Path d={`M${x0 + 1} ${y0 + 2}H${x1 - 1}M${x0 + 1} ${(y0 + y1) / 2}H${x1 - 1}`} stroke={P.brassDark} strokeWidth={3} strokeLinecap="round" />
          {bars.map((x) => <Circle key={'t' + x} cx={x} cy={y0 - 1} r={2.4} fill={P.brassLit} />)}
        </Svg>
      )}
    </View>
  );
}
function StudentCard({ a, mode }: ObjProps) {
  const t = val(a, 'learn');
  if (mode === 'scene') return <View style={{ width: 300, height: 176, alignItems: 'center', justifyContent: 'center' }}><Portico open={false} /></View>;
  const open = isDone(a, mode);
  if (mode === 'live' && !open) return <View style={{ width: 300, height: 270, alignItems: 'center', justifyContent: 'center' }}><Portico open={false} /></View>;
  const sm = mode === 'done';
  return (
    <View style={{ width: 300, height: sm ? 214 : 270, alignItems: 'center' }}>
      <Portico open={open} k={sm ? 0.76 : 1} />
      <View style={{ ...abs, left: 20, bottom: 6, width: 260, transform: [{ rotate: '-3deg' }] }}>
        <Paper w={260} pad={0} style={{ borderRadius: 9 }}>
          <View style={{ height: 25, backgroundColor: H.accent, justifyContent: 'center', paddingHorizontal: 14 }}>
            <Label size={8.5} color={C.cream}>Mycelium University</Label>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, minHeight: 80 }}>
            <View style={{ flex: 1 }}>
              <Label size={9}>Студент · факультет</Label>
              <Ink text={t} mode={mode} size={fit(t, 27, 17, 15)} lines={4} ph="· · ·" style={{ marginTop: 3 }} />
            </View>
            <View style={{ width: 46, height: 56, borderRadius: 4, backgroundColor: P.paperShade, borderWidth: 1, borderColor: P.paperEdge, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <View style={{ width: 17, height: 17, borderRadius: 9, backgroundColor: P.paperEdge, marginBottom: 3 }} />
              <View style={{ width: 34, height: 20, borderTopLeftRadius: 17, borderTopRightRadius: 17, backgroundColor: P.paperEdge }} />
            </View>
          </View>
        </Paper>
      </View>
    </View>
  );
}

export const EVER_OBJ: Record<string, ObjDef> = {
  '08': { w: 300, h: 270, Obj: Sprout },
  '09': { w: 264, h: (m) => (m === 'live' ? 272 : 218), Obj: Receipt },
  '10': { w: 300, h: (m) => (m === 'scene' ? 208 : 262), Obj: IdeaBoard },
  '11': { w: 300, h: 270, Obj: DoorBell },
  '12': { w: 300, h: 270, Obj: Flask },
  '14': { w: 300, h: (m) => (m === 'scene' ? 176 : m === 'done' ? 214 : 270), Obj: StudentCard },
};
