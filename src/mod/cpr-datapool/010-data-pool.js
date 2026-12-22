/* ================= DATA POOL: a consulta do Cyberpunk RED =================
   No D&D a consulta é o Tomo das Brasas (estante de livros); no SW5e, o Holocron. No Cyberpunk ela é o Data Pool, a rede
   pública de informação de Night City: um terminal com chiado de monitor velho, diretórios em vez de capítulos e cada verbete
   como um registro. Os verbetes são montados do catálogo (src/catalogos/cpr.js) e das criações da Oficina. */

/* estado da tela: busca, diretório (categoria) e fonte */
const CPT = { q: '', c: '', f: '' };
const CPT_CAT = [
  ['papeis', 'Papéis', '🎭'],
  ['pericias', 'Perícias', '🎯'],
  ['armas', 'Armas', '🔫'],
  ['armaduras', 'Armaduras', '🛡'],
  ['cyberware', 'Cyberware', '⚡'],
  ['equip', 'Equipamentos', '🎒'],
  ['pacotes', 'Pacotes dos papéis', '📦'],
  ['lesoes', 'Lesões críticas', '🗡'],
  ['fluxovida', 'Fluxovida', '🎲'],
  ['regras', 'Regras básicas', '📜']
];
const CPT_REGRAS = [
  ['Testes', 'Role 1d10 e some o atributo e o nível da perícia. Para vencer, o total tem de passar da Dificuldade (DV) ou da rolagem de quem se opõe.'],
  ['10 explode, 1 implode', 'Tirou 10 no d10: role mais um d10 e some. Tirou 1: role mais um d10 e subtraia. Isso só acontece uma vez por teste.'],
  [
    'Pontos de Vida',
    'PV = 10 + 5 × (média de TCO e FVO, arredondada para cima). Com metade dos PV ou menos (arredondado para cima), fica Gravemente Ferido: −2 em todos os testes.'
  ],
  [
    'Mortalmente Ferido',
    'Com 0 PV: −4 em todos os testes e −6 em MOV (mínimo 1). No começo de cada turno, faz a Resistência à Morte: 1d10 abaixo do TCO para continuar vivo; 10 sempre falha, e cada rolagem seguida soma +1.'
  ],
  [
    'Armadura',
    'A armadura tira o seu PB do dano de cada acerto que a atravessa, e o PB cai 1 a cada acerto que passa. Armas brancas tratam o PB pela metade (arredondado para cima). Armaduras pesadas tiram pontos de REF, DES e MOV.'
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
function cptVerbetes() {
  if (verbetesGuardados) return verbetesGuardados;
  const C = CPR;
  const L = [];
  const nomePericia = k => (C.PER.find(p => p[0] === k) || [])[1] || '';
  Object.values(C.PAPEIS).forEach(p =>
    L.push({
      c: 'papeis',
      n: p.n,
      tx: p.tx,
      fx: [
        ['Habilidade do Papel', p.hab],
        ['O que faz', p.habTx]
      ]
    })
  );
  C.PER.forEach(p =>
    L.push({
      c: 'pericias',
      n: p[1],
      tx: p[6],
      fx: [['Grupo', C.G[p[2]]], ['Atributo', p[3].toUpperCase()], ...(p[4] ? [['Custo', '×2']] : []), ...(p[5] ? [['Básica', 'começa no 2']] : [])]
    })
  );
  C.ARMAS.forEach(a =>
    L.push({
      c: 'armas',
      src: (C.SRC || {})[a[0]],
      n: a[1],
      tx: a[9] || '',
      fx: [
        ['Dano', a[2]],
        ...(a[3] ? [['Munição', a[3]]] : []),
        ['CDT', String(a[4])],
        ['Mãos', String(a[5])],
        ['Ocultável', a[6] ? 'sim' : 'não'],
        ['Custo', a[7] + ' eb'],
        ['Perícia', nomePericia(a[8])]
      ]
    })
  );
  C.ARMAD.forEach(a =>
    L.push({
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
  Object.entries(C.PACOTES || {}).forEach(([k, P]) => {
    const nm = q => (cwLinha(q) || [0, q])[1];
    L.push({
      c: 'pacotes',
      n: C.PAPEIS[k].n + ': pacote inicial',
      tx: 'Ratos de Rua usam os níveis abaixo; Edgerunners dividem 86 pontos entre as mesmas 20 perícias (de 2 a 6). Onde houver “ou”, escolha um.',
      fx: [
        [
          'Perícias',
          Object.entries(P.per)
            .map(([q, v]) => nm(q) + ' ' + v)
            .join(', ')
        ],
        ['Armadura', 'Armorjack Leve na cabeça e no corpo'],
        ['Humanidade perdida', String(P.hum)]
      ],
      lista: [...P.kit.map(g => g.map(cwOpcNome).join(' ou ')), ...P.cyber.map(g => g.map(q => (cpCyberDe(q) || [0, q])[1]).join(' ou ') + ' (cyberware)')]
    });
  });
  C.FLUXO.forEach(t => L.push({ c: 'fluxovida', n: t[1], tx: 'Role 1d10 ou escolha.', lista: t[3] }));
  Object.entries(C.PAPFLUXO).forEach(([k, T]) =>
    T.forEach(t =>
      L.push({ c: 'fluxovida', n: C.PAPEIS[k].n + ': ' + t[0], tx: t[1] === 'esc' ? 'Escolha um.' : 'Role 1' + t[1] + ' ou escolha.', lista: t[2] })
    )
  );
  CPT_REGRAS.forEach(([n, tx]) => L.push({ c: 'regras', n, tx, fx: [] }));
  (C.ITENS0 || []).forEach(i => L.push({ c: 'equip', src: 'cemk', n: i[1], tx: i[3], fx: [['Custo', i[2] + ' eb']] }));
  if (C.QH_REGRA) {
    L.push({
      c: 'regras',
      src: 'cemk',
      n: 'Quickhacks pelo Neuroport',
      tx: C.QH_REGRA,
      fx: [],
      lista: C.QUICKHACKS.map(q => q[0] + ' (DV' + q[1] + '): ' + q[2])
    });
    L.push({
      c: 'regras',
      src: 'cemk',
      n: 'Perda e ganho de Humanidade',
      tx: C.HUM_REGRA,
      fx: [],
      lista: [...C.HUM_PERDA.map(([d, t]) => 'Perda ' + d + ': ' + t), ...C.HUM_GANHO.map(([d, t]) => 'Ganho ' + d + ': ' + t)]
    });
    [
      ['amigo', 'Amigos: quem são'],
      ['inimigo', 'Inimigos: quem são'],
      ['papel', 'Amigos e inimigos: papel'],
      ['circulo', 'Amigos e inimigos: círculo'],
      ['amor', 'Amor trágico: o que aconteceu']
    ].forEach(([k, n]) => L.push({ c: 'fluxovida', src: 'cemk', n, tx: 'Role 1d' + C.REL_CEMK[k].length + ' ou escolha.', lista: C.REL_CEMK[k] }));
  }
  /* número de registro fixo, para dar cara de banco de dados */
  L.forEach((e, i) => (e.reg = 'REG-' + String(i + 1).padStart(4, '0')));
  verbetesGuardados = L;
  return L;
}

/* ---------- desenho ---------- */
function filtrados() {
  const q = semAc(CPT.q.trim());
  return cptVerbetes().filter(
    e =>
      (!CPT.c || e.c === CPT.c) &&
      (!CPT.f || (CPT.f === 'cemk' ? e.src === 'cemk' : e.src !== 'cemk')) &&
      (!q || semAc([e.n, e.tx, ...(e.fx || []).flat(), ...(e.lista || [])].join(' ')).includes(q))
  );
}
function registroHTML(e) {
  const campos = (e.fx || []).length ? `<dl>${e.fx.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : '';
  const lista = e.lista ? `<ol>${e.lista.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '';
  return (
    `<article class="card cptv"><div class="dp-barra"><span>${e.reg}</span><span>/${esc(e.c)}</span></div>` +
    `<h3>${esc(e.n)}${e.src === 'cemk' ? ' ' + CP_KIT_TAG : ''}</h3>${e.tx ? `<p>${esc(e.tx)}</p>` : ''}${campos}${lista}</article>`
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
    '<section><h2 class="dp-h">&gt; como consultar</h2><ul class="dp-dicas">' +
    '<li>Escreva na linha de comando: nome, perícia, dano, parte do texto. A busca ignora acento.</li>' +
    '<li>Toque num diretório para ver só aquele assunto; toque de novo para voltar.</li>' +
    '<li>As criações da sua Oficina entram aqui também, junto do livro.</li></ul></section></div>'
  );
}
function cpTomo() {
  const el = $('#v-tomo');
  if (!el) return;
  const L = cptVerbetes();
  const l = filtrados();
  const conta = c => L.filter(e => e.c === c).length;
  const diretorios = CPT_CAT.map(
    ([k, n, ic]) =>
      `<button class="dp-dir${CPT.c === k ? ' on' : ''}" data-a="cptCat" data-v="${CPT.c === k ? '' : k}" aria-pressed="${CPT.c === k}">` +
      `<span class="dp-ic" aria-hidden="true">${ic}</span><b>${n}</b><small>/${k} · ${conta(k)} reg.</small></button>`
  ).join('');
  const fontes = [['', 'Todas as fontes'], ...Object.entries(CPR.FONTES)]
    .map(([k, n]) => `<button class="chip${CPT.f === k ? ' on' : ''}" data-a="cptFonte" data-v="${k}">${n}</button>`)
    .join('');
  const emInicio = !CPT.c && !CPT.q.trim() && !CPT.f;
  const resultado = emInicio
    ? inicioHTML(L)
    : `<p class="dp-n" id="cptn">&gt; ${l.length} ${l.length === 1 ? 'registro' : 'registros'}${CPT.c ? ' em /' + CPT.c : ''}${CPT.q.trim() ? ' para “' + esc(CPT.q.trim()) + '”' : ''}</p>` +
      `<div class="cptl">${l.map(registroHTML).join('') || '<p class="dp-vazio">Nada no Data Pool com isso. Tente outra palavra.</p>'}</div>`;
  el.innerHTML =
    `<div class="dp"><header class="dp-top"><div><p class="dp-boot">NCDP://data-pool.nightcity · conexão anônima · ${L.length} registros</p>` +
    `<h1 class="dp-tit" data-t="DATA POOL">DATA POOL</h1><p class="dp-sub">A rede pública de Night City: papéis, perícias, equipamento e regras que a ficha usa.</p></div>` +
    `<a class="btn" href="#inicio">← Início</a></header>` +
    `<label class="dp-cmd"><span aria-hidden="true">&gt;</span><input type="search" id="cptq" value="${esc(CPT.q)}" placeholder="buscar netrunner, fuzil, humanidade…"` +
    ` aria-label="Buscar no Data Pool" autocomplete="off" spellcheck="false"></label>` +
    `<nav class="dp-dirs" aria-label="Diretórios do Data Pool">${diretorios}</nav><div class="chips dp-fontes">${fontes}</div>${resultado}</div>`;
  const busca = $('#cptq');
  busca.oninput = () => {
    CPT.q = busca.value;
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
    CPT.c = botao.dataset.v;
    cpTomo();
    scrollTo(0, 0);
  },
  cptFonte(botao) {
    CPT.f = botao.dataset.v || '';
    cpTomo();
  }
});

/* o que o resto do site usa deste módulo */
export { cpTomo, cptVerbetes, invalidar, CPT };
