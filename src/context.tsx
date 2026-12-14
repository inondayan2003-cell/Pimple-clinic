import { createContext, useContext } from 'react';
import type { Lang, StringKey } from './localization';
import type { SaveData } from './game/save';
import type { Result } from './game/engine';

export type Screen =
  | { name: 'menu' }
  | { name: 'levels' }
  | { name: 'play'; level: number; key: number }
  | { name: 'results'; result: Result; unlocked: number | null }
  | { name: 'settings' }
  | { name: 'credits' };

export interface Ctx {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  t: (key: StringKey | string, params?: Record<string, string | number>) => string;
  lang: Lang;
  go: (s: Screen) => void;
}
export const GameCtx = createContext<Ctx>(null as unknown as Ctx);
export const useGame = () => useContext(GameCtx);
