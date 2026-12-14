// Проверка эпизода 2 «Духи чувств»: снимает каждый кадр (с заполненными ответами) и проходит руками ключевые механики.
// Запуск: npm run build:os && node scripts/emo-shots.mjs [390x844]
// Результат: snapshots/emo/<размер>/NN-<кадр>.png
import { chromium } from 'playwright';
import { mkdirSync, rmSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const size = process.argv.slice(2).find((a) => /^\d+x\d+$/.test(a)) || '390x844';
const [W, H] = size.split('x').map(Number);
const dir = join(root, 'snapshots/emo', size);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const ids = [...readFileSync(join(root, 'src/content/rooms/emo.ts'), 'utf8').matchAll(/\{ id: '([0-9m-]+)', t: '/g)].map((m) => m[1]);

const ANS = { guess: [0, 0, 1, 0, 2, 0, 0, 0], often: 'joy', rare: 'anger', ladder: { anger: 0, fear: 1, joy: 2 }, ladderOk: { anger: true, fear: true, joy: false }, story: { toxic: true, fenix: false, prisma: true, zen: true, ever: true }, you: 0, gift: 5, ms: [2100, 3400, 1800] };
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
p.setDefaultTimeout(8000);
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.route(/^https?:/, (r) => r.abort());
await p.goto('file://' + join(root, 'dist-os/obitel-app.html'));
await p.waitForFunction(() => globalThis.ObitelApp, null, { timeout: 20000 });
await p.waitForFunction(() => !document.getElementById('obitel-splash'), null, { timeout: 20000 });
await p.evaluate(() => { globalThis.ObitelApp.reset(); globalThis.ObitelApp.room('1-01', { done: true, res: { name: 'Зодчий Горизонта', meta: 'Дальновидность', like: 'virgilia' } }); });
await p.evaluate(() => { const s = globalThis.ObitelApp.state(); s.p.g = 'm'; });
const at = () => p.evaluate(() => globalThis.ObitelApp.state().rooms.emo?.at);
/** открыть все реплики кадра, но не уйти с него: если последний тап увёл дальше — открыть кадр заново и тапнуть на один раз меньше */
const tapAll = async (id, max = 6) => {
  let k = 0;
  for (; k < max; k++) {
    const b = p.getByText('тап — дальше', { exact: true });
    if (!(await b.count())) return;
    try { await b.first().click(); } catch (e) { errs.push(`${id}: тап не нажался (${e.message.split('\n')[0]})`); return; }
    await p.waitForTimeout(700);
    if ((await at()) !== id) break;
  }
  if ((await at()) === id) return;
  await p.evaluate((id) => globalThis.ObitelApp.emo(id), id); await p.waitForTimeout(400);
  for (let j = 0; j < k; j++) { await p.getByText('тап — дальше', { exact: true }).first().click(); await p.waitForTimeout(700); }
};
let n = 0;
for (const id of ids) {
  const a = id.startsWith('1-') && id !== '1-16' ? { guess: [], ladder: {}, ladderOk: {}, story: {}, ms: [] } : ANS;
  await p.evaluate(([id, a]) => globalThis.ObitelApp.emo(id, { a, done: false }), [id, a]);
  await p.waitForTimeout(400);
  await tapAll(id);
  await p.waitForTimeout(3200);
  n++;
  await p.screenshot({ path: join(dir, `${String(n).padStart(2, '0')}-${id}.png`) });
}
/* руками: угадай (промах → подсказка → верно), лесенка, история */
await p.evaluate(() => globalThis.ObitelApp.emo('2-02', { a: { guess: [], ladder: {}, ladderOk: {}, story: {}, ms: [] } }));
await p.waitForTimeout(1200);
await p.getByLabel('Гнев', { exact: true }).click(); await p.waitForTimeout(2500);
await p.screenshot({ path: join(dir, 'x1-guess-miss.png') });
await p.getByLabel('Радость', { exact: true }).click(); await p.waitForTimeout(1500);
await p.screenshot({ path: join(dir, 'x2-guess-ok.png') });
await p.evaluate(() => globalThis.ObitelApp.emo('2-10', { a: { guess: [], ladder: {}, ladderOk: {}, story: {}, ms: [] } }));
await p.waitForTimeout(1000);
for (const w of ['раздражение', 'гнев', 'ярость']) { await p.getByLabel(w, { exact: true }).click(); await p.waitForTimeout(300); }
await p.waitForTimeout(1500);
await p.getByLabel('обычно', { exact: true }).click(); await p.waitForTimeout(800);
await p.screenshot({ path: join(dir, 'x3-ladder.png') });
await p.evaluate(() => globalThis.ObitelApp.emo('2-21', { a: { guess: [], ladder: {}, ladderOk: {}, story: {}, ms: [] } }));
await p.waitForTimeout(800); await tapAll('2-21'); await p.waitForTimeout(800);
await p.getByLabel('облегчение', { exact: true }).click(); await p.waitForTimeout(900);
await p.screenshot({ path: join(dir, 'x4-story-miss.png') });
await p.getByLabel('светлая грусть', { exact: true }).click(); await p.waitForTimeout(4500);
await p.screenshot({ path: join(dir, 'x5-story-ok.png') });
console.log(`кадров: ${n}`, errs.length ? '\nошибки:\n' + errs.join('\n') : 'без ошибок');
await browser.close();
