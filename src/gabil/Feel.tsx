/** Габил: колода «Чувства» — угадайка из комнаты «Духи чувств» (карты и механика Паши): 8 простых + 28 сложных. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, View } from 'react-native';
import { C, F, HOUSE_THEME, S, T } from '../theme';
import { ART } from '../assets';
import { EMO, EMO_BY, ME, MINE, oppHint, type EmoId } from '../content/rooms/emo';
import { COMPLEX, FORCES } from '../content/emoDeck';
import { CardGlow, Chips, ComplexBack, ComplexFront, DropGrid, Hint, LoseStamp, PickGlow, PlayCard, Q, SimpleFront, Tries, useCardSize } from '../screens/Emo';
import { Avatar, Button, Screen, Top } from '../ui/kit';
import { Rise } from './KinoChat';
import { Txt } from '../ui/text';
import { doneOf, markDone } from './progress';

export type Item = { kind: 'simple'; id: EmoId } | { kind: 'complex'; i: number };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
export const ITEMS_N = EMO.length + COMPLEX.length;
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

export const keyOf = (it: Item) => (it.kind === 'simple' ? it.id : 'c' + it.i);
/** одна карта за раз: сначала непройденные простые, потом сложные */
export const drawOne = (): Item => {
  const done = doneOf('zen-feel');
  const all = deal();
  return all.find((it) => !done.includes(keyOf(it))) || all[Math.floor(Math.random() * all.length)];
};

export const feelTitle = (it: Item) => (it.kind === 'simple' ? 'Простое чувство' : COMPLEX[it.i].name);
export const feelSub = (it: Item) => (it.kind === 'simple' ? 'Угадай его по описанию' : COMPLEX[it.i].conflict ? 'Из двух противоположностей' : 'Из каких двух чувств оно?');

const Z = HOUSE_THEME.zen;
/** реплика Зен — пузырь как в чате; новая реплика всплывает */
function ZMsg({ t }: { t: string }) {
  return (
    <Rise key={t}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', paddingRight: 24 }}>
        <Avatar h="zen" size={38} />
        <View style={{ flexShrink: 1, backgroundColor: Z.s2, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: Z.s3 }}>
          <Txt style={[T.body, { color: C.cream, lineHeight: 21 }]}>{t}</Txt>
        </View>
      </View>
    </Rise>
  );
}

/** лёгкое покачивание при ошибке */
export function Shake({ n, children }: { n: number; children: React.ReactNode }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (!n) return; a.setValue(0); Animated.timing(a, { toValue: 1, duration: 420, easing: Easing.linear, useNativeDriver: false }).start(); }, [n]);
  const x = a.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -8, 7, -5, 3, 0] });
  return <Animated.View style={{ transform: [{ translateX: x }] }}>{children}</Animated.View>;
}

function Step({ n, t }: { n: number; t: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: 18, backgroundColor: Z.s2, borderWidth: 1, borderColor: Z.s3 }}>
      <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 36, color: Z.accent }}>{n}</Txt>
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: C.cream, textAlign: 'center' }}>{t}</Txt>
    </View>
  );
}

