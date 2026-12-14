/** Онбординг v1.1 (О1–О9) и обучение на карте 0 (Т1–Т5) */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { C, COMPACT, F, HC, HOUSE_THEME, R, S, T, TINY, type HouseId } from '../theme';
import { ART, HERO } from '../assets';
import { HOUSES, ORDER, T4 } from '../content/houses';
import { Q1, Q2, WEATHER } from '../content/onboarding';
import { itemName } from '../content/text';
import { go, set, useStore } from '../state/store';
import { RULES } from '../platform';
import {
  Bubble, Button, Button2, Chip, Chips, Field, Kicker, Meta, Option, Pill, Rich, Row, Screen, Spacer, Stage, TextBtn, Top, Txt, g, toast,
} from '../ui/kit';
import { Apple, Check, Google } from '../ui/icons';
import { authReady, signInGoogle } from '../state/auth';
import { CardBack, Compass, Deck, Hourglass, WeatherIcon } from '../objects/svg';
import { LiveSky } from '../objects/sky';
import { Constellation } from '../objects/constellation';
import { HeroDeck } from '../objects/herodeck';
import { LiveBackpack } from '../objects/backpack';
import { LivePathBook } from '../objects/pathbook';
import { LiveMark } from '../objects/livemark';
import { Floaty, LiveFlower, LiveHero } from '../ui/hero';

const useAuto = (ms: number, fn: () => void) => { useEffect(() => { const t = setTimeout(fn, ms); return () => clearTimeout(t); }, []); }; // eslint-disable-line react-hooks/exhaustive-deps
const native = Platform.OS !== 'web';

function Pulse({ children }: { children: React.ReactNode }) {
  const a = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1.04, duration: 700, useNativeDriver: native }),
      Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: native }),
    ]));
    l.start(); return () => l.stop();
  }, [a]);
  return <Animated.View style={{ transform: [{ scale: a }] }}>{children}</Animated.View>;
}

/** Мобильный браузер на низком экране: предмет уменьшается вместе с местом, которое он занимает */
function Shrink({ k, w, h, children }: { k: number; w: number; h: number; children: React.ReactNode }) {
  if (k >= 1) return <>{children}</>;
  return (
    <View style={{ width: w * k, height: h * k }}>
      <View style={{ width: w, height: h, transformOrigin: 'left top', transform: [{ scale: k }] }}>{children}</View>
    </View>
  );
}
const SK = TINY ? 0.7 : COMPACT ? 0.82 : 1;

/** Реплика героя печатается по 25 мс на символ; тап — сразу целиком */
export function Typed({ text, style }: { text: string; style?: object }) {
  const [n, setN] = useState(0);
  useEffect(() => { if (n >= text.length) return; const t = setTimeout(() => setN((x) => Math.min(text.length, x + 2)), 25); return () => clearTimeout(t); }, [n, text]);
  return (
    <Pressable onPress={() => setN(text.length)}>
      <Txt style={[T.body, style]}>{text.slice(0, n)}{n < text.length ? <Txt style={{ color: C.coral }}>▍</Txt> : null}</Txt>
    </Pressable>
  );
}

export function O1() {
  const s = useStore();
  const next = () => go(s.onbDone ? { tab: 'ya', scr: 'table' } : { scr: 'o2' });
  /* живой знак рисуется ~3 с, после него — первый экран.
     В вебе знак уже нарисовала заставка страницы — сразу дальше, без повтора */
  const splash = useRef(typeof document !== 'undefined' && !!document.getElementById('obitel-splash')).current;
  useEffect(() => { if (splash) next(); }, []);
  useAuto(3400, next);
  const { width } = useWindowDimensions();
  return (
    <Screen scroll={false} center>
      <Pressable onPress={next} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.s4 }}>
        <LiveMark size={Math.min(220, Math.min(width, 440) * 0.55)} />
        <Kicker color={C.text2}>7 фракций · 42 карты</Kicker>
      </Pressable>
    </Screen>
  );
}

