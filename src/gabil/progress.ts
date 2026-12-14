/** Прогресс по колодам: какие карты уже пройдены. Личное — хранится в браузере игрока. */
import { useEffect, useState } from 'react';

const LS = 'gabil-progress';
type Map = Record<string, string[]>;
const read = (): Map => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
let cache: Map = read();
const subs = new Set<(m: Map) => void>();

export function markDone(deck: string, card: string | number) {
  const k = String(card);
  const cur = cache[deck] || [];
  if (cur.includes(k)) return;
  cache = { ...cache, [deck]: [...cur, k] };
  try { localStorage.setItem(LS, JSON.stringify(cache)); } catch { /* ок */ }
  subs.forEach((f) => f(cache));
}
export const doneOf = (deck: string) => cache[deck] || [];
export function useProgress(): Map {
  const [m, setM] = useState(cache);
  useEffect(() => { subs.add(setM); return () => { subs.delete(setM); }; }, []);
  return m;
}
