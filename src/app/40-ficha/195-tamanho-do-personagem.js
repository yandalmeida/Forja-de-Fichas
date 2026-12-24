/* ================= TAMANHO DO PERSONAGEM =================
   Na ficha dá para escolher o tamanho do personagem (Miúdo a Imenso, ou um valor livre em quadrados).
   O valor fica em f.tokTam (o mesmo da aparência do token, 50-oficina/070-tokens-personagens.js); sem ele vale o da espécie (tamanhoDoToken).
   O token de quem joga com a ficha acompanha: a mesa confere ao puxar os tokens (carregaTokens) e muda quando o tamanho da ficha muda. */

/* o nome que aparece na ficha: o escolhido, ou o da espécie */
function tamanhoDoPersonagemTx(ficha) {
  const escolhido = +ficha.tokTam;
  if (!escolhido) {
    const especie = especieDe(ficha);
    return (especie && especie.tam) || 'Médio';
  }
  const categoria = TAMANHOS_DO_TOKEN.find(([valor]) => valor === escolhido);
  if (!categoria) return textoDoTamanho(escolhido) + ' quadr.';
  return escolhido === 1 ? 'Médio' : categoria[1];
}

function tamanhoDoPersonagemHTML(id) {
  const ficha = fichas[id];
  const daEspecie = { 0.5: 'Miúdo', 2: 'Grande', 3: 'Enorme' }[tamanhoDoToken({ ...ficha, tokTam: 0 })] || 'Médio';
  return (
    `<div id="fichaTamEd"><h3>Tamanho de ${esc(ficha.nome || 'personagem')}</h3>` +
    '<p class="mute">Use quando o personagem crescer, encolher ou for de um tamanho diferente do da espécie. ' +
    'Na mesa, o token acompanha.</p>' +
    `<div class="tamg"><label for="ftam-${esc(id)}">Tamanho</label>` +
    seletorDeTamanho(`id="ftam-${esc(id)}" data-ftoktam="${esc(id)}"`, ficha.tokTam, ['', 'Pela espécie (' + daEspecie + ')'], 'fi') +
    caixaDeTamanho(ficha.tokTam, 'fi') +
    '</div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri" data-a="fechamodal">Pronto</button></div></div>'
  );
}

/* leva o tamanho da ficha para o token do jogador na mesa aberta (o mestre ainda pode mudar o token à mão) */
function tamanhoSegueNaMesa(ficha) {
  if (!ficha || !SESSAO || !usuarioLogado || !MAPA.toks || typeof window.gravaColunasDoToken !== 'function') return;
  const eu = membrosDaMesa.find(m => m.user_id === usuarioLogado.id);
  if (!eu || eu.ficha_id !== ficha.id) return;
  const tam = tamanhoDoToken(ficha);
  let mudou = false;
  for (const token of MAPA.toks.values()) {
    // só o token do personagem; transformado (forma selvagem, Aumentar) guarda o tamanho de antes em dados.tamo
    if (token.membro !== usuarioLogado.id || +token.tam === tam || (token.dados && token.dados.tamo)) continue;
    token.tam = tam;
    if (typeof window.encaixaNaGrade === 'function') window.encaixaNaGrade(token);
    window.gravaColunasDoToken(token.id, { tam, x: token.x, y: token.y });
    mudou = true;
  }
  if (mudou && typeof window.desenhaMapaTokens === 'function') window.desenhaMapaTokens();
}

Object.assign(act, {
  fichatam() {
    const f = fichaAberta();
    if (f) abreJanela(tamanhoDoPersonagemHTML(f.id));
  }
});
