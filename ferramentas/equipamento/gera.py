"""Gera src/catalogos/equipamento.js (window.EQUIP_SRD): o equipamento comum do SRD de D&D (2024, com os itens que só existem no de 2014)
que faltava na loja, e os nomes em inglês de todos os itens, armas e armaduras para a busca da loja.
Fonte dos números e nomes em inglês: 5e-bits/5e-database (src/2024/en e src/2014/en, SRD sob CC-BY-4.0).
Textos em português, com palavras próprias, em ferramentas/equipamento/pt_*.json. Uso: python3 ferramentas/equipamento/gera.py"""
import json,os,glob
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(os.path.dirname(AQUI))
itens=[]
for f in sorted(glob.glob(os.path.join(AQUI,'pt_*.json'))):itens+=json.load(open(f,encoding='utf8'))['itens']
PULA={'srd_rede'}   # a Rede é arma (WP, em 10-nucleo/020-dados-regras.js)
NOVOS={};EN={}
for it in itens:
    k=it['k']
    if k in PULA:continue
    nomes=[it.get('en','')]+list(it.get('en2') or [])
    EN[it.get('existe') or k]=' / '.join(n for n in nomes if n)
    if it.get('existe'):continue
    NOVOS[k]={'n':it['n'],'cat':'Equipamento','kg':it.get('kg',0),'preco':it.get('preco',0),'grupo':it.get('grupo','aventura'),**({'r':it['r']} if it.get('r') else {})}
# itens mágicos e poções que o site já tem: só o nome oficial em inglês (en_magicos.json)
M=os.path.join(AQUI,'en_magicos.json')
if os.path.exists(M):
    for k,v in json.load(open(M,encoding='utf8'))['en'].items():EN.setdefault(k,v)
# armas (nome do site → inglês) e armaduras (chave do site → inglês)
ARMAS={'Adaga':'Dagger','Azagaia':'Javelin','Bordão':'Quarterstaff','Clava':'Club','Foice curta':'Sickle','Lança':'Spear','Maça':'Mace','Machadinha':'Handaxe',
 'Martelo leve':'Light Hammer','Dardo':'Dart','Besta leve':'Light Crossbow','Arco curto':'Shortbow','Funda':'Sling','Alabarda':'Halberd','Chicote':'Whip',
 'Cimitarra':'Scimitar','Espada curta':'Shortsword','Espada longa':'Longsword','Espada grande':'Greatsword','Glaive':'Glaive','Machado de batalha':'Battleaxe',
 'Machado grande':'Greataxe','Malho':'Maul','Mangual':'Flail','Martelo de guerra':'Warhammer','Maça estrela':'Morningstar','Picareta de guerra':'War Pick',
 'Rapieira':'Rapier','Tridente':'Trident','Arco longo':'Longbow','Besta de mão':'Hand Crossbow','Besta pesada':'Heavy Crossbow','Clava grande':'Greatclub',
 'Pique':'Pike','Lança de montaria':'Lance','Zarabatana':'Blowgun','Mosquete':'Musket','Pistola':'Pistol','Rede':'Net'}
ARMADURAS={'acolchoada':'Padded Armor','couro':'Leather Armor','couro_batido':'Studded Leather Armor','gibao':'Hide Armor','camisao':'Chain Shirt',
 'brunea':'Scale Mail','peitoral':'Breastplate','meia':'Half Plate Armor','aneis':'Ring Mail','malha':'Chain Mail','talas':'Splint Armor','placas':'Plate Armor','escudo':'Shield'}
js=('/* equipamento.js */\n/* Equipamento comum do SRD 5.2.1 / 5.1 (Wizards of the Coast, CC-BY-4.0) que faltava na loja, e nomes em inglês para a busca.\n'
    '   GERADO por ferramentas/equipamento/gera.py; não edite à mão. Resumos próprios em português. */\n'
    'window.EQUIP_SRD='+json.dumps({'itens':NOVOS,'en':EN,'armas':ARMAS,'armaduras':ARMADURAS},ensure_ascii=False,separators=(',',':'))+';\n'
    '/* os itens novos entram no catálogo de itens do site (TALENTOS.I), sem trocar os que já existem */\n'
    'if(window.TALENTOS)for(const[k,v]of Object.entries(window.EQUIP_SRD.itens))if(!window.TALENTOS.I[k])window.TALENTOS.I[k]=v;\n')
open(os.path.join(RAIZ,'src','catalogos','equipamento.js'),'w',encoding='utf8').write(js)
print(f'src/catalogos/equipamento.js: {len(NOVOS)} itens novos, {len(EN)} com nome em inglês, {len(js)//1024} KB')
