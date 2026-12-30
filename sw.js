/* One immutable catalog snapshot and matching shell. Never mix revisions. */
const SHELL_VERSION="20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1";
const RESOURCES=[
  {
    "url": "index.html?release=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "key": "index.html",
    "sha256": "36942b9ffa2792d9b25f6d7bf7f918f3187b574291f67eba9317cbccc259f0e8"
  },
  {
    "url": "storefront.css?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "314b48d5839a380d672be1ae118e2822a21b7d091349b073deb4774bd2746567"
  },
  {
    "url": "journal/header.css?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "15dada7019a21d6513b448f6b288f0a2b281a06efeca8b2147c020eb37ef1168"
  },
  {
    "url": "media-policy.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "7f7cdb47e062eaf9f787a0d700c674db014f5a86927982b77ba9edbad928e9f6"
  },
  {
    "url": "variants.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "0e0761da19060482d1b341fee10ab7ddf0b543d5efc157c4d89fa9371c42eda0"
  },
  {
    "url": "app.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "1f770f86b5c932d90cc7c2c5e3e8512a871d71b832b65b8055a8619ad7c9ed52"
  },
  {
    "url": "search-fallback.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "4cc7168e260f63ebe0ecfa67ac2c16016bbb8049bb3c19d8d44b6db8a73f236e"
  },
  {
    "url": "cart-feedback.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214-dimensions-20261214-catalog-card-specs-20261215-cart-v2-focus16-fluid1-photoqueue2-loader-cssclean1-fastview1-photozoom1-hoverfix1",
    "sha256": "6337f7297abb6421cd8ae723f37327e24208854dfa815b96dd7023adf44c7fe7"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/catalog-index.json",
    "sha256": "e7656a2db609348c1f18dc93779366a149d22687b72e05e669941fbcf788baa8"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/catalog-routing.json",
    "sha256": "fee78d11890615dd0d0af3e3573421322e3c86050869e80da5cc3972c1f7ba53"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/category-assignments.json",
    "sha256": "0b528c36071545d0c55ce71167c4290649a1f4639a53a5a803628c737d86f8d3"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/001.json",
    "sha256": "c9e903454b5a90faa5ace511d7423f359192817fbabb21051406ab98e56c9943"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/002.json",
    "sha256": "7eb24e892a3afd49e9f9edff82d3fb2359625369d70c9ec95ba8cdc6a2b797ed"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/003.json",
    "sha256": "e5e8f38c624cb7244b5894663295b2df66a3711e0386a42d19db8534f1bb142f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/004.json",
    "sha256": "b07d3bdba2a68eecd6e6622103fe64b97a29c17d30fc81e7c92141a07fe56ef9"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/005.json",
    "sha256": "222d33312b62f2f59857b83f923d95baf0c51b957e56341423115d1ebc71f583"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/006.json",
    "sha256": "cfe632051d919c332b82bba80fc6601922980a6cc6c9543dadad449664bde506"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/007.json",
    "sha256": "ab6e3405dd2eb74ca5322277bbf6f867f40c6af82af13a61a253092bb7fd6da7"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/008.json",
    "sha256": "81dfe639926c010140b34ab0efcbba6db382042b1c8751bac7dd1bf0edd2055f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/009.json",
    "sha256": "f20ace982971f083d26795e013876c9c80fff1e9aab3b337b9336ae29fc2544e"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/010.json",
    "sha256": "b27f52f3cb7964ca4611c33b004c7c3bc9684b6f36491cc12c05f222da170e47"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/011.json",
    "sha256": "3774f69e66709b47bd79384abfc16f69356ad0ce3f27d459d8a665f3c4a315fa"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/012.json",
    "sha256": "a86938fd765334b4b6a772c871dc84589de59063b0df3c6309afc81c9daf1423"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/013.json",
    "sha256": "aa43b4e517147316d8628dae72061ac7394c852737a158b8b2740c7d260f9f2f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/014.json",
    "sha256": "a7ada644cb72bb9babc78d48f7a3f8c7d174f7b7613dd2d8bcd748afa8f0dff0"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/015.json",
    "sha256": "1286b7633510982248beebeaf60b6bb83f381b7a0a2c8fed735b3207662d3521"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/016.json",
    "sha256": "a8047118f9993296c4a078a3fd486f414024ecf11b44dc963961f3516076e742"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/017.json",
    "sha256": "4fdc8c090925c5d8ad1ca31790368ecbb7b294af33f28bb709855a3f6198ffda"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/018.json",
    "sha256": "17aad9a9702b40ea039b59fee59fba7e77f60f28491e3607246f6aaa8f444312"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/019.json",
    "sha256": "309f6a940cadf2effc9394c6715d1830357694247219ef3362978aa4e2338241"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/020.json",
    "sha256": "543f77274c3541ad69d1dbcf79c2b9a764d768b6987e936f87e15e644dd626eb"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/021.json",
    "sha256": "1e5a65032520d4079eff9dbde63bf7ba5dbdd7a86ffccda2fdcc9573b16e4194"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/022.json",
    "sha256": "23a68f265699753918f9d48131c4b219c9ec0c7d57dbb12236c8e83828f0f861"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/023.json",
    "sha256": "e4fef83e9b5b6fe5efa6f89b5e21637eb1c062020cd5c7d0aa443186c52c253f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/024.json",
    "sha256": "f220673eadad524600853df99055fbbb6f6ec606698ef494ce9f501f537501b3"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/025.json",
    "sha256": "12fc87f955cf3f3924fb3313772177c69a98144ae92208f4f2987306d449e257"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/026.json",
    "sha256": "67f43ddb0ab96f1a48aa6632a3cd7aa021c43559452767ccfd15b5ab95c3f517"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/027.json",
    "sha256": "79134711cfb225e86fdadf98272bb2c53d1aacf04e6a6eb36780737e918faef7"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/028.json",
    "sha256": "46bb83e62781317b17546a18c97139dbcd014f2fc9587a37d9255e69c64b5bf9"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/029.json",
    "sha256": "fd9e646b8534dbc75d2e3788415050eaf8f08b6d9f621bf8ad2c1d52be3594c1"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/030.json",
    "sha256": "b05093c5c544e47f6ed87beaa8fe1b35366f710cc10945db078c5d86b18456d4"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/031.json",
    "sha256": "6a0fc78eae2003874129cb01ba13dabd4cea22410f72891d3386eb8da236b4cf"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/032.json",
    "sha256": "9646ae82fa89953e70608cfcc0a7b7d26c29165e12b724ed5dc3b786f70c0413"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148-dimensions-20261214/details/033.json",
    "sha256": "7969f46dbd942771daee74e97648bcf10578bbc804aad9a3e5d2338400282e06"
  }
];
const SCOPE=self.registration.scope;
const PREFIX=`storefront:${SCOPE}:`;
const SHELL_CACHE=`${PREFIX}shell:${SHELL_VERSION}`;
const IMAGE_CACHE=`${PREFIX}images:exact-v3`;
const INDEX=new URL('index.html',SCOPE).href;
const DATA_PATH=new URL('data/releases/',SCOPE).pathname;
const own=url=>url.origin===new URL(SCOPE).origin&&url.pathname.startsWith(new URL(SCOPE).pathname);
const abs=value=>new URL(typeof value==='string'?value:value.url,SCOPE).href;
const resourceKey=value=>{const u=new URL(abs(value));if(u.pathname.startsWith(DATA_PATH))u.search='';return u.href};
const approved=new Map(RESOURCES.map(x=>[resourceKey(x.url),x]));
async function timedFetch(req,options={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);try{return await fetch(req,{...options,signal:c.signal})}finally{clearTimeout(t)}}
async function checked(response,entry){if(!response.ok)throw Error('Incomplete release: '+entry.url);const bytes=await response.clone().arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==entry.sha256)throw Error('Release checksum mismatch: '+entry.url);return response}
async function exactCache(request){const key=resourceKey(request);const names=[SHELL_CACHE,...(await caches.keys()).filter(n=>n.startsWith(PREFIX+'shell:')&&n!==SHELL_CACHE).reverse()];for(const n of names){const hit=await (await caches.open(n)).match(key);if(hit)return hit}}
self.addEventListener('install',event=>event.waitUntil((async()=>{try{const cache=await caches.open(SHELL_CACHE);for(let i=0;i<RESOURCES.length;i+=6){const batch=await Promise.all(RESOURCES.slice(i,i+6).map(async entry=>[entry.key?abs(entry.key):resourceKey(entry.url),await checked(await timedFetch(abs(entry.url),{cache:'reload'}),entry)]));for(const [key,response] of batch)await cache.put(key,response)}await self.skipWaiting()}catch(e){await caches.delete(SHELL_CACHE);throw e}})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();/* Retain previous versioned snapshots and other scopes. */})()));
async function releaseResource(request){const hit=await exactCache(request);if(hit)return hit;const entry=approved.get(resourceKey(request));if(entry)return checked(await timedFetch(request,{cache:'no-cache'}),entry);return timedFetch(request,{cache:'no-cache'})}
async function imageResource(event){const request=event.request,cache=await caches.open(IMAGE_CACHE),hit=await cache.match(request);if(hit)return hit;const response=await timedFetch(request);if(response.ok){try{await cache.put(request,response.clone());const keys=await cache.keys();await Promise.all(keys.slice(0,Math.max(0,keys.length-80)).map(k=>cache.delete(k)))}catch{}}return response}
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET')return;const u=new URL(r.url);if(!own(u))return;if(r.mode==='navigate'&&(u.pathname===new URL(SCOPE).pathname||u.pathname===new URL(INDEX).pathname)){event.respondWith((async()=>await (await caches.open(SHELL_CACHE)).match(INDEX)||timedFetch(r))());return}if(u.pathname.startsWith(DATA_PATH)&&u.pathname.endsWith('.json')){event.respondWith(releaseResource(r));return}if(['style','script','font'].includes(r.destination)){event.respondWith(releaseResource(r));return}if(u.pathname.startsWith(new URL('assets/',SCOPE).pathname)&&r.destination==='image'){event.respondWith(imageResource(event));return}});
