/** Колода «Простая мудрость» (Вергилия) · карта-фраза по макету v3/v4 в Claude Design:
 *  угадай окончание → что выбрали другие → фраза целиком (пергамент, венок, подпись-автограф) →
 *  история, которая объясняет фразу → кто он в трёх словах → навык.
 *  Правило имени: неизвестного автора прячем до ответа, знаменитого показываем сразу. */
import React, { useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';
import { useFonts } from 'expo-font';
import { C, F } from '../theme';
import { Txt } from '../ui/text';
import { CoreReward } from './Chat';
import { markDone } from './progress';

type Ico = 'chain' | 'crown' | 'book';
export type WiseQ = {
  key: string; name: string; hide?: boolean; col: string; col2: string; seal: Ico;
  sign1: string; sub1: string; start: string; opts: string[]; r: number; pct: number[];
  virg: string; full: string; src: string; why: string;
  story: string[]; moral: string; note: string;
  tiles: [Ico, string][]; line: string; remember: string;
};

export const WISE: WiseQ[] = [
  {
    key: 'epictetus', name: 'Эпиктет', hide: true, col: '#8f2a22', col2: '#b5463a', seal: 'chain',
    sign1: 'Раб, ставший учителем', sub1: 'I ВЕК · ИМЯ — ПОСЛЕ ОТВЕТА',
    start: 'Людей мучают не сами вещи, а…', opts: ['…их мнения о вещах', '…другие люди', '…собственные страхи'], r: 0, pct: [34, 41, 25],
    virg: 'Большинство думает, что мучают люди. А он знал другое.',
    full: 'Людей мучают не сами вещи, а их мнения о вещах.', src: '«ЭНХИРИДИОН» · ГЛАВА 5', why: 'Как он это понял ›',
    story: ['Хозяин выкручивал рабу ногу.', '«Сломаешь».', 'Хруст. «Я же говорил».'], moral: 'Нога — вещь.\nБеда — мнение.',
    note: 'со слов Цельса, через Оригена · есть версия, что хромал от болезни',
    tiles: [['chain', 'Раб'], ['book', 'Учитель'], ['crown', 'Его читал император']],
    line: 'Сам не написал ни строчки. Ученик записал — и через век по этим записям учился Марк Аврелий.',
    remember: 'Раб с хромой ногой научил императора не бояться чужих мнений.',
  },
  {
    key: 'aurelius', name: 'Марк Аврелий', col: '#5b2a86', col2: '#7a45a8', seal: 'crown',
    sign1: 'Марк Аврелий', sub1: 'ИМПЕРАТОР РИМА · II ВЕК',
    start: 'Для счастливой жизни нужно…', opts: ['…очень немногое', '…люди рядом', '…власть и деньги'], r: 0, pct: [29, 45, 26],
    virg: 'Император, у которого было всё, ответил иначе.',
    full: 'Помни: для счастливой жизни нужно очень немногое.', src: '«РАЗМЫШЛЕНИЯ» · КНИГА 7', why: 'Почему он так написал ›',
    story: ['Самый могущественный человек мира.', 'Война на Дунае. В империи чума.', 'Ночами в палатке пишет записки. Только себе.'],
    moral: 'У него было всё.\nОн записал: хватает немногого.',
    note: '«Размышления», книга 7 · записи не предназначались для чтения',
    tiles: [['crown', 'Император'], ['book', 'Философ'], ['chain', 'Читал Эпиктета']],
    line: 'Позже книгу назвали «К самому себе». Её не должен был прочесть никто — а читают уже 1800 лет.',
    remember: 'У императора было всё. Он записал: для счастья хватает немногого.',
  },
];

const BG = '#140e24', S1 = '#1b1430', S2 = '#1f1636', LINE = '#3a3054', GOLD = '#e6c27a', PAPER = '#efe2c4', INK = '#2a2017', MUTE = '#a49cb4', GREEN = '#8fe0ae';
const SCRIPT = 'MarckScript';

function Icon({ k, size = 26, color = '#f6d9a8' }: { k: Ico; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {k === 'chain' ? <G><Rect x={2.5} y={8} width={9} height={8} rx={4} /><Rect x={12.5} y={8} width={9} height={8} rx={4} /></G>
        : k === 'crown' ? <Path d="M3 18h18M4 18 3 7l5 4 4-7 4 7 5-4-1 11" />
          : <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />}
    </Svg>
  );
}

/** лавровый венок, открытый сверху — тонкий фон под фразой */
const LEAVES = (() => {
  const out: { cx: number; cy: number; rot: number }[] = [];
  ([[-1, 258, 140, -35], [1, 282, 400, 35]] as const).forEach(([, a0, a1, tilt]) => {
    for (let i = 0; i < 8; i++) {
      const a = a0 + ((a1 - a0) * i) / 7;
      ([[60, tilt], [80, -tilt]] as const).forEach(([r, tt], k) => {
        if (i === 0 && k === 1) return;
        const rad = (a * Math.PI) / 180;
        out.push({ cx: 100 + r * Math.cos(rad), cy: 110 - r * Math.sin(rad), rot: -(a + 90) + tt - 90 });
      });
    }
  });
  return out;
})();
function Wreath({ col }: { col: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', opacity: 0.12 }}>
      <Svg width={280} height={280} viewBox="0 0 200 200">
        <G fill={col}>{LEAVES.map((l, i) => <Ellipse key={i} cx={l.cx} cy={l.cy} rx={5.5} ry={12} transform={`rotate(${l.rot.toFixed(0)} ${l.cx.toFixed(1)} ${l.cy.toFixed(1)})`} />)}</G>
      </Svg>
    </View>
  );
}

/** пергамент: двойная рамка, венок, кавычка, фраза, ромб, автограф */
function Parchment({ q, text, sign, sub, big, seal }: { q: WiseQ; text: string; sign: string; sub: string; big?: boolean; seal?: boolean }) {
  return (
    <View style={{ flex: 1, minHeight: 360, borderRadius: 24, backgroundColor: PAPER, paddingHorizontal: 26, paddingTop: seal ? 50 : 34, paddingBottom: 30, justifyContent: 'center', gap: 14, marginTop: seal ? 34 : 0 }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 10, bottom: 10, borderWidth: 1.5, borderColor: '#c8ae7e', borderRadius: 16 }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, top: 16, bottom: 16, borderWidth: 1, borderColor: '#dcc9a2', borderRadius: 12 }} />
      <Wreath col={q.col} />
      {seal ? (
        <View style={{ position: 'absolute', top: -32, alignSelf: 'center', width: 68, height: 68, borderRadius: 34, backgroundColor: q.col, borderWidth: 4, borderColor: q.col2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon k={q.seal} size={30} />
        </View>
      ) : null}
      <Txt style={{ fontFamily: F.serif, fontSize: 96, lineHeight: 70, height: 46, color: q.col, opacity: 0.35, textAlign: 'center' }}>“</Txt>
      <Txt style={{ fontFamily: F.serifItalic, fontSize: big ? 38 : 36, lineHeight: big ? 42 : 40, color: INK, textAlign: 'center' }}>{text}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 8 }}>
        <View style={{ width: 54, height: 1.2, backgroundColor: '#b79a64' }} />
        <View style={{ width: 9, height: 9, backgroundColor: q.col, transform: [{ rotate: '45deg' }] }} />
        <View style={{ width: 54, height: 1.2, backgroundColor: '#b79a64' }} />
      </View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Txt style={{ fontFamily: SCRIPT, fontSize: sign.length > 14 ? 30 : 36, lineHeight: 44, color: q.col, textAlign: 'center' }}>{sign}</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 13, letterSpacing: 2.2, color: '#7a6a50', textAlign: 'center' }}>{sub}</Txt>
      </View>
    </View>
  );
}

