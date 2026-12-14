/** Габил: каталог механик — суть схемой «даёшь → делаешь → получаешь», пример, колоды, звезда и правка. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { C, F, R, S, T } from '../theme';
import { Button, Chip, Field, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { DECKS, MECHS, type Deck, type Mech } from './data';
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

export function MechPage({ m, close }: { m: Mech; close: () => void }) {
  const [notes, setNote] = useMechNotes();
  const n = notes[m.id] || {};
  const [txt, setTxt] = useState(n.note || '');
  const [saved, setSaved] = useState(false);
  const [play, setPlay] = useState(false);
  const decks = DECKS.filter((d) => d.m.includes(m.id));
  const sd = sampleDeck(m);
  if (play && sd) {
    const only = deckCards(sd.id).filter((x) => x.m === m.id || (m.id === 'myth' && x.m === 'flip'));
    return <Play d={sd} cards={only} close={() => setPlay(false)} />;
  }
  return (
    <Screen foot={sd ? <Button title="Сыграть пример" onPress={() => setPlay(true)} /> : undefined}>
      <Top back={close} kick={'МЕХАНИКА · ' + m.where.toUpperCase() + ' · ' + m.sec} />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.s3 }}>
        <Txt style={[T.display, { color: C.cream, flex: 1 }]}>{m.name}</Txt>
        <Pressable onPress={() => setNote(m.id, { star: !n.star })} hitSlop={10}><Txt style={{ fontSize: 30, color: n.star ? C.gold : C.text2 }}>{n.star ? '★' : '☆'}</Txt></Pressable>
      </View>
      <Txt style={[T.body, { color: C.text2, marginTop: S.s2 }]}>{m.does}</Txt>
      {m.io ? <Scheme io={m.io} big /> : null}
      <Txt style={[T.kicker, { color: C.text2, marginTop: S.s6 }]}>В КОЛОДАХ · {decks.length}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s2, marginTop: S.s2 }}>
        {decks.length ? decks.map((d) => <Chip key={d.id} title={d.name.replace('­', '')} />) : <Txt style={[T.caption, { color: C.text2 }]}>пока нигде</Txt>}
      </View>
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

export function MechList({ onOpen }: { onOpen: (m: Mech) => void }) {
  const [notes] = useMechNotes();
  const [star, setStar] = useState(false);
  const setOpen = onOpen;
  const list = MECHS.filter((m) => !star || notes[m.id]?.star);
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: S.s3 }}>
        <Chip title={'★ выбранные ' + MECHS.filter((m) => notes[m.id]?.star).length} on={star} onPress={() => setStar(!star)} />
      </View>
      {list.map((m) => {
        const n = notes[m.id] || {};
        const used = DECKS.filter((d) => d.m.includes(m.id)).length;
        return (
          <Pressable key={m.id} onPress={() => setOpen(m)} style={({ pressed }) => [{ marginTop: S.s3, padding: S.s3, borderRadius: R.md, backgroundColor: 'rgba(246,234,214,0.06)', borderWidth: 1, borderColor: n.star ? C.gold + '99' : 'rgba(246,234,214,0.1)', opacity: pressed ? 0.8 : 1 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s2 }}>
              <Txt style={{ fontFamily: F.serif, fontSize: 20, color: C.cream, flex: 1 }}>{m.name}</Txt>
              {n.note ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.peach }}>ПРАВКА</Txt> : null}
              <Txt style={[T.caption, { color: C.text2 }]}>{m.sec} · {used} кол.</Txt>
              <Txt style={{ fontSize: 18, color: n.star ? C.gold : C.text2 }}>{n.star ? '★' : '☆'}</Txt>
            </View>
            {m.io ? <Scheme io={m.io} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
