import sys
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory='/home/claude/mela/build/assets/www')); threading.Thread(target=srv.serve_forever,daemon=True).start()
W,Hh=int(sys.argv[1]) if len(sys.argv)>1 else 390,int(sys.argv[2]) if len(sys.argv)>2 else 800
shots=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport={'width':W,'height':Hh}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:m.type=='error' and er.append(m.text))
    def s(n): f=f'/tmp/u_{n}.png'; g.screenshot(path=f); shots.append(f)
    g.goto('http://127.0.0.1:8123/'); g.wait_for_timeout(900); g.fill('#nm','Mahe'); s('studio'); g.click('[data-t=hair]'); g.wait_for_timeout(200); s('hair'); g.click('#ok'); g.wait_for_timeout(700); s('home')
    g.click('#ho'); g.wait_for_timeout(500); g.click('[data-g=gap]'); g.wait_for_timeout(200)
    for i in range(3): g.click('#ab'); g.wait_for_timeout(200)
    g.wait_for_timeout(400); s('lobby'); g.click('#go',force=True); g.wait_for_timeout(1500); s('intro'); g.click('#ok'); g.wait_for_selector('#an',timeout=20000); g.wait_for_timeout(500); s('write')
    g.fill('#an','a very fat parrot'); g.click('#sn'); g.wait_for_selector('.ps[data-i]',timeout=30000); g.wait_for_timeout(500); s('pick'); g.click('.ps:not([disabled])'); g.wait_for_selector('#rv .stamp',timeout=30000); g.wait_for_timeout(500); s('reveal')
    print('errors',er, g.evaluate('__ui.AU.state')); b.close()
n=len(shots); im=Image.new('RGB',(W*4,Hh*((n+3)//4)))
for i,f in enumerate(shots): im.paste(Image.open(f),((i%4)*W,(i//4)*Hh))
im.save('/tmp/ui1.png')
