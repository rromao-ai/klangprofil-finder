{
const $=i=>document.getElementById('hp-kpf-'+i),ROOT=document.querySelector('.hp-kpf'),D=ROOT.dataset,FS=48000,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const de=(x,n=1)=>x.toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n}),sg=(x,n=1)=>(x>0?'+':x<0?'−':'')+de(Math.abs(x),n);
// Modelle, für die OPRA kein eindeutig gleiches Modell führt
const NONE=['AKG N5','beyerdynamic T5 p (2. Gen.)','beyerdynamic AVENTHO 300','Bowers & Wilkins Px8 S2','Bowers & Wilkins Px8 S2 McLaren','Cambridge Audio Melomania P100 SE','Final UX2000','Grell Audio OAE2','HIFIMAN Ananda Version 2','InEar StageDiver 1','InEar ProMission X','Koss TWS150i','Koss TWS250i','Koss BT740iQZ','Loewe leo','Sennheiser HDB 630','Sennheiser RS 5200','Sennheiser RS 275','STAX SRS-7106 MK2','STAX SRS-5103 MK2','Technics EAH-T700','Technics EAH-A800','Technics EAH-AZ40M2','Ultrasone Mplus','Ultrasone Edition eleven'];
const DEF={n:'Sennheiser HD 800 S',p:0,st:100,ba:0,ho:0,app:'wiim',ku:57.5,oa:0,wi:60,ra:40,kp:0};
let K,all=SHOP,loaded=0,s={...DEF},cur;

/* Filter: Formeln aus dem RBJ Audio EQ Cookbook, Typ 0 Glocke, 1 Tiefen, 2 Höhen */
function coef([t,f,g,q],fs){const A=10**(g/40),w=2*Math.PI*Math.min(f,fs*.49)/fs,c=Math.cos(w),a=Math.sin(w)/(2*q),r=2*Math.sqrt(A)*a;
 if(!t)return[[1+a*A,-2*c,1-a*A],[1+a/A,-2*c,1-a/A]];const k=t==1?1:-1;
 return[[A*((A+1)-k*(A-1)*c+r),k*2*A*((A-1)-k*(A+1)*c),A*((A+1)-k*(A-1)*c-r)],[(A+1)+k*(A-1)*c+r,-k*2*((A-1)+k*(A+1)*c),(A+1)+k*(A-1)*c-r]]}
function db(bs,f){let y=0;const w=2*Math.PI*f/FS;for(const b of bs){const m=coef(b,FS).map(k=>{const re=k[0]+k[1]*Math.cos(w)+k[2]*Math.cos(2*w),im=k[1]*Math.sin(w)+k[2]*Math.sin(2*w);return re*re+im*im});y+=10*Math.log10(m[0]/m[1])}return y}
const FQ=Array.from({length:161},(_,i)=>20*1000**(i/160));
const r1=x=>Math.round(x*10)/10;
function bands(){const b=cur.p[s.p].b.map(([t,f,g,q])=>[t,f,r1(g*s.st/100),q]).filter(b=>b[2]);if(s.ba)b.push([1,105,s.ba,.7]);if(s.ho)b.push([2,6000,s.ho,.7]);return b}
const pre=bs=>-Math.ceil(10*Math.max(0,...FQ.map(f=>db(bs,f))))/10||0;

function draw(){const v=$('curve'),W=v.clientWidth,H=v.clientHeight,bs=bands(),ys=FQ.map(f=>db(bs,f)),M=Math.max(6,Math.ceil(Math.max(...ys.map(Math.abs))/3)*3),L=50,X=f=>L+(W-L-8)*Math.log10(f/20)/3,Y=d=>10+(H-40)*(M-d)/(2*M);
 let o='';for(let d=-M;d<=M;d+=M/2)o+=`<path d="M${L} ${Y(d)}H${W-8}" stroke="${d?'#5a5a5a':'#fff'}" ${d?'':'stroke-dasharray="5 5"'}/><text x="${L-8}" y="${Y(d)+5}" text-anchor="end">${sg(d,d%1?1:0)}${d==M?' dB':''}</text>`;
 for(const[f,t]of[[60,'60 Hz'],[250,'250'],[1000,'1 kHz'],[4000,'4 kHz'],[12000,'12 kHz']])o+=`<text x="${X(f)}" y="${H-6}" text-anchor="middle">${t}</text>`;
 const p=ys.map((y,i)=>(i?'L':'M')+X(FQ[i]).toFixed(1)+' '+Y(y).toFixed(1)).join('');
 v.innerHTML=`<g fill="#ddd" font-size="14" font-family="Barlow,Arial">${o}</g><path d="${p}L${X(2e4)} ${Y(0)}L${X(20)} ${Y(0)}Z" fill="#fcd933" opacity=".28"/><path d="${p}" fill="none" stroke="#fcd933" stroke-width="4" stroke-linejoin="round"/>`}

const norm=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
function list(){const w=$('q').value.toLowerCase().split(/\s+/).map(norm).filter(Boolean),hit=n=>{const k=norm(n);return w.every(x=>k.includes(x))},l=$('list'),lit=w.join(''),rank=n=>(' '+n.toLowerCase().replace(/[^a-z0-9]+/g,' ')).split(' ').some((_,i,a)=>a.slice(i).join('').startsWith(lit))?n.length:900+n.length;
 const S=SHOP.filter(x=>hit(x.n)),O=w.length?all.filter(x=>!SHOP.includes(x)&&hit(x.n)).sort((a,b)=>rank(a.n)-rank(b.n)):[],N=w.length?NONE.filter(hit):[];l.replaceChildren();
 const note=t=>{const li=document.createElement('li'),p=document.createElement('p');p.textContent=t;li.append(p);l.append(li)};
 if(!w.length)note(SHOP.length+' Modelle zum direkten Auswählen. Über die Suche finden Sie rund 6.200 weitere.');
 for(const x of[...S,...O.slice(0,60)]){const li=document.createElement('li'),b=document.createElement('button');b.textContent=x.n;b.setAttribute('aria-pressed',x===cur);b.onclick=()=>pick(x);li.append(b);l.append(li)}
 for(const n of N)note(n+': noch kein eigenes Profil vorhanden.');
 if(O.length>60)note((O.length-60)+' weitere Treffer. Bitte genauer suchen.');
 if(w.length&&!loaded)note('Weitere Modelle werden geladen.');if(loaded<0)note('Die weiteren Modelle konnten nicht geladen werden.');
 if(w.length&&loaded&&!S.length&&!O.length&&!N.length)note('Kein Treffer. Versuchen Sie nur die Modellnummer.')}
