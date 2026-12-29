/*
 * Variant presentation is deliberately derived from the product record in one
 * place. A source variant may carry a single colour, a paired colour scheme,
 * or explicit upholstery/frame color metadata. One SKU always maps to one choice.
 * Cards and the product sheet consume the
 * same presentation model, so an option cannot silently disappear in one
 * interface while remaining in another.
 */
const SWATCH_PALETTE=[
  {key:'black',label:'чёрный',hex:'#1d1d1b',tokens:['чёрн','черн','black','антрацит']},
  {key:'graphite',label:'графитовый',hex:'#4f5352',tokens:['графит','metallic','металлик']},
  {key:'silver',label:'серебристый',hex:'#afb3b3',tokens:['сереб','сталь','хром','chrome','платин']},
  {key:'light-grey',label:'светло-серый',hex:'#c9cbc9',tokens:['светло-сер','light grey','light-gray']},
  {key:'greige',label:'серо-бежевый',hex:'#aaa092',tokens:['серо-беж','greige','тауп']},
  {key:'dark-grey',label:'тёмно-серый',hex:'#5c5e5d',tokens:['тёмно-сер','темно-сер','dark-grey','dark grey']},
  {key:'grey',label:'серый',hex:'#8b8d8b',tokens:['сер','grey','gray']},
  {key:'white',label:'белый',hex:'#f7f5ef',tokens:['бел','white','вайт']},
  {key:'transparent',label:'прозрачный',hex:'#dfe9ed',tokens:['прозрач','transparent']},
  {key:'milk',label:'молочный',hex:'#eee7da',tokens:['молоч','сливоч']},
  {key:'ivory',label:'айвори',hex:'#eee7d8',tokens:['айвори','ivory','слонов']},
  {key:'cream',label:'кремовый',hex:'#e8d8bb',tokens:['крем']},
  {key:'beige',label:'бежевый',hex:'#cfbea0',tokens:['беж','beige']},
  {key:'sand',label:'песочный',hex:'#c9ad7e',tokens:['песоч']},
  {key:'natural',label:'натуральный',hex:'#bd9c70',tokens:['натурал','natural']},
  {key:'light-brown',label:'светло-коричневый',hex:'#aa8870',tokens:['светло-корич']},
  {key:'brown',label:'коричневый',hex:'#74513e',tokens:['корич','brown']},
  {key:'walnut',label:'ореховый',hex:'#76563e',tokens:['орех','пекан']},
  {key:'oak',label:'дубовый',hex:'#9b744e',tokens:['дуб','oak']},
  {key:'ash',label:'пепельный',hex:'#766556',tokens:['пепел','ash']},
  {key:'cocoa',label:'какао',hex:'#80675d',tokens:['какао']},
  {key:'cappuccino',label:'капучино',hex:'#aa8b70',tokens:['капуч']},
  {key:'coffee',label:'кофейный',hex:'#755747',tokens:['кофе']},
  {key:'cognac',label:'коньячный',hex:'#9a623e',tokens:['коньяч','груша']},
  {key:'green',label:'зелёный',hex:'#4d765e',tokens:['зелён','зелен','green']},
  {key:'olive',label:'оливковый',hex:'#747b55',tokens:['олив','олива']},
  {key:'lime',label:'лайм',hex:'#8fb83e',tokens:['лайм','салат']},
  {key:'emerald',label:'изумрудный',hex:'#286b57',tokens:['изумруд','emerald']},
  {key:'turquoise',label:'бирюзовый',hex:'#268a87',tokens:['тёмно-бирюз','темно-бирюз','бирюз','аквамарин','torquoise','turquoise']},
  {key:'blue',label:'синий',hex:'#3f6287',tokens:['тёмно-син','темно-син','син','blue']},
  {key:'sky',label:'голубой',hex:'#82aabd',tokens:['голуб']},
  {key:'red',label:'красный',hex:'#9f4540',tokens:['красн','red']},
  {key:'burgundy',label:'бордовый',hex:'#743d45',tokens:['бордо','винн','марсал']},
  {key:'coral',label:'коралловый',hex:'#c56f62',tokens:['коралл']},
  {key:'terracotta',label:'терракотовый',hex:'#a85f49',tokens:['терракот','кирпич']},
  {key:'orange',label:'оранжевый',hex:'#c7783e',tokens:['оранж']},
  {key:'yellow',label:'жёлтый',hex:'#d3ae4c',tokens:['жёлт','желт','горч']},
  {key:'pink',label:'розовый',hex:'#d5a8aa',tokens:['розов','пудров','персик']},
  {key:'lavender',label:'лавандовый',hex:'#8f79a5',tokens:['светло-лаванд','лаванд']},
  {key:'violet',label:'фиолетовый',hex:'#7c6485',tokens:['фиолет','лилов','аметист']},
  {key:'gold',label:'золотой',hex:'#b49a61',tokens:['золот','бронз','латун','медов']}
];

