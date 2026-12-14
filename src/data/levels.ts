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
      { type: 'red', zone: 'forehead', x: 220, y: 93, s: 1.35 },
      { type: 'red', zone: 'cheekL', x: 101, y: 270, s: 1.6 },
      { type: 'red', zone: 'cheekR', x: 310, y: 253, s: 1.15 },
      { type: 'red', zone: 'chin', x: 255, y: 357, s: 1.3 },
      { type: 'red', zone: 'chin', x: 153, y: 381, s: 0.95 },
    ],
    par: 60, reward: 100,
  },
  {
    id: 2, world: 1, titleKey: 'level.2.title', taskKey: 'level.2.task', patient: 'maya',
    creams: ['soften', 'pore'], tools: ['extractor', 'blackhead', 'towel'],
    pimples: [
      { type: 'blackhead', zone: 'nose', x: 213, y: 246 },
      { type: 'blackhead', zone: 'nose', x: 201, y: 258, s: 1.1 },
      { type: 'blackhead', zone: 'nose', x: 225, y: 259 },
      { type: 'blackhead', zone: 'nose', x: 198, y: 272, s: 0.9 },
      { type: 'blackhead', zone: 'nose', x: 229, y: 273, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 213, y: 284 },
    ],
    par: 55, reward: 100,
  },
  {
    id: 3, world: 1, titleKey: 'level.3.title', taskKey: 'level.3.task', patient: 'ori',
    creams: ['soften', 'gel', 'pore'], tools: ['extractor', 'vacuum', 'blackhead', 'towel'],
    pimples: [
      { type: 'whitehead', zone: 'cheekL', x: 88, y: 274 },
      { type: 'whitehead', zone: 'cheekL', x: 90, y: 338, s: 0.9 },
      { type: 'whitehead', zone: 'cheekR', x: 302, y: 302, s: 1.1 },
      { type: 'whitehead', zone: 'cheekR', x: 292, y: 341 },
      { type: 'whitehead', zone: 'chin', x: 176, y: 398 },
      { type: 'whitehead', zone: 'chin', x: 215, y: 394, s: 0.9 },
    ],
    par: 75, reward: 120,
  },
  {
    id: 4, world: 1, titleKey: 'level.4.title', taskKey: 'level.4.task', patient: 'daniel',
    creams: ['mask', 'pore', 'soften'], tools: ['brush', 'blackhead', 'extractor', 'towel'],
    pimples: [
      { type: 'oil', zone: 'forehead', x: 212, y: 124, rx: 64, ry: 19 },
      { type: 'oil', zone: 'nose', x: 203, y: 272, rx: 18, ry: 32 },
      { type: 'oil', zone: 'chin', x: 193, y: 406, rx: 34, ry: 14 },
      { type: 'blackhead', zone: 'nose', x: 197, y: 256 },
      { type: 'blackhead', zone: 'nose', x: 211, y: 274, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 199, y: 291 },
    ],
    par: 90, reward: 150,
  },
  {
    id: 5, world: 1, titleKey: 'level.5.title', taskKey: 'level.5.task', patient: 'ruth', special: 'vip',
    creams: ['soften', 'pore', 'gel', 'redness', 'mask'], tools: ['extractor', 'blackhead', 'vacuum', 'cotton', 'brush', 'towel'],
    pimples: [
      { type: 'red', zone: 'forehead', x: 188, y: 118, hp: 2, s: 1.15 },
      { type: 'red', zone: 'forehead', x: 252, y: 132, hp: 2 },
      { type: 'blackhead', zone: 'nose', x: 214, y: 256 },
      { type: 'blackhead', zone: 'nose', x: 227, y: 268 },
      { type: 'blackhead', zone: 'nose', x: 216, y: 282, s: 1.1 },
      { type: 'whitehead', zone: 'chin', x: 189, y: 396 },
      { type: 'whitehead', zone: 'chin', x: 226, y: 392 },
      { type: 'redness', zone: 'cheekL', x: 108, y: 298, rx: 28, ry: 20 },
      { type: 'redness', zone: 'cheekR', x: 312, y: 304, rx: 28, ry: 20 },
    ],
    par: 140, reward: 500,
  },
];
