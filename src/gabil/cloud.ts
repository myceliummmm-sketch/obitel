/** Статусы колод: общая база артефакта (claude.use('db')). Без базы — локально в браузере. */
import { useEffect, useState } from 'react';
import type { Status } from './data';

type Db = { collection(p: string): { doc(id: string): { set(d: Record<string, unknown>): Promise<void> }; onSnapshot(n: (s: { docs: { id: string; data(): Record<string, unknown> | undefined }[] }) => void, e?: (x: unknown) => void): () => void } };
let dbP: Promise<Db | null> | null = null;
const getDb = () => {
  if (!dbP) {
    const c = (globalThis as { claude?: { use(n: string): Promise<unknown> } }).claude;
    dbP = c ? (c.use('db') as Promise<Db | null>).catch(() => null) : Promise.resolve(null);
  }
  return dbP;
};
const LS = 'gabil-status';
const readLs = (): Record<string, Status> => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };

let cache: Record<string, Status> = readLs();
const subs = new Set<(m: Record<string, Status>) => void>();
const emit = () => subs.forEach((f) => f({ ...cache }));
let started = false;
function start() {
  if (started) return; started = true;
  getDb().then((db) => {
    if (!db) return;
    db.collection('decks').onSnapshot((s) => {
      const m: Record<string, Status> = {};
      s.docs.forEach((d) => { const st = d.data()?.st; if (typeof st === 'string') m[d.id] = st as Status; });
      cache = { ...readLs(), ...m }; emit();
    }, () => {});
  });
}

export function useStatus(): [Record<string, Status>, (id: string, st: Status) => void] {
  const [m, setM] = useState(cache);
  useEffect(() => { start(); subs.add(setM); return () => { subs.delete(setM); }; }, []);
  const set = (id: string, st: Status) => {
    cache = { ...cache, [id]: st }; emit();
    try { localStorage.setItem(LS, JSON.stringify(cache)); } catch { /* ок */ }
    getDb().then((db) => db?.collection('decks').doc(id).set({ st, at: new Date().toISOString() })).catch(() => {});
  };
  return [m, set];
}
