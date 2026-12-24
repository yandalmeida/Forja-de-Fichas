/* base de condução da ficha para um tipo de veículo: REF + perícia (+ Moto do Nômade) */
function cpBaseConducao(ficha, chaveDoVeiculo) {
  const veiculo = veiculoDoCatalogo(chaveDoVeiculo);
  const pericia = PERICIA_DO_VEICULO[veiculo ? veiculo[2] : 'terra'];
  const calculo = cpCalcula(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const moto = ficha.cp.papel === 'nomade' ? ficha.cp.hab : 0;
  const nomePericia = (cpPericiaDe(pericia) || [0, 'Condução'])[1];
  return {
    base: calculo.at.ref + nivel + moto,
    modificador: calculo.mod,
    partes: [['REF', calculo.at.ref], [nomePericia, nivel], ...(moto ? [['Moto', moto]] : [])]
  };
}

/* bloco do painel de quem está dirigindo: condução básica e manobras */
let cpManobraEscolhida = '';
document.addEventListener('change', evento => {
  if (evento.target && evento.target.matches && evento.target.matches('[data-perseman]')) cpManobraEscolhida = evento.target.value;
});
function cpPerseguicaoHTML(motorista, veiculoToken) {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  if (!ficha || !ehCpr(ficha) || motorista.dono !== usuarioLogado.id) return '';
  const conducao = cpBaseConducao(ficha, veiculoToken.dados.veic);
  const precisaAcao = conducao.base <= 9;
  const basico = precisaAcao
    ? `<button class="btn sm" data-a="cpConduz"` +
      ` data-v="${esc(veiculoToken.dados.veic)}">Manter o controle (DV 10)</button>\n       ` +
      `<small class="mute">Base ${conducao.base}: dirigir gasta a sua Ação toda rodada.</small>`
    : `<small class="mute">Base ${conducao.base}: dirigir é só movimento (não gasta a Ação).</small>`;
  /* a escolha fica guardada: o painel do token é redesenhado a cada mudança da mesa e a lista voltaria para a primeira */
  const manobras = (CPR.MANOBRAS || [])
    .map(([nome, dv]) => {
      const valor = dv + '|' + nome;
      return `<option value="${esc(valor)}"${valor === cpManobraEscolhida ? ' selected' : ''}>${esc(nome)} (DV ${dv})</option>`;
    })
    .join('');
  return (
    `<div class="mpmont cpperse">${basico}\n    <span class="row" style="gap:6px;flex-wrap:nowrap">` +
    `<select data-perseman aria-label="Manobra">${manobras}</select>\n    ` +
    `<button class="btn sm" data-a="cpManobraMesa" data-v="${esc(veiculoToken.dados.veic)}">Manobrar</button></span>\n    ` +
    `<small class="mute">Manobra gasta a Ação e o Movimento; errar faz perder o controle. Ligar o veículo custa uma Ação e` +
    ` põe você no topo da iniciativa.</small></div>`
  );
}

/* app do mestre: quando o token de quem agarra anda, o agarrado anda junto (mesmo deslocamento) */
const cpAgarraUltimaPosicao = new Map();
function cpAgarraVigia() {
  if (!SESSAO || !SESSAO.souMestre || !MAPA || !MAPA.toks) return;
  for (const token of MAPA.toks.values()) {
    const alvoId = token.dados && token.dados.agarra;
    const alvo = alvoId && MAPA.toks.get(alvoId);
    if (!alvo) {
      cpAgarraUltimaPosicao.delete(token.id);
      continue;
    }
    const antes = cpAgarraUltimaPosicao.get(token.id);
    cpAgarraUltimaPosicao.set(token.id, { x: token.x, y: token.y });
    if (!antes || (antes.x === token.x && antes.y === token.y)) continue;
    const x = alvo.x + (token.x - antes.x);
    const y = alvo.y + (token.y - antes.y);
    alvo.x = x;
    alvo.y = y;
    gravaColunasDoToken(alvo.id, { x, y });
    if (typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
  }
}
