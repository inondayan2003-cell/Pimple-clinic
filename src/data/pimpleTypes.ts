import type { StringKey } from '../localization';
import type { CreamId } from './creams';
import type { ToolId } from './tools';
export type PimpleType = 'red' | 'blackhead' | 'whitehead' | 'oil' | 'redness' | 'small' | 'clogged' | 'bump' | 'deep' | 'squeeze';
/** tap = one tap per hit point, hold = keep the tool pressed, rub = scrub back and forth,
 *  squeeze = two fingers on the rails beside the spot, pushed together (once per hit point) */
export type Action = 'tap' | 'hold' | 'rub' | 'squeeze';
export interface PimpleTypeDef {
  type: PimpleType;
  nameKey: StringKey;
  cream: CreamId;
  tool: ToolId;
  action: Action;
  points: number;
  difficulty: 1 | 2 | 3;
  /** hit radius in face units */
  hit: number;
}
export const PIMPLE_TYPES: Record<PimpleType, PimpleTypeDef> = {
  red: { type: 'red', nameKey: 'pimple.red', cream: 'soften', tool: 'extractor', action: 'tap', points: 50, difficulty: 1, hit: 22 },
  blackhead: { type: 'blackhead', nameKey: 'pimple.blackhead', cream: 'pore', tool: 'blackhead', action: 'tap', points: 40, difficulty: 1, hit: 15 },
  whitehead: { type: 'whitehead', nameKey: 'pimple.whitehead', cream: 'gel', tool: 'vacuum', action: 'hold', points: 45, difficulty: 2, hit: 19 },
  oil: { type: 'oil', nameKey: 'pimple.oil', cream: 'mask', tool: 'brush', action: 'rub', points: 60, difficulty: 2, hit: 0 },
  squeeze: { type: 'squeeze', nameKey: 'pimple.squeeze', cream: 'pore', tool: 'fingers', action: 'squeeze', points: 70, difficulty: 2, hit: 20 },
  redness: { type: 'redness', nameKey: 'pimple.redness', cream: 'redness', tool: 'cotton', action: 'tap', points: 40, difficulty: 1, hit: 30 },
  // Defined for the next worlds:
  small: { type: 'small', nameKey: 'pimple.small', cream: 'soften', tool: 'tweezers', action: 'tap', points: 30, difficulty: 1, hit: 14 },
  clogged: { type: 'clogged', nameKey: 'pimple.clogged', cream: 'pore', tool: 'vacuum', action: 'hold', points: 45, difficulty: 2, hit: 16 },
  bump: { type: 'bump', nameKey: 'pimple.bump', cream: 'serum', tool: 'tweezers', action: 'tap', points: 40, difficulty: 2, hit: 16 },
  deep: { type: 'deep', nameKey: 'pimple.deep', cream: 'redness', tool: 'electric', action: 'hold', points: 80, difficulty: 3, hit: 24 },
};
