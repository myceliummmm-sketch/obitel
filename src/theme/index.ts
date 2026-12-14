/**
 * Тема «Обитель · Ночной сад».
 * Все значения берутся из tokens.json дизайн-системы — не правьте цвета здесь,
 * правьте токены и копируйте файл заново.
 */
import tokens from './tokens.json';
import { Platform } from 'react-native';

/** Компактный режим: только веб-версия в браузере телефона на невысоком экране (строка адреса съедает высоту).
 *  В приложении и на компьютере не включается. */
const vw = typeof window !== 'undefined' ? window.innerWidth : 9999;
const vh = typeof window !== 'undefined' ? window.innerHeight : 9999;
export const COMPACT = Platform.OS === 'web' && vw < 560 && vh < 860;
/** ещё ниже (маленькие телефоны, адрес + панель снизу) */
export const TINY = COMPACT && vh < 700;

type Tok = { name: string; value: string | Record<string, string> };
const list = tokens.color.tokens as Tok[];
const flat = (n: string): string => {
  const t = list.find((x) => x.name === n);
  if (!t || typeof t.value !== 'string') throw new Error('token ' + n);
  const v = t.value;
  return v.startsWith('{') ? flat(v.slice(1, -1)) : v;
};
const byHouse = (n: string) => {
  const t = list.find((x) => x.name === n);
  if (!t || typeof t.value === 'string') throw new Error('token ' + n);
  return t.value;
};

export const C = {
  night: flat('night'),
  nightDeep: flat('night-deep'),
  surface100: flat('surface-100'),
  surface200: flat('surface-200'),
  surface300: flat('surface-300'),
  line: flat('line'),
  cream: flat('cream'),
  text2: flat('text-secondary'),
  muted: flat('text-muted'),
  peach: flat('peach'),
  coral: flat('coral'),
  coralDeep: flat('coral-deep'),
  leaf: flat('leaf'),
  leafDeep: flat('leaf-deep'),
  gold: flat('gold'),
  turquoise: flat('turquoise'),
  glassFill: flat('glass-fill'),
  glassRim: flat('glass-rim'),
  coralGlass: flat('coral-glass'),
};

/** Идентификаторы домов в контенте → темы в токенах */
export type HouseId = 'zen' | 'ever' | 'prisma' | 'tech' | 'virgilia' | 'fenix' | 'toxic';
export const TOKEN_THEME: Record<HouseId, string> = {
  zen: 'zen', ever: 'evergreen', prisma: 'prisma', tech: 'techpriest', virgilia: 'virgilia', fenix: 'phoenix', toxic: 'toxic',
};

export type Theme = {
  accent: string; soft: string; ink: string; onAccent: string;
  glow: string; glowMid: string; bg: string; edge: string;
  s1: string; s2: string; s3: string;
  /** цвет текста-метки дома на тёмном: для Ever Green акцент слишком тёмный (см. README дизайн-системы) */
  label: string;
};

const houseTheme = (h: HouseId): Theme => {
  const k = TOKEN_THEME[h];
  const g = (n: string) => byHouse(n)[k];
  const accent = g('house-accent');
  return {
    accent, soft: g('house-soft'), ink: g('house-ink'), onAccent: g('on-house-accent'),
    glow: g('house-glow'), glowMid: g('house-glow-mid'), bg: g('house-bg'), edge: g('house-edge'),
    s1: g('house-surface-100'), s2: g('house-surface-200'), s3: g('house-surface-300'),
    label: h === 'ever' ? C.leaf : accent,
  };
};

export const HOUSE_THEME = Object.fromEntries(
  (Object.keys(TOKEN_THEME) as HouseId[]).map((h) => [h, houseTheme(h)]),
) as Record<HouseId, Theme>;

/** Нейтральная тема общих экранов (сплэш, стол, профиль): night + тёплая свеча */
export const NEUTRAL: Theme = {
  accent: C.peach, soft: C.peach, ink: C.text2, onAccent: C.night,
  glow: '#241b16', glowMid: '#141110', bg: C.night, edge: '#060606',
  s1: C.surface100, s2: C.surface200, s3: C.surface300, label: C.peach,
};

/** Акцент дома для точек, полос, бейджей */
export const HC: Record<HouseId, string> = Object.fromEntries(
  (Object.keys(TOKEN_THEME) as HouseId[]).map((h) => [h, HOUSE_THEME[h].accent]),
) as Record<HouseId, string>;

export const S = { s1: 4, s2: 8, s3: 12, s4: 16, s6: 24, s8: 32, s12: 48 };
export const R = { sm: 8, md: 16, lg: 24, card: 40, pill: 999 };

/** Шрифты: имя семейства = конкретное начертание (так одинаково на iOS, Android и Web) */
export const F = {
  serif: 'Cormorant-SemiBold',
  serifMedium: 'Cormorant-Medium',
  serifItalic: 'Cormorant-MediumItalic',
  sans: 'Manrope-Medium',
  sansSemi: 'Manrope-SemiBold',
  sansBold: 'Manrope-ExtraBold',
  hand: 'Neucha',
};

/** Типографика из токенов (размер / межстрочный) */
export const T = {
  display: { fontFamily: F.serif, fontSize: COMPACT ? 34 : 40, lineHeight: COMPACT ? 38 : 44 },
  question: { fontFamily: F.serif, fontSize: TINY ? 23 : COMPACT ? 25 : 30, lineHeight: TINY ? 28 : COMPACT ? 30 : 36 },
  questionSm: { fontFamily: F.serif, fontSize: COMPACT ? 22 : 26, lineHeight: COMPACT ? 27 : 32 },
  title: { fontFamily: F.serif, fontSize: 22, lineHeight: 28 },
  numeral: { fontFamily: F.serif, fontSize: 18, lineHeight: 24, letterSpacing: 1.4 },
  button: { fontFamily: F.sansBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: F.sans, fontSize: 16, lineHeight: 22 },
  chip: { fontFamily: F.sansSemi, fontSize: TINY ? 14 : 15, lineHeight: TINY ? 18 : 20 },
  caption: { fontFamily: F.sans, fontSize: 14, lineHeight: 20 },
  kicker: { fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, letterSpacing: 2.16 },
  answer: { fontFamily: F.hand, fontSize: COMPACT ? 23 : 26, lineHeight: COMPACT ? 27 : 32 },
  answerInline: { fontFamily: F.hand, fontSize: 22, lineHeight: 26 },
} as const;

export const glassHighlight = 'inset 0px 1px 0px rgba(255, 236, 224, 0.5)';
export const glassLift = '0px 6px 18px rgba(0, 0, 0, 0.35)';
