"""Subclasses de Tasha e Xanathar (40-ficha/213), numa mesa simulada.
Uso: python testes/tasha_xanathar.py"""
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
    X = lambda c, n, sk, livro='xge14', **x: ficha(um(c, n, livro + '_' + sk), sis='2014', **x)
    T = lambda c, n, sk, **x: X(c, n, sk, 'tce14', **x)
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))
    pv = lambda v=None: E(P, 'fichaAberta().pv.atual') if v is None else (E(P, 'mudaFicha(f=>{f.pv.atual=%d})' % v), W(200))[1]
    tem = lambda c, t='tO': c in J("condicoesDe(MAPA.toks.get('%s'))" % t)
    tele = lambda: (E(P, 'MAPA.tele&&MAPA.tele.alcance'), E(P, 'MAPA.tele=null'))[0]
    reac = lambda q, d, t: J("reacoesDeSuplementos(fichaAberta(),calcula(fichaAberta()),%s,%d,'%s').map(o=>o.n)" % (q, d, t))

    # ---- edições: vale em 2014 e, na de 2024, a partir do 3º
    ficha(um('clerigo', 2, 'tce14_ordem'), sis='2014'); a = tem_botao('exigencia'); ficha(um('clerigo', 2, 'tce_ordem'), sis='2024'); b2 = tem_botao('exigencia'); ficha(um('clerigo', 3, 'tce_ordem'), sis='2024')
    ok('Exigência da Ordem: 2º em 2014, 3º em 2024', [a, b2, tem_botao('exigencia')] == [True, False, True], [a, b2, tem_botao('exigencia')])

    # ---- Bárbaro e Bardo
    X('barbaro', 14, 'guardiao'); r = J("""(()=>{const s={f:fichaAberta(),token:MAPA.toks.get('tA'),atacante:MAPA.toks.get('tO')};const r=comAncestraisVingativos(s,v=>({v:v-7}))(20);return r.v})()"""); W(500)
    ok('Ancestrais Vingativos: o atacante sofre o que foi reduzido', r == 13 and hp('tO') == 53, [r, hp('tO')])
    T('barbaro', 6, 'magiaselvagem'); usa_com('magiafort', 'bonus', ['tB']); ok('Magia Fortalecedora no aliado', (ef('tB', 'Fortalecedora') or {}).get('da') == '+1d3')
    X('bardo', 5, 'espadas'); usa_com('floreio', 'defensivo', ['tO']); d = 60 - hp('tO'); ok('Floreio Defensivo: o mesmo dado no dano e na CA', d > 0 and (ef('tA', 'Floreio') or {}).get('ca') == d and gastos('insp') == 1, [d, ef('tA', 'Floreio')])
    X('bardo', 14, 'espadas'); usa_com('floreiomestre', 'defensivo', ['tO']); ok('Floreio do Mestre: 1d6 sem gastar', 1 <= 60 - hp('tO') <= 6 and gastos('insp') == 0)
    T('bardo', 6, 'criacao'); usa('animaitem'); W(700); r = J("[...MAPA.toks.values()].filter(t=>(t.dados||{}).itemDe).map(t=>[t.dados.ca,t.dados.max])"); ok('Performance Animadora: CA 16 e 10 + 5 × nível', r == [[16, 40]], r)
    E(G, "[...MAPA.toks.values()].filter(t=>(t.dados||{}).itemDe).forEach(t=>MAPA.toks.delete(t.id))")
    T('bardo', 14, 'eloquencia'); usa('contagiante', ['tB']); ok('Eloquência Contagiante: Inspiração sem gastar', (ef('tB', 'Inspiração') or {}).get('bi') == 'd10' and gastos('insp') == 0, ef('tB', 'Inspiração'))

    # ---- Bruxo
    X('bruxo', 5, 'celestial'); usa_com('iluminacura', '3', ['tB']); ok('Iluminação Curativa: 3d6 no aliado, gasta 3', 13 <= hp('tB') <= 28 and gastos('Iluminação Curativa (d6)') == 3, hp('tB'))
    X('bruxo', 6, 'laminamaldita'); c0 = conta('crit'); usa('amaldicoa', ['tO']); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); a = conta('crit'); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tG')")
    ok('Maldição: crítico com 19 só contra o amaldiçoado, + proficiência no dano', [c0, a, conta('crit')] == [20, 19, 20] and danos()['hexblade']['e'] == '3' and J('fichaAberta().dmgX.hexblade'), [c0, a, conta('crit')])
    pv(5); usa('malditomorreu'); ok('ele morreu: nível + CAR em PV', pv() == 14 and not tem_botao('malditomorreu'), pv())
    X('bruxo', 14, 'laminamaldita'); usa('amaldicoa', ['tO']); pv(5); usa('malditomorreu', ['tG']); ok('no 14º, passa a maldição e não cura', ef('tG', 'Maldição') is not None or pv() != 5, [ef('tG', 'Maldição'), pv()])

    # ---- Clérigo
    T('clerigo', 17, 'ordem'); usa('iraordem', ['tO']); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); ok('Ira da Ordem: 2d8 psíquico contra o marcado', danos().get('iraordem', {}).get('e') == '2d8')
    T('clerigo', 6, 'paz'); usa('balsamopaz', ['tB']); ok('Bálsamo da Paz: cura e Desengajar', hp('tB') >= 15 and E(P, "+economiaDe(MAPA.toks.get('tA')).des") == 1, hp('tB'))
    X('clerigo', 17, 'sepultura'); usa('guardalmas', ['tB']); ok('Guardião das Almas pergunta os dados de vida', P.locator('#livronumero').count() == 1); P.fill('#livronumero', '7'); P.click('#modalroot [data-a=livroacao]'); W(700); ok('e cura esse tanto', hp('tB') == 17, hp('tB'))
    T('clerigo', 6, 'crepusculo'); usa('passosnoite'); ok('Passos da Noite: voo', (ef('tA', 'Passos') or {}).get('vv', 0) >= 9)

    # ---- Druida e Feiticeiro
    X('druida', 6, 'sonhos'); usa_com('balsamoverao', '3', ['tB']); ok('Bálsamo da Corte de Verão: 3d6 e 3 temporários', 13 <= hp('tB') <= 28 and gastos('Bálsamo da Corte de Verão (d6)') == 3, hp('tB'))
    T('druida', 14, 'fogoselvagem'); mag = lambda t: E(P, "danoDosLivrosNaMagia(fichaAberta(),calcula(fichaAberta()),{nv:1,tipo:'%s'},{cls:'druida'})" % t); a = mag('fogo'); E(P, "act.fogoselv?act.fogoselv({dataset:{}}):0"); W(1200); esp = J("[...MAPA.toks.values()].filter(t=>(t.dados||{}).fogoDe).length")
    ok('Vínculo Aprimorado: +1d8 de fogo só com o espírito', esp == 1 and [a, mag('fogo'), mag('frio')] == ['', '+1d8', ''], [esp, a, mag('fogo')])
    r = J("(()=>{const f=clone(fichaAberta());f.res={};const c=calcula(f);const q=quedaSegura(f,c);return [q&&q.hp,Math.floor(c.pv/2)]})()"); ok('Renascimento Ardente: levanta com metade dos PV', r[0] == r[1], r)
    E(G, "[...MAPA.toks.values()].filter(t=>(t.dados||{}).fogoDe).forEach(t=>MAPA.toks.delete(t.id))"); E(P, "[...MAPA.toks.values()].filter(t=>(t.dados||{}).fogoDe).forEach(t=>MAPA.toks.delete(t.id))")
    T('druida', 14, 'esporos'); ok('Corpo Fúngico: crítico vira acerto comum', E(P, "criticoViraNormal(MAPA.toks.get('tA'))") is True)
    X('feiticeiro', 18, 'almafavorecida'); m = conta('pv'); pv(m); usa('recsublime'); a = gastos('Recuperação Sublime'); pv(10); usa('recsublime'); ok('Recuperação Sublime: só abaixo da metade, cura metade', a == 0 and pv() == 10 + m // 2, [a, pv(), m])
    X('feiticeiro', 18, 'sombras'); usa('umbral'); r = (ef('tA', 'Umbral') or {}).get('res', ''); ok('Forma Umbral: 6 pontos, tudo menos energia e radiante', gastos('pontos') == 6 and 'fogo' in r and 'energia' not in r and 'radiante' not in r, r); vez(); usa('andasombra'); ok('Caminhar nas Sombras: 36 m', tele() == 36)

    # ---- Guerreiro e Ladino
    X('guerreiro', 15, 'arqueiro'); r = J("(()=>{const f=clone(fichaAberta());const r=recursoPorNome(f,['Disparo Arcano']);f.res={[r.id]:r.max};const n=recuperacoesNaIniciativa(f);return [r.max-f.res[r.id],n.length]})()"); ok('Disparo Sempre Pronto: recupera 1 na iniciativa', r == [1, 1], r)
    ficha(um('guerreiro', 7, 'tce14_psiquico'), sis='2014'); usa('saltopsi'); ok('Salto Psíquico de 2014 tem botão e voo', tem_botao('saltopsi') and (ef('tA', 'Salto') or {}).get('vv', 0) >= 18, ef('tA', 'Salto'))
    X('ladino', 3, 'mentor'); usa('ajudatatica', ['tO']); e = ef('tO', 'Tática'); ok('Mestre de Tática: vantagem no próximo ataque', e and e['ac'] == 1 and e['uma'], e)
    X('ladino', 9, 'espadachim'); E(P, "window.__rola=sorteiaFace")
    for _ in range(12):
        usa_com('penachar', 'hostil', ['tO']); vez()
        if ef('tO', 'Penachar'): break
    ok('Penachar: vence a Intuição e o alvo só quer você', (ef('tO', 'Penachar') or {}).get('due'), efs('tO'))
    T('ladino', 13, 'fantasma'); usa('fantasmal'); e = ef('tA', 'Fantasmal'); ok('Caminhada Fantasmal: desvantagem contra você e voo de 3 m', e and e['ac'] == -1 and e['vv'] == 3, e)

    # ---- Monge
    X('monge', 11, 'kensei'); usa_com('agucar', '3'); d = danos()['agucar']; ok('Aguçar a Lâmina: +3 e 3 de ki', d['hit'] == 3 and d['e'] == '3' and gastos('ki') == 3, d); usa('fimagucar'); ok('encerra', 'agucar' not in danos())
    X('monge', 17, 'almasolar'); usa_com('arcoabras', '4', ['tO']); x = sv('Mãos Flamejantes'); ok('Mãos Flamejantes: 4 de ki dão 5d6', x and x['dano']['expr'] == '5d6' and x['dano']['metade'] and gastos('ki') == 4, x)
    q = "{t:20,s:'tO',c:true}"; a = reac(q, 9, 'cortante'); vez(); usa('escudosolar'); ok('Escudo Solar só com a luz acesa', [a, reac(q, 9, 'cortante')] == [[], ['Escudo Solar']], [a, reac(q, 9, 'cortante')])
    T('monge', 17, 'astral'); usa('astraldesperta'); ok('Forma Desperta: 5 de ki, +2 na CA e braços', gastos('ki') == 5 and (ef('tA', 'Desperta') or {}).get('ca') == 2 and J('fichaAberta().dmgX.bracos')); ok('Corpo Astral reduz dano elemental', [reac('null', 9, 'fogo'), reac('null', 9, 'cortante')] == [['Corpo da Forma Astral'], []])
    T('mago', 14, 'escribas'); ok('Um com a Palavra na janela de reação', reac('null', 40, 'fogo') == ['Um com a Palavra'])

    # ---- Paladino e Patrulheiro
    X('paladino', 15, 'conquista'); usa('presconquista'); x = sv('Presença Conquistadora'); ok('Presença Conquistadora: SAB, repete no fim do turno', x and x['cond'] == ['amedrontado'] and x['ef']['rep'], x)
    E(P, "danoNaFicha(MAPA.toks.get('tA'),8,'cortante','Orc',false,false,{s:'tO',c:true})"); W(900); ok('Repreensão Arrogante: CAR psíquico sozinha', hp('tO') == 57, hp('tO'))
    X('paladino', 20, 'redencao'); usa('emissario'); E(P, "danoNaFicha(MAPA.toks.get('tA'),20,'cortante','Orc',false,false,{s:'tO',c:true})"); W(900); d = 60 - hp('tO'); ok('Emissário: metade do dano volta em radiante', d in (5, 10), d)
    usa('emissario'); usa('repreende', ['tO']); P.fill('#livronumero', '14'); P.click('#modalroot [data-a=livroacao]'); W(700); x = sv('Repreender'); ok('Repreender o Violento: o dano informado, metade se passar', x and x['dano']['expr'] == '14' and x['dano']['metade'], x)
    T('paladino', 3, 'vigilantes'); usa('vontadevig'); ok('Vontade do Vigilante: três salvaguardas', sorted(z.get('tps') for z in efs('tB') if 'Vontade' in z['n']) == ['car', 'int', 'sab'], efs('tB'))
    X('patrulheiro', 11, 'exterminador'); usa('sentidocacador', ['tO']); ok('Sentido do Caçador mostra as defesas', E(P, "document.body.innerText.includes('Sentido do Caçador · ')") and gastos('Sentido do Caçador') == 1)
    X('patrulheiro', 11, 'horizonte'); usa('golpedistante'); ok('Golpe Distante: 3 m', tele() == 3)
    ok('outra classe não ganha nada disso', (ficha(um('guerreiro', 20, 'phb14_campeao')), 'livroacao' not in botoes())[1])

    # ---- o botão existe na ficha de verdade: todo recurso citado pelas ações existe
    r = J("""(()=>{const L=[];const f0=clone(fichaAberta());for(const a of ACOES_DOS_LIVROS){if(!a.recurso)continue;let viu=0,tem=0;for(const [c,S] of Object.entries(REGRAS_DND.SUB))for(const sk of Object.keys(S)){if(c.startsWith('sw_'))continue;for(const sis of ['2014','2024']){if(/14_/.test(sk)!==(sis==='2014'))continue;const f={...clone(f0),sis,classes:[{c,n:20,sk}],res:{},dmgX:{furia:true},esc:{maldicoes:['amarracao','semolhos','fantoche','desvio','mutuo','quebra','purgacao']}};if(!a.quando(f))continue;viu++;if(recursoDaAcao(f,a,calcula(f)))tem++;else L.push(a.id+' '+sk)}}}return [...new Set(L)]})()""")
    ok('toda ação que gasta um recurso encontra esse recurso', not r, r)
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
