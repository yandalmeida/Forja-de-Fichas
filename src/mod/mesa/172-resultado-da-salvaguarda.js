/* ================= RESULTADO DA SALVAGUARDA =================
   Quando uma salvaguarda pega dois ou mais alvos (Bola de Fogo, sopro, Medo), o resultado de todos sai numa janela só: quem falhou, quem passou,
   o dano que entrou em cada um e quem caiu. Chamada por svdano e svcond (903) depois de tudo aplicado; com um alvo só, continua o aviso de sempre. */
/* o dano como ele entra: já com resistência, imunidade e vulnerabilidade */
const danoQueEntra = (token, tipo, valor) => (valor > 0 ? danoDepoisDasDefesas(defesasDoToken(token), tipo, valor) : { v: 0, txt: '' });
/* PV do personagem muda no aparelho do jogador, com atraso: só o das criaturas do mestre é mostrado */
function comoFicou(token) {
  const { pv } = infoDoToken(token);
  if (token.membro || !SESSAO.souMestre || !pv) return '';
  return pv[0] <= 0 ? '💀 caiu' : `${pv[0]} de ${pv[1]} PV`;
}
function linhaDoAlvoHTML({ token, resposta, valor, tipo, condicoes }) {
  const passou = !!(resposta && resposta.ok);
  const entra = SESSAO.souMestre || podeMexerNoToken(token) ? danoQueEntra(token, tipo, valor) : { v: valor, txt: '' };
  const dano = valor > 0 ? `<b>−${entra.v}</b>` : '<span class="mute">sem dano</span>';
  const rolou = resposta ? `rolou ${resposta.t}${resposta.vt ? ' · ' + esc(resposta.vt) : ''}` : 'não rolou: conta como falha';
  const depois = [entra.txt && esc(entra.txt), !passou && condicoes && esc(condicoes), comoFicou(token)].filter(Boolean).join(' · ');
  return (
    `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:6px 0;border-bottom:1px solid var(--line)">` +
    `<b>${esc(nomeVisto(token))}</b><span style="text-align:right">${tipo ? dano : ''}</span>` +
    `<small class="mute">${rolou}</small><small style="text-align:right">${depois}</small></div>`
  );
}
function grupoDeAlvosHTML(titulo, cor, linhas) {
  if (!linhas.length) return '';
  return `<h4 style="margin:12px 0 2px;color:${cor}">${titulo} (${linhas.length})</h4>${linhas.map(linhaDoAlvoHTML).join('')}`;
}
/* linhas = [{ token, resposta, valor }]; rolagem e tipo só quando há dano. true = abriu a janela */
function mostraResultadoDaSalvaguarda(dados, linhas, rolagem, tipo) {
  // outra janela aberta manda: a pessoa pode estar no meio de algo, e o aviso curto já saiu
  if (linhas.length < 2 || $('#modalroot').innerHTML) return false;
  const nomes = (dados.cond || []).map(nomeDaCondicao).join(', ');
  const completas = linhas.map(linha => ({ ...linha, tipo: tipo || '', condicoes: nomes }));
  const passou = ({ resposta }) => !!(resposta && resposta.ok);
  abreJanela(
    `<h3>🛡 ${esc(dados.nome || 'Salvaguarda')}</h3><p style="margin:0">Salvaguarda de ${NOME_DO_ATRIBUTO[dados.at]}, CD ${esc(dados.cd)}.` +
      (rolagem ? ` Dano rolado: <b>${rolagem.total}</b> ${esc(textoDoTipoDeDano(tipo))}.` : '') +
      `</p><div id="svResultado">` +
      grupoDeAlvosHTML(
        'Falharam',
        'var(--acc)',
        completas.filter(linha => !passou(linha))
      ) +
      grupoDeAlvosHTML('Passaram', '#2f9e6a', completas.filter(passou)) +
      `</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" data-a="fechamodal">Fechar</button></div>`
  );
  $('#toast').classList.remove('show'); // a janela diz o mesmo, com as resistências já contadas
  return true;
}
