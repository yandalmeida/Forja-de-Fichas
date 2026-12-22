"""Loja do inventário: catálogo, cesta, pagar com troco, sem custo, item mágico com base. Uso: python testes/loja.py"""
import os
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:500]))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1280,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort());g.goto('http://forja.test/');g.wait_for_timeout(900)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s);W=lambda t=200:g.wait_for_timeout(t)
    g.click('[data-a=exemplo]');W(400)
    E("(()=>{const f=F();f.moedas={po:20,pp:0,pc:0};save(f);tab='inv';renderFicha()})()");W()
    na=E("F().armas.length")
    g.click('[data-a=ljabre] >> nth=0');W()
    ok('loja abre com as moedas',g.locator('.loja').count()==1 and '20 po' in g.locator('.lj-ouro').inner_text())
    ok('catálogo tem armas, armaduras, poções e itens mágicos',all(E("itensDaLoja().some(x=>x.cat==='%s')"%c) for c in ['armas','armad','pocoes','magicos','equip']))
    g.fill('#lj-q','espada longa');W();g.locator('[data-a=ljadd]').first.click();W()
    g.fill('#lj-q','corda');W();g.locator('[data-a=ljadd]').first.click();W()
    ok('cesta soma 16 po',E("totalDaCesta()")==16,E("totalDaCesta()"))
    g.click('[data-a=ljok]');W(400)
    ok('pagou 16 po (sobram 4)',E("F().moedas.po")==4,E("JSON.stringify(F().moedas)"))
    ok('espada entrou nas armas e a corda nos itens',E("F().armas.length")==na+1 and E("F().itens.some(x=>/Corda/.test(x.n))"))
    # troco: 3 po pagando 2,5 po -> sobra 0 po 5 pp
    E("(()=>{const f=F();f.moedas={po:3,pp:0,pc:0};save(f)})()")
    ok('troco entre moedas',E("JSON.stringify(pagarComMoedas({po:3,pp:0,pc:0},250))")=='{"po":0,"pp":5,"pc":0}',E("JSON.stringify(pagarComMoedas({po:3,pp:0,pc:0},250))"))
    ok('sem moedas suficientes não paga',E("pagarComMoedas({po:1,pp:0,pc:0},250)") is None)
    # sem custo + armadura mágica com base escolhida
    g.click('[data-a=ljabre] >> nth=0');W();g.fill('#lj-q','armadura +1');W();g.locator('[data-a=ljadd]').first.click();W()
    g.select_option('[data-ljbase="0"]','placas');W()
    ok('preço soma a armadura base',E("LOJA.cesta[0].pr")>=1500,E("LOJA.cesta[0].pr"))
    ok('sem moedas o botão fica travado',g.locator('[data-a=ljok]').is_disabled())
    g.click('[data-a=ljpag][data-v="0"]');W();g.click('[data-a=ljok]');W(400)
    ok('sem custo: moedas iguais e Placas +1 na defesa',E("F().moedas.po")==3 and E("F().defesa.some(d=>d.n==='Placas +1'&&d.bonus===1)"),E("JSON.stringify(F().defesa.map(d=>d.n))"))
    # ficha repaginada: barra lateral, dicas, cartões que recolhem
    E("(()=>{const f=F();f.pv.atual=calc(f).pv;save(f);tab='combate';renderFicha()})()");W()
    ok('barra lateral no computador',g.locator('.flay>.flado').is_visible() and not g.locator('#v-ficha .stats').is_visible())
    pv0=E("F().pv.atual");g.fill('.flay .fl-v','3');g.click('.flay [data-a=flhp][data-v=d]');W(300)
    ok('dano pela barra lateral',E("F().pv.atual")==pv0-3,[pv0,E("F().pv.atual")])
    ok('dicas escondidas por padrão',g.locator('.dica').count()>0 and not g.locator('.dica').first.is_visible())
    g.click('[data-a=dicas]');W();ok('botão Dicas mostra os textos',g.locator('.dica').first.is_visible())
    g.click('[data-a=dicas]');W()
    ok('PV em Combate começa recolhido (já está na barra) com o resumo',E("$('#v-ficha .card.rcl').classList.contains('min')") and 'PV' in g.locator('#v-ficha .card.rcl .cres').first.inner_text())
    g.locator('#v-ficha .card.rcl>h3').nth(1).click(position={'x':5,'y':5});W()
    ok('cartão recolhe pelo título e continua recolhido',E("document.querySelectorAll('#v-ficha .card.rcl')[1].classList.contains('min')") and E("(renderFicha(),document.querySelectorAll('#v-ficha .card.rcl')[1].classList.contains('min'))"))
    g.locator('#v-ficha .card.rcl>h3').nth(1).click(position={'x':5,'y':5});W()
    E("tab='carac';renderFicha()");W();n0=g.locator('#v-ficha .ft:visible').count();g.fill('#ft-q','furtivo');W()
    ok('busca nas características',0<g.locator('#v-ficha .ft:visible').count()<n0,[n0,g.locator('#v-ficha .ft:visible').count()])
    g.fill('#ft-q','');E("tab='magias';renderFicha()");W()
    ok('sem erros de página',not er,er[:3])
    b.close()
print(F)
