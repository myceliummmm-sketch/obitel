/**
 * Базовые элементы «Ночного сада v2».
 * Одинаковые на iOS, Android и Web: рисуем сами, системные виджеты не используем.
 * Фон — свечение дома с бумажным зерном. Главная кнопка — коралловое стекло, одна на экран.
 * Чипы и вторые кнопки — нейтральное стекло. Слова игрока — только почерком Neucha.
 */
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, RadialGradient, Rect, Stop } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COMPACT, F, HOUSE_THEME, NEUTRAL, TINY, R, S, T, glassHighlight, glassLift, type HouseId, type Theme } from '../theme';
import { NOISE, HERO } from '../assets';
import { HOUSES } from '../content/houses';
import { plural, tx } from '../content/text';
import { get, go, type Tab, hapticsOn, insightsReady, historyOpen, motionOn, useStore } from '../state/store';
import { RULES, plat } from '../platform';
import { ArrowBack, Check, Chevron, ChevronRight, Crystal, Key, Lock, Tap } from './icons';
import { Txt } from './text';

export { Txt };

/* ---------- тема экрана ---------- */
const Ctx = createContext<{ t: Theme; house: HouseId | null }>({ t: NEUTRAL, house: null });
export const useTheme = () => useContext(Ctx);
export function HouseScope({ house, children }: { house: HouseId; children: React.ReactNode }) {
  return <Ctx.Provider value={{ t: HOUSE_THEME[house], house }}>{children}</Ctx.Provider>;
}

/** Текст с родом игрока и акцентным словом <em>…</em> (курсив, peach) */
export function Rich({ s, style, accent }: { s: string; style?: StyleProp<TextStyle>; accent?: StyleProp<TextStyle> }) {
  const gd = get().p.g;
  const parts = tx(s, gd).split(/(<em>.*?<\/em>)/g).filter(Boolean);
  return (
    <Text style={[{ color: C.cream }, style]}>
      {parts.map((p, i) => p.startsWith('<em>')
        ? <Text key={i} style={[{ fontFamily: F.serifItalic, color: C.peach }, accent]}>{p.slice(4, -5)}</Text>
        : <Text key={i}>{p}</Text>)}
    </Text>
  );
}
export const g = (s: string) => tx(s, get().p.g);

export const Kicker = ({ children, color, style, center }: { children: React.ReactNode; color?: string; style?: StyleProp<TextStyle>; center?: boolean }) => (
  <Txt style={[T.kicker, { color: color || C.peach, textTransform: 'uppercase' }, center && { textAlign: 'center' }, style]}>{children}</Txt>
);
/** Плашка шага: «1 из 2 · желание» */
export const Pill = ({ children, house }: { children: React.ReactNode; house?: boolean }) => {
  const { t } = useTheme();
  return (
    <View style={[st.pill, house && { backgroundColor: t.accent }]}>
      <Txt style={[T.kicker, { fontSize: 11, lineHeight: 14, color: house ? t.onAccent : C.night, textTransform: 'uppercase' }]}>{children}</Txt>
    </View>
  );
};

