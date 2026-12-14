/**
 * Значки интерфейса. Свои, тонкой линией 1.6 — как золото рубашки. Эмодзи в интерфейсе не используем:
 * они выглядят по-разному на iOS, Android и в вебе.
 */
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { C } from '../theme';

type P = { size?: number; color?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24' });
const line = (color: string, w = 1.6) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

/** «Назад» по правилам iOS и веба */
export const Chevron = ({ size = 24, color = C.cream }: P) => (
  <Svg {...base(size)}><Path d="M15 5l-7 7 7 7" {...line(color, 1.8)} /></Svg>
);
/** «Назад» по правилам Android (Material) */
export const ArrowBack = ({ size = 24, color = C.cream }: P) => (
  <Svg {...base(size)}><Path d="M20 12H5m6-6l-6 6 6 6" {...line(color, 1.8)} /></Svg>
);
export const ChevronRight = ({ size = 20, color = C.text2 }: P) => (
  <Svg {...base(size)}><Path d="M9 5l7 7-7 7" {...line(color)} /></Svg>
);
export const Check = ({ size = 16, color = C.leaf }: P) => (
  <Svg {...base(size)}><Path d="M5 12.5l4.5 4.5L19 7" {...line(color, 2.2)} /></Svg>
);
export const Lock = ({ size = 16, color = C.peach }: P) => (
  <Svg {...base(size)}>
    <Path d="M6.5 11h11a1.5 1.5 0 011.5 1.5v6A1.5 1.5 0 0117.5 20h-11A1.5 1.5 0 015 18.500v-6A1.500 1.500 0 016.500 11z" {...line(color)} />
    <Path d="M8 11V8a4 4 0 018 0v3" {...line(color)} />
  </Svg>
);
export const Key = ({ size = 16, color = C.peach }: P) => (
  <Svg {...base(size)}>
    <Circle cx={8} cy={12} r={4} {...line(color)} />
    <Path d="M12 12h9m-3 0v3.500M15 12v2.500" {...line(color)} />
  </Svg>
);
/** Кристалл: валюта инсайтов */
export const Crystal = ({ size = 16, color = '#c9b6f2' }: P) => (
  <Svg {...base(size)}>
    <Path d="M7 4h10l4 5-9 11L3 9z" {...line(color)} />
    <Path d="M3 9h18M9.500 4L8 9l4 11 4-11-1.500-5" {...line(color, 1.2)} />
  </Svg>
);
/** Четырёхлучевая искра: «проявился инсайт» */
export const Spark = ({ size = 16, color = C.peach }: P) => (
  <Svg {...base(size)}><Path d="M12 2.500c.6 5.200 2.300 8.300 9.500 9.500-7.200 1.200-8.900 4.300-9.500 9.500-.6-5.200-2.300-8.300-9.500-9.500 7.200-1.200 8.900-4.300 9.500-9.500z" fill={color} /></Svg>
);
/** Круги от касания: подсказка «тап» */
export const Tap = ({ size = 18, color = C.peach }: P) => (
  <Svg {...base(size)}>
    <Circle cx={12} cy={12} r={3} fill={color} />
    <Circle cx={12} cy={12} r={7} {...line(color, 1.4)} opacity={0.7} />
    <Circle cx={12} cy={12} r={10.500} {...line(color, 1.2)} opacity={0.35} />
  </Svg>
);
export const Share = ({ size = 18, color = C.night }: P) => (
  <Svg {...base(size)}><Path d="M12 15V4m0 0L8 8m4-4l4 4M5 13v5.500A1.500 1.500 0 006.500 20h11a1.500 1.500 0 001.500-1.500V13" {...line(color, 1.8)} /></Svg>
);
export const Plus = ({ size = 16, color = C.cream }: P) => (
  <Svg {...base(size)}><Path d="M12 5v14M5 12h14" {...line(color, 1.8)} /></Svg>
);
export const Pencil = ({ size = 16, color = C.text2 }: P) => (
  <Svg {...base(size)}><Path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 013 3L8 19l-4 1z" {...line(color)} /></Svg>
);
export const Apple = ({ size = 18, color = C.night }: P) => (
  <Svg {...base(size)}>
    <Path fill={color} d="M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </Svg>
);
export const Google = ({ size = 18, color = C.cream }: P) => (
  <Svg {...base(size)}>
    <Path fill={color} d="M12.480 10.920v3.280h7.840c-.240 1.840-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.400-6.053 2.400-4.827 0-8.600-3.893-8.600-8.720s3.773-8.720 8.600-8.720c2.600 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.440 16.133 0 12.480 0 5.867 0 .307 5.387.307 12s5.560 12 12.173 12c3.573 0 6.267-1.173 8.373-3.360 2.160-2.160 2.840-5.213 2.840-7.667 0-.760-.053-1.467-.173-2.053H12.480z" />
  </Svg>
);
/** Instagram: скруглённый квадрат, объектив и вспышка */
export const Insta = ({ size = 22, color = C.cream }: P) => (
  <Svg {...base(size)}>
    <Path d="M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5z" {...line(color, 1.7)} />
    <Path d="M12 8.2a3.800 3.800 0 110 7.600 3.800 3.800 0 010-7.600z" {...line(color, 1.7)} />
    <Path d="M17.300 6.700h.01" {...line(color, 2.4)} />
  </Svg>
);
/** Telegram: бумажный самолётик */
export const Telegram = ({ size = 22, color = C.cream }: P) => (
  <Svg {...base(size)}>
    <Path d="M21 4L3 11.200l6.200 2.300L19 6.500l-7.600 8.400L18 20z" {...line(color, 1.7)} />
    <Path d="M11.400 14.900L9.200 13.500 9.600 19l2.300-3.300" {...line(color, 1.4)} />
  </Svg>
);
