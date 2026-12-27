/* ---------- Monstros (Oficina) ---------- */
const monstrosMostrados = {};
const NIVEIS_DE_DESAFIO = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const XP_POR_DESAFIO = {
  0: 10,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  1: 200,
  2: 450,
  3: 700,
  4: 1100,
  5: 1800,
  6: 2300,
  7: 2900,
  8: 3900,
  9: 5000,
  10: 5900,
  11: 7200,
  12: 8400,
  13: 10000,
  14: 11500,
  15: 13000,
  16: 15000,
  17: 18000,
  18: 20000,
  19: 22000,
  20: 25000,
  21: 33000,
  22: 41000,
  23: 50000,
  24: 62000,
  25: 75000,
  26: 90000,
  27: 105000,
  28: 120000,
  29: 135000,
  30: 155000
};
const ndNum = nd => (String(nd).includes('/') ? 0 : +nd || 0),
  proficienciaDoDesafio = nd => {
    const n = ndNum(nd);
    return n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : n < 21 ? 6 : n < 25 ? 7 : n < 29 ? 8 : 9;
  };
const GRUPOS_DE_MONSTRO = [
  ['tr', 'Traços', 'Traço'],
  ['ac', 'Ações', 'Ação'],
  ['bo', 'Ações bônus', 'Ação bônus'],
  ['re', 'Reações', 'Reação'],
  ['le', 'Ações lendárias', 'Ação lendária']
];
const MONSTRO_TIPOS = [
  'Aberração',
  'Besta',
  'Celestial',
  'Constructo',
  'Corruptor',
  'Dragão',
  'Elemental',
  'Fada',
  'Gigante',
  'Gosma',
  'Humanoide',
  'Monstruosidade',
  'Morto-vivo',
  'Planta'
];
function monstroVazio() {
  return {
    tam: 'Médio',
    tipoM: 'Humanoide',
    ali: '',
    ca: 12,
    caN: '',
    pvD: '2d8+2',
    pv: '',
    desl: '9 m',
    at: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    svP: [],
    skP: [],
    skE: [],
    res: '',
    imu: '',
    vul: '',
    imuC: '',
    sent: '',
    idi: '',
    nd: '1',
    ini: '',
    tr: [],
    ac: [{ n: '', k: 'atk', atk: 'auto', a: 'for', al: '1,5 m', alT: 'cac', alN: '1,5', dano: '', td: '', t: '' }],
    bo: [],
    re: [],
    le: [],
    leN: 3,
    fases: [], // chefes (50-oficina/085)
    covil: '',
    // `cov` e `mags` (covil e magias em campos, mod/oficina/081) só existem em quem passou pelo editor
    r: ''
  };
}
/* Bestiário do modo: os monstros do SRD no D&D e os inimigos do SW5e no SW5e (mesmo formato).
   O do SW5e é um módulo (src/mod/bestiario-sw5e/, gerado por ferramentas/sw5e/gera.py), baixado na primeira vez que o modo SW5e
   precisa dele (carregaBestiarioSw); até chegar, a lista fica vazia. */
const monstrosDoSrdCache = {};
let bestiarioSw = null;
let bestiarioSwPedido = null;
function carregaBestiarioSw() {
  if (bestiarioSw || bestiarioSwPedido) return bestiarioSwPedido || Promise.resolve();
  bestiarioSwPedido = modulo('bestiario-sw5e')
    .then(m => {
      bestiarioSw = m.INIMIGOS;
      delete monstrosDoSrdCache.sw5e;
    })
    .catch(() => (bestiarioSwPedido = null));
  return bestiarioSwPedido;
}
/* D&D: os do SRD e os do livro de World of Warcraft (catalogos/srdmon.js e warcraftmon.js, baixados depois da primeira tela) */
const monstrosDoLivro = () => (typeof SRDMON !== 'undefined' ? SRDMON : []).concat(typeof MONSTROS_WARCRAFT !== 'undefined' ? MONSTROS_WARCRAFT : []);
const ehBestiarioSw = () => modoDoSite() === 'sw5e';
const monstrosDoModo = () => {
  const modo = ehBestiarioSw() ? 'sw5e' : 'dnd';
  if (monstrosDoSrdCache[modo]) return monstrosDoSrdCache[modo];
  let lista;
  if (modo === 'sw5e') {
    if (!bestiarioSw) {
      carregaBestiarioSw();
      return {};
    }
    lista = bestiarioSw;
  } else if (dadosProntos()) lista = monstrosDoLivro();
  else return {};
  const o = {};
  lista.forEach(m => (o[m.id] = m));
  return (monstrosDoSrdCache[modo] = o);
};
const nomeDoBestiario = () => (ehBestiarioSw() ? 'Bestiário do SW5e' : 'Bestiário de D&D');
const creditoDoBestiario = () =>
  ehBestiarioSw()
    ? `<p class="mute" style="font-size:12px;margin:6px 0 0">Inimigos do SW5e (sw5e.com, adaptação de fãs): números do` +
      ` sistema para Foundry (GPL-3.0), textos resumidos em português.</p>`
    : SRD_CRED;
