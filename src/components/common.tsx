import React from 'react';
import { useGame } from '../context';
import { sfx } from '../game/audio';
import { PATIENTS } from '../data/patients';

export function Btn({ children, onClick, variant = 'blue', className = '', disabled, small, ...rest }: {
  children: React.ReactNode; onClick?: () => void; variant?: 'blue' | 'green' | 'pink' | 'white' | 'purple'; className?: string; disabled?: boolean; small?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>) {
  return (
    <button
      {...rest}
      disabled={disabled}
      className={`btn btn-${variant} ${small ? 'btn-small' : ''} ${className}`}
      onClick={() => { sfx.click(); onClick?.(); }}
    >
      {children}
    </button>
  );
}

export function CoinIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="url(#g-gold)" stroke="#d48a0c" strokeWidth="2" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#fff3c2" strokeWidth="2" opacity=".8" />
      <path d="M13,11 h6 v3 h-3 v7 h-3z" fill="#c97c06" />
    </svg>
  );
}

export function StarIcon({ on, size = 28, className = '' }: { on: boolean; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16,2.5 L20.2,11 L29.5,12.3 L22.7,18.8 L24.4,28 L16,23.6 L7.6,28 L9.3,18.8 L2.5,12.3 L11.8,11Z"
        fill={on ? 'url(#g-gold)' : '#d7deef'} stroke={on ? '#d48a0c' : '#b9c3da'} strokeWidth="2" strokeLinejoin="round" />
      {on && <path d="M11,12 L14,11" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" />}
    </svg>
  );
}

export function CoinBadge() {
  const { save, t } = useGame();
  return (
    <div className="coin-badge" aria-label={t('common.coins')}>
      <CoinIcon /> <b>{save.coins.toLocaleString()}</b>
    </div>
  );
}

export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useGame();
  return (
    <div className="topbar">
      <Btn variant="white" small onClick={onBack} aria-label={t('common.back')} className="back-btn">
        <span className="back-arrow" aria-hidden="true">➜</span> {t('common.back')}
      </Btn>
      <h1 className="topbar-title">{title}</h1>
      <CoinBadge />
    </div>
  );
}

/** A patient's painted portrait (expression props kept for callers; the art is one picture). */
export function Portrait({ patientId, className = '' }: { patientId: string; expression?: 'neutral' | 'happy' | 'worried' | 'joy'; className?: string; uid?: string }) {
  const p = PATIENTS[patientId];
  return <img src={p.portrait} alt="" draggable={false} className={`portrait ${className}`} />;
}

/** Soft clinic room drawn once, used behind every screen. */
export function ClinicBackground() {
  return (
    <svg className="clinic-bg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eaf4ff" />
          <stop offset="1" stopColor="#dfe3fb" />
        </linearGradient>
        <filter id="bg-blur"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <rect width="800" height="600" fill="url(#bg-wall)" />
      <rect x="0" y="430" width="800" height="170" fill="#d4dcf5" />
      <g filter="url(#bg-blur)" opacity=".85">
        <rect x="560" y="60" width="200" height="140" rx="14" fill="#ffffff" opacity=".7" />
        <rect x="580" y="78" width="70" height="104" rx="8" fill="#cfe8ff" />
        <rect x="660" y="78" width="80" height="104" rx="8" fill="#cfe8ff" />
        {[0, 1].map((r) => (
          <g key={r}>
            <rect x={30} y={120 + r * 110} width="220" height="10" rx="5" fill="#ffffff" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={44 + i * 40} y={120 + r * 110 - 30 - (i % 2) * 14} width="24" height={30 + (i % 2) * 14} rx="6"
                fill={['#8fd3ff', '#ffffff', '#b6a5ff', '#7fe0c4', '#ffb3cf'][(i + r) % 5]} />
            ))}
          </g>
        ))}
        <rect x="560" y="300" width="190" height="10" rx="5" fill="#ffffff" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={576 + i * 44} y={262 - (i % 2) * 10} width="26" height={38 + (i % 2) * 10} rx="6" fill={['#7fe0c4', '#ffffff', '#8fd3ff', '#ffb3cf'][i]} />)}
        <g transform="translate(720 360)">
          <rect x="-22" y="20" width="44" height="46" rx="8" fill="#ffffff" />
          {[-60, -30, 0, 30, 60].map((a, i) => <ellipse key={i} cx="0" cy="-10" rx="12" ry="40" fill={i % 2 ? '#5cc58a' : '#41a873'} transform={`rotate(${a} 0 20)`} />)}
        </g>
        <g transform="translate(80 380)">
          <rect x="-20" y="20" width="40" height="40" rx="8" fill="#ffffff" />
          {[-45, -15, 15, 45].map((a, i) => <ellipse key={i} cx="0" cy="-6" rx="10" ry="32" fill={i % 2 ? '#5cc58a' : '#41a873'} transform={`rotate(${a} 0 20)`} />)}
        </g>
      </g>
      <g className="bubbles">
        {[[120, 520, 14], [300, 560, 10], [520, 540, 18], [680, 580, 12], [420, 590, 8], [220, 600, 16]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} className={`bubble b${i}`} fill="#ffffff" opacity=".55" />
        ))}
      </g>
    </svg>
  );
}

/** Small in-page dialog (the artifact frame blocks window.confirm). */
export function Modal({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
