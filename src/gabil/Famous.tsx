/** Блок «На кого ты похож» для итогов тестов: 3 известных человека — имя, кто он, чем знаменит, иконка сферы.
 *  Без фото (право на изображение). Пока базы нет — показывает образец вёрстки с честной плашкой. */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C, F } from '../theme';
import { Txt } from '../ui/text';

export type Famous = { name: string; who: string; famous_for: string; field: string };
const ICON: Record<string, React.ReactNode> = {
  наука: <><Circle cx={16} cy={16} r={3} /><Path d="M16 4 C26 10 26 22 16 28 C6 22 6 10 16 4 Z" /><Path d="M5 10 C15 6 27 12 27 22" /></>,
  бизнес: <><Rect x={6} y={11} width={20} height={14} rx={2} /><Path d="M12 11 V8 h8 v3" /><Path d="M6 17 h20" /></>,
  спорт: <><Circle cx={16} cy={16} r={11} /><Path d="M5 16 h22 M16 5 c-5 6 -5 16 0 22 M16 5 c5 6 5 16 0 22" /></>,
  искусство: <><Path d="M16 5 a11 11 0 1 0 2 22 c-3 -3 0 -6 3 -5 a6 6 0 0 0 6 -6 c0 -6 -5 -11 -11 -11 Z" /><Circle cx={11} cy={13} r={1.6} /><Circle cx={17} cy={10} r={1.6} /><Circle cx={22} cy={14} r={1.6} /></>,
  default: <><Path d="M16 4 l3.5 7.5 8 1 -6 5.5 1.7 8 -7.2 -4 -7.2 4 1.7 -8 -6 -5.5 8 -1 Z" /></>,
};
const SAMPLE: Famous[] = [
  { name: 'Имя Фамилия', who: 'кто он · 2–4 слова', famous_for: 'чем знаменит — один факт до 12 слов', field: 'наука' },
  { name: 'Имя Фамилия', who: 'кто она · 2–4 слова', famous_for: 'чем знаменита — один факт до 12 слов', field: 'бизнес' },
  { name: 'Имя Фамилия', who: 'кто он · 2–4 слова', famous_for: 'чем знаменит — один факт до 12 слов', field: 'искусство' },
];

export function FamousBlock({ list, col }: { list?: Famous[]; col: string }) {
  const sample = !list || !list.length;
  const rows = sample ? SAMPLE : list.slice(0, 3);
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.6, color: C.text2 }}>НА КОГО ТЫ ПОХОЖ</Txt>
        {sample ? <Txt style={{ fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1, color: C.night, backgroundColor: C.peach, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' }}>ОБРАЗЕЦ</Txt> : null}
      </View>
      {rows.map((p, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', opacity: sample ? 0.75 : 1 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: col, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <Svg width={26} height={26} viewBox="0 0 32 32"><G stroke={col} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">{ICON[p.field] || ICON.default}</G></Svg>
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <Txt style={{ fontFamily: F.serif, fontSize: 19, lineHeight: 22, color: C.cream }}>{p.name}</Txt>
            <Txt style={{ fontFamily: F.sansSemi, fontSize: 12, color: col }}>{p.who}</Txt>
            <Txt style={{ fontFamily: F.sans, fontSize: 12, lineHeight: 16, color: C.text2 }}>{p.famous_for}</Txt>
          </View>
        </View>
      ))}
      {sample ? <Txt style={{ fontFamily: F.sans, fontSize: 11, lineHeight: 15, color: C.text2, textAlign: 'center' }}>Образец вёрстки. Настоящие люди появятся после ресерча: у каждого источник, без фото.</Txt> : null}
    </View>
  );
}
