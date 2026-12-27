/* ================= TURNO DO MONSTRO =================
   Na vez de um monstro, o painel de combate mostra os ataques dele e já sugere em quem: o inimigo de pé mais perto que ele consegue ver.
   Um toque no ataque marca o alvo e rola. Quem já marcou alvos no mapa manda: a sugestão só entra quando não há nenhum.
   Os botões fazem o mesmo que os da ficha do monstro (act.monatk e act.monsv). Vale também para a criatura que o jogador controla. */

/* alvo que o painel marcou: serve só para aquela criatura, naquele turno */
const ALVO_DO_PAINEL = { vez: '', alvo: '' };
const vezDaCriatura = token => token.id + '|' + idDoTurnoAtual(token);
const MAXIMO_DE_SUGESTOES = 4;
const semVida = token => {
  const { pv } = infoDoToken(token);
  return !estaDePe(token) || (!!pv && pv[0] <= 0);
};

/* ---- em quem ---- */
function alvosMarcadosPara(token) {
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(alvo => alvo && alvo.id !== token.id);
  const doPainel = alvos.length === 1 && alvos[0].id === ALVO_DO_PAINEL.alvo;
  return doPainel && (ALVO_DO_PAINEL.vez !== vezDaCriatura(token) || semVida(alvos[0])) ? [] : alvos;
}
/* vê o alvo ou, se ele está invisível, enxerga o invisível ou sente onde ele está (225) */
const monstroPercebe = (token, alvo) =>
  cobertura(token, alvo) !== 9 && (!condicoesDe(alvo).includes('invisivel') || veInvisivel(token, alvo) || !!presencaSentida(token, alvo));
/* do mais perto para o mais longe; quem está atrás de parede ou invisível fica no fim */
function alvosSugeridos(token) {
  return [...MAPA.toks.values()]
    .filter(alvo => alvo.id !== token.id && tokenAparece(alvo) && !alvo.oculto && !semVida(alvo) && opostos(alvo, token) && !avisoDoAtaque(token, alvo, null))
    .map(alvo => ({ alvo, metros: metrosEntre(token, alvo), percebe: monstroPercebe(token, alvo) }))
    .sort((a, b) => b.percebe - a.percebe || a.metros - b.metros || nomeVisto(a.alvo).localeCompare(nomeVisto(b.alvo)));
}
function alvosDaVez(token) {
  const marcados = alvosMarcadosPara(token);
  return marcados.length
    ? marcados
    : alvosSugeridos(token)
        .slice(0, 1)
        .map(({ alvo }) => alvo);
}
function escolheAlvoDoMonstro(token, alvo) {
  Object.assign(ALVO_DO_PAINEL, { vez: vezDaCriatura(token), alvo: alvo.id });
  marcaAlvos([alvo.id]);
}
function garanteAlvoDoMonstro(token) {
  if (alvosMarcadosPara(token).length) return;
  const [alvo] = alvosDaVez(token);
  if (alvo) escolheAlvoDoMonstro(token, alvo);
}
/* ao virar o turno, some do mapa a marca que o painel pôs para a criatura anterior */
function esqueceAlvoDoPainel() {
  if (!ALVO_DO_PAINEL.alvo) return;
  const soEle = MAPA.alvos.size === 1 && MAPA.alvos.has(ALVO_DO_PAINEL.alvo);
  Object.assign(ALVO_DO_PAINEL, { vez: '', alvo: '' });
  if (soEle) marcaAlvos([]);
}

