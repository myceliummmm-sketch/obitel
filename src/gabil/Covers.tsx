/** Габил: обложки колод в тесте. Палитры домов из «Ночного сада», рамка как у Кинотерапии. */
import React from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { C, F } from '../theme';
import { ART } from '../assets';
import { Txt } from '../ui/text';

const SH = { textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } } as const;

/** рамка-карта: обводка, внутренний кант, имя и механика внизу */
function Frame({ w, bg, edge, glow, name, mech, cnt, ver, dot, children }: {
  w: number; bg: string; edge: string; glow: string; name: string; mech: string; cnt?: string; ver?: string; dot: string; children: React.ReactNode;
}) {
  const h = w * 1.394;
  return (
    <View style={{ width: w, height: h, borderRadius: 14, backgroundColor: bg, borderWidth: 1, borderColor: edge, padding: 6, overflow: 'hidden' }}>
      <View style={{ flex: 1, borderRadius: 10, borderWidth: 1, borderColor: edge + '66', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center', padding: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} />
          <View style={{ flex: 1 }} />
          {ver ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.peach }}>{ver}</Txt> : null}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', top: -8, left: 0, right: 0, alignItems: 'center' }}>{children}</View>
        <View style={{ flex: 1 }} />
        <View style={{ alignItems: 'center', paddingBottom: 8, gap: 1, alignSelf: 'stretch', paddingHorizontal: 4 }}>
          <Txt style={{ fontFamily: F.serif, fontSize: w * 0.13, lineHeight: w * 0.145, color: '#fff6e6', textAlign: 'center', ...SH }}>{name}</Txt>
          <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5, letterSpacing: 1.2, color: glow, textTransform: 'uppercase', ...SH }}>{mech}</Txt>
          {cnt ? <Txt style={{ fontFamily: F.sansSemi, fontSize: 10, color: C.cream, ...SH }}>{cnt}</Txt> : null}
        </View>
      </View>
    </View>
  );
}

type P = { w?: number; name: string; mech: string; cnt?: string; ver?: string; dot: string };

/** Духовные практики · Зен: кисть-энсо, камни, тлеющая палочка и дым */
export function PracticeBack({ w = 132, ...p }: P) {
  const s = w * 0.86;
  return (
    <Frame w={w} bg="#1d1712" edge="#c48b3d" glow="#e3c08f" {...p}>
      <Svg width={s} height={s} viewBox="0 0 200 200">
        <Defs>
          <RadialGradient id="zg" cx="50%" cy="55%" r="50%"><Stop offset="0" stopColor="#c48b3d" stopOpacity={0.35} /><Stop offset="1" stopColor="#c48b3d" stopOpacity={0} /></RadialGradient>
        </Defs>
        <Circle cx={100} cy={108} r={92} fill="url(#zg)" />
        {/* энсо: незамкнутый круг кистью */}
        <Path d="M128 38 A70 70 0 1 0 168 92" fill="none" stroke="#f1e2c6" strokeWidth={11} strokeLinecap="round" opacity={0.92} />
        <Path d="M166 86 A70 70 0 0 0 150 56" fill="none" stroke="#f1e2c6" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
        {/* камни */}
        <Ellipse cx={100} cy={150} rx={34} ry={11} fill="#6b5a46" />
        <Ellipse cx={100} cy={134} rx={24} ry={9} fill="#8a7458" />
        <Ellipse cx={100} cy={121} rx={15} ry={6.5} fill="#a68d6b" />
        {/* палочка и дым */}
        <Line x1={100} y1={115} x2={100} y2={78} stroke="#3b2c1f" strokeWidth={2.5} />
        <Circle cx={100} cy={77} r={2.6} fill="#ff9a4d" />
        <Path d="M100 74 C92 64 110 56 100 46 C92 38 106 30 99 20" fill="none" stroke="#e8dccb" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      </Svg>
    </Frame>
  );
}

/** Простая мудрость · Вергилия: раскрытая книга, над ней звезда и луч */
export function WiseBack({ w = 132, ...p }: P) {
  const s = w * 0.86;
  return (
    <Frame w={w} bg="#191330" edge="#d6b470" glow="#e8c987" {...p}>
      <Svg width={s} height={s} viewBox="0 0 200 200">
        <Defs>
          <RadialGradient id="wg" cx="50%" cy="38%" r="50%"><Stop offset="0" stopColor="#f3d9a4" stopOpacity={0.45} /><Stop offset="1" stopColor="#8f6fd1" stopOpacity={0} /></RadialGradient>
        </Defs>
        <Circle cx={100} cy={80} r={90} fill="url(#wg)" />
        {/* луч от звезды к книге */}
        <Path d="M100 52 L74 140 L126 140 Z" fill="#f3d9a4" opacity={0.16} />
        {/* звезда */}
        <G>
          <Path d="M100 22 L106 44 L128 50 L106 56 L100 78 L94 56 L72 50 L94 44 Z" fill="#fff3d6" />
          <Circle cx={100} cy={50} r={4} fill="#ffffff" />
        </G>
        {[[48, 38], [152, 30], [160, 76], [40, 84]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.8} fill="#f3d9a4" opacity={0.8} />)}
        {/* книга */}
        <Path d="M100 138 C82 128 56 126 34 132 L34 170 C56 164 82 166 100 176 Z" fill="#efe3c8" stroke="#d6b470" strokeWidth={2} />
        <Path d="M100 138 C118 128 144 126 166 132 L166 170 C144 164 118 166 100 176 Z" fill="#f7eed9" stroke="#d6b470" strokeWidth={2} />
        <Line x1={100} y1={138} x2={100} y2={176} stroke="#b08d4f" strokeWidth={2} />
        {[146, 154, 162].map((y) => <G key={y}><Line x1={46} y1={y - 4} x2={88} y2={y} stroke="#8f7a55" strokeWidth={1.4} opacity={0.6} /><Line x1={112} y1={y} x2={154} y2={y - 4} stroke="#8f7a55" strokeWidth={1.4} opacity={0.6} /></G>)}
      </Svg>
    </Frame>
  );
}

