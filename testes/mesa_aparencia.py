"""O token de quem tem ficha privada aparece igual para todos: imagem própria, anel, cor e enquadramento. Uso: python testes/mesa_aparencia.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    # imagens de 2 cores, para dar para comparar
    PNG="(c1,c2)=>{const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d');x.fillStyle=c1;x.fillRect(0,0,64,64);x.fillStyle=c2;x.fillRect(0,0,64,24);return e.toDataURL('image/png')}"
    foto=P.evaluate(f"()=>({PNG})('#1d4ed8','#fde047')");propria=P.evaluate(f"()=>({PNG})('#14532d','#fb923c')");ferida=P.evaluate(f"()=>({PNG})('#7f1d1d','#000000')")
    # quem olha não recebe a ficha da Lia, só o cartão (como a membros_sessao do banco faz com ficha privada)
    ESCONDE="""()=>{const de=()=>window.__ev(`(()=>{if(SUPABASE.__priv)return;const rpc=SUPABASE.rpc;SUPABASE.__priv=1;SUPABASE.rpc=async(n,a)=>{const r=await rpc(n,a);if(n==='membros_sessao'&&r.data)r.data=r.data.map(m=>m.user_id==='ana'&&m.ficha?{...m,ficha:null,card:{nome:m.ficha.nome,foto:m.ficha.foto,pv:m.ficha.pvPub}}:m);return r}})();delete fichasEmCache.ana;puxaMembros()`);return de()}"""
    ESTILO="""i=>{const e=document.querySelector('#mapaToks [data-tok="'+i+'"]'),r=e.querySelector('.tkr'),t=e.querySelector('.tki'),s=getComputedStyle(t);return JSON.stringify([t.style.backgroundImage,s.backgroundPosition,s.backgroundSize,r.className.trim(),r.style.getPropertyValue('--a')])}"""
    visto=lambda g:g.evaluate(ESTILO,'tA')
    def muda(js,ms=3000):
        E(P,"mudaFicha(f=>{%s})"%js);E(P,"desenhaMapaTokens()");W(ms)
    G.evaluate(ESCONDE);W(900);ok('quem olha não tem a ficha da Lia',E(G,"!fichaDoMembro('ana').f"))
    E(P,"idDaFichaAberta=minhaFicha().id");E(P,"window.__foto=%r"%foto);E(P,"window.__propria=%r"%propria);E(P,"window.__ferida=%r"%ferida)
    # ---- retrato com enquadramento, anel e cor
    muda("f.foto=window.__foto;f.fotoPos={x:30,y:10,z:1.6,r:1};f.tokAnel={e:'prata',w:'grosso'};f.tema={...(f.tema||{}),anel:'custom',anelHex:'#3b82f6'}")
    a,b_=visto(P),visto(G);ok('retrato: mesmo enquadramento, anel e cor',a==b_ and '30%' in b_ and 'an-prata' in b_ and '#3b82f6' in b_,(a[-160:],b_[-160:]))
    # ---- imagem própria do token
    muda("f.tokImg=window.__propria");a,b_=visto(P),visto(G);ok('imagem própria do token chega aos outros',a==b_ and propria[30:120] in b_,(a[:90],b_[:90]))
    # ---- quem entra depois vê igual
    G.reload();G.wait_for_timeout(1500);G.evaluate(ESCONDE);G.wait_for_timeout(1200);E(G,"abaDaSessao='mapa';desenhaMesa()");G.wait_for_timeout(1500);ok('quem recarrega a página vê igual',visto(G)==visto(P),(visto(P)[-120:],visto(G)[-120:]))
    # ---- estágio de vida
    muda("f.tokPv=[{pct:50,img:window.__ferida}];f.pv.atual=10");a,b_=visto(P),visto(G);ok('imagem de ferido também',a==b_ and ferida[30:100] in b_,(a[:90],b_[:90]))
    # ---- tirou tudo: volta ao padrão nos dois
    muda("delete f.tokImg;delete f.tokPv;delete f.foto;delete f.fotoPos;delete f.tokAnel;delete f.tema.anel;delete f.tema.anelHex;f.pv.atual=38");W(1500);a,b_=visto(P),visto(G);ok('sem imagem: a letra, igual nos dois',a==b_ and 'url(' not in b_,(a,b_))
    # ---- não fica gravando à toa nem entra no desfazer
    E(P,"(()=>{window.__g=0;const r=SUPABASE.rpc;SUPABASE.rpc=(...a)=>{if(a[0]==='token_dados')window.__g++;return r(...a)}})()");[E(P,"desenhaMapaTokens()") or W(300) for _ in range(8)];W(1500);ok('sem mudança, nada é gravado',E(P,"window.__g")==0,E(P,"window.__g"))
    ok('só a aparência é publicada',set(E(P,"Object.keys(MAPA.toks.get('tA').dados.vis)"))<={'im','cor','anel','pos','mont'},E(P,"Object.keys(MAPA.toks.get('tA').dados.vis)"))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
