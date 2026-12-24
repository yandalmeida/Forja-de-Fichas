"""Compara as telas do site entre duas versões do código: desenha as mesmas 27 telas (início, abas da ficha de D&D e de SW5e,
Oficina, assistente, loja, Almanaque, Novidades) com o código de um commit e com o da pasta atual, e diz quais mudaram.
Serve para mudanças que não deveriam mudar nada na tela (formatação, cortar textos, renomear): o resultado esperado é
"diferentes: []". Uso: python ferramentas/compara-telas.py [commit]   (padrão: origin/main)"""
import os, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'


def montar_em(pasta):
    subprocess.run(['node', 'ferramentas/montar.js'], cwd=pasta, check=True, stdout=subprocess.DEVNULL)
    return open(os.path.join(pasta, 'index.html'), encoding='utf8').read()


tmp = tempfile.mkdtemp()
subprocess.run(['git', 'worktree', 'add', '-q', '--detach', tmp, REF], cwd=RAIZ, check=True)
try:
    HTML = {'antes': montar_em(tmp), 'depois': montar_em(RAIZ)}
finally:
    subprocess.run(['git', 'worktree', 'remove', '--force', tmp], cwd=RAIZ)
PREP="()=>{exemplo();const f=fichaAberta();f.id='fx';fichas.fx=f;const s=arrumaFicha(clone(f));s.id='sx';s.mundo='sw5e';s.sis='2014';s.packs=['sw5e'];s.especie='human';s.classes=[{c:'sw_consular',n:5,sk:''}];fichas.sx=s;}"
PASSOS=[('inicio',"location.hash='#inicio'")]
for t in ['combate','pericias','carac','magias','inv','perso','notas']:
    PASSOS.append(('ficha_'+t,f"poeModo('dnd');abreFicha('fx');const b=document.querySelector('#v-ficha [data-a=tab][data-v={t}]');b&&b.click()"))
PASSOS.append(('oficina_tok',"tipoNaOficina='tok';location.hash='#oficina'"))
for k in ['mag','sub','arma','item','mon','tal']: PASSOS.append(('oficina_'+k,f"tipoNaOficina='{k}';desenhaOficina()"))
for s in range(5): PASSOS.append((f'nova_{s}',f"rascunho=novoRascunho();rascunho.step={s};location.hash='#nova';desenhaAssistente()"))
PASSOS+= [('loja',"abreFicha('fx');act.ljabre()"),('almanaque',"fechaJanela();location.hash='#almanaque'"),('novidades',"location.hash='#novidades'")]
for t in ['combate','magias','inv','perso']:
    PASSOS.append(('sw_'+t,f"poeModo('sw5e');abreFicha('sx');const b=document.querySelector('#v-ficha [data-a=tab][data-v={t}]');b&&b.click()"))
def norm(s):
    s=re.sub(r'(id|for|data-id|aria-controls|aria-labelledby)="[^"]*"','',s)
    s=re.sub(r'\b(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{10,}\b','UID',s)
    s=re.sub(r'="[a-z0-9]{12,16}"','="UID"',s)
    s=re.sub(r'\d{6,}','#',s)
    s=re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>|\n','',s)
    s=re.sub(r' ?--i: ?\d+;','',s)
    s=re.sub(r' (entrada|sai|anim[a-z-]*)(?=[ "])','',s)
    return s
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for nome in ['antes','depois']:
        h=HTML[nome]
        g=b.new_page(viewport={'width':1300,'height':900});er=[]
        g.on('pageerror',lambda e,er=er:er.append(str(e)))
        g.route("**/*",(lambda hh:(lambda r:r.fulfill(body=hh,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort()))(h))
        g.add_init_script("localStorage.setItem('forja.semconta','1')")
        g.goto('http://forja.test/');g.wait_for_timeout(500)
        g.wait_for_function('()=>window.fichaCarregada&&window.acoesCarregada&&window.nucleoCarregada&&window.oficinaCarregada',timeout=30000)
        g.evaluate(PREP);out={}
        for k,js in PASSOS:
            g.evaluate("js=>{try{(0,eval)(js)}catch(e){console.log(e)}}",js);g.wait_for_timeout(200)
            out[k]=norm(g.evaluate("()=>document.body.innerHTML"))
        res[nome]=out;print(nome,'erros',er[:2],flush=True);g.close()
    b.close()
dif=[k for k in res['antes'] if res['antes'][k]!=res['depois'][k]]
print(len(res['antes']),'telas; diferentes:',dif)
for k in dif[:3]:
    a,d=res['antes'][k],res['depois'][k];n=next((i for i in range(min(len(a),len(d))) if a[i]!=d[i]),min(len(a),len(d)))
    print('##',k,'\nA:',a[n-100:n+100],'\nD:',d[n-100:n+100])