/* ---------- фон: свечение дома + бумажное зерно ---------- */
function Glow({ t, glow }: { t: Theme; glow?: string }) {
  const [d, setD] = useState({ w: 390, h: 844 });
  const cx = d.w / 2, cy = d.h * 0.3, rx = d.w * 0.85, ry = d.h * 0.55;
  const gid = 'glow' + (glow || t.glow).replace('#', '') + Math.round(d.w) + 'x' + Math.round(d.h);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setD({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Svg width={d.w} height={d.h}>
        <Defs>
          <RadialGradient id={gid} cx={cx} cy={cy} r={rx} gradientUnits="userSpaceOnUse"
            gradientTransform={`translate(${cx} ${cy}) scale(1 ${(ry / rx).toFixed(4)}) translate(${-cx} ${-cy})`}>
            <Stop offset="0" stopColor={glow || t.glow} />
            <Stop offset="0.38" stopColor={t.glowMid} />
            <Stop offset="0.7" stopColor={t.bg} />
            <Stop offset="1" stopColor={t.edge} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={d.w} height={d.h} fill={`url(#${gid})`} />
      </Svg>
      <Image source={NOISE} resizeMode="repeat" style={[StyleSheet.absoluteFill, { opacity: 0.07, width: '100%', height: '100%' }]} />
    </View>
  );
}
/** Живой фон дома: три мягких пятна в цветах дома медленно плывут и дышат — фон переливается.
 *  Слой лежит под содержимым экрана, текст не анимируется. «Уменьшить движение» — пятна стоят. */
function Aurora({ t }: { t: Theme }) {
  const [d, setD] = useState({ w: 390, h: 844 });
  const [still, setStill] = useState(false);
  const v = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {}); }, []);
  useEffect(() => {
    if (still) return;
    const nat = Platform.OS !== 'web', ease = Easing.inOut(Easing.sin);
    const ls = v.map((x, i) => Animated.loop(Animated.sequence([
      Animated.timing(x, { toValue: 1, duration: [7000, 9000, 11000][i], easing: ease, useNativeDriver: nat }),
      Animated.timing(x, { toValue: 0, duration: [7000, 9000, 11000][i], easing: ease, useNativeDriver: nat }),
    ])));
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, [still]);
  const R0 = Math.max(d.w, d.h) * 0.55;
  const blobs = [
    { c: t.accent, o: [0.14, 0.34], x: [-0.25, 0.15], y: [-0.05, 0.12], s: [0.9, 1.15], cx: 0.15, cy: 0.18 },
    { c: t.glow, o: [0.5, 1], x: [0.2, -0.15], y: [0.05, -0.08], s: [1.1, 0.9], cx: 0.85, cy: 0.42 },
    { c: t.soft, o: [0.08, 0.24], x: [0.1, -0.2], y: [0.1, -0.1], s: [0.85, 1.1], cx: 0.35, cy: 0.85 },
  ];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setD({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {blobs.map((b, i) => {
        const id = 'aur' + i + b.c.replace(/[^a-z0-9]/gi, '');
        return (
          <Animated.View key={i} style={{
            position: 'absolute', left: d.w * b.cx - R0, top: d.h * b.cy - R0, width: R0 * 2, height: R0 * 2,
            opacity: v[i].interpolate({ inputRange: [0, 1], outputRange: b.o }),
            transform: [
              { translateX: v[i].interpolate({ inputRange: [0, 1], outputRange: [d.w * b.x[0], d.w * b.x[1]] }) },
              { translateY: v[i].interpolate({ inputRange: [0, 1], outputRange: [d.h * b.y[0], d.h * b.y[1]] }) },
              { scale: v[i].interpolate({ inputRange: [0, 1], outputRange: b.s }) },
            ],
          }}>
            <Svg width={R0 * 2} height={R0 * 2}>
              <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={b.c} stopOpacity={1} /><Stop offset="0.45" stopColor={b.c} stopOpacity={0.45} /><Stop offset="1" stopColor={b.c} stopOpacity={0} />
              </RadialGradient></Defs>
              <Circle cx={R0} cy={R0} r={R0} fill={`url(#${id})`} />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}
/* ---------- тёмные экраны: мягкий перелив цветов семи домов («туман домов») ---------- */
const HOUSE_HUES = (['zen', 'ever', 'prisma', 'tech', 'virgilia', 'fenix', 'toxic'] as HouseId[]).map((h) => HOUSE_THEME[h].accent);
function useLoop(ms: number, mode: 'pingpong' | 'linear' = 'pingpong') {
  const v = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {}); }, []);
  useEffect(() => {
    if (still) return;
    const nat = Platform.OS !== 'web';
    const e = Easing.inOut(Easing.sin);
    const l = mode === 'linear'
      ? Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: nat }))
      : Animated.loop(Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: ms, easing: e, useNativeDriver: nat }),
        Animated.timing(v, { toValue: 0, duration: ms, easing: e, useNativeDriver: nat }),
      ]));
    l.start(); return () => l.stop();
  }, [still]);
  return v;
}
function Blob({ c, size, x, y, o }: { c: string; size: number; x: number; y: number; o: Animated.AnimatedInterpolation<number> | number }) {
  const id = 'pb' + c.replace('#', '') + Math.round(size);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o }}>
      <Svg width={size} height={size}>
        <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={c} stopOpacity={1} /><Stop offset="0.5" stopColor={c} stopOpacity={0.4} /><Stop offset="1" stopColor={c} stopOpacity={0} />
        </RadialGradient></Defs>
        <Rect x={0} y={0} width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}
