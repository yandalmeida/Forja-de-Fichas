"""Gera a fonte de ícones da Forja (família "Ic"), que desenha ícones de traço no lugar dos emojis da interface.
Os desenhos vêm do Tabler Icons (licença MIT, https://tabler.io/icons); o d20 é nosso.
Uso: npm i @tabler/icons-webfont && python3 ferramentas/icones.py <pasta node_modules>
Troca sozinho o bloco /*ic*/ ... /*fim-ic*/ de src/estilo/10-base/10-icones.css (depois rode node ferramentas/montar.js). Para um ícone novo, acrescente uma linha em MAPA e rode de novo.
Os emojis da biblioteca de tokens (cavalo, dragão, baú...) ficam de fora de propósito: lá eles são o desenho do token."""
import sys,io,re,math,base64,json,os
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from shapely.geometry import LineString
from shapely.ops import unary_union
MAPA={'⚒':'hammer','⌨':'keyboard','✨':'sparkles','🔔':'bell','📥':'file-import','⇪':'file-export','🎯':'target-arrow','⚡':'bolt','✦':'sparkles','🛡':'shield','🌀':'spiral','⚔':'swords','✎':'pencil','✏':'pencil','⚠':'alert-triangle',
'↶':'arrow-back-up','↷':'arrow-forward-up','↩':'arrow-back-up','⭐':'star','★':'star','✕':'x','✖':'x','✗':'x','❌':'circle-x','✅':'circle-check','✔':'check','✓':'check','🎭':'masks-theater','⏳':'hourglass','👑':'crown','💀':'skull','⏱':'stopwatch',
'🖼':'photo','🔒':'lock','🔓':'lock-open','📖':'book','🎁':'gift','👁':'eye','👻':'ghost-2','🚩':'flag','📜':'table','🔊':'volume','🤝':'heart-handshake','🧩':'puzzle','🔎':'search','🙈':'eye-off','🏁':'trophy','🤖':'robot','👣':'walk','💨':'wind','‹':'chevron-left','🏃':'run',
'▶':'player-play','🗿':'mountain','🤫':'spy','🧾':'file-description','🔇':'volume-off','🎵':'music','🗑':'trash','⚙':'settings','⬆':'arrow-big-up','⬇':'arrow-big-down','🔥':'flame','🚪':'door','🐟':'fish','🚫':'ban','💤':'zzz','🗺':'map-2','🧱':'wall',
'🎬':'movie','🧲':'magnet','📏':'ruler-2','📌':'pin','✋':'hand-stop','☀':'sun','💬':'message-circle','👤':'user','🎒':'backpack','☰':'menu-2','👥':'users','▦':'grid-4x4','🌫':'mist','🕘':'history','⬚':'marquee-2','🧚':'butterfly','🌑':'moon-stars','🗡':'sword','🔫':'focus-2',
'❤':'heart','🧽':'eraser','🌙':'moon','💡':'bulb','📁':'folder','📦':'package','💰':'moneybag','🌿':'plant-2','🪶':'feather','➕':'plus','🎨':'palette','⛔':'door-exit','🔗':'link','😨':'mood-surprised','✊':'hand-grab','💫':'stars','⛓':'anchor',
'💞':'hearts','🤢':'mood-sick','😩':'battery-1','🧊':'snowflake','🙉':'ear-off','♟':'chess','🧍':'man','◭':'cone','📝':'notes','⛶':'maximize','🌍':'world','⇄':'arrows-exchange','🛟':'lifebuoy','🤺':'swords','💥':'flare','🕰':'clock','🌦':'cloud-rain',
'🌧':'cloud-rain','⛈':'cloud-storm','❄':'snowflake','🍂':'leaf','🌅':'sunrise','🌇':'sunset-2','⏹':'player-stop','↺':'reload','🍲':'soup','📚':'books','🔧':'tool','➜':'arrow-right','◺':'cone-2','🜏':'flame','🐛':'bug','🖌':'brush','🐺':'paw','🔮':'crystal-ball','⧉':'copy','📋':'clipboard'}
nm=sys.argv[1];RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F=TTFont(nm+'/@tabler/icons-webfont/dist/fonts/tabler-icons.ttf');css=open(nm+'/@tabler/icons-webfont/dist/tabler-icons.css',encoding='utf8').read()
COD={a:int(b,16) for a,b in re.findall(r'\.ti-([\w-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"',css)}
falta=[(k,v) for k,v in MAPA.items() if v not in COD]
if falta:sys.exit('sem ícone: %s'%falta)
velho=F.getBestCmap();U=F['head'].unitsPerEm;gs=F.getGlyphSet();b0=F['hhea'].descent
novo={ord(k):velho[COD[v]] for k,v in MAPA.items()}
# ícone com 1.12 do corpo do texto, centrado na altura das maiúsculas (0,36 em) e com um respiro dos lados
K=1.12;meio=F['hhea'].ascent+b0
LARG=round(U*(K+.08))
def centro(pen,larg):return TransformPen(pen,(K,0,0,K,LARG/2-K*larg/2,U*.36-K*(meio/2)))
glifos={}
for g in set(novo.values()):
    p=TTGlyphPen(None);gs[g].draw(centro(p,F['hmtx'][g][0]));glifos[g]=p.glyph()
