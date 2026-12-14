/** Вкладка Я: стол, лицо карты, ход по карте, след в доме, сторис, итог раунда */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { C, F, HC, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { ART, HERO } from '../assets';
import { HoldStage } from '../ui/hold';
import { CARDS, DECK, ROUND_SIZE, type Answers, type Card } from '../content/cards';
import { HOUSES } from '../content/houses';
import { plural } from '../content/text';
import {
  avail, coreWord, drawNext, endRound, enterRoom, historyOpen, finishCard, get, go, houseCards, need, openable, replayDeck, roundPlays, set, skipCard, stepOk, useStore, type Round,
} from '../state/store';
import {
  Ans, Avatar, Backdrop, Button, Button2, Chip, Chips, Field, Figure, Go, Head, Keys, Kicker, Meta, Pill, Private, Rich, Row, Screen, Spacer, Speech,
  Stage, Summary, TapHint, TextBtn, Top, Txt, g, toast,
} from '../ui/kit';
import { ChevronRight, Insta, Lock, Share, Spark, Telegram } from '../ui/icons';
import { canShareFile, captureFrameWeb, downloadWeb, shareFileWeb, shareFrameNative, shareTelegram, shareText } from '../state/share';
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgLinear, RadialGradient, Rect, Stop } from 'react-native-svg';
import { CardObject } from '../objects/cards';
import { SealTag } from '../objects/parts';
import { CardBack, Deck, DeckCover, Fade, ObitelMark } from '../objects/svg';
import { Embers, Floaty, LiveFlower, ObjStage } from '../ui/hero';

const TOTAL = DECK.flat().length;

/* ---------- стол (главный экран вкладки «Колода») ---------- */
/** Отвечает на три вопроса: где я (одна строка прогресса), что дальше (колода и одна кнопка),
 *  зачем (путь раунда к итогу). Ниже — подсказка проводника и одна карточка «ещё на острове». */
export function Table() {
  const s = useStore();
  const rd = openable();
  const pl = roundPlays();
  const act = s.g.cur ? () => go({ tab: 'ya', scr: 'card' }) : s.g.done ? replayDeck : drawNext;
  const btn = <Button title={s.g.cur ? 'Продолжить карту' : s.g.done ? 'Сыграть колоду заново' : 'Вытянуть карту'} onPress={act} />;
  const slot = Math.min(pl.length + 1, ROUND_SIZE);
  /* на низких экранах колода меньше, чтобы путь, подсказка и карточка острова влезли без прокрутки */
  const { height } = useWindowDimensions();
  const low = height < 720;
  const kick = s.g.done ? 'колода сыграна · 42 карты' : `раунд ${s.g.r + 1} из ${DECK.length} · карта ${slot} из ${ROUND_SIZE}`;
  return (
    <Screen tabs="ya" foot={btn}>
      <Head kick={kick} title="Колода" />
      <Stage h={low ? 160 : 250}>
        <Pressable accessibilityRole="button" accessibilityLabel={s.g.cur ? 'Продолжить карту' : 'Вытянуть карту'} onPress={act}>{ART.cover ? <DeckCover w={low ? 104 : 156} /> : <Deck w={low ? 80 : 130} />}</Pressable>
      </Stage>
      {s.g.done ? null : <RoundPath plays={pl.map(([p]) => p)} cur={!!s.g.cur} />}
      <Spacer />
      <IslandCard ins={rd} />
    </Screen>
  );
}

/** Путь раунда: семь точек к золотому итогу. Сыгранные горят цветом дома, пропущенные тусклые, текущая пульсирует. */
function RoundPath({ plays, cur }: { plays: { h: HouseId; skip?: boolean }[]; cur: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = loopOf(pulse, 900); l.start(); return () => l.stop(); }, []);
  const now = plays.length;
  const line = (on: boolean, k: number) => <View key={'l' + k} style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: on ? 'rgba(244,180,138,0.55)' : 'rgba(246,234,214,0.12)' }} />;
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < ROUND_SIZE; i++) {
    const p = plays[i];
    if (i) nodes.push(line(i <= now, i));
    if (p) nodes.push(<View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: p.skip ? 'rgba(246,234,214,0.18)' : HC[p.h], boxShadow: p.skip ? undefined : `0px 0px 8px ${HC[p.h]}` }} />);
    else if (i === now) nodes.push(
      <View key={i} style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.peach, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }), boxShadow: '0px 0px 10px rgba(244,180,138,0.6)' }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: cur ? C.peach : 'rgba(244,180,138,0.45)' }} />
      </View>);
    else nodes.push(<View key={i} style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(246,234,214,0.28)' }} />);
  }
  nodes.push(line(now >= ROUND_SIZE, 99));
  return (
    <Floaty delay={200} style={{ gap: 8 }}>
      <View accessibilityLabel={`Сыграно ${now} из ${ROUND_SIZE} карт раунда`} style={{ flexDirection: 'row', alignItems: 'center' }}>
        {nodes}
        {/* итог раунда — золотой медальон */}
        <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e2bd72', borderWidth: 2, borderColor: '#f6deaa', boxShadow: '0px 0px 14px rgba(240,196,110,0.5)' }}>
          <Spark size={16} color="#2a1d0e" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Meta style={{ fontSize: 13 }}>{now ? `сыграно ${now} из ${ROUND_SIZE}` : 'начало раунда'}</Meta>
        <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, lineHeight: 17, color: '#e2bd72' }}>итог раунда: инсайт о тебе</Txt>
      </View>
    </Floaty>
  );
}

