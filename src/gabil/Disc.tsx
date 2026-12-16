/** Колода «Тесты» · карта «DISC» — механика свайпов из игры Паши «30 дней до релиза», но без проигрыша:
 *  4 шкалы D·I·S·C сверху копят выбранные стили, какая буква больше — тот ты и есть.
 *  Феникс ведёт в чате (правила, результат, сторис), свайпы — на весь экран. Темп — тапом игрока. */
import React, { useRef, useState, useEffect } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { C, F, HOUSE_THEME, type HouseId } from '../theme';
import { HERO } from '../assets';
import { Txt } from '../ui/text';
import { ChatScreen, CoreReward, Inset, Picks, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { HERO_NAME } from './data';
import { markDone } from './progress';
import { FamousBlock } from './Famous';

type L = 'D' | 'I' | 'S' | 'C';
const LET: L[] = ['D', 'I', 'S', 'C'];
const INFO: Record<L, { name: string; who: string; col: string; hero: HouseId; motto: string; power: string; shadow: string; easy: L; spark: L }> = {
  D: { name: 'Доминирование', who: 'Лидер', col: '#e2553f', hero: 'ever', motto: 'Главное — результат.', power: 'Решаешь быстро и берёшь ответственность, когда другие ещё думают.', shadow: 'Можешь давить и не слышать тех, кто медленнее.', easy: 'I', spark: 'S' },
  I: { name: 'Влияние', who: 'Вдохновитель', col: '#f2c14e', hero: 'fenix', motto: 'Главное — люди и энергия.', power: 'Заражаешь идеей и собираешь людей вокруг себя.', shadow: 'Можешь пообещать больше, чем успеешь сделать.', easy: 'S', spark: 'C' },
  S: { name: 'Стабильность', who: 'Опора', col: '#4fb07a', hero: 'zen', motto: 'Главное — чтобы всем было хорошо.', power: 'На тебя можно положиться: рядом с тобой спокойно.', shadow: 'Можешь молчать, лишь бы не было конфликта.', easy: 'C', spark: 'D' },
  C: { name: 'Соответствие', who: 'Аналитик', col: '#4a8fe0', hero: 'prisma', motto: 'Главное — сделать правильно.', power: 'Видишь детали и ошибки, которые пропускают все.', shadow: 'Можешь застрять в проверках и критике.', easy: 'S', spark: 'I' },
};

/** 12 ситуаций: каждая пара стилей встречается дважды, каждая буква — 6 раз. Оба ответа звучат одинаково достойно. */
type Q = { h: HouseId; t: string; a: [string, L]; b: [string, L] };
const QS: Q[] = [
  { h: 'ever', t: 'Друзья полгода говорят: «Надо съездить в горы». И никто ничего не делает. Твой ход?', a: ['Покупаю билеты на всех', 'D'], b: ['Создаю чат и зажигаю всех', 'I'] },
  { h: 'zen', t: 'Подруга просит помочь с переездом в субботу. А у тебя на выходные был свой план.', a: ['Еду помогать — план подождёт', 'S'], b: ['Помогу, но чётко: с 10 до 14', 'C'] },
  { h: 'toxic', t: 'Коллега на встрече называет цифры. Ты видишь, что они неверные.', a: ['Молча проверю и напишу ему после', 'C'], b: ['Сразу говорю: «Это не так»', 'D'] },
  { h: 'fenix', t: 'Свадьба друга. Ведущий не приехал. Все смотрят на тебя.', a: ['Беру микрофон — будет шоу', 'I'], b: ['Тихо ищу замену и успокаиваю жениха', 'S'] },
  { h: 'prisma', t: 'Начальник даёт срочный проект «на вчера». Команда и так на пределе.', a: ['Сначала узнаю, как держатся люди', 'S'], b: ['Беру и сжимаю сроки', 'D'] },
  { h: 'virgilia', t: 'Ты собираешь отпуск мечты. С чего начинаешь?', a: ['Еду туда, куда зовут друзья', 'I'], b: ['Читаю отзывы и строю маршрут', 'C'] },
  { h: 'tech', t: 'Твою идею на совещании никто не поддержал. Тишина.', a: ['Договорюсь с каждым по отдельности', 'I'], b: ['Сделаю сам и покажу результат', 'D'] },
  { h: 'zen', t: 'Друг пишет в 23:00: «Можно приеду? Мне плохо».', a: ['Ставлю чайник — приезжай', 'S'], b: ['Сначала разберём, что случилось', 'C'] },
  { h: 'ever', t: 'Ты собираешь шкаф из коробки. Инструкция на 40 страниц.', a: ['Раскладываю детали по номерам', 'C'], b: ['Инструкция потом — по ходу пойму', 'D'] },
  { h: 'fenix', t: 'У тебя день рождения. Как отмечаешь?', a: ['Ужин с тремя самыми близкими', 'S'], b: ['Большая вечеринка и музыка', 'I'] },
  { h: 'toxic', t: 'В очереди кто-то спокойно встаёт перед тобой.', a: ['Говорю прямо: «Вы за мной»', 'D'], b: ['Пропускаю — не стоит нервов', 'S'] },
  { h: 'prisma', t: 'Завтра важная презентация. Как готовишься?', a: ['Проверяю каждую цифру и слайд', 'C'], b: ['Придумываю истории — зал будет мой', 'I'] },
];
const REACT: Record<L, string> = {
  D: 'Ты двигатель: пока другие обсуждают, ты уже делаешь. Узнаёшь себя?',
  I: 'Ты зажигаешь людей: рядом с тобой хочется действовать. Узнаёшь себя?',
  S: 'Ты опора: рядом с тобой людям спокойно и надёжно. Узнаёшь себя?',
  C: 'Ты видишь то, что пропускают все: детали, ошибки, факты. Узнаёшь себя?',
};
const ZERO = (): Record<L, number> => ({ D: 0, I: 0, S: 0, C: 0 });
const top2 = (s: Record<L, number>) => [...LET].sort((x, y) => s[y] - s[x]);

/** 4 шкалы сверху: буква + название, наполняются выбором */
function Meters({ s, last }: { s: Record<L, number>; last: L | null }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {LET.map((k) => <Meter key={k} k={k} n={s[k]} hit={last === k} />)}
    </View>
  );
}
function Meter({ k, n, hit }: { k: L; n: number; hit: boolean }) {
  const a = useRef(new Animated.Value(0)).current;
  const f = useRef(new Animated.Value(n / 6)).current;
  useEffect(() => { Animated.timing(f, { toValue: n / 6, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); if (hit) { a.setValue(1); Animated.timing(a, { toValue: 0, duration: 700, useNativeDriver: false }).start(); } }, [n]);
  const i = INFO[k];
  return (
    <Animated.View style={{ flex: 1, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 4, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1.5,
      borderColor: a.interpolate({ inputRange: [0, 1], outputRange: ['rgba(255,255,255,0.12)', i.col] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] }}>
      <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 30, color: i.col }}>{k}</Txt>
      <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.sansSemi, fontSize: 9, letterSpacing: -0.2, color: C.text2 }}>{i.name}</Txt>
      <View style={{ alignSelf: 'stretch', height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 6, marginHorizontal: 6, overflow: 'hidden' }}>
        <Animated.View style={{ height: 6, borderRadius: 3, backgroundColor: i.col, width: f.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
    </Animated.View>
  );
}

