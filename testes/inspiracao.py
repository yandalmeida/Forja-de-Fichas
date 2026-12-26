"""A Inspiração é oferecida quando o teste falha (10-nucleo/093): ficha, salvaguarda, concentração, morte, ataque, disputas; 2014, 2024 e SW5e.
Uso: python testes/inspiracao.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));FOTOS=os.environ.get('FOTOS')
__file__=os.path.join(AQUI,'reacoes.py')
texto=open(__file__,encoding='utf8').read()
PREPARO=texto[:texto.index("    ok('mapa com 3 tokens nos dois'")]
# d20 combinados (window.__d): cada d20 tira o próximo da fila; sem fila, sai 10. Os outros dados saem 3
DADO='const sorteiaFace = quantos => {';assert DADO in open(os.path.join(os.path.dirname(AQUI),'index.html'),encoding='utf8').read()
PREPARO=PREPARO.replace("F=[0,0]","h=h.replace('"+DADO+"','"+DADO+" if(window.__d)return quantos===20?(window.__d.length?window.__d.shift():10):Math.min(3,quantos);')\nF=[0,0]",1)
CORPO='''
    def foto(n):
        if FOTOS:P.wait_for_timeout(300);P.screenshot(path=os.path.join(FOTOS,n+'.png'))
    P.evaluate('()=>{window.__d=[]}')
    dados=lambda *v:P.evaluate("v=>{window.__d=v}",list(v))
    def poe(sis='2024',insp=True,mais=''):
        P.evaluate("()=>document.activeElement&&document.activeElement.blur()")
        E(P,"(()=>{fechaJanela();$('#toast').classList.remove('show');modoDoD20=0;const f=minhaFicha();f.sis=%r;f.insp=%s;f.classes=[{c:'mago',n:5,sk:'',sub:''}];f.res={};f.rx={};f.reaM={};f.tal=[];f.defesa=[];f.conc='';f.morte={s:0,f:0};f.pv.atual=20;%s;salvaFicha(f);membrosDaMesa.find(m=>m.user_id==='ana').ficha=clone(f);abreFicha(f.id)})()"%(sis,'true' if insp else 'false',mais));W(250)
    insp=lambda:E(P,'!!minhaFicha().insp');total=lambda:P.locator('#toast .t').inner_text();aviso=lambda:P.locator('#toast').inner_text()
    botao=lambda:P.locator('#toast [data-a=inspusa]')
    # ---- testes da ficha: a CD só o mestre sabe
    b=E(P,"(poeModo('dnd'),calcula(minhaFicha()).sk.perc)")
    for sis,nome,depois in(('2024','Inspiração Heroica',6),('2014','Inspiração',8)):
        poe(sis);b=E(P,'calcula(minhaFicha()).sk.perc');dados(8);A_(P,'skr',v='perc');W(500);ok(sis+': perícia oferece a Inspiração',botao().count()==1 and nome in botao().get_attribute('title'),aviso());foto('insp_pericia_'+sis)
        dados(6);botao().click();W(500);ok(sis+(': rola de novo e vale o novo' if sis=='2024' else ': mais um d20, vale o maior'),total()==str(depois+b) and not insp() and botao().count()==0,(total(),b))
    poe('2024');dados(8);A_(P,'chk',v='int');ok('teste de atributo',botao().count()==1);dados(5);A_(P,'svr',v='des');ok('salvaguarda da ficha',botao().count()==1);dados(5);A_(P,'ini');ok('iniciativa',botao().count()==1)
    dados(20);A_(P,'chk',v='int');ok('20 natural não oferece',botao().count()==0);poe('2024',False);dados(2);A_(P,'chk',v='int');ok('sem Inspiração, nada muda',botao().count()==0)
    poe('2024',True,"f.reaM={'Inspiração Heroica':'n'}");dados(2);A_(P,'chk',v='int');ok('"Não oferecer" vale aqui também',botao().count()==0);ok('e a opção aparece nas reações da ficha',E(P,"reacaoLista(minhaFicha(),calcula(minhaFicha())).some(x=>x[0]==='Inspiração Heroica')"))
    b=E(P,'calcula(minhaFicha()).m.int')
    poe('2014');E(P,'modoDoD20=1');dados(4,7);A_(P,'chk',v='int');ok('2014 com vantagem: não soma outra',botao().count()==0);poe('2024');E(P,'modoDoD20=1');dados(4,7);A_(P,'chk',v='int');dados(5);botao().click();W(200);ok('2024 com vantagem: troca o pior dado',total()==str(7+b),total())
    poe('2024');E(P,'modoDoD20=-1');dados(4,9);A_(P,'chk',v='int');dados(15);botao().click();W(200);ok('2024 com desvantagem: ainda vale o menor',total()==str(9+b),total())
    # ---- salvaguarda pedida na mesa
    def salva(sis,d,novo,mais=''):
        poe(sis,True,mais);E(P,"act.svrola&&0");E(G,"pedeSalvaguarda({at:'sab',cd:15,nome:'Medo',alvos:['tA'],src:'tO'})");W(900);dados(*d);P.click('#svpm [data-a=svrola]');W(700);r=P.locator('#rev').inner_text() if P.locator('#rev').count() else '';foto('insp_salva_'+sis)
        if r:dados(novo);P.locator('#rev button',has_text='Inspiração').first.click();W(900)
        res=E(P,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='svr').map(o=>o.dados).slice(-1)[0]");E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>['sv','svr'].includes(o.tipo)).map(o=>o.id))");W(500);return r,res
    for sis,nome in(('2024','Inspiração Heroica'),('2014','Inspiração')):
        r,res=salva(sis,[2],19);ok(sis+': salvaguarda que falhou pergunta e o novo dado salva',nome in r and bool(res) and res['ok'] and res['n']==19 and not insp(),(r,res))
    r,res=salva('2014',[4],3);ok('2014: dado pior não piora',res['n']==4 and not res['ok'],res)
    # ---- concentração
    poe('2014',True,"f.conc='Bênção'");dados(2);E(P,'semConcentracaoRola(10,false);0');W(600);ok('concentração: pergunta antes de perder',P.locator('#rev').count()==1 and E(P,'minhaFicha().conc')=='Bênção');dados(18);P.locator('#rev button',has_text='Inspiração').click();W(600);ok('e mantém',E(P,'minhaFicha().conc')=='Bênção' and not insp() and 'manteve' in aviso(),aviso())
    poe('2014',True,"f.conc='Bênção'");dados(2);E(P,'semConcentracaoRola(10,false);0');W(600);P.click('#rev .reanao');W(500);ok('sem usar, perde e guarda a Inspiração',not E(P,'minhaFicha().conc') and insp())
    poe('2014',True,"f.conc='Bênção'");dados(18);E(P,'semConcentracaoRola(10,false);0');W(400);ok('passou: não pergunta nada',P.locator('#rev').count()==0 and E(P,'minhaFicha().conc')=='Bênção')
    # ---- morte
    poe('2024',True,'f.pv.atual=0');dados(1);E(P,'morteRola();0');W(600);ok('morte: pergunta antes de marcar a falha',P.locator('#rev').count()==1 and E(P,'minhaFicha().morte.f')==0);dados(20);P.locator('#rev button',has_text='Inspiração').click();W(600);ok('o 1 virou 20: acorda com 1 PV',E(P,'[minhaFicha().pv.atual,minhaFicha().morte.f]')==[1,0],aviso())
    # ---- ataque contra um alvo
    E(G,"[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false,eco:false}});0");W(600);A_(G,'iniini');W(600);ok('vez da jogadora',E(P,'ehMinhaVez()'))
    def ataca(sis,d,insp_=True):
        poe(sis,insp_,"f.dmgX={}");E(P,"MAPA.alvos=new Set(['tO']);0");dados(*d);A_(P,'atk',v='0');W(900);return P.locator('#modalroot').inner_text()
    r=ataca('2014',[3]);ok('ataque que errou oferece a Inspiração','Inspiração' in r and 'Errou' in r,r);foto('insp_ataque');dados(17);P.click('#modalroot [data-a=inspataque]');W(600);ok('rolou 17: acertou e libera o dano','ACERTOU' in aviso() and P.locator('#toast [data-a=dano]').count()==1 and not insp(),aviso())
    r=ataca('2024',[1]);ok('1 natural também',P.locator('#modalroot [data-a=inspataque]').count()==1,r);dados(20);P.click('#modalroot [data-a=inspataque]');W(600);ok('virou 20: crítico',E(P,'!!(danoEsperando&&danoEsperando.crit)') and 'ACERTOU' in aviso(),aviso())
    r=ataca('2024',[3]);dados(2);P.click('#modalroot [data-a=inspataque]');W(600);ok('novo dado ruim: errou, sem botão de dano','ERROU' in aviso() and P.locator('#toast [data-a=dano]').count()==0)
    ok('sem Inspiração, ataque errado não abre janela',ataca('2024',[3],False)=='');ok('ataque certo não pergunta',ataca('2024',[19])=='')
    E(P,"MAPA.alvos=new Set();0");poe('2024');dados(6);E(P,"MAPA.alvos=new Set();act.atk({dataset:{v:'0'}})");W(600)
    P.locator('#modalroot button',has_text='Rolar sem alvo').click();W(600);ok('ataque sem alvo: o botão vem no resultado',botao().count()==1,aviso());dados(19);botao().click();W(300);ok('e o dano continua disponível',P.locator('#toast [data-a=dano]').count()==1 and not insp(),aviso())
    # ---- esconder e soltar-se
    poe('2024');dados(2);E(P,"esconde(MAPA.toks.get('tA'));0");W(600);ok('esconder que falhou pergunta',P.locator('#rev').count()==1);dados(20);P.locator('#rev button',has_text='Inspiração').click();W(700);ok('e o novo dado esconde','Escondido' in aviso(),aviso())
    poe('2014');dados(10,2);E(P,"disputaResolve(MAPA.toks.get('tA'),MAPA.toks.get('tO'),'der');0");W(600);ok('derrubar (2014) que falhou pergunta',P.locator('#rev').count()==1)
    if P.locator('#rev').count():P.click('#rev .reanao');W(500)
    # ---- o mestre não gasta a Inspiração dos outros, nem monstro
    ok('rolagem de monstro não oferece nada',E(G,"(rolaD20('Orc · Teste',0,{}),$('#toast [data-a=inspusa]'))") is None)
    # ---- fora da mesa: morte e SW5e
    P.goto('http://forja.test/?u=ana&x=1#hub');P.wait_for_timeout(900);E(P,"localStorage.removeItem('forja.sessao');SESSAO=null;0");P.evaluate("()=>{window.__d=[]}")
    E(P,"(()=>{const f=fichas.fA;f.sis='2024';f.insp=true;f.pv.atual=0;f.morte={s:1,f:1};salvaFicha(f);abreFicha('fA')})()");W(500);dados(5);A_(P,'rmorte');W(400);f0=E(P,"fichas.fA.morte.f");ok('morte fora da mesa: marca a falha e oferece',f0==2 and botao().count()==1,(f0,aviso()));dados(14);botao().click();W(400);ok('com a Inspiração, a falha é desfeita e conta o sucesso',E(P,"[fichas.fA.morte.s,fichas.fA.morte.f,fichas.fA.insp]")==[2,1,False],E(P,"JSON.stringify(fichas.fA.morte)"))
    ok('SW5e usa a regra de 2014; Cyberpunk não tem Inspiração',E(P,"podeUsarInspiracao({sis:'2014',mundo:'sw5e',insp:true},0)&&!podeUsarInspiracao({sis:'cpr',insp:true},0)"))
    P.set_viewport_size({'width':360,'height':740});E(P,"(fichas.fA.insp=true,salvaFicha(fichas.fA),0)");dados(5);A_(P,'chk',v='int');W(500);ok('celular: o botão cabe',P.evaluate("()=>{const r=document.querySelector('#toast [data-a=inspusa]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<64}"),aviso());foto('insp_celular')
    ok('nenhum erro na página',not errs,errs[:3]);b=None
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
