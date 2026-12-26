/* ================= SUGESTÕES DO ENCONTRO =================
   A lista de criaturas de Montar encontro (164). Sem busca, mostra só o que serve para o grupo: quantas de cada uma dão a dificuldade escolhida, pelo
   número de personagens e pelos níveis deles. Com criaturas já escolhidas, mostra o que ainda cabe
   para chegar à dificuldade, primeiro as da mesma família. Com busca, mostra tudo o que bate com o nome e diz se é forte demais ou fraca.
   As contas de XP são as de encontroCalcula; o limite de criaturas por personagem e o de nível de desafio são escolhas do site. */
const CRIATURAS_POR_PERSONAGEM = 2;
const SUGESTOES_POR_DESAFIO = 6;
const SUGESTOES_QUE_COMBINAM = 8;
const ESPERA_ENTRE_TOQUES = 900;
/* [título, título quando a luta já tem criaturas, de, até] */
const FAIXAS_DE_SUGESTAO = [
  ['Uma basta', 'Mais uma', 1, 1],
  ['De 2 a 4', 'Mais 2 a 4', 2, 4],
  ['Em bando', 'Mais um bando', 5, Infinity]
];
const pedidoDaVez = () => ({
  sis: ENCONTRO.sis,
  pcs: ENCONTRO.pcs,
  fixas: linhasParaConta(ENCONTRO.L), // o que já está na luta
  dificuldade: Math.min(PEDIDO_DE_ENCONTRO.dificuldade, ENCONTRO_XP[ENCONTRO.sis].n.length - 1)
});
/* até o nível 4 um golpe forte derruba qualquer um; depois o grupo aguenta criatura bem acima do nível */
const desafioMaximo = nivel => nivel + (nivel < 5 ? 2 : 4);
const nivelMedio = niveis => niveis.reduce((soma, n) => soma + n, 0) / (niveis.length || 1);

