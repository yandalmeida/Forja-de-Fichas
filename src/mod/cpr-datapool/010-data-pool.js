import { inglesDoCp, inglesNaTelaCp } from 'mod/cpr-ingles'; // nomes do livro em inglês, para a busca e embaixo do título
/* ================= DATA POOL: a consulta do Cyberpunk RED =================
   No D&D a consulta é o Tomo das Brasas (estante de livros); no SW5e, o Holocron. No Cyberpunk ela é o Data Pool, a rede
   pública de informação de Night City: um terminal com chiado de monitor velho, diretórios em vez de capítulos e cada verbete
   como um registro. Os verbetes são montados do catálogo (src/catalogos/cpr.js) e das criações da Oficina. */

/* estado da tela: busca, diretório (categoria) e fonte */
const filtroDaConsulta = { q: '', c: '', f: '' };
const CATEGORIAS_DA_CONSULTA = [
  ['papeis', 'Papéis', '🎭'],
  ['pericias', 'Perícias', '🎯'],
  ['armas', 'Armas', '🔫'],
  ['armaduras', 'Armaduras', '🛡'],
  ['cyberware', 'Cyberware', '⚡'],
  ['equip', 'Mercado e equipamento', '🎒'],
  ['net', 'NET: programas e ICE', '👻'],
  ['veiculos', 'Veículos', '🏁'],
  ['inimigos', 'Inimigos', '💀'],
  ['noturno', 'Gerador do Mercado Noturno', '🎲'],
  ['pacotes', 'Pacotes dos papéis', '📦'],
  ['lesoes', 'Lesões críticas', '🗡'],
  ['fluxovida', 'Fluxovida', '🎲'],
  ['regras', 'Regras básicas', '📜']
];
const REGRAS_DA_CONSULTA = [
  ['Testes', 'Role 1d10 e some o atributo e o nível da perícia. Para vencer, o total tem de passar da Dificuldade (DV) ou da rolagem de quem se opõe.'],
  ['10 explode, 1 implode', 'Tirou 10 no d10: role mais um d10 e some. Tirou 1: role mais um d10 e subtraia. Isso só acontece uma vez por teste.'],
  [
    'Pontos de Vida',
    'PV = 10 + 5 × (média de TCO e FVO, arredondada para cima). Com metade dos PV ou menos ' +
      '(arredondado para cima), fica Gravemente Ferido: −2 em todos os testes.'
  ],
  [
    'Mortalmente Ferido',
    'Com 0 PV: −4 em todos os testes e −6 em MOV (mínimo 1). No começo de cada turno, ' +
      'faz a Resistência à Morte: 1d10 abaixo do TCO para continuar vivo; 10 sempre falha, ' +
      'e cada rolagem seguida soma +1.'
  ],
  [
    'Armadura',
    'A armadura tira o seu PB do dano de cada acerto que a atravessa, e o PB cai 1 a cada ' +
      'acerto que passa. Armas brancas tratam o PB pela metade (arredondado para cima). ' +
      'Armaduras pesadas tiram pontos de REF, DES e MOV.'
  ],
  [
    'Lesões críticas',
    'Dois ou mais 6 nos dados de dano: o alvo sofre 5 de dano direto nos PV e uma lesão crítica (no corpo, ou na cabeça se o tiro foi mirado nela).'
  ],
  [
    'Humanidade',
    'Humanidade = EMP × 10. Cada cyberware tira Humanidade, e o EMP atual é a Humanidade dividida por 10. Humanidade abaixo de zero leva à ciberpsicose.'
  ],
  ['Sorte', 'Antes de rolar, gaste pontos de SOR para somar ao teste. Eles voltam no começo de cada sessão.'],
  ['Pontos de Melhoria', 'Subir uma perícia custa o nível novo × 20 PM (o dobro nas perícias ×2). Subir a Habilidade do Papel custa o nível novo × 60 PM.'],
  ['Habilidade do Papel', 'Cada papel tem a sua, que começa no nível 4 e funciona como uma perícia própria do papel.']
];

