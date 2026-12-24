"""SW5e, modificações: instalar e tirar pela ficha, contas da arma (ataque, dano, crítico), propriedades nos dados e efeitos no
personagem. Uso: python testes/sw5e_modificacoes.py"""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

FICHA="""exemplo();const f=Object.values(fichas)[0];Object.assign(f,{id:'sw',nome:'Kira',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec','sw5e_wh'],
  especie:'human',re:[],bg:'',feats:[],tl:[],magias:[],inv:[],classes:[{c:'sw_guerreiro',n:5,sk:''}],attr:{for:16,des:14,con:12,int:10,sab:10,car:10},
  itens:[],armas:[],defesa:[],defArm:'',defEsc:'',armadura:'nenhuma',escudo:false});fichas={sw:f};arrumaFicha(f);idDaFichaAberta='sw';"""

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    g.click('.sisSel [data-v=sw5e]'); W(500); E(FICHA+"0")
    conta=lambda arma,mods='[]':E(f"(f=>{{const a={{...swArmaDaFicha(SW_ARMAS['{arma}'],f),mods:{mods}.map(m=>'sw5e_mod_'+m)}};swAplicaNaArma(a);const k=contaDoAtaque(f,a,calcula(f));return [k.a,k.hit,k.dmg,k.rola,k.crit,k.notas.join('|'),a.props.join(',')]}})(fichas.sw)")

    # ---------- a conta da arma (FOR +3, DES +2, proficiência +3) ----------
    base=conta('blaster_pistol'); ok('sem modificação, a conta é a de sempre',base[:5]==['des',5,'1d6+2','1d6+2',20],base)
    x=conta('blaster_pistol',"['accuracy_focus_2']"); ok('Foco de precisão Mk III: +2 no ataque',x[1]==7 and x[2]=='1d6+2',x)
    x=conta('blaster_pistol',"['accuracy_focus_0']"); ok('Foco de precisão Mk I: +1 no ataque e -1 no dano',x[1]==6 and x[2]=='1d6+1',x)
    x=conta('blaster_pistol',"['quantum_splitter_3']"); ok('Divisor quântico: dado de dano a mais',x[2]=='1d6+1d6+2' and x[3]=='1d6+1d6+2',x)
    x=conta('blaster_pistol',"['keen_core_3']"); ok('Núcleo afiado: crítico com 18–20',x[4]==18 and 'crítico com 18–20' in x[5],x)
    x=conta('blaster_pistol',"['brutal_scope_3','vicious_core_1']"); ok('brutal e viciosa vão para os dados, não para o texto do dano',x[2]=='1d6+2' and x[3]=='1d6v1+2d6v1c+2',x)
    x=conta('blaster_pistol',"['brutal_scope_3','brutal_scope_3']"); ok('a mesma propriedade respeita o teto de 3','brutal 3' in x[5],x)
    x=conta('blaster_pistol',"['mighty_core_1']"); ok('Núcleo potente: usa FOR quando é maior',x[0]=='for' and x[1]==6,x)
    x=conta('blaster_rifle',"['compensating_attachment_3']"); ok('Compensador tira "duas mãos"','duas' in conta('blaster_rifle')[6] and 'duas' not in x[6],x)
    x=conta('hand_blaster'); ok('propriedade da própria arma também conta (Blaster de mão: afiada 1)',x[4]==19,x)
    x=conta('vibroaxe'); ok('arma pesada soma metade do mod. de FOR ao dano',x[2].endswith('+5'),x)
    ok('arma guardada antes desta versão é reconhecida pelo nome',E("(f=>{const a=swArmaDaFicha(SW_ARMAS.hand_blaster,f);delete a.swk;return contaDoAtaque(f,a,calcula(f)).crit})(fichas.sw)")==19)
    ok('"Pistola blaster" não é a Pistola do D&D: proficiência e alcance próprios',E("(f=>{const a={nome:'Pistola blaster',dado:'1d6',tipo:'energia',flag:'r',props:[],prof:true,attr:'auto'};f.armas=[a];const c=calcula(f);const k=contaDoAtaque(f,a,c);f.armas=[];return [k.pr,alcanceDaArma(a).r]})(fichas.sw)")==[True,[15,60]],E("[SW_ARMAS.blaster_pistol.alc]"))
    ok('Câmara de precisão aumenta o alcance',E("alcanceDaArma({...swArmaDaFicha(SW_ARMAS.blaster_pistol,fichas.sw),mods:['sw5e_mod_precision_chamber_1']}).r")==[21,84],E("alcanceDaArma({...swArmaDaFicha(SW_ARMAS.blaster_pistol,fichas.sw),mods:['sw5e_mod_precision_chamber_1']}).r"))
    ok('modificação com sintonia pendente não vale',E("(f=>{const a={...swArmaDaFicha(SW_ARMAS.blaster_pistol,f),sintReq:true,sint:false,mods:['sw5e_mod_accuracy_focus_2']};return contaDoAtaque(f,a,calcula(f)).hit})(fichas.sw)")==5)
    ok('ficha de D&D não muda',E("(f=>{const d={...f,mundo:undefined};const a={nome:'x',dado:'1d6',tipo:'fogo',flag:'r',props:['pesada'],prof:true,attr:'auto',ativa:true,mods:['sw5e_mod_accuracy_focus_2']};const k=contaDoAtaque(d,a,calcula(d));return [k.dmg,k.crit,k.notas.length]})(fichas.sw)")==['1d6+2',20,0])

    # ---------- os dados ----------
    r=E("[1,2,3].map(()=>rolaExpressao('4d1v2',false).total)"); ok('viciosa: soma a cada dado no máximo',r==[12,12,12],r)
    r=E("[rolaExpressao('1d1v2+2d1v2c',false).total,rolaExpressao('1d1v2+2d1v2c',true).total]"); ok('brutal só entra no crítico, e também é viciosa',r==[3,12],r)
    ok('expressões de antes continuam iguais',E("[rolaExpressao('2d1+3').total,rolaExpressao('1d1c+2',false).total,rolaExpressao('1d1c+2',true).total,rolaExpressao('4d1kh3').total]")==[5,2,3,3])

    # ---------- efeitos no personagem ----------
    E("(f=>{f.itens=[];adicionaItem(f,'sw5e_mod_strength_enhancement_0')})(fichas.sw)")
    ok('Implante de Força: FOR 16 vira 17',E("calcula(fichas.sw).at.for")==17,E("calcula(fichas.sw).at.for"))
    E("fichas.sw.attr.for=20"); ok('e não passa de 20',E("calcula(fichas.sw).at.for")==20); E("fichas.sw.attr.for=16;fichas.sw.itens=[]")
    E("(f=>{f.itens=[];adicionaItem(f,'sw5e_mod_strength_augment_5')})(fichas.sw)")
    ok('aprimoramento na mochila não conta',E("calcula(fichas.sw).at.for")==16)
    E("(f=>{f.itens=[];f.armas=[{...swArmaDaFicha(SW_ARMAS.vibroblade,f),mods:['sw5e_mod_strength_augment_5']}]})(fichas.sw)")
    ok('aprimoramento instalado numa arma em uso conta',E("calcula(fichas.sw).at.for")==18)
    E("(f=>{f.armas=[];f.defesa=[{id:'a1',t:'armadura',k:'sw_battle_armor',n:'Armadura de batalha',bonus:0}];f.defArm='a1';sincronizaDefesa(f)})(fichas.sw)")
    ok('armadura volumosa atrapalha a furtividade; a Blindagem compacta resolve',E("(f=>{const a=calcula(f).furtDes;f.defesa[0].mods=['sw5e_mod_manageability_armoring_0'];return [a,calcula(f).furtDes]})(fichas.sw)")==[True,False])
    E("fichas.sw.defesa[0].mods=['sw5e_mod_powered_armoring_4']"); ok('Blindagem motorizada 19: FOR passa a 19',E("calcula(fichas.sw).at.for")==19)

    # ---------- pela tela ----------
    E("(f=>{f.defesa=[];f.defArm='';f.itens=[];sincronizaDefesa(f);f.armas=[swArmaDaFicha(SW_ARMAS.blaster_rifle,f)];['keen_core_1','brutal_scope_1','brutal_cell_1'].forEach(k=>adicionaItem(f,'sw5e_mod_'+k))})(fichas.sw)")
    g.evaluate("location.hash='#ficha'"); W(700); g.locator('#v-ficha .tabs [data-a=tab]',has_text='Inventário').first.click(); W(500)
    g.locator('#v-ficha [data-a=swmod]').first.click(); W(400); m=g.inner_text('#modalroot')
    ok('a janela lista só o que serve no blaster',all(t in m for t in ['0/4 modificações','Núcleo afiado','Mira brutal']) and 'Célula brutal' not in m,m[:400])
    g.locator('#modalroot [data-a=swmodpoe]',has_text='Instalar').first.click(); W(400); m=g.inner_text('#modalroot')
    ok('instalar: sai da mochila e entra na arma','1/4 modificações' in m and E("[fichas.sw.armas[0].mods.length,fichas.sw.itens.length]")==[1,2],m[:300])
    g.locator('#modalroot [data-a=swmodpoe]').first.click(); W(400); g.screenshot(path=os.path.join(SAIDA,'sw5e_modificacoes.png'))
    g.click('#modalroot button[data-a=fechamodal]'); W(300)
    ok('a linha da arma mostra quantas tem','Modificações (2)' in g.inner_text('#v-ficha'))
    g.locator('#v-ficha .tabs [data-a=tab]',has_text='Combate').first.click(); W(500); t=g.inner_text('#v-ficha')
    ok('Combate: a linha do ataque diz o que está valendo','crítico com 19–20' in t and 'brutal 1' in t,t[-600:])
    g.screenshot(path=os.path.join(SAIDA,'sw5e_modificacoes_combate.png'))
    E("window.__r=null;(o=>{rolaD20=(l,v,x)=>{window.__r=[l,v,x.crit,x.after.expr,x.after.partes]}})()"); g.locator('#v-ficha [data-a=atk]').first.click(); W(500)
    r=g.evaluate("window.__r"); ok('o botão de atacar usa a margem e os dados da arma',r and r[2]==19 and r[3]=='1d8+1d8c+2',r)
    g.locator('#v-ficha .tabs [data-a=tab]',has_text='Inventário').first.click(); W(400); g.locator('#v-ficha [data-a=swmod]').first.click(); W(300)
    g.locator('#modalroot [data-a=swmodtira]').first.click(); W(300)
    ok('tirar: volta para a mochila',E("[fichas.sw.armas[0].mods.length,fichas.sw.itens.length]")==[1,2]); g.click('#modalroot button[data-a=fechamodal]'); W(200)
    g.locator('#v-ficha [data-a=rmarma]').first.click(); W(300)
    ok('remover a arma devolve as modificações dela',E("[fichas.sw.armas.length,fichas.sw.itens.length]")==[0,3],E("[fichas.sw.armas.length,fichas.sw.itens.length]"))
    E("(f=>{f.armas=[swArmaDaFicha(SW_ARMAS.blaster_rifle,f)];const a=f.armas[0];a.mods=['sw5e_mod_compensating_attachment_3','sw5e_mod_light_core_1'];swAplicaNaArma(a);a.mods=[];swAplicaNaArma(a)})(fichas.sw)")
    ok('instalar e tirar deixa a arma como era',E("[...fichas.sw.armas[0].props].sort().join()===[...SW_ARMAS.blaster_rifle.props].sort().join()&&!fichas.sw.armas[0].modMudou"),E("fichas.sw.armas[0].props"))
    g.set_viewport_size({'width':390,'height':800}); E("fichas.sw.armas[0].mods=['sw5e_mod_keen_core_1'];desenhaFicha()"); W(300); g.locator('#v-ficha [data-a=swmod]').first.click(); W(400)
    ok('celular: a janela cabe na tela',g.evaluate("document.documentElement.scrollWidth<=innerWidth")); g.screenshot(path=os.path.join(SAIDA,'sw5e_modificacoes_celular.png'))
    ok('nenhum erro na página',not erros,erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
