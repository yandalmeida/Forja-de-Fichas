/* ---------- Editor de tabela aleatória ----------
   Um resultado por linha. As criaturas entram pelo botão "Pôr criaturas", que escreve [2d4 Lobo] no fim da linha onde está o cursor; quem lê isso na
   mesa é leResultadoDaTabela (mod/mesa/166). Embaixo, o editor mostra a chance de cada linha e o que ela vai pôr no mapa. */
const DIFICULDADES_DA_TABELA = ['fácil', 'média', 'difícil'];
function leituraDaTabelaHTML(tabela) {
  const linhas = tabelaLinhas(tabela);
  if (!linhas.length) return '';
  const total = linhas.reduce((soma, { p }) => soma + p, 0);
  return linhas
    .map(({ p, t }) => {
      const { frase, criaturas, sorteio, erros } = window.mesaCarregada ? leResultadoDaTabela(t) : { frase: t, criaturas: [], sorteio: 0, erros: [] };
      const noMapa = [...criaturas.map(c => `${c.dados} ${c.nome}`), ...(sorteio ? [`um encontro de dificuldade ${DIFICULDADES_DA_TABELA[sorteio - 1]}`] : [])];
      return (
        `<li><b>${Math.round((p / total) * 100)}%</b> ${esc(frase || '(sem texto)')}` +
        (noMapa.length ? `<br><span class="mute">👥 No mapa: ${esc(noMapa.join(', '))}</span>` : '') +
        (erros.length ? `<br><b style="color:var(--acc)">⚠ “${esc(erros.join('”, “'))}” não está no bestiário nem na sua Oficina.</b>` : '') +
        `</li>`
      );
    })
    .join('');
}
const errosDaTabela = tabela => tabelaLinhas(tabela).flatMap(({ t }) => leResultadoDaTabela(t).erros);
const listaDeCriaturasHTML = () =>
  `<datalist id="tab-criaturas">${encontroTodos()
    .map(([, criatura]) => `<option value="${esc(criatura.nome)}">ND ${esc(criatura.nd)}${criatura.en ? ' · ' + esc(criatura.en) : ''}</option>`)
    .join('')}</datalist>`;
function atualizaLeituraDaTabela() {
  const lista = document.getElementById('leitura-tab');
  if (lista && criacaoAberta) lista.innerHTML = leituraDaTabelaHTML(criacaoAberta);
}
function tabelaEditorHTML(tabela) {
  if (!window.mesaCarregada) carregaMesa().then(() => criacaoAberta && criacaoAberta.tipo === 'tab' && desenhaEditorDeCriacao());
  const temCriaturas = window.mesaCarregada && modoDoSite() !== 'cpr';
  return (
    `<div><label for="hb-linhas">Resultados <span class="mute" style="font-weight:500">(um por linha; “3x Goblins” deixa um resultado 3 vezes mais provável)</span></label>` +
    `<textarea id="hb-linhas" data-hb="linhas" style="min-height:160px"` +
    ` placeholder="Um mercador perdido&#10;3x Lobos famintos&#10;Uma tempestade repentina">${esc(tabela.linhas || '')}</textarea></div>` +
    (temCriaturas
      ? `<div class="card" style="padding:10px"><b>👥 Pôr criaturas no mapa quando sair</b>` +
        `<p class="mute" style="font-size:13px;margin:4px 0 8px">Toque na linha do resultado, escolha e aperte Pôr. Elas entram escondidas, e os jogadores só leem a frase.</p>` +
        `<div class="mini" style="align-items:end"><div><label for="tab-q">Quantas</label><input id="tab-q" value="1d4" placeholder="1d4 ou 3"></div>` +
        `<div><label for="tab-c">Criatura</label><input id="tab-c" list="tab-criaturas" placeholder="Lobo"></div>` +
        `<button type="button" class="btn" data-a="tabpoe">Pôr</button></div>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><span class="mute" style="font-size:13px">Ou um encontro pronto para o grupo:</span>` +
        DIFICULDADES_DA_TABELA.map((nome, i) => `<button type="button" class="btn sm" data-a="tabpoe" data-v="${i + 1}">${nome}</button>`).join('') +
        `</div><p id="tab-erro" role="status" style="color:var(--acc);font-size:13px;margin:6px 0 0"></p>${listaDeCriaturasHTML()}</div>`
      : '') +
    `<div><b>Como vai sair</b><ul id="leitura-tab" style="margin:4px 0 0;padding-left:20px;font-size:14px">${leituraDaTabelaHTML(tabela)}</ul></div>` +
    `<p class="mute" style="font-size:13px;margin:0">Na mesa: no mapa, abra Mesa e toque em Tabelas aleatórias.</p>`
  );
}
/* acrescenta no fim da linha do cursor, juntando com o que ela já tiver entre colchetes */
function poeNaLinha(texto, cursor, marca) {
  const fim = texto.indexOf('\n', cursor) < 0 ? texto.length : texto.indexOf('\n', cursor);
  const comeco = texto.lastIndexOf('\n', fim - 1) + 1;
  const linha = texto.slice(comeco, fim).trimEnd();
  const nova = /\]$/.test(linha) ? linha.slice(0, -1) + `, ${marca}]` : `${linha} [${marca}]`.trimStart();
  return { texto: texto.slice(0, comeco) + nova + texto.slice(fim), cursor: comeco + nova.length };
}
document.addEventListener('input', evento => {
  if (evento.target.id === 'hb-linhas') setTimeout(atualizaLeituraDaTabela, 0); // 60-acoes/030 grava o campo antes
});
Object.assign(act, {
  tabpoe(botao) {
    const campo = $('#hb-linhas');
    const erro = $('#tab-erro');
    let marca = 'encontro ' + botao.dataset.v;
    if (!botao.dataset.v) {
      const quantas = $('#tab-q').value.replace(/\s/g, '') || '1';
      const achada = criaturaPeloNome($('#tab-c').value);
      if (!/^\d{1,2}(d\d{1,2}([+-]\d{1,2})?)?$/i.test(quantas)) return (erro.textContent = 'Use um número ou um dado, como 3 ou 2d4.');
      if (!achada) return (erro.textContent = 'Escolha uma criatura da lista.');
      marca = quantas + ' ' + achada[1].nome;
    }
    erro.textContent = '';
    const { texto, cursor } = poeNaLinha(campo.value, campo.selectionStart, marca);
    campo.value = criacaoAberta.linhas = texto;
    campo.focus();
    campo.setSelectionRange(cursor, cursor);
    atualizaLeituraDaTabela();
  }
});
