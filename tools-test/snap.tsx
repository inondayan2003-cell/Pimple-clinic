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
function ptr(el: Element, type: string, x = 0, y = 0, buttons = 1) {
  if (el.tagName.toLowerCase() === 'svg') ({ x, y } = toScreen(x, y));
  const ev = new W.MouseEvent(type, { bubbles: true, clientX: x, clientY: y, buttons });
  Object.defineProperty(ev, 'pointerId', { value: 1 }); Object.defineProperty(ev, 'pointerType', { value: 'touch' });
  el.dispatchEvent(ev);
}
let checks = 0; const ok = (c: boolean, m: string) => { checks++; if (!c) { console.log('FAIL:', m); process.exitCode = 1; } };
const he = (k: string, p?: any) => translate('he', k, p);


import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
mkdirSync('/tmp/shots', { recursive: true });
const pngData: Record<string, string> = {};
function dataFor(name: string) {
  if (!pngData[name]) {
    const out = `/tmp/shots/${name}.png`;
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('src/assets/${name}').save('${out}')`]);
    pngData[name] = 'data:image/png;base64,' + readFileSync(out).toString('base64');
  }
  return pngData[name];
}
function shot(file: string) {
  const svg = $('.face-svg')!.cloneNode(true) as SVGSVGElement;
  const defs = document.querySelector('svg[aria-hidden="true"] defs')!.outerHTML;
  let html = svg.outerHTML.replace(/href="([\w-]+\.webp)"/g, (_m, n) => `href="${dataFor(n)}"`);
  html = html.replace(/<svg([^>]*)>/, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="400" height="520"$1>${defs}`);
  html = html.replace(/<use href=/g, '<use xlink:href=');
  writeFileSync(`/tmp/shots/${file}.svg`, html);
  if (process.env.NORENDER) return;
  const png = new Resvg(html, { fitTo: { mode: 'width', value: 520 } }).render().asPng();
  writeFileSync(`/tmp/shots/${file}.png`, png);
}
createRoot(document.getElementById('root')!).render(<App />);
await sleep(80);
await click(btn(he('menu.play')));
await click(btn(he('hud.start')));
await sleep(100);
shot('l1-start');
const svg = $('.face-svg')!;
const sel = async (name: string) => { const b = $$('.tray-item').find((x) => x.textContent === name)!; ptr(b, 'pointerdown'); ptr(b, 'pointerup'); await sleep(30); };
await sel(he('cream.soften'));
const z = (PATIENTS.noam.zones as any).cheekL;
const pts = zoneSamples(z);
ptr(svg, 'pointerdown', pts[0].x, pts[0].y); await sleep(600);
for (const p of pts.slice(0, Math.floor(pts.length * 0.6))) ptr(svg, 'pointermove', p.x, p.y);
await sleep(300);
shot('l1-cream-zoom-loupe');
for (const p of pts) ptr(svg, 'pointermove', p.x, p.y);
ptr(svg, 'pointerup', 0, 0, 0);
await sleep(400);
shot('l1-cream-waiting');
await sleep(3300);
await sel(he('tool.extractor'));
ptr(svg, 'pointerdown', 101, 270); await sleep(700);
shot('l1-tool-zoom');
ptr(svg, 'pointerup', 101, 270, 0); await sleep(120);
shot('l1-pop');
process.exit(0);
