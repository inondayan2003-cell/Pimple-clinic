import { renderToStaticMarkup } from 'react-dom/server';
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { Face } from '../src/characters/Face';
import { PimpleView } from '../src/characters/PimpleView';
import { GlobalDefs, CreamIcon, ToolIcon } from '../src/components/ItemIcon';
import { PATIENTS } from '../src/data/patients';
import { LEVELS } from '../src/data/levels';
import { CREAMS } from '../src/data/creams';
import { TOOLS } from '../src/data/tools';

const expr = process.argv[2] as any || 'neutral';
const cells = LEVELS.map((lv, i) => {
  const face = renderToStaticMarkup(
    <Face patient={PATIENTS[lv.patient]} uid={'f' + i} chair blink={false} expression={expr}
      overlay={<g>{lv.pimples.map((p, k) => <PimpleView key={k} spec={p} />)}</g>} />);
  return face.replace('<svg ', `<svg x="${(i % 3) * 400}" y="${Math.floor(i / 3) * 520}" width="400" height="520" `);
});
cells.push(renderToStaticMarkup(<Face patient={PATIENTS.drLily} uid="dr" blink={false} expression="happy" />).replace('<svg ', `<svg x="800" y="520" width="400" height="520" `));
const defs = renderToStaticMarkup(<GlobalDefs />).replace(/<svg[^>]*>/, '').replace('</svg>', '');
const out = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1040" viewBox="0 0 1200 1040"><rect width="1200" height="1040" fill="#e6efff"/>${defs}${cells.join('')}</svg>`;
writeFileSync('/tmp/shots/faces.svg', out);
writeFileSync('/tmp/shots/faces-' + expr + '.png', new Resvg(out, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());

const items = [...Object.keys(CREAMS).map((id) => <CreamIcon id={id as any} />), ...Object.keys(TOOLS).map((id) => <ToolIcon id={id as any} />)];
const icons = items.map((el, i) => `<g transform="translate(${(i % 9) * 80 + 8} ${Math.floor(i / 9) * 80 + 8})"><rect width="64" height="64" rx="12" fill="#fff"/>${renderToStaticMarkup(el)}</g>`).join('');
const o2 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="170"><rect width="720" height="170" fill="#4b9cf0"/>${defs}${icons}</svg>`;
writeFileSync('/tmp/shots/icons.png', new Resvg(o2, { fitTo: { mode: 'width', value: 1080 } }).render().asPng());
console.log('ok');
