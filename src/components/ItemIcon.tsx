import type { CreamId } from '../data/creams';
import { CREAMS } from '../data/creams';
import type { ToolId } from '../data/tools';
import imgLoop from '../assets/tool-loop.webp';
import imgTweezers from '../assets/tool-tweezers.webp';
import imgVacuum from '../assets/tool-vacuum.webp';
import imgCotton from '../assets/tool-cotton.webp';

/** Painted tool cut-outs (64 x 64 box, working end at the top-left). */
const TOOL_ART: Partial<Record<ToolId, string>> = {
  extractor: imgTweezers, tweezers: imgTweezers, blackhead: imgLoop, vacuum: imgVacuum, cotton: imgCotton,
};

/** Shared gradients used by every icon (rendered once at the app root). */
export function GlobalDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="g-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f7fb" />
          <stop offset="0.45" stopColor="#aeb8c6" />
          <stop offset="0.55" stopColor="#dfe5ee" />
          <stop offset="1" stopColor="#7e8a9a" />
        </linearGradient>
        <linearGradient id="g-white" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe6f3" />
        </linearGradient>
        <linearGradient id="g-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fc3ff" />
          <stop offset="1" stopColor="#2a74d4" />
        </linearGradient>
        <radialGradient id="g-gold" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff2b0" />
          <stop offset="0.6" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#e09a12" />
        </radialGradient>
        <radialGradient id="g-red" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffc7b8" />
          <stop offset="0.35" stopColor="#f77a6c" />
          <stop offset="0.78" stopColor="#d9444a" />
          <stop offset="1" stopColor="#b8323c" />
        </radialGradient>
        <radialGradient id="g-pus" cx="40%" cy="35%" r="65%">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.6" stopColor="#fbe7a6" />
          <stop offset="1" stopColor="#f0c86f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-white-head" cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#fff6dc" />
          <stop offset="0.85" stopColor="#f4d9a0" />
          <stop offset="1" stopColor="#e2b48a" />
        </radialGradient>
        <radialGradient id="g-red-halo">
          <stop offset="0" stopColor="#e5584f" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#ec6c60" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f08070" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-black">
          <stop offset="0" stopColor="#1f1510" />
          <stop offset="0.55" stopColor="#3b2a20" />
          <stop offset="0.8" stopColor="#6a4a38" stopOpacity="0.6" />
          <stop offset="1" stopColor="#8a5c45" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-redness">
          <stop offset="0" stopColor="#e9465a" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#f0687a" stopOpacity="0.26" />
          <stop offset="1" stopColor="#f0687a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-oil" cx="42%" cy="38%" r="65%">
          <stop offset="0" stopColor="#fffbe6" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#fff1b8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffe28a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-mark">
          <stop offset="0" stopColor="#ee7d74" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ee7d74" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-soft-white">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id="f-goo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}

export function CreamIcon({ id }: { id: CreamId }) {
  const c = CREAMS[id];
  switch (c.pack) {
    case 'tube':
      return (
        <g transform="rotate(-38 32 32)">
          <path d="M21,10 L43,10 L41,46 Q32,51 23,46Z" fill="url(#g-white)" stroke="#c7d2e6" strokeWidth="1.2" />
          <rect x="20" y="7" width="24" height="6" rx="1.5" fill={c.color} />
          <path d="M22,24 L42,24 L41,36 L23,36Z" fill={c.color} />
          <path d="M30,27 h4 v3 h3 v3 h-3 v3 h-4 v-3 h-3 v-3 h3Z" fill="#fff" transform="translate(0,-1) scale(1)" />
          <rect x="26" y="47" width="12" height="11" rx="3" fill={c.color} stroke="#ffffff" strokeOpacity=".5" />
          <path d="M25,14 L24,44" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
        </g>
      );
    case 'jar':
      return (
        <g>
          <rect x="12" y="28" width="40" height="26" rx="9" fill="url(#g-white)" stroke="#c7d2e6" strokeWidth="1.2" />
          <rect x="12" y="36" width="40" height="10" fill={c.color} />
          <rect x="14" y="18" width="36" height="12" rx="4" fill={c.color} />
          <rect x="16" y="20" width="32" height="3" rx="1.5" fill="#fff" opacity=".6" />
          <path d="M22,14 Q32,4 42,14 Q32,18 22,14Z" fill={c.shine} stroke={c.color} strokeWidth="1" />
        </g>
      );
    case 'pump':
      return (
        <g>
          <rect x="20" y="26" width="24" height="32" rx="8" fill={c.color} />
          <rect x="23" y="34" width="18" height="12" rx="3" fill="#fff" opacity=".85" />
          <circle cx="32" cy="40" r="3" fill={c.color} />
          <rect x="28" y="16" width="8" height="11" fill="#e8edf6" stroke="#c7d2e6" />
          <path d="M24,12 L44,12 L44,17 L24,17Z" fill="#e8edf6" stroke="#c7d2e6" />
          <path d="M44,14 L52,14" stroke="#c7d2e6" strokeWidth="3" strokeLinecap="round" />
          <path d="M24,30 L24,52" stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />
        </g>
      );
    case 'dropper':
      return (
        <g>
          <rect x="18" y="28" width="28" height="30" rx="8" fill={c.color} />
          <rect x="22" y="36" width="20" height="12" rx="3" fill="#fff" opacity=".8" />
          <rect x="26" y="20" width="12" height="9" rx="2" fill="#2b2f3a" />
          <ellipse cx="32" cy="14" rx="7" ry="9" fill="#2b2f3a" />
          <path d="M22,32 L22,52" stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />
        </g>
      );
  }
}

