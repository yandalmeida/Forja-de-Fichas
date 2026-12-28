"""Livro do Jogador de 2024 (e o que é igual em 2014): classes e subclasses que eram só texto (40-ficha/243 e mod/ficha/243).
Uso: python testes/livro_do_jogador_2024.py"""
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
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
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
    s24 = lambda c, n, sk, **x: ficha(um(c, n, sk), sis='2024', **x)
    s14 = lambda c, n, sk, **x: ficha(um(c, n, 'phb14_' + sk), sis='2014', **x)
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))

    N = lambda c, n, sk, **x: ficha(um(c, n, 'na_' + sk), sis='2024', **x)
    FURIA = {'furia': True}
    vant = lambda at='sab', **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:%s}).v" % json.dumps({'at': at, **d}))
    acerta = lambda tipo, rotulo='Machado': (E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:16,ca:12}},v:9,vs:{},tps:{},tipo:'%s',rotulo:'%s · dano',de:'ana'})" % (tipo, rotulo)), W(1500))
    conds = lambda t: E(P, "condicoesDe(MAPA.toks.get('%s'))" % t)

    fixa = lambda g, n=29: g.evaluate("n=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){a[0]=n;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}", n)
    limpa = lambda: (E(G, "apagaObjetos(salvaguardasPedidas().map(x=>x.id))"), W(400))
    monstro = lambda t, **x: (E(G, "(()=>{const t=MAPA.toks.get('%s');salvaDadosDoToken(t,{mon:{...t.dados.mon,...%s}})})()" % (t, json.dumps(x))), W(400))
    reacoes = lambda dano, tipo, ataque='null': {o['n'] + '|' + o['d'].split(' ')[0]: o for o in J("(()=>{const f=fichaAberta();return reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),%d,'%s',%s,'x').map(o=>({n:o.n,d:o.d,v:[].concat(o.fx(%d)).map(x=>x.v??x)[0]}))})()" % (dano, tipo, ataque, dano))}
    defesa = lambda tipo, t='tA': E(P, "danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'%s',20).v" % (t, tipo))
    converte = lambda nome, nv=0: J("(()=>{const d=magiaConvertida({nome:'%s'},{...MAGIAS_DND.porNome['%s']});return [d.tipo,d.dadoExtra||'']})()" % (nome, nome.lower()))
    fixa(P)

    perto = lambda: (E(G, "(()=>{const a=MAPA.toks.get('tA'),o=MAPA.toks.get('tO');o.x=a.x+tamanhoDaCelula();o.y=a.y;gravaMovimento(o)})()"), W(600))
    area = lambda: J("MAPA.aoe&&{f:MAPA.aoe.f,m:MAPA.aoe.m,sv:MAPA.aoe.sv,cd:MAPA.aoe.cd,d:MAPA.aoe.dano,c:MAPA.aoe.cond,z:MAPA.aoe.z}") or {}
    critico = lambda: E(P, "criticoViraNormal(MAPA.toks.get('tA'))")

    vantMagia = lambda src='null': J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:{at:'sab',mg:1,src:%s}}).v" % src)
    chamados = lambda nome: J("[...MAPA.toks.values()].filter(t=>t.dados.invMag==='%s').map(t=>({n:t.dados.mon.nome,nd:t.dados.mon.nd,tp:t.dados.mon.tipoM,ca:t.dados.ca,hp:t.dados.hp,res:t.dados.mon.res,int:t.dados.mon.at.int,ac:t.dados.mon.ac.map(a=>a.n+' '+a.atk+' '+a.dano),id:t.id}))" % nome)

    A = lambda **x: {'tipo': 'concussão', 'flag': '', 'attr': 'auto', 'prof': True, 'bonus': 0, 'props': [], 'ativa': True, 'kg': 0, **x}
    ESPADA, ARCO = A(nome='Espada longa', base='Espada longa', dado='1d8', tipo='cortante'), A(nome='Arco longo', base='Arco longo', dado='1d8', tipo='perfurante', flag='r', props=['municao'])
    def LJ(c, n, sk='', sis='2024', **x):
        """limpa a mesa e abre a ficha com uma classe e subclasse do Livro do Jogador"""
        limpa(); E(P, "COMBATE.us={}"); E(G, "['tO','tB','tG','tA'].forEach(i=>{const t=MAPA.toks.get(i);salvaDadosDoToken(t,{efs:[],cond:[],vinv:undefined,...(i==='tA'?{}:{hp:i==='tB'?10:60})})})")
        ficha([{'c': c, 'n': n, **({'sk': ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'terceiroOlho': '', **x}); veste('nenhuma'); W(400)
    PUNHO = A(nome='Golpe desarmado', dado='1d6')
    aviso = lambda: E(P, "($('#toast')||{}).innerText||''")
    veste = lambda a: (E(P, "mudaFicha(f=>{delete f.defesa;f.escudo=false;f.armadura='%s';atualizaDefesas(f)})" % a), W(400))
    v = lambda a='tA', b='tO', al="{t:'cac',n:1.5}": J("vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('%s'),null,%s)" % (a, b, al))
    ataca = lambda acertou=True, alvo='tO', arma=0, extra="{t:'cac',n:1.5}": (E(P, "efeitosDeTerAtacado({extra:{alc:%s,sitW:fichaAberta().armas[%d]},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('%s')]},%s)" % (extra, arma, alvo, "['%s']" % alvo if acertou else '[]')), W(900))
    marca = lambda *t: E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i))})()" % json.dumps(list(t)))
    anda = lambda m: (E(P, "gravaEconomia(MAPA.toks.get('tA'),{mv:%s})" % m), W(400))
    rapido = lambda x: E(P, "caRapida(MAPA.toks.get('tA'),'%s')" % x)
    canal = lambda: gastos('canal_p')
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    tela = lambda: P.locator('body').inner_text()
    ajuste = lambda t, **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('%s'),{dados:%s})" % (t, json.dumps({'at': 'sab', **d})))
    vira = lambda t, m: (E(G, "efeitosNoTurnoSemZonas({dados:{tok:'%s'},id:'x'},'%s')" % (t, m)), W(1500))
    golpe = lambda arma='Espada longa', tipo='cortante', alvo='tO', s='tA': J("(()=>{const p={alvos:['%s'],atq:{'%s':{s:'%s'}},expr:'1d8+3',tipo:'%s',label:'Dano · %s'};efeitoDanoMuda(p);return {x:partesDoDano(p.expr,p.tipo),p:p.partes||null,nl:p.nl||0,label:p.label}})()" % (alvo, alvo, s, tipo, arma))
    ca = lambda: E(P, "infoDoToken(MAPA.toks.get('tA')).ca")
    zera = lambda: (E(P, "mudaFicha(f=>{f.res={}});COMBATE.us={}"), vez(), W(400))
    perto()

    # ---- classes
    LJ('guerreiro', 9, 'campeao'); m_ = "maestriaAplicavel(fichaAberta(),fichaAberta().armas[0],contaDoAtaque(fichaAberta(),fichaAberta().armas[0],calcula(fichaAberta())),calcula(fichaAberta()))"
    E(P, "mudaFicha(f=>{f.esc={...(f.esc||{}),maest:['w:Espada longa']}})"); antes = J(m_); usa_com('mestretatico', 'empurrao'); ok('Mestre Tático: troca por Empurrão', J(m_)['k'] == 'empurrao', [antes, J(m_)]); ok('a maestria da arma existia', antes is not None, antes); usa_com('mestretatico', 'arma'); ok('e volta à da arma', J(m_) == antes)
    LJ('barbaro', 3, 'furioso', dmgX={'furia': True}); E(P, "mudaFicha(f=>{f.attr.for=20;f.attr.des=10;f.attr.sab=10;f.attr.car=10})"); W(300); a = J("(()=>{const s=calcula(fichaAberta()).sk;return [s.furt,s.perc,s.pers]})()"); E(P, "mudaFicha(f=>{f.dmgX={}})"); W(300); b_ = J("(()=>{const s=calcula(fichaAberta()).sk;return [s.furt,s.perc,s.pers]})()"); ok('Conhecimento Primitivo: em fúria, Força em Furtividade e Percepção', [x - y for x, y in zip(a, b_)] == [5, 5, 0], [a, b_])
    LJ('monge', 10, 'mao'); E(P, "defesaPaciente(fichaAberta(),MAPA.toks.get('tA'))"); W(800); t_ = temp(); ok('Foco Elevado: Defesa Paciente dá 2 dados de PV temporários', 2 <= t_ <= 16 and gastos('foco') == 1, t_)
    LJ('monge', 9, 'mao'); E(P, "defesaPaciente(fichaAberta(),MAPA.toks.get('tA'))"); W(800); ok('antes do 10º, não', temp() == 0)
    LJ('clerigo', 14, 'vida'); usa('potentetemp'); ok('Conjuração Potente: 2 × SAB temporários', temp() == 6, temp())

    # ---- bardo
    LJ('bardo', 6, 'danca'); E(P, "mudaFicha(f=>{})"); antes = J("entradasDaIniciativa().map(e=>[e.dados.tok,e.dados.v])"); fixa(P, 13); usa('passosconjunto'); W(700); fixa(P); d_ = dict(J("entradasDaIniciativa().map(e=>[e.dados.tok,e.dados.v])")); a_ = dict(antes); ok('Passos em Conjunto: sobe a minha iniciativa, não a do inimigo', d_['tA'] > a_['tA'] and d_['tO'] == a_['tO'] and gastos('insp') == 1, [a_, d_])
    E(G, "gravaObjeto({...OBJETOS_DA_MESA.m.get('ie-S-ana'),dados:{...OBJETOS_DA_MESA.m.get('ie-S-ana').dados,v:20}})"); W(500)
    LJ('bardo', 6, 'glamour'); usa_com('mantomajest', 'Cair', ['tO']); x = sv('Comando') or {}; ok('Manto de Majestade: Comando sem espaço e concentração', x.get('at') == 'sab' and x.get('cond') == ['caido'] and J('fichaAberta().conc') == 'Manto de Majestade' and gastos('Manto de Majestade') == 1 and J('fichaAberta().slots') == {}, x)
    limpa(); vez(); ok('nos turnos seguintes, só a ação bônus', tem_botao('mantocomando')); E(G, "poeEfeito(MAPA.toks.get('tO'),['enfeiticado'],'Enfeitiçar Pessoa',{src:'tA',n:10,q:'ini',anc:'src'})"); W(500); usa_com('mantocomando', 'Parar', ['tO']); ok('quem está enfeitiçado por você falha sem rolar', sv('Comando') is None and 'incapacitado' in conds('tO'), [svs(), conds('tO')])
    LJ('bardo', 14, 'conhecimento'); d = danos().get('inigualavel', {}); a = J("ajudasNoErro(fichaAberta(),5).map(x=>x.d.id)"); ok('Perícia Inigualável: oferecida no ataque que errou por pouco', d.get('gastaAtk') == 'insp' and 'inigualavel' in a, [d, a]); usa('periciainig'); ok('e num teste', gastos('insp') == 1)

    # ---- bruxo
    LJ('bruxo', 10, 'corruptor'); ok('Resiliência Infernal: sem escolher, nada', defesa('fogo') == 20); usa_com('infernal', 'fogo'); ok('resistência ao tipo escolhido', defesa('fogo') == 10 and defesa('frio') == 20); ok('energia não entra em 2024', 'energia' not in J("TIPOS_DO_CORRUPTOR(fichaAberta()).map(x=>x[0])"))
    LJ('bruxo', 10, 'corruptor', sis='2014'); usa_com('infernal', 'energia'); ok('Resistência Demoníaca (2014): qualquer tipo', defesa('energia') == 10)
    LJ('bruxo', 10, 'grande'); usa('elomental', ['tB']); ok('Mente Desperta: elo por 1 minuto por nível', (ef('tB', 'Elo') or {}).get('n') and 'telepatia' in (ef('tB', 'Elo') or {}).get('nt', ''), efs('tB')); vez(); usa('elomental', ['tO']); ok('ligar-se a outra criatura encerra o elo', not ef('tB', 'Elo') and ef('tO', 'Elo'), [efs('tB'), efs('tO')])
    E(G, "aplicaDanoDe('tO','tA',20,'psíquico','Raio mental')"); W(1500); E(P, "fechaJanela()"); ok('Escudo de Pensamentos: devolve o que você sofreu (10)', hp('tO') == 50, hp('tO')); E(G, "aplicaDanoDe('tO','tA',10,'fogo','Chama')"); W(1200); ok('só psíquico volta', hp('tO') == 50, hp('tO'))
    ef_ = lambda: J("(()=>{const d=MAGIAS_DND.porNome['bruxaria'];return efeitoMagia(fichaAberta(),{...d,tpE:'Sabedoria'},{nome:'Bruxaria'})})()"); x = ef_(); ok('Maldição Mística: testes e salvaguardas do atributo', x.get('tn') == 'sab', x)
    LJ('bruxo', 9, 'grande'); x = ef_(); ok('Bruxaria: desvantagem só nos testes', x.get('tkn') == 'sab' and not x.get('tn'), x); ok('conjurar pergunta o atributo', 'Sabedoria' in J("tipoPergunta(MAGIAS_DND.porNome['bruxaria'])"))
    LJ('bruxo', 10, 'arquifada', sis='2014'); usa('defsedutora14', ['tO']); x = sv('Defesas Sedutoras') or {}; ok('Defesas Sedutoras (2014): devolve o encanto', x.get('at') == 'sab' and x.get('cond') == ['enfeiticado'], x)

    # ---- feiticeiro
    LJ('feiticeiro', 18, 'mecanica'); E(P, "mudaFicha(f=>{f.pv.atual=calcula(f).pv-30})"); W(300); usa('cavalgada'); W(700); ok('Cavalgada Mecânica: cura quem está ferido', hp('tB') == 40 and E(P, "calcula(fichaAberta()).pv-fichaAberta().pv.atual") == 0 and gastos('Cavalgada Mecânica') == 1, [hp('tB')]); vez(); usa('cavalgada'); ok('de novo por 7 pontos', gastos('pontos') == 7)

    # ---- druida
    LJ('druida', 6, 'lua'); a = conta('sv.con') - conta('m.con'); E(P, "mudaFicha(f=>{f.forma={i:0,pv:5}})"); W(300); ok('Formas Aprimoradas: + SAB na salvaguarda de CON, que é a da fera', conta('sv.con') - conta('m.con') - a == 3 and conta('m.con') == 1, [a, conta('sv.con'), conta('m.con')]); usa('luzlua'); E(P, "MAPA.alvos.clear();window.__p=null;const _r=rolaD20;0"); ok('golpes radiantes ligados', J("fichaAberta().dmgX.luzlua") is True)

    # ---- guerreiro
    monstro('tO', imu='veneno', res='fogo', imuC='amedrontado'); LJ('guerreiro', 7, 'mestre'); usa('conheceinim', ['tO']); x = aviso(); ok('Conheça seu Inimigo: mostra as defesas', 'veneno' in x and 'fogo' in x and gastos('Conheça seu Inimigo') == 1, x); vez(); usa('conheceinim', ['tO']); ok('de novo por um dado de superioridade', gastos('sup') == 1)
    LJ('guerreiro', 10, 'campeao'); E(P, "turnoDoHeroi='';guerreiroHeroico()"); W(300); ok('Guerreiro Heroico: Inspiração no começo do turno', J('fichaAberta().insp') is True); E(P, "mudaFicha(f=>{f.insp=false});guerreiroHeroico()"); W(300); ok('uma vez por turno', J('!!fichaAberta().insp') is False)
    LJ('guerreiro', 9, 'campeao'); E(P, "turnoDoHeroi='';guerreiroHeroico()"); W(300); ok('antes do 10º, não', J('!!fichaAberta().insp') is False)
    LJ('guerreiro', 3, 'cavaleiro'); usa_com('vinculaarma', 'Espada longa'); E(P, "mudaFicha(f=>{f.armas[0].arremessadas=1})"); W(300); usa('chamaarma'); ok('Vínculo de Guerra: a arma volta para a mão', J('fichaAberta().armasVinc') == ['Espada longa'] and not J('fichaAberta().armas[0].arremessadas||0') and eco('bo') == 1)
    LJ('guerreiro', 18, 'psiquico', conc='Telecinésia'); ok('Mestre Telecinético: ataque bônus enquanto se concentra', tem_botao('golpetele')); E(P, "mudaFicha(f=>{f.conc=''})"); W(300); ok('sem a magia, não', not tem_botao('golpetele'))

    # ---- ladino
    LJ('ladino', 9, 'trapaceiro'); tempo = lambda n: J("(()=>{const d=MAGIAS_DND.porNome['%s'];return tempoDaSubclasse(fichaAberta(),d,tipoDeAcaoDaMagia(d))})()" % n); ok('Mão Mágica com a ação bônus', tempo('mão mágica') == 'bo' and tempo('luz') == 'ac', tempo('mão mágica'))
    E(P, "poeEfeito(MAPA.toks.get('tA'),['invisivel'],'Escondido',{src:'tA',atk:2,livre:1})"); W(500); E(P, "armaEmboscadaMagica(MAPA.toks.get('tA'))"); W(500); a = ajuste('tO', mg=1, src='tA')['d']; ok('Emboscada Mágica: desvantagem contra a magia', 'Emboscada Mágica' in a and 'Emboscada Mágica' not in ajuste('tO', src='tA')['d'], a)
    LJ('ladino', 9, 'trapaceiro'); E(P, "armaEmboscadaMagica(MAPA.toks.get('tA'))"); W(400); ok('à vista, não', not ef('tA', 'Emboscada'))
    LJ('ladino', 13, 'assassino'); x = J("venenoDoAssassino(fichaAberta())"); E(P, "aplicaGolpeAstuto({alvos:['tO']},MAPA.toks.get('tA'),{id:'furtivo',cd:15},{g:['veneno']})"); W(1200); y = sv('Envenenar') or {}; ok('Envenenar Armas: 2d6 em cada falha', (y.get('dano') or {}).get('expr') == '2d6' and y['ef']['rep']['dn']['e'] == '2d6', y); monstro('tO', res='veneno', imu='', imuC=''); ok('a resistência não reduz', J("danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('tO')),comIgnoradosNoTipo('veneno','veneno'),10).v") == 10 and defesa('veneno', 'tO') == 10)
    LJ('ladino', 9, 'ladrao'); a = J("(()=>{const o={};poeGolpesAstutos(fichaAberta(),calcula(fichaAberta()),9,o);return o.gol})()"); ok('Furtividade Suprema: novo Golpe Ardiloso', 'some' in a, a); E(P, "aplicaGolpeAstuto({alvos:['tO']},MAPA.toks.get('tA'),{id:'furtivo',cd:15},{g:['some']})"); W(700); ok('continua escondido', 'invisivel' in conds('tA')); vez(); usa_com('maosrapidas', 'objeto'); ok('Mãos Rápidas: ação bônus', eco('bo') == 1)

    # ---- mago
    LJ('mago', 10, 'adivinho'); usa_com('terceiroolho', 'invisivel'); ok('O Terceiro Olho: vê o invisível', J("MAPA.toks.get('tA').dados.vinv").get('on') is True and gastos('O Terceiro Olho') == 1); vez(); usa_com('terceiroolho', 'idioma'); ok('1× por descanso', not ef('tA', 'Compreensão')); E(P, "act.curto()"); W(500); E(P, "fechaJanela()"); vez(); usa_com('terceiroolho', 'idioma'); ok('volta no descanso curto', ef('tA', 'Compreensão') is not None, efs('tA'))
    LJ('mago', 10, 'adivinhacao', sis='2014'); ok('em 2014, também o Plano Etéreo', 'etereo' in J("PASSOS_DOS_LIVROS.terceiroolho.escolhas({ficha:fichaAberta()}).map(x=>x[0])")); usa_com('terceiroolho', 'etereo'); ok('e gasta a ação', eco('ac') == 1 and ef('tA', 'etérea') is not None, efs('tA'))
    LJ('mago', 10, 'abjurador'); ok('Quebra-Feitiços: Dissipar Magia com a ação bônus', tempo('dissipar magia') == 'bo')
    LJ('mago', 6, 'ilusionista'); ok('Ilusões Aprimoradas: bônus e + 18 m', tempo('ilusão menor') == 'bo' and J("alcanceDaIlusao(fichaAberta(),{esc:'Ilu'},{n:9}).n") == 27 and J("alcanceDaIlusao(fichaAberta(),{esc:'Evo'},{n:9}).n") == 9 and J("alcanceDaIlusao(fichaAberta(),{esc:'Ilu'},{n:1.5}).n") == 1.5)
    E(P, "poeCriaturaDoLivro({eu:MAPA.toks.get('tA'),ficha:fichaAberta(),contas:calcula(fichaAberta()),escolha:'srd_wolf'},'Invocar Fera',{semConc:true})"); W(1200)
    f_ = "(()=>{const t=[...MAPA.toks.values()].find(t=>t.dados.invMag==='Invocar Fera');return t?[t.dados.hp,t.dados.max]:null})()"; a = J(f_); usa('fantasmag'); W(500); b_ = J(f_); ok('Criaturas Fantasmagóricas: metade dos PV', a and b_ == [a[0] // 2, a[1] // 2], [a, b_]); E(G, "(()=>{const t=[...MAPA.toks.values()].find(t=>t.dados.invMag==='Invocar Fera');tiraDaIniciativa(entradasDaIniciativa().filter(e=>e.dados.tok===t.id).map(e=>e.id)).then(()=>SUPABASE.from('sessao_tokens').delete().eq('id',t.id))})()"); W(900)

    # ---- monge
    LJ('monge', 17, 'elementos', armas=[PUNHO, ESPADA]); ok('Epítome: sem a Sintonia, sem resistência', not J("defesasDaFicha(fichaAberta()).some(d=>d.n==='Epítome Elemental')")); usa_com('sintonia', 'fogo'); a = J("[alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0]).n,alcanceDoGolpe(fichaAberta(),fichaAberta().armas[1]).n]"); ok('Sintonia: + 3 m só no golpe desarmado, com o tipo escolhido', a == [4.5, 1.5] and J("fichaAberta().armas[0].tipo") == 'fogo' and gastos('foco') == 1, a)
    m_ = J("calcula(fichaAberta()).it.mov"); ok('Passada dos Elementos: voo e natação', m_.get('voo') == 'desl' and m_.get('nado') == 'desl', m_); ok('Epítome: um dado a mais e a resistência aparece', danos().get('epitome', {}).get('tp') == 'fogo' and J("defesasDaFicha(fichaAberta()).some(d=>d.n==='Epítome Elemental')"))
    usa('puxaelem', ['tO']); x = sv('Sintonia') or {}; ok('mover com o elemento: FOR', x.get('at') == 'for' and x['ef']['mt'] == -3, x); fixa(P, 13); usa('epitomepasso', ['tO']); h_ = hp('tO'); usa('epitomepasso', ['tO']); fixa(P); ok('ferir ao passar: 1× por turno cada', h_ < 60 and hp('tO') == h_, [h_, hp('tO')]); usa('fimsintonia'); ok('encerrar devolve o golpe ao normal', J("fichaAberta().armas[0].tipo") == 'concussão' and not J("emSintonia(fichaAberta())"))

    # ---- paladino e patrulheiro
    LJ('paladino', 15, 'devocao'); a = ca(); usa('destprotetora'); ok('Destruição Protetora: +2 na CA de quem está na aura', ca() - a == 2 and (ef('tB', 'Destruição Protetora') or {}).get('ca') == 2 and not ef('tO', 'Destruição'), [a, ca()])
    monstro('tO', imu='veneno', res='', imuC=''); LJ('patrulheiro', 3, 'cacador'); usa('sabercacador', ['tO']); ok('Saber do Caçador', 'veneno' in aviso(), aviso()); LJ('patrulheiro', 3, 'sombrio'); usa('visaoumbral'); a = conds('tA'); usa('visaoumbral'); ok('Visão Umbral liga e desliga', 'invisivel' in a and 'invisivel' not in conds('tA'), a)
    E(P, "contaAsDefesas('Sentido do Caçador',MAPA.toks.get('tO'))"); W(300); ok('Sentido do Caçador deixou de dizer sempre "nenhuma"', 'Imune: veneno' in aviso() or 'veneno' in aviso(), aviso())

    # ---- Reflexos de Ladrão: dois turnos na primeira rodada
    LJ('ladino', 17, 'ladrao'); A_(G, 'inifim'); W(400); E(G, "fechaJanela();gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',15,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1"); W(600); A_(G, 'iniini'); W(900)
    L = J("entradasDaIniciativa().map(e=>[e.dados.n,e.dados.v])"); ok('segundo turno na iniciativa menos 10', ['Lia (2º turno)', 10] in L, L)
    gravaeco = "gravaEconomia(MAPA.toks.get('tA'),{ac:1,re:1})"; E(P, gravaeco); W(400); passa = lambda: (E(G, 'iniciativaAvanca(1)'), W(1200)); passa(); ok('vez do orc', not E(P, 'ehMinhaVez()')); passa(); ok('minha vez de novo, com as ações de volta', E(P, 'ehMinhaVez()') and not eco('ac') and not eco('re'), [E(P, 'ehMinhaVez()'), eco('ac')])
    passa(); passa(); L = J("entradasDaIniciativa().map(e=>e.dados.n)"); ok('na segunda rodada, um turno só', E(P, 'ehMinhaVez()') and L == ['Lia', 'Orc', 'Goblin'] and J("objetoDaIniciativa().dados.r") == 2, L)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
