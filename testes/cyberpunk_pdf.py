"""Importar ficha de Cyberpunk RED: PDF com campos (inglês), folha impressa (português), PDF que não é ficha e JSON da Forja.
Uso: python testes/cyberpunk_pdf.py (precisa de reportlab)"""
import os,io,json
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:600]))
def formulario():
    b=io.BytesIO();c=canvas.Canvas(b);f=c.acroForm;y=800
    campos=[('Handle','Razor'),('Role','Solo'),('INT','5'),('REF','8'),('DEX','7'),('TECH','4'),('COOL','6'),('WILL','6'),('LUCK','5'),('MOVE','6'),('BODY','7'),('EMP','5'),
            ('Combat Awareness Rank','4'),('Handgun Level','6'),('Brawling Level','4'),('Perception Level','2'),('Shoulder Arms Level','5'),('Notes','Cicatriz no queixo')]
    for n,v in campos:
        c.drawString(40,y,n);f.textfield(name=n,value=v,x=200,y=y-4,width=200,height=16);y-=22
    c.showPage();c.save();return b.getvalue()
def impressa():
    b=io.BytesIO();c=canvas.Canvas(b);y=800
    for l in ['CYBERPUNK RED','Nome: Ferrugem','Papel: Netrunner','INT 8   REF 6   DES 5   TEC 7   COOL 4','FVO 6   SOR 5   MOV 5   TCO 4   EMP 6','Interface 4',
              'Concentração (FVO) 2','Linguagem (Linguagem das Ruas) 2','Linguagem (Japonês) 4','Esconder/Revelar Objetos (INT) 6','Criptografia (INT) 6','Armas de uma Mão (REF) 6','Educação (INT) 6']:
        c.drawString(40,y,l.encode('latin-1','replace').decode('latin-1'));y-=20
    c.showPage();c.save();return b.getvalue()
def folha(campos,marcas=()):
    """PDF preenchível com os mesmos nomes de campo das folhas reais (a brasileira e a oficial em inglês)."""
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=(1920,1080));f=c.acroForm;x,y=20,1050
    for n,v in campos:
        f.textfield(name=n,value=v,x=x,y=y,width=150,height=14,fontSize=8);y-=17
        if y<30:x+=170;y=1050
    for n in marcas:
        f.checkbox(name=n,checked=True,x=x,y=y,size=12);y-=17
    c.showPage();c.save();return b.getvalue()
PT=[('NOME','Agulha'),('PAPEL','Netrunner'),('HABILIDADE DO PAPEL','Interface'),('NIVEL','4'),('INT','7'),('REF','8'),('DES','6'),('TEC','6'),('COOL','6'),('FVO','4'),
 ('SOR','5'),('SOR TOTAL','7'),('MOV','7'),('TCO','5'),('EMP','5'),('EMP TOTAL','6'),('HUMANIDADE','46'),('PONTOS DE VIDA','30'),
 ('NVL 2','6'),('BASE 2','13'),('NVL 26','2'),('NVL 27','4'),('IDIOMA 1','Japonês'),('NVL 30','2'),('NVL 37','2'),('NVL 46','6'),('NVL 62','6'),('NVL 70','3'),
 ('ARMADURA 1','Jaqueta Blindada Leve'),('PB 1','Pb 11'),('ARMADURA 2','Blindagem Leve para Cabeça'),('PB 2','11'),
 ('ARMA 1','Pistola Muito Pesada'),('DANO 1','4d6'),('MUNIÇÃO 1','Básica x30'),('CDT 1','1'),('NOTAS 1 ','Presente do pai'),
 ('EQUIPAMENTO 1','Agente Pessoal'),('NOTAS EQUIPAMENTOS 1','Smartphone com IA'),('EQUIPAMENTO 17','Cyberdeck'),('NOTAS EQUIPAMENTOS 19','7 espaços'),
 ('NOTAS EQUIPAMENTOS 17','Munição básica x30'),('NOTAS EQUIPAMENTOS 18','1.250'),('PONTOS DE EXPERIÊNCIA','40'),('REPUTAÇÃO','2'),
 ('EQUIPAMENTO NEURAL 1','Conectores de Interface'),('DADOS 14','Conexão a um equipamento'),('CIBERMODA 1','Muta-Contato'),('DADOS 43','Lentes que mudam de cor'),
 ('ORIGENS CULTURAIS','América do Sul/Central'),('PERSONALIDADE','Intelectual'),('AMIGOS 1','Um velho amigo de infância'),('AMIGOS 2','Um mentor'),
 ('QUEM 1','Ex-sócio'),('O QUE CAUSOU ISSO? 1','Traição'),('HABILITAÇÃO','Container de Carga'),('ALUGUEL','1000ed/mês'),('ESTILO DE VIDA','Kibble'),
 ('FLUXO DE VIDA','Você trabalha sozinho(a). Seu espaço de trabalho é corporativo, modular e utilitario. Um Corporativo que deseja exclusividade está atrás de você.'),
 ('MODA/ESTILO','Cicatrizes de rituais')]
