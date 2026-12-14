/**
 * Платформа и её правила. Один код — три версии.
 * На Web можно показать, как приложение ведёт себя на iOS или Android
 * (так работают рамки во вкладке app в Обитель OS): globalThis.__OBITEL_PREVIEW = 'ios' | 'android'.
 */
import { Platform } from 'react-native';

export type Plat = 'ios' | 'android' | 'web';

export function previewPlatform(): 'ios' | 'android' | null {
  if (Platform.OS !== 'web') return null;
  const o = (globalThis as { __OBITEL_PREVIEW?: string }).__OBITEL_PREVIEW;
  return o === 'ios' || o === 'android' ? o : null;
}

export function plat(): Plat {
  if (Platform.OS === 'ios' || Platform.OS === 'android') return Platform.OS;
  return previewPlatform() || 'web';
}

/** Что отличается между платформами (вид бренда одинаковый, поведение — по правилам платформы) */
export const RULES = {
  /** Значок «назад»: шеврон на iOS и в вебе, стрелка на Android (Material) */
  backGlyph: () => (plat() === 'android' ? '←' : '‹'),
  /** Вход: на iOS — Apple первым (правило App Store 4.8), на Android — только Google, в вебе — оба */
  signIn: (): ('apple' | 'google')[] => (plat() === 'ios' ? ['apple', 'google'] : plat() === 'android' ? ['google'] : ['google', 'apple']),
  /** Ключи — цифровой товар: на телефонах только через магазин, в вебе — картой */
  storeName: () => (plat() === 'ios' ? 'App Store' : plat() === 'android' ? 'Google Play' : 'карту'),
  /** Минимальная зона нажатия: 44 pt (iOS HIG), 48 dp (Material) */
  minTouch: () => (plat() === 'android' ? 48 : 44),
};