// Some upholstery collections identify colours only by a fabric collection
// and sample number. These source-specific swatches are verified against the
// product photos so they remain visual choices instead of long text buttons.
const SOURCE_SWATCH_OVERRIDES={
  1402:{key:'start-cream',label:'кремово-бежевый',hex:'#d8bda4'},
  1418:{key:'vienna-melange',label:'серо-бежевый меланж',hex:'#a99c91'},
  1424:{key:'strap-beige',label:'бежевый',hex:'#c9b092'},
  1430:{key:'strap-grey',label:'серо-бежевый',hex:'#968b80'},
  1587:{key:'lici-grisaille',label:'гризайль',hex:'#8d8b87'},
  1588:{key:'lici-mineral-shell',label:'минерал шелл',hex:'#d4c8b9'},
  1589:{key:'lici-moonstone',label:'мунстоун',hex:'#c5b4aa'},
  1591:{key:'lici-maris-9',label:'Марис 9 — бежевый',hex:'#b7a58f'},
  1592:{key:'lici-maris-5',label:'Марис 5 — пыльно-бордовый',hex:'#8a6662'},
  1593:{key:'lici-smalta-2',label:'Смальта 2 — пыльно-розовый',hex:'#b59a91'},
  1594:{key:'lici-smalta-4',label:'Смальта 4 — оливково-золотой',hex:'#ad9c66'},
  1595:{key:'lici-box-02',label:'Бокс 02 — серо-коричневый',hex:'#6f6862'},
  1596:{key:'lici-maris-9',label:'Марис 9 — бежевый',hex:'#b7a58f'},
  1597:{key:'lici-maris-5',label:'Марис 5 — пыльно-бордовый',hex:'#8a6662'},
  1598:{key:'lici-smalta-2',label:'Смальта 2 — пыльно-розовый',hex:'#b59a91'},
  1599:{key:'lici-smalta-4',label:'Смальта 4 — оливково-золотой',hex:'#ad9c66'},
  1600:{key:'lici-box-02',label:'Бокс 02 — серо-коричневый',hex:'#6f6862'}
};

const colorText=value=>String(value||'').toLocaleLowerCase('ru-RU').replace(/ё/gu,'е');
const stableColorKey=value=>colorText(value).replace(/[^a-zа-я0-9]+/giu,' ').trim();

function colorsIn(value=''){
  const text=colorText(value),matches=[];
  SWATCH_PALETTE.forEach(color=>color.tokens.forEach(token=>{
    let start=text.indexOf(colorText(token));
    while(start>=0){matches.push({...color,start,length:token.length});start=text.indexOf(colorText(token),start+token.length)}
  }));
  matches.sort((left,right)=>left.start-right.start||right.length-left.length);
  const occupied=[],colors=[];
  matches.forEach(match=>{
    const end=match.start+match.length;
    if(occupied.some(range=>match.start<range.end&&end>range.start)||colors.some(color=>color.key===match.key))return;
    occupied.push({start:match.start,end});
    colors.push({key:match.key,label:match.label,hex:match.hex});
  });
  return colors;
}

