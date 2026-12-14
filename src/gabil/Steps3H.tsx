/** Лесенка силы чувства Паши (копия из screens/Emo.tsx): шире столбики и длинные слова влезают. */
import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { F } from '../theme';
import { Txt } from '../ui/text';
import { LEVELS } from '../content/rooms/emo';

export function Steps3H({ color, words, lit, h, level, onLevel }: { color: string; words: (string | null)[]; lit?: boolean; h: number; level?: number; onLevel?: (i: number) => void }) {
  const bw = 104;
  const gid = 'st' + color.slice(1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: h }}>
      {words.map((w, i) => {
        const on = level === i, full = !!(w || lit), bh = h * (0.42 + i * 0.29);
        return (
          <Pressable key={i} disabled={!onLevel} onPress={() => onLevel?.(i)} accessibilityRole={onLevel ? 'button' : undefined} accessibilityLabel={onLevel ? LEVELS[i] : undefined}
            style={{ width: bw, height: bh, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 12, paddingHorizontal: 4,
              backgroundColor: full ? '#120d0a' : 'rgba(246,234,214,0.04)', borderWidth: on ? 2.5 : 1.5, borderColor: on ? '#fff3d6' : full ? '#c9a35a' : 'rgba(246,234,214,0.22)', borderStyle: full ? 'solid' : 'dashed',
              boxShadow: on ? `0px 0px 22px ${color}` : full ? '0px 8px 18px rgba(0,0,0,0.45)' : undefined }}>
            {full ? (
              /* светящийся столбик: снизу темнее, сверху ярче, с бликом стекла (слой без текста) */
              <Svg pointerEvents="none" width={bw} height={bh} style={{ position: 'absolute', left: 0, top: 0 }}>
                <Defs>
                  <LinearGradient id={gid + i} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={color} stopOpacity={[0.62, 0.8, 0.98][i]} /><Stop offset="1" stopColor={color} stopOpacity={[0.16, 0.28, 0.42][i]} />
                  </LinearGradient>
                  <LinearGradient id={gid + 'g'} x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#ffffff" stopOpacity={0.16} /><Stop offset="0.35" stopColor="#ffffff" stopOpacity={0} /><Stop offset="1" stopColor="#000000" stopOpacity={0.18} />
                  </LinearGradient>
                </Defs>
                <Rect width={bw} height={bh} fill={`url(#${gid}${i})`} />
                <Rect width={bw} height={bh} fill={`url(#${gid}g)`} />
                <Rect x={6} y={5} width={bw - 12} height={2} rx={1} fill="#ffffff" opacity={0.22} />
              </Svg>
            ) : null}
            <Txt style={{ fontFamily: F.serif, fontSize: (w || '').length > 9 ? 14 : (w || '').length > 7 ? 16 : 19, lineHeight: 20, color: '#fff6e6', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 6 }} numberOfLines={2}>{w || ''}</Txt>
            <View style={{ position: 'absolute', bottom: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(10,8,6,0.5)' }}>
              <Txt style={{ fontFamily: F.sansBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.4, color: full ? '#f3d9a4' : 'rgba(246,234,214,0.6)' }}>{LEVELS[i].toUpperCase()}</Txt>
            </View>
            {on ? <View style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff3d6' }} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}