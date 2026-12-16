/**
 * Шаг «без слов»: зажми и держи.
 * Пока держишь (~1,1 с) предмет растёт и мелко дрожит, сзади разгорается свечение в цвете дома,
 * телефон тикает. В покое вокруг предмета дышит свечение — знак, что его надо нажать (подсказки текстом нет). Дожал — удар вибрации, вспышка, золотые искры,
 * картинка «до» перетекает в «после». Отпустил раньше — всё плавно откатывается.
 * «Уменьшить движение» в системе: без тряски и искр. Экранный диктор: действие activate срабатывает сразу.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { hapticsOn } from '../state/store';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const native = Platform.OS !== 'web';
const HOLD = 1100;
const SPARKS = 12;
const buzz = (kind: 'tick' | 'fire') => {
  if (Platform.OS === 'web') return;
  if (!hapticsOn()) return;
  (kind === 'tick' ? Haptics.selectionAsync() : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)).catch(() => {});
};

/** Разлёт золотых искр из центра предмета */
function Sparks({ seed, size }: { seed: number; size: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const dirs = useMemo(() => Array.from({ length: SPARKS }, (_, i) => {
    const a = (i / SPARKS) * Math.PI * 2 + Math.random() * 0.5;
    return { x: Math.cos(a), y: Math.sin(a), d: size * (0.32 + Math.random() * 0.22), s: 4 + Math.random() * 4 };
  }), [seed, size]);
  useEffect(() => { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start(); }, [seed, v]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: size / 2, top: size / 2 }}>
      {dirs.map((p, i) => (
        <Animated.View key={i} style={{
          position: 'absolute', width: p.s, height: p.s, borderRadius: p.s, backgroundColor: '#ffd98a', boxShadow: '0px 0px 8px #ffb238',
          opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
          transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.x * p.d] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.y * p.d] }) }],
        }} />
      ))}
    </View>
  );
}

