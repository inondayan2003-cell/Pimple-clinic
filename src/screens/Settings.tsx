import { useState } from 'react';
import { useGame } from '../context';
import { Btn, ClinicBackground, Modal, TopBar } from '../components/common';
import { LANGUAGES, type Lang } from '../localization';
import { resetSave } from '../game/save';

export function Settings() {
  const { t, go, save, update } = useGame();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const Toggle = ({ on, set }: { on: boolean; set: (v: boolean) => void }) => (
    <div className="seg">
      <button className={on ? 'on' : ''} onClick={() => set(true)}>{t('settings.on')}</button>
      <button className={!on ? 'on' : ''} onClick={() => set(false)}>{t('settings.off')}</button>
    </div>
  );
  return (
    <div className="page">
      <ClinicBackground />
      <TopBar title={t('settings.title')} onBack={() => go({ name: 'menu' })} />
      <div className="page-body narrow">
        <div className="panel">
          <div className="set-row">
            <span>{t('settings.language')}</span>
            <div className="seg">
              {(Object.keys(LANGUAGES) as Lang[]).map((l) => (
                <button key={l} className={save.lang === l ? 'on' : ''} onClick={() => update((s) => ({ ...s, lang: l }))}>{LANGUAGES[l].label}</button>
              ))}
            </div>
          </div>
          <div className="set-row"><span>{t('settings.sound')}</span><Toggle on={save.sound} set={(v) => update((s) => ({ ...s, sound: v }))} /></div>
          <div className="set-row"><span>{t('settings.music')}</span><Toggle on={save.music} set={(v) => update((s) => ({ ...s, music: v }))} /></div>
          <div className="set-row">
            <Btn variant="pink" small onClick={() => setConfirm(true)}>{t('settings.reset')}</Btn>
            {done && <span className="ok-note">{t('settings.resetDone')}</span>}
          </div>
        </div>
      </div>
      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <p className="modal-text">{t('settings.resetConfirm')}</p>
          <div className="modal-buttons">
            <Btn variant="pink" onClick={() => { update((s) => resetSave({ lang: s.lang, sound: s.sound, music: s.music })); setConfirm(false); setDone(true); }}>{t('common.yes')}</Btn>
            <Btn variant="white" onClick={() => setConfirm(false)}>{t('common.no')}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