/* ---- o que fazer ---- */
const quantoAindaAnda = token => Math.max(0, limiteDeMovimento(token) - (+economiaDe(token).mv || 0)) / custoDoPasso(token);
/* '' = alcança daqui */
function avisoDoAlcance(token, alvo, acao) {
  const alcance = alcanceDoMonstro(acao);
  const aviso = avisoDoAtaque(token, alvo, alcance);
  if (!aviso || !alcance || !/^fora do alcance/.test(aviso)) return aviso;
  const longe = metrosEntre(token, alvo);
  const falta = longe - (alcance.t === 'dist' ? alcance.r[1] : alcance.arr ? Math.max(alcance.n, alcance.arr[1]) : alcance.n);
  return falta <= quantoAindaAnda(token) + 0.01 ? 'chegue ' + textoEmMetros(falta) + ' mais perto' : 'longe demais: está a ' + textoEmMetros(longe);
}
/* { jeito, grupo, i, acao } de cada ação que tem botão. Ação que é só texto fica na ficha */
function acoesComBotao(token, monstro) {
  const jeitoDa = acao => {
    if (ataqueDoMonstro(monstro, acao) != null) return 'ataque';
    if (acao.cd && acao.sv) return 'salvaguarda';
    return leInvocacao(acao) || ehDivisao(acao) || magiasDaAcao(monstro, acao) ? 'usar' : '';
  };
  return ['ac', 'bo'].flatMap(grupo =>
    (monstro[grupo] || []).map((acao, i) => ({ grupo, i, acao, jeito: acao.n ? jeitoDa(acao) : '' })).filter(({ jeito }) => jeito)
  );
}
const monstroDoToken = token => {
  const { mon, nome } = infoDoToken(token);
  return { ...monstroVazio(), ...mon, at: { ...monstroVazio().at, ...(mon.at || {}) }, id: 'tk_' + token.id, nome };
};
function acaoNoPainelHTML(token, monstro, alvos, { jeito, grupo, i, acao }) {
  const uso = usoDisponivel(token, grupo, i);
  const dano = jeito === 'usar' ? '' : [danoDoMonstro(monstro, acao).replace(/\+0(?!\d)/, ''), acao.td].filter(Boolean).join(' ');
  const aviso = uso.ok ? (jeito === 'ataque' && alvos.length === 1 ? avisoDoAlcance(token, alvos[0], acao) : '') : 'sem usos agora';
  const lado = { ataque: () => comSinal(ataqueDoMonstro(monstro, acao)), salvaguarda: () => 'CD ' + acao.cd, usar: () => '✦' }[jeito]();
  const resto = [grupo === 'bo' && 'ação bônus', jeito === 'salvaguarda' && SIGLA_DO_ATRIBUTO[acao.sv], dano].filter(Boolean).join(' · ');
  return (
    `<button class="atkb" data-a="monacao" data-id="${esc(token.id)}" data-g="${grupo}" data-i="${i}"${uso.ok ? '' : ' style="opacity:.55"'} title="${esc(acao.t || acao.n)}">` +
    `<b>${esc(acao.n)}</b><span>${esc(lado)}</span><small>${esc(resto)}${aviso ? `<em>${esc(aviso)}</em>` : ''}</small></button>`
  );
}
function emQuemHTML(token, alvos) {
  const sugeridos = alvosSugeridos(token);
  if (alvos.length > 1) return `<div class="atkt"><b>Atacar ${alvos.length} alvos</b><small class="mute">marcados no mapa</small></div>`;
  if (!alvos.length) return `<div class="atkt"><b>Atacar</b><small class="mute">nenhum inimigo de pé no mapa</small></div>`;
  const [alvo] = alvos;
  const lista = sugeridos.slice(0, MAXIMO_DE_SUGESTOES);
  if (!lista.some(x => x.alvo.id === alvo.id)) lista.unshift({ alvo, metros: metrosEntre(token, alvo) });
  const sugestao = alvosMarcadosPara(token).length ? '' : '<small class="mute">o mais perto</small>';
  return (
    `<div class="atkt"><b>Atacar ${esc(nomeVisto(alvo))}</b>${sugestao}</div><div class="chips" role="group" aria-label="Em quem atacar">` +
    lista
      .map(
        x =>
          `<button class="chip${x.alvo.id === alvo.id ? ' on' : ''}" data-a="monalvo" data-id="${esc(token.id)}" data-v="${esc(x.alvo.id)}"` +
          ` aria-pressed="${x.alvo.id === alvo.id}">${esc(nomeVisto(x.alvo))} · ${textoEmMetros(x.metros)}</button>`
      )
      .join('') +
    `</div>`
  );
}
/* no grupo que age junto: quem ainda não agiu */
function proximoDoGrupoHTML(token) {
  const { ac, atq } = economiaDe(token);
  if (!ac || +atq > 0) return '';
  const entrada = OBJETOS_DA_MESA.m.get(objetoDaIniciativa().dados.vez);
  const proximo = entrada && tokensDaEntrada(entrada).find(outro => outro.id !== token.id && !semVida(outro) && temAcaoSobrando(economiaDe(outro)));
  return proximo ? `<button class="btn sm pri" data-a="veztok" data-v="${esc(proximo.id)}">Agora ${esc(nomeVisto(proximo))} ▶</button>` : '';
}
const reacoesDoMonstroHTML = monstro =>
  (monstro.re || [])
    .filter(reacao => reacao.n)
    .map(reacao => `<p class="filtroReacao"><b>${esc(reacao.n)}</b> ${esc(reacao.t || '')}</p>`)
    .join('') || '<p class="mute filtroReacao">Nenhuma reação escrita, só o ataque de oportunidade.</p>';
