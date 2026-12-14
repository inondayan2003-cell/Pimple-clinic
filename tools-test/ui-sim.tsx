import { JSDOM } from 'jsdom';
const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', { pretendToBeVisual: true, url: 'https://example.test/' });
const g = globalThis as any;
for (const k of ['window', 'document', 'navigator', 'localStorage', 'HTMLElement', 'Element', 'SVGElement', 'Node', 'MutationObserver', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'MouseEvent', 'Event'])
  try { g[k] = (dom.window as any)[k]; } catch { Object.defineProperty(g, k, { value: (dom.window as any)[k], configurable: true }); }
g.IS_REACT_ACT_ENVIRONMENT = false;
class P { x: number; y: number; constructor(x = 0, y = 0) { this.x = x; this.y = y; } matrixTransform() { return this; } }
g.DOMPoint = P; (dom.window as any).DOMPoint = P;
const W = dom.window as any;
W.SVGElement.prototype.getScreenCTM = function () { return { inverse() { return this; } }; };
W.Element.prototype.setPointerCapture = function () {};
W.Element.prototype.releasePointerCapture = function () {};
const errors: string[] = [];
W.addEventListener('error', (e: any) => errors.push(String(e.message)));
const origErr = console.error; console.error = (...a: any[]) => { errors.push(a.map(String).join(' ')); origErr(...a); };

const { createRoot } = await import('react-dom/client');
const { App } = await import('../src/App');
const { LEVELS } = await import('../src/data/levels');
const { ZONES, zoneSamples } = await import('../src/data/zones');
const { PATIENTS } = await import('../src/data/patients');
const { PIMPLE_TYPES } = await import('../src/data/pimpleTypes');
const { CREAMS } = await import('../src/data/creams');
const { TOOLS } = await import('../src/data/tools');
const { translate } = await import('../src/localization');

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[];
const text = () => document.body.textContent || '';
function btn(label: string) {
  const b = $$('button').find((x) => (x.textContent || '').includes(label));
  if (!b) throw new Error('button not found: ' + label + ' | screen: ' + text().slice(0, 200));
  return b;
}
const click = async (el: HTMLElement) => { el.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(30); };
/** face units -> screen point, through the camera transform the room renders */
function toScreen(x: number, y: number) {
  const g = document.querySelector('[id^="scene-"]');
  const m = g?.getAttribute('transform')?.match(/translate\(([-\d.e]+) ([-\d.e]+)\) scale\(([-\d.e]+)\) translate\(([-\d.e]+) ([-\d.e]+)\)/);
  if (!m) return { x, y };
  const [cx, cy, s, nx, ny] = m.slice(1).map(Number);
  return { x: (x + nx) * s + cx, y: (y + ny) * s + cy };
}
function ptr(el: Element, type: string, x = 0, y = 0, buttons = 1, id = 1, screen = false) {
  if (el.tagName.toLowerCase() === 'svg' && !screen) ({ x, y } = toScreen(x, y));
  const ev = new W.MouseEvent(type, { bubbles: true, clientX: x, clientY: y, buttons });
  Object.defineProperty(ev, 'pointerId', { value: id }); Object.defineProperty(ev, 'pointerType', { value: 'touch' });
  el.dispatchEvent(ev);
}
let checks = 0; const ok = (c: boolean, m: string) => { checks++; if (!c) { console.log('FAIL:', m); process.exitCode = 1; } };
const he = (k: string, p?: any) => translate('he', k, p);

createRoot(document.getElementById('root')!).render(<App />);
await sleep(100);
ok(text().includes('PIMPLE') && text().includes(he('menu.play')), 'main menu renders');
for (const k of ['menu.play', 'menu.levels', 'menu.settings', 'menu.credits']) ok(!!btn(he(k)), 'menu button ' + k);

await click(btn(he('menu.levels')));
ok($$('.level-card').length === 5, '5 level cards');
ok($$('.level-card[disabled]').length === 4, 'levels 2-5 locked at start');
await click(btn(he('common.back')));