function Btn({ t, on, ghost }: { t: string; on: () => void; ghost?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={on} style={{ flex: 1, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: ghost ? 'transparent' : GOLD, borderWidth: ghost ? 1.5 : 0, borderColor: '#4a3e66' }}>
      <Txt style={{ fontFamily: ghost ? F.sansSemi : F.sansBold, fontSize: 16, color: ghost ? C.cream : '#23180a' }}>{t}</Txt>
    </Pressable>
  );
}

export function WiseCard({ title, close, idx }: { title: string; close: () => void; idx: number }) {
  const [fontsOk] = useFonts({ [SCRIPT]: require('../../assets/gabil/fonts/MarckScript.ttf') });
  const [cur, setCur] = useState(idx);
  const q = WISE[cur % WISE.length];
  const { width: sw } = useWindowDimensions();
  const W = Math.min(420, sw);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const fade = useRef(new Animated.Value(1)).current;
  const go = (n: number) => {
    Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: false }).start(() => {
      setStep(n);
      if (n === 5) markDone('virg-wise', cur % WISE.length);
      Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    });
  };
  const choose = (i: number) => { if (pick != null) return; setPick(i); setTimeout(() => go(1), 450); };
  const hit = pick === q.r;
  void fontsOk;

  const body = () => {
    if (step === 0) return (
      <View style={{ flex: 1, gap: 16 }}>
        <Parchment q={q} seal text={q.start} sign={q.sign1} sub={q.sub1} />
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 15, color: '#c9bfd9', textAlign: 'center' }}>Как он закончил фразу?</Txt>
        <View style={{ gap: 12 }}>
          {q.opts.map((o, i) => (
            <Pressable key={i} accessibilityRole="button" onPress={() => choose(i)} style={{ height: 64, borderRadius: 20, borderWidth: pick === i ? 2 : 1.5, borderColor: pick === i ? GOLD : LINE, backgroundColor: pick === i ? '#2a1f3f' : S1, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream }}>{o}</Txt>
            </Pressable>
          ))}
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 13, color: '#8c83a0', textAlign: 'center' }}>Не знаешь — выбери наугад</Txt>
      </View>
    );
    if (step === 1) return (
      <View style={{ flex: 1, gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 10, marginTop: 10 }}>
          <View style={{ height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: hit ? '#1f3a2a' : '#3a2018', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 16, color: hit ? GREEN : '#f4b48a' }}>{hit ? 'Угадал ✓' : 'Не угадал'}</Txt>
          </View>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.cream, textAlign: 'center' }}>
            {hit ? `Так ответили только ${q.pct[q.r]}%` : `Так же выбрали ${q.pct[pick ?? 0]}%`}
          </Txt>
        </View>
        <View style={{ gap: 12, flex: 1, justifyContent: 'center' }}>
          {q.opts.map((o, i) => {
            const right = i === q.r, mine = i === pick;
            return (
              <View key={i} style={{ height: 72, borderRadius: 20, borderWidth: right ? 2 : 1.5, borderColor: right ? GREEN : mine ? GOLD : LINE, backgroundColor: S1, overflow: 'hidden', flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${q.pct[i]}%`, backgroundColor: right ? '#1f3a2a' : '#2a2140' }} />
                <Txt style={{ flex: 1, paddingLeft: 18, fontFamily: F.serif, fontSize: 22, color: right ? C.cream : '#c9bfd9' }}>{o}{mine && !right ? '  · ты' : ''}</Txt>
                <Txt style={{ paddingRight: 18, fontFamily: F.sansBold, fontSize: 18, color: right ? GREEN : '#c9bfd9' }}>{q.pct[i]}%</Txt>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <View style={{ flex: 1, backgroundColor: '#2a1f3f', borderRadius: 20, borderBottomLeftRadius: 6, paddingVertical: 11, paddingHorizontal: 15 }}>
            <Txt style={{ fontFamily: F.sans, fontSize: 16, lineHeight: 22, color: C.cream }}>Вергилия: {q.virg}</Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row' }}><Btn t={q.hide ? 'Открыть фразу и имя' : 'Открыть фразу'} on={() => go(2)} /></View>
        <Txt style={{ fontFamily: F.sans, fontSize: 12, color: '#8c83a0', textAlign: 'center' }}>цифры — пример, настоящие появятся после первых игроков</Txt>
      </View>
    );
    if (step === 2) return (
      <View style={{ flex: 1, gap: 18 }}>
        <Parchment q={q} big text={q.full} sign={q.name} sub={q.src} />
        <View style={{ flexDirection: 'row' }}><Btn t={q.why} on={() => go(3)} /></View>
      </View>
    );
    if (step === 3) return (
      <View style={{ flex: 1, gap: 14 }}>
        {q.story.map((s, i) => (
          <View key={i} style={{ minHeight: 104, borderRadius: 22, backgroundColor: PAPER, paddingHorizontal: 22, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 52, lineHeight: 56, color: q.col }}>{i + 1}</Txt>
            <Txt style={{ flex: 1, fontFamily: i === 0 ? F.sansSemi : F.serif, fontSize: i === 0 ? 19 : s.length > 26 ? 26 : 32, lineHeight: i === 0 ? 26 : s.length > 26 ? 29 : 35, color: INK }}>{s}</Txt>
          </View>
        ))}
        <View style={{ minHeight: 130, borderRadius: 22, borderWidth: 1.5, borderColor: GOLD, backgroundColor: S2, padding: 18, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 35, color: C.cream, textAlign: 'center' }}>{q.moral}</Txt>
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 12, lineHeight: 16, color: '#8c83a0', textAlign: 'center' }}>{q.note}</Txt>
        <View style={{ flexDirection: 'row' }}><Btn t="Кто он ›" on={() => go(4)} /></View>
      </View>
    );
    if (step === 4) return (
      <View style={{ flex: 1, gap: 16 }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 40, color: C.cream, textAlign: 'center', marginTop: 6 }}>{q.name}</Txt>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {q.tiles.map(([k, t], i) => (
            <View key={i} style={{ flex: 1, minWidth: 0, borderRadius: 20, backgroundColor: S2, paddingVertical: 18, paddingHorizontal: 6, alignItems: 'center', gap: 10 }}>
              <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: i === 2 ? GOLD : q.col, alignItems: 'center', justifyContent: 'center' }}>
                <Icon k={k} color={i === 2 ? '#23180a' : '#f6d9a8'} />
              </View>
              <Txt style={{ fontFamily: F.serif, fontSize: 21, lineHeight: 24, color: C.cream, textAlign: 'center' }}>{t}</Txt>
            </View>
          ))}
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 21, color: '#c9bfd9', textAlign: 'center' }}>{q.line}</Txt>
        <View style={{ flex: 1, minHeight: 200, borderRadius: 24, backgroundColor: PAPER, padding: 22, justifyContent: 'center', gap: 10 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: q.col, textAlign: 'center' }}>ЗАПОМНИ</Txt>
          <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: INK, textAlign: 'center' }}>{q.remember}</Txt>
        </View>
        <View style={{ flexDirection: 'row' }}><Btn t="Забрать навык" on={() => go(5)} /></View>
      </View>
    );
    return (
      <View style={{ flex: 1, gap: 18, justifyContent: 'center' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.cream, textAlign: 'center' }}>Фраза твоя. Носи с собой.</Txt>
        <View style={{ marginLeft: -38 }}>
          <CoreReward h="virgilia" skill="Мудрость" decks={['virg-wise']} fog={['skill-21-l', 'skill-23-l', 'skill-25-l']} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn ghost t="К колодам" on={close} />
          <Btn t="Ещё фраза" on={() => { setPick(null); setCur(cur + 1); go(0); }} />
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0814', alignItems: 'center' }}>
      <View style={{ width: W, flex: 1, backgroundColor: BG }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, gap: 10 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="закрыть" onPress={close} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: S1 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 18, color: C.cream }}>✕</Txt>
          </Pressable>
          <Txt numberOfLines={1} style={{ flex: 1, fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.4, color: GOLD }}>{title.toUpperCase()}</Txt>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: MUTE }}>{Math.min(step + 1, 5)} / 5</Txt>
        </View>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
          <Animated.View style={{ flex: 1, opacity: fade }}>{body()}</Animated.View>
        </ScrollView>
      </View>
    </View>
  );
}
