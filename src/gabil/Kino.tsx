/** Кинотерапия: колесо чувств (Паши) → сила (лесенка Паши) → побыть/выйти → фильм → смотрел? → сцена. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { C, F, HOUSE_THEME, R, S, T } from '../theme';
import { Avatar, Button, Chip } from '../ui/kit';
import { Txt } from '../ui/text';
import { Steps3, Wheel } from '../screens/Emo';
import { EMO_BY, type EmoId } from '../content/rooms/emo';

type Film = { t: string; y: number; c: string; e: EmoId[]; need: 'stay' | 'out'; why: string; scene: string };
/** Временные фильмы до ночного ресерча (факты проверены вручную) */
const FILMS: Film[] = [
  { t: 'Амели', y: 2001, c: 'Франция', e: ['sad', 'trust'], need: 'out', why: 'одиночество тихо превращается в заботу о других', scene: 'Амели пускает камешки по каналу Сен-Мартен.' },
  { t: 'Маленькая мисс Счастье', y: 2006, c: 'США', e: ['sad', 'anger'], need: 'out', why: 'у каждого в семье своя беда, а выход один — вместе', scene: 'Вся семья толкает жёлтый автобус, чтобы он завёлся.' },
  { t: 'День сурка', y: 1993, c: 'США', e: ['sad', 'disgust', 'anger'], need: 'out', why: 'один и тот же день, пока не начнёшь его проживать', scene: 'Фил играет на пианино на городском празднике.' },
  { t: 'Невероятная жизнь Уолтера Митти', y: 2013, c: 'США', e: ['fear', 'anticip'], need: 'out', why: 'человек, который только мечтал, выходит в настоящий мир', scene: 'Уолтер прыгает в вертолёт в Гренландии.' },
  { t: 'Унесённые призраками', y: 2001, c: 'Япония', e: ['fear', 'surprise'], need: 'stay', why: 'страшно, но страх тут — дверь, а не стена', scene: 'Тихиро едет в поезде, который идёт прямо по воде.' },
  { t: 'Мой сосед Тоторо', y: 1988, c: 'Япония', e: ['anticip', 'trust', 'joy'], need: 'stay', why: 'ожидание бывает тёплым', scene: 'Остановка под дождём: девочки дают Тоторо зонт.' },
  { t: '1+1', y: 2011, c: 'Франция', e: ['joy', 'trust', 'anger'], need: 'out', why: 'двое очень разных людей учат друг друга жить', scene: 'Дрисс танцует на дне рождения Филиппа.' },
  { t: 'Вечное сияние чистого разума', y: 2004, c: 'США', e: ['sad', 'disgust'], need: 'stay', why: 'про то, что даже больное хочется помнить', scene: 'Дом на пляже Монток рушится прямо на героях.' },
  { t: 'Король говорит!', y: 2010, c: 'Великобритания', e: ['anger', 'fear'], need: 'out', why: 'злость на себя можно превратить в голос', scene: 'Лог разрешает королю ругаться — и он перестаёт заикаться.' },
];

function Bub({ h, text }: { h: 'virgilia'; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: S.s2, alignItems: 'flex-end', paddingRight: 30 }}>
      <Avatar h={h} size={30} />
      <View style={{ flexShrink: 1, backgroundColor: HOUSE_THEME.virgilia.s2, borderRadius: R.md, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Txt style={[T.body, { color: C.cream }]}>{text}</Txt>
      </View>
    </View>
  );
}

