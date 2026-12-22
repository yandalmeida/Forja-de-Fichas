"""Monta, com o reportlab, fichas em PDF nos formatos que os jogadores usam. Só nomes de campos; nenhuma arte oficial."""
import io
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
def campos(vals,marcas=None,textos=()):
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=letter);f=c.acroForm;x,y=30,760
    c.drawString(20,20,'.')
    for t in textos:c.drawString(300,770-12*textos.index(t),t)
    for k,v in vals.items():
        multi='\n' in v or len(v)>90
        f.textfield(name=k,value=v,x=x,y=y,width=240,height=40 if multi else 14,fontSize=8,fieldFlags='multiline' if multi else '',maxlen=12000,tooltip=k);y-=46 if multi else 17
        if y<40:
            y=760;x+=260
            if x>400:c.showPage();c.drawString(20,20,'.');x=30
    for k,v in (marcas or {}).items():
        f.checkbox(name=k,checked=v,x=x,y=y,size=10);y-=13
        if y<40:
            y=760;x+=260
            if x>400:c.showPage();c.drawString(20,20,'.');x=30
    c.save();return b.getvalue()
def oficial14():
    "folha oficial de 2014: nomes de campo da Wizards, com os espaços sobrando"
    v={'ClassLevel':'Wizard 5','Background':'Sage','PlayerName':'Ana','CharacterName':'Elowen Brightwood','Race ':'High Elf','Alignment':'Neutral Good','XP':'6500','STR':'8','STRmod':'-1','DEX':'14','DEXmod ':'+2','CON':'14','CONmod':'+2','INT':'18','INTmod':'+4','WIS':'12','WISmod':'+1','CHA':'10','CHamod':'0','ProfBonus':'+3','AC':'12','Initiative':'+2','Speed':'30','HPMax':'32','HPCurrent':'20','HPTemp':'5',
     'ST Strength':'-1','ST Dexterity':'+2','ST Constitution':'+2','ST Intelligence':'+7','ST Wisdom':'+4','ST Charisma':'0','Arcana':'+7','History ':'+7','Investigation ':'+4','Perception ':'+4','Insight':'+4','Stealth ':'+2','Animal':'+1','Wpn Name':'Quarterstaff','Wpn1 AtkBonus':'+2','Wpn1 Damage':'1d6-1 bludgeoning','Wpn Name 2':'Dagger +1','Wpn2 AtkBonus ':'+6','Wpn2 Damage ':'1d4+3 piercing','Wpn Name 3':'Fire Bolt','Wpn3 AtkBonus  ':'+7','Wpn3 Damage ':'2d10 fire',
     'ProficienciesLang':'Languages: Common, Elvish, Draconic, Celestial','Equipment':'Spellbook, component pouch, 2 Potions of Healing, 10 torches, a letter from a dead colleague','CP':'15','SP':'8','EP':'2','GP':'120','PP':'3','PersonalityTraits ':'I use polysyllabic words.','Ideals':'Knowledge.','Bonds':'My library.','Flaws':'Easily distracted.','Features and Traits':'Arcane Recovery\nSchool of Evocation\nSculpt Spells\nWar Caster','Backstory':'Born in the woods.',
     'Spells 1014':'Mage Hand','Spells 1016':'Light','Spells 1023':'Magic Missile','Spells 1024':'Shield','Spells 1025':'Misty Step','Spells 1046':'Fireball'}
    return campos(v,{'Check Box 20':True,'Check Box 21':True,'Check Box 11':False,'Check Box 25':True,'Check Box 28':True,'Check Box 29':True,'Check Box 31':False,'Check Box 34':True})
