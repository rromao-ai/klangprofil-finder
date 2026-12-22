"""Macht aus den HUTUBS Messungen (TU Berlin, CC BY 4.0) die kleine Datei koepfe.json.
Aufruf: python3 koepfe.py hutubs-kopfdaten-klangprofil.bin
Je Kopf und Winkel (20, 30, 40 Grad) entstehen zwei minimalphasige Filter (zugewandtes und abgewandtes Ohr,
links und rechts gemittelt) und die Laufzeitdifferenz. Die Grundfärbung jedes Kopfes (Mittel über alle Richtungen
in der Ohrebene) wird herausgerechnet, weil das Klangprofil des Kopfhörers sie schon enthält."""
import sys,json,struct,base64,csv,io,os
import numpy as np
raw=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',raw[:4])[0]; H=json.loads(raw[4:4+n])
X=np.frombuffer(raw[4+n:],'<i2').astype(float).reshape(len(H['ids']),36,2,160)/H['scale']; fs=H['fs']
mass={int(float(r['SubjectID'])):r for r in csv.DictReader(io.StringIO(H['csv']))}
N=1024; f=np.fft.rfftfreq(N,1/fs); TAPS=128; WI=[20,30,40]
def glatt(L,okt=1/6):
    out=L.copy()
    for i in range(1,len(f)):
        a,b=np.searchsorted(f,[f[i]*2**(-okt/2),f[i]*2**(okt/2)]); out[i]=L[a:max(b,a+1)].mean()
    return out
def minphase(db):
    m=np.log(10**(db/20)); c=np.fft.irfft(m,N); w=np.zeros(N); w[0]=w[N//2]=1; w[1:N//2]=2
    h=np.fft.irfft(np.exp(np.fft.rfft(c*w)),N)[:TAPS]; h[-32:]*=np.cos(np.linspace(0,np.pi/2,32))**2; return h
def onset(x):
    F=np.fft.rfft(x,N); F*=1/np.sqrt(1+(f/3000)**8); y=np.abs(np.fft.irfft(np.pad(F,(0,N*8-N//2)),N*16)); t=y.max()*10**-.5
    i=np.argmax(y>=t); return (i-1+(t-y[i-1])/(y[i]-y[i-1]))/16/fs
S=np.fft.rfft(X,N,axis=-1); P=np.abs(S)**2; diff=10*np.log10(P.mean(axis=(1,2)))
lo=np.clip(np.log2(np.maximum(f,1)/100)/np.log2(3),0,1); hi=np.searchsorted(f,16000)
K=[];F=[]
for i,s in enumerate(H['ids']):
    d=glatt(diff[i]); its=[]
    for a in WI:
        l,r=a//10,(36-a//10)%36   # SOFA: 30 Grad ist links
        near=(10*np.log10(P[i,l,0])+10*np.log10(P[i,r,1]))/2; far=(10*np.log10(P[i,l,1])+10*np.log10(P[i,r,0]))/2
        its.append(round(1e6*((onset(X[i,l,1])-onset(X[i,l,0]))+(onset(X[i,r,0])-onset(X[i,r,1])))/2,1))
        for m in(near,far):
            g=glatt(m)-d; g=g*lo; g[hi:]=g[hi]; F.append(minphase(np.clip(g,-30,14)))
    r=mass[s]; K.append([s,float(r['x16']),float(r['x1']),its])
F=np.array(F); sc=8000; print('Spitze',abs(F).max()); assert abs(F).max()*sc<32767
json.dump({'q':'HUTUBS, TU Berlin, doi.org/10.14279/depositonce-8487, CC BY 4.0, bearbeitet','fs':fs,'taps':TAPS,'scale':sc,'wi':WI,'k':K,'h':base64.b64encode((F*sc).round().astype('<i2').tobytes()).decode()},open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'koepfe.json'),'w'),separators=(',',':'))
# Prüfung: Kugelmodell gegen Messung
C=343;rows=[]
for s,u,w,its in K:
    b=w/2;t=np.sqrt(max(b*b,2*(u*.95/2/np.pi)**2-b*b));a=(.51*b+.019*10.73+.18*t+3.2)/100
    rows.append([1e6*a/C*(q+np.sin(q)) for q in np.radians(WI)]+its+[a])
R=np.array(rows)
for j,a in enumerate(WI): print(a,'Grad Modell',R[:,j].mean().round(),'Messung',R[:,3+j].mean().round(),'+-',R[:,3+j].std().round(1),'mittlerer Fehler',abs(R[:,j]-R[:,3+j]).mean().round(1),'Korr',np.corrcoef(R[:,j],R[:,3+j])[0,1].round(2))
G=np.abs(np.fft.rfft(F.reshape(-1,3,2,TAPS),N,axis=-1))
for q in(100,500,1000,2000,4000,8000,12000): k=np.argmin(abs(f-q)); print(q,'nah/fern dB bei 30 Grad',(20*np.log10(G[:,1,:,k])).mean(0).round(1),'Streuung',(20*np.log10(G[:,1,:,k])).std(0).round(1))