/** 1 «Туман домов»: семь мягких пятен в цветах домов медленно кружат по экрану */
function PaletteMist({ w, h }: { w: number; h: number }) {
  const t = useLoop(20000, 'linear');
  const R = Math.max(w, h) * 0.75;
  return (
    /* overflow: пятна шире экрана — без обрезки браузер прокручивал весь экран вбок при фокусе на кнопке */
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {HOUSE_HUES.map((c, i) => {
        const a0 = (i / 7) * Math.PI * 2;
        const steps = 13;
        const inR = Array.from({ length: steps }, (_, k) => k / (steps - 1));
        const xs = inR.map((k) => w / 2 + Math.cos(a0 + k * Math.PI * 2) * w * 0.42);
        const ys = inR.map((k) => h * 0.42 + Math.sin(a0 + k * Math.PI * 2) * h * 0.3);
        return (
          <Animated.View key={c} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [
            { translateX: t.interpolate({ inputRange: inR, outputRange: xs }) },
            { translateY: t.interpolate({ inputRange: inR, outputRange: ys }) },
          ] }}>
            <Blob c={c} size={R} x={0} y={0} o={0.16} />
          </Animated.View>
        );
      })}
    </View>
  );
}
/** Живой фон тёмных экранов: «туман домов» */
function NeutralPalette() {
  const [d, setD] = useState({ w: 390, h: 844 });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setD({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <PaletteMist {...d} />
    </View>
  );
}
/** Тот же фон для вложенных полотен (кадр сторис, лицо карты) */
export const Backdrop = ({ house }: { house?: HouseId | null }) => <Glow t={house ? HOUSE_THEME[house] : NEUTRAL} />;

/* ---------- экран ---------- */
export function Screen({ house, glow, tabs, foot, children, scroll = true, center, wm, bg, bgFx, bgStill, scrollRef }: {
  /** доступ к прокрутке экрана: чтобы экран сам доехал до нужного места */
  scrollRef?: React.RefObject<React.ElementRef<typeof ScrollView> | null>;
  house?: HouseId | null; glow?: string; tabs?: Tab; foot?: React.ReactNode; children: React.ReactNode; scroll?: boolean; center?: boolean;
  /** картинка на весь экран (кадры комнат): сверху и снизу мягкое затемнение под текст */
  bg?: ImageSourcePropType;
  /** живые слои поверх картинки (свечение, искры) — без текста */
  bgFx?: React.ReactNode;
  bgStill?: boolean;
  /** водяной номер карты в правом верхнем углу */
  wm?: string;
}) {
  const t = house ? HOUSE_THEME[house] : NEUTRAL;
  const ins = useSafeAreaInsets();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 280, useNativeDriver: Platform.OS !== 'web' }).start(); }, [a]);
  const body = (
    <View style={[st.body, { paddingTop: Math.max(ins.top, 12) }, center && { justifyContent: 'center' }]}>{children}</View>
  );
  return (
    <Ctx.Provider value={{ t, house: house || null }}>
      <View style={{ flex: 1, backgroundColor: t.edge, overflow: 'hidden' }}>
        {bg ? <FullBg src={bg} fx={bgFx} still={bgStill} /> : <><Glow t={t} glow={glow} />{house ? <Aurora t={t} /> : <NeutralPalette />}</>}
        {wm ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}><Txt style={[st.wm, { top: Math.max(ins.top, 12) - 34 }]}>{wm}</Txt></View> : null}
        <Animated.View style={{ flex: 1, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          {scroll ? <ScrollView ref={scrollRef as never} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{body}</ScrollView> : body}
          {foot ? <View style={[st.foot, { paddingBottom: tabs ? S.s3 : S.s4 + ins.bottom }]}>{foot}</View> : null}
          {tabs ? <TabBar on={tabs} bottom={ins.bottom} /> : null}
        </Animated.View>
      </View>
    </Ctx.Provider>
  );
}
/** Картинка на весь экран: тень сверху (под шапку и подпись) и снизу (под реплики и кнопку) */
/** still — без наезда и целиком по ширине (кадр с надписью, которую нельзя обрезать) */
function FullBg({ src, fx, still }: { src: ImageSourcePropType; fx?: React.ReactNode; still?: boolean }) {
  /* медленный наезд камеры: картинка без текста, поэтому трансформация безопасна и в Safari */
  const z = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let off = false;
    AccessibilityInfo.isReduceMotionEnabled().then((r) => {
      if (r || off || still || !motionOn()) return;
      const nd = Platform.OS !== 'web', e = Easing.inOut(Easing.sin);
      Animated.loop(Animated.sequence([
        Animated.timing(z, { toValue: 1, duration: 16000, easing: e, useNativeDriver: nd }),
        Animated.timing(z, { toValue: 0, duration: 16000, easing: e, useNativeDriver: nd }),
      ])).start();
    }).catch(() => {});
    return () => { off = true; z.stopAnimation(); };
  }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: '#070605' }]}>
      {still ? <Image source={src} style={StyleSheet.absoluteFill} resizeMode="contain" /> : <Animated.Image source={src} style={[StyleSheet.absoluteFill, { transform: [{ scale: z.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.09] }) }, { translateY: z.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }]} resizeMode="cover" />}
      {fx}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <SvgLinear id="fbg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#060504" stopOpacity={0.78} /><Stop offset="0.2" stopColor="#060504" stopOpacity={0.2} />
            <Stop offset="0.45" stopColor="#060504" stopOpacity={0} /><Stop offset="0.62" stopColor="#060504" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#060504" stopOpacity={0.94} />
          </SvgLinear>
        </Defs>
        <Rect x={0} y={0} width={100} height={100} fill="url(#fbg)" />
      </Svg>
    </View>
  );
}
export const Spacer = () => <View style={{ flex: 1 }} />;
export const Stage = ({ children, h = 200, style }: { children: React.ReactNode; h?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ minHeight: h, alignItems: 'center', justifyContent: 'center' }, style]}>{children}</View>
);