export function ToolIcon({ id }: { id: ToolId }) {
  const art = TOOL_ART[id];
  if (art) return <image href={art} x="0" y="0" width="64" height="64" />;
  switch (id) {
    case 'extractor':
      return (
        <g>
          <path d="M18,18 L54,54" stroke="url(#g-metal)" strokeWidth="6" strokeLinecap="round" />
          <path d="M18,18 L54,54" stroke="#7e8a9a" strokeWidth="1" strokeLinecap="round" opacity=".5" />
          <circle cx="13" cy="13" r="7" fill="none" stroke="url(#g-metal)" strokeWidth="3.5" />
          <rect x="34" y="31" width="10" height="16" rx="3" transform="rotate(-45 39 39)" fill="#6fc3ff" />
        </g>
      );
    case 'blackhead':
      return (
        <g>
          <path d="M15,15 L52,52" stroke="url(#g-metal)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4.5" fill="none" stroke="#9aa6b6" strokeWidth="3" />
          <circle cx="54" cy="54" r="6" fill="none" stroke="#9aa6b6" strokeWidth="3" />
          <rect x="28" y="25" width="8" height="18" rx="3" transform="rotate(-45 32 34)" fill="#ff8fb8" />
        </g>
      );
    case 'tweezers':
      return (
        <g>
          <path d="M12,12 L52,46 L56,52 L46,56 Z" fill="url(#g-metal)" stroke="#7e8a9a" strokeWidth="1" />
          <path d="M12,12 L46,56" stroke="#7e8a9a" strokeWidth="1.5" />
        </g>
      );
    case 'brush':
      return (
        <g>
          <path d="M30,30 L56,56" stroke="#ff8fb8" strokeWidth="9" strokeLinecap="round" />
          <circle cx="22" cy="22" r="16" fill="#ffffff" stroke="#c7d2e6" strokeWidth="2" />
          <circle cx="22" cy="22" r="12" fill="#c9e8ff" />
          {[[16, 17], [22, 14], [28, 17], [15, 24], [22, 22], [29, 24], [18, 30], [26, 30]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#6fb4ef" />
          ))}
        </g>
      );
    case 'cotton':
      return (
        <g>
          <ellipse cx="33" cy="36" rx="22" ry="20" fill="#b9c6de" opacity=".5" />
          <circle cx="32" cy="32" r="22" fill="#fdfdff" stroke="#b9c6de" strokeWidth="2" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#d6deee" strokeWidth="3" strokeDasharray="3 4" />
          <circle cx="26" cy="26" r="5" fill="#f6f8fc" />
        </g>
      );
    case 'vacuum':
      return (
        <g>
          <path d="M24,24 L54,54" stroke="url(#g-white)" strokeWidth="14" strokeLinecap="round" />
          <path d="M24,24 L54,54" stroke="#c7d2e6" strokeWidth="14" strokeLinecap="round" opacity=".25" />
          <path d="M14,14 L26,26" stroke="url(#g-blue)" strokeWidth="11" strokeLinecap="round" />
          <circle cx="13" cy="13" r="5" fill="#1c5fb8" />
          <circle cx="40" cy="40" r="3.5" fill="#2a74d4" />
        </g>
      );
    case 'electric':
      return (
        <g>
          <path d="M22,22 L52,52" stroke="#b28dff" strokeWidth="14" strokeLinecap="round" />
          <path d="M12,12 L22,22" stroke="url(#g-metal)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="12" cy="12" r="5" fill="#fff36b" />
          <circle cx="38" cy="38" r="3" fill="#fff" />
        </g>
      );
    case 'towel':
      return (
        <g>
          <rect x="10" y="16" width="44" height="34" rx="8" fill="#9fd4ff" />
          <rect x="10" y="16" width="44" height="12" rx="6" fill="#c6e6ff" />
          <path d="M10,38 L54,38 M10,43 L54,43" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M16,20 Q32,14 48,20" stroke="#fff" strokeWidth="2" fill="none" opacity=".7" />
        </g>
      );
    case 'steamer':
      return (
        <g>
          <rect x="18" y="30" width="30" height="26" rx="8" fill="url(#g-white)" stroke="#c7d2e6" />
          <path d="M33,30 C33,20 22,20 14,14" stroke="#9aa6b6" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M10,8 q4,4 0,8 M16,6 q4,4 0,8" stroke="#bfe3ff" strokeWidth="2.5" fill="none" />
        </g>
      );
    case 'fingers':
      // two fingertips pushing towards a black dot
      return (
        <g>
          <circle cx="32" cy="32" r="6" fill="url(#g-black)" />
          {[1, -1].map((k) => (
            <g key={k} transform={k < 0 ? 'translate(64 0) scale(-1 1)' : undefined}>
              <path d="M0,25 h8 a9,9 0 0 1 0,18 h-8 z" fill="#f6c6a8" stroke="#c98d6c" strokeWidth="1.5" />
              <path d="M7,28 a6,6 0 0 1 0,12 h-3 v-12 z" fill="#ffffff" opacity=".85" />
              <path d="M19.5,29.5 l4,4.5 l-4,4.5" fill="none" stroke="#3a8ee6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      );
    case 'disinfect':
      return (
        <g>
          <rect x="22" y="24" width="22" height="32" rx="6" fill="#7fe0c4" />
          <rect x="26" y="34" width="14" height="12" rx="2" fill="#fff" />
          <path d="M31,36 h4 v3 h3 v4 h-3 v3 h-4 v-3 h-3 v-4 h3Z" fill="#2fbf8f" transform="translate(0,-1)" />
          <rect x="26" y="14" width="12" height="11" rx="2" fill="#e8edf6" stroke="#c7d2e6" />
          <path d="M26,16 L14,14" stroke="#c7d2e6" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
  }
}
