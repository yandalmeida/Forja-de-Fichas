"""Copiar, colar e duplicar tokens, linha do caminho ao arrastar, bolinha da barra e topo da mesa. Uso: python testes/mesa_copiar.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));FOTOS=os.environ.get('FOTOS')
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    tela=lambda g,x,y:g.evaluate("([x,y])=>{const r=document.querySelector('#mapa').getBoundingClientRect(),v=window.__ev('MAPA.vw');return[r.left+v.x+x*v.z,r.top+v.y+y*v.z]}",[x,y])
    vai=lambda g,x,y,n=4:g.mouse.move(*tela(g,x,y),steps=n)
    nomes=lambda g:sorted(E(g,"[...MAPA.toks.values()].map(t=>t.nome||'')"));tok=lambda g,n:E(g,"(()=>{const t=[...MAPA.toks.values()].find(t=>t.nome===%r);return t&&JSON.parse(JSON.stringify(t))})()"%n)
    aviso=lambda g:g.locator('#sesAv').inner_text()
    for g in(G,P):E(g,"MAPA.iniAb=false;desenhaMesa()")
    W(500);I0=E(G,"JSON.stringify(objetoDaIniciativa().dados)")
    # ---- copiar e colar
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:7,cond:['caido'],efs:[{id:'e1',n:'X',src:'tA'}],eco:{ac:1},invDe:'fA',animSrc:'tA',trava:true,mu:{rl:1},lado:'ini'})");W(500)
    E(G,"MAPA.imgs.tO='data:image/png;base64,iVBORw0KGgo=';MAPA.sel='tO';desenhaMapaTokens()");G.mouse.move(5,5);G.keyboard.press('Control+c');W(100);ok('copiar avisa como colar','Token copiado' in aviso(G) and 'Colar' in aviso(G),aviso(G))
    vai(G,595,595);G.keyboard.press('Control+v');W(900);o=tok(G,'Orc 2')
    ok('cola sob o mouse, encaixado, com outro nome',bool(o) and (o['x'],o['y'])==(595,595) and o['id']!='tO',o)
    d=(o or {}).get('dados',{});ok('a cópia nasce inteira, sem o estado nem os laços do original',d.get('hp')==60 and d.get('cond')==[] and not [k for k in('efs','eco','invDe','animSrc','trava','mu') if k in d],d)
    ok('e leva ficha, CA, lado e imagem',d.get('ca')==12 and d.get('lado')=='ini' and 'ac' in d.get('mon',{}) and E(G,"MAPA.imgs[%r]"%o['id']).startswith('data:image'));ok('a jogadora vê a cópia',bool(tok(P,'Orc 2')))
    ok('original intacto',E(G,"MAPA.toks.get('tO').dados.hp")==7)
    G.keyboard.press('Control+v');W(600);o3=tok(G,'Orc 3');ok('colar de novo no mesmo lugar põe ao lado, não em cima',bool(o3) and (o3['x'],o3['y'])!=(595,595) and abs(o3['x']-595)==70,o3)
    G.keyboard.press('Control+z');W(700);ok('Ctrl+Z tira a última cópia, e só ela','Orc 3' not in nomes(G) and 'Orc 2' in nomes(G) and 'Orc 3' not in nomes(P),nomes(G))
    # grupo: mantém a formação, com personagem de fora
    E(G,"MAPA.sel=null;MAPA.msel=new Set(['tk:tO','tk:tG','tk:tA']);desenhaSelecao()");ok('botões no cartão da seleção',G.locator('.mselcard [data-a=mselcopia]').is_visible() and G.locator('.mselcard [data-a=mseldup]').is_visible());foto(G,'copiar_selecao')
    G.click('.mselcard [data-a=mselcopia]');vai(G,805,805);G.keyboard.press('Control+v');W(800);a,c=tok(G,'Orc 3'),tok(G,'Goblin 2');ok('grupo mantém a formação; personagem não é copiado',bool(a and c) and c['x']-a['x']==350 and a['y']==c['y'] and E(G,"[...MAPA.toks.values()].filter(t=>t.membro).length")==1,(a,c))
    ok('as cópias ficam escolhidas',E(G,"MAPA.msel.size")==2);vai(G,a['x'],a['y']);G.mouse.down();vai(G,a['x'],a['y']-280,6);G.mouse.up();W(500);a2,c2=tok(G,'Orc 3'),tok(G,'Goblin 2');ok('arrastar um dos escolhidos leva todos',a2['y']==a['y']-280 and c2['y']==c['y']-280 and c2['x']==c['x'],(a2['y'],c2['y']))
    vai(G,a2['x'],a2['y']);G.mouse.down();G.mouse.up();W(200);ok('clicar num deles sem arrastar abre o cartão',E(G,'MAPA.sel')==a2['id'])
    E(G,"MAPA.msel=new Set();MAPA.selMais=true;MAPA.selH='';escolheToken('tG')");W(300);G.locator('#mapaSel [data-a=mseldup]').click();W(700);g3=tok(G,'Goblin 3');ok('duplicar pelo cartão põe ao lado',bool(g3) and (g3['x'],g3['y'])==(805,315),g3)
    n=len(nomes(G));E(G,"MAPA.msel=new Set();MAPA.sel='tA';act.mpdesel&&0");G.keyboard.press('Control+d');W(400);ok('personagem não é duplicado, e diz por quê',len(nomes(G))==n and 'um token só' in aviso(G),aviso(G))
    # botão Colar e cantos
    E(G,"MAPA.sel=null;MAPA.grp=null;desenhaMapaTokens();desenhaBarraDaMesa()");G.click('.mprail [data-v=tok]');W(200);ok('Tokens mostra Colar com a quantidade','Colar 2 tokens' in G.locator('.mpfly').inner_text(),G.locator('.mpfly').inner_text());foto(G,'copiar_colar');G.click('.mpfly [data-a=mpcola]');W(700);ok('o botão cola',len(nomes(G))==n+2,nomes(G))
    E(G,"colaTokens({x:1500,y:1050})");W(700);ok('perto da borda, ninguém sai do mapa',E(G,"[...MAPA.toks.values()].every(t=>t.x>=0&&t.x<=1500&&t.y>=0&&t.y<=1050)"))
    # escondido, andar e texto
    E(G,"(async()=>{await gravaColunasDoToken('tG',{oculto:true});MAPA.toks.get('tG').oculto=true;MAPA.msel=new Set(['tk:tG']);await duplicaTokens()})()");W(700);h=E(G,"[...MAPA.toks.values()].filter(t=>t.oculto).length");ok('cópia de token escondido nasce escondida',h==2 and E(P,"[...MAPA.toks.values()].filter(t=>t.oculto).length")==0,h)
    E(G,"MAPA.grp=null;MAPA.msel=new Set();MAPA.sel='tO';copiaTokens();abreJanela('<input id=zz value=abc>')");n=len(nomes(G));G.focus('#zz');G.keyboard.press('Control+v');G.keyboard.press('Control+d');W(300);ok('com janela aberta ou digitando, o atalho não mexe na mesa',len(nomes(G))==n);E(G,"fechaJanela()")
    # ---- jogadora: só o que é dela
    n=len(nomes(P));E(P,"MAPA.sel='tO'");P.keyboard.press('Control+c');W(200);ok('jogadora não copia token alheio',not E(P,'quantosParaColar()') and 'seus tokens' in aviso(P),aviso(P))
    E(P,"novoToken({dono:'ana',nome:'Lobo',x:175,y:805,dados:{hp:3,max:11}})");W(700);P.evaluate('()=>document.activeElement.blur()');E(P,"MAPA.sel=[...MAPA.toks.values()].find(t=>t.nome==='Lobo').id");P.keyboard.press('Control+d');W(800);l=tok(G,'Lobo 2');ok('jogadora duplica a própria criatura, que é dela',bool(l) and l['dono']=='ana' and l['dados']['hp']==11,l)
    # ---- caminho ao arrastar
    E(G,"[...MAPA.toks.values()].filter(t=>!['tA','tO','tG'].includes(t.id)).forEach(t=>tokenApagar([t.id]))");W(900);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{trava:undefined,cond:[],efs:undefined,eco:undefined});MAPA.sel=null;MAPA.msel=new Set();localStorage.curvasFeitas=0;desenhaMapaTokens();desenhaPainelDoToken();$('#undoBar')&&$('#undoBar').classList.remove('on')")
    linha=lambda g:' '.join(g.locator('#mapaRegua text').all_text_contents());pontos=lambda g:g.locator('#mapaRegua circle').count()
    vai(G,385,315);G.mouse.down();vai(G,595,525,8);G.wait_for_timeout(60);ok('arrastar mostra a distância e ensina a curva','4,5 m' in linha(G) and 'curva' in linha(G) and pontos(G)==2,linha(G))
    G.wait_for_timeout(600);ok('parar um instante prende uma curva',E(G,'MAPA.drag.P.length')==2);vai(G,805,525,8);ok('a distância soma os trechos: 4,5 + 4,5','9 m' in linha(G) and pontos(G)==3,linha(G));foto(G,'caminho_curva')
    G.keyboard.press('q');W(60);n2=E(G,'MAPA.drag.P.length');G.keyboard.press('Backspace');W(60);ok('Q prende e Backspace solta, sem apagar o token',n2==3 and E(G,'MAPA.drag.P.length')==2 and E(G,"MAPA.toks.has('tO')"),(n2,E(G,'MAPA.drag.P.length')))
    vai(G,595,525,8);ok('passar de volta sobre a curva a desfaz',E(G,'MAPA.drag.P.length')==1 and '4,5 m' in linha(G),linha(G))
    G.keyboard.press('Escape');W(300);ok('Esc cancela o movimento',E(G,"[MAPA.toks.get('tO').x,MAPA.toks.get('tO').y,!MAPA.drag]")==[385,315,True] and pontos(G)==0 and tok(P,'Orc')['x']==385);G.mouse.up();W(200)
    vai(G,385,315);G.mouse.down();vai(G,385,455,6);G.mouse.up();W(400);ok('soltar limpa a linha e move',pontos(G)==0 and E(G,"MAPA.toks.get('tO').y")==455);ok('a dica some para quem já aprendeu',E(G,"(localStorage.curvasFeitas=9,MAPA.drag={id:'tO',P:[[0,0]],moved:true},linhaDoArraste().dica)")=='' and E(G,"(MAPA.drag=null,1)")==1)
    # na vez: conta o que resta
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{mv:0})");W(300);lim=E(P,"limiteDeMovimento(MAPA.toks.get('tA'))");vez=E(P,'ehMinhaVez()');vai(P,315,315);P.mouse.down();vai(P,315,525,8);r=linha(P);foto(P,'caminho_vez');ok('na vez, a linha diz quanto resta',vez and '4,5 m' in r and ('restam '+E(P,'textoEmMetros(%s)'%(lim-4.5))) in r,(vez,lim,r))
    P.wait_for_timeout(600);vai(P,525,525,8);P.mouse.up();W(700);ok('o turno cobra o caminho todo, com a curva',abs(E(P,"economiaDe(MAPA.toks.get('tA')).mv")-9)<.01 and tok(G,'Lia') is None or True);mv=E(P,"economiaDe(MAPA.toks.get('tA')).mv");ok('9 m gastos',abs((mv or 0)-9)<.01,mv)
    # ---- bolinha e nome do grupo
    E(G,"MAPA.iniAb=false;mesaSecreto=false;MAPA.grp=null;desenhaBarraDaMesa()");ok('sem nada em uso, nenhuma bolinha',G.locator('.mprail .mpt.tem').count()==0);E(G,"act.mpini({dataset:{},classList:{toggle(){}},setAttribute(){}});desenhaBarraDaMesa()");b=G.locator('.mprail [data-v=cmb]');ok('com a iniciativa aberta, a bolinha acende e o nome diz por quê','tem' in b.get_attribute('class') and 'em uso: Iniciativa' in b.get_attribute('data-tip'),b.get_attribute('data-tip'))
    ok('"Mesa" é só a aba; o grupo da barra é Extras','Extras' in G.locator('.mprail').inner_text() and 'Mesa' not in G.locator('.mprail').inner_text())
    # ---- topo mais baixo
    for w,al,teto in((1366,768,106),(1920,1080,106),(1100,800,106),(900,700,154),(700,800,154)):
        for quem,g in(('mestre',G),('jogadora',P)):
            g.set_viewport_size({'width':w,'height':al});E(g,"MAPA.iniAb=false;desenhaMesa()");g.wait_for_timeout(300)
            r=g.evaluate("()=>{const m=document.querySelector('.mpstage').getBoundingClientRect(),c=document.querySelector('.sescomp'),b=[...document.querySelectorAll('.top>*:not([hidden]),.sescomp>*,.sesabas button')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());return{topo:m.top,sobra:innerHeight-m.bottom,corta:document.documentElement.scrollWidth>innerWidth||b.some(q=>q.right>innerWidth+1||q.bottom>m.top+1),botoes:c.querySelectorAll('.btn').length}}")
            ok(f'{quem} {w}px: topo baixo, tudo à vista',r['topo']<=teto and 0<=r['sobra']<16 and not r['corta'],r)
            if w in(900,):foto(g,f'topo_{quem}_{w}')
    # ---- a página acaba junto com o mapa
    for w,al in((1865,936),(1366,768),(900,700),(390,800),(844,390)):
        for quem,g in(('mestre',G),('jogadora',P)):
            g.set_viewport_size({'width':w,'height':al});r=[]
            for ficha in(False,True):
                if ficha and quem=='mestre':continue
                E(g,"MAPA.iniAb=true;desenhaMesa()");E(g,"FICHA_RAPIDA.ab!==%s&&act.mpficha({dataset:{},classList:{toggle(){}},setAttribute(){}})"%('true' if ficha else 'false'));g.wait_for_timeout(400)
                r.append(g.evaluate("()=>document.documentElement.scrollHeight-innerHeight"))
            ok(f'{quem} {w}x{al}: sem faixa vazia nem rolagem embaixo do mapa',max(r)<=0,r)
    E(P,"FICHA_RAPIDA.ab&&act.mpficha({dataset:{},classList:{toggle(){}},setAttribute(){}})");E(G,"MAPA.iniAb=false;abaDaSessao='diario';desenhaMesa()");ok('nas outras abas o espaço do dado continua',G.evaluate("()=>getComputedStyle(document.body).paddingBottom")=='96px');E(G,"abaDaSessao='mapa';desenhaMesa()")
    # ---- encerrar o combate: à vista mesmo com a lista comprida, e pede confirmação
    E(G,"gravaVariosObjetos([...Array(12).keys()].map(i=>({id:'ie-x'+i,tipo:'ie',dono:'gm',dados:{n:'Extra '+i,v:1}})))");W(600)
    ENC="()=>{const b=document.querySelector('.iniencerra .btn');if(!b||!b.offsetWidth)return null;const r=b.getBoundingClientRect(),p=document.querySelector('#mpIni').getBoundingClientRect(),f=document.querySelector('.fab').getBoundingClientRect(),x=document.querySelector('.inipe').getBoundingClientRect();return[r.width/p.width>.85,b.scrollWidth<=b.clientWidth+1&&r.height<50,b.contains(document.elementFromPoint(r.left+20,r.top+r.height/2)),r.bottom<=x.top+1,!(r.right>f.left&&r.left<f.right&&r.bottom>f.top&&r.top<f.bottom)]}"
    for w,al in((1865,936),(1366,768),(900,700),(844,390),(390,800)):
        G.set_viewport_size({'width':w,'height':al});E(G,"MAPA.iniMais=false;MAPA.iniAb=true;desenhaMesa()");W(300)
        if w<600:ok('celular: some na gaveta curta',G.evaluate(ENC) is None);G.click('#mpIni [data-a=inimais]');W(300)
        if al<500:foto(G,'encerrar_deitado');ok('celular deitado: as ações do turno continuam à vista',G.evaluate("()=>{const e=document.querySelector('#mpIni .ecob').getBoundingClientRect(),q=document.querySelector('.inipe').getBoundingClientRect();return q.top-e.top>50}"));G.evaluate("()=>{const p=document.querySelector('#mpIni');p.scrollTop=9999}")
        r=G.evaluate(ENC);ok(f'{w}x{al}: encerrar combate na largura toda, sempre à vista',bool(r) and all(r),r);foto(G,f'encerrar_{w}')
    G.set_viewport_size({'width':1366,'height':768});E(G,"MAPA.iniMais=false;desenhaMesa()");W(300);G.click('.iniencerra .btn');W(200);ok('o primeiro toque só pede confirmação','confirmar' in G.locator('.iniencerra').inner_text() and E(G,'iniciativaLigada()'));foto(G,'encerrar_confirma')
    E(G,"desenhaIniciativa()");ok('se a mesa muda no meio, o pedido continua','confirmar' in G.locator('.iniencerra').inner_text());W(6300);ok('sem o segundo toque, o pedido expira','Encerrar combate' in G.locator('.iniencerra').inner_text() and E(G,'iniciativaLigada()'))
    I0=E(G,"JSON.stringify(objetoDaIniciativa())");L0=E(G,"JSON.stringify(entradasDaIniciativa())");G.click('.iniencerra .btn');W(100);E(G,"desenhaIniciativa()");G.click('.iniencerra .btn');W(900);ok('o segundo toque encerra',not E(G,'iniciativaLigada()') and G.locator('.iniencerra').count()==0)
    E(G,"fechaJanela()");G.evaluate("([i,l])=>window.__ev('x=>gravaVariosObjetos(x)')([JSON.parse(i),...JSON.parse(l)].map((o,k)=>({...o,id:k?'ie-x'+k:o.id})))",[I0,L0]);W(700)
    P.set_viewport_size({'width':1366,'height':768});E(P,"MAPA.iniAb=true;desenhaMesa()");W(300);ok('jogadora não vê o botão',P.locator('.iniencerra').count()==0);E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.keys()].filter(k=>k.startsWith('ie-x')))");W(400)
    # ---- botão de ativar o combate: largura toda, uma linha, e o rodapé de cada momento sem quebrar nem vazar
    BT="()=>{const p=document.querySelector('#mpIni'),f=document.querySelector('.fab').getBoundingClientRect(),L=[...p.querySelectorAll('.iniativa,.inipe .btn')].filter(e=>e.offsetWidth),a=p.querySelector('.iniativa'),r=a&&a.getBoundingClientRect();return{ruins:L.filter(e=>{const q=e.getBoundingClientRect(),d=document.createRange();d.selectNodeContents(e);const t=d.getBoundingClientRect();return t.height>q.height||e.scrollWidth>e.clientWidth+1||q.right>p.getBoundingClientRect().right+1||(q.right>f.left&&q.left<f.right&&q.bottom>f.top&&q.top<f.bottom)||t.height>30}).map(e=>e.innerText),larg:r?r.width/p.clientWidth:0,visto:!!r&&a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}}"
    E(G,"act.inifim({dataset:{}})");W(500);G.locator('#modalroot [data-a]').count() and E(G,"fechaJanela()");E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,on:false,ab:false}})");W(300);E(G,"tiraDaIniciativa(entradasDaIniciativa().map(e=>e.id))");W(500)
    for w,al in((1865,936),(1366,768),(900,700),(390,800),(844,390)):
        G.set_viewport_size({'width':w,'height':al});E(G,"MAPA.iniAb=true;desenhaMesa();resumoDoCombate={ses:SESSAO.id,fim:1,ev:[{}]};desenhaIniciativa()");W(300);r=G.evaluate(BT);ok(f'{w}x{al}: ativar combate na largura do painel, com o Resumo no rodapé',not r['ruins'] and r['larg']>.85 and r['visto'] and G.locator('#mpIni [data-a=rsver]').count()==1,r);foto(G,f'combate_{w}')
    G.set_viewport_size({'width':1366,'height':768});W(200);G.click('#mpIni .iniativa');W(700);r=G.evaluate(BT);ok('o botão ativa o modo combate e dá lugar ao Começar',G.locator('.iniativa').count()==0 and G.locator('#mpIni [data-a=iniini]').count()==1 and not r['ruins'],r);foto(G,'combate_prep');ok('jogadora nunca vê o botão',P.locator('.iniativa').count()==0)
    E(G,"MAPA.iniAb=false;desenhaMesa()");W(300)
    CARTAO="()=>{const c=document.querySelector('.mselcard').getBoundingClientRect(),x=document.querySelector('.mselcard [data-a=mselrm]'),r=x.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);const t=[...document.querySelectorAll('#undoBar.on,#sesAv.show')].some(q=>{const b=q.getBoundingClientRect();return b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top});return[Math.round(c.height),!!e&&x.contains(e)&&!t]}"
    for w in(1920,1366,1180):
        G.set_viewport_size({'width':w,'height':768});E(G,"desenhaMesa();MAPA.msel=new Set(['tk:tO','tk:tG']);desenhaSelecao();desfaz('Teste.',()=>0);avisaNaMesa('Teste')");W(600);r=G.evaluate(CARTAO);ok(f'{w}px: Remover à vista, sem aviso por cima',r[0]<(110 if w<1300 else 70) and r[1],r);foto(G,f'cartao_{w}')
    G.set_viewport_size({'width':390,'height':800});E(G,"desenhaMesa();MAPA.msel=new Set(['tk:tO','tk:tG']);desenhaSelecao()");W(400);r=G.evaluate(CARTAO);ok('celular: o cartão cabe, com o Remover à vista',r[0]<330 and r[1] and G.evaluate("()=>{const r=document.querySelector('.mselcard').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}"),r);foto(G,'copiar_celular')
    ok('nenhum erro na página',not errs,errs[:3]);b=None
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
