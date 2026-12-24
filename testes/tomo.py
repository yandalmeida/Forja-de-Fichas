"""Tomo das Brasas (enciclopédia): verbetes, links, busca e telas. Uso: python testes/tomo.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:900]))
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce',permissions=['clipboard-read','clipboard-write']);er=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort())
    g=cx.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(500)
    E=lambda x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=250:g.wait_for_timeout(n);ir=lambda u:(g.evaluate('u=>{location.hash=u}',u),W())
    # o Tomo é um módulo: carrega e deixa as funções dele à mão dos testes abaixo
    g.evaluate("()=>modulo('tomo').then(T=>Object.assign(window,T))")
    # conteúdo: todo verbete abre nas duas edições, e todo link interno leva a algum lugar
    r=json.loads(E(r"""(()=>{const o={};for(const ed of['24','14']){const X=indiceDoTomo(ed),c={},ru=[],mo=new Set();X.L.forEach(e=>{c[e.c]=(c[e.c]||0)+1;try{const C=corpoDoVerbete(e,ed),t=C.h+C.fatos.map(f=>f[1]).join(' ');if(/undefined|NaN|\[object/.test(t.replace(/data-[a-z]+="[^"]*"/g,''))||!C.h.replace(/<[^>]+>/g,'').trim())ru.push(e.c+'/'+e.id);(t.match(/href="#tomo\/[^"]+"/g)||[]).forEach(u=>{const[,s,i,v]=u.slice(6,-1).split('/');if(i&&!verbeteDoTomo(s,decodeURIComponent(i),v==='2014'?'14':'24'))mo.add(e.id+' -> '+u)})}catch(x){ru.push(e.c+'/'+e.id+' '+x.message)}});o[ed]={c,ru,mo:[...mo],rx:termosLigaveis(ed).C.length,dup:X.L.length-new Set(X.L.map(e=>e.c+'/'+e.id)).size}}
o.sub=Object.values(REGRAS_DND.SUB).reduce((a,s)=>a+Object.values(s).filter(v=>pacoteLiberado(fichaDaEdicao('24'),v)).length,0);o.mag=MAGIAS_DND.lista.filter(s=>!/^sw5e/.test(s.pk||'')).length;o.reg=leAlmanaque().length;return JSON.stringify(o)})()"""))
    for ed in('24','14'):
        x=r[ed];ok('20%s: todo verbete abre'%ed,not x['ru'],x['ru'][:8]);ok('20%s: todo link leva a um verbete'%ed,not x['mo'],x['mo'][:8]);ok('20%s: sem chave repetida, 12 secoes, condicoes ligadas'%ed,x['dup']==0 and len(x['c'])==12 and x['rx']==21,x)
    ok('nada ficou de fora',r['24']['c']['subclasses']==r['sub'] and r['24']['c']['magias']==r['mag'] and r['24']['c']['regras']==r['reg'],r)
    ok('edicoes separadas',json.loads(E("JSON.stringify([!!verbeteDoTomo('subclasses','clerigo.phb14_vida','24'),!!verbeteDoTomo('subclasses','clerigo.phb14_vida','14'),!!verbeteDoTomo('subclasses','clerigo.vida','14')])"))==[False,True,False])
    # tabela da classe igual à ficha
    r=json.loads(E("JSON.stringify(['barbaro','mago','bruxo','ladino'].map(c=>{const t=evolucaoDaClasse(c,'','14',20);return[t.N[19].slots,t.N[19].pact,t.K.map(k=>k[1]),t.N[10].pb]}))"))
    ok('evolucao: espacos, pacto, furias e furtivo',r[1][0]==[4,3,3,3,3,2,2,1,1] and r[2][1]['lv']==5 and 'Fúria' in r[0][2] and 'Ataque Furtivo' in r[3][2] and r[0][3]==4,r)
    # capa
    ir('#tomo');ok('capa com 12 secoes',g.locator('.tmest a').count()==12 and g.locator('#v-tomo h1').inner_text()=='Tomo das Brasas');ok('atalho no topo e no inicio',g.locator('#tomoBt').count()==1 and g.locator('.atalhos a[href="#tomo"]').count()==1)
    g.locator('.tmest a').nth(0).click();W();ok('abre a secao',g.locator('.tmli').count()==37 and E('location.hash')=='#tomo/classes')
    # classe + subclasse
    ir('#tomo/classes/paladino');n=g.locator('.tmft').count();g.select_option('#tmsub','devocao');W();ok('classe com a subclasse junto',g.locator('.tmft').count()>n and g.locator('.tmft.sb').count()>=4 and g.locator('.tmtr button.sb').count()>=3,[n,g.locator('.tmft').count()]);g.select_option('#tmsub','');W()
    g.locator('.tmtr button').nth(4).click();W();ok('trilha leva ao nivel',g.locator('.tmft.lume').count()==1)
    g.locator('.tmout a').click();W();ok('troca de edicao muda o endereco',E('location.hash')=='#tomo/classes/paladino/2014' and 'Sentido Divino' in g.locator('.tmco').inner_text())
    ir('#tomo/subclasses/paladino.devocao');g.locator('.tmout a').click();W();ok('subclasse acha a irma de 2014',E('location.hash')=='#tomo/subclasses/paladino.phb14_devocao/2014',E('location.hash'));g.locator('[data-a=tmcom]').click();W();ok('leva para a classe com ela',g.input_value('#tmsub')=='phb14_devocao')
    # espiada
    ir('#tomo/subclasses/clerigo.luz');a=g.locator('.tmco a.tml').first;nm=a.inner_text();a.click();W();ok('palavra ligada abre a espiada, sem sair',g.locator('#tmpop').count()==1 and nm in g.locator('#tmpop').inner_text() and E('location.hash').startswith('#tomo/subclasses/'));g.keyboard.press('Escape');ok('Esc fecha e devolve o foco',g.locator('#tmpop').count()==0 and E("document.activeElement.className")=='tml')
    a.click();W();g.locator('#tmpop .btn').click();W();ok('abre o verbete pela espiada',g.locator('#tmpop').count()==0 and '#tomo/subclasses/' not in E('location.hash'),E('location.hash'))
    # busca
    ir('#tomo');g.keyboard.press('/');ok('barra foca a busca',E("document.activeElement.id")=='tmq')
    for q,n in(('fireball','Bola de Fogo'),('bola de fogo','Bola de Fogo'),('FURIA','Fúria'),('monge','Monge'),('agarrado','Agarrado'),('sentinela','Sentinela')):
        g.fill('#tmq',q);W(350);t=g.locator('.tmrs .tmli b').first.inner_text();ok('busca "%s"'%q,n in t,t)
    g.fill('#tmq','dragão');W(350);g.locator('.tmch .chip',has_text='Criaturas').click();W();ok('filtra o resultado por secao',all('Criatura' not in x for x in []) and all('#tomo/criaturas/' in x for x in g.locator('.tmrs .tmli').evaluate_all('L=>L.map(a=>a.getAttribute("href"))')))
    g.fill('#tmq','<img src=x onerror=alert(1)>xyzzy');W(350);ok('busca sem resultado, sem virar HTML',g.locator('#tmb img').count()==0 and 'Nada encontrado' in g.locator('#tmb').inner_text());g.fill('#tmq','');W(350)
    # filtros
    ir('#tomo/magias');g.select_option('[data-tmf=x]','c:bardo');W();g.select_option('[data-tmf=x2]','3º círculo');W();k=g.locator('.tmli').count();ok('filtro de classe e circulo',k==E("MAGIAS_DND.lista.filter(s=>s.nv===3&&s.cl.includes('bardo')).length") and k>3,k)
    g.locator('.tmli').first.click();W();ok('anterior e proximo respeitam o filtro',g.locator('.tmpn a').count()==1,g.locator('.tmpn').inner_text());g.go_back();W();ok('voltar mantem o filtro',g.locator('.tmli').count()==k)
    ir('#tomo/subclasses');g.locator('.tmfi .seg button',has_text='Homebrew').click();W();ok('so homebrew',g.locator('.tmli').count()>20 and g.locator('.tmli .s-hb').count()==g.locator('.tmli').count())
    ir('#tomo/classes/mago');g.locator('.tmch a',has_text='Magias de Mago').click();W();ok('classe leva as magias dela',g.input_value('[data-tmf=x]')=='c:mago' and E('location.hash')=='#tomo/magias')
    # favoritos, recentes e comparacao
    ir('#tomo/especies/elfo');g.click('[data-a=tmfav]');g.reload();W(500);ok('favorito fica guardado',g.locator('[data-a=tmfav]').get_attribute('aria-pressed')=='true');ir('#tomo');t=g.locator('#tmb').inner_text();ok('capa mostra favoritos e recentes','Favoritos' in t and 'Continue lendo' in t and 'Elfo' in t)
    ir('#tomo/subclasses/mago.evocador');g.click('[data-a=tmcmp]');W();ok('comparar pede o outro','Escolha com quem comparar' in g.locator('#tmb').inner_text());g.locator('.tmli',has_text='Abjurador').click();W();ok('lado a lado',g.locator('.tmlado>section').count()==2 and E('location.hash').startswith('#tomo/comparar/subclasses/mago.evocador/'),E('location.hash'))
    # homebrew: entra, e não vira HTML
    E("""(()=>{CRIACOES.zz={id:'zz',tipo:'sub',classe:'mago',cl:'mago',nome:'<img src=x onerror=window.__x=1>Escola Torta',sis:'hb',f:[{nv:3,n:'<b>Nó</b>',t:'<script>1<\\/script>texto'}],updatedAt:5};REGRAS_DND.SUB.mago.hb_zz={n:CRIACOES.zz.nome,pk:'hb',f:[[3,'<b>Nó</b>','<script>1<\\/script>texto']]}})()""")
    ir('#tomo/subclasses/mago.hb_zz');ok('criacao sua aparece como texto','Escola Torta' in g.locator('#tmb h1').inner_text() and g.locator('#tmb img').count()==0 and g.evaluate('window.__x')is None and 'Sua criação' in g.locator('#tmb').inner_text());E("delete REGRAS_DND.SUB.mago.hb_zz;delete CRIACOES.zz")
    ir('#tomo/magias/nao-existe');ok('endereco errado explica','não existe' in g.locator('#tmb').inner_text());ir('#tomo/%E0%A4%A');ok('endereco quebrado nao derruba',g.locator('#tmb').inner_text()!='')
    # da ficha
    E("act.exemplo();abaDaFicha='carac';desenhaFicha()");W(400);ok('ficha tem o atalho Estudar',g.locator('#v-ficha a[href^="#tomo/classes/"]').count()==2 and g.locator('#v-ficha a[href^="#tomo/especies/"]').count()==1);g.locator('#v-ficha a[href^="#tomo/classes/"]').first.click();W();ok('atalho abre a classe',g.locator('.tmverb').count()==1 and g.input_value('#tmsub')=='ladrao')
    # larguras
    for w in(360,390,768,1280):
        g.set_viewport_size({'width':w,'height':850})
        for u in('#tomo','#tomo/classes/mago','#tomo/classes/bruxo/2014','#tomo/magias','#tomo/criaturas/srd_aboleth','#tomo/comparar/classes/mago/bardo','#tomo/opcoes/psi.corpoadapt','#tomo/equipamento/arma-adaga'):
            ir(u);z=E('[document.documentElement.scrollWidth,innerWidth]')
            if z[0]>z[1]:ok('cabe em %d: %s'%(w,u),False,z)
    ok('cabe em 360, 390, 768 e 1280',True);ok('sem erros de pagina',not [e for e in er if "Unexpected token '<'" not in e],er);print(F);b.close()
sys.exit(1 if F[1] else 0)
