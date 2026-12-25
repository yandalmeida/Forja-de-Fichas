"""Trocar de cena: quem vai junto, onde aparece e quem fica guardado fora de cena. Uso: python testes/mesa_cenas.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    FOTOS=os.environ.get('FOTOS')
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    nomes=lambda g:E(g,"[...MAPA.toks.values()].map(t=>infoDoToken(t).nome).sort().join()")
    pos=lambda g,i:E(g,"(()=>{const t=MAPA.toks.get('%s');return t?[t.x,t.y].join():null})()"%i)
    grupo=lambda v:G.locator(f'input[name="via-quem"][value="{v}"]').check()
    onde=lambda v:G.locator(f'input[name="via-onde"][value="{v}"]').check()
    def abre(nome):
        E(G,"fechaJanela();abreJanela(cenasJanelaHTML())");G.locator('#modalroot .card',has_text=nome).locator('[data-a=cenacarrega]').click();G.wait_for_timeout(300)
    def vai():
        G.click('[data-a=viaja]');G.wait_for_timeout(2500)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false}})");W(400)
    # duas cenas: Taverna (Lia em 315,315 com Orc e Goblin) e Vazia (sem tokens guardados)
    G.evaluate("()=>window.__ev(\\"cenaSalva('Taverna')\\")");W(800)
    G.evaluate("()=>window.__ev(\\"cenaSalva('Vazia')\\")");W(800)
    G.evaluate("""()=>window.__ev(`(async()=>{const c=cenas().find(o=>o.dados.nome==='Vazia');c.dados.memb=[];await SUPABASE.from('sessao_objs').update({dados:c.dados,grande:JSON.stringify({img:null,toks:[]})}).eq('id',c.id)})()`)""");W(500)
    # ---- a janela
    abre('Taverna');foto(G,'cena_janela');ok('pergunta quem vai e onde',G.locator('input[name="via-quem"]').count()==4 and G.locator('input[name="via-onde"]').count()==3)
    ok('padrão: só personagens, no lugar guardado',G.locator('input[value=personagens]').is_checked() and G.locator('input[value=guardado]').is_checked())
    abre('Vazia');ok('cena sem lugar guardado: padrão é tocar no mapa',G.locator('input[value=guardado]').count()==0 and G.locator('input[value=toque]').is_checked())
    grupo('nenhum');ok('nenhum: some a pergunta do lugar',G.locator('input[name="via-onde"]').count()==0)
    # ---- escolher quais e tocar no mapa
    grupo('escolher');foto(G,'cena_escolher');ok('lista com os três, só a personagem marcada',G.locator('.vialista input').count()==3 and G.locator('.vialista input:checked').count()==1)
    G.locator('.vialista label',has_text='Orc').click();onde('toque');vai()
    ok('foram a personagem e o Orc; o Goblin ficou',nomes(G)=='Lia,Orc',nomes(G));ok('a jogadora vê o mesmo',nomes(P)=='Lia,Orc',nomes(P))
    ok('o Orc é o mesmo token, com os seus dados',E(G,"MAPA.toks.get('tO').dados.hp")==60);ok('até o toque, estão no centro e separados',pos(G,'tA')!=pos(G,'tO') and abs(float(pos(G,'tA').split(',')[0])-750)<=70,(pos(G,'tA'),pos(G,'tO')))
    ok('faixa pede o toque',G.locator('.chegada').is_visible() and 'os 2 tokens' in G.locator('.chegada').inner_text());foto(G,'cena_toque')
    G.wait_for_timeout(600);xy=G.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect(),v=window.__ev('MAPA.vw');return[r.left+v.x+455*v.z,r.top+v.y+805*v.z]}");G.mouse.click(*xy);G.wait_for_timeout(1200)
    d=[abs(float(a)-b) for a,b in zip(pos(G,'tA').split(','),(455,805))];ok('aparecem onde o mestre tocou',max(d)<=70 and pos(G,'tA')!=pos(G,'tO'),(pos(G,'tA'),pos(G,'tO')));ok('a faixa some',G.locator('.chegada').count()==0)
    W(600);ok('a jogadora recebe o lugar',pos(P,'tA')==pos(G,'tA'),(pos(P,'tA'),pos(G,'tA')))
    c=P.evaluate("()=>{const m=document.querySelector('#mapa').getBoundingClientRect(),t=document.querySelector('#mapaToks [data-tok=tA]').getBoundingClientRect(),p=document.querySelector('#mpIni:not(.min)'),w=p&&p.offsetWidth?p.getBoundingClientRect().left-m.left:m.width;return[(t.left+t.width/2-m.left)/w,(t.top+t.height/2-m.top)/m.height]}");ok('e a vista dela acompanha',abs(c[0]-.5)<.06 and abs(c[1]-.5)<.06,c)
    # ---- nenhum: a personagem fica guardada, não é apagada
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond2:'marca'})");W(400);abre('Vazia');grupo('nenhum');vai();ok('nenhum: mapa sem tokens',nomes(G)=='',nomes(G));ok('nem para a jogadora',nomes(P)=='',nomes(P))
    ok('a personagem continua no banco',E(G,"foraDeCena().size")==1);G.reload();G.wait_for_timeout(2500);E(G,"abaDaSessao='mapa';desenhaMesa()");G.wait_for_timeout(1200);ok('e segue fora de cena depois de recarregar',nomes(G)=='' and E(G,"foraDeCena().size")==1,(nomes(G),E(G,"foraDeCena().size")))
    P.evaluate("async()=>{await window.__ev(\\"modulo('acoes')\\")}");E(P,"act.mpmeu()");W(900);ok('a jogadora não cria outro token por cima',nomes(P)=='' and E(P,"foraDeCena().size")==1,nomes(P))
    E(G,"abreJanela(cenasJanelaHTML())");G.wait_for_timeout(200);foto(G,'cena_fora');G.click('[data-a=trazdefora]');G.wait_for_timeout(900);ok('Trazer para o mapa devolve com tudo',nomes(G)=='Lia' and E(G,"MAPA.toks.get('tA').dados.cond2")=='marca',nomes(G));W(500);ok('volta também para a jogadora',nomes(P)=='Lia',nomes(P))
    # ---- todos, no centro; e o lugar guardado
    abre('Taverna');vai();ok('Taverna: lugar guardado e as criaturas da cena',pos(G,'tA')=='315,315' and nomes(G)=='Goblin,Lia,Orc',(pos(G,'tA'),nomes(G)))
    abre('Vazia');grupo('todos');onde('centro');vai();ok('todos no centro, cada um na sua casa',nomes(G)=='Goblin,Lia,Orc' and E(G,"new Set([...MAPA.toks.values()].map(t=>t.x+','+t.y)).size")==3 and G.locator('.chegada').count()==0,nomes(G))
    # ---- paredes da cena de destino
    E(G,"gravaObjeto({id:'muX',tipo:'muro',dados:{pts:[[770,0],[770,1050]]}})");W(300);G.evaluate("()=>window.__ev(\\"cenaSalva('Vazia',cenas().find(o=>o.dados.nome==='Vazia').id)\\")");W(800);E(G,"apagaObjetos(['muX'])");W(300)
    abre('Vazia');grupo('todos');onde('centro');vai();l=E(G,"[...MAPA.toks.values()].filter(t=>['tA'].includes(t.id)||t.nome).map(t=>t.x<770).join()");ok('ninguém chega do outro lado de uma parede',E(G,"muros().length")==1 and len(set(E(G,"viajantesTeste=[...MAPA.toks.values()].filter(t=>t.membro).map(t=>t.x<770).join()").split(',')))==1,l)
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