const who=p=>p.a.replace('Rtings/AutoEQ','AutoEQ nach Rtings')+(p.d?', '+p.d.replace('Measured by','Messung von').replace('Harman Target','Harman Zielkurve'):'');
function pick(x){cur=x;s.n=x.n;s.p=0;fill();list();upd()}
// Im Shop: Foto und Link nur, wenn der Artikel sichtbar, bebildert und lieferbar ist
async function shop(x){const l=$('shop');l.hidden=true;if(!x.h)return;if(D.shop==='1'){try{const r=await fetch('/products/'+x.h+'.js');if(!r.ok)return;const p=await r.json();if(cur!==x||!p.available||!p.featured_image)return;$('art').src=p.featured_image+(p.featured_image.includes('?')?'&':'?')+'width=160';l.href='/products/'+x.h}catch{return}}else l.href='https://www.hifi-profis-da.de/products/'+x.h;l.hidden=false}
function fill(){$('name').textContent=cur.n;$('art').src=cur.t=='in_ear'||cur.t=='earbuds'?D.inear:D.overear;shop(cur);$('pr').replaceChildren(...cur.p.map((p,i)=>new Option(who(p),i)));$('pr').value=s.p;$('alt').hidden=cur.p.length<2}

const PEQ=[['Glocke','PK'],['Tiefen','LS'],['Höhen','HS']];
const vor=bs=>`<p style="margin-top:12px">Vorverstärkung: <b>${sg(pre(bs))} dB</b>, damit nichts übersteuert.</p>`;
const tab=(bs,nam)=>`<table><thead><tr><th>${nam?'Band':'Filter'}</th><th>Frequenz</th><th>Pegel</th><th>Güte Q</th></tr></thead><tbody>${bs.map((b,i)=>`<tr><td>${nam?nam[i]:`${PEQ[b[0]][0]} (${PEQ[b[0]][1]})`}</td><td>${de(b[1],0)} Hz</td><td>${sg(b[2])} dB</td><td>${de(b[3],nam?1:2)}</td></tr>`).join('')}</tbody></table>`+vor(bs);
const txt=bs=>`Preamp: ${pre(bs).toFixed(1)} dB\n`+bs.map((b,i)=>`Filter ${i+1}: ON ${['PK','LSC','HSC'][b[0]]} Fc ${b[1]} Hz Gain ${b[2].toFixed(1)} dB Q ${b[3].toFixed(2)}`).join('\n');
const geq=bs=>{const p=pre(bs);return'GraphicEQ: '+Array.from({length:127},(_,i)=>Math.round(20*(19871/20)**(i/126))).filter((f,i,a)=>f!=a[i-1]).map(f=>f+' '+(db(bs,f)+p).toFixed(1)).join('; ')};
const xml=bs=>`<?xml version="1.0" encoding="UTF-8"?>\n<FiiO_DSP model="FIIO KA17" version="0.0.1">\n  <module name="EQ">\n    <eqGroup>\n      <param name="masterGain">${pre(bs).toFixed(1)}</param>\n      <eqList>\n${bs.map((b,i)=>`        <eq index="${i}"><param name="type">${b[0]}</param><param name="freq">${b[1]}</param><param name="gain">${b[2].toFixed(1)}</param><param name="q">${b[3].toFixed(2)}</param></eq>`).join('\n')}\n      </eqList>\n    </eqGroup>\n  </module>\n  <styleName>Klangprofil</styleName>\n  <description>${esc(cur.n)}, Profil von ${esc(who(cur.p[s.p]))}, OPRA, CC BY-SA 4.0</description>\n</FiiO_DSP>\n`;

/* Anpassen an das, was ein Gerät kann: kleinste Quadrate (Levenberg Marquardt) auf der Kurve von 25 Hz bis 17 kHz.
   Ein gleichmäßiger Pegelversatz zählt nicht als Fehler, den gleicht die Lautstärke aus. */