/* ---------- кнопки ---------- */
const tick = () => { if (Platform.OS !== 'web' && hapticsOn()) Haptics.selectionAsync().catch(() => {}); };
/** Главная кнопка: коралловое стекло. Одна на экран. */
/** fill — кнопка растягивается на всю свободную высоту родителя */
export function Button({ title, onPress, disabled, icon, trail, fill }: { title: string; onPress: () => void; disabled?: boolean; icon?: React.ReactNode; trail?: React.ReactNode; fill?: boolean }) {
  const { t } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => { tick(); onPress(); }}
      style={({ pressed }) => [st.btn, fill && { flex: 1, height: undefined, minHeight: 56, borderRadius: 32 }, disabled && { backgroundColor: t.s3, borderColor: 'transparent', boxShadow: 'none' }, pressed && { transform: [{ scale: 0.98 }] }]}>
      {icon}
      <Txt numberOfLines={1} style={[T.button, fill && { fontSize: 22, lineHeight: 28 }, { color: disabled ? C.text2 : C.night, flexShrink: 1 }]}>{title}</Txt>
      {trail}
    </Pressable>
  );
}
/** Цена на главной кнопке: тёмная плашка «значок + число» */
export const Price = ({ n, kind }: { n: number; kind: 'crystal' | 'key' }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 26, paddingHorizontal: 9, borderRadius: R.pill, backgroundColor: 'rgba(13,13,13,0.16)', marginLeft: 2 }}>
    {kind === 'crystal' ? <Crystal size={14} color={C.night} /> : <Key size={14} color={C.night} />}
    <Txt style={{ fontFamily: F.sansBold, fontSize: 14, lineHeight: 18, color: C.night }}>{n}</Txt>
  </View>
);
/** Вторая кнопка: нейтральное стекло */
export function Button2({ title, onPress, icon }: { title: string; onPress: () => void; icon?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => { tick(); onPress(); }} style={({ pressed }) => [st.btn2, pressed && { transform: [{ scale: 0.98 }] }]}>
      {icon}
      <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 22, color: C.cream }}>{title}</Txt>
    </Pressable>
  );
}
export const TextBtn = ({ title, onPress }: { title: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 6, minHeight: 32, justifyContent: 'center' }}>
    <Txt style={[T.caption, { color: C.text2, textAlign: 'center' }]}>{title}</Txt>
  </Pressable>
);
/** Чип-подсказка или вариант ответа. on — выбран. */
export function Chip({ title, on, onPress, style, icon }: { title: string; on?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle>; icon?: React.ReactNode }) {
  const { t, house } = useTheme();
  const bg = on ? (house ? t.accent : C.peach) : C.glassFill;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress}
      style={({ pressed }) => [st.chip, { backgroundColor: bg, borderColor: on ? 'transparent' : C.glassRim }, pressed && { opacity: 0.8 }, style]}>
      {icon}
      <Txt style={[T.chip, { color: on ? (house ? t.onAccent : C.night) : C.cream, flexShrink: 1 }]}>{tx(title, get().p.g)}</Txt>
    </Pressable>
  );
}
export const Chips = ({ children, center }: { children: React.ReactNode; center?: boolean }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s2, justifyContent: center ? 'center' : 'flex-start' }}>{children}</View>
);
/** Подсказка «тапни»: пунктирная пилюля с кругами касания */
export function TapHint({ title, onPress }: { title: string; onPress?: () => void }) {
  const { t } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[st.tap, { backgroundColor: t.s2 }]}>
      <Tap />
      <Txt style={[T.chip, { fontFamily: F.sansBold, color: C.peach }]}>{title}</Txt>
    </Pressable>
  );
}
/** Строка-вариант во всю ширину: выбор из списка (онбординг, жребий) */
export function Option({ title, sub, on, onPress, lead }: { title: string; sub?: string; on?: boolean; onPress: () => void; lead?: React.ReactNode }) {
  const { t } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={() => { tick(); onPress(); }}
      style={({ pressed }) => [st.opt, { backgroundColor: t.s1, borderColor: on ? C.peach : 'transparent' }, pressed && { backgroundColor: t.s2 }]}>
      {lead}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={[T.chip, { fontSize: 16, lineHeight: 22 }]}>{title}</Txt>
        {sub ? <Txt style={[T.caption, { color: C.text2 }]}>{sub}</Txt> : null}
      </View>
      <View style={[st.radio, on && { borderColor: C.peach }]}>{on ? <View style={st.radioDot} /> : null}</View>
    </Pressable>
  );
}

