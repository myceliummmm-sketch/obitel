/**
 * Живой знак Обители (по assets/brand/obitel-logo-animated.svg):
 * нить звезды прорисовывается одной линией, семь домов по очереди выскакивают и пускают кольцо-волну,
 * затем проявляется слово «ОБИТЕЛЬ». На react-native-svg + Animated — работает и в вебе, и на телефоне.
 * loop — повторять (гаснет и рисуется заново каждые 6 с). «Уменьшить движение» — сразу готовый знак.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Txt } from '../ui/text';

const native = Platform.OS !== 'web';
const APath = Animated.createAnimatedComponent(Path);
/* точки знака в поле 120×120 и порядок обхода нити */
const PTS: [number, number][] = [[60, 22], [89.7, 36.3], [97, 68.5], [76.5, 94.2], [43.5, 94.2], [23, 68.5], [30.3, 36.3]];
const COL = ['#e2cdb0', '#8fa9cf', '#a98bd6', '#c9d1d9', '#2f8a86', '#ff9a3c', '#3fe3e8'];
const ORDER = [0, 3, 5, 1, 4, 6, 2, 0];
const D = 'M' + ORDER.map((i) => PTS[i].join(' ')).join(' L') + 'Z';
const LEN = ORDER.slice(1).reduce((s, i, k) => { const a = PTS[ORDER[k]], b = PTS[i]; return s + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);

export function LiveMark({ size = 160, word = true, loop = false, onDone }: { size?: number; word?: boolean; loop?: boolean; onDone?: () => void }) {
  const k = size / 120;
  const draw = useRef(new Animated.Value(0)).current;
  const pops = useRef(PTS.map(() => new Animated.Value(0))).current;
  const rings = useRef(PTS.map(() => new Animated.Value(0))).current;
  const wm = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [reduce, setReduce] = useState<boolean | null>(null);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => setReduce(false)); }, []);

  useEffect(() => {
    if (reduce === null) return;
    if (reduce) { draw.setValue(1); pops.forEach((p) => p.setValue(1)); wm.setValue(1); onDone?.(); return; }
    let alive = true;
    const run = () => {
      draw.setValue(0); wm.setValue(0); fade.setValue(1);
      pops.forEach((p) => p.setValue(0)); rings.forEach((r) => r.setValue(0));
      const seq = Animated.parallel([
        Animated.timing(draw, { toValue: 1, duration: 2200, easing: Easing.bezier(0.3, 0.6, 0.3, 1), useNativeDriver: false }),
        ...pops.map((p, i) => Animated.sequence([
          Animated.delay(300 + i * 220),
          Animated.timing(p, { toValue: 1, duration: 450, easing: Easing.out(Easing.back(2.2)), useNativeDriver: native }),
        ])),
        ...rings.map((r, i) => Animated.sequence([
          Animated.delay(750 + i * 220),
          Animated.timing(r, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        ])),
        Animated.sequence([Animated.delay(2200), Animated.timing(wm, { toValue: 1, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: native })]),
      ]);
      seq.start(({ finished }) => {
        if (!finished || !alive) return;
        onDone?.();
        if (!loop) return;
        Animated.sequence([
          Animated.delay(2200),
          Animated.timing(fade, { toValue: 0, duration: 700, useNativeDriver: native }),
        ]).start(({ finished: f }) => { if (f && alive) run(); });
      });
    };
    run();
    return () => { alive = false; draw.stopAnimation(); fade.stopAnimation(); };
  }, [reduce, loop]);

  const off = useMemo(() => draw.interpolate({ inputRange: [0, 1], outputRange: [LEN, 0] }), [draw]);
  const nr = 7 * k;
  return (
    <Animated.View style={{ alignItems: 'center', opacity: fade }} accessibilityRole="image" accessibilityLabel="Обитель">
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox="0 0 120 120">
          <APath d={D} fill="none" stroke="#f4ece6" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={[LEN, LEN]} strokeDashoffset={off} />
        </Svg>
        {PTS.map(([x, y], i) => (
          <React.Fragment key={i}>
            {/* кольцо-волна */}
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', left: x * k - nr, top: y * k - nr, width: nr * 2, height: nr * 2, borderRadius: nr,
              borderWidth: 1.5 * k, borderColor: COL[i],
              opacity: rings[i].interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 0.6, 0] }),
              transform: [{ scale: rings[i].interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }],
            }} />
            {/* дом */}
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', left: x * k - nr - 1.25 * k, top: y * k - nr - 1.25 * k, width: (nr + 1.25 * k) * 2, height: (nr + 1.25 * k) * 2,
              borderRadius: nr * 2, backgroundColor: COL[i], borderWidth: 2.5 * k, borderColor: '#1f1733',
              transform: [{ scale: pops[i] }],
            }} />
          </React.Fragment>
        ))}
      </View>
      {word ? (
        <Animated.View style={{ marginTop: -size * 0.04, opacity: wm, transform: [{ translateY: wm.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }}>
          <Txt style={{ fontFamily: 'Manrope-ExtraBold', fontSize: size * 0.13, lineHeight: size * 0.17, letterSpacing: size * 0.06, color: '#f4ece6', paddingLeft: size * 0.06 }}>ОБИТЕЛЬ</Txt>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}
