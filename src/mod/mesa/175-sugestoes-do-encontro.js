/* ================= SUGESTÕES DO ENCONTRO =================
   A lista de criaturas de Montar encontro (164). Sem busca, mostra só o que serve para o grupo: quantas de cada uma dão a dificuldade escolhida, pelo
   número de personagens e pelos níveis deles. Com busca, mostra tudo o que bate com o nome e diz se é forte demais ou fraca.
   As contas de XP são as de encontroCalcula; o limite de criaturas por personagem e o de nível de desafio são escolhas do site. */
const CRIATURAS_POR_PERSONAGEM = 2;
const SUGESTOES_POR_DESAFIO = 6;
const FAIXAS_DE_SUGESTAO = [
  ['Uma basta', 1, 1],
  ['De 2 a 4', 2, 4],
  ['Em bando', 5, Infinity]
];
const pedidoDaVez = () => ({
  sis: ENCONTRO.sis,
  pcs: ENCONTRO.pcs,
  dificuldade: Math.min(PEDIDO_DE_ENCONTRO.dificuldade, ENCONTRO_XP[ENCONTRO.sis].n.length - 1)
});
/* até o nível 4 um golpe forte derruba qualquer um; depois o grupo aguenta criatura bem acima do nível */
const desafioMaximo = nivel => nivel + (nivel < 5 ? 2 : 4);
const nivelMedio = niveis => niveis.reduce((soma, n) => soma + n, 0) / (niveis.length || 1);

/* { quantas } que dão a dificuldade pedida, ou { quantas: 0, motivo: 'forte' | 'fraca' } */
function encaixeNoGrupo(nd, pedido) {
  const conta = q => encontroCalcula(pedido.sis, pedido.pcs, [{ nd, q }]);
  const sozinha = conta(1);
  if (desafioEmNumero(nd) > desafioMaximo(nivelMedio(pedido.pcs)) || sozinha.d > pedido.dificuldade) return { quantas: 0, motivo: 'forte' };
  let melhor = { quantas: 0, distancia: Infinity };
  for (let quantas = 1; quantas <= pedido.pcs.length * CRIATURAS_POR_PERSONAGEM; quantas++) {
    const distancia = distanciaDoPedido(conta(quantas), pedido);
    if (distancia < melhor.distancia) melhor = { quantas, distancia };
  }
  return melhor.quantas ? melhor : { quantas: 0, motivo: 'fraca' };
}
/* a conta só depende do nível de desafio: uma por ND serve para a lista toda */
function encaixesDoGrupo(pedido) {
  const prontos = new Map();
  return nd => {
    const chave = String(nd);
    if (!prontos.has(chave)) prontos.set(chave, encaixeNoGrupo(chave, pedido));
    return prontos.get(chave);
  };
}

