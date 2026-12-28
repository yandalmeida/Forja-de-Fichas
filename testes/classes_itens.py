"""Características de classe e itens mágicos (40-ficha/214), numa mesa simulada.
Uso: python testes/classes_itens.py"""
import os,sys,json,time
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e,str(e.stack)[:260].replace(chr(10),' ')))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5}]; f['sis']='2014'; f['tl']=[]; f['itens']=[]; f['defM']=[]
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bento',315,385,dados={'hp':10,'max':40,'ca':12,'cond':[],'lado':'ali'}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))

    J = lambda x: json.loads(E(P, 'JSON.stringify(' + x + ')'))
    def ficha(classes, especie='humano', sis='2014', **extra):
        """troca a ficha da jogadora: classes, espécie, atributos fixos (+3 em tudo), recursos cheios e a economia do turno zerada"""
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,agucar:0,itens:[],pocoes:[],bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
          for(const k in f.attr)f.attr[k]=16;delete f.conto;f.pv={atual:calcula(f).pv,temp:0}});
          gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0});fechaJanela();MAPA.alvos.clear()})(%s)"""
          % ','.join(json.dumps(v) for v in (classes, especie, sis, extra)))
        E(G, "['tA','tO','tG','tB'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{efs:undefined,cond:[],temp:0,...(i==='tB'?{hp:10}:i==='tA'?{}:{hp:60})}))"); W(500)
    um = lambda c, n, sk: [{'c': c, 'n': n, 'sk': sk}]
    def usa(acao, alvos=(), q=0):
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',%d)})()" % (json.dumps(list(alvos)), acao, q)); W(700)
    svs = lambda: J("salvaguardasPedidas().map(x=>x.dados)")
    def sv(nome):
        L = [x for x in svs() if nome in str(x.get('nome') or x.get('n'))]
        return L[-1] if L else None
    efs = lambda t: E(P, f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    ef = lambda t, n: next((x for x in efs(t) if n in x.get('n', '')), None)
    hp = lambda t: E(P, f"(infoDoToken(MAPA.toks.get('{t}')).pv||[0])[0]")
    temp = lambda: E(P, "+fichaAberta().pv.temp||0")
    danos = lambda: {d['id']: d for d in J("danosExtras(fichaAberta(),calcula(fichaAberta()))")}
    botoes = lambda: E(P, "(()=>{const f=fichaAberta();return recursosHTML(f,calcula(f))+acoesDosLivrosHTML(f)})()")

    def usa_com(acao, escolha, alvos=()):
        """como usa(), já com a resposta da pergunta (ritual, maldição normal ou amplificada, bomba...)"""
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',0,'%s')})()" % (json.dumps(list(alvos)), acao, escolha)); W(700)
    conta = lambda x: J('calcula(fichaAberta()).' + x)
    liga = lambda i: (E(P, "act.dxtog({dataset:{v:'%s'}})" % i), W(500))
    res = lambda i: E(P, "+((fichaAberta().res||{})['%s'])||0" % i)
    vez = lambda: E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0})")
    ww = lambda c, n, sk, **x: ficha(um(c, n, 'ww24_' + sk), sis='2024', **x)
    s24 = lambda c, n, **x: ficha([{'c': c, 'n': n, 'sk': ''}], sis='2024', **x)
    s14 = lambda c, n, **x: ficha([{'c': c, 'n': n, 'sk': ''}], sis='2014', **x)
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    pv = lambda v=None: E(P, 'fichaAberta().pv.atual') if v is None else (E(P, 'mudaFicha(f=>{f.pv.atual=%d})' % v), W(200))[1]
    piso = lambda k: J("pisoDaPericia(fichaAberta(),'%s')" % k)
    item = lambda k, **x: {'k': 'm_' + k, 'n': E(P, "TALENTOS_E_ITENS.I['m_%s'].n" % k), 'q': 1, 'eq': True, 'sint': True, **x}
    zera = lambda: E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0})")

    # ---- classes
    s24('ladino', 7); E(P, "mudaFicha(f=>{f.skills={...f.skills,furt:1,arca:0}})"); r = [piso('furt'), piso('arca')]; s14('ladino', 7); E(P, "mudaFicha(f=>{f.skills={...f.skills,furt:1}})")
    ok('Talento Confiável: 7º em 2024 (11º em 2014), só com proficiência', r + [piso('furt')] == [{'min': 10}, {}, {}], r)
    s24('ladino', 7); E(P, "mudaFicha(f=>{f.skills={...f.skills,furt:1}});MAPA.toks.get('tA');rolagensTeste=0"); m = min(E(P, "(()=>{const x=rolaDados20('t',0,{...pisoDaPericia(fichaAberta(),'furt')});return x.a})()") for _ in range(40)); ok('o d20 nunca vale menos de 10', m >= 10, m)
    ficha(um('bardo', 3, 'tce14_eloquencia'), sis='2014'); ok('Língua de Prata: Persuasão e Enganação', [piso('pers'), piso('enga'), piso('inti')] == [{'min': 10}, {'min': 10}, {}])
    s24('barbaro', 7); zera(); E(P, "act.dxtog({dataset:{v:'furia'}})"); W(700); ok('Bote Instintivo: meio deslocamento ao entrar em fúria', E(P, "+economiaDe(MAPA.toks.get('tA')).dx") == 0.5, E(P, "economiaDe(MAPA.toks.get('tA')).dx"))
    s24('bardo', 5, slots={}); E(P, "mudaFicha(f=>{f.res={insp:2}})"); W(200); usa_com('fonteinsp', '1'); ok('Fonte de Inspiração: troca um espaço por um uso', J('fichaAberta().slots').get('1') == 1 and E(P, 'fichaAberta().res.insp') == 1, [J('fichaAberta().slots'), J('fichaAberta().res')])
    s24('druida', 5, slots={}); a = tem_botao('ressurgeforma'); E(P, "mudaFicha(f=>{f.res={forma:recursosDaFicha(f,calcula(f)).find(r=>r.id==='forma').max}})"); W(200); b2 = tem_botao('ressurgeforma'); m = E(P, 'fichaAberta().res.forma'); usa_com('ressurgeforma', '2'); ok('Ressurgimento: só sem Forma Selvagem', [a, b2, E(P, 'fichaAberta().res.forma')] == [False, True, m - 1], [a, b2, m])
    s14('monge', 6); pv(40); usa('quedalenta'); P.fill('#livronumero', '42'); P.click('#modalroot [data-a=livroacao]'); W(900); ok('Queda Lenta: 42 − 30 = 12', pv() == 28, pv())
    s24('monge', 10); E(P, "pedeCondicoes(['tA'],['envenenado'],'Veneno',{src:'tO',n:10,q:'ini',anc:'alvo'})"); W(700); a = 'envenenado' in J("condicoesDe(MAPA.toks.get('tA'))"); usa('autorrestaura'); W(500); ok('Autorrestauração tira o veneno', a and 'envenenado' not in J("condicoesDe(MAPA.toks.get('tA'))"), a)

    # ---- itens
    g = lambda **x: ficha(um('guerreiro', 5, 'phb14_campeao'), **x)
    g(); pb0 = conta('pb'); g(itens=[item('pedra_ioun_maestria')]); ok('Pedra Ioun de Maestria: +1 de proficiência', conta('pb') == pb0 + 1, [pb0, conta('pb')])
    g(itens=[item('t_tatuagem_barreira')]); E(P, "mudaFicha(f=>{f.armadura='nenhuma';f.defesa=[];f.defArm='';f.defEsc='';f.escudo=false})"); ok('Tatuagem de Barreira: CA 12 + DES', J("caDaTatuagem(fichaAberta(),3)") == 15 and conta('ca') >= 15, conta('ca'))
    g(itens=[item('bastao_senhor')]); ok('Bastão da Vigilância: vantagem em Percepção e iniciativa', conta('it.skv').get('perc') and conta('iniVant'))
    g(itens=[item('luvas_projeteis')]); r = lambda c: J("reacoesDeItens(fichaAberta(),calcula(fichaAberta()),{t:18,s:'tO',c:%s}).map(o=>o.n)" % c); ok('Luvas Apanha-Projéteis: só em ataque à distância', [r('false'), r('true')] == [['Luvas Apanha-Projéteis'], []], [r('false'), r('true')])
    g(itens=[item('escudo_flechas')]); W(900); r = lambda t: J("vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA'),null,{t:'%s',n:1.5}).db" % t); ok('Escudo Apanha-Flechas: −2 só à distância', [r('dist'), r('cac')] == [[['-2', 'Escudo Apanha-Flechas']], []], [r('dist'), r('cac')])
    g(itens=[item('anel_evasao', cg=3, max=3)]); r = J("['des','sab'].map(a=>salvaguardaOpcoes(fichaAberta(),calcula(fichaAberta()),a,{tot:5,cd:15,n:3,b:2},new Set()).some(o=>o.n==='Anel da Evasão'))"); ok('Anel da Evasão: só em DES, com carga', r == [True, False], r)
    ok('e gasta a carga', J("(()=>{const f=clone(fichaAberta());tiraCargas(f,'anel_evasao',1);return f.itens[0].cg})()") == 2)
    g(itens=[item('varinha_paralisia', cg=7, max=7)]); usa('paralisa', ['tO']); x = sv('Paralisia'); ok('Varinha da Paralisia: CON 15, 1 carga', x and x['cd'] == 15 and x['cond'] == ['paralisado'] and J('fichaAberta().itens[0].cg') == 6, x)
    g(itens=[item('corda_enredar')]); zera(); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO');usaPoder('enreda')"); W(700); x = sv('Enredar'); ok('Corda de Enredar: DES 15 ou contido', x and x['at'] == 'des' and x['cond'] == ['contido'], x)
    arma = lambda k, n: [{'nome': n, 'dado': '1d8', 'tipo': 'concussão', 'flag': '', 'attr': 'for', 'ativa': True, 'sint': True, 'sintReq': True, 'mk': 'm_' + k, 'props': []}]
    g(armas=arma('cajado_trovao', 'Bordão +2')); zera(); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO');usaPoder('ctrelamp')"); W(900); E(P, "act.aoeok({disabled:false,dataset:{}})"); W(900); x = sv('relâmpago'); ok('Cajado do Trovão: 9d6 elétrico, metade se passar', x and x['dano']['expr'] == '9d6' and x['dano']['metade'], x)
    g(armas=arma('cajado_golpe', 'Bordão +3'), itens=[item('cajado_golpe', cg=2, max=10)]); usa('cajadogolpe', ['tO']); ok('Cajado do Golpe oferece só o que há de carga', P.locator('#modalroot [data-a=livroacao]').count() == 2); P.locator('#modalroot [data-e="2"]').click(); W(700); ok('2 cargas: 2d6 de energia', 2 <= 60 - hp('tO') <= 12 and J('fichaAberta().itens[0].cg') == 0, hp('tO'))
    g(armas=arma('arco_jura', 'Arco Juramentado')); d = danos().get('arcojura'); ok('Arco Juramentado: vantagem e +3d6', d and d['adv'] and d['e'] == '3d6', d)
    g(armas=arma('esp_sagrada', 'Espada longa +3')); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{mon:{...MAPA.toks.get('tO').dados.mon,tipoM:'Corruptor'}})"); W(700); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')")
    r = J("(()=>{const f=fichaAberta();const x=extrasDoAtaque(f,calcula(f),f.armas[0],{a:'for'});return [x.e,x.et]})()"); ok('Vingadora Sagrada: +2d10 radiante contra corruptor', '2d10' in r[0] and 'radiante' in r[1], r)
    g(itens=[item('pm_aceleracao'), item('oleo_afiado')]); E(P, 'act.itusar({dataset:{v:"0"}})'); W(700); e = ef('tA', 'Aceleração'); ok('Poção de Aceleração: +1 CA e deslocamento', e and e['ca'] == 1 and e['vel'] == 1.5 and J('fichaAberta().itens.length') == 1, e)
    E(P, 'act.itusar({dataset:{v:"0"}})'); W(700); ok('Óleo da Afiação: +3 no ataque e no dano', (ef('tA', 'Afiação') or {}).get('da') == '+3', efs('tA'))
    ok('sem os itens, nada disso aparece', (g(), 'livroacao' not in botoes() and not {'arcojura', 'tatsangue'} & set(danos()))[1])
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