# d20 de frente, o mesmo do topo do site
P=lambda a,r:(16+r*math.cos(math.radians(a)),16+r*math.sin(math.radians(a)))
H=[P(a,13.2) for a in(90,30,-30,-90,-150,150)];I=[P(a,8.1) for a in(90,-30,-150)];ln=[H+[H[0]],I+[I[0]],[I[0],H[0]],[H[1],I[0],H[5]],[H[1],I[1],H[2]],[H[5],I[2],H[4]],[I[1],H[3],I[2]]]
s=unary_union([LineString(l).buffer(1.25 if i==0 else .8,join_style=1,cap_style=1,quad_segs=3) for i,l in enumerate(ln)])
p=TTGlyphPen(None);q=lambda x,y:(round(U*.04+x/32*U*K),round(U*.36+(y-16)/32*U*K))
from shapely.geometry.polygon import orient
for pol in(s.geoms if hasattr(s,'geoms') else [s]):
    pol=orient(pol,-1)
    for r in[pol.exterior,*pol.interiors]:
        c=list(r.coords)[:-1];p.moveTo(q(*c[0]));[p.lineTo(q(*x)) for x in c[1:]];p.closePath()
# ◀ é o ▶ espelhado
pl=novo[ord('▶')];p2=TTGlyphPen(None);w=F['hmtx'][pl][0];gs[pl].draw(TransformPen(centro(p2,w),(-1,0,0,1,w,0)));esq=velho[COD['caret-left']];glifos[esq]=p2.glyph();novo[ord('◀')]=esq
d20=velho[COD['dice-5']];glifos[d20]=p.glyph();novo[ord('🎲')]=d20
for g,v in glifos.items():F['glyf'][g]=v;v.recalcBounds(F['glyf']);F['hmtx'][g]=(LARG,getattr(v,'xMin',0))
for t in F['cmap'].tables:t.cmap={k:v for k,v in novo.items() if t.format==12 or k<65536}
if not any(t.format==12 for t in F['cmap'].tables):
    from fontTools.ttLib.tables._c_m_a_p import cmap_format_12
    t=cmap_format_12(12);t.platformID,t.platEncID,t.language,t.format,t.reserved,t.length,t.nGroups=3,10,0,12,0,0,0;t.cmap=dict(novo);F['cmap'].tables.append(t)
o=subset.Options();o.flavor='woff2';o.hinting=False;o.layout_features=[];o.name_IDs=[0,1,2];o.notdef_outline=False
z=subset.Subsetter(o);z.populate(unicodes=list(novo));z.subset(F);F.flavor='woff2';b=io.BytesIO();F.save(b)
ur=','.join('U+%X'%c for c in sorted(novo))
bloco="/*ic*/@font-face{font-family:Ic;src:url(data:font/woff2;base64,%s) format('woff2');font-weight:100 900;ascent-override:100%%;descent-override:25%%;line-gap-override:0%%;unicode-range:%s}/*fim-ic*/"%(base64.b64encode(b.getvalue()).decode(),ur)
f=RAIZ+'/src/estilo/10-base/10-icones.css';h=open(f,encoding='utf8').read();h2,n=re.subn(r'/\*ic\*/.*?/\*fim-ic\*/',lambda m:bloco,h,flags=re.S)
if n!=1:sys.exit('não achei o bloco /*ic*/ em src/estilo/10-base/10-icones.css')
open(f,'w',encoding='utf8').write(h2);print(len(novo),'ícones,',len(b.getvalue()),'bytes')
