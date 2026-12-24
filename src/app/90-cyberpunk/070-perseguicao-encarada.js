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
  show({
    label: rotulo + ' (DV ' + dv + ')',
    total: rolagem.total,
    det: cpConta(rolagem, termos) + resultado,
    isCrit: rolagem.explode,
    critTxt: rolagem.explode ? 'explodiu' : '',
    nat: rolagem.implode ? 1 : undefined
  });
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
  if (!ficha || !ehCpr(ficha) || motorista.dono !== SBuser.id) return '';
  const conducao = cpBaseConducao(ficha, veiculoToken.dados.veic);
  const precisaAcao = conducao.base <= 9;
  const basico = precisaAcao
    ? `<button class="btn sm" data-a="cpConduz" data-v="${esc(veiculoToken.dados.veic)}">Manter o controle (DV 10)</button>
       <small class="mute">Base` + ` ${conducao.base}: dirigir gasta a sua Ação toda rodada.</small>`
    : `<small class="mute">Base ${conducao.base}: dirigir é só movimento (não gasta a Ação).</small>`;
  /* a escolha fica guardada: o painel do token é redesenhado a cada mudança da mesa e a lista voltaria para a primeira */
  const manobras = (CPR.MANOBRAS || [])
    .map(([nome, dv]) => {
      const valor = dv + '|' + nome;
      return `<option value="${esc(valor)}"${valor === cpManobraEscolhida ? ' selected' : ''}>${esc(nome)} (DV ${dv})</option>`;
    })
    .join('');
  return (
    `<div class="mpmont cpperse">${basico}
    <span class="row" style="gap:6px;flex-wrap:nowrap"><select data-perseman aria-label="Manobra">${manobras}</select>
` +
    `    <button class="btn sm" data-a="cpManobraMesa" data-v="${esc(veiculoToken.dados.veic)}">Manobrar</button>` +
    `</span>
    <small class="mute">Manobra gasta a Ação e o Movimento; errar faz perder o controle. Ligar o veículo custa uma Ação e põe` +
    ` você no topo da iniciativa.</small></div>`
  );
}

/* ---------- Encarada ---------- */
function cpEncaradaDaFicha(ficha) {
  const calculo = cpCalc(ficha);
  return {
    nome: ficha.nome || 'Você',
    base: calculo.at.cool + (+ficha.cp.rep || 0),
    modificador: calculo.mod,
    partes: [
      ['FRI', calculo.at.cool],
      ['Reputação', +ficha.cp.rep || 0]
    ]
  };
}
/* lado do alvo marcado no mapa, quando é um PNJ do catálogo (sem reputação) */
function cpEncaradaDoAlvo() {
  if (!SES || !MP.alvos || MP.alvos.size !== 1) return null;
  const alvo = MP.toks.get([...MP.alvos][0]);
  const inimigo = alvo && alvo.dados && alvo.dados.ini && typeof cpIniDe === 'function' ? cpIniDe(alvo.dados.ini) : null;
  if (!inimigo || inimigo.at.fri == null) return null;
  return { nome: nomeVisto(alvo), base: inimigo.at.fri, modificador: 0, partes: [['FRI', inimigo.at.fri]] };
}

function cpEncarada() {
  const ficha = (view !== 'ficha' && SES && typeof minhaFicha === 'function' && minhaFicha()) || F();
  if (!ficha || !ehCpr(ficha)) return;
  const meu = cpEncaradaDaFicha(ficha);
  const outro = cpEncaradaDoAlvo();
  const minha = cpRola(meu.base + meu.modificador);
  const linhaMinha = `<b>${esc(meu.nome)}</b>: ${cpConta(minha, meu.partes)}`;
  if (!outro) {
    show({
      label: 'Encarada',
      total: minha.total,
      det: linhaMinha + '<br>O outro lado rola FRI + Reputação + 1d10; quem tirar menos recua ou fica com −2 contra o vencedor.'
    });
    return;
  }
  const dele = cpRola(outro.base + outro.modificador);
  const linhaDele = `<b>${esc(outro.nome)}</b>: ${cpConta(dele, outro.partes)}`;
  const desfecho =
    minha.total === dele.total
      ? 'Empate: os dois ficam inseguros e nada acontece.'
      : (minha.total > dele.total ? esc(outro.nome) : esc(meu.nome)) + ' perdeu: recua, ou fica com −2 em tudo contra quem venceu até derrotá-lo uma vez.';
  show({ label: 'Encarada', total: minha.total + ' × ' + dele.total, det: `${linhaMinha}<br>${linhaDele}<br><b>${desfecho}</b>` });
}

