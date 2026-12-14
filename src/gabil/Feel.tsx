/** Габил: колода «Чувства» — угадайка из комнаты «Духи чувств» (карты и механика Паши): 8 простых + 28 сложных. */
import React, { useMemo, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { C, F, S } from '../theme';
import { EMO, EMO_BY, type EmoId } from '../content/rooms/emo';
import { COMPLEX, FORCES } from '../content/emoDeck';
import { ComplexBack, ComplexFront, DropGrid, LoseStamp, PlayCard, SimpleFront, Tries } from '../screens/Emo';
import { Button, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { markDone } from './progress';

type Item = { kind: 'simple'; id: EmoId } | { kind: 'complex'; i: number };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const deal = (): Item[] => [...mix(EMO.map((e) => ({ kind: 'simple' as const, id: e.id }))), ...mix(COMPLEX.map((_, i) => ({ kind: 'complex' as const, i })))];

function Simple({ id, W, cw, ch, done }: { id: EmoId; W: number; cw: number; ch: number; done: (r: 0 | 1 | 2) => void }) {
  const e = EMO_BY[id];
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [flip, setFlip] = useState(false);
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
      {open ? <Button title="Следующая карта" onPress={() => done(res!)} /> : (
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
      {open ? <Button title="Следующая карта" onPress={() => done(res!)} /> : (
        <><Tries left={3 - tries} /><DropGrid W={W} sel={sel} bad={bad} onTap={tap} /></>
      )}
    </>
  );
}

export function FeelDeck({ title, close }: { title: string; close: () => void }) {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 440) - 32;
  const cw = Math.min(W * 0.78, 300), ch = cw * 1.25;
  const [ITEMS] = useState(deal);
  const [k, setK] = useState(0);
  const [score, setScore] = useState<number[]>([]);
  const it = ITEMS[k];
  const next = (r: 0 | 1 | 2) => { markDone('zen-feel', it.kind === 'simple' ? it.id : 'c' + it.i); const s = [...score, r]; setScore(s); if (k + 1 >= ITEMS.length) close(); else setK(k + 1); };
  const right = score.filter((r) => r !== 2).length;
  return (
    <Screen house="zen">
      <Top back={close} kick={`${title.toUpperCase()} · ${k + 1} ИЗ ${ITEMS.length} · УГАДАНО ${right}`} />
      <View style={{ gap: S.s3 }}>
        {it.kind === 'simple'
          ? <Simple key={'s' + k} id={it.id} W={W} cw={cw} ch={ch} done={next} />
          : <Complex key={'c' + k} i={it.i} W={W} cw={cw} ch={ch} done={next} />}
      </View>
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}
