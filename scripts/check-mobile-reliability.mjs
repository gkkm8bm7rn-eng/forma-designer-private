import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const index=read('index.html');
const app=read('app.js');
const sw=read('sw.js');
const variants=read('variants.js');
const media=read('media-policy.js');
const cart=read('cart-feedback.js');
const version=sw.match(/SHELL_VERSION=["']([^"']+)["']/)?.[1];

assert.ok(version,'Service Worker cache must have a version');
for (const path of ['storefront.css','media-policy.js','variants.js','app.js','search-fallback.js','cart-feedback.js']) {
  assert.ok(index.includes(path+'?v='+version),'Asset version mismatch: '+path);
}
assert.match(app,/ASSET_BASE=new URL\('\.\/',document\.baseURI\)\.href/);
assert.ok(sw.includes("new URL('assets/',SCOPE).pathname"));
assert.match(cart,/new URL\('assets\/'.*document\.baseURI/);
// Runtime uses the immutable release on this storefront, never a remote shard.
const release=app.match(/\bDATA_BASE\s*=\s*['"]\.\/(data\/releases\/[\w-]+\/)['"]/)?.[1];
assert.ok(release,'Catalog must use a versioned local release');
assert.match(app,/fetch\(DATA_BASE\+'catalog-index\.json'/);
assert.match(app,/fetch\(DATA_BASE\+p\.detailShard/);
assert.match(sw,/new URL\('data\/releases\/',SCOPE\)/);
for(const source of [app,media])assert.doesNotMatch(source,/raw\.githubusercontent\.com\/gkkm8bm7rn-eng\/(?:tetopt|forma-designer-private)\/[^\s'"]+\/data\/(?:releases|details)\//);
assert.match(app,/list\.map\(\(product,index\)=>cardTemplate\(product,index\)\)/);
assert.match(variants,/firstScreenImage\?'eager':'lazy'/);
assert.ok(!sw.includes("'./data/catalog-index.json',"),'Catalog data should not be installed as shell assets');

const manifest=JSON.parse(sw.match(/const RESOURCES=(\[[\s\S]*?\]);/)?.[1]??'null');
assert.ok(Array.isArray(manifest),'Service Worker release manifest missing');
const resources=new Set(manifest.map(entry=>entry.url));
assert.equal(resources.size,manifest.length,'Duplicate Service Worker manifest entry');
for(const {url,sha256} of manifest){
  const filename=url.split('?')[0];
  assert.match(filename,/^(?:[\w.-]+\/)*[\w.-]+$/,'Manifest paths must be local');
  assert.ok(!filename.split('/').some(part=>part==='.'||part==='..'),'Manifest path cannot leave the storefront');
  const actual=createHash('sha256').update(readFileSync(join(root,filename))).digest('hex');
  assert.equal(actual,sha256,'Manifest checksum mismatch: '+filename);
}
if(index.includes('class="journal-entry"')){
  assert.ok(index.includes('journal/header.css?v='+version),'Journal header version mismatch');
  assert.ok(resources.has('journal/header.css?v='+version),'Journal header must be cached with its matching shell');
}
for(const name of ['catalog-index.json','catalog-routing.json','category-assignments.json']){
  assert.ok(resources.has(release+name),'Service Worker release mismatch: '+name);
  assert.ok(existsSync(join(root,release,name)),name+' missing from active release');
}
const catalog=JSON.parse(read(release+'catalog-index.json'));
assert.ok(catalog.products.length>500,'Catalog unexpectedly small');
for(const p of catalog.products.slice(0,12)){
  assert.match(p.detailShard,/^details\/[\w-]+\.json$/,p.id+' has an invalid detail path');
  assert.ok(resources.has(release+p.detailShard),p.id+' detail shard is absent from the Service Worker release');
  assert.ok(existsSync(join(root,release,p.detailShard)),p.id+' detail shard missing');
  const image=p.variants[0]?.primaryImage;
  if(image?.startsWith('assets/'))assert.ok(existsSync(join(root,image)),p.id+' primary photo missing');
}
assert.equal(new URL('assets/products/1709/01.webp','https://gkkm8bm7rn-eng.github.io/forma-designer-private/').pathname,'/forma-designer-private/assets/products/1709/01.webp');
assert.equal(new URL('assets/products/1709/01.webp','https://forma.example/').pathname,'/assets/products/1709/01.webp');
console.log('PASS: version synchronization, safe paths, local photos, first-screen images and unchanged catalog structure');
