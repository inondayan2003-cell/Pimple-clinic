// Tiny synthesized sound system (no audio files needed).
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let soundOn = true;
let musicOn = true;
let musicTimer: number | null = null;
let musicGain: GainNode | null = null;

function ac(): AudioContext | null {
  if (!ctx) {
    try {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
    } catch { return null; }
  }
  return ctx;
}

/** call from a user gesture */
export function unlockAudio() {
  const c = ac();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  if (musicOn && !musicTimer) startMusic();
}

export function setSound(on: boolean) { soundOn = on; }
export function setMusic(on: boolean) {
  musicOn = on;
  if (on) { if (ctx) startMusic(); } else stopMusic();
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; slide?: number; delay?: number; out?: AudioNode } = {}) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + (opts.delay || 0);
  const o = c.createOscillator(); const g = c.createGain();
  o.type = opts.type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opts.slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.3, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(opts.out || master);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur: number, opts: { vol?: number; freq?: number; q?: number; delay?: number; type?: BiquadFilterType } = {}) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + (opts.delay || 0);
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = opts.type || 'bandpass'; f.frequency.value = opts.freq || 1200; f.Q.value = opts.q || 1;
  const g = c.createGain(); g.gain.value = opts.vol ?? 0.3;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

export const sfx = {
  click() { if (soundOn) tone(660, 0.08, { type: 'triangle', vol: 0.18, slide: 1.4 }); },
  select() { if (soundOn) { tone(520, 0.07, { type: 'triangle', vol: 0.15 }); tone(780, 0.09, { type: 'triangle', vol: 0.12, delay: 0.05 }); } },
  squish() { if (soundOn) { noise(0.12, { vol: 0.12, freq: 700, q: 2 }); tone(220, 0.12, { vol: 0.08, slide: 0.7 }); } },
  pop() { if (soundOn) { tone(380, 0.12, { type: 'sine', vol: 0.45, slide: 2.6 }); noise(0.06, { vol: 0.15, freq: 2500, q: 3 }); } },
  pluck() { if (soundOn) { tone(900, 0.08, { type: 'square', vol: 0.08, slide: 1.8 }); tone(1300, 0.1, { vol: 0.2, delay: 0.04, slide: 1.5 }); } },
  suck() { if (soundOn) { tone(200, 0.35, { type: 'sawtooth', vol: 0.06, slide: 3 }); noise(0.3, { vol: 0.08, freq: 1800, q: 4 }); } },
  slurp() { if (soundOn) { tone(500, 0.18, { vol: 0.35, slide: 2.4 }); } },
  scrub() { if (soundOn) noise(0.07, { vol: 0.08, freq: 3000, q: 1.5 }); },
  dab() { if (soundOn) { noise(0.1, { vol: 0.1, freq: 900, q: 1 }); tone(700, 0.12, { vol: 0.12, slide: 1.3 }); } },
  wipe() { if (soundOn) noise(0.09, { vol: 0.07, freq: 1500, q: 0.7 }); },
  sparkle() { if (soundOn) [1568, 2093, 2637].forEach((f, i) => tone(f, 0.12, { vol: 0.08, delay: i * 0.05, type: 'triangle' })); },
  ready() { if (soundOn) { tone(784, 0.1, { vol: 0.15, type: 'triangle' }); tone(1175, 0.18, { vol: 0.15, type: 'triangle', delay: 0.08 }); } },
  error() { if (soundOn) { tone(180, 0.16, { type: 'square', vol: 0.08 }); tone(150, 0.2, { type: 'square', vol: 0.08, delay: 0.1 }); } },
  coin() { if (soundOn) { tone(988, 0.07, { type: 'square', vol: 0.07 }); tone(1319, 0.18, { type: 'square', vol: 0.07, delay: 0.07 }); } },
  star(i: number) { if (soundOn) tone([784, 988, 1175][i] || 1175, 0.25, { type: 'triangle', vol: 0.22 }); },
  unlock() { if (soundOn) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { vol: 0.15, delay: i * 0.07, type: 'triangle' })); },
  win() { if (soundOn) [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, { vol: 0.16, delay: i * 0.1, type: 'triangle' })); },
  voice(pitch: number, happy: boolean) {
    if (!soundOn) return;
    const base = 300 * pitch;
    if (happy) { tone(base, 0.09, { vol: 0.1, type: 'triangle', slide: 1.3 }); tone(base * 1.3, 0.12, { vol: 0.1, type: 'triangle', delay: 0.09, slide: 1.2 }); }
    else { tone(base * 1.2, 0.15, { vol: 0.1, type: 'triangle', slide: 0.6 }); }
  },
};

// Gentle background loop: a soft pentatonic arpeggio.
function startMusic() {
  const c = ac(); if (!c || !master || musicTimer) return;
  musicGain = c.createGain(); musicGain.gain.value = 0.05; musicGain.connect(master);
  const chords = [[261.6, 329.6, 392, 523.3], [220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.7, 392]];
  let step = 0;
  const tick = () => {
    if (!musicOn || !ctx || !musicGain) return;
    const ch = chords[Math.floor(step / 8) % chords.length];
    const note = ch[[0, 1, 2, 3, 2, 1, 2, 3][step % 8]];
    tone(note, 0.45, { type: 'sine', vol: 0.5, out: musicGain });
    if (step % 8 === 0) tone(ch[0] / 2, 1.6, { type: 'sine', vol: 0.4, out: musicGain });
    step++;
  };
  musicTimer = window.setInterval(tick, 240);
}
function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (musicGain) { try { musicGain.disconnect(); } catch { /* */ } musicGain = null; }
}
