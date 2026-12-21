/* ---------- criação de ficha Cyberpunk RED ----------
   cw: {passo, metodo:'rato'|'edge'|'pacote', nome, papel, at:{}, rol, per:{chave:nível; 'rua' e 'casa' são Linguagem das Ruas e
       Especialista Local}, espc:{chave:especialização das perícias múltiplas}, fluxo:{}, idioma, kit:{grupo:opção}, cyb:{grupo:opção},
       armas:[chaves compradas], cyberX:[chaves compradas], armad:{cabeca,corpo}} */
let cw=null;
const CW_PASSOS=['Papel','Atributos','Perícias','Fluxovida','Equipamento','Revisão'];
const CW_MET={rato:['Ratos de Rua','Rola 1d10 e copia a linha inteira do modelo do papel. O mais rápido.'],edge:['Edgerunners','Rola 1d10 para cada atributo e pega o valor da coluna dele no modelo do papel.'],pacote:['Pacote Completo','62 pontos para dividir entre os atributos (de 2 a 8), 86 pontos de perícia e 2.550 eb para comprar o equipamento.']};
function cpNovoRasc(){return{passo:0,fontes:['core'],neuro:true,metodo:'',nome:'',apelido:'',papel:'',at:{},rol:null,per:{},espc:{},fluxo:{},idioma:'',kit:{},cyb:{},armas:[],cyberX:[],armad:{cabeca:'',corpo:''}}}
const cwD10=()=>1+Math.floor(Math.random()*10);
function cwRolaRato(n){n=n||cwD10();const L=CPR.MODELOS[cw.papel][n-1];cw.rol=n;CP_AT.forEach((k,i)=>cw.at[k]=L[i])}
function cwRolaEdge(ns){ns=ns||CP_AT.map(cwD10);cw.rol=ns;CP_AT.forEach((k,i)=>cw.at[k]=CPR.MODELOS[cw.papel][ns[i]-1][i])}
const CW_EXTRA={rua:['Linguagem das Ruas','int',0,1],casa:['Especialista Local (sua casa)','int',0,1]};
const cwPac=()=>(CPR.PACOTES||{})[cw.papel]||null;
/* linhas de perícia da etapa atual: [chave, nome, atributo, ×2, básica] */
function cwLinha(k){if(CW_EXTRA[k]){const e=CW_EXTRA[k];return[k,e[0],e[1],e[2],e[3]]}const p=cpPerDe(k);return p?[k,p[1],p[3],p[4],p[5]]:null}
function cwLinhas(){const P=cwPac();if(cw.metodo!=='pacote'&&P)return Object.keys(P.per).map(cwLinha).filter(Boolean);
 return['rua','casa',...CPR.PER.filter(p=>!['idioma','esp_local'].includes(p[0])).map(p=>p[0])].map(cwLinha)}
const cwMin=l=>cw.metodo==='pacote'?(l[4]?2:0):2;
function cwPerIni(){cw.per={};const P=cwPac();if(cw.metodo==='rato'&&P){Object.assign(cw.per,P.per);return}cwLinhas().forEach(l=>{const m=cwMin(l);if(m)cw.per[l[0]]=m})}
function cwGasto(){return Object.entries(cw.per).reduce((s,[k,v])=>{const l=cwLinha(k);return s+(+v||0)*(l&&l[3]?2:1)},0)}
function cwCusto(){return cwCustoDe(cw)}
const cwVerba=(d=cw)=>(d||cw).metodo==='pacote'?CPR.REGRAS.ebPacote:CPR.REGRAS.ebExtra;
/* itens do pacote do papel (Ratos de Rua e Edgerunners), com as escolhas feitas */
function cwKitEsc(d){const P=(CPR.PACOTES||{})[d.papel];if(d.metodo==='pacote'||!P)return{armas:[],itens:[],cyber:[]};const o={armas:[],itens:[],cyber:[]};
 P.kit.forEach((g,i)=>{const x=g[Math.min(g.length-1,+((d.kit||{})[i])||0)];if(x.startsWith('a:'))o.armas.push(x.slice(2));else o.itens.push(x)});
 P.cyber.forEach((g,i)=>o.cyber.push(g[Math.min(g.length-1,+((d.cyb||{})[i])||0)]));return o}
const cwOpcNome=x=>x.startsWith('a:')?((CPR.ARMAS.find(a=>a[0]===x.slice(2))||[])[1]||x):x;
function cwSobra(){return cwVerba()-cwCusto()}
function cwErro(p){const R=CPR.REGRAS;
 if(p===0){if(!CW_MET[cw.metodo])return'Escolha como criar.';if(!CPR.PAPEIS[cw.papel])return'Escolha o papel.';return''}
 if(p===1){if(!CP_AT.every(k=>+cw.at[k]>0))return cw.metodo==='pacote'?'Distribua os pontos.':'Role os atributos.';if(cw.metodo==='pacote'){const t=CP_AT.reduce((s,k)=>s+cw.at[k],0);if(CP_AT.some(k=>cw.at[k]<R.atrMin||cw.at[k]>R.atrMax))return'Cada atributo vai de '+R.atrMin+' a '+R.atrMax+'.';if(t!==R.ptsAtr)return'Use exatamente '+R.ptsAtr+' pontos (agora: '+t+').'}return''}
 if(p===2){if(cw.metodo==='rato')return'';const L=cwLinhas();if(L.some(l=>(+cw.per[l[0]]||0)>R.perMax))return'Nenhuma perícia passa de '+R.perMax+' na criação.';if(L.some(l=>(+cw.per[l[0]]||0)<cwMin(l)))return cw.metodo==='edge'?'As perícias do pacote ficam entre 2 e 6.':'As perícias básicas ficam pelo menos no 2.';const g=cwGasto();if(g>86)return'Passou de 86 pontos ('+g+').';return''}
 if(p===4){if(cwSobra()<0)return'O equipamento passa da verba.';return''}
 return''}
function cwFluxoTudo(){const d=n=>Math.floor(Math.random()*n);CPR.FLUXO.forEach(t=>cw.fluxo[t[0]]=t[3][d(10)]);(CPR.PAPFLUXO[cw.papel]||[]).forEach((t,i)=>cw.fluxo[cw.papel+'.'+i]=t[2][d(t[2].length)]);
 const R=CPR.REL;['amigo','inimigo','amor'].forEach(k=>{const n=Math.max(0,1+d(10)-7);cw.fluxo[k]=n?Array.from({length:n},()=>k==='inimigo'?R.inimigo[d(10)]+' — '+R.causa[d(10)]:R[k][d(10)]).join(' | '):'Nenhum'})}
