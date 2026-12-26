/* ================= MESA NOVA: TRÊS PASSOS =================
   Quem mestra e abre um mapa vazio vê o que falta para começar. Aparece só se não há imagem nem criatura, some quando os três passos
   estão feitos ou quando a pessoa fecha (guardado por mesa, neste navegador). */
const chaveDoGuia = () => 'guiaMesa.' + SESSAO.id;
function guiaDispensado() {
  try {
    return localStorage.getItem(chaveDoGuia()) === '1';
  } catch (e) {
    return false;
  }
}
function dispensaGuia() {
  MAPA.guia = false;
  try {
    localStorage.setItem(chaveDoGuia(), '1');
  } catch (e) {}
  desenhaGuiaDaMesa();
}
const temCriatura = () => [...MAPA.toks.values()].some(token => !token.membro);
/* undefined = o mapa e os tokens ainda não chegaram do banco; depois, a decisão vale até sair da mesa */
function guiaLigado() {
  if (!SESSAO || TV || !SESSAO.souMestre) return false;
  if (MAPA.guia === undefined && MAPA.lastMeta && MAPA.lastPoll)
    MAPA.guia = !MAPA.img && !temCriatura() && !iniciativaAberta() && !iniciativaLigada() && !guiaDispensado();
  return !!MAPA.guia;
}
function passosDoGuia() {
  return [
    { feito: !!MAPA.img, titulo: 'Coloque o mapa', texto: 'Escolha a imagem do lugar da cena.', acao: 'mpmapa', botao: 'Escolher imagem' },
    {
      feito: membrosDaMesa.length > 1,
      titulo: 'Chame os jogadores',
      texto: `Mande o convite ou passe o código ${SESSAO.id}.`,
      acao: 'sescopia',
      botao: 'Copiar convite'
    },
    { feito: temCriatura(), titulo: 'Ponha as criaturas', texto: 'Crie um token ou monte um encontro inteiro.', acao: 'mptoknovo', botao: 'Novo token' }
  ];
}
function guiaDaMesaHTML() {
  if (!guiaLigado() || iniciativaAberta() || iniciativaLigada()) return ''; // a luta começou sem mapa: o guia não pode tapar as criaturas
  const passos = passosDoGuia();
  if (passos.every(passo => passo.feito)) return '';
  const proximo = passos.findIndex(passo => !passo.feito);
  const linhas = passos.map((passo, i) => {
    const botoes = passo.feito
      ? ''
      : `<button class="btn sm${i === proximo ? ' pri' : ''}" data-a="${passo.acao}">${passo.botao}</button>` +
        (passo.acao === 'mptoknovo' ? `<button class="btn sm" data-a="${mesaEhCyberpunk(SESSAO) ? 'cpGerador' : 'encabrir'}">Montar encontro</button>` : '');
    return (
      `<li class="${passo.feito ? 'feito' : ''}"><span class="gun" aria-hidden="true">${passo.feito ? '✓' : i + 1}</span>` +
      `<div><b>${passo.titulo}</b>${passo.feito ? '<span class="sr"> (feito)</span>' : `<small>${esc(passo.texto)}</small><div class="gub">${botoes}</div>`}</div></li>`
    );
  });
  // com a imagem ou as criaturas no lugar, o guia sai do meio para não tapar o mapa
  return (
    `<section class="guia${MAPA.img || temCriatura() ? ' canto' : ''}" aria-label="Preparar a mesa"><div class="gut"><b>Preparar a mesa</b>` +
    `<button class="x" data-a="mpguiafecha" aria-label="Fechar o guia" title="Fechar o guia">×</button></div><ol>${linhas.join('')}</ol></section>`
  );
}
function desenhaGuiaDaMesa() {
  const caixa = $('#mpGuia');
  if (!caixa) return;
  const html = guiaDaMesaHTML();
  if (caixa._html === html) return;
  caixa._html = html;
  caixa.innerHTML = html;
}
