/** Габил: рубрикатор колод. Герои ↔ механики, паспорт колоды. Только в ветке gabil. */
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { HERO } from '../assets';
import { Avatar, Button, Chip, Head, Kicker, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { AGREED, BUILD, VERSIONS, verOf, DECKS, FLOW, HERO_NAME, HERO_ORDER, MECH, MECHS, type Deck, type Status } from './data';
import { useStatus } from './cloud';
import { Play, cardMenu, deckCards } from './Play';
import { doneOf } from './progress';
import { GCOL, MechFilters, MechList, MechPage, type MSt } from './Mechs';
import { MIcon } from './MechIcons';
import { KinoBack } from './Kino';
import { Base42 } from './Base42';
import { ART } from '../assets';
import { useProgress } from './progress';
import { BACKS, coverOf } from './Covers';
import { setInner, setView, useView } from './view';
import type { Mech } from './data';
import { go as storeGo } from '../state/store';

const ST_COL: Record<Status, string> = { идея: '#8E8A86', черновик: '#4EA8F2', тест: '#4EA8F2', готово: '#3DD68C' };
/** статусов три: «черновик» убран, старые черновики считаются тестом */
const STS: Status[] = ['идея', 'тест', 'готово'];
const norm = (s?: Status): Status | undefined => (s === 'черновик' ? 'тест' : s);

/** Рубашка колоды: цвет дома, знак героя, название крупно, механика внизу */
function Back({ d, onPress }: { d: Deck; onPress: () => void }) {
  const t = HOUSE_THEME[d.h];
  const done = (useProgress()[d.id] || []).length;
  const cnt = d.byFlow ? 'флоу' : d.cards && done ? `${Math.min(done, d.cards)} из ${d.cards}` : d.cards ? d.cards + ' ' + (d.cards % 10 === 1 && d.cards !== 11 ? 'карта' : [2, 3, 4].includes(d.cards % 10) && ![12, 13, 14].includes(d.cards) ? 'карты' : 'карт') : '';
  const cv = { name: d.name, mech: MECH[d.m[0]].name, cnt, ver: VERSIONS[d.id] ? verOf(d.id) : undefined, dot: ST_COL[d.st] };
  const cover = coverOf({ id: d.id, ...cv });
  if (cover) return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={d.name}
      style={({ pressed, hovered }: any) => [{ borderRadius: 14, alignItems: 'center', transform: [{ scale: pressed ? 0.97 : 1 }, { translateY: hovered ? -3 : 0 }] }]}>
      {cover}
      {BACKS[d.id] && cnt ? <Txt style={{ fontFamily: F.sansSemi, fontSize: 11, color: done ? C.peach : C.text2, marginTop: 4 }}>{cnt}</Txt> : null}
    </Pressable>
  );
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={d.name}
      style={({ pressed }) => [{ width: 132, height: 184, borderRadius: R.md, backgroundColor: t.s2, borderWidth: 1, borderColor: t.accent + '88', padding: 8, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <View style={{ flex: 1, borderRadius: R.sm + 2, borderWidth: 1, borderColor: t.accent + '44', backgroundColor: t.s1, alignItems: 'center', paddingHorizontal: 8, paddingTop: 10, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center' }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ST_COL[d.st] }} />
          <View style={{ flex: 1 }} />
          {d.ask ? <Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: C.peach }}>?</Txt> : null}
          {d.paid ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: t.label, letterSpacing: 1 }}>PRO</Txt> : null}
          {VERSIONS[d.id] ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.peach, marginLeft: 4 }}>{verOf(d.id)}</Txt> : null}
        </View>
        <Image source={HERO[d.h].fl} style={{ width: 54, height: 54, marginTop: 4, opacity: 0.95 }} resizeMode="contain" />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Txt numberOfLines={3} style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 20, color: C.cream, textAlign: 'center' }}>{d.name}</Txt>
        </View>
        <Txt numberOfLines={1} style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.2, color: t.label, textTransform: 'uppercase' }}>{MECH[d.m[0]].name}</Txt>
        {cnt ? <Txt style={{ fontFamily: F.sans, fontSize: 10, color: C.text2, marginTop: 2 }}>{cnt}</Txt> : null}
      </View>
    </Pressable>
  );
}

