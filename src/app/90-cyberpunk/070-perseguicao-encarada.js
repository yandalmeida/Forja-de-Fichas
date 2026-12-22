/* ================= PERSEGUIÇÃO (veículos na mesa) E ENCARADA =================
   Regras de veículo do livro, com palavras próprias:
   - quem dirige com REF + perícia de condução (+ Moto, no Nômade) até 9 gasta a Ação toda rodada num teste DV 10 para não
     perder o controle; acima de 9, dirigir é só movimento;
   - manobra (curva fechada, cavalo de pau, salto...) gasta a Ação e o Movimento: errar o DV faz perder o controle;
   - ligar o veículo custa uma Ação e põe o motorista no topo da iniciativa.
   Encarada: os dois rolam FRI (COOL; na ficha a chave é `cool`, no catálogo de inimigos é `fri`) + Reputação + 1d10; quem perde recua ou fica com −2 contra quem venceu até derrotá-lo uma vez. */

/* rola contra um DV e diz se passou: no Cyberpunk é preciso superar o DV (empatar não basta) */
function cpTesteContraDV(rotulo, base, modificador, partes, dv, seFalhar) {
  const rolagem = cpRola(base + modificador);
  const termos = [...partes, ...(modificador ? [[modificador < 0 ? 'ferimento' : 'modificador', modificador]] : [])];
  const passou = rolagem.total > dv;
  const resultado = passou ? '<br><b>Passou.</b>' : `<br><b>Falhou${seFalhar ? ': ' + esc(seFalhar) : '.'}</b>`;
  show({label: rotulo + ' (DV ' + dv + ')', total: rolagem.total, det: cpConta(rolagem, termos) + resultado,
    isCrit: rolagem.explode, critTxt: rolagem.explode ? 'explodiu' : '', nat: rolagem.implode ? 1 : undefined});
  return passou;
}