def beyond():
    "exportação do D&D Beyond: multiclasse, P/E nas perícias, itens e magias numerados"
    v={'CharacterName':'Thorin <b>Stone</b>','CharacterName2':'Thorin','CLASS  LEVEL':'Paladin 6 / Warlock 2','PLAYER NAME':'beto','RACE':'Mountain Dwarf','BACKGROUND':'Folk Hero','EXPERIENCE POINTS':'(Milestone)','STR':'18','STRmod':'+4','DEX':'10','DEXmod ':'+0','CON':'16','CONmod':'+3','INT':'8','INTmod':'-1','WIS':'12','WISmod':'+1','CHA':'16','CHamod':'+3','ProfBonus':'+3','AC':'21','Init':'+0','Speed':'25 ft. (Walking)','MaxHP':'76','CurrentHP':'76','TempHP':'--','Total':'6d10+2d8',
     'ST Strength':'+7','StrProf':'','ST Dexterity':'+3','ST Constitution':'+6','ST Intelligence':'+2','ST Wisdom':'+7','WisProf':'P','ST Charisma':'+9','ChaProf':'P','Athletics':'+7','AthleticsProf':'P','Persuasion':'+9','PersuasionProf':'E','Animal':'+4','AnimalHandlingProf':'P','Stealth ':'+0','Wpn Name':'Warhammer, +1','Wpn1 AtkBonus':'+8','Wpn1 Damage':'1d8+5 Bludgeoning','Wpn Name 2':'Eldritch Blast','Wpn2 AtkBonus ':'+6','Wpn2 Damage ':'1d10 Force','Wpn Name 3':'Unarmed Strike','Wpn3 AtkBonus  ':'+7','Wpn3 Damage ':'5 Bludgeoning',
     'ProficienciesLang':'=== LANGUAGES ===\nCommon, Dwarvish','Eq Name0':'Plate','Eq Qty0':'1','Eq Weight0':'65 lb.','Eq Name1':'Shield','Eq Qty1':'1','Eq Name2':'Ring of Protection','Eq Qty2':'1','Eq Name3':'Rations (1 day)','Eq Qty3':'10','Eq Name4':'Javelin','Eq Qty4':'5','Eq Name5':'Statue of Moradin','Eq Qty5':'1','GP':'250','CP':'0','SP':'3','EP':'0','PP':'0',
     'FeaturesTraits1':'=== PALADIN FEATURES ===\n* Divine Smite · PHB 85\n* Sacred Oath: Oath of Devotion · PHB 86\n=== FEATS ===\n* Sentinel · PHB 169','spellHeader0':'=== CANTRIPS ===','spellName0':'Eldritch Blast','spellPrepared0':'O','spellName1':'Prestidigitation','spellPrepared1':'O','spellName2':'Bless','spellPrepared2':'P','spellName3':'Shield of Faith [C]','spellPrepared3':'','spellName4':'Hex','spellPrepared4':'P'}
    return campos(v)
def portugues():
    "folha preenchível em português, de 2024"
    v={'Nome do Personagem':'Íris do Vale','Classe':'Ladino','Nível':'3','Subclasse':'Ladrão','Espécie':'Halfling','Antecedente':'Criminoso','Alinhamento':'Caótico e Neutro','Força':'10','Destreza':'17','Constituição':'12','Inteligência':'13','Sabedoria':'10','Carisma':'14','Modificador Força':'0','Modificador Destreza':'+3','Bônus de Proficiência':'+2','CA':'14','PV Máximo':'21','PV Atual':'21','Furtividade':'+7','Acrobacia':'+5','Percepção':'+2','Enganação':'+4','Arma 1 Nome':'Espada curta','Arma 1 Bônus':'+5','Arma 1 Dano':'1d6+3 perfurante','Equipamento':'Couro batido\nFerramentas de ladrão\nCorda (15 m)\nMapa do esgoto','Magias':'','PO':'35','PP':'12','Idiomas':'Comum, Halfling','Talentos':'Alerta'}
    return campos(v,{},['Espécie'])