function colorFromAxis(axis){
  if(!axis)return null;
  const known=colorsIn(axis.label)[0];
  return {key:known?.key||`axis-${stableColorKey(axis.label)}`,label:axis.label||known?.label||'цвет',hex:axis.hex||known?.hex||'#d8d4ca'};
}

function uniqueColors(colors=[]){
  const seen=new Set;
  return colors.filter(color=>color&&!seen.has(color.key)&&(seen.add(color.key),true));
}

function variantPresentation(variant){
  const detected=colorsIn(`${variant.label||''} ${variant.specs||''}`),override=SOURCE_SWATCH_OVERRIDES[variant.sourceId],explicitSoft=colorFromAxis(variant.axes?.soft),explicitHard=colorFromAxis(variant.axes?.hard);
  if(!detected.length&&override)detected.push(override);
  let soft=explicitSoft,hard=explicitHard;
  if(!soft&&hard)soft=detected.find(color=>color.key!==hard.key)||null;
  if(!hard&&soft)hard=detected.find(color=>color.key!==soft.key)||null;
  if(!soft&&!hard&&detected.length>1)[soft,hard]=detected;
  const colors=uniqueColors(soft||hard?[soft,hard]:detected);
  return {colors,soft,hard,key:colors.map(color=>color.key).join('+')||`variant-${variant.sourceId}`};
}

function swatchPaint(colors=[]){
  const unique=uniqueColors(colors);
  if(!unique.length)return '#d8d4ca';
  if(unique.length===1)return unique[0].hex;
  const shown=unique.slice(0,3),stops=shown.map((color,index)=>`${color.hex} ${Math.round(index/shown.length*100)}%, ${color.hex} ${Math.round((index+1)/shown.length*100)}%`);
  return `linear-gradient(135deg,${stops.join(',')})`;
}

function choiceLabel(variant,presentation=variantPresentation(variant)){
  return presentation.colors.length?presentation.colors.map(color=>color.label).join(' / '):variantLabel(variant);
}

function choiceOptions(product,selected){
  // Color alone does not identify upholstery, construction or a purchasable SKU.
  const options=product.variants.map(variant=>({variant,presentation:variantPresentation(variant)}));
  return options.map(option=>({...option,
    sameColor:options.filter(other=>other.presentation.key===option.presentation.key).length>1,
    active:String(option.variant.sourceId)===String(selected.sourceId)}));
}

