import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type React from 'react';
import { useGame } from '../context';
import { Btn, ClinicBackground, CoinBadge, Modal, Portrait } from '../components/common';
import { CreamIcon, ToolIcon } from '../components/ItemIcon';
import { PimpleView } from '../characters/PimpleView';
import { PATIENTS } from '../data/patients';
import { LEVELS } from '../data/levels';
import { CREAMS } from '../data/creams';
import { TOOLS } from '../data/tools';
import { PIMPLE_TYPES, type PimpleType } from '../data/pimpleTypes';
import { Treatment, type Item, type Hint, type Effect } from '../game/engine';
import { sfx } from '../game/audio';
import { Camera } from '../game/camera';
import type { ZoneId } from '../data/zones';
import type { StringKey } from '../localization';

const sameItem = (a: Item | null, b: Item | null) => !!a && !!b && a.kind === b.kind && a.id === b.id;

/** a two-finger squeeze in progress: finger positions in screen pixels */
interface Squeeze { uid: number; pts: Map<number, { x: number; y: number }>; d0: number; armed: boolean; mouse: boolean; push: number; did: boolean }
// rail geometry in rail units (1 = one view unit when the face is big enough)
const RAIL_IN = 24, RAIL_END = 104, RAIL_PAD = 86;
/** finger pads sit at least this many screen pixels from the spot */
const RAIL_MIN_PX = 58;
/** a push counts when the gap between the fingers shrinks to this share; it re-arms once they open again */
const PUSH_AT = 0.62, REARM_AT = 0.86;

