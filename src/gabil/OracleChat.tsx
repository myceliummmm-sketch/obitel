/** «Путь к себе» · карта 01 «Оракул» — чат с Зен. Вопросы GOLD дословно (желание на год → свой шаг на неделе),
 *  предмет Паши (чаша и записка), итог «Готово», согласие перед сторис, 3 сторис, главный навык + 3 в тумане. Темп — тапом игрока. */
import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { C, F, HOUSE_THEME } from '../theme';
import { Txt } from '../ui/text';
import { ZEN_OBJ } from '../objects/cards/zen';
import { Paper, Label, SealTag } from '../objects/parts';
import { ChatInput, ChatScreen, CoreReward, Inset, Picks, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { markDone } from './progress';

const Z = HOUSE_THEME.zen;
const Bowl = ZEN_OBJ['01'].Obj;
const short = (t: string, n = 40) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

export function OracleChat({ title, close }: { title: string; close: () => void }) {
  const [n, setN] = useState(0);
  return <Run key={n} first={n === 0} title={title} close={close} again={() => setN(n + 1)} />;
}

function Run({ first, title, close, again }: { first: boolean; title: string; close: () => void; again: () => void }) {
  const chat = useChat();
  const { say, me, widget, show } = chat;
  const [wish, setWish] = useState('');
  const [step, setStep] = useState('');
  const [burnt, setBurnt] = useState(false);
  const a = { wish, step } as Record<string, string>;

  useEffect(() => { (async () => {
    if (first) {
      await say('Привет, я Зен. Это первая карта колоды «Путь к себе». В ней — вопросы о твоей жизни, по одному, без спешки.');
      await say('Как играем: я задаю вопрос — ты пишешь ответ своими словами или выбираешь подсказку. В конце у тебя будет свой предмет. А сторис — только если захочешь.');
    }
    await say('Смотри, что я видела сегодня.');
    await show('scene');
    await say('Это чаша Оракула. Говорят, она исполняет одно желание на год — если написать его разборчиво.');
    await say('Шаг 1 из 2. Оракул исполнит одно твоё желание на этот год. Что ты попросишь?', { go: true });
    widget('wish');
  })(); }, []);

  const skip = async () => {
    me('Пропускаю');
    await say('Хорошо. Без следа — карта вернётся в колоду, когда захочешь.', { go: true });
    widget('bye');
  };
  const onWish = async (v: string) => {
    setWish(v); me(v);
    await say('Записала на листок:');
    await show('note');
    await say('Желание без шага — просто мечта. Поэтому второй вопрос.');
    await say('Шаг 2 из 2. Что ты сделаешь для этого — уже на этой неделе?', { go: true });
    widget('step');
  };
  const onStep = async (v: string) => {
    setStep(v); me(v);
    await say('Теперь всё готово. Опусти записку в чашу.', { go: true });
    widget('drop');
  };
  const onDrop = async () => {
    me('Опускаю');
    setBurnt(true);
    await show('burn');
    await say('Чаша вспыхнула. Желание принято.');
    await say(`Ты не просто загадываешь — ты сразу называешь свой шаг: «${short(step)}». Желание уже в пути.`);
    markDone('base-42', '01');
    await show('done');
    await say('Хочешь собрать из этого сторис? Друзья увидят твою записку — и смогут загадать своё.', { go: true });
    widget('consent');
  };
  const finish = async (stories: boolean) => {
    me(stories ? 'Собрать сторис' : 'Оставить себе');
    if (stories) {
      await say('Вот три сторис. Первая — загадка, вторая — твоя записка, третья зовёт друга сыграть.');
      await show('stories');
    } else await say('Хорошо. Записка остаётся только у тебя.');
    await say('За каждую карту растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта карта.');
    await show('reward', true); await wait(900);
    widget('end');
  };

  const render = (w: string, live: boolean) => {
    if (w === 'scene') return (
      <Inset pad={8}>
        <Bowl a={{}} mode="empty" />
        <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 25, color: C.cream, textAlign: 'center', paddingHorizontal: 8, paddingBottom: 6 }}>Путник опустил в чашу записку с желанием. Чаша вспыхнула — и он ушёл, улыбаясь.</Txt>
      </Inset>
    );
    if (w === 'note') return <Inset pad={8}><Bowl a={a} mode="live" /></Inset>;
    if (w === 'burn') return <Inset pad={8}><Bowl a={a} mode={burnt ? 'done' : 'show'} /></Inset>;
    if (w === 'done') return (
      <Rise>
        <View style={{ marginLeft: 38, borderRadius: 22, padding: 16, gap: 10, backgroundColor: Z.s2, borderWidth: 1, borderColor: Z.s3 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 13, letterSpacing: 1.5, color: '#3DD68C' }}>ГОТОВО ✓</Txt>
          {[['желание Оракулу', wish], ['мой шаг на неделе', step]].map(([k, v]) => (
            <View key={k} style={{ gap: 2 }}>
              <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>{k}</Txt>
              <Txt style={{ fontFamily: F.hand, fontSize: 22, lineHeight: 26, color: C.cream }}>{v}</Txt>
            </View>
          ))}
        </View>
      </Rise>
    );
    if (w === 'stories') return <Stories wish={wish} />;
    if (w === 'reward') return <CoreReward h="zen" skill="Эмоциональный интеллект" decks={['zen-feel', 'zen-practice', 'base-42']} fog={['skill-02-l', 'skill-19-l', 'skill-36-l']} />;
    if (!live) return null;
    if (w === 'wish') return <ChatInput label="Оракул, хочу —" ph="своими словами" color={Z.accent} hint="Первое, что пришло в голову. Можно в трёх словах." ex={['выспаться', 'переехать к морю', 'своё дело']} onSend={onWish} onSkip={skip} skip="пропустить карту — без следа" />;
    if (w === 'step') return <ChatInput label="На этой неделе я —" ph="своими словами" color={Z.accent} hint="Один маленький шаг. Не «когда-нибудь» — на этой неделе." ex={['позвоню', 'запишусь', 'скажу «да»']} onSend={onStep} onSkip={skip} skip="пропустить карту — без следа" />;
    if (w === 'drop') return <Picks items={[{ t: 'Опустить в чашу', tone: 'go', on: onDrop }]} />;
    if (w === 'consent') return <Picks items={[{ t: 'Собрать сторис', tone: 'go', on: () => finish(true) }, { t: 'Оставить себе', on: () => finish(false) }]} />;
    if (w === 'end') return <Picks items={[{ t: 'Сыграть ещё раз', on: again }, { t: 'К колодам', tone: 'peach', on: close }]} />;
    if (w === 'bye') return <Picks items={[{ t: 'К колодам', tone: 'peach', on: close }]} />;
    return null;
  };

  return <ChatScreen h="zen" title={`${title} · 01 Оракул`} close={close} chat={chat} render={render} />;
}

