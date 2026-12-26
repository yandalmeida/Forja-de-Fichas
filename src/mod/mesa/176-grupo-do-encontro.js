/* ================= O GRUPO DO ENCONTRO =================
   De onde Montar encontro (164) tira o grupo: das fichas de quem está na mesa, ou dos níveis que o mestre escreve.
   Pela mesa, cada personagem conta pela força da ficha: o nível, mais ou menos o que o acerto, o dano, a defesa e a vida têm fora do normal do nível.
   O "normal do nível" e o peso de cada coisa são estimativas do site, não de livro; por isso a tela sempre diz o motivo e dá para contar só o nível. */
const GRUPO_DO_ENCONTRO = { modo: 'mesa', fora: new Set(), forca: true };
const FORCA_A_MAIS = 3;
const FORCA_A_MENOS = -2;
/* [a partir do nível, acerto, dano por rodada, CA] de um personagem comum, sem item mágico forte */
const NORMAL_DO_NIVEL = [
  [17, 11, 38, 18],
  [13, 10, 30, 18],
  [11, 9, 28, 17],
  [9, 9, 20, 17],
  [8, 8, 19, 17],
  [5, 7, 18, 16],
  [4, 6, 10, 15],
  [1, 5, 8, 15]
];
const vidaNormal = nivel => 10 + 6.5 * (nivel - 1);

/* o melhor acerto (arma ou magia) e o maior dano de arma numa rodada */
function ataqueDaFichaEmNumeros(ficha, contas) {
  const golpes = (ficha.armas || []).filter(arma => arma && arma.nome).map(arma => contaDoAtaque(ficha, arma, contas));
  const magias = (contas.casters || []).map(({ atk }) => +atk || 0);
  return {
    acerto: Math.max(0, ...golpes.map(({ hit }) => +hit || 0), ...magias),
    dano: Math.max(0, ...golpes.map(({ dmg }) => mediaDosDados(dmg))) * quantosAtaques(ficha)
  };
}
/* { nivel, ajuste, motivos }: nivel é o que entra na conta do encontro */
function forcaDoPersonagem(ficha, contas) {
  const nivel = nivelDaFicha(ficha);
  const [, acertoNormal, danoNormal, caNormal] = NORMAL_DO_NIVEL.find(([de]) => nivel >= de) || NORMAL_DO_NIVEL[NORMAL_DO_NIVEL.length - 1];
  const { acerto, dano } = ataqueDaFichaEmNumeros(ficha, contas);
  // ficha sem ataque anotado não perde força por isso; e dano baixo de arma não pesa: quem conjura quase não usa arma
  const partes = [
    [acerto ? (acerto - acertoNormal) * 0.5 : 0, 'acerta mais', 'acerta menos'],
    [Math.max(0, dano / danoNormal - 1.3), 'bate mais forte', ''],
    [((+contas.ca || 10) - caNormal) * 0.3, 'defesa alta', 'defesa baixa'],
    [((+contas.pv || 1) / vidaNormal(nivel) - 1) * 1.5, 'muita vida', 'pouca vida'],
    [ehGestalt(ficha) ? 1 : 0, 'gestalt', '']
  ];
  // só a parte inteira conta: diferença pequena é o jeito da classe, não força
  const ajuste = Math.max(FORCA_A_MENOS, Math.min(FORCA_A_MAIS, Math.trunc(partes.reduce((soma, [peso]) => soma + peso, 0))));
  const motivos = partes
    .filter(([peso]) => ajuste && Math.sign(peso) === Math.sign(ajuste) && Math.abs(peso) >= 0.3)
    .sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))
    .slice(0, 2)
    .map(([, mais, menos]) => (ajuste > 0 ? mais : menos));
  return { nivel: Math.max(1, Math.min(20, nivel + ajuste)), ajuste, motivos };
}

const grupoVemDaMesa = () => GRUPO_DO_ENCONTRO.modo === 'mesa' && personagensDaMesa().length > 0;
const personagensQueLutam = () => personagensDaMesa().filter(({ id }) => !GRUPO_DO_ENCONTRO.fora.has(id));
const nivelQueConta = ({ nivel, forca }) => (GRUPO_DO_ENCONTRO.forca ? forca.nivel : nivel);
/* chamado a cada desenho: quem subiu de nível ou entrou depois já conta */
function atualizaGrupoDoEncontro() {
  // outra mesa, ou a primeira vez: volta a ler as fichas
  if (!ENCONTRO.pcs) {
    GRUPO_DO_ENCONTRO.modo = 'mesa';
    GRUPO_DO_ENCONTRO.fora.clear();
  }
  if (grupoVemDaMesa()) ENCONTRO.pcs = personagensQueLutam().map(nivelQueConta);
  else if (!ENCONTRO.pcs) ENCONTRO.pcs = [1, 1, 1, 1];
}

