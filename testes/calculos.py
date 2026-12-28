"""Contas da ficha de D&D (testes pequenos): bônus de proficiência, PV, CA, salvaguardas, perícias, iniciativa, percepção passiva
e espaços de magia, nas regras de 2014 e de 2024. Abre o site uma vez só e confere dezenas de contas em segundos.
Uso: python testes/calculos.py

Como acrescentar um caso: escreva a ficha com fichaAberta({...}) (só o que importa; o resto vem de uma ficha vazia) e compare um campo
de calcula(f): m (modificadores), pb, pv, ca, ini, pas, sv{for,des...}, sk{perc,furt...}, slots [espaços por nível], pact {q,lv}.
Use este teste para provar que uma função reescrita continua dando o mesmo resultado."""
import os,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

# Ficha vazia: humano sem antecedente, sem armadura, sem talentos, atributos 10. Cada caso muda só o que precisa.
BASE='''window.__F=o=>{exemplo();const f=clone(Object.values(fichas)[0]);
  Object.assign(f,{especie:'humano',bg:'',feats:[],tl:[],magias:[],inv:[],saves:{},skills:{},armadura:'',escudo:false,caBonus:0,
    defesa:[],defArm:'',defEsc:'',itens:[],equipAuto:[],attr:{for:10,des:10,con:10,int:10,sab:10,car:10},sis:'2024'},o);
  return calcula(arrumaFicha(f))};'''

