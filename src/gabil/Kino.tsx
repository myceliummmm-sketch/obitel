/** Кинотерапия v2 «билет в кино»: рубашка → колесо Паши → лесенка Паши → выбор на пол-экрана → билет → сцена и факт → стопка билетов. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T } from '../theme';
import { Button } from '../ui/kit';
import { Txt } from '../ui/text';
import { Steps3, Wheel } from '../screens/Emo';
import { EMO_BY, type EmoId } from '../content/rooms/emo';

type Film = { t: string; y: number; c: string; min: number; e: EmoId[]; need: 'stay' | 'out'; why: string; scene: string; facts: string[] };
/** Временные фильмы до ночного ресерча (факты сверены вручную) */
const FILMS: Film[] = [
  { t: 'Амели', y: 2001, c: 'Франция', min: 122, e: ['sad', 'trust'], need: 'out', why: 'одиночество тихо превращается в заботу о других', scene: 'Амели пускает камешки по каналу Сен-Мартен.', facts: ['Жёне снимал Монмартр «идеальным»: граффити и мусор потом убирали из кадров на компьютере.', 'Роль писали для Эмили Уотсон — Одри Тоту появилась, когда та отказалась.'] },
  { t: 'Маленькая мисс Счастье', y: 2006, c: 'США', min: 101, e: ['sad', 'anger'], need: 'out', why: 'у каждого в семье своя беда, а выход один — вместе', scene: 'Вся семья толкает жёлтый автобус, чтобы он завёлся.', facts: ['Жёлтых «фольксвагенов» на съёмках было несколько — один бы не выдержал.'] },
  { t: 'День сурка', y: 1993, c: 'США', min: 101, e: ['sad', 'disgust', 'anger'], need: 'out', why: 'один и тот же день, пока не начнёшь его проживать', scene: 'Фил играет на пианино на городском празднике.', facts: ['Сурок на съёмках дважды укусил Билла Мюррея.'] },
  { t: 'Невероятная жизнь Уолтера Митти', y: 2013, c: 'США', min: 114, e: ['fear', 'anticip'], need: 'out', why: 'человек, который только мечтал, выходит в настоящий мир', scene: 'Уолтер решается прыгнуть из вертолёта в ледяной океан.', facts: ['«Гренландию» в фильме снимали в Исландии.'] },
  { t: 'Унесённые призраками', y: 2001, c: 'Япония', min: 125, e: ['fear', 'surprise'], need: 'stay', why: 'страшно, но страх тут — дверь, а не стена', scene: 'Тихиро едет в поезде, который идёт прямо по воде.', facts: ['Миядзаки придумал Тихиро, глядя на десятилетнюю дочь своего друга.'] },
  { t: 'Мой сосед Тоторо', y: 1988, c: 'Япония', min: 86, e: ['anticip', 'trust', 'joy', 'sad'], need: 'stay', why: 'ожидание бывает тёплым, а не тревожным', scene: 'Остановка под дождём: девочки протягивают Тоторо зонт.', facts: ['В 1988 году «Тоторо» шёл в кино в паре с «Могилой светлячков» — два фильма за один билет.'] },
  { t: '1+1', y: 2011, c: 'Франция', min: 112, e: ['joy', 'trust', 'anger'], need: 'out', why: 'двое очень разных людей учат друг друга жить', scene: 'Дрисс танцует на дне рождения Филиппа.', facts: ['Это настоящая история: Филипп Поццо ди Борго и его помощник Абдель Селлу.'] },
  { t: 'Вечное сияние чистого разума', y: 2004, c: 'США', min: 108, e: ['sad', 'disgust'], need: 'stay', why: 'даже больное хочется помнить', scene: 'Дом на пляже Монток рушится прямо вокруг героев.', facts: ['Цвет волос Клементины подсказывает, в каком времени идёт сцена.'] },
  { t: 'Король говорит!', y: 2010, c: 'Великобритания', min: 118, e: ['anger', 'fear'], need: 'out', why: 'злость на себя можно превратить в голос', scene: 'Лог разрешает королю ругаться — и он перестаёт заикаться.', facts: ['Сценарист Дэвид Сайдлер сам заикался в детстве.'] },
];
const LV = ['тихо', 'обычно', 'громко'];
const V = HOUSE_THEME.virgilia;
const BRASS = '#c9a35a', CREAM = '#f6ead6', INK = '#1a120b';

