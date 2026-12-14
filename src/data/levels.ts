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
      { type: 'red', zone: 'forehead', x: 168, y: 142, s: 1.15 },
      { type: 'red', zone: 'forehead', x: 236, y: 156 },
      { type: 'red', zone: 'cheekL', x: 118, y: 298, s: 1.1 },
      { type: 'red', zone: 'cheekR', x: 284, y: 284 },
      { type: 'red', zone: 'chin', x: 214, y: 388, s: 0.9 },
    ],
    par: 60, reward: 100,
  },
  {
    id: 2, world: 1, titleKey: 'level.2.title', taskKey: 'level.2.task', patient: 'maya',
    creams: ['soften', 'pore'], tools: ['extractor', 'blackhead', 'towel'],
    pimples: [
      { type: 'blackhead', zone: 'nose', x: 191, y: 238 },
      { type: 'blackhead', zone: 'nose', x: 209, y: 248, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 193, y: 262 },
      { type: 'blackhead', zone: 'nose', x: 211, y: 271 },
      { type: 'blackhead', zone: 'nose', x: 199, y: 284, s: 1.2 },
      { type: 'blackhead', zone: 'nose', x: 186, y: 281, s: 0.85 },
    ],
    par: 55, reward: 100,
  },
  {
    id: 3, world: 1, titleKey: 'level.3.title', taskKey: 'level.3.task', patient: 'ori',
    creams: ['soften', 'gel', 'pore'], tools: ['extractor', 'vacuum', 'blackhead', 'towel'],
    pimples: [
      { type: 'whitehead', zone: 'cheekL', x: 112, y: 284 },
      { type: 'whitehead', zone: 'cheekL', x: 140, y: 308, s: 0.9 },
      { type: 'whitehead', zone: 'cheekR', x: 262, y: 280, s: 1.1 },
      { type: 'whitehead', zone: 'cheekR', x: 290, y: 306 },
      { type: 'whitehead', zone: 'chin', x: 186, y: 388 },
      { type: 'whitehead', zone: 'chin', x: 216, y: 382, s: 0.9 },
    ],
    par: 75, reward: 120,
  },
  {
    id: 4, world: 1, titleKey: 'level.4.title', taskKey: 'level.4.task', patient: 'daniel',
    creams: ['mask', 'pore', 'soften'], tools: ['brush', 'blackhead', 'extractor', 'towel'],
    pimples: [
      { type: 'oil', zone: 'forehead', x: 200, y: 146, rx: 62, ry: 20 },
      { type: 'oil', zone: 'nose', x: 200, y: 262, rx: 17, ry: 32 },
      { type: 'oil', zone: 'chin', x: 200, y: 386, rx: 34, ry: 14 },
      { type: 'blackhead', zone: 'nose', x: 193, y: 244 },
      { type: 'blackhead', zone: 'nose', x: 208, y: 268, s: 1.15 },
      { type: 'blackhead', zone: 'nose', x: 196, y: 288 },
    ],
    par: 90, reward: 150,
  },
  {
    id: 5, world: 1, titleKey: 'level.5.title', taskKey: 'level.5.task', patient: 'ruth', special: 'vip',
    creams: ['soften', 'pore', 'gel', 'redness', 'mask'], tools: ['extractor', 'blackhead', 'vacuum', 'cotton', 'brush', 'towel'],
    pimples: [
      { type: 'red', zone: 'forehead', x: 166, y: 140, hp: 2, s: 1.15 },
      { type: 'red', zone: 'forehead', x: 238, y: 152, hp: 2 },
      { type: 'blackhead', zone: 'nose', x: 192, y: 250 },
      { type: 'blackhead', zone: 'nose', x: 209, y: 262 },
      { type: 'blackhead', zone: 'nose', x: 197, y: 282, s: 1.1 },
      { type: 'whitehead', zone: 'chin', x: 184, y: 388 },
      { type: 'whitehead', zone: 'chin', x: 216, y: 384 },
      { type: 'redness', zone: 'cheekL', x: 124, y: 296, rx: 30, ry: 22 },
      { type: 'redness', zone: 'cheekR', x: 276, y: 296, rx: 30, ry: 22 },
    ],
    par: 140, reward: 500,
  },
];