/* ---------- verbetes (guardados; a Oficina pede para refazer quando cria algo) ---------- */
let verbetesGuardados = null;
function invalidar() {
  verbetesGuardados = null;
}
function poeQuickhacksNaConsulta(catalogo, lista) {
  if (catalogo.QH_REGRA) {
    lista.push({
      c: 'regras',
      src: 'cemk',
      n: 'Quickhacks pelo Neuroport',
      tx: catalogo.QH_REGRA,
      fx: [],
      lista: catalogo.QUICKHACKS.map(q => q[0] + ' (DV' + q[1] + '): ' + q[2])
    });
    lista.push({
      c: 'regras',
      src: 'cemk',
      n: 'Perda e ganho de Humanidade',
      tx: catalogo.HUM_REGRA,
      fx: [],
      lista: [...catalogo.HUM_PERDA.map(([d, t]) => 'Perda ' + d + ': ' + t), ...catalogo.HUM_GANHO.map(([d, t]) => 'Ganho ' + d + ': ' + t)]
    });
    [
      ['amigo', 'Amigos: quem são'],
      ['inimigo', 'Inimigos: quem são'],
      ['papel', 'Amigos e inimigos: papel'],
      ['circulo', 'Amigos e inimigos: círculo'],
      ['amor', 'Amor trágico: o que aconteceu']
    ].forEach(([k, n]) =>
      lista.push({ c: 'fluxovida', src: 'cemk', n, tx: 'Role 1d' + catalogo.REL_CEMK[k].length + ' ou escolha.', lista: catalogo.REL_CEMK[k] })
    );
  }
}
function poePacotesNaConsulta(C, L) {
  Object.entries(C.PACOTES || {}).forEach(([k, pacote]) => {
    const nome = q => (cwLinhaDaPericia(q) || [0, q])[1];
    L.push({
      c: 'pacotes',
      n: C.PAPEIS[k].n + ': pacote inicial',
      tx: 'Ratos de Rua usam os níveis abaixo; Edgerunners dividem 86 pontos entre as mesmas 20 perícias (de 2 a 6). Onde houver “ou”, escolha um.',
      fx: [
        [
          'Perícias',
          Object.entries(pacote.per)
            .map(([q, v]) => nome(q) + ' ' + v)
            .join(', ')
        ],
        ['Armadura', 'Armorjack Leve na cabeça e no corpo'],
        ['Humanidade perdida', String(pacote.hum)]
      ],
      lista: [
        ...pacote.kit.map(g => g.map(cwNomeDaOpcao).join(' ou ')),
        ...pacote.cyber.map(g => g.map(q => (cpCyberDe(q) || [0, q])[1]).join(' ou ') + ' (cyberware)')
      ]
    });
  });
}
function poeCyberwareNaConsulta(C, L) {
  (C.CYBER || []).forEach(y =>
    L.push({
      c: 'cyberware',
      src: (C.SRC || {})[y[0]],
      n: y[1],
      tx: y[7],
      fx: [
        ['Tipo', y[2]],
        ['Instalação', y[3]],
        ['Custo', y[4] + ' eb'],
        ['Humanidade', y[5] + (y[6] ? ' na criação; depois ' + y[6] : '')]
      ]
    })
  );
}
function poeArmadurasNaConsulta(C, L) {
  [
    ['corpo', 'Corpo'],
    ['cabeca', 'Cabeça']
  ].forEach(([q, n]) =>
    C.CRIT[q].forEach((l, i) =>
      L.push({
        c: 'lesoes',
        n: l[0],
        tx: l[1],
        fx: [
          ['Local', n],
          ['2d6', String(i + 2)],
          ['Reparo rápido', l[2] || '—'],
          ['Tratamento', l[3] || '—']
        ]
      })
    )
  );
}
function poeArmasNaConsulta(C, L, nomePericia) {
  C.ARMAS.forEach(arma =>
    L.push({
      c: 'armas',
      src: (C.SRC || {})[arma[0]],
      n: arma[1],
      tx: arma[9] || '',
      fx: [
        ['Dano', arma[2]],
        ...(arma[3] ? [['Munição', arma[3]]] : []),
        ['CDT', String(arma[4])],
        ['Mãos', String(arma[5])],
        ['Ocultável', arma[6] ? 'sim' : 'não'],
        ['Custo', arma[7] + ' eb'],
        ['Perícia', nomePericia(arma[8])]
      ]
    })
  );
}
function verbetesDaConsulta() {
  if (verbetesGuardados) return verbetesGuardados;
  const catalogo = CPR;
  const lista = [];
  const nomePericia = k => (catalogo.PER.find(p => p[0] === k) || [])[1] || '';
  Object.values(catalogo.PAPEIS).forEach(p =>
    lista.push({
      c: 'papeis',
      n: p.n,
      tx: p.tx,
      fx: [
        ['Habilidade do Papel', p.hab],
        ['O que faz', p.habTx]
      ]
    })
  );
  catalogo.PER.forEach(p =>
    lista.push({
      c: 'pericias',
      n: p[1],
      tx: p[6],
      fx: [['Grupo', catalogo.G[p[2]]], ['Atributo', p[3].toUpperCase()], ...(p[4] ? [['Custo', '×2']] : []), ...(p[5] ? [['Básica', 'começa no 2']] : [])]
    })
  );
  poeArmasNaConsulta(catalogo, lista, nomePericia);
  catalogo.ARMAD.forEach(a =>
    lista.push({
      c: 'armaduras',
      n: a[1],
      tx: '',
      fx: [
        ['PB', String(a[2])],
        ['Penalidade', a[3] ? a[3] + ' em REF, DES e MOV' : 'nenhuma'],
        ['Custo', a[4] + ' eb']
      ]
    })
  );
  poeArmadurasNaConsulta(catalogo, lista);
  poeCyberwareNaConsulta(catalogo, lista);
  poePacotesNaConsulta(catalogo, lista);
  catalogo.FLUXO.forEach(t => lista.push({ c: 'fluxovida', n: t[1], tx: 'Role 1d10 ou escolha.', lista: t[3] }));
  Object.entries(catalogo.PAPFLUXO).forEach(([k, T]) =>
    T.forEach(t =>
      lista.push({ c: 'fluxovida', n: catalogo.PAPEIS[k].n + ': ' + t[0], tx: t[1] === 'esc' ? 'Escolha um.' : 'Role 1' + t[1] + ' ou escolha.', lista: t[2] })
    )
  );
  REGRAS_DA_CONSULTA.forEach(([n, tx]) => lista.push({ c: 'regras', n, tx, fx: [] }));
  /* equipamento: tudo o que o Mercado Noturno vende (com a categoria) e os itens do kit de missão que não estão nele */
  const categoria = k => ((catalogo.MERCADO_CAT || []).find(c => c[0] === k) || [k, k])[1];
  const noMercado = new Set();
  (catalogo.MERCADO || []).forEach(m => {
    noMercado.add(tiraAcentos(m[1]));
    lista.push({
      c: 'equip',
      src: (catalogo.SRC || {})[m[0]],
      n: m[1],
      tx: m[4] || '',
      fx: [
        ['Categoria', categoria(m[3])],
        ['Preço no Mercado Noturno', m[2] + ' eb']
      ]
    });
  });
  (catalogo.ITENS0 || [])
    .filter(i => !noMercado.has(tiraAcentos(i[1])))
    .forEach(i => lista.push({ c: 'equip', src: 'cemk', n: i[1], tx: i[3], fx: [['Custo', i[2] + ' eb']] }));
  netrunning(catalogo, lista);
  veiculos(catalogo, lista);
  inimigos(lista);
  poeQuickhacksNaConsulta(catalogo, lista);
  /* número de registro fixo, para dar cara de banco de dados */
  lista.forEach((e, i) => (e.reg = 'REG-' + String(i + 1).padStart(4, '0')));
  verbetesGuardados = lista;
  return lista;
}

