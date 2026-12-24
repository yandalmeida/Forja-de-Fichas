/* exported cpBaseDaPericia */
/* ================= CYBERPUNK RED =================
   Fichas f.sis==='cpr'. Funções com prefixo cp. Catálogo em window.CPR (bloco cpr.js).
   f.cp: {at:{int..emp}, papel, hab, per:{chave:nível}, perE:[{k,d,nv}] (idioma, especialista local e afins),
          armas:[{n,k,dano,mun,cap,cdt,per,nt}], armad:{cabeca:{k,n,pb,pbAt},corpo:{...}}, cyber:[{n,parte,hum,custo,nt}],
          crit:[{n,tx}], gran:{tipo:qtd} (granadas, CP_GRANADAS), deck:{q,progs:[{k,rez,on}],hw:[k]} (cyberdeck, mod/net), veic:[{k,n,pde,max,nt,fam,up:[melhorias]}] (veículos; fam = da família do Nômade), sol:{defl,falha,ini,prec,fraco,amea} (Consciência de Combate), esp:{campo,upgrade,fabric,inven} (Tech),
          med:{cir,farm,crio,drogas:[]} (Medtech), papelNt, fontes:['core','cemk'?], lista:[{n,t,nt}] (equipe, veículos, contatos…), pmLog:[{d,v,m}], apar:{apelido,jogador,idade,altura,peso,olhos,cabelo,pele,desc}, equip (texto: equipamento e roupas), vicios, eb, vida, casa, rep, pm, humOutro, sorUsada, fluxo:{chave:texto}, notas} */