function variantChoices(product,variant,context='card'){
  if((product.variants||[]).length<2)return'';
  const options=choiceOptions(product,variant),detail=context==='detail';
  const swatchesOnly=options.every(option=>option.presentation.colors.length>0);
  let visible=options;
  // At most four 30px swatches per row, two rows, with +N in the final
  // slot when needed. On very narrow phones use 3 columns, still 2 rows.
  // Keep an off-page selected color among the visible choices.
  const slots=window.matchMedia('(max-width:359px)').matches?6:8;
  if(!detail&&swatchesOnly&&!product._variantsExpanded&&options.length>slots){
    visible=options.slice(0,slots-1);
    const selected=options.find(option=>option.active);
    if(selected&&!visible.some(option=>option.active))visible[slots-2]=selected;
  }
  const controls=visible.map((option,index)=>{
    const {variant:item,presentation,active,sameColor}=option,label=sameColor?`${item.specs} · ${articleText(item)}`:choiceLabel(item,presentation),paint=swatchPaint(presentation.colors);
    if(!presentation.colors.length){
      const attributes=detail?`data-variant="${item.sourceId}"`:`data-card-variant="${item.sourceId}" data-product="${escapeAttr(product.id)}"`;
      return `<button class="variant-text ${active?'active':''}" ${attributes} title="${escapeAttr(variantLabel(item))}">${escapeHtml(variantLabel(item)||`Вариант ${index+1}`)}</button>`;
    }
    const attributes=detail?`data-variant="${item.sourceId}"`:`data-card-variant="${item.sourceId}" data-product="${escapeAttr(product.id)}"`;
    return `<button class="${detail?'variant-swatch-option':'card-swatch'} ${presentation.colors.length>1?'composite':''} ${active?'active':''}" style="--swatch:${escapeAttr(paint)}" ${attributes} title="${escapeAttr(label)}" aria-label="${escapeAttr('Выбрать: '+label)}" aria-pressed="${active}"></button>`;
  }).join('');
  const remainder=options.length-visible.length;
  const more=!detail&&swatchesOnly&&options.length>slots?`<button type="button" class="card-variants-more" data-toggle-variants="${escapeAttr(product.id)}" aria-expanded="${!!product._variantsExpanded}" title="${product._variantsExpanded?'Свернуть варианты':'Развернуть оставшиеся варианты'}" aria-label="${product._variantsExpanded?'Свернуть варианты':'Развернуть ещё '+remainder+' вариантов'}">${product._variantsExpanded?'−':'+'+remainder}</button>`:'';
  return detail?`<div class="variant-section variant-choice-section"><div class="variant-label"><strong>Цвет и исполнение</strong><span>${escapeHtml(choiceLabel(variant))}</span></div><div class="variant-options variant-swatch-options">${controls}</div></div>`:`<div class="card-variants ${swatchesOnly?'card-variants--two-rows':''}" aria-label="Доступные цветовые исполнения">${controls}${more}</div>`;
}

function priceTemplate(variant,detail=false){
  if(!(Number(variant.retailPrice)>0))return `<span class="price-stack ${detail?'detail-prices':''}"><span class="price-kind">Цена для дизайнера</span><strong class="${detail?'detail-price':'product-price'}">Цена уточняется</strong></span>`;
  const retail=Number(variant.retailPrice)>Number(variant.wholesalePrice)?`<span class="retail-row">Розничная цена <del>${money(variant.retailPrice)}</del></span>`:'';
  return`<span class="price-stack ${detail?'detail-prices':''}"><span class="price-kind">Цена для дизайнера</span><strong class="${detail?'detail-price':'product-price'}">${money(variant.wholesalePrice)}</strong>${retail}</span>`;
}

// The index already carries the same SKU specs as the detailed product card.
function cardSpecsTemplate(variant){
  const chunks=String(variant.specs||'').trim().split(/,(?!\d)(?:\s*)|,\s+(?=\d)/u).map(s=>s.trim()).filter(Boolean);
  if(!chunks.length)return variant.label?`<p class="product-meta card-specs">${escapeHtml(variant.label)}</p>`:'';
  const dim=/^(?:(?:[шгвд]|[ø⌀]|диаметр)\s*[:=]?\s*)?\d[\d.,\s+xх×–—−./шгвдø⌀-]*\s*(?:см|мм)(?:\s*\/.*)?$/iu;
  const i=chunks.findIndex(s=>dim.test(s));
  const size=i<0?'':chunks.splice(i,1)[0].replace(/\s*(см|мм)(?=$|[\s/])/giu,' $1');
  return `<p class="product-meta card-specs">${size?`<span class="card-dimensions">${escapeHtml(size)}</span>`:''}${chunks.length?`<span>${escapeHtml(chunks.join(' · '))}</span>`:''}</p>`;
}

