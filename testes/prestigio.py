"""Classes de prestígio, petiscos do Cozinheiro, Adepto e Místico (40-ficha/217), numa mesa simulada.
Uso: python testes/prestigio.py"""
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
    reac = lambda q="{t:20,s:'tO',c:true}": J("reacoesDoPrestigio(fichaAberta(),calcula(fichaAberta()),%s,9,'cortante').map(o=>o.n)" % q)
    criatura = lambda marca: J("[...MAPA.toks.values()].filter(t=>(t.dados||{}).%s).map(t=>[t.id,+t.dados.ca,+t.dados.max])" % marca)
    limpa = lambda: E(G, "[...MAPA.toks.values()].filter(t=>!['tA','tO','tG','tB'].includes(t.id)).forEach(t=>MAPA.toks.delete(t.id))")

    arma = lambda n: next((a for a in J("(()=>{sincronizaArmasDosLivros(fichaAberta());return fichaAberta().armas})()") if n in a['nome']), None)
    MAN = lambda postura='': {'k': [], 'pre': '', 'post': postura}
    def P2(prest, n, base='guerreiro', nb=10, postura=''):
        ficha([{'c': base, 'n': nb, 'sk': ''}] + ([{'c': prest, 'n': n, 'sk': ''}] if n else []), sis='2024', man=MAN(postura))
    def serve(nome, alvos=()):
        vez(); E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));mudaFicha(f=>{f.pet=['%s'];f.res.petiscos=0});act.petuse({dataset:{v:'%s'}})})()" % (json.dumps(list(alvos)), nome, nome)); W(700)

    # ---- petiscos: agem em quem recebe
    N('cozinheiro', 5, 'cz_sous'); serve('Pimenta Ardida', ['tB']); e = ef('tB', 'Pimenta')
    ok('Pimenta Ardida no aliado: resistência a fogo e imune a agarrado', e and e['res'] == 'fogo' and e['ic'] == 'agarrado', e)
    ok('gasta um petisco e, tocando, só a ação bônus do Sous Chef', gastos('petiscos') == 1 and not E(P, "economiaDe(MAPA.toks.get('tA')).ac"))
    N('cozinheiro', 6, 'cz_sous'); a = hp('tB'); serve('Cristais de Açúcar', ['tB'])
    ok('Cristais de Açúcar: +3 m no 5º, e o Molho Secreto cura CON', (ef('tB', 'Cristais') or {}).get('vp') == 3 and hp('tB') - a == 3, [efs('tB'), hp('tB') - a])
    serve('Sucos Revigorantes'); ok('sem ninguém marcado, você come', temp() >= 1)
    serve('Pão Duro', ['tO']); x = sv('Pão Duro'); ok('Pão Duro no inimigo: FOR, metade', x and x['at'] == 'for' and x['dano']['metade'] and x['ef']['aa'] == -1, x)
    serve('Gelo com Sabor', ['tG']); ok('inimigo longe: avisa e não gasta', gastos('petiscos') == 0 and not sv('Gelo com Sabor'))
    N('cozinheiro', 7, 'cz_mestrecuca'); serve('Sais de Fogo', ['tO']); x = sv('Sais de Fogo'); ok('Sais de Fogo: 4d6, DES', x and x['dano']['expr'] == '4d6' and x['at'] == 'des', x)
    serve('Papa Gordurosa', ['tO']); x = sv('Papa'); ok('Papa Gordurosa: contido, repete CON', x and x['cond'] == ['contido'] and x['ef']['rep']['at'] == 'con', x)
    N('cozinheiro', 17, 'cz_sargento'); serve('Brotos Fedorentos')
    ok('Brotos Fedorentos: duas imunidades, com a ação bônus do Sargento', sorted(x.get('ic') for x in efs('tA') if 'Brotos' in x['n']) == ['amedrontado', 'enfeiticado'] and not E(P, "economiaDe(MAPA.toks.get('tA')).ac"), efs('tA'))
    serve('Café Tremulante'); ok('Café Tremulante: cair deixa com 1 PV', (ef('tA', 'Café') or {}).get('dw') == 1)
    serve('Ovos de Aranha'); ok('petisco sem efeito em números continua com o texto', gastos('petiscos') == 1)
    ok('todo petisco ligado existe no catálogo', J("Object.keys(PETISCOS_NA_MESA).filter(n=>!COZ.PET.some(p=>p[0]===n))") == [])

    # ---- Cozinheiro: botões
    N('cozinheiro', 14, 'cz_sargento')
    usa('arroto', ['tO']); x = sv('Arroto'); ok('Arroto Sonoro: SAB', x and x['at'] == 'sab' and x['ef']['due'], x)
    for _ in range(3): vez(); usa('arroto', ['tO'])
    ok('Arroto Sonoro: CON vezes por descanso longo', E(P, 'fichaAberta().res.up_arroto') == 3); E(P, 'act.longo()'); W(500); ok('o descanso longo devolve', not E(P, '+(fichaAberta().res.up_arroto||0)'))
    usa_com('refrotunda', 'derruba', ['tO']); x = sv('Rotunda'); ok('Reflexão Rotunda: DES ou cai', x and x['cond'] == ['caido'], x)
    N('cozinheiro', 14, 'cz_cervejeiro'); usa('intoxica', ['tB']); e = ef('tB', 'Intoxicado'); ok('Intoxicado: +3 m, resiste a concussão, + CON no dano', e and e['vp'] == 3 and e['res'] == 'concussão' and e['dm'] == '+3', e)
    N('cozinheiro', 10, 'cz_amassador'); ok('Bolsa de Combate entra nos ataques', (arma('Bolsa') or {}).get('dado') == '1d12')
    N('cozinheiro', 10, 'cz_mestrecuca'); usa('fedor', ['tO']); ok('Fedor Horroroso: −1d4', (ef('tO', 'Fedor') or {}).get('ds') == '-1d4')

    # ---- Adepto e Místico
    N('adepto', 14, 'tb_lamina', man=MAN('Postura Punitiva')); d = danos(); ok('Lâmina de Guerra: Ardor, Astúcia, Maestria e a postura', {'ardor', 'astuciabat', 'maestriabat', 'punitiva'} <= set(d) and d['punitiva']['sempre'], list(d))
    N('adepto', 6, 'tb_sabio', man=MAN('Passo do Vento')); ok('Golpe Criterioso: +1d4 no ataque', danos().get('criterioso', {}).get('hitD') == '1d4'); usa_com('posturadef', 'des'); ok('Postura Defensiva', (ef('tA', 'Postura Defensiva') or {}).get('tp') == 'des')
    N('mistico', 6, 'mi_imortal'); ok('Aumento de Saúde na reação', reac('null') == ['Aumento de Saúde'], reac('null'))
    N('mistico', 14, 'mi_wujen'); E(P, "mudaFicha(f=>{f.resX='cortante'})"); ok('Domínio Elemental: num tipo a que já resiste', reac('null') == ['Domínio Elemental'], reac('null')); E(P, "mudaFicha(f=>{f.resX=''})"); ok('sem resistência, não aparece', reac('null') == [])
    N('mistico', 14, 'mi_nomade'); usa('viagemsem'); ok('Viagem sem Esforço: 9 m', tele() == 9)

    # ---- Nove Espadas
    P2('rubi', 10, 'clerigo', 5); E(P, 'mudaFicha(f=>{f.res.manobras=2})'); usa('recdivinarubi'); ok('Recuperação Divina: canal vira manobra', gastos('manobras') == 1 and gastos('canal_c') == 1)
    d = danos()['furiadiv']; ok('Fúria Divina: +1d10 com vantagem', d['e'] == '1d10' and d['gasta'] == 'canal_c'); usa_com('impulsodiv', 're'); ok('Impulso Divino', gastos('canal_c') == 2)
    P2('tempestade', 10, postura='Postura Punitiva'); usa('ventosang', ['tO']); ok('Vento Sangrento: ataques e uma manobra', E(P, "economiaDe(MAPA.toks.get('tA')).atq") >= 1 and gastos('manobras') == 1)
    usa('chuvasangue', ['tO']); usa('chuvasangue', ['tO']); ok('Chuva de Sangue acumula', ((ef('tO', 'Chuva') or {}).get('per') or {}).get('e') == '2', efs('tO')); E(P, "mudaFicha(f=>{f.man.post=''})"); ok('sem a postura, o botão some', not tem_botao('chuvasangue'))
    P2('eterna', 9); usa('treinoeterno'); ok('Treinamento Eterno: + INT', (ef('tA', 'Treinamento') or {}).get('da') == '+3'); usa('guialamina'); W(600); c = criatura('guiaDe'); ok('Guia da Lâmina: CA 15 e metade dos PV', c and c[0][1:] == [15, conta('pv') // 2], c); limpa(); ok('Esquiva Guiada', reac() == ['Esquiva Sobrenatural Guiada'], reac())
    P2('fenix', 10, 'mago'); usa_com('colerarc', '3'); e = ef('tA', 'Cólera'); ok('Cólera Arcana: vantagem e 3d8, gasta o espaço', e and e['aa'] == 1 and e['dm'] == '+3d8' and E(P, 'fichaAberta().slots[3]') == 1, e)
    usa_com('passarofogo', '2'); usa('passarofere', ['tO']); a = hp('tO'); ok('Pássaro de Fogo: 2d4 na aura', 2 <= 60 - a <= 8); vez(); usa('imolacao'); ok('Imolação: 10d6', hp('tO') <= a - 10)
    P2('garra', 5); usa('bestial'); ok('Transformação Bestial: garras e Dilacerar', (arma('Garras bestiais') or {}).get('dado') == '1d4' and 'dilacerar' in danos()); E(P, 'act.curto()'); W(400); ok('acaba no descanso', 'dilacerar' not in danos())
    P2('solsombrio', 10); acertou = False
    for _ in range(12):
        E(P, 'mudaFicha(f=>{f.res={}})'); usa('toquesol', ['tO', 'tB'])
        if hp('tO') < 60: acertou = True; break
    ok('Toque do Sol Sombrio: fere e cura o aliado no mesmo valor', acertou and hp('tB') == 10 + 60 - hp('tO'), [hp('tO'), hp('tB')]); usa('luzescuridao', ['tO']); x = sv('Luz Dentro'); ok('Luz Dentro da Escuridão: CON ou cego', x and x['cond'] == ['cego'], x)
    P2('sentinela', 5); usa('dragaopedra', ['tO']); x = sv('Dragão de Pedra'); ok('Despertar o Dragão: 12d6 e cai', x and x['dano']['expr'] == '12d6' and x['cond'] == ['caido'], x); usa('colisao', ['tO']); ok('Colisão: DES CD 15', (sv('Colisão') or {}).get('cd') == 15)

    # ---- épicas
    P2('burilado', 0); a = [conta('ca'), conta('desl')]; P2('burilado', 3); ok('Burilado: +3 na CA, +3 m e Membros de Aço 1d12', [conta('ca') - a[0], conta('desl') - a[1]] == [3, 3] and arma('Membros')['dado'] == '1d12', [a, conta('ca'), conta('desl')])
    fere = lambda tipo: (pv(50), E(P, "danoNaFicha(MAPA.toks.get('tA'),10,'%s','Orc',false,false,{s:'tO'})" % tipo), W(500), pv())[-1]
    r = [fere('cortante'), fere('fogo')]; ok('Endurecido: −3 só no dano físico', r == [43, 40], r)
    P2('escolhido', 3, 'ladino'); d = danos(); ok('Escolhido: Ataque Furtivo 3d6 e Ressonância 8d6', d['furtivoesc']['e'] == '3d6' and d['ressonancia']['e'] == '8d6', d); a = conta('ca'); usa_com('mantra', 'ca'); ok('mantra de CA', conta('ca') - a == 1); usa_com('mantra', 'dano'); ok('mantra de dano', 'mantradano' in danos() and conta('ca') == a)
    P2('guerramorfo', 3); usa_com('morfica', 'garras'); ok('garras mórficas +2', (arma('Garras mórficas') or {}).get('bonus') == 2 and gastos('Pontos de Transformação') == 1); pv(10); vez(); usa('curamorfica'); ok('Cura Mórfica: 20 PV', pv() == 30, pv())
    P2('acolito', 1); usa('sugestaodiab', ['tO']); ok('Sugestão Diabólica', (sv('Sugestão') or {}).get('cond') == ['enfeiticado'])

    N('guerreiro', 20, 'campeao'); ok('quem não tem essas classes não ganha nada', not any(tem_botao(i) for i in ('temperos', 'mantra', 'bestial', 'viagemsem', 'clarezabat')))
    r = J("""(()=>{const L=[];const f0=clone(fichaAberta());const N=['adepto','cozinheiro','mistico',...Object.keys(CLASSES).filter(c=>CLASSES[c].prest)];for(const c of N)for(const sk of ['',...Object.keys(REGRAS_DND.SUB[c]||{})]){const f={...clone(f0),sis:/14_/.test(sk)?'2014':'2024',man:{k:[],pre:'',post:'Postura Punitiva'},classes:[{c:'clerigo',n:5,sk:''},{c,n:CLASSES[c].max||20,sk}],res:{}};for(const a of ACOES_DOS_LIVROS)if(a.recurso&&a.quando(f)&&!recursoDaAcao(f,a,calcula(f)))L.push(a.id+' '+c+' '+sk)}return [...new Set(L)]})()""")
    ok('toda ação que gasta um recurso encontra esse recurso', not r, r)
    r = J('(()=>{const L=ACOES_DOS_LIVROS.map(a=>a.id);return [L.filter((x,i)=>L.indexOf(x)!==i),L.filter(x=>!PASSOS_DOS_LIVROS[x])]})()'); ok('nenhum nome de botão repetido e todos têm o que fazer', r == [[], []], r)
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
