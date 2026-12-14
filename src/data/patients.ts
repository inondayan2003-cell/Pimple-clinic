import type { StringKey } from '../localization';

export type HairStyle = 'curly' | 'longWavy' | 'shortCurly' | 'spiky' | 'bob' | 'ponytail';
export type Shirt = 'hoodie' | 'tee' | 'top' | 'blouse' | 'coat';

export interface PatientDef {
  id: string;
  nameKey: StringKey;
  introKey: StringKey;
  doneKey: StringKey;
  skin: { base: string; shade: string; light: string; blush: string; lip: string };
  face: { width: number; jaw: number; chin: number }; // 1 = default proportions
  hair: { style: HairStyle; color: string; dark: string; light: string };
  brows: { color: string; thick: number };
  iris: string;
  lashes: boolean;
  freckles?: boolean;
  glasses?: boolean;
  earrings?: 'hoop' | 'pearl';
  stubble?: boolean;
  shirt: { style: Shirt; color: string; dark: string };
  /** reaction sound pitch */
  voice: number;
}

// Add a patient: append an entry with its own look. Every field changes the drawing,
// so new patients are real new characters, not recolors.
export const PATIENTS: Record<string, PatientDef> = {
  noam: {
    id: 'noam', nameKey: 'patient.noam', introKey: 'say.noam.intro', doneKey: 'say.done.noam',
    skin: { base: '#f4c4a1', shade: '#e2a07c', light: '#fde0c8', blush: '#f29b8f', lip: '#d9776c' },
    face: { width: 1, jaw: 1, chin: 1 },
    hair: { style: 'curly', color: '#7a4a2a', dark: '#4e2c17', light: '#a5683d' },
    brows: { color: '#4b2a17', thick: 1.1 }, iris: '#7a4a22', lashes: false,
    shirt: { style: 'hoodie', color: '#2f6fe0', dark: '#1f4fb0' }, voice: 1.05,
  },
  maya: {
    id: 'maya', nameKey: 'patient.maya', introKey: 'say.maya.intro', doneKey: 'say.done.maya',
    skin: { base: '#f1c09a', shade: '#d99a72', light: '#fbdcc2', blush: '#f0948a', lip: '#e0716d' },
    face: { width: 0.95, jaw: 0.9, chin: 0.98 },
    hair: { style: 'longWavy', color: '#8a3f22', dark: '#5c2412', light: '#b8613a' },
    brows: { color: '#5a2a16', thick: 0.9 }, iris: '#6b3c1c', lashes: true, freckles: true, earrings: 'hoop',
    shirt: { style: 'top', color: '#ff8fb8', dark: '#e2669a' }, voice: 1.3,
  },
  ori: {
    id: 'ori', nameKey: 'patient.ori', introKey: 'say.ori.intro', doneKey: 'say.done.ori',
    skin: { base: '#f7cfb0', shade: '#e8a985', light: '#fff0e2', blush: '#f4a08f', lip: '#dc8174' },
    face: { width: 0.97, jaw: 1.02, chin: 0.96 },
    hair: { style: 'shortCurly', color: '#d0581f', dark: '#9c3a10', light: '#f08a45' },
    brows: { color: '#a8481a', thick: 1 }, iris: '#5a3a1c', lashes: false, freckles: true,
    shirt: { style: 'tee', color: '#4fb35a', dark: '#368a40' }, voice: 1.2,
  },
  daniel: {
    id: 'daniel', nameKey: 'patient.daniel', introKey: 'say.daniel.intro', doneKey: 'say.done.daniel',
    skin: { base: '#c98d64', shade: '#a96d47', light: '#e3ad86', blush: '#d77a62', lip: '#9b5743' },
    face: { width: 1.03, jaw: 1.08, chin: 1.02 },
    hair: { style: 'spiky', color: '#1d1b26', dark: '#0b0a10', light: '#3b3850' },
    brows: { color: '#18161f', thick: 1.25 }, iris: '#3d2614', lashes: false, stubble: true,
    shirt: { style: 'tee', color: '#ffb52e', dark: '#e2901a' }, voice: 0.9,
  },
  ruth: {
    id: 'ruth', nameKey: 'patient.ruth', introKey: 'say.ruth.intro', doneKey: 'say.done.ruth',
    skin: { base: '#eab894', shade: '#d0926c', light: '#f8d6bc', blush: '#ec8f86', lip: '#c9566a' },
    face: { width: 0.98, jaw: 0.95, chin: 1 },
    hair: { style: 'bob', color: '#3d2418', dark: '#22130b', light: '#62402c' },
    brows: { color: '#2c1a12', thick: 0.95 }, iris: '#4a2c18', lashes: true, glasses: true, earrings: 'pearl',
    shirt: { style: 'blouse', color: '#fbfbff', dark: '#d9dcef' }, voice: 1.15,
  },
  drLily: {
    id: 'drLily', nameKey: 'patient.drLily', introKey: 'say.noam.intro', doneKey: 'say.done.noam',
    skin: { base: '#f5c9a8', shade: '#e2a582', light: '#fde3cf', blush: '#f39a8e', lip: '#e0747a' },
    face: { width: 0.94, jaw: 0.9, chin: 0.97 },
    hair: { style: 'ponytail', color: '#7b4526', dark: '#4f2914', light: '#a96a40' },
    brows: { color: '#5a3018', thick: 0.85 }, iris: '#6b3c1c', lashes: true,
    shirt: { style: 'coat', color: '#ffffff', dark: '#dfe6f5' }, voice: 1.25,
  },
};