const CP_ATRIBUTOS = ['int', 'ref', 'des', 'tec', 'cool', 'fvo', 'sor', 'mov', 'tco', 'emp'];
const CP_MULTIPLO = new Set(['idioma', 'esp_local', 'ciencia', 'artes_marciais', 'instrumento']);
const CP_PARTES = ['Neural', 'Ciberóptico', 'Ciberáudio', 'Interno', 'Externo', 'Cibermoda', 'Ciberbraço', 'Ciberperna', 'Borgware', 'Outro'];
const cpObjetoOuVazio = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
  cpListaDeObjetos = v => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const cpNumeroEntre = (v, min, max, d = 0) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d;
};
const cpTextoCurto = v => (v == null ? '' : String(v).slice(0, 400));
function arrumaGranadasCp(c) {
  c.gran = cpObjetoOuVazio(c.gran);
  for (const k of Object.keys(c.gran)) {
    if (!/^[a-z]{2,6}$/.test(k)) delete c.gran[k];
    else c.gran[k] = cpNumeroEntre(c.gran[k], 0, 99);
  }
}
/* cyberdeck: qualidade (espaços), programas pela chave de CPR.PROGS (REZ atual, ativo) e hardware pela chave de CPR.HW; e a garagem */
function arrumaDeckEVeiculosCp(c) {
  c.deck = cpObjetoOuVazio(c.deck);
  c.deck.q = ['ruim', 'padrao', 'exc'].includes(c.deck.q) ? c.deck.q : '';
  c.deck.progs = cpListaDeObjetos(c.deck.progs)
    .slice(0, 20)
    .map(p => ({ k: cpTextoCurto(p.k), rez: cpNumeroEntre(p.rez, 0, 99), on: !!p.on }));
}
/* pontos do Solo, do Tecnauta (especialidades) e do Medtech */
function arrumaHabilidadesDoPapelCp(c) {
  c.sol = cpObjetoOuVazio(c.sol);
  CP_HABILIDADES_DO_SOLO.forEach(o => (c.sol[o[0]] = cpNumeroEntre(c.sol[o[0]], 0, o[3])));
  c.esp = cpObjetoOuVazio(c.esp);
  CP_ESPECIALIDADES.forEach(o => (c.esp[o[0]] = cpNumeroEntre(c.esp[o[0]], 0, 10)));
  c.med = cpObjetoOuVazio(c.med);
  c.med.cir = cpNumeroEntre(c.med.cir, 0, 10);
  c.med.farm = cpNumeroEntre(c.med.farm, 0, 5);
  c.med.crio = cpNumeroEntre(c.med.crio, 0, 5);
  c.med.drogas = (Array.isArray(c.med.drogas) ? c.med.drogas : []).filter(d => CP_DROGAS.some(x => x[0] === d)).slice(0, 5);
}
function arrumaImplantesCp(c) {
  c.cyber = cpListaDeObjetos(c.cyber).map(x => ({
    n: cpTextoCurto(x.n),
    parte: cpTextoCurto(x.parte),
    lado: x.lado === 'dir' || x.lado === 'esq' ? x.lado : '',
    hum: cpNumeroEntre(x.hum, 0, 99),
    custo: cpNumeroEntre(x.custo, 0, 9999999),
    nt: cpTextoCurto(x.nt),
    fx: x.fx === 0 ? 0 : 1
  }));
}
function arrumaArmadurasCp(c) {
  c.armad = cpObjetoOuVazio(c.armad);
  ['cabeca', 'corpo'].forEach(p => {
    const a = cpObjetoOuVazio(c.armad[p]);
    c.armad[p] = { k: cpTextoCurto(a.k), n: cpTextoCurto(a.n), pb: cpNumeroEntre(a.pb, 0, 30), pbAt: cpNumeroEntre(a.pbAt, 0, 30, cpNumeroEntre(a.pb, 0, 30)) };
  });
}
function arrumaArmasCp(c) {
  c.armas = cpListaDeObjetos(c.armas).map(arma => ({
    n: cpTextoCurto(arma.n),
    k: cpTextoCurto(arma.k),
    dano: cpTextoCurto(arma.dano),
    mun: cpNumeroEntre(arma.mun, 0, 999),
    cap: cpNumeroEntre(arma.cap, 0, 999),
    cdt: cpNumeroEntre(arma.cdt, 0, 9, 1),
    per: cpTextoCurto(arma.per),
    nt: cpTextoCurto(arma.nt),
    ...(['ap', 'exp', 'inc', 'borracha', 'smart', 'ven', 'bio', 'sono'].includes(arma.mt) ? { mt: arma.mt } : {}),
    ...(arma.q === 'ruim' || arma.q === 'exc' ? { q: arma.q } : {}),
    ...(Array.isArray(arma.ac) && arma.ac.length ? { ac: arma.ac.filter(k => /^aces_[a-z]+$/.test(k)).slice(0, 4) } : {}),
    ...(arma.enc ? { enc: 1 } : {})
  }));
}
function cpArrumaFicha(ficha) {
  if (faltaCpr(ficha)) return ficha;
  /* sem o catálogo ainda: não mexe (001-catalogo) */ seguro(ficha);
  arrumaFotoPos(ficha);
  ficha.sis = 'cpr';
  ficha.cp = cpObjetoOuVazio(ficha.cp);
  const cp = ficha.cp;
  cp.efx = Array.isArray(cp.efx) ? cp.efx.filter(e => e && typeof e === 'object' && (!e.ate || e.ate > Date.now())).slice(0, 8) : [];
  ficha.nome = cpTextoCurto(ficha.nome);
  ficha.tema = cpObjetoOuVazio(ficha.tema);
  cp.at = cpObjetoOuVazio(cp.at);
  CP_ATRIBUTOS.forEach(k => (cp.at[k] = cpNumeroEntre(cp.at[k], 1, 20, 5)));
  cp.papel = window.CPR && !CPR.PAPEIS[cp.papel] ? '' : cpTextoCurto(cp.papel);
  cp.hab = cpNumeroEntre(cp.hab, 0, 10, 4);
  cp.per = cpObjetoOuVazio(cp.per);
  for (const k in cp.per) cp.per[k] = cpNumeroEntre(cp.per[k], 0, 10);
  cp.perE = cpListaDeObjetos(cp.perE).map(x => ({ k: cpTextoCurto(x.k), d: cpTextoCurto(x.d), nv: cpNumeroEntre(x.nv, 0, 10) }));
  if (!cp.perE.length)
    cp.perE = [
      { k: 'idioma', d: 'Linguagem das Ruas', nv: 2 },
      { k: 'esp_local', d: 'Sua casa', nv: 2 }
    ];
  arrumaArmasCp(cp);
  arrumaArmadurasCp(cp);
  arrumaImplantesCp(cp);
  arrumaHabilidadesDoPapelCp(cp);
  cp.papelNt = cp.papelNt == null ? '' : String(cp.papelNt).slice(0, 4000);
  if (typeof cpArrumaEquipe === 'function') cpArrumaEquipe(cp);
  cp.fontes = ['core', ...(Array.isArray(cp.fontes) && cp.fontes.includes('cemk') ? ['cemk'] : [])];
  cp.lista = cpListaDeObjetos(cp.lista)
    .slice(0, 60)
    .map(y => ({ n: cpTextoCurto(y.n), t: cpTextoCurto(y.t), nt: cpTextoCurto(y.nt) }));
  cp.pmLog = cpListaDeObjetos(cp.pmLog)
    .slice(-200)
    .map(y => ({ d: cpTextoCurto(y.d), v: cpNumeroEntre(y.v, -99999, 99999), m: cpTextoCurto(y.m) }));
  cp.apar = cpObjetoOuVazio(cp.apar);
  CP_APARENCIA.forEach(([k]) => (cp.apar[k] = cpTextoCurto(cp.apar[k])));
  cp.apar.desc = cp.apar.desc == null ? '' : String(cp.apar.desc).slice(0, 4000);
  cp.crit = cpListaDeObjetos(cp.crit).map(x => ({ n: cpTextoCurto(x.n), tx: cpTextoCurto(x.tx) }));
  /* cyberdeck: qualidade (espaços), programas pela chave de CPR.PROGS (REZ atual, ativo) e hardware pela chave de CPR.HW */
  arrumaDeckEVeiculosCp(cp);
  cp.deck.hw = (Array.isArray(cp.deck.hw) ? cp.deck.hw : []).filter(k => typeof k === 'string').slice(0, 12);
  cp.veic = cpListaDeObjetos(cp.veic)
    .slice(0, 20)
    .map(v => ({
      k: cpTextoCurto(v.k),
      n: cpTextoCurto(v.n),
      pde: cpNumeroEntre(v.pde, 0, 999),
      max: cpNumeroEntre(v.max, 1, 999, 50),
      nt: cpTextoCurto(v.nt),
      ...(v.fam ? { fam: true } : {}),
      up: (Array.isArray(v.up) ? v.up : []).filter(u => typeof u === 'string').slice(0, 30)
    }));
  arrumaGranadasCp(cp);
  ['vicios', 'vida', 'casa'].forEach(k => (cp[k] = cpTextoCurto(cp[k])));
  ['notas', 'equip'].forEach(k => (cp[k] = cp[k] == null ? '' : String(cp[k]).slice(0, 4000)));
  cp.eb = cpNumeroEntre(cp.eb, -9999999, 99999999);
  cp.rep = cpNumeroEntre(cp.rep, 0, 10);
  cp.pm = cpNumeroEntre(cp.pm, 0, 99999);
  cp.humOutro = cpNumeroEntre(cp.humOutro, -999, 999);
  if (cp.escudo && typeof cp.escudo === 'object')
    cp.escudo = { on: !!cp.escudo.on, pv: cpNumeroEntre(cp.escudo.pv, 0, 99), max: cpNumeroEntre(cp.escudo.max, 1, 99, 10) };
  else delete cp.escudo;
  cp.vicio = (Array.isArray(cp.vicio) ? cp.vicio : []).filter(k => typeof CP_DROGAS_RUA === 'undefined' || CP_DROGAS_RUA[k]).slice(0, 5);
  cp.sorUsada = cpNumeroEntre(cp.sorUsada, 0, 20);
  cp.morteN = cpNumeroEntre(cp.morteN, 0, 30);
  cp.morto = !!cp.morto;
  cp.morteVez = String(cp.morteVez || '').slice(0, 80);
  cp.fluxo = cpObjetoOuVazio(cp.fluxo);
  for (const k in cp.fluxo) cp.fluxo[k] = cpTextoCurto(cp.fluxo[k]);
  /* cyberware novo (fx 0): arma embutida e armadura subdérmica entram na ficha uma vez (019) */
  if (typeof cpCyberAplicaNovos === 'function') cpCyberAplicaNovos(cp);
  ficha.pv = cpObjetoOuVazio(ficha.pv);
  const pv = cpCalcula(ficha).pv;
  ficha.pv.atual = ficha.pv.atual === undefined || ficha.pv.atual === '' || !Number.isFinite(+ficha.pv.atual) ? pv : cpNumeroEntre(ficha.pv.atual, -99, pv);
  ficha.pv.temp = 0;
  if (+ficha.pv.atual >= 1) cp.morteN = 0;
  return ficha;
}
const cpPericiaDe = k => (window.CPR && CPR.PER.find(p => p[0] === k)) || null;
const cpCyberDe = k => (window.CPR && k && CPR.CYBER.find(c => c[0] === k)) || null;
/* peça de cyberware para a ficha: na criação a Humanidade perdida é o valor fixo; depois, rola-se o dado da nota */
const cpCyberItem = c => ({ n: c[1], parte: c[2], hum: c[5], custo: c[4], nt: c[7] + (c[6] ? ' (depois da criação: ' + c[6] + ' de Humanidade)' : ''), fx: 0 });
const cpArmaduraDe = k => (window.CPR && CPR.ARMAD.find(a => a[0] === k)) || (typeof cpArmaduraSubDe === 'function' ? cpArmaduraSubDe(k) : null);
/* TCO com o cyberware (Enxerto Muscular, Frame Linear: 019); PV, Gravemente Ferido e Resistência à Morte usam essa TCO */
/* As contas da ficha (casos em testes/calculos_cpr.py). Devolve pv (máximo), gf (Gravemente Ferido), rm (Resistência à Morte),
   pen (penalidade da armadura), at (atributos valendo agora), hum, emp, ferido, mod (somado a toda rolagem) e lz (lesões). */