// Stage mobile image requests without using WebKit native lazy loading.
const mobilePhotoQueueSupported='IntersectionObserver' in window&&'MutationObserver' in window;
if(mobilePhotoQueueSupported){
  const grid=document.getElementById('productGrid');
  if(grid){
    const enqueue=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const img=entry.target;
        enqueue.unobserve(img);
        const src=img.getAttribute('data-deferred-src');
        if(!src)continue;
        img.removeAttribute('data-deferred-src');
        img.src=src;
      }
    },{root:null,rootMargin:'240px 0px',threshold:0});
    const scan=root=>{
      if(root instanceof HTMLImageElement&&root.hasAttribute('data-deferred-src'))enqueue.observe(root);
      root.querySelectorAll?.('img[data-deferred-src]').forEach(img=>enqueue.observe(img));
    };
    scan(grid);
    new MutationObserver(records=>{
      for(const record of records){
        record.removedNodes.forEach(node=>{
          if(node.nodeType!==1)return;
          if(node instanceof HTMLImageElement)enqueue.unobserve(node);
          node.querySelectorAll?.('img[data-deferred-src]').forEach(img=>enqueue.unobserve(img));
        });
        record.addedNodes.forEach(node=>{if(node.nodeType===1)scan(node)});
      }
    }).observe(grid,{subtree:true,childList:true});
  }
}

function cardTemplate(product,priorityIndex=Infinity){
  let variant=currentVariant(product,product._selected);
  product._selected=variant.sourceId;
  const mobileWebKitSafe=window.matchMedia('(max-width:640px)').matches;
  const selectors=variantChoices(product,variant),sleepSize=sleepingSize(product,variant),firstScreenImage=priorityIndex<(window.__criticalCardCount?.()??(mobileWebKitSafe?2:4)),deferMobilePhoto=mobileWebKitSafe&&mobilePhotoQueueSupported&&!firstScreenImage;
  return`<article class="product-card"><div class="product-visual" data-card-gallery="${escapeAttr(product.id)}" data-photo-index="0"><div class="product-image-stage" data-open="${escapeAttr(product.id)}" tabindex="0" role="button"><img ${deferMobilePhoto?'data-deferred-src':'src'}="${escapeAttr(imageUrl(window.__previewPath?.(variant.primaryImage,DATA_BASE)||variant.primaryImage))}" alt="${escapeAttr(productTitle(product,variant))}" loading="${mobileWebKitSafe?'eager':firstScreenImage?'eager':'lazy'}" fetchpriority="${firstScreenImage?'high':mobileWebKitSafe?'auto':'low'}" decoding="sync"></div><div class="product-visual-controls"><div class="card-photo-pager"><button class="card-photo-nav previous" data-card-photo="-1" aria-label="Предыдущее фото">‹</button><button class="card-photo-nav next" data-card-photo="1" aria-label="Следующее фото">›</button></div><button class="favorite ${state.favorites.includes(product.id)?'active':''}" data-favorite="${escapeAttr(product.id)}" aria-label="${state.favorites.includes(product.id)?'Убрать из избранного':'Добавить в избранное'}">${state.favorites.includes(product.id)?'♥':'♡'}</button></div></div><div class="product-info" data-open="${escapeAttr(product.id)}"><h3 class="product-name">${escapeHtml(productTitle(product,variant))}</h3>${productCategoryButton(product)}${cardSpecsTemplate(variant)}${sleepSize?`<p class="product-sleep-size">Спальное место: <strong>${escapeHtml(sleepSize)}</strong></p>`:''}${selectors}<div class="product-bottom">${priceTemplate(variant)}<button class="quick-add" data-add="${escapeAttr(product.id)}" data-source="${variant.sourceId}">Добавить в заказ</button></div></div></article>`;
}

