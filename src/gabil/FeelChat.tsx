/** Духи чувств v3 — чат с Зен. Механика Паши без изменений (капли чувств, 3 попытки; сложное — две капли), темп — тапом игрока. */
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { EMO_BY, MINE, ME, oppHint, type EmoId } from '../content/rooms/emo';
import { COMPLEX } from '../content/emoDeck';
import { CardGlow, ComplexBack, ComplexFront, DropGrid, LoseStamp, PickGlow, PlayCard, SimpleFront, Tries, useCardSize } from '../screens/Emo';
import { ChatScreen, CoreReward, Picks, cap, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { Shake, drawOne, keyOf, type Item } from './Feel';
import { doneOf, markDone } from './progress';

const MINE_T = ['Бывает часто', 'Бывает редко', 'Прячу его'];
const MINE_R = ['Значит, ты хорошо его знаешь.', 'Тогда его легко не заметить. Теперь ты знаешь, как оно выглядит.', 'Это честно. Назвать чувство — уже половина пути.'];

export function FeelChat({ title, close, item }: { title: string; close: () => void; item?: Item }) {
  const [it, setIt] = useState<Item>(() => item || drawOne());
  const [n, setN] = useState(0);
  return <Run key={n} it={it} first={n === 0} title={title} close={close} next={() => { setIt(drawOne()); setN(n + 1); }} />;
}

function Run({ it, first, title, close, next }: { it: Item; first: boolean; title: string; close: () => void; next: () => void }) {
  const chat = useChat();
  const { say, me, widget, show, setAsk } = chat;
  const { W, cw, ch } = useCardSize(1.0, 0.3);
  const GW = W - 38;
  const simple = it.kind === 'simple';
  const id = simple ? it.id : ('joy' as EmoId);
  const c = !simple ? COMPLEX[it.i] : null;
  const e = EMO_BY[id];
  const color = simple ? e.color : EMO_BY[c!.mix[0]].color;
  const [miss, setMiss] = useState<EmoId[]>([]);
  const [flash, setFlash] = useState<EmoId[]>([]);
  const [res, setRes] = useState<0 | 1 | 2 | null>(null);
  const [pick, setPick] = useState<EmoId[]>([]);
  const [tries, setTries] = useState(0);
  const [flip, setFlip] = useState(false);
  (globalThis as Record<string, unknown>).__feelId = simple ? id : c!.mix.join('+');
  const n = doneOf('zen-feel').length;

  useEffect(() => { (async () => {
    if (first) {
      await say('Привет, я Зен. Здесь мы учимся узнавать чувства — свои и чужие.');
      await say(simple
        ? 'Как играем: на карте описано чувство, но его имя спрятано. Под картой — восемь капель-чувств. Тапни ту, что подходит. У тебя три попытки.'
        : 'Как играем: это сложное чувство — оно смешано из двух простых. Под картой — восемь капель. Выбери две, из которых оно сложено.');
    }
    await show('card');
    await say(simple ? 'Прочитай описание на карте. Какое это чувство?' : `Это «${c!.name}». Какие два простых чувства в нём смешаны? Тапни две капли.`, { go: true });
    widget('grid');
  })(); }, []);

  const after = async () => {
    await wait(500); setAsk(null);
    if (simple) { await say(`А как ${e.name.toLowerCase()} живёт в тебе?`, { go: true }); widget('mine'); }
    else { setFlip(true); await wait(600); await say(c!.why); await say('Узнаёшь это в себе?', { go: true }); widget('me'); }
  };
  const reward = async (reply: string) => {
    markDone('zen-feel', keyOf(it));
    await say(reply);
    await say('За каждую карту растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта карта.');
    await show('reward', true); await wait(900);
    widget('next');
  };

  const onSimple = async (x: EmoId) => {
    if (res != null) return;
    if (x === id) { setRes(miss.length ? 1 : 0); setAsk(null); await say(`Да! Это ${e.name.toLowerCase()} — ${e.short}.`); after(); return; }
    setFlash([x]); setTimeout(() => setFlash([]), 650);
    const m = [...miss, x]; setMiss(m);
    if (m.length >= 3) { setRes(2); setAsk(null); await say(`Попытки закончились. Это ${e.name.toLowerCase()} — ${e.short}.`); after(); return; }
    setAsk(null);
    await say(`Не ${EMO_BY[x].name.toLowerCase()}. ${oppHint(id)}`, { go: true });
    setAsk('grid');
  };
  const onComplex = async (x: EmoId) => {
    if (res != null) return;
    if (pick.includes(x)) { setPick(pick.filter((q) => q !== x)); return; }
    const p = [...pick, x]; setPick(p);
    if (p.length < 2) return;
    setAsk(null);
    const hit = p.filter((q) => c!.mix.includes(q)).length;
    const both = `${EMO_BY[c!.mix[0]].name.toLowerCase()} и ${EMO_BY[c!.mix[1]].name.toLowerCase()}`;
    if (hit === 2) { setRes(0); await say(`Точно: ${both}.`); after(); return; }
    setFlash(p); setTimeout(() => setFlash([]), 650);
    if (tries === 0) {
      setTries(1); await wait(450); setPick([]);
      await say(hit === 1 ? 'Одна капля верная, вторая мимо. Ещё попытка — снова выбери две.' : 'Обе мимо. Перечитай пример на карте — и ещё попытка.', { go: true });
      setAsk('grid'); return;
    }
    setRes(2); await say(`Оно сложено так: ${both}.`); after();
  };

  const render = (w: string, live: boolean) => {
    if (w === 'card') {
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
    if (w === 'grid') {
      if (res != null && !live) return null;
      return (
        <Rise>
          <View style={{ marginLeft: 38, gap: 10 }}>
            {simple ? <Tries left={3 - miss.length} /> : null}
            <Shake n={miss.length + tries}>
              <PickGlow on={live && !miss.length && !pick.length}>
                {simple
                  ? <DropGrid W={GW} bad={miss} flash={flash} off={!live} onTap={onSimple} />
                  : <DropGrid W={GW} sel={pick} flash={flash} off={!live} onTap={onComplex} />}
              </PickGlow>
            </Shake>
          </View>
        </Rise>
      );
    }
    if (w === 'reward') return <CoreReward h="zen" skill="Эмоциональный интеллект" decks={['zen-feel', 'zen-practice']} fog={['skill-01-l', 'skill-31-l', 'skill-23-l']} />;
    if (!live) return null;
    if (w === 'mine') return <Picks col items={MINE.map((_, i) => ({ t: MINE_T[i], on: () => { me(MINE_T[i]); reward(MINE_R[i]); } }))} />;
    if (w === 'me') return <Picks items={ME.map((m, i) => ({ t: cap(m), on: () => { me(cap(m)); reward(i === 0 ? 'Узнать его в себе — значит уже не бояться его.' : 'Тоже ответ. Теперь ты знаешь, как оно выглядит.'); } }))} />;
    if (w === 'next') return <Picks items={[{ t: 'Ещё карта', tone: 'go', on: () => { setAsk(null); next(); } }, { t: 'К колодам', on: close }]} />;
    return null;
  };

  return <ChatScreen h="zen" title={`${title} · ${Math.min(n + 1, 36)} из 36`} close={close} chat={chat} render={render} />;
}
