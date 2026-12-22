"""Baut die Seite für die Beratung im Laden nach out/."""
import re,os,shutil,sys
Q=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:open(f'{Q}/{f}',encoding='utf8').read()
css,html,js,sor=rd('stil.css'),rd('teil.html'),rd('klang.js'),rd('sortiment.js')
P='hp-kpf-'
def ids(t): return re.sub(r'\b(id|for)="([a-z0-9]+)"',lambda m:f'{m[1]}="{P}{m[2]}"',t)
html=ids(html); css=re.sub(r'#(list|curve|kopf|out)\b',rf'#{P}\1',css)
def scope(c):
    def sel(m):
        if m[1]: return m[1]
        s=m[2].strip()
        if s.startswith(':root') : return m[0]
        return ','.join('.hp-kpf' if x.strip()=='body' else '.hp-kpf'+x.strip() if x.strip()==':root' else '.hp-kpf '+x.strip() for x in s.split(','))+'{'
    return re.sub(r'(@media[^{]+\{)|([^{}@]+)\{',sel,c)
glob=re.search(r':root\{.*?\n:root\[.*?\n',css,re.S)[0]; rest=css.replace(glob,'')
hell=re.sub(r'light-dark\(([^,()]+),[^()]+\)',r'\1',glob.split('\n')[0]).replace('color-scheme:light dark;','')
scoped=scope(rest)
page=re.sub(r'(<img[^>]*src=")opra.png','\\1opra.png',html)
os.makedirs(f'{Q}/out',exist_ok=True)
head='''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8">
<title>Klangprofil Finder</title>
<meta name="claude:search" content="Klangprofil Finder für die Kopfhörer Beratung im Laden. Man wählt sein Kopfhörermodell, hört den Unterschied mit und ohne Equalizer, gibt Kopfumfang und Ohrabstand für simulierte Lautsprecher ein und kopiert die Werte für Roon, WiiM, Equalizer APO, Wavelet oder Spotify. Gelbe und anthrazitfarbene Flächen mit einer großen Klangkurve. Headphone EQ finder, AutoEq Alternative.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@500;600&display=swap">
'''
open(f'{Q}/out/index.html','w',encoding='utf8').write(head+'<style>\n'+glob+'body{margin:0;background:var(--bg)}\n'+scoped+'\n</style></head><body>\n<div class="hp-kpf" data-profile="profile.json" data-koepfe="koepfe.json" data-overear="bild-overear.svg" data-inear="bild-inear.svg">\n'+page+'</div>\n<script src="sortiment.js"></script>\n<script src="qrcode.js"></script>\n<script>'+js+'</script></body></html>\n')
for f in ['sortiment.js','profile.json','koepfe.json','qrcode.js','opra.png','bild-overear.svg','bild-inear.svg']: shutil.copy(f'{Q}/{f}',f'{Q}/out/{f}')
# Fassung für GitHub Pages: Schriften vom eigenen Server, Impressum und Datenschutz, nicht in Suchmaschinen
if len(sys.argv)>1:
    W=sys.argv[1]; t=open(f'{Q}/out/index.html',encoding='utf8').read()
    t=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n','',t); t=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="robots" content="noindex,nofollow">\n',t)
    ff=''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(schrift/{d}-latin-{w}-normal.woff2) format("woff2")}}\n' for n,d,g in[('Barlow','barlow',(400,500,600)),('Barlow Condensed','barlow-condensed',(500,600))] for w in g)
    t=t.replace('<style>\n','<style>\n'+ff,1)
    t=t.replace('</footer>','<p><a href="https://www.hifi-profis-da.de/policies/legal-notice">Impressum</a> · <a href="https://www.hifi-profis-da.de/policies/privacy-policy">Datenschutz</a></p></footer>')
    assert 'fonts.googleapis' not in t and 'Impressum' in t
    open(f'{W}/index.html','w',encoding='utf8').write(t)
    for f in ['sortiment.js','profile.json','koepfe.json','qrcode.js','opra.png','bild-overear.svg','bild-inear.svg']: shutil.copy(f'{Q}/{f}',f'{W}/{f}')
