"""Gera src/catalogos/sw5e.js (window.SW5E) a partir de ferramentas/sw5e/dados/base.json (números e nomes, ver extrai.py)
e dos textos em português de ferramentas/sw5e/pt/*.json (escritos com palavras próprias). Uso: python ferramentas/sw5e/gera.py
O catálogo é registrado no motor do D&D por src/app/10-nucleo/025-sw5e-conteudo.js, como um "pacote" pk:'sw5e'."""
import json,os,glob,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(os.path.dirname(AQUI))
base=json.load(open(os.path.join(AQUI,'dados','base.json'),encoding='utf8'))
pt={}
for f in sorted(glob.glob(os.path.join(AQUI,'pt','*.json'))):
    for k,v in json.load(open(f,encoding='utf8')).items():
        if k=='opcoes':   # opções de combate: cada grupo (manobras, formas...) pode vir em vários arquivos
            for g,itens in v.items():pt.setdefault('opcoes',{}).setdefault(g,{}).update(itens)
        elif k in ('talentos','poderes','equipamento') and k in pt:pt[k].update(v)   # vários lotes com a mesma chave de topo se somam
        else:pt[k]=v
faltas=[]
def texto(chave,quem):
    if chave not in pt:faltas.append(quem);return None
    return pt[chave]

# proficiências de arma de cada classe (livro básico do SW5e, conferidas na API do sw5e.com): grupo:categoria[:condição]
# grupo blaster|vibro|sabre (sabre = lightweapon), categoria simples|marcial|* (* = simples e marciais; exóticas ficam de fora),
# condição "+fin" (só com acuidade) ou "-dex,hvy,spc,two" (só as que não têm nenhuma dessas propriedades)
PROF_ARMAS={'sw_berserker':['vibro:*','blaster:simples'],'sw_consular':['sabre:simples','vibro:simples'],
  'sw_engenheiro':['blaster:simples','vibro:simples'],'sw_guerreiro':['blaster:*','vibro:*'],'sw_guardiao':['sabre:*','vibro:*'],
  'sw_monge':['blaster:simples','vibro:simples','vibro:marcial:-dex,hvy,spc,two'],
  'sw_operativo':['blaster:simples','vibro:simples','blaster:marcial:-aut,spc,str,two','vibro:marcial:+fin'],
  'sw_erudito':['blaster:simples','vibro:simples','vibro:marcial:+fin'],'sw_batedor':['blaster:*','vibro:*'],
  'sw_sentinela':['sabre:simples','vibro:simples','sabre:marcial:+fin','vibro:marcial:+fin']}
CLASSES={}
for k,c in base['classes'].items():
    P=texto(k,'classe '+k) or {}
    hab=P.get('hab') or [[nv,n,''] for nv,n in c['hab']]
    if len(hab)!=len(c['hab']):faltas.append(f'classe {k}: {len(hab)} habilidades em português, {len(c["hab"])} na base')
    sub={}
    for ak,a in c['arquetipos'].items():
        A=texto(k+'/'+ak,f'arquétipo {k}/{ak}') or {}
        ah=A.get('hab') or [[nv,n,''] for nv,n in a['hab']]
        pc=a.get('poder') or {}
        prog={'forca':pc.get('force','none'),'tec':pc.get('tech','none')}
        sub[ak]={'n':A.get('nome',a['nome']),'f':[[int(x[0]),x[1],x[2]] for x in ah],'r':A.get('resumo',''),**({'pc':prog} if any(v!='none' for v in prog.values()) else {})}
    CLASSES[k]={'n':P.get('nome',c['nome']),'r':P.get('resumo',''),'d':c['dado'],'sv':c['sv'],'k':c['pericias']['n'],'sk':c['pericias']['de'],
        'asi':c['asi'],'forca':c['forca'],'tec':c['tec'],'f':[[int(x[0]),x[1],x[2]] for x in hab],'sub':sub,'armas':PROF_ARMAS[k]}
def nome_pt(P,e,hab_en):
    """nome em português de um traço: tr (pt/especies.json) segue a ordem de e['ordem_tr']"""
    ordem=e.get('ordem_tr',[]);tr=P.get('tr',[])
    if hab_en in ordem and ordem.index(hab_en)<len(tr):return tr[ordem.index(hab_en)][0]
    return hab_en
