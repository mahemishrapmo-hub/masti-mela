# Walks High Low on one screen size with 8 players. Usage: highlow.py WIDTH HEIGHT [lang]
import sys,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
W,Hh,LG=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]) if len(sys.argv)>3 else 0
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(Path(__file__).resolve().parent.parent/'web')));threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT=Path('/tmp/hilo');OUT.mkdir(exist_ok=True);errs=[]
FLAT=";(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:g.call(this,k,...a)}})()"
OV='''()=>{const o=[];document.querySelectorAll('#app button,#app .tag,#app .ghead,#app .board,#app .bar,#app .num,#app output,#app .big2,#app .gl').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.left<-4||r.right>innerWidth+4||r.top<-4||r.bottom>innerHeight+4)o.push((e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});document.querySelectorAll('.gc button').forEach(e=>e.scrollWidth>e.clientWidth+1&&o.push('text cut '+e.textContent));const d=document.querySelector('.duo');if(d&&d.clientHeight<90)o.push('middle squashed '+d.clientHeight);return o.slice(0,5)}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text));g.add_init_script(FLAT)
    g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_selector('#nm');J=g.evaluate;w=g.wait_for_timeout
    def s(n): w(420);g.screenshot(path=str(OUT/f'{W}_{Hh}_{LG}_{n}.png'));r=J(OV);r and print(W,Hh,n,r)
    def ph(k): g.wait_for_function("k=>__ui.V&&__ui.V.ph===k&&document.querySelector('#app .scr')",arg=k,timeout=20000)
    g.fill('#nm','Mahe');J("__ui.me.lang=%d;MelaT.set(%d)"%(LG,LG));g.click('#ok');w(300);J("document.querySelector('#ho').click()");w(300)
    J("()=>{const R=__ui.N.room;['Dadi','Chachi','Bunty Bhaiya','Golu','Pinky','Mama ji','Babu Bhaiya'].forEach((n,i)=>R.msg(90+i,{t:'hi',v:MelaEngine.PROTO,token:'x'+i,name:n,av:MelaAvatar.randomAv(MelaEngine.rnd)}))}")
    J("__ui.N.send({t:'set',game:'hilo'})");w(300);s('lobby');J("document.querySelector('#go').click()");ph('intro');w(500);s('intro')
    J("()=>{const R=__ui.N.room;MelaEngine.HILO.turn=60;R.timeUp();R.g.num=52;R.g.turn=R.g.order.indexOf(R.hostId());R.call_hilo()}");ph('call');s('mine')
    assert g.is_disabled('#cl'); g.click('[data-d="4"]');g.click('[data-d="7"]');s('typed');g.click('#cl');ph('held');s('held');ph('call');s('theirs')
    J("()=>{const R=__ui.N.room;R.g.lo=51;R.g.hi=53;R.g.turn=R.g.order.indexOf(R.hostId());R.call_hilo()}");w(300);g.click('[data-d="9"]');g.click('[data-d="9"]');assert g.is_disabled('#cl');s('bad');g.click('#dl');g.click('#dl');g.click('[data-d="5"]');g.click('[data-d="2"]');g.click('#cl');ph('hit');w(700);s('hit')
    J("()=>{const R=__ui.N.room;R.g.r=R.g.rounds;R.timeUp()}");ph('results');w(900);s('results');print(W,Hh,LG,'errors',errs);b.close()
