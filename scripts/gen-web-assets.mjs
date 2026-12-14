// Генерирует src/assets/index.web.ts: те же шрифты и картинки, встроенные как data URI.
// Запуск: npm run assets:web (делается автоматически перед веб-сборкой).
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// OBITEL_ASSETS=files — для сайта: картинки не встраиваются, а кладутся файлами в dist-site/a/
// и грузятся, только когда экран их показывает. Шрифты всегда встроены (без мигания текста).
const FILES = process.env.OBITEL_ASSETS === 'files';
const outA = join(root, 'dist-site/a');
if (FILES) { rmSync(outA, { recursive: true, force: true }); mkdirSync(outA, { recursive: true }); }
const uri = (rel, mime) => {
  const buf = readFileSync(join(root, rel));
  if (!FILES || mime.startsWith('font/')) return `data:${mime};base64,` + buf.toString('base64');
  const name = rel.replace(/^assets\//, '').replace(/\//g, '_').replace(/(\.\w+)$/, '.' + createHash('md5').update(buf).digest('hex').slice(0, 8) + '$1');
  copyFileSync(join(root, rel), join(outA, name));
  return 'a/' + name;
};

const fonts = {
  'Cormorant-SemiBold': 'CormorantGaramond-SemiBold', 'Cormorant-Medium': 'CormorantGaramond-Medium',
  'Cormorant-MediumItalic': 'CormorantGaramond-MediumItalic', 'Manrope-Medium': 'Manrope-Medium',
  'Manrope-SemiBold': 'Manrope-SemiBold', 'Manrope-ExtraBold': 'Manrope-ExtraBold', Neucha: 'Neucha-Regular',
};
const houses = ['zen', 'ever', 'prisma', 'tech', 'virgilia', 'fenix', 'toxic'];

let out = `// СГЕНЕРИРОВАНО scripts/gen-web-assets.mjs — не править руками.\n`;
out += `import type { ImageSourcePropType } from 'react-native';\nimport type { HouseId } from '../theme';\n\n`;
out += `export const FONTS = {\n` + Object.entries(fonts).map(([k, f]) => `  '${k}': '${uri(`assets/fonts/${f}.ttf`, 'font/ttf')}',`).join('\n') + `\n};\n\n`;
out += `type HeroImgs = { po: ImageSourcePropType; av: ImageSourcePropType; fl: ImageSourcePropType };\n`;
out += `export const HERO: Record<HouseId, HeroImgs> = {\n` + houses.map((h) =>
  `  ${h}: { ` + ['po', 'av', 'fl'].map((k) => `${k}: { uri: '${uri(`assets/img/${h}-${k}.webp`, 'image/webp')}' }`).join(', ') + ` },`).join('\n') + `\n};\n\n`;
out += `export const NOISE: ImageSourcePropType = { uri: '${uri('assets/img/noise.png', 'image/png')}' };\n`;
// иллюстрации: assets/art/cover.webp и assets/art/card-NN.webp
const artDir = join(root, 'assets/art');
const art = existsSync(artDir) ? readdirSync(artDir).filter((f) => f.endsWith('.webp')).sort() : [];
out += `\nexport const ART: { cover?: ImageSourcePropType; cards: Record<string, ImageSourcePropType>; stick: Record<string, ImageSourcePropType>; obj: Record<string, ImageSourcePropType>; books: Record<string, ImageSourcePropType>; t0: Record<string, ImageSourcePropType>; full: Record<string, ImageSourcePropType>; parts: Record<string, ImageSourcePropType>; room: Record<string, ImageSourcePropType> } = {\n`;
if (art.includes('cover.webp')) out += `  cover: { uri: '${uri('assets/art/cover.webp', 'image/webp')}' },\n`;
out += `  cards: {\n` + art.filter((f) => /^card-\d\d\.webp$/.test(f)).map((f) => `    '${f.slice(5, 7)}': { uri: '${uri('assets/art/' + f, 'image/webp')}' },`).join('\n') + `\n  },\n`;
// стикеры сцены (герой + предмет без фона) и предметы шага без слов: assets/art/stick-NN.webp, obj-NN.webp, obj-NN-b.webp (после касания)
const kind = (re) => art.filter((f) => re.test(f));
const key = (f) => f.replace(/^(stick|obj|book|t0|full|part|room)-/, '').replace('.webp', '');
const KINDS = [['stick', /^stick-\d\d\.webp$/], ['obj', /^obj-\d\d(-b)?\.webp$/], ['books', /^book-[a-z]+\.webp$/], ['t0', /^t0-[a-z]+\.webp$/], ['full', /^full-[a-z]+\.webp$/], ['parts', /^part-[0-9a-z-]+\.webp$/], ['room', /^room-[0-9a-z-]+\.webp$/]];
// картинки кадров комнат: assets/art/room-ktoya-1-06.webp → ART.room['ktoya-1-06'] (без файла — заглушка в коде)
for (const [name, re] of KINDS) {
  out += `  ${name}: {\n` + kind(re).map((f) => `    '${key(f)}': { uri: '${uri('assets/art/' + f, 'image/webp')}' },`).join('\n') + `\n  },\n`;
}
out += `};\n`;
writeFileSync(join(root, 'src/assets/index.web.ts'), out);
// и тот же список — в нативный src/assets/index.ts (между метками ART-STICK)
const nat = join(root, 'src/assets/index.ts');
const blk = KINDS.map(([name, re]) => {
  return `  ${name}: {\n` + kind(re).map((f) => `    '${key(f)}': require('../../assets/art/${f}'),\n`).join('') + `  },\n`;
}).join('');
const src = readFileSync(nat, 'utf8').replace(/(\/\/ ART-STICK-START[^\n]*\n)[\s\S]*?(  \/\/ ART-STICK-END)/, `$1${blk}$2`);
writeFileSync(nat, src);
console.log('src/assets/index.web.ts', Math.round(out.length / 1024) + ' КБ');
