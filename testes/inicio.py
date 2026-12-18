"""Tela principal: brasas animadas, botão de desligar, movimento reduzido, d20, ícones, colunas da ficha e criação. Uso: python testes/inicio.py"""
import os,re,sys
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
    # todo emoji da interface tem ícone próprio; os da biblioteca de tokens (linhas marcadas) ficam de fora
    tem={int(x[2:],16) for x in re.search(r'/\*ic\*/.*?unicode-range:([^}]*)\}',h,re.S).group(1).split(',')};corpo=re.sub(r'/\*ic\*/.*?/\*fim-ic\*/','',h,flags=re.S)
    sem={c for l in corpo.split('\n') if not re.search(r"\['(Montarias|Bestas|Monstros|Pessoas|Objetos|Marcadores)',|MON_EMO=|function monEmo",l) for c in l if 0x1F000<=ord(c)<=0x1FAFF and ord(c) not in tem};ok('todo emoji da interface tem ícone',not sem,''.join(sem))
    for nome,w in(('computador',1366),('celular',390)):
        cx=b.new_context(viewport={'width':w,'height':844});pg=abre(cx);ev=lambda s:pg.evaluate('s=>window.__ev(s)',s)
        ev('act.exemplo({dataset:{}})');pg.wait_for_timeout(500)
        ok(nome+': sem "Ler mais" num nome curto',ev("[...document.querySelectorAll('.sum .lermais')].every(b=>b.hidden)"))
        for t in('geral','combate','inv','perso'):
            ev("tab='%s';renderFicha()"%t);pg.wait_for_timeout(120)
            if w>860:
                d=ev("(()=>{const[a,b]=$('#v-ficha .cols').children;return Math.abs(a.offsetHeight-b.offsetHeight)/Math.max(a.offsetHeight,b.offsetHeight)})()");ok(nome+': colunas equilibradas em '+t,d<(.01 if t!='inv' else .2),round(d,2))
                x=ev("$('#v-ficha .cols').innerText");ev('renderFicha()');ok(nome+': blocos não pulam de lugar em '+t,x==ev("$('#v-ficha .cols').innerText"))
            else:ok(nome+': sem rolagem lateral em '+t,ev('document.documentElement.scrollWidth<=innerWidth'))
        ev("tab='inv';renderFicha()");pg.wait_for_timeout(150);ok(nome+': botões não espremem o nome do item',ev("[...document.querySelectorAll('#v-ficha .rs>div:first-child')].every(e=>e.getBoundingClientRect().width>=205)"))
        if w<860:ev("tab='combate';renderFicha()");ok('celular: ataques logo depois dos PV',ev("(()=>{const y=q=>$('#v-ficha '+q).getBoundingClientRect().top,a=y('.atq');return y('.hp')<a&&[...document.querySelectorAll('#v-ficha .cbt .card:not(.hp):not(.atq)')].every(e=>e.getBoundingClientRect().top>a)})()"));ok('celular: PV é o primeiro número',ev("$('.stpv').getBoundingClientRect().left<=$('.stats').getBoundingClientRect().left+2"))
        ev("go('inicio')");pg.wait_for_timeout(300);ok(nome+': continuar com a última ficha',ev("!$('#retorno').hidden&&$('#retorno h1').textContent===F().nome&&$('.apres').offsetHeight===0"))
        pg.click('#retorno [data-a=abrir]');pg.wait_for_timeout(300);ok(nome+': botão abre a ficha',ev("view==='ficha'"))
        ev("act.nova()");pg.wait_for_timeout(300);ok(nome+': criação começa pelo nome, livros recolhidos',ev("$('#w-nome').getBoundingClientRect().top<$('#wzLiv').getBoundingClientRect().top&&!$('#wzLiv').open"))
        pg.click('#wzLiv>summary');pg.wait_for_timeout(100);ev('renderWz()');ok(nome+': livros continuam abertos ao mudar algo',ev("$('#wzLiv').open"))
        ev('scrollTo(0,1e6)');pg.wait_for_timeout(100);ok(nome+': barra de passos não cobre o fim da página',ev("$('.nav').getBoundingClientRect().top>=$('#wzLiv').getBoundingClientRect().bottom-1"))
        ok(nome+': sem erros de página na ficha',not pg.erros,pg.erros[:3]);cx.close()
    cx=b.new_context(reduced_motion='reduce');pg=abre(cx);ok('movimento reduzido: sem brasas e sem botão',pg.evaluate('s=>window.__ev(s)',"!BR.raf&&$('#brBt').hidden"));cx.close();b.close()
sys.exit(1 if ruim else 0)
