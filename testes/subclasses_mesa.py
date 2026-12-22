"""Subclasses de D&D com conta automática (fila da auditoria): Guerreiro da Misericórdia (Mão do Dano, Mão da Cura, Toque do Médico),
Luz Curativa e Guerreiro dos Deuses (escolher quantos dados) e Proteção Arcana do abjurador. Uso: python testes/subclasses_mesa.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nroute();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);route();\n}' + h[i + len('\nroute();\n}'):]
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
      const nova=(id,cls,extra)=>{const x=norm(clone(base));Object.assign(x,{id,nome:id,classes:cls,res:{},magias:[],ordem:0},extra||{});
        x.at={for:10,des:16,con:14,int:16,sab:16,car:16};x.pv={atual:5,temp:0};fichas[id]=norm(x);save(fichas[id])};
      nova('monge',[{c:'monge',n:6,sk:'misericordia'}],{sis:'2024'});
      nova('monge14',[{c:'monge',n:3,sk:'tce14_misericordia'}],{sis:'2014'});
      nova('bruxo',[{c:'bruxo',n:5,sk:'celestial'}],{sis:'2024'});
      nova('barb',[{c:'barbaro',n:6,sk:'fanatico'}],{sis:'2024'});
      nova('mago',[{c:'mago',n:4,sk:'abjurador'}],{sis:'2024'});
      nova('cler',[{c:'clerigo',n:3,sk:'guerra'}],{sis:'2024'});
      nova('fada',[{c:'bruxo',n:3,sk:'arquifada'}],{sis:'2024',magias:[{nome:'Passo Nebuloso',nv:2,prep:true}]})})()""")

    # Mão do Dano nas oportunidades de dano
    md = json.loads(E("JSON.stringify(DMGX(fichas.monge,calc(fichas.monge)).find(d=>d.id==='maodano')||null)"))
    ok('Mão do Dano: dado de Artes Marciais + SAB, gasta Foco, Toque do Médico no 6º', md and md['e'] == '1d8' + E("sg(calc(fichas.monge).m.sab)") and md['gasta'] == 'foco' and md['medico'], md)
    md14 = json.loads(E("JSON.stringify(DMGX(fichas.monge14,calc(fichas.monge14)).find(d=>d.id==='maodano')||null)"))
    ok('Mão do Dano de 2014: d4 + SAB, gasta ki, sem Toque do Médico no 3º', md14 and md14['e'] == '1d4' + E("sg(calc(fichas.monge14).m.sab)") and md14['gasta'] == 'ki' and not md14['medico'], md14)
    ok('outros monges não têm Mão do Dano', not E("DMGX({...fichas.monge,classes:[{c:'monge',n:6,sk:'mao'}]},calc(fichas.monge)).some(d=>d.id==='maodano')"))

    # Mão da Cura (fora da mesa: cura a própria ficha)
    E("openFicha('monge')"); W(400)
    ok('botão Mão da Cura nos recursos', E("botoesDeSubclasseHTML(fichas.monge,{id:'foco'},3).includes('maocura')"))
    pv0 = E("fichas.monge.pv.atual"); E("act.maocura({dataset:{r:'foco'}})"); W(200)
    ok('Mão da Cura gasta 1 Foco e cura', E("fichas.monge.res.foco") == 1 and E("fichas.monge.pv.atual") > pv0, [E("fichas.monge.res"), pv0, E("fichas.monge.pv.atual")])
    ok('Toque do Médico: escolhe a condição da lista que o alvo tiver', E("tiraCondicaoDoMedico({dados:{cond:['caido','envenenado','cego']}})") == 'cego' and E("tiraCondicaoDoMedico({dados:{cond:['caido']}})") == '')

    # Luz Curativa: escolher quantos dados (até CAR por vez)
    E("openFicha('bruxo')"); W(400); E("act.dadoscura({dataset:{r:'luzcura'}})"); W(200)
    bts = E("[...document.querySelectorAll('#modalroot [data-a=dadoscurafaz]')].map(b=>b.textContent).join()")
    car = max(1, E("calc(fichas.bruxo).m.car"))
    ok('Luz Curativa: botões de 1d6 até CAR dados', bts == ','.join(f'{n}d6' for n in range(1, min(6, car) + 1)), [bts, car])
    g.screenshot(path=os.path.join(SAIDA, 'subclasses_luzcura.png'))
    E("fichas.bruxo.pv.atual=1;save(fichas.bruxo);act.dadoscurafaz({dataset:{r:'luzcura',v:'2'}})"); W(200)
    ok('gastar dados: usos a menos e cura', E("fichas.bruxo.res.luzcura") == min(2, car) and E("fichas.bruxo.pv.atual") >= 2, [E("fichas.bruxo.res"), E("fichas.bruxo.pv.atual")])
    E("openFicha('barb')"); W(400); E("act.dadoscura({dataset:{r:'deuses'}})"); W(200)
    n = E("document.querySelectorAll('#modalroot [data-a=dadoscurafaz]').length")
    ok('Guerreiro dos Deuses: pode gastar todos os dados de uma vez (5 no 6º)', n == 5, n)
    E("$('#modalroot').innerHTML=''")

    # Proteção Arcana
    E("""(()=>{const f=fichas.mago;const s=MG.lista.find(x=>x.esc==='Abjuração'&&x.nv===1&&okPk(f,x));f.magias=[{nome:s.n,nv:1,prep:true}];save(f)})()""")
    E("openFicha('mago')"); W(300)
    mx = E("allRes(fichas.mago,calc(fichas.mago)).find(r=>r.id==='protecao').max")
    E("doCast(0,'slot',1)"); W(200)
    ok('abjuração com espaço cria a Proteção Arcana', E("!!fichas.mago.protArc") and E("+fichas.mago.res.protecao||0") == 0, [E("fichas.mago.protArc"), mx])
    E("fichas.mago.pv.atual=calc(fichas.mago).pv;save(fichas.mago);$('#hpv')&&($('#hpv').value='5')")
    E("(()=>{const f=fichas.mago;const r=protecaoArcanaAbsorve(f,calc(f),{v:5,txt:''});save(f);window.__r=r})()")
    ok('dano vai primeiro para a proteção', E("__r.v") == max(0, 5 - mx) and E("fichas.mago.res.protecao") == min(5, mx), [E("JSON.stringify(__r)"), mx])
    E("doCast(0,'slot',1)"); W(200)
    ok('outra abjuração recupera 2 × círculo', E("fichas.mago.res.protecao") == max(0, min(5, mx) - 2), E("fichas.mago.res.protecao"))
    E("act.longo()"); W(200)
    ok('descanso longo desfaz a proteção', not E("fichas.mago.protArc"))

    # Sacerdote da Guerra: o ataque bônus gasta um uso
    bo = json.loads(E("JSON.stringify(atkInfo(fichas.cler).bo.find(b=>b.n==='Sacerdote da Guerra')||null)"))
    ok('Sacerdote da Guerra: ataque bônus que gasta o uso', bo and bo.get('res') == ['sacerdote'], bo)

    # magias grátis de subclasse (Passos Feéricos)
    ok('Passo Nebuloso grátis pelos Passos Feéricos da arquifada', E("resDaMagiaGratis(fichas.fada,calc(fichas.fada),'Passo Nebuloso')") == 'sb_passo')
    E("openFicha('fada')"); W(300); E("castMenu(0)"); W(300)
    ok('botão Grátis no menu de conjurar', 'Grátis' in g.inner_text('#modalroot') and E("!!document.querySelector('#modalroot [data-r=sb_passo]')"), g.inner_text('#modalroot')[:200])
    E("$('#modalroot').innerHTML=''")

    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
