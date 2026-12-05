'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const start=app.indexOf('function prepareSharedRouting('),end=app.indexOf('function migrateSharedReferences(',start);
assert(start>=0&&end>start);
const {prepareSharedRouting,resolveSharedRoute}=new Function(app.slice(start,end)+'\nreturn {prepareSharedRouting,resolveSharedRoute};')();
const models=[{id:'model-105',variants:[{sourceId:274},{sourceId:275}]},{id:'model-113',variants:[{sourceId:288}]},{id:'model-113a',variants:[{sourceId:20009}]},{id:'model-114a',variants:[{sourceId:1787},{sourceId:294}]},{id:'model-114b',variants:[{sourceId:1005}]},{id:'model-561',variants:[{sourceId:351},{sourceId:356},{sourceId:360},{sourceId:1801}]},{id:'model-126',variants:[{sourceId:350}]}];
const doc={schemaVersion:1,aliases:{1784:294,354:1801},movedLinks:{'model-106/274':'model-105','model-107/275':'model-105','model-113/20009':'model-113a','model-114b/1787':'model-114a','model-126/351':'model-561','model-126/356':'model-561','model-126/360':'model-561','model-126/354':'model-561'}};
const route=prepareSharedRouting(doc,models);
for(const [key,target] of Object.entries(doc.movedLinks)){
 const [old,sid]=key.split('/');
 assert.deepEqual(resolveSharedRoute(route,old,sid),{id:target,sourceId:Number(doc.aliases[sid]||sid)});
}
assert.deepEqual(resolveSharedRoute(route,'model-106',null),{id:'model-105',sourceId:null});
assert.deepEqual(resolveSharedRoute(route,'model-107',null),{id:'model-105',sourceId:null});
assert.deepEqual(resolveSharedRoute(route,'model-113',null),{id:'model-113',sourceId:null});
assert.deepEqual(resolveSharedRoute(route,'model-126',null),{id:'model-126',sourceId:null});
assert.equal(resolveSharedRoute(route,'model-113',999999),null);
assert.equal(resolveSharedRoute(route,'model-113',274),null);
assert.equal(resolveSharedRoute(route,'model-320',1420),null);
assert.throws(()=>prepareSharedRouting({...doc,aliases:{1784:999999}},models));
assert.throws(()=>prepareSharedRouting({...doc,movedLinks:{'model-106/274':'model-113'}},models));
assert.throws(()=>prepareSharedRouting(doc,[...models,models[0]]));
assert(app.includes("installSharedRouting(routing,d.products)")&&app.includes("migrateDecemberCartAliases();migrateSharedReferences();")&&app.includes("const route=resolveSharedRoute(sharedCatalogRouting,id,sourceId)"));
console.log('PASS: shared grouping links, cart aliases, retained models, no wrong-variant fallback, invalid routing blocked');