export function O2() {
  const { width } = useWindowDimensions();
  const txt = useRef(new Animated.Value(0)).current;
  const show = () => Animated.timing(txt, { toValue: 1, duration: 600, useNativeDriver: native }).start();
  return (
    <Screen scroll={false} foot={<Button title="Начать путь" onPress={() => go({ scr: 'o3' })} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 8 }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {ART.cover ? <HeroDeck w={Math.min(236, Math.min(width, 440) - 110)} onShown={show} /> : <View style={{ transform: [{ rotate: '-4deg' }, { scale: 1.4 }] }}><CardBack /></View>}
        </View>
        <Animated.View style={{ opacity: ART.cover ? txt : 1, transform: [{ translateY: txt.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
          <Rich s="Обитель — игра, в которой ты узнаёшь <em>себя</em> и находишь своих людей" style={[T.question, { textAlign: 'center' }]} />
        </Animated.View>
      </View>
    </Screen>
  );
}

export function O3() {
  const s = useStore();
  const idx = s.o.q1 == null ? null : Q1.findIndex((x) => x.key === s.o.q1);
  return (
    <Screen foot={<TextBtn title="пропустить" onPress={() => { set((x) => { x.o.q1 = null; }); go({ scr: 'o4' }); }} />}>
      <Top back={() => go({ scr: 'o2' })} prog={[4, 1]} />
      <Pill>1 из 4 · компас</Pill>
      <Stage h={180 * SK}><Shrink k={SK} w={180} h={180}><Compass i={idx} /></Shrink></Stage>
      <Rich s="Что привело тебя в <em>Обитель</em>?" style={T.question} />
      <View style={{ gap: S.s2 }}>
        {Q1.map((q) => (
          <Option key={q.key} title={q.text} on={s.o.q1 === q.key} onPress={() => { set((x) => { x.o.q1 = q.key; }); setTimeout(() => go({ scr: 'o4' }), 450); }} />
        ))}
      </View>
      <Meta>Тап по ответу — сразу дальше.</Meta>
    </Screen>
  );
}

export function O4() {
  const s = useStore();
  const v = s.o.q2;
  const [w, setW] = useState(300);
  const setV = (n: number) => set((x) => { x.o.q2 = Math.max(1, Math.min(5, n)); });
  const fromX = (x: number) => setV(Math.round((x / Math.max(1, w)) * 4) + 1);
  return (
    <Screen foot={<><Button title="Дальше" onPress={() => go({ scr: 'o5' })} /><TextBtn title="пропустить" onPress={() => go({ scr: 'o5' })} /></>}>
      <Top back={() => go({ scr: 'o3' })} prog={[4, 2]} />
      <Pill>2 из 4 · время</Pill>
      <Stage h={180 * SK}><Shrink k={SK} w={180} h={180}><Hourglass v={v} /></Shrink></Stage>
      <Rich s={'Сколько времени ты готов{а} посвящать <em>познанию себя</em>?'} style={T.questionSm} />
      <View style={{ alignItems: 'center', gap: S.s2 }}>
        <Txt style={[T.display, { fontSize: 36 }]}>{Q2[v - 1][0]}</Txt>
        <Meta>{Q2[v - 1][1]}</Meta>
      </View>
      {/* ползунок на 5 делений: тянется пальцем и нажимается, одинаково на всех платформах */}
      <View accessibilityRole="adjustable" accessibilityValue={{ min: 1, max: 5, now: v, text: Q2[v - 1][0] }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => setV(v + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => fromX(e.nativeEvent.locationX)} onResponderMove={(e) => fromX(e.nativeEvent.locationX)}
        style={{ height: 44, marginHorizontal: 6, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: 'rgba(246,234,214,0.16)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, height: 4, borderRadius: 2, backgroundColor: C.peach, width: ((v - 1) / 4) * w }} />
        {[0, 1, 2, 3, 4].map((i) => <View pointerEvents="none" key={i} style={{ position: 'absolute', left: (i / 4) * w - 4, width: 8, height: 8, borderRadius: 4, backgroundColor: i < v ? C.peach : '#4a4640' }} />)}
        <View pointerEvents="none" style={{ position: 'absolute', left: ((v - 1) / 4) * w - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: C.peach, boxShadow: '0px 0px 0px 6px rgba(244,180,138,0.18)' }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Kicker color={C.text2}>искра</Kicker><Kicker color={C.text2}>погружение</Kicker></View>
    </Screen>
  );
}

export function O5() {
  const s = useStore();
  const i = s.o.q3 - 1;
  return (
    <Screen glow={WEATHER[i].glow} foot={<><Button title="Это про меня" onPress={() => go({ scr: 'o6' })} /><TextBtn title="пропустить" onPress={() => go({ scr: 'o6' })} /></>}>
      <Top back={() => go({ scr: 'o4' })} prog={[4, 3]} />
      <Pill>3 из 4 · погода</Pill>
      <Stage h={230}><LiveSky i={i} /></Stage>
      <Rich s="Какая погода у тебя внутри <em>прямо сейчас</em>?" style={T.questionSm} />
      <Txt style={[T.display, { fontSize: 36, textAlign: 'center' }]}>{WEATHER[i].name}</Txt>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {WEATHER.map((w, j) => (
          <Pressable key={w.name} accessibilityRole="button" accessibilityLabel={w.name} onPress={() => set((x) => { x.o.q3 = j + 1; })}
            style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: j === i ? C.peach : C.glassFill, borderWidth: 1, borderColor: j === i ? 'transparent' : C.glassRim, transform: [{ scale: j === i ? 1.12 : 1 }] }}>
            <WeatherIcon i={j} color={j === i ? C.night : C.cream} />
          </Pressable>
        ))}
      </View>
      <Meta style={{ textAlign: 'center' }}>Нажми на погоду — небо меняется вместе с тобой.</Meta>
    </Screen>
  );
}

export function O6() {
  const s = useStore();
  const gd = s.o.guide;
  return (
    <Screen foot={<Button title="Это я" disabled={!gd} onPress={() => go({ scr: 'o7' })} />}>
      <Top back={() => go({ scr: 'o5' })} prog={[4, 4]} />
      <Pill>4 из 4 · созвездие</Pill>
      <Rich s="С кем ты себя ассоциируешь <em>больше всего</em>?" style={T.questionSm} />
      <Constellation sel={gd} onPick={(h) => set((x) => { x.o.guide = h; })} />
      <Meta style={{ textAlign: 'center' }}>Нажми на цветок. Нажми мимо — вернуться.</Meta>
    </Screen>
  );
}

export function O7() {
  const s = useStore();
  const toks = [0, 1, 2, 3];
  const gh = (s.o.guide || 'zen') as HouseId;
  const a = useRef(toks.map(() => new Animated.Value(0))).current;
  useEffect(() => { Animated.stagger(220, a.map((v) => Animated.timing(v, { toValue: 1, duration: 1000, useNativeDriver: native }))).start(); }, [a]);
  const start = [[0, 0], [192, 0], [0, 192], [192, 192]];
  return (
    <Screen foot={<Button title="Войти в Обитель" onPress={() => go({ scr: 'o8' })} />}>
      <Spacer />
      <Stage h={240}>
        <View style={{ width: 240, height: 240 }}>
          <View style={{ position: 'absolute', left: 20, top: 20 }}><LiveMark size={200} word={false} /></View>
          {toks.map((t, i) => (
            <Animated.View key={i} style={{
              position: 'absolute', left: start[i][0], top: start[i][1], width: 48, height: 48, borderRadius: 24, backgroundColor: C.surface200, alignItems: 'center', justifyContent: 'center',
              opacity: a[i].interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 0] }),
              transform: [{ translateX: a[i].interpolate({ inputRange: [0, 1], outputRange: [0, 96 - start[i][0]] }) }, { translateY: a[i].interpolate({ inputRange: [0, 1], outputRange: [0, 96 - start[i][1]] }) }],
            }}>
              {t === 0 ? <View style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: C.coral, transform: [{ rotate: '35deg' }] }} /> : null}
              {t === 1 ? <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: C.peach }} /> : null}
              {t === 2 ? <WeatherIcon i={s.o.q3 - 1} /> : null}
              {t === 3 ? <Image source={HERO[gh].fl} style={{ width: 28, height: 32 }} resizeMode="contain" /> : null}
            </Animated.View>
          ))}
        </View>
      </Stage>
      <Rich s="Твои ответы достигли <em>Обители</em>" style={[T.question, { textAlign: 'center' }]} />
      <Txt style={{ fontFamily: F.serifMedium, fontSize: 18, lineHeight: 24, color: C.text2, textAlign: 'center' }}>Твой проводник по игре выбран.</Txt>
      <Spacer />
    </Screen>
  );
}

