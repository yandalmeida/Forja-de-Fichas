"""Mede quanto a versão publicada pesa e demora para abrir num celular comum.
Uso: python ferramentas/medir.py            (roda node construir.js antes)
     python ferramentas/medir.py --sem-construir

Serve a pasta publico/ comprimida (gzip, como a Vercel), com rede de celular (4G lento: 150 ms, 1,6 Mbit/s)
e processador 4× mais lento, numa primeira visita (nada guardado). Mede, para cada cenário:
  KB      bytes que vieram pela rede até a tela ficar pronta
  pronta  segundos da navegação até a tela aparecer pronta para uso
  script  segundos que o processador passou rodando JavaScript até ali
No fim, a conta de quem volta depois de uma versão nova: os arquivos de publico/d/ ficam guardados para sempre
(vercel.json: immutable), então o aparelho só baixa a página e o que mudou.
"""
import os,sys,gzip,time,threading,subprocess,http.server
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(RAIZ,'publico')
if '--sem-construir' not in sys.argv:
    r=subprocess.run(['node',os.path.join(RAIZ,'construir.js')],capture_output=True,text=True)
    if r.returncode:print(r.stderr);sys.exit(1)
CACHE={}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/') or 'index.html';f=os.path.join(PUB,p)
        if not os.path.isfile(f):s.send_response(404);s.end_headers();return
        if p not in CACHE:CACHE[p]=gzip.compress(open(f,'rb').read(),6)
        b=CACHE[p];tipo={'html':'text/html','js':'text/javascript','json':'application/json'}.get(p.split('.')[-1],'application/octet-stream')
        s.send_response(200);s.send_header('Content-Type',tipo+'; charset=utf-8');s.send_header('Content-Encoding','gzip');s.send_header('Content-Length',str(len(b)));s.end_headers()
        try:s.wfile.write(b)
        except OSError:pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
CEN=[('D&D: tela inicial','dnd','',"#v-inicio:not([hidden]) .hero"),
     ('Cyberpunk: tela inicial','cpr','',"#v-inicio:not([hidden]) .hero"),
     ('D&D: abrir a ficha de exemplo','dnd','exemplo',"#v-ficha:not([hidden]) .sum")]
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
    for nome,sis,acao,sel in CEN:
        cx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);g=cx.new_page()
        g.add_init_script("localStorage.setItem('forja.semconta','1');localStorage.setItem('forja.perfil',JSON.stringify({sis:'%s'}))"%sis)
        cdp=cx.new_cdp_session(g);cdp.send('Network.enable');cdp.send('Performance.enable')
        cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8,'uploadThroughput':750e3/8})
        cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
        tot=[0];cdp.on('Network.loadingFinished',lambda e:tot.__setitem__(0,tot[0]+e['encodedDataLength']))
        t0=time.time();g.goto(U,wait_until='commit')
        if acao=='exemplo':g.wait_for_selector('[data-a=exemplo]',state='visible',timeout=120000);g.click('[data-a=exemplo]')
        g.wait_for_selector(sel,state='visible',timeout=120000);pronta=time.time()-t0
        m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
        res.append((nome,round(tot[0]/1024),round(pronta,1),round(m.get('ScriptDuration',0),1)));cx.close()
    b.close()
print(f"{'cenário':32} {'KB':>6} {'pronta':>7} {'script':>7}")
for n,kb,t,s in res:print(f"{n:32} {kb:6} {t:6.1f}s {s:6.1f}s")
gz=lambda f:len(gzip.compress(open(os.path.join(PUB,f),'rb').read(),6))//1024
pag=gz('index.html');apps=sorted(x for x in os.listdir(os.path.join(PUB,'d')) if x.startswith('app'))
print(f"\nVolta depois de uma versão nova (página {pag} KB + o que mudou):")
for a in apps:print(f"  muda só {a.rsplit('-',1)[0]:22} {pag+gz('d/'+a):5} KB")
print(f"  (com o aplicativo num arquivo só, qualquer mudança: {pag+sum(gz('d/'+a) for a in apps)} KB)")
