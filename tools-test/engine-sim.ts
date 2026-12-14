import { Treatment } from '../src/game/engine';
import { LEVELS } from '../src/data/levels';
import type { CreamId } from '../src/data/creams';

let fails = 0;
const tick = (e: Treatment, sec: number) => { for (let t = 0; t < sec; t += 0.05) e.update(0.05); };
function sweepZone(e: Treatment, zoneId: string) {
  const z = e.zones.get(zoneId as any)!;
  const pts = z.samples;
  e.pointerDown(pts[0].x, pts[0].y);
  for (const p of pts) e.pointerMove(p.x, p.y);
  for (const p of [...pts].reverse()) e.pointerMove(p.x + 3, p.y + 3);
  e.pointerUp();
}
for (const lv of LEVELS) {
  const e = new Treatment(lv);
  const events: string[] = [];
  e.on((ev) => { if (ev.type === 'hint') events.push(ev.hint.key); });
  e.start();
  // a deliberate wrong action first: tool on a pimple with no cream
  const first = e.pimples[0];
  e.setItem({ kind: 'tool', id: first.def.tool });
  e.pointerDown(first.spec.x, first.spec.y); e.pointerUp();
  const m0 = e.mistakes;
  // creams
  const needed = new Map<string, Set<CreamId>>();
  for (const p of e.pimples) { if (!needed.has(p.spec.zone)) needed.set(p.spec.zone, new Set()); needed.get(p.spec.zone)!.add(p.def.cream); }
  for (const [zone, creams] of needed) for (const c of creams) { e.setItem({ kind: 'cream', id: c }); sweepZone(e, zone); }
  const notReady = [...e.zones.values()].flatMap((z) => [...z.creams.values()]).filter((c) => c.status === 'applying');
  if (notReady.length) { console.log(`L${lv.id}: zones not covered`, notReady.map((c) => c.cream)); fails++; }
  tick(e, 6);
  // treat
  for (const p of e.pimples) {
    e.setItem({ kind: 'tool', id: p.def.tool });
    if (p.def.action === 'tap') { for (let i = 0; i < p.maxHp; i++) { e.pointerDown(p.spec.x, p.spec.y); e.pointerUp(); } }
    else if (p.def.action === 'squeeze') {
      // a tool tap on it only explains the gesture, it is never a mistake once ready
      const m = e.mistakes; e.setItem({ kind: 'tool', id: 'extractor' }); e.pointerDown(p.spec.x, p.spec.y); e.pointerUp();
      if (e.mistakes !== m) { console.log(`L${lv.id}: tapping a ready squeeze spot counted a mistake`); fails++; }
      if (!e.squeezable().includes(p)) { console.log(`L${lv.id}: squeeze spot not offered`); fails++; }
      for (let i = 0; i < p.maxHp; i++) { if (i < p.maxHp - 1 && p.state !== 'active') { console.log(`L${lv.id}: squeeze popped early`); fails++; } e.squeeze(p); }
    }
    else if (p.def.action === 'hold') { e.pointerDown(p.spec.x, p.spec.y); tick(e, 1.2); e.pointerUp(); }
    else { e.pointerDown(p.spec.x, p.spec.y); for (let k = 0; k < 60 && p.state === 'active'; k++) e.pointerMove(p.spec.x + (k % 2 ? 20 : -20), p.spec.y + (k % 3) * 3); e.pointerUp(); }
    tick(e, 0.1);
    if (p.state === 'active') { console.log(`L${lv.id}: pimple ${p.spec.type} at ${p.spec.x},${p.spec.y} not treated`); fails++; }
  }
  tick(e, 1);
  if (e.phase !== 'wipe') { console.log(`L${lv.id}: expected wipe phase, got ${e.phase}`); fails++; }
  e.setItem({ kind: 'tool', id: 'towel' });
  for (let pass = 0; pass < 6 && e.phase === 'wipe'; pass++) for (const z of e.zones.values()) sweepZone(e, z.id);
  tick(e, 0.5);
  const r = e.result();
  console.log(`L${lv.id}: phase=${e.phase} stars=${r.stars} score=${r.score} coins=${r.coins} mistakes=${r.mistakes} (wrong-first=${m0}) actions=${r.actions}/${e.total} time=${r.time}s`);
  if (e.phase !== 'done' || m0 !== 1 || r.actions !== e.total) fails++;
}
console.log(fails ? `FAILED ${fails}` : 'ALL LEVELS COMPLETABLE');
