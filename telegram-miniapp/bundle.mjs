import { readFile, writeFile } from 'node:fs/promises';
const all = Object.fromEntries(await Promise.all([
  ['telegram-miniapp.css','text/css; charset=utf-8'],
  ['telegram-miniapp.js','application/javascript; charset=utf-8'],
  ['catalog-loader.js','application/javascript; charset=utf-8']
].map(async ([name,type]) => [name,[await readFile(new URL(name,import.meta.url),'utf8'),type]])));
const template=(await readFile(new URL('template.mjs',import.meta.url),'utf8')).replace('export function generateTelegramPage','function generateTelegramPage');
const worker=(await readFile(new URL('worker.mjs',import.meta.url),'utf8')).replace(/^import .*\n/gm,'');
const shell=await readFile(new URL('catalog-shell.html',import.meta.url),'utf8');
await writeFile(new URL('dist-worker.mjs',import.meta.url),
'const ACCESSORIES = '+JSON.stringify(all)+';\nconst LIVE_SHELL = '+JSON.stringify(shell)+';\n'+template+'\n'+worker);
