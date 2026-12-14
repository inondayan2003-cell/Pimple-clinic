import type { StringKey } from '../localization';
import type { CreamId } from './creams';
import type { ToolId } from './tools';
import type { PimpleType } from './pimpleTypes';
import type { ZoneId } from './zones';

export interface PimpleSpec {
  type: PimpleType;
  zone: ZoneId;
  x: number;
  y: number;
  /** size multiplier */
  s?: number;
  /** taps needed (tap types) */
  hp?: number;
  /** oil / redness patch radii */
  rx?: number;
  ry?: number;
  /** squeeze spots: direction of the finger rails in degrees (0 = left and right) */
  angle?: number;
}
export interface LevelDef {
  id: number;
  world: number;
  titleKey: StringKey;
  taskKey: StringKey;
  patient: string;
  creams: CreamId[];
  tools: ToolId[];
  pimples: PimpleSpec[];
  /** seconds for a 3-star time */
  par: number;
  reward: number;
  special?: 'vip';
}

// Levels are pure data: add a level by appending an entry, the engine does the rest.
export const LEVELS: LevelDef[] = [
  {
    id: 1, world: 1, titleKey: 'level.1.title', taskKey: 'level.1.task', patient: 'noam',
    creams: ['soften', 'pore'], tools: ['extractor', 'blackhead', 'towel'],
    pimples: [
      { type: 'red', zone: 'forehead', x: 230, y: 150, s: 1.35 },
      { type: 'red', zone: 'cheekL', x: 122, y: 290, s: 1.6 },
      { type: 'red', zone: 'cheekR', x: 290, y: 280, s: 1.15 },
      { type: 'red', zone: 'chin', x: 238, y: 372, s: 1.3 },
      { type: 'red', zone: 'chin', x: 172, y: 378, s: 0.95 },
    ],
    par: 60, reward: 100,
  },
  {
    id: 2, world: 1, titleKey: 'level.2.title', taskKey: 'level.2.task', patient: 'maya',
    creams: ['soften', 'pore'], tools: ['extractor', 'blackhead', 'towel'],
    pimples: [
      { type: 'blackhead', zone: 'nose', x: 202, y: 256 },
      { type: 'blackhead', zone: 'nose', x: 192, y: 268, s: 1.1 },
      { type: 'blackhead', zone: 'nose', x: 212, y: 268 },
      { type: 'blackhead', zone: 'nose', x: 190, y: 282, s: 0.9 },
      { type: 'blackhead', zone: 'nose', x: 214, y: 282, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 202, y: 280 },
      { type: 'squeeze', zone: 'chin', x: 202, y: 388, s: 1.15 },
    ],
    par: 70, reward: 100,
  },
  {
    id: 3, world: 1, titleKey: 'level.3.title', taskKey: 'level.3.task', patient: 'ori',
    creams: ['soften', 'gel', 'pore'], tools: ['extractor', 'vacuum', 'blackhead', 'towel'],
    pimples: [
      { type: 'whitehead', zone: 'cheekL', x: 115, y: 285 },
      { type: 'whitehead', zone: 'cheekL', x: 112, y: 318, s: 0.9 },
      { type: 'whitehead', zone: 'cheekR', x: 282, y: 288, s: 1.1 },
      { type: 'whitehead', zone: 'cheekR', x: 288, y: 318 },
      { type: 'whitehead', zone: 'chin', x: 180, y: 372 },
      { type: 'whitehead', zone: 'chin', x: 222, y: 368, s: 0.9 },
    ],
    par: 75, reward: 120,
  },
  {
    id: 4, world: 1, titleKey: 'level.4.title', taskKey: 'level.4.task', patient: 'daniel',
    creams: ['mask', 'pore', 'soften'], tools: ['brush', 'blackhead', 'extractor', 'towel'],
    pimples: [
      { type: 'oil', zone: 'forehead', x: 205, y: 158, rx: 70, ry: 18 },
      { type: 'oil', zone: 'nose', x: 205, y: 275, rx: 20, ry: 30 },
      { type: 'oil', zone: 'chin', x: 205, y: 392, rx: 38, ry: 13 },
      { type: 'blackhead', zone: 'nose', x: 200, y: 260 },
      { type: 'blackhead', zone: 'nose', x: 213, y: 275, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 199, y: 288 },
    ],
    par: 90, reward: 150,
  },
  {
    id: 5, world: 1, titleKey: 'level.5.title', taskKey: 'level.5.task', patient: 'ruth', special: 'vip',
    creams: ['soften', 'pore', 'gel', 'redness', 'mask'], tools: ['extractor', 'blackhead', 'vacuum', 'cotton', 'brush', 'towel'],
    pimples: [
      { type: 'red', zone: 'forehead', x: 222, y: 180, hp: 2, s: 1.15 },
      { type: 'red', zone: 'forehead', x: 262, y: 182, hp: 2 },
      { type: 'blackhead', zone: 'nose', x: 198, y: 270 },
      { type: 'blackhead', zone: 'nose', x: 210, y: 282 },
      { type: 'blackhead', zone: 'nose', x: 196, y: 292, s: 1.1 },
      { type: 'whitehead', zone: 'chin', x: 186, y: 382 },
      { type: 'whitehead', zone: 'chin', x: 220, y: 380 },
      { type: 'redness', zone: 'cheekL', x: 135, y: 312, rx: 28, ry: 20 },
      { type: 'redness', zone: 'cheekR', x: 268, y: 312, rx: 28, ry: 20 },
    ],
    par: 140, reward: 500,
  },
];