function cwIdiomas(){const o=cw.fluxo.origem||'',m=o.match(/\(([^)]*)\)/);return m?m[1].split(',').map(s=>s.trim()).filter(Boolean):[]}
const CW_NOMES=['Kai','Rin','Mara','Dex','Yuki','Rafa','Tess','Vik','Lu','Nico','Iara','Jax','Bia','Theo','Sol','Zé','Mika','Ana','Ravi','Juno'],
 CW_SOBRE=['Silva','Okafor','Tanaka','Moreau','Kovač','Reyes','Ito','Novak','Santos','Lindqvist','Mbeki','Park','Costa','Ferreira','Volkov','Nakamura','Duarte','Haas'],
 CW_APEL=['Ferrugem','Cromo','Faísca','Neon','Sombra','Agulha','Estática','Fantasma','Vidro','Bala','Ruído','Lâmina','Cinza','Pixel','Brasa','Trovão','Jaguar','Corvo','Glitch','Fumaça'];
function cpCria(d){const at={};CP_AT.forEach(k=>at[k]=+d.at[k]||5);const per={},perE=[],esc=d.espc||{};
 perE.push({k:'idioma',d:'Linguagem das Ruas',nv:+(d.per||{}).rua||2},{k:'esp_local',d:'Sua casa',nv:+(d.per||{}).casa||2});
 for(const k in d.per){const v=+d.per[k];if(!v||k==='rua'||k==='casa')continue;if(CP_MULTI.has(k)){const p=cpPerDe(k);perE.push({k,d:esc[k]||'(escolha)',nv:v})}else per[k]=v}
 const idi=d.idioma||cwIdiomas()[0]||'Idioma nativo';perE.push({k:'idioma',d:idi[0].toUpperCase()+idi.slice(1),nv:4});
 const K=cwKitEsc(d),arma=a=>({n:a[1].replace(/ \(.*\)$/,''),k:a[0],dano:a[2],mun:parseInt(a[3])||0,cap:parseInt(a[3])||0,cdt:a[4],per:a[8],nt:a[9]});
 const armas=[...K.armas,...d.armas].map(k=>CPR.ARMAS.find(a=>a[0]===k)).filter(Boolean).map(arma);
 const pac=d.metodo!=='pacote'&&(CPR.PACOTES||{})[d.papel],armad={};
 ['cabeca','corpo'].forEach(p=>{const a=cpArmadDe(pac?'armorjack_l':d.armad[p]);armad[p]=a?{k:a[0],n:a[1],pb:a[2],pbAt:a[2]}:{}});
 const cyber=[...K.cyber,...(d.cyberX||[])].map(cpCyberDe).filter(Boolean).map(cpCyberItem);
 if((d.fontes||[]).includes('cemk')&&d.neuro!==false&&cpCyberDe('neuroport')&&!cyber.some(y=>/^Neuroport$/.test(y.n)))cyber.unshift({...cpCyberItem(cpCyberDe('neuroport')),hum:0,custo:0,nt:'Grátis na criação: sem custo e sem perda de Humanidade (regra do kit). '+cpCyberDe('neuroport')[7]});
 const f=norm({id:uid(),sis:'cpr',nome:d.nome||'Sem nome',cp:{fontes:d.fontes||['core'],apar:{apelido:d.apelido||''},at,papel:d.papel,hab:CPR.REGRAS.habIni,per,perE,armas,armad,cyber,equip:K.itens.join('\n'),fluxo:{...d.fluxo},eb:Math.max(0,cwVerba(d)-cwCustoDe(d)),notas:d.metodo==='pacote'?'Pacote Completo: 800 eb para moda e cibermoda.':''}});
 f.pv.atual=cpCalc(f).pv;return f}
