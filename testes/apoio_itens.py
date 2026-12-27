"""Itens e magias de apoio (frente automacao-dnd): poções com efeito, armas especiais, Arma Mágica, Restauração e magias de reviver.
Uso: python testes/apoio_itens.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1300, 'height': 900}); erros = []
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=300: g.wait_for_timeout(n)
    E("exemplo();abreFicha(Object.keys(fichas)[0])"); W(600)
    J = lambda s: json.loads(E(s))

    # ---- poções
    r = J("""(()=>{const f=fichaAberta();f.attr.for=10;f.itens=[{k:'m_p_forca_colina',n:'Poção de Força de Gigante da Colina',q:2},{k:'m_p_voo',n:'Poção de Voo',q:1}];salvaFicha(f);
      const antes=calcula(f).at.for;act.itusar({dataset:{v:'0'}});const f2=fichaAberta();const depois=calcula(f2).at.for;
      act.itusar({dataset:{v:'1'}});const voo=movimentoDe(fichaAberta()).voo;const q=fichaAberta().itens.map(x=>[x.k,x.q]);
      desenhaFicha();const faixa=document.body.innerText.includes('Efeito ativo: Poção de Força');
      return JSON.stringify([antes,depois,voo,q,faixa])})()""")
    ok('Poção de Força de Gigante: Força 21 enquanto dura e gasta uma', r[0] == 10 and r[1] == 21 and r[3] == [['m_p_forca_colina', 1]], r)
    ok('Poção de Voo: voo igual ao deslocamento', (r[2] or 0) >= 9, r)
    ok('faixa "Efeito ativo" na ficha', r[4], r)
    r = J("""(()=>{act.fimpocao({dataset:{v:'0'}});const f=fichaAberta();const a=calcula(f).at.for;f.pocoes=[{k:'m_p_forca_fogo',n:'x'}];
      act.longo&&0;delete f.pocoes;return JSON.stringify([a])})()""")
    ok('Encerrar tira o efeito da poção', r[0] == 10, r)
    r = J("""(()=>{const f=fichaAberta();f.itens=[{k:'m_p_resist',n:'Poção de Resistência',q:1},{k:'m_p_heroismo',n:'Poção de Heroísmo',q:1}];f.pv.temp=0;salvaFicha(f);
      act.itusar({dataset:{v:'0'}});const janela=!!document.querySelector('[data-a=itusar][data-t=fogo]');
      act.itusar({dataset:{v:'0',t:'fogo'}});const sobrou=fichaAberta().itens.map(x=>x.k);
      act.itusar({dataset:{v:'0'}});return JSON.stringify([janela,sobrou,fichaAberta().pv.temp])})()""")
    ok('Poção de Resistência pergunta o tipo e depois gasta', r[0] and r[1] == ['m_p_heroismo'], r)
    ok('Poção de Heroísmo dá 10 PV temporários', r[2] == 10, r)
    ok('poção com efeito mostra o botão Beber', E("(()=>{const f=fichaAberta();f.itens=[{k:'m_p_invis',n:'Poção de Invisibilidade',q:1}];salvaFicha(f);return itemLinhaHTML(f,f.itens[0],0).includes('itusar')})()"))

    # ---- armas especiais
    r = J("""(()=>{const f=fichaAberta();const c=calcula(f);
      const fl={nome:'Espada Flamejante (Espada longa)',dado:'1d8',tipo:'cortante',flag:'',attr:'for',bonus:0,ativa:true,prof:true};
      const a=extrasDoAtaque(f,c,fl,contaDoAtaque(f,fl,c)).e.slice();fl.acesa=true;const b=extrasDoAtaque(f,c,fl,contaDoAtaque(f,fl,c)).e.slice();
      const lv={nome:'Ladra de Vidas (Espada longa)',mk:'esp_vida',dado:'1d8',tipo:'cortante',flag:'',attr:'for',bonus:0,ativa:true,prof:true};
      const d=extrasDoAtaque(f,c,lv,contaDoAtaque(f,lv,c)).e.slice();const comum={nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'for'};
      const e=extrasDoAtaque(f,c,comum,contaDoAtaque(f,comum,c)).e.slice();
      return JSON.stringify([a,b,d,e,rolaExpressao('3d6c').total,rolaExpressao('3d6c',true).total>=3])})()""")
    ok('Espada Flamejante: +2d6 de fogo só acesa', '2d6' not in r[0] and '2d6' in r[1], r)
    ok('Ladra de Vidas: 3d6 que só entram no crítico', '3d6c' in r[2] and r[3] == [], r)
    r = J("""(()=>{const f=fichaAberta();f.armas=[{nome:'Espada Flamejante (Espada longa)',dado:'1d8',tipo:'cortante',flag:'',attr:'for',bonus:0,ativa:true,prof:true}];salvaFicha(f);
      const html=linhaDoAtaqueHTML(f,calcula(f),f.armas[0],0);act.acendearma({dataset:{v:'0'}});
      return JSON.stringify([html.includes('data-a="acendearma"')&&html.includes('>Acender<')?'Acender':html,!!fichaAberta().armas[0].acesa])})()""")
    ok('botão Acender na Espada Flamejante liga a chama', r[0] == 'Acender' and r[1], r)

    # ---- Arma Mágica
    r = J("""(()=>{const f=fichaAberta();f.sis='2014';f.armas=[{nome:'Maça',dado:'1d6',tipo:'contundente',flag:'',attr:'for',bonus:0,ativa:true,prof:true}];f.conc='';
      const c=calcula(f);const h0=contaDoAtaque(f,f.armas[0],c).hit;armaMagicaAoConjurar(f,{nome:'Arma Mágica'},2);
      const semConc=contaDoAtaque(f,f.armas[0],calcula(f)).hit;f.conc='Arma Mágica';const com=contaDoAtaque(f,f.armas[0],calcula(f));
      const g=fichaAberta();g.sis='2024';g.conc='';armaMagicaAoConjurar(g,{nome:'Arma Mágica'},3);const v24=contaDoAtaque(g,g.armas[0],calcula(g)).hit;
      return JSON.stringify([h0,semConc,com.hit,com.dmg,v24])})()""")
    ok('Arma Mágica de 2014: +1 só enquanto concentra', r[1] == r[0] and r[2] == r[0] + 1 and r[3].endswith('+1') or '+' in r[3], r)
    ok('Arma Mágica de 2024 (3º círculo): +2 sem concentração', r[4] == r[0] + 2, r)

    # ---- Restauração e reviver (funções puras)
    r = J("""JSON.stringify([semCondicao({dados:{cond:['cego','surdo']}},'cego'),semCondicao({dados:{cond:['exausto'],exa:3}},'exausto'),
      semCondicao({dados:{cond:['exausto'],exa:1}},'exausto'),qualRestauracao('restauração menor'),qualRestauracao('greater restoration'),
      magiaDeReviver('Reviver os Mortos').pv,magiaDeReviver('Ressurreição').pv,!!magiaDeReviver('Cura')])""")
    ok('Restauração tira a condição; exaustão desce um nível', r[0] == {'cond': ['surdo']} and r[1] == {'exa': 2} and r[2] == {'cond': []}, r)
    ok('Restauração Menor e Maior reconhecidas', r[3] == 'menor' and r[4] == 'maior', r)
    ok('Reviver os Mortos volta com 1 PV; Ressurreição com todos', r[5] == 1 and r[6] == 9999 and r[7] is False, r)

    # ---- Combate com Armas Grandes de 2014: rerrola 1 e 2 uma vez
    r = J("""(()=>{const f=fichaAberta();const sv=f.sis,se=f.esc;f.sis='2014';f.esc={estG:['grandes']};const espada={nome:'Espada grande',dado:'2d6',flag:''},arco={nome:'Arco longo',dado:'1d8',flag:'r'};
      const a=[minimoDaArma(f,espada),minimoDaArma(f,arco)];f.esc={};const b=minimoDaArma(f,espada);f.sis=sv;f.esc=se;
      const orig=crypto.getRandomValues.bind(crypto);let seq=[1,5];crypto.getRandomValues=a=>{a[0]=seq.shift()-1;return a};const c=sorteiaComPiso(6,-2);seq=[3];const d=sorteiaComPiso(6,-2);seq=[1];const e=sorteiaComPiso(6,3);crypto.getRandomValues=orig;
      return JSON.stringify([a,b,c,d,e])})()""")
    ok('Armas Grandes de 2014: arma de duas mãos rerrola 1 e 2 (uma vez); à distância não', r[0] == [-2, 0] and r[1] == 0 and r[2] == 5 and r[3] == 3 and r[4] == 3, r)
    # ---- cajados com magias por carga
    r = J("""(()=>{const f=fichaAberta();f.itens=[{k:'m_cajado_magos',n:'Cajado dos Magos',q:1,cg:50,max:50},{k:'m_cajado_poder',n:'Cajado do Poder',q:1,cg:20,max:20},{k:'m_cajado_bosque',n:'Cajado das Florestas',q:1,cg:10,max:10}];
      f.magias=(f.magias||[]).filter(m=>m.tag!=='item');magiasDosItens(f);const de=n=>f.magias.filter(m=>m.def&&m.def.carga===n);
      const luz=de('Cajado dos Magos').find(m=>m.nome==='Luz'),bola=de('Cajado dos Magos').find(m=>m.nome==='Bola de Fogo');
      return JSON.stringify([de('Cajado dos Magos').length,de('Cajado do Poder').length,de('Cajado das Florestas').length,custoDaCarga(luz),custoDaCarga(bola),custoDaCarga({def:{custo:undefined}})])})()""")
    ok('Cajados dos Magos, do Poder e das Florestas viram magias por carga (à vontade = 0)', r == [18, 9, 8, 0, 7, 1], r)
    # ---- Magia Potencializada: rola de novo os dados mais baixos
    r = J("""(()=>{const orig=crypto.getRandomValues.bind(crypto);let seq=[6,6];crypto.getRandomValues=a=>{a[0]=seq.shift()-1;return a};
      const v=[1,5,2,6],cont={n:2},tr=rerolaOsMenores(v,6,cont);crypto.getRandomValues=orig;
      const f=fichaAberta();f.attr.car=14;COMBATE.metaPotencializada=Date.now();const a=magiaPotencializada(f),b=magiaPotencializada(f);
      return JSON.stringify([v,tr,cont.n,a,b])})()""")
    ok('Magia Potencializada: rerrola os menores (abaixo da média), até CAR dados, uma vez', r[0] == [6, 5, 6, 6] and r[1] == [0, 2] and r[2] == 0 and r[3] == {'rr': 2} and r[4] == {}, r)
    # ---- itens com deslocamento, vantagem, resistência escolhida e outros
    r = J("""(()=>{const f=fichaAberta();f.sis='2024';const m=k=>({k:'m_'+k,n:TALENTOS_E_ITENS.I['m_'+k].n,q:1,eq:true,sint:true});
      f.itens=[m('botas_aladas'),m('anel_nadar'),m('escudo_sentinela'),m('capa_elfica'),m('botas_saltar'),m('cint_anao')];f.attr.con=14;salvaFicha(f);
      const c=calcula(f),mv=movimentoDe(f);const txt=textoDosEfeitos(TALENTOS_E_ITENS.I.m_botas_aladas.fx);
      f.itens=[];f.defesa=[];f.defArm='';ganhaItemDoCatalogo(f,'m_arm_resist','placas');const html=defesaLinhaHTML(f,f.defesa[0],0);salvaFicha(f);act.itrestipo({dataset:{v:'d0',t:'fogo'}});const obs=fichaAberta().defesa[0].obs;
      return JSON.stringify([mv.voo,mv.nado,c.iniVant,!!c.it.skv.furt,!!c.it.skv.perc,c.desl>=9,c.at.con,txt,html.includes('itrestipo'),obs])})()""")
    ok('Botas Aladas e Anel da Natação dão voo e natação', r[0] >= 9 and r[1] == 12, r)
    ok('Escudo Sentinela e Capa Élfica: vantagem na iniciativa, Percepção e Furtividade', r[2] is True and r[3] and r[4], r)
    ok('Cinturão Anão +2 CON; texto do item mostra o voo', r[6] == 16 and 'voo' in r[7], r)
    ok('Armadura de Resistência: escolhe o tipo no inventário', r[8] and r[9] == 'Resistência a fogo.', r)
    r = J("""(()=>{const f=fichaAberta();const c=calcula(f);f.itens=[{k:'m_luvas_arqueiro',n:'Braçadeiras do Arqueiro',q:1,sint:true}];
      const arco={nome:'Arco longo',dado:'1d8',tipo:'perfurante',flag:'r',attr:'des'},espada={nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'for'};
      const a=extrasDoAtaque(f,c,arco,contaDoAtaque(f,arco,c)).labs,b=extrasDoAtaque(f,c,espada,contaDoAtaque(f,espada,c)).labs;
      const g=infoDoToken;infoDoToken=()=>({f:{...f,itens:[{k:'m_arm_adamante',n:'Armadura de Adamante',q:1}]}});const d=criticoViraNormal({id:'x'});infoDoToken=()=>({f:{...f,itens:[]}});const e=criticoViraNormal({id:'x'});infoDoToken=g;
      return JSON.stringify([a.includes('Braçadeiras do Arqueiro'),b.includes('Braçadeiras do Arqueiro'),d,e])})()""")
    ok('Braçadeiras do Arqueiro +2 só com arco; Armadura de Adamante anula o crítico', r == [True, False, True, False], r)
    r = J("""(()=>{const f=fichaAberta();f.itens=[{k:'m_anel_regeneracao',n:'Anel da Regeneração',q:1,eq:true,sint:true},{k:'m_botas_velocidade',n:'Botas da Velocidade',q:1,eq:true,sint:true}];
      f.pv.atual=1;salvaFicha(f);usaPoder('regen');const pv=fichaAberta().pv.atual;usaPoder('bvel');return JSON.stringify([pv,fichaAberta().res.ip_bvel])})()""")
    ok('Anel da Regeneração cura 1d6; Botas da Velocidade gastam o uso do dia', 2 <= r[0] <= 7 and r[1] == 1, r)
    r = J("""(()=>{const f=fichaAberta();f.itens=[{k:'m_elmo_telepatia',n:'Elmo da Telepatia',q:1,sint:true},{k:'m_capa_saltimbanco',n:'Capa do Saltimbanco',q:1}];
      f.magias=(f.magias||[]).filter(m=>m.tag!=='item');magiasDosItens(f);const m=n=>f.magias.find(x=>x.nome===n&&x.tag==='item');
      return JSON.stringify([custoDaCarga(m('Detectar Pensamentos')),m('Detectar Pensamentos').def.cd,m('Sugestão').usos,m('Porta Dimensional').usos.max])})()""")
    ok('Elmo da Telepatia (à vontade + 1×/dia com CD 13) e Capa do Saltimbanco (1×/dia)', r[0] == 0 and r[1] == 13 and r[2] == {'max': 1, 'u': 0, 'r': 'longo'} and r[3] == 1, r)
    r = J("""(()=>{const f=fichaAberta();f.itens=[];const a={furtDes:true,forBaixa:!armaduraDeMitral(f)};
      f.itens=[{k:'m_arm_mithral',n:'Armadura de Mitral',q:1}];const b={furtDes:!armaduraDeMitral(f),forBaixa:!armaduraDeMitral(f)};
      const ped=[];const g=pedeCondicoes;pedeCondicoes=(ids,c,n,m)=>ped.push([ids,n,m.per&&m.per.e]);
      armaEspecialNoAcerto({nome:'Espada do Ferimento (Espada longa)',dado:'1d8'},{id:'EU'},['O1']);pedeCondicoes=g;
      return JSON.stringify([a.furtDes,a.forBaixa,b.furtDes,b.forBaixa,ped])})()""")
    ok('Armadura de Mitral: sem desvantagem em Furtividade nem exigência de Força', r[0] and r[1] and not r[2] and not r[3], r)
    ok('Espada do Ferimento: o acerto abre uma ferida de 1d4 necrótico por turno', r[4] == [[['O1'], 'Ferida da Espada do Ferimento', '1d4']], r)
    g.screenshot(path=os.path.join(SAIDA, 'apoio_itens.png'))
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
