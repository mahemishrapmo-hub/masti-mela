import sys; sys.argv=['x','none']
src=open('make.py').read().split("w=sys.argv[1:]")[0]; exec(src)
def pitch(y,lo,hi):
    n=1<<18; Y=np.abs(np.fft.rfft(y*np.hanning(len(y)),n)); fr=np.fft.rfftfreq(n,1/SR); m=(fr>lo)&(fr<hi); return fr[m][np.argmax(Y[m])]
for nm in ("S,","S","G","P","S'"):
    F=f(nm); o=[]
    for lab,y,k in (('sitar',sitar(F,1.5),1),('tumbi',tumbi(F*2,.35),2*2),('santoor',santoor(F),2),('shehnai',shehnai(seq(nm+':3'),120,2),2),('bansuri',bansuri(seq(nm+':3'),120,2),2),('been',been(seq(nm+':3'),120),2)):
        t=F*k; p=pitch(y[int(.1*SR):],t*.94,t*1.06); o.append(f'{lab} {1200*np.log2(p/t):+.0f}c')
    print(nm.ljust(3),' '.join(o))
for n in ('mela','beh','gap','chor'):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',OUT+n+'.ogg','-f','f32le','-ac','2','-'],capture_output=True).stdout; y=np.frombuffer(raw,'f4').reshape(-1,2)
    m=y.mean(1); j=abs(m[0]-m[-1]); typ=np.percentile(abs(np.diff(m)),99.9); S=np.abs(np.fft.rfft(m))**2; fr=np.fft.rfftfreq(len(m),1/SR); T=S.sum(); b=[S[(fr>=a)&(fr<c)].sum()/T for a,c in ((0,120),(120,400),(400,2000),(2000,6000),(6000,20000))]
    seg=[round(float(20*np.log10(np.sqrt(np.mean(q**2)))),1) for q in np.array_split(m,8)]
    print(n,'len',len(y)/SR,'clip',int((abs(y)>.99).sum()),'join %.3f vs normal step %.3f'%(j,typ),'bands',[f'{x:.0%}' for x in b],'level',seg)
