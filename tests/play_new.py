# Charades and Hangman across three pretend phones on the app's real networking, with a theme and one reconnect.
import sys; sys.path.insert(0,'/home/claude/mela/tests'); from multi import *
with sync_playwright() as p:
    b,L=start(p,[(390,844),(360,640),(412,915)],['Mahe','Dadi Ji','Chachi']); pump(L,300); clk(L[0],'#ho'); pump(L,500)
    for x in L[1:]: clk(x,'#jo'); until(L,lambda:x.g.query_selector('.tk'),10,'find'); clk(x,'.tk'); until(L,lambda:ph(x)=='lobby',10,'join')
    send=lambda x,o:x.g.evaluate("o=>__ui.N.send(o)",o)
    send(L[0],{'t':'set','k':'theme','v':'friends'}); until(L,lambda:all(x.g.evaluate("document.documentElement.dataset.th")=='friends' for x in L),5,'theme')
    for game in (sys.argv[1:] or ('cha','han','hilo','kaun')):
        if game=='hilo': send(L[0],{'t':'set','game':'hilo','k':'rounds','v':3})
        if game=='kaun': send(L[0],{'t':'set','game':'kaun','k':'rounds','v':5})
        send(L[0],{'t':'start','game':game}); until(L,lambda:all(ph(x)=='intro' for x in L),10,'intro'); [clk(x,'#ok') for x in L]; t0=time.time(); cut=0; seen=set()
        while ph(L[0])!='results' and time.time()-t0<150:
            k=ph(L[0]); seen.add(k)
            if k in('ready','mime','spell') and all(ph(x)==k for x in L):
                got=[x.g.evaluate("[__ui.V.ph,!!__ui.V.g.word]") for x in L]; has=[w for q,w in got]; assert any(q!=k for q,w in got) or sum(has)==(0 if k=='spell' else 1),(k,got)
            if k=='ready': [clk(x,'#gg') for x in L]
            if k=='mime': pump(L,650); [clk(x,'button.pch') for x in L]
            if k=='spell':
                if not cut: cut=1; J.stdin.write('2\tcut\n'); J.stdin.flush(); pump(L,300); until(L,lambda:not L[2].g.query_selector('.reco'),12,'reconnect')
                for x in L: x.g.evaluate("()=>{const b=[...document.querySelectorAll('#ky button:not([disabled])')];if(b.length)b[Math.random()*b.length|0].click()}")
            if k in('call','held') and all(ph(x)==k for x in L):
                got=[x.g.evaluate("[__ui.V.ph,'num' in __ui.V.g,__ui.V.key]") for x in L]; assert any(q!=k or n!=got[0][2] or not w for q,w,n in got),('number leaked',got)
            if k=='call':
                for x in L: x.g.evaluate("()=>{const v=__ui.V.g;if(!document.querySelector('#cl')||document.querySelector('#nv').textContent!='?')return;for(const c of String(v.lo+Math.random()*(v.hi-v.lo+1)|0))document.querySelector(`[data-d=\"${c}\"]`).click();document.querySelector('#cl').click()}")
            if k=='point' and all(ph(x)==k for x in L):
                got=[x.g.evaluate("[__ui.V.ph,'votes' in __ui.V.g]") for x in L]; assert any(q!=k or not w for q,w in got),('votes leaked',got)
                if not cut: cut=1; J.stdin.write('2\tcut\n'); J.stdin.flush(); pump(L,300); until(L,lambda:not L[2].g.query_selector('.reco'),12,'reconnect'); clk(L[0],'#pz'); until(L,lambda:all(x.g.query_selector('#pzb') for x in L),8,'pause everywhere'); clk(L[0],'[data-z=go]'); until(L,lambda:not any(x.g.query_selector('#pzb') for x in L),8,'resume everywhere')
                for x in L: x.g.evaluate("()=>{const b=[...document.querySelectorAll('#cs button.pch')];if(__ui.V.ph==='point'&&!__ui.V.g.mine)b[Math.random()*b.length|0].click()}")
            if k in('mimed','spelt','hit','shown'): clk(L[0],'#ok')
            pump(L,120)
        until(L,lambda:all(ph(x)=='results' for x in L),10,'results'); print(game,sorted(seen),L[1].g.evaluate("JSON.stringify(__ui.V.g.pts)")); pump(L,500); clk(L[0],'#bm'); until(L,lambda:all(ph(x)=='lobby' for x in L),10,'lobby'); pump(L,600)
    print('errors',errs); b.close()
J.kill()