function detailGallery(images,name){
  const navigation=images.length>1?`<div class="gallery-navigation"><button class="gallery-nav previous" type="button" data-gallery-photo="-1" aria-label="Предыдущее фото">‹</button><button class="gallery-nav next" type="button" data-gallery-photo="1" aria-label="Следующее фото">›</button></div>`:'';
  return`<div class="gallery" data-gallery-index="0"><div class="gallery-stage"><img class="gallery-main" id="galleryMain" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Увеличить фото: ${escapeAttr(stripModel(name))}" style="cursor:zoom-in" src="${escapeAttr(imageUrl(images[0]))}" alt="${escapeAttr(stripModel(name))}" loading="eager" fetchpriority="high" decoding="async">${navigation}<span class="sr-only" data-gallery-status aria-live="polite">Фото 1 из ${images.length}</span></div><div class="thumbnails">${images.map((src,i)=>`<button class="thumbnail ${i===0?'active':''}" type="button" data-image="${escapeAttr(imageUrl(src))}" aria-label="Показать фото ${i+1} из ${images.length}"><img src="${escapeAttr(imageUrl(src))}" alt="Фото ${i+1}" loading="eager" fetchpriority="low" decoding="async"></button>`).join('')}</div></div>`;
}

function detailTemplate(product,variant){
  const images=curateGallery(product,variant),favorite=state.favorites.includes(product.id),selectors=variantChoices(product,variant,'detail');
  return`<div class="detail-scroll"><article class="detail" data-detail-id="${escapeAttr(product.id)}">${detailGallery(images,productTitle(product,variant))}<div class="detail-copy">${detailCategoryTemplate(product)}<h2>${escapeHtml(productTitle(product,variant))}</h2>${priceTemplate(variant,true)}${selectors}<div class="variant-section"><div class="variant-label"><strong>Характеристики и размеры</strong><span>${escapeHtml(articleText(variant))}</span></div><p class="specs">${escapeHtml(variant.specs)}</p></div></div></article></div><div class="detail-sticky-actions" role="group" aria-label="Действия с товаром"><button class="detail-favorite ${favorite?'active':''}" type="button" data-favorite="${escapeAttr(product.id)}" data-detail-favorite aria-pressed="${favorite}" aria-label="${favorite?'Убрать из избранного':'Добавить в избранное'}">${favorite?'♥':'♡'}</button><button class="primary-button" type="button" data-add="${escapeAttr(product.id)}" data-source="${variant.sourceId}">Добавить в корзину</button></div>`;
}

function auditVariantPresentation(products=state.products){
  const report={products:products.length,variants:0,withoutVisibleChoice:[],legacyHiddenChoices:0};
  products.forEach(product=>{
    const variants=product.variants||[];
    report.variants+=variants.length;
    if(variants.length<2)return;
    const choices=choiceOptions(product,variants[0]);
    if(choices.some(choice=>!choice.presentation.colors.length))report.withoutVisibleChoice.push(product.id);
    // The compact card shows up to eight 30px targets (six on a narrow phone).
    // +N expands the palette in place; every SKU remains selectable.
    const slots=window.matchMedia('(max-width:359px)').matches?6:8;
    if(choices.length>slots)report.legacyHiddenChoices+=choices.length-(slots-1);
  });
  console.info('[FORMA HOME variant audit]',report);
  window.lastVariantPresentationAudit=report;
  return report;
}

window.auditVariantPresentation=auditVariantPresentation;

async function changeCardPhoto(visual,delta){
  const product=state.products.find(item=>item.id===visual.dataset.cardGallery);
  if(!product)return;
  const full=await getFullProduct(product),variant=currentVariant(full,product._selected),images=curateGallery(full,variant);
  if(images.length<2)return;
  const current=Number(visual.dataset.photoIndex||0),next=(current+delta+images.length)%images.length;
  visual.dataset.photoIndex=String(next);
  const img=visual.querySelector('img');
  img.removeAttribute('data-deferred-src');
  img.src=imageUrl(images[next]);
}

document.addEventListener('click',event=>{
  const button=event.target.closest('[data-card-photo]');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  changeCardPhoto(button.closest('[data-card-gallery]'),Number(button.dataset.cardPhoto));
},true);

