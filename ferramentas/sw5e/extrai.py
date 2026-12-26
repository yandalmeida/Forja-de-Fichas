"""Lê o sistema SW5e para Foundry VTT (github.com/JavaShipped/sw5e, licença GPL-3.0) e separa o que a Forja precisa.
Uso: python ferramentas/sw5e/extrai.py <pasta packs/src do clone> [pasta para os textos em inglês]
  - ferramentas/sw5e/dados/base.json: só números e nomes (dado de vida, salvaguardas, perícias, níveis, deslocamento...).
    Fica no repositório, para as próximas sessões não precisarem do clone.
  - <pasta>/textos_en.json (padrão /tmp/sw5e_en): o texto em inglês de cada habilidade, só como referência para escrever
    os resumos em português com palavras próprias (ferramentas/sw5e/pt/*.json). NÃO vai para o repositório nem para o site.
Por enquanto lê o livro básico (source PHB); o conteúdo expandido (EC) entra depois como pacote opcional."""
import json,os,re,sys,glob,html
SRC=sys.argv[1];EN=sys.argv[2] if len(sys.argv)>2 else '/tmp/sw5e_en'
AQUI=os.path.dirname(os.path.abspath(__file__));os.makedirs(os.path.join(AQUI,'dados'),exist_ok=True);os.makedirs(EN,exist_ok=True)
LIVROS={'PHB'}
# conteúdo expandido (EC, "Expanded Content" do sw5e.com): entra por tipo, conforme os textos em português ficam prontos.
# Na base, o que não é do livro básico leva 'livro' (no site vira o pacote opcional sw5e_ec).
EXPANDIDO={'especies':{'EC'},'antecedentes':{'EC'},'talentos':{'EC','WH'},'poderes':{'EC'},'manobras':{'EC'},'arquetipos':{'EC'},'classe':{'EC'},'equipamento':{'EC','WH'}}
def do_tipo(s,tipo):return fonte(s) in LIVROS|EXPANDIDO.get(tipo,set())
def marca_livro(s):return {} if fonte(s) in LIVROS else {'livro':fonte(s)}

def le(p):return json.load(open(p,encoding='utf8'))
def fonte(s):
    v=s.get('source');return v.get('book') if isinstance(v,dict) else v
def limpa(t):
    """HTML → texto simples (para leitura humana)"""
    if isinstance(t,dict):t=t.get('value') or ''
    t=t or ''
    t=re.sub(r'@(?:Compendium|UUID)\[[^\]]*\]\{([^}]*)\}',r'\1',t)
    t=re.sub(r'@(?:Compendium|UUID)\[[^\]]*\]','',t)
    t=re.sub(r'\[\[/r ([^\]]*)\]\]',r'\1',t)
    t=re.sub(r'<img[^>]*>','',t)
    t=re.sub(r'<(br|/p|/li|/h\d|/tr)[^>]*>','\n',t)
    t=re.sub(r'<li[^>]*>','- ',t)
    t=re.sub(r'<[^>]+>','',t)
    t=html.unescape(t)
    t=re.sub(r'[ \t]+',' ',t);t=re.sub(r'\n\s*\n+','\n',t)
    return t.strip()

# perícias do SW5e → chaves do motor do D&D (Tecnologia ocupa Arcanismo, Saber ocupa História, Pilotagem ocupa Religião)
PER={'acr':'acro','ani':'ades','ath':'atle','dec':'enga','ins':'intu','itm':'inti','inv':'inve','lor':'hist','med':'medi','nat':'natu',
     'prc':'perc','prf':'atua','per':'pers','pil':'reli','slt':'pres','ste':'furt','sur':'sobr','tec':'arca'}
PER_EN={'acrobatics':'acro','animal handling':'ades','athletics':'atle','deception':'enga','insight':'intu','intimidation':'inti',
     'investigation':'inve','lore':'hist','medicine':'medi','nature':'natu','perception':'perc','performance':'atua','persuasion':'pers',
     'piety':'reli','sleight of hand':'pres','stealth':'furt','survival':'sobr','technology':'arca'}
AT={'str':'for','dex':'des','con':'con','int':'int','wis':'sab','cha':'car'}
AT_EN={'strength':'for','dexterity':'des','constitution':'con','intelligence':'int','wisdom':'sab','charisma':'car'}
CLASSE={'berserker':'sw_berserker','consular':'sw_consular','engineer':'sw_engenheiro','fighter':'sw_guerreiro','guardian':'sw_guardiao',
        'monk':'sw_monge','operative':'sw_operativo','scholar':'sw_erudito','scout':'sw_batedor','sentinel':'sw_sentinela'}
IDIOMAS={'bith':['Galactic Basic','Bith'],'bothan':['Galactic Basic','Bothese'],'cathar':['Galactic Basic','Catharese'],'cerean':['Galactic Basic','Cerean'],
 'chiss':['Galactic Basic','Cheunh'],'devaronian':['Galactic Basic','Devaronese'],'droid_class_i':['Binary','Galactic Basic'],'droid_class_ii':['Binary','Galactic Basic'],
 'droid_class_iii':['Binary','Galactic Basic'],'droid_class_iv':['Binary','Galactic Basic'],'droid_class_v':['Binary','Galactic Basic'],'duros':['Galactic Basic','Durese'],
 'ewok':['Ewokese','Galactic Basic'],'gamorrean':['Gamorrese','Galactic Basic'],'gungan':['Galactic Basic','Gungan'],'human':['Galactic Basic'],'ithorian':['Ithorese','Galactic Basic'],
 'jawa':['Jawaese','Galactic Basic'],'kel_dor':['Galactic Basic','Kel Dor'],'mon_calamari':['Galactic Basic','Mon Cal'],'nautolan':['Galactic Basic','Nautila'],
 'rodian':['Galactic Basic','Rodese'],'sith_pureblood':['Galactic Basic','Sith'],'togruta':['Galactic Basic','Togruti'],'trandoshan':['Galactic Basic','Dosh'],
 'tusken':['Tusken','Galactic Basic'],'twi_lek':['Galactic Basic',"Twi'leki"],'weequay':['Galactic Basic','Sriluurian'],'wookiee':['Shyriiwook','Galactic Basic'],
 'zabrak':['Galactic Basic','Zabraki']}