const FF=FQ.filter((f,i)=>i%2==0&&f>25&&f<17000),mitte=y=>{const m=y.reduce((a,b)=>a+b)/y.length;return y.map(v=>v-m)};
const zu=(v,a,b)=>Math.min(b,Math.max(a,v)),abw=(bs,ziel)=>{const y=mitte(FF.map((f,i)=>db(bs,f)-ziel[i]));return Math.sqrt(y.reduce((a,v)=>a+v*v,0)/y.length)};
function passe(ziel,pl,ri=.12){ // pl: je Filter {t,f,g,q,fr:[min,max],gr:[min,max],qr:[min,max]}, feste Größen haben min gleich max
 const L=Math.log,fr=[];pl.forEach((p,i)=>{if(p.fr[0]<p.fr[1])fr.push([i,'f']);fr.push([i,'g']);if(p.qr[0]<p.qr[1])fr.push([i,'q'])});
 const lies=(P,[i,k])=>k=='g'?P[i].g/6:L(P[i][k]),setz=(P,[i,k],v)=>{const p={...P[i]},r=p[k+'r'];p[k]=zu(k=='g'?v*6:Math.exp(v),r[0],r[1]);const o=[...P];o[i]=p;return o};
 const bs=P=>P.map(p=>[p.t,p.f,p.g,p.q]),res=P=>[...mitte(FF.map((f,i)=>db(bs(P),f)-ziel[i])),...P.map(p=>p.g*ri)],q=r=>r.reduce((a,v)=>a+v*v,0);
 let P=pl,r=res(P),e=q(r),la=.01;for(let it=0;it<30&&la<1e6;it++){
  const J=fr.map(k=>{const v=lies(P,k),h=1e-3,a=setz(P,k,v+h),d=lies(a,k)-v;if(Math.abs(d)>1e-9)return res(a).map((x,i)=>(x-r[i])/d);const b=setz(P,k,v-h),c=lies(b,k)-v;return Math.abs(c)>1e-9?res(b).map((x,i)=>(x-r[i])/c):r.map(()=>0)}),n=fr.length;
  const A=J.map(a=>J.map(b=>a.reduce((s,v,i)=>s+v*b[i],0))),g=J.map(a=>-a.reduce((s,v,i)=>s+v*r[i],0));let ok=0,alt=e;
  for(let t=0;t<6&&!ok;t++){const M=A.map((z,i)=>[...z.map((v,j)=>i==j?v*(1+la)+1e-6:v),g[i]]);
   for(let c=0;c<n;c++){let m=c;for(let i=c+1;i<n;i++)if(Math.abs(M[i][c])>Math.abs(M[m][c]))m=i;[M[c],M[m]]=[M[m],M[c]];for(let i=0;i<n;i++)if(i!=c){const k=M[i][c]/M[c][c];for(let j=c;j<=n;j++)M[i][j]-=k*M[c][j]}}
   let N=P;fr.forEach((k,i)=>N=setz(N,k,lies(P,k)+zu(M[i][n]/M[i][i],-.7,.7)));const rn=res(N),en=q(rn);if(en<e){P=N;r=rn;e=en;la/=4;ok=1}else la*=5}
  if(!ok||alt-e<1e-4*alt)break}
 return bs(P)}
const rund=(x,s)=>Math.round(x/s)*s,saub=(bs,gs,qs)=>bs.map(([t,f,g,q])=>[t,f<100?Math.round(f):f<1000?rund(f,5):rund(f,50),+rund(g,gs).toFixed(1),+rund(q,qs).toFixed(2)]);
const G=[-12,12];
// höchstens n freie Filter: passt es schon, bleibt das Profil unverändert
function peqN(bs,n){if(bs.length<=n)return bs;const z=mitte(FF.map(f=>db(bs,f))),w=b=>Math.abs(b[2])/Math.sqrt(b[0]?.4:b[3]),k=[...bs].sort((a,b)=>w(b)-w(a)).slice(0,n),st=bs.filter(b=>k.includes(b));
 return saub(passe(z,st.map(([t,f,g,q])=>({t,f,g:zu(g,-12,12),q:zu(q,.3,8),fr:[20,16000],gr:G,qr:[.3,t?2:8]}))),.1,.05).filter(b=>b[2])}
// RME ADI-2: fünf Glocken, dazu Bass und Treble als Shelf mit engen Grenzen
function rme(bs){const z=mitte(FF.map(f=>db(bs,f))),pk=bs.filter(b=>!b[0]).sort((a,b)=>Math.abs(b[2])/Math.sqrt(b[3])-Math.abs(a[2])/Math.sqrt(a[3])).slice(0,5).sort((a,b)=>a[1]-b[1]),d=[120,350,1200,3000,7000];while(pk.length<5)pk.push([0,d[pk.length],.1,1]);pk.sort((a,b)=>a[1]-b[1]);
 const sh=t=>bs.filter(b=>b[0]==t).reduce((a,b)=>a+b[2],0);
 return saub(passe(z,[...pk.map(([t,f,g,q],i)=>({t:0,f:Math.max(f,i>2?200:20),g:zu(g,-12,12),q:zu(q,.5,5),fr:[i>2?200:20,16000],gr:G,qr:[.5,i>2?5:9.9]})),{t:1,f:85,g:zu(sh(1),-12,12)||.1,q:.7,fr:[20,150],gr:G,qr:[.5,1.5]},{t:2,f:6500,g:zu(sh(2),-12,12)||.1,q:.7,fr:[3000,10000],gr:G,qr:[.5,1.5]}]),.5,.1)}
// feste Regler: nur die Pegel sind frei
function regler(bs,fs,q,gr,st){const z=mitte(FF.map(f=>db(bs,f)));return passe(z,fs.map(f=>({t:0,f,g:.1,q,fr:[f,f],gr,qr:[q,q]})),.35).map(([t,f,g,q])=>[t,f,+rund(g,st).toFixed(1)||0,q])}
const hz=f=>f<1000?de(f,0)+' Hz':de(f/1000,f%1000?1:0)+' kHz',bild=(r,mn,mx,st)=>`<div class="bars" style="--n:${r.length}">${r.map(b=>`<div><b>${sg(b[2],st<1?1:0)}</b><i style="--t:${zu((mx-b[2])/(mx-mn)*92+4,4,96)}%"></i><span>${hz(b[1])}</span></div>`).join('')}</div><p class="klein">Werte in dB. Klingt es verzerrt, schieben Sie alle Regler gleich weit nach unten.</p>`,zeil=r=>r.map(b=>hz(b[1])+': '+sg(b[2])+' dB').join('\n');
const OKT=[63,125,250,500,1000,2000,4000,8000,16000];
const zeig=(b,z)=>{const m=abw(b,z);return`<p class="klein">${m<.7?'Trifft das Klangprofil fast genau':m<1.6?'Trifft das Klangprofil gut':m<2.6?'Trifft das Klangprofil nur ungefähr':'Trifft das Klangprofil nur grob'}, mittlere Abweichung ${de(m)} dB.</p>`};
// je Ziel: Name, Überschrift, Schritte, f: Filter fürs Gerät, z: Anzeige, c: Text zum Kopieren, d: [Endung, Inhalt] zum Laden
const APP={
 iphone:['iPhone, alle Apps','So stellen Sie das iPhone ein',['Sie brauchen iOS 27 und die kostenpflichtige App <a href="https://apps.apple.com/app/id6818329288">Pragmatic Audio PEQ</a>.','Laden Sie die Datei auf das iPhone und importieren Sie sie in der App.','Starten Sie Ihre Musik und wählen Sie im Kontrollzentrum „Pragmatic EQ“ als Ausgabe. Einzelne Player unterstützen das nicht. Unabhängig vom iPhone geht es mit einem Kopfhörerverstärker mit eigenem Equalizer.'],{z:tab,c:txt,d:['txt',txt]}],
 air:['AirPods','So stellen Sie die AirPods ein',['Sie brauchen iOS 27 und AirPods Pro 2 oder 3, AirPods 4 oder AirPods Max 2.','Öffnen Sie die Einstellungen, tippen Sie oben auf die AirPods, dann „Audio &amp; Routing“, „Equalizer“ und „Custom“.','Verschieben Sie die drei Punkte in diese Richtung. Die Einstellung gilt für alle Apps.'],{z:bs=>{const v=drei(bs);return`<div class="drei">${['Tiefen (Low)','Mitten (Mid)','Höhen (High)'].map((n,i)=>`<div><b>${wort(v[i])}</b><span>${n}</span></div>`).join('')}</div><p class="klein">Mit drei Reglern lässt sich das Klangprofil nur grob nachstellen.</p>`},c:bs=>drei(bs).map((v,i)=>['Tiefen','Mitten','Höhen'][i]+': '+wort(v)).join('\n')}],
 wave:['Android, Wavelet','So stellen Sie Wavelet auf Android ein',['Öffnen Sie die App Wavelet und dort AutoEq. Viele Modelle sind schon enthalten.','Für Ihre angepassten Werte laden Sie die Datei auf das Handy.','Öffnen Sie die Datei in Wavelet über „Import“.'],{z:bs=>`<pre tabindex="0" style="white-space:pre-wrap">${esc(geq(bs))}</pre>`,c:geq,d:['txt',geq],roh:1}],
 power:['Android, Poweramp','So stellen Sie Poweramp Equalizer ein',['Laden Sie die Datei auf das Handy und stellen Sie den Equalizer in der App auf „Parametric“.','Tippen Sie auf den Namen des Presets, halten Sie einen beliebigen Eintrag gedrückt und wählen Sie „Import“.','Wählen Sie die geladene Datei aus.'],{z:tab,c:txt,d:['txt',txt]}],
 spot:['Spotify','So stellen Sie Spotify am Handy ein',['Öffnen Sie Einstellungen und Datenschutz, dann Wiedergabe und Equalizer.','Ziehen Sie die sechs Regler ungefähr auf diese Höhe.','Das wirkt nur in Spotify.'],{f:bs=>regler(bs,[60,150,400,1000,2400,15000],.9,G,1),z:r=>bild(r,-12,12,1),c:zeil}],
 apo:['Windows PC','So stellen Sie den Windows PC ein',['Installieren Sie das kostenlose Programm <a href="https://sourceforge.net/projects/equalizerapo/">Equalizer APO</a> und wählen Sie dabei Ihren Kopfhörerausgang aus.','Laden Sie die Datei herunter.','Binden Sie die Datei im Configuration Editor mit „Include“ ein. Sie gilt dann für alle Programme.'],{z:bs=>`<pre tabindex="0">${esc(txt(bs))}</pre>`,c:txt,d:['txt',txt]}],
 mac:['Mac','So stellen Sie den Mac ein',['Installieren Sie das kostenlose Programm <a href="https://denzam.github.io/SystemEQ-for-Mac/">SystemEQ for Mac</a>, ab macOS 13.','Laden Sie die Datei herunter und importieren Sie sie als Preset.','Das Profil gilt dann für alle Programme.'],{z:tab,c:txt,d:['txt',txt]}],
 roon:['Roon','So stellen Sie Roon ein',['Öffnen Sie MUSE in Roon oder ARC und wählen Sie „Headphone EQ“.','Suchen Sie dort Ihr Modell. Roon enthält die OPRA Profile bereits.','Haben Sie oben Stärke, Bass oder Höhen verändert? Dann tragen Sie stattdessen diese Werte in den parametrischen Equalizer ein.'],{z:tab,c:txt}],
 wiim:['WiiM','So stellen Sie den WiiM ein',['Öffnen Sie in der WiiM Home App „Geräte“, dann Geräteeinstellungen und EQ. Am WiiM Ultra gibt es einen eigenen Equalizer für den Kopfhörerausgang.','Wählen Sie den parametrischen Equalizer und „Stereo“.','Tragen Sie die Filter ein und speichern Sie. WiiM hat zehn Bänder.'],{f:bs=>peqN(bs,10),z:tab,c:txt}],
 denon:['Denon und Marantz','So stellen Sie den Receiver ein',['Stecken Sie den Kopfhörer ein. Audyssey „MultEQ“ muss aus sein, der Klangmodus darf nicht „Direct“ sein.','Öffnen Sie im Menü „Audio“ und „Graphic EQ“ und schalten Sie „Headphone EQ“ ein.','Stellen Sie die neun Regler auf diese Werte.'],{f:bs=>regler(bs,OKT,1.4,[-20,6],.5),z:r=>bild(r,-12,6,.5),c:zeil}],
 rme:['RME ADI-2','So stellen Sie den RME ADI-2 ein',['Schalten Sie im EQ Menü „Load B/T with Preset“ ein.','Übertragen Sie die fünf Bänder als „Peak“ und dazu Bass und Treble.','Speichern Sie mit „Save to“. Das Profil bleibt im Gerät und wirkt mit jeder Quelle.'],{f:rme,z:bs=>tab(bs,['1','2','3','4','5','Bass','Treble']),c:txt}],
 fiio:['FiiO','So stellen Sie den FiiO ein',['Für FiiO Geräte mit parametrischem Equalizer, zum Beispiel KA17, BTR17 oder K17.','Laden Sie die Datei herunter und öffnen Sie FiiO Control am Computer.','Wählen Sie ein eigenes Preset, klicken Sie auf „Import“ und speichern Sie. Das Profil liegt dann im Gerät.'],{f:bs=>peqN(bs,10),z:tab,c:txt,d:['xml',xml]}],
 qud:['Qudelix 5K','So stellen Sie den Qudelix 5K ein',['Öffnen Sie in der Qudelix App AutoEq und suchen Sie Ihr Modell.','Für Ihre angepassten Werte tragen Sie die Filter von Hand ein.','Halten Sie einen der Plätze „Custom“ gedrückt, um zu speichern. Das Profil bleibt im Gerät.'],{f:bs=>peqN(bs,10),z:tab,c:txt}],
 sony:['Sony Kopfhörer','So stellen Sie Sony Kopfhörer ein',['Öffnen Sie in der App Sound Connect den Equalizer und wählen Sie einen eigenen Speicherplatz.','Stellen Sie die fünf Regler in diese Richtung, „Clear Bass“ zuletzt nach Gehör.','Die App nennt keine dB Werte. Nehmen Sie die Zahlen als Anhaltspunkt. Neuere Modelle haben zehn Regler, dafür passt „Zehn Regler“.'],{f:bs=>regler(bs,[400,1000,2500,6300,16000],1.1,[-10,10],1),z:r=>bild(r,-10,10,1),c:zeil}],
 zehn:['Zehn Regler','So stellen Sie einen Equalizer mit zehn Reglern ein',['Viele Apps, Player und Kopfhörer haben zehn feste Regler.','Stellen Sie jeden Regler auf den Wert neben der gleichen Frequenz.','Weicht eine Frequenz leicht ab, nehmen Sie den nächstliegenden Regler.'],{f:bs=>regler(bs,[31,...OKT],1.4,G,.5),z:r=>bild(r,-12,12,.5),c:zeil}],
 peq:['Anderes Gerät','So stellen Sie andere Geräte ein',['Suchen Sie in Ihrer App oder Ihrem Gerät nach „Parametrischer Equalizer“ oder „PEQ“.','Übertragen Sie Frequenz, Pegel und Güte für jeden Filter.','Stellen Sie die Vorverstärkung ein, falls es sie gibt.'],{z:tab,c:txt,d:['txt',txt]}]};