export function TreatmentRoom({ levelId }: { levelId: number }) {
  const { t, go, save, update, lang } = useGame();
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const patient = PATIENTS[level.patient];
  const engine = useMemo(() => { const e = new Treatment(level); e.doneKey = patient.doneKey; return e; }, [level, patient]);
  const [, force] = useReducer((x: number) => x + 1, 0);
  const [item, setItem] = useState<Item | null>(null);
  const [tip, setTip] = useState<{ hint: Hint; until: number } | null>(null);
  const [speech, setSpeech] = useState<{ text: string; happy: boolean; id: number } | null>(null);
  const [shake, setShake] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ghost, setGhost] = useState<{ x: number; y: number; item: Item; overFace: boolean } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cam = useMemo(() => new Camera(), [engine]);
  const focus = useRef<ZoneId | null>(null);
  const zoomOutTimer = useRef(0);
  const zoomOut = () => { window.clearTimeout(zoomOutTimer.current); focus.current = null; cam.reset(); force(); };
  const pausedRef = useRef(false);
  const touchRef = useRef(false);
  pausedRef.current = paused;
  const saveRef = useRef(save);
  saveRef.current = save;

  // engine events -> sound, speech, hints, end of level
  useEffect(() => {
    const off = engine.on((ev) => {
      if (ev.type === 'sound') (sfx as unknown as Record<string, () => void>)[ev.name]?.();
      else if (ev.type === 'hint') setTip({ hint: ev.hint, until: performance.now() + 2800 });
      else if (ev.type === 'mistake') setShake((s) => s + 1);
      else if (ev.type === 'zone') {
        if (focus.current === ev.zone) {
          window.clearTimeout(zoomOutTimer.current);
          zoomOutTimer.current = window.setTimeout(() => { if (focus.current === ev.zone && !engine.cursor.pressed) { focus.current = null; cam.reset(); } }, ev.what === 'clear' ? 650 : 900);
        }
      } else if (ev.type === 'phase' && ev.phase === 'wipe') { focus.current = null; cam.reset(); }
      else if (ev.type === 'say') {
        setSpeech({ text: ev.key, happy: ev.happy, id: Math.random() });
        sfx.voice(patient.voice, ev.happy);
      } else if (ev.type === 'phase' && ev.phase === 'done') {
        focus.current = null; cam.reset();
        sfx.win();
        window.setTimeout(() => {
          const r = engine.result();
          const s = saveRef.current;
          const nextId = level.id + 1;
          const newly = nextId <= LEVELS.length && nextId > s.unlocked ? nextId : null;
          update((cur) => ({
            ...cur,
            coins: cur.coins + r.coins,
            stars: { ...cur.stars, [level.id]: Math.max(cur.stars[level.id] ?? 0, r.stars) },
            best: { ...cur.best, [level.id]: Math.max(cur.best[level.id] ?? 0, r.score) },
            unlocked: Math.max(cur.unlocked, Math.min(nextId, LEVELS.length)),
            lastLevel: Math.min(nextId, LEVELS.length),
            stats: { treated: cur.stats.treated + 1, perfect: cur.stats.perfect + (r.stars === 3 ? 1 : 0) },
          }));
          go({ name: 'results', result: r, unlocked: newly });
        }, 2300);
      }
    });
    return () => { off(); window.clearTimeout(zoomOutTimer.current); };
  }, [engine, cam, go, level.id, patient.voice, update]);

  useEffect(() => { if (!speech) return; const id = window.setTimeout(() => setSpeech(null), 2600); return () => clearTimeout(id); }, [speech]);
  useEffect(() => { engine.setItem(item); }, [engine, item]);
  useEffect(() => { const id = window.setTimeout(() => setSpeech({ text: patient.introKey, happy: false, id: 0 }), 500); return () => clearTimeout(id); }, [patient]);

  // game loop
  useEffect(() => {
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!pausedRef.current) { const a = engine.update(dt); const b = cam.step(dt); if (a || b) force(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, cam]);
  useEffect(() => { if (!tip) return; const id = window.setTimeout(() => setTip(null), tip.until - performance.now()); return () => clearTimeout(id); }, [tip]);

  const toView = (cx: number, cy: number) => {
    const svg = svgRef.current; if (!svg) return null;
    const m = svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const toFace = (cx: number, cy: number) => { const v = toView(cx, cy); return v ? cam.toFace(v.x, v.y) : null; };
  /** zoom on the zone that was touched (keeps the touched point under the finger); false = the touch only zoomed out */
  const focusAt = (cx: number, cy: number) => {
    if (engine.phase !== 'treat') return true;
    const v = toView(cx, cy); if (!v) return true;
    const f = cam.toFace(v.x, v.y);
    const z = engine.zoneOf(f.x, f.y, 14);
    if (!z) {
      if (cam.zoomed) { zoomOut(); return false; }
      return true;
    }
    window.clearTimeout(zoomOutTimer.current);
    if (focus.current !== z.id || !cam.zoomed) {
      const e = z.def.ellipses[0];
      const S = Math.min(2.4, Math.max(1.55, Math.min(400 / (2 * e.rx + 120), 520 / (2 * e.ry + 150))));
      focus.current = z.id;
      cam.zoomAt(f.x, f.y, v.x, v.y, S);
    }
    return true;
  };
  const overFace = (cx: number, cy: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    return !!r && cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  };

  // --- squeeze spots: two fingers on the rails beside the spot, pushed together ---
  // The push is measured in screen pixels (the gap between the fingers), so a camera zoom
  // that runs while the fingers rest never counts as a push. With a mouse, one rail is
  // dragged inwards and mirrored.
  const sq = useRef<Squeeze | null>(null);
  /** view units per rail unit: rails keep a size two real fingers fit on, even when the face is small */
  const railScale = () => {
    const w = svgRef.current?.getBoundingClientRect().width || 400;
    return Math.max(1, (RAIL_MIN_PX * 400) / w / RAIL_PAD);
  };
  const railHit = (cx: number, cy: number) => {
    const v = toView(cx, cy); if (!v) return null;
    const g = railScale();
    for (const p of engine.squeezable()) {
      const c = cam.toView(p.spec.x, p.spec.y);
      const a = ((p.spec.angle ?? 0) * Math.PI) / 180;
      const dx = v.x - c.x, dy = v.y - c.y;
      const lx = (dx * Math.cos(a) + dy * Math.sin(a)) / g, ly = (-dx * Math.sin(a) + dy * Math.cos(a)) / g;
      if (Math.abs(ly) <= 30 && Math.abs(lx) >= 14 && Math.abs(lx) <= RAIL_END + 18) return p;
    }
    return null;
  };
  const clientOf = (fx: number, fy: number) => {
    const m = svgRef.current?.getScreenCTM(); if (!m) return null;
    const v = cam.toView(fx, fy);
    const q = new DOMPoint(v.x, v.y).matrixTransform(m);
    return { x: q.x, y: q.y };
  };
  const squeezeGap = (s: Squeeze) => {
    const pts = [...s.pts.values()];
    if (s.mouse) {
      const p = engine.pimples.find((q) => q.uid === s.uid); const c = p && clientOf(p.spec.x, p.spec.y);
      return c && pts[0] ? 2 * Math.hypot(pts[0].x - c.x, pts[0].y - c.y) : 0;
    }
    return pts.length >= 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
  };
  const squeezeMove = (s: Squeeze) => {
    const p = engine.pimples.find((q) => q.uid === s.uid);
    if (!p || p.state !== 'active') { s.push = 0; return; }
    const d = squeezeGap(s);
    if (!s.d0 || !d) { s.push = 0; return; }
    const ratio = d / s.d0;
    s.push = Math.min(1, Math.max(0, (1 - ratio) / (1 - PUSH_AT)));
    if (s.armed && ratio <= PUSH_AT) { s.armed = false; s.did = true; engine.squeeze(p); }
    else if (!s.armed && ratio >= REARM_AT) s.armed = true;
  };
  /** true when the pointer was taken by a squeeze */
  const squeezeDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const s = sq.current;
    if (s) {
      if (s.mouse || s.pts.size >= 2) return true; // a third finger is ignored
      // the second finger joins wherever it lands
      s.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer already left */ }
      const d = squeezeGap(s);
      if (d >= 30) { s.d0 = d; s.armed = true; }
      force();
      return true;
    }
    if (engine.phase !== 'treat' || engine.cursor.pressed) return false;
    const p = railHit(e.clientX, e.clientY);
    if (!p) return false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer already left */ }
    const mouse = e.pointerType === 'mouse';
    const ns: Squeeze = { uid: p.uid, pts: new Map([[e.pointerId, { x: e.clientX, y: e.clientY }]]), d0: 0, armed: false, mouse, push: 0, did: false };
    if (mouse) { ns.d0 = squeezeGap(ns); ns.armed = ns.d0 > 0; }
    sq.current = ns;
    force();
    return true;
  };

  // --- pointer input on the face ---
  const onFaceDown = (e: React.PointerEvent<SVGSVGElement>) => {
    touchRef.current = e.pointerType !== 'mouse';
    if (engine.phase === 'intro' || paused) return;
    if (squeezeDown(e)) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (!focusAt(e.clientX, e.clientY)) return;
    const p = toFace(e.clientX, e.clientY); if (!p) return;
    if (!item) { setTip({ hint: { key: 'tip.selectCream' }, until: performance.now() + 2200 }); return; }
    engine.pointerDown(p.x, p.y);
  };
  const onFaceMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const s = sq.current;
    if (s) {
      const pt = s.pts.get(e.pointerId);
      if (pt) { pt.x = e.clientX; pt.y = e.clientY; squeezeMove(s); force(); }
      return;
    }
    const p = toFace(e.clientX, e.clientY); if (!p) return;
    if (e.buttons === 0 && e.pointerType !== 'mouse') return;
    engine.pointerMove(p.x, p.y);
  };
  const onFaceUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const s = sq.current;
    if (s) {
      if (!s.pts.delete(e.pointerId)) return;
      if (s.pts.size === 0) {
        if (!s.did && !s.mouse) setTip({ hint: { key: 'tip.squeezeTwo', bad: true }, until: performance.now() + 2800 });
        sq.current = null;
      } else { s.d0 = 0; s.armed = false; s.push = 0; } // one finger left: the next one starts a new push
      force();
      return;
    }
    engine.pointerUp();
  };
  const onFaceLeave = (e: React.PointerEvent) => { if (e.pointerType === 'mouse') engine.pointerLeave(); };

  // --- tray: tap to select, or drag an item straight onto the face ---
  const drag = useRef<{ item: Item; x: number; y: number; id: number; on: boolean; inFace: boolean } | null>(null);
  const trayRef = useRef<HTMLElement>(null);
  const onItemDown = (it: Item, e: React.PointerEvent<HTMLButtonElement>) => {
    drag.current = { item: it, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, inFace: false };
  };
  const pick = (it: Item) => { if (!sameItem(item, it)) { setItem(it); sfx.select(); } };
  const onItemMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    touchRef.current = e.pointerType !== 'mouse';
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
      if (Math.hypot(dx, dy) < 10) return;
      // a swipe along the tray scrolls it; only a swipe towards the face picks the item up
      const row = trayRef.current ? getComputedStyle(trayRef.current).flexDirection === 'row' : false;
      if (row ? dx > dy : dy > dx) { drag.current = null; return; }
      d.on = true;
      pick(d.item);
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* */ }
    }
    const inside = overFace(e.clientX, e.clientY) && engine.phase !== 'intro';
    const p = toFace(e.clientX, e.clientY);
    if (inside && p) {
      if (!d.inFace) { engine.setItem(d.item); focusAt(e.clientX, e.clientY); const q = toFace(e.clientX, e.clientY) ?? p; engine.pointerDown(q.x, q.y); d.inFace = true; }
      else engine.pointerMove(p.x, p.y);
    } else if (d.inFace) { engine.pointerUp(); engine.pointerLeave(); d.inFace = false; }
    setGhost({ x: e.clientX, y: e.clientY, item: d.item, overFace: inside });
  };
  const endDrag = (e?: React.PointerEvent) => {
    const d = drag.current; drag.current = null; setGhost(null);
    if (d && !d.on && e?.type === 'pointerup') pick(d.item); // a plain tap selects
    if (d?.inFace) { engine.pointerUp(); engine.pointerLeave(); }
  };

  const start = () => { engine.start(); sfx.select(); force(); };
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // --- derived UI state ---
  const zones = [...engine.zones.values()];
  const anyWaiting = zones.some((z) => [...z.creams.values()].some((c) => c.status === 'waiting'));
  const anyReady = engine.pimples.some((p) => p.state === 'active' && engine.readyFor(p) === 'ready');
  const anyApplying = zones.some((z) => [...z.creams.values()].some((c) => c.status === 'applying'));
  const step = engine.phase === 'wipe' || engine.phase === 'done' ? 4 : anyReady ? 3 : anyWaiting ? 2 : 1;
  let autoTip: StringKey = 'tip.selectCream';
  if (engine.phase === 'wipe') autoTip = 'tip.wipe';
  else if (engine.phase === 'done') autoTip = 'tip.done';
  else if (anyReady) {
    const readyTypes = engine.pimples.filter((p) => p.state === 'active' && engine.readyFor(p) === 'ready').map((p) => p.def);
    const toolFits = item?.kind === 'tool' && readyTypes.some((d) => d.tool === item.id);
    if (item?.kind === 'tool' && item.id === 'vacuum' && readyTypes.some((d) => d.action === 'hold')) autoTip = 'tip.hold';
    else if (item?.kind === 'tool' && item.id === 'brush' && readyTypes.some((d) => d.action === 'rub')) autoTip = 'tip.rub';
    else if (readyTypes.some((d) => d.action === 'squeeze') && !toolFits) autoTip = 'tip.squeeze';
    else autoTip = 'tip.ready';
  } else if (item?.kind === 'cream' && anyApplying) autoTip = 'tip.rubCream';
  else if (anyWaiting) autoTip = 'tip.waiting';
  const tipText = tip ? t(tip.hint.key, Object.fromEntries(Object.entries(tip.hint.params ?? {}).map(([k, v]) => [k, t(v)]))) : t(autoTip);

  const counts = level.pimples.reduce<Record<string, number>>((m, p) => { m[p.type] = (m[p.type] ?? 0) + 1; return m; }, {});
  const needsCream = (z: (typeof zones)[number]) => item?.kind === 'cream' && engine.needsCream(z, item.id) && (!z.creams.get(item.id) || z.creams.get(item.id)!.status === 'applying');

  const creamOpacity = (z: (typeof zones)[number], cream: string) => {
    const c = z.creams.get(cream as never);
    if (!c) return 0.8;
    if (c.status === 'applying') return 0.8;
    if (c.status === 'waiting') return 0.5 + 0.3 * Math.max(0, c.timer / CREAMS[c.cream].duration);
    return 0.3;
  };
  const overlay = (
    <g>
      <defs>
        {zones.map((z) => (
          <clipPath key={z.id} id={`zc-${level.id}-${z.id}`}>
            {z.def.ellipses.map((e, i) => <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx + 10} ry={e.ry + 10} />)}
          </clipPath>
        ))}
      </defs>
      {engine.marks.map((m, i) => <circle key={'m' + i} cx={m.x} cy={m.y} r={m.r * 1.6} fill="url(#g-mark)" />)}
      {zones.map((z) => z.blobs.length > 0 && (
        <g key={'c' + z.id} clipPath={`url(#zc-${level.id}-${z.id})`} opacity={z.residue}>
          {[...new Set(z.blobs.map((b) => b.cream))].map((cream) => {
            const bl = z.blobs.filter((b) => b.cream === cream);
            const st = z.creams.get(cream)?.status;
            return (
              <g key={cream} className={st === 'waiting' ? 'cream-wait' : st === 'ready' ? 'cream-ready' : ''} opacity={creamOpacity(z, cream)}>
                <g filter="url(#f-goo)">
                  {bl.map((b, i) => <circle key={i} className="blob" cx={b.x} cy={b.y} r={b.r} fill={CREAMS[cream].color} />)}
                </g>
                <g filter="url(#f-goo)" opacity=".55">
                  {bl.map((b, i) => <circle key={i} cx={b.x - b.r * 0.28} cy={b.y - b.r * 0.32} r={b.r * 0.42} fill="#ffffff" />)}
                </g>
              </g>
            );
          })}
        </g>
      ))}
      {engine.pimples.map((p) => p.state !== 'gone' && (
        <PimpleView
          key={p.uid}
          spec={p.spec}
          progress={p.progress}
          popping={p.state === 'popping' ? p.popT : undefined}
          hit={p.hitT}
          hpLeft={p.hp}
          glow={item?.kind === 'tool' && item.id === p.def.tool && engine.readyFor(p) === 'ready'}
        />
      ))}
      {zones.filter(needsCream).map((z) => z.def.ellipses.map((e, i) => (
        <g key={z.id + i} className="zone-hint">
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="#ffffff" fillOpacity="0.14" />
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="8 7" strokeLinecap="round" />
        </g>
      )))}
      {zones.map((z) => [...z.creams.values()].filter((c) => c.status === 'waiting').map((c, k) => {
        const e = z.def.ellipses[0];
        const frac = Math.max(0, c.timer / CREAMS[c.cream].duration);
        const sc = 1 / Math.max(1, cam.s * 0.75);
        return (
          <g key={z.id + c.cream} transform={`translate(${e.cx + k * 30} ${e.cy - e.ry * 0.2}) scale(${sc})`}>
            <g className="timer-badge">
              <circle r="19" fill="#ffffff" opacity="0.94" />
              <circle r="15" fill="none" stroke="#e3e9f7" strokeWidth="5" />
              <circle r="15" fill="none" stroke={CREAMS[c.cream].color} strokeWidth="5" strokeDasharray={`${frac * 94.2} 94.2`} transform="rotate(-90)" strokeLinecap="round" />
              <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b4a7a">{Math.ceil(c.timer)}</text>
            </g>
          </g>
        );
      }))}
      <g pointerEvents="none">{engine.effects.map((e) => <EffectView key={e.id} e={e} />)}</g>
    </g>
  );

  const showCursor = !!item && engine.cursor.visible && (engine.phase === 'treat' || engine.phase === 'wipe') && !(ghost && !ghost.overFace)
    // on a touch screen the item left where the finger lifted would cover the finger rails
    && !(touchRef.current && !engine.cursor.pressed && engine.squeezable().length > 0);
  const cv = cam.toView(engine.cursor.x, engine.cursor.y);
  const holding = engine.pimples.some((p) => p.state === 'active' && p.progress > 0 && p.def.action === 'hold') && engine.cursor.pressed;
  // magnifier above the finger, so a finger never hides the spot it is working on
  const showLoupe = showCursor && touchRef.current && engine.cursor.pressed && (engine.phase === 'treat' || engine.phase === 'wipe');
  let loupe: React.ReactNode = null;
  if (showLoupe) {
    const R = 54, M = 2;
    const lx = Math.min(400 - R - 6, Math.max(R + 6, cv.x));
    const ly = cv.y - 118 > R + 6 ? cv.y - 118 : Math.min(520 - R - 6, cv.y + 118);
    loupe = (
      <g pointerEvents="none" className="loupe">
        <defs><clipPath id={`loupe-${level.id}`}><circle cx={lx} cy={ly} r={R} /></clipPath></defs>
        <circle cx={lx} cy={ly + 3} r={R + 4} fill="#1d2a5a" opacity=".22" />
        <circle cx={lx} cy={ly} r={R} fill="#f3d2bd" />
        <g clipPath={`url(#loupe-${level.id})`}>
          <g transform={`translate(${lx} ${ly}) scale(${M}) translate(${-cv.x} ${-cv.y})`}><use href={`#scene-${level.id}`} /></g>
          <circle cx={lx} cy={ly} r="7" fill="none" stroke="#ffffff" strokeWidth="2" opacity=".9" />
          <path d={`M${lx - 13},${ly} h6 M${lx + 7},${ly} h6 M${lx},${ly - 13} v6 M${lx},${ly + 7} v6`} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity=".9" />
        </g>
        <circle cx={lx} cy={ly} r={R} fill="none" stroke="#ffffff" strokeWidth="4" />
        <circle cx={lx} cy={ly} r={R + 2} fill="none" stroke="#5b8de8" strokeWidth="1.5" opacity=".7" />
      </g>
    );
  }
  // finger rails beside each ready squeeze spot, with arrows running towards it
  const rg = railScale();
  const rails = engine.squeezable().map((p) => {
    const c = cam.toView(p.spec.x, p.spec.y);
    const s = sq.current?.uid === p.uid ? sq.current : null;
    const two = !!s && (s.mouse || s.pts.size >= 2);
    const push = two ? s!.push : 0;
    const len = RAIL_END - RAIL_IN;
    return (
      <g key={'rail' + p.uid} pointerEvents="none" className={`rails ${s ? 'on' : ''}`} transform={`translate(${c.x} ${c.y}) rotate(${p.spec.angle ?? 0}) scale(${rg})`}>
        {[1, -1].map((side) => (
          <g key={side} transform={side < 0 ? 'scale(-1 1)' : undefined}>
            <rect x={RAIL_IN - 15} y={-17} width={len + 30} height={34} rx={17} fill="#1d3f8a" opacity=".22" transform="translate(0 2)" />
            <rect x={RAIL_IN - 15} y={-15} width={len + 30} height={30} rx={15} fill="#e3f1ff" fillOpacity={s ? 0.9 : 0.72} stroke="#ffffff" strokeWidth="2.5" strokeDasharray="7 6" />
            {/* how far this push has gone */}
            {push > 0 && <rect x={RAIL_PAD - push * (RAIL_PAD - RAIL_IN - 6)} y={-9} width={push * (RAIL_PAD - RAIL_IN - 6)} height={18} rx={9} fill="#5cf08f" opacity=".75" />}
            {!two && [0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${RAIL_PAD - 14} 0)`}>
                <path className="rail-chev" style={{ animationDelay: `${-i * 0.42}s` }} d="M7,-8 L-2,0 L7,8" fill="none" stroke="#2a74d4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
            <g transform={`translate(${RAIL_PAD - push * (RAIL_PAD - RAIL_IN - 6)} 0)`}>
              <g className={two ? '' : 'rail-pad'}>
                <circle r="16" fill="#ffffff" stroke={two ? '#5cf08f' : '#3a8ee6'} strokeWidth="3.5" />
                {/* fingerprint: put a finger here */}
                <g fill="none" stroke={two ? '#2fbf6a' : '#2a74d4'} strokeWidth="1.7" strokeLinecap="round">
                  <path d="M-2.5,1 a2.5,3 0 0 1 5,0 v2" />
                  <path d="M-5.5,3 v-2 a5.5,6 0 0 1 11,0 v3" />
                  <path d="M-8.5,4 v-3 a8.5,9 0 0 1 17,0 v1.5" />
                  <path d="M0,0.5 v5.5" />
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
    );
  });

  const top = showCursor && item ? (
    <g pointerEvents="none"><Cursor item={item} x={cv.x} y={cv.y} pressed={engine.cursor.pressed} busy={holding} /></g>
  ) : null;

  const creams = level.creams.map((id) => ({ kind: 'cream' as const, id }));
  const tools = level.tools.map((id) => ({ kind: 'tool' as const, id }));
  const trayBtn = (it: Item) => {
    const name = it.kind === 'cream' ? t(CREAMS[it.id].nameKey) : t(TOOLS[it.id].nameKey);
    const sel = sameItem(item, it);
    const pulse = it.kind === 'tool' && it.id === 'towel' && engine.phase === 'wipe' && !sel;
    return (
      <button
        key={it.kind + it.id}
        className={`tray-item ${sel ? 'sel' : ''} ${pulse ? 'pulse' : ''}`}
        title={it.kind === 'tool' ? t(TOOLS[it.id].descKey) : name}
        aria-pressed={sel}
        onPointerDown={(e) => onItemDown(it, e)}
        onPointerMove={onItemMove}
        onPointerUp={endDrag}
        onPointerCancel={() => endDrag()}
        onClick={(e) => { e.preventDefault(); if (e.detail === 0) pick(it); }}
      >
        <svg viewBox="0 0 64 64" className="tray-icon" aria-hidden="true">{it.kind === 'cream' ? <CreamIcon id={it.id} /> : <ToolIcon id={it.id} />}</svg>
        <span className="tray-name">{name}</span>
      </button>
    );
  };

  const steps: { key: StringKey; icon: React.ReactNode }[] = [
    { key: 'hud.step1', icon: <CreamIcon id={level.creams[0]} /> },
    { key: 'hud.step2', icon: <g><circle cx="32" cy="36" r="20" fill="#fff" stroke="#3a8ee6" strokeWidth="5" /><rect x="27" y="8" width="10" height="7" rx="2" fill="#3a8ee6" /><path d="M32,36 L32,24 M32,36 L41,40" stroke="#1f4fb0" strokeWidth="4" strokeLinecap="round" /></g> },
    { key: 'hud.step3', icon: <ToolIcon id={level.tools[0]} /> },
    { key: 'hud.step4', icon: <ToolIcon id="towel" /> },
  ];

  return (
    <div className="room">
      <ClinicBackground />
      <header className="room-top">
        <Btn variant="white" small onClick={() => setPaused(true)} aria-label={t('hud.paused')} className="pause-btn">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="4" y="3" width="4" height="14" rx="1.5" fill="currentColor" /><rect x="12" y="3" width="4" height="14" rx="1.5" fill="currentColor" /></svg>
        </Btn>
        <div className="room-title">
          <b>{t('common.level', { n: level.id })}</b>
          <span>{t(level.titleKey)}</span>
          {level.special === 'vip' && <em className="vip-tag inline">VIP</em>}
        </div>
        <CoinBadge />
      </header>

      <aside className="room-info">
        <div className="goals">
          <div className="goal"><span className="g-ico red-dot" /><span className="g-lab">{t('hud.target')}</span><b dir="ltr">{engine.treated}/{engine.total}</b></div>
          <div className="goal"><span className="g-ico clock" /><span className="g-lab">{t('hud.time')}</span><b dir="ltr">{mm(engine.time)}</b></div>
          <div className="goal"><span className="g-ico star" /><span className="g-lab">{t('hud.score')}</span><b>{engine.score}</b></div>
        </div>
        <div className={`doc-tip ${tip?.hint.bad ? 'bad' : ''}`} key={tipText}>
          <Portrait patientId="drLily" expression="happy" uid={`doc-${level.id}`} className="doc-face" />
          <p>{tipText}</p>
        </div>
      </aside>

      <main className={`room-stage ${shake % 2 ? 'shake-a' : shake ? 'shake-b' : ''}`}>
        <div className={`face-frame ${engine.phase === 'done' ? 'glow' : ''}`}>
          <svg
            ref={svgRef}
            viewBox="0 0 400 520"
            className={`face-svg ${item ? 'has-item' : ''}`}
            onPointerDown={onFaceDown}
            onPointerMove={onFaceMove}
            onPointerUp={onFaceUp}
            onPointerCancel={onFaceUp}
            onPointerLeave={onFaceLeave}
            role="img"
            aria-label={t(patient.nameKey)}
          >
            <g id={`scene-${level.id}`} transform={cam.transform()}>
              <image href={patient.face} x="0" y="0" width="400" height="520" preserveAspectRatio="xMidYMid slice" />
              {overlay}
            </g>
            {rails}
            {top}
            {loupe}
          </svg>
          {cam.zoomed && engine.phase === 'treat' && (
            <button className="zoom-out" onClick={zoomOut} aria-label={t('hud.zoomOut')}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.6" /><path d="M7,10 h6 M15,15 l5,5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
              <span>{t('hud.zoomOut')}</span>
            </button>
          )}
        </div>
        {speech && (
          <div className={`speech ${speech.happy ? 'happy' : ''}`} key={speech.id}>
            <b>{t(patient.nameKey)}:</b> {t(speech.text)}
          </div>
        )}
        {engine.phase === 'done' && <div className="confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as React.CSSProperties} />)}</div>}
      </main>

      <aside className="room-tray" ref={trayRef}>
        <div className="tray-group">
          <div className="tray-label">{t('hud.creams')}</div>
          <div className="tray-items">{creams.map(trayBtn)}</div>
        </div>
        <div className="tray-group">
          <div className="tray-label">{t('hud.tools')}</div>
          <div className="tray-items">{tools.map(trayBtn)}</div>
        </div>
      </aside>

      <footer className="room-bottom">
        <div className="progress">
          <span>{t('hud.progress')}</span>
          <div className="bar"><i style={{ width: `${engine.progress * 100}%` }} /></div>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.key} className={step === i + 1 ? 'now' : step > i + 1 ? 'done' : ''}>
              <span className="step-n">{i + 1}</span>
              <svg viewBox="0 0 64 64" aria-hidden="true">{s.icon}</svg>
              <span className="step-l">{t(s.key)}</span>
            </li>
          ))}
        </ol>
      </footer>

      {ghost && !ghost.overFace && (
        <div className="ghost" style={{ left: ghost.x, top: ghost.y }}>
          <svg viewBox="0 0 64 64">{ghost.item.kind === 'cream' ? <CreamIcon id={ghost.item.id} /> : <ToolIcon id={ghost.item.id} />}</svg>
        </div>
      )}

      {engine.phase === 'intro' && (
        <Modal>
          <div className="intro">
            <Portrait patientId={patient.id} expression="worried" uid={`intro-${level.id}`} className="intro-face" />
            <div className="intro-name">{t(patient.nameKey)} {level.special === 'vip' && <em className="vip-tag inline">VIP</em>}</div>
            <div className="intro-say">“{t(patient.introKey)}”</div>
            <div className="intro-task">{t('common.level', { n: level.id })} · {t(level.taskKey)}</div>
            <ul className="intro-list">
              {Object.entries(counts).map(([type, n]) => {
                const d = PIMPLE_TYPES[type as PimpleType];
                return (
                  <li key={type}>
                    <svg viewBox="-16 -16 32 32" className="mini">{<PimpleView spec={{ type: type as PimpleType, zone: 'forehead', x: 0, y: 0, rx: 13, ry: 9 }} />}</svg>
                    <b>{n}× {t(d.nameKey)}</b>
                    <span className="recipe">
                      <svg viewBox="0 0 64 64"><CreamIcon id={d.cream} /></svg>{t(CREAMS[d.cream].nameKey)}
                      <span className="arrow">{lang === 'he' ? '←' : '→'}</span>
                      <svg viewBox="0 0 64 64"><ToolIcon id={d.tool} /></svg>{t(TOOLS[d.tool].nameKey)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Btn variant="green" className="big" onClick={start}>{t('hud.start')}</Btn>
          </div>
        </Modal>
      )}

      {paused && (
        <Modal onClose={() => setPaused(false)}>
          <h2 className="modal-title">{t('hud.paused')}</h2>
          <div className="modal-buttons col">
            <Btn variant="green" onClick={() => setPaused(false)}>{t('hud.resume')}</Btn>
            <Btn variant="blue" onClick={() => go({ name: 'play', level: level.id, key: Date.now() })}>{t('hud.restart')}</Btn>
            <Btn variant="white" onClick={() => go({ name: 'levels' })}>{t('hud.quit')}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Cursor({ item, x, y, pressed, busy }: { item: Item; x: number; y: number; pressed: boolean; busy: boolean }) {
  const k = 1.1;
  if (item.kind === 'cream') {
    const c = CREAMS[item.id];
    return (
      <g>
        <circle cx={x} cy={y} r={pressed ? 20 : 16} fill={c.color} opacity={pressed ? 0.45 : 0.25} stroke="#fff" strokeWidth="2" />
        <g transform={`translate(${x + 4} ${y - 66 + (pressed ? 6 : 0)}) rotate(${pressed ? 14 : 4} 32 32) scale(${k})`}><CreamIcon id={item.id} /></g>
      </g>
    );
  }
  const [tx, ty] = TOOLS[item.id].tip;
  // pressed: the tool pushes in a little; holding the vacuum it hums
  const jitter = busy ? Math.sin(performance.now() / 18) * 0.8 : 0;
  const s = pressed ? k * 0.93 : k;
  return (
    <g>
      {pressed && <circle cx={x} cy={y} r="10" fill="none" stroke="#ffffff" strokeWidth="2" opacity=".75" />}
      <g transform={`translate(${x - tx * s + jitter} ${y - ty * s + (pressed ? 2 : 0)}) scale(${s})`} opacity="0.97">
        <ToolIcon id={item.id} />
      </g>
    </g>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, t), 3);

function EffectView({ e }: { e: Effect }) {
  const f = Math.min(1, e.t / e.life);
  switch (e.kind) {
    case 'burst': {
      // soft droplets that fly out and fall, plus a ring of light
      const n = e.n ?? 9;
      return (
        <g>
          <circle cx={e.x} cy={e.y} r={4 + easeOut(f) * 20} fill="url(#g-soft-white)" opacity={0.9 * (1 - f)} />
          {Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2 + (i % 3) * 0.4;
            const sp = 30 + (i % 4) * 9;
            const dx = Math.cos(a) * sp * easeOut(f);
            const dy = Math.sin(a) * sp * easeOut(f) - 18 * f + 46 * f * f;
            const r = Math.max(0, (2.2 + (i % 3)) * (1 - f * 0.85));
            return (
              <g key={i} opacity={1 - f * f}>
                <circle cx={e.x + dx} cy={e.y + dy} r={r} fill={i % 4 === 0 ? '#ffffff' : e.color} />
                <circle cx={e.x + dx - r * 0.3} cy={e.y + dy - r * 0.35} r={r * 0.35} fill="#fff" opacity=".8" />
              </g>
            );
          })}
          <circle cx={e.x} cy={e.y} r={6 + easeOut(f) * 26} fill="none" stroke="#ffffff" strokeWidth={2.6 * (1 - f)} opacity={1 - f} />
        </g>
      );
    }
    case 'float': {
      const pop = f < 0.15 ? 0.6 + (f / 0.15) * 0.6 : f < 0.3 ? 1.2 - ((f - 0.15) / 0.15) * 0.2 : 1;
      return (
        <g transform={`translate(${e.x} ${e.y - easeOut(f) * 30}) scale(${pop})`} opacity={f > 0.7 ? (1 - f) / 0.3 : 1}>
          <text textAnchor="middle" fontSize="19" fontWeight="900" fill="#ffd23f" stroke="#a0561a" strokeWidth="3" paintOrder="stroke" strokeLinejoin="round">{e.text}</text>
        </g>
      );
    }
    case 'ring':
      return (
        <g>
          <circle cx={e.x} cy={e.y} r={10 + easeOut(f) * 46} fill="none" stroke={e.color} strokeWidth={5 * (1 - f)} opacity={1 - f} />
          <circle cx={e.x} cy={e.y} r={6 + easeOut(f) * 30} fill="none" stroke="#ffffff" strokeWidth={2.5 * (1 - f)} opacity={1 - f} />
        </g>
      );
    case 'sparkle':
      return (
        <g>
          {[[-16, -10, 1], [15, -14, 0.8], [9, 13, 0.9], [-11, 14, 0.7]].map(([dx, dy, k], i) => {
            const g = Math.sin(Math.min(1, f * 1.15) * Math.PI) * 1.15 * k;
            return <path key={i} transform={`translate(${e.x + dx * (1 + f * 0.6)} ${e.y + dy * (1 + f * 0.6)}) rotate(${f * 90}) scale(${g})`} d="M0,-8 Q1,-1 8,0 Q1,1 0,8 Q-1,1 -8,0 Q-1,-1 0,-8Z" fill={i % 2 ? '#ffffff' : e.color ?? '#fff'} stroke="#ffffff" strokeWidth=".6" />;
          })}
        </g>
      );
    case 'bubbles':
      return (
        <g opacity={1 - f}>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={e.x + (i - 1.5) * 8 + Math.sin(f * 6 + i) * 3} cy={e.y - easeOut(f) * (12 + i * 7)} r={2.5 + (i % 3) * 1.3} fill="#ffffff" fillOpacity=".5" stroke="#cfeaff" strokeWidth=".8" />
          ))}
        </g>
      );
    case 'puff':
      return <circle cx={e.x} cy={e.y} r={6 + easeOut(f) * 16} fill="url(#g-soft-white)" opacity={0.8 * (1 - f)} />;
  }
}
