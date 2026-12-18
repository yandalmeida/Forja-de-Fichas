"""Tela principal: brasas animadas, botão de desligar, movimento reduzido e d20. Uso: python testes/inicio.py"""
import os,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
ruim=0
def ok(n,c,x=''):
    global ruim;print('ok   ' if c else 'FALHA',n,x);ruim+=not c
PIX="(()=>{const c=$('#brasas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>60)n++;return n})()"
with sync_playwright() as p:
    b=p.chromium.launch()
    def abre(cx):
        pg=cx.new_page();pg.erros=[];pg.on('pageerror',lambda e:pg.erros.append(str(e)));pg.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url=='http://forja.test/' else r.abort());pg.goto('http://forja.test/');pg.wait_for_timeout(900);return pg
    for nome,w,a in(('computador',1366,800),('celular',390,844)):
        cx=b.new_context(viewport={'width':w,'height':a});pg=abre(cx);ev=lambda s:pg.evaluate('s=>window.__ev(s)',s)
        ok(nome+': brasas desenhadas',ev(PIX)>20,ev(PIX))
        y=ev('JSON.stringify(BR.ps.map(p=>[p.d,p.y]))');pg.wait_for_timeout(600)
        ok(nome+': brasas sobem',ev('(()=>{const a=%s;let s=0,n=0;BR.ps.forEach((p,i)=>{if(p.d===a[i][0]){n++;if(p.y<a[i][1])s++}});return n>5&&s===n})()'%y))
        ok(nome+': não criam rolagem lateral',ev('document.documentElement.scrollWidth<=innerWidth'))
        ok(nome+': não atrapalham o toque',ev("(()=>{const r=$('.cta .btn').getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).dataset.a==='nova'})()"))
        ok(nome+': d20 com o número à mostra',ev("$('#d20big text').getBoundingClientRect().width>8"))
        ev("location.hash='#oficina'");pg.wait_for_timeout(400);ok(nome+': param fora da tela principal',ev("!BR.raf&&getComputedStyle($('#brasas')).display==='none'"))
        ev("location.hash='#inicio'");pg.wait_for_timeout(400);ok(nome+': voltam com a tela principal',ev('!!BR.raf'))
        pg.click('#brBt');pg.wait_for_timeout(200);ok(nome+': botão desliga',ev("!BR.raf&&/^Ligar/.test($('#brBt').textContent)"))
        pg.reload();pg.wait_for_timeout(900);ok(nome+': escolha fica guardada',ev('!BR.raf'));pg.click('#brBt');pg.wait_for_timeout(200);ok(nome+': botão liga de novo',ev('!!BR.raf'))
        ev('loginTela()');pg.wait_for_timeout(300);ok(nome+': param atrás da tela de entrada',ev('!BR.raf'));ev('fecharLogin()');pg.wait_for_timeout(200);ok(nome+': voltam ao fechar a entrada',ev('!!BR.raf'))
        ok(nome+': sem erros de página',not pg.erros,pg.erros[:3]);cx.close()
    cx=b.new_context(reduced_motion='reduce');pg=abre(cx);ok('movimento reduzido: sem brasas e sem botão',pg.evaluate('s=>window.__ev(s)',"!BR.raf&&$('#brBt').hidden"));cx.close();b.close()
sys.exit(1 if ruim else 0)
