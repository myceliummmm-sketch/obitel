/** Духи чувств v3 — чат с Зен по образцу Кинотерапии. Карта в ленте, угадываешь на колесе чувств, в конце навык. */
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { EMO_BY, MINE, ME, oppHint, type EmoId } from '../content/rooms/emo';
import { COMPLEX } from '../content/emoDeck';
import { CardGlow, ComplexBack, ComplexFront, LoseStamp, PlayCard, SimpleFront, useCardSize } from '../screens/Emo';
import { ChatScreen, Picks, cap, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { WheelH } from './WheelH';
import { Reward, drawOne, keyOf, type Item } from './Feel';
import { doneOf, markDone } from './progress';

const MINE_T = ['Бывает часто', 'Бывает редко', 'Прячу его'];
const MINE_R = ['Значит, ты хорошо его знаешь.', 'Тогда его легко не заметить. Теперь ты знаешь, как оно выглядит.', 'Это честно. Назвать чувство — уже половина пути.'];

export function FeelChat({ title, close }: { title: string; close: () => void }) {
  const [it, setIt] = useState<Item>(drawOne);
  const [n, setN] = useState(0);
  return <Run key={n} it={it} first={n === 0} title={title} close={close} next={() => { setIt(drawOne()); setN(n + 1); }} />;
}

function Run({ it, first, title, close, next }: { it: Item; first: boolean; title: string; close: () => void; next: () => void }) {
  const chat = useChat();
  const { say, me, widget, show, setAsk } = chat;
  const { cw, ch } = useCardSize(1.0, 0.34);
  const simple = it.kind === 'simple';
  const id = simple ? it.id : ('joy' as EmoId);
  const c = !simple ? COMPLEX[it.i] : null;
  const e = EMO_BY[id];
  const color = simple ? e.color : EMO_BY[c!.mix[0]].color;
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [pick, setPick] = useState<EmoId[]>([]);
  const [tries, setTries] = useState(0);
  const [flip, setFlip] = useState(false);
  (globalThis as Record<string, unknown>).__feelId = simple ? id : c!.mix.join('+');
  const n = doneOf('zen-feel').length;

  useEffect(() => { (async () => {
    if (first) await say('Привет. Я Зен. Поиграем в чувства? Чем точнее их называешь, тем легче с ними жить.');
    if (simple) {
      await say('Я спрятала чувство в этой карте. Прочитай описание.');
      show('card'); await wait(700);
      await say('Какое это чувство? Тапни его на колесе — у тебя три попытки.');
    } else {
      await say(`Это «${c!.name}» — сложное чувство. Оно сложено из двух простых.`);
      show('card'); await wait(700);
      await say('Прочитай пример на карте и тапни на колесе два чувства, из которых оно сложено.');
    }
    widget('wheel');
  })(); }, []);

  const finish = async () => {
    await wait(250); show('card'); await wait(900);
    if (simple) { await say(`А как ${e.name.toLowerCase()} живёт в тебе?`); widget('mine'); }
    else { setFlip(true); await wait(500); await say(c!.why); await say('Узнаёшь это в себе?'); widget('me'); }
  };
  const reward = async (reply: string) => {
    markDone('zen-feel', keyOf(it));
    await say(reply);
    show('reward'); await wait(900);
    widget('next');
  };

  const onSimple = async (x: EmoId) => {
    me(EMO_BY[x].name);
    if (x === id) { setRes(miss.length ? 1 : 0); await say(`Да! Это ${e.name.toLowerCase()} — ${e.short}.`); finish(); return; }
    const m = [...miss, x]; setMiss(m);
    if (m.length >= 3) { setRes(2); await say(`Попытки закончились. Это ${e.name.toLowerCase()} — ${e.short}.`); finish(); return; }
    await say(`Не ${EMO_BY[x].name.toLowerCase()}. ${oppHint(id)} ${m.length === 1 ? 'Осталось две попытки.' : 'Последняя попытка.'}`);
    widget('wheel');
  };
  const onComplex = async (x: EmoId) => {
    me(EMO_BY[x].name);
    const p = [...pick, x];
    if (p.length < 2) { setPick(p); await say('Одно есть. Теперь второе.'); widget('wheel'); return; }
    const hit = p.filter((q) => c!.mix.includes(q)).length;
    const both = `${EMO_BY[c!.mix[0]].name.toLowerCase()} и ${EMO_BY[c!.mix[1]].name.toLowerCase()}`;
    if (hit === 2) { setPick(p); setRes(0); await say(`Точно: ${both}.`); finish(); return; }
    if (tries === 0) {
      setTries(1); setPick([]);
      await say(hit === 1 ? 'Одно чувство верное, второе мимо. Ещё попытка — снова два.' : 'Оба мимо. Перечитай пример на карте — и ещё попытка.');
      widget('wheel'); return;
    }
    setPick(p); setRes(2); await say(`Оно сложено так: ${both}.`); finish();
  };

  const render = (w: string, live: boolean, last: boolean) => {
    if (w === 'card') {
      if (!last) return null;
      const open = res != null;
      return (
        <Rise>
          <View style={{ alignSelf: 'center' }}>
            {simple
              ? <PlayCard w={cw} h={ch} color={e.color} labels={['простое чувство', 'три силы']} name={e.name} fog={!open} open={open} front={<SimpleFront e={e} lit={open && res !== 2} w={cw} />} />
              : <PlayCard w={cw} h={ch} color={color} labels={[c!.conflict ? 'две противоположности' : 'сложное чувство', 'из двух чувств']} name={c!.name} open={open} flipped={flip} front={<ComplexFront c={c!} hideDesc={!open} />} back={<ComplexBack c={c!} />} />}
            <CardGlow tone={res === 2 ? null : open ? 'ok' : miss.length ? 'bad' : null} n={miss.length} />
            {res === 2 && simple ? <LoseStamp /> : null}
          </View>
        </Rise>
      );
    }
    if (w === 'wheel') return last ? <Rise><View style={{ alignItems: 'center' }}><WheelH size={300} on={live ? undefined : simple && res != null ? id : undefined} onPick={live ? (simple ? onSimple : onComplex) : undefined} /></View></Rise> : null;
    if (w === 'reward') return <Reward next={next} guessed={doneOf('zen-feel').length} />;
    if (!live) return null;
    if (w === 'mine') return <Picks col items={MINE.map((_, i) => ({ t: MINE_T[i], on: () => { me(MINE_T[i]); reward(MINE_R[i]); } }))} />;
    if (w === 'me') return <Picks items={ME.map((m, i) => ({ t: cap(m), on: () => { me(cap(m)); reward(i === 0 ? 'Узнать его в себе — значит уже не бояться его.' : 'Тоже ответ. Теперь ты знаешь, как оно выглядит у других.'); } }))} />;
    if (w === 'next') return <Picks items={[{ t: 'Ещё карта', tone: 'go', on: () => { setAsk(null); next(); } }, { t: 'К колодам', on: close }]} />;
    return null;
  };

  return <ChatScreen h="zen" title={`${title} · ${Math.min(n + 1, 36)} из 36`} close={close} chat={chat} render={render} />;
}
