"""Importar ficha de PDF: campos oficiais, D&D Beyond, português, folha impressa, foto e arquivos ruins. Uso: python testes/pdf.py (precisa de reportlab)"""
import os,sys,json
from playwright.sync_api import sync_playwright
import pdfs
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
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
    g.evaluate("()=>window.__ev('modulo(\"importar\").then(M=>window.PIM=M)')")   # funções do leitor (src/mod/importar)
    def manda(dados,nome='x.pdf',tipo='application/pdf'):
        E("act.importar()");g.set_input_files('#impf',{'name':nome,'mimeType':tipo,'buffer':dados})
        g.wait_for_function("()=>window.__ev('!!(window.PIM&&PIM.FOLHA_DO_PDF.R)||!!document.querySelector(\"#pist button\")')",timeout=20000);W(150)
    def cria():g.click('[data-a=picria]');W(400);return json.loads(E("(()=>{const f=fichaAberta(),c=calcula(f);return JSON.stringify({f,c:{ca:c.ca,pv:c.pv,pb:c.pb,sv:c.sv,sk:c.sk},atk:f.armas.map(w=>contaDoAtaque(f,w,c).hit),tal:f.tl.map(t=>t.n),esp:especieDe(f).n})})()"))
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
        ok('folha 2024 '+n+': armas com outro nome, apelido e so dados',[(w['nome'],w['base'],w['bonus']) for w in f['armas']]==[('Estrela da manhã +1 (Aurora)','Maça estrela',1),('Aurora (golpe divino)','Maça estrela',1)] and r['atk']==[6,6] and E("(()=>{const f=fichaAberta(),c=calcula(f);return f.armas.map(w=>contaDoAtaque(f,w,c).dmg).join()})()")=='1d8+3,1d8',f['armas'])
        ok('folha 2024 '+n+': talento, ferramenta e magias',r['tal']==['Vigoroso'] and f['ferr']=={'ferreiro':1} and [m['nome'] for m in f['magias'] if m.get('auto')!='nova']==['Chama Sagrada','Orientação','Curar Ferimentos','Bênção'],[r['tal'],f['ferr'],f['magias']])
    E("location.hash='#inicio'");W();manda(pdfs.campos({**pdfs.F24,'CharacterName':'','AC':'25','Wpn1 AtkBonus':'+11','Class':'Guerreiro','SubClass':'Campeão','Class Features':'Estilo de Luta: Duelismo (+2).\nMaestria: Florete (Vex), Adaga (Nick).'}));ok('diferenca aparece na conferencia e falta de nome avisa','acerto: PDF +11' in g.inner_text('#piconf') and 'ajuste: CA' in g.inner_text('#piconf') and g.locator('.pi2.piq').count()==1,g.inner_text('#piconf'))
    a=g.inner_text('#piconf');g.fill('#pi-ades','20');g.locator('#pi-ades').blur();W();ok('a conferencia acompanha as correcoes',g.inner_text('#piconf')!=a)
    r=cria();ok('estilo e maestrias escritos por extenso',r['f']['esc'].get('maestG')==['w:Rapieira','w:Adaga'] and 'Estilo: Duelismo' in r['tal'],[r['f']['esc'],r['tal']])
    # ficha escrita como bloco de estatísticas (Homebrewery)
    E("location.hash='#inicio'");W();manda(pdfs.bloco());cf=g.inner_text('#piconf');ok('bloco: reconhece e explica a aura','bloco de estatísticas' in g.inner_text('.pimp') and 'conferidos batem' in cf and 'Aura de Proteção' in cf,cf)
    ok('bloco: classes em paralelo marcadas pelo bonus de proficiencia',g.is_checked('#pi-gest'));g.uncheck('#pi-gest');W();ok('bloco: desmarcar muda a conta','batem' in g.inner_text('#piconf') and g.inner_text('#piconf')!=cf);g.check('#pi-gest');W();r=cria();f=r['f']
    ok('bloco: identidade',[f['nome'],f['sis'],f['especie'],f.get('gest'),[(x['c'],x['n'],x['sk']) for x in f['classes']]]==['Sael','2024','humano',1,[('feiticeiro',7,'xge_almafavorecida'),('paladino',7,'vinganca')]],f['classes'])
    ok('bloco: atributos, salvaguardas e pericias',f['attr']=={'for':9,'des':12,'con':16,'int':12,'sab':14,'car':18} and f['saves']=={'sab':1,'car':1} and f['skills']=={'hist':2,'inti':1,'perc':1} and r['c']['pb']==3,[f['attr'],f['saves'],f['skills'],r['c']['pb']])
    ok('bloco: CA, PV e PV acima do maximo',r['c']['ca']==20 and r['c']['pv']==70 and f['pv']['atual']==70 and f['pv']['temp']==5,f['pv'])
    ok('bloco: arma propria com atributo e dano do PDF',r['atk']==[7] and f['armas'][0]['nome']=='Lâmina do Alvorecer' and f['armas'][0]['attr']=='car' and E("contaDoAtaque(fichaAberta(),fichaAberta().armas[0],calcula(fichaAberta())).dmg")=='2d6+7',f['armas'])
    m={x['nome']:(x['nv'],x['cls'],x['livre']) for x in f['magias'] if x.get('auto')!='nova'};ok('bloco: magias com outros nomes, circulo e classe',m=={'Lâmina Trovejante':(0,'feiticeiro',False),'Atração Relampejante':(0,'feiticeiro',False),'Orbe Cromático':(1,'feiticeiro',False),'Escudo Arcano':(1,'feiticeiro',False),'Fagulha da Casa':(1,'feiticeiro',False),'Comando':(1,'paladino',False),'Marca do Caçador':(1,'paladino',True),'Contramágica':(3,'feiticeiro',False),'Guardiões Espirituais':(3,'feiticeiro',False)},m)
    ok('bloco: talentos, metamagia, maestria e usos gastos',r['tal']==['Conjurador de Guerra','Adepto Elemental','Estilo: Defesa'] and f['esc'].get('metamagia24')==['acelerada','sutil'] and 'w:Espada longa' in f['esc'].get('maestP',[]) and f['res'].get('pontos')==3 and f['res'].get('canal_p')==1 and f.get('ignE')==['frio'],[r['tal'],f['esc'],f['res'],f.get('ignE')])
    ok('bloco: inventario em tabela',{x['n']:x['q'] for x in f['itens']}=={'Mochila':1,'Gemas azuis':1,'Tocha':4} and f['moedas']['po']==345 and f['armadura']=='camisao' and f['escudo'],[f['itens'],f['moedas']])
    ok('bloco: defesas valem no combate',E("(()=>{const f=fichaAberta();return defesasDaFicha(f).some(x=>x.on&&x.tp==='res'&&x.t.includes('necrótico')&&x.t.includes('frio'))&&Object.keys(condicaoImunidadeFicha(f)).length>0})()"),E("JSON.stringify(defesasDaFicha(fichaAberta()))"));ok('bloco: regras da mesa vao para as anotacoes','Regra própria da campanha' in json.dumps(f['grupos'],ensure_ascii=False))
    ok('gestalt: liga e desliga na ficha',E("(()=>{const a=[calcula(fichaAberta()).lvl,calcula(fichaAberta()).pb];act.gest();a.push(calcula(fichaAberta()).lvl,calcula(fichaAberta()).pb);act.gest();a.push(calcula(fichaAberta()).lvl);abaDaFicha='perso';desenhaFicha();a.push(document.querySelectorAll('[data-a=gest].on').length);return a.join()})()")=='7,3,14,5,7,1')
    E("location.hash='#inicio'");W();manda(pdfs.bloco_fonte());tx=g.inner_text('.pimp');cf=g.inner_text('#piconf');ok('bloco por fonte: numeros batem e avisa pericia com outro atributo','conferidos batem' in cf and 'ajuste' not in cf and 'Religião (SAB)' in cf,cf);ok('bloco por fonte: especie que o site nao tem',"“Raposídeo”" in tx and g.locator('#pi-especie option[value=__hb]').count()==1)
    n0=E("Object.values(CRIACOES).length");g.select_option('#pi-especie','__hb');W();ok('escolher nao cria nada antes da hora',E("Object.values(CRIACOES).length")==n0);r=cria();f=r['f'];ok('especie vira criacao da Oficina, com voo',E("Object.values(CRIACOES).length")==n0+1 and r['esp']=='Raposídeo' and E("[especieDe(fichaAberta()).m,movimentoDe(fichaAberta()).voo,calcula(fichaAberta()).desl].join()")=='9,12,13.5',[r['esp'],E("JSON.stringify(especieDe(fichaAberta()))")])
    ok('bloco por fonte: classe pelo titulo da secao',[(x['c'],x['n'],x['sk']) for x in f['classes']]==[('monge',6,'misericordia')] and f['sis']=='2024' and r['c']['ca']==17 and r['c']['pv']==45,[f['classes'],r['c']])
    # Intuição não está no PDF: quem dá é a Mão da Misericórdia (40-ficha/266)
    ok('bloco por fonte: pericias em tabela',f['skills']=={'acro':1,'furt':1,'reli':1,'medi':1,'intu':1} and f.get('skA')=={'reli':'sab'},[f['skills'],f.get('skA')])
    ok('bloco por fonte: caracteristicas proprias, dano extra, reducao e truques',[x['n'] for x in f['feats']]==['Pele de Ferro','Casca Dura','Sangue Quente','Alma em Brasa'] and [(x['n'],x['e']) for x in f['dmgCustom']]==[('Pele de Ferro','3')] and f['redD']=={'on':True,'n':'Casca Dura','m':'pb'} and [m['nome'] for m in f['magias']]==['Produzir Chamas','Raio de Fogo'],[f['feats'],f.get('dmgCustom'),f.get('redD'),f['magias']])
    ok('bloco por fonte: defesas sem repetir nem confundir',E("JSON.stringify(defesasDaFicha(fichaAberta()).filter(x=>x.on).map(x=>x.tp+':'+x.t.join()).sort())")=='["imu:fogo","res:frio"]',E("JSON.stringify(defesasDaFicha(fichaAberta()))"))
    ok('bloco por fonte: moedas, pocao e arma no titulo',f['moedas']['po']==3834 and f['moedas']['pp']==2 and [x['n'] for x in f['itens']]==['Poção de Cura'] and [(w['nome'],w['dado'],w['tipo'],w['flag'],w['bonus']) for w in f['armas']]==[('Garras do Vento +1','1d8','cortante','f',1),('Ataque Desarmado','1d4','concussão','',0)],[f['moedas'],f['itens'],f['armas']])
    ok('bloco por fonte: paragrafos e idioma',f['idiomas']==['Alfabético'] and 'Queda Lenta: Posso usar' in json.dumps(f['grupos'],ensure_ascii=False) and 'recuperar pontos de vida' in json.dumps(f['grupos'],ensure_ascii=False),[f['idiomas'],f['grupos']])
    E("location.hash='#inicio'");W();manda(pdfs.bloco('ingles'));cf=g.inner_text('#piconf');r=cria();f=r['f'];ok('bloco em ingles, uma classe','conferidos batem' in cf and f['especie'] in('meio_orc','orc') and r['c']['pv']==38 and [w['nome'] for w in f['armas']]==['Espada longa'] and f['armadura']=='camisao' and not f.get('gest'),[cf,f])
    E("location.hash='#inicio'");W();manda(pdfs.bloco('monstro'));ok('bloco de criatura nao vira personagem','não reconheci uma ficha' in g.inner_text('.pimp'))
    # correções na tela
    E("location.hash='#inicio'");W();manda(pdfs.beyond());g.select_option('#pi-c1','feiticeiro');W();g.fill('#pi-afor','15');g.locator('#pi-afor').blur();g.locator('.pirm [data-k=armas]').first.click();W();g.locator('[data-a=pisk][data-v=furt]').click();g.fill('#pi-nome','Outro nome');g.locator('#pi-nome').blur();r=cria();f=r['f'];ok('as correcoes valem',f['nome']=='Outro nome' and f['classes'][1]['c']=='feiticeiro' and f['attr']['for']==15 and len(f['armas'])==2 and f['skills']['furt']==1,f)
    E("location.hash='#inicio'");W();manda(pdfs.beyond());g.select_option('#pi-sis','2024');W();ok('trocar para 2024 acha os equivalentes',g.input_value('#pi-s0')=='devocao' and g.input_value('#pi-especie')=='anao',[g.input_value('#pi-s0'),g.input_value('#pi-especie')]);r=cria();ok('cria em 2024',r['f']['sis']=='2024' and r['c']['pv']==76 and r['c']['ca']==21,r['c'])
    # classe desconhecida: não cria sem escolher
    E("location.hash='#inicio'");W();manda(pdfs.campos({'CharacterName':'X','ClassLevel':'Gunslinger 3','Race ':'Moon Rabbit','STR':'10','STRmod':'+0','DEX':'16','DEXmod ':'+3','AC':'14','HPMax':'25'}));ok('classe que o site nao tem pede escolha',g.locator('[data-a=picria]').is_disabled() and 'Gunslinger 3' in g.inner_text('.pimp') and 'Moon Rabbit' in g.inner_text('.pimp'));g.select_option('#pi-c0','guerreiro');W();ok('libera ao escolher',g.locator('[data-a=picria]').is_enabled());E('fechaJanela()')
    n=E("Object.keys(fichas).length")
    for nome,d,t in(('foto',pdfs.foto(),'é uma imagem'),('outro documento',pdfs.outro(),'não reconheci uma ficha'),('arquivo quebrado',b'%PDF-1.4 lixo','não abriu como PDF'),('vazio',b'','não abriu como PDF')):
        manda(d);ok(nome+': explica',t in g.inner_text('.pimp'),g.inner_text('.pimp'))
    ok('arquivo ruim nao cria ficha',E("Object.keys(fichas).length")==n)
    E("act.importar()");g.set_input_files('#impf',{'name':'f.json','mimeType':'application/json','buffer':E("JSON.stringify(fichaAberta())").encode()});W();E("act.doimport()");W();ok('json continua funcionando',E("Object.keys(fichas).length")==n+1)
    for w in(360,390,1200):
        g.set_viewport_size({'width':w,'height':800});E("location.hash='#inicio'");W();manda(pdfs.beyond());z=E("(()=>{const m=document.querySelector('.pimpw').getBoundingClientRect();return [document.documentElement.scrollWidth,innerWidth,m.left,m.right,document.querySelector('.pimp').scrollWidth-document.querySelector('.pimp').clientWidth]})()");ok('cabe em %d'%w,z[0]<=z[1] and z[2]>=0 and z[3]<=z[1]+1 and z[4]<=1,z);g.screenshot(path=os.path.join(SAIDA,'pdf_%d.png'%w))
    # casos achados com fichas reais (Jake, Dyffros, Bhaskara, Eldrin)
    ok('classe com hifen: "Bruxo-3" e nivel 3',E("JSON.stringify(PIM.piClasses('Bruxo-3',0,'','2024').map(x=>[x.c,x.n]))")=='[["bruxo",3]]')
    ok('armadura em portugues: Meia Armadura, Armadura de placas',E("[PIM.piArmadura('Meia Armadura').arm,PIM.piArmadura('Armadura de placas').arm].join()")=='meia,placas')
    ok('ferramenta e idioma em portugues',E("[PIM.achaNoTexto('Ferramentas de herbalismo',Object.entries(PIM.FERRAMENTAS_NO_PDF)).k,PIM.IDIOMAS_NO_PDF.comun]")==['herbalismo','Comum'])
    ok('magia com anotacao no nome',E("PIM.achaMagia('Escudo')")==E("PIM.achaMagia(String('Escudo-CA +5').split(/\\s*[-–=(]\\s*/)[0])"))
    ok('sem erros de pagina',not [e for e in er if "Unexpected token '<'" not in e],er);print(F);b.close()
sys.exit(1 if F[1] else 0)