/* ---------- diretórios da NET, dos veículos e dos inimigos ---------- */
const TIPO_DE_PROGRAMA = {
  booster: 'Programa: reforço',
  defensor: 'Programa: defesa',
  ataque_prog: 'Programa de ataque (contra programas)',
  ataque_pes: 'Programa de ataque (contra netrunners)',
  bice_pes: 'Black ICE (contra netrunners)',
  bice_prog: 'Black ICE (contra programas)'
};
function netrunning(catalogo, lista) {
  (catalogo.PROGS || []).forEach(programa => {
    const ehIce = /^bice/.test(programa[2]);
    lista.push({
      c: 'net',
      n: programa[1],
      tx: programa[6],
      fx: [
        ['Tipo', TIPO_DE_PROGRAMA[programa[2]] || programa[2]],
        ['ATK', String(programa[3])],
        ['DEF', String(programa[4])],
        ['REZ', String(programa[5])],
        ...(ehIce
          ? [
              ['PER', String(programa[9])],
              ['VEL', String(programa[10])]
            ]
          : []),
        ...(programa[8] ? [['Dano', programa[8]]] : []),
        ['Custo', programa[7] + ' eb']
      ]
    });
  });
  (catalogo.HW || []).forEach(h =>
    lista.push({
      c: 'net',
      n: h[1],
      tx: h[4],
      fx: [
        ['Tipo', 'Hardware do cyberdeck'],
        ['Encaixes', String(h[2])],
        ['Custo', h[3] + ' eb']
      ]
    })
  );
  (catalogo.DEMONIOS || []).forEach(d =>
    lista.push({
      c: 'net',
      n: d[1],
      tx: 'Demônio: programa que vigia a arquitetura e controla os nós dela (câmeras, torretas, portas) no lugar do netrunner.',
      fx: [
        ['Tipo', 'Demônio'],
        ['REZ', String(d[2])],
        ['Interface', String(d[3])],
        ['Ações na NET', String(d[4])],
        ['Valor de combate', String(d[5])]
      ]
    })
  );
  (catalogo.QUICKHACKS || []).forEach(q =>
    lista.push({
      c: 'net',
      src: 'cemk',
      n: q[0],
      tx: q[2],
      fx: [
        ['Tipo', 'Quickhack pelo Neuroport'],
        ['DV', String(q[1])]
      ]
    })
  );
}
const TIPO_DE_VEICULO = { terra: 'Terrestre', mar: 'Aquático', ar: 'Aéreo' };
const ONDE_VALE = {
  todos: 'qualquer veículo',
  sem_peq: 'qualquer um, menos moto, jet ski e girocóptero',
  terramar: 'terrestres e aquáticos',
  terra: 'terrestres',
  terramar_sem_moto: 'terrestres e aquáticos, menos motos',
  motos: 'motos',
  carros: 'carros',
  aloj: 'com espaço para morar (aerozepelim, AV-4, lancha com cabine, carros, iate)'
};
function veiculos(catalogo, lista) {
  (catalogo.VEICULOS || []).forEach(v =>
    lista.push({
      c: 'veiculos',
      n: v[1],
      tx: v[8] || '',
      fx: [
        ['Tipo', TIPO_DE_VEICULO[v[2]] || v[2]],
        ['PDE', String(v[3])],
        ['Lugares', String(v[4])],
        ['MOV em combate', String(v[5])],
        ['Velocidade', v[6]],
        ['Custo', v[7].toLocaleString('pt-BR') + ' eb']
      ]
    })
  );
  (catalogo.UPGRADES || []).forEach(u =>
    lista.push({
      c: 'veiculos',
      n: u[1],
      tx: u[4],
      fx: [
        ['Tipo', 'Melhoria do Nômade (Família)'],
        ['Nível mínimo da Habilidade Moto', String(u[2])],
        ['Vale para', ONDE_VALE[u[3]] || u[3]],
        ...(u[5] ? [['Repete', 'sim']] : [])
      ]
    })
  );
  if ((catalogo.MANOBRAS || []).length)
    lista.push({
      c: 'veiculos',
      n: 'Manobras',
      tx: 'Dirigir em situação de risco pede um teste da perícia de direção do veículo contra a DV da manobra.',
      fx: [],
      lista: catalogo.MANOBRAS.map(([n, dv]) => n + ': DV ' + dv)
    });
}
/* inimigos criados pela Forja no formato do livro (ferramentas/cpr/inimigos_forja.json) */
const ETIQUETA_DA_FORJA =
  `<span class="cpforja" style="display:inline-block;vertical-align:middle;font:800 12px/1` +
  ` var(--ff);letter-spacing:.06em;padding:3px 6px;border-radius:5px;background:var(--sup);color:#111;margin-left:4px" ` +
  `title="Criado pela Forja no formato do livro, não é do livro oficial">FORJA</span>`;
