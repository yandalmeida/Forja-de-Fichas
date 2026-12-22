/* ---------- combate automático de Cyberpunk RED na mesa ----------
   Ataque: obj 'cpa' (do atacante) com o total e o DV ou a defesa pedida. Defesa: obj 'cpd' (do defensor, ou do atacante
   quando o tempo acaba). O app do atacante decide o acerto e mostra o botão de dano; o dano vai por danoAplica com
   q.cp = {loc, meio, cr}, e quem é dono do alvo aplica armadura, desgaste, cabeça ×2 e lesão crítica. */
const CP_FAIXA=[6,12,25,50,100,200,400,800];
const CP_DVT={pistola:['Pistola',[13,15,20,25,30,30,0,0]],smg:['Submetralhadora',[15,13,15,20,25,25,30,0]],escopeta:['Espingarda',[13,15,20,25,30,35,0,0]],
 rifle:['Rifle de assalto',[17,16,15,13,15,20,25,30]],sniper:['Rifle de precisão',[30,25,25,20,15,16,17,20]],arco:['Arco ou besta',[15,13,15,17,20,22,0,0]],
 granada:['Lança-granadas',[16,15,15,17,20,22,25,0]],arremesso:['Granada arremessada',[16,15,15,0,0,0,0,0]],missil:['Lança-mísseis',[17,16,15,15,20,20,25,30]]};
const CP_CC={branca:['Arma branca (metade do PB)',1],briga:['Briga ou soco',0],marcial:['Artes marciais (metade do PB)',1]};
const CP_DEF_MS=25000;
/* fogo automático: tabela própria de DV (0-6, 7-12, 13-25, 26-50, 51-100 m) */
const CP_DVA={smg:[20,17,20,25,30],rifle:[22,20,17,20,25]};
const cpDVA=(tp,m)=>{const i=[6,12,25,50,100].findIndex(x=>m<=x);return i<0?0:(CP_DVA[tp]||[])[i]||0};
/* modos de disparo que a arma permite: pelas características do catálogo ou do PNJ */
function cpModos(a,tp){const tg=String(a.tags||'')+' '+String(a.obs||'')+' '+(((window.CPR&&CPR.ARMAS.find(y=>y[0]===a.k))||[])[9]||''),M=[];
 const am=tg.match(/autom[aá]tic[oa]\s*\((\d)\)/i);if(am&&CP_DVA[tp])M.push(['auto','Fogo automático (10 balas, até ×'+am[1]+')',+am[1]]);
 if(/supress/i.test(tg)&&CP_DVA[tp])M.push(['sup','Fogo de supressão (10 balas)',0]);if(tp==='escopeta')M.push(['exp','Cápsula expansiva (DV 13, 3d6 em todos a 6 m)',0]);return M}
const cpArea=tp=>tp==='granada'||tp==='missil'||tp==='arremesso';
/* tipo da arma para a tabela: pelo catálogo, depois pelo nome, depois pela perícia */
const CP_TIPO_K={pistola_m:'pistola',pistola_p:'pistola',pistola_mp:'pistola',smg:'smg',smg_p:'smg',escopeta:'escopeta',fuzil_assalto:'rifle',fuzil_precisao:'sniper',arco:'arco',lanca_granadas:'granada',lanca_foguetes:'missil',
 yukimura:'pistola',unity:'pistola',lexington:'pistola',omaha:'pistola',burya:'pistola',shingen:'smg',masamune:'rifle',carnage:'escopeta',zhuo:'escopeta',crusher:'escopeta',satara:'escopeta',grad:'sniper',nekomata:'sniper',
 pistola_ar:'pistola',hurricane:'escopeta',dardos:'pistola',lanca_chamas:'escopeta',malorian:'pistola',microondas:'pistola',cowboy:'granada',railgun:'rifle',shrieker:'pistola',pistola_choque:'pistola',helix:'rifle'};
function cpArmaTipo(a){const k=a.k||'',per=a.per||'',n=cpiN(a.n||'');if(a.tp==='arremesso')return'arremesso';
 if(per==='armas_brancas')return'branca';if(per==='briga')return'briga';if(per==='artes_marciais')return'marcial';if(CP_TIPO_K[k])return CP_TIPO_K[k];
 if(/espingard|escopeta|shotgun/.test(n))return'escopeta';if(/precisao|sniper/.test(n))return'sniper';if(/missil|foguete|rocket/.test(n))return'missil';if(/granada|grenade/.test(n))return'granada';
 if(/submetralhadora|smg/.test(n)||per==='automatica')return'smg';if(per==='arqueirismo'||/\barco\b|besta|bow/.test(n))return'arco';if(per==='armas_pesadas')return'granada';if(per==='fuzil'||/rifle|fuzil/.test(n))return'rifle';return'pistola'}
const cpMetros=(a,b)=>Math.round(tokQuad(a,b)*(+mpG().m||2)*10)/10;
function cpDV(tp,m){const T=CP_DVT[tp];if(!T)return null;const i=CP_FAIXA.findIndex(x=>m<=x);return i<0?0:T[1][i]}
/* quem defende: dados para rolar a Evasão (ficha do jogador ou o PNJ) */
function cpDefDe(t){if(cpCobEh(t))return{ref:0,semEsq:true,base:null,cob:true,txt:'Cobertura (não esquiva)'};if(t.membro){const F_=mpFicha(t.membro);if(!F_.f||!ehCpr(F_.f))return null;const c=F_.c,ev=+F_.f.cp.per.evasao||0;return{ref:c.at.ref,semEsq:!!c.lz.semEsq,base:c.at.des+ev+c.mod,txt:'DES '+c.at.des+' + Evasão '+ev+(c.mod?' − ferimento e lesões '+(-c.mod):'')}}
 const d=t.dados||{},pm=cpPnjMod(d);return{ref:+d.ref||0,semEsq:!!cpCritMods({crit:d.crit||[]}).semEsq,base:d.esq!=null&&d.esq!==''?+d.esq+pm:null,txt:'Evasão do PNJ'+(pm?' − ferimento '+(-pm):'')}}