await click(btn(he('menu.settings')));
await click(btn('English'));
ok(document.documentElement.dir === 'ltr' && text().includes('Settings'), 'switch to English (LTR)');
await click(btn('עברית'));
ok(document.documentElement.dir === 'rtl', 'back to Hebrew RTL');
await click(btn(he('settings.off')));
await click(btn(he('common.back')));
await click(btn(he('menu.credits')));
ok(text().includes(he('credits.thanks')), 'credits screen');
await click(btn(he('common.back')));

async function playLevel(id: number) {
  const lv = LEVELS.find((l) => l.id === id)!;
  ok(text().includes(he('hud.start')), `L${id} intro modal`);
  await click(btn(he('hud.start')));
  const svg = $('.face-svg')!;
  const tray = (name: string) => $$('.tray-item').find((b) => b.textContent === name)!;
  const select = async (name: string) => { const b = tray(name); ok(!!b, 'tray item ' + name); ptr(b, 'pointerdown'); ptr(b, 'pointerup'); await sleep(20); ok(b.classList.contains('sel'), 'selected ' + name); };
  // wrong first: tool before cream -> doctor explains
  const p0 = lv.pimples[0]; const d0 = PIMPLE_TYPES[p0.type];
  await select(he(TOOLS[d0.tool].nameKey));
  ptr(svg, 'pointerdown', p0.x, p0.y); await sleep(40);
  ok(!!$('.loupe'), `L${id} magnifier shows while the finger is down`);
  ptr(svg, 'pointerup', p0.x, p0.y, 0); await sleep(500);
  ok(!!$('.zoom-out'), `L${id} touching a zone zooms in`);
  ok(!$('.loupe'), `L${id} magnifier hides on release`);
  ok($('.doc-tip')!.textContent!.includes(he(CREAMS[d0.cream].nameKey)), `L${id} hint names the needed cream`);
  // creams
  const needed = new Map<string, Set<string>>();
  for (const p of lv.pimples) { const d = PIMPLE_TYPES[p.type]; if (!needed.has(p.zone)) needed.set(p.zone, new Set()); needed.get(p.zone)!.add(d.cream); }
  for (const [zone, creams] of needed) for (const c of creams) {
    await select(he(CREAMS[c as keyof typeof CREAMS].nameKey));
    const pts = zoneSamples((PATIENTS[lv.patient].zones as any)[zone] ?? ZONES[zone as keyof typeof ZONES]);
    ptr(svg, 'pointerdown', pts[0].x, pts[0].y);
    for (const p of pts) ptr(svg, 'pointermove', p.x, p.y);
    ptr(svg, 'pointerup', 0, 0, 0);
    await sleep(20);
  }
  ok($$('.timer-badge').length > 0, `L${id} cream timers visible`);
  await sleep(4600);
  ok($$('.timer-badge').length === 0, `L${id} timers finished`);
  for (const p of lv.pimples) {
    const d = PIMPLE_TYPES[p.type];
    if (d.action === 'squeeze') {
      // rails show; one finger alone explains, two fingers pushed together three times lift it out
      await sleep(20);
      ok($$('.rails').length > 0, `L${id} finger rails show for the squeeze spot`);
      ok($$('.rail-chev').length === 6, `L${id} moving arrows on both rails`);
      const c = toScreen(p.x, p.y);
      const at = (dx: number, id2: number, type: string) => ptr(svg, type, c.x + dx, c.y, type === 'pointerup' ? 0 : 1, id2, true);
      at(86, 7, 'pointerdown'); at(86, 7, 'pointerup'); await sleep(20);
      ok($('.doc-tip')!.textContent!.includes(he('tip.squeezeTwo')), `L${id} one finger: asks for two`);
      at(86, 7, 'pointerdown'); at(-86, 8, 'pointerdown');
      for (let push = 0; push < 3; push++) {
        for (const dx of [70, 50, 34]) { at(dx, 7, 'pointermove'); at(-dx, 8, 'pointermove'); }
        await sleep(10);
        if (push < 2) ok($$('.rails').length > 0, `L${id} spot still there after push ${push + 1}`);
        for (const dx of [50, 86]) { at(dx, 7, 'pointermove'); at(-dx, 8, 'pointermove'); }
      }
      at(86, 7, 'pointerup'); at(-86, 8, 'pointerup');
      await sleep(40);
      ok($$('.rails').length === 0, `L${id} rails gone after three pushes`);
      continue;
    }
    await select(he(TOOLS[d.tool].nameKey));
    const hp = p.hp ?? 1;
    if (d.action === 'tap') for (let i = 0; i < hp; i++) { ptr(svg, 'pointerdown', p.x, p.y); ptr(svg, 'pointerup', p.x, p.y, 0); await sleep(10); }
    else if (d.action === 'hold') { ptr(svg, 'pointerdown', p.x, p.y); await sleep(1100); ptr(svg, 'pointerup', p.x, p.y, 0); }
    else { ptr(svg, 'pointerdown', p.x, p.y); for (let k = 0; k < 60; k++) ptr(svg, 'pointermove', p.x + (k % 2 ? 20 : -20), p.y + (k % 3) * 3); ptr(svg, 'pointerup', p.x, p.y, 0); }
    await sleep(40);
  }
  await sleep(700);
  ok(text().includes(`${lv.pimples.length}/${lv.pimples.length}`), `L${id} all pimples counted`);
  ok($('.tray-item.pulse') !== null, `L${id} towel pulses in wipe phase`);
  await select(he('tool.towel'));
  for (let pass = 0; pass < 4; pass++) for (const zone of needed.keys()) {
    const pts = zoneSamples((PATIENTS[lv.patient].zones as any)[zone] ?? ZONES[zone as keyof typeof ZONES]);
    ptr(svg, 'pointerdown', pts[0].x, pts[0].y); for (const p of pts) ptr(svg, 'pointermove', p.x, p.y); ptr(svg, 'pointerup', 0, 0, 0);
  }
  await sleep(2800);
  ok(text().includes(he('results.title')), `L${id} results screen`);
}

