# Drives the 1.1 features on one screen size. Usage: features.py WIDTH HEIGHT [lang]
import sys,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
W,Hh,LG=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]) if len(sys.argv)>3 else 0
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(Path(__file__).resolve().parent.parent/'web')));threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT=Path('/tmp/feat');OUT.mkdir(exist_ok=True);errs=[]
OV='''()=>{const o=[];document.querySelectorAll('#app button,#app .tag,#app .ghead,#app .board,#app .tl i,#app .keys button,#app .fig,#app .c,#app .ds,#sheet .board').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;let q=e.parentElement;while(q&&q.id!='app'){if(/auto|scroll/.test(getComputedStyle(q).overflowY))return;q=q.parentElement}if(r.left<-8||r.right>innerWidth+8||r.top<-6||r.bottom>innerHeight+6)o.push((e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});document.querySelectorAll('.mid').forEach(e=>{if(e.scrollHeight>e.clientHeight+4)o.push('mid clipped '+e.scrollHeight+'>'+e.clientHeight)});return o.slice(0,4)}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':W,'height':Hh});g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_selector('#nm');J=g.evaluate;w=g.wait_for_timeout
    def s(n):
        g.screenshot(path=str(OUT/f'{W}_{Hh}_{LG}_{n}.png'));r=J(OV);r and print(W,Hh,n,r)
    g.fill('#nm','Mahe');J("Object.assign(__ui.me.av,{spec:0,head:0,skin:1,mooch:0,prop:0});__ui.me.lang=%d;MelaT.set(%d)"%(LG,LG));g.click('[data-t=face]');v=[]
    for i in range(4): g.click(f'#op [data-k=eye][data-i="{i}"]');v.append(J("document.querySelector('#tp svg').innerHTML"))
    assert len(set(v))==4,'eye styles look the same'
    assert J("['idle','talk','happy','sly','shock','sad'].every(m=>new Set([0,1,2,3].map(eye=>MelaAvatar.avatar({eye},{mood:m}))).size===4)")
    s('eyes');g.click('#ok');w(400);J("document.querySelector('#ho').click()");w(300)
    J("()=>{const R=__ui.N.room;['Dadi','Chachi','Bunty Bhaiya','Golu','Pinky','Mama ji','Babu Bhaiya'].forEach((n,i)=>R.msg(i+1,{t:'hi',v:MelaEngine.PROTO,token:'k'+i,name:n,av:MelaAvatar.randomAv()}))}");w(3200)
    clk=lambda q:J("q=>document.querySelector(q).click()",q)
    send=lambda o:J("o=>__ui.N.send(o)",o)
    ph=lambda:J("__ui.V.ph")
    def to(x): g.wait_for_function("x=>__ui.V.ph==x&&!document.querySelector('#curtain.shut')",arg=x,timeout=15000);w(500)
    skip=lambda:send({'t':'skip'})
    for k in ('beh','cha','han','gap'): send({'t':'set','game':k});w(250);s('lobby_'+k)
    clk('#hm');w(150);clk('#th');w(300);s('themes');clk('#sheet [data-k=cheeky] [data-v="1"]');w(200);assert g.query_selector('#sheet .shameless');
    for th in ('got','friends','potter','shameless'):
        clk(f'#sheet .{th}') if g.query_selector(f'#sheet .{th}') else None;w(200);assert J("document.documentElement.dataset.th")==th
        clk('#sheet [data-x]');w(500);s('lobby_'+th);clk('#hm');w(60);clk('#th');w(150)
    clk('#sheet .potter');w(150);clk('#sheet [data-x]')
    send({'t':'start','game':'beh'});to('intro');s('beh_intro');skip();to('deal');J("()=>{const R=__ui.N.room;R.g.imp='p2';R.push();const k=__ui.V}");J("document.querySelector('#cd').classList.add('open')");w(500);s('card')
    while ph()!='vote': skip();w(150)
    w(500);J("()=>{const R=__ui.N.room;for(const c of [1,2,3,4,5])R.msg(c,{t:'act',key:R.key,a:'vote',id:R.conn[0]})}");w(400);assert J("document.querySelectorAll('.vtd').length")==5;s('vote')
    while ph()!='end': skip();w(150)
    w(500);s('end');send({'t':'lobby'});w(1100);send({'t':'set','k':'theme','v':'got'})
    send({'t':'start','game':'cha'});to('intro');s('cha_intro');J("__ui.N.room.g.order=['p1','p2','p3','p4','p5','p6','p7','p8']");skip();to('ready');s('ready_actor');clk('#sw');w(150);clk('#gg');to('mime');w(300);s('mime_actor');clk('button.pch');to('mimed');s('mimed');assert J("__ui.V.g.pts.p1")==150
    clk('#ok');to('ready');assert J("!__ui.V.g.word");s('ready_other');J("()=>{const R=__ui.N.room;R.msg(1,{t:'act',key:R.key,a:'go'})}");to('mime');assert J("!__ui.V.g.word");s('mime_other');J("()=>{const R=__ui.N.room;R.g.r=R.g.rounds;R.go('mimed',9000);R.timeUp()}");to('results');w(1200);s('cha_results');send({'t':'lobby'});w(1100)
    send({'t':'set','k':'theme','v':'mela'});send({'t':'start','game':'han'});to('intro');s('han_intro');skip();to('spell')
    def word(x): J("x=>{const R=__ui.N.room;R.g.word=x;R.g.up=x.toUpperCase();for(const i in R.g.tried)R.g.tried[i]='';R.g.fin=[];R.done={};R.push()}",x)
    word('Zindagi Na Milegi Dobara');w(300);s('spell0')
    for l in 'AIXQ': clk(f'[data-l={l}]');w(120)
    J("()=>{const R=__ui.N.room;for(const l of 'ZINDAGMLEOBR')R.msg(1,{t:'act',key:R.key,a:'let',l});for(const l of 'XQVWYUK')R.msg(2,{t:'act',key:R.key,a:'let',l})}");w(400);s('spell1');assert J("__ui.V.g.lives.p1")==5
    for l in 'WVYUK': clk(f'[data-l={l}]');w(80)
    w(300);s('spell_dead');skip();to('spelt');s('spelt');clk('#ok');to('spell');word('Jaisalmer desert')
    for l in 'JAISLMERDT': clk(f'[data-l={l}]');w(80)
    w(300);s('spell_won');J("()=>{const R=__ui.N.room;R.g.r=R.g.rounds;R.timeUp();R.timeUp()}");to('results');w(1000);s('han_results')
    print(W,Hh,'features ok, errors',errs);b.close()
