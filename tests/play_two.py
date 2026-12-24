import sys; sys.path.insert(0,'/home/claude/mela/tests'); from multi import *
with sync_playwright() as p:
    b,L=start(p,[(390,844),(320,568),(360,740),(412,915),(800,1280),(384,832)],['Mahe','Dadi Ji','Bunty','Chachi','Golu Bhaiya','Pinky']); pump(L,300)
    A=L[:]; late=L[5]; L[2].g.evaluate("__ui.me.lang=1;localStorage.setItem('mela.me',JSON.stringify(__ui.me))"); L[2].g.reload(); pump(L,700)
    clk(L[0],'#ho'); pump(L,400)
    for x in L[1:5]: clk(x,'#jo'); until(A,lambda:x.g.query_selector('.tk'),10,'find'); clk(x,'.tk'); until(A,lambda:ph(x)=='lobby',10,'join')
    P=L[:5]; pump(A,1500); snap(L[1],'lobbyS'); snap(L[2],'lobbyH'); [over(x,'lobby') for x in P]
    room=lambda js:L[0].g.evaluate("(()=>{const R=__ui.N.room,g=R.g;return "+js+"})()")
    for game in ('gap','chor'):
        clk(L[0],f'[data-g={game}]'); pump(A,250); clk(L[0],'[data-k=rounds] button'); pump(A,200); clk(L[0],'#go'); until(A,lambda:all(ph(x)=='intro' for x in P),10,'intro'); pump(A,1000); snap(L[1],game+'intro'); [over(x,game+'intro') for x in P]
        seen=set(); t0=time.time(); lastk=None
        while ph(L[0])!='results' and time.time()-t0<260:
            k=ph(L[0]); key=L[0].g.evaluate("__ui.V.key"); new=k not in seen
            if k=='intro': [clk(x,'#ok') for x in P]
            elif k=='write' and key!=lastk:
                lastk=key
                if new: seen.add(k); pump(A,500); snap(L[1],'write'); L[2].g.set_viewport_size({'width':360,'height':400}); pump(A,400); snap(L[2],'writekb'); over(L[2],'keyboard'); L[2].g.set_viewport_size({'width':360,'height':740}); [over(x,k) for x in P]
                for i,x in enumerate(P):
                    if i==3: clk(x,'#id'); pump(A,200)
                    else: x.g.evaluate("v=>{const e=document.querySelector('#an');if(e)e.value=v}",['a really quite long made up lie here yes','LIE <b>two</b>','lie two','','the neighbours'][i] if i!=0 or not new else room('g.q.a'))
                    clk(x,'#sn'); pump(A,120)
                if new: pump(A,300); snap(L[0],'writetruth'); L[0].g.evaluate("document.querySelector('#an')&&(document.querySelector('#an').value='kachra')"); clk(L[0],'#sn')
            elif k=='pick' and key!=lastk:
                lastk=key; pump(A,400)
                if new: seen.add(k); snap(L[1],'pick'); snap(L[2],'pickH'); [over(x,k) for x in P]
                for x in P: ids=x.g.evaluate("[...document.querySelectorAll('.ps:not([disabled])')].map(e=>e.dataset.i)"); clk(x,f'.ps[data-i="{random.choice(ids)}"]')
            elif k=='reveal':
                if new: seen.add(k); pump(A,2600); snap(L[1],'rev1'); pump(A,3400); snap(L[2],'rev2'); [over(x,k) for x in P]; until(A,lambda:ph(L[0])!='reveal' or L[0].g.query_selector('.gl'),40,'gains'); pump(A,400); snap(L[1],'revend')
                clk(L[0],'#ok')
            elif k=='bid' and key!=lastk:
                lastk=key; pump(A,700); tip=[x for x in P if x.g.evaluate("!!__ui.V.g.tip")]
                if new:
                    seen.add(k); snap(tip[0],'bidtip'); snap(L[1],'bidS'); snap([x for x in P if x not in tip and x!=L[1]][0],'bid'); [over(x,k) for x in P]
                    # someone turns up late and watches
                    clk(late,'#jo'); until(A,lambda:late.g.query_selector('.tk'),10,'late find'); clk(late,'.tk'); until(A,lambda:ph(late)=='bid',10,'late'); pump(A,900); snap(late,'late'); assert not late.g.query_selector('#lk')
                r=room('g.r')
                for i,x in enumerate(P): x.g.evaluate("v=>{const r=document.querySelector('#rg');if(r){r.value=v;r.oninput({target:r})}}",[200,200,50,0,10][i] if r==2 else [0]*5 if r==9 else random.randint(0,30)*10); 
                if new: snap(L[0],'bidset')
                [clk(x,'#lk') for x in P]
            elif k=='sold' and key!=lastk:
                lastk=key
                if new or room('g.why')=='raid': pump(A,6300 if new else 5200); snap(L[1],'sold%d'%room('g.r')); snap(L[2],'soldH%d'%room('g.r')); [over(x,k) for x in P]
                seen.add(k); until(A,lambda:L[0].g.query_selector('#ok') or ph(L[0])!='sold',14,'sold next'); clk(L[0],'#ok')
            pump(A,200)
        until(A,lambda:all(ph(x)=='results' for x in P),10,'results'); pump(A,2500); snap(L[1],game+'res'); snap(L[2],game+'resH'); [over(x,game+'res') for x in P]; clk(L[0],'#bm'); until(A,lambda:all(ph(x)=='lobby' for x in P),10,'lobby'); pump(A,900); print(game,seen)
    snap(L[0],'lobbyEnd')
    # behrupiya with similar words, everyone votes right, so the last guess runs
    clk(L[0],'[data-g=beh]'); pump(A,200); clk(L[0],'[data-k=twin] [data-v="1"]'); clk(L[0],'[data-k=rounds] button'); pump(A,200); clk(L[0],'#go'); until(A,lambda:all(ph(x)=='intro' for x in A),10,'i'); lastk=None; seen=set(); t0=time.time()
    while ph(L[0])!='results' and time.time()-t0<200:
        k=ph(L[0]); key=L[0].g.evaluate("__ui.V.key"); new=k not in seen
        if k in('intro','deal','talk'): [clk(x,'#ok') for x in A]
        elif k=='clue': pump(A,620); [clk(x,'#sd') for x in A]
        elif k=='vote' and key!=lastk: lastk=key; pump(A,300); imp=room('g.imp'); [clk(x,f'button.pch[data-p="{imp}"]') for x in A]; new and (pump(A,700),snap(L[2],'v2'),seen.add(k))
        elif k=='unmask' and new: seen.add(k); pump(A,2300); snap(L[1],'um1'); pump(A,2900); snap(L[1],'um2')
        elif k=='guess' and key!=lastk:
            lastk=key; pump(A,500); i=[x for x in A if x.g.query_selector('[data-w]')][0]; o=[x for x in A if x is not i][0]
            if new: seen.add(k); snap(i,'g1'); snap(o,'g2'); over(i,k); over(o,k)
            w=room('g.word'); i.g.evaluate("w=>[...document.querySelectorAll('[data-w]')].find(b=>b.dataset.w===w).click()",w)
        elif k=='end' and key!=lastk: lastk=key; new and (seen.add(k),pump(A,700),snap(L[2],'e1')); clk(L[0],'#ok')
        pump(A,150)
    print('twin',seen,ph(L[0]),'errors',errs); b.close()
sheet(shots,'/tmp/two.png',560); J.kill()
