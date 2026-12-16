/** Габил: «Духовные практики» · карта «Квадратное дыхание» v1 — повторяй за квадратом 4 круга, потом «как ты сейчас», навык «Тишь». */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME, S } from '../theme';
import { Avatar, Button, Screen, TextBtn, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { markDone } from './progress';

const Z = HOUSE_THEME.zen;
const SAND = '#e8cfa6', GLOW = '#ffd9a0';
const SIDE = 4; // секунд на сторону
const ROUNDS = 4;
const PHASE = ['Вдох', 'Задержка', 'Выдох', 'Задержка'];
const HINT = ['носом, медленно', 'мягко, без усилия', 'ртом, до конца', 'пусто и спокойно'];
export const AFTER = ['Намного спокойнее', 'Чуть спокойнее', 'Так же', 'Не помогло'];

/** точка на периметре квадрата: старт — левый нижний угол, вверх → вправо → вниз → влево */
function pointAt(p: number, x0: number, y0: number, s: number) {
  const k = (p % 1) * 4, i = Math.floor(k), f = k - i;
  if (i === 0) return [x0, y0 + s - f * s];
  if (i === 1) return [x0 + f * s, y0];
  if (i === 2) return [x0 + s, y0 + f * s];
  return [x0 + s - f * s, y0 + s];
}

export function BoxBreath({ rounds = ROUNDS, onDone, onStop, auto }: { rounds?: number; onDone: () => void; onStop?: () => void; auto?: boolean }) {
  const [t, setT] = useState(0); // секунды с начала
  const [go, setGo] = useState(!!auto);
  const { width: sw, height: sh } = useWindowDimensions();
  const t0 = useRef(0);
  const last = useRef(-1);
  const total = rounds * SIDE * 4;
  useEffect(() => {
    if (!go) return;
    t0.current = Date.now();
    let raf = 0;
    const tick = () => {
      const e = (Date.now() - t0.current) / 1000;
      setT(Math.min(e, total));
      const ph = Math.floor(e / SIDE);
      if (ph !== last.current) { last.current = ph; try { if (Platform.OS === 'web') (navigator as any).vibrate?.(30); } catch { /* ок */ } }
      if (e >= total) { onDone(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go]);

  const W = Math.max(200, Math.min(320, Math.min(sw, 440) - 48, sh - 330)), pad = 22, s = W - pad * 2;
  const lap = (t / (SIDE * 4)) % 1;
  const phase = Math.floor(t / SIDE) % 4;
  const inSide = (t % SIDE) / SIDE;
  const round = Math.min(rounds, Math.floor(t / (SIDE * 4)) + 1);
  // дыхание: круг растёт на вдохе, держится, сжимается на выдохе, держится маленьким
  const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;
  const r = !go ? 0.55 : phase === 0 ? 0.42 + 0.58 * ease(inSide) : phase === 1 ? 1 : phase === 2 ? 1 - 0.58 * ease(inSide) : 0.42;
  const [px, py] = pointAt(go ? lap : 0, pad, pad, s);
  const per = s * 4;
  const drawn = go ? lap * per : 0;
  const hold = phase === 1 || phase === 3;
  const twinkle = hold ? 0.75 + 0.25 * Math.sin(t * 6) : 1;

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: W, height: W }}>
        <Svg width={W} height={W}>
          <Defs>
            <RadialGradient id="bb" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={GLOW} stopOpacity={0.55} />
              <Stop offset="0.6" stopColor={Z.accent} stopOpacity={0.25} />
              <Stop offset="1" stopColor={Z.accent} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="dot" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#fff" stopOpacity={1} />
              <Stop offset="0.4" stopColor={GLOW} stopOpacity={0.9} />
              <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          {/* дыхание */}
          <Circle cx={W / 2} cy={W / 2} r={(s / 2 - 8) * r} fill="url(#bb)" opacity={twinkle} />
          <Circle cx={W / 2} cy={W / 2} r={(s / 2 - 8) * r * 0.55} fill="none" stroke={SAND} strokeOpacity={0.35} strokeWidth={1} />
          {/* путь */}
          <Rect x={pad} y={pad} width={s} height={s} rx={4} fill="none" stroke={SAND} strokeOpacity={0.16} strokeWidth={3} />
          <Path d={`M ${pad} ${pad + s} V ${pad} H ${pad + s} V ${pad + s} H ${pad}`} fill="none" stroke={SAND} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${drawn} ${per}`} opacity={0.9} />
          {/* светлячок */}
          <Circle cx={px} cy={py} r={20} fill="url(#dot)" />
          <Circle cx={px} cy={py} r={5} fill="#fff" />
        </Svg>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {go ? <>
            <Txt style={{ fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.cream }}>{PHASE[phase]}</Txt>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 22, color: SAND, marginTop: 2 }}>{Math.min(SIDE, Math.floor(t % SIDE) + 1)}</Txt>
          </> : <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream, textAlign: 'center' }}>Следи за огоньком</Txt>}
        </View>
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 15, color: C.text2, minHeight: 22, marginTop: 4 }}>{go ? HINT[phase] : '4 секунды на сторону · 4 круга · около минуты'}</Txt>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: S.s3 }}>
        {Array.from({ length: rounds }, (_, i) => <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: go && i < round - (t >= total ? 0 : 1) ? SAND : 'transparent', borderWidth: 1.5, borderColor: go && i === round - 1 && t < total ? SAND : 'rgba(232,207,166,0.4)' }} />)}
      </View>
      <View style={{ marginTop: S.s4, alignSelf: 'stretch' }}>
        {!go ? <Button title="Начать" onPress={() => setGo(true)} /> : onStop ? <TextBtn title="хватит — закончить" onPress={onStop} /> : null}
      </View>
    </View>
  );
}

/** знакомство: квадрат с подписями сторон */
export function MiniSquare() {
  const W = 190, p = 34, s2 = W - p * 2;
  const L = { fontFamily: F.sansSemi, fontSize: 12, color: SAND } as const;
  return (
    <View style={{ width: W, height: W, marginTop: S.s3 }}>
      <Svg width={W} height={W}>
        <Defs><RadialGradient id="ms" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={GLOW} stopOpacity={0.45} /><Stop offset="1" stopColor={Z.accent} stopOpacity={0} /></RadialGradient></Defs>
        <Circle cx={W / 2} cy={W / 2} r={s2 / 2.2} fill="url(#ms)" />
        <Rect x={p} y={p} width={s2} height={s2} rx={4} fill="none" stroke={SAND} strokeWidth={2.5} />
        <Path d={`M ${p} ${p + s2 * 0.62} l -6 8 M ${p} ${p + s2 * 0.62} l 6 8`} stroke={SAND} strokeWidth={2} />
        <Circle cx={p} cy={p + s2} r={6} fill="#fff" />
      </Svg>
      <Txt style={[L, { position: 'absolute', left: -6, top: W / 2 - 8, transform: [{ rotate: '-90deg' }] }]}>вдох</Txt>
      <Txt style={[L, { position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center' }]}>задержка</Txt>
      <Txt style={[L, { position: 'absolute', right: -6, top: W / 2 - 8, transform: [{ rotate: '90deg' }] }]}>выдох</Txt>
      <Txt style={[L, { position: 'absolute', bottom: 10, left: 0, right: 0, textAlign: 'center' }]}>задержка</Txt>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}><Txt style={{ fontFamily: F.serif, fontSize: 30, color: C.cream }}>4 с</Txt></View>
    </View>
  );
}

const PICT: Record<string, [string, React.ReactNode]> = {
  pulse: ['пульс\nмедленнее', <><Path d="M16 27 C 6 20 3 14 3 10 a6 6 0 0 1 13 -2 a6 6 0 0 1 13 2 c0 4 -3 10 -13 17 Z" /><Path d="M7 15 h5 l2 -4 l3 8 l2 -4 h6" /></>],
  calm: ['мысли\nтише', <><Path d="M3 10 l3 -4 l3 6 l3 -6 l3 6" /><Path d="M17 10 c3 -2 5 2 8 0 c2 -1 3 -1 4 0" /><Path d="M3 22 c5 -2 8 2 13 0 c5 -2 8 2 13 0" /></>],
  min: ['за 1\nминуту', <><Circle cx={16} cy={17} r={11} /><Path d="M16 10 v7 l5 3" /><Path d="M13 3 h6" /></>],
  talk: ['разговор', <><Path d="M4 7 h14 v9 h-8 l-4 4 v-4 h-2 Z" /><Path d="M14 19 h8 l4 4 v-12 h-4" /></>],
  sleep: ['не уснуть', <><Path d="M22 6 a11 11 0 1 0 6 15 a9 9 0 0 1 -6 -15 Z" /><Path d="M9 7 h4 l-4 4 h4" /></>],
  storm: ['накрыло', <><Path d="M8 18 a6 6 0 0 1 1 -12 a8 8 0 0 1 15 3 a5 5 0 0 1 0 9 Z" /><Path d="M15 20 l-3 5 h5 l-3 5" /></>],
};
export function Pict({ k }: { k: string }) {
  const [label, icon] = PICT[k];
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 18, backgroundColor: 'rgba(232,207,166,0.08)', borderWidth: 1, borderColor: 'rgba(232,207,166,0.25)' }}>
      <Svg width={40} height={40} viewBox="0 0 32 32"><G stroke={SAND} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">{icon}</G></Svg>
      <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, lineHeight: 16, color: C.cream, textAlign: 'center', marginTop: 6 }}>{label}</Txt>
    </View>
  );
}
export function When({ k }: { k: string }) {
  const [label, icon] = PICT[k];
  return (
    <View style={{ alignItems: 'center', width: 76 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(246,234,214,0.2)', alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={28} height={28} viewBox="0 0 32 32"><G stroke={C.cream} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">{icon}</G></Svg>
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2, marginTop: 4, textAlign: 'center' }}>{label}</Txt>
    </View>
  );
}

/** награда: навык «Тишь» +1 */
export function SkillUp() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 900, delay: 300, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, []);
  return (
    <View style={{ borderRadius: 18, borderWidth: 1, borderColor: '#d6b47066', backgroundColor: 'rgba(214,180,112,0.08)', padding: 14, marginTop: S.s4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 24, color: C.cream }}>Тишь</Txt>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: '#e8c987' }}>+1 навык Зен</Txt>
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(246,234,214,0.1)', marginTop: 10, overflow: 'hidden' }}>
        <Animated.View style={{ height: 10, backgroundColor: '#d6b470', width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '34%'] }) }} />
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, marginTop: 6 }}>1 из 3 — ещё две практики, и навык откроется</Txt>
    </View>
  );
}

export function BreathCard({ title, close }: { title: string; close: () => void }) {
  const [stage, setStage] = useState<'intro' | 'breath' | 'after' | 'end'>('intro');
  const [pick, setPick] = useState<number | null>(null);
  const finish = () => { markDone('zen-practice', 'box'); close(); };
  return (
    <Screen house="zen" foot={stage === 'intro' ? <Button title="Начать · 1 минута" onPress={() => setStage('breath')} /> : stage === 'end' ? <Button title="Готово" onPress={finish} /> : stage === 'after' ? <Button title="Дальше" disabled={pick == null} onPress={() => setStage('end')} /> : undefined}>
      <Top back={close} kick={`${title.toUpperCase()} · КВАДРАТНОЕ ДЫХАНИЕ`} kickColor={Z.label} />
      {stage === 'intro' ? (
        <View style={{ marginTop: S.s2, alignItems: 'center' }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.cream, textAlign: 'center' }}>Квадратное дыхание</Txt>
          <MiniSquare />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: S.s4, alignSelf: 'stretch' }}>
            {(['pulse', 'calm', 'min'] as const).map((k) => <Pict key={k} k={k} />)}
          </View>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.3, color: C.text2, marginTop: S.s4 }}>КОГДА</Txt>
          <View style={{ flexDirection: 'row', gap: 18, marginTop: 8 }}>
            {(['talk', 'sleep', 'storm'] as const).map((k) => <When key={k} k={k} />)}
          </View>
        </View>
      ) : stage === 'breath' ? <>
        <BoxBreath auto onDone={() => setStage('after')} onStop={() => setStage('after')} />
        <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2, textAlign: 'center', marginTop: S.s3 }}>Если кружится голова — дыши как удобно.</Txt>
      </> : (
        <View style={{ marginTop: S.s4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar h="zen" size={36} />
            <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.cream, flex: 1 }}>Как ты сейчас?</Txt>
          </View>
          <View style={{ gap: 8, marginTop: S.s4 }}>
            {AFTER.map((x, i) => (
              <Pressable key={x} disabled={stage === 'end'} onPress={() => setPick(i)} style={({ hovered }: any) => ({ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1.5, borderColor: pick === i ? SAND : hovered ? 'rgba(232,207,166,0.5)' : 'rgba(246,234,214,0.15)', backgroundColor: pick === i ? 'rgba(232,207,166,0.14)' : 'rgba(246,234,214,0.03)', opacity: stage === 'end' && pick !== i ? 0.35 : 1 })}>
                <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, color: C.cream }}>{x}</Txt>
              </Pressable>
            ))}
          </View>
          {stage === 'end' ? <>
            <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 21, color: C.cream, marginTop: S.s4 }}>
              {pick != null && pick < 2 ? 'Вот она, разница. Квадрат теперь у тебя в аптечке — он всегда под рукой.' : 'Бывает. Минута тишины — уже немало. Квадрат остаётся в аптечке, попробуй в другой день.'}
            </Txt>
            <SkillUp />
          </> : null}
        </View>
      )}
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}

/** демо для рубрикатора механик: один круг */
export function BreathDemo() {
  const [d, setD] = useState(false);
  return d ? <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: '#3DD68C', textAlign: 'center' }}>Круг пройден — так выглядит практика</Txt> : <BoxBreath rounds={1} onDone={() => setD(true)} />;
}
