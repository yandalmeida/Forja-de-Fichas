"""Magias sempre preparadas (40-ficha/161 e mod/ficha/229): entram sozinhas, não contam no limite e saem quando o poder deixa de valer.
Uso: python testes/magias_sempre_preparadas.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':1000},reduced_motion='reduce')
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    errs=[]; g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(str(e)),print('ERRO',e,str(e.stack)[:300])))
    g.goto('http://forja.test/'); g.wait_for_timeout(1200)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s)
    E("(()=>{exemplo();const f=Object.values(fichas)[0];abreFicha(f.id);abaDaFicha='magias';desenhaFicha()})()"); g.wait_for_timeout(1500)
    # troca a classe da ficha de teste; magias = lista que o jogador já tinha
    def ficha(classe,nivel,sub='',sis='2024',magias=[],tl=[],limpa=True):
        E("(()=>{const f=fichaAberta(),d=%s;Object.assign(f,{classes:[{c:d.c,n:d.n,sk:d.sk}],sis:d.sis,tl:d.tl,especie:'humano',terr:'',itens:[],usos:{}});if(d.limpa){f.magias=[];delete f.semSempre}f.magias.push(...d.m.map(n=>{const s=MAGIAS_DND.porNome[n.toLowerCase()];return{nome:s.n,nv:s.nv,dano:'',prep:true,cls:d.c,ab:'',tag:''}}));abaDaFicha='magias';desenhaFicha()})()"%json.dumps(dict(c=classe,n=nivel,sk=sub,sis=sis,m=magias,tl=tl,limpa=limpa)))
    sempre=lambda:sorted(E("fichaAberta().magias.filter(m=>m.tag==='sempre').map(m=>m.nome)"))
    nomes=lambda:sorted(E("fichaAberta().magias.map(m=>m.nome)"))
    preparadas=lambda:E("(()=>{const t=$('.cols.magias').innerText.match(/(\\d+)\\/(\\d+)/);return t?+t[1]:null})()")
    acao=lambda a,**d:(E("act[%s]({dataset:%s,classList:{toggle(){}},setAttribute(){},style:{}})"%(json.dumps(a),json.dumps({k:str(v) for k,v in d.items()}))),g.wait_for_timeout(250))
    onde=lambda n:E("fichaAberta().magias.findIndex(m=>m.nome===%s)"%json.dumps(n))

    ficha('mago',10,'abjurador',magias=['Contramágica','Bola de Fogo'])
    ok('abjurador 10: Contramágica e Dissipar Magia sempre preparadas',sempre()==['Contramágica','Dissipar Magia'],nomes())
    ok('a que o jogador já tinha não repete e deixa de contar',nomes().count('Contramágica')==1 and preparadas()==1,(nomes(),preparadas()))
    ficha('mago',9,'abjurador',limpa=False)
    ok('no nível 9 a que o site pôs sai e a do jogador volta a contar',nomes()==['Bola de Fogo','Contramágica'] and sempre()==[] and preparadas()==2,(nomes(),sempre(),preparadas()))
    ficha('mago',6,'ilusionista'); ok('ilusionista 6 recebe as invocações',{'Invocar Fera','Invocar Fada'}<=set(sempre()),sempre())
    for c,n,quais in [('paladino',5,['Destruição Divina','Encontrar Montaria']),('patrulheiro',1,['Marca do Caçador']),('druida',1,['Falar com Animais']),('bruxo',9,['Contatar Outro Plano']),('bardo',20,['Palavra de Poder: Curar','Palavra de Poder: Matar'])]:
        ficha(c,n); ok(f'{c} {n}: {", ".join(quais)}',sempre()==quais,sempre())
    ficha('paladino',5,sis='2014'); ok('paladino de 2014 não recebe as de 2024',sempre()==[],sempre())
    ficha('druida',4,'ar14_aranha',sis='2014'); ok('Círculo da Aranha: Teia','Teia' in sempre(),sempre())

    # tirar no × e pôr de volta
    ficha('mago',10,'abjurador'); acao('rmmag',v=onde('Contramágica')); ok('tirada no × não volta sozinha',nomes()==['Dissipar Magia'],nomes())
    acao('artmag',k='mago',v='Contramágica'); ok('pelo botão ela volta',sempre()==['Contramágica','Dissipar Magia'] and not E("fichaAberta().semSempre"),nomes())
    acao('prep',v=onde('Contramágica')); ok('não dá para despreparar',E("fichaAberta().magias.every(m=>m.prep)"))
    E("salvaFicha(fichaAberta());salvaFicha(fichaAberta());desenhaFicha()"); ok('salvar e redesenhar não duplica',len(nomes())==2,nomes())

    # o que o site põe sozinho não é uma mudança do jogador
    ficha('mago',10,'evocador',magias=['Voo']); E("HISTORICO_DA_FICHA.L.length=0;salvaFicha(fichaAberta());fichaAberta().classes[0].sk='abjurador';desenhaFicha();salvaFicha(fichaAberta());desenhaFicha()")
    ok('não aparece um Desfazer à toa',len(sempre())==2 and E("HISTORICO_DA_FICHA.L.length")==0,E("HISTORICO_DA_FICHA.L.length"))

    # Maestria em Magia e Magias Assinatura
    livro=['Escudo Arcano','Mísseis Mágicos','Detectar Magia','Passo Nebuloso','Raio Ardente','Bola de Fogo','Voo','Velocidade']
    ficha('mago',20,magias=livro); g.wait_for_timeout(300)
    ok('os dois cartões aparecem',g.locator('[data-a=magescolhe]').count()>=6 and 'Maestria em Magia' in g.locator('.cols.magias').evaluate('e=>e.parentElement.innerText'))
    ok('Maestria de 2024 só oferece magia de uma ação',E("[...document.querySelectorAll('[data-a=magescolhe][data-k=maestria]')].map(x=>x.innerText)").count('Escudo Arcano')==0)
    for n in ('Mísseis Mágicos','Raio Ardente'): g.click(f'[data-k=maestria]:has-text("{n}")'); g.wait_for_timeout(200)
    for n in ('Bola de Fogo','Voo'): g.click(f'[data-k=assinatura]:has-text("{n}")'); g.wait_for_timeout(200)
    ok('as quatro escolhidas saem do limite',sempre()==sorted(['Mísseis Mágicos','Raio Ardente','Bola de Fogo','Voo']) and preparadas()==4,(sempre(),preparadas()))
    g.screenshot(path=os.path.join(SAIDA,'magias-sempre-mago.png'))
    acao('magescolhe',k='assinatura',v=onde('Velocidade')); ok('a terceira troca com a mais antiga',{'Voo','Velocidade'}<=set(sempre()) and 'Bola de Fogo' not in sempre() and len(sempre())==4,sempre())
    ok('Assinatura tem um uso por descanso curto',E("(()=>{const m=fichaAberta().magias.find(m=>m.nome==='Voo').usos;return m.max+m.r})()")=='1curto' and not E("fichaAberta().magias.find(m=>m.nome==='Bola de Fogo').usos||0"))
    ok('o contador antigo da Assinatura dá lugar aos usos de cada magia',not E("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).some(r=>r.id==='assin')"))
    E("menuDeConjurar(%d,true)"%onde('Mísseis Mágicos')); g.wait_for_timeout(300); ok('Maestria: botão À vontade',g.locator('#modalroot [data-k=free]:has-text("À vontade")').count()==1)
    E("fechaJanela()"); ok('na mesa ela também sai de graça',E("magiaMaisBarata(fichaAberta(),calcula(fichaAberta()),'mísseis mágicos').modo")=='free')
    ficha('mago',17,limpa=False); ok('no nível 17 tudo volta ao normal',sempre()==[] and len(nomes())==8 and preparadas()==8 and not E("fichaAberta().magias.some(m=>m.escolha||m.usos)"),(sempre(),preparadas()))
    ficha('mago',18,sis='2014',magias=livro); acao('magescolhe',k='maestria',v=onde('Escudo Arcano'))
    ok('2014: aceita reação, sai de graça e continua contando',sempre()==[] and preparadas()==8 and E("magiaMaisBarata(fichaAberta(),calcula(fichaAberta()),'escudo arcano').modo")=='free',(sempre(),preparadas()))

    # escolhas pelo catálogo, listas à escolha e talentos
    ficha('bardo',6,'conhecimento'); g.click('[data-a=catmag][data-esc=descobertas]'); g.wait_for_timeout(300)
    for n in ('Bola de Fogo','Curar Ferimentos','Voo'): acao('cmadd',v=n)
    ok('Descobertas Mágicas: duas pelo catálogo, a terceira é recusada',sempre()==['Bola de Fogo','Curar Ferimentos'],nomes()); E("fechaJanela()")
    ficha('bruxo',5,'au24_vestigio'); a=sempre(); acao('setterr',v='Luz'); ok('Vestígio: trocar o domínio troca as magias','Revivificar' in a and 'Bola de Fogo' in sempre() and 'Revivificar' not in sempre(),(a,sempre()))
    ficha('druida',5,'terra'); a=sempre(); acao('setterr',v='Polar'); ok('druida da Terra: trocar o terreno troca as magias',a!=sempre() and len(a)==len(sempre()),(a,sempre()))
    ficha('mago',5,tl=[{'k':'ae_evocacao','a':'int'}],magias=['Bola de Fogo']); ok('talento com magias por círculo: até o 3º',sempre()==['Bola de Fogo','Despedaçar','Orbe Cromático'],sempre())
    # talentos com magia à escolha
    escolhas=lambda:E("escolhasDeMagia(fichaAberta()).map(r=>r.id)")
    def pega(regra,circulo,*lista):
        g.locator(f'[data-a=catmag][data-esc="{regra}"][data-nv="{circulo}"]').first.click(); g.wait_for_timeout(250)
        for n in lista: acao('cmadd',v=n)
        E("fechaJanela()")
    uso=lambda n:E("(()=>{const m=fichaAberta().magias.find(m=>m.nome===%s);return m&&m.usos?m.usos.max+m.usos.r:''})()"%json.dumps(n))
    ficha('mago',5,tl=[{'k':'fadas','a':'int'}]); g.locator('[data-a=catmag][data-esc="tl.fadas"]').first.click(); g.wait_for_timeout(300)
    vistas=E("[...document.querySelectorAll('#cmres [data-a=cmadd]')].map(b=>MAGIAS_DND.porNome[b.dataset.v.toLowerCase()]).map(m=>m.nv+m.esc)")
    ok('Tocado pelas Fadas: o catálogo só mostra as que servem',set(vistas)=={'1Adivinhação','1Encantamento'},set(vistas)); E("fechaJanela()")
    pega('tl.fadas',1,'Escudo Arcano','Bênção','Comando')
    ok('uma só, da escola certa, com uso grátis',sempre()==['Bênção','Passo Nebuloso'] and uso('Bênção')=='1longo',(sempre(),uso('Bênção')))
    ok('Passo Nebuloso do talento também sai de graça',E("magiaMaisBarata(fichaAberta(),calcula(fichaAberta()),'passo nebuloso').modo")=='res')
    E("fichaAberta().tl=[];desenhaFicha()"); ok('sem o talento, as duas saem',nomes()==[],nomes())
    ficha('guerreiro',4,tl=[{'k':'iniciado_m','ab':'int'}]); antes=E("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).filter(r=>/Iniciado/.test(r.n)).length")
    pega('tl.iniciado_m',0,'Raio de Fogo','Luz','Mão Mágica'); pega('tl.iniciado_m',1,'Escudo Arcano')
    ok('Iniciado em Magia: dois truques e uma de 1º',nomes()==['Escudo Arcano','Luz','Raio de Fogo'] and uso('Luz')=='' and uso('Escudo Arcano')=='1longo',nomes())
    ok('o contador do talento vira o uso da magia',antes==1 and E("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).filter(r=>/Iniciado/.test(r.n)).length")==0)
    ok('com o atributo do talento',E("fichaAberta().magias.every(m=>m.ab==='int')"))
    ficha('mago',5,magias=['Compreender Idiomas','Detectar Magia'],tl=[{'k':'ritualista','a':'int'}]); pega('tl.ritualista','','Compreender Idiomas','Encontrar Familiar','Alarme','Identificação')
    ok('Conjurador Ritualista: tantas quanto a proficiência, só rituais, e a que já tinha não repete',sempre()==['Alarme','Compreender Idiomas','Encontrar Familiar'] and len(nomes())==4 and preparadas()==1,(nomes(),sempre(),preparadas()))
    ficha('bruxo',19,tl=[{'k':'de_escola','a':'car'}]); pega('tl.de_escola',1,'Bruxaria'); pega('tl.de_escola.1','','Dedo da Morte')
    ok('Maestria em Escola: a de 1º à vontade e a outra 1× por dia',E("magiaMaisBarata(fichaAberta(),calcula(fichaAberta()),'bruxaria').modo")=='free' and uso('Dedo da Morte')=='1longo',nomes())
    ficha('mago',5,tl=[{'k':'sombras','a':'int'}]); E("fichaAberta().magias.push({nome:'Infligir Ferimentos',nv:1,dano:'',prep:true,cls:'mago',ab:'int',tag:'Tocado pelas Sombras'});desenhaFicha()")
    ok('ficha antiga: a magia que já estava lá é reconhecida',E("fichaAberta().magias.find(m=>m.nome==='Infligir Ferimentos').escolha")=='tl.sombras' and nomes()==['Infligir Ferimentos','Invisibilidade'],nomes())
    ficha('clerigo',3,'phb14_natureza',sis='2014'); ok('subclasse que dá truque à escolha','truquenatureza' in escolhas(),escolhas())
    ficha('paladino',2,sis='2014'); semEstilo=escolhas(); E("fichaAberta().esc={estP:['abencoado']};desenhaFicha()"); pega('abencoado',0,'Chama Sagrada','Luz')
    ok('Guerreiro Abençoado: dois truques com CAR',semEstilo==[] and nomes()==['Chama Sagrada','Luz'] and E("fichaAberta().magias.every(m=>m.ab==='car')"),(semEstilo,nomes())); E("fichaAberta().esc={}")
    # as mesmas escolhas em 2024 e noutras classes
    estilos=lambda c:E("(()=>{fichaAberta().classes=[{c:'%s',n:5,sk:''}];abreEscolhaDeTalento({src:'Estilo de Luta',cats:['estilo']});const r=[...document.querySelectorAll('#ftlist [data-a=ftsel]')].map(b=>b.dataset.v).filter(k=>/abencoado|druidico/.test(k));fechaJanela();return r})()"%c)
    ficha('paladino',5); ok('2024: cada estilo de truques só aparece para a classe dele',[estilos(c) for c in ('paladino','patrulheiro','guerreiro')]==[['es_abencoado'],['es_druidico'],[]],[estilos(c) for c in ('paladino','patrulheiro','guerreiro')])
    E("fichaAberta().classes=[{c:'patrulheiro',n:5,sk:''}];fichaAberta().tl=[{k:'es_druidico'}];fichaAberta().magias=[];desenhaFicha()"); pega('tl.es_druidico',0,'Druidismo','Orientação')
    ok('Guerreiro Druídico de 2024: dois truques com SAB',{'Druidismo','Orientação'}<=set(nomes()) and E("fichaAberta().magias.filter(m=>m.escolha).every(m=>m.ab==='sab'&&m.cls==='patrulheiro')"),nomes())
    for c,grupo,op,regra,truque in (('clerigo','ordemD','taumaturgo','taumaturgo','Luz'),('druida','ordemP','mago','ordemago','Druidismo')):
        ficha(c,1); sem=regra in escolhas(); E("fichaAberta().esc={%s:['%s']};desenhaFicha()"%(grupo,op)); pega(regra,0,truque)
        ok(f'{op}: o truque a mais fica fora do limite',not sem and truque in sempre() and '0/' in g.locator('.cols.magias').inner_text().split('Truques')[1][:8],(sem,sempre()))
    E("fichaAberta().esc={}"); ficha('bruxo',2); E("fichaAberta().inv=['pactotomo24'];desenhaFicha()"); a=escolhas(); E("fichaAberta().inv=[];desenhaFicha()"); ok('Pacto do Tomo: três truques e dois rituais',a==['tomo','tomoritual'] and escolhas()==[],a)
    ficha('patrulheiro',9,sis='2014'); E("fichaAberta().packs=['tce14'];fichaAberta().esc={opc_patrulheiro:['consprimal']};desenhaFicha()"); ok('Consciência Primal: três magias até o 9º',sempre()==['Falar com Animais','Falar com Plantas','Sentido das Feras'],sempre()); E("fichaAberta().esc={}")
    erradas=E("""(()=>{const f=fichaAberta(),falta=[],T=TALENTOS_E_ITENS.T;for(const k in T){if(!regrasDoTalento(k).length)continue;f.tl=[{k,a:'int'}];for(const r of escolhasDeMagia(f).filter(r=>r.id.startsWith('tl')))for(const c of r.circulos?Object.keys(r.circulos):[r.minimo])if(!MAGIAS_DND.lista.some(s=>s.nv===+c&&regraAceita(f,r,s)&&(r.lista==='todas'||s.cl.includes(r.lista))))falta.push(k+' '+c)}for(const k in MAGIAS_DO_TALENTO)if(!T[k])falta.push('sem talento '+k);f.tl=[];return falta})()""")
    ok('toda escolha de talento tem opção no catálogo',erradas==[],erradas)

    # runas da Lâmina de Ébano
    ficha('paladino',17,'ww24_ebano'); acao('setterr',v='Gelo'); gelo=sempre(); acao('setterr',v='Profana')
    ok('runa do Gelo e runa Profana trocam as magias',{'Golpe da Runa','Garra da Morte','Círculo de Poder','Foice Gélida','Cone de Frio'}<=set(gelo) and 'Contágio' in sempre() and 'Golpe da Runa' in sempre() and 'Cone de Frio' not in sempre(),(gelo,sempre()))
    ok('toda magia prometida existe no catálogo',E(r"""(()=>{const falta=[],ve=t=>Object.values(t||{}).flat().forEach(n=>MAGIAS_DND.porNome[n.toLowerCase()]||falta.push(n));Object.values(SEMPRE_DA_CLASSE).forEach(ve);ve(CONSCIENCIA_PRIMAL);Object.values(REGRAS_DND.SUB).forEach(c=>Object.values(c).forEach(s=>{ve(s.mag);Object.values(s.terr||{}).forEach(ve)}));Object.values(TALENTOS_E_ITENS.T).forEach(t=>ve(t.mag));return falta})()""")==[])
    ok('sem erros de página',not errs,errs); b.close()
print(f'{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
