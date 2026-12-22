"""Modo SW5e (etapa E0): terceiro sistema na tela inicial, tema próprio, d20 holográfico, céu com salto para o hiperespaço,
fichas e mesas separadas por sistema (mundo) e telas em construção. Uso: python testes/sw5e.py"""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':860}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    vis=lambda sel:g.locator(sel).first.is_visible()

    ok('três sistemas na tela inicial',g.locator('.sisSel [data-a=sis]').all_inner_texts()==['D&D','SW5e','Cyberpunk RED'],g.locator('.sisSel [data-a=sis]').all_inner_texts())
    ok('D&D é o padrão e não mostra nada do SW5e',E("modoSis()")=='dnd' and vis('#d20wrap') and not vis('#swholo') and not vis('.apres.so-sw5e'))

    g.click('.sisSel [data-v=sw5e]'); W(600)
    ok('troca para SW5e',E("modoSis()")=='sw5e' and E("document.documentElement.dataset.sis")=='sw5e')
    ok('tela do SW5e: texto, d20 holográfico, sem d20 de D&D nem d10',vis('.apres.so-sw5e') and vis('#swholo') and not vis('#d20wrap') and not vis('#d10wrap') and not vis('.apres.so-dnd'))
    ok('tema próprio: fundo escuro e destaque âmbar',E("getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()")=='#ffb627' and E("getComputedStyle(document.documentElement).colorScheme")=='dark')
    ok('céu animado ligado só no SW5e',E("$('#swfundo').classList.contains('on')&&!$('#brasas').classList.contains('on')&&!$('#cpfundo').classList.contains('on')"))
    ok('botão de efeitos fala das estrelas',g.inner_text('#brBt')=='Desligar as estrelas',g.inner_text('#brBt'))
    ok('atalhos do SW5e (sessões, oficina, tomo, notícias)',[x for x in g.locator('.atalhos > *').all() if x.is_visible()].__len__()==4)
    ok('crédito do SW5e no rodapé',vis('.creditos .so-sw5e') and not vis('.creditos .so-dnd'))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_inicio.png'))

    # d20 holográfico: um 20 forçado (o sorteio usa crypto.getRandomValues: 19 % 20 + 1 = 20) liga o hiperespaço
    E("window.__rv=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a[0]=19;return a}")
    g.click('#swholo'); W(250)
    ok('rolando, o holograma gira',E("$('#swholo').classList.contains('gira')"))
    W(700)
    ok('20 natural: número, aviso e salto para o hiperespaço',g.text_content('#swn')=='20' and E("document.body.dataset.sw")=='vinte' and E("CEU.saltoAte>performance.now()") and 'hiperespaço' in g.inner_text('#d20fala'))
    W(400); g.screenshot(path=os.path.join(SAIDA,'sw5e_hiperespaco.png'))
    E("crypto.getRandomValues=a=>{a[0]=0;return a}"); W(1600); g.click('#swholo'); W(1000)
    ok('1 natural: o holograma falha',g.text_content('#swn')=='1' and E("document.body.dataset.sw")=='um')
    E("crypto.getRandomValues=window.__rv")

    # telas sem conteúdo ainda
    # criação de ficha de SW5e: o assistente do D&D, só com o conteúdo do SW5e
    g.click('.cta [data-a=nova]'); W(300)
    opcoes=lambda sel:E(f"[...document.querySelectorAll('{sel} option')].map(o=>o.value)")
    ok('assistente: as 10 classes do SW5e e nenhuma de D&D',len(opcoes('#w-cl'))==10 and all(c.startswith('sw_') for c in opcoes('#w-cl')),opcoes('#w-cl'))
    ok('assistente: 30 espécies do SW5e e nenhuma de D&D',len(opcoes('#w-sp'))==30 and 'wookiee' in opcoes('#w-sp') and 'elfo_alto' not in opcoes('#w-sp'))
    ok('assistente: sem escolha de edição nem de livros',not vis('#v-nova [data-k=sis]') and not vis('#wzLiv'))
    g.select_option('#w-cl','sw_guardiao'); W(150); g.select_option('#w-nv','5'); W(150)
    ok('assistente: os 4 arquétipos do Guardião',[o for o in opcoes('#w-sk') if o.startswith('sw5e_')]==['sw5e_makashi_form','sw5e_niman_form','sw5e_shien_djem_so_form','sw5e_soresu_form'],opcoes('#w-sk'))
    g.select_option('#w-sk','sw5e_soresu_form'); g.select_option('#w-sp','wookiee'); g.fill('#w-nome','Chewie de Teste'); W(150)
    g.click('[data-a=wnext]'); W(300)
    g.select_option('#w-bg','jedi'); W(150)
    ok('antecedente: escolhe 2 das 4 perícias (sem escolher, não avança)',g.locator('[data-a=wbgsk]').count()==4 and E("document.querySelector('[data-a=wnext]').disabled"))
    for k in ['intu','pers']: g.click(f'[data-a=wbgsk][data-v={k}]'); W(80)
    ok('antecedente: com as 2 escolhidas, avança',not E("document.querySelector('[data-a=wnext]').disabled"))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_criacao.png'))
    g.click('[data-a=wnext]'); W(250); g.click('[data-a=wnext]'); W(250)
    E("w.skC=CL[w.classe].sk.filter(k=>!bgPericias(w).includes(k)).slice(0,CL[w.classe].k);renderWz()"); W(150)
    g.click('[data-a=wnext]'); W(250); g.click('[data-a=criar]'); W(600)
    ok('ao terminar, o antecedente Jedi oferece os 8 talentos dele',g.locator('#modalroot [data-a=ftsel]').count()==8 and 'Jedi' in g.inner_text('#modalroot') and not g.locator('#ftc').count())
    sab0=E("F().attr.sab")
    g.locator('#modalroot [data-a=ftsel][data-v=sw5e_empathic]').click(); W(250)
    g.locator('#modalroot [data-a=ftset]').first.click(); W(150); g.click('#modalroot [data-a=ftok]'); W(400)
    ok('talento Empático: entra na ficha com +1 em SAB',E("F().tl.some(t=>t.k==='sw5e_empathic')") and E("calc(F()).at.sab")==sab0+1,[E("JSON.stringify(F().tl)"),sab0,E("calc(F()).at.sab")])
    ok('Wookiee: visão no escuro de 18 m',E("TRACOS.wookiee.dv")==18)
    f=E("JSON.stringify((f=>({mundo:f.mundo,sis:f.sis,c:f.classes[0].c,sk:f.classes[0].sk,esp:f.especie,bg:f.bg,skills:f.skills,attr:f.attr,idi:f.idiomas}))(F()))")
    import json as _j; f=_j.loads(f)
    ok('ficha criada no mundo SW5e, regras de 2014',f['mundo']=='sw5e' and f['sis']=='2014' and f['c']=='sw_guardiao' and f['sk']=='sw5e_soresu_form',f)
    ok('perícias: as do antecedente e a da espécie (Wookiee: Intimidação)',all(f['skills'].get(k) for k in ['intu','pers','inti']),f['skills'])
    ok('idiomas da galáxia (sem o Comum do D&D)','Shyriiwook' in f['idi'] and 'Básico Galáctico' in f['idi'] and 'Comum' not in f['idi'],f['idi'])
    ok('ficha: arquétipo e espécie no cabeçalho','Guardião' in g.inner_text('#v-ficha') and 'Wookiee' in g.inner_text('#v-ficha'))
    g.click('#v-ficha [data-a=tab][data-v=geral]'); W(250)
    tx=g.inner_text('#v-ficha');ok('ficha: perícias com os nomes do SW5e',all(n in tx for n in ['Tecnologia','Saber','Piedade']) and 'Arcanismo' not in tx,[n for n in ['Tecnologia','Saber','Piedade','Arcanismo'] if n in tx])
    ok('ficha: a aba se chama Poderes',g.locator('#v-ficha [data-a=tab][data-v=magias]').inner_text()=='Poderes')
    # poderes: o Guardião 5 conjura com a Força (2 × 5 + SAB pontos, círculo máximo 2º)
    g.click('#v-ficha [data-a=tab][data-v=magias]'); W(300)
    ok('poderes: quadro de pontos de Força, sem espaços de magia','Pontos de Força' in g.inner_text('#v-ficha') and 'Espaços de magia' not in g.inner_text('#v-ficha'))
    g.click('#v-ficha [data-a=catmag]'); W(300)
    ok('catálogo de poderes já filtrado no Guardião, sem magias de D&D','poderes de Guardião' in g.inner_text('#cmres') and 'Bola de Fogo' not in g.inner_text('#cmres'),g.locator('#cmres p').first.inner_text())
    g.fill('#cmq','Empurrão'); W(300)
    g.locator('#cmres [data-a=cmadd]').first.click(); W(300)
    E("closeModal()"); W(200)
    ok('catálogo: o poder entra na ficha',E("F().magias.length")>=1,E("JSON.stringify(F().magias.map(m=>m.nome))"))
    E("upd(f=>{const s=MG.lista.find(x=>x.pk==='sw5e'&&x.swTipo==='forca'&&x.nv===1);f.magias.push({nome:s.n,nv:1,prep:true})})"); W(300)
    antes=E("calc(F()).swp.forca.resta")
    i1=E("F().magias.findIndex(m=>+m.nv===1)")
    E(f"castMenu({i1})"); W(300)
    ok('conjurar: um botão por círculo até o máximo (1º custa 2, 2º custa 3)',g.locator('#modalroot [data-a=docast][data-k=pontos]').count()==2 and '2 pts' in g.inner_text('#modalroot') and '3 pts' in g.inner_text('#modalroot'))
    g.locator('#modalroot [data-a=docast][data-k=pontos][data-l="2"]').click(); W(400); E("closeModal()")
    ok('conjurar no 2º círculo gasta 3 pontos',E("calc(F()).swp.forca.resta")==antes-3,[antes,E("calc(F()).swp.forca.resta")])
    g.screenshot(path=os.path.join(SAIDA,'sw5e_poderes.png'))
    E("act.longo()"); W(300)
    ok('descanso longo devolve os pontos',E("calc(F()).swp.forca.resta")==antes)
    g.screenshot(path=os.path.join(SAIDA,'sw5e_ficha.png'))
    g.click('#v-ficha [data-a=tab][data-v=carac]'); W(300)
    ok('características: habilidades de classe e do arquétipo em português','Canalizar a Força' in g.inner_text('#v-ficha') and 'Soresu' in g.inner_text('#v-ficha'))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_caracteristicas.png'))
    ok('Wookiee: garras como arma natural, com botão para pôr na ficha','Ataques naturais' in g.inner_text('#v-ficha') and g.locator('#v-ficha [data-a=espnat]').count()>=1)
    g.locator('#v-ficha [data-a=espnat]').first.click(); W(300)
    ok('as garras entram nas armas (1d4 cinético)',E("F().armas.some(w=>w.nome==='Garras'&&w.dado==='1d4'&&w.tipo==='cinético')"),E("JSON.stringify(F().armas)"))
    ok('Wookiee: CA 13 + DES sem armadura',E("calc(F()).ca")==13+E("Math.floor((calc(F()).at.des-10)/2)"))
    g.click('#v-ficha [data-a=tab][data-v=inv]'); W(300)
    ok('inventário: créditos no lugar das moedas de D&D','Créditos (cr)' in g.inner_text('#v-ficha') and 'Ouro (PO)' not in g.inner_text('#v-ficha'))
    E("location.hash='#inicio'"); W(300)
    # o D&D continua sem nada do SW5e
    E("poeModo('dnd')"); W(300); g.click('.cta [data-a=nova]'); W(300)
    ok('D&D: o assistente não mostra classes do SW5e',not any(c.startswith('sw_') for c in opcoes('#w-cl')) and 'guerreiro' in opcoes('#w-cl'))
    ok('D&D: perícias com os nomes do D&D',E("SKN.arca")=='Arcanismo' and E("SKN.reli")=='Religião')
    E("location.hash='#inicio'"); W(200); E("poeModo('sw5e')"); W(300)
    E("location.hash='#tomo'"); W(300); ok('Tomo: em construção (Holocron)','Holocron' in g.inner_text('#v-tomo'))
    E("location.hash='#oficina'"); W(300); ok('Oficina: em construção','Oficina do SW5e' in g.inner_text('#v-oficina'))
    E("location.hash='#inicio'"); W(300)

    # fichas separadas por sistema: uma de D&D e uma de SW5e (motor do D&D, regras de 2014, mundo sw5e)
    E("""(()=>{exemplo();const a=F();a.nome='Paladino de D&D';save(a);
      const s=norm(clone(a));s.id='swteste';s.nome='Jedi de Teste';s.mundo='sw5e';s.sis='2014';s.ordem=0;fichas[s.id]=s;save(s)})()""");W(300)
    E("poeModo('sw5e');location.hash='#inicio'");W(500)
    nomes=lambda:[x.strip() for x in g.locator('#lista .fc h3').all_inner_texts()]
    ok('no SW5e a lista mostra só as fichas de SW5e',sorted(nomes())==['Chewie de Teste','Jedi de Teste'],nomes())
    ok('mundo de cada ficha',E("[mundoDe(fichas.swteste),mundoDe(Object.values(fichas).find(f=>f.nome==='Paladino de D&D')),mundoDe({sis:'cpr'})].join()")=='sw5e,dnd,cpr')
    g.click('.sisSel [data-v=dnd]'); W(400)
    ok('no D&D a lista não mostra a de SW5e',nomes()==['Paladino de D&D'],nomes())
    E("openFicha('swteste')"); W(500)
    ok('abrir a ficha de SW5e põe o site no modo SW5e',E("modoSis()")=='sw5e' and vis('#v-ficha'))
    ok('a ficha de SW5e usa o motor do D&D (regras de 2014)',E("calc(fichas.swteste).pb")>=2 and E("fichas.swteste.sis")=='2014')
    E("location.hash='#inicio'"); W(300)

    # mesas: o sistema fica no tema da mesa
    ok('mesa de SW5e e de D&D',E("[sesMundo({tema:{sis:'sw5e'}}),sesMundo({tema:{}}),sesMundo(null),sesMundo({tema:{sis:'cpr'}})].join()")=='sw5e,dnd,dnd,cpr')

    # botão do cabeçalho: D&D → SW5e → Cyberpunk → D&D
    E("poeModo('dnd')"); W(200); seq=[]
    for _ in range(3): g.click('#sisBt'); W(250); seq.append(E("modoSis()"))
    ok('botão do cabeçalho passa pelos três sistemas',seq==['sw5e','cpr','dnd'],seq)

    # a escolha fica guardada
    g.click('.sisSel [data-v=sw5e]'); W(200); g.reload(); W(600)
    ok('o modo SW5e continua depois de recarregar',E("modoSis()")=='sw5e' and vis('#swholo'))

    # celular
    g.set_viewport_size({'width':390,'height':844}); W(400)
    ok('celular: cabe na tela',E("document.documentElement.scrollWidth<=innerWidth"))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_celular.png'),full_page=True)

    # menos movimento: sem céu animado e o dado rola sem girar
    E("document.documentElement.classList.add('calmo');PF.ef={...(PF.ef||{}),calmo:true};PFsalva()"); W(300)
    ok('menos movimento: sem céu animado',not E("$('#swfundo').classList.contains('on')"))

    ok('nenhum erro na página',not erros,erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