function Shelf({ title, lead, sub, list, open, wrap }: { title: string; lead?: React.ReactNode; sub: string; list: Deck[]; open: (d: Deck) => void; wrap?: boolean }) {
  return (
    <View style={{ gap: S.s2, marginTop: S.s4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3 }}>
        {lead}
        <View style={{ flex: 1 }}>
          <Txt style={[T.title, { color: C.cream }]}>{title}</Txt>
          <Txt style={[T.caption, { color: C.text2 }]}>{sub}</Txt>
        </View>
      </View>
      {wrap ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s3 }}>{list.map((d) => <Back key={d.id} d={d} onPress={() => open(d)} />)}</View> : (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.s3, paddingRight: S.s4 }} style={{ marginRight: -S.s4 }}>
        {list.map((d) => <Back key={d.id} d={d} onPress={() => open(d)} />)}
      </ScrollView>)}
    </View>
  );
}

function Passport({ d, close, setSt, play, openMech }: { d: Deck; close: () => void; setSt: (s: Status) => void; play: (k?: number) => void; openMech?: (m: Mech) => void }) {
  const t = HOUSE_THEME[d.h];
  const menu = d.cards > 1 ? cardMenu(d.id) : [];
  const done = doneOf(d.id);
  const [msg, setMsg] = useState('');
  return (
    <Screen house={d.h} foot={<Button title={d.cards ? (d.byFlow ? 'Играть' : menu.length ? 'Взять случайную карту' : 'Взять карту') : 'Карт ещё нет'} onPress={() => d.cards ? play() : setMsg('Наговори Claude темы — карты появятся тут')} />}>
      <Top back={close} kick={'ПАСПОРТ · ' + verOf(d.id) + ' · ' + HERO_NAME[d.h].toUpperCase() + ' · ' + d.cards + (d.cards === 1 ? ' карта' : d.cards > 1 && d.cards < 5 ? ' карты' : ' карт')} kickColor={t.label} />
      <View style={{ flexDirection: 'row', gap: S.s3, alignItems: 'center', marginTop: S.s2 }}>
        <Avatar h={d.h} size={40} />
        <Txt style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.cream, flex: 1 }}>{d.name}{d.ask ? ' ?' : ''}{d.paid ? ' · PRO' : ''}</Txt>
      </View>
      <Txt style={[T.body, { color: C.cream, marginTop: S.s2 }]}>{d.promise}</Txt>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: S.s3 }}>
        {STS.map((k) => (
          <Pressable key={k} onPress={() => setSt(k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: R.pill, borderWidth: 1, borderColor: d.st === k ? ST_COL[k] : 'rgba(246,234,214,0.14)', backgroundColor: d.st === k ? ST_COL[k] + '33' : 'transparent' }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ST_COL[k] }} />
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: C.cream }}>{k}</Txt>
          </Pressable>
        ))}
      </View>
      {menu.length ? (
        <>
          <Kicker color={t.label} style={{ marginTop: S.s6 }}>КАРТЫ КОЛОДЫ · ВЫБЕРИ ИЛИ ВОЗЬМИ СЛУЧАЙНУЮ</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 }}>
            {menu.map(([k, name, key], i) => {
              const ok = done.includes(key);
              return (
                <Pressable key={k} accessibilityLabel={'карта ' + name} onPress={() => play(k)} style={({ hovered }: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14,
                  borderWidth: 1.5, borderColor: hovered ? C.peach : i === 0 ? t.accent : 'rgba(246,234,214,0.16)', backgroundColor: hovered ? 'rgba(224,112,63,0.14)' : i === 0 ? t.s2 : 'rgba(246,234,214,0.04)', transform: [{ translateY: hovered ? -2 : 0 }] })}>
                  {i === 0 && !d.id.startsWith('zen-feel') ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1, color: t.label }}>НОВАЯ</Txt> : null}
                  <Txt style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.cream }}>{name}</Txt>
                  {ok ? <Txt style={{ fontSize: 13, color: '#3DD68C' }}>✓</Txt> : null}
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
      {FLOW[d.id] ? (
        <>
          <Kicker color={t.label} style={{ marginTop: S.s6 }}>КАК УСТРОЕНА КАРТА · {FLOW[d.id].length} {FLOW[d.id].length < 5 ? 'ШАГА' : 'ШАГОВ'}</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', rowGap: 10, marginTop: S.s3 }}>
            {FLOW[d.id].map(([mid, what], i) => {
              const m = MECH[mid]; const [bg, edge] = GCOL[m?.grp || 'формат'];
              return (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Pressable onPress={() => openMech && m && openMech(m)} style={({ hovered }: any) => ({ width: 70, alignItems: 'center', transform: [{ translateY: hovered ? -2 : 0 }] })}>
                    <View style={{ width: 66, height: 72, borderRadius: 13, backgroundColor: bg, borderWidth: 1, borderColor: edge, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                      <MIcon k={mid} size={24} color={edge} />
                      <Txt numberOfLines={2} style={{ fontFamily: F.sansSemi, fontSize: 9.5, lineHeight: 11, color: C.cream, paddingHorizontal: 3, textAlign: 'center' }}>{m?.name}</Txt>
                    </View>
                    <Txt numberOfLines={3} style={{ fontFamily: F.sans, fontSize: 10.5, lineHeight: 13, color: C.text2, textAlign: 'center', marginTop: 4 }}>{what}</Txt>
                  </Pressable>
                  {i < FLOW[d.id].length - 1 ? <Txt style={{ fontSize: 18, color: t.label, marginTop: 20, marginHorizontal: 1 }}>›</Txt> : null}
                </View>
              );
            })}
          </View>
          <Txt style={[T.caption, { color: C.text2, marginTop: S.s2 }]}>тап по плитке — механика с демо</Txt>
        </>
      ) : (
        <>
          <Kicker color={t.label} style={{ marginTop: S.s6 }}>МЕХАНИКИ</Kicker>
          <Txt style={[T.body, { color: C.text2, marginTop: S.s2 }]}>{d.m.map((id) => MECH[id].name).join(' · ')}</Txt>
        </>
      )}
      {AGREED[d.id] ? (
        <>
          <Kicker color={t.label} style={{ marginTop: S.s6 }}>ДОГОВОРИЛИСЬ</Kicker>
          {AGREED[d.id].map((g) => (
            <View key={g.from} style={{ marginTop: S.s3 }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: C.peach }}>{g.from}</Txt>
              {g.items.map((it, j) => (
                <View key={j} style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <Txt style={[T.caption, { color: t.label }]}>•</Txt>
                  <Txt style={[T.caption, { color: C.cream, flex: 1 }]}>{it}</Txt>
                </View>
              ))}
            </View>
          ))}
        </>
      ) : null}
      <Kicker color={t.label} style={{ marginTop: S.s6 }}>ВЕРСИИ</Kicker>
      {(VERSIONS[d.id] || [{ v: 'v0', date: '—', what: 'черновик идеи' }]).map((x, i) => (
        <View key={x.v} style={{ flexDirection: 'row', gap: S.s3, marginTop: S.s2, opacity: i ? 0.55 : 1 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 13, color: i ? C.text2 : C.peach, width: 38 }}>{x.v}</Txt>
          <View style={{ flex: 1 }}>
            <Txt style={[T.caption, { color: C.cream }]}>{x.date} · {x.what}{i ? ' · устарело' : ''}</Txt>
            {x.link ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>{x.link.map(([t2, u]) => (
              <Txt key={u + t2} {...({ href: u, hrefAttrs: { target: '_blank', rel: 'noopener' } } as any)} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: C.peach, fontFamily: F.sansSemi, fontSize: 11, color: C.peach, textDecorationLine: 'none' }}>↗ {t2}</Txt>
            ))}</View> : null}
          </View>
        </View>
      ))}
      {msg ? <Txt style={[T.caption, { color: C.peach, marginTop: S.s4, textAlign: 'center' }]}>{msg}</Txt> : null}
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}

