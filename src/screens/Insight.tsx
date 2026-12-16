/** Вкладка ИНСАЙТ (итерация 6 · A3·2): полка 7 книг-героев и список готовых, полный инсайт, книга героя */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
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
import { ChevronRight, Spark } from '../ui/icons';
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

/* ---------- шансы редкостей: полоска с плавными переходами цветов, по ней бежит блик, точки по очереди вспыхивают ---------- */
function Odds() {
  const v = useRef(new Animated.Value(0)).current, inn = useRef(new Animated.Value(0)).current;
  const [bw, setBw] = useState(0);
  useEffect(() => {
    Animated.timing(inn, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    const l = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.quad), useNativeDriver: false }), Animated.delay(500)]));
    l.start();
    return () => l.stop();
  }, [v, inn]);
  /* границы долей: 40 · 70 · 90 · 97; вокруг каждой цвета перетекают друг в друга */
  let acc = 0;
  const stops: [number, string][] = [];
  RARITY.forEach((q, k) => {
    const a = acc / 100, b = (acc + q.p) / 100, m = 0.035;
    stops.push([k ? Math.min(a + m, (a + b) / 2) : 0, q.c], [k < RARITY.length - 1 ? Math.max(b - m, (a + b) / 2) : 1, q.c]);
    acc += q.p;
  });
  return (
    <View style={{ gap: 12, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(243,207,138,0.28)', backgroundColor: 'rgba(255,255,255,0.035)' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.8 }}>шансы</Kicker>
        <View onLayout={(e) => setBw(e.nativeEvent.layout.width)} style={{ flex: 1, height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.08)' }}>
          {/* полоска наливается слева направо */}
          <Animated.View style={{ height: 10, overflow: 'hidden', width: inn.interpolate({ inputRange: [0, 1], outputRange: [0, bw] }) }}>
            {bw ? (
              <Svg width={bw} height={10}>
                <Defs><SvgLinear id="oddsBar" x1="0" y1="0" x2="1" y2="0">{stops.map(([o, c], k) => <Stop key={k} offset={o} stopColor={c} stopOpacity={1} />)}</SvgLinear></Defs>
                <Rect width={bw} height={10} fill="url(#oddsBar)" />
              </Svg>
            ) : null}
          </Animated.View>
          {/* блик */}
          {bw ? <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -4, bottom: -4, width: 34, backgroundColor: 'rgba(255,255,255,0.55)', opacity: v.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-40, bw + 6] }) }, { skewX: '-24deg' }], boxShadow: '0px 0px 10px 4px rgba(255,255,255,0.35)' }} /> : null}
        </View>
      </View>
      <View style={{ gap: 6 }}>
        {RARITY.map((q, k) => {
          /* точка вспыхивает, когда блик проходит её долю полоски */
          const c = [0.2, 0.55, 0.8, 0.935, 0.985][k], on = v.interpolate({ inputRange: [Math.max(0, c - 0.12), c, Math.min(1, c + 0.12)], outputRange: [0, 1, 0], extrapolate: 'clamp' });
          return (
            <Animated.View key={q.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: inn.interpolate({ inputRange: [k * 0.14, Math.min(1, k * 0.14 + 0.4)], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateX: inn.interpolate({ inputRange: [k * 0.14, Math.min(1, k * 0.14 + 0.4)], outputRange: [-10, 0], extrapolate: 'clamp' }) }] }}>
              <Animated.View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: q.c, boxShadow: `0px 0px 8px ${q.c}`, transform: [{ scale: on.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] }} />
              <Txt style={{ flex: 1, fontFamily: F.sans, fontSize: 15, lineHeight: 19, color: C.cream }}>{q.name}</Txt>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 15, lineHeight: 19, color: q.c }}>{q.p}%</Txt>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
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
  /* рулетка стоит, пока игрок сам не нажмёт «Получить инсайт» на этом экране */
  const [spin, setSpin] = useState(false);
  const R0 = RARITY[rar], H = HOUSES[h];
  useEffect(() => {
    if (!w || !spin) return;
    const nat = Platform.OS !== 'web';
    const a = Animated.timing(x, { toValue: 1, duration: SPIN_MS, easing: Easing.bezier(0.08, 0.72, 0.12, 1), useNativeDriver: nat });
    a.start(({ finished }) => {
      if (!finished) return;
      setDone(true);
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 70, useNativeDriver: nat }).start();
    });
    return () => a.stop();
  }, [w, spin, x, pop]);
  const end = -(WIN * STEP + TILE / 2 - w / 2) + jit;
  /* медленное дыхание света за Оракулом и у стрелки */
  const br = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(br, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(br, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    l.start();
    return () => l.stop();
  }, [br]);
  const BG = '#0a0807', GOLD = '#f3cf8a';
  const tint = done ? R0.c : GOLD;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flex: 1, backgroundColor: BG, paddingTop: Math.max(ins.top, 12) + 12, paddingBottom: Math.max(ins.bottom, 12) + 12 }}>
      {/* Оракул в глубине: за ним тёплый свет, снизу он растворяется в темноте */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '24%', width: 2, height: 2, borderRadius: 1, boxShadow: `0px 0px 150px 120px ${tint}`, opacity: br.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.2] }) }} />
      <Image source={ART.room['oracle-art']} resizeMode="contain" style={{ position: 'absolute', left: 0, right: 0, top: 0, width: '100%', height: '60%', opacity: 0.42 }} />
      {w ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '26%', height: '36%' }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none"><Defs><SvgLinear id="rlFade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={BG} stopOpacity={0} /><Stop offset="0.75" stopColor={BG} stopOpacity={1} /></SvgLinear></Defs><Rect width="100%" height="100%" fill="url(#rlFade)" /></Svg>
        </View>
      ) : null}
      <View style={{ paddingHorizontal: S.s6, gap: 4, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 28, height: 1, backgroundColor: 'rgba(243,207,138,0.5)' }} />
          <Kicker color={GOLD} style={{ letterSpacing: 2.4 }}>книга инсайтов</Kicker>
          <View style={{ width: 28, height: 1, backgroundColor: 'rgba(243,207,138,0.5)' }} />
        </View>
        <Txt style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 42, color: done ? R0.c : C.cream, textAlign: 'center', textShadowColor: done ? R0.c : 'rgba(243,207,138,0.55)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 18 }}>{done ? `${R0.name} инсайт` : 'Какой выпадет?'}</Txt>
        {!done ? <Txt style={{ fontFamily: F.serifItalic, fontSize: 16, lineHeight: 20, color: C.text2, textAlign: 'center' }}>{spin ? 'Оракул листает страницы…' : 'Редкость решит случай'}</Txt> : null}
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ height: TILE_H + 44, justifyContent: 'center' }}>
          {/* сама лента: тёмное ложе с золотыми кромками */}
          <View style={{ height: TILE_H + 36, justifyContent: 'center', overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.55)', borderTopWidth: 1.5, borderBottomWidth: 1.5, borderColor: done ? R0.c : 'rgba(243,207,138,0.55)', boxShadow: `0px 0px 26px ${done ? R0.c + '55' : 'rgba(243,207,138,0.18)'}` }}>
            {w ? (
              <Animated.View style={{ flexDirection: 'row', gap: GAP, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [w / 2 - TILE / 2 - 2 * STEP, end] }) }] }}>
                {tiles.map((r, i) => {
                  const q = RARITY[r], win = done && i === WIN;
                  return (
                    <View key={i} style={{ width: TILE, height: TILE_H, borderRadius: 14, overflow: 'hidden', backgroundColor: '#15120f', borderWidth: 1, borderColor: win ? q.c : 'rgba(255,255,255,0.08)', borderBottomWidth: 6, borderBottomColor: q.c, alignItems: 'center', opacity: done && !win ? 0.28 : 1, boxShadow: win ? `0px 0px 34px ${q.c}` : undefined }}>
                      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TILE_H * 0.6, backgroundColor: q.c, opacity: 0.14 }} />
                      <Image source={ART.room['insight-r' + r]} resizeMode="contain" style={{ width: TILE - 6, height: TILE_H - 44, marginTop: 4 }} />
                      <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, letterSpacing: 1, color: q.c, textTransform: 'uppercase', textAlign: 'center' }}>{q.name}</Txt>
                    </View>
                  );
                })}
              </Animated.View>
            ) : null}
            {/* края ленты уходят в темноту */}
            {w ? (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
                <Svg width="100%" height="100%" preserveAspectRatio="none"><Defs><SvgLinear id="rlSide" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={BG} stopOpacity={0.95} /><Stop offset="0.2" stopColor={BG} stopOpacity={0} /><Stop offset="0.8" stopColor={BG} stopOpacity={0} /><Stop offset="1" stopColor={BG} stopOpacity={0.95} /></SvgLinear></Defs><Rect width="100%" height="100%" fill="url(#rlSide)" /></Svg>
              </View>
            ) : null}
          </View>
          {/* указатель: тонкий луч и два острия */}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 1, top: 4, bottom: 4, width: 2, backgroundColor: GOLD, boxShadow: '0px 0px 14px 2px rgba(243,207,138,0.9)', opacity: br.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 11, top: -2, width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderTopWidth: 16, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: GOLD }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: w / 2 - 11, bottom: -2, width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 16, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: GOLD }} />
        </View>
        <View style={{ paddingHorizontal: S.s6, paddingTop: S.s6, minHeight: 190 }}>
          {done ? (
            <Animated.View style={{ alignItems: 'center', gap: 12, paddingVertical: 22, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1.5, borderColor: R0.c + 'aa', backgroundColor: 'rgba(255,255,255,0.045)', boxShadow: `0px 0px 30px ${R0.c}44`, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}>
              <View style={{ borderRadius: 60, boxShadow: `0px 0px 26px ${R0.c}88` }}><Avatar h={h} size={108} /></View>
              <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.sansBold, fontSize: 26, lineHeight: 32, color: C.cream, textAlign: 'center' }}><Txt style={{ fontFamily: F.sans, fontSize: 26, color: R0.c }}>пишет — </Txt>{H.name}</Txt>
            </Animated.View>
          ) : (
            <Odds />
          )}
        </View>
      </View>
      <View style={{ paddingHorizontal: S.s6 }}>
        <Button title={done ? 'Открыть инсайт' : spin ? 'Рулетка крутится…' : 'Получить инсайт'} disabled={spin && !done} icon={done || !spin ? <Spark color={C.night} /> : undefined} onPress={() => (done ? go({ tab: 'ins', scr: 'insight', h, n }) : setSpin(true))} />
      </View>
    </View>
  );
}

