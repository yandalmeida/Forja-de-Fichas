/* ================= ASSISTENTE DE CRIAÇÃO DE FICHA DO CYBERPUNK RED =================
   Ratos de Rua, Edgerunners e Pacote Completo: papel, atributos, perícias, Fluxovida, equipamento e revisão. Módulo baixado na
   primeira vez que o assistente abre (no app ficam o rascunho cw, cpNovoRascunho, as linhas de perícia e cpDesenhaCriacao, que chama este
   módulo). O rascunho cw é do app: este módulo lê e troca ele. */
const cwD10 = () => 1 + Math.floor(Math.random() * 10);
function cwRolaRato(n) {
  n = n || cwD10();
  const L = CPR.MODELOS[rascunhoCyberpunk.papel][n - 1];
  rascunhoCyberpunk.rol = n;
  CP_ATRIBUTOS.forEach((k, i) => (rascunhoCyberpunk.at[k] = L[i]));
}
function cwRolaEdge(ns) {
  ns = ns || CP_ATRIBUTOS.map(cwD10);
  rascunhoCyberpunk.rol = ns;
  CP_ATRIBUTOS.forEach((k, i) => (rascunhoCyberpunk.at[k] = CPR.MODELOS[rascunhoCyberpunk.papel][ns[i] - 1][i]));
}
function cwPericiaIniciativa() {
  rascunhoCyberpunk.per = {};
  const P = cwPacoteDoPapel();
  if (rascunhoCyberpunk.metodo === 'rato' && P) {
    Object.assign(rascunhoCyberpunk.per, P.per);
    return;
  }
  cwLinhasDePericia().forEach(l => {
    const m = cwNivelMinimo(l);
    if (m) rascunhoCyberpunk.per[l[0]] = m;
  });
}
function cwGasto() {
  return Object.entries(rascunhoCyberpunk.per).reduce((s, [k, v]) => {
    const l = cwLinhaDaPericia(k);
    return s + (+v || 0) * (l && l[3] ? 2 : 1);
  }, 0);
}
function cwCusto() {
  return cwCustoDe(rascunhoCyberpunk);
}
const cwDinheiroInicial = (d = rascunhoCyberpunk) => ((d || rascunhoCyberpunk).metodo === 'pacote' ? CPR.REGRAS.ebPacote : CPR.REGRAS.ebExtra);
/* itens do pacote do papel (Ratos de Rua e Edgerunners), com as escolhas feitas */
function cwKitEsc(d) {
  const P = (CPR.PACOTES || {})[d.papel];
  if (d.metodo === 'pacote' || !P) return { armas: [], itens: [], cyber: [] };
  const o = { armas: [], itens: [], cyber: [] };
  P.kit.forEach((g, i) => {
    const x = g[Math.min(g.length - 1, +(d.kit || {})[i] || 0)];
    if (x.startsWith('a:')) o.armas.push(x.slice(2));
    else o.itens.push(x);
  });
  P.cyber.forEach((g, i) => o.cyber.push(g[Math.min(g.length - 1, +(d.cyb || {})[i] || 0)]));
  return o;
}
function cwSobra() {
  return cwDinheiroInicial() - cwCusto();
}
function cwErroDoPasso(passo) {
  const regras = CPR.REGRAS;
  if (passo === 0) {
    if (!CW_METODOS[rascunhoCyberpunk.metodo]) return 'Escolha como criar.';
    if (!CPR.PAPEIS[rascunhoCyberpunk.papel]) return 'Escolha o papel.';
    return '';
  }
  if (passo === 1) {
    if (!CP_ATRIBUTOS.every(k => +rascunhoCyberpunk.at[k] > 0)) return rascunhoCyberpunk.metodo === 'pacote' ? 'Distribua os pontos.' : 'Role os atributos.';
    if (rascunhoCyberpunk.metodo === 'pacote') {
      const t = CP_ATRIBUTOS.reduce((s, k) => s + rascunhoCyberpunk.at[k], 0);
      if (CP_ATRIBUTOS.some(k => rascunhoCyberpunk.at[k] < regras.atrMin || rascunhoCyberpunk.at[k] > regras.atrMax))
        return 'Cada atributo vai de ' + regras.atrMin + ' a ' + regras.atrMax + '.';
      if (t !== regras.ptsAtr) return 'Use exatamente ' + regras.ptsAtr + ' pontos (agora: ' + t + ').';
    }
    return '';
  }
  if (passo === 2) {
    if (rascunhoCyberpunk.metodo === 'rato') return '';
    const L = cwLinhasDePericia();
    const semEsp = L.find(l => cwPedeEspecialidade(l[0]) && (+rascunhoCyberpunk.per[l[0]] || 0) > 0 && !(rascunhoCyberpunk.espc[l[0]] || '').trim());
    if (semEsp) return 'Diga qual é a especialização de ' + semEsp[1] + '.';
    if (L.some(l => (+rascunhoCyberpunk.per[l[0]] || 0) > regras.perMax)) return 'Nenhuma perícia passa de ' + regras.perMax + ' na criação.';
    if (L.some(l => (+rascunhoCyberpunk.per[l[0]] || 0) < cwNivelMinimo(l)))
      return rascunhoCyberpunk.metodo === 'edge' ? 'As perícias do pacote ficam entre 2 e 6.' : 'As perícias básicas ficam pelo menos no 2.';
    const g = cwGasto();
    if (g > 86) return 'Passou de 86 pontos (' + g + ').';
    return '';
  }
  if (passo === 4) {
    if (cwSobra() < 0) return 'O equipamento passa da verba.';
    return '';
  }
  return '';
}
function cwFluxoTudo() {
  const d = n => Math.floor(Math.random() * n);
  CPR.FLUXO.forEach(t => (rascunhoCyberpunk.fluxo[t[0]] = t[3][d(10)]));
  (CPR.PAPFLUXO[rascunhoCyberpunk.papel] || []).forEach((t, i) => (rascunhoCyberpunk.fluxo[rascunhoCyberpunk.papel + '.' + i] = t[2][d(t[2].length)]));
  const R = CPR.REL;
  ['amigo', 'inimigo', 'amor'].forEach(k => {
    const n = Math.max(0, 1 + d(10) - 7);
    rascunhoCyberpunk.fluxo[k] = n
      ? Array.from({ length: n }, () => (k === 'inimigo' ? R.inimigo[d(10)] + ' — ' + R.causa[d(10)] : R[k][d(10)])).join(' | ')
      : 'Nenhum';
  });
}
function cwIdiomas() {
  const o = rascunhoCyberpunk.fluxo.origem || '',
    m = o.match(/\(([^)]*)\)/);
  return m
    ? m[1]
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
    : [];
}
const CW_NOMES = [
    'Kai',
    'Rin',
    'Mara',
    'Dex',
    'Yuki',
    'Rafa',
    'Tess',
    'Vik',
    'Lu',
    'Nico',
    'Iara',
    'Jax',
    'Bia',
    'Theo',
    'Sol',
    'Zé',
    'Mika',
    'Ana',
    'Ravi',
    'Juno'
  ],
  CW_SOBRE = [
    'Silva',
    'Okafor',
    'Tanaka',
    'Moreau',
    'Kovač',
    'Reyes',
    'Ito',
    'Novak',
    'Santos',
    'Lindqvist',
    'Mbeki',
    'Park',
    'Costa',
    'Ferreira',
    'Volkov',
    'Nakamura',
    'Duarte',
    'Haas'
  ],
  CW_APEL = [
    'Ferrugem',
    'Cromo',
    'Faísca',
    'Neon',
    'Sombra',
    'Agulha',
    'Estática',
    'Fantasma',
    'Vidro',
    'Bala',
    'Ruído',
    'Lâmina',
    'Cinza',
    'Pixel',
    'Brasa',
    'Trovão',
    'Jaguar',
    'Corvo',
    'Glitch',
    'Fumaça'
  ];
