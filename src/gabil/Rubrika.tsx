/** Габил: рубрикатор колод. Герои ↔ механики, паспорт колоды. Только в ветке gabil. */
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { C, F, HOUSE_THEME, R, S, T, type HouseId } from '../theme';
import { HERO } from '../assets';
import { Avatar, Button, Chip, Head, Kicker, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { DECKS, HERO_NAME, HERO_ORDER, MECH, MECHS, type Deck } from './data';

const ST_COL: Record<string, string> = { идея: 'rgba(246,234,214,0.35)', черновик: C.gold, тест: C.peach, готово: C.leaf };

/** Рубашка колоды: цвет дома, знак героя, название крупно, механика внизу */
function Back({ d, onPress }: { d: Deck; onPress: () => void }) {
  const t = HOUSE_THEME[d.h];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={d.name}
      style={({ pressed }) => [{ width: 132, height: 184, borderRadius: R.md, backgroundColor: t.s2, borderWidth: 1, borderColor: t.accent + '88', padding: 8, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <View style={{ flex: 1, borderRadius: R.sm + 2, borderWidth: 1, borderColor: t.accent + '44', backgroundColor: t.s1, alignItems: 'center', paddingHorizontal: 8, paddingTop: 10, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center' }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ST_COL[d.st] }} />
          <View style={{ flex: 1 }} />
          {d.ask ? <Txt style={{ fontFamily: F.sansBold, fontSize: 12, color: C.peach }}>?</Txt> : null}
          {d.paid ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: t.label, letterSpacing: 1 }}>PRO</Txt> : null}
        </View>
        <Image source={HERO[d.h].fl} style={{ width: 54, height: 54, marginTop: 4, opacity: 0.95 }} resizeMode="contain" />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Txt numberOfLines={3} style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 20, color: C.cream, textAlign: 'center' }}>{d.name}</Txt>
        </View>
        <Txt numberOfLines={1} style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.2, color: t.label, textTransform: 'uppercase' }}>{MECH[d.m[0]].name}</Txt>
      </View>
    </Pressable>
  );
}

function Shelf({ title, lead, sub, list, open }: { title: string; lead?: React.ReactNode; sub: string; list: Deck[]; open: (d: Deck) => void }) {
  return (
    <View style={{ gap: S.s2, marginTop: S.s6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.s3 }}>
        {lead}
        <View style={{ flex: 1 }}>
          <Txt style={[T.title, { color: C.cream }]}>{title}</Txt>
          <Txt style={[T.caption, { color: C.text2 }]}>{sub}</Txt>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.s3, paddingRight: S.s4 }} style={{ marginRight: -S.s4 }}>
        {list.map((d) => <Back key={d.id} d={d} onPress={() => open(d)} />)}
      </ScrollView>
    </View>
  );
}

function Passport({ d, close }: { d: Deck; close: () => void }) {
  const t = HOUSE_THEME[d.h];
  const [msg, setMsg] = useState('');
  return (
    <Screen house={d.h} foot={<Button title={d.cards ? 'Играть карту' : 'Карт ещё нет'} onPress={() => setMsg(d.cards ? 'Мини-игры подключаю следующим шагом' : 'Наговори Claude темы — карты появятся тут')} />}>
      <Top back={close} kick={'ПАСПОРТ КОЛОДЫ · ' + HERO_NAME[d.h].toUpperCase()} kickColor={t.label} />
      <View style={{ flexDirection: 'row', gap: S.s4, alignItems: 'center', marginTop: S.s4 }}>
        <Avatar h={d.h} size={64} />
        <View style={{ flex: 1 }}>
          <Txt style={[T.display, { color: C.cream }]}>{d.name}{d.ask ? ' ?' : ''}</Txt>
        </View>
      </View>
      <Txt style={[T.question, { color: C.cream, marginTop: S.s4 }]}>{d.promise}</Txt>
      <View style={{ flexDirection: 'row', gap: S.s2, marginTop: S.s4, flexWrap: 'wrap' }}>
        <Chip title={'статус: ' + d.st} on />
        <Chip title={d.cards + ' карт'} />
        {d.paid ? <Chip title="платная" /> : null}
        {d.ask ? <Chip title="имя под вопросом" /> : null}
      </View>
      <Kicker color={t.label} style={{ marginTop: S.s6 }}>МЕХАНИКИ</Kicker>
      {d.m.map((id) => {
        const m = MECH[id];
        return (
          <View key={id} style={{ marginTop: S.s3, padding: S.s4, borderRadius: R.md, backgroundColor: t.s2, gap: 4 }}>
            <View style={{ flexDirection: 'row' }}>
              <Txt style={[T.title, { color: C.cream, flex: 1 }]}>{m.name}</Txt>
              <Txt style={[T.caption, { color: t.label }]}>{m.sec}</Txt>
            </View>
            <Txt style={[T.body, { color: C.text2 }]}>{m.does}</Txt>
          </View>
        );
      })}
      {msg ? <Txt style={[T.caption, { color: C.peach, marginTop: S.s4, textAlign: 'center' }]}>{msg}</Txt> : null}
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}

export function Rubrika() {
  const [mode, setMode] = useState<'h' | 'm'>('h');
  const [open, setOpen] = useState<Deck | null>(null);
  if (open) return <Passport d={open} close={() => setOpen(null)} />;
  const by = (h: HouseId) => DECKS.filter((d) => d.h === h);
  return (
    <Screen>
      <Head kick="МОЙ СТОЛ · ГАБИЛ" title={'Колоды и механики'} />
      <Txt style={[T.caption, { color: C.text2, marginTop: S.s2 }]}>{DECKS.length} колод · {MECHS.length} механик · тап по рубашке — паспорт</Txt>
      <View style={{ flexDirection: 'row', gap: S.s2, marginTop: S.s4 }}>
        <Chip title="Герои" on={mode === 'h'} onPress={() => setMode('h')} />
        <Chip title="Механики" on={mode === 'm'} onPress={() => setMode('m')} />
      </View>
      <View style={{ flexDirection: 'row', gap: S.s4, marginTop: S.s3, flexWrap: 'wrap' }}>
        {Object.entries(ST_COL).map(([k, c]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} />
            <Txt style={[T.caption, { color: C.text2 }]}>{k}</Txt>
          </View>
        ))}
      </View>
      {mode === 'h'
        ? HERO_ORDER.map((h) => (
          <Shelf key={h} title={HERO_NAME[h]} sub={by(h).length + ' из 6 колод'} lead={<Avatar h={h} size={44} />} list={by(h)} open={setOpen} />
        ))
        : MECHS.map((m) => {
          const list = DECKS.filter((d) => d.m.includes(m.id));
          return <Shelf key={m.id} title={m.name} sub={`${m.does} · ${m.sec} · ${list.length} колод`} list={list} open={setOpen} />;
        })}
      <View style={{ height: S.s12 }} />
    </Screen>
  );
}
