# Checks the 3D view: every place, lobby, themed and plain games, test tool, memory, lost graphics, 2D fallback. Usage: view3d.py WIDTH HEIGHT
import sys,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
W,Hh=int(sys.argv[1]),int(sys.argv[2])
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(Path(__file__).resolve().parent.parent/'web')));threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT=Path('/tmp/feat');OUT.mkdir(exist_ok=True);errs=[]
ME="localStorage.getItem('mela.me')||localStorage.setItem('mela.me',JSON.stringify({token:'abc',name:'Mahe',av:{skin:2,hair:5,eye:1,col:1,fit:2},lang:0,music:true,sfx:true,low:false}))"
with sync_playwright() as p:
    def page(args,init=ME):
        b=p.chromium.launch(args=['--no-sandbox']+args);g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:errs.append(str(e)));g.add_init_script(init);g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_selector('#mee',state='attached');g.wait_for_timeout(900);return b,g
    b,g=page(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);J=g.evaluate;w=g.wait_for_timeout
    J('Mela3D.slowOk=true');sh=lambda n:g.screenshot(path=str(OUT/f'v{W}_{n}.png'));clk=lambda q:J("q=>document.querySelector(q).click()",q)
    assert J("Mela3D.on")
    for q,lim in (('low',(90,60000)),('high',(180,200000))):
        J("q=>Mela3D.quality(q)",q)
        for t in ('mela','got','friends','potter','shameless'):
            J("t=>{__ui.me.cheeky=1;__ui.me.theme=t;__ui.home()}",t);w(450);sh(f'{t}_{q}');s=J("Mela3D.stats()");print(q,t,s['calls'],s['tris']);assert s['calls']<=lim[0] and s['tris']<=lim[1],(q,t,s)
    J("Mela3D.quality('low')");m=[]
    for k in range(20): J("t=>{__ui.me.theme=t;__ui.home()}",['mela','got','friends','potter','shameless'][k%5]);w(60);k>=5 and k%5==4 and m.append((J("Mela3D.stats().geos"),J("Mela3D.stats().tex")))
    print('memory',m);assert max(x[0] for x in m)-min(x[0] for x in m)<=3 and len({x[1] for x in m})==1 # one firework cloud may appear
    J("()=>{const x=document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),200)}");w(1200);assert J("Mela3D.stats().calls")>10;sh('restored')
    clk('#se');J("()=>{for(let i=0;i<5;i++)document.querySelector('#vr').click()}");w(700);assert g.query_selector('#lab');sh('lab')
    clk('#lab [data-g=beh][data-ph=vote]');g.wait_for_function("__ui.V&&__ui.V.ph=='vote'",timeout=15000);w(900);sh('game_theme');assert J("Mela3D.on");clk('#lab [data-a=x]')
    J("__ui.N.send({t:'lobby'})");w(1300);J("__ui.N.send({t:'set',k:'theme',v:'mela'})");w(700);sh('lobby');assert J("Mela3D.on")
    J("__ui.N.send({t:'start',game:'gap'})");w(1500);assert not J("Mela3D.on");sh('game_2d');J("__ui.N.send({t:'lobby'})");w(1300);assert J("Mela3D.on")
    clk('#hm');assert g.query_selector('#sheet #th');clk('#sheet [data-k=look] [data-v="2d"]');w(400);assert not J("Mela3D.on");sh('look2d');b.close()
    b,g=page(['--disable-gpu','--disable-software-rasterizer'],ME+";const _g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:_g.call(this,k,...a)}");assert not g.evaluate("Mela3D.on") and g.query_selector('.crowd svg');g.screenshot(path=str(OUT/f'v{W}_nowebgl.png'));b.close()
print(W,Hh,'3d ok, errors',errs);assert not errs