const NIVEL_DE_INIMIGO = { capanga: 'Capanga', tenente: 'Tenente', mini: 'Mini-chefe', chefe: 'Chefe' };
function inimigos(L) {
  (window.CPR_INI || []).forEach(inimigo => {
    const at = inimigo.at || {};
    L.push({
      c: 'inimigos',
      src: inimigo.hb ? 'oficina' : inimigo.forja ? 'forja' : undefined,
      n: inimigo.n,
      tx: inimigo.nota || '',
      fx: [
        ['Nível', NIVEL_DE_INIMIGO[inimigo.nivel] || inimigo.nivel || '—'],
        ['PV', String(inimigo.pv)],
        ['PB', inimigo.pb ? inimigo.pb.cab + ' cabeça · ' + inimigo.pb.corpo + ' corpo' : '—'],
        ['REF · MOV · Evasão', [at.ref, at.mov, inimigo.esq].map(x => (x == null ? '—' : x)).join(' · ')]
      ],
      lista: [...(inimigo.armas || []).map(a => a.n + ' (' + a.dano + ')'), ...(inimigo.cyber || []), ...(inimigo.equip || [])]
    });
  });
}

/* ---------- Gerador do Mercado Noturno (tabelas do livro) ----------
   1d6 duas vezes, sem repetir: as duas categorias do mercado de hoje. Para cada uma, 1d10 tipos de artigo, cada um de um d100
   na coluna da categoria, sem repetir a linha. */
