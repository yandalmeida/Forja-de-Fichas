/* ================= OFICINA DO CYBERPUNK =================
   Tela da Oficina no modo Cyberpunk (armas, armaduras, cyberware, itens, quickhacks, tokens e PNJs). As criações ficam em CRIACOES
   (tipos cpr_*) e entram no catálogo pelo cpRegistraCriacoes, que continua no app porque roda ao carregar. Este módulo é baixado
   na primeira vez que a Oficina abre no modo Cyberpunk (no app fica cpOficina, que chama este módulo). */
const CAMPO_TIPOS = {
  cpr_arma: ['Arma', 'Armas', '⚔', 'Dano, munição, cadência e a perícia usada. Aparece na ficha e na criação.'],
  cpr_armd: ['Armadura', 'Armaduras', '🛡', 'Poder de bloqueio (PB) e penalidade. Aparece na ficha e na criação.'],
  cpr_cyber: ['Cyberware', 'Cyberware', '⚡', 'Parte do corpo, custo e Humanidade perdida. Aparece no catálogo de cyberware.'],
  cpr_item: ['Item', 'Equipamentos', '🎒', 'Equipamento, roupas e outras coisas, com preço e descrição.'],
  cpr_qh: [
    'Quickhack',
    'Quickhacks',
    '💥',
    'Nome, dificuldade (DV) e efeito. Aparece na lista de quickhacks das fichas que usam o Edgerunners Mission Kit e no Tomo.'
  ],
  cpr_tok: ['Token', 'Tokens', '👤', 'Imagem, moldura e cores do token dos seus personagens na mesa.'],
  cpr_pnj: [
    'PNJ',
    'PNJs',
    '👥',
    'Inimigo ou aliado pronto para a mesa: PV, PB, REF, Evasão e até 3 armas. Aparece no Novo token das mesas de Cyberpunk, junto dos inimigos do livro.'
  ]
};
const CAMPO_NIVEIS = [
  ['capanga', 'Capanga'],
  ['tenente', 'Tenente'],
  ['mini', 'Mini-chefe'],
  ['chefe', 'Chefe']
];
const telaDaOficina = { t: 'cpr_arma', ed: null };
const CAMPO_PERICIA = ['armas_curtas', 'fuzil', 'automatica', 'armas_pesadas', 'arqueirismo', 'armas_brancas', 'briga', 'artes_marciais'];
function campoResumo(o) {
  if (o.tipo === 'cpr_arma') return `${o.dano || '2d6'} · ${(cpPericiaDe(o.per) || [0, ''])[1]}${+o.cap ? ' · ' + o.cap + ' tiros' : ''} · ${+o.custo || 0} eb`;
  if (o.tipo === 'cpr_armd') return `PB ${+o.pb || 0}${+o.pen ? ' · −' + Math.abs(+o.pen) + ' REF/DES/MOV' : ''} · ${+o.custo || 0} eb`;
  if (o.tipo === 'cpr_cyber') return `${o.parte || 'Outro'} · Hum. ${+o.hum || 0}${o.dado ? ' (' + o.dado + ')' : ''} · ${+o.custo || 0} eb`;
  if (o.tipo === 'cpr_qh') return `DV${+o.dv || 6}${o.tx ? ' · ' + o.tx.slice(0, 70) : ''}`;
  if (o.tipo === 'cpr_pnj')
    return (
      `${(CAMPO_NIVEIS.find(x => x[0] === o.nivel) || CAMPO_NIVEIS[0])[1]} · PV ${+o.pv || 0} · PB ${+o.pbc || 0}/${+o.pb || 0} · REF ${+o.ref || 0}` +
      ((o.armas || []).length ? ' · ' + o.armas.map(w => w.n).join(', ') : '')
    );
  return `${+o.custo || 0} eb${o.tx ? ' · ' + o.tx.slice(0, 60) : ''}`;
}
function camposDoPnjHTML(o, inp, armas, TP) {
  return (
    `<label>Nível<select id="cpo-nivel">` +
    CAMPO_NIVEIS.map(([k, t]) => `<option value="${k}"${o.nivel === k ? ' selected' : ''}>${t}</option>`).join('') +
    `</select></label>${inp('pv', 'PV', 'number')}${inp('pbc', 'PB da cabeça', 'number')}${inp('pb', 'PB do corpo', 'number')}` +
    inp('ref', 'REF (iniciativa e esquiva de tiro com 8+)', 'number') +
    `${inp('mov', 'MOV', 'number')}${inp('esq', 'Evasão (DES + Evasão)', 'number')}${inp('aut', 'Base da Automática (opcional)', 'number')}` +
    `<div class="cpofull cpow"><b>Armas</b>` +
    [0, 1, 2]
      .map(i => {
        const arma = armas[i] || {},
          a = (k, n, t = 'text', ph = '') =>
            `<label>${n}<input id="cpo-w${i}${k}" type="${t}" value="` +
            esc(
              arma[{ n: 'n', d: 'dano', b: 'base', c: 'cap', r: 'cdt', g: 'tags' }[k]] == null
                ? ''
                : Array.isArray(arma.tags) && k === 'g'
                  ? arma.tags.join(', ')
                  : arma[{ n: 'n', d: 'dano', b: 'base', c: 'cap', r: 'cdt', g: 'tags' }[k]]
            ) +
            `"${t === 'number' ? ' inputmode="numeric"' : ''}${ph ? ' placeholder="' + ph + '"' : ''}></label>`;
        return (
          `<div class="cpowl">${a('n', 'Arma ' + (i + 1), 'text', 'Nome (vazio = sem arma)')}<label>Tipo<select id="cpo-w${i}t">` +
          TP.map(([k, v]) => `<option value="${k}"${(arma.tp || 'pistola') === k ? ' selected' : ''}>${esc(v[0])}</option>`).join('') +
          `</select></label>${a('d', 'Dano', 'text', '3d6')}${a('b', 'Base do ataque', 'number')}${a('c', 'Pente', 'number')}${a('r', 'CDT', 'number')}` +
          a('g', 'Especial', 'text', 'Fogo automático (3), Fogo de supressão') +
          `</div>`
        );
      })
      .join('') +
    `</div>`
  );
}
function campoForm(o) {
  const v = k => esc(o[k] == null ? '' : o[k]),
    inp = (k, n, t = 'text', ex = '') =>
      `<label>${n}<input id="cpo-${k}" type="${t}" value="${v(k)}"${t === 'number' ? ' inputmode="numeric"' : ''}${ex}></label>`;
  let c = inp('nome', 'Nome');
  if (o.tipo === 'cpr_arma')
    c +=
      `${inp('dano', 'Dano (ex.: 3d6)')}<label>Perícia<select id="cpo-per">` +
      CAMPO_PERICIA.map(k => `<option value="${k}"${o.per === k ? ' selected' : ''}>${esc(cpPericiaDe(k)[1])}</option>`).join('') +
      `</select></label>${inp('cap', 'Munição (pente)', 'number')}${inp('cdt', 'Cadência (CDT)', 'number')}<label>Mãos` +
      `<select id="cpo-maos"><option value="1">Uma</option>` +
      `<option value="2"${+o.maos === 2 ? ' selected' : ''}>Duas</option></select></label><label class="cpchk">` +
      `<input type="checkbox" id="cpo-oc"${o.oc ? ' checked' : ''}> Dá para esconder` +
      `</label>${inp('custo', 'Custo (eb)', 'number')}${inp('esp', 'Especial (fogo automático, explosivo…)')}`;
  if (o.tipo === 'cpr_armd')
    c += inp('pb', 'Poder de bloqueio (PB)', 'number') + inp('pen', 'Penalidade em REF, DES e MOV', 'number') + inp('custo', 'Custo (eb)', 'number');
  if (o.tipo === 'cpr_cyber')
    c +=
      `<label>Parte<select id="cpo-parte">` +
      CP_PARTES.map(q => `<option${o.parte === q ? ' selected' : ''}>${q}</option>`).join('') +
      `</select></label><label>Instalação<select id="cpo-inst">` +
      ['Loja', 'Clínica', 'Hospital'].map(q => `<option${(o.inst || 'Clínica') === q ? ' selected' : ''}>${q}</option>`).join('') +
      `</select></label>${inp('custo', 'Custo (eb)', 'number')}${inp('hum', 'Humanidade perdida (na criação)', 'number')}${inp('dado', 'Dado depois da criação (ex.: 2d6)')}`;
  if (o.tipo === 'cpr_item') c += inp('custo', 'Custo (eb)', 'number');
  if (o.tipo === 'cpr_pnj') {
    const armas = o.armas || [],
      TP = [...Object.entries(CP_DV_POR_ALCANCE), ...Object.entries(CP_CORPO_A_CORPO)];
    c += camposDoPnjHTML(o, inp, armas, TP);
  }
  if (o.tipo === 'cpr_qh')
    c +=
      `<label>Dificuldade<select id="cpo-dv">` +
      [
        [6, 'Simples'],
        [8, 'Padrão'],
        [10, 'Difícil'],
        [12, 'Avançado']
      ]
        .map(([d, t]) => `<option value="${d}"${+(o.dv || 6) === d ? ' selected' : ''} title="Pede Interface ${d / 2 - 2}">DV${d} · ${t}</option>`)
        .join('') +
      `</select></label>`;
  if (o.tipo !== 'cpr_armd') c += `<label class="cpofull">Descrição<textarea id="cpo-tx" style="min-height:90px">${v('tx')}</textarea></label>`;
  return (
    `<div class="card cpoed"><h3>` +
    (o.id && CRIACOES[o.id] ? 'Editar' : o.tipo === 'cpr_item' || o.tipo === 'cpr_qh' || o.tipo === 'cpr_pnj' ? 'Novo' : 'Nova') +
    ` ` +
    (o.tipo === 'cpr_pnj' ? 'PNJ' : CAMPO_TIPOS[o.tipo][0].toLowerCase()) +
    `</h3><div class="cpof">${c}</div><div class="row" style="gap:8px;margin-top:12px">` +
    `<button class="btn pri" data-a="cpoSalva">Salvar</button>` +
    `<button class="btn ghost" data-a="cpoFecha">Cancelar</button></div></div>`
  );
}
function cpOficina() {
  const el = $('#v-oficina'),
    T = CAMPO_TIPOS[telaDaOficina.t],
    lista = Object.values(CRIACOES)
      .filter(o => o && !o.deleted && o.tipo === telaDaOficina.t)
      .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''))),
    quantidade = k => Object.values(CRIACOES).filter(o => o && !o.deleted && o.tipo === k).length;
  /* tema: bancada de um Tech de Night City (planta azul, faixa de perigo, gavetas de ferramenta) */
  el.innerHTML =
    `<div class="cpofi"><section class="sum"><div><p class="cpofi-selo">// bancada do tech · night city</p><h1>Oficina</h1>` +
    `<div class="sub">Crie armas, armaduras, cyberware, equipamentos e quickhacks próprios para as suas fichas de` +
    ` Cyberpunk, e PNJs prontos para a mesa. Em Tokens, estilize o token dos seus personagens. Tudo fica salvo na sua` +
    ` conta.</div></div><div class="row"><a class="btn" href="#inicio">← Início</a></div></section>\n ` +
    `<div class="ofg"><nav class="ofn" aria-label="O que criar">` +
    Object.entries(CAMPO_TIPOS)
      .map(
        ([k, t]) =>
          `<button data-a="cpoTipo" data-v="${k}"` +
          ` class="${telaDaOficina.t === k ? 'on' : ''}"${telaDaOficina.t === k ? ' aria-current="page"' : ''}>` +
          `<span class="ic">${t[2]}</span>${t[1]}${quantidade(k) ? `<i>${quantidade(k)}</i>` : ''}</button>`
      )
      .join('') +
    `</nav>\n <div><div class="ofs"><label for="cpo-s">O que você quer criar</label><select id="cpo-s" data-cpos>` +
    Object.entries(CAMPO_TIPOS)
      .map(([k, t]) => `<option value="${k}"${telaDaOficina.t === k ? ' selected' : ''}>${t[1]}${quantidade(k) ? ' (' + quantidade(k) + ')' : ''}</option>`)
      .join('') +
    `</select></div>\n ` +
    (telaDaOficina.t === 'cpr_tok'
      ? cpTokenListaHTML()
      : telaDaOficina.ed
        ? campoForm(telaDaOficina.ed)
        : `<div class="row" style="gap:8px;margin-top:14px"><button class="btn pri" data-a="cpoNovo">+ ` +
          (telaDaOficina.t === 'cpr_item' || telaDaOficina.t === 'cpr_qh' || telaDaOficina.t === 'cpr_pnj' ? 'Novo' : 'Nova') +
          ` ${telaDaOficina.t === 'cpr_pnj' ? 'PNJ' : T[0].toLowerCase()}</button></div>`) +
    `\n ` +
    (telaDaOficina.t === 'cpr_tok'
      ? ''
      : lista.length
        ? `<div class="list cpol">` +
          lista
            .map(
              o =>
                `<div class="card cpoi">` +
                `<div><b>${esc(o.nome || 'Sem nome')}</b><small class="mute">${esc(campoResumo(o))}</small></div>` +
                `<div class="row" style="gap:6px"><button class="btn sm" data-a="cpoEdita" data-id="${esc(o.id)}">Editar</button>` +
                `<button class="btn sm ghost" data-a="cpoApaga" data-id="${esc(o.id)}"` +
                ` aria-label="Apagar ${esc(o.nome || '')}">✕</button></div></div>`
            )
            .join('') +
          `</div>`
        : telaDaOficina.ed
          ? ''
          : `<div class="ofv"><p class="cpofi-vazio">bancada vazia · nenhum projeto em ${esc(T[1].toLowerCase())}</p>` +
            `<h2>${T[2]} ${T[1]}</h2><p>${T[3]}</p></div>`) +
    `</div></div></div>`;
  telaDaOficina.foto = telaDaOficina.ed ? campoValores() : '';
}
/* trocar de tipo com um formulário preenchido: pergunta antes de jogar fora o que foi digitado */
/* "foto" dos campos quando o formulário abriu: só pergunta se algo mudou desde então (texto, número, lista ou caixa) */
function campoValores() {
  return JSON.stringify([...document.querySelectorAll('#v-oficina .cpoed :is(input,select,textarea)')].map(i => (i.type === 'checkbox' ? i.checked : i.value)));
}
// pergunta num quadro do site antes de largar o formulário mudado; sem mudança, segue direto
function campoPodeLargar(seguir) {
  if (!telaDaOficina.ed || campoValores() === telaDaOficina.foto) return seguir();
  cpConfirma('Largar o que você estava criando? O que foi digitado e não salvo se perde.', seguir, 'Largar');
}
document.addEventListener('change', evento => {
  if (evento.target && evento.target.dataset && evento.target.dataset.cpos != null) {
    const novo = evento.target.value;
    evento.target.value = telaDaOficina.t;
    campoPodeLargar(() => {
      telaDaOficina.t = novo;
      telaDaOficina.ed = null;
      cpOficina();
    });
  }
});