RACAS={}
for k,e in base['especies'].items():
    P=texto(k,'espécie '+k) or {}
    esc=None
    if e['esc']:esc={'n':e['esc']['q'],'v':e['esc']['v'],**({'de':e['esc']['de']} if e['esc'].get('de') else {'not':list(e['a'])})}
    IDI_PT={'Galactic Basic':'Básico Galáctico','Binary':'Binário'}
    RACAS[k]={'n':P.get('nome',e['nome']),'m':e['m'],'a':e['a'],'dv':e.get('dv',0),'res':e.get('res',[]),'sk':e.get('pericias',[]),'idi':[IDI_PT.get(x,x) for x in e.get('idiomas',[])],**({'esc':esc} if esc else {}),'tam':e['tamanho'],'nota':P.get('nota',''),'bio':P.get('bio',''),
        'tr':P.get('tr',[[n,''] for n in e['hab']]),**({'caBase':e['caBase']} if e.get('caBase') else {}),
        # armas naturais com o nome em português do traço correspondente (a lista de traços segue a ordem das habilidades)
        **({'nat':[{'n':nome_pt(P,e,x['hab']),'dado':x['dado'],'tipo':x['tipo'],'attr':'f'} for x in e['nat']]} if e.get('nat') else {})}
# talentos: efeitos que o motor já aplica sozinho (mesmos campos dos talentos de 2014: ini, pvNivel, pas)
# conferidos no texto do SW5e (os nomes enganam: no SW5e o Alerta dá proficiência em iniciativa, não +5, e quem dá +2 PV por nível
# é o Durável, não o Robusto)
FX_TAL={'alert':{'ini':'pb'},'durable':{'pvNivel':2},'observant':{'pas':5},'mobile':{'desl':3},'resilient':{'saveAttr':1}}
TALENTOS={}
PT_TAL=pt.get('talentos',{})
for k,t in base.get('talentos',{}).items():
    P=PT_TAL.get(k)
    if not P:faltas.append('talento '+k);P={}
    TALENTOS[k]={'n':P.get('nome',t['nome']),'req':P.get('req',''),'r':P.get('r',''),**({'a':'todos' if k=='resilient' else t['a']} if t['a'] else {}),**({'fx':FX_TAL[k]} if k in FX_TAL else {})}
# poderes da Força e de Tecnologia: mesmo formato das magias do motor (n, nv, esc, t, a, dur, conc, kind, dado, tipo, up, res)
PODERES={}
PT_POD=pt.get('poderes',{})
for k,p in base.get('poderes',{}).items():
    P=PT_POD.get(k)
    if not P:faltas.append('poder '+k);P={}
    PODERES[k]={'n':P.get('nome',p['nome']),'nv':p['nv'],'esc':p['escola'],'t':p['tempo'],'a':p['alcance'],'dur':p['duracao'],'conc':p['conc'],
        'kind':p['kind'],'dado':p['dado'],'tipo':p['tipo'],'up':p['up'],'res':P.get('r',''),**({'req':P.get('req') or p['req']} if (P.get('req') or p['req']) else {})}
# equipamento: propriedades das armas do SW5e em português; as que o motor de D&D já entende viram chaves dele (WPROPS)
PROP_PT={'rel':'recarga {}','two':'duas mãos','str':'Força {}','pcl':'célula de energia','bur':'rajada','rap':'disparo rápido','lgt':'leve',
  'fin':'acuidade','lum':'luminosa','dex':'Destreza {}','hid':'oculta','aut':'automática','thr':'arremesso','dou':'dupla','rch':'alcance',
  'ver':'versátil ({})','hvy':'pesada','fix':'fixa','spc':'especial','ret':'retorno','pen':'penetrante','dgd':'disfarçada','ilk':'em brasa','spz':'atordoante'}
PROP_MOTOR={'lgt':'leve','hvy':'pesada','two':'duas','ver':'versatil','rch':'alcance','thr':'arremesso','pcl':'municao','rel':'recarga'}
def props_txt(pr):
    out=[]
    for k,v in pr.items():
        if k=='ran':continue
        t=PROP_PT.get(k)
        if not t:continue
        out.append(t.format(v) if '{}' in t and not isinstance(v,bool) else t.replace(' {}','').replace(' ({})',''))
    return ', '.join(out)