/* chamada por economiaHTML (050). filtro: 'ac', 'bo' ou 're' mostra só o que gasta aquilo (056) */
function turnoDoMonstroHTML(token, filtro = '') {
  if (!infoDoToken(token).mon || token.membro || !podeMexerNoToken(token) || mesaEhCyberpunk(SESSAO) || incapacitadoPor(token)) return '';
  const monstro = monstroDoToken(token);
  const alvos = alvosDaVez(token);
  if (filtro === 're') return reacoesDoMonstroHTML(monstro);
  const acoes = acoesComBotao(token, monstro).filter(({ grupo }) => !filtro || grupo === filtro);
  const varios = filtro !== 'bo' && (monstro.ac || []).find(acao => /ataques? m[uú]ltiplos|multiataque/i.test(acao.n || ''));
  const magias = filtro === 'bo' ? '' : monstroMagiaHTML(monstro);
  const aberto = !!MAPA.magiasAb;
  return (
    `<div class="atks">${golpesPendentesHTML()}${acoes.some(({ jeito }) => jeito !== 'usar') ? emQuemHTML(token, alvos) : ''}` +
    (varios ? `<small class="mute" style="font-size:12px">${esc(varios.t)}</small>` : '') +
    acoes.map(acao => acaoNoPainelHTML(token, monstro, alvos, acao) + ataqueEmGrupoHTML(token, alvos, acao)).join('') +
    (magias ? `<button class="btn sm atkm" data-a="magpainel" aria-expanded="${aberto}">✨ Magias ${aberto ? '▴' : '▾'}</button>${aberto ? magias : ''}` : '') +
    `${proximoDoGrupoHTML(token)}<button class="btn sm ghost" data-a="mpmonver" data-v="${esc(token.id)}">Ver ficha completa</button></div>`
  );
}
Object.assign(act, {
  monalvo({ dataset: { id, v } }) {
    const token = MAPA.toks.get(id);
    const alvo = MAPA.toks.get(v);
    if (token && alvo) escolheAlvoDoMonstro(token, alvo);
  },
  monacao({ dataset: { id, g, i } }) {
    const token = MAPA.toks.get(id);
    const acao = token && ((infoDoToken(token).mon || {})[g] || [])[+i];
    if (!acao || !podeMexerNoToken(token)) return;
    const monstro = monstroDoToken(token);
    monstrosMostrados[monstro.id] = monstro;
    const botao = { dataset: { id: monstro.id, g, i } };
    if (ataqueDoMonstro(monstro, acao) != null) {
      garanteAlvoDoMonstro(token);
      act.monatk(botao);
    } else if (acao.cd && acao.sv) {
      if (!(areaMarcaSozinha() && areaDaAcao(acao))) garanteAlvoDoMonstro(token); // a área escolhe os alvos no mapa
      act.monsv(botao);
    } else if (!chamaPelaAcao(token, g, +i)) lancaMagiaDaAcao(token, g, +i);
  }
});
