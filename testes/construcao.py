"""Monta a versão publicada (construir.js) e confere se ela abre, carrega os dados adiados e aguenta falhas. Uso: python testes/construcao.py"""
import os,sys,re,json,time,threading,subprocess,http.server
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);PUB=os.path.join(RAIZ,'publico');F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:400]))
constroi=lambda **amb:subprocess.run(['node',os.path.join(RAIZ,'construir.js')],capture_output=True,text=True,env={**os.environ,**amb})
r=constroi(SEM_COMPACTAR='1');ok('construir.js termina sem erro',r.returncode==0,r.stderr)
le=lambda *p:open(os.path.join(*p),encoding='utf8').read()
src=le(RAIZ,'index.html');html=le(PUB,'index.html');dj=os.listdir(os.path.join(PUB,'d'));tudo=''.join(le(PUB,'d',f) for f in dj if '.' in f and not f.endswith('.woff2'))
falt=[m[:60] for a,m in re.findall(r'<script([^>]*)>([\s\S]*?)</script>',src) if 'importmap' not in a and m.strip() and m.lstrip('\n') not in tudo+html];ok('nenhum script do index.html ficou de fora',not falt,falt)
ok('cada módulo de src/mod/ vira um arquivo e entra no mapa de módulos',all(any(f.startswith('mod-'+n+'-') for f in dj) and '"mod/'+n+'"' in html for n in os.listdir(os.path.join(RAIZ,'src','mod'))) and '<script type="importmap">' in html)
# a página leva só o HTML das telas (o CSS vai num arquivo com hash); o limite acusa se um catálogo ou o CSS vazar para dentro dela
ok('página pequena, sem catálogo nem CSS dentro',len(html)<60000 and '<style>' not in html and any(f.startswith('estilo-') and f.endswith('.css') for f in dj) and 'SRDMON=[' not in html,len(html))
# daqui em diante, a versão que vai ao ar: compactada (ferramentas/compacta.js). Os créditos das licenças continuam nela
peso=lambda:sum(os.path.getsize(os.path.join(PUB,'d',f)) for f in os.listdir(os.path.join(PUB,'d')) if f.startswith(('app-','mod-')));inteiro=peso()
r=constroi();ok('versão compactada: termina sem erro e o código diminui ao menos 20%',r.returncode==0 and peso()<inteiro*.8,(r.stderr,peso(),inteiro));html=le(PUB,'index.html')
ok('créditos das licenças continuam no publicado',all(any(c in le(PUB,'d',f) for f in os.listdir(os.path.join(PUB,'d')) if f.startswith(n)) for n,c in(('tokarte-','CC BY 3.0'),)))
v=json.loads(le(RAIZ,'vercel.json'));ok('vercel aponta para a pasta certa',v['outputDirectory']=='publico' and v['buildCommand']=='node construir.js')
ok('testes e banco não são publicados',sorted(os.listdir(PUB))==['config.js','d','imagens','index.html','novidades.json','versao.json'],os.listdir(PUB))
MODO={'atraso':0,'cai':''};PED=[]
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/') or 'index.html';PED.append(p)
        if 'srd' in p:time.sleep(MODO['atraso'])
        f=os.path.join(PUB,p)
        if (MODO['cai'] and MODO['cai'] in p) or not os.path.isfile(f):s.send_response(404);s.end_headers();return
        b=open(f,'rb').read();s.send_response(200);s.send_header('Content-Type',{'html':'text/html','js':'text/javascript','json':'application/json','css':'text/css','webp':'image/webp','woff2':'font/woff2','gz':'application/gzip'}[p.split('.')[-1]]+'; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers()
        try:s.wfile.write(b)
        except OSError:pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
    def abre(h='',semconta=True):
        cx=b.new_context(viewport={'width':1200,'height':900});g=cx.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.on('console',lambda m:g.errs.append(m.text) if 'Content Security Policy' in m.text else None)
        if semconta:g.add_init_script("localStorage.setItem('forja.semconta','1')")
        g.goto(U+h);g.wait_for_timeout(900);return g
    g=abre();ok('abre no início sem erros',g.locator('#v-inicio').is_visible() and not g.errs,g.errs);g.wait_for_timeout(1500)
    letras=g.evaluate("document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/['\"]/g,'')))")
    ok('letras vêm do próprio site, sem pedir nada ao Google',{'Manrope','Cinzel'}<=set(letras) and 'googleapis.com/css2' not in html and any('letra-manrope-' in x for x in PED),letras)
    ok('dados pesados chegam sozinhos',g.evaluate("!!window.SRD52&&typeof SRDMON!=='undefined'"));ok('biblioteca do banco vem do próprio site',g.evaluate("!!(window.supabase&&window.supabase.createClient)") and any('supabase' in x for x in PED));g.context.close()
    g=abre();x=g.evaluate("()=>new Promise(r=>{window.__x=0;const v=[];document.addEventListener('securitypolicyviolation',e=>v.push(e.violatedDirective));const d=document.createElement('div');d.innerHTML='<img src=x onerror=\"window.__x=1\">';document.body.appendChild(d);const s=document.createElement('script');s.textContent='window.__x=2';document.body.appendChild(s);const z=document.createElement('script');z.src='https://cdn.jsdelivr.net/npm/x';document.body.appendChild(z);setTimeout(()=>r([window.__x,v.length]),600)})");ok('navegador recusa código que não é do site',x[0]==0 and x[1]>=3,x);g.context.close()
    # o leitor de letras (ficha em PDF que é imagem) abre e lê com as regras de segurança do site publicado
    g=abre();PED.clear();x=g.evaluate('''async()=>{const U=window.OCR_URL,E=n=>new URL(U[n],document.baseURI).href;const {default:T}=await import(E('tesseract.esm.min.js'));const w=await new Promise((ok,ruim)=>T.createWorker('por',1,{workerPath:E('worker.min.js'),corePath:E('tesseract-core-simd-lstm.wasm.js'),langPath:E('por.traineddata.gz').replace(/\\/[^/]*$/,''),workerBlobURL:false,cacheMethod:'none',errorHandler:ruim}).then(ok,ruim));
      const c=document.createElement('canvas');c.width=600;c.height=120;const k=c.getContext('2d');k.fillStyle='#fff';k.fillRect(0,0,600,120);k.fillStyle='#000';k.font='48px serif';k.fillText('Mochila de couro',40,75);const r=await w.recognize(c);await w.terminate();return r.data.text.trim()}''')
    ok('leitor de letras funciona no site publicado',x=='Mochila de couro' and not g.errs and all('d/ocr/' in y for y in PED if 'tesseract' in y or 'traineddata' in y),[x,g.errs,PED]);g.context.close()
    # página aberta desde antes de uma publicação: o arquivo do módulo sumiu do site
    g=abre();g.evaluate("APP_VER");MODO['cai']='mod-holocron';g.route('**/versao.json*',lambda r:r.fulfill(json={'v':'2099.01.01-a','t':'Teste'}))
    g.evaluate("modulo('holocron').then(()=>0,()=>1)");g.wait_for_timeout(900);tx=g.locator('#verBar').inner_text() if g.locator('#verBar').count() else ''
    ok('página antiga sem um arquivo: avisa e oferece atualizar','não consegue abrir' in tx and g.locator('[data-a=veratualiza]').is_visible(),tx);MODO['cai']='';g.context.close()
    MODO['atraso']=2.5;g=abre();ok('primeira tela não espera os dados pesados',g.locator('#v-inicio').is_visible() and not g.evaluate("!!window.SRD52"))
    g.click('[data-a=exemplo]');g.wait_for_timeout(300);g.locator('[data-a=tab][data-v=magias]').click();g.locator('[data-a=infomag]').first.click();g.wait_for_timeout(300);ok('toque em magia espera o texto',g.locator('#modalroot').inner_text()=='');g.wait_for_timeout(4500)
    tx=g.locator('#modalroot').inner_text();ok('e abre com o texto completo',len(tx)>250,tx);ok('ficha sem erros',not g.errs,g.errs);g.context.close()
    MODO['atraso']=0;MODO['cai']='srd';g=abre();g.click('[data-a=exemplo]');g.wait_for_timeout(300);g.locator('[data-a=tab][data-v=magias]').click();g.locator('[data-a=infomag]').first.click();g.wait_for_timeout(3500);ok('sem os dados pesados, abre com o resumo',g.locator('#modalroot').inner_text()!='' and not g.errs,g.errs);g.context.close()
    MODO['cai']='';g=abre();import pdfs;antes=[x for x in PED if 'pdf' in x or 'mod-importar' in x];g.click('[data-a=importar]');g.set_input_files('#impf',{'name':'f.pdf','mimeType':'application/pdf','buffer':pdfs.oficial14()});g.wait_for_selector('#pi-nome',timeout=15000);ok('PDF: no site publicado, com a regra de segurança, lê e só baixa o leitor (e o módulo de importar) na hora',not antes and g.input_value('#pi-nome')=='Elowen Brightwood' and not g.errs,[antes,g.errs]);g.click('[data-a=picria]');g.wait_for_timeout(400);ok('PDF: cria a ficha',g.locator('#v-ficha').is_visible() and not g.errs,g.errs);g.context.close()
    MODO['cai']='app-';g=abre();ok('se o aplicativo não baixar, avisa',g.locator('#cargaE').is_visible());g.context.close();MODO['cai']=''
    # Cyberpunk: os textos de magias e monstros do D&D só chegam quando alguém troca para o D&D
    cx=b.new_context(viewport={'width':1200,'height':900});g=cx.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.add_init_script("localStorage.setItem('forja.semconta','1');if(!localStorage.getItem('forja.perfil'))localStorage.setItem('forja.perfil',JSON.stringify({sis:'cpr'}))");del PED[:];g.goto(U);g.wait_for_timeout(2500)
    dd=[x for x in PED if x.startswith('d/')];ok('Cyberpunk: só as silhuetas dos tokens chegam sozinhas',any('tokarte' in x for x in dd) and not any(('srd' in x or 'magtxt' in x) for x in dd),dd)
    ok('perfil no Cyberpunk: o catálogo do Cyberpunk vem junto e o modo abre',g.evaluate("!!window.CPR&&!!window.CPR_INI&&!!window.ALMTX_CPR") and g.evaluate("document.documentElement.dataset.sis")=='cpr' and any('d/cpr-' in x for x in dd) and not g.errs,(g.errs,[x for x in dd if 'cpr' in x]))
    g.click('[data-a=sis][data-v=dnd]');g.wait_for_timeout(2500);ok('ao trocar para o D&D, os textos chegam',g.evaluate("!!window.SRD52&&typeof SRDMON!=='undefined'") and not g.errs,g.errs);cx.close()
    # SW5e: o catálogo (528 KB) só chega para quem usa o SW5e
    del PED[:];g=abre();ok('D&D: o catálogo do Cyberpunk não é baixado',not any('d/cpr-' in x for x in PED) and not g.evaluate("!!window.CPR"),[x for x in PED if 'cpr' in x])
    g.click('[data-a=sis][data-v=cpr]');g.wait_for_timeout(2500)
    ok('ao trocar para o Cyberpunk, o catálogo chega e a tela abre',g.evaluate("!!window.CPR&&document.documentElement.dataset.sis==='cpr'") and any('d/cpr-' in x for x in PED) and not g.errs,(g.errs,[x for x in PED if 'cpr' in x]))
    g.evaluate("()=>{const f=arrumaFicha({id:'cp1',sis:'cpr',nome:'Teste',cp:{papel:'tech',hab:4,per:{eletronica:6},at:{int:6,ref:6,des:6,tec:8,cool:6,fvo:6,sor:6,mov:6,tco:6,emp:6}}});fichas.cp1=f;salvaFicha(f);idDaFichaAberta='cp1';location.hash='#ficha'}");g.wait_for_timeout(1200);ok('e uma ficha de Cyberpunk abre',g.locator('#v-ficha .cpmain').count()>0 and not g.errs,g.errs);g.context.close()
    del PED[:];g=abre();ok('D&D: o catálogo do SW5e não é baixado',not any('d/sw5e-' in x for x in PED) and not g.evaluate("!!window.SW5E"),[x for x in PED if 'sw5e' in x])
    g.click('[data-a=sis][data-v=sw5e]');g.wait_for_timeout(2500)
    ok('ao trocar para o SW5e, o catálogo chega e entra no motor',g.evaluate("!!window.SW5E&&Object.keys(CLASSES).some(k=>k.startsWith('sw_'))") and any('d/sw5e-' in x for x in PED) and not g.errs,(g.errs,[x for x in PED if 'sw5e' in x]))
    g.context.close()
    cx=b.new_context(viewport={'width':1200,'height':900});g=cx.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.add_init_script("localStorage.setItem('forja.semconta','1');if(!localStorage.getItem('forja.perfil'))localStorage.setItem('forja.perfil',JSON.stringify({sis:'sw5e'}))");g.goto(U);g.wait_for_timeout(2000)
    ok('perfil já no SW5e: o catálogo vem junto com a página',g.evaluate("!!window.SW5E&&Object.keys(CLASSES).some(k=>k.startsWith('sw_'))") and g.evaluate("document.documentElement.dataset.sis")=='sw5e' and not g.errs,g.errs)
    g.evaluate("()=>exemplo()");g.wait_for_timeout(1000);ok('e a ficha de exemplo do SW5e abre',g.locator('#v-ficha').is_visible() and not g.errs,g.errs);cx.close()
    # conteúdo expandido do SW5e: outro arquivo, em segundo plano; quem tem ficha que o usa espera por ele
    def sw5e(extra=''):
        cx=b.new_context(viewport={'width':1200,'height':900});g=cx.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)));g.add_init_script("localStorage.setItem('forja.semconta','1');if(!localStorage.getItem('forja.perfil'))localStorage.setItem('forja.perfil',JSON.stringify({sis:'sw5e'}))");g.goto(U+extra);return g
    del PED[:];g=sw5e();g.wait_for_timeout(1500);ok('SW5e: a primeira tela não espera o expandido',g.locator('#v-inicio').is_visible() and not any('expandido-sw5e' in x for x in PED),[x for x in PED if 'sw5e' in x])
    g.wait_for_timeout(4000);ok('SW5e: o expandido chega depois, sozinho',g.evaluate("!!PHB_2014.RACAS.miraluka&&Object.values(REGRAS_DND.SUB.sw_guardiao).some(a=>a.pk==='sw5e_ec')&&!!window.SW5E.comExpandido") and not g.errs,g.errs)
    ok('SW5e: chegar depois não repete poderes nem opções',g.evaluate("(L=>new Set(L).size===L.length)(MAGIAS_DND.lista.filter(m=>/^sw5e/.test(m.pk)).map(m=>m.id))&&(L=>new Set(L).size===L.length)(ESC.G.filter(x=>x.sw).map(x=>x.id))"));g.context.close()
    del PED[:];g=sw5e('#nova');g.wait_for_timeout(1200);g.click('[data-a=wpack][data-v=sw5e_ec]');g.wait_for_timeout(1200)
    ok('SW5e: ligar o pacote na criação baixa o expandido na hora',g.locator('#w-sp option').count()==141 and not g.errs,(g.locator('#w-sp option').count(),g.errs))
    g.evaluate("()=>{rascunho.especie='miraluka';rascunho.nome='Ona';const f=arrumaFicha({...fichaDoRascunho(rascunho),id:'ec1',nome:'Ona',especie:'miraluka',bg:'soldier',attr:{for:10,des:10,con:10,int:10,sab:10,car:10},skills:{},saves:{},pv:{max:'',atual:8,temp:0},armas:[],defesa:[],inventario:[],moedas:{}});fichas.ec1=f;salvaFicha(f)}");g.wait_for_timeout(800)
    del PED[:];g.goto(U+'#inicio');g.reload();g.wait_for_timeout(1500);ok('SW5e: quem já tem ficha do expandido recebe o arquivo antes da tela',any('expandido-sw5e' in x for x in PED) and g.evaluate("fichas.ec1&&especieDe(fichas.ec1).n")=='Miraluka' and not g.errs,(g.errs,[x for x in PED if 'sw5e' in x]));g.context.close()
    g=abre('#novidades');ok('novidades abre direto pelo endereço',g.locator('#v-novidades details').count()>5);g.context.close()
    # sincronização: só baixa o que mudou
    i=src.rindex('\nabreRota();\n}');h=src[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+src[i+len('\nabreRota();\n}'):];cx=b.new_context();g=cx.new_page();g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url=='http://forja.test/' else r.abort());g.goto('http://forja.test/');g.wait_for_timeout(500)
    x=g.evaluate("""async()=>{const R=[{id:'a',updated_at:1,data:{v:1}},{id:'b',updated_at:1,data:{v:1}}],Q=[],out=[];const sb={from:()=>({select(c){const q={f:null,eq(){return q},in(k,v){q.f=v;return q},then(ok){Q.push(c+(q.f?'|'+q.f:''));ok({data:R.filter(x=>!q.f||q.f.includes(x.id)).map(x=>({...x,data:c.includes('data')?x.data:undefined}))})}};return q}})};
      window.__sb=sb;const db=window.__ev('bancoDaConta')(sb,'u');window.__ev('usuarioLogado={id:"u"}');db.collection('data/users/u').onSnapshot(s=>out.push(s.docs.map(d=>d.id+d.data().v).join()));const W=()=>new Promise(r=>setTimeout(r,60));await W();window.dispatchEvent(new Event('focus'));await W();R[1]={id:'b',updated_at:2,data:{v:2}};window.dispatchEvent(new Event('focus'));await W();R.shift();window.dispatchEvent(new Event('focus'));await W();const antes=Q.length;Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});window.dispatchEvent(new Event('focus'));await W();const escondida=Q.length-antes;delete document.hidden;window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'));await W();return[Q.filter(q=>q.includes('updated_at')),out,escondida,Q.length-antes]}""")
    ok('fichas: baixa tudo uma vez e depois só o que mudou',x[0][:4]==['id,data,updated_at','id,updated_at','id,updated_at','id,data,updated_at|b'],x);ok('fichas: lista sempre completa, com mudança e remoção',x[1][:4]==['a1,b1','a1,b1','a1,b2','b2'],x);ok('fichas: aba escondida não consulta; ao voltar, uma consulta por lista',x[2]==0 and x[3]==1,x);b.close()
print(F);sys.exit(1 if F[1] else 0)
