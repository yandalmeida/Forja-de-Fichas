"""Livros extras (bloco K): Costa da Espada, Ravenloft, Novos Arquétipos e espécies de Volo e Mordenkainen, numa mesa simulada
(mestre e jogadora em dois navegadores). Uso: python testes/livros_extras.py"""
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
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
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},conc:'',magias:[],armas:[],sit:{}},x);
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

    # ---- a chave da subclasse vale nas duas edições
    for sis, sk in (('2014', 'scag14_longamorte'), ('2014', 'scag_longamorte'), ('2024', 'scag_longamorte')):
        ficha(um('monge', 6, sk), sis=sis)
        ok(f'{sis} {sk}: botão Hora da Colheita', 'data-v="colheita"' in botoes())
    ficha(um('monge', 6, 'mao'))
    ok('outro monge: nada da Longa Morte', 'data-v="colheita"' not in botoes() and 'data-v="longamorte"' not in botoes())

    # ---- Costa da Espada: monge da Longa Morte
    ficha(um('monge', 17, 'scag14_longamorte'))
    usa('colheita'); x = sv('Hora da Colheita')
    ok('Hora da Colheita: SAB para os inimigos a até 9 m, sem o aliado', x and sorted(x['alvos']) == ['tG', 'tO'] and x['at'] == 'sab' and x['cd'] == 17, x)
    ok('gastou a ação', E(P, "+economiaDe(MAPA.toks.get('tA')).ac") == 1)
    ficha(um('monge', 17, 'scag14_longamorte')); usa('longamorte', ['tO'])
    ok('Toque da Longa Morte pergunta os pontos (1 a 10)', P.locator('#modalroot [data-a=livroacao]').count() == 10)
    P.locator('#modalroot [data-a=livroacao][data-q="3"]').click(); W(700); x = sv('Longa Morte')
    ok('3 pontos: CON ou 6d10 necrótico; gasta 3 de ki', x and x['at'] == 'con' and '6d10' in json.dumps(x) and E(P, "fichaAberta().res.ki") == 3, x)
    r = J("(()=>{const f=clone(fichaAberta());f.res={};const q=quedaSegura(f,calcula(f));return [q,f.res.ki]})()")
    ok('Domínio da Morte: gasta 1 ki e fica com 1 PV', r[0]['hp'] == 1 and r[1] == 1, r)
    E(P, "abateRecebe({u:usuarioLogado.id,n:'Orc',x:385,y:315,tam:1})"); W(500)
    ok('Toque da Morte: SAB + nível em PV temporários', temp() == 20, temp())
    E(P, "mudaFicha(f=>{f.pv.temp=0});abateRecebe({u:usuarioLogado.id,n:'Goblin',x:735,y:315,tam:1})"); W(500)
    ok('quem cai longe não dá PV temporários', temp() == 0, temp())

    # ---- Coroa
    ficha(um('paladino', 20, 'scag14_coroa')); usa('mare')
    ok('Virar a Maré: cura só quem está com metade dos PV ou menos', 14 <= hp('tB') <= 19 and E(P, "fichaAberta().res.canal_p") == 1, hp('tB'))
    ficha(um('paladino', 20, 'scag14_coroa')); usa('desafio', ['tO']); x = sv('Desafio')
    ok('Desafio do Campeão: SAB para o marcado', x and x['alvos'] == ['tO'] and x['cd'] == 17, x)
    ficha(um('paladino', 20, 'scag14_coroa')); usa('exaltado'); e = ef('tA', 'Campeão Exaltado')
    ok('Campeão Exaltado: resistência a dano físico', e and 'cortante' in e['res'], e)
    ok('e vantagem em SAB para a aliada e o aliado, não para o orc', J("['tA','tB','tO'].map(i=>vantagemDosLivrosNaSalvaguarda(MAPA.toks.get(i),'sab',[]))") == ['Campeão Exaltado', 'Campeão Exaltado', ''])
    ok('Propósito Inabalável só contra paralisado e atordoado', J("[['paralisado'],['caido']].map(c=>vantagemDosLivrosNaSalvaguarda(MAPA.toks.get('tA'),'con',c))") == ['Propósito Inabalável', ''])

    # ---- Domínio Arcano, Imortal
    ficha(um('clerigo', 8, 'scag14_arcano')); usa('abjuracao', ['tO']); x = sv('Abjuração')
    ok('Abjuração Arcana: SAB para um alvo, gasta Canalizar', x and x['alvos'] == ['tO'] and E(P, "fichaAberta().res.canal_c") == 1, x)
    dano = lambda nv, cls: E(P, "danoDosLivrosNaMagia(fichaAberta(),calcula(fichaAberta()),{nv:%d},{cls:'%s'})" % (nv, cls))
    ok('Conjuração Potente: + SAB só em truque de clérigo', [dano(0, 'clerigo'), dano(1, 'clerigo'), dano(0, 'mago')] == ['+3', '', ''], dano(0, 'clerigo'))
    ficha(um('bruxo', 14, 'scag14_imortal')); E(P, "mudaFicha(f=>{f.pv.atual=10})"); W(300); usa('indestrutivel')
    ok('Vida Indestrutível: 1d8 + nível de bruxo', 25 <= E(P, "fichaAberta().pv.atual") <= 32, E(P, "fichaAberta().pv.atual"))
    a = E(P, "fichaAberta().pv.atual"); usa('indestrutivel')
    ok('sem usos: não cura de novo', E(P, "fichaAberta().pv.atual") == a)

    # ---- Furioso de Batalha
    ficha(um('barbaro', 14, 'scag14_batalha')); E(P, "sincronizaArmasDosLivros(fichaAberta());act.dxtog({dataset:{v:'furia'}})"); W(700)
    ok('Armadura de Batalha: espinhos 1d4 na lista de ataques', J("fichaAberta().armas.filter(a=>a.livro).map(a=>a.dado)") == ['1d4'])
    e = ef('tA', 'Retaliação Espinhosa')
    ok('Retaliação Espinhosa: 3 perfurante enquanto a fúria durar', e and e['ret'] == '3', [e, J("fichaAberta().dmgX")])
    ok('Investida Furiosa aparece em fúria', 'data-v="furiosadisp"' in botoes())
    usa('furiosadisp')
    ok('e dobra o movimento com a ação bônus', E(P, "+economiaDe(MAPA.toks.get('tA')).dx") == 1, E(P, "economiaDe(MAPA.toks.get('tA'))"))
    E(P, "act.dxtog({dataset:{v:'descuid'}})"); W(600)
    ok('Abandono Imprudente: CON em PV temporários', temp() == 3, temp())
    E(P, "act.dxtog({dataset:{v:'furia'}})"); W(700)
    ok('sair da fúria tira a Retaliação', not ef('tA', 'Retaliação Espinhosa'))
    ficha(um('barbaro', 14, 'scag14_batalha')); E(P, "mudaFicha(f=>{f.classes[0].sk='phb14_furioso'});sincronizaArmasDosLivros(fichaAberta())"); W(300)
    ok('trocou de subclasse: espinhos saem', J("fichaAberta().armas.filter(a=>a.livro).length") == 0)

    # ---- Dragão Púrpura
    ficha(um('guerreiro', 10, 'scag14_purpura')); E(P, "act.resroll({dataset:{r:'folego',k:'1d10+10',l:'Retomar o Fôlego'}})"); W(900)
    ok('Grito de Batalha: o Retomar o Fôlego cura o aliado ferido', hp('tB') == 20, hp('tB'))

    # ---- Ravenloft: Espíritos e Morto-Vivo
    ficha(um('bardo', 6, 'vrgr14_espiritos')); usa('conto'); c = J("fichaAberta().conto||null")
    ok('Contos do Além: guarda um conto do dado de Inspiração (d8 no 6º)', c and 1 <= c['n'] <= 8 and c['d'] == 8 and E(P, "fichaAberta().res.insp") == 1, c)
    ok('botão Contar com o nome do conto', 'Contar: ' in botoes())
    def conto(n, alvos=(), d=8):
        ficha(um('bardo', 6, 'vrgr14_espiritos')); E(P, "mudaFicha(f=>{f.conto={n:%d,d:%d}})" % (n, d)); W(200); usa('contar', alvos); W(400)
    conto(5, ['tB']); e = ef('tB', 'Vingador')
    ok('Vingador: quem acertar sofre 1d8 de energia', e and e['ret'] == '1d8' and e['rtp'] == 'energia', e)
    ok('o conto some depois de contado', not J("fichaAberta().conto||null"))
    conto(9, ['tO'], 12); x = sv('Brutamontes')
    ok('Brutamontes: FOR ou 3d12 trovejante e caído', x and x['at'] == 'for' and '3d12' in json.dumps(x) and 'trovejante' in json.dumps(x, ensure_ascii=False), x)
    conto(11, ['tB'], 12)
    ok('Anjo: cura 2d12 + CAR', 15 <= hp('tB') <= 37, hp('tB'))
    conto(7)
    ok('conto de ataque sem alvo marcado: avisa e não gasta', J("fichaAberta().conto||null") == {'n': 7, 'd': 8})
    erros0 = len(errs)
    for n in range(1, 13): conto(n, ['tO'] if n in (2, 7, 9, 10, 12) else ['tA'], 12)
    ok('os 12 contos rodam sem erro e são gastos', len(errs) == erros0 and not J("fichaAberta().conto||null"), errs)
    ok('Foco Espiritual: +1d6 nas magias de bardo', dano(1, 'bardo') == '+1d6', dano(1, 'bardo'))
    ficha(um('bardo', 14, 'vrgr14_espiritos')); usa('conto')
    ok('14º: escolhe entre os contos rolados', P.locator('#modalroot [data-a=livroconto]').count() >= 2)
    P.locator('#modalroot [data-a=livroconto]').first.click(); W(300)
    ok('e guarda o escolhido', bool(J("fichaAberta().conto||null")))

    ficha(um('bruxo', 10, 'vrgr14_mortovivo')); usa('pavor')
    ok('Forma do Pavor: 1d10 + nível em PV temporários', 11 <= temp() <= 20 and ef('tA', 'Forma do Pavor'), temp())
    E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{}}})"); W(1500); x = sv('Forma do Pavor')
    ok('o primeiro acertado do turno faz SAB', x and x['alvos'] == ['tO'], x)
    E(P, "depoisDoDanoDosLivros({alvos:['tG'],atq:{tG:{}}})"); W(1300)
    L = [y['alvos'] for y in svs() if 'Forma do Pavor' in str(y)]
    ok('só uma vez por turno', ['tG'] not in L, L)
    r = J("(()=>{const f=minhaFicha();const q=quedaSegura(f,calcula(f));salvaFicha(f);return q})()"); W(1600)
    ok('Casca Necrótica: fica com 1 PV e fere os inimigos a até 9 m', r['hp'] == 1 and hp('tO') <= 48 and hp('tG') <= 48 and hp('tB') == 10, [r, hp('tO'), hp('tG'), hp('tB')])
    ok('e dá 1 nível de exaustão', 'exausto' in J("condicoesDe(MAPA.toks.get('tA'))"))

    # ---- espécies
    luta = um('guerreiro', 5, 'phb14_campeao')
    ficha(luta, 'aasimar_caido'); usa('transforma'); d = danos().get('aasimar')
    ok('Mortalha Necrótica: + nível de dano necrótico, 1×/turno', d and d['e'] == '5' and d['tp'] == 'necrótico', d)
    x = sv('Mortalha')
    ok('e CAR ou amedrontado para inimigos a até 3 m', x and x['alvos'] == ['tO'] and x['at'] == 'car', x)
    ficha(luta, 'aasimar_flagelo'); usa('transforma'); a = E(P, "fichaAberta().pv.atual"); E(P, "danoNoFimDoMeuTurno('ie-S-ana')"); W(700)
    ok('Consumo Radiante: metade do nível em você e em quem está a 3 m', hp('tO') == 57 and hp('tG') == 60, [hp('tO'), hp('tG')])
    ok('Alma/Consumo/Mortalha só no 3º nível', J("[2,3].map(n=>!!transformacaoDoAasimar({...fichaAberta(),classes:[{c:'guerreiro',n}]}))") == [False, True])
    ficha(luta, 'shadar_kai'); usa('rainha'); e = ef('tA', 'Rainha Corvo')
    ok('Bênção da Rainha Corvo: teletransporte de 9 m e resistência a tudo', e and e['res'] == 'todos' and E(P, "MAPA.tele&&MAPA.tele.alcance") == 9, e)
    E(P, "MAPA.tele=null")
    ficha(um('guerreiro', 5, 'campeao'), 'kobold', '2024'); usa('draconiano')
    ok('Grito Draconiano: vantagem contra o inimigo a até 3 m, não contra o distante', ef('tO', 'Grito Draconiano') and not ef('tG', 'Grito Draconiano'))
    ok('a vantagem entra na conta do ataque', 'Grito Draconiano' in json.dumps(J("vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),{t:'cac',n:1.5})"), ensure_ascii=False), J("vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),{t:'cac',n:1.5})"))
    ficha(luta, 'firbolg'); usa('oculto')
    ok('Passo Oculto: invisível até atacar', 'invisivel' in J("condicoesDe(MAPA.toks.get('tA'))"))
    ficha(luta, 'povo_lagarto'); usa('mandibulas')
    ok('Mandíbulas Famintas: proficiência em PV temporários', temp() == 3, temp())
    ficha(luta, 'tabaxi'); usa('felina')
    ok('Agilidade Felina: deslocamento dobrado', (ef('tA', 'Agilidade Felina') or {}).get('vel') == 2)
    ficha(luta, 'orc14'); usa('agressivo')
    ok('Agressivo: mais um deslocamento com a ação bônus', E(P, "+economiaDe(MAPA.toks.get('tA')).dx") == 1)
    ficha(luta, 'bugbear'); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')")
    ok('Ataque Surpresa: +2d6 em quem ainda não agiu na 1ª rodada', danos().get('surpresa', {}).get('e') == '2d6', list(danos()))
    r = J("""(()=>{const f={...fichaAberta(),especie:'hobgoblin',res:{}},c=calcula(f);return [salvarAsAparencias(f,c,{tot:14,cd:15}),salvarAsAparencias(f,c,{tot:9,cd:15})]})()""")
    ok('Salvar as Aparências: +1 por aliado, só se bastar', r[0] and r[0]['soma'] == '1' and not r[1], r)

    # ---- Plane Shift: Naga (Amonkhet) e Sirena (Ixalan)
    ficha(luta, 'naga')
    r = J("[armasDosLivros(fichaAberta()).map(a=>a.nome+a.dado),especieDe(fichaAberta()).a,!!condicaoImunidadeFicha(fichaAberta()).envenenado,defesasDaFicha(fichaAberta()).some(d=>d.tp==='imu'&&d.t.includes('veneno'))]")
    ok('Naga: mordida, constrição, +2 CON, +1 INT e imune a veneno', r == [['Mordida1d4', 'Constrição1d6'], {'con': 2, 'int': 1}, True, True], r)
    usa('impulsonaga'); ok('Impulso Veloz: +1,5 m', (ef('tA', 'Impulso Veloz') or {}).get('vp') == 1.5, efs('tA'))
    usa('venenonaga', ['tO']); x = sv('Mordida da Naga'); cd = E(P, "8+calcula(fichaAberta()).pb+calcula(fichaAberta()).m.con")
    ok('Mordida: CON ou 1d4 de veneno, sem metade', x and x['at'] == 'con' and x['cd'] == cd and x['dano']['expr'] == '1d4' and not x['dano']['metade'], x)
    usa('constricao', ['tG']); ok('Constrição só a até 1,5 m', not ef('tG', 'Constrição'))
    usa('constricao', ['tO']); e = ef('tO', 'Constrição')
    ok('Constrição: agarrado e contido, com CD de FOR para escapar', e and set(e['cond']) == {'agarrado', 'contido'} and e['esc'] == E(P, "8+calcula(fichaAberta()).pb+calcula(fichaAberta()).m.for"), e)
    E(P, "salvaDadosDoToken(MAPA.toks.get('tG'),{hp:60})"); r = E(P, "PASSOS_DOS_LIVROS.constricao.impede({eu:MAPA.toks.get('tA')})")
    ok('prende um alvo por vez', 'já está' in (r or ''), r)
    ficha(luta, 'siren')
    r = J("[especieDe(fichaAberta()).m,movimentoDe(fichaAberta()).voo,especieDe(fichaAberta()).a,tracosDe(fichaAberta()).mag.map(m=>[m.n,!!MAGIAS_DND.porNome[m.n.toLowerCase()]])]")
    ok('Sirena: 7,5 m, voo de 9 m, +2 CAR e o truque Amizade do catálogo', r == [7.5, 9, {'car': 2}, [['Amizade', True]]], r)
    r = J("['2014','2024'].map(sis=>['naga','siren'].map(k=>{const v=especiesDaEdicao({sis})[k],f={sis,packs:[]};return [!!v,seloDe(v.pk),especieLiberada(f,v),especieLiberada({sis,packs:[v.pk]},v)]}))")
    ok('nas duas edições, com o selo de teste, e só com o livro ligado', r == [[[True, 'ua', False, True]] * 2] * 2, r)

    # ---- as duas versões oficiais da mesma raça: 2014 (livro original) e 2024 (Mordenkainen Presents)
    ficha(luta, 'kobold'); usa('draconiano'); ok('kobold de 2014 não tem o Grito', not ef('tO', 'Grito Draconiano'))
    usa('rastejar'); e = ef('tO', 'Rastejar e Implorar'); ok('kobold de 2014: Rastejar dá vantagem contra quem está a até 3 m', e and e.get('ac') == 1 and not ef('tG', 'Rastejar e Implorar'), efs('tO'))
    mat = lambda alvo: 'Táticas de Matilha' in J("vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('%s'),{t:'cac',n:1.5}).v" % alvo)
    ok('Táticas de Matilha: com aliado a 1,5 m do alvo, e só aí', mat('tO') and not mat('tG'), [mat('tO'), mat('tG')])
    ficha(um('guerreiro', 5, 'campeao'), 'kobold', '2024'); ok('kobold de 2024 não tem a Matilha', not mat('tO'))
    dupla = lambda e: J("['2014','2024'].map(sis=>{const f={...fichaAberta(),sis,especie:'%s',classes:[{c:'guerreiro',n:5,sk:''}],espEsc:'',res:{}},c=calcula(f),x=especieDe(f);return {m:x.m,mov:movimentoDe(f),ex:(x.ex||{}).k||0,sk:x.sk||[],arma:armasDosLivros(f).map(a=>a.dado),rec:recursosDaFicha(f,c).filter(r=>/espécie/.test(r.n)).map(r=>[r.n.replace(' (espécie)',''),r.max,r.rest]),pb:c.pb,def:defesasDaFicha(f).filter(d=>d.on).map(d=>d.tp+':'+d.t.join())}})" % e)
    v, n = dupla('aarakocra'); ok('Aarakocra: voa 15 m e garra 1d4 em 2014; 9 m e 1d6 em 2024', [v['m'], v['mov'].get('voo'), v['arma'], n['m'], n['mov'].get('voo'), n['arma']] == [7.5, 15, ['1d4'], 9, 9, ['1d6']], [v, n])
    v, n = dupla('tabaxi'); ok('Tabaxi: garra e escalada de cada versão, com as perícias em 2024', [v['arma'], v['mov'].get('escal'), n['arma'], n['mov'].get('escal'), n['ex']] == [['1d4'], 6, ['1d6'], 9, 2], [v, n])
    v, n = dupla('goblin'); ok('Goblin: Fúria 1×/descanso curto em 2014', v['rec'] == [['Fúria dos Pequenos', 1, 'curto']] and n['rec'] == [['Fúria dos Pequenos', 3, 'longo']], [v['rec'], n['rec']])
    r = J("['2014','2024'].map(sis=>{const f={...fichaAberta(),sis,especie:'goblin',res:{}};return danosExtras(f,calcula(f)).find(x=>x.id==='furiapeq').e})"); ok('Fúria dos Pequenos: nível em 2014, proficiência em 2024', r == ['5', '3'], r)
    v, n = dupla('eladrin'); ok('Eladrin: Passo Feérico 1×/curto em 2014, proficiência/longo em 2024', [v['rec'][0][1:], n['rec'][0][1:]] == [[1, 'curto'], [3, 'longo']], [v['rec'], n['rec']])
    v, n = dupla('shadar_kai'); ok('Shadar-kai: Bênção 1×/longo em 2014', [v['rec'][0][1], n['rec'][0][1]] == [1, 3], [v['rec'], n['rec']])
    v, n = dupla('yuanti'); ok('Yuan-ti: imune a veneno em 2014, resistente em 2024', any('imu' in d and 'veneno' in d for d in v['def']) and not any('imu' in d for d in n['def']) and any('res' in d and 'veneno' in d for d in n['def']), [v['def'], n['def']])
    v, n = dupla('orc14'); ok('Orc de Volo: duas perícias à escolha e sem penalidade de INT', v['ex'] == 2 and v['sk'] == [] and J("PHB_2014.RACAS.orc14.a") == {'for': 2, 'con': 1}, v)
    r = J("[TRACOS.centauro.nat[0].dado,TRACOS.centauro_14.nat[0].dado,PHB_2014.RACAS.transmorfo_besta.sk.includes('perc'),PHB_2014.RACAS.kobold.a]"); ok('Centauro 1d6/1d4, Transmorfo com Percepção, Kobold sem -2 em FOR', r == ['1d6', '1d4', True, {'des': 2}], r)
    r = J("[['for','con'],['for','con','sab'],['for']].map(re=>bonusRaca({sis:'2014',especie:'dhampir',re}))"); ok('raças flexíveis: +2/+1 com dois atributos, +1 em cada com três', r == [{'for': 2, 'con': 1}, {'for': 1, 'con': 1, 'sab': 1}, {'for': 2}], r)
    ficha(luta, 'povo_lagarto'); E(P, "mudaFicha(f=>{f.attr.con=12})"); usa('mandibulas'); ok('Mandíbulas de 2014: PV temporários = CON', temp() == 1, temp())

    # tortle, sátiro e minotauro: a versão de 2024 também é diferente
    v, n = dupla('tortuga'); ok('Tortle: garra 1d4 e Sobrevivência em 2014; 1d6 e uma perícia à escolha em 2024', [J("TRACOS.tortuga_14.nat[0].dado"), v['sk'], J("TRACOS.tortuga.nat[0].dado"), n['ex']] == ['1d4', ['sobr'], '1d6', 1], [v, n])
    v, n = dupla('satiro'); ok('Sátiro: chifrada 1d4 em 2014 e 1d6 em 2024, com as duas perícias', [J("TRACOS.satiro_14.nat[0].dado"), v['sk'], J("TRACOS.satiro.nat[0].dado"), n['ex']] == ['1d4', ['atua', 'pers'], '1d6', 2], [v, n])
    v, n = dupla('minotauro'); ok('Minotauro: Presença Imponente só em 2014, Memória do Labirinto em 2024', v['ex'] == 1 and n['ex'] == 0 and J("[TRACOS.minotauro_14,TRACOS.minotauro].map(t=>t.tr.map(x=>x[0]).pop())") == ['Presença Imponente', 'Memória do Labirinto'], [v, n])
    # duração, no próprio turno: rest 1 = acaba no fim deste turno; 2 = no fim do próximo
    ficha(luta, 'kobold'); usa('rastejar'); r = [(ef('tO', 'Rastejar e Implorar') or {}).get('rest')]
    ficha(luta, 'tabaxi'); usa('felina'); r.append((ef('tA', 'Agilidade Felina') or {}).get('rest')); ficha(luta, 'naga'); usa('impulsonaga'); r.append((ef('tA', 'Impulso Veloz') or {}).get('rest'))
    ok('Rastejar vai até o fim do próximo turno; Agilidade Felina e Impulso Veloz, só este', r == [2, 1, 1], [r, J("ehAVezDoToken(MAPA.toks.get('tA'))")])

    # ---- raças conferidas com o wikidot (25/12): Plane Shift, Mordenkainen, Wildemount, Costa da Espada e UA
    pv = lambda e, n, **x: J("(()=>{const f={...fichaAberta(),especie:'%s',classes:[{c:'guerreiro',n:%d,sk:''}]};return calcula(f).pv})()" % (e, n))
    ficha(luta, 'humano'); base1, base5 = pv('humano', 1), pv('humano', 5)
    r = [pv('humano_stensia', 5) - base5, pv('anao_kaladesh', 5) - base5, pv('tiefling_abissal', 1) - base1, pv('tiefling_abissal', 5) - base5, pv('elfo_alto', 5) - base5]
    # as raças têm bônus de CON diferentes: humano +1, stensia +1, kaladesh +2, abissal +1, alto elfo 0; todos partem de 16
    r2 = J("['humano','humano_stensia','anao_kaladesh','tiefling_abissal','elfo_alto'].map(e=>calcula({...fichaAberta(),especie:e}).m.con)")
    ok('PV por nível: Stensia +2, Kaladesh +1, abissal metade do nível (mínimo 1)', [r[0] - 5 * (r2[1] - r2[0]), r[1] - 5 * (r2[2] - r2[0]), r[2] - (r2[3] - r2[0]), r[3] - 5 * (r2[3] - r2[0]), r[4] - 5 * (r2[4] - r2[0])] == [10, 5, 1, 2, 0], [r, r2])
    ca = lambda e: J("calcula({...fichaAberta(),especie:'%s',defVest:'',defEsc:'',itens:[],defesa:[],armadura:'nenhuma',escudo:false}).ca-calcula({...fichaAberta(),especie:'%s'}).m.des" % (e, e))
    ok('CA sem armadura: Glitchling 14, Goblin de Zendikar 11, humano 10', [ca('glitchling'), ca('goblin_zendikar'), ca('humano')] == [14, 11, 10], [ca('glitchling'), ca('goblin_zendikar'), ca('humano')])
    r = J("['kor','halfling_lotusden','humano'].map(e=>temSorteDoHalfling({...fichaAberta(),especie:e}))"); ok('Kor e Lotusden têm a sorte (1 natural rola de novo)', r == [True, True, False], r)
    r = J("[['orc_ixalan','meio_orc','humano'].map(e=>extrasDoAtaque({...fichaAberta(),especie:e},{nome:'Machado',dado:'1d12',flag:'',attr:'for'},calcula(fichaAberta()),{dmg:'1d12+3',a:'for'}).cx||'')]") if E(P, "typeof extrasDoAtaque==='function'") else None
    ok('Orc de Ixalan: dado extra no crítico, como o meio-orc', r is None or (r[0][0] == r[0][1] and r[0][2] == ''), r)
    for e, tipo, res in (('draconato_draconblood', 'ácido', False), ('draconato_ravenita', 'ácido', False), ('revenant_draconato', 'necrótico', True)):
        ficha(luta, e, espEsc='negro'); E(P, "MAPA.alvos.add('tO');act.soprousa()"); W(700); x = sv('Arma de Sopro')
        tem = J("recursosDaEspecie(fichaAberta(),tracosDe(fichaAberta()))")
        ok(e + ': sopro de ' + tipo + (' e resistência' if res else ', sem a resistência'), x and x['dano']['tipo'] == tipo and x['dano']['expr'] == '2d6' and (tipo in tem) == res and 'ácido' not in tem, [x, tem])
        E(G, "salvaguardasPedidas().forEach(o=>apagaObjetos(o.id))"); W(300)
    r = J("Object.keys(PHB_2014.RACAS).filter(k=>/^tiefling_(baal|disp|fier|glas|levi|mamo|mefi|zari)/.test(k)).map(k=>[PHB_2014.RACAS[k].pk,window.TRACOS[k].mag.map(m=>[m.nv,m.ab,m.u])])")
    ok('oito linhagens infernais de Mordenkainen: truque, 3º e 5º nível, com CAR', len(r) == 8 and all(x == ['mtf', [[1, 'car', 'vontade'], [3, 'car', 'longo'], [5, 'car', 'longo']]] for x in r), r)
    ok('sub-raças só em 2014; espécies novas nas duas edições', J("[!!ESPECIES.tiefling_zariel,!!ESPECIES.elfo_palido,!!ESPECIES.kor,!!ESPECIES.vampiro_ixalan]") == [False, False, True, True])
    r = J("(()=>{const ids=ACOES_DOS_LIVROS.map(a=>a.id);return ids.filter((x,i)=>ids.indexOf(x)!==i)})()"); ok('nenhuma ação de livro com id repetido', r == [], r)
    # vampiro: só bebe de quem não resiste
    ficha(luta, 'vampiro_ixalan'); E(P, "mudaFicha(f=>{f.pv.atual=10})"); W(300); usa('bebersangue', ['tO'])
    ok('Sede de Sangue: orc solto não vale', hp('tO') == 60, hp('tO'))
    for _ in range(5):  # com CA 1 só o 1 natural erra: tenta de novo
        ficha(luta, 'vampiro_ixalan'); E(P, "mudaFicha(f=>{f.pv.atual=10})"); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['agarrado'],ca:1})"); W(400); usa('bebersangue', ['tO'])
        if hp('tO') < 60: break
    perdeu = 60 - hp('tO'); ganhou = E(P, "fichaAberta().pv.atual") - 10
    ok('agarrado: 1 + 1d6 (2d6 no crítico), e você recupera o necrótico', 2 <= perdeu <= 13 and ganhou == perdeu - 1, [perdeu, ganhou])
    ok('Banquete de Sangue: +3 m por 1 minuto', (ef('tA', 'Banquete de Sangue') or {}).get('vp') == 3, efs('tA'))
    ficha(luta, 'vampiro_zendikar'); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['agarrado'],ca:1})"); W(400); usa('bebersangue', ['tO']); ok('o de Zendikar não tem o Banquete', not ef('tA', 'Banquete de Sangue'))
    ficha(luta, 'glitchling', '2024'); usa('asasvestigiais'); ok('Asas Vestigiais: voo e um uso gasto', (ef('tA', 'Asas Vestigiais') or {}).get('vv') == 9 and 1 in J("Object.values(fichaAberta().res)"), [efs('tA'), J("fichaAberta().res")])
    r = J("armasDosLivros({...fichaAberta(),especie:'viashino'}).map(a=>a.dado)"); ok('Viashino: mordida e cauda', r == ['1d4', '1d4'], r)

    # ---- Novos Arquétipos
    ficha(um('barbaro', 14, 'na14_elemental'), dmgX={'furia': True}); d = danos().get('elemfuria')
    ok('Fúria Elemental: 1d8 no 9º', d and d['e'] == '1d8', d)
    r = J("reacoesDosLivros(fichaAberta(),calcula(fichaAberta()),{s:'tO',c:true}).map(o=>o.n).concat(reacoesDosLivros(fichaAberta(),calcula(fichaAberta()),{s:'tG',c:true}).map(o=>'longe'))")
    ok('Apogeu Elemental: reação contra quem acertou de perto', r == ['Apogeu Elemental'], r)
    ficha(um('barbaro', 10, 'na14_imortal'), dmgX={'furia': True}); E(P, "mudaFicha(f=>{f.pv.atual=10})"); W(300); usa('imortal')
    ok('Fúria Imortal com Ira Sangrenta: recupera o Dano de Fúria em dobro', E(P, "fichaAberta().pv.atual") == 16, E(P, "fichaAberta().pv.atual"))
    ficha(um('barbaro', 14, 'na14_urso')); E(P, "act.dxtog({dataset:{v:'furia'}})"); W(600)
    ok('Vigor do Urso: 2 × nível em PV temporários ao entrar em fúria', temp() == 28, temp())
    ficha(um('bruxo', 10, 'na14_heroico'))
    ok('Vigor do Herói: −5 de dano físico não mágico no 10º', J("['cortante','cortante mágico','fogo','cortante; fogo'].map(t=>reducaoDosLivros(fichaAberta(),t))") == [5, 0, 0, 0])
    ficha(um('clerigo', 14, 'na14_ar')); d = danos().get('golpecl')
    ok('Golpe Divino do domínio do Ar: 2d8 elétrico no 14º', d and d['e'] == '2d8' and 'elétrico' in d['q'], d)
    usa('ventocortante'); x = J("MAPA.aoe&&{sv:MAPA.aoe.sv,m:MAPA.aoe.m,d:MAPA.aoe.dano}"); E(P, "MAPA.aoe=null;0")
    ok('Vento Cortante: linha de 18 m, DES ou 5d10, metade se passar', x and x['sv'] == 'des' and x['m'] == 18 and x['d']['expr'] == '5d10' and x['d']['metade'], x)
    ficha(um('bruxo', 6, 'na14_arcanjo')); d = danos().get('angelical')
    ok('Poder Angelical: +1d8 radiante contra um orc', d and d['e'] == '1d8', d)
    ficha(um('paladino', 15, 'na14_danacao')); usa('pesadelo', ['tO']); x = sv('Pesadelo')
    ok('Pesadelo Interior: SAB ou 4d10 psíquico', x and x['at'] == 'sab' and '4d10' in json.dumps(x), x)
    ficha(um('barbaro', 14, 'na14_protetor')); usa('bastiao'); x = sv('Bastião')
    ok('Bastião Incansável: inimigos a até 18 m fazem SAB', x and sorted(x['alvos']) == ['tG', 'tO'], x)

    # ---- segunda parte
    ficha(um('barbaro', 3, 'na14_elemental'), dmgX={'furia': True})
    usa('elemento'); P.locator('#modalroot [data-v=fogo]').click(); W(400)
    d = danos()
    ok('Fúria Elemental toma o lugar do Dano de Fúria', d['furia']['e'] == '' and d['elemfuria']['e'] == '1d6' and d['elemfuria']['tp'] == 'fogo', d)
    defesas = lambda: J("defesasDaFicha(fichaAberta()).filter(x=>x.on&&x.k==='livro.elem').map(x=>[x.tp,...x.t])")
    ok('Despertar do Elemento: resistência ao tipo escolhido', defesas() == [['res', 'fogo']], defesas())
    E(P, "mudaFicha(f=>{f.classes[0].n=14})"); W(300)
    ok('Apogeu Elemental (14º): imunidade', defesas() == [['imu', 'fogo']], defesas())
    ficha(um('barbaro', 10, 'na14_urso')); E(P, "act.dxtog({dataset:{v:'furia'}})"); W(600); E(P, "sincronizaArmasDosLivros(fichaAberta())")
    ok('Forma de Urso: mordida 1d8, garras 2d4 no 10º (dois ataques) e +1 na CA', J("fichaAberta().armas.map(a=>a.dado)") == ['1d8', '2d4'] and (ef('tA', 'Forma de Urso') or {}).get('ca') == 1, J("fichaAberta().armas"))
    usa('abracourso', ['tO'])
    ok('Abraço Esmagador: 2d8 + FOR', 41 <= hp('tO') <= 55, hp('tO'))
    E(P, "act.dxtog({dataset:{v:'furia'}})"); W(600); E(P, "sincronizaArmasDosLivros(fichaAberta())")
    ok('fim da fúria: armas e CA voltam', not J("fichaAberta().armas") and not ef('tA', 'Forma de Urso'))
    ficha(um('clerigo', 6, 'na14_terra')); usa('abracoterra', ['tG']); x = (sv('Abraço da Terra') or {}).get('ef') or {}
    ok('Esmagamento Rochoso: 2d8 + SAB no fim do turno de quem está preso', (x.get('per') or {}).get('e') == '2d8+3' and x['per']['q'] == 'fim', x)
    ficha(um('bruxo', 14, 'na14_arcanjo')); usa('vinganca', ['tO']); x = sv('Marca da Vingança')
    ok('Marca da Vingança: CAR ou vulnerável a radiante', x and x['at'] == 'car' and 'radiante' in json.dumps(x), x)
    ficha(um('feiticeiro', 14, 'na14_sangue')); r = J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).filter(r=>/feiti/i.test(r.n)).map(r=>r.id)")
    a = E(P, "fichaAberta().pv.atual"); usa('fontesangue')
    ok('Fonte de Sangue: sem ponto gasto, não faz nada', E(P, "fichaAberta().pv.atual") == a)
    E(P, "mudaFicha(f=>{f.res['%s']=2})" % r[0]); E(P, "usaAcaoDoLivro('fontesangue',0,'1')"); W(700)
    ok('Fonte de Sangue: 1d6 de dano e 1 ponto de volta', 1 <= a - E(P, "fichaAberta().pv.atual") <= 6 and E(P, "fichaAberta().res['%s']" % r[0]) == 1)
    ficha(um('guerreiro', 5, 'campeao'), 'hobgoblin', '2024'); usa('presente', ['tG'])
    ok('Presente Feérico: ajuda a até 9 m, só no próximo ataque', (ef('tG', 'Presente Feérico') or {}).get('uma') == 1)
    ficha(luta, 'dhampir'); E(P, "mudaFicha(f=>{f.pv.atual=10})"); W(300); usa('vampirica', ['tO'])
    ok('Mordida Vampírica: fere e cura o mesmo tanto', 60 - hp('tO') == E(P, "fichaAberta().pv.atual") - 10 >= 4, [hp('tO'), E(P, "fichaAberta().pv.atual")])
    r = J("['tabaxi','povo_lagarto','dhampir','humano'].map(e=>armasDosLivros({...fichaAberta(),especie:e}).map(a=>a.dado))")
    ok('garras e mordidas das espécies na lista de ataques', r == [['1d4'], ['1d6'], ['1d4'], []], r)

    # ---- Revelação Celestial (aasimar de 2024): do botão ao dano do ataque
    def revela(forma):
        ficha(um('guerreiro', 5, 'campeao'), 'aasimar', '2024', armas=[{'nome': 'Maça', 'dado': '1d6', 'tipo': 'concussão', 'flag': '', 'attr': 'for', 'prof': True, 'bonus': 0, 'props': [], 'ativa': True}])
        E(P, "COMBATE.us={}"); A_(P, 'revelacao', v=forma); W(700)
    revela('asas')
    ok('Asas Celestiais: voo no token e o uso gasto', ef('tA', 'Asas Celestiais') and 'Object' not in str(ef('tA', 'Asas Celestiais').get('vv')) and ef('tA', 'Asas Celestiais').get('vv'), efs('tA'))
    op = lambda: J("situacaoOpcoes(fichaAberta(),fichaAberta().armas[0],MAPA.toks.get('tA'),['tO'],()=>0).filter(o=>o.id==='revelacao').map(o=>[o.n,o.tp])")
    ok('o dano extra entra no ataque com arma', op() == [['Revelação Celestial', 'radiante']], op())
    mg = lambda: J("extrasDoAtaqueMagico(fichaAberta(),calcula(fichaAberta()),MAPA.toks.get('tA'))")
    r = mg(); ok('e no ataque com magia', r['partes'] == [['3', 'radiante']] and r['umaVez'] == ['revelacao'], r)
    E(P, "situacaoMarca(MAPA.toks.get('tA'),'revelacao')"); W(300)
    ok('só uma vez por turno, com arma ou magia', op() == [] and mg()['partes'] == [], [op(), mg()])
    E(P, "mudaFicha(f=>{fimDeCombateNaFicha(f)})"); W(300)
    ok('fim do combate: a transformação desliga', 'revelacao' not in danos())
    revela('mortalha'); x = sv('Mortalha')
    ok('Mortalha: CAR para o inimigo a até 3 m', x and x['alvos'] == ['tO'] and x['at'] == 'car', x)
    revela('brilho'); ok('Brilho Interior: no combate sai sozinho, sem botão', 'data-v="brilho"' not in botoes())
    E(P, "danoNoFimDoMeuTurno('ie-S-ana')"); W(700)
    ok('proficiência de dano radiante em quem está a até 3 m, aliado também', [hp('tO'), hp('tB'), hp('tG')] == [57, 7, 60], [hp('tO'), hp('tB'), hp('tG')])

    # ---- na tela
    ficha(um('monge', 17, 'scag14_longamorte')); E(P, "abreFicha('fA')"); W(700)
    P.get_by_role('tab', name='Combate').or_(P.locator('button:has-text("Combate")')).first.click(); W(500)
    cartao = P.locator('.card:has(> h3:text-is("Ações da subclasse e da espécie"))').first
    ok('a ficha mostra o cartão das ações sem recurso', cartao.count() == 1 and cartao.is_visible())
    cartao.scroll_into_view_if_needed()
    P.screenshot(path=os.path.join(SAIDA, 'livros_extras.png'))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