/* { quantas } que dão a dificuldade pedida, ou { quantas: 0, motivo: 'forte' | 'cheia' | 'fraca' } */
function encaixeNoGrupo(nd, pedido) {
  const fixas = pedido.fixas || [];
  const conta = q => encontroCalcula(pedido.sis, pedido.pcs, [...fixas, { nd, q }]);
  const vagas = pedido.pcs.length * CRIATURAS_POR_PERSONAGEM - fixas.reduce((soma, { q }) => soma + q, 0);
  if (desafioEmNumero(nd) > desafioMaximo(nivelMedio(pedido.pcs))) return { quantas: 0, motivo: 'forte' };
  if (vagas < 1 || conta(1).d > pedido.dificuldade) return { quantas: 0, motivo: fixas.length ? 'cheia' : 'forte' };
  let melhor = { quantas: 0, distancia: Infinity };
  for (let quantas = 1; quantas <= vagas; quantas++) {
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
const PORQUE_NAO_SERVE = { forte: 'forte demais para esta luta', cheia: 'não cabe mais nesta luta', fraca: 'fraca para o grupo' };
function criaturaDaListaHTML([chave, criatura, minha], { quantas, motivo }, dificuldade) {
  const jaTem = ENCONTRO.L.length > 0;
  const serve = quantas ? (jaTem ? `mais ${quantas} para luta ${dificuldade}` : `${quantas} para luta ${dificuldade}`) : PORQUE_NAO_SERVE[motivo];
  const cor = quantas ? 'light-dark(#22734d,#5ec492)' : motivo === 'fraca' ? 'var(--mute)' : 'var(--acc)';
  return (
    `<div class="encsu"><button class="enci" data-a="encmais" data-v="${esc(chave)}"><b>${esc(criatura.nome)}</b>` +
    `<small>ND ${esc(criatura.nd)} · ${(XP_POR_DESAFIO[criatura.nd] || 0).toLocaleString('pt-BR')} XP${minha ? ' · sua' : ''} · <i style="font-style:normal;color:${cor}">${serve}</i></small>` +
    `<span aria-hidden="true">+</span></button>` +
    (quantas > 1
      ? `<button class="btn sm ghost" data-a="encmais" data-v="${esc(chave)}" data-q="${quantas}" title="Pôr ${quantas} de uma vez" aria-label="Pôr ${quantas} ${esc(criatura.nome)}">+${quantas}</button>`
      : '') +
    `</div>`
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
/* quanto a criatura combina com as que já estão na luta: 0 quando é de outra família */
function combinaCom(criatura, escolhidas) {
  return Math.max(0, ...escolhidas.filter(c => familiaDaCriatura(c) === familiaDaCriatura(criatura)).map(c => 1 + parentesco(c, criatura)));
}
const blocoDeSugestoesHTML = (titulo, lista, encaixe, dificuldade) =>
  lista.length ? `<h4 style="margin:8px 0 0">${titulo}</h4>${lista.map(linha => criaturaDaListaHTML(linha, encaixe(linha[1].nd), dificuldade)).join('')}` : '';
function cabecalhoDasSugestoesHTML(pedido, dificuldade) {
  const { familia } = PEDIDO_DE_ENCONTRO;
  const atual = encontroCalcula(pedido.sis, pedido.pcs, pedido.fixas);
  const so = familia ? ', só ' + esc(familia) : '';
  if (!atual.n) return `<b>Para ${grupoPorExtenso(pedido.pcs)}</b>, luta ${dificuldade}${so}.`;
  if (atual.d === pedido.dificuldade) return `<b>A luta já está ${dificuldade}.</b> Ainda cabe${so}:`;
  return `<b>Para chegar a uma luta ${dificuldade}</b>${so}:`;
}
function sugestoesDoEncontroHTML(pedido, encaixe, dificuldade) {
  const { familia } = PEDIDO_DE_ENCONTRO;
  const atual = encontroCalcula(pedido.sis, pedido.pcs, pedido.fixas);
  if (atual.n && atual.d > pedido.dificuldade)
    return `<p style="margin:0;font-size:14px"><b>A luta já passou de ${dificuldade}.</b> <span class="mute">Tire alguma criatura ou escolha outra dificuldade.</span></p>`;
  const escolhidas = ENCONTRO.L.map(({ k }) => monstroDoEncontro(k)).filter(Boolean);
  const servem = encontroTodos()
    .filter(([, criatura]) => (!familia || familiaDaCriatura(criatura) === familia) && encaixe(criatura.nd).quantas)
    .sort((a, b) => b[2] - a[2] || desafioEmNumero(b[1].nd) - desafioEmNumero(a[1].nd) || a[1].nome.localeCompare(b[1].nome, 'pt'));
  const combinam = servem
    .map(linha => ({ linha, combina: combinaCom(linha[1], escolhidas) }))
    .filter(({ combina }) => combina)
    .sort((a, b) => b.combina - a.combina)
    .slice(0, SUGESTOES_QUE_COMBINAM)
    .map(({ linha }) => linha);
  const outras = algumasDeCadaDesafio(servem.filter(linha => !combinam.includes(linha)));
  const nomes = [...new Set(escolhidas.map(({ nome }) => nome))];
  const blocos =
    blocoDeSugestoesHTML(`Combinam com ${nomes.length > 2 ? 'as que já estão' : esc(emLista(nomes))}`, combinam, encaixe, dificuldade) +
    FAIXAS_DE_SUGESTAO.map(([primeira, completa, de, ate]) => {
      const lista = outras.filter(([, { nd }]) => encaixe(nd).quantas >= de && encaixe(nd).quantas <= ate);
      return blocoDeSugestoesHTML(atual.n ? completa : primeira, lista, encaixe, dificuldade);
    }).join('');
  return (
    `<p style="margin:0;font-size:14px">${cabecalhoDasSugestoesHTML(pedido, dificuldade)} <span class="mute">Para ver outras, busque pelo nome.</span></p>` +
    (blocos ||
      `<p class="mute" style="font-size:14px">${atual.n ? 'Não cabe mais nenhuma criatura.' : 'Nenhuma criatura serve assim. Mude a dificuldade ou o tipo de criatura.'}</p>`)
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
  if (!pedido.pcs.length)
    return `<p class="mute" style="font-size:14px">${grupoVemDaMesa() ? 'Escolha quem vai lutar' : 'Escreva os níveis do grupo'} para ver as sugestões.</p>`;
  const encaixe = encaixesDoGrupo(pedido);
  const dificuldade = ENCONTRO_XP[pedido.sis].n[pedido.dificuldade].toLowerCase();
  const busca = tiraAcentos(ENCONTRO.q).trim();
  return busca ? buscaDoEncontroHTML(busca, encaixe, dificuldade) : sugestoesDoEncontroHTML(pedido, encaixe, dificuldade);
}
let relogioDasSugestoes = 0;
function desenhaSugestoes() {
  clearTimeout(relogioDasSugestoes);
  const lista = $('#encS');
  if (!lista) return;
  const focado = lista.contains(document.activeElement) ? document.activeElement.dataset.v : '';
  lista.innerHTML = encontroBuscaHTML();
  if (!ENCONTRO.q) lista.scrollTop = 0;
  const mesmo = focado && [...lista.querySelectorAll('.enci')].find(b => b.dataset.v === focado);
  if (mesmo) mesmo.focus({ preventScroll: true });
}
/* ao somar criaturas, a lista espera os toques pararem: senão ela mudaria de lugar debaixo do dedo */
function sugestoesDaquiAPouco() {
  clearTimeout(relogioDasSugestoes);
  relogioDasSugestoes = setTimeout(desenhaSugestoes, ESPERA_ENTRE_TOQUES);
}