EN=[('Handle','Razor'),('Role','Solo'),('Role Ability','Combat awareness'),('Role Ability Rank','4'),('INT','3'),('REF','6'),('DEX','8'),('TECH','6'),('COOL','3'),('WILL','8'),
 ('LUCK MAX','7'),('LUCK CURRENT','5'),('MOVE','8'),('BODY','7'),('EMP','1'),('EMP MAX','6'),('Current Humanity','10'),('Max Humanity','60'),('Current HP','40'),('Max HP','50'),
 ('LVLAthletics DEX','6'),('Athletics Total','14'),('Perception Total','6'),('LVLStreetslang','2'),('LVL','4'),('Language 2','Japanese'),('LVLYour Home','2'),('Handgun','5'),
 ('Concentration Level','2'),('LVLMelee Weapon DEX','6'),('LVLMartial Arts x2 DEX','3'),
 ('WEAPONRow1','lamina de louva deus'),('DMGRow1','3d6'),('ROFRow1','2'),('WEAPONRow2','Heavy Pistol'),('DMGRow2','3d6'),('AMMORow2','8'),
 ('Head Armor','blindagem leve'),('SPHead','11'),('Body Armor','Kevlar'),('SPBody','7'),
 ('Audio 1','noise dampener'),('R Arm 1','mantis blade'),('NLink 1','neuro port'),('L Eye 1','anti dazzle'),('IC 1','nasal filter'),('ICD1','Respira fumaça'),
 ('Gear 1','2 blindagens leves'),('Gear Notes 1','Reserva'),('Cash','250'),('Current IP','12'),('Cultural Origins','Japan'),('Friend 1','Old friend'),('Housing','Cube hotel')]
