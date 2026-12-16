/** Духовные практики v3 — чат с Зен. Темп — тапом игрока. Практика «Квадратное дыхание» прямо в ленте, в конце главный навык Зен + 3 в тумане. */
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Txt } from '../ui/text';
import { AFTER, BoxBreath, MiniSquare, Pict, When } from './Breath';
import { ChatScreen, CoreReward, Inset, Picks, useChat, wait } from './Chat';
import { markDone } from './progress';

export function PracticeChat({ title, close }: { title: string; close: () => void }) {
  const [n, setN] = useState(0);
  return <Run key={n} first={n === 0} title={title} close={close} again={() => setN(n + 1)} />;
}

function Run({ first, title, close, again }: { first: boolean; title: string; close: () => void; again: () => void }) {
  const chat = useChat();
  const { say, me, widget, show } = chat;
  const ended = useRef(false);

  useEffect(() => { (async () => {
    if (first) {
      await say('Привет, я Зен. Покажу практику, которая за минуту успокаивает тело и мысли.');
      await say('Она называется «квадратное дыхание». Вот как она устроена:');
      await show('intro');
      await say('Четыре шага по 4 секунды: вдох, задержка, выдох, задержка. Это и есть одна сторона квадрата за другой.');
      await say('По экрану побежит огонёк. Где огонёк — там и ты: идёт вверх — вдыхаешь, вправо — держишь, вниз — выдыхаешь, влево — снова держишь.');
      await say('Когда это пригодится:');
      await show('when');
    } else await say('Ещё один квадрат. Устраивайся поудобнее.');
    await say('Попробуем прямо сейчас? Это займёт около минуты.', { go: true });
    widget('start');
  })(); }, []);

  const start = async () => {
    me('Начинаю');
    await say('Сядь удобно, опусти плечи. Если закружится голова — просто дыши как удобно.');
    widget('breath');
  };
  const done = async (stopped: boolean) => {
    if (ended.current) return; ended.current = true;
    chat.setAsk(null);
    await wait(300);
    await say(stopped ? 'Хорошо, остановимся здесь. Даже пара кругов — уже пауза.' : 'Готово. Минута тишины позади.');
    await say('Как ты сейчас?', { go: true });
    widget('after');
  };
  const after = async (i: number) => {
    me(AFTER[i]);
    markDone('zen-practice', 'box');
    await say(i < 2 ? 'Вот она, разница. Квадрат теперь у тебя всегда под рукой: перед разговором, перед сном, когда накрыло.' : 'Бывает. Минута тишины — уже немало. Попробуй в другой день: тело запоминает.');
    await say('За каждую практику растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта практика.');
    await show('reward', true); await wait(900);
    widget('end');
  };

  const render = (w: string, live: boolean) => {
    if (w === 'intro') return (
      <Inset>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: C.cream }}>Квадратное дыхание</Txt>
        <MiniSquare />
        <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>{(['pulse', 'calm', 'min'] as const).map((k) => <Pict key={k} k={k} />)}</View>
      </Inset>
    );
    if (w === 'when') return <Inset><View style={{ flexDirection: 'row', gap: 12 }}>{(['talk', 'sleep', 'storm'] as const).map((k) => <When key={k} k={k} />)}</View></Inset>;
    if (w === 'breath') return live
      ? <Inset pad={10}><BoxBreath auto onDone={() => done(false)} onStop={() => done(true)} /></Inset>
      : <Inset><Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: '#e8cfa6' }}>Квадрат пройден ✓</Txt></Inset>;
    if (w === 'reward') return <CoreReward h="zen" skill="Эмоциональный интеллект" decks={['zen-feel', 'zen-practice']} fog={['skill-03-l', 'skill-17-l', 'skill-44-l']} />;
    if (!live) return null;
    if (w === 'start') return <Picks items={[{ t: 'Начать · 1 минута', tone: 'go', on: start }, { t: 'Не сейчас', tone: 'mute', on: () => { me('Не сейчас'); close(); } }]} />;
    if (w === 'after') return <Picks col items={AFTER.map((x, i) => ({ t: x, on: () => after(i) }))} />;
    if (w === 'end') return <Picks items={[{ t: 'Ещё раз', on: again }, { t: 'К колодам', tone: 'peach', on: close }]} />;
    return null;
  };

  return <ChatScreen h="zen" title={`${title} · квадратное дыхание`} close={close} chat={chat} render={render} />;
}
