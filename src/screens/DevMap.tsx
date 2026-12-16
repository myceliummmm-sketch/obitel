/**
 * Карта кадров комнаты «Кто я?» — только для разработчика.
 * Включается: ?dev в адресе (запоминается, ?dev=0 — выключить) или долгим нажатием на номер кадра в комнате.
 * Тап по плитке — сразу этот кадр, с демо-состоянием (поступки, три навыка, ключ), чтобы поздние экраны были живыми.
 */
import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { C, F, HOUSE_THEME } from '../theme';
import { Txt } from '../ui/text';
import { HOUSES, ORDER } from '../content/houses';
import { CARDS } from '../content/cards';
import { ART } from '../assets';
import { DEMO } from './devDemo';
import type { State, View as V } from '../state/store';
import { HERO_NAME, type Frame } from '../content/rooms/ktoya';
import { roomResult } from '../content/skills';
import { devInsight, set, skipOnboarding, useStore } from '../state/store';
import { roomArt } from '../objects/room';
import { sequence } from './Room';
import { EFRAMES, GUESS, LADDER_MAIN, STORIES, freshAns, type EmoAns } from '../content/rooms/emo';

/* ---------- эпизод 2 «Духи чувств» ---------- */
/** ответы «как будто прошёл»: чтобы табло, диплом и итоги были заполнены */
function emoDemo(): EmoAns {
  return {
    guess: GUESS.map((_, i) => (i % 4 === 3 ? 1 : 0)) as (0 | 1 | 2)[], often: 'joy', rare: 'anger',
    ladder: Object.fromEntries(LADDER_MAIN.map((id, i) => [id, (i % 3) as 0 | 1 | 2])), ladderOk: Object.fromEntries(LADDER_MAIN.map((id) => [id, true])),
    story: Object.fromEntries(STORIES.map((st, i) => [st.id, i !== 4])), you: 0, gift: 4, ms: [2400, 3100, 1900, 4200, 2800, 3600, 2200, 3000],
    mine: { joy: 0, fear: 2, trust: 0, anger: 1, surprise: 0, sad: 2, anticip: 1, disgust: 1 }, recipe: Object.fromEntries(STORIES.map((st, i) => [st.id, i !== 1])), aboutMe: ['ever'], me: Object.fromEntries(STORIES.map((st) => [st.id, st.id === 'ever' ? 0 : 1])), extra: [],
  };
}
function emoJump(at: string, full: boolean) {
  skipOnboarding();
  set((x) => { x.rooms.emo = { a: full ? emoDemo() : freshAns(), runs: 1, at } as never; x.v = { tab: 'hist', scr: 'emo' }; });
}
function emoImg(f: (typeof EFRAMES)[number]) {
  const own = 'emo-' + f.id;
  if (roomArt(own)) return roomArt(own);
  if (f.t === 'story') return roomArt('emo-story-' + STORIES[f.i].id);
  const bg = (f as { bg?: string }).bg;
  return bg ? roomArt(bg) : undefined;
}
const EMO_PART: Record<string, string> = { '1': 'Начало · кабинет Оракула · мастерская', '2': 'Испытания и истории', '3': 'Финал и итоги' };

/* ---------- флаг и открытие ---------- */
const LS = 'obitel:dev';
const subs = new Set<(v: boolean) => void>();
let open = false;
export function devOpen(v = true) {
  open = v;
  if (v) try { localStorage.setItem(LS, '1'); } catch { /* ок */ }
  subs.forEach((f) => f(v));
}
export function devEnabled(): boolean {
  if (Platform.OS !== 'web' || typeof location === 'undefined') return false;
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('dev')) localStorage.setItem(LS, q.get('dev') === '0' ? '0' : '1');
    return localStorage.getItem(LS) === '1';
  } catch { return false; }
}

