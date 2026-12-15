/** Габил: «Попробуй сам» — одно действие на 10–15 секунд, результат виден сразу. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { C, F, R } from '../theme';
import { EMO_BY, type EmoId } from '../content/rooms/emo';
import { Txt } from '../ui/text';
import { WheelH } from './WheelH';
import { Steps3H } from './Steps3H';
import { Simple } from './Feel';

export const HAS_DEMO = ['wheel', 'steps', 'cards', 'bubble', 'exp', 'pieces', 'skill', 'ticket', 'guess'];

const Done = ({ t }: { t: string }) => <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: '#3DD68C', textAlign: 'center', marginTop: 10 }}>{t}</Txt>;
const Box = ({ children }: { children: React.ReactNode }) => (
  <View style={{ borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(246,234,214,0.15)', backgroundColor: 'rgba(10,8,16,0.55)', padding: 14 }}>{children}</View>
);
const Btn = ({ t, on, dim, onPress, color = C.peach }: { t: string; on?: boolean; dim?: boolean; onPress?: () => void; color?: string }) => (
  <Pressable onPress={onPress} style={({ hovered }: any) => ({ flex: 1, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1.5, borderColor: on || hovered ? color : 'rgba(246,234,214,0.25)', backgroundColor: on ? color + '33' : 'transparent', opacity: dim ? 0.25 : 1 })}>
    <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.cream, textAlign: 'center' }}>{t}</Txt>
  </Pressable>
);

function Wheel() {
  const [e, setE] = useState<EmoId | undefined>();
  return <Box><View style={{ alignItems: 'center' }}><WheelH size={240} on={e} onPick={setE} /></View>{e ? <Done t={`Твоё чувство: ${EMO_BY[e].name}`} /> : <Txt style={{ color: C.text2, textAlign: 'center', marginTop: 8 }}>Тапни любой сектор</Txt>}</Box>;
}
function Steps() {
  const [l, setL] = useState<number | undefined>();
  const e = EMO_BY.joy;
  return <Box><Steps3H color={e.color} words={e.steps as any} h={150} level={l} onLevel={setL} lit />{l != null ? <Done t={`Сила: ${['тихо', 'обычно', 'громко'][l]}`} /> : <Txt style={{ color: C.text2, textAlign: 'center', marginTop: 8 }}>Тапни ступень</Txt>}</Box>;
}
function Cards() {
  const [k, setK] = useState<number | null>(null);
  return <Box><View style={{ flexDirection: 'row', gap: 10 }}>{['Прожить это чувство', 'Переключиться на другое'].map((t, i) => <Btn key={t} t={t} on={k === i} dim={k != null && k !== i} onPress={() => setK(i)} />)}</View>{k != null ? <Done t="Выбор ушёл дальше по флоу" /> : null}</Box>;
}
function Bubble() {
  const [k, setK] = useState<number | null>(null);
  const a = useRef(new Animated.Value(0)).current;
  const opts = ['Уже знаю этот', 'Смотрю!'];
  useEffect(() => { if (k != null) Animated.timing(a, { toValue: 1, duration: 450, useNativeDriver: false }).start(); }, [k]);
  return (
    <Box>
      <View style={{ alignSelf: 'flex-start', maxWidth: '80%', backgroundColor: 'rgba(246,234,214,0.08)', borderRadius: 16, padding: 10 }}><Txt style={{ color: C.cream }}>Вот фильм под твоё настроение.</Txt></View>
      {k != null ? <Animated.View style={{ alignSelf: 'flex-end', marginTop: 10, backgroundColor: C.peach, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] }}><Txt style={{ color: '#1b1210', fontFamily: F.sansSemi }}>{opts[k]}</Txt></Animated.View> : null}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, opacity: k != null ? 0.2 : 1 }}>{opts.map((t, i) => <Btn key={t} t={t} onPress={k == null ? () => setK(i) : undefined} />)}</View>
    </Box>
  );
}
function Exp() {
  const [k, setK] = useState<number | null>(null);
  const o = [['Звоню сам', 62], ['Жду, пока позвонят', 38]] as const;
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (k != null) Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: false }).start(); }, [k]);
  return (
    <Box>
      <Txt style={{ fontFamily: F.serif, fontSize: 20, color: C.cream, marginBottom: 10 }}>Давно не было разговора с другом. Что делаешь?</Txt>
      {o.map(([t, p], i) => (
        <Pressable key={t} onPress={() => k == null && setK(i)} style={{ marginBottom: 8, borderRadius: 12, borderWidth: 1.5, borderColor: k === i ? C.peach : 'rgba(246,234,214,0.25)', overflow: 'hidden' }}>
          {k != null ? <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: (k === i ? C.peach : '#8E8A86') + '44', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', p + '%'] }) }} /> : null}
          <View style={{ flexDirection: 'row', padding: 12 }}><Txt style={{ color: C.cream, flex: 1, fontFamily: F.sansSemi }}>{t}</Txt>{k != null ? <Txt style={{ color: C.cream }}>{p}%</Txt> : null}</View>
        </Pressable>
      ))}
      {k != null ? <Done t={k === 0 ? 'Ты как большинство' : 'Так делает каждый третий — ты не один'} /> : null}
    </Box>
  );
}
function Pieces() {
  const right = ['Мне тебя', 'не хватает', 'в эти дни'];
  const [got, setGot] = useState<string[]>([]);
  const [bad, setBad] = useState('');
  const left = ['в эти дни', 'Мне тебя', 'не хватает'].filter((x) => !got.includes(x));
  const tap = (x: string) => { if (x === right[got.length]) { setGot([...got, x]); setBad(''); } else { setBad(x); setTimeout(() => setBad(''), 400); } };
  return (
    <Box>
      <View style={{ minHeight: 48, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.3)', padding: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignSelf: got.length === 3 ? 'flex-end' : 'stretch', backgroundColor: got.length === 3 ? C.peach : 'transparent' }}>
        <Txt style={{ color: got.length === 3 ? '#1b1210' : C.cream, fontFamily: F.sansSemi }}>{got.join(' ') || 'собери фразу…'}</Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>{left.map((x) => <Pressable key={x} onPress={() => tap(x)} style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: bad === x ? '#E24B4A' : 'rgba(246,234,214,0.3)' }}><Txt style={{ color: C.cream }}>{x}</Txt></Pressable>)}</View>
      {got.length === 3 ? <Done t="Реплика ушла в чат" /> : null}
    </Box>
  );
}
function Skill() {
  const [n, setN] = useState(1);
  const a = useRef(new Animated.Value(1 / 3)).current;
  const up = () => { const m = Math.min(3, n + 1); setN(m); Animated.timing(a, { toValue: m / 3, duration: 500, useNativeDriver: false }).start(); };
  return (
    <Box>
      <Txt style={{ fontFamily: F.serif, fontSize: 22, color: C.cream }}>Тишь <Txt style={{ fontSize: 14, color: C.text2 }}>· навык Зен</Txt></Txt>
      <View style={{ height: 12, borderRadius: 6, backgroundColor: 'rgba(246,234,214,0.1)', marginTop: 10, overflow: 'hidden' }}><Animated.View style={{ height: 12, backgroundColor: '#d6b470', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /></View>
      <Txt style={{ color: C.text2, marginTop: 6 }}>{n} / 3 очка</Txt>
      {n < 3 ? <View style={{ marginTop: 10 }}><Btn t="Пройти карту  +1" onPress={up} color="#d6b470" /></View> : <Done t="Навык «Тишь» открыт — светлая сторона" />}
    </Box>
  );
}
function Ticket() {
  const [k, setK] = useState(false);
  return (
    <Box>
      <View style={{ borderRadius: 14, backgroundColor: '#f7eed9', padding: 14, transform: [{ rotate: k ? '-4deg' : '0deg' }, { scale: k ? 0.8 : 1 }] }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.2, color: '#8a5a2b' }}>БИЛЕТ ОТ ВЕРГИЛИИ</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 24, color: '#1b1210' }}>Любовное настроение</Txt>
      </View>
      {k ? <Done t="Билет в коллекции · 4 билета" /> : <View style={{ marginTop: 12 }}><Btn t="Забрать билет" onPress={() => setK(true)} /></View>}
    </Box>
  );
}
function Guess() {
  const [d, setD] = useState(false);
  return d ? <Done t="Карта пройдена — так выглядит угадайка" /> : <Simple id="fear" done={() => setD(true)} />;
}

export function MechDemo({ id }: { id: string }) {
  const M: Record<string, () => React.ReactElement> = { wheel: Wheel, steps: Steps, cards: Cards, bubble: Bubble, exp: Exp, pieces: Pieces, skill: Skill, ticket: Ticket, guess: Guess };
  const X = M[id];
  return X ? <X /> : null;
}
