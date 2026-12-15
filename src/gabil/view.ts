/** Габил: вид рубрикатора — телефон или компьютер. По умолчанию по ширине окна, можно переключить руками. */
import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';

type V = 'auto' | 'phone' | 'desk';
let cur: V = (() => { try { return (localStorage.getItem('gabil-view') as V) || 'auto'; } catch { return 'auto'; } })();
const subs = new Set<(v: V) => void>();
export function setView(v: V) { cur = v; try { localStorage.setItem('gabil-view', v); } catch { /* ок */ } subs.forEach((f) => f(v)); }
export function useView(): { wide: boolean; v: V; width: number } {
  const { width } = useWindowDimensions();
  const [v, setV] = useState(cur);
  useEffect(() => { subs.add(setV); return () => { subs.delete(setV); }; }, []);
  const wide = v === 'desk' || (v === 'auto' && width >= 900);
  return { wide, v, width };
}
/** открыт ли сейчас «внутренний» экран (паспорт, игра) — тогда колонка в ширину телефона */
let inner = false;
const isubs = new Set<(b: boolean) => void>();
export function setInner(b: boolean) { if (inner !== b) { inner = b; isubs.forEach((f) => f(b)); } }
export function useInner() { const [b, setB] = useState(inner); useEffect(() => { isubs.add(setB); return () => { isubs.delete(setB); }; }, []); return b; }
