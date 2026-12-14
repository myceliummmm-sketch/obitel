/** История: акт I — семь эпизодов за ключи, дорожка вниз, как уровни. Вкладка открывается после первого раунда.
 *  Эпизод 1 — «Кто я?» (играется), 2 «Духи чувств» и 3 «Сад» — скоро, 4–7 — без названий. После седьмого — закрытый акт II.
 *  Поля (открыто · пройдено · закрыто) — Nano Banana в стиле «Ночной сад»: assets/art/room-act-*.webp. */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F, S } from '../theme';
import { ART } from '../assets';
import { FRAMES } from '../content/rooms/ktoya';
import { enterEmo, enterRoom, go, useStore } from '../state/store';
import { EFRAMES } from '../content/rooms/emo';
import { Head, Keys, Kicker, Meta, Screen, Txt, toast } from '../ui/kit';
import { Key } from '../ui/icons';

const nat = Platform.OS !== 'web';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TITLE = ['Кто я?', 'Духи чувств', 'Сад', 'Скоро', 'Скоро', 'Скоро', 'Скоро'];
/** огонёк под полем — цвет одной из семи фракций */
const GLOW = ['#f4b48a', '#8a6ad8', '#3fa04e', '#9cc4f0', '#eeb0bc', '#d8402e', '#1f9a9a'];
/** петля дорожки: центр → лево → право → … */
const SWAY = [0, -1, 1, 0, -1, 1, 0];
const PAD = 116;

/** Подсказка над текущим полем — мягко покачивается */
function Bubble({ t }: { t: string }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
      Animated.timing(a, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -46, alignSelf: 'center', alignItems: 'center', transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
      <View style={{ paddingHorizontal: 16, height: 36, borderRadius: 12, justifyContent: 'center', backgroundColor: C.coral, boxShadow: '0px 6px 18px rgba(234,106,60,0.35)' } as never}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 14, lineHeight: 18, color: C.night }}>{t}</Txt>
      </View>
      <View style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: C.coral }} />
    </Animated.View>
  );
}

