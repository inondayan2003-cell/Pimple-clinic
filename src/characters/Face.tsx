import React from 'react';
import type { PatientDef } from '../data/patients';

export type Expression = 'neutral' | 'happy' | 'worried' | 'ouch' | 'joy';

interface Props {
  patient: PatientDef;
  expression?: Expression;
  /** unique prefix for gradient ids */
  uid: string;
  /** draw treatment chair headrest + paper bib */
  chair?: boolean;
  /** drawn on the skin, under eyes / hair (creams, pimples) */
  overlay?: React.ReactNode;
  /** drawn on top of everything (effects, cursor) */
  top?: React.ReactNode;
  blink?: boolean;
  bob?: boolean;
  viewBox?: string;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
  svgProps?: React.SVGProps<SVGSVGElement>;
}

// Small deterministic random so every character always looks the same.
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function curls(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, rMin: number, rMax: number, seed: number) {
  const r = rng(seed);
  const out: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    out.push({ x: cx + rx * Math.cos(a) + (r() - 0.5) * 6, y: cy + ry * Math.sin(a) + (r() - 0.5) * 6, r: rMin + r() * (rMax - rMin) });
  }
  return out;
}

export function Face({ patient: p, expression = 'neutral', uid, chair, overlay, top, blink = true, bob = false, viewBox = '0 0 400 520', className, svgRef, svgProps }: Props) {
  const id = (s: string) => `${uid}-${s}`;
  const u = (s: string) => `url(#${id(s)})`;
  const w = p.face.width, j = p.face.jaw;
  const L = 200 - 135 * w, R = 200 + 135 * w;
  const chinY = 420 * p.face.chin;
  const head = `M200,72 C${200 + 96 * w},72 ${R},118 ${R},228 C${R},318 ${200 + 90 * j},386 ${200 + 42 * j},${chinY - 14} Q200,${chinY + 5} ${200 - 42 * j},${chinY - 14} C${200 - 90 * j},386 ${L},318 ${L},228 C${L},118 ${200 - 96 * w},72 200,72Z`;
  const h = p.hair;
  const hidesEars = h.style === 'longWavy' || h.style === 'bob';

  return (
    <svg ref={svgRef} viewBox={viewBox} className={className} xmlns="http://www.w3.org/2000/svg" {...svgProps}>
      <defs>
        <radialGradient id={id('skin')} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor={p.skin.light} />
          <stop offset="0.55" stopColor={p.skin.base} />
          <stop offset="1" stopColor={p.skin.shade} />
        </radialGradient>
        <linearGradient id={id('neck')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skin.shade} />
          <stop offset="0.5" stopColor={p.skin.base} />
        </linearGradient>
        <linearGradient id={id('hair')} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={h.light} />
          <stop offset="0.45" stopColor={h.color} />
          <stop offset="1" stopColor={h.dark} />
        </linearGradient>
        <radialGradient id={id('curl')} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={h.light} />
          <stop offset="0.55" stopColor={h.color} />
          <stop offset="1" stopColor={h.dark} />
        </radialGradient>
        <radialGradient id={id('iris')} cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor={lighten(p.iris, 0.45)} />
          <stop offset="0.6" stopColor={p.iris} />
          <stop offset="1" stopColor={darken(p.iris, 0.5)} />
        </radialGradient>
        <radialGradient id={id('blush')}>
          <stop offset="0" stopColor={p.skin.blush} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.skin.blush} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('shirt')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.shirt.color} />
          <stop offset="1" stopColor={p.shirt.dark} />
        </linearGradient>
        <linearGradient id={id('chair')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6cc0ff" />
          <stop offset="1" stopColor="#2c7fd6" />
        </linearGradient>
        <clipPath id={id('eyeL')}><ellipse cx="150" cy="222" rx="29" ry="21" /></clipPath>
        <clipPath id={id('eyeR')}><ellipse cx="250" cy="222" rx="29" ry="21" /></clipPath>
        <clipPath id={id('head')}><path d={head} /></clipPath>
      </defs>

      {chair && (
        <g>
          <rect x="62" y="150" width="276" height="360" rx="90" fill={u('chair')} />
          <rect x="84" y="172" width="232" height="300" rx="76" fill="#ffffff" opacity="0.13" />
          <path d="M86,200 C88,180 110,165 140,160" stroke="#fff" strokeOpacity=".45" strokeWidth="7" fill="none" strokeLinecap="round" />
        </g>
      )}

      <g className={bob ? 'head-bob' : undefined}>
        {/* hair behind the head */}
        <HairBack p={p} u={u} />

        {/* neck & clothes */}
        <path d="M158,372 L242,372 L250,470 L150,470Z" fill={u('neck')} />
        <ellipse cx="200" cy={chinY - 2} rx="50" ry="14" fill={p.skin.shade} opacity="0.55" />
        <Clothes p={p} u={u} />
        {chair && (
          <g>
            <path d="M6,520 C18,490 96,474 170,474 L230,474 C304,474 382,490 394,520Z" fill="#f3f6fc" />
            <path d="M170,474 C176,490 224,490 230,474" fill="none" stroke="#d7deec" strokeWidth="3" />
            <path d="M80,500 C110,492 130,488 150,490 M250,490 C270,488 290,492 320,500 M60,514 C80,508 96,505 112,505" stroke="#dfe5f1" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* ears */}
        {!hidesEars && (
          <g>
            <ellipse cx={L + 4} cy="258" rx="20" ry="32" fill={p.skin.base} />
            <ellipse cx={L + 6} cy="258" rx="10" ry="20" fill={p.skin.shade} opacity="0.6" />
            <ellipse cx={R - 4} cy="258" rx="20" ry="32" fill={p.skin.base} />
            <ellipse cx={R - 6} cy="258" rx="10" ry="20" fill={p.skin.shade} opacity="0.6" />
          </g>
        )}

        {/* head */}
        <path d={head} fill={u('skin')} />
        <g clipPath={u('head')}>
          <ellipse cx="200" cy="96" rx="120" ry="40" fill={p.skin.shade} opacity="0.25" />
          {p.stubble && <path d={`M${L + 18},300 C${L + 30},360 150,${chinY - 4} 200,${chinY + 2} C250,${chinY - 4} ${R - 30},360 ${R - 18},300 C${R - 30},340 260,352 232,352 C214,344 186,344 168,352 C140,352 ${L + 30},340 ${L + 18},300Z`} fill="#2a2230" opacity="0.12" />}
        </g>
        <ellipse cx="128" cy="300" rx="34" ry="20" fill={u('blush')} />
        <ellipse cx="272" cy="300" rx="34" ry="20" fill={u('blush')} />
        {p.freckles && (
          <g fill={darken(p.skin.shade, 0.25)} opacity="0.5">
            {[[118, 262], [130, 270], [142, 260], [126, 252], [150, 272], [282, 262], [270, 270], [258, 260], [274, 252], [250, 272], [136, 280], [264, 280]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={1.8 + (i % 3) * 0.5} />
            ))}
          </g>
        )}

        {/* nose (under the overlay so creams can cover it) */}
        <g>
          <path d="M193,226 C190,252 186,268 182,280" stroke={p.skin.shade} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.45" />
          <ellipse cx="200" cy="278" rx="15" ry="12" fill={p.skin.light} opacity="0.55" />
          <path d="M178,284 C176,296 186,301 194,298" stroke={darken(p.skin.shade, 0.1)} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M222,284 C224,296 214,301 206,298" stroke={darken(p.skin.shade, 0.1)} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="191" cy="296" rx="4.5" ry="2.6" fill={darken(p.skin.shade, 0.35)} />
          <ellipse cx="209" cy="296" rx="4.5" ry="2.6" fill={darken(p.skin.shade, 0.35)} />
        </g>

        {overlay}

        {/* eyes */}
        <Eyes p={p} u={u} id={id} expression={expression} blink={blink} />
        <Brows p={p} expression={expression} />
        <Mouth p={p} expression={expression} />

        {p.glasses && (
          <g>
            <rect x="112" y="194" width="78" height="58" rx="20" fill="#ffffff" fillOpacity="0.12" stroke="#2b2324" strokeWidth="6" />
            <rect x="210" y="194" width="78" height="58" rx="20" fill="#ffffff" fillOpacity="0.12" stroke="#2b2324" strokeWidth="6" />
            <path d="M190,214 Q200,206 210,214" stroke="#2b2324" strokeWidth="5" fill="none" />
            <path d={`M112,212 L${L + 2},206`} stroke="#2b2324" strokeWidth="5" />
            <path d={`M288,212 L${R - 2},206`} stroke="#2b2324" strokeWidth="5" />
            <path d="M124,206 L140,200 M222,206 L238,200" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          </g>
        )}

        <HairFront p={p} u={u} L={L} R={R} />

        {p.earrings === 'hoop' && (
          <g fill="none" stroke="#e8b84a" strokeWidth="4">
            <circle cx={L + 4} cy="312" r="13" />
            <circle cx={R - 4} cy="312" r="13" />
          </g>
        )}
        {p.earrings === 'pearl' && (
          <g>
            <circle cx={L + 8} cy="292" r="7" fill="#fffaf0" stroke="#e5dccb" />
            <circle cx={R - 8} cy="292" r="7" fill="#fffaf0" stroke="#e5dccb" />
            <circle cx={L + 6} cy="290" r="2.2" fill="#fff" />
            <circle cx={R - 10} cy="290" r="2.2" fill="#fff" />
          </g>
        )}
      </g>
      {top}
    </svg>
  );
}

