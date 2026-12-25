"""Quem pode mover o quê: só o dono e o mestre; empurrão de talento vale; aviso forjado é desmentido pelo banco. Uso: python testes/mesa_permissoes.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo é o de mesa.py, com mais uma jogadora (Bia) e o token dela
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
PREPARO=PREPARO.replace("{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}]","{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'bia','nick':'bia','ficha_id':None,'sessao':'S'}]").replace("T('tO','Orc',385,315","T('tB','Bia',525,525,dono='bia',membro='bia'),T('tO','Orc',385,315").replace("mapa com 3 tokens","mapa com 4 tokens").replace("MAPA.toks.size')==3","MAPA.toks.size')==4")
CORPO='''
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false}})");B=novo('bia');B.goto('http://forja.test/?u=bia#sessao');B.wait_for_timeout(1800);E(B,"abaDaSessao='mapa';MAPA.iniAb=false;desenhaMesa()");B.wait_for_timeout(1500)
    pos=lambda g,i:E(g,"(()=>{const t=MAPA.toks.get('%s');return Math.round(t.x)+','+Math.round(t.y)})()"%i)
    banco=lambda i:B.evaluate("i=>{const t=JSON.parse(localStorage.DB).sessao_tokens.find(x=>x.id===i);return Math.round(t.x)+','+Math.round(t.y)}",i)
    todos=lambda i:[pos(B,i),pos(P,i),pos(G,i),banco(i)]
    def arrasta(i,dx=0,dy=130):
        q=B.locator('#mapaToks [data-tok="%s"]'%i).bounding_box();x=q['x']+q['width']/2;y=q['y']+q['height']/2;B.mouse.move(x,y);B.mouse.down();B.mouse.move(x+dx,y+dy,steps=6);B.mouse.up();B.wait_for_timeout(900)
    # ---- mover
    arrasta('tB');r=todos('tB');ok('move o próprio token, e todos veem',r[0]!='525,525' and len(set(r))==1,r);E(B,"act.mpirmeu()");B.wait_for_timeout(200)
    for i,n,p0 in(('tA','da outra jogadora','315,315'),('tO','do mestre','385,315')):
        arrasta(i);r=todos(i);ok('não move o token '+n,set(r)=={p0},r);E(B,"act.mpirmeu()");B.wait_for_timeout(200)
    E(B,"gravaMovimento(Object.assign(MAPA.toks.get('tA'),{x:805,y:805}))");W(700);ok('nem por dentro do código: os outros nem veem',pos(P,'tA')=='315,315' and pos(G,'tA')=='315,315' and banco('tA')=='315,315',todos('tA'));E(B,"carregaTokens()");W(500)
    E(B,"tokenApagar(['tA'])");W(700);ok('nem apaga',E(P,"MAPA.toks.has('tA')") and banco('tA')=='315,315')
    # ---- empurrão de talento (Investida, Esmagador) num alvo que não é dela
    E(B,"empurra(MAPA.toks.get('tO'),'tB',3)");W(2500);r=todos('tO');ok('empurrar a criatura do mestre vale para todos',len(set(r))==1 and r[0]!='385,315',r);W(4500);r2=todos('tO');ok('e não volta depois',r2==r,r2)
    a=pos(P,'tA');E(B,"empurra(MAPA.toks.get('tA'),'tB',1.5)");W(2500);r=todos('tA');ok('empurrar outra jogadora também',len(set(r))==1 and r[0]!=a,(a,r))
    # ---- aviso forjado, sem gravação no banco
    a=banco('tA');E(B,"mandaParaMesa('mv',{id:'tA',x:945,y:945})");W(5500);ok('aviso forjado: em segundos volta ao lugar',pos(P,'tA')==a and pos(G,'tA')==a,todos('tA'))
    E(B,"mandaParaMesa('mv',{id:'tA',x:945,y:945})");W(500);ok('os avisos seguintes sobre ele são ignorados',pos(P,'tA')==a and pos(G,'tA')==a,todos('tA'))
    E(B,"mandaParaMesa('dd',{id:'tO',p:{hp:1},rm:[],d:{}})");W(5500);ok('PV forjado também é desmentido',E(P,"MAPA.toks.get('tO').dados.hp")==60 and E(G,"MAPA.toks.get('tO').dados.hp")==60,E(P,"MAPA.toks.get('tO').dados.hp"))
    # ---- quem é de verdade continua valendo, na hora
    E(P,"gravaMovimento(Object.assign(MAPA.toks.get('tA'),{x:595,y:315}))");W(700);r=todos('tA');ok('a dona move e volta a confiança',set(r)=={'595,315'},r)
    # arrastar devagar, parando no meio: não pode voltar enquanto a pessoa segura
    q=P.evaluate("()=>{const r=document.querySelector('#mapaToks [data-tok=tA]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}");P.mouse.move(*q);P.mouse.down();P.mouse.move(q[0],q[1]+120,steps=4);W(2000);meio=pos(G,'tA');P.mouse.move(q[0],q[1]+160,steps=4);P.mouse.up();W(900);r=todos('tA');ok('arrastar com pausa: acompanha e termina igual para todos',meio!='595,315' and len(set(r))==1,(meio,r))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
