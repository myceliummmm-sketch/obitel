// Собирает веб-версию в один файл dist-os/obitel-app.html для вкладки app в Обитель OS.
// Сначала: npm run build:web (expo export). Этот файл — та же веб-сборка, только скрипт встроен в страницу.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
let html = readFileSync(join(dist, 'index.html'), 'utf8');

html = html.replace(/<script src="\/(_expo\/static\/js\/web\/[^"]+\.js)" defer><\/script>/g, (_m, p) => {
  const js = readFileSync(join(dist, p), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script>${js}</script>`;
});
// favicon и прочие абсолютные ссылки внутри OS не нужны
html = html.replace(/<link rel="icon"[^>]*>/, '');
// тёмный фон до загрузки, чтобы не мелькало белым
html = html.replace('</style>', '  html,body{background:#0d0d0d}\n    </style>');
// заставка: живой знак (assets/brand/obitel-logo-animated.svg) рисуется, пока грузится приложение; App.tsx её прячет
const logo = readFileSync(join(root, 'assets/brand/obitel-logo-animated.svg'), 'utf8')
  .replace(/<rect width="240" height="240" fill="#1f1733"\/>/, '')
  .replace('<svg ', '<svg width="240" height="240" ');
const splash = `<div id="obitel-splash" style="position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#0d0d0d;transition:opacity .45s ease">${logo}</div>`;
html = html.replace(/<body([^>]*)>/, (m) => m + splash);

if (/src="\//.test(html) || /href="\//.test(html)) throw new Error('в сборке остались внешние ссылки');
const left = readdirSync(join(dist, '_expo/static/js/web')).length;
// --site: сборка для сайта (картинки уже лежат файлами в dist-site/a/), иначе — один файл для OS
const site = process.argv.includes('--site');
const out = site ? 'dist-site/index.html' : 'dist-os/obitel-app.html';
if (site && /data:image\/[a-z+]+;base64,[A-Za-z0-9+/]{2000}/.test(html)) throw new Error('для сайта картинки должны быть файлами: запусти через npm run build:site');
mkdirSync(join(root, dirname(out)), { recursive: true });
writeFileSync(join(root, out), html);
console.log(out, Math.round(html.length / 1024) + ' КБ', `(${left} бандл)`);
