"""Gera src/catalogos/cpr_inimigos.js a partir de ferramentas/cpr/inimigos.json (inimigos prontos do livro básico)."""
import json,os,re
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L=json.load(open(os.path.join(R,'ferramentas/cpr/inimigos.json'),encoding='utf8'))
# inimigos criados pela Forja no formato do livro (marcados com forja:True; o Data Pool mostra a etiqueta FORJA)
L+=json.load(open(os.path.join(R,'ferramentas/cpr/inimigos_forja.json'),encoding='utf8'))
TP={'pistola_m':'pistola','pistola_p':'pistola','pistola_mp':'pistola','smg':'smg','smg_p':'smg','espingarda':'escopeta','fuzil':'rifle','franco':'sniper','arco':'arco','besta':'arco','lanca_granadas':'granada','lanca_missil':'missil','leve':'branca','media':'branca','pesada':'branca','muito_pesada':'branca','briga':'briga'}
# o Oficial de Segurança vem impresso como "8 (6)": o valor entre parênteses já tem o −2 da armadura e é o que vale em combate
ARM={'oficial_seguranca':2}
out=[]
for x in L:
    p=ARM.get(x['k'],0);at={**x['at']}
    for a in('ref','des','mov'):at[a]=at[a]-p
    arm=[{'n':w['n'],'tp':TP[w['tipo']],'dano':w['dano'],'base':w['base']-p,'cdt':w.get('cdt') or 1,**({'cap':w['mun'],'mun':w['mun']} if w.get('mun') else {}),**({'tags':w['tags']} if w.get('tags') else {})} for w in x['armas']]
    out.append({'k':x['k'],'n':x['n'],'nivel':x['nivel'],'pv':x['pv'],'pb':x['pb'],'at':at,'esq':(x['per'].get('evasao') or 0)-p,**({'briga':x['per']['briga']-p} if x['per'].get('briga') else {}),**({'aut':x['per']['fogo_automatico']-p} if x['per'].get('fogo_automatico') else {}),'armas':arm,'cyber':x.get('cyber',[]),'equip':x.get('equip',[]),'nota':x.get('nota',''),**({'forja':True} if x.get('forja') else {})})
blk='/* cpr_inimigos.js */\n/* Inimigos prontos do livro básico de Cyberpunk RED (números do livro; notas próprias) e criados pela Forja no mesmo formato (forja:true). Gerado por ferramentas/cpr/inimigos.py. */\nwindow.CPR_INI='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
p=os.path.join(R,'src','catalogos','cpr_inimigos.js');h=blk
open(p,'w',encoding='utf8').write(h);print(len(out),'inimigos')
