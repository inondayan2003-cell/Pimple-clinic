// Treatment engine: pure game logic, no drawing. The TreatmentRoom screen feeds it
// pointer input in face coordinates and renders whatever state it exposes.
import { CREAMS, type CreamId } from '../data/creams';
import { TOOLS, type ToolId } from '../data/tools';
import { PIMPLE_TYPES, type PimpleTypeDef } from '../data/pimpleTypes';
import { ZONES, inZone, inEllipse, zoneSamples, type ZoneId, type ZoneDef } from '../data/zones';
import type { LevelDef, PimpleSpec } from '../data/levels';
import { PATIENTS } from '../data/patients';
import type { StringKey } from '../localization';

export type Item = { kind: 'cream'; id: CreamId } | { kind: 'tool'; id: ToolId };
export type Phase = 'intro' | 'treat' | 'wipe' | 'done';

export interface Pimple {
  uid: number;
  spec: PimpleSpec;
  def: PimpleTypeDef;
  hp: number;
  maxHp: number;
  state: 'active' | 'popping' | 'gone';
  progress: number; // hold / rub progress 0..1
  hitT: number; // time since last squish hit (for wobble)
  popT: number;
}
export interface ZoneCream { cream: CreamId; covered: Set<number>; status: 'applying' | 'waiting' | 'ready'; timer: number }
export interface Blob { x: number; y: number; r: number; cream: CreamId }
export interface ZoneState { id: ZoneId; def: ZoneDef; samples: { x: number; y: number }[]; creams: Map<CreamId, ZoneCream>; blobs: Blob[]; residue: number }
export interface Effect { id: number; kind: 'burst' | 'float' | 'ring' | 'sparkle' | 'bubbles' | 'puff'; x: number; y: number; t: number; life: number; color?: string; text?: string; n?: number }
export interface Mark { x: number; y: number; r: number }

export type SoundName = 'squish' | 'pop' | 'pluck' | 'suck' | 'slurp' | 'scrub' | 'dab' | 'wipe' | 'sparkle' | 'ready' | 'error';
export type Hint = { key: StringKey; params?: Record<string, StringKey>; bad?: boolean };
export type GameEvent =
  | { type: 'hint'; hint: Hint }
  | { type: 'mistake' }
  | { type: 'say'; key: StringKey; happy: boolean }
  | { type: 'sound'; name: SoundName }
  | { type: 'phase'; phase: Phase }
  /** a zone finished something: its cream is spread, or its last pimple is gone */
  | { type: 'zone'; zone: ZoneId; what: 'cream' | 'clear' };

export interface Result {
  levelId: number; stars: number; score: number; time: number; mistakes: number; actions: number; coins: number;
}

let uidSeq = 1;
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

export class Treatment {
  level: LevelDef;
  phase: Phase = 'intro';
  pimples: Pimple[];
  zones: Map<ZoneId, ZoneState> = new Map();
  effects: Effect[] = [];
  marks: Mark[] = [];
  time = 0;
  score = 0;
  mistakes = 0;
  actions = 0;
  expression: 'neutral' | 'happy' | 'worried' | 'ouch' | 'joy' = 'worried';
  exprT = 0;
  cursor: { x: number; y: number; visible: boolean; pressed: boolean } = { x: 0, y: 0, visible: false, pressed: false };
  wipeProgress = 0;
  finishedT = -1;
  dirty = true;
  private listeners: ((e: GameEvent) => void)[] = [];
  private down = false;
  private item: Item | null = null;
  private strokeHinted = false;
  private holdTarget: Pimple | null = null;
  private last: { x: number; y: number } | null = null;
  private soundT = 0;
  private sayT = 0;
  private residueTotal = 0;

  constructor(level: LevelDef) {
    this.level = level;
    this.pimples = level.pimples.map((spec) => {
      const def = PIMPLE_TYPES[spec.type];
      const hp = def.action === 'tap' ? spec.hp ?? 1 : def.action === 'squeeze' ? spec.hp ?? 3 : 1;
      return { uid: uidSeq++, spec, def, hp, maxHp: hp, state: 'active', progress: 0, hitT: 9, popT: 0 };
    });
    for (const p of this.pimples) {
      if (!this.zones.has(p.spec.zone)) {
        const def = PATIENTS[level.patient]?.zones[p.spec.zone] ?? ZONES[p.spec.zone];
        this.zones.set(p.spec.zone, { id: def.id, def, samples: zoneSamples(def), creams: new Map(), blobs: [], residue: 1 });
      }
    }
  }