type U = (s: string) => string;

function Eyes({ p, u, id, expression, blink }: { p: PatientDef; u: U; id: (s: string) => string; expression: Expression; blink: boolean }) {
  if (expression === 'joy') {
    return (
      <g stroke="#2a1a14" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M124,228 Q150,202 176,228" />
        <path d="M224,228 Q250,202 276,228" />
      </g>
    );
  }
  if (expression === 'ouch') {
    return (
      <g stroke="#2a1a14" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M128,212 L172,224 L128,234" />
        <path d="M272,212 L228,224 L272,234" />
      </g>
    );
  }
  const look = expression === 'worried' ? -2 : 0;
  const eye = (cx: number, side: 'L' | 'R', delay: string) => (
    <g key={side}>
      <ellipse cx={cx} cy="222" rx="29" ry="21" fill="#ffffff" />
      <g clipPath={u('eye' + side)}>
        <ellipse cx={cx} cy="206" rx="32" ry="10" fill="#dfe5ef" opacity="0.8" />
        <circle cx={cx + (side === 'L' ? 2 : -2)} cy={224 + look} r="15.5" fill={u('iris')} />
        <circle cx={cx + (side === 'L' ? 2 : -2)} cy={224 + look} r="7.5" fill="#1b100c" />
        <circle cx={cx + 7} cy={217 + look} r="4.6" fill="#fff" />
        <circle cx={cx - 4} cy={230 + look} r="2" fill="#fff" opacity="0.9" />
        {expression === 'worried' && <ellipse cx={cx} cy="200" rx="34" ry="12" fill={p.skin.base} />}
      </g>
      {blink && (
        <g className="eyelid" style={{ animationDelay: delay }} clipPath={u('eye' + side)}>
          <rect x={cx - 31} y="200" width="62" height="46" fill={p.skin.base} />
        </g>
      )}
      <path d={`M${cx - 31},224 Q${cx},${expression === 'worried' ? 202 : 196} ${cx + 31},224`} stroke="#2a1a14" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      {p.lashes && (
        <path d={side === 'L' ? `M${cx - 30},220 L${cx - 38},212 M${cx - 26},212 L${cx - 32},203` : `M${cx + 30},220 L${cx + 38},212 M${cx + 26},212 L${cx + 32},203`} stroke="#2a1a14" strokeWidth="3.5" strokeLinecap="round" />
      )}
      <path d={`M${cx - 20},241 Q${cx},248 ${cx + 20},241`} stroke={p.skin.shade} strokeWidth="2.5" fill="none" opacity="0.7" strokeLinecap="round" />
    </g>
  );
  void id;
  return <g>{eye(150, 'L', '0s')}{eye(250, 'R', '0s')}</g>;
}

