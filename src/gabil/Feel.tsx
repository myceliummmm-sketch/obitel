/** Габил: колода «Чувства» — угадайка из комнаты «Духи чувств» (карты и механика Паши): 8 простых + 28 сложных. */
import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F, S } from '../theme';
import { EMO, EMO_BY, ME, MINE, oppHint, type EmoId } from '../content/rooms/emo';
import { COMPLEX, FORCES } from '../content/emoDeck';
import { CardGlow, Chips, ComplexBack, ComplexFront, DropGrid, Hint, LoseStamp, PickGlow, PlayCard, Q, SimpleFront, Tries, useCardSize } from '../screens/Emo';
import { Button, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { doneOf, markDone } from './progress';

export type Item = { kind: 'simple'; id: EmoId } | { kind: 'complex'; i: number };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const ITEMS_N = EMO.length + COMPLEX.length;
const deal = (): Item[] => [...mix(EMO.map((e) => ({ kind: 'simple' as const, id: e.id }))), ...mix(COMPLEX.map((_, i) => ({ kind: 'complex' as const, i })))];

export function Simple({ id, done }: { id: EmoId; done: () => void }) {
  const e = EMO_BY[id];
  const { W, cw, ch } = useCardSize(1.05, 0.36);
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [mine, setMine] = useState<number | undefined>();
  const pick = (x: EmoId) => {
    if (res != null) return;
    if (x === id) { setRes(miss.length ? 1 : 0); return; }
    setFlash([x]); setTimeout(() => setFlash([]), 650);
    const m = [...miss, x]; setMiss(m);
    if (m.length >= 3) setTimeout(() => setRes(2), 450);
  };
  const open = res != null;
  const last = miss[miss.length - 1];
  const hint = open ? (res === 2 ? `Попытки закончились. Это ${e.name.toLowerCase()}.` : 'Точно. Цвет растёкся по карте.') : last ? `Не «${EMO_BY[last].name}». ${oppHint(id)}` : '';
  return (
    <Shell2 foot={open ? <Button title="Готово" disabled={mine == null} onPress={done} /> : undefined}>
      {open ? null : <Tries left={3 - miss.length} />}
      <View style={{ alignSelf: 'center' }}>
        <PlayCard w={cw} h={ch} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog={!open} open={open}
          trace={mine != null ? MINE[mine] : undefined} front={<SimpleFront e={e} lit={open && res !== 2} w={cw} />} />
        <CardGlow tone={res === 2 ? null : res != null ? 'ok' : miss.length ? 'bad' : null} n={miss.length} />
        {res === 2 ? <LoseStamp /> : null}
      </View>
      {hint ? <Hint t={hint} ok={open && res !== 2} /> : null}
      <Q t={open ? 'Как это чувство живёт в тебе?' : 'Какое это чувство?'} />
      {open
        ? <Chips opts={MINE} value={mine} color={e.color} onPick={setMine} />
        : <PickGlow on={!miss.length}><DropGrid W={W - 8} bad={miss} flash={flash} onTap={pick} /></PickGlow>}
    </Shell2>
  );
}

function Complex({ i, done }: { i: number; done: () => void }) {
  const c = COMPLEX[i];
  const { W, cw, ch } = useCardSize(1.1);
  const color = EMO_BY[c.mix[0]].color;
  const [pick, setPick] = useState<EmoId[]>([]);
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState('');
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(false);
  const [me, setMe] = useState<number | undefined>();
  const finish = (t: string) => { setHint(t); setOpen(true); setTimeout(() => setFlip(true), 800); };
  const tap = (q: EmoId) => {
    if (open) return;
    if (pick.includes(q)) { setPick(pick.filter((x) => x !== q)); return; }
    const p = [...pick, q]; setPick(p);
    if (p.length < 2) return;
    const hit = p.filter((x) => c.mix.includes(x)).length;
    if (hit === 2) { finish('Точно. Карта перевернулась.'); return; }
    setFlash(p); setTimeout(() => setFlash([]), 650);
    if (tries === 0) { setTries(1); setHint(hit === 1 ? 'Одна капля верная. Ищи вторую!' : 'Обе мимо. Перечитай пример на карте!'); setTimeout(() => setPick([]), 420); return; }
    finish('Вот из чего оно сложено.');
  };
  return (
    <Shell2 foot={flip ? <Button title="Готово" disabled={me == null} onPress={done} /> : undefined}>
      <PlayCard w={cw} h={ch} color={color} labels={[c.conflict ? 'две противоположности' : 'сложное чувство', 'из двух чувств']} name={c.name}
        open={open} flipped={flip} trace={me != null ? ME[me] : undefined} front={<ComplexFront c={c} hideDesc={!open} />} back={<ComplexBack c={c} />} />
      {hint ? <Hint t={hint} ok={open} /> : null}
      {!flip ? (
        <>
          <Q t="Из каких двух чувств оно сложено?" />
          <DropGrid W={W} sel={pick} good={open ? c.mix : undefined} off={open} flash={flash} onTap={tap} />
        </>
      ) : (
        <>
          <Q t="Узнаёшь в себе?" />
          <Chips opts={ME} value={me} color={color} onPick={setMe} />
        </>
      )}
    </Shell2>
  );
}

/** каркас как у Паши: контент по центру, кнопка внизу */
function Shell2({ foot, children }: { foot?: React.ReactNode; children: React.ReactNode }) {
  return <View style={{ gap: 14 }}>{children}{foot ? <View style={{ marginTop: 6 }}>{foot}</View> : null}</View>;
}

const keyOf = (it: Item) => (it.kind === 'simple' ? it.id : 'c' + it.i);
/** одна карта за раз: сначала непройденные простые, потом сложные */
export const drawOne = (): Item => {
  const done = doneOf('zen-feel');
  const all = deal();
  return all.find((it) => !done.includes(keyOf(it))) || all[Math.floor(Math.random() * all.length)];
};

export const feelTitle = (it: Item) => (it.kind === 'simple' ? 'Простое чувство' : COMPLEX[it.i].name);
export const feelSub = (it: Item) => (it.kind === 'simple' ? 'Угадай его по описанию' : COMPLEX[it.i].conflict ? 'Из двух противоположностей' : 'Из каких двух чувств оно?');

export function FeelDeck({ title, close, item }: { title: string; close: () => void; item: Item }) {
  const it = item;
  const n = doneOf('zen-feel').length;
  const fin = () => { markDone('zen-feel', keyOf(it)); close(); };
  return (
    <Screen house="zen">
      <Top back={close} kick={`${title.toUpperCase()} · ${Math.min(n + 1, ITEMS_N)} ИЗ ${ITEMS_N}`} />
      <View style={{ gap: S.s3 }}>
        {it.kind === 'simple'
          ? <Simple id={it.id} done={fin} />
          : <Complex i={it.i} done={fin} />}
      </View>
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}
