/* ================= ASSISTENTE DE CRIAÇÃO ================= */
let rascunho = null;
function novoRascunho() {
  return {
    sis: '2024',
    packs: ['xge'],
    step: 0,
    nome: '',
    jogador: '',
    classe: 'guerreiro',
    sub: '',
    sk: '',
    nivel: 1,
    especie: 'humano',
    bg: 'soldado',
    bgModo: '21',
    p2: 'for',
    p1: 'con',
    metodo: 'padrao',
    pool: [15, 14, 13, 12, 10, 8],
    asg: { for: 0, des: 1, con: 2, int: 3, sab: 4, car: 5 },
    pb: { for: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 },
    man: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    rolls: null,
    skC: [],
    skE: [],
    skH: [],
    armadura: 'nenhuma',
    escudo: false,
    armas: []
  };
}
function atributosBase(ficha) {
  const o = {};
  ATRIBUTOS.forEach(
    a =>
      (o[a] =
        ficha.metodo === 'compra'
          ? ficha.pb[a]
          : ficha.metodo === 'manual'
            ? +ficha.man[a]
            : (ficha.metodo === 'rolagem' ? (ficha.rolls || [])[ficha.asg[a]] : ficha.pool[ficha.asg[a]]) || 8)
  );
  return o;
}
function bonusAntecedente(ficha) {
  const b = {};
  const bg = antecedenteDe(ficha);
  if (ficha.bgModo === '111') bg.a.forEach(a => (b[a] = 1));
  else {
    b[ficha.p2] = 2;
    b[ficha.p1] = (b[ficha.p1] || 0) + 1;
  }
  return b;
}
/* perícias que o antecedente dá: todas as da lista, ou as escolhidas (d.bgSk) quando ele manda escolher algumas (skQ). As de skFixa
   vêm sempre */