/* ---------- свёрнутая лента: сама медленно едет влево до конца, потом вправо ---------- */
const FEED_SPEED = 22; // точек в секунду
/** когда ленту последний раз тянули мышью: сразу после этого тап по вклейке не открывает инсайт */
let lastDrag = 0;
function AutoFeed({ children }: { children: React.ReactNode }) {
  const ref = useRef<React.ElementRef<typeof ScrollView>>(null);
  const m = useRef({ x: 0, px: 0, dir: 1, w: 0, cw: 0, hold: 0 }).current;
  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now(), dt = Math.min(100, now - last); last = now;
      const max = m.cw - m.w;
      if (max <= 4 || now < m.hold) return;
      m.x += m.dir * FEED_SPEED * dt / 1000;
      if (m.x >= max) { m.x = max; m.dir = -1; m.hold = now + 1200; }
      else if (m.x <= 0) { m.x = 0; m.dir = 1; m.hold = now + 1200; }
      ref.current?.scrollTo({ x: m.x, animated: false });
    }, 32);
    return () => clearInterval(id);
  }, [m]);
  /* палец или мышь на ленте — пауза; через 2 с после последнего движения едем дальше с того места, где оставили */
  const pause = () => { m.hold = Date.now() + 2000; };
  /* на компьютере ленту можно тянуть мышью, как пальцем */
  const drag = useRef({ on: false, x0: 0, s0: 0, moved: false }).current;
  const mouse = Platform.OS === 'web' ? {
    onMouseDown: (e: { clientX: number }) => { drag.on = true; drag.moved = false; drag.x0 = e.clientX; drag.s0 = m.x; pause(); },
    onMouseMove: (e: { clientX: number }) => {
      if (!drag.on) return;
      const dx = e.clientX - drag.x0;
      if (Math.abs(dx) > 4) drag.moved = true;
      m.x = Math.max(0, Math.min(Math.max(0, m.cw - m.w), drag.s0 - dx));
      ref.current?.scrollTo({ x: m.x, animated: false });
      pause();
    },
    onMouseUp: () => { drag.on = false; if (drag.moved) lastDrag = Date.now(); pause(); },
    onMouseLeave: () => { drag.on = false; },
  } : {};
  return (
    <View {...(mouse as object)} style={{ marginHorizontal: -S.s6 }}>
      <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: S.s6, paddingTop: 14, paddingBottom: 18, gap: 16 }}
        scrollEventThrottle={16} onLayout={(e) => { m.w = e.nativeEvent.layout.width; }} onContentSizeChange={(cw) => { m.cw = cw; }}
        onScroll={(e) => { const x = e.nativeEvent.contentOffset.x; if (Date.now() < m.hold) { m.x = x; if (Math.abs(x - m.px) > 0.5) pause(); } else if (Math.abs(x - m.x) > 3) { m.x = x; pause(); } m.px = x; }}
        onTouchStart={pause} onTouchMove={pause} onTouchEnd={pause} onTouchCancel={pause}>
        {children}
      </ScrollView>
    </View>
  );
}

