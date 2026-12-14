/** Вкладка ИНСАЙТ (итерация 6 · A3·2): полка 7 книг-героев и список готовых, полный инсайт, книга героя */
import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinear, Path, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { ART, HERO } from '../assets';
import { CARDS, ROUND_SIZE } from '../content/cards';
import { HOUSES, ORDER } from '../content/houses';
import { insightText } from '../content/insights';
import { plural } from '../content/text';
import { avail, get, go, houseCards, need, openInsight, openable, set, useStore, type Insight } from '../state/store';
import { Ans, Avatar, Button, Price, Chip, Chips, Go, Head, Keys, Kicker, Meta, Option, Rich, Row, Rule, Screen, Top, Txt, g, toast } from '../ui/kit';
import { Spark } from '../ui/icons';
import { P, Tape, shadow } from '../objects/parts';

/** Сколько инсайтов всего в книге дома */
const bookSize = (h: HouseId) => (h === 'toxic' ? houseCards(h).length : 2);
const answersWord = (n: number) => `${n} ${plural(n, 'ответа', 'ответов', 'ответов')}`;

/* ---------- вклейка: карточка с портретом героя и главной фразой ---------- */
function Insert({ h, I, w = 236, tilt = -2, onPress }: { h: HouseId; I: Insight; w?: number; tilt?: number; onPress?: () => void }) {
  const H = HOUSES[h], t = HOUSE_THEME[h];
  const k = w / 236;
  /* фото на полароиде — рисованная сцена карты, из ответа на которую собран инсайт (герой дома в кадре) */
  const S = get();
  const fromId = I.from.map((i) => S.plays[i]?.id).find((id) => id && ART.cards[id]) || houseCards(h).find((id) => ART.cards[id]);
  const photo = fromId ? ART.cards[fromId] : undefined;
  const fw = w - 20 * k;
  const body = (
    <View style={{ width: w, backgroundColor: P.paperLit, padding: 10 * k, paddingBottom: 12 * k, borderRadius: 3, boxShadow: shadow(12, 26, 0.45), transform: [{ rotate: tilt + 'deg' }] }}>
      <View style={{ height: 132 * k, backgroundColor: t.s3, overflow: 'hidden', borderRadius: 2 }}>
        {photo
          ? <Image source={photo} resizeMode="cover" style={{ position: 'absolute', left: 0, top: -fw * 0.07, width: fw, height: fw * 1.5 }} />
          : <Image source={HERO[h].po} style={{ position: 'absolute', left: (w - 20 * k - 300 * k) / 2, top: -14 * k, width: 300 * k, height: 584 * k }} resizeMode="contain" />}
      </View>
      <Rich s={insightText(h, I.n).head} style={{ fontFamily: F.serifItalic, fontSize: 19 * k, lineHeight: 23 * k, color: '#2c241b', textAlign: 'center', marginTop: 10 * k }} accent={{ color: '#a04a26' }} />
      <Txt style={{ fontFamily: F.sansBold, fontSize: 9 * k, lineHeight: 13 * k, letterSpacing: 1.6 * k, color: P.brown, textAlign: 'center', textTransform: 'uppercase', marginTop: 8 * k }}>{H.name} · {H.word} · инсайт {I.n}</Txt>
      <Tape w={64 * k} tilt={-5} style={{ top: -8 * k, left: (w - 64 * k) / 2 }} />
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`Инсайт ${I.n}`} onPress={onPress}>{body}</Pressable> : body;
}

