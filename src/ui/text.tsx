/** Базовый текст: цвет cream, Manrope. Вынесен отдельно, чтобы предметы карт не тянули весь кит. */
import React from 'react';
import { Text } from 'react-native';
import { C, F } from '../theme';

export function Txt({ style, children, ...rest }: React.ComponentProps<typeof Text>) {
  return <Text {...rest} style={[{ color: C.cream, fontFamily: F.sans }, style]}>{children}</Text>;
}