  on(fn: (e: GameEvent) => void) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter((f) => f !== fn); }; }
  private emit(e: GameEvent) { for (const l of this.listeners) l(e); }
  private hint(key: StringKey, params?: Record<string, StringKey>, bad = false) { this.emit({ type: 'hint', hint: { key, params, bad } }); }
  private mistake() { this.mistakes++; this.emit({ type: 'mistake' }); this.emit({ type: 'sound', name: 'error' }); this.react('ouch'); }
  private react(e: Treatment['expression'], hold = 1.2) { this.expression = e; this.exprT = hold; this.dirty = true; }
  private say(key: StringKey, happy: boolean, force = false) {
    if (!force && this.sayT > 0) return;
    this.sayT = 3.2;
    this.emit({ type: 'say', key, happy });
  }
  private fx(e: Omit<Effect, 'id' | 't'>) { this.effects.push({ ...e, id: uidSeq++, t: 0 }); }

  start() {
    if (this.phase !== 'intro') return;
    this.phase = 'treat';
    this.react('neutral', 0);
    this.emit({ type: 'phase', phase: 'treat' });
  }

  get total() { return this.pimples.length; }
  get treated() { return this.pimples.filter((p) => p.state !== 'active').length; }
  get progress() { return Math.min(1, (this.treated / this.total) * 0.85 + this.wipeProgress * 0.15); }

  zoneOf(x: number, y: number, pad = 6): ZoneState | null {
    let best: ZoneState | null = null; let bd = Infinity;
    for (const z of this.zones.values()) {
      if (!inZone(z.def, x, y, pad)) continue;
      const d = Math.min(...z.def.ellipses.map((e) => dist(x, y, e.cx, e.cy) / Math.max(e.rx, e.ry)));
      if (d < bd) { bd = d; best = z; }
    }
    return best;
  }
  /** zones that still need this cream for an active pimple */
  needsCream(z: ZoneState, cream: CreamId) {
    return this.pimples.some((p) => p.state === 'active' && p.spec.zone === z.id && p.def.cream === cream);
  }
  readyFor(p: Pimple): 'none' | 'applying' | 'waiting' | 'ready' {
    const zc = this.zones.get(p.spec.zone)?.creams.get(p.def.cream);
    return zc ? zc.status : 'none';
  }
  /** the pimple under the point; when a tool is given, pimples that need that tool win */
  pimpleAt(x: number, y: number, tool?: ToolId): Pimple | null {
    let best: Pimple | null = null; let bd = Infinity;
    for (const p of this.pimples) {
      if (p.state !== 'active') continue;
      let d: number;
      if (p.def.action === 'rub' || p.spec.type === 'redness') {
        const rx = (p.spec.rx ?? 30) + 8, ry = (p.spec.ry ?? 16) + 8;
        if (!inEllipse({ cx: p.spec.x, cy: p.spec.y, rx, ry }, x, y)) continue;
        d = dist(x, y, p.spec.x, p.spec.y) + 30; // prefer small pimples sitting on top of patches
      } else {
        d = dist(x, y, p.spec.x, p.spec.y);
        if (d > p.def.hit * (p.spec.s ?? 1)) continue;
      }
      if (tool && p.def.tool === tool) d -= 1000;
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  setItem(item: Item | null) { this.item = item; this.dirty = true; }
  hover(x: number, y: number, visible: boolean) { this.cursor.x = x; this.cursor.y = y; this.cursor.visible = visible; this.dirty = true; }

  pointerDown(x: number, y: number) {
    this.down = true; this.strokeHinted = false; this.last = { x, y };
    this.cursor = { x, y, visible: true, pressed: true };
    this.dirty = true;
    if (!this.item || this.phase === 'intro' || this.phase === 'done') return;
    if (this.item.kind === 'cream') { this.paint(x, y, true); return; }
    this.toolDown(this.item.id, x, y);
  }

  pointerMove(x: number, y: number) {
    this.cursor.x = x; this.cursor.y = y; this.cursor.visible = true; this.dirty = true;
    if (!this.down || !this.item || this.phase === 'intro' || this.phase === 'done') { this.last = { x, y }; return; }
    const moved = this.last ? dist(x, y, this.last.x, this.last.y) : 0;
    if (this.item.kind === 'cream') this.paint(x, y, false);
    else if (this.item.id === 'towel') this.wipe(x, y, moved);
    else if (this.holdTarget) {
      if (dist(x, y, this.holdTarget.spec.x, this.holdTarget.spec.y) > this.holdTarget.def.hit * 1.8) this.holdTarget = null;
    } else this.rub(x, y, moved);
    this.last = { x, y };
  }

  pointerUp() {
    this.down = false; this.holdTarget = null; this.last = null;
    this.cursor.pressed = false; this.dirty = true;
  }
  pointerLeave() { this.cursor.visible = false; this.dirty = true; }

  private paint(x: number, y: number, first: boolean) {
    if (!this.item || this.item.kind !== 'cream') return;
    const cream = this.item.id;
    if (this.phase === 'wipe') { if (first) this.hint('tip.wipe'); return; }
    const z = this.zoneOf(x, y);
    if (!z) return;
    const zc = z.creams.get(cream);
    if (zc && zc.status !== 'applying') {
      if (!this.strokeHinted) { this.strokeHinted = true; this.hint('tip.creamDoneHere'); }
      return;
    }
    if (!this.needsCream(z, cream)) {
      if (!this.strokeHinted) {
        this.strokeHinted = true;
        this.hint('tip.creamNotHere', { cream: CREAMS[cream].nameKey }, true);
        this.mistake();
      }
      return;
    }
    const c = zc ?? { cream, covered: new Set<number>(), status: 'applying' as const, timer: 0 };
    if (!zc) z.creams.set(cream, c);
    const lastBlob = z.blobs[z.blobs.length - 1];
    if (!lastBlob || dist(lastBlob.x, lastBlob.y, x, y) > 7 || first) {
      if (z.blobs.length < 140) z.blobs.push({ x, y, r: 15 + Math.random() * 7, cream });
    }
    z.samples.forEach((s, i) => { if (dist(s.x, s.y, x, y) < 24) c.covered.add(i); });
    if (this.soundT <= 0) { this.emit({ type: 'sound', name: 'squish' }); this.soundT = 0.16; }
    if (c.covered.size / z.samples.length >= 0.78) {
      c.status = 'waiting';
      c.timer = CREAMS[cream].duration;
      this.emit({ type: 'zone', zone: z.id, what: 'cream' });
      this.emit({ type: 'sound', name: 'sparkle' });
      const e = z.def.ellipses[0];
      this.fx({ kind: 'sparkle', x: e.cx, y: e.cy, life: 0.9, color: CREAMS[cream].shine });
      this.react('happy', 1.2);
      if (Math.random() < 0.5) this.say(Math.random() < 0.5 ? 'say.cream.1' : 'say.cream.2', true);
    }
  }

  private toolDown(tool: ToolId, x: number, y: number) {
    if (tool === 'towel') {
      if (this.phase === 'treat') this.hint('tip.towelLater');
      return;
    }
    if (this.phase === 'wipe') { this.hint('tip.wipe'); return; }
    const p = this.pimpleAt(x, y, tool);
    if (!p) return;
    if (p.def.action === 'squeeze') {
      // no tool works here: it is pushed out with two fingers on the rails
      const r = this.readyFor(p);
      if (r === 'ready') this.hint('tip.squeeze');
      else if (r === 'waiting') this.hint('tip.stillWaiting');
      else { this.hint('tip.needCream', { cream: CREAMS[p.def.cream].nameKey, zone: (`zone.${p.spec.zone}`) as StringKey }, true); this.mistake(); }
      return;
    }
    if (p.def.tool !== tool) {
      this.hint('tip.wrongTool', { pimple: p.def.nameKey, tool: TOOLS[p.def.tool].nameKey }, true);
      this.mistake();
      this.say((['say.ouch.1', 'say.ouch.2', 'say.ouch.3'] as StringKey[])[Math.floor(Math.random() * 3)], false, true);
      return;
    }
    const r = this.readyFor(p);
    if (r === 'none' || r === 'applying') {
      this.hint('tip.needCream', { cream: CREAMS[p.def.cream].nameKey, zone: (`zone.${p.spec.zone}`) as StringKey }, true);
      this.mistake();
      return;
    }
    if (r === 'waiting') { this.hint('tip.stillWaiting'); return; }
    if (p.def.action === 'tap') {
      p.hp--; p.hitT = 0;
      if (p.hp > 0) {
        this.emit({ type: 'sound', name: 'squish' });
        this.fx({ kind: 'puff', x: p.spec.x, y: p.spec.y, life: 0.4, color: '#fff' });
        this.react('worried', 0.6);
      } else this.pop(p);
    } else if (p.def.action === 'hold') {
      this.holdTarget = p;
      this.emit({ type: 'sound', name: 'suck' });
    } // rub types are scrubbed in pointerMove
  }

  /** squeeze spots whose cream has worked: the screen shows finger rails around them */
  squeezable(): Pimple[] {
    if (this.phase !== 'treat') return [];
    return this.pimples.filter((p) => p.state === 'active' && p.def.action === 'squeeze' && this.readyFor(p) === 'ready');
  }

  /** one two-finger push on a squeeze spot; the last push lifts it out */
  squeeze(p: Pimple) {
    if (this.phase !== 'treat' || p.state !== 'active' || p.def.action !== 'squeeze' || this.readyFor(p) !== 'ready') return;
    p.hp--; p.hitT = 0; p.progress = 1 - p.hp / p.maxHp; this.dirty = true;
    if (p.hp > 0) {
      this.emit({ type: 'sound', name: 'squish' });
      this.fx({ kind: 'puff', x: p.spec.x, y: p.spec.y, life: 0.4, color: '#fff' });
      this.react('worried', 0.6);
      if (navigator.vibrate) try { navigator.vibrate(10); } catch { /* */ }
    } else this.pop(p);
  }

  private rub(x: number, y: number, moved: number) {
    if (this.phase !== 'treat' || !this.item || this.item.kind !== 'tool') return;
    const p = this.pimpleAt(x, y, this.item.id);
    if (!p || p.def.action !== 'rub') return;
    if (p.def.tool !== this.item.id) return;
    const r = this.readyFor(p);
    if (r !== 'ready') {
      if (!this.strokeHinted) {
        this.strokeHinted = true;
        if (r === 'waiting') this.hint('tip.stillWaiting');
        else { this.hint('tip.needCream', { cream: CREAMS[p.def.cream].nameKey, zone: (`zone.${p.spec.zone}`) as StringKey }, true); this.mistake(); }
      }
      return;
    }
    const need = ((p.spec.rx ?? 30) + (p.spec.ry ?? 16)) * 5;
    p.progress = Math.min(1, p.progress + moved / need);
    if (this.soundT <= 0) {
      this.emit({ type: 'sound', name: 'scrub' }); this.soundT = 0.12;
      this.fx({ kind: 'bubbles', x, y, life: 0.7, color: '#ffffff' });
    }
    if (p.progress >= 1) this.pop(p);
  }

  private wipe(x: number, y: number, moved: number) {
    if (this.phase !== 'wipe') return;
    let any = false;
    for (const z of this.zones.values()) {
      if (z.residue <= 0 || !inZone(z.def, x, y, 26)) continue;
      z.residue = Math.max(0, z.residue - moved / 260);
      any = true;
    }
    for (const m of this.marks) if (dist(m.x, m.y, x, y) < 40) m.r = Math.max(0, m.r - moved / 30);
    if (any && this.soundT <= 0) { this.emit({ type: 'sound', name: 'wipe' }); this.soundT = 0.14; this.fx({ kind: 'sparkle', x, y, life: 0.6, color: '#ffffff' }); }
    const left = [...this.zones.values()].reduce((s, z) => s + z.residue, 0);
    this.wipeProgress = this.residueTotal ? 1 - left / this.residueTotal : 1;
    if (left <= 0.001) this.finish();
  }

  private pop(p: Pimple) {
    p.state = 'popping'; p.popT = 0;
    this.score += p.def.points;
    this.actions++;
    const sound = ({ extractor: 'pop', blackhead: 'pluck', vacuum: 'slurp', brush: 'sparkle', cotton: 'dab', fingers: 'pluck' } as Record<string, SoundName>)[p.def.tool] ?? 'pop';
    this.emit({ type: 'sound', name: sound });
    const color = { red: '#ff6b6b', blackhead: '#5b4636', whitehead: '#fff3c4', oil: '#fff8c9', redness: '#ffb3b3', small: '#ff8a8a', clogged: '#a08a78', bump: '#f6c6a8', deep: '#e0485e', squeeze: '#4a3a2e' }[p.spec.type];
    this.fx({ kind: 'burst', x: p.spec.x, y: p.spec.y, life: 0.7, color, n: p.def.action === 'rub' ? 14 : 9 });
    this.fx({ kind: 'float', x: p.spec.x, y: p.spec.y - 18, life: 1.1, text: `+${p.def.points}` });
    if (p.spec.type === 'red' || p.spec.type === 'whitehead' || p.spec.type === 'deep' || p.spec.type === 'squeeze') this.marks.push({ x: p.spec.x, y: p.spec.y, r: 7 * (p.spec.s ?? 1) });
    this.react('joy', 1);
    if (Math.random() < 0.45) this.say((['say.good.1', 'say.good.2', 'say.good.3', 'say.good.4'] as StringKey[])[Math.floor(Math.random() * 4)], true);
    if (navigator.vibrate) try { navigator.vibrate(18); } catch { /* */ }
    this.holdTarget = null;
    if (!this.pimples.some((q) => q.state === 'active' && q.spec.zone === p.spec.zone)) this.emit({ type: 'zone', zone: p.spec.zone, what: 'clear' });
    if (this.pimples.every((q) => q.state !== 'active')) {
      this.phase = 'wipe';
      for (const z of this.zones.values()) z.residue = z.blobs.length ? 1 : 0;
      this.residueTotal = [...this.zones.values()].reduce((s, z) => s + z.residue, 0);
      if (this.residueTotal === 0) { this.finish(); return; }
      this.emit({ type: 'phase', phase: 'wipe' });
      this.hint('tip.wipe');
    }
  }

  private finish() {
    if (this.phase === 'done') return;
    this.phase = 'done';
    this.wipeProgress = 1;
    for (const z of this.zones.values()) { z.residue = 0; z.blobs = []; }
    this.marks = [];
    this.finishedT = 0;
    this.react('joy', 99);
    this.say(this.doneKey, true, true);
    this.emit({ type: 'phase', phase: 'done' });
  }
  doneKey: StringKey = 'say.done.noam';

  result(): Result {
    const t = Math.round(this.time);
    const par = this.level.par;
    let stars = 1;
    if (this.mistakes <= 1 && t <= par) stars = 3;
    else if (this.mistakes <= 4 && t <= par * 1.8) stars = 2;
    const timeBonus = Math.max(0, Math.round((par - t) * 5));
    const score = Math.max(0, this.score + timeBonus - this.mistakes * 15);
    const mult = this.level.special === 'vip' ? [0, 0.8, 1, 1.2][stars] : [0, 0.6, 0.8, 1][stars];
    const coins = Math.round((this.level.reward * mult) / 10) * 10;
    return { levelId: this.level.id, stars, score, time: t, mistakes: this.mistakes, actions: this.actions, coins };
  }

  /** advance timers; returns true when something visible changed */
  update(dt: number): boolean {
    let changed = this.dirty;
    this.dirty = false;
    if (this.soundT > 0) this.soundT -= dt;
    if (this.sayT > 0) this.sayT -= dt;
    if (this.phase === 'treat' || this.phase === 'wipe') {
      const before = Math.floor(this.time);
      this.time += dt;
      if (Math.floor(this.time) !== before) changed = true;
    }
    if (this.exprT > 0) { this.exprT -= dt; if (this.exprT <= 0 && this.phase !== 'done') { this.expression = 'neutral'; changed = true; } }
    for (const z of this.zones.values()) {
      for (const c of z.creams.values()) {
        if (c.status !== 'waiting') continue;
        c.timer -= dt; changed = true;
        if (c.timer <= 0) {
          c.status = 'ready';
          this.emit({ type: 'sound', name: 'ready' });
          const e = z.def.ellipses[0];
          this.fx({ kind: 'ring', x: e.cx, y: e.cy, life: 0.9, color: '#5be38a' });
          const waiting = this.pimples.filter((p) => p.state === 'active' && p.spec.zone === z.id && p.def.cream === c.cream);
          this.hint(waiting.length && waiting.every((p) => p.def.action === 'squeeze') ? 'tip.squeeze' : 'tip.ready');
        }
      }
    }
    if (this.holdTarget) {
      const p = this.holdTarget;
      p.progress = Math.min(1, p.progress + dt / 0.85);
      changed = true;
      if (this.soundT <= 0) { this.emit({ type: 'sound', name: 'scrub' }); this.soundT = 0.18; }
      if (p.progress >= 1) this.pop(p);
    }
    for (const p of this.pimples) {
      if (p.hitT < 1) { p.hitT += dt; changed = true; }
      if (p.state === 'popping') { p.popT += dt; changed = true; if (p.popT > 0.45) p.state = 'gone'; }
    }
    if (this.effects.length) {
      for (const e of this.effects) e.t += dt;
      this.effects = this.effects.filter((e) => e.t < e.life);
      changed = true;
    }
    if (this.finishedT >= 0) this.finishedT += dt;
    return changed;
  }
}