def impresso():
    "folha sem campos: só texto com rótulos, em inglês"
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=letter);T=lambda x,y,s,z=8:(c.setFont('Helvetica',z),c.drawString(x,y,s))
    T(40,742,'Grom the Bold',16);T(40,728,'CHARACTER NAME',6)
    for x,v,r in((250,'Barbarian 4','CLASS & LEVEL'),(360,'Soldier','BACKGROUND'),(450,'Carl','PLAYER NAME')):T(x,756,v,10);T(x,746,r,6)
    for x,v,r in((250,'Half-Orc','RACE'),(360,'Chaotic Good','ALIGNMENT')):T(x,728,v,10);T(x,718,r,6)
    for i,(n,m,v) in enumerate((('STRENGTH','+4','18'),('DEXTERITY','+1','13'),('CONSTITUTION','+3','16'),('INTELLIGENCE','-1','8'),('WISDOM','+1','12'),('CHARISMA','+0','10'))):T(40,680-i*70,n,6);T(50,656-i*70,m,18);T(54,640-i*70,v,9)
    for i,(n,v) in enumerate((('Acrobatics (Dex)','+1'),('Athletics (Str)','+6'),('Intimidation (Cha)','+2'),('Perception (Wis)','+3'),('Survival (Wis)','+3'))):T(130,500-i*13,v,8);T(152,500-i*13,n,8)
    T(255,670,'15',16);T(250,655,'ARMOR CLASS',6);T(320,670,'+1',16);T(318,655,'INITIATIVE',6);T(385,670,'40',16);T(385,655,'SPEED',6);T(260,625,'Hit Point Maximum',6);T(330,625,'45',9);T(180,690,'+2',12);T(200,692,'PROFICIENCY BONUS',6)
    T(250,470,'Greataxe',9);T(330,470,'+6',9);T(360,470,'1d12+4 slashing',9);T(250,455,'Javelin',9);T(330,455,'+6',9);T(360,455,'1d6+4 piercing',9)
    c.save();return b.getvalue()
def foto():
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=letter);c.rect(50,50,400,600,fill=1);c.save();return b.getvalue()
def outro():
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=letter)
    for i in range(40):c.drawString(40,760-i*16,'Relatorio trimestral de vendas da empresa, linha %d'%i)
    c.save();return b.getvalue()

F24={'Background':'Acolyte','Class':'Cleric','Race ':'Dwarf','SubClass':'Life Domain','Level':'5','XP':'6500','CharacterName':'Brunna Pedraluz','AC':'19','HPCurrent':'30','HPMax':'53','HDTotal':'5d8','ProfBonus':'+3','STRbonus':'+2','STRscore':'14','DEXbonus':'+1','DEXscore':'12','CONbonus':'+2','CONscore':'15','INTbonus':'-1','INTscore':'8','WISbonus':'+4','WISscore':'18','CHAbonus':'+0','CHAscore':'10',
 'STRsave':'+3','DEXsave':'+2','CONsave':'+3','INTsave':'+0','WISsave':'+8','CHAsave':'+4','Acrobatics':'+1','Athletics':'+2','Arcana':'-1','Deception':'+0','History':'-1','Performance':'+0','Intimidation':'+0','Investigation':'-1','SleightofHand':'+6','Medicine':'+7','Nature':'-1','Perception':'+4','Insight':'+10','Persuasion':'+0','Religion':'+2','Stealth':'+1','Survival':'+4','AnHan':'+4','Initiative':'+1','Speed':'9 m (30 ft)','Size':'Medium','Passive Perception':'14',
 'Wpn1 Name':'Estrela da manhã +1 (Aurora)','Wpn1 AtkBonus':'+6','Wpn1 Damage':'1d8+3 perf.','Wpn1 Notes':'Sap','Wpn2 Name':'Aurora (golpe divino)','Wpn2 AtkBonus':'+6','Wpn2 Damage':'1d8','Wpn2 Notes':'só dados','Wpn3 Name':'Chama Sagrada','Wpn3 AtkBonus':'CD 15','Wpn3 Damage':'2d8 rad.','Wpn3 Notes':'',
 'Class Features':'Life Domain\nChannel Divinity (2 usos).','Tools':"Smith's tools",'Species Traits':'Dwarven Resilience','Feats':'Robusto (origem): +2 PV por nivel.','Alignment':'Leal e Boa','Languajes':'Comum, Anão','Equipment':'Chain Mail\nEscudo\nLuvas de Ladrão (+5\nPrest.)\nPé-de-cabra\n2 Tochas\n3 Bolsas','Attune 1':'Capa de Proteção (+1)','GP':'120','Spell Name 01':'Guidance','Spell Name 02':'Cure Wounds','Spell Name 03':'Bênção'}
