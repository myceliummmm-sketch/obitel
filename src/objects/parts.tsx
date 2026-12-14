/**
 * Детали предметов карт. Предмет — вещь из обычной жизни, в которую игрок вписывает ответ.
 * «Ночной сад v2»: кремовая бумага и чернила «от руки» на тёмном свечении дома,
 * тёплая латунь и дерево, одна коралловая отметка. Без эмодзи и без системных иконок.
 *
 * Режимы предмета:
 *  scene  — сцена: предмет ждёт, пустой
 *  live   — идёт ход: ответ появляется на предмете, active — поле, которое сейчас пишут
 *  done   — итог карты: предмет после последнего жеста
 *  show   — сторис «моё»: ответ читается крупно и дословно (часто то же, что done)
 *  hidden — сторис-«цимус»: слова скрыты
 *  empty  — сторис «твоя очередь»: пустой предмет-вызов
 */
import React from 'react';
import { Image, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { ART } from '../assets';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F } from '../theme';
import type { Answers } from '../content/types';
import { Txt } from '../ui/text';

export type Mode = 'scene' | 'live' | 'done' | 'show' | 'hidden' | 'empty';
export type ObjProps = {
  a: Answers; mode: Mode;
  /** ключ ответа, который игрок пишет сейчас */
  active?: string;
  /** тап по слову (шаг pick) */
  onPick?: (w: string) => void;
};
/** Запись реестра: естественный размер предмета и сам предмет */
export type ObjDef = { w: number; h: number | ((m: Mode) => number); Obj: React.ComponentType<ObjProps> };

/** Палитра вещей: бумага, чернила, дерево, латунь */
export const P = {
  paper: '#f4e7cf', paperLit: '#fbf3e2', paperShade: '#e3d0ad', paperEdge: '#c9b48c',
  ink: '#27397a', inkSoft: 'rgba(39,57,122,0.22)', pencil: '#6b6257',
  brown: '#9a6a3a', rule: 'rgba(154,106,58,0.26)',
  wood: '#5a3a1e', woodDark: '#3a2412', brass: '#c8964a', brassLit: '#e6bd78', brassDark: '#7a4e1e',
  black: '#141210', steel: '#8b96a3',
};
export const shadow = (y = 10, blur = 22, o = 0.35) => `0px ${y}px ${blur}px rgba(0,0,0,${o})`;

export const val = (a: Answers, k: string) => String(a[k] ?? '').trim();
/** скрывать ли слова */
export const isHidden = (m: Mode) => m === 'hidden';
/** предмет в финальном состоянии (итог и сторис «моё»/«цимус») */
export const isDone = (a: Answers, m: Mode) => m === 'done' || m === 'show' || m === 'hidden' || (m === 'live' && !!a._mg);

/** Размер почерка под длину текста: длинный ответ пишется мельче */
export function fit(text: string, base: number, min = 14, room = 16): number {
  const n = text.length;
  if (n <= room) return base;
  return Math.max(min, Math.round(base * Math.sqrt(room / n)));
}

type InkP = {
  text: string; mode: Mode; size?: number; color?: string;
  /** что показать, если ответа ещё нет */
  ph?: string; lines?: number; center?: boolean; style?: StyleProp<TextStyle>;
};
/** Слова игрока чернилами на бумаге. В «цимусе» — размытые штрихи той же длины. */
export function Ink({ text, mode, size = 22, color = P.ink, ph = '', lines, center, style }: InkP) {
  const base: TextStyle = { fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.12), textAlign: center ? 'center' : 'left' };
  if (mode === 'empty' || !text) return ph ? <Txt style={[base, { color: P.paperEdge }, style]}>{ph}</Txt> : null;
  if (mode === 'hidden') return <Smudge text={text} size={size} color={color} center={center} />;
  return <Txt numberOfLines={lines} style={[base, { color }, style]}>{text}</Txt>;
}
/** Слова игрока на тёмном предмете (мел, гравировка, свет) */
export function Chalk({ text, mode, size = 22, color = C.cream, ph = '', lines, center, style }: InkP) {
  const base: TextStyle = { fontFamily: F.hand, fontSize: size, lineHeight: Math.round(size * 1.12), textAlign: center ? 'center' : 'left' };
  if (mode === 'empty' || !text) return ph ? <Txt style={[base, { color: 'rgba(246,234,214,0.32)' }, style]}>{ph}</Txt> : null;
  if (mode === 'hidden') return <Smudge text={text} size={size} color={color} center={center} />;
  return <Txt numberOfLines={lines} style={[base, { color }, style]}>{text}</Txt>;
}
/** Скрытые слова: штрихи вместо букв */
function Smudge({ text, size, color, center }: { text: string; size: number; color: string; center?: boolean }) {
  const words = text.split(/\s+/).filter(Boolean).slice(0, 8);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: size * 0.3, justifyContent: center ? 'center' : 'flex-start', paddingVertical: size * 0.2 }}>
      {words.map((w, i) => (
        <View key={i} style={{ height: size * 0.5, width: Math.max(14, Math.min(120, w.length * size * 0.44)), borderRadius: size * 0.25, backgroundColor: color, opacity: 0.2 }} />
      ))}
    </View>
  );
}