/** 3 сторис по стандарту: загадка → моё → твоя очередь */
function Stories({ wish }: { wish: string }) {
  const W = 150, H = 266;
  const frame = (kick: string, top: string, body: React.ReactNode, foot?: React.ReactNode) => (
    <View style={{ width: W, height: H, borderRadius: 18, overflow: 'hidden', backgroundColor: '#1a1210', borderWidth: 1, borderColor: Z.s3, padding: 12, justifyContent: 'space-between' }}>
      <View style={{ gap: 4 }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1.4, color: Z.label }}>{kick}</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 17, lineHeight: 20, color: C.cream }}>{top}</Txt>
      </View>
      <View style={{ alignItems: 'center' }}>{body}</View>
      <View style={{ minHeight: 26, alignItems: 'center' }}>{foot}</View>
    </View>
  );
  const note = (t: string, blur?: boolean) => (
    <Paper w={118} tilt={-4} lines fold pad={10}>
      <Label>Оракул, хочу —</Label>
      <Txt style={{ fontFamily: F.hand, fontSize: 18, lineHeight: 21, color: '#2a1d12', marginTop: 4, opacity: blur ? 0.15 : 1 }}>{blur ? '· · · · · ·' : short(t, 34)}</Txt>
    </Paper>
  );
  return (
    <Rise>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginLeft: 38 }} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
        {frame('ЧАША ОРАКУЛА · 1/3', 'Одно желание на год ушло Оракулу.', note(wish, true), <Txt style={{ fontFamily: F.sans, fontSize: 11, color: C.text2 }}>тапни → моё желание</Txt>)}
        {frame('ЧАША ОРАКУЛА · 2/3', 'Моя записка', note(wish), <SealTag text="желание принято" />)}
        {frame('ЧАША ОРАКУЛА · 3/3', 'А что загадаешь ты?', note(''), <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: C.peach }}><Txt style={{ fontFamily: F.sansBold, fontSize: 11, color: C.night }}>Загадать своё</Txt></View>)}
      </ScrollView>
    </Rise>
  );
}
