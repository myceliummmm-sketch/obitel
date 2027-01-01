/* Обитель, лендинг B «Одна карта».
 * Ход: рубашка → выбор места для брони → разгадка и имя ловушки → конверт → письмо и вход в игру.
 * Движение только transform/opacity, состояние — data-step и data-pick на .card.
 * Геометрия самолёта (дыры, моторы, зоны, броня) взята из игры: obitel-app/src/screens/Trap.tsx. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const card = $('#card'), plane = $('#plane'), env = $('#env'), deck = $('#deck');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
document.documentElement.dataset.motion = calm ? 'reduced' : 'ready';
const GAME = 'https://myceliummmm-sketch.github.io/obitel/app/';

const HOLES = [[.07, .43], [.15, .4], [.2, .48], [.29, .46], [.36, .5], [.44, .45], [.66, .5], [.73, .44], [.82, .47], [.92, .42], [.5, .66], [.39, .88], [.6, .87], [.35, .86], [.455, .84], [.65, .88]];
const ENGINES = [[.252, .27], [.375, .24], [.625, .24], [.748, .27]];
const HIT = { motor: [.12, -.02, .76, .37], wings: [0, .35, 1, .37], tail: [.24, .72, .76, .3] };
const SPOT = { motor: ENGINES.map(([x, y]) => [x, y + .05]), wings: [[.13, .43], [.87, .43]], tail: [[.5, .87]] };
const PLATE = {
  motor: ENGINES.flatMap(([x, y]) => [[x - .06, y - .05, .12, .09], [x - .032, y + .04, .064, .075]]),
  wings: [[0, .33, .445, .25], [.555, .33, .445, .25]], tail: [[.28, .77, .44, .19]],
};
const SAY = { motor: 'в мотор', wings: 'в крылья', tail: 'в хвост' };
const pc = (v) => (v * 100).toFixed(2) + '%';
const el = (cls, css, attrs = {}) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; Object.entries(attrs).forEach(([k, v]) => d.setAttribute(k, v)); return d; };

// ---------- события для сравнения с версией A (хранятся на устройстве, пока нет сервиса) ----------
const log = [];
function track(name, data = {}) {
  const e = { e: name, v: 'B', t: Math.round(performance.now()), ...data }; log.push(e);
  (window.dataLayer = window.dataLayer || []).push({ event: 'obitel_' + name, ...e });
  try { localStorage.setItem('obitel-b-log', JSON.stringify(log.slice(-40))); } catch { /* приватный режим */ }
}
const store = { get() { try { return JSON.parse(localStorage.getItem('obitel-b') || 'null'); } catch { return null; } }, set(v) { try { localStorage.setItem('obitel-b', JSON.stringify(v)); } catch { /* приватный режим */ } } };

// ---------- самолёт: дыры, кольца, зоны касания, броня ----------
HOLES.forEach(([x, y], i) => plane.append(el('hole', `left:${pc(x)};top:${pc(y)};--i:${i}`)));
ENGINES.forEach(([x, y]) => plane.append(el('dot', `left:${pc(x)};top:${pc(y + .05)}`)));
Object.entries(SPOT).forEach(([z, list]) => list.forEach(([x, y], i) => plane.append(el('ring', `left:${pc(x)};top:${pc(y)};--i:${i}`))));
Object.entries(PLATE).forEach(([z, list]) => list.forEach(([x, y, w, h]) => {
  const p = el('plate', `left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`, { 'data-z': z });
  const fill = document.createElement('i'); fill.style.cssText = `left:${pc(-x / w)};top:${pc(-y / h)};width:${pc(1 / w)};height:${pc(1 / h)}`;
  p.append(fill); plane.append(p);
}));
Object.entries(HIT).forEach(([z, [x, y, w, h]]) => { const b = el('zone', `left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`); b.addEventListener('click', () => choose(z)); plane.append(b); });

