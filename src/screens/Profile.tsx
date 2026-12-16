/** Профиль: ты (фото, имя, обращение) · игра (проводник, ритм) · сторис · сброс. Валюта — на отдельном экране «Кошелёк» */
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { HOUSES } from '../content/houses';
import { HERO } from '../assets';
import { Q2 } from '../content/onboarding';
import { get, go, resetAll, set, useStore } from '../state/store';
import { Treasure } from '../objects/treasure';
import { Floaty } from '../ui/hero';
import { pickAvatar } from '../state/avatar';
import { authReady, signInGoogle, signOut } from '../state/auth';
import { RULES } from '../platform';
import { Avatar, Button, Button2, Field, Head, Keys, Kicker, Meta, Row, Screen, TextBtn, Top, Txt, toast } from '../ui/kit';
import { Check, ChevronRight, Crystal, Google, Key, Pencil, Plus } from '../ui/icons';
import { plural } from '../content/text';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ gap: S.s2 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>{title}</Kicker>
      <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(201,168,106,0.28)' }} />
    </View>
    {children}
  </View>
);

/** Переключатель из 2–3 вариантов одной плашкой: подсветка плавно переезжает к выбранному */
function Segment<K extends string>({ items, on, onPick }: { items: readonly (readonly [K, string])[]; on: K; onPick: (k: K) => void }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, items.findIndex(([k]) => k === on));
  const x = React.useRef(new Animated.Value(idx)).current;
  useEffect(() => { Animated.spring(x, { toValue: idx, friction: 8, tension: 90, useNativeDriver: Platform.OS !== 'web' }).start(); }, [idx]);
  const cw = w ? (w - 8 - (items.length - 1) * 4) / items.length : 0;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', padding: 4, gap: 4, borderRadius: R.pill, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: C.glassRim }}>
      {cw ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 4, top: 4, bottom: 4, width: cw, borderRadius: R.pill, backgroundColor: C.peach,
          boxShadow: '0px 4px 14px rgba(244,180,138,0.35)', transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, cw + 4] }) }] }} />
      ) : null}
      {items.map(([k, l]) => (
        <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on === k }} onPress={() => onPick(k)}
          style={{ flex: 1, height: 38, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: !cw && on === k ? C.peach : 'transparent' }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 13, color: on === k ? C.night : C.text2 }}>{l}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

/** Безликий аватар по умолчанию: ночь, тёплое свечение, кремовый силуэт в капюшоне без лица, золотые искры */
function Faceless({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="fl-bg" cx="50%" cy="38%" r="70%">
          <Stop offset="0" stopColor="#5a2a2c" /><Stop offset="0.55" stopColor="#2a1014" /><Stop offset="1" stopColor="#140708" />
        </RadialGradient>
        <RadialGradient id="fl-glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#f4b48a" stopOpacity="0.45" /><Stop offset="1" stopColor="#f4b48a" stopOpacity="0" />
        </RadialGradient>
        <SvgLinear id="fl-body" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fff1dc" /><Stop offset="0.55" stopColor="#e9d6ba" /><Stop offset="1" stopColor="#b99a7c" />
        </SvgLinear>
        <RadialGradient id="fl-face" cx="50%" cy="42%" r="55%">
          <Stop offset="0" stopColor="#2a1214" stopOpacity="0.75" /><Stop offset="0.7" stopColor="#5a3430" stopOpacity="0.35" /><Stop offset="1" stopColor="#a88a70" stopOpacity="0" />
        </RadialGradient>
        <SvgLinear id="fl-rim" x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0" stopColor="#f4b48a" stopOpacity="0.9" /><Stop offset="0.35" stopColor="#f4b48a" stopOpacity="0" />
        </SvgLinear>
      </Defs>
      <Rect width="100" height="100" fill="url(#fl-bg)" />
      <Circle cx="50" cy="40" r="34" fill="url(#fl-glow)" />
      {/* плечи и капюшон */}
      <Path d="M14 100 C16 78 30 68 50 68 C70 68 84 78 86 100 Z" fill="url(#fl-body)" />
      <Path d="M30 52 C28 30 38 18 50 18 C62 18 72 30 70 52 C69 62 62 70 50 71 C38 70 31 62 30 52 Z" fill="url(#fl-body)" />
      {/* тень внутри капюшона: лица нет, только мягкий овал */}
      <Path d="M37 47 C37 34 43 27 50 27 C57 27 63 34 63 47 C63 58 57 64 50 64 C43 64 37 58 37 47 Z" fill="url(#fl-face)" />
      {/* тёплый контровой свет справа */}
      <Path d="M30 52 C28 30 38 18 50 18 C62 18 72 30 70 52 C69 62 62 70 50 71 C38 70 31 62 30 52 Z M14 100 C16 78 30 68 50 68 C70 68 84 78 86 100 Z" fill="url(#fl-rim)" />
      {[[22, 26, 1.2], [78, 22, 1], [84, 46, 0.9], [18, 50, 0.8], [70, 12, 0.7]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#ffd98a" opacity={0.85} />)}
    </Svg>
  );
}

/** Аватар игрока: своё фото или проводник; тап — выбрать фото */
function MyPhoto({ photo, guide, size = 96 }: { photo?: string; guide: HouseId; size?: number }) {
  const [busy, setBusy] = useState(false);
  const pick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const uri = await pickAvatar();
      if (uri) { set((x) => { x.p.photo = uri; }); toast('Фото обновлено'); }
    } catch { toast('Не получилось открыть фото — попробуй другое'); }
    setBusy(false);
  };
  const t = HOUSE_THEME[guide];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={photo ? 'Сменить фото' : 'Добавить фото'} onPress={pick} style={{ width: size, height: size }}>
      <PhotoRing size={size} color={t.accent} />
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: photo ? C.peach : 'rgba(244,180,138,0.55)', backgroundColor: '#140708', opacity: busy ? 0.6 : 1 }}>
        {photo ? <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Faceless size={size - 4} />}
      </View>
      <View style={{ position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.night }}>
        {photo ? <Pencil size={14} color={C.night} /> : <Plus size={16} color={C.night} />}
      </View>
    </Pressable>
  );
}

