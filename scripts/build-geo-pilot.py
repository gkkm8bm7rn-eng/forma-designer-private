#!/usr/bin/env python3
"""Build a read-only, additive FORMA HOME GEO pilot from the active release."""
from pathlib import Path
from html import escape
from urllib.parse import quote
from xml.etree import ElementTree as ET
import argparse
import json
import math
import posixpath
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "geo-pilot"
BASE = "https://gkkm8bm7rn-eng.github.io/forma-designer-private/"
PILOT = BASE + "geo-pilot/"
SELECT = ("model-89", "model-68", "model-101", "model-176", "model-63", "model-548")
CATEGORIES = {"stulya": ("1", "Стулья"), "horeca": ("18", "Мебель для HoReCa")}
E = lambda s: escape(str(s), quote=True)

def require(condition, message):
    if not condition:
        raise ValueError(message)

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def valid_id(value):
    return re.fullmatch(r"[a-zA-Z0-9-]+", str(value)) is not None

def price(v):
    x, retail = v.get("designerPrice"), v.get("retailPrice")
    return x if type(x) in (int, float) and type(retail) in (int, float) and math.isfinite(x) and math.isfinite(retail) and 0 < x <= retail else None

def money(x):
    return f"{x:,.2f}".rstrip("0").rstrip(".").replace(",", " ") + " ₽" if x is not None else "Уточнить в каталоге"

def old_link(m,v):
    return BASE + "#product=" + quote(m["id"]) + "&variant=" + quote(str(v["sourceId"]))

def model_url(m):
    return PILOT + "products/" + m["id"] + "/"

def variant_url(m,v):
    return model_url(m) + str(v["sourceId"]) + "/"

def image_url(v):
    return BASE + quote(v["primaryImage"], safe="/-._")

def variant_caption(v):
    # The catalog label can split decimal commas, e.g. 54,5 -> 5.
    # Preserve the unmodified specs and use the identifier in headings.
    return ("Артикул " + str(v["article"])) if v.get("article") else ("Код каталога " + str(v["sourceId"]))

def title_variant(m,v):
    return m["name"] + " — " + variant_caption(v)

def sitemap(urls):
    root = ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for url in sorted(urls): ET.SubElement(ET.SubElement(root,"url"), "loc").text = url
    return '<?xml version="1.0" encoding="UTF-8"?>\n'+ET.tostring(root,encoding="unicode")+"\n"

STYLE = """*{box-sizing:border-box}body{margin:0;background:#f0ede9;color:#201f1b;font:16px/1.6 system-ui,sans-serif}main,header,footer{max-width:1120px;margin:auto;padding:20px 24px}header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;border-bottom:1px solid #d8d4ca}a{color:#713322;text-underline-offset:4px}h1{font-family:Georgia,"Times New Roman",serif;font-size:clamp(28px,4vw,48px);line-height:1.13;font-weight:550;letter-spacing:-.03em}h2{font-size:23px;margin:18px 0 8px}p{max-width:80ch}nav{display:flex;flex-wrap:wrap;gap:18px}.brand{font-weight:650;letter-spacing:.15em;text-decoration:none}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:18px}.card{min-width:0;background:white;border:1px solid #d8d4ca;padding:18px;border-radius:4px}.card img,.detail img{display:block;width:100%;height:auto;max-height:350px;object-fit:contain;background:#fff}.detail{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,305px),1fr));gap:28px}.cta{display:inline-block;background:#713322;color:white;padding:10px 16px;border-radius:4px;text-decoration:none}.note{color:#686760;font-size:14px}.price{font-size:20px;font-weight:600}footer{border-top:1px solid #d8d4ca}a:focus-visible{outline:2px solid #713322;outline-offset:3px}h1,h2,p{overflow-wrap:anywhere}.crumb{font-size:14px}"""
NOTE = "Цены и характеристики взяты из каталога FORMA HOME. Перед заказом уточняйте актуальную цену, наличие и условия бонуса в основном каталоге."

def page(title, desc, canonical, body, structured=None, image=None):
    ld = ""
    if structured:
        # Script context: prevent any data from ending the script element.
        ld = '<script type="application/ld+json">' + json.dumps(structured,ensure_ascii=False).replace("<","\\u003c") + "</script>"
    og_image = f'<meta property="og:image" content="{E(image)}">' if image else ""
    html = f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)} | FORMA HOME</title>