// ---------- шаги ----------
let step = 0, pick = null, busy = false;
function go(n, { focus = true } = {}) {
  step = n; card.dataset.step = n;
  if (focus) { const s = $(`.step[data-s="${n}"]`); const t = $('h1, .verdict, .ask, .from, .letter', s) || s; t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  if (card.getBoundingClientRect().top < -8) card.scrollIntoView({ block: 'start' });
}
async function flip() {
  if (busy || step !== 0) return; busy = true; track('flip');
  card.classList.add('flipped'); await wait(1250);
  go(1); busy = false;
}
function fill(z) {
  const caught = z !== 'motor';
  $('#verdict').textContent = z === 'motor' ? 'Мотор — верно. Ловушка тебя не поймала.' : `${z === 'wings' ? 'Крылья' : 'Хвост'} — так отвечают многие. Ловушка хитрая.`;
  $('#l1').textContent = z === 'motor' ? 'Мотор. Ловушка щёлкнула впустую: ты смотришь туда, где дыр нет.' : `Броня — ${z === 'wings' ? 'на крылья' : 'на хвост'}. Так отвечают многие: дыры видно, а упавших нет.`;
  $('#l3').textContent = z === 'motor' ? 'Тебе он уже знаком. Отдай тому, кто рядом.' : 'Забирай, пригодится.';
  $('#sum').textContent = `Твой ход: ${SAY[z]}. Ловушка ${caught ? 'сработала' : 'не сработала'}.`;
  $$('.chip').forEach((c) => { c.disabled = true; c.setAttribute('aria-pressed', String(c.dataset.zone === z)); });
}
async function choose(z) {
  if (busy || step !== 1 || pick) return; busy = true; pick = z; track('pick', { zone: z });
  card.dataset.pick = z; card.classList.add('picked'); fill(z);
  if (navigator.vibrate && !calm) navigator.vibrate(12);
  await wait(1100);
  go(2); await wait(1500);
  card.classList.add('named'); track('name'); busy = false;
}
async function take() {
  if (busy || step !== 2) return; card.classList.add('named'); track('take'); go(3);
}
async function breakSeal() {
  if (busy || step !== 3) return; busy = true; track('seal');
  env.classList.add('open'); if (navigator.vibrate && !calm) navigator.vibrate([8, 40, 14]);
  await wait(1250);
  done(true); busy = false;
}
function done(fresh) {
  go(4, { focus: fresh }); env.classList.add('open'); setTimeout(askGoogle, 600);
  $$('#letter p').forEach((p, i) => p.style.setProperty('--n', i));
  store.set({ pick, done: true });
  $('#row-trap .tag').hidden = false; $('#hero-toxic').classList.add('mark'); 
  $('#end-h').textContent = 'Одна карта сыграна. Остальные — в игре';
  $('#next-letter').textContent = 'Первое письмо уже у тебя. Следующее придёт, когда сыграешь три карты.';
}
function again() {
  pick = null; busy = false; store.set(null); track('again');
  card.classList.remove('flipped', 'picked', 'named'); env.classList.remove('open'); delete card.dataset.pick;
  $$('.chip').forEach((c) => { c.disabled = false; c.removeAttribute('aria-pressed'); });
  go(0);
}

$('#flip').addEventListener('click', flip); deck.addEventListener('click', flip);
$$('.chip').forEach((c) => c.addEventListener('click', () => choose(c.dataset.zone)));
$('#take').addEventListener('click', take);
$('#seal').addEventListener('click', breakSeal); env.addEventListener('click', breakSeal);
$('#again').addEventListener('click', again);
$('#play-here').addEventListener('click', () => { if (step === 4) again(); });
addEventListener('keydown', (e) => { if (e.key !== 'ArrowRight' || e.target.closest('input, textarea')) return; ({ 0: flip, 2: take, 3: breakSeal })[step]?.(); });

// вернулся человек, который уже сыграл: сразу письмо и кнопка в игру
const saved = store.get();
if (saved && saved.done && HIT[saved.pick]) { pick = saved.pick; card.dataset.pick = pick; card.classList.add('flipped', 'picked', 'named'); fill(pick); done(false); track('return'); }
else track('view');

// ---------- выходы в игру ----------
$$('[data-cta]').forEach((a) => a.addEventListener('click', () => track('play', { from: a.dataset.cta, step, zone: pick })));
const share = $('#share');
if (navigator.share) { share.hidden = false; share.addEventListener('click', () => { track('share'); navigator.share({ title: 'Обитель', text: '1943 год. Самолёты возвращаются в дырах от пуль. Брони хватит на одно место. Куда её ставить?', url: location.href.split('#')[0] }).catch(() => {}); }); }

// вход через Google показываем, только когда сервер игры его включил
const SB_URL = 'https://sdufhfsszamnydihaipu.supabase.co', SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNkdWZoZnNzemFtbnlkaWhhaXB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NzAwNDAsImV4cCI6MjExNDE0NjA0MH0.y13E76gUxvqNJX0GATtB70lnLfVBIf8YPIg-QqqbhnI';
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
let asked = false;
async function askGoogle() {
  if (asked) return; asked = true;
  try {
    const r = await fetch(SB_URL + '/auth/v1/settings', { headers: { apikey: SB_KEY }, signal: AbortSignal.timeout(6000) });
    if (!(await r.json()).external?.google) return;
    $$('.google').forEach((b) => { b.hidden = false; b.addEventListener('click', async () => {
      const label = $('span', b), was = label.textContent; b.disabled = true; label.textContent = 'Открываем Google…'; track('google', { step });
      try {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
        const sb = createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: false } });
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: GAME, queryParams: { prompt: 'select_account' } } });
        if (error) throw error;
      } catch { b.disabled = false; label.textContent = was; $('#msg').textContent = 'Вход сейчас недоступен. Играть можно и без него.'; }
    }); });
  } catch { /* без входа страница работает как есть */ }
}
// сервер спрашиваем, только когда кнопка входа может понадобиться: на письме или у финала
if ('IntersectionObserver' in window) new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); askGoogle(); } }, { rootMargin: '200px' }).observe($('#end'));

// картинки следующих шагов подгружаем заранее, пока человек читает первый экран
idle(() => ['trap', 'sheet', 'plane', 'plaque', 'env-back', 'env-front', 'env-flap', 'seal-a', 'seal-b', 'paper', 'mini-toxic'].forEach((n) => { new Image().src = `assets/img/${n}.webp`; }));
$$('.stage img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
