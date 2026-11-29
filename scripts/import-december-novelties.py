#!/usr/bin/env python3
"""Build a guarded, reproducible December release from reviewed supplier photos.
Run on the isolated release branch; does not push or deploy.
"""
import collections, copy, hashlib, json, pathlib, re, shutil, sys
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]
PLAN=ROOT/'scripts/december-import-plan.jsonl'
BASE='8e36ec563e1e308eaaaa0c6a66b3c6710925041e'
SOURCE_SHA='c695b06283cf93838612a8463b589d178386221bbdbadfe27353ae19458c111b'
PLAN_SHA='b036f72ac8aeb086bc8f8c39ad014ca69f044899b251aad2585be43cbb98ca0e'
REVIEW=pathlib.Path(sys.argv[1]).resolve()
assert hashlib.sha256(PLAN.read_bytes()).hexdigest()==PLAN_SHA, 'Transcription or plan hash mismatch'
rows=[json.loads(line) for line in PLAN.read_text(encoding='utf-8').splitlines() if line.strip()]
assert len(rows)==len({r[0] for r in rows})==66
assert sum(bool(r[-1]) for r in rows)==59
assert sum(len(r[-1]) for r in rows)==227
missing={25761,25792,25799,25796,25765,25768,25763}
assert {r[0] for r in rows if not r[-1]}==missing
report=json.loads((REVIEW/'report.json').read_text(encoding='utf-8'))
assert report['requested']==66 and report['downloaded']==59 and report['images']==458
photo_report={int(r['article']):r for r in report['results']}
assert set(photo_report)=={r[0] for r in rows}
assert {a for a,r in photo_report.items() if not r['images']}==missing
DATA=ROOT/'data'
def load(p): return json.loads(p.read_text(encoding='utf-8'))
def save(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
idx=load(DATA/'catalog-index.json')
cats=load(DATA/'category-assignments.json')
labels=cats['categoryLabels']; assignment=cats['assignments']
shards={p.name:load(p) for p in (DATA/'details').glob('*.json')}
assert '016.json' not in shards
before_idx=copy.deepcopy(idx); before_shards=copy.deepcopy(shards); before_cats=copy.deepcopy(cats)
models={p['id']:p for p in idx['products']}
idx_by_id={int(v['sourceId']):(p,v) for p in idx['products'] for v in p['variants']}
det_by_id={int(v['sourceId']):(p,v) for s in shards.values() for p in s['products'].values() for v in p['variants']}
assert len(models)==idx['stats']['models']==592
assert sum(len(p['variants']) for p in idx['products'])==len(idx_by_id)==len(det_by_id)==idx['stats']['variants']==1434
assert set(idx_by_id)==set(det_by_id)
before_existing_articles=collections.Counter(str(v['article']) for p,v in idx_by_id.values() if v.get('article'))
assert all(n==1 for n in before_existing_articles.values())
assert set(before_existing_articles)&{str(r[0]) for r in rows}=={'26227'}
# Existing legacy duplicates are retained without changing their raw records.
# They are superseded in the UI only, with cart/share link migration.
aliases={574:1813,575:1814,576:1815,577:1816,618:1817,619:1818,620:1819,621:1820,1006:1873,1007:1874}
for old,new in aliases.items():
    op,ov=det_by_id[old]; np,nv=det_by_id[new]
    assert not ov.get('article') and not nv.get('article')
    assert ov['specs'].strip()==nv['specs'].strip(), (old,new,'specs mismatch')
    assert op['id']==np['id'] or (str(ov.get('photoBankCode'))==str(nv.get('photoBankCode')) and ov.get('photoBankCode')), (old,new,'not independently confirmed')
new_shard={'schemaVersion':next(iter(shards.values()))['schemaVersion'],'products':{}}
shards['016.json']=new_shard
touched_models=set(); updated_ids=set(); new_ids=set(); result=[]; missing_rows=[]; touched_shards=set()
for pos,row in enumerate(rows):
    article,name,specs,availability,retail,promo,price,discount,codes,group,existing,selection=row
    assert name and specs and isinstance(retail,int) and retail>0 and isinstance(promo,int) and promo>=0
    assert len(codes)==len(set(codes)) and all(c in labels for c in codes)
    expected=((promo*90 if promo else retail*85)+999)//1000*10
    assert price==expected and price>0, (article,price,expected)
    assert discount==((retail-price)*200+retail)//(2*retail), (article,discount)
    assert price<=retail
    if not selection:
        missing_rows.append({'article':str(article),'name':name,'specs':specs,'retailPrice':retail,'designerPrice':price,'categoryCodes':codes,'reason':'No original supplier photograph in either official photo-bank request; excluded from release'})
        continue
    assert selection[0]==0 and len(selection)==len(set(selection))
    assert photo_report[article]['status']=='downloaded_for_visual_review'
    candidates=photo_report[article]['images']
    assert all(0<=i<len(candidates) for i in selection)
    assert photo_report[article]['url']==f'https://price.tetchair.ru/download_photo/?id={article}'
    mid=group if group.startswith('model-') else 'model-'+group
    if existing:
        sid=int(existing)
        p,iv=idx_by_id[sid]; dp,dv=det_by_id[sid]
        assert p['id']==dp['id']==mid
        assert not iv.get('article') or str(iv['article'])==str(article)
        # Reused records are confirmed by the same supplier article or prior photo-bank metadata.
        assert str(dv.get('article'))==str(article) or str(dv.get('photoBankCode'))==str(article) or sid in {1843,1852,1853}
        updated_ids.add(sid)
    else:
        sid=20000+pos
        assert sid not in idx_by_id and sid not in det_by_id
        assert not (ROOT/'assets/products'/str(sid)).exists()
        new_ids.add(sid)
        if mid in models:
            p=models[mid]; shard=pathlib.Path(p['detailShard']).name; dp=shards[shard]['products'][mid]
        else:
            assert group.startswith('dec-')
            p={'id':mid,'name':name,'category':labels[codes[0]],'collection':'','variantCount':0,'detailShard':'details/016.json','variants':[]}
            dp={'id':mid,'name':name,'category':labels[codes[0]],'collection':'','variantCount':0,'variants':[]}
            idx['products'].append(p);models[mid]=p;new_shard['products'][mid]=dp
        iv={'sourceId':sid};dv={'sourceId':sid,'name':name,'category':labels[codes[0]],'collection':p.get('collection','')}
        p['variants'].append(iv);dp['variants'].append(dv)
        idx_by_id[sid]=(p,iv);det_by_id[sid]=(dp,dv)
    folder=ROOT/'assets/products'/str(sid);folder.mkdir(parents=True,exist_ok=True)
    paths=[];sha=[];sources=[]
    for order,i in enumerate(selection):
        source=candidates[i]
        rel=source['file']
        assert rel==f'{article}/{i:02d}.webp'
        src=(REVIEW/rel).resolve()
        assert src.is_file() and src.parent==REVIEW/str(article)
        with Image.open(src) as im:
            assert im.format=='WEBP' and min(im.size)>=250 and max(im.size)<=1500
            im.verify()
        dest=folder/f'december-20261201-{order:02d}.webp'
        assert not dest.exists(), 'Refusing to overwrite previous assets'
        shutil.copyfile(src,dest)
        paths.append(dest.relative_to(ROOT).as_posix());sha.append(hashlib.sha256(dest.read_bytes()).hexdigest());sources.append(source['originalName'])
    assert len(set(sha))==len(sha)
    # Exact supplier fields. Legacy wholesalePrice is the UI's customer-price compatibility field,
    # never the supplier wholesale cost. Actual discount is against ordinary retail.
    common={'article':str(article),'supplierName':name,'specs':specs,'retailPrice':retail,'designerPrice':price,'wholesalePrice':price,'designerDiscountPercent':discount,'primaryImage':paths[0],'isNew':True,'availability':availability}
    parts=[s.strip() for s in specs.split(',') if s.strip()]
    label=' · '.join(parts[-2:]) if len(parts)>1 else parts[0]
    if article in {25973,25981,26166,26167,25772}:
        label=' · '.join(parts)
    iv.update(common);iv['label']=label
    dv.update(common);dv.update({'name':name,'category':labels[codes[0]],'images':paths,'primaryImageVerified':True,'primaryImageSourceId':sid,'primaryImageManifest':'data/december-novelties-release-report.json','primaryImageStatus':'verified-supplier-photobank-local','photoBankCode':article,'photoBankSource':photo_report[article]['url'],'photoBankEnrichedAt':'2026-11-29','localImageCount':len(paths)})
    # A previous placeholder card incorrectly called a fixed cross base a wheeled base.
    if mid=='model-565':
        p['name']=name;dp['name']=name
    assignment[str(sid)]=codes
    p['variantCount']=len(p['variants']);dp['variantCount']=len(dp['variants'])
    touched_models.add(mid);touched_shards.add(pathlib.Path(p['detailShard']).name)
    result.append({'article':str(article),'sourceId':sid,'modelId':mid,'existingRecord':bool(existing),'name':name,'categoryCodes':codes,'designerPrice':price,'retailPrice':retail,'designerDiscountPercent':discount,'images':paths,'imageSHA256':sha,'supplierImageNames':sources})
assert len(result)==59 and len(updated_ids)==15 and len(new_ids)==44
assert {1843,1852,1853}<=updated_ids
assert set(aliases.values())<=updated_ids
# Preserve the old row and price in raw data for every untouched source ID;
# superseded exact duplicates are merely hidden and redirected in the UI.
for old in before_idx['products']:
    p=models[old['id']]
    assert p['detailShard']==old['detailShard']
    for v in old['variants']:
        sid=int(v['sourceId'])
        if sid not in updated_ids:
            assert idx_by_id[sid][1]==v, ('unexpected old index change',sid)
for s in before_shards.values():
    for old in s['products'].values():
        for v in old['variants']:
            sid=int(v['sourceId'])
            if sid not in updated_ids:
                assert det_by_id[sid][1]==v, ('unexpected old detail change',sid)
for sid,c in before_cats['assignments'].items():
    if int(sid) not in updated_ids:assert assignment[sid]==c, ('unexpected category change',sid)
for mid in touched_models:
    p=models[mid];dp=shards[pathlib.Path(p['detailShard']).name]['products'][mid]
    # The catalog computes product-level categories from variant assignments.
    # If an explicit legacy list exists, refresh its union to avoid stale categories.
    if 'categoryCodes' in p or 'categoryCodes' in dp:
        codes=list(dict.fromkeys(c for v in p['variants'] if int(v['sourceId']) not in aliases for c in assignment.get(str(v['sourceId']),[])))
        assert codes
        p['categoryCodes']=codes;dp['categoryCodes']=codes
    assert p['variantCount']==dp['variantCount']==len(p['variants'])==len(dp['variants'])
    assert [v['sourceId'] for v in p['variants']]==[v['sourceId'] for v in dp['variants']]
idx['stats']['models']=len(models);idx['stats']['variants']=len(idx_by_id)
assert idx['stats']['variants']==1478
assert idx['stats']['models']==len(idx['products'])
assert len(idx_by_id)==len(det_by_id) and set(idx_by_id)==set(det_by_id)
articles=collections.Counter(str(v['article']) for p,v in idx_by_id.values() if v.get('article'))
assert all(n==1 for n in articles.values())
assert all(articles[str(r[0])]==1 for r in rows if r[-1])
assert all(articles[str(a)]==0 for a in missing)
for r in result:
    sid=r['sourceId'];p,iv=idx_by_id[sid];dp,dv=det_by_id[sid]
    assert p['id']==dp['id']==r['modelId']
    for k in ('article','supplierName','specs','retailPrice','designerPrice','wholesalePrice','designerDiscountPercent','primaryImage','isNew','availability'):
        assert iv[k]==dv[k], (sid,k)
    assert iv['designerPrice']==iv['wholesalePrice']==r['designerPrice']
    assert assignment[str(sid)]==r['categoryCodes']
    assert dv['images']==r['images'] and dv['images'][0]==iv['primaryImage']
    for path,sha in zip(r['images'],r['imageSHA256']):
        f=ROOT/path;assert f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest()==sha
save(DATA/'catalog-index.json',idx);save(DATA/'category-assignments.json',cats)
for shard in touched_shards:save(DATA/'details'/shard,shards[shard])
# Keep all previous records and assets; redirect legacy links for exact duplicates.
app=ROOT/'app.js'; js=app.read_text(encoding='utf-8')
old='const UNPUBLISHED_SOURCE_IDS=new Set([1843,1852,1853]);'
assert js.count(old)==1
alias_js=json.dumps([[k,v] for k,v in aliases.items()],separators=(',',':'))
js=js.replace(old,'const DECEMBER_VARIANT_ALIASES=new Map('+alias_js+');\nconst UNPUBLISHED_SOURCE_IDS=new Set(DECEMBER_VARIANT_ALIASES.keys());\nfunction migrateDecemberCartAliases(){let changed=false;for(const [oldId,newId] of DECEMBER_VARIANT_ALIASES){const old=String(oldId),next=String(newId);if(state.cart[old]){state.cart[next]=(Number(state.cart[next])||0)+Number(state.cart[old]);delete state.cart[old];changed=true}}if(changed)storage.write("forma:cart",state.cart)}')
old='some(v=>(Number(v.sourceId)>=1724'
assert js.count(old)==1
js=js.replace(old,'some(v=>v.isNew===true||(Number(v.sourceId)>=1724')
old='restoreSharedState();expandedMobileCategory'
assert js.count(old)==1
js=js.replace(old,'restoreSharedState();migrateDecemberCartAliases();expandedMobileCategory')
old="async function openProduct(id,sourceId,{historyMode='push'}={}){const s="
assert js.count(old)==1
js=js.replace(old,"async function openProduct(id,sourceId,{historyMode='push'}={}){const alias=DECEMBER_VARIANT_ALIASES.get(Number(sourceId));if(alias){const target=state.products.find(p=>p.variants.some(v=>Number(v.sourceId)===alias));if(target){id=target.id;sourceId=alias}}const s=")
app.write_text(js,encoding='utf-8')
summary={'source':'Supplier-confirmed December 2026 novelties','sourceSha256':SOURCE_SHA,'planSha256':PLAN_SHA,'baseCommit':BASE,'supplierPhotoRunId':46193134823,'supplierPhotoArtifactId':15281614153,'missingPhotoRetryRunId':46249466345,'confirmed':66,'ready':len(result),'missing':len(missing_rows),'updatedExistingRecords':len(updated_ids),'newVariants':len(new_ids),'newModels':len(models)-len(before_idx['products']),'selectedPhotos':sum(len(r['images']) for r in result),'supersededLegacyAliases':aliases,'rawModels':len(models),'rawVariants':len(idx_by_id),'visibleVariants':len(idx_by_id)-len(aliases),'results':result,'pending':missing_rows}
save(DATA/'december-novelties-release-report.json',summary)
print(json.dumps({k:v for k,v in summary.items() if k not in ('results','pending','supersededLegacyAliases')},ensure_ascii=False,indent=2))
