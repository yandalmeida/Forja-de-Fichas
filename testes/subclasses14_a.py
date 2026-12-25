"""Subclasses de 2014 (PHB, Xanathar, Tasha), bloco A: bárbaro, bardo, bruxo, clérigo, druida e feiticeiro (40-ficha/202).
Uso: python testes/subclasses14_a.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1300, 'height': 900}); erros = []
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=300: g.wait_for_timeout(n)
    E("usuarioLogado=usuarioLogado||{id:'eu'}")
    E("""exemplo();(()=>{const base=Object.values(fichas)[0];
      const nova=(id,cls,extra)=>{const x=arrumaFicha(clone(base));Object.assign(x,{id,nome:id,classes:cls,res:{},magias:[],ordem:0,sis:'2014'},extra||{});
        x.at={for:16,des:14,con:16,int:10,sab:16,car:16};x.pv={atual:5,temp:0};fichas[id]=arrumaFicha(x);salvaFicha(fichas[id])};
      nova('guard',[{c:'barbaro',n:3,sk:'xge14_guardiao'}]);
      nova('arauto',[{c:'barbaro',n:14,sk:'xge14_arauto'}]);
      nova('besta',[{c:'barbaro',n:10,sk:'tce14_besta'}]);
      nova('selv',[{c:'barbaro',n:10,sk:'tce14_magiaselvagem'}]);
      nova('selv14',[{c:'barbaro',n:14,sk:'tce14_magiaselvagem'}]);
      nova('eloq',[{c:'bardo',n:3,sk:'tce14_eloquencia'}]);
      nova('hex',[{c:'bruxo',n:10,sk:'xge14_laminamaldita'}]);
      nova('insond',[{c:'bruxo',n:10,sk:'tce14_insondavel'}]);
      nova('forja',[{c:'clerigo',n:1,sk:'xge14_forja'}]);
      nova('sepul',[{c:'clerigo',n:2,sk:'xge14_sepultura'}],{magias:[{nome:'Curar Ferimentos',nv:1,prep:true}]});
      nova('paz',[{c:'clerigo',n:1,sk:'tce14_paz'}]);
      nova('fogo',[{c:'druida',n:2,sk:'tce14_fogoselvagem'}]);
      nova('espor',[{c:'druida',n:2,sk:'tce14_esporos'}]);
      nova('alma',[{c:'feiticeiro',n:1,sk:'xge14_almafavorecida'}]);
      nova('somb',[{c:'feiticeiro',n:6,sk:'xge14_sombras'}]);
      nova('temp',[{c:'feiticeiro',n:14,sk:'xge14_tempestade'}]);
      nova('guard24',[{c:'barbaro',n:3,sk:'xge_guardiao'}],{sis:'2024'})})()""")

    # chaves com prefixo do livro e níveis de 2024
    ok('temSub14 reconhece xge14_/tce14_ e a versão de 2024', E("temSub14a(fichas.guard,'barbaro','guardiao',3)&&temSub14a(fichas.guard24,'barbaro','guardiao',3)&&!temSub14a(fichas.besta,'barbaro','guardiao',3)"))

    # Protetor Ancestral
    r = json.loads(E("""(()=>{const s=SESSAO,av=avisaNaMesa;SESSAO=SESSAO||{id:'x'};avisaNaMesa=()=>{};
      MAPA.toks.set('ini',{id:'ini',dados:{efs:[{id:'e1',n:'Protetor Ancestral',src:'barb',due:1}]}});MAPA.toks.set('ali',{id:'ali',dados:{}});MAPA.toks.set('barb',{id:'barb',dados:{}});
      const a=protetorAncestralReduz(MAPA.toks.get('ali'),'ini',10,false),bb=protetorAncestralReduz(MAPA.toks.get('barb'),'ini',10,false),c=protetorAncestralReduz(MAPA.toks.get('ali'),'ini',10,true);
      ['ini','ali','barb'].forEach(k=>MAPA.toks.delete(k));SESSAO=s;avisaNaMesa=av;return JSON.stringify([a,bb,c])})()"""))
    ok('Protetor Ancestral: aliado resiste, o bárbaro não, cura não muda', r == [5, 10, 10], r)
    r = json.loads(E("""(()=>{const pc=pedeCondicoes,av=avisaNaMesa,T=[];pedeCondicoes=(...a)=>T.push(a);avisaNaMesa=()=>{};COMBATE.us={};
      const f={...fichas.guard,dmgX:{furia:true}};protetorAncestralMarca(f,{id:'barb'},['m1']);const sem=T.length;protetorAncestralMarca({...f,dmgX:{},relogios:{}},{id:'barb'},['m1']);
      pedeCondicoes=pc;avisaNaMesa=av;return JSON.stringify([sem,T.length,T[0]&&T[0][3]])})()"""))
    ok('Protetor Ancestral marca o primeiro acerto em fúria (due, até o começo do turno)', r[0] == 1 and r[1] == 1 and r[2]['due'] == 1 and r[2]['q'] == 'ini', r)

    # Aura da Tempestade
    ok('escolha do Ambiente da Tempestade existe', E("ESC.G.some(x=>x.id==='arauto'&&x.o.length===3)"))
    ok('valor da aura sobe com o nível', E("[valorDaTempestade(3),valorDaTempestade(5),valorDaTempestade(10),valorDaTempestade(20)].join()") == '2,3,4,6')
    ok('botão Aura da Tempestade no recurso de Fúria em fúria', E("botoesDasSubclasses14A({...fichas.arauto,dmgX:{furia:true}},{id:'furia'},'').includes('auratemp')") and E("botoesDasSubclasses14A(fichas.arauto,{id:'furia'},'')") == '')

    # Forma da Besta
    E("abreFicha('besta')"); W(300)
    E("mudaFicha(f=>{f.dmgX={furia:true}});desenhaFicha()"); W(200)
    nomes = E("fichas.besta.armas.filter(a=>a.bst).map(a=>a.nome).join()")
    ok('Forma da Besta: Mordida, Garras e Cauda na lista em fúria', nomes == 'Mordida,Garras,Cauda', nomes)
    g.screenshot(path=os.path.join(SAIDA, 'subclasses14a_besta.png'))
    E("mudaFicha(f=>{f.dmgX={}});desenhaFicha()"); W(200)
    ok('as armas naturais somem quando a fúria acaba', E("fichas.besta.armas.filter(a=>a.bst).length") == 0)
    r = json.loads(E("""(()=>{const s=SESSAO;SESSAO=SESSAO||{id:'x'};MAPA.toks.set('ata',{id:'ata',x:0,y:0,dados:{}});MAPA.toks.set('eu',{id:'eu',x:30,y:0,dados:{}});
      const f={...fichas.besta,dmgX:{furia:true}},c=calcula(f);const o=caudaDaBestaOpcao(f,c,MAPA.toks.get('eu'),{s:'ata',t:c.ca,n:12,ca:c.ca});
      const nada=caudaDaBestaOpcao({...f,dmgX:{},relogios:{}},c,MAPA.toks.get('eu'),{s:'ata',t:c.ca,n:12});
      ['ata','eu'].forEach(k=>MAPA.toks.delete(k));SESSAO=s;return JSON.stringify([o&&o.n,!!(o&&o.ac),nada])})()"""))
    ok('Cauda: reação de CA em fúria quando o atacante está perto', r == ['Cauda (Forma da Besta)', True, None], r)
    ok('Fúria Infecciosa e botão de uso', E("botoesDasSubclasses14A(fichas.besta,{n:'Fúria Infecciosa'},'').includes('furiainfec')"))

    # Surto Selvagem do bárbaro
    E("abreFicha('selv')"); W(200)
    E("(()=>{const s=SESSAO;SESSAO=null;surtoDoBarbaro();SESSAO=s})()"); W(100)
    ok('Surto Selvagem rola 1d8 e guarda o efeito', 1 <= (E("fichaAberta().surtoB") or 0) <= 8, E("fichaAberta().surtoB"))
    ok('Retaliação Instável no 10º, em fúria', E("reacoesDasSubclasses14A({...fichas.selv,dmgX:{furia:true}},calcula(fichas.selv),null,5,'',null).some(o=>o.n==='Retaliação Instável')"))
    E("abreFicha('selv14')"); W(200)
    E("(()=>{const s=SESSAO;SESSAO=null;surtoDoBarbaro();SESSAO=s})()"); W(100)
    ok('Surto Controlado (14º): janela para escolher', E("document.querySelectorAll('#modalroot [data-a=surtob]').length") >= 2)
    E("act.surtob({dataset:{v:'6'}})"); W(100)
    ok('escolher o surto guarda o número', E("fichaAberta().surtoB") == 6)

    # Palavras Perturbadoras
    ok('Palavras Perturbadoras no recurso de Inspiração', E("botoesDasSubclasses14A(fichas.eloq,{id:'insp'},'').includes('palavrasperturb')"))

    # Armadura de Maldições
    ok('Armadura de Maldições com a maldição ligada', E("!!armaduraDeMaldicoesOpcao({...fichas.hex,dmgX:{hexblade:true}},{t:15,n:10})") and not E("!!armaduraDeMaldicoesOpcao(fichas.hex,{t:15,n:10})"))

    # Tentáculo das Profundezas (fora da mesa)
    E("abreFicha('insond')"); W(200)
    E("(()=>{const s=SESSAO;SESSAO=null;tentaculoDasProfundezas();SESSAO=s})()"); W(100)
    t = json.loads(E("JSON.stringify(fichaAberta().armas.find(a=>a.tent)||null)"))
    ok('Tentáculo: vira ataque de frio com CAR (2d8 no 10º) e gasta um uso', t and t['dado'] == '2d8' and t['attr'] == 'car' and t['tipo'] == 'frio' and E("Object.values(fichaAberta().res).some(v=>v>=1)"), t)
    E("tentaculoDasProfundezas(true)"); W(100)
    ok('Dispensar tira o tentáculo', E("fichaAberta().armas.some(a=>a.tent)") is False)

    # Bênção da Forja
    E("abreFicha('forja')"); W(200)
    ca0 = E("calcula(fichaAberta()).ca")
    E("bencaoDaForja('ca')"); W(100)
    ok('Bênção da Forja: +1 na CA', E("calcula(fichaAberta()).ca") == ca0 + 1, [ca0, E("calcula(fichaAberta()).ca")])
    E("descansoLongo14A()"); W(100)
    ok('descanso longo desfaz a bênção', E("calcula(fichaAberta()).ca") == ca0)

    # Sepultura
    ok('Caminho da Sepultura no Canalizar Divindade', E("botoesDasSubclasses14A(fichas.sepul,{id:'canal_c'},'').includes('caminhosepul')"))
    r = E("""(()=>{const ii=infoDoToken,av=avisaNaMesa;avisaNaMesa=()=>{};MAPA.toks.set('cl',{id:'cl',dados:{}});MAPA.toks.set('caido',{id:'caido',dados:{}});
      infoDoToken=t=>t.id==='cl'?{f:fichas.sepul}:{pv:[0,20],nome:'x',cond:[]};const a=circuloDaMortalidade(MAPA.toks.get('caido'),'cl',3,'Curar Ferimentos');
      infoDoToken=t=>t.id==='cl'?{f:fichas.sepul}:{pv:[4,20],nome:'x',cond:[]};const bb=circuloDaMortalidade(MAPA.toks.get('caido'),'cl',3,'Curar Ferimentos');
      infoDoToken=ii;avisaNaMesa=av;MAPA.toks.delete('cl');MAPA.toks.delete('caido');return [a,bb].join()})()""")
    sab = E("calcula(fichas.sepul).m.sab")
    ok('Círculo da Mortalidade: em quem está com 0 PV, cura máxima (1d8 + SAB)', r == f'{8 + sab},3', [r, sab])

    # Paz, Fogo Selvagem, Esporos
    ok('Vínculo Encorajador com botão', E("botoesDasSubclasses14A(fichas.paz,{n:'Vínculo Encorajador'},'').includes('vinculoenc')"))
    ok('Espírito do Fogo Selvagem na Forma Selvagem', E("botoesDasSubclasses14A(fichas.fogo,{id:'forma'},'').includes('fogoselv')"))
    ok('Simbiose na Forma Selvagem e Halo no recurso', E("botoesDasSubclasses14A(fichas.espor,{id:'forma'},'').includes('simbiose')&&botoesDasSubclasses14A(fichas.espor,{n:'Halo de Esporos'},'').includes('haloesporos')"))
    E("abreFicha('espor')"); W(200)
    E("(()=>{const s=SESSAO;SESSAO=null;simbiose();SESSAO=s})()"); W(100)
    ok('Simbiose: 8 PV temporários no 2º, gasta Forma Selvagem e liga o dano', E("fichaAberta().pv.temp") == 8 and E("fichaAberta().res.forma") == 1 and E("!!fichaAberta().dmgX.simbiose"))
    ok('Simbiose entra nos danos extras', E("danosExtras(fichaAberta(),calcula(fichaAberta())).some(d=>d.id==='simbiose'&&d.e==='1d6')"))

    # Feiticeiro
    ok('Favorecido pelos Deuses: +2d4 no ataque que errou', E("danosExtras(fichas.alma,calcula(fichas.alma)).some(d=>d.id==='favorecido'&&d.hitD==='2d4')") and E("SITUACAO_ERRO.favorecido") == 1)
    r = json.loads(E("JSON.stringify(favorecidoNaSalvaguarda(fichas.alma,{tot:10,cd:14},new Set()))"))
    ok('Favorecido pelos Deuses na salvaguarda que falhou', len(r) == 1 and r[0]['soma'] == '2d4', r)
    ok('longe demais da CD, não oferece', E("favorecidoNaSalvaguarda(fichas.alma,{tot:2,cd:14},new Set()).length") == 0)
    r = json.loads(E("JSON.stringify([forcaDoTumulo(clone(fichas.somb),calcula(fichas.somb),3,false),forcaDoTumulo(clone(fichas.somb),calcula(fichas.somb),3,true)])"))
    ok('Força do Túmulo: CAR contra 5 + dano; crítico não vale', r[0] and r[0]['hp'] in (0, 1) and 'CD 8' in r[0]['tx'] and r[1] is None, r)
    ok('Cão do Mal Presságio nos pontos de feitiçaria', E("botoesDasSubclasses14A(fichas.somb,{id:'pontos'},'').includes('caomal')"))
    r = E("""(()=>{const s=SESSAO;SESSAO=SESSAO||{id:'x'};MAPA.toks.set('at',{id:'at',x:0,y:0,dados:{}});MAPA.toks.set('eu',{id:'eu',x:30,y:0,dados:{}});
      const o=reacoesDasSubclasses14A(fichas.temp,calcula(fichas.temp),MAPA.toks.get('eu'),5,'',{s:'at',c:true,t:20,n:10}).map(x=>x.n).join();
      ['at','eu'].forEach(k=>MAPA.toks.delete(k));SESSAO=s;return o})()""")
    ok('Fúria da Tempestade (14º) ao ser acertado corpo a corpo', 'Fúria da Tempestade' in r, r)

    ok('sem erros na página', not erros, erros)
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