export function HoldStage({ color, label, done, onFire, before, after, size = 300 }: {
  /** цвет свечения и вспышки — акцент дома */
  color: string;
  /** что сделать: «Высеки надпись» */
  label: string;
  done: boolean;
  onFire: () => void;
  /** предмет до и после касания */
  before: React.ReactNode;
  after: React.ReactNode;
  size?: number;
}) {
  const p = useRef(new Animated.Value(0)).current;      // удержание 0..1
  const jit = useRef(new Animated.Value(0)).current;    // дрожь -1..1
  const flash = useRef(new Animated.Value(0)).current;  // вспышка
  const pop = useRef(new Animated.Value(done ? 1 : 0)).current; // «до» → «после»
  const nudge = useRef(new Animated.Value(0)).current;  // короткий тап: предмет подпрыгивает
  const idle = useRef(new Animated.Value(0)).current;   // свечение-приглашение: «нажми на меня»
  const pv = useRef(0);
  const run = useRef<Animated.CompositeAnimation | null>(null);
  const shake = useRef<Animated.CompositeAnimation | null>(null);
  const ticks = useRef<ReturnType<typeof setInterval> | null>(null);
  const t0 = useRef(0);
  const fired = useRef(done);
  const [reduce, setReduce] = useState(false);
  const [spark, setSpark] = useState(0);
  /* после анимации «после» рисуется обычным видом, без слоёв прозрачности и трансформаций:
     иначе Safari обводит текст на предмете прямоугольниками */
  const [settled, setSettled] = useState(done);

  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => { const id = p.addListener(({ value }) => { pv.current = value; }); return () => { p.removeListener(id); }; }, [p]);
  useEffect(() => () => { if (ticks.current) clearInterval(ticks.current); shake.current?.stop(); run.current?.stop(); }, []);
  useEffect(() => {
    if (done || reduce) { idle.setValue(reduce && !done ? 0.6 : 0); return; }
    const ease = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([
      Animated.timing(idle, { toValue: 1, duration: 1300, easing: ease, useNativeDriver: native }),
      Animated.timing(idle, { toValue: 0, duration: 1300, easing: ease, useNativeDriver: native }),
    ]));
    l.start(); return () => l.stop();
  }, [done, reduce]);

  const stopFx = () => {
    if (ticks.current) { clearInterval(ticks.current); ticks.current = null; }
    shake.current?.stop(); shake.current = null; jit.setValue(0);
  };
  const fire = () => {
    if (fired.current) return;
    fired.current = true;
    stopFx(); buzz('fire');
    if (!reduce) setSpark((k) => k + 1);
    onFire();
    Animated.parallel([
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 110, useNativeDriver: native }),
        Animated.timing(flash, { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      ]),
      Animated.spring(p, { toValue: 0, friction: 4, tension: 140, useNativeDriver: native }),
      Animated.timing(pop, { toValue: 1, duration: 320, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
    ]).start(() => setSettled(true));
  };
  const down = () => {
    if (fired.current) return;
    t0.current = Date.now();
    if (!reduce) {
      shake.current = Animated.loop(Animated.sequence([
        Animated.timing(jit, { toValue: 1, duration: 30, useNativeDriver: native }),
        Animated.timing(jit, { toValue: -1, duration: 60, useNativeDriver: native }),
        Animated.timing(jit, { toValue: 0, duration: 30, useNativeDriver: native }),
      ]));
      shake.current.start();
    }
    buzz('tick');
    ticks.current = setInterval(() => buzz('tick'), 170);
    run.current = Animated.timing(p, { toValue: 1, duration: HOLD * (1 - pv.current), easing: Easing.linear, useNativeDriver: native });
    run.current.start(({ finished }) => { if (finished) fire(); });
  };
  const up = () => {
    if (fired.current) return;
    run.current?.stop(); stopFx();
    if (Date.now() - t0.current < 200) {
      nudge.setValue(0);
      Animated.sequence([
        Animated.timing(nudge, { toValue: 1, duration: 120, useNativeDriver: native }),
        Animated.spring(nudge, { toValue: 0, friction: 3, tension: 160, useNativeDriver: native }),
      ]).start();
    }
    Animated.spring(p, { toValue: 0, friction: 7, tension: 90, useNativeDriver: native }).start();
  };

  const amp = Animated.multiply(jit, p);
  const glow = size * 0.78;
  return (
    <View style={{ alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint="зажми и держи"
        accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'activate') fire(); }}
        onPressIn={down} onPressOut={up} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {/* свечение-приглашение: дышит, пока предмет не нажат */}
        {done ? null : <Animated.View pointerEvents="none" style={{
          position: 'absolute', width: size * 1.25, height: size * 1.25,
          opacity: Animated.multiply(idle.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }), p.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })),
          transform: [{ scale: idle.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.04] }) }],
        }}>
          <Svg width={size * 1.25} height={size * 1.25}>
            <Defs><RadialGradient id="holdIdle" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#ffe0b0" stopOpacity={0.95} />
              <Stop offset="0.5" stopColor="#ffc078" stopOpacity={0.5} />
              <Stop offset="1" stopColor="#ffb060" stopOpacity={0} />
            </RadialGradient></Defs>
            <Circle cx={size * 0.625} cy={size * 0.625} r={size * 0.625} fill="url(#holdIdle)" />
          </Svg>
        </Animated.View>}
        {/* свечение растёт вместе с удержанием */}
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', width: glow, height: glow, borderRadius: glow, backgroundColor: color,
          boxShadow: `0px 0px 70px 40px ${color}`, opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }),
          transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
        }} />
        {settled ? <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>{after}</View> : <Animated.View style={{
          width: size, height: size, alignItems: 'center', justifyContent: 'center',
          transform: [
            { translateX: Animated.multiply(amp, 4) },
            { rotate: amp.interpolate({ inputRange: [-1, 1], outputRange: ['-1.5deg', '1.5deg'] }) },
            { scale: Animated.add(p.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }), nudge.interpolate({ inputRange: [0, 1], outputRange: [0, 0.05] })) },
          ],
        }}>
          <Animated.View style={{ position: 'absolute', opacity: pop.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>{before}</Animated.View>
          <Animated.View style={{ opacity: pop }}>{after}</Animated.View>
        </Animated.View>}
        {/* вспышка в момент срабатывания */}
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: '#fff2d6',
          boxShadow: `0px 0px 60px 30px ${color}`, opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }),
          transform: [{ scale: flash.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.05] }) }],
        }} />
        {spark ? <Sparks key={spark} seed={spark} size={size} /> : null}
      </Pressable>
    </View>
  );
}