/** Светящееся кольцо цвета проводника вокруг фото: медленно дышит */
function PhotoRing({ size, color }: { size: number; color: string }) {
  const v = React.useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const nat = Platform.OS !== 'web', e = Easing.inOut(Easing.sin);
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1800, easing: e, useNativeDriver: nat }),
      Animated.timing(v, { toValue: 0, duration: 1800, easing: e, useNativeDriver: nat }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  const r = size + 14;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -7, top: -7, width: r, height: r, borderRadius: r / 2, borderWidth: 1.5, borderColor: color,
      boxShadow: `0px 0px 24px 4px ${color}`, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.85] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.03] }) }] }} />
  );
}

/** Аккаунт: вход через Google сохраняет путь. Выход — с подтверждением, путь остаётся на устройстве */
function Account() {
  const s = useStore();
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  const acc = s.p.acc;
  const login = async () => {
    if (busy) return;
    if (!authReady()) { toast('Вход подключим с аккаунтами — пока путь сохраняется на этом устройстве'); return; }
    setBusy(true);
    try { const r = await signInGoogle(); if (r === 'cancel') toast('Вход отменён'); }
    catch { toast('Не получилось войти. Проверь интернет и попробуй ещё раз'); }
    finally { setBusy(false); }
  };
  const logout = async () => {
    setBusy(true);
    try { await signOut(); } catch { /* без сети — всё равно выходим на устройстве */ }
    set((x) => { delete x.p.acc; });
    setBusy(false); setAsk(false);
    toast('Ты вышел из аккаунта. Путь остался на этом устройстве');
  };
  const card = { borderRadius: R.md, padding: S.s4, gap: S.s3, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: C.glassRim } as const;

  if (!acc) return (
    <Section title="аккаунт">
      <View style={card}>
        <Txt style={T.title}>Сохрани свой путь</Txt>
        <Meta>Войди, и ответы, карты и проводник будут ждать тебя на любом устройстве.</Meta>
        <Pressable accessibilityRole="button" accessibilityLabel="Войти через Google" onPress={login} disabled={busy}
          style={({ pressed }) => ({ height: 52, borderRadius: R.pill, backgroundColor: C.cream, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: busy ? 0.6 : pressed ? 0.85 : 1 })}>
          <Google color={C.night} />
          <Txt style={{ fontFamily: F.sansBold, fontSize: 15, color: C.night }}>{busy ? 'Открываем Google…' : 'Войти через Google'}</Txt>
        </Pressable>
      </View>
    </Section>
  );

  return (
    <Section title="аккаунт">
      <View style={card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3 }}>
          {acc.photo
            ? <Image source={{ uri: acc.photo }} style={{ width: 44, height: 44, borderRadius: 22 }} />
            : <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' }}><Google color={C.night} /></View>}
          <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
            <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>google</Kicker>
            <Txt style={T.title} numberOfLines={1}>{acc.name || 'Аккаунт'}</Txt>
          </View>
        </View>
        <Txt style={{ fontFamily: F.sans, fontSize: 14, color: C.cream }} numberOfLines={1}>{acc.email}</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Check size={14} color={C.peach} />
          <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2 }}>Путь сохранён в аккаунте Google</Txt>
        </View>
        <View style={{ height: 1, backgroundColor: C.glassRim }} />
        {ask ? (
          <View style={{ gap: S.s2 }}>
            <Meta>Выйти из аккаунта? Путь останется на этом устройстве, войти можно в любой момент.</Meta>
            <View style={{ flexDirection: 'row', gap: S.s2 }}>
              <Pressable accessibilityRole="button" onPress={() => setAsk(false)} style={{ flex: 1, height: 44, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.glassRim }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.cream }}>Остаться</Txt>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={logout} disabled={busy} style={{ flex: 1, height: 44, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,180,138,0.16)', opacity: busy ? 0.6 : 1 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.peach }}>{busy ? 'Выходим…' : 'Выйти'}</Txt>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setAsk(true)} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 14, color: C.text2 }}>Выйти из аккаунта</Txt>
          </Pressable>
        )}
      </View>
    </Section>
  );
}

