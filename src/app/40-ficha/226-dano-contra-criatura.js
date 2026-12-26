/* ================= DANO CONTRA UM TIPO DE CRIATURA =================
   arma.contra = [{ d: '2d8', t: 'radiante', q: 'Morto-vivo' }]: dano a mais quando o alvo marcado é daquele tipo. Vem do criador de itens, do editor de
   armas ou do catálogo (ARMAS_ESPECIAIS, 197: Lâmina Solar, Vingadora Sagrada, Matadoras). Entra nos extras do ataque como os outros danos: dobra no
   crítico e respeita resistência.
   Na mesa, o tipo sai do alvo. Fora dela não há alvo: a ficha mostra um botão para dizer que ele é daquele tipo (arma.alvoTipo). */
const MAIS_DANOS_CONTRA = 5;
const CRIATURAS_DO_SW = ['Aberração', 'Constructo', 'Droide', 'Fera', 'Humanoide', 'Morto-vivo', 'Planta'];
/* o que vem entre parênteses no tipo do monstro: "Corruptor (Demônio)" */
const LINHAGENS_DE_CRIATURA = [
  'Anjo',
  'Demônio',
  'Diabo',
  'Dinossauro',
  'Elfo',
  'Gênio',
  'Goblinoide',
  'Licantropo',
  'Metamorfo',
  'Naga',
  'Ogro',
  'Orc',
  'Titã'
];
const DANO_CONTRA_VALIDO = /^(\d*d\d+|\d+)(\+\d+)?$/;

/* "Enxame de Mortos-vivos Miúdos" e "Morto-vivo (Mago)" são os dois morto-vivo */
const tipoSemPlural = tipo =>
  tiraAcentos(String(tipo || ''))
    .toLowerCase()
    .replace(/mortos-?\s?vivos|morto vivo/g, 'morto-vivo');
const ehDoTipo = (tipoDaCriatura, procurado) => !!procurado && tipoSemPlural(tipoDaCriatura).includes(tipoSemPlural(procurado));
/* personagem sem ficha de monstro conta como humanoide */
function tipoDaCriaturaDoToken(token) {
  const { mon, f } = infoDoToken(token);
  return mon ? mon.tipoM || '' : f ? 'Humanoide' : '';
}
/* todos os alvos marcados são desse tipo: a rolagem de dano é uma só para todos */
function alvosDoTipo(tipo) {
  if (!SESSAO || !MAPA.alvos || !MAPA.alvos.size) return false;
  return [...MAPA.alvos].every(id => {
    const token = MAPA.toks.get(id);
    return !!token && ehDoTipo(tipoDaCriaturaDoToken(token), tipo);
  });
}
const danosContraDaArma = arma => [
  ...((ARMAS_ESPECIAIS[chaveDaArmaEspecial(arma)] || {}).contra || []),
  ...((arma && (TALENTOS_E_ITENS.I[arma.mk] || {}).contra) || []),
  ...((arma && arma.contra) || [])
];
const danoContraPorExtenso = ({ d, t, q }) => `+${d}${t ? ' ' + t : ''} contra ${q}`;

/* soma aos extras do ataque (extrasDaArmaEspecial, 197) */
function somaDanoContra(arma, soma) {
  if (!itemFunciona(arma)) return;
  danosContraDaArma(arma)
    .filter(({ q }) => (SESSAO ? alvosDoTipo(q) : arma.alvoTipo === q))
    .forEach(({ d, t, q }) => soma(d, t || arma.tipo || '', 'contra ' + q));
}
/* ao lado do ataque, na ficha */
function danoContraNaFichaHTML(arma, indice) {
  const danos = danosContraDaArma(arma);
  if (!danos.length) return '';
  if (SESSAO) return `<small class="mute" style="display:block">${esc(danos.map(danoContraPorExtenso).join(' · '))}</small>`;
  const tipos = [...new Set(danos.map(({ q }) => q))];
  return (
    `<div class="chips" style="margin-top:4px">` +
    tipos
      .map(q => {
        const ligado = arma.alvoTipo === q;
        const dano = danos.filter(x => x.q === q).map(({ d, t }) => `+${d}${t ? ' ' + t : ''}`);
        return `<button class="chip${ligado ? ' on' : ''}" data-a="contraarma" data-v="${indice}" data-k="${esc(q)}" aria-pressed="${ligado}">vs. ${esc(q)} ${esc(dano.join(' '))}</button>`;
      })
      .join('') +
    `</div>`
  );
}

