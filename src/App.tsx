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

  // iPhone Safari: stop the page itself from panning or bouncing. A drag is only allowed
  // to scroll a real scroller (menus, level list, tray) that still has room to move.
  useEffect(() => {
    let startX = 0, startY = 0;
    const onStart = (e: TouchEvent) => { startX = e.touches[0]?.clientX ?? 0; startY = e.touches[0]?.clientY ?? 0; };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length > 1) { e.preventDefault(); return; }
      const t = e.touches[0]; if (!t) return;
      const dx = t.clientX - startX, dy = t.clientY - startY;
      const vertical = Math.abs(dy) >= Math.abs(dx);
      if (e.target instanceof HTMLInputElement) return; // native sliders keep working
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        if (el instanceof HTMLElement) {
          const cs = getComputedStyle(el);
          const oy = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
          const ox = cs.overflowX === 'auto' || cs.overflowX === 'scroll';
          if (vertical && oy && el.scrollHeight > el.clientHeight + 1) {
            const atTop = el.scrollTop <= 0, atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
            if ((dy > 0 && atTop) || (dy < 0 && atEnd)) break;
            return;
          }
          if (!vertical && ox && el.scrollWidth > el.clientWidth + 1) return;
        }
        el = el.parentElement;
      }
      if (e.cancelable) e.preventDefault();
    };
    const noGesture = (e: Event) => e.preventDefault();
    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('gesturestart', noGesture);
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('gesturestart', noGesture);
    };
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