M24=['WISsavePROF','CHAsavePROF','medPROF','insightPROF','insightEXP','religPROF','Inspiration','Check Attune 1']
def folha24():
    "folha de 2024 em duas páginas, com os nomes de campo abreviados (acroPROF, anhanEXP...)"
    m={k:k in M24 for k in('STRsavePROF','DEXsavePROF','CONsavePROF','INTsavePROF','WISsavePROF','CHAsavePROF','acroPROF','sohPROF','stealthPROF','athPROF','medPROF','insightPROF','insightEXP','sohEXP','religPROF','anhanPROF','perPROF','persPROF','Inspiration','Check Attune 1')}
    return campos(F24,m)
def folha24_impressa(escala=1,dx=0,dy=0,tam=letter):
    "a mesma folha depois de impressa em PDF: sem campos, cada valor na posição da caixa"
    import os,re
    import glob;M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','mod','importar')
    s=''.join(open(f,encoding='utf8').read() for f in sorted(glob.glob(os.path.join(M,'*.js'))));L={}
    for z in re.search(r"const PI_MOLDE\s*=\s*'([^']+)'",s).group(1).split('|'):
        n,p,x,y,w,h=z.split(',');L[n.rstrip('*')]=[int(p),int(x),int(y),int(w),int(h)]
    for i in range(28):L['spellname%02d'%(i+1)]=[2,63,609-21*i,95,14]
    k=lambda v:re.sub('[^a-z0-9]','',v.lower());b=io.BytesIO();c=canvas.Canvas(b,pagesize=tam)
    for p,rot in((1,(('INITIATIVE',249,662),('TOOLS',29,55),('PASSIVE PERCEPTION',505,662),('WEAPONS & DAMAGE CANTRIPS',350,613),('CLASS',151,719),('LEVEL',255,724),('SAVES',533,748))),(2,(('COINS',487,125),('Alignment',413,498),('LANGUAGES',479,460)))):
        c.translate(dx,dy);c.scale(escala,escala);c.setFont('Helvetica',6)
        for t,x,y in rot:c.drawString(x,y,t)
        for n,v in F24.items():
            q=L[k(n)]
            if q[0]!=p:continue
            z=6 if q[3]<110 else 9;c.setFont('Helvetica',z);ls=v.split('\n')
            for i,t in enumerate(ls):c.drawString(q[1]+2,(q[2]+q[4]-11-i*11) if len(ls)>1 or q[4]>30 else q[2]+3,t)
        c.setFont('Helvetica',6)
        for n in M24:
            q=L.get(k(n))
            if q and q[0]==p:c.drawString(q[1]+2,q[2]+2,'x')
        c.showPage()
    c.save();return b.getvalue()