def s_ec(s):return fonte(s) not in LIVROS
def pericias_fixas(hab):
    """perícias que o traço dá sem escolha: toda frase de proficiência que não fala em escolher"""
    r=set()
    for n,t in hab.items():
        for fr in re.split(r'(?<=[.;])\s+',t):
            if not re.search(r'proficien(?:t|cy) (?:in|with)',fr,re.I) or re.search(r'choice|choose|one of|expertise|\bor\b|considered|you are not|already|check',fr):continue
            r|={v for e,v in PER_EN.items() if re.search(r'\b'+e+r'\b',fr,re.I)}
    return r
def idiomas_do_texto(t):
    t=re.sub(r'\s+',' ',t);m=re.search(r'write (?:in )?(Galactic Basic)?[, ]*(?:and |, )*([^.]*)',t)
    if not m:return ['Galactic Basic']
    resto=re.split(r', a language|, which',m.group(2))[0]
    L=[x.strip(' ,') for x in re.split(r',| and ',resto)]
    L=[x for x in L if x and not re.search(r'choice|through|regardless|language|non-verbal',x)]
    return (['Galactic Basic'] if m.group(1) else [])+L
def chave(nome):return re.sub(r'[^a-z0-9]+','_',nome.lower()).strip('_')
def pyval(x):
    """alguns campos vêm como texto no formato do Python (aspas simples): converte"""
    if isinstance(x,str):
        try:return json.loads(x.replace("'",'"').replace('None','null').replace('True','true').replace('False','false'))
        except Exception:return x
    return x

base={'classes':{},'especies':{},'antecedentes':{}};textos={'classes':{},'arquetipos':{},'especies':{},'antecedentes':{}}

# ---------- classes e arquétipos ----------
for arq in sorted(glob.glob(os.path.join(SRC,'classes','*.json'))):
    d=le(arq);s=d['system'];ide=s['identifier'];k=CLASSE[ide]
    sk=pyval(s['skills']);sv=pyval(s['saves']);pc=pyval(s.get('powercasting'))
    feats=[];asi=[]
    for f in sorted(glob.glob(os.path.join(SRC,'classfeatures',ide,'*','*.json'))):
        nv=int(f.split(os.sep)[-2]);x=le(f)
        if x['name'].lower().startswith('ability score improvement'):asi.append(nv);continue
        feats.append([nv,x['name']]);textos['classes'].setdefault(k,[]).append([nv,x['name'],limpa(x['system']['description'])])
    feats.sort(key=lambda z:z[0]);textos['classes'][k].sort(key=lambda z:z[0])
    arqs={}
    for a in sorted(glob.glob(os.path.join(SRC,'archetypes',ide,'*.json'))):
        y=le(a)
        if not do_tipo(y['system'],'arquetipos') or 'depreciated' in y['name'].lower():continue   # 'depreciated': versão antiga que a fonte ainda guarda
        ak=chave(y['name']);norm_=lambda q:re.sub('[^a-z0-9]','',q.lower())
        achadas=[q for q in os.listdir(os.path.join(SRC,'archetypefeatures')) if norm_(q)==norm_(y['name'])]   # o nome da pasta nem sempre é igual
        pasta=os.path.join(SRC,'archetypefeatures',achadas[0] if achadas else y['name'].lower())
        af=[]
        for f in sorted(glob.glob(os.path.join(pasta,'**','*.json'),recursive=True)):
            z=le(f);partes=f.split(os.sep);nv=next((int(p) for p in reversed(partes[:-1]) if p.isdigit()),3)
            af.append([nv,z['name']]);textos['arquetipos'].setdefault(k+'/'+ak,{'nome':y['name'],'resumo':limpa(y['system']['description'])[:1500],'hab':[]})['hab'].append([nv,z['name'],limpa(z['system']['description'])])
        if y['system'] and marca_livro(y['system']) and k+'/'+ak in textos['arquetipos']:
            # no expandido, a fonte repete a mesma habilidade em cada nível em que ela cresce: fica só a primeira (o texto já traz a escala)
            T_=textos['arquetipos'][k+'/'+ak];vistas=set();uma=[]
            for h_ in sorted(T_['hab'],key=lambda z:z[0]):
                if h_[1] in vistas:continue
                vistas.add(h_[1]);uma.append(h_)
            T_['hab']=uma;af=[[h_[0],h_[1]] for h_ in uma]
        af.sort(key=lambda z:z[0])
        if k+'/'+ak in textos['arquetipos']:textos['arquetipos'][k+'/'+ak]['hab'].sort(key=lambda z:z[0])
        arqs[ak]={**marca_livro(y['system']),'nome':y['name'],'hab':af,'poder':pyval(y['system'].get('powercasting')) if y['system'].get('powercasting') else None}
    base['classes'][k]={'nome':d['name'],'dado':int(s['hitDice'].lstrip('d')),'sv':[AT[a] for a in sv],'pericias':{'n':sk['number'],'de':(list(PER.values()) if 'any' in sk['choices'] else [PER[p] for p in sk['choices']])},
        'forca':pc.get('force','none') if isinstance(pc,dict) else 'none','tec':pc.get('tech','none') if isinstance(pc,dict) else 'none','asi':sorted(asi),'hab':feats,'arquetipos':arqs}

