/**
 * Сокровищница кошелька: большой гранёный кристалл парит и переливается, рядом на ленте качается золотой ключ,
 * сзади дышит свет, вокруг мерцают искры. «Уменьшить движение» — всё стоит.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const native = Platform.OS !== 'web';
const ease = Easing.inOut(Easing.sin);

function useLive() {
  const [r, setR] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setR).catch(() => {}); }, []);
  return !r;
}
function wave(v: Animated.Value, ms: number, delay = 0) {
  return Animated.loop(Animated.sequence([
    Animated.delay(delay),
    Animated.timing(v, { toValue: 1, duration: ms, easing: ease, useNativeDriver: native }),
    Animated.timing(v, { toValue: 0, duration: ms, easing: ease, useNativeDriver: native }),
  ]));
}

/** Гранёный кристалл (вид спереди): корона из граней и павильон к острию */
function Gem({ w, tint }: { w: number; tint: string }) {
  const h = w * 1.05;
  return (
    <Svg width={w} height={h} viewBox="0 0 200 210">
      <Defs>
        <LinearGradient id="gmA" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f3e9ff" /><Stop offset="1" stopColor={tint} /></LinearGradient>
        <LinearGradient id="gmB" x1="1" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#d9c7ff" /><Stop offset="1" stopColor="#5b3fa8" /></LinearGradient>
        <LinearGradient id="gmC" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={tint} /><Stop offset="1" stopColor="#2b1a5c" /></LinearGradient>
      </Defs>
      {/* корона */}
      <Path d="M50 20H150L190 70H10Z" fill="url(#gmA)" />
      <Path d="M50 20L75 70H10Z" fill="#efe4ff" opacity={0.85} />
      <Path d="M150 20L125 70H190Z" fill="#8f73d8" opacity={0.9} />
      <Path d="M75 70L100 20L125 70Z" fill="#fbf6ff" opacity={0.9} />
      <Path d="M50 20L100 20L75 70Z" fill="#cdb8fb" opacity={0.7} />
      <Path d="M100 20L150 20L125 70Z" fill="#a98ce8" opacity={0.7} />
      {/* павильон */}
      <Path d="M10 70H190L100 200Z" fill="url(#gmC)" />
      <Path d="M10 70H75L100 200Z" fill="url(#gmB)" opacity={0.8} />
      <Path d="M125 70H190L100 200Z" fill="#3d2780" opacity={0.75} />
      <Path d="M75 70H125L100 200Z" fill="#b79cf3" opacity={0.55} />
      {/* рёбра */}
      <Path d="M50 20H150L190 70L100 200L10 70Z M10 70H190 M75 70L100 20L125 70 M75 70L100 200L125 70" fill="none" stroke="#fff6ff" strokeOpacity={0.35} strokeWidth={1.2} strokeLinejoin="round" />
    </Svg>
  );
}

/** Золотой ключ на ленте */
function GoldKey({ w }: { w: number }) {
  return (
    <Svg width={w} height={w * 2.2} viewBox="0 0 60 132">
      <Defs>
        <LinearGradient id="gk" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#ffe3a6" /><Stop offset="0.5" stopColor="#d6a85c" /><Stop offset="1" stopColor="#8a6030" /></LinearGradient>
      </Defs>
      <Path d="M26 0h8v26h-8z" fill="#c4582f" />
      <Circle cx={30} cy={40} r={15} fill="none" stroke="url(#gk)" strokeWidth={7} />
      <Circle cx={30} cy={40} r={5} fill="url(#gk)" opacity={0.6} />
      <Rect x={26} y={54} width={8} height={62} rx={3} fill="url(#gk)" />
      <Rect x={34} y={96} width={14} height={6} rx={2} fill="url(#gk)" />
      <Rect x={34} y={108} width={10} height={6} rx={2} fill="url(#gk)" />
    </Svg>
  );
}

/** Четырёхлучевая искра, мерцает */
function Twinkle({ x, y, s, d, live }: { x: number; y: number; s: number; d: number; live: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (!live) return; const l = wave(v, 900, d); l.start(); return () => l.stop(); }, [live]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
      <Svg width={s} height={s} viewBox="0 0 24 24"><Path d="M12 0c.8 6.5 3 9.6 12 12-9 2.400-11.200 5.500-12 12-.8-6.500-3-9.600-12-12 9-2.400 11.200-5.500 12-12z" fill="#fff4dc" /></Svg>
    </Animated.View>
  );
}

export function Treasure({ w = 300, tint = '#9a7ae0' }: { w?: number; tint?: string }) {
  const live = useLive();
  const h = w * 0.72;
  const float = useRef(new Animated.Value(0)).current;
  const turn = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const inn = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(inn, { toValue: 1, friction: 6, tension: 50, useNativeDriver: native }).start(); }, []);
  useEffect(() => {
    if (!live) return;
    const ls = [
      wave(float, 2400), wave(turn, 3200), wave(glow, 1900), wave(sway, 1500, 300),
      Animated.loop(Animated.sequence([
        Animated.delay(1600),
        Animated.timing(shine, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(shine, { toValue: 0, duration: 0, useNativeDriver: native }),
        Animated.delay(2200),
      ])),
    ];
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, [live]);
  const gw = w * 0.46;
  const gx = w * 0.5 - gw / 2, gy = h * 0.12;
  return (
    <Animated.View style={{ width: w, height: h, opacity: inn, transform: [{ scale: inn.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }}>
      {/* свет за кристаллом */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: w * 0.15, top: -h * 0.05, width: w * 0.7, height: w * 0.7, opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] }) }] }}>
        <Svg width={w * 0.7} height={w * 0.7}>
          <Defs><RadialGradient id="trGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={tint} stopOpacity={0.55} /><Stop offset="0.5" stopColor={tint} stopOpacity={0.18} /><Stop offset="1" stopColor={tint} stopOpacity={0} />
          </RadialGradient></Defs>
          <Circle cx={w * 0.35} cy={w * 0.35} r={w * 0.35} fill="url(#trGlow)" />
        </Svg>
      </Animated.View>
      {/* кристалл: парит и «поворачивается» */}
      <Animated.View style={{ position: 'absolute', left: gx, top: gy, transform: [
        { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
        { scaleX: turn.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) },
      ] }}>
        <Gem w={gw} tint={tint} />
        {/* блик по граням */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: gw, height: gw * 1.05, overflow: 'hidden' }}>
          <Animated.View style={{ position: 'absolute', top: -gw * 0.2, width: gw * 0.25, height: gw * 1.5, backgroundColor: 'rgba(255,255,255,0.12)', transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-gw * 0.4, gw * 1.2] }) }, { rotate: '20deg' }] }} />
        </Animated.View>
      </Animated.View>
      {/* ключ на ленте справа */}
      <Animated.View style={{ position: 'absolute', left: w * 0.76, top: 0, transformOrigin: 'center top', transform: [{ rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) }] }}>
        <GoldKey w={w * 0.12} />
      </Animated.View>
      {/* искры */}
      <Twinkle x={w * 0.22} y={h * 0.2} s={16} d={0} live={live} />
      <Twinkle x={w * 0.7} y={h * 0.62} s={12} d={400} live={live} />
      <Twinkle x={w * 0.3} y={h * 0.78} s={10} d={800} live={live} />
      <Twinkle x={w * 0.62} y={h * 0.08} s={11} d={1200} live={live} />
    </Animated.View>
  );
}