def bloco(tipo='gestalt'):
    "ficha escrita como bloco de estatísticas, no estilo do Homebrewery: duas colunas, sem campos"
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=(595,842))
    def col(x,y,L):
        for l in L:
            if l[0]=='#':y-=8;c.setFont('Helvetica-Bold',12.4);c.drawString(x,y,l[1:]);y-=14;continue
            if l[0]=='@':
                for j,(n,v) in enumerate(l[1]):
                    c.setFont('Helvetica-Bold',8.8);c.drawString(x+j*80,y,n);c.drawString(x+24+j*80,y,'MOD');c.drawString(x+50+j*80,y,'SAVE');c.setFont('Helvetica',8.8)
                    for k,z in enumerate(v):c.drawString(x+(4,28,54)[k]+j*80,y-12,z)
                y-=26;continue
            if l[0]=='|':
                for t,w in zip(l[1:],(0,138,190)):c.setFont('Helvetica',8.8);c.drawString(x+w,y,t)
                y-=12;continue
            rot,_,r=l.partition('|');w=0;c.setFont('Helvetica-Bold',8.8)
            if r:c.drawString(x,y,rot);w=c.stringWidth(rot,'Helvetica-Bold',8.8)+3
            else:r=rot
            c.setFont('Helvetica',8.8);ls=r.split('\n')
            for i,t in enumerate(ls):c.drawString(x+(w if not i else 9),y,t);y-=10.5
    if tipo=='monstro':
        col(54,780,['#Lobo do Gelo','Besta Grande, neutra','Classe de Armadura.|14','Pontos de Vida.|45 (6d10 + 12)','Deslocamento.|12 m',('@',(('FOR',('18','+4','+4')),('DES',('12','+1','+1')),('CON',('14','+2','+2')))),('@',(('INT',('6','-2','-2')),('SAB',('12','+1','+1')),('CAR',('8','-1','-1')))),'#Ações','Mordida.|+6 para acertar. Dano: 2d6+4 perfurante.']);c.save();return b.getvalue()
    if tipo=='ingles':
        col(54,780,['#Mirela Dawn','Half-Orc, chaotic good','Armor Class.|14','Hit Points.|38 (4d10 + 12)','Speed.|30 ft.','Proficiency Bonus.|+2','Level.|Fighter 4',('@',(('STR',('17','+3','+5')),('DEX',('14','+2','+2')),('CON',('16','+3','+5')))),('@',(('INT',('8','-1','-1')),('WIS',('10','+0','+0')),('CHA',('12','+1','+1')))),'Skills.|Athletics +5, Perception +2','Languages.|Common, Orc','#Features','Fighting Style.|Dueling','Improved Critical.|Crits on 19-20.','#Actions','Longsword.|Melee weapon attack. +5 to hit, 5 ft.\nHit: 1d8+5 slashing damage.','#Equipment','Chain shirt','Rope','Torch']);c.save();return b.getvalue()
    col(54,780,['#Sael','Humano, médio, leal e bom','Classe de armadura.|20 (cota + escudo)','Pontos de vida.|70 (7d10/7d6)','Pontos de vida atuais.|75','Velocidade.|9m; 9m voo.','Modificador de Proficiência.|+3','Nível.|Feiticeiro 7, Paladino 7',('@',(('FOR',('09','-1','-1')),('DES',('12','+1','+1')),('CON',('16','+3','+3')))),('@',(('INT',('12','+1','+1')),('SAB',('14','+2','+5')),('CAR',('18','+4','+7')))),'Resistência.|Necrotico e Frio','Imunidade.|Encantado','Sentidos.|Percepção Passiva 15','Idiomas.|Comum, Celestial','Habilidades.|Percepção (+5), historia (+7),\nIntimidação (+7)','#Feiticeiro','Favorecido pelos deuses (Rest).|Pode adicionar 2d4 em um\nteste fracassado.','#Metamagia: 4/7 pts','Feitiço rápido (2 pts).|Conjura como ação bônus','Feitiço Súbito (1 pts).|Sem componentes','#Paladino','Estilo de luta.|+1 CA','Maestria.|Espada longa, Cajado de Sol.'])
    col(310,780,['#Canalizar Divindade (1/2)','Voto de Inimizade.|Marca uma criatura e ganha\nvantagem contra ela por 1 min.','Abjurar Inimigos.|Ação Mágica.','#Talentos','War caster.|Vantagem para manter a concentração.','Elemental Adept (Frio).|Ignora resistência.','#Ações','Lâmina do Alvorecer (NICK).|Ataque corpo-a-corpo. +7 para\nacertar. Dano: 2d6+7 contundente, trovejante ou frio.','#Reações','Coisa da mesa.|Regra própria da campanha.'])
    c.showPage()
    col(54,780,['#CD de Feitiço: 15 / Acerto: +7','#Truques'])
    def lista(y,t,L):
        c.setFont('Helvetica-Bold',12.4);c.drawString(54,y,t);c.setFont('Helvetica',8.8)
        for i,l in enumerate(L):c.drawString(63,y-13-i*10.5,l)
    c.setFillColorRGB(0,0,0);lista(700,'Truques',['(FEI) Lamina Estrondosa (S, M)','(FEI) Chicote Eletrico (V)'])
    lista(640,'Magias de Primeiro Círculo (2 Pt)',['(FEI) Orbe Cromatico (V, S, M: Um diamante valendo 50 po de ouro velho e mais)','(FEI) Escudo (V, S)','(FEI) Fagulha da Casa (V)','(PAL) Comando (V)','(PALJ) Marca do Caçador (V)'])
    lista(560,'Magias de Terceiro Círculo (5 pts)',['(FEI) Contra-mágica (S)','(FEI) Espiritos Guardiões (V, S, M)'])
    col(310,780,['#Inventario',('|','Objeto','Valor','Quantidade'),('|','Mochila','2po','1'),('|','Camisão de Malha','50po','1'),('|','Escudo','10po','1'),('|','Ouro','1po','345'),('|','Gemas azuis','300po','?'),('|','Tocha','1pc','4')])
    c.save();return b.getvalue()
