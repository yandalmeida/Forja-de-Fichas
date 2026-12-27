/* ================= ATAQUE EM GRUPO =================
   Monstros que dividem a mesma vez na iniciativa atacam o mesmo alvo com um toque. Cada um rola o seu ataque e gasta o seu, um depois do outro:
   assim a reação do alvo (Escudo Arcano, por exemplo) já vale para os golpes seguintes. O resultado sai numa janela só, e o dano entra golpe a golpe
   (resistência, concentração e reações contam por golpe), parando quando o alvo cai. */
const GOLPES_DO_GRUPO = { rolando: false, alvo: '', acao: '', golpes: [], parou: false };
const PAUSA_DA_REACAO = 150;
const espereUmPouco = ms => new Promise(segue => setTimeout(segue, ms));

/* ---- quem pode atacar junto ---- */
const mesmoAtaque = (monstro, i, nome) => ((monstro.ac || [])[i] || {}).n === nome;
function podeAtacarAgora(token, i) {
  if (semVida(token) || motivoDeNaoAgir(token) || !podeMexerNoToken(token) || !usoDisponivel(token, 'ac', i).ok) return false;
  const economia = economiaDe(token);
  return !economiaLigada(token) || !!gastoPossivel('atk', economia, +economia.atq > 0, null);
}
/* { vao: [tokens], longe: quantos podiam atacar mas não alcançam } */
function grupoQueAtaca(token, i, alvo) {
  const iniciativa = objetoDaIniciativa();
  const entrada = iniciativa && OBJETOS_DA_MESA.m.get(iniciativa.dados.vez);
  const acao = infoDoToken(token).mon.ac[i];
  const prontos = tokensDaEntrada(entrada).filter(
    outro => !outro.membro && infoDoToken(outro).mon && mesmoAtaque(infoDoToken(outro).mon, i, acao.n) && podeAtacarAgora(outro, i)
  );
  const vao = prontos.filter(outro => !avisoDoAtaque(outro, alvo, alcanceDoMonstro(infoDoToken(outro).mon.ac[i])));
  return { vao, longe: prontos.length - vao.length };
}
/* Santuário pede uma salvaguarda de cada atacante: nesse caso, um por vez */
const alvoEmSantuario = alvo => regraLigada('efx') && efeitosDoToken(alvo).some(efeito => efeito.san);
/* botão embaixo de cada ataque do painel (170) */
function ataqueEmGrupoHTML(token, alvos, { jeito, grupo, i }) {
  if (!SESSAO.souMestre || jeito !== 'ataque' || grupo !== 'ac' || alvos.length !== 1 || GOLPES_DO_GRUPO.rolando || alvoEmSantuario(alvos[0])) return '';
  const { vao, longe } = grupoQueAtaca(token, i, alvos[0]);
  if (vao.length < 2) return '';
  const resto = longe ? ` <small>· ${longe} longe</small>` : '';
  return `<button class="btn sm" data-a="mongrupo" data-id="${esc(token.id)}" data-i="${i}" data-v="${esc(alvos[0].id)}">👥 Os ${vao.length} atacam juntos${resto}</button>`;
}

