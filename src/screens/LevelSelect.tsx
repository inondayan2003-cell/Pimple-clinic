import { useGame } from '../context';
import { ClinicBackground, Portrait, StarIcon, TopBar } from '../components/common';
import { LEVELS } from '../data/levels';
import { sfx } from '../game/audio';

export function LevelSelect() {
  const { t, go, save } = useGame();
  return (
    <div className="page">
      <ClinicBackground />
      <TopBar title={t('levels.title')} onBack={() => go({ name: 'menu' })} />
      <div className="page-body">
        <h2 className="world-title">{t('levels.world1')}</h2>
        <div className="level-grid">
          {LEVELS.map((lv) => {
            const locked = lv.id > save.unlocked;
            const stars = save.stars[lv.id] ?? 0;
            return (
              <button
                key={lv.id}
                className={`level-card ${locked ? 'locked' : ''} ${lv.special ? 'vip' : ''}`}
                disabled={locked}
                onClick={() => { sfx.select(); go({ name: 'play', level: lv.id, key: Date.now() }); }}
              >
                <div className="level-num">{lv.id}</div>
                {lv.special === 'vip' && <div className="vip-tag">VIP</div>}
                <Portrait patientId={lv.patient} expression={stars ? 'happy' : 'worried'} uid={`lv-${lv.id}`} className="level-face" />
                <div className="level-label">{t(lv.titleKey)}</div>
                <div className="level-stars">
                  {[0, 1, 2].map((i) => <StarIcon key={i} on={i < stars} size={22} />)}
                </div>
                {locked && (
                  <div className="lock">
                    <svg viewBox="0 0 32 32" width="40" height="40" aria-hidden="true"><rect x="6" y="14" width="20" height="15" rx="4" fill="#8b97b5" /><path d="M10,14 v-4 a6,6 0 0 1 12,0 v4" stroke="#8b97b5" strokeWidth="3.5" fill="none" /></svg>
                    <span>{t('levels.locked')}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <p className="more-soon">{t('levels.moreSoon')}</p>
      </div>
    </div>
  );
}
