/** Колода «Тесты» · карта «Big Five» — 20 фраз Mini-IPIP (Donnellan и др., 2006, открытая база IPIP) в переводе,
 *  каждую задаёт герой Обители. Ответ — шкала из 5 кругов внутри карты (как в оригинале: 5 ступеней).
 *  Итог как в оригинале (отчёт IPIP-NEO): по каждой из 5 черт уровень и фраза; плюс код SLOAN и ближайший герой. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { C, F, HOUSE_THEME, type HouseId } from '../theme';
import { HERO } from '../assets';
import { Txt } from '../ui/text';
import { ChatScreen, CoreReward, Inset, Picks, useChat, wait } from './Chat';
import { Rise } from './KinoChat';
import { HERO_NAME } from './data';
import { markDone } from './progress';
import { FamousBlock } from './Famous';

type T5 = 'O' | 'C' | 'E' | 'A' | 'N';
const TR: T5[] = ['O', 'C', 'E', 'A', 'N'];
const TI: Record<T5, { name: string; col: string; hi: string; mid: string; lo: string; slo: [string, string] }> = {
  O: { name: 'Открытость', col: '#b9a8ff', hi: 'Тебя тянет к новому, к идеям и фантазии.', mid: 'Тебе нравится и новое, и проверенное — по ситуации.', lo: 'Тебе ближе конкретное и проверенное.', slo: ['I', 'N'] },
  C: { name: 'Добросовестность', col: '#6fa8ee', hi: 'Ты доводишь дела до конца, любишь план и порядок.', mid: 'План важен, но можно и спонтанно.', lo: 'Тебе легче без жёстких планов — гибкость важнее.', slo: ['O', 'U'] },
  E: { name: 'Экстраверсия', col: '#f2c14e', hi: 'Тебе легко с людьми, энергия приходит от общения.', mid: 'Тебе нужны и люди, и тишина — поровну.', lo: 'Силы приходят в тишине и в узком кругу.', slo: ['S', 'R'] },
  A: { name: 'Доброжелательность', col: '#5cc488', hi: 'Ты чувствуешь людей и легко приходишь на помощь.', mid: 'Умеешь и помочь, и отстоять своё.', lo: 'Ты говоришь прямо и отстаиваешь своё.', slo: ['A', 'E'] },
  N: { name: 'Нейротизм', col: '#f08a5a', hi: 'Ты чувствуешь остро — и радость, и тревогу.', mid: 'Эмоции бывают сильными, но ты с ними справляешься.', lo: 'Стресс тебя не выбивает: внутри спокойно.', slo: ['L', 'C'] },
};
/** 20 фраз Mini-IPIP; r — обратная (считается 6 − ответ). Герой подаёт фразу, слова оригинала не меняются. */
type Q = { h: HouseId; t: string; k: T5; r?: true };
const QS: Q[] = [
  { h: 'fenix', t: 'Я — душа компании', k: 'E' },
  { h: 'zen', t: 'Я сочувствую, когда другим плохо', k: 'A' },
  { h: 'prisma', t: 'Я делаю домашние дела сразу', k: 'C' },
  { h: 'virgilia', t: 'У меня часто меняется настроение', k: 'N' },
  { h: 'ever', t: 'У меня яркое воображение', k: 'O' },
  { h: 'tech', t: 'Я говорю немного', k: 'E', r: true },
  { h: 'toxic', t: 'Другие люди меня не особо интересуют', k: 'A', r: true },
  { h: 'ever', t: 'Я часто забываю класть вещи на место', k: 'C', r: true },
  { h: 'tech', t: 'Большую часть времени мне спокойно', k: 'N', r: true },
  { h: 'tech', t: 'Мне трудно понимать абстрактные идеи', k: 'O', r: true },
  { h: 'fenix', t: 'На вечеринках я общаюсь со многими разными людьми', k: 'E' },
  { h: 'zen', t: 'Я чувствую эмоции других людей', k: 'A' },
  { h: 'prisma', t: 'Я люблю порядок', k: 'C' },
  { h: 'zen', t: 'Я легко расстраиваюсь', k: 'N' },
  { h: 'prisma', t: 'Абстрактные идеи мне неинтересны', k: 'O', r: true },
  { h: 'toxic', t: 'Я держусь в тени', k: 'E', r: true },
  { h: 'virgilia', t: 'Чужие проблемы меня не волнуют', k: 'A', r: true },
  { h: 'ever', t: 'У меня часто всё идёт кувырком', k: 'C', r: true },
  { h: 'fenix', t: 'Мне редко бывает грустно', k: 'N', r: true },
  { h: 'virgilia', t: 'Воображение у меня слабое', k: 'O', r: true },
];
const STEP = ['Совсем не про меня', 'Скорее нет', 'Посередине', 'Скорее да', 'Точно про меня'];
const SZ = [60, 46, 32, 46, 60];
const SC = ['#f08a5a', '#e9a27e', '#8e8a86', '#86d8a8', '#5cc488'];
const SBG = ['#1a1210', '#1a1210', '#15121a', '#101a14', '#101a14'];

