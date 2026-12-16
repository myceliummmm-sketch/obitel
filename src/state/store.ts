/**
 * Состояние игры. Одно дерево, хранится на устройстве (AsyncStorage: на Web это localStorage).
 * Позже сюда добавится синхронизация с сервером — формат данных уже готов к этому.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { track } from './track';
import { useSyncExternalStore } from 'react';
import type { HouseId } from '../theme';
import { CARDS, DECK, ROUND_SIZE, type Answers } from '../content/cards';
import { ORDER } from '../content/houses';
import { INSIGHT_FIRST } from '../content/insights';
import { hash, today, type Gender } from '../content/text';
import { freshAns, type EmoAns, type EmoResult } from '../content/rooms/emo';
import { previewPlatform } from '../platform';

export type Tab = 'ya' | 'hist' | 'ins' | 'prof';
export type View = {
  scr: string; tab?: Tab;
  pi?: number; sf?: number; next?: 'trace' | 'round'; ri?: number;
  h?: HouseId; n?: number; rs?: boolean;
};
export type Play = { id: string; h: HouseId; a: Answers; sc: number; r: number; at: string; skip?: boolean };
export type Insight = { n: number; at: string; from: number[]; pasted: boolean; raz: boolean; fb: number | null; /** редкость 0…4, выпадает в рулетке; у старых инсайтов нет — считаем обычным */ rar?: number };
/** Редкости инсайта: шанс в процентах, цвет. Порядок — от обычного к легендарному. */
export const RARITY = [
  { name: 'Обычный', p: 40, c: '#e9e6df' },
  { name: 'Необычный', p: 30, c: '#4fd07d' },
  { name: 'Редкий', p: 20, c: '#4f8dff' },
  { name: 'Мифический', p: 7, c: '#ef4a4f' },
  { name: 'Легендарный', p: 3, c: '#f6c844' },
] as const;
/** Случайная редкость по шансам RARITY */
export function rollRarity(): number {
  let x = Math.random() * 100;
  for (let i = 0; i < RARITY.length; i++) { x -= RARITY[i].p; if (x < 0) return i; }
  return 0;
}
export type Round = { n: number; at: string; pis: number[]; avg: string; top: number | string; best: number | null; houses: number; ready: HouseId[] };
export type CardRun = { id: string; i: number; a: Answers; own?: boolean; edit?: boolean };

export type State = {
  v: View;
  o: { q1: string | null; q2: number; q3: number; guide: HouseId | null; card0: string };
  p: { name: string; g: Gender; keys: number; crystals: number; story: 'words' | 'obj'; photo?: string; /** настройки: чего нет — то включено */ opt?: { sound?: boolean; haptics?: boolean; motion?: boolean }; /** когда впервые показали предложение −50% (мс); через 30 мин оно исчезает навсегда */ offerAt?: number; acc?: { id: string; email: string; name?: string; photo?: string } };
  g: { r: number; slot: number; cur: CardRun | null; done: boolean };
  /** рука Оракула: n — сколько карт вытянуто из трёх, at — когда вытянута третья (отсюда 8 часов до новых) */
  hand?: { n: number; at: number };
  plays: Play[];
  rounds: Round[];
  books: Partial<Record<HouseId, Insight[]>>;
  onbDone: boolean;
  /** комнаты: прогресс и итог (сейчас одна — «Кто я?») */
  rooms: { ktoya?: RoomRun; emo?: EmoRun };
};

/** Проход комнаты «Кто я?». at — ключ кадра («1-06», «3-03#1» — второй экран «на кого похож») */
export type RoomRun = {
  at: string; item?: number; picks: Partial<Record<HouseId, string>>; top3: string[];
  /** ключ Обители у игрока (выдан на 1/3 · 19, отдан маяку на 3/3 · 02) */
  key?: boolean; done?: boolean; doneAt?: string; runs: number; gift?: boolean;
  /** итог для профиля */
  res?: { name: string; meta: string; like: HouseId };
};

/** Проход эпизода 2 «Духи чувств»: кадр, ответы игрока, итог для профиля и диплома */
export type EmoRun = { at: string; a: EmoAns; runs: number; done?: boolean; doneAt?: string; res?: EmoResult };

