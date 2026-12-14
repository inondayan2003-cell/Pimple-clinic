import { useEffect, useState, type CSSProperties } from 'react';
import { useGame } from '../context';
import { Btn, ClinicBackground, CoinIcon, StarIcon } from '../components/common';
import { PimpleView } from '../characters/PimpleView';
import { PATIENTS } from '../data/patients';
import { LEVELS } from '../data/levels';
import type { Result } from '../game/engine';
import { sfx } from '../game/audio';

export function Results({ result, unlocked }: { result: Result; unlocked: number | null }) {
  const { t, go } = useGame();
  const level = LEVELS.find((l) => l.id === result.levelId)!;
  const patient = PATIENTS[level.patient];
  const [shown, setShown] = useState(0);
  const [split, setSplit] = useState(50);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    for (let i = 0; i < result.stars; i++) timers.push(window.setTimeout(() => { setShown(i + 1); sfx.star(i); }, 450 + i * 380));
    const start = 450 + result.stars * 380;
    const steps = 12;
    for (let i = 1; i <= steps; i++) timers.push(window.setTimeout(() => { setCoins(Math.round((result.coins * i) / steps)); if (i % 3 === 0) sfx.coin(); }, start + i * 50));
    if (unlocked) timers.push(window.setTimeout(() => sfx.unlock(), start + 800));
    return () => timers.forEach(clearTimeout);
  }, [result, unlocked]);

  const next = LEVELS.find((l) => l.id === result.levelId + 1);
  const mm = `${Math.floor(result.time / 60)}:${String(result.time % 60).padStart(2, '0')}`;

  return (
    <div className="page results">
      <ClinicBackground />
      <div className="confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as CSSProperties} />)}</div>
      <div className="results-card">
        <h1 className="results-title">{t('results.title')}</h1>
        <div className="results-sub">{t('common.level', { n: level.id })} · {t(level.titleKey)}</div>
        <div className="big-stars">
          {[0, 1, 2].map((i) => <StarIcon key={i} on={i < shown} size={i === 1 ? 64 : 50} className={i < shown ? 'star-pop' : ''} />)}
        </div>
        <div className="rating">{t(`results.rating${result.stars}`)}</div>

        <div className="ba">
          <div className="ba-frame">
            <svg viewBox="30 40 340 420" className="ba-img" aria-hidden="true">
              <image href={patient.face} width="400" height="520" />
              {level.pimples.map((p, i) => <PimpleView key={i} spec={p} />)}
            </svg>
            <div className="ba-after" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
              <svg viewBox="30 40 340 420" className="ba-img" aria-hidden="true">
                <image href={patient.face} width="400" height="520" />
                <g className="sparkles">{[[120, 160], [290, 140], [300, 330], [100, 340]].map(([x, y], i) => <path key={i} d={`M${x},${y - 10} l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 l7,-3z`} fill="#fff" className="twinkle" style={{ animationDelay: `${i * 0.3}s` }} />)}</g>
              </svg>
            </div>
            <div className="ba-line" style={{ left: `${split}%` }}><span>⇆</span></div>
            <span className="ba-tag before" dir="auto">{t('results.before')}</span>
            <span className="ba-tag after" dir="auto">{t('results.after')}</span>
            <input className="ba-range" type="range" min={0} max={100} value={split} dir="ltr"
              aria-label={t('results.drag')} onChange={(e) => setSplit(Number(e.target.value))} />
          </div>
          <div className="ba-hint">{t('results.drag')}</div>
        </div>

        <div className="stats">
          <div><span>{t('results.actions')}</span><b>{result.actions}</b></div>
          <div><span>{t('results.mistakes')}</span><b>{result.mistakes}</b></div>
          <div><span>{t('results.time')}</span><b dir="ltr">{mm}</b></div>
          <div><span>{t('results.score')}</span><b>{result.score}</b></div>
          <div className="coins-row"><span>{t('results.coins')}</span><b><CoinIcon size={20} /> +{coins}</b></div>
        </div>
        {level.special === 'vip' && <div className="unlock-note vip">{t('results.vip')}</div>}
        {unlocked && <div className="unlock-note">{t('results.newUnlock', { n: unlocked })}</div>}
        {!next && <div className="unlock-note">{t('results.worldDone')}</div>}

        <div className="results-buttons">
          {next && <Btn variant="green" className="big" onClick={() => go({ name: 'play', level: next.id, key: Date.now() })}>{t('results.next')}</Btn>}
          <div className="menu-row">
            <Btn variant="blue" onClick={() => go({ name: 'play', level: level.id, key: Date.now() })}>{t('results.replay')}</Btn>
            <Btn variant="white" onClick={() => go({ name: 'levels' })}>{t('results.menu')}</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