/** экран свайпов на весь экран */
function Swipe({ onDone, onClose }: { onDone: (s: Record<L, number>) => void; onClose: () => void }) {
  const { width: sw, height: sh } = useWindowDimensions();
  const cw = Math.min(360, Math.min(sw, 440) - 32), ch = Math.max(360, Math.min(480, sh - 330));
  const [i, setI] = useState(0);
  const [s, setS] = useState(ZERO);
  const [last, setLast] = useState<L | null>(null);
  const busy = useRef(false);
  const x = useRef(new Animated.Value(0)).current;
  const q = QS[i];
  const pick = (side: 'a' | 'b') => {
    if (busy.current) return; busy.current = true;
    const l = q[side][1];
    Animated.timing(x, { toValue: side === 'a' ? -sw : sw, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: false }).start(() => {
      const ns = { ...s, [l]: s[l] + 1 }; setS(ns); setLast(l);
      if (i + 1 >= QS.length) { setTimeout(() => onDone(ns), 500); return; }
      x.setValue(0); setI(i + 1); busy.current = false;
    });
  };
  const pr = useRef(pick); pr.current = pick;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6,
    onStartShouldSetPanResponder: () => false,
    onPanResponderMove: (_, g) => x.setValue(g.dx),
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 90) pr.current(g.dx > 0 ? 'b' : 'a'); else Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(); },
    onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(),
  })).current;
  const t = HOUSE_THEME[q.h];
  const rot = x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-14deg', '0deg', '14deg'] });
  const la = x.interpolate({ inputRange: [-90, -20, 0], outputRange: [1, 0, 0], extrapolate: 'clamp' });
  const ra = x.interpolate({ inputRange: [0, 20, 90], outputRange: [0, 0, 1], extrapolate: 'clamp' });
  return (
    <View style={{ flex: 1, backgroundColor: '#0e0a14', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 18, gap: 12, alignItems: 'center' }}>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable onPress={onClose} accessibilityLabel="закрыть" style={{ padding: 6 }}><Txt style={{ fontSize: 20, color: C.text2 }}>‹</Txt></Pressable>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.4, color: C.text2 }}>СИТУАЦИЯ <Txt style={{ color: C.cream }}>{i + 1}</Txt> ИЗ {QS.length}</Txt>
        <View style={{ width: 30 }} />
      </View>
      <View style={{ alignSelf: 'stretch' }}><Meters s={s} last={last} /></View>
      <View style={{ width: cw, height: ch }}>
        <View style={{ position: 'absolute', top: 12, left: 10, right: 10, bottom: -6, borderRadius: 28, backgroundColor: '#17121c', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }} />
        <Animated.View {...pan.panHandlers} style={{ width: cw, height: ch, borderRadius: 28, overflow: 'hidden', backgroundColor: '#141015', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', transform: [{ translateX: x }, { rotate: rot }], cursor: 'grab' } as object}>
          <View style={{ flex: 56, backgroundColor: t.s1, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }}>
            <View style={{ position: 'absolute', width: cw * 0.9, height: cw * 0.9, borderRadius: cw, backgroundColor: t.accent, opacity: 0.18, top: 10 }} />
            <Image source={HERO[q.h].po} resizeMode="contain" style={{ width: cw * 0.7, height: '94%' }} />
            <View style={{ position: 'absolute', left: 16, bottom: 10 }}>
              <Txt style={{ fontFamily: F.serif, fontSize: 26, color: C.cream, textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 10 } as object}>{HERO_NAME[q.h]}</Txt>
            </View>
            <Animated.View style={{ position: 'absolute', top: 14, left: 14, maxWidth: '70%', opacity: la, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(13,13,13,0.9)', borderWidth: 1.5, borderColor: C.peach }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.peach }}>{q.a[0]}</Txt>
            </Animated.View>
            <Animated.View style={{ position: 'absolute', top: 14, right: 14, maxWidth: '70%', opacity: ra, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(13,13,13,0.9)', borderWidth: 1.5, borderColor: C.peach }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.peach, textAlign: 'right' }}>{q.b[0]}</Txt>
            </Animated.View>
          </View>
          <View style={{ flex: 44, padding: 18, justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 27, color: C.cream }}>{q.t}</Txt>
          </View>
        </Animated.View>
      </View>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', gap: 10 }}>
        {(['a', 'b'] as const).map((k) => (
          <Pressable key={k} accessibilityLabel={q[k][0]} onPress={() => pick(k)} style={({ hovered }: any) => ({ flex: 1, minHeight: 58, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? 'rgba(244,180,138,0.14)' : 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: hovered ? C.peach : 'rgba(255,255,255,0.14)' })}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 14, lineHeight: 18, color: C.cream, textAlign: 'center' }}>{k === 'a' ? '← ' : ''}{q[k][0]}{k === 'b' ? ' →' : ''}</Txt>
          </Pressable>
        ))}
      </View>
      {i < 2 ? <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>Свайпни карту или нажми на ответ</Txt> : null}
    </View>
  );
}

function Result({ s }: { s: Record<L, number> }) {
  const [a, b] = top2(s);
  const pair = s[a] - s[b] <= 1;
  const i = INFO[a];
  return (
    <Rise>
      <View style={{ marginLeft: 38, borderRadius: 24, padding: 18, gap: 12, backgroundColor: '#15111a', borderWidth: 1.5, borderColor: i.col, alignItems: 'center' }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.6, color: C.text2 }}>ТВОЙ СТИЛЬ ПО DISC</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 72, lineHeight: 76, color: i.col }}>{a}</Txt>
          {pair ? <Txt style={{ fontFamily: F.serif, fontSize: 44, lineHeight: 76, color: INFO[b].col }}>/{b}</Txt> : null}
        </View>
        <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 30, color: C.cream }}>{i.who}{pair ? ` + ${INFO[b].who.toLowerCase()}` : ''}</Txt>
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: i.col }}>{i.motto}</Txt>
        <View style={{ alignSelf: 'stretch', gap: 8 }}>
          {LET.map((k) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Txt style={{ width: 18, fontFamily: F.serif, fontSize: 20, color: INFO[k].col }}>{k}</Txt>
              <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <View style={{ height: 8, borderRadius: 4, width: `${(s[k] / 6) * 100}%`, backgroundColor: INFO[k].col }} />
              </View>
              <Txt style={{ width: 34, fontFamily: F.sans, fontSize: 12, color: C.text2, textAlign: 'right' }}>{s[k]} из 6</Txt>
            </View>
          ))}
        </View>
        <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 4 }}>
          <Line k="Суперсила" t={i.power} col="#3DD68C" />
          <Line k="Тень" t={i.shadow} col="#e0703f" />
          <Line k="Легко с" t={`${INFO[i.easy].who} (${i.easy})`} col={C.text2} />
          <Line k="Искрит с" t={`${INFO[i.spark].who} (${i.spark}) — зато вместе вы сильнее`} col={C.text2} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', marginTop: 4, padding: 10, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)' }}>
          <Image source={HERO[i.hero].av} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: i.col }} />
          <Txt style={{ flex: 1, fontFamily: F.sans, fontSize: 14, lineHeight: 19, color: C.cream }}>Твой двойник в Обители — <Txt style={{ fontFamily: F.sansBold }}>{HERO_NAME[i.hero]}</Txt></Txt>
        </View>
        <View style={{ alignSelf: 'stretch' }}><FamousBlock col={i.col} /></View>
      </View>
    </Rise>
  );
}
const Line = ({ k, t, col }: { k: string; t: string; col: string }) => (
  <View style={{ gap: 1 }}>
    <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.2, color: col }}>{k.toUpperCase()}</Txt>
    <Txt style={{ fontFamily: F.sans, fontSize: 14, lineHeight: 19, color: C.cream }}>{t}</Txt>
  </View>
);

