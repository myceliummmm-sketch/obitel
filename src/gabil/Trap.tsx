/** Габил: «Ловушки мозга» · карта «Ошибка выжившего» v1 (флоу v4 от 15.12).
 *  Табличка «???» → история 1943 → тап по самолёту → щёлк (название открылось) → в жизни ×3 → о себе → медаль. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C, F, HOUSE_THEME, S } from '../theme';
import { Avatar, Button, Field, Screen, TextBtn, Top } from '../ui/kit';
import { Txt } from '../ui/text';
import { doneOf, markDone } from './progress';

const T = HOUSE_THEME.toxic;
const CY = '#3ae0e0', RED = '#e24b4a', HULL = '#2b3440', EDGE = '#6b7886', CREAM = C.cream;
export const TRAP_IDS = ['survivor'];

export type Zone = 'wings' | 'tail' | 'motor';
export const ZONE_NAME: Record<Zone, string> = { wings: 'крылья', tail: 'хвост', motor: 'мотор' };
export const LIFE: [string, string, string][] = [
  ['cap', '«Он бросил вуз и разбогател. Значит, вуз не нужен».', 'Тысячи бросивших, кто не разбогател. Про них не пишут.'],
  ['smoke', '«Бабушка курила всю жизнь и дожила до 90».', 'Тех, кто от курения умер рано. Они уже ничего не расскажут.'],
  ['house', '«Раньше строили на века — вон сколько старых домов стоит».', 'Плохие старые дома давно рухнули. Остались только крепкие.'],
];

/** табличка вверху: закрыта «???» → открывается на щёлк */
export function Plate({ open }: { open: boolean }) {
  const a = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => { if (open) Animated.timing(a, { toValue: 1, duration: 500, easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start(); }, [open]);
  return (
    <Animated.View style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: CY, backgroundColor: open ? CY : 'rgba(58,224,224,0.06)', transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1] }) }] }}>
      <Svg width={14} height={16} viewBox="0 0 14 16"><G stroke={open ? '#002727' : CY} strokeWidth={1.8} fill="none" strokeLinecap="round"><Rect x={1.5} y={7} width={11} height={8} rx={2} /><Path d={open ? 'M4 7 V4.5 a3 3 0 0 1 6 -1' : 'M4 7 V4.5 a3 3 0 0 1 6 0 V7'} /></G></Svg>
      <Txt style={{ fontFamily: F.sansBold, fontSize: 13, letterSpacing: 0.6, color: open ? '#002727' : CY }}>{open ? 'Ошибка выжившего' : 'Ловушка мозга · ???'}</Txt>
    </Animated.View>
  );
}

/** самолёт сверху, viewBox 300×240, нос вверх */
const PLANE = {
  body: 'M150 26 C160 26 164 46 164 66 L164 192 L158 214 L142 214 L136 192 L136 66 C136 46 140 26 150 26 Z',
  wl: 'M136 92 L18 122 L18 138 L136 130 Z', wr: 'M164 92 L282 122 L282 138 L164 130 Z',
  tl: 'M141 196 L98 214 L98 226 L143 216 Z', tr: 'M159 196 L202 214 L202 226 L157 216 Z',
};
const HOLES: [number, number][] = [[42, 127], [66, 124], [92, 128], [116, 122], [208, 128], [232, 124], [258, 129], [186, 122], [118, 216], [182, 217], [150, 176], [146, 120]];
const ZONES: Record<Zone, [number, number, number, number]> = { motor: [118, 0, 64, 66], wings: [10, 96, 280, 50], tail: [92, 186, 116, 48] };

