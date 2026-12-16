/** Габил: основная колода 42 · «Путь к себе». Статусы — по комментариям Габила на доске «комнаты» (08–10.12). */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { CARDS } from '../content/cards';
import { go, set, skipOnboarding } from '../state/store';
import { Avatar, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { markDone, useProgress } from './progress';
import { DrawGate } from './Draw';
import { OracleChat } from './OracleChat';
import type { Deck } from './data';

/** карты, которые уже сделаны чатом (по образцу Кинотерапии) */
const CHAT: Record<string, true> = { '01': true };
const BASE_D = { id: 'base-42', h: 'zen', name: 'Путь к себе', promise: '42 карты про всё', m: ['story'], st: 'тест', cards: 42 } as unknown as Deck;

export const BASE_NAME = 'Путь к себе';
type St = 'черновик' | 'исправить' | 'уточнить';
/** без статуса = принята (черновик для теста) */
const FIX: Record<string, [St, string]> = {
  '05': ['исправить', '«бесплатно» → «заботятся от всей души»'],
  '07': ['исправить', '«думаю / говорю / делаю» звучит как приговор; призыв про огни'],
  '08': ['исправить', 'где моё сокровище — нужен знак вопроса'],
  '10': ['исправить', '73 идеи — место рождения идей'],
  '06': ['уточнить', 'коммент «нет своего варианта» — 06 или 09?'],
  '09': ['уточнить', 'коммент «нет своего варианта» — 06 или 09?'],
  '12': ['исправить', 'где твой вопрос — знак вопроса'],
  '13': ['исправить', 'надгробие: мягкий вход «о наследии — при жизни»'],
  '16': ['исправить', 'нет своего варианта, только выбор — обсудить'],
  '17': ['исправить', 'под полную переделку — нет льва'],
  '18': ['исправить', 'показать прошлый ответ (подкаст)'],
  '19': ['исправить', 'Призма на сиденье водителя/пассажира'],
  '20': ['исправить', 'пазл не вставлен, буква имени, «кто дополнит»'],
  '21': ['исправить', 'вещь 1, вещь 2 выделить'],
  '22': ['исправить', 'что подсвечено — неясно'],
  '23': ['исправить', 'бейджик — 3 слова?'],
  '24': ['исправить', 'Токсик из мусорки — кринж'],
  '25': ['исправить', 'книга: чем задело, варианты + свой'],
  '26': ['уточнить', 'коммент «сомнения в формате» — 26, 27 или 28?'],
  '27': ['уточнить', 'коммент «сомнения в формате» — 26, 27 или 28?'],
  '28': ['уточнить', 'коммент «сомнения в формате» — 26, 27 или 28?'],
  '29': ['исправить', 'коммент: «что недавно поняла»'],
  '30': ['исправить', 'инь и ян — ничего нет'],
  '32': ['исправить', 'история из жизни'],
  '33': ['исправить', '«сколько достаточно» — слабо'],
  '36': ['исправить', 'непонятно, кто напишет обо мне'],
  '37': ['исправить', 'марка, тема письма'],
  '40': ['исправить', '«согласен» слабо; откуда тезисы'],
  '41': ['исправить', 'мало вопросов → фильмы так себе; название ок'],
};
const COL: Record<St, string> = { черновик: '#F2C94C', исправить: '#E0703F', уточнить: '#8E8A86' };
export const IDS = Object.keys(CARDS).sort();
export const stOf = (id: string): St => (FIX[id]?.[0] || 'черновик');
export const okCount = () => IDS.filter((id) => stOf(id) === 'черновик').length;

/** открыть карту Паши; кнопка «← Колоды» вернёт сюда */
function play(id: string) {
  markDone('base-42', id);
  (globalThis as Record<string, unknown>).__fromGabil = true;
  skipOnboarding();
  set((x) => { x.g.cur = { id, i: 0, a: { _r: 4242 } } as never; x.v = { tab: 'ya', scr: 'draw' } as never; });
}

export function BaseBanner({ open }: { open: () => void }) {
  return (
    <Pressable onPress={open} style={({ hovered, pressed }: any) => ({ marginTop: S.s3, padding: 14, borderRadius: R.card, borderWidth: 1, borderColor: hovered || pressed ? C.peach : 'rgba(246,234,214,0.18)', backgroundColor: hovered || pressed ? 'rgba(224,112,63,0.14)' : 'rgba(246,234,214,0.05)', transform: [{ translateY: hovered ? -2 : 0 }] })}>
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 11, letterSpacing: 1.2, color: C.text2 }}>ОСНОВНАЯ КОЛОДА · 42</Txt>
      <Txt style={{ fontFamily: F.serif, fontSize: 22, color: C.cream, marginTop: 2 }}>{BASE_NAME}</Txt>
      <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, marginTop: 4 }}>{okCount()} в черновике · {IDS.filter((i) => stOf(i) === 'исправить').length} исправить · {IDS.filter((i) => stOf(i) === 'уточнить').length} уточнить</Txt>
    </Pressable>
  );
}

