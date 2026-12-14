import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type React from 'react';
import { useGame } from '../context';
import { Btn, ClinicBackground, CoinBadge, Modal, Portrait } from '../components/common';
import { CreamIcon, ToolIcon } from '../components/ItemIcon';
import { Face } from '../characters/Face';
import { PimpleView } from '../characters/PimpleView';
import { PATIENTS } from '../data/patients';
import { LEVELS } from '../data/levels';
import { CREAMS } from '../data/creams';
import { TOOLS } from '../data/tools';
import { PIMPLE_TYPES, type PimpleType } from '../data/pimpleTypes';
import { Treatment, type Item, type Hint, type Effect } from '../game/engine';
import { sfx } from '../game/audio';
import type { StringKey } from '../localization';

const sameItem = (a: Item | null, b: Item | null) => !!a && !!b && a.kind === b.kind && a.id === b.id;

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
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const saveRef = useRef(save);
  saveRef.current = save;

  // engine events -> sound, speech, hints, end of level
  useEffect(() => {
    const off = engine.on((ev) => {
      if (ev.type === 'sound') (sfx as unknown as Record<string, () => void>)[ev.name]?.();
      else if (ev.type === 'hint') setTip({ hint: ev.hint, until: performance.now() + 2800 });
      else if (ev.type === 'mistake') setShake((s) => s + 1);
      else if (ev.type === 'say') {
        setSpeech({ text: ev.key, happy: ev.happy, id: Math.random() });
        sfx.voice(patient.voice, ev.happy);
      } else if (ev.type === 'phase' && ev.phase === 'done') {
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
    return off;
  }, [engine, go, level.id, patient.voice, update]);

  useEffect(() => { if (!speech) return; const id = window.setTimeout(() => setSpeech(null), 2600); return () => clearTimeout(id); }, [speech]);
  useEffect(() => { engine.setItem(item); }, [engine, item]);
  useEffect(() => { const id = window.setTimeout(() => setSpeech({ text: patient.introKey, happy: false, id: 0 }), 500); return () => clearTimeout(id); }, [patient]);

  // game loop
  useEffect(() => {
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!pausedRef.current && engine.update(dt)) force();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine]);
  useEffect(() => { if (!tip) return; const id = window.setTimeout(() => setTip(null), tip.until - performance.now()); return () => clearTimeout(id); }, [tip]);

  const toFace = (cx: number, cy: number) => {
    const svg = svgRef.current; if (!svg) return null;
    const m = svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const overFace = (cx: number, cy: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    return !!r && cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  };

  // --- pointer input on the face ---
  const onFaceDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (engine.phase === 'intro' || paused) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const p = toFace(e.clientX, e.clientY); if (!p) return;
    if (!item) { setTip({ hint: { key: 'tip.selectCream' }, until: performance.now() + 2200 }); return; }
    engine.pointerDown(p.x, p.y);
  };
  const onFaceMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const p = toFace(e.clientX, e.clientY); if (!p) return;
    if (e.buttons === 0 && e.pointerType !== 'mouse') return;
    engine.pointerMove(p.x, p.y);
  };
  const onFaceUp = () => { engine.pointerUp(); if (!engine.cursor.visible) return; };
  const onFaceLeave = (e: React.PointerEvent) => { if (e.pointerType === 'mouse') engine.pointerLeave(); };

  // --- tray: tap to select, or drag an item straight onto the face ---
  const drag = useRef<{ item: Item; x: number; y: number; id: number; on: boolean; inFace: boolean } | null>(null);
  const onItemDown = (it: Item, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!sameItem(item, it)) { setItem(it); sfx.select(); }
    drag.current = { item: it, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, inFace: false };
  };
  const onItemMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return;
      d.on = true;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* */ }
    }
    const inside = overFace(e.clientX, e.clientY) && engine.phase !== 'intro';
    const p = toFace(e.clientX, e.clientY);
    if (inside && p) {
      if (!d.inFace) { engine.setItem(d.item); engine.pointerDown(p.x, p.y); d.inFace = true; }
      else engine.pointerMove(p.x, p.y);
    } else if (d.inFace) { engine.pointerUp(); engine.pointerLeave(); d.inFace = false; }
    setGhost({ x: e.clientX, y: e.clientY, item: d.item, overFace: inside });
  };
  const endDrag = () => {
    const d = drag.current; drag.current = null; setGhost(null);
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
    if (item?.kind === 'tool' && item.id === 'vacuum' && readyTypes.some((d) => d.action === 'hold')) autoTip = 'tip.hold';
    else if (item?.kind === 'tool' && item.id === 'brush' && readyTypes.some((d) => d.action === 'rub')) autoTip = 'tip.rub';
    else autoTip = 'tip.ready';
  } else if (item?.kind === 'cream' && anyApplying) autoTip = 'tip.rubCream';
  else if (anyWaiting) autoTip = 'tip.waiting';
  const tipText = tip ? t(tip.hint.key, Object.fromEntries(Object.entries(tip.hint.params ?? {}).map(([k, v]) => [k, t(v)]))) : t(autoTip);

  const counts = level.pimples.reduce<Record<string, number>>((m, p) => { m[p.type] = (m[p.type] ?? 0) + 1; return m; }, {});
  const needsCream = (z: (typeof zones)[number]) => item?.kind === 'cream' && engine.needsCream(z, item.id) && (!z.creams.get(item.id) || z.creams.get(item.id)!.status === 'applying');

  const overlay = (
    <g>
      <defs>
        {zones.map((z) => (
          <clipPath key={z.id} id={`zc-${level.id}-${z.id}`}>
            {z.def.ellipses.map((e, i) => <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx + 8} ry={e.ry + 8} />)}
          </clipPath>
        ))}
      </defs>
      {engine.marks.map((m, i) => <circle key={'m' + i} cx={m.x} cy={m.y} r={m.r} fill="#ff9a9a" opacity={0.35} />)}
      {zones.map((z) => z.blobs.length > 0 && (
        <g key={'c' + z.id} clipPath={`url(#zc-${level.id}-${z.id})`} opacity={z.residue}>
          {z.blobs.map((b, i) => {
            const st = z.creams.get(b.cream)?.status;
            const o = st === 'applying' ? 0.82 : st === 'waiting' ? 0.7 : 0.42;
            return <circle key={i} className="blob" cx={b.x} cy={b.y} r={b.r} fill={CREAMS[b.cream].color} opacity={o} />;
          })}
          {z.blobs.filter((_, i) => i % 4 === 0).map((b, i) => <circle key={'s' + i} cx={b.x - 4} cy={b.y - 5} r={b.r * 0.3} fill={CREAMS[b.cream].shine} opacity={0.6} />)}
        </g>
      ))}
      {zones.filter(needsCream).map((z) => z.def.ellipses.map((e, i) => (
        <ellipse key={z.id + i} className="zone-hint" cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="#ffffff" fillOpacity="0.12" stroke="#ffffff" strokeWidth="3" strokeDasharray="7 6" />
      )))}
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
      {zones.map((z) => [...z.creams.values()].filter((c) => c.status === 'waiting').map((c) => {
        const e = z.def.ellipses[0];
        const frac = Math.max(0, c.timer / CREAMS[c.cream].duration);
        const y = z.id === 'nose' ? e.cy - 10 : e.cy;
        return (
          <g key={z.id + c.cream} transform={`translate(${e.cx} ${y})`} className="timer-badge">
            <circle r="19" fill="#ffffff" opacity="0.92" />
            <circle r="15" fill="none" stroke="#e3e9f7" strokeWidth="5" />
            <circle r="15" fill="none" stroke={CREAMS[c.cream].color} strokeWidth="5" strokeDasharray={`${frac * 94.2} 94.2`} transform="rotate(-90)" strokeLinecap="round" />
            <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b4a7a">{Math.ceil(c.timer)}</text>
          </g>
        );
      }))}
    </g>
  );

  const showCursor = !!item && engine.cursor.visible && (engine.phase === 'treat' || engine.phase === 'wipe') && !(ghost && !ghost.overFace);
  const top = (
    <g pointerEvents="none">
      {engine.effects.map((e) => <EffectView key={e.id} e={e} />)}
      {showCursor && item && <Cursor item={item} x={engine.cursor.x} y={engine.cursor.y} pressed={engine.cursor.pressed} />}
    </g>
  );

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
        onPointerCancel={endDrag}
        onClick={(e) => e.preventDefault()}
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
        <Face
          patient={patient}
          expression={engine.expression}
          uid={`room-${level.id}`}
          chair
          bob={engine.phase === 'intro' || engine.phase === 'done'}
          overlay={overlay}
          top={top}
          className={`face-svg ${item ? 'has-item' : ''}`}
          svgRef={svgRef}
          svgProps={{ onPointerDown: onFaceDown, onPointerMove: onFaceMove, onPointerUp: onFaceUp, onPointerCancel: onFaceUp, onPointerLeave: onFaceLeave }}
        />
        {speech && (
          <div className={`speech ${speech.happy ? 'happy' : ''}`} key={speech.id}>
            <b>{t(patient.nameKey)}:</b> {t(speech.text)}
          </div>
        )}
        {engine.phase === 'done' && <div className="confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as React.CSSProperties} />)}</div>}
      </main>

      <aside className="room-tray">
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

function Cursor({ item, x, y, pressed }: { item: Item; x: number; y: number; pressed: boolean }) {
  const k = 1.15;
  if (item.kind === 'cream') {
    return (
      <g>
        <circle cx={x} cy={y} r="22" fill={CREAMS[item.id].color} opacity={pressed ? 0.35 : 0.2} stroke="#fff" strokeWidth="2" />
        <g transform={`translate(${x + 6} ${y - 64}) scale(${k})`} opacity="0.95"><CreamIcon id={item.id} /></g>
      </g>
    );
  }
  const [tx, ty] = TOOLS[item.id].tip;
  const s = pressed ? k * 0.94 : k;
  return (
    <g transform={`translate(${x - tx * s} ${y - ty * s}) scale(${s})`} opacity="0.97">
      <ToolIcon id={item.id} />
    </g>
  );
}

function EffectView({ e }: { e: Effect }) {
  const f = e.t / e.life;
  switch (e.kind) {
    case 'burst': {
      const n = e.n ?? 9;
      return (
        <g>
          {Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2 + i;
            const d = 8 + f * 34;
            return <circle key={i} cx={e.x + Math.cos(a) * d} cy={e.y + Math.sin(a) * d - f * 6} r={Math.max(0, 4.5 * (1 - f))} fill={i % 3 === 0 ? '#ffffff' : e.color} opacity={1 - f} />;
          })}
          <circle cx={e.x} cy={e.y} r={6 + f * 22} fill="none" stroke="#ffffff" strokeWidth={3 * (1 - f)} opacity={1 - f} />
        </g>
      );
    }
    case 'float':
      return <text x={e.x} y={e.y - f * 34} textAnchor="middle" fontSize="20" fontWeight="900" fill="#ffd23f" stroke="#b5651d" strokeWidth="1.2" opacity={1 - f * f}>{e.text}</text>;
    case 'ring':
      return <circle cx={e.x} cy={e.y} r={10 + f * 46} fill="none" stroke={e.color} strokeWidth={6 * (1 - f)} opacity={1 - f} />;
    case 'sparkle':
      return (
        <g>
          {[[-16, -10], [14, -14], [8, 12], [-10, 14]].map(([dx, dy], i) => {
            const s = Math.sin(Math.min(1, f * 1.3) * Math.PI) * 1.1;
            return <path key={i} transform={`translate(${e.x + dx * (1 + f)} ${e.y + dy * (1 + f)}) scale(${s})`} d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2Z" fill={e.color ?? '#fff'} stroke="#ffffff" strokeWidth=".8" />;
          })}
        </g>
      );
    case 'bubbles':
      return <g>{[0, 1, 2].map((i) => <circle key={i} cx={e.x + (i - 1) * 9} cy={e.y - f * (16 + i * 6)} r={3 + i} fill="#ffffff" stroke="#bfe3ff" opacity={1 - f} />)}</g>;
    case 'puff':
      return <circle cx={e.x} cy={e.y} r={6 + f * 16} fill="#ffffff" opacity={0.6 * (1 - f)} />;
  }
}