const GR=[['Handy',['iphone','wave','power','spot']],['Computer',['apo','mac','roon']],['Streamer und Receiver',['wiim','denon']],['Kopfhörerverstärker',['rme','fiio','qud']],['Im Kopfhörer selbst',['air','sony']],['Sonstige',['zehn','peq']]];
// drei Bereiche für AirPods: Mittelwerte gegen das Gesamtmittel
const drei=bs=>{const m=(a,b)=>{const v=FF.filter(f=>f>=a&&f<b).map(f=>db(bs,f));return v.reduce((x,y)=>x+y)/v.length},v=[m(25,250),m(250,4000),m(4000,17000)],d=(v[0]+v[1]+v[2])/3;return v.map(x=>x-d)},wort=v=>Math.abs(v)<.7?'unverändert':(v>0?'':'')+(Math.abs(v)<2?'etwas ':Math.abs(v)<4?'':'deutlich ')+(v>0?'höher':'tiefer');
const LADEN=/(^|\.)github\.io$|^localhost$/.test(location.hostname); // in der Claude Vorschau sind Downloads gesperrt
let geraet=[];
// Link fürs Kundenhandy: nur Modell, Profil und Regler, keine Kopfmaße
const mit=()=>'https://rromao-ai.github.io/klangprofil-finder/#'+new URLSearchParams({m:cur.n,p:s.p,s:s.st,b:s.ba,h:s.ho});
let qrT;function qr(){clearTimeout(qrT);qrT=setTimeout(()=>{try{qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']||qrcode.stringToBytes;const q=qrcode(0,'M');q.addData(mit());q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;$('qr').innerHTML=`<svg viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="QR Code zu diesem Klangprofil" shape-rendering="crispEdges"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;$('mitl').href=mit()}catch{$('mit').hidden=true}},150)}
function upd(){$('st').value=s.st;$('ba').value=s.ba;$('ho').value=s.ho;$('sto').textContent=s.st+' %';$('bao').textContent=sg(s.ba)+' dB';$('hoo').textContent=sg(s.ho)+' dB';
 const p=cur.p[s.p],bs=bands(),a=APP[s.app]||APP.wiim;$('by').textContent='Profil von '+who(p);
 $('apps').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==s.app));$('ht').textContent=a[1];$('hs').innerHTML=a[2].map(x=>`<li>${x}</li>`).join('');
 geraet=bs.length&&a[3].f?a[3].f(bs):bs;$('out').innerHTML=bs.length?a[3].z(geraet)+(a[3].f&&geraet!==bs?zeig(geraet,mitte(FF.map(f=>db(bs,f)))):''):'<p>Bei Stärke 0 % und neutralen Reglern ist nichts einzustellen.</p>';$('copy').disabled=!bs.length;$('lade').hidden=!LADEN||!a[3].d||!bs.length;$('copy').className=$('lade').hidden?'btn':'btn k';$('cp').textContent='';qr();
 const t=$('src');t.textContent='Dieses Profil: '+who(p)+'. ';if(/^https:\/\//.test(p.l)){const l=document.createElement('a');l.href=p.l;l.textContent='Quelle ansehen';t.append(l)}
 draw();wire()}

/* Kopfmodell: Kugel mit angepasstem Radius (Algazi, Avendano, Duda 2001), Laufzeit und Abschattung nach Brown und Duda 1998 */
const C0=343,ku=()=>s.ku>=48&&s.ku<=66?s.ku:57.5,oa=()=>s.oa>=11&&s.oa<=19?s.oa:ku()*.2527;
function radius(u=ku(),w=oa()){const b=w/2,t=Math.sqrt(Math.max(b*b,2*(u*.95/2/Math.PI)**2-b*b));return(.51*b+.019*10.73+.18*t+3.2)/100}
const itd=(a,az)=>{const t=az*Math.PI/180;return a/C0*(t+Math.sin(t))};
// Gemessene Köpfe (HUTUBS): die fünf ähnlichsten nach Umfang und Ohrabstand, beide auf ihre Streuung bezogen
function nah(){if(!K)return[];const sd=i=>{const v=K.k.map(k=>k[i]),m=v.reduce((a,b)=>a+b)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)},a=sd(1),b=sd(2);
 return K.k.map((k,i)=>({i,ku:k[1],oa:k[2],itd:k[3],d:Math.hypot((k[1]-ku())/a,(k[2]-oa())/b)})).sort((x,y)=>x.d-y.d).slice(0,5)}
function gemessen(x,wi){const j=K.wi.indexOf(wi/2),h=e=>{const o=(x.i*K.wi.length*2+j*2+e)*K.taps;return K.pcm.subarray(o,o+K.taps)};return{fs:K.fs,itd:x.itd[j]/1e6,h:[h(0),h(1)]}}
function ears(fs,a,wi,raum,kopf){const n=Math.round(fs*(raum?.26:.02)),ir=[0,1,2,3].map(()=>new Float32Array(n)),w=2*C0/a,K=2*fs;
 const add=(o,az,ear,t,g,lp)=>{let th=Math.abs(az-ear*90)%360;if(th>180)th=360-th;const r=th*Math.PI/180,al=1.05+.95*Math.cos(r*180/150),b0=(w+al*K)/(w+K),b1=(w-al*K)/(w+K),a1=(w-K)/(w+K);
  const d=(t+a/C0+(th<90?-a/C0*Math.cos(r):a/C0*(r-Math.PI/2)))*fs+16,i0=Math.floor(d)-15;let x1=0,y1=0,z=0;
  for(let i=0;i<400&&i0+i<n;i++){let x=0;if(i<32){const u=i0+i-d;x=(Math.abs(u)<1e-9?1:Math.sin(Math.PI*u)/(Math.PI*u))*(.5+.5*Math.cos(Math.PI*u/16.5))*g}const y=b0*x+b1*x1-a1*y1;x1=x;y1=y;z=lp?z+lp*(y-z):y;if(i0+i>=0)o[i0+i]+=z}};
 const mess=(o,near)=>{const h=kopf.h[near?0:1],r=fs/kopf.fs,d0=(a/C0*(1-Math.sin(wi*Math.PI/360))+(near?0:kopf.itd))*fs+16,c=Math.min(1,r);
  for(let k=0;k<h.length;k++){const d=d0+k*r,i0=Math.floor(d)-15;for(let i=Math.max(0,i0);i<i0+32&&i<n;i++){const u=i-d;o[i]+=h[k]*(Math.abs(u)<1e-9?1:Math.sin(Math.PI*u*c)/(Math.PI*u*c))*(.5+.5*Math.cos(Math.PI*u/16.5))*c}}};
 const dist=2.2,B=4.6,T=5.6,h=T/2+.4,lp=1-Math.exp(-2*Math.PI*6000/fs);
 [-1,1].forEach((sp,k)=>{const x=sp*dist*Math.sin(wi*Math.PI/360),y=dist*Math.cos(wi*Math.PI/360);
  [-1,1].forEach((ear,e)=>{const o=ir[k*2+e];if(kopf)mess(o,ear==sp);else add(o,sp*wi/2,ear,0,1);
   if(raum)for(const[X,Y]of[[B-x,y],[-B-x,y],[x,T-y+.8],[x,-2*h+.8-y]]){const q=Math.hypot(X,Y);add(o,Math.atan2(X,Y)*180/Math.PI,ear,(q-dist)/C0,dist/q*.7*raum,lp)}})});
 if(raum){let z=11;const rnd=()=>(z=z*16807%2147483647)/1073741823-1;ir.forEach(o=>{let y=0;const t0=Math.round(.014*fs);for(let i=t0;i<n;i++){y+=.35*(rnd()-y);o[i]+=y*.05*raum*Math.exp(-6.9*(i-t0)/fs/.32)*Math.min(1,(i-t0)/fs/.006)}})}
 // auf gleiche Lautheit bringen: mittlere Leistung an einem Ohr, 60 Hz bis 12 kHz
 let e=0,c=0;for(let f=60;f<12000;f*=1.04){for(const o of[ir[0],ir[2]]){let re=0,im=0;const p=2*Math.PI*f/fs,cr=Math.cos(p),ci=Math.sin(p);let ur=1,ui=0;for(let i=0;i<n;i++){re+=o[i]*ur;im+=o[i]*ui;const t=ur*cr-ui*ci;ui=ur*ci+ui*cr;ur=t}e+=re*re+im*im}c++}
 const g=Math.sqrt(c/e);ir.forEach(o=>o.forEach((v,i)=>o[i]=v*g));return ir}
function kopf(){const a=radius(),w=oa(),t=Math.sqrt(Math.max(w*w/4,2*(ku()*.95/2/Math.PI)**2-w*w/4))*2,k=5.2,cx=230,cy=235,R=172,al=s.wi*Math.PI/360,ew=w*k/2,eh=t*k/2,N=nah(),g=N[s.kp-1],ms=(g?gemessen(g,s.wi).itd:itd(a,s.wi/2))*1000;
 const box=sg=>{const x=cx+sg*R*Math.sin(al),y=cy-R*Math.cos(al),d=sg*s.wi/2;return`<g transform="translate(${x} ${y}) rotate(${d})"><rect x="-27" y="-26" width="54" height="42" rx="3" fill="#333"/><rect x="-27" y="10" width="54" height="8" fill="#fcd933"/></g>`};
 const sx=cx+R*Math.sin(al)-14*Math.sin(al),sy=cy-R*Math.cos(al)+18;
 $('kopf').innerHTML=`<path d="M${sx} ${sy}L${cx+ew+3} ${cy}" stroke="var(--ink)" stroke-width="3" fill="none"/><path d="M${sx} ${sy}L${cx-ew*.35} ${cy-eh*.97}Q${cx-ew*1.05} ${cy-eh*.7} ${cx-ew-3} ${cy}" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 6" fill="none"/>${box(-1)}${box(1)}<path d="M${cx-9} ${cy-eh+3}L${cx} ${cy-eh-13}L${cx+9} ${cy-eh+3}Z" fill="#fcd933" stroke="#2b2b2b" stroke-width="2"/><ellipse cx="${cx}" cy="${cy}" rx="${ew}" ry="${eh}" fill="#fcd933" stroke="#2b2b2b" stroke-width="2"/><rect x="${cx-ew-9}" y="${cy-13}" width="11" height="26" rx="5" fill="#fcd933" stroke="#2b2b2b" stroke-width="2"/><rect x="${cx+ew-2}" y="${cy-13}" width="11" height="26" rx="5" fill="#fcd933" stroke="#2b2b2b" stroke-width="2"/><text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="17" font-weight="600" fill="#2b2b2b">${de(w)} cm</text>`;
 $('koepfe').hidden=!K;$('koepfe').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i==s.kp));
 $('kt').textContent=g?'Person '+s.kp+' hat '+de(g.ku)+' cm Kopfumfang und '+de(g.oa)+' cm Kopfbreite. Nehmen Sie die Person, bei der die Stimme am deutlichsten vor Ihnen steht.':'Zum Vergleich: fünf echte Köpfe, die Ihren Maßen am nächsten kommen. Vielleicht klingt einer davon für Sie natürlicher.';
 $('itd').textContent='Vom rechten Lautsprecher erreicht der Schall Ihr linkes Ohr '+de(ms,2)+' Millisekunden später als das rechte.';
 const bad=[];if(s.ku&&(s.ku<48||s.ku>66)||!s.ku)bad.push('Kopfumfang bitte zwischen 48 und 66 cm eingeben, bis dahin rechnen wir mit 57,5 cm.');if(s.oa&&(s.oa<11||s.oa>19))bad.push('Ohrabstand bitte zwischen 11 und 19 cm eingeben, bis dahin schätzen wir ihn.');
 $('km').textContent=bad.join(' ')||'Hörbar in der Hörprobe oben. In Apps wie Spotify oder am WiiM lässt sich dieser Teil nicht eintragen, dort gilt nur das Klangprofil.'}

