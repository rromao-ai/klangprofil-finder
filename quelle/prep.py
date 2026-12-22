import shutil,os,json,collections,re
D='/tmp/opra/src/dist/'
r=[json.loads(l) for l in open(D+'database_v1.jsonl')]
V={x['id']:x['data']['name'] for x in r if x['type']=='vendor'}
P={x['id']:x['data'] for x in r if x['type']=='product'}
E=collections.defaultdict(list)
for x in r:
    if x['type']=='eq': E[x['data']['product_id']].append((x['id'].split('::')[-1],x['data']))
T={'peak_dip':0,'low_shelf':1,'high_shelf':2}
VAR=re.compile(r'earpad|dekoni|zmf|sample|serial|mod|anc|bass|treble|passive|bluetooth|preset|bluemini|loudness|wireless|pads|vesper',re.I)
def score(k):
    n=k[0]; s=0
    if n.startswith('oratory1990_harman'): s=0
    elif n.startswith('oratory1990'): s=1
    elif 'oratory1990' in n: s=2
    elif n.startswith('autoeq_rtings'): s=3
    elif 'crinacle' in n: s=4
    else: s=5
    if n.startswith('rtings_'): s=9
    if n in('autoeq_oratory1990_post_2020_earpads','oratory1990_harman_target_2020_revised_earpads'): return (-1,n)
    return (s+ (20 if VAR.search(n) else 0), n)
def conv(e):
    d=e[1]; return {'a':d['author'],'d':d.get('details',''),'l':d.get('link',''),'b':[[T[b['type']],b['frequency'],b.get('gain_db',0),b.get('q',.7)] for b in d['parameters']['bands'] if b['type'] in T]}
def ok(e): return all(b['type'] in T for b in e[1]['parameters']['bands'])
shop=[l.split('|') for l in '''akg::n9_hybrid|AKG N9 Hybrid|n9-hybrid
beyerdynamic::amiron_300|beyerdynamic AMIRON 300|
bowers_wilkins::px8|Bowers & Wilkins Px8|bowers-wilkins-px8
denon::ah_d5200|Denon AH-D5200|denon-ah-d5200
denon::ah_d7200|Denon AH-D7200|denon-ah-d7200
focal::bathys_mg|Focal Bathys MG|bathys-mg-wireless
focal::celestee|Focal Celestee|focal-celestee
hifiman::deva|HIFIMAN Deva|hifiman-deva
hifiman::sundara|HIFIMAN Sundara|hifiman-sundara
inear::prophile_8|InEar ProPhile 8|inear-prophile-8
inear::stagediver_sd2|InEar StageDiver 2|inear-stagediver-2
inear::stagediver_sd3|InEar StageDiver 3|inear-stagediver-3
inear::stagediver_sd4|InEar StageDiver 4|inear-stagediver-4
inear::stagediver_sd5|InEar StageDiver 5|inear-stagediver-5
meze::99_classics|Meze Audio 99 Classics|meze-audio-99-classic
meze::99_neo|Meze Audio 99 Neo|
meze::empyrean|Meze Audio Empyrean|meze-audio-empyrean
meze::liric|Meze Audio Liric|meze-audio-liric
sennheiser::hd_550|Sennheiser HD 550|hd-550
sennheiser::hd_620s|Sennheiser HD 620S|hd-620s
sennheiser::hd_660s2|Sennheiser HD 660S2|sennheiser-hd660-s2
sennheiser::hd_800_s|Sennheiser HD 800 S|sennheiser-hd-800-s
sennheiser::hd_820|Sennheiser HD 820|sennheiser-hd-820
sennheiser::rs_175|Sennheiser RS 175|sennheiser-rs-175-u
sonos::ace|Sonos Ace|ace
technics::eah_az100|Technics EAH-AZ100|
technics::eah_az80|Technics EAH-AZ80|'''.split('\n')]
S=[]; ids=set(); arts=collections.Counter()
for i,n,h in shop:
    assert i in P,(i,[k for k in P if k.startswith(i.split('::')[0])][:9])
    ids.add(i); es=sorted([e for e in E[i] if ok(e)],key=score)
    es=[e for e in es if not e[0].startswith('rtings_')][:6]
    S.append({'n':n,'t':P[i]['subtype'],'h':h,'p':[conv(e) for e in es]}); arts[P[i].get('line_art_svg')]+=1
    print(n,'|',P[i]['subtype'],'|',[e[0] for e in es])
O=[]
for i,p in P.items():
    if i in ids: continue
    es=sorted([e for e in E[i] if ok(e)],key=score)
    if not es: continue
    O.append({'n':V[p['vendor_id']]+' '+p['name'],'t':p['subtype'],'h':'','p':[conv(es[0])]})
O.sort(key=lambda x:x['n'].lower())
open('/tmp/kf/profile.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in O)+'\n]')
open('/tmp/kf/sortiment.js','w').write('const SHOP=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in S)+'\n];')
print(len(O),arts)

A='assets/43/ba/43ba50c7d8a22ae336e189858cfaf8c8810bdc4f0c39c87a094a412be3c4f867.svg';B='assets/35/bb/35bb6ea54a565f6d7f672c9b9a68db361863d5cef43ebbd70d9a4d333d192103.svg'
shutil.copy(D+A,'/tmp/kf/bild-overear.svg');shutil.copy(D+B,'/tmp/kf/bild-inear.svg')