type Lv = 0 | 1 | 2; // низко · средне · высоко
/** норма Mini-IPIP: среднее и разброс по выборке 4 020 взрослых (Sibley и др., NZ, шкала 1–7), пересчитано на шкалу 1–5 */
const NORM: Record<T5, [number, number]> = { E: [3.03, 0.78], A: [3.87, 0.65], C: [3.73, 0.71], N: [2.61, 0.74], O: [3.54, 0.75] };
const zOf = (k: T5, sum: number) => (sum / 4 - NORM[k][0]) / NORM[k][1];
const lvOfK = (k: T5, sum: number): Lv => { const z = zOf(k, sum); return z > 0.5 ? 2 : z < -0.5 ? 0 : 1; };
/** доля людей ниже тебя (нормальное распределение) */
const SLW: Record<string, string> = { S: 'общительность', R: 'сдержанность', L: 'чувствительность', C: 'спокойствие', O: 'организованность', U: 'свобода от планов', A: 'уступчивость', E: 'отстаиваю своё', I: 'любознательность', N: 'практичность' };
/** код SLOAN: всегда 5 букв — полюс, к которому ты ближе; заглавная — ярко, строчная — слегка */
const codeOf = (s: Record<T5, number>) => (['E', 'N', 'C', 'A', 'O'] as T5[]).map((k) => { const z = zOf(k, s[k]); const L = TI[k].slo[z >= 0 ? 0 : 1]; return { k, L, strong: Math.abs(z) > 0.5, ch: Math.abs(z) > 0.5 ? L : L.toLowerCase() }; });
const pctOf = (k: T5, sum: number) => { const z = zOf(k, sum), t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); const c = z > 0 ? 1 - p : p; return Math.max(1, Math.min(99, Math.round(c * 100))); };
const LVN = ['низко', 'средне', 'высоко'];
/** профили героев (набросок, ждёт «да» Габила): O C E A N */
const HP: Record<HouseId, Record<T5, Lv>> = {
  ever: { O: 2, C: 0, E: 2, A: 1, N: 1 }, fenix: { O: 2, C: 1, E: 2, A: 1, N: 1 }, prisma: { O: 1, C: 2, E: 1, A: 1, N: 0 },
  zen: { O: 2, C: 1, E: 0, A: 2, N: 2 }, tech: { O: 2, C: 2, E: 0, A: 0, N: 0 }, virgilia: { O: 2, C: 1, E: 1, A: 2, N: 1 },
  toxic: { O: 1, C: 2, E: 0, A: 0, N: 1 },
};

function sums(ans: number[]) {
  const s: Record<T5, number> = { O: 0, C: 0, E: 0, A: 0, N: 0 };
  ans.forEach((v, i) => { const q = QS[i]; s[q.k] += q.r ? 6 - v : v; });
  return s;
}