/** итог карты: главный навык героя растёт, 3 навыка в тумане */
export function Reward({ next, guessed }: { next: () => void; guessed: number }) {
  const pts = doneOf('zen-feel').length + doneOf('zen-practice').length;
  const lvl = Math.floor(pts / 3) + 1, inLvl = pts % 3;
  const a = useRef(new Animated.Value(Math.max(0, inLvl - 1) / 3)).current;
  useEffect(() => { Animated.timing(a, { toValue: (inLvl || 3) / 3, duration: 1100, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, []);
  const SK = ['skill-01-l', 'skill-31-l', 'skill-23-l'] as const;
  return (
    <Rise>
      <View style={{ alignItems: 'center', gap: S.s3, paddingTop: S.s4 }}>
        <Avatar h="zen" size={84} />
        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: Z.label }}>ЗЕН · КАРТА ПРОЙДЕНА</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.cream, textAlign: 'center' }}>Эмоциональный интеллект</Txt>
        <View style={{ alignSelf: 'stretch', height: 14, borderRadius: 7, backgroundColor: Z.s2, overflow: 'hidden', borderWidth: 1, borderColor: Z.s3 }}>
          <Animated.View style={{ height: '100%', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), backgroundColor: Z.accent, borderRadius: 7 }} />
        </View>
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, color: Z.accent }}>+1 · уровень {lvl}</Txt>
        <View style={{ alignSelf: 'stretch', marginTop: S.s3, padding: S.s4, borderRadius: 20, backgroundColor: Z.s2, borderWidth: 1, borderColor: Z.s3, alignItems: 'center', gap: S.s3 }}>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: C.cream }}>+3 навыка проявились в тумане</Txt>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {SK.map((k) => (
              <View key={k} style={{ width: 70, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: Z.s3 }}>
                <Image source={(ART.room as Record<string, never>)[k]} blurRadius={9} style={{ width: '100%', height: '100%', opacity: 0.55 }} />
              </View>
            ))}
          </View>
          <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, textAlign: 'center' }}>Какие именно — откроются в подписке</Txt>
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>Угадано {guessed} из {ITEMS_N} чувств</Txt>
      </View>
    </Rise>
  );
}

