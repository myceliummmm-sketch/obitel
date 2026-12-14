/** Колода «Обитель · базовая»: 42 карты, 7 домов. Карты лежат по домам — по файлу на дом. */
import type { Card } from '../types';
import { ZEN } from './zen';
import { EVER } from './ever';
import { PRISMA } from './prisma';
import { TECH } from './tech';
import { VIRGILIA } from './virgilia';
import { FENIX } from './fenix';
import { TOXIC } from './toxic';

export * from '../types';

export const CARDS: Record<string, Card> = { ...ZEN, ...EVER, ...PRISMA, ...TECH, ...VIRGILIA, ...FENIX, ...TOXIC };

export const ROUND_SIZE = 7;
/**
 * Порядок колоды: 6 раундов по 7 карт. В каждом раунде — по карте из шести домов,
 * седьмая — Toxic (раунды 1, 3, 5) или седьмая карта Zen, Prisma, Virgilia (раунды 2, 4, 6).
 */
export const DECK: string[][] = [
  ['01', '08', '15', '22', '29', '36', '13'],
  ['09', '16', '02', '30', '23', '37', '07'],
  ['17', '03', '31', '10', '39', '25', '24'],
  ['26', '32', '04', '40', '11', '18', '21'],
  ['33', '12', '41', '05', '19', '27', '38'],
  ['42', '20', '06', '14', '34', '28', '35'],
];
