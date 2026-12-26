/* ================= ENCONTRO PRONTO =================
   O mestre diz a dificuldade, o jeito e a família, e o site escolhe as criaturas pelo nível do grupo (sorteiaEncontro). O resultado cai na janela de
   Montar encontro (164), onde dá para trocar tudo antes de pôr no mapa.
   As contas de XP são as de encontroCalcula. Os limites de nível de desafio e o peso do chefe são escolhas do site, não de livro. */
const JEITOS_DE_ENCONTRO = {
  chefe: 'Chefe e capangas',
  lider: 'Líder e bando',
  bando: 'Bando de iguais',
  sozinho: 'Uma criatura só'
};
const PEDIDO_DE_ENCONTRO = { dificuldade: 1, jeito: 'chefe', familia: '' };

const familiaDaCriatura = criatura => String(criatura.tipoM || '').replace(/\s*\(.*/, '');
const familiasDoBestiario = () =>
  [...new Set(encontroTodos().map(([, criatura]) => familiaDaCriatura(criatura)))]
    .filter(f => f && !/^Enxame/.test(f))
    .sort((a, b) => a.localeCompare(b, 'pt'));
/* "Humanoide (Goblinoide)" anda com goblinoides antes de andar com outros humanoides */
const parentesco = (a, b) =>
  (a.tipoM === b.tipoM ? 2 : 0) +
  (tiraAcentos(a.nome)
    .split(' ')
    .some(p => p.length > 3 && tiraAcentos(b.nome).includes(p))
    ? 3
    : 0);

/* ---- a criatura que vira chefe ---- */
/* o tema segue o dano que ela já causa: um dragão vermelho vira chefe de fogo */
function temaDaCriatura(criatura) {
  const danos = ['ac', 'bo', 'le'].flatMap(grupo =>
    (criatura[grupo] || []).flatMap(acao => tiposDe(acao.td + ' ' + (danosExtrasDoTexto(acao)[0] || ['', ''])[1]))
  );
  const temas = {
    fogo: 'fogo',
    frio: 'gelo',
    elétrico: 'raio',
    trovejante: 'raio',
    necrótico: 'sombra',
    veneno: 'veneno',
    ácido: 'veneno',
    psíquico: 'mente',
    radiante: 'sagrado'
  };
  return temas[danos.find(dano => temas[dano])] || 'bruto';
}
/* já nasceu chefe: tem ações lendárias ou fases */
const jaEhChefe = criatura => (criatura.le || []).some(acao => acao.n) || (criatura.fases || []).length > 0;
const vidaDoChefe = personagens => (personagens >= 6 ? 3 : personagens === 5 ? 2 : personagens === 4 ? 1.5 : 1);
const chefeParaOGrupo = (criatura, personagens) => ({
  tema: temaDaCriatura(criatura),
  vida: vidaDoChefe(personagens),
  fases: 1,
  lendarias: personagens >= 5 ? 3 : 2,
  resistencias: 2,
  covil: 0
});
const NOMES_DOS_TEMAS = {
  fogo: 'fogo',
  gelo: 'gelo',
  raio: 'tempestade',
  sombra: 'sombras',
  veneno: 'veneno',
  mente: 'mente',
  sagrado: 'luz sagrada',
  bruto: 'força bruta'
};
const chefePorExtenso = ({ tema, vida, fases, lendarias }) =>
  `chefe de ${NOMES_DOS_TEMAS[tema]}, ${fases + 1} fases, ${lendarias} ações lendárias` + (vida > 1 ? `, vida ×${String(vida).replace('.', ',')}` : '');
const linhasParaConta = linhas => linhas.map(({ k, q, chefe }) => ({ nd: (monstroDoEncontro(k) || {}).nd, q, peso: chefe ? chefe.vida : 1 }));

/* ---- a escolha ---- */
const escolheUm = lista => lista[sorteiaFace(lista.length) - 1];
/* quanto o encontro foge do pedido: 0 é perfeito; Infinity é difícil demais ou de outra dificuldade */
function distanciaDoPedido(conta, { sis, dificuldade }) {
  if (conta.d !== dificuldade) return Infinity;
  const teto = sis === '2014' ? conta.lim[dificuldade + 1] || conta.lim[dificuldade] * 1.4 : conta.lim[dificuldade];
  const piso = sis === '2014' ? conta.lim[dificuldade] : conta.lim[dificuldade - 1] || teto * 0.4;
  if (conta.aj > teto || conta.aj < piso) return Infinity;
  return Math.abs(conta.aj - (piso + (teto - piso) * 0.7)) / teto;
}
/* a melhor quantidade de uma criatura para completar o encontro */
function melhorQuantidade(fixas, k, { minimo, maximo }, pedido) {
  let melhor = null;
  for (let q = minimo; q <= maximo; q++) {
    const linhas = [...fixas, { k, q }];
    const distancia = distanciaDoPedido(encontroCalcula(pedido.sis, pedido.pcs, linhasParaConta(linhas)), pedido);
    if (distancia < (melhor ? melhor.distancia : Infinity)) melhor = { linhas, distancia };
  }
  return melhor;
}
function tentaEncontro(criaturas, pedido) {
  const personagens = pedido.pcs.length;
  const nivel = pedido.pcs.reduce((soma, n) => soma + n, 0) / personagens;
  const { jeito } = pedido;
  // quem luta sozinho pode passar um pouco do nível do grupo; bando, não
  const teto = Math.max(1, jeito === 'chefe' || jeito === 'sozinho' ? nivel + 2 : jeito === 'lider' ? nivel : nivel * 0.75);
  const principais = criaturas.filter(([, c]) => desafioEmNumero(c.nd) <= teto && XP_POR_DESAFIO[c.nd]);
  if (!principais.length) return null;
  const [chave, principal] = escolheUm(principais);
  if (jeito === 'sozinho') return melhorQuantidade([], chave, { minimo: 1, maximo: 1 }, pedido);
  if (jeito === 'bando') return melhorQuantidade([], chave, { minimo: 3, maximo: Math.max(4, personagens * 2) }, pedido);
  const chefe = jeito === 'chefe' && !jaEhChefe(principal) ? { chefe: chefeParaOGrupo(principal, personagens) } : {};
  const fracos = criaturas.filter(
    ([k, c]) =>
      k !== chave && desafioEmNumero(c.nd) <= desafioEmNumero(principal.nd) / 2 && familiaDaCriatura(c) === familiaDaCriatura(principal) && !jaEhChefe(c)
  );
  if (!fracos.length) return null;
  const proximo = Math.max(...fracos.map(([, c]) => parentesco(principal, c)));
  const [capanga] = escolheUm(fracos.filter(([, c]) => parentesco(principal, c) === proximo || sorteiaFace(4) === 1));
  return melhorQuantidade([{ k: chave, q: 1, ...chefe }], capanga, { minimo: 2, maximo: Math.max(3, personagens * 2) }, pedido);
}
/* pedido = { sis, pcs, dificuldade, jeito, familia }. Devolve as linhas do encontro ou null quando nada serve */
function sorteiaEncontro(pedido) {
  const criaturas = encontroTodos().filter(([, c]) => !/^Enxame/.test(c.tipoM || '') && (!pedido.familia || familiaDaCriatura(c) === pedido.familia));
  if (!criaturas.length || !pedido.pcs.length) return null;
  const bons = [];
  for (let tentativa = 0; tentativa < 250 && bons.length < 12; tentativa++) {
    const encontro = tentaEncontro(criaturas, pedido);
    if (encontro) bons.push(encontro);
  }
  if (!bons.length) return null;
  // entre os mais certeiros, um ao acaso: assim "Sortear outro" muda de verdade
  bons.sort((a, b) => a.distancia - b.distancia);
  return escolheUm(bons.slice(0, 6)).linhas;
}

/* ---- na janela ---- */
const seletorDoPedido = (chave, rotulo, opcoes) =>
  `<div><label for="encp-${chave}">${rotulo}</label><select id="encp-${chave}" data-encp="${chave}">` +
  opcoes
    .map(([valor, nome]) => `<option value="${esc(valor)}"${String(PEDIDO_DE_ENCONTRO[chave]) === String(valor) ? ' selected' : ''}>${esc(nome)}</option>`)
    .join('') +
  `</select></div>`;
function sorteioDeEncontroHTML() {
  const dificuldades = ENCONTRO_XP[ENCONTRO.sis].n;
  PEDIDO_DE_ENCONTRO.dificuldade = Math.min(PEDIDO_DE_ENCONTRO.dificuldade, dificuldades.length - 1);
  return (
    `<div class="card" style="padding:12px;margin-bottom:12px"><b>✨ Encontro pronto</b><div class="mini" style="margin-top:8px;align-items:end">` +
    seletorDoPedido(
      'dificuldade',
      'Dificuldade',
      dificuldades.map((nome, i) => [i, nome])
    ) +
    seletorDoPedido('jeito', 'Como é', Object.entries(JEITOS_DE_ENCONTRO)) +
    seletorDoPedido('familia', 'Criaturas', [['', 'Qualquer uma'], ...familiasDoBestiario().map(f => [f, f])]) +
    `<button class="btn pri" data-a="encsorteia">${ENCONTRO.L.length ? 'Sortear outro' : 'Sortear'}</button></div>` +
    `<p id="encErro" role="status" class="mute" style="font-size:13px;margin:6px 0 0">Escolhe pelo nível do grupo. Depois você troca o que quiser.</p></div>`
  );
}
document.addEventListener('change', evento => {
  const chave = evento.target.dataset && evento.target.dataset.encp;
  if (!chave) return;
  PEDIDO_DE_ENCONTRO[chave] = chave === 'dificuldade' ? +evento.target.value : evento.target.value;
  desenhaSugestoes(); // 175: a lista segue a dificuldade e o tipo de criatura
});
Object.assign(act, {
  encsorteia() {
    const linhas = sorteiaEncontro({ ...PEDIDO_DE_ENCONTRO, sis: ENCONTRO.sis, pcs: ENCONTRO.pcs });
    if (!linhas) {
      $('#encErro').innerHTML = '<b style="color:var(--acc)">Nenhuma combinação serve para esse grupo.</b> Mude as criaturas, o jeito ou a dificuldade.';
      return;
    }
    Object.assign(ENCONTRO, { L: linhas, id: '', nome: '' });
    abreEncontro();
    $('#modalroot [data-a=encsorteia]').focus({ preventScroll: true });
  },
  encchefe(botao) {
    const linha = ENCONTRO.L[+botao.dataset.i];
    const criatura = linha && monstroDoEncontro(linha.k);
    if (!criatura) return;
    if (linha.chefe) delete linha.chefe;
    else Object.assign(linha, { q: 1, chefe: chefeParaOGrupo(criatura, ENCONTRO.pcs.length) });
    desenhaEncontro();
    desenhaSugestoes();
  }
});
