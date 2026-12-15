/** Вкладка ИНСАЙТ (итерация 6 · A3·2): полка 7 книг-героев и список готовых, полный инсайт, книга героя */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgLinear, Path, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { ART, HERO } from '../assets';
import { CARDS, ROUND_SIZE } from '../content/cards';
import { HOUSES, ORDER } from '../content/houses';
import { insightText } from '../content/insights';
import { plural } from '../content/text';
import { avail, get, go, houseCards, need, openInsight, openable, RARITY, rollRarity, set, useStore, type Insight } from '../state/store';
import { Ans, Avatar, Button, Price, Chip, Chips, Go, Head, Keys, Kicker, Meta, Option, Rich, Row, Rule, Screen, TextBtn, Top, Txt, g, toast } from '../ui/kit';

/** режим разработчика (?dev) */
const devOn = () => { try { return typeof localStorage !== 'undefined' && localStorage.getItem('obitel:dev') === '1'; } catch { return false; } };
import { Spark } from '../ui/icons';
import { P, Tape, shadow } from '../objects/parts';
import { ObitelMark } from '../objects/svg';

/** Сколько инсайтов всего в книге дома */
const bookSize = (h: HouseId) => Math.max(2, (get().books[h] || []).length);
const answersWord = (n: number) => `${n} ${plural(n, 'ответа', 'ответов', 'ответов')}`;

/* ---------- вклейка: карточка с портретом героя и главной фразой ---------- */
function Insert({ h, I, w = 236, tilt = -2, onPress }: { h: HouseId; I: Insight; w?: number; tilt?: number; onPress?: () => void }) {
  const H = HOUSES[h], t = HOUSE_THEME[h];
  const k = w / 236;
  const rar = RARITY[I.rar || 0];
  /* фото на полароиде — рисованная сцена карты, из ответа на которую собран инсайт (герой дома в кадре) */
  const S = get();
  const fromId = I.from.map((i) => S.plays[i]?.id).find((id) => id && ART.cards[id]) || houseCards(h).find((id) => ART.cards[id]);
  const photo = fromId ? ART.cards[fromId] : undefined;
  const fw = w - 20 * k;
  const body = (
    <View style={{ width: w, backgroundColor: P.paperLit, padding: 10 * k, paddingBottom: 12 * k, borderRadius: 3, borderBottomWidth: 5 * k, borderBottomColor: rar.c, boxShadow: `0px 0px ${Math.round(22 * k)}px ${rar.c}${I.rar ? '99' : '00'}, ${shadow(12, 26, 0.45)}`, transform: [{ rotate: tilt + 'deg' }] }}>
      <View style={{ height: 132 * k, backgroundColor: t.s3, overflow: 'hidden', borderRadius: 2 }}>
        {photo
          ? <Image source={photo} resizeMode="cover" style={{ position: 'absolute', left: 0, top: -fw * 0.07, width: fw, height: fw * 1.5 }} />
          : <Image source={HERO[h].po} style={{ position: 'absolute', left: (w - 20 * k - 300 * k) / 2, top: -14 * k, width: 300 * k, height: 584 * k }} resizeMode="contain" />}
      </View>
      <Rich s={insightText(h, I.n).head} style={{ fontFamily: F.serifItalic, fontSize: 19 * k, lineHeight: 23 * k, color: '#2c241b', textAlign: 'center', marginTop: 10 * k }} accent={{ color: '#a04a26' }} />
      <Txt style={{ fontFamily: F.sansBold, fontSize: 9 * k, lineHeight: 13 * k, letterSpacing: 1.6 * k, color: P.brown, textAlign: 'center', textTransform: 'uppercase', marginTop: 8 * k }}>{rar.name} · {H.name} · инсайт {I.n}</Txt>
      <Tape w={64 * k} tilt={-5} style={{ top: -8 * k, left: (w - 64 * k) / 2 }} />
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`Инсайт ${I.n}`} onPress={onPress}>{body}</Pressable> : body;
}