export const fresh = (): State => ({
  v: { scr: 'o1' },
  o: { q1: null, q2: 3, q3: 4, guide: null, card0: '' },
  p: { name: '', g: 'n', keys: 1, crystals: 3, story: 'words' },
  g: { r: 0, slot: 0, cur: null, done: false },
  plays: [], rounds: [], books: {}, onbDone: false, rooms: {},
});

const KEY = 'obitel:v2' + (previewPlatform() ? ':' + previewPlatform() : '');
let S: State = fresh();
let loaded = false;
const subs = new Set<() => void>();
let ver = 0;

function emit() { ver++; subs.forEach((f) => f()); }
let saveT: ReturnType<typeof setTimeout> | null = null;
function persist() {
  if (saveT) clearTimeout(saveT);
  saveT = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(S)).catch(() => {}); }, 120);
}

export async function load() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) { const x = JSON.parse(raw) as State; if (x && x.v) { const f = fresh(); S = { ...f, ...x, p: { ...f.p, ...x.p }, rooms: { ...f.rooms, ...(x.rooms || {}) } }; } }
  } catch { /* первый запуск или хранилище недоступно */ }
  if (S.v.scr === 'o1' && S.onbDone) S.v = { tab: 'ya', scr: 'table' };
  loaded = true; emit();
}
export const isLoaded = () => loaded;

/** Вошёл через Google: запоминаем аккаунт, имя и фото берём из Google, если своих ещё нет. С экрана входа — дальше в обучение */
export function setAccount(a: { id: string; email: string; name: string; photo?: string } | null) {
  set((s) => {
    if (!a) { delete s.p.acc; return; }
    const was = s.p.acc?.id === a.id;
    s.p.acc = { id: a.id, email: a.email, name: a.name, photo: a.photo };
    if (!s.p.name && a.name) s.p.name = a.name;
    if (!s.p.photo && a.photo) s.p.photo = a.photo;
    if (!was && s.v.scr === 'o9') s.v = { scr: 't1' };
  });
}

/** Изменить состояние и перерисовать */
export function set(fn: (s: State) => void) { fn(S); persist(); emit(); }
export function go(v: View) { set((s) => { s.v = { ...v }; }); }
export const get = () => S;

export function useStore(): State {
  useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => ver, () => ver);
  return S;
}

/* ---------- логика игры ---------- */
/**
 * Ответы, ещё не вошедшие ни в один инсайт. Инсайт общий: собирается из любых трёх сыгранных карт,
 * а героя, который его даст, выбирает игрок. Параметр дома оставлен для старых вызовов и не влияет.
 */
export function avail(_h?: HouseId): number[] {
  const used = new Set(ORDER.flatMap((h) => (S.books[h] || []).flatMap((x) => x.from)));
  return S.plays.map((p, i) => [p, i] as const).filter(([p, i]) => !p.skip && !used.has(i)).map(([, i]) => i);
}
/** Карты дома по порядку номеров */
export const houseCards = (h: HouseId): string[] => Object.keys(CARDS).filter((id) => CARDS[id].house === h).sort();
/** Сколько ответов нужно для инсайта: всегда три, у любого героя */
export const need = (_h?: HouseId): number => INSIGHT_FIRST;
/** Сколько инсайтов можно открыть прямо сейчас */
export const insightsReady = (): number => Math.floor(avail().length / INSIGHT_FIRST);
/** Сколько карт осталось сыграть до инсайта; 0 — инсайт готов */
export const toInsight = (): number => (insightsReady() ? 0 : INSIGHT_FIRST - avail().length);
/** Герои, у которых можно открыть инсайт: либо все семь, либо никто */
export const openable = (): HouseId[] => (insightsReady() ? [...ORDER] : []);
export const readyHouses = openable;
export const roundPlays = () => S.plays.map((p, i) => [p, i] as const).filter(([p]) => p.r === S.g.r);

