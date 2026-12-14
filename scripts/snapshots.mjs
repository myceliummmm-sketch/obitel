// Автопроверка: проходит всю игру в веб-сборке за три платформы (iOS, Android, Web)
// и снимает каждый экран. Снимки = эталон вида: сравните их после любой правки.
// Запуск: npm run build:os && npm run snapshots          (нужен Chrome: CHROME_PATH=/путь/к/chrome)
//         npm run snapshots -- ios                        только одна платформа
//         npm run snapshots -- ios onb                    только онбординг, стол, полка и профиль
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page0 = 'file://' + join(root, 'dist-os/obitel-app.html');
const out = join(root, 'snapshots');
const args = process.argv.slice(2);
const only = args.find((a) => ['ios', 'android', 'web'].includes(a));
const onbOnly = args.includes('onb');
const plats = only ? [only] : ['ios', 'android', 'web'];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
let failed = 0;
for (const plat of plats) {
  rmSync(join(out, plat), { recursive: true, force: true });
  mkdirSync(join(out, plat), { recursive: true });
  const p = await browser.newPage({ viewport: { width: 390, height: 800 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((pl) => { if (pl !== 'web') globalThis.__OBITEL_PREVIEW = pl; }, plat);
  await p.route(/^https?:/, (r) => r.abort());
  await p.goto(page0);
  let n = 0;
  const seen = new Set();
  const st = () => p.evaluate(() => globalThis.ObitelApp.state());
  const step = () => p.evaluate(() => globalThis.ObitelApp.step());
  const shot = async (name, force) => { if (!force && seen.has(name)) return; seen.add(name); await p.waitForTimeout(380); await p.screenshot({ path: join(out, plat, String(++n).padStart(3, '0') + '-' + name + '.png') }); };
  const btn = async (t) => { await p.getByRole('button', { name: t, exact: typeof t === 'string' }).last().click({ force: true }); await p.waitForTimeout(130); };
  const tab = async (t) => { await p.getByRole('tab', { name: t }).click(); await p.waitForTimeout(130); };

  try {
    await p.waitForFunction(() => globalThis.ObitelApp, null, { timeout: 15000 });
    await shot('o1'); await p.waitForTimeout(2300);
    await shot('o2'); await btn('Начать путь');
    await shot('o3'); await btn('Хочу лучше понять себя'); await p.waitForTimeout(600);
    await shot('o4'); await btn('Дальше');
    await shot('o5'); await btn('Это про меня');
    await shot('o6'); await p.getByLabel(/Я спокоен/).click(); await shot('o6-picked', true); await btn('Это я');
    await p.waitForTimeout(1200); await shot('o7'); await btn('Войти в Обитель');
    await p.waitForTimeout(2600); await shot('o8'); await btn('Продолжить');
    await shot('o9'); await btn('позже');
    await shot('t1'); await btn('тап по колоде'); await p.waitForTimeout(1300);
    await shot('t2'); await p.waitForTimeout(1300);
    await shot('t3'); await p.locator('textarea').fill('Дедушкин блокнот: потёртая кожа и жёлтые страницы'); await btn('Ответить');
    await shot('t31'); await p.waitForTimeout(1700);
    await shot('t4'); await btn('Дальше');
    await shot('t5'); await btn('Начать игру');

    let cards = 0, guard = 0, opened = 0;
    while (!onbOnly && guard++ < 1200) {
      const s = await st();
      const scr = s.v.scr;
      if (scr === 'table') { if (s.g.done) break; await shot('table-r' + (s.g.r + 1)); await btn(/Вытянуть карту|Продолжить карту/); continue; }
      if (scr === 'draw') { await p.waitForTimeout(1200); await shot('face-' + s.g.cur.id); await btn('Играть'); continue; }
      if (scr === 'trace') { await shot(cards <= 2 ? 'trace-' + cards : 'trace'); await btn(/Следующая карта|Итог раунда/); continue; }
      if (scr === 'story') { await shot('story-' + s.plays[s.v.pi].id + '-' + (s.v.sf || 0)); await btn(/^(Дальше|Готово)$/); continue; }
      if (scr === 'round') {
        await shot('round-' + s.v.ri);
        // после каждого раунда открываем все готовые инсайты (ключи — тестовые, из профиля)
        await tab('Профиль'); await btn('3');
        await tab('Инсайт'); await shot('shelf-r' + s.v.ri, true);
        for (let k = 0; k < 8; k++) {
          const open = p.getByRole('button', { name: /Открыть инсайт/ });
          if (!(await open.count())) break;
          await open.last().click({ force: true }); await p.waitForTimeout(160);
          await shot('insight-' + ++opened, true);
          await btn(/Вклеить в книгу/); await shot('book-' + opened, true);
          await p.getByLabel('Назад').click(); await p.waitForTimeout(130);
        }
        await tab('Я'); continue;
      }
      if (scr !== 'card') throw new Error('неожиданный экран ' + scr);
      const k = await step(); const id = s.g.cur.id, i = s.g.cur.i;
      const name = `card-${id}-${i}-${k.t}`;
      if (k.t === 'scene') { await shot(name); await btn(k.btn); continue; }
      if (k.t === 'result') { await shot(name); await btn(cards % 6 === 0 ? 'Да, показать' : 'Оставить себе'); cards++; continue; }
      if (k.t === 'text') await p.locator('textarea').last().fill(k.ex ? k.ex[cards % k.ex.length] : 'ответ для проверки ' + id + '-' + i);
      if (k.t === 'text3') { const f = p.locator('input'); for (let j = 0; j < 3; j++) await f.nth(j).fill(['тепло', 'поиск', 'ремесло'][j]); }
      if (k.t === 'choice') await btn(k.opts[0]);
      if (k.t === 'magic') { await p.getByRole('button', { name: k.tap, exact: true }).last().click({ force: true }); await p.waitForTimeout(500); }
      if (k.t === 'toggle') { const y = p.getByRole('button', { name: k.yes || 'уже есть', exact: true }), no = p.getByRole('button', { name: k.no || 'пока нет', exact: true }); const c = await y.count(); for (let j = 0; j < c; j++) await (j % 2 ? no : y).nth(j).click(); }
      if (k.t === 'pick') { const w = p.getByTestId('pick'); await w.nth(Math.min(2, (await w.count()) - 1)).click(); }
      await shot(name);
      await btn(k.btn || (k.t === 'confirm' ? 'Да, это моё' : 'Дальше'));
      const after = await st();
      if (after.g.cur && after.g.cur.i === i && after.g.cur.id === id) throw new Error('не прошёл шаг ' + name);
    }
    await shot('table-end', true);
    await tab('Инсайт'); await shot('shelf-end', true);
    await tab('Профиль'); await shot('profile');
    console.log(plat, 'экранов:', n, 'карт сыграно:', cards, 'инсайтов открыто:', opened, errs.length ? 'ошибки: ' + errs.join(' | ') : 'без ошибок');
    if (errs.length) failed++;
  } catch (e) {
    failed++; console.log(plat, 'ОСТАНОВКА:', e.message.split('\n')[0], errs.join(' | '));
    await p.screenshot({ path: join(out, plat, 'ERROR.png') });
  }
  await p.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
