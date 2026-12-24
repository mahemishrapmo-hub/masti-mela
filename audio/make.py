import numpy as np, subprocess, os, sys
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
SR=44100; rng=np.random.default_rng(7); OUT='/home/claude/mela/web/audio/'
SA=146.83
SEMI={'S':0,'r':1,'R':2,'g':3,'G':4,'m':5,'M':6,'P':7,'d':8,'D':9,'n':10,'N':11}
def f(n):  # "S", "S'" up octave, "S," down octave
    return SA*2**((SEMI[n[0]]+12*n.count("'")-12*n.count(","))/12)
t_=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,c,o=2): return sosfilt(butter(o,c,'low',fs=SR,output='sos'),x)
def hp(x,c,o=2): return sosfilt(butter(o,c,'high',fs=SR,output='sos'),x)
_c={}
def memo(fn):
    def w(*a,**k):
        key=(fn.__name__,a,tuple(k.items()))
        if key not in _c:_c[key]=fn(*a,**k)
        return _c[key]
    return w
@memo
def ks(fr,d,damp=.996,bright=.5,pos=.13):
    n=int(d*SR); per=SR/fr-.5; N=int(per); fc=per-N
    ex=np.zeros(n); b=rng.uniform(-1,1,N+1); b=lp(b,2000+9000*bright) if bright<1 else b
    ex[:N+1]=b; k=max(1,int(N*pos)); e2=ex.copy(); e2[k:]-=ex[:-k]
    a=np.zeros(N+3); a[0]=1; a[N]-=damp*.5*(1-fc); a[N+1]-=damp*.5; a[N+2]-=damp*.5*fc
    y=lfilter([1],a,e2); y*=np.minimum(1,(n-np.arange(n))/(.02*SR)); return y/np.max(np.abs(y))
@memo
def sitar(fr,d):
    y=ks(fr,d,.9975,.9,.08); z=np.tanh(3.2*y+.5)-np.tanh(.5); buzz=bp(z,1400,6500)
    sy=ks(fr*2,d,.998,.6)*.16; o=.72*y+.75*buzz+sy; return o/np.max(np.abs(o))
@memo
def tumbi(fr,d=.35):
    y=ks(fr*2,d,.985,1,.05); y=np.tanh(2*y); o=bp(y,350,7000); return o/np.max(np.abs(o))
@memo
def santoor(fr,d=1.2):
    a=ks(fr*2,d,.996,.9,.2); b=ks(fr*2*1.0025,d,.996,.9,.31); c=ks(fr*4,d,.99,.8)*.3; return (a+b+c)/2.3
def glide(notes,bpm,sw=0,port=.045,vib=5.6,vd=.012,rest_amp=0):
    """notes [(name or None, beats)] -> freq curve, amp curve"""
    F=[];A=[];last=None
    for nm,b in notes:
        n=int(round(b*60/bpm*SR))
        if nm is None: F.append(np.full(n,last or SA));A.append(np.zeros(n));continue
        fr=f(nm); s=np.full(n,fr); p=min(n,int(port*SR))
        if last: s[:p]=np.geomspace(last,fr,p)
        tt=np.arange(n)/SR; v=np.clip((tt-.14)/.2,0,1)*vd*np.sin(2*np.pi*vib*tt); s=s*(1+v); F.append(s)
        a=np.ones(n); at=min(n,int(.018*SR)); a[:at]=np.linspace(.35,1,at); rl=min(n,int(.05*SR)); a[-rl:]*=np.linspace(1,.35,rl); a*=1-.25*np.arange(n)/max(n,1); A.append(a); last=fr
    return np.concatenate(F),np.concatenate(A)
def smooth(a,ms=8):
    k=int(ms*SR/1000); return np.convolve(a,np.ones(k)/k,'same')
def shehnai(notes,bpm,octv=2):
    F,A=glide(notes,bpm,vd=.014); ph=2*np.pi*np.cumsum(F*octv)/SR; y=np.zeros(len(F))
    for h in range(1,15): y+=np.sin(h*ph+.3*h)*(1/h**.62)*np.where(F*octv*h<16000,1,0)
    y=.55*bp(y,700,1700)+.9*bp(y,1900,3600)+.25*y/3; y+=bp(rng.normal(0,.05,len(y)),1500,6000)*A
    y=np.tanh(1.1*y/np.max(np.abs(y)))*smooth(A); return lp(y,7500)/1.0
