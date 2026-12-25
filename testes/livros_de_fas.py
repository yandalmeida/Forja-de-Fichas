"""Subclasses dos livros de fãs (40-ficha/216), numa mesa simulada.
Uso: python testes/livros_de_fas.py"""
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
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,agucar:0,bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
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
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))
    pv = lambda v=None: E(P, 'fichaAberta().pv.atual') if v is None else (E(P, 'mudaFicha(f=>{f.pv.atual=%d})' % v), W(200))[1]
    tem = lambda c, t='tO': c in J("condicoesDe(MAPA.toks.get('%s'))" % t)
    tele = lambda: (E(P, 'MAPA.tele&&MAPA.tele.alcance'), E(P, 'MAPA.tele=null'))[0]
    N = lambda c, n, sk, **x: ficha(um(c, n, sk), sis='2024', **x)
    V = lambda c, n, sk, **x: ficha(um(c, n, sk.replace('_', '14_', 1)), sis='2014', **x)
    reac = lambda q="{t:20,s:'tO',c:true}": J("reacoesDosFas(fichaAberta(),calcula(fichaAberta()),%s,9,'cortante').map(o=>o.n)" % q)
    criatura = lambda marca: J("[...MAPA.toks.values()].filter(t=>(t.dados||{}).%s).map(t=>[t.id,+t.dados.ca,+t.dados.max])" % marca)
    limpa = lambda: E(G, "[...MAPA.toks.values()].filter(t=>!['tA','tO','tG','tB'].includes(t.id)).forEach(t=>MAPA.toks.delete(t.id))")

    arma = lambda n: next((a for a in J("(()=>{sincronizaArmasDosLivros(fichaAberta());return fichaAberta().armas})()") if n in a['nome']), None)
    furia = lambda: E(P, "mudaFicha(f=>{f.dmgX={furia:true}})")

    # ---- Bárbaro
    N('barbaro', 14, 'tdr_juggernaut'); a = tem_botao('empurraoju'); furia(); ok('Golpe Trovejante só em fúria', not a and tem_botao('empurraoju')); usa('posturares'); e = ef('tA', 'Postura'); ok('Postura Resoluta: desvantagem dos dois lados', e and e['ac'] == -1 and e['aa'] == -1, e); usa('imparavel'); ok('Imparável: imune às quatro condições', sum('Imparável' in x['n'] for x in efs('tA')) == 4); usa('golpefuracao', ['tO']); x = sv('Furacão'); ok('Golpe do Furacão: FOR ou cai', x and x['cond'] == ['caido'] and tele() is not None, x)
    N('barbaro', 14, 'fan_profundezas'); usa('coracaoabismo'); ok('Coração do Abismo: 1d12 + nível', 15 <= temp() <= 26 and gastos('Manifestação (Olhos ou Coração)') == 1); usa('mergulhofant'); ok('Mergulho Fantasma: 9 m', tele() == 9); usa('cargaprof', ['tO']); x = sv('Carga'); ok('Carga de Profundidade: 3d6, metade', x and x['dano']['expr'] == '3d6' and x['dano']['metade'], x)

    # ---- Bardo
    N('bardo', 14, 'tdr_tragedia'); usa('destinolam', ['tO']); ok('Destino Lamentável gasta a Inspiração e fere', gastos('insp') == 1 and hp('tO') < 60 and ef('tO', 'Destino')); usa('poesiamis'); ok('Poesia na Miséria devolve a Inspiração', gastos('insp') == 0); usa('nimbo', ['tB']); e = ef('tB', 'Nimbo'); vez(); ok('Nimbo do Páthos: +4 na CA', e and e['ca'] == 4 and e['dm'] == '+1d10', e); usa_com('desgraca', 'da'); ok('Desgraça Iminente: +10', (ef('tA', 'Desgraça') or {}).get('da') == '+10')
    N('bardo', 6, 'exe_endecha'); usa('inspampla', ['tB']); ok('Inspiração Ampla: dado no aliado', (ef('tB', 'Inspiração') or {}).get('bi') == 'd8', efs('tB'))
    N('bardo', 6, 'fan_maestro'); usa_com('tecnicamaestro', 'majestoso'); ok('Hino Majestoso: PV temporários', temp() >= 4 and gastos('insp') == 1, temp()); vez(); usa_com('tecnicamaestro', 'estrondo', ['tO']); x = sv('Estrondo'); ok('Estrondo: FOR ou cai', x and x['at'] == 'for', x); vez(); usa('crescendo', ['tB']); ok('Crescendo: um dado por aliado', gastos('insp') == 3 and ef('tB', 'Inspiração'), gastos('insp'))

    # ---- Bruxo
    N('bruxo', 14, 'br_rainha'); usa_com('avatarrainha', 'donzela'); ok('Donzela: vantagem nos ataques', (ef('tB', 'Donzela') or {}).get('aa') == 1); a = hp('tB'); usa('curaprogen'); ok('Progenitora cura 10', hp('tB') - a == 10)
    N('bruxo', 14, 'fan_kraken'); usa('garrakraken', ['tO']); x = sv('Garra'); ok('Garra do Kraken: agarrado', x and x['cond'] == ['agarrado'], x); vez(); usa('libertakraken', ['tO']); x = sv('Libertar'); ok('Fúria do Kraken: 10d6', x and x['dano']['expr'] == '10d6', x)
    ok('elétrico anulado volta nos inimigos', J("reacoesDosFas(fichaAberta(),calcula(fichaAberta()),{t:20,s:'tO'},9,'elétrico').map(o=>o.n)") == ['Rebento das Profundezas'])

    # ---- Clérigo
    N('clerigo', 17, 'tdr_sangue', slots={'1': 1, '3': 1}); usa_com('sangria', '3', ['tO']); ok('Foco em Sangria: 2 + círculo', hp('tO') == 55, hp('tO')); r = J("combinacoesDeEspacos({ficha:fichaAberta()}).map(x=>x[0])"); ok('espaços que cabem na Recordação', sorted(r) == ['1', '1+3', '3'], r); a = pv(); usa_com('recordasangue', '1+3'); ok('Recordação Sanguínea: devolve e fere', J('[+fichaAberta().slots[1],+fichaAberta().slots[3]]') == [0, 0] and 4 <= a - pv() <= 32, a - pv()); vez(); usa('corrupcaovasc'); a = hp('tO'); usa('corrupcaofere', ['tO']); ok('Aura de Corrupção: 3d6', 3 <= a - hp('tO') <= 18)
    N('clerigo', 17, 'tdr_lua'); usa_com('luacheia', 'vigilante', ['tB']); ok('Lua Vigilante: +3 m', (ef('tB', 'Vigilante') or {}).get('vp') == 3); usa('eclipseagouro', ['tO']); ok('Eclipse: desvantagem nas salvaguardas', (ef('tO', 'Eclipse') or {}).get('sm') == -1); usa('eclipsemald', ['tO']); ok('maldição do eclipse', (ef('tO', 'Maldição') or {}).get('vel') == 0.5)
    N('clerigo', 6, 'exe_mentepsi'); usa('retornopsi', ['tO']); ok('Retorno Psíquico: metade do nível', hp('tO') == 57, hp('tO'))
    N('clerigo', 17, 'fan_beleza'); usa('refugiobeleza'); ok('Refúgio da Beleza: 5 + CAR', temp() == 8, temp()); usa_com('repreprofan', '14', ['tO']); x = sv('Profanador'); ok('Repreender o Profanador: o mesmo dano', x and x['dano']['expr'] == '14', x); vez(); usa('almabeleza', ['tO']); ok('Alma da Beleza: −CAR', (ef('tO', 'Alma') or {}).get('da') == '-3')
    N('clerigo', 6, 'psa_solidariedade'); ok('Preservar a Vida no Domínio da Solidariedade', 'preservarvida' in botoes()); usa('oketra'); ok('Bênção de Oketra gasta o canal', gastos('canal_c') == 1)
    N('clerigo', 6, 'psa_ambicao'); usa('mantoambicao'); ok('Manto de Sombras: invisível', tem('invisivel', 'tA')); vez(); usa('duplicambicao'); ok('Duplicidade liga a vantagem', 'duplicvan' in danos())
    N('clerigo', 6, 'uat_destino'); usa('lacosdestino', ['tB']); a = hp('tB'); usa('lacosdano', ['tB']); ok('Laços: +1d6 na cura', 1 <= hp('tB') - a <= 6); usa_com('golpepersp', 'salva', ['tO']); ok('Golpe Perspicaz: −1d6', (ef('tO', 'Perspicaz') or {}).get('ds') == '-1d6')

    # ---- Druida
    N('druida', 14, 'tdr_corrompido'); a = conta('ca'); usa('profanasolo'); d = danos().get('soloprof'); ok('Solo Profanado: 1d8 e ligado', d and d['e'] == '1d8' and J('fichaAberta().dmgX.soloprof'), d); vez(); usa('sementesomb'); W(600); c = criatura('brotoDe'); ok('Broto: CA 10 + proficiência, 2 × nível', c and c[0][1:] == [15, 28], c); limpa(); usa('encarnacorr'); ok('Encarnação: proficiência em PV temporários', temp() == 5)
    N('druida', 14, 'moon'); ok('+2 na CA da Encarnação', a - conta('ca') == 2, [a, conta('ca')])
    N('druida', 10, 'uat_primevo'); usa('primevo'); W(600); c = criatura('primevoDe'); ok('Companheiro Primevo: 13 + proficiência, 5 + 5 × nível', c and c[0][1:] == [17, 55], c); limpa()

    # ---- Feiticeiro
    N('feiticeiro', 18, 'tdr_runa'); ok('Glifos de Égide na reação', reac('null') == ['Glifos de Égide (1)', 'Glifos de Égide (2)', 'Glifos de Égide (3)', 'Glifos de Égide (5)'], reac('null')); E(P, 'act.longo()'); W(600); ok('o descanso longo descarrega as runas', gastos('Runas carregadas') == 18 and reac('null') == [], gastos('Runas carregadas')); usa_com('carregarunas', 'bonus'); ok('ação bônus e 1 ponto: 2 runas', gastos('Runas carregadas') == 16 and gastos('pontos') == 1, gastos('Runas carregadas')); usa_com('carregarunas', '3'); ok('pontos gastos no turno carregam', gastos('Runas carregadas') == 13); usa_com('torrenterun', 'cai', ['tO']); x = sv('Torrente'); ok('Torrente Rúnica: 2 runas', x and gastos('Runas carregadas') == 15, x)
    N('feiticeiro', 6, 'na_elemental'); usa_com('elemlinhagem', 'fogo'); r = J("['fogo','frio'].map(tipo=>danoDosLivrosNaMagia(fichaAberta(),calcula(fichaAberta()),{tipo,nv:1},{}))"); ok('Linhagem Elemental: + CAR só no elemento', r == ['+3', ''], r)

    # ---- Guerreiro
    N('guerreiro', 20, 'fan_renegado'); ok('Renegado: tiro do Pistoleiro', (arma('Pistoleiro') or {}).get('dado') == '1d6'); usa_com('formareneg', 'atirador'); ok('troca para o Atirador: 6d10', (arma('Atirador') or {}).get('dado') == '6d10' and not arma('Pistoleiro')); usa('fogoneles', ['tO']); x = sv('Fogo Neles'); ok('Fogo Neles: 12d6', x and x['dano']['expr'] == '12d6', x); E(P, "aoUsarRecursoDosLivros('folego',fichaAberta())"); W(500); ok('Aguentar Firme no Fôlego', (ef('tA', 'Aguentar') or {}).get('ca') == 1)
    N('guerreiro', 7, 'crm_pistoleiro'); usa_com('tirogarra', 'derrubar', ['tO']); x = sv('Derrubar'); ok('Tiro de Garra: FOR ou cai', x and x['cond'] == ['caido'] and gastos('Pontos de Garra') == 1, x)
    N('guerreiro', 18, 'na_atirador'); usa('umtiro', ['tO']); a = hp('tO'); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:18})"); W(500); usa('umtiro', ['tO']); ok('Um Tiro, uma Morte: só com 20 PV ou menos', a == 60 and hp('tO') == 0, [a, hp('tO')])

    # ---- Ladino e Mago
    N('ladino', 17, 'fan_curinga'); usa_com('aposta', 'dados'); r = reac("{t:16,n:10,ca:14,s:'tO',c:true}"); ok('Dados Viciados na reação', r == ['Dados Viciados'], r); usa_com('aposta', 'xadrez'); usa_com('xadrez', 'dragao', ['tB']); ok('Dragão: + nível no aliado', (ef('tB', 'Dragão') or {}).get('dm') == '+17'); usa_com('aposta', 'cartas')
    acertou = False
    for _ in range(12):
        vez(); E(P, "mudaFicha(f=>{f.res={}})"); usa_com('cartas', 'coracao', ['tO'])
        if hp('tO') < 60: acertou = True; break
    ok('a carta acerta e fere', acertou); vez(); usa('coringa'); e = ef('tA', 'Coringa'); ok('Coringa: resiste a tudo e devolve a Aposta', e and e['res'] == 'todos' and gastos('Xadrez ou Cartas') == 0, e)
    N('mago', 14, 'tdr_sangue'); ok('Vínculo de Sofrimento Mútuo na reação', reac() == ['Vínculo de Sofrimento Mútuo'], reac()); usa('glifohemor', ['tO']); E(P, "MAPA.alvos.add('tO')"); ok('Glifo da Hemorragia: +1d6 contra o amaldiçoado', 'glifohem' in danos()); E(P, "MAPA.alvos.clear()"); ok('e não contra outro', 'glifohem' not in danos())

    # ---- Monge, Paladino, Artífice
    N('monge', 17, 'tdr_cobalto'); usa_com('barragem', 'fogo', ['tO']); ok('Barragem Debilitante: 3 pontos, vulnerável', (ef('tO', 'Barragem') or {}).get('vul') == 'fogo' and gastos('foco') == 3); usa('extorque', ['tO']); ok('Extorquir a Verdade: CAR', (sv('Extorquir') or {}).get('at') == 'car')
    V('monge', 5, 'exe_armaviva'); ok('Punhos de Osso e Aço: d8 no 5º', E(P, 'dadoArtesMarciais(fichaAberta())') == '1d8'); usa_com('discmarcial', 'forjado', ['tO']); x = sv('Coração Forjado'); ok('Coração Forjado: 2d6 e 1 de ki', x and x['dano']['expr'] == '2d6' and gastos('ki') == 1, x); V('monge', 11, 'exe_armaviva'); usa_com('tipomanif', 'frio'); d = danos().get('golpemanif'); ok('Golpe Manifesto: 2d6 do tipo escolhido', d and d['e'] == '2d6' and d['tp'] == 'frio', d)
    N('monge', 17, 'fan_facaalma'); usa_com('cortepsi', 'provoca', ['tO']); ok('Corte Psíquico: só ataca você', (ef('tO', 'Corte') or {}).get('due')); usa('formapsi'); ok('Forma Psíquica: voo e resistência', (ef('tA', 'Forma Psíquica') or {}).get('vv') == 9)
    N('paladino', 20, 'tdr_mar'); usa('furiamares'); usa_com('mareempurra', 'bate', ['tO']); ok('Fúria das Marés: CAR de concussão ao bater', hp('tO') == 57, hp('tO')); usa('aguastemp', ['tO']); ok('Águas Tempestuosas: 1d12 e FOR', hp('tO') < 57 and sv('Águas'))
    N('artifice', 9, 'exe_forja'); usa_com('runasguerra', 'fogo'); ok('Runas de Guerra: +1d4 para aliados', (ef('tB', 'Runas') or {}).get('dm') == '+1d4'); N('artifice', 9, 'fan_mestremaos'); ok('Punho de Batalha entra nos ataques', (arma('Punho') or {}).get('dado') == '2d10')

    N('guerreiro', 20, 'campeao'); ok('outra subclasse não ganha nada disso', not any(tem_botao(i) for i in ('aposta', 'formareneg', 'empurraoju', 'sangria')))
    # ---- toda ação que gasta um recurso encontra esse recurso, neste arquivo e nos outros
    r = J("""(()=>{const L=[];const f0=clone(fichaAberta());for(const a of ACOES_DOS_LIVROS){if(!a.recurso)continue;for(const [c,S] of Object.entries(REGRAS_DND.SUB))for(const sk of Object.keys(S)){if(!/^(tdr|exe|fan|psa|br|crm|uat|na)(14)?_/.test(sk))continue;for(const aposta of ['xadrez','cartas']){const f={...clone(f0),aposta,sis:/14_/.test(sk)?'2014':'2024',classes:[{c,n:20,sk}],res:{},dmgX:{furia:true}};if(a.quando(f)&&!recursoDaAcao(f,a,calcula(f)))L.push(a.id+' '+sk)}}}return [...new Set(L)]})()""")
    ok('toda ação que gasta um recurso encontra esse recurso', not r, r)
    ok('nenhum nome de botão repetido', J("(()=>{const L=ACOES_DOS_LIVROS.map(a=>a.id);return L.filter((x,i)=>L.indexOf(x)!==i)})()") == [])
    ok('toda ação tem o que fazer', J("ACOES_DOS_LIVROS.filter(a=>!PASSOS_DOS_LIVROS[a.id]).map(a=>a.id)") == [])
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