/** обложка-картина (Духи чувств, Путь к себе): арт на всю карту, текст с тенью */
export function ArtBack({ w = 132, img, top = -20, edge = '#d6b470', glow = '#e8c987', ...p }: P & { img: ImageSourcePropType; top?: number; edge?: string; glow?: string }) {
  const h = w * 1.394;
  return (
    <View style={{ width: w, height: h, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: edge + 'aa' }}>
      <Image source={img} style={{ position: 'absolute', width: w, height: w * 1.79, top }} resizeMode="cover" />
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 8 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.dot }} />
        <View style={{ flex: 1 }} />
        {p.ver ? <Txt style={{ fontFamily: F.sansBold, fontSize: 10, color: C.peach }}>{p.ver}</Txt> : null}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ alignItems: 'center', paddingBottom: 10, gap: 2, alignSelf: 'stretch', paddingHorizontal: 6 }}>
        <Txt style={{ fontFamily: F.serif, fontSize: 21, lineHeight: 23, color: '#fff6e6', textAlign: 'center', ...SH }}>{p.name}</Txt>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.2, color: glow, textTransform: 'uppercase', ...SH }}>{p.mech}</Txt>
        {p.cnt ? <Txt style={{ fontFamily: F.sansSemi, fontSize: 10, color: C.cream, ...SH }}>{p.cnt}</Txt> : null}
      </View>
    </View>
  );
}

/** Кинотерапия · Вергилия: бобина с кнопкой «play» — как в карте, в общей рамке */
export function KinoCover({ w = 132, ...p }: P) {
  const s = w * 0.74;
  return (
    <Frame w={w} bg="#1d1438" edge="#d6b470" glow="#e8c987" {...p}>
      <Svg width={s} height={s} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={84} fill="#22183a" stroke="#d6b470" strokeWidth={2} />
        <Circle cx={100} cy={100} r={66} fill="none" stroke="#f3d9a4" strokeOpacity={0.35} strokeDasharray="3 7" />
        <G fill="#110b20" stroke="#d6b470" strokeWidth={1.5}>
          {[[100, 48], [145, 74], [145, 126], [100, 152], [55, 126], [55, 74]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={14} />)}
        </G>
        <Circle cx={100} cy={100} r={24} fill="#8f6fd1" />
        <Path d="M93 87 L115 100 L93 113 Z" fill="#fff3d6" />
      </Svg>
    </Frame>
  );
}