function monstroDoSrd(id) {
  const m = monstrosDoModo()[id];
  if (!m) return null;
  const h = { ...monstroVazio(), ...clone(m), at: { ...monstroVazio().at, ...m.at } };
  monstrosMostrados[id] = h;
  return h;
}
function srdListaHTML(acao) {
  const L = Object.values(monstrosDoModo()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  return L.map(
    m =>
      `<div class="row srdl" data-n="` +
      esc(tiraAcentos(m.nome + ' ' + m.en + ' ' + m.tipoM + ' nd' + m.nd + ' ' + (m.fonte || 'srd'))) +
      `" style="gap:6px;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)">` +
      `<span style="min-width:0"><b>${esc(m.nome)}</b> ` +
      `<span class="mute" style="font-size:12px">ND ${esc(m.nd)} · ${esc(m.tam)} · ${esc(m.tipoM)}${m.fonte ? ' · ' + esc(m.fonte) : ''}</span></span>` +
      `<span class="row" style="gap:4px;flex:none">` +
      `<button class="btn sm ghost" data-a="srdver" data-id="${m.id}" aria-label="Ver ficha de ${esc(m.nome)}">Ver</button>` +
      (acao === 'tok'
        ? `<button class="btn sm" data-a="mptoksrd" data-id="${m.id}">+ Token</button>`
        : acao === 'chefe'
          ? `<button class="btn sm" data-a="chefebase" data-id="${m.id}">Usar</button>`
          : `<button class="btn sm" data-a="srdcopia" data-id="${m.id}">Copiar</button>`) +
      `</span></div>`
  ).join('');
}
function srdFiltra(inp, box) {
  const q = tiraAcentos(inp.value).trim().split(/\s+/).filter(Boolean);
  let n = 0;
  box.querySelectorAll('.srdl').forEach(r => {
    const ok = q.every(w => r.dataset.n.includes(w));
    r.hidden = !ok;
    if (ok) n++;
  });
  const c = inp.parentNode.querySelector('.srdc');
  if (c) c.textContent = n + ' monstro(s)';
}
const SRD_CRED = `<p class="mute" style="font-size:12px;margin:6px 0 0">Monstros do SRD 5.2.1 (Wizards of the Coast, CC-BY-4.0), traduzidos e adaptados. Os de World of Warcraft têm textos próprios do site.</p>`;
const modificadorDoMonstro = (h, a) => Math.floor(((+(h.at || {})[a] || 10) - 10) / 2);
function pvDoMonstro(criacao) {
  if (String(criacao.pv).trim() !== '') return +criacao.pv || 1;
  try {
    const t = leExpressao(criacao.pvD || '1');
    return Math.max(
      1,
      t.reduce((s, x) => s + (x.k !== undefined ? x.sgn * x.k : x.sgn * Math.floor((x.n * (x.f + 1)) / 2)), 0)
    );
  } catch (e) {
    return 1;
  }
}
const salvaguardaDoMonstro = (h, a) => modificadorDoMonstro(h, a) + ((h.svP || []).includes(a) ? proficienciaDoDesafio(h.nd) : 0);
const periciaDoMonstro = (criacao, k) => {
  const a = (PERICIAS.find(x => x[0] === k) || [])[2] || 'sab';
  return (
    modificadorDoMonstro(criacao, a) +
    ((criacao.skE || []).includes(k) ? 2 * proficienciaDoDesafio(criacao.nd) : (criacao.skP || []).includes(k) ? proficienciaDoDesafio(criacao.nd) : 0)
  );
};
const iniciativaDoMonstro = h => (String(h.ini).trim() !== '' ? +h.ini || 0 : modificadorDoMonstro(h, 'des'));
function ataqueDoMonstro(h, x) {
  if (x.atk === 'auto') return modificadorDoMonstro(h, x.a || 'for') + proficienciaDoDesafio(h.nd);
  if (x.atk === '' || x.atk == null) {
    const m = String(x.t || '').match(/^\s*Ataque [^:.]*: ?\+(\d+)/i);
    return m ? +m[1] : null;
  }
  return +x.atk || 0;
}
/* ataques com dois tipos vêm só no texto: "12 (2d6 + 5) de dano Cortante mais 7 (2d6) de dano Elétrico" */
function partesDoAtaqueTexto(x) {
  const t = String(x.t || '').replace(/−/g, '-'),
    i = t.search(/Acerto:/i);
  if (i < 0 && x.dano) return [];
  const z = t.slice(i < 0 ? 0 : i).split(/\.(?=\s|$)/)[0],
    o = [];
  z.replace(/(\d+)(?: \(([^)]+)\))? (?:pontos )?de dano (?:de )?([A-Za-zÀ-ú]+)/g, (_, a, b, n) => {
    const q = tiposDe(n)[0];
    if (q && !o.some(y => y[1] === q)) o.push([String(b || a).replace(/\s+/g, ''), q]);
  });
  return o;
}
/* "Também causa 17 (5d6) de dano de Veneno.": o segundo dano de um ataque, que soma no acerto. Com condição ("se...") fica com o mestre */
function danosExtrasDoTexto(acao) {
  const frases = String(acao.t || '').match(/Também causa (?:\d+(?: \([^)]*\))? de dano (?:de )?[A-Za-zÀ-ú]+(?: (?:e|mais) )?)+(?=[.,])(?! se )/g) || [];
  return frases.flatMap(frase =>
    [...frase.matchAll(/(\d+)(?: \(([^)]*)\))? de dano (?:de )?([A-Za-zÀ-ú]+)/g)]
      .map(([, media, dados, tipo]) => [String(dados || media).replace(/\s+/g, ''), tiposDe(tipo)[0]])
      .filter(([, tipo]) => tipo)
  );
}
function monstroPartes(h, x) {
  const P = partesDoAtaqueTexto(x),
    d = danoDoMonstro(h, x);
  if (!String(x.dano || '').trim()) return P;
  const base = partesDoDano(d, x.td),
    ja = base.flatMap(p => tiposDe(p[1]));
  return [...base, ...P.slice(1).filter(p => !ja.includes(p[1])), ...danosExtrasDoTexto(x)];
}
/* a expressão e as partes do dano, com o da corrida até o alvo (somaCorrida, mod/mesa/161) */
function danoComCorrida(expr, partes, { somaCorrida }) {
  if (!somaCorrida) return { expr, partes };
  const todas = somaCorrida(partes);
  return {
    expr: todas
      .map(([dado]) => dado)
      .join('+')
      .replace(/\+-/g, '-'),
    partes: todas
  };
}
function danoDoMonstro(criacao, x) {
  const d = String(x.dano || '').trim();
  if (!d) {
    const P = ataqueDoMonstro(criacao, x) != null ? partesDoAtaqueTexto(x) : [];
    return P.map(p => p[0])
      .join('+')
      .replace(/\+-/g, '-');
  }
  return d.replace(/mod/gi, String(modificadorDoMonstro(criacao, x.a || 'for'))).replace(/\+-/g, '-');
}
function fichaDoMonstroHTML(criacao) {
  const pb = proficienciaDoDesafio(criacao.nd),
    botao = (k, lab, val) => `<button class="chip" data-a="monrol" data-id="${esc(criacao.id)}" data-k="${k}">${lab} ${comSinal(val)}</button>`;
  const linha = (n, v) => (v ? `<p style="margin:2px 0"><b>${n}</b> ${esc(v)}</p>` : '');
  const sks = PERICIAS.filter(([k]) => (criacao.skP || []).includes(k) || (criacao.skE || []).includes(k));
  const pas = 10 + periciaDoMonstro(criacao, 'perc');
  let html =
    `<div class="statb">` +
    (criacao.img
      ? `<img src="${imagemSegura(criacao.img)}" alt=""` + ` style="float:right;width:64px;height:64px;border-radius:50%;object-fit:cover;margin-left:10px">`
      : '') +
    `<h2 style="margin:0">${esc(criacao.nome)}</h2>` +
    `<p class="mute" style="margin:2px 0` +
    ` 8px;font-style:italic">${esc([criacao.tam, criacao.tipoM].filter(Boolean).join(' '))}${criacao.ali ? ', ' + esc(criacao.ali) : ''}` +
    `</p><hr>\n ` +
    `<p style="margin:2px 0"><b>CA</b> ${esc(criacao.ca)}${criacao.caN ? ' (' + esc(criacao.caN) + ')' : ''} &nbsp; ` +
    `<b>Iniciativa</b> ` +
    `<button class="chip" data-a="monrol" data-id="${esc(criacao.id)}"` +
    ` data-k="ini">${comSinal(iniciativaDoMonstro(criacao))}</button></p>\n ` +
    `<p style="margin:2px 0">` +
    `<b>PV</b> ${pvDoMonstro(criacao)}${criacao.pvD ? ' (' + esc(criacao.pvD) + ')' : ''}` +
    `</p>${linha('Deslocamento', criacao.desl)}<hr>\n ` +
    `<div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr));text-align:center;gap:4px">` +
    ATRIBUTOS.map(
      a =>
        `<div><b style="font-size:12px">${SIGLA_DO_ATRIBUTO[a]}</b>` +
        `<div>${esc(criacao.at[a])}` +
        `</div>${botao('chk:' + a, '', modificadorDoMonstro(criacao, a))}${botao('sv:' + a, 'Salv.', salvaguardaDoMonstro(criacao, a))}` +
        `</div>`
    ).join('') +
    `</div><hr>\n ` +
    (sks.length ? `<p style="margin:2px 0"><b>Perícias</b> ${sks.map(([k, n]) => botao('sk:' + k, n, periciaDoMonstro(criacao, k))).join(' ')}</p>` : '') +
    `\n ${linha('Vulnerabilidades', criacao.vul)}${linha('Resistências', criacao.res)}` +
    linha('Imunidades', [criacao.imu, criacao.imuC].filter(Boolean).join('; ')) +
    `\n <p style="margin:2px 0"><b>Sentidos</b> ` +
    esc([criacao.sent, 'Percepção passiva ' + pas].filter(Boolean).join(', ')) +
    `</p>${linha('Idiomas', criacao.idi || '—')}\n ` +
    `<p style="margin:2px 0">` +
    `<b>ND</b> ${esc(criacao.nd)} (${(XP_POR_DESAFIO[criacao.nd] || 0).toLocaleString('pt-BR')} XP; BP +${pb})</p>`;
  GRUPOS_DE_MONSTRO.forEach(([grupo, n]) => {
    const lista = (criacao[grupo] || []).filter(t => t.n);
    if (!lista.length) return;
    html +=
      `<h3 style="margin:14px 0 4px;border-bottom:1px solid var(--line)">${n}</h3>` +
      (grupo === 'le'
        ? `<p class="mute" style="margin:2px 0 6px;font-size:13px">Pode usar ${esc(criacao.leN)} ações lendárias por rodada, no` +
          ` fim do turno de outra criatura.</p>`
        : '') +
      lista
        .map(acao => {
          const i = criacao[grupo].indexOf(acao),
            at = grupo !== 'tr' ? ataqueDoMonstro(criacao, acao) : null,
            dn = grupo !== 'tr' ? danoDoMonstro(criacao, acao) : '';
          return (
            `<div style="margin:6px 0"><b><i>${esc(acao.n)}.</i></b>${seloDaFase(acao)} ${monstroSelo(criacao, grupo, i)}` +
            (at != null
              ? `<i>Ataque${acao.al ? ' (' + esc(acao.al) + ')' : ''}:</i> ` +
                `<button class="chip" data-a="monatk" data-id="${esc(criacao.id)}" data-g="${grupo}"` +
                ` data-i="${i}">${comSinal(at)} para acertar</button> `
              : '') +
            (acao.cd && acao.sv && acao.k !== 'atk' // no ataque, a salvaguarda é pedida sozinha ao acertar
              ? `<button class="chip" data-a="monsv" data-id="${esc(criacao.id)}" data-g="${grupo}" data-i="${i}"` +
                ` title="Pede a salvaguarda aos alvos marcados no mapa">🛡 ${NOME_DO_ATRIBUTO[acao.sv]} CD ${esc(acao.cd)}</button> `
              : '') +
            (dn
              ? `<button class="chip" data-a="mondmg" data-id="${esc(criacao.id)}" data-g="${grupo}"` +
                ` data-i="${i}">${esc(dn)}${acao.td ? ' ' + esc(acao.td) : ''}</button> `
              : '') +
            `${esc(acao.t || '')}${/conjura/i.test(acao.n || '') ? monstroMagiaHTML(criacao) : ''}${magiasDaAcaoHTML(criacao, grupo, i)}${invocacaoDaAcaoHTML(criacao, grupo, i)}</div>`
          );
        })
        .join('');
  });
  html += fasesDoMonstroHTML(criacao); // 50-oficina/085
  if (criacao.r) html += `<h3 style="margin:14px 0 4px">Notas</h3><p style="white-space:pre-wrap;margin:0">${esc(criacao.r)}</p>`;
  return html + `</div>`;
}