function Stories({ s }: { s: Record<L, number> }) {
  const [a] = top2(s); const i = INFO[a];
  const W = 150, H = 266;
  const fr = (kick: string, top: string, mid: React.ReactNode, foot: React.ReactNode) => (
    <View style={{ width: W, height: H, borderRadius: 18, padding: 12, justifyContent: 'space-between', backgroundColor: '#15111a', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
      <View style={{ gap: 4 }}><Txt style={{ fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1.4, color: C.text2 }}>{kick}</Txt><Txt style={{ fontFamily: F.serif, fontSize: 17, lineHeight: 20, color: C.cream }}>{top}</Txt></View>
      <View style={{ alignItems: 'center' }}>{mid}</View>
      <View style={{ alignItems: 'center', minHeight: 26 }}>{foot}</View>
    </View>
  );
  const big = (t: string, col: string) => <Txt style={{ fontFamily: F.serif, fontSize: 70, lineHeight: 74, color: col }}>{t}</Txt>;
  return (
    <Rise>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginLeft: 38 }} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
        {fr('DISC · 1/3', 'Угадай мою букву', big('?', C.text2), <Txt style={{ fontFamily: F.sans, fontSize: 11, color: C.text2 }}>D · I · S · C</Txt>)}
        {fr('DISC · 2/3', `Я — ${i.who.toLowerCase()}`, big(a, i.col), <Txt style={{ fontFamily: F.sansSemi, fontSize: 11, color: i.col, textAlign: 'center' }}>{i.motto}</Txt>)}
        {fr('DISC · 3/3', 'А ты какая буква?', big('?', C.peach), <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: C.peach }}><Txt style={{ fontFamily: F.sansBold, fontSize: 11, color: C.night }}>Пройти тест</Txt></View>)}
      </ScrollView>
    </Rise>
  );
}