export function KinoCard({ done }: { done: (v: 'up' | 'down') => void }) {
  const [emo, setEmo] = useState<EmoId | undefined>();
  const [step, setStep] = useState(0);
  const [lvl, setLvl] = useState<number | undefined>();
  const [need, setNeed] = useState<'stay' | 'out' | null>(null);
  const [skip, setSkip] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const e = emo ? EMO_BY[emo] : null;
  const pool = e && need ? [...FILMS.filter((f) => f.e.includes(e.id) && f.need === need), ...FILMS.filter((f) => f.e.includes(e.id) && f.need !== need), ...FILMS] : [];
  const film = pool.find((f) => !skip.includes(f.t));
  const head = (n: number, q: string) => (
    <View style={{ gap: S.s2 }}>
      <Txt style={[T.kicker, { color: HOUSE_THEME.virgilia.label }]}>ВЕРГИЛИЯ · {n} ИЗ 3</Txt>
      <Txt style={[T.question, { color: C.cream }]}>{q}</Txt>
    </View>
  );
  if (step === 0) return (
    <View style={{ gap: S.s4 }}>
      {head(1, 'Что у тебя внутри прямо сейчас?')}
      <View style={{ alignItems: 'center' }}><Wheel size={320} on={emo} onPick={setEmo} /></View>
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>{e ? e.name + ' — ' + e.short : 'Тапни по колесу'}</Txt>
      {e ? <Button title="Дальше" onPress={() => setStep(1)} /> : null}
    </View>
  );
  if (step === 1 && e) return (
    <View style={{ gap: S.s4 }}>
      {head(2, `Насколько громко звучит ${e.name.toLowerCase()}?`)}
      <View style={{ alignItems: 'center', marginTop: S.s4 }}><Steps3 color={e.color} words={e.steps} lit h={260} level={lvl} onLevel={setLvl} /></View>
      {lvl !== undefined ? <Button title="Дальше" onPress={() => setStep(2)} /> : null}
    </View>
  );
  if (step === 2 && e) return (
    <View style={{ gap: S.s3 }}>
      {head(3, 'Что тебе сейчас нужнее?')}
      {([['stay', 'Побыть в этом', 'Фильм, который не торопит. Прожить чувство вместе с героем.'], ['out', 'Выйти из этого', 'Фильм, после которого хочется встать и открыть окно.']] as const).map(([k, t, s]) => (
        <Pressable key={k} onPress={() => { setNeed(k); setStep(3); }} style={({ pressed }) => [{ borderRadius: R.lg, padding: S.s4, backgroundColor: HOUSE_THEME.virgilia.s1, borderWidth: 1, borderColor: 'rgba(246,234,214,0.16)', gap: 4, opacity: pressed ? 0.8 : 1 }]}>
          <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream }}>{t}</Txt>
          <Txt style={[T.caption, { color: C.text2 }]}>{s}</Txt>
        </Pressable>
      ))}
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>{e.steps[lvl ?? 1]} · {['тихо', 'обычно', 'громко'][lvl ?? 1]}</Txt>
    </View>
  );
  if (step === 3 && film) return (
    <View style={{ gap: S.s3 }}>
      <Bub h="virgilia" text={`Тебе сейчас нужна история, где ${film.why}.`} />
      <View style={{ borderRadius: R.lg, padding: S.s4, backgroundColor: '#1a1330', borderWidth: 1, borderColor: HOUSE_THEME.virgilia.accent, gap: 6 }}>
        <Txt style={[T.kicker, { color: HOUSE_THEME.virgilia.label }]}>{film.c.toUpperCase()} · {film.y}</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.cream }}>{film.t}</Txt>
      </View>
      {saved ? (
        <>
          <Txt style={[T.kicker, { color: C.peach, marginTop: S.s2 }]}>СЦЕНА, РАДИ КОТОРОЙ СМОТРЕТЬ</Txt>
          <Bub h="virgilia" text={film.scene} />
          <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>Фильм в коллекции · {e?.steps[lvl ?? 1]}, {need === 'out' ? 'выйти' : 'побыть'}</Txt>
          <View style={{ flexDirection: 'row', gap: S.s3, justifyContent: 'center', marginTop: S.s2 }}>
            <Chip title="👍" onPress={() => done('up')} /><Chip title="👎" onPress={() => done('down')} />
          </View>
        </>
      ) : (
        <View style={{ flexDirection: 'row', gap: S.s2 }}>
          <View style={{ flex: 1 }}><Chip title="Смотрел(а)" onPress={() => setSkip([...skip, film.t])} /></View>
          <View style={{ flex: 1 }}><Chip title="Не смотрел(а)" on onPress={() => setSaved(true)} /></View>
        </View>
      )}
      {skip.length >= 3 && !saved ? <Txt style={[T.caption, { color: C.peach, textAlign: 'center' }]}>Ты насмотренный. Скоро будут редкие фильмы — после ночного ресерча.</Txt> : null}
    </View>
  );
  return <Bub h="virgilia" text="Фильмы под это чувство закончились — ночной ресерч добавит ещё." />;
}