/* ---------- Agarramento, Estrangular e Derrubar (livro p. 177) ----------
   Agarrar: DES + Briga + 1d10 dos dois lados; quem agarra precisa de uma mão livre. Ganhando, os dois ficam com −2 em tudo
   (efeito "Agarrando"/"Agarrado" em f.cp.efx com mod −2) e o defensor é arrastado quando o atacante se move.
   Quem agarra pode, com uma Ação: Estrangular (TCO de dano direto nos PV, sem armadura; de mais de 1 PV para menos de 0, fica com 1 e
   desmaia; 3 rodadas seguidas estrangulando também desmaia) ou Derrubar (TCO de dano direto, acaba o agarramento e o alvo fica caído).
   O estado fica no aparelho de quem agarra (MP.cpAgarra = {alvo, rodadas}) e no token dele (dados.agarra = id do alvo): com isso o
   agarrado fica sem Movimento no painel do turno (velDe, 20-mesa/050) e o app do mestre arrasta o agarrado junto (cpAgarraVigia). */
const CP_EFEITO_AGARRANDO = 'Agarrando';

function cpMeuTokenNaMesa() {
  return typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
}
function cpAgarrandoQuem() {
  /* depois de recarregar a página, o agarramento volta pelo token (dados.agarra) */
  if (MP && !MP.cpAgarra) {
    const meu = cpMeuTokenNaMesa();
    if (meu && meu.dados && meu.dados.agarra) MP.cpAgarra = { alvo: meu.dados.agarra, rodadas: 0, rodada: '' };
  }
  const agarra = MP && MP.cpAgarra;
  return agarra && MP.toks.get(agarra.alvo) ? agarra : null;
}
/* marca no meu token quem eu agarro (null = ninguém) */
function cpMarcaAgarraNoToken(alvoId) {
  const meu = cpMeuTokenNaMesa();
  if (meu && typeof mpDadosSalva === 'function') mpDadosSalva(meu, { agarra: alvoId || null });
}

/* app do mestre: quando o token de quem agarra anda, o agarrado anda junto (mesmo deslocamento) */
const cpAgarraUltimaPosicao = new Map();
function cpAgarraVigia() {
  if (!SES || !SES.souMestre || !MP || !MP.toks) return;
  for (const token of MP.toks.values()) {
    const alvoId = token.dados && token.dados.agarra;
    const alvo = alvoId && MP.toks.get(alvoId);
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
    tokCols(alvo.id, { x, y });
    if (typeof mpToksRender === 'function') mpToksRender();
  }
}

function cpPoeEfeitoAgarrando(ficha, liga) {
  ficha.cp.efx = (ficha.cp.efx || []).filter(e => e.n !== CP_EFEITO_AGARRANDO);
  if (liga) ficha.cp.efx.push({ n: CP_EFEITO_AGARRANDO, mod: -2, k: 'agarra' });
  cpSalva(ficha);
}

