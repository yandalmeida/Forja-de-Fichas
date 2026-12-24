"""Classes de 2024 do 12º ao 20º nível (40-ficha/201): recuperar recursos na iniciativa (Fúria Persistente, Inspiração Superior,
Metabolismo Extraordinário, Foco Perfeito, Arquidruida, Perfeição e Implacável de 2014), Golpe Brutal com efeitos, Caçador Preciso,
Elusivo, Caçador Implacável, Ataques Estudados, Poder Indomável, Cura Suprema, Feitiçaria Encarnada, Apoteose Arcana e os botões
(Véu da Natureza, Palma Vibrante, Arremessar pelo Inferno, Combatente Clarividente, 20º do paladino). Uso: python testes/classes_altas.py"""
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
    E("""exemplo();(()=>{const base=Object.values(fichas)[0];
      window.nova=(id,cls,extra)=>{const x=arrumaFicha(clone(base));Object.assign(x,{id,nome:id,classes:cls,res:{},magias:[],ordem:0,sis:'2024'},extra||{});
        x.attr={for:18,des:16,con:14,int:12,sab:16,car:16};x.pv={atual:5,temp:0};fichas[id]=arrumaFicha(x);salvaFicha(fichas[id])};
      nova('barb',[{c:'barbaro',n:18,sk:'furioso'}]);
      nova('bardo',[{c:'bardo',n:18,sk:'glamour'}]);
      nova('bardo14',[{c:'bardo',n:20,sk:'phb14_conhecimento'}],{sis:'2014'});
      nova('monge',[{c:'monge',n:17,sk:'mao'}]);
      nova('monge14',[{c:'monge',n:20,sk:'mao'}],{sis:'2014'});
      nova('druida',[{c:'druida',n:20,sk:'lua'}]);
      nova('mestre14',[{c:'guerreiro',n:15,sk:'phb14_mestre'}],{sis:'2014'});
      nova('patru',[{c:'patrulheiro',n:17,sk:'cacador'}]);
      nova('ladino',[{c:'ladino',n:18,sk:'ladrao'}]);
      nova('guerr',[{c:'guerreiro',n:13,sk:'campeao'}]);
      nova('cler',[{c:'clerigo',n:17,sk:'vida'}]);
      nova('feit',[{c:'feiticeiro',n:20,sk:'draconica'}]);
      nova('bruxo',[{c:'bruxo',n:14,sk:'corruptor'}]);
      nova('pal',[{c:'paladino',n:20,sk:'gloria'}]);})()""")

    # ---- iniciativa ----
    r = J("""(()=>{const f=fichas.barb;f.res={furia:3};salvaFicha(f);abreFicha('barb');const n=recuperaNaIniciativa(null);
      const a=[n.length,+fichas.barb.res.furia||0,fichas.barb.res.furiap];fichas.barb.res.furia=2;const n2=recuperaNaIniciativa(null);
      return JSON.stringify([...a,n2.length,fichas.barb.res.furia])})()""")
    ok('Fúria Persistente: recupera toda a Fúria, 1×/descanso longo', r == [1, 0, 1, 0, 2], r)
    r = J("""(()=>{const f=fichas.bardo;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='insp').max;f.res={insp:mx};salvaFicha(f);abreFicha('bardo');
      recuperaNaIniciativa(null);return JSON.stringify([mx-fichas.bardo.res.insp])})()""")
    ok('Inspiração Superior (2024): volta a ter 2', r == [2], r)
    r = J("""(()=>{const f=fichas.bardo14;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='insp').max;f.res={insp:mx};salvaFicha(f);abreFicha('bardo14');
      recuperaNaIniciativa(null);const a=mx-fichas.bardo14.res.insp;recuperaNaIniciativa(null);return JSON.stringify([a,mx-fichas.bardo14.res.insp])})()""")
    ok('Inspiração Superior (2014, 20º): 1 se não tiver nenhuma', r == [1, 1], r)
    r = J("""(()=>{const f=fichas.monge;f.res={foco:10};f.pv.atual=5;salvaFicha(f);abreFicha('monge');recuperaNaIniciativa(null);
      const a=[+fichas.monge.res.foco,fichas.monge.res.metab,fichas.monge.pv.atual>5];fichas.monge.res.foco=15;recuperaNaIniciativa(null);
      const mx=recursosDaFicha(fichas.monge,calcula(fichas.monge)).find(x=>x.id==='foco').max;return JSON.stringify([...a,mx-fichas.monge.res.foco])})()""")
    ok('Metabolismo Extraordinário: Foco cheio e cura, depois Foco Perfeito dá 4', r == [0, 1, True, 4], r)
    r = J("""(()=>{const f=fichas.monge14;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='ki').max;f.res={ki:mx};salvaFicha(f);abreFicha('monge14');
      recuperaNaIniciativa(null);return JSON.stringify([mx-fichas.monge14.res.ki])})()""")
    ok('Perfeição (monge 2014, 20º): 4 de ki sem nenhum', r == [4], r)
    r = J("""(()=>{const f=fichas.druida;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='forma').max;f.res={forma:mx};salvaFicha(f);abreFicha('druida');
      recuperaNaIniciativa(null);const a=mx-fichas.druida.res.forma;recuperaNaIniciativa(null);return JSON.stringify([a,mx-fichas.druida.res.forma])})()""")
    ok('Arquidruida: 1 Forma Selvagem quando não tem nenhuma', r == [1, 1], r)
    r = J("""(()=>{const f=fichas.mestre14;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='sup').max;f.res={sup:mx};salvaFicha(f);abreFicha('mestre14');
      recuperaNaIniciativa(null);return JSON.stringify([mx-fichas.mestre14.res.sup])})()""")
    ok('Implacável (Mestre de Batalha 2014, 15º): 1 dado de superioridade', r == [1], r)
    E("carregaMesa().then(()=>1)"); W(400)
    E("fichas.barb.res={furia:4};delete fichas.barb.res.furiap;salvaFicha(fichas.barb);abreFicha('barb')")
    r = J("""(()=>{const s=SESSAO;SESSAO=null;rolaIniciativa(2,false,null);SESSAO=s;return JSON.stringify([+fichas.barb.res.furia||0,fichas.barb.res.furiap])})()""")
    ok('rolar iniciativa pela mesa (rolaIniciativa) recupera a Fúria', r == [0, 1], r)

    # ---- Golpe Brutal ----
    d = J("JSON.stringify(danosExtras(fichas.barb,calcula(fichas.barb)).find(x=>x.id==='brutal'))")
    ok('Golpe Brutal no 17º: 2d10 com dois efeitos', d['e'] == '2d10' and d['efx'] == 'brutal17' and E("EFEITOS_EXTRAS.brutal17.length") == 6, d)
    ok('Golpe Brutal no 9º: dois efeitos simples; no 13º, quatro', E("EFEITOS_EXTRAS.brutal9.length") == 2 and E("EFEITOS_EXTRAS.brutal13.length") == 4)
    ok('Golpe Brutal vira oportunidade de dano 1×/turno', E("OPORTUNIDADES_DE_DANO.brutal.t") == 1)
    r = J("""(()=>{const pc=pedeCondicoes,av=avisaNaMesa,T=[];pedeCondicoes=(a,c,n,m)=>T.push([n,m]);avisaNaMesa=()=>{};
      const ok=golpeBrutalAplica('incap+despedaca',{id:'eu'},['al']);const nao=golpeBrutalAplica('medo',{id:'eu'},['al']);pedeCondicoes=pc;avisaNaMesa=av;
      return JSON.stringify([ok,nao,T.map(x=>x[0]),T[0][1].vp,T[1][1].dc,T[1][1].uma])})()""")
    ok('Golpe Brutal aplica os dois efeitos escolhidos', r == [True, False, ['Golpe Incapacitante', 'Golpe Despedaçante'], -4.5, '5', 1], r)

    # ---- vantagem: Caçador Preciso e Elusivo ----
    r = J("""(()=>{const mi=infoDoToken;const P=fichas.patru,L=fichas.ladino;P.dmgX={marca:1};P.marcaAlvo='alvo';
      infoDoToken=t=>({f:t.id==='pat'?P:t.id==='lad'?L:null,cond:t.at?['atordoado']:[]});
      const c1={v:[],d:[]};vantagemDasClassesAltas({id:'pat'},{id:'alvo'},c1);const c2={v:[],d:[]};vantagemDasClassesAltas({id:'pat'},{id:'outro'},c2);
      const c3={v:['Flanqueando'],d:[]};vantagemDasClassesAltas({id:'x'},{id:'lad'},c3);
      const c4={v:['Flanqueando'],d:[]};vantagemDasClassesAltas({id:'x'},{id:'lad',at:1,dados:{cond:['atordoado']}},c4);infoDoToken=mi;
      return JSON.stringify([c1.v,c2.v,c3.v,c4.v])})()""")
    ok('Caçador Preciso: vantagem só contra o alvo marcado', r[0] == ['Caçador Preciso'] and r[1] == [], r)
    ok('Elusivo: tira a vantagem, menos incapacitado', r[2] == [] and r[3] == ['Flanqueando'], r)

    # ---- Caçador Implacável, Ataques Estudados, Poder Indomável ----
    ok('Caçador Implacável: concentração na Marca do Caçador não cai com dano',
       E("cacadorImplacavel({...fichas.patru,conc:'Marca do Caçador'})") and not E("cacadorImplacavel({...fichas.patru,conc:'Bênção'})"))
    r = J("""(()=>{const pc=pedeCondicoes,mi=infoDoToken,T=[];pedeCondicoes=(a,c,n,m)=>T.push([a,n,m.vx,m.uma]);infoDoToken=t=>({f:t.id==='g'?fichas.guerr:null});
      ataquesEstudados({id:'g'},[{id:'a'},{id:'b'}],['a']);ataquesEstudados({id:'z'},[{id:'a'}],[]);pedeCondicoes=pc;infoDoToken=mi;return JSON.stringify(T)})()""")
    ok('Ataques Estudados: marca só quem o guerreiro errou', r == [[['b'], 'Ataques Estudados', 1, 1]], r)
    r = J("""JSON.stringify([poderIndomavel(fichas.barb,'for',4),poderIndomavel(fichas.barb,'des',4),poderIndomavel(fichas.guerr,'for',4),
      poderIndomavel({...fichas.barb,sis:'2014'},'for',4,true)])""")
    forca = E("calcula(fichas.barb).at.for")
    ok('Poder Indomável: d20 mínimo = Força − bônus (só Força; salvaguarda só em 2024)', r == [{'min': forca - 4}, {}, {}, {}], [r, forca])

    # ---- Cura Suprema, Feitiçaria Encarnada, Apoteose Arcana ----
    ok('Cura Suprema só no clérigo da Vida 17º', E("curaSuprema(fichas.cler)") and not E("curaSuprema(fichas.guerr)"))
    ok('dados no máximo com piso 99', E("rolaExpressao('2d8+3',false,99).total") == 19)
    r = J("""(()=>{const f=fichas.feit;const mx=recursosDaFicha(f,calcula(f)).find(x=>x.id==='inata').max;f.res={inata:mx,pontos:0};f.inataOn=false;salvaFicha(f);abreFicha('feit');
      act.inata();return JSON.stringify([fichas.feit.inataOn,fichas.feit.res.pontos])})()""")
    ok('Feitiçaria Encarnada: sem usos, ativa com 2 Pontos de Feitiçaria', r == [True, 2], r)
    r = J("""(()=>{const av=avisaNaMesa;avisaNaMesa=()=>{};COMBATE.apoteose='';const s=SESSAO;SESSAO=null;const a=apoteoseArcana(fichas.feit,[1,2],3);
      COMBATE.apoteose='';const b=apoteoseArcana({...fichas.feit,inataOn:false},[1,2],3);SESSAO=s;avisaNaMesa=av;return JSON.stringify([a,b])})()""")
    ok('Apoteose Arcana: a Metamagia mais cara sai de graça na Feitiçaria Inata', r == [1, 3], r)

    # ---- Avatar da Batalha: resistência lida do texto da característica (já existia; confere) ----
    E("nova('guerra',[{c:'clerigo',n:17,sk:'guerra'}])")
    r = J("JSON.stringify(defesasDaFicha(fichas.guerra).filter(x=>x.tp==='res'&&x.on).flatMap(x=>x.t))")
    ok('Avatar da Batalha: resistência a contundente, cortante e perfurante', all(t in r for t in ['concussão', 'cortante', 'perfurante']), r)

    # ---- botões ----
    ok('Véu da Natureza: botão no recurso', 'veunatureza' in E("botoesExtrasDoRecurso(fichas.patru,{id:'veu'},1)"))
    ok('Palma Vibrante: botão no Foco do monge da Mão Aberta', 'palmavibra' in E("botoesExtrasDoRecurso(fichas.monge,{id:'foco'},5)"))
    ok('Arremessar pelo Inferno e 20º do paladino: botões',
       'arremessainf' in E("botoesExtrasDoRecurso(fichas.bruxo,{id:'sb_inf'},1)") and 'paladino20' in E("botoesExtrasDoRecurso(fichas.pal,{id:'sb_p20'},1)"))
    r = J("""(()=>{const s=SESSAO;SESSAO=null;abreFicha('patru');fichas.patru.res={};salvaFicha(fichas.patru);act.veunatureza();SESSAO=s;return JSON.stringify([fichas.patru.res.veu])})()""")
    ok('Véu da Natureza fora da mesa gasta um uso', r == [1], r)
    E("abreFicha('monge')"); W(300)
    g.screenshot(path=os.path.join(SAIDA, 'classes_altas_monge.png'))

    ok('sem erros na página', not erros, erros[:3])
    b.close()
print(f'{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