/* ---- os golpes ---- */
/* o alvo pode reagir ao acerto: espera a resposta, que muda "dano" (tira o alvo se o golpe errou, ou tira o crítico) */
async function esperaReacaoAoGolpe(dano) {
  const id = dano.espera;
  if (!id) return;
  await espereUmPouco(0); // a espera nasce logo depois da rolagem (092)
  const espera = esperasDaReacao.get(id);
  if (espera) espera.grupo = dano;
  while (dano.espera && esperasDaReacao.has(id)) await espereUmPouco(PAUSA_DA_REACAO);
}
function rolaDanoDoGolpe(dano) {
  efeitoDanoMuda(dano);
  const partes = dano.partes && dano.partes.length ? dano.partes : partesDoDano(dano.expr, dano.tipo);
  const rolagem = rolaPartes(partes, dano.crit);
  const doAtaque = dano.atq[dano.alvos[0]];
  if (dano.crit && doAtaque) Object.assign(doAtaque, { vn: rolagem.norm, vt: rolagem.total });
  return { valor: rolagem.total, tipo: rolagem.tipo || dano.tipo || '', contaDoDano: rolagem.det };
}
async function golpeDoMonstro(token, i, alvo, aviso) {
  const monstro = monstroDoToken(token);
  const acao = monstro.ac[i];
  const expr = danoDoMonstro(monstro, acao);
  const marcadosDoMestre = MAPA.alvos;
  MAPA.alvos = new Set([alvo.id]); // o dano da corrida confere o tamanho do alvo
  const noAtaque = condicoesNoAtaque(acao, token.id);
  MAPA.alvos = marcadosDoMestre;
  pedeAcao('atk', gasto => gastaAcao(gasto, token), { src: token });
  marcaUsoDoMonstro(token, 'ac', i);
  const extra = {
    ataque: true,
    src: token.id,
    alc: alcanceDoMonstro(acao),
    tipo: acao.td || '',
    crit: 20,
    ...continuoDoAtaque(acao, token.id),
    ...noAtaque,
    after: { label: 'Dano · ' + acao.n, ...(expr ? danoComCorrida(expr, monstroPartes(monstro, acao), noAtaque) : { expr: '0', partes: null }) }
  };
  if (extra.avisoNoAcerto) extra.avisoNoAcerto = aviso(extra.avisoNoAcerto);
  const marcadosAntes = MAPA.alvos;
  MAPA.alvos = new Set([alvo.id]); // a rolagem lê os alvos marcados; os do mestre voltam em seguida
  let rolagem, resultado, nat;
  try {
    rolagem = rolaDados20(monstro.nome + ' · ' + acao.n, ataqueDoMonstro(monstro, acao), extra);
    nat = rolagem.dadoNoModo(rolagem.modo);
    resultado = ataqueNosAlvos(rolagem, nat);
  } finally {
    MAPA.alvos = marcadosAntes;
  }
  const dano = resultado.after;
  const acertouAntes = dano.alvos.length > 0;
  dano.crit = resultado.critN;
  await esperaReacaoAoGolpe(dano);
  const acertou = dano.alvos.length > 0;
  return {
    nome: monstro.nome,
    total: nat + rolagem.bonus + rolagem.dadosDoAlvo[0].v,
    conta: contaDoD20Texto(rolagem),
    acertou,
    escapou: acertouAntes && !acertou,
    critico: acertou && !!dano.crit,
    atq: dano.atq[alvo.id] || null,
    ...(acertou && expr ? rolaDanoDoGolpe(dano) : { valor: 0, tipo: '' })
  };
}
/* o lembrete do que conferir no acerto aparece uma vez só */
function soUmaVez() {
  let foi = false;
  return mostra => () => {
    if (!foi) mostra();
    foi = true;
  };
}
async function atacaEmGrupo(token, i, alvo) {
  const { vao } = grupoQueAtaca(token, i, alvo);
  if (!vao.length || GOLPES_DO_GRUPO.rolando) return;
  const vez = vezAtual();
  const acao = infoDoToken(token).mon.ac[i].n;
  Object.assign(GOLPES_DO_GRUPO, { rolando: true, alvo: alvo.id, acao, golpes: [], parou: false });
  const aviso = soUmaVez();
  try {
    for (const atacante of vao) {
      if (!SESSAO || vezAtual() !== vez || !MAPA.toks.has(alvo.id)) break;
      GOLPES_DO_GRUPO.golpes.push(await golpeDoMonstro(atacante, i, alvo, aviso));
    }
  } finally {
    GOLPES_DO_GRUPO.rolando = false;
  }
  if (!SESSAO || !GOLPES_DO_GRUPO.golpes.length) return;
  contaOAtaqueNaMesa(alvo);
  abreGolpesDoGrupo();
  desenhaIniciativa();
}
const comoFoi = ({ acertou, critico, escapou }) => (critico ? 'crítico' : acertou ? 'acertou' : escapou ? 'errou (reação)' : 'errou');
/* os jogadores veem quem acertou e o dano, sem a CA */
function contaOAtaqueNaMesa(alvo) {
  const { golpes, acao } = GOLPES_DO_GRUPO;
  const acertos = golpes.filter(golpe => golpe.acertou);
  const dano = acertos.reduce((soma, golpe) => soma + golpe.valor, 0);
  publicaNaMesa({
    label: `👥 ${acao} em ${nomeVisto(alvo)}`,
    total: `${acertos.length}/${golpes.length}`,
    det: golpes.map(golpe => `${esc(golpe.nome)} ${comoFoi(golpe)}`).join(', ') + '.' + (dano ? ` Dano: ${dano}.` : '')
  });
}