/* ---- na janela ---- */
function criaturaDaListaHTML([chave, criatura, minha], { quantas, motivo }, dificuldade) {
  const serve = quantas ? `${quantas} para luta ${dificuldade}` : motivo === 'forte' ? 'forte demais para esta luta' : 'fraca para o grupo';
  const cor = quantas ? 'light-dark(#22734d,#5ec492)' : motivo === 'forte' ? 'var(--acc)' : 'var(--mute)';
  return (
    `<button class="enci" data-a="encmais" data-v="${esc(chave)}"><b>${esc(criatura.nome)}</b>` +
    `<small>ND ${esc(criatura.nd)} · ${(XP_POR_DESAFIO[criatura.nd] || 0).toLocaleString('pt-BR')} XP${minha ? ' · sua' : ''} · <i style="font-style:normal;color:${cor}">${serve}</i></small>` +
    `<span aria-hidden="true">+</span></button>`
  );
}
function grupoPorExtenso(niveis) {
  const menor = Math.min(...niveis);
  const maior = Math.max(...niveis);
  return `${niveis.length} ${niveis.length > 1 ? 'personagens' : 'personagem'} de ${menor === maior ? 'nível ' + menor : `níveis ${menor} a ${maior}`}`;
}
/* algumas de cada nível de desafio, para a lista não encher só com as mais fortes; as criadas pelo mestre entram todas */
function algumasDeCadaDesafio(criaturas) {
  const vistas = {};
  return criaturas.filter(([, { nd }, minha]) => minha || (vistas[nd] = (vistas[nd] || 0) + 1) <= SUGESTOES_POR_DESAFIO);
}
function sugestoesDoEncontroHTML(pedido, encaixe, dificuldade) {
  const { familia } = PEDIDO_DE_ENCONTRO;
  const servem = algumasDeCadaDesafio(
    encontroTodos()
      .filter(([, criatura]) => (!familia || familiaDaCriatura(criatura) === familia) && encaixe(criatura.nd).quantas)
      .sort((a, b) => b[2] - a[2] || desafioEmNumero(b[1].nd) - desafioEmNumero(a[1].nd) || a[1].nome.localeCompare(b[1].nome, 'pt'))
  );
  const faixas = FAIXAS_DE_SUGESTAO.map(([titulo, de, ate]) => {
    const lista = servem.filter(([, { nd }]) => encaixe(nd).quantas >= de && encaixe(nd).quantas <= ate);
    if (!lista.length) return '';
    return `<h4 style="margin:8px 0 0">${titulo}</h4>${lista.map(linha => criaturaDaListaHTML(linha, encaixe(linha[1].nd), dificuldade)).join('')}`;
  }).join('');
  return (
    `<p style="margin:0;font-size:14px"><b>Para ${grupoPorExtenso(pedido.pcs)}</b>, luta ${dificuldade}${familia ? ', só ' + esc(familia) : ''}. ` +
    `<span class="mute">Para ver outras, busque pelo nome.</span></p>` +
    (faixas || '<p class="mute" style="font-size:14px">Nenhuma criatura serve assim. Mude a dificuldade ou o tipo de criatura.</p>')
  );
}
function buscaDoEncontroHTML(busca, encaixe, dificuldade) {
  const [, desafio] = busca.match(/\bnd\s*(\d+(?:\/\d)?)/) || [];
  const texto = busca.replace(/\bnd\s*\S*/, '').trim();
  const comeca = ({ nome }) => ((' ' + tiraAcentos(nome)).includes(' ' + texto) ? 1 : 0);
  return (
    encontroTodos()
      .filter(
        ([, { nome, en, tipoM, nd }]) => (!desafio || String(nd) === desafio) && (!texto || tiraAcentos(`${nome} ${en || ''} ${tipoM || ''}`).includes(texto))
      )
      .sort((a, b) => b[2] - a[2] || (texto ? comeca(b[1]) - comeca(a[1]) : 0) || a[1].nome.localeCompare(b[1].nome, 'pt'))
      .slice(0, 40)
      .map(linha => criaturaDaListaHTML(linha, encaixe(linha[1].nd), dificuldade))
      .join('') || '<p class="mute" style="font-size:14px">Nenhuma criatura com isso.</p>'
  );
}
function encontroBuscaHTML() {
  const pedido = pedidoDaVez();
  if (!pedido.pcs.length) return '<p class="mute" style="font-size:14px">Escreva os níveis do grupo para ver as sugestões.</p>';
  const encaixe = encaixesDoGrupo(pedido);
  const dificuldade = ENCONTRO_XP[pedido.sis].n[pedido.dificuldade].toLowerCase();
  const busca = tiraAcentos(ENCONTRO.q).trim();
  return busca ? buscaDoEncontroHTML(busca, encaixe, dificuldade) : sugestoesDoEncontroHTML(pedido, encaixe, dificuldade);
}
/* a lista não é refeita ao somar uma criatura: ela mudaria de lugar debaixo do dedo */
function desenhaSugestoes() {
  const lista = $('#encS');
  if (!lista) return;
  lista.innerHTML = encontroBuscaHTML();
  lista.scrollTop = 0;
}
