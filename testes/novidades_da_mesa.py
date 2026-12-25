"""Rolagem, chat e imagem dos outros chegam na hora (sinal "novo") e a consulta repetida só roda de reserva. Uso: python testes/novidades_da_mesa.py"""
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
# o preparo (mestre e jogadora numa mesa simulada) é o de mesa.py
texto=open(os.path.join(AQUI,'mesa.py'),encoding='utf8').read()
PREPARO=texto[:texto.index('    # @parte 1')]
CORPO='''
    # conta as consultas repetidas e liga o relógio de verdade
    for g in(G,P):E(g,"(()=>{window.__consultas=0;const de=SUPABASE.from.bind(SUPABASE);SUPABASE={...SUPABASE,rpc:SUPABASE.rpc,channel:SUPABASE.channel,removeChannel:SUPABASE.removeChannel,auth:SUPABASE.auth,from:t=>{if(/^sessao_(rolagens|chat|imagens)$/.test(t))window.__consultas++;return de(t)}}})()")
    ok('canal ao vivo ligado nos dois',E(G,'MAPA.rt') and E(P,'MAPA.rt'))
    chega=lambda g,x,prazo=1500:g.evaluate("([x,prazo])=>new Promise(r=>{const a=performance.now();(function v(){if(window.__ev(x))return r(Math.round(performance.now()-a));if(performance.now()-a>prazo)return r(-1);setTimeout(v,20)})()})",[x,prazo])
    E(G,"ultimaPuxada=Date.now()");E(P,"publicaNaMesa({label:'Teste do sinal',total:17,det:'1d20'})")
    t=chega(G,"rolagensDaMesa.some(x=>x.label==='Teste do sinal')");ok('rolagem da jogadora chega ao mestre em menos de 1 s',0<=t<1000,t)
    E(G,"ultimaPuxada=Date.now()");E(P,"chatEnvia('oi, mestre')");t=chega(G,"mensagensDaMesa.some(x=>x.texto==='oi, mestre')");ok('mensagem chega em menos de 1 s',0<=t<1000,t)
    W(400);E(G,"ultimaPuxada=Date.now();window.__consultas=0");G.wait_for_timeout(6500);n=E(G,"window.__consultas");ok('com o canal ligado, 6 s parados não consultam o banco',n==0,n)
    E(G,"ultimaPuxada=Date.now()-13000");G.wait_for_timeout(3300);n=E(G,"window.__consultas");ok('depois de 12 s, a reserva confere rolagens, chat e imagens',n==3,n)
    E(G,"MAPA.rt=false;window.__consultas=0");G.wait_for_timeout(6500);n=E(G,"window.__consultas");ok('sem o canal, volta a conferir a cada 3 s',n>=6,n)
    E(G,"MAPA.rt=true;ultimaPuxada=Date.now();window.__consultas=0;document.dispatchEvent(new Event('visibilitychange'))");W(200);ok('ao voltar para a aba, confere na hora',E(G,"window.__consultas")==3,E(G,"window.__consultas"))
    ok('nenhum erro na página',not errs,errs[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
'''
exec(compile(PREPARO+CORPO,__file__,'exec'))