function cwCustoDe(d){const pac=d.metodo!=='pacote'&&(CPR.PACOTES||{})[d.papel];return d.armas.reduce((s,k)=>s+((CPR.ARMAS.find(a=>a[0]===k)||[])[7]||0),0)+(pac?0:['cabeca','corpo'].reduce((s,p)=>s+((cpArmadDe(d.armad[p])||[])[4]||0),0))+(d.cyberX||[]).reduce((s,k)=>s+((cpCyberDe(k)||[])[4]||0),0)}
function cpWzRender(){const el=$('#v-nova'),p=cw.passo,P=CPR.PAPEIS[cw.papel],err=cwErro(p);
 const passos=`<ol class="cpstep" aria-label="Passos">${CW_PASSOS.map((n,i)=>`<li class="${i<p?'feito':i===p?'agora':''}">${i<p?`<button data-a="cwIr" data-v="${i}" aria-label="Voltar para ${n}"><b>✓</b><span>${n}</span></button>`:`<span class="cpsn"><b>${i+1}</b><span>${n}</span></span>`}</li>`).join('')}</ol>`;
 let c='';
 if(p===0)c=`<h2>Quem é você na Rua?</h2>
  <section class="cpwsec cpwnome"><div><label class="cpwl" for="cwNome">Nome</label><input id="cwNome" data-cw="nome" value="${esc(cw.nome)}" placeholder="Ex.: Johnny Silva"></div><div><label class="cpwl" for="cwApel">Apelido na Rua</label><input id="cwApel" data-cw="apelido" value="${esc(cw.apelido)}" placeholder="Ex.: Ferrugem"></div><button class="btn" data-a="cwNomeAle" title="Sortear nome e apelido">🎲 Sortear</button></section>
  <section class="cpwsec"><h3 class="cpwt"><span>★</span>Fontes</h3><div class="cpmet cpfontes">${Object.entries(CPR.FONTES).map(([k,n])=>`<button class="card cpop${(cw.fontes||['core']).includes(k)?' on':''}" data-a="cwFonte" data-v="${k}" aria-pressed="${(cw.fontes||['core']).includes(k)}"${k==='core'?' disabled':''}><span class="cpopt"><b>${n}</b><em>${k==='core'?'Sempre':'Opcional'}</em></span><span class="mute">${k==='core'?'Night City em 2045: papéis, perícias, armas, armaduras e cyberware do livro.':'A era do anime, nos anos 2070: armas e cyberware de Edgerunners (o Sandevistan do David, Lâminas Louva-a-Deus), quickhacks pelo Neuroport, incidentes de Humanidade e novas tabelas de amigos e inimigos.'}</span></button>`).join('')}</div></section>
  <section class="cpwsec"><h3 class="cpwt"><span>1</span>Como criar</h3><div class="cpmet">${Object.entries(CW_MET).map(([k,[n,t]],i)=>`<button class="card cpop${cw.metodo===k?' on':''}" data-a="cwSet" data-k="metodo" data-v="${k}" aria-pressed="${cw.metodo===k}"><span class="cpopt"><b>${n}</b><em>${['Rápido','Médio','Detalhado'][i]}</em></span><span class="mute">${t}</span></button>`).join('')}</div></section>
  <section class="cpwsec"><h3 class="cpwt"><span>2</span>Papel</h3><div class="cppap">${Object.entries(CPR.PAPEIS).map(([k,x])=>`<button class="card cpop${cw.papel===k?' on':''}" data-a="cwSet" data-k="papel" data-v="${k}" aria-pressed="${cw.papel===k}"><b>${esc(x.n)}</b><span class="mute">${esc(x.tx)}</span><small>${esc(x.hab)}</small></button>`).join('')}</div>${P?`<p class="cpwinfo"><b>${esc(P.hab)}:</b> ${esc(P.habTx)}</p>`:''}</section>`;
 if(p===1){const t=CP_AT.reduce((s,k)=>s+(+cw.at[k]||0),0);
  c=`<h2>Atributos</h2><p class="mute">${esc(CW_MET[cw.metodo][1])}</p>${cw.metodo==='rato'?`<button class="btn pri" data-a="cwRola">🎲 Rolar 1d10${cw.rol?' de novo':''}</button>${cw.rol?` <span class="chip">Linha ${cw.rol}</span>`:''}`:cw.metodo==='edge'?`<button class="btn pri" data-a="cwRola">🎲 Rolar os 10 atributos${cw.rol?' de novo':''}</button>`:`<p><span class="chip">Pontos: <b>${t}</b> / ${CPR.REGRAS.ptsAtr}</span></p>`}
  <div class="cpats" style="margin-top:12px">${CPR.AT.map(([k,s,n],i)=>`<div class="card cpat"><span class="ttl" style="font-weight:800;color:var(--sup)">${s}</span><span class="big" style="font:800 30px var(--ff)">${cw.at[k]||'—'}</span><span class="sm mute" style="font-size:12px">${n}${cw.metodo==='edge'&&cw.rol?' · d10 '+cw.rol[i]:''}</span>${cw.metodo==='pacote'?`<div class="row" style="gap:4px;justify-content:center"><button class="btn sm" data-a="cwAt" data-k="${k}" data-v="-1" aria-label="Tirar 1 de ${n}">−</button><button class="btn sm" data-a="cwAt" data-k="${k}" data-v="1" aria-label="Pôr 1 em ${n}">+</button></div>`:''}</div>`).join('')}</div>
  ${cw.at.tco?(()=>{const pv=10+5*Math.ceil(((+cw.at.tco)+(+cw.at.fvo))/2);return`<div class="cpder">${[['PV',pv],['Gravemente ferido',Math.ceil(pv/2)],['Resistência à Morte',+cw.at.tco],['Humanidade',(+cw.at.emp)*10]].map(([n,v])=>`<div class="card"><span class="mute">${n}</span><b>${v}</b></div>`).join('')}</div>`})():''}`}
 if(p===2){const g=cwGasto(),L=cwLinhas(),rato=cw.metodo==='rato',P=cwPac();
  const txt=rato?'No Ratos de Rua as perícias vêm prontas do pacote do papel. O idioma nativo entra no 4 de graça.':cw.metodo==='edge'?'As 20 perícias do pacote do papel, cada uma entre 2 e 6, com 86 pontos. As marcadas ×2 custam o dobro. O idioma nativo entra no 4 de graça.':'86 pontos. As básicas começam no 2, nenhuma passa de 6 e as marcadas ×2 custam o dobro. O idioma nativo entra no 4 de graça.';
  const linha=l=>{const v=+cw.per[l[0]]||0,m=cwMin(l),esp=CP_MULTI.has(l[0])&&v>0?`<input class="cpesp" data-cw="espc.${l[0]}" value="${esc(cw.espc[l[0]]||'')}" placeholder="${l[0]==='instrumento'?'Qual instrumento?':l[0]==='ciencia'?'Qual ciência?':'Qual estilo?'}" aria-label="Especialização de ${esc(l[1])}">`:'';
   return`<div class="cpl"><span class="cpn">${esc(l[1])} <small class="mute">${l[2].toUpperCase()}${l[3]?' ×2':''}</small>${esp}</span>${rato?'':`<button class="btn sm ghost" data-a="cwPer" data-k="${l[0]}" data-v="-1" aria-label="Tirar 1 de ${esc(l[1])}"${v<=m?' disabled':''}>−</button>`}<b class="cpb">${v}</b>${rato?'':`<button class="btn sm ghost" data-a="cwPer" data-k="${l[0]}" data-v="1" aria-label="Pôr 1 em ${esc(l[1])}"${v>=6?' disabled':''}>+</button>`}</div>`};
  const grupo=k=>k==='rua'||k==='casa'?'edu':(cpPerDe(k)||[])[2];
  c=`<h2>Perícias</h2><p class="mute">${txt}</p><p><span class="chip">Pontos: <b>${g}</b> / 86</span></p><div class="cpperg">${cpColunas(Object.entries(CPR.G).map(([gk,gn])=>{const G=L.filter(l=>grupo(l[0])===gk);return[G.length+1,G.length?`<div class="card cpper"><h3>${gn}</h3>${G.map(linha).join('')}</div>`:'']}).filter(b=>b[1]))}</div>`}
 if(p===3){const pf=CPR.PAPFLUXO[cw.papel]||[],idi=cwIdiomas(),T=Object.fromEntries(CPR.FLUXO.map(t=>[t[0],t[1]]));
  const campo=(k,t)=>`<label class="cpfx"><span>${esc(t)}</span><textarea rows="1" data-cw="fluxo.${k}">${esc(cw.fluxo[k]||'')}</textarea></label>`;
  const grupo=(n,L)=>`<section class="card cpfg"><h3>${n}</h3>${L.join('')}</section>`;
  const G=[['Origem',['origem','familia','ambiente','crise']],['Aparência',['personalidade','roupa','cabelo','adorno']],['O que importa',['valoriza','pessoas','pessoa','posse','objetivo']]];
  c=`<h2>Fluxovida</h2><div class="cpwbar"><p class="mute">A história do seu personagem. Role tudo de uma vez ou escreva o que quiser em cada campo.</p><button class="btn pri" data-a="cwFluxo">🎲 Rolar tudo</button></div>
  <div class="cpfgs">${G.map(([n,L])=>grupo(n,L.filter(k=>T[k]).map(k=>campo(k,T[k])).concat(n==='Origem'?[`<div class="cpfx"><span>Idioma nativo (nível 4)</span>${idi.length?`<div class="chips">${idi.map(x=>`<button class="chip${(cw.idioma||idi[0])===x?' on':''}" data-a="cwSet" data-k="idioma" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:`<input data-cw="idioma" value="${esc(cw.idioma)}" placeholder="Qual idioma?">`}</div>`]:[]))).join('')}
  ${grupo('Relações',[['amigo','Amigos'],['inimigo','Inimigos'],['amor','Amores trágicos']].map(([k,t])=>campo(k,t)).concat((cw.fontes||[]).includes('cemk')?[`<div class="row" style="gap:6px;flex-wrap:wrap">${cpBtn('cwRelKit','🎲 Amigos (kit)','data-k="amigo"','btn sm ghost')}${cpBtn('cwRelKit','🎲 Inimigos (kit)','data-k="inimigo"','btn sm ghost')}${cpBtn('cwRelKit','🎲 Amor trágico (kit)','data-k="amor"','btn sm ghost')}</div>`]:[]))}
  ${pf.length?grupo('Do '+esc(P.n),pf.map((t,i)=>campo(cw.papel+'.'+i,t[0]))):''}</div>`}
 if(p===4){const P=cw.metodo!=='pacote'&&cwPac();
  const grupos=(L,tipo,nome)=>L.map((g,i)=>g.length<2?`<li>${esc(nome(g[0]))}</li>`:`<li class="cpesc" role="radiogroup" aria-label="Escolha um">${g.map((o,j)=>`<button class="chip${(+(cw[tipo][i])||0)===j?' on':''}" data-a="cwEsc" data-t="${tipo}" data-i="${i}" data-v="${j}" aria-pressed="${(+(cw[tipo][i])||0)===j}">${esc(nome(o))}</button>`).join('<span class="mute">ou</span>')}</li>`).join('');
  const cyNome=k=>{const c=cpCyberDe(k);return c?c[1]+' (Hum. '+c[5]+')':k};
  const kit=P?`<h3>Pacote do ${esc(CPR.PAPEIS[cw.papel].n)}</h3><p class="mute">Vem de graça. Onde houver “ou”, escolha um.</p><ul class="cpkit">${grupos(P.kit,'kit',cwOpcNome)}<li>Armorjack Leve na cabeça e no corpo (PB 11)</li></ul>
   <h3 style="margin-top:14px">Cyberware do pacote</h3><ul class="cpkit">${grupos(P.cyber,'cyb',cyNome)}</ul><p class="mute">Humanidade perdida: ${P.hum} (já descontada na ficha).</p>`:'';
  const compras=`<h3 style="margin-top:14px">${P?'Comprar mais armas':'Armas'}</h3>${cw.armas.map((k,i)=>{const a=CPR.ARMAS.find(x=>x[0]===k);return`<div class="cpl"><span class="cpn">${esc(a[1])} · ${a[2]}</span><span class="mute">${a[7]} eb</span><button class="btn sm ghost" data-a="cwArmaDel" data-i="${i}" aria-label="Tirar">✕</button></div>`}).join('')}<div class="cpadd"><select id="cwArma" aria-label="Arma">${CPR.ARMAS.filter(a=>cpFok(cw.fontes,a[0])).map(a=>`<option value="${a[0]}">${esc(a[1])} · ${a[2]} · ${a[7]} eb</option>`).join('')}</select><button class="btn sm" data-a="cwArma">+ Arma</button></div>
   ${P?'':`<h3 style="margin-top:14px">Armadura</h3><div class="grid cp2">${[['cabeca','Cabeça'],['corpo','Corpo']].map(([q,n])=>`<label>${n}<select data-cw="armad.${q}"><option value="">Nenhuma</option>${CPR.ARMAD.map(a=>`<option value="${a[0]}"${cw.armad[q]===a[0]?' selected':''}>${esc(a[1])} · PB ${a[2]} · ${a[4]} eb</option>`).join('')}</select></label>`).join('')}</div>`}
   <h3 style="margin-top:14px">${P?'Comprar mais cyberware':'Cyberware'}</h3>${cw.cyberX.map((k,i)=>{const y=cpCyberDe(k);return`<div class="cpl"><span class="cpn">${esc(y[1])} <small class="mute">${esc(y[2])} · Hum. ${y[5]}</small></span><span class="mute">${y[4]} eb</span><button class="btn sm ghost" data-a="cwCyberDel" data-i="${i}" aria-label="Tirar">✕</button></div>`}).join('')}<div class="cpadd"><select id="cwCyber" aria-label="Cyberware">${CP_PARTES.map(q=>{const L=CPR.CYBER.filter(c=>c[2]===q&&cpFok(cw.fontes,c[0]));return L.length?`<optgroup label="${q}">${L.map(c=>`<option value="${c[0]}">${esc(c[1])} · ${c[4]} eb · Hum. ${c[5]}</option>`).join('')}</optgroup>`:''}).join('')}</select><button class="btn sm" data-a="cwCyber">+ Cyberware</button></div>`;
  const neuro=(cw.fontes||[]).includes('cemk')?`<div class="card cpbox cpneuro"><label class="cpchk"><input type="checkbox" data-a="cwNeuro"${cw.neuro!==false?' checked':''}> <span><b>Instalar Neuroport ${CP_KIT_TAG}</b> Grátis na criação e sem perda de Humanidade, como manda o kit. Traz Link Neural, holofone, biomonitor, HUD, dois encaixes de chip e Plugue de Interface. Nos anos 2070, cyberware que não é médico exige Neuroport.</span></label></div>`:'';
  c=`<h2>Equipamento</h2><p class="mute">${cw.metodo==='pacote'?'2.550 eb para armas, armaduras, cyberware e o resto (mais 800 eb só para moda, anotados na ficha).':'Além do pacote, 500 eb para gastar agora ou guardar.'}</p><p><span class="chip">Sobram <b>${cwSobra()}</b> eb</span></p>${neuro}${kit}${compras}`}
 if(p===5){const t=cpCria(cw),k=cpCalc(t),x=t.cp,top=Object.entries(x.per).sort((a,b)=>b[1]-a[1]).slice(0,8);
  c=`<h2>Pronto para a rua</h2><div class="cprev">
  <section class="card cprevh"><div><span class="mute">${esc(CW_MET[cw.metodo][0])}</span>${cw.nome?`<h3>${esc(cw.nome)}</h3>`:`<input data-cw="nome" placeholder="Dê um nome antes de criar" aria-label="Nome" style="margin:4px 0">`}${cw.apelido?`<p class="cpalias">“${esc(cw.apelido)}”</p>`:''}<p>${esc(P.n)} · ${esc(P.hab)} ${CPR.REGRAS.habIni}</p></div>
   <div class="cpder">${[['PV',k.pv],['Grav. ferido',k.gf],['Humanidade',k.hum],['Dinheiro',x.eb+' eb']].map(([n,v])=>`<div class="card"><span class="mute">${n}</span><b>${v}</b></div>`).join('')}</div></section>
  <section class="card"><h3>Atributos</h3><div class="cprevat">${CPR.AT.map(([q,s])=>`<span><small>${s}</small><b>${q==='emp'?k.emp:x.at[q]}</b></span>`).join('')}</div></section>
  <section class="card"><h3>Melhores perícias</h3><ul class="cprevl">${top.map(([q,v])=>`<li>${esc((cpPerDe(q)||[0,q])[1])}<b>${v}</b></li>`).join('')}</ul></section>
  <section class="card"><h3>Equipamento</h3><ul class="cprevl">${x.armas.map(a=>`<li>${esc(a.n)}<b>${esc(a.dano)}</b></li>`).join('')}${['cabeca','corpo'].filter(q=>x.armad[q].k).map(q=>`<li>${esc(x.armad[q].n)} (${q==='cabeca'?'cabeça':'corpo'})<b>PB ${x.armad[q].pb}</b></li>`).join('')}${x.cyber.map(y=>`<li>${esc(y.n)}<b>Hum. ${y.hum}</b></li>`).join('')}</ul></section>
  </div>`}
 const res=p>0&&p<5&&P?`<aside class="card cpwres"><span class="mute">${esc(CW_MET[cw.metodo][0])}${(cw.fontes||[]).includes('cemk')?' · '+CP_KIT_TAG:''}</span><b class="cpwresn">${esc(cw.nome||'Sem nome')}</b><span>${esc(P.n)} · ${esc(P.hab)} ${CPR.REGRAS.habIni}</span>
  ${cw.at.tco?(()=>{const pv=10+5*Math.ceil(((+cw.at.tco)+(+cw.at.fvo))/2);return`<div class="cpresat">${CPR.AT.map(([q,s])=>`<span><small>${s}</small><b>${cw.at[q]||'—'}</b></span>`).join('')}</div><div class="cpresl"><span>PV <b>${pv}</b></span><span>Humanidade <b>${(+cw.at.emp)*10}</b></span></div>`})():'<p class="mute" style="margin:0;font-size:13px">Role ou distribua os atributos.</p>'}
  ${p>=2?`<div class="cpresl"><span>Perícias <b>${cwGasto()}</b> / 86</span></div>`:''}${p>=4?`<div class="cpresl"><span>Sobram <b>${cwSobra()}</b> eb</span></div>`:''}</aside>`:'';
 el.innerHTML=`<div class="cpwz${res?' comres':''}">${passos}<div class="cpwcorpo"><div>${c}</div>${res}</div></div>${err?`<p class="info" role="status" style="margin-top:12px">${esc(err)}</p>`:''}<div class="nav"><button class="btn" data-a="${p?'cwVolta':'cancelar'}">${p?'← Voltar':'Cancelar'}</button><button class="btn pri" data-a="${p===5?'cwCria':'cwSegue'}"${err?' disabled':''}>${p===5?'Criar ficha':'Continuar →'}</button></div></div>`}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('#v-nova [data-cw]');if(!el||!cw)return;const L=el.dataset.cw.split('.');let o=cw;const k=L.pop();
 if(L[0]==='espc'){cw.espc[k]=el.value;return}if(L[0]==='fluxo'&&L.length>1){cw.fluxo[L.slice(1).join('.')+'.'+k]=el.value}else{L.forEach(x=>o=o[x]);o[k]=el.value}cpWzRender()});
