/* ---------- Teleporte por magia (Passo Nebuloso, Passo Trovejante, Porta Dimensional, Passo Distante) ----------
   Ao conjurar, o mapa espera um toque: o seu token aparece lá se o ponto estiver ao alcance. Teleporte não gasta deslocamento nem
   provoca ataque de oportunidade (gravaMovimento, sem movimentoConta). levar: um aliado a até 1,5 m que vai junto (Porta Dimensional),
   se você puder mexer no token dele; senão, avisa para o mestre ou o jogador arrastar. Chamada por teleporteDaMagia (mod/ficha/161)
   e pelo Passo Distante (mod/ficha/190). O toque chega por ferramentaAperta (034-gestos-do-mapa). */
function comecaTeleporte(token, alcance, nome, levar) {
  if (!token) return;
  MAPA.tele = { tok: token.id, alcance, nome, levar: levar || null };
  avisaNaMesa('🌀 ' + esc(nome) + ': toque no mapa onde quer aparecer (até ' + String(alcance).replace('.', ',') + ' m).');
}
/* andar com a reação (235): o mesmo toque no mapa, mas a pé: conta terreno difícil, não atravessa parede e entra nas áreas do caminho */
function comecaCaminhada(token, alcance, nome) {
  if (!token) return;
  MAPA.tele = { tok: token.id, alcance, nome, andando: 1 };
  avisaNaMesa('👣 ' + esc(nome) + ': toque no mapa onde quer parar (até ' + textoEmMetros(alcance) + ', sem provocar ataques de oportunidade).');
}
/* o que impede de andar até lá, ou '' */
function impedeCaminhada(token, destino, alcance) {
  if (movimentoDistancia(token, token.x, token.y, destino.x, destino.y) > alcance + 0.05) return 'esse ponto está longe demais.';
  return caminhoLivreDoEmpurrao(token, destino.x, destino.y) ? '' : 'há uma parede no caminho.';
}
function caminhaNoToque(token, ponto, caminhada) {
  const destino = { ...token, x: ponto.x, y: ponto.y };
  encaixaNaGrade(destino);
  const impede = impedeCaminhada(token, destino, caminhada.alcance);
  if (impede) {
    avisaNaMesa('👣 ' + esc(caminhada.nome) + ': ' + impede + ' Toque de novo.');
    MAPA.tele = caminhada;
    return;
  }
  const { x, y } = token;
  Object.assign(token, { x: destino.x, y: destino.y });
  gravaMovimento(token);
  zonaAnda(token, [[x, y, token.x, token.y]]);
  levaPreso(token, token.x - x, token.y - y);
  avisaNaMesa('👣 ' + esc(caminhada.nome) + ': ' + esc(nomeVisto(token)) + ' andou.');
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
  if (tele.andando) return caminhaNoToque(token, ponto, tele);
  if (metrosAtePonto(token, ponto) > tele.alcance + 0.75) {
    avisaNaMesa('🌀 ' + esc(tele.nome) + ': esse ponto está longe demais. Toque de novo mais perto.');
    MAPA.tele = tele;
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