/* ---- na janela ---- */
function personagemDoGrupoHTML(personagem) {
  const { id, nome, nivel, forca } = personagem;
  const dentro = !GRUPO_DO_ENCONTRO.fora.has(id);
  const conta = GRUPO_DO_ENCONTRO.forca && forca.ajuste ? `nível ${nivel}, conta como ${forca.nivel}: ${forca.motivos.join(', ')}` : `nível ${nivel}`;
  return (
    `<button class="encpc${dentro ? ' on' : ''}" data-a="encquem" data-v="${esc(id)}" aria-pressed="${dentro}">` +
    `<b>${esc(nome)}</b><small>${dentro ? esc(conta) : 'fora desta luta'}</small></button>`
  );
}
function grupoDaMesaHTML() {
  const personagens = personagensDaMesa();
  const semFicha = membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre).length - personagens.length;
  return (
    `<div class="encpcs">${personagens.map(personagemDoGrupoHTML).join('')}</div>` +
    `<label class="encforca"><input type="checkbox" data-encforca${GRUPO_DO_ENCONTRO.forca ? ' checked' : ''}> Contar a força da ficha, não só o nível</label>` +
    `<p class="mute" style="font-size:13px;margin:4px 0 0">Toque em quem não vai lutar para tirar da conta.` +
    (semFicha > 0 ? ` ${semFicha} ${semFicha > 1 ? 'jogadores estão' : 'jogador está'} na mesa sem ficha.` : '') +
    `</p>`
  );
}
function grupoDoEncontroHTML() {
  const daMesa = grupoVemDaMesa();
  const aberta = (modo, rotulo, desligado = '') =>
    `<button data-a="encgrupo" data-v="${modo}" class="${(modo === 'mesa') === daMesa ? 'on' : ''}" aria-pressed="${(modo === 'mesa') === daMesa}"${desligado}>${rotulo}</button>`;
  const ninguem = !personagensDaMesa().length;
  return (
    `<div class="seg encmodo">${aberta('mesa', 'Quem está na mesa', ninguem ? ' disabled' : '')}${aberta('niveis', 'Escolher os níveis')}</div>` +
    (daMesa
      ? grupoDaMesaHTML()
      : `<label for="enc-p">Níveis do grupo</label>` +
        `<input id="enc-p" inputmode="numeric" value="${esc(ENCONTRO.pcs.join(', '))}" placeholder="Ex.: 5, 5, 4, 5">` +
        (ninguem
          ? `<p class="mute" style="font-size:13px;margin:4px 0 0">Ninguém trouxe ficha para a mesa ainda. Quando trouxer, o grupo aparece aqui.</p>`
          : ''))
  );
}
function redesenhaGrupoDoEncontro() {
  atualizaGrupoDoEncontro();
  const lugar = $('#encG');
  if (lugar) lugar.innerHTML = grupoDoEncontroHTML();
  desenhaEncontro();
  desenhaSugestoes();
}
document.addEventListener('change', ({ target }) => {
  if (!target.matches || !target.matches('[data-encforca]')) return;
  GRUPO_DO_ENCONTRO.forca = target.checked;
  redesenhaGrupoDoEncontro();
  $('#encG [data-encforca]').focus({ preventScroll: true });
});
Object.assign(act, {
  encgrupo({ dataset }) {
    // ao trocar, os níveis da mesa já vêm escritos: o mestre só muda o que quiser
    if (dataset.v === 'niveis' && grupoVemDaMesa()) ENCONTRO.pcs = personagensQueLutam().map(({ nivel }) => nivel);
    GRUPO_DO_ENCONTRO.modo = dataset.v;
    redesenhaGrupoDoEncontro();
  },
  encquem({ dataset }) {
    const { fora } = GRUPO_DO_ENCONTRO;
    if (!fora.delete(dataset.v)) fora.add(dataset.v);
    redesenhaGrupoDoEncontro();
    const botao = [...document.querySelectorAll('#encG .encpc')].find(b => b.dataset.v === dataset.v);
    if (botao) botao.focus({ preventScroll: true });
  }
});