<meta name="description" content="{E(desc)}"><link rel="canonical" href="{E(canonical)}">
<meta property="og:title" content="{E(title)} | FORMA HOME"><meta property="og:description" content="{E(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{E(canonical)}">{og_image}{ld}
<style>{STYLE}</style></head><body>
<header><a class="brand" href="{PILOT}">FORMA HOME</a><nav><a href="{PILOT}stulya/">Стулья</a><a href="{PILOT}horeca/">Мебель для HoReCa</a><a href="{BASE}">Основной каталог</a><a href="{BASE}journal/">Журнал</a></nav></header>
<main>{body}</main><footer><p class="note">{E(NOTE)}</p><nav><a href="{BASE}">Основной каталог FORMA HOME</a><a href="{BASE}#delivery">Доставка и оплата</a><a href="{BASE}journal/">Интерьерный журнал</a></nav></footer>
</body></html>"""
    # Keep metadata URLs canonical but make navigation work in a local preview.
    current = canonical.removeprefix(PILOT).rstrip("/") or "."
    def relative(match):
        target = match.group(1).rstrip("/") or "."
        return 'href="' + posixpath.relpath(target, current) + '/"'
    head, body = html.split("</head>", 1)
    body = re.sub(r'href="' + re.escape(PILOT) + r'([^"]*)"', relative, body)
    return head + "</head>" + body

def card(m):
    v = m["variants"][0]
    prices = [price(x) for x in m["variants"] if price(x) is not None]
    display = ("от " if len(set(prices)) > 1 else "") + money(min(prices)) if prices else money(None)
    return f'<article class="card"><a href="{model_url(m)}"><img loading="lazy" src="{E(image_url(v))}" alt="{E(m["name"])}"><h2>{E(m["name"])}</h2></a><p>{E(v.get("specs","").strip())}</p><p class="price">{E(display)}</p><p>Исполнений: {len(m["variants"])}</p><a href="{model_url(m)}">Все исполнения</a></article>'

def build():
    active = re.search(r"DATA_BASE='([^']+)'", (ROOT/"app.js").read_text())
    require(active, "Active data release missing")
    path = (ROOT / active.group(1)).resolve()
    require(path.is_relative_to(ROOT/"data/releases"), "Invalid release path")
    data = read_json(path/"catalog-index.json")
    cats = read_json(path/"category-assignments.json")
    routing = read_json(path/"catalog-routing.json")
    require(data["schemaVersion"] == 4 and cats["schemaVersion"] == routing["schemaVersion"] == 1, "Unsupported input schema")
    models = {m["id"]: m for m in data["products"]}
    require(len(models)==len(data["products"]), "Duplicate model ID")
    ids = {str(v["sourceId"]) for m in models.values() for v in m["variants"]}
    require(len(ids)==sum(len(m["variants"]) for m in models.values()), "Duplicate variant ID")
    require(all(str(k) not in ids and str(v) in ids for k,v in routing["aliases"].items()), "Invalid aliases")
    selected = [models[x] for x in SELECT]
    tracked = set(subprocess.check_output(["git","ls-tree","-r","--name-only","HEAD"], cwd=ROOT, text=True).splitlines())
    assignments = cats["assignments"]
    files = {}
    urls = []
    def add(relative,title,desc,body,structured=None,image=None):
        canonical = PILOT + (relative + "/" if relative else "")
        f = (relative+"/" if relative else "") + "index.html"
        require(f not in files,"Duplicate page")
        files[f] = page(title,desc,canonical,body,structured,image)
        urls.append(canonical)
    category_models = {}
    for slug,(code,label) in CATEGORIES.items():
        category_models[slug] = [m for m in selected if any(code in assignments[str(v["sourceId"])] for v in m["variants"])]
        require(category_models[slug], f"Empty category {slug}")
    require(set(m["id"] for ms in category_models.values() for m in ms)==set(SELECT),"Model outside pilot categories")
    add("", "Мебель для дизайнеров и комплектаторов", "Стулья, мебель для HoReCa, характеристики и специальные цены FORMA HOME.", '<h1>Мебель для дизайнеров и комплектаторов</h1><p>Специальные цены и бонус 20% для дизайнеров и комплектаторов. Условия бонуса уточняйте при заказе.</p><p>Здесь собрана небольшая часть ассортимента FORMA HOME: стулья для интерьерных проектов, барные стулья и столы из подборки HoReCa. Сравните размеры, материалы, цену и варианты исполнения. Полный ассортимент доступен в основном каталоге.</p><p>Для комплектации проекта проверьте размеры и материалы выбранного исполнения, затем перейдите к карточке конкретного товара: там доступны остальные фотографии и оформление заказа.</p><nav>'+''.join(f'<a class="cta" href="{PILOT}{slug}/">{E(label)}</a>' for slug,(_,label) in CATEGORIES.items())+'</nav><h2>Подборка моделей</h2><div class="grid">'+''.join(map(card,selected))+'</div>')
    for slug,(code,label) in CATEGORIES.items():
        guidance = {
            "stulya": "При подборе стульев для проекта сравните габариты, материалы каркаса и сиденья, а также цвет каждого исполнения.",
            "horeca": "При выборе мебели для кафе и ресторанов сравните габариты, материалы и варианты отделки. Перед заказом уточните у поставщика требования к эксплуатации в конкретном общественном пространстве."
        }[slug]
        add(slug,label,f"{label}: модели, характеристики, исполнения и цены FORMA HOME.",f'<p class="crumb"><a href="{PILOT}">Подборка</a></p><h1>{E(label)}</h1><p>{E(guidance)} Сравните цены для дизайнеров и комплектаторов.</p><div class="grid">'+''.join(map(card,category_models[slug]))+'</div>')
    for m in selected:
        require(valid_id(m["id"]), "Invalid model ID")
        variants = m["variants"]
        body = f'<p class="crumb"><a href="{PILOT}">Подборка</a></p><h1>{E(m["name"])}</h1><p>Варианты исполнения: {len(variants)}. Сравните характеристики и цены, затем откройте нужный вариант в основном каталоге.</p><div class="grid">'
        for v in variants:
            require(valid_id(v["sourceId"]) and v["primaryImage"] in tracked, "Missing or invalid variant image/ID")
            require(str(v["sourceId"]) in assignments, "Missing category assignment")
            body += f'<article class="card"><a href="{variant_url(m,v)}"><img loading="lazy" src="{E(image_url(v))}" alt="{E(title_variant(m,v))}"><h2>{E(variant_caption(v))}</h2></a><p>{E(v.get("specs","").strip())}</p><p class="price">{E(money(price(v)))}</p><a href="{variant_url(m,v)}">Характеристики</a> · <a href="{E(old_link(m,v))}">В каталоге</a></article>'
            title = title_variant(m,v)
            sku = v.get("article")
            desc = (v.get("specs") or title).strip()
            # Catalog data only. No invented stock claims, reviews, brand or ratings.
            product = {"@context":"https://schema.org","@type":"Product","name":title,"description":desc,"image":image_url(v),"url":variant_url(m,v)}
            if sku: product["sku"] = str(sku)
            if price(v) is not None: product["offers"] = {"@type":"Offer","price":price(v),"priceCurrency":"RUB","url":variant_url(m,v)}
            details = f'<p class="crumb"><a href="{PILOT}">Подборка</a> / <a href="{model_url(m)}">Все исполнения модели</a></p><h1>{E(title)}</h1><div class="detail"><img src="{E(image_url(v))}" alt="{E(title)}"><section><h2>Характеристики</h2><p>{E(desc)}</p><p>{("Артикул: "+E(sku)) if sku else ("Код каталога: "+E(v["sourceId"]))}</p><p>Цена для дизайнеров и комплектаторов</p><p class="price">{E(money(price(v)))}</p><p class="note">Наличие и условия заказа уточняйте в основном каталоге.</p><a class="cta" href="{E(old_link(m,v))}">Открыть товар в каталоге</a></section></div>'
            add("products/"+m["id"]+"/"+str(v["sourceId"]),title,desc,details,product,image_url(v))
        add("products/"+m["id"],m["name"],f"{m['name']}: варианты исполнения и цены FORMA HOME.",body+"</div>",image=image_url(variants[0]))
    files["sitemap.xml"] = sitemap(urls)
    # The parent sitemap lists pages inside the project, including the journal.
    root_sitemap = sitemap([BASE, BASE+"journal/", BASE+"journal/01/"] + urls)
    return files, len(selected), sum(len(m["variants"]) for m in selected),path.name,root_sitemap

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    files, models, variants, release, root_sitemap = build()
    actual = {str(p.relative_to(OUT)) for p in OUT.rglob("*") if p.is_file()} if OUT.exists() else set()
    if args.check:
        require(actual==set(files),"Missing or stale output files")
        for f, content in files.items(): require((OUT/f).read_text()==content,f"Stale content: {f}")
        require((ROOT/"sitemap.xml").read_text()==root_sitemap,"Stale project sitemap")
    else:
        require(actual.issubset(files),"Unexpected output files: refusing to remove them")
        for f,content in files.items():
            dest=OUT/f
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_text(content,encoding="utf-8")
        (ROOT/"sitemap.xml").write_text(root_sitemap,encoding="utf-8")
    print(f"{models} models, {variants} variants, {len(files)-1} HTML pages, release {release}")

if __name__=="__main__":
    main()
