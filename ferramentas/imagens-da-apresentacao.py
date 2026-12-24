"""Fotografa uma ficha de cada sistema para os cartões da apresentação (#entrada): imagens/ficha-<sistema>.webp.
Rode depois de mudar o visual das fichas: node ferramentas/montar.js && python ferramentas/imagens-da-apresentacao.py
(precisa de playwright e Pillow; as fontes vêm do Google Fonts, então a máquina precisa de internet)"""
import io
import os
from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECORTE = {'x': 66, 'y': 72, 'width': 800, 'height': 500}
FICHAS = """()=>{exemplo();const lyra=F();lyra.id='fx';fichas.fx=lyra;
  const kira=norm(clone(lyra));Object.assign(kira,{id:'sx',nome:'Kira Von',mundo:'sw5e',sis:'2014',packs:['sw5e'],especie:'human',classes:[{c:'sw_consular',n:2,sk:''}]});
  kira.pv.atual=calc(kira).pv;fichas.sx=kira;
  fichas.cp1=norm({id:'cp1',sis:'cpr',nome:'Agulha',cp:{papel:'solo',hab:4,at:{int:5,ref:8,des:6,tec:5,cool:6,fvo:6,sor:5,mov:6,tco:6,emp:6},
    armad:{corpo:{k:'kevlar',n:'Kevlar',pb:7,pbAt:6}},per:{armas_curtas:6,evasao:6}}})}"""


def fotografa(pagina, sistema, ficha):
    pagina.evaluate(f"poeModo('{sistema}');abreFicha('{ficha}')")
    pagina.wait_for_timeout(1500)
    foto = Image.open(io.BytesIO(pagina.screenshot(clip=RECORTE))).convert('RGB').resize((800, 500), Image.LANCZOS)
    foto.save(os.path.join(RAIZ, 'imagens', f'ficha-{sistema}.webp'), quality=82, method=6)


def principal(prepara=lambda contexto: None):
    os.makedirs(os.path.join(RAIZ, 'imagens'), exist_ok=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        contexto = navegador.new_context(viewport={'width': 1366, 'height': 820}, device_scale_factor=2, color_scheme='dark', reduced_motion='reduce')
        prepara(contexto)
        pagina = contexto.new_page()
        pagina.add_init_script("localStorage.setItem('forja.semconta','1')")
        pagina.goto('file://' + os.path.join(RAIZ, 'index.html') + '#inicio')
        pagina.wait_for_timeout(1500)
        pagina.evaluate(FICHAS)
        for sistema, ficha in (('dnd', 'fx'), ('sw5e', 'sx'), ('cpr', 'cp1')):
            fotografa(pagina, sistema, ficha)
        navegador.close()


if __name__ == '__main__':
    principal()
