"""Contas da ficha de Cyberpunk RED (testes pequenos): PV, Gravemente Ferido, Humanidade e EMP, penalidade de armadura, ferimentos,
lesões críticas, efeitos que passam, bases de perícia, d10 que explode e implode, dano contra a armadura e DV por alcance.
Uso: python testes/calculos_cpr.py

Como acrescentar um caso: C({...}) muda só o que importa em f.cp (atributos 6, sem armadura nem cyberware) e devolve o cpCalcula.
Os valores esperados vêm da regra, não do código: use para provar que uma função reescrita dá o mesmo resultado."""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

BASE='''window.__cp=(cp,pv)=>{const at={int:6,ref:6,des:6,tec:6,cool:6,fvo:6,sor:6,mov:6,tco:6,emp:6,...(cp.at||{})};
  const f=arrumaFicha({id:'t',sis:'cpr',nome:'Teste',cp:{papel:'solo',hab:4,...cp,at}});if(pv!=null)f.pv.atual=pv;return f};'''

with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); erros=[]
    g.on('pageerror',lambda e:erros.append(str(e)))
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0]=='http://forja.test/' else r.abort())
    g.goto('http://forja.test/'); g.wait_for_function('!!window.cyberpunkCarregada')
    J=lambda s,*a:g.evaluate('([s,a])=>JSON.parse(JSON.stringify(window.__ev(s)(...a)))',[s,list(a)])
    g.evaluate('s=>window.__ev(s)',BASE)
    C=lambda cp,pv=None:J('(cp,pv)=>cpCalcula(__cp(cp,pv))',cp,pv)

    # PV = 10 + 5 × média de TCO e FVO, arredondada para cima; Gravemente Ferido na metade, para cima; Resistência à Morte = TCO
    for tco,fvo,pv,gf in [(6,6,40,20),(6,7,45,23),(5,5,35,18),(8,8,50,25),(2,2,20,10),(3,8,40,20)]:
        c=C({'at':{'tco':tco,'fvo':fvo}}); ok(f'TCO {tco} e FVO {fvo}: PV {pv}, Gravemente Ferido {gf}, Resistência à Morte {tco}',(c['pv'],c['gf'],c['rm'])==(pv,gf,tco),(c['pv'],c['gf'],c['rm']))

    # Humanidade = EMP × 10 menos o cyberware; a EMP da ficha acompanha (dezena da Humanidade) e nunca passa da original
    c=C({}); ok('EMP 6 sem cyberware: Humanidade 60 e EMP 6',(c['hum'],c['emp'])==(60,6),c)
    c=C({'cyber':[{'n':'Peça A','hum':7,'fx':1},{'n':'Peça B','hum':7,'fx':1}]}); ok('14 de Humanidade perdida: 46 e EMP 4',(c['hum'],c['emp'])==(46,4),(c['hum'],c['emp']))
    c=C({'humOutro':65}); ok('Humanidade negativa deixa a EMP em 0',(c['hum'],c['emp'])==(-5,0),(c['hum'],c['emp']))
    c=C({'humOutro':-10}); ok('Humanidade a mais não passa da EMP original',c['emp']==6,c['emp'])

    # armadura: a pior penalidade entre cabeça e corpo sai de REF, DES e MOV, e de mais nada
    armas=J("()=>CPR.ARMAD.map(a=>[a[0],a[3]])"); leve=[k for k,v in armas if v==0][0]; media=[k for k,v in armas if v==-2][0]; pesada=[k for k,v in armas if v==-4][0]
    arm=lambda **k:{'armad':{q:{'k':v} for q,v in k.items()}}
    c=C(arm(corpo=leve)); ok('armadura leve não atrapalha',(c['pen'],c['at']['ref'])==(0,6),c['at'])
    c=C(arm(corpo=media)); ok('armadura de −2: REF, DES e MOV 4; TEC continua 6',[c['at'][k] for k in('ref','des','mov','tec')]==[4,4,4,6],c['at'])
    c=C(arm(corpo=pesada,cabeca=media)); ok('duas armaduras: vale só a pior (−4)',(c['pen'],c['at']['ref'])==(-4,2),c['at'])
    c=C({'at':{'ref':3},**arm(corpo=pesada)}); ok('a penalidade não deixa o atributo negativo',c['at']['ref']==0,c['at'])

    # ferimentos: −2 em tudo quando grave; −4 e MOV −6 (mínimo 1) quando mortal
    for pv,est,mod,mov in [(40,'',0,6),(39,'leve',0,6),(21,'leve',0,6),(20,'grave',-2,6),(1,'grave',-2,6),(0,'mortal',-4,1)]:
        c=C({},pv); ok(f'{pv} de 40 PV: {est or "inteiro"}, {mod} em tudo, MOV {mov}',(c['ferido'],c['mod'],c['at']['mov'])==(est,mod,mov),(c['ferido'],c['mod'],c['at']['mov']))
    c=C({'at':{'mov':8}},0); ok('mortalmente ferido com MOV 8 anda 2',c['at']['mov']==2,c['at'])

    # lesões críticas
    c=C({'crit':[{'n':'Perna Quebrada'}]}); ok('Perna Quebrada: MOV −4',c['at']['mov']==2,c['at'])
    c=C({'crit':[{'n':'Perna Desmembrada'}]}); ok('Perna Desmembrada: MOV no mínimo 1 e sem esquiva',c['at']['mov']==1 and bool(c['lz']['semEsq']),c)
    c=C({'crit':[{'n':'Concussão'},{'n':'Lesão Cerebral'}]},20); ok('duas lesões de −2 somam com Gravemente Ferido (−6)',c['mod']==-6,c['mod'])

    # efeitos que passam: baixam o atributo (mínimo 1) até a hora marcada; mod soma em tudo
    c=C({'efx':[{'n':'Liche','at':{'int':-2,'ref':-9}}]}); ok('efeito baixa INT para 4 e REF só até 1',(c['at']['int'],c['at']['ref'])==(4,1),c['at'])
    c=C({'efx':[{'n':'Vencido','at':{'int':-2},'ate':1}]}); ok('efeito vencido não conta',c['at']['int']==6,c['at'])
    c=C({'efx':[{'n':'Agarrando','mod':-2}]}); ok('agarrando: −2 em tudo',c['mod']==-2,c['mod'])

    # a conta não estraga a ficha
    ok('cpCalcula não muda os atributos guardados',J("()=>{const f=__cp({efx:[{n:'x',at:{int:-2}}]},0);const a=JSON.stringify(f.cp);cpCalcula(f);return JSON.stringify(f.cp)===a}"))

    # d10: 10 soma mais um d10, 1 tira um d10, uma vez só
    R=lambda dados,base=0,sem=False:J("(d,b,s)=>{const L=[...d];return cpRolaDado(b,()=>(L.shift()-1)/10+0.01,s)}",dados,base,sem)
    for d,t in [([5],15),([10,4],24),([10,10],30),([1,6],5),([1,1],10)]:
        r=R(d,10); ok(f'd10 {d} com base 10 = {t}',r['total']==t and len(r['d'])==len(d),r)
    r=R([1,6],10,True); ok('sem implodir (Solo): 1 fica 1',r['total']==11 and not r['implode'],r)

    # base da perícia = atributo já com penalidades + nível
    ok('base de Evasão: DES 6 + nível 4 = 10',J("()=>cpBaseDaPericia(__cp({per:{evasao:4}}),'evasao')")==10)
    ok('a base usa a DES com a penalidade da armadura',J("k=>cpBaseDaPericia(__cp({per:{evasao:4},armad:{corpo:{k}}}),'evasao')",media)==8)

    # dano contra a armadura: passa o que sobra do PB; quando passa, ela perde 1; cabeça dobra; arma branca usa metade do PB para cima
    P=lambda pb,v,**q:J("(pb,v,q)=>{const r=cpPassa(pb,v,q);return [r.pass,r.abl]}",pb,v,q)
    ok('15 contra PB 11: passam 4 e a armadura perde 1',P(11,15)==[4,1],P(11,15))
    ok('11 contra PB 11: nada passa e a armadura fica inteira',P(11,11)==[0,0],P(11,11))
    ok('na cabeça o que passa dobra',P(11,15,loc='cabeca')==[8,1],P(11,15,loc='cabeca'))
    ok('arma branca: PB 11 vale 6',P(11,15,meio=True)[0]==9,P(11,15,meio=True))

    # DV por alcance (pistola: 13 até 6 m, 15 até 12 m, 20 até 25 m)
    D=lambda tp,m:J("(t,m)=>cpDvDoAlcance(t,m)",tp,m)
    ok('pistola: DV 13 a 6 m, 15 a 7 m e 20 a 25 m',[D('pistola',m) for m in(6,7,25)]==[13,15,20],[D('pistola',m) for m in(6,7,25)])
    ok('sem erros na página',not erros,erros[:3]); b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