export function Profile() {
  const s = useStore();
  const gd = (s.o.guide || 'zen') as HouseId;
  const t = HOUSE_THEME[gd];
  const reset = () => { if (!s.v.rs) { set((x) => { x.v.rs = true; }); return; } resetAll(); go({ scr: 'o1' }); };
  return (
    <Screen tabs="prof">
      <Head kick="профиль" title="Ты и <em>настройки</em>" right={<Keys />} />

      {/* ты */}
      <View style={{ borderRadius: R.lg, padding: S.s4, paddingTop: S.s6, gap: S.s4, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: C.glassRim, overflow: 'hidden' }}>
        {/* отсвет проводника сверху */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: -120, alignItems: 'center' }}>
          <Svg width={420} height={300}>
            <Defs><RadialGradient id="profGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={t.accent} stopOpacity={0.32} /><Stop offset="1" stopColor={t.accent} stopOpacity={0} />
            </RadialGradient></Defs>
            <Rect x={0} y={0} width={420} height={300} fill="url(#profGlow)" />
          </Svg>
        </View>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <MyPhoto photo={s.p.photo} guide={gd} size={116} />
          <View style={{ alignItems: 'center', gap: 4, marginTop: 6 }}>
            <Txt numberOfLines={1} style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: s.p.name ? C.cream : C.text2 }}>{s.p.name || 'Твоё имя'}</Txt>
            <Meta style={{ textAlign: 'center' }}>{s.p.photo ? 'Тапни фото, чтобы сменить' : 'Тапни, чтобы поставить своё фото'}</Meta>
            {s.p.photo ? (
              <Pressable accessibilityRole="button" onPress={() => set((x) => { x.p.photo = undefined; })} style={{ paddingVertical: 4 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 13, color: C.text2, textDecorationLine: 'underline' }}>убрать фото</Txt>
              </Pressable>
            ) : null}
          </View>
        </View>
        <Field label="как тебя зовут" multiline={false} max={24} placeholder="имя" value={s.p.name} onChange={(v) => set((x) => { x.p.name = v; })} />
        <Section title="обращение">
          <Segment items={[['m', 'он'], ['f', 'она'], ['n', 'не важно']] as const} on={s.p.g} onPick={(k) => set((x) => { x.p.g = k; })} />
        </Section>
      </View>

      {/* игра */}
      <Section title="в игре">
        <View style={{ borderRadius: R.md, padding: S.s4, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: t.s1, borderWidth: 1, borderColor: t.accent + '66', overflow: 'hidden' }}>
          <Image source={HERO[gd].fl} resizeMode="contain" style={{ position: 'absolute', right: 10, top: 8, bottom: 8, width: 64, opacity: 0.9 }} />
          <View style={{ borderRadius: 30, padding: 2, backgroundColor: t.accent }}><Avatar h={gd} size={52} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Kicker color={t.label} style={{ fontSize: 10, letterSpacing: 1.6 }}>проводник</Kicker>
            <Txt style={[T.title, { fontSize: 26, lineHeight: 30 }]}>{HOUSES[gd].full}</Txt>
            <Meta style={{ fontSize: 12 }}>{HOUSES[gd].name.toLowerCase() === HOUSES[gd].full.toLowerCase() ? '' : HOUSES[gd].name + ' · '}{HOUSES[gd].word}</Meta>
          </View>
        </View>
        <View style={{ borderRadius: R.md, padding: S.s4, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: C.glassRim }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,180,138,0.12)' }}>
            <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" fill="none" stroke={C.peach} strokeWidth={1.6} strokeLinecap="round" /></Svg>
          </View>
          <View style={{ flex: 1, gap: 2 }}><Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>ритм</Kicker><Txt style={[T.chip, { fontSize: 16 }]}>{Q2[s.o.q2 - 1][0]} · {Q2[s.o.q2 - 1][1]}</Txt></View>
        </View>
        {s.rooms.ktoya?.res ? (
          <View style={{ borderRadius: R.md, padding: S.s4, gap: 2, backgroundColor: 'rgba(214,180,112,0.08)', borderWidth: 1, borderColor: 'rgba(214,180,112,0.45)' }}>
            <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>имя на острове · эпизод «кто я?»</Kicker>
            <Txt style={[T.title, { fontSize: 24, lineHeight: 28, color: '#f3dfb0' }]}>{s.rooms.ktoya.res.name}</Txt>
            <Meta style={{ fontSize: 13 }}>метанавык {s.rooms.ktoya.res.meta} · похож{s.p.g === 'f' ? 'а' : s.p.g === 'n' ? '(а)' : ''} на {HOUSES[s.rooms.ktoya.res.like].full}</Meta>
          </View>
        ) : null}
      </Section>

      <Account />

      <Section title="настройки">
        <View style={{ borderRadius: R.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.04)', overflow: 'hidden' }}>
          <Opt icon="M4 10v4h3l5 4V6L7 10H4zm12-1a4 4 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11" title="Звук" note="В игре пока нет звуков. Настройка сработает, когда они появятся." on={s.p.opt?.sound !== false} onFlip={(v) => set((x) => { x.p.opt = { ...x.p.opt, sound: v }; })} />
          <Opt icon="M9 4h6v16H9zM5 8v8M19 8v8" title="Вибрация" note={Platform.OS === 'web' ? 'Отклик на нажатия. Работает в приложении на телефоне, в браузере её нет.' : 'Лёгкий отклик на нажатия и удержание.'} on={s.p.opt?.haptics !== false} onFlip={(v) => set((x) => { x.p.opt = { ...x.p.opt, haptics: v }; })} />
          <Opt last icon="M4 16l4-5 4 3 4-6 4 5M4 20h16" title="Живой фон" note="Медленный наезд камеры на картинках эпизодов. Выключи, если укачивает." on={s.p.opt?.motion !== false} onFlip={(v) => set((x) => { x.p.opt = { ...x.p.opt, motion: v }; })} />
        </View>
      </Section>

      <Section title="что видно в сторис">
        <Segment items={[['words', 'мои слова'], ['obj', 'только предмет']] as const} on={s.p.story} onPick={(k) => set((x) => { x.p.story = k; })} />
        <Meta>{s.p.story === 'words' ? 'В сторис попадут твои ответы на предмете.' : 'В сторис попадёт только предмет, без твоих слов.'}</Meta>
      </Section>

      <TextBtn title={s.v.rs ? 'нажми ещё раз — прогресс сотрётся' : 'начать заново'} onPress={reset} />
    </Screen>
  );
}

