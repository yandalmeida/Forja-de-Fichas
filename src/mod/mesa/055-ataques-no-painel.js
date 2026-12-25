/* ================= ATAQUES NO PAINEL DE COMBATE =================
   Na vez de quem joga, as armas da ficha aparecem no painel: marcar o alvo no mapa, tocar na arma e rolar o dano, sem abrir a ficha.
   O toque faz o mesmo que o botão de ataque da ficha (act.atk). */
function ataqueNoPainelHTML(ficha, contas, arma, indice) {
  const conta = contaDoAtaque(ficha, arma, contas);
  const extras = extrasDoAtaque(ficha, contas, arma, conta);
  const acerto = comSinal(conta.hit + extras.hit) + (extras.hitD.length ? '+' + extras.hitD.join('+') : '');
  const dano = juntaDano(conta.dmg, extras.e);
  return (
    `<button class="atkb" data-a="atkmapa" data-v="${indice}" title="Atacar com ${esc(arma.nome)}">` +
    `<b>${esc(arma.nome)}</b><span>${esc(acerto)}</span><small>${esc(dano)} ${esc(arma.tipo || '')}</small></button>`
  );
}
function ataquesNoPainelHTML(token) {
  const ficha = token.membro === usuarioLogado.id ? minhaFicha() : null;
  if (!ficha || ehCpr(ficha)) return '';
  const contas = calcula(ficha);
  const botoes = (ficha.armas || []).map((arma, i) => (arma.ativa === false ? '' : ataqueNoPainelHTML(ficha, contas, arma, i))).join('');
  if (!botoes) return '';
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(alvo => alvo && alvo.id !== token.id);
  const emQuem = alvos.length === 1 ? 'Atacar ' + esc(nomeVisto(alvos[0])) : alvos.length ? `Atacar ${alvos.length} alvos` : 'Atacar';
  const dica = alvos.length ? '' : '<small class="mute">toque duas vezes no inimigo para marcar</small>';
  return `<div class="atks"><div class="atkt"><b>${emQuem}</b>${dica}</div>${botoes}</div>`;
}
function atacaPeloPainel(indice) {
  const ficha = minhaFicha();
  if (!ficha || !(ficha.armas || [])[indice]) return;
  idDaFichaAberta = ficha.id; // o ataque usa a ficha aberta
  act.atk({ dataset: { v: String(indice) } });
}
