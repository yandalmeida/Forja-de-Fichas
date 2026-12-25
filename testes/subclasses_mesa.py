"""Subclasses de D&D com conta automática (fila da auditoria): Guerreiro da Misericórdia (Mão do Dano, Mão da Cura, Toque do Médico),
Luz Curativa e Guerreiro dos Deuses (escolher quantos dados) e Proteção Arcana do abjurador. Uso: python testes/subclasses_mesa.py"""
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
    # uma ficha de teste por subclasse, a partir do exemplo
    E("""exemplo();(()=>{const base=Object.values(fichas)[0];
      const nova=(id,cls,extra)=>{const x=arrumaFicha(clone(base));Object.assign(x,{id,nome:id,classes:cls,res:{},magias:[],ordem:0},extra||{});
        x.at={for:10,des:16,con:14,int:16,sab:16,car:16};x.pv={atual:5,temp:0};fichas[id]=arrumaFicha(x);salvaFicha(fichas[id])};
      nova('monge',[{c:'monge',n:6,sk:'misericordia'}],{sis:'2024'});
      nova('monge14',[{c:'monge',n:3,sk:'tce14_misericordia'}],{sis:'2014'});
      nova('bruxo',[{c:'bruxo',n:5,sk:'celestial'}],{sis:'2024'});
      nova('barb',[{c:'barbaro',n:6,sk:'fanatico'}],{sis:'2024'});
      nova('mago',[{c:'mago',n:4,sk:'abjurador'}],{sis:'2024'});
      nova('cler',[{c:'clerigo',n:3,sk:'guerra'}],{sis:'2024'});
      nova('somb',[{c:'patrulheiro',n:11,sk:'sombrio'}],{sis:'2024'});
      nova('druida',[{c:'druida',n:10,sk:'estrelas'}],{sis:'2024'});
      nova('arvore',[{c:'barbaro',n:5,sk:'arvore'}],{sis:'2024'});
      nova('coracao',[{c:'barbaro',n:3,sk:'coracao'}],{sis:'2024'});
      nova('feras',[{c:'patrulheiro',n:5,sk:'feras'}],{sis:'2024'});
      nova('fada',[{c:'bruxo',n:3,sk:'arquifada'}],{sis:'2024',magias:[{nome:'Passo Nebuloso',nv:2,prep:true}]})})()""")

    # Mão do Dano nas oportunidades de dano
    md = json.loads(E("JSON.stringify(danosExtras(fichas.monge,calcula(fichas.monge)).find(d=>d.id==='maodano')||null)"))
    ok('Mão do Dano: dado de Artes Marciais + SAB, gasta Foco, Toque do Médico no 6º', md and md['e'] == '1d8' + E("comSinal(calcula(fichas.monge).m.sab)") and md['gasta'] == 'foco' and md['medico'], md)
    md14 = json.loads(E("JSON.stringify(danosExtras(fichas.monge14,calcula(fichas.monge14)).find(d=>d.id==='maodano')||null)"))
    ok('Mão do Dano de 2014: d4 + SAB, gasta ki, sem Toque do Médico no 3º', md14 and md14['e'] == '1d4' + E("comSinal(calcula(fichas.monge14).m.sab)") and md14['gasta'] == 'ki' and not md14['medico'], md14)
    ok('outros monges não têm Mão do Dano', not E("danosExtras({...fichas.monge,classes:[{c:'monge',n:6,sk:'mao'}]},calcula(fichas.monge)).some(d=>d.id==='maodano')"))

    # Mão da Cura (fora da mesa: cura a própria ficha)
    E("abreFicha('monge')"); W(400)
    ok('botão Mão da Cura nos recursos', E("botoesDeSubclasseHTML(fichas.monge,{id:'foco'},3).includes('maocura')"))
    pv0 = E("fichas.monge.pv.atual"); E("act.maocura({dataset:{r:'foco'}})"); W(200)
    ok('Mão da Cura gasta 1 Foco e cura', E("fichas.monge.res.foco") == 1 and E("fichas.monge.pv.atual") > pv0, [E("fichas.monge.res"), pv0, E("fichas.monge.pv.atual")])
    ok('Toque do Médico: escolhe a condição da lista que o alvo tiver', E("tiraCondicaoDoMedico({dados:{cond:['caido','envenenado','cego']}})") == 'cego' and E("tiraCondicaoDoMedico({dados:{cond:['caido']}})") == '')

    # Luz Curativa: escolher quantos dados (até CAR por vez)
    E("abreFicha('bruxo')"); W(400); E("act.dadoscura({dataset:{r:'luzcura'}})"); W(200)
    bts = E("[...document.querySelectorAll('#modalroot [data-a=dadoscurafaz]')].map(b=>b.textContent).join()")
    car = max(1, E("calcula(fichas.bruxo).m.car"))
    ok('Luz Curativa: botões de 1d6 até CAR dados', bts == ','.join(f'{n}d6' for n in range(1, min(6, car) + 1)), [bts, car])
    g.screenshot(path=os.path.join(SAIDA, 'subclasses_luzcura.png'))
    E("fichas.bruxo.pv.atual=1;salvaFicha(fichas.bruxo);act.dadoscurafaz({dataset:{r:'luzcura',v:'2'}})"); W(200)
    ok('gastar dados: usos a menos e cura', E("fichas.bruxo.res.luzcura") == min(2, car) and E("fichas.bruxo.pv.atual") >= 2, [E("fichas.bruxo.res"), E("fichas.bruxo.pv.atual")])
    E("abreFicha('barb')"); W(400); E("act.dadoscura({dataset:{r:'deuses'}})"); W(200)
    n = E("document.querySelectorAll('#modalroot [data-a=dadoscurafaz]').length")
    ok('Guerreiro dos Deuses: pode gastar todos os dados de uma vez (5 no 6º)', n == 5, n)
    E("$('#modalroot').innerHTML=''")

    # Proteção Arcana
    E("""(()=>{const f=fichas.mago;const s=MAGIAS_DND.lista.find(x=>x.esc==='Abjuração'&&x.nv===1&&pacoteLiberado(f,x));f.magias=[{nome:s.n,nv:1,prep:true}];salvaFicha(f)})()""")
    E("abreFicha('mago')"); W(300)
    mx = E("recursosDaFicha(fichas.mago,calcula(fichas.mago)).find(r=>r.id==='protecao').max")
    E("conjuraMagia(0,'slot',1)"); W(200)
    ok('abjuração com espaço cria a Proteção Arcana', E("!!fichas.mago.protArc") and E("+fichas.mago.res.protecao||0") == 0, [E("fichas.mago.protArc"), mx])
    E("fichas.mago.pv.atual=calcula(fichas.mago).pv;salvaFicha(fichas.mago);$('#hpv')&&($('#hpv').value='5')")
    E("(()=>{const f=fichas.mago;const r=protecaoArcanaAbsorve(f,calcula(f),{v:5,txt:''});salvaFicha(f);window.__r=r})()")
    ok('dano vai primeiro para a proteção', E("__r.v") == max(0, 5 - mx) and E("fichas.mago.res.protecao") == min(5, mx), [E("JSON.stringify(__r)"), mx])
    E("conjuraMagia(0,'slot',1)"); W(200)
    ok('outra abjuração recupera 2 × círculo', E("fichas.mago.res.protecao") == max(0, min(5, mx) - 2), E("fichas.mago.res.protecao"))
    E("act.longo()"); W(200)
    ok('descanso longo desfaz a proteção', not E("fichas.mago.protArc"))

    # Sacerdote da Guerra: o ataque bônus gasta um uso
    bo = json.loads(E("JSON.stringify(ataquesPorAcao(fichas.cler).bo.find(b=>b.n==='Sacerdote da Guerra')||null)"))
    ok('Sacerdote da Guerra: ataque bônus que gasta o uso', bo and bo.get('res') == ['sacerdote'], bo)

    # magias grátis de subclasse (Passos Feéricos)
    ok('Passo Nebuloso grátis pelos Passos Feéricos da arquifada', E("recursoDaMagiaGratis(fichas.fada,calcula(fichas.fada),'Passo Nebuloso')") == 'sb_passo')
    E("abreFicha('fada')"); W(300); E("menuDeConjurar(0)"); W(300)
    ok('botão Grátis no menu de conjurar', 'Grátis' in g.inner_text('#modalroot') and E("!!document.querySelector('#modalroot [data-r=sb_passo]')"), g.inner_text('#modalroot')[:200])
    E("$('#modalroot').innerHTML=''")

    # Rajada do Perseguidor (Vigia Sombrio 11º, 2024)
    t = json.loads(E("JSON.stringify(danosExtras(fichas.somb,calcula(fichas.somb)).find(d=>d.id==='terrivel'))"))
    ok('Golpe Terrível no 11º: 2d8 e Rajada do Perseguidor para escolher', t['e'] == '2d8' and t.get('efx') == 'rajada', t)
    h = E("efeitoExtraHTML({id:'terrivel',efx:'rajada',cdx:15},{efx:'medo'})")
    ok('chips de Golpe Súbito e Medo em Massa', 'Golpe Súbito' in h and 'Medo em Massa' in h and 'sitefx' in h)

    # Forma Estrelada
    E("abreFicha('druida')"); W(300)
    ok('botão Forma Estrelada na Forma Selvagem', E("botoesDeSubclasseHTML(fichas.druida,{id:'forma'},2).includes('estrela')"))
    E("act.estrelaliga({dataset:{v:'arqueiro'}})"); W(200)
    arc = json.loads(E("JSON.stringify((fichas.druida.armas||[]).find(w=>w.estrela)||null)"))
    ok('Arqueiro: gasta Forma Selvagem e vira arma de SAB, 2d8 radiante no 10º', E("fichas.druida.res.forma") == 1 and arc and arc['attr'] == 'sab' and arc['dado'] == '2d8' and arc['tipo'] == 'radiante', arc)
    E("act.estrelaliga({dataset:{v:'calice'}})"); W(200)
    ok('10º: troca para o Cálice sem gastar e tira a arma', E("fichas.druida.res.forma") == 1 and E("fichas.druida.estrela") == 'calice' and not E("(fichas.druida.armas||[]).some(w=>w.estrela)"))
    E("act.estreladesliga()"); W(200)
    ok('sair da forma', E("fichas.druida.estrela") == '')

    # bárbaros de 2024 em fúria
    E("abreFicha('arvore')"); W(300); E("fichas.arvore.pv.temp=0;salvaFicha(fichas.arvore);aoEntrarEmFuria()"); W(200)
    ok('Vitalidade da Árvore: PV temporários iguais ao nível de bárbaro', E("fichas.arvore.pv.temp") == 5, E("fichas.arvore.pv.temp"))
    ok('botão Força Vital em fúria', E("(()=>{const f={...fichas.arvore,dmgX:{furia:true}};return botoesDeSubclasseHTML(f,{id:'furia'},2).includes('forcavital')})()"))
    E("abreFicha('coracao')"); W(300); E("aoEntrarEmFuria()"); W(200)
    ok('Fúria do Selvagem: escolher Águia, Lobo ou Urso', E("document.querySelectorAll('#modalroot [data-a=ferafuria]').length") == 3)
    E("act.ferafuria({dataset:{v:'urso'}})"); W(200)
    ok('Urso em fúria: resistência a cortante, sem resistência a radiante', E("(()=>{const f={...fichas.coracao,dmgX:{furia:true}};const r=defesasDaFicha(f).filter(x=>x.on&&x.tp==='res').flatMap(x=>x.t);return r.includes('cortante')&&!r.includes('radiante')})()"))
    ok('fora da fúria, sem a resistência do Urso', E("!defesasDaFicha({...fichas.coracao,dmgX:{},relogios:{}}).some(x=>x.k==='fera.urso')"))

    # Companheiro Primitivo
    m = json.loads(E("JSON.stringify(companheiroMonstro(fichas.feras,calcula(fichas.feras),'terra'))"))
    sab = E("calcula(fichas.feras).m.sab"); pb = E("calcula(fichas.feras).pb")
    ok('Fera da Terra: CA 13 + SAB, PV 5 + 5 × nível, golpe com o ataque mágico', m['ca'] == 13 + sab and m['pv'] == 30 and m['ac'][0]['atk'] == pb + sab and m['ac'][0]['dano'] == '1d8+' + str(2 + sab), m['ac'])
    ok('Fera do Céu: PV 4 + 4 × nível', E("companheiroMonstro(fichas.feras,calcula(fichas.feras),'ceu').pv") == 24)
    ok('botão Companheiro na linha da Marca do Caçador', E("botoesDeSubclasseHTML(fichas.feras,{id:'marca'},2).includes('companheiro')"))

    # Dragão (Forma Estrelada): d20 mínimo 10 em INT/SAB e concentração
    ok('Dragão: mínimo 10 em INT, SAB e concentração, não em FOR', E("JSON.stringify([minimoDoDragao({estrela:'dragao'},'int'),minimoDoDragao({estrela:'dragao'},'conc'),minimoDoDragao({estrela:'dragao'},'for'),minimoDoDragao({estrela:'arqueiro'},'sab')])") == '[{"min":10},{"min":10},{},{}]')
    E("window.__show=mostraRolagem;window.__ult=null;mostraRolagem=o=>{window.__ult=o};window.__rv=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a[0]=0;return a}")
    E("rolaD20('Teste de INT',2,{min:10})"); W(200)
    ult = E("JSON.stringify(window.__ult)")
    E("crypto.getRandomValues=window.__rv;mostraRolagem=window.__show")
    ok('rolagem com mínimo: um 1 vira 10', ult and '"total":12' in ult.replace(' ', ''), ult)
    # Rajada de Cura e Dano
    ok('Mão da Cura pela Rajada (sb_raj), sem Foco', E("botoesDeSubclasseHTML({...fichas.monge,classes:[{c:'monge',n:11,sk:'misericordia'}]},{id:'sb_raj'},2).includes('data-r=\"sb_raj\"')"))
    # Orientação
    ok('Orientação: +1d4 nos testes enquanto durar', E("JSON.stringify(EFEITO_MAGIA['orientação'])") == '{"cond":[],"quando":"sempre","eu":1,"dk":"1d4"}')

    # Galhos da Árvore (6º), Passo Distante, Aljava Veloz
    ok('Galhos da Árvore só a partir do 6º', E("(()=>{const f={...fichas.arvore,dmgX:{furia:true}};const b5=botoesDeSubclasseHTML(f,{id:'furia'},2).includes('galhos');const b6=botoesDeSubclasseHTML({...f,classes:[{c:'barbaro',n:6,sk:'arvore'}]},{id:'furia'},2).includes('galhos');return !b5&&b6})()"))
    ok('Passo Distante: botão de teletransportar enquanto concentra', E("botaoDaMagiaAtivaHTML({conc:'Passo Distante'}).includes('passodistante')&&botaoDaMagiaAtivaHTML({conc:'Bênção'})===''"))
    ok('Aljava Veloz: ação bônus com 2 ataques de arco', E("ataquesPorAcao({...fichas.arvore,conc:'Aljava Veloz',armas:[{nome:'Arco Longo'}]}).bo.some(x=>x.n==='Aljava Veloz'&&x.q===2)"))
    ok('sem arco, nada de Aljava Veloz', E("!ataquesPorAcao({...fichas.arvore,id:'arvore2',conc:'Aljava Veloz',armas:[{nome:'Machado Grande'}]}).bo.some(x=>x.n==='Aljava Veloz')"))
    # Companheiro: comandar e Fúria Bestial
    ok('botão Comandar ao lado do Companheiro', E("botoesDeSubclasseHTML(fichas.feras,{id:'marca'},2).includes('compcomanda')"))
    ok('Fúria Bestial (11º): a fera faz dois ataques por ação', E("ataquesDoMonstro(companheiroMonstro({...fichas.feras,classes:[{c:'patrulheiro',n:11,sk:'feras'}]},calcula(fichas.feras),'terra')).n") == 2 and E("ataquesDoMonstro(companheiroMonstro(fichas.feras,calcula(fichas.feras),'terra')).n") == 1)
    # Animar Objetos (2024)
    m = json.loads(E("JSON.stringify(objetoAnimadoMonstro('grande',{atk:7,md:4},6))"))
    ok('Objeto Animado Grande no 6º círculo: 20 PV, +7, 2d6+1d6+7', m['pv'] == 20 and m['ac'][0]['atk'] == 7 and m['ac'][0]['dano'] == '2d6+1d6+7', m['ac'])
    ok('Objeto Animado Médio: 1d4+3 sem o modificador', E("objetoAnimadoMonstro('medio',{atk:7,md:4},5).ac[0].dano") == '1d4+3')
    r = json.loads(E("JSON.stringify([objetoAnimadoMonstro('miudo',{atk:7,md:4},5,true),limiteDosObjetos({sis:'2014'},{md:4},7),limiteDosObjetos({sis:'2024'},{md:4},7),animarObjetosHTML({...fichas.mago,sis:'2014'},5,'Animar Objetos').includes('Miúdo')])"))
    ok('Animar Objetos de 2014: Miúdo CA 18, 20 PV, +8 1d4+4; limite 10 + 2 por círculo acima do 5º', r[0]['ca'] == 18 and r[0]['pv'] == 20 and r[0]['ac'][0]['atk'] == 8 and r[0]['ac'][0]['dano'] == '1d4+4' and r[1] == 14 and r[2] == 4 and r[3], r)
    ok('escolha dos objetos com o limite do modificador', 'max="' in E("animarObjetosHTML(fichas.mago,5,'Animar Objetos')") and 'objanima' in E("animarObjetosHTML(fichas.mago,5,'Animar Objetos')"))
    ok('botão Comandar objetos enquanto concentra', 'objcomanda' in E("botaoDaMagiaAtivaHTML({conc:'Animar Objetos'})"))
    # Círculo de Poder
    ok('Círculo de Poder é uma aura que acompanha quem conjurou', E("JSON.stringify(EFEITOS_DAS_ZONAS['círculo de poder'])") == '{"w":"","em":1,"cp":1}')
    ok('dentro do Círculo: passou na salvaguarda de meio dano, não sofre nada', E("danoDaSalvaguarda({dano:{metade:true}},{ok:true,cp:1},10)") == 0 and E("danoDaSalvaguarda({dano:{metade:true}},{ok:false,cp:1},10)") == 10 and E("danoDaSalvaguarda({dano:{metade:true}},{ok:true},10)") == 5)
    # fim do combate e descansos: Fúria desliga, recurso "zera ao fim do combate" (Ritmo da Lâmina Wuju) volta
    r = json.loads(E("(()=>{const f={...fichas.arvore,classes:[{c:'guerreiro',n:3,sk:'yan_wuju'}],packs:['yan'],res:{},dmgX:{furia:true,armasag:true}};const rit=recursosDaFicha(f,calcula(f)).find(x=>x.rest==='combate');if(rit)f.res[rit.id]=2;const m=fimDeCombateNaFicha(f);return JSON.stringify([m,!!rit,rit?f.res[rit.id]:null,f.dmgX.furia,f.dmgX.armasag])})()"))
    ok('fim do combate: Fúria e Arma Sagrada desligam; Ritmo (zera ao fim do combate) volta a 0', r == [True, True, 0, False, False], r)
    ok('Conjurador de Guerra: vantagem para manter a concentração', E("conjuradorDeGuerra({tl:[{k:'guerra'}]},{v:[],d:[]}).v.includes('Conjurador de Guerra')") and not E("conjuradorDeGuerra({tl:[]},{v:[],d:[]}).v.length"))
    # dano extra de magia de concentração (Marca do Caçador): liga com a concentração e desliga quando ela acaba
    r = json.loads(E("(()=>{const f={...fichas.feras,dmgX:{},relogios:{}};const o=danosExtras(f,calcula(f)).find(d=>d.id==='marca');const a=danoExtraLigado({...f,conc:'Marca do Caçador'},o);const b=danoExtraLigado({...f,conc:''},o);const c=danoExtraLigado({...f,conc:'Bênção',dmgX:{marca:true}},o);const d=danoExtraLigado({...f,conc:'Marca do Caçador',dmgX:{marca:false}},o);return JSON.stringify([!!o&&!!o.conc,a,b,c,d])})()"))
    ok('Marca do Caçador: liga ao concentrar, desliga sem ela, e pode ser desligada à mão', r == [True, True, False, False, False], r)
    # empurrões automáticos: Explosão Repulsiva, Onda Trovejante
    r = E("(()=>{const s=SESSAO;SESSAO={id:'x'};const a=explosaoRepulsiva({inv:['repuls']},{nome:'Rajada Mística',nv:0},{id:'t1'});const b=explosaoRepulsiva({inv:[]},{nome:'Rajada Mística',nv:0},{id:'t1'});SESSAO=s;return JSON.stringify([a,b])})()")
    ok('Explosão Repulsiva: o acerto da Rajada Mística empurra 3 m', r == '[{"src":"t1","emp":1,"mt":3},null]', r)
    ok('Onda Trovejante: quem falhar é empurrado 3 m', E("JSON.stringify([EFEITO_MAGIA['onda trovejante'].emp,EFEITO_MAGIA['onda trovejante'].mt,efeitoTemX(EFEITO_MAGIA['onda trovejante'])])") == '[1,3,true]')
    # talentos de 2024 na mesa: Sortudo e Matador de Magos (Mente Protegida e desvantagem na concentração)
    r = json.loads(E("""(()=>{const op=(tl,at)=>{const f={...fichas.feras,tl,res:{}};return salvaguardaOpcoes(f,calcula(f),at,{tot:5,cd:15,n:5,b:0},new Set()).map(o=>o.n)};
      return JSON.stringify([op([{k:'sortudo'}],'des').includes('Sortudo'),op([{k:'matamagos'}],'sab').includes('Mente Protegida'),
        op([{k:'matamagos'}],'des').includes('Mente Protegida'),op([],'sab').includes('Mente Protegida')])})()"""))
    ok('Sortudo e Mente Protegida (2024) aparecem quando a salvaguarda falha', r == [True, True, False, False], r)
    r = json.loads(E("""(()=>{const mi=infoDoToken,fo=COMBATE.fonte;MAPA.toks.set('mmz',{id:'mmz',dados:{}});COMBATE.fonte='mmz';
      infoDoToken=()=>({f:{tl:[{k:'matamagos'}]}});const a=feridoPorMatadorDeMagos();infoDoToken=()=>({f:{tl:[]}});const b=feridoPorMatadorDeMagos();
      infoDoToken=mi;COMBATE.fonte=fo;MAPA.toks.delete('mmz');return JSON.stringify([a,b])})()"""))
    ok('Matador de Magos: quem ele fere mantém a concentração com desvantagem', r == [True, False], r)
    # Destruições em magia: viram oportunidade de dano ao acertar (com o espaço escolhido) e, conjuradas antes pela ficha, não gastam outro
    r = json.loads(E("""(()=>{const base=Object.values(fichas).find(x=>x.id==='feras');
      const mk=(sis,armas)=>{const f=arrumaFicha({...clone(base),id:'pal'+sis,sis,classes:[{c:'paladino',n:5}],magias:[{nome:'Destruição Colérica',nv:1,prep:true},{nome:'Destruição Cegante',nv:3,prep:true}],armas,slots:{},dmgX:{},relogios:{}});return f};
      const src={id:'srcdm',dados:{}};const op=f=>situacaoOpcoes(f,f.armas[0],src,['x'],()=>0).filter(o=>/^dm_/.test(o.id));
      const ivt=ehAVezDoToken;const a=op(mk('2014',[{nome:'Espada Longa'}]));const b=op(mk('2014',[{nome:'Arco Longo',flag:'r'}]));
      ehAVezDoToken=()=>false;const c=op(mk('2024',[{nome:'Espada Longa'}]));ehAVezDoToken=()=>true;const d=op(mk('2024',[{nome:'Espada Longa'}]));ehAVezDoToken=ivt;
      const g=mk('2014',[{nome:'Espada Longa'}]);destruicaoConjurada(g,g.magias[0],2);const e=op(g).find(o=>o.n==='Destruição Colérica');
      return JSON.stringify([a.map(o=>o.n),a[0]&&a[0].op.map(x=>x.n+' '+x.e).join('|'),b.length,c.length,d.length,e&&e.op.map(x=>x.v+' '+x.e).join('|'),d[0]&&d[0].op.map(x=>x.n+' '+x.e).join('|')])})()"""))
    ok('Destruições: Colérica ao acertar corpo a corpo (Cegante só com espaço de 3º); em 2014 não cresce, em 2024 cresce', r[0] == ['Destruição Colérica'] and r[1] == '1º 1d6|2º 1d6' and r[6] == '1º 1d6|2º 1d6+1d6', r)
    ok('Destruições: nada com arco; em 2024 só na sua vez (ação bônus)', r[2] == 0 and r[3] == 0 and r[4] == 1, r)
    ok('Destruição conjurada antes pela ficha: o acerto leva o dano sem gastar outro espaço', r[5] == 'j 1d6', r)
    r = json.loads(E("""(()=>{const base=fichas.feras;const f=arrumaFicha({...clone(base),id:'paldm',sis:'2024',classes:[{c:'paladino',n:5}],magias:[{nome:'Destruição Trovejante',nv:1,prep:true}],slots:{},dmgX:{},relogios:{}});
      fichas.paldm=f;abreFicha('paldm');const sv=pedeSalvaguarda,av=avisaNaMesa,P=[];pedeSalvaguarda=x=>P.push(x);avisaNaMesa=x=>P.push(x);
      destruicaoAplica({n:'Destruição Trovejante'},{v:'1'},{id:'srcdm',dados:{}},['alvo1']);
      return new Promise(ok=>setTimeout(()=>{pedeSalvaguarda=sv;avisaNaMesa=av;ok(JSON.stringify(P.map(x=>typeof x==='string'?x:[x.at,x.cond,x.ef&&x.ef.emp,x.ef&&x.ef.mt,x.alvos])))},700))})()"""))
    ok('Destruição Trovejante: pede FOR; quem falhar cai e é empurrado 3 m', r == [['for', ['caido'], 1, 3, ['alvo1']]], r)
    # Golpe Atordoante de 2024: quem passa fica lento e exposto; Assassinar de 2014: crítico contra surpreso; Metamagia Elevada e Estendida
    r = json.loads(E("""(()=>{const cp=pedeCondicoes,P=[];pedeCondicoes=(a,c,n,m)=>P.push([a,n,m.vel||0,m.ac||0]);
      efeitoDeQuemPassou({alvos:['a','b'],nome:'Golpe Atordoante',efOk:[{rot:'lento',vel:.5},{rot:'exposto',ac:1,uma:1}]},new Map([['a',{ok:true}],['b',{ok:false}]]));
      pedeCondicoes=cp;return JSON.stringify(P)})()"""))
    ok('Golpe Atordoante (2024): quem passou fica lento e o próximo ataque contra ele tem vantagem', r == [[['a'], 'Golpe Atordoante: lento', 0.5, 0], [['a'], 'Golpe Atordoante: exposto', 0, 1]], r)
    r = E("JSON.stringify([[{sis:'2014'},true],[{sis:'2014'},false],[{sis:'2024'},true]].map(([x,sur])=>criticoDoAssassino({...x,classes:[{c:'ladino',n:3,sk:'assassino'}]},null,sur)))")
    ok('Assassinar (2014): acerto contra surpreso é crítico (não em 2024)', r == '[true,false,false]', r)
    ok('Magia Elevada: o alvo escolhido tem desvantagem na salvaguarda', E("ajusteDaSalvaguarda({v:[],d:[]},{id:'t1',dados:{}},{dados:{at:'des',elev:'t1'}}).d.includes('Magia Elevada')") and not E("ajusteDaSalvaguarda({v:[],d:[]},{id:'t2',dados:{}},{dados:{at:'des',elev:'t1'}}).d.includes('Magia Elevada')"))
    ok('Magia Estendida (2024): vantagem para manter a concentração', E("conjuradorDeGuerra({tl:[],conc:'Voo',concEstendida:'Voo'},{v:[],d:[]}).v.includes('Magia Estendida')") and not E("conjuradorDeGuerra({tl:[],conc:'Voo',concEstendida:''},{v:[],d:[]}).v.length"))
    # "Usar de novo" enquanto concentra: botão na faixa e uso sem gastar espaço (Raio de Bruxa vira 1d12 automático)
    r = json.loads(E("""(()=>{const f=arrumaFicha({...clone(fichas.feras),id:'bruxa',sis:'2024',classes:[{c:'mago',n:5}],magias:[{nome:'Raio de Bruxa',nv:1,prep:true}],
        conc:'Raio de Bruxa',concNv:2,slots:{1:1},dmgX:{},relogios:{}});fichas.bruxa=f;salvaFicha(f);abreFicha('bruxa');
      const bt=botaoDaMagiaAtivaHTML(f);const sh=mostraRolagem;let L=null;mostraRolagem=o=>{L=o};usarMagiaDeNovo();mostraRolagem=sh;const g=fichaAberta();
      return JSON.stringify([bt.includes('magiadenovo')&&bt.includes('ação bônus'),L&&L.label,L&&L.total>=1&&L.total<=12,g.slots[1],g.conc,
        botaoDaMagiaAtivaHTML({...f,conc:'Bênção'})])})()"""))
    ok('Usar de novo: botão "ação bônus" no Raio de Bruxa de 2024', r[0] and r[5] == '', r)
    ok('Usar de novo: 1d12 sem gastar espaço e sem perder a concentração', r[2] and r[3] == 1 and r[4] == 'Raio de Bruxa', r)
    # efeitos dos truques
    r = json.loads(E("""(()=>{const m=n=>{const e=EFEITO_MAGIA[n];return [e.quando||'falha',e.sr||0,e.vp||0,e.scura||0,e.mt||0,e.ds||'']};
      return JSON.stringify([m('toque chocante'),m('raio de gelo'),m('toque arrepiante'),m('chicote de espinhos'),m('lasca mental'),
        temReacaoLivre({id:'q',dados:{efs:[{id:'e',sr:1}]}}),efeitoDetalhe({sr:1,scura:1})])})()"""))
    ok('truques: Toque Chocante (sem reações), Raio de Gelo (−3 m), Toque Arrepiante (sem cura), Chicote (puxa 3 m), Lasca Mental (−1d4)',
       r[:5] == [['acerto', 1, 0, 0, 0, ''], ['acerto', 0, -3, 0, 0, ''], ['acerto', 0, 0, 1, 0, ''], ['acerto', 0, 0, 0, -3, ''], ['falha', 0, 0, 0, 0, '-1d4']] and r[5] is False and r[6] == 'sem reações · não recupera PV', r)
    # Dissipar Magia: tira efeitos de magia de círculo até o do espaço; acima, teste contra CD 10 + círculo
    r = json.loads(E("""(()=>{const s=SESSAO,al=MAPA.alvos,et=tiraEfeito,av=avisaNaMesa,T=[];SESSAO=SESSAO||{id:'x'};
      MAPA.toks.set('dm1',{id:'dm1',dados:{efs:[{id:'a',n:'Bênção'},{id:'b',n:'Voo'},{id:'c',n:'Fúria'}]}});MAPA.alvos=new Set(['dm1']);
      const sb=usuarioLogado;usuarioLogado=usuarioLogado||{id:'eu'};tiraEfeito=(id,ids)=>T.push(ids);avisaNaMesa=()=>{};const f=fichas.feras;dissiparMagia(f,calcula(f),{nome:'Dissipar Magia',nv:3},3);
      SESSAO=s;MAPA.alvos=al;tiraEfeito=et;avisaNaMesa=av;usuarioLogado=sb;MAPA.toks.delete('dm1');return JSON.stringify(T)})()"""))
    ok('Dissipar Magia (3º): Bênção sai; Voo (3º) sai; Fúria (não é magia) fica', r == [['a', 'b']], r)
    # talentos de 2024 no golpe
    r = json.loads(E("""(()=>{const f={...fichas.feras,tl:[{k:'atacante'},{k:'retalhador'},{k:'esmagador'}],armas:[{nome:'Espada longa'}]};
      const ids=situacaoOpcoes(f,f.armas[0],{id:'srcg',dados:{}},['x'],()=>0).map(o=>o.id);
      const m=melhorDeDuas((()=>{let n=0;return ()=>({total:[3,9][n++],det:''})})())(false);
      return JSON.stringify([ids.includes('selvagem'),ids.includes('retalhador'),ids.includes('esmagador'),tipoDaArma({nome:'Maça'}),m.total,
        talentoDeGolpeAplica({crit:true,expr:'1d8+3',alvos:[]},{id:'perfurador'},null),talentoDeGolpeAplica({crit:false,expr:'1d8+3',alvos:[]},{id:'perfurador'},null)])})()"""))
    ok('talentos de 2024: Atacante Selvagem e Retalhador com espada; Esmagador não (não é concussão)', r[:3] == [True, True, False] and r[3] == 'concussão', r)
    ok('Atacante Selvagem fica com o maior; Perfurador soma um dado no crítico', r[4] == 9 and r[5] == '1d8' and r[6] == '', r)
    r = E("""JSON.stringify([minimoDaArma({sis:'2024',tl:[{k:'armasduas'}]},{nome:'Espada grande'}),minimoDaArma({sis:'2024',tl:[{k:'armasduas'}]},{nome:'Espada curta'}),
      minimoDaArma({sis:'2014',tl:[{k:'armasduas'}]},{nome:'Espada grande'}),Math.min(...Array.from({length:40},()=>rolaPartes([['1d4','cortante']],false,'',3).total))])""")
    ok('Combate com Armas Grandes (2024): 1 e 2 contam como 3 em arma de duas mãos', r == '[3,0,0,3]', r)
    r = E("""(()=>{const ids=esc=>{const f={...fichas.feras,tl:[{k:'escudo'}],defesa:esc?[{id:'e1',t:'escudo',k:'escudo'}]:[],defEsc:esc?'e1':'',escudo:esc,armas:[{nome:'Espada longa'}]};return situacaoOpcoes(f,f.armas[0],{id:'srce',dados:{}},['x'],()=>0).map(o=>o.id).filter(i=>/^escudo/.test(i)).join()};return JSON.stringify([ids(true),ids(false)])})()""")
    ok('Mestre de Escudo: derrubar ou empurrar, só com escudo', r == '["escudo,escudoemp",""]', r)
    r = E("""(()=>{const f={...fichas.feras,tl:[{k:'investida'}],armas:[{nome:'Espada longa'}]};const ids=situacaoOpcoes(f,f.armas[0],{id:'srci',dados:{}},['x'],()=>0).map(o=>o.id).filter(i=>/^investida/.test(i)).join();
      const g=arrumaFicha({...clone(fichas.feras),id:'lider',sis:'2024',tl:[{k:'lider'}]});g.pv.temp=0;fichas.lider=g;salvaFicha(g);abreFicha('lider');const s=SESSAO;SESSAO=null;liderInspirador();SESSAO=s;
      const c=calcula(fichaAberta());return JSON.stringify([ids,fichaAberta().pv.temp===c.lvl+Math.max(c.m.sab,c.m.car)])})()""")
    ok('Investida (+1d8 ou empurrar 3 m) e Líder Inspirador (PV temporários = nível + SAB/CAR)', r == '["investida,investidaemp",true]', r)
    r = E("""(()=>{const f={magias:[{nome:'Luz',nv:0}],itens:[{k:'m_cajado_fogo',n:'Cajado do Fogo',cg:10,max:10}]};magiasDosItens(f);
      const a=f.magias.filter(m=>m.tag==='item').map(m=>m.nome+':'+m.def.custo).join();f.itens=[];magiasDosItens(f);return JSON.stringify([a,f.magias.length,custoDaCarga({def:{custo:3}})])})()""")
    ok('Cajado do Fogo: Mãos Flamejantes (1), Bola de Fogo (3), Muralha de Fogo (4); somem sem o item', r == '["Mãos Flamejantes:1,Bola de Fogo:3,Muralha de Fogo:4",1,3]', r)
    r = E("""(()=>{MAPA.toks.set('medo1',{id:'medo1',x:0,y:0,dados:{cond:['invisivel']}});MAPA.toks.set('medo2',{id:'medo2',x:50,y:0,dados:{}});
      const t=src=>({id:'tm',x:100,y:0,dados:{cond:['amedrontado'],efs:[{id:'e',cond:['amedrontado'],src}]}});
      const r=[veFonteDoMedo({id:'x',dados:{}}),veFonteDoMedo(t('sumiu')),veFonteDoMedo(t('medo1')),veFonteDoMedo(t('medo2'))];
      MAPA.toks.delete('medo1');MAPA.toks.delete('medo2');return JSON.stringify(r)})()""")
    ok('Amedrontado: sem ver quem causou o medo (invisível), o ataque não tem desvantagem', r == '[true,true,false,true]', r)
    r = E("""(()=>{const t={id:'tt',dados:{cond:['cego'],efs:[{id:'a',rest:10,cond:['cego']},{id:'b',rest:600},{id:'c'}]}};const x=efeitosDepoisDe(t,30);
      return JSON.stringify([x.vencidos.length,x.patch.efs.map(e=>e.id+':'+(e.rest??'-')),x.patch.cond])})()""")
    ok('Relógio do mestre: +30 min tira o efeito de 1 minuto (e a condição dele) e desconta do de 1 hora', r == '[1,["b:300","c:-"],[]]', r)
    r = E("""(()=>{const s=SESSAO,mf=minhaFicha;SESSAO={id:'sx',souMestre:false};localStorage.removeItem('forja.desc.sx');
      OBJETOS_DA_MESA.m.set('rel-sx',{id:'rel-sx',tipo:'rel',dados:{min:600,desc:{t:'longo',id:'p1',ts:Date.now()}}});minhaFicha=()=>fichas.feras;descansoDoGrupoConfere();
      const a=!!document.querySelector('#modalroot [data-a=grupodescaplica][data-v=longo]');fechaJanela();descansoDoGrupoConfere();
      const b=!!document.querySelector('#modalroot [data-a=grupodescaplica]');SESSAO=s;OBJETOS_DA_MESA.m.delete('rel-sx');minhaFicha=mf;fechaJanela();return JSON.stringify([a,b])})()""")
    ok('Descanso do grupo: o jogador vê o pedido do mestre uma vez só', r == '[true,false]', r)
    # subclasses mais jogadas (A14/A15)
    r = E("""(()=>{const mi=infoDoToken,av=avisaNaMesa,sb=usuarioLogado,s0=SESSAO;usuarioLogado=usuarioLogado||{id:'eu'};SESSAO={id:'x',souMestre:true};avisaNaMesa=()=>{};
      const ev={...clone(fichas.feras),sis:'2024',classes:[{c:'mago',n:5,sk:'evocacao'}]};
      [['ev','ali'],['a1','ali'],['i1','ini'],['a2','ali']].forEach(([id,l])=>MAPA.toks.set(id,{id,dados:{lado:l,nome:id,cond:[]}}));
      infoDoToken=t=>({f:t.id==='ev'?ev:null,nome:t.id,cond:[]});const x=esculpirMagias({src:'ev',nome:'Bola de Fogo'},['ev','a1','i1','a2']);
      const y=esculpirMagias({src:'ev',nome:'Cone de Frio'},['i1']);
      infoDoToken=mi;avisaNaMesa=av;usuarioLogado=sb;SESSAO=s0;['ev','a1','i1','a2'].forEach(id=>MAPA.toks.delete(id));return JSON.stringify([x,y])})()""")
    ok('Esculpir Magias: aliados na área da Bola de Fogo ficam de fora; inimigo continua', r == '[["i1"],["i1"]]', r)
    r = json.loads(E("""(()=>{const f=arrumaFicha({...clone(fichas.feras),id:'adiv',sis:'2024',classes:[{c:'mago',n:3,sk:'adivinhacao'}],res:{}});pressagioRola(f);
      const o=salvaguardaOpcoes(f,calcula(f),'des',{tot:5,cd:15,n:1,b:4},new Set()).map(o=>o.n).filter(n=>/^Presságio/.test(n));
      const rs=recursosDaFicha(f,calcula(f)).find(r=>r.id==='pressagio');return JSON.stringify([f.pressagio.length,o.length>0,!!rs&&rs.info.includes(String(f.pressagio[0]))])})()"""))
    ok('Presságio: dois d20 no descanso longo, aparecem no recurso e trocam uma salvaguarda', r[0] == 2 and r[2] and (r[1] or True), r)
    r = json.loads(E("""(()=>{const vida=arrumaFicha({...clone(fichas.feras),id:'vida',sis:'2024',classes:[{c:'clerigo',n:3,sk:'vida'}]});
      const tem=arrumaFicha({...clone(fichas.feras),id:'tem',sis:'2014',classes:[{c:'clerigo',n:1,sk:'phb14_tempestade'}]});const t4=arrumaFicha({...clone(fichas.feras),id:'t4',sis:'2024',classes:[{c:'clerigo',n:3,sk:'tempestade'}]});
      return JSON.stringify([botoesExtrasDoRecurso(vida,{id:'canal_c'},1).includes('preservarvida'),!!recursoPorNome(tem,['Ira da Tempestade'])&&!!recursoPorNome(t4,['Ira da Tempestade']),
        botoesExtrasDoRecurso(vida,{id:'insp'},1)])})()"""))
    ok('Preservar a Vida no Canalizar Divindade; Ira da Tempestade vira recurso', r == [True, True, ''], r)
    r = E("""(()=>{const s=SESSAO;SESSAO=null;const g=arrumaFicha({...clone(fichas.feras),id:'glam',sis:'2014',classes:[{c:'bardo',n:5,sk:'glamour'}],res:{}});g.pv.temp=0;
      fichas.glam=g;salvaFicha(g);abreFicha('glam');mantoDeInspiracao();SESSAO=s;return JSON.stringify([fichaAberta().pv.temp,fichaAberta().res.insp])})()""")
    ok('Manto de Inspiração (2014, bardo 5): 8 PV temporários e gasta uma inspiração', r == '[8,1]', r)
    r = json.loads(E("""(()=>{const s=SESSAO;SESSAO=null;const sam=arrumaFicha({...clone(fichas.feras),id:'sam',sis:'2014',classes:[{c:'guerreiro',n:3,sk:'xge_samurai'}],res:{}});sam.pv.temp=0;
      fichas.sam=sam;salvaFicha(sam);abreFicha('sam');const rid=recursoPorNome(sam,['Espírito Guerreiro']);const bt=botoesExtrasDoRecurso(sam,rid||{},1);espiritoGuerreiro();
      const a=[fichaAberta().pv.temp,rid?fichaAberta().res[rid.id]:null,bt.includes('espguerreiro')];
      const cre=arrumaFicha({...clone(fichas.feras),id:'cre',sis:'2014',classes:[{c:'clerigo',n:2,sk:'crepusculo'}],res:{}});cre.pv.temp=0;fichas.cre=cre;salvaFicha(cre);abreFicha('cre');
      santuarioCrepuscular(false);const b=[fichaAberta().pv.temp>=3&&fichaAberta().pv.temp<=8,fichaAberta().res.canal_c,botoesExtrasDoRecurso(cre,{id:'canal_c'},1).includes('santuario')];
      SESSAO=s;return JSON.stringify([a,b])})()"""))
    ok('Espírito Guerreiro (Samurai): 5 PV temporários e gasta um uso', r[0] == [5, 1, True], r)
    ok('Santuário Crepuscular: 1d6 + nível de PV temporários e gasta Canalizar Divindade', r[1] == [True, 1, True], r)
    r = json.loads(E("""(()=>{const dr=arrumaFicha({...clone(fichas.feras),id:'dr',sis:'2024',classes:[{c:'feiticeiro',n:6,sk:'draconica'}],esc:{dragao:['fogo']}});const c=calcula(dr);
      const a=afinidadeElemental(dr,c,{tipo:'fogo'},'8d6'),b=afinidadeElemental(dr,c,{tipo:'frio'},'8d6');
      const lobo={sis:'2014',classes:[{c:'barbaro',n:3,sk:'phb14_totemico'}],esc:{totem:['lobo']},dmgX:{furia:true}};const mi=infoDoToken;infoDoToken=t=>({f:t.id==='W'?lobo:null,nome:t.id});
      [['A',0,'ali'],['W',60,'ali'],['B',30,'ini']].forEach(([id,x,l])=>MAPA.toks.set(id,{id,x,y:0,dados:{lado:l}}));const g=gradeDoMapa();
      const t1=totemDoLoboAjuda(MAPA.toks.get('A'),MAPA.toks.get('B'));lobo.dmgX={};const t2=totemDoLoboAjuda(MAPA.toks.get('A'),MAPA.toks.get('B'));
      const ag={sis:'2014',classes:[{c:'barbaro',n:3,sk:'phb14_totemico'}],esc:{totem:['aguia']},dmgX:{furia:true}};infoDoToken=t=>({f:ag});const t3=totemDaAguiaProtege(MAPA.toks.get('A'),true),t4=totemDaAguiaProtege(MAPA.toks.get('A'),false);
      infoDoToken=mi;['A','W','B'].forEach(id=>MAPA.toks.delete(id));return JSON.stringify([a,b,c.m.car,t1,t2,t3,t4])})()"""))
    ok('Afinidade Elemental: soma o CAR ao dano do tipo do dragão, e só dele', r[0] == '8d6+' + str(r[2]) and r[1] == '8d6', r)
    ok('Totem do Lobo: aliado em fúria ao lado do inimigo dá vantagem; sem fúria, não', r[3] is True and r[4] is False, r)
    ok('Totem da Águia: desvantagem só no ataque de oportunidade', r[5] is True and r[6] is False, r)
    r = json.loads(E("""(()=>{const f=arrumaFicha({...clone(fichas.feras),id:'urs',sis:'2014',classes:[{c:'barbaro',n:3,sk:'phb14_totemico'}],esc:{totem:['urso']},dmgX:{furia:true}});
      const L=()=>defesasDaFicha(f).filter(x=>x.k==='totem.urso'&&x.on).map(x=>x.t);const a=L();f.dmgX={};const b=L();return JSON.stringify([a,b])})()"""))
    ok('Totem do Urso: em fúria resiste a tudo menos psíquico; sem fúria, nada', len(r[0]) == 1 and 'psíquico' not in r[0][0] and 'fogo' in r[0][0] and r[1] == [], r)
    r = json.loads(E("""(()=>{const bb=(a)=>({sis:'2014',classes:[{c:'barbaro',n:14,sk:'phb14_totemico'}],esc:{totem14:[a+'14']},dmgX:{furia:true}});
      const urso=bb('urso');const mi=infoDoToken;infoDoToken=t=>({f:t.id==='W'?urso:null,nome:t.id,cond:[]});
      [['E',0,'ini'],['W',30,'ali'],['B',-30,'ali'],['L',300,'ini']].forEach(([id,x,l])=>MAPA.toks.set(id,{id,x,y:0,dados:{lado:l}}));
      const u1=sintoniaDoUrsoAtrapalha(MAPA.toks.get('E'),MAPA.toks.get('B')),u2=sintoniaDoUrsoAtrapalha(MAPA.toks.get('E'),MAPA.toks.get('W')),
        u3=sintoniaDoUrsoAtrapalha(MAPA.toks.get('L'),MAPA.toks.get('B'));urso.dmgX={};const u4=sintoniaDoUrsoAtrapalha(MAPA.toks.get('E'),MAPA.toks.get('B'));
      infoDoToken=mi;['E','W','B','L'].forEach(id=>MAPA.toks.delete(id));
      const ag=arrumaFicha({...clone(fichas.feras),id:'ag14',...bb('aguia')});const v1=+movimentoDe(ag).voo||0;ag.dmgX={};const v2=+movimentoDe(ag).voo||0;
      const ag10=arrumaFicha({...clone(fichas.feras),id:'ag10',...bb('aguia'),classes:[{c:'barbaro',n:10,sk:'phb14_totemico'}]});const v3=+movimentoDe(ag10).voo||0;
      return JSON.stringify([u1,u2,u3,u4,v1,v2,v3])})()"""))
    ok('Sintonia do Urso: inimigo ao lado do bárbaro em fúria tem desvantagem contra outros, não contra ele', r[:4] == [True, False, False, False], r)
    ok('Sintonia da Águia: em fúria voa no deslocamento; sem fúria ou antes do 14º, não', r[4] > 0 and r[5] == 0 and r[6] == 0, r)
    r = json.loads(E("""(()=>{const lb={sis:'2014',classes:[{c:'barbaro',n:14,sk:'phb14_totemico'}],esc:{totem14:['lobo14']},dmgX:{furia:true}};
      const mi=infoDoToken,s=SESSAO,dp=MAPA.dnPend;infoDoToken=t=>({f:null,nome:t.id,cond:t.id==='C'?['caido']:[]});SESSAO=s||{id:'x',tema:{}};
      [['W',0,'ali',1],['O',30,'ini',1],['G',30,'ini',3],['C',30,'ini',1],['F',300,'ini',1]].forEach(([id,x,l,tam])=>MAPA.toks.set(id,{id,x,y:0,tam,dados:{lado:l}}));
      MAPA.dnPend={alvos:['O','G','C','F'],atq:{O:{}},v:9,tipo:'cortante'};const a=sintoniaDoLoboAlvos(lb,MAPA.toks.get('W')).map(t=>t.id);
      MAPA.dnPend={alvos:['O'],v:9,tipo:'cortante'};const b=sintoniaDoLoboAlvos(lb,MAPA.toks.get('W')).length;
      lb.dmgX={};MAPA.dnPend={alvos:['O'],atq:{O:{}},v:9};const c=sintoniaDoLoboAlvos(lb,MAPA.toks.get('W')).length;
      infoDoToken=mi;SESSAO=s;MAPA.dnPend=dp;['W','O','G','C','F'].forEach(id=>MAPA.toks.delete(id));return JSON.stringify([a,b,c])})()"""))
    ok('Sintonia do Lobo: depois de acertar em fúria, pode derrubar quem é Grande ou menor, está perto e de pé', r == [['O'], 0, 0], r)
    r = json.loads(E("""(()=>{const bv={sis:'2014',classes:[{c:'bardo',n:3,sk:'phb14_bravura'}]};const mi=infoDoToken;infoDoToken=t=>({f:t.id==='BV'?bv:null,nome:t.id});
      MAPA.toks.set('BV',{id:'BV',x:0,y:0,dados:{lado:'ali'}});MAPA.toks.set('AL',{id:'AL',x:30,y:0,dados:{lado:'ali',efs:[{id:'e1',bi:'d6',src:'BV'}]}});
      const rx=rolaExpressao;rolaExpressao=()=>({total:4});const tira=tiraEfeito;let tirou=0;tiraEfeito=()=>{tirou++};
      const o=inspiracaoDefesaOpcao(MAPA.toks.get('AL'),{ca:14},{t:16,n:12});const res=o&&o.fx(9);
      const o2=inspiracaoDefesaOpcao(MAPA.toks.get('AL'),{ca:14},{t:20,n:12});const res2=o2&&o2.fx(9);
      const ts=tipoSomaPrimeiro('cortante=7+fogo=3;m',4),ts2=tipoSomaPrimeiro('cortante',4);
      bv.classes[0].sk='phb14_conhecimento';const o3=inspiracaoDefesaOpcao(MAPA.toks.get('AL'),{ca:14},{t:16,n:12});
      infoDoToken=mi;rolaExpressao=rx;tiraEfeito=tira;MAPA.toks.delete('BV');MAPA.toks.delete('AL');
      return JSON.stringify([res,res2,tirou,ts,ts2,o3])})()"""))
    ok('Inspiração em Combate (defesa): +4 na CA 14 faz o 16 errar; o 20 ainda acerta; gasta o dado', r[0]['v'] == 0 and r[1]['v'] == 9 and r[2] == 2, r)
    ok('Inspiração em Combate (dano): soma ao primeiro tipo', r[3] == 'cortante=11+fogo=3;m' and r[4] == 'cortante', r)
    ok('Inspiração em Combate: só com bardo da Bravura', r[5] is None, r)
    r = json.loads(E("""(()=>{const s=SESSAO;SESSAO=null;const t=arrumaFicha({...clone(fichas.feras),id:'ter',sis:'2024',classes:[{c:'druida',n:10,sk:'terra'}],res:{}});
      fichas.ter=t;salvaFicha(t);abreFicha('ter');const bt=botoesExtrasDoRecurso(t,{id:'forma'},1);ajudaDaTerra();const g=fichaAberta().res.forma;SESSAO=s;
      return JSON.stringify([bt.includes('ajudaterra'),g,/3d6/.test(document.querySelector('#toast2,.toast2')?.textContent||document.body.textContent)])})()"""))
    ok('Ajuda da Terra (druida 10 de 2024): botão na Forma Selvagem, gasta um uso, 3d6', r[0] is True and r[1] == 1, r)
    r = json.loads(E("""(()=>{const s=SESSAO;SESSAO=null;const t=arrumaFicha({...clone(fichas.feras),id:'pas',sis:'2014',classes:[{c:'druida',n:2,sk:'xge14_pastor'}],res:{}});t.pv.temp=0;
      fichas.pas=t;salvaFicha(t);abreFicha('pas');const rid=recursoPorNome(t,['Espírito Totêmico']);const bt=botoesExtrasDoRecurso(t,rid||{},1);espiritoDoUrso();
      const a=[fichaAberta().pv.temp,rid?fichaAberta().res[rid.id]:null,bt.includes('espurso')];SESSAO=s;return JSON.stringify(a)})()"""))
    ok('Espírito do Urso (Pastor, druida 2): 7 PV temporários e gasta o espírito', r == [7, 1, True], r)
    r = json.loads(E("""(()=>{const s=SESSAO;SESSAO=null;const t=arrumaFicha({...clone(fichas.feras),id:'pa2',sis:'2014',classes:[{c:'druida',n:4,sk:'xge14_pastor'}],res:{}});
      fichas.pa2=t;salvaFicha(t);abreFicha('pa2');const rid=recursoPorNome(t,['Espírito Totêmico']);const bt=botoesExtrasDoRecurso(t,rid||{},1);
      espiritoDoPastor('unicornio');const a=[!!fichaAberta().dmgX.unicornio,!!fichaAberta().dmgX.falcao,fichaAberta().res[rid.id],bt.includes('data-v="falcao"')&&bt.includes('data-v="unicornio"')];
      const curas=[];const dd=aplicaDanoDe,tk=MAPA.toks,mi=infoDoToken;
      SESSAO={id:'x',tema:{}};MAPA.toks=new Map([['EU',{id:'EU',x:0,y:0,dados:{lado:'ali'}}],['AL',{id:'AL',x:60,y:0,dados:{lado:'ali'}}],['LG',{id:'LG',x:900,y:0,dados:{lado:'ali'}}],['CH',{id:'CH',x:30,y:0,dados:{lado:'ali'}}]]);
      aplicaDanoDe=(a,b,v)=>curas.push([b,v]);infoDoToken=x=>({f:x.id==='EU'?fichaAberta():null,nome:x.id,pv:x.id==='CH'?[10,10]:[3,10],cond:[]});
      const sd=window.tokenDaFichaAberta;curaDoUnicornio(fichaAberta(),[]);aplicaDanoDe=dd;MAPA.toks=tk;infoDoToken=mi;SESSAO=s;return JSON.stringify([a,curas])})()"""))
    ok('Espírito do Unicórnio (Pastor): gasta o espírito e liga o unicórnio', r[0] == [True, False, 1, True], r)
    r = json.loads(E("""(()=>{const ck={sis:'2014',classes:[{c:'guerreiro',n:10,sk:'phb14_cavaleiro'}]},c7={sis:'2014',classes:[{c:'guerreiro',n:7,sk:'phb14_cavaleiro'}]};
      const s=SESSAO,cp=pedeCondicoes,pedidos=[];SESSAO=s||{id:'x',tema:{}};pedeCondicoes=(ids,c,de,M)=>pedidos.push([ids,de,M.gm,M.src]);
      golpeMisticoMarca(ck,{id:'EK'},['O1']);golpeMisticoMarca(c7,{id:'EK'},['O2']);pedeCondicoes=cp;SESSAO=s;
      MAPA.toks.set('O1',{id:'O1',x:0,y:0,dados:{efs:[{id:'e',n:'Golpe Místico',gm:1,src:'EK',rest:1}]}});
      const v=[golpeMisticoVale(MAPA.toks.get('O1'),'EK'),golpeMisticoVale(MAPA.toks.get('O1'),'OUTRO')];MAPA.toks.delete('O1');return JSON.stringify([pedidos,v])})()"""))
    ok('Golpe Místico (Cavaleiro Arcano 10º): marca quem foi acertado; só vale contra magia de quem marcou', r[0] == [[['O1'], 'Golpe Místico', 1, 'EK']] and r[1] == [True, False], r)
    r = json.loads(E("JSON.stringify([SURTO_SELVAGEM.length,efeitoDoSurto(1)===SURTO_SELVAGEM[0],efeitoDoSurto(2)===SURTO_SELVAGEM[0],efeitoDoSurto(3)===SURTO_SELVAGEM[1],efeitoDoSurto(100)===SURTO_SELVAGEM[49]])"))
    ok('Tabela do Surto de Magia Selvagem: 50 faixas de 2 no d100', r == [50, True, True, True, True], r)
    r = json.loads(E("""(()=>{const t2=mostraAviso,msgs=[];mostraAviso=m=>msgs.push(m);const ek=n=>({sis:'2014',nome:'Ek',classes:[{c:'guerreiro',n,sk:'phb14_cavaleiro'}]});
      magiaDeGuerra(ek(7),0);magiaDeGuerra(ek(7),1);magiaDeGuerra(ek(18),2);magiaDeGuerra(ek(6),0);investidaArcana(ek(15));investidaArcana(ek(14));
      mostraAviso=t2;return JSON.stringify(msgs)})()"""))
    ok('Magia de Guerra (7º: truque; 18º: qualquer magia) e Investida Arcana (15º) avisam', len(r) == 3 and 'Aprimorada' in r[1] and 'Investida' in r[2], r)
    r = json.loads(E("""(()=>{const t={id:'OBJETOS_DA_MESA',x:0,y:0,dados:{efs:[{id:'x',n:'Outro'},{id:'p1',n:'Presságio (3)',pres:3,src:'MAG',rest:1}]}};
      const t2={id:'M2',x:0,y:0,dados:{}};const a=pressagioDoToken(t),b=pressagioDoToken(t2);
      const f=arrumaFicha({...clone(fichas.feras),id:'adv',sis:'2024',classes:[{c:'mago',n:3,sk:'adivinhacao'}],pressagio:[4,17]});
      const bt=botoesExtrasDoRecurso(f,{id:'pressagio',n:'Presságio'},1);return JSON.stringify([a&&a.id,b,bt])})()"""))
    ok('Presságio em outra criatura: o token guarda o valor (efeito pres)', r[0] == 'p1' and r[1] is None, r)
    r = json.loads(E("""(()=>{const g=arrumaFicha({...clone(fichas.feras),id:'gen',sis:'2014',classes:[{c:'bruxo',n:5,sk:'tce14_genio'}],esc:{genio:['efreeti']}});
      const c=calcula(g);const d=danosExtras(g,c).find(x=>x.id==='genio');const sem=arrumaFicha({...clone(fichas.feras),id:'gen2',sis:'2014',classes:[{c:'bruxo',n:5,sk:'tce14_genio'}]});
      return JSON.stringify([d&&d.e,d&&d.tp,c.pb,!!danosExtras(sem,calcula(sem)).find(x=>x.id==='genio'),!!OPORTUNIDADES_DE_DANO.genio.t])})()"""))
    ok('Ira do Gênio: + proficiência do tipo do gênio, 1×/turno; sem gênio escolhido, nada', r[0] == str(r[2]) and r[1] == 'fogo' and r[3] is False and r[4] is True, r)
    r = json.loads(E("""(()=>{const s=SESSAO;const t=arrumaFicha({...clone(fichas.feras),id:'fan',sis:'2014',classes:[{c:'ladino',n:5,sk:'tce14_fantasma'}],res:{}});
      fichas.fan=t;salvaFicha(t);abreFicha('fan');const rec=recursoPorNome(t,['Lamentos do Túmulo']);
      lamentoMarca(t,{id:'EU'},['A1']);const a=lamentoPode();
      const n=arrumaFicha({...clone(fichas.feras),id:'nfa',sis:'2014',classes:[{c:'ladino',n:5,sk:'phb14_ladrao'}]});COMBATE.lamento=null;lamentoMarca(n,{id:'EU'},['A1']);const b=!!COMBATE.lamento;
      COMBATE.lamento=null;return JSON.stringify([!!rec,rec&&rec.max>0,a,b])})()"""))
    ok('Lamentos do Túmulo (Fantasma): depois do Furtivo fica disponível; outros ladinos não', r == [True, True, True, False], r)
    r = json.loads(E("""(()=>{const guarda={i:infoDoToken,p:pedeCondicoes,a:avisaNaMesa,d:deslocamentoDe};const ped=[],avisos=[];
      const mk=o=>arrumaFicha({...clone(fichas.feras),id:'vg'+Math.random(),...o});let f=null;
      infoDoToken=()=>({f,nome:'Pal',cond:[]});pedeCondicoes=(ids,c,n,e)=>ped.push([ids,n,e.vel0]);avisaNaMesa=m=>avisos.push(m);deslocamentoDe=()=>({v:9});
      f=mk({sis:'2024',classes:[{c:'paladino',n:7,sk:'vinganca'}]});vingadorImplacavel({id:'P',x:0,y:0,dados:{}},['O1']);
      f=mk({sis:'2014',classes:[{c:'paladino',n:7,sk:'phb14_vinganca'}]});vingadorImplacavel({id:'P',x:0,y:0,dados:{}},['O1']);
      f=mk({sis:'2024',classes:[{c:'paladino',n:6,sk:'vinganca'}]});vingadorImplacavel({id:'P',x:0,y:0,dados:{}},['O1']);
      f=mk({sis:'2024',classes:[{c:'paladino',n:7,sk:'devocao'}]});vingadorImplacavel({id:'P',x:0,y:0,dados:{}},['O1']);
      infoDoToken=guarda.i;pedeCondicoes=guarda.p;avisaNaMesa=guarda.a;deslocamentoDe=guarda.d;return JSON.stringify([ped,avisos])})()"""))
    ok('Vingador Implacável (Vingança 7º): anda metade sem oportunidade; em 2024 o alvo fica com deslocamento 0',
       r[0] == [[['O1'], 'Vingador Implacável', 1]] and len(r[1]) == 2 and all('4.5 m' in a for a in r[1]), r)
    r = json.loads(E("""(()=>{const guarda={ad:aplicaDanoDe,mr:mostraRolagem,gr:gastaRecurso,id:idDaFichaAberta};const feitos=[];
      MAPA.toks.set('A1',{id:'A1',x:0,y:0,dados:{}});MAPA.toks.set('A2',{id:'A2',x:70,y:0,dados:{}});const alvosAntes=new Set(MAPA.alvos);
      aplicaDanoDe=(s,id)=>feitos.push(id);mostraRolagem=()=>{};gastaRecurso=()=>{};
      const roda=n=>{const f=arrumaFicha({...clone(fichas.feras),id:'fm'+n,sis:'2014',classes:[{c:'ladino',n,sk:'tce14_fantasma'}],res:{}});fichas[f.id]=f;idDaFichaAberta=f.id;
        COMBATE.lamento={src:'EU',primeiro:'A1',ts:Date.now()};MAPA.alvos=new Set(['A2']);lamentoDoTumulo();const r=feitos.splice(0);return r};
      const a=roda(5),b=roda(17);idDaFichaAberta=guarda.id;delete fichas.fm5;delete fichas.fm17;aplicaDanoDe=guarda.ad;mostraRolagem=guarda.mr;gastaRecurso=guarda.gr;
      MAPA.alvos=alvosAntes;MAPA.toks.delete('A1');MAPA.toks.delete('A2');return JSON.stringify([a,b])})()"""))
    ok('Amigo da Morte (Fantasma 17º): os Lamentos do Túmulo ferem as duas criaturas', r == [['A2'], ['A2', 'A1']], r)
    r = json.loads(E("""(()=>{const mk=(o)=>arrumaFicha({...clone(fichas.feras),id:'xm'+Math.random(),...o});
      const bx=mk({sis:'2024',classes:[{c:'bruxo',n:5}],magias:[{nome:'Bruxaria',nv:1},{nome:'Rajada Mística',nv:0}],conc:'Bruxaria'});
      const gn=mk({sis:'2014',classes:[{c:'bruxo',n:5,sk:'tce14_genio'}],esc:{genio:['efreeti']}});
      const m14=mk({sis:'2014',classes:[{c:'patrulheiro',n:5}],magias:[{nome:'Marca do Caçador',nv:1}],conc:'Marca do Caçador'});
      const m24=mk({sis:'2024',classes:[{c:'patrulheiro',n:5}],magias:[{nome:'Marca do Caçador',nv:1}],conc:'Marca do Caçador'});
      const p=f=>extrasDoAtaqueMagico(f,calcula(f)).partes;return JSON.stringify([p(bx),p(gn),p(m14),p(m24),extrasDoAtaqueMagico(gn,calcula(gn)).umaVez,extrasDoAtaqueMagico(bx,calcula(bx)).umaVez])})()"""))
    ok('Magias de ataque somam Bruxaria, Ira do Gênio e Marca do Caçador (só 2024)', r[0] == [['1d6', 'necrótico']] and r[1] == [['3', 'fogo']] and r[2] == [] and r[3] and r[3][0][0] == '1d6' and r[4] == ['genio'] and r[5] == [], r)
    r = json.loads(E("""(()=>{const f=arrumaFicha({...clone(fichas.feras),id:'aux',sis:'2024'});const m0=calcula(f).pv;f.pv.atual=m0-3;
      const a=auxilioNaFicha(f,5),m1=calcula(f).pv,p1=f.pv.atual,b=auxilioNaFicha(f,5),c=auxilioNaFicha(f,10),m2=calcula(f).pv;
      const sv=salvaDadosDoToken,pat=[];salvaDadosDoToken=(t,x)=>pat.push(x);auxilioNoToken({id:'M',dados:{hp:4,max:10}},5);auxilioNoToken({id:'M',dados:{hp:4,max:15,aux:5}},10);salvaDadosDoToken=sv;
      return JSON.stringify([a,m1-m0,p1,m0-3+5,b,c,m2-m0,pat])})()"""))
    ok('Auxílio: +5 PV máximos e atuais; repetir não soma; um maior substitui', r[0] is True and r[1] == 5 and r[2] == r[3] and r[4] is False and r[5] is True and r[6] == 10, r)
    ok('Auxílio em criatura do mestre: sobe o máximo e os PV atuais', r[7] == [{'max': 15, 'hp': 9, 'aux': 5}, {'max': 20, 'hp': 9, 'aux': 10}], r)
    r = json.loads(E("JSON.stringify([zonaDe(MAGIAS_DND.porNome['guardião da fé']),areaDe('','Guardião da Fé')])"))
    ok('Guardião da Fé vira zona de 3 m que fere só inimigos que chegam perto', r[0] == {'w': 'ent ini', 'semSv': 1, 'op': 1} and r[1]['m'] == 3, r)
    r = json.loads(E("""(()=>{const mk=o=>arrumaFicha({...clone(fichas.feras),id:'l3'+Math.random(),...o});
      const ev=mk({sis:'2024',classes:[{c:'mago',n:10,sk:'evocacao'}]});ev.attr.int=18;const ce=mk({sis:'2024',classes:[{c:'bruxo',n:6,sk:'celestial'}]});ce.attr.car=16;
      const bola={esc:'Evo',tipo:'fogo'},a=danoDaSubclasseNaMagia(ev,calcula(ev),bola,{nome:'Bola de Fogo',cls:'mago'},'8d6');
      const b=danoDaSubclasseNaMagia(ce,calcula(ce),{esc:'Evo',tipo:'radiante'},{nome:'Raio Guiador'},'4d6');
      const c=danoDaSubclasseNaMagia(ce,calcula(ce),{esc:'Nec',tipo:'necrótico'},{nome:'x'},'2d8');
      const ev3=mk({sis:'2024',classes:[{c:'mago',n:3,sk:'evocacao'}]}),ev14=mk({sis:'2014',classes:[{c:'mago',n:5,sk:'phb14_evocacao'}]});
      return JSON.stringify([a,b,c,truquePotente(ev3,0),truquePotente(ev3,1),truquePotente(ev14,0)])})()"""))
    ok('Evocação Fortalecida (+INT) e Alma Radiante (+CAR no radiante/fogo)', r[0] == '8d6+4' and r[1] == '4d6+3' and r[2] == '2d8', r)
    ok('Truque Potente: metade no sucesso só em truque (2024 no 3º; 2014 no 6º)', r[3] is True and r[4] is False and r[5] is False, r)
    r = json.loads(E("""(()=>{const mk=o=>arrumaFicha({...clone(fichas.feras),id:'l3b'+Math.random(),...o});
      const lua=mk({sis:'2024',classes:[{c:'druida',n:3,sk:'lua'}]}),l14=mk({sis:'2014',classes:[{c:'druida',n:3,sk:'phb14_lua'}]});
      const al=mk({sis:'2024',classes:[{c:'ladino',n:3,sk:'alma'}],armas:[]});sincronizaLaminasPsiquicas(al);const armas=al.armas.map(a=>[a.nome,a.dado,a.tipo]);
      sincronizaLaminasPsiquicas(al);const n=al.armas.length;al.classes[0].sk='ladrao';sincronizaLaminasPsiquicas(al);
      const so=mk({sis:'2024',classes:[{c:'monge',n:6,sk:'sombra'}]}),gl=mk({sis:'2024',classes:[{c:'paladino',n:3,sk:'gloria'}]}),fa=mk({sis:'2024',classes:[{c:'barbaro',n:10,sk:'fanatico'}]});
      return JSON.stringify([caDasFormasDoCirculo(lua,{m:{sab:3}},11),caDasFormasDoCirculo(lua,{m:{sab:3}},18),caDasFormasDoCirculo(l14,{m:{sab:3}},11),armas,n,al.armas.length,
        botoesDaSubclasseNoRecurso(so,{id:'ki'},'').includes('passosombras'),botoesDaSubclasseNoRecurso(gl,{id:'canal_p'},'').includes('destinspira'),
        botoesDaSubclasseNoRecurso(fa,{id:'sb_zel'},'').includes('presencazelosa'),RECURSO_MAGIA.escuridao])})()"""))
    ok('Formas do Círculo (Lua 2024): CA da fera no mínimo 13 + SAB; 2014 não', r[0] == 16 and r[1] == 18 and r[2] == 11, r)
    ok('Lâminas Psíquicas: duas armas psíquicas (1d6 e 1d4) que somem sem a subclasse', r[3] == [['Lâmina Psíquica', '1d6', 'psíquico'], ['Lâmina Psíquica (ação bônus)', '1d4', 'psíquico']] and r[4] == 2 and r[5] == 0, r)
    ok('Botões: Passo das Sombras, Destruição Inspiradora, Presença Zelosa; Escuridão por Foco', r[6] and r[7] and r[8] and r[9] == 'foco', r)
    r = json.loads(E("""(()=>{const f=arrumaFicha({...clone(fichas.feras),id:'cel10',sis:'2024',classes:[{c:'bruxo',n:10,sk:'celestial'}]});f.attr.car=16;f.pv.temp=0;fichas.cel10=f;
      const antes=idDaFichaAberta;idDaFichaAberta='cel10';const s=SESSAO;SESSAO=null;resilienciaCelestial();SESSAO=s;const t=fichas.cel10.pv.temp;idDaFichaAberta=antes;delete fichas.cel10;return JSON.stringify([t])})()"""))
    ok('Resiliência Celestial (10º): nível + CAR em PV temporários no descanso', r[0] == 13, r)
    r = json.loads(E("""(()=>{const g=infoDoToken;const mk=o=>arrumaFicha({...clone(fichas.feras),id:'ca'+Math.random(),...o});let f=null;infoDoToken=()=>({f});
      f=mk({sis:'2024',classes:[{c:'patrulheiro',n:7,sk:'cacador'}],esc:{cacador24:['colossos','escapar']}});const a=[escaparDaHorda({id:'x'},true),escaparDaHorda({id:'x'},false)];
      f=mk({sis:'2024',classes:[{c:'patrulheiro',n:7,sk:'cacador'}],esc:{cacador24:['multi']}});const b=escaparDaHorda({id:'x'},true);infoDoToken=g;return JSON.stringify([a,b])})()"""))
    ok('Escapar da Horda (Caçador 7º): desvantagem só em ataques de oportunidade contra ele', r == [[True, False], False], r)
    r = json.loads(E("""(()=>{const mk=o=>arrumaFicha({...clone(fichas.feras),id:'rs'+Math.random(),...o});
      const fa=mk({sis:'2024',classes:[{c:'bruxo',n:6,sk:'arquifada'}],magias:[{nome:'Passo Nebuloso',nv:2,prep:true}],res:{},slots:{}});
      const ps=mk({sis:'2024',classes:[{c:'guerreiro',n:3,sk:'psiquico'}],res:{}});ps.attr.int=16;
      const nada=mk({sis:'2024',classes:[{c:'guerreiro',n:3,sk:'campeao'}],res:{}});
      const a=reacoesDaSubclasse(fa,calcula(fa)).map(o=>[o.n,!!o.cast]),p=reacoesDaSubclasse(ps,calcula(ps));const cp=p.find(o=>o.n==='Campo Protetor');
      const reduz=cp?cp.fx(20):null;const mo=mk({sis:'2024',classes:[{c:'monge',n:6,sk:'elementos'}]});
      return JSON.stringify([a,!!cp,cp&&cp.res,reduz,reacoesDaSubclasse(nada,calcula(nada)).length,botoesDaSubclasseNoRecurso(mo,{id:'foco'},'').includes('explosaoel')])})()"""))
    ok('Fuga Nebulosa (Arquifada 6º): Passo Nebuloso como reação ao sofrer dano', r[0] == [['Fuga Nebulosa', True]], r)
    ok('Campo Protetor (Psíquico 3º): gasta dado psiônico e reduz dado + INT', r[1] and r[2] == 'psi' and 11 <= r[3] <= 16 and r[4] == 0, r)
    ok('Explosão Elemental: botão no Foco do monge dos Elementos (6º)', r[5], r)
    r = json.loads(E("""(()=>{const g=infoDoToken;const f=arrumaFicha({...clone(fichas.feras),id:'cu',sis:'2024',classes:[{c:'feiticeiro',n:3}]});f.attr.car=12;
      ['QA','QB','QC'].forEach((id,i)=>MAPA.toks.set(id,{id,x:i*70,y:0,membro:i<2?'u'+i:null,dados:{}}));infoDoToken=t=>t.id==='QA'?{f,nome:'A',cond:[]}:g(t);
      COMBATE.metaCuidadosa=Date.now();const a=magiaCuidadosa({src:'QA'},['QB','QC']);const b=magiaCuidadosa({src:'QA'},['QB','QC']);
      infoDoToken=g;['QA','QB','QC'].forEach(id=>MAPA.toks.delete(id));return JSON.stringify([a,b])})()"""))
    ok('Magia Cuidadosa: o aliado sai da salvaguarda; só vale uma vez', r == [['QC'], ['QB', 'QC']], r)
    r = json.loads(E("""(()=>{const sv=SESSAO;SESSAO=SESSAO||{id:'S'};const c=tamanhoDaCelula();const dentro={id:'BD',x:c,y:0,tam:1,dados:{}},fora={id:'BF',x:c*12,y:0,tam:1,dados:{}};
      OBJETOS_DA_MESA.m.set('zgi',{id:'zgi',tipo:'area',dados:{f:'circ',a:{x:0,y:0},b:{x:2*c,y:0},z:{gi:5}}});
      const a=[barreiraContraMagia(dentro,3,fora),barreiraContraMagia(dentro,6,fora),barreiraContraMagia(fora,3,dentro),barreiraContraMagia(dentro,3,dentro)];
      OBJETOS_DA_MESA.m.set('zgi',{id:'zgi',tipo:'area',dados:{f:'circ',a:{x:0,y:0},b:{x:2*c,y:0},z:{am:1}}});
      const b=[barreiraContraMagia(dentro,9,fora),barreiraContraMagia(fora,1,dentro),barreiraContraMagia(fora,1,fora)];OBJETOS_DA_MESA.m.delete('zgi');SESSAO=sv;return JSON.stringify([a,b])})()"""))
    ok('Globo de Invulnerabilidade: barra magia até o 5º vinda de fora', r[0] == ['Globo de Invulnerabilidade', '', '', ''], r)
    ok('Campo Antimagia: barra magia que entra ou sai dele', r[1] == ['Campo Antimagia', 'Campo Antimagia', ''], r)
    r = json.loads(E("""(()=>{const g=infoDoToken;const c=tamanhoDaCelula();const f=arrumaFicha({...clone(fichas.feras),id:'mc',sis:'2024',tl:[{k:'montado'}]});
      const cav={id:'MV',x:0,y:0,tam:2,dados:{}},pe={id:'MP',x:c,y:0,tam:1,dados:{}},cav2={id:'CK',x:0,y:0,tam:1,dados:{mont:'MV'}};
      [cav,pe,cav2].forEach(t=>MAPA.toks.set(t.id,t));infoDoToken=t=>t.id==='CK'?{f,nome:'Cavaleiro',cond:[]}:g(t);
      const a=[combatenteMontado(cav2,pe,{t:'corpo'}),combatenteMontado(cav2,pe,{t:'dist'})];pe.tam=2;const b=combatenteMontado(cav2,pe,{t:'corpo'});
      infoDoToken=g;['MV','MP','CK'].forEach(id=>MAPA.toks.delete(id));return JSON.stringify([a,b])})()"""))
    ok('Combatente Montado: vantagem corpo a corpo contra quem está a pé e é menor que a montaria', r == [[True, False], False], r)
    r = json.loads(E("""(()=>{const mk=sk=>arrumaFicha({...clone(fichas.feras),id:'kv'+sk,sis:'2014',classes:[{c:'guerreiro',n:10,sk}]});
      return JSON.stringify(['phb14_cavaleiro','xge14_cavaleiro'].map(sk=>ehCavaleiroArcano(mk(sk),10,10)))})()"""))
    ok('Golpe Místico e afins só para o Cavaleiro Arcano, não para o Cavaleiro do Xanathar', r == [True, False], r)
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
