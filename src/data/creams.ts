import type { StringKey } from '../localization';
export type CreamId = 'soften' | 'pore' | 'redness' | 'moisture' | 'mask' | 'gel' | 'serum';
export interface CreamDef {
  id: CreamId;
  nameKey: StringKey;
  /** seconds the cream needs to work before the area is ready */
  duration: number;
  color: string;
  shine: string;
  pack: 'tube' | 'jar' | 'dropper' | 'pump';
}
export const CREAMS: Record<CreamId, CreamDef> = {
  soften: { id: 'soften', nameKey: 'cream.soften', duration: 3, color: '#ff9ec4', shine: '#ffe0ee', pack: 'tube' },
  pore: { id: 'pore', nameKey: 'cream.pore', duration: 3.5, color: '#6cc8ff', shine: '#dff3ff', pack: 'tube' },
  redness: { id: 'redness', nameKey: 'cream.redness', duration: 3, color: '#8fe3a8', shine: '#e3fbe9', pack: 'pump' },
  moisture: { id: 'moisture', nameKey: 'cream.moisture', duration: 2, color: '#d9ccff', shine: '#ffffff', pack: 'jar' },
  mask: { id: 'mask', nameKey: 'cream.mask', duration: 4, color: '#9fdccb', shine: '#e2f7f1', pack: 'jar' },
  gel: { id: 'gel', nameKey: 'cream.gel', duration: 3, color: '#c9a7ff', shine: '#f1e8ff', pack: 'pump' },
  serum: { id: 'serum', nameKey: 'cream.serum', duration: 4, color: '#ffd36e', shine: '#fff4d1', pack: 'dropper' },
};
