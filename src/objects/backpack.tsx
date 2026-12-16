/**
 * Рюкзак карты 0. Холщовый рюкзак с кожаной отделкой и латунными пряжками.
 * Появление: карта, хлеб, фляга и свитер падают внутрь по очереди, рюкзак слегка проседает.
 * Покой: пустой карман спереди дышит тёплым пунктиром — «твоё место».
 * Ответ: в карман вкладывается бумажная бирка с твоей вещью, рюкзак радостно качается.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { hapticsOn } from '../state/store';
import { C } from '../theme';
import { Txt } from '../ui/text';
import { short } from '../content/text';

const native = Platform.OS !== 'web';
const W = 260, H = 236;

const Map = () => (
  <Svg width={34} height={96}>
    <Rect x={6} y={4} width={22} height={88} rx={11} fill="#e8d6b4" />
    <Rect x={6} y={4} width={22} height={88} rx={11} fill="none" stroke="#b89b6c" strokeWidth={1} />
    <Ellipse cx={17} cy={8} rx={11} ry={4} fill="#d9c39a" stroke="#b89b6c" strokeWidth={1} />
    <Line x1={10} y1={30} x2={24} y2={30} stroke="#a38558" strokeWidth={1} strokeDasharray="3 3" />
    <Line x1={10} y1={46} x2={24} y2={46} stroke="#a38558" strokeWidth={1} strokeDasharray="3 3" />
    <Circle cx={17} cy={62} r={5} fill="#b5432f" />
    <Path d="M11 70 L9 80 M23 70 L25 80" stroke="#b5432f" strokeWidth={2} strokeLinecap="round" />
  </Svg>
);
const Bread = () => (
  <Svg width={50} height={70}>
    <Defs><LinearGradient id="bp-bread" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#e9a96a" /><Stop offset="1" stopColor="#a8622f" /></LinearGradient></Defs>
    <Path d="M6 66 V24 C6 8 44 8 44 24 V66Z" fill="url(#bp-bread)" />
    <G stroke="#7c4421" strokeWidth={2} strokeLinecap="round" opacity={0.7}><Line x1={14} y1={22} x2={22} y2={14} /><Line x1={22} y1={26} x2={32} y2={16} /><Line x1={30} y1={30} x2={40} y2={20} /></G>
  </Svg>
);
const Flask = () => (
  <Svg width={30} height={96}>
    <Defs><LinearGradient id="bp-flask" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#2a8f96" /><Stop offset="0.45" stopColor="#5ec4c8" /><Stop offset="1" stopColor="#1d6f75" /></LinearGradient></Defs>
    <Rect x={10} y={2} width={10} height={10} rx={2} fill="#8a6436" />
    <Path d="M11 12 H19 V22 C27 26 28 30 28 38 V92 H2 V38 C2 30 3 26 11 22Z" fill="url(#bp-flask)" />
    <Rect x={2} y={52} width={26} height={12} fill="#6b4426" />
    <Rect x={11} y={55} width={8} height={6} rx={1} fill="#c9a36b" />
  </Svg>
);
const Sweater = () => (
  <Svg width={50} height={64}>
    <Path d="M4 64 V18 C4 10 10 6 18 6 H32 C40 6 46 10 46 18 V64Z" fill="#c9573a" />
    <Path d="M18 6 C20 14 30 14 32 6" fill="none" stroke="#9e3f28" strokeWidth={3} />
    <G stroke="#e88a68" strokeWidth={2} opacity={0.8}><Path d="M8 30 L14 36 L20 30 L26 36 L32 30 L38 36 L44 30" fill="none" /><Path d="M8 44 L14 50 L20 44 L26 50 L32 44 L38 50 L44 44" fill="none" /></G>
  </Svg>
);

/** Вещь падает в рюкзак */
function Drop({ x, y, delay, children, onLand }: { x: number; y: number; delay: number; children: React.ReactNode; onLand?: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.back(1.6)), useNativeDriver: native }).start(() => onLand?.());
  }, []);
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-110, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** Вещь внутри покачивается: каждая в своей фазе */
function Bob({ d, live, children }: { d: number; live: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!live) return;
    const e = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([
      Animated.delay(d),
      Animated.timing(v, { toValue: 1, duration: 900, easing: e, useNativeDriver: native }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: e, useNativeDriver: native }),
      Animated.delay(1400),
    ]));
    l.start(); return () => l.stop();
  }, [live]);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', d % 2 ? '-3deg' : '3deg'] }) }] }}>{children}</Animated.View>;
}

