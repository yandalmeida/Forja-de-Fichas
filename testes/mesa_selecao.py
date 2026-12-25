"""Seleção múltipla no mapa: submenu, formas (retângulo, círculo, laço, toque a toque), somar e tirar, escolhas prontas. Uso: python testes/mesa_selecao.py"""
import os,sys,math
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    FOTOS=os.environ.get('FOTOS')
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    sel=lambda g:E(g,"[...MAPA.msel].sort().join()")
    tela=lambda g,x,y:g.evaluate("([x,y])=>{const r=document.querySelector('#mapa').getBoundingClientRect(),v=window.__ev('MAPA.vw');return[r.left+v.x+x*v.z,r.top+v.y+y*v.z]}",[x,y])
    def traca(g,pts):
        P0=[tela(g,*p) for p in pts];g.mouse.move(*P0[0]);g.mouse.down()
        for q in P0[1:]:g.mouse.move(*q,steps=4)
        g.mouse.up();g.wait_for_timeout(200)
    bt=lambda g,a,v:(g.click(f'[data-a={a}][data-v={v}]'),g.wait_for_timeout(200))
    menu=lambda g:g.locator('.selmenu').count()==1
    abre=lambda g:(None if menu(g) else g.click('[data-a=mpselmenu]'),g.wait_for_timeout(150))
    # Lia 315,315 · Orc 385,315 · Goblin 735,315; mais um Goblin e uma nota
    E(G,"MAPA.iniAb=false;desenhaIniciativa()");E(P,"MAPA.iniAb=false;desenhaIniciativa()")
    E(G,"novoToken({nome:'Goblin 2',x:735,y:525})");E(G,"gravaObjeto({id:'no1',tipo:'nota',dono:'gm',dados:{x:525,y:525,t:'Baú'}})");G.wait_for_timeout(900)
    g2=E(G,"[...MAPA.toks.values()].find(t=>t.nome==='Goblin 2').id");E(G,"(()=>{const t=MAPA.toks.get('%s');t.x=735;t.y=525;return gravaMovimento(t)})()"%g2);G.wait_for_timeout(400)
    # ---- submenu
    ok('barra: botão Seleção',G.locator('.mprail [data-a=mpseltool]').inner_text().strip().endswith('Seleção'));G.click('.mprail [data-a=mpseltool]');G.wait_for_timeout(300);foto(G,'sel_menu')
    ok('abre o submenu, com o retângulo já ligado',menu(G) and G.locator('.selgrade [data-a=mpselforma].on').inner_text().strip()=='Retângulo');ok('quatro formas e oito escolhas prontas',G.locator('[data-a=mpselforma]').count()==4 and G.locator('[data-a=mpselpronta]').count()==8)
    # ---- retângulo
    bt(G,'mpselforma','ret');ok('escolher a forma recolhe o submenu e libera o mapa',not menu(G))
    E(G,"act.mpselmenu();MAPA.vw={x:330,y:20,z:.55,ok:true};aplicaVista()");G.wait_for_timeout(200)
    traca(G,[(250,250),(450,380)]);ok('retângulo pega Lia e Orc',sel(G)=='tk:tA,tk:tO',sel(G));ok('o submenu encolhe para uma linha',not menu(G) and G.locator('.selbar').count()==1);foto(G,'sel_barra')
    bt(G,'mpselmodo','soma');traca(G,[(690,270),(790,370)]);ok('somar junta o Goblin',sel(G)=='tk:tA,tk:tG,tk:tO',sel(G))
    bt(G,'mpselmodo','tira');traca(G,[(250,250),(345,380)]);ok('tirar tira a Lia',sel(G)=='tk:tG,tk:tO',sel(G));bt(G,'mpselmodo','nova')
    # ---- círculo
    abre(G);G.wait_for_timeout(200);ok('volta ao submenu sem perder a seleção',menu(G) and sel(G)=='tk:tG,tk:tO');bt(G,'mpselforma','circ');traca(G,[(735,420),(735,560)]);ok('círculo pega os dois goblins',sel(G)==','.join(sorted(['tk:tG','tk:'+g2])),sel(G))
    # ---- laço em volta da Lia e do Goblin 2, desviando do Orc
    abre(G);bt(G,'mpselforma','laco');traca(G,[(250,250),(345,250),(350,480),(800,480),(800,600),(250,600),(250,250)]);ok('laço contorna: Lia, Goblin 2 e a nota, sem o Orc',sel(G)==','.join(sorted(['tk:tA','tk:'+g2,'ob:no1'])),sel(G))
    # ---- o que a forma pega
    abre(G);bt(G,'mpselpega','tokens');traca(G,[(250,250),(345,250),(350,480),(800,480),(800,600),(250,600),(250,250)]);ok('só tokens',sel(G)==','.join(sorted(['tk:tA','tk:'+g2])),sel(G))
    abre(G);bt(G,'mpselpega','desenhos');traca(G,[(200,200),(800,200),(800,620),(200,620),(200,200)]);ok('só desenhos',sel(G)=='ob:no1',sel(G));abre(G);bt(G,'mpselpega','tudo')
    # ---- toque a toque
    bt(G,'mpselforma','toque');E(G,"MAPA.msel=new Set();mudouSelecao()");tk=lambda g,i:g.locator('#mapaToks [data-tok="%s"]'%i)
    tk(G,'tO').click();G.wait_for_timeout(150);tk(G,'tG').click();G.wait_for_timeout(150);ok('cada toque soma',sel(G)=='tk:tG,tk:tO',sel(G));tk(G,'tO').click();G.wait_for_timeout(150);ok('tocar de novo tira',sel(G)=='tk:tG',sel(G))
    v0=E(G,"[MAPA.vw.x,MAPA.vw.y].join()");traca(G,[(1000,700),(1050,760)]);ok('arrastar o vazio move o mapa e mantém a seleção',E(G,"[MAPA.vw.x,MAPA.vw.y].join()")!=v0 and sel(G)=='tk:tG',sel(G))
    tk(G,'tO').click();G.wait_for_timeout(150);p0=E(G,"['tO','tG'].map(i=>MAPA.toks.get(i).y).join()");traca(G,[(735,315),(735,455)]);G.wait_for_timeout(500);ok('arrastar um escolhido leva todos',E(G,"['tO','tG'].map(i=>MAPA.toks.get(i).y-%s[i==='tO'?0:1]).join()"%str([int(float(x)) for x in p0.split(',')]))=='140,140',E(G,"['tO','tG'].map(i=>MAPA.toks.get(i).y).join()"))
    # ---- escolhas prontas
    def pronta(g,k):
        if not menu(g):g.click('[data-a=mpselmenu]');g.wait_for_timeout(150)
        bt(g,'mpselpronta',k);return sel(g)
    ini=','.join(sorted(['tk:tG','tk:tO','tk:'+g2]))
    r=pronta(G,'personagens');ok('personagens',r=='tk:tA',r);r=pronta(G,'inimigos');ok('inimigos',r==ini,r);r=pronta(G,'todos');ok('todos os tokens',r==','.join(sorted(['tk:tA','tk:tG','tk:tO','tk:'+g2])),r);r=pronta(G,'inverter');ok('inverter: sobra a nota',r=='ob:no1',r)
    ok('iguais a este: desligado sem token escolhido',G.locator('[data-a=mpselpronta][data-v=iguais]').is_disabled());E(G,"MAPA.msel=new Set(['tk:tG']);mudouSelecao()");r=pronta(G,'iguais');ok('iguais: os dois goblins',r==','.join(sorted(['tk:tG','tk:'+g2])),r)
    r=pronta(G,'feridos');ok('ninguém ferido: avisa e não mexe na seleção',r==','.join(sorted(['tk:tG','tk:'+g2])),r);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:10})");G.wait_for_timeout(500);r=pronta(G,'feridos');ok('muito feridos',r=='tk:tO',r)
    bt(G,'mpselmodo','soma');r=pronta(G,'personagens');ok('as prontas também somam',r=='tk:tA,tk:tO',r);r=pronta(G,'nada');ok('limpar',r=='',r)
    # ---- o que se faz com a seleção
    bt(G,'mpselmodo','nova');pronta(G,'inimigos');G.click('[data-a=mselalvo]');G.wait_for_timeout(500);ok('marcar como alvos chega aos outros',E(G,"MAPA.alvos.size")==3 and E(P,"Object.values(MAPA.alvosOut).some(x=>x&&x.ids&&x.ids.length===3)"))
    # ---- sair
    G.keyboard.press('Escape');G.wait_for_timeout(200);ok('Esc limpa a seleção e mantém a ferramenta',sel(G)=='' and E(G,'!!MAPA.selTool'));G.keyboard.press('Escape');G.wait_for_timeout(200);ok('Esc de novo larga a ferramenta',not E(G,'!!MAPA.selTool') and G.locator('.selmenu,.selbar').count()==0)
    G.click('.mprail [data-a=mpseltool]');G.wait_for_timeout(200);ok('reabre na última forma usada',G.locator('[data-a=mpselforma].on').get_attribute('data-v')=='toque');bt(G,'mpselforma','ret');pronta(G,'personagens')
    G.click('.mprail [data-a=mpgrp][data-v=cmb]');G.wait_for_timeout(300);ok('trocar de ferramenta larga a seleção ligada, mas guarda os escolhidos',not E(G,'!!MAPA.selTool') and sel(G)=='tk:tA' and G.locator('#mpFly').inner_text().startswith('Combate'));E(G,"act.mselimpa();MAPA.grp=null;desenhaBarraDaMesa()")
    # ---- jogadora e celular
    P.set_viewport_size({'width':390,'height':800});P.wait_for_timeout(300);E(P,"desenhaMesa()");W(300);P.click('.mpferr');W(200);P.click('.mprail [data-a=mpseltool]');W(400);foto(P,'sel_cel');b_=P.locator('.selmenu').bounding_box();m_=P.locator('.mpstage').bounding_box();ok('celular: o submenu cabe no mapa',b_['y']+b_['height']<=m_['y']+m_['height'] and b_['x']+b_['width']<=390,(b_,m_))
    P.wait_for_timeout(100);r=pronta(P,'inimigos');ok('jogadora: inimigos dela',r==ini,r);ok('celular: escolher recolhe o submenu',not menu(P));foto(P,'sel_cel2');ok('jogadora não ganha botões de mestre',P.locator('[data-a=mselocul]').count()==0 and P.locator('[data-a=mselalvo]').count()==1)
    P.set_viewport_size({'width':360,'height':640});W(300);E(P,"MAPA.selMenu=true;desenhaMesa()");W(300);b_=P.locator('.selmenu').bounding_box();m_=P.locator('.mpstage').bounding_box();ok('celular pequeno: o submenu cabe',b_['y']+b_['height']<=m_['y']+m_['height'],(b_,m_));foto(P,'sel_360')
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