/* ---------- полка ---------- */
export function Shelf() {
  const s = useStore();
  const rd = openable();
  const [pick, setPick] = useState<HouseId | null>(null);
  const sel = pick && rd.includes(pick) ? pick : rd[0] || null;
  const open = () => {
    if (!sel) return;
    const r = openInsight(sel);
    if (r === 'nocrystals') toast('Кристаллы закончились — больше будет в подписке, скоро');
  };
  const spine = (h: HouseId) => {
    const n = (s.books[h] || []).length, a = avail(h).length, r = rd.includes(h);
    const t = HOUSE_THEME[h], on = sel === h;
    const onPress = () => {
      if (r) { setPick(h); return; }
      if (n) { go({ tab: 'ins', scr: 'book', h }); return; }
      toast(a ? `Во фракции ${HOUSES[h].name}: ${a} из ${need(h)} ответов до инсайта` : `Сыграй карты фракции ${HOUSES[h].name}`);
    };
    return (
      <Pressable key={h} accessibilityRole="button" accessibilityLabel={`Книга ${HOUSES[h].full}`} accessibilityState={{ selected: on }} onPress={onPress}
        style={[{ flex: 1, minWidth: 0, height: SPINE_H[h] + (on ? 10 : 0), borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: t.s3, alignItems: 'center', paddingTop: r ? 26 : 20, paddingBottom: 24, gap: 5, overflow: 'hidden',
          boxShadow: '2px 0px 0px rgba(0,0,0,0.35), inset 0px 0px 0px 1px rgba(0,0,0,0.25)' },
          on && { boxShadow: `0px 0px 0px 1.5px ${C.peach}, 0px 8px 18px rgba(0,0,0,0.5)` }, !n && !r && !a && { opacity: 0.55 }]}>
        {ART.books[h] ? <><Image source={ART.books[h]} resizeMode="cover" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, width: '100%', height: '100%' }} /><View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.18)' }} /></> : <Spine h={h} />}
        {r ? <Txt style={{ position: 'absolute', top: 14, fontFamily: F.sansBold, fontSize: 7.5, lineHeight: 10, letterSpacing: 0.8, color: C.peach }}>МОЖНО</Txt> : null}
        <View style={{ borderRadius: 99, padding: 2, backgroundColor: 'rgba(201,168,106,0.55)', boxShadow: '0px 2px 6px rgba(0,0,0,0.5)' }}><Avatar h={h} size={30} /></View>
        <Txt numberOfLines={1} style={{ fontFamily: F.sansBold, fontSize: 7.5, lineHeight: 10, letterSpacing: 0.6, color: t.label }}>{HOUSES[h].name.split(' ')[0]}</Txt>
        <Txt numberOfLines={1} style={{ fontFamily: F.serifItalic, fontSize: 13, lineHeight: 15 }}>{HOUSES[h].word}</Txt>
        <View style={{ marginTop: 'auto', flexDirection: 'row', gap: 3 }}>
          {Array.from({ length: bookSize(h) }, (_, i) => <View key={i} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: i < n ? t.label : 'transparent', borderWidth: 1, borderColor: i < n ? t.label : 'rgba(246,234,214,0.35)' }} />)}
        </View>
      </Pressable>
    );
  };
  return (
    <Screen tabs="ins" foot={sel ? <Button title={`Открыть инсайт ${HOUSES[sel].name}`} icon={<Spark color={C.night} />} trail={<Price n={1} kind="crystal" />} onPress={open} /> : undefined}>
      <Head kick="моя полка" title="Инсайт" right={<Keys />} />
      <View>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-end', height: 162 }}>{ORDER.map(spine)}</View>
        <View style={{ height: 7, borderRadius: 2, backgroundColor: P.wood, marginHorizontal: -6, boxShadow: shadow(6, 12, 0.4) }} />
      </View>
      {rd.length ? (
        <View style={{ gap: S.s2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Spark size={13} /><Kicker style={{ fontSize: 11 }}>готовы открыться · выбери книгу</Kicker></View>
          {rd.map((h) => {
            const n = (s.books[h] || []).length + 1;
            return <Option key={h} lead={<Avatar h={h} size={38} />} title={`${HOUSES[h].name} · ${HOUSES[h].word}`} sub={`инсайт ${n} из ${bookSize(h)} · из ${answersWord(need(h))}`} on={sel === h} onPress={() => setPick(h)} />;
          })}
          <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6, marginTop: 4 }}>остальные — когда сыграешь их карты</Kicker>
        </View>
      ) : (
        <Meta style={{ fontSize: 15 }}>Инсайт проявляется, когда во фракции набирается три твоих ответа. Книги с вклейками открываются тапом.</Meta>
      )}
      {s.rounds.length ? (
        <View style={{ gap: S.s2 }}>
          <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>итоги раундов</Kicker>
          {s.rounds.slice().reverse().map((Rd) => (
            <Row key={Rd.n} onPress={() => go({ tab: 'ins', scr: 'round', ri: Rd.n - 1 })}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt style={[T.title, { fontSize: 20 }]}>Раунд {Rd.n} · <Txt style={{ fontFamily: F.serif, color: C.peach }}>{Rd.avg}</Txt></Txt>
                <Meta>{Rd.at} · {ROUND_SIZE} карт · {Rd.houses} {plural(Rd.houses, 'фракция', 'фракции', 'фракций')}</Meta>
              </View>
              <Go />
            </Row>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

/* ---------- полный инсайт: вклейка сверху, разбор ниже ---------- */
/** Корешок книги дома: кожа с объёмом, бинты, двойная золотая рамка тиснения и орнамент дома */
const LEATHER: Record<HouseId, [string, string]> = {
  zen: ['#6a2a38', '#2a0f16'], ever: ['#245a32', '#0b2112'], prisma: ['#22355a', '#0a1426'], tech: ['#46505a', '#15191e'],
  virgilia: ['#4a3270', '#1a1030'], fenix: ['#7a2818', '#2c0b06'], toxic: ['#164646', '#061717'],
};
const ORN: Record<HouseId, string> = {
  zen: 'M19 104a6 6 0 0112 0zM20.500 99.500a2 2 0 110-.1zM29.500 99.500a2 2 0 110-.1z',
  ever: 'M25 110v-9M25 104c-4 0-6-2-6-5 3 0 6 1 6 5zM25 102c4 0 6-2 6-5-3 0-6 1-6 5z',
  prisma: 'M19 104c3-4 9-4 12 0-3 4-9 4-12 0zM25 102.200a1.800 1.800 0 110 3.600 1.800 1.800 0 010-3.600z',
  tech: 'M25 99a5 5 0 110 10 5 5 0 010-10zM25 97v2M25 109v2M18 104h2M30 104h2M20 99l1.500 1.500M28.500 107.500L30 109M20 109l1.500-1.500M28.500 100.500L30 99',
  virgilia: 'M28 98.500a6 6 0 100 11 5 5 0 010-11zM31 99l.6 1.400L33 101l-1.400.6L31 103l-.6-1.400L29 101l1.400-.6z',
  fenix: 'M25 110c-4 0-5.500-3-4-6 1-2 2.500-3 2.500-6 2 1.500 3 3 3 5 1-1 1.500-2 1.500-3 2 2 2.500 4 1.500 6-1 2.500-2.500 4-4.500 4z',
  toxic: 'M25 104a1.500 1.500 0 012 1.500 3 3 0 01-3.500 2.500 4.500 4.500 0 01-3.500-5 6 6 0 016-4.500 7.500 7.500 0 017 6',
};
function Spine({ h }: { h: HouseId }) {
  const [a, b] = LEATHER[h], gold = 'rgba(214,180,112,0.85)', id = 'sp' + h;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 50 150" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs>
        <SvgLinear id={id} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={b} /><Stop offset="0.35" stopColor={a} /><Stop offset="0.6" stopColor={a} /><Stop offset="1" stopColor={b} />
        </SvgLinear>
        <SvgLinear id={id + 'v'} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity="0" /><Stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </SvgLinear>
      </Defs>
      <Rect x={0} y={0} width={50} height={150} fill={`url(#${id})`} />
      <Rect x={0} y={0} width={50} height={150} fill={`url(#${id}v)`} />
      {[8, 128, 138].map((y) => (
        <React.Fragment key={y}>
          <Rect x={0} y={y} width={50} height={3.2} fill="rgba(0,0,0,0.35)" />
          <Rect x={0} y={y} width={50} height={1.1} fill="rgba(255,236,210,0.16)" />
          <Rect x={3} y={y - 1.6} width={44} height={0.6} fill={gold} />
          <Rect x={3} y={y + 4.2} width={44} height={0.6} fill={gold} />
        </React.Fragment>
      ))}
      <Rect x={5} y={15} width={40} height={108} rx={2} fill="none" stroke={gold} strokeWidth={0.7} />
      <Rect x={7} y={17} width={36} height={104} rx={1.5} fill="none" stroke={gold} strokeWidth={0.35} />
      <Path d={ORN[h]} fill="none" stroke={gold} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={0} y={0} width={1.4} height={150} fill="rgba(255,236,210,0.12)" />
    </Svg>
  );
}

/** Высота корешков: книги разной толщины и роста, как на настоящей полке */
const SPINE_H: Record<HouseId, number> = { zen: 138, ever: 146, prisma: 134, tech: 150, virgilia: 142, fenix: 136, toxic: 144 };
const ALL = ['', 'в этом ответе', 'в обоих ответах', 'во всех трёх', 'во всех четырёх', 'во всех пяти'];
export function InsightScreen() {
  const s = useStore();
  const h = s.v.h!, I = s.books[h]![s.v.n!], H = HOUSES[h], t = HOUSE_THEME[h];
  const ins = insightText(h, I.n);
  const reads = I.from.map((i) => { const p = s.plays[i]; return [CARDS[p.id], CARDS[p.id].read(p.a)] as const; });
  const upd = (fn: (x: Insight) => void) => set((x) => { fn(x.books[h]![x.v.n!]); });
  const fb = ['Согласен{а}', 'Не совсем', 'Уже не так'];
  return (
    <Screen house={h} tabs="ins" foot={I.pasted
      ? <Button title={`Открыть книгу ${H.name}`} onPress={() => go({ tab: 'ins', scr: 'book', h })} />
      : <Button title={`Вклеить в книгу ${H.name}`} onPress={() => { upd((x) => { x.pasted = true; }); toast('Вклеено в книгу ' + H.name); go({ tab: 'ins', scr: 'book', h }); }} />}>
      <Top back={() => go({ tab: 'ins', scr: 'shelf' })} kick={`инсайт · ${H.name} · ${I.n} из ${bookSize(h)}`} kickColor={t.label} />
      <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 6 }}><Insert h={h} I={I} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3 }}>
        <Rule style={{ flex: 1 }} /><Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>разбор {H.name} · по каждому из {answersWord(I.from.length)}</Kicker><Rule style={{ flex: 1 }} />
      </View>
      <View style={{ gap: S.s4 }}>
        {reads.map(([card, [q, w]], k) => (
          <View key={k} style={{ borderLeftWidth: 2, borderColor: 'rgba(244,180,138,0.55)', paddingLeft: S.s3, gap: 2 }}>
            <Kicker color={C.text2} style={{ fontSize: 10, lineHeight: 14, letterSpacing: 1.4 }}>{card.id} · {card.title}</Kicker>
            <Ans size={21} color={C.peach}>{q}</Ans>
            <Rich s={w} style={[T.body, { fontSize: 15, lineHeight: 21 }]} />
          </View>
        ))}
      </View>
      <View style={{ borderWidth: 1, borderColor: 'rgba(201,168,106,0.5)', borderRadius: R.md, padding: S.s4, gap: 4, backgroundColor: t.s1 }}>
        <Kicker style={{ fontSize: 11 }}>итог · {ALL[I.from.length] || 'во всех ответах'}</Kicker>
        <Rich s={ins.total} style={[T.body, { fontSize: 15, lineHeight: 21 }]} />
      </View>
      <View style={{ gap: S.s2 }}>
        <Meta>Похоже на тебя?</Meta>
        <Chips>{fb.map((x, i) => <Chip key={i} title={g(x)} on={I.fb === i} onPress={() => { upd((y) => { y.fb = i; }); toast('Спасибо — герой учтёт'); }} />)}</Chips>
      </View>
    </Screen>
  );
}

/* ---------- книга героя ---------- */
export function Book() {
  const s = useStore();
  const h = s.v.h!, H = HOUSES[h], t = HOUSE_THEME[h];
  const L = s.books[h] || [];
  const size = bookSize(h);
  const pasted = L.filter((x) => x.pasted).length;
  return (
    <Screen house={h} tabs="ins">
      <Top back={() => go({ tab: 'ins', scr: 'shelf' })} kick={`инсайт · ${H.word} · ${L.length} из ${size}`} kickColor={t.label} />
      <Head kick={H.q} title={`Книга ${H.name}`} />
      {L.length ? (
        <>
          <View style={{ backgroundColor: P.paper, borderRadius: 6, paddingVertical: 26, paddingHorizontal: 14, gap: 22, minHeight: 300, boxShadow: shadow(14, 30, 0.45) }}>
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, backgroundColor: P.paperShade, borderTopLeftRadius: 6, borderBottomLeftRadius: 6 }} />
            {L.map((I, n) => (
              <View key={n} style={{ alignSelf: n % 2 ? 'flex-end' : 'flex-start', marginLeft: n % 2 ? 0 : 10, gap: 6 }}>
                <Insert h={h} I={I} w={196} tilt={n % 2 ? 3 : -3} onPress={() => go({ tab: 'ins', scr: 'insight', h, n })} />
                <Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 12, letterSpacing: 1.4, color: P.brown, textAlign: 'center', textTransform: 'uppercase' }}>{I.at} · {answersWord(I.from.length)}{I.pasted ? '' : ' · не вклеен'}</Txt>
              </View>
            ))}
          </View>
          <Kicker color={C.text2} center style={{ fontSize: 10, letterSpacing: 1.6 }}>
            {pasted} из {size} {plural(size, 'вклейки', 'вклеек', 'вклеек')}{pasted >= size ? ` · книга ${H.name} собрана` : ' · тап открывает весь инсайт'}
          </Kicker>
        </>
      ) : <Meta style={{ fontSize: 15 }}>Пока пусто. Сыграй карты фракции {H.name} — после трёх ответов здесь появится первая вклейка.</Meta>}
    </Screen>
  );
}
