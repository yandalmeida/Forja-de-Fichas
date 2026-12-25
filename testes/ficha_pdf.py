"""Exportar a ficha para PDF: a pessoa envia a sua cópia da ficha oficial (formulário preenchível) e o site
preenche no navegador dela. O modelo não fica no repositório. Sem o modelo local, só os casos de erro rodam
(é o que acontece no GitHub). Uso: python testes/ficha_pdf.py (precisa de reportlab para o PDF sem campos)"""
import os, base64, subprocess
from io import BytesIO
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAIDA = os.environ.get('SAIDA') or os.path.join(AQUI, 'saida')
os.makedirs(SAIDA, exist_ok=True)
MODELO = os.path.join(RAIZ, 'modelos', 'ficha5e.pdf')  # local e fora do git; só o dono tem
subprocess.run(['node', os.path.join(RAIZ, 'ferramentas', 'montar.js')], check=True, cwd=RAIZ, capture_output=True)
h = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
FIM = 'abreRota();\n}\n</script>'
assert h.count(FIM) == 1, 'index.html montado sem o ponto de entrada esperado'
h = h.replace(FIM, 'window.__ev=s=>eval(s);abreRota();\n}\n</script>')
F = [0, 0]


def ok(nome, cond, extra=''):
    F[0 if cond else 1] += 1
    print(('ok   ' if cond else 'FALHA') + ' ' + nome + ('' if cond else '  >> ' + str(extra)[:600]))


def pdf_sem_campos():
    buf = BytesIO()
    c = canvas.Canvas(buf)
    c.drawString(72, 720, 'Ficha de teste sem campos de formulario')
    c.save()
    return buf.getvalue()


with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1100, 'height': 800})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))

    def rota(r):
        u = r.request.url
        if u.startswith('http://forja.test/lib/'):
            caminho = os.path.join(RAIZ, u.split('forja.test/')[1].split('?')[0])
            if os.path.exists(caminho):
                return r.fulfill(body=open(caminho, 'rb').read(), content_type='text/javascript')
            return r.fulfill(status=404, body='')
        if u.split('#')[0] == 'http://forja.test/':
            return r.fulfill(body=h, content_type='text/html')
        return r.abort()

    g.route('**/*', rota)
    g.goto('http://forja.test/')
    g.wait_for_timeout(600)
    ok('a ficha tem a ação de exportar PDF', g.evaluate("()=>typeof act.exportarPdf==='function'"))

    # personagem de exemplo com truque e magia preparada, para conferir as linhas de magia
    g.evaluate("""async()=>{await carregaFicha();window.__f=fichaDeExemplo('guerreiro',5,'','2014',10);
      window.__f.magias=[{nome:'Luz',nv:0,prep:false,cls:'mago'},{nome:'Mísseis Mágicos',nv:1,prep:true,cls:'mago'}];}""")

    # 1) a janela pede o PDF
    g.evaluate("()=>modulo('exportar-pdf').then(M=>M.pedeModeloFichaPdf(window.__f))")
    g.wait_for_selector('#fp-arq', timeout=10000)
    ok('a janela pede o arquivo da ficha oficial', 'formulário preenchível' in g.inner_text('#modalroot'),
       g.inner_text('#modalroot')[:200])

    # 2) PDF que não é ficha: avisa o que falta
    g.set_input_files('#fp-arq', {'name': 'outro.pdf', 'mimeType': 'application/pdf', 'buffer': pdf_sem_campos()})
    g.wait_for_function("()=>document.querySelector('#modalroot')&&document.querySelector('#modalroot').innerText.includes('Não consegui exportar')", timeout=10000)
    ok('PDF sem os campos avisa na tela', 'não tem os campos da ficha de D&D 5e' in g.inner_text('#modalroot'),
       g.inner_text('#modalroot')[:200])

    # 3) arquivo que não é PDF
    g.evaluate("()=>modulo('exportar-pdf').then(M=>M.pedeModeloFichaPdf(window.__f))")
    g.wait_for_selector('#fp-arq', timeout=10000)
    g.set_input_files('#fp-arq', {'name': 'texto.pdf', 'mimeType': 'application/pdf', 'buffer': b'isto nao e um pdf'})
    g.wait_for_function("()=>document.querySelector('#modalroot')&&document.querySelector('#modalroot').innerText.includes('Não consegui exportar')", timeout=10000)
    ok('arquivo que não é PDF avisa na tela', 'Não consegui abrir esse arquivo' in g.inner_text('#modalroot'),
       g.inner_text('#modalroot')[:200])

    # 4) a ficha oficial do dono (quando existe localmente): preenche, baixa e lê de volta
    if os.path.exists(MODELO):
        g.evaluate("()=>modulo('exportar-pdf').then(M=>M.pedeModeloFichaPdf(window.__f))")
        g.wait_for_selector('#fp-arq', timeout=10000)
        with g.expect_download() as d:
            g.set_input_files('#fp-arq', MODELO)
        d.value.save_as(os.path.join(SAIDA, 'ficha_pdf.pdf'))
        ok('baixa um arquivo .pdf', d.value.suggested_filename.endswith('.pdf'), d.value.suggested_filename)
        dados = base64.b64encode(open(os.path.join(SAIDA, 'ficha_pdf.pdf'), 'rb').read()).decode()
        r = g.evaluate("""async b64=>{
          const M=await modulo('exportar-pdf'), f=window.__f, V=M.fichaPdfValores(f,calcula(f));
          const lib=await import(new URL(window.PDFLIB_URL||'lib/pdf-lib.esm.min.js',document.baseURI).href);
          const doc=await lib.PDFDocument.load(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)));
          const form=doc.getForm(), lidos={};
          for(const k of Object.keys(V)){
            try{lidos[k]=typeof V[k]==='boolean'?form.getCheckBox(k).isChecked():(form.getTextField(k).getText()||'')}catch(e){lidos[k]='ERRO'}
          }
          const c=calcula(f);
          return {diferentes:Object.keys(V).filter(k=>lidos[k]!==V[k]).map(k=>[k,V[k],lidos[k]]), V, ca_forca:[c.at.for, c.ca]};
        }""", dados)
        ok('os campos voltam iguais ao que foi escrito', r['diferentes'] == [], r['diferentes'][:5])
        ok('classe, nível, força e CA batem com a ficha',
           r['V']['ClassLevel'] == 'Guerreiro 5' and r['V']['STR'] == str(r['ca_forca'][0]) and r['V']['AC'] == str(r['ca_forca'][1]),
           [r['V']['ClassLevel'], r['V']['STR'], r['V']['AC'], r['ca_forca']])
        ok('truque e magia de 1º círculo nas linhas certas',
           r['V']['Spells 1014'] == 'Luz' and r['V']['Spells 1015'] == 'Mísseis Mágicos', [r['V'].get('Spells 1014'), r['V'].get('Spells 1015')])
        ok('magia preparada marca a caixinha da linha', r['V']['Check Box 251'] is True, r['V'].get('Check Box 251'))
    else:
        print('     (sem modelos/ficha5e.pdf local: o caso feliz não roda aqui)')

    ok('nenhum erro de script', erros == [], erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
raise SystemExit(1 if F[1] else 0)
