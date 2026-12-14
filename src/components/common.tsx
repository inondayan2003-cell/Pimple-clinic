import clinicRoom from '../assets/clinic-room.webp';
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
    <div className="clinic-bg clinic-photo" aria-hidden="true">
      <img src={clinicRoom} alt="" draggable={false} />
    </div>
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