def been(notes,bpm):
    F,A=glide(notes,bpm,port=.07,vib=6.4,vd=.022); ph=2*np.pi*np.cumsum(F*2)/SR
    y=sum(np.sin(h*ph)*(1/h if h%2 else .45/h) for h in range(1,12)); d=2*np.pi*SA*2*np.arange(len(F))/SR
    dr=sum(np.sin(h*d)/h for h in range(1,8,2)); y=bp(y,300,3800); y=y/np.max(np.abs(y)); return (np.tanh(1.6*y)*smooth(A)+.1*dr*smooth(A,40))
def bansuri(notes,bpm,octv=2):
    F,A=glide(notes,bpm,port=.08,vib=5,vd=.008); ph=2*np.pi*np.cumsum(F*octv)/SR
    y=np.sin(ph)+.28*np.sin(2*ph)+.09*np.sin(3*ph); br=bp(rng.normal(0,1,len(y)),1500,5000)*.05; return (y/1.3+br)*smooth(A,25)
def harm(chord,d):
    t=t_(d); y=np.zeros(len(t))
    for n in chord:
        for det in (.997,1.003):
            p=2*np.pi*f(n)*2*det*t; y+=sum(np.sin(h*p)/h**1.1 for h in range(1,9))
    e=np.minimum(1,t/.012)*np.minimum(1,(d-t)/.03); y=lp(y,4200); return y/np.max(np.abs(y))*e
def bass(n,d):
    t=t_(d); fr=f(n)/2*(1+.15*np.exp(-t*60)); p=2*np.pi*np.cumsum(fr)/SR; y=np.sin(p)+.35*np.sin(2*p)+.12*np.sin(3*p); return np.tanh(1.3*y)*np.exp(-t*3.2/max(d,.2)*.6)*np.minimum(1,(d-t)/.02)
@memo
def dagga(v=1.0,d=.42):
    t=t_(d); fr=62+70*np.exp(-t*28); p=2*np.pi*np.cumsum(fr)/SR; y=np.sin(p)*np.exp(-t*9)+.35*np.sin(2.1*p)*np.exp(-t*20); y+=lp(rng.normal(0,1,len(t)),900)*np.exp(-t*90)*.9; return np.tanh(1.7*y)*v
@memo
def tilli(v=1.0,d=.14):
    t=t_(d); y=bp(rng.normal(0,1,len(t)),1700,5200)*np.exp(-t*60)*1.5+np.sin(2*np.pi*415*t*(1+.06*np.exp(-t*80)))*np.exp(-t*38)*.7+np.sin(2*np.pi*930*t)*np.exp(-t*60)*.35; return np.tanh(1.4*y)*v
@memo
def tna(fr=293.66,d=.4):
    t=t_(d); y=np.zeros(len(t))
    for k,(m,a,dc) in enumerate([(1,.25,14),(2,1,11),(3,.7,14),(4,.35,20),(5.1,.2,28)]): y+=a*np.sin(2*np.pi*fr*m*t)*np.exp(-t*dc)
    y+=hp(rng.normal(0,1,len(t)),3000)*np.exp(-t*240)*.8; return y/np.max(np.abs(y))
@memo
def ttin(fr=293.66,d=.6):
    t=t_(d); y=np.sin(2*np.pi*fr*t)*np.exp(-t*7)+.3*np.sin(2*np.pi*fr*2*t)*np.exp(-t*12)+hp(rng.normal(0,1,len(t)),2500)*np.exp(-t*300)*.4; return y/np.max(np.abs(y))
@memo
def tte(d=.09):
    t=t_(d); y=bp(rng.normal(0,1,len(t)),700,3200)*np.exp(-t*85); return y/np.max(np.abs(y))
@memo
def tge(d=.55,up=1.0):
    t=t_(d); fr=78+30*up*np.clip((t-.04)/.18,0,1)+40*np.exp(-t*70); p=2*np.pi*np.cumsum(fr)/SR; y=np.sin(p)*np.exp(-t*5.5)+.4*np.sin(2*p)*np.exp(-t*9)+lp(rng.normal(0,1,len(t)),1500)*np.exp(-t*150)*.6; return np.tanh(1.5*y)
