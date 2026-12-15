/** Габил: рубрикатор механик v2 — полки по тому, что игрок делает руками, квадратные карточки, статусы, версии, «где используем», «попробуй сам». */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { C, F, R, S, T } from '../theme';
import { Button, Chip, Field, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { DECKS, MECHS, MGROUPS, MVER, mverOf, type Deck, type Mech } from './data';
import { MIcon } from './MechIcons';
import { HAS_DEMO, MechDemo } from './MechDemo';
import { useMechNotes } from './cloud';
import { Play, deckCards } from './Play';

const STEP = ['ДАЁШЬ ИГРОКУ', 'ОН ДЕЛАЕТ', 'ПОЛУЧАЕТ'];
const CLR = ['#4EA8F2', C.peach, '#3DD68C'];

function Scheme({ io, big }: { io: [string, string, string]; big?: boolean }) {
  return (
    <View style={{ flexDirection: big ? 'column' : 'row', gap: big ? 6 : 4, marginTop: S.s2 }}>
      {io.map((x, i) => (
        <React.Fragment key={i}>
          <View style={{ flex: big ? undefined : 1, borderRadius: R.sm, borderWidth: 1, borderColor: CLR[i] + '66', backgroundColor: CLR[i] + '14', padding: big ? 12 : 7 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1, color: CLR[i] }}>{STEP[i]}</Txt>
            <Txt style={{ fontFamily: F.sans, fontSize: big ? 16 : 11, lineHeight: big ? 21 : 14, color: C.cream, marginTop: 2 }}>{x}</Txt>
          </View>
          {big && i < 2 ? <Txt style={{ color: C.text2, textAlign: 'center' }}>↓</Txt> : null}
        </React.Fragment>
      ))}
    </View>
  );
}

const sampleDeck = (m: Mech): Deck | null => {
  for (const d of DECKS) { const c = deckCards(d.id).findIndex((x) => x.m === m.id || (m.id === 'myth' && x.m === 'flip')); if (c >= 0) return { ...d, id: d.id }; }
  return null;
};


export const MST = ['идея', 'черновик', 'тест', 'используем'] as const;
export type MSt = (typeof MST)[number];
export const MST_COL: Record<MSt, string> = { идея: '#8E8A86', черновик: '#F2C94C', тест: '#4EA8F2', используем: '#3DD68C' };
export const GCOL: Record<string, [string, string]> = { выбирает: ['#2b2340', '#8f6fd1'], угадывает: ['#3a2230', '#d4537e'], собирает: ['#1e2b30', '#4fb3c9'], чат: ['#2a2318', '#e0703f'], действует: ['#1f2a1d', '#7fb069'], награды: ['#2e2617', '#d6b470'], формат: ['#22222b', '#9aa0b4'] };

const usedIn = (m: Mech) => DECKS.filter((d) => d.m.includes(m.id));
/** статус по умолчанию: в тест-колоде или комнате — используем; в черновике — черновик; иначе идея */
export function autoSt(m: Mech): MSt {
  const d = usedIn(m);
  if (m.rooms?.length || d.some((x) => x.st === 'тест' || x.st === 'готово')) return 'используем';
  if (d.some((x) => x.st === 'черновик')) return 'черновик';
  return 'идея';
}

function Square({ m, st, star, onPress }: { m: Mech; st: MSt; star?: boolean; onPress: () => void }) {
  const [bg, edge] = GCOL[m.grp || 'формат'];
  const idea = st === 'идея';
  const nd = usedIn(m).length, nr = m.rooms?.length || 0;
  return (
    <Pressable onPress={onPress} accessibilityLabel={m.name} style={({ hovered, pressed }: any) => ({ width: 104, height: 104, borderRadius: 14, backgroundColor: idea ? '#1c1820' : bg, borderWidth: 1, borderStyle: idea ? 'dashed' : 'solid', borderColor: hovered ? C.peach : idea ? '#5a4f5e' : edge, alignItems: 'center', justifyContent: 'space-between', padding: 7, transform: [{ translateY: hovered ? -2 : 0 }, { scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ position: 'absolute', top: 7, left: 7, width: 8, height: 8, borderRadius: 4, backgroundColor: MST_COL[st] }} />
      <Txt style={{ position: 'absolute', top: 3, right: 7, fontFamily: F.sansBold, fontSize: 10, color: idea ? C.text2 : C.peach }}>{mverOf(m.id)}</Txt>
      {star ? <Txt style={{ position: 'absolute', top: 18, right: 7, fontSize: 11, color: C.gold }}>★</Txt> : null}
      <View style={{ marginTop: 12 }}><MIcon k={m.id} size={30} color={idea ? '#8e8a86' : edge} /></View>
      <View style={{ alignItems: 'center' }}>
        <Txt numberOfLines={2} style={{ fontFamily: F.sansSemi, fontSize: 11, lineHeight: 13, color: idea ? C.text2 : C.cream, textAlign: 'center' }}>{m.name}</Txt>
        <Txt style={{ fontFamily: F.sans, fontSize: 10, color: C.text2 }}>{nd || nr ? `${nd ? nd + ' кол' : ''}${nd && nr ? ' · ' : ''}${nr ? nr + ' комн' : ''}` : 'нигде'}</Txt>
      </View>
    </Pressable>
  );
}

export function MechPage({ m, close }: { m: Mech; close: () => void }) {
  const [notes, setNote] = useMechNotes();
  const n = notes[m.id] || {};
  const st = (n.st as MSt) || autoSt(m);
  const [txt, setTxt] = useState(n.note || '');
  const [saved, setSaved] = useState(false);
  const [play, setPlay] = useState(false);
  const decks = usedIn(m);
  const sd = sampleDeck(m);
  if (play && sd) {
    const only = deckCards(sd.id).filter((x) => x.m === m.id || (m.id === 'myth' && x.m === 'flip'));
    return <Play d={sd} cards={only} close={() => setPlay(false)} />;
  }
  const vers = MVER[m.id] || [{ v: 'v0', date: '—', what: 'идея, ещё не собрана' }];
  const demo = HAS_DEMO.includes(m.id);
  return (
    <Screen foot={!demo && sd ? <Button title="Сыграть пример" onPress={() => setPlay(true)} /> : undefined}>
      <Top back={close} kick={'МЕХАНИКИ · ' + (m.grp || '').toUpperCase() + ' · ' + m.sec} />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.s3, gap: 10 }}>
        <MIcon k={m.id} size={38} color={GCOL[m.grp || 'формат'][1]} />
        <Txt style={[T.display, { color: C.cream, flex: 1 }]}>{m.name} <Txt style={{ fontFamily: F.sansBold, fontSize: 15, color: C.peach }}>{mverOf(m.id)}</Txt></Txt>
        <Pressable onPress={() => setNote(m.id, { star: !n.star })} hitSlop={10}><Txt style={{ fontSize: 30, color: n.star ? C.gold : C.text2 }}>{n.star ? '★' : '☆'}</Txt></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: S.s3 }}>
        {MST.map((k) => (
          <Pressable key={k} onPress={() => setNote(m.id, { st: k })} style={({ hovered }: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1.5, borderColor: st === k ? MST_COL[k] : hovered ? MST_COL[k] + '88' : 'rgba(246,234,214,0.15)', backgroundColor: st === k ? MST_COL[k] + '26' : 'transparent' })}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: MST_COL[k] }} />
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: st === k ? C.cream : C.text2 }}>{k}</Txt>
          </Pressable>
        ))}
      </View>
      <Txt style={[T.body, { color: C.text2, marginTop: S.s3 }]}>{m.does}</Txt>

      {demo ? <>
        <Txt style={[T.kicker, { color: C.text2, marginTop: S.s6 }]}>ПОПРОБУЙ САМ · 10 СЕКУНД</Txt>
        <View style={{ marginTop: S.s2 }}><MechDemo id={m.id} /></View>
      </> : null}

      {m.io ? <Scheme io={m.io} /> : null}

      <Txt style={[T.kicker, { color: C.text2, marginTop: S.s6 }]}>ГДЕ ИСПОЛЬЗУЕМ</Txt>
      <Txt style={[T.caption, { color: C.text2, marginTop: 4 }]}>колоды</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s2, marginTop: 4 }}>
        {decks.length ? decks.map((d) => <Chip key={d.id} title={d.name.replace('\u00AD', '') + ' · ' + d.st} />) : <Txt style={[T.caption, { color: C.text2 }]}>пока нигде</Txt>}
      </View>
      <Txt style={[T.caption, { color: C.text2, marginTop: 8 }]}>комнаты</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s2, marginTop: 4 }}>
        {m.rooms?.length ? m.rooms.map((r) => <Chip key={r} title={r} />) : <Txt style={[T.caption, { color: C.text2 }]}>пока нигде</Txt>}
      </View>

      <Txt style={[T.kicker, { color: C.text2, marginTop: S.s6 }]}>ВЕРСИИ</Txt>
      {vers.map((x, i) => (
        <View key={x.v} style={{ flexDirection: 'row', gap: S.s3, marginTop: S.s2, opacity: i ? 0.55 : 1 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 13, color: i ? C.text2 : C.peach, width: 38 }}>{x.v}</Txt>
          <View style={{ flex: 1 }}>
            <Txt style={[T.caption, { color: C.cream }]}>{x.date} · {x.what}{i ? ' · устарело' : ''}</Txt>
            {x.link ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>{x.link.map(([t2, u]) => (
              <Txt key={u + t2} {...({ href: u, hrefAttrs: { target: '_blank', rel: 'noopener' } } as any)} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: C.peach, fontFamily: F.sansSemi, fontSize: 11, color: C.peach }}>↗ {t2}</Txt>
            ))}</View> : null}
          </View>
        </View>
      ))}

      <Txt style={[T.kicker, { color: C.text2, marginTop: S.s6 }]}>ПРАВКА / КАК УСИЛИТЬ</Txt>
      <View style={{ marginTop: S.s2 }}>
        <Field label="Что не так, как сделать круче" value={txt} onChange={(v) => { setTxt(v); setSaved(false); }} max={600} />
      </View>
      <View style={{ flexDirection: 'row', marginTop: S.s2, gap: S.s2, alignItems: 'center' }}>
        <Chip title="Сохранить правку" on onPress={() => { setNote(m.id, { note: txt }); setSaved(true); }} />
        {saved ? <Txt style={[T.caption, { color: '#3DD68C' }]}>сохранено — Claude прочитает</Txt> : null}
      </View>
      <View style={{ height: S.s12 }} />
    </Screen>
  );
}