export function coreWord(a: Answers): string {
  const s = [a.w1, a.w2, a.w3].join(' ').toLowerCase();
  const R: [string, RegExp][] = [
    ['Очаг', /тепл|близ|сем|дом|уют|любов/g], ['Путь', /свобод|ветер|дорог|путеш|поиск|движ/g], ['Мастерская', /рук|ремесл|дел|твор|созда|работ/g],
    ['Гавань', /спок|тиш|мор|покой|отдых/g], ['Костёр', /друз|люд|вмест|смех|компан/g], ['Сад', /рост|учи|развит|жив|приро/g],
    ['Мост', /связ|разговор|чест|довер/g], ['Полёт', /смел|риск|скорост|высот|азарт/g], ['Ритм', /музык|танц|спорт|бег|ритм/g],
  ];
  let best = '', bs = 0;
  R.forEach(([w, re]) => { const m = (s.match(re) || []).length; if (m > bs) { bs = m; best = w; } });
  if (best) return best;
  const F = ['Очаг', 'Путь', 'Гавань', 'Костёр', 'Сад', 'Мост', 'Полёт', 'Ритм'];
  return F[hash(s) % F.length];
}

/** Оценка героя дома за ход (до подключения ИИ — по конкретности ответа) */
export function score(id: string, a: Answers): number {
  const m = String(CARDS[id].main(a) || '');
  let v = 7; if (m.length >= 10) v++; if (m.length >= 28) v++; v += hash(id + m) % 2;
  return Math.min(10, Math.max(6, v));
}

/** Можно ли идти дальше с текущего шага карты */
export function stepOk(): boolean {
  const c = S.g.cur; if (!c) return false;
  const st = CARDS[c.id].steps[c.i], a = c.a;
  const t = (v: unknown) => String(v || '').trim().length >= 2;
  switch (st.t) {
    case 'text': return t(a[st.k]);
    case 'text3': return st.k.every((k) => String(a[k] || '').trim().length >= 2);
    case 'choice': return t(a[st.k]);
    case 'magic': return !!a._mg;
    case 'toggle': return (a.have || []).filter(Boolean).length === st.items(a).length;
    case 'confirm': return t(a.word);
    case 'pick': return !!a[st.k];
    default: return true;
  }
}

/* ---------- рука Оракула: три карты, потом ждать 8 часов ---------- */
export const HAND_SIZE = 3;
export const HAND_WAIT = 8 * 60 * 60 * 1000;
let noLimit = false;
/** для проверочных скриптов: играть без ожидания */
export function setNoLimit(v: boolean) { noLimit = v; emit(); }
/** сколько карт уже ушло из руки (0–3); истёкшее ожидание возвращает полную руку */
/** рука ещё действует: 8 часов с третьей карты не вышли */
const handLive = (h: State['hand'], now: number) => !!h && !(h.at && now >= h.at + HAND_WAIT);
export function handTaken(now = Date.now()): number {
  const h = S.hand;
  if (!h || noLimit) return noLimit ? (h ? h.n % HAND_SIZE : 0) : 0;
  if (!handLive(h, now)) return 0;
  return Math.min(h.n, HAND_SIZE);
}
/** сколько мс ждать новых карт; 0 — можно тянуть */
export function handWait(now = Date.now()): number {
  const h = S.hand;
  if (noLimit || !h || h.n < HAND_SIZE) return 0;
  return Math.max(0, h.at + HAND_WAIT - now);
}
/** ещё одна карта за рекламу: возвращает в руку одну карту, таймер не сбрасывается */
export function handExtra() { set((s) => { if (s.hand && s.hand.n >= HAND_SIZE) s.hand = { n: HAND_SIZE - 1, at: s.hand.at }; }); }
export function handRefill() { set((s) => { s.hand = { n: 0, at: 0 }; }); }

export function drawNext() {
  if (S.g.cur) return go({ tab: 'ya', scr: 'card' });
  if (S.g.done) return go({ tab: 'ya', scr: 'table' });
  if (handWait() > 0) return go({ tab: 'ya', scr: 'table' });
  if (!DECK[S.g.r]) { set((s) => { s.g.done = true; s.v = { tab: 'ya', scr: 'table' }; }); return; }
  const id = DECK[S.g.r][S.g.slot];
  set((s) => {
    const prev = s.hand && s.hand.n < HAND_SIZE && handLive(s.hand, Date.now()) ? s.hand : null;
    const n = (prev ? prev.n : 0) + 1;
    /* карта за рекламу не сбрасывает таймер: время третьей карты сохраняется */
    s.hand = { n, at: prev && prev.at ? prev.at : n >= HAND_SIZE ? Date.now() : 0 };
    s.g.cur = { id, i: 0, a: { _r: Math.floor(Math.random() * 10000) } }; s.v = { tab: 'ya', scr: 'draw' };
  });
}