document.addEventListener('input',e=>{const el=e.target.closest&&e.target.closest('#v-nova input[data-cw=nome],#v-nova input[data-cw=apelido]');if(el&&cw)cw[el.dataset.cw]=el.value});
Object.assign(act,{
 cwSet(b){const k=b.dataset.k,v=b.dataset.v,muda=cw[k]!==v;cw[k]=v;
  /* trocar papel ou método recomeça os atributos; o Pacote Completo começa com 6 em tudo e 7 em INT e REF (62) */
  if(muda&&(k==='papel'||k==='metodo')){cw.at={};cw.rol=null;cw.per={};cw.kit={};cw.cyb={};if(cw.metodo==='pacote'){CP_AT.forEach(q=>cw.at[q]=6);cw.at.int=7;cw.at.ref=7}}cpWzRender()},
 cwRola(){if(cw.metodo==='rato')cwRolaRato();else cwRolaEdge();cpWzRender()},
 cwAt(b){const k=b.dataset.k,v=(+cw.at[k]||0)+(+b.dataset.v);cw.at[k]=Math.max(CPR.REGRAS.atrMin,Math.min(CPR.REGRAS.atrMax,v));cpWzRender()},
 cwPer(b){const k=b.dataset.k,l=cwLinha(k);if(!l||cw.metodo==='rato')return;const v=(+cw.per[k]||0)+(+b.dataset.v);cw.per[k]=Math.max(cwMin(l),Math.min(6,v));cpWzRender()},
 cwEsc(b){const t=b.dataset.t;if(t!=='kit'&&t!=='cyb')return;cw[t][b.dataset.i]=+b.dataset.v;cpWzRender()},
 cwCyber(){const k=($('#cwCyber')||{}).value;if(cpCyberDe(k))cw.cyberX.push(k);cpWzRender()},
 cwCyberDel(b){cw.cyberX.splice(+b.dataset.i,1);cpWzRender()},
 cwFluxo(){cwFluxoTudo();cpWzRender()},
 cwArma(){const k=($('#cwArma')||{}).value;if(k)cw.armas.push(k);cpWzRender()},
 cwArmaDel(b){cw.armas.splice(+b.dataset.i,1);cpWzRender()},
 cwSegue(){if(cwErro(cw.passo))return;cw.passo++;if(cw.passo===2&&!Object.keys(cw.per).length)cwPerIni();cpWzRender();scrollTo(0,0)},
 cwRelKit(b){const T=CPR.REL_CEMK,k=b.dataset.k,d=n=>Math.floor(Math.random()*n),pessoa=t=>T[t][d(6)]+' Papel: '+T.papel[d(10)]+'. Círculo: '+T.circulo[d(10)]+'.';
  if(k==='amor'){cw.fluxo.amor=T.amor[d(6)];cpWzRender();return}const n=1+d(6),q=n===1?0:n===6?2:1;cw.fluxo[k]=q?Array.from({length:q},()=>pessoa(k)).join(' / '):(k==='amigo'?'Nenhum amigo com quem contar.':'Nenhum inimigo. Ainda.');cpWzRender()},
 cwNeuro(){},
 cwFonte(b){const k=b.dataset.v;if(k==='core'||!CPR.FONTES[k])return;const s=new Set(cw.fontes||['core']);s.has(k)?s.delete(k):s.add(k);cw.fontes=['core',...[...s].filter(z=>z!=='core')];cw.armas=cw.armas.filter(a=>cpFok(cw.fontes,a));cw.cyberX=cw.cyberX.filter(a=>cpFok(cw.fontes,a));cpWzRender()},
 cwNomeAle(){const r=L=>L[Math.floor(Math.random()*L.length)];cw.nome=r(CW_NOMES)+' '+r(CW_SOBRE);cw.apelido=r(CW_APEL);cpWzRender()},
 cwIr(b){const i=+b.dataset.v;if(i>=0&&i<cw.passo){cw.passo=i;cpWzRender();scrollTo(0,0)}},
 cwVolta(){cw.passo=Math.max(0,cw.passo-1);cpWzRender();scrollTo(0,0)},
 cwCria(){const f=cpCria(cw);fichas[f.id]=f;save(f);cw=null;openFicha(f.id)}});
