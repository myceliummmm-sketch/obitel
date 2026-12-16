/** Габил: проигрыватель карт колоды в виде псевдочата. Одна механика = один способ ответить. */
import { FeelDeck, drawOne, feelSub, feelTitle, type Item } from './Feel';
import { EMO } from '../content/rooms/emo';
import { COMPLEX } from '../content/emoDeck';
import { DrawGate } from './Draw';
import { BreathCard } from './Breath';
import { SurvivorCard } from './Trap';
import { doneOf, markDone } from './progress';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { C, F, HOUSE_THEME, R, S, T } from '../theme';
import { Avatar, Button, Chip, Field, Screen, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { HERO_NAME, MECH, verOf, type Deck } from './data';
import CARDS from './cards.json';
import { KinoCard } from './Kino';
import { KinoChat } from './KinoChat';
import { FeelChat } from './FeelChat';
import { PracticeChat } from './PracticeChat';
import { TrapChat } from './TrapChat';
import { DiscCard } from './Disc';
import { Big5Card } from './Big5';
import { WiseCard } from './Wise';

type Card = Record<string, any>;
export const deckCards = (id: string): Card[] => id === 'fen-tests' ? [{ m: 'big5', t: 'Big Five' }, { m: 'disc', t: 'DISC' }] : id === 'zen-practice' ? [{ m: 'breath', t: 'Квадратное дыхание' }] : id === 'tox-traps' ? [{ m: 'trap', t: 'Ошибка выжившего' }] : id === 'virg-kino' ? [{ m: 'kino', t: 'Фильм под чувство' }] : id === 'virg-wise' ? [{ m: 'wise', t: 'Эпиктет · о мнениях' }, { m: 'wise', t: 'Марк Аврелий · о счастье' }] : id === 'zen-feel' ? Array.from({ length: 36 }, () => ({ m: 'feel' })) : ((CARDS as Record<string, Card[]>)[id] || []);
/** список карт колоды для выбора в паспорте: [индекс в deckCards, название, ключ пройденности]; новые — первыми */
export function cardMenu(id: string): [number, string, string][] {
  const all = deckCards(id);
  if (id === 'zen-feel') return all.map((_, k) => [k, k < EMO.length ? EMO[k].name : COMPLEX[k - EMO.length].name, k < EMO.length ? EMO[k].id : 'c' + (k - EMO.length)]);
  const m = all.map((c, k) => [k, c.t || MECH[c.m]?.name || 'Карта ' + (k + 1), c.m === 'big5' || c.m === 'disc' ? c.m : c.m === 'trap' ? 'survivor' : c.m === 'breath' ? 'box' : String(k)] as [number, string, string]);
  return (CARDS as Record<string, Card[]>)[id] ? m.reverse() : m;
}
export const feelItemAt = (k: number): Item => (k < EMO.length ? { kind: 'simple', id: EMO[k].id } : { kind: 'complex', i: k - EMO.length });
const MID: Record<string, string> = { mirror: 'mirror', who: 'who', myth: 'myth', puzzle: 'puzzle', exp: 'exp', ritual: 'ritual', post: 'post', co: 'co', bridge: 'bridge', flip: 'myth' };
const shuffle = <X,>(a: X[], seed: number) => a.map((x, i) => [x, ((i + 1) * 9301 + seed * 49297) % 233280] as const).sort((p, q) => p[1] - q[1]).map((p) => p[0]);

function HeroMsg({ d, text }: { d: Deck; text: string }) {
  const t = HOUSE_THEME[d.h];
  return (
    <View style={{ flexDirection: 'row', gap: S.s2, alignItems: 'flex-end', marginTop: S.s3, paddingRight: 40 }}>
      <Avatar h={d.h} size={30} />
      <View style={{ flexShrink: 1, backgroundColor: t.s2, borderRadius: R.md, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Txt style={[T.body, { color: C.cream }]}>{text}</Txt>
      </View>
    </View>
  );
}
function MyMsg({ text }: { text: string }) {
  return (
    <View style={{ alignSelf: 'flex-end', marginTop: S.s3, marginLeft: 50, backgroundColor: C.peach, borderRadius: R.md, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 8 }}>
      <Txt style={{ fontFamily: F.hand, fontSize: 20, lineHeight: 24, color: C.night }}>{text}</Txt>
    </View>
  );
}

/** Одна карта: вопрос → ответ кнопками → ответ мира → 👍/👎 */
function CardChat({ d, c, seed, done }: { d: Deck; c: Card; seed: number; done: (v: 'up' | 'down') => void }) {
  const t = HOUSE_THEME[d.h];
  const [me, setMe] = useState<string | null>(null);
  const [reply, setReply] = useState<string[]>([]);
  const [txt, setTxt] = useState('');
  const [ord, setOrd] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const pick = (label: string, ans: string[]) => { setMe(label); setReply(ans.filter(Boolean)); };
  const opts = useMemo(() => {
    if (c.m === 'mirror') return (c.o as [string, string][]).map(([l, a]) => ({ l, a: [a] }));
    if (c.m === 'who' || (c.m === 'puzzle' && c.o)) {
      const right = c.o[c.r];
      return shuffle((c.o as string[]).map((l) => ({ l, a: l === right ? ['Да, это ' + right + '.', ...(c.f || [c.e])] : ['Нет. Это ' + right + '.', ...(c.f || [c.e])] })), seed);
    }
    if (c.m === 'myth') return [{ l: 'Правда', a: [(c.r === 0 ? 'Верно. ' : 'Нет. ') + (c.e || '')] }, { l: 'Миф', a: [(c.r === 1 ? 'Верно. ' : 'Нет. ') + (c.e || '')] }];
    if (c.m === 'flip') return [{ l: 'Открыть', a: [c.e] }];
    if (c.m === 'exp') return ['Хочу такое', 'Не хочу'].map((l) => ({ l: c.rw ? l : l === 'Хочу такое' ? 'Да, про меня' : 'Нет', a: [c.rw ? '2036: ' + c.fu : c.e] }));
    if (c.m === 'ritual') return [{ l: 'Беру на сегодня', a: ['Записал(а). Вечером спрошу, как прошло.'] }, { l: 'Не сегодня', a: ['Ок, без следа.'] }];
    return null;
  }, [c, seed]);
  const q = c.m === 'ritual' ? c.x : c.m === 'flip' ? c.q : c.q;
  return (
    <View>
      <Txt style={[T.kicker, { color: t.label, marginTop: S.s2 }]}>{(MECH[MID[c.m]]?.name || c.m).toUpperCase()} · {c.t}</Txt>
      <HeroMsg d={d} text={q} />
      {me ? <MyMsg text={me} /> : null}
      {reply.map((r, i) => <HeroMsg key={i} d={d} text={r} />)}
      {!me && opts ? (
        <View style={{ gap: S.s2, marginTop: S.s4 }}>
          {opts.map((o) => <Chip key={o.l} title={o.l} onPress={() => pick(o.l, o.a)} />)}
        </View>
      ) : null}
      {!me && c.ord ? (
        <View style={{ gap: S.s2, marginTop: S.s4 }}>
          <Txt style={[T.caption, { color: C.text2 }]}>Тапай по порядку · {ord.length}/{c.ord.length}{miss >= 2 ? ' · подсказка: первым — «' + c.ord[ord.length] + '»' : ''}</Txt>
          {shuffle(c.ord as string[], seed).filter((x) => !ord.includes(x)).map((x) => (
            <Chip key={x} title={x} onPress={() => {
              if (x !== c.ord[ord.length]) { setMiss(miss + 1); return; }
              const n = [...ord, x]; setOrd(n);
              if (n.length === c.ord.length) pick(n.join(' → '), ['Собрано.']);
            }} />
          ))}
        </View>
      ) : null}
      {!me && !opts && !c.ord ? (
        <View style={{ marginTop: S.s4, gap: S.s2 }}>
          <Field label={c.ph || 'твой ответ'} value={txt} onChange={setTxt} max={120} small />
          <Chip title="Готово" on onPress={() => txt.trim() && pick(txt.trim(), [])} />
        </View>
      ) : null}
      {me ? (
        <View style={{ flexDirection: 'row', gap: S.s3, marginTop: S.s6, justifyContent: 'center' }}>
          {(['up', 'down'] as const).map((v) => (
            <Pressable key={v} onPress={() => done(v)} style={{ width: 64, height: 48, borderRadius: R.pill, backgroundColor: t.s2, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontSize: 22 }}>{v === 'up' ? '👍' : '👎'}</Txt>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function Play({ d, close, cards, pick }: { d: Deck; close: () => void; cards?: Card[]; pick?: number }) {
  /* логика Оракула: берёшь одну карту — короткий флоу — и назад. Сначала непройденные. */
  const [list] = useState(() => {
    const all = cards || deckCards(d.id);
    if (pick != null && all[pick]) return [{ ...all[pick], _k: pick }];
    if (cards || all.length <= 1) return all;
    const done = doneOf(d.id);
    if (d.id === 'fen-tests') { const f = all.find((x) => !done.includes(x.m)); return [f || all[Math.floor(Math.random() * all.length)]]; }
    const fresh = all.map((_, k) => k).filter((k) => !done.includes(String(k)));
    const pool = fresh.length ? fresh : all.map((_, k) => k);
    const k = pool[Math.floor(Math.random() * pool.length)];
    return [{ ...all[k], _k: k }];
  });
  const [i, setI] = useState(0);
  const [rates, setRates] = useState<string[]>([]);
  const c = list[i];
  const [fi] = useState<Item>(() => (pick != null && d.id === 'zen-feel' ? feelItemAt(pick) : drawOne()));
  if (c && c.m === 'feel') return <DrawGate d={d} title={feelTitle(fi)} sub={feelSub(fi)} close={close}><FeelChat title={`${d.name} ${verOf(d.id)}`} close={close} item={fi} /></DrawGate>;
  if (c && c.m === 'breath') return <DrawGate d={d} title="Квадратное дыхание" sub="Минута — повторяй за огоньком" close={close}><PracticeChat title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'big5') return <DrawGate d={d} title="Тест Big Five" sub="Пять черт личности · 20 фраз" close={close}><Big5Card title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'disc') return <DrawGate d={d} title="Тест DISC" sub="Какая ты буква: D, I, S или C?" close={close}><DiscCard title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'trap') return <DrawGate d={d} title="Ловушка мозга" sub="??? · попробуй не попасться" close={close}><TrapChat title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'feel-old') return <DrawGate d={d} title={feelTitle(fi)} sub={feelSub(fi)} close={close}><FeelDeck title={`${d.name} ${verOf(d.id)}`} close={close} item={fi} /></DrawGate>;
  if (c && c.m === 'breath') return <DrawGate d={d} title="Квадратное дыхание" sub="Минута — повторяй за огоньком" close={close}><BreathCard title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'trap') return <DrawGate d={d} title="Ловушка мозга" sub="??? · попробуй не попасться" close={close}><SurvivorCard title={`${d.name} ${verOf(d.id)}`} close={close} /></DrawGate>;
  if (c && c.m === 'wise') return <DrawGate d={d} title={c.t || 'Простая мудрость'} sub="Угадай, как закончил мудрец" close={close}><WiseCard title={`${d.name} ${verOf(d.id)}`} close={close} idx={c._k ?? 0} /></DrawGate>;
  if (c && c.m === 'kino') return <KinoChat title={`${d.name} ${verOf(d.id)}`} close={close} />;
  return (
    <DrawGate d={d} title={c?.t && c.t !== 'Мини-игра' ? c.t : (MECH[c?.m]?.name || d.name)} close={close}>
    <Screen house={d.h}>
      <Top back={close} kick={`${d.name.replace('­', '').toUpperCase()} ${verOf(d.id)} · ${HERO_NAME[d.h].toUpperCase()}`} kickColor={HOUSE_THEME[d.h].label} />
      {c && c.m === 'kino' ? <KinoCard key={i} done={(v) => { setRates([...rates, v]); if (i + 1 >= list.length) close(); else setI(i + 1); }} /> : c ? <CardChat key={i} d={d} c={c} seed={i + 7} done={(v) => { markDone(d.id, c._k ?? i); setRates([...rates, v]); if (i + 1 >= list.length) close(); else setI(i + 1); }} /> : (
        <View style={{ marginTop: S.s8, gap: S.s4 }}>
          <Txt style={[T.title, { color: C.cream }]}>Колода пройдена</Txt>
          <Txt style={[T.body, { color: C.text2 }]}>👍 {rates.filter((r) => r === 'up').length} · 👎 {rates.filter((r) => r === 'down').length}</Txt>
          <Button title="К колодам" onPress={close} />
        </View>
      )}
      <View style={{ height: S.s12 }} />
    </Screen>
    </DrawGate>
  );
}