/** Рубашка Кинотерапии: катушка плёнки в латуни */
export function KinoBack({ w = 268 }: { w?: number }) {
  const h = w * 1.56, s = w * 0.75;
  return (
    <View style={{ width: w, height: h, borderRadius: 24, backgroundColor: '#1d1438', borderWidth: 2, borderColor: BRASS, padding: 12, transform: [{ rotate: '-2deg' }] }}>
      <View style={{ flex: 1, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(243,217,164,0.45)', backgroundColor: '#150f2b', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18 }}>
        <Txt style={[T.kicker, { color: '#f3d9a4', fontSize: 10 }]}>ВЕРГИЛИЯ · КИНО</Txt>
        <Svg width={s} height={s} viewBox="0 0 200 200">
          <Circle cx={100} cy={100} r={92} fill="#22183a" stroke={BRASS} strokeWidth={2} />
          <Circle cx={100} cy={100} r={74} fill="none" stroke="#f3d9a4" strokeOpacity={0.35} strokeDasharray="3 7" />
          <G fill="#110b20" stroke={BRASS} strokeWidth={1.5}>
            {[[100, 44], [148, 72], [148, 128], [100, 156], [52, 128], [52, 72]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={15} />)}
          </G>
          <Circle cx={100} cy={100} r={26} fill={V.accent} />
          <Path d="M92 86 L116 100 L92 114 Z" fill="#fff3d6" />
        </Svg>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 34, color: '#fff3d6' }}>Кинотерапия</Txt>
          <Txt style={[T.caption, { color: '#d9cbb4' }]}>фильм под твоё чувство</Txt>
        </View>
      </View>
    </View>
  );
}

const Kick = ({ children, color = V.label }: { children: string; color?: string }) => <Txt style={[T.kicker, { color }]}>{children}</Txt>;