/* base de condução da ficha para um tipo de veículo: REF + perícia (+ Moto do Nômade) */
function cpBaseConducao(ficha, chaveDoVeiculo) {
  const veiculo = veiculoDoCatalogo(chaveDoVeiculo);
  const pericia = PERICIA_DO_VEICULO[veiculo ? veiculo[2] : 'terra'];
  const calculo = cpCalc(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const moto = ficha.cp.papel === 'nomade' ? ficha.cp.hab : 0;
  const nomePericia = (cpPerDe(pericia) || [0, 'Condução'])[1];
  return {
    base: calculo.at.ref + nivel + moto,
    modificador: calculo.mod,
    partes: [['REF', calculo.at.ref], [nomePericia, nivel], ...(moto ? [['Moto', moto]] : [])],
  };
}

/* bloco do painel de quem está dirigindo: condução básica e manobras */
let cpManobraEscolhida = '';
document.addEventListener('change', evento => {
  if (evento.target && evento.target.matches && evento.target.matches('[data-perseman]')) cpManobraEscolhida = evento.target.value;
});
function cpPerseguicaoHTML(motorista, veiculoToken) {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  if (!ficha || !ehCpr(ficha) || motorista.dono !== SBuser.id) return '';
  const conducao = cpBaseConducao(ficha, veiculoToken.dados.veic);
  const precisaAcao = conducao.base <= 9;
  const basico = precisaAcao
    ? `<button class="btn sm" data-a="cpConduz" data-v="${esc(veiculoToken.dados.veic)}">Manter o controle (DV 10)</button>
       <small class="mute">Base ${conducao.base}: dirigir gasta a sua Ação toda rodada.</small>`
    : `<small class="mute">Base ${conducao.base}: dirigir é só movimento (não gasta a Ação).</small>`;
  /* a escolha fica guardada: o painel do token é redesenhado a cada mudança da mesa e a lista voltaria para a primeira */
  const manobras = (CPR.MANOBRAS || []).map(([nome, dv]) => {
    const valor = dv + '|' + nome;
    return `<option value="${esc(valor)}"${valor === cpManobraEscolhida ? ' selected' : ''}>${esc(nome)} (DV ${dv})</option>`;
  }).join('');
  return `<div class="mpmont cpperse">${basico}
    <span class="row" style="gap:6px;flex-wrap:nowrap"><select data-perseman aria-label="Manobra">${manobras}</select>
    <button class="btn sm" data-a="cpManobraMesa" data-v="${esc(veiculoToken.dados.veic)}">Manobrar</button></span>
    <small class="mute">Manobra gasta a Ação e o Movimento; errar faz perder o controle. Ligar o veículo custa uma Ação e põe você no topo da iniciativa.</small></div>`;
}

/* ---------- Encarada ---------- */
function cpEncaradaDaFicha(ficha) {
  const calculo = cpCalc(ficha);
  return {nome: ficha.nome || 'Você', base: calculo.at.cool + (+ficha.cp.rep || 0), modificador: calculo.mod,
    partes: [['FRI', calculo.at.cool], ['Reputação', +ficha.cp.rep || 0]]};
}
/* lado do alvo marcado no mapa, quando é um PNJ do catálogo (sem reputação) */
function cpEncaradaDoAlvo() {
  if (!SES || !MP.alvos || MP.alvos.size !== 1) return null;
  const alvo = MP.toks.get([...MP.alvos][0]);
  const inimigo = alvo && alvo.dados && alvo.dados.ini && typeof cpIniDe === 'function' ? cpIniDe(alvo.dados.ini) : null;
  if (!inimigo || inimigo.at.fri == null) return null;
  return {nome: nomeVisto(alvo), base: inimigo.at.fri, modificador: 0, partes: [['FRI', inimigo.at.fri]]};
}

function cpEncarada() {
  const ficha = (view !== 'ficha' && SES && typeof minhaFicha === 'function' && minhaFicha()) || F();
  if (!ficha || !ehCpr(ficha)) return;
  const meu = cpEncaradaDaFicha(ficha);
  const outro = cpEncaradaDoAlvo();
  const minha = cpRola(meu.base + meu.modificador);
  const linhaMinha = `<b>${esc(meu.nome)}</b>: ${cpConta(minha, meu.partes)}`;
  if (!outro) {
    show({label: 'Encarada', total: minha.total, det: linhaMinha + '<br>O outro lado rola FRI + Reputação + 1d10; quem tirar menos recua ou fica com −2 contra o vencedor.'});
    return;
  }
  const dele = cpRola(outro.base + outro.modificador);
  const linhaDele = `<b>${esc(outro.nome)}</b>: ${cpConta(dele, outro.partes)}`;
  const desfecho = minha.total === dele.total ? 'Empate: os dois ficam inseguros e nada acontece.'
    : (minha.total > dele.total ? esc(outro.nome) : esc(meu.nome)) + ' perdeu: recua, ou fica com −2 em tudo contra quem venceu até derrotá-lo uma vez.';
  show({label: 'Encarada', total: minha.total + ' × ' + dele.total, det: `${linhaMinha}<br>${linhaDele}<br><b>${desfecho}</b>`});
}

Object.assign(act, {
  cpConduz(botao) {
    const ficha = minhaFicha();
    if (!ficha || !ehCpr(ficha)) return;
    const conducao = cpBaseConducao(ficha, botao.dataset.v);
    cpTesteContraDV('Manter o controle', conducao.base, conducao.modificador, conducao.partes, 10, 'perdeu o controle do veículo');
  },
  cpManobraMesa(botao) {
    const ficha = minhaFicha();
    if (!ficha || !ehCpr(ficha)) return;
    const escolha = ((botao.closest('.cpperse') || document).querySelector('[data-perseman]') || {}).value || '13|Desviar';
    const [dv, nome] = escolha.split('|');
    const conducao = cpBaseConducao(ficha, botao.dataset.v);
    cpTesteContraDV(nome, conducao.base, conducao.modificador, conducao.partes, +dv, 'perdeu o controle do veículo');
  },
  cpEncarada() {
    cpEncarada();
  },
});
