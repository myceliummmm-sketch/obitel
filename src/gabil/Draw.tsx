/** Габил: «Взять карту» — как у Паши. Оракул протягивает карту → рубашка колоды переворачивается → лицо карты → «Играть». */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, View } from 'react-native';
import { C, F, HOUSE_THEME, S } from '../theme';
import { HERO } from '../assets';
import { Oracle, DRAW_MS } from '../objects/oracle';
import { CardBack } from '../objects/svg';
import { Button, Screen, TextBtn, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { coverOf } from './Covers';
import { HERO_NAME, MECH, verOf, type Deck } from './data';

const nat = Platform.OS !== 'web';

function Face({ d, title, sub, w, h }: { d: Deck; title: string; sub?: string; w: number; h: number }) {
  const t = HOUSE_THEME[d.h];
  return (
    <View style={{ width: w, height: h, borderRadius: 22, backgroundColor: t.s2, borderWidth: 1.5, borderColor: t.accent, padding: 10 }}>
      <View style={{ flex: 1, borderRadius: 16, borderWidth: 1, borderColor: t.accent + '66', backgroundColor: t.s1, alignItems: 'center', paddingVertical: 18, paddingHorizontal: 16 }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.6, color: t.label, textTransform: 'uppercase' }}>{d.name.replace('­', '')} · {verOf(d.id)}</Txt>
        <Image source={HERO[d.h].po} style={{ width: w * 0.5, height: w * 0.5, marginTop: 12 }} resizeMode="contain" />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 31, color: C.cream, textAlign: 'center' }}>{title}</Txt>
          {sub ? <Txt style={{ fontFamily: F.sans, fontSize: 14, color: C.text2, textAlign: 'center', marginTop: 6 }}>{sub}</Txt> : null}
        </View>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.4, color: t.label, textTransform: 'uppercase' }}>{HERO_NAME[d.h]} · {MECH[d.m[0]]?.name}</Txt>
      </View>
    </View>
  );
}

export function DrawGate({ d, title, sub, close, children }: { d: Deck; title: string; sub?: string; close: () => void; children: React.ReactNode }) {
  const [stage, setStage] = useState<'oracle' | 'card' | 'play'>('oracle');
  const [k, setK] = useState(1);
  const [fly, setFly] = useState(false);
  const f = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = setTimeout(() => setFly(true), 350);
    const b = setTimeout(() => setStage('card'), 350 + DRAW_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => {
    if (stage === 'card') Animated.timing(f, { toValue: 1, duration: 720, delay: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: nat }).start();
  }, [stage]);
  if (stage === 'play') return <>{children}</>;
  const cw = 270, ch = 380;
  const back = coverOf({ id: d.id, name: d.name, mech: MECH[d.m[0]]?.name || '', dot: 'transparent' }, cw * 0.98) || <CardBack w={cw} h={ch} />;
  return (
    <Screen house={d.h} scroll={false} foot={stage === 'card' ? <>
      <Button title="Играть" onPress={() => setStage('play')} />
      <TextBtn title="пропустить карту — без следа" onPress={close} />
    </> : undefined}>
      <Top back={close} kick={stage === 'oracle' ? 'Оракул тянет карту' : `${d.name.replace('­', '')} · ${HERO_NAME[d.h]}`.toUpperCase()} kickColor={HOUSE_THEME[d.h].label} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setK(Math.max(0.5, Math.min(1.25, (width - 16) / cw, (height - 12) / ch))); }}>
        {stage === 'oracle' ? <Oracle h={Math.round(420 * k)} taken={0} flying={fly} /> : (
          <View style={{ width: cw * k, height: ch * k }}>
          <View style={{ width: cw, height: ch, alignItems: 'center', justifyContent: 'center', transformOrigin: 'left top', transform: [{ scale: k }] } as any}>
            <Animated.View style={{ position: 'absolute', opacity: f.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [1, 1, 0, 0] }), transform: [{ perspective: 900 }, { rotateY: f.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] }) }] }}>
              {back}
            </Animated.View>
            <Animated.View style={{ opacity: f.interpolate({ inputRange: [0, 0.499, 0.5, 1], outputRange: [0, 0, 1, 1] }), transform: [{ perspective: 900 }, { rotateY: f.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-90deg', '-90deg', '0deg'] }) }] }}>
              <Face d={d} title={title} sub={sub} w={cw} h={ch} />
            </Animated.View>
          </View>
          </View>
        )}
      </View>
    </Screen>
  );
}