def bloco_fonte():
    "bloco em que o rótulo só se distingue pela fonte, parágrafos separados por espaço, perícias em tabela e arma no título"
    b=io.BytesIO();c=canvas.Canvas(b,pagesize=(595,842));B,N='Helvetica-Bold','Helvetica'
    def lin(x,y,partes,z=8.8):
        for f,t in partes:
            c.setFont(f,z);c.drawString(x,y,t);x+=c.stringWidth(t,f,z)+3
    def par(x,y,rot,txt):
        for i,t in enumerate(txt.split('\n')):lin(x,y-i*10.8,([(B,rot)] if not i else [])+[(N,t)])
        return y-10.8*len(txt.split('\n'))-9
    lin(54,782,[(B,'Suzu Arai')],17);lin(54,771,[(N,'Raposídeo')],8.4)
    for y,r,v in((750,'Armor Class','17 (defesa desarmada)'),(738,'Hit Points','45 (d8 + 2)'),(727,'Speed','13.5m. de caminhada, 12m. de vôo'),(670,'Imunidades','fogo'),(659,'Resistências','frio'),(649,'Senses','Percepção Passiva 13'),(637,'Languages','Alfabético'),(626,'Nível','6 (??? XP)')):lin(54,y,[(B,r),(N,v)])
    lin(208,626,[(B,'Proficiency Bonus'),(N,'+3')])
    for x,a,v,m in((61,'STR','8 (-1)',1),(105,'DEX','18 (+4)',1),(153,'CON','15 (+2)',0),(191,'INT','8 (-1)',0),(227,'WIS','16 (+3)',0),(261,'CHA','8 (-1)',0)):
        lin(x,704,[(B,a)]);lin(x-3,693,[(N,v)])
        if m:lin(x+18,704,[('Symbol','\u221a')])
    for x,n,v in((57,'Acrobacia','d20+7'),(105,'Furtividade','d20+7'),(160,'Religião','d20+6'),(205,'Medicina','d20+6')):lin(x,609,[(B,n)]);lin(x+5,598,[(N,v)])
    y=par(54,576,'Pele de Ferro.','Quando acerto um ataque posso somar +3 (proficiência) ao dano\numa vez por turno.');y=par(54,y,'Casca Dura.','Ao ser atacado, reduzo o valor do dano recebido em 3(proficiência).');y=par(54,y,'Sangue Quente.','Sou imune ao dano de fogo e resitente ao dano de frio.');y=par(54,y,'Alma em Brasa.','Conheço o truque Criar Chamas e Raio de Fogo.')
    lin(54,y-14,[(B,'Monge da Misericórdia')],12.4);y=par(54,y-32,'Metabolismo Incomum','Ao jogar iniciativa, posso recuperar todos os pontos\nde foco gastos e jogar um dado de artes marciais para recuperar\npontos de vida.');par(54,y,'Queda Lenta','Posso usar uma reação se estiver caindo.')
    lin(310,782,[(B,'Inventário')],12.4);lin(310,764,[(B,'3.834 PO 2 PP')]);lin(310,740,[(B,'Garras do Vento. 1d6(natural) 1d8+1+4(destreza)')],12.4);lin(310,724,[(B,'de dano cortante')],12.4);lin(310,706,[(N,'Garras, Arma, Lendário.')]);lin(310,670,[(B,'1 Poção de Cura')])
    c.save();return b.getvalue()
