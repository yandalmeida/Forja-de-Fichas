"""Velocidade de USO da ficha (a da abertura é medir.py): para cada gesto, a maior trava da tela e o trabalho total em 1,5 s, com processador
4 vezes mais lento, 15 fichas com foto e uma ficha cheia. Compara duas cópias do código, alternando, para o barulho da máquina não enganar.
Uso: git worktree add /tmp/antes origin/main && (cd /tmp/antes && node ferramentas/montar.js) && node ferramentas/montar.js
     python ferramentas/medir-uso.py /tmp/antes            todos os gestos
     python ferramentas/medir-uso.py /tmp/antes Inventário  só os que têm esse nome
Trava abaixo de 100 ms aqui passa despercebida num celular comum."""
import os,sys,json,statistics as st
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANTES=sys.argv[1] if len(sys.argv)>1 else RAIZ
RS={'antes':ANTES,'agora':RAIZ}
FICHA_CHEIA='''exemplo();(()=>{const f=Object.values(fichas)[0];f.sis='2024';f.classes=[{c:'mago',n:15,sk:'evocacao'},{c:'guerreiro',n:3,sk:'campeao'}];
      f.magias=MAGIAS_DND.lista.filter(m=>pacoteLiberado(f,m)&&m.nv<9).slice(0,60).map(m=>({nome:m.n,nv:m.nv,cls:'mago',prep:true}));
      f.itens=Object.entries(TALENTOS_E_ITENS.I).slice(0,40).map(([k,x])=>({k,n:x.n,q:1,eq:true,sint:true}));
      fichas[f.id]=arrumaFicha(f);salvaFicha(f);
      for(let i=0;i<14;i++){const c=clone(f);c.id='x'+i;c.nome='F'+i;fichas[c.id]=c;salvaFicha(c)}})()'''
GESTOS=[('toque de PV (Combate)','combate',"mudaFicha(f=>{f.pv.atual=(f.pv.atual||0)+1})"),('toque no Inventário','inv',"mudaFicha(f=>{f.pv.atual=(f.pv.atual||0)+1})"),('toque em Características','carac',"mudaFicha(f=>{f.pv.atual=(f.pv.atual||0)+1})"),('toque em Magias','magias',"mudaFicha(f=>{f.pv.atual=(f.pv.atual||0)+1})"),
 ('abrir Inventário','combate',"document.querySelector('#v-ficha [data-a=tab][data-v=inv]').click()"),('abrir Magias','combate',"document.querySelector('#v-ficha [data-a=tab][data-v=magias]').click()"),('abrir Características','combate',"document.querySelector('#v-ficha [data-a=tab][data-v=carac]').click()"),('catálogo de magias','magias','catalogoMagia({})'),('conjurar','magias','menuDeConjurar(3)'),('descanso curto','combate','act.curto()')]
if len(sys.argv)>2:GESTOS=[x for x in GESTOS if any(k in x[0] for k in sys.argv[2:])]
res={}
with sync_playwright() as p:
    b=p.chromium.launch();pg={}
    for nome,R in RS.items():
        h=open(R+'/index.html',encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
        cx=b.new_context(viewport={'width':412,'height':870})
        cx.route('**/*',(lambda h:lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())(h))
        cx.add_init_script("localStorage.setItem('forja.semconta','1')");g=cx.new_page();g.on('pageerror',lambda e:print('ERRO',e));g.goto('http://forja.test/');g.wait_for_timeout(2500)
        E=lambda s,g=g:g.evaluate('s=>window.__ev(s)',s)
        E(FICHA_CHEIA)
        E("""(()=>{let s='';const L='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';for(let i=0;i<120000;i++)s+=L[(Math.random()*64)|0];Object.values(fichas).forEach(f=>{f.foto='data:image/jpeg;base64,'+s})})();window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([e.startTime,e.duration]))).observe({entryTypes:['longtask']})""")
        E("abreFicha(Object.keys(fichas)[0])");g.wait_for_timeout(1500);c=cx.new_cdp_session(g);c.send('Performance.enable');c.send('Emulation.setCPUThrottlingRate',{'rate':4});pg[nome]=(g,c,E)
    tk=lambda c:next(m['value'] for m in c.send('Performance.getMetrics')['metrics'] if m['name']=='TaskDuration')
    for rep in range(7):
        for nome,(g,c,E) in pg.items():
            for tit,aba,cod in GESTOS:
                E("fechaJanela();document.querySelector('#v-ficha [data-a=tab][data-v=%s]').click()"%aba);g.wait_for_timeout(1300)
                E("__lt.length=0");a=tk(c)
                g.evaluate("s=>new Promise(r=>setTimeout(()=>{window.__t0=performance.now();window.__ev(s);r()},0))",cod);g.wait_for_timeout(1500)
                lt=E("JSON.stringify(__lt)");lt=[d for _,d in json.loads(lt)] or [0]
                res.setdefault(tit,{}).setdefault(nome,[]).append((max(lt),1000*(tk(c)-a)))
    b.close()
for t,r in res.items():print(f"{t:26s} maior trava {st.median(x[0] for x in r['antes']):5.0f} → {st.median(x[0] for x in r['agora']):5.0f} ms    trabalho {st.median(x[1] for x in r['antes']):5.0f} → {st.median(x[1] for x in r['agora']):5.0f} ms")
