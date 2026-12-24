/* ================= PERSEGUIÇÃO (veículos na mesa) E ENCARADA =================
   Regras de veículo do livro, com palavras próprias:
   - quem dirige com REF + perícia de condução (+ Moto, no Nômade) até 9 gasta a Ação toda rodada num teste DV 10 para não
     perder o controle; acima de 9, dirigir é só movimento;
   - manobra (curva fechada, cavalo de pau, salto...) gasta a Ação e o Movimento: errar o DV faz perder o controle;
   - ligar o veículo custa uma Ação e põe o motorista no topo da iniciativa.
   Encarada: os dois rolam FRI (COOL; na ficha a chave é `cool`, no catálogo de inimigos é `fri`) + Reputação + 1d10; quem perde recua ou fica com −2 contra quem venceu até derrotá-lo uma vez. */

/* rola contra um DV e diz se passou: no Cyberpunk é preciso superar o DV (empatar não basta) */
function cpTesteContraDV(rotulo, base, modificador, partes, dv, seFalhar) {
  const rolagem = cpRolaDado(base + modificador);
  const termos = [...partes, ...(modificador ? [[modificador < 0 ? 'ferimento' : 'modificador', modificador]] : [])];
  const passou = rolagem.total > dv;
  const resultado = passou ? '<br><b>Passou.</b>' : `<br><b>Falhou${seFalhar ? ': ' + esc(seFalhar) : '.'}</b>`;
  mostraRolagem({
    label: rotulo + ' (DV ' + dv + ')',
    total: rolagem.total,
    det: cpConta(rolagem, termos) + resultado,
    isCrit: rolagem.explode,
    critTxt: rolagem.explode ? 'explodiu' : '',
    nat: rolagem.implode ? 1 : undefined
  });
  return passou;
}

/* ---------- Encarada ---------- */
function cpEncaradaDaFicha(ficha) {
  const calculo = cpCalcula(ficha);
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
  if (!SESSAO || !MAPA.alvos || MAPA.alvos.size !== 1) return null;
  const alvo = MAPA.toks.get([...MAPA.alvos][0]);
  const inimigo = alvo && alvo.dados && alvo.dados.ini && typeof cpIniciativaDe === 'function' ? cpIniciativaDe(alvo.dados.ini) : null;
  if (!inimigo || inimigo.at.fri == null) return null;
  return { nome: nomeVisto(alvo), base: inimigo.at.fri, modificador: 0, partes: [['FRI', inimigo.at.fri]] };
}

function cpEncarada() {
  const ficha = (view !== 'ficha' && SESSAO && typeof minhaFicha === 'function' && minhaFicha()) || fichaAberta();
  if (!ficha || !ehCpr(ficha)) return;
  const meu = cpEncaradaDaFicha(ficha);
  const outro = cpEncaradaDoAlvo();
  const minha = cpRolaDado(meu.base + meu.modificador);
  const linhaMinha = `<b>${esc(meu.nome)}</b>: ${cpConta(minha, meu.partes)}`;
  if (!outro) {
    mostraRolagem({
      label: 'Encarada',
      total: minha.total,
      det: linhaMinha + '<br>O outro lado rola FRI + Reputação + 1d10; quem tirar menos recua ou fica com −2 contra o vencedor.'
    });
    return;
  }
  const dele = cpRolaDado(outro.base + outro.modificador);
  const linhaDele = `<b>${esc(outro.nome)}</b>: ${cpConta(dele, outro.partes)}`;
  const desfecho =
    minha.total === dele.total
      ? 'Empate: os dois ficam inseguros e nada acontece.'
      : (minha.total > dele.total ? esc(outro.nome) : esc(meu.nome)) + ' perdeu: recua, ou fica com −2 em tudo contra quem venceu até derrotá-lo uma vez.';
  mostraRolagem({ label: 'Encarada', total: minha.total + ' × ' + dele.total, det: `${linhaMinha}<br>${linhaDele}<br><b>${desfecho}</b>` });
}

/* ---------- Agarramento, Estrangular e Derrubar (livro p. 177) ----------
   Agarrar: DES + Briga + 1d10 dos dois lados; quem agarra precisa de uma mão livre. Ganhando, os dois ficam com −2 em tudo
   (efeito "Agarrando"/"Agarrado" em f.cp.efx com mod −2) e o defensor é arrastado quando o atacante se move.
   Quem agarra pode, com uma Ação: Estrangular (TCO de dano direto nos PV, sem armadura; de mais de 1 PV para menos de 0, fica com 1 e
   desmaia; 3 rodadas seguidas estrangulando também desmaia) ou Derrubar (TCO de dano direto, acaba o agarramento e o alvo fica caído).
   O estado fica no aparelho de quem agarra (MAPA.cpAgarra = {alvo, rodadas}) e no token dele (dados.agarra = id do alvo): com isso o
   agarrado fica sem Movimento no painel do turno (deslocamentoDe, 20-mesa/050) e o app do mestre arrasta o agarrado junto (cpAgarraVigia). */
const CP_EFEITO_AGARRANDO = 'Agarrando';

function cpMeuTokenNaMesa() {
  return typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
}
function cpAgarrandoQuem() {
  /* depois de recarregar a página, o agarramento volta pelo token (dados.agarra) */
  if (MAPA && !MAPA.cpAgarra) {
    const meu = cpMeuTokenNaMesa();
    if (meu && meu.dados && meu.dados.agarra) MAPA.cpAgarra = { alvo: meu.dados.agarra, rodadas: 0, rodada: '' };
  }
  const agarra = MAPA && MAPA.cpAgarra;
  return agarra && MAPA.toks.get(agarra.alvo) ? agarra : null;
}
/* marca no meu token quem eu agarro (null = ninguém) */
function cpMarcaAgarraNoToken(alvoId) {
  const meu = cpMeuTokenNaMesa();
  if (meu && typeof salvaDadosDoToken === 'function') salvaDadosDoToken(meu, { agarra: alvoId || null });
}