/* ---------- Tomo do Cyberpunk RED: verbetes montados do catálogo, com busca ---------- */
const CPT={q:'',c:'',f:''};
const CPT_CAT=[['papeis','Papéis'],['pericias','Perícias'],['armas','Armas'],['armaduras','Armaduras'],['cyberware','Cyberware'],['equip','Equipamentos'],['pacotes','Pacotes dos papéis'],['lesoes','Lesões críticas'],['fluxovida','Fluxovida'],['regras','Regras básicas']];
const CPT_REGRAS=[
 ['Testes','Role 1d10 e some o atributo e o nível da perícia. Para vencer, o total tem de passar da Dificuldade (DV) ou da rolagem de quem se opõe.'],
 ['10 explode, 1 implode','Tirou 10 no d10: role mais um d10 e some. Tirou 1: role mais um d10 e subtraia. Isso só acontece uma vez por teste.'],
 ['Pontos de Vida','PV = 10 + 5 × (média de TCO e FVO, arredondada para cima). Com metade dos PV ou menos (arredondado para cima), fica Gravemente Ferido: −2 em todos os testes.'],
 ['Mortalmente Ferido','Com 0 PV: −4 em todos os testes e −6 em MOV (mínimo 1). No começo de cada turno, faz a Resistência à Morte: 1d10 abaixo do TCO para continuar vivo; 10 sempre falha, e cada rolagem seguida soma +1.'],
 ['Armadura','A armadura tira o seu PB do dano de cada acerto que a atravessa, e o PB cai 1 a cada acerto que passa. Armas brancas tratam o PB pela metade (arredondado para cima). Armaduras pesadas tiram pontos de REF, DES e MOV.'],
 ['Lesões críticas','Dois ou mais 6 nos dados de dano: o alvo sofre 5 de dano direto nos PV e uma lesão crítica (no corpo, ou na cabeça se o tiro foi mirado nela).'],
 ['Humanidade','Humanidade = EMP × 10. Cada cyberware tira Humanidade, e o EMP atual é a Humanidade dividida por 10. Humanidade abaixo de zero leva à ciberpsicose.'],
 ['Sorte','Antes de rolar, gaste pontos de SOR para somar ao teste. Eles voltam no começo de cada sessão.'],
 ['Pontos de Melhoria','Subir uma perícia custa o nível novo × 20 PM (o dobro nas perícias ×2). Subir a Habilidade do Papel custa o nível novo × 60 PM.'],
 ['Habilidade do Papel','Cada papel tem a sua, que começa no nível 4 e funciona como uma perícia própria do papel.']];