function cpAgarrar() {
  const ficha = minhaFicha();
  if (!ficha || !ehCpr(ficha) || !MP.alvos || MP.alvos.size !== 1) return;
  const alvo = MP.toks.get([...MP.alvos][0]);
  if (!alvo) return;
  const calculo = cpCalc(ficha);
  const meu = cpRola(cpBase(ficha, 'briga', calculo) + calculo.mod);
  const partes = [['DES + Briga', cpBase(ficha, 'briga', calculo)]];
  if (calculo.mod) partes.push(['penalidade', calculo.mod]);
  const nome = nomeVisto(alvo);
  closeModal();
  /* inimigo pronto do catálogo: o lado dele rola sozinho (DES + Briga do livro) */
  const inimigo = alvo.dados && alvo.dados.ini && typeof cpIniDe === 'function' ? cpIniDe(alvo.dados.ini) : null;
  if (inimigo && inimigo.briga) {
    const dele = cpRola(inimigo.briga);
    const ganhei = meu.total > dele.total;
    const linhas = `<b>${esc(ficha.nome)}</b>: ${cpConta(meu, partes)}<br><b>${esc(nome)}</b>: ${cpConta(dele, [['DES + Briga', inimigo.briga]])}`;
    show({
      label: 'Agarrar ' + nome,
      total: meu.total + ' × ' + dele.total,
      det: linhas + '<br><b>' + (ganhei ? 'Agarrou.' : 'Não conseguiu agarrar.') + '</b>'
    });
    if (ganhei) cpAgarraComeca(alvo.id);
    return;
  }
  const det =
    `<b>${esc(ficha.nome)}</b>: ${cpConta(meu, partes)}<br>${esc(nome)} rola DES + Briga + 1d10. Se ${esc(ficha.nome)} tirar mais, agarra` +
    ` (ou toma um objeto da mão dele).
  <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm pri" data-a="cpAgarraGanhou"` +
    ` data-v="${esc(alvo.id)}">Ganhei: agarrei</button></div>`;
  show({ label: 'Agarrar ' + nome, total: meu.total, det, fica: true });
  sesPublica({
    label: ficha.nome + ' tenta agarrar ' + nome,
    total: meu.total,
    det: esc(nome + ' rola DES + Briga + 1d10 contra ' + meu.total + ' para não ser agarrado.'),
    mudo: false
  });
}

function cpAgarraComeca(alvoId) {
  const ficha = minhaFicha();
  const alvo = MP.toks.get(alvoId);
  if (!ficha || !alvo) return;
  MP.cpAgarra = { alvo: alvoId, rodadas: 0, rodada: '' };
  cpPoeEfeitoAgarrando(ficha, true);
  cpMarcaAgarraNoToken(alvoId);
  sesPublica({
    label: ficha.nome + ' agarrou ' + nomeVisto(alvo),
    total: '−2',
    det: esc('Os dois ficam com −2 em tudo; ' + nomeVisto(alvo) + ' não usa o Movimento e é arrastado. Para escapar: Ação de Agarrar e vencer DES + Briga.'),
    mudo: false
  });
}

function cpAgarraSolta(aviso) {
  const ficha = minhaFicha();
  const agarra = cpAgarrandoQuem();
  MP.cpAgarra = null;
  if (ficha && ehCpr(ficha)) cpPoeEfeitoAgarrando(ficha, false);
  cpMarcaAgarraNoToken(null);
  if (aviso && agarra) sesAvisoTxt('Soltou ' + nomeVisto(MP.toks.get(agarra.alvo)) + '.');
}

/* Estrangular ou Derrubar: dano igual à TCO direto nos PV, sem armadura (o alvo resolve no aparelho dele, como todo dano) */
function cpAgarraGolpe(tipo) {
  const ficha = minhaFicha();
  const agarra = cpAgarrandoQuem();
  if (!ficha || !agarra) return;
  const tco = cpCalc(ficha).at.tco;
  const alvo = MP.toks.get(agarra.alvo);
  const fonte = MP.toks.get(ficha.id) || [...MP.toks.values()].find(t => t.membro === SBuser.id);
  if (fonte && typeof cpGastaAtq === 'function' && !cpGastaAtq(fonte, 1)) return;
  closeModal();
  const rodadaAgora = typeof cpRodada === 'function' ? cpRodada() : '';
  if (tipo === 'estrangula') agarra.rodadas = rodadaAgora && agarra.rodada && agarra.rodada !== rodadaAgora ? agarra.rodadas + 1 : 1;
  agarra.rodada = rodadaAgora;
  const terceira = tipo === 'estrangula' && agarra.rodadas >= 3;
  const q = { cp: { loc: 'corpo', direto: true, estrangula: tipo === 'estrangula', desmaia: terceira, derruba: tipo === 'derruba' } };
  danoAplica(alvo.id, tco, '', ficha.nome, false, true, false, q);
  if (tipo === 'derruba') cpAgarraSolta(false);
}

Object.assign(act, {
  cpAgarrar() {
    cpAgarrar();
  },
  cpAgarraGanhou(botao) {
    cpAgarraComeca(botao.dataset.v);
    closeModal();
  },
  cpEstrangular() {
    cpAgarraGolpe('estrangula');
  },
  cpDerrubar() {
    cpAgarraGolpe('derruba');
  },
  cpAgarraSoltar() {
    closeModal();
    cpAgarraSolta(true);
  },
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
  }
});
