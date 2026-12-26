"""Criação da Oficina que funciona sozinha no combate: monstros, chefes, covil e magias por campos (mod/oficina/081, 082, 095). Regra do CLAUDE.md:
todo tipo de criação novo entra aqui. Uso: python testes/criacao_automatica.py"""
import os,sys,json,time,re
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))


    for g in (G,P): g.evaluate("()=>Promise.all([modulo('oficina'),modulo('mesa')])")
    W()
    # ---- cada campo é entendido pelo combate, em todas as combinações
    r=J(G,"""(()=>{const m={...monstroVazio(),nd:'5',at:{for:16,des:12,con:14,int:10,sab:10,car:10}},erros=[];let n=0;const B={n:'Teste',k:'sv',a:'for',sv:'con',cd:'14',dano:'2d6+mod',td:'fogo',met:'metade'};
      const le=a=>leAcaoDoMonstro(acaoPronta(m,a));
      for(const c of Object.keys(CONDICOES_ESCRITAS))for(const dur of Object.keys(PRAZOS_DO_EFEITO))for(const rep of ['','1'])for(const k of ['sv','atk']){n++;
        const a={...B,k,cond:c,dur,rep,alT:'cac',alN:'1,5'},x=le(a),e=x.salva&&x.salva.efeitos;
        if(!e||!e.length||x.confere.length){erros.push([c,dur,rep,k]);continue}
        if(c==='exausto'?e[0].exa!==1:!e[0].cond.includes(c))erros.push(['cond',c,e]);
        if(!['caido','exausto'].includes(c)){if(!!e[0].rep!==!!rep)erros.push(['rep',c,dur,rep,e]);const q=e[0].dur,esp={'':null,fimAlvo:'alvo1fim',iniMonstro:'src1ini','1min':'alvo10ini','1h':'alvo600ini'}[dur];if((q?q.anc+q.n+q.q:null)!==esp)erros.push(['dur',c,dur,q])}}
      for(const k of Object.keys(OUTROS_EFEITOS)){n++;const e=le({...B,mais:k,dur:'fimAlvo'}).salva.efeitos[0]||{};const chave={semReacao:'sr',semCura:'scura',desvAtaque:'aa',lento:'vp',metade:'vel',parado:'vel0'}[k];if(!e[chave]||!e.dur)erros.push(['mais',k,e])}
      for(const emp of ['3','-4,5']){n++;const e=le({...B,emp}).salva.efeitos.find(x=>x.emp);if(!e||e.mt!==numeroDoCampo(emp))erros.push(['emp',emp,e])}
      const todas=le({...B,cond:'agarrado,contido,caido',mais:'semReacao,lento',fuga:'15',emp:'3',dur:'1min',rep:'1'}).salva.efeitos;if(todas.length!==3||todas[0].esc!==15||todas[0].vp!==-3||!todas[0].rep||todas[0].cond.length!==2)erros.push(['tudo junto',todas]);
      for(const f of ['cone','linha','esfera','cilindro','cubo','emanacao','quadrado']){n++;const a=acaoPronta(m,{...B,arF:f,arM:'4,5',arW:'1,5',ate:'18'}),x=areaDaAcao(a),t=areaDe(a.t,'');if(!x||x.m!==4.5||!t||t.m!==4.5||t.f!==x.f||!!t.em!==!!x.em)erros.push(['area',f,x,t,a.t])}
      for(const auQ of ['fimDoMonstro','ini','fim'])for(const sv of ['','con'])for(const quem of ['','inimigos']){n++;const t=acaoPronta(m,{n:'Aura',k:'aura',auQ,sv,cd:sv?'13':'',quem,arM:'4,5',dano:'2d6',td:'veneno',cond:sv?'envenenado':'',dur:'fimAlvo'}),x=leAura(t);
        if(!x||x.quando!==auQ||x.r!==4.5||(x.quem==='inimigos')!==!!quem||!x.dano||x.dano.expr!=='2d6'||(sv&&(x.salva.cd!==13||!x.salva.efeitos.length)))erros.push(['aura',auQ,sv,quem,x,t.t])}
      const mg=magiasDaAcao(m,acaoPronta(m,{n:'X',k:'mg',mag:'Bola de Fogo',magLv:'5',cd:'16'}));if(!mg||mg.cd!==16||mg.L[0].lv!==5)erros.push(['magia',mg]);
      return {n,erros:erros.slice(0,6)}})()""")
    ok('os %d jeitos de preencher são entendidos pelo combate'%r['n'],r['n']>290 and not r['erros'],r['erros'])
    r=J(G,"""(()=>{const m={...monstroVazio(),nd:'5',mags:[{n:'Bola de Fogo',u:'1',lv:'5'},{n:'Luz',u:'',lv:''},{n:'Medo',u:'2',lv:''}],magA:'car',at:{...monstroVazio().at,car:18}},p=monstroPronto(m),g=monstroMagias(p);return [g.cd,g.ak,g.L.map(x=>[x.n,x.max,x.lv]),monstroPronto(p).ac.filter(a=>a.conj).length]})()""")
    ok('a lista de magias vira botões, com usos, círculo e CD',r==[15,7,[['Luz',0,0],['Medo',2,3],['Bola de Fogo',1,5]],1],r)
    ok('o que falta é apontado',J(G,"""[{k:'sv',sv:'des',cd:'',dano:'2d6',td:'fogo'},{k:'sv',sv:'des',cd:'13',dano:'2d6',td:''},{k:'atk',dano:'1d6',td:'fogo',alT:'cac',alN:''},{k:'sv',sv:'des',cd:'13',dano:'x',td:'fogo'},{k:'sv',sv:'des',cd:'13',dano:'1d6',td:'frio',arF:'cone'},{k:'mg',mag:'Bola de Neve'},{k:'aura',arM:'3',cond:'cego'}].map(a=>faltaNaAcao(monstroVazio(),a).length>0)""")==[True]*7)

    # ---- chefes: todos os temas prontos para o combate
    r=J(G,"""(()=>{const ruins=[];for(const tema in TEMAS_DE_CHEFE){const c=montaChefe({base:{...monstroVazio(),...clone(monstroDoSrd(Object.values(monstrosDoLivro()).find(m=>m.nome==='Troll').id))},nome:'C',tema,vida:2,fases:2,lendarias:3,resistencias:2,covil:1});
      const f=faltaNoMonstro(c);if(f.length)ruins.push([tema,f]);
      for(const g of ['ac','le','cov'])for(const a of c[g]){if(!a.k||['Reposicionar','Reforços'].includes(a.n))continue;const x=leituraDoCombate(c,a,g);if(!x.faz.length||x.falta.length)ruins.push([tema,a.n,x])}
      if(leAcoesDeCovil(c.covil).length!==3)ruins.push([tema,'covil',c.covil])}return ruins})()""")
    ok('os 8 temas de chefe não deixam nada só no texto',r==[],r[:3])

    # ---- o bestiário inteiro abre no editor e salva sem perder nada
    r=J(G,"""(()=>{const mudou=[],barrou=[],perdeu=[];let convertidas=0;for(const m of monstrosDoLivro()){const c={...monstroVazio(),...clone(m),tipo:'mon'};criacaoAberta=c;preparaMonstroParaEditar(c);const p=monstroPronto(c);const f=faltaNoMonstro(c);if(f.length)barrou.push([m.nome,f]);
      for(const g of ['tr','ac','bo','re','le'])m[g].forEach((a,i)=>{const b=p[g][i];if(b.t.trim()!==(a.t||'').trim()||b.n!==a.n||String(ataqueDoMonstro(p,b))!==String(ataqueDoMonstro(m,a)))mudou.push([m.nome,a.n,a.t.slice(0,80),b.t.slice(0,80)]);
        const y=leAcaoDoMonstro(a),q=(y.salva&&y.salva.efeitos.length?y.salva.efeitos:y.acerto).flatMap(e=>e.cond);
        if(!c[g][i].k&&q.length&&!y.confere.length&&g!=='tr'){convertidas++;const z=acaoPronta(c,textoViraCampos(a,g)),w=leAcaoDoMonstro(z),q2=(w.salva&&w.salva.efeitos.length?w.salva.efeitos:w.acerto).flatMap(e=>e.cond);if([...new Set(q)].sort()+''!==[...new Set(q2)].sort()+'')perdeu.push([m.nome,a.n,q,q2,z.t.slice(0,150)])}})}criacaoAberta=null;return {mudou:mudou.slice(0,4),nm:mudou.length,barrou:barrou.slice(0,4),nb:barrou.length,perdeu:perdeu.slice(0,5),np:perdeu.length,convertidas}})()""")
    ok('abrir e salvar um monstro de livro não muda o que ele faz',r['nm']==0,[r['nm'],r['mudou']]);ok('e nenhum é barrado ao salvar',r['nb']==0,[r['nb'],r['barrou']])
    ok('trocar o texto por campos guarda as condições (%d ações)'%r['convertidas'],r['convertidas']>100 and r['np']==0,[r['np'],r['perdeu']])

    # ---- criar um monstro pela tela
    E(G,"tipoNaOficina='mon';location.hash='oficina'");W(700);A_(G,'hbnovo');W(600)
    m=G.locator('#modalroot');sel=lambda c:m.locator('[data-hbl="%s"]'%c)
    def poe_(c,v): sel(c).fill(v);sel(c).press('Tab');W(120)
    m.locator('#hb-nome').fill('Vespa de Brasa');m.locator('#hb-nd').select_option('5');W(200)
    poe_('ac.0.n','Ferrão');poe_('ac.0.dano','1d8+mod');ok('avisa que falta o tipo de dano','Falta o tipo do dano' in m.locator('#leitura-ac-0').inner_text(),m.locator('#leitura-ac-0').inner_text())
    m.locator('[data-a=hbsave]').click();W(200);ok('e não deixa salvar pela metade','Ferrão: falta o tipo do dano' in m.locator('#hberr').inner_text(),m.locator('#hberr').inner_text())
    sel('ac.0.td').select_option('perfurante');W(150);poe_('ac.0.dano2','2d6');sel('ac.0.td2').select_option('veneno');W(200)
    ok('a leitura mostra o ataque completo','1d8+0 perfurante + 2d6 veneno' in m.locator('#leitura-ac-0').inner_text(),m.locator('#leitura-ac-0').inner_text())
    m.locator('[data-a=hbadd][data-k=ac]').click();W(250);poe_('ac.1.n','Sopro de Brasas');sel('ac.1.k').select_option('sv');W(300)
    ok('a CD já vem preenchida',sel('ac.1.cd').input_value()=='11',sel('ac.1.cd').input_value())
    sel('ac.1.uso').select_option('r5');W(250);ok('os usos entram no nome',sel('ac.1.n').input_value()=='Sopro de Brasas (Recarga 5–6)',sel('ac.1.n').input_value())
    sel('ac.1.arF').select_option('cone');W(200);poe_('ac.1.arM','4,5');poe_('ac.1.dano','4d6');sel('ac.1.td').select_option('fogo');W(200);poe_('ac.1.cd','25')
    m.locator('#modalroot details summary, details summary',has_text='também sofre').nth(1).click();W(150);m.locator('[data-a=acaochip][data-p="ac.1.cond"][data-v=cego]').click();W(300)
    t=m.locator('#leitura-ac-1').inner_text();ok('e o sopro inteiro',all(x in t for x in ['Destreza CD 25','cone de 4,5 m','4d6 fogo, metade se passar','Cego até o fim','recarrega com 5+']),t)
    m.locator('#leitura-ac-1').scroll_into_view_if_needed();W(150);G.screenshot(path=os.path.join(SAIDA,'criacao_automatica.png'))
    m.locator('[data-a=hbadd][data-k=tr]').click();W(250);poe_('tr.0.n','Calor');sel('tr.0.k').select_option('aura');W(250);poe_('tr.0.dano','1d6');sel('tr.0.td').select_option('fogo');W(200)
    ok('aura entendida','aura de 3 m' in m.locator('#leitura-tr-0').inner_text(),m.locator('#leitura-tr-0').inner_text())
    m.locator('[data-a=hbadd][data-k=mags]').click();W(250);poe_('mags.0.n','Bola de Fogo');sel('mags.0.u').select_option('1');W(200)
    m.locator('[data-a=hbadd][data-k=cov]').click();W(250);poe_('cov.0.n','Fumaça');sel('cov.0.k').select_option('zona');W(250);sel('cov.0.zona').select_option('escuro');W(200)
    m.locator('[data-a=hbadd][data-k=cov]').click();W(250);poe_('cov.1.n','Gêiser');poe_('cov.1.dano','3d6');sel('cov.1.td').select_option('fogo');W(150)
    larg=G.evaluate("()=>{const b=document.querySelector('#modalroot .modal>div');return b.scrollWidth<=b.clientWidth+1}")
    G.set_viewport_size({'width':390,'height':840});W(400);ok('cabe no celular',larg and G.evaluate("()=>{const b=document.querySelector('#modalroot .modal>div');return b.scrollWidth<=b.clientWidth+1}"));sel('ac.1.k').scroll_into_view_if_needed();W(150);G.screenshot(path=os.path.join(SAIDA,'criacao_automatica_celular.png'));G.set_viewport_size({'width':1400,'height':900});W(300)
    m.locator('[data-a=hbsave]').click();W(900);ok('salva quando está completo',not m.inner_text().strip(),m.inner_text()[-200:])
    c=J(G,"Object.values(CRIACOES).find(x=>x.nome==='Vespa de Brasa')");ok('guarda o texto que o combate lê','cada criatura num Cone de 4,5 m. Falha: 14 (4d6) de dano de Fogo.' in c['ac'][1]['t'] and c['covil'].startswith('Fumaça: '),[c['ac'][1]['t'],c['covil']])
    A_(G,'hbedit',id=c['id']);W(600);ok('reabre com os mesmos campos',sel('ac.1.arM').input_value()=='4,5' and m.locator('[data-p="ac.1.cond"][data-v=cego]').get_attribute('aria-pressed')=='true' and sel('mags.0.n').input_value()=='Bola de Fogo' and m.locator('[data-hbl="cov.1.n"]').input_value()=='Gêiser');E(G,'fechaJanela();criacaoAberta=null')

    # ---- e na mesa
    E(G,"location.hash='sessao';abaDaSessao='mapa';desenhaMesa()");W(1200)
    antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptokmon({dataset:{id:'%s'}})"%c['id']);W(1000);v=next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
    E(G,"gravaObjeto({id:'ie-%s',tipo:'ie',dono:'gm',dados:{n:'Vespa',v:3,d:0,tok:'%s'}})"%(v,v));W(400)
    vez=lambda t:(E(G,"(()=>{const i=objetoDaIniciativa();const e=[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='ie'&&o.dados.tok==='%s');i.dados.vez=e.id;gravaObjeto(i)})()"%t),W(400))
    vez(v);E(G,"(()=>{const t=MAPA.toks.get('%s');t.x=385;t.y=385;gravaMovimento(t);monstrosMostrados['tk_%s']={...monstroVazio(),...infoDoToken(t).mon,id:'tk_%s'}})()"%(v,v,v));W(400)
    botoes=E(G,"fichaDoMonstroHTML(monstrosMostrados['tk_%s'])"%v);ok('a ficha na mesa tem ataque, salvaguarda e magia',all(x in botoes for x in ['data-a="monatk"','data-a="monsv"','data-a="moncast"']))
    P_=J(G,"monstroPartes(monstrosMostrados['tk_%s'],monstrosMostrados['tk_%s'].ac[0])"%(v,v));ok('o ataque rola os dois danos',[x[1] for x in P_]==['perfurante','veneno'],P_)
    E(G,"marcaAlvos([]);act.monsv({dataset:{id:'tk_%s',g:'ac',i:'1'}})"%v);W(600)
    a=J(G,"MAPA.aoe&&[MAPA.aoe.f,MAPA.aoe.m,MAPA.aoe.cd,MAPA.aoe.dano,MAPA.aoe.cond]");ok('o sopro abre o cone no mapa',a and a[0]=='cone' and a[1]==4.5 and a[2]==25 and a[3]['metade'] and a[4]==['cego'],a)
    E(G,"posicionaArea({x:385,y:315})");W(200);G.locator('[data-a=aoeok]').first.click();W(1200)
    d=J(G,"(salvaguardasPedidas().slice(-1)[0]||{}).dados");ok('e pede a salvaguarda a quem está nele',d and 'tO' in d['alvos'] and d['at']=='des',d);E(G,"fechaJanela()")
    # covil
    E(G,"act.chefecovil({dataset:{v:'%s'}})"%v);W(900);E(G,"(()=>{const i=objetoDaIniciativa();i.dados.vez=idDoCovil();gravaObjeto(i)})()");W(400);A_(G,'covusa',v='0');W(500)
    ok('a fumaça abre a mira',J(G,"MAPA.aoe&&[MAPA.aoe.f,MAPA.aoe.m]")==['circ',6],J(G,"MAPA.aoe&&MAPA.aoe.f"));E(G,"posicionaArea({x:735,y:315})");W(200);G.locator('[data-a=aoeok]').first.click();W(900)
    ok('e vira escuridão no mapa',J(G,"zonas().map(o=>o.dados.z.n)")==['Escuridão · Fumaça'] and E(G,"motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tG'))")=='escuridão mágica',J(G,"zonas().map(o=>o.dados.z)"))
    E(G,"(()=>{const i=objetoDaIniciativa();i.dados.r=(+i.dados.r||1)+1;gravaObjeto(i);marcaAlvos(['tO'])})()");W(300);n=E(G,'salvaguardasPedidas().length');A_(G,'covusa',v='1');W(900)
    d=J(G,"(salvaguardasPedidas().slice(-1)[0]||{}).dados");ok('a ação seguinte tira a fumaça e pede a salvaguarda com o dano',J(G,"zonas().length")==0 and E(G,'salvaguardasPedidas().length')==n+1 and d['cd']==15 and d['dano']['expr']=='3d6',d);E(G,"fechaJanela()")
    ok('o veneno do Assassino do bestiário também rola',J(G,"(m=>monstroPartes(m,m.ac.find(a=>a.n==='Espada Curta')))(monstrosDoLivro().find(m=>m.nome==='Assassino'))")==[['1d6+4','perfurante'],['5d6','veneno']],J(G,"(m=>monstroPartes(m,m.ac.find(a=>a.n==='Espada Curta')))(monstrosDoLivro().find(m=>m.nome==='Assassino'))"))

    # ---- magia da Oficina
    E(P,"tipoNaOficina='mag';location.hash='oficina'");W(700);A_(P,'ofexemplo',v='mag');W(700);m=P.locator('#modalroot')
    ok('o exemplo de magia já mira um cone','mira no mapa: cone de 4,5 m' in m.locator('#leitura-mag').inner_text(),m.locator('#leitura-mag').inner_text());P.screenshot(path=os.path.join(SAIDA,'magia_automatica.png'))
    m.locator('#hb-tipo2').select_option('');W(250);m.locator('[data-a=hbsave]').click();W(200);ok('sem tipo de dano não salva','o tipo de dano' in m.locator('#hberr').inner_text());m.locator('#hb-tipo2').select_option('fogo');W(200)
    m.locator('[data-a=hbsave]').click();W(900);d=J(P,"(d=>[d.ar,d.a,areaDaMagia(fichas.fA||{},d,{nome:d.n})])(MAGIAS_DND.porNome['sopro da forja'])");ok('a magia salva leva a área para o mapa',d[0]=={'f':'cone','m':4.5} and d[1]=='Pessoal (cone de 4,5 m)' and d[2]['f']=='cone',d)
    d=J(P,"areaDaMagia({}, {n:'Velha',pk:'hb',a:'Pessoal (cone de 9 m)',res:'Queima.'},{nome:'Velha'})");ok('magia antiga com a área só no alcance também mira',d and d['f']=='cone' and d['m']==9,d)
    # ---- item: dano contra um tipo de criatura (40-ficha/226), do criador até o golpe na mesa
    P.set_viewport_size({'width':1400,'height':900});E(P,"tipoNaOficina='item';efeitoDeItemAbre(Object.assign(criacaoNova('item'),{tp:'arma',nome:'Quebra-tumbas'}),false)");W(500);m=P.locator('#modalroot')
    m.locator('[data-a=iecadd]').click();W(200);m.locator('[data-a=iesalva]').click();W(200);ok('dano contra criatura pela metade não salva','2d8' in m.locator('#hberr').inner_text(),m.locator('#hberr').inner_text())
    m.locator('#iec-d0').fill('2d8');m.locator('#iec-t0').select_option('radiante');m.locator('[data-a=iesalva]').click();W(200);ok('sem a criatura também não','qual criatura' in m.locator('#hberr').inner_text());m.locator('#iec-q0').select_option('Morto-vivo');W(200)
    ok('o editor diz o que o combate entendeu','No combate: +2d8 radiante contra Morto-vivo' in m.locator('#iecLe').inner_text() and 'Contra Morto-vivo' in m.locator('#iePrev').inner_text(),m.locator('#iecLe').inner_text());P.screenshot(path=os.path.join(SAIDA,'dano_contra.png'))
    P.set_viewport_size({'width':390,'height':844});W(200);m.locator('.iecon').scroll_into_view_if_needed();P.screenshot(path=os.path.join(SAIDA,'dano_contra_cel.png'));ok('cabe no celular',P.evaluate("()=>{const e=document.querySelector('.iecon');return e.scrollWidth<=e.clientWidth+1}"));P.set_viewport_size({'width':1400,'height':900})
    m.locator('[data-a=iesalva]').click();W(900);idc=J(P,"Object.values(CRIACOES).find(c=>c.nome==='Quebra-tumbas').id")
    FA="(f=>{const x=extrasDoAtaque(f,calcula(f),f.armas[f.armas.length-1],{a:'for'});return [x.e,x.et,x.labs]})(fichas.fA)"
    J(P,"(()=>{const f=fichas.fA;LOJA.lista=null;const p=itensDaLoja().find(x=>x.k==='hb_%s');levarDaLoja(f,{id:p.id,q:1});salvaFicha(f);return 1})()"%idc);W(600)
    ok('comprada na loja, vira ataque com o dano contra criatura',J(P,"fichas.fA.armas.slice(-1)[0].nome")=='Quebra-tumbas' and J(P,"fichas.fA.armas.slice(-1)[0].contra")==[{'d':'2d8','t':'radiante','q':'Morto-vivo'}],J(P,"fichas.fA.armas.slice(-1)[0]"))
    E(P,"location.hash='sessao'");W(1200);E(P,"abaDaSessao='mapa';desenhaMesa()");W(700)
    def tipo(t): E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{mon:{...MAPA.toks.get('tO').dados.mon,tipoM:%s}})"%json.dumps(t));W(600);E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO')")
    for t,vale in(('Morto-vivo',1),('Morto-vivo (Mago)',1),('Enxame de Mortos-vivos Miúdos',1),('Humanoide',0),('Constructo',0)):
        tipo(t);r=J(P,FA);ok('alvo %s: %s'%(t,'soma 2d8 radiante' if vale else 'nada a mais'),('2d8' in r[0] and 'radiante' in r[1])==bool(vale),r)
    # ---- Lâmina Solar e as outras armas do catálogo
    J(P,"(()=>{const f=fichas.fA;const p=itensDaLoja().find(x=>x.en==='Sun Blade');levarDaLoja(f,{id:p.id,q:1});const a=f.armas.slice(-1)[0];a.sint=true;salvaFicha(f);return 1})()");W(500);w=J(P,"fichas.fA.armas.slice(-1)[0]")
    ok('Lâmina Solar: espada longa radiante com acuidade, +2',[w['nome'],w['base'],w['tipo'],w['flag'],w['bonus'],w['bdano'],w['sintReq']]==['Lâmina Solar','Espada longa','radiante','f',2,2,True],w)
    tipo('Morto-vivo');r=J(P,FA);ok('Lâmina Solar: +1d8 radiante contra morto-vivo','1d8' in r[0] and 'radiante' in r[1],r);tipo('Besta');r=J(P,FA);ok('e nada contra besta',r[0]==[],r)
    r=J(P,"(()=>{const w=fichas.fA.armas.slice(-1)[0],t={armas:new Set(['Espada curta'])};return [profArma({},{tr:t},w),profArma({},{tr:{armas:new Set()}},w),profArma({},{tr:t},{...w,profComo:undefined})]})()");ok('Lâmina Solar serve a quem usa espada curta',r==[True,False,False],r)
    J(P,"(()=>{const f=fichas.fA;ganhaArmaMagica(f,'m_esp_sagrada',TALENTOS_E_ITENS.I.m_esp_sagrada,17);f.armas.slice(-1)[0].sint=true;salvaFicha(f);return 1})()");W(400)
    for t,vale in(('Corruptor (Demônio)',1),('Morto-vivo',1),('Fada',0)):
        tipo(t);r=J(P,FA);ok('Vingadora Sagrada contra %s'%t,(r[0].count('2d10')==1)==bool(vale),r)
    E(P,"fichas.fA.armas.slice(-1)[0].sint=false");tipo('Morto-vivo');r=J(P,FA);ok('sem sintonizar não soma',r[0]==[],r)
    r=J(P,"(()=>{const s=SESSAO;SESSAO=null;try{const a={nome:'X',tipo:'cortante',contra:[{d:'2d8',t:'radiante',q:'Morto-vivo'}]},f=fichas.fA,x=()=>extrasDoAtaque(f,calcula(f),a,{a:'for'}).e;const h=danoContraNaFichaHTML(a,0),antes=x();a.alvoTipo='Morto-vivo';return [h.includes('contraarma')&&h.includes('vs. Morto-vivo +2d8 radiante'),antes,x()]}finally{SESSAO=s}})()");ok('fora da mesa há um botão na ficha',r==[True,[],['2d8']],r)
    # ---- pela tela: a loja acha em inglês e o Inventário entrega a arma com o poder
    Q=novo('ana');Q.goto('http://forja.test/?u=ana#ficha/fA');W(1500);E(Q,"abreFicha('fA')") if E(Q,"typeof abreFicha==='function'&&!fichaAberta()") else None;W(600)
    E(Q,"desenhaLoja()");W(500);Q.fill('#lj-q','sun blade');W(400);tx=Q.locator('#lj-grade').inner_text();ok('a loja acha por Sun Blade','Lâmina Solar' in tx and 'Sun Blade' in tx,tx[:300]);Q.screenshot(path=os.path.join(SAIDA,'sunblade.png'))
    n=J(Q,"fichaAberta().armas.length");Q.locator('#lj-grade [data-a=ljadd]').first.click();W(300);ok('não pergunta a arma base',Q.locator('[data-ljbase]').count()==0);E(Q,"fechaJanela()")
    E(Q,"(()=>{const d=document.createElement('div');d.id='tmpAdd';d.innerHTML='<select id=\"it-k\"><option value=\"m_esp_sagrada\" selected></select>';document.body.append(d);const o=document.querySelectorAll('#it-k');if(o.length>1){[...o].forEach(x=>{if(!d.contains(x))x.remove()})}act.itadd()})()");W(700)
    Q.select_option('#mw-b','17');Q.click('[data-a=mwok]');W(900);w=J(Q,"fichaAberta().armas.slice(-1)[0]");ok('pelo Inventário a Vingadora guarda o poder',J(Q,"fichaAberta().armas.length")==n+1 and w.get('mk')=='m_esp_sagrada' and len(J(Q,"danosContraDaArma(fichaAberta().armas.slice(-1)[0])"))==2,w)
    # ---- a regra: tipo de dano é sempre uma escolha, em qualquer criação
    r=J(P,"""(()=>{const livres=[];for(const t in TIPOS){criacaoAberta=criacaoNova(t);if(t==='mon')Object.assign(criacaoAberta,{ac:['atk','sv'].map(k=>({n:'x',k,atk:k==='atk'?'auto':'',a:'for'})),cov:[{n:'x',k:'sv'}],fases:[{n:'f'}]});if(t==='esp')criacaoAberta.nat=[{n:'x',dado:'1d4',tipo:'cortante',attr:'auto'}];desenhaEditorDeCriacao();document.querySelectorAll('#modalroot input,#modalroot textarea').forEach(i=>{const c=i.dataset.hbl||i.dataset.hb||i.id;if(/(^|\\.|-)(td2?|tipo2?|contT)$/.test(c))livres.push(t+':'+c)})}criacaoAberta=null;fechaJanela();return livres})()""")
    ok('nenhum editor deixa o tipo de dano em texto livre',r==[],r)
    ok('sem erro de página',not errs,errs[:3]);b.close()
print('%d ok, %d falhas'%(F[0],F[1]));sys.exit(1 if F[1] else 0)
