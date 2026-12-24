"""Exportar a ficha para PDF preenchível: o modelo oficial de 5e (modelos/ficha5e.pdf, fora do git) é preenchido
com os números da ficha e lido de volta. Sem o modelo, o site avisa na tela (é o caso do GitHub).
Uso: python testes/ficha_pdf.py"""
import os, json, subprocess
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAIDA = os.environ.get('SAIDA') or os.path.join(AQUI, 'saida')
os.makedirs(SAIDA, exist_ok=True)
MODELO = os.path.join(RAIZ, 'modelos', 'ficha5e.pdf')
subprocess.run(['node', os.path.join(RAIZ, 'ferramentas', 'montar.js')], check=True, cwd=RAIZ, capture_output=True)
h = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
FIM = 'abreRota();\n}\n</script>'
assert h.count(FIM) == 1, 'index.html montado sem o ponto de entrada esperado'
h = h.replace(FIM, 'window.__ev=s=>eval(s);abreRota();\n}\n</script>')
F = [0, 0]


def ok(nome, cond, extra=''):
    F[0 if cond else 1] += 1
    print(('ok   ' if cond else 'FALHA') + ' ' + nome + ('' if cond else '  >> ' + str(extra)[:600]))


with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1100, 'height': 800})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))

    def rota(r):
        u = r.request.url
        if u.startswith('http://forja.test/lib/') or u.startswith('http://forja.test/modelos/'):
            caminho = os.path.join(RAIZ, u.split('forja.test/')[1].split('?')[0])
            if os.path.exists(caminho):
                tipo = 'application/pdf' if caminho.endswith('.pdf') else 'text/javascript'
                return r.fulfill(body=open(caminho, 'rb').read(), content_type=tipo)
            return r.fulfill(status=404, body='')
        if u.split('#')[0] == 'http://forja.test/':
            return r.fulfill(body=h, content_type='text/html')
        return r.abort()

    g.route('**/*', rota)
    g.goto('http://forja.test/')
    g.wait_for_timeout(600)
    ok('a ficha tem o botão Exportar PDF e a ação existe',
       g.evaluate("()=>typeof act.exportarPdf==='function'"))

    # a ficha de exemplo (guerreiro 5, atributos 10) é só um personagem para conferir os números
    g.evaluate("""async()=>{await carregaFicha();window.__f=fichaDeExemplo('guerreiro',5,'','2014',10);}""")
    # um truque e uma magia de 1º círculo preparada, para conferir as linhas de magia e a caixinha
    g.evaluate("""()=>{window.__f.magias=[{nome:'Luz',nv:0,prep:false,cls:'mago'},{nome:'Mísseis Mágicos',nv:1,prep:true,cls:'mago'}];}""")
    tem_modelo = os.path.exists(MODELO)

    if not tem_modelo:
        # sem o modelo (como no GitHub): a tela avisa, sem travar
        g.evaluate("()=>{window.__m=null;modulo('exportar-pdf').then(M=>M.baixaFichaPdf(window.__f))}")
        g.wait_for_selector('#modalroot h3', timeout=10000)
        ok('sem o modelo, avisa na tela', 'Não consegui exportar o PDF' in g.inner_text('#modalroot'),
           g.inner_text('#modalroot'))
    else:
        r = g.evaluate("""async()=>{
          const M=await modulo('exportar-pdf'), f=window.__f, c=calcula(f), V=M.fichaPdfValores(f,c);
          const lib=await import(new URL(window.PDFLIB_URL||'lib/pdf-lib.esm.min.js',document.baseURI).href);
          const bytes=await M.fichaPdfGera(f);
          const doc=await lib.PDFDocument.load(bytes), form=doc.getForm();
          const lidos={};
          for(const k of Object.keys(V)){
            try{lidos[k]=typeof V[k]==='boolean'?form.getCheckBox(k).isChecked():(form.getTextField(k).getText()||'')}catch(e){lidos[k]='ERRO:'+e.message}
          }
          const diferentes=Object.keys(V).filter(k=>lidos[k]!==V[k]).map(k=>[k,V[k],lidos[k]]);
          return {diferentes, V, tamanho:bytes.length, atr:{for:c.at.for,mod:c.m.for,ca:c.ca,pv:c.pv,pb:c.pb}, saves:c.svP, pericias:f.skills};
        }""")
        ok('os campos voltam iguais ao que foi escrito', r['diferentes'] == [], r['diferentes'][:5])
        ok('a ficha tem o nome de classe e nível', r['V']['ClassLevel'] == 'Guerreiro 5', r['V']['ClassLevel'])
        ok('força e modificador batem com a ficha',
           r['V']['STR'] == str(r['atr']['for']) and r['V']['STRmod'] == ('+' if r['atr']['mod'] >= 0 else '') + str(r['atr']['mod']),
           r['V'].get('STR'))
        ok('CA e PV batem com a ficha', r['V']['AC'] == str(r['atr']['ca']) and r['V']['HPMax'] == str(r['atr']['pv']),
           [r['V']['AC'], r['V']['HPMax']])
        ok('arquivo PDF não vazio', r['tamanho'] > 10000, r['tamanho'])
        ok('truque e magia de 1º círculo nas linhas certas',
           r['V']['Spells 1014'] == 'Luz' and r['V']['Spells 1015'] == 'Mísseis Mágicos', [r['V'].get('Spells 1014'), r['V'].get('Spells 1015')])
        ok('magia preparada marca a caixinha da linha', r['V']['Check Box 251'] is True, r['V'].get('Check Box 251'))
        ok('salvaguardas proficientes marcadas', all(bool(r['V'][{'for':'Check Box 11','des':'Check Box 18','con':'Check Box 19','int':'Check Box 20','sab':'Check Box 21','car':'Check Box 22'}[a]]) == bool((r['saves'] or {}).get(a)) for a in ['for','des','con','int','sab','car']), r['saves'])
        with g.expect_download() as d:
            g.evaluate("()=>modulo('exportar-pdf').then(M=>M.baixaFichaPdf(window.__f))")
        d.value.save_as(os.path.join(SAIDA, 'ficha_pdf.pdf'))
        ok('baixa um arquivo .pdf', d.value.suggested_filename.endswith('.pdf'), d.value.suggested_filename)

    ok('nenhum erro de script', erros == [], erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
raise SystemExit(1 if F[1] else 0)
