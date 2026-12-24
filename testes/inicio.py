"""Tela principal: brasas animadas, botão de desligar, movimento reduzido, d20, ícones, colunas da ficha e criação. Uso: python testes/inicio.py"""
import os,re,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SAIDA=os.environ.get('SAIDA') or os.path.join(RAIZ,'testes','saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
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
        y=ev('JSON.stringify(BRASAS.ps.map(p=>[p.d,p.y]))');pg.wait_for_timeout(600)
        ok(nome+': brasas sobem',ev('(()=>{const a=%s;let s=0,n=0;BRASAS.ps.forEach((p,i)=>{if(p.d===a[i][0]){n++;if(p.y<a[i][1])s++}});return n>5&&s===n})()'%y))
        ok(nome+': não criam rolagem lateral',ev('document.documentElement.scrollWidth<=innerWidth'))
        ok(nome+': não atrapalham o toque',ev("(()=>{const r=$('.cta .btn').getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).dataset.a==='nova'})()"))
        ok(nome+': d20 com o número à mostra',ev("$('#d20big text').getBoundingClientRect().width>8"))
        # d20: um toque gira e para no número; 1 apaga as brasas, 20 atiça
        pg.click('#d20wrap');pg.wait_for_timeout(350);ok(nome+': d20 gira ao tocar',ev("!!D20_DA_TELA.raf&&$('#d20gira').children.length===2&&$('#d20gira path').getAttribute('d').length>60"));ev("window._n=D20_DA_TELA.n;d20Rola(7)");pg.wait_for_timeout(1900)
        ok(nome+': d20 para num número de 1 a 20',ev("!D20_DA_TELA.raf&&D20_DA_TELA.n>=1&&D20_DA_TELA.n<=20&&$('#d20n').textContent===String(D20_DA_TELA.n)&&$('#d20est').style.display===''"))
        ev('d20Rola(20)');pg.wait_for_timeout(3600);f=ev("BRASAS.ps.length");ok(nome+': 20 atiça a forja',ev("document.body.dataset.d20==='fogo'&&getComputedStyle($('#clarao')).opacity>.9&&BRASAS.i>1.8&&BRASAS.ps.length>BRASAS.n*1.6"),f);pg.screenshot(path=os.path.join(SAIDA,'d20_fogo_%s.png'%nome))
        ev('d20Rola(1)');pg.wait_for_timeout(4600);ok(nome+': 1 congela e apaga as brasas',ev("document.body.dataset.d20==='gelo'&&document.querySelectorAll('.d20geada').length>20")and ev(PIX)==0,ev(PIX));pg.screenshot(path=os.path.join(SAIDA,'d20_gelo_%s.png'%nome))
        ev('d20Rola(9)');pg.wait_for_timeout(4500);ok(nome+': outro número volta ao normal',ev("!document.body.dataset.d20&&!document.querySelector('.d20geada')&&BRASAS.ps.length<=BRASAS.n+2&&BRASAS.i>.8&&BRASAS.i<1.3")and ev(PIX)>10,ev('[BRASAS.ps.length,BRASAS.n,BRASAS.i]'))
        ev("location.hash='#oficina'");pg.wait_for_timeout(400);ok(nome+': param fora da tela principal',ev("!BRASAS.raf&&getComputedStyle($('#brasas')).display==='none'"))
        ev("location.hash='#inicio'");pg.wait_for_timeout(400);ok(nome+': voltam com a tela principal',ev('!!BRASAS.raf'))
        pg.click('#brBt');pg.wait_for_timeout(200);ok(nome+': botão desliga',ev("!BRASAS.raf&&/^Ligar/.test($('#brBt').textContent)"))
        pg.reload();pg.wait_for_timeout(900);ok(nome+': escolha fica guardada',ev('!BRASAS.raf'));pg.click('#brBt');pg.wait_for_timeout(200);ok(nome+': botão liga de novo',ev('!!BRASAS.raf'))
        ev('loginTela()');pg.wait_for_timeout(300);ok(nome+': param atrás da tela de entrada',ev('!BRASAS.raf'));ev('fecharLogin()');pg.wait_for_timeout(200);ok(nome+': voltam ao fechar a entrada',ev('!!BRASAS.raf'))
        ok(nome+': sem erros de página',not pg.erros,pg.erros[:3]);cx.close()
    # todo emoji da interface tem ícone próprio; os da biblioteca de tokens (linhas marcadas) ficam de fora
    tem={int(x[2:],16) for x in re.search(r'/\*ic\*/.*?unicode-range:([^}]*)\}',h,re.S).group(1).split(',')};corpo=re.sub(r'/\*ic\*/.*?/\*fim-ic\*/','',h,flags=re.S)
    sem={c for l in corpo.split('\n') if not re.search(r"\['(Montarias|Bestas|Monstros|Pessoas|Objetos|Marcadores)',|MON_EMO=|function monEmo",l) for c in l if 0x1F000<=ord(c)<=0x1FAFF and ord(c) not in tem};ok('todo emoji da interface tem ícone',not sem,''.join(sem));ok('nenhum emoji colorido à força',not [l for l in corpo.split('\n') if '\ufe0f' in l and not re.search(r"\['(Montarias|Bestas|Monstros|Pessoas|Objetos|Marcadores)',|MON_EMO=",l)]);ok('nome novo do site','<title>A Forja</title>' in h and 'Forja de Fichas</' not in h)
    for nome,w in(('computador',1366),('celular',390)):
        cx=b.new_context(viewport={'width':w,'height':844});pg=abre(cx);ev=lambda s:pg.evaluate('s=>window.__ev(s)',s)
        ev('act.exemplo({dataset:{}})');pg.wait_for_timeout(500)
        ok(nome+': sem "Ler mais" num nome curto',ev("[...document.querySelectorAll('.sum .lermais')].every(b=>b.hidden)"))
        for t in('geral','combate','inv','perso'):
            ev("abaDaFicha='%s';desenhaFicha()"%t);pg.wait_for_timeout(120)
            if w>860:
                d=0 if ev("!!$('#v-ficha .cols1')") else ev("(()=>{const[a,b]=$('#v-ficha .cols').children;return Math.abs(a.offsetHeight-b.offsetHeight)/Math.max(a.offsetHeight,b.offsetHeight)})()");ok(nome+': colunas equilibradas em '+t,d<(.01 if t!='inv' else .25),round(d,2))
                x=ev("$('#v-ficha .cols').innerText");ev('desenhaFicha()');ok(nome+': blocos não pulam de lugar em '+t,x==ev("$('#v-ficha .cols').innerText"))
            else:ok(nome+': sem rolagem lateral em '+t,ev('document.documentElement.scrollWidth<=innerWidth'))
        ev("abaDaFicha='inv';desenhaFicha()");pg.wait_for_timeout(150);ok(nome+': botões não espremem o nome do item',ev("[...document.querySelectorAll('#v-ficha .rs>div:first-child')].every(e=>e.getBoundingClientRect().width>=205)"))
        if w<860:
            ev("abaDaFicha='geral';desenhaFicha();scrollTo(0,400)");pg.wait_for_timeout(100);ok('celular: barra no pé com vida e cinco partes',ev("(()=>{const b=$('#v-ficha .fbar'),r=b.getBoundingClientRect();return Math.abs(r.bottom-innerHeight)<2&&/PV \\d+\\/\\d+/.test(b.innerText)&&b.querySelectorAll('nav button').length===5&&getComputedStyle($('#v-ficha .tabs')).display==='none'})()"))
            pg.click('.fbar nav [data-v=inv]');pg.wait_for_timeout(250);ok('celular: barra troca de parte e volta ao topo',ev("abaDaFicha==='inv'&&scrollY===0&&$('.fbar [data-v=inv]').classList.contains('on')&&$('#v-ficha .stats').offsetHeight===0"))
            pg.click('[data-a=fbmais]');pg.wait_for_timeout(100);pg.click('.fbmais [data-v=notas]');pg.wait_for_timeout(250);ok('celular: Mais abre as outras partes',ev("abaDaFicha==='notas'&&$('.fbmais').hidden"))
            ok('celular: dado não cobre a barra',ev("$('.fab').getBoundingClientRect().bottom<=$('.fbar').getBoundingClientRect().top+1"))
            pg.focus('#v-ficha textarea, #v-ficha input[type=search]');ok('celular: barra some ao digitar',ev("getComputedStyle($('.fbar')).display==='none'"));ev('document.activeElement.blur()')
        else:ok('computador: sem barra no pé',ev("!$('#v-ficha .fbar')&&$('#v-ficha .tabs').offsetHeight>20"))
        ev("vaiPara('oficina')");pg.wait_for_timeout(250)
        for k in('sub','tal','esp','bg','mag','arma','armd','item','mon','tok','tab'):
            ev("act.oftipo({dataset:{v:'%s'}})"%k)
            if not ev("!!$('.ofv h2')&&!!$('.ofv [data-a=hbnovo]')&&document.documentElement.scrollWidth<=innerWidth&&$('%s').offsetHeight>20"%('.ofn' if w>860 else '#of-s')):ok(nome+': oficina vazia em '+k,False)
        ok(nome+': oficina orienta em todos os tipos',ev("Object.keys(TIPOS).every(k=>TEXTOS_DOS_TIPOS[k]&&GRUPOS_DA_OFICINA.some(g=>g[1].includes(k)))"));ev("vaiPara('ficha')");pg.wait_for_timeout(250)
        if w<860:ev("abaDaFicha='combate';desenhaFicha()");ok('celular: ataques logo depois dos PV',ev("(()=>{const y=q=>$('#v-ficha '+q).getBoundingClientRect().top,a=y('.atq');return y('.hp')<a&&[...document.querySelectorAll('#v-ficha .cbt .card:not(.hp):not(.atq)')].every(e=>e.getBoundingClientRect().top>a)})()"));ok('celular: PV é o primeiro número',ev("$('.stpv').getBoundingClientRect().left<=$('.stats').getBoundingClientRect().left+2"))
        ev("vaiPara('inicio')");pg.wait_for_timeout(300);ok(nome+': continuar com a última ficha',ev("!$('#retorno').hidden&&$('#retorno h1').textContent===fichaAberta().nome&&$('.apres').offsetHeight===0"))
        # conta com nome comprido e mesa aberta: nada vaza nem se sobrepõe
        ev("usuarioLogado={id:'x',user_metadata:{nick:'Yan, o Desenvolvedor'}};SESSAO={id:'S',nome:'A Queda da Cidade de Vidro'};$('#contaBtn').hidden=false;typeof contaPinta==='function'?contaPinta():$('#contaBtn').textContent='👤 Yan, o Desenvolvedor';desenhaContinuar()");pg.wait_for_timeout(150)
        ok(nome+': nada vaza no topo e nos botões',ev("(()=>{const V=[...document.querySelectorAll('#retorno .btn,.top>*:not([hidden])')].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].width);return V.every(([e,r])=>r.left>=0&&r.right<=innerWidth+1&&r.height<70)&&V.every(([a,x],i)=>V.every(([b,y],j)=>i>=j||x.right<=y.left+1||y.right<=x.left+1||x.bottom<=y.top+1||y.bottom<=x.top+1))&&[...document.querySelectorAll('#retorno .btn')].every(b=>b.scrollWidth<=b.clientWidth+1)})()"));pg.screenshot(path=os.path.join(SAIDA,'inicio_conta_%s.png'%nome));ev("SESSAO=null;usuarioLogado=null;$('#contaBtn').hidden=true;desenhaContinuar()")
        pg.click('#retorno [data-a=abrir]');pg.wait_for_timeout(300);ok(nome+': botão abre a ficha',ev("view==='ficha'"))
        ev("act.nova()");pg.wait_for_timeout(300);ok(nome+': criação começa pelo nome, livros recolhidos',ev("$('#w-nome').getBoundingClientRect().top<$('#livrosAbertosNoAssistente').getBoundingClientRect().top&&!$('#livrosAbertosNoAssistente').open"))
        pg.click('#wzLiv>summary');pg.wait_for_timeout(100);ev('desenhaAssistente()');ok(nome+': livros continuam abertos ao mudar algo',ev("$('#livrosAbertosNoAssistente').open"))
        ev('scrollTo(0,1e6)');pg.wait_for_timeout(100);ok(nome+': barra de passos não cobre o fim da página',ev("$('.nav').getBoundingClientRect().top>=$('#livrosAbertosNoAssistente').getBoundingClientRect().bottom-1"))
        ok(nome+': sem erros de página na ficha',not pg.erros,pg.erros[:3]);cx.close()
    cx=b.new_context(reduced_motion='reduce');pg=abre(cx);ok('movimento reduzido: sem brasas e sem botão',pg.evaluate('s=>window.__ev(s)',"!BRASAS.raf&&$('#brBt').hidden"));ok('movimento reduzido: d20 muda sem girar',pg.evaluate('s=>window.__ev(s)',"(d20Rola(20),!D20_DA_TELA.raf&&$('#d20n').textContent==='20'&&document.body.dataset.d20==='fogo')"));cx.close();b.close()
sys.exit(1 if ruim else 0)
