/**
 * События для аналитики: где игроки бросают эпизод, сколько доходят до конца, кто делится.
 * Сейчас пишутся на устройство (последние 500, AsyncStorage) и видны в консоли:
 *   ObitelApp.events() — список, ObitelApp.events('clear') — очистить.
 * Чтобы слать на сервер, впиши адрес в ENDPOINT: каждое событие уйдёт POST-запросом в JSON
 * (sendBeacon на вебе, fetch на телефоне). Личных данных в событиях нет: только id игры и шаги.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ENDPOINT = '';
const KEY = 'obitel:events';
const MAX = 500;

export type Ev = { e: string; t: number; sid: string; [k: string]: string | number | boolean };

const sid = Math.random().toString(36).slice(2, 10);
let buf: Ev[] = [];
let loaded = false;
let saveT: ReturnType<typeof setTimeout> | null = null;

AsyncStorage.getItem(KEY).then((v) => { try { buf = [...(v ? JSON.parse(v) : []), ...buf].slice(-MAX); } catch { /* битые — начинаем заново */ } loaded = true; }).catch(() => { loaded = true; });

function save() {
  if (saveT) clearTimeout(saveT);
  saveT = setTimeout(() => { if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(buf)).catch(() => {}); }, 400);
}

export function track(e: string, props: Record<string, string | number | boolean> = {}) {
  const ev: Ev = { e, t: Date.now(), sid, ...props };
  buf.push(ev);
  if (buf.length > MAX) buf = buf.slice(-MAX);
  save();
  if (!ENDPOINT) return;
  const body = JSON.stringify(ev);
  try {
    const nav = (globalThis as { navigator?: { sendBeacon?: (u: string, d: string) => boolean } }).navigator;
    if (nav?.sendBeacon && nav.sendBeacon(ENDPOINT, body)) return;
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch { /* аналитика никогда не ломает игру */ }
}

export function events(cmd?: 'clear'): Ev[] {
  if (cmd === 'clear') { buf = []; save(); }
  return buf.slice();
}