/** есть ли что показать в карточке «ещё на острове» */
const hasIsland = (ins: HouseId[]) => ins.length > 0 || !get().rooms.ktoya?.done;
/** «Ещё на острове»: одна карточка по ситуации. Готовый инсайт важнее всего, потом комната «Кто я?». */
function IslandCard({ ins }: { ins: HouseId[] }) {
  const s = useStore();
  if (ins.length) return <InsightBanner hs={ins} />;
  const r = s.rooms.ktoya;
  if (r?.done) return null;
  const open = historyOpen();
  const sub = !open ? 'откроется после первого раунда' : r ? 'начато — продолжи с того же места' : 'на кого ты похож · суперсила · имя';
  const press = () => {
    if (!open) { toast('Эпизод откроется после первого раунда'); return; }
    if (enterRoom() === 'nokey') { toast('Нужен ключ — загляни в Сокровищницу'); go({ tab: 'hist', scr: 'wallet' }); }
  };
  return (
    <Floaty delay={450}>
      <Pressable accessibilityRole="button" accessibilityLabel="Эпизод 1: Кто я?" onPress={press}
        style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: R.lg, backgroundColor: 'rgba(40,28,18,0.85)', borderWidth: 1, borderColor: open ? 'rgba(214,180,112,0.6)' : 'rgba(214,180,112,0.25)', transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
        <View style={{ width: 40, height: 54, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#c9a86a', backgroundColor: '#2a1d14' }}>
          {ART.room['ktoya-1-01'] ? <Image source={ART.room['ktoya-1-01']} style={{ width: 40, height: 54 }} resizeMode="cover" /> : null}
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Kicker color="#e2bd72" style={{ fontSize: 10, letterSpacing: 1.6 }}>ещё на острове</Kicker>
          <Txt style={{ fontFamily: F.serif, fontSize: 19, lineHeight: 23, color: C.cream }}>Эпизод 1 «Кто я?»</Txt>
          <Meta style={{ fontSize: 13 }}>{sub}</Meta>
        </View>
        {open ? <ChevronRight size={18} color="#e2bd72" /> : <Lock size={16} color={C.text2} />}
      </Pressable>
    </Floaty>
  );
}

/* ---------- лицо карты: рубашка переворачивается ---------- */
function Face({ card }: { card: Card }) {
  const H = HOUSE_THEME[card.house];
  const hook = card.steps[0].t === 'scene' ? card.steps[0].hook : '';
  const art = ART.cards[card.id];
  const frame = <View pointerEvents="none" style={{ position: 'absolute', left: 9, right: 9, top: 9, bottom: 9, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(201,168,106,0.55)' }} />;
  const top = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Kicker color={H.label} style={{ fontSize: 11 }}>{HOUSES[card.house].name}</Kicker>
      <Kicker color={art ? C.cream : C.text2} style={{ fontSize: 11 }}>{card.id} / {TOTAL}</Kicker>
    </View>
  );
  /* карта с иллюстрацией: герой в сцене карты, название внизу поверх затемнения */
  if (art) return (
    <View style={{ width: 300, height: 450, borderRadius: 22, overflow: 'hidden', backgroundColor: H.bg, boxShadow: '0px 18px 40px rgba(0,0,0,0.5)' }}>
      <Image source={art} style={{ position: 'absolute', left: 0, top: 0, width: 300, height: 450 }} resizeMode="cover" />
      <Fade w={300} h={110} color={H.edge} from="top" style={{ position: 'absolute', left: 0, top: 0 }} />
      <Fade w={300} h={230} color={H.edge} from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
      {frame}
      <View style={{ flex: 1, paddingHorizontal: 26, paddingTop: 24, paddingBottom: 26 }}>
        {top}
        <View style={{ marginTop: 'auto', gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 44, lineHeight: 46, color: C.peach }}>{card.id}</Txt>
            <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 36, flexShrink: 1 }}>{card.title}</Txt>
          </View>
          <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>{card.object}</Kicker>
        </View>
      </View>
    </View>
  );
  return (
    <View style={{ width: 270, height: 400, borderRadius: 22, overflow: 'hidden', backgroundColor: H.bg, boxShadow: '0px 18px 40px rgba(0,0,0,0.5)' }}>
      <Backdrop house={card.house} />
      <Image source={HERO[card.house].fl} style={{ position: 'absolute', right: 14, bottom: 12, width: 78, height: 100 }} resizeMode="contain" />
      {frame}
      <View style={{ flex: 1, paddingHorizontal: 26, paddingTop: 24, gap: 4 }}>
        {top}
        <Txt style={{ fontFamily: F.serif, fontSize: 64, lineHeight: 66, marginTop: 10 }}>{card.id}</Txt>
        <Txt style={{ fontFamily: F.serif, fontSize: 30, lineHeight: 32 }}>{card.title}</Txt>
        <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6 }}>{card.object}</Kicker>
        <View style={{ height: 1, width: 36, backgroundColor: 'rgba(201,168,106,0.55)', marginVertical: 10 }} />
        <Rich s={hook} style={{ fontFamily: F.serifMedium, fontSize: 17, lineHeight: 22 }} accent={{ fontSize: 17 }} />
      </View>
    </View>
  );
}
export function Draw() {
  const s = useStore();
  const c = s.g.cur!;
  const card = CARDS[c.id];
  const f = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(f, { toValue: 1, duration: 720, delay: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [f]);
  const play = () => go({ tab: 'ya', scr: 'card' });
  const art = !!ART.cards[c.id];
  const cw = art ? 300 : 270, ch = art ? 450 : 400;
  const [k, setK] = useState(1);
  return (
    <Screen house={card.house} scroll={false} foot={<>
      <Button title="Играть" onPress={play} />
      <TextBtn title="пропустить карту — без следа" onPress={() => { if (skipCard() === 'table') toast('Карта пропущена — без следа'); }} />
    </>}>
      <Top back={() => go({ tab: 'ya', scr: 'table' })} kick={`карта ${c.id} · ${HOUSES[card.house].name}`} kickColor={HOUSE_THEME[card.house].label} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setK(Math.max(0.6, Math.min((width + 2 * S.s6 - 24) / cw, (height - 8) / ch, 1.6))); }}>
        {/* карта занимает почти весь свободный экран: рисуем в родном размере и масштабируем */}
        <View style={{ width: cw * k, height: ch * k }}>
          <View style={{ width: cw, height: ch, transformOrigin: 'left top', transform: [{ scale: k }], alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ position: 'absolute', opacity: f.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [1, 1, 0, 0] }), transform: [{ perspective: 900 }, { rotateY: f.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] }) }] }}>
              <CardBack w={cw} h={ch} />
            </Animated.View>
            <Animated.View style={{ opacity: f.interpolate({ inputRange: [0, 0.499, 0.5, 1], outputRange: [0, 0, 1, 1] }), transform: [{ perspective: 900 }, { rotateY: f.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-90deg', '-90deg', '0deg'] }) }] }}>
              <Face card={card} />
            </Animated.View>
          </View>
        </View>
      </View>
    </Screen>
  );
}

/* ---------- собранные карты дома: «2 / 7 карт дома» ---------- */
function HouseSet({ h, id }: { h: HouseId; id: string }) {
  const { plays } = get();
  const ids = houseCards(h);
  const got = new Set(plays.filter((p) => p.h === h && !p.skip).map((p) => p.id));
  got.add(id);
  const t = HOUSE_THEME[h];
  return (
    <View style={{ backgroundColor: t.s1, borderRadius: R.md, paddingVertical: S.s3, paddingHorizontal: S.s4, flexDirection: 'row', alignItems: 'center', gap: S.s3 }}>
      <View>
        <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 28 }}>{got.size} / {ids.length}</Txt>
        <Kicker color={C.text2} style={{ fontSize: 10, lineHeight: 13, letterSpacing: 1.4 }}>карт фракции</Kicker>
      </View>
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
        {ids.map((x) => (
          <View key={x} style={[{ width: 24, height: 34, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
            got.has(x) ? { backgroundColor: t.accent } : { borderWidth: 1, borderColor: 'rgba(246,234,214,0.2)' }, x === id && { boxShadow: `0px 0px 0px 2px ${t.s1}, 0px 0px 0px 3.5px ${C.peach}` }]}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 10, lineHeight: 12, color: got.has(x) ? t.onAccent : C.text2 }}>{x}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------- ход по карте ---------- */
const upd = (fn: (a: Answers) => void) => set((x) => { if (x.g.cur) fn(x.g.cur.a); });
const Q = ({ s, sm }: { s: string; sm?: boolean }) => <Rich s={s} style={sm ? T.questionSm : T.question} accent={{ fontSize: sm ? 26 : 30 }} />;
const Hint = ({ children }: { children: React.ReactNode }) => <Txt style={[T.caption, { fontSize: 15, color: C.text2, marginTop: -6 }]}>{children}</Txt>;

export function CardPlay() {
  const s = useStore();
  const c = s.g.cur!;
  const card = CARDS[c.id];
  const st = card.steps[c.i];
  const a = c.a;
  const H = HOUSE_THEME[card.house];
  const win = useWindowDimensions();
  /* размер предмета в шаге «без слов»: почти во всю ширину, но так, чтобы влезали заголовок и кнопка */
  const mgSz = Math.round(Math.max(260, Math.min(Math.min(win.width, 440) - 24, win.height - 330, 420)));
  const leave = () => go({ tab: 'ya', scr: 'table' });
  const back = () => { if (c.i === 0) return leave(); set((x) => { const r = x.g.cur!; r.i--; r.own = false; r.edit = false; }); };
  const next = () => { if (!stepOk()) return; set((x) => { const r = x.g.cur!; r.i = Math.min(r.i + 1, card.steps.length - 1); r.own = false; r.edit = false; }); };
  const skip = <TextBtn title="пропустить карту — без следа" onPress={() => { if (skipCard() === 'table') toast('Карта пропущена — без следа'); }} />;
  const head = (
    <>
      <Top back={back} prog={[card.steps.length - 1, c.i]} />
      {'pill' in st ? <Pill>{st.pill}</Pill> : null}
    </>
  );
  const q = 'q' in st ? (typeof st.q === 'function' ? st.q(a) : st.q) : '';
  const ask = 'q' in st ? (
    <>
      <Q s={q} sm={q.length > 90} />
      {st.hint ? <Hint>{st.hint}</Hint> : null}
      {st.note ? <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.4, marginTop: -6 }}>{st.note}</Kicker> : null}
    </>
  ) : null;
  const ok = stepOk();
  const btnTitle = ('btn' in st && st.btn) || 'Дальше';

  let body: React.ReactNode = null, foot: React.ReactNode = null;
  switch (st.t) {
    case 'scene':
      body = <>
        <Top back={leave} kick={`карта ${c.id} · ${card.title}`} kickColor={H.label} />
        {ART.stick[c.id] ? (
          <View style={{ height: 372 }}>
            <View style={{ position: 'absolute', left: '14%', right: '14%', bottom: 6, height: 14, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.32)', boxShadow: '0px 0px 18px 10px rgba(0,0,0,0.32)' }} />
            <Image source={ART.stick[c.id]} resizeMode="contain" style={{ position: 'absolute', left: -16, right: -16, bottom: 0, height: 300 }} />
            <Speech text={st.line} style={{ position: 'absolute', left: 0, top: 0 }} />
          </View>
        ) : (
          <View style={{ height: 310 }}>
            <Figure h={card.house} height={296} style={{ position: 'absolute', right: -14, bottom: 0 }} />
            <View style={{ position: 'absolute', left: 0, bottom: 0 }}><CardObject id={c.id} a={a} mode="scene" maxW={228} /></View>
            <Speech text={st.line} style={{ position: 'absolute', left: 0, top: 0 }} />
          </View>
        )}
        <Q s={st.hook} sm={st.hook.length > 90} />
      </>;
      foot = <><Button title={st.btn} onPress={next} />{skip}</>;
      break;
    case 'text':
      body = <>
        {head}{ask}
        {st.obj ? <Stage h={0}><ObjStage bump={st.ex && st.ex.includes(String(a[st.k] || '')) ? String(a[st.k]) : ''}><CardObject id={c.id} a={a} mode="live" active={st.k} /></ObjStage></Stage> : null}
        <Field label={g(st.label)} max={st.max} value={String(a[st.k] || '')} onChange={(v) => upd((x) => { x[st.k] = v; })} />
        {st.priv ? <Private /> : null}
        {st.ex ? <View style={{ gap: S.s2 }}><Meta>или выбери:</Meta><Chips>{st.ex.map((e, i) => <Floaty key={e} delay={250 + i * 80}><Chip title={e} on={a[st.k] === e} onPress={() => upd((x) => { x[st.k] = e; })} /></Floaty>)}</Chips></View> : null}
      </>;
      foot = <><Button title={btnTitle} disabled={!ok} onPress={next} />{skip}</>;
      break;
    case 'text3':
      body = <>
        {head}{ask}
        {st.obj ? <Stage h={0}><ObjStage><CardObject id={c.id} a={a} mode="live" /></ObjStage></Stage> : null}
        <View style={{ flexDirection: 'row', gap: S.s2 }}>
          {st.k.map((k, i) => <View key={k} style={{ flex: 1 }}><Field small multiline={false} max={18} label={String(i + 1)} placeholder="…" value={String(a[k] || '')} onChange={(v) => upd((x) => { x[k] = v; })} /></View>)}
        </View>
      </>;
      foot = <><Button title={btnTitle} disabled={!ok} onPress={next} />{skip}</>;
      break;
    case 'choice': {
      const v = String(a[st.k] || '');
      const own = (!!v && !st.opts.includes(v)) || !!c.own;
      body = <>
        {head}{ask}
        {st.obj ? <Stage h={0}><ObjStage bump={v}><CardObject id={c.id} a={a} mode="live" active={st.k} /></ObjStage></Stage> : null}
        <Chips>
          {st.opts.map((o, i) => <Floaty key={o} delay={250 + i * 80}><Chip title={o} on={v === o} onPress={() => set((x) => { x.g.cur!.a[st.k] = o; x.g.cur!.own = false; })} /></Floaty>)}
          {st.own ? <Chip title="своё…" on={own} onPress={() => set((x) => { x.g.cur!.own = true; if (st.opts.includes(String(x.g.cur!.a[st.k]))) x.g.cur!.a[st.k] = ''; })} /> : null}
        </Chips>
        {st.own && own ? <Field label="своё" multiline={false} max={40} placeholder="…" value={st.opts.includes(v) ? '' : v} onChange={(t) => upd((x) => { x[st.k] = t; })} /> : null}
        {st.priv ? <Private /> : null}
      </>;
      foot = <><Button title={btnTitle} disabled={!ok} onPress={next} />{skip}</>;
      break;
    }
    case 'magic': {
      const hit = () => { if (a._mg) return; upd((x) => { x._mg = true; if (c.id === '09') x.word = coreWord(x); }); };
      body = <>
        {head}
        {/* предмет крупно и по центру свободного места */}
        <View style={{ flex: 1, minHeight: mgSz, justifyContent: 'center', alignItems: 'center' }}>
          <HoldStage color={H.accent} label={st.tap} done={!!a._mg} onFire={hit} size={mgSz}
            before={ART.obj[c.id]
              ? <Image source={ART.obj[c.id]} resizeMode="contain" style={{ width: mgSz, height: mgSz }} />
              : <View style={{ transform: [{ scale: mgSz / 300 }] }}><CardObject id={c.id} a={{ ...a, _mg: false }} mode="live" /></View>}
            after={ART.obj[c.id] && ART.obj[c.id + '-b']
              ? <Image source={ART.obj[c.id + '-b']} resizeMode="contain" style={{ width: mgSz, height: mgSz }} />
              : <View style={{ transform: [{ scale: mgSz / 300 }] }}><CardObject id={c.id} a={{ ...a, _mg: true }} mode="live" /></View>} />
        </View>
        {a._mg ? <Rich s={st.after} style={[T.questionSm, { textAlign: 'center' }]} /> : null}
      </>;
      foot = <><Button title={btnTitle} disabled={!a._mg} onPress={next} />{skip}</>;
      break;
    }
    case 'toggle': {
      const items = st.items(a);
      const have = a.have || [];
      const lab = { y: st.yes || 'уже есть', n: st.no || 'пока нет' };
      body = <>
        {head}{ask}
        <View style={{ gap: S.s2 }}>
          {items.map(([l, t], i) => (
            <View key={l} style={{ backgroundColor: H.s1, borderRadius: R.md, padding: S.s3, paddingLeft: S.s4, gap: S.s2 }}>
              <View style={{ gap: 1 }}><Kicker style={{ fontSize: 10, lineHeight: 14, letterSpacing: 1.4 }}>{l}</Kicker><Ans size={21}>{t}</Ans></View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {(['y', 'n'] as const).map((k) => (
                  <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: have[i] === k }} onPress={() => upd((x) => { const hv = [...(x.have || [])]; hv[i] = k; x.have = hv; })}
                    style={{ height: 34, paddingHorizontal: 14, borderRadius: R.pill, justifyContent: 'center', backgroundColor: have[i] === k ? (k === 'y' ? C.leaf : C.coral) : H.s3 }}>
                    <Txt style={{ fontFamily: F.sansBold, fontSize: 13, lineHeight: 16, color: have[i] === k ? C.night : C.text2 }}>{lab[k]}</Txt>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      </>;
      foot = <><Button title={btnTitle} disabled={!ok} onPress={next} />{skip}</>;
      break;
    }
    case 'confirm':
      body = <>
        {head}
        <Stage h={0}><CardObject id={c.id} a={a} mode="live" /></Stage>
        <Kicker color={C.text2} center>{[a.w1, a.w2, a.w3].join(' + ')} =</Kicker>
        {c.edit
          ? <Field label="твоё слово" multiline={false} max={20} value={String(a.word || '')} onChange={(v) => upd((x) => { x.word = v; })} />
          : <Txt style={{ fontFamily: F.hand, fontSize: 58, lineHeight: 62, color: C.peach, textAlign: 'center' }}>{String(a.word || '')}</Txt>}
      </>;
      foot = <><Button title={st.btn || 'Да, это моё'} disabled={!ok} onPress={next} />{c.edit ? null : <TextBtn title="поправить слово" onPress={() => set((x) => { x.g.cur!.edit = true; })} />}</>;
      break;
    case 'pick':
      body = <>
        {head}{ask}
        <Stage h={0}><ObjStage bump={String(a[st.k] || '')}><CardObject id={c.id} a={a} mode="live" onPick={(w) => upd((x) => { x[st.k] = w; })} /></ObjStage></Stage>
        {st.priv ? <Private /> : null}
      </>;
      foot = <><Button title={btnTitle} disabled={!ok} onPress={next} />{skip}</>;
      break;
    case 'result':
      body = <>
        <Top back={back} kick={`карта ${c.id} · ${card.title}`} kickColor={H.label} />
        <Stage h={0}><CardObject id={c.id} a={a} mode="done" /></Stage>
        {st.after ? <Rich s={st.after} style={{ fontFamily: F.serifMedium, fontSize: 21, lineHeight: 26, textAlign: 'center' }} accent={{ fontSize: 21 }} /> : null}
        <Summary rows={card.summary(a)} />
        <HouseSet h={card.house} id={c.id} />
        {card.deep ? <Private text="Глубокая карта: по умолчанию остаётся у тебя" /> : null}
      </>;
      foot = <>
        <Meta style={{ textAlign: 'center' }}>Собрать 3 сторис?</Meta>
        {card.deep
          ? <><Button title="Оставить себе" onPress={() => finishCard('keep')} /><Button2 title="Да, показать" onPress={() => finishCard('show')} /></>
          : <><Button title="Да, показать" onPress={() => finishCard('show')} /><Button2 title="Оставить себе" onPress={() => finishCard('keep')} /></>}
      </>;
      break;
  }
  return <Screen key={c.id + c.i} house={card.house} foot={foot} wm={st.t === 'scene' ? undefined : c.id}>{body}</Screen>;
}

/* ---------- плашка «проявился инсайт» на столе ---------- */
/** Стекло с отсветом цвета дома слева, аватар героя в пульсирующем ореоле со звёздочкой,
 *  имя дома его цветом, бегущий блик и кнопка-стрелка. Несколько домов — аватары веером. */
function InsightBanner({ hs }: { hs: HouseId[] }) {
  const h = hs[0];
  const tone = HC[h];
  const halo = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = loopOf(halo, 1100); l.start(); return () => l.stop(); }, []);
  const one = hs.length === 1;
  return (
    <Floaty delay={150}>
      <Pressable accessibilityRole="button" onPress={() => go({ tab: 'ins', scr: 'shelf' })}
        style={({ pressed }) => [{ borderRadius: R.lg, padding: 1.5, backgroundColor: tone + '88', transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
        <View style={{ borderRadius: R.lg - 1.5, paddingVertical: 14, paddingLeft: 14, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#16110f', overflow: 'hidden' }}>
          {/* отсвет дома слева */}
          <View pointerEvents="none" style={{ position: 'absolute', left: -60, top: -40, width: 200, height: 160 }}>
            <Svg width={200} height={160}>
              <Defs><RadialGradient id={'ib' + h} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={tone} stopOpacity={0.45} /><Stop offset="1" stopColor={tone} stopOpacity={0} />
              </RadialGradient></Defs>
              <Rect x={0} y={0} width={200} height={160} fill={`url(#ib${h})`} />
            </Svg>
          </View>
          <Sheen />
          {/* аватар(ы) в ореоле */}
          <View style={{ width: one ? 52 : 52 + (Math.min(hs.length, 3) - 1) * 16, height: 52, justifyContent: 'center' }}>
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -4, top: -4, width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: tone,
              opacity: halo.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.9] }), transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) }] }} />
            {hs.slice(0, 3).reverse().map((x, k, arr) => (
              <View key={x} style={{ position: 'absolute', left: (arr.length - 1 - k) * 16 }}><Avatar h={x} size={52} /></View>
            ))}
            <View style={{ position: 'absolute', right: -6, top: -6 }}><Twinkle><Spark size={18} /></Twinkle></View>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Kicker style={{ fontSize: 10, letterSpacing: 1.6 }}>новое на полке</Kicker>
            <Txt style={{ fontFamily: F.serif, fontSize: 21, lineHeight: 25 }}>
              {one ? <>Во фракции <Txt style={{ fontFamily: F.serifItalic, color: HOUSE_THEME[h].label }}>{HOUSES[h].name}</Txt> проявился инсайт</> : <>Проявились инсайты в {hs.length} {plural(hs.length, 'фракции', 'фракциях', 'фракциях')}</>}
            </Txt>
            <Meta style={{ fontSize: 13 }}>открой во вкладке «Инсайт»</Meta>
          </View>
          <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,180,138,0.16)', borderWidth: 1, borderColor: 'rgba(244,180,138,0.4)' }}>
            <ChevronRight size={18} color={C.peach} />
          </View>
        </View>
      </Pressable>
    </Floaty>
  );
}

/* ---------- оживление экрана «След лёг в дом» ---------- */
const nat = Platform.OS !== 'web';
function loopOf(v: Animated.Value, ms: number) {
  const e = Easing.inOut(Easing.sin);
  return Animated.loop(Animated.sequence([
    Animated.timing(v, { toValue: 1, duration: ms, easing: e, useNativeDriver: nat }),
    Animated.timing(v, { toValue: 0, duration: ms, easing: e, useNativeDriver: nat }),
  ]));
}
/** мягкий свет дома за цветком */
function TraceHalo({ color }: { color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = loopOf(v, 1800); l.start(); return () => l.stop(); }, []);
  return <Animated.View pointerEvents="none" style={{
    position: 'absolute', left: 40, top: 30, width: 120, height: 120, borderRadius: 60, backgroundColor: color,
    boxShadow: `0px 0px 60px 30px ${color}`,
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.1] }) }],
  }} />;
}
/** блик пробегает по плашке «проявился инсайт» (слой поверх, текст не анимируется) */
function Sheen() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.delay(1400),
      Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: nat }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: nat }),
      Animated.delay(1800),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return <Animated.View pointerEvents="none" style={{
    position: 'absolute', top: -20, bottom: -20, width: 70, backgroundColor: 'rgba(255,236,210,0.10)',
    transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-90, 420] }) }, { rotate: '18deg' }],
  }} />;
}
/** звёздочка мерцает и чуть поворачивается */
function Twinkle({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = loopOf(v, 900); l.start(); return () => l.stop(); }, []);
  return <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.25] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '25deg'] }) }] }}>{children}</Animated.View>;
}
/** точка прогресса: собранные заполняются по очереди */
function Dot({ on, color, delay }: { on: boolean; color: string; delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (on) Animated.spring(v, { toValue: 1, friction: 4, tension: 120, delay, useNativeDriver: nat }).start(); }, [on]);
  return (
    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(246,234,214,0.16)' }}>
      {on ? <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: color, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }] }} /> : null}
    </View>
  );
}

