"""Foto de token com qualidade: sai com 512 px (não 160), e uma imagem cheia de detalhe cai de qualidade para caber
no limite do banco (200 mil letras). Uso: python testes/token_qualidade.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??0)')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
MEDE='''async(u)=>new Promise(r=>{const im=new Image();im.onload=()=>r({w:im.naturalWidth,h:im.naturalHeight});im.src=u})'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    cx.route('**/*',lambda r:r.fulfill(body='{"v":""}',content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    g=cx.new_page(); errs=[]; g.on('pageerror',lambda e:(errs.append(str(e)),print('ERRO',e)))
    g.goto('http://forja.test/?u=gm#sessao'); g.wait_for_timeout(1200)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s)
    # 1) imagem simples de 900 px: sai com 512 px
    resultado=g.evaluate('''async()=>{const c=document.createElement('canvas');c.width=c.height=900;const cx=c.getContext('2d');
      cx.fillStyle='#4a7';cx.fillRect(0,0,900,900);cx.fillStyle='#fc2';cx.beginPath();cx.arc(450,450,300,0,7);cx.fill();
      const b=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([b],'x.png',{type:'image/png'});
      return await comprimeFotoDoToken(f)}''')
    m=g.evaluate(MEDE,resultado)
    ok('foto simples sai com 512 px de lado',m['w']==512 and m['h']==512,m)
    ok('foto simples fica dentro do limite do banco',len(resultado)<=200000,len(resultado))
    # 2) imagem de ruído: tem que caber no limite, mesmo que a qualidade caia
    ruido=g.evaluate('''async()=>{const c=document.createElement('canvas');c.width=c.height=900;const cx=c.getContext('2d');
      const d=cx.createImageData(900,900);for(let i=0;i<d.data.length;i++)d.data[i]=Math.random()*255;cx.putImageData(d,0,0);
      const b=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([b],'r.png',{type:'image/png'});
      return await comprimeFotoDoToken(f)}''')
    m2=g.evaluate(MEDE,ruido)
    ok('imagem cheia de detalhe cabe no limite do banco',len(ruido)<=200000,len(ruido))
    ok('imagem cheia de detalhe continua com um tamanho útil (>= 320 px)',m2['w']>=320,m2)
    ok('a foto é JPEG',ruido.startswith('data:image/jpeg'),ruido[:30])
    ok('sem erros na página',not errs,errs)
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
sys.exit(1 if F[1] else 0)
