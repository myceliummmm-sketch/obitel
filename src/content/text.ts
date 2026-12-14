/** Текстовые помощники контента: род игрока, сокращения, падежи */
export type Gender = 'm' | 'f' | 'n';

/**
 * Род в текстах карт:
 *  {а}            → '' / 'а' / '(а)'
 *  {первым|первой} → первым / первой / первым/первой
 */
export function tx(s: string, g: Gender): string {
  return s
    .replace(/\{([^{}|<>]+)\|([^{}<>]+)\}/g, (_m, a: string, b: string) => (g === 'm' ? a : g === 'f' ? b : a + '/' + b))
    .replace(/\{([^{}|<>]{1,4})\}/g, (_m, a: string) => (g === 'm' ? '' : g === 'f' ? a : '(' + a + ')'));
}

export const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function short(s: string | undefined, n = 26): string {
  const t = String(s || '').trim().replace(/\s+/g, ' ');
  return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t;
}

export function hash(s: string): number {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export function ctxGen(c: string | undefined): string {
  const m: Record<string, string> = { 'моя неделя': 'твоей недели', 'моя работа': 'твоей работы', 'мои отношения': 'твоих отношений', 'мой год': 'твоего года' };
  return m[String(c)] || '«' + String(c || '') + '»';
}

/** Короткое имя вещи из ответа на карту 0: «Дедушкин блокнот: …» → «дедушкин блокнот» */
export function itemName(s: string): string {
  let seg = String(s || '').trim().split(/[:,.;—–(\n]/)[0].trim();
  const w = seg.split(/\s+/);
  seg = w.length > 2 ? w.slice(0, 2).join(' ') : seg;
  return seg.toLowerCase() || 'вещь';
}

export function today(): string {
  const d = new Date();
  return d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0');
}

export function plural(n: number, one: string, few: string, many: string): string {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
}