/* ---------- сияние за книгой, когда инсайт готов: два золотых ореола дышат в противофазе ---------- */
function BookGlow({ w, h }: { w: number; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      Animated.timing(v, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
    ]));
    l.start();
    return () => l.stop();
  }, [v]);
  const dot = { position: 'absolute' as const, left: w * 0.5, top: h * 0.46, width: 2, height: 2, borderRadius: 1 };
  return (
    <>
      <Animated.View pointerEvents="none" style={[dot, { boxShadow: `0px 0px ${Math.round(w * 0.7)}px ${Math.round(w * 0.5)}px rgba(255,176,72,0.7)`, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.12] }) }] }]} />
      <Animated.View pointerEvents="none" style={[dot, { boxShadow: `0px 0px ${Math.round(w * 0.34)}px ${Math.round(w * 0.3)}px rgba(255,226,150,0.6)`, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) }]} />
    </>
  );
}

/* ---------- книга чуть парит: медленно плывёт вверх-вниз и едва покачивается ---------- */
function Float({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const nat = Platform.OS !== 'web';
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
      Animated.timing(v, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
    ]));
    l.start();
    return () => l.stop();
  }, [v]);
  return (
    <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [3, -4] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-0.7deg', '0.9deg'] }) }] }}>
      {children}
    </Animated.View>
  );
}