let mercadoSorteado = null;
const rolarDado = lados => 1 + Math.floor(Math.random() * lados);
function sortearMercado() {
  const catalogo = CPR;
  const categorias = [];
  while (categorias.length < 2) {
    const d6 = rolarDado(6);
    if (!categorias.some(c => c.d6 === d6)) categorias.push({ d6, coluna: d6 - 1 });
  }
  return categorias.map(({ d6, coluna }) => {
    const quantos = rolarDado(10);
    const linhas = [];
    while (linhas.length < quantos) {
      const d100 = rolarDado(100);
      const linha = d100 <= 5 ? 0 : Math.min(19, Math.ceil(d100 / 5) - 1);
      if (!linhas.some(l => l.linha === linha)) linhas.push({ d100, linha });
    }
    linhas.sort((a, b) => a.linha - b.linha);
    const [, nome, descricao] = catalogo.NOTURNO_CAT[coluna];
    return { d6, quantos, nome, descricao, itens: linhas.map(l => ({ d100: l.d100, n: catalogo.NOTURNO[l.linha][coluna] })) };
  });
}
function geradorHTML() {
  const catalogo = CPR;
  if (!catalogo.NOTURNO) return '<p class="dp-vazio">As tabelas do gerador não chegaram. Recarregue a página.</p>';
  const resultado = mercadoSorteado
    ? mercadoSorteado
        .map(
          cat =>
            `<article class="card cptv">` +
            `<div class="dp-barra"><span>1d6 = ${cat.d6}</span>` +
            `<span>${cat.quantos} tipo${cat.quantos > 1 ? 's' : ''} (1d10)</span></div><h3>${esc(cat.nome)}</h3>` +
            `<p>${esc(cat.descricao)}</p><ol>` +
            cat.itens.map(item => `<li>${esc(item.n)} <small class="mute">(d100: ${item.d100})</small></li>`).join('') +
            `</ol></article>`
        )
        .join('')
    : '';
  return (
    `<div class="dp-gerador"><p class="dp-n">&gt; mercado noturno: o que abriu hoje</p>` +
    `<p class="dp-sub" style="margin-top:0">Sorteia as duas categorias do mercado (1d6 duas vezes) e, em cada uma, quantos` +
    ` tipos de artigo há (1d10) e quais são (d100 na tabela do livro). Não é o estoque inteiro: é o que chama a atenção nas` +
    ` bancas. Os preços valem no Mercado Noturno da ficha.</p>` +
    `<button class="btn pri" data-a="cptSorteia">🎲 Sortear o mercado de hoje</button>` +
    `<div class="cptl" style="margin-top:12px">${resultado}</div>` +
    `<p class="mute" style="font-size:13.5px">${esc(catalogo.NOTURNO_MEIANOITE || '')}</p></div>`
  );
}

/* ---------- desenho ---------- */
function filtrados() {
  const busca = tiraAcentos(filtroDaConsulta.q.trim());
  return verbetesDaConsulta().filter(
    e =>
      (!filtroDaConsulta.c || e.c === filtroDaConsulta.c) &&
      (!filtroDaConsulta.f || (filtroDaConsulta.f === 'cemk' ? e.src === 'cemk' : e.src !== 'cemk')) &&
      (!busca || tiraAcentos([e.n, inglesDoCp(e.n), e.tx, ...(e.fx || []).flat(), ...(e.lista || [])].join(' ')).includes(busca))
  );
}
/* ---------- página de um registro, favoritos e "copiar link" (como no Tomo das Brasas e no Holocron) ----------
   Cada registro tem endereço próprio: #tomo/<diretório>/<nome>. Os favoritos ficam neste aparelho. */
