import doctor from '../assets/doctor.webp';
import { useGame } from '../context';
import { ClinicBackground, TopBar } from '../components/common';

export function Credits() {
  const { t, go } = useGame();
  return (
    <div className="page">
      <ClinicBackground />
      <TopBar title={t('credits.title')} onBack={() => go({ name: 'menu' })} />
      <div className="page-body narrow">
        <div className="panel credits">
          <img src={doctor} alt="" draggable={false} className="credits-doc" />
          <div className="logo-main small" dir="ltr"><span>PIMPLE</span> <span>CLINIC</span></div>
          <p>{t('credits.body')}</p>
          <dl>
            <dt>{t('credits.design')}</dt><dd>PIMPLE CLINIC</dd>
            <dt>{t('credits.code')}</dt><dd>React · TypeScript · Vite</dd>
            <dt>{t('credits.sound')}</dt><dd>Web Audio</dd>
          </dl>
          <p className="thanks">{t('credits.thanks')}</p>
        </div>
      </div>
    </div>
  );
}