@memo
def manj(d=.5,fr=3150):
    t=t_(d); y=sum(a*np.sin(2*np.pi*fr*m*t)*np.exp(-t*dc) for m,a,dc in [(1,1,9),(1.483,.7,11),(2.11,.5,15),(2.93,.3,22)]); return y/2.5
@memo
def ghung(d=.22,s=0):
    r=np.random.default_rng(s); n=int(d*SR); y=np.zeros(n)
    for _ in range(9):
        o=int(r.uniform(0,.06)*SR); fr=r.uniform(4200,8200); t=np.arange(n-o)/SR; y[o:]+=np.sin(2*np.pi*fr*t)*np.exp(-t*45)*r.uniform(.3,1)
    return y/np.max(np.abs(y))
@memo
def clap(d=.2,s=0):
    r=np.random.default_rng(40+s); n=int(d*SR); y=np.zeros(n)
    for o in (0,.009,.019,.031):
        i=int((o+r.uniform(0,.003))*SR); t=np.arange(n-i)/SR; y[i:]+=r.normal(0,1,n-i)*np.exp(-t*(170 if o<.03 else 32))
    y=bp(y,900,3600); return y/np.max(np.abs(y))
def ir(d=1.1,s=3,dark=5000):
    r=np.random.default_rng(s); n=int(d*SR); t=np.arange(n)/SR; return np.stack([lp(r.normal(0,1,n),dark)*np.exp(-t*5.2/d*1.1) for _ in range(2)])/18
class Mix:
    def __init__(s,beats,bpm,tail=2.0):
        s.bpm=bpm; s.n=int(round(beats*60/bpm*SR)); s.T=int(tail*SR); s.dry=np.zeros((2,s.n+s.T)); s.wet=np.zeros((2,s.n+s.T))
    def add(s,b,y,g=.5,pan=0,rv=.15):
        i=int(round(b*60/s.bpm*SR)); y=y[:s.n+s.T-i]; l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
        s.dry[0,i:i+len(y)]+=y*g*l*1.2; s.dry[1,i:i+len(y)]+=y*g*r*1.2; s.wet[0,i:i+len(y)]+=y*g*rv; s.wet[1,i:i+len(y)]+=y*g*rv
    def out(s,loop=True,dark=5000,rt=1.2,peak=.86,drive=1.15):
        I=ir(rt,dark=dark); w=np.stack([fftconvolve(s.wet[c],I[c])[:s.n+s.T] for c in (0,1)]); y=s.dry+w*3
        if loop: h=y[:,:s.n].copy(); tl=y[:,s.n:]; h[:,:tl.shape[1]]+=tl; y=h
        y=np.stack([hp(np.concatenate([c[-4000:],c]) if loop else np.concatenate([np.zeros(4000),c]),32)[4000:] for c in y])
        y=y/np.percentile(np.abs(y),99.7); y=np.tanh(drive*y*.8)/np.tanh(drive); return y/np.max(np.abs(y))*peak
def save(name,y,q=4):
    y=np.atleast_2d(y); y=np.repeat(y,2,0) if y.shape[0]==1 else y; pcm=(np.clip(y.T,-1,1)*32767).astype('<i2').tobytes(); wav='/tmp/%s.wav'%name
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-',wav],input=pcm,check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-c:a','libvorbis','-q:a',str(q),OUT+name+'.ogg'],check=True)
    r=20*np.log10(np.sqrt(np.mean(y**2))+1e-9); print(f'{name:10s} {y.shape[1]/SR:6.2f}s rms {r:6.1f} dB  {os.path.getsize(OUT+name+".ogg")//1024} KB')
def seq(s): # "S:1 R:.5 -:1"
    o=[]
    for w in s.split():
        n,b=w.split(':'); o.append((None if n=='-' else n,float(b)))
    return o