/* ---------- след в доме ---------- */
export function Trace() {
  const s = useStore();
  const p = s.plays[s.v.pi!];
  const H = HOUSES[p.h];
  const av = avail(p.h).length, nd = need(p.h);
  const ready = av >= nd;
  const last = s.g.slot >= ROUND_SIZE;
  return (
    <Screen house={p.h} foot={last ? <Button title="Итог раунда" onPress={endRound} /> : <><Button title="Следующая карта" onPress={drawNext} /><TextBtn title="на стол" onPress={() => go({ tab: 'ya', scr: 'table' })} /></>}>
      <Spacer />
      {/* цветок дома прорастает, сзади пульсирует свет дома, вверх летят искры */}
      <Stage h={240}>
        <View style={{ width: 200, height: 240, alignItems: 'center', justifyContent: 'flex-end' }}>
          <TraceHalo color={HOUSE_THEME[p.h].accent} />
          <Embers w={200} h={240} color={HOUSE_THEME[p.h].accent} />
          <LiveFlower h={p.h} w={170} hgt={212} />
        </View>
      </Stage>
      <Floaty delay={450}>
        <View style={{ gap: 6 }}>
          <Rich s={`След лёг во фракцию <em>${H.name}</em>`} style={[T.question, { textAlign: 'center' }]} />
          <Meta style={{ textAlign: 'center' }}>{H.word} · {H.q.toLowerCase()}</Meta>
        </View>
      </Floaty>
      <Floaty delay={750}>
        <Row style={ready ? { borderWidth: 1, borderColor: 'rgba(244,180,138,0.4)', overflow: 'hidden' } : undefined}>
          {ready ? <Sheen /> : null}
          {ready ? <Twinkle><Spark /></Twinkle> : null}
          <View style={{ flex: 1, gap: 2 }}>
            <Txt style={T.chip}>{ready ? `Во фракции ${H.name} проявился инсайт` : `До инсайта: ${nd - av} ${plural(nd - av, 'ответ', 'ответа', 'ответов')}`}</Txt>
            <Meta>{ready ? 'откроешь во вкладке «Инсайт»' : `собрано ${av} из ${nd}`}</Meta>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: nd }, (_, i) => <Dot key={i} on={i < av} color={HOUSE_THEME[p.h].label} delay={1100 + i * 160} />)}
          </View>
        </Row>
      </Floaty>
      <Floaty delay={950}><Kicker color={C.text2} center>ход {s.g.slot} из {ROUND_SIZE}</Kicker></Floaty>
      <Spacer />
    </Screen>
  );
}

