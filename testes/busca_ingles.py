"""Buscas em inglês: Tomo, talentos, lista de fichas, características e magias da ficha, catálogo de itens e tokens da mesa.
Uso: python testes/busca_ingles.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
def arquivo(r):
    url=r.request.url.split('?')[0]
    if url.rstrip('/').endswith('forja.test'): return r.fulfill(body=h,content_type='text/html')
    caminho=os.path.join(RAIZ,url.split('forja.test/')[-1])
    return r.fulfill(path=caminho) if os.path.isfile(caminho) else r.fulfill(body='{}',content_type='application/json')
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1200,'height':900},reduced_motion='reduce');cx.route('**/*',arquivo)
    g=cx.new_page();erros=[];g.on('pageerror',lambda e:erros.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(800)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s)
    W=g.wait_for_timeout
    E("visitante=false")
    # ---------- Tomo ----------
    def tomo(q,ed='24'):
        return json.loads(g.evaluate("([q,ed])=>modulo('tomo').then(M=>JSON.stringify((M.buscaNoTomo(q,ed)||[]).slice(0,3).map(e=>[e.c,e.id,e.en])))",[q,ed]))
    for q,c,ida in [('wizard','classes','mago'),('sentinel','talentos','sentinela'),('war caster','talentos','guerra'),('greater mark of storm','talentos','gm_tempestade'),('acolyte','antecedentes','acolito'),
                    ('battle master','subclasses','guerreiro.'),('hill dwarf','especies','anao'),('plate armor','equipamento','armadura-'),('rope','equipamento','')]:
        r=tomo(q,'14' if q=='hill dwarf' else '24')
        ok(f'Tomo: "{q}" acha {c}',bool(r) and r[0][0]==c and r[0][1].startswith(ida),r)
    for q,c,nome in [('agonizing blast','opcoes','Explosão Agonizante'),('precision attack','opcoes','Ataque Preciso'),('quickened spell','opcoes','Magia Acelerada'),('great weapon fighting','opcoes','Combate com Armas Grandes')]:
        r=json.loads(g.evaluate("q=>modulo('tomo').then(M=>JSON.stringify((M.buscaNoTomo(q,'24')||[]).slice(0,3).map(e=>[e.c,e.n])))",q))
        ok(f'Tomo: "{q}" acha {nome}',bool(r) and r[0]==[c,nome],r)
    for q,id_ in [('rage','barbaro'),('arcane recovery','mago'),('stonecunning','anao')]:
        r=json.loads(g.evaluate("q=>modulo('tomo').then(M=>JSON.stringify((M.buscaNoTomo(q,'24')||[]).slice(0,8).map(e=>e.id)))",q))
        ok(f'Tomo: "{q}" (característica) acha o verbete {id_}',any(x==id_ or x.startswith(id_) for x in r),r)
    r=json.loads(g.evaluate("()=>modulo('tomo').then(M=>JSON.stringify((M.buscaNoTomo('grappled','24')||[]).slice(0,3).map(e=>[e.c,e.n])))"))
    ok('Tomo: "grappled" acha a condição Agarrado',any(x[1].startswith('Agarrad') for x in r),r)
    for q,ida,ed in [('zariel tiefling','tiefling_zariel','14'),('mark of shadow','marca_sombra','14'),('ixalan vampire','vampiro_ixalan','14'),('wildhunt shifter','transmorfo24_caca','24'),('shadowmoor faerie','fada_umbramoor','24'),('lorwyn changeling','metamorfo_lorwyn','24')]:
        r=tomo(q,ed);ok(f'Tomo: raça "{q}" acha {ida}',bool(r) and r[0][1]==ida,r)
    # raças que só as buscas conhecem (011) e raças achadas pelo nome do traço
    for q,ida,ed in [('mark of storm','marca_tempestade','14'),('loxodon','loxodonte','14'),('mammon tiefling','tiefling_mamon','14'),('green merfolk','merfolk_verde','14'),('nightborne','elfo_ww_filho','24'),('earthen','terrano','24')]:
        r=tomo(q,ed);ok(f'Tomo: "{q}" acha {ida}',any(x[0]=='especies' and x[1]==ida for x in r),r)
    r=[x for x in tomo('mark of storm','14') if x[1]=='marca_tempestade'];ok('Tomo: o nome oficial mantém as minúsculas (Mark of Storm)',bool(r) and r[0][2].split(' / ')[0]=='Mark of Storm',r)
    for q,ida,ed in [('grovel','kobold','14'),('quaking palm','pandaren','24'),('labyrinthine recall','minotauro','24')]:
        r=json.loads(g.evaluate("([q,ed])=>modulo('tomo').then(M=>JSON.stringify((M.buscaNoTomo(q,ed)||[]).slice(0,8).map(e=>e.id)))",[q,ed]))
        ok(f'Tomo: "{q}" (traço) acha {ida}',ida in r,r)
    # nenhuma raça oficial sem nome em inglês; traço novo sem nome aparece aqui
    r=json.loads(g.evaluate("""()=>modulo('ingles').then(M=>window.__ev("(E=>JSON.stringify(Object.entries({...PHB_2014.RACAS,...ESPECIES}).filter(([k,v])=>v.pk!=='md'&&!E('especie',k)).map(([k])=>k)))")(M.emInglesDe))"""))
    ok('Toda raça tem o nome original em inglês (src/mod/ingles/011-racas.js)',r==[],r)
    r=json.loads(g.evaluate("()=>modulo('ingles').then(M=>JSON.stringify([M.emInglesDe('especie','twi_lek'),M.emInglesDe('especie','flesh_raider'),M.emInglesDe('caracteristica','Couro Grosso')]))"))
    ok('SW5e: espécies e traços com o nome original',r[0]=="Twi'lek" and r[1]=='Flesh Raider' and bool(r[2]),r)
    # subclasses, talentos e antecedentes (013): a chave traz o livro (xge_), a edição (14, 24) ou os dois
    r=json.loads(g.evaluate("""()=>modulo('ingles').then(M=>JSON.stringify([['subclasse','barbaro/xge14_arauto'],['subclasse','guerreiro/xge_cavaleiro'],['subclasse','guerreiro/phb14_cavaleiro'],['subclasse','clerigo/rv24_sepultura24'],
        ['subclasse','paladino/tdr14_mar'],['subclasse','clerigo/na_mente'],['talento','alerta14'],['talento','x_prodigio_14'],['talento','fr_harpista'],['antecedente','mythal'],['antecedente','acolito']].map(([t,k])=>M.emInglesDe(t,k))))"""))
    ok('Subclasse, talento e antecedente: o nome certo em cada versão do livro',r==['Storm Herald','Cavalier','Eldritch Knight','Grave','Oath of the Open Sea','','Alert','Prodigy','Harper Agent','Mythalkeeper','Acolyte'],r)
    for q,c,ida,ed in [('oath of the open sea','subclasses','paladino.','14'),('gloom stalker','subclasses','patrulheiro.','24'),('elven accuracy','talentos','x_precisao_elfica','14'),('flaming fist mercenary','antecedentes','punho','24')]:
        r=tomo(q,ed);ok(f'Tomo: "{q}" acha {c}',any(x[0]==c and x[1].startswith(ida) for x in r),r)
    # nenhum livro oficial fica sem nome em inglês, fora os que não tiveram o original confirmado
    semNome=json.loads(g.evaluate("""()=>modulo('ingles').then(M=>window.__ev("(E=>JSON.stringify([...Object.entries(REGRAS_DND.SUB).flatMap(([c,S])=>Object.entries(S).map(([k,x])=>['subclasse',c+'/'+k,x.pk])),...Object.entries(TALENTOS_E_ITENS.T).map(([k,x])=>['talento',k,x.pk]),...Object.entries({...PHB_2014.BGS,...ANTECEDENTES}).map(([k,x])=>['antecedente',k,x.pk])].filter(([t,k])=>!E(t,k))))")(M.emInglesDe))"""))
    CONFIRMAR={'barbaro/ww24_elementos','paladino/ww24_sagrado','druida/dd24_enxame','guerreiro/dd24_pesar','d_besta','d_besta_14','d_bentico','d_bentico_14','punho_exilado','devedor_guilda','buscador_pacto','devoto_vampiro','sobrevivente_vampiro','afinador','mente_fabricada','passageiro_mutante','fugitivo_reconstruido'}
    FAS=('na','nj','xm','pi','cd','ee2','cz','sc','br','ar','yan','tb','md','hb','sw5e')
    r=[x for x in semNome if x[1] not in CONFIRMAR and not str(x[2] or '').startswith(FAS)]
    ok('Subclasses, talentos e antecedentes oficiais têm o nome em inglês (src/mod/ingles/013)',r==[],r[:20])
    r=tomo('wizard');ok('Tomo: mostra o nome em inglês sem os apelidos',bool(r) and r[0][2].split(' / ')[0]=='Wizard',r)
    ok('Tomo: a busca em português continua igual',(tomo('mago') or [[0,0]])[0][1]=='mago',tomo('mago'))
    # ---------- ficha de exemplo ----------
    E("(()=>{exemplo();const modelo=clone(Object.values(fichas).find(f=>!ehCpr(f)));const base={...modelo,sis:'2024',nome:'Lia',classes:[{c:'mago',n:5,sk:'evocador'}],especie:'anao',bg:'acolito',tl:[{k:'sentinela'}],magias:[{nome:'Bola de Fogo',nv:3},{nome:'Mísseis Mágicos',nv:1}]};fichas.fX=arrumaFicha({...base,id:'fX'});for(const k of ['f1','f2','f3'])fichas[k]=arrumaFicha({...base,id:k,nome:'Outra '+k,classes:[{c:'guerreiro',n:1}],especie:'humano',bg:'soldado',tl:[],magias:[]});gravaNoAparelho()})()")
    # lista de fichas: "wizard" e "acolyte" acham a Lia
    E("location.hash='#inicio';abreRota()");W(800)
    def lista(q):
        g.fill('#fq',q);W(900);return E("[...document.querySelectorAll('#lista h3')].map(e=>e.innerText.trim()).join('|')")
    if g.locator('#fq').count():
        for q in ['wizard','acolyte','dwarf']: ok(f'Lista de fichas: "{q}" acha a Lia','Lia' in lista(q) and 'Outra' not in lista(q),lista(q))
        g.fill('#fq','');W(300)
    else: ok('Lista de fichas: campo de busca aparece',False,E("document.querySelector('#fichaCtl').innerHTML.slice(0,200)"))
    # escolha de talento
    E("idDaFichaAberta='fX';abreEscolhaDeTalento({})");W(500)
    g.fill('#ftq','great weapon');W(1200)
    ok('Escolher talento: "great weapon" acha Mestre de Armas Grandes','armasgrandes' in E("[...document.querySelectorAll('#ftlist [data-a=ftsel]')].map(b=>b.dataset.v).join()"),E("[...document.querySelectorAll('#ftlist [data-a=ftsel]')].map(b=>b.dataset.v).join()"))
    E("fechaJanela()");W(200)
    # ficha aberta: características, magias e catálogo de itens
    E("idDaFichaAberta='fX';location.hash='#ficha';abreRota()");W(1500)
    E("document.querySelectorAll('#v-ficha [data-tab],#v-ficha [data-a=tab]').forEach(()=>0)")
    E("abaDaFicha='carac';desenhaFicha()");W(600)
    E("buscaDeCaracteristicas='sentinel';filtraCaracteristicas()");W(1000);E("filtraCaracteristicas()")
    vis=E("[...document.querySelectorAll('#v-ficha .flmain .ft[data-tk]')].map(x=>x.dataset.tk+':'+(x.hidden?0:1)).join()")
    ok('Características: "sentinel" mostra o talento Sentinela','sentinela:1' in vis,vis)
    E("buscaDeCaracteristicas='arcane recovery';filtraCaracteristicas()");W(800);E("filtraCaracteristicas()")
    vis=E("[...document.querySelectorAll('#v-ficha .flmain .ft')].filter(x=>!x.hidden).map(x=>(x.querySelector('b')||{}).textContent).join('|')")
    ok('Características: "arcane recovery" mostra Recuperação Arcana','Recuperação Arcana' in vis and len(vis.split('|'))<4,vis)
    E("buscaDeCaracteristicas='';filtraCaracteristicas()")
    E("buscaDeCaracteristicas='';desenhaFicha()");W(1200)
    en=E("[...document.querySelectorAll('#v-ficha .ft .fen')].map(x=>x.textContent).join('|')")
    ok('Ficha: o nome em inglês aparece embaixo das características','Arcane Recovery' in en and 'Sentinel' in en,en[:300])
    g.locator('#v-ficha .flmain').first.screenshot(path=os.path.join(AQUI,'saida','busca_ingles_ficha.png'))
    E("abaDaFicha='magias';desenhaFicha()");W(600)
    E("filtroDeMagias.q='fireball';magiaFiltra()")
    vis=E("[...document.querySelectorAll('#v-ficha .wp[data-en]')].map(w=>w.dataset.en.toLowerCase()+':'+(w.hidden?0:1)).join()")
    ok('Magias da ficha: "fireball" deixa só a Bola de Fogo','fireball:1' in vis and 'magic missile:0' in vis,vis)
    E("filtroDeMagias.q='';magiaFiltra()")
    ok('Magias da ficha: o nome em inglês aparece embaixo','Fireball' in E("[...document.querySelectorAll('#v-ficha .wp .fen')].map(x=>x.textContent).join('|')"))
    E("fichas.fX.itens=[{k:'corda',n:'Corda',q:1}];abaDaFicha='inv';desenhaFicha()");W(700)
    g.locator('#v-ficha .rs').first.screenshot(path=os.path.join(AQUI,'saida','busca_ingles_inventario.png'))
    ok('Inventário: o nome em inglês aparece embaixo do item','Rope' in E("[...document.querySelectorAll('#v-ficha .rs .fen')].map(x=>x.textContent).join('|')"),E("[...document.querySelectorAll('#v-ficha .rs .fen')].map(x=>x.textContent).join('|')"))
    ok('Catálogo de itens: a opção leva o nome em inglês',E("(()=>{const d=document.createElement('select');d.innerHTML=opcoesDoCatalogoHTML(fichaAberta());return [...d.options].some(o=>/healing/i.test(o.dataset.en||''))})()"))
    # ---------- tokens genéricos da mesa ----------
    # ---------- Holocron (SW5e): o nome original em inglês ----------
    g.evaluate("()=>window.__ev(`poeModo('sw5e')`)");W(1500)
    E("location.hash='#tomo';abreRota()");W(2500)
    if g.locator('#hcq').count():
        for q,nome in [('force push','Empurrão'),('bounty hunter','Caçador de Recompensas'),('engineer','Engenheiro')]:
            g.fill('#hcq',q);W(700)
            r=E("[...document.querySelectorAll('#hcres .hc-lista > *')].slice(0,4).map(e=>e.innerText.split('\\n')[0]).join('|')")
            ok(f'Holocron: "{q}" acha {nome}',nome.lower() in r.lower(),r)
        E("location.hash='#tomo/antecedentes/bounty_hunter';abreRota()");W(1500)
        ok('Holocron: o antecedente mostra "Bounty Hunter"',E("(document.querySelector('.hc-en')||{}).textContent||''")=='Bounty Hunter',E("(document.querySelector('.hc-en')||{}).textContent"))
        E("location.hash='#tomo/poderes/force_push_pull';abreRota()");W(1500)
        g.screenshot(path=os.path.join(AQUI,'saida','busca_ingles_holocron.png'))
        ok('Holocron: o poder mostra "Force Push/Pull"','Force Push' in (E("(document.querySelector('.hc-en')||{}).textContent||''")),E("(document.querySelector('.hc-en')||{}).textContent"))
    else: ok('Holocron: abre a busca',False,E("location.hash+' '+view"))
    g.evaluate("()=>window.__ev(`poeModo('dnd')`)");W(500)
    ok('Tokens genéricos: o nome do desenho em inglês entra na busca',E("TOKENS_GENERICOS.some(x=>x[1]==='Cavalo'&&x[2]==='horse-head')"))
    # ---------- Cyberpunk RED (mod/cpr-ingles) ----------
    E("poeModo('cpr');location.hash='#tomo';abreRota()");W(1500)
    pool=lambda q: json.loads(g.evaluate("q=>window.__ev(\"modulo('cpr-datapool')\").then(M=>{M.filtroDaConsulta.q=q;M.filtroDaConsulta.c='';M.cpTomo();return JSON.stringify([...document.querySelectorAll('.cptv')].map(a=>[a.querySelector('h3').textContent.trim(),(a.querySelector('[lang=en]')||{}).textContent||'']))})",q))
    for q,n in [('mantis blades','Lâminas Louva-a-Deus'),('subdermal armor','Armadura Subdérmica'),('melee weapon','Armas Brancas'),('combat awareness','Solo'),('whiplash','Chicote Cervical'),('cripple movement','Prejudicar Movimento'),('nomad leathers','Jaqueta · Couro nômade')]:
        r=pool(q);ok(f'Data Pool: "{q}" acha {n}',any(x[0].startswith(n) for x in r),r[:6])
    r=pool('armadura subdermica');ok('Data Pool: o nome em inglês aparece embaixo do título',any(x==['Armadura Subdérmica','Subdermal Armor'] for x in r),r[:4])
    r=[x for x in pool('sandevistan') if x[0]=='Sandevistan'];ok('Data Pool: não repete o nome quando é igual nas duas línguas',bool(r) and r[0][1]=='',r)
    r=json.loads(g.evaluate("()=>modulo('cpr-ingles').then(M=>JSON.stringify([M.inglesDoCp('Olfato Aprimorado (chip)'),M.inglesNaTelaCp('Nômade'),M.inglesDoCp('Nômade'),M.inglesDoCp('coisa da Oficina')]))"))
    ok('Cyberpunk: parênteses, papel com habilidade e nome desconhecido',r==['Olfactory Boost','Nomad','Nomad + Moto',''],r)
    ok('Sem erros na página',not erros,erros)
    print(F);sys.exit(1 if F[1] else 0)
