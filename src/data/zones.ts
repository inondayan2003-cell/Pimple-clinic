// Face zones in the face SVG coordinate system (viewBox 0 0 400 520).
// A zone is one or more ellipses. Pimples live inside a zone; creams are spread on zones.
export type ZoneId = 'forehead' | 'nose' | 'cheekL' | 'cheekR' | 'chin' | 'jaw';
export interface Ellipse { cx: number; cy: number; rx: number; ry: number }
export interface ZoneDef { id: ZoneId; ellipses: Ellipse[] }

export const ZONES: Record<ZoneId, ZoneDef> = {
  forehead: { id: 'forehead', ellipses: [{ cx: 200, cy: 148, rx: 88, ry: 34 }] },
  nose: { id: 'nose', ellipses: [{ cx: 200, cy: 264, rx: 26, ry: 42 }] },
  cheekL: { id: 'cheekL', ellipses: [{ cx: 126, cy: 292, rx: 42, ry: 40 }] },
  cheekR: { id: 'cheekR', ellipses: [{ cx: 274, cy: 292, rx: 42, ry: 40 }] },
  chin: { id: 'chin', ellipses: [{ cx: 200, cy: 386, rx: 48, ry: 24 }] },
  jaw: { id: 'jaw', ellipses: [{ cx: 116, cy: 358, rx: 24, ry: 30 }, { cx: 284, cy: 358, rx: 24, ry: 30 }] },
};

export function inEllipse(e: Ellipse, x: number, y: number, pad = 0) {
  const dx = (x - e.cx) / (e.rx + pad), dy = (y - e.cy) / (e.ry + pad);
  return dx * dx + dy * dy <= 1;
}
export function inZone(z: ZoneDef, x: number, y: number, pad = 0) {
  return z.ellipses.some((e) => inEllipse(e, x, y, pad));
}
/** Sample points used to measure how much of a zone a cream covers. */
export function zoneSamples(z: ZoneDef, step = 13): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (const e of z.ellipses)
    for (let x = e.cx - e.rx; x <= e.cx + e.rx; x += step)
      for (let y = e.cy - e.ry; y <= e.cy + e.ry; y += step)
        if (inEllipse(e, x, y, -4)) pts.push({ x, y });
  return pts;
}
