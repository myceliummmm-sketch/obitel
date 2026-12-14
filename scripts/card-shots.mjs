// Проверка одной или нескольких карт: проходит карту от лица до сторис и собирает все экраны в один лист.
// Запуск: npm run build:os && npm run cards -- 01 02      (нужен Chrome: CHROME_PATH=/путь/к/chrome)
// Результат: snapshots/cards/<id>.png — лист со всеми экранами карты; snapshots/cards/<id>/ — экраны по одному.
import { chromium } from 'playwright';
import { mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page0 = 'file://' + join(root, 'dist-os/obitel-app.html');
const out = join(root, 'snapshots/cards');
const args = process.argv.slice(2);
const plat = args.find((a) => ['ios', 'android', 'web'].includes(a)) || 'ios';
const ids = args.filter((a) => /^\d\d$/.test(a));
if (!ids.length) { console.log('укажите номера карт: npm run cards -- 01 02'); process.exit(1); }

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
let failed = 0;
for (const id of ids) {
  const dir = join(out, id);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const p = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((pl) => { if (pl !== 'web') globalThis.__OBITEL_PREVIEW = pl; }, plat);
  await p.route(/^https?:/, (r) => r.abort());
  await p.goto(page0);
  let n = 0;
  const shot = async (name) => {
    await p.waitForTimeout(420); await p.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '.png') });
    // OBJ=1: каждый нарисованный предмет карты на экране — отдельной картинкой в snapshots/cards/<id>/obj/
    if (process.env.OBJ) {
      const els = p.locator('[data-testid^="cobj-"]'); const c = await els.count();
      for (let j = 0; j < c; j++) {
        const el = els.nth(j); const m = (await el.getAttribute('data-testid')).slice(5);
        if (!(await el.isVisible())) continue;
        mkdirSync(join(dir, 'obj'), { recursive: true });
        await el.screenshot({ path: join(dir, 'obj', String(n).padStart(2, '0') + '-' + name + '-' + m + (c > 1 ? '-' + j : '') + '.png') }).catch(() => {});
      }
    }
  };
  const btn = async (t) => { await p.getByRole('button', { name: t, exact: true }).last().click({ force: true }); await p.waitForTimeout(140); };
  const st = () => p.evaluate(() => globalThis.ObitelApp.state());
  const step = () => p.evaluate(() => globalThis.ObitelApp.step());
  try {
    await p.waitForFunction(() => globalThis.ObitelApp, null, { timeout: 15000 });
    // заставка с живым лого держится ~3 с — ждём, пока её уберут
    await p.waitForFunction(() => !document.getElementById('obitel-splash'), null, { timeout: 15000 });
    const ok = await p.evaluate((x) => globalThis.ObitelApp.play(x), id);
    if (!ok) throw new Error('нет карты ' + id);
    await p.waitForTimeout(1500); await shot('face'); await btn('Играть');
    let guard = 0;
    while (guard++ < 40) {
      const s = await st();
      if (s.v.scr !== 'card') break;
      const k = await step(); const i = s.g.cur.i;
      const name = `${i}-${k.t}`;
      if (k.t === 'scene') { await shot(name); await btn(k.btn); continue; }
      if (k.t === 'result') { await shot(name); await btn('Да, показать'); continue; }
      if (k.t === 'text') { await p.locator('textarea').last().fill(k.ex ? k.ex[0] : 'ответ для проверки ' + id + '-' + i); }
      if (k.t === 'text3') { const f = p.locator('input'); for (let j = 0; j < 3; j++) await f.nth(j).fill(['тепло', 'поиск', 'ремесло'][j]); }
      if (k.t === 'choice') await btn(k.opts[0]);
      if (k.t === 'magic') {
        // шаг «без слов»: зажать и держать; кадр посередине — предмет крупнее и дрожит
        await shot(name + '-before');
        const box = await p.getByRole('button', { name: k.tap, exact: true }).last().boundingBox();
        await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await p.mouse.down(); await p.waitForTimeout(650);
        await p.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '-hold.png') });
        await p.waitForTimeout(800); await p.mouse.up(); await p.waitForTimeout(700);
      }
      if (k.t === 'toggle') { const y = p.getByRole('button', { name: k.yes || 'уже есть', exact: true }), no = p.getByRole('button', { name: k.no || 'пока нет', exact: true }); const c = await y.count(); for (let j = 0; j < c; j++) await (j % 2 ? no : y).nth(j).click(); }
      if (k.t === 'pick') { const w = p.getByTestId('pick'); if (await w.count()) await w.nth(Math.min(2, (await w.count()) - 1)).click(); }
      await shot(name);
      await btn(k.btn || (k.t === 'confirm' ? 'Да, это моё' : 'Дальше'));
      const after = await st();
      if (after.g.cur && after.g.cur.i === i) throw new Error('не прошёл шаг ' + name);
    }
    for (let f = 0; f < 3; f++) { await shot('story-' + (f + 1)); await btn(f < 2 ? 'Дальше' : 'Готово'); }
    await shot('trace');
    // лист со всеми экранами
    const files = readdirSync(dir).filter((x) => x.endsWith('.png')).sort();
    const sheet = await browser.newPage({ viewport: { width: 8 + 5 * 242, height: 8 + Math.ceil(files.length / 5) * 510 } });
    writeFileSync(join(dir, 'sheet.html'), '<body style="margin:0;background:#8a8478;display:flex;flex-wrap:wrap;gap:8px;padding:8px;font:11px sans-serif;color:#111">' + files.map((x) => `<div><img src="${x}" width="234"><br>${x}</div>`).join(''));
    await sheet.goto('file://' + join(dir, 'sheet.html'));
    await sheet.waitForTimeout(300);
    await sheet.screenshot({ path: join(out, id + '.png') });
    await sheet.close();
    console.log(id, 'экранов:', n, errs.length ? 'ошибки: ' + errs.join(' | ') : 'без ошибок', '→ snapshots/cards/' + id + '.png');
    if (errs.length) failed++;
  } catch (e) {
    failed++; console.log(id, 'ОСТАНОВКА:', e.message.split('\n')[0], errs.join(' | '));
    await p.screenshot({ path: join(dir, 'ERROR.png') });
  }
  await p.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
