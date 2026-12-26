"""Conversa e rolagens no mapa: aviso, contador, painel, envio, celular. Uso: python testes/mesa_conversa.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));FOTOS=os.environ.get('FOTOS')
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    for g in(G,P):g.set_viewport_size({'width':1366,'height':768})
    import datetime
    def grava(g,t,o):
        o={'sessao':'S','criada':datetime.datetime.now(datetime.timezone.utc).isoformat(),**o};g.evaluate("([t,o])=>{window.__o=o;window.__ev(`SUPABASE.from('${t}').insert(window.__o).then(()=>mandaParaMesa('novo',{t:'${t==='sessao_chat'?'chat':'rolagem'}'}))`)&&0}",[t,o])
    def fala(g,u,tx,**k):grava(g,'sessao_chat',{'user_id':u,'nick':u,'texto':tx,**k})
    def rola(g,u,lb,tot,**k):grava(g,'sessao_rolagens',{'user_id':u,'nick':u,'label':lb,'total':str(tot),'det':'1d20 (15) + 2','secreta':False,**k})
    W(5500)
    av=lambda g:g.locator('#mpAvisos .mpaviso').all_inner_texts();cont=lambda g:g.locator('.mprail .cvn').all_inner_texts()
    fala(P,'ana','cuidado com a porta');rola(P,'ana','Percepção',17,personagem='Lia');W(700)
    a=av(G);ok('mestre no mapa vê a mensagem e a rolagem',len(a)==2 and 'cuidado com a porta' in ' '.join(a) and 'Percepção' in ' '.join(a) and '17' in ' '.join(a),a);ok('e o contador no botão',cont(G)==['1'],cont(G));ok('quem mandou não recebe aviso',av(P)==[] and cont(P)==[],(av(P),cont(P)));foto(G,'conv_aviso')
    E(G,"desenhaMesa()");W(200);ok('o aviso continua se a tela for redesenhada',len(av(G))==2 and cont(G)==['1'],(av(G),cont(G)))
    for i in range(4):rola(P,'ana','Dano %d'%i,i+3);W(120)
    W(500);ok('no máximo três avisos de uma vez',len(av(G))==3,av(G))
    b0=G.locator('#mpAvisos .mpaviso').first.bounding_box();bi=G.locator('#mpIni').bounding_box();ok('avisos longe do painel de combate',b0['x']+b0['width']<bi['x'],(b0,bi))
    G.locator('#mpAvisos .mpaviso').first.click();W(400)
    tx=G.locator('#mpConvL').inner_text();ok('tocar no aviso abre a conversa com tudo, em ordem',tx.index('cuidado')<tx.index('Percepção')<tx.index('Dano 3'),tx[:200]);ok('abrir zera o contador e os avisos',cont(G)==[] and av(G)==[]);foto(G,'conv_painel')
    fala(P,'ana','<b>oi</b> mestre');W(600);ok('com a conversa aberta entra na lista, sem aviso',' oi' in ' '+G.locator('#mpConvL').inner_text() or '<b>oi</b>' in G.locator('#mpConvL').inner_text());ok('texto de fora não vira HTML',G.locator('#mpConvL .cb b:text-is("oi")').count()==0);ok('sem contador',cont(G)==[] and av(G)==[])
    G.fill('#mpConv .chatf input','escrevendo');rola(P,'ana','Furtividade',9);W(600);ok('o que se está escrevendo não some quando chega algo',G.input_value('#mpConv .chatf input')=='escrevendo')
    G.fill('#mpConv .chatf input','vejam a torre');G.press('#mpConv .chatf input','Enter');W(900);ok('mandar pelo mapa',G.locator('#mpConvL').inner_text().count('vejam a torre')==1 and G.input_value('#mpConv .chatf input')=='',G.locator('#mpConvL').inner_text()[-80:]);ok('a jogadora recebe no mapa','vejam a torre' in ' '.join(av(P)),av(P))
    G.click('#mpConv [data-a=mpconvfiltro][data-v=rol]');W(200);t2=G.locator('#mpConvL').inner_text();ok('filtro de rolagens','Percepção' in t2 and 'cuidado' not in t2);G.click('#mpConv [data-a=mpconvfiltro][data-v=msg]');W(200);t2=G.locator('#mpConvL').inner_text();ok('filtro de mensagens','Percepção' not in t2 and 'cuidado' in t2);G.click('#mpConv [data-a=mpconvfiltro][data-v=""]')
    # rolagem com detalhe comprido: o total fica numa linha só ("38", não "3" em cima de "8")
    G.click('#mpConv [data-a=mpconvfiltro][data-v=todos]') if G.locator('#mpConv [data-a=mpconvfiltro][data-v=todos]').count() else None
    rola(P,'ana','Dano · Machado Gélido (Cortante)',38,det='2d12[5,12] +6 cortante + 2d8[8,7] frio · 23 cortante + 15 frio');W(700)
    alto=G.evaluate("()=>{const t=[...document.querySelectorAll('#mpConvL .cvr .tot')].find(e=>e.textContent==='38');if(!t)return -1;return Math.round(t.getBoundingClientRect().height/parseFloat(getComputedStyle(t).lineHeight||24))}")
    ok('total de dois dígitos numa linha só, mesmo com detalhe comprido',alto==1,alto)
    G.click('#mpConv [aria-label="Fechar a conversa"]');W(200);ok('fecha',G.locator('#mpConv > *').count()==0)
    fala(P,'ana','só para o mestre',para='gm');W(600);ok('mensagem privada diz que é privada','só para você' in ' '.join(av(G)),av(G));W(7600);ok('o aviso some sozinho, o contador fica',av(G)==[] and cont(G)==['1'],(av(G),cont(G)))
    # outra aba da mesa: aviso comum; na aba Mesa, nada
    E(G,"act.sesaba({dataset:{v:'diario'}})");W(300);fala(P,'ana','no diário?');W(600);ok('na aba Diário o aviso também chega',G.evaluate("()=>{const e=document.querySelector('#sesAv');return e.className=='show'&&e.innerText.includes('no diário?')}"))
    E(G,"act.sesaba({dataset:{v:'mapa'}})");W(500);ok('e o contador espera no mapa',cont(G)==['2'],cont(G))
    E(G,"act.sesaba({dataset:{v:'mesa'}})");W(300);E(G,"act.sesaba({dataset:{v:'mapa'}})");W(500);ok('ver a aba Mesa zera o contador',cont(G)==[],cont(G))
    # celular
    P.set_viewport_size({'width':390,'height':800});E(P,"MAPA.iniAb=false;desenhaMesa()");W(700);fala(G,'gm','olhem o mapa');rola(G,'gm','Orc · Ataque',20,nat=20);W(700)
    ok('celular: avisos à vista e sem tapar a barra do combate',P.evaluate("()=>{const a=[...document.querySelectorAll('.mpaviso')].map(e=>e.getBoundingClientRect()),m=document.querySelector('#mpIni').getBoundingClientRect();return a.length==2&&a.every(r=>r.width>120&&r.bottom<=m.top&&r.left>=0&&r.right<=innerWidth)}"));foto(P,'conv_cel_aviso')
    ok('celular: botão da conversa sempre à vista, com 44 px',P.evaluate("()=>{const r=document.querySelector('.mprail [data-a=mpconversa]').getBoundingClientRect();return r.width>=44&&r.height>=44}"));P.click('.mprail [data-a=mpconversa]');W(400);foto(P,'conv_cel');b1=P.locator('#mpConv').bounding_box();ok('celular: a conversa vira gaveta',b1['x']>=0 and b1['x']+b1['width']<=390 and b1['y']+b1['height']<=800 and not P.locator('#mpIni').is_visible(),b1);P.click('#mpConv [aria-label="Fechar a conversa"]');W(300);ok('celular: fechar devolve o combate',P.locator('#mpIni').is_visible())
    V=novo('gm');V.goto('http://forja.test/?u=gm#tv');V.wait_for_timeout(2200);ok('TV sem conversa nem avisos',V.locator('.mpaviso:visible,#mpConv>*:visible,.mprail:visible').count()==0);V.close()
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
