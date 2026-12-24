import sys; sys.path.insert(0,'/home/claude/mela/tests'); from multi import *
with sync_playwright() as p:
    b,L=start(p,[(390,844),(360,640),(412,915),(800,1280)],['Mahe','Dadi Ji','Bunty Bhaiya','Chachi']); pump(L,300)
    for x in L: x.g.evaluate("document.documentElement.classList.add('t')")
    clk(L[0],'#ho'); pump(L,500)
    for x in L[1:]:
        clk(x,'#jo'); pump(L,200)
        if x is L[1]: pump(L,900); snap(x,'join'); over(x,'join')
        until(L,lambda:x.g.query_selector('.tk'),10,'find'); clk(x,'.tk'); until(L,lambda:ph(x)=='lobby',10,'join')
    pump(L,3200); snap(L[0],'lobby0'); snap(L[1],'lobby1'); snap(L[3],'lobbyT'); [over(x,'lobby') for x in L]
    # throw a tomato and speak
    clk(L[1],'.pch:not(.meh)'); pump(L,150); clk(L[1],'[data-f=tam]'); clk(L[2],'#dn'); L[2].g.evaluate("__ui.N.send({t:'fx',k:'q1'})"); pump(L,800); snap(L[0],'fx')
    clk(L[0],'[data-g=beh]'); pump(L,200); 
    if len(sys.argv)>1: clk(L[0],'[data-k=twin] [data-v="1"]'); pump(L,200)
    clk(L[0],'#go'); until(L,lambda:all(ph(x)=='intro' for x in L),10,'intro'); pump(L,1200); snap(L[1],'intro'); [over(x,'intro') for x in L]
    rounds=0; seen=set()
    t0=time.time()
    while ph(L[0])!='results' and time.time()-t0<240:
        k=ph(L[0]); st=set(ph(x) for x in L); key=L[0].g.evaluate("__ui.V.key")
        if k in('intro','talk'): 
            if k not in seen and k=='talk': pump(L,600); seen.add(k); snap(L[1],k); snap(L[3],k+'T'); [over(x,k) for x in L]
            [clk(x,'#ok') for x in L]
        elif k=='deal':
            if k not in seen:
                seen.add(k); pump(L,500); imp=[x for x in L if x.g.evaluate("__ui.V.g.card&&__ui.V.g.card.imp")]; oth=[x for x in L if x not in imp]
                snap(L[0],'deal'); 
                for x in (imp[:1]+oth[:1]): x.g.evaluate("document.querySelector('#cd').classList.add('open')")
                pump(L,500); [snap(x,'card%d'%i) for i,x in enumerate(imp[:1]+oth[:1])]; [over(x,k) for x in L]
            [clk(x,'#ok') for x in L]
        elif k=='clue':
            if k not in seen: seen.add(k); pump(L,700); cur=[x for x in L if x.g.query_selector('#sd')]; snap(cur[0],'clueme'); snap([x for x in L if x not in cur][0],'clue'); [over(x,k) for x in L]
            pump(L,650); [clk(x,'#sd') for x in L]
        elif k=='vote':
            if k not in seen: pump(L,400)
            impid=None
            for x in L:
                me=x.g.evaluate("__ui.V.you"); q=f'button.pch' if rounds else 'button.pch'
                ids=x.g.evaluate("[...document.querySelectorAll('button.pch')].map(e=>e.dataset.p)")
                tgt=ids[0]; clk(x,f'button.pch[data-p="{tgt}"]')
            if k not in seen: seen.add(k); pump(L,750); snap(L[1],'vote'); snap(L[2],'vote2'); [over(x,k) for x in L]
        elif k=='unmask' and k not in seen: seen.add(k); pump(L,1900); snap(L[2],'unmask1'); pump(L,2900); snap(L[2],'unmask2'); snap(L[1],'unmask3'); [over(x,k) for x in L]
        elif k=='guess':
            if k not in seen: seen.add(k); pump(L,500); i=[x for x in L if x.g.query_selector('[data-w]')][0]; snap(i,'guess'); snap([x for x in L if x is not i][0],'guess2'); [over(x,k) for x in L]
            [clk(x,'[data-w]') for x in L]
        elif k=='end':
            if k not in seen: seen.add(k); pump(L,900); snap(L[1],'end'); snap(L[2],'end2'); [over(x,k) for x in L]
            clk(L[0],'#ok')
        pump(L,250)
    until(L,lambda:all(ph(x)=='results' for x in L),10,'results'); pump(L,2600); snap(L[0],'res0'); snap(L[1],'res1'); snap(L[3],'resT'); [over(x,'results') for x in L]
    # drop a guest and let it come back by itself
    J.stdin.write('2\tcut\n'); J.stdin.flush(); pump(L,700); snap(L[2],'lost'); until(L,lambda:not L[2].g.query_selector('.reco'),12,'reconnect'); print('reconnected, phase',ph(L[2]))
    clk(L[0],'#bm'); until(L,lambda:all(ph(x)=='lobby' for x in L),10,'back to lobby'); pump(L,1200)
    L[0].g.evaluate("__ui.N.quit();__ui.home()"); until(L,lambda:all(ph(x) in (None,False) for x in L[1:]),8,'host closing'); print('seen',seen,'errors',errs); b.close()
sheet(shots,'/tmp/beh.png'); J.kill()
