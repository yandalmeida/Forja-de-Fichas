"""Poderes dos itens que antes eram só texto (catalogos/poderes_dos_itens.js): todo poder aponta para algo que existe e funciona na ficha.
Uso: python testes/itens_no_combate.py"""
import os, sys, json, re
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
k = '\nabreRota();\n}'
i = h.rindex(k)
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len(k):]
fonte = open(os.path.join(RAIZ, 'src', 'catalogos', 'poderes_dos_itens.js'), encoding='utf8').read()
chaves = re.findall(r'^ {2,4}(\w+): ?\{(?:cargas|pw|esp|fx)', fonte, re.M)
F = [0, 0]


def ok(nome, certo, extra=''):
    F[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)))


with sync_playwright() as p:
    b = p.chromium.launch()
    cx = b.new_context(viewport={'width': 1300, 'height': 950})
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page()
    errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto('http://forja.test/')
    g.wait_for_timeout(700)
    E = lambda s: g.evaluate("s=>window.__ev(s)", s)
    ok(f'achou as {len(chaves)} chaves do arquivo', len(chaves) > 50, len(chaves))
    repetidas = sorted({c for c in chaves if chaves.count(c) > 1})
    ok('nenhum item aparece duas vezes (a segunda apagaria a primeira)', not repetidas, repetidas)
    faltam = E("(L=>L.filter(k=>!window.LIVROS.ITM[k]))(%s)" % json.dumps(chaves))
    ok('toda chave é um item do catálogo', not faltam, faltam)
    sem = E("(L=>L.filter(k=>{const it=TALENTOS_E_ITENS.I['m_'+k];return !it.esp&&!it.fx&&!(it.pw||[]).some(p=>/^pi_/.test(p.id))}))(%s)" % json.dumps(chaves))
    ok('todo item ganhou os poderes na loja', not sem, sem)
    ruins = json.loads(E("""JSON.stringify((L=>{const r=[],ids={};L.forEach(k=>{const it=TALENTOS_E_ITENS.I['m_'+k];(it.pw||[]).forEach(p=>{
        if(ids[p.id])r.push('id repetido '+p.id);ids[p.id]=1;
        if(p.ef==='magia'&&!(p.mg||{}).guarda&&!MAGIAS_DND.lista.some(m=>m.n===p.n))r.push(k+': magia '+p.n);
        if(+p.cg&&!+it.cargas)r.push(k+': gasta carga sem ter cargas')})});return r})(%s))""" % json.dumps(chaves)))
    ok('magias existem, ids únicos e cargas coerentes', not ruins, ruins[:10])
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';f.classes=[{c:'guerreiro',n:5}];salvaFicha(f);abreFicha(f.id)")
    g.wait_for_timeout(500)
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_ai_varinha_falha');const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true})")
    g.wait_for_timeout(200)
    pw = json.loads(E("JSON.stringify(poderesDosItens(fichaAberta()).filter(o=>o.on).map(o=>o.p.n))"))
    ok('Varinha do Experimento Falho: Bola de Fogo e Relâmpago na ficha', 'Bola de Fogo' in pw and 'Relâmpago' in pw, pw)
    cg0 = E("(fichaAberta().itens.find(i=>i.k==='m_ai_varinha_falha')||{}).cg")
    E("usaPoder(poderesDosItens(fichaAberta()).find(o=>o.p.n==='Bola de Fogo').p.id)")
    g.wait_for_timeout(2000)
    cg1 = E("(fichaAberta().itens.find(i=>i.k==='m_ai_varinha_falha')||{}).cg")
    mag = E("JSON.stringify(fichaAberta().magias.slice(-1)[0]||{})")
    ok('usar gasta 1 carga e conjura com a CD do item', cg0 == 2 and cg1 == 1 and 'Bola de Fogo' in mag and '"cd":15' in mag, [cg0, cg1, mag])
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_eg_oculos_leitura');const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true})")
    g.wait_for_timeout(200)
    idOculos = E("poderesDosItens(fichaAberta()).find(o=>o.p.n==='Identificar').p.id")
    E("usaPoder('%s')" % idOculos)
    g.wait_for_timeout(1500)
    usos = E("(fichaAberta().res||{})['ip_%s']" % idOculos)
    E("usaPoder('%s')" % idOculos)
    g.wait_for_timeout(500)
    usos2 = E("(fichaAberta().res||{})['ip_%s']" % idOculos)
    ok('Óculos de Leitura: Identificar uma vez por dia', usos == 1 and usos2 == 1, [usos, usos2])
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_ic_berloque');const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true;f.pv.atual=1})")
    g.wait_for_timeout(200)
    idCura = E("poderesDosItens(fichaAberta()).find(o=>o.p.n==='Curar 1d8').p.id")
    E("usaPoder('%s')" % idCura)
    g.wait_for_timeout(800)
    x = json.loads(E("JSON.stringify([fichaAberta().pv.atual,(fichaAberta().itens.find(i=>i.k==='m_ic_berloque')||{}).cg])"))
    ok('Berloque do Sangue Verdadeiro: cura 1d8 e gasta 1 carga', x[0] > 1 and x[1] == 8, x)
    x = json.loads(E("""JSON.stringify((()=>{const f=fichaAberta();const c=calcula(f);
      const arma=k=>({nome:'Arma',mk:k,dado:'1d8',tipo:'cortante',flag:'',attr:'for',bonus:0,ativa:true,prof:true,eq:true,sint:true});
      const ex=k=>{const a=arma(k),e=extrasDoAtaque(f,c,a,contaDoAtaque(f,a,c));return e.e.map((d,i)=>d+' '+((e.et||[])[i]||''))};
      return [ex('m_th_akmon'),ex('m_eg_lamina_aqueronte'),ex('m_ty_waythe'),ex('m_bm_garra_funesta')]})())"""))
    ok('Akmon soma +2d6 de fogo a cada acerto', '2d6 fogo' in x[0], x[0])
    ok('Lâmina de Aqueronte soma 1d10 necrótico só no crítico', '1d10c necrótico' in x[1], x[1])
    ok('Waythe: dano contra gigantes só aparece com gigante no alvo', not any('2d6' in d for d in x[2]), x[2])
    ok('arma sem esp não ganha dano extra', x[3] == [], x[3])
    E("mudaFicha(f=>{['m_ca_amuleto_aparencia','m_ck_elmo_atento'].forEach(k=>{ganhaItemDoCatalogo(f,k);const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true})})")
    g.wait_for_timeout(300)
    x = json.loads(E("JSON.stringify([condicaoImunidadeFicha(fichaAberta()),fontesFx(fichaAberta()).map(([n,e])=>e.skv||null).filter(Boolean)])"))
    ok('Amuleto da Aparência dá imunidade a amedrontado e envenenado', 'amedrontado' in x[0] and 'envenenado' in x[0], x[0])
    ok('Elmo Atento dá vantagem em Percepção', {'perc': 1} in x[1], x[1])
    # fichas de antes: o item copiado antes de o catálogo ganhar poderes e cargas pega o que falta (40-ficha/229)
    x = json.loads(E("""JSON.stringify((()=>{const f=fichaAberta();
      f.itens=[{k:'m_ic_berloque',n:'Berloque',q:1,eq:true,sint:true,max:0,cg:0},
               {k:'m_au_bastao_flor',n:'Bastão',q:1,eq:true,sint:true,max:0,cg:0,pw:[{id:'velho',n:'Druidismo',ac:'ac',ef:'magia',mg:{nv:0}}]}];
      f.armas=[{base:'Espada longa',nome:'Lâmina de Cristal',mk:'m_fz_lamina_cristal',dado:'1d8',tipo:'cortante',ativa:true,sint:true,sintReq:true,props:[]},
               {base:'Bordão',nome:'Cajado do Viajante',mk:'m_gr_cajado_viajante',dado:'1d6',tipo:'concussão',ativa:true,sint:true,sintReq:true,props:[]}];
      atualizaDefesas(f);const flor=f.itens[1];const antes=flor.pw.map(p=>p.n);
      flor.pw=flor.pw.filter(p=>p.n!=='Crescimento de Plantas');atualizaDefesas(f);
      const nomes=poderesDosItens(f).map(o=>o.p.n);
      return [f.itens[0].max,f.itens[0].cg,antes,flor.pw.map(p=>p.n),f.itens.map(i=>i.k),nomes.filter(n=>n==='Luz do Dia').length,nomes.filter(n=>n==='Passo Nebuloso').length,
        (f.itens.find(i=>i.k==='m_fz_lamina_cristal')||{}).cg]})())"""))
    ok('ficha antiga: o item ganha as cargas do catálogo', x[0] == 9 and x[1] == 9, x[:2])
    ok('ficha antiga: o item ganha os poderes novos sem repetir o que já tinha', x[2].count('Druidismo') == 1 and 'Crescimento de Plantas' in x[2] and 'Praga de Insetos' in x[2], x[2])
    ok('o poder que o jogador apagou não volta', 'Crescimento de Plantas' not in x[3], x[3])
    ok('arma antiga com cargas no catálogo ganha a linha que guarda as cargas', 'm_fz_lamina_cristal' in x[4] and x[7] == 3, [x[4], x[7]])
    ok('arma com a linha das cargas não repete os botões', x[5] == 1, x[5])
    ok('arma sem linha (Cajado do Viajante ganha a linha) mostra cada botão uma vez', x[6] == 1, x[6])
    ok('sem erros na página', not errs, errs)
    print(F[0], 'ok,', F[1], 'falhas')
    sys.exit(1 if F[1] else 0)
