import os,subprocess,threading,queue,json,time,sys,functools,random
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(H,directory='/home/claude/mela/web')); threading.Thread(target=srv.serve_forever,daemon=True).start()
J=subprocess.Popen(['java','-cp','/tmp/nt','uk.co.mahemishra.mela.Bridge'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,encoding='utf8',bufsize=1)
Q=queue.Queue(); threading.Thread(target=lambda:[Q.put(l.rstrip('\n')) for l in J.stdout],daemon=True).start()
SHIM='''(()=>{const c=(...a)=>window.jcall(a.map(String).join('\\t'));window.MelaNative={ready(){window.__rdy=1},host(m){c('host',m);return true},setMeta(m){c('setMeta',m)},stopHost(){c('stopHost')},send(i,t){c('send',i,t)},find(){c('find')},stopFind(){c('stopFind')},join(i,p){c('join',i,p)},leave(){c('leave')},toHost(t){c('toHost',t)},code(){return '43-17'},codeToIp(x){return x=='2-2'?'127.0.0.1':''},hasNet(){return true},vibrate(){},shareApk(){window.__shared=1},openWifi(){},exit(){window.__exit=1}}})()'''
# Four software drawn 3D pages choke a test machine, so network tests use the 2D look unless MELA3D=1. view3d.py covers 3D.
FLAT=";(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:g.call(this,k,...a)}})()"
class Phone: pass
errs=[]; shots=[]
def start(p,sizes,names,lang=()):
    b=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); L=[]
    for i,(sz,n) in enumerate(zip(sizes,names)):
        ph=Phone(); ph.i=str(i); ph.ctx=b.new_context(viewport={'width':sz[0],'height':sz[1]},has_touch=True); g=ph.g=ph.ctx.new_page(); ph.n=n
        g.on('pageerror',lambda e,n=n:errs.append(n+': '+str(e))); g.on('console',lambda m,n=n:m.type=='error' and errs.append(n+': '+m.text))
        def call(s,i=i): J.stdin.write(f'{i}\t{s}\n'); J.stdin.flush()
        g.expose_function('jcall',call); g.add_init_script(SHIM+('' if os.environ.get('MELA3D') else FLAT)); g.goto('http://127.0.0.1:8124/'); g.wait_for_selector('#nm'); g.fill('#nm',n)
        for _ in range(3): g.click('#di')
        g.click('#ok'); L.append(ph)
    return b,L
def pump(L,ms=60):
    end=time.time()+ms/1000
    while True:
        try:
            while True:
                a=Q.get_nowait().split('\t'); i,k=a[0],a[1]; g=L[int(i)].g; r=a[2:]
                if k in('in','gone'): r[0]=int(r[0])
                if k=='found': r[2]=int(r[2])
                g.evaluate('a=>window.__mela(...a)',[k]+r)
        except queue.Empty: pass
        if time.time()>end: return
        L[0].g.wait_for_timeout(12)
def until(L,f,t=30,what=''):
    e=time.time()+t
    while time.time()<e:
        if f(): return
        pump(L,60)
    raise SystemExit('TIMEOUT '+what+' '+str([x.g.evaluate("__ui.V&&__ui.V.ph") for x in L])+str(errs))
ph=lambda x:x.g.evaluate("__ui.V&&__ui.V.ph")
def clk(x,q):
    try: return x.g.evaluate("q=>{const e=document.querySelector(q);if(!e||e.disabled)return 0;e.click();return 1}",q)
    except Exception as e: return 0
def snap(x,n): f=f'/tmp/m_{n}.png'; x.g.screenshot(path=f); shots.append(f); return f
def over(x,n):
    r=x.g.evaluate('''()=>{const out=[];const W=innerWidth,H=innerHeight;document.querySelectorAll('#app button,#app .tag,#app .ghead,#app .board,#app .bub,#app .plate,#app .np,#app .ps').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;let q=e.parentElement,sc=false;while(q&&q.id!='app'){const o=getComputedStyle(q);if(/auto|scroll|hidden/.test(o.overflowY+o.overflowX)){sc=true;break}q=q.parentElement}if(sc)return;if(r.left<-8||r.right>W+8||r.top<-4||r.bottom>H+4)out.push((e.id||e.className||e.tagName)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});return out}''')
    if r: print('  overflow',n,x.n,r[:4])
def sheet(fs,out,h=620):
    ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]; rows=[];row=[];w=0
    for i in ims:
        if w+i.width>1960: rows.append(row);row=[];w=0
        row.append(i);w+=i.width+6
    rows.append(row); im=Image.new('RGB',(max(sum(i.width+6 for i in r) for r in rows),(h+6)*len(rows)))
    for k,r in enumerate(rows):
        x=0
        for i in r: im.paste(i,(x,k*(h+6)));x+=i.width+6
    im.save(out)