/** Раундов и их итогов больше нет: колода идёт подряд. Семёрки остались только как порядок карт в DECK. */
function advance(s: State) {
  if (s.g.slot >= ROUND_SIZE) { s.g.r++; s.g.slot = 0; }
  if (s.g.r >= DECK.length) s.g.done = true;
}
/** сколько карт колоды уже пройдено в этом заходе (сыгранные и пропущенные) */
export const deckPos = () => Math.min(S.g.r, DECK.length) * ROUND_SIZE + (S.g.r >= DECK.length ? 0 : S.g.slot);
export const DECK_TOTAL = DECK.length * ROUND_SIZE;

export function finishCard(mode: 'show' | 'keep') {
  const c = S.g.cur!; const C = CARDS[c.id];
  set((s) => {
    s.plays.push({ id: c.id, h: C.house, a: c.a, sc: score(c.id, c.a), r: s.g.r, at: today() });
    s.g.slot++; s.g.cur = null; advance(s);
    const pi = s.plays.length - 1;
    s.v = mode === 'show' ? { tab: 'ya', scr: 'story', pi, sf: 0, next: 'trace' } : { tab: 'ya', scr: 'trace', pi };
  });
}

export function skipCard(): 'table' {
  const c = S.g.cur!;
  set((s) => { s.plays.push({ id: c.id, h: CARDS[c.id].house, a: {}, sc: 0, r: s.g.r, at: today(), skip: true }); s.g.slot++; s.g.cur = null; advance(s); });
  go({ tab: 'ya', scr: 'table' }); return 'table';
}

/** История открывается после первой пройденной карты (раньше — после первого раунда) */
export const historyOpen = () => S.plays.length > 0 || S.rounds.length > 0;

/** Герой инсайта: тот, чьих карт больше среди трёх, из которых собирается инсайт; при равенстве — герой первой карты */
export function insightHero(): HouseId | null {
  const three = avail().slice(0, INSIGHT_FIRST).map((i) => S.plays[i].h);
  if (three.length < INSIGHT_FIRST) return null;
  let best = three[0], bn = 0;
  three.forEach((h) => { const n = three.filter((x) => x === h).length; if (n > bn) { best = h; bn = n; } });
  return best;
}

/** Открыть инсайт: героя определяют три карты, редкость выпадает случайно. Цена — один кристалл.
    Инсайт сразу ложится в книгу; экран не меняется — его переключает рулетка, когда докрутится. */
export function openInsight(): 'early' | 'nocrystals' | { h: HouseId; n: number; rar: number } {
  const av = avail(), h = insightHero();
  if (!h) return 'early';
  if (S.p.crystals < 1) return 'nocrystals';
  const rar = rollRarity();
  let n = 0;
  set((s) => {
    const b = (s.books[h] = s.books[h] || []);
    b.push({ n: b.length + 1, at: today(), from: av.slice(0, INSIGHT_FIRST), pasted: false, raz: true, fb: null, rar });
    s.p.crystals--;
    n = b.length - 1;
  });
  return { h, n, rar };
}

/** dev: три случайные сыгранные карты, чтобы инсайт был готов. С ready — только это (плюс кристалл, если их нет);
    без ready инсайт сразу ложится в ленту со случайной редкостью, кристалл не тратится. */
export function devInsight(ready: boolean) {
  const ids = Object.keys(CARDS);
  set((s) => {
    for (let i = 0; i < INSIGHT_FIRST; i++) {
      const id = ids[Math.floor(Math.random() * ids.length)];
      s.plays.push({ id, h: CARDS[id].house, a: {}, sc: 0, r: s.g.r, at: today() });
    }
    if (ready && s.p.crystals < 1) s.p.crystals = 1;
    s.v = { tab: 'ins', scr: 'shelf' };
  });
  if (ready) return;
  const av = avail(), h = insightHero();
  if (!h) return;
  const rar = rollRarity();
  set((s) => { const b = (s.books[h] = s.books[h] || []); b.push({ n: b.length + 1, at: today(), from: av.slice(0, INSIGHT_FIRST), pasted: true, raz: true, fb: null, rar }); });
}

/** настройки профиля: вибрация и живой фон включены, пока игрок сам не выключил */
export const hapticsOn = (): boolean => S.p.opt?.haptics !== false;
export const motionOn = (): boolean => S.p.opt?.motion !== false;

