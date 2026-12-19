"""Importar ficha de PDF: campos oficiais, D&D Beyond, português, folha impressa, foto e arquivos ruins. Uso: python testes/pdf.py (precisa de reportlab)"""
import os,sys,json
from playwright.sync_api import sync_playwright
import pdfs
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:900]))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':900});er=[];baixou=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    def rota(r):
        u=r.request.url
        if '/lib/pdf' in u:baixou.append(u);return r.fulfill(body=open(os.path.join(RAIZ,u.split('forja.test/')[1]),'rb').read(),content_type='text/javascript')
        return r.fulfill(body=h,content_type='text/html') if u.split('#')[0]=='http://forja.test/' else r.abort()
    g.route('**/*',rota);g.goto('http://forja.test/');g.wait_for_timeout(500)
    E=lambda x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=300:g.wait_for_timeout(n)
    def manda(dados,nome='x.pdf',tipo='application/pdf'):
        E("act.importar()");g.set_input_files('#impf',{'name':nome,'mimeType':tipo,'buffer':dados})
        g.wait_for_function("()=>window.__ev('!!PI.R||!!document.querySelector(\"#pist button\")')",timeout=20000);W(150)
    def cria():g.click('[data-a=picria]');W(400);return json.loads(E("(()=>{const f=F(),c=calc(f);return JSON.stringify({f,c:{ca:c.ca,pv:c.pv,pb:c.pb,sv:c.sv,sk:c.sk},atk:f.armas.map(w=>atkOf(f,w,c).hit),tal:f.tl.map(t=>t.n),esp:spOf(f).n})})()"))
    ok('o leitor nao pesa no site: so baixa ao importar',not baixou)
    manda(pdfs.oficial14());ok('baixou do proprio site',len(baixou)>=2 and all('forja.test/lib/' in u for u in baixou),baixou)
    ok('tela de conferir',g.input_value('#pi-nome')=='Elowen Brightwood' and g.input_value('#pi-c0')=='mago' and g.input_value('#pi-n0')=='5' and g.input_value('#pi-s0')=='phb14_evocacao' and g.input_value('#pi-sis')=='2014');g.screenshot(path=os.path.join(SAIDA,'pdf1.png'))
    r=cria();f=r['f'];ok('oficial 2014: identidade',f['sis']=='2014' and f['especie']=='elfo_alto' and f['bg']=='sabio' and f['attr']=={'for':8,'des':14,'con':14,'int':18,'sab':12,'car':10},f)
    ok('oficial 2014: CA, PV e pericias batem com o PDF',r['c']['ca']==12 and r['c']['pv']==32 and f['pv']['atual']==20 and f['pv']['temp']==5 and f['saves']=={'int':1,'sab':1} and set(f['skills'])=={'arca','hist','intu','perc'},r)
    ok('oficial 2014: ataques dao o mesmo bonus',r['atk']==[2,6],r['atk']);ok('oficial 2014: magias, itens e dinheiro',len(f['magias'])==7 and all(m['cls']=='mago' for m in f['magias']) and {'Grimório','Poção de Cura','Tocha'}<={x['n'] for x in f['itens']} and next(x['q'] for x in f['itens'] if x['n']=='Tocha')==10 and f['moedas']=={'pc':15,'pp':18,'po':150},[f['itens'],f['moedas']])
    ok('oficial 2014: resto vira anotacao','My library.' in json.dumps(f['grupos']) and 'Conjurador de Guerra' in r['tal'],[f['grupos'],r['tal']])
    E("location.hash='#inicio'");W();manda(pdfs.beyond());ok('texto do PDF nao vira HTML',g.locator('.pimp b',has_text='Stone').count()==0 and g.input_value('#pi-nome')=='Thorin <b>Stone</b>');r=cria();f=r['f']
    ok('Beyond: multiclasse e subclasse',[(x['c'],x['n'],x['sk']) for x in f['classes']]==[('paladino',6,'phb14_devocao'),('bruxo',2,'')],f['classes']);ok('Beyond: salvaguardas marcadas, sem confundir com a aura',f['saves']=={'sab':1,'car':1} and f['skills']=={'ades':1,'atle':1,'pers':2},[f['saves'],f['skills']])
    ok('Beyond: armadura, escudo, CA e PV',f['armadura']=='placas' and f['escudo'] and r['c']['ca']==21 and r['c']['pv']==76,[f['armadura'],r['c']]);ok('Beyond: martelo +1 acerta com +8',r['atk'][0]==8,r['atk']);ok('Beyond: item magico entra sem somar de novo',any(x['n']=='Anel de Proteção' and not x['eq'] for x in f['itens']))
    ok('Beyond: truque da lista de ataques vira magia',[m['nome'] for m in f['magias']][:1]==['Rajada Mística'] and 'Rajada Mística' not in [w['nome'] for w in f['armas']])
    E("location.hash='#inicio'");W();manda(pdfs.portugues());ok('portugues: le 2024',g.input_value('#pi-sis')=='2024' and g.input_value('#pi-s0')=='ladrao' and g.input_value('#pi-especie')=='halfling');r=cria();f=r['f'];ok('portugues: ficha bate',r['c']['ca']==14 and r['c']['pv']==21 and r['atk']==[5] and f['skills'].get('furt')==2 and f['armadura']=='couro_batido' and r['tal'].count('Alerta')==1,r)
    E("location.hash='#inicio'");W();manda(pdfs.impresso());ok('folha impressa avisa para conferir','não tem campos' in g.inner_text('.pimp'));r=cria();f=r['f'];ok('folha impressa: atributos certos',f['attr']=={'for':18,'des':13,'con':16,'int':8,'sab':12,'car':10},f['attr']);ok('folha impressa: classe, CA, PV, pericias e armas',f['classes'][0]['c']=='barbaro' and f['especie']=='meio_orc' and r['c']['ca']==15 and r['c']['pv']==45 and r['atk']==[6,6] and set(f['skills'])=={'atle','inti','perc','sobr'},[f['classes'],r['c'],r['atk'],f['skills']])
    # folha de 2024 com nomes de campo abreviados: preenchida, impressa e impressa em A4
    from reportlab.lib.pagesizes import A4
    for n,d in(('preenchida',pdfs.folha24()),('impressa',pdfs.folha24_impressa()),('impressa em A4',pdfs.folha24_impressa(.93,13,52,A4))):
        E("location.hash='#inicio'");W();manda(d);cf=g.inner_text('#piconf');r=cria();f=r['f']
        ok('folha 2024 '+n+': todos os numeros batem, sem ajuste','conferidos batem' in cf and 'ajuste' not in cf and not f.get('caX') and not f['pv']['bonus'],[cf,f.get('caX'),f['pv']])
        ok('folha 2024 '+n+': pericias, especializacao e inspiracao',f['skills']=={'intu':2,'medi':1,'reli':1} and f['saves']=={'sab':1,'car':1} and f['insp'] is True,[f['skills'],f['saves'],f['insp']])
        I={i['n']:(i['q'],i['eq'],i['sint']) for i in f['itens']};ok('folha 2024 '+n+': itens no catalogo, em uso e sintonizados',I=={'Luvas de Ladrão':(1,True,False),'Pé de cabra':(1,False,False),'Tocha':(2,False,False),'Bolsa':(3,False,False),'Manto de Proteção':(1,True,True)} and f['armadura']=='malha' and f['escudo'],I)
        ok('folha 2024 '+n+': armas com outro nome, apelido e so dados',[(w['nome'],w['base'],w['bonus']) for w in f['armas']]==[('Estrela da manhã +1 (Aurora)','Maça estrela',1),('Aurora (golpe divino)','Maça estrela',1)] and r['atk']==[6,6] and E("(()=>{const f=F(),c=calc(f);return f.armas.map(w=>atkOf(f,w,c).dmg).join()})()")=='1d8+3,1d8',f['armas'])
        ok('folha 2024 '+n+': talento, ferramenta e magias',r['tal']==['Vigoroso'] and f['ferr']=={'ferreiro':1} and [m['nome'] for m in f['magias']]==['Chama Sagrada','Orientação','Curar Ferimentos','Bênção'],[r['tal'],f['ferr'],f['magias']])
    E("location.hash='#inicio'");W();manda(pdfs.campos({**pdfs.F24,'CharacterName':'','AC':'25','Wpn1 AtkBonus':'+11','Class':'Guerreiro','SubClass':'Campeão','Class Features':'Estilo de Luta: Duelismo (+2).\nMaestria: Florete (Vex), Adaga (Nick).'}));ok('diferenca aparece na conferencia e falta de nome avisa','acerto: PDF +11' in g.inner_text('#piconf') and 'ajuste: CA' in g.inner_text('#piconf') and g.locator('.pi2.piq').count()==1,g.inner_text('#piconf'))
    a=g.inner_text('#piconf');g.fill('#pi-ades','20');g.locator('#pi-ades').blur();W();ok('a conferencia acompanha as correcoes',g.inner_text('#piconf')!=a)
    r=cria();ok('estilo e maestrias escritos por extenso',r['f']['esc'].get('maestG')==['w:Rapieira','w:Adaga'] and 'Estilo: Duelismo' in r['tal'],[r['f']['esc'],r['tal']])
    # correções na tela
    E("location.hash='#inicio'");W();manda(pdfs.beyond());g.select_option('#pi-c1','feiticeiro');W();g.fill('#pi-afor','15');g.locator('#pi-afor').blur();g.locator('.pirm [data-k=armas]').first.click();W();g.locator('[data-a=pisk][data-v=furt]').click();g.fill('#pi-nome','Outro nome');g.locator('#pi-nome').blur();r=cria();f=r['f'];ok('as correcoes valem',f['nome']=='Outro nome' and f['classes'][1]['c']=='feiticeiro' and f['attr']['for']==15 and len(f['armas'])==2 and f['skills']['furt']==1,f)
    E("location.hash='#inicio'");W();manda(pdfs.beyond());g.select_option('#pi-sis','2024');W();ok('trocar para 2024 acha os equivalentes',g.input_value('#pi-s0')=='devocao' and g.input_value('#pi-especie')=='anao',[g.input_value('#pi-s0'),g.input_value('#pi-especie')]);r=cria();ok('cria em 2024',r['f']['sis']=='2024' and r['c']['pv']==76 and r['c']['ca']==21,r['c'])
    # classe desconhecida: não cria sem escolher
    E("location.hash='#inicio'");W();manda(pdfs.campos({'CharacterName':'X','ClassLevel':'Gunslinger 3','Race ':'Moon Rabbit','STR':'10','STRmod':'+0','DEX':'16','DEXmod ':'+3','AC':'14','HPMax':'25'}));ok('classe que o site nao tem pede escolha',g.locator('[data-a=picria]').is_disabled() and 'Gunslinger 3' in g.inner_text('.pimp') and 'Moon Rabbit' in g.inner_text('.pimp'));g.select_option('#pi-c0','guerreiro');W();ok('libera ao escolher',g.locator('[data-a=picria]').is_enabled());E('closeModal()')
    n=E("Object.keys(fichas).length")
    for nome,d,t in(('foto',pdfs.foto(),'não lê imagens'),('outro documento',pdfs.outro(),'não reconheci uma ficha'),('arquivo quebrado',b'%PDF-1.4 lixo','não abriu como PDF'),('vazio',b'','não abriu como PDF')):
        manda(d);ok(nome+': explica',t in g.inner_text('.pimp'),g.inner_text('.pimp'))
    ok('arquivo ruim nao cria ficha',E("Object.keys(fichas).length")==n)
    E("act.importar()");g.set_input_files('#impf',{'name':'f.json','mimeType':'application/json','buffer':E("JSON.stringify(F())").encode()});W();E("act.doimport()");W();ok('json continua funcionando',E("Object.keys(fichas).length")==n+1)
    for w in(360,390,1200):
        g.set_viewport_size({'width':w,'height':800});E("location.hash='#inicio'");W();manda(pdfs.beyond());z=E("(()=>{const m=document.querySelector('.pimpw').getBoundingClientRect();return [document.documentElement.scrollWidth,innerWidth,m.left,m.right,document.querySelector('.pimp').scrollWidth-document.querySelector('.pimp').clientWidth]})()");ok('cabe em %d'%w,z[0]<=z[1] and z[2]>=0 and z[3]<=z[1]+1 and z[4]<=1,z);g.screenshot(path=os.path.join(SAIDA,'pdf_%d.png'%w))
    ok('sem erros de pagina',not [e for e in er if "Unexpected token '<'" not in e],er);print(F);b.close()
sys.exit(1 if F[1] else 0)