function cpCalcula(ficha) {
  const base = { ...ficha.cp.at, tco: typeof cpTcoDoCyber === 'function' ? cpTcoDoCyber(ficha) : ficha.cp.at.tco };
  const pv = 10 + 5 * Math.ceil((base.tco + base.fvo) / 2);
  const gf = Math.ceil(pv / 2);
  const pen = cpPenalidadeDaArmadura(ficha.cp);
  const hum = cpHumanidade(ficha.cp);
  const ferido = cpFerimento(+(ficha.pv || {}).atual, pv, gf);
  const lesoes = cpCriticoModificadores(ficha.cp);

  const at = { ...base };
  for (const k of ['ref', 'des', 'mov']) at[k] = Math.max(0, base[k] + pen);
  cpBaixaPorEfeitos(at, ficha);
  at.emp = Math.max(0, Math.min(base.emp, Math.floor(hum / 10)));
  if (ferido === 'mortal') at.mov = Math.max(1, at.mov - 6);
  if (lesoes.mov) at.mov = Math.max(1, at.mov + lesoes.mov);

  const mod = cpModDoFerimento(ficha, ferido) + lesoes.todas + cpModDosEfeitos(ficha.cp);
  return { pv, gf, rm: base.tco, pen, at, hum, emp: at.emp, ferido, mod, lz: lesoes };
}
/* só a pior penalidade entre a armadura da cabeça e a do corpo vale (0 ou negativa) */
function cpPenalidadeDaArmadura(cp) {
  const penalidades = ['cabeca', 'corpo'].map(local => {
    const vestida = (cp.armad || {})[local];
    const doCatalogo = vestida && cpArmaduraDe(vestida.k);
    return doCatalogo ? doCatalogo[3] : 0;
  });
  return Math.min(0, ...penalidades);
}
/* EMP × 10, menos o que o cyberware tirou e o que se perdeu (ou ganhou) de outro jeito */
function cpHumanidade(cp) {
  const doCyberware = (cp.cyber || []).reduce((soma, peca) => soma + (+peca.hum || 0), 0);
  return Math.max(-99, cp.at.emp * 10 - doCyberware - (+cp.humOutro || 0));
}
function cpFerimento(pvAtual, pvMaximo, gravementeFerido) {
  if (!Number.isFinite(pvAtual)) return '';
  if (pvAtual <= 0) return 'mortal';
  if (pvAtual <= gravementeFerido) return 'grave';
  return pvAtual < pvMaximo ? 'leve' : '';
}
/* efeitos que passam (Liche e Scorpion da NET) e vício em droga de rua (019) baixam o atributo, até no mínimo 1 */
function cpBaixaPorEfeitos(at, ficha) {
  const baixa = mudancas => {
    for (const [k, valor] of Object.entries(mudancas)) if (at[k] != null) at[k] = Math.max(1, at[k] + (+valor || 0));
  };
  const valendo = efeito => efeito.at && (!efeito.ate || efeito.ate > Date.now());
  (ficha.cp.efx || []).filter(valendo).forEach(efeito => baixa(efeito.at));
  if (typeof cpVicioAtributos === 'function') baixa(cpVicioAtributos(ficha));
}
/* −4 mortalmente ferido, −2 gravemente ferido (o Editor de Dor tira só o −2) */
function cpModDoFerimento(ficha, ferido) {
  if (ferido === 'mortal') return -4;
  if (ferido !== 'grave') return 0;
  const semDor = typeof cpCyberSemDorGrave === 'function' && cpCyberSemDorGrave(ficha);
  return semDor ? 0 : -2;
}
/* efx.mod soma em toda rolagem: agarramento (−2, 070) */
const cpModDosEfeitos = cp => (cp.efx || []).reduce((soma, efeito) => soma + (+efeito.mod || 0), 0);
/* efeitos das lesões críticas que mexem nas rolagens: MOVIMENTOS, todas as ações, ataques à distância, corpo a corpo, esquiva */
const CP_CRITICO_EFEITO_VISUAL = {
  'Pulmão Colapsado': { mov: -2 },
  'Perna Quebrada': { mov: -4 },
  'Perna Desmembrada': { mov: -6, semEsq: 1 },
  'Músculo Rompido': { cc: -2 },
  'Olho Perdido': { dist: -4 },
  'Olho Danificado': { dist: -2 },
  'Lesão Cerebral': { todas: -2 },
  Concussão: { todas: -2 }
};
function cpCriticoModificadores(c) {
  const o = { mov: 0, todas: 0, dist: 0, cc: 0, semEsq: 0, tx: [] };
  (c.crit || []).forEach(x => {
    const e = CP_CRITICO_EFEITO_VISUAL[x.n];
    if (!e) return;
    for (const k in e) o[k] += e[k];
    o.tx.push(x.n);
  });
  return o;
}
/* d10: 10 rola mais um e soma; 1 rola mais um e subtrai (uma vez só) */
function cpRolaDado(base, rnd = Math.random, semImp = false) {
  const d = () => 1 + Math.min(9, Math.floor(rnd() * 10)),
    a = d(),
    rolagem = { d: [a], explode: a === 10, implode: a === 1 && !semImp };
  let t = a;
  if (a === 10) {
    const b = d();
    rolagem.d.push(b);
    t += b;
  } else if (a === 1 && !semImp) {
    const b = d();
    rolagem.d.push(b);
    t -= b;
  }
  rolagem.total = t + (+base || 0);
  return rolagem;
}
/* marca invisível "1d10[6,3]" para os dados 3D (o núcleo lê esse formato no detalhe da rolagem); quem lê a tela não vê */
const cpDadosMarca = (faces, valores) => (valores.length ? `<span hidden>${valores.length}d${faces}[${valores.join(',')}]</span>` : '');
/* Mostra a conta inteira da rolagem: 1d10 (com explosão ou implosão) + cada bônus = total */
function cpConta(rolagem, termos) {
  const sg = v => (v < 0 ? ' − ' : ' + '),
    num = v => Math.abs(v),
    d0 = rolagem.d[0];
  let dado = rolagem.explode ? `(<b>10</b> + <b>${rolagem.d[1]}</b>)` : rolagem.implode ? `(<b>1</b> − <b>${rolagem.d[1]}</b>)` : `<b>${d0}</b>`;
  const ts = termos.map(([n, v], k) => `${sg(v)}${esc(n)} <b>${num(v)}</b>`).join('');
  const nota = rolagem.explode
    ? '<br><small class="cpnota">Tirou 10 no d10: explodiu e rolou mais 1d10 para somar.</small>'
    : rolagem.implode
      ? '<br><small class="cpnota">Tirou 1 no d10: implodiu e rolou mais 1d10 para tirar.</small>'
      : '';
  return `<span class="cpconta">1d10 ${dado}${ts} = <b>${rolagem.total}</b></span>${nota}${cpDadosMarca(10, rolagem.d)}`;
}
function cpNomeDoPapel(k) {
  return ((window.CPR && CPR.PAPEIS[k]) || {}).n || '';
}
function cpLinha(f) {
  const n = cpNomeDoPapel(f.cp.papel);
  return n ? n + ' · ' + ((CPR.PAPEIS[f.cp.papel] || {}).hab || 'Habilidade') + ' ' + f.cp.hab : 'Cyberpunk RED';
}
function cpVidaHTML(f) {
  const contas = cpCalcula(f),
    at = +f.pv.atual || 0,
    p = Math.max(0, Math.min(100, contas.pv ? (at / contas.pv) * 100 : 0));
  return (
    `<div class="vida"><span>PV ${at}/${contas.pv}</span><i><u class="` +
    (contas.ferido === 'grave' || contas.ferido === 'mortal' ? 'pessimo' : p < 75 ? 'mal' : '') +
    `" style="width:${p}%"></u></i>` +
    (contas.ferido === 'mortal'
      ? '<span>Mortalmente ferido</span>'
      : contas.ferido === 'grave'
        ? '<span>Gravemente ferido</span>'
        : `<span>Humanidade ${contas.hum}</span>`) +
    `</div>`
  );
}
function cpD10(n) {
  const elemento = $('#d10wrap');
  n = n || 1 + Math.floor(Math.random() * 10);
  elemento.classList.remove('gira', 'dez', 'um');
  void elemento.offsetWidth;
  elemento.classList.add('gira');
  $('#d10n').textContent = n;
  if (n === 10) elemento.classList.add('dez');
  if (n === 1) elemento.classList.add('um');
  eventoDaChuvaNeon(n);
  const fa = $('#d20fala');
  if (fa) fa.textContent = 'd10: ' + n + (n === 10 ? ', explode' : n === 1 ? ', implode' : '');
}
let abaDoCyberpunk = 'geral',
  cpEditandoAtributos = false; /* os campos dos atributos só aparecem no "Editar": antes cada valor saía duas vezes */