function cpCria(rascunho) {
  const at = {};
  CP_ATRIBUTOS.forEach(k => (at[k] = +rascunho.at[k] || 5));
  const per = {},
    perE = [],
    esc = rascunho.espc || {};
  perE.push(
    { k: 'idioma', d: 'Linguagem das Ruas', nv: +(rascunho.per || {}).rua || 2 },
    { k: 'esp_local', d: 'Sua casa', nv: +(rascunho.per || {}).casa || 2 }
  );
  for (const chave in rascunho.per) {
    const nivel = +rascunho.per[chave];
    if (!nivel || chave === 'rua' || chave === 'casa') continue;
    if (/^idioma\d$/.test(chave)) {
      perE.push({ k: 'idioma', d: esc[chave] || 'Outro idioma', nv: nivel });
      continue;
    }
    if (chave === 'local2') {
      perE.push({ k: 'esp_local', d: esc[chave] || 'Outro lugar', nv: nivel });
      continue;
    }
    if (CP_MULTIPLO.has(chave)) {
      perE.push({ k: chave, d: esc[chave] || '(escolha)', nv: nivel });
    } else per[chave] = nivel;
  }
  const idi = rascunho.idioma || cwIdiomas()[0] || 'Idioma nativo';
  perE.push({ k: 'idioma', d: idi[0].toUpperCase() + idi.slice(1), nv: 4 });
  const kit = cwKitEsc(rascunho),
    arma = a => ({ n: a[1].replace(/ \(.*\)$/, ''), k: a[0], dano: a[2], mun: parseInt(a[3]) || 0, cap: parseInt(a[3]) || 0, cdt: a[4], per: a[8], nt: a[9] });
  const armas = [...kit.armas, ...rascunho.armas]
    .map(k => CPR.ARMAS.find(a => a[0] === k))
    .filter(Boolean)
    .map(arma);
  const pac = rascunho.metodo !== 'pacote' && (CPR.PACOTES || {})[rascunho.papel],
    armad = {};
  ['cabeca', 'corpo'].forEach(p => {
    const a = cpArmaduraDe(pac ? 'armorjack_l' : rascunho.armad[p]);
    armad[p] = a ? { k: a[0], n: a[1], pb: a[2], pbAt: a[2] } : {};
  });
  const cyber = [...kit.cyber, ...(rascunho.cyberX || [])].map(cpCyberDe).filter(Boolean).map(cpCyberItem);
  if ((rascunho.fontes || []).includes('cemk') && rascunho.neuro !== false && cpCyberDe('neuroport') && !cyber.some(y => /^Neuroport$/.test(y.n)))
    cyber.unshift({
      ...cpCyberItem(cpCyberDe('neuroport')),
      hum: 0,
      custo: 0,
      nt: 'Grátis na criação: sem custo e sem perda de Humanidade (regra do kit). ' + cpCyberDe('neuroport')[7]
    });
  const ficha = arrumaFicha({
    id: uid(),
    sis: 'cpr',
    nome: rascunho.nome || 'Sem nome',
    cp: {
      fontes: rascunho.fontes || ['core'],
      apar: { apelido: rascunho.apelido || '' },
      at,
      papel: rascunho.papel,
      hab: CPR.REGRAS.habIni,
      per,
      perE,
      armas,
      armad,
      cyber,
      equip: deckDoKit(kit.itens).resto.join('\n'),
      deck: deckDoKit(kit.itens).deck,
      fluxo: { ...rascunho.fluxo },
      eb: Math.max(0, cwDinheiroInicial(rascunho) - cwCustoDe(rascunho)),
      notas: rascunho.metodo === 'pacote' ? 'Pacote Completo: 800 eb para moda e cibermoda.' : ''
    }
  });
  ficha.pv.atual = cpCalcula(ficha).pv;
  return ficha;
}
/* o kit do Netrunner traz "Cyberdeck (7 encaixes)" e "Programa: X": viram o cyberdeck de verdade (o mesmo que o Mercado monta),
   para ele já poder conectar na NET; o resto continua como texto do equipamento */
