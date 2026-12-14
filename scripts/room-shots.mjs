// Проверка комнаты «Кто я?»: проходит её от карточки до подарка ключа выборами Габила с раскадровки,
// снимает каждый кадр и ищет текст, вылезший за экран.
// Запуск: npm run build:os && npm run room            (размер: npm run room -- 375x640)
// Результат: snapshots/room/<размер>/NN-<кадр>.png, в консоли — кадры с переполнением.
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page0 = 'file://' + join(root, 'dist-os/obitel-app.html');
const size = process.argv.slice(2).find((a) => /^\d+x\d+$/.test(a)) || '390x844';
const [W, H] = size.split('x').map(Number);
const dir = join(root, 'snapshots/room', size);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });

/** выборы Габила (раскадровка v11): поступки встреч и три карты финала */
const DEEDS = [
  'Спрошу, о чём мечтали вместе', 'Разложу идеи по темам и найду повторы', 'Раздам каждому его задачу',
  'Тяжёлую работу брать себе, творчество оставлять людям', 'Подумаю в тишине, что останется важным через сто лет',
  'Сделаю приглашение громче, чтобы услышал весь остров', 'Спрошу: каким островом мы станем без того, кто говорит правду?',
];
const TOP3 = ['Оптимистичный', 'Вдумчивый', 'Дальновидный'];
const BTNS = ['Войти', 'Дальше →', 'Начать', 'Взять', 'Взять визитку и ключ', 'Идём к Зен', 'Помочь', 'Далее', 'Подняться на маяк', 'Повернуть ключ', 'Смотреть итоги', 'Готово', 'тап — дальше', 'Дальше'];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.route(/^https?:/, (r) => r.abort());
await p.goto(page0);
await p.waitForFunction(() => globalThis.ObitelApp, null, { timeout: 15000 });
await p.waitForFunction(() => !document.getElementById('obitel-splash'), null, { timeout: 15000 });
await p.evaluate(() => { globalThis.ObitelApp.reset(); globalThis.ObitelApp.room('1-01'); });
await p.waitForTimeout(600);

const at = () => p.evaluate(() => { const s = globalThis.ObitelApp.state(); return s.v.scr === 'room' ? s.rooms.ktoya.at : null; });
/** видимый текст, ушедший ниже или выше экрана */
const overflow = () => p.evaluate(() => {
  const bad = [];
  document.querySelectorAll('div[dir="auto"], span').forEach((el) => {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || !el.textContent.trim()) return;
    if (el.closest('[aria-modal]')) return;
    if (el.closest('[data-clip]')) return; /* бегущая строка: обрезается плашкой */
    if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1) bad.push(el.textContent.trim().slice(0, 40));
  });
  return [...new Set(bad)].slice(0, 4);
});
const click = async (name, role = 'button') => { const b = p.getByRole(role, { name, exact: true }); if (!(await b.count())) return false; await b.last().click({ force: true }); await p.waitForTimeout(160); return true; };

let n = 0, meet = 0, problems = 0, guard = 0, last = '', same = 0;
while (guard++ < 200) {
  const key = await at();
  if (!key) break;
  /* реплики открываются по тапу: тот же кадр несколько раз подряд — нормально */
  same = key === last ? same + 1 : 0;
  if (same > 5) { console.log('застрял на', key); problems++; break; }
  await p.waitForTimeout(same ? 1600 : 2600);
  const of = await overflow();
  if (of.length) { problems++; console.log(`✗ ${key}: за экраном —`, of.join(' | ')); }
  await p.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + key.replace('#', '_') + (same ? '-' + same : '') + '.png') });
  const before = key;
  if (key === '1-04b') await click('он');
  if (key === '1-09') await click('кактус');
  if (key === '2-35' && !same) await p.waitForTimeout(4600);
  if (/^2-\d\d$/.test(key) && meet < DEEDS.length && await p.getByRole('radio', { name: DEEDS[meet], exact: true }).count()) { await click(DEEDS[meet], 'radio'); meet++; }
  if (key === '3-01') for (const t of TOP3) await click(t, 'checkbox');
  if (key === '3-02') { await click('Повернуть ключ'); await p.waitForTimeout(1250); await p.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-3-02-flash.png') }); await p.waitForTimeout(1600); }
  /* экран навыка: «Дальше» оживает только после переворота карты */
  if (await click('Перевернуть карту')) await p.waitForTimeout(700);
  let done = false;
  for (const b of BTNS) { if (await click(b)) { done = true; break; } }
  if (!done) await click('Дальше');
  await p.waitForTimeout(250);
  last = (await at()) === before ? before : '';
}
const s = await p.evaluate(() => globalThis.ObitelApp.state());
const r = s.rooms.ktoya;
console.log(`кадров: ${n} · итог: ${r?.res ? `${r.res.name} · ${r.res.meta} · похож на ${r.res.like}` : 'нет'} · ключей: ${s.p.keys} · экран: ${s.v.scr}`);
if (errs.length) { problems++; console.log('ошибки:', errs.slice(0, 3)); }
console.log(problems ? `проблем: ${problems}` : 'без ошибок');
await browser.close();
process.exit(problems ? 1 : 0);