function cpIniciativaBonus(f) {
  return (f.cp.cyber || []).some(y => /kerenzikov/i.test(y.n)) ? 2 : 0;
}
/* busca de perícia na ficha */
const buscaDePericias = { q: '', desc: false };
function cpBuscaAplica() {
  const busca = tiraAcentos(buscaDePericias.q.trim());
  document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpper').forEach(d => {
    let n = 0;
    d.querySelectorAll('.cpl[data-n],.cpperm').forEach(l => {
      const ok = !busca || (l.dataset.n || '').includes(busca) || (l.classList.contains('cpperm') && tiraAcentos(l.textContent).includes(busca));
      l.hidden = !ok;
      if (ok && l.dataset.n) n++;
    });
    d.hidden = !!busca && !n;
  });
  const v = document.querySelector(':is(#v-ficha,#fichaRapB) .cpvazio');
  if (v) v.hidden = !busca || [...document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpper')].some(d => !d.hidden);
}
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'cpBusca') {
    buscaDePericias.q = e.target.value;
    cpBuscaAplica();
  }
});
document.addEventListener('keydown', evento => {
  if (evento.target && evento.target.id === 'cpBusca' && evento.key === 'Enter') {
    evento.preventDefault();
    const b = [...document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpl[data-n]:not([hidden]) .cpn')].find(x => !x.closest('[hidden]'));
    if (b) b.click();
  }
  if (evento.target && evento.target.id === 'cpBusca' && evento.key === 'Escape') {
    evento.target.value = '';
    buscaDePericias.q = '';
    cpBuscaAplica();
  }
});