Object.assign(act, {
  cpoTipo(botao) {
    if (CAMPO_TIPOS[botao.dataset.v])
      campoPodeLargar(() => {
        telaDaOficina.t = botao.dataset.v;
        telaDaOficina.ed = null;
        cpOficina();
      });
  },
  cpoNovo() {
    telaDaOficina.ed = { tipo: telaDaOficina.t };
    cpOficina();
    const i = $('#cpo-nome');
    if (i) i.focus();
  },
  cpoEdita(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    campoPodeLargar(() => {
      telaDaOficina.ed = clone(criacao);
      cpOficina();
      scrollTo(0, 0);
    });
  },
  cpoFecha() {
    telaDaOficina.ed = null;
    cpOficina();
  },
  cpoSalva() {
    const o = telaDaOficina.ed;
    if (!o) return;
    const g = k => {
      const i = $('#cpo-' + k);
      return i ? (i.type === 'checkbox' ? i.checked : i.value) : undefined;
    };
    const nome = (g('nome') || '').trim();
    if (!nome) {
      mostraRolagem({ label: 'Oficina', total: '✋', det: 'Dê um nome antes de salvar.' });
      return;
    }
    const id = o.id && CRIACOES[o.id] ? o.id : uid(),
      n = { ...(CRIACOES[id] || {}), id, tipo: o.tipo, nome, updatedAt: Date.now() };
    delete n.deleted;
    [
      'dano',
      'per',
      'cap',
      'cdt',
      'maos',
      'oc',
      'custo',
      'esp',
      'pb',
      'pen',
      'parte',
      'inst',
      'hum',
      'dado',
      'dv',
      'tx',
      'nivel',
      'pbc',
      'pv',
      'ref',
      'mov',
      'esq',
      'aut'
    ].forEach(k => {
      const v = g(k);
      if (v !== undefined) n[k] = typeof v === 'string' ? v.trim().slice(0, 600) : v;
    });
    if (o.tipo === 'cpr_pnj')
      n.armas = [0, 1, 2]
        .map(i => ({
          n: (g('w' + i + 'n') || '').trim().slice(0, 60),
          tp: g('w' + i + 't') || 'pistola',
          dano: (g('w' + i + 'd') || '').trim().slice(0, 20) || '2d6',
          base: +g('w' + i + 'b') || 0,
          cap: +g('w' + i + 'c') || 0,
          cdt: +g('w' + i + 'r') || 1,
          tags: (g('w' + i + 'g') || '').trim().slice(0, 200)
        }))
        .filter(w => w.n);
    CRIACOES[id] = n;
    gravaCriacoes();
    enviaCriacao(id);
    registraCriacoes();
    telaDaOficina.ed = null;
    cpOficina();
    mostraRolagem({
      label: 'Oficina',
      total: '✓',
      det: esc(nome) + (o.tipo === 'cpr_pnj' ? ' salvo. Já aparece no Novo token das mesas de Cyberpunk.' : ' salvo. Já aparece nas fichas.')
    });
  },
  cpoApaga(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    cpConfirma(
      'Apagar “' + (criacao.nome || '') + '”? Fichas que já usam continuam com a cópia delas.',
      () => {
        criacao.deleted = true;
        criacao.updatedAt = Date.now();
        if (telaDaOficina.ed && telaDaOficina.ed.id === criacao.id) telaDaOficina.ed = null;
        gravaCriacoes();
        enviaCriacao(criacao.id);
        registraCriacoes();
        cpOficina();
      },
      'Apagar'
    );
  }
});

/* o que o resto do site usa deste módulo */
export { cpOficina, telaDaOficina };
