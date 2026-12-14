/** Оракул на главном экране: живописная фигура без фона, дышит; над ладонью парят три карты со свечением и искрами */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, View } from 'react-native';
import { ART } from '../assets';
import { CardBack } from './svg';

const ND = Platform.OS !== 'web';
/** длительность анимации вытягивания карты, мс */
export const DRAW_MS = 1600;
/** цвета свечения трёх карт: янтарь, фиолет, морская бирюза */
const GLOW = ['#e8a84a', '#9a7be0', '#4fc4c0'];
/** раскладка веера над ладонью в долях кадра: [x центра, y центра, поворот°] */
const FAN: [number, number, number][] = [[0.32, 0.5, -13], [0.47, 0.465, 0], [0.62, 0.5, 13]];
/** раскладки по числу оставшихся карт: оставшиеся съезжаются к центру над ладонью */
const LAY: Record<number, [number, number, number][]> = { 3: FAN, 2: [[0.385, 0.485, -8], [0.555, 0.485, 8]], 1: [[0.47, 0.47, 0]] };
/** место карты i, когда из руки ушло taken карт */
const spot = (i: number, taken: number) => (LAY[3 - taken] || FAN)[Math.max(0, i - taken)] || FAN[i];

/** искры под картами: [x, задержка мс, цвет] */
const SPARKS: [number, number, number][] = [[0.36, 0, 0], [0.43, 900, 1], [0.5, 400, 1], [0.56, 1500, 2], [0.4, 2100, 0], [0.6, 2600, 2], [0.47, 3100, 1]];

function useLoop(ms: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(v, { toValue: 0, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    const t = setTimeout(() => a.start(), delay);
    return () => { clearTimeout(t); a.stop(); };
  }, []);
  return v;
}

function FloatCard({ i, w, h, out, taken, flying }: { i: number; w: number; h: number; out: boolean; taken: number; flying: boolean }) {
  const bob = useLoop(3200 + i * 500, i * 450);
  /* съезд к центру — в момент, когда карту тянут: пока левая вылетает, остальные переезжают на новые места */
  const lay = out ? taken : taken + (i > taken && flying ? 1 : 0);
  const to = spot(i, lay);
  const px = useRef(new Animated.Value(to[0])).current, py = useRef(new Animated.Value(to[1])).current, pr = useRef(new Animated.Value(to[2])).current;
  useEffect(() => {
    const cfg = { duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: ND };
    const a = Animated.parallel([Animated.timing(px, { toValue: to[0], ...cfg }), Animated.timing(py, { toValue: to[1], ...cfg }), Animated.timing(pr, { toValue: to[2], ...cfg })]);
    a.start(); return () => a.stop();
  }, [lay]);
  const mx = Animated.multiply(Animated.subtract(px, FAN[i][0]), w);
  const my = Animated.multiply(Animated.subtract(py, FAN[i][1]), h);
  /* вытягивание, 1.6 с: карта приподнимается и выпрямляется → плывёт к центру с оборотом и растёт → замирает со вспышкой → растворяется */
  const fly = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (out) Animated.timing(fly, { toValue: 1, duration: DRAW_MS, easing: Easing.linear, useNativeDriver: ND }).start(); else fly.setValue(0); }, [out]);
  const T = [0, 0.2, 0.32, 0.58, 0.7, 0.84, 1];
  const go = (v: number) => fly.interpolate({ inputRange: T, outputRange: [0, 0, v * 0.12, v * 0.88, v, v, v] });
  const tilt = Animated.multiply(Animated.add(pr, bob.interpolate({ inputRange: [0, 1], outputRange: [-2, 2] })), fly.interpolate({ inputRange: [0, 0.2, 1], outputRange: [1, 0, 0] })).interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] });
  const [fx, fy] = FAN[i];
  const cw = w * 0.185, ch = (cw * 196) / 132, k = cw / 132;
  const halo = Math.round(cw * 0.5);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: fx * w - cw / 2, top: fy * h - ch / 2, width: cw, height: ch, borderRadius: 18 * k,
      boxShadow: `0px 0px ${Math.round(cw * 0.32)}px ${GLOW[i]}, 0px 0px ${Math.round(cw * 0.08)}px ${GLOW[i]}`,
      opacity: fly.interpolate({ inputRange: [0, 0.84, 1], outputRange: [1, 1, 0] }),
      transform: [
        { perspective: 700 },
        { translateX: mx }, { translateY: my },
        { translateX: go((0.5 - to[0]) * w) },
        { translateY: fly.interpolate({ inputRange: T, outputRange: [0, -h * 0.06, -h * 0.06 + (0.5 - to[1]) * h * 0.12, -h * 0.06 + (0.5 - to[1]) * h * 0.88, (0.5 - to[1]) * h, (0.5 - to[1]) * h, (0.5 - to[1]) * h] }) },
        { scale: fly.interpolate({ inputRange: T, outputRange: [1, 1.2, 1.4, 2.5, 2.8, 2.95, 4.2] }) },
        { translateY: Animated.multiply(bob.interpolate({ inputRange: [0, 1], outputRange: [h * 0.012, -h * 0.022] }), fly.interpolate({ inputRange: [0, 0.2, 1], outputRange: [1, 0, 0] })) },
        { rotate: tilt },
        { rotateY: fly.interpolate({ inputRange: [0, 0.2, 0.32, 0.58, 0.7, 1], outputRange: ['0deg', '0deg', '40deg', '320deg', '360deg', '360deg'] }) },
      ],
    }}>
      {/* вспышка свечения, пока карта летит */}
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: cw, height: ch, borderRadius: 18 * k, boxShadow: `0px 0px ${halo}px ${GLOW[i]}, 0px 0px ${halo * 2}px ${GLOW[i]}`, opacity: fly.interpolate({ inputRange: [0, 0.2, 0.7, 0.84, 1], outputRange: [0, 0.7, 0.8, 1, 0] }) }} />
      {/* кольцо расходится в момент, когда карта замирает */}
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: cw, height: ch, borderRadius: 18 * k, borderWidth: 1, borderColor: GLOW[i], opacity: fly.interpolate({ inputRange: [0, 0.68, 0.72, 1], outputRange: [0, 0, 0.9, 0] }), transform: [{ scale: fly.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 1.7] }) }] }} />
      <View style={{ position: 'absolute', left: (cw - 132) / 2, top: (ch - 196) / 2, width: 132, height: 196, transform: [{ scale: k }] }}>
        <CardBack w={132} />
      </View>
      <View style={{ position: 'absolute', left: 0, top: 0, width: cw, height: ch, borderRadius: 18 * k, borderWidth: 1.5, borderColor: GLOW[i], opacity: 0.85 }} />
    </Animated.View>
  );
}