function deckDoKit(itens) {
  const deck = { q: '', progs: [], hw: [] };
  const resto = [];
  for (const item of itens) {
    const programa = /^Programa: (.+)$/.exec(item);
    const dados = programa && (CPR.PROGS || []).find(p => p[1].toLowerCase() === programa[1].trim().toLowerCase());
    if (/^Cyberdeck\b/.test(item)) deck.q = deck.q || 'padrao';
    else if (dados) deck.progs.push({ k: dados[0], rez: dados[5], on: false });
    else resto.push(item);
  }
  return { deck, resto };
}
function cwCustoDe(d) {
  const pac = d.metodo !== 'pacote' && (CPR.PACOTES || {})[d.papel];
  return (
    d.armas.reduce((s, k) => s + ((CPR.ARMAS.find(a => a[0] === k) || [])[7] || 0), 0) +
    (pac ? 0 : ['cabeca', 'corpo'].reduce((s, p) => s + ((cpArmaduraDe(d.armad[p]) || [])[4] || 0), 0)) +
    (d.cyberX || []).reduce((s, k) => s + ((cpCyberDe(k) || [])[4] || 0), 0)
  );
}
function resumoLateralHTML(passo, P) {
  return passo > 0 && passo < 5 && P
    ? `<aside class="card cpwres"><span class="mute">${esc(CW_METODOS[rascunhoCyberpunk.metodo][0])}` +
        ((rascunhoCyberpunk.fontes || []).includes('cemk') ? ' · ' + CP_KIT_TAG : '') +
        `</span><b class="cpwresn">${esc(rascunhoCyberpunk.nome || 'Sem nome')}</b>` +
        `<span>${esc(P.n)} · ${esc(P.hab)} ${CPR.REGRAS.habIni}</span>\n  ` +
        (rascunhoCyberpunk.at.tco
          ? (() => {
              const pv = 10 + 5 * Math.ceil((+rascunhoCyberpunk.at.tco + +rascunhoCyberpunk.at.fvo) / 2);
              return (
                `<div class="cpresat">` +
                CPR.AT.map(([q, s]) => `<span><small>${s}</small><b>${rascunhoCyberpunk.at[q] || '—'}</b></span>`).join('') +
                `</div>` +
                `<div class="cpresl"><span>PV <b>${pv}</b></span><span>Humanidade <b>${+rascunhoCyberpunk.at.emp * 10}</b></span></div>`
              );
            })()
          : '<p class="mute" style="margin:0;font-size:13px">Role ou distribua os atributos.</p>') +
        `\n  ` +
        (passo >= 2 ? `<div class="cpresl"><span>Perícias <b>${cwGasto()}</b> / 86</span></div>` : '') +
        (passo >= 4 ? `<div class="cpresl"><span>Sobram <b>${cwSobra()}</b> eb</span></div>` : '') +
        `</aside>`
    : '';
}
function passoRevisaoCpHTML(papel) {
  const t = cpCria(rascunhoCyberpunk),
    contas = cpCalcula(t),
    cp = t.cp,
    top = Object.entries(cp.per)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  return (
    `<h2>Pronto para a rua</h2><div class="cprev">\n  <section class="card cprevh">` +
    `<div><span class="mute">${esc(CW_METODOS[rascunhoCyberpunk.metodo][0])}</span>` +
    (rascunhoCyberpunk.nome
      ? `<h3>${esc(rascunhoCyberpunk.nome)}</h3>`
      : `<input data-cw="nome" placeholder="Dê um nome antes de criar" aria-label="Nome" style="margin:4px 0">`) +
    (rascunhoCyberpunk.apelido ? `<p class="cpalias">“${esc(rascunhoCyberpunk.apelido)}”</p>` : '') +
    `<p>${esc(papel.n)} · ${esc(papel.hab)} ${CPR.REGRAS.habIni}</p></div>\n   <div class="cpder">` +
    [
      ['PV', contas.pv],
      ['Grav. ferido', contas.gf],
      ['Humanidade', contas.hum],
      ['Dinheiro', cp.eb + ' eb']
    ]
      .map(([n, v]) => `<div class="card"><span class="mute">${n}</span><b>${v}</b></div>`)
      .join('') +
    `</div></section>\n  <section class="card"><h3>Atributos</h3><div class="cprevat">` +
    CPR.AT.map(([q, s]) => `<span><small>${s}</small><b>${q === 'emp' ? contas.emp : cp.at[q]}</b></span>`).join('') +
    `</div></section>\n  <section class="card"><h3>Melhores perícias</h3><ul class="cprevl">` +
    top.map(([q, v]) => `<li>${esc((cpPericiaDe(q) || [0, q])[1])}<b>${v}</b></li>`).join('') +
    `</ul></section>\n  <section class="card"><h3>Equipamento</h3><ul class="cprevl">` +
    cp.armas.map(a => `<li>${esc(a.n)}<b>${esc(a.dano)}</b></li>`).join('') +
    ['cabeca', 'corpo']
      .filter(q => cp.armad[q].k)
      .map(q => `<li>${esc(cp.armad[q].n)} (${q === 'cabeca' ? 'cabeça' : 'corpo'})<b>PB ${cp.armad[q].pb}</b></li>`)
      .join('') +
    cp.cyber.map(y => `<li>${esc(y.n)}<b>Hum. ${y.hum}</b></li>`).join('') +
    `</ul></section>\n  </div>`
  );
}
function comprasHTML(papel) {
  return (
    `<h3 style="margin-top:14px">${papel ? 'Comprar mais armas' : 'Armas'}</h3>` +
    rascunhoCyberpunk.armas
      .map((k, i) => {
        const a = CPR.ARMAS.find(x => x[0] === k);
        return (
          `<div class="cpl"><span class="cpn">${esc(a[1])} · ${a[2]}</span><span class="mute">${a[7]} eb</span>` +
          `<button class="btn sm ghost" data-a="cwArmaDel" data-i="${i}" aria-label="Tirar">✕</button></div>`
        );
      })
      .join('') +
    `<div class="cpadd"><select id="cwArma" aria-label="Arma">` +
    CPR.ARMAS.filter(a => cpFonteLiberada(rascunhoCyberpunk.fontes, a[0]))
      .map(a => `<option value="${a[0]}">${esc(a[1])} · ${a[2]} · ${a[7]} eb</option>`)
      .join('') +
    `</select><button class="btn sm" data-a="cwArma">+ Arma</button></div>\n   ` +
    (papel
      ? ''
      : `<h3 style="margin-top:14px">Armadura</h3><div class="grid cp2">` +
        [
          ['cabeca', 'Cabeça'],
          ['corpo', 'Corpo']
        ]
          .map(
            ([q, n]) =>
              `<label>${n}<select data-cw="armad.${q}"><option value="">Nenhuma</option>` +
              CPR.ARMAD.map(
                a => `<option value="${a[0]}"${rascunhoCyberpunk.armad[q] === a[0] ? ' selected' : ''}>${esc(a[1])} · PB ${a[2]} · ${a[4]} eb</option>`
              ).join('') +
              `</select></label>`
          )
          .join('') +
        `</div>`) +
    `\n   <h3 style="margin-top:14px">${papel ? 'Comprar mais cyberware' : 'Cyberware'}</h3>` +
    rascunhoCyberpunk.cyberX
      .map((k, i) => {
        const y = cpCyberDe(k);
        return (
          `<div class="cpl"><span class="cpn">${esc(y[1])} <small class="mute">${esc(y[2])} · Hum. ${y[5]}</small></span>` +
          `<span class="mute">${y[4]} eb</span>` +
          `<button class="btn sm ghost" data-a="cwCyberDel" data-i="${i}" aria-label="Tirar">✕</button></div>`
        );
      })
      .join('') +
    `<div class="cpadd"><select id="cwCyber" aria-label="Cyberware">` +
    CP_PARTES.map(q => {
      const L = CPR.CYBER.filter(c => c[2] === q && cpFonteLiberada(rascunhoCyberpunk.fontes, c[0]));
      return L.length
        ? `<optgroup label="${q}">${L.map(c => `<option value="${c[0]}">${esc(c[1])} · ${c[4]} eb · Hum. ${c[5]}</option>`).join('')}</optgroup>`
        : '';
    }).join('') +
    `</select><button class="btn sm" data-a="cwCyber">+ Cyberware</button></div>`
  );
}
function passoFluxovidaHTML(papel) {
  const pf = CPR.PAPFLUXO[rascunhoCyberpunk.papel] || [],
    idi = cwIdiomas(),
    rotulos = Object.fromEntries(CPR.FLUXO.map(t => [t[0], t[1]]));
  const campo = (k, t) =>
    `<label class="cpfx"><span>${esc(t)}</span>` + `<textarea rows="1" data-cw="fluxo.${k}">${esc(rascunhoCyberpunk.fluxo[k] || '')}</textarea></label>`;
  const grupo = (n, L) => `<section class="card cpfg"><h3>${n}</h3>${L.join('')}</section>`;
  const G = [
    ['Origem', ['origem', 'familia', 'ambiente', 'crise']],
    ['Aparência', ['personalidade', 'roupa', 'cabelo', 'adorno']],
    ['O que importa', ['valoriza', 'pessoas', 'pessoa', 'posse', 'objetivo']]
  ];
  return (
    `<h2>Fluxovida</h2><div class="cpwbar">` +
    `<p class="mute">A história do seu personagem. Role tudo de uma vez ou escreva o que quiser em cada campo.</p>` +
    `<button class="btn pri" data-a="cwFluxo">🎲 Rolar tudo</button></div>\n  <div class="cpfgs">` +
    G.map(([n, L]) =>
      grupo(
        n,
        L.filter(k => rotulos[k])
          .map(k => campo(k, rotulos[k]))
          .concat(
            n === 'Origem'
              ? [
                  `<div class="cpfx"><span>Idioma nativo (nível 4)</span>` +
                    (idi.length
                      ? `<div class="chips">` +
                        idi
                          .map(
                            x =>
                              `<button class="chip${(rascunhoCyberpunk.idioma || idi[0]) === x ? ' on' : ''}" data-a="cwSet" data-k="idioma"` +
                              ` data-v="${esc(x)}">${esc(x)}</button>`
                          )
                          .join('') +
                        `</div>`
                      : `<input data-cw="idioma" value="${esc(rascunhoCyberpunk.idioma)}" placeholder="Qual idioma?">`) +
                    `</div>`
                ]
              : []
          )
      )
    ).join('') +
    `\n  ` +
    grupo(
      'Relações',
      [
        ['amigo', 'Amigos'],
        ['inimigo', 'Inimigos'],
        ['amor', 'Amores trágicos']
      ]
        .map(([k, t]) => campo(k, t))
        .concat(
          (rascunhoCyberpunk.fontes || []).includes('cemk')
            ? [
                `<div class="row" style="gap:6px;flex-wrap:wrap">` +
                  cpBotaoHTML('cwRelKit', '🎲 Amigos (kit)', 'data-k="amigo"', 'btn sm ghost') +
                  cpBotaoHTML('cwRelKit', '🎲 Inimigos (kit)', 'data-k="inimigo"', 'btn sm ghost') +
                  cpBotaoHTML('cwRelKit', '🎲 Amor trágico (kit)', 'data-k="amor"', 'btn sm ghost') +
                  `</div>`
              ]
            : []
        )
    ) +
    `\n  ` +
    (pf.length
      ? grupo(
          'Do ' + esc(papel.n),
          pf.map((t, i) => campo(rascunhoCyberpunk.papel + '.' + i, t[0]))
        )
      : '') +
    `</div>`
  );
}
function linhaDePericiaCpHTML(rato, linha) {
  const nivel = +rascunhoCyberpunk.per[linha[0]] || 0,
    minimo = cwNivelMinimo(linha),
    esp =
      cwPedeEspecialidade(linha[0]) && nivel > 0
        ? `<input class="cpesp" data-cw="espc.${linha[0]}" value="${esc(rascunhoCyberpunk.espc[linha[0]] || '')}" placeholder="` +
          (linha[0] === 'instrumento'
            ? 'Qual instrumento?'
            : linha[0] === 'ciencia'
              ? 'Qual ciência?'
              : /^idioma/.test(linha[0])
                ? 'Qual idioma?'
                : linha[0] === 'local2'
                  ? 'Qual lugar?'
                  : 'Qual estilo?') +
          `" aria-label="Especialização de ${esc(linha[1])}">`
        : '';
  return (
    `<div class="cpl"><span class="cpn">${esc(linha[1])} ` +
    `<small class="mute">${linha[2].toUpperCase()}${linha[3] ? ' ×2' : ''}</small>${esp}</span>` +
    (rato
      ? ''
      : `<button class="btn sm ghost" data-a="cwPer" data-k="${linha[0]}" data-v="-1"` +
        ` aria-label="Tirar 1 de ${esc(linha[1])}"${nivel <= minimo ? ' disabled' : ''}>−</button>`) +
    `<b class="cpb">${nivel}</b>` +
    (rato
      ? ''
      : `<button class="btn sm ghost" data-a="cwPer" data-k="${linha[0]}" data-v="1"` +
        ` aria-label="Pôr 1 em ${esc(linha[1])}"${nivel >= 6 ? ' disabled' : ''}>+</button>`) +
    `</div>`
  );
}
function passoPericiasCpHTML() {
  const g = cwGasto(),
    linhas = cwLinhasDePericia(),
    rato = rascunhoCyberpunk.metodo === 'rato';
  const txt = rato
    ? 'No Ratos de Rua as perícias vêm prontas do pacote do papel. O idioma nativo entra no 4 de graça.'
    : rascunhoCyberpunk.metodo === 'edge'
      ? 'As 20 perícias do pacote do papel, cada uma entre 2 e 6, com 86 pontos. As marcadas ×2 custam o dobro. O idioma nativo entra no 4 de graça.'
      : '86 pontos. As básicas começam no 2, nenhuma passa de 6 e as marcadas ×2 custam o dobro. O idioma nativo entra no 4 de graça.';
  const linha = l => linhaDePericiaCpHTML(rato, l);
  const grupo = k => (CW_EXTRA[k] ? 'edu' : (cpPericiaDe(k) || [])[2]);
  return (
    `<h2>Perícias</h2><p class="mute">${txt}</p><p><span class="chip">Pontos: <b>${g}</b> / 86</span></p>` +
    `<div class="cpperg">` +
    cpDivideEmColunas(
      Object.entries(CPR.G)
        .map(([gk, gn]) => {
          const G = linhas.filter(l => grupo(l[0]) === gk);
          return [G.length + 1, G.length ? `<div class="card cpper"><h3>${gn}</h3>${G.map(linha).join('')}</div>` : ''];
        })
        .filter(b => b[1])
    ) +
    `</div>`
  );
}
function passoAtributosCpHTML() {
  const t = CP_ATRIBUTOS.reduce((s, k) => s + (+rascunhoCyberpunk.at[k] || 0), 0);
  return (
    `<h2>Atributos</h2><p class="mute">${esc(CW_METODOS[rascunhoCyberpunk.metodo][1])}</p>` +
    (rascunhoCyberpunk.metodo === 'rato'
      ? `<button class="btn pri" data-a="cwRola">🎲 Rolar 1d10${rascunhoCyberpunk.rol ? ' de novo' : ''}</button>` +
        (rascunhoCyberpunk.rol ? ` <span class="chip">Linha ${rascunhoCyberpunk.rol}</span>` : '')
      : rascunhoCyberpunk.metodo === 'edge'
        ? `<button class="btn pri" data-a="cwRola">🎲 Rolar os 10 atributos${rascunhoCyberpunk.rol ? ' de novo' : ''}</button>`
        : `<p><span class="chip">Pontos: <b>${t}</b> / ${CPR.REGRAS.ptsAtr}</span></p>`) +
    `\n  <div class="cpats" style="margin-top:12px">` +
    CPR.AT.map(
      ([k, s, n], i) =>
        `<div class="card cpat"><span class="ttl" style="font-weight:800;color:var(--sup)">${s}</span>` +
        `<span class="big" style="font:800 30px var(--ff)">${rascunhoCyberpunk.at[k] || '—'}</span>` +
        `<span class="sm mute" style="font-size:12px">${n}` +
        (rascunhoCyberpunk.metodo === 'edge' && rascunhoCyberpunk.rol ? ' · d10 ' + rascunhoCyberpunk.rol[i] : '') +
        `</span>` +
        (rascunhoCyberpunk.metodo === 'pacote'
          ? `<div class="row" style="gap:4px;justify-content:center">` +
            `<button class="btn sm" data-a="cwAt" data-k="${k}" data-v="-1" aria-label="Tirar 1 de ${n}">−</button>` +
            `<button class="btn sm" data-a="cwAt" data-k="${k}" data-v="1" aria-label="Pôr 1 em ${n}">+</button></div>`
          : '') +
        `</div>`
    ).join('') +
    `</div>\n  ` +
    (rascunhoCyberpunk.at.tco
      ? (() => {
          const pv = 10 + 5 * Math.ceil((+rascunhoCyberpunk.at.tco + +rascunhoCyberpunk.at.fvo) / 2);
          return (
            `<div class="cpder">` +
            [
              ['PV', pv],
              ['Gravemente ferido', Math.ceil(pv / 2)],
              ['Resistência à Morte', +rascunhoCyberpunk.at.tco],
              ['Humanidade', +rascunhoCyberpunk.at.emp * 10]
            ]
              .map(([n, v]) => `<div class="card"><span class="mute">${n}</span><b>${v}</b></div>`)
              .join('') +
            `</div>`
          );
        })()
      : '')
  );
}
function passoQuemEVoceHTML(papel) {
  return (
    `<h2>Quem é você na Rua?</h2>\n  <section class="cpwsec cpwnome"><div><label class="cpwl" for="cwNome">Nome</label>` +
    `<input id="cwNome" data-cw="nome" value="${esc(rascunhoCyberpunk.nome)}" placeholder="Ex.: Johnny Silva"></div>` +
    `<div><label class="cpwl" for="cwApel">Apelido na Rua</label>` +
    `<input id="cwApel" data-cw="apelido" value="${esc(rascunhoCyberpunk.apelido)}" placeholder="Ex.: Ferrugem"></div>` +
    `<button class="btn" data-a="cwNomeAle" title="Sortear nome e apelido">🎲 Sortear</button></section>\n  ` +
    `<section class="cpwsec"><h3 class="cpwt"><span>★</span>Fontes</h3><div class="cpmet cpfontes">` +
    Object.entries(CPR.FONTES)
      .map(
        ([k, n]) =>
          `<button class="card cpop` +
          ((rascunhoCyberpunk.fontes || ['core']).includes(k) ? ' on' : '') +
          `" data-a="cwFonte" data-v="${k}"` +
          ` aria-pressed="${(rascunhoCyberpunk.fontes || ['core']).includes(k)}"${k === 'core' ? ' disabled' : ''}>` +
          `<span class="cpopt"><b>${n}</b><em>${k === 'core' ? 'Sempre' : 'Opcional'}</em></span><span class="mute">` +
          (k === 'core'
            ? 'Night City em 2045: papéis, perícias, armas, armaduras e cyberware do livro.'
            : 'A era do anime, nos anos 2070: armas e cyberware de Edgerunners (o Sandevistan do ' +
              'David, Lâminas Louva-a-Deus), quickhacks pelo Neuroport, incidentes de Humanidade ' +
              'e novas tabelas de amigos e inimigos.') +
          `</span></button>`
      )
      .join('') +
    `</div></section>\n  <section class="cpwsec"><h3 class="cpwt"><span>1</span>Como criar</h3><div class="cpmet">` +
    Object.entries(CW_METODOS)
      .map(
        ([k, [n, t]], i) =>
          `<button class="card cpop${rascunhoCyberpunk.metodo === k ? ' on' : ''}" data-a="cwSet" data-k="metodo" data-v="${k}"` +
          ` aria-pressed="${rascunhoCyberpunk.metodo === k}"><span class="cpopt"><b>${n}</b>` +
          `<em>${['Rápido', 'Médio', 'Detalhado'][i]}</em></span><span class="mute">${t}</span></button>`
      )
      .join('') +
    `</div></section>\n  <section class="cpwsec"><h3 class="cpwt"><span>2</span>Papel</h3><div class="cppap">` +
    Object.entries(CPR.PAPEIS)
      .map(
        ([k, x]) =>
          `<button class="card cpop${rascunhoCyberpunk.papel === k ? ' on' : ''}" data-a="cwSet" data-k="papel" data-v="${k}"` +
          ` aria-pressed="${rascunhoCyberpunk.papel === k}"><b>${esc(x.n)}</b><span class="mute">${esc(x.tx)}</span>` +
          `<small>${esc(x.hab)}</small></button>`
      )
      .join('') +
    `</div>` +
    (papel ? `<p class="cpwinfo"><b>${esc(papel.hab)}:</b> ${esc(papel.habTx)}</p>` : '') +
    `</section>`
  );
}
function passoEquipamentoCpHTML() {
  const pacote = rascunhoCyberpunk.metodo !== 'pacote' && cwPacoteDoPapel();
  const grupos = (L, tipo, nome) =>
    L.map((g, i) =>
      g.length < 2
        ? `<li>${esc(nome(g[0]))}</li>`
        : `<li class="cpesc" role="radiogroup" aria-label="Escolha um">` +
          g
            .map(
              (o, j) =>
                `<button class="chip${(+rascunhoCyberpunk[tipo][i] || 0) === j ? ' on' : ''}" data-a="cwEsc" data-t="${tipo}"` +
                ` data-i="${i}" data-v="${j}" aria-pressed="${(+rascunhoCyberpunk[tipo][i] || 0) === j}">${esc(nome(o))}</button>`
            )
            .join('<span class="mute">ou</span>') +
          `</li>`
    ).join('');
  const cyNome = k => {
    const c = cpCyberDe(k);
    return c ? c[1] + ' (Hum. ' + c[5] + ')' : k;
  };
  const kit = pacote
    ? `<h3>Pacote do ${esc(CPR.PAPEIS[rascunhoCyberpunk.papel].n)}</h3>` +
      `<p class="mute">Vem de graça. Onde houver “ou”, escolha um.</p>` +
      `<ul class="cpkit">${grupos(pacote.kit, 'kit', cwNomeDaOpcao)}<li>Armorjack Leve na cabeça e no corpo (PB 11)</li></ul>\n   ` +
      `<h3 style="margin-top:14px">Cyberware do pacote</h3><ul class="cpkit">${grupos(pacote.cyber, 'cyb', cyNome)}</ul>` +
      `<p class="mute">Humanidade perdida: ${pacote.hum} (já descontada na ficha).</p>`
    : '';
  const compras = comprasHTML(pacote);
  const neuro = (rascunhoCyberpunk.fontes || []).includes('cemk')
    ? `<div class="card cpbox cpneuro"><label class="cpchk">` +
      `<input type="checkbox" data-a="cwNeuro"${rascunhoCyberpunk.neuro !== false ? ' checked' : ''}> <span>` +
      `<b>Instalar Neuroport ${CP_KIT_TAG}` +
      `</b> Grátis na criação e sem perda de Humanidade, como manda o kit. Traz Link Neural, holofone, biomonitor, HUD, dois` +
      ` encaixes de chip e Plugue de Interface. Nos anos 2070, cyberware que não é médico exige Neuroport.</span></label>` +
      `</div>`
    : '';
  return (
    `<h2>Equipamento</h2><p class="mute">` +
    (rascunhoCyberpunk.metodo === 'pacote'
      ? '2.550 eb para armas, armaduras, cyberware e o resto (mais 800 eb só para moda, anotados na ficha).'
      : 'Além do pacote, 500 eb para gastar agora ou guardar.') +
    `</p><p><span class="chip">Sobram <b>${cwSobra()}</b> eb</span></p>${neuro}${kit}${compras}`
  );
}
function cpDesenhaPassoDaCriacao() {
  const el = $('#v-nova'),
    passo = rascunhoCyberpunk.passo,
    papel = CPR.PAPEIS[rascunhoCyberpunk.papel],
    err = cwErroDoPasso(passo);
  const passos =
    `<ol class="cpstep" aria-label="Passos">` +
    CW_PASSOS.map(
      (n, i) =>
        `<li class="${i < passo ? 'feito' : i === passo ? 'agora' : ''}">` +
        (i < passo
          ? `<button data-a="cwIr" data-v="${i}" aria-label="Voltar para ${n}"><b>✓</b><span>${n}</span></button>`
          : `<span class="cpsn"><b>${i + 1}</b><span>${n}</span></span>`) +
        `</li>`
    ).join('') +
    `</ol>`;
  let html = '';
  if (passo === 0) html = passoQuemEVoceHTML(papel);
  if (passo === 1) {
    html = passoAtributosCpHTML();
  }
  if (passo === 2) {
    html = passoPericiasCpHTML();
  }
  if (passo === 3) {
    html = passoFluxovidaHTML(papel);
  }
  if (passo === 4) {
    html = passoEquipamentoCpHTML();
  }
  if (passo === 5) {
    html = passoRevisaoCpHTML(papel);
  }
  const res = resumoLateralHTML(passo, papel);
  el.innerHTML =
    `<div class="cpwz${res ? ' comres' : ''}">${passos}<div class="cpwcorpo"><div>${html}</div>${res}</div></div>` +
    (err ? `<p class="info" role="status" style="margin-top:12px">${esc(err)}</p>` : '') +
    `<div class="nav">` +
    `<button class="btn" data-a="${passo ? 'cwVolta' : 'cancelar'}">${passo ? '← Voltar' : 'Cancelar'}</button>` +
    `<button class="btn pri" data-a="${passo === 5 ? 'cwCria' : 'cwSegue'}"${err ? ' disabled' : ''}` +
    `>${passo === 5 ? 'Criar ficha' : 'Continuar →'}</button></div></div>`;
}
document.addEventListener('change', e => {
  const el = e.target.closest && e.target.closest('#v-nova [data-cw]');
  if (!el || !rascunhoCyberpunk) return;
  const L = el.dataset.cw.split('.');
  let o = rascunhoCyberpunk;
  const k = L.pop();
  if (L[0] === 'espc') {
    rascunhoCyberpunk.espc[k] = el.value;
    return;
  }
  if (L[0] === 'fluxo' && L.length > 1) {
    rascunhoCyberpunk.fluxo[L.slice(1).join('.') + '.' + k] = el.value;
  } else {
    L.forEach(x => (o = o[x]));
    o[k] = el.value;
  }
  cwRedesenhaDepois();
});
/* redesenha o assistente só depois do clique (senão o toque no botão seguinte se perde) e devolve o foco ao campo em que a pessoa estiver */
function cwRedesenhaDepois() {
  cpDepoisDoClique(() => {
    if (!rascunhoCyberpunk || view !== 'nova') return;
    const foco = document.activeElement,
      k = foco && foco.dataset && foco.dataset.cw;
    cpDesenhaCriacao();
    if (k) {
      const n = document.querySelector(`#v-nova [data-cw="${CSS.escape(k)}"]`);
      if (n) n.focus();
    }
  });
}
document.addEventListener('input', e => {
  const el = e.target.closest && e.target.closest('#v-nova input[data-cw=nome],#v-nova input[data-cw=apelido]');
  if (el && rascunhoCyberpunk) rascunhoCyberpunk[el.dataset.cw] = el.value;
});
Object.assign(act, {
  cwSet(botao) {
    const chave = botao.dataset.k,
      valor = botao.dataset.v,
      muda = rascunhoCyberpunk[chave] !== valor;
    if (
      muda &&
      !botao.dataset.ok &&
      (chave === 'papel' || chave === 'metodo') &&
      (rascunhoCyberpunk.rol ||
        Object.keys(rascunhoCyberpunk.per).length ||
        Object.keys(rascunhoCyberpunk.kit).length ||
        Object.keys(rascunhoCyberpunk.cyb).length)
    ) {
      cpConfirma(
        'Trocar ' + (chave === 'papel' ? 'o papel' : 'o jeito de criar') + ' recomeça atributos, perícias e escolhas do pacote. Trocar mesmo?',
        () => act.cwSet({ dataset: { ...botao.dataset, ok: '1' } }),
        'Trocar'
      );
      return;
    }
    rascunhoCyberpunk[chave] = valor;
    /* trocar papel ou método recomeça os atributos; o Pacote Completo começa com 6 em tudo e 7 em INT e REF (62) */
    if (muda && (chave === 'papel' || chave === 'metodo')) {
      rascunhoCyberpunk.at = {};
      rascunhoCyberpunk.rol = null;
      rascunhoCyberpunk.per = {};
      rascunhoCyberpunk.kit = {};
      rascunhoCyberpunk.cyb = {};
      if (rascunhoCyberpunk.metodo === 'pacote') {
        CP_ATRIBUTOS.forEach(q => (rascunhoCyberpunk.at[q] = 6));
        rascunhoCyberpunk.at.int = 7;
        rascunhoCyberpunk.at.ref = 7;
      }
    }
    cpDesenhaCriacao();
  },
  cwRola() {
    if (rascunhoCyberpunk.metodo === 'rato') cwRolaRato();
    else cwRolaEdge();
    cpDesenhaCriacao();
  },
  cwAt(b) {
    const k = b.dataset.k,
      v = (+rascunhoCyberpunk.at[k] || 0) + +b.dataset.v;
    rascunhoCyberpunk.at[k] = Math.max(CPR.REGRAS.atrMin, Math.min(CPR.REGRAS.atrMax, v));
    cpDesenhaCriacao();
  },
  cwPer(botao) {
    const k = botao.dataset.k,
      l = cwLinhaDaPericia(k);
    if (!l || rascunhoCyberpunk.metodo === 'rato') return;
    const v = (+rascunhoCyberpunk.per[k] || 0) + +botao.dataset.v;
    rascunhoCyberpunk.per[k] = Math.max(cwNivelMinimo(l), Math.min(6, v));
    cpDesenhaCriacao();
  },
  cwEsc(botao) {
    const t = botao.dataset.t;
    if (t !== 'kit' && t !== 'cyb') return;
    rascunhoCyberpunk[t][botao.dataset.i] = +botao.dataset.v;
    cpDesenhaCriacao();
  },
  cwCyber() {
    const k = ($('#cwCyber') || {}).value;
    if (cpCyberDe(k)) rascunhoCyberpunk.cyberX.push(k);
    cpDesenhaCriacao();
  },
  cwCyberDel(b) {
    rascunhoCyberpunk.cyberX.splice(+b.dataset.i, 1);
    cpDesenhaCriacao();
  },
  cwFluxo() {
    cwFluxoTudo();
    if (rascunhoCyberpunk.idioma && !cwIdiomas().includes(rascunhoCyberpunk.idioma)) rascunhoCyberpunk.idioma = '';
    cpDesenhaCriacao();
  },
  cwArma() {
    const k = ($('#cwArma') || {}).value;
    if (k) rascunhoCyberpunk.armas.push(k);
    cpDesenhaCriacao();
  },
  cwArmaDel(b) {
    rascunhoCyberpunk.armas.splice(+b.dataset.i, 1);
    cpDesenhaCriacao();
  },
  cwSegue() {
    if (cwErroDoPasso(rascunhoCyberpunk.passo)) return;
    rascunhoCyberpunk.passo++;
    if (rascunhoCyberpunk.passo === 2 && !Object.keys(rascunhoCyberpunk.per).length) cwPericiaIniciativa();
    cpDesenhaCriacao();
    scrollTo(0, 0);
  },
  cwRelKit(b) {
    const T = CPR.REL_CEMK,
      chave = b.dataset.k,
      d = n => Math.floor(Math.random() * n),
      pessoa = t => T[t][d(6)] + ' Papel: ' + T.papel[d(10)] + '. Círculo: ' + T.circulo[d(10)] + '.';
    if (chave === 'amor') {
      rascunhoCyberpunk.fluxo.amor = T.amor[d(6)];
      cpDesenhaCriacao();
      return;
    }
    const n = 1 + d(6),
      q = n === 1 ? 0 : n === 6 ? 2 : 1;
    rascunhoCyberpunk.fluxo[chave] = q
      ? Array.from({ length: q }, () => pessoa(chave)).join(' / ')
      : chave === 'amigo'
        ? 'Nenhum amigo com quem contar.'
        : 'Nenhum inimigo. Ainda.';
    cpDesenhaCriacao();
  },
  cwNeuro() {},
  cwFonte(b) {
    const k = b.dataset.v;
    if (k === 'core' || !CPR.FONTES[k]) return;
    const s = new Set(rascunhoCyberpunk.fontes || ['core']);
    s.has(k) ? s.delete(k) : s.add(k);
    rascunhoCyberpunk.fontes = ['core', ...[...s].filter(z => z !== 'core')];
    rascunhoCyberpunk.armas = rascunhoCyberpunk.armas.filter(a => cpFonteLiberada(rascunhoCyberpunk.fontes, a));
    rascunhoCyberpunk.cyberX = rascunhoCyberpunk.cyberX.filter(a => cpFonteLiberada(rascunhoCyberpunk.fontes, a));
    cpDesenhaCriacao();
  },
  cwNomeAle() {
    const r = L => L[Math.floor(Math.random() * L.length)];
    rascunhoCyberpunk.nome = r(CW_NOMES) + ' ' + r(CW_SOBRE);
    rascunhoCyberpunk.apelido = r(CW_APEL);
    cpDesenhaCriacao();
  },
  cwIr(b) {
    const i = +b.dataset.v;
    if (i >= 0 && i < rascunhoCyberpunk.passo) {
      rascunhoCyberpunk.passo = i;
      cpDesenhaCriacao();
      scrollTo(0, 0);
    }
  },
  cwVolta() {
    rascunhoCyberpunk.passo = Math.max(0, rascunhoCyberpunk.passo - 1);
    cpDesenhaCriacao();
    scrollTo(0, 0);
  },
  cwCria() {
    const f = cpCria(rascunhoCyberpunk);
    fichas[f.id] = f;
    salvaFicha(f);
    cpRascunhoLimpa();
    abreFicha(f.id);
  }
});

/* o que o resto do site usa deste módulo (e os testes) */
export {
  cpDesenhaPassoDaCriacao,
  cpCria,
  cwErroDoPasso,
  cwGasto,
  cwSobra,
  cwPericiaIniciativa,
  cwRolaRato,
  cwRolaEdge,
  cwFluxoTudo,
  cwIdiomas,
  cwKitEsc,
  cwCustoDe,
  cwCusto,
  cwDinheiroInicial
};