/** строка настройки: иконка, название с пояснением и переключатель */
function Opt({ icon, title, note, on, onFlip, last }: { icon: string; title: string; note: string; on: boolean; onFlip: (v: boolean) => void; last?: boolean }) {
  const a = React.useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.timing(a, { toValue: on ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(); }, [on, a]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={title} accessibilityState={{ checked: on }} onPress={() => onFlip(!on)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: S.s4, borderBottomWidth: last ? 0 : 1, borderBottomColor: 'rgba(255,255,255,0.08)' }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,180,138,0.12)' }}>
        <Svg width={22} height={22} viewBox="0 0 24 24"><Path d={icon} fill="none" stroke={on ? C.peach : C.text2} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={[T.chip, { fontSize: 16 }]}>{title}</Txt>
        <Meta style={{ fontSize: 12, lineHeight: 16 }}>{note}</Meta>
      </View>
      <Animated.View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: a.interpolate({ inputRange: [0, 1], outputRange: ['rgba(255,255,255,0.14)', C.peach] }) }}>
        <Animated.View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: on ? C.night : '#d8d2c8', transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />
      </Animated.View>
    </Pressable>
  );
}

/* Наборы. Цены «Горсти» и «Сундука» — заглушки, пока не утверждены (в iOS/Android цену покажет сам магазин).
   «Шкатулка» — первый набор со скидкой −50% на 30 минут с первого открытия кошелька (таймер честный, не сбрасывается). */