/** шкалы сверху: буква + заполнение по ответам на эту черту */
function Meters({ ans, hit }: { ans: number[]; hit: T5 | null }) {
  const s = sums(ans);
  const n: Record<T5, number> = { O: 0, C: 0, E: 0, A: 0, N: 0 };
  ans.forEach((_, i) => { n[QS[i].k] += 1; });
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {TR.map((k) => {
        const f = n[k] ? (s[k] - n[k]) / (n[k] * 4) : 0;
        return (
          <View key={k} style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 12, backgroundColor: hit === k ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: hit === k ? TI[k].col : 'transparent' }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 24, color: TI[k].col }}>{k}</Txt>
            <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.sansSemi, fontSize: 8.5, letterSpacing: -0.2, color: C.text2, paddingHorizontal: 2 }}>{TI[k].name}</Txt>
            <View style={{ alignSelf: 'stretch', height: 4, borderRadius: 2, marginHorizontal: 8, marginTop: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <View style={{ height: 4, borderRadius: 2, width: `${Math.round(f * 100)}%`, backgroundColor: TI[k].col }} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** экран вопросов: одна карта — герой крупно, фраза и шкала из 5 кругов внутри неё */
function Quiz({ onDone, onClose }: { onDone: (ans: number[]) => void; onClose: () => void }) {
  const { width: sw, height: sh } = useWindowDimensions();
  const cw = Math.min(400, Math.min(sw, 440) - 32);
  const [ans, setAns] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const busy = useRef(false);
  const x = useRef(new Animated.Value(0)).current;
  const o = useRef(new Animated.Value(1)).current;
  const i = ans.length;
  const q = QS[Math.min(i, QS.length - 1)];
  const t = HOUSE_THEME[q.h];
  const pick = (v: number) => {
    if (busy.current) return; busy.current = true;
    setSel(v);
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(x, { toValue: v < 2 ? -cw : v > 2 ? cw : 0, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: false }),
        Animated.timing(o, { toValue: 0, duration: 260, useNativeDriver: false }),
      ]).start(() => {
        const na = [...ans, v + 1];
        if (na.length >= QS.length) { onDone(na); return; }
        setAns(na); setSel(null); x.setValue(0);
        Animated.timing(o, { toValue: 1, duration: 220, useNativeDriver: false }).start(() => { busy.current = false; });
      });
    }, 420);
  };
  const back = () => { if (busy.current || !ans.length) return; setAns(ans.slice(0, -1)); setSel(null); };
  const portrait = Math.max(150, Math.min(250, sh - 560));
  const col = sel == null ? C.text2 : SC[sel];
  return (
    <View style={{ flex: 1, backgroundColor: '#0e0a14', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, gap: 10, alignItems: 'center' }}>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={ans.length ? back : onClose} accessibilityLabel={ans.length ? 'предыдущая фраза' : 'закрыть'} style={{ paddingVertical: 6, paddingRight: 10 }}>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: C.text2 }}>{ans.length ? '‹ назад' : '‹'}</Txt>
        </Pressable>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.4, color: C.text2 }}>ФРАЗА <Txt style={{ color: C.cream }}>{i + 1}</Txt> ИЗ {QS.length}</Txt>
        <View style={{ width: 50 }} />
      </View>
      <View style={{ alignSelf: 'stretch', height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <View style={{ height: 4, borderRadius: 2, width: `${(i / QS.length) * 100}%`, backgroundColor: C.peach }} />
      </View>
      <View style={{ alignSelf: 'stretch' }}><Meters ans={ans} hit={sel != null ? q.k : null} /></View>
      <Animated.View style={{ width: cw, flex: 1, borderRadius: 30, overflow: 'hidden', backgroundColor: '#141015', borderWidth: 1.5, borderColor: sel == null ? 'rgba(255,255,255,0.12)' : col, opacity: o, transform: [{ translateX: x }],
        boxShadow: sel == null ? undefined : `0px 0px 34px ${col}55` } as object}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', backgroundColor: t.s1, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: portrait * 1.05, height: portrait * 1.05, borderRadius: portrait, backgroundColor: t.accent, opacity: 0.13, top: 22 }} />
          <Image source={HERO[q.h].po} resizeMode="contain" style={{ width: portrait * 0.95, height: portrait }} />
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10, alignItems: 'center', gap: 8 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.4, color: t.accent }}>{HERO_NAME[q.h].toUpperCase()} СПРАШИВАЕТ</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 27, lineHeight: 32, color: C.cream, textAlign: 'center' }}>«{q.t}»</Txt>
        </View>
        <View style={{ marginHorizontal: 12, marginBottom: 12, paddingTop: 12, paddingBottom: 12, paddingHorizontal: 10, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.28)', gap: 8 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 16, color: col, textAlign: 'center' }}>{sel == null ? 'Насколько это про тебя?' : STEP[sel]}</Txt>
          <View style={{ height: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View pointerEvents="none" style={{ position: 'absolute', left: 30, right: 30, top: 34, height: 3, flexDirection: 'row', opacity: 0.55 }}><View style={{ flex: 1, backgroundColor: '#f08a5a' }} /><View style={{ flex: 1, backgroundColor: '#5f5a55' }} /><View style={{ flex: 1, backgroundColor: '#5cc488' }} /></View>
            {STEP.map((name, k) => {
              const on = sel === k, s = SZ[k] + (on ? 8 : 0);
              return (
                <Pressable key={k} accessibilityLabel={name} onPress={() => pick(k)} style={({ hovered }: any) => ({ width: s, height: s, borderRadius: s / 2, backgroundColor: on ? SC[k] : hovered ? SC[k] + '33' : SBG[k],
                  borderWidth: on ? 3 : 2.5, borderColor: on ? '#fff3d6' : SC[k], boxShadow: on ? `0px 0px 24px ${SC[k]}` : undefined, transform: [{ scale: hovered && !on ? 1.06 : 1 }] })} />
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: '#f2b08f' }}>Не про меня</Txt>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: '#86d8a8' }}>Про меня</Txt>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

function Result({ ans }: { ans: number[] }) {
  const s = sums(ans);
  const lv = Object.fromEntries(TR.map((k) => [k, lvOfK(k, s[k])])) as Record<T5, Lv>;
  const cd = codeOf(s);
  const code = cd.map((c) => c.ch).join('');
  const twin = (Object.keys(HP) as HouseId[]).map((h) => [h, TR.reduce((d, k) => d + Math.abs(HP[h][k] - lv[k]), 0)] as const).sort((a, b) => a[1] - b[1])[0][0];
  return (
    <Rise>
      <View style={{ marginLeft: 38, borderRadius: 24, padding: 16, gap: 12, backgroundColor: '#15111a', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.6, color: C.text2 }}>ТВОЙ КОД ПО SLOAN</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 46, lineHeight: 50, color: C.cream, letterSpacing: 6 }}>{code}</Txt>
          <Txt style={{ fontFamily: F.sans, fontSize: 11, color: C.text2 }}>заглавная — ярко выражено, строчная — слегка</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 8 }}>
            {cd.map((c) => (
              <View key={c.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: TI[c.k].col + '66' }}>
                <Txt style={{ fontFamily: F.serif, fontSize: 17, color: TI[c.k].col }}>{c.ch}</Txt>
                <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.cream }}>{SLW[c.L]}{c.strong ? '' : ' · слегка'}</Txt>
              </View>
            ))}
          </View>
        </View>
        {TR.map((k) => (
          <View key={k} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Txt style={{ width: 18, fontFamily: F.serif, fontSize: 20, color: TI[k].col }}>{k}</Txt>
              <Txt style={{ flex: 1, fontFamily: F.sansBold, fontSize: 13, color: C.cream }}>{TI[k].name}</Txt>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: TI[k].col }}>{LVN[lv[k]]}</Txt>
            </View>
            <View style={{ height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <View style={{ height: 7, borderRadius: 4, width: `${pctOf(k, s[k])}%`, backgroundColor: TI[k].col }} />
            </View>
            <Txt style={{ fontFamily: F.sans, fontSize: 13, lineHeight: 18, color: C.text2 }}>{[TI[k].lo, TI[k].mid, TI[k].hi][lv[k]]} <Txt style={{ color: C.cream }}>Выше, чем у {pctOf(k, s[k])}% людей.</Txt></Txt>
          </View>
        ))}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)' }}>
          <Image source={HERO[twin].av} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: HOUSE_THEME[twin].accent }} />
          <View style={{ flex: 1 }}>
            <Txt style={{ fontFamily: F.sans, fontSize: 14, color: C.cream }}>Ближе всего к тебе — <Txt style={{ fontFamily: F.sansBold }}>{HERO_NAME[twin]}</Txt></Txt>
            <Txt style={{ fontFamily: F.sans, fontSize: 11, color: C.text2 }}>по характерам героев Обители</Txt>
          </View>
        </View>
        <FamousBlock col="#b9a8ff" />
        <Txt style={{ fontFamily: F.sans, fontSize: 11, lineHeight: 15, color: C.text2, textAlign: 'center' }}>20 фраз Mini-IPIP (открытая научная база IPIP). Проценты — по сравнению с выборкой 4 020 взрослых (Sibley и др.). Высоко — примерно верхние 30%, низко — нижние 30%.</Txt>
      </View>
    </Rise>
  );
}