await click(btn(he('menu.play')));
await playLevel(1);
const saved = JSON.parse(localStorage.getItem('pimpleClinic.save.v1') || '{}');
ok(saved.coins > 0 && saved.unlocked === 2 && saved.stars[1] >= 1, 'progress saved: ' + JSON.stringify({ c: saved.coins, u: saved.unlocked, s: saved.stars }));
ok(text().includes(he('results.newUnlock', { n: 2 })), 'unlock note');
const range = $('.ba-range') as HTMLInputElement; ok(!!range, 'before/after slider');
for (let n = 2; n <= 5; n++) { await sleep(900); await click(btn(he('results.next'))); await playLevel(n); }
ok(text().includes(he('results.worldDone')), 'world complete message');
await click(btn(he('results.menu')));
ok($$('.level-card[disabled]').length === 0, 'all levels unlocked');
await click(btn(he('common.back')));
ok(text().includes(he('menu.continueLevel', { n: 5 })), 'continue button shows');
// pause menu
await click(btn(he('menu.continueLevel', { n: 5 })));
await click(btn(he('hud.start')));
await click($('.pause-btn')!);
ok(text().includes(he('hud.resume')), 'pause menu');
await click(btn(he('hud.quit')));
ok($$('.level-card').length === 5, 'quit to level select');
const realErrors = errors.filter((e) => !/Not implemented|act\(/.test(e));
ok(realErrors.length === 0, 'no JS errors: ' + realErrors.slice(0, 3).join(' | '));
console.log(`${checks} checks, ${process.exitCode ? 'FAILURES' : 'all passed'}`);
process.exit(process.exitCode || 0);
