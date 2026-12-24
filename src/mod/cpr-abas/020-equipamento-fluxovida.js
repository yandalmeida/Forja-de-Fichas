/* ================= ABAS EQUIPAMENTO E FLUXOVIDA, em cartões =================
   Mesmo desenho das outras abas: cada assunto num cartão com título (que recolhe tocando nele). */

/* ---------- estilo de vida: moradia e comida do Mercado (por mês); o custo sai do dinheiro com "Pagar o mês" ---------- */
const itensDeVida = () => ((window.CPR && CPR.MERCADO) || []).filter(m => m[3] === 'vida');
const ehMoradia = m => /\(aluguel\)/.test(m[1]);
function precoDoMes(texto) {
  const alvo = tiraAcentos(
    String(texto || '')
      .trim()
      .toLowerCase()
  );
  const item = alvo && itensDeVida().find(m => tiraAcentos(m[1].toLowerCase()) === alvo);
  return item ? item[2] : 0;
}
function custoDoMesHTML(dados) {
  const listas =
    `<datalist id="cpvida-dl">` +
    itensDeVida()
      .filter(m => !ehMoradia(m))
      .map(m => `<option value="${esc(m[1])}">${m[2]} eb/mês</option>`)
      .join('') +
    `</datalist><datalist id="cpcasa-dl">` +
    itensDeVida()
      .filter(ehMoradia)
      .map(m => `<option value="${esc(m[1])}">${m[2]} eb/mês</option>`)
      .join('') +
    `</datalist>`;
  const total = precoDoMes(dados.vida) + precoDoMes(dados.casa);
  if (!total) return listas + '<p class="mute" style="margin:6px 0 0;font-size:13px">Escolha da lista para o site calcular o custo do mês.</p>';
  return (
    `${listas}` +
    `<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span>Custo por mês: ` +
    `<b>${total.toLocaleString('pt-BR')} eb</b></span>` +
    (soLeitura ? '' : cpBotaoHTML('cpPagaMes', 'Pagar o mês', `data-v="${total}"`, 'btn sm')) +
    `</div>`
  );
}

/* ---------- Equipamento ---------- */
function cpEquipHTML(ficha, partes, seletor) {
  const dados = ficha.cp;
  const catalogo = window.CPR;
  const mercado = soLeitura
    ? ''
    : `<div class="row cpmk0">${cpBotaoHTML('cmkAbre', '💰 Mercado Noturno', '', 'btn pri')}\n    ` +
      `<span class="mute">Armas, armaduras, cyberware, granadas, equipamento e serviços com os preços do livro.</span></div>`;
  const opcoesDeArma = catalogo.ARMAS.filter(a => cpFonteLiberada(dados.fontes, a[0]))
    .map(a => `<option value="${a[0]}">${esc(a[1])} · ${a[2]}</option>`)
    .join('');
  const armas =
    `<div class="card cpbox cpeq-armas"><h3>Armas</h3>\n    ` +
    (partes.armas ? `<div class="cparmas">${partes.armas}</div>` : '<p class="mute" style="margin:0">Nenhuma arma.</p>') +
    `\n    ` +
    seletor('cpArmaSel', 'Arma do catálogo', `<option value="">Arma do catálogo…</option>${opcoesDeArma}`, cpBotaoHTML('cpAdd', '+ Arma', 'data-t="arma"')) +
    `</div>`;
  const armadura = `<div class="card cpbox"><h3>Armadura</h3><div class="grid cp2">${partes.armad}</div></div>`;
  const itensDoCatalogo = (catalogo.ITENS || []).filter(i => cpFonteLiberada(dados.fontes, i[0]));
  const escolherItem =
    itensDoCatalogo.length && !soLeitura
      ? seletor(
          'cpItemSel',
          'Item',
          `<option value="">Item do catálogo…</option>` + itensDoCatalogo.map(i => `<option value="${i[0]}">${esc(i[1])} · ${i[2]} eb</option>`).join(''),
          cpBotaoHTML('cpAdd', '+ Item', 'data-t="item"')
        )
      : '';
  const desativa = soLeitura ? ' disabled' : '';
  const equipamento =
    `<div class="card cpbox"><h3>Equipamento e roupas</h3>${escolherItem}\n    ` +
    `<textarea data-cp="equip" aria-label="Equipamento e roupas"` +
    ` style="min-height:180px"${desativa}>${esc(dados.equip)}</textarea></div>`;
  const recursos =
    `<div class="card cpbox"><h3>Recursos</h3><div class="cprec">\n    ` +
    `<label>Dinheiro (eb) ${cpCampoHTML('eb', dados.eb, { n: 1, lab: 'Dinheiro' })}</label>\n    ` +
    `<label>Reputação ${cpCampoHTML('rep', dados.rep, { n: 1, lab: 'Reputação' })}</label>\n    ` +
    `<label>Estilo de vida (comida) ` +
    `<input data-cp="vida" list="cpvida-dl" value="${esc(dados.vida)}" aria-label="Estilo de vida"${desativa}>` +
    `</label>\n    <label>Moradia ` +
    `<input data-cp="casa" list="cpcasa-dl" value="${esc(dados.casa)}" aria-label="Moradia"${desativa}></label>` +
    `</div>${custoDoMesHTML(dados)}</div>`;
  return (
    `${mercado}<div class="cpeq">${armas}${armadura}<div class="card cpbox cpeq-veic">${cpVeiculoHTML(ficha)}</div>\n    ` +
    `<div class="cpduas">${equipamento}${recursos}</div></div>`
  );
}