export function replayDeck() {
  set((s) => { s.g = { r: 0, slot: 0, cur: null, done: false }; s.plays.forEach((p) => { p.r = -1; }); s.v = { tab: 'ya', scr: 'table' }; });
}

export function resetAll() { S = fresh(); persist(); emit(); }
export function skipOnboarding() {
  set((s) => { s.o.guide = s.o.guide || 'zen'; s.o.card0 = s.o.card0 || 'дедушкин блокнот'; s.onbDone = true; s.v = { tab: 'ya', scr: 'table' }; });
}

/* ---------- комната «Кто я?» ---------- */
/**
 * Вход. Первый раз — бесплатно: ключ подарит Оракул в баре и он же уйдёт маяку в финале.
 * Повторный проход — за ключ из кошелька. Начатая комната продолжается с того же кадра.
 */
export function enterRoom(): 'ok' | 'nokey' {
  const r = S.rooms.ktoya;
  if (r && !r.done) { go({ tab: 'hist', scr: 'room' }); return 'ok'; }
  if (r?.done) {
    if (S.p.keys < 1) return 'nokey';
    set((s) => { s.p.keys--; s.rooms.ktoya = { at: '1-01', picks: {}, top3: [], runs: (r.runs || 1) + 1, key: true, res: r.res }; s.v = { tab: 'hist', scr: 'room' }; });
    return 'ok';
  }
  set((s) => { s.rooms.ktoya = { at: '1-01', picks: {}, top3: [], runs: 1 }; s.v = { tab: 'hist', scr: 'room' }; });
  return 'ok';
}
/** Подаренный ключ: друг открывает комнату сразу в баре, без онбординга */
export function enterGift() {
  set((s) => {
    if (!s.rooms.ktoya || s.rooms.ktoya.done) s.rooms.ktoya = { at: '1-11', picks: {}, top3: [], runs: (s.rooms.ktoya?.runs || 0) + 1, gift: true, res: s.rooms.ktoya?.res };
    s.v = { tab: 'hist', scr: 'room' };
  });
}
export function roomSet(fn: (r: RoomRun) => void) { set((s) => { if (s.rooms.ktoya) fn(s.rooms.ktoya); }); }
/** Ключ из бара: в первый проход он попадает в кошелёк, в повторный — уже лежит у игрока */
export function takeRoomKey() { set((s) => { const r = s.rooms.ktoya; if (!r || r.key) return; r.key = true; s.p.keys++; }); }
/** Финал: ключ отдан маяку — плата за знание о себе */
export function spendRoomKey() { set((s) => { const r = s.rooms.ktoya; if (!r || !r.key) return; r.key = false; if (r.runs <= 1 && s.p.keys > 0) s.p.keys--; }); }
export function finishRoom(res: { name: string; meta: string; like: HouseId }) {
  set((s) => { const r = s.rooms.ktoya; if (!r) return; r.done = true; r.doneAt = today(); r.res = res; s.v = { tab: 'hist', scr: 'hist' }; });
}

/* ---------- эпизод 2 «Духи чувств» ---------- */
/** Вход: открывается после эпизода 1, стоит 1 ключ. Начатый проход продолжается с того же кадра. */
export function enterEmo(): 'ok' | 'nokey' | 'locked' {
  const r = S.rooms.emo;
  if (r && !r.done) { track('emo_resume', { at: r.at, run: r.runs }); go({ tab: 'hist', scr: 'emo' }); return 'ok'; }
  if (!S.rooms.ktoya?.done) return 'locked';
  if (S.p.keys < 1) { track('emo_nokey'); return 'nokey'; }
  track('emo_start', { run: (r?.runs || 0) + 1, keys_left: S.p.keys - 1 });
  set((s) => { s.p.keys--; s.rooms.emo = { at: '1-01', a: freshAns(), runs: (r?.runs || 0) + 1, res: r?.res }; s.v = { tab: 'hist', scr: 'emo' }; });
  return 'ok';
}
export function emoSet(fn: (r: EmoRun) => void) { set((s) => { if (s.rooms.emo) fn(s.rooms.emo); }); }
export function finishEmo(res: EmoResult) {
  set((s) => { const r = s.rooms.emo; if (!r) return; r.done = true; r.doneAt = today(); r.res = res; s.v = { tab: 'hist', scr: 'hist' }; });
}
