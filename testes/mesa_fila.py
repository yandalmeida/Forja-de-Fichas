"""Fila do combate no alto do mapa, faixa "sua vez" e barra enxuta de quem joga. Uso: python testes/mesa_fila.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));FOTOS=os.environ.get('FOTOS')
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    for g in(G,P):g.set_viewport_size({'width':1366,'height':768});E(g,"MAPA.iniAb=false;MAPA.vw.ok=false;desenhaMesa()")
    W(700);nomes=lambda g:g.locator('#mpFila .fi .fin').all_inner_texts()
    ok('fila começa em quem está na vez',nomes(G)==['Lia','Orc','Goblin'] and nomes(P)==['Lia','Orc','Goblin'],(nomes(G),nomes(P)));ok('ninguém vira a rodada ainda',G.locator('.fivira').count()==0)
    ok('mestre passa a vez pela fila; a barrinha antiga some no computador',G.locator('#mpFila [data-a=inipasso]').is_visible() and not G.locator('#mpIni').is_visible());ok('jogadora encerra pela fila',P.locator('#mpFila [data-a=inimeufim]').is_visible() and P.locator('.fila.minha').count()==1)
    ok('a vez aparece num lugar só',not G.locator('.mpdock .cbchip').count() and G.evaluate("()=>!document.querySelector('#sesAv.show')"));ok('jogadora não vê a vida do monstro na fila',P.locator('.fi .inihp').count()==1 and G.locator('.fi .inihp').count()==3,(P.locator('.fi .inihp').count(),G.locator('.fi .inihp').count()));foto(G,'fila_mestre');foto(P,'fila_jogadora')
    CRUZA="""()=>{const q=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth).map(e=>[s,e.getBoundingClientRect()]);const f=document.querySelector('.fila').getBoundingClientRect();return [...q('.mpdock .grp'),...q('.mprail'),...q('.mpov'),...q('#mpFly>*'),...q('.fab')].filter(([s,r])=>r.left<f.right-1&&r.right>f.left+1&&r.top<f.bottom-1&&r.bottom>f.top+1).map(x=>x[0])}"""
    for w,al in((1366,768),(1100,800),(900,700),(700,800),(390,800)):
        for quem,g in(('mestre',G),('jogadora',P)):
            g.set_viewport_size({'width':w,'height':al});r={}
            for nome,abre in(('fechado',"MAPA.iniAb=false"),('aberto',"MAPA.iniAb=true")):
                E(g,abre+";desenhaMesa()");g.wait_for_timeout(350);c=g.evaluate(CRUZA)
                if c:r[nome]=c
            ok(f'{quem} {w}px: a fila não cobre nem é coberta',not r and g.locator('.fila').is_visible(),r)
            if w in(700,390):foto(g,f'fila_{quem}_{w}')
    for g in(G,P):g.set_viewport_size({'width':1366,'height':768});E(g,"MAPA.iniAb=false;desenhaMesa()")
    W(400);G.click('.mprail [data-v=med]');W(300);ok('o submenu abre abaixo da fila',G.evaluate("()=>document.querySelector('.mpfly').getBoundingClientRect().top>document.querySelector('.fila').getBoundingClientRect().bottom"));E(G,"MAPA.grp=null;desenhaBarraDaMesa()")
    v0=E(G,'({...MAPA.vw})');G.locator('#mpFila .fi').nth(2).click();W(200);ok('tocar no retrato leva a ele',E(G,'MAPA.vw')!=v0)
    G.click('#mpFila [data-a=inipasso]');W(900);ok('próximo: a fila anda e mostra onde vira a rodada',nomes(G)==['Orc','Goblin','Lia'] and G.locator('.fivira').inner_text()=='R2' and nomes(P)==['Orc','Goblin','Lia'],(nomes(G),nomes(P)));ok('fora da vez, a jogadora não tem Encerrar',P.locator('#mpFila .btn').count()==0)
    G.click('#mpFila .firod');W(300);ok('tocar na rodada abre o painel, e o botão fica só nele',G.locator('#mpIni .inipe [data-a=inipasso][data-v="1"]').is_visible() and G.locator('#mpFila .btn').count()==0);G.click('#mpFila .firod');W(300);ok('e fecha',not G.locator('#mpIni').is_visible())
    # dano muda a barra sem desmontar a posição de quem rolou a fila
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:6})");W(500);ok('a vida na fila acompanha',G.locator('#mpFila .fi').first.locator('.inihp b.b').count()==1)
    # criatura que a jogadora não enxerga: sem retrato nem botão de ir até ela
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{cond:['invisivel']})");W(700);r=P.evaluate("()=>{const f=[...document.querySelectorAll('#mpFila .fi')].find(e=>e.innerText.includes('Goblin'));return[f.disabled,f.dataset.id]}");v=E(P,"nomeVisto(MAPA.toks.get('tG'))");ok('quem ela não vê não leva até lá',(v!='Criatura não vista') or r==[True,''],(v,r))
    G.click('#mpFila [data-a=inipasso]');W(500);G.click('#mpFila [data-a=inipasso]');W(500)
    fx=P.evaluate("()=>{const e=document.querySelector('.suaVez');if(!e)return null;const r=e.getBoundingClientRect(),f=document.querySelector('.fila').getBoundingClientRect();return[e.innerText,r.height,r.top>=f.bottom,!!document.querySelector('.toast.show')]}");foto(P,'fila_suavez');ok('"sua vez" é uma faixa curta sob a fila, sem o cartão no meio do mapa',bool(fx) and 'rodada 2' in fx[0] and fx[1]<80 and fx[2] and not fx[3],fx);ok('rodada 2 na fila',P.locator('.firod b').inner_text()=='2')
    n3=E(G,"[nomeNaFilaHTML(`Esqueleto Guerreiro 12`),nomeNaFilaHTML(`Orc`),iniciaisDaFila(`Esqueleto Guerreiro 3`),iniciaisDaFila(``)].join(`|`)");ok('nome cortado mantém o número',n3=='<span class="fin"><span>Esqueleto Guerreiro</span><b>12</b></span>|<span class="fin"><span>Orc</span></span>|EG|?',n3)
    # ---- barra de quem joga
    vb=lambda g:[x.strip().split(chr(10))[-1] for x in g.locator('.mprail .mpt:visible').all_inner_texts()]
    ok('jogadora: só o do dia a dia',vb(P)==['Ficha','Notas','Conversa','Combate','Medir','Mais'],vb(P));m=vb(G);ok('mestre: tudo à vista',all(x in ' '.join(m) for x in('Conversa','Regras','Sons','Seleção','Cena','Tokens','Medir','Combate','Extras')) and 'Mais' not in m,m)
    P.click('[data-a=mpbarramais]');W(200);ok('"Mais" mostra o resto',all(x in vb(P) for x in('Tokens','Seleção','Regras','Extras','Menos')),vb(P));P.reload();P.wait_for_timeout(2500);E(P,"abaDaSessao='mapa';desenhaMesa()");P.wait_for_timeout(900);ok('e a escolha fica guardada','Menos' in vb(P),vb(P));P.click('[data-a=mpbarramais]');W(200);ok('volta ao principal','Regras' not in vb(P))
    E(G,"tokenApagar(['tA'])");W(900);E(P,"desenhaBarraDaMesa()");ok('sem token no mapa, "Tokens" aparece para ela',  'Tokens' in vb(P),vb(P))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