with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); erros=[]
    g.on('pageerror',lambda e:erros.append(str(e)))
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0]=='http://forja.test/' else r.abort())
    g.goto('http://forja.test/'); g.wait_for_timeout(400)
    g.evaluate('s=>window.__ev(s)',BASE)
    def C(o): return g.evaluate('o=>{const c=window.__F(o);return JSON.parse(JSON.stringify({m:c.m,pb:c.pb,pv:c.pv,ca:c.ca,ini:c.ini,pas:c.pas,sv:c.sv,sk:c.sk,slots:c.slots,pact:c.pact,swp:c.swp}))}',o)
    cl=lambda c,n,**k:dict(c=c,n=n,sk=k.get('sk',''),sub=k.get('sub',''))

    # bônus de proficiência pelo nível total
    for n,pb in [(1,2),(4,2),(5,3),(8,3),(9,4),(13,5),(17,6),(20,6)]:
        c=C({'classes':[cl('guerreiro',n)]}); ok(f'proficiência no nível {n} = +{pb}',c['pb']==pb,c['pb'])

    # modificadores de atributo
    c=C({'classes':[cl('guerreiro',1)],'attr':{'for':8,'des':9,'con':12,'int':15,'sab':18,'car':20}})
    ok('modificadores (8→-1, 9→-1, 12→+1, 15→+2, 18→+4, 20→+5)',c['m']=={'for':-1,'des':-1,'con':1,'int':2,'sab':4,'car':5},c['m'])

    # PV pela média fixa: máximo no 1º nível, depois a média arredondada para cima, + CON por nível
    c=C({'classes':[cl('guerreiro',5)],'attr':{'for':10,'des':10,'con':14,'int':10,'sab':10,'car':10}})
    ok('PV guerreiro 5 com CON 14 = 44',c['pv']==44,c['pv'])
    c=C({'classes':[cl('mago',3)],'attr':{'for':10,'des':10,'con':12,'int':10,'sab':10,'car':10}})
    ok('PV mago 3 com CON 12 = 17',c['pv']==17,c['pv'])
    c=C({'classes':[cl('barbaro',1),cl('mago',2)],'attr':{'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10}})
    ok('PV bárbaro 1 / mago 2 = 12 + 4 + 4 = 20',c['pv']==20,c['pv'])

    # CA sem armadura e com Defesa sem Armadura
    c=C({'classes':[cl('guerreiro',1)],'attr':{'for':10,'des':14,'con':10,'int':10,'sab':10,'car':10}})
    ok('CA sem armadura = 10 + DES (12)',c['ca']==12,c['ca'])
    c=C({'classes':[cl('monge',3)],'attr':{'for':10,'des':16,'con':10,'int':10,'sab':14,'car':10}})
    ok('CA monge = 10 + DES + SAB (15)',c['ca']==15,c['ca'])
    c=C({'classes':[cl('barbaro',3)],'attr':{'for':10,'des':14,'con':16,'int':10,'sab':10,'car':10}})
    ok('CA bárbaro = 10 + DES + CON (15)',c['ca']==15,c['ca'])

    # salvaguardas: as proficiências ficam em f.saves (o assistente marca as da classe inicial)
    c=C({'classes':[cl('guerreiro',5)],'saves':{'for':1,'con':1},'attr':{'for':16,'des':10,'con':14,'int':10,'sab':12,'car':10}})
    ok('salvaguardas do guerreiro 5 (FOR +6, CON +5, SAB +1)',(c['sv']['for'],c['sv']['con'],c['sv']['sab'])==(6,5,1),c['sv'])

    # iniciativa, perícias e percepção passiva
    c=C({'classes':[cl('ladino',1)],'attr':{'for':10,'des':16,'con':10,'int':10,'sab':14,'car':10},'skills':{'perc':1,'furt':2}})
    ok('iniciativa = DES (+3)',c['ini']==3,c['ini'])
    ok('Percepção proficiente = SAB + 2 (+4)',c['sk']['perc']==4,c['sk']['perc'])
    ok('Furtividade com especialização = DES + 4 (+7)',c['sk']['furt']==7,c['sk']['furt'])
    ok('Percepção passiva = 10 + Percepção (14)',c['pas']==14,c['pas'])

    # espaços de magia
    c=C({'classes':[cl('mago',5)]});ok('mago 5: espaços 4/3/2',c['slots'][:3]==[4,3,2],c['slots'])
    c=C({'classes':[cl('mago',20)]});ok('mago 20: espaços 4/3/3/3/3/2/2/1/1',c['slots'][:9]==[4,3,3,3,3,2,2,1,1],c['slots'])
    c=C({'classes':[cl('paladino',2)]});ok('paladino 2 (2024): 2 espaços de 1º',c['slots'][:1]==[2],c['slots'])
    c=C({'classes':[cl('bruxo',5)]});ok('bruxo 5: 2 espaços de pacto de 3º nível',c['pact']=={'q':2,'lv':3},c['pact'])
    # multiclasse: meio-conjuradores contam metade (2024 arredonda para cima, 2014 para baixo)
    c=C({'classes':[cl('paladino',5),cl('feiticeiro',3)],'sis':'2024'})
    ok('paladino 5 / feiticeiro 3 em 2024 (nível 6): 4/3/3',c['slots'][:3]==[4,3,3],c['slots'])
    c=C({'classes':[cl('paladino',5),cl('feiticeiro',3)],'sis':'2014'})
    ok('paladino 5 / feiticeiro 3 em 2014 (nível 5): 4/3/2',c['slots'][:3]==[4,3,2] and len([x for x in c['slots'] if x])==3,c['slots'])

    # mais contas de D&D (protegem a ficha antes de reescrever os cálculos)
    d16={'for':16,'des':16,'con':14,'int':10,'sab':12,'car':8}
    arm=lambda k:{'defesa':[{'id':'a','t':'armadura','k':k,'n':k,'bonus':0}],'defArm':'a'}
    c=C({'classes':[cl('guerreiro',1)],'attr':d16,**arm('couro')})
    ok('CA couro (leve 11) + DES +3 = 14',c['ca']==14,c['ca'])
    c=C({'classes':[cl('guerreiro',1)],'attr':d16,**arm('meia')})
    ok('CA meia-armadura (média 15) + DES limitada a +2 = 17',c['ca']==17,c['ca'])
    c=C({'classes':[cl('guerreiro',1)],'attr':d16,**arm('placas')})
    ok('CA placas (pesada 18) ignora a DES',c['ca']==18,c['ca'])
    esc={'defesa':[{'id':'a','t':'armadura','k':'couro','n':'Couro','bonus':0},{'id':'e','t':'escudo','n':'Escudo','base':2,'bonus':0}],'defArm':'a','defEsc':'e'}
    c=C({'classes':[cl('guerreiro',1)],'attr':d16,**esc})
    ok('CA couro + escudo = 16',c['ca']==16,c['ca'])
    c=C({'classes':[cl('guerreiro',1)],'attr':d16})
    ok('salvaguarda sem proficiência = modificador (DES +3)',c['sv']['des']==3,c['sv'])
    ok('perícia sem proficiência = modificador (Atletismo +3)',c['sk']['atle']==3,c['sk'].get('atle'))
    ok('Percepção passiva sem proficiência = 10 + SAB (11)',c['pas']==11,c['pas'])
    ok('PV guerreiro 1 com CON 14 = 12',c['pv']==12,c['pv'])
    c=C({'classes':[cl('guerreiro',1)],'attr':{'for':10,'des':8,'con':10,'int':10,'sab':10,'car':10}})
    ok('iniciativa com DES 8 = -1',c['ini']==-1,c['ini'])
    c=C({'classes':[cl('barbaro',5)],'attr':{'for':10,'des':10,'con':14,'int':10,'sab':10,'car':10}})
    ok('PV bárbaro 5 com CON 14 = 14 + 4 × 9 = 50',c['pv']==50,c['pv'])
    c=C({'classes':[cl('guerreiro',3),cl('mago',2)]})
    ok('multiclasse guerreiro 3 / mago 2: proficiência pelo nível total (+3)',c['pb']==3,c['pb'])
    for classe,n,esp in [('clerigo',1,[2]),('bardo',3,[4,2]),('druida',9,[4,3,3,3,1]),('feiticeiro',1,[2])]:
        c=C({'classes':[cl(classe,n)]}); ok(f'{classe} {n}: espaços {"/".join(map(str,esp))}',c['slots'][:len(esp)]==esp and not any(c['slots'][len(esp):]),c['slots'])
    c=C({'classes':[cl('patrulheiro',1)],'sis':'2014'})
    ok('patrulheiro 1 em 2014: ainda sem espaços',not any(c['slots'] or []),c['slots'])
    c=C({'classes':[cl('bruxo',11)]});ok('bruxo 11: 3 espaços de pacto de 5º nível',c['pact']=={'q':3,'lv':5},c['pact'])
    c=C({'classes':[cl('bruxo',1)]});ok('bruxo 1: 1 espaço de pacto de 1º nível',c['pact']=={'q':1,'lv':1},c['pact'])
    c=C({'classes':[cl('mago',1)],'attr':{'for':10,'des':10,'con':8,'int':10,'sab':10,'car':10}})
    ok('PV mago 1 com CON 8 = 5 (o dado inteiro menos 1)',c['pv']==5,c['pv'])
    c=C({'classes':[cl('ladino',4)],'attr':{'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10},'saves':{'des':1,'int':1}})
    ok('salvaguarda proficiente no nível 4 = mod + 2 (INT +2)',c['sv']['int']==2,c['sv'])
    c=C({'classes':[cl('clerigo',5)],'attr':{'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10}})
    ok('clérigo 5: espaços 4/3/2 e nada de pacto',c['slots'][:3]==[4,3,2] and not (c['pact'] or {}).get('q'),[c['slots'],c['pact']])
    c=C({'classes':[cl('guerreiro',10)],'attr':{'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10}})
    ok('guerreiro 10 com CON 10: 10 + 9 × 6 = 64 PV',c['pv']==64,c['pv'])

    # SW5e: motor do D&D (regras de 2014) com o conteúdo do SW5e
    sw=lambda o:{'mundo':'sw5e','sis':'2014','packs':['sw5e'],'especie':'human',**o}
    c=C(sw({'classes':[cl('sw_guardiao',5)],'attr':{'for':10,'des':10,'con':14,'int':10,'sab':10,'car':10}}))
    ok('SW5e: PV do Guardião 5 com CON 14 = 10 + 2 + 4 × (6 + 2) = 44',c['pv']==44,c['pv'])
    c=C(sw({'classes':[cl('sw_consular',3)],'attr':{'for':10,'des':10,'con':12,'int':10,'sab':10,'car':10}}))
    ok('SW5e: PV do Consular 3 (d6) com CON 12 = 17',c['pv']==17,c['pv'])
    c=C(sw({'classes':[cl('sw_berserker',1)],'attr':{'for':10,'des':10,'con':10,'int':16,'sab':14,'car':10},'skills':{'reli':1,'arca':1}}))
    ok('SW5e: Pilotagem usa INT (+3 +2 = +5)',c['sk']['reli']==5,c['sk']['reli'])
    ok('SW5e: Tecnologia usa INT (+3 +2 = +5)',c['sk']['arca']==5,c['sk']['arca'])
    ok('D&D: Religião continua com INT (+3)',C({'classes':[cl('clerigo',1)],'attr':{'for':10,'des':10,'con':10,'int':16,'sab':14,'car':10}})['sk']['reli']==3)
    ok('SW5e: Guerreiro tem aumentos de atributo também no 6º e 14º nível',g.evaluate("()=>window.__ev(`[6,14].every(n=>REGRAS_DND.asiEm('sw_guerreiro',n,'2014'))&&!REGRAS_DND.asiEm('sw_guardiao',6,'2014')`)"))
    c=C(sw({'classes':[cl('sw_guerreiro',5)],'attr':{'for':10,'des':10,'con':12,'int':10,'sab':10,'car':10},'tl':[{'k':'sw5e_durable','n':'Durável'}]}))
    ok('SW5e: talento Durável soma +2 PV por nível (39 + 10 = 49)',c['pv']==49,c['pv'])
    c=C(sw({'classes':[cl('sw_guerreiro',1)],'tl':[{'k':'sw5e_observant','n':'Observador'}]}))
    ok('SW5e: talento Observador soma +5 na Percepção passiva (15)',c['pas']==15,c['pas'])
    c=C(sw({'especie':'wookiee','classes':[cl('sw_guerreiro',1)],'attr':{'for':10,'des':14,'con':10,'int':10,'sab':10,'car':10}}))
    ok('SW5e: Wookiee sem armadura tem CA 13 + DES (15)',c['ca']==15,c['ca'])
    d16={'for':10,'des':16,'con':10,'int':10,'sab':10,'car':10}
    c=C(sw({'classes':[cl('sw_guerreiro',1)],'attr':d16,'defesa':[{'id':'a','t':'armadura','k':'sw_weave_armor','n':'x','bonus':0}],'defArm':'a'}))
    ok('SW5e: armadura trançada (média 14) com DES +3 dá CA 16',c['ca']==16,c['ca'])
    c=C(sw({'classes':[cl('sw_guerreiro',1)],'attr':d16,'defesa':[{'id':'a','t':'armadura','k':'sw_combat_suit','n':'x','bonus':0}],'defArm':'a'}))
    ok('SW5e: traje de combate (leve 11) com DES +3 dá CA 14',c['ca']==14,c['ca'])
    c=C(sw({'classes':[cl('sw_guerreiro',1)],'attr':d16,'defesa':[{'id':'a','t':'armadura','k':'sw_assault_armor','n':'x','bonus':0}],'defArm':'a'}))
    ok('SW5e: armadura de assalto (pesada 17) ignora a DES',c['ca']==17,c['ca'])
    c=C(sw({'classes':[cl('sw_guerreiro',5)],'attr':{'for':10,'des':14,'con':10,'int':10,'sab':10,'car':10},'tl':[{'k':'sw5e_alert','n':'Alerta'}]}))
    ok('SW5e: Alerta soma a proficiência na iniciativa (+2 +3 = +5)',c['ini']==5,c['ini'])
    # SW5e: pontos de Força e de Tecnologia (tabelas oficiais do SW5e)
    at10={'for':10,'des':10,'con':10,'int':14,'sab':14,'car':10}
    P=C(sw({'classes':[cl('sw_consular',5)],'attr':at10}))['swp']['forca']
    ok('SW5e: Consular 5 tem 4 × 5 + SAB = 22 pontos de Força, círculo máximo 3º, 17 conhecidos',(P['max'],P['circuloMax'],P['conhecidos'])==(22,3,17),P)
    P=C(sw({'classes':[cl('sw_guardiao',5)],'attr':at10}))['swp']['forca']
    ok('SW5e: Guardião 5 tem 2 × 5 + SAB = 12 pontos, círculo máximo 2º',(P['max'],P['circuloMax'])==(12,2),P)
    P=C(sw({'classes':[cl('sw_sentinela',1)],'attr':at10}))['swp']['forca']
    ok('SW5e: Sentinela 1 tem 3 + SAB = 5 pontos, círculo 1º',(P['max'],P['circuloMax'])==(5,1),P)
    P=C(sw({'classes':[cl('sw_engenheiro',3)],'attr':at10}))['swp']['tec']
    ok('SW5e: Engenheiro 3 tem 2 × 3 + INT = 8 pontos de Tecnologia, círculo 2º',(P['max'],P['circuloMax'])==(8,2),P)
    ok('SW5e: Batedor 1 ainda não conjura; no 2º tem 2 + INT = 4 pontos',not C(sw({'classes':[cl('sw_batedor',1)],'attr':at10}))['swp'].get('tec') and C(sw({'classes':[cl('sw_batedor',2)],'attr':at10}))['swp']['tec']['max']==4)
    P=C(sw({'classes':[cl('sw_consular',3),cl('sw_guardiao',2)],'attr':at10}))['swp']['forca']
    ok('SW5e: multiclasse Consular 3 / Guardião 2: 12 + 4 + SAB = 18 pontos, círculo 2º',(P['max'],P['circuloMax'])==(18,2),P)
    ok('SW5e: Berserker comum não conjura',not C(sw({'classes':[cl('sw_berserker',5)],'attr':at10}))['swp'])
    ok('D&D: ficha de D&D não tem pontos do SW5e',C({'classes':[cl('mago',5)]})['swp'] is None)
    # talentos escritos só em texto: só a versão da edição da ficha, uma vez (antes somava Alerta de 2024 + 2014 + SW5e)
    ok('talento em texto (2024): Alerta soma só o PB na iniciativa',C({'classes':[cl('guerreiro',1)],'tl':None,'talentos':'Alerta'})['ini']==2)
    ok('talento em texto (2014): Alerta soma só +5',C({'classes':[cl('guerreiro',1)],'tl':None,'talentos':'Alerta','sis':'2014'})['ini']==5)
    # SW5e: Defesa sem Armadura do Berserker (CON) e do Monge (SAB ou CAR)
    at14={'for':10,'des':14,'con':16,'int':10,'sab':12,'car':18}
    # conteúdo expandido e traços que mudam a conta: Robustez (PV por nível), CA fixa e escolha de +2/+1 do meio-humano
    pv=lambda esp:C(sw({'especie':esp,'classes':[cl('sw_guerreiro',5)],'attr':{'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10}}))['pv']
    ok('SW5e: Robustez soma 1 PV por nível (Zabrak e Houk)',pv('zabrak')-pv('human')==5 and pv('houk')-pv('human')==5,[pv('human'),pv('zabrak'),pv('houk')])
    c=C(sw({'especie':'colicoid','classes':[cl('sw_guerreiro',1)],'attr':{'for':10,'des':18,'con':10,'int':10,'sab':10,'car':10}}))
    ok('SW5e: Colicoid sem armadura tem CA 17, sem somar DES',c['ca']==17,c['ca'])
    ok('SW5e: meio-humano escolhe +2 e +1',g.evaluate("()=>window.__ev(`JSON.stringify(bonusRaca({sis:'2014',mundo:'sw5e',especie:'half_human',re:['for','car']}))`)")=='{"for":2,"car":1}' or None)
    ok('SW5e: Berserker sem armadura = 10 + DES + CON',C(sw({'classes':[cl('sw_berserker',1)],'attr':at14}))['ca']==10+2+3)
    ok('SW5e: Monge sem armadura = 10 + DES + o maior de SAB e CAR',C(sw({'classes':[cl('sw_monge',1)],'attr':at14}))['ca']==10+2+4)
    # Feitiçaria Inata (feiticeiro 2024): +1 na CD do cartão de conjurador enquanto ligada; em 2014 não existe
    cdf=lambda o:g.evaluate('o=>window.__F(o).casters.map(x=>x.dc)',o)
    fe={'classes':[cl('feiticeiro',5)],'attr':{'for':8,'des':14,'con':14,'int':10,'sab':10,'car':18}}
    ok('Feitiçaria Inata: CD 15 vira 16 só enquanto ligada (e não em 2014)',[cdf(fe),cdf({**fe,'inataOn':True}),cdf({**fe,'inataOn':True,'sis':'2014'})]==[[15],[16],[15]],[cdf(fe),cdf({**fe,'inataOn':True}),cdf({**fe,'inataOn':True,'sis':'2014'})])
    ok('nenhum erro na página',not erros,erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); raise SystemExit(1 if F[1] else 0)
