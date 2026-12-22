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
const tab=bs=>`<table><thead><tr><th>Filter</th><th>Frequenz</th><th>Pegel</th><th>Güte Q</th></tr></thead><tbody>${bs.map(b=>`<tr><td>${PEQ[b[0]][0]} (${PEQ[b[0]][1]})</td><td>${de(b[1],0)} Hz</td><td>${sg(b[2])} dB</td><td>${de(b[3],2)}</td></tr>`).join('')}</tbody></table><p style="margin-top:12px">Vorverstärkung: <b>${sg(pre(bs))} dB</b>, damit nichts übersteuert.</p>`;
const txt=(bs,l='PK')=>`Preamp: ${pre(bs).toFixed(1)} dB\n`+bs.map((b,i)=>`Filter ${i+1}: ON ${['PK','LSC','HSC'][b[0]]} Fc ${b[1]} Hz Gain ${b[2].toFixed(1)} dB Q ${b[3].toFixed(2)}`).join('\n');
const geq=bs=>{const p=pre(bs);return'GraphicEQ: '+Array.from({length:127},(_,i)=>Math.round(20*(19871/20)**(i/126))).filter((f,i,a)=>f!=a[i-1]).map(f=>f+' '+(db(bs,f)+p).toFixed(1)).join('; ')};
const SP=[[60,'60 Hz'],[150,'150 Hz'],[400,'400 Hz'],[1000,'1 kHz'],[2400,'2,4 kHz'],[15000,'15 kHz']];
const six=bs=>{const v=SP.map(([f])=>{let a=0;for(let i=-4;i<5;i++)a+=db(bs,Math.min(19000,f*2**(i/8)));return a/9}),m=v.reduce((a,b)=>a+b)/6;return v.map(x=>Math.max(-12,Math.min(12,Math.round(x-m))))};
const APP={
 wiim:['WiiM Streamer',['Öffnen Sie in der WiiM Home App „Geräte“, dann Geräteeinstellungen und EQ.','Wählen Sie den parametrischen Equalizer für Ihre Quelle.','Tragen Sie die Filter ein. WiiM erlaubt bis zu zehn. Sind es mehr, lassen wir hier die schwächsten weg.'],bs=>tab(lim(bs)),bs=>txt(lim(bs))],
 roon:['Roon',['Öffnen Sie MUSE in Roon oder ARC und wählen Sie „Headphone EQ“.','Suchen Sie dort Ihr Modell. Roon enthält die OPRA Profile bereits.','Haben Sie oben Stärke, Bass oder Höhen verändert? Dann tragen Sie stattdessen diese Werte in den parametrischen Equalizer ein.'],tab,txt],
 apo:['Windows PC',['Installieren Sie das kostenlose Programm Equalizer APO.','Kopieren Sie den Text in eine leere Datei und speichern Sie sie als klangprofil.txt.','Laden Sie die Datei im Configuration Editor mit „Include“.'],bs=>`<pre tabindex="0">${esc(txt(bs))}</pre>`,txt],
 wave:['Android mit Wavelet',['Öffnen Sie die App Wavelet und dort AutoEq. Viele Modelle sind schon enthalten.','Für Ihre angepassten Werte kopieren Sie den Text in eine Datei namens klangprofil.txt.','Laden Sie die Datei in Wavelet über „Import“.'],bs=>`<pre tabindex="0" style="white-space:pre-wrap">${esc(geq(bs))}</pre>`,geq],
 spot:['Spotify am iPhone',['Öffnen Sie Einstellungen und Datenschutz, dann Wiedergabe und Equalizer.','Ziehen Sie die sechs Regler ungefähr auf diese Höhe.','Das ist nur eine grobe Näherung. Genauer geht es mit einem Gerät, das einen parametrischen Equalizer hat.'],bs=>`<div class="bars">${six(bs).map((v,i)=>`<div><b>${sg(v,0)} dB</b><i style="--t:${50-v/12*46}%"></i><span>${SP[i][1]}</span></div>`).join('')}</div>`,bs=>six(bs).map((v,i)=>SP[i][1]+': '+sg(v,0)+' dB').join('\n')],
 peq:['Anderes Gerät',['Suchen Sie in Ihrer App oder Ihrem Gerät nach „Parametrischer Equalizer“ oder „PEQ“.','Übertragen Sie Frequenz, Pegel und Güte für jeden Filter.','Stellen Sie die Vorverstärkung ein, falls es sie gibt.'],tab,txt]};
// höchstens zehn Filter, die mit dem kleinsten Pegel fallen weg
const lim=bs=>{const k=[...bs].sort((a,b)=>Math.abs(b[2])-Math.abs(a[2])).slice(0,10);return bs.filter(b=>k.includes(b))};
function upd(){$('st').value=s.st;$('ba').value=s.ba;$('ho').value=s.ho;$('sto').textContent=s.st+' %';$('bao').textContent=sg(s.ba)+' dB';$('hoo').textContent=sg(s.ho)+' dB';
 const p=cur.p[s.p],bs=bands(),a=APP[s.app]||APP.wiim;$('by').textContent='Profil von '+who(p);
 $('apps').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==s.app));$('ht').textContent='So stellen Sie '+(s.app=='peq'?'es':a[0]=='Windows PC'?'den Windows PC':a[0]=='WiiM Streamer'?'den WiiM Streamer':a[0])+' ein';$('hs').innerHTML=a[1].map(x=>`<li>${x}</li>`).join('');$('out').innerHTML=bs.length?a[2](bs):'<p>Bei Stärke 0 % und neutralen Reglern ist nichts einzustellen.</p>';$('copy').disabled=!bs.length;$('cp').textContent='';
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
$('apps').innerHTML=Object.entries(APP).map(([k,a])=>`<button data-a="${k}">${a[0]}</button>`).join('');$('apps').onclick=e=>{const b=e.target.closest('button');if(b){s.app=b.dataset.a;upd()}};
$('copy').onclick=async()=>{const p=cur.p[s.p],t=APP[s.app][3](bands());try{await navigator.clipboard.writeText(s.app=='wave'?t:`# ${cur.n}, Profil von ${who(p)}, Quelle OPRA (github.com/opra-project/OPRA), CC BY-SA 4.0\n`+t);$('cp').textContent='Kopiert'}catch{$('cp').textContent='Kopieren ist hier gesperrt. Bitte die Werte von Hand übernehmen.'}};
const ro=new ResizeObserver(()=>cur&&draw());ro.observe($('curve'));
const masse=()=>{$('ku').value=s.ku||'';$('oa').value=s.oa||'';$('wi').value=s.wi;$('ra').value=s.ra;neu()};
function boot(d){if(d&&d.n)s={...s,...d};const f=n=>all.find(x=>x.n===n);if(!APP[s.app])s.app='wiim';const want=s.n,wp=s.p;cur=f(want)||f(DEF.n);if(!cur.p[s.p])s.p=0;s.n=cur.n;fill();list();upd();masse();
 fetch(D.koepfe).then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{const b=atob(o.h),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);o.pcm=Float32Array.from(new Int16Array(u.buffer),v=>v/o.scale);K=o;neu()}).catch(()=>{});
 fetch(D.profile).then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{all=[...SHOP,...o];loaded=1;if(s.n!==want&&f(want)&&s.n===DEF.n){pick(f(want));s.p=cur.p[wp]?wp:0}else list()}).catch(()=>{loaded=-1;list()})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...s}));hot?.ready?hot.ready(boot):boot(hot?.data);
ROOT.klang={nah,gemessen,get K(){return K},chain,ears,radius,itd,db}; // für Prüfungen
}