export function Base42({ close }: { close: () => void }) {
  const prog = useProgress()['base-42'] || [];
  const [chat, setChat] = useState<string | null>(null);
  if (chat === '01') return <DrawGate d={BASE_D} title="Оракул" sub="Одно желание на этот год" close={() => setChat(null)}><OracleChat title="Путь к себе" close={() => setChat(null)} /></DrawGate>;
  const groups: St[] = ['черновик', 'уточнить', 'исправить'];
  return (
    <Screen>
      <Top back={close} kick={'СБОРНАЯ · 42 · ТЕСТ'} />
      <Txt style={{ fontFamily: F.serif, fontSize: 26, color: C.cream }}>{BASE_NAME}</Txt>
      <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, marginTop: 4 }}>Все 42 играются. Пометки — по твоим комментариям на доске.</Txt>
      {groups.map((g) => {
        const ids = IDS.filter((id) => stOf(id) === g);
        return ids.length ? (
          <View key={g} style={{ marginTop: S.s4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: COL[g] }} />
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: C.cream }}>{g === 'черновик' ? 'Принятые' : g === 'исправить' ? 'Под исправление' : 'Уточнить у тебя'} · {ids.length}</Txt>
            </View>
            {ids.map((id) => {
              const c = CARDS[id] as unknown as { title: string; house: HouseId };
              return (
                <Pressable key={id} onPress={() => (CHAT[id] ? setChat(id) : play(id))} style={({ hovered, pressed }: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14, marginBottom: 4, backgroundColor: hovered || pressed ? 'rgba(224,112,63,0.16)' : 'rgba(246,234,214,0.04)', borderWidth: 1, borderColor: hovered || pressed ? C.peach : 'transparent' })}>
                  <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: C.text2, width: 22 }}>{id}</Txt>
                  <Avatar h={c.house} size={26} />
                  <View style={{ flex: 1 }}>
                    <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: C.cream }}>{c.title}{CHAT[id] ? '  · чат' : ''}</Txt>
                    {FIX[id] ? <Txt style={[T.caption, { color: C.text2 }]} numberOfLines={2}>{FIX[id][1]}</Txt> : null}
                  </View>
                  <Txt style={{ fontSize: 16, color: prog.includes(id) ? '#3DD68C' : C.cream }}>{prog.includes(id) ? '✓' : '▶'}</Txt>
                </Pressable>
              );
            })}
          </View>
        ) : null;
      })}
      <View style={{ height: S.s12 }} />
    </Screen>
  );
}

/** плашка «← Колоды» поверх экранов Паши, когда карту открыли из рубрикатора */
export function BackToGabil() {
  if (!(globalThis as Record<string, unknown>).__fromGabil) return null;
  return (
    <Pressable onPress={() => { const g = globalThis as Record<string, unknown>; g.__fromGabil = g.__fromGabil === 'game' ? false : 'base'; go({ scr: 'gabil' } as never); }}
      style={({ hovered }: any) => ({ position: 'absolute', top: 10, right: 10, zIndex: 50, paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill, backgroundColor: hovered ? C.peach : 'rgba(10,10,16,0.82)', borderWidth: 1, borderColor: C.peach })}>
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: C.cream }}>← Колоды</Txt>
    </Pressable>
  );
}