/** Ловушки мозга · Токсик: неоновая мышеловка, на ней мысль-«сыр» */
export function TrapsBack({ w = 132, ...p }: P) {
  const s = w * 0.86;
  return (
    <Frame w={w} bg="#101418" edge="#00CEDD" glow="#5fe6f0" {...p}>
      <Svg width={s} height={s} viewBox="0 0 200 200">
        <Defs>
          <RadialGradient id="tg" cx="50%" cy="60%" r="50%"><Stop offset="0" stopColor="#00CEDD" stopOpacity={0.32} /><Stop offset="1" stopColor="#00CEDD" stopOpacity={0} /></RadialGradient>
        </Defs>
        <Circle cx={100} cy={118} r={92} fill="url(#tg)" />
        {/* основание мышеловки */}
        <Path d="M30 150 L170 150 L182 170 L18 170 Z" fill="#1a2129" stroke="#00CEDD" strokeWidth={2.5} />
        {/* пружина и рамка */}
        <Circle cx={100} cy={146} r={9} fill="none" stroke="#5fe6f0" strokeWidth={2.5} />
        <Path d="M100 146 L100 92 L150 92 L150 146" fill="none" stroke="#00CEDD" strokeWidth={3} strokeLinejoin="round" />
        <Line x1={44} y1={146} x2={88} y2={146} stroke="#5fe6f0" strokeWidth={2} />
        {/* «сыр» — облачко мысли */}
        <Path d="M46 128 C40 118 50 108 60 112 C64 102 80 102 84 112 C94 110 98 122 90 128 Z" fill="#f2c94c" stroke="#ffe08a" strokeWidth={1.5} />
        <Circle cx={60} cy={121} r={3} fill="#c99a1e" /><Circle cx={74} cy={118} r={2.4} fill="#c99a1e" />
        {/* искры */}
        {[[150, 70], [168, 100], [128, 64]].map(([x, y], i) => <Path key={i} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`} fill="#5fe6f0" opacity={0.85} />)}
      </Svg>
    </Frame>
  );
}

/** рубашки колод v1 (ночь 15.12, холст «Обитель · рубашки колод») — 400×560 */
export const BACKS: Record<string, ImageSourcePropType> = {
  'ever-2036': require('../../assets/gabil/backs/ever-2036.webp'),
  'ever-disc': require('../../assets/gabil/backs/ever-disc.webp'),
  'ever-ideas': require('../../assets/gabil/backs/ever-ideas.webp'),
  'ever-light': require('../../assets/gabil/backs/ever-light.webp'),
  'ever-nature': require('../../assets/gabil/backs/ever-nature.webp'),
  // 'ever-soul': require('../../assets/gabil/backs/ever-soul.webp'), // старое имя «Дело по душе» на рубашке — нужна новая (17.12)
  'fen-ash': require('../../assets/gabil/backs/fen-ash.webp'),
  'fen-film': require('../../assets/gabil/backs/fen-film.webp'),
  'fen-magnet': require('../../assets/gabil/backs/fen-magnet.webp'),
  'fen-tests': require('../../assets/gabil/backs/fen-tests.webp'),
  'pri-dec': require('../../assets/gabil/backs/pri-dec.webp'),
  'pri-habit': require('../../assets/gabil/backs/pri-habit.webp'),
  'pri-prod': require('../../assets/gabil/backs/pri-prod.webp'),
  // 'tech-ai': require('../../assets/gabil/backs/tech-ai.webp'), // старое написание на рубашке — нужна новая (17.12)
  'tox-dil': require('../../assets/gabil/backs/tox-dil.webp'),
  'tox-traps': require('../../assets/gabil/backs/tox-traps.webp'),
  'tox-truth': require('../../assets/gabil/backs/tox-truth.webp'),
  'tox-who': require('../../assets/gabil/backs/tox-who.webp'),
  // 'virg-art': require('../../assets/gabil/backs/virg-art.webp'), // старое имя «Мастерская» на рубашке — нужна новая (17.12)
  'virg-comedy': require('../../assets/gabil/backs/virg-comedy.webp'),
  'virg-kino': require('../../assets/gabil/backs/virg-kino.webp'),
  'virg-num': require('../../assets/gabil/backs/virg-num.webp'),
  'virg-story': require('../../assets/gabil/backs/virg-story.webp'),
  'virg-wise': require('../../assets/gabil/backs/virg-wise.webp'),
  'zen-burn': require('../../assets/gabil/backs/zen-burn.webp'),
  'zen-detox': require('../../assets/gabil/backs/zen-detox.webp'),
  'zen-eyes': require('../../assets/gabil/backs/zen-eyes.webp'),
  'zen-feel': require('../../assets/gabil/backs/zen-feel.webp'),
  'zen-practice': require('../../assets/gabil/backs/zen-practice.webp'),
  'zen-rel': require('../../assets/gabil/backs/zen-rel.webp'),
};

/** рубашка-картинка: точка статуса и версия поверх, ничего не перекрывает */
export function ImgBack({ w = 132, img, ver, dot }: { w?: number; img: ImageSourcePropType; ver?: string; dot: string }) {
  return (
    <View style={{ width: w, height: w * 1.4, borderRadius: 12, overflow: 'hidden' }}>
      <Image source={img} style={{ width: w, height: w * 1.4 }} resizeMode="cover" />
      <View style={{ position: 'absolute', top: 8, left: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} />
      {ver ? <Txt style={{ position: 'absolute', top: 5, right: 9, fontFamily: F.sansBold, fontSize: 10, color: C.peach, ...SH }}>{ver}</Txt> : null}
    </View>
  );
}

type CoverD = { id: string; name: string; mech: string; cnt?: string; ver?: string; dot: string };
/** своя обложка колоды или null — тогда рубашка дома */
export function coverOf(d: CoverD, w = 132): React.ReactNode {
  const p = { w, name: d.name, mech: d.mech, cnt: d.cnt, ver: d.ver, dot: d.dot };
  if (BACKS[d.id]) return <ImgBack w={w} img={BACKS[d.id]} ver={d.ver} dot={d.dot} />;
  if (d.id === 'zen-feel') return <ArtBack {...p} img={(ART as any).room?.['emo-1-01']} top={-20 * w / 132} />;
  if (d.id === 'base-42') return <ArtBack {...p} img={ART.cover!} top={-4} />;
  if (d.id === 'zen-practice') return <PracticeBack {...p} />;
  if (d.id === 'virg-wise') return <WiseBack {...p} />;
  if (d.id === 'virg-kino') return <KinoCover {...p} />;
  if (d.id === 'tox-traps') return <TrapsBack {...p} />;
  return null;
}