export function MechFilters({ flt, setFlt, star, setStar }: { flt: MSt[]; setFlt: (f: MSt[]) => void; star: boolean; setStar: (b: boolean) => void }) {
  const [notes] = useMechNotes();
  const stOf = (m: Mech) => (notes[m.id]?.st as MSt) || autoSt(m);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {MST.map((k) => {
        const on = flt.includes(k);
        return (
          <Pressable key={k} onPress={() => setFlt(on ? flt.filter((x) => x !== k) : [...flt, k])} style={({ hovered }: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1.5, borderColor: on ? MST_COL[k] : hovered ? MST_COL[k] + '88' : 'rgba(246,234,214,0.15)', backgroundColor: on ? MST_COL[k] + '26' : 'transparent' })}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: MST_COL[k] }} />
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: on ? C.cream : C.text2 }}>{k} {MECHS.filter((m) => stOf(m) === k).length}</Txt>
          </Pressable>
        );
      })}
      <Pressable onPress={() => setStar(!star)} style={{ paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1.5, borderColor: star ? C.gold : 'rgba(246,234,214,0.15)' }}><Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: star ? C.gold : C.text2 }}>★ {MECHS.filter((m) => notes[m.id]?.star).length}</Txt></Pressable>
    </View>
  );
}

export function MechList({ onOpen, flt, star }: { onOpen: (m: Mech) => void; flt: MSt[]; star: boolean }) {
  const [notes] = useMechNotes();
  const stOf = (m: Mech) => (notes[m.id]?.st as MSt) || autoSt(m);
  const vis = MECHS.filter((m) => (!flt.length || flt.includes(stOf(m))) && (!star || notes[m.id]?.star));
  return (
    <View>
      {MGROUPS.map(([g, label]) => {
        const list = vis.filter((m) => m.grp === g);
        if (!list.length) return null;
        return (
          <View key={g} style={{ marginTop: S.s6 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 11, letterSpacing: 1.3, color: C.text2 }}>{label} · {list.length}</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {list.map((m) => <Square key={m.id} m={m} st={stOf(m)} star={notes[m.id]?.star} onPress={() => onOpen(m)} />)}
            </View>
          </View>
        );
      })}
      <View style={{ height: S.s8 }} />
    </View>
  );
}