function Brows({ p, expression }: { p: PatientDef; expression: Expression }) {
  const t = 9 * p.brows.thick;
  let l = 'M120,194 Q146,178 178,188', r = 'M222,188 Q254,178 280,194';
  if (expression === 'worried') { l = 'M122,192 Q150,186 178,176'; r = 'M222,176 Q250,186 278,192'; }
  if (expression === 'ouch') { l = 'M122,186 Q150,194 178,196'; r = 'M222,196 Q250,194 278,186'; }
  if (expression === 'joy' || expression === 'happy') { l = 'M120,190 Q146,172 178,184'; r = 'M222,184 Q254,172 280,190'; }
  return (
    <g stroke={p.brows.color} strokeWidth={t} fill="none" strokeLinecap="round">
      <path d={l} /><path d={r} />
    </g>
  );
}

function Mouth({ p, expression }: { p: PatientDef; expression: Expression }) {
  const lipDark = darken(p.skin.lip, 0.25);
  switch (expression) {
    case 'happy':
    case 'joy':
      return (
        <g>
          <path d="M166,330 Q200,378 234,330 Q200,342 166,330Z" fill="#7b2532" />
          <path d="M172,333 Q200,343 228,333 L226,341 Q200,350 174,341Z" fill="#fff" />
          <ellipse cx="200" cy="358" rx="16" ry="7" fill="#ff7e8e" />
          <path d="M166,330 Q200,378 234,330" stroke={lipDark} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'worried':
      return <path d="M176,344 Q188,336 200,340 Q212,344 224,338" stroke={lipDark} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
    case 'ouch':
      return (
        <g>
          <ellipse cx="200" cy="344" rx="13" ry="15" fill="#7b2532" />
          <ellipse cx="200" cy="352" rx="8" ry="5" fill="#ff7e8e" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M180,342 Q200,358 220,342 Q200,348 180,342Z" fill={p.skin.lip} />
          <path d="M174,338 Q200,350 226,338" stroke={lipDark} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

function Clothes({ p, u }: { p: PatientDef; u: U }) {
  const s = p.shirt;
  const shoulders = 'M10,520 C16,474 80,446 150,440 L250,440 C320,446 384,474 390,520Z';
  switch (s.style) {
    case 'hoodie':
      return (
        <g>
          <path d={shoulders} fill={u('shirt')} />
          <path d="M120,446 C130,412 160,404 200,420 C240,404 270,412 280,446 C262,470 230,478 200,478 C170,478 138,470 120,446Z" fill={s.dark} />
          <path d="M146,446 C160,430 180,432 200,446 C220,432 240,430 254,446" stroke={s.color} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M184,466 L180,508 M216,466 L220,508" stroke="#eef3ff" strokeWidth="4" strokeLinecap="round" />
          <circle cx="180" cy="510" r="4" fill="#cfd8ea" /><circle cx="220" cy="510" r="4" fill="#cfd8ea" />
        </g>
      );
    case 'tee':
      return (
        <g>
          <path d={shoulders} fill={u('shirt')} />
          <path d="M156,440 C168,470 232,470 244,440" stroke={s.dark} strokeWidth="9" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'top':
      return (
        <g>
          <path d="M10,520 C16,474 80,446 150,440 L250,440 C320,446 384,474 390,520Z" fill={p.skin.base} />
          <path d="M40,520 C50,486 84,470 112,468 C140,496 170,506 200,506 C230,506 260,496 288,468 C316,470 350,486 360,520Z" fill={u('shirt')} />
          <path d="M112,468 L104,446 M288,468 L296,446" stroke={s.dark} strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'blouse':
      return (
        <g>
          <path d={shoulders} fill={u('shirt')} />
          <path d="M152,440 L200,488 L248,440 L234,436 L200,470 L166,436Z" fill="#ffffff" stroke="#d6daea" strokeWidth="2" />
          <path d="M200,470 L200,520" stroke="#d6daea" strokeWidth="2" />
          <circle cx="200" cy="496" r="3" fill="#d6daea" />
          <path d="M150,472 C170,480 190,484 200,484 C210,484 230,480 250,472" stroke="#efe6d6" strokeWidth="4" fill="none" />
        </g>
      );
    case 'coat':
      return (
        <g>
          <path d={shoulders} fill="#ffffff" />
          <path d="M160,440 L200,500 L240,440Z" fill="#5aa9e6" />
          <path d="M150,440 L200,520 L130,520 L118,450Z M250,440 L200,520 L270,520 L282,450Z" fill="#f1f5fc" stroke="#d5deee" strokeWidth="2" />
          <rect x="280" y="488" width="34" height="8" rx="3" fill="#ff8fb8" />
        </g>
      );
  }
}

function HairBack({ p, u }: { p: PatientDef; u: U }) {
  const h = p.hair;
  switch (h.style) {
    case 'curly': {
      const c = curls(200, 160, 150, 104, 185, 355, 15, 26, 36, 7);
      return (
        <g>
          <ellipse cx="200" cy="150" rx="150" ry="100" fill={h.dark} />
          <ellipse cx="66" cy="214" rx="26" ry="40" fill={h.dark} />
          <ellipse cx="334" cy="214" rx="26" ry="40" fill={h.dark} />
          {c.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={u('curl')} />)}
        </g>
      );
    }
    case 'shortCurly': {
      const c = curls(200, 150, 140, 86, 190, 350, 17, 18, 25, 21);
      return (
        <g>
          <ellipse cx="200" cy="140" rx="140" ry="80" fill={h.dark} />
          {c.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={u('curl')} />)}
        </g>
      );
    }
    case 'longWavy':
      return (
        <g>
          <path d="M200,56 C302,54 364,118 364,220 C366,300 346,360 372,430 C388,480 366,512 334,520 L66,520 C34,512 12,480 28,430 C54,360 34,300 36,220 C36,118 98,54 200,56Z" fill={u('hair')} />
          <path d="M60,300 C52,360 70,420 46,480 M340,300 C348,360 330,420 354,480 M80,240 C70,300 90,380 70,460 M320,240 C330,300 310,380 330,460" stroke={h.light} strokeOpacity=".35" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'spiky': {
      const pts: string[] = [];
      const n = 13;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (Math.PI * i) / n;
        const rr = i % 2 === 0 ? 0.92 : 1.1;
        pts.push(`${200 + 138 * rr * Math.cos(a)},${168 + 104 * rr * Math.sin(a)}`);
      }
      return (
        <g>
          <polygon points={pts.join(' ')} fill={u('hair')} strokeLinejoin="round" stroke={h.dark} strokeWidth="6" />
          <ellipse cx="200" cy="150" rx="140" ry="82" fill={u('hair')} />
        </g>
      );
    }
    case 'bob':
      return (
        <g>
          <path d="M200,60 C312,60 356,132 352,236 C350,300 362,350 344,384 C320,392 296,388 280,380 L120,380 C104,388 80,392 56,384 C38,350 50,300 48,236 C44,132 88,60 200,60Z" fill={u('hair')} />
        </g>
      );
    case 'ponytail':
      return (
        <g>
          <ellipse cx="200" cy="150" rx="142" ry="92" fill={u('hair')} />
          <path d="M318,150 C380,170 390,260 360,330 C350,280 340,230 300,200Z" fill={u('hair')} />
        </g>
      );
  }
}

function HairFront({ p, u, L, R }: { p: PatientDef; u: U; L: number; R: number }) {
  const h = p.hair;
  switch (h.style) {
    case 'curly': {
      const c = curls(200, 176, 120, 82, 196, 344, 13, 17, 25, 3);
      return (
        <g>
          <path d="M70,205 C56,-14 344,-14 330,205 C312,150 262,112 200,108 C138,112 88,150 70,205Z" fill={u('hair')} />
          {c.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={u('curl')} />)}
          {c.filter((_, i) => i % 2 === 0).map((q, i) => (
            <path key={'s' + i} d={`M${q.x - q.r * 0.5},${q.y - q.r * 0.2} q${q.r * 0.4},${-q.r * 0.6} ${q.r * 0.9},${-q.r * 0.1}`} stroke={h.light} strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
          ))}
        </g>
      );
    }
    case 'shortCurly': {
      const c = curls(200, 168, 116, 72, 198, 342, 15, 13, 19, 11);
      return (
        <g>
          <path d="M74,200 C60,-4 340,-4 326,200 C310,150 262,112 200,108 C138,112 90,150 74,200Z" fill={u('hair')} />
          {c.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={u('curl')} />)}
        </g>
      );
    }
    case 'longWavy':
      return (
        <g>
          <path d={`M208,66 C150,66 96,100 84,164 C76,206 80,250 ${L - 6},300 C${L - 2},380 ${L - 30},440 ${L - 22},500 C${L + 8},440 ${L + 14},380 ${L + 12},300 C104,240 104,190 116,158 C130,120 162,100 208,96Z`} fill={u('hair')} />
          <path d={`M208,66 C262,66 308,96 318,160 C326,206 320,250 ${R + 6},300 C${R + 2},380 ${R + 30},440 ${R + 22},500 C${R - 8},440 ${R - 14},380 ${R - 12},300 C296,240 296,190 286,158 C272,120 246,102 208,96Z`} fill={u('hair')} />
          <path d="M150,84 C120,104 100,140 96,190 M262,84 C292,104 306,140 308,190" stroke={h.light} strokeOpacity=".45" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'spiky':
      return (
        <g>
          <path d="M72,190 C66,130 110,82 200,80 C290,82 334,130 328,190 C318,160 306,140 292,126 L284,140 L270,116 L258,132 L244,110 L232,128 L218,106 L206,124 L192,104 L180,126 L166,108 L156,130 L142,114 L134,138 L118,124 L108,150 C96,160 84,172 72,190Z" fill={u('hair')} />
          <path d="M150,96 L170,88 M230,88 L250,96" stroke={h.light} strokeWidth="4" strokeLinecap="round" opacity=".6" />
        </g>
      );
    case 'bob':
      return (
        <g>
          <path d="M104,176 C110,112 158,84 226,86 C292,90 338,132 344,196 C350,260 352,330 334,378 C324,330 322,262 304,206 C292,158 262,116 210,112 C164,110 128,134 104,176Z" fill={u('hair')} />
          <path d={`M104,176 C92,230 92,300 ${L - 4},380 C${L + 14},372 ${L + 26},350 ${L + 26},320 C${L + 24},270 ${L + 28},220 104,176Z`} fill={u('hair')} />
          <path d="M150,104 C200,92 270,104 310,150" stroke={h.light} strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'ponytail':
      return (
        <g>
          <path d="M80,190 C78,120 130,76 200,76 C270,76 322,120 320,190 C300,140 260,108 214,104 C190,118 150,126 120,140 C100,152 88,170 80,190Z" fill={u('hair')} />
          <circle cx="318" cy="150" r="11" fill="#ff8fb8" />
        </g>
      );
  }
}

function hex(c: string) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function toHex(r: number, g: number, b: number) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
export function darken(c: string, k: number) { const [r, g, b] = hex(c); return toHex(r * (1 - k), g * (1 - k), b * (1 - k)); }
export function lighten(c: string, k: number) { const [r, g, b] = hex(c); return toHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k); }
