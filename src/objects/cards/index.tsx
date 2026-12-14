/**
 * Реестр предметов карт. Предмет рисуется в своём естественном размере,
 * а здесь ужимается под место на экране (сцена, ход, итог, кадр сторис).
 */
import React from 'react';
import { View } from 'react-native';
import type { Answers } from '../../content/types';
import type { Mode, ObjDef } from '../parts';
import { ZEN_OBJ } from './zen';
import { EVER_OBJ } from './ever';
import { PRISMA_OBJ } from './prisma';
import { TECH_OBJ } from './tech';
import { VIRGILIA_OBJ } from './virgilia';
import { FENIX_OBJ } from './fenix';
import { TOXIC_OBJ } from './toxic';

export type { Mode } from '../parts';

export const OBJECTS: Record<string, ObjDef> = { ...ZEN_OBJ, ...EVER_OBJ, ...PRISMA_OBJ, ...TECH_OBJ, ...VIRGILIA_OBJ, ...FENIX_OBJ, ...TOXIC_OBJ };

export function CardObject({ id, a, mode, active, onPick, maxW = 342, scale = 1 }: {
  id: string; a: Answers; mode: Mode; active?: string; onPick?: (w: string) => void;
  /** доступная ширина */
  maxW?: number; scale?: number;
}) {
  const d = OBJECTS[id];
  if (!d) return null;
  const h = typeof d.h === 'function' ? d.h(mode) : d.h;
  const k = Math.min(1, maxW / d.w) * scale;
  return (
    <View testID={`cobj-${mode}`} style={{ width: d.w * k, height: h * k }}>
      <View style={{ width: d.w, height: h, transformOrigin: 'left top', transform: [{ scale: k }] }}>
        <d.Obj a={a} mode={mode} active={active} onPick={onPick} />
      </View>
    </View>
  );
}
