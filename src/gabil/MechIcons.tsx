/** Габил: пиктограммы механик — тонкие линии, как на макете 15.12. */
import React from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

export function MIcon({ k, size = 30, color = '#f6ead6' }: { k: string; size?: number; color?: string }) {
  const p = { stroke: color, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const body: Record<string, React.ReactNode> = {
    wheel: <G {...p}><Circle cx={16} cy={16} r={11} /><Circle cx={16} cy={16} r={4} /><Line x1={16} y1={5} x2={16} y2={12} /><Line x1={27} y1={16} x2={20} y2={16} /><Line x1={16} y1={27} x2={16} y2={20} /><Line x1={5} y1={16} x2={12} y2={16} /></G>,
    mirror: <G {...p}><Rect x={8} y={4} width={16} height={22} rx={8} /><Line x1={16} y1={26} x2={16} y2={29} /><Path d="M12 11 C13 9 15 8 17 8" /></G>,
    steps: <G {...p}><Path d="M5 26 H12 V19 H19 V12 H27" /><Line x1={5} y1={26} x2={27} y2={26} /></G>,
    cards: <G {...p}><Rect x={5} y={8} width={11} height={16} rx={2} /><Rect x={17} y={8} width={11} height={16} rx={2} /><Path d="M20 16 l2 2 l4 -4" /></G>,
    swipe: <G {...p}><Rect x={10} y={6} width={12} height={18} rx={2} /><Path d="M4 15 l3 -3 M4 15 l3 3 M28 15 l-3 -3 M28 15 l-3 3" /></G>,
    guess: <G {...p}><Path d="M16 4 C11 11 9 15 9 19 a7 7 0 0 0 14 0 C23 15 21 11 16 4 Z" /><Path d="M14 18 a2 2 0 1 1 3 2 v1" /></G>,
    who: <G {...p}><Path d="M7 9 h8 v7 h-4 l-4 4 Z" /><Path d="M17 13 h8 v7 h-4 l-4 4 Z" /></G>,
    myth: <G {...p}><Rect x={6} y={6} width={20} height={20} rx={4} /><Path d="M10 16 l3 3 l5 -6" /><Path d="M20 12 l3 3 M23 12 l-3 3" /></G>,
    memo: <G {...p}><Rect x={5} y={5} width={9} height={9} rx={2} /><Rect x={18} y={5} width={9} height={9} rx={2} /><Rect x={5} y={18} width={9} height={9} rx={2} /><Rect x={18} y={18} width={9} height={9} rx={2} /></G>,
    puzzle: <G {...p}><Path d="M6 10 h6 a3 3 0 1 1 6 0 h6 v6 a3 3 0 1 0 0 6 v4 H6 Z" /></G>,
    post: <G {...p}><Rect x={5} y={8} width={22} height={16} rx={2} /><Path d="M5 9 l11 8 l11 -8" /></G>,
    co: <G {...p}><Path d="M7 25 l3 -1 l13 -13 l-2 -2 l-13 13 Z" /><Line x1={18} y1={9} x2={21} y2={12} /><Line x1={7} y1={28} x2={25} y2={28} /></G>,
    sign: <G {...p}><Circle cx={16} cy={14} r={8} /><Path d="M12 21 l-2 7 l6 -3 l6 3 l-2 -7" /></G>,
    pieces: <G {...p}><Rect x={4} y={12} width={8} height={8} rx={2} /><Rect x={13} y={12} width={8} height={8} rx={2} /><Rect x={22} y={12} width={6} height={8} rx={2} /><Path d="M9 9 l3 -3 l3 3" /></G>,
    chat: <G {...p}><Path d="M5 8 h16 v10 h-9 l-5 4 v-4 h-2 Z" /><Path d="M13 21 h10 l4 3 v-10 h-4" /></G>,
    bubble: <G {...p}><Path d="M9 10 h14 a3 3 0 0 1 3 3 v4 a3 3 0 0 1 -3 3 h-2 l2 4 l-6 -4 h-8 a3 3 0 0 1 -3 -3 v-4 a3 3 0 0 1 3 -3 Z" /><Path d="M4 7 l3 2" /></G>,
    exp: <G {...p}><Circle cx={11} cy={11} r={4} /><Circle cx={22} cy={12} r={3} /><Path d="M4 26 a7 7 0 0 1 14 0" /><Path d="M18 25 a5 5 0 0 1 9 -1" /></G>,
    ritual: <G {...p}><Circle cx={16} cy={16} r={11} strokeDasharray="50 20" /><Line x1={16} y1={21} x2={16} y2={12} /><Path d="M16 11 c-2 -2 2 -4 0 -6" /></G>,
    bridge: <G {...p}><Path d="M4 22 C10 12 22 12 28 22" /><Line x1={4} y1={22} x2={28} y2={22} /><Line x1={10} y1={17} x2={10} y2={22} /><Line x1={16} y1={15} x2={16} y2={22} /><Line x1={22} y1={17} x2={22} y2={22} /></G>,
    shape: <G {...p}><Rect x={6} y={6} width={20} height={20} rx={5} /><Circle cx={6} cy={16} r={2.5} fill={color} /></G>,
    story: <G {...p}><Rect x={9} y={4} width={14} height={24} rx={3} /><Line x1={12} y1={8} x2={20} y2={8} /><Path d="M14 14 l5 3 l-5 3 Z" /></G>,
    skill: <G {...p}><Path d="M5 24 l7 -7 l5 5 l10 -11" /><Path d="M21 11 h6 v6" /></G>,
    duel: <G {...p}><Line x1={4} y1={7} x2={10} y2={7} /><Line x1={4} y1={13} x2={10} y2={13} /><Line x1={4} y1={19} x2={10} y2={19} /><Line x1={4} y1={25} x2={10} y2={25} /><Path d="M10 7 V13 H16 M10 19 V25 H16 M16 10 V22 H22 M22 16 H28" /></G>,
    reveal: <G {...p}><Circle cx={16} cy={16} r={5} /><Path d="M16 4 v4 M16 24 v4 M4 16 h4 M24 16 h4 M7.5 7.5 l3 3 M21.5 21.5 l3 3 M24.5 7.5 l-3 3 M10.5 21.5 l-3 3" /></G>,
    fall: <G {...p}><Path d="M4 6 L13 24 L17 18 L28 6" /><Circle cx={13} cy={24} r={2} /></G>,
    bricks: <G {...p}><Rect x={4} y={8} width={10} height={7} rx={2} /><Rect x={16} y={8} width={12} height={7} rx={2} /><Rect x={4} y={18} width={14} height={7} rx={2} /><Rect x={20} y={18} width={8} height={7} rx={2} /></G>,
    tricks: <G {...p}><Path d="M10 20 a6 6 0 0 0 12 0 Z" /><Circle cx={12} cy={12} r={1.5} /><Circle cx={20} cy={12} r={1.5} /><Circle cx={16} cy={16} r={12} /></G>,
    drag: <G {...p}><Rect x={4} y={18} width={24} height={9} rx={2} /><Path d="M16 4 v10 M12 10 l4 4 l4 -4" /></G>,
    tinker: <G {...p}><Circle cx={16} cy={16} r={10} /><Line x1={16} y1={16} x2={23} y2={10} /><Circle cx={23} cy={10} r={2.5} /></G>,
    ticket: <G {...p}><Path d="M5 10 h22 v4 a2 2 0 0 0 0 4 v4 H5 v-4 a2 2 0 0 0 0 -4 Z" /><Line x1={13} y1={11} x2={13} y2={21} strokeDasharray="2 2" /></G>,
  };
  return <Svg width={size} height={size} viewBox="0 0 32 32">{body[k] || <Circle cx={16} cy={16} r={10} {...p} />}</Svg>;
}
