"""Gera src/catalogos/sw5e.js (window.SW5E) a partir de ferramentas/sw5e/dados/base.json (números e nomes, ver extrai.py)
e dos textos em português de ferramentas/sw5e/pt/*.json (escritos com palavras próprias). Uso: python ferramentas/sw5e/gera.py
O catálogo é registrado no motor do D&D por src/app/10-nucleo/025-sw5e-conteudo.js, como um "pacote" pk:'sw5e'."""
import json,os,glob,sys,re
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(os.path.dirname(AQUI))
base=json.load(open(os.path.join(AQUI,'dados','base.json'),encoding='utf8'))
pt={}
for f in sorted(glob.glob(os.path.join(AQUI,'pt','*.json'))):
    for k,v in json.load(open(f,encoding='utf8')).items():
        if k=='opcoes':   # opções de combate: cada grupo (manobras, formas...) pode vir em vários arquivos
            for g,itens in v.items():pt.setdefault('opcoes',{}).setdefault(g,{}).update(itens)
        elif k in ('talentos','poderes','equipamento','inimigos') and k in pt:pt[k].update(v)   # vários lotes com a mesma chave de topo se somam
        else:pt[k]=v
faltas=[]
# conteúdo expandido: 'pk' diz o pacote opcional ('ec' vira 'sw5e_ec' no motor); o livro básico fica sem marca
def pacote(x):return {'pk':x['livro'].lower()} if x.get('livro') else {}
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
        sub[ak]={**pacote(a),'n':A.get('nome',a['nome']),'f':[[int(x[0]),x[1],x[2]] for x in ah],'r':A.get('resumo',''),**({'pc':prog} if any(v!='none' for v in prog.values()) else {})}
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
    # meio-humano: +2 e +1 (os aumentos da outra espécie, com um deles à escolha)
    if k=='half_human':esc={'n':2,'v':1,'vs':[2,1]}
    IDI_PT={'Galactic Basic':'Básico Galáctico','Binary':'Binário'}
    RACAS[k]={'n':P.get('nome',e['nome']),'m':e['m'],'a':e['a'],'dv':e.get('dv',0),'res':e.get('res',[]),'sk':e.get('pericias',[]),'idi':[IDI_PT.get(x,x) for x in e.get('idiomas',[])],**({'esc':esc} if esc else {}),'tam':e['tamanho'],'nota':P.get('nota',''),'bio':P.get('bio',''),**pacote(e),**({'pv':e['pv']} if e.get('pv') else {}),**({'caFixa':e['caFixa']} if e.get('caFixa') else {}),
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
    TALENTOS[k]={'n':P.get('nome',t['nome']),'req':P.get('req',''),'r':P.get('r',''),**pacote(t),**({'a':'todos' if k=='resilient' else t['a']} if t['a'] else {}),**({'fx':FX_TAL[k]} if k in FX_TAL else {})}
# poderes da Força e de Tecnologia: mesmo formato das magias do motor (n, nv, esc, t, a, dur, conc, kind, dado, tipo, up, res)
PODERES={}
PT_POD=pt.get('poderes',{})
for k,p in base.get('poderes',{}).items():
    P=PT_POD.get(k)
    if not P:faltas.append('poder '+k);P={}
    PODERES[k]={'n':P.get('nome',p['nome']),'nv':p['nv'],'esc':p['escola'],'t':p['tempo'],'a':p['alcance'],'dur':p['duracao'],'conc':p['conc'],
        'kind':p['kind'],'dado':p['dado'],'tipo':p['tipo'],'up':p['up'],'res':P.get('r',''),**pacote(p),**({'req':P.get('req') or p['req']} if (P.get('req') or p['req']) else {})}
# equipamento: propriedades das armas do SW5e em português; as que o motor de D&D já entende viram chaves dele (WPROPS)
PROPRIEDADES=pt.get('propriedades',{'armas':{},'armaduras':{}})   # nome e explicação de cada propriedade (pt/propriedades.json)
PROP_MOTOR={'lgt':'leve','hvy':'pesada','two':'duas','ver':'versatil','rch':'alcance','thr':'arremesso','pcl':'municao','rel':'recarga'}
PROP_PT={k:v[0] for k,v in PROPRIEDADES['armas'].items()}
def props_arm_txt(pr):
    out=[]
    for k,v in pr.items():
        t=PROPRIEDADES['armaduras'].get(k,[k])[0]
        out.append(t.format(v) if not isinstance(v,bool) else t.replace(' {}','').replace(' ({})',''))
    return ', '.join(out)
DANO_PROP={'acid':'ácido','cold':'frio','fire':'fogo','lightning':'elétrico','kinetic':'cinético','energy':'energia'}
def props_txt(pr):
    out=[]
    for k,v in pr.items():
        if k=='ran':continue
        t=PROP_PT.get(k)
        if not t:continue
        if isinstance(v,str):v=re.sub(r'[a-z]{4,}',lambda m:DANO_PROP.get(m.group(0),m.group(0)),v)
        out.append(t.format(v) if '{}' in t and not isinstance(v,bool) else t.replace(' {}','').replace(' ({})',''))
    return ', '.join(out)
PT_EQ=pt.get('equipamento',{})
nome_eq=lambda k,v:(PT_EQ.get(k) or {}).get('nome') or (faltas.append('equipamento '+k) or v['nome'])
EQ=base.get('equipamento',{'armas':{},'armaduras':{},'itens':{}})
PROP_NUMERO=('bru','ken','vic','pic','dir','def','dis','bit','bri','cor','neu','shk','son','bur','rap','pen','rel','str','dex','rck')
smr_de=lambda t:{'smr':[int(x) for x in re.findall(r'\d+',t)]} if isinstance(t,str) else {}   # inteligente: DES e proficiência da arma
pv_de=lambda pr:{**{p:(v if type(v) is int else 1) for p,v in pr.items() if p in PROP_NUMERO},**smr_de(pr.get('smr'))}   # propriedades com número, para a conta da arma
ARMAS={k:{**pacote(a),**({'pv':pv_de(a['props'])} if pv_de(a['props']) else {}),**({'modos':a['modos']} if a.get('modos') else {}),**({'r':PT_EQ[k]['r']} if PT_EQ.get(k,{}).get('r') else {}),'n':nome_eq(k,a),'pp':[p for p in a['props'] if p in PROP_PT],'cat':a['cat'],'grupo':a['grupo'],'dado':a['dado'],'tipo':a['tipo'],
          'flag':'r' if a['grupo']=='blaster' or ('pcl' in a['props'] and a['alcance']) else 'f' if ('fin' in a['props'] or 'dex' in a['props']) else '',
          'props':[PROP_MOTOR[p] for p in a['props'] if p in PROP_MOTOR],'ptxt':props_txt(a['props']),
          'pc':sorted(p for p in a['props'] if p in ('fin','dex','hvy','spc','two','str','aut')),'alc':a['alcance'],'preco':a['preco'],'kg':a['kg'],
          **({'ver':a['props']['ver']} if isinstance(a['props'].get('ver'),str) else {})} for k,a in EQ['armas'].items()}
ARMADURAS={k:{**pacote(a),'n':nome_eq(k,a),**({'ptxt':props_arm_txt(a['props']),'pp':list(a['props'])} if a.get('props') else {}),'ca':a['ca'],'tipo':a['tipo'],'preco':a['preco'],'kg':a['kg'],'furt':a['furt']} for k,a in EQ['armaduras'].items()}
ITENS={k:{**pacote(a),'n':nome_eq(k,a),'r':(PT_EQ.get(k) or {}).get('r',''),'grupo':a['grupo'],'preco':a['preco'],'kg':a['kg']} for k,a in EQ['itens'].items()}
# itens aprimorados: uma família por item, com os graus (rótulo e raridade, de 0 a 5); no texto, {a|b|c} é o valor de cada grau
RARIDADES=['standard','premium','prototype','advanced','legendary','artifact']
PT_GRAU=pt.get('graus',{})
def familia_pt(k,f,textos,secao):
    P=textos.get(k) or {}
    if not P.get('r'):faltas.append(secao+' '+k)
    for alternativas in re.findall(r'\{([^}]*)\}',P.get('r','')):
        if len(alternativas.split('|'))!=len(f['graus']):faltas.append(f'{secao} {k}: valores {alternativas} para {len(f["graus"])} graus')
    graus=[[(g if re.match(r'Mk ',g) else PT_GRAU.get(g) or faltas.append('grau '+g) or g) if g else '',RARIDADES.index(r)] for g,r in f['graus']]
    return {**pacote(f),'n':P.get('nome',f['nome']),'grupo':f['grupo'],**({'sint':1} if f['sint'] else {}),'v':graus,'r':P.get('r',''),**({'fx':P['fx']} if P.get('fx') else {}),**({'ef':P['ef']} if P.get('ef') else {}),**({'pp':[[t.upper(),p] for t,p in P['pp']]} if P.get('pp') else {})}
APRIMORADOS={k:familia_pt(k,f,pt.get('aprimorados',{}),'item aprimorado') for k,f in EQ.get('aprimorados',{}).items()}
MODIFICACOES={k:familia_pt(k,f,pt.get('modificacoes',{}),'modificação') for k,f in EQ.get('modificacoes',{}).items()}
BGS={}
for k,b in base['antecedentes'].items():
    P=texto(k,'antecedente '+k) or {}
    BGS[k]={'n':P.get('nome',b['nome']),'sk':b['pericias'],'skQ':b['escolhe'] or len(b['pericias']),'r':P.get('resumo',''),
        'caract':P.get('caract',b['caract']),'caract_txt':P.get('caract_txt',''),'fer':P.get('ferramentas',''),'idi':P.get('idiomas',''),'equip':P.get('equip',''),**pacote(b),'talentos':b.get('talentos',[])}
# opções de combate (manobras, formas de sabre, estilos e maestrias de luta): nome, requisito e resumo em português;
# tipo (física, mental, geral) e ativação (ação, ação bônus, reação) vêm da base
OPCOES={}
for g,itens in base.get('opcoes',{}).items():
    OPCOES[g]={}
    for k,o in itens.items():
        P=pt.get('opcoes',{}).get(g,{}).get(k)
        if not P:faltas.append(f'opção {g}.{k}');P={}
        OPCOES[g][k]={'n':P.get('nome',o['nome']),'r':P.get('r',''),**pacote(o),**({'req':P['req']} if P.get('req') else {}),
            **({'tipo':o['tipo']} if o.get('tipo') else {}),**({'ativ':o['ativ']} if o.get('ativ') else {}),
            **{c:o[c] for c in ('cls','arq','nv') if o.get(c)}}   # opções de classe: classe, arquétipo exigido e nível mínimo
# inimigos: mesmo formato dos monstros do SRD (SRDMON, ver 50-oficina/080-monstros.js), para a mesa e a Oficina usarem igual
DANO_PT={'kinetic':'Cinético','energy':'Energia','ion':'Íon','sonic':'Sônico','fire':'Fogo','cold':'Frio','lightning':'Elétrico','lightining':'Elétrico',
  'acid':'Ácido','poison':'Veneno','psychic':'Psíquico','necrotic':'Necrótico','force':'Força','true':'Verdadeiro','healing':'Cura','':''}
COND_PT={'blinded':'Cego','charmed':'Enfeitiçado','deafened':'Surdo','frightened':'Amedrontado','grappled':'Agarrado','incapacitated':'Incapacitado',
  'paralyzed':'Paralisado','petrified':'Petrificado','poisoned':'Envenenado','prone':'Caído','restrained':'Contido','stunned':'Atordoado',
  'unconscious':'Inconsciente','exhaustion':'Exaustão','shocked':'Chocado','slowed':'Lento','weakened':'Enfraquecido','corroded':'Corroído',
  'ignited':'Incendiado','invisible':'Invisível'}
DESL_PT={'walk':'','fly':'Voo ','swim':'Natação ','climb':'Escalada ','burrow':'Escavação '}
SENT_PT={'darkvision':'Visão no escuro','blindsight':'Percepção às cegas','tremorsense':'Sentido sísmico','truesight':'Visão verdadeira'}
IDI_PT={'basic':'Básico Galáctico','binary':'Binário'}
def m_(pes):
    pes=float(str(pes).strip() or 0) if str(pes).strip().replace(".","",1).isdigit() else 0
    v=round(pes*0.3,1);return (str(int(v)) if v==int(v) else str(v).replace('.',','))+' m'
def lista_dano(L):return ', '.join(DANO_PT.get(x,x.capitalize()) for x in L)
INIMIGOS=[]
PT_INI=pt.get('inimigos',{})
for k,m in base.get('inimigos',{}).items():
    P=PT_INI.get(k)
    if not P:faltas.append('inimigo '+k);P={}
    PI=P.get('itens',{})
    grupos={'traco':[],'acao':[],'bonus':[],'reacao':[],'lendaria':[]}
    for it in m['itens']:
        T=PI.get(it['k']) or {}
        if not T:faltas.append(f'inimigo {k}.{it["k"]}')
        nome=T.get('n',it['nome'])
        if it.get('rec'):nome+=f' (recarga {it["rec"]}–6)' if it['rec']<6 else ' (recarga 6)'
        if it.get('usos'):nome+=f' ({it["usos"][0]}/{"dia" if it["usos"][1]=="day" else "descanso longo" if it["usos"][1]=="lr" else "descanso curto"})'
        x={'n':nome,'t':T.get('t','')}
        if it.get('atk') is not None:
            perto,longe=(it.get('alc') or [None,None])[:2]
            x.update({'atk':it['atk'],'a':'for' if it.get('mel') else 'des','al':('alcance '+m_(perto or 5)) if it.get('mel') else ('distância '+((m_(perto or 30).replace(' m','')+'/'+m_(longe)) if longe and m_(longe)!='0 m' else m_(perto or 30)))})
            if it.get('dano'):
                x['dano']=it['dano'][0][0];x['td']=DANO_PT.get(it['dano'][0][1],it['dano'][0][1])
                extra=[f'+ {d} de {DANO_PT.get(t,t).lower()}' for d,t in it['dano'][1:]]
                if extra:x['t']=(' '.join(extra)+'. '+x['t']).strip()
        else:
            x['atk']=''
            if it.get('cd'):x['sv'],x['cd']=it['cd']
            if it.get('dano') and it['dano'][0][1]!='healing':x['dano']=it['dano'][0][0];x['td']=DANO_PT.get(it['dano'][0][1],it['dano'][0][1])
        if it['tipo']=='traco':x={'n':x['n'],'t':x['t']}
        grupos[it['tipo']].append(x)
    if m.get('poderes'):
        nomes=[(PODERES[pk]['n'] if pk in PODERES else pk.replace('_',' ').title(),nv) for pk,nv in m['poderes']]
        por_nv={}
        for n_,nv in nomes:por_nv.setdefault(nv,[]).append(n_)
        tipo,cd=m.get('conj') or ['',0]
        txt=('Conjuração inata' if tipo=='innate' else 'Conjuração')+(f' (CD {cd})' if cd else '')+'. '+'; '.join((f'{nv}º círculo: ' if nv else 'À vontade: ')+', '.join(sorted(L)) for nv,L in sorted(por_nv.items()))+'.'
        conj=next((t for t in grupos['traco'] if 'onjura' in t['n']),None)   # junta à "Conjuração Inata" que o texto já tem
        if conj:   # o texto lista os poderes em inglês: troca pelos nomes em português (o mais longo primeiro: "improved feedback" antes de "feedback")
            for pk,_ in sorted(m['poderes'],key=lambda z:-len(base['poderes'].get(z[0],{}).get('nome',''))):
                en=base['poderes'].get(pk,{}).get('nome')
                if en and pk in PODERES:conj['t']=re.sub(r'(?<![\wÀ-ú])'+re.escape(en)+r'(?![\wÀ-ú])',PODERES[pk]['n'].lower(),conj['t'],flags=re.I)
        else:grupos['traco'].append({'n':'Poderes','t':txt})
    desl=', '.join(DESL_PT[t]+m_(v) for t,v in m['desl'].items()) or '0 m'
    sent=', '.join(f'{SENT_PT[t]} {m_(v)}' for t,v in m['sent'].items())
    idi=', '.join([IDI_PT.get(x,x.capitalize()) for x in m['idi']]+([P['idi']] if P.get('idi') else []))
    INIMIGOS.append({'id':'sw5e_'+k,'nome':P.get('nome',m['nome']),'en':m['nome'],'tam':m['tam'],'tipoM':m['tipo'],'ali':'','ca':m['ca'],'caN':P.get('caN',''),
        'pv':m['pv'],'pvD':m['pvD'],'desl':desl,'at':m['at'],'nd':m['nd'],'svP':m['sv'],'skP':m['sk'],'skE':[],
        'vul':lista_dano(m.get('dv',[])),'res':lista_dano(m.get('dr',[])),'imu':lista_dano(m.get('di',[])),'imuC':', '.join(COND_PT.get(c,c) for c in m.get('ci',[])),
        'sent':sent,**({'pas':m['pas']} if m.get('pas') else {}),'idi':idi,'tr':grupos['traco'],'ac':grupos['acao'],'bo':grupos['bonus'],'re':grupos['reacao'],
        'le':grupos['lendaria'],'leN':3 if grupos['lendaria'] else 0,'r':''})
INIMIGOS.sort(key=lambda x:x['nome'])
if faltas and '--rascunho' not in sys.argv:
    print('Faltam textos em português:');[print('  -',x) for x in faltas];sys.exit(1)
# o nome original em inglês ('en') de cada coisa, quando é diferente do português: aparece no verbete do Holocron e a busca acha por ele
def poe_en(destino,origem):
    for k,v in destino.items():
        en=(origem.get(k) or {}).get('nome')
        if en and en!=v.get('n'):v['en']=en
for destino,origem in ((CLASSES,base['classes']),(RACAS,base['especies']),(BGS,base['antecedentes']),(TALENTOS,base.get('talentos',{})),(PODERES,base.get('poderes',{})),
                       (ARMAS,EQ['armas']),(ARMADURAS,EQ['armaduras']),(ITENS,EQ['itens']),(APRIMORADOS,EQ.get('aprimorados',{})),(MODIFICACOES,EQ.get('modificacoes',{}))):poe_en(destino,origem)
for k,c in CLASSES.items():poe_en(c.get('sub',{}),base['classes'][k].get('arquetipos') or {})
for g,itens in OPCOES.items():poe_en(itens,base.get('opcoes',{}).get(g,{}))
# dois arquivos: sw5e.js (livro básico, sempre) e sw5e_ec.js (tudo o que tem 'pk'; no site só chega para quem usa, 95-sw5e/050)
def separa(tabela):return {k:v for k,v in tabela.items() if not v.get('pk')},{k:v for k,v in tabela.items() if v.get('pk')}
BASICO,EXTRA={},{}
for nome_,tab in (('RACAS',RACAS),('BGS',BGS),('TALENTOS',TALENTOS),('PODERES',PODERES)):BASICO[nome_],EXTRA[nome_]=separa(tab)
BASICO['CLASSES'],EXTRA['CLASSES']={},{}
for k,c in CLASSES.items():
    b_,e_=separa(c['sub']);BASICO['CLASSES'][k]={**c,'sub':b_};EXTRA['CLASSES'][k]={'sub':e_}
BASICO['OPCOES'],EXTRA['OPCOES']={},{}
for g,itens in OPCOES.items():BASICO['OPCOES'][g],EXTRA['OPCOES'][g]=separa(itens)
BASICO['EQUIP'],EXTRA['EQUIP']={},{}
for g,tab in (('ARMAS',ARMAS),('ARMADURAS',ARMADURAS),('ITENS',ITENS),('APRIMORADOS',APRIMORADOS),('MODIFICACOES',MODIFICACOES)):BASICO['EQUIP'][g],EXTRA['EQUIP'][g]=separa(tab)
# quanto cada pacote traz, para a tela dizer antes de baixar o arquivo
CONTA={}
for nome_,tab in (('espécies',EXTRA['RACAS']),('antecedentes',EXTRA['BGS']),('arquétipos',{k+a:x for k,c in EXTRA['CLASSES'].items() for a,x in c['sub'].items()}),('talentos',EXTRA['TALENTOS']),
    ('poderes',EXTRA['PODERES']),('manobras',EXTRA['OPCOES'].get('manobras',{})),('opções de classe',EXTRA['OPCOES'].get('classe',{})),('armas',EXTRA['EQUIP']['ARMAS']),('armaduras e escudos',EXTRA['EQUIP']['ARMADURAS']),('itens',EXTRA['EQUIP']['ITENS']),('itens aprimorados',EXTRA['EQUIP']['APRIMORADOS']),('modificações',EXTRA['EQUIP']['MODIFICACOES'])):
    for x in tab.values():CONTA.setdefault(x['pk'],{}).setdefault(nome_,0);CONTA[x['pk']][nome_]+=1
BASICO['EXTRAS']=CONTA
BASICO['PROPS']={'ARMAS':{k:[v[0].replace(' {}','').replace(' ({})',''),v[1]] for k,v in PROPRIEDADES['armas'].items() if v[1]},'ARMADURAS':{k:[v[0].replace(' {}','').replace(' ({})',''),v[1]] for k,v in PROPRIEDADES['armaduras'].items()},'FOCO':{k:[v[0].replace(' {}',''),v[1]] for k,v in PROPRIEDADES.get('foco',{}).items()}}
compacto=lambda d:json.dumps(d,ensure_ascii=False,separators=(',',':'))
js=('/* sw5e.js */\n/* SW5e (adaptação de fãs do D&D 5e para Star Wars, sw5e.com): livro básico. GERADO por ferramentas/sw5e/gera.py; não edite à mão.\n'
    '   Números e nomes vêm do sistema SW5e para Foundry VTT (licença GPL-3.0); os textos são resumos próprios em português. */\n'
    'window.SW5E='+compacto(BASICO)+';\n')
js_ec=('/* sw5e_ec.js */\n/* SW5e: conteúdo expandido (pacotes opcionais, marca pk). GERADO por ferramentas/sw5e/gera.py; não edite à mão. */\n'
    'window.SW5E_EC='+compacto(EXTRA)+';\n')
for nome_,texto_ in (('sw5e.js',js),('sw5e_ec.js',js_ec)):open(os.path.join(RAIZ,'src','catalogos',nome_),'w',encoding='utf8').write(texto_)
# o bestiário é um módulo à parte (baixado só no modo SW5e, ver carregaBestiarioSw em 50-oficina/080-monstros.js)
os.makedirs(os.path.join(RAIZ,'src','mod','bestiario-sw5e'),exist_ok=True)
open(os.path.join(RAIZ,'src','mod','bestiario-sw5e','010-inimigos.js'),'w',encoding='utf8').write(
    '/* Bestiário do SW5e. GERADO por ferramentas/sw5e/gera.py; não edite à mão. Mesmo formato dos monstros do SRD (SRDMON).\n'
    '   Números do sistema SW5e para Foundry VTT (GPL-3.0); nomes e resumos em português com palavras próprias. */\n'
    'const INIMIGOS = '+json.dumps(INIMIGOS,ensure_ascii=False,separators=(',',':'))+';\n\nexport { INIMIGOS };\n')
# nomes originais das espécies e dos traços, para a busca em inglês (mod/ingles); um traço com dois originais guarda os dois
def tracos_em_ingles():
    nomes={}
    for k,e in base['especies'].items():
        for tr,original in zip((texto(k,'espécie '+k) or {}).get('tr',[]),e.get('ordem_tr',[])):
            achados=nomes.setdefault(tr[0],[])
            if original not in achados:achados.append(original)
    return {n:' / '.join(v) for n,v in nomes.items()}
open(os.path.join(RAIZ,'src','mod','ingles','012-especies-sw5e.js'),'w',encoding='utf8').write(
    '/* Nomes em inglês das espécies e traços do SW5e. GERADO por ferramentas/sw5e/gera.py; não edite à mão. */\n'
    'const ESPECIES_SW_EM_INGLES = '+json.dumps({k:e['nome'] for k,e in base['especies'].items()},ensure_ascii=False,indent=2)+';\n'
    'const TRACOS_SW_EM_INGLES = '+json.dumps(tracos_em_ingles(),ensure_ascii=False,indent=2)+';\n')
print(f'src/catalogos/sw5e.js: {len(CLASSES)} classes, {sum(len(c["sub"]) for c in CLASSES.values())} arquétipos, {len(RACAS)} espécies, {len(BGS)} antecedentes, {len(TALENTOS)} talentos, {len(PODERES)} poderes, {len(ARMAS)} armas, {len(ARMADURAS)} armaduras/escudos, {len(ITENS)} itens, {len(APRIMORADOS)} itens aprimorados ({sum(len(f["v"]) for f in APRIMORADOS.values())} graus), {len(MODIFICACOES)} modificações ({sum(len(f["v"]) for f in MODIFICACOES.values())} graus), {sum(len(v) for v in OPCOES.values())} opções de combate, {len(INIMIGOS)} inimigos, {len(js)//1024} KB + {len(js_ec)//1024} KB do expandido'+(f' (rascunho: {len(faltas)} faltas)' if faltas else ''))