/* ---------- демо-состояние ---------- */
const PICKS = { zen: 'zen-2', ever: 'ever-5', prisma: 'prisma-3', tech: 'tech-5', virgilia: 'virgilia-5', fenix: 'fenix-4', toxic: 'toxic-2' };
/** у навыка `${встреча}-${i}` фракция ORDER[i-1]: i = 1…7 даёт все семь разных — редкий итог */
const RARE = Object.fromEntries(ORDER.map((h, i) => [h, `${h}-${i + 1}`]));
const demoSeq = (rare: boolean) => {
  const picks = Object.values(rare ? RARE : PICKS);
  return sequence(roomResult(picks, picks.slice(0, 3)));
};

export function devJump(at: string, o: { g?: 'm' | 'f'; rare?: boolean } = {}) {
  const picks = o.rare ? RARE : PICKS;
  const seq = demoSeq(!!o.rare);
  const i = seq.findIndex((s) => s.key === at), i3 = seq.findIndex((s) => s.key === '3-01');
  skipOnboarding();
  set((x) => {
    if (o.g) x.p.g = o.g;
    x.rooms.ktoya = {
      picks: { ...picks }, top3: i > i3 ? Object.values(picks).slice(0, 3) : [], runs: 1, item: 1,
      key: at === '3-02', at,
    } as never;
    x.v = { tab: 'hist', scr: 'room' };
  });
}

/* ---------- остальная игра: демо-прогресс (все карты сыграны, раунды, инсайты) из автопрохода scripts/snapshots.mjs ---------- */
function gameJump(v: V, cur?: State['g']['cur']) {
  set((x) => {
    const d = JSON.parse(JSON.stringify(DEMO)) as State;
    const keep = { p: x.p, rooms: x.rooms };
    Object.assign(x, d, { rooms: keep.rooms, p: { ...d.p, g: keep.p.g, name: keep.p.name || d.p.name, keys: Math.max(keep.p.keys, d.p.keys) } });
    x.g = { ...x.g, cur: cur ?? null, done: false };
    x.v = v;
  });
}
const STEP_T: Record<string, string> = { scene: 'сцена', text: 'ответ', text3: '3 слова', choice: 'выбор', magic: 'магия', toggle: 'отметки', pick: 'выбор', confirm: 'подтвердить', result: 'итог' };
type Tile = { key: string; t: string; sub?: string; img?: unknown; color?: string; go: () => void };
function gameGroups(): [string, Tile[]][] {
  const onb: Tile[] = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 't1', 't2', 't3', 't31', 't4', 't5'].map((k) => ({ key: k, t: k, sub: k.startsWith('o') ? 'онбординг' : 'обучение', go: () => { gameJump({ scr: k }); set((x) => { x.onbDone = false; }); } }));
  const lastPi = Math.max(0, DEMO.plays.length - 1);
  const play: Tile[] = [
    { key: 'table', t: 'Стол', sub: 'колода', go: () => gameJump({ tab: 'ya', scr: 'table' }) },
    { key: 'draw', t: 'Вытянуть', sub: 'лицо карты', go: () => gameJump({ tab: 'ya', scr: 'draw' }, { id: DEMO.plays[0]?.id || '01', i: 0, a: {} }) },
    { key: 'trace', t: 'След', sub: 'после карты', go: () => gameJump({ tab: 'ya', scr: 'trace', pi: lastPi }) },
    { key: 'story', t: 'Сторис', sub: 'ответ карты', go: () => gameJump({ tab: 'ya', scr: 'story', pi: lastPi, sf: 0 }) },
  ];
  const ins: Tile[] = [{ key: 'shelf', t: 'Полка', sub: 'инсайты', go: () => gameJump({ tab: 'ins', scr: 'shelf' }) }];
  ORDER.forEach((h) => {
    const L = DEMO.books[h] || [];
    if (L.length) ins.push({ key: 'ins-' + h, t: HOUSES[h].hero, sub: 'инсайт', color: HOUSE_THEME[h].label, go: () => gameJump({ tab: 'ins', scr: 'insight', h, n: 0 }) });
    if (L.length) ins.push({ key: 'book-' + h, t: HOUSES[h].hero, sub: 'книга', color: HOUSE_THEME[h].label, go: () => gameJump({ tab: 'ins', scr: 'book', h }) });
  });
  const prof: Tile[] = [
    { key: 'prof', t: 'Профиль', go: () => gameJump({ tab: 'prof', scr: 'prof' }) },
    { key: 'wallet', t: 'Сокровищница', go: () => gameJump({ tab: 'hist', scr: 'wallet' }) },
    { key: 'hist', t: 'Эпизоды', sub: 'дорожка акта I', go: () => gameJump({ tab: 'hist', scr: 'hist' }) },
  ];
  return [['Онбординг и обучение', onb], ['Игра', play], ['Инсайт', ins], ['Профиль и эпизоды', prof]];
}