/* ---------- рулетка редкости ---------- */
const TILE = 150, TILE_H = 204, GAP = 10, STEP = TILE + GAP, TILES = 46, WIN = 40, SPIN_MS = 5800;
/** Во весь экран: лента страниц-инсайтов пяти редкостей едет под стрелкой и замедляется; страница под стрелкой — редкость инсайта */
function Roulette({ h, n, rar }: { h: HouseId; n: number; rar: number }) {
  const ins = useSafeAreaInsets();
  const tiles = useMemo(() => Array.from({ length: TILES }, (_, i) => (i === WIN ? rar : rollRarity())), [rar]);
  const jit = useMemo(() => (Math.random() - 0.5) * (TILE - 30), []);
  const x = useRef(new Animated.Value(0)).current, pop = useRef(new Animated.Value(0)).current;
  const [w, setW] = useState(0);
  const [done, setDone] = useState(false);
  const R0 = RARITY[rar], H = HOUSES[h];
  useEffect(() => {
    if (!w) return;
    const nat = Platform.OS !== 'web';
    const a = Animated.timing(x, { toValue: 1, duration: SPIN_MS, easing: Easing.bezier(0.08, 0.72, 0.12, 1), useNativeDriver: nat });
    a.start(({ finished }) => {
      if (!finished) return;
      setDone(true);
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 70, useNativeDriver: nat }).start();
    });
    return () => a.stop();
  }, [w, x, pop]);
  const end = -(WIN * STEP + TILE / 2 - w / 2) + jit;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flex: 1, backgroundColor: '#0a0807', paddingTop: Math.max(ins.top, 12) + 12, paddingBottom: Math.max(ins.bottom, 12) + 12 }}>
      {/* Оракул в глубине и свечение цвета выпавшей редкости */}
      <Image source={ART.room['oracle-art']} resizeMode="contain" style={{ position: 'absolute', left: 0, right: 0, top: 0, width: '100%', height: '62%', opacity: 0.16 }} />
      {done ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '42%', width: 2, height: 2, borderRadius: 1, boxShadow: `0px 0px 170px 150px ${R0.c}`, opacity: pop.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] }) }} /> : null}
      <View style={{ paddingHorizontal: S.s6, gap: 4, alignItems: 'center' }}>
        <Kicker color={C.text2} style={{ letterSpacing: 2 }}>книга инсайтов</Kicker>
        <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 40, color: done ? R0.c : C.cream, textAlign: 'center' }}>{done ? `${R0.name} инсайт` : 'Какой выпадет?'}</Txt>
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ height: TILE_H + 36, justifyContent: 'center', overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.45)', borderTopWidth: 1, borderBottomWidth: 1, borderColor: done ? R0.c : 'rgba(243,207,138,0.35)' }}>
          {w ? (
            <Animated.View style={{ flexDirection: 'row', gap: GAP, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [w * 0.5, end] }) }] }}>
              {tiles.map((r, i) => {
                const q = RARITY[r], win = done && i === WIN;
                return (
                  <View key={i} style={{ width: TILE, height: TILE_H, borderRadius: 12, overflow: 'hidden', backgroundColor: '#15120f', borderBottomWidth: 6, borderBottomColor: q.c, alignItems: 'center', opacity: done && !win ? 0.3 : 1, boxShadow: win ? `0px 0px 26px ${q.c}` : 'none' }}>
                    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TILE_H * 0.6, backgroundColor: q.c, opacity: 0.14 }} />
                    <Image source={ART.room['insight-r' + r]} resizeMode="contain" style={{ width: TILE - 6, height: TILE_H - 44, marginTop: 4 }} />
                    <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, letterSpacing: 1, color: q.c, textTransform: 'uppercase', textAlign: 'center' }}>{q.name}</Txt>
                  </View>
                );
              })}
            </Animated.View>
          ) : null}
          {/* указатель по центру */}
          <View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 1.5, top: 0, bottom: 0, width: 3, backgroundColor: '#f3cf8a', boxShadow: '0px 0px 12px rgba(243,207,138,0.95)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 10, top: -10, width: 20, height: 20, backgroundColor: '#f3cf8a', transform: [{ rotate: '45deg' }] }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 10, bottom: -10, width: 20, height: 20, backgroundColor: '#f3cf8a', transform: [{ rotate: '45deg' }] }} />
        </View>
        <View style={{ paddingHorizontal: S.s6, paddingTop: S.s6, minHeight: 150 }}>
          {done ? (
            <Animated.View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}>
              <Avatar h={h} size={52} />
              <View style={{ flexShrink: 1 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 18, lineHeight: 22, color: C.cream }}>пишет {H.name}</Txt>
                <Txt style={{ fontFamily: F.sans, fontSize: 14, lineHeight: 18, color: C.text2 }}>твои три карты ближе всего к теме «{H.word}»</Txt>
              </View>
            </Animated.View>
          ) : (
            <View style={{ gap: 7 }}>
              {RARITY.map((q) => (
                <View key={q.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: q.c }} />
                  <Txt style={{ flex: 1, fontFamily: F.sans, fontSize: 15, lineHeight: 19, color: C.cream }}>{q.name}</Txt>
                  <Txt style={{ fontFamily: F.sansBold, fontSize: 15, lineHeight: 19, color: C.text2 }}>{q.p}%</Txt>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
      <View style={{ paddingHorizontal: S.s6 }}>
        <Button title={done ? 'Открыть инсайт' : 'Рулетка крутится…'} disabled={!done} icon={done ? <Spark color={C.night} /> : undefined} onPress={() => go({ tab: 'ins', scr: 'insight', h, n })} />
      </View>
    </View>
  );
}

/* ---------- полка ---------- */
/** Одна большая книга инсайтов: тап — выбор героя, который даст инсайт по трём сыгранным картам; ниже — все вклейки */
export function Shelf() {
  const s = useStore();
  const pool = avail(), ready = pool.length >= 3, left = 3 - pool.length;
  const [roll, setRoll] = useState<{ h: HouseId; n: number; rar: number } | null>(null);
  /* все инсайты всех героев по порядку получения */
  const all = ORDER.flatMap((h) => (s.books[h] || []).map((I, n) => ({ h, n, I }))).sort((x, y) => Math.min(...x.I.from) - Math.min(...y.I.from));
  if (roll) return <Roulette {...roll} />;
  const tap = () => {
    if (!ready) { toast(`До инсайта ${left} ${plural(left, 'карта', 'карты', 'карт')}`); return; }
    const r = openInsight();
    if (r === 'nocrystals') toast('Кристаллы закончились — больше будет в подписке, скоро');
    else if (r !== 'early') setRoll(r);
  };
  return (
    <Screen tabs="ins" foot={ready ? <Button title="Получить инсайт" icon={<Spark color={C.night} />} trail={<Price n={1} kind="crystal" />} onPress={tap} /> : undefined}>
      <Head kick="моя книга" title="Инсайт" right={<Keys />} />
      <View style={{ alignItems: 'center', paddingVertical: S.s3 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={ready ? 'Книга инсайтов: инсайт готов, открыть' : `Книга инсайтов: до инсайта ${left}`} onPress={tap}
          style={({ pressed }) => ({ width: 216, height: 288, borderRadius: 10, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, backgroundColor: '#4a2a18', alignItems: 'center', justifyContent: 'center', gap: 10, transform: [{ rotate: '-2deg' }, { scale: pressed ? 0.98 : 1 }],
            boxShadow: ready ? '0px 0px 34px rgba(232,168,74,0.55), 0px 14px 30px rgba(0,0,0,0.55)' : '0px 14px 30px rgba(0,0,0,0.55), inset 0px 0px 0px 1px rgba(0,0,0,0.3)' })}>
          {/* корешок и страницы */}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 20, backgroundColor: '#32190d', borderTopLeftRadius: 4, borderBottomLeftRadius: 4, boxShadow: 'inset -3px 0px 6px rgba(0,0,0,0.45)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: -5, top: 8, bottom: 8, width: 6, backgroundColor: P.paper, borderTopRightRadius: 3, borderBottomRightRadius: 3 }} />
          {/* двойная золотая рамка тиснения */}
          <View pointerEvents="none" style={{ position: 'absolute', left: 32, right: 12, top: 12, bottom: 12, borderWidth: 1.5, borderColor: 'rgba(201,168,106,0.85)', borderRadius: 6 }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: 37, right: 17, top: 17, bottom: 17, borderWidth: 1, borderColor: 'rgba(201,168,106,0.4)', borderRadius: 4 }} />
          <View style={{ marginLeft: 20, alignItems: 'center', gap: 8 }}>
            <Svg width={92} height={92} viewBox="0 0 92 92"><ObitelMark cx={46} cy={46} size={76} /></Svg>
            <Txt style={{ fontFamily: F.serif, fontSize: 25, lineHeight: 29, color: '#e9d3a3', textAlign: 'center' }}>Книга{'\n'}инсайтов</Txt>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 10, lineHeight: 14, letterSpacing: 1.6, color: 'rgba(233,211,163,0.75)' }}>{all.length ? `${all.length} ${plural(all.length, 'ВКЛЕЙКА', 'ВКЛЕЙКИ', 'ВКЛЕЕК')}` : 'ПОКА ПУСТО'}</Txt>
          </View>
          {ready ? (
            <View pointerEvents="none" style={{ position: 'absolute', top: -12, right: -14, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 99, backgroundColor: C.peach, transform: [{ rotate: '4deg' }], boxShadow: '0px 4px 12px rgba(0,0,0,0.45)' }}>
              <Spark size={12} color={C.night} /><Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: C.night }}>ИНСАЙТ ГОТОВ</Txt>
            </View>
          ) : null}
        </Pressable>
      </View>
      <Meta style={{ fontSize: 15, textAlign: 'center' }}>
        {ready ? 'Три карты сыграны. Нажми на книгу: выпадет инсайт случайной редкости от героя, которому ближе всего твои карты.' : `Инсайт проявляется каждые три сыгранные карты. Осталось: ${left} ${plural(left, 'карта', 'карты', 'карт')}.`}
      </Meta>
      {devOn() ? <TextBtn title="dev: +5 кристаллов" onPress={() => { set((x) => { x.p.crystals += 5; }); toast('dev: +5 кристаллов'); }} /> : null}
      {all.length ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3 }}><Rule style={{ flex: 1 }} /><Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>страницы книги</Kicker><Rule style={{ flex: 1 }} /></View>
          <View style={{ backgroundColor: P.paper, borderRadius: 6, paddingVertical: 26, paddingHorizontal: 14, gap: 22, boxShadow: shadow(14, 30, 0.45) }}>
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, backgroundColor: P.paperShade, borderTopLeftRadius: 6, borderBottomLeftRadius: 6 }} />
            {all.map(({ h, n, I }, k) => (
              <View key={h + n} style={{ alignSelf: k % 2 ? 'flex-end' : 'flex-start', marginLeft: k % 2 ? 0 : 10, gap: 6 }}>
                <Insert h={h} I={I} w={196} tilt={k % 2 ? 3 : -3} onPress={() => go({ tab: 'ins', scr: 'insight', h, n })} />
                <Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 12, letterSpacing: 1.4, color: P.brown, textAlign: 'center', textTransform: 'uppercase' }}>{I.at} · от {HOUSES[h].name}{I.pasted ? '' : ' · не вклеен'}</Txt>
              </View>
            ))}
          </View>
        </>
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
      ? <Button title="К книге инсайтов" onPress={() => go({ tab: 'ins', scr: 'shelf' })} />
      : <Button title="Вклеить в книгу инсайтов" onPress={() => { upd((x) => { x.pasted = true; }); toast('Вклеено в книгу инсайтов'); go({ tab: 'ins', scr: 'shelf' }); }} />}>
      <Top back={() => go({ tab: 'ins', scr: 'shelf' })} kick={`${RARITY[I.rar || 0].name} инсайт · ${H.name}`} kickColor={t.label} />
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
      ) : <Meta style={{ fontSize: 15 }}>Пока пусто. Сыграй три карты и выбери {H.name} — здесь появится первая вклейка.</Meta>}
    </Screen>
  );
}
