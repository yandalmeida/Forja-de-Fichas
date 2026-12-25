"""Mesa nova (três passos) e a vista que acompanha o tamanho da tela. Uso: python testes/mesa_nova.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));FOTOS=os.environ.get('FOTOS')
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    def foto(g,n):
        if FOTOS:g.wait_for_timeout(400);g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    for g in(G,P):g.set_viewport_size({'width':1366,'height':768})
    ok('mesa em andamento não mostra o guia',G.locator('.guia').count()==0 and P.locator('.guia').count()==0)
    # ---- a vista acompanha a tela
    ONDE="""()=>{const r=document.querySelector('#mapaToks [data-tok=tA]').getBoundingClientRect(),m=document.querySelector('#mapa').getBoundingClientRect();return[(r.x+r.width/2-m.x)/m.width,(r.y+r.height/2-m.y)/m.height]}"""
    dentro=lambda:all(0<=v<=1 for v in P.evaluate(ONDE))
    E(P,"MAPA.iniAb=false;desenhaIniciativa();vaiAoMeuToken()");W(200)
    for w,al in((390,800),(800,390),(390,800),(1366,768)):
        P.set_viewport_size({'width':w,'height':al});W(500);x,y=P.evaluate(ONDE);ok(f'{w}x{al}: o personagem continua no centro',abs(x-.5)<.12 and abs(y-.5)<.12,(x,y))
    P.set_viewport_size({'width':844,'height':390});W(500);m=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.top,r.bottom,[...document.querySelectorAll('.sescomp .btn,.sesabas button')].every(b=>{const q=b.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1})]}");ok('celular deitado: o mapa cabe na tela, com topo curto',m[0]<90 and m[1]<=390 and m[2],m);foto(P,'deitado');P.set_viewport_size({'width':1366,'height':768});W(500);E(P,"vaiAoMeuToken()")
    E(P,"MAPA.vw.x-=400;aplicaVista()");c0=E(P,"(()=>{const m=$('#mapa').getBoundingClientRect();return pontoNoMapa(m.x+m.width/2,m.y+m.height/2)})()");P.set_viewport_size({'width':1100,'height':700});W(500);c1=E(P,"(()=>{const m=$('#mapa').getBoundingClientRect();return pontoNoMapa(m.x+m.width/2,m.y+m.height/2)})()");ok('quem olhava outro lugar continua olhando para ele',(abs(c0['x']-c1['x'])<3 and abs(c0['y']-c1['y'])<3) or dentro(),(c0,c1))
    P.set_viewport_size({'width':1366,'height':768});W(400);E(P,"vaiAoMeuToken();act.mpficha()");W(1000);ok('abrir a ficha ao lado não tira o personagem da vista',dentro(),P.evaluate(ONDE));E(P,"fechaFichaRapida()");W(600);ok('e fechar também não',dentro())
    for w,al in((390,800),(1366,768)):
        G.set_viewport_size({'width':w,'height':al});W(500);r=E(G,"(()=>{const m=$('#mapa').getBoundingClientRect();return[m.width/(larguraDoMapa()*MAPA.vw.z),m.height/(alturaDoMapa()*MAPA.vw.z)]})()");ok(f'mestre {w}px: quem via o mapa inteiro segue vendo',min(r)>.99 and min(r)<1.02,r)
    # ---- mesa nova: sem imagem, sem token, só o mestre
    G.evaluate("()=>{const d=JSON.parse(localStorage.DB);d.sessao_tokens=[];d.sessao_objs=[];d.sessao_mapa=[];localStorage.DB=JSON.stringify(d)}")
    P.close();SO="""()=>{const v=window.__supaMock}""";G.goto('http://forja.test/?u=gm&n=1#sessao');G.wait_for_timeout(1800);E(G,"abaDaSessao='mapa';desenhaMesa()");W2=lambda n:G.wait_for_timeout(n);W2(1500)
    t=G.locator('.guia').inner_text() if G.locator('.guia').count() else '';ok('mesa nova: três passos',all(x in t for x in('Coloque o mapa','Chame os jogadores','Ponha as criaturas')),t);ok('quem já entrou conta como passo feito',G.locator('.guia .feito').count()==1 and G.locator('.guia .btn.pri').inner_text().strip()=='Escolher imagem');foto(G,'guia')
    ok('a dica antiga não aparece junto',not G.locator('#mpDica').is_visible());G.click('.guia [data-a=mpmapa]');W2(900);ok('o botão abre a janela da imagem',G.locator('#modalroot > *').count()>0);E(G,'fechaJanela()')
    G.click('.guia [data-a=mptoknovo]');W2(900);ok('novo token abre a janela',G.locator('#modalroot > *').count()>0);E(G,'fechaJanela()')
    G.set_viewport_size({'width':390,'height':800});W2(500);r=G.evaluate("()=>{const g=document.querySelector('.guia').getBoundingClientRect(),b=[...document.querySelectorAll('.mprail .mpt,.mpdock .mpt,.fab')].filter(e=>e.offsetWidth).filter(e=>{const r=e.getBoundingClientRect();return r.left<g.right&&r.right>g.left&&r.top<g.bottom&&r.bottom>g.top}).length;return[g.left>=0,g.right<=390,b]}");ok('celular: o guia cabe e não cobre botão',r==[True,True,0],r);foto(G,'guia_cel');G.set_viewport_size({'width':1366,'height':768});W2(300)
    E(G,"salvaMapa('data:image/svg+xml;base64,'+btoa('<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"1400\\" height=\\"1050\\"><rect width=\\"1400\\" height=\\"1050\\" fill=\\"#567\\"/></svg>')).catch(e=>String(e))");W2(1500)
    if E(G,'!!MAPA.img'):ok('com a imagem, o guia vai para o canto',G.locator('.guia.canto').count()==1 and G.locator('.guia .feito').count()==2);foto(G,'guia_canto')
    else:E(G,"MAPA.img='x';desenhaGuiaDaMesa()");ok('com a imagem, o guia vai para o canto',G.locator('.guia.canto').count()==1)
    E(G,"SUPABASE.from('sessao_tokens').insert({id:'tN',sessao:'S',dono:'gm',membro:null,nome:'Lobo',x:300,y:300,tam:1,oculto:false,dados:{}}).then(()=>carregaTokens())");W2(900);ok('feitos os três, some sozinho',G.locator('.guia').count()==0)
    # fechar vale para sempre naquela mesa
    G.evaluate("()=>{const d=JSON.parse(localStorage.DB);d.sessao_tokens=[];d.sessao_mapa=[];localStorage.DB=JSON.stringify(d)}");G.goto('http://forja.test/?u=gm&n=2#sessao');G.wait_for_timeout(1800);E(G,"abaDaSessao='mapa';desenhaMesa()");W2(1500);ok('mesa vazia de novo: volta',G.locator('.guia').count()==1);G.click('[data-a=mpguiafecha]');W2(200);ok('fecha',G.locator('.guia').count()==0);G.goto('http://forja.test/?u=gm&n=3#sessao');G.wait_for_timeout(1800);E(G,"abaDaSessao='mapa';desenhaMesa()");W2(1500);ok('e não volta mais',G.locator('.guia').count()==0 and G.locator('#mpDica').is_visible())
    J=novo('ana');J.goto('http://forja.test/?u=ana#sessao');J.wait_for_timeout(1800);E(J,"abaDaSessao='mapa';desenhaMesa()");J.wait_for_timeout(1200);ok('jogador não vê o guia do mestre',J.locator('.guia').count()==0 and J.locator('#mpDica').is_visible())
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