/* ---------- Fluxovida ---------- */
/* grupos de campos: [título, chaves]; os do papel entram num grupo próprio */
const CP_FLUXO_GRUPOS = [
  ['Quem você é', ['origem', 'personalidade', 'roupa', 'cabelo', 'adorno', 'valoriza', 'pessoas', 'pessoa', 'posse']],
  ['Família e infância', ['familia', 'ambiente', 'crise']],
  ['Objetivo e relações', ['objetivo', 'amigo', 'inimigo', 'amor']]
];
const CP_RELACOES = { amigo: 'Amigos', inimigo: 'Inimigos', amor: 'Amores trágicos' };

function cpFluxoTitulo(ficha, chave) {
  if (CP_RELACOES[chave]) return CP_RELACOES[chave];
  if (chave.includes('.')) {
    const [papel, i] = chave.split('.');
    return ((CPR.PAPFLUXO[papel] || [])[+i] || [])[0] || chave;
  }
  return (CPR.FLUXO.find(t => t[0] === chave) || [])[1] || chave;
}

/* sorteia uma resposta da tabela do campo (amigos, inimigos e amores: 1d10 − 7 de cada) */
function cpFluxoSorteia(chave) {
  const dado = lados => Math.floor(Math.random() * lados);
  if (CP_RELACOES[chave]) {
    const quantos = Math.max(0, 1 + dado(10) - 7);
    if (!quantos) return 'Nenhum';
    const tabelas = CPR.REL;
    return Array.from({ length: quantos }, () =>
      chave === 'inimigo'
        ? tabelas.inimigo[dado(10)] +
          ' — ' +
          tabelas.causa[dado(10)] +
          '; pode usar: ' +
          tabelas.recurso[dado(10)] +
          '; vingança: ' +
          tabelas.vinganca[dado(10)]
        : tabelas[chave][dado(10)]
    ).join(' | ');
  }
  if (chave.includes('.')) {
    const [papel, i] = chave.split('.');
    const tabela = (CPR.PAPFLUXO[papel] || [])[+i];
    return tabela ? tabela[2][dado(tabela[2].length)] : '';
  }
  const tabela = CPR.FLUXO.find(t => t[0] === chave);
  return tabela ? tabela[3][dado(10)] : '';
}

function cpFluxoCampoHTML(ficha, chave) {
  const titulo = cpFluxoTitulo(ficha, chave);
  return (
    `<label class="cpfx"><span>${esc(titulo)}</span><span class="row" style="gap:6px;flex-wrap:nowrap">\n    ` +
    cpCampoHTML('fluxo.' + chave, ficha.cp.fluxo[chave] || '', { lab: titulo }) +
    cpBotaoHTML('cpFluxo', '🎲', 'data-k="' + chave + '" aria-label="Rolar ' + esc(titulo) + '"', 'btn sm ghost') +
    `</span></label>`
  );
}

function cpFluxoGrupos(ficha) {
  const papel = ficha.cp.papel;
  const doPapel = (CPR.PAPFLUXO[papel] || []).map((tabela, i) => papel + '.' + i);
  const nomeDoPapel = (CPR.PAPEIS[papel] || {}).n;
  return doPapel.length ? [...CP_FLUXO_GRUPOS, ['Do papel: ' + nomeDoPapel, doPapel]] : CP_FLUXO_GRUPOS;
}

function cpFluxoHTML(ficha) {
  return (
    `<div class="cpfluxos">` +
    cpFluxoGrupos(ficha)
      .map(([titulo, chaves], g) => {
        const vazios = chaves.filter(chave => !ficha.cp.fluxo[chave]).length;
        const rolarVazios = soLeitura || !vazios ? '' : cpBotaoHTML('cpFluxoVazios', '🎲 Rolar os ' + vazios + ' vazios', 'data-g="' + g + '"', 'btn sm ghost');
        return (
          `<div class="card cpbox"><h3>${esc(titulo)}</h3>` +
          `<div class="cpfluxo">${chaves.map(chave => cpFluxoCampoHTML(ficha, chave)).join('')}</div>\n      ` +
          (rolarVazios ? `<div class="row" style="justify-content:flex-end">${rolarVazios}</div>` : '') +
          `</div>`
        );
      })
      .join('') +
    `</div>`
  );
}

Object.assign(act, {
  cpPagaMes(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      valor = +botao.dataset.v || 0;
    if (!valor) return;
    ficha.cp.eb = (+ficha.cp.eb || 0) - valor;
    cpSalvaFicha(ficha);
    mostraRolagem({
      label: 'Mês pago · ' + (ficha.nome || ''),
      total: '−' + valor.toLocaleString('pt-BR'),
      det: 'Moradia e comida do mês. Sobrou ' + ficha.cp.eb.toLocaleString('pt-BR') + ' eb.'
    });
  },
  cpFluxo(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta();
    ficha.cp.fluxo[botao.dataset.k] = cpFluxoSorteia(botao.dataset.k);
    cpSalvaFicha(ficha);
  },
  /* rola de uma vez todos os campos vazios de um cartão */
  cpFluxoVazios(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta();
    const grupo = cpFluxoGrupos(ficha)[+botao.dataset.g];
    if (!grupo) return;
    grupo[1]
      .filter(chave => !ficha.cp.fluxo[chave])
      .forEach(chave => {
        ficha.cp.fluxo[chave] = cpFluxoSorteia(chave);
      });
    cpSalvaFicha(ficha);
  }
});

/* o que o resto do site usa deste módulo (pelo objeto que modulo('cpr-abas') devolve) */