def mela():
    bpm=126; bars=24; M=Mix(bars*4,bpm)
    sw=.09
    for b in range(bars):
        B=b*4; full=b>=2; brk=b%8==7
        # bhangra chaal: DHA na na na | na DHA DHA na (in swung eighths)
        pat=[('D',0),('t',.5+sw),('t',1),('t',1.5+sw),('t',2),('D',2.5+sw),('D',3),('t',3.5+sw)]
        if brk: pat=[('D',0),('t',.25),('t',.5),('D',1),('t',1.25),('t',1.5),('D',2),('t',2.25),('D',2.5),('t',2.75),('D',3),('D',3.33),('D',3.66)]
        for k,o in pat:
            if k=='D': M.add(B+o,dagga(),.62,-.08,.08); M.add(B+o,tilli(),.2,.25,.12)
            else: M.add(B+o,tilli(),.23 if o%1<.1 else .17,.25,.12)
        if full:
            for o in (1,3): M.add(B+o,clap(s=b%3),.24 if b>=8 else .15,-.3,.3)
            for i in range(8): M.add(B+i*.5+(sw if i%2 else 0),ghung(s=i),.05 if i%2 else .09,.5,.1)
        for o,n in [(0,'S'),(1.5+sw,'S'),(2.5+sw,'P,'),(3,'S')] if b%4<2 else [(0,'n,'),(1.5+sw,'n,'),(2.5+sw,'P,'),(3,'P,')]: M.add(B+o,bass(n,.42),.34,0,.02)
    riffA="S:.5 S:.5 G:.5 S:.5 P:.5 G:.5 m:.5 G:.5 S:.5 S:.5 G:.5 S:.5 R:.5 n,:.5 S:1"; riffB="n,:.5 n,:.5 R:.5 n,:.5 m:.5 R:.5 G:.5 R:.5 S:.5 G:.5 P:.5 m:.5 G:.5 R:.5 S:1"
    for b in range(0,bars,2):
        q=0
        for i,(n,d) in enumerate(seq(riffA if (b//2)%2==0 else riffB)):
            M.add(b*4+q+(sw if q%1>.3 else 0),tumbi(f(n)*2 if b<8 or b>=16 else f(n)*2),.24 if (b<8 or b>=16) else .1,.38,.2); q+=d
    A1="P:1 P:.5 D:.5 n:1 D:.5 P:.5 m:1 G:.5 m:.5 P:2 G:1 G:.5 m:.5 P:1 m:.5 G:.5 R:1 G:.5 R:.5 S:2"
    A2="S':1 S':.5 R':.5 G':1 R':.5 S':.5 n:1 D:.5 n:.5 S':2 P:.5 D:.5 n:.5 S':.5 n:.5 D:.5 P:.5 m:.5 G:.5 m:.5 R:.5 G:.5 S:2"
    for st,p in ((8,A1),(12,A2),(16,A1),(20,A2)):
        nt=seq(p); y=lp(shehnai(nt,bpm,2),4200); M.add(st*4,y,.25,-.22,.4)
        if st>=16: M.add(st*4,bansuri(nt,bpm,4),.13,.35,.5)
    for b in range(bars):
        for o in (.5+sw,1.5+sw,2.5+sw,3.5+sw): M.add(b*4+o,harm(('S','G','P') if b%4<2 else ('n,','R','m'),.2),.085,-.45,.2)
    save('mela',M.out(),4)

def beh():
    bpm=92; bars=16; M=Mix(bars*4,bpm,3)
    for b in range(bars*4): 
        if b%4 in (0,2): pass
    for b in range(0,bars*4,4): # tanpura P S' S' S
        for o,n in ((0,'P,'),(1,"S"),(2,"S"),(3,'S,')): M.add(b+o,sitar(f(n),3.0),.11,(-.5,.3,.5,-.1)[int(o)],.5)
    for b in range(bars):
        B=b*4
        for k,o in [('ge',0),('te',.5),('na',1),('te',1.5),('tin',2),('te',2.5),('ge',2.75),('na',3),('te',3.5)]+([('na',3.25),('te',3.75)] if b%4==3 else []):
            M.add(B+o,{'ge':tge(),'te':tte(),'na':tna(),'tin':ttin()}[k],{'ge':.46,'te':.12,'na':.2,'tin':.16}[k],.12 if k!='ge' else -.12,.16)
        for o,n in [(0,'S'),(1.5,'S'),(2,'r'),(3.5,'S')] if b%4<2 else [(0,'P,'),(1.5,'P,'),(2,'d,'),(3,'N,')]: M.add(B+o,bass(n,.5),.32,0,.03)
        if b%2: M.add(B+3.5,manj(),.05,.6,.5)
    ph=["S':.5 -:.5 N:.5 d:.5 P:1 -:1","G:.5 m:.5 P:.5 d:.5 P:1 -:1","r':.5 S':.5 N:.5 S':.5 d:1 -:1","m:.5 G:.5 r:.5 G:.5 S:1 -:1"]
    for b in range(0,bars):
        if b<8 or b>=12:
            q=0
            for n,d in seq(ph[b%4]):
                if n: M.add(b*4+q,santoor(f(n)),.2,(-1)**b*.4,.55)
                q+=d
    M.add(16,bansuri(seq("-:2 P:1 d:1 P:.5 m:.5 G:1 m:2 G:1 r:1 S:2 -:2 N,:1 S:1"),bpm,2),.095,.15,.8)
    M.add(32,bansuri(seq("S':3 N:.5 S':.5 r':2 S':1 N:1 d:2 P:2 m:1 G:.5 m:.5 r:1 S:1"),bpm,2),.095,-.15,.8)
    save('beh',M.out(dark=3600,rt=2.0,drive=1.0),4)

def gap():
    bpm=116; bars=20; M=Mix(bars*4,bpm); sw=.12
    for b in range(bars):
        B=b*4
        for k,o in [('ge',0),('na',.5+sw),('te',1),('na',1.5+sw),('tin',2),('na',2.5+sw),('ge',3),('na',3.5+sw)]: M.add(B+o,{'ge':tge(),'te':tte(),'na':tna(),'tin':ttin()}[k],{'ge':.44,'te':.14,'na':.2,'tin':.16}[k],.1,.12)
        if b%4==3:
            for o in (2.75,3.25,3.66): M.add(B+o,tna(),.2,.1,.12)
        for o in (1,3): M.add(B+o,clap(s=1),.13,.3,.25)
        for i in range(8): M.add(B+i*.5+(sw if i%2 else 0),manj(.18,3600),.035 if i%2 else .02,-.5,.1)
        ch=[('S','G','P'),('S','G','P'),('m','D',"S'"),('P','N',"R'")][b%4]
        for o in (.5+sw,1.5+sw,2.5+sw,3.5+sw): M.add(B+o,harm(ch,.17),.13,-.35,.15)
        rt=['S','S','m,','P,'][b%4]; 
        for o,n in ((0,rt),(2,{'S':'P,','m,':'S','P,':'R'}[rt]),(3.5+sw,rt)): M.add(B+o,bass(n,.36),.34,0,.02)
    mel=["P:.5 G:.5 S:.5 G:.5 P:1 D:.5 P:.5","G:.5 G:.5 R:.5 G:.5 S:1 -:1","m:.5 D:.5 S':.5 D:.5 m:.5 D:.5 P:.5 m:.5","G:.5 m:.5 R:.5 G:.5 P,:.5 N,:.5 R:1"]
    mel2=["S':.5 -:.5 S':.5 N:.5 D:.5 P:.5 G:1","P:.5 -:.5 P:.5 m:.5 G:.5 R:.5 S:1","D:.5 D:.5 S':.5 S':.5 D:.5 P:.5 m:1","G:.5 P:.5 m:.5 G:.5 R:.5 N,:.5 S:1"]
    for b in range(bars):
        q=0; m=(mel if (b//4)%2==0 else mel2)[b%4]
        if 8<=b<12: continue
        for n,d in seq(m):
            if n: M.add(b*4+q+(sw if q%1>.3 else 0),sitar(f(n)*2,.7),.3,.2,.25)
            q+=d
    M.add(32,bansuri(seq("P:1 D:.5 P:.5 G:1 R:.5 G:.5 S:1.5 R:.5 G:2 m:1 D:.5 S':.5 D:1 P:.5 m:.5 G:.5 R:.5 N,:.5 R:.5 S:2"),bpm,4),.15,-.1,.45)
    M.add(64,bansuri(seq("P:1 D:.5 P:.5 G:1 R:.5 G:.5 S:1.5 R:.5 G:2 m:1 D:.5 S':.5 D:1 P:.5 m:.5 G:.5 R:.5 N,:.5 R:.5 S:2"),bpm,4),.09,-.3,.45)
    save('gap',M.out(),4)

def chor():
    bpm=104; bars=16; M=Mix(bars*4,bpm); sw=.14
    walk=[['S','G','P','d'],['P','m','G','r'],['S','G','m','P'],['d','P','N,','r']]
    for b in range(bars):
        B=b*4
        for i,n in enumerate(walk[b%4]): M.add(B+i,bass(n,.46),.42,0,.03); M.add(B+i,sitar(f(n),.5),.1,-.3,.1)
        for k,o in [('ge',0),('te',.5+sw),('na',1),('te',1.5+sw),('ge',2),('ge',2.5+sw),('na',3),('te',3.5+sw)]: M.add(B+o,{'ge':tge(),'te':tte(),'na':tna(220)}[k],{'ge':.36,'te':.15,'na':.22}[k],.15,.14)
        for o in (1,3): M.add(B+o,ghung(s=b),.13,.45,.3)
        if b%4==3: M.add(B+3.5+sw,clap(),.2,0,.4)
        for o in (.5+sw,2.5+sw): M.add(B+o,harm(('S','G','P') if b%4 in(0,2) else ('r','m','d'),.14),.09,.4,.15)
    a="S:.5 r:.5 G:1 G:.5 m:.5 G:.5 r:.5 S:1.5 N,:.5 S:2 G:.5 m:.5 P:1 P:.5 d:.5 P:.5 m:.5 G:.5 r:.5 G:.5 r:.5 S:2"
    c="P:1 d:.5 P:.5 m:.5 G:.5 m:1 G:.5 m:.5 G:.5 r:.5 S:2 S':1 N:.5 d:.5 P:1 m:.5 P:.5 G:.5 r:.5 N,:.5 r:.5 S:2"
    for st,p in ((4,a),(12,c)): M.add(st*4,been(seq(p),bpm),.17,-.12,.35)
    for b in (0,1,2,3,8,9,10,11):
        for o,n in [(0,"S'"),(.75,'N'),(1.5,'d'),(2.5,'P')] if b%2==0 else [(0,'m'),(.75,'G'),(1.5,'r'),(2.5,'S')]: M.add(b*4+o,santoor(f(n),.9),.19,.35,.5)
    save('chor',M.out(dark=4200,rt=1.4),4)

def one(d): return np.zeros(int(d*SR))
def put(y,t0,x,g=1): i=int(t0*SR); x=x[:max(0,len(y)-i)]; y[i:i+len(x)]+=x*g
def rev(y,a=.25,rt=.9,dark=5000): I=ir(rt,dark=dark); return np.stack([y+a*3*fftconvolve(y,I[c])[:len(y)] for c in (0,1)])
def fin(name,y,pk=.8,q=3): y=np.atleast_2d(y); n=min(int(.02*SR),y.shape[1]); y=y.copy(); y[:,-n:]*=np.linspace(1,0,n); save(name,y/np.max(np.abs(y))*pk,q)
def sfx():
    y=one(.13); put(y,0,tte(),.7); put(y,0,ghung(s=2),.25); fin('tap',y,.5)
    y=one(.18); t=t_(.18); y+=np.sin(2*np.pi*np.cumsum(300+900*t/.18)/SR)*np.exp(-t*22); fin('pop',y,.55)
    y=one(.45); t=t_(.45); n=rng.normal(0,1,len(t)); y=bp(n,500,2600)*np.sin(np.pi*t/.45)**2; fin('whoosh',y,.45)
    y=one(1.0); put(y,0,dagga(),1); put(y,0,tilli(),.7); put(y,.02,manj(),.25); fin('dhol',rev(y,.3),.9)
    y=one(3.0); T=0; k=0
    while T<1.9: put(y,T,tilli(),.25+.5*T/1.9); (k%4==0) and put(y,T,dagga(),.25+.5*T/1.9); T+=.085-.03*T/1.9; k+=1
    for o in (2.0,2.16,2.32): put(y,o,dagga(),1); put(y,o,tilli(),.8)
    put(y,2.32,manj(.6),.3); fin('roll',rev(y,.22),.88)
    y=one(1.3); [put(y,i*.085,santoor(f(n)*2),.7) for i,n in enumerate(["S","G","P","S'"])]; put(y,.26,manj(),.2); fin('right',rev(y,.35),.7)
    y=shehnai(seq("G:.35 r:.35 S:.35 N,:1.2"),120,2); t=np.arange(len(y))/SR; y=np.concatenate([y,one(.4)]); fin('wrong',rev(y,.25),.6)
    y=one(.7); [put(y,o,manj(.5,fr),g) for o,fr,g in ((0,2300,.7),(.07,3100,1),(.12,2750,.6))]; fin('coin',y,.55)
    y=one(1.1); [put(y,o,manj(.5,2200+i*170),.6) for i,o in enumerate((0,.06,.13,.19,.26,.32,.4,.47))]; fin('coins',y,.6)
    t=t_(.4); y=lp(rng.normal(0,1,len(t)),1400)*np.exp(-t*24)*1.4+np.sin(2*np.pi*np.cumsum(260*np.exp(-t*14)+50)/SR)*np.exp(-t*14); fin('splat',np.tanh(1.6*y),.8)
    y=one(2.6); r=np.random.default_rng(5)
    for i in range(170): o=r.uniform(0,2.2); put(y,o,clap(s=i%8),r.uniform(.1,.42)*(1-o/2.9))
    t=t_(2.6); v=sum(bp(r.normal(0,1,len(t)),c-90,c+110) for c in (520,760,1180,2400))*np.clip(t/.15,0,1)*np.exp(-t*1.3)*.35; y+=v
    for o,a,b in ((.25,1500,2500),(.95,1700,2700)): tt=t_(.42); put(y,o,np.sin(2*np.pi*np.cumsum(np.interp(tt,[0,.14,.25,.42],[a,b,a*1.15,b]))/SR)*np.sin(np.pi*tt/.42)**.5,.3)
    fin('cheer',rev(y,.2),.72)
    y=one(.5); put(y,0,santoor(f("S'")*2,.5),.6); t=t_(.12); put(y,0,np.sin(2*np.pi*np.cumsum(260+700*t/.12)/SR)*np.exp(-t*20),.5); fin('ladoo',y,.6)
    y=one(.16); put(y,0,tna(),.8); fin('tick',y,.45); y=one(.3); put(y,0,ttin(440),.8); fin('tock',y,.55)
    y=one(1.0); t=t_(.8); put(y,0,bp(rng.normal(0,1,len(t)),300,1700)*np.sin(np.pi*t/.8)**1.5,.8); [put(y,o,ghung(s=i),.28) for i,o in enumerate((.05,.18,.3,.42,.55,.66))]; fin('curtain',y,.6)
    y=one(1.4); t=t_(1.4); y+=sum(a*np.sin(2*np.pi*880*m*t)*np.exp(-t*dc) for m,a,dc in ((1,1,3),(2.02,.6,4),(2.9,.45,6),(4.1,.25,9))); fin('bell',y,.5)
    y=one(.75); 
    for o in (0,.3): t=t_(.22); put(y,o,np.tanh(3*sum(np.sin(2*np.pi*q*t) for q in (392,466)))*np.minimum(1,t/.01)*np.minimum(1,(.22-t)/.02),.6)
    fin('horn',bp(y,350,3500),.6)
    y=one(1.3); t=t_(.55); put(y,0,np.sin(2*np.pi*np.cumsum(500+1300*t/.55)/SR)*np.exp(-t*3)*.35); put(y,.55,lp(rng.normal(0,1,int(.5*SR)),1200)*np.exp(-t_(.5)*12),1.2)
    for i in range(26): put(y,.66+r.uniform(0,.5),hp(rng.normal(0,1,300),3000)*np.exp(-np.arange(300)/60),r.uniform(.08,.3))
    fin('firework',rev(y,.3),.6)
    y=one(1.5)
    for o in (0,.55): t=t_(.42 if o==0 else .85); m=np.sign(np.sin(2*np.pi*34*t))*.5+.5; put(y,o,(np.sin(2*np.pi*2750*t)+.5*np.sin(2*np.pi*2910*t))*(.35+.65*m)*np.minimum(1,t/.01)*np.minimum(1,(t[-1]-t)/.03),.5)
    fin('raid',rev(y,.2),.5)
    M=Mix(12,150,1.5); M.add(0,shehnai(seq("S:.5 S:.5 S:.5 G:.5 P:1 G:.5 P:.5 S':2 n:.5 S':.5 P:.5 S':3"),150,2),.42,-.1,.45)
    for o in (0,.5,1,1.5,2,3,4,4.5,5,5.5,6,6.33,6.66,7): M.add(o,dagga(),.6,0,.1); M.add(o,tilli(),.3,.2,.1)
    for o in (2,4,7): M.add(o,manj(.6),.16,.4,.4); M.add(o,clap(),.3,-.3,.4)
    for i,n in enumerate(["S","G","P","S'","G'","P'"]): M.add(7+i*.17,santoor(f(n)*2),.24,.3,.5)
    save('jeet',M.out(loop=False),4)
w=sys.argv[1:] or ['mela','beh','gap','chor','sfx']
for x in w: globals()[x]()