/** Мелкая подпись на бумаге: «ОРАКУЛ, ХОЧУ —» */
export const Label = ({ children, color = P.brown, size = 10, style }: { children: React.ReactNode; color?: string; size?: number; style?: StyleProp<TextStyle> }) => (
  <Txt style={[{ fontFamily: F.sansBold, fontSize: size, lineHeight: size + 4, letterSpacing: size * 0.18, color, textTransform: 'uppercase' }, style]}>{children}</Txt>
);

/** Лист кремовой бумаги. lines — линовка, fold — загнутый уголок, tilt — наклон в градусах */
export function Paper({ w, h, minH, tilt = 0, lines, fold, pad = 14, color = P.paper, children, style }: {
  w?: number | `${number}%`; h?: number; minH?: number; tilt?: number; lines?: boolean; fold?: boolean; pad?: number; color?: string;
  children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ width: w, height: h, minHeight: minH, backgroundColor: color, padding: pad, borderRadius: 3, boxShadow: shadow(), transform: [{ rotate: tilt + 'deg' }], overflow: 'hidden' }, style]}>
      {lines ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: 34 + i * 26, height: 1, backgroundColor: P.rule }} />)}
        </View>
      ) : null}
      {children}
      {fold ? <View pointerEvents="none" style={{ position: 'absolute', right: 0, top: 0, width: 0, height: 0, borderLeftWidth: 20, borderBottomWidth: 20, borderLeftColor: 'transparent', borderBottomColor: P.paperEdge }} /> : null}
    </View>
  );
}

/** Кусочек малярного скотча */
export const Tape = ({ w = 56, tilt = -4, style }: { w?: number; tilt?: number; style?: StyleProp<ViewStyle> }) => (
  <View pointerEvents="none" style={[{ position: 'absolute', width: w, height: 18, backgroundColor: 'rgba(233,205,150,0.72)', transform: [{ rotate: tilt + 'deg' }] }, style]} />
);

/** Печать-плашка: «ЖЕЛАНИЕ ПРИНЯТО» */
export const SealTag = ({ text, tilt = -6, style }: { text: string; tilt?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, backgroundColor: C.peach, transform: [{ rotate: tilt + 'deg' }], boxShadow: shadow(6, 14, 0.3) }, style]}>
    <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 2, color: C.night, textTransform: 'uppercase' }}>{text}</Txt>
  </View>
);

/** Тёплое свечение за предметом (огонь, лампа) */
export function Halo({ size, color = '#ffb450', o = 0.45, style }: { size: number; color?: string; o?: number; style?: StyleProp<ViewStyle> }) {
  const id = 'h' + color.replace('#', '') + Math.round(o * 100);
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={o} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Пунктирный контур пустого предмета (сторис «твоя очередь») */
export const Ghost = ({ w, h, r = 6, children, style }: { w: number; h: number; r?: number; children?: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ width: w, height: h, borderRadius: r, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.35)', alignItems: 'center', justifyContent: 'center' }, style]}>{children}</View>
);

/** Рисованная деталь предмета (assets/art/part-<ключ>.webp, без фона) в заданной рамке.
 *  Нет картинки — показывает запасной рисунок fb (старая SVG-деталь). */
export function Pic({ k, w, h, fb, style, dim }: { k: string; w: number; h: number; fb?: React.ReactNode; style?: StyleProp<ViewStyle>; dim?: number }) {
  const src = ART.parts[k];
  if (!src) return <>{fb ?? null}</>;
  return (
    <View pointerEvents="none" style={[{ width: w, height: h }, style]}>
      <Image source={src} resizeMode="contain" style={{ width: w, height: h, opacity: dim ?? 1 }} />
    </View>
  );
}