export function Plane({ w, pick, onPick, holes = true }: { w: number; pick?: Zone | null; onPick?: (z: Zone) => void; holes?: boolean }) {
  const k = w / 300, h = 240 * k;
  const ring = (z: Zone) => pick === z ? '#e0703f' : CY;
  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox="0 0 300 240">
        <Path d="M118 16 H182" stroke={EDGE} strokeWidth={3} strokeLinecap="round" />
        {(['wl', 'wr', 'tl', 'tr', 'body'] as const).map((p) => <Path key={p} d={PLANE[p]} fill={HULL} stroke={EDGE} strokeWidth={1.5} />)}
        <Circle cx={150} cy={40} r={13} fill="#3a4654" stroke={EDGE} strokeWidth={1.5} />
        {holes ? HOLES.map(([x, y], i) => <G key={i}><Circle cx={x} cy={y} r={5} fill={RED} opacity={0.3} /><Circle cx={x} cy={y} r={2.8} fill={RED} /></G>) : null}
        {onPick ? <G fill="none" strokeWidth={2} strokeDasharray="5 4">
          <Circle cx={150} cy={40} r={24} stroke={ring('motor')} />
          <Rect x={14} y={112} width={124} height={32} rx={14} stroke={ring('wings')} />
          <Rect x={162} y={112} width={124} height={32} rx={14} stroke={ring('wings')} />
          <Rect x={94} y={190} width={112} height={42} rx={14} stroke={ring('tail')} />
        </G> : null}
      </Svg>
      {onPick ? (Object.keys(ZONES) as Zone[]).map((z) => {
        const [x, y, zw, zh] = ZONES[z];
        return <Pressable key={z} accessibilityLabel={ZONE_NAME[z]} onPress={() => onPick(z)} style={{ position: 'absolute', left: x * k, top: y * k, width: zw * k, height: zh * k }} />;
      }) : null}
      {onPick ? <>
        <Lbl x={150 * k} y={-2} t="мотор" />
        <Lbl x={70 * k} y={150 * k} t="крылья" />
        <Lbl x={150 * k} y={236 * k} t="хвост" />
      </> : null}
    </View>
  );
}
const Lbl = ({ x, y, t }: { x: number; y: number; t: string }) => (
  <View pointerEvents="none" style={{ position: 'absolute', left: x - 40, top: y, width: 80, alignItems: 'center' }}>
    <Txt style={{ fontFamily: F.sansSemi, fontSize: 13, color: CY }}>{t}</Txt>
  </View>
);

/** маленький самолёт для схемы и призраков */
export function Mini({ ghost, hit }: { ghost?: boolean; hit?: boolean }) {
  return (
    <Svg width={100} height={80} viewBox="0 0 300 240">
      {(['wl', 'wr', 'tl', 'tr', 'body'] as const).map((p) => <Path key={p} d={PLANE[p]} fill={ghost ? 'none' : HULL} stroke={ghost ? EDGE : '#4a5868'} strokeWidth={ghost ? 7 : 4} strokeDasharray={ghost ? '16 12' : undefined} />)}
      {hit ? <><Circle cx={150} cy={40} r={30} fill={RED} opacity={0.3} /><Circle cx={150} cy={40} r={18} fill={RED} /></> : null}
      {!ghost ? [[60, 127], [240, 127], [150, 214]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={11} fill={RED} />) : null}
    </Svg>
  );
}

const ICON: Record<string, React.ReactNode> = {
  cap: <><Path d="M3 12 L16 6 L29 12 L16 18 Z" /><Path d="M9 15 v6 c4 3 10 3 14 0 v-6" /><Path d="M29 12 v7" /></>,
  smoke: <><Rect x={3} y={18} width={22} height={5} rx={1} /><Path d="M21 18 v5" /><Path d="M27 16 c-2 -3 2 -5 0 -8 M30 16 c-2 -3 2 -5 0 -8" /></>,
  house: <><Path d="M5 15 L16 6 L27 15" /><Path d="M8 13 v14 h16 v-14" /><Path d="M14 27 v-7 h4 v7" /></>,
};
export const Ico = ({ k }: { k: string }) => (
  <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(58,224,224,0.35)', alignItems: 'center', justifyContent: 'center' }}>
    <Svg width={30} height={30} viewBox="0 0 32 32"><G stroke={CREAM} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">{ICON[k]}</G></Svg>
  </View>
);

const Q = ({ children, size = 26 }: { children: React.ReactNode; size?: number }) => <Txt style={{ fontFamily: F.serif, fontSize: size, lineHeight: size * 1.18, color: CREAM, textAlign: 'center' }}>{children}</Txt>;
const Sub = ({ children }: { children: React.ReactNode }) => <Txt style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 21, color: C.text2, textAlign: 'center' }}>{children}</Txt>;

