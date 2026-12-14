import type { PimpleSpec } from '../data/levels';

interface Props {
  spec: PimpleSpec;
  /** 0..1 squash/shrink while holding or rubbing */
  progress?: number;
  popping?: number; // seconds since pop started, undefined if not popping
  hit?: number; // seconds since last tap (wobble)
  glow?: boolean; // ready for the selected tool
  hpLeft?: number;
}

/** One pimple, drawn in face coordinates. Cartoon look, never graphic. */
export function PimpleView({ spec, progress = 0, popping, hit = 9, glow, hpLeft }: Props) {
  const s = spec.s ?? 1;
  const wobble = hit < 0.3 ? 1 + Math.sin(hit * 40) * 0.12 * (1 - hit / 0.3) : 1;
  let scale = s * wobble;
  let opacity = 1;
  if (popping !== undefined) {
    const t = popping / 0.45;
    scale *= t < 0.35 ? 1 + t * 1.2 : Math.max(0, 1.42 - (t - 0.35) * 2.2);
    opacity = Math.max(0, 1 - t * 1.1);
  }
  const tr = `translate(${spec.x} ${spec.y}) scale(${scale})`;
  const glowRing = glow && popping === undefined ? (
    <circle r={spec.type === 'blackhead' ? 11 : 15} fill="none" stroke="#4be37f" strokeWidth="2.4" strokeDasharray="4 3" className="spin-slow" />
  ) : null;

  switch (spec.type) {
    case 'red':
    case 'small':
    case 'deep': {
      const big = spec.type === 'deep' ? 1.3 : spec.type === 'small' ? 0.65 : 1;
      const squish = 1 - progress * 0.4;
      return (
        <g transform={tr} opacity={opacity}>
          <circle r={14 * big} fill="url(#g-red-halo)" />
          <g transform={`scale(${big} ${big * squish})`}>
            <ellipse cx="0" cy="2" rx="9" ry="7.5" fill="#d84a4f" opacity=".35" />
            <circle r="8" fill="url(#g-red)" />
            {spec.type !== 'small' && <circle cx="0" cy="-1.5" r="3.2" fill="#ffe7a8" opacity=".9" />}
            <circle cx="-2.8" cy="-3.6" r="2" fill="#fff" opacity=".9" />
          </g>
          {hpLeft !== undefined && hpLeft > 1 && <circle r="11.5" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="2 3" opacity=".9" />}
          {glowRing}
        </g>
      );
    }
    case 'blackhead':
    case 'clogged':
      return (
        <g transform={tr} opacity={opacity}>
          <circle r="5.5" fill="#000" opacity=".08" />
          <circle r={spec.type === 'clogged' ? 4.5 : 3.6} fill={spec.type === 'clogged' ? '#9b8676' : '#3a2a22'} />
          <circle cx="-1.1" cy="-1.2" r="1" fill="#fff" opacity=".45" />
          {glowRing}
        </g>
      );
    case 'whitehead':
    case 'bump': {
      const sh = 1 - progress * 0.75;
      return (
        <g transform={tr} opacity={opacity}>
          <circle r="11" fill="url(#g-red-halo)" opacity=".7" />
          <g transform={`scale(${sh})`}>
            <circle r="6.8" fill={spec.type === 'bump' ? '#f3c6a5' : 'url(#g-white-head)'} stroke="#e7b9a0" strokeWidth=".8" />
            <circle cx="-2.3" cy="-2.4" r="1.8" fill="#fff" />
          </g>
          {progress > 0 && popping === undefined && (
            <circle r="13" fill="none" stroke="#3aa0ff" strokeWidth="3" strokeDasharray={`${progress * 81.7} 81.7`} transform="rotate(-90)" strokeLinecap="round" />
          )}
          {glowRing}
        </g>
      );
    }
    case 'oil': {
      const rx = spec.rx ?? 30, ry = spec.ry ?? 16;
      const o = (1 - progress) * opacity;
      return (
        <g transform={`translate(${spec.x} ${spec.y})`} opacity={o}>
          <ellipse rx={rx} ry={ry} fill="url(#g-oil)" />
          <ellipse cx={-rx * 0.3} cy={-ry * 0.25} rx={rx * 0.32} ry={Math.max(3, ry * 0.22)} fill="#fff" opacity=".75" />
          <path d={`M${rx * 0.35},${-ry * 0.5} l2,-5 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2z`} fill="#fff" className="twinkle" />
          {glow && popping === undefined && <ellipse rx={rx + 5} ry={ry + 5} fill="none" stroke="#4be37f" strokeWidth="2.4" strokeDasharray="5 4" />}
        </g>
      );
    }
    case 'redness': {
      const rx = spec.rx ?? 28, ry = spec.ry ?? 20;
      return (
        <g transform={`translate(${spec.x} ${spec.y})`} opacity={(1 - progress) * opacity}>
          <ellipse rx={rx} ry={ry} fill="url(#g-redness)" />
          <ellipse cx={rx * 0.25} cy={-ry * 0.1} rx={rx * 0.5} ry={ry * 0.45} fill="url(#g-redness)" />
          {glow && popping === undefined && <ellipse rx={rx + 4} ry={ry + 4} fill="none" stroke="#4be37f" strokeWidth="2.4" strokeDasharray="5 4" />}
        </g>
      );
    }
  }
}
