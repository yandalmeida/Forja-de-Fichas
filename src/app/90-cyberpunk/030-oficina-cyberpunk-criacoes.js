/* ---------- Oficina de Cyberpunk: criações guardadas em HB (tipos cpr_*), injetadas no catálogo CPR com chave hb_<id> ---------- */
const CPO_T={cpr_arma:['Arma','Armas','⚔','Dano, munição, cadência e a perícia usada. Aparece na ficha e na criação.'],cpr_armd:['Armadura','Armaduras','🛡','Poder de bloqueio (PB) e penalidade. Aparece na ficha e na criação.'],
 cpr_cyber:['Cyberware','Cyberware','⚡','Parte do corpo, custo e Humanidade perdida. Aparece no catálogo de cyberware.'],cpr_item:['Item','Equipamentos','🎒','Equipamento, roupas e outras coisas, com preço e descrição.'],
 cpr_qh:['Quickhack','Quickhacks','💥','Nome, dificuldade (DV) e efeito. Aparece na lista de quickhacks das fichas que usam o Edgerunners Mission Kit e no Tomo.'],
 cpr_tok:['Token','Tokens','👤','Imagem, moldura e cores do token dos seus personagens na mesa.'],
 cpr_pnj:['PNJ','PNJs','👥','Inimigo ou aliado pronto para a mesa: PV, PB, REF, Evasão e até 3 armas. Aparece no Novo token das mesas de Cyberpunk, junto dos inimigos do livro.']};