export function Big5Card({ title, close }: { title: string; close: () => void }) {
  const [n, setN] = useState(0);
  return <Run key={n} first={n === 0} title={title} close={close} again={() => setN(n + 1)} />;
}

function Run({ first, title, close, again }: { first: boolean; title: string; close: () => void; again: () => void }) {
  const chat = useChat();
  const { say, me, widget, show } = chat;
  const [play, setPlay] = useState(false);
  const [ans, setAns] = useState<number[] | null>(null);

  useEffect(() => { (async () => {
    if (first) {
      await say('Привет, я Феникс. Это Big Five — самый научный тест личности. Его используют психологи по всему миру.');
      await say('Здесь нет «буквы» или типа. Есть пять черт — и у каждого своя смесь:');
      await show('traits');
      await say('Как играем: 20 коротких фраз. Каждую задаёт кто-то из нас. Выбери круг — насколько фраза про тебя. Чем увереннее, тем больше круг.');
      await say('Правильных ответов нет. Отвечай как есть, а не как хотелось бы.', { go: true });
    } else await say('Ещё раз? Интересно, совпадёт ли код.', { go: true });
    widget('start');
  })(); }, []);

  const done = async (a: number[]) => {
    setPlay(false); setAns(a);
    markDone('fen-tests', 'big5');
    await wait(300);
    await say('Готово. Вот твоя смесь пяти черт:');
    await show('result');
    await say('Код из пяти букв — это короткая запись твоего профиля. Его удобно сравнивать с друзьями.');
    await say('Хочешь собрать сторис?', { go: true });
    widget('consent');
  };
  const finish = async (st: boolean) => {
    me(st ? 'Собрать сторис' : 'Оставить себе');
    if (st) { await say('Вот три сторис: загадка, твой код и приглашение пройти тест.'); await show('stories'); }
    else await say('Хорошо. Результат остаётся у тебя.');
    await say('За каждый тест растёт твой главный навык. А в тумане проявляются навыки, которые тренирует эта карта.');
    await show('reward', true); await wait(900);
    widget('end');
  };

  const render = (w: string, live: boolean) => {
    if (w === 'traits') return (
      <Inset>
        <View style={{ alignSelf: 'stretch', gap: 9 }}>
          {TR.map((k) => (
            <View key={k} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Txt style={{ width: 24, fontFamily: F.serif, fontSize: 28, lineHeight: 30, color: TI[k].col, textAlign: 'center' }}>{k}</Txt>
              <View style={{ flex: 1 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.cream }}>{TI[k].name}</Txt>
                <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>{{ O: 'любопытство, идеи, фантазия', C: 'план, порядок, доведение до конца', E: 'энергия от людей', A: 'тепло и доверие к людям', N: 'как сильно качают эмоции' }[k]}</Txt>
              </View>
            </View>
          ))}
        </View>
      </Inset>
    );
    if (w === 'result') return ans ? <Result ans={ans} /> : null;
    if (w === 'stories') return ans ? <Stories ans={ans} /> : null;
    if (w === 'reward') return <CoreReward h="fenix" skill="Харизма" decks={['fen-tests']} fog={['skill-08-l', 'skill-33-l', 'skill-47-l']} />;
    if (!live) return null;
    if (w === 'start') return <Picks items={[{ t: 'Начать · 3 минуты', tone: 'go', on: () => { me('Начинаю'); setPlay(true); } }]} />;
    if (w === 'consent') return <Picks items={[{ t: 'Собрать сторис', tone: 'go', on: () => finish(true) }, { t: 'Оставить себе', on: () => finish(false) }]} />;
    if (w === 'end') return <Picks items={[{ t: 'Пройти ещё раз', on: again }, { t: 'К колодам', tone: 'peach', on: close }]} />;
    return null;
  };

  return (
    <View style={{ flex: 1 }}>
      <ChatScreen h="fenix" title={`${title} · Big Five`} close={close} chat={chat} render={render} />
      {play ? <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}><Quiz onDone={done} onClose={() => { setPlay(false); chat.setAsk('start'); }} /></View> : null}
    </View>
  );
}

