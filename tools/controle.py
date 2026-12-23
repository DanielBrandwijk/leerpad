"""Controleert de lesstof: vorm, dubbelen, en klankschrift + betekenis per woord tegen Wiktionary.
Gebruik: python tools/controle.py [--online]"""
import re, sys, json, urllib.request, urllib.parse, os, time
sys.stdout.reconfigure(encoding='utf8')
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bron=open(H+'/js/cursus/thais-weken.js',encoding='utf8').read()
weken,rollen=re.findall(r'`\n(.*?)`;',bron,re.S)
items={};paren={};fout=[]
def paar(th,rom,waar):
    a,b=th.split(),rom.split()
    if len(a)!=len(b): fout.append(f'{waar}: {th} heeft {len(a)} woorden, klank {len(b)}');return
    for x,y in zip(a,b):
        if x[0]=='{':
            if x!=y: fout.append(f'{waar}: {x}/{y}')
            continue
        if not re.fullmatch(r"([a-zʉəèò]+[0-4])(-[a-zʉəèò]+[0-4])*",y): fout.append(f'{waar}: vorm {y}')
        if x in paren and paren[x][0]!=y: fout.append(f'{waar}: {x} is {y} maar eerder {paren[x][0]}')
        paren.setdefault(x,(y,th))
w=l=0;les=[]
def klaarles():
    if les:
        e=[i[3] for i in les]
        d={x for x in e if e.count(x)>1}
        if d: fout.append(f'week {w} les {l}: plaatje dubbel {d}')
        if not 5<=len(les)<=7: fout.append(f'week {w} les {l}: {len(les)} items')
for r in weken.split('\n'):
    if r.startswith('## '): klaarles();les=[];w+=1;l=0
    elif r.startswith('# '): klaarles();les=[];l+=1
    elif r.strip():
        d=r.split('|')
        if len(d) not in(4,5): fout.append('velden: '+r);continue
        k=d[0].replace(' ','')
        if k in items: fout.append(f'dubbel: {k} week {w} en {items[k][0]}')
        items[k]=(w,l,*d);les.append(d);paar(d[0],d[1],f'w{w}l{l}')
        if any(x[2]==d[2] for x in items.values() if x is not items[k]): fout.append('zelfde betekenis: '+d[2])
klaarles()
rw=0
for r in rollen.split('\n'):
    if r.startswith('@'): rw=int(r[1:].split('|')[0])
    elif r[:1] in '+-' and r:
        d=r.split('|')
        if d[1] not in items: fout.append(f'rol {rw}: onbekend {d[1]}')
        elif r[0]=='+' and items[d[1]][0]>rw: fout.append(f'rol {rw}: {d[1]} pas in week {items[d[1]][0]}')
        if r[0]=='-' and len(d)<3: fout.append(f'rol {rw}: geen uitleg {r}')
print(len(items),'items,',len(paren),'losse woorden,',w,'weken');print('\n'.join(fout) or 'vorm in orde')
if '--online' not in sys.argv: sys.exit()

UA={'User-Agent':'woordcontrole/1.0'}
def api(**k):
    k.update(format='json',formatversion='2')
    for n in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://en.wiktionary.org/w/api.php',urllib.parse.urlencode(k).encode(),UA),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(10*(n+1))
zoek=[x.replace('ๆ','') for x in paren];uit={}
for i in range(0,len(zoek),40):
    for p in api(action='query',prop='revisions',rvprop='content',rvslots='main',titles='|'.join(zoek[i:i+40]))['query']['pages']:
        if 'missing' in p: continue
        t=p['revisions'][0]['slots']['main']['content'];m=re.search(r'==Thai==(.*?)(?=\n==[^=]|\Z)',t,re.S)
        if m: uit[p['title']]=m.group(1)
    time.sleep(1)
res={}
def norm(s): return s
for th in uit:
    pr=re.findall(r'\{\{th-pron[^}]*\}\}',uit[th])
    gl=[re.sub(r"\{\{[^{}]*\|([^{}|]*)\}\}|\[\[(?:[^\]|]*\|)?([^\]]*)\]\]",lambda m:m.group(1) or m.group(2) or '',g)[:70] for g in re.findall(r'\n# ?([^\n*:#]+)',uit[th])][:4]
    res[th]={'pron':pr,'gl':gl}
ts=[t for t in res if res[t]['pron']]
for i in range(0,len(ts),15):
    deel=ts[i:i+15]
    tekst='\n'.join('@@%d@@'%j+''.join('{{th-pron|'+(q[10:-2] if q[9:10]=='|' else t)+'}}' for q in res[t]['pron']) for j,t in enumerate(deel))
    x=api(action='expandtemplates',prop='wikitext',title=deel[0],text=tekst)['expandtemplates']['wikitext']
    for blok in re.split(r'@@(?=\d+@@)',x)[1:]:
        n,b=blok.split('@@',1)
        res[deel[int(n)]]['rom']=re.findall(r'<span class="tr"[^>]*>(.*?)</span>',b) or re.findall(r'Paiboon.*?lang="[^"]*"[^>]*>(.*?)<',b,re.S) or [b[:3000]]
    time.sleep(1)
json.dump({'paren':paren,'res':res},open(sys.argv[-1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
print('Wiktionary kent',len(ts),'van',len(zoek))