const CHAVE_FAVORITOS = 'forja.datapool.fav';
const chaveDe = e => e.c + '/' + e.n;
const enderecoDe = e => '#tomo/' + e.c + '/' + encodeURIComponent(e.n);
function favoritos() {
  try {
    const L = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || '[]');
    return Array.isArray(L) ? L : [];
  } catch (e) {
    return [];
  }
}
function gravaFavoritos(L) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(L.slice(0, 60)));
  } catch (e) {
    /* sem espaço no aparelho: o favorito vale só até recarregar */
  }
}
const ehFavorito = chave => favoritos().includes(chave);
function botaoFavorito(e) {
  const marcado = ehFavorito(chaveDe(e));
  return (
    `<button class="btn sm" data-a="cptFav" data-k="${esc(chaveDe(e))}"` + ` aria-pressed="${marcado}">${marcado ? '★ Nos favoritos' : '⭐ Favoritar'}</button>`
  );
}
/* o registro pedido no endereço (#tomo/papeis/Solo), ou null */
function verbeteDaRota() {
  const resto = location.hash.replace(/^#tomo\/?/, '');
  const barra = resto.indexOf('/');
  if (!resto || barra < 0) return null;
  const diretorio = resto.slice(0, barra);
  let nome = resto.slice(barra + 1);
  try {
    nome = decodeURIComponent(nome);
  } catch (e) {
    /* endereço mal formado: usa como veio */
  }
  return verbetesDaConsulta().find(e => e.c === diretorio && e.n === nome) || null;
}
function favoritosHTML() {
  const L = verbetesDaConsulta();
  const lista = favoritos()
    .map(chave => L.find(e => chaveDe(e) === chave))
    .filter(Boolean);
  if (!lista.length) return '';
  return (
    `<div class="dp-fav"><h2 class="dp-h">&gt; favoritos</h2><ul class="dp-dicas">` +
    lista.map(e => `<li><a href="${enderecoDe(e)}">${esc(e.n)}</a> <small>/${esc(e.c)}</small></li>`).join('') +
    `</ul></div>`
  );
}

function registroHTML(e, aberto) {
  const ingles = e.src === 'forja' ? '' : inglesNaTelaCp(e.n);
  const campos = (e.fx || []).length ? `<dl>${e.fx.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : '';
  const lista = e.lista ? `<ol>${e.lista.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '';
  const titulo = aberto ? esc(e.n) : `<a class="dp-reg" href="${enderecoDe(e)}">${esc(e.n)}</a>`;
  const acoes = aberto
    ? `<div class="row" style="gap:8px;margin-top:10px">${botaoFavorito(e)}<button class="btn sm" data-a="cptLink">🔗 Copiar link</button></div>`
    : '';
  return (
    `<article class="card cptv"><div class="dp-barra"><span>${e.reg}</span><span>/${esc(e.c)}</span></div>` +
    `<h3>${titulo}${e.src === 'cemk' ? ' ' + CP_KIT_TAG : ''}${e.src === 'forja' ? ' ' + ETIQUETA_DA_FORJA : ''}` +
    `</h3>${ingles ? `<p class="mute" lang="en" style="font-size:13.5px;margin-top:-4px;margin-bottom:6px"><i>${esc(ingles)}</i></p>` : ''}` +
    `${e.tx ? `<p>${esc(e.tx)}</p>` : ''}${campos}${lista}${acoes}</article>`
  );
}
/* registro em destaque: muda uma vez por dia */
function destaqueDoDia(L) {
  const dia = Math.floor(Date.now() / 86400000);
  const bons = L.filter(e => e.tx && e.tx.length > 60);
  return bons[(dia * 7919) % bons.length] || L[0];
}
function inicioHTML(L) {
  const destaque = destaqueDoDia(L);
  return (
    `<div class="dp-inicio"><section><h2 class="dp-h">&gt; registro em destaque</h2>${registroHTML(destaque)}</section>` +
    `<section>${favoritosHTML()}<h2 class="dp-h">&gt; como consultar</h2><ul class="dp-dicas">` +
    `<li>Escreva na linha de comando: nome, perícia, dano, parte do texto. A busca ignora acento.</li>` +
    `<li>Toque num diretório para ver só aquele assunto; toque de novo para voltar.</li>` +
    `<li>As criações da sua Oficina entram aqui também, junto do livro.</li>` +
    `<li>Tudo o que o Mercado Noturno vende está em /equip; o preço é o mesmo da loja.</li>` +
    `<li>Toque no nome de um registro para abrir a página dele: ali dá para favoritar e copiar o link.</li></ul></section>` +
    `</div>`
  );
}
function cpTomo() {
  const el = $('#v-tomo');
  if (!el) return;
  const lista = verbetesDaConsulta();
  const achados = filtrados();
  const conta = c => (c === 'noturno' ? (CPR.NOTURNO || []).length : lista.filter(e => e.c === c).length);
  const diretorios = CATEGORIAS_DA_CONSULTA.map(
    ([k, n, ic]) =>
      `<button class="dp-dir${filtroDaConsulta.c === k ? ' on' : ''}" data-a="cptCat"` +
      ` data-v="${filtroDaConsulta.c === k ? '' : k}" aria-pressed="${filtroDaConsulta.c === k}">` +
      `<span class="dp-ic" aria-hidden="true">${ic}</span><b>${n}</b>` +
      `<small>/${k} · ${conta(k)} ${k === 'noturno' ? 'linhas' : 'reg.'}</small></button>`
  ).join('');
  const fontes = [['', 'Todas as fontes'], ...Object.entries(CPR.FONTES)]
    .map(([k, n]) => `<button class="chip${filtroDaConsulta.f === k ? ' on' : ''}" data-a="cptFonte" data-v="${k}">${n}</button>`)
    .join('');
  const emInicio = !filtroDaConsulta.c && !filtroDaConsulta.q.trim() && !filtroDaConsulta.f;
  const aberto = verbeteDaRota();
  const resultado = aberto
    ? `<p class="dp-n"><a href="#tomo">&lt; voltar ao Data Pool</a></p>${registroHTML(aberto, true)}`
    : filtroDaConsulta.c === 'noturno' && !filtroDaConsulta.q.trim()
      ? geradorHTML()
      : emInicio
        ? inicioHTML(lista)
        : `<p class="dp-n" id="cptn">&gt; ${achados.length}` +
          ` ${achados.length === 1 ? 'registro' : 'registros'}${filtroDaConsulta.c ? ' em /' + filtroDaConsulta.c : ''}` +
          (filtroDaConsulta.q.trim() ? ' para “' + esc(filtroDaConsulta.q.trim()) + '”' : '') +
          `</p><div class="cptl">` +
          (achados.map(registroHTML).join('') || '<p class="dp-vazio">Nada no Data Pool com isso. Tente outra palavra.</p>') +
          `</div>`;
  el.innerHTML =
    `<div class="dp"><header class="dp-top">` +
    `<div><p class="dp-boot">NCDP://data-pool.nightcity · conexão anônima · ${lista.length} registros</p>` +
    `<h1 class="dp-tit" data-t="DATA POOL">DATA POOL</h1>` +
    `<p class="dp-sub">A rede pública de Night City: papéis, perícias, equipamento e regras que a ficha usa.</p></div>` +
    `<a class="btn" href="#inicio">← Início</a></header><label class="dp-cmd"><span aria-hidden="true">&gt;</span>` +
    `<input type="search" id="cptq" value="${esc(filtroDaConsulta.q)}" placeholder="buscar netrunner, fuzil, humanidade…"` +
    ` aria-label="Buscar no Data Pool" autocomplete="off" spellcheck="false"></label>` +
    `<nav class="dp-dirs" aria-label="Diretórios do Data Pool">${diretorios}</nav>` +
    `<div class="chips dp-fontes">${fontes}</div>${resultado}</div>`;
  const busca = $('#cptq');
  busca.oninput = () => {
    filtroDaConsulta.q = busca.value;
    const posicao = busca.selectionStart;
    cpTomo();
    const nova = $('#cptq');
    nova.focus();
    try {
      nova.setSelectionRange(posicao, posicao);
    } catch (e) {}
  };
}

Object.assign(act, {
  cptCat(botao) {
    filtroDaConsulta.c = botao.dataset.v;
    cpTomo();
    scrollTo(0, 0);
  },
  cptSorteia() {
    mercadoSorteado = sortearMercado();
    cpTomo();
  },
  cptFav(botao) {
    const chave = botao.dataset.k;
    const L = favoritos();
    const i = L.indexOf(chave);
    if (i < 0) L.unshift(chave);
    else L.splice(i, 1);
    gravaFavoritos(L);
    botao.setAttribute('aria-pressed', String(i < 0));
    botao.textContent = i < 0 ? '★ Nos favoritos' : '⭐ Favoritar';
  },
  cptLink() {
    const url = location.href;
    const avisa = () => mostraRolagem({ label: 'Link copiado', total: '🔗', det: 'Quem abrir vai direto a este registro do Data Pool.' });
    try {
      navigator.clipboard.writeText(url).then(avisa, () => mostraRolagem({ label: 'Link do registro', total: '🔗', det: esc(url) }));
    } catch (e) {
      mostraRolagem({ label: 'Link do registro', total: '🔗', det: esc(url) });
    }
  },
  cptFonte(botao) {
    filtroDaConsulta.f = botao.dataset.v || '';
    cpTomo();
  }
});

/* estilo do terminal: vem com o módulo (a página principal fica menor) */
{
  const estilo = document.createElement('style');
  estilo.textContent =
    `/* ================= Data Pool: a consulta do Cyberpunk como um terminal de Night City ================= */
.dp{position:relative;margin:14px` +
    ` 0 40px;padding:22px clamp(14px,3vw,30px) 28px;border:1px solid rgba(0,229,255,.28);border-radius:16px;overflow:hidden;
 background:radial-gradient(120%` +
    ` 80% at 50% 0%,rgba(0,229,255,.08),transparent 60%),linear-gradient(180deg,#070b12,#05070b);
 box-shadow:0 0 0 1px rgba(0,229,255,.06)` +
    ` inset,0 0 50px rgba(0,229,255,.08);animation:dpLiga .5s ease-out}
/* linhas de monitor velho por cima de tudo */
.dp::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035)` +
    ` 0 1px,transparent 1px 3px);mix-blend-mode:overlay}
@keyframes dpLiga{0%{opacity:0;filter:brightness(2) saturate(0)}30%{opacity:1}45%{opacity:.6}60%{opacity:1;filter:none}}
.dp-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}
.dp-boot{margin:0` +
    ` 0 6px;font:600 12px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;color:#00ffaa;letter-spacing:.04em;opacity:.85}
.dp-boot::after{content:'_';animation:dpCursor` +
    ` 1s steps(1) infinite}
@keyframes dpCursor{50%{opacity:0}}
.dp-tit{position:relative;margin:0;font:900 clamp(34px,7vw,64px)/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;color:#e9fbff;
` +
    ` text-shadow:0 0 18px rgba(0,229,255,.55)}
.dp-tit::before,.dp-tit::after{content:attr(data-t);position:absolute;left:0;top:0;width:100%;overflow:hidden}
.dp-tit::before{color:#ff3355;transform:translate(2px,0);clip-path:inset(0` +
    ` 0 62% 0);animation:dpGlitch 4.2s infinite steps(1)}
.dp-tit::after{color:#00e5ff;transform:translate(-2px,0);clip-path:inset(58% 0` +
    ` 0 0);animation:dpGlitch 3.1s infinite steps(1) reverse}
@keyframes dpGlitch{0%,86%,100%{transform:none;opacity:0}88%{transform:translate(3px,-1px);opacity:.9}92%{transform:translate(-3px,1px);opacity:.8}96%{transform:translate(1px,0);opacity:.6}}
.dp-sub{margin:8px` +
    ` 0 0;color:var(--mute);max-width:62ch}
.dp-cmd{display:flex;align-items:center;gap:10px;margin:18px 0 14px;padding:4px 14px;border:1px` +
    ` solid rgba(0,229,255,.4);border-radius:10px;background:rgba(0,0,0,.45);
 box-shadow:0 0 16px rgba(0,229,255,.12) inset}
.dp-cmd span{font:800` +
    ` 20px ui-monospace,monospace;color:#00ffaa}
.dp-cmd input{flex:1;border:0;background:transparent;box-shadow:none;font:500 16px ui-monospace,SFMono-Regular,Menlo,monospace;color:#e9fbff;padding:10px` +
    ` 0;min-height:44px}
.dp-cmd input:focus{outline:none}.dp-cmd:focus-within{border-color:#00e5ff;box-shadow:0 0 0 2px rgba(0,229,255,.25),0` +
    ` 0 16px rgba(0,229,255,.18) inset}
.dp-dirs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,180px),1fr));gap:8px}
.dp-dir{position:relative;display:grid;grid-template-columns:auto` +
    ` 1fr;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;
 padding:10px 12px;border:1px solid rgba(0,229,255,.2);border-radius:10px;background:rgba(10,18,26,.8);color:var(--ink);cursor:pointer;min-height:56px;
` +
    ` clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.dp-dir .dp-ic{grid-row:1/3;font-size:20px;color:#00e5ff}.dp-dir` +
    ` b{font-size:14.5px}
.dp-dir small{font:12px ui-monospace,monospace;color:var(--mute)}
.dp-dir:hover{border-color:#00e5ff;background:rgba(0,229,255,.08)}
.dp-dir.on{border-color:#ff3355;background:rgba(255,51,85,.12);box-shadow:0` +
    ` 0 14px rgba(255,51,85,.25)}.dp-dir.on .dp-ic{color:#ff3355}
.dp-fontes{margin:12px 0 6px}
.dp-n{margin:14px 0 10px;font:600 13px ui-monospace,monospace;color:#00ffaa}
.dp-h{margin:16px` +
    ` 0 8px;font:700 13px ui-monospace,monospace;color:#00ffaa;letter-spacing:.04em;text-transform:lowercase}
.dp-inicio{display:grid;grid-template-columns:minmax(0,1.3fr)` +
    ` minmax(0,1fr);gap:18px}
@media (max-width:760px){.dp-inicio{grid-template-columns:1fr}}
.dp-dicas{margin:0;padding-left:20px;display:grid;gap:6px;color:var(--mute);font-size:14.5px}
.dp-vazio{grid-column:1/-1;color:var(--mute);font-family:ui-monospace,monospace}
/*` +
    ` cada verbete é um registro: barra de título com o número e o diretório */
.dp .cptv{padding:0 0 12px;border:1px solid rgba(0,229,255,.22);background:rgba(8,13,20,.92);border-radius:10px;overflow:hidden}
.dp` +
    ` .cptv>*:not(.dp-barra){margin-left:14px;margin-right:14px}
.dp-barra{display:flex;justify-content:space-between;gap:8px;padding:5px` +
    ` 10px;margin-bottom:10px;font:600 12px ui-monospace,monospace;letter-spacing:.06em;
 color:#06070b;background:linear-gradient(90deg,#00e5ff,#00b8d4)}
.dp-fav` +
    ` a,.dp-n a{color:#00e5ff}.dp .cptv h3{color:#e9fbff}.dp .cptv h3 a.dp-reg{color:inherit;text-decoration:none}.dp .cptv h3 a.dp-reg:hover{color:#00e5ff;text-decoration:underline}.dp` +
    ` .cptv dt{color:#00e5ff;opacity:.8}
@media (prefers-reduced-motion:reduce){.dp,.dp-tit::before,.dp-tit::after,.dp-boot::after{animation:none}.dp-tit::before,.dp-tit::after{display:none}}`;
  document.head.appendChild(estilo);
}

/* o que o resto do site usa deste módulo */
export { cpTomo, verbetesDaConsulta, invalidar, filtroDaConsulta };
