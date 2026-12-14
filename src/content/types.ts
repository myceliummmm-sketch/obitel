/**
 * Карта — это данные. Экран хода собирается из шагов, предмет рисуется в src/objects/cards.
 * Тексты — с доски Miro («Колода 42», последние варианты Д / Д2 / Е, стиль «Ночной сад v2»).
 * В тексте: <em>слово</em> — акцентное слово, {а} и {первым|первой} — род игрока (content/text.ts).
 */
import type { HouseId } from '../theme';

export type Answers = {
  [k: string]: string | string[] | boolean | number | undefined;
  have?: string[];
  /** случайное число 0–9999, выпадает при вытягивании карты: для жребия (какой вопрос выпал) */
  _r?: number;
  /** шаг без слов сделан */
  _mg?: boolean;
};

type Q = string | ((a: Answers) => string);

/** Общее для шагов с вопросом */
type Ask = {
  /** плашка шага: «1 из 2 · желание» */
  pill: string;
  q: Q;
  hint?: string;
  /** мелкая приписка под вопросом: «вопрос выпал случайно — 1 из 11» */
  note?: string;
  /** подпись главной кнопки, по умолчанию «Дальше» */
  btn?: string;
  /** показать предмет карты над полем: ответ пишется прямо на нём */
  obj?: boolean;
  /** ответ видит только игрок */
  priv?: boolean;
};

export type Step =
  /** сцена: герой говорит line, hook — завязка, btn — первое действие */
  | { t: 'scene'; hook: string; line: string; btn: string }
  /** ответ своими словами. label — подпись поля («Оракул, хочу —»), ex — подсказки-чипы */
  | (Ask & { t: 'text'; k: string; label: string; ex?: string[]; max?: number })
  /** три коротких слова в одну строку */
  | (Ask & { t: 'text3'; k: [string, string, string] })
  /** выбор одного варианта; own — можно вписать своё */
  | (Ask & { t: 'choice'; k: string; opts: string[]; own?: boolean })
  /** шаг без слов: один тап по предмету. tap — подпись подсказки, after — что произошло */
  | { t: 'magic'; pill: string; tap: string; after: string; btn?: string }
  /** поворот: для каждого ответа «уже есть / пока нет» (или свои подписи yes/no) */
  | (Ask & { t: 'toggle'; k: 'have'; items: (a: Answers) => [string, string][]; yes?: string; no?: string })
  /** подтверждение слова, которое сложила игра (a.word) */
  | { t: 'confirm'; pill: string; btn?: string }
  /** тап по слову в собственной фразе */
  | (Ask & { t: 'pick'; k: string })
  /** итог: предмет в готовом виде и сводка */
  | { t: 'result'; after?: string };

export type Story = {
  /** кадр 1 «цимус»: «Загадал{а} Оракулу одно желание.» */
  tease: string;
  /** кадр 2 «моё»: «Моя записка» */
  mine: string;
  /** кадр 3 «твоя очередь»: «А что загадаешь ты?» */
  dare: string;
  /** кнопка кадра 3: «Загадать своё» */
  cta: string;
  /** печать на кадре 2: «желание принято» */
  seal?: string | ((a: Answers) => string);
  /** подпись предмета в шапке кадра, по умолчанию — card.object */
  kick?: string;
};

export type Card = {
  id: string;
  title: string;
  house: HouseId;
  /** предмет из жизни: «записка с желанием» */
  object: string;
  /** по какому критерию герой оценивает ответ */
  criterion: string;
  /** глубокая карта: по умолчанию остаётся у игрока */
  deep?: boolean;
  steps: Step[];
  /** строки итога: [подпись, ответ] */
  summary: (a: Answers) => [string, string][];
  /** главный ответ карты (для оценки и сторис) */
  main: (a: Answers) => string;
  /** строка героя в итоге раунда */
  line: (a: Answers) => string;
  /** разбор героя в инсайте: [цитата игрока, что видит герой] */
  read: (a: Answers) => [string, string];
  story: Story;
};

export const s = (a: Answers, k: string) => String(a[k] ?? '');
export const haveCount = (a: Answers) => (a.have || []).filter((x) => x === 'y').length;
