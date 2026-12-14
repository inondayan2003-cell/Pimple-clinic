import type { StringKey } from '../localization';
export type ToolId = 'extractor' | 'blackhead' | 'tweezers' | 'brush' | 'cotton' | 'vacuum' | 'electric' | 'towel' | 'steamer' | 'disinfect';
export interface ToolDef {
  id: ToolId;
  nameKey: StringKey;
  descKey: StringKey;
  /** the point (in the 64x64 icon) that touches the skin */
  tip: [number, number];
  sound: 'pop' | 'pluck' | 'suck' | 'scrub' | 'dab' | 'wipe';
}
export const TOOLS: Record<ToolId, ToolDef> = {
  extractor: { id: 'extractor', nameKey: 'tool.extractor', descKey: 'tooldesc.extractor', tip: [13, 13], sound: 'pop' },
  blackhead: { id: 'blackhead', nameKey: 'tool.blackhead', descKey: 'tooldesc.blackhead', tip: [12, 12], sound: 'pluck' },
  tweezers: { id: 'tweezers', nameKey: 'tool.tweezers', descKey: 'tooldesc.tweezers', tip: [12, 12], sound: 'pluck' },
  brush: { id: 'brush', nameKey: 'tool.brush', descKey: 'tooldesc.brush', tip: [22, 22], sound: 'scrub' },
  cotton: { id: 'cotton', nameKey: 'tool.cotton', descKey: 'tooldesc.cotton', tip: [32, 32], sound: 'dab' },
  vacuum: { id: 'vacuum', nameKey: 'tool.vacuum', descKey: 'tooldesc.vacuum', tip: [14, 14], sound: 'suck' },
  electric: { id: 'electric', nameKey: 'tool.electric', descKey: 'tooldesc.electric', tip: [14, 14], sound: 'pop' },
  towel: { id: 'towel', nameKey: 'tool.towel', descKey: 'tooldesc.towel', tip: [32, 32], sound: 'wipe' },
  steamer: { id: 'steamer', nameKey: 'tool.steamer', descKey: 'tooldesc.steamer', tip: [14, 14], sound: 'wipe' },
  disinfect: { id: 'disinfect', nameKey: 'tool.disinfect', descKey: 'tooldesc.disinfect', tip: [14, 14], sound: 'dab' },
};
