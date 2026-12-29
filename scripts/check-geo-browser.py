from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse,unquote
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,sys
from argparse import ArgumentParser
root=Path(__file__).resolve().parents[1]
parser=ArgumentParser();parser.add_argument('engine',choices=['chromium','webkit']);args=parser.parse_args()
remote='https://gkkm8bm7rn-eng.github.io/forma-designer-private/'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'
pages=sorted((root/'geo-pilot').rglob('index.html'))
assert len(pages)==20
with sync_playwright() as p:
 b=getattr(p,args.engine).launch()
 for width in [320,390,768,1440]:
  context=b.new_context(viewport={'width':width,'height':900},java_script_enabled=False)
  def route(r):
   url=r.request.url
   if url.startswith(remote):
    rel=unquote(url[len(remote):].split('?',1)[0].split('#',1)[0]);f=root/rel
    if f.is_file() and rel.startswith('assets/'): r.fulfill(path=f)
    else:r.abort()
   elif url.startswith(base):r.continue_()
   else:r.abort()
  context.route('**/*',route)
  page=context.new_page()
  for f in pages:
   url=base+str(f.parent.relative_to(root))+'/'
   res=page.goto(url,wait_until='load')
   assert res.status==200,(width,url,res.status)
   assert page.locator('h1').count()==1
   assert page.locator('h1').inner_text().strip()
   state=page.evaluate('''() => ({vw:innerWidth,sw:document.documentElement.scrollWidth,bad:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)})''')
   assert state['sw']<=state['vw'],(url,width,state)
   # Scroll every lazy image into view and wait for actual decode.
   for img in page.locator('img').all():
    img.scroll_into_view_if_needed()
    img.evaluate('(i) => i.decode()')
   if args.engine=='chromium' and width in [390,1440] and f.parent.relative_to(root).as_posix() in ['geo-pilot','geo-pilot/products/model-101/266']:
    page.evaluate('scrollTo(0,0)')
    shot=Path('/tmp/geo-previews')
    shot.mkdir(exist_ok=True)
    label='overview' if f.parent.relative_to(root).as_posix()=='geo-pilot' else 'product'
    page.screenshot(path=str(shot/f'{label}-{width}.png'),full_page=True)
  page.goto(base+'journal/')
  assert page.locator('a[href="./01/"]').count()==2
  page.get_by_role('link',name='Подборка мебели для дизайнеров и комплектаторов').click()
  assert page.url==base+'geo-pilot/'
  page.get_by_role('link',name='Стулья',exact=True).first.click()
  assert page.url==base+'geo-pilot/stulya/'
  print(f'PASS {args.engine} {width}px: 20 pages, all images decoded, no overflow, journal -> overview -> category, JS off')
  context.close()
 b.close()
srv.shutdown()