def outro():
    b=io.BytesIO();c=canvas.Canvas(b);y=800
    for l in ['Lista de compras','Arroz, feijão, café','Pagar a conta de luz','Ligar para o mecânico','Comprar pilhas','Levar o cachorro ao veterinário','Ver o jogo','Lavar o carro','Fazer a janta','Estudar','Dormir','Acordar cedo']:
        c.drawString(40,y,l);y-=20
    c.showPage();c.save();return b.getvalue()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':900});er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1');localStorage.setItem('forja.perfil',JSON.stringify({sis:'cpr'}))")
    def rota(r):
        u=r.request.url
        if '/lib/pdf' in u:return r.fulfill(body=open(os.path.join(RAIZ,u.split('forja.test/')[1]),'rb').read(),content_type='text/javascript')
        return r.fulfill(body=h,content_type='text/html') if u.split('#')[0]=='http://forja.test/' else r.abort()
    g.route('**/*',rota);g.goto('http://forja.test/');g.wait_for_timeout(600)
    E=lambda x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=300:g.wait_for_timeout(n)
    ok('modo cpr tem o atalho Importar',E("[...document.querySelectorAll('#hero .atalhos [data-a=importar]')].some(e=>e.offsetParent)"))
    def manda(d,nome='ficha.pdf'):
        E("act.importar()");g.set_input_files('#impf',{'name':nome,'mimeType':'application/pdf','buffer':d})
        g.wait_for_function("()=>window.__ev('!!document.querySelector(\"#cpi-nome\")||!!document.querySelector(\"#pist button\")')",timeout=20000);W(150)
    def cria():
        E("act.cpiCria()");W(400);return json.loads(E("JSON.stringify(fichaAberta())"))
    manda(formulario())
    ok('formulario: tela de conferir com nome, papel e atributos',g.input_value('#cpi-nome')=='Razor' and g.input_value('#cpi-papel')=='solo' and g.input_value('#cpi-ref')=='8' and g.input_value('#cpi-hab')=='4',[g.input_value('#cpi-nome'),g.input_value('#cpi-papel'),g.input_value('#cpi-hab')])
    f=cria()
    ok('formulario: ficha de Cyberpunk criada com atributos',f['sis']=='cpr' and f['cp']['at']=={'int':5,'ref':8,'des':7,'tec':4,'cool':6,'fvo':6,'sor':5,'mov':6,'tco':7,'emp':5},f['cp']['at'])
    ok('formulario: pericias pelos campos',f['cp']['per']=={'armas_curtas':6,'briga':4,'percepcao':2,'fuzil':5},f['cp']['per'])
    ok('formulario: o resto vai para as notas','Cicatriz no queixo' in f['cp']['notas'])
    E("location.hash='inicio'");W();manda(impressa())
    ok('impressa em portugues: papel e nome',g.input_value('#cpi-papel')=='netrunner' and g.input_value('#cpi-nome')=='Ferrugem' and g.input_value('#cpi-hab')=='4',[g.input_value('#cpi-papel'),g.input_value('#cpi-nome')])
    f=cria()
    ok('impressa: atributos pela linha',f['cp']['at']=={'int':8,'ref':6,'des':5,'tec':7,'cool':4,'fvo':6,'sor':5,'mov':5,'tco':4,'emp':6},f['cp']['at'])
    ok('impressa: pericias com os nomes do livro traduzido',f['cp']['per']=={'concentracao':2,'ocultar':6,'criptografia':6,'armas_curtas':6,'educacao':6},f['cp']['per'])
    ok('impressa: idiomas como pericias com especializacao',[ (e['d'],e['nv']) for e in f['cp']['perE'] if e['k']=='idioma']==[('Linguagem Das Ruas',2),('Japones',4)],f['cp']['perE'])
    E("location.hash='inicio'");W();manda(outro())
    ok('PDF que nao e ficha avisa',"não reconheci uma ficha de Cyberpunk" in g.inner_text('#pist'))
    E("location.hash='inicio'");W();manda(folha(PT,['Caixa de seleção 8']))
    ok('folha brasileira: tela de conferir mostra armas, armadura, cyberware e avisos',g.input_value('#cpi-nome')=='Agulha' and g.input_value('#cpi-emp')=='6' and 'Pistola Muito Pesada' in g.inner_text('.cpiex') and 'EMP atual 5' in g.inner_text('.cpiav'),[g.input_value('#cpi-emp'),g.inner_text('#modalroot')[-500:]])
    f=cria();c=f['cp']
    ok('folha brasileira: atributos pelo maximo (EMP 6, SOR 7) e sorte gasta',c['at']=={'int':7,'ref':8,'des':6,'tec':6,'cool':6,'fvo':4,'sor':7,'mov':7,'tco':5,'emp':6} and c['sorUsada']==2,[c['at'],c['sorUsada']])
    ok('folha brasileira: pericias pela ordem da folha',c['per']=={'ocultar':6,'briga':2,'armas_curtas':6,'eletronica':6,'furto':3},c['per'])
    ok('folha brasileira: idiomas e especialista local com nome',sorted((e['k'],e['d'],e['nv']) for e in c['perE'])==[('esp_local','Sua casa',2),('idioma','Japonês',4),('idioma','Linguagem das Ruas',2)],c['perE'])
    ok('folha brasileira: arma do catalogo com pericia e municao',c['armas'][0]['k']=='pistola_mp' and c['armas'][0]['per']=='armas_curtas' and c['armas'][0]['mun']==30 and 'Presente do pai' in c['armas'][0]['nt'],c['armas'])
    ok('folha brasileira: armadura de cabeca e de corpo',c['armad']['cabeca']['k']=='armorjack_l' and c['armad']['corpo']['k']=='armorjack_l' and c['armad']['corpo']['n']=='Jaqueta Blindada Leve',c['armad'])
    ok('folha brasileira: cyberware por parte, com a caixa marcada (Link Neural)',[(y['n'],y['parte']) for y in c['cyber']]==[('Link Neural','Neural'),('Plugues de Interface','Neural'),('Lentes de Contato Mutantes','Cibermoda')],c['cyber'])
    ok('folha brasileira: Humanidade igual a da folha',E("cpCalcula(fichaAberta()).hum")==46,E("cpCalcula(fichaAberta()).hum"))
    ok('folha brasileira: equipamento com notas, linhas de baixo e municao',c['equip'].split('\n')==['Agente Pessoal — Smartphone com IA','Cyberdeck — 7 espaços','Munição: Munição básica x30'],c['equip'])
    ok('folha brasileira: dinheiro, PM, reputacao, moradia, PV',c['eb']==1250 and c['pm']==40 and c['rep']==2 and c['casa']=='Container de Carga, aluguel 1000ed/mês' and c['vida']=='Kibble' and f['pv']['atual']==30,[c['eb'],c['pm'],c['casa'],f['pv']])
    ok('folha brasileira: Fluxovida, amigos e inimigo',c['fluxo'].get('origem')=='América do Sul/Central' and c['fluxo'].get('amigo')=='Um velho amigo de infância / Um mentor' and c['fluxo'].get('inimigo')=='Ex-sócio — Traição',c['fluxo'])
    ok('folha brasileira: Fluxovida do papel nas anotacoes e nas perguntas que batem',c['papelNt'].startswith('Você trabalha') and c['fluxo'].get('netrunner.1')=='Trabalha sozinho' and c['fluxo'].get('netrunner.2')=='Corporativo, modular e funcional' and 'netrunner.6' not in c['fluxo'],{k:v for k,v in c['fluxo'].items() if '.' in k})
    ok('folha brasileira: moda na aparencia e notas limpas',c['apar']['desc']=='Moda: Cicatrizes de rituais' and 'Importado do PDF' not in c['notas'])
    E("location.hash='inicio'");W();manda(folha(EN,['R Arm Box','Link Box','L Eye Box']))
    f=cria();c=f['cp']
    ok('folha oficial em ingles: atributos pelo maximo e sorte gasta',c['at']=={'int':3,'ref':6,'des':8,'tec':6,'cool':3,'fvo':8,'sor':7,'mov':8,'tco':7,'emp':6} and c['sorUsada']==2,[c['at'],c['sorUsada']])
    ok('folha oficial: pericias pelos campos LVL, sem ler os totais',c['per']=={'atletismo':6,'armas_curtas':5,'concentracao':2,'armas_brancas':6},c['per'])
    ok('folha oficial: idiomas, especialista local e artes marciais',sorted((e['k'],e['d'],e['nv']) for e in c['perE'])==[('artes_marciais','',3),('esp_local','Sua casa',2),('idioma','Japanese',4),('idioma','Linguagem das Ruas',2)],c['perE'])
    ok('folha oficial: armas casadas com o catalogo',[(a['k'],a['per']) for a in c['armas']]==[('mantis','armas_brancas'),('pistola_p','armas_curtas')] and c['armas'][1]['mun']==8,c['armas'])
    ok('folha oficial: armaduras (cabeca leve, corpo kevlar)',c['armad']['cabeca']['k']=='armorjack_l' and c['armad']['corpo']['k']=='kevlar' and c['armad']['corpo']['pb']==7,c['armad'])
    ok('folha oficial: cyberware em ingles vira o do catalogo, caixas marcadas viram a peca base',[y['n'] for y in c['cyber']]==['Amortecedor de Ruído','Cyberolho','Antiofuscante','Cyberbraço','Lâminas Louva-a-Deus','Neuroport','Filtros Nasais'],[y['n'] for y in c['cyber']])
    ok('folha oficial: o lado de cada peca vem da folha',[(y['n'],y['lado']) for y in c['cyber'] if y['parte'] in ('Ciberóptico','Ciberbraço')]==[('Cyberolho','esq'),('Antiofuscante','esq'),('Cyberbraço','dir'),('Lâminas Louva-a-Deus','dir')],c['cyber'])
    ok('folha oficial: Neuroport no lugar do Link Neural, gratis, e o kit ligado',not any(y['n']=='Link Neural' for y in c['cyber']) and [y['hum'] for y in c['cyber'] if y['n']=='Neuroport']==[0] and c['fontes']==['core','cemk'])
    ok('folha oficial: Humanidade igual a da folha e EMP atual 1',E("cpCalcula(fichaAberta()).hum")==10 and E("cpCalcula(fichaAberta()).at.emp")==1,[E("cpCalcula(fichaAberta()).hum"),E("cpCalcula(fichaAberta()).at.emp")])
    ok('folha oficial: dados do cyberware, equipamento, dinheiro, PM, PV',[y['nt'] for y in c['cyber'] if y['n']=='Filtros Nasais'][0].endswith('Respira fumaça') and c['equip']=='2 blindagens leves — Reserva' and c['eb']==250 and c['pm']==12 and f['pv']['atual']==40,[c['equip'],c['eb'],f['pv']])
    ok('folha oficial: Fluxovida e moradia',c['fluxo'].get('origem')=='Japan' and c['fluxo'].get('amigo')=='Old friend' and c['casa']=='Cube hotel')
    E("fechaJanela();const f=arrumaFicha({id:'j1',sis:'cpr',nome:'Json',cp:{papel:'fixer',hab:5,at:{int:7}}});window.__js=JSON.stringify(f)")
    E("act.importar()");g.set_input_files('#impf',{'name':'f.json','mimeType':'application/json','buffer':E("window.__js").encode()});W();E("act.doimport()");W(400)
    f=json.loads(E("JSON.stringify(fichaAberta())"))
    ok('JSON de Cyberpunk exportado pela Forja importa',f['sis']=='cpr' and f['cp']['papel']=='fixer' and f['cp']['hab']==5 and f['id']!='j1')
    ok('sem erros de pagina',not er,er[:3])
    b.close()
print(F)
if F[1]:raise SystemExit(1)