const CUR = '€';
const MINS = 30;
const PACKS = [
  { id: 'pinch', name: 'Горсть', sub: 'попробовать', crystals: 3, keys: 1, price: 5 },
  { id: 'box', name: 'Шкатулка проводника', sub: 'первый набор', crystals: 10, keys: 3, price: 20, sale: 10 },
  { id: 'chest', name: 'Сундук', sub: 'на всю колоду', crystals: 30, keys: 7, price: 45 },
] as const;
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));

/** Кошелёк-витрина (логика пейволла): крупная скидка + сокровище, цена за инсайт, что входит,
 *  три набора с выбором (по умолчанию шкатулка), что откроется, большая кнопка, крестик */
export function Wallet() {
  const s = useStore();
  const tab = s.v.tab || 'ya';
  const back = () => go({ tab, scr: tab === 'ya' ? 'table' : tab === 'hist' ? 'hist' : tab === 'ins' ? 'shelf' : 'prof' });
  const gh = (s.o.guide || 'zen') as HouseId;
  const [now, setNow] = useState(Date.now());
  const [pick, setPick] = useState<string>('box');
  const [open, setOpen] = useState(true);
  useEffect(() => { if (!get().p.offerAt) set((x) => { x.p.offerAt = Date.now(); }); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, (s.p.offerAt || now) + MINS * 60000 - now);
  const sale = left > 0;
  const mm = String(Math.floor(left / 60000)).padStart(2, '0'), ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  const cost = (p: (typeof PACKS)[number]) => ('sale' in p && sale ? p.sale : p.price);
  const sel = PACKS.find((p) => p.id === pick)!;
  const box = PACKS[1];
  const perInsight = fmt(cost(box) / box.crystals);
  const buy = () => toast('Оплата появится вместе с магазином — скоро');
  const { width } = useWindowDimensions();
  const tw = Math.min(Math.min(width, 440) * 0.42, 170);
  const close = (
    <Pressable accessibilityRole="button" accessibilityLabel="Закрыть" onPress={back} hitSlop={10}
      style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: C.glassRim }}>
      <Svg width={16} height={16} viewBox="0 0 16 16"><Path d="M3 3l10 10M13 3L3 13" stroke={C.cream} strokeWidth={1.8} strokeLinecap="round" /></Svg>
    </Pressable>
  );
  return (
    <Screen tabs={tab} foot={<>
      <Button title={`Забрать за ${fmt(cost(sel))} ${CUR}`} icon={<Crystal size={18} color={C.night} />} onPress={buy} />
      <Meta style={{ fontSize: 12, textAlign: 'center' }}>разовая покупка · без подписки и автосписаний</Meta>
    </>}>
      {/* шапка: крупная скидка слева, сокровище справа, крестик */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', minHeight: tw * 0.72 }}>
        <View style={{ flex: 1, paddingTop: 8 }}>
          {sale ? (
            <>
              <Txt style={{ fontFamily: F.serif, fontSize: 84, lineHeight: 84, color: C.peach }}>−50%</Txt>
              <Txt style={{ fontFamily: F.serifItalic, fontSize: 26, lineHeight: 30, color: C.cream }}>на первую шкатулку</Txt>
            </>
          ) : (
            <Txt style={{ fontFamily: F.serif, fontSize: 44, lineHeight: 48, color: C.cream, marginTop: 20 }}>Сокровищница</Txt>
          )}
        </View>
        <View style={{ position: 'absolute', right: 30, top: 22 }}><Treasure w={tw} tint={HOUSE_THEME[gh].accent} /></View>
        <View style={{ position: 'absolute', right: 0, top: 0 }}>{close}</View>
      </View>
      {/* цена за единицу + пояснение + таймер */}
      <View style={{ gap: 6, alignItems: 'center' }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 22, lineHeight: 28, textAlign: 'center' }}>Всего {perInsight} {CUR} за инсайт о себе</Txt>
        <Meta style={{ textAlign: 'center', fontSize: 14, lineHeight: 20 }}>Кристаллы открывают разборы твоих ответов, ключи — эпизоды Истории. Твой баланс: {s.p.crystals} {plural(s.p.crystals, 'кристалл', 'кристалла', 'кристаллов')} · {s.p.keys} {plural(s.p.keys, 'ключ', 'ключа', 'ключей')}.</Meta>
        {sale ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 34, borderRadius: 17, backgroundColor: 'rgba(234,106,60,0.14)', borderWidth: 1, borderColor: 'rgba(234,106,60,0.4)' }}>
            <Meta style={{ fontSize: 13, color: C.peach }}>скидка сгорит через</Meta>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 16, lineHeight: 20, color: C.cream, fontVariant: ['tabular-nums'] }}>{mm}:{ss}</Txt>
          </View>
        ) : null}
      </View>
      {/* что входит */}
      <Pressable onPress={() => setOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <Meta style={{ fontSize: 14 }}>что входит</Meta>
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><ChevronRight size={16} /></View>
      </Pressable>
      {open ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            { ic: <Crystal size={22} />, t: 'Инсайты о себе', d: 'Разбор твоих ответов и вклейка в книгу пути.' },
            { ic: <Key size={22} />, t: 'Эпизоды Истории', d: 'Отдельные истории с героями. Скоро.' },
          ].map((f, i) => (
            <Floaty key={f.t} delay={150 + i * 120} style={{ flex: 1 }}>
              <View style={{ flex: 1, borderRadius: R.md, padding: 14, gap: 6, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: C.glassRim }}>
                {f.ic}
                <Txt style={{ fontFamily: F.sansBold, fontSize: 15, lineHeight: 20 }}>{f.t}</Txt>
                <Meta style={{ fontSize: 12, lineHeight: 16 }}>{f.d}</Meta>
              </View>
            </Floaty>
          ))}
        </View>
      ) : null}
      {/* наборы */}
      <View style={{ gap: 10 }}>
        {PACKS.map((p, i) => {
          const on = pick === p.id;
          const disc = 'sale' in p && sale;
          return (
            <Floaty key={p.id} delay={300 + i * 100}>
              <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setPick(p.id)}
                style={{ borderRadius: R.md, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'visible',
                  backgroundColor: on ? 'rgba(244,180,138,0.10)' : 'rgba(255,255,255,0.04)', borderWidth: on ? 2 : 1, borderColor: on ? C.peach : C.glassRim }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? C.peach : 'rgba(246,234,214,0.35)', alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.peach }} /> : null}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 24 }}>{p.name}</Txt>
                  <Meta style={{ fontSize: 12 }}>{p.crystals} {plural(p.crystals, 'кристалл', 'кристалла', 'кристаллов')} · {p.keys} {plural(p.keys, 'ключ', 'ключа', 'ключей')} · {p.sub}</Meta>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt style={{ fontFamily: F.sansBold, fontSize: 18, lineHeight: 22, color: disc ? C.peach : C.cream }}>{fmt(cost(p))} {CUR}</Txt>
                  {disc ? <Txt style={{ fontSize: 12, color: C.text2, textDecorationLine: 'line-through' }}>{p.price} {CUR}</Txt> : null}
                </View>
                {disc ? (
                  <View style={{ position: 'absolute', right: 10, top: -11, paddingHorizontal: 8, height: 22, borderRadius: 11, backgroundColor: C.coral, justifyContent: 'center' }}>
                    <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, color: C.night }}>−50% · {mm}:{ss}</Txt>
                  </View>
                ) : null}
              </Pressable>
            </Floaty>
          );
        })}
      </View>
    </Screen>
  );
}

