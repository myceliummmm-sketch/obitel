/**
 * Живой проводник в полный рост (assets/art/full-<дом>.webp, без него — старый портрет).
 * Появление: герой выходит сбоку и приветственно качается. Покой: дышит, слегка парит,
 * за ним пульсирует ореол в цвете дома и поднимаются искры. Цветок дома покачивается на ветру.
 * «Уменьшить движение» — только появление.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { COMPACT, HOUSE_THEME, TINY, type HouseId } from '../theme';
import { ART, HERO } from '../assets';

const native = Platform.OS !== 'web';
const ease = Easing.inOut(Easing.sin);

function useReduce() {
  const [r, setR] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setR).catch(() => {}); }, []);
  return r;
}
function wave(v: Animated.Value, ms: number, delay = 0) {
  return Animated.loop(Animated.sequence([
    Animated.delay(delay),
    Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native }),
    Animated.timing(v, { toValue: 0, duration: ms, easing: ease, useNativeDriver: native }),
  ]));
}

/** Искра, которая поднимается от героя и гаснет */
function Spark({ x, d, h, color }: { x: number; d: number; h: number; color: string }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.delay(d),
      Animated.timing(t, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: native }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: x, bottom: h * 0.25, width: 5, height: 5, borderRadius: 3, backgroundColor: color, boxShadow: `0px 0px 8px ${color}`,
      opacity: t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 0.6, 0] }),
      transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.55] }) }, { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 6, -4] }) }],
    }} />
  );
}

/** Пропорции картинок full-<дом>.webp (ширина / высота) */
const RATIO: Record<HouseId, number> = { zen: 0.41, ever: 0.31, prisma: 0.39, tech: 0.49, virgilia: 0.6, fenix: 0.36, toxic: 0.57 };

export function LiveHero({ h, height: maxH, maxWidth = 175, style }: { h: HouseId; height: number; maxWidth?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduce();
  const full = ART.full[h];
  const r = full ? RATIO[h] : 0.55;
  const height = Math.min(maxH, maxWidth / r);
  const width = height * r;
  const acc = HOUSE_THEME[h].accent;
  const enter = useRef(new Animated.Value(0)).current;
  const hello = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const aura = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start(() => {
      if (reduce) return;
      Animated.sequence([
        Animated.timing(hello, { toValue: 1, duration: 160, useNativeDriver: native }),
        Animated.timing(hello, { toValue: -0.6, duration: 220, useNativeDriver: native }),
        Animated.spring(hello, { toValue: 0, friction: 4, useNativeDriver: native }),
      ]).start();
    });
  }, []);
  useEffect(() => {
    if (reduce) return;
    const ls = [wave(breathe, 2200), wave(aura, 1800, 300)];
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, [reduce]);
  const sparks = useMemo(() => Array.from({ length: 6 }, (_, k) => ({ x: width * (0.15 + ((k * 37) % 70) / 100), d: k * 430 })), [width]);

  return (
    <Animated.View pointerEvents="none" style={[{ width, height, opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [-36, 0] }) }] }, style]}>
      {/* ореол */}
      <Animated.View style={{
        position: 'absolute', left: width * 0.05, top: height * 0.12, width: width * 0.9, height: height * 0.6, borderRadius: width,
        backgroundColor: acc, boxShadow: `0px 0px 60px 30px ${acc}`,
        opacity: aura.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.2] }),
        transform: [{ scale: aura.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] }) }],
      }} />
      {!reduce ? sparks.map((p, k) => <Spark key={k} x={p.x} d={p.d} h={height} color={acc} />) : null}
      <Animated.View style={{
        width, height, transformOrigin: 'center bottom',
        transform: [
          { translateY: breathe.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
          { scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.012] }) },
          { rotate: hello.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] }) },
        ],
      }}>
        <Image source={full || HERO[h].po} style={{ width, height }} resizeMode="contain" />
      </Animated.View>
    </Animated.View>
  );
}