type St = 'intro' | 'play' | 'reveal' | 'me' | 'reward';
function SimpleFlow({ id, close, title, first }: { id: EmoId; close: () => void; title: string; first: boolean }) {
  const e = EMO_BY[id];
  const { W, cw, ch } = useCardSize(1.0, 0.36);
  (globalThis as Record<string, unknown>).__feelId = id;
  const [st, setSt] = useState<St>(first ? 'intro' : 'play');
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [mine, setMine] = useState<number | undefined>();
  const pick = (x: EmoId) => {
    if (res != null) return;
    if (x === id) { setRes(miss.length ? 1 : 0); setTimeout(() => setSt('reveal'), 700); return; }
    setFlash([x]); setTimeout(() => setFlash([]), 650);
    const m = [...miss, x]; setMiss(m);
    if (m.length >= 3) { setRes(2); setTimeout(() => setSt('reveal'), 900); }
  };
  const last = miss[miss.length - 1];
  const say = st === 'play'
    ? (res != null && res !== 2 ? 'Да! Смотри, как оно раскрывается.' : last ? `Не «${EMO_BY[last].name.toLowerCase()}». ${oppHint(id)}` : first ? 'Читай описание и выбирай чувство.' : 'Какое чувство спряталось в карте? У тебя 3 попытки.')
    : st === 'reveal' ? (res === 2 ? `Это ${e.name.toLowerCase()}. ${e.short[0].toUpperCase() + e.short.slice(1)}.` : `Точно, ${e.name.toLowerCase()}. ${e.short[0].toUpperCase() + e.short.slice(1)}.`)
    : `А как ${e.name.toLowerCase()} живёт в тебе?`;
  const reply = mine == null ? '' : mine === 0 ? 'Значит, ты хорошо его знаешь.' : mine === 1 ? 'Тогда его легко не заметить. Теперь ты знаешь, как оно выглядит.' : 'Это честно. Назвать — уже половина пути.';
  const fin = () => { markDone('zen-feel', id); setSt('reward'); };
  const foot = st === 'intro' ? <Button title="Угадать" onPress={() => setSt('play')} />
    : st === 'reveal' ? <Button title="Дальше" onPress={() => setSt('me')} />
    : st === 'me' ? <Button title="Дальше" disabled={mine == null} onPress={fin} />
    : st === 'reward' ? <Button title="Следующая карта" onPress={close} /> : undefined;
  return (
    <Screen house="zen" foot={foot}>
      <Top back={close} kick={title.toUpperCase()} kickColor={Z.label} />
      <View style={{ gap: S.s4, marginTop: S.s2 }}>
        {st === 'intro' ? (
          <Rise>
            <View style={{ gap: S.s6 }}>
              <ZMsg t="Я спрятала чувство в этой карте. Угадаешь его по описанию?" />
              <Txt style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 42, color: C.cream, textAlign: 'center', marginTop: S.s4 }}>Угадай чувство{'\n'}с трёх попыток</Txt>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Step n={1} t={'прочитай\nописание'} /><Step n={2} t={'тапни\nчувство'} /><Step n={3} t={'узнай\nсебя'} />
              </View>
              <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, textAlign: 'center' }}>около 30 секунд</Txt>
              <View style={{ alignSelf: 'center', marginTop: S.s2, opacity: 0.9 }}>
                <PlayCard w={Math.round(cw * 0.6)} h={Math.round(ch * 0.6)} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog open={false}
                  front={<SimpleFront e={e} lit={false} w={Math.round(cw * 0.6)} />} />
              </View>
            </View>
          </Rise>
        ) : null}
        {st === 'play' || st === 'reveal' ? (
          <>
            <ZMsg t={say} />
            <View style={{ alignSelf: 'center' }}>
              <PlayCard w={cw} h={ch} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog={st === 'play' && res == null} open={res != null}
                front={<SimpleFront e={e} lit={res != null && res !== 2} w={cw} />} />
              <CardGlow tone={res === 2 ? null : res != null ? 'ok' : miss.length ? 'bad' : null} n={miss.length} />
              {res === 2 ? <LoseStamp /> : null}
            </View>
            {st === 'play' ? (
              <>
                <Tries left={3 - miss.length} />
                <Shake n={miss.length}><PickGlow on={!miss.length}><DropGrid W={W - 8} bad={miss} flash={flash} onTap={pick} /></PickGlow></Shake>
              </>
            ) : null}
          </>
        ) : null}
        {st === 'me' ? (
          <Rise>
            <View style={{ gap: S.s6, paddingTop: S.s4 }}>
              <ZMsg t={say} />
              <View style={{ gap: 10 }}>
                {MINE.map((m, i) => (
                  <Pressable key={m} onPress={() => setMine(i)} style={{ paddingVertical: 16, borderRadius: 18, alignItems: 'center', backgroundColor: mine === i ? e.color : Z.s2, borderWidth: 1, borderColor: mine === i ? e.color : Z.s3 }}>
                    <Txt style={{ fontFamily: F.sansSemi, fontSize: 17, color: mine === i ? '#1b1216' : C.cream }}>{m === 'часто' ? 'Бывает часто' : m === 'редко' ? 'Бывает редко' : 'Прячу его'}</Txt>
                  </Pressable>
                ))}
              </View>
              {reply ? <ZMsg t={reply} /> : null}
            </View>
          </Rise>
        ) : null}
        {st === 'reward' ? <Reward next={close} guessed={doneOf('zen-feel').length} /> : null}
      </View>
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}

export function FeelDeck({ title, close, item }: { title: string; close: () => void; item: Item }) {
  const it = item;
  const n = doneOf('zen-feel').length;
  const fin = () => { markDone('zen-feel', keyOf(it)); close(); };
  if (it.kind === 'simple') return <SimpleFlow id={it.id} close={close} title={`${title} · ${Math.min(n + 1, ITEMS_N)} из ${ITEMS_N}`} first={n === 0 || (globalThis as Record<string, unknown>).__feelIntro === true} />;
  return (
    <Screen house="zen">
      <Top back={close} kick={`${title.toUpperCase()} · ${Math.min(n + 1, ITEMS_N)} ИЗ ${ITEMS_N}`} />
      <View style={{ gap: S.s3 }}>
        <Complex i={it.i} done={fin} />
      </View>
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}