export function O8() {
  const s = useStore();
  const h = (s.o.guide || 'zen') as HouseId;
  const t = HOUSE_THEME[h];
  const { width, height } = useWindowDimensions();
  /* сцена растёт вместе с экраном, чтобы внизу не оставалось пустоты */
  const stage = ART.full[h] ? Math.max(COMPACT ? 300 : 440, Math.min(720, height - 330)) : 340;
  const heroW = Math.min(Math.min(width, 440) * 0.58, 260);
  return (
    <Screen house={h} foot={<Button title="Продолжить" onPress={() => go({ scr: 'o9' })} />}>
      <Top back={() => go({ scr: 'o6' })} kick="твой проводник" kickColor={t.label} />
      <View style={{ height: stage, marginHorizontal: -S.s6 }}>
        <LiveHero h={h} height={stage - 10} maxWidth={Math.max(175, heroW)} style={{ position: 'absolute', left: ART.full[h] ? 4 : 12, bottom: 0 }} />
        <LiveFlower h={h} w={96} hgt={124} style={{ position: 'absolute', right: S.s6, bottom: 4 }} />
        <Floaty delay={450} style={{ position: 'absolute', right: S.s6, top: 24, width: ART.full[h] ? '48%' : '56%' }}>
          <View style={{ backgroundColor: t.s2, borderRadius: R.md, padding: S.s4, gap: 4 }}>
            <Kicker color={t.label}>{HOUSES[h].full}</Kicker>
            <Typed text={g(HOUSES[h].guide)} />
          </View>
        </Floaty>
      </View>
      <View style={{ gap: S.s2 }}>
        <Txt style={T.display}>{HOUSES[h].full}</Txt>
        <Pill house>фракция {HOUSES[h].full}</Pill>
      </View>
    </Screen>
  );
}