/** Цветок дома, качается на ветру */
export function LiveFlower({ h, w, hgt, style }: { h: HouseId; w: number; hgt: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduce();
  const s = useRef(new Animated.Value(0)).current;
  const grow = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(grow, { toValue: 1, friction: 5, tension: 60, delay: 350, useNativeDriver: native }).start(); }, []);
  useEffect(() => { if (reduce) return; const l = wave(s, 1600); l.start(); return () => l.stop(); }, [reduce]);
  return (
    <Animated.View pointerEvents="none" style={[{ width: w, height: hgt, transformOrigin: 'center bottom', transform: [
      { scale: grow },
      { rotate: s.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] }) },
    ] }, style]}>
      <Image source={HERO[h].fl} style={{ width: w, height: hgt }} resizeMode="contain" />
    </Animated.View>
  );
}

/** Карточка с текстом: мягко выплывает и пружинит. После появления рисуется обычным видом,
 *  без слоёв прозрачности и трансформаций (иначе Safari обводит текст прямоугольниками) */
export function Floaty({ children, delay = 500, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const inn = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  useEffect(() => { Animated.spring(inn, { toValue: 1, friction: 6, tension: 70, delay, useNativeDriver: native }).start(({ finished }) => { if (finished) setDone(true); }); }, []);
  /* тот же узел до и после анимации: если сменить тип, всё внутри создаётся заново (печать текста начиналась второй раз) */
  return (
    <Animated.View style={done ? style : [style, {
      opacity: inn.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
      transform: [
        { translateY: inn.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
        { scale: inn.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
      ],
    }]}>{children}</Animated.View>
  );
}

/** Предмет карты на шаге с ответом: мягко опускается при появлении, сзади дышит тёплое свечение,
 *  при каждом новом ответе предмет коротко «вздрагивает». После анимации — обычный вид (Safari). */
export function ObjStage({ children, bump }: { children: React.ReactNode; bump?: string }) {
  const reduce = useReduce();
  const inn = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const [busy, setBusy] = useState(true);
  const first = useRef(true);
  useEffect(() => {
    Animated.spring(inn, { toValue: 1, friction: 7, tension: 60, useNativeDriver: native }).start(() => setBusy(false));
  }, []);
  useEffect(() => {
    if (reduce) return;
    const l = wave(glow, 2200); l.start(); return () => l.stop();
  }, [reduce]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduce) return;
    setBusy(true); hop.setValue(0);
    Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.spring(hop, { toValue: 0, friction: 4, tension: 140, useNativeDriver: native }),
    ]).start(() => setBusy(false));
  }, [bump]);
  const halo = (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: '10%', right: '10%', top: '5%', bottom: '5%', borderRadius: 999,
      backgroundColor: 'rgba(255,214,160,0.5)', boxShadow: '0px 0px 60px 30px rgba(255,200,140,0.35)',
      opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.16] }),
    }} />
  );
  /* мобильный браузер на низком экране: предмет на 82% — меряем и сжимаем занимаемое место */
  const [mh, setMh] = useState(0);
  const k = TINY ? 0.7 : COMPACT ? 0.82 : 1;
  const inner = (
    <View onLayout={k < 1 ? (e) => setMh(e.nativeEvent.layout.height) : undefined} style={k < 1 ? { transform: [{ scale: k }], transformOrigin: 'center top' } : undefined}>
      {/* один и тот же узел: смена типа пересоздавала предмет и перезапускала его анимации */}
      <Animated.View style={busy ? {
        opacity: inn.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [
          { translateY: inn.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
          { rotate: inn.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '0deg'] }) },
          { scale: hop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] }) },
        ],
      } : undefined}>{children}</Animated.View>
    </View>
  );
  return (
    <View style={{ alignItems: 'center', justifyContent: k < 1 ? 'flex-start' : 'center', height: k < 1 && mh ? mh * k : undefined, overflow: 'visible' }}>
      {halo}
      {inner}
    </View>
  );
}

/** Искры, поднимающиеся от цветка/предмета */
export function Embers({ w, h, color, n = 6 }: { w: number; h: number; color: string; n?: number }) {
  const reduce = useReduce();
  const pts = useMemo(() => Array.from({ length: n }, (_, k) => ({ x: w * (0.2 + ((k * 37) % 60) / 100), d: k * 520 })), [w, n]);
  if (reduce) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>{pts.map((p, k) => <Spark key={k} x={p.x} d={p.d} h={h} color={color} />)}</View>;
}
