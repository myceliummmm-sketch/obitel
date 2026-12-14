/**
 * «Книга пути» на экране входа: кожаный переплёт с золотым тиснением и знаком Обители.
 * Появление: книга поднимается и чуть поворачивается, семь домов на знаке загораются по очереди.
 * Покой: книга парит, сзади дышит тёплое свечение, по обложке пробегает блик, лента-закладка качается.
 * «Уменьшить движение» — только появление.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { MARK_C, MARK_P, ObitelMark } from './svg';

const native = Platform.OS !== 'web';
const GOLD = 'rgba(214,180,112,0.9)';

export function LivePathBook({ w = 190 }: { w?: number }) {
  const h = w * 1.3;
  const rise = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const lit = useRef(MARK_P.map(() => new Animated.Value(0))).current;
  const [reduce, setReduce] = useState(false);

  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => {
    Animated.sequence([
      Animated.timing(rise, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.3)), useNativeDriver: native }),
      Animated.stagger(110, lit.map((v) => Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: native }))),
    ]).start();
  }, []);
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    const wave = (v: Animated.Value, ms: number) => Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native }),
      Animated.timing(v, { toValue: 0, duration: ms, easing: ease, useNativeDriver: native }),
    ]));
    const ls = [
      wave(float, 2600), wave(glow, 2000), wave(sway, 1700),
      Animated.loop(Animated.sequence([
        Animated.delay(2200),
        Animated.timing(shine, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(shine, { toValue: 0, duration: 0, useNativeDriver: native }),
        Animated.delay(2400),
      ])),
    ];
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, [reduce]);

  /* знак на обложке и точки домов поверх него */
  const ms = w * 0.56, mx = w * 0.54, my = h * 0.44;
  const node = (i: number) => ({ x: mx - ms / 2 + (MARK_P[i][0] * ms) / 1024, y: my - ms / 2 + (MARK_P[i][1] * ms) / 1024 });
  const nr = (ms * 87) / 1024;

  return (
    <Animated.View style={{
      width: w + 40, height: h + 60, alignItems: 'center', justifyContent: 'center',
      opacity: rise.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
      transform: [
        { translateY: Animated.add(rise.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }), float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] })) },
        { rotate: rise.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '-2deg'] }) },
      ],
    }}>
      {/* тёплое свечение за книгой */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', width: w * 0.9, height: h * 0.8, borderRadius: w,
        backgroundColor: '#f4b48a', boxShadow: '0px 0px 80px 40px rgba(244,180,138,0.45)',
        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.24] }),
        transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) }],
      }} />
      <View style={{ width: w, height: h, borderRadius: 8, overflow: 'hidden', boxShadow: '0px 22px 40px rgba(0,0,0,0.6)' }}>
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id="pbLeather" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#3a2a22" /><Stop offset="0.55" stopColor="#24180f" /><Stop offset="1" stopColor="#140d08" />
            </LinearGradient>
            <LinearGradient id="pbSpine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#0d0805" /><Stop offset="0.6" stopColor="#2c1e15" /><Stop offset="1" stopColor="#120b07" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill="url(#pbLeather)" />
          <Rect x={0} y={0} width={w * 0.1} height={h} fill="url(#pbSpine)" />
          {[0.08, 0.92].map((k) => <Rect key={k} x={0} y={h * k - 3} width={w * 0.1} height={3} fill="rgba(214,180,112,0.55)" />)}
          <Rect x={w * 0.17} y={h * 0.06} width={w * 0.76} height={h * 0.88} rx={6} fill="none" stroke={GOLD} strokeWidth={1.2} />
          <Rect x={w * 0.19} y={h * 0.075} width={w * 0.72} height={h * 0.85} rx={5} fill="none" stroke={GOLD} strokeWidth={0.5} />
          {/* уголки тиснения */}
          {[[0.17, 0.06, 1, 1], [0.93, 0.06, -1, 1], [0.17, 0.94, 1, -1], [0.93, 0.94, -1, -1]].map(([x, y, sx, sy], i) => (
            <Path key={i} d={`M${w * x} ${h * y + sy * 22} q${sx * 4} ${-sy * 18} ${sx * 22} ${-sy * 22}`} fill="none" stroke={GOLD} strokeWidth={1} />
          ))}
          <ObitelMark cx={mx} cy={my} size={ms} />
        </Svg>
        {/* дома загораются по очереди */}
        {lit.map((v, i) => {
          const p = node(i);
          return (
            <Animated.View key={i} pointerEvents="none" style={{
              position: 'absolute', left: p.x - nr, top: p.y - nr, width: nr * 2, height: nr * 2, borderRadius: nr,
              boxShadow: `0px 0px 14px 4px ${MARK_C[i]}`,
              opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0.55] }),
              transform: [{ scale: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 1.4, 1] }) }],
            }} />
          );
        })}
        {/* название под знаком */}
        <View pointerEvents="none" style={{ position: 'absolute', left: w * 0.17, right: w * 0.07, top: h * 0.72, alignItems: 'center' }}>
          <Svg width={w * 0.4} height={2}><Rect x={0} y={0} width={w * 0.4} height={1} fill={GOLD} /></Svg>
        </View>
        {/* блик */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -h * 0.2, left: 0, width: w * 0.4, height: h * 1.4, transform: [
          { translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.6, w * 1.2] }) }, { rotate: '18deg' },
        ] }}>
          <Svg width={w * 0.4} height={h * 1.4}>
            <Defs><LinearGradient id="pbShine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#fff6e6" stopOpacity={0} /><Stop offset="0.5" stopColor="#fff6e6" stopOpacity={0.16} /><Stop offset="1" stopColor="#fff6e6" stopOpacity={0} />
            </LinearGradient></Defs>
            <Rect width={w * 0.4} height={h * 1.4} fill="url(#pbShine)" />
          </Svg>
        </Animated.View>
      </View>
      {/* лента-закладка */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: (40 + w) / 2 + w * 0.22, top: 30 + h - 6, width: 16, height: 44, transformOrigin: 'center top',
        transform: [{ rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-7deg', '7deg'] }) }],
      }}>
        <Svg width={16} height={44}><Path d="M0 0h16v44l-8-8-8 8z" fill="#c4582f" /><Path d="M3 0v38" stroke="rgba(255,220,190,0.35)" strokeWidth={1} /></Svg>
      </Animated.View>
    </Animated.View>
  );
}
