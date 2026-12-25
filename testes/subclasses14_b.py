"""Subclasses de 2014 (PHB, Xanathar, Tasha) do bloco B: Guerreiro, Ladino, Mago, Monge, Paladino e Patrulheiro (40-ficha/203).
Uso: python testes/subclasses14_b.py"""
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
    # uma ficha de 2014 por subclasse, a partir do exemplo
    E("""exemplo();(()=>{const base=Object.values(fichas)[0];
      const nova=(id,cls,extra)=>{const x=arrumaFicha(clone(base));Object.assign(x,{id,nome:id,classes:cls,res:{},magias:[],ordem:0,sis:'2014',dmgX:{},relogios:{},escudo:false},extra||{});
        x.at={for:16,des:16,con:14,int:16,sab:16,car:16};x.pv={atual:5,temp:0};fichas[id]=arrumaFicha(x);salvaFicha(fichas[id])};
      nova('cav',[{c:'guerreiro',n:10,sk:'xge14_cavaleiro'}]);
      nova('arc',[{c:'guerreiro',n:10,sk:'phb14_cavaleiro'}]);
      nova('arq',[{c:'guerreiro',n:18,sk:'xge14_arqueiro'}],{esc:{tiros:['seduzir','perfur']}});
      nova('run',[{c:'guerreiro',n:10,sk:'tce14_runico'}],{esc:{runas:['fogo','colina']}});
      nova('sam',[{c:'guerreiro',n:18,sk:'xge14_samurai'}]);
      nova('esp',[{c:'ladino',n:17,sk:'xge14_espadachim'}]);
      nova('esp24',[{c:'ladino',n:17,sk:'ww24_espadachim'}],{sis:'2024'});
      nova('inq',[{c:'ladino',n:17,sk:'xge14_inquiridor'}]);
      nova('mguerra',[{c:'mago',n:14,sk:'xge14_guerra'}]);
      nova('cant',[{c:'mago',n:14,sk:'tce14_cantante'}]);
      nova('kensei',[{c:'monge',n:17,sk:'xge14_kensei'}]);
      nova('astral',[{c:'monge',n:11,sk:'tce14_astral'}]);
      nova('solar',[{c:'monge',n:11,sk:'xge14_almasolar'}]);
      nova('vig',[{c:'paladino',n:20,sk:'tce14_vigilantes'}]);
      nova('perse',[{c:'patrulheiro',n:11,sk:'xge14_perseguidor'}]);
      nova('enx',[{c:'patrulheiro',n:11,sk:'tce14_enxame'}]);})()""")
    D = lambda id: J(f"JSON.stringify(danosExtras(fichas.{id},calcula(fichas.{id})).map(d=>[d.id,d.e,d.gasta||'',!!d.adv]))")
    ids = lambda id: [d[0] for d in D(id)]

    # ---- chaves repetidas entre livros
    r = J("JSON.stringify([temSub14(fichas.cav,'guerreiro','xge','cavaleiro',3),temSub14(fichas.arc,'guerreiro','xge','cavaleiro',3),temSub14(fichas.esp,'ladino','xge','espadachim',17),temSub14(fichas.esp24,'ladino','xge','espadachim',17)])")
    ok('chave crua: Cavaleiro do Xanathar ≠ Cavaleiro Arcano; Espadachim do Xanathar ≠ o de Warcraft', r == [True, False, True, False], r)
    ok('Ataque da Marca Inabalável: metade do nível, vantagem e gasta o uso (só no Cavaleiro do Xanathar)',
       any(d[0] == 'marcainab' and d[1] == '5' and d[2] and d[3] for d in D('cav')) and 'marcainab' not in ids('arc'), D('cav'))

    # ---- Poder Gigante (danos e botão)
    ok('Poder Gigante: sem o efeito ligado, não soma', 'gigante' not in ids('run'), ids('run'))
    E("fichas.run.dmgX={gigante:true}")
    ok('Poder Gigante ligado: +1d8 no 10º', ['gigante', '1d8', '', False] in D('run'), D('run'))
    E("abreFicha('run')"); W(400)
    r = J("""(()=>{const f=fichaAberta();f.dmgX={};salvaFicha(f);const c=calcula(f);const R=recursosDaFicha(f,c);
      const pg=R.find(x=>x.n==='Poder Gigante'),fogo=R.find(x=>x.n==='Runa do Fogo');
      const b1=botoesExtrasDoRecurso(f,pg,1),b2=fogo?botoesExtrasDoRecurso(f,fogo,1):'';
      act.podergigante({dataset:{v:'1'}});const g2=fichaAberta();const ligou=!!g2.dmgX.gigante,gasto=+g2.res[pg.id];
      act.invocaruna({dataset:{v:'colina'}});const colina=R.find(x=>x.n==='Runa da Colina');
      return JSON.stringify([b1.includes('podergigante'),b2.includes('invocaruna'),ligou,gasto,colina?+fichaAberta().res[colina.id]:-1])})()""")
    ok('botões Usar (Poder Gigante) e Invocar (runa) nos recursos', r[0] and r[1], r)
    ok('Poder Gigante fora da mesa: liga e gasta um uso; runa invocada gasta a dela', r[2] and r[3] == 1 and r[4] == 1, r)

    # ---- Disparo Arcano
    E("abreFicha('arq')"); W(400)
    r = J("""(()=>{const f=fichaAberta();const R=recursosDaFicha(f,calcula(f)).find(x=>x.n==='Disparo Arcano');
      const b=botoesExtrasDoRecurso(f,R,R.max);act.disparoarcjan();const op=[...document.querySelectorAll('[data-a=disparoarc]')].map(x=>x.dataset.v);
      act.disparoarc({dataset:{v:'seduzir'}});return JSON.stringify([b.includes('disparoarcjan'),op,+fichaAberta().res[R.id],R.max])})()""")
    ok('Disparo Arcano: botão no recurso e só as flechas conhecidas', r[0] and r[1] == ['seduzir', 'perfur'], r)
    ok('Disparo Arcano gasta um uso', r[2] == 1 and r[3] == 2, r)
    ok('Disparo Arcano Aprimorado dobra os dados', E("dobraDados('2d6')") == '4d6' and E("dobraDados('1d6')") == '2d6')

    # ---- Canção da Lâmina e Canção da Vitória
    E("abreFicha('cant')"); W(400)
    r = J("""(()=>{const f=fichaAberta();const ca0=calcula(f).ca;const int=calcula(f).m.int;act.cancaolamina({dataset:{v:'1'}});
      const g2=fichaAberta();const ca1=calcula(g2).ca;const d=danosExtras(g2,calcula(g2)).find(x=>x.id==='cancaovit');
      act.cancaolamina({dataset:{v:'0'}});const ca2=calcula(fichaAberta()).ca;return JSON.stringify([ca0,ca1,ca2,int,d?d.e:null])})()""")
    ok('Canção da Lâmina: + INT na CA enquanto dura e volta ao encerrar', r[1] == r[0] + r[3] and r[2] == r[0], r)
    ok('Canção da Vitória (14º): + INT no dano corpo a corpo', r[4] == str(r[3]), r)
    r = J("""(()=>{const f=fichas.cant;f.dmgX={cancao:true};f.slots={};const c=calcula(f);
      const o=reacoesDeSubclasses14b(f,c,null,12).find(x=>x.n==='Canção da Defesa');const v=o?o.fx(12):null;return JSON.stringify([o&&o.d,v,f.slots[1]])})()""")
    ok('Canção da Defesa: gasta o menor espaço e reduz 5 × círculo', r[1] and r[1]['v'] == 7 and r[2] == 1, r)

    # ---- Mago de Guerra
    r = J("""(()=>{const f=fichas.mguerra;const c=calcula(f);const ca=c.ca;
      const pega=a=>reacoesDeSubclasses14b(f,c,a,8).find(x=>x.n==='Deflexão Arcana')||null;
      const s=pega({t:ca+1,n:12,ca}),n=pega({t:ca+2,n:12,ca}),cr=pega({t:ca,n:20,ca});
      const sem=calcula(f).ca;f.conc='Voo';const com=calcula(f).ca;f.conc='';return JSON.stringify([!!s,!!n,!!cr,s&&s.fx(9),com-sem])})()""")
    ok('Deflexão Arcana: só quando +2 na CA faz errar, nunca no 20', r[0] and not r[1] and not r[2] and r[3] == 0, r)
    ok('Magia Duradoura: +2 na CA concentrando', r[4] == 2, r)
    ok('Surto de Poder: botão no recurso', E("(()=>{const f=fichas.mguerra;const R=recursosDaFicha(f,calcula(f)).find(x=>x.n==='Surto de Poder');return !!R&&botoesExtrasDoRecurso(f,R,1).includes('surtopoder')})()"))

    # ---- Samurai: Força diante da Morte
    r = J("""(()=>{const f=fichas.sam;f.pv={atual:5,temp:0};const c=calcula(f);const n=x=>reacoesDeSubclasses14b(f,c,null,x).some(o=>o.n==='Força diante da Morte');return JSON.stringify([n(9),n(2)])})()""")
    ok('Força diante da Morte: só quando o dano derruba', r == [True, False], r)

    # ---- Inquiridor
    r = J("""(()=>{const f=fichas.inq;const a=furtivoPerspicaz(f);const s=danosExtras(f,calcula(f)).map(d=>d.id);f.dmgX={perspicaz:true};
      const b=furtivoPerspicaz(f);const t=danosExtras(f,calcula(f)).map(d=>d.id);return JSON.stringify([a,b,s.includes('perspicaz'),s.includes('olharfraq'),t.includes('olharfraq')])})()""")
    ok('Combatente Perspicaz: chip que libera o Furtivo sem vantagem', not r[0] and r[1] and r[2], r)
    ok('Olhar da Fraqueza (17º): +3d6 só com o Perspicaz ligado', not r[3] and r[4], r)

    # ---- Espadachim: Mestre Duelista rola de novo com vantagem
    E("abreFicha('esp')"); W(400)
    r = J("""(()=>{const f=fichaAberta();let soma=null;const ofer=novaChanceNoErro(f,{src:{id:'t1'}},{t:12,n:7},v=>{soma=v});
      const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a[0]=17;return a};usaNovaChance('duelista');crypto.getRandomValues=orig;
      const R=recursosDaFicha(fichaAberta(),calcula(fichaAberta())).find(x=>x.n==='Mestre Duelista');
      const nada=novaChanceNoErro(fichas.esp24,{src:{id:'t1'}},{t:12,n:7},()=>0);
      return JSON.stringify([ofer,soma,+fichaAberta().res[R.id],nada])})()""")
    ok('Mestre Duelista: oferece rolar de novo e soma a diferença (18 + 5 − 12 = 11)', r[0] and r[1] == 11, r)
    ok('Mestre Duelista gasta o uso; o Espadachim de Warcraft não tem', r[2] == 1 and r[3] is False, r)

    # ---- Monges
    r = J("""JSON.stringify([danosExtras(fichas.kensei,calcula(fichas.kensei)).filter(d=>['dispkensei','golpehabil'].includes(d.id)).map(d=>[d.id,d.e,d.gasta])])""")
    ok('Kensei: Disparo do Kensei 1d4 e Golpe Hábil com dado de Artes Marciais e ki', r[0] == [['dispkensei', '1d4', None], ['golpehabil', '1d10', 'ki']], r)
    E("abreFicha('astral')"); W(400)
    r = J("""(()=>{const f=fichaAberta();const ki=recursosDaFicha(f,calcula(f)).find(x=>x.id==='ki');const b=botoesExtrasDoRecurso(f,ki,3);
      act.bracosastrais({dataset:{v:'1'}});const g2=fichaAberta();const d=danosExtras(g2,calcula(g2)).find(x=>x.id==='corpoastral');
      return JSON.stringify([b.includes('bracosastrais'),!!g2.dmgX.bracos,+g2.res.ki,d&&d.e])})()""")
    ok('Braços Astrais: botão no ki, gasta 1 e liga o Corpo Astral (11º)', r[0] and r[1] and r[2] == 1 and r[3] == '1d8', r)
    E("abreFicha('solar')"); W(500)
    r = J("JSON.stringify((fichaAberta().armas||[]).filter(a=>a.solar).map(a=>[a.nome,a.dado,a.tipo]))")
    ok('Raio Solar Radiante entra nas armas com o dado de Artes Marciais', r == [['Raio Solar Radiante', '1d8', 'radiante']], r)
    ok('Explosão Calcinante: botão no ki', E("(()=>{const f=fichaAberta();const ki=recursosDaFicha(f,calcula(f)).find(x=>x.id==='ki');return botoesExtrasDoRecurso(f,ki,5).includes('explosaocalc')})()"))

    # ---- Patrulheiros
    ok('Emboscador Terrível (fora da mesa): +1d8', ['emboscador', '1d8', '', False] in D('perse'), D('perse'))
    ok('Enxame Reunido: 1d8 no 11º', ['enxame', '1d8', '', False] in D('enx'), D('enx'))
    ok('oportunidades 1×/turno registradas', E("['gigante','golpehabil','corpoastral','emboscador','enxame'].every(k=>OPORTUNIDADES_DE_DANO[k]&&OPORTUNIDADES_DE_DANO[k].t)"))

    # ---- Paladino 20 e Repreensão Vigilante
    E("abreFicha('vig')"); W(400)
    r = J("""(()=>{const f=fichaAberta();const R=recursosDaFicha(f,calcula(f));const bm=R.find(x=>x.n==='Baluarte Mortal'),rv=R.find(x=>x.n==='Repreensão Vigilante');
      const b=[bm&&botoesExtrasDoRecurso(f,bm,1).includes('pal20de14'),rv&&botoesExtrasDoRecurso(f,rv,0).includes('repreensaovig')];
      act.pal20de14({dataset:{v:'vigilantes'}});return JSON.stringify([b,bm?+fichaAberta().res[bm.id]:-1])})()""")
    ok('Vigilantes: Baluarte Mortal e Repreensão Vigilante com botão; usar gasta', r[0] == [True, True] and r[1] == 1, r)

    E("abreFicha('cav')"); W(300)
    g.screenshot(path=os.path.join(SAIDA, 'subclasses14_b.png'))
    ok('sem erros na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