/** Открытое поле дышит светом (слой без текста) */
function Breath({ color }: { color: string }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
      Animated.timing(a, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', width: PAD * 1.2, height: PAD * 1.2, borderRadius: PAD, backgroundColor: color, opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.4] }), boxShadow: `0px 0px 46px 18px ${color}` } as never} />;
}

type St = 'open' | 'done' | 'lock';

function Field({ i, st, sub, bubble, onPress }: { i: number; st: St; sub: React.ReactNode; bubble?: string; onPress: () => void }) {
  const icon = i === 0 ? ART.room['ktoya-key'] : i === 1 ? ART.room['act2-flacon'] : undefined;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Эпизод ${i + 1}: ${TITLE[i]}`} onPress={onPress} style={{ width: 170, alignItems: 'center' }}>
      <View style={{ width: PAD, height: PAD, alignItems: 'center', justifyContent: 'center' }}>
        {st === 'open' ? <Breath color={GLOW[i]} /> : (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: -6, width: PAD, height: 30, borderRadius: 30, backgroundColor: GLOW[i], opacity: st === 'done' ? 0.35 : i > 2 ? 0.12 : 0.22, boxShadow: `0px 0px 26px 10px ${GLOW[i]}` } as never} />
        )}
        <Image source={ART.room[st === 'open' ? 'act-open' : st === 'done' ? 'act-done' : 'act-lock']} style={{ width: PAD, height: PAD, opacity: st === 'lock' && i > 2 ? 0.6 : 1 }} resizeMode="contain" />
        {st !== 'lock' && icon ? <Image source={icon} style={{ position: 'absolute', width: PAD * 0.46, height: PAD * 0.5, transform: [{ rotate: i === 0 ? '-28deg' : '0deg' }] }} resizeMode="contain" /> : null}
        {bubble ? <Bubble t={bubble} /> : null}
      </View>
      <Kicker color={st === 'lock' ? C.text2 : C.peach} style={{ fontSize: 10, letterSpacing: 1.6, marginTop: 8, opacity: st === 'lock' && i > 2 ? 0.6 : 1 }}>эпизод {i + 1}</Kicker>
      <Txt style={{ fontFamily: F.serif, fontSize: 23, lineHeight: 27, color: C.cream, textAlign: 'center', opacity: st === 'lock' && i > 2 ? 0.6 : 1 }}>{TITLE[i]}</Txt>
      {sub}
    </Pressable>
  );
}

export function History() {
  const s = useStore();
  const r = s.rooms.ktoya;
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, 440) - S.s6 * 2;
  /* на экран — три поля */
  const STEP = Math.round(Math.max(176, Math.min(232, (height - 250) / 3)));
  const amp = Math.min(86, W * 0.26);
  const cx = (i: number) => W / 2 + SWAY[i] * amp;
  const cy = (i: number) => 60 + i * STEP + PAD / 2;
  const done = !!r?.done;
  const enter = () => { if (enterRoom() === 'nokey') { toast('Нужен ключ — загляни в Сокровищницу'); go({ tab: 'hist', scr: 'wallet' }); } };
  /* сколько кадров первого акта пройдено */
  const at = r && !done ? Math.max(0, FRAMES.findIndex((f) => r.at.startsWith(f.id))) : 0;
  const pct = Math.round((at / Math.max(1, FRAMES.length - 1)) * 100);
  /* дорожка: светится до текущего поля */
  const seg = (a: number, b: number) => `C ${cx(a)} ${cy(a) + STEP * 0.55}, ${cx(b)} ${cy(b) - STEP * 0.55}, ${cx(b)} ${cy(b)}`;
  let all = `M ${cx(0)} ${cy(0)}`; for (let i = 1; i < 7; i++) all += ' ' + seg(i - 1, i);
  const lit = done ? `M ${cx(0)} ${cy(0)} ${seg(0, 1)}${s.rooms.emo?.done ? ' ' + seg(1, 2) : ''}` : '';
  const small = (t: string, color: string = C.text2) => <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color, textAlign: 'center', marginTop: 3 }}>{t}</Txt>;
  const keyLine = (t: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}><Key size={13} /><Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.peach }}>{t}</Txt></View>
  );
  return (
    <Screen tabs="hist">
      <Head kick="история" title="Акт I" right={<Keys />} />
      <Meta style={{ fontSize: 15 }}>Начало твоего пути в Обитель</Meta>
      <View style={{ height: cy(6) + PAD / 2 + 96, marginTop: S.s4 }}>
        <Svg width={W} height={cy(6) + 20} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Path d={all} stroke="rgba(246,234,214,0.16)" strokeWidth={6} strokeDasharray="2 14" strokeLinecap="round" fill="none" />
          {lit ? <Path d={lit} stroke={C.peach} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.9} /> : null}
        </Svg>
        {ROMAN.map((_, i) => {
          let st: St = 'lock', sub: React.ReactNode, bubble: string | undefined, press = () => toast('Этот эпизод скоро откроется');
          if (i === 0) {
            st = done ? 'done' : 'open'; press = enter;
            bubble = done ? undefined : r ? 'Продолжить' : 'Начать';
            sub = done ? small(r?.res ? r.res.name : 'пройдено', '#7cc78a')
              : r ? <>{small(`пройдено ${pct}%`)}<View style={{ width: 110, height: 4, borderRadius: 2, backgroundColor: 'rgba(246,234,214,0.12)', marginTop: 6, overflow: 'hidden' }}><View style={{ width: `${pct}%`, height: 4, backgroundColor: C.peach }} /></View></>
              : keyLine('1 ключ · подарит Оракул');
          } else if (i === 1 && done) {
            /* эпизод 2 «Духи чувств» — открывается после первого */
            const e = s.rooms.emo, ed = !!e?.done;
            const ep = e && !ed ? Math.round((Math.max(0, EFRAMES.findIndex((f) => f.id === e.at)) / (EFRAMES.length - 1)) * 100) : 0;
            st = ed ? 'done' : 'open';
            bubble = ed ? undefined : e ? 'Продолжить' : 'Начать';
            press = () => { const o = enterEmo(); if (o === 'nokey') { toast('Нужен ключ — загляни в Сокровищницу'); go({ tab: 'hist', scr: 'wallet' }); } };
            sub = ed ? small('Эмодиплом получен', '#7cc78a')
              : e ? <>{small(`пройдено ${ep}%`)}<View style={{ width: 110, height: 4, borderRadius: 2, backgroundColor: 'rgba(246,234,214,0.12)', marginTop: 6, overflow: 'hidden' }}><View style={{ width: `${ep}%`, height: 4, backgroundColor: C.peach }} /></View></>
              : keyLine('1 ключ');
          } else sub = i < 3 ? keyLine('1 ключ · скоро') : null;
          return (
            <View key={i} style={{ position: 'absolute', left: cx(i) - 85, top: cy(i) - PAD / 2 }}>
              <Field i={i} st={st} sub={sub} bubble={bubble} onPress={press} />
            </View>
          );
        })}
      </View>
      {/* после седьмого эпизода — следующий акт, пока закрыт */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(214,180,112,0.3)' }} />
        <Kicker color="#d6b470" style={{ fontSize: 11, letterSpacing: 2 }}>акт II</Kicker>
        <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(214,180,112,0.3)' }} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Акт II: скоро" onPress={() => toast('Акт II откроется после семи эпизодов')} style={{ alignItems: 'center', marginTop: S.s2 }}>
        <Image source={ART.room['act-lock']} style={{ width: PAD * 0.8, height: PAD * 0.8, opacity: 0.55 }} resizeMode="contain" />
        <Txt style={{ fontFamily: F.serif, fontSize: 21, lineHeight: 25, color: C.cream, opacity: 0.6, marginTop: 6 }}>Скоро</Txt>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginTop: 2 }}>откроется после семи эпизодов</Txt>
      </Pressable>
      <Meta style={{ fontSize: 13, textAlign: 'center' }}>{s.p.keys ? `Ключей: ${s.p.keys}. Новые эпизоды открываются по одному.` : 'Ключи — в Сокровищнице.'}</Meta>
    </Screen>
  );
}
