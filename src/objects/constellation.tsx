/**
 * «Созвездие» онбординга: семь цветов домов по кругу.
 * Вход — цветы распускаются по очереди. Покой — орбита медленно вращается, звёзды мерцают, цветы покачиваются.
 * Выбор — цветок вырастает, за ним пульсирует ореол в цвете дома, к центру тянется золотая нить,
 * остальные отступают в тень, подпись в центре проявляется. Нажатие мимо — всё возвращается.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { hapticsOn } from '../state/store';
import { C, F, HC, type HouseId } from '../theme';
import { HERO } from '../assets';
import { HOUSES, ORDER } from '../content/houses';
import { g, Meta, Rich } from '../ui/kit';

const native = Platform.OS !== 'web';
const SZ = 300, MID = SZ / 2, RR = 118, NODE = 62;
const GOLD = 'rgba(201,168,106,';

function loop(v: Animated.Value, ms: number, back = false, delay = 0) {
  const ease = back ? Easing.inOut(Easing.sin) : Easing.linear;
  const seq = back
    ? Animated.sequence([Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native }), Animated.timing(v, { toValue: 0, duration: ms, easing: ease, useNativeDriver: native })])
    : Animated.sequence([Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native }), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native })]);
  return Animated.loop(delay ? Animated.sequence([Animated.delay(delay), seq]) : seq);
}

function Flower({ h, i, sel, live, onPick }: { h: HouseId; i: number; sel: HouseId | null; live: boolean; onPick: () => void }) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
  const on = sel === h;
  const grow = useRef(new Animated.Value(0)).current;   // появление
  const sway = useRef(new Animated.Value(0)).current;   // покачивание
  const pick = useRef(new Animated.Value(on ? 1 : 0)).current;  // выбран
  const dim = useRef(new Animated.Value(sel && !on ? 1 : 0)).current; // в тени
  const halo = useRef(new Animated.Value(0)).current;   // пульс ореола
  const press = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(grow, { toValue: 1, friction: 5, tension: 70, delay: 120 + i * 90, useNativeDriver: native }).start();
    if (!live) return;
    const l = loop(sway, 1800 + (i % 3) * 400, true, i * 150); l.start();
    const p = loop(halo, 1400, true); p.start();
    return () => { l.stop(); p.stop(); };
  }, [live]);
  useEffect(() => {
    Animated.spring(pick, { toValue: on ? 1 : 0, friction: 5, tension: 110, useNativeDriver: native }).start();
    Animated.timing(dim, { toValue: sel && !on ? 1 : 0, duration: 260, useNativeDriver: native }).start();
  }, [on, sel]);

  const x = MID + RR * Math.cos(a) - NODE / 2, y = MID + RR * Math.sin(a) - NODE / 2;
  const tone = HC[h];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={g(HOUSES[h].pick)} accessibilityState={{ selected: on }}
      onPressIn={() => Animated.timing(press, { toValue: 1, duration: 90, useNativeDriver: native }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 0, friction: 4, useNativeDriver: native }).start()}
      onPress={onPick}
      style={{ position: 'absolute', left: x, top: y, width: NODE, height: NODE, zIndex: on ? 3 : 1 }}>
      <Animated.View style={{
        width: NODE, height: NODE, alignItems: 'center', justifyContent: 'center',
        opacity: Animated.multiply(grow.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), dim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] })),
        transform: [
          { translateX: grow.interpolate({ inputRange: [0, 1], outputRange: [(MID - x - NODE / 2) * 0.6, 0] }) },
          { translateY: grow.interpolate({ inputRange: [0, 1], outputRange: [(MID - y - NODE / 2) * 0.6, 0] }) },
          { scale: Animated.add(Animated.multiply(grow, pick.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] })), press.interpolate({ inputRange: [0, 1], outputRange: [0, -0.1] })) },
        ],
      }}>
        {/* ореол выбранного */}
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', width: NODE * 0.9, height: NODE * 0.9, borderRadius: NODE, backgroundColor: tone,
          boxShadow: `0px 0px 24px 10px ${tone}`,
          opacity: Animated.multiply(pick, halo.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0.42] })),
          transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }],
        }} />
        <Animated.View style={{ transformOrigin: 'center bottom', transform: [{ rotate: sway.interpolate({ inputRange: [0, 1], outputRange: [i % 2 ? '-4deg' : '4deg', i % 2 ? '4deg' : '-4deg'] }) }] }}>
          <Image source={HERO[h].fl} style={{ width: 54, height: 54 }} resizeMode="contain" />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/** Мерцающая звезда между цветами */