# ---------- espécies ----------
for arq in sorted(glob.glob(os.path.join(SRC,'species','*.json'))):
    d=le(arq);s=d['system']
    if not do_tipo(s,'especies'):continue
    k=chave(d['name'])
    pastas=[q for q in os.listdir(os.path.join(SRC,'speciesfeatures')) if re.sub('[^a-z0-9]','',q.lower())==re.sub('[^a-z0-9]','',k)]   # o nome da pasta nem sempre é igual ao da espécie
    pasta=os.path.join(SRC,'speciesfeatures',pastas[0] if pastas else d['name'].lower())
    hab={};
    for f in sorted(glob.glob(os.path.join(pasta,'*.json'))):
        z=le(f);hab[z['name']]=limpa(z['system']['description'])
    asi=hab.get('Ability Score Increase','');vel=hab.get('Speed','');tam=hab.get('Size','')
    fixos={};escolha=None
    m=re.search(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) or (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) score increases by (\d)',asi)
    if m:   # "Sabedoria ou Carisma +1": vira uma escolha entre os dois
        escolha={'q':1,'v':int(m.group(3)),'de':[AT_EN[m.group(1).lower()],AT_EN[m.group(2).lower()]]};asi_resto=asi.replace(m.group(0),'')
    else:asi_resto=asi
    for m in re.finditer(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) score(?:s)? (?:each )?increases? by (\d)',asi_resto):fixos[AT_EN[m.group(1).lower()]]=int(m.group(2))
    for m in re.finditer(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma),? and (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) scores? (?:each )?increase by (\d)',asi):
        fixos[AT_EN[m.group(1).lower()]]=int(m.group(3));fixos[AT_EN[m.group(2).lower()]]=int(m.group(3))
    # "FOR, CON e INT aumentam em 1" (três de uma vez) e "Your Constitution increases by 2" (sem a palavra score)
    for m in re.finditer(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma), (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma), and (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) scores increase by (\d)',asi):
        for i in (1,2,3):fixos[AT_EN[m.group(i).lower()]]=int(m.group(4))
    for m in re.finditer(r'[Yy]our (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) increases by (\d)',asi):fixos[AT_EN[m.group(1).lower()]]=int(m.group(2))
    m=re.search(r'(one|two) other ability scores? of your choice (?:each )?increases? by (\d)',asi)
    if m:escolha={'q':1 if m.group(1)=='one' else 2,'v':int(m.group(2))}
    mv=re.search(r'(\d+) feet',vel);metros=round(int(mv.group(1))*0.3,1) if mv else 9
    # perícias que a espécie dá ("proficiency in the Intimidation skill") e idiomas (nomes próprios no texto de Languages)
    pericias=sorted({PER_EN[m.group(1).lower()] for t in hab.values() for m in re.finditer(r'proficiency in the ([A-Z][a-z]+(?: [a-z]+ [A-Z][a-z]+| [A-Z][a-z]+)?) skill',t) if m.group(1).lower() in PER_EN})
    # idiomas de cada espécie do livro básico (o texto varia demais para ler sozinho; conferido à mão no texto de Languages)
    idiomas=IDIOMAS.get(k,['Galactic Basic'])
    if s_ec(s):   # expandido: as frases variam mais ("proficient in Lore", "proficiency in Lore and Acrobatics"); só conta o que não é escolha
        pericias=sorted({*pericias,*pericias_fixas(hab)});idiomas=idiomas_do_texto(hab.get('Languages',''))
    base['especies'][k]={**marca_livro(s),'nome':d['name'],'pericias':pericias,'idiomas':idiomas,'m':metros,'a':fixos,'esc':escolha,'tamanho':'Pequeno' if 'Small' in tam else 'Miúdo' if 'Tiny' in tam else 'Médio',
        'hab':[n for n in hab if n not in ('Ability Score Increase','Age','Alignment','Size','Speed','Languages')],'mundo':pyval(s.get('homeworld',{})).get('value') if isinstance(pyval(s.get('homeworld',{})),dict) else ''}
    textos['especies'][k]={'nome':d['name'],'asi':asi,'hab':{n:t for n,t in hab.items() if n not in ('Age','Alignment','Size','Speed')},'bio':limpa(s.get('description'))[:1200]}

# ---------- antecedentes ----------
for arq in sorted(glob.glob(os.path.join(SRC,'backgrounds','*.json'))):
    d=le(arq);s=d['system']
    if not do_tipo(s,'antecedentes'):continue
    k=chave(d['name']);g=lambda c:limpa(pyval(s.get(c,{})))
    skt=g('skillProficiencies');sks=[v for n,v in PER_EN.items() if re.search(r'\b'+n+r'\b',skt,re.I)]
    escolhe=re.search(r'choose (one|two)',skt,re.I)
    base['antecedentes'][k]={**marca_livro(s),'nome':d['name'],'pericias':sks,'escolhe':({'one':1,'two':2}[escolhe.group(1).lower()] if escolhe else 0),
        'caract':g('featureName'),'talentos':[o['name'] for o in (pyval(s.get('featOptions')) or {}).get('value',[]) or []]}
    textos['antecedentes'][k]={'nome':d['name'],'pericias':skt,'ferramentas':g('toolProficiencies'),'idiomas':g('languages'),'equip':g('equipment'),
        'caract':g('featureName'),'caract_txt':g('featureText'),'bio':limpa(s.get('description'))[:800]}