export function O9() {
  const order = RULES.signIn();
  const gh = (useStore().o.guide || 'zen') as HouseId;
  const { width, height } = useWindowDimensions();
  const bw = Math.round(Math.max(COMPACT ? 92 : 130, Math.min(Math.min(width, 440) * 0.46, (height - 560) / 1.3, 190)));
  const [busy, setBusy] = useState<'apple' | 'google' | null>(null);
  const login = async (k: 'apple' | 'google') => {
    if (k === 'apple' || !authReady()) { toast('Вход подключим с аккаунтами — пока путь сохраняется на этом устройстве'); setTimeout(() => go({ scr: 't1' }), 1400); return; }
    setBusy(k);
    try {
      const r = await signInGoogle();
      if (r === 'cancel') toast('Вход отменён — можно позже, в профиле');
      /* 'ok' и возврат со страницы Google переводят дальше сами (setAccount) */
    } catch { toast('Не получилось войти. Проверь интернет и попробуй ещё раз'); }
    finally { setBusy(null); }
  };
  const btn = (k: 'apple' | 'google', primary: boolean) => {
    const title = busy === k ? 'Входим…' : k === 'apple' ? 'Продолжить с Apple' : 'Продолжить с Google';
    const Ic = k === 'apple' ? Apple : Google;
    const on = () => { if (!busy) login(k); };
    return primary ? <Button key={k} title={title} icon={<Ic color={C.night} />} onPress={on} /> : <Button2 key={k} title={title} icon={<Ic color={C.cream} />} onPress={on} />;
  };
  return (
    <Screen foot={<>
      {order.map((k, i) => btn(k, i === 0))}
      <TextBtn title="позже" onPress={() => go({ scr: 't1' })} />
      {TINY ? null : <Meta style={{ fontSize: 12, textAlign: 'center' }}>Мы не пишем от твоего имени и не читаем почту.</Meta>}
    </>}>
      <Top back={() => go({ scr: 'o8' })} />
      <Pill>книга пути</Pill>
      <Spacer />
      <Stage h={bw * 1.3 + (COMPACT ? 40 : 70)}><LivePathBook w={bw} /></Stage>
      <Rich s="Сохрани свой <em>путь</em>" style={[T.question, { textAlign: 'center', fontSize: COMPACT ? 28 : 34, lineHeight: COMPACT ? 32 : 40 }]} accent={{ fontSize: COMPACT ? 28 : 34 }} />
      <View style={{ gap: TINY ? 3 : 8, alignSelf: 'center' }}>
        {['ответы и инсайты', 'открытые карты', `проводник ${HOUSES[gh].full}`].map((t, i) => (
          <Floaty key={t} delay={900 + i * 180}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,180,138,0.16)' }}><Check size={12} color={C.peach} /></View>
              <Txt style={{ fontSize: 16, lineHeight: 22, color: C.cream }}>{t}</Txt>
            </View>
          </Floaty>
        ))}
      </View>
      {COMPACT ? null : <Meta style={{ fontSize: 14, textAlign: 'center' }}>будут ждать тебя на любом устройстве</Meta>}
      <Spacer />
    </Screen>
  );
}

