(()=>{const out=[],C=window.CONT;let n=0;const ruim=x=>out.push(x),mg=m=>MG.porNome[String(m).toLowerCase()];
const base=clone(Object.values(fichas)[0]||(exemplo(),Object.values(fichas)[0]));
const mk=x=>norm({...clone(base),id:'zz',feats:[],fe:{},fer:undefined,rsx:{},res:{},tl:[],itens:[],defesa:[],defVest:'',defEsc:'',caBonus:0,armadura:'nenhuma',escudo:false,classes:[{c:'ladino',n:5,sk:''}],attr:{for:10,des:14,con:16,int:10,sab:10,car:10},...x});
/* nomes citados existem */
for(const p in C.SUB)for(const c in C.SUB[p].sub){if(!CL[c])ruim('classe '+c);for(const k in C.SUB[p].sub[c]){const s=C.SUB[p].sub[c][k];n++;Object.values(s.mag||{}).flat().forEach(m=>{if(!mg(m))ruim('magia '+s.n+': '+m)});(s.rs||[]).forEach(r=>{if(!s.f.some(x=>x[0]<=(r.nv||3)))ruim('recurso '+s.n+': '+r.n)})}}
for(const k in C.RACAS){const e=C.RACAS[k];n++;(e.t.mag||[]).forEach(m=>{if(!mg(m.n))ruim('magia '+k+': '+m.n)});[...(e.t.res||[]),...(e.t.imu||[])].forEach(d=>{if(!DTIPOS.includes(d))ruim('dano '+k+': '+d)});[...(e.sk||[]),...((e.ex||{}).of||[])].forEach(q=>{if(!SKN[q])ruim('perícia '+k+': '+q)})}
for(const k in C.BG14){const b=C.BG14[k];n++;b[2].forEach(q=>{if(!SKN[q])ruim('perícia '+k+': '+q)});(b[3].fixo||[]).forEach(q=>{if(!PROFS.FN[q])ruim('ferramenta '+k+': '+q)})}
/* todo livro citado tem nome e um selo só */
const pks=new Set();for(const c in R.SUB)Object.values(R.SUB[c]).forEach(s=>pks.add(s.pk));[SP,P14.RACAS,P14.BGS,CL,TL.T].forEach(o=>Object.values(o).forEach(v=>pks.add(v.pk)));pks.delete(undefined);pks.delete('hb');pks.forEach(p=>{if(!PACKS[p])ruim('livro sem nome '+p)});OPC.forEach(p=>{if(!PACKS[p])ruim('livro sem nome '+p);if(!OF24.includes(p)&&p!=='yan'&&!PACKS[p+'14'])ruim('sem versão 2014 '+p)});
[['phb24','of'],[undefined,'of'],['tce14','of'],['ftd','of'],['fr24','of'],['mi14','ua'],['uat','ua'],['bh14','hb'],['ee214','hb'],['ee2','hb'],['crm14','hb'],['tdr','hb'],['exe14','hb'],['ww24','of'],['psa14','ua'],['hb','hb'],['na','hb']].forEach(([p,s])=>{if(seloDe(p)!==s)ruim('selo '+p+' '+seloDe(p))});
/* 2014 e 2024 não se misturam */
const d14=mk({sis:'2014',packs:optL('2014')}),d24=mk({sis:'2024',packs:optL('2024')});
for(const c in R.SUB)for(const k in R.SUB[c]){const s=R.SUB[c][k];if(OF24.includes(s.pk)&&okPk(d14,s))ruim('2024 em ficha 2014 '+k);if(s.pk==='tce14'&&okPk(d24,s))ruim('2014 em ficha 2024 '+k)}
if(optL('2014').some(p=>OF24.includes(p)))ruim('livro de 2024 na lista de 2014');
for(const k in C.RACAS){if(C.RACAS[k].v==='24'&&P14.RACAS[k])ruim('raça 2024 em 2014 '+k);if(C.RACAS[k].v==='14'&&SP[k])ruim('raça 2014 em 2024 '+k)}
/* abre a ficha com cada raça nova e cada antecedente */
for(const sis of['2014','2024']){const S=SPT({sis});for(const k in C.RACAS){if(!S[k])continue;for(const lv of[1,20])try{const f=mk({sis,packs:optL(sis),especie:k,classes:[{c:'ladino',n:lv,sk:''}]});fichas.zz=f;cur='zz';const x=calc(f);if(!isFinite(x.ca)||!isFinite(x.pv))ruim('NaN '+k);for(const t of['combate','carac','magias','perso']){tab=t;renderFicha()}}catch(e){ruim(sis+' '+k+' '+e.message)}}}
for(const k in P14.BGS)try{fichas.zz=mk({sis:'2014',packs:optL('2014'),bg:k});cur='zz';tab='carac';renderFicha()}catch(e){ruim('antecedente '+k+' '+e.message)}
for(const k in C.TAL)try{const s24=!TL.T[k+'_14'],f=mk({sis:s24?'2024':'2014',packs:optL(s24?'2024':'2014')});addFeat(f,k+(s24?'':'_14'),{src:'x',a:TL.T[k].a==='todos'?'for':(TL.T[k].a||[])[0]});if(f.tl.length!==1)ruim('talento '+k);allRes(f,calc(f))}catch(e){ruim('talento '+k+' '+e.message)}
/* antecedentes de 2024 completos */
for(const k in C.BG24){const b=C.BG24[k],x=PROFS.BGX['2024'][k];n++;if(new Set(b[2]).size!==3||b[2].some(a=>!AN[a]))ruim('atributos '+k);b[3].forEach(q=>{if(!SKN[q])ruim('perícia '+k+': '+q)});if(!(TL.T[b[4]]||{}).n||!(TL.T[b[4]].cat==='origem'||b[1]==='rv24'&&TL.T[b[4]].cat==='sombria'))ruim('talento '+k);if(!PROFS.FN[b[5]]&&!(x.esc&&['Jogos','Instrumentos','Artesão'].includes(b[5])))ruim('ferramenta '+k);b[6].forEach(w=>{if(!WP.some(y=>y[0]===w))ruim('arma '+k+': '+w)});b[7].forEach(i=>{if(typeof i==='string'&&!TL.I[i])ruim('item '+k+': '+i)});if(optsBg({sis:'2024',packs:[]},'').includes('value="'+k+'"'))ruim('antecedente aparece sem o livro '+k);if(!optsBg({sis:'2024',packs:[b[1]]},'').includes('value="'+k+'"'))ruim('antecedente some com o livro '+k);if(P14.BGS[k])ruim('antecedente de 2024 em 2014 '+k)}
/* números que a raça aplica sozinha */
[['humano',12,2],['tortuga',17,2],['loxodonte',15,2],['locathah',14,2],['forjado',13,2],['harengon',12,5],['thrikreen',15,2]].forEach(([e,ca,ini])=>{const c=calc(mk({sis:'2014',especie:e}));if(c.ca!==ca||c.ini!==ini)ruim(`${e}: CA ${c.ca} (esperado ${ca}), iniciativa ${c.ini} (esperado ${ini})`)});
if(bonusRaca({sis:'2014',especie:'linhagem',re:['for']}).for!==2)ruim('linhagem personalizada não dá +2');
const f=mk({sis:'2014',packs:['tce'],classes:[{c:'guerreiro',n:11,sk:'tce14_psiquico'}]}),r=allRes(f,calc(f)).find(x=>x.n==='Energia Psiônica');if(!r||r.max!==8||r.roll!=='1d10')ruim('dado psiônico '+JSON.stringify(r));
delete fichas.zz;return{falhas:out,n}})()
