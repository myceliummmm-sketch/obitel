/** Габил: рубрикатор колод и механик. Данные правит Claude по голосу Габила. */
import type { HouseId } from '../theme';

export type Mech = { id: string; name: string; does: string; sec: string; where: 'колода' | 'комната' | 'обе'; io?: [string, string, string] };
export const MECHS: Mech[] = [
  { id: 'chat', name: 'Псевдочат', does: 'Герой пишет — отвечаешь кнопками, своё писать не надо', sec: '1–2 мин', where: 'колода', io: ['Реплика героя', 'Ты отвечаешь кнопкой', 'Ответ героя под твой выбор'] },
  { id: 'myth', name: 'Правда или миф', does: 'Тап «правда / миф» — карта переворачивается, факт', sec: '30 с', where: 'колода', io: ['Утверждение', 'Тап: правда или миф', 'Разворот карты: факт и источник'] },
  { id: 'who', name: 'Угадай, кто', does: 'Фраза + 3 роли, тап — история', sec: '1–1,5 мин', where: 'колода', io: ['Цитата или поступок + 3 подписанные роли', 'Угадываешь, кто это', 'История человека, о которой не знал'] },
  { id: 'ritual', name: 'Ритуал', does: 'Держишь круг: дыхание или действие сейчас', sec: '1 мин', where: 'колода', io: ['Одно действие на сейчас', 'Держишь круг и делаешь', '«Беру на сегодня» — вечером вопрос, как прошло'] },
  { id: 'puzzle', name: 'Головоломка', does: 'Расставь по порядку, неверное не встаёт', sec: '1 мин', where: 'колода', io: ['3–5 кусочков вразнобой', 'Расставляешь, неверное не встаёт', 'Собранная схема: понял, как устроено'] },
  { id: 'sign', name: 'Твой знак', does: '3 вопроса → печать-результат', sec: '1,5 мин', where: 'обе', io: ['3 коротких вопроса', 'Каждый ответ сдвигает стрелку', 'Печать: твой тип / знак'] },
  { id: 'exp', name: 'Эксперимент', does: 'Голосуешь — видишь, как ответили другие', sec: '30 с', where: 'колода', io: ['Вопрос всем', 'Голосуешь', 'Как ответили другие + что говорит наука'] },
  { id: 'mirror', name: 'Зеркало', does: 'Выбираешь своё состояние — ответ под него', sec: '1 мин', where: 'колода', io: ['«Что у тебя сейчас?» — 3–4 состояния', 'Выбираешь своё', 'Ответ ровно под тебя: фильм, приём, мысль'] },
  { id: 'post', name: 'Открытка', does: 'Выбираешь варианты — собирается сторис', sec: '1 мин', where: 'колода', io: ['Начало открытки', 'Собираешь из вариантов', 'Сторис-карточка с твоими словами'] },
  { id: 'co', name: 'Соавтор', does: 'Дописываешь выбором — газета или постер', sec: '1,5 мин', where: 'колода', io: ['Начало истории или газеты', 'Дописываешь выбором', 'Постер / газета, где ты соавтор'] },
  { id: 'bridge', name: 'Мост', does: 'Ответил — вопрос улетает другу, ответы рядом', sec: '30 с', where: 'колода', io: ['Вопрос', 'Отвечаешь — вопрос улетает другу', 'Ваши ответы рядом'] },
  { id: 'swipe', name: 'Свайп-решения', does: '20 свайпов как в Reigns, концовки', sec: '10 мин', where: 'комната', io: ['Ситуация-решение', 'Свайп влево / вправо, 20 раз', 'Одна из 11 концовок'] },
  { id: 'memo', name: 'Мемори', does: 'Простая игра на память в шкуре героев', sec: '1–2 мин', where: 'обе', io: ['Рубашки героев', 'Открываешь пары', 'Собранная пара → факт о герое'] },
];
export const MECH = Object.fromEntries(MECHS.map((m) => [m.id, m]));

export type Status = 'идея' | 'черновик' | 'тест' | 'готово';
export type Deck = { id: string; h: HouseId; name: string; ask?: boolean; promise: string; m: string[]; st: Status; cards: number; paid?: boolean };

