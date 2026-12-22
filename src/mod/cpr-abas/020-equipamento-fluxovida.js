/* ================= ABAS EQUIPAMENTO E FLUXOVIDA, em cartões =================
   Mesmo desenho das outras abas: cada assunto num cartão com título (que recolhe tocando nele). */

/* ---------- Equipamento ---------- */
function cpEquipHTML(ficha, partes, seletor) {
  const dados = ficha.cp;
  const catalogo = window.CPR;
  const mercado = RO
    ? ''
    : `<div class="row cpmk0">${cpBtn('cmkAbre', '💰 Mercado Noturno', '', 'btn pri')}
    <span class="mute">Armas, armaduras, cyberware, granadas, equipamento e serviços com os preços do livro.</span></div>`;
  const opcoesDeArma = catalogo.ARMAS.filter(a => cpFok(dados.fontes, a[0]))
    .map(a => `<option value="${a[0]}">${esc(a[1])} · ${a[2]}</option>`)
    .join('');
  const armas = `<div class="card cpbox cpeq-armas"><h3>Armas</h3>
    ${partes.armas ? `<div class="cparmas">${partes.armas}</div>` : '<p class="mute" style="margin:0">Nenhuma arma.</p>'}
    ${seletor('cpArmaSel', 'Arma do catálogo', `<option value="">Arma do catálogo…</option>${opcoesDeArma}`, cpBtn('cpAdd', '+ Arma', 'data-t="arma"'))}</div>`;
  const armadura = `<div class="card cpbox"><h3>Armadura</h3><div class="grid cp2">${partes.armad}</div></div>`;
  const itensDoCatalogo = (catalogo.ITENS || []).filter(i => cpFok(dados.fontes, i[0]));
  const escolherItem =
    itensDoCatalogo.length && !RO
      ? seletor(
          'cpItemSel',
          'Item',
          `<option value="">Item do catálogo…</option>${itensDoCatalogo.map(i => `<option value="${i[0]}">${esc(i[1])} · ${i[2]} eb</option>`).join('')}`,
          cpBtn('cpAdd', '+ Item', 'data-t="item"')
        )
      : '';
  const desativa = RO ? ' disabled' : '';
  const equipamento = `<div class="card cpbox"><h3>Equipamento e roupas</h3>${escolherItem}
    <textarea data-cp="equip" aria-label="Equipamento e roupas" style="min-height:180px"${desativa}>${esc(dados.equip)}</textarea></div>`;
  const recursos = `<div class="card cpbox"><h3>Recursos</h3><div class="cprec">
    <label>Dinheiro (eb) ${cpIn('eb', dados.eb, { n: 1, lab: 'Dinheiro' })}</label>
    <label>Reputação ${cpIn('rep', dados.rep, { n: 1, lab: 'Reputação' })}</label>
    <label>Estilo de vida ${cpIn('vida', dados.vida, { lab: 'Estilo de vida' })}</label>
    <label>Moradia ${cpIn('casa', dados.casa, { lab: 'Moradia' })}</label></div></div>`;
  return `${mercado}<div class="cpeq">${armas}${armadura}<div class="card cpbox cpeq-veic">${cpVeicHTML(ficha)}</div>
    <div class="cpduas">${equipamento}${recursos}</div></div>`;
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
  return `<label class="cpfx"><span>${esc(titulo)}</span><span class="row" style="gap:6px;flex-wrap:nowrap">
    ${cpIn('fluxo.' + chave, ficha.cp.fluxo[chave] || '', { lab: titulo })}${cpBtn('cpFluxo', '🎲', 'data-k="' + chave + '" aria-label="Rolar ' + esc(titulo) + '"', 'btn sm ghost')}</span></label>`;
}

function cpFluxoGrupos(ficha) {
  const papel = ficha.cp.papel;
  const doPapel = (CPR.PAPFLUXO[papel] || []).map((tabela, i) => papel + '.' + i);
  const nomeDoPapel = (CPR.PAPEIS[papel] || {}).n;
  return doPapel.length ? [...CP_FLUXO_GRUPOS, ['Do papel: ' + nomeDoPapel, doPapel]] : CP_FLUXO_GRUPOS;
}

function cpFluxoHTML(ficha) {
  return `<div class="cpfluxos">${cpFluxoGrupos(ficha)
    .map(([titulo, chaves], g) => {
      const vazios = chaves.filter(chave => !ficha.cp.fluxo[chave]).length;
      const rolarVazios = RO || !vazios ? '' : cpBtn('cpFluxoVazios', '🎲 Rolar os ' + vazios + ' vazios', 'data-g="' + g + '"', 'btn sm ghost');
      return `<div class="card cpbox"><h3>${esc(titulo)}</h3><div class="cpfluxo">${chaves.map(chave => cpFluxoCampoHTML(ficha, chave)).join('')}</div>
      ${rolarVazios ? `<div class="row" style="justify-content:flex-end">${rolarVazios}</div>` : ''}</div>`;
    })
    .join('')}</div>`;
}

Object.assign(act, {
  cpFluxo(botao) {
    if (RO) return;
    const ficha = F();
    ficha.cp.fluxo[botao.dataset.k] = cpFluxoSorteia(botao.dataset.k);
    cpSalva(ficha);
  },
  /* rola de uma vez todos os campos vazios de um cartão */
  cpFluxoVazios(botao) {
    if (RO) return;
    const ficha = F();
    const grupo = cpFluxoGrupos(ficha)[+botao.dataset.g];
    if (!grupo) return;
    grupo[1]
      .filter(chave => !ficha.cp.fluxo[chave])
      .forEach(chave => {
        ficha.cp.fluxo[chave] = cpFluxoSorteia(chave);
      });
    cpSalva(ficha);
  }
});

/* o que o resto do site usa deste módulo (pelo objeto que modulo('cpr-abas') devolve) */
export { cpCyberHTML, cpEquipHTML, cpFluxoHTML };