/* ---------- разворот ленты: лист раскатывается сверху вниз, вклейки по очереди падают на него ---------- */
function Unroll({ style, children }: { style: object; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [v]);
  return (
    <Animated.View style={[style, { transformOrigin: 'top', opacity: v.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }), transform: [{ perspective: 900 }, { rotateX: v.interpolate({ inputRange: [0, 1], outputRange: ['-78deg', '0deg'] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }] } as object]}>
      {children}
    </Animated.View>
  );
}
function Drop({ k, style, children }: { k: number; style: object; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.sequence([Animated.delay(320 + Math.min(k, 7) * 280), Animated.spring(v, { toValue: 1, friction: 8, tension: 26, useNativeDriver: false })]).start(); }, [v, k]);
  return (
    <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-46, 0] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [k % 2 ? 40 : -40, 0] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [k % 2 ? '14deg' : '-14deg', '0deg'] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/* ---------- полка ---------- */
/** Одна большая книга инсайтов: тап — выбор героя, который даст инсайт по трём сыгранным картам; ниже — все вклейки */
export function Shelf() {
  const s = useStore();
  const pool = avail(), ready = pool.length >= 3, left = 3 - pool.length;
  const [roll, setRoll] = useState<{ h: HouseId; n: number; rar: number } | null>(null);
  const [wide, setWide] = useState(false);
  /* книга занимает всё свободное место по высоте экрана: от 0.66 на низких до 1.2 на высоких */
  const bk = Math.max(0.66, Math.min(1.3, (useWindowDimensions().height - 584) / 288));
  const BH = Math.round(300 * bk), BW = Math.round(BH * 640 / 826);
  /* все инсайты всех героев по порядку получения */
  const all = ORDER.flatMap((h) => (s.books[h] || []).map((I, n) => ({ h, n, I }))).sort((x, y) => Math.min(...y.I.from) - Math.min(...x.I.from));
  /* хуки — до раннего выхода в рулетку, иначе React падает при её открытии */
  const sc = useRef<React.ElementRef<typeof ScrollView> | null>(null);
  const feedY = useRef(0);
  if (roll) return <Roulette {...roll} />;
  const tap = () => {
    if (!ready) { toast(`До инсайта ${left} ${plural(left, 'карта', 'карты', 'карт')}`); return; }
    const r = openInsight();
    if (r === 'nocrystals') toast('Кристаллы закончились — больше будет в подписке, скоро');
    else if (r !== 'early') setRoll(r);
  };
  /* разворот: лист раскатывается, а экран сам доезжает до ленты; сворачивание возвращает к книге */
  const flip = () => {
    const open = !wide;
    setWide(open);
    setTimeout(() => sc.current?.scrollTo({ y: open ? Math.max(0, feedY.current - 12) : 0, animated: true }), open ? 90 : 0);
  };
  /* одна и та же кнопка: под лентой, а у развёрнутой ленты ещё и над ней, чтобы не листать до конца */
  const toggle = (
          <Pressable accessibilityRole="button" accessibilityLabel={wide ? 'Свернуть ленту инсайтов' : 'Развернуть ленту инсайтов'} onPress={flip}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 54, borderRadius: 27, borderWidth: 1.5, borderColor: 'rgba(243,207,138,0.55)', backgroundColor: pressed ? 'rgba(243,207,138,0.16)' : 'rgba(10,8,6,0.45)' })}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 17, lineHeight: 22, color: '#f3cf8a' }}>{wide ? 'Свернуть ленту' : 'Развернуть ленту'}</Txt>
            <View style={{ transform: [{ rotate: wide ? '-90deg' : '90deg' }] }}><ChevronRight size={20} color="#f3cf8a" /></View>
          </Pressable>
  );
  return (
    <Screen scrollRef={sc} tabs="ins" foot={ready ? <Button title="Получить инсайт" icon={<Spark color={C.night} />} trail={<Price n={1} kind="crystal" />} onPress={tap} /> : undefined}>
      <Head kick="моя книга" title="Инсайт" right={<Keys />} />
      <View style={{ height: BH + 10, alignItems: 'center', justifyContent: 'center' }}>
        <Float>
        <Pressable accessibilityRole="button" accessibilityLabel={ready ? 'Книга инсайтов: инсайт готов, открыть' : `Книга инсайтов: до инсайта ${left}`} onPress={tap}
          style={({ pressed }) => ({ width: BW, height: BH, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          {/* свечение за книгой, когда инсайт готов */}
          {ready ? <BookGlow w={BW} h={BH} /> : null}
          <View style={ready ? ({ filter: 'drop-shadow(0px 0px 10px rgba(255,220,150,1)) drop-shadow(0px 0px 30px rgba(255,176,72,0.9))' } as object) : null}><Image source={ART.room['insight-book']} resizeMode="contain" style={{ width: BW, height: BH }} /></View>
          {/* тиснение на обложке: знак Обители, название, счётчик — по наклону книги */}
          <View pointerEvents="none" style={{ position: 'absolute', left: BW * 0.54 - BW * 0.26, top: BH * 0.4 - BH * 0.25, width: BW * 0.52, height: BH * 0.5, alignItems: 'center', justifyContent: 'center', gap: 6 * bk, transform: [{ rotate: '-7deg' }] }}>
            <Svg width={74 * bk} height={74 * bk} viewBox="0 0 92 92"><ObitelMark cx={46} cy={46} size={76} /></Svg>
            <Txt style={{ fontFamily: F.serif, fontSize: 21 * bk, lineHeight: 24 * bk, color: '#f0d9a6', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }}>Книга{'\n'}инсайтов</Txt>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 9 * bk, lineHeight: 12 * bk, letterSpacing: 1.4 * bk, color: 'rgba(240,217,166,0.8)' }}>{all.length ? `${all.length} ${plural(all.length, 'ВКЛЕЙКА', 'ВКЛЕЙКИ', 'ВКЛЕЕК')}` : 'ПОКА ПУСТО'}</Txt>
          </View>
          {ready ? (
            <View pointerEvents="none" style={{ position: 'absolute', top: BH * 0.01, right: -6, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: '#3fbf73', borderWidth: 1, borderColor: 'rgba(190,255,214,0.7)', transform: [{ rotate: '4deg' }], boxShadow: '0px 4px 12px rgba(0,0,0,0.45), 0px 0px 16px rgba(63,191,115,0.55)' }}>
              <Spark size={13} color="#06240f" /><Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, letterSpacing: 1, color: '#06240f' }}>ИНСАЙТ ГОТОВ</Txt>
            </View>
          ) : (
            <View pointerEvents="none" style={{ position: 'absolute', top: BH * 0.01, right: -6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: '#2a2420', borderWidth: 1, borderColor: 'rgba(233,211,163,0.45)', transform: [{ rotate: '4deg' }], boxShadow: '0px 4px 12px rgba(0,0,0,0.45)' }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, letterSpacing: 1, color: '#e9d3a3' }}>ЕЩЁ {left} {plural(left, 'КАРТА', 'КАРТЫ', 'КАРТ')}</Txt>
            </View>
          )}
        </Pressable>
        </Float>
      </View>
      {all.length ? (
        <>
          <View onLayout={(e) => { feedY.current = e.nativeEvent.layout.y; }} style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3, paddingTop: 6 }}>
            <Kicker color={C.text2} style={{ fontSize: 11, letterSpacing: 1.6 }}>лента инсайтов · {all.length}</Kicker>
            <Rule style={{ flex: 1 }} />
          </View>
          {wide ? toggle : null}
          {wide ? (
            <Unroll style={{ backgroundColor: P.paper, borderRadius: 6, paddingVertical: 26, paddingHorizontal: 14, gap: 22, boxShadow: shadow(14, 30, 0.45) }}>
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, backgroundColor: P.paperShade, borderTopLeftRadius: 6, borderBottomLeftRadius: 6 }} />
              {all.map(({ h, n, I }, k) => (
                <Drop key={h + n} k={k} style={{ alignSelf: k % 2 ? 'flex-end' : 'flex-start', marginLeft: k % 2 ? 0 : 10, gap: 6 }}>
                  <Insert h={h} I={I} w={196} tilt={k % 2 ? 3 : -3} onPress={() => go({ tab: 'ins', scr: 'insight', h, n })} />
                  <Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 12, letterSpacing: 1.4, color: P.brown, textAlign: 'center', textTransform: 'uppercase' }}>{I.at} · от {HOUSES[h].name}{I.pasted ? '' : ' · не вклеен'}</Txt>
                </Drop>
              ))}
            </Unroll>
          ) : (
            <AutoFeed>
              {all.map(({ h, n, I }, k) => <Insert key={h + n} h={h} I={I} w={150} tilt={k % 2 ? 2 : -2} onPress={() => { if (Date.now() - lastDrag > 350) go({ tab: 'ins', scr: 'insight', h, n }); }} />)}
            </AutoFeed>
          )}
          {toggle}
        </>
      ) : null}
      {devOn() ? <TextBtn title="dev: +5 кристаллов" onPress={() => { set((x) => { x.p.crystals += 5; }); toast('dev: +5 кристаллов'); }} /> : null}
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
