/** Колесо чувств Паши (копия из screens/Emo.tsx) + живая реакция на наведение: сектор выезжает, светится, остальные приглушаются. */
import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { EMO, EMO_BY, type EmoId } from '../content/rooms/emo';

function WheelSvg({ size, on, off, onPick, hov }: { size: number; on?: EmoId; off?: EmoId; onPick?: (id: EmoId) => void; hov?: EmoId | null }) {
  const r = size / 2, R = r - 10, ri = r * 0.3;
  const arc = (i: number, push = 0) => {
    const a0 = ((i - 0.5) / 8) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 0.5) / 8) * Math.PI * 2 - Math.PI / 2, am = (a0 + a1) / 2;
    const ox = push * Math.cos(am), oy = push * Math.sin(am);
    const p = (rr: number, a: number) => `${r + ox + rr * Math.cos(a)} ${r + oy + rr * Math.sin(a)}`;
    return `M ${p(ri, a0)} L ${p(R, a0)} A ${R} ${R} 0 0 1 ${p(R, a1)} L ${p(ri, a1)} A ${ri} ${ri} 0 0 0 ${p(ri, a0)} Z`;
  };
  const sel = on ? EMO_BY[on] : null;
  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="wrim" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f3d9a4" /><Stop offset="0.45" stopColor="#a87b3d" /><Stop offset="0.7" stopColor="#e6c483" /><Stop offset="1" stopColor="#6e4f24" /></LinearGradient>
        <RadialGradient id="whub" cx="40%" cy="35%" r="70%"><Stop offset="0" stopColor="#f6dfa8" /><Stop offset="0.5" stopColor="#b88a45" /><Stop offset="1" stopColor="#5e421c" /></RadialGradient>
        {EMO.map((e) => (
          <RadialGradient key={e.id} id={'ws' + e.id} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <Stop offset="0.3" stopColor={e.color} stopOpacity={0.75} /><Stop offset="0.85" stopColor={e.color} stopOpacity={1} /><Stop offset="1" stopColor="#000000" stopOpacity={0.35} />
          </RadialGradient>
        ))}
        {sel ? <RadialGradient id="wglow" cx="50%" cy="50%" r="50%"><Stop offset="0.55" stopColor={sel.color} stopOpacity={0.5} /><Stop offset="1" stopColor={sel.color} stopOpacity={0} /></RadialGradient> : null}
      </Defs>
      {sel ? <Circle cx={r} cy={r} r={r} fill="url(#wglow)" /> : null}
      {hov && !on ? <Circle cx={r} cy={r} r={r} fill={EMO_BY[hov].color} opacity={0.18} /> : null}
      {/* латунный обод */}
      <Circle cx={r} cy={r} r={r - 4} fill="#120d09" stroke="url(#wrim)" strokeWidth={6} />
      {EMO.map((e, i) => {
        const am = (i / 8) * Math.PI * 2 - Math.PI / 2, lr = (R + ri) / 2 + 4;
        const isH = hov === e.id && !on, dim = (on && on !== e.id) || off === e.id || (!!hov && !on && hov !== e.id), act = on === e.id || isH, push = on === e.id ? 6 : isH ? 9 : 0;
        return (
          <G key={e.id} onPress={onPick && off !== e.id ? () => onPick(e.id) : undefined}>
            <Path d={arc(i, push)} fill={`url(#ws${e.id})`} opacity={dim ? 0.42 : act ? 1 : 0.86} stroke={act ? '#fff3d6' : '#1a120b'} strokeWidth={act ? 2.5 : 2} />
            <SvgText x={r + Math.cos(am) * (lr + push) + 1} y={r + Math.sin(am) * (lr + push) + 5.2} fontSize={size * 0.043} fontWeight="700" fill="#140f0b" opacity={dim ? 0.6 : 0.8} textAnchor="middle">{e.name}</SvgText>
            <SvgText x={r + Math.cos(am) * (lr + push)} y={r + Math.sin(am) * (lr + push) + 4} fontSize={size * 0.043} fontWeight="700" fill={dim ? 'rgba(255,246,230,0.85)' : '#fff6e6'} textAnchor="middle">{e.name}</SvgText>
          </G>
        );
      })}
      {/* ступица: латунь, в центре — капля выбранного цвета */}
      <Circle cx={r} cy={r} r={ri - 3} fill="url(#whub)" stroke="#5e421c" strokeWidth={1.5} />
      <Circle cx={r} cy={r} r={ri - 10} fill="#140f0b" stroke="#f3d9a4" strokeOpacity={0.5} strokeWidth={1} />
      {sel ? <Circle cx={r} cy={r} r={ri - 16} fill={sel.color} opacity={0.95} /> : null}
      {sel ? <Circle cx={r - (ri - 16) * 0.35} cy={r - (ri - 16) * 0.35} r={(ri - 16) * 0.28} fill="#ffffff" opacity={0.55} /> : null}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8; return <Circle key={k} cx={r + (r - 4) * Math.cos(a)} cy={r + (r - 4) * Math.sin(a)} r={2.2} fill="#f3d9a4" stroke="#6e4f24" strokeWidth={0.8} />; })}
    </Svg>
  );
}

/* ---------- 2-10… испытание 2: лесенка ---------- */


export function WheelH({ size, on, onPick }: { size: number; on?: EmoId; onPick?: (id: EmoId) => void }) {
  const [hov, setHov] = useState<EmoId | null>(null);
  const live = !!onPick && !on;
  /** сектор по координатам: весь сектор целиком кликабелен, а не только середина */
  const at = (ev: any): EmoId | null => {
    const t = ev.currentTarget as HTMLElement | undefined; const ne = ev.nativeEvent || ev;
    if (!t || !t.getBoundingClientRect) return null;
    const b = t.getBoundingClientRect(), x = ne.clientX - b.left - size / 2, y = ne.clientY - b.top - size / 2, d = Math.hypot(x, y);
    if (d < size * 0.3 - 4 || d > size / 2) return null;
    let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += Math.PI * 2;
    return EMO[Math.round(a / (Math.PI / 4)) % 8].id;
  };
  const track = (ev: any) => { if (live) setHov(at(ev)); };
  const click = (ev: any) => { if (!live || !onPick) return; const id = at(ev); if (id) onPick(id); };
  return (
    <View {...({ onPointerMove: track, onPointerLeave: () => setHov(null), onClick: click } as object)} style={{ width: size, height: size, cursor: live ? 'pointer' : undefined } as object}>
      <WheelSvg size={size} on={on} hov={live ? hov : null} />
    </View>
  );
}
