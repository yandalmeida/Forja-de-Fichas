"""Talentos e traços de espécie do D&D (frente automacao-dnd, bloco 5): Sorte do Halfling, Arma de Sopro, Explosão de Adrenalina,
Ancestral Gigante, Forma Grande, Mãos Curativas, Revelação Celestial, Fúria dos Pequenos, Resistência da Pedra, Durável, Líder de 2014,
Atacante Selvagem de 2014 e botões dos talentos. Uso: python testes/talentos_especies.py"""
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
    J = lambda s: json.loads(E(s))
    # uma ficha de teste por espécie/talento, a partir do exemplo
    E("""exemplo();(()=>{const base=Object.values(fichas)[0];
      window.nova=(id,extra)=>{const x=arrumaFicha(clone(base));Object.assign(x,{id,nome:id,classes:[{c:'guerreiro',n:5}],res:{},magias:[],tl:[],ordem:0,hd:[0]},extra||{});
        x.at={for:14,des:14,con:14,int:10,sab:10,car:16};x.pv={atual:5,temp:0};fichas[id]=arrumaFicha(x);salvaFicha(fichas[id])};
      nova('half',{sis:'2024',especie:'halfling'});
      nova('humano',{sis:'2024',especie:'humano'});
      nova('drac',{sis:'2024',especie:'draconato',espEsc:'vermelho'});
      nova('drac14',{sis:'2014',especie:'draconato',espEsc:'branco',classes:[{c:'guerreiro',n:6}]});
      nova('orc',{sis:'2024',especie:'orc'});
      nova('golfogo',{sis:'2024',especie:'golias',espEsc:'fogo'});
      nova('golpedra',{sis:'2024',especie:'golias',espEsc:'pedra'});
      nova('gol14',{sis:'2014',especie:'golias14'});
      nova('goblin',{sis:'2024',especie:'goblin'});
      nova('aasimar',{sis:'2024',especie:'aasimar'});
      nova('dur14',{sis:'2014',especie:'humano_14',tl:[{k:'duravel14'},{k:'lider14'},{k:'selvagem14'}]});
      nova('dur24',{sis:'2024',especie:'humano',tl:[{k:'duravel'},{k:'telecinetico',a:'int'}]})})()""")
    # sorteiaFace com resultados combinados (e volta ao normal depois)
    E("window.__grv=crypto.getRandomValues.bind(crypto);window.fila=n=>{const L=[...n];crypto.getRandomValues=a=>{if(L.length&&a.length===1){a[0]=L.shift()-1;return a}return window.__grv(a)}};window.desfila=()=>{crypto.getRandomValues=window.__grv}")

    # ---- Sorte do Halfling
    r = J("(()=>{fila([1,15]);const a=d20DaFicha(fichas.half);fila([1,15]);const b=d20DaFicha(fichas.humano);desfila();return JSON.stringify([a,b])})()")
    ok('Sorte do Halfling: o 1 natural rola de novo; outras espécies ficam com o 1', r == [15, 1], r)
    E("abreFicha('half')"); W(400)
    r = J("(()=>{fila([1,12]);const r=rolaDados20('Teste',2,{});desfila();return JSON.stringify([r.a,r.sorte,contaDoD20Texto(r)])})()")
    ok('Sorte do Halfling nos testes da ficha: o d20 vira o novo e a conta mostra', r[0] == 12 and 'Sortudo' in r[1] and 'Sortudo' in r[2], r)
    ok('Sorte do Halfling some se o traço for removido', not E("temSorteDoHalfling({...fichas.half,fe:{'e:halfling:Sortudo':{off:1}}})"))

    # ---- Arma de Sopro
    r = J("""(()=>{const f=fichas.drac,c=calcula(f),R=recursoDaEspecie(f,c,'Arma de Sopro');return JSON.stringify([R&&R.roll,R&&R.max,botoesDaEspecieNoRecurso(f,R,'').includes('soprousa')])})()""")
    ok('Arma de Sopro 2024: 2d10 no 5º, usos = proficiência, botão Soprar', r[0] == '2d10' and r[1] == 3 and r[2], r)
    E("abreFicha('drac')"); W(400); E("act.soprousa()"); W(200)
    r = J("(()=>{const R=recursoDaEspecie(fichas.drac,null,'Arma de Sopro');return JSON.stringify([fichas.drac.res[R.id],document.body.innerText.includes('Arma de Sopro')])})()")
    ok('Soprar fora da mesa: gasta um uso e mostra o dano', r[0] == 1 and r[1], r)
    r = J("JSON.stringify([areaDoSopro(fichas.drac14),recursoDaEspecie(fichas.drac14,null,'Arma de Sopro').roll,areaDoSopro({...fichas.drac14,espEsc:'azul'})])")
    ok('Arma de Sopro 2014: dragão branco em cone, 3d6 no 6º; azul em linha', r == ['cone de 4,5 m', '3d6', 'linha de 1,5 × 9 m'], r)
    ok('sem ancestral escolhido: só avisa', E("(()=>{fichas.drac.espEsc='';abreFicha('drac');act.soprousa();const u=fichas.drac.res;fichas.drac.espEsc='vermelho';return Object.values(u).reduce((a,b)=>a+b,0)})()") == 1)

    # ---- Explosão de Adrenalina
    E("abreFicha('orc')"); W(400); E("act.adrenalina()"); W(200)
    r = J("(()=>{const f=fichas.orc,R=recursoDaEspecie(f,null,'Explosão de Adrenalina');return JSON.stringify([f.res[R.id],f.pv.temp,calcula(f).pb])})()")
    ok('Explosão de Adrenalina: gasta um uso e dá PV temporários = proficiência', r[0] == 1 and r[1] == r[2], r)

    # ---- Golias
    r = J("(()=>{const f=fichas.golfogo,c=calcula(f);const d=danosExtras(f,c).find(x=>x.id==='gigfogo');return JSON.stringify([d&&d.e,d&&d.tp,!!(d&&d.gasta),!!OPORTUNIDADES_DE_DANO.gigfogo])})()")
    ok('Ancestral Gigante (Fogo): +1d10 de fogo ao acertar, gasta uso, entra nas oportunidades de dano', r == ['1d10', 'fogo', True, True], r)
    r = J("(()=>{const f=fichas.golpedra,c=calcula(f);const o=reacoesDaEspecie(f,c,null);const x=o.find(z=>z.n==='Ancestral Gigante (Pedra)');return JSON.stringify([!!x,x?x.fx(30).v:null])})()")
    ok('Ancestral Gigante (Pedra): reação que reduz 1d12 + CON', r[0] and 30 - 14 <= r[1] <= 30 - 3, r)
    r = J("(()=>{const f=fichas.gol14,c=calcula(f);return JSON.stringify(reacoesDaEspecie(f,c,null).map(o=>o.n))})()")
    ok('Resistência da Pedra (golias de 2014) entra nas reações', r == ['Resistência da Pedra'], r)
    r = J("(()=>{const f={...fichas.golfogo,classes:[{c:'guerreiro',n:5}]};const R=recursoDaEspecie(f,null,'Forma Grande');return JSON.stringify([!!R,botoesDaEspecieNoRecurso(f,R,'').includes('formagrande')])})()")
    ok('Forma Grande no 5º com botão Crescer', r == [True, True], r)
    E("abreFicha('golfogo')"); W(300); E("act.formagrande()"); W(200)
    ok('Crescer fora da mesa gasta o uso', E("fichas.golfogo.res[recursoDaEspecie(fichas.golfogo,null,'Forma Grande').id]") == 1)

    # ---- Goblin, Aasimar
    r = J("(()=>{const f=fichas.goblin,c=calcula(f);const d=danosExtras(f,c).find(x=>x.id==='furiapeq');return JSON.stringify([d&&d.e,String(c.pb),!!OPORTUNIDADES_DE_DANO.furiapeq.t])})()")
    ok('Fúria dos Pequenos: + proficiência, 1×/turno, gasta uso', r[0] == r[1] and r[2], r)
    E("abreFicha('aasimar')"); W(300); E("act.maoscurativas()"); W(200)
    r = J("(()=>{const f=fichas.aasimar;return JSON.stringify([f.pv.atual,f.res[recursoDaEspecie(f,null,'Mãos Curativas').id]])})()")
    ok('Mãos Curativas: cura (3d4 no 5º) e gasta o uso', r[0] >= 5 + 3 and r[1] == 1, r)
    E("act.revelacao({dataset:{}})"); W(200)
    ok('Revelação Celestial: pergunta a forma', E("document.querySelectorAll('#modalroot [data-a=revelacao]').length") == 3)
    g.screenshot(path=os.path.join(SAIDA, 'talentos_revelacao.png'))
    E("act.revelacao({dataset:{v:'mortalha'}})"); W(200)
    r = J("(()=>{const f=fichas.aasimar,c=calcula(f);const d=danosExtras(f,c).find(x=>x.id==='revelacao');return JSON.stringify([d&&d.e,d&&d.tp,String(c.pb)])})()")
    ok('Revelação Celestial (Mortalha): liga + proficiência necrótico 1×/turno', r[0] == r[2] and r[1] == 'necrótico', r)

    # ---- talentos
    r = J("(()=>{const f=fichas.dur14,c=calcula(f);return JSON.stringify([curaMinimaDoDuravel(f,c,1),curaMinimaDoDuravel(fichas.dur24,c,1)])})()")
    ok('Durável 2014: dado de vida cura no mínimo 2 × CON', r == [4, 1], r)
    E("abreFicha('dur24')"); W(400)
    ok('botões de Durável e Telecinético na linha do talento', E("(h=>h.includes('data-a=\"duravelcura\"')&&h.includes('data-a=\"telempurra\"'))(talentosHTML(fichas.dur24,calcula(fichas.dur24)))"))
    pv0 = E("fichas.dur24.pv.atual"); E("act.duravelcura()"); W(200)
    r = J("JSON.stringify([fichas.dur24.hd[0],fichas.dur24.pv.atual])")
    ok('Durável 2024: gasta um dado de vida e cura o resultado', r[0] == 1 and r[1] > pv0, [r, pv0])
    E("abreFicha('dur14')"); W(300); E("act.lider14()"); W(200)
    ok('Líder Inspirador 2014: nível + CAR em PV temporários', E("fichas.dur14.pv.temp") == E("(c=>c.lvl+c.m.car)(calcula(fichas.dur14))"), E("fichas.dur14.pv.temp"))
    r = J("""(()=>{const f=fichas.dur14,w={nome:'Espada longa',dado:'1d8',flag:'m',tipo:'cortante'};const t={id:'tx'};
      return JSON.stringify([talentosDeGolpe(f,w,t).map(x=>x.id),talentosDeGolpe(f,{...w,flag:'r'},t).map(x=>x.id),talentosDeGolpe({...f,sis:'2024',tl:[{k:'atacante'}]},w,t).map(x=>x.id)])})()""")
    ok('Atacante Selvagem 2014: só corpo a corpo; o de 2024 segue igual', r == [['selvagem14'], [], ['selvagem']], r)
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