export function Medal({ caught }: { caught: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(1.6)), useNativeDriver: false }).start(); }, []);
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], opacity: a }}>
        <Svg width={190} height={190} viewBox="0 0 120 120">
          <Circle cx={60} cy={60} r={56} fill="#002727" stroke={CY} strokeWidth={1.5} />
          <Circle cx={60} cy={60} r={47} fill="none" stroke={CY} strokeOpacity={0.4} strokeDasharray="2 4" />
          <G transform="translate(25 30) scale(0.233)">
            {(['wl', 'wr', 'tl', 'tr', 'body'] as const).map((p) => <Path key={p} d={PLANE[p]} fill={CREAM} />)}
            <Circle cx={150} cy={40} r={22} fill="#e0703f" />
          </G>
        </Svg>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 7, marginTop: S.s3 }}>
        {Array.from({ length: 7 }, (_, i) => <View key={i} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: i < caught ? CY : 'transparent', borderWidth: 1.5, borderColor: i < caught ? CY : 'rgba(58,224,224,0.35)' }} />)}
      </View>
      <Txt style={{ fontFamily: F.sans, fontSize: 13, color: C.text2, marginTop: 6 }}>Поймано {caught} из 7 на первой полке · Сапёр +1</Txt>
    </View>
  );
}

type Stage = 'story' | 'pick' | 'snap' | 'life' | 'self' | 'medal';

