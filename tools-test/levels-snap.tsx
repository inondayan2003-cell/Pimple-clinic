import { renderToStaticMarkup } from 'react-dom/server';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { LEVELS } = await import('../src/data/levels');
const { PATIENTS } = await import('../src/data/patients');
const { PimpleView } = await import('../src/characters/PimpleView');
const { GlobalDefs, ToolIcon } = await import('../src/components/ItemIcon');
const { TOOLS } = await import('../src/data/tools');
mkdirSync('/tmp/shots', { recursive: true });
const png = (n: string) => { const o = `/tmp/shots/${n}.png`; execFileSync('python3', ['-c', `from PIL import Image; Image.open('src/assets/${n}').save('${o}')`]); return 'data:image/png;base64,' + readFileSync(o).toString('base64'); };
const defs = renderToStaticMarkup(<GlobalDefs />).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
for (const L of LEVELS) {
  const p = PATIENTS[L.patient];
  const t0 = L.pimples[0]; const tool = L.tools[L.id % 2 ? 0 : 1];
  const [tx, ty] = TOOLS[tool].tip;
  let body = renderToStaticMarkup(<g>{L.pimples.map((s, i) => <PimpleView key={i} spec={s} />)}
    {Object.values(p.zones).map((z: any, i) => z.ellipses.map((e: any, j: number) => <ellipse key={`${i}${j}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke="#0af" strokeDasharray="4 4" />))}
    <g transform={`translate(${t0.x - tx * 1.1} ${t0.y - ty * 1.1}) scale(1.1)`}><ToolIcon id={tool} /></g></g>);
  body = body.replace(/href="([\w-]+\.webp)"/g, (_m, n) => `href="${png(n)}"`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520">${defs}<image href="${png(p.face!.replace(/^.*\//, ''))}" width="400" height="520"/>${body}</svg>`;
  writeFileSync(`/tmp/shots/lv${L.id}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: 400 } }).render().asPng());
}