export function DiscCard({ title, close }: { title: string; close: () => void }) {
  const [n, setN] = useState(0);
  return <Run key={n} first={n === 0} title={title} close={close} again={() => setN(n + 1)} />;
}

function Run({ first, title, close, again }: { first: boolean; title: string; close: () => void; again: () => void }) {
  const chat = useChat();
  const { say, me, widget, show } = chat;
  const [play, setPlay] = useState(false);
  const [res, setRes] = useState<Record<L, number> | null>(null);

  useEffect(() => { (async () => {
    if (first) {
      await say('Привет, я Феникс. Сейчас узнаем твой стиль — по модели DISC. По ней компании во всём мире понимают, как люди действуют и общаются.');
      await say('В DISC четыре стиля. В каждом из нас есть все четыре, но один ведёт:');
      await show('letters');
      await say('Как играем: 12 ситуаций из жизни. Свайпни карту влево или вправо — что ты сделаешь на самом деле, а не как «правильно».');
      await say('Правильных ответов нет. Думай не дольше пары секунд — первая реакция самая честная.', { go: true });
    } else await say('Ещё раз? Ситуации те же — интересно, совпадёт ли буква.', { go: true });
    widget('start');
  })(); }, []);

  const done = async (s: Record<L, number>) => {
    setPlay(false); setRes(s);
    const [a, b] = top2(s); const i = INFO[a];
    markDone('fen-tests', 'disc');
    await wait(300);
    await say('Готово. Смотри, какая буква набралась больше всех:');
    await show('result');
    await say(s[a] - s[b] <= 1
      ? `У тебя почти поровну ${a} и ${b} — так бывает часто. Ты сочетаешь два стиля и переключаешься между ними.`
      : REACT[a]);
    await say('Хочешь собрать сторис? Друзья угадают твою букву — и захотят узнать свою.', { go: true });
    widget('consent');
  };
  const finish = async (st: boolean) => {
    me(st ? 'Собрать сторис' : 'Оставить себе');
    if (st) { await say('Вот три сторис: загадка, твоя буква и приглашение пройти тест.'); await show('stories'); }
    else await say('Хорошо. Результат остаётся у тебя.');
    await say('За каждый тест растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта карта.');
    await show('reward', true); await wait(900);
    widget('end');
  };

  const render = (w: string, live: boolean) => {
    if (w === 'letters') return (
      <Inset>
        <View style={{ alignSelf: 'stretch', gap: 10 }}>
          {LET.map((k) => (
            <View key={k} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Txt style={{ width: 28, fontFamily: F.serif, fontSize: 32, lineHeight: 34, color: INFO[k].col, textAlign: 'center' }}>{k}</Txt>
              <View style={{ flex: 1 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.cream }}>{INFO[k].name} · {INFO[k].who.toLowerCase()}</Txt>
                <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>{INFO[k].motto}</Txt>
              </View>
            </View>
          ))}
        </View>
      </Inset>
    );
    if (w === 'result') return res ? <Result s={res} /> : null;
    if (w === 'stories') return res ? <Stories s={res} /> : null;
    if (w === 'reward') return <CoreReward h="fenix" skill="Харизма" decks={['fen-tests']} fog={['skill-05-l', 'skill-26-l', 'skill-41-l']} />;
    if (!live) return null;
    if (w === 'start') return <Picks items={[{ t: 'Поехали · 2 минуты', tone: 'go', on: () => { me('Поехали'); setPlay(true); } }]} />;
    if (w === 'consent') return <Picks items={[{ t: 'Собрать сторис', tone: 'go', on: () => finish(true) }, { t: 'Оставить себе', on: () => finish(false) }]} />;
    if (w === 'end') return <Picks items={[{ t: 'Пройти ещё раз', on: again }, { t: 'К колодам', tone: 'peach', on: close }]} />;
    return null;
  };

  return (
    <View style={{ flex: 1 }}>
      <ChatScreen h="fenix" title={`${title} · DISC`} close={close} chat={chat} render={render} />
      {play ? <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}><Swipe onDone={done} onClose={() => { setPlay(false); chat.setAsk('start'); }} /></View> : null}
    </View>
  );
}