/* ---------- кнопки «поделиться» под сторис ---------- */
const SHARE_GRAD: Record<string, [string, string, string]> = {
  insta: ['#feda75', '#d62976', '#4f5bd5'],
  tg: ['#5fd0ff', '#2aa3e0', '#1878c9'],
  any: ['#ffcfa8', '#f4a07a', '#e2643a'],
};
/** Кнопка «поделиться»: глянцевый круг с фирменным градиентом, блик сверху, мягкое свечение
 *  и кольцо-волна, которое по очереди пробегает от кнопки к кнопке — тянет нажать */
function ShareBtn({ kind, icon, label, onPress, i }: { kind: keyof typeof SHARE_GRAD; icon: React.ReactNode; label: string; onPress: () => void; i: number }) {
  const g = SHARE_GRAD[kind];
  const ring = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.delay(400 + i * 500),
      Animated.timing(ring, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: nat }),
      Animated.timing(ring, { toValue: 0, duration: 0, useNativeDriver: nat }),
      Animated.delay(1600 - i * 500),
    ]));
    const b = Animated.loop(Animated.sequence([
      Animated.delay(i * 500),
      Animated.timing(bob, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: nat }),
      Animated.spring(bob, { toValue: 0, friction: 4, tension: 160, useNativeDriver: nat }),
      Animated.delay(2600 - i * 500),
    ]));
    l.start(); b.start(); return () => { l.stop(); b.stop(); };
  }, []);
  const D = 60;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ alignItems: 'center', gap: 7, transform: [{ scale: pressed ? 0.92 : 1 }] })}>
      <View style={{ width: D, height: D, alignItems: 'center', justifyContent: 'center' }}>
        {/* кольцо-волна */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', width: D, height: D, borderRadius: D / 2, borderWidth: 2, borderColor: g[1],
          opacity: ring.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.8, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }] }} />
        <Animated.View style={{ width: D, height: D, borderRadius: D / 2, overflow: 'hidden', boxShadow: `0px 8px 22px ${g[1]}88`,
          transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
          <Svg width={D} height={D} style={{ position: 'absolute' }}>
            <Defs>
              <SvgLinear id={'sg' + kind} x1="0" y1="1" x2="1" y2="0"><Stop offset="0" stopColor={g[0]} /><Stop offset="0.5" stopColor={g[1]} /><Stop offset="1" stopColor={g[2]} /></SvgLinear>
              <SvgLinear id={'sh' + kind} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff" stopOpacity={0.45} /><Stop offset="1" stopColor="#fff" stopOpacity={0} /></SvgLinear>
            </Defs>
            <Circle cx={D / 2} cy={D / 2} r={D / 2} fill={`url(#sg${kind})`} />
            <Ellipse cx={D / 2} cy={D * 0.28} rx={D * 0.34} ry={D * 0.2} fill={`url(#sh${kind})`} />
          </Svg>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
        </Animated.View>
      </View>
      <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, color: C.cream }}>{label}</Txt>
    </Pressable>
  );
}
function ShareRow({ text, frame, name }: { text: string; frame: { current: unknown }; name: string }) {
  const web = Platform.OS === 'web';
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const [view, setView] = useState(false);
  const [busy, setBusy] = useState(false);
  /* веб: готовим картинку кадра заранее, чтобы меню открылось прямо по нажатию */
  useEffect(() => {
    if (!web) return;
    let alive = true, made: { url: string } | null = null;
    setShot(null);
    const t = setTimeout(async () => { const r = await captureFrameWeb(frame.current, { w: SW, h: SH }, name); if (alive) { made = r; setShot(r); } else if (r) URL.revokeObjectURL(r.url); }, 900);
    return () => { alive = false; clearTimeout(t); if (made) URL.revokeObjectURL(made.url); };
  }, [name]);
  const img = (where: 'insta' | 'any') => {
    if (!web) {
      if (busy) return; setBusy(true);
      shareFrameNative(frame.current, text).then((r) => { setBusy(false); if (r === 'fail') toast('Не получилось поделиться кадром'); });
      return;
    }
    if (!shot) { toast('Готовим картинку кадра — нажми ещё раз через секунду'); return; }
    if (canShareFile(shot.file)) {
      shareFileWeb(shot.file, text).then((r) => { if (r === 'fail') setView(true); });
      return;
    }
    setView(true);
    if (where === 'insta') toast('Сохрани картинку и добавь её в сторис Instagram');
  };
  const tg = async () => { if (!(await shareTelegram(text))) toast('Не получилось открыть Telegram'); };
  return (
    <>
      <Txt style={{ fontFamily: F.serifItalic, fontSize: 18, lineHeight: 22, color: C.cream, textAlign: 'center' }}>Покажи своим — пусть угадают</Txt>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26, marginBottom: 4, opacity: busy ? 0.6 : 1 }}>
        <ShareBtn i={0} kind="insta" label="Instagram" icon={<Insta size={26} color="#fffaf2" />} onPress={() => img('insta')} />
        <ShareBtn i={1} kind="tg" label="Telegram" icon={<Telegram size={26} color="#fffaf2" />} onPress={tg} />
        <ShareBtn i={2} kind="any" label="Поделиться" icon={<Share size={24} color={C.night} />} onPress={() => img('any')} />
      </View>
      {/* где нет системного меню: картинка кадра крупно — сохранить долгим нажатием или кнопкой */}
      <Modal visible={view && !!shot} transparent animationType="fade" onRequestClose={() => setView(false)}>
        <Pressable onPress={() => setView(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 }}>
          {shot ? (web
            ? React.createElement('img', { src: shot.url, alt: 'Кадр сторис', style: { maxHeight: '68vh', maxWidth: '86vw', borderRadius: 14, boxShadow: '0 20px 50px rgba(0,0,0,0.6)' } })
            : <Image source={{ uri: shot.url }} style={{ width: 270, height: 480, borderRadius: 14 }} />) : null}
          <Txt style={{ fontFamily: F.sansBold, fontSize: 15, lineHeight: 20, color: C.cream, textAlign: 'center' }}>Нажми на картинку и держи → «Сохранить»</Txt>
          <View style={{ flexDirection: 'row', gap: 10, width: 320, maxWidth: '100%' }}>
            <View style={{ flex: 1 }}><Button2 title="Скачать" icon={<Share size={18} color={C.cream} />} onPress={() => { if (shot && !downloadWeb(shot.url, name)) toast('Сохрани долгим нажатием на картинку'); }} /></View>
            <View style={{ flex: 1 }}><Button2 title="Закрыть" onPress={() => setView(false)} /></View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