/* ---------- поле ответа ---------- */
export function Field({ label, value, onChange, placeholder, multiline = true, max = 160, small }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; max?: number; small?: boolean;
}) {
  const { t } = useTheme();
  const [f, setF] = useState(false);
  return (
    <View style={[st.field, { backgroundColor: t.s2, borderColor: f ? C.peach : 'transparent' }, small && { paddingHorizontal: S.s3, paddingTop: S.s2, paddingBottom: S.s2 }]}>
      <Kicker style={{ fontSize: 11, lineHeight: 14 }}>{label}</Kicker>
      <TextInput value={value} onChangeText={onChange} onFocus={() => setF(true)} onBlur={() => setF(false)}
        multiline={multiline} numberOfLines={COMPACT ? 1 : undefined} maxLength={max} placeholder={placeholder ?? 'своими словами'} placeholderTextColor="rgba(246,234,214,0.28)"
        selectionColor={C.coral} cursorColor={C.coral} accessibilityLabel={label}
        style={[small ? { ...T.answerInline } : T.answer, { color: C.peach, padding: 0, minHeight: small ? 28 : 34, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) }]} />
    </View>
  );
}
export const Private = ({ text = 'Этот ответ видишь только ты' }: { text?: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Lock />
    <Txt style={[T.caption, { color: C.text2, flex: 1 }]}>{text}</Txt>
  </View>
);

/* ---------- герой ---------- */
export function Avatar({ h, size = 44, ring = true }: { h: HouseId; size?: number; ring?: boolean }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: HOUSE_THEME[h].s3, borderWidth: ring ? 2 : 0, borderColor: HOUSE_THEME[h].accent }}>
      <Image source={HERO[h].av} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
    </View>
  );
}
/** Реплика героя с аватаром: стол, инсайт, обучение */
export function Bubble({ h, text, children }: { h: HouseId; text?: string; children?: React.ReactNode }) {
  const t = HOUSE_THEME[h];
  return (
    <View style={[st.bub, { backgroundColor: t.s2 }]}>
      <Avatar h={h} />
      <View style={{ flex: 1, gap: 2 }}>
        <Kicker color={t.label} style={{ fontSize: 11, lineHeight: 14 }}>{HOUSES[h].full}</Kicker>
        {text ? <Rich s={text} style={T.body} /> : children}
      </View>
    </View>
  );
}
/** Реплика героя на сцене карты: облачко с хвостиком, герой стоит рядом в рост */
export function Speech({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  const { t } = useTheme();
  return (
    <View style={[{ alignSelf: 'flex-start', maxWidth: 230 }, style]}>
      <View style={{ backgroundColor: t.s2, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, boxShadow: '0px 8px 16px rgba(0,0,0,0.3)' }}>
        <Rich s={text} style={{ fontFamily: F.sansSemi, fontSize: 15, lineHeight: 20 }} />
      </View>
      <View style={{ position: 'absolute', right: 26, bottom: -6, width: 14, height: 14, backgroundColor: t.s2, transform: [{ rotate: '45deg' }], borderRadius: 2 }} />
    </View>
  );
}
/** Герой в рост */
export const Figure = ({ h, height = 300, style }: { h: HouseId; height?: number; style?: StyleProp<ViewStyle> }) => (
  <View pointerEvents="none" style={style}><Image source={HERO[h].po} style={{ height, width: height * 0.52 }} resizeMode="contain" /></View>
);

/* ---------- строки и панели ---------- */
export function Row({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { t } = useTheme();
  const s = [st.row, { backgroundColor: t.s1 }, style];
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s, pressed && { backgroundColor: t.s2 }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}
export const Ans = ({ children, size = 22, color = C.cream }: { children: React.ReactNode; size?: number; color?: string }) => (
  <Txt style={{ fontFamily: F.hand, fontSize: size, lineHeight: size + 4, color }}>{children}</Txt>
);
export const Meta = ({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) => <Txt style={[T.caption, { color: C.text2 }, style]}>{children}</Txt>;
export const Go = () => <ChevronRight />;
/** Панель итога: «ГОТОВО» и строки [подпись, ответ] через тонкие разделители */
export function Summary({ rows, title = 'готово' }: { rows: [string, string][]; title?: string }) {
  const { t } = useTheme();
  return (
    <View style={{ backgroundColor: t.s1, borderRadius: R.md, paddingHorizontal: S.s4, paddingTop: S.s3, paddingBottom: S.s2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}><Kicker style={{ fontSize: 11, lineHeight: 14 }}>{title}</Kicker><Check color={C.peach} size={14} /></View>
      {rows.filter(([, v]) => v).map(([l, v], i) => (
        <View key={l} style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: 'rgba(255,255,255,0.07)', gap: 1 }}>
          <Kicker color={C.text2} style={{ fontSize: 10, lineHeight: 14, letterSpacing: 1.4 }}>{tx(l, get().p.g)}</Kicker>
          <Ans size={21}>{v}</Ans>
        </View>
      ))}
    </View>
  );
}
/** Тонкая золотая линия-разделитель */
export const Rule = ({ style }: { style?: StyleProp<ViewStyle> }) => <View style={[{ height: 1, backgroundColor: 'rgba(201,168,106,0.28)' }, style]} />;

/* ---------- верх экрана ---------- */
export function Back({ onPress }: { onPress: () => void }) {
  const min = RULES.minTouch();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Назад" onPress={onPress} hitSlop={8}
      style={{ width: min, height: min, marginLeft: -12, alignItems: 'center', justifyContent: 'center' }}>
      {plat() === 'android' ? <ArrowBack /> : <Chevron />}
    </Pressable>
  );
}
export function Top({ back, kick, kickColor, prog, right }: {
  back?: () => void; kick?: string; kickColor?: string; prog?: [number, number]; right?: React.ReactNode;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s2, minHeight: COMPACT ? 36 : 44 }}>
      {back ? <Back onPress={back} /> : null}
      {kick ? <Kicker color={kickColor || C.text2} style={{ flexShrink: 1 }}>{kick}</Kicker> : null}
      {prog ? (
        <View style={{ flexDirection: 'row', gap: 5, marginLeft: 'auto' }} accessibilityLabel={`шаг ${prog[1]} из ${prog[0]}`}>
          {Array.from({ length: prog[0] }, (_, i) => <View key={i} style={{ width: 16, height: 3, borderRadius: 2, backgroundColor: i < prog[1] ? C.peach : 'rgba(246,234,214,0.16)' }} />)}
        </View>
      ) : null}
      {right ? <View style={{ marginLeft: 'auto' }}>{right}</View> : null}
    </View>
  );
}
/** Заголовок раздела: кикер и крупное название */
export const Head = ({ kick, title, right }: { kick: string; title: string; right?: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: S.s3, paddingTop: S.s2 }}>
    <View style={{ flex: 1, gap: 4 }}>
      <Kicker color={C.text2}>{kick}</Kicker>
      <Rich s={title} style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 40 }} />
    </View>
    {right}
  </View>
);
/** Кошелёк: кристаллы (инсайты) и ключи (комнаты) */
export function Keys() {
  const s = useStore();
  const k = s.p.keys, c = s.p.crystals;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Кошелёк: кристаллов ${c}, ключей ${k}`} onPress={() => { tick(); go({ tab: get().v.tab, scr: 'wallet' }); }}
      style={({ pressed }) => [st.keys, pressed && { opacity: 0.75 }]}>
      <Crystal size={15} />
      <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 16, color: CRYSTAL }}>{c}</Txt>
      <View style={{ width: 1, height: 14, backgroundColor: C.glassRim, marginHorizontal: 2 }} />
      <Key size={15} />
      <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 16, color: C.peach }}>{k}</Txt>
    </Pressable>
  );
}
export const CRYSTAL = '#c9b6f2';

/* ---------- таб-бар: стекло ---------- */
function TabBar({ on, bottom }: { on: Tab; bottom: number }) {
  const rd = insightsReady();
  const tabs: [Tab, string][] = [['ya', 'Оракул'], ['hist', 'История'], ['ins', 'Инсайт'], ['prof', 'Профиль']];
  const hOpen = historyOpen();
  const inner = (
    <View style={{ flexDirection: 'row', padding: 5 }}>
      {tabs.map(([k, label]) => (
        <Pressable key={k} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on === k }}
          onPress={() => k === 'hist' && !hOpen ? toast('История откроется после первой карты') : go({ tab: k, scr: k === 'ya' ? 'table' : k === 'hist' ? 'hist' : k === 'ins' ? 'shelf' : 'prof' })}
          style={[st.tab, on === k && { backgroundColor: 'rgba(255,255,255,0.09)' }]}>
          {k === 'hist' && !hOpen ? <Lock size={11} color={C.text2} /> : <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: on === k ? C.cream : 'transparent' }} />}
          <Txt style={[T.kicker, { fontSize: 10, lineHeight: 14, letterSpacing: 1, color: on === k ? C.cream : C.text2, textTransform: 'uppercase' }]}>{label}</Txt>
          {k === 'ins' && rd ? <View style={st.badge}><Txt style={{ fontFamily: F.sansBold, fontSize: 10, lineHeight: 12, color: C.night }}>{rd}</Txt></View> : null}
        </Pressable>
      ))}
    </View>
  );
  return (
    <View style={[st.tabs, { marginBottom: S.s3 + bottom }]}>
      {plat() !== 'android'
        ? <BlurView intensity={30} tint="dark" style={{ borderRadius: R.pill, overflow: 'hidden' }}>{inner}</BlurView>
        : inner}
    </View>
  );
}

/* ---------- всплывающее сообщение ---------- */
let toastSet: ((s: string | null) => void) | null = null;
export function toast(s: string) { toastSet?.(s); setTimeout(() => toastSet?.(null), 2800); }
export function ToastHost() {
  const [s, setS] = useState<string | null>(null);
  useEffect(() => { toastSet = setS; return () => { toastSet = null; }; }, []);
  if (!s) return null;
  return (
    <View pointerEvents="none" style={st.toastWrap}>
      <View style={st.toast}><Txt style={[T.caption, { fontFamily: F.sansSemi, textAlign: 'center' }]}>{s}</Txt></View>
    </View>
  );
}

export const Img = ({ src, h, w, style }: { src: ImageSourcePropType; h: number; w?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={style}><Image source={src} style={{ height: h, width: w ?? h }} resizeMode="contain" /></View>
);

const st = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: COMPACT ? S.s4 + 4 : S.s6, paddingBottom: COMPACT ? S.s3 : S.s6, gap: COMPACT ? S.s3 : S.s4 },
  foot: { paddingHorizontal: COMPACT ? S.s4 + 4 : S.s6, paddingTop: COMPACT ? S.s2 : S.s3, gap: COMPACT ? 6 : S.s2 },
  wm: { position: 'absolute', right: -10, fontFamily: F.serif, fontSize: 210, lineHeight: 220, letterSpacing: -8, color: C.cream, opacity: 0.05 },
  pill: { alignSelf: 'flex-start', height: 26, paddingHorizontal: S.s3, borderRadius: R.pill, backgroundColor: C.peach, justifyContent: 'center' },
  btn: {
    height: 56, borderRadius: R.pill, backgroundColor: C.coralGlass, borderWidth: 1, borderColor: 'rgba(255,190,160,0.55)',
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, boxShadow: `${glassHighlight}, ${glassLift}`,
  },
  btn2: {
    height: 52, borderRadius: R.pill, backgroundColor: C.glassFill, borderWidth: 1, borderColor: C.glassRim,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, boxShadow: 'inset 0px 1px 0px rgba(255,255,255,0.12)',
  },
  chip: { maxWidth: '100%', minHeight: TINY ? 34 : 40, paddingVertical: TINY ? 6 : 9, paddingHorizontal: 16, borderRadius: R.pill, borderWidth: 1, alignItems: 'center', flexDirection: 'row', gap: 8, boxShadow: 'inset 0px 1px 0px rgba(255,255,255,0.12)' },
  tap: { alignSelf: 'center', minHeight: 44, paddingVertical: 10, paddingHorizontal: 18, borderRadius: R.pill, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.peach, flexDirection: 'row', alignItems: 'center', gap: 8 },
  opt: { minHeight: TINY ? 46 : COMPACT ? 50 : 56, borderRadius: R.md, borderWidth: 1.5, paddingVertical: COMPACT ? S.s2 : S.s3, paddingHorizontal: S.s4, flexDirection: 'row', alignItems: 'center', gap: S.s3 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: 'rgba(246,234,214,0.3)', alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.peach },
  field: { borderRadius: R.md, paddingHorizontal: S.s4, paddingTop: COMPACT ? S.s2 : S.s3, paddingBottom: COMPACT ? S.s2 : S.s3, borderWidth: 2, gap: 2 },
  bub: { borderRadius: R.md, padding: S.s4, flexDirection: 'row', gap: S.s3, alignItems: 'flex-start' },
  row: { borderRadius: R.md, paddingVertical: S.s3, paddingHorizontal: S.s4, flexDirection: 'row', alignItems: 'center', gap: S.s3 },
  keys: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: R.pill, backgroundColor: C.glassFill, borderWidth: 1, borderColor: C.glassRim },
  tabs: { marginHorizontal: S.s4, borderRadius: R.pill, backgroundColor: 'rgba(20,18,16,0.6)', borderWidth: 1, borderColor: C.glassRim, boxShadow: 'inset 0px 1px 0px rgba(255,236,224,0.12)' },
  tab: { flex: 1, height: 48, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', gap: 4 },
  badge: { position: 'absolute', top: 5, right: '22%', minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: 8, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' },
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 120, alignItems: 'center' },
  toast: { maxWidth: '86%', backgroundColor: C.surface300, paddingVertical: 10, paddingHorizontal: 16, borderRadius: R.md, boxShadow: '0px 10px 24px rgba(0,0,0,0.4)' },
});