function cptVerbetes(){if(cptVerbetes.L)return cptVerbetes.L;const C=CPR,L=[],G=C.G;
 Object.values(C.PAPEIS).forEach(p=>L.push({c:'papeis',n:p.n,tx:p.tx,fx:[['Habilidade do Papel',p.hab],['O que faz',p.habTx]]}));
 C.PER.forEach(p=>L.push({c:'pericias',n:p[1],tx:p[6],fx:[['Grupo',G[p[2]]],['Atributo',p[3].toUpperCase()],...(p[4]?[['Custo','×2']]:[]),...(p[5]?[['Básica','começa no 2']]:[])]}));
 C.ARMAS.forEach(a=>L.push({c:'armas',src:(C.SRC||{})[a[0]],n:a[1],tx:a[9]||'',fx:[['Dano',a[2]],...(a[3]?[['Munição',a[3]]]:[]),['CDT',String(a[4])],['Mãos',String(a[5])],['Ocultável',a[6]?'sim':'não'],['Custo',a[7]+' eb'],['Perícia',(C.PER.find(p=>p[0]===a[8])||[])[1]||'']]}));
 C.ARMAD.forEach(a=>L.push({c:'armaduras',n:a[1],tx:'',fx:[['PB',String(a[2])],['Penalidade',a[3]?a[3]+' em REF, DES e MOV':'nenhuma'],['Custo',a[4]+' eb']]}));
 [['corpo','Corpo'],['cabeca','Cabeça']].forEach(([q,n])=>C.CRIT[q].forEach((l,i)=>L.push({c:'lesoes',n:l[0],tx:l[1],fx:[['Local',n],['2d6',String(i+2)],['Reparo rápido',l[2]||'—'],['Tratamento',l[3]||'—']]})));
 (C.CYBER||[]).forEach(y=>L.push({c:'cyberware',src:(C.SRC||{})[y[0]],n:y[1],tx:y[7],fx:[['Tipo',y[2]],['Instalação',y[3]],['Custo',y[4]+' eb'],['Humanidade',y[5]+(y[6]?' na criação; depois '+y[6]:'')]]}));
 Object.entries(C.PACOTES||{}).forEach(([k,P])=>{const nm=q=>(cwLinha(q)||[0,q])[1];L.push({c:'pacotes',n:C.PAPEIS[k].n+': pacote inicial',tx:'Ratos de Rua usam os níveis abaixo; Edgerunners dividem 86 pontos entre as mesmas 20 perícias (de 2 a 6). Onde houver “ou”, escolha um.',
  fx:[['Perícias',Object.entries(P.per).map(([q,v])=>nm(q)+' '+v).join(', ')],['Armadura','Armorjack Leve na cabeça e no corpo'],['Humanidade perdida',String(P.hum)]],
  lista:[...P.kit.map(g=>g.map(cwOpcNome).join(' ou ')),...P.cyber.map(g=>g.map(q=>(cpCyberDe(q)||[0,q])[1]).join(' ou ')+' (cyberware)')]})});
 C.FLUXO.forEach(t=>L.push({c:'fluxovida',n:t[1],tx:'Role 1d10 ou escolha.',lista:t[3]}));
 Object.entries(C.PAPFLUXO).forEach(([k,T])=>T.forEach(t=>L.push({c:'fluxovida',n:C.PAPEIS[k].n+': '+t[0],tx:t[1]==='esc'?'Escolha um.':'Role 1'+t[1]+' ou escolha.',lista:t[2]})));
 CPT_REGRAS.forEach(([n,tx])=>L.push({c:'regras',n,tx,fx:[]}));
 (C.ITENS0||[]).forEach(i=>L.push({c:'equip',src:'cemk',n:i[1],tx:i[3],fx:[['Custo',i[2]+' eb']]}));
 if(C.QH_REGRA){L.push({c:'regras',src:'cemk',n:'Quickhacks pelo Neuroport',tx:C.QH_REGRA,fx:[],lista:C.QUICKHACKS.map(q=>q[0]+' (DV'+q[1]+'): '+q[2])});
  L.push({c:'regras',src:'cemk',n:'Perda e ganho de Humanidade',tx:C.HUM_REGRA,fx:[],lista:[...C.HUM_PERDA.map(([d,t])=>'Perda '+d+': '+t),...C.HUM_GANHO.map(([d,t])=>'Ganho '+d+': '+t)]});
  [['amigo','Amigos: quem são'],['inimigo','Inimigos: quem são'],['papel','Amigos e inimigos: papel'],['circulo','Amigos e inimigos: círculo'],['amor','Amor trágico: o que aconteceu']].forEach(([k,n])=>L.push({c:'fluxovida',src:'cemk',n,tx:'Role 1d'+C.REL_CEMK[k].length+' ou escolha.',lista:C.REL_CEMK[k]}))}
 return cptVerbetes.L=L}