/* PNJ gravemente ferido (metade dos PV) −2; mortalmente ferido −4 */
const cpPnjMod=d=>{const hp=+d.hp,mx=+d.max,lz=cpCritMods({crit:d.crit||[]}).todas;if(!mx||!Number.isFinite(hp))return lz;return(hp<1?-4:hp<=Math.ceil(mx/2)?-2:0)+lz};/* + lesões críticas guardadas no token (dados.crit) */
const cpAtqs=()=>[...MO.m.values()].filter(o=>o.tipo==='cpa'&&o.dados);
const cpDefs=id=>[...MO.m.values()].filter(o=>o.tipo==='cpd'&&o.dados&&o.dados.a===id);
/* modal de ataque: o jogador escolhe a arma da ficha; o mestre ataca com o PNJ selecionado */
/* MP.cpFonte: token que o netrunner controla pela NET (torreta, drone); vale só para o ataque aberto pelo quadro da NET */
function cpAtqFonte(){const M=SES.souMestre,s=MP.sel&&MP.toks.get(MP.sel),ctl=MP.cpFonte&&MP.toks.get(MP.cpFonte);if(ctl)return ctl;if(M&&s&&!s.membro)return s;return aoeMeuTok()}
let cpTemSup=false;
function cpAtqModalHTML(pre){cpTemSup=false;if(MP.cpFonte&&(!pre||pre.i!=null))MP.cpFonte=null;/* abrir um ataque comum desfaz o atirador pela NET */const src=cpAtqFonte(),f=minhaFicha(),alvos=[...MP.alvos].map(id=>MP.toks.get(id)).filter(t=>t&&(!src||t.id!==src.id));
 if(!src)return`<h3>🎯 Atacar</h3><p>${SES.souMestre?'Selecione no mapa o token do PNJ que vai atacar (ou ponha o seu token).':'Ponha o seu token no mapa primeiro (Tokens → Meu token).'}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`;
 const rede=cpPelaNet(src),pnj=!src.membro,WS=pnj?((src.dados||{}).armas||[]):[],W0=WS[pre&&pre.w!=null?pre.w:0]||null,armas=pnj?[]:f&&ehCpr(f)?[...f.cp.armas.map((a,i)=>[i,a]),[-1,{n:'Briga (desarmado)',per:'briga',dano:cpBrigaDano(f)}],...cpArmasDoVeiculo(src),...cpGranArmas(f)]:[];
 const perto=t=>tokQuad(src,t)<=1,dvTx=(tp,t)=>CP_CC[tp]?(perto(t)?'Evasão':'longe'):CP_DVT[tp]?(cpDV(tp,cpMetros(src,t))?'DV '+cpDV(tp,cpMetros(src,t)):'fora de alcance'):'',
  tps=[...new Set(armas.map(([i,a])=>cpArmaTipo(a)))],um=alvos.length===1?alvos[0]:null;
 const chips=t=>(pnj?`<span class="cpdvc">DV conforme o tipo</span>${perto(t)?'<span class="cpdvc cc">Corpo a corpo: defensor rola Evasão</span>':''}`
  :tps.filter(tp=>CP_DVT[tp]).map(tp=>{const dv=cpDV(tp,cpMetros(src,t));return`<span class="cpdvc${dv?'':' fora'}">${CP_DVT[tp][0]} <b>${dv?'DV '+dv:'fora de alcance'}</b></span>`}).join('')
   +(tps.some(tp=>CP_CC[tp])?`<span class="cpdvc cc">${perto(t)?'Corpo a corpo: defensor rola Evasão':'Corpo a corpo: só a 2 m'}</span>`:''));
 const alvoTx=alvos.length?alvos.map(t=>{const cv=cpCobEntre(src,t);return`<li><div class="cpalvo"><b>${esc(mpInfo(t).nome)}</b><span class="cpdist">${cpMetros(src,t)} m</span></div><div class="cpatqd">${chips(t)}${cpCobEh(t)?`<span class="cpdvc cob">${t.dados.veic?`Veículo: ${+t.dados.hp||0}/${+t.dados.max||0} PDE, não esquiva; mire num ponto fraco (−8) para dobrar o dano`:`🧱 Cobertura: ${+t.dados.hp||0}/${+t.dados.max||0} PV, não esquiva`}</span>`:''}${cv?`<span class="cpdvc cob">🧱 Atrás de ${esc(mpInfo(cv).nome)} (${+cv.dados.hp||0} PV): tiro à distância acerta a cobertura; explosivo só passa se a destruir</span>`:''}</div></li>`}).join(''):'';
 return`<div id="cpatqm"><h3>🎯 Atacar com ${esc(mpInfo(src).nome)}</h3>
 ${alvos.length?`<div class="cpatqh">Alvo${alvos.length>1?'s':''}</div><ul class="cpatqa">${alvoTx}</ul>`:'<div class="info" style="margin:0 0 10px">Marque o alvo no mapa primeiro: toque no token e use 🎯.</div>'}
 ${rede?cpRedeArmasHTML(src,WS,W0,f):pnj&&WS.length?`<label class="cpatqw">Arma do PNJ<select id="cpq-w">${WS.map((w,i)=>`<option value="${i}"${W0===w?' selected':''}>${esc(w.n)} · ${esc(w.dano)} · base ${w.base}${w.cap?' · '+(+w.mun||0)+'/'+w.cap:''}</option>`).join('')}<option value="-1"${pre&&pre.w===-1?' selected':''}>Outra (preencher abaixo)</option></select></label>`:''}
 ${pnj?`<div class="cpof"${rede?' hidden':''}><label>Arma<input id="cpq-n" value="${esc(W0?W0.n:pre&&pre.n||'')}" placeholder="Ex.: Pistola pesada"></label><label>Tipo<select id="cpq-t">${Object.entries(CP_DVT).map(([k,v])=>`<option value="${k}"${W0&&W0.tp===k?' selected':''}>${v[0]}${um?' · '+dvTx(k,um):''}</option>`).join('')}${Object.entries(CP_CC).map(([k,v])=>`<option value="${k}"${W0&&W0.tp===k?' selected':''}>${v[0]}${um?' · '+dvTx(k,um):''}</option>`).join('')}</select></label>
  <label>Base de ataque <small>REF ou DES + perícia</small><input id="cpq-b" type="number" inputmode="numeric" value="${esc(String(W0?W0.base:(src.dados||{}).atq||12))}"></label><label>Dano<input id="cpq-d" value="${esc(W0?W0.dano:(src.dados||{}).dano||'3d6')}" placeholder="3d6"></label></div>`
 :armas.length?`<label class="cpatqw">Arma<select id="cpq-i">${armas.map(([i,a])=>`<option value="${i}"${pre&&+pre.i===i?' selected':''}>${esc(a.n||'Arma')}${a.dano?' · '+esc(a.dano):''}${a.cap?' · '+(+a.mun||0)+'/'+a.cap:''}${um&&dvTx(cpArmaTipo(a),um)?' · '+dvTx(cpArmaTipo(a),um):''}</option>`).join('')}</select></label>`:'<p>Escolha o seu personagem de Cyberpunk na aba Mesa.</p>'}
 ${!pnj&&f&&ehCpr(f)&&(f.cp.at.sor-f.cp.sorUsada)>0?`<label class="cpatqw">Gastar Sorte <small>+1 no ataque por ponto · tem ${f.cp.at.sor-f.cp.sorUsada}</small><input id="cpq-s" type="number" inputmode="numeric" min="0" max="${f.cp.at.sor-f.cp.sorUsada}" value="0"></label>`:''}
${(()=>{const A=pnj?W0:(()=>{const x=armas.find(([i])=>pre&&+pre.i===i)||armas[0];return x&&x[1]})();if(!A)return'';const tp=pnj?A.tp:cpArmaTipo(A),M=cpModos(A,tp);
  cpTemSup=M.some(m=>m[0]==='sup');return cpArea(tp)?'<p class="cpnota">💥 Explosivo: acerta todos numa área de 10 × 10 m (5 × 5 quadrados) em volta do alvo. Dano rolado uma vez; quem tem REF 8 ou mais pode esquivar. Se errar, cai em outro ponto perto do alvo.'+(tp==='arremesso'?' Arremesso: DES + Atletismo, até 25 m.':'')+'</p>'+(tp==='granada'&&!pnj?cpGranSelHTML():''):M.length?`<label class="cpatqw">Modo de disparo<select id="cpq-m"><option value="">Tiro normal</option>${M.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select></label>`:''})()}${pnj?cpGranSelHTML(true):''}
 <label class="cpchk cpatqc"><input type="checkbox" id="cpq-cab"><span>${um&&um.dados&&um.dados.veic?'Mirar num ponto fraco <small>−8 no ataque; o dano no veículo é dobrado</small>':'Mirar na cabeça <small>−8 no ataque; o dano que passar do PB é dobrado</small>'}</span></label>
 ${pnj&&src.dados&&src.dados.veic?`<button class="btn" data-a="cpVeicBate"${alvos.length?'':' disabled'}>💥 Bater nos alvos marcados (6d6 em todos)</button>`:''}
 <div class="row cpatqb">${!pnj&&f&&ehCpr(f)&&um?'<button class="btn ghost" data-a="cpEncarada" title="FRI + Reputação + 1d10 dos dois lados">👁 Encarada</button>':''}<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="cpAtqVai"${(alvos.length||cpTemSup)&&(pnj||armas.length)?'':' disabled'}>🎯 Rolar ataque</button></div></div>`}
/* o ataque em si: rola uma vez por alvo e grava o pedido */
async function cpAtqVai(){const src=cpAtqFonte();let alvos=[...MP.alvos].map(id=>MP.toks.get(id)).filter(t=>t&&src&&t.id!==src.id);if(!src||!alvos.length&&($('#cpq-m')||{}).value!=='sup')return;
 const modo=($('#cpq-m')||{}).value||'',rajada=modo==='auto'||modo==='sup';
 /* um ataque acerta um alvo só; a cápsula expansiva acerta todos os marcados a 6 m; supressão não precisa de alvo */
 if(alvos.length>1&&modo!=='exp'){sesAvisoTxt('Um ataque vai em um alvo só: atacando '+mpInfo(alvos[0]).nome+'.');alvos=alvos.slice(0,1)}
 const cab=!!($('#cpq-cab')||{}).checked;let arma,base,termos,gasta=null,mun=null,semImp=false;
 if(cpPelaNet(src)){const r=cpRedeResolve(src,rajada);if(!r)return;({arma,base,termos,gasta,mun}=r)}
 else if(!src.membro){const sd=src.dados||{},wi=$('#cpq-w')?+$('#cpq-w').value:-1,W=wi>=0?(sd.armas||[])[wi]:null,tp=$('#cpq-t').value,d=($('#cpq-d').value||'').trim()||'3d6',b=rajada&&sd.aut?+sd.aut:Math.round(+$('#cpq-b').value||0),pm=cpPnjMod(sd);
  if(W&&W.cap&&!(+W.mun>0)){sesAvisoTxt('Sem munição: recarregue a '+W.n+' no painel do PNJ.');return}
  arma={n:($('#cpq-n').value||'').trim()||(CP_DVT[tp]||CP_CC[tp])[0],tp,dano:d,meio:!!(CP_CC[tp]&&CP_CC[tp][1]),cdt:W&&+W.cdt?+W.cdt:CP_CC[tp]?2:1,M:cpModos(W||{},tp)};base=b+pm;termos=[[rajada&&sd.aut?'Automática':'base',b],...(pm?[['ferimento',pm]]:[])];
  if(W&&W.cap){mun=+W.mun||0;if(mpPode(src))gasta=(k=1)=>{const L=(sd.armas||[]).map((x,i)=>i===wi?{...x,mun:Math.max(0,(+x.mun||0)-k)}:x);mpDadosSalva(src,{armas:L})}}else if(!W&&mpPode(src))mpDadosSalva(src,{atq:b,dano:d})}
 else{const f=minhaFicha();if(f&&f.cp&&f.cp.morto){sesAvisoTxt('💀 '+f.nome+' morreu: não pode atacar.');return}const c=cpCalc(f),i=+$('#cpq-i').value,a=i===-1?{n:'Briga (desarmado)',per:'briga',dano:cpBrigaDano(f)}:i<=-30?(cpArmasDoVeiculo(cpAtqFonte()).find(x=>x[0]===i)||[])[1]:i<-1?(cpGranArmas(f).find(x=>x[0]===i)||[])[1]:f.cp.armas[i];if(!a)return;const tp=cpArmaTipo(a),p=cpPerDe(rajada?'automatica':a.per||(CP_CC[tp]?'armas_brancas':'armas_curtas'));if(!p){sesAvisoTxt('Escolha a perícia da arma na aba Equipamento.');return}
  if(!CP_CC[tp]&&a.cap){if(!(+a.mun>0)){sesAvisoTxt('Sem munição: recarregue a '+(a.n||'arma')+'.');return}mun=+a.mun||0;gasta=(k=1)=>{a.mun=Math.max(0,(+a.mun||0)-k);save(f)}}
  if(a.gk)gasta=()=>{f.cp.gran[a.gk]=Math.max(0,(+f.cp.gran[a.gk]||0)-1);save(f)};
  if(a.vt)gasta=(k=1)=>cpVeicGastaMun(a,k);/* arma instalada no veículo: a munição fica no token do veículo */
  const nv=+f.cp.per[p[0]]||0,so=f.cp.papel==='solo'?f.cp.sol:{},ex=so.prec?[['Ataque de Precisão',so.prec]]:[];
  arma={n:a.gk?'Granada':a.n||'Arma',tp,dano:a.dano||'',meio:!!(CP_CC[tp]&&CP_CC[tp][1]),cdt:Math.max(1,+a.cdt||(CP_CC[tp]?2:1)),M:cpModos(a,tp),...(a.gk?{gk:a.gk}:{}),forte:c.at.tco>=10||f.cp.cyber.some(y=>/cyberbra|ciberbra/i.test(cpiN(y.n)))};const sor=Math.max(0,Math.min(f.cp.at.sor-f.cp.sorUsada,Math.round(+($('#cpq-s')||{}).value||0)));
  base=c.at[p[3]]+nv+ex.reduce((s,e)=>s+e[1],0)+c.mod+sor;termos=[[p[3].toUpperCase(),c.at[p[3]]],[p[1],nv],...ex,...(c.mod?[['ferimento',c.mod]]:[]),...(sor?[['Sorte',sor]]:[])];
  if(sor){const g0=gasta;gasta=(k)=>{f.cp.sorUsada+=sor;if(g0)g0(k);else save(f)}}
  const lz=c.lz,lv=CP_CC[tp]?lz.cc:lz.dist;if(lv){base+=lv;termos.push(['lesão',lv])}if(c.mod&&lz.todas)termos=termos.map(x=>x[0]==='ferimento'?['ferimento e lesões',x[1]]:x);
  semImp=f.cp.papel==='solo'&&(+(f.cp.sol||{}).falha||0)>0}
 const Mo=modo&&(arma.M||[]).find(x=>x[0]===modo),area=cpArea(arma.tp);
 /* granada: o tipo escolhido muda o dano e o efeito */
 if(arma.tp==='granada'||arma.tp==='arremesso'){const G=CP_GRAN.find(x=>x[0]===(arma.gk||($('#cpq-g')||{}).value))||CP_GRAN[0];arma={...arma,gk:G[0],n:arma.tp==='arremesso'?'Granada ('+G[1]+')':arma.n+' ('+G[1]+')',dano:G[2]?(arma.tp==='arremesso'?G[2]:arma.dano||G[2]):'',efe:G[3],...(G[0]==='ap'?{ap:1}:{})}}
 if(modo&&!Mo){sesAvisoTxt('Essa arma não tem esse modo de disparo.');return}
 if((modo||area)&&cab){sesAvisoTxt((area?'Explosivo':Mo[1].split(' (')[0])+' não permite mirar na cabeça.');return}
 if(rajada&&mun!=null&&mun<10){sesAvisoTxt('Precisa de 10 balas no carregador para '+Mo[1].split(' (')[0].toLowerCase()+' (tem '+mun+').');return}
 if(cab)termos.push(['mirando na cabeça',-8]);
 /* fogo de supressão: sem alvo; todos a pé a 25 m testam Concentração contra a rolagem */
 if(modo==='sup'){if(MP.cpFonte!==src.id&&!cpGastaAtq(src,1))return;MP.cpFonte=null;if(gasta)gasta(10);closeModal();const r=cpRola(base),viz=[...MP.toks.values()].filter(t=>t.id!==src.id&&!t.oculto&&!cpCobEh(t)&&andDe(t)===andDe(src)&&cpMetros(src,t)<=25&&!cpCobEntre(src,t)).map(t=>mpInfo(t).nome);
  const det=cpConta(r,termos)+`<div class="cpres esp"><span>Fogo de supressão: ${viz.length?'<b>'+viz.map(esc).join(', ')+'</b>':'ninguém'} a até 25 m (a pé, fora de cobertura e à vista) rola VON + Concentração + 1d10 contra <b>${r.total}</b>. Quem perder usa o próximo movimento para se proteger.</span></div>`;
  sesPublica({label:'Supressão · '+mpInfo(src).nome,total:r.total,det,nat:r.implode?1:undefined});show({label:'Fogo de supressão',total:r.total,det,mudo:true,fica:true});return true}
 /* cobertura: o tiro (não corpo a corpo, não explosivo) em quem está atrás dela acerta a cobertura */
 if(!area&&!CP_CC[arma.tp]){const vis=new Set();alvos=alvos.map(t=>{const cv=cpCobEntre(src,t);if(!cv)return t;sesAvisoTxt('🧱 '+mpInfo(t).nome+' está atrás de '+mpInfo(cv).nome+': o tiro acerta a cobertura.');return cv}).filter(t=>!vis.has(t.id)&&vis.add(t.id))}
 /* aço não quebra na mão: só com Cyberbraço ou TCO 10 */
 if(arma.tp==='briga'||arma.tp==='marcial'){const pnjFraco=!src.membro&&(src.dados||{}).tco!=null&&+src.dados.tco<10;alvos=alvos.filter(t=>{if(!cpCobEh(t)||t.dados.cob.m!=='aco')return true;if(src.membro?!arma.forte:pnjFraco){sesAvisoTxt('🧱 Aço só se quebra com Briga ou Artes Marciais tendo Cyberbraço ou TCO 10.');return false}if(!src.membro&&(src.dados||{}).tco==null)sesAvisoTxt('🧱 Lembrete: aço só quebra no soco com Cyberbraço ou TCO 10.');return true})}
 /* explosivo: o alvo marcado é o centro; todos a até 2 quadrados dele entram */
 const t0=alvos[0],dvDe=t=>{const m=cpMetros(src,area?t0:t);return modo==='auto'?cpDVA(arma.tp,m):modo==='exp'?(m<=6?13:0):CP_CC[arma.tp]?null:cpDV(arma.tp,m)};
 /* confere alcance antes de gastar ação e munição */
 alvos=alvos.filter(t=>{const m=cpMetros(src,t),cc=!!CP_CC[arma.tp];if(cc&&tokQuad(src,t)>1){sesAvisoTxt(mpInfo(t).nome+' está a '+m+' m: corpo a corpo só alcança 2 m.');return false}if(!cc&&!dvDe(t)){sesAvisoTxt(mpInfo(t).nome+' está fora do alcance'+(modo==='exp'?' da cápsula expansiva (6 m)':modo==='auto'?' do fogo automático':arma.tp==='arremesso'?' do arremesso (25 m)':' da '+arma.n)+' ('+m+' m).');return false}return true});
 if(!alvos.length)return;
 const r=cpRola(base+(cab?-8:0),Math.random,semImp);
 /* área: se errar, cai num ponto perto do alvo (até 2 quadrados); só o mesmo andar e quem está à vista */
 let P=null,desv=false;const cobDe=new Map();
 if(area){const c0=alvos[0];P={x:c0.x,y:c0.y,dados:{and:andDe(c0)}};if(r.total<=dvDe(c0)){const cel=mpCel();let dx=0,dy=0;for(let k=0;k<20&&!dx&&!dy;k++){dx=Math.floor(Math.random()*5)-2;dy=Math.floor(Math.random()*5)-2}if(!dx&&!dy)dx=1;P={...P,x:c0.x+dx*cel,y:c0.y+dy*cel};desv=true}
  alvos=[...MP.toks.values()].filter(t=>!(cpCobEh(t)&&!(+t.dados.hp>0))&&((t.id===c0.id&&!desv)||(!t.oculto&&andDe(t)===andDe(c0)&&cpPtQuad(P,t)<=2)));
  /* quem está atrás de cobertura só leva a explosão se ela for destruída; a cobertura também leva o dano */
  const ref=!desv&&cpCobEntre(src,c0)?src:P;/* alvo atrás de cobertura: os vizinhos também contam a partir de quem atacou */
  for(const t of [...alvos]){if(cpCobEh(t))continue;const cv=cpCobEntre(!desv&&t.id===c0.id?src:ref,t);if(!cv)continue;cobDe.set(t.id,{id:cv.id,hp:+cv.dados.hp||0,n:mpInfo(cv).nome});if(!cv.oculto&&!alvos.some(x=>x.id===cv.id))alvos.push(cv)}}
 const pelaNet=MP.cpFonte===src.id;if(!pelaNet&&!cpGastaAtq(src,cab||modo||area?1:arma.cdt))return;if(gasta)gasta(modo==='auto'?10:1);MP.cpFonte=null;closeModal();
 if(modo==='auto')arma={...arma,dano:'2d6',amax:Mo[2]};if(modo==='exp')arma={...arma,dano:'3d6'};delete arma.M;
 const g=modo==='exp'||area?'g'+uid():null;
 if(area){try{if(typeof fxPlay==='function')fxPlay({k:'burst',x:P.x,y:P.y,r:mpCel()*2.5,c:arma.gk==='fum'?'trovej':'fogo'})}catch(e){}
  sesAvisoTxt('💥 '+(desv?'Errou: a granada caiu a '+Math.round(Math.hypot(P.x-t0.x,P.y-t0.y)/mpCel()*(+mpG().m||2))+' m de '+mpInfo(t0).nome+'. ':'Explosão em volta de '+mpInfo(t0).nome+': ')+(alvos.length?'atinge '+alvos.map(t=>mpInfo(t).nome).join(', ')+'.':'ninguém por perto.'));
  if(!alvos.length){sesPublica({label:'Explosão · '+mpInfo(src).nome,total:r.total,det:cpConta(r,termos)+'<br>Errou o alvo e não atingiu ninguém.'+(arma.efe?'<br>'+esc(arma.efe):''),nat:r.implode?1:undefined});show({label:'Granada errou',total:r.total,det:cpConta(r,termos)+'<div class="cpres"><span>Caiu longe de todos.</span></div>',mudo:true,fica:true});return true}}
 for(const t of alvos){const m=cpMetros(src,t),cc=!!CP_CC[arma.tp],dv=cc?null:desv?0:dvDe(t),cob=cpCobEh(t),cb=cobDe.get(t.id);
  const D=cpDefDe(t),pede=!cob&&(cc||(D?D.ref>=8&&!D.semEsq:!!t.membro)),id='cpa'+uid();/* ficha privada: o atacante não vê o REF, então pergunta ao defensor */
  const dados={src:src.id,alvo:t.id,mb:t.membro||null,u:SBuser.id,de:mpInfo(src).nome,an:mpInfo(t).nome,arma,cab,m,dv,cc,pede,tot:r.total,det:cpConta(r,termos)+(modo==='auto'?'<small class="cpnota cpnl">Fogo automático: o dano 2d6 é multiplicado por quanto você passar a defesa (até ×'+arma.amax+').</small>':''),ts:Date.now(),...(g?{g}:{}),...(modo?{modo}:area?{modo:'area'}:{}),...(cb?{cob:cb}:{}),...(desv?{desv:1}:{})};
  if(!pede)dados.res=cob&&(cc||area)?{hit:true,def:0,dtx:'a cobertura não esquiva'}:desv?{hit:true,def:0,dtx:'a granada errou e caiu perto'}:{hit:r.total>dv,def:dv,dtx:'DV '+dv+(modo==='auto'?' (fogo automático':modo==='exp'?' (cápsula expansiva':' ('+(CP_DVT[arma.tp]||[''])[0])+' a '+m+' m)'};
  await moSalva({id,tipo:'cpa',dados});
  sesPublica({label:'Ataque · '+dados.de+' → '+dados.an,total:r.total,det:dados.det+(dados.res?'<br>'+esc(dados.res.dtx)+': '+(dados.res.hit?'<b>acertou</b>'+(arma.efe?' · '+esc(arma.efe):''):'errou'):'<br>'+esc(dados.an)+' vai '+(cc?'rolar a Evasão':'decidir se esquiva')+'…'),nat:r.implode?1:undefined});
  cpAtqMostra(MO.m.get(id))}return true}
/* economia do turno: o primeiro ataque gasta a ação; com CDT 2 sobra um ataque na mesma ação */
function cpGastaAtq(src,cdt){/* netrunner: atirar é Ação Carnal; não cabe no turno em que já usou Ações na NET */
 const meuT=typeof aoeMeuTok==='function'&&aoeMeuTok();if(meuT&&src&&src.id===meuT.id&&typeof cpNetPodeCarnal==='function'&&!cpNetPodeCarnal())return false;
 if(!ecoLig(src))return true;const e=ecoDe(src);if((+e.atq||0)>0){ecoSet(src,{atq:(+e.atq)-1});return true}
 if(ecoTemAc(e)){ecoSet(src,{ac:(+e.ac||0)+1,atq:Math.max(0,cdt-1)});return true}
 if(SES.souMestre||!limOn()){sesAvisoTxt('⚠ '+mpInfo(src).nome+' já usou a ação neste turno.');return true}
 sesAvisoTxt('⏳ Você já usou a ação deste turno'+(cdt>1?'':' (essa arma faz um ataque por ação)')+'.');return false}
function cpAtqMostra(o){if(!o)return;const d=o.dados,R_=d.res;
 show({label:'Ataque em '+d.an+(d.cab?' (cabeça)':''),total:d.tot,det:d.det+(R_?`<div class="cpres${R_.hit?' hit':''}"><span>${esc(R_.dtx)}</span><b>${R_.hit?'acertou!':'errou'}</b></div>`+(R_.hit&&d.arma.efe?`<div class="cpres esp"><span>${esc(d.arma.efe)}</span></div>`:'')+(R_.hit&&d.cob?`<small class="cpnota cpnl">🧱 Atrás de ${esc(d.cob.n)}: ${d.arma.dano?'só leva o dano se a explosão passar de '+d.cob.hp+' PV.':'a cobertura fica inteira; o mestre decide se o efeito passa por ela.'}</small>`:'')+(R_.hit&&d.arma.dano?`<button class="btn sm pri cpresb" data-a="cpDanoMesa" data-v="${esc(o.id)}">💥 Rolar dano (${esc(d.arma.dano)})</button>`:''):`<div class="cpres esp"><span>${esc(d.an)} vai ${d.cc?'rolar a Evasão':'decidir se esquiva'}. Espere a resposta.</span></div>`),mudo:true,fica:true})}
/* defensor: o jogador escolhe; quem é dono de um PNJ rola na hora */
function cpDefPrompt(o){const d=o.dados,t=MP.toks.get(d.alvo),D=t&&cpDefDe(t);if(!D)return;if(!d.cc&&(D.ref<8||D.semEsq)){if(!dFeito().has('cpns-'+o.id)){dFeitoAdd('cpns-'+o.id);cpDefGrava(o,false);show({label:'⚠ '+d.de+' atirou em você',total:'DV '+d.dv,det:esc('Tiro de '+d.arma.n+' a '+d.m+' m contra o DV '+d.dv+' da distância. '+(D.semEsq?'Sem a perna, você não pode esquivar.':'Esquivar de tiros exige REF 8 ou mais (o seu é '+D.ref+').')),mudo:true,fica:true})}return}if($('#modalroot').innerHTML&&!$('#cpdefm')){if(!dFeito().has('cpesp-'+o.id)){dFeitoAdd('cpesp-'+o.id);show({label:'⚠ '+d.de+' atacou você',total:'Defender',det:'Feche esta janela para escolher a defesa. Em '+Math.round(CP_DEF_MS/1000)+' s o site rola por você.',mudo:true,fica:true})}return}MP.cpDef=o.id;
 modal(`<div id="cpdefm"><h3>⚠ ${esc(d.de)} atacou ${esc(d.an)}</h3>
 <div class="cpdefh"><div class="cpdefa"><small>Ataque</small><b>${d.tot}</b></div><div class="cpdefi"><b>${esc(d.arma.n)}</b><span>${d.cc?'Corpo a corpo':d.m+' m'}${d.cab?' · mirando na <b>cabeça</b>':''}</span></div></div>
 ${d.cc?`<p class="cpdeft">Corpo a corpo: role <b>${esc(D.txt)}</b> + 1d10. Empate é seu.</p><button class="btn pri cpdefb" data-a="cpDefRola" data-v="${esc(o.id)}" data-e="1" style="width:100%">🎲 Rolar Evasão (${D.base})</button>`
 :`<p class="cpdeft">Com REF 8 ou mais, você pode esquivar: <b>${esc(D.txt)}</b> + 1d10 no lugar do DV ${d.dv} do alcance. Empate é seu.</p><div class="cpdefo"><button class="btn pri cpdefb" data-a="cpDefRola" data-v="${esc(o.id)}" data-e="1">🎲 Esquivar (${D.base})</button><button class="btn cpdefb" data-a="cpDefRola" data-v="${esc(o.id)}" data-e="0">${d.desv?'Não esquivar':'Ficar com o DV '+d.dv}</button></div>`}
 <p class="cpdefz">Sem resposta em ${CP_DEF_MS/1000} segundos, o site rola por você.</p></div>`)}
async function cpDefGrava(o,esq,auto){const d=o.dados,t=MP.toks.get(d.alvo),D=t&&cpDefDe(t);let v,tx;
 /* corpo a corpo não tem DV: o defensor sempre rola; PNJ sem Evasão no painel rola só o d10 */
 if(d.cc||(esq&&D&&D.base!=null)||(d.dv==null&&!(auto&&!D&&t&&t.membro))){const sem=!D||D.base==null,b=sem?0:D.base,r=cpRola(b);v=r.total;tx=(d.cc?'Evasão':'Esquiva')+': '+cpConta(r,[['base',b]]).replace(/<br>/g,' · ').replace(/<[^>]+>/g,'')+(sem?(t&&t.membro?' (ficha privada e sem resposta: só o d10)':' (sem Evasão no painel do token: só o d10)'):'')}else{v=d.dv==null?10:d.dv;tx='Ficou com o DV '+v}
 await moSalva({id:'cpd-'+o.id+(auto?'-x':'-d'),tipo:'cpd',dados:{a:o.id,v,tx,esq:!!esq,auto:!!auto,ts:Date.now()}})}
/* o atacante resolve; o mestre também resolve pedidos antigos de quem saiu */
function cpCombProcessa(){if(!SES||!sesCpr(SES)||MO.off)return;cpNetMesaRepinta();const me=SBuser.id,M=SES.souMestre,fe=dFeito(),agora=Date.now();
 if(MP.cpDef&&$('#cpdefm')){const o=MO.m.get(MP.cpDef);if(!o||o.dados.res||cpDefs(o.id).length){MP.cpDef=null;closeModal()}}
 cpAtqs().forEach(o=>{const d=o.dados,t0=MP.toks.get(d.alvo);
  /* tiro em quem tem REF abaixo de 8: o livro não deixa esquivar; avisa o jogador em vez de ficar em silêncio */
  if(d.res&&!d.pede&&!d.cc&&t0&&t0.membro===me&&!fe.has('cpav-'+o.id)&&Date.now()-d.ts<60000){dFeitoAdd('cpav-'+o.id);const D=cpDefDe(t0);show({label:'⚠ '+d.de+(d.modo==='area'?' explodiu perto de você':' atirou em você'),total:d.res.hit?'acertou':'errou',det:esc(d.modo==='area'?d.arma.n+': '+(d.desv?'errou o alvo e caiu perto de você.':d.tot+' contra o DV '+d.dv+' da distância.')+(d.arma.efe?' '+d.arma.efe:'')+(d.res.hit?' Esquivar exige REF 8 ou mais.':''):'Tiro de '+d.arma.n+' a '+d.m+' m: '+d.tot+' contra o DV '+d.dv+' da distância. '+(D&&D.semEsq?'Sem a perna, você não pode esquivar.':'Esquivar de tiros exige REF 8 ou mais'+(D?' (o seu é '+D.ref+')':'')+'; corpo a corpo você sempre rola Evasão.')),mudo:true,fica:true})}
  if(d.res)return;const t=t0;
  const meu=t&&(t.membro===me||(!t.membro&&(M||t.dono===me)));
  const meu2=meu&&(t.membro||!t.dono||t.dono===me);
  if(meu2&&!cpDefs(o.id).length&&!fe.has('cpdef-'+o.id)){if(t.membro===me){if(MP.cpDef&&!$('#cpdefm'))MP.cpDef=null;if(!MP.cpDef)cpDefPrompt(o)}else{dFeitoAdd('cpdef-'+o.id);const D=cpDefDe(t);cpDefGrava(o,d.cc||(D&&D.base!=null&&D.base+5.5>d.dv));return}}
  if(d.u!==me&&!(M&&agora-d.ts>CP_DEF_MS*3))return;
  const R=cpDefs(o.id).sort((a,b)=>(a.dados.auto-b.dados.auto)||a.dados.ts-b.dados.ts)[0];
  if(!t&&!R){if(!fe.has('cpres-'+o.id)){dFeitoAdd('cpres-'+o.id);moSalva({...o,dados:{...d,res:{hit:false,def:0,dtx:'o alvo saiu do mapa'}}})}return}
  if(!R){if(agora-d.ts>CP_DEF_MS&&t&&!fe.has('cpto-'+o.id)){dFeitoAdd('cpto-'+o.id);const D=cpDefDe(t);cpDefGrava(o,d.cc||(D&&D.base!=null&&D.base+5.5>d.dv),true)}return}
  const o2=MO.m.get(o.id);if(!o2||o2.dados.res||dFeito().has('cpres-'+o.id))return;dFeitoAdd('cpres-'+o.id);const hit=d.tot>R.dados.v;moSalva({...o,dados:{...d,res:{hit,def:R.dados.v,dtx:R.dados.tx+(R.dados.auto?' (rolado pelo site)':'')}}}).then(()=>{if(d.u!==me)return;const o3=MO.m.get(o.id);if(!o3||o3.dados.dn)return;const G=d.g&&hit&&cpAtqs().find(x=>x.dados.g===d.g&&x.dados.dn);if(G){moSalva({...o3,dados:{...o3.dados,dn:G.dados.dn,dnc:!!G.dados.dnc}});cpDanoGrupo(d,G.dados.dn,!!G.dados.dnc);sesAvisoTxt('💥 '+d.an+' não esquivou: leva o mesmo dano ('+G.dados.dn+').')}else cpAtqMostra(MO.m.get(o.id))});
  sesPublica({label:'Defesa · '+d.an,total:R.dados.v,det:esc(R.dados.tx)+' → '+(hit?'<b>'+esc(d.de)+' acertou</b>':'<b>esquivou</b>'),mudo:false})})
 /* pedidos velhos somem */
 const velhos=cpAtqs().filter(o=>agora-o.dados.ts>15*60000&&(o.dono===me||M)).map(o=>o.id);if(velhos.length)moApaga([...velhos,...[...MO.m.values()].filter(x=>x.tipo==='cpd'&&velhos.includes(x.dados.a)).map(x=>x.id)])}
/* armadura de Cyberpunk: tira o PB (metade contra arma branca), gasta 1 se passou, dobra na cabeça */
function cpPassa(pb,v,q){const ef=q.meio?Math.ceil(pb/2):pb;let pass=Math.max(0,v-ef);const abl=pass>0&&pb>0?(q.ap?2:1):0;if(q.loc==='cabeca')pass*=2;return{pass,abl,txt:v+' contra PB '+ef+(q.meio?' (metade)':'')+(q.loc==='cabeca'?', cabeça ×2':'')+(abl?'; a armadura perde '+abl:'')}}
function cpCritSorteia(L,tem){const T=CPR.CRIT[L];let i,n=0;do{i=Math.floor(Math.random()*6)+Math.floor(Math.random()*6);n++}while(tem.has(T[i][0])&&n<50);return[i,T[i]]}
/* dano de ataque numa ficha de Cyberpunk (no app do dono) */
function cpDanoAtqFicha(t,f,v,de,q){const x=f.cp,L=q.loc==='cabeca'?'cabeca':'corpo',a=x.armad[L],pb=a&&a.k?+a.pbAt||0:0,P=cpPassa(pb,v,q),a0=+f.pv.atual||0,mortal=cpCalc(f).ferido==='mortal';
 if(P.abl&&a&&a.k)a.pbAt=Math.max(0,pb-P.abl);let tot=P.pass,cr='',dfl='';
 {const n=x.papel==='solo'?+(x.sol||{}).defl||0:0,rd=cpRodada();if(n&&tot>0&&(!rd||x.deflR!==rd)){const m=Math.min(n,tot);tot-=m;dfl=' · Deflexão de Dano −'+m;if(rd)x.deflR=rd}}
 if(q.cr||(mortal&&P.pass>0)){const[i,z]=cpCritSorteia(L,new Set(x.crit.map(y=>y.n)));x.crit.push({n:z[0],tx:(L==='cabeca'?'Cabeça: ':'Corpo: ')+z[1]+' Reparo rápido: '+z[2]+'. Tratamento: '+z[3]+'.'});tot+=5;cr=' · lesão crítica: '+z[0]+' (+5)'}
 f.pv.atual=a0-tot;save(f);const m=sesMembros.find(y=>y.user_id===SBuser.id);if(m)m.ficha=clone(f);if((view==='ficha'||FR.ab)&&F()&&F().id===f.id)renderFicha();mpToksRender();
 const tx='−'+tot,c=cpCalc(f);mpFloat(t.id,tx,'#ef4444');mpSend('fx',{tok:t.id,txt:tx,cor:'#ef4444'});rsReg({tok:t.id,v:tot,cura:false,s:CB.fonte,ko:a0>0&&f.pv.atual<=0,oid:CB.ref||null});
 const fer=c.ferido==='mortal'?' · 💀 Mortalmente ferido':c.ferido==='grave'?' · Gravemente ferido (−2)':'';
 show({label:'Dano recebido'+(de?' · de '+de:''),total:tx,det:esc(f.nome+': '+P.txt+dfl+cr+' · '+f.pv.atual+'/'+c.pv+' PV'+fer)});
 sesPublica({label:mpInfo(t).nome+' levou dano',total:tot,det:esc(P.txt+dfl+cr+fer),mudo:false})}
/* dano de ataque num PNJ (no app do mestre ou do dono): o PB fica em dados.ca */
function cpDanoAtqTok(t,v,de,q){if(cpCobEh(t))return cpCobDano(t,v,de,q);const d=t.dados||{},cb=q.loc==='cabeca',semCab=cb&&(d.cab==null||d.cab===''),kc=cb?'cab':'ca',pb=semCab?0:+d[kc]||0,P=cpPassa(pb,v,q),hp0=+d.hp||0;let tot=P.pass,cr='';const mortal=+d.max&&hp0<1;
 let crit=Array.isArray(d.crit)?d.crit:null;if(q.cr||(mortal&&P.pass>0)){const[i,z]=cpCritSorteia(q.loc==='cabeca'?'cabeca':'corpo',new Set((d.crit||[]).map(x=>x.n)));tot+=5;cr=' · lesão crítica: '+z[0]+' (+5)';crit=[...(d.crit||[]),{n:z[0]}]}
 const hp=hp0-tot,cond=[...(d.cond||[])];mpDadosSalva(t,{hp,...(crit?{crit}:{}),...(semCab?{}:{[kc]:P.abl?Math.max(0,pb-P.abl):d[kc]}),cond});const tx='−'+tot;mpFloat(t.id,tx,'#ef4444');mpSend('fx',{tok:t.id,txt:tx,cor:'#ef4444'});
 rsReg({tok:t.id,v:tot,cura:false,s:CB.fonte,ko:hp0>0&&hp<=0});const st=+d.max?hp<1?' · 💀 Mortalmente ferido':hp<=Math.ceil(+d.max/2)?' · Gravemente ferido':'':'';
 sesAvisoTxt(mpInfo(t).nome+': '+tx+' PV ('+P.txt+cr+')'+st);sesPublica({label:mpInfo(t).nome+' levou dano',total:tot,det:esc(P.txt+cr+st),mudo:false})}
/* rola o dano de um ataque que acertou */
/* lê o dano da arma: 3d6, d6, 3d6+1, 3d6+1d6, 4d6x2 */
function cpDanoLe(tx){const s=String(tx||'').replace(/\s/g,'').toLowerCase().replace(/×/g,'x'),m=s.match(/^([+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*)(?:x(\d+))?$/);if(!m)return null;
 const T=m[1].match(/[+-]?(?:\d*d\d+|\d+)/g).map(x=>{const g=+(x[0]!=='-')*2-1,y=x.replace(/^[+-]/,''),q=y.match(/^(\d*)d(\d+)$/);return q?{g,n:+(q[1]||1),s:+q[2]}:{g,b:+y}});return{T,x:+(m[2]||1)}}
function cpDanoRolaTx(P){let v=0,seis=0;const p=[];P.T.forEach((t,i)=>{const sn=i?(t.g<0?' − ':' + '):(t.g<0?'−':'');if(t.b!=null){v+=t.g*t.b;p.push(sn+t.b);return}const L=Array.from({length:t.n},()=>1+Math.floor(Math.random()*t.s));if(t.s===6)seis+=L.filter(x=>x===6).length;v+=t.g*L.reduce((a,b)=>a+b,0);p.push(sn+t.n+'d'+t.s+' ('+L.map(x=>'<b>'+x+'</b>').join(' + ')+')')});
 const tot=Math.max(0,v*P.x);return{v:tot,cr:seis>=2,tx:p.join('')+(P.x>1?' × '+P.x:'')+' = <b>'+tot+'</b>'}}
function cpDanoMesa(id){const o=MO.m.get(id);if(!o||!o.dados.res||!o.dados.res.hit||o.dados.dn)return;const d=o.dados,P=cpDanoLe(d.arma.dano);
 if(!P){sesAvisoTxt('Escreva o dano da arma como 3d6 (ou 3d6+1, 4d6x2).');return}
 if(d.arma.amax)P.x=Math.max(1,Math.min(d.arma.amax,d.tot-d.res.def));
 const R_=cpDanoRolaTx(P),cr=R_.cr;let v=R_.v;
 {const st=MP.toks.get(d.src),f=st&&st.membro===SBuser.id?minhaFicha():null,fr=f&&ehCpr(f)&&f.cp.papel==='solo'?+(f.cp.sol||{}).fraco||0:0,rd=cpRodada();if(fr&&(!rd||f.cp.fracoR!==rd)){v+=fr;R_.tx+=' + Ponto Fraco '+fr+' = <b>'+v+'</b>';if(rd){f.cp.fracoR=rd;save(f)}}}
 /* explosivo e cápsula expansiva: um dano só para todos os atingidos do grupo */
 if(d.g){const G=cpAtqs().filter(x=>x.dados.g===d.g&&x.dados.res&&x.dados.res.hit&&!x.dados.dn&&x.id!==o.id);for(const x of G){moSalva({...x,dados:{...x.dados,dn:v,dnc:cr}});cpDanoGrupo(x.dados,v,cr)}if(G.length)sesAvisoTxt('💥 O mesmo dano ('+v+') vai em '+[d.an,...G.map(x=>x.dados.an)].join(', ')+'.')}
 moSalva({...o,dados:{...d,dn:v,dnc:cr}});
 show({label:'Dano · '+d.arma.n+' em '+d.an,total:v,det:`<span class="cpconta">${R_.tx}</span>`+(d.cab?'<small class="cpnota cpnl">Na cabeça: o que passar do PB dobra.</small>':'')+(cr?'<div class="cpres crit"><span>Dois 6: lesão crítica e +5 direto nos PV.</span></div>':''),isCrit:cr,critTxt:cr?'lesão crítica':'',fica:true});
 if(d.g)cpDanoGrupo(d,v,cr);else danoAplica(d.alvo,v,'',d.de,false,true,false,{cp:{loc:d.cab?'cabeca':'corpo',meio:!!d.arma.meio,cr,...(d.arma.ap?{ap:1}:{})}})}
/* dano de explosivo: quem está atrás de cobertura só leva se a explosão destruir a cobertura */
function cpDanoGrupo(d,v,cr){if(d.cob&&v<d.cob.hp){sesAvisoTxt('🧱 '+d.an+' ficou protegido por '+d.cob.n+': a explosão ('+v+') não destruiu a cobertura ('+d.cob.hp+' PV).');return}danoAplica(d.alvo,v,'',d.de,false,true,false,{cp:{loc:'corpo',meio:false,cr,...(d.arma&&d.arma.ap?{ap:1}:{})}})}
/* Resistência à Morte no começo do turno, com a penalidade que sobe a cada teste */
const cpRodada=()=>{const I=SES&&iniLigada()&&iniObj();return I&&I.dados&&I.dados.on?'r'+(I.dados.r||0):''};
/* inimigos prontos do livro (bloco cpr_inimigos.js) */
const cpIniDe=k=>(window.CPR_INI||[]).find(x=>x.k===k);
function cpIniResumo(k){const x=cpIniDe(k);if(!x)return'';return`<b>${esc(x.n)}</b>: PV ${x.pv} · PB ${x.pb.cab}/${x.pb.corpo} · REF ${x.at.ref} · Evasão ${x.esq} · MOV ${x.at.mov}${x.armas.length?' · '+x.armas.map(w=>esc(w.n)).join(', '):''}${x.nota?`<br>${esc(x.nota)}`:''}`}
function cpIniDados(){if(!SES||!sesCpr(SES)||!MP.tkIni)return{};const x=cpIniDe(MP.tkIni);if(!x)return{};return{cab:x.pb.cab,esq:x.esq,mov:x.at.mov,ini:x.k,...(x.at.tco!=null?{tco:x.at.tco}:{}),...(x.aut?{aut:x.aut}:{}),armas:x.armas.map(w=>({...w}))}}
function cpMorteVez(){const f=minhaFicha();if(!f||!ehCpr(f)||cpCalc(f).ferido!=='mortal'||f.cp.morto)return;
 show({label:'Sua vez · Mortalmente ferido',total:'💀',det:`Role a Resistência à Morte antes de agir.<br><button class="btn sm pri" data-a="cpMorte" style="margin-top:8px">💀 Rolar Resistência à Morte</button>`,fica:true})}
/* fontes (livros): o conteúdo do Edgerunners Mission Kit só aparece em fichas que usam essa fonte */
const cpFok=(fontes,k)=>{const s=(CPR.SRC||{})[k];return!s||(fontes||['core']).includes(s)};
const cpTemKit=f=>!!(f&&f.cp&&f.cp.fontes.includes('cemk'));
const CP_KIT_TAG='<span class="cpemk" title="Edgerunners Mission Kit">EMK</span>';
function cpSet(f,path,v){const L=path.split('.');let o=f.cp;if(L[0]==='nome'){f.nome=cpS(v);return}if(L[0]==='pvd')return;
 for(let i=0;i<L.length-1;i++){o=o[L[i]];if(o==null||typeof o!=='object')return}const k=L[L.length-1];
 o[k]=typeof o[k]==='number'||/^(at|per)$/.test(L[0])||/\.(nv|mun|cap|cdt|hum|custo|pbAt)$/.test(path)||['eb','rep','pm','humOutro'].includes(path)?+v||0:v;
 if(L[0]==='armad'&&k==='k'){const d=cpArmadDe(v);o.n=d?d[1]:'';o.pb=d?d[2]:0;o.pbAt=o.pb}}
function cpSalva(f){cpNorm(f);save(f);renderFicha()}
document.addEventListener('change',e=>{const ca=e.target.closest&&e.target.closest(':is(#v-ficha,#fichaRapB) select[data-cyadd]');if(ca&&!RO){const f=F(),s=CP_SLOTS.find(z=>z[0]===ca.dataset.cyadd),c=ca.value==='@'?null:cpCyberDe(ca.value);if(!s||!ca.value)return;f.cp.cyber.push(c?{...cpCyberItem(c),parte:s[2],lado:s[3]}:{n:'',parte:s[2],lado:s[3],hum:0,custo:0,nt:''});CPY.add='';CPY.ab=c?-1:f.cp.cyber.length-1;cpSalva(f);return}
 const nr=e.target.closest&&e.target.closest('#v-nova input[data-a=cwNeuro]');if(nr&&cw){cw.neuro=nr.checked;cpWzRender();return}const dg=e.target.closest&&e.target.closest(':is(#v-ficha,#fichaRapB) input[data-a=cpDroga]');if(dg){act.cpDroga(dg);return}const el=e.target.closest&&e.target.closest(':is(#v-ficha,#fichaRapB) [data-cp]');if(!el||RO)return;const f=F();if(!ehCpr(f))return;
 if(el.dataset.cp==='pvd')return;const y=scrollY;cpSet(f,el.dataset.cp,el.value);cpNorm(f);save(f);cpRedesenhaDepois(y)});
/* depois de mudar um campo da ficha: grava na hora e redesenha só quando o clique que tirou o foco termina (senão o botão tocado
   some no meio do clique e é preciso tocar de novo); o foco volta para o campo em que a pessoa estiver (Tab segue funcionando) */
let cpApertadoDesde=0,cpRedesenhoT=0;addEventListener('pointerdown',()=>cpApertadoDesde=Date.now(),true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>setTimeout(()=>cpApertadoDesde=0,0),true));
/* roda fn depois que o clique em andamento terminar (ou já, se não houver clique) */
function cpDepoisDoClique(fn){const vai=()=>{if(cpApertadoDesde&&Date.now()-cpApertadoDesde<1500){setTimeout(vai,80);return}setTimeout(fn,0)};vai()}
function cpRedesenhaDepois(y){clearTimeout(cpRedesenhoT);const vai=()=>{if(cpApertadoDesde&&Date.now()-cpApertadoDesde<1500){cpRedesenhoT=setTimeout(vai,80);return}cpRedesenhoT=setTimeout(()=>{const foco=document.activeElement,k=foco&&foco.dataset&&foco.dataset.cp;renderFicha();scrollTo(0,y);
 if(k){const n=document.querySelector(`:is(#v-ficha,#fichaRapB) [data-cp="${CSS.escape(k)}"]`);if(n)n.focus()}},0)};vai()}
Object.assign(act,{
 cpVolta(){go('inicio')},
 cpFonte(b){if(RO)return;const f=F(),k=b.dataset.v;if(k==='core'||!CPR.FONTES[k])return;const s=new Set(f.cp.fontes);s.has(k)?s.delete(k):s.add(k);f.cp.fontes=[...s];cpSalva(f)},
 cpQh(b){const f=F(),c=cpCalc(f),q=CPR.QUICKHACKS[+b.dataset.i];if(!q)return;const iv=f.cp.papel==='netrunner'?f.cp.hab:0;cpMostra(q[0]+' (DV'+q[1]+')',iv,c.mod,[['Interface',iv]])},
 cpHumAj(b){if(RO)return;const f=F(),v=Math.round(Math.abs(+(($('#cpHumV')||{}).value)||0)),m=(($('#cpHumM')||{}).value||'').trim(),ganho=b.dataset.g==='1';if(!v){show({label:'Humanidade',total:'✋',det:'Escreva quantos pontos antes de confirmar.'});return}
  const antes=cpCalc(f).hum;f.cp.humOutro=(+f.cp.humOutro||0)+(ganho?-v:v);cpSalva(f);show({label:(ganho?'Ganho':'Perda')+' de Humanidade',total:(ganho?'+':'−')+v,det:esc((m?m+' · ':'')+'Humanidade '+antes+' → '+cpCalc(F()).hum)})},
 cpCyAbre(b){const i=+b.dataset.i;CPY.ab=CPY.ab===i?-1:i;CPY.add='';renderFicha()},
 cpCyNovo(b){const k=b.dataset.slot;CPY.add=CPY.add===k?'':k;CPY.ab=-1;renderFicha();const s=$(':is(#v-ficha,#fichaRapB) select[data-cyadd]');if(s)s.focus()},
 cpCyBase(b){if(RO)return;const f=F(),s=CP_SLOTS.find(z=>z[0]===b.dataset.slot);if(!s||!s[4])return;const i=f.cp.cyber.findIndex(y=>cpSlotDe(y)===s[0]&&cpEhBase(s,y));
  if(i>=0)f.cp.cyber.splice(i,1);else{const c=cpCyberDe(s[4]);if(c)f.cp.cyber.unshift({...cpCyberItem(c),parte:s[2],lado:s[3]})}CPY.ab=-1;cpSalva(f)},
 cpatq(){MP.cpFonte=null;if(SES&&cbPode(()=>act.cpatq()))modal(cpAtqModalHTML())},
 cpAtqVai(b){if(b)b.disabled=true;Promise.resolve(cpAtqVai()).then(ok=>{if(!ok&&b)b.disabled=false})},
 cpDanoMesa(b){cpDanoMesa(b.dataset.v)},
 cpDefRola(b){const o=MO.m.get(b.dataset.v);MP.cpDef=null;closeModal();if(o&&!cpDefs(o.id).length)cpDefGrava(o,b.dataset.e==='1')},
 cpHumZera(){if(RO)return;const f=F();f.cp.humOutro=0;cpSalva(f)},
 cpHumInc(b){if(RO)return;const f=F(),dado=b.dataset.d,ganho=b.dataset.g==='1',n=+dado[0];let t=0;for(let i=0;i<n;i++)t+=1+Math.floor(Math.random()*6);f.cp.humOutro=(+f.cp.humOutro||0)+(ganho?-t:t);
  cpSalva(f);show({label:(ganho?'Ganho':'Perda')+' de Humanidade',total:(ganho?'+':'−')+t,det:esc(dado+' rolou '+t+' · Humanidade agora '+cpCalc(F()).hum)})},
 cpiCria(){const O=CPI.R;if(!O)return;const at={};CP_AT.forEach(k=>{const v=+(($('#cpi-'+k)||{}).value)||O.at[k]||5;at[k]=Math.max(1,Math.min(10,v))});
  const perE=O.perE.filter(e=>e.k==='idioma'||e.k==='esp_local').length?O.perE:[{k:'idioma',d:'Linguagem das Ruas',nv:2},{k:'esp_local',d:'Sua casa',nv:2},...O.perE];
  const cp={at,papel:$('#cpi-papel').value,hab:Math.max(0,Math.min(10,+$('#cpi-hab').value||4)),per:{...O.per},perE,notas:O.molde?O.notas:O.notas?'Importado do PDF:\n'+O.notas:''};
  if(O.molde){Object.assign(cp,{armas:O.armas,armad:O.armad,cyber:O.cyber.map(({k,...y})=>y),equip:O.equip,eb:O.eb,pm:O.pm,rep:Math.min(10,O.rep),vida:O.vida,casa:O.casa,vicios:O.vicios,crit:O.crit,fluxo:O.fluxo,papelNt:O.papelNt,apar:O.apar,sorUsada:O.sorUsada||0});
   if([...O.armas.map(a=>a.k),...O.cyber.map(y=>y.k)].some(k=>(CPR.SRC||{})[k]==='cemk'))cp.fontes=['core','cemk'];
   cp.fluxo={...cpiPapelFluxo(cp.papel,O.papelNt),...O.fluxo}}
  const f=norm({id:uid(),sis:'cpr',nome:($('#cpi-nome').value||'').trim()||'Importado',cp});
  if(O.molde&&O.hum!=null){f.cp.humOutro=cpCalc(f).hum-O.hum;cpNorm(f)}
  if(O.pv!=null)f.pv.atual=Math.min(cpCalc(f).pv,O.pv);closeModal();save(f);openFicha(f.id)},
 cpoTipo(b){if(CPO_T[b.dataset.v]&&cpoPodeLargar()){CPO.t=b.dataset.v;CPO.ed=null;cpOficina()}},
 cpoNovo(){CPO.ed={tipo:CPO.t};cpOficina();const i=$('#cpo-nome');if(i)i.focus()},
 cpoEdita(b){const o=HB[b.dataset.id];if(!o||!cpoPodeLargar())return;CPO.ed=clone(o);cpOficina();scrollTo(0,0)},
 cpoFecha(){CPO.ed=null;cpOficina()},
 cpoSalva(){const o=CPO.ed;if(!o)return;const g=k=>{const i=$('#cpo-'+k);return i?(i.type==='checkbox'?i.checked:i.value):undefined};
  const nome=(g('nome')||'').trim();if(!nome){show({label:'Oficina',total:'✋',det:'Dê um nome antes de salvar.'});return}
  const id=o.id&&HB[o.id]?o.id:uid(),n={...(HB[id]||{}),id,tipo:o.tipo,nome,updatedAt:Date.now()};delete n.deleted;
  ['dano','per','cap','cdt','maos','oc','custo','esp','pb','pen','parte','inst','hum','dado','dv','tx','nivel','pbc','pv','ref','mov','esq','aut'].forEach(k=>{const v=g(k);if(v!==undefined)n[k]=typeof v==='string'?v.trim().slice(0,600):v});
  if(o.tipo==='cpr_pnj')n.armas=[0,1,2].map(i=>({n:(g('w'+i+'n')||'').trim().slice(0,60),tp:g('w'+i+'t')||'pistola',dano:(g('w'+i+'d')||'').trim().slice(0,20)||'2d6',base:+g('w'+i+'b')||0,cap:+g('w'+i+'c')||0,cdt:+g('w'+i+'r')||1,tags:(g('w'+i+'g')||'').trim().slice(0,200)})).filter(w=>w.n);
  HB[id]=n;persistHB();pushHB(id);injectHB();CPO.ed=null;cpOficina();show({label:'Oficina',total:'✓',det:esc(nome)+(o.tipo==='cpr_pnj'?' salvo. Já aparece no Novo token das mesas de Cyberpunk.':' salvo. Já aparece nas fichas.')})},
 cpoApaga(b){const o=HB[b.dataset.id];if(!o||!confirm('Apagar “'+(o.nome||'')+'”? Fichas que já usam continuam com a cópia delas.'))return;o.deleted=true;o.updatedAt=Date.now();if(CPO.ed&&CPO.ed.id===o.id)CPO.ed=null;persistHB();pushHB(o.id);injectHB();cpOficina()},
 cpPmTira(){if(RO)return;const f=F(),v=Math.abs(Math.round(+(($('#cpPmV')||{}).value)||0)),m=(($('#cpPmM')||{}).value||'').trim();if(!v)return;const t=Math.min(v,f.cp.pm);if(!t){sesAvisoTxt('Não há PM para tirar.');return}f.cp.pm-=t;f.cp.pmLog.push({d:cpHoje(),v:-t,m:m||'PM tirados'});cpSalva(f)},
 cpPmGanha(){if(RO)return;const f=F(),v=Math.abs(Math.round(+(($('#cpPmV')||{}).value)||0)),m=(($('#cpPmM')||{}).value||'').trim();if(!v)return;f.cp.pm=Math.max(0,f.cp.pm+v);f.cp.pmLog.push({d:cpHoje(),v,m:m||'PM ganhos'});cpSalva(f)},
 cpDesc(){CPB.desc=!CPB.desc;renderFicha()},
 cpSol(b){if(RO)return;const f=F(),s=f.cp.sol,k=b.dataset.k;if(k==='@zero'){CP_SOL.forEach(o=>s[o[0]]=0);cpSalva(f);return}const o=CP_SOL.find(z=>z[0]===k);if(!o)return;const v=(s[k]||0)+(+b.dataset.v);if(v<0||v>o[3])return;
  if(+b.dataset.v>0&&cpSolGasto(s)+o[2]>f.cp.hab){show({label:'Consciência de Combate',total:'✋',det:'Sem pontos livres: você tem '+f.cp.hab+'.'});return}s[k]=v;cpSalva(f)},
 cpEsp(b){if(RO)return;const f=F(),e=f.cp.esp,k=b.dataset.k,d=+b.dataset.v,v=(e[k]||0)+d,t=CP_ESP.reduce((s,o)=>s+(e[o[0]]||0),0);if(v<0||v>f.cp.hab||(d>0&&t>=f.cp.hab*2))return;e[k]=v;cpSalva(f)},
 cpMed(b){if(RO)return;const f=F(),m=f.cp.med,k=b.dataset.k,d=+b.dataset.v,v=m[k]+d,mx=k==='cir'?5:5;if(v<0||v>mx||(d>0&&m.cir+m.farm+m.crio>=f.cp.hab))return;m[k]=v;if(k==='farm')m.drogas=m.drogas.slice(0,v);cpSalva(f)},
 cpDroga(b){if(RO)return;const f=F(),m=f.cp.med,k=b.dataset.k,i=m.drogas.indexOf(k);if(i>=0)m.drogas.splice(i,1);else if(m.drogas.length<m.farm)m.drogas.push(k);cpSalva(f)},
 cpRolaX(b){const f=F(),c=cpCalc(f),v=+b.dataset.v||0,sem=b.dataset.semat;cpMostra(b.dataset.n,sem?v:c.at.tec+v,c.mod,sem?[['nível',v]]:[['TEC',c.at.tec],['nível',v]])},
 cpReforco(){const f=F(),d=1+Math.floor(Math.random()*10),ok=d<=f.cp.hab;show({label:'Reforço',total:ok?'Vem!':'Ninguém',det:esc('d10 '+d+' contra nível '+f.cp.hab+(ok&&d===f.cp.hab&&f.cp.hab<10?' · veio o grupo da faixa acima':''))})},
 cpIni(){const f=F(),c=cpCalc(f),d=1+Math.floor(Math.random()*10),b=cpIniBonus(f),s=f.cp.papel==='solo'?f.cp.sol.ini||0:0,T=[['REF',c.at.ref],...(b?[['Kerenzikov',b]]:[]),...(s?[['Reação de Iniciativa',s]]:[])];
  show({label:'Iniciativa',total:c.at.ref+b+s+d,det:cpConta({d:[d],total:c.at.ref+b+s+d},T)+'<br><small class="cpnota">Na iniciativa o d10 não explode nem implode.</small>'})},
 cpDanoBriga(){const f=F();cpDanoRola({n:'Briga',dano:cpBrigaDano(f)})},
 cpRecebe() {
  if (RO) return;
  const valor = Math.max(0, +(($('#cpDanoV') || {}).value) || 0);
  if (!valor) return;
  cpAplicaDano(F(), valor, ($('#cpDanoL') || {}).value || 'corpo', !!($('#cpDanoB') || {}).checked);
 },
 cpCura(){if(RO)return;const f=F(),v=Math.max(0,+(($('#cpDanoV')||{}).value)||0);if(!v)return;f.pv.atual=Math.min(cpCalc(f).pv,(+f.pv.atual||0)+v);cpSalva(f)},
 cpCritRola(b){if(RO)return;const f=F(),l=b.dataset.k==='cabeca'?'cabeca':'corpo',T=CPR.CRIT[l],tem=new Set(f.cp.crit.map(y=>y.n));let i,n=0;
  do{i=Math.floor(Math.random()*6)+Math.floor(Math.random()*6);n++}while(tem.has(T[i][0])&&n<50);const z=T[i];
  f.cp.crit.push({n:z[0],tx:(l==='cabeca'?'Cabeça: ':'Corpo: ')+z[1]+' Reparo rápido: '+z[2]+'. Tratamento: '+z[3]+'.'});f.pv.atual=(+f.pv.atual||0)-5;cpSalva(f);show({label:'Lesão crítica: '+z[0],total:i+2,det:esc('2d6 · '+z[1]+' · +5 de dano direto nos PV')})},
 cpAba(b){if(CP_ABAS.some(a=>a[0]===b.dataset.v)){cpTab=b.dataset.v;renderFicha()}},
 cpRola(b){if(b.dataset.atq&&SES&&sesCpr(SES)&&MP.alvos&&MP.alvos.size&&minhaFicha()&&minhaFicha().id===F().id){modal(cpAtqModalHTML({i:b.dataset.i}));return}const f=F(),c=cpCalc(f),k=b.dataset.k;
  if(k==='@hab'){const P=CPR.PAPEIS[f.cp.papel];cpMostra(P.hab,f.cp.hab,c.mod,[[P.hab,f.cp.hab]]);return}
  if(k[0]==='@'){const a=k.slice(1),A=CPR.AT.find(x=>x[0]===a);cpMostra(A[2],c.at[a],c.mod,[[A[1],c.at[a]]]);return}
  if(k[0]==='#'){const e=f.cp.perE[+k.slice(1)],p=cpPerDe(e.k);cpMostra(p[1]+(e.d?' ('+e.d+')':''),c.at[p[3]]+e.nv,c.mod,[[p[3].toUpperCase(),c.at[p[3]]],['nível',e.nv]]);return}
  const p=cpPerDe(k);if(!p)return;const nv=+f.cp.per[k]||0,so=f.cp.papel==='solo'?f.cp.sol:{},ex=[];if(k==='percepcao'&&so.amea)ex.push(['Detecção de Ameaça',so.amea]);if(b.dataset.atq&&so.prec)ex.push(['Ataque de Precisão',so.prec]);
  cpMostra(b.dataset.atq?'Ataque: '+(b.dataset.nome||p[1]):p[1],c.at[p[3]]+nv+ex.reduce((s,e)=>s+e[1],0),c.mod,[[p[3].toUpperCase(),c.at[p[3]]],['nível',nv],...ex])},
 cpDano(b){const a=F().cp.armas[+b.dataset.i];if(!a)return;cpDanoRola(a)},
 cpTiro(b){const f=F(),a=f.cp.armas[+b.dataset.i];if(!a||a.mun<=0)return;a.mun--;cpSalva(f)},
 cpRecarga(b){const f=F(),a=f.cp.armas[+b.dataset.i];if(!a)return;a.mun=a.cap;cpSalva(f)},
 cpAbl(b){const f=F(),a=f.cp.armad[b.dataset.k];if(!a||a.pbAt<=0)return;a.pbAt--;cpSalva(f)},
 cpConserta(b){const f=F(),a=f.cp.armad[b.dataset.k];if(!a)return;a.pbAt=a.pb;cpSalva(f)},
 cpPv(b){const f=F(),c=cpCalc(f);let v=b.dataset.v;if(v==='estab'){f.pv.atual=Math.max(1,+f.pv.atual||0);cpSalva(f);return}if(v==='campo'){const i=document.querySelector('[data-cp=pvd]');v=i?+i.value||0:0}f.pv.atual=Math.max(-99,Math.min(c.pv,(+f.pv.atual||0)+(+v||0)));cpSalva(f)},
 cpMorte(){if(RO&&view==='ficha')return;const f=(view!=='ficha'&&SES&&minhaFicha())||F();if(!f||!ehCpr(f))return;if(f.cp.morto){show({label:'Resistência à Morte',total:'💀',det:'O personagem já morreu.'});return}
  const I=SES&&iniLigada()&&iniObj(),vz=I&&I.dados&&I.dados.on?(I.dados.r||0)+'|'+(I.dados.vez||''):'';if(vz&&f.cp.morteVez===vz){show({label:'Resistência à Morte',total:'⏳',det:'Você já rolou neste turno. O próximo teste é no começo do seu próximo turno.'});return}if(vz)f.cp.morteVez=vz;const lc=(f.cp.crit||[]).filter(x=>/Resistência à Morte/.test(x.tx)).length,acc=+f.cp.morteN||0,pen=lc+acc,d=1+Math.floor(Math.random()*10),t=d+pen,vive=d<10&&t<f.cp.at.tco;
  f.cp.morteN=acc+1;if(!vive)f.cp.morto=true;save(f);if(SES){const m=sesMembros.find(y=>y.user_id===SBuser.id);if(m&&m.ficha_id===f.id)m.ficha=clone(f);mpToksRender()}if(view==='ficha')renderFicha();
  show({label:'Resistência à Morte',total:vive?'Vive':'Morre',det:esc('d10 '+d+(lc?' + lesões '+lc:'')+(acc?' + testes anteriores '+acc:'')+' = '+t+' contra TCO '+f.cp.at.tco+(d===10?' · 10 sempre falha':vive?' · menor que a TCO: continua vivo':' · não ficou abaixo da TCO'))+(vive?'<br>O próximo teste terá +'+(pen+1)+'.':''),nat:vive?undefined:1})},
 cpSor(b){const f=F();f.cp.sorUsada=b.dataset.v==='0'?0:Math.min(f.cp.at.sor,f.cp.sorUsada+1);cpSalva(f)},
 cpPM(b){const f=F(),x=f.cp,k=b.dataset.k;if(k==='@hab'){const cu=cpCustoHab(x.hab+1);if(x.pm<cu||x.hab>=10)return;x.pm-=cu;x.hab++;x.pmLog.push({d:cpHoje(),v:-cu,m:(CPR.PAPEIS[x.papel]||{hab:'Habilidade'}).hab+' → '+x.hab});cpSalva(f);return}
  const p=cpPerDe(k);if(!p)return;const nv=+x.per[k]||0,cu=cpCustoPer(nv+1,p[4]);if(x.pm<cu||nv>=10)return;x.pm-=cu;x.per[k]=nv+1;x.pmLog.push({d:cpHoje(),v:-cu,m:p[1]+' → '+(nv+1)});cpSalva(f)},
 cpAdd(b){const f=F(),x=f.cp,t=b.dataset.t;
  if(t==='perE')x.perE.push({k:b.dataset.k,d:'',nv:0});
  else if(t==='lista')x.lista.push({n:'',t:'',nt:''});
  else if(t==='item'){const i=(CPR.ITENS||[]).find(z=>z[0]===(($('#cpItemSel')||{}).value||''));if(!i)return;x.equip=(x.equip?x.equip.replace(/\s+$/,'')+'\n':'')+i[1].replace(/ ✦$/,'')}
  else if(t==='cyber'){const c=cpCyberDe(b.dataset.k||($('#cpCyberSel')||{}).value||'');x.cyber.push(c?cpCyberItem(c):{n:'',parte:'',hum:0,custo:0,nt:''});CPY.ab=c?-1:x.cyber.length-1}
  else if(t==='arma'){const k=b.dataset.k||($('#cpArmaSel')||{}).value||'',a=CPR.ARMAS.find(y=>y[0]===k);x.armas.push(a?{n:a[1].replace(/ \(.*\)$/,''),k,dano:a[2],mun:parseInt(a[3])||0,cap:parseInt(a[3])||0,cdt:a[4],per:a[8],nt:a[9]}:{n:'',k:'',dano:'',mun:0,cap:0,cdt:1,per:'',nt:''})}
  else if(t==='crit'){const k=b.dataset.k||($('#cpCritSel')||{}).value||'';if(!k)return;const[l,i]=k.split('.'),c=(CPR.CRIT[l]||[])[+i];if(!c)return;x.crit.push({n:c[0],tx:(l==='cabeca'?'Cabeça: ':'Corpo: ')+c[1]})}
  cpSalva(f)},
 cpDel(b){const f=F(),L=f.cp[b.dataset.t];if(Array.isArray(L))L.splice(+b.dataset.i,1);cpSalva(f)},
});