function Star({ x, y, r, d, live }: { x: number; y: number; r: number; d: number; live: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (!live) return; const l = loop(t, 1200 + d, true, d); l.start(); return () => l.stop(); }, [live]);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: '#f3dcb0', boxShadow: `0px 0px ${r * 3}px #f3dcb0`, opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.85] }) }} />;
}

export function Constellation({ sel, onPick }: { sel: HouseId | null; onPick: (h: HouseId | null) => void }) {
  const [reduce, setReduce] = useState(false);
  const live = !reduce;
  const spin = useRef(new Animated.Value(0)).current;
  const thread = useRef(new Animated.Value(sel ? 1 : 0)).current;
  const label = useRef(new Animated.Value(1)).current;
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => { if (!live) return; const l = loop(spin, 60000); l.start(); return () => l.stop(); }, [live]);
  useEffect(() => {
    thread.setValue(0); label.setValue(0);
    Animated.parallel([
      Animated.timing(thread, { toValue: sel ? 1 : 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
      Animated.timing(label, { toValue: 1, duration: 360, delay: 120, easing: Easing.out(Easing.quad), useNativeDriver: native }),
    ]).start();
    if (sel && native && hapticsOn()) Haptics.selectionAsync().catch(() => {});
  }, [sel]);

  const stars = useMemo(() => Array.from({ length: 7 }, (_, k) => {
    const a = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / 7;
    const rr = RR + (k % 2 ? 14 : -16);
    return { x: MID + rr * Math.cos(a), y: MID + rr * Math.sin(a), r: k % 3 ? 1.6 : 2.4, d: k * 230 };
  }), []);

  /* золотая нить от центра к выбранному цветку */
  const si = sel ? ORDER.indexOf(sel) : 0;
  const ang = -90 + (si * 360) / 7;
  return (
    <Pressable onPress={() => onPick(null)} style={{ width: SZ, height: SZ, alignSelf: 'center', marginTop: 12 }}>
      {/* медленно вращающаяся орбита */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 26, top: 26, width: SZ - 52, height: SZ - 52, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={SZ - 52} height={SZ - 52}>
          <Circle cx={(SZ - 52) / 2} cy={(SZ - 52) / 2} r={(SZ - 54) / 2} fill="none" stroke={GOLD + '0.5)'} strokeWidth={1} strokeDasharray="4 6" />
        </Svg>
      </Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 88, top: 88, right: 88, bottom: 88, borderRadius: 100, borderWidth: 1, borderColor: GOLD + '0.25)' }} />
      {stars.map((s, k) => <Star key={k} {...s} live={live} />)}
      {sel ? (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', left: MID, top: MID - 0.5, width: RR - 62, height: 1.2, backgroundColor: GOLD + '0.8)',
          transformOrigin: 'left center', transform: [{ rotate: `${ang}deg` }, { translateX: 62 }, { scaleX: thread }],
        }} />
      ) : null}
      {ORDER.map((h, i) => <Flower key={h} h={h} i={i} sel={sel} live={live} onPick={() => onPick(h)} />)}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 75, top: 110, width: 150, height: 80, alignItems: 'center', justifyContent: 'center', opacity: label, transform: [{ translateY: label.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }}>
        {sel ? <Rich s={HOUSES[sel].pick} style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 22, textAlign: 'center', color: C.cream }} /> : <Meta>выбери цветок</Meta>}
      </Animated.View>
    </Pressable>
  );
}
