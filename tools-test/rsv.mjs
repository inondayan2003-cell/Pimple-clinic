import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync(process.argv[2], 'utf8');
const mode = process.argv[3] || '';
if (mode.includes('noloupe')) s = s.replace(/<g pointer-events="none" class="loupe">[\s\S]*?<\/g><circle[^>]*><circle[^>]*><\/g>/, '');
if (mode.includes('nofilter')) s = s.replace(/ filter="url\(#f-goo\)"/g, '');
writeFileSync(process.argv[2].replace('.svg', '.png'), new Resvg(s, { fitTo: { mode: 'width', value: 520 } }).render().asPng());
console.log('ok');