let cardSwipe=null;
document.addEventListener('pointerdown',event=>{
  const visual=event.target.closest('[data-card-gallery]');
  if(!visual||event.target.closest('button'))return;
  cardSwipe={visual,x:event.clientX,y:event.clientY};
},{passive:true,capture:true});
document.addEventListener('pointerup',event=>{
  if(!cardSwipe)return;
  const dx=event.clientX-cardSwipe.x,dy=event.clientY-cardSwipe.y,visual=cardSwipe.visual;
  cardSwipe=null;
  if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy))return;
  event.preventDefault();event.stopImmediatePropagation();
  visual.dataset.suppressOpen='true';
  setTimeout(()=>delete visual.dataset.suppressOpen,350);
  changeCardPhoto(visual,dx<0?1:-1);
},true);
document.addEventListener('click',event=>{
  const visual=event.target.closest('[data-card-gallery][data-suppress-open]');
  if(!visual)return;
  event.preventDefault();event.stopImmediatePropagation();
},true);

function activateGalleryPhoto(gallery,index){
  const thumbnails=[...gallery.querySelectorAll('.thumbnail')];
  if(!thumbnails.length)return;
  const next=(index+thumbnails.length)%thumbnails.length,button=thumbnails[next],main=gallery.querySelector('.gallery-main');
  main.src=button.dataset.image;
  thumbnails.forEach((thumbnail,thumbnailIndex)=>thumbnail.classList.toggle('active',thumbnailIndex===next));
  gallery.dataset.galleryIndex=String(next);
  gallery.querySelector('[data-gallery-status]').textContent=`Фото ${next+1} из ${thumbnails.length}`;
}

function changeGalleryPhoto(gallery,delta){if(gallery)activateGalleryPhoto(gallery,Number(gallery.dataset.galleryIndex||0)+delta)}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-gallery-photo],.gallery .thumbnail[data-image]');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  const gallery=button.closest('.gallery');
  if(button.dataset.galleryPhoto!==undefined)changeGalleryPhoto(gallery,Number(button.dataset.galleryPhoto));
  else activateGalleryPhoto(gallery,[...gallery.querySelectorAll('.thumbnail')].indexOf(button));
},true);

document.addEventListener('click',event=>{
  const button=event.target.closest('[data-detail-favorite]');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  toggleFavorite(button.dataset.favorite);
  const favorite=state.favorites.includes(button.dataset.favorite);
  button.classList.toggle('active',favorite);
  button.setAttribute('aria-pressed',String(favorite));
  button.setAttribute('aria-label',favorite?'Убрать из избранного':'Добавить в избранное');
  button.textContent=favorite?'♥':'♡';
},true);

let detailGallerySwipe=null;
document.addEventListener('pointerdown',event=>{
  const stage=event.target.closest('.gallery-stage');
  if(!stage||event.target.closest('button'))return;
  detailGallerySwipe={stage,x:event.clientX,y:event.clientY};
},{passive:true,capture:true});
document.addEventListener('pointerup',event=>{
  if(!detailGallerySwipe)return;
  const {stage,x,y}=detailGallerySwipe,dx=event.clientX-x,dy=event.clientY-y;
  detailGallerySwipe=null;
  if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy))return;
  event.preventDefault();event.stopImmediatePropagation();
  stage.dataset.suppressPhotoZoom='true';
  setTimeout(()=>delete stage.dataset.suppressPhotoZoom,350);
  changeGalleryPhoto(stage.closest('.gallery'),dx<0?1:-1);
},true);