export function KinoCard({ done }: { done: (v: 'up' | 'down') => void }) {
  const [step, setStep] = useState(-1);
  const [emo, setEmo] = useState<EmoId | undefined>();
  const [lvl, setLvl] = useState<number | undefined>();
  const [need, setNeed] = useState<'stay' | 'out' | null>(null);
  const [skip, setSkip] = useState<string[]>([]);
  const [nf, setNf] = useState(1);
  const e = emo ? EMO_BY[emo] : null;
  const pool = e && need ? [...FILMS.filter((f) => f.e.includes(e.id) && f.need === need), ...FILMS.filter((f) => f.e.includes(e.id) && f.need !== need), ...FILMS] : [];
  const film = pool.find((f) => !skip.includes(f.t));
  const tag = e ? `${e.name.toUpperCase()} · ${LV[lvl ?? 1].toUpperCase()}` : '';

  if (step === -1) return (
    <Pressable onPress={() => setStep(0)} style={{ alignItems: 'center', gap: S.s6, paddingTop: S.s6 }}>
      <KinoBack />
      <Txt style={[T.caption, { color: C.text2 }]}>Тапни, чтобы перевернуть</Txt>
    </Pressable>
  );
  if (step === 0) return (
    <View style={{ gap: S.s4 }}>
      <Kick>ВЕРГИЛИЯ</Kick>
      <Txt style={[T.question, { color: C.cream }]}>Что у тебя внутри прямо сейчас?</Txt>
      <View style={{ alignItems: 'center' }}><Wheel size={320} on={emo} onPick={setEmo} /></View>
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>{e ? e.name + ' — ' + e.short : 'Тапни по колесу'}</Txt>
      {e ? <Button title="Дальше" onPress={() => setStep(1)} /> : null}
    </View>
  );
  if (step === 1 && e) return (
    <View style={{ gap: S.s4 }}>
      <Kick>ВЕРГИЛИЯ</Kick>
      <Txt style={[T.question, { color: C.cream }]}>{`Насколько громко звучит ${e.name.toLowerCase()}?`}</Txt>
      <View style={{ alignItems: 'center', marginTop: S.s4 }}><Steps3 color={e.color} words={e.steps} lit h={260} level={lvl} onLevel={setLvl} /></View>
      {lvl !== undefined ? <Button title="Дальше" onPress={() => setStep(2)} /> : null}
    </View>
  );
  if (step === 2 && e) return (
    <View style={{ height: 600, borderRadius: 32, overflow: 'hidden' }}>
      <Pressable onPress={() => { setNeed('stay'); setStep(3); }} style={({ pressed }) => [{ flex: 1, backgroundColor: '#1b2747', justifyContent: 'flex-end', padding: S.s6, opacity: pressed ? 0.85 : 1 }]}>
        <Svg width={170} height={170} viewBox="0 0 190 190" style={{ position: 'absolute', right: -16, top: 16 }}>
          <Circle cx={95} cy={95} r={80} fill={e.color} opacity={0.22} /><Circle cx={95} cy={95} r={48} fill={e.color} opacity={0.35} />
          <Path d="M95 55 C110 80 118 92 118 106 A23 23 0 0 1 72 106 C72 92 80 80 95 55 Z" fill={e.color} />
        </Svg>
        <Kick color="#c9d6f5">{tag}</Kick>
        <Txt style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 42, color: C.cream }}>Побыть в этом</Txt>
        <Txt style={[T.caption, { color: '#d6e0f7', maxWidth: 240 }]}>Фильм, который чувствует вместе с тобой и никуда не торопит</Txt>
      </Pressable>
      <Pressable onPress={() => { setNeed('out'); setStep(3); }} style={({ pressed }) => [{ flex: 1, backgroundColor: '#f0a37e', padding: S.s6, paddingTop: S.s8, opacity: pressed ? 0.85 : 1 }]}>
        <Svg width={190} height={190} viewBox="0 0 200 200" style={{ position: 'absolute', right: -30, bottom: -30 }}>
          <Circle cx={100} cy={100} r={46} fill="#f6d36b" />
          <G stroke="#f6d36b" strokeWidth={6} strokeLinecap="round">{['M100 22 V38', 'M100 162 V178', 'M22 100 H38', 'M162 100 H178', 'M45 45 L56 56', 'M144 144 L155 155', 'M45 155 L56 144', 'M144 56 L155 45'].map((d) => <Path key={d} d={d} />)}</G>
        </Svg>
        <Txt style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 42, color: INK }}>Стать легче</Txt>
        <Txt style={[T.caption, { color: '#3a2618', maxWidth: 240 }]}>Фильм, после которого улыбаешься и хочется позвонить близким</Txt>
      </Pressable>
      <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '50%', width: 56, height: 56, marginLeft: -28, marginTop: -28, borderRadius: 28, backgroundColor: '#110b20', borderWidth: 2, borderColor: BRASS, alignItems: 'center', justifyContent: 'center' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 20, color: '#f3d9a4' }}>или</Txt>
      </View>
    </View>
  );
  if (step === 3 && e && film) return (
    <View style={{ gap: S.s3 }}>
      <View style={{ borderRadius: 22, backgroundColor: CREAM, overflow: 'hidden' }}>
        <View style={{ backgroundColor: e.color, height: 140, justifyContent: 'flex-end', padding: S.s4 }}>
          <Txt style={[T.kicker, { color: CREAM, fontSize: 10 }]}>{`${film.c.toUpperCase()} · ${film.y} · ${Math.floor(film.min / 60)} Ч ${film.min % 60} МИН`}</Txt>
        </View>
        <View style={{ padding: S.s4, gap: S.s2 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 36, color: INK }}>{film.t}</Txt>
          <Txt style={{ fontFamily: F.serifItalic, fontSize: 19, lineHeight: 23, color: '#4a3626' }}>{`«Тебе сейчас нужна история, где ${film.why}»`}</Txt>
          <Txt style={[T.caption, { color: '#7a6650' }]}>— Вергилия</Txt>
        </View>
        <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#c9b79a', paddingVertical: 10, paddingHorizontal: S.s4, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt style={[T.kicker, { color: '#7a6650', fontSize: 10 }]}>{'РЯД · ' + e.name.toUpperCase()}</Txt>
          <Txt style={[T.kicker, { color: '#7a6650', fontSize: 10 }]}>{'МЕСТО · ' + (need === 'out' ? 'СТАТЬ ЛЕГЧЕ' : 'ПОБЫТЬ')}</Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: S.s3, marginTop: S.s2 }}>
        <Pressable onPress={() => setSkip([...skip, film.t])} style={{ flex: 1, borderRadius: R.pill, paddingVertical: 15, alignItems: 'center', backgroundColor: 'rgba(246,234,214,0.08)', borderWidth: 1, borderColor: 'rgba(246,234,214,0.2)' }}>
          <Txt style={[T.button, { color: C.cream, fontSize: 16 }]}>Смотрел(а)</Txt>
        </Pressable>
        <Pressable onPress={() => setStep(4)} style={{ flex: 1, borderRadius: R.pill, paddingVertical: 15, alignItems: 'center', backgroundColor: C.coral }}>
          <Txt style={[T.button, { color: C.night, fontSize: 16 }]}>Не смотрел(а)</Txt>
        </Pressable>
      </View>
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>{skip.length >= 3 ? 'Ты насмотренный — редкие фильмы появятся после ночного ресерча' : 'смотрел — Вергилия даст следующий билет'}</Txt>
    </View>
  );
  if (step === 4 && film) return (
    <View style={{ gap: S.s3 }}>
      <Kick>{'ТВОЙ ФИЛЬМ · ' + film.t.toUpperCase()}</Kick>
      <View style={{ borderRadius: 20, backgroundColor: V.s2, padding: S.s4, gap: 6 }}>
        <Kick color={C.peach}>СЦЕНА, РАДИ КОТОРОЙ СМОТРЕТЬ</Kick>
        <Txt style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 28, color: C.cream }}>{film.scene}</Txt>
      </View>
      {film.facts.slice(0, nf).map((f, i) => (
        <View key={i} style={{ borderRadius: 20, backgroundColor: '#f6d36b', padding: S.s4, gap: 6, transform: [{ rotate: i % 2 ? '-1deg' : '1deg' }] }}>
          <Kick color="#6b4a10">ФАКТ СО СЪЁМОК</Kick>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, lineHeight: 22, color: INK }}>{f}</Txt>
        </View>
      ))}
      {nf < film.facts.length ? (
        <Pressable onPress={() => setNf(nf + 1)} style={{ borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(246,234,214,0.3)', padding: S.s3, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt style={[T.body, { color: C.text2 }]}>Ещё факт</Txt><Txt style={[T.body, { color: '#f3d9a4' }]}>+</Txt>
        </Pressable>
      ) : null}
      <View style={{ marginTop: S.s4 }}><Button title="Билет в коллекцию" onPress={() => setStep(5)} /></View>
    </View>
  );
  if (step === 5 && e && film) return (
    <View style={{ alignItems: 'center', gap: S.s4 }}>
      <Kick color={C.text2}>КОЛЛЕКЦИЯ · КИНО</Kick>
      <View style={{ width: 270, height: 260, marginTop: S.s4 }}>
        <View style={{ position: 'absolute', left: 18, top: 10, width: 220, height: 130, borderRadius: 14, backgroundColor: '#2e2743', transform: [{ rotate: '-8deg' }] }} />
        <View style={{ position: 'absolute', left: 30, top: 30, width: 220, height: 130, borderRadius: 14, backgroundColor: e.color, opacity: 0.8, transform: [{ rotate: '5deg' }] }} />
        <View style={{ position: 'absolute', left: 20, top: 70, width: 230, height: 150, borderRadius: 14, backgroundColor: CREAM, padding: 14, justifyContent: 'space-between' }}>
          <Txt style={[T.kicker, { color: e.color, fontSize: 10 }]}>{tag + ' · ' + (need === 'out' ? 'ЛЕГЧЕ' : 'ПОБЫТЬ')}</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 28, color: INK }}>{film.t}</Txt>
          <Txt style={{ fontFamily: F.hand, fontSize: 17, color: '#b2582f' }}>мой фильм на сегодня</Txt>
        </View>
      </View>
      <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream }}>Билет в твоей коллекции</Txt>
      <Txt style={[T.caption, { color: C.text2 }]}>Понравилась карта?</Txt>
      <View style={{ flexDirection: 'row', gap: S.s3 }}>
        {(['up', 'down'] as const).map((v) => (
          <Pressable key={v} onPress={() => done(v)} style={{ width: 72, paddingVertical: 12, borderRadius: R.pill, alignItems: 'center', backgroundColor: 'rgba(246,234,214,0.08)', borderWidth: 1, borderColor: 'rgba(246,234,214,0.2)' }}>
            <Txt style={{ fontSize: 22 }}>{v === 'up' ? '👍' : '👎'}</Txt>
          </Pressable>
        ))}
      </View>
    </View>
  );
  return <Txt style={[T.body, { color: C.text2 }]}>Фильмы под это чувство закончились — ночной ресерч добавит ещё.</Txt>;
}
