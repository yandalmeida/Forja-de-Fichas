"""A mesa em repouso não grava nada, e ficha nova ou trocada aparece para todos sem recarregar. Uso: python testes/mesa_ao_vivo.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F = [0, 0]


def ok(n, c, x=''):
    F[0 if c else 1] += 1
    print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))


MEDE = """async ms => { const antes = window.__ecos || 0; await new Promise(r => setTimeout(r, ms)); return (window.__ecos || 0) - antes }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--process-per-site'])
    cx = b.new_context(viewport={'width': 1400, 'height': 900}, reduced_motion='reduce')
    cx.route('**/*', lambda r: r.fulfill(body='{"v":""}', content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h, content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs = []

    def nova(u):
        g = cx.new_page()
        g.on('pageerror', lambda e: errs.append(u + ': ' + str(e)))
        return g

    E = lambda g, x: g.evaluate('s=>window.__ev(s)', x)

    def espera(g, x, ms=2500):
        """quantos ms até a expressão valer (None = não valeu a tempo)"""
        t = time.time()
        while (time.time() - t) * 1000 < ms:
            if E(g, x):
                return round((time.time() - t) * 1000)
            g.wait_for_timeout(40)
        return None

    s = nova('seed')
    s.goto('http://forja.test/?u=seed')
    s.wait_for_timeout(500)
    E(s, 'exemplo()||1')
    f = json.loads(E(s, 'JSON.stringify(arrumaFicha(clone(Object.values(fichas)[0])))'))
    # paladino com ficha privada, anel e cor: publica no token a aura e a aparência, cada uma com várias chaves
    f.update(dono='ana', id='fA', nome='Lia', sis='2024', classes=[{'c': 'paladino', 'n': 7}], tokAnel={'e': 'prata', 'g': 'brilho', 'w': 'normal', 'c2': '#1100ff'}, tokCor='#0f005c')
    f.pop('pvPub', None)
    f.pop('tokImg', None)
    # foto enquadrada junto com o anel: era a combinação que fazia a mesa regravar o token a cada 3 s, sem parar (26/12)
    f.update(foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', fotoPos={'r': 0.666, 'x': 0, 'y': 0, 'z': 1})
    db = {
        'sessoes': [{'id': 'S', 'nome': 'Mesa', 'mestre': 'gm', 'tema': None, 'tema_v': 0}],
        'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fA', 'data': {**f, 'updatedAt': 1}, 'updated_at': '1'}],
        'sessao_membros': [{'user_id': 'gm', 'nick': 'gm', 'ficha_id': None, 'sessao': 'S', 'privada': True}, {'user_id': 'ana', 'nick': 'ana', 'ficha_id': 'fA', 'sessao': 'S', 'privada': True}],
        'sessao_mapa': [{'sessao': 'S', 'v': 1, 'iv': 0, 'w': 1500, 'h': 1050, 'grade': {'on': True, 'cel': 70, 'ox': 0, 'oy': 0, 'm': 1.5, 'cor': 'escura'}, 'fog': ''}],
        'sessao_tokens': [{'id': 'tA', 'sessao': 'S', 'dono': 'ana', 'membro': 'ana', 'nome': 'Lia', 'cor': None, 'img': None, 'img2': None, 'x': 315, 'y': 315, 'tam': 1, 'oculto': False, 'dados': {}}],
    }
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}', db)
    s.close()
    G = nova('gm')
    G.goto('http://forja.test/?u=gm#sessao')
    P = nova('ana')
    P.goto('http://forja.test/?u=ana#sessao')
    P.wait_for_timeout(1500)
    for g in (G, P):
        E(g, "abaDaSessao='mapa';desenhaMesa()")
    P.wait_for_timeout(6000)

    dados = E(G, "JSON.stringify(MAPA.toks.get('tA').dados)")
    ok('aura e aparência publicadas no token', '"aup"' in dados and '"vis"' in dados and '"anel"' in dados and '"pos"' in dados, dados)
    n = P.evaluate(MEDE, 7000)
    ok('mesa parada não grava nada no banco', n == 0, f'{n} gravações em 7 s')
    E(P, 'puxaMembros();puxaMembros()')
    n = P.evaluate(MEDE, 2500)
    ok('buscar os membros não regrava a aura', n == 0, n)

    # ficha feita em outra aba do mesmo aparelho, com a mesa aberta
    E(P, "abaDaSessao='mesa';desenhaMesa()")
    A = nova('ana')
    A.goto('http://forja.test/?u=ana#inicio')
    A.wait_for_timeout(1200)
    E(A, "(()=>{const n=clone(fichas.fA);n.id='fB';n.nome='Bruna Nova';n.tokAnel=undefined;salvaFicha(n)})()")
    t = espera(P, "[...document.querySelectorAll('[data-sesf] option')].some(o=>o.textContent==='Bruna Nova')", 4000)
    ok('ficha nova entra na lista da mesa sem recarregar', t is not None, t)
    if t is None:
        E(P, 'desenhaMesa()')
    ok('a escolha atual continua marcada', E(P, "document.querySelector('[data-sesf]').value") == 'fA')
    A.close()

    # escolher o personagem: o mestre vê logo
    P.bring_to_front()
    P.select_option('[data-sesf]', 'fB')
    t = espera(G, "((membrosDaMesa.find(m=>m.user_id==='ana')||{}).ficha||{}).nome==='Bruna Nova'")
    ok('o mestre vê o personagem trocado em até 2,5 s', t is not None, E(G, "JSON.stringify((membrosDaMesa.find(m=>m.user_id==='ana')||{}).ficha_id)"))

    # ficha criada e escolhida no mesmo instante: não pode chegar vazia
    E(P, "(()=>{const n=clone(fichas.fB);n.id='fC';n.nome='Caio Agora';salvaFicha(n);escolhePersonagemDaMesa('fC')})()")
    t = espera(G, "((membrosDaMesa.find(m=>m.user_id==='ana')||{}).ficha||{}).nome==='Caio Agora'")
    ok('ficha recém-criada chega inteira ao mestre', t is not None, E(G, "JSON.stringify(membrosDaMesa.map(m=>[m.ficha_id,(m.ficha||{}).nome]))"))

    # mudança na ficha
    P.wait_for_timeout(800)
    E(G, 'puxaMembros()')  # acabou de buscar: antes, isto fazia o próximo aviso esperar 3 s
    P.wait_for_timeout(200)
    E(P, "(()=>{fichas.fC.pv.atual=3;salvaFicha(fichas.fC)})()")
    t = espera(G, "((((membrosDaMesa.find(m=>m.user_id==='ana')||{}).ficha||{}).pv)||{}).atual===3")
    ok('mudança na ficha privada chega ao mestre em até 2 s', t is not None and t <= 2000, t)
    # a mesma coisa com a ficha aberta para a mesa
    P.evaluate("()=>window.__ev(`SUPABASE.from('sessao_membros').update({privada:false}).eq('user_id','ana').then(()=>0)`)")
    E(P, "puxaMembros();mandaParaMesa('mb',{})")
    P.wait_for_timeout(1500)
    E(G, 'puxaMembros()')
    P.wait_for_timeout(200)
    E(P, "(()=>{fichas.fC.nome='Caio Bravo';salvaFicha(fichas.fC)})()")
    t = espera(G, "((membrosDaMesa.find(m=>m.user_id==='ana')||{}).ficha||{}).nome==='Caio Bravo'")
    ok('mudança na ficha aberta chega em até 2 s', t is not None and t <= 2000, t)
    # alguém entra na mesa
    P.evaluate("()=>{const d=JSON.parse(localStorage.DB);d.sessao_membros.push({user_id:'bia',nick:'Bia',ficha_id:null,sessao:'S',privada:true});localStorage.DB=JSON.stringify(d)}")
    B = nova('bia')
    B.goto('http://forja.test/?u=bia#sessao')
    t = espera(G, "membrosDaMesa.some(m=>m.user_id==='bia')", 6000)
    ok('quem entra aparece para os outros na hora', t is not None, t)
    ok('sem erros de página', not errs, errs)
    b.close()
print(F)
sys.exit(1 if F[1] else 0)