/* ---- no criador de itens e no editor de armas ---- */
function opcoesDeCriatura(atual) {
  const tipos = modoDoSite() === 'sw5e' ? CRIATURAS_DO_SW : MONSTRO_TIPOS;
  const opcao = q => `<option${q === atual ? ' selected' : ''}>${esc(q)}</option>`;
  const outras = modoDoSite() === 'sw5e' ? [] : LINHAGENS_DE_CRIATURA;
  return (
    `<option value="">Qual criatura?</option><optgroup label="Tipo">${tipos.map(opcao).join('')}</optgroup>` +
    (outras.length ? `<optgroup label="Mais específico">${outras.map(opcao).join('')}</optgroup>` : '') +
    (atual && ![...tipos, ...outras].includes(atual) ? opcao(atual) : '')
  );
}
const danosContraProntos = item =>
  (item.contra || []).map(({ d, t, q }) => ({
    d: String(d || '')
      .replace(/\s+/g, '')
      .toLowerCase(),
    t: t || '',
    q: q || ''
  }));
/* o que falta preencher: [seletor do campo, aviso], ou null */
function faltaNoDanoContra(item) {
  const danos = danosContraProntos(item);
  for (let i = 0; i < danos.length; i++) {
    const { d, t, q } = danos[i];
    if (!DANO_CONTRA_VALIDO.test(d)) return ['#iec-d' + i, 'Escreva o dano contra a criatura como 2d8.'];
    if (!t) return ['#iec-t' + i, 'Escolha o tipo do dano contra a criatura.'];
    if (!q) return ['#iec-q' + i, 'Escolha contra qual criatura é esse dano.'];
  }
  return null;
}
function leituraDoDanoContraHTML(item) {
  const danos = danosContraProntos(item);
  if (!danos.length) return '';
  const falta = faltaNoDanoContra(item);
  if (falta) return `<b>Falta:</b> ${esc(falta[1])}`;
  return `⚙ <b>No combate:</b> ${esc(danos.map(danoContraPorExtenso).join(' · '))}. Entra sozinho quando o alvo marcado é desse tipo.`;
}
function danoContraNoEditorHTML(item) {
  const danos = item.contra || [];
  const linha = ({ d, t, q }, i) =>
    `<div class="iecon"><input id="iec-d${i}" data-iec="${i}" data-k="d" value="${esc(d || '')}" placeholder="2d8" autocomplete="off" aria-label="Dano">` +
    `<select id="iec-t${i}" data-iec="${i}" data-k="t" aria-label="Tipo de dano">${opcoesDeTipoDeDano(t, 'Tipo de dano')}</select>` +
    `<span>contra</span><select id="iec-q${i}" data-iec="${i}" data-k="q" aria-label="Contra qual criatura">${opcoesDeCriatura(q)}</select>` +
    `<button class="x" data-a="iecrm" data-v="${i}" aria-label="Remover este dano">×</button></div>`;
  return (
    `<section class="ies"><h4>Dano contra criaturas</h4><p>Dano a mais só contra um tipo de criatura, como 2d8 radiante contra mortos-vivos.</p>` +
    danos.map(linha).join('') +
    (danos.length < MAIS_DANOS_CONTRA ? `<div class="iead"><button data-a="iecadd">+ Dano contra criatura</button></div>` : '') +
    `<p id="iecLe" aria-live="polite">${leituraDoDanoContraHTML(item)}</p></section>`
  );
}
const danoContraNaPrevia = (item, linhas) =>
  danosContraProntos(item)
    .filter(({ d, q }) => d && q)
    .forEach(({ d, t, q }) => linhas.push(`<b>Contra ${esc(q)}</b> +${esc(d)} ${esc(t)}`));
document.addEventListener('input', ({ target }) => {
  if (!target.dataset || target.dataset.iec === undefined || !criacaoAberta || !criacaoAberta.contra) return;
  criacaoAberta.contra[+target.dataset.iec][target.dataset.k] = target.value;
  target.classList.remove('ieer');
  $('#hberr').textContent = '';
  $('#iecLe').innerHTML = leituraDoDanoContraHTML(criacaoAberta);
  previaDoItem();
});