/* Hörprobe */
let ac,src,buf,own,nodes=[],mode=2,irKey='',irBuf;
function demo(){const n=FS*8,b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:FS}),L=b.getChannelData(0),R=b.getChannelData(1),beat=FS/2,hz=m=>440*2**((m-69)/12);
 const add=(t,len,f,pan=0)=>{t=Math.round(t);for(let i=0;i<len;i++){const v=f(i/FS),j=(t+i)%n;L[j]+=v*(1-pan);R[j]+=v*(1+pan)}};
 const ch=[[45,57,60,64,67],[41,57,60,65,69],[48,55,60,64,71],[43,55,59,62,69]];let z=7;const rnd=()=>(z=z*16807%2147483647)/1073741823-1;
 ch.forEach((c,k)=>{const t0=k*4*beat;c.slice(1).forEach((m,i)=>[0,1.5,2.5].forEach(o=>add(t0+(o+i*.03)*beat,FS*1.6,t=>{let v=0;for(let h=1;h<7;h++)v+=Math.sin(2*Math.PI*hz(m)*h*t)/h**1.6*Math.exp(-t*(1.6+h*.9));return v*.055*Math.min(1,t*300)},(i-1.5)*.35)));
  [0,.75,2,2.75,3.5].forEach((o,i)=>add(t0+o*beat,FS*.42,t=>{const f=hz(c[0]-12+(i==3?12:0));return(Math.sin(2*Math.PI*f*t)+.4*Math.sin(4*Math.PI*f*t)+.15*Math.sin(6*Math.PI*f*t))*.17*Math.min(1,t*200)*Math.exp(-t*4)*Math.min(1,(.42-t)*40)}));
  for(let q=0;q<4;q++){if(q%2==0)add(t0+q*beat,FS*.3,t=>Math.sin(2*Math.PI*(48*t+9*(1-Math.exp(-t*28))))*.36*Math.exp(-t*13));else add(t0+q*beat,FS*.2,t=>(rnd()*.14+Math.sin(2*Math.PI*190*t)*.12)*Math.exp(-t*24));
   for(const o of[0,.5]){let y=0;add(t0+(q+o)*beat,FS*.07,t=>{const x=rnd(),v=x-y;y=x;return v*.045*Math.exp(-t*(o?45:80))},.3)}}});return b}