/** Искорка поднимается из рюкзака и гаснет */
function Mote({ x, d, live }: { x: number; d: number; live: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!live) return;
    const l = Animated.loop(Animated.sequence([
      Animated.delay(d),
      Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native }),
      Animated.delay(900),
    ]));
    l.start(); return () => l.stop();
  }, [live]);
  return <Animated.View pointerEvents="none" style={{
    position: 'absolute', left: x, top: 56, width: 5, height: 5, borderRadius: 3, backgroundColor: '#ffd98a', boxShadow: '0px 0px 8px #ffb238',
    opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 0.6, 0] }),
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }, { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 6, -3] }) }],
  }} />;
}

export function LiveBackpack({ item, still }: { item?: string; still?: boolean }) {
  const [reduce, setReduce] = useState(false);
  const sag = useRef(new Animated.Value(0)).current;     // просадка при падении вещи
  const wig = useRef(new Animated.Value(0)).current;     // радостное покачивание
  const pulse = useRef(new Animated.Value(0)).current;   // пустой карман дышит
  const tag = useRef(new Animated.Value(item ? 1 : 0)).current;
  const idle = useRef(new Animated.Value(0)).current;     // рюкзак дышит и покачивается
  const had = useRef(!!item);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => {
    if (reduce || still) return;
    const l = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ]));
    l.start(); return () => l.stop();
  }, [reduce, still]);
  useEffect(() => {
    if (reduce) return;
    const e = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([
      Animated.timing(idle, { toValue: 1, duration: 1800, easing: e, useNativeDriver: native }),
      Animated.timing(idle, { toValue: -1, duration: 3600, easing: e, useNativeDriver: native }),
      Animated.timing(idle, { toValue: 0, duration: 1800, easing: e, useNativeDriver: native }),
    ]));
    l.start(); return () => l.stop();
  }, [reduce]);
  useEffect(() => {
    const has = !!item;
    if (has === had.current) return;
    had.current = has;
    Animated.spring(tag, { toValue: has ? 1 : 0, friction: 5, tension: 120, useNativeDriver: native }).start();
    if (has) {
      if (native && hapticsOn()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (!reduce) {
        wig.setValue(0);
        Animated.sequence([
          Animated.timing(wig, { toValue: 1, duration: 90, useNativeDriver: native }),
          Animated.timing(wig, { toValue: -1, duration: 140, useNativeDriver: native }),
          Animated.timing(wig, { toValue: 0.5, duration: 120, useNativeDriver: native }),
          Animated.timing(wig, { toValue: 0, duration: 120, useNativeDriver: native }),
        ]).start();
      }
    }
  }, [item]);
  const land = () => {
    if (reduce) return;
    sag.setValue(0);
    Animated.sequence([
      Animated.timing(sag, { toValue: 1, duration: 80, useNativeDriver: native }),
      Animated.spring(sag, { toValue: 0, friction: 4, tension: 160, useNativeDriver: native }),
    ]).start();
  };
  const fall = !still && !reduce;
  const live = !reduce;
  const thing = (x: number, y: number, d: number, el: React.ReactNode) => {
    const b = <Bob d={d * 2 + 600} live={live}>{el}</Bob>;
    return fall ? <Drop x={x} y={y} delay={d} onLand={land}>{b}</Drop> : <View style={{ position: 'absolute', left: x, top: y }}>{b}</View>;
  };

  return (
    <Animated.View style={{ width: W, height: H, transformOrigin: 'center bottom', transform: [
      { scaleY: sag.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) },
      { rotate: Animated.add(wig, Animated.multiply(idle, 0.3)).interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) },
      { translateY: idle.interpolate({ inputRange: [-1, 0, 1], outputRange: [-2, 0, -2] }) },
    ] }}>
      {/* задняя стенка, лямки, ручка */}
      <Svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="bp-back" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#4a5a34" /><Stop offset="1" stopColor="#2f3a20" /></LinearGradient>
        </Defs>
        <Ellipse cx={W / 2} cy={H - 4} rx={96} ry={7} fill="#000" opacity={0.35} />
        <Path d="M92 50 C92 14 168 14 168 50" fill="none" stroke="#6b4426" strokeWidth={9} strokeLinecap="round" />
        <Path d="M92 50 C92 14 168 14 168 50" fill="none" stroke="#8a5a34" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        <Path d="M40 70 C40 54 52 46 68 46 H192 C208 46 220 54 220 70 V140 H40Z" fill="url(#bp-back)" />
        <Path d="M52 62 H208" stroke="#1e2614" strokeWidth={10} strokeLinecap="round" />
      </Svg>
      {/* вещи: падают внутрь */}
      {thing(50, 42, 150, <Map />)}
      {thing(86, 70, 300, <Bread />)}
      {thing(136, 44, 450, <Flask />)}
      {thing(166, 76, 600, <Sweater />)}
      {/* искорки над рюкзаком */}
      {[70, 118, 150, 196].map((x, i) => <Mote key={x} x={x} d={i * 700} live={live} />)}
      {/* передняя стенка с карманом */}
      <Svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="bp-front" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#5c6e3e" /><Stop offset="1" stopColor="#38452a" /></LinearGradient>
          <LinearGradient id="bp-brass" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#e3c58e" /><Stop offset="1" stopColor="#8a6436" /></LinearGradient>
        </Defs>
        <Path d="M34 132 C34 126 38 122 44 122 H216 C222 122 226 126 226 132 V214 C226 224 220 230 210 230 H50 C40 230 34 224 34 214Z" fill="url(#bp-front)" />
        <Path d="M40 128 H220" stroke="#6b4426" strokeWidth={7} strokeLinecap="round" />
        <Path d="M44 140 V214 C44 220 48 222 52 222 H208 C212 222 216 220 216 214 V140" fill="none" stroke="#c7b48a" strokeWidth={1} strokeDasharray="4 4" opacity={0.45} />
        {/* ремни с пряжками */}
        {[74, 186].map((x) => (
          <G key={x}>
            <Rect x={x - 7} y={122} width={14} height={36} rx={3} fill="#6b4426" />
            <Rect x={x - 9} y={140} width={18} height={14} rx={3} fill="none" stroke="url(#bp-brass)" strokeWidth={3} />
            <Line x1={x} y1={142} x2={x} y2={152} stroke="#e3c58e" strokeWidth={2} />
          </G>
        ))}
        {/* карман */}
        <Rect x={84} y={160} width={92} height={56} rx={12} fill="#2f3a20" opacity={0.55} />
      </Svg>
      {/* пустой карман дышит */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: 84, top: 160, width: 92, height: 56, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: C.peach,
        alignItems: 'center', justifyContent: 'center',
        opacity: Animated.multiply(tag.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] })),
        boxShadow: '0px 0px 14px rgba(244,180,138,0.45)',
      }}>
        <Txt style={{ fontFamily: 'Manrope-ExtraBold', fontSize: 8, lineHeight: 11, letterSpacing: 1.4, color: C.peach }}>ТВОЁ МЕСТО</Txt>
      </Animated.View>
      {/* бирка с вещью игрока */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: 78, top: 150, width: 104, height: 54, alignItems: 'center', justifyContent: 'center',
        opacity: tag, transform: [{ translateY: tag.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }, { rotate: '-4deg' }, { scale: tag.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
      }}>
        <Svg width={104} height={54} style={{ position: 'absolute' }}>
          <Path d="M14 4 H98 C101 4 102 5 102 8 V46 C102 49 101 50 98 50 H14 L2 27Z" fill="#f1e2c4" />
          <Circle cx={16} cy={27} r={4} fill="#2f3a20" />
          <Path d="M16 27 C4 18 -2 34 6 40" fill="none" stroke="#c9a36b" strokeWidth={1.5} />
        </Svg>
        <Txt numberOfLines={2} style={{ marginLeft: 16, paddingHorizontal: 6, fontFamily: 'Neucha', fontSize: 15, lineHeight: 16, color: '#2b3a6b', textAlign: 'center' }}>{item ? short(item, 22) : ''}</Txt>
      </Animated.View>
    </Animated.View>
  );
}
