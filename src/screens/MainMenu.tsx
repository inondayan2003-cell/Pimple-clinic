import doctor from '../assets/doctor.webp';
import { useGame } from '../context';
import { Btn, ClinicBackground, CoinBadge } from '../components/common';
import { PATIENTS } from '../data/patients';
import { LEVELS } from '../data/levels';
import { PimpleView } from '../characters/PimpleView';
import { LANGUAGES } from '../localization';

export function MainMenu() {
  const { t, go, save, update, lang } = useGame();
  const maxLevel = LEVELS.length;
  const cont = Math.min(save.unlocked, maxLevel);
  const started = Object.keys(save.stars).length > 0;
  const play = (n: number) => go({ name: 'play', level: n, key: Date.now() });
  const other = lang === 'he' ? 'en' : 'he';

  return (
    <div className="menu">
      <ClinicBackground />
      <div className="menu-top">
        <button className="lang-chip" onClick={() => update((s) => ({ ...s, lang: other }))}>{LANGUAGES[other].label}</button>
        <CoinBadge />
      </div>
      <div className="menu-hero">
        <div className="logo">
          <div className="logo-main" dir="ltr"><span>PIMPLE</span> <span>CLINIC</span></div>
          <div className="logo-sub">{t('app.subtitle')}</div>
          <div className="logo-slogan">{t('app.slogan')}</div>
        </div>
        <div className="menu-patient">
          <svg viewBox="20 20 360 470" className="head-bob" aria-hidden="true">
            <image href={PATIENTS.noam.face} width="400" height="520" />
            {LEVELS[0].pimples.map((p, i) => <PimpleView key={i} spec={p} />)}
          </svg>
          <img src={doctor} alt="" draggable={false} className="menu-doc" />
        </div>
      </div>
      <div className="menu-buttons">
        <Btn variant="green" className="big" onClick={() => play(started ? cont : 1)}>{t('menu.play')}</Btn>
        {started && (
          <Btn variant="blue" onClick={() => play(cont)}>{t('menu.continueLevel', { n: cont })}</Btn>
        )}
        <Btn variant="purple" onClick={() => go({ name: 'levels' })}>{t('menu.levels')}</Btn>
        <div className="menu-row">
          <Btn variant="white" onClick={() => go({ name: 'settings' })}>{t('menu.settings')}</Btn>
          <Btn variant="white" onClick={() => go({ name: 'credits' })}>{t('menu.credits')}</Btn>
        </div>
        <p className="menu-note">{t('menu.comingSoon')}</p>
      </div>
    </div>
  );
}