const HEAD=-4; // Reserve in dB, weil sich Bässe beider Lautsprecher an jedem Ohr addieren
function impuls(c){const k=[c.sampleRate,ku(),oa(),s.wi,s.ra,s.kp,!!K].join();if(k!==irKey){const g=nah()[s.kp-1],ir=ears(c.sampleRate,radius(),s.wi,s.ra/100,g&&gemessen(g,s.wi));irBuf=new AudioBuffer({numberOfChannels:4,length:ir[0].length,sampleRate:c.sampleRate});ir.forEach((x,i)=>irBuf.copyToChannel(x,i));irKey=k}return irBuf}
function chain(c,from,to,m){const out=[],bs=bands(),p=pre(bs),g=c.createGain();let e=0,w=0,last=from;for(const f of FQ)if(f>60&&f<12000){e+=10**(db(bs,f)/10);w++}
 g.gain.value=10**((HEAD+(m?p:p+10*Math.log10(e/w)))/20);
 if(m)for(const b of bs){const k=coef(b,c.sampleRate),f=c.createIIRFilter(k[0],k[1]);last.connect(f);out.push(f);last=f}
 if(m==2){const v=new ConvolverNode(c,{disableNormalization:true,channelCount:2,channelCountMode:'explicit'});v.buffer=impuls(c);last.connect(v);out.push(v);last=v}
 last.connect(g);g.connect(to);out.push(g);return out}
