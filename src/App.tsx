import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameCtx, type Screen } from './context';
import { loadSave, writeSave, type SaveData } from './game/save';
import { LANGUAGES, translate, type StringKey } from './localization';
import { GlobalDefs } from './components/ItemIcon';
import { MainMenu } from './screens/MainMenu';
import { LevelSelect } from './screens/LevelSelect';
import { TreatmentRoom } from './screens/TreatmentRoom';
import { Results } from './screens/Results';
import { Settings } from './screens/Settings';
import { Credits } from './screens/Credits';
import { setMusic, setSound, unlockAudio } from './game/audio';

export function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });

  const update = useCallback((fn: (s: SaveData) => SaveData) => {
    setSave((s) => { const n = fn(s); writeSave(n); return n; });
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = save.lang;
    el.dir = LANGUAGES[save.lang].dir;
  }, [save.lang]);
  useEffect(() => { setSound(save.sound); }, [save.sound]);
  useEffect(() => { setMusic(save.music); }, [save.music]);

  // browsers only allow audio after the first tap
  useEffect(() => {
    const h = () => unlockAudio();
    window.addEventListener('pointerdown', h);
    return () => window.removeEventListener('pointerdown', h);
  }, []);

  const ctx = useMemo(() => ({
    save,
    update,
    lang: save.lang,
    t: (k: StringKey | string, p?: Record<string, string | number>) => translate(save.lang, k, p),
    go: (s: Screen) => setScreen(s),
  }), [save, update]);

  return (
    <GameCtx.Provider value={ctx}>
      <GlobalDefs />
      <div className={`app screen-${screen.name}`}>
        {screen.name === 'menu' && <MainMenu />}
        {screen.name === 'levels' && <LevelSelect />}
        {screen.name === 'play' && <TreatmentRoom key={screen.key} levelId={screen.level} />}
        {screen.name === 'results' && <Results result={screen.result} unlocked={screen.unlocked} />}
        {screen.name === 'settings' && <Settings />}
        {screen.name === 'credits' && <Credits />}
      </div>
    </GameCtx.Provider>
  );
}