function Stories({ ans }: { ans: number[] }) {
  const s = sums(ans);
  const lv = Object.fromEntries(TR.map((k) => [k, lvOfK(k, s[k])])) as Record<T5, Lv>;
  const code = codeOf(s).map((c) => c.ch).join('');
  void lv;
  const W = 150, H = 266;
  const fr = (kick: string, top: string, mid: React.ReactNode, foot: React.ReactNode) => (
    <View style={{ width: W, height: H, borderRadius: 18, padding: 12, justifyContent: 'space-between', backgroundColor: '#15111a', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
      <View style={{ gap: 4 }}><Txt style={{ fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1.4, color: C.text2 }}>{kick}</Txt><Txt style={{ fontFamily: F.serif, fontSize: 17, lineHeight: 20, color: C.cream }}>{top}</Txt></View>
      <View style={{ alignItems: 'center' }}>{mid}</View>
      <View style={{ alignItems: 'center', minHeight: 26 }}>{foot}</View>
    </View>
  );
  const bars = (show: boolean) => (
    <View style={{ gap: 6, alignSelf: 'stretch' }}>
      {TR.map((k) => <View key={k} style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)' }}><View style={{ height: 8, borderRadius: 4, width: show ? `${pctOf(k, s[k])}%` : '50%', backgroundColor: show ? TI[k].col : 'rgba(255,255,255,0.15)' }} /></View>)}
    </View>
  );
  return (
    <Rise>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginLeft: 38 }} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
        {fr('BIG FIVE · 1/3', 'Угадай мой код из пяти букв', bars(false), <Txt style={{ fontFamily: F.serif, fontSize: 22, color: C.text2, letterSpacing: 4 }}>?????</Txt>)}
        {fr('BIG FIVE · 2/3', 'Мой код', bars(true), <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream, letterSpacing: 4 }}>{code}</Txt>)}
        {fr('BIG FIVE · 3/3', 'А какой код у тебя?', bars(false), <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: C.peach }}><Txt style={{ fontFamily: F.sansBold, fontSize: 11, color: C.night }}>Пройти тест</Txt></View>)}
      </ScrollView>
    </Rise>
  );
}
