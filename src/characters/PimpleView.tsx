import type { PimpleSpec } from '../data/levels';

interface Props {
  spec: PimpleSpec;
  /** 0..1 while holding (vacuum) or scrubbing (brush) */
  progress?: number;
  popping?: number; // seconds since it was cleared, undefined while active
  hit?: number; // seconds since the last tap (squash and wobble)
  glow?: boolean; // ready for the selected tool
  hpLeft?: number;
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** One pimple as a live overlay on the painted face, drawn in face units. Soft and cartoon, never graphic. */
export function PimpleView({ spec, progress = 0, popping, hit = 9, glow, hpLeft }: Props) {
  const s = spec.s ?? 1;
  // squash on a tap: flatten then spring back
  let sx = 1, sy = 1;
  if (hit < 0.45) {
    const k = Math.exp(-hit * 9) * Math.cos(hit * 34);
    sx = 1 + 0.22 * k; sy = 1 - 0.26 * k;
  }
  const pop = popping === undefined ? -1 : popping / 0.45;
  const ringR = spec.type === 'blackhead' ? 9 : spec.type === 'squeeze' ? 17 * s : 14;
  const ready = glow && pop < 0 ? (
    <g className="ready-ring">
      <circle r={ringR} fill="none" stroke="#5cf08f" strokeWidth="2" opacity=".9" />
      <circle r={ringR} fill="none" stroke="#ffffff" strokeWidth="1" opacity=".8" />
    </g>
  ) : null;
  const at = `translate(${spec.x} ${spec.y})`;

  switch (spec.type) {
    case 'red':
    case 'small':
    case 'deep': {
      const big = (spec.type === 'deep' ? 1.3 : spec.type === 'small' ? 0.65 : 1) * s;
      let scale = big, o = 1, halo = 1;
      if (pop >= 0) { // a quick swell, then it deflates away
        scale = big * (pop < 0.25 ? 1 + ease(pop / 0.25) * 0.25 : 1.25 * (1 - ease((pop - 0.25) / 0.75)));
        o = 1 - ease(pop); halo = 1 - pop * 0.6;
      }
      return (
        <g transform={at}>
          <circle r={15 * big} fill="url(#g-red-halo)" opacity={halo} />
          <g transform={`scale(${scale * sx} ${scale * sy})`} opacity={o}>
            <ellipse cy="2.6" rx="9.2" ry="6" fill="#a02a30" opacity=".22" />
            <circle r="8.4" fill="url(#g-red)" />
            {spec.type !== 'small' && <circle cy="-1" r="3.6" fill="url(#g-pus)" opacity=".95" />}
            <ellipse cx="-3" cy="-4.2" rx="2.6" ry="1.5" transform="rotate(-28 -3 -4.2)" fill="#fff" opacity=".85" />
            <circle cx="3.4" cy="2.6" r=".9" fill="#fff" opacity=".45" />
          </g>
          {hpLeft !== undefined && hpLeft > 1 && pop < 0 && <circle r={11.5 * big} fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="2 3" opacity=".85" />}
          {ready}
        </g>
      );
    }
    case 'blackhead':
    case 'clogged': {
      // the plug lifts out of the pore when it is pulled
      const lift = pop >= 0 ? ease(pop) : 0;
      const r = (spec.type === 'clogged' ? 4.6 : 4) * s;
      return (
        <g transform={at}>
          <circle r={r * 1.9} fill="#c5876a" opacity={0.16 * (1 - lift * 0.7)} />
          <g transform={`translate(0 ${-lift * 14}) scale(${sx * (1 + lift * 0.2)} ${sy * (1 + lift * 0.5)})`} opacity={1 - lift}>
            <circle r={r * 1.35} fill="url(#g-black)" />
            <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.28} fill="#fff" opacity=".35" />
          </g>
          {ready}
        </g>
      );
    }
    case 'squeeze': {
      // a big stubborn plug in a raised pore: every two-finger push squeezes it a little further out
      const out = pop >= 0 ? 1 : progress;
      const lift = pop >= 0 ? ease(pop) : 0;
      const r = 6.4 * s;
      const pushes = Math.round(progress * 3);
      return (
        <g transform={at}>
          <circle r={r * 2.9} fill="url(#g-red-halo)" opacity={(0.35 + out * 0.4) * (1 - lift)} />
          <ellipse rx={r * 2.1} ry={r * 1.9} fill="#c5876a" opacity={0.22 * (1 - lift)} />
          <ellipse cy={r * 0.5} rx={r * 1.5} ry={r * 0.7} fill="#8a5038" opacity={0.18 * (1 - lift)} />
          <g transform={`translate(0 ${-out * r * 0.5 - lift * 16}) scale(${sx * (1 - out * 0.12)} ${sy * (1 + out * 0.45 + lift * 0.4)})`} opacity={1 - lift}>
            <ellipse rx={r * 1.3} ry={r * 1.25} fill="url(#g-black)" />
            <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.32} ry={r * 0.24} fill="#fff" opacity=".4" />
          </g>
          {pop < 0 && [0, 1, 2].map((i) => (
            <circle key={i} cx={(i - 1) * 7} cy={r * 2.1 + 6} r="2.6" fill={i < pushes ? '#5cf08f' : '#ffffff'} fillOpacity={i < pushes ? 1 : 0.55} stroke="#ffffff" strokeWidth="1.2" />
          ))}
          {ready}
        </g>
      );
    }
    case 'whitehead':
    case 'bump': {
      // the vacuum pulls it up and in
      const p = pop >= 0 ? 1 : progress;
      const k = pop >= 0 ? 1 - ease(pop) : 1;
      const stretchX = (1 - p * 0.45) * k, stretchY = (1 + p * 0.35) * k;
      return (
        <g transform={at}>
          <circle r={12 * s} fill="url(#g-red-halo)" opacity={0.75 * (pop >= 0 ? 1 - pop : 1)} />
          <g transform={`scale(${s * sx * stretchX} ${s * sy * stretchY}) translate(0 ${-p * 2})`} opacity={pop >= 0 ? 1 - ease(pop) : 1}>
            <ellipse cy="2" rx="7.2" ry="4.6" fill="#b06a50" opacity=".2" />
            <circle r="7" fill={spec.type === 'bump' ? '#f0c3a2' : 'url(#g-white-head)'} />
            <ellipse cx="-2.4" cy="-3" rx="2.2" ry="1.4" transform="rotate(-28 -2.4 -3)" fill="#fff" opacity=".95" />
          </g>
          {progress > 0 && pop < 0 && (
            <circle r={13.5 * s} fill="none" stroke="#3aa0ff" strokeWidth="2.6" strokeDasharray={`${progress * 84.8 * s} ${84.8 * s}`} transform="rotate(-90)" strokeLinecap="round" opacity=".95" />
          )}
          {ready}
        </g>
      );
    }
    case 'oil': {
      const rx = spec.rx ?? 30, ry = spec.ry ?? 16;
      const o = (1 - progress) * (pop >= 0 ? 1 - ease(pop) : 1);
      return (
        <g transform={at} opacity={o}>
          <ellipse rx={rx} ry={ry} fill="url(#g-oil)" />
          <ellipse cx={-rx * 0.28} cy={-ry * 0.22} rx={rx * 0.3} ry={Math.max(2.2, ry * 0.16)} fill="#fff" opacity=".7" transform={`rotate(-8 ${-rx * 0.28} ${-ry * 0.22})`} />
          <ellipse cx={rx * 0.3} cy={ry * 0.25} rx={rx * 0.14} ry={Math.max(1.4, ry * 0.08)} fill="#fff" opacity=".55" />
          <path d={`M${rx * 0.4},${-ry * 0.55} l1.6,-4.4 l1.6,4.4 l4.4,1.6 l-4.4,1.6 l-1.6,4.4 l-1.6,-4.4 l-4.4,-1.6z`} fill="#fff" className="twinkle" />
          {glow && pop < 0 && <ellipse className="ready-ring" rx={rx + 5} ry={ry + 5} fill="none" stroke="#5cf08f" strokeWidth="2" />}
        </g>
      );
    }
    case 'redness': {
      const rx = spec.rx ?? 28, ry = spec.ry ?? 20;
      const o = (1 - progress) * (pop >= 0 ? 1 - ease(pop) : 1);
      return (
        <g transform={at} opacity={o}>
          <ellipse rx={rx} ry={ry} fill="url(#g-redness)" />
          <ellipse cx={rx * 0.22} cy={-ry * 0.12} rx={rx * 0.55} ry={ry * 0.5} fill="url(#g-redness)" />
          <ellipse cx={-rx * 0.3} cy={ry * 0.2} rx={rx * 0.35} ry={ry * 0.35} fill="url(#g-redness)" />
          {glow && pop < 0 && <ellipse className="ready-ring" rx={rx + 4} ry={ry + 4} fill="none" stroke="#5cf08f" strokeWidth="2" />}
        </g>
      );
    }
  }
}
