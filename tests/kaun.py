# Walks Sabse Zyada Kaun on one screen size with 8 players. Usage: kaun.py WIDTH HEIGHT [lang]
import sys,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
W,Hh,LG=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]) if len(sys.argv)>3 else 0
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(Path(__file__).resolve().parent.parent/'web')));threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT=Path('/tmp/kaun');OUT.mkdir(exist_ok=True);errs=[]
FLAT=";(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:g.call(this,k,...a)}})()"
OV='''()=>{const o=[];document.querySelectorAll('#app button,#app .tag,#app .ghead,#app .board,#app .bar,#app .num,#app output,#app .big2,#app .gl,#app .ask,#app .tr,#app .awl>div,#pzb .board').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.left<-4||r.right>innerWidth+4||r.top<-4||r.bottom>innerHeight+4)o.push((e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});document.querySelectorAll('.gc button').forEach(e=>e.scrollWidth>e.clientWidth+1&&o.push('text cut '+e.textContent));const d=document.querySelector('.duo');if(d&&d.clientHeight<90)o.push('middle squashed '+d.clientHeight);document.querySelectorAll('.tal,.awl').forEach(e=>e.scrollHeight>e.clientHeight+2&&o.push('list cut '+e.scrollHeight+'>'+e.clientHeight));return o.slice(0,5)}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text));g.add_init_script(FLAT)
    g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_selector('#nm');J=g.evaluate;w=g.wait_for_timeout
    def s(n): w(420);g.screenshot(path=str(OUT/f'{W}_{Hh}_{LG}_{n}.png'));r=J(OV);r and print(W,Hh,n,r)
    def ph(k): g.wait_for_function("k=>__ui.V&&__ui.V.ph===k&&document.querySelector('#app .scr')",arg=k,timeout=20000)
    g.fill('#nm','Mahe');J("__ui.me.lang=%d;MelaT.set(%d)"%(LG,LG));g.click('#ok');w(300);J("document.querySelector('#ho').click()");w(300)
    J("()=>{const R=__ui.N.room;['Dadi','Chachi','Bunty Bhaiya','Golu','Pinky','Mama ji','Babu Bhaiya'].forEach((n,i)=>R.msg(90+i,{t:'hi',v:MelaEngine.PROTO,token:'x'+i,name:n,av:MelaAvatar.randomAv(MelaEngine.rnd)}))}")
    J("__ui.N.send({t:'set',game:'kaun'})");w(300);s('lobby');J("document.querySelector('.seg[data-k=spicy] [data-v=\"1\"]').click()");w(200);assert J("__ui.V.set.kaun.spicy")==1
    J("MelaEngine.KAUN.vote=60;document.querySelector('#go').click()");ph('intro');w(500);s('intro');LONG="(()=>{const q=MELA_KAUN.QS.slice().sort((a,b)=>b.q[%d].length-a.q[%d].length)[0].id;__ui.N.room.g.qs[__ui.N.room.g.r]=q})()"%(LG,LG)
    J(LONG);J("__ui.N.room.timeUp()");ph('point');s('ask');g.locator('#cs button.pch').nth(2).click();w(200);g.locator('#cs button.pch').nth(4).click();w(200);assert J("__ui.V.g.mine===__ui.V.ids[4]&&document.querySelectorAll('.chosen').length===1");s('voted')
    g.click('#pz');g.wait_for_selector('#pzb');s('paused');l=J("__ui.V.left");w(1200);J("__ui.N.room.push()");w(100);assert J("__ui.V.left")==l;g.click('[data-z=go]');w(200);assert not g.query_selector('#pzb')
    VOTE="t=>{const R=__ui.N.room,I=R.g.ids;for(const c in R.conn)R.msg(+c,{t:'act',key:R.key,a:'vote',id:I[t[I.indexOf(R.conn[c])]]})}"
    def rnd(t,n): J(VOTE,t);ph('shown');w(1800);assert J("!document.querySelector('.tr.win')&&!document.querySelector('.vt em')"),'spoiler';g.wait_for_selector('#ok',timeout=15000);s(n);g.click('#ok')
    rnd([4,4,4,4,4,4,4,4],'all');ph('point');J(LONG);rnd([0,1,2,3,4,5,6,7],'none');ph('point');rnd([1,1,2,2,3,4,5,5],'tie');ph('point')
    J("()=>{const R=__ui.N.room;R.g.r=R.g.rounds}");J(VOTE,[1,1,0,1,3,4,5,6]);ph('shown');g.wait_for_selector('#ok',timeout=15000);g.click('#ok');ph('results');w(900);s('results')
    J("document.querySelector('#ag').click()");ph('intro');w(700);g.click('#pz');g.click('[data-z=lobby]');ph('lobby');assert not g.query_selector('#pzb');print(W,Hh,LG,'errors',errs);b.close()
