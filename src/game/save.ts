import type { Lang } from '../localization';

export interface SaveData {
  version: 1;
  unlocked: number; // highest level that can be played
  lastLevel: number;
  coins: number;
  stars: Record<number, number>;
  best: Record<number, number>; // best score per level
  lang: Lang;
  sound: boolean;
  music: boolean;
  stats: { treated: number; perfect: number };
}

const KEY = 'pimpleClinic.save.v1';

export function defaultSave(): SaveData {
  return { version: 1, unlocked: 1, lastLevel: 1, coins: 0, stars: {}, best: {}, lang: 'he', sound: true, music: true, stats: { treated: 0, perfect: 0 } };
}

let memory: SaveData | null = null;

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.version === 1) return { ...defaultSave(), ...d, stats: { ...defaultSave().stats, ...(d.stats || {}) } };
    }
  } catch { /* storage unavailable */ }
  return memory ? { ...memory } : defaultSave();
}

export function writeSave(d: SaveData) {
  memory = d;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage unavailable: keep in memory */ }
}

export function resetSave(keep: Pick<SaveData, 'lang' | 'sound' | 'music'>): SaveData {
  const d = { ...defaultSave(), ...keep };
  writeSave(d);
  return d;
}