# ---------- talentos ----------
PAI_TAL={'classImprovement':'class_improvement','multiclassImprovement':'multiclass_improvement','splashclassImprovement':'splashclass_improvement',
  'weaponFocus':'weapon_focused','weaponSupremacy':'weapon_supremacist'}
base['talentos']={};textos['talentos']={}
for arq in sorted(glob.glob(os.path.join(SRC,'feats','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system']
    if not do_tipo(s_,'talentos'):continue
    k=chave(d['name']);t=limpa(s_.get('description'));req=s_.get('requirements') or ''
    # talentos com opções (Class Improvement/Berserker...): cada opção é um talento; o talento-pai só apresenta a lista
    if '@Compendium' in str(s_.get('description')):continue
    pai=PAI_TAL.get(os.path.basename(os.path.dirname(arq)))
    if pai:k=pai+'_'+re.sub(r'_(focus|supremacy)$','',k)
    # meio talento: "Increase your Dexterity or Wisdom score by 1" / "one ability score of your choice"
    atr=[]
    m=re.search(r'[Ii]ncrease your ((?:(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)(?:, | or |, or ))*(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)) score by 1',t.replace('Consitution','Constitution'))
    if m:atr=[AT_EN[w.lower()] for w in re.findall(r'Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma',m.group(1))]
    elif re.search(r'[Ii]ncrease (?:one|an) ability score of your choice by 1',t):atr=['for','des','con','int','sab','car']
    if pai=='class_improvement':atr=['for','des','con','int','sab','car']   # o +1 está no texto do talento-pai
    if k=='spiritual_techcaster':atr=['sab','car']
    base['talentos'][k]={**marca_livro(s_),'nome':(d['name'] if not pai else pai.replace('_',' ').title()+': '+d['name']),'a':atr,'req':s_.get('requirements') or ''}
    textos['talentos'][k]={'nome':d['name'],'req':s_.get('requirements') or '','texto':t}
# talentos que cada antecedente oferece (só os do livro básico: valem também sem o conteúdo expandido)
for k,b in base['antecedentes'].items():
    b['talentos']=[chave(n) for n in b['talentos'] if chave(n) in base['talentos'] and not base['talentos'][chave(n)].get('livro')]

# ---------- visão no escuro e resistências das espécies (para o cálculo da ficha) ----------
DANO={'kinetic':'cinético','energy':'energia','ion':'íon','sonic':'sônico','poison':'veneno','fire':'fogo','cold':'frio','acid':'ácido',
      'lightning':'elétrico','necrotic':'necrótico','psychic':'psíquico'}
for k,e in base['especies'].items():
    txt=textos['especies'][k]['hab']
    dv=next((round(int(m.group(1))*0.3) for n,t in txt.items() if 'Darkvision' in n for m in [re.search(r'(\d+) feet',t)] if m),0)
    res=sorted({DANO[w.lower()] for t in txt.values() for m in re.finditer(r'resistan(?:ce|t) (?:to|against) ([a-z ,and]+?) damage',t) for w in re.findall(r'[a-z]+',m.group(1)) if w.lower() in DANO})
    e['dv']=dv;e['res']=res
    # armadura natural ("your AC is 13 + your Dexterity modifier") e armas naturais ("1d4 kinetic damage" em garras, mordida, chifres...)
    ca=next((int(m.group(1)) for t in txt.values() for m in [re.search(r'AC (?:is|equals|of) (\d+) \+ your Dexterity modifier',t)] if m),0)
    if ca:e['caBase']=ca
    fixa=next((int(m.group(1)) for n,t in txt.items() for m in [re.search(r'(?:base )?AC of (\d+)(?! \+)',t)] if m and 'natural armor' in n.lower() and not ca),0)
    if fixa:e['caFixa']=fixa
    if any(re.search(r'hit point maximum increases by 1, and it increases by 1 (?:again )?(?:every|whenever|each)',t) for t in txt.values()):e['pv']=1
    nat=[]
    for i,(n,t) in enumerate(txt.items()):
        if n in ('Languages',):continue
        m=re.search(r'(\d+d\d+) (kinetic|energy|ion|sonic|poison|fire|cold|acid|lightning|necrotic|psychic)? ?damage',t)
        if m and re.search(r'natural weapon|unarmed strike',t,re.I):
            nat.append({'hab':n,'dado':m.group(1),'tipo':DANO.get((m.group(2) or 'kinetic').lower(),'cinético')})
    if nat:e['nat']=nat
    e['ordem_tr']=[n for n in txt if n in e['hab'] or n=='Languages']   # ordem dos traços em pt/especies.json (tr)

# ---------- poderes da Força e de Tecnologia ----------
ESCOLA={'lgt':'Luz','drk':'Sombra','uni':'Universal','tec':'Tecnologia','enh':'Tecnologia'}
ATIV={'action':'Ação','bonus':'Ação bônus','reaction':'Reação','minute':'minuto','hour':'hora'}
DUR={'minute':'minuto','hour':'hora','round':'rodada','day':'dia'}
def metros(v):
    try:return ('%g'%round(float(v)*0.3,1)).replace('.',',')+' m'
    except Exception:return ''
def plural(n,pal):
    n=int(n) if str(n).isdigit() else 1
    return f'{n} {pal}'+('s' if n>1 and not pal.endswith('s') else '')
# poderes cujos campos da fonte não batem com o texto dela: dado, jogada e aumento por círculo
AJUSTE_POD={'saber_reflect':('1d6','',''),'force_reflect':('1d10','','1d10'),'barrage':('4d6','DES','1d6'),'jump_pad':('','DES',''),'wakefulness':('','',''),'kinetite':('2d6','DES','1d6'),'greater_kinetite':('5d8','DES','1d8'),
  'improved_kinetite':('4d6','ATQ','1d6'),'instinctive_movement':('','',''),'improved_force_intuition':('','',''),'art_of_movement':('','',''),'vitality_shield':('2d8','','1d8')}
base['poderes']={};textos['poderes']={}
for arq in sorted(glob.glob(os.path.join(SRC,'forcepowers','**','*.json'),recursive=True)+glob.glob(os.path.join(SRC,'techpowers','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system']
    if not do_tipo(s_,'poderes'):continue
    k=chave(d['name'])
    at=pyval(s_.get('activation')) or {};rg=pyval(s_.get('range')) or {};du=pyval(s_.get('duration')) or {}
    dm=pyval(s_.get('damage')) or {};sv=pyval(s_.get('save')) or {};sc=pyval(s_.get('scaling')) or {};cp=pyval(s_.get('components')) or {}
    tipo_at=ATIV.get(at.get('type'),'Ação')
    tempo=tipo_at if at.get('type') in ('action','bonus','reaction') else plural(at.get('cost') or 1,tipo_at)
    un=rg.get('units')
    alcance='Pessoal' if un=='self' else 'Toque' if un=='touch' else metros(rg.get('value')) if un=='ft' else ('%s km'%(rg.get('value'))) if un=='mi' else ''
    if not alcance and re.search(r'\btouch|melee|reach',limpa(s_.get('description')),re.I):alcance='Toque'   # a fonte deixa o alcance em branco
    duracao='Instantânea' if du.get('units') in ('inst','',None) else plural(du.get('value') or 1,DUR.get(du.get('units'),du.get('units')))
    partes=dm.get('parts') or []
    dado,tipo='',''
    if partes and partes[0]:
        dado=str(partes[0][0]).replace(' ','');tipo=DANO.get(str(partes[0][1]).lower(),str(partes[0][1]))
    if '@' in dado or 'floor' in dado:   # dado que cresce com o nível (truque): fica o dado base; o motor já aumenta os truques
        m=re.match(r'(\d+)d\(?(\d+)',dado);dado=f'{m.group(1)}d{m.group(2)}' if m else ''
    if tipo not in DANO.values():tipo=''
    acao=s_.get('actionType') or ''
    kind='ATQ' if acao in ('rsak','msak','rwak','mwak','rpak','mpak') else AT.get(sv.get('ability'),'').upper() if acao=='save' and sv.get('ability') else 'CURA' if acao=='heal' else ''
    if kind=='CURA':tipo=''
    if kind and not dado and kind!='CURA':kind=kind if kind!='ATQ' else 'ATQ'
    up=sc.get('formula') if sc.get('mode')=='level' and sc.get('formula') else ''
    tempo=re.sub(r'^1 (?=Ação)','',tempo);duracao=duracao.replace('1 turn','1 turno') if duracao=='1 turn' else duracao
    if k in AJUSTE_POD:dado,kind,up=AJUSTE_POD[k]
    base['poderes'][k]={**marca_livro(s_),'nome':d['name'],'nv':int(s_.get('level') or 0),'escola':ESCOLA.get(s_.get('school'),'Universal'),'tempo':tempo,'alcance':alcance,
        'duracao':duracao,'conc':bool(cp.get('concentration')),'kind':kind,'dado':dado,'tipo':tipo,'up':up.replace(' ','') if up else '',
        'avontade':sc.get('mode')=='atwill','req':s_.get('requirements') or ''}
    textos['poderes'][k]={'nome':d['name'],'nv':int(s_.get('level') or 0),'escola':ESCOLA.get(s_.get('school')),'req':s_.get('requirements') or '','texto':limpa(s_.get('description'))}

# ---------- equipamento: armas, armaduras, escudos e itens (preço em créditos, peso em kg) ----------
GRUPO={'B':'blaster','VW':'vibro','LW':'sabre'}
CAT_ARMA={'simple':'simples','martial':'marcial','exotic':'exótica'}
def num(v,padrao=0):
    try:return float(v)
    except Exception:return padrao
def kg(lb):return round(num(lb)*0.45,1)
def alcance_txt(t):
    m=re.search(r'range (\d+)/(\d+)',str(t or ''))
    return f"{metros(m.group(1))}/{metros(m.group(2))}" if m else ''
# na fonte, algumas propriedades vêm só como "sim" (o número está no texto) e o alcance vem pela metade: completa pelo texto
NUM_PROP={'str':'Strength','dex':'Dexterity','bur':'Burst','rap':'Rapid','pen':'Penetrating','rel':'Reload','bru':'Brutal','ken':'Keen','shk':'Shocking','dis':'Disintegrate','bri':'Bright'}
MODOS={'bo_rifle':['blaster_rifle','techstaff'],'iws':['blaster_rifle','grenade_launcher','sniper_rifle'],'saberstaff':['doublesaber','techstaff']}
def completa_props(pr,txt):
    pr=dict(pr)
    for p_,nome_ in NUM_PROP.items():
        if pr.get(p_) is True:
            m=re.search(nome_+r' (\d+)',txt)
            if m:pr[p_]=int(m.group(1))
            elif p_ in('str','dex'):pr.pop(p_)   # nem o texto diz quanto: não inventa exigência
    if pr.get('dou') is True:
        m=re.search(r'Double \((?:\[\[/r )?(\d+d\d+)',txt);pr['dou']=m.group(1) if m else True
    m=re.search(r'\(range (\d+)/(\d+)\)',txt)
    return pr,(f"{metros(m.group(1))}/{metros(m.group(2))}" if m else '')
base['equipamento']={'armas':{},'armaduras':{},'itens':{}};textos['equipamento']={}
for arq in sorted(glob.glob(os.path.join(SRC,'blasters','**','*.json'),recursive=True)+glob.glob(os.path.join(SRC,'vibroweapons','**','*.json'),recursive=True)+glob.glob(os.path.join(SRC,'lightweapons','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system']
    if not do_tipo(s_,'equipamento') or not s_.get('weaponType'):continue
    wt=s_['weaponType'];m=re.match(r'(simple|martial|exotic)(B|VW|LW)$',wt)
    if not m:continue
    dm=pyval(s_.get('damage')) or {};pr=pyval(s_.get('properties')) or {}
    partes=dm.get('parts') or [];dado=re.sub(r'\s*\+\s*@mod','',str(partes[0][0])).strip() if partes else ''
    tipo=DANO.get(str(partes[0][1]).lower(),'cinético') if partes else 'cinético'
    pr={k:v for k,v in pr.items() if v not in (None,False)}
    pr,alc_txt=completa_props(pr,limpa(s_.get('description')))
    alc=alcance_txt(pr.get('pcl') or pr.get('thr') or '') or alc_txt or (f"{metros(pr['ran'])}" if type(pr.get('ran')) in (int,float) and pr['ran']>=5 else '')
    if not dado:tipo=''   # lança-granadas e armas modulares: o dano é o da munição ou do modo
    k=chave(d['name'])
    modo=re.search(r'\s*\((burst|rapid)\)\s*$',d['name'],re.I)
    if modo:   # modo de disparo de outra arma: vira propriedade dela. Arma automática só existe nos modos: usa o rajada (ou metade dos dados do rápido)
        nome_base=d['name'][:modo.start()];k=chave(nome_base);atual=base['equipamento']['armas'].get(k)
        if fonte(s_) in LIVROS or os.path.exists(re.sub(r'-(burst|rapid)\.json$','.json',arq)) or (atual and modo.group(1).lower()=='rapid'):continue
        d={**d,'name':nome_base}
        if modo.group(1).lower()=='rapid':dado=re.sub(r'^(\d+)d',lambda m:f'{max(1,int(m.group(1))//2)}d',dado)
    if 'smr' in pr:dado=re.sub(r'\s*\+\s*\d+$','',dado)   # o +DES da arma inteligente está na propriedade
    base['equipamento']['armas'][k]={**marca_livro(s_),**({'modos':MODOS[k]} if k in MODOS else {}),'nome':d['name'],'cat':CAT_ARMA[m.group(1)],'grupo':GRUPO[m.group(2)],'dado':dado,'tipo':tipo,
        'props':{p_:(v if not isinstance(v,bool) else True) for p_,v in pr.items()},'alcance':alc,'preco':int(num(s_.get('price'))),'kg':kg(s_.get('weight'))}
    textos['equipamento'][k]={'nome':d['name'],'tipo':'arma'}
for arq in sorted(glob.glob(os.path.join(SRC,'armor','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system']
    if not do_tipo(s_,'equipamento'):continue
    ar=pyval(s_.get('armor')) or {};k=chave(d['name'])
    pa={p_:v for p_,v in (pyval(s_.get('properties')) or {}).items() if v}
    for p_ in pa:   # número que só está no texto
        m=re.search(p_+r' (\d+)',limpa(s_.get('description')))
        if pa[p_] is True and m:pa[p_]=int(m.group(1))
    base['equipamento']['armaduras'][k]={**marca_livro(s_),'nome':d['name'],'props':pa,'ca':int(ar.get('value') or 10),'tipo':{'light':'l','medium':'m','heavy':'p','shield':'e'}.get(ar.get('type'),'l'),
        'preco':int(num(s_.get('price'))),'kg':kg(s_.get('weight')),'furt':s_.get('stealth') in (True,'True'),'forca':int(num(s_.get('strength'),0))}
    textos['equipamento'][k]={'nome':d['name'],'tipo':'armadura'}
for pasta in ['adventuringgear','kits','ammo','explosives','gamingsets','implements','musicalinstruments','consumables']:
    for arq in sorted(glob.glob(os.path.join(SRC,pasta,'**','*.json'),recursive=True)):
        d=le(arq);s_=d['system']
        if not do_tipo(s_,'equipamento') or (pasta=='consumables' and fonte(s_) in LIVROS):continue
        k=chave(d['name'])
        base['equipamento']['itens'][k]={**marca_livro(s_),'nome':d['name'],'grupo':{'consumables':'consumível','adventuringgear':'equipamento','kits':'kit','ammo':'munição','explosives':'explosivo','gamingsets':'jogo','implements':'implemento','musicalinstruments':'instrumento'}[pasta],'preco':int(num(s_.get('price'))),'kg':kg(s_.get('weight'))}
        textos['equipamento'][k]={'nome':d['name'],'tipo':'item','texto':limpa(s_.get('description'))[:700]}

# ---------- opções de combate: manobras, formas de sabre, estilos e maestrias de luta ----------
ATIV={'action':'ação','bonus':'ação bônus','reaction':'reação','none':'','special':'especial','free':'livre'}
TIPO_MAN={'physical':'física','mental':'mental','general':'geral'}
base['opcoes']={};textos['opcoes']={}
for pasta,grupo in (('maneuvers','manobras'),('lightsaberforms','formas'),('fightingstyles','estilos'),('fightingmasteries','maestrias')):
    base['opcoes'][grupo]={};textos['opcoes'][grupo]={}
    for arq in sorted(glob.glob(os.path.join(SRC,pasta,'*.json'))):
        d=le(arq);s_=d['system']
        if not do_tipo(s_,grupo):continue
        k=chave(d['name']);at=(s_.get('activation') or {}).get('type') or 'none'
        b={**marca_livro(s_),'nome':d['name'],'ativ':ATIV.get(at,at)}
        if grupo=='manobras':b['tipo']=TIPO_MAN.get(s_.get('maneuverType'),'geral')
        if s_.get('requirements'):b['req']=s_['requirements']
        base['opcoes'][grupo][k]=b
        textos['opcoes'][grupo][k]={**b,'texto':limpa(s_.get('description'))}

# opções de classe (no Foundry, "invocations"): instintos do berserker, poderes potencializados do consular, modificações do
# engenheiro, estratégias do guerreiro, auras do guardião, votos do monge, façanhas do operativo, descobertas do erudito,
# rotinas do batedor e ideais da sentinela. O requisito vem como "Classe (Arquétipo) nível, item"
base['opcoes']['classe']={};textos['opcoes']['classe']={}
for arq in sorted(glob.glob(os.path.join(SRC,'invocations','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system']
    if not do_tipo(s_,'classe') or 'Depreciated' in (s_.get('requirements') or ''):continue
    m=re.match(r'\s*(\w+)(?:\s*\(([^)]*)\))?\s*(\d+)?\s*(?:,\s*(.*))?$',s_.get('requirements') or '')
    if not m or m.group(1).lower() not in CLASSE:continue
    k=chave(d['name'])
    b={**marca_livro(s_),'nome':d['name'],'cls':CLASSE[m.group(1).lower()],'nv':int(m.group(3) or 1)}
    if m.group(2):b['arq']=chave(m.group(2))
    if m.group(4):b['req']=m.group(4)
    base['opcoes']['classe'][k]=b
    textos['opcoes']['classe'][k]={**b,'texto':limpa(s_.get('description'))}

# ---------- inimigos (bestiário do SW5e) ----------
# Só números e nomes; os textos das habilidades vão para o arquivo em inglês (referência para os resumos em pt/inimigos*.json).
TAM={'tiny':'Miúdo','sm':'Pequeno','med':'Médio','lg':'Grande','huge':'Enorme','grg':'Imenso'}
TIPO={'humanoid':'Humanoide','droid':'Droide','beast':'Fera','construct':'Constructo','aberration':'Aberração','plant':'Planta',
      'undead':'Morto-vivo','force':'Entidade da Força','custom':'Criatura'}
def nd_txt(cr):
    cr=float(cr or 0);return {0.125:'1/8',0.25:'1/4',0.5:'1/2'}.get(cr,str(int(cr)) if cr==int(cr) else str(cr))
TIPO_ITEM={'action':'acao','bonus':'bonus','reaction':'reacao','legendary':'lendaria'}
base['inimigos']={};textos['inimigos']={}
for arq in sorted(glob.glob(os.path.join(SRC,'monsters','**','*.json'),recursive=True)):
    d=le(arq);s_=d['system'];k=chave(d['name']);a_=s_['attributes'];tr=s_['traits'];det=s_['details']
    mv=a_.get('movement') or {}
    desl={m:int(mv[m]) for m in ('walk','fly','swim','climb','burrow') if mv.get(m)}
    sen=a_.get('senses') or {}
    sentidos={x:int(sen[x]) for x in ('darkvision','blindsight','tremorsense','truesight') if sen.get(x)}
    pas=re.search(r'passive Perception (\d+)',sen.get('special') or '')
    pc=a_.get('powercasting') or ''
    itens=[];txt_itens={};poderes=[]
    for it in d.get('items',[]):
        si=it.get('system') or {};tipo_at=(si.get('activation') or {}).get('type') or ''
        if it['type']=='power':
            poderes.append([chave(it['name']),int(si.get('level') or 0)]);continue
        if it['type']=='equipment':continue
        tipo=TIPO_ITEM.get(tipo_at,'traco') if it['type']=='feat' else 'acao'
        ik=chave(it['name']);base_ik=ik;n_=2
        while ik in txt_itens:ik=f'{base_ik}_{n_}';n_+=1
        x={'k':ik,'tipo':tipo,'nome':it['name']}
        rec=(si.get('recharge') or {}).get('value')
        if rec:x['rec']=int(rec)
        us=si.get('uses') or {}
        if us.get('per') in ('day','lr','sr') and us.get('max'):x['usos']=[str(us['max']),us['per']]
        desc=limpa(si.get('description'))
        if it['type']=='weapon':
            m=re.search(r'(?:Attack|Ataque)[^+\-]{0,20}([+-]\d+)',desc)
            x['atk']=int(m.group(1)) if m else None
            r=si.get('range') or {}
            x['mel']=si.get('actionType')=='mwak'
            x['alc']=[r.get('value'),r.get('long') or None]
            x['dano']=[[p[0],p[1]] for p in ((si.get('damage') or {}).get('parts') or []) if p and p[0]]
        else:
            sv=si.get('save') or {}
            if sv.get('ability') and sv.get('dc'):x['cd']=[AT.get(sv['ability'],sv['ability']),int(sv['dc'])]
            dn=[[p[0],p[1]] for p in ((si.get('damage') or {}).get('parts') or []) if p and p[0]]
            if dn:x['dano']=dn
        itens.append(x)
        txt_itens[ik]={'nome':it['name'],'tipo':tipo,'texto':desc[:900]}
    base['inimigos'][k]={'nome':d['name'],'grupo':os.path.basename(os.path.dirname(arq)),'tam':TAM.get(tr.get('size'),'Médio'),
        'tipo':TIPO.get((det.get('type') or {}).get('value'),'Criatura'),'ca':int((a_.get('ac') or {}).get('flat') or 10),
        'caF':(a_.get('ac') or {}).get('formula') or '','pv':int((a_.get('hp') or {}).get('max') or 1),'pvD':(a_.get('hp') or {}).get('formula') or '',
        'desl':desl,'at':{AT[x]:int(v.get('value') or 10) for x,v in s_['abilities'].items() if x in AT},'nd':nd_txt(det.get('cr')),
        'sv':[AT[x] for x,v in s_['abilities'].items() if x in AT and v.get('proficient')],
        'sk':[PER[x] for x,v in (s_.get('skills') or {}).items() if x in PER and (v.get('value') or 0)>=1],
        'sent':sentidos,'pas':int(pas.group(1)) if pas else None,
        'idi':list((tr.get('languages') or {}).get('value') or []),'idiC':(tr.get('languages') or {}).get('custom') or '',
        **{c:list((tr.get(c) or {}).get('value') or []) for c in ('di','dr','dv','ci') if (tr.get(c) or {}).get('value')},
        'itens':itens,**({'poderes':poderes,'conj':[pc,int(a_.get('powerdc') or 0)]} if poderes else {})}
    textos['inimigos'][k]={'nome':d['name'],'tipo':base['inimigos'][k]['tipo'],'caF':base['inimigos'][k]['caF'],'idiC':base['inimigos'][k]['idiC'],'itens':txt_itens}

# ---------- itens aprimorados: a fonte tem uma entrada para cada grau do mesmo item; aqui viram uma família só, com a lista de graus ----------
RARIDADES=['standard','premium','prototype','advanced','legendary','artifact']
def familia_e_grau(nome):
    """'Grenade, Cryo (Lethal)' -> ('Grenade, Cryo','Lethal'); 'Datacron Mk II' -> ('Datacron','Mk II')"""
    graus=[g for g in re.findall(r'\(([^)]*)\)',nome) if g not in ('Burst','Rapid')]
    nome=re.sub(r'\s*\([^)]*\)','',nome).strip()
    m=re.search(r'\s+(Mk [IVX]+)$',nome)
    if m:graus.append(m.group(1));nome=nome[:m.start()]
    m=re.match(r'Ring of (\w+) Force Storing$',nome)
    if m:graus.append(m.group(1));nome='Ring of Force Storing'
    m=re.match(r'(.*) (Training|Fighting|Dueling|Mastery|Supremacy|Ascendancy) (\w+)$',nome) or re.match(r'(Byrothsis) (Adept|Ancient) (Cell)$',nome)
    if m:graus.append(m.group(2));nome=m.group(1)+' '+m.group(3)   # 'Dire Mastery Scope' -> 'Dire Scope'
    return nome,(graus[0] if graus else '')
def familias(pasta,grupo_de):
    out={}
    for arq in sorted(glob.glob(os.path.join(SRC,pasta,'**','*.json'),recursive=True)):
        if os.sep+'natural'+os.sep in arq:continue   # faixas de luta repetidas como "ataque desarmado"
        d=le(arq);s_=d['system'];nome,grau=familia_e_grau(d['name']);k=chave(nome)
        f=out.setdefault(k,{'livro':fonte(s_),'nome':nome,'grupo':grupo_de(arq,s_),'sint':0,'graus':[]})
        if s_.get('attunement'):f['sint']=1
        rar=s_.get('rarity') or 'standard'
        if any(g[1]==rar for g in f['graus']):continue
        f['graus'].append([grau,rar])
        textos.setdefault(pasta,{}).setdefault(k,{})[rar]=limpa(s_.get('description'))
    for f in out.values():f['graus'].sort(key=lambda g:RARIDADES.index(g[1]))
    return out
GRUPO_AP={'adrenal':'adrenalina, estimulante ou especiaria','ammo':'munição','explosive':'explosivo','medpac':'cura','poison':'veneno','technology':'tecnologia','clothing':'vestimenta',
    'focusgenerator':'gerador de foco','heavy':'armadura','medium':'armadura','shield':'escudo','trinket':'equipamento','wristpad':'wristpad','weapon':'arma'}
def grupo_aprimorado(arq,s_):
    p=os.path.relpath(arq,os.path.join(SRC,'enhanceditems')).split(os.sep)
    return GRUPO_AP['weapon' if p[0]=='weapon' else p[1]]
base['equipamento']['aprimorados']=familias('enhanceditems',grupo_aprimorado)
# modificações: mesma ideia; o grupo é o tipo de item (ou de criatura) que recebe a modificação
GRUPO_MOD={'armor':'armadura ou escudo','lightweapon':'arma de luz','vibroweapon':'vibroarma','blaster':'blaster','clothing':'vestimenta','cybernetic':'implante cibernético','focus generator':'gerador de foco',
    'wristpad':'wristpad','droidcustomization':'droide','augment':'aprimoramento'}
base['equipamento']['modificacoes']=familias('modifications',lambda arq,s_:GRUPO_MOD[s_['modificationType'].lower()])

json.dump(base,open(os.path.join(AQUI,'dados','base.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
json.dump(textos,open(os.path.join(EN,'textos_en.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
n=lambda c:len(base[c])
print(f"classes {n('classes')}, arquétipos {sum(len(c['arquetipos']) for c in base['classes'].values())}, espécies {n('especies')}, antecedentes {n('antecedentes')}")
print('habilidades: classe',sum(len(c['hab']) for c in base['classes'].values()),'arquétipo',sum(len(a['hab']) for c in base['classes'].values() for a in c['arquetipos'].values()),'espécie',sum(len(e['hab']) for e in base['especies'].values()))