function SparkDot({ x, delay, c, w, h }: { x: number; delay: number; c: number; w: number; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 3400, easing: Easing.out(Easing.quad), useNativeDriver: ND }));
    const t = setTimeout(() => a.start(), delay);
    return () => { clearTimeout(t); a.stop(); };
  }, []);
  const d = Math.max(3, w * 0.012);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: x * w, top: h * 0.6, width: d, height: d, borderRadius: d, backgroundColor: GLOW[c], boxShadow: `0px 0px ${d * 2}px ${GLOW[c]}`,
      opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 0.6, 0] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.11] }) }],
    }} />
  );
}

/** taken — сколько карт уже ушло из руки (слева направо); flying — левая из оставшихся вылетает к игроку */
export function Oracle({ h, taken = 0, flying = false }: { h: number; taken?: number; flying?: boolean }) {
  const w = Math.round(h * 0.75);
  const breath = useLoop(4600);
  const glow = useLoop(2600, 300);
  return (
    <View style={{ width: w, height: h }}>
      {/* тёплый отсвет карт на мантии */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: w * 0.22, top: h * 0.3, width: w * 0.5, height: w * 0.5, borderRadius: w, backgroundColor: 'rgba(232,168,74,0.10)', boxShadow: '0px 0px 40px rgba(232,168,74,0.18)', opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }} />
      <Animated.View style={{ width: w, height: h, transform: [{ translateY: breath.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.008] }) }, { scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.018] }) }] }}>
        <Image source={ART.room['oracle-art']} style={{ width: w, height: h }} resizeMode="contain" fadeDuration={0} />
      </Animated.View>
      {SPARKS.map(([x, d, c], i) => <SparkDot key={i} x={x} delay={d} c={c} w={w} h={h} />)}
      {/* вылетающая карта рисуется последней — поверх остальных */}
      {[0, 2, 1].filter((i) => i >= taken).sort((a, b) => Number(flying && a === taken) - Number(flying && b === taken)).map((i) => <FloatCard key={i} i={i} w={w} h={h} out={flying && i === taken} taken={taken} flying={flying} />)}
    </View>
  );
}