export function SurvivorCard({ title, close }: { title: string; close: () => void }) {
  const { width: sw } = useWindowDimensions();
  const pw = Math.min(330, Math.min(sw, 440) - 48);
  const [st, setSt] = useState<Stage>('story');
  const [zone, setZone] = useState<Zone | null>(null);
  const [li, setLi] = useState(0);
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState('');
  const [caught, setCaught] = useState(0);
  const toMedal = () => { markDone('tox-traps', 'survivor'); setCaught(Math.max(1, TRAP_IDS.filter((x) => doneOf('tox-traps').includes(x)).length)); setSt('medal'); };
  const nextLife = () => { if (li + 1 < LIFE.length) { setLi(li + 1); setOpen(false); } else setSt('self'); };
  const foot =
    st === 'story' ? <Button title="Взять схему" onPress={() => setSt('pick')} /> :
    st === 'pick' ? <Button title={zone ? `Броню — в ${ZONE_NAME[zone]}` : 'Тапни по самолёту'} disabled={!zone} onPress={() => setSt('snap')} /> :
    st === 'snap' ? <Button title="А в жизни?" onPress={() => setSt('life')} /> :
    st === 'life' ? (open ? <Button title={li + 1 < LIFE.length ? `Ещё пример · ${li + 2} из ${LIFE.length}` : 'Дальше'} onPress={nextLife} /> : <TextBtn title="дальше без примеров" onPress={() => setSt('self')} />) :
    st === 'self' ? <><Button title="Готово" disabled={!me.trim()} onPress={toMedal} /><TextBtn title="пропустить — без следа" onPress={toMedal} /></> :
    <Button title="В коллекцию" onPress={close} />;
  return (
    <Screen house="toxic" foot={foot}>
      <Top back={close} kick={title.toUpperCase()} kickColor={T.label} />
      <View style={{ marginTop: S.s2 }}><Plate open={st !== 'story' && st !== 'pick'} /></View>

      {st === 'story' ? (
        <View style={{ alignItems: 'center', marginTop: S.s6, gap: S.s4 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: T.label }}>1943 · ВТОРАЯ МИРОВАЯ</Txt>
          <View style={{ flexDirection: 'row', gap: 4 }}><Mini /><Mini /><Mini /></View>
          <Q>Самолёты вернулись из боя. Генералы отметили все дыры от пуль.</Q>
          <Sub>Тебя спрашивают: куда добавить броню?{'\n'}Попробуй не попасться.</Sub>
        </View>
      ) : null}

      {st === 'pick' ? (
        <View style={{ alignItems: 'center', marginTop: S.s4, gap: S.s4 }}>
          <Q size={24}>Где поставить броню?</Q>
          <View style={{ paddingTop: 18, paddingBottom: 22 }}><Plane w={pw} pick={zone} onPick={setZone} /></View>
          <Sub>Броня тяжёлая — хватит на одно место.</Sub>
        </View>
      ) : null}

      {st === 'snap' ? (
        <View style={{ alignItems: 'center', marginTop: S.s4, gap: S.s4 }}>
          <View style={{ flexDirection: 'row', gap: 4 }}><Mini ghost hit /><Mini ghost hit /><Mini ghost hit /></View>
          <Q>Самолёты с дырой в моторе не вернулись. Их нет на схеме.</Q>
          <View style={{ alignSelf: 'stretch', borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: zone === 'motor' ? '#1D9E75' : RED, backgroundColor: zone === 'motor' ? 'rgba(29,158,117,0.12)' : 'rgba(226,75,74,0.10)' }}>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, lineHeight: 22, color: CREAM, textAlign: 'center' }}>
              {zone === 'motor' ? 'Твой выбор — мотор. Как у Вальда: ловушка не сработала.' : `Твой выбор — ${ZONE_NAME[zone || 'wings']}, как у генералов. Ловушка сработала.`}
            </Txt>
          </View>
          <Sub>Математик Абрахам Вальд сказал: броню — туда, где дыр нет.</Sub>
        </View>
      ) : null}

      {st === 'life' ? (
        <View style={{ marginTop: S.s6, gap: S.s4 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: T.label, textAlign: 'center' }}>ТА ЖЕ ЛОВУШКА В ЖИЗНИ · {li + 1} ИЗ {LIFE.length}</Txt>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Ico k={LIFE[li][0]} />
            <Txt style={{ flex: 1, fontFamily: F.serif, fontSize: 22, lineHeight: 26, color: CREAM }}>{LIFE[li][1]}</Txt>
          </View>
          {open ? (
            <View style={{ borderRadius: 16, padding: 14, backgroundColor: 'rgba(58,224,224,0.10)', borderWidth: 1, borderColor: CY }}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, lineHeight: 22, color: CREAM }}>{LIFE[li][2]}</Txt>
            </View>
          ) : (
            <Pressable onPress={() => setOpen(true)} style={({ hovered }: any) => ({ borderRadius: 16, paddingVertical: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: CY, backgroundColor: hovered ? 'rgba(58,224,224,0.10)' : 'transparent', alignItems: 'center' })}>
              <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, color: CY }}>Кого здесь не видно? · тап</Txt>
            </Pressable>
          )}
        </View>
      ) : null}

      {st === 'self' ? (
        <View style={{ marginTop: S.s6, gap: S.s4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar h="toxic" size={36} />
            <Txt style={{ flex: 1, fontFamily: F.serif, fontSize: 26, lineHeight: 30, color: CREAM }}>На чей успех ты смотришь, не видя тех, кто упал?</Txt>
          </View>
          <Field label="Я смотрю на…" value={me} onChange={setMe} max={120} small />
          <Sub>Одной фразой. Ответ остаётся у тебя.</Sub>
        </View>
      ) : null}

      {st === 'medal' ? (
        <View style={{ alignItems: 'center', marginTop: S.s6, gap: S.s3 }}>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 12, letterSpacing: 1.6, color: T.label }}>ЛОВУШКА ПОЙМАНА</Txt>
          <Medal caught={caught} />
          <Q size={30}>Ошибка выжившего</Q>
          <Txt style={{ fontFamily: F.sansSemi, fontSize: 16, color: CY, textAlign: 'center' }}>Противоядие: «А где те, кто упал?»</Txt>
          {me.trim() ? <Txt style={{ fontFamily: F.hand, fontSize: 22, color: CREAM, textAlign: 'center' }}>«{me.trim()}»</Txt> : null}
          <Txt style={{ fontFamily: F.sans, fontSize: 12, color: C.text2 }}>Абрахам Вальд, 1943</Txt>
        </View>
      ) : null}
      <View style={{ height: S.s8 }} />
    </Screen>
  );
}
