/** Кинотерапия v2 «билет в кино»: рубашка → колесо Паши → лесенка Паши → выбор на пол-экрана → билет → сцена и факт → стопка билетов. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T } from '../theme';
import { Button } from '../ui/kit';
import { Txt } from '../ui/text';
import { Steps3, Wheel } from '../screens/Emo';
import { EMO_BY, type EmoId } from '../content/rooms/emo';

export type Film = { rare?: boolean; d: string; t: string; y: number; c: string; min: number; e: EmoId[]; need: 'stay' | 'out'; why: string; scene: string; facts: string[]; lv?: number };
/** Временные фильмы до ночного ресерча (факты сверены вручную) */
const FILMS0: Film[] = [
  { rare: true, d: 'Водитель автобуса в маленьком городе каждый день пишет стихи в блокнот.', t: 'Патерсон', y: 2016, c: 'США', min: 118, e: ['trust', 'sad', 'anticip'], need: 'stay', why: 'обычный день оказывается поэзией', scene: 'Патерсон читает стихи девочке, которую встретил у прачечной.', facts: ['Большую часть стихов героя написал настоящий поэт Рон Паджетт.', 'Режиссёр Джим Джармуш назвал героя и город одинаково: Патерсон живёт в Патерсоне.'] },
  { rare: true, d: 'Старик едет через два штата на садовой газонокосилке, чтобы помириться с братом.', t: 'Простая история', y: 1999, c: 'США', min: 112, e: ['trust', 'sad', 'anger'], need: 'out', why: 'чтобы помириться, иногда нужна очень медленная дорога', scene: 'Элвин ночует в поле и рассказывает о брате случайной попутчице.', facts: ['Это реальная история Элвина Стрейта, который в 1994 году проехал так около 390 километров.', 'Это единственный фильм Дэвида Линча, который выпустила студия Disney.'] },
  { rare: true, d: 'Офицер Штази тайно слушает квартиру драматурга — и начинает меняться сам.', t: 'Жизнь других', y: 2006, c: 'Германия', min: 137, e: ['fear', 'sad', 'disgust'], need: 'stay', why: 'даже в страхе человек может выбрать человеческое', scene: 'Он слушает в наушниках, как драматург играет «Сонату для хорошего человека».', facts: ['Это первый полнометражный фильм режиссёра Флориана Хенкеля фон Доннерсмарка.', 'Исполнитель главной роли Ульрих Мюэ в ГДР сам был под наблюдением Штази.'] },

  { d: 'Застенчивая официантка с Монмартра решает тайком делать людей вокруг счастливее.', t: 'Амели', y: 2001, c: 'Франция', min: 122, e: ['sad', 'trust'], need: 'out', why: 'одиночество тихо превращается в заботу о других', scene: 'Амели пускает камешки по каналу Сен-Мартен.', facts: ['Жёне снимал Монмартр «идеальным»: граффити и мусор потом убирали из кадров на компьютере.', 'Роль писали для Эмили Уотсон — Одри Тоту появилась, когда та отказалась.'] },
  { d: 'Семья, где у каждого своя беда, везёт младшую дочь на конкурс через полстраны.', t: 'Маленькая мисс Счастье', y: 2006, c: 'США', min: 101, e: ['sad', 'anger'], need: 'out', why: 'у каждого в семье своя беда, а выход один — вместе', scene: 'Вся семья толкает жёлтый автобус, чтобы он завёлся.', facts: ['Жёлтых «фольксвагенов» на съёмках было несколько — один бы не выдержал.', 'На фестивале «Сандэнс» фильм купили примерно за 10 миллионов долларов — тогда это был рекорд фестиваля.'] },
  { d: 'Циничный телеведущий застревает в одном и том же дне в маленьком городке.', t: 'День сурка', y: 1993, c: 'США', min: 101, e: ['sad', 'disgust', 'anger'], need: 'out', why: 'один и тот же день, пока не начнёшь его проживать', scene: 'Фил играет на пианино на городском празднике.', facts: ['Сурок на съёмках дважды укусил Билла Мюррея.', 'Режиссёр Гарольд Рамис считал, что Фил прожил свой день не меньше 30–40 лет.'] },
  { d: 'Тихий сотрудник журнала, который только мечтал о приключениях, отправляется на край света.', t: 'Невероятная жизнь Уолтера Митти', y: 2013, c: 'США', min: 114, e: ['fear', 'anticip'], need: 'out', why: 'человек, который только мечтал, выходит в настоящий мир', scene: 'Уолтер решается прыгнуть из вертолёта в ледяной океан.', facts: ['«Гренландию» в фильме снимали в Исландии.', 'Это экранизация короткого рассказа Джеймса Тёрбера 1939 года — всего несколько страниц.'] },
  { d: 'Девочка попадает в мир духов и работает в их бане, чтобы спасти родителей.', t: 'Унесённые призраками', y: 2001, c: 'Япония', min: 125, e: ['fear', 'surprise'], need: 'stay', why: 'страшно, но страх тут — дверь, а не стена', scene: 'Тихиро едет в поезде, который идёт прямо по воде.', facts: ['Миядзаки придумал Тихиро, глядя на десятилетнюю дочь своего друга.', 'Почти 20 лет это был самый кассовый фильм в истории Японии.'] },
  { d: 'Две сестры переезжают в деревню и встречают в лесу доброго лесного духа.', t: 'Мой сосед Тоторо', y: 1988, c: 'Япония', min: 86, e: ['anticip', 'trust', 'joy', 'sad'], need: 'stay', why: 'ожидание бывает тёплым, а не тревожным', scene: 'Остановка под дождём: девочки протягивают Тоторо зонт.', facts: ['В 1988 году «Тоторо» шёл в кино в паре с «Могилой светлячков» — два фильма за один билет.', 'Тоторо потом стал эмблемой студии Ghibli — он в её логотипе.'] },
  { d: 'Богатый аристократ после аварии нанимает в помощники парня из пригорода.', t: '1+1', y: 2011, c: 'Франция', min: 112, e: ['joy', 'trust', 'anger'], need: 'out', why: 'двое очень разных людей учат друг друга жить', scene: 'Дрисс танцует на дне рождения Филиппа.', facts: ['Это настоящая история: Филипп Поццо ди Борго и его помощник Абдель Селлу.', 'Настоящий Абдель — алжирец; в фильме героя сделали выходцем из Сенегала.'] },
  { d: 'Мужчина решает стереть из памяти бывшую возлюбленную — и посреди процедуры передумывает.', t: 'Вечное сияние чистого разума', y: 2004, c: 'США', min: 108, e: ['sad', 'disgust'], need: 'stay', why: 'даже больное хочется помнить', scene: 'Дом на пляже Монток рушится прямо вокруг героев.', facts: ['Цвет волос Клементины подсказывает, в каком времени идёт сцена.', 'Название — строчка из поэмы Александра Поупа «Элоиза к Абеляру».'] },
  { d: 'Будущий король Георг VI учится говорить без заикания с необычным логопедом.', t: 'Король говорит!', y: 2010, c: 'Великобритания', min: 118, e: ['anger', 'fear'], need: 'out', why: 'злость на себя можно превратить в голос', scene: 'Лог разрешает королю ругаться — и он перестаёт заикаться.', facts: ['Сценарист Дэвид Сайдлер сам заикался в детстве.', 'Королева-мать попросила не ставить фильм, пока она жива, — Сайдлер ждал почти 20 лет.'] },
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
        {w > 200 ? <Txt style={[T.kicker, { color: '#f3d9a4', fontSize: 10 }]}>ВЕРГИЛИЯ · КИНО</Txt> : <View />}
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
          <Txt style={{ fontFamily: F.serif, fontSize: w * 0.12, lineHeight: w * 0.13, color: '#fff3d6' }}>Кинотерапия</Txt>
          {w > 200 ? <Txt style={[T.caption, { color: '#d9cbb4' }]}>фильм под твоё чувство</Txt> : null}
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
  const [nf, setNf] = useState(2);
  const [hov, setHov] = useState<string | null>(null);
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
    <View style={{ height: 600, gap: 10 }}>
      {([['stay', 'Побыть в этом', 'Фильм, который чувствует вместе с тобой и никуда не торопит'], ['out', 'Стать легче', 'Фильм, после которого улыбаешься и хочется позвонить близким']] as const).map(([k, title, sub]) => {
        const top = k === 'stay', on = hov === k, off = hov && hov !== k;
        return (
          <Pressable key={k} onHoverIn={() => setHov(k)} onHoverOut={() => setHov(null)} onPressIn={() => setHov(k)} onPress={() => { setNeed(k); setStep(3); }}
            style={{ flex: 1, borderRadius: 28, overflow: 'hidden', backgroundColor: top ? '#1b2747' : '#f0a37e', padding: S.s6, justifyContent: top ? 'flex-end' : 'flex-start',
              borderWidth: 3, borderColor: on ? '#fff3d6' : 'transparent', opacity: off ? 0.45 : 1,
              transform: [{ scale: on ? 1.03 : 1 }, { translateY: on ? -4 : 0 }], boxShadow: on ? `0px 0px 34px ${top ? e.color : '#f6d36b'}` : undefined }}>
            {top ? (
              <Svg width={170} height={170} viewBox="0 0 190 190" style={{ position: 'absolute', right: -16, top: 10 }}>
                <Circle cx={95} cy={95} r={80} fill={e.color} opacity={0.22} /><Circle cx={95} cy={95} r={48} fill={e.color} opacity={0.35} />
                <Path d="M95 55 C110 80 118 92 118 106 A23 23 0 0 1 72 106 C72 92 80 80 95 55 Z" fill={e.color} />
              </Svg>
            ) : (
              <Svg width={190} height={190} viewBox="0 0 200 200" style={{ position: 'absolute', right: -30, bottom: -30 }}>
                <Circle cx={100} cy={100} r={46} fill="#f6d36b" />
                <G stroke="#f6d36b" strokeWidth={6} strokeLinecap="round">{['M100 22 V38', 'M100 162 V178', 'M22 100 H38', 'M162 100 H178', 'M45 45 L56 56', 'M144 144 L155 155', 'M45 155 L56 144', 'M144 56 L155 45'].map((d) => <Path key={d} d={d} />)}</G>
              </Svg>
            )}
            {top ? <Kick color="#c9d6f5">{tag}</Kick> : null}
            <Txt style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 42, color: top ? C.cream : INK }}>{title}</Txt>
            <Txt style={[T.caption, { color: top ? '#d6e0f7' : '#3a2618', maxWidth: 240 }]}>{sub}</Txt>
            {on ? <Txt style={[T.kicker, { color: top ? '#fff3d6' : INK, marginTop: S.s2 }]}>ВЫБРАТЬ →</Txt> : null}
          </Pressable>
        );
      })}
    </View>
  );
  if (step === 3 && e && film) return (
    <View style={{ gap: S.s4 }}>
      <View style={{ borderRadius: 22, backgroundColor: CREAM, overflow: 'hidden' }}>
        <View style={{ backgroundColor: '#140f1f', height: 150, overflow: 'hidden', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 10, paddingTop: 8 }}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 14, height: 9, borderRadius: 2, backgroundColor: '#2e2743' }} />)}</View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3, paddingHorizontal: S.s4 }}>
            <Svg width={58} height={58} viewBox="0 0 58 58"><Circle cx={29} cy={29} r={27} fill={e.color} opacity={0.25} /><Path d="M29 12 C37 25 41 31 41 37 A12 12 0 0 1 17 37 C17 31 21 25 29 12 Z" fill={e.color} /></Svg>
            <View style={{ flex: 1 }}>
              <Txt style={[T.kicker, { color: '#f3d9a4', fontSize: 10 }]}>БИЛЕТ · ВЕРГИЛИЯ</Txt>
              <Txt style={[T.caption, { color: '#d9cbb4' }]}>{`${film.c} · ${film.y} · ${Math.floor(film.min / 60)} ч ${film.min % 60} мин`}</Txt>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 10, paddingBottom: 8 }}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 14, height: 9, borderRadius: 2, backgroundColor: '#2e2743' }} />)}</View>
        </View>
        <View style={{ padding: S.s4, gap: S.s2 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 36, color: INK }}>{film.t}</Txt>
          <Txt style={{ fontFamily: F.sans, fontSize: 16, lineHeight: 22, color: '#4a3626' }}>{film.d}</Txt>
        </View>
        <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#c9b79a', paddingVertical: 10, paddingHorizontal: S.s4, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: e.color }} />
          <Txt style={[T.caption, { color: '#7a6650', flex: 1 }]}>{film.e.includes(e.id) ? `Под твоё: ${e.steps[lvl ?? 1]} → ${need === 'out' ? 'стать легче' : 'побыть в этом'}` : 'Под это чувство фильмы закончились — этот близкий по настроению'}</Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: S.s3 }}>
        {([['seen', 'Уже знаю этот'], ['new', 'Новый для меня']] as const).map(([k, l]) => {
          const on = hov === k;
          return (
            <Pressable key={k} onHoverIn={() => setHov(k)} onHoverOut={() => setHov(null)} onPress={() => { setHov(null); k === 'seen' ? setSkip([...skip, film.t]) : setStep(4); }}
              style={{ flex: 1, borderRadius: R.pill, paddingVertical: 15, alignItems: 'center', backgroundColor: on ? C.coral : 'rgba(246,234,214,0.08)', borderWidth: 1.5, borderColor: on ? C.coral : 'rgba(246,234,214,0.25)', transform: [{ translateY: on ? -3 : 0 }] }}>
              <Txt style={[T.button, { color: on ? C.night : C.cream, fontSize: 16 }]}>{l}</Txt>
            </Pressable>
          );
        })}
      </View>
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
      <View style={{ marginTop: S.s4 }}><Button title="Хочу посмотреть" onPress={() => setStep(5)} />
        <Txt style={[T.caption, { color: C.text2, textAlign: 'center', marginTop: S.s2 }]}>Фильм ляжет в твой список «Хочу посмотреть»</Txt></View>
    </View>
  );
  if (step === 5) return (
    <View style={{ gap: S.s4, paddingTop: S.s6 }}>
      <View style={{ alignItems: 'center' }}><KinoBack w={150} /></View>
      <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.cream, textAlign: 'center' }}>Фильм попал в твоё настроение?</Txt>
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>Так Вергилия будет подбирать точнее</Txt>
      <View style={{ flexDirection: 'row', gap: S.s3 }}>
        {([['up', 'В точку', '#f6d36b'], ['down', 'Мимо', '#8e8a86']] as const).map(([k, l, col]) => {
          const on = hov === k;
          return (
            <Pressable key={k} onHoverIn={() => setHov(k)} onHoverOut={() => setHov(null)} onPress={() => done(k)}
              style={{ flex: 1, height: 120, borderRadius: 24, alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: on ? col : V.s2, borderWidth: 2, borderColor: on ? '#fff3d6' : 'rgba(246,234,214,0.12)', transform: [{ translateY: on ? -4 : 0 }] }}>
              <Svg width={36} height={36} viewBox="0 0 36 36">
                {k === 'up' ? <><Circle cx={18} cy={18} r={8} fill={on ? INK : '#f6d36b'} /><G stroke={on ? INK : '#f6d36b'} strokeWidth={2.5} strokeLinecap="round">{['M18 3 V7', 'M18 29 V33', 'M3 18 H7', 'M29 18 H33', 'M7.5 7.5 L10.3 10.3', 'M25.7 25.7 L28.5 28.5', 'M7.5 28.5 L10.3 25.7', 'M25.7 10.3 L28.5 7.5'].map((d) => <Path key={d} d={d} />)}</G></>
                  : <G stroke={on ? INK : '#b8b0a6'} strokeWidth={3} strokeLinecap="round"><Path d="M10 10 L26 26" /><Path d="M26 10 L10 26" /></G>}
              </Svg>
              <Txt style={[T.button, { color: on ? INK : C.cream }]}>{l}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
  return <Txt style={[T.body, { color: C.text2 }]}>Фильмы под это чувство закончились — ночной ресерч добавит ещё.</Txt>;
}

/** ночной ресерч 15.12: 182 фильма, у каждого 2–3 проверенных факта (src/gabil/films-report.md) */
import DB from './films.json';
type Raw = { title: string; year: number; country: string; minutes: number; emotion: EmoId; intensity: number; need: 'stay' | 'out'; desc: string; why: string; scene: string; facts: { text: string }[] };
const own = new Set(FILMS0.map((f) => f.t));
export const FILMS: Film[] = [...FILMS0, ...(DB as Raw[]).filter((r) => !own.has(r.title) && r.facts?.length >= 2).map((r) => ({
  t: r.title, d: r.desc, y: r.year, c: r.country, min: r.minutes, e: [r.emotion], need: r.need, why: r.why, scene: r.scene, facts: r.facts.map((x) => x.text), lv: r.intensity,
}))];