export function T1() {
  const { width, height } = useWindowDimensions();
  /* колода крупно: почти половина ширины экрана, но с запасом по высоте */
  const dw = Math.round(Math.max(132, Math.min(Math.min(width, 440) * 0.5, (height - 360) / 1.5, 210)));
  return (
    <Screen>
      <Kicker color={C.text2} center>обитель · обучение</Kicker>
      <Spacer />
      <Stage h={dw * 1.5 + 60}><Pressable accessibilityRole="button" accessibilityLabel="Коснуться колоды" onPress={() => go({ scr: 't2' })}><Pulse><Deck w={dw} /></Pulse></Pressable></Stage>
      <Rich s="Коснись <em>колоды</em>" style={[T.question, { textAlign: 'center', fontSize: 40, lineHeight: 46 }]} accent={{ fontSize: 40 }} />
      <Meta style={{ textAlign: 'center', fontSize: 18, lineHeight: 24 }}>карты ждут тебя</Meta>
      <Spacer />
    </Screen>
  );
}

/** Лицо пробной карты, пока нет своей картинки t0-<дом>: иллюстрация проводника из колоды, где он «в начале пути» */
const T0_CARD: Record<string, string> = { zen: '02', ever: '14', prisma: '15', tech: '27', virgilia: '30', fenix: '40', toxic: '24' };

