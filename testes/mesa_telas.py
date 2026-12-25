"""A mesa em vários tamanhos de tela: nada tapa os botões, o topo volta ao sair, a TV abre sempre. Uso: python testes/mesa_telas.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    # botões da barra, do zoom e do topo que não recebem o clique no próprio centro
    TAPADOS="""()=>[...document.querySelectorAll('.mprail .mpt,.mpdock .mpt,.sescomp .btn,.sesabas button')].filter(e=>e.offsetWidth&&!e.closest('details:not([open]) .ddm')).filter(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      if(y>innerHeight)return false;const h=document.elementFromPoint(x,y);return !h||!(e.contains(h)||h.contains(e))}).map(e=>(e.getAttribute('aria-label')||e.innerText).trim())"""
    limpa=lambda g:(E(g,"fechaJanela();fechaPaineis();MAPA.grp=null;MAPA.sel=null;MAPA.selO=null;MAPA.iniAb=false;MAPA.railAb=false;desenhaMesa()"),g.wait_for_timeout(250))
    for w,al in((1366,768),(1100,800),(900,700),(760,900),(390,800)):
        for quem,g in(('mestre',G),('jogadora',P)):
            g.set_viewport_size({'width':w,'height':al});limpa(g);t={}
            for nome,abre in(('nada aberto','1'),('menu de medir',"act.mpgrp({dataset:{v:'med'}})"),('área',"act.mparea({dataset:{}})"),('cartão da Lia',"MAPA.sel='tA';desenhaMapaTokens()"),('cartão do Orc',"MAPA.sel='tO';desenhaMapaTokens()")):
                limpa(g);E(g,abre);g.wait_for_timeout(250);r=g.evaluate(TAPADOS)
                if r:t[nome]=r
            ok(f'{quem} {w}px: nada tapa os botões da mesa',not t,t)
    for w,al in((1280,600),(1180,560),(844,390)):
        G.set_viewport_size({'width':w,'height':al});limpa(G);r=G.evaluate("()=>{const m=document.querySelector('.mpstage').getBoundingClientRect();return[...document.querySelectorAll('.mprail .mpt')].filter(e=>e.offsetWidth&&e.getBoundingClientRect().bottom>m.bottom).map(e=>e.getAttribute('aria-label'))}");ok(f'tela baixa {w}x{al}: todas as ferramentas cabem',not r,r)
    for g in(G,P):g.set_viewport_size({'width':1366,'height':768});limpa(g)
    # Esc na mira só cancela a mira
    E(P,"document.documentElement.requestFullscreen=()=>Promise.reject();MAPA.iniAb=true;desenhaIniciativa();mapaImersivo(true)");W(500);P.locator('#mpIni .atkb').first.click();W(200);P.keyboard.press('Escape');W(200)
    ok('Esc na mira não sai do imersivo',E(P,'!!MAPA.cheio') and not E(P,'!!MAPA.mira'));P.keyboard.press('Escape');W(300);ok('o Esc seguinte sai',not E(P,'!!MAPA.cheio'))
    # a faixa do ponto de chegada volta com a aba do mapa
    E(G,"MAPA.chegada=['tO'];desenhaChegada();act.sesaba({dataset:{v:'mesa'}})");G.wait_for_timeout(300);E(G,"act.sesaba({dataset:{v:'mapa'}})");G.wait_for_timeout(400);ok('faixa de chegada volta com a aba',G.locator('.chegada').count()==1);E(G,"encerraChegada()")
    # TV: abre toda vez (o módulo espera o site carregar) e respeita a opção de esconder o "muito ferido"
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:10})");G.wait_for_timeout(600);ruins=0
    for i in range(6):
        n=len(errs);V=novo('gm');V.goto('http://forja.test/?u=gm&k=%d#tv'%i);V.wait_for_timeout(2200);ruins+=V.locator('#mapa').count()==0 or len(errs)>n
        if i==4:feridos=V.locator('.tok.ferido').count();E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false,fer:false}})");G.wait_for_timeout(500)
        if i==5:V.wait_for_timeout(2500);escondido=V.locator('.tok.ferido').count()
        V.close()
    ok('TV abre nas seis vezes, sem erro',ruins==0,ruins);ok('TV mostra o muito ferido, e esconde se o mestre desligar',feridos>0 and escondido==0,(feridos,escondido))
    # sair da mesa a partir do mapa, no celular: o topo do site volta
    P.set_viewport_size({'width':390,'height':800});limpa(P);P.locator('[data-a=sessair]').first.click();W(1200);P.evaluate("()=>{location.hash='#sessao'}");W(1000)
    ok('celular: ao sair da mesa o topo do site volta',P.evaluate("()=>document.querySelector('claude-header,header').offsetHeight")>40)
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