export function Rubrika() {
  const [mode, setMode] = useState<'h' | 'm'>('h');
  const [openId, setOpen] = useState<string | null>(null);
  const [flt, setFlt0] = useState<Status[]>(() => (globalThis as Record<string, unknown>).__gabilFlt as Status[] ?? ['тест']);
  const setFlt = (v: Status[]) => { (globalThis as Record<string, unknown>).__gabilFlt = v; setFlt0(v); };
  const [stMap, setSt] = useStatus();
  const baseD: Deck = { id: 'base-42', h: 'zen', name: 'Путь к себе', promise: '42 карты про всё — пока целиком на тесте', m: ['story'], st: norm(stMap['base-42']) || 'тест', cards: 42 };
  const all = DECKS.map((d) => ({ ...d, st: norm(stMap[d.id] || d.st) as Status, cards: deckCards(d.id).length }));
  const [playing, setPlaying] = useState(false);
  const [pick, setPick] = useState<number | undefined>();
  const [mech, setMech] = useState<Mech | null>(null);
  const [panel, setPanel] = useState(false);
  const [mflt, setMflt] = useState<MSt[]>([]);
  const [mstar, setMstar] = useState(false);
  const [base, setBase] = useState(() => (globalThis as Record<string, unknown>).__fromGabil === 'base');
  const open = all.find((d) => d.id === openId);
  const { wide, v: view } = useView();
  useEffect(() => { setInner(!!(base || mech || open)); return () => setInner(false); }, [base, mech, open]);
  if (base) return <Base42 close={() => { (globalThis as Record<string, unknown>).__fromGabil = false; setBase(false); }} />;
  if (mech) return <MechPage m={mech} close={() => setMech(null)} />;
  if (open && playing) return <Play d={open} pick={pick} close={() => { setPlaying(false); setPick(undefined); setOpen(null); }} />;
  if (open) return <Passport d={open} close={() => setOpen(null)} setSt={(k) => setSt(open.id, k)} play={(k) => { setPick(k); setPlaying(true); }} openMech={setMech} />;
  const vis = flt.length ? all.filter((d) => flt.includes(d.st)) : all;
  const by = (h: HouseId) => vis.filter((d) => d.h === h);
  const go = (d: Deck) => setOpen(d.id);
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s2 }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 24, color: C.cream, flex: 1 }}>{mode === 'h' ? 'Колоды' : 'Механики'} <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>{mode === 'h' ? vis.length + '/' + all.length : MECHS.length}</Txt></Txt>
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(246,234,214,0.08)', borderRadius: R.pill, padding: 2 }}>
          {([['h', 'Колоды'], ['m', 'Механики']] as const).map(([k, l]) => (
            <Pressable key={k} onPress={() => setMode(k)} style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: R.pill, backgroundColor: mode === k ? C.peach : 'transparent' }}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: mode === k ? C.night : C.cream }}>{l}</Txt>
            </Pressable>
          ))}
          <Pressable onPress={() => { const g = globalThis as Record<string, unknown>; g.__fromGabil = 'game'; const v = g.__appV as { scr?: string } | undefined; storeGo((v && v.scr && v.scr !== 'gabil' ? v : { scr: 'o1' }) as never); }}
            style={({ hovered }: any) => ({ paddingHorizontal: 9, paddingVertical: 4, borderRadius: R.pill, backgroundColor: hovered ? 'rgba(246,234,214,0.14)' : 'transparent' })}>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: C.cream }}>Игра ›</Txt>
          </Pressable>
        </View>
      </View>
      {mode === 'h' ? (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: S.s3 }}>
        {STS.map((k) => {
          const on = flt.includes(k);
          return (
            <Pressable key={k} onPress={() => setFlt(on ? flt.filter((x) => x !== k) : [...flt, k])}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 3, borderRadius: R.pill, borderWidth: 1, borderColor: on ? ST_COL[k] : 'rgba(246,234,214,0.14)', backgroundColor: on ? ST_COL[k] + '33' : 'transparent' }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: ST_COL[k] }} />
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: C.cream }}>{k} {[...all, baseD].filter((d) => d.st === k).length}</Txt>
            </Pressable>
          );
        })}
        <Pressable accessibilityLabel="Фильтры и вид" onPress={() => setPanel(!panel)} style={({ hovered }: any) => ({ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: panel || hovered ? C.peach : 'rgba(246,234,214,0.18)', backgroundColor: panel ? 'rgba(224,112,63,0.14)' : 'transparent' })}><Txt style={{ fontSize: 12, color: C.cream }}>☰</Txt>{(mode === 'h' ? 0 : mflt.length + (mstar ? 1 : 0)) + (view !== 'auto' ? 1 : 0) ? <View style={{ minWidth: 15, height: 15, borderRadius: 8, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}><Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.night }}>{(mode === 'h' ? 0 : mflt.length + (mstar ? 1 : 0)) + (view !== 'auto' ? 1 : 0)}</Txt></View> : null}</Pressable>
      </View>
      ) : <View style={{ flexDirection: 'row', marginTop: 8 }}><Pressable accessibilityLabel="Фильтры и вид" onPress={() => setPanel(!panel)} style={({ hovered }: any) => ({ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: panel || hovered ? C.peach : 'rgba(246,234,214,0.18)', backgroundColor: panel ? 'rgba(224,112,63,0.14)' : 'transparent' })}><Txt style={{ fontSize: 12, color: C.cream }}>☰</Txt>{(mflt.length + (mstar ? 1 : 0)) + (view !== 'auto' ? 1 : 0) ? <View style={{ minWidth: 15, height: 15, borderRadius: 8, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}><Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.night }}>{(mflt.length + (mstar ? 1 : 0)) + (view !== 'auto' ? 1 : 0)}</Txt></View> : null}</Pressable></View>}
      {panel ? (
        <View style={{ marginTop: S.s2, padding: S.s3, borderRadius: R.md, backgroundColor: 'rgba(10,8,16,0.6)', borderWidth: 1, borderColor: 'rgba(246,234,214,0.12)', gap: S.s2 }}>
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>вид:</Txt>
        {([['auto', 'авто'], ['phone', 'телефон'], ['desk', 'компьютер']] as const).map(([k, l]) => (
          <Pressable key={k} onPress={() => setView(k)} style={({ hovered }: any) => ({ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, borderWidth: 1, borderColor: view === k ? C.peach : hovered ? 'rgba(246,234,214,0.4)' : 'rgba(246,234,214,0.15)' })}>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 11, color: view === k ? C.peach : C.text2 }}>{l}</Txt>
          </Pressable>
        ))}
      </View>
          {mode === 'm' ? <MechFilters flt={mflt} setFlt={setMflt} star={mstar} setStar={setMstar} /> : null}
        </View>
      ) : null}
      {mode === 'h'
        ? <View>{HERO_ORDER.map((h) => (
          by(h).length ? <View key={h}><Shelf wrap={wide} title={HERO_NAME[h]} sub={all.filter((d) => d.h === h).length + ' из 6 колод'} lead={<Avatar h={h} size={34} />} list={by(h)} open={go} /></View> : null
        ))}</View>
        : <MechList onOpen={setMech} flt={mflt} star={mstar} />}
      {mode === 'h' && (!flt.length || flt.includes(baseD.st)) ? <Shelf title="Сборная" sub="42 карты · пока не разобраны по колодам" list={[baseD]} open={() => setBase(true)} /> : null}
      <Txt style={[T.caption, { color: C.text2, textAlign: 'center', marginTop: S.s8 }]}>сборка {BUILD}</Txt>
      <View style={{ height: S.s12 }} />
    </Screen>
  );
}