PT_EQ=pt.get('equipamento',{})
nome_eq=lambda k,v:(PT_EQ.get(k) or {}).get('nome') or (faltas.append('equipamento '+k) or v['nome'])
EQ=base.get('equipamento',{'armas':{},'armaduras':{},'itens':{}})
ARMAS={k:{'n':nome_eq(k,a),'cat':a['cat'],'grupo':a['grupo'],'dado':a['dado'],'tipo':a['tipo'],
          'flag':'r' if a['grupo']=='blaster' or 'pcl' in a['props'] else 'f' if ('fin' in a['props'] or 'dex' in a['props']) else '',
          'props':[PROP_MOTOR[p] for p in a['props'] if p in PROP_MOTOR],'ptxt':props_txt(a['props']),
          'pc':sorted(p for p in a['props'] if p in ('fin','dex','hvy','spc','two','str','aut')),'alc':a['alcance'],'preco':a['preco'],'kg':a['kg'],
          **({'ver':a['props']['ver']} if isinstance(a['props'].get('ver'),str) else {})} for k,a in EQ['armas'].items()}
ARMADURAS={k:{'n':nome_eq(k,a),'ca':a['ca'],'tipo':a['tipo'],'preco':a['preco'],'kg':a['kg'],'furt':a['furt']} for k,a in EQ['armaduras'].items()}
ITENS={k:{'n':nome_eq(k,a),'r':(PT_EQ.get(k) or {}).get('r',''),'grupo':a['grupo'],'preco':a['preco'],'kg':a['kg']} for k,a in EQ['itens'].items()}
BGS={}
for k,b in base['antecedentes'].items():
    P=texto(k,'antecedente '+k) or {}
    BGS[k]={'n':P.get('nome',b['nome']),'sk':b['pericias'],'skQ':b['escolhe'] or len(b['pericias']),'r':P.get('resumo',''),
        'caract':P.get('caract',b['caract']),'caract_txt':P.get('caract_txt',''),'fer':P.get('ferramentas',''),'idi':P.get('idiomas',''),'equip':P.get('equip',''),'talentos':b.get('talentos',[])}
# opções de combate (manobras, formas de sabre, estilos e maestrias de luta): nome, requisito e resumo em português;
# tipo (física, mental, geral) e ativação (ação, ação bônus, reação) vêm da base
OPCOES={}
for g,itens in base.get('opcoes',{}).items():
    OPCOES[g]={}
    for k,o in itens.items():
        P=pt.get('opcoes',{}).get(g,{}).get(k)
        if not P:faltas.append(f'opção {g}.{k}');P={}
        OPCOES[g][k]={'n':P.get('nome',o['nome']),'r':P.get('r',''),**({'req':P['req']} if P.get('req') else {}),
            **({'tipo':o['tipo']} if o.get('tipo') else {}),**({'ativ':o['ativ']} if o.get('ativ') else {})}
if faltas and '--rascunho' not in sys.argv:
    print('Faltam textos em português:');[print('  -',x) for x in faltas];sys.exit(1)
js=('/* sw5e.js */\n/* SW5e (adaptação de fãs do D&D 5e para Star Wars, sw5e.com): livro básico. GERADO por ferramentas/sw5e/gera.py; não edite à mão.\n'
    '   Números e nomes vêm do sistema SW5e para Foundry VTT (licença GPL-3.0); os textos são resumos próprios em português. */\n'
    'window.SW5E='+json.dumps({'CLASSES':CLASSES,'RACAS':RACAS,'BGS':BGS,'TALENTOS':TALENTOS,'PODERES':PODERES,'EQUIP':{'ARMAS':ARMAS,'ARMADURAS':ARMADURAS,'ITENS':ITENS},'OPCOES':OPCOES},ensure_ascii=False,separators=(',',':'))+';\n')
open(os.path.join(RAIZ,'src','catalogos','sw5e.js'),'w',encoding='utf8').write(js)
print(f'src/catalogos/sw5e.js: {len(CLASSES)} classes, {sum(len(c["sub"]) for c in CLASSES.values())} arquétipos, {len(RACAS)} espécies, {len(BGS)} antecedentes, {len(TALENTOS)} talentos, {len(PODERES)} poderes, {len(ARMAS)} armas, {len(ARMADURAS)} armaduras/escudos, {len(ITENS)} itens, {sum(len(v) for v in OPCOES.values())} opções de combate, {len(js)//1024} KB'+(f' (rascunho: {len(faltas)} faltas)' if faltas else ''))
