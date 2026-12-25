"""Mapa da mesa: dois toques só marcam o alvo, atacar pelo painel de combate e o mapa que abre no personagem. Uso: python testes/mesa_toque.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    FOTOS=os.environ.get('FOTOS')
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    tok=lambda g,t:g.locator(f'#mapaToks [data-tok="{t}"]')
    cartao=lambda g:g.locator('#mapaSel > *').count()>0
    alvos=lambda g:E(g,"[...MAPA.alvos].join()")
    limpa=lambda g:(E(g,"fechaJanela();MAPA.sel=null;MAPA.selO=null;MAPA.lastTap=null;marcaAlvos([]);desenhaMapaTokens()"),g.wait_for_timeout(500))
    # onde o token está na área do mapa que o painel não cobre: [x, y] de 0 a 1
    ONDE="""()=>{const c=e=>document.querySelector(e).getBoundingClientRect(),m=c('#mapa'),t=c('#mapaToks [data-tok="tA"]'),p=document.querySelector('#mpIni:not(.min)');
      const q=p&&p.offsetWidth?p.getBoundingClientRect():null,larga=q&&q.width>m.width*.6;const w=q&&!larga?q.left-m.left:m.width,h=larga?q.top-m.top:m.height;
      return[(t.left+t.width/2-m.left)/w,(t.top+t.height/2-m.top)/h,t.width]}"""
    # ---- alvo
    limpa(P);tok(P,'tO').dblclick();W(700)
    ok('dois toques no inimigo marcam o alvo',alvos(P)=='tO',alvos(P));ok('e o cartão não abre',not cartao(P) and not E(P,'MAPA.sel'),E(P,'MAPA.sel'))
    foto(P,'alvo');chip=P.locator('.alvochip').inner_text();ok('aviso traz o nome do alvo','Orc' in chip and '1 alvo' not in chip,chip)
    tok(P,'tO').dblclick();W(700);ok('dois toques de novo desmarcam',alvos(P)=='' and not cartao(P),alvos(P))
    tok(P,'tO').click();W(100);ok('um toque espera o segundo antes de abrir',not cartao(P));W(500);ok('um toque só abre o cartão',cartao(P) and E(P,'MAPA.sel')=='tO')
    limpa(P);tok(P,'tA').click();W(100);ok('o próprio token abre na hora',E(P,'MAPA.sel')=='tA' and cartao(P))
    E(P,"MAPA.lastTap=null");E(P,"alvoDuplo('tG')");E(P,"alvoDuplo('tG')");W(200);ok('marcar alvo mantém o cartão que já estava aberto',E(P,'MAPA.sel')=='tA' and alvos(P)=='tG',(E(P,'MAPA.sel'),alvos(P)))
    limpa(G);tok(G,'tG').dblclick();G.wait_for_timeout(700);ok('mestre: dois toques só marcam',alvos(G)=='tG' and not cartao(G),(alvos(G),E(G,'MAPA.sel')))
    limpa(G);limpa(P);E(P,"marcaAlvos(['tO','tG'])");W(200);ok('vários alvos: mostra quantos','2 alvos' in P.locator('.alvochip').inner_text())
    # ---- atacar pelo painel
    limpa(P);ok('painel mostra a arma da ficha',P.locator('#mpIni .atkb').count()==1 and 'Espada longa' in P.locator('#mpIni .atkb').inner_text())
    ok('sem alvo, ensina o que fazer','toque no inimigo' in P.locator('.atkt').inner_text())
    tok(P,'tO').dblclick();W(500);t=P.locator('.atkt').inner_text();ok('painel diz em quem',"Atacar Orc" in t,t)
    foto(P,'ataque1');P.evaluate("()=>{crypto.getRandomValues=a=>{a.fill(14);return a}}") # d20 = 15 e dano sempre iguais
    P.click('#mpIni .atkb');W(900);foto(P,'ataque2')
    ok('o ataque rola sem abrir a ficha',P.locator('#fichaRap.on').count()==0 and E(P,"rolagensDaMesa.concat(typeof ultimaRolagem==='undefined'?[]:[ultimaRolagem]).some(r=>r&&/Espada longa/.test(r.label||''))"))
    ok('gasta um dos dois ataques','1/2' in P.locator('.atkp').inner_text(),P.locator('.atkp').inner_text())
    dano=P.locator('button:visible',has_text='Rolar dano');ok('oferece o dano',dano.count()>0)
    hp=lambda:E(G,"MAPA.toks.get('tO').dados.hp");h0=hp();dano.first.click();W(1200);P.locator('#mpIni button:visible',has_text='Aplicar').first.click();P.wait_for_timeout(300);[G.wait_for_timeout(500) for _ in range(12) if hp()>=h0];foto(P,'ataque3');ok('o dano chega ao alvo',hp()<h0,(h0,hp()))
    ok('o mestre não vê a lista da jogadora',G.locator('#mpIni .atkb').count()==0)
    # ---- mira: arma primeiro, alvo depois
    limpa(P);classe=lambda t,c:P.evaluate("([t,c])=>document.querySelector('#mapaToks [data-tok='+t+']').classList.contains(c)",[t,c])
    P.click('#mpIni .atkb');W(300);foto(P,'mira');ok('sem alvo, a arma liga a mira',E(P,"!!MAPA.mira") and P.locator('#modalroot h3').count()==0 and 'Toque em quem' in P.locator('.atkt').inner_text())
    ok('destaca quem está no alcance e apaga quem não está',classe('tO','miraSim') and not classe('tG','miraSim') and classe('tG','miraNao') and not classe('tA','miraNao'))
    P.keyboard.press('Escape');W(200);ok('Esc cancela',not E(P,"!!MAPA.mira") and not classe('tO','miraSim'))
    P.click('#mpIni .atkb');W(200);P.click('#mpIni [data-a=mirafim]');W(200);ok('botão Cancelar também',not E(P,"!!MAPA.mira"))
    E(P,"COMBATE.pend=null;MAPA.dnPend=null");P.click('#mpIni .atkb');W(200);tok(P,'tO').click();W(900);ok('tocar no inimigo ataca',alvos(P)=='tO' and 'Falta o dano' in P.locator('#mpIni').inner_text() and not cartao(P),P.locator('#mpIni').inner_text()[:200])
    limpa(P);E(P,"COMBATE.pend=null;marcaAlvos(['tG'])");W(300);t=P.locator('#mpIni .atkb').first.inner_text();ok('alvo longe: a arma avisa antes','fora do alcance' in t,t);limpa(P)
    # ---- magias
    ok('magias recolhidas num botão',P.locator('[data-a=magpainel]').count()==1 and P.locator('[data-a=castmapa]').count()==0);P.click('[data-a=magpainel]');W(300);foto(P,'magias')
    n=P.locator('[data-a=castmapa]').count();t=P.locator('[data-a=castmapa]').first.inner_text();ok('abre a lista, truques primeiro',n>=1 and 'truque' in t,(n,t))
    P.locator('[data-a=castmapa]',has_text='Bola de Fogo').click();W(700);ok('conjura sem abrir a ficha',P.locator('#fichaRap.on').count()==0 and (P.locator('#modalroot h3').count()>0 or E(P,"!!MAPA.aoe")),P.locator('#modalroot').inner_text()[:100]);P.keyboard.press('Escape');E(P,"fechaJanela();MAPA.aoe=null;MAPA.magiasAb=false;desenhaIniciativa()")
    # ---- cartão do token
    limpa(G);limpa(P);tok(G,'tO').click();W(300);G.wait_for_timeout(300);foto(G,'mestre');b_=lambda g,q:g.locator(q).bounding_box()
    ok('cartão do mestre: dano e lixeira à vista, números em Mais opções',G.locator('#mp-q').is_visible() and G.locator('#mapaSel [aria-label="Remover token"]').is_visible() and not G.locator('#mpst-hp').is_visible())
    l=b_(G,'#mapaSel .mplixo');m=b_(G,'#mapaSel .mpmais summary');ok('lixeira na linha de Mais opções, sem linha nova',abs((l['y']+l['height']/2)-(m['y']+m['height']/2))<8 and l['x']>=m['x']+m['width'],(l,m));foto(G,'lixeira');E(P,"MAPA.sel='tA';desenhaMapaTokens()");W(300);ok('jogadora: lixeira à vista no próprio token',P.locator('#mapaSel [aria-label="Remover token"]').is_visible());limpa(P)
    c=b_(G,'#mapaSel');l=b_(G,'#mapaToks [data-tok="tA"]');ok('o cartão não tapa o token vizinho',c['x']>=l['x']+l['width'] or c['x']+c['width']<=l['x'],(c,l))
    h0=hp();G.fill('#mp-q','5');G.press('#mp-q','Enter');G.wait_for_timeout(500);ok('Enter aplica o dano',hp()==h0-5,(h0,hp()))
    ok('sem marca enquanto passa da metade',not classe('tO','ferido'));E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:30})");W(900);E(P,"desenhaMapaTokens()");ok('metade dos PV: marcado para todos',classe('tO','ferido') and G.locator('.tok.ferido[data-tok="tO"]').count()==1);foto(P,'ferido')
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false,fer:false}})");W(900);E(P,"desenhaMapaTokens()");E(G,"desenhaMapaTokens()");ok('o mestre pode esconder dos jogadores',not classe('tO','ferido') and G.locator('.tok.ferido[data-tok="tO"]').count()==1);limpa(G)
    # ---- mapa maior e painéis transparentes
    m=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.top,100*r.width*(Math.min(r.bottom,innerHeight)-r.top)/innerWidth/innerHeight,r.bottom<=innerHeight]}");ok('computador: o mapa ocupa mais de 70% da tela',m[0]<160 and m[1]>70 and m[2],m)
    r=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.left,r.bottom]}");P.mouse.move(r[0]+300,r[1]-60);P.mouse.down();P.mouse.move(r[0]+360,r[1]-90,steps=4);W(300);o=P.evaluate("()=>+getComputedStyle(document.querySelector('#mpIni')).opacity");foto(P,'arrastando');P.mouse.up();W(300)
    ok('painéis ficam transparentes ao arrastar e voltam',o<.4 and P.evaluate("()=>+getComputedStyle(document.querySelector('#mpIni')).opacity")==1,o)
    ok('barra com os nomes',P.locator('.mprail .nm:visible').count()>=6 and 'Medir' in P.locator('.mprail').inner_text())
    CRUZA="""()=>{const c=q=>{const e=[...document.querySelectorAll(q)].find(e=>e.offsetWidth);return e&&e.getBoundingClientRect()},a=c('.fab'),b=c('#mpIni .inipe .btn.pri');return !!(a&&b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)}"""
    ok('o dado não cobre o Encerrar turno',not P.evaluate(CRUZA));E(P,"act.mpficha()");W(800);foto(P,'com_ficha');r=P.evaluate("()=>{const f=document.querySelector('#fichaRap').getBoundingClientRect(),t=document.querySelector('.sesabas').getBoundingClientRect(),s=document.querySelector('.sescomp').getBoundingClientRect();return[f.left,t.right,s.width]}");ok('com a ficha ao lado, o topo cabe',r[1]<=r[0]+1 and r[2]>350,r);E(P,"fechaFichaRapida()");W(300)
    # ---- vista
    ok('jogadora tem o botão do próprio token',P.locator('[data-a=mpirmeu]').count()==1);ok('mestre sem token não tem',G.locator('[data-a=mpirmeu]').count()==0)
    E(P,"fechaJanela();MAPA.vw={x:-900,y:-900,z:.3,ok:true};aplicaVista()");P.evaluate("async()=>{await window.__ev(\\"modulo('acoes')\\")}");n0=E(P,'MAPA.toks.size');P.click('[data-a=mpirmeu]');W(200);x,y,l=P.evaluate(ONDE);ok('botão leva ao meu token',abs(x-.5)<.03 and abs(y-.5)<.03,(x,y));W(500);ok('e não cria outro token',E(P,'MAPA.toks.size')==n0,E(P,'MAPA.toks.size'));E(P,'act.mpmeu()');W(600);ok('pôr meu token com ele já no mapa também não duplica',E(P,'MAPA.toks.size')==n0)
    E(P,"MAPA.vw={x:-900,y:-900,z:2,ok:true};aplicaVista()");P.evaluate("()=>document.activeElement&&document.activeElement.blur()");P.keyboard.press('Home');W(200);x,y,l=P.evaluate(ONDE);ok('tecla Home também, sem afastar o zoom',abs(x-.5)<.03 and E(P,'MAPA.vw.z')==2,(x,y))
    for larg,alt in((1400,900),(390,800)):
        P.set_viewport_size({'width':larg,'height':alt});P.goto('http://forja.test/?u=ana&r=%d#sessao'%larg);W(3000)
        if E(P,"abaDaSessao")!='mapa':E(P,"abaDaSessao='mapa';desenhaMesa()");W(1500)
        x,y,l=P.evaluate(ONDE);foto(P,'entrada%d'%larg);ok(f'{larg}px: o mapa abre no personagem',abs(x-.5)<.06 and abs(y-.5)<.06 and l>=40,(x,y,l))
        ok(f'{larg}px: botão do token depois de recarregar',P.locator('[data-a=mpirmeu]').count()==1)
    if not E(P,'MAPA.iniAb'):E(P,"MAPA.iniAb=true;desenhaIniciativa()")
    ok('celular: arma no painel, com área de toque de 44 px',P.locator('#mpIni .atkb').bounding_box()['height']>=44)
    W(300);x,y,l=P.evaluate(ONDE);ok('celular: abrir o painel não tapa o personagem',abs(x-.5)<.06 and abs(y-.5)<.06,(x,y))
    tok(P,'tO').dblclick();W(600);foto(P,'celular');ok('celular: dois toques marcam sem trocar o painel',alvos(P)=='tO' and P.locator('#mpIni').is_visible() and not cartao(P))
    m=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return 100*r.width*(Math.min(r.bottom,innerHeight)-r.top)/innerWidth/innerHeight}");ok('celular: o mapa ocupa mais de 70% da tela',m>70,m)
    ok('celular: barra recolhida',P.locator('.mprail .mpt:visible').count()==3);P.click('.mpferr');W(300);foto(P,'celular_barra');ok('celular: abre a lista com os nomes',P.locator('.mprail .nm:visible').count()>=8)
    pq=P.evaluate("()=>[...document.querySelectorAll('.mprail .mpt,.mpdock .mpt')].filter(e=>e.offsetWidth&&(e.offsetWidth<44||e.offsetHeight<44)).length");ok('celular: botões do mapa com 44 px',pq==0,pq)
    P.click('.mprail [data-v=medir],.mprail [data-a=mpgrp]:has-text("Medir")');W(400);ok('escolher recolhe a lista e abre a ferramenta',not E(P,'MAPA.railAb') and P.locator('.mprail .mpt:visible').count()==3 and P.locator('#mpFly .mpt').count()>0);foto(P,'celular_medir')
    G.reload();G.wait_for_timeout(2500);E(G,"abaDaSessao='mapa';desenhaMesa()");G.wait_for_timeout(1200);r=G.evaluate("()=>{const m=document.querySelector('#mapa').getBoundingClientRect();return m.width/window.__ev('larguraDoMapa()*MAPA.vw.z')}");ok('mestre continua vendo o mapa inteiro',r>.99,r)
    # ---- modo imersivo: o mapa cobre a tela inteira, no computador, no notebook e no celular, com e sem o topo curto
    P.reload();P.wait_for_timeout(2500);E(P,"abaDaSessao='mapa';document.documentElement.requestFullscreen=()=>Promise.reject();desenhaMesa();mapaImersivo(true)")
    for larg,alt in((1920,1080),(1366,768),(820,1100),(390,800)):
        for topo in('false','true'):
            P.set_viewport_size({'width':larg,'height':alt});E(P,"MAPA.topoAb=%s;desenhaMesa()"%topo);W(500)
            r=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.left,r.top,innerWidth-r.right,innerHeight-r.bottom].map(Math.round)}");ok(f'imersivo {larg}x{alt} (topo aberto: {topo}): sem corte',max(map(abs,r))<=2,r)
        foto(P,'imersivo%d'%larg)
    E(P,"MAPA.topoAb=false;mapaImersivo(false);desenhaMesa()");P.set_viewport_size({'width':1400,'height':900});W(700);r=P.evaluate("()=>document.querySelector('#mapa').getBoundingClientRect().bottom<=innerHeight");ok('ao sair, o mapa volta a caber na tela',r)
    E(G,"fechaJanela();MAPA.sel='tG';desenhaMapaTokens()");G.wait_for_timeout(400);G.click('#mapaSel [aria-label="Remover token"]');G.wait_for_timeout(900);ok('a lixeira remove o token',not E(G,"MAPA.toks.has('tG')"))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
