/* One immutable catalog snapshot and matching shell. Never mix revisions. */
const SHELL_VERSION="20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214";
const RESOURCES=[
  {
    "url": "index.html?release=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "key": "index.html",
    "sha256": "96daa395f4e3465afa4430e74e80de1d545c275b236c6cf677c27412320693e8"
  },
  {
    "url": "storefront.css?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "5e78f6eda30c6a9a1d41027d026a670ea3aaaa3db400f2038f8e40aaa7c70b31"
  },
  {
    "url": "journal/header.css?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "2f01642b0e439e550fa2d06caf0a41853e09f62c19781371977af7ebf77e55bb"
  },
  {
    "url": "media-policy.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "2011a7c048ea170fb4820f27695d238911097e90188fefa5d85b290d64bc3d65"
  },
  {
    "url": "variants.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "84a75b277262912fb2a21199696a885801ca58e797fcd4b4ade47ab3a081df75"
  },
  {
    "url": "app.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "ad6a9b7a8476b14bea8a319dc0f75b22f5f4fd5f25b72d92bfc1c9308277850e"
  },
  {
    "url": "search-fallback.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "4cc7168e260f63ebe0ecfa67ac2c16016bbb8049bb3c19d8d44b6db8a73f236e"
  },
  {
    "url": "cart-feedback.js?v=20261205-common-be55119f019179d1-five-photos-v1-1207-paired-swatches-v1-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-journal01-archive-11216-11491-14148-prices-no-percent-20261214",
    "sha256": "94b2436fa53531cd59c01af9f99398c1e072fe1e10b51b3962fafab89cbf1d90"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/catalog-index.json",
    "sha256": "aa3c6b5a8c3833497654322aa15f83900e6080f2ea55ea7b9791f24b0c6257de"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/catalog-routing.json",
    "sha256": "fee78d11890615dd0d0af3e3573421322e3c86050869e80da5cc3972c1f7ba53"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/category-assignments.json",
    "sha256": "0b528c36071545d0c55ce71167c4290649a1f4639a53a5a803628c737d86f8d3"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/001.json",
    "sha256": "795c53e0b08b41dfbc383c04320bc36e2c909e024f6dfcc8ae36beda5bc0886d"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/002.json",
    "sha256": "b9416803c0b88e33f5fc35958dcb5cb57b618ce301916ec32555b8ac8f2a1d70"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/003.json",
    "sha256": "e5e8f38c624cb7244b5894663295b2df66a3711e0386a42d19db8534f1bb142f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/004.json",
    "sha256": "c58ff07760dfac4fe04768ff720c12ba886a30f740d5549ea2db27932b58fa75"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/005.json",
    "sha256": "222d33312b62f2f59857b83f923d95baf0c51b957e56341423115d1ebc71f583"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/006.json",
    "sha256": "cfe632051d919c332b82bba80fc6601922980a6cc6c9543dadad449664bde506"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/007.json",
    "sha256": "ab6e3405dd2eb74ca5322277bbf6f867f40c6af82af13a61a253092bb7fd6da7"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/008.json",
    "sha256": "81dfe639926c010140b34ab0efcbba6db382042b1c8751bac7dd1bf0edd2055f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/009.json",
    "sha256": "81dd53f08fa654245d733c363646389b1f8d824283d29d3a4eb35f87bc79f9f0"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/010.json",
    "sha256": "029631048f95912fea0371af1b51277393aebea2b1831f78047be785347bec12"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/011.json",
    "sha256": "d90370eef956c0c2a7f78925d2699b06c5c4da995033ecf235897e61a4b701a6"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/012.json",
    "sha256": "8453fe98bc237a768bbfb522a4ee1f18acaf28509626708911103dc5c15115b2"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/013.json",
    "sha256": "a91564ae43baf0312f691b781637b450307f4ca3d1106e6fada5d6d31e49b4ef"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/014.json",
    "sha256": "d252533260a3764a982343dc880702ff36fe0d269bba977c33fda628cd7a98be"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/015.json",
    "sha256": "1286b7633510982248beebeaf60b6bb83f381b7a0a2c8fed735b3207662d3521"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/016.json",
    "sha256": "f4ba67dc0448e9af15a84fe0d520879d821c9daccd96ea98555213cc56443c97"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/017.json",
    "sha256": "4fdc8c090925c5d8ad1ca31790368ecbb7b294af33f28bb709855a3f6198ffda"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/018.json",
    "sha256": "17aad9a9702b40ea039b59fee59fba7e77f60f28491e3607246f6aaa8f444312"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/019.json",
    "sha256": "309f6a940cadf2effc9394c6715d1830357694247219ef3362978aa4e2338241"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/020.json",
    "sha256": "543f77274c3541ad69d1dbcf79c2b9a764d768b6987e936f87e15e644dd626eb"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/021.json",
    "sha256": "1e5a65032520d4079eff9dbde63bf7ba5dbdd7a86ffccda2fdcc9573b16e4194"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/022.json",
    "sha256": "23a68f265699753918f9d48131c4b219c9ec0c7d57dbb12236c8e83828f0f861"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/023.json",
    "sha256": "e4fef83e9b5b6fe5efa6f89b5e21637eb1c062020cd5c7d0aa443186c52c253f"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/024.json",
    "sha256": "f220673eadad524600853df99055fbbb6f6ec606698ef494ce9f501f537501b3"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/025.json",
    "sha256": "12fc87f955cf3f3924fb3313772177c69a98144ae92208f4f2987306d449e257"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/026.json",
    "sha256": "67f43ddb0ab96f1a48aa6632a3cd7aa021c43559452767ccfd15b5ab95c3f517"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/027.json",
    "sha256": "79134711cfb225e86fdadf98272bb2c53d1aacf04e6a6eb36780737e918faef7"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/028.json",
    "sha256": "46bb83e62781317b17546a18c97139dbcd014f2fc9587a37d9255e69c64b5bf9"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/029.json",
    "sha256": "fd9e646b8534dbc75d2e3788415050eaf8f08b6d9f621bf8ad2c1d52be3594c1"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/030.json",
    "sha256": "b05093c5c544e47f6ed87beaa8fe1b35366f710cc10945db078c5d86b18456d4"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/031.json",
    "sha256": "6a0fc78eae2003874129cb01ba13dabd4cea22410f72891d3386eb8da236b4cf"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/032.json",
    "sha256": "9646ae82fa89953e70608cfcc0a7b7d26c29165e12b724ed5dc3b786f70c0413"
  },
  {
    "url": "data/releases/20261205-97b87afe8996c0bb-five-photos-v1-1207-remove-25050-25052-25054-archive-shoehorns-1209-remove-chair-chair-sets-archive-11216-11491-14148/details/033.json",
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
