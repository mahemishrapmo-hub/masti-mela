import sys; sys.path.insert(0,'/home/claude/mela/tests')
import threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8125),functools.partial(H,directory='/home/claude/mela/build/assets/www')); threading.Thread(target=srv.serve_forever,daemon=True).start()
shots=[];errs=[]
OV='''()=>{const o=[];document.querySelectorAll('#app button,#app .tag,#app .ghead,#app .board,#app .ch,#app .plate,#app .ps,#app .fig').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;let q=e.parentElement;while(q&&q.id!='app'){if(/auto|scroll|hidden/.test(getComputedStyle(q).overflowY))return;q=q.parentElement}if(r.left<-8||r.right>innerWidth+8||r.top<-6||r.bottom>innerHeight+6)o.push((e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});return o.slice(0,4)}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for (W,Hh) in ((360,640),(412,915)):
        g=b.new_page(viewport={'width':W,'height':Hh}); g.on('pageerror',lambda e:errs.append(str(e)))
        g.goto('http://127.0.0.1:8125/'); g.wait_for_selector('#nm'); g.fill('#nm','Mahe'); g.click('#ok'); g.wait_for_timeout(500)
        def s(n): f=f'/tmp/t_{W}_{n}.png'; g.screenshot(path=f); shots.append(f); r=g.evaluate(OV); r and print(W,n,r)
        g.evaluate("document.querySelector('#ho').click()"); g.wait_for_timeout(400)
        g.evaluate("""()=>{const R=__ui.N.room;['Dadi','Chachi','Bunty','Golu','Pinky','Mama ji','Phoofa ji'].forEach((n,i)=>R.msg(i+1,{t:'hi',v:MelaEngine.PROTO,token:'k'+i,name:n,av:MelaAvatar.randomAv()}));window.every=(f)=>{for(let c=0;c<8;c++)R.msg(c,Object.assign({t:'act',key:R.key},f(c,R.conn[c])))}}""")
        g.wait_for_timeout(3200); s('lobby')
        def to(ph): g.wait_for_function("ph=>__ui.V.ph==ph&&!document.querySelector('#curtain.shut')",arg=ph,timeout=20000); g.wait_for_timeout(700)
        def skip(): g.evaluate("__ui.N.send({t:'skip'})")
        g.evaluate("__ui.N.send({t:'start',game:'beh'})"); to('intro'); skip(); to('deal'); skip(); to('clue'); s('clue'); 
        while g.evaluate("__ui.N.room.phase")=='clue': skip(); g.wait_for_timeout(60)
        to('talk'); s('talk'); skip(); to('vote'); g.evaluate("every((c,id)=>({a:'vote',id:__ui.N.room.g.ids[c%3+(c%3==c?1:0)]}))"); g.wait_for_timeout(500); s('vote'); to('unmask'); g.wait_for_timeout(3000); s('unmask'); skip(); g.wait_for_timeout(300)
        while g.evaluate("__ui.N.room.phase")!='end': skip(); g.wait_for_timeout(100)
        to('end'); s('end'); g.evaluate("__ui.N.send({t:'lobby'})"); g.wait_for_timeout(1300)
        g.evaluate("__ui.N.send({t:'start',game:'gap'})"); to('intro'); skip(); to('write'); g.evaluate("every((c)=>({a:'ans',s:'my long lie number '+c+' from the village'}))"); to('pick'); s('pick'); g.evaluate("every((c)=>({a:'pick',i:__ui.N.room.g.opts.findIndex((o,i)=>i>=c%4&&!o.by.includes(__ui.N.room.conn[c]))}))"); to('reveal'); g.wait_for_timeout(2600); s('reveal'); g.wait_for_function("document.querySelector('.gl')",timeout=60000); g.wait_for_timeout(300); s('gains'); g.evaluate("__ui.N.send({t:'lobby'})"); g.wait_for_timeout(1300)
        g.evaluate("__ui.N.send({t:'start',game:'chor'})"); to('intro'); skip(); to('bid'); g.evaluate("__ui.N.room.g.bag['p1'].push({id:'bat',tag:MELA_CONTENT.ITEMS.find(i=>i.id==__ui.N.room.g.lot.id).tag,real:true,val:500,paid:0})"); g.evaluate("every((c)=>({a:'bid',b:c?c*40:470}))"); to('sold'); g.wait_for_timeout(9200); s('sold')
        g.evaluate("(()=>{const R=__ui.N.room;R.g.r=R.g.rounds;R.timeUp()})()"); to('results'); g.wait_for_timeout(1800); s('results'); g.close()
    print('errors',errs); b.close()
h=600; ims=[Image.open(f).convert('RGB') for f in shots]; ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]; n=len(ims)//2; im=Image.new('RGB',(sum(i.width+6 for i in ims[:n]),2*h+6)); 
for k in (0,1):
    x=0
    for i in ims[k*n:(k+1)*n]: im.paste(i,(x,k*(h+6))); x+=i.width+6
im=im.crop((0,0,im.width,im.height)); im.save('/tmp/ten.png'); print(im.size)
