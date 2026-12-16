/** Ловушки мозга v2 — чат с Токсиком по образцу Кинотерапии. Карта «Ошибка выжившего»: самолёт, щёлк, ловушка в жизни, свой пример, медаль. */
import React, { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { C, F } from '../theme';
import { Txt } from '../ui/text';
import { Ico, LIFE, Medal, Mini, Plane, Plate, TRAP_IDS, ZONE_NAME, type Zone } from './Trap';
import { ChatInput, ChatScreen, Inset, Picks, cap, useChat, wait } from './Chat';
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
    await say('Я Токсик. Сейчас проверим, ловится ли твой мозг. Спойлер: ловится у всех.');
    show('plate'); await wait(500);
    await say('1943 год. Самолёты вернулись из боя. Генералы отметили на схеме все дыры от пуль.');
    show('minis'); await wait(700);
    await say('Броня тяжёлая — хватит на одно место. Куда ставим? Тапни по самолёту.');
    widget('plane');
  })(); }, []);

  const onZone = async (z: Zone) => {
    setZone(z); me(TO[z]);
    await say(z === 'motor' ? 'Мотор? Там же почти нет дыр. Смело.' : `${cap(ZONE_NAME[z])}. Логично — там больше всего дыр. Генералы решили так же.`);
    await say('А теперь главное. Самолёты с дырой в моторе не вернулись. Их просто нет на схеме.');
    show('ghosts'); await wait(900);
    setOpen(true); show('plate'); await wait(600);
    await say(z === 'motor' ? 'Ловушка не сработала — ты рассуждаешь как математик Абрахам Вальд.' : 'Ловушка сработала. У неё есть имя — ошибка выжившего.');
    await say('Вальд сказал: броню — туда, где дыр нет.');
    await say('Та же ловушка в жизни. Кого здесь не видно?');
    widget('life:0');
  };
  const onLife = async (i: number) => {
    setSeen((s) => [...s, i]);
    await wait(900);
    if (i + 1 < LIFE.length) { await say(i === 0 ? 'Ещё один.' : 'И последний.'); widget('life:' + (i + 1)); return; }
    await say('Твоя очередь. На чей успех ты смотришь, не видя тех, кто упал?');
    widget('input');
  };
  const onSelf = async (v: string) => {
    setMine(v); me(v || 'Пропускаю');
    markDone('tox-traps', 'survivor');
    setCaught(Math.max(1, TRAP_IDS.filter((x) => doneOf('tox-traps').includes(x)).length));
    await say(v ? 'Принято. Теперь ты знаешь, где искать тех, кто упал.' : 'Окей, без следа.');
    show('medal'); await wait(1000);
    await say('Противоядие на каждый день — один вопрос: «А где те, кто упал?»');
    widget('end');
  };

  const render = (w: string, live: boolean, last: boolean) => {
    if (w === 'plate') return last ? <Rise><Plate open={open} /></Rise> : null;
    if (w === 'minis') return <Inset><View style={{ flexDirection: 'row' }}><Mini /><Mini /></View></Inset>;
    if (w === 'ghosts') return <Inset tint="rgba(226,75,74,0.06)"><View style={{ flexDirection: 'row' }}><Mini ghost hit /><Mini ghost hit /></View><Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>их нет на схеме генералов</Txt></Inset>;
    if (w === 'plane') return <Inset><View style={{ paddingTop: 18, paddingBottom: 22 }}><Plane w={pw} pick={zone} onPick={live ? onZone : undefined} /></View></Inset>;
    if (w.startsWith('life:')) {
      const i = +w.slice(5), [k, say1, hid] = LIFE[i], op = seen.includes(i);
      return (
        <Inset>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', alignSelf: 'stretch' }}>
            <Ico k={k} />
            <Txt style={{ flex: 1, fontFamily: F.serif, fontSize: 20, lineHeight: 24, color: C.cream }}>{say1}</Txt>
          </View>
          {op ? (
            <View style={{ alignSelf: 'stretch', borderRadius: 16, padding: 12, backgroundColor: 'rgba(58,224,224,0.10)', borderWidth: 1, borderColor: CY }}>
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
    if (!live) return null;
    if (w === 'input') return <ChatInput ph="Я смотрю на…" color={CY} onSend={onSelf} onSkip={() => onSelf('')} />;
    if (w === 'end') return <Picks items={[{ t: 'В коллекцию', tone: 'peach', on: close }]} />;
    return null;
  };

  return <ChatScreen h="toxic" title={`${title} · ошибка выжившего`} close={close} chat={chat} render={render} />;
}
