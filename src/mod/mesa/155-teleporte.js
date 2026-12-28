/* ---------- Teleporte por magia (Passo Nebuloso, Passo Trovejante, Porta Dimensional, Passo Distante) ----------
   Ao conjurar, o mapa espera um toque: o seu token aparece lá se o ponto estiver ao alcance. Teleporte não gasta deslocamento nem
   provoca ataque de oportunidade (gravaMovimento, sem movimentoConta). levar: um aliado a até 1,5 m que vai junto (Porta Dimensional),
   se você puder mexer no token dele; senão, avisa para o mestre ou o jogador arrastar. Chamada por teleporteDaMagia (mod/ficha/161)
   e pelo Passo Distante (mod/ficha/190). O toque chega por ferramentaAperta (034-gestos-do-mapa). */
/* de: token de onde o alcance é medido, quando não é o próprio que se teleporta (Dobra do Vórtice) */
function comecaTeleporte(token, alcance, nome, levar, de) {
  if (!token) return;
  MAPA.tele = { tok: token.id, alcance, nome, levar: levar || null, de: de || null };
  const quem = de ? esc(nomeVisto(token)) + ' deve' : 'quer';
  avisaNaMesa('🌀 ' + esc(nome) + ': toque no mapa onde ' + quem + ' aparecer (até ' + String(alcance).replace('.', ',') + ' m).');
}
/* metros entre o token e um ponto do mapa */
function metrosAtePonto(token, ponto) {
  return (Math.hypot(ponto.x - token.x, ponto.y - token.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5);
}
function teleporteNoToque(ponto) {
  const tele = MAPA.tele;
  MAPA.tele = null;
  const token = tele && MAPA.toks.get(tele.tok);
  if (!token) return;
  if (metrosAtePonto((tele.de && MAPA.toks.get(tele.de)) || token, ponto) > tele.alcance + 0.75) {
    avisaNaMesa('🌀 ' + esc(tele.nome) + ': esse ponto está longe demais. Toque de novo mais perto.');
    MAPA.tele = tele;
    return;
  }
  if (!podeMexerNoToken(token)) {
    // o token é de outra pessoa: o app dela faz a mudança
    pedeCondicoes([token.id], [], tele.nome, { src: tele.de || token.id, seg: [Math.round(ponto.x - token.x), Math.round(ponto.y - token.y)] });
    avisaNaMesa('🌀 ' + esc(tele.nome) + ': ' + esc(nomeVisto(token)) + ' foi levado para lá.');
    return;
  }
  const junto = tele.levar && MAPA.toks.get(tele.levar);
  token.x = ponto.x;
  token.y = ponto.y;
  encaixaNaGrade(token);
  gravaMovimento(token);
  let extra = '';
  if (junto && podeMexerNoToken(junto)) {
    junto.x = token.x + tamanhoDaCelula();
    junto.y = token.y;
    gravaMovimento(junto);
    extra = ' com ' + nomeVisto(junto);
  } else if (junto) extra = ' (arraste ' + nomeVisto(junto) + ' para o lado: ele vai junto)';
  avisaNaMesa('🌀 ' + esc(tele.nome) + ': ' + esc(nomeVisto(token)) + ' se teleportou' + esc(extra) + '.');
}
/* exported comecaTeleporte, teleporteNoToque */
