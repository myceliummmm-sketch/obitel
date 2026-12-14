/**
 * Колода на экране «Начать путь».
 * Появление: обложка поднимается снизу, две рубашки за ней раскрываются веером.
 * Покой: колода мягко парит, сзади дышит тёплое свечение, по обложке время от времени пробегает блик.
 * «Уменьшить движение» — только появление.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { C } from '../theme';
import { ART } from '../assets';
import { Txt } from '../ui/text';
import { CardBack, Fade } from './svg';

const native = Platform.OS !== 'web';

export function HeroDeck({ w = 230, onShown }: { w?: number; onShown?: () => void }) {
  const h = w * 1.5;
  const rise = useRef(new Animated.Value(0)).current;
  const fan = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const [reduce, setReduce] = useState(false);

  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => {
    Animated.sequence([
      Animated.timing(rise, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.4)), useNativeDriver: native }),
      Animated.timing(fan, { toValue: 1, duration: 450, easing: Easing.out(Easing.back(2)), useNativeDriver: native }),
    ]).start();
    const t = setTimeout(() => onShown?.(), 750);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    const loops = [
      Animated.loop(Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2600, easing: ease, useNativeDriver: native }),
        Animated.timing(float, { toValue: 0, duration: 2600, easing: ease, useNativeDriver: native }),
      ])),
      Animated.loop(Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2000, easing: ease, useNativeDriver: native }),
        Animated.timing(glow, { toValue: 0, duration: 2000, easing: ease, useNativeDriver: native }),
      ])),
      Animated.loop(Animated.sequence([
        Animated.delay(1600),
        Animated.timing(shine, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(shine, { toValue: 0, duration: 0, useNativeDriver: native }),
        Animated.delay(2600),
      ])),
    ];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [reduce]);

  const back = (deg: number, dx: number) => (
    <Animated.View style={{ position: 'absolute', left: 14, top: 14, transform: [
      { translateX: fan.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
      { rotate: fan.interpolate({ inputRange: [0, 1], outputRange: ['0deg', deg + 'deg'] }) },
    ] }}><CardBack w={w} h={h} /></Animated.View>
  );

  return (
    <Animated.View style={{
      width: w + 28, height: h + 28,
      opacity: rise.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
      transform: [
        { translateY: Animated.add(rise.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }), float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] })) },
        { scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
      ],
    }}>
      {/* тёплое свечение за колодой */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: w * 0.1, top: h * 0.15, width: w * 0.8 + 28, height: h * 0.7, borderRadius: w,
        backgroundColor: '#f4b48a', boxShadow: '0px 0px 80px 40px rgba(244,180,138,0.5)',
        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.22] }),
        transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.05] }) }],
      }} />
      {back(-8, -14)}
      {back(6, 12)}
      <View style={{ position: 'absolute', left: 14, top: 14, width: w, height: h, borderRadius: 18, overflow: 'hidden', backgroundColor: C.nightDeep, boxShadow: '0px 18px 40px rgba(0,0,0,0.55)' }}>
        {ART.cover ? <Image source={ART.cover} style={{ width: w, height: h }} resizeMode="cover" /> : null}
        <Fade w={w} h={h * 0.4} color="#070203" from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
        {/* пробегающий блик */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -h * 0.2, left: 0, width: w * 0.45, height: h * 1.4, transform: [
          { translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.6, w * 1.2] }) }, { rotate: '18deg' },
        ] }}>
          <Svg width={w * 0.45} height={h * 1.4}>
            <Defs><LinearGradient id="deckShine" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#fff6e6" stopOpacity={0} /><Stop offset="0.5" stopColor="#fff6e6" stopOpacity={0.22} /><Stop offset="1" stopColor="#fff6e6" stopOpacity={0} />
            </LinearGradient></Defs>
            <Rect width={w * 0.45} height={h * 1.4} fill="url(#deckShine)" />
          </Svg>
        </Animated.View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 7, right: 7, top: 7, bottom: 7, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(201,168,106,0.6)' }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 16, alignItems: 'center', gap: 2 }}>
          <Txt style={{ fontFamily: 'Cormorant-SemiBold', fontSize: w * 0.15, lineHeight: w * 0.17 }}>Обитель</Txt>
          <Txt style={{ fontFamily: 'Manrope-ExtraBold', fontSize: 9, lineHeight: 12, letterSpacing: 1.8, color: C.peach }}>42 КАРТЫ · 7 ФРАКЦИЙ</Txt>
        </View>
      </View>
    </Animated.View>
  );
}