/* ---------- три кадра сторис ---------- */
const SW = 342, SH = 608;
export function Story() {
  const s = useStore();
  const v = s.v, p = s.plays[v.pi!], card = CARDS[p.id];
  const f = v.sf || 0;
  const H = HOUSE_THEME[p.h];
  const [k, setK] = useState(1);
  const done = () => go(v.next === 'round' ? { tab: 'ya', scr: 'round', ri: v.ri } : { tab: 'ya', scr: 'trace', pi: v.pi });
  const adv = () => { if (f < 2) set((x) => { x.v.sf = f + 1; }); else done(); };
  const y = card.story;
  const kick = y.kick || card.object;
  const seal = typeof y.seal === 'function' ? y.seal(p.a) : y.seal;
  const title = [y.tease, y.mine, y.dare][f];
  const mode = f === 0 ? 'hidden' : f === 1 ? (s.p.story === 'obj' ? 'hidden' : 'show') : 'empty';
  const frameRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  return (
    <Screen house={p.h} scroll={false} foot={<>
      <ShareRow text={shareText(title, card.title)} frame={frameRef} name={`obitel-${p.id}-${f + 1}`} />
      <Button title={f < 2 ? 'Дальше' : 'Готово'} onPress={adv} />
    </>}>
      <Top back={done} kick={`сторис · ${f + 1} из 3`} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setK(Math.min(1, width / SW, height / SH)); }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Следующий кадр" onPress={adv} style={{ width: SW * k, height: SH * k }}>
          <View ref={frameRef} collapsable={false} style={{ width: SW, height: SH, transformOrigin: 'left top', transform: [{ scale: k }], borderRadius: 26, overflow: 'hidden', backgroundColor: H.bg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
            <Backdrop house={p.h} />
            {/* свет дома за предметом и затемнение книзу */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 120, width: SW, height: 380 }}>
              <Svg width={SW} height={380}>
                <Defs>
                  <RadialGradient id={'stH' + p.h} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={H.accent} stopOpacity={0.34} /><Stop offset="1" stopColor={H.accent} stopOpacity={0} /></RadialGradient>
                </Defs>
                <Rect x={0} y={0} width={SW} height={380} fill={`url(#stH${p.h})`} />
              </Svg>
            </View>
            <Fade w={SW} h={200} color="#050404" from="bottom" style={{ position: 'absolute', left: 0, bottom: 0 }} />
            {/* большой цветок дома в углу, приглушённо */}
            <Image source={HERO[p.h].fl} style={{ position: 'absolute', right: -10, bottom: 8, width: 88, height: 110, opacity: 0.85 }} resizeMode="contain" />
            {/* золотая рамка открытки */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 10, right: 10, top: 10, bottom: 10, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(201,168,106,0.45)' }} />
            {/* шапка: знак Обители и предмет */}
            <View style={{ position: 'absolute', left: 24, right: 24, top: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <Svg width={20} height={20}><ObitelMark cx={10} cy={10} size={20} /></Svg>
                <Kicker color={C.cream} style={{ fontSize: 10, letterSpacing: 2 }}>обитель</Kicker>
              </View>
              <Kicker color={H.label} style={{ fontSize: 10, letterSpacing: 1.6 }}>{f === 2 ? 'твоя очередь' : kick}</Kicker>
            </View>
            {/* заголовок */}
            <View style={{ position: 'absolute', left: 24, right: 24, top: 62, gap: 10 }}>
              <Rich s={title} style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 35 }} accent={{ fontSize: 32 }} />
              <View style={{ width: 44, height: 1.5, backgroundColor: 'rgba(201,168,106,0.7)' }} />
            </View>
            <View style={{ position: 'absolute', left: 0, right: 0, top: 172, height: 300, alignItems: 'center', justifyContent: 'center' }}>
              <CardObject id={p.id} a={f === 2 ? {} : p.a} mode={mode} maxW={298} />
            </View>
            {/* под предметом: не кнопки, а подписи — картинка уходит в сторис */}
            <View style={{ position: 'absolute', left: 24, right: 84, top: 478, minHeight: 40, justifyContent: 'center', alignItems: 'flex-start' }}>
              {f === 0 ? <Txt style={{ fontFamily: F.serifItalic, fontSize: 18, lineHeight: 22, color: C.peach }}>ответ — в следующей сторис</Txt> : null}
              {f === 1 && seal ? <SealTag text={g(seal)} /> : null}
              {f === 2 ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar h={p.h} size={40} />
                  <View style={{ gap: 1 }}>
                    <Txt style={{ fontFamily: F.serifItalic, fontSize: 20, lineHeight: 23, color: C.peach }}>{y.cta}</Txt>
                    <Meta style={{ fontSize: 11 }}>игра «Обитель»</Meta>
                  </View>
                </View>
              ) : null}
            </View>
            {/* подпись открытки */}
            <View style={{ position: 'absolute', left: 24, right: 100, bottom: 26, gap: 3 }}>
              <Kicker color={C.cream} style={{ fontSize: 10, letterSpacing: 1.6 }}>{p.id} · {card.title}</Kicker>
              <Kicker color={H.label} style={{ fontSize: 10, letterSpacing: 1.6 }}>фракция {HOUSES[p.h].name}</Kicker>
            </View>
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}

/* ---------- итог раунда ---------- */
export function RoundView({ R: Rd, fromIns }: { R: Round; fromIns?: boolean }) {
  const s = get();
  const rows = Rd.pis.map((i) => [s.plays[i], i] as const);
  const rd = openable();
  return (
    <>
      {fromIns ? <Top back={() => go({ tab: 'ins', scr: 'shelf' })} kick="инсайт · итоги раундов" /> : null}
      <Head kick={`колода · раунд ${Rd.n} · ${Rd.at}`} title={`Итог раунда ${Rd.n}`} right={<Keys />} />
      <View style={{ flexDirection: 'row', gap: S.s2 }}>
        {([[Rd.avg, 'средняя'], [Rd.top, 'лучшая'], [Rd.houses, plural(Number(Rd.houses), 'фракция', 'фракции', 'фракций')]] as const).map(([val, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: C.surface100, borderRadius: R.md, paddingVertical: 12, alignItems: 'center', gap: 2 }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 34 }}>{String(val)}</Txt>
            <Kicker color={C.text2} style={{ fontSize: 10, lineHeight: 13, letterSpacing: 1.4 }}>{l}</Kicker>
          </View>
        ))}
      </View>
      <View>
        <Kicker color={C.text2} style={{ fontSize: 10, letterSpacing: 1.6, marginBottom: 6 }}>оценки героев по критериям карт</Kicker>
        {rows.map(([p, i]) => {
          const card = CARDS[p.id];
          const best = i === Rd.best;
          return (
            <View key={i} style={[{ flexDirection: 'row', gap: S.s3, alignItems: 'center', paddingVertical: 11, borderTopWidth: 1, borderColor: C.line }, best && { borderWidth: 1.5, borderTopWidth: 1.5, borderColor: C.peach, borderRadius: R.md, paddingHorizontal: 12, marginVertical: 8 }]}>
              {best ? <View style={{ position: 'absolute', left: 12, top: -10, backgroundColor: C.peach, borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 2 }}><Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 14, letterSpacing: 1.4, color: C.night }}>ЛУЧШИЙ ОТВЕТ</Txt></View> : null}
              <Avatar h={p.h} size={34} />
              <View style={{ flex: 1, gap: 2 }}>
                <Kicker color={C.text2} style={{ fontSize: 10, lineHeight: 14, letterSpacing: 1.2 }}>{p.id} · {card.title}</Kicker>
                {p.skip ? <Meta>пропущена — без следа</Meta> : <Txt style={{ fontFamily: F.serifItalic, fontSize: 18, lineHeight: 22 }}>{g(card.line(p.a))}</Txt>}
              </View>
              {p.skip ? null : (
                <View style={{ alignItems: 'flex-end', minWidth: 64 }}>
                  <Txt style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 28, color: C.peach }}>{p.sc}</Txt>
                  <Txt style={{ fontFamily: F.sansBold, fontSize: 9, lineHeight: 12, letterSpacing: 0.8, color: C.text2, textTransform: 'uppercase' }}>{card.criterion}</Txt>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {rd.length && !fromIns ? (
        <Row onPress={() => go({ tab: 'ins', scr: 'shelf' })} style={{ borderWidth: 1, borderColor: 'rgba(244,180,138,0.4)' }}>
          <Spark />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt style={T.chip}>{rd.length === 1 ? `Во фракции ${HOUSES[rd[0]].name} проявился инсайт` : `Проявилось инсайтов: ${rd.length}`}</Txt>
            <Meta>{rd.map((h) => HOUSES[h].name).join(' · ')}</Meta>
          </View>
          <Go />
        </Row>
      ) : null}
    </>
  );
}

export function RoundScreen() {
  const s = useStore();
  const Rd = s.rounds[s.v.ri!];
  const fromIns = s.v.tab === 'ins';
  return (
    <Screen tabs={fromIns ? 'ins' : 'ya'} foot={<>
      {Rd.best != null ? <Button title="Поделиться лучшим ответом" icon={<Share />} onPress={() => go({ tab: 'ya', scr: 'story', pi: Rd.best!, sf: 0, next: 'round', ri: s.v.ri })} /> : null}
      {fromIns ? null : <TextBtn title={s.g.done ? 'на стол' : 'следующий раунд'} onPress={() => go({ tab: 'ya', scr: 'table' })} />}
    </>}>
      <RoundView R={Rd} fromIns={fromIns} />
    </Screen>
  );
}