function wire(){if(!ac||!src)return;try{src.disconnect()}catch{}nodes.forEach(x=>x.disconnect());nodes=chain(ac,src,ac.destination,mode)}
function stop(){if(src){try{src.stop()}catch{}src.disconnect();src=null}$('play').textContent=own?'Eigene Musik starten':'Hörprobe starten'}
async function start(){try{ac=ac||new AudioContext;await ac.resume();buf=buf||demo();stop();src=ac.createBufferSource();src.buffer=own||buf;src.loop=true;wire();src.start();$('play').textContent='Stoppen'}catch{$('msg').textContent='Dieser Browser kann die Hörprobe nicht abspielen.'}}
const ab=v=>{mode=v;[0,1,2].forEach(i=>$('m'+i).setAttribute('aria-pressed',i==v));wire()};
$('play').onclick=()=>src?stop():start();[0,1,2].forEach(i=>$('m'+i).onclick=()=>ab(i));
let warte;const neu=()=>{kopf();$('rao').textContent=s.ra+' %';clearTimeout(warte);warte=setTimeout(wire,120)};
for(const k of['ku','oa','ra'])$(k).oninput=e=>{s[k]=parseFloat(e.target.value)||0;neu()};$('wi').onchange=e=>{s.wi=+e.target.value;neu()};
$('koepfe').onclick=e=>{const b=e.target.closest('button');if(b){s.kp=+b.dataset.k;neu();if(mode!=2)ab(2)}};
// Neue Beratung: alles auf Anfang, auch Maße und eigene Musik
$('frisch').onclick=()=>{stop();own=null;$('file').value='';$('fname').textContent='Eigene Musik wählen';$('play').textContent='Hörprobe starten';s={...DEF};$('q').value='';mode=2;ab(2);masse();pick(all.find(x=>x.n===DEF.n));scrollTo({top:0})};
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('fname').textContent='Wird geladen';try{ac=ac||new AudioContext;own=await ac.decodeAudioData(await f.arrayBuffer());$('fname').textContent=f.name.slice(0,28);start()}catch{own=null;$('fname').textContent='Datei nicht lesbar, andere wählen'}};
for(const k of['st','ba','ho'])$(k).oninput=e=>{s[k]=+e.target.value;upd()};
$('reset').onclick=()=>{Object.assign(s,{st:100,ba:0,ho:0,p:0});$('pr').value=0;upd()};$('pr').onchange=e=>{s.p=+e.target.value;upd()};
$('q').oninput=list;
$('apps').innerHTML=GR.map(([n,k])=>`<div><h3>${n}</h3><div class="wahl">${k.map(k=>`<button data-a="${k}">${APP[k][0]}</button>`).join('')}</div></div>`).join('');$('apps').onclick=e=>{const b=e.target.closest('button');if(b){s.app=b.dataset.a;upd()}};
const kopfz=()=>`# ${cur.n}, Profil von ${who(cur.p[s.p])}, Quelle OPRA (github.com/opra-project/OPRA), CC BY-SA 4.0\n`;
$('copy').onclick=async()=>{const a=APP[s.app][3],t=a.c(geraet);try{await navigator.clipboard.writeText(a.roh?t:kopfz()+t);$('cp').textContent='Kopiert'}catch{$('cp').textContent='Kopieren ist hier gesperrt. Bitte die Werte von Hand übernehmen.'}};
$('lade').onclick=()=>{const a=APP[s.app][3],[e,f]=a.d,t=f(geraet),l=document.createElement('a');l.href=URL.createObjectURL(new Blob([s.app=='apo'?kopfz()+t:t],{type:e=='xml'?'application/xml':'text/plain'}));l.download=`${cur.n} (${cur.p[s.p].a}, OPRA)`.replace(/[^\wäöüÄÖÜß(), +-]+/g,' ')+'.'+e;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),5000);$('cp').textContent='Datei geladen'};
const ro=new ResizeObserver(()=>cur&&draw());ro.observe($('curve'));
const masse=()=>{$('ku').value=s.ku||'';$('oa').value=s.oa||'';$('wi').value=s.wi;$('ra').value=s.ra;neu()};
// Aufruf über den QR Code: Modell und Regler übernehmen, passendes Handy vorwählen
function ausLink(){const h=new URLSearchParams(location.hash.slice(1)),z=(k,a,b,d)=>{const v=parseFloat(h.get(k));return v>=a&&v<=b?v:d};if(!h.get('m'))return null;const u=navigator.userAgent;return{n:h.get('m'),p:Math.trunc(z('p',0,99,0)),st:z('s',0,100,100),ba:z('b',-6,6,0),ho:z('h',-6,6,0),app:/iPhone|iPad/.test(u)?'iphone':/Android/.test(u)?'wave':'apo'}}
function boot(d){const li=ausLink();if(li)d={...DEF,...li};if(d&&d.n)s={...s,...d};const f=n=>all.find(x=>x.n===n);if(!APP[s.app])s.app='wiim';const want=s.n,wp=s.p;cur=f(want)||f(DEF.n);if(!cur.p[s.p])s.p=0;s.n=cur.n;fill();list();upd();masse();
 fetch(D.koepfe).then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{const b=atob(o.h),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);o.pcm=Float32Array.from(new Int16Array(u.buffer),v=>v/o.scale);K=o;neu()}).catch(()=>{});
 fetch(D.profile).then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{all=[...SHOP,...o];loaded=1;if(s.n!==want&&f(want)&&s.n===DEF.n){pick(f(want));s.p=cur.p[wp]?wp:0}else list()}).catch(()=>{loaded=-1;list()})}
if(location.hash.includes('m='))addEventListener('load',()=>setTimeout(()=>$('womit').scrollIntoView(),300));
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...s}));hot?.ready?hot.ready(boot):boot(hot?.data);
ROOT.klang={passe,peqN,rme,regler,abw,mitte,FF,bands,mit,APP,get geraet(){return geraet},waehl:n=>pick(all.find(x=>x.n===n)),alle:()=>all,nah,gemessen,get K(){return K},chain,ears,radius,itd,db}; // für Prüfungen
}
