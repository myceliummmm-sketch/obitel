/** Габил: колода «Чувства» — угадайка из комнаты «Духи чувств» (карты и механика Паши): 8 простых + 28 сложных. */
import React, { useMemo, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { C, F, S } from '../theme';
import { EMO, EMO_BY, MINE, type EmoId } from '../content/rooms/emo';
import { COMPLEX, FORCES } from '../content/emoDeck';
import { ComplexBack, ComplexFront, DropGrid, LoseStamp, PlayCard, SimpleFront, Tries } from '../screens/Emo';
import { Button, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { doneOf, markDone } from './progress';

type Item = { kind: 'simple'; id: EmoId } | { kind: 'complex'; i: number };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const ITEMS_N = EMO.length + COMPLEX.length;
const deal = (): Item[] => [...mix(EMO.map((e) => ({ kind: 'simple' as const, id: e.id }))), ...mix(COMPLEX.map((_, i) => ({ kind: 'complex' as const, i })))];

function Simple({ id, W, cw, ch, done }: { id: EmoId; W: number; cw: number; ch: number; done: (r: 0 | 1 | 2) => void }) {
  const e = EMO_BY[id];
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [flip, setFlip] = useState(false);
  const [mine, setMine] = useState<number | null>(null);
  const pick = (x: EmoId) => {
    if (res != null) return;
    if (x === id) { setRes(miss.length ? 1 : 0); return; }
    const m = [...miss, x]; setMiss(m);
    if (m.length >= 3) setTimeout(() => setRes(2), 400);
  };
  const open = res != null;
  const last = miss[miss.length - 1];
  const f = FORCES[id];
  return (
    <>
      <Pressable disabled={!open} onPress={() => setFlip(!flip)} style={{ alignSelf: 'center' }}>
        <PlayCard w={cw} h={ch} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog={!open} open={open} flipped={flip}
          front={<SimpleFront e={e} lit={open && res !== 2} w={cw} />}
          back={<View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>{f.map((w, k) => <Txt key={w} style={{ fontFamily: F.serif, fontSize: 18 + k * 5, color: C.cream, textAlign: 'center', opacity: 0.6 + k * 0.2 }}>{w}</Txt>)}</View>} />
        {res === 2 && !flip ? <LoseStamp /> : null}
      </Pressable>
      <Txt style={{ fontFamily: F.sans, fontSize: 14, color: C.text2, textAlign: 'center', minHeight: 20 }}>
        {open ? (res === 2 ? `Это ${e.name.toLowerCase()}. Тапни карту — три силы.` : 'Точно! Тапни карту — три силы.') : last ? `Не «${EMO_BY[last].name}».` : 'Какое это чувство?'}
      </Txt>
      {open ? (
        <>
          <Txt style={{ fontFamily: F.serif, fontSize: 22, color: C.cream, textAlign: 'center' }}>Как это чувство живёт в тебе?</Txt>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
            {MINE.map((m, j) => (
              <Pressable key={m} onPress={() => setMine(j)} style={({ hovered }: any) => ({ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, borderWidth: 1.5, borderColor: mine === j || hovered ? e.color : 'rgba(246,234,214,0.3)', backgroundColor: mine === j ? e.color + '44' : 'transparent' })}>
                <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: C.cream }}>{m}</Txt>
              </Pressable>
            ))}
          </View>
          <Button title="Готово" disabled={mine == null} onPress={() => done(res!)} />
        </>
      ) : (
        <><Tries left={3 - miss.length} /><DropGrid W={W} bad={miss} onTap={pick} /></>
      )}
    </>
  );
}

function Complex({ i, W, cw, ch, done }: { i: number; W: number; cw: number; ch: number; done: (r: 0 | 1 | 2) => void }) {
  const c = COMPLEX[i];
  const color = useMemo(() => EMO_BY[c.mix[0]].color, [c]);
  const [sel, setSel] = useState<EmoId[]>([]);
  const [tries, setTries] = useState(0);
  const [bad, setBad] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const tap = (x: EmoId) => {
    if (res != null) return;
    const s = sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x].slice(-2);
    setSel(s);
    if (s.length < 2) return;
    const ok = s.every((y) => c.mix.includes(y));
    if (ok) { setRes(tries ? 1 : 0); return; }
    const t = tries + 1; setTries(t); setBad(s.filter((y) => !c.mix.includes(y)));
    setTimeout(() => setSel([]), 500);
    if (t >= 3) setTimeout(() => setRes(2), 500);
  };
  const open = res != null;
  return (
    <>
      <View style={{ alignSelf: 'center' }}>
        <PlayCard w={cw} h={ch} color={color} labels={['сложное чувство', 'рецепт']} name={c.name} open={open} flipped={open}
          front={<ComplexFront c={c} hideDesc={false} />} back={<ComplexBack c={c} />} />
        {res === 2 ? <LoseStamp /> : null}
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 14, color: C.text2, textAlign: 'center', minHeight: 20 }}>
        {open ? (res === 2 ? 'Попытки кончились — вот рецепт.' : 'Точно, вот рецепт.') : c.conflict ? 'Это конфликт: из каких двух противоположностей?' : 'Из каких двух простых чувств? Тапни две капли.'}
      </Txt>
      {open ? <Button title="Готово" onPress={() => done(res!)} /> : (
        <><Tries left={3 - tries} /><DropGrid W={W} sel={sel} bad={bad} onTap={tap} /></>
      )}
    </>
  );
}

const keyOf = (it: Item) => (it.kind === 'simple' ? it.id : 'c' + it.i);
/** одна карта за раз: сначала непройденные простые, потом сложные */
const drawOne = (): Item => {
  const done = doneOf('zen-feel');
  const all = deal();
  return all.find((it) => !done.includes(keyOf(it))) || all[Math.floor(Math.random() * all.length)];
};

export function FeelDeck({ title, close }: { title: string; close: () => void }) {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 440) - 32;
  const cw = Math.min(W * 0.78, 300), ch = cw * 1.25;
  const [it] = useState(drawOne);
  const n = doneOf('zen-feel').length;
  const fin = () => { markDone('zen-feel', keyOf(it)); close(); };
  return (
    <Screen house="zen">
      <Top back={close} kick={`${title.toUpperCase()} · ${Math.min(n + 1, ITEMS_N)} ИЗ ${ITEMS_N}`} />
      <View style={{ gap: S.s3 }}>
        {it.kind === 'simple'
          ? <Simple id={it.id} W={W} cw={cw} ch={ch} done={fin} />
          : <Complex i={it.i} W={W} cw={cw} ch={ch} done={fin} />}
      </View>
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}
