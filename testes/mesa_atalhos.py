"""Atalhos das ferramentas da mesa: teclas, troca, conflito, botões fixados na barra, conta e celular (mod/mesa/119). Uso: python testes/mesa_atalhos.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    FOTOS=os.environ.get('FOTOS')
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    def tecla(g,t,n=350):g.keyboard.press(t);g.wait_for_timeout(n)
    solta=lambda g:(E(g,"fechaJanela();document.activeElement&&document.activeElement.blur();MAPA.sel=null;1"),g.wait_for_timeout(200))
    abre=lambda g:(solta(g),tecla(g,'?'))
    botao=lambda g,a,v:g.locator(f'#atalhosJan [data-a={a}][data-v="{v}"]')
    recado=lambda g:g.locator('.atrec').inner_text()
    def escolhe(g,ferramenta,t):botao(g,'atalhotecla',ferramenta).click();g.wait_for_timeout(200);tecla(g,t)
    solta(P);solta(G)

    # ---- usar as teclas do padrão
    tecla(P,'r');ok('R liga a régua',E(P,'!!MAPA.regua'));tecla(P,'r');ok('e desliga',not E(P,'!!MAPA.regua'))
    tecla(P,'a');ok('A abre a área de efeito, com o caminho de volta',E(P,'!!MAPA.areaAb') and P.locator('#mpFly [data-a=mpsubvolta]').count()==1 and P.locator('#mpAreaBox .card').count()==1)
    tecla(P,'d');ok('D troca para o desenho, sem empilhar',E(P,'!!MAPA.desAb&&!MAPA.areaAb'),E(P,'[!!MAPA.desAb,!!MAPA.areaAb].join()'))
    tecla(P,'d');ok('de novo fecha tudo',not E(P,'!!MAPA.desAb') and P.locator('#mpFly > *').count()==0)
    tecla(P,'s');ok('S liga a seleção',E(P,'!!MAPA.selTool'));tecla(P,'n');ok('nota desliga a seleção',E(P,'!!MAPA.notaAb&&!MAPA.selTool'));tecla(P,'n')
    a=E(P,'!!MAPA.iniAb');tecla(P,'i');ok('I abre e fecha a iniciativa',E(P,'!!MAPA.iniAb')!=a);tecla(P,'i')
    z=E(P,'MAPA.vw.z');tecla(P,'+');ok('+ aproxima',E(P,'MAPA.vw.z')>z);tecla(P,'-')
    tecla(P,'f',900);ok('F abre a ficha',E(P,'!!FICHA_RAPIDA.ab'));solta(P);tecla(P,'f',700);ok('e fecha',not E(P,'!!FICHA_RAPIDA.ab'))
    solta(G);tecla(G,'v');ok('mestre: V abre a névoa',E(G,'!!MAPA.fogAb'));tecla(G,'v');ok('e fecha',not E(G,'!!MAPA.fogAb'))
    tecla(G,'g');ok('mestre: G abre a grade',E(G,'!!MAPA.gradeAb'));tecla(G,'g')
    solta(P);tecla(P,'v');ok('jogador não usa ferramenta do mestre',not E(P,'!!MAPA.fogAb'))

    # ---- onde a tecla não vale
    E(P,"document.body.insertAdjacentHTML('beforeend','<input id=cxt>');document.getElementById('cxt').focus();1");tecla(P,'r')
    ok('digitando num campo, a letra é só letra',not E(P,'!!MAPA.regua') and P.input_value('#cxt')=='r');E(P,"document.getElementById('cxt').remove();1")
    ok('com Ctrl não é atalho',E(P,"combinacaoDe({ctrlKey:true,key:'r'})")=='' and E(P,"combinacaoDe({key:'F5'})")=='' and E(P,"combinacaoDe({key:' '})")=='')
    E(P,"abreJanela('<p>oi</p>');1");tecla(P,'r');ok('com janela aberta também não',not E(P,'!!MAPA.regua'));solta(P)
    E(P,"abaDaSessao='chat';1");tecla(P,'r');ok('fora do mapa também não',not E(P,'!!MAPA.regua'));E(P,"abaDaSessao='mapa';1")

    # ---- a janela
    abre(P);ok('? abre a janela dos atalhos',P.locator('#atalhosJan').count()==1);foto(P,'atalhos-jogadora')
    ok('jogador não vê as do mestre',botao(P,'atalhotecla','mpfog').count()==0 and botao(P,'atalhotecla','mpregua').count()==1)
    abre(G);ok('o mestre vê',botao(G,'atalhotecla','mpfog').count()==1 and botao(G,'atalhotecla','inipasso:1').count()==1);foto(G,'atalhos-mestre');solta(G)
    escolhe(P,'mpregua','q');ok('troca a tecla da régua',botao(P,'atalhotecla','mpregua').inner_text()=='Q' and 'Q agora é Régua' in recado(P),recado(P))
    ok('o foco fica no botão',E(P,"document.activeElement.dataset.v")=='mpregua')
    escolhe(P,'mparea','q');ok('conflito: a tecla muda de dona e avisa',botao(P,'atalhotecla','mparea').inner_text()=='Q' and 'tecla' in botao(P,'atalhotecla','mpregua').inner_text() and 'Régua ficou sem tecla' in recado(P),recado(P));foto(P,'atalhos-conflito')
    botao(P,'atalhotecla','mpdes').click();W(200);tecla(P,'Escape');ok('Esc cancela a escolha sem fechar a janela',P.locator('#atalhosJan').count()==1 and botao(P,'atalhotecla','mpdes').inner_text()=='D' and not E(P,'escolhendoTecla'))
    botao(P,'atalhotecla','mpdes').click();W(200);tecla(P,'Enter');ok('tecla que não serve: explica e continua esperando','não dá' in recado(P) and E(P,'escolhendoTecla')=='mpdes',recado(P))
    botao(P,'atalhosem','mpdes').click();W(200);ok('Sem tecla tira',E(P,"teclaDe('mpdes')")=='')
    escolhe(P,'mpnota','Shift+N');ok('Shift+letra é outra tecla',E(P,"teclaDe('mpnota')")=='Shift+N',E(P,"teclaDe('mpnota')"))
    solta(P);tecla(P,'q');ok('a tecla nova funciona',E(P,'!!MAPA.areaAb'));tecla(P,'q');tecla(P,'r');ok('a antiga não',not E(P,'!!MAPA.regua'));tecla(P,'n');ok('N sozinho não abre a nota',not E(P,'!!MAPA.notaAb'));tecla(P,'Shift+N');ok('Shift+N abre',E(P,'!!MAPA.notaAb'));tecla(P,'Shift+N')

    # ---- botões fixados
    abre(P);botao(P,'atalhofixa','mpregua').click();W(200);botao(P,'atalhofixa','mpfit').click();W(200)
    ok('fixa na barra',P.locator('.mprail .fixo').count()==2 and 'Fixada' in recado(P),P.locator('.mprail .fixo').count())
    for x in ('mparea','mpdes','mpnota','mpini'):botao(P,'atalhofixa',x).click();W(150)
    ok('no máximo 5, e avisa',P.locator('.mprail .fixo').count()==5 and 'tire uma' in recado(P),recado(P))
    solta(P);foto(P,'barra-jogadora');P.locator('.mprail .fixo[data-v=mpregua]').click();W(300);ok('o botão fixado usa a ferramenta e acende',E(P,'!!MAPA.regua') and 'on' in P.locator('.mprail .fixo[data-v=mpregua]').get_attribute('class'))
    P.locator('.mprail .fixo[data-v=mpregua]').click();W(300);ok('e apaga ao desligar',not E(P,'!!MAPA.regua') and ' on' not in P.locator('.mprail .fixo[data-v=mpregua]').get_attribute('class'))
    P.locator('.mprail .fixo[data-v=mparea]').click();W(300);ok('fixado abre o painel, com a tecla na dica',E(P,'!!MAPA.areaAb') and '(Q)' in P.locator('.mprail .fixo[data-v=mparea]').get_attribute('data-tip'));P.locator('.mprail .fixo[data-v=mparea]').click();W(300)
    P.click('.mprail [data-a=mpgrp][data-v=med]');W(300);ok('o menu mostra a tecla de cada uma','Q' in P.locator('#mpFly [data-a=mparea] kbd').inner_text() and P.locator('#mpFly [data-a=mpregua] kbd').count()==0);foto(P,'menu');P.click('.mprail [data-a=mpgrp][data-v=med]');W(200)

    # ---- vai com a conta
    W(1200);ok('vai para o banco, junto com o perfil',any(r['kind']=='perfil' and r['user_id']=='ana' and r['data'].get('atalhos',{}).get('teclas',{}).get('mparea')=='Q' for r in P.evaluate('()=>JSON.parse(localStorage.DB).registros')))
    ok('fica no perfil da pessoa',E(P,"JSON.parse(localStorage.getItem('forja.perfil')).atalhos.teclas.mparea")=='Q')
    ok('e o mestre continua com o dele',E(G,"teclaDe('mparea')")=='A')
    P.set_viewport_size({'width':390,'height':844});W(700);solta(P);foto(P,'celular')
    ok('no celular, com a barra recolhida, os fixados aparecem',P.locator('.mprail .fixo:visible').count()==5 and P.locator('.mprail [data-a=mpgrp]:visible').count()==0,P.locator('.mprail .fixo:visible').count())
    E(P,"act.atalhos();1");W(400);foto(P,'celular-janela');r=E(P,"(()=>{const d=document.querySelector('#modalroot [role=dialog]');return [d.scrollWidth-d.clientWidth,Math.round(d.getBoundingClientRect().height)]})()");ok('a janela cabe no celular',r[0]<=1 and r[1]<=844,r)
    P.set_viewport_size({'width':1366,'height':768});W(700)

    # ---- a barra cheia cabe no mapa, em telas de vários tamanhos
    E(G,"PERFIL.atalhos={barra:['mpregua','mparea','mpdes','mpnota','mpfit']};desenhaBarraDaMesa();1")
    for larg,alt in((1920,1080),(1400,900),(1366,768),(1280,680),(1024,560)):
        G.set_viewport_size({'width':larg,'height':alt});G.wait_for_timeout(500)
        r=G.evaluate("()=>{const a=document.querySelector('.mprail').getBoundingClientRect(),m=document.querySelector('#mapa').getBoundingClientRect();return[Math.round(a.bottom),Math.round(m.bottom),document.querySelectorAll('.mprail .mpt').length]}");ok(f'mestre com 5 fixadas em {larg}x{alt}: a barra cabe',r[0]<=r[1],r)
        if larg==1366:foto(G,'barra-mestre')
    E(G,"PERFIL.atalhos=undefined;desenhaBarraDaMesa();1");G.set_viewport_size({'width':1400,'height':900});W(400)

    # ---- desligar e voltar ao padrão
    abre(P);P.click('#atalhosJan [data-a=atalholiga]');W(200);solta(P);tecla(P,'i');ok('desligadas, as teclas param',E(P,'!!MAPA.iniAb')==a);tecla(P,'?');ok('inclusive a ?',P.locator('#atalhosJan').count()==0);ok('mas os fixados ficam',P.locator('.mprail .fixo').count()==5)
    E(P,"act.atalhos();1");W(200);P.click('#atalhosJan [data-a=atalhopadrao]');W(300);ok('voltar ao padrão',E(P,"teclaDe('mpregua')")=='R' and E(P,"teclaDe('mpdes')")=='D' and P.locator('.mprail .fixo').count()==0 and E(P,'teclasLigadas()'));solta(P)
    tecla(P,'r');ok('e a R volta a funcionar',E(P,'!!MAPA.regua'));tecla(P,'r')
    ok('o padrão não repete tecla na mesma mesa',all(E(g,"(()=>{const t=todasComAtalho().map(i=>teclaDe(i.chave)).filter(Boolean);return new Set(t).size===t.length})()") for g in(P,G)))
    ok('toda ferramenta da barra está na lista',E(G,"mapaGrupos().flatMap(g=>g.t).filter(t=>!SEM_ATALHO.includes(t.a)).every(t=>todasComAtalho().some(i=>i.acao===t.a))"))
    ok('jogador pode ter tecla para terminar o turno',E(P,"todasComAtalho().some(i=>i.acao==='inimeufim')") and not E(G,"todasComAtalho().some(i=>i.acao==='inimeufim')"))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
