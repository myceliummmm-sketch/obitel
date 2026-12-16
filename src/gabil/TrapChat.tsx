/** Ловушки мозга v3 — чат с Токсиком. Темп — тапом игрока. Порядок флоу v4: правила → закрытая табличка → 1943 → выбор → кого не видно → щёлк (имя) → в жизни ×3 → о себе → медаль и навык. */
import React, { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { C, F } from '../theme';
import { Txt } from '../ui/text';
import { Ico, LIFE, Medal, Mini, Plane, Plate, TRAP_IDS, ZONE_NAME, type Zone } from './Trap';
import { ChatInput, ChatScreen, CoreReward, Inset, Picks, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { doneOf, markDone } from './progress';

const CY = '#3ae0e0';
const TO: Record<Zone, string> = { motor: 'В мотор', wings: 'В крылья', tail: 'В хвост' };

export function TrapChat({ title, close }: { title: string; close: () => void }) {
  const chat = useChat();
  const { say, me, widget, show } = chat;
  const { width: sw } = useWindowDimensions();
  const pw = Math.min(290, Math.min(sw, 440) - 100);
  const [zone, setZone] = useState<Zone | null>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<number[]>([]);
  const [mine, setMine] = useState('');
  const [caught, setCaught] = useState(1);

  useEffect(() => { (async () => {
    await say('Привет, я Токсик. Здесь мы ловим ловушки мозга — ошибки мышления, в которые попадают все, даже очень умные люди.');
    await say('Как играем: я расскажу короткую историю и задам вопрос. Ты отвечаешь — и мы смотрим, сработала ловушка или нет.');
    await show('plate');
    await say('Название ловушки пока спрятано. Оно откроется, когда разберёмся.');
    await say('История. 1943 год, идёт война. Самолёты возвращаются из боя, в них дыры от пуль.');
    await show('minis');
    await say('Генералы отметили на схеме все дыры. Больше всего их на крыльях и на хвосте.');
    await say('Броня тяжёлая — её хватит только на одно место. Куда её поставить, чтобы домой возвращалось больше самолётов?');
    await say('Тапни по самолёту: мотор, крылья или хвост.', { go: true });
    widget('plane');
  })(); }, []);

  const onZone = async (z: Zone) => {
    setZone(z); me(TO[z]);
    await say(`Принято: ${ZONE_NAME[z]}. А теперь посмотри, чего не было на схеме генералов.`);
    await say('Генералы смотрели только на самолёты, которые вернулись. А те, кому пуля попала в мотор, упали. Их просто нет на схеме.');
    await show('ghosts');
    await say(z === 'motor'
      ? 'Твой ответ — мотор. Это верно: ловушка не сработала.'
      : `Твой ответ — ${ZONE_NAME[z]}. Так же решили и генералы. Ловушка сработала — и это нормально, на неё попадаются почти все.`);
    await say('Вот её имя:', { go: true });
    setOpen(true); await show('plate');
    await say('Ошибка выжившего — когда смотришь только на тех, кто «выжил», и не видишь тех, кто упал.');
    await say('Математик Абрахам Вальд сказал: броню — туда, где дыр нет.');
    await say('Теперь найдём эту ловушку в жизни. Я покажу фразу, которую часто говорят вокруг. Подумай: кого в ней не видно? Потом тапни.', { go: true });
    widget('life:0');
  };
  const onLife = async (i: number) => {
    setSeen((s) => [...s, i]); chat.setAsk(null);
    await wait(700);
    if (i + 1 < LIFE.length) { await say(i === 0 ? 'Видишь? Те, кто упал, молчат. Ещё одна фраза:' : 'И последняя:', { go: true }); widget('life:' + (i + 1)); return; }
    await say('Ловушка везде одна: громкие истории успеха заслоняют тихие провалы.');
    await say('Теперь про тебя. На чей успех ты смотришь, не видя тех, кто упал? Напиши одной фразой — ответ остаётся у тебя.', { go: true });
    widget('input');
  };
  const onSelf = async (v: string) => {
    setMine(v); me(v || 'Пропускаю');
    markDone('tox-traps', 'survivor');
    setCaught(Math.max(1, TRAP_IDS.filter((x) => doneOf('tox-traps').includes(x)).length));
    await say(v ? 'Принято. Теперь ты знаешь, где искать тех, кто упал.' : 'Окей, без следа.');
    await say('Ловушка поймана и лежит в твоей коллекции:');
    await show('medal');
    await say('Противоядие на каждый день — один вопрос: «А где те, кто упал?»');
    await say('За каждую пойманную ловушку растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта карта.');
    await show('reward', true); await wait(900);
    widget('end');
  };

  const render = (w: string, live: boolean, last: boolean) => {
    if (w === 'plate') return last ? <Rise><Plate open={open} /></Rise> : null;
    if (w === 'minis') return <Inset><View style={{ flexDirection: 'row' }}><Mini /><Mini /></View><Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>красные точки — дыры от пуль</Txt></Inset>;
    if (w === 'ghosts') return <Inset tint="rgba(226,75,74,0.06)"><View style={{ flexDirection: 'row' }}><Mini ghost hit /><Mini ghost hit /></View><Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>пуля в мотор — самолёт не вернулся</Txt></Inset>;
    if (w === 'plane') return <Inset><View style={{ paddingTop: 18, paddingBottom: 22 }}><Plane w={pw} pick={zone} onPick={live ? onZone : undefined} /></View></Inset>;
    if (w.startsWith('life:')) {
      const i = +w.slice(5), [k, phrase, hid] = LIFE[i], op = seen.includes(i);
      return (
        <Inset>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', alignSelf: 'stretch' }}>
            <Ico k={k} />
            <Txt style={{ flex: 1, fontFamily: F.serif, fontSize: 20, lineHeight: 24, color: C.cream }}>{phrase}</Txt>
          </View>
          {op ? (
            <View style={{ alignSelf: 'stretch', borderRadius: 16, padding: 12, backgroundColor: 'rgba(58,224,224,0.10)', borderWidth: 1, borderColor: CY }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.2, color: CY, marginBottom: 4 }}>НЕ ВИДНО</Txt>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 21, color: C.cream }}>{hid}</Txt>
            </View>
          ) : live ? (
            <Pressable accessibilityLabel="кого не видно" onPress={() => onLife(i)} style={({ hovered }: any) => ({ alignSelf: 'stretch', borderRadius: 16, paddingVertical: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: CY, backgroundColor: hovered ? 'rgba(58,224,224,0.12)' : 'transparent', alignItems: 'center' })}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: CY }}>Кого здесь не видно? · тап</Txt>
            </Pressable>
          ) : null}
        </Inset>
      );
    }
    if (w === 'medal') return (
      <Inset tint="rgba(58,224,224,0.05)">
        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: CY }}>ЛОВУШКА ПОЙМАНА</Txt>
        <Medal caught={caught} />
        <Txt style={{ fontFamily: F.serif, fontSize: 28, color: C.cream }}>Ошибка выжившего</Txt>
        {mine ? <Txt style={{ fontFamily: F.hand, fontSize: 22, color: C.cream, textAlign: 'center' }}>«{mine}»</Txt> : null}
      </Inset>
    );
    if (w === 'reward') return <CoreReward h="toxic" skill="Критическое мышление" decks={['tox-traps']} fog={['skill-07-l', 'skill-28-l', 'skill-46-l']} />;
    if (!live) return null;
    if (w === 'input') return <ChatInput ph="Я смотрю на…" color={CY} onSend={onSelf} onSkip={() => onSelf('')} />;
    if (w === 'end') return <Picks items={[{ t: 'В коллекцию', tone: 'peach', on: close }]} />;
    return null;
  };

  return <ChatScreen h="toxic" title={`${title} · ошибка выжившего`} close={close} chat={chat} render={render} />;
}