export function T2() {
  const s = useStore();
  const gd = s.o.guide || 'zen';
  const t0 = ART.t0[gd] || ART.cards[T0_CARD[gd]];
  const a = useRef(new Animated.Value(0)).current;
  const [face, setFace] = useState(false);
  const { width, height } = useWindowDimensions();
  /* веер крупно: карта примерно на 45% ширины экрана */
  const k = Math.max(1, Math.min((Math.min(width, 440) * 0.45) / 132, (height - 320) / 230, 1.9));
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: native }).start();
    const t1 = setTimeout(() => setFace(true), 1200);
    const t2 = setTimeout(() => go({ scr: 't3' }), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [a]);
  return (
    <Screen>
      <Pressable onPress={() => go({ scr: 't3' })} style={{ flex: 1, gap: S.s6 }}>
        <Kicker color={C.text2} center>обитель · обучение</Kicker>
        <Spacer />
        <Stage h={230 * k + 70}>
          <View style={{ width: 160 * k, height: 230 * k }}>
          <View style={{ width: 160, height: 230, transformOrigin: 'left top', transform: [{ scale: k }] }}>
            <Animated.View style={{ position: 'absolute', left: 14, top: 17, transform: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-20deg'] }) }, { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, -30] }) }] }}><CardBack /></Animated.View>
            <Animated.View style={{ position: 'absolute', left: 14, top: 17, transform: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '20deg'] }) }, { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) }] }}><CardBack /></Animated.View>
            {face ? (
              <View style={{ position: 'absolute', left: 14, top: 17, width: 132, height: 196, borderRadius: 18, backgroundColor: C.surface200, alignItems: 'center', justifyContent: t0 ? 'flex-end' : 'center', paddingBottom: t0 ? 14 : 0, gap: 2, overflow: 'hidden', boxShadow: '0px 14px 30px rgba(0,0,0,0.5)' }}>
                {t0 ? <><Image source={t0} resizeMode="cover" style={{ position: 'absolute', left: 0, top: 0, width: 132, height: 196 }} /><View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, backgroundColor: 'rgba(10,8,8,0.55)' }} /></> : null}
                <View pointerEvents="none" style={{ position: 'absolute', left: 6, right: 6, top: 6, bottom: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(201,168,106,0.55)' }} />
                <Kicker color={C.text2} style={{ fontSize: 9, letterSpacing: 1.4 }}>карта обучения</Kicker>
                <Txt style={{ fontFamily: F.serif, fontSize: t0 ? 44 : 72, lineHeight: t0 ? 46 : 76 }}>0</Txt>
                <Txt style={T.title}>Начало</Txt>
              </View>
            ) : <View style={{ position: 'absolute', left: 14, top: 17 }}><CardBack /></View>}
          </View>
          </View>
        </Stage>
        <Spacer />
      </Pressable>
    </Screen>
  );
}

export function T3() {
  const s = useStore();
  const v = s.o.card0;
  const fill = (c: string) => set((x) => { x.o.card0 = c; });
  return (
    <Screen foot={<Button title="Ответить" disabled={v.trim().length < 3} onPress={() => go({ scr: 't31' })} />}>
      <Top kick="карта 0 · начало" kickColor={C.peach} />
      <Stage h={0}><Shrink k={SK} w={260} h={236}><LiveBackpack item={v.trim().length >= 3 ? itemName(v) : undefined} /></Shrink></Stage>
      <Txt style={[T.body, { fontSize: 15, lineHeight: 21, color: C.text2 }]}>Впереди долгий путь. В рюкзаке уже есть еда, вода, тёплая одежда и всё, что нужно для похода. Осталось место только для одной вещи — той, что важна именно тебе.</Txt>
      <Rich s="Какую одну вещь ты возьмёшь в дорогу? <em>Опиши</em> её." style={T.questionSm} />
      <Field label="беру с собой:" value={v} max={200} placeholder="одна вещь · своими словами" onChange={(t) => set((x) => { x.o.card0 = t; })} />
      <View style={{ gap: S.s2 }}><Meta>или выбери:</Meta><Chips>{['фото близких', 'талисман', 'блокнот'].map((c) => <Chip key={c} title={c} onPress={() => fill(c)} />)}</Chips></View>
    </Screen>
  );
}