const CPO_NIV=[['capanga','Capanga'],['tenente','Tenente'],['mini','Mini-chefe'],['chefe','Chefe']];
const CPO={t:'cpr_arma',ed:null};
const CPO_PER=['armas_curtas','fuzil','automatica','armas_pesadas','arqueirismo','armas_brancas','briga','artes_marciais'];
function cpHbInject(){if(!window.CPR)return;/* roda no carregamento, antes das constantes desta seção: só listas locais aqui */const PER=['armas_curtas','fuzil','automatica','armas_pesadas','arqueirismo','armas_brancas','briga','artes_marciais'],PARTES=['Neural','Ciberóptico','Ciberáudio','Interno','Externo','Cibermoda','Ciberbraço','Ciberperna','Borgware','Outro'];['ARMAS','ARMAD','CYBER'].forEach(k=>{CPR[k]=CPR[k].filter(x=>!String(x[0]).startsWith('hb_'))});if(window.CPR_INI)window.CPR_INI=window.CPR_INI.filter(x=>!String(x.k).startsWith('hb_'));CPR.ITENS=(CPR.ITENS0||[]).slice();if(!CPR.QH0)CPR.QH0=(CPR.QUICKHACKS||[]).slice();CPR.QUICKHACKS=CPR.QH0.slice();
 Object.values(HB).forEach(o=>{if(!o||o.deleted||!String(o.tipo).startsWith('cpr_'))return;const k='hb_'+o.id,n=(o.nome||'Sem nome').trim()+' ✦';
  if(o.tipo==='cpr_arma')CPR.ARMAS.push([k,n,o.dano||'2d6',+o.cap?String(+o.cap):'',Math.max(1,+o.cdt||1),+o.maos===2?2:1,o.oc?1:0,Math.max(0,+o.custo||0),PER.includes(o.per)?o.per:'armas_curtas',o.esp||'']);
  if(o.tipo==='cpr_armd')CPR.ARMAD.push([k,n,Math.max(0,Math.min(30,+o.pb||0)),-Math.abs(+o.pen||0),Math.max(0,+o.custo||0)]);
  if(o.tipo==='cpr_cyber')CPR.CYBER.push([k,n,PARTES.includes(o.parte)?o.parte:'Outro',o.inst||'Clínica',Math.max(0,+o.custo||0),Math.max(0,+o.hum||0),o.dado||'',o.tx||'']);
  if(o.tipo==='cpr_item')CPR.ITENS.push([k,n,Math.max(0,+o.custo||0),o.tx||'']);
  if(o.tipo==='cpr_qh')CPR.QUICKHACKS.push([n,[6,8,10,12].includes(+o.dv)?+o.dv:6,o.tx||'',k]);
  if(o.tipo==='cpr_pnj'&&window.CPR_INI){const N=(v,a,b,d)=>{v=Math.round(+v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};window.CPR_INI.push({k,n,nivel:['capanga','tenente','mini','chefe'].includes(o.nivel)?o.nivel:'capanga',pv:N(o.pv,1,999,20),pb:{cab:N(o.pbc,0,30,0),corpo:N(o.pb,0,30,0)},at:{ref:N(o.ref,0,20,6),mov:N(o.mov,0,20,4)},esq:N(o.esq,0,40,0),...(+o.aut>0?{aut:N(o.aut,0,40,0)}:{}),armas:(Array.isArray(o.armas)?o.armas:[]).slice(0,3).map(w=>({n:String(w.n||'Arma').slice(0,60),tp:String(w.tp||'pistola'),dano:String(w.dano||'2d6').slice(0,20),base:N(w.base,0,40,10),cdt:N(w.cdt,1,9,1),...(+w.cap>0?{cap:N(w.cap,1,999,1),mun:N(w.cap,1,999,1)}:{}),...(w.tags?{tags:String(w.tags).split(',').map(x=>x.trim()).filter(Boolean).slice(0,6)}:{})})),cyber:[],equip:[],nota:String(o.tx||'').slice(0,300),hb:1})}});
 if(typeof cpDataPoolInvalida==='function')cpDataPoolInvalida()}
function cpoResumo(o){if(o.tipo==='cpr_arma')return`${o.dano||'2d6'} · ${(cpPerDe(o.per)||[0,''])[1]}${+o.cap?' · '+o.cap+' tiros':''} · ${+o.custo||0} eb`;if(o.tipo==='cpr_armd')return`PB ${+o.pb||0}${+o.pen?' · −'+Math.abs(+o.pen)+' REF/DES/MOV':''} · ${+o.custo||0} eb`;
 if(o.tipo==='cpr_cyber')return`${o.parte||'Outro'} · Hum. ${+o.hum||0}${o.dado?' ('+o.dado+')':''} · ${+o.custo||0} eb`;if(o.tipo==='cpr_qh')return`DV${+o.dv||6}${o.tx?' · '+o.tx.slice(0,70):''}`;if(o.tipo==='cpr_pnj')return`${(CPO_NIV.find(x=>x[0]===o.nivel)||CPO_NIV[0])[1]} · PV ${+o.pv||0} · PB ${+o.pbc||0}/${+o.pb||0} · REF ${+o.ref||0}${(o.armas||[]).length?' · '+o.armas.map(w=>w.n).join(', '):''}`;return`${+o.custo||0} eb${o.tx?' · '+o.tx.slice(0,60):''}`}
function cpoForm(o){const v=k=>esc(o[k]==null?'':o[k]),inp=(k,n,t='text',ex='')=>`<label>${n}<input id="cpo-${k}" type="${t}" value="${v(k)}"${t==='number'?' inputmode="numeric"':''}${ex}></label>`;
 let c=inp('nome','Nome');
 if(o.tipo==='cpr_arma')c+=inp('dano','Dano (ex.: 3d6)')+`<label>Perícia<select id="cpo-per">${CPO_PER.map(k=>`<option value="${k}"${o.per===k?' selected':''}>${esc(cpPerDe(k)[1])}</option>`).join('')}</select></label>`+inp('cap','Munição (pente)','number')+inp('cdt','Cadência (CDT)','number')+`<label>Mãos<select id="cpo-maos"><option value="1">Uma</option><option value="2"${+o.maos===2?' selected':''}>Duas</option></select></label><label class="cpchk"><input type="checkbox" id="cpo-oc"${o.oc?' checked':''}> Dá para esconder</label>`+inp('custo','Custo (eb)','number')+inp('esp','Especial (fogo automático, explosivo…)');
 if(o.tipo==='cpr_armd')c+=inp('pb','Poder de bloqueio (PB)','number')+inp('pen','Penalidade em REF, DES e MOV','number')+inp('custo','Custo (eb)','number');
 if(o.tipo==='cpr_cyber')c+=`<label>Parte<select id="cpo-parte">${CP_PARTES.map(q=>`<option${o.parte===q?' selected':''}>${q}</option>`).join('')}</select></label><label>Instalação<select id="cpo-inst">${['Loja','Clínica','Hospital'].map(q=>`<option${(o.inst||'Clínica')===q?' selected':''}>${q}</option>`).join('')}</select></label>`+inp('custo','Custo (eb)','number')+inp('hum','Humanidade perdida (na criação)','number')+inp('dado','Dado depois da criação (ex.: 2d6)');
 if(o.tipo==='cpr_item')c+=inp('custo','Custo (eb)','number');
 if(o.tipo==='cpr_pnj'){const W=o.armas||[],TP=[...Object.entries(CP_DVT),...Object.entries(CP_CC)];c+=`<label>Nível<select id="cpo-nivel">${CPO_NIV.map(([k,t])=>`<option value="${k}"${o.nivel===k?' selected':''}>${t}</option>`).join('')}</select></label>`+inp('pv','PV','number')+inp('pbc','PB da cabeça','number')+inp('pb','PB do corpo','number')+inp('ref','REF (iniciativa e esquiva de tiro com 8+)','number')+inp('mov','MOV','number')+inp('esq','Evasão (DES + Evasão)','number')+inp('aut','Base da Automática (opcional)','number')
  +`<div class="cpofull cpow"><b>Armas</b>${[0,1,2].map(i=>{const w=W[i]||{},a=(k,n,t='text',ph='')=>`<label>${n}<input id="cpo-w${i}${k}" type="${t}" value="${esc(w[{n:'n',d:'dano',b:'base',c:'cap',r:'cdt',g:'tags'}[k]]==null?'':Array.isArray(w.tags)&&k==='g'?w.tags.join(', '):w[{n:'n',d:'dano',b:'base',c:'cap',r:'cdt',g:'tags'}[k]])}"${t==='number'?' inputmode="numeric"':''}${ph?' placeholder="'+ph+'"':''}></label>`;
   return`<div class="cpowl">${a('n','Arma '+(i+1),'text','Nome (vazio = sem arma)')}<label>Tipo<select id="cpo-w${i}t">${TP.map(([k,v])=>`<option value="${k}"${(w.tp||'pistola')===k?' selected':''}>${esc(v[0])}</option>`).join('')}</select></label>${a('d','Dano','text','3d6')}${a('b','Base do ataque','number')}${a('c','Pente','number')}${a('r','CDT','number')}${a('g','Especial','text','Fogo automático (3), Fogo de supressão')}</div>`}).join('')}</div>`}
 if(o.tipo==='cpr_qh')c+=`<label>Dificuldade<select id="cpo-dv">${[[6,'Simples'],[8,'Padrão'],[10,'Difícil'],[12,'Avançado']].map(([d,t])=>`<option value="${d}"${+(o.dv||6)===d?' selected':''} title="Pede Interface ${d/2-2}">DV${d} · ${t}</option>`).join('')}</select></label>`;
 if(o.tipo!=='cpr_armd')c+=`<label class="cpofull">Descrição<textarea id="cpo-tx" style="min-height:90px">${v('tx')}</textarea></label>`;
 return`<div class="card cpoed"><h3>${o.id&&HB[o.id]?'Editar':(o.tipo==='cpr_item'||o.tipo==='cpr_qh'||o.tipo==='cpr_pnj'?'Novo':'Nova')} ${o.tipo==='cpr_pnj'?'PNJ':CPO_T[o.tipo][0].toLowerCase()}</h3><div class="cpof">${c}</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn pri" data-a="cpoSalva">Salvar</button><button class="btn ghost" data-a="cpoFecha">Cancelar</button></div></div>`}
function cpOficina(){const el=$('#v-oficina'),T=CPO_T[CPO.t],L=Object.values(HB).filter(o=>o&&!o.deleted&&o.tipo===CPO.t).sort((a,b)=>String(a.nome||'').localeCompare(String(b.nome||''))),qt=k=>Object.values(HB).filter(o=>o&&!o.deleted&&o.tipo===k).length;
 /* tema: bancada de um Tech de Night City (planta azul, faixa de perigo, gavetas de ferramenta) */
 el.innerHTML=`<div class="cpofi"><section class="sum"><div><p class="cpofi-selo">// bancada do tech · night city</p><h1>Oficina</h1><div class="sub">Crie armas, armaduras, cyberware, equipamentos e quickhacks próprios para as suas fichas de Cyberpunk, e PNJs prontos para a mesa. Em Tokens, estilize o token dos seus personagens. Tudo fica salvo na sua conta.</div></div><div class="row"><a class="btn" href="#inicio">← Início</a></div></section>
 <div class="ofg"><nav class="ofn" aria-label="O que criar">${Object.entries(CPO_T).map(([k,t])=>`<button data-a="cpoTipo" data-v="${k}" class="${CPO.t===k?'on':''}"${CPO.t===k?' aria-current="page"':''}><span class="ic">${t[2]}</span>${t[1]}${qt(k)?`<i>${qt(k)}</i>`:''}</button>`).join('')}</nav>
 <div><div class="ofs"><label for="cpo-s">O que você quer criar</label><select id="cpo-s" data-cpos>${Object.entries(CPO_T).map(([k,t])=>`<option value="${k}"${CPO.t===k?' selected':''}>${t[1]}${qt(k)?' ('+qt(k)+')':''}</option>`).join('')}</select></div>
 ${CPO.t==='cpr_tok'?cpTokListaHTML():CPO.ed?cpoForm(CPO.ed):`<div class="row" style="gap:8px;margin-top:14px"><button class="btn pri" data-a="cpoNovo">+ ${CPO.t==='cpr_item'||CPO.t==='cpr_qh'||CPO.t==='cpr_pnj'?'Novo':'Nova'} ${CPO.t==='cpr_pnj'?'PNJ':T[0].toLowerCase()}</button></div>`}
 ${CPO.t==='cpr_tok'?'':L.length?`<div class="list cpol">${L.map(o=>`<div class="card cpoi"><div><b>${esc(o.nome||'Sem nome')}</b><small class="mute">${esc(cpoResumo(o))}</small></div><div class="row" style="gap:6px"><button class="btn sm" data-a="cpoEdita" data-id="${esc(o.id)}">Editar</button><button class="btn sm ghost" data-a="cpoApaga" data-id="${esc(o.id)}" aria-label="Apagar ${esc(o.nome||'')}">✕</button></div></div>`).join('')}</div>`:CPO.ed?'':`<div class="ofv"><p class="cpofi-vazio">bancada vazia · nenhum projeto em ${esc(T[1].toLowerCase())}</p><h2>${T[2]} ${T[1]}</h2><p>${T[3]}</p></div>`}</div></div></div>`;CPO.foto=CPO.ed?cpoValores():''}
/* trocar de tipo com um formulário preenchido: pergunta antes de jogar fora o que foi digitado */
/* "foto" dos campos quando o formulário abriu: só pergunta se algo mudou desde então (texto, número, lista ou caixa) */
function cpoValores(){return JSON.stringify([...document.querySelectorAll('#v-oficina .cpoed :is(input,select,textarea)')].map(i=>i.type==='checkbox'?i.checked:i.value))}
function cpoPodeLargar(){if(!CPO.ed||cpoValores()===CPO.foto)return true;return confirm('Largar o que você estava criando? O que foi digitado e não salvo se perde.')}
document.addEventListener('change',e=>{if(e.target&&e.target.dataset&&e.target.dataset.cpos!=null){if(!cpoPodeLargar()){e.target.value=CPO.t;return}CPO.t=e.target.value;CPO.ed=null;cpOficina()}});
/* ---------- importar ficha de Cyberpunk RED de PDF (campos preenchíveis ou texto impresso, inglês ou português) ---------- */
const CPI_AT={int:['int','inteligencia','intelligence'],ref:['ref','reflexos','reflexes'],des:['dex','des','destreza','dexterity'],tec:['tech','tec','tecnica','technique'],cool:['cool','frieza'],
 fvo:['will','fvo','vontade','forca de vontade','willpower'],sor:['luck','sor','sorte'],mov:['move','mov','movimento','movement'],tco:['body','tco','tipo corporal','corpo'],emp:['emp','empatia','empathy']};
const CPI_PER={concentracao:'concentration',ocultar:'conceal/reveal object|esconder/revelar objetos?|ocultar/revelar objeto',leitura_labial:'lip reading',percepcao:'perception',rastrear:'tracking',atletismo:'athletics',contorcionismo:'contortionist',dancar:'dance',
 resistencia:'endurance',res_tortura:'resist torture/drugs|resistir tortura/drogas',furtividade:'stealth|discricao',dirigir:'drive land vehicle|dirigir veiculos? terrestres?',pilotar_ar:'pilot air vehicle',pilotar_mar:'pilot sea vehicle',montaria:'riding|motocicleta',
 contabilidade:'accounting',lidar_animais:'animal handling|afinidade com animais',burocracia:'bureaucracy',negocios:'business',composicao:'composition',criminologia:'criminology',criptografia:'cryptography',deducao:'deduction',educacao:'education',apostar:'gamble',
 idioma:'language|linguagem',pesquisa:'library search|pesquisa bibliotecaria',esp_local:'local expert',ciencia:'science|ciencias',estrategia:'tactics|taticas',sobrevivencia:'wilderness survival',briga:'brawling',evasao:'evasion',artes_marciais:'martial arts',armas_brancas:'melee weapon',
 atuacao:'acting',instrumento:'play instrument|tocar instrumentos?',arqueirismo:'archery|arquearia',automatica:'autofire|disparo automatico',armas_curtas:'handgun|armas de uma mao',armas_pesadas:'heavy weapons',fuzil:'shoulder arms|armas de ombro',suborno:'bribery|subornar',
 oratoria:'conversation|conversacao',perc_humana:'human perception',interrogatorio:'interrogation',persuasao:'persuasion',cuidados:'personal grooming',malandragem:'streetwise',negociacao:'trading',roupa_estilo:'wardrobe (?:&|and|e) style|guarda-roupa (?:&|e) estilo',
 tec_aereo:'air vehicle tech|tecnologia de aeronaves',tec_basica:'basic tech',cibertec:'cybertech',demolicoes:'demolitions',eletronica:'electronics/security tech|tecnologia eletronica/seguranca',primeiros_socorros:'first aid',falsificacao:'forgery',
 tec_terrestre:'land vehicle tech|tecnologia de veiculos? terrestres?',pintar:'paint/draw/sculpt|pintura/desenho/escultura',medicamentos:'paramedic|paramedico',fotografia:'photography/film|fotografia/film(?:e|agem)',arrombamento:'pick lock',furto:'pick pocket|bater carteira',
 tec_maritimo:'sea vehicle tech|tecnologia de veiculos? maritimos?',armeiro:'weaponstech|tecnologia de armas'};
const CPI_PAPEL={rockerboy:'rockerboy|impacto carismatico|charismatic impact',solo:'solo|consciencia de combate|combat awareness',netrunner:'netrunner|interface',tech:'tech|artifice|maker',medtech:'medtech|medicina|medicine',midia:'midia|media|credibilidade|credibility',
 executivo:'executivo|exec|trabalho em equipe|teamwork',policial:'policial|lawman|reforco|backup',fixer:'fixer|operador|operator',nomade:'nomade|nomad|moto'};
const cpiN=s=>semAc(String(s||'').toLowerCase());
/* ---------- importar: folhas preenchíveis conhecidas, lidas pelos nomes dos campos ----------
   PT: "ficha preenchível" brasileira (perícias em NVL 1..72, na ordem da folha; cyberware por parte com DADOS 1..56).
   EN: folha oficial da R. Talsorian (LVL<perícia> <atributo>, Gear n, WEAPONRow n, Audio 1, R Arm 1...). */
const CPI_PT_PER=['concentracao','ocultar','leitura_labial','percepcao','rastrear','atletismo','contorcionismo','dancar','resistencia','res_tortura','furtividade',
 'dirigir','pilotar_ar','pilotar_mar','montaria','contabilidade','lidar_animais','burocracia','negocios','composicao','criminologia','criptografia','deducao','educacao','apostar',
 ['idioma','=Linguagem das Ruas'],['idioma','IDIOMA 1'],['idioma','IDIOMA 2'],'pesquisa',['esp_local','=Sua casa'],['esp_local','ESPECIALISTA LOCAL 1'],['esp_local','ESPECIALISTA LOCAL 2'],
 ['ciencia','CIÊNCIA 1'],['ciencia','CIÊNCIA 2'],'estrategia','sobrevivencia','briga','evasao',['artes_marciais',''],'armas_brancas','atuacao',['instrumento','INSTRUMENTO 1'],['instrumento','INSTRUMENTO 2'],
 'arqueirismo','automatica','armas_curtas','armas_pesadas','fuzil','suborno','oratoria','perc_humana','interrogatorio','persuasao','cuidados','malandragem','negociacao','roupa_estilo',
 'tec_aereo','tec_basica','cibertec','demolicoes','eletronica','primeiros_socorros','falsificacao','tec_terrestre','pintar','medicamentos','fotografia','arrombamento','furto','tec_maritimo','armeiro'];
const CPI_EN_PER={concentrationlevel:'concentracao',concealreveallvl:'ocultar',lvllipreadingint:'leitura_labial',lvlperceptionint:'percepcao',lvltrackingint:'rastrear',lvlathleticsdex:'atletismo',
 lvlcontortionistdex:'contorcionismo',lvldancedex:'dancar',lvlendurancewill:'resistencia',lvlresisttorturedrugswill:'res_tortura',lvlstealthdex:'furtividade',lvldrivelandvehicleref:'dirigir',
 lvlpilorairvehiclex2ref:'pilotar_ar',lvlpilotairvehiclex2ref:'pilotar_ar',lvlpilotseavehicleref:'pilotar_mar',lvlridingref:'montaria',lvlaccountingint:'contabilidade',lvlanimalhandlingint:'lidar_animais',
 lvlbureaucracyint:'burocracia',lvlbusinessint:'negocios',lvlcompositionint:'composicao',lvlcriminologyint:'criminologia',lvlcryptographyint:'criptografia',lvldeductionint:'deducao',lvleducationint:'educacao',
 gamble:'apostar',lvllibrarysearchint:'pesquisa',lvltacticsint:'estrategia',lvlwildernesssurvivalint:'sobrevivencia',lvlbrawlingdex:'briga',lvlevasiondex:'evasao',lvlmartialartsx2dex:['artes_marciais',''],
 lvlmeleeweapondex:'armas_brancas',lvlactingcool:'atuacao',lvlarcheryref:'arqueirismo',lvlautofirex2ref:'automatica',handgun:'armas_curtas',lvlheavyweaponsx2ref:'armas_pesadas',lvlshoulderarmsref:'fuzil',
 lvlbriberycool:'suborno',lvlconversationemp:'oratoria',lvlhumanperceptionemp:'perc_humana',lvlinterrogationcool:'interrogatorio',lvlpersuasioncool:'persuasao',lvlpersonalgroomingcool:'cuidados',
 lvlstreetwisecool:'malandragem',lvltradingcool:'negociacao',lvlwardrobestylecool:'roupa_estilo',lvlairvehicletechtech:'tec_aereo',lvlbasictechtech:'tec_basica',lvlcybertechtech:'cibertec',
 lvldemolitionsx2tech:'demolicoes',lvlelectronicssecuritytechx2tech:'eletronica',lvlfirstaidtech:'primeiros_socorros',lvlforgerytech:'falsificacao',lvllandvehicletechtech:'tec_terrestre',
 lvlpaintdrawsculpttech:'pintar',lvlparamedicx2tech:'medicamentos',lvlphotographyfilmtech:'fotografia',lvlpicklocktech:'arrombamento',lvlpickpockettech:'furto',lvlseavehicletechtech:'tec_maritimo',weaponstech:'armeiro',
 lvlstreetslang:['idioma','=Linguagem das Ruas'],lvl:['idioma','Language 2'],lvl2:['idioma','Language 3'],lvlyourhome:['esp_local','=Sua casa'],lvl3:['esp_local','Local Expert 2'],lvl4:['esp_local','Local Expert 3'],
 lvl5:['ciencia','Science 1'],lvl6:['ciencia','Science 2'],lvl7:['instrumento','Instrument 1'],lvl8:['instrumento','Instrument 2']};
/* nomes em inglês e apelidos comuns do catálogo, para casar o que a pessoa escreveu */
const CPI_ALI={cyber:{biomonitor:'biomonitor',chemskin:'chem ?skin',fios_emp:'emp threading',tatuagem_luz:'light tattoo',lentes_mut:'shift ?tacts|muta.?contato|lentes? de contato',relogio:'skinwatch',techcabelo:'techhair',
 link_neural:'neural ?link',grav_bd:'braindance recorder',soquete_chip:'chipware socket',plugs:'interface plugs?|conectores de interface|plugues? de interface',chip_quimico:'chemical analyzer',chip_olfato:'olfactory boost',
 editor_dor:'pain editor',chip_pericia:'skill chip',chip_tato:'tactile boost',chip_memoria:'memory chip',cyberolho:'cybereye',antiofuscante:'anti.?dazzle',chyron:'chyron',cor_mut:'color shift',dardo_olho:'dartgun',
 imagem_apr:'image enhance',luz_baixa:'low light|infrared|infravermelh',microscopica:'micro.?optics',microvideo:'micro.?video',radiacao:'radiation detector',sensor_mira:'targeting scope',teleoptica:'teleoptics',
 cyberaudio:'cyberaudio suite',audicao_amp:'amplified hearing',grav_audio:'audio recorder',det_escuta:'bug detector',rastreador:'homing tracer',agente_int:'internal agent',amortecedor:'level damper|noise damp',
 radio_com:'radio communicator',radio_scanner:'radio scanner|music player',det_radar:'radar detector',codificador:'scrambler',estresse_voz:'voice stress',contraceptivo:'contraceptive',anticorpos:'enhanced antibodies',
 cybervibora:'cybersnake',guelras:'gills',enxerto:'grafted muscle|bone lace',oxigenio:'independent air',implante_sexual:'midnight lady|mr\\.? studd',filtros:'nasal filters?',radar:'radar.?sonar',aglutinador:'toxin binders?',
 vampiros:'vampyres',coldre:'hidden holster',malha_sub:'skin ?weave',armadura_sub:'subdermal armou?r',bolso_sub:'subdermal pocket',cyberbraco:'cyberarm',mao_padrao:'standard hand',soqueira:'big knucks',
 mao_gancho:'grapple hand',medscanner:'medscanner',lanca_gran_emb:'popup grenade',branca_emb:'popup melee',escudo_emb:'popup shield',dist_emb:'popup (ranged|gun)',troca_rapida:'quick change',estripadores:'rippers',
 arranhadores:'scratchers',camera_ombro:'shoulder cam',slice:'slice.?n.?dice',empunhadura:'subdermal grip',techscanner:'techscanner',ferramentas_emb:'tool hand',wolvers:'wolvers',cyberperna:'cyberleg',
 pe_padrao:'standard foot',aderencia:'grip foot',salto:'jump booster',patins:'skate foot',lamina_pe:'talon foot',nadadeiras:'web foot',protecao_ref:'hardened shielding',cob_plastico:'plastic covering',
 cob_realskinn:'realskinn',cob_cromo:'superchrome',ombro_art:'artificial shoulder',frame_sigma:'frame sigma|sigma',frame_beta:'frame beta|beta',multioptico:'multioptic',matriz_sensores:'sensor array',
 berserk:'berserk',exdisk:'ex.?disk',neuroport:'neuro ?port',self_ice:'self.?ice',gorilla:'gorilla arms?|bracos? de gorila',mantis_blades:'mantis blades?|laminas? (de )?louva',monowire:'monowire|monofio',lancador:'projectile launch'},
 armas:{branca_leve:'light melee|faca|knife',branca_media:'medium melee',branca_pesada:'heavy melee|espada|sword',branca_mpesada:'very heavy melee|motosserra|chainsaw',pistola_m:'medium pistol',pistola_p:'heavy pistol',
 pistola_mp:'very heavy pistol',smg:'\\bsmg\\b|submachine',smg_p:'heavy smg',escopeta:'shotgun',fuzil_assalto:'assault rifle',fuzil_precisao:'sniper rifle',arco:'\\bbow\\b|crossbow|besta',lanca_granadas:'grenade launcher',
 lanca_foguetes:'rocket launcher',mantis:'mantis|louva',gorila:'gorilla|gorila',monofio:'monowire|monofio'},
 armad:{couro:'leather|couro',kevlar:'kevlar',armorjack_l:'light armorjack|armorjack leve|blindad[ao] leve|blindagem leve|light armou?r',bodyweight:'bodyweight',armorjack_m:'medium armorjack|armorjack medio|blindad[ao] medi',
 armorjack_p:'heavy armorjack|armorjack pesado|blindad[ao] pesad',flak:'flak',metalgear:'metal ?gear'}};
/* acha no catálogo L ([chave,nome,...]) o item que a pessoa escreveu: nome igual, apelido, ou o nome mais comprido que aparece no texto */
function cpiAcha(L,nome,ali){const n=cpiN(nome).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(!n)return null;const lim=s=>cpiN(s).replace(/\(.*?\)/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 let r=L.find(x=>lim(x[1])===n);if(r)return r;
 r=L.filter(x=>ali&&ali[x[0]]&&new RegExp(ali[x[0]]).test(n)).sort((a,b)=>ali[b[0]].length-ali[a[0]].length)[0];if(r)return r;
 r=L.filter(x=>{const l=lim(x[1]);return l.length>3&&(n.includes(l)||l.includes(n)&&n.length>5)}).sort((a,b)=>lim(b[1]).length-lim(a[1]).length)[0];return r||null}
const cpiNum=v=>{const m=String(v||'').replace(/\./g,'').match(/-?\d+/);return m?+m[0]:null};
function cpPdfCampos(D){const V=n=>{const c=D.c[CPI.M.pk_(n)];return c?String(c.v).trim():''},M=n=>!!D.marca[CPI.M.pk_(n)],nv=n=>{const m=V(n).match(/^\s*(\d{1,2})\s*$/);return m?+m[1]:null};
 const pt=!!(D.c.nvl1||D.c.nvl46||D.c.idioma1||D.c.habilidadedopapel)||('nvl72'in D.c),en=Object.keys(D.c).some(k=>/^lvl[a-z]/.test(k))||!!(D.c.currenthumanity||D.c.weaponrow1||D.c.empmax||D.c.luckmax);if(!pt&&!en)return null;
 const O={at:{},per:{},perE:[],molde:pt?'pt':'en'};
 /* atributos: o valor máximo é o da ficha; SOR e EMP atuais servem para a sorte gasta e para conferir a Humanidade */
 const AT=pt?{int:'INT',ref:'REF',des:'DES',tec:'TEC',cool:'COOL',fvo:'FVO',sor:['SOR TOTAL','SOR'],mov:'MOV',tco:'TCO',emp:['EMP TOTAL','EMP']}:{int:'INT',ref:'REF',des:'DEX',tec:'TECH',cool:'COOL',fvo:'WILL',sor:['LUCK MAX','LUCK','LUCK CURRENT'],mov:'MOVE',tco:'BODY',emp:['EMP MAX','EMP']};
 for(const k in AT){for(const n of[].concat(AT[k])){const v=nv(n);if(v!=null){O.at[k]=v;break}}}
 const sorAt=nv(pt?'SOR':'LUCK CURRENT');if(sorAt!=null&&O.at.sor!=null)O.sorUsada=Math.max(0,O.at.sor-sorAt);
 O.empAtual=nv(pt?'EMP':'EMP');
 /* perícias */
 const per=(k,v,d)=>{if(v==null||v<=0)return;if(CP_MULTI.has(k))O.perE.push({k,d:d||'',nv:v});else O.per[k]=v};
 const spec=d=>d&&d[0]==='='?d.slice(1):d?V(d):'';
 if(pt)CPI_PT_PER.forEach((e,i)=>{const[k,d]=Array.isArray(e)?e:[e];per(k,nv('NVL '+(i+1)),spec(d))});
 else{for(const pk in CPI_EN_PER){const c=D.c[pk];if(!c)continue;const e=CPI_EN_PER[pk],[k,d]=Array.isArray(e)?e:[e];per(k,nv(c.n),spec(d))}}
 /* identidade e papel */
 O.nome=V(pt?'NOME':'Handle');const papT=cpiN(V(pt?'PAPEL':'Role'));O.papel=Object.keys(CPI_PAPEL).find(k=>papT&&new RegExp('^('+CPI_PAPEL[k]+')\\b').test(papT))||'';
 O.hab=nv(pt?'NIVEL':'Role Ability Rank');
 const hum=nv(pt?'HUMANIDADE':'Current Humanity'),humV=cpiNum(V(pt?'HUMANIDADE':'Current Humanity'));O.hum=hum!=null?hum:humV;
 const pv=cpiNum(V(pt?'PONTOS DE VIDA':'Current HP'));if(pv!=null)O.pv=pv;
 O.pm=cpiNum(V(pt?'PONTOS DE EXPERIÊNCIA':'Current IP'))||0;O.rep=cpiNum(V(pt?'REPUTAÇÃO':'Reputation'))||0;
 O.eb=cpiNum(pt?V('NOTAS EQUIPAMENTOS 18')||V('DINHEIRO'):V('Cash'))||0;
 /* armas */
 O.armas=[];for(let i=1;i<=6;i++){const n=V(pt?'ARMA '+i:'WEAPONRow'+i);if(!n)continue;const dano=V(pt?'DANO '+i:'DMGRow'+i).replace(/\s+/g,'').toLowerCase(),mt=V(pt?'MUNIÇÃO '+i:'AMMORow'+i),cdt=cpiNum(V(pt?'CDT '+i:'ROFRow'+i)),nt=V(pt?(i===1?'NOTAS 1 ':'NOTAS '+i):'NOTESRow'+i);
  const a=cpiAcha(CPR.ARMAS,n,CPI_ALI.armas),cap=a?parseInt(a[3])||0:0,mun=cpiNum(mt);
  O.armas.push({n:n.replace(/^\w/,x=>x.toUpperCase()),k:a?a[0]:'',dano:dano||(a?a[2]:''),mun:mun!=null?mun:cap,cap:Math.max(cap,mun||0),cdt:cdt||(a?a[4]:1),per:a?a[8]:/pistol|smg|submetral|handgun/.test(cpiN(n))?'armas_curtas':/fuzil|rifle|escopeta|shotgun/.test(cpiN(n))?'fuzil':/arco|bow|besta/.test(cpiN(n))?'arqueirismo':/lamina|faca|espada|blade|knife|sword|katana|taco|machad/.test(cpiN(n))?'armas_brancas':'',
   nt:[mt&&mun==null?'Munição: '+mt:mt&&!/^\d+$/.test(mt)?'Munição: '+mt:'',nt].filter(Boolean).join(' · ')})}
 /* armaduras */
 O.armad={};const poe=(p,n,pb)=>{if(!n&&!pb)return;const a=cpiAcha(CPR.ARMAD,n,CPI_ALI.armad)||(pb?CPR.ARMAD.find(x=>x[2]===pb):null);O.armad[p]={k:a?a[0]:'',n:(n||(a?a[1]:'')).replace(/^\w/,x=>x.toUpperCase()),pb:pb||(a?a[2]:0),pbAt:pb||(a?a[2]:0)}};
 if(pt){for(let i=1;i<=4;i++){const n=V('ARMADURA '+i),pb=cpiNum(V('PB '+i));if(!n&&!pb)continue;const p=/cabe|head|capacete|elmo/.test(cpiN(n))?'cabeca':'corpo';if(O.armad[p])continue;poe(p,n,pb)}}
 else{poe('cabeca',V('Head Armor'),cpiNum(V('SPHead')));poe('corpo',V('Body Armor'),cpiNum(V('SPBody')))}
 /* cyberware: cada parte da folha, com os dados do lado; a caixinha marcada da parte é a peça base (cyberolho, cyberbraço...) */
 const PARTES=pt?[['CIBERÁUDIO',3,1,'Ciberáudio','cyberaudio',1],['CIBERÓPTICO',3,4,'Ciberóptico','cyberolho',2],['CIBERBRAÇO ESQUERDO',4,7,'Ciberbraço','cyberbraco',3],['CIBERPERNA ESQUERDA',3,11,'Ciberperna','cyberperna',4],
   ['EQUIPAMENTO NEURAL',5,14,'Neural','link_neural',8],['CIBERÓPTICO DIREITO',3,19,'Ciberóptico','cyberolho',7],['CIBERBRAÇO DIREITO',4,22,'Ciberbraço','cyberbraco',6],['CIBERPERNA DIREITA',3,26,'Ciberperna','cyberperna',5],
   ['CYBERWARE INTERNO',7,29,'Interno'],['CYBERWARE EXTERNO',7,36,'Externo'],['CIBERMODA',7,43,'Cibermoda'],['BORGWARE',7,50,'Borgware']]
  :[['Audio',3,'A Data','Ciberáudio','cyberaudio','Audio Box'],['L Eye',3,'LE Data','Ciberóptico','cyberolho','L Eye Box'],['R Eye',3,'RE Data','Ciberóptico','cyberolho','R Eye Box'],['L Arm',4,'LArm Data','Ciberbraço','cyberbraco','L Arm Box'],
   ['R Arm',4,'RArm Data','Ciberbraço','cyberbraco','R Arm Box'],['NLink',5,'NLink Data','Neural','link_neural','Link Box'],['L Leg',3,'L Leg Data','Ciberperna','cyberperna','L Leg Box'],['R Leg',3,'R Leg Data','Ciberperna','cyberperna','R Leg Box'],
   ['IC',7,'ICD','Interno'],['EC',7,'ECD','Externo'],['FW',7,'FWD','Cibermoda'],['Borg',7,'BorgD','Borgware']];
 O.cyber=[];const peca=(n,dados,parte,lado)=>{const c=cpiAcha(CPR.CYBER,n,CPI_ALI.cyber),np=c&&c[0]==='neuroport';O.cyber.push({n:c?c[1]:n.replace(/^\w/,x=>x.toUpperCase()),k:c?c[0]:'',parte,lado:lado||'',hum:np?0:c?c[5]:0,custo:c?c[4]:0,nt:[c&&cpiN(c[1])!==cpiN(n)?'Na folha: '+n:'',dados].filter(Boolean).join(' · ')||(c?c[7]:'')})};
 PARTES.forEach(([b,q,d,parte,base,caixa])=>{const lado=/ESQUER|^L /.test(b)||b==='CIBERÓPTICO'?'esq':/DIREIT|^R /.test(b)?'dir':'',L=[];for(let i=1;i<=q;i++){const n=pt?V(b+' '+i):V(b+' '+i)||V(b+i);if(n)L.push([n,pt?V('DADOS '+(d+i-1)):V(d+' '+i)||V(d+i)])}
  const marcada=caixa&&(pt?M('Caixa de seleção '+caixa):M(caixa));if(base&&marcada&&!L.some(([n])=>{const k=(cpiAcha(CPR.CYBER,n,CPI_ALI.cyber)||[])[0];return k===base||base==='link_neural'&&k==='neuroport'}))peca((CPR.CYBER.find(x=>x[0]===base)||[0,base])[1],'',parte,lado);
  L.forEach(([n,dd])=>peca(n,dd,parte,lado))});
 /* equipamento */
 const linhas=[];const NE=pt?Array.from({length:19},(_,i)=>['EQUIPAMENTO '+(i+1),'NOTAS EQUIPAMENTOS '+(i<16?i+1:i+3)]):Array.from({length:18},(_,i)=>['Gear '+(i+1),'Gear Notes '+(i+1)]);
 NE.forEach(([a,b])=>{const n=V(a),t=V(b);if(n||t)linhas.push(n&&t?n+' — '+t:n||t)});const mu=pt?V('NOTAS EQUIPAMENTOS 17'):V('Ammo');if(mu&&mu!=='0')linhas.push('Munição: '+mu);O.equip=linhas.join('\n');
 /* Fluxovida, moradia e o resto */
 const FL=pt?{origem:'ORIGENS CULTURAIS',personalidade:'PERSONALIDADE',roupa:'ESTILO DAS ROUPAS',cabelo:'ESTILO DO CABELO',valoriza:'O QUE VOCÊ MAIS VALORIZA?',pessoas:'QUAL A SUA OPINIAO EM RELAÇÃO A MAIORIA DAS PESSOAS?',
   pessoa:'PESSOA QUE MAIS VALORIZA',posse:'OBJETO QUE MAIS VALORIZA',familia:'ANTECENDENTE FAMILIAR',ambiente:'AMBIENTE DA SUA INFÂNCIA',crise:'TRAGÉDIA FAMILIAR',objetivo:'OBJETIVO DE VIDA'}
  :{origem:'Cultural Origins',personalidade:'Personality',roupa:'Clothing Style',cabelo:'Hairstyle',valoriza:'What Value Most',pessoas:'Feelings About People',pessoa:'Who Value Most',posse:'Valued Possession',
   familia:'Family Background',ambiente:'Childhood Env',crise:'Family Crisis',objetivo:'Life Goals'};
 O.fluxo={};for(const k in FL){const v=V(FL[k]);if(v)O.fluxo[k]=v}
 const tres=f=>[1,2,3].map(f).filter(Boolean).join(' / ');
 const am=tres(i=>V(pt?'AMIGOS '+i:'Friend '+i)),amor=tres(i=>V(pt?'AMORES TRÁGICOS '+i:'Love Affair '+i)),
  ini=tres(i=>[V(pt?'QUEM '+i:'Who '+i),V(pt?'O QUE CAUSOU ISSO? '+i:i===1?'What Caused It':'What Caused it '+i),V(pt?'COMO ELE(A) PODE TE CONFRONTAR? '+i:'Throw At You '+i),V(pt?'O QUE VAI ACONTECER? '+i:'Happen '+i)].filter(Boolean).join(' — '));
 if(am)O.fluxo.amigo=am;if(ini)O.fluxo.inimigo=ini;if(amor)O.fluxo.amor=amor;
 O.papelNt=V(pt?'FLUXO DE VIDA':'ROLE SPECIFIC LIFEPATH');
 const casa=V(pt?'HABILITAÇÃO':'Housing'),alug=V(pt?'ALUGUEL':'Rent');O.casa=[casa,alug&&'aluguel '+alug].filter(Boolean).join(', ');O.vida=V(pt?'ESTILO DE VIDA':'Lifestyle');
 O.vicios=V(pt?'VÍCIOS':'ADDICTIONS');const crit=V(pt?'LESÕES CRÍTICAS':'Critical Injuries');O.crit=crit?crit.split(/\n|;/).map(s=>s.trim()).filter(Boolean).map(n=>({n,tx:''})):[];
 const moda=V(pt?'MODA/ESTILO':'FASHION');O.apar={apelido:pt?'':V('Aliases'),desc:moda?'Moda: '+moda:''};
 O.notas=[V(pt?'NOTAS':'Notes'),pt&&V('ALIADOS')?'Aliados: '+V('ALIADOS'):'',V(pt?'EVENTOS DE REPUTAÇÃO':'Reputation Events')?'Eventos de reputação: '+V(pt?'EVENTOS DE REPUTAÇÃO':'Reputation Events'):''].filter(Boolean).join('\n');
 return O}
function cpPdfEntende(D){const FC=Object.keys(D.c).length?cpPdfCampos(D):null;if(FC&&Object.keys(FC.at).length>=6){FC.achou=Object.keys(FC.at).length+Object.keys(FC.per).length+FC.perE.length+(FC.papel?3:0);return FC}
 const CF=Object.values(D.c).map(c=>[cpiN(c.n).replace(/[^a-z0-9]/g,''),String(c.v)]),L=CPI.M.piLinhas(D.t).map(g=>g.s),LN=L.map(cpiN),O={at:{},per:{},perE:[],achou:0};
 const num=v=>{const m=String(v).match(/^\s*(\d{1,2})\s*$/);return m?+m[1]:null},campo=re=>{const c=CF.find(([k,v])=>re.test(k)&&String(v).trim());return c?c[1].trim():''};
 /* nome e apelido */
 O.nome=campo(/^(handle|apelido|charactername|name|nome)$/)||campo(/(handle|charactername|nomedopersonagem)/);
 if(!O.nome){const i=LN.findIndex(l=>/^(handle|apelido|nome|name)\s*[:\-]?\s*\S/.test(l));if(i>=0)O.nome=L[i].replace(/^\s*(handle|apelido|nome|name)\s*[:\-]?\s*/i,'').trim()}
 /* atributos */
 Object.entries(CPI_AT).forEach(([k,al])=>{for(const a of al){const c=CF.find(([n,v])=>(n===a.replace(/ /g,'')||n===a.replace(/ /g,'')+'stat'||n==='stat'+a.replace(/ /g,''))&&num(v)!=null);if(c){O.at[k]=num(c[1]);return}}
  const re=new RegExp('(?:^|[^a-z(])(?:'+al.join('|')+')(?![a-z])[^a-z0-9(]{0,6}(\\d{1,2})(?![0-9])');for(const l of LN){const m=l.match(re);if(m&&+m[1]>=1&&+m[1]<=10){O.at[k]=+m[1];return}}});
 /* papel */
 const papF=cpiN(campo(/^(role|papel)$/));let pap=Object.keys(CPI_PAPEL).find(k=>papF&&new RegExp('^('+CPI_PAPEL[k]+')$').test(papF));
 if(!pap){const i=LN.findIndex(l=>/^(role|papel)\s*[:\-]?\s*[a-z]/.test(l));if(i>=0){const v=LN[i].replace(/^(role|papel)\s*[:\-]?\s*/,'');pap=Object.keys(CPI_PAPEL).find(k=>new RegExp('^('+CPI_PAPEL[k].split('|')[0]+')\\b').test(v)||v.startsWith(k))}}
 if(!pap){const tudo=LN.join('\n');pap=Object.keys(CPI_PAPEL).find(k=>new RegExp('(^|\\n)('+CPI_PAPEL[k].split('|').slice(0,2).join('|')+')(\\s|$)').test(tudo))}
 O.papel=pap||'';
 /* nível da Habilidade do Papel */
 if(pap){const al=CPI_PAPEL[pap].split('|').slice(2).concat(['role ability','habilidade de papel','rank']);const re=new RegExp('(?:'+al.join('|')+')[^0-9]{0,30}?(\\d{1,2})(?![0-9])');for(const l of LN){const m=l.match(re);if(m&&+m[1]<=10){O.hab=+m[1];break}}
  if(O.hab==null){const c=CF.find(([n,v])=>/(roleability|rank|habilidadedepapel)/.test(n)&&num(v)!=null);if(c)O.hab=num(c[1])}}
 /* perícias */
 const ESTAT=new Set(Object.values(CPI_AT).flat());
 Object.entries(CPI_PER).forEach(([k,al0])=>{const p=cpPerDe(k);if(!p)return;const al=(cpiN(p[1]).replace(/[.*+?^${}()[\]\\]/g,'\\$&')+'|'+al0);const multi=CP_MULTI.has(k);
  const kn=al0.split('|')[0].replace(/[^a-z0-9]/g,'');const c=CF.find(([n,v])=>{const r=n.replace(/^lvl/,'');return r.startsWith(kn)&&/^(lvl|level|nivel)?$/.test(r.slice(kn.length))&&num(v)!=null});
  if(c&&!multi){O.per[k]=num(c[1]);return}
  const re=new RegExp('(?:^|[^a-z])(?:'+al+')(?![a-z])\\s*(?:\\(([^)]{1,40})\\))?[^0-9]{0,30}?(\\d{1,2})(?![0-9])','g');
  for(const l of LN){let m;re.lastIndex=0;while((m=re.exec(l))){const v=+m[2];if(v>10)continue;const sp=(m[1]||'').trim();
   if(multi){if(sp&&!ESTAT.has(sp))O.perE.push({k,d:sp.replace(/\b\w/g,x=>x.toUpperCase()),nv:v});else if(!O.perE.some(e=>e.k===k))O.perE.push({k,d:'',nv:v})}else if(O.per[k]==null)O.per[k]=v;if(!multi)break}}});
 O.perE=O.perE.filter(e=>e.nv>0);
 /* PV atual, se tiver */
 const pv=campo(/^(hp|pv|hitpoints|currenthp|pontosdevida)$/);if(num(pv)!=null)O.pv=num(pv);
 /* o resto vira nota */
 const usados=new Set();O.notas=CF.filter(([k,v])=>v.length>2&&!/^\d+$/.test(v)).map(([k,v])=>v).filter(v=>!usados.has(v)&&usados.add(v)).join('\n').slice(0,3000);
 if(!CF.length)O.notas=L.join('\n').slice(0,3000);
 O.achou=Object.keys(O.at).length+Object.keys(O.per).length+(O.papel?3:0);return O}
async function cpPdfAbre(arq){CPI.R=null;modal(`<div class="pimp"><h3>Importar de um PDF</h3><p id="pist" role="status">Lendo “${esc(arq.name)}”…</p></div>`);
 try{CPI.M=await modulo('importar');const D=await CPI.M.pdfLe(arq);   /* as funções de leitura de PDF vêm do módulo src/mod/importar */
  if(!Object.keys(D.c).length&&D.t.length<12)throw{m:'Esse PDF não tem texto: é uma foto ou um escaneamento, e o site não lê imagens. Use o PDF preenchido no computador, ou crie a ficha pelo passo a passo.'};
  const O=cpPdfEntende(D);if(O.achou<5)throw{m:'Abri o PDF, mas não reconheci uma ficha de Cyberpunk RED nele. Pode ser outro documento ou uma folha em branco.'};CPI.R=O;cpPdfTela()}
 catch(e){const p=$('#pist');if(!p)return;p.innerHTML=esc(e&&e.m||'Não consegui ler esse PDF.')+`<span class="row" style="margin-top:14px;gap:8px"><button class="btn" data-a="importar">Tentar outro arquivo</button><button class="btn ghost" data-a="nova">Criar do zero</button></span>`}}
const CPI={R:null};
/* o que mais a folha trouxe, e o que não bate com as regras */
/* Fluxovida do papel escrita como um parágrafo: preenche cada pergunta só quando uma opção do livro ganha com folga */
function cpiPapelFluxo(papel,tx){const T=(CPR.PAPFLUXO||{})[papel];if(!T||!tx)return{};const PARE=new Set('para voce você que com seus suas seu sua uma umas outros outras alguns algumas esta está como mais muito pelo pela isso este essa trabalhar'.split(' '));
 const raiz=s=>cpiN(s).replace(/[^a-z ]/g,' ').split(/\s+/).filter(w=>w.length>=4&&!PARE.has(w)).map(w=>w.slice(0,5)),F=String(tx).split(/[.!?;\n]+/).map(f=>new Set(raiz(f))).filter(s=>s.size),o={};
 T.forEach((t,i)=>{let melhor=null;F.forEach(R=>{const sc=t[2].map((op,j)=>[[...new Set(raiz(op))].filter(w=>R.has(w)).length,j]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=2&&sc[0][0]>(sc[1]||[0])[0]&&(!melhor||sc[0][0]>melhor[0]))melhor=sc[0]});if(melhor)o[papel+'.'+i]=t[2][melhor[1]]});return o}
function cpiAvisos(O){const A=[],emp=O.at.emp;if(O.hum!=null&&emp){const soma=O.cyber.reduce((s,y)=>s+(+y.hum||0),0),ea=Math.max(0,Math.min(emp,Math.floor(O.hum/10)));
  if(O.empAtual!=null&&O.empAtual!==emp&&O.empAtual!==ea)A.push(`A folha diz EMP atual ${O.empAtual}, mas com Humanidade ${O.hum} o EMP atual é ${ea} (o EMP cai a cada dezena de Humanidade perdida). A ficha usa ${ea}.`);
  if(emp*10-soma!==O.hum)A.push(`Humanidade ${O.hum} de ${emp*10}: o cyberware reconhecido soma ${soma} de perda; a diferença (${emp*10-soma-O.hum>0?'−':'+'}${Math.abs(emp*10-soma-O.hum)}) fica no saldo de Humanidade da aba Cyberware.`)}
 const sem=O.cyber.filter(y=>!y.k).map(y=>y.n);if(sem.length)A.push('Cyberware fora do catálogo (entra sem perda de Humanidade, ajuste se precisar): '+sem.join(', ')+'.');
 const sn=O.perE.filter(e=>!e.d&&e.k!=='artes_marciais').map(e=>(cpPerDe(e.k)||[0,e.k])[1]+' '+e.nv);if(sn.length)A.push('Perícia sem nome na folha (escreva qual é na ficha): '+sn.join(', ')+'.');
 const sa=O.armas.filter(a=>!a.per).map(a=>a.n);if(sa.length)A.push('Arma sem perícia reconhecida (escolha na aba Equipamento): '+sa.join(', ')+'.');return A}
function cpiResumo(O){const li=(t,v)=>v?`<li><b>${t}</b> ${v}</li>`:'',arm=Object.entries(O.armad).map(([p,a])=>(p==='cabeca'?'cabeça: ':'corpo: ')+esc(a.n||'')+' (PB '+a.pb+')').join(' · '),nf=Object.keys(O.fluxo).length,ne=O.equip?O.equip.split('\n').length:0,A=cpiAvisos(O);
 return`<ul class="cpiex">${li('Armas',O.armas.map(a=>esc(a.n)+(a.dano?' '+esc(a.dano):'')).join(' · '))}${li('Armadura',arm)}${li('Cyberware',O.cyber.map(y=>esc(y.n)).join(' · '))}${li('Equipamento',ne?ne+' ite'+(ne===1?'m':'ns'):'')}
 ${li('Fluxovida',nf?nf+' resposta'+(nf===1?'':'s'):'')}${li('Recursos',[O.eb?O.eb+' eb':'',O.pm?O.pm+' PM':'',O.casa?esc(O.casa):'',O.vida?esc(O.vida):''].filter(Boolean).join(' · '))}${li('Humanidade',O.hum!=null?O.hum:'')}</ul>
 ${A.length?`<div class="info cpiav">${A.map(a=>`<p>${esc(a)}</p>`).join('')}</div>`:''}`}
function cpPdfTela(){const O=CPI.R,faltaAt=CP_AT.filter(k=>O.at[k]==null),nP=Object.keys(O.per).length+O.perE.length;
 modal(`<div class="pimp"><h3>Conferir a ficha</h3><p class="mute" style="margin:0 0 10px">Confira o que o site leu. ${faltaAt.length?'Os atributos em destaque não foram achados: preencha.':'Todos os atributos foram achados.'}</p>
 <div class="cpof"><label>Nome<input id="cpi-nome" value="${esc(O.nome||'')}"></label><label>Papel<select id="cpi-papel"><option value="">— escolher —</option>${Object.entries(CPR.PAPEIS).map(([k,p])=>`<option value="${k}"${O.papel===k?' selected':''}>${esc(p.n)}</option>`).join('')}</select></label><label>Habilidade do Papel<input id="cpi-hab" type="number" min="1" max="10" value="${O.hab||4}"></label></div>
 <div class="cpiat">${CPR.AT.map(([k,s])=>`<label class="${O.at[k]==null?'piq':''}">${s}<input id="cpi-${k}" type="number" min="1" max="10" inputmode="numeric" value="${O.at[k]||''}"></label>`).join('')}</div>
 <p style="margin:12px 0 4px"><b>${nP} perícia${nP===1?'':'s'} lida${nP===1?'':'s'}</b></p><p class="mute cpiper">${[...Object.entries(O.per).map(([k,v])=>(cpPerDe(k)||[0,k])[1]+' '+v),...O.perE.map(e=>(cpPerDe(e.k)||[0,e.k])[1]+(e.d?' ('+esc(e.d)+')':'')+' '+e.nv)].join(' · ')||'Nenhuma.'}</p>
 ${O.molde?cpiResumo(O):O.notas?'<p class="mute" style="font-size:13px">O resto do texto do PDF vai para as Notas da ficha.</p>':''}
 <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="cpiCria">Criar ficha</button></div></div>`)}