function cpPoeEfeitoAgarrando(ficha, liga) {
  ficha.cp.efx = (ficha.cp.efx || []).filter(e => e.n !== CP_EFEITO_AGARRANDO);
  if (liga) ficha.cp.efx.push({ n: CP_EFEITO_AGARRANDO, mod: -2, k: 'agarra' });
  cpSalvaFicha(ficha);
}

function cpAgarrar() {
  const ficha = minhaFicha();
  if (!ficha || !ehCpr(ficha) || !MAPA.alvos || MAPA.alvos.size !== 1) return;
  const alvo = MAPA.toks.get([...MAPA.alvos][0]);
  if (!alvo) return;
  const calculo = cpCalcula(ficha);
  const meu = cpRolaDado(cpBaseDaPericia(ficha, 'briga', calculo) + calculo.mod);
  const partes = [['DES + Briga', cpBaseDaPericia(ficha, 'briga', calculo)]];
  if (calculo.mod) partes.push(['penalidade', calculo.mod]);
  const nome = nomeVisto(alvo);
  fechaJanela();
  /* inimigo pronto do catálogo: o lado dele rola sozinho (DES + Briga do livro) */
  const inimigo = alvo.dados && alvo.dados.ini && typeof cpIniciativaDe === 'function' ? cpIniciativaDe(alvo.dados.ini) : null;
  if (inimigo && inimigo.briga) {
    const dele = cpRolaDado(inimigo.briga);
    const ganhei = meu.total > dele.total;
    const linhas = `<b>${esc(ficha.nome)}</b>: ${cpConta(meu, partes)}<br><b>${esc(nome)}</b>: ${cpConta(dele, [['DES + Briga', inimigo.briga]])}`;
    mostraRolagem({
      label: 'Agarrar ' + nome,
      total: meu.total + ' × ' + dele.total,
      det: `${linhas}<br><b>${ganhei ? 'Agarrou.' : 'Não conseguiu agarrar.'}</b>`
    });
    if (ganhei) cpAgarraComeca(alvo.id);
    return;
  }
  const det =
    `<b>${esc(ficha.nome)}</b>: ${cpConta(meu, partes)}` +
    `<br>${esc(nome)} rola DES + Briga + 1d10. Se ${esc(ficha.nome)} tirar mais, agarra (ou toma um objeto da mão dele).\n ` +
    ` <div class="row" style="gap:6px;margin-top:6px">` +
    `<button class="btn sm pri" data-a="cpAgarraGanhou" data-v="${esc(alvo.id)}">Ganhei: agarrei</button></div>`;
  mostraRolagem({ label: 'Agarrar ' + nome, total: meu.total, det, fica: true });
  publicaNaMesa({
    label: ficha.nome + ' tenta agarrar ' + nome,
    total: meu.total,
    det: esc(nome + ' rola DES + Briga + 1d10 contra ' + meu.total + ' para não ser agarrado.'),
    mudo: false
  });
}

function cpAgarraComeca(alvoId) {
  const ficha = minhaFicha();
  const alvo = MAPA.toks.get(alvoId);
  if (!ficha || !alvo) return;
  MAPA.cpAgarra = { alvo: alvoId, rodadas: 0, rodada: '' };
  cpPoeEfeitoAgarrando(ficha, true);
  cpMarcaAgarraNoToken(alvoId);
  publicaNaMesa({
    label: ficha.nome + ' agarrou ' + nomeVisto(alvo),
    total: '−2',
    det: esc('Os dois ficam com −2 em tudo; ' + nomeVisto(alvo) + ' não usa o Movimento e é arrastado. Para escapar: Ação de Agarrar e vencer DES + Briga.'),
    mudo: false
  });
}

function cpAgarraSolta(aviso) {
  const ficha = minhaFicha();
  const agarra = cpAgarrandoQuem();
  MAPA.cpAgarra = null;
  if (ficha && ehCpr(ficha)) cpPoeEfeitoAgarrando(ficha, false);
  cpMarcaAgarraNoToken(null);
  if (aviso && agarra) avisaNaMesa('Soltou ' + nomeVisto(MAPA.toks.get(agarra.alvo)) + '.');
}

/* Estrangular ou Derrubar: dano igual à TCO direto nos PV, sem armadura (o alvo resolve no aparelho dele, como todo dano) */
function cpAgarraGolpe(tipo) {
  const ficha = minhaFicha();
  const agarra = cpAgarrandoQuem();
  if (!ficha || !agarra) return;
  const tco = cpCalcula(ficha).at.tco;
  const alvo = MAPA.toks.get(agarra.alvo);
  const fonte = MAPA.toks.get(ficha.id) || [...MAPA.toks.values()].find(t => t.membro === usuarioLogado.id);
  if (fonte && typeof cpGastaAtaque === 'function' && !cpGastaAtaque(fonte, 1)) return;
  fechaJanela();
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
    fechaJanela();
  },
  cpEstrangular() {
    cpAgarraGolpe('estrangula');
  },
  cpDerrubar() {
    cpAgarraGolpe('derruba');
  },
  cpAgarraSoltar() {
    fechaJanela();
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