export const DECKS: Deck[] = [
  { id: 'zen-practice', h: 'zen', name: 'Духовные практики', promise: 'Одна практика прямо сейчас — и чувствуешь разницу', m: ['ritual', 'myth', 'chat'], st: 'черновик', cards: 2 },
  { id: 'zen-rel', h: 'zen', name: 'Взаимо\u00ADотношения', promise: 'Живой ответ близкого рядом с твоим', m: ['bridge'], st: 'идея', cards: 6 },
  { id: 'zen-feel', h: 'zen', name: 'Чувства', promise: 'Смешай два простых чувства — получи сложное', m: ['puzzle'], st: 'идея', cards: 0, paid: true },
  { id: 'zen-burn', h: 'zen', name: 'Не выгори', promise: 'Проверить себя и взять один приём отдыха', m: ['sign', 'ritual'], st: 'идея', cards: 0 },
  { id: 'zen-eyes', h: 'zen', name: 'Другие глаза', promise: 'Как мир видят нейроотличные — изнутри', m: ['myth'], st: 'идея', cards: 0 },
  { id: 'zen-detox', h: 'zen', name: 'Digital Detox', promise: 'Вернуть часы, которые съедает экран', m: ['ritual', 'exp'], st: 'идея', cards: 2 },

  { id: 'ever-ideas', h: 'ever', name: 'Идеи из мира', ask: true, promise: 'Идеи рождаются из любопытства к миру', m: ['who', 'ritual'], st: 'идея', cards: 2 },
  { id: 'ever-soul', h: 'ever', name: 'Дело по душе', promise: 'Смелость начать своё — для людей и для себя', m: ['exp'], st: 'идея', cards: 2 },
  { id: 'ever-disc', h: 'ever', name: 'Открытия', promise: 'Как люди находили то, что меняло мир', m: ['myth'], st: 'идея', cards: 0 },
  { id: 'ever-2036', h: 'ever', name: 'Вести из 2036', promise: 'Сегодняшняя новость глазами 2036 года', m: ['exp', 'myth', 'chat'], st: 'черновик', cards: 6 },
  { id: 'ever-light', h: 'ever', name: 'Маяки', promise: 'Люди мирового уровня, на которых стоит подписаться', m: ['who'], st: 'идея', cards: 0 },
  { id: 'ever-nature', h: 'ever', name: 'Природа удивляет', promise: 'Факт о природе, после которого смотришь иначе', m: ['myth'], st: 'идея', cards: 0 },

  { id: 'virg-kino', h: 'virgilia', name: 'Кинотерапия', promise: 'Фильм, который попал в твоё состояние', m: ['mirror', 'who', 'myth', 'chat'], st: 'черновик', cards: 6 },
  { id: 'virg-story', h: 'virgilia', name: 'Искусство сторител\u00ADлинга', promise: 'Рассказать о себе так, чтобы слушали', m: ['co', 'post'], st: 'идея', cards: 2 },
  { id: 'virg-num', h: 'virgilia', name: 'Нумерология', promise: 'Проверить на себе: работает или нет', m: ['exp'], st: 'идея', cards: 0 },
  { id: 'virg-wise', h: 'virgilia', name: 'Простая мудрость', promise: 'Одна мысль великого человека — на сегодня', m: ['who', 'chat'], st: 'черновик', cards: 2 },
  { id: 'virg-art', h: 'virgilia', name: 'Мастерская', ask: true, promise: 'За минуту родилось что-то твоё', m: ['co'], st: 'идея', cards: 0 },
  { id: 'virg-comedy', h: 'virgilia', name: 'Твоя комедия', promise: 'С улыбкой: где застреваешь — по Данте', m: ['sign'], st: 'идея', cards: 6 },

  { id: 'fen-magnet', h: 'fenix', name: 'Магнит', ask: true, promise: 'Чем ты притягиваешь людей — без манипуляций', m: ['sign', 'ritual'], st: 'идея', cards: 2 },
  { id: 'fen-ash', h: 'fenix', name: 'Из пепла', promise: 'История провала и камбэка', m: ['who'], st: 'идея', cards: 0 },
  { id: 'fen-film', h: 'fenix', name: 'Фильм про себя', promise: 'Твой путь героя кадр за кадром', m: ['post'], st: 'идея', cards: 0 },
  { id: 'fen-tests', h: 'fenix', name: 'Твой знак: тесты', promise: 'Короткие тесты по известным моделям', m: ['sign'], st: 'идея', cards: 0 },

  { id: 'tox-traps', h: 'toxic', name: 'Ловушки мозга', promise: 'Знать свою ловушку и ловить её на лету', m: ['myth', 'who', 'ritual', 'chat'], st: 'черновик', cards: 6 },
  { id: 'tox-truth', h: 'toxic', name: 'Отличи правду', ask: true, promise: 'Критическое мышление: что проверишь первым', m: ['myth'], st: 'идея', cards: 2 },
  { id: 'tox-dil', h: 'toxic', name: 'Дилеммы', promise: 'Дилемма без правильного ответа — и как ответили другие', m: ['exp'], st: 'идея', cards: 0 },
  { id: 'tox-who', h: 'toxic', name: 'Кто говорит?', promise: 'Угадай, кто в тебе говорит — Ребёнок, Родитель, Взрослый', m: ['who'], st: 'идея', cards: 0 },

  { id: 'pri-prod', h: 'prisma', name: 'Здоровая продук\u00ADтивность', promise: 'Делать меньше, но точнее', m: ['myth', 'ritual'], st: 'идея', cards: 2 },
  { id: 'pri-habit', h: 'prisma', name: 'Базовые привычки', promise: 'Одна крошечная привычка на месяц', m: ['ritual'], st: 'идея', cards: 2 },
  { id: 'pri-dec', h: 'prisma', name: 'Решения', promise: 'Что ты откладываешь — и один шаг', m: ['mirror'], st: 'идея', cards: 0 },

  { id: 'tech-ai', h: 'tech', name: 'ЧЕЛОВЕК + ИИ', promise: 'Нейронка — помощник, руль у тебя', m: ['who'], st: 'идея', cards: 2 },
];

export const HERO_ORDER: HouseId[] = ['zen', 'ever', 'virgilia', 'fenix', 'toxic', 'prisma', 'tech'];
export const HERO_NAME: Record<HouseId, string> = { zen: 'Зен', ever: 'Эвер', virgilia: 'Вергилия', fenix: 'Феникс', toxic: 'Токсик', prisma: 'Призма', tech: 'Техножрец' };