document.addEventListener('click',event=>{
  if(!event.target.closest('[data-category-link]'))return;
  requestAnimationFrame(()=>$('#catalog').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
});

/* Accessible full-resolution photo viewer, created only when requested. */
(function(){
  let viewer=null,trigger=null;
  function initViewer(){
    if(viewer)return viewer;
    const style=document.createElement('style');style.id='photo-lightbox-styles';
    style.textContent=`
      dialog#photoLightbox{box-sizing:border-box;position:fixed;inset:0;max-width:none;max-height:none;width:min(100%,1280px);height:min(100%,960px);margin:auto;padding:0;border:0;border-radius:0;background:#F0EDE9;color:#3D4246;overflow:hidden}
      dialog#photoLightbox[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
      #photoLightbox::backdrop{background:rgba(32,32,32,.86)}
      #photoLightbox .photo-lightbox-controls{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));background:#F0EDE9;border-bottom:1px solid #DDD7D0}
      #photoLightbox button{box-sizing:border-box;min-width:44px;min-height:44px;padding:8px 12px;border:1px solid #DDD7D0;border-radius:4px;background:#F4F0EB;color:#3D4246;font:inherit;cursor:pointer}
      #photoLightbox .photo-lightbox-canvas{box-sizing:border-box;display:block;position:relative;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y pinch-zoom;background:#fff}
      #photoLightbox .photo-lightbox-picture{box-sizing:border-box;display:block;height:100%;width:100%;object-fit:contain;object-position:center;background:#fff}
      #photoLightbox.is-enlarged .photo-lightbox-picture{width:200%;height:200%;max-width:none;max-height:none;object-fit:contain;object-position:center}
      @media(max-width:640px){dialog#photoLightbox{width:100%;height:100%;height:100dvh}}
    `;
    document.head.append(style);
    viewer=document.createElement('dialog');viewer.id='photoLightbox';viewer.setAttribute('aria-label','Просмотр фотографии товара');
    viewer.innerHTML='<header class="photo-lightbox-controls"><button type="button" data-lightbox-magnify aria-pressed="false">Увеличить +</button><button type="button" data-lightbox-close aria-label="Закрыть фотографию">×</button></header><div class="photo-lightbox-canvas"><img class="photo-lightbox-picture" alt=""></div>';
    document.body.append(viewer);
    const canvas=viewer.querySelector('.photo-lightbox-canvas'),photo=viewer.querySelector('img'),zoom=viewer.querySelector('[data-lightbox-magnify]');
    function resetZoom(){viewer.classList.remove('is-enlarged');zoom.setAttribute('aria-pressed','false');zoom.textContent='Увеличить +';canvas.scrollTo(0,0)}
    zoom.addEventListener('click',e=>{e.stopPropagation();const enlarged=viewer.classList.toggle('is-enlarged');zoom.setAttribute('aria-pressed',String(enlarged));zoom.textContent=enlarged?'Уменьшить −':'Увеличить +';if(enlarged)requestAnimationFrame(()=>canvas.scrollTo(Math.max(0,(canvas.scrollWidth-canvas.clientWidth)/2),Math.max(0,(canvas.scrollHeight-canvas.clientHeight)/2)));else canvas.scrollTo(0,0)});
    viewer.querySelector('[data-lightbox-close]').addEventListener('click',e=>{e.stopPropagation();viewer.close()});
    viewer.addEventListener('cancel',e=>{e.preventDefault();viewer.close()});
    viewer.addEventListener('close',()=>{resetZoom();photo.removeAttribute('src');if(trigger?.isConnected)try{trigger.focus({preventScroll:true})}catch{trigger.focus()};trigger=null});
    document.getElementById('productDialog')?.addEventListener('close',()=>{if(viewer.open)viewer.close()});
    return viewer;
  }
  function open(image){
    if(!image?.getAttribute('src')||!document.getElementById('productDialog')?.open)return;
    const d=initViewer();
    if(typeof d.showModal!=='function'||d.open)return;
    trigger=image;const photo=d.querySelector('img');photo.src=image.currentSrc||image.src;photo.alt=image.alt;
    d.showModal();d.querySelector('[data-lightbox-close]').focus();
  }
  document.addEventListener('click',e=>{const image=e.target.closest?.('#productDialog #galleryMain');if(!image||image.closest('.gallery-stage')?.dataset.suppressPhotoZoom)return;e.preventDefault();e.stopImmediatePropagation();open(image)},true);
  document.addEventListener('keydown',e=>{const image=e.target.closest?.('#productDialog #galleryMain');if(!image||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();open(image)},true);
})();