function periciasDoAntecedente(ficha) {
  const bg = antecedenteDe(ficha);
  if (!bg.skQ || bg.skQ >= bg.sk.length) return bg.sk;
  const fixas = bg.skFixa || [];
  ficha.bgSk = [...fixas, ...(ficha.bgSk || []).filter(k => bg.sk.includes(k) && !fixas.includes(k))].slice(0, bg.skQ);
  return ficha.bgSk;
}
function bonusRaca(ficha) {
  const rc = especieDe(ficha),
    o = { ...(rc.a || {}) };
  if (!rc.esc) return o;
  const escolhidos = (ficha.re || []).slice(0, rc.esc.n);
  // ou21: três atributos valem +1 cada; só dois valem +2 no primeiro e +1 no segundo
  const valores = rc.esc.ou21 && escolhidos.length < 3 ? [2, 1] : rc.esc.vs || [];
  escolhidos.forEach((a, i) => (o[a] = (o[a] || 0) + (valores[i] || rc.esc.v || 1)));
  return o;
}
function atributosFinais(d) {
  const b = atributosBase(d),
    bb = d.sis === '2014' ? bonusRaca(d) : bonusAntecedente(d),
    o = {};
  ATRIBUTOS.forEach(a => (o[a] = Math.min(20, b[a] + (bb[a] || 0))));
  return o;
}
const PASSOS_DA_CRIACAO = ['Conceito', 'Origem', 'Atributos', 'Perícias', 'Equipamento'];
const masmorraSoma = d => (d.gest ? [] : d.mc || []).reduce((s, x) => s + (+x.n || 0), 0);
const nivelPrincipal = d => Math.max(1, +d.nivel - masmorraSoma(d));
const talentoDeOrigem = d => (d.sis === '2014' ? null : talentoDaOrigem(d, 'bg'));
/* Equipamento inicial (opção A da classe) e ouro alternativo */
const KITS = {
  barbaro: { arm: 'nenhuma', esc: 0, armas: ['Machado grande', 'Machadinha'], ex: [['Machadinha (extra)', 3, 1]], it: ['pac_explorador'], po: 15, ouro: 75 },
  bardo: {
    arm: 'couro',
    esc: 0,
    armas: ['Adaga'],
    ex: [
      ['Adaga (extra)', 1, 0.5],
      ['Pacote de Artista', 1, 19]
    ],
    it: ['alaude'],
    po: 19,
    ouro: 90
  },
  bruxo: {
    arm: 'couro',
    esc: 0,
    armas: ['Foice curta', 'Adaga'],
    ex: [
      ['Adaga (extra)', 1, 0.5],
      ['Livro oculto', 1, 2.5]
    ],
    it: ['foco', 'pac_estudioso'],
    po: 15,
    ouro: 100
  },
  clerigo: { arm: 'camisao', esc: 1, armas: ['Maça'], ex: [], it: ['simbolo', 'pac_sacerdote'], po: 7, ouro: 110 },
  druida: {
    arm: 'couro',
    esc: 1,
    armas: ['Foice curta', 'Bordão'],
    ex: [['Foco druídico (ramo de visco)', 1, 0]],
    it: ['herbalismo', 'pac_explorador'],
    po: 9,
    ouro: 50
  },
  feiticeiro: {
    arm: 'nenhuma',
    esc: 0,
    armas: ['Lança', 'Adaga'],
    ex: [
      ['Adaga (extra)', 1, 0.5],
      ['Foco arcano (cristal)', 1, 0.5]
    ],
    it: ['pac_masmorra'],
    po: 28,
    ouro: 50
  },
  guerreiro: { arm: 'malha', esc: 0, armas: ['Espada grande', 'Mangual', 'Azagaia'], ex: [['Azagaia (extra)', 7, 1]], it: ['pac_masmorra'], po: 4, ouro: 155 },
  ladino: {
    arm: 'couro',
    esc: 0,
    armas: ['Adaga', 'Espada curta', 'Arco curto'],
    ex: [
      ['Adaga (extra)', 1, 0.5],
      ['Pacote de Assaltante', 1, 23]
    ],
    it: ['flechas', 'aljava', 'ladrao'],
    po: 8,
    ouro: 100
  },
  mago: {
    arm: 'nenhuma',
    esc: 0,
    armas: ['Adaga', 'Bordão'],
    ex: [
      ['Adaga (extra)', 1, 0.5],
      ['Robe', 1, 2]
    ],
    it: ['grimorio', 'pac_estudioso'],
    po: 5,
    ouro: 55
  },
  monge: { arm: 'nenhuma', esc: 0, armas: ['Lança', 'Adaga'], ex: [['Adaga (extra)', 4, 0.5]], it: ['flauta', 'pac_explorador'], po: 11, ouro: 50 },
  paladino: { arm: 'malha', esc: 1, armas: ['Espada longa', 'Azagaia'], ex: [['Azagaia (extra)', 5, 1]], it: ['simbolo', 'pac_sacerdote'], po: 9, ouro: 150 },
  patrulheiro: {
    arm: 'couro_batido',
    esc: 0,
    armas: ['Cimitarra', 'Espada curta', 'Arco longo'],
    ex: [['Foco druídico (ramo de visco)', 1, 0]],
    it: ['flechas', 'aljava', 'pac_explorador'],
    po: 7,
    ouro: 150
  },
  artifice: {
    arm: 'couro_batido',
    esc: 0,
    armas: ['Adaga', 'Besta leve'],
    ex: [['Ferramentas de artesão', 1, 3]],
    it: ['virotes', 'ladrao', 'pac_masmorra'],
    po: 16,
    ouro: 150
  }
};
const kitDe = c => KITS[c] || null;
const ouroNivel = n => (n >= 17 ? [20000, 250] : n >= 11 ? [5000, 250] : n >= 5 ? [500, 25] : null);
function equipHTML(ficha) {
  const kit = kitDe(ficha.classe),
    modo = ficha.eqModo || (kit ? 'kit' : 'manual'),
    on = ouroNivel(+ficha.nivel);
  let html =
    `<label>Equipamento inicial</label><div class="seg" style="max-width:560px;margin-bottom:10px">` +
    (kit ? `<button data-a="wset" data-k="eqModo" data-v="kit" class="${modo === 'kit' ? 'on' : ''}">Pacote da classe</button>` : '') +
    `<button data-a="wset" data-k="eqModo" data-v="ouro" class="${modo === 'ouro' ? 'on' : ''}">Só ouro</button>` +
    `<button data-a="wset" data-k="eqModo" data-v="manual" class="${modo === 'manual' ? 'on' : ''}">Escolher</button></div>`;
  if (modo === 'kit') {
    const it = kit.it.map(x => TALENTOS_E_ITENS.I[x] && TALENTOS_E_ITENS.I[x].n).filter(Boolean);
    html +=
      `<div class="info">` +
      esc(
        [
          ARMADURAS[kit.arm] && kit.arm !== 'nenhuma' ? ARMADURAS[kit.arm][0] : '',
          kit.esc ? 'Escudo' : '',
          ...kit.armas,
          ...kit.ex.map(([n, q]) => n + (q > 1 ? ' ×' + q : '')),
          ...it
        ]
          .filter(Boolean)
          .join(', ')
      ) +
      ` · <b>${kit.po} po</b></div>`;
  } else if (modo === 'ouro')
    html +=
      `<div class="info">Você começa com ` +
      `<b>${kit ? kit.ouro : 100} po</b> no lugar do pacote da classe e compra o equipamento depois, no Inventário e em Combate.` +
      `</div>`;
  if (on) {
    if (ficha.ouroExtra == null) ficha.ouroExtra = on[0] + (1 + Math.floor(Math.random() * 10)) * on[1];
    html +=
      `<div class="info" style="margin-top:8px;border-left:4px solid var(--gold)">` +
      `<label class="row" style="gap:8px;cursor:pointer;margin:0">` +
      `<input type="checkbox" data-a="woext" ${ficha.ouroUsar !== false ? 'checked' : ''}` +
      ` style="width:20px;min-height:20px"> <span>Riqueza de nível ${ficha.nivel}: <b>+${ficha.ouroExtra} po</b> ` +
      `<span class="mute">(${on[0]} + 1d10 × ${on[1]})</span></span></label>` +
      `<button class="btn sm" data-a="worol" style="margin-top:6px">Rolar de novo</button>` +
      `<p class="mute" style="font-size:13px;margin:6px 0 0">Sugestão do Guia do Mestre para personagens que começam em nível` +
      ` alto. Combine com o mestre itens mágicos iniciais (` +
      (+ficha.nivel >= 17 ? '2 incomuns, 2 raros e 1 muito raro' : +ficha.nivel >= 11 ? '2 incomuns e 1 raro' : '1 incomum') +
      `).</p></div>`;
  }
  return html;
}
/* Perícias e especializações ganhas por classe e subclasse */
const SABER = ['arca', 'hist', 'natu', 'reli'];
function periciasGanhas(sis, classe, nivel, sk, primeira) {
  const ganhos = [],
    v14 = sis === '2014',
    especializa = (q, of, src) => ganhos.push({ t: 'exp', q, of, src }),
    pr = (q, of, src, t) => ganhos.push({ t: t || 'prof', q, of, src });
  sk = sk || '';
  if (classe === 'ladino' && (nivel === 1 || nivel === 6)) {
    especializa(2, null, 'Ladino ' + nivel + 'º: Especialização');
    if (v14) ganhos[ganhos.length - 1].tools = ['ladrao'];
  }
  if (classe === 'bardo' && (v14 ? [3, 10] : [2, 9]).includes(nivel)) especializa(2, null, 'Bardo ' + nivel + 'º: Especialização');
  if (classe === 'patrulheiro' && !v14 && nivel === 2) especializa(1, null, 'Patrulheiro 2º: Explorador Hábil');
  if (classe === 'patrulheiro' && !v14 && nivel === 9) especializa(2, null, 'Patrulheiro 9º: Especialização');
  if (classe === 'mago' && !v14 && nivel === 2) especializa(1, ['arca', 'hist', 'inve', 'medi', 'natu', 'reli'], 'Mago 2º: Erudito');
  if (classe === 'academico' && (nivel === 3 || nivel === 10)) especializa(2, null, 'Acadêmico ' + nivel + 'º: Especialização');
  const especializacaoSw = { sw_operativo: [1, 6], sw_erudito: [3, 10], sw_batedor: [6, 14] }[classe];
  if (especializacaoSw && especializacaoSw.includes(nivel)) especializa(2, null, CLASSES[classe].n + ' ' + nivel + 'º: Especialização');
  if (classe === 'cozinheiro' && (nivel === 2 || nivel === 9)) {
    especializa(2, null, 'Cozinheiro ' + nivel + 'º: Especialização');
    ganhos[ganhos.length - 1].tools = ['cozinheiro'];
  }
  if (classe === 'bardo' && /(^|_)conhecimento$/.test(sk) && nivel === 3) pr(3, null, 'Colégio do Conhecimento: Proficiências Bônus');
  if (classe === 'clerigo' && /^phb14_conhecimento$/.test(sk) && nivel === 1)
    pr(2, SABER, 'Domínio do Conhecimento: Bênçãos do Conhecimento (proficiência e especialização)', 'profexp');
  if (!primeira && nivel === 1) {
    if (classe === 'bardo') pr(1, null, 'Multiclasse em Bardo: 1 perícia');
    if (classe === 'patrulheiro') pr(1, CLASSES.patrulheiro.sk, 'Multiclasse em Patrulheiro: 1 perícia');
    if (classe === 'ladino') pr(1, CLASSES.ladino.sk, 'Multiclasse em Ladino: 1 perícia');
  }
  return ganhos;
}
function periciasGanhasAte(ficha) {
  const out = [];
  const ms = nivelPrincipal(ficha) >= REGRAS_DND.subNv(ficha.classe, ficha.sis) ? ficha.sk : '';
  for (let n = 1; n <= nivelPrincipal(ficha); n++) periciasGanhas(ficha.sis, ficha.classe, n, ms, true).forEach(x => out.push(x));
  (ficha.mc || []).forEach(m => {
    if (!m.c) return;
    const s2 = +m.n >= REGRAS_DND.subNv(m.c, ficha.sis) ? m.sk : '';
    for (let n = 1; n <= +m.n; n++) periciasGanhas(ficha.sis, m.c, n, s2, false).forEach(x => out.push(x));
  });
  out.sort((a, b) => (a.t === 'exp') - (b.t === 'exp'));
  return out;
}
function periciasEmFichasHTML(gs, sel, prof, act, exps) {
  const usados = new Set(exps || []),
    out = [];
  let profs = new Set(prof);
  gs.forEach((ganho, i) => {
    const escolhidas = (sel[i] = (sel[i] || []).filter(k => (ganho.t === 'exp' ? profs.has(k) : true)));
    const opts = (ganho.of || TODAS_AS_PERICIAS)
      .concat((ganho.tools || []).map(t => 't:' + t))
      .filter(k => escolhidas.includes(k) || (ganho.t === 'exp' ? profs.has(k) && !usados.has(k) : ganho.t === 'profexp' ? !usados.has(k) : !profs.has(k)));
    out.push(
      `<label style="margin-top:14px">${esc(ganho.src)} (${escolhidas.length}/${ganho.q})</label>` +
        (opts.length
          ? `<div class="chips">` +
            opts
              .map(
                k =>
                  `<button class="chip ${escolhidas.includes(k) ? 'on' : ''}" data-a="${act}" data-i="${i}"` +
                  ` data-v="${k}" ${!escolhidas.includes(k) && escolhidas.length >= ganho.q ? 'disabled' : ''}` +
                  `>${NOME_DA_PERICIA[k] || (PROFS.FN[k.slice(2)] || [])[1] || k}</button>`
              )
              .join('') +
            `</div>`
          : '<p class="mute" style="font-size:14px;margin:0">Escolha primeiro as perícias em que é proficiente.</p>')
    );
    escolhidas.forEach(k => {
      if (ganho.t === 'exp' || ganho.t === 'profexp') usados.add(k);
      if (ganho.t !== 'exp') profs.add(k);
    });
  });
  return out.join('');
}
/* de: grupos (Artesão, Jogos...) ou ferramentas soltas (ladrao), separados por | */
const ferramentasDoGrupo = de => PROFS.FER.filter(([chave, , , grupo]) => de.split('|').some(parte => parte === grupo || parte === chave));
function ferramentaFixos(d) {
  const C = PROFS.CLS[d.classe] || {},
    B = PROFS.bgx(d.sis, d.bg) || {};
  return [...new Set([...(C.fixo || []), ...(B.fixo || [])])];
}
function ferramentaAssistente(d) {
  return [...new Set([...ferramentaFixos(d), ...(d.ferC || []), ...(d.ferB || [])])];
}
function idiomaFixos(ficha) {
  const C = PROFS.CLS[ficha.classe] || {},
    S = especiesDaEdicao(ficha)[ficha.especie] || {};
  return [...new Set([...(ehSw(ficha) ? [] : ['Comum']), ...(C.idi || []), ...(S.idi || [])])];
}
function idiomaQ(ficha) {
  const C = PROFS.CLS[ficha.classe] || {},
    B = PROFS.bgx(ficha.sis, ficha.bg) || {},
    S = especiesDaEdicao(ficha)[ficha.especie] || {};
  return (ficha.sis === '2014' ? B.idi || 0 : 2 + (C.idiQ || 0)) + (+S.idiX || 0);
}
function idiomaFerramentaHTML(ficha) {
  ficha.idi = ficha.idi || [];
  const daClasse = PROFS.CLS[ficha.classe] || {},
    doAntecedente = PROFS.bgx(ficha.sis, ficha.bg) || {},
    fx = idiomaFixos(ficha),
    idiomasLivres = idiomaQ(ficha),
    fixT = ferramentaFixos(ficha);
  ficha.ferC = (ficha.ferC || [])
    .filter(k => daClasse.de && ferramentasDoGrupo(daClasse.de).some(x => x[0] === k) && !fixT.includes(k))
    .slice(0, daClasse.q || 0);
  ficha.ferB = (ficha.ferB || [])
    .filter(k => doAntecedente.esc && ferramentasDoGrupo(doAntecedente.esc.de).some(x => x[0] === k) && !fixT.includes(k) && !ficha.ferC.includes(k))
    .slice(0, doAntecedente.esc ? doAntecedente.esc.q : 0);
  ficha.idi = ficha.idi.slice(0, idiomasLivres);
  const nomeDaFerramenta = chave => (PROFS.FN[chave] || [0, chave])[1];
  const nomeG = de =>
    de
      .split('|')
      .map(g => ({ Artesão: 'ferramenta de artesão', Instrumentos: 'instrumento musical', Jogos: 'conjunto de jogo' })[g] || nomeDaFerramenta(g).toLowerCase())
      .join(' ou ');
  const grupo = (lista, sel, q, act, outros) =>
    `<div class="chips">` +
    lista
      .filter(x => !fixT.includes(x[0]) && !outros.includes(x[0]))
      .map(
        x =>
          `<button class="chip ${sel.includes(x[0]) ? 'on' : ''}" data-a="${act}"` +
          ` data-v="${x[0]}" ${!sel.includes(x[0]) && sel.length >= q ? 'disabled' : ''}>${esc(x[1])}</button>`
      )
      .join('') +
    `</div>`;
  let html =
    `<h3 style="margin:22px 0 0">Idiomas ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${ficha.idi.length}/${idiomasLivres}</span></h3>` +
    `<p class="mute" style="font-size:14px;margin:4px 0 8px">` +
    (ficha.sis === '2014'
      ? `Comum${daClasse.idi ? ', ' + daClasse.idi.join(', ') : ''} e ${idiomasLivres} do antecedente. Os idiomas próprios da raça você anota depois na ficha.`
      : `Comum${daClasse.idi ? ' e ' + daClasse.idi.join(', ') : ''}, mais ${idiomasLivres} à escolha.`) +
    `</p>\n <div class="chips">` +
    fx.map(x => `<span class="chip lock">${esc(x)}</span>`).join('') +
    (idiomasLivres
      ? [...PROFS.IDI.comuns, ...PROFS.IDI.raros]
          .filter(x => !fx.includes(x))
          .map(
            x =>
              `<button class="chip ${ficha.idi.includes(x) ? 'on' : ''}" data-a="widi" data-v="${esc(x)}" ` +
              (!ficha.idi.includes(x) && ficha.idi.length >= idiomasLivres ? 'disabled' : '') +
              `>${esc(x)}` +
              (PROFS.IDI.raros.includes(x) ? ' <span class="mute" style="font-size:12px;margin-left:4px">raro</span>' : '') +
              `</button>`
          )
          .join('')
      : '') +
    `</div>\n <h3 style="margin:22px 0 0">Ferramentas</h3>` +
    (fixT.length
      ? `<p class="mute" style="font-size:14px;margin:4px 0 6px">Já incluídas pela classe e pelo antecedente:</p>` +
        `<div class="chips">` +
        fixT.map(k => `<span class="chip lock">${esc(PROFS.FN[k][1])}</span>`).join('') +
        `</div>`
      : '');
  if (daClasse.q)
    html +=
      `<label style="margin-top:12px">${esc(CLASSES[ficha.classe].n)}: escolha ${daClasse.q} ${nomeG(daClasse.de)} (${ficha.ferC.length}` +
      `/${daClasse.q})</label>` +
      grupo(ferramentasDoGrupo(daClasse.de), ficha.ferC, daClasse.q, 'wferc', ficha.ferB);
  if (doAntecedente.esc)
    html +=
      `<label style="margin-top:12px">${esc(antecedenteDe(ficha).n)}: escolha ${doAntecedente.esc.q} ${nomeG(doAntecedente.esc.de)}` +
      ` (${ficha.ferB.length}/${doAntecedente.esc.q})</label>` +
      grupo(ferramentasDoGrupo(doAntecedente.esc.de), ficha.ferB, doAntecedente.esc.q, 'wferb', ficha.ferC);
  if (!PROFS.bgx(ficha.sis, ficha.bg))
    html +=
      `<p class="mute" style="font-size:14px;margin:6px 0 0">Esse antecedente não tem ferramentas cadastradas: adicione na` +
      ` ficha, em Idiomas e ferramentas.</p>`;
  if (!fixT.length && !daClasse.q && !doAntecedente.esc)
    html += `<p class="mute" style="font-size:14px;margin:4px 0 0">Nenhuma ferramenta da classe ou do antecedente.</p>`;
  return (
    `${html}` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Outras proficiências (de talentos ou combinadas com o mestre)` +
    ` podem ser adicionadas na ficha.</p>`
  );
}
function fichaDoRascunho(ficha) {
  return {
    ...(ficha.gest ? { gest: 1 } : {}),
    sis: ficha.sis,
    mundo: ficha.mundo,
    packs: ficha.sis === 'hb' ? [] : ficha.packs,
    classes: [
      { c: ficha.classe, n: nivelPrincipal(ficha), sk: nivelPrincipal(ficha) >= REGRAS_DND.subNv(ficha.classe, ficha.sis) ? ficha.sk : '' },
      ...(ficha.mc || []).filter(x => x.c).map(x => ({ c: x.c, n: +x.n, sk: +x.n >= REGRAS_DND.subNv(x.c, ficha.sis) ? x.sk || '' : '' }))
    ],
    esc: ficha.esc || (ficha.esc = {}),
    inv: ficha.inv || (ficha.inv = []),
    pacto: ficha.pacto || '',
    face: 'donzela',
    skills: {},
    attr: {}
  };
}
function espacosDeEstilo(ficha) {
  if (ficha.sis === '2014') return [];
  const out = [];
  [{ c: ficha.classe, n: nivelPrincipal(ficha) }, ...(ficha.mc || []).map(x => ({ c: x.c, n: +x.n }))].forEach(({ c, n }) => {
    if ((c === 'guerreiro' && n >= 1) || ((c === 'paladino' || c === 'patrulheiro') && n >= 2)) out.push(c);
  });
  ficha.estilos = (ficha.estilos || []).slice(0, out.length);
  return out;
}
/* um estilo de luta para cada classe que dá estilo */
function estilosDeLutaHTML(ficha) {
  const es = espacosDeEstilo(ficha);
  if (!es.length) return '';
  const ops = Object.entries(TALENTOS_E_ITENS.T)
    .filter(([k, t]) => t.cat === 'estilo' && (homebrewLiberado(ficha, t) || pacoteLiberado(ficha, t, true)))
    .sort((a, b) => a[1].n.localeCompare(b[1].n));
  return es
    .map((c, i) => {
      const k = ficha.estilos[i],
        t = k && TALENTOS_E_ITENS.T[k];
      return (
        `<label style="margin-top:14px" for="w-est${i}">Estilo de Luta (${esc(CLASSES[c].n)})</label>` +
        `<select id="w-est${i}" data-west="${i}"><option value="">— escolher —</option>` +
        ops
          .filter(([, tt]) => !tt.soClasse || tt.soClasse === c)
          .map(
            ([kk, tt]) =>
              `<option value="${kk}"${kk === k ? ' selected' : ''}${ficha.estilos.includes(kk) && kk !== k ? ' disabled' : ''}>${esc(tt.n)}</option>`
          )
          .join('') +
        `</select>` +
        (t ? `<div class="info" style="margin-top:6px;font-size:14px">${esc(t.r || '')}</div>` : '')
      );
    })
    .join('');
}
/* escolhas da classe (metamagia, manobras, runas...): ficam só as que o nível permite */
function escolhasDaClasseHTML(ficha, df) {
  return escGrupos(df)
    .map(({ g: grupo, n, max }) => {
      const escolhidas = (ficha.esc[grupo.id] = (ficha.esc[grupo.id] || []).filter(k => grupo.o.some(o => o[0] === k && o[2] <= n)));
      const tiers = new Set(escolhidas.map(k => (grupo.o.find(o => o[0] === k) || [])[2]));
      const ops = grupo.o.filter(o => escolhaServe(df, o) && o[2] <= n);
      return (
        `<label style="margin-top:14px">${esc(grupo.n)} ${grupo.opc ? '' : `(${escolhidas.length}/${max})`}</label>` +
        (grupo.dica ? `<p class="mute" style="font-size:13px;margin:0 0 6px">${esc(grupo.dica)}</p>` : '') +
        `<div class="chips">` +
        ops
          .map(o => {
            const on = escolhidas.includes(o[0]),
              dis = !on && (escolhidas.length >= max || (grupo.umPor && tiers.has(o[2])));
            return (
              `<button class="chip ${on ? 'on' : ''}" data-a="wesc" data-g="${grupo.id}" data-v="${esc(o[0])}"` +
              ` title="${esc(o[3])}" ${dis ? 'disabled' : ''}>${esc(o[1])}` +
              (o[2] > 1 && grupo.umPor ? ` <span class="mute" style="font-size:12px;margin-left:4px">${o[2]}º</span>` : '') +
              `</button>`
            );
          })
          .join('') +
        `</div>` +
        (escolhidas.length
          ? `<div class="info" style="margin-top:6px;font-size:14px">` +
            escolhidas
              .map(k => {
                const o = grupo.o.find(x => x[0] === k);
                return `<b>${esc(o[1])}</b>: ${esc(o[3])}`;
              })
              .join('<br>') +
            `</div>`
          : '')
      );
    })
    .join('');
}
/* Bruxo: Dádiva do Pacto e Invocações Místicas */
function pactoEInvocacoesHTML(ficha, df) {
  const bx = df.classes.find(x => x.c === 'bruxo');
  if (!bx) return '';
  let html = '';
  const nivel = +bx.n,
    max = window.INV_N(ficha.sis, nivel),
    edicao = edicaoDasInvocacoes(df);
  if (ficha.sis !== '2024' && nivel >= 3)
    html +=
      `<label style="margin-top:14px">Dádiva do Pacto</label><div class="chips">` +
      ['lamina', 'corrente', 'tomo']
        .concat(invocacaoDaEdicao(df, { pk: 'tce' }) ? ['talisma'] : [])
        .map(k => `<button class="chip ${ficha.pacto === k ? 'on' : ''}" data-a="wpacto" data-v="${k}">${PACTOS[k]}</button>`)
        .join('') +
      `</div>`;
  if (max) {
    ficha.inv = ficha.inv.filter(k => {
      const x = window.INV[k];
      return x && !invocacaoPorque({ ...df, inv: ficha.inv.filter(z => z !== k) }, k, x, nivel);
    });
    const ops = Object.entries(window.INV)
      .filter(
        ([k, x]) =>
          (x.v === '*' || edicao === '*' || x.v === edicao) && invocacaoDaEdicao(df, x) && (ficha.inv.includes(k) || !invocacaoPorque(df, k, x, nivel))
      )
      .sort((a, b) => a[1].n.localeCompare(b[1].n));
    html +=
      `<label style="margin-top:14px">Invocações Místicas (${ficha.inv.length}/${max})</label>` +
      `<p class="mute" style="font-size:13px;margin:0 0 6px">Só aparecem as que você já pode pegar; novas opções surgem` +
      ` conforme escolhe o pacto e outras invocações.</p><div class="chips">` +
      ops
        .map(([k, x]) => {
          const on = ficha.inv.includes(k);
          return (
            `<button class="chip ${on ? 'on' : ''}" data-a="winv" data-v="${k}"` +
            ` title="${esc(x.r)}" ${!on && ficha.inv.length >= max ? 'disabled' : ''}>${esc(x.n)}</button>`
          );
        })
        .join('') +
      `</div>` +
      (ficha.inv.length
        ? `<div class="info" style="margin-top:6px;font-size:14px">` +
          ficha.inv.map(k => `<b>${esc(window.INV[k].n)}</b>: ${esc(window.INV[k].r)}`).join('<br>') +
          `</div>`
        : '');
  }
  return html;
}
function escAssistenteHTML(ficha) {
  const df = fichaDoRascunho(ficha);
  const html = estilosDeLutaHTML(ficha) + escolhasDaClasseHTML(ficha, df) + pactoEInvocacoesHTML(ficha, df);
  return html ? `<h3 style="margin:22px 0 0">Escolhas de classe</h3>` + html : '';
}
function proficienciaAssistente(ficha) {
  const sp = especieDe(ficha),
    s = new Set([...periciasDoAntecedente(ficha), ...ficha.skC, ...ficha.skE, ...(ficha.sis === '2014' && sp.sk ? sp.sk : [])]);
  if (ficha.sis !== '2014' && (talentoDeOrigem(ficha) === 'habilidoso' || (ehHumanoDe2024(ficha) && talentoDaOrigem(ficha, 'hum') === 'habilidoso')))
    ficha.skH.forEach(k => s.add(k));
  ferramentaAssistente(ficha).forEach(t => s.add('t:' + t));
  ['tob', 'hob'].forEach(b => {
    const T = ficha[b];
    if (!T) return;
    const sl = b === 'tob' ? 'bg' : 'hum';
    if (talentoDaOrigem(ficha, sl) === 'hb' && (sl === 'bg' || ehHumanoDe2024(ficha))) (T.sk || []).forEach(k => s.add(k));
  });
  return s;
}
/* veículos são só proficiência: não entram no inventário (Kit de venenos e Ferramentas de vidreiro também começam com v e entram) */
const ehVeiculo = ferramenta => /^v(terrestre|aquatico)$/.test(ferramenta);
/* o pacote do antecedente. O Agente Dimir leva também o da guilda em que está infiltrado: itens, ferramentas e ouro */
const NOMES_DAS_FERRAMENTAS = { Artesão: 'Ferramenta de artesão', Instrumentos: 'Instrumento musical', Jogos: 'Conjunto de jogo' };
function pacoteDoAntecedente(ficha) {
  const pacote = PROFS.bgx(ficha.sis, ficha.bg);
  if (!pacote || !pacote.infiltrado) return pacote;
  const guilda = pacote.infiltrado.includes(ficha.bgGuilda) ? ficha.bgGuilda : pacote.infiltrado[0];
  const outro = PROFS.bgx(ficha.sis, guilda);
  const aEscolha = outro.esc
    ? [
        [
          outro.esc.de
            .split('|')
            .map(grupo => NOMES_DAS_FERRAMENTAS[grupo] || grupo)
            .join(' ou ') + ' (à escolha)',
          1,
          1
        ]
      ]
    : [];
  const fixo = [...new Set([...(pacote.fixo || []), ...(outro.fixo || [])])];
  return { ...pacote, guilda, fixo, it: [...pacote.it, ...outro.it, ...aEscolha], po: pacote.po + outro.po };
}
function guildaInfiltradaHTML(pacote) {
  if (!pacote.guilda) return '';
  const chips = pacote.infiltrado.map(
    chave =>
      `<button class="chip ${chave === pacote.guilda ? 'on' : ''}" data-a="wset" data-k="bgGuilda" data-v="${chave}">${esc(
        chave[0].toUpperCase() + chave.slice(1)
      )}</button>`
  );
  return `<label>Em qual guilda você está infiltrado?</label><div class="chips" style="margin-bottom:10px">${chips.join('')}</div>`;
}
function antecedenteEquipamentoHTML(ficha) {
  const doAntecedente = pacoteDoAntecedente(ficha),
    modo = ficha.bgEq || 'pac',
    bn = antecedenteDe(ficha).n,
    ouro = ficha.sis === '2014' ? (doAntecedente ? doAntecedente.po : 10) : 50;
  if (!doAntecedente)
    return (
      `<label style="margin-top:18px">Equipamento do antecedente (${esc(bn)})</label>` +
      `<div class="info">Esse antecedente não tem pacote cadastrado. Você recebe <b>50 po</b> e anota os itens depois.</div>`
    );
  const it = (doAntecedente.it || [])
      .map(x => (typeof x === 'string' ? (TALENTOS_E_ITENS.I[x] || {}).n : x[0] + (x[1] > 1 ? ' ×' + x[1] : '')))
      .filter(Boolean),
    fer = [...(doAntecedente.fixo || []).filter(k => !ehVeiculo(k)).map(k => PROFS.FN[k][1]), ...(ficha.ferB || []).map(k => PROFS.FN[k][1])];
  return (
    `<label style="margin-top:18px">Equipamento do antecedente (${esc(bn)})</label>` +
    guildaInfiltradaHTML(doAntecedente) +
    `<div class="seg" style="max-width:560px;margin-bottom:10px">` +
    `<button data-a="wset" data-k="bgEq" data-v="pac" class="${modo === 'pac' ? 'on' : ''}">Pacote do antecedente</button>` +
    `<button data-a="wset" data-k="bgEq" data-v="ouro" class="${modo === 'ouro' ? 'on' : ''}">Só ${ouro} po</button></div>\n ` +
    (modo === 'pac'
      ? `<div class="info">${esc([...(doAntecedente.armas || []), ...fer, ...it].join(', '))} · <b>${doAntecedente.po} po</b></div>`
      : `<div class="info">Você recebe <b>${ouro} po</b> no lugar dos itens do antecedente. As proficiências do antecedente continuam valendo.</div>`)
  );
}
function aumentosDeAtributo(ficha) {
  let out = [];
  [{ c: ficha.classe, n: nivelPrincipal(ficha) }, ...(ficha.mc || []).map(x => ({ c: x.c, n: +x.n }))].forEach(({ c, n }) => {
    if (!c || !CLASSES[c]) return;
    for (let l = 1; l <= n; l++) {
      if (REGRAS_DND.asiEm(c, l, ficha.sis)) out.push({ c, l, ep: false });
      else if (l === 19 && ficha.sis !== '2014' && c !== 'cozinheiro' && c !== 'academico' && !CLASSES[c].prest) out.push({ c, l, ep: true });
    }
  });
  // gestalt: o aumento que as duas classes dão no mesmo nível conta uma vez (10-nucleo/054)
  if (ficha.gest) out = out.sort((a, b) => a.l - b.l).filter((x, i, lista) => !i || lista[i - 1].l !== x.l);
  ficha.asis = ficha.asis || [];
  while (ficha.asis.length < out.length) ficha.asis.push({ t: '2', a1: '', a2: '', k: '', fa: '' });
  ficha.asis.length = out.length;
  return out;
}
function aumentoAplicar(ficha, atributos) {
  const sl = aumentosDeAtributo(ficha);
  sl.forEach((x, i) => {
    const escolha = ficha.asis[i];
    if (x.ep || escolha.t === 'tal') {
      if (escolha.k && TALENTOS_E_ITENS.T[escolha.k]) {
        const T = TALENTOS_E_ITENS.T[escolha.k],
          as = T.a === 'todos' ? ATRIBUTOS : T.a || [];
        const fa = as.includes(escolha.fa) ? escolha.fa : as[0];
        if (fa) {
          const cap = T.cat === 'epica' ? 30 : 20;
          escolha.somou = atributos[fa] < cap; // guardado para a ficha saber se tirar o talento deve baixar o atributo
          atributos[fa] = Math.min(cap, atributos[fa] + 1);
        }
      }
    } else if (escolha.t === '2' && escolha.a1) atributos[escolha.a1] = Math.min(20, atributos[escolha.a1] + 2);
    else if (escolha.t === '11') {
      if (escolha.a1) atributos[escolha.a1] = Math.min(20, atributos[escolha.a1] + 1);
      if (escolha.a2 && escolha.a2 !== escolha.a1) atributos[escolha.a2] = Math.min(20, atributos[escolha.a2] + 1);
    }
  });
  [{ c: ficha.classe, n: nivelPrincipal(ficha) }, ...(ficha.mc || []).map(x => ({ c: x.c, n: +x.n }))].forEach(({ c, n }) => {
    if (n >= 20 && c === 'barbaro') {
      const cap = ficha.sis === '2014' ? 24 : 25;
      atributos.for = Math.min(cap, atributos.for + 4);
      atributos.con = Math.min(cap, atributos.con + 4);
    }
    if (n >= 20 && c === 'monge' && ficha.sis !== '2014') {
      atributos.des = Math.min(25, atributos.des + 4);
      atributos.sab = Math.min(25, atributos.sab + 4);
    }
    if (n >= 20 && c === 'academico') atributos.int = Math.min(24, atributos.int + 4);
  });
  return atributos;
}
function aumentoHTML(ficha) {
  const sl = aumentosDeAtributo(ficha);
  if (!sl.length) return '';
  const pre = atributosFinais(ficha);
  const classes = [ficha.classe, ...(ficha.mc || []).map(x => x.c)],
    talentos = [talentoDeOrigem(ficha), talentoDaOrigem(ficha, 'hum'), ...ficha.asis.map(x => x.k)].filter(Boolean);
  const feats = ep =>
    Object.entries(TALENTOS_E_ITENS.T)
      .filter(
        ([k, t]) =>
          (ficha.sis === '2014' ? pacoteLiberado(ficha, t) || homebrewLiberado(ficha, t) : pacoteLiberado(ficha, t, true)) &&
          (ep ? t.cat === 'epica' : ['geral', 'origem', 'estilo', 'racial'].includes(t.cat)) &&
          (talentoServe(t, classes, talentos) || talentos.includes(k))
      )
      .sort((a, b) => a[1].n.localeCompare(b[1].n));
  const opA = (sel, dis) =>
    `<option value="">— atributo —</option>` +
    ATRIBUTOS.map(a => `<option value="${a}"${sel === a ? ' selected' : ''}${dis === a ? ' disabled' : ''}>${NOME_DO_ATRIBUTO[a]} (${pre[a]})</option>`).join(
      ''
    );
  return (
    `<div class="card" style="margin-top:16px">` +
    `<h3>Aumentos de nível e talentos ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${sl.length}</span></h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 8px">Escolha o que o personagem ganhou em cada nível de aumento. O` +
    ` valor final já aparece nos atributos acima.</p>\n ` +
    sl
      .map((aumento, i) => {
        const escolha = ficha.asis[i],
          talento = escolha.k && TALENTOS_E_ITENS.T[escolha.k],
          as = talento ? (talento.a === 'todos' ? ATRIBUTOS : talento.a || []) : [];
        return (
          `<div style="border-top:1px solid var(--line);padding:10px 0"><b>${esc(CLASSES[aumento.c].n)} ${aumento.l}º</b> ` +
          `<span class="mute" style="font-size:13px">${aumento.ep ? 'Dádiva épica' : 'Aumento de atributo ou talento'}</span>\n  ` +
          (aumento.ep
            ? ''
            : `<div class="seg" style="max-width:420px;margin:6px 0">` +
              [
                ['2', '+2'],
                ['11', '+1 e +1'],
                ['tal', 'Talento']
              ]
                .map(([v, n]) => `<button data-a="asiset" data-i="${i}" data-k="t" data-v="${v}" class="${escolha.t === v ? 'on' : ''}">${n}</button>`)
                .join('') +
              `</div>`) +
          `\n  ` +
          (!aumento.ep && escolha.t === '2' ? `<select data-asi="${i}" data-k="a1" aria-label="Atributo +2">${opA(escolha.a1)}</select>` : '') +
          `\n  ` +
          (!aumento.ep && escolha.t === '11'
            ? `<div class="f2" style="margin:0">` +
              `<select data-asi="${i}" data-k="a1" aria-label="Primeiro +1">${opA(escolha.a1, escolha.a2)}</select>` +
              `<select data-asi="${i}" data-k="a2" aria-label="Segundo +1">${opA(escolha.a2, escolha.a1)}</select></div>`
            : '') +
          `\n  ` +
          (aumento.ep || escolha.t === 'tal'
            ? `<div class="f2" style="margin:0"><select data-asi="${i}" data-k="k" aria-label="Talento">` +
              `<option value="">— escolher talento —</option>` +
              feats(aumento.ep)
                .map(
                  ([k, t]) =>
                    `<option value="${k}"${escolha.k === k ? ' selected' : ''}>${esc(t.n + etiquetaDoLivro(t.pk, ficha))} ·` +
                    ` ${CATEGORIA_DE_TALENTO[t.cat]}${t.a ? ' · +1' : ''}${seloDe(t.pk) === 'of' ? '' : ' · ' + SELO[seloDe(t.pk)][0]}` +
                    `</option>`
                )
                .join('') +
              `</select>` +
              (as.length
                ? `<select data-asi="${i}" data-k="fa" aria-label="Atributo do talento">` +
                  as.map(a => `<option value="${a}"${escolha.fa === a ? ' selected' : ''}>+1 ${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
                  `</select>`
                : '') +
              `</div>` +
              (talento && talento.r ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${esc(talento.r)}</p>` : '')
            : '') +
          `</div>`
        );
      })
      .join('') +
    `\n ` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Escolhas extras de alguns talentos (perícias, magias) podem ser` +
    ` ajustadas depois na aba Características.</p></div>`
  );
}
const REQUISITOS_DE_MASMORRA = {
  barbaro: ['for'],
  bardo: ['car'],
  bruxo: ['car'],
  clerigo: ['sab'],
  druida: ['sab'],
  feiticeiro: ['car'],
  guerreiro: ['for|des'],
  ladino: ['des'],
  mago: ['int'],
  monge: ['des', 'sab'],
  paladino: ['for', 'car'],
  patrulheiro: ['des', 'sab'],
  artifice: ['int'],
  cacador: ['for|des', 'sab'],
  cozinheiro: ['con'],
  academico: ['int']
};
function masmorraFaltaRequisito(ficha) {
  const fa = atributosFinais(ficha),
    out = [];
  [ficha.classe, ...(ficha.mc || []).map(x => x.c)].forEach(c => {
    (REQUISITOS_DE_MASMORRA[c] || []).forEach(r => {
      const ok = r.split('|').some(a => fa[a] >= 13);
      if (!ok)
        out.push(
          CLASSES[c].n +
            ' (13 em ' +
            r
              .split('|')
              .map(a => NOME_DO_ATRIBUTO[a])
              .join(' ou ') +
            ')'
        );
    });
  });
  return out;
}
function masmorraHTMLwz(ficha) {
  if (ficha.gest) {
    acertaRascunhoGestalt(ficha);
    return gestaltNoAssistenteHTML(ficha);
  }
  return multiclasseNoAssistenteHTML(ficha) + gestaltNoAssistenteHTML(ficha);
}
function multiclasseNoAssistenteHTML(ficha) {
  if (+ficha.nivel < 2) {
    ficha.mc = [];
    return '';
  }
  ficha.mc = ficha.mc || [];
  while (ficha.mc.length && masmorraSoma(ficha) > +ficha.nivel - 1) {
    const l = ficha.mc[ficha.mc.length - 1];
    if (+l.n > 1) l.n--;
    else ficha.mc.pop();
  }
  const ml = nivelPrincipal(ficha),
    livre = +ficha.nivel - 1 - masmorraSoma(ficha);
  return (
    `<div class="card" style="margin-top:14px">` +
    `<h3>Multiclasse ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">nível total ${ficha.nivel}</span></h3>\n ` +
    `<p class="mute" style="font-size:14px;margin:0 0 8px">${esc(CLASSES[ficha.classe].n)} fica com ` +
    `<b>${ml}</b> ${ml > 1 ? 'níveis' : 'nível'} (classe inicial: salvaguardas e perícias vêm dela).` +
    (ficha.mc.length ? '' : ' Adicione outra classe para dividir os níveis.') +
    `</p>\n ` +
    ficha.mc
      .map((classe, i) => {
        const cl = CLASSES[classe.c],
          nv = REGRAS_DND.subNv(classe.c, ficha.sis);
        return (
          `<div class="f2" style="margin:8px 0;align-items:end;border-top:1px solid var(--line);padding-top:8px">\n  ` +
          `<div><label for="mc-c${i}">Classe</label><select id="mc-c${i}" data-mcw="c" data-i="${i}">` +
          Object.entries(CLASSES)
            .filter(([k, v]) => k === classe.c || (especieLiberada(ficha, v) && !v.prest && k !== ficha.classe && !ficha.mc.some(y => y.c === k)))
            .map(([k, v]) => `<option value="${k}"${k === classe.c ? ' selected' : ''}>${esc(v.n)}</option>`)
            .join('') +
          `</select></div>\n  <div><label for="mc-n${i}">Níveis</label><select id="mc-n${i}" data-mcw="n" data-i="${i}">` +
          Array.from({ length: Math.min(cl.max || 20, +classe.n + livre) }, (_, j) => `<option${j + 1 == classe.n ? ' selected' : ''}>${j + 1}</option>`).join(
            ''
          ) +
          `</select></div>\n  <div><label for="mc-s${i}">${termoDoModo('subclasse')}</label>` +
          (+classe.n >= nv
            ? `<select id="mc-s${i}" data-mcw="sk" data-i="${i}">${opcoesDeSubclasse(classe.c, classe.sk || '', ficha)}</select>`
            : `<div class="info" style="min-height:44px">No nível ${nv}</div>`) +
          `</div>\n  ` +
          `<div><button class="btn sm ghost" data-a="mcdel" data-v="${i}" style="color:var(--acc)">Remover</button></div></div>`
        );
      })
      .join('') +
    `\n ` +
    (livre > 0 ? `<button class="btn sm" data-a="mcadd">+ Adicionar classe</button>` : '') +
    `</div>`
  );
}
const ESCOLHAS_DA_ORIGEM = { bg: { m: 'tOrig', o: 'tOutro', b: 'tob', def: 'bg' }, hum: { m: 'hOrig', o: 'hOutro', b: 'hob', def: 'outro' } };
const ehHumanoDe2024 = d => d.sis !== '2014' && d.especie === 'humano';
function talentoDaOrigem(ficha, sl) {
  const S = ESCOLHAS_DA_ORIGEM[sl];
  let m = ficha[S.m] || S.def;
  if (sl === 'bg' && ficha.bg === 'custom' && m === 'bg') m = 'outro';
  if (m === 'hb') return 'hb';
  if (m === 'outro') return ficha[S.o] || null;
  return sl === 'bg' ? TALENTOS_E_ITENS.BGTAL[ficha.bg] : null;
}
function talentoDeOrigemNovoHTML(lugar, talento) {
  let html = '';
  html +=
    `<div class="card" style="margin-top:8px"><div class="f2" style="margin:0 0 10px">` +
    `<div><label for="${lugar.b}-n">Nome do talento</label>` +
    `<input id="${lugar.b}-n" data-tob="nome" data-slot="${lugar.b}" value="${esc(talento.nome)}"` +
    ` placeholder="Ex.: Sangue de Marinheiro"></div>\n  <div><label for="${lugar.b}-a">+1 em atributo</label>` +
    `<select id="${lugar.b}-a" data-tob="a" data-slot="${lugar.b}" data-r><option value="">Nenhum</option>` +
    ATRIBUTOS.map(a => `<option value="${a}"${talento.a === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div></div>\n  <label for="${lugar.b}-r">Descrição</label>` +
    `<textarea id="${lugar.b}-r" data-tob="r" data-slot="${lugar.b}" style="min-height:80px"` +
    ` placeholder="O que o talento faz">${esc(talento.r)}</textarea>\n  ` +
    `<label style="margin-top:12px">Proficiência em perícias (${talento.sk.length}/3)</label><div class="chips">` +
    TODAS_AS_PERICIAS.map(
      k =>
        `<button class="chip ${talento.sk.includes(k) ? 'on' : ''}" data-a="tobsk" data-slot="${lugar.b}"` +
        ` data-v="${k}" ${!talento.sk.includes(k) && talento.sk.length >= 3 ? 'disabled' : ''}>${NOME_DA_PERICIA[k]}</button>`
    ).join('') +
    `</div>\n  <label style="margin-top:12px">Bônus automáticos</label><div class="chips">` +
    `<button class="chip ${talento.ini ? 'on' : ''}" data-a="tobset" data-slot="${lugar.b}" data-k="ini"` +
    ` data-v="${talento.ini ? '' : '1'}">+PB na iniciativa</button>\n  ` +
    [0, 1, 2]
      .map(
        v =>
          `<button class="chip ${+talento.pvn === v ? 'on' : ''}" data-a="tobset" data-slot="${lugar.b}" data-k="pvn"` +
          ` data-v="${v}">${v ? '+' + v + ' PV por nível' : 'Sem PV extra'}</button>`
      )
      .join('') +
    `\n  ` +
    [0, 1.5, 3]
      .map(
        v =>
          `<button class="chip ${+talento.desl === v ? 'on' : ''}" data-a="tobset" data-slot="${lugar.b}" data-k="desl" data-v="${v}">` +
          (v ? '+' + String(v).replace('.', ',') + ' m' : 'Deslocamento normal') +
          `</button>`
      )
      .join('') +
    `\n  ` +
    [0, 1]
      .map(
        v =>
          `<button class="chip ${+talento.ca === v ? 'on' : ''}" data-a="tobset" data-slot="${lugar.b}" data-k="ca"` +
          ` data-v="${v}">${v ? '+1 CA' : 'Sem CA extra'}</button>`
      )
      .join('') +
    `\n  ` +
    [0, 5]
      .map(
        v =>
          `<button class="chip ${+talento.pas === v ? 'on' : ''}" data-a="tobset" data-slot="${lugar.b}" data-k="pas"` +
          ` data-v="${v}">${v ? '+5 Percepção passiva' : 'Passiva normal'}</button>`
      )
      .join('') +
    `</div>\n  ` +
    `<p class="mute" style="font-size:13px;margin:10px 0 0">O talento também fica salvo na Oficina de Homebrew para usar em` +
    ` outras fichas.</p></div>`;
  return html;
}
function escolhaDaOrigemHTML(ficha, sl, titulo) {
  const lugar = ESCOLHAS_DA_ORIGEM[sl],
    antecedente = antecedenteDe(ficha);
  let modo = ficha[lugar.m] || lugar.def;
  if (sl === 'bg' && ficha.bg === 'custom' && modo === 'bg') modo = 'outro';
  const talento = (ficha[lugar.b] = ficha[lugar.b] || { nome: '', r: '', a: '', sk: [], ini: false, pvn: 0, desl: 0, ca: 0, pas: 0 });
  const outros = Object.entries(TALENTOS_E_ITENS.T)
    .filter(
      ([k, t]) =>
        (t.cat === 'origem' || (sl === 'bg' && ficha.sis !== '2014' && ['sombria', 'marca', 'pacto'].includes(t.cat))) && pacoteLiberado(ficha, t, true)
    )
    .sort((a, b) => a[1].n.localeCompare(b[1].n));
  let html =
    `<label style="margin-top:18px">${titulo}</label><div class="seg" style="max-width:560px">` +
    (sl === 'bg' && ficha.bg !== 'custom'
      ? `<button data-a="wset" data-k="${lugar.m}" data-v="bg" class="${modo === 'bg' ? 'on' : ''}">Do antecedente</button>`
      : '') +
    `<button data-a="wset" data-k="${lugar.m}" data-v="outro"` +
    ` class="${modo === 'outro' ? 'on' : ''}">${sl === 'bg' ? 'Outro de origem' : 'Talento de origem'}</button>` +
    `<button data-a="wset" data-k="${lugar.m}" data-v="hb" class="${modo === 'hb' ? 'on' : ''}">Homebrew</button></div>`;
  if (modo === 'bg') html += `<div class="info" style="margin-top:8px">${esc(antecedente.t)}</div>`;
  else if (modo === 'outro') {
    if (!ficha[lugar.o] || !TALENTOS_E_ITENS.T[ficha[lugar.o]])
      ficha[lugar.o] = (outros.find(x => x[0] !== TALENTOS_E_ITENS.BGTAL[ficha.bg] && (!x[1].pk || x[1].pk === 'phb24')) || outros[0] || [])[0];
    const t = TALENTOS_E_ITENS.T[ficha[lugar.o]];
    html +=
      `<div class="f2"><div><label for="w-${lugar.o}">Talento</label><select id="w-${lugar.o}" data-w="${lugar.o}" data-r>` +
      outros.map(([k, t]) => `<option value="${k}"${k === ficha[lugar.o] ? ' selected' : ''}>${esc(t.n + etiquetaDoLivro(t.pk, ficha))}</option>`).join('') +
      `</select></div></div>${t ? `<div class="info">${esc(t.r || '')}</div>` : ''}`;
  } else {
    html += talentoDeOrigemNovoHTML(lugar, talento);
  }
  return html;
}
function antecedenteProprioHTML(ficha) {
  if (ficha.bg !== 'custom') return '';
  const antecedente = (ficha.bgc = ficha.bgc || { n: '', a: ['for', 'des', 'con'], sk: [] });
  antecedente.a = antecedente.a || [];
  antecedente.sk = antecedente.sk || [];
  const v14 = ficha.sis === '2014';
  return (
    `<div class="card" style="margin:10px 0 14px"><h3>Antecedente personalizado</h3><label for="bgc-n">Nome</label>` +
    `<input id="bgc-n" data-bgc="n" value="${esc(antecedente.n || '')}" placeholder="Ex.: Caçador de Recompensas">\n ` +
    (v14
      ? ''
      : `<label style="margin-top:12px">Atributos que ele pode aumentar (${antecedente.a.length}/3)</label><div class="chips">` +
        ATRIBUTOS.map(
          a =>
            `<button class="chip ${antecedente.a.includes(a) ? 'on' : ''}" data-a="wbgca"` +
            ` data-v="${a}" ${!antecedente.a.includes(a) && antecedente.a.length >= 3 ? 'disabled' : ''}>${NOME_DO_ATRIBUTO[a]}</button>`
        ).join('') +
        `</div>` +
        (antecedente.a.length < 3
          ? '<p class="mute" style="font-size:13px;margin:4px 0 0">Escolha 3. Enquanto não escolher, ' + 'vale Força, Destreza e Constituição.</p>'
          : '')) +
    `\n <label style="margin-top:12px">Perícias (${antecedente.sk.length}/2)</label><div class="chips">` +
    TODAS_AS_PERICIAS.map(
      k =>
        `<button class="chip ${antecedente.sk.includes(k) ? 'on' : ''}" data-a="wbgcsk"` +
        ` data-v="${k}" ${!antecedente.sk.includes(k) && antecedente.sk.length >= 2 ? 'disabled' : ''}>${NOME_DA_PERICIA[k]}</button>`
    ).join('') +
    `</div>\n <p class="mute" style="font-size:13px;margin:10px 0 0">` +
    (v14
      ? 'Ferramentas, idiomas e a característica do antecedente você adiciona na ficha.'
      : 'O talento de origem você escolhe logo abaixo (pode ser um da lista ou homebrew). ' +
        'Ferramentas você adiciona no passo de idiomas e ferramentas ou na ficha.') +
    `</p></div>`
  );
}
function talentoDeOrigemHTML(d) {
  if (d.sis === '2014') return '';
  return escolhaDaOrigemHTML(d, 'bg', 'Talento de origem') + (ehHumanoDe2024(d) ? escolhaDaOrigemHTML(d, 'hum', 'Talento extra do Humano (Versátil)') : '');
}

let livrosAbertosNoAssistente = false;
document.addEventListener(
  'toggle',
  e => {
    if (e.target.id === 'wzLiv') livrosAbertosNoAssistente = e.target.open;
  },
  true
);
/* passo 3 */
function passoAtributosHTML(ficha) {
  let html = '';
  const fin = aumentoAplicar(ficha, atributosFinais(ficha)),
    pre = atributosFinais(ficha),
    bb = ficha.sis === '2014' ? bonusRaca(ficha) : bonusAntecedente(ficha),
    orig = ficha.sis === '2014' ? 'raça' : 'antecedente';
  const spent = ATRIBUTOS.reduce((s, a) => s + PB_COST[ficha.pb[a]], 0);
  html +=
    `<h2>Valores de atributo</h2><div class="seg" style="margin:14px 0">` +
    [
      ['padrao', 'Arranjo padrão'],
      ['compra', 'Compra de pontos'],
      ['rolagem', 'Rolar 4d6'],
      ['manual', 'Manual']
    ]
      .map(([k, n]) => `<button data-a="wset" data-k="metodo" data-v="${k}" class="${ficha.metodo === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>`;
  if (ficha.metodo === 'compra')
    html += `<div class="info">Pontos gastos: <b>${spent}/27</b>` + (spent > 27 ? ' <span style="color:var(--acc)">— passou do limite</span>' : '') + `</div>`;
  if (ficha.metodo === 'rolagem')
    html +=
      `<div class="row" style="margin-top:4px">` +
      `<button class="btn pri" data-a="rolarattr">${ficha.rolls ? 'Rolar de novo' : 'Rolar 6 vezes 4d6'}</button>` +
      (ficha.rolls ? `<span class="mute">Resultados: <b>${ficha.rolls.join(', ')}</b></span>` : '') +
      `</div>`;
  html +=
    `<div class="attrs">` +
    ATRIBUTOS.map(atributo => {
      let ctl;
      if (ficha.metodo === 'padrao' || (ficha.metodo === 'rolagem' && ficha.rolls)) {
        const pool = ficha.metodo === 'padrao' ? ficha.pool : ficha.rolls;
        ctl =
          `<select data-a2="asg" data-k="${atributo}" aria-label="Valor de ${NOME_DO_ATRIBUTO[atributo]}">` +
          pool.map((v, i) => `<option value="${i}"${ficha.asg[atributo] === i ? ' selected' : ''}>${v}</option>`).join('') +
          `</select>`;
      } else if (ficha.metodo === 'compra')
        ctl =
          `<div class="step"><button data-a="pb" data-k="${atributo}" data-v="-1" aria-label="Diminuir">−</button><b>${ficha.pb[atributo]}</b>` +
          `<button data-a="pb" data-k="${atributo}" data-v="1" aria-label="Aumentar">+</button></div>`;
      else if (ficha.metodo === 'manual')
        ctl =
          `<input type="number" min="1" max="20" inputmode="numeric" value="${ficha.man[atributo]}" data-a2="man" data-k="${atributo}"` +
          ` aria-label="Valor de ${NOME_DO_ATRIBUTO[atributo]}">`;
      else ctl = '<span class="mute">—</span>';
      return (
        `<div class="card ab"><div class="ttl">${NOME_DO_ATRIBUTO[atributo]}</div>${ctl}<div class="big">${fin[atributo]}</div>` +
        `<div class="sm">mod ${comSinal(modDoValor(fin[atributo]))}${bb[atributo] ? ` · +${bb[atributo]} ${orig}` : ''}${fin[atributo] > pre[atributo] ? ` · +${fin[atributo] - pre[atributo]} níveis` : ''}` +
        `</div></div>`
      );
    }).join('') +
    `</div>${aumentoHTML(ficha)}`;
  return html;
}
/* passo 2 nas regras de 2024 */
function passoOrigem2024HTML(ficha, antecedente) {
  let html = '';
  if (ficha.bgModo === '21') {
    if (!antecedente.a.includes(ficha.p2)) ficha.p2 = antecedente.a[0];
    if (!antecedente.a.includes(ficha.p1) || ficha.p1 === ficha.p2) ficha.p1 = antecedente.a.find(a => a !== ficha.p2);
  }
  html +=
    `<h2>Antecedente</h2><p class="mute">Nas regras 2024 os aumentos de atributo vêm do antecedente.</p><div class="f2">` +
    `<div><label for="w-bg">Antecedente</label>` +
    `<select id="w-bg" data-w="bg" data-r>${opcoesDeAntecedente(ficha, ficha.bg)}</select></div>` +
    `</div>${antecedenteProprioHTML(ficha)}\n  ` +
    `<div class="info" style="margin-bottom:16px">Perícias: ` +
    `<b>${antecedente.sk.map(k => NOME_DA_PERICIA[k]).join(', ')}</b>${antecedente.r ? '<br>' + esc(antecedente.r) : ''}` +
    `</div>\n  <label>Distribuição dos aumentos (${antecedente.a.map(a => SIGLA_DO_ATRIBUTO[a]).join(', ')})</label>\n  ` +
    `<div class="seg" style="max-width:420px">` +
    `<button data-a="wset" data-k="bgModo" data-v="21" class="${ficha.bgModo === '21' ? 'on' : ''}">+2 e +1</button>` +
    `<button data-a="wset" data-k="bgModo" data-v="111" class="${ficha.bgModo === '111' ? 'on' : ''}">+1 em cada</button>` +
    `</div>\n  ` +
    (ficha.bgModo === '21'
      ? `<div class="f2"><div><label>+2 em</label><div class="chips">` +
        antecedente.a
          .map(a => `<button class="chip ${ficha.p2 === a ? 'on' : ''}" data-a="wset" data-k="p2" data-v="${a}">${NOME_DO_ATRIBUTO[a]}</button>`)
          .join('') +
        `</div></div><div><label>+1 em</label><div class="chips">` +
        antecedente.a
          .map(
            a =>
              `<button class="chip ${ficha.p1 === a ? 'on' : ''}" data-a="wset" data-k="p1"` +
              ` data-v="${a}" ${a === ficha.p2 ? 'disabled' : ''}>${NOME_DO_ATRIBUTO[a]}</button>`
          )
          .join('') +
        `</div></div></div>`
      : '') +
    talentoDeOrigemHTML(ficha);
  return html;
}
/* passo 2 nas regras de 2014 */
function passoOrigem2014HTML(ficha, antecedente, especie) {
  let html = '';
  const rb = bonusRaca(ficha);
  ficha.re = ficha.re || [];
  html += ehSw(ficha)
    ? `<h2>Espécie e antecedente</h2><p class="mute">No SW5e os aumentos de atributo vêm da espécie; o antecedente dá perícias.</p>`
    : `<h2>Raça e antecedente</h2><p class="mute">No 5e (2014) os aumentos de atributo vêm da raça; o antecedente dá perícias.</p>`;
  html +=
    `\n  <div class="info" style="margin:14px 0">${esc(especie.n)}: <b>` +
    (Object.entries(rb)
      .filter(([, v]) => v)
      .map(([a, v]) => '+' + v + ' ' + SIGLA_DO_ATRIBUTO[a])
      .join(', ') || 'escolha abaixo') +
    `</b>${especie.nota ? ' · ' + esc(especie.nota) : ''}</div>\n  ` +
    (especie.esc
      ? `<label>` +
        (especie.esc.ou21
          ? 'Dois atributos (+2 no primeiro e +1 no segundo) ou três (+1 em cada)'
          : especie.esc.vs
            ? especie.esc.vs.map((v, i) => `+${v} no ${i + 1}º`).join(' e ') + ' atributo escolhido'
            : `+${especie.esc.v || 1} em ${especie.esc.n} atributo${especie.esc.n > 1 ? 's' : ''} à escolha`) +
        ` (${ficha.re.length}/${especie.esc.n})</label><div class="chips" style="margin-bottom:16px">` +
        ATRIBUTOS.filter(a => (especie.esc.de ? especie.esc.de.includes(a) : !(especie.esc.not || []).includes(a)))
          .map(
            a =>
              `<button class="chip ${ficha.re.includes(a) ? 'on' : ''}" data-a="wre" data-v="${a}" ` +
              (!ficha.re.includes(a) && ficha.re.length >= especie.esc.n ? 'disabled' : '') +
              `>${NOME_DO_ATRIBUTO[a]}</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n  <div class="f2"><div><label for="w-bg">Antecedente</label>` +
    `<select id="w-bg" data-w="bg" data-r>${opcoesDeAntecedente(ficha, ficha.bg)}</select></div>` +
    `</div>${antecedenteProprioHTML(ficha)}\n  ` +
    (antecedente.skQ && antecedente.skQ < antecedente.sk.length
      ? `<label style="margin-top:12px">Perícias do antecedente: escolha ${antecedente.skQ}` +
        ` (${periciasDoAntecedente(ficha).length}/${antecedente.skQ})</label><div class="chips">` +
        antecedente.sk
          .map(
            k =>
              `<button class="chip ${periciasDoAntecedente(ficha).includes(k) ? 'on' : ''}" data-a="wbgsk" data-v="${k}"` +
              ` aria-pressed="${periciasDoAntecedente(ficha).includes(k)}" ` +
              (!periciasDoAntecedente(ficha).includes(k) && periciasDoAntecedente(ficha).length >= antecedente.skQ ? 'disabled' : '') +
              `>${NOME_DA_PERICIA[k]}</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n  <div class="info">` +
    (antecedente.skQ && antecedente.skQ < antecedente.sk.length
      ? ''
      : `Perícias do antecedente: <b>${antecedente.sk.map(k => NOME_DA_PERICIA[k]).join(', ')}</b>`) +
    (antecedente.r ? (antecedente.skQ && antecedente.skQ < antecedente.sk.length ? '' : '<br>') + esc(antecedente.r) : '') +
    (especie.talento ? ' · Você escolhe um talento ao terminar a ficha.' : '') +
    `</div>`;
  return html;
}
/* passo 1 da criação */
function passoConceitoHTML(ficha, cl, especie) {
  let html = '';
  html +=
    `<h2>Quem é o seu personagem?</h2>` +
    (ficha.mesa && SESSAO && SESSAO.id === ficha.mesa
      ? `<p class="mute" style="margin:8px 0 0">Para a mesa ` +
        `<b>${esc(SESSAO.nome)}</b>: as regras dela já estão marcadas, e o personagem entra nela quando ficar pronto.</p>`
      : '') +
    `\n  ` +
    (ehSw(ficha) ? '<p class="mute" style="margin:8px 0 0">SW5e usa as regras do 5e (2014) com o conteúdo de Star Wars.</p>' : '') +
    `<div style="margin-top:14px${ehSw(ficha) ? ';display:none' : ''}"><label>Sistema de regras</label>` +
    `<div class="seg" style="max-width:560px">` +
    `<button data-a="wset" data-k="sis" data-v="2024" class="${ficha.sis === '2024' ? 'on' : ''}">D&amp;D 2024</button>` +
    `<button data-a="wset" data-k="sis" data-v="2014"` +
    ` class="${ficha.sis === '2014' ? 'on' : ''}">D&amp;D 5e (2014)</button>` +
    `<button data-a="wset" data-k="sis" data-v="hb" class="${ficha.sis === 'hb' ? 'on' : ''}">Homebrew</button></div>\n  ` +
    (ficha.sis === 'hb'
      ? `<p class="mute" style="font-size:14px;margin:8px 0 0">Todos os livros liberados, mais as suas criações da Oficina de Homebrew.</p>`
      : '') +
    `</div>\n  <div class="f2 wzNome">\n  <div><label for="w-nome">Nome do personagem</label><div class="expr">` +
    `<input id="w-nome" data-w="nome" value="${esc(ficha.nome)}" placeholder="Ex.: Lyra Ventoleste">` +
    `<button class="btn" data-a="wnomesorte" title="Sortear um nome">🎲 Sortear</button></div></div>\n  ` +
    `<div><label for="w-jog">Jogador</label>` +
    `<input id="w-jog" data-w="jogador" value="${esc(ficha.jogador)}"></div></div>\n  <div class="f2 wzEscolhas">\n  ` +
    `<div><label for="w-cl">Classe</label>` +
    `<select id="w-cl" data-w="classe" data-r>${opcoesDeClasse(ficha, ficha.classe, 1)}</select></div>\n  ` +
    `<div><label for="w-sk">${termoDoModo('subclasse')}</label>` +
    (nivelPrincipal(ficha) >= REGRAS_DND.subNv(ficha.classe, ficha.sis)
      ? `<select id="w-sk" data-w="sk" data-r>${opcoesDeSubclasse(ficha.classe, ficha.sk, ficha)}</select>` +
        (ficha.sk === 'custom'
          ? `<input data-w="sub" value="${esc(ficha.sub)}" placeholder="Nome da subclasse" style="margin-top:6px"` +
            ` aria-label="Nome da subclasse personalizada">`
          : '')
      : `<div class="info" style="min-height:44px">Escolhida no nível ${REGRAS_DND.subNv(ficha.classe, ficha.sis)}</div>`) +
    `</div>\n  <div><label for="w-nv">Nível</label><select id="w-nv" data-w="nivel" data-r>` +
    Array.from({ length: nivelMaximo(ficha) }, (_, i) => `<option${i + 1 == ficha.nivel ? ' selected' : ''}>${i + 1}</option>`).join('') +
    `</select></div>\n  <div><label for="w-sp">${ficha.sis === '2014' && !ehSw(ficha) ? 'Raça' : 'Espécie'}</label>` +
    `<select id="w-sp" data-w="especie" data-r>${opcoesDeMagia(ficha, ficha.especie)}</select></div>` +
    (t =>
      t && t.esc
        ? `<div><label for="w-esp2">${t.esc.lab}</label><select id="w-esp2" data-w="espEsc" data-r>` +
          `<option value="">— escolher —</option>` +
          Object.entries(t.esc.op)
            .map(([k, v]) => `<option value="${k}"${ficha.espEsc === k ? ' selected' : ''}>${v[0]}${v[1] ? ` (${v[1]})` : ''}</option>`)
            .join('') +
          `</select></div>`
        : '')(tracosDe(ficha)) +
    `</div>\n  ${masmorraHTMLwz(ficha)}\n  ` +
    `<div class="info">` +
    `<b>${esc(cl.n)}</b>: dado de vida d${cl.d} · salvaguardas ${cl.sv
      .map(a => NOME_DO_ATRIBUTO[a])
      .join(', ')
      .replace(/, ([^,]*)$/, ' e $1')} · escolhe` +
    ` ${cl.k} perícias${cl.cast ? ` · conjurador (${NOME_DO_ATRIBUTO[cl.ca]})` : ''}.<br>` +
    `<b>${esc(especie.n)}</b>: deslocamento ${String(especie.m).replace('.', ',')} m` +
    (especie.nota ? ' · ' + esc(especie.nota.replace(/\.$/, '')) : '') +
    `.</div>` +
    (ficha.sis !== 'hb' && !ehSw(ficha)
      ? `<details class="card wzliv" id="wzLiv"${livrosAbertosNoAssistente ? ' open' : ''}>` +
        `<summary><b>📚 Livros e homebrew</b> <span class="mute">` +
        (ficha.packs.length ? ficha.packs.length + (ficha.packs.length > 1 ? ' livros extras liberados' : ' livro extra liberado') : 'só o Livro do Jogador') +
        `</span></summary>${packChips(ficha.packs, ficha.sis, 'wpack')}</details>`
      : '') +
    (ehSw(ficha) ? swPacotesHTML(ficha.packs, 'wpack') : '');
  return html;
}
/* passo 5 */
function passoEquipamentoHTML(ficha) {
  let html = '';
  const em = ficha.eqModo || (kitDe(ficha.classe) ? 'kit' : 'manual');
  html +=
    `<h2>Equipamento</h2>` +
    (ehSw(ficha) ? '' : equipHTML(ficha).replace('<label>Equipamento inicial</label>', '<label>Equipamento da classe</label>')) +
    (ehSw(ficha)
      ? swWizardEquipHTML(ficha)
      : em !== 'manual'
        ? ''
        : `<div class="f2"><div><label for="w-ar">Armadura</label><select id="w-ar" data-w="armadura" data-r>` +
          opcoesHTML(
            ARMADURAS,
            ficha.armadura,
            v => `${v[0]} (CA ${v[1]}${v[2] === 'l' ? ' + DES' : v[2] === 'm' ? ' + DES máx 2' : v[2] === 'n' ? ' + DES' : ''})`
          ) +
          `</select></div>\n  <div><label>Escudo</label>` +
          `<button class="chip ${ficha.escudo ? 'on' : ''}" data-a="wset" data-k="escudo"` +
          ` data-v="${ficha.escudo ? '' : '1'}">${ficha.escudo ? 'Com escudo (+2)' : 'Sem escudo'}</button></div></div>\n  ` +
          `<label>Armas (toque para adicionar)</label><div class="chips">` +
          ARMAS_DND.map(
            (x, i) =>
              `<button class="chip ${ficha.armas.includes(i) ? 'on' : ''}" data-a="warma" data-v="${i}">${x[0]} ` +
              `<span class="mute" style="font-size:13px;margin-left:4px;color:inherit;opacity:.75">${x[1]}</span></button>`
          ).join('') +
          `</div>`) +
    `\n  ${ehSw(ficha) ? '' : antecedenteEquipamentoHTML(ficha)}\n  ` +
    (!ficha.gest && (ficha.mc || []).length && masmorraFaltaRequisito(ficha).length
      ? `<div class="info" style="margin-top:18px;border-left:4px solid var(--gold)">Pré-requisitos de multiclasse não` +
        ` cumpridos: ${esc(masmorraFaltaRequisito(ficha).join('; '))}. A ficha será criada mesmo assim.</div>`
      : '') +
    `\n  ` +
    `<div class="info" style="margin-top:18px">Tudo pode ser ajustado depois na ficha: atributos, perícias, nível,` +
    ` multiclasse, armas e ${ehSw(ficha) ? 'poderes' : 'magias'}.</div>`;
  return html;
}
/* passo 4 */
function passoPericiasHTML(ficha, cl, antecedente, especie) {
  let html = '';
  const fixed = new Set([...periciasDoAntecedente(ficha), ...(ficha.sis === '2014' && especie.sk ? especie.sk : [])]);
  ficha.skC = ficha.skC.filter(k => cl.sk.includes(k) && !fixed.has(k));
  ficha.skE = ficha.skE.filter(k => !fixed.has(k) && !ficha.skC.includes(k));
  html +=
    `<h2>Perícias</h2>` +
    `<p class="mute">As do antecedente já vêm marcadas. Escolha as da classe${especie.ex ? ' e da espécie' : ''}.</p>\n  ` +
    `<label>Antecedente (${esc(antecedente.n)})</label><div class="chips" style="margin-bottom:18px">` +
    periciasDoAntecedente(ficha)
      .map(k => `<span class="chip lock" style="display:inline-flex;align-items:center">${NOME_DA_PERICIA[k]}</span>`)
      .join('') +
    `</div>\n  <label>${esc(cl.n)}: escolha ${cl.k} (${ficha.skC.length}/${cl.k})</label>` +
    `<div class="chips" style="margin-bottom:18px">` +
    cl.sk
      .map(k =>
        fixed.has(k)
          ? ''
          : `<button class="chip ${ficha.skC.includes(k) ? 'on' : ''}" data-a="skc" data-v="${k}" ` +
            (!ficha.skC.includes(k) && (ficha.skC.length >= cl.k || ficha.skE.includes(k)) ? 'disabled' : '') +
            `>${NOME_DA_PERICIA[k]}</button>`
      )
      .join('') +
    `</div>`;
  if (especie.ex) {
    const of = especie.ex.of || TODAS_AS_PERICIAS;
    html +=
      `<label>${esc(especie.n)}: escolha ${especie.ex.k} (${ficha.skE.length}/${especie.ex.k})</label><div class="chips">` +
      of
        .map(k =>
          fixed.has(k) || ficha.skC.includes(k)
            ? ''
            : `<button class="chip ${ficha.skE.includes(k) ? 'on' : ''}" data-a="ske" data-v="${k}" ` +
              (!ficha.skE.includes(k) && ficha.skE.length >= especie.ex.k ? 'disabled' : '') +
              `>${NOME_DA_PERICIA[k]}</button>`
        )
        .join('') +
      `</div>`;
  }
  if (ficha.sis !== '2014' && (talentoDeOrigem(ficha) === 'habilidoso' || (ehHumanoDe2024(ficha) && talentoDaOrigem(ficha, 'hum') === 'habilidoso'))) {
    ficha.skH = ficha.skH.filter(k => !fixed.has(k) && !ficha.skC.includes(k) && !ficha.skE.includes(k));
    html +=
      `<label style="margin-top:18px">Talento Habilidoso: escolha 3 (${ficha.skH.length}/3)</label><div class="chips">` +
      TODAS_AS_PERICIAS.map(k =>
        fixed.has(k) || ficha.skC.includes(k) || ficha.skE.includes(k)
          ? ''
          : `<button class="chip ${ficha.skH.includes(k) ? 'on' : ''}" data-a="skh" data-v="${k}" ` +
            (!ficha.skH.includes(k) && ficha.skH.length >= 3 ? 'disabled' : '') +
            `>${NOME_DA_PERICIA[k]}</button>`
      ).join('') +
      `</div>`;
  }
  html += idiomaFerramentaHTML(ficha) + escAssistenteHTML(ficha);
  {
    const gs = periciasGanhasAte(ficha);
    ficha.gp = ficha.gp || {};
    if (gs.length) {
      html +=
        `<h3 style="margin:22px 0 0">Perícias e especializações da classe</h3>` +
        `<p class="mute" style="font-size:14px;margin:4px 0 0">Especialização dobra o bônus de proficiência; só vale para` +
        ` perícias em que você já é proficiente.</p>` +
        periciasEmFichasHTML(gs, ficha.gp, proficienciaAssistente(ficha), 'wgp');
    }
  }
  return html;
}
function desenhaAssistente() {
  if (modoDoSite() === 'cpr') {
    if (!rascunhoCyberpunk) rascunhoCyberpunk = cpNovoRascunho(); // #nova aberto direto no Cyberpunk: começa um rascunho do Cyberpunk, nunca o de D&D
    return cpDesenhaCriacao();
  }
  // o rascunho precisa ser do sistema aberto (link direto, recarregar ou "voltar" depois de trocar de sistema)
  if (!rascunho || mundoDe(rascunho) !== modoDoSite()) rascunho = modoDoSite() === 'sw5e' ? swNovoRascunho() : novoRascunho();
  const ficha = rascunho,
    cl = classeDoRascunho(ficha),
    antecedente = antecedenteDe(ficha),
    especie = especieDe(ficha);
  let html =
    `<div class="steps">` +
    PASSOS_DA_CRIACAO.map((s, i) => `<span class="${i <= ficha.step ? 'on' : ''}"></span>`).join('') +
    `</div><div class="mute" style="font-weight:700">Passo ${ficha.step + 1} de 5 · ${PASSOS_DA_CRIACAO[ficha.step]}</div>`;
  if (ficha.step === 0) {
    html += passoConceitoHTML(ficha, cl, especie);
  } else if (ficha.step === 1 && ficha.sis === '2014') {
    html += passoOrigem2014HTML(ficha, antecedente, especie);
  } else if (ficha.step === 1) {
    html += passoOrigem2024HTML(ficha, antecedente);
  } else if (ficha.step === 2) {
    html += passoAtributosHTML(ficha);
  } else if (ficha.step === 3) {
    html += passoPericiasHTML(ficha, cl, antecedente, especie);
  } else {
    html += passoEquipamentoHTML(ficha);
  }
  const bgFalta = ficha.step === 1 && antecedente.skQ && antecedente.skQ < antecedente.sk.length && periciasDoAntecedente(ficha).length < antecedente.skQ;
  // aumento de atributo sem escolha (nível 4+): não deixa forjar a ficha sem o +2 ou o talento
  const asiFalta =
    ficha.step === 2 &&
    aumentosDeAtributo(ficha).some((x, i) => {
      const e = ficha.asis[i] || {};
      if (x.ep || e.t === 'tal') return !e.k;
      if (e.t === '2') return !e.a1;
      if (e.t === '11') return !e.a1 || !e.a2;
      return false;
    });
  const ok = (ficha.step !== 3 || ficha.skC.length === cl.k) && !bgFalta && !asiFalta;
  if (asiFalta)
    html += '<p class="mute" style="font-size:14px;margin:10px 0 0">Escolha o atributo (ou o talento) ' + 'de cada aumento de nível para seguir.</p>';
  html +=
    `<div class="nav">` +
    `<button class="btn" data-a="${ficha.step ? 'wprev' : 'cancelar'}">${ficha.step ? '← Voltar' : 'Cancelar'}</button>` +
    `<button class="btn pri" data-a="${ficha.step < 4 ? 'wnext' : 'criar'}" ${ok ? '' : 'disabled style="opacity:.5"'}` +
    `>${ficha.step < 4 ? 'Próximo →' : 'Forjar ficha ✦'}</button></div>`;
  $('#v-nova').innerHTML = html;
}
function daAumentosDeAtributo(d, ficha) {
  aumentosDeAtributo(d).forEach((x, i) => {
    const e = d.asis[i];
    if ((x.ep || e.t === 'tal') && e.k && TALENTOS_E_ITENS.T[e.k]) {
      const T = TALENTOS_E_ITENS.T[e.k],
        as = T.a === 'todos' ? ATRIBUTOS : T.a || [],
        fa = as.includes(e.fa) ? e.fa : as[0];
      const sv = { ...ficha.attr };
      adicionaTalento(ficha, e.k, { src: CLASSES[x.c].n + ' ' + x.l, a: fa, ab: 'int' });
      ficha.attr = sv;
      const novo = ficha.tl[ficha.tl.length - 1];
      if (novo && novo.k === e.k) {
        if (e.somou === false) novo.aSem = true;
        else delete novo.aSem;
      }
    }
  });
}
/* equipamento, moedas e itens do primeiro nível */
function daEquipamentoInicial(d, ficha) {
  {
    const kit = kitDe(d.classe),
      modo = d.eqModo || (kit ? 'kit' : 'manual'),
      wpOf = n => {
        const x = ARMAS_DND.find(y => y[0] === n);
        return x ? { nome: x[0], dado: danoBaseDaArma(x, d.sis), tipo: x[2], flag: x[3], prof: true, bonus: 0, attr: 'auto' } : null;
      };
    if (modo === 'kit' && kit) {
      ficha.armadura = kit.arm;
      ficha.escudo = !!kit.esc;
      ficha.armas = kit.armas.map(wpOf).filter(Boolean);
      kit.it.forEach(x => adicionaItem(ficha, x));
      kit.ex.forEach(([n, q, kg]) => {
        // "Azagaia (extra)": soma na azagaia que já está nas armas
        const pilha = ficha.armas.find(arma => arma.nome + ' (extra)' === n);
        if (pilha) pilha.q = quantasArmas(pilha) + q;
        else ficha.itens.push({ k: '', n, q, kg, eq: false, sint: false, max: 0, cg: 0 });
      });
      ficha.moedas.po += kit.po;
    } else if (modo === 'ouro') {
      ficha.armadura = 'nenhuma';
      ficha.escudo = false;
      ficha.armas = [];
      ficha.moedas.po += kit ? kit.ouro : 100;
    }
    // o talento de origem (acima) já fez as contas e montou a Defesa com a armadura de antes do pacote: refaz com a do pacote
    delete ficha.defesa;
    ficha.defArm = '';
    ficha.defEsc = '';
    if (ouroNivel(+d.nivel) && d.ouroUsar !== false && d.ouroExtra) ficha.moedas.po += +d.ouroExtra;
    const doAntecedente = pacoteDoAntecedente(d),
      itC = (n, q, kg) => ficha.itens.push({ k: '', n, q, kg, eq: false, sint: false, max: 0, cg: 0 });
    if (!doAntecedente) ficha.moedas.po += 50;
    else if ((d.bgEq || 'pac') === 'ouro') ficha.moedas.po += d.sis === '2014' ? doAntecedente.po : 50;
    else {
      (doAntecedente.armas || []).forEach(arma => {
        const w2 = wpOf(arma);
        if (w2)
          ficha.armas.push(w2); // repetida, junta na pilha (10-nucleo/052)
        else itC(arma + ' (extra)', 1, PESO_DA_ARMA[arma] || 0);
      });
      (doAntecedente.it || []).forEach(x => {
        if (typeof x === 'string') adicionaItem(ficha, x);
        else itC(x[0], x[1], x[2]);
      });
      [...(doAntecedente.fixo || []), ...(d.ferB || [])]
        .filter(k => !ehVeiculo(k) && PROFS.FN[k])
        .forEach(k => {
          const n = PROFS.FN[k][1],
            ik = TALENTOS_E_ITENS.I[k] ? k : null;
          if (!ficha.itens.some(i => i.n === n || (ik && i.k === ik))) {
            if (ik) adicionaItem(ficha, ik);
            else itC(n, 1, 1);
          }
        });
      ficha.moedas.po += doAntecedente.po;
    }
  }
}
function fichaNovaDoRascunho(ficha, antecedente) {
  return {
    id: uid(),
    v: 1,
    sis: ficha.sis,
    ...(ficha.gest ? { gest: 1 } : {}),
    ...(ficha.mundo ? { mundo: ficha.mundo } : {}),
    packs: ficha.sis === 'hb' ? [] : [...ficha.packs],
    nome: ficha.nome.trim() || 'Aventureiro sem nome',
    jogador: ficha.jogador,
    especie: ficha.especie,
    bg: ficha.bg,
    bgc: ficha.bg === 'custom' ? JSON.parse(JSON.stringify(ficha.bgc || {})) : undefined,
    alinhamento: '',
    classes: [
      {
        ...(ficha.gest ? { lado: 0 } : {}),
        c: ficha.classe,
        n: nivelPrincipal(ficha),
        sk: nivelPrincipal(ficha) >= REGRAS_DND.subNv(ficha.classe, ficha.sis) ? ficha.sk : '',
        sub: nivelPrincipal(ficha) >= REGRAS_DND.subNv(ficha.classe, ficha.sis) ? nomeDaSubclasse(ficha.classe, ficha.sk, ficha.sub) : ''
      },
      ...(ficha.mc || [])
        .filter(x => x.c && +x.n > 0)
        .map(x => ({
          ...(ficha.gest ? { lado: 1 } : {}),
          c: x.c,
          n: +x.n,
          sk: +x.n >= REGRAS_DND.subNv(x.c, ficha.sis) ? x.sk || '' : '',
          sub: +x.n >= REGRAS_DND.subNv(x.c, ficha.sis) ? nomeDaSubclasse(x.c, x.sk || '', '') : ''
        }))
    ],
    res: {},
    feats: [],
    attr: aumentoAplicar(ficha, atributosFinais(ficha)),
    saves: {},
    skills: {},
    armadura: ficha.armadura,
    escudo: ficha.escudo,
    caBonus: 0,
    pv: { atual: 0, temp: 0, bonus: 0 },
    hd: {},
    morte: { s: 0, f: 0 },
    insp: false,
    armas: ficha.armas.map(arma => ({
      nome: ARMAS_DND[arma][0],
      dado: ARMAS_DND[arma][1],
      tipo: ARMAS_DND[arma][2],
      flag: ARMAS_DND[arma][3],
      prof: true,
      bonus: 0,
      attr: 'auto'
    })),
    slots: {},
    pactUsed: 0,
    magias: [],
    talentos: antecedente.t,
    equip: '',
    notas: '',
    moedas: { pc: 0, pp: 0, po: 0 }
  };
}
/* talento de origem escrito pelo jogador: vira uma criação da Oficina e entra na ficha */
function criaTalentoPersonalizado(ficha, src, talento) {
  const id = uid();
  CRIACOES[id] = {
    id,
    tipo: 'tal',
    nome: (talento.nome || '').trim() || 'Talento de origem homebrew',
    cat: 'origem',
    a: talento.a ? [talento.a] : [],
    ini: !!talento.ini,
    pvn: +talento.pvn || 0,
    desl: +talento.desl || 0,
    ca: +talento.ca || 0,
    pas: +talento.pas || 0,
    sk: talento.sk || [],
    r: talento.r || '',
    updatedAt: Date.now()
  };
  gravaCriacoes();
  registraCriacoes();
  adicionaTalento(ficha, 'hb_' + id, { src, a: talento.a || undefined, sk: talento.sk || [] });
}
function criar() {
  const dados = rascunho,
    antecedente = antecedenteDe(dados);
  const ficha = fichaNovaDoRascunho(dados, antecedente);
  CLASSES[dados.classe].sv.forEach(a => (ficha.saves[a] = 1));
  acertaSalvaguardasDoGestalt(ficha); // as da segunda classe, se for gestalt
  [
    ...periciasDoAntecedente(dados),
    ...dados.skC,
    ...dados.skE,
    ...((dados.sis === '2014' && especieDe(dados).sk) || []),
    ...(especieDe(dados).skF || [])
  ].forEach(k => (ficha.skills[k] = 1));
  ficha.tl = [];
  ficha.itens = [];
  ficha.conc = '';
  ficha.talentos = '';
  const addOrig = (sl, src) => {
    const bk = talentoDaOrigem(dados, sl);
    const T = dados[ESCOLHAS_DA_ORIGEM[sl].b] || {};
    if (bk === 'hb') {
      criaTalentoPersonalizado(ficha, src, T);
    } else if (bk) adicionaTalento(ficha, bk, { src, sk: bk === 'habilidoso' ? dados.skH : [], ab: bk === 'iniciado_m' ? 'int' : 'sab' });
  };
  if (dados.sis !== '2014') {
    addOrig('bg', 'bg');
    if (ehHumanoDe2024(dados)) addOrig('hum', 'Humano (Versátil)');
  }
  daEquipamentoInicial(dados, ficha);
  espacosDeEstilo(dados).forEach((c, i) => {
    const k = (dados.estilos || [])[i];
    if (k && TALENTOS_E_ITENS.T[k]) adicionaTalento(ficha, k, { src: 'Estilo de Luta (' + CLASSES[c].n + ')' });
  });
  {
    const df = fichaDoRascunho(dados),
      gids = new Set(escGrupos(df).map(x => x.g.id));
    ficha.esc = {};
    for (const g in dados.esc) if (gids.has(g) && dados.esc[g].length) ficha.esc[g] = dados.esc[g].slice();
    ficha.inv = (dados.inv || []).slice();
    if (dados.pacto) ficha.pacto = dados.pacto;
  }
  ficha.idiomas = [...new Set([...idiomaFixos(dados), ...(dados.idi || [])])];
  ficha.ferr = {};
  ferramentaAssistente(dados).forEach(t => (ficha.ferr[t] = 1));
  {
    const gs = periciasGanhasAte(dados),
      sel = dados.gp || {};
    gs.forEach((g, i) =>
      (sel[i] || []).slice(0, g.q).forEach(k => {
        if (k.startsWith('t:')) ficha.ferr[k.slice(2)] = 2;
        else ficha.skills[k] = g.t === 'prof' ? Math.max(1, ficha.skills[k] || 0) : 2;
      })
    );
  }
  daAumentosDeAtributo(dados, ficha);
  {
    const t = tracosDe({ ...ficha, espEsc: '' });
    if (t && t.esc && dados.espEsc && t.esc.op[dados.espEsc]) ficha.espEsc = dados.espEsc;
    const contas = calcula(ficha);
    ficha.magias = ficha.magias || [];
    ((tracosDe(ficha) || {}).mag || []).forEach(m => {
      if (contas.lvl < m.nv || ficha.magias.some(x => x.nome === m.n)) return;
      const o = especieMagia(ficha, m, contas);
      if (o) ficha.magias.push(o);
    });
  }
  delete ficha.defesa;
  ficha.pv.atual = calcula(ficha).pv;
  if (ehSw(dados)) swCriarEquip(ficha, dados); /* SW5e: armas, armadura, escudo e créditos do assistente */
  salvaFicha(ficha);
  if (dados.mesa && SESSAO && SESSAO.id === dados.mesa) escolhePersonagemDaMesa(ficha.id);
  const vt = dados.sis === '2014' && especieDe(dados).talento && especieDe(dados).n,
    bgTal = (ehSw(dados) || dados.sis === '2014') && (antecedente.talentos || []).length ? antecedente : null,
    talentoDoAntecedente = bgTal && (() => abreEscolhaDeTalento({ src: bgTal.n, so: bgTal.talentos }));
  rascunho = null;
  abreFicha(ficha.id);
  if (vt) abreEscolhaDeTalento({ src: vt, cats: ['geral'], depois: talentoDoAntecedente });
  else if (bgTal) talentoDoAntecedente();
}
function exemplo() {
  const ficha = {
    id: uid(),
    v: 1,
    nome: 'Lyra Ventoleste',
    jogador: '',
    especie: 'elfo',
    bg: 'criminoso',
    alinhamento: 'Caótica e Boa',
    classes: [
      { c: 'ladino', n: 3, sk: 'ladrao', sub: 'Ladrão' },
      { c: 'bruxo', n: 2, sk: '', sub: '' }
    ],
    res: {},
    feats: [],
    attr: { for: 8, des: 17, con: 14, int: 12, sab: 12, car: 15 },
    saves: { des: 1, int: 1 },
    skills: { pres: 1, furt: 2, acro: 1, perc: 2, enga: 1, pers: 1, intu: 1 },
    armadura: 'couro',
    escudo: false,
    caBonus: 0,
    pv: { atual: 0, temp: 0, bonus: 0 },
    hd: {},
    morte: { s: 0, f: 0 },
    insp: true,
    armas: [
      { nome: 'Rapieira', dado: '1d8', tipo: 'perfurante', flag: 'f', prof: true, bonus: 0, attr: 'auto' },
      { nome: 'Adaga', dado: '1d4', tipo: 'perfurante', flag: 'f', prof: true, bonus: 0, attr: 'auto' },
      { nome: 'Arco curto', dado: '1d6', tipo: 'perfurante', flag: 'r', prof: true, bonus: 0, attr: 'auto' }
    ],
    slots: {},
    pactUsed: 0,
    magias: [
      { nome: 'Rajada Mística', nv: 0, dano: '1d10', prep: true },
      { nome: 'Repreensão Infernal', nv: 1, dano: '2d10', prep: true },
      { nome: 'Armadura de Agathys', nv: 1, dano: '', prep: true }
    ],
    talentos: 'Alerta',
    equip: 'Ferramentas de ladrão, capa escura, corda de seda (15 m)',
    notas: 'Ficha de exemplo — edite à vontade ou apague.',
    moedas: { pc: 0, pp: 12, po: 35 }
  };
  arrumaFicha(ficha);
  ficha.talentos = '';
  ['p_cura', 'p_cura', 'mochila', 'ladrao', 'corda', 'manto'].forEach(k => adicionaItem(ficha, k));
  ficha.itens.find(x => x.k === 'manto').sint = true;
  ficha.pv.atual = calcula(ficha).pv;
  salvaFicha(ficha);
  abreFicha(ficha.id);
}
function abreFicha(id) {
  {
    const f = fichas[id];
    if (f && mundoDe(f) !== modoDoSite()) {
      PERFIL.sis = mundoDe(f);
      guardaPerfil();
    }
  }
  idDaFichaAberta = id;
  try {
    sessionStorage.setItem('forja.cur', id);
  } catch (e) {}
  abaDaFicha = 'geral';
  vaiPara('ficha');
}
