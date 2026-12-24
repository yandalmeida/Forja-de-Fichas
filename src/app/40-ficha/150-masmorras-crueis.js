/* ================= MASMORRAS CRUÉIS ================= */
const MASMORRAS_CRUEIS = {
  cond: [
    ['saude', 'Saúde', ['Robusto', 'Saudável', 'OK', 'Atingido', 'Sangrando', 'Machucado', 'Crítico']],
    ['luz', 'Luz', ['Brilhante', 'Bem iluminado', 'OK', 'Penumbra', 'Crepúsculo', 'Escuro', 'Cego']],
    ['temp', 'Temperatura', ['Perfeita', 'Confortável', 'OK', 'Perceptível', 'Desconfortável', 'Esmagadora', 'Insuportável']],
    ['fome', 'Fome', ['Estufado', 'Bem alimentado', 'OK', 'Com fome', 'Esfomeado', 'Voraz', 'Faminto']],
    ['sede', 'Sede', ['Saciado', 'Refrescado', 'OK', 'Ressequido', 'Com sede', 'Seco', 'Desidratado']],
    ['fad', 'Fadiga', ['Energizado', 'Bem descansado', 'OK', 'Cansado', 'Sonolento', 'Muito sono', 'Mal acordado']]
  ],
  mod: [-2, -1, 0, 1, 2, 4, 8],
  cd: ['—', '—', 5, 10, 15, 20, 25],
  afl: [
    [7, 'Temeroso', { for: -2 }],
    [14, 'Letárgico', { des: -2 }],
    [20, 'Masoquista', { con: -2 }],
    [27, 'Irracional', { int: -2 }],
    [34, 'Paranoico', { sab: -2 }],
    [41, 'Egoísta', { car: -2 }],
    [48, 'Pânico', { for: -1, des: -1 }],
    [55, 'Desespero', { des: -1, car: -1 }],
    [61, 'Mania', { con: -1, sab: -1 }],
    [68, 'Ansiedade', { int: -1, for: -1 }],
    [75, 'Hipocondria', { sab: -1, con: -1 }],
    [82, 'Narcisista', { car: -1, int: -1 }],
    [85, 'Poderoso', { for: 1 }],
    [88, 'Focado', { des: 1 }],
    [91, 'Leal', { con: 1 }],
    [94, 'Agudo', { int: 1 }],
    [97, 'Perceptivo', { sab: 1 }],
    [100, 'Corajoso', { car: 1 }]
  ],
  fer: [
    ['Braços/Pernas', 'for'],
    ['Mãos/Pés', 'des'],
    ['Torso', 'con'],
    ['Cabeça', 'int'],
    ['Olhos/Orelhas', 'sab'],
    ['Face', 'car']
  ],
  sev: ['Menor', 'Moderada', 'Maior', 'Crítica'],
  pen: [1, 2, 4, 8],
  les: [
    'Perde um braço',
    'Perde uma mão',
    'Perde uma perna',
    'Perde um pé',
    'Perde um olho',
    'Perde uma orelha',
    'Perde o nariz',
    'Cicatriz horrível',
    'Lesão interna',
    'Perde metade dos dentes'
  ],
  custo: [5, 7, 9, 12, 16, 22, 30, 42, 58, 81, 113, 158, 221, 309, 432, 604, 845, 1183, 1656, 2318]
};
const masmorrasLigado = f => (f.packs || []).includes('mc') || (f.packs || []).includes('mc14');
function masmorraDe(f) {
  f.mc = f.mc || { est: 0, c: {}, afl: [], fer: [], les: [], usados: 0 };
  return f.mc;
}
function ferramentaPen(w) {
  let p = MASMORRAS_CRUEIS.pen[w.s];
  if (w.t) p = Math.floor(p / 2);
  return p;
}
function masmorraModificadores(ficha) {
  const o = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
  if (!masmorrasLigado(ficha) || !ficha.mc) return o;
  (ficha.mc.afl || []).forEach(n => {
    const a = MASMORRAS_CRUEIS.afl.find(x => x[1] === n);
    if (a) for (const k in a[2]) o[k] += a[2][k];
  });
  (ficha.mc.fer || []).forEach(w => {
    o[MASMORRAS_CRUEIS.fer[w.a][1]] -= ferramentaPen(w);
  });
  return o;
}
function masmorraSaude(f, c) {
  const p = c.pv ? f.pv.atual / c.pv : 0;
  return f.pv.atual <= 0 ? 6 : p <= 0.25 ? 5 : p <= 0.5 ? 4 : p < 1 ? 3 : 2;
}
function masmorraStressMod(f, c) {
  const m = masmorraDe(f);
  let t = MASMORRAS_CRUEIS.mod[masmorraSaude(f, c)];
  MASMORRAS_CRUEIS.cond.slice(1).forEach(([k]) => (t += MASMORRAS_CRUEIS.mod[m.c[k] ?? 2]));
  return t;
}
function conteineresDaMasmorraHTML(masmorra, cont) {
  return (
    `\n <h4 style="margin:14px 0 6px">Inventário por contêineres</h4><div class="mini">` +
    `<div class="stat"><small>Contêineres</small><b>${cont}</b></div>` +
    `<div class="stat"><small>Espaços</small><b>${cont * 3}</b></div><div><label for="mc-us">Espaços usados</label>` +
    `<input id="mc-us" type="number" inputmode="numeric" min="0" value="${+masmorra.usados || 0}" data-mcus></div></div>\n ` +
    ((+masmorra.usados || 0) > cont * 3
      ? `<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Sobrecarregado: desvantagem em todos os testes, metade do` +
        ` deslocamento e fome, sede e fadiga em dobro.</p>`
      : `<p class="mute" style="font-size:13px;margin:6px 0 0">Item minúsculo 1/5, pequeno 1, médio 2, grande 3 espaços. Caixa` +
        ` de ração, odre e bolsa de moedas são grátis.</p>`)
  );
}
function feridasDaMasmorraHTML(masmorra) {
  return (
    `<h4 style="margin:14px 0 6px">Feridas persistentes</h4>` +
    (masmorra.fer
      .map(
        (w, i) =>
          `<div class="wp">` +
          `<div><b>${MASMORRAS_CRUEIS.fer[w.a][0]}</b> ` +
          `<span class="mute" style="font-size:13px">${MASMORRAS_CRUEIS.sev[w.s]}${w.t ? ' · tratada' : ''}</span>` +
          `<small class="mute">` +
          (ferramentaPen(w) ? '−' + ferramentaPen(w) + ' ' + SIGLA_DO_ATRIBUTO[MASMORRAS_CRUEIS.fer[w.a][1]] : 'sem penalidade') +
          ` · cicatriza com CON CD ${10 + 5 * w.s}</small></div><div class="row" style="gap:6px">` +
          (w.t ? '' : `<button class="btn sm" data-a="mcfertrat" data-v="${i}">Tratar</button>`) +
          `<button class="btn sm" data-a="mcfercic" data-v="${i}">Cicatrizar</button></div></div>`
      )
      .join('') || '<p class="mute" style="margin:0">Nenhuma.</p>') +
    `\n <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-a="mcfer">Rolar ferida (d6)</button>` +
    `<button class="btn sm" data-a="mcles">Lesão permanente (d10)</button></div>`
  );
}
function aflicoesDaMasmorraHTML(contas, masmorra) {
  return (
    `<h4 style="margin:14px 0 6px">Aflições <span class="mute" style="font-size:14px">${masmorra.afl.length}/3</span></h4>` +
    (masmorra.afl
      .map((n, i) => {
        const a = MASMORRAS_CRUEIS.afl.find(x => x[1] === n);
        return (
          `<div class="wp"><div><b>${esc(n)}</b><small class="mute">` +
          Object.entries(a[2])
            .map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + SIGLA_DO_ATRIBUTO[k])
            .join(', ') +
          `</small></div><button class="btn sm" data-a="mcafldel" data-v="${i}">Curar</button></div>`
        );
      })
      .join('') || '<p class="mute" style="margin:0">Nenhuma.</p>') +
    `\n <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-a="mcafl">Rolar aflição (d100)</button>` +
    `<button class="btn sm" data-a="mccura">Tentar remover (${MASMORRAS_CRUEIS.custo[Math.min(20, contas.lvl) - 1]} po)`
  );
}
function masmorraHTML(ficha, contas) {
  if (!masmorrasLigado(ficha)) return '';
  const masmorra = masmorraDe(ficha),
    est = +masmorra.est || 0,
    sm = masmorraStressMod(ficha, contas),
    sz = /halfling|gnom|kobold|goblin|pequen/i.test(especieDe(ficha).n) ? 5 : 6,
    ar = (ARMADURAS[ficha.armadura] || [])[2] || '',
    arP = { p: 3, m: 2, l: 1 }[ar] || 0,
    cont = Math.max(0, sz - arP);
  const zona = est >= 200 ? 'Ponto de ruptura' : est >= 175 ? 'Aflição em 175' : est >= 150 ? 'Aflição em 150' : est >= 100 ? 'Aflição em 100' : 'Estável';
  return (
    `<div class="card"><h3>Masmorras Cruéis</h3>\n <label>Estresse <span class="mute">${est}/200 · ${zona}</span></label>` +
    `<div class="hpbar"><i style="width:${Math.min(100, est / 2)}%;background:` +
    (est >= 150 ? 'var(--acc)' : est >= 100 ? 'var(--gold)' : 'var(--sup)') +
    `"></i></div>\n <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">` +
    [5, 10, 20, 40].map(v => `<button class="btn sm" data-a="mcest" data-v="${v}">+${v}</button>`).join('') +
    [3, 6, 12].map(v => `<button class="btn sm" data-a="mcest" data-v="-${v}">−${v}</button>`).join('') +
    `<button class="btn sm" data-a="mcteste">Teste de estresse</button></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Ganhos somam o modificador das condições` +
    ` (${sm >= 0 ? '+' : ''}${sm}). Ao passar de 100, 150 e 175 após um descanso longo, ganhe uma Aflição; em 200, qualquer` +
    ` acerto é fatal.</p>\n <h4 style="margin:14px 0 6px">Condições</h4>` +
    `<div class="mini" style="grid-template-columns:repeat(2,minmax(0,1fr))">` +
    `<div class="stat"><small>Saúde (automática)</small>` +
    `<b style="font-size:15px">${MASMORRAS_CRUEIS.cond[0][2][masmorraSaude(ficha, contas)]}</b></div>` +
    MASMORRAS_CRUEIS.cond
      .slice(1)
      .map(
        ([k, n, L]) =>
          `<div><label for="mc-${k}">${n}</label><select id="mc-${k}" data-mcc="${k}">` +
          L.map(
            (v, i) =>
              `<option value="${i}"${(masmorra.c[k] ?? 2) === i ? ' selected' : ''}>${v}` +
              ` (${MASMORRAS_CRUEIS.mod[i] >= 0 ? '+' : ''}${MASMORRAS_CRUEIS.mod[i]})</option>`
          ).join('') +
          `</select></div>`
      )
      .join('') +
    `</div>\n ${aflicoesDaMasmorraHTML(contas, masmorra)}</button></div>\n ${feridasDaMasmorraHTML(masmorra)}` +
    (masmorra.les.length
      ? `<p style="margin:8px 0 0;font-size:14px"><b>Lesões:</b> ` +
        masmorra.les.map((x, i) => `${esc(x)} <button class="btn sm" data-a="mclesdel" data-v="${i}" aria-label="Remover lesão">✕</button>`).join(' ') +
        `</p>`
      : '') +
    `${conteineresDaMasmorraHTML(masmorra, cont)}\n <h4 style="margin:14px 0 6px">Defesa ativa</h4><div class="expr">` +
    `<input id="mc-atk" type="number" inputmode="numeric" placeholder="Bônus de ataque do inimigo"` +
    ` aria-label="Bônus de ataque do inimigo"><button class="btn" data-a="mcdef">Rolar defesa</button></div>` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">d20 + CA ${contas.ca} contra 22 + bônus do atacante. 1 natural é` +
    ` acerto crítico.</p></div>`
  );
}
const PSIONICA_DND = window.PSI,
  psionicosAbertos = new Set();
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d.dataset && d.dataset.psid) d.open ? psionicosAbertos.add(d.dataset.psid) : psionicosAbertos.delete(d.dataset.psid);
  },
  true
);
function contaDoPsionico(ficha, contas) {
  const classe = ficha.classes.find(x => x.c === 'mistico');
  if (!classe) return null;
  const nivel = +classe.n,
    s = REGRAS_DND.subDe(classe);
  const r = recursosDaFicha(ficha, contas).find(x => x.id === 'psi'),
    max = r ? r.max : 0,
    left = max - Math.min(max, +(ficha.res.psi || 0));
  return {
    n: nivel,
    lim: PSIONICA_DND.LIM[nivel - 1],
    max,
    left,
    dc: 8 + contas.pb + contas.m.int,
    atk: contas.pb + contas.m.int,
    nd: PSIONICA_DND.ND[nivel - 1] + (s && !s.semBonus ? 2 : 0),
    nt: PSIONICA_DND.NT[nivel - 1],
    ord: classe.sk
  };
}
function psionicoHTML(ficha, c) {
  const psionico = contaDoPsionico(ficha, c);
  if (!psionico) return '';
  ficha.psi = ficha.psi || { disc: [], tal: [], foco: '' };
  const ps = ficha.psi;
  const disc = ps.disc.filter(k => PSIONICA_DND.D[k]),
    tal = ps.tal.filter(k => PSIONICA_DND.T[k]);
  return (
    `<div class="card" style="margin-bottom:12px">` +
    `<h3>Psiônica <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">Inteligência</span></h3>\n ` +
    `<div class="mini"><div class="stat"><small>Pontos psi</small><b>${psionico.left}/${psionico.max}</b></div>` +
    `<div class="stat"><small>Limite por uso</small><b>${psionico.lim}</b></div>` +
    `<div class="stat"><small>CD</small><b>${psionico.dc}</b></div>` +
    `<button class="stat" data-a="spatk" data-v="${psionico.atk}" data-l="Disciplina"><small>Ataque</small>` +
    `<b>${comSinal(psionico.atk)}</b></button></div>\n <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">` +
    `<button class="btn sm" data-a="psiq" data-v="-1">−1 psi</button>` +
    `<button class="btn sm" data-a="psiq" data-v="1">+1 psi</button></div>\n <div style="margin-top:10px">` +
    `<label for="psifoco">Foco psíquico (ação bônus)</label><select id="psifoco" data-psifoco>` +
    `<option value="">— nenhum —</option>` +
    disc.map(k => `<option value="${k}"${ps.foco === k ? ' selected' : ''}>${esc(PSIONICA_DND.D[k].n)}</option>`).join('') +
    `</select>` +
    (ps.foco && PSIONICA_DND.D[ps.foco] ? `<p class="mute" style="font-size:14px;margin:6px 0 0">${esc(PSIONICA_DND.D[ps.foco].foco)}</p>` : '') +
    `</div>\n ` +
    `<h4 style="margin:14px 0 6px">Talentos psiônicos ` +
    `<span class="mute" style="font-size:14px">${tal.length}/${psionico.nt}</span> ` +
    `<button class="btn sm" data-a="psipick" data-v="t">+ Talento</button></h4>\n ` +
    (tal
      .map(k => {
        const t = PSIONICA_DND.T[k];
        return (
          `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto 32px">` +
          `<div><b>${esc(t[0])}</b>` +
          `<small class="mute" style="display:block">${esc(t[3])}${t[1] ? ' · ' + t[1] + ' CD ' + psionico.dc : ''}</small></div>` +
          `<button class="btn sm pri" data-a="psital" data-v="${k}">Usar</button>` +
          `<button class="x" data-a="psirm" data-k="tal" data-v="${k}" aria-label="Remover">×</button></div>`
        );
      })
      .join('') || '<p class="mute" style="margin:0">Nenhum talento ainda.</p>') +
    `\n ` +
    `<h4 style="margin:14px 0 6px">Disciplinas ` +
    `<span class="mute" style="font-size:14px">${disc.length}/${psionico.nd}</span> ` +
    `<button class="btn sm" data-a="psipick" data-v="d">+ Disciplina</button></h4>\n ` +
    (disc
      .map(disciplina => {
        const d = PSIONICA_DND.D[disciplina];
        return (
          `<details class="card" style="padding:10px;margin-bottom:8px"` +
          ` data-psid="${disciplina}"${psionicosAbertos.has(disciplina) ? ' open' : ''}>` +
          `<summary style="cursor:pointer"><b>${esc(d.n)}</b> ` +
          `<span class="mute" style="font-size:13px">${esc(PSIONICA_DND.ORD[d.o])}</span> ` +
          `<button class="x" data-a="psirm" data-k="disc" data-v="${disciplina}" aria-label="Remover" style="float:right">×</button>` +
          `</summary>\n  <p class="mute" style="font-size:14px;margin:6px 0">Foco: ${esc(d.foco)}</p>\n  ` +
          d.op
            .map((opcao, j) => {
              const rg = Array.isArray(opcao[1]),
                mn = rg ? opcao[1][0] : opcao[1],
                maximo = rg ? Math.min(opcao[1][1], psionico.lim) : mn,
                ok = mn <= psionico.lim;
              return (
                `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto auto">` +
                `<div><b>${esc(opcao[0])}</b> ` +
                `<span class="mute" style="font-size:13px">${rg ? opcao[1][0] + '–' + opcao[1][1] : opcao[1]} psi ·` +
                ` ${esc(opcao[2])}${opcao[3] ? ' · ' + esc(opcao[3]) : ''}${ATRIBUTO_DA_SIGLA[opcao[4]] ? ' · ' + opcao[4] : ''}</span>` +
                `<small class="mute" style="display:block">${esc(opcao[6])}</small></div>` +
                (rg && ok
                  ? `<input type="number" min="${mn}" max="${maximo}" value="${mn}" id="psc-${disciplina}-${j}" inputmode="numeric"` +
                    ` style="width:60px;min-height:36px;padding:4px;text-align:center" aria-label="Pontos psi para ${esc(opcao[0])}">`
                  : '<span></span>') +
                `<button class="btn sm pri" data-a="psiuse" data-k="${disciplina}"` +
                ` data-v="${j}"${ok ? '' : ' disabled title="Acima do seu limite psi"'}>Usar</button></div>`
              );
            })
            .join('') +
          `</details>`
        );
      })
      .join('') || '<p class="mute" style="margin:0">Nenhuma disciplina ainda.</p>') +
    `</div>`
  );
}