/* ---------- подписи ---------- */
const STEP: Record<string, string> = { intro: 'знакомство', sit: 'ситуация', ask: 'выбор', skill: 'навык', go: 'переход' };
const WRAP: Record<string, string> = { like: 'на кого похож', acts: 'поступки', gold: 'суперсила', why: 'почему', name: 'имя', meaning: 'смысл имени', card: 'карточка', gift: 'подарок' };
function label(f: Frame, sub?: number): string {
  switch (f.t) {
    case 'cover': return 'обложка';
    case 'promise': return `обещание ${f.n}`;
    case 'beat': return f.kick || (f.big ? 'крупная фраза' : 'сцена');
    case 'pick': return 'коробка';
    case 'gender': return 'обращение';
    case 'meet': return `${HERO_NAME[f.h]} · ${STEP[f.step]}`;
    case 'end2': return 'маяк 7 из 7';
    case 'final3': return 'выбор трёх';
    case 'flash': return 'ключ · тизер';
    case 'wrap': return `итоги · ${WRAP[f.w]}${f.w === 'like' ? ' ' + ((sub || 0) + 1) : ''}`;
    case 'egg': return 'пасхалка';
  }
}
const part = (id: string) => (id.startsWith('1-') ? 'Пролог' : id.startsWith('2-') ? 'Встречи' : 'Финал и итоги');