function cpTomo(){const el=$('#v-tomo'),L=cptVerbetes(),q=semAc(CPT.q.trim()),cat=CPT.c;
 const l=L.filter(e=>(!cat||e.c===cat)&&(!CPT.f||(CPT.f==='cemk'?e.src==='cemk':e.src!=='cemk'))&&(!q||semAc([e.n,e.tx,...(e.fx||[]).flat(),...(e.lista||[])].join(' ')).includes(q)));
 const ver=e=>`<article class="card cptv"><h3>${esc(e.n)}${e.src==='cemk'?' '+CP_KIT_TAG:''}</h3>${e.tx?`<p>${esc(e.tx)}</p>`:''}${(e.fx||[]).length?`<dl>${e.fx.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}${e.lista?`<ol>${e.lista.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</article>`;
 el.innerHTML=`<header class="cptc"><h1>Tomo de Cyberpunk RED</h1><p class="mute">Papéis, perícias, equipamento e regras que a ficha usa, em ${L.length} verbetes.</p>
 <input type="search" id="cptq" value="${esc(CPT.q)}" placeholder="Buscar: Netrunner, Fuzil, Humanidade…" aria-label="Buscar no Tomo"></header>
 <div class="chips" style="margin:10px 0 14px"><button class="chip${cat?'':' on'}" data-a="cptCat" data-v="">Tudo</button>${CPT_CAT.map(([k,n])=>`<button class="chip${cat===k?' on':''}" data-a="cptCat" data-v="${k}">${n}</button>`).join('')}</div>
 <div class="chips" style="margin:-4px 0 14px">${[['','Todas as fontes'],...Object.entries(CPR.FONTES)].map(([k,n])=>`<button class="chip${CPT.f===k?' on':''}" data-a="cptFonte" data-v="${k}">${n}</button>`).join('')}</div><p class="mute" id="cptn">${l.length} ${l.length===1?'verbete':'verbetes'}</p><div class="cptl">${l.map(ver).join('')||'<p class="info">Nada encontrado.</p>'}</div>`;
 const i=$('#cptq');i.oninput=()=>{CPT.q=i.value;const p=i.selectionStart;cpTomo();const j=$('#cptq');j.focus();try{j.setSelectionRange(p,p)}catch(e){}}}
Object.assign(act,{cptCat(b){CPT.c=b.dataset.v;cpTomo()}});
/* ---------- fundo animado do modo Cyberpunk: chuva neon sobre a cidade ----------
   Só na tela inicial, com a animação ligada e sem "movimento reduzido". CF.ev: ''|'dez'|'um' (reação ao d10). */
var CF={raf:0,t:0,ult:0,w:0,h:0,k:1,gotas:[],predios:[],fa:[],ev:'',evT:0,gl:0};
function cfPode(){return view==='inicio'&&modoSis()==='cpr'&&!document.hidden&&!brQuieto()&&brLig()&&!$('#loginTela')}
function cfMede(){const c=$('#cpfundo');CF.k=Math.min(1.5,devicePixelRatio||1);CF.w=innerWidth;CF.h=innerHeight;c.width=Math.round(CF.w*CF.k);c.height=Math.round(CF.h*CF.k);
 const n=Math.round(Math.max(40,Math.min(130,CF.w*CF.h/9000)));CF.gotas=Array.from({length:n},()=>cfGota({},true));
 CF.predios=[];let x=-10;while(x<CF.w+10){const w=30+Math.random()*70,h=CF.h*(.1+Math.random()*.24),jan=[];for(let yy=10;yy<h-8;yy+=12)for(let xx=6;xx<w-6;xx+=10)if(Math.random()<.3)jan.push([xx,yy,Math.random()<.5?0:Math.random()<.6?1:2,Math.random()]);CF.predios.push({x,w,h,jan});x+=w+2+Math.random()*8}}
function cfGota(g,ini){g.x=Math.random()*CF.w;g.y=ini?Math.random()*CF.h:-40-Math.random()*CF.h*.3;g.l=10+Math.random()*26;g.v=280+Math.random()*420;g.a=.12+Math.random()*.25;return g}
function cfIni(){const c=$('#cpfundo');if(!c||!CF)return;if(!cfPode()){cfPara();return}if(!CF.gotas.length||CF.w!==innerWidth||CF.h!==innerHeight)cfMede();c.classList.add('on');if(!CF.raf){CF.ult=performance.now();CF.raf=requestAnimationFrame(cfPasso)}}
function cfPara(){if(!CF)return;if(CF.raf)cancelAnimationFrame(CF.raf);CF.raf=0;const c=$('#cpfundo');if(c)c.classList.remove('on')}
var CF_COR=['0,229,255','255,51,85','245,230,0'];
function cfPasso(now){if(!cfPode()){cfPara();return}CF.raf=requestAnimationFrame(cfPasso);if(now-CF.ult<33)return;const dt=Math.min(.1,(now-CF.ult)/1000);CF.ult=now;CF.t+=dt;
 const x=$('#cpfundo').getContext('2d'),W=CF.w,H=CF.h,ev=CF.ev&&now<CF.evT?CF.ev:'';if(!ev)CF.ev='';
 x.setTransform(CF.k,0,0,CF.k,0,0);x.clearRect(0,0,W,H);
 /* chuva: ciano; dourada e rápida no 10; vermelha, lenta e tremida no 1 */
 const cor=ev==='dez'?'245,230,0':ev==='um'?'255,51,85':'0,229,255',vel=ev==='dez'?2.2:ev==='um'?.35:1;x.lineWidth=1.2;
 for(const g of CF.gotas){g.y+=g.v*vel*dt;if(g.y-g.l>H)cfGota(g);const jx=ev==='um'?(Math.random()-.5)*6:0;x.strokeStyle=`rgba(${cor},${g.a})`;x.beginPath();x.moveTo(g.x+jx,g.y-g.l);x.lineTo(g.x+jx,g.y);x.stroke()}
 /* cidade: silhuetas com janelas que piscam; todas acesas no 10, apagadas no 1 */
 for(const p of CF.predios){const y0=H-p.h;x.fillStyle='rgba(8,10,18,.92)';x.fillRect(p.x,y0,p.w,p.h);x.strokeStyle='rgba(0,229,255,.18)';x.strokeRect(p.x+.5,y0+.5,p.w-1,p.h);
  for(const j of p.jan){let a=ev==='um'?.03:ev==='dez'?.85:(.25+.35*Math.max(0,Math.sin(CF.t*(.6+j[3])+j[3]*40)));if(!ev&&j[3]<.04&&Math.random()<.08)a=0;x.fillStyle=`rgba(${ev==='dez'?CF_COR[2]:CF_COR[j[2]]},${a})`;x.fillRect(p.x+j[0],y0+j[1],5,6)}}
 /* faíscas do 10 */
 CF.fa=CF.fa.filter(f=>(f.t+=dt)<f.d);for(const f of CF.fa){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=380*dt;x.fillStyle=`rgba(245,230,0,${1-f.t/f.d})`;x.fillRect(f.x,f.y,2.4,2.4)}
 /* faixa de glitch de vez em quando (sempre no 1) */
 if(ev==='um'||Math.random()<.006)CF.gl=.12;if(CF.gl>0){CF.gl-=dt;const y=Math.random()*H,hh=2+Math.random()*10;x.fillStyle=`rgba(${ev==='um'?'255,51,85':'0,229,255'},.13)`;x.fillRect(0,y,W,hh)}}
/* reação ao resultado do d10 da tela inicial */
function cfEvento(n){const b=document.body,tipo=n===10?'dez':n===1?'um':'';clearTimeout(cfEvento.t);b.dataset.d10=tipo;if(!tipo)return;
 CF.ev=tipo;CF.evT=performance.now()+(tipo==='dez'?1800:1600);
 if(tipo==='dez'&&CF.raf){const r=$('#d10wrap').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,v=140+Math.random()*420;CF.fa.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:0,d:.7+Math.random()*.8})}}
 cfEvento.t=setTimeout(()=>{b.dataset.d10=''},tipo==='dez'?1800:1600)}
addEventListener('resize',()=>{if(CF.raf){CF.gotas=[];cfIni()}});
if(typeof view!=='undefined'&&view==='inicio')brIni();
/* o que o carregamento das pastas anteriores deixou para quando o Cyberpunk existisse: catálogo com as criações da Oficina e fichas arrumadas */
cpHbInject();for(const id in fichas)if(ehCpr(fichas[id])){try{cpNorm(fichas[id])}catch(e){}}