export function T31() {
  const s = useStore();
  useAuto(1700, () => go({ scr: 't4' }));
  return (
    <Screen>
      <Spacer />
      <Stage h={COMPACT ? 0 : 200}><Shrink k={SK} w={260} h={236}><LiveBackpack still item={itemName(s.o.card0)} /></Shrink></Stage>
      <Rich s="Вещь в <em>рюкзаке</em>." style={[T.question, { textAlign: 'center' }]} />
      <Meta style={{ textAlign: 'center' }}>Рюкзак застёгивается — путь собран.</Meta>
      <Spacer />
    </Screen>
  );
}

export function T4s() {
  const s = useStore();
  const h = (s.o.guide || 'zen') as HouseId;
  const t = HOUSE_THEME[h];
  const n = itemName(s.o.card0);
  const { width, height } = useWindowDimensions();
  const stage = ART.full[h] ? Math.max(COMPACT ? 200 : 340, Math.min(640, height - 440)) : 260;
  const heroW = Math.min(Math.min(width, 440) * 0.55, 240);
  return (
    <Screen house={h} foot={<Button title="Дальше" onPress={() => go({ scr: 't5' })} />}>
      <Row style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Kicker style={{ fontSize: 11 }}>карта 0 · твой ответ</Kicker><Check size={14} color={C.peach} /></View>
        <Txt style={[T.answerInline]}>{s.o.card0}</Txt>
      </Row>
      <View style={{ height: stage, marginHorizontal: -S.s6 }}>
        <LiveHero h={h} height={stage - 10} maxWidth={Math.max(175, heroW)} style={{ position: 'absolute', left: ART.full[h] ? 20 : 12, bottom: 0 }} />
        <LiveFlower h={h} w={84} hgt={110} style={{ position: 'absolute', right: S.s6, bottom: 4 }} />
        <Floaty delay={500} style={{ position: 'absolute', right: 32, top: 40, width: 140 }}>
          <View style={{ padding: 12, borderRadius: R.md, backgroundColor: t.s2, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244,180,138,0.25)' }}>
            <Kicker color={C.text2} style={{ fontSize: 9 }}>предмет</Kicker>
            <Txt style={{ fontFamily: F.hand, fontSize: 22, lineHeight: 24, textAlign: 'center' }}>{n}</Txt>
          </View>
        </Floaty>
      </View>
      <Floaty delay={800}><Bubble h={h} text={g(T4[h](n)) + ' В Обители это пригодится: здесь каждый ответ — новая страница.'} /></Floaty>
    </Screen>
  );
}

export function T5() {
  const s = useStore();
  const h = (s.o.guide || 'zen') as HouseId;
  const { width, height } = useWindowDimensions();
  const dw = Math.round(Math.max(COMPACT ? 104 : 132, Math.min(Math.min(width, 440) * 0.5, (height - 470) / 1.5, 210)));
  return (
    <Screen house={h} foot={<Button title="Начать игру" onPress={() => set((x) => { x.onbDone = true; x.v = { tab: 'ya', scr: 'table' }; })} />}>
      <Txt style={[T.display, { fontSize: 32 }]}>{HOUSES[h].full}</Txt>
      <Bubble h={h} text={g("Ты {прошёл|прошла} первую карту. Ты готов{а} продолжить свой путь — колода из 42 карт открыта. Я буду рядом.")} />
      <Spacer />
      <Stage h={dw * 1.5 + 50}><Pulse><Deck w={dw} /></Pulse></Stage>
      <View style={{ alignItems: 'center', gap: S.s2 }}>
        <Txt style={T.display}>42 карты</Txt>
        <Kicker color={C.text2}>колода открыта · обучение пройдено</Kicker>
      </View>
      <Spacer />
    </Screen>
  );
}