/* ---------- кнопка и сетка ---------- */
export function DevMap() {
  const [shown, setShown] = useState(open);
  const [on, setOn] = useState(devEnabled);
  const [g, setG] = useState<'m' | 'f'>('f');
  const [rare, setRare] = useState(false);
  const [mode, setMode] = useState<'ep' | 'ep2' | 'game' | 'cards'>('ep');
  const [full, setFull] = useState(true);
  const keys = useStore().p.keys;
  const { width } = useWindowDimensions();
  useEffect(() => {
    const f = (v: boolean) => { setShown(v); if (v) setOn(true); };
    subs.add(f);
    /* ?dev&at=2-12 — сразу на кадр */
    try { const at = new URLSearchParams(location.search).get('at'); if (on && at) devJump(at); } catch { /* ок */ }
    return () => { subs.delete(f); };
  }, []);
  if (!on) return null;
  const W = Math.min(width, 440), cols = W < 340 ? 3 : 4, gap = 8, tw = Math.floor((W - 24 - gap * (cols - 1)) / cols);
  const seq = demoSeq(rare);
  const groups: [string, typeof seq][] = [];
  seq.forEach((s) => { const p = part(s.key); const gr = groups.find((x) => x[0] === p); if (gr) gr[1].push(s); else groups.push([p, [s]]); });
  const Chip = ({ t, a, onPress }: { t: string; a: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 10, height: 28, borderRadius: 14, justifyContent: 'center', backgroundColor: a ? '#d6b470' : 'rgba(246,234,214,0.08)' }}>
      <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, color: a ? C.night : C.cream }}>{t}</Txt>
    </Pressable>
  );
  return (
    <>
      {!shown ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Карта кадров" onPress={() => devOpen(true)}
          style={{ position: 'absolute', right: 8, bottom: 96, height: 30, paddingHorizontal: 10, borderRadius: 15, justifyContent: 'center', backgroundColor: 'rgba(214,180,112,0.9)', zIndex: 50 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, color: C.night }}>◫ dev</Txt>
        </Pressable>
      ) : (
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(8,7,6,0.97)', zIndex: 60 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 12, flexWrap: 'wrap' }}>
            <Chip t="Эпизод 1" a={mode === 'ep'} onPress={() => setMode('ep')} />
            <Chip t="Эпизод 2" a={mode === 'ep2'} onPress={() => setMode('ep2')} />
            <Chip t="Игра" a={mode === 'game'} onPress={() => setMode('game')} />
            <Chip t="Карты" a={mode === 'cards'} onPress={() => setMode('cards')} />
            <View style={{ marginLeft: 'auto' }}><Chip t="× закрыть" a={false} onPress={() => devOpen(false)} /></View>
          </View>
          {/* ключи для проверки эпизодов */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginRight: 2 }}>ключей {keys}</Txt>
            <Chip t="+1 ключ" a={false} onPress={() => set((x) => { x.p.keys += 1; })} />
            <Chip t="+10 ключей" a={false} onPress={() => set((x) => { x.p.keys += 10; })} />
            <Chip t="0" a={false} onPress={() => set((x) => { x.p.keys = 0; })} />
          </View>
          {/* рука Оракула на главном экране: сколько карт осталось */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginRight: 2 }}>Оракул</Txt>
            {([['3 карты', 0], ['2 карты', 1], ['1 карта', 2], ['ожидание', 3]] as const).map(([t, n]) => (
              <Chip key={t} t={t} a={false} onPress={() => { skipOnboarding(); set((x) => { x.hand = { n, at: n === 3 ? Date.now() : 0 }; x.g.cur = null; x.v = { tab: 'ya', scr: 'table' }; }); devOpen(false); }} />
            ))}
          </View>
          {/* инсайты: сделать готовым к получению (с рулеткой) или сразу положить в ленту */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }}>
            <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginRight: 2 }}>Инсайт</Txt>
            <Chip t="готов к получению" a={false} onPress={() => { skipOnboarding(); devInsight(true); devOpen(false); }} />
            <Chip t="+1 в ленту" a={false} onPress={() => { skipOnboarding(); devInsight(false); }} />
            <Chip t="+5 💎" a={false} onPress={() => set((x) => { x.p.crystals += 5; })} />
          </View>
          {mode === 'ep' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginRight: 2 }}>кадров {seq.length}</Txt>
              <Chip t="она" a={g === 'f'} onPress={() => setG('f')} />
              <Chip t="он" a={g === 'm'} onPress={() => setG('m')} />
              <Chip t="редкий итог" a={rare} onPress={() => setRare(!rare)} />
            </View>
          ) : mode === 'ep2' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: C.text2, marginRight: 2 }}>кадров {EFRAMES.length}</Txt>
              <Chip t="ответы заполнены" a={full} onPress={() => setFull(true)} />
              <Chip t="с нуля" a={!full} onPress={() => setFull(false)} />
            </View>
          ) : null}
          <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 40 }}>
            {mode === 'ep2' ? Object.keys(EMO_PART).map((p) => (
              <View key={p} style={{ marginBottom: 14 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, color: C.text2, marginBottom: 8 }}>{EMO_PART[p].toUpperCase()}</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
                  {EFRAMES.filter((f) => f.id.startsWith(p + '-')).map((f) => {
                    const img = emoImg(f);
                    return (
                      <Pressable key={f.id} accessibilityRole="button" accessibilityLabel={'Эпизод 2 кадр ' + f.id} onPress={() => { emoJump(f.id, full); devOpen(false); }}
                        style={{ width: tw, height: Math.round(tw * 1.5), borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(246,234,214,0.15)', backgroundColor: '#1b1714' }}>
                        {img ? <Image source={img} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : null}
                        <View style={{ marginTop: 'auto', padding: 5, backgroundColor: 'rgba(8,7,6,0.78)' }}>
                          <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 13, color: '#d6b470' }}>{f.id}</Txt>
                          <Txt style={{ fontFamily: F.sans, fontSize: 9.5, lineHeight: 12, color: C.cream }} numberOfLines={2}>{f.t === 'beat' ? f.kick : (f.kick || f.t)}</Txt>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )) : mode === 'game' ? gameGroups().map(([p, list]) => (
              <View key={p} style={{ marginBottom: 14 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, color: C.text2, marginBottom: 8 }}>{p.toUpperCase()}</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
                  {list.map((x) => (
                    <Pressable key={x.key} accessibilityRole="button" accessibilityLabel={'Экран ' + x.key} onPress={() => { x.go(); devOpen(false); }}
                      style={{ width: tw, height: Math.round(tw * 0.9), borderRadius: 8, padding: 6, justifyContent: 'flex-end', borderWidth: 1, borderColor: x.color ? x.color + '88' : 'rgba(246,234,214,0.15)', backgroundColor: x.color ? x.color + '22' : '#1b1714' }}>
                      <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, color: '#d6b470' }} numberOfLines={1}>{x.t}</Txt>
                      {x.sub ? <Txt style={{ fontFamily: F.sans, fontSize: 9.5, lineHeight: 12, color: C.cream }} numberOfLines={2}>{x.sub}</Txt> : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            )) : mode === 'cards' ? ORDER.map((h) => (
              <View key={h} style={{ marginBottom: 14 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, color: HOUSE_THEME[h].label, marginBottom: 8 }}>{HOUSES[h].hero.toUpperCase()}</Txt>
                {Object.values(CARDS).filter((c) => c.house === h).map((c) => {
                  const a = DEMO.plays.find((x) => x.id === c.id)?.a || {};
                  const img = (ART.cards as Record<string, unknown>)[c.id];
                  return (
                    <View key={c.id} style={{ flexDirection: 'row', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                      <View style={{ width: 44, height: 62, borderRadius: 6, overflow: 'hidden', backgroundColor: '#1b1714', borderWidth: 1, borderColor: 'rgba(246,234,214,0.15)' }}>
                        {img ? <Image source={img as never} style={{ width: 44, height: 62 }} resizeMode="cover" /> : null}
                      </View>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Txt style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 15, color: C.cream }} numberOfLines={1}>{c.id} · {c.title}</Txt>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
                          {c.steps.map((st, i) => (
                            <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Карта ${c.id} шаг ${i}`} onPress={() => { gameJump({ tab: 'ya', scr: 'card' }, { id: c.id, i, a: JSON.parse(JSON.stringify(a)) }); devOpen(false); }}
                              style={{ paddingHorizontal: 7, height: 24, borderRadius: 12, justifyContent: 'center', backgroundColor: 'rgba(246,234,214,0.08)' }}>
                              <Txt style={{ fontFamily: F.sansBold, fontSize: 10.5, lineHeight: 13, color: C.cream }}>{i} {STEP_T[st.t] || st.t}</Txt>
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )) : groups.map(([p, list]) => (
              <View key={p} style={{ marginBottom: 14 }}>
                <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, color: C.text2, marginBottom: 8 }}>{p.toUpperCase()}</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
                  {list.map((s) => {
                    const img = roomArt(s.f.id);
                    const h = s.f.t === 'meet' ? s.f.h : null;
                    return (
                      <Pressable key={s.key} accessibilityRole="button" accessibilityLabel={'Кадр ' + s.key} onPress={() => { devJump(s.key, { g, rare }); devOpen(false); }}
                        style={{ width: tw, height: Math.round(tw * 1.5), borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(246,234,214,0.15)', backgroundColor: h ? HOUSE_THEME[h].label + '33' : '#1b1714' }}>
                        {img ? <Image source={img} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : null}
                        <View style={{ marginTop: 'auto', padding: 5, backgroundColor: 'rgba(8,7,6,0.78)' }}>
                          <Txt style={{ fontFamily: F.sansBold, fontSize: 11, lineHeight: 13, color: '#d6b470' }}>{s.key.replace('#', '·')}</Txt>
                          <Txt style={{ fontFamily: F.sans, fontSize: 9.5, lineHeight: 12, color: C.cream }} numberOfLines={2}>{label(s.f, s.sub)}</Txt>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </>
  );
}
