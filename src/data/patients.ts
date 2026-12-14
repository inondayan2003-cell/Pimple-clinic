import type { StringKey } from '../localization';
import type { ZoneDef, ZoneId } from './zones';
import faceNoam from '../assets/face-noam.webp';
import faceMaya from '../assets/face-maya.webp';
import faceOri from '../assets/face-ori.webp';
import faceDaniel from '../assets/face-daniel.webp';
import faceRuth from '../assets/face-ruth.webp';
import pNoam from '../assets/portrait-noam.webp';
import pMaya from '../assets/portrait-maya.webp';
import pOri from '../assets/portrait-ori.webp';
import pDaniel from '../assets/portrait-daniel.webp';
import pRuth from '../assets/portrait-ruth.webp';
import pLily from '../assets/portrait-drLily.webp';

export interface PatientDef {
  id: string;
  nameKey: StringKey;
  introKey: StringKey;
  doneKey: StringKey;
  /** clean (treated) face, drawn into the face box 0 0 400 520; pimples are live overlays on top */
  face?: string;
  /** card portrait with the skin problem, for menus */
  portrait: string;
  /** treatment zones for this face, in face units (400 x 520) */
  zones: Partial<Record<ZoneId, ZoneDef>>;
  /** reaction sound pitch */
  voice: number;
}

const z = (id: ZoneId, cx: number, cy: number, rx: number, ry: number): ZoneDef => ({ id, ellipses: [{ cx, cy, rx, ry }] });

// Add a patient: one painted face (pimples removed), a portrait and the zones of that face.
export const PATIENTS: Record<string, PatientDef> = {
  noam: {
    id: 'noam', nameKey: 'patient.noam', introKey: 'say.noam.intro', doneKey: 'say.done.noam', voice: 1.05,
    face: faceNoam, portrait: pNoam,
    zones: {
      forehead: z('forehead', 210, 156, 78, 20),
      cheekL: z('cheekL', 125, 285, 36, 34),
      cheekR: z('cheekR', 285, 282, 36, 34),
      chin: z('chin', 205, 372, 56, 24),
    },
  },
  maya: {
    id: 'maya', nameKey: 'patient.maya', introKey: 'say.maya.intro', doneKey: 'say.done.maya', voice: 1.3,
    face: faceMaya, portrait: pMaya,
    zones: {
      nose: z('nose', 202, 268, 30, 38),
    },
  },
  ori: {
    id: 'ori', nameKey: 'patient.ori', introKey: 'say.ori.intro', doneKey: 'say.done.ori', voice: 1.2,
    face: faceOri, portrait: pOri,
    zones: {
      cheekL: z('cheekL', 118, 300, 34, 36),
      cheekR: z('cheekR', 282, 302, 34, 36),
      chin: z('chin', 200, 370, 50, 20),
    },
  },
  daniel: {
    id: 'daniel', nameKey: 'patient.daniel', introKey: 'say.daniel.intro', doneKey: 'say.done.daniel', voice: 0.9,
    face: faceDaniel, portrait: pDaniel,
    zones: {
      forehead: z('forehead', 205, 158, 90, 26),
      nose: z('nose', 205, 272, 30, 38),
      chin: z('chin', 205, 392, 50, 20),
    },
  },
  ruth: {
    id: 'ruth', nameKey: 'patient.ruth', introKey: 'say.ruth.intro', doneKey: 'say.done.ruth', voice: 1.15,
    face: faceRuth, portrait: pRuth,
    zones: {
      forehead: z('forehead', 240, 180, 60, 18),
      nose: z('nose', 202, 282, 26, 30),
      cheekL: z('cheekL', 135, 312, 34, 26),
      cheekR: z('cheekR', 268, 312, 34, 26),
      chin: z('chin', 202, 382, 44, 18),
    },
  },
  drLily: {
    id: 'drLily', nameKey: 'patient.drLily', introKey: 'say.noam.intro', doneKey: 'say.done.noam', voice: 1.25,
    portrait: pLily, zones: {},
  },
};
