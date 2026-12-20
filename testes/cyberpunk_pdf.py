"""Importar ficha de Cyberpunk RED: PDF com campos (inglês), folha impressa (português), PDF que não é ficha e JSON da Forja.
Uso: python testes/cyberpunk_pdf.py (precisa de reportlab)"""
import os,io,json
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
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
        g.wait_for_function("()=>window.__ev('!!CPI.R||!!document.querySelector(\"#pist button\")')",timeout=20000);W(150)
    def cria():
        E("act.cpiCria()");W(400);return json.loads(E("JSON.stringify(F())"))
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
    E("closeModal();const f=norm({id:'j1',sis:'cpr',nome:'Json',cp:{papel:'fixer',hab:5,at:{int:7}}});window.__js=JSON.stringify(f)")
    E("act.importar()");g.set_input_files('#impf',{'name':'f.json','mimeType':'application/json','buffer':E("window.__js").encode()});W();E("act.doimport()");W(400)
    f=json.loads(E("JSON.stringify(F())"))
    ok('JSON de Cyberpunk exportado pela Forja importa',f['sis']=='cpr' and f['cp']['papel']=='fixer' and f['cp']['hab']==5 and f['id']!='j1')
    ok('sem erros de pagina',not er,er[:3])
    b.close()
print(F)
if F[1]:raise SystemExit(1)
