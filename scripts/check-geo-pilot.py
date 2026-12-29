from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse,unquote,parse_qs
from xml.etree import ElementTree as ET
import json,re,subprocess
root=Path(__file__).resolve().parents[1]; out=root/'geo-pilot'
base='https://gkkm8bm7rn-eng.github.io/forma-designer-private/'
release=root/re.search(r"DATA_BASE='([^']+)'",(root/'app.js').read_text())[1]
data=json.loads((release/'catalog-index.json').read_text())
mapping={(m['id'],str(v['sourceId'])):(m,v) for m in data['products'] for v in m['variants']}
tracked=set(subprocess.check_output(['git','ls-tree','-r','--name-only','HEAD'],cwd=root,text=True).splitlines())
class P(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.images=[];self.canonical=[];self.ld=[];self.inld=False;self.text=[];self.h1=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a':self.links.append(a['href'])
  if tag=='img':self.images.append(a['src']);assert a.get('alt')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a['href'])
  if tag=='script':assert a.get('type')=='application/ld+json';self.inld=True
  if tag=='h1':self.h1+=1
 def handle_endtag(self,tag):
  if tag=='script':self.inld=False
 def handle_data(self,d):
  if self.inld:self.ld.append(json.loads(d))
  else:self.text.append(d)
urls=[];old=set();structured=0;links=0
for f in sorted(out.rglob('index.html')):
 p=P();p.feed(f.read_text());assert p.h1==1
 relative=f.parent.relative_to(out).as_posix()
 canonical=base+'geo-pilot/'+('' if relative=='.' else relative+'/')
 assert p.canonical==[canonical], (f,p.canonical)
 urls.append(canonical)
 for href in p.links:
  if href.startswith(base):
   if '#product=' in href:
    q=parse_qs(urlparse(href).fragment); key=(q['product'][0],q['variant'][0]);assert key in mapping;old.add(key)
   else:assert href in {base,base+"journal/",base+"#delivery"}
  else:
   assert not urlparse(href).scheme and (f.parent/href/'index.html').is_file(),(f,href)
   links+=1
 for img in p.images:
  assert img.startswith(base) and unquote(img[len(base):]) in tracked
 for d in p.ld:
  structured+=1;assert d['@type']=='Product' and d['url']==canonical
  parts=relative.split('/');m,v=mapping[tuple(parts[-2:])]
  assert d['image']==base+v['primaryImage']; assert d['offers']['price']==v['designerPrice'];assert d['offers']['priceCurrency']=='RUB';assert 'availability' not in d['offers']
  assert v['specs'].strip() in ''.join(p.text); assert any('#product='+m['id']+'&variant='+str(v['sourceId']) in href for href in p.links)
sitemap=ET.parse(out/'sitemap.xml');assert sorted(urls)==sorted(el.text for el in sitemap.findall('.//{*}loc'));assert len(urls)==20 and len(old)==structured==11
project_sitemap=ET.parse(root/'sitemap.xml')
assert sorted(el.text for el in project_sitemap.findall('.//{*}loc'))==sorted(urls+[base,base+'journal/',base+'journal/01/'])
assert 'href="../geo-pilot/"' in (root/'journal/index.html').read_text()
# Check text and structured data titles are unique per variant, and the original source specs are not altered.
names=[]
for f in sorted(out.glob('products/*/*/index.html')):
 p=P();p.feed(f.read_text());d=p.ld[0];names.append(d['name'])
 assert d['description']==mapping[tuple(f.parent.relative_to(out).parts[-2:])][1]['specs'].strip()
assert len(set(names))==len(names)==11
print(f'PASS: {len(urls)} canonical HTML pages, {links} navigable relative links, 11 valid old product links, 11 exact Product/Offer checks, all images tracked, sitemap exact; project sitemap exact; journal discovery link present')