/* ---- o resultado ---- */
const golpesPorAplicar = () => GOLPES_DO_GRUPO.golpes.filter(golpe => golpe.valor > 0 && !golpe.aplicado);
const somaDosGolpes = golpes => golpes.reduce((soma, golpe) => soma + golpe.valor, 0);
function linhaDoGolpeHTML(golpe) {
  const cor = golpe.critico ? 'var(--gold)' : golpe.acertou ? 'var(--ok,#2f9e6a)' : 'var(--mute)';
  const dano = golpe.valor
    ? `<b title="${esc(golpe.contaDoDano || '')}">${golpe.valor}</b> ${esc(textoDoTipoDeDano(golpe.tipo))}${golpe.aplicado ? ' ✓' : ''}`
    : '—';
  return (
    `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:8px 0;border-bottom:1px solid var(--line)">` +
    `<b>${esc(golpe.nome)}</b><span>${dano}</span>` +
    `<small class="mute">${golpe.conta} = ${golpe.total}</small><small style="color:${cor};font-weight:700">${comoFoi(golpe)}</small></div>`
  );
}
function abreGolpesDoGrupo() {
  const { golpes, acao, alvo, parou } = GOLPES_DO_GRUPO;
  const token = MAPA.toks.get(alvo);
  if (!token || !golpes.length) return;
  const nome = esc(nomeVisto(token));
  const faltam = golpesPorAplicar();
  const acertos = golpes.filter(golpe => golpe.acertou).length;
  abreJanela(
    `<h3>👥 ${esc(acao)} em ${nome}</h3><p style="margin:0 0 6px"><b>${acertos} de ${golpes.length}</b> acertaram.</p>` +
      golpes.map(linhaDoGolpeHTML).join('') +
      (parou && faltam.length ? `<p style="margin:10px 0 0;font-size:14px">${nome} já deve ter caído: o resto do dano ficou de fora.</p>` : '') +
      `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      (faltam.length
        ? `<button class="btn${parou ? '' : ' pri'}" data-a="gruaplica">${parou ? 'Aplicar o resto mesmo assim' : 'Aplicar'} (${somaDosGolpes(faltam)})</button>`
        : '') +
      `</div>`
  );
}
/* no painel, enquanto rola e depois de fechar a janela sem aplicar */
function golpesPendentesHTML() {
  if (GOLPES_DO_GRUPO.rolando) return `<div class="atkt"><b>⏳ O grupo está atacando…</b></div>`;
  const faltam = golpesPorAplicar();
  if (!faltam.length || GOLPES_DO_GRUPO.parou || !MAPA.toks.has(GOLPES_DO_GRUPO.alvo)) return '';
  return `<button class="btn sm pri" data-a="gruver">💥 Dano do grupo a aplicar: ${somaDosGolpes(faltam)}</button>`;
}
/* O PV do jogador muda no aparelho dele, com atraso: a conta de quando ele cai é feita aqui, já com as resistências */
async function aplicaGolpesDoGrupo() {
  const alvo = MAPA.toks.get(GOLPES_DO_GRUPO.alvo);
  if (!alvo) return;
  const { pv, temp } = infoDoToken(alvo);
  const semParar = GOLPES_DO_GRUPO.parou;
  let vida = pv && !semParar ? pv[0] + (+temp || 0) : Infinity;
  const defesas = defesasDoToken(alvo);
  GOLPES_DO_GRUPO.parou = false;
  for (const golpe of golpesPorAplicar()) {
    if (vida <= 0) {
      GOLPES_DO_GRUPO.parou = true;
      break;
    }
    golpe.aplicado = true;
    vida -= danoDepoisDasDefesas(defesas, golpe.tipo, golpe.valor).v;
    await danoAplica(alvo.id, golpe.valor, golpe.tipo, golpe.nome + ' · ' + GOLPES_DO_GRUPO.acao, false, true, golpe.critico, golpe.atq);
  }
}
Object.assign(act, {
  mongrupo({ dataset: { id, i, v } }) {
    const token = MAPA.toks.get(id);
    const alvo = MAPA.toks.get(v);
    if (!token || !alvo || !SESSAO.souMestre) return;
    const jaIa = atacaEmGrupo(token, +i, alvo);
    desenhaIniciativa();
    return jaIa;
  },
  gruver() {
    abreGolpesDoGrupo();
  },
  async gruaplica(botao) {
    botao.disabled = true;
    await aplicaGolpesDoGrupo();
    if (GOLPES_DO_GRUPO.parou) abreGolpesDoGrupo();
    else fechaJanela();
    desenhaIniciativa();
  }
});
