/* ================= MARCA DO CAÇADOR E BRUXARIA: UM ALVO SÓ =================
   O dano extra vale contra a criatura em que a magia foi conjurada (ficha.marcaAlvo e ficha.bruxAlvo; a conta é valeSoContraOutro,
   10-nucleo/080). Conjurou sem marcar ninguém: vale contra o primeiro que você atacar.
   Quando o alvo cai, ficha.marcaCaiu guarda o nome da magia e aparece o botão "Passar a marca para outro" (ação bônus). */
const MAGIAS_DE_UM_ALVO = { 'Marca do Caçador': 'marcaAlvo', Bruxaria: 'bruxAlvo' };
const ALCANCE_DA_MARCA = 27;
function alvoUnicoMarcado() {
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? marcadosSemMim(eu) : [];
  return alvos.length === 1 ? alvos[0] : null;
}
/* a Bruxaria já deixa um efeito no alvo (o atributo escolhido); a Marca do Caçador ganha um para todos verem em quem está */
function mostraMarcaNoAlvo(eu, alvo, magia, extra = {}) {
  pedeCondicoes([alvo.id], [], magia, { src: eu.id, conc: 1, mag: magia, livre: 1, ...extra });
}
/* ao conjurar (comecaConcentracao, 161): a ficha é salva por quem chama */
function guardaAlvoDaMarca(ficha, magia) {
  const campo = MAGIAS_DE_UM_ALVO[magia];
  if (!campo) return;
  const alvo = alvoUnicoMarcado();
  ficha[campo] = alvo ? alvo.id : null;
  delete ficha.marcaCaiu;
}
function avisoDoDanoDaMagia({ ficha, contas, magia }, dano) {
  const campo = MAGIAS_DE_UM_ALVO[magia.nome];
  const alvo = campo && SESSAO && MAPA.toks.get(ficha[campo]);
  if (alvo && magia.nome !== 'Bruxaria') mostraMarcaNoAlvo(tokenDaFichaAberta(), alvo, magia.nome);
  if (alvo) return dano + ' nos seus acertos contra ' + esc(nomeVisto(alvo)) + '. Já está ligado.';
  if (campo && SESSAO) return dano + ' contra o primeiro inimigo que você atacar. Já está ligado.';
  const ligaSozinho = danosExtras(ficha, contas).some(extra => extra.conc && tiraAcentos(extra.conc) === tiraAcentos(magia.nome));
  return dano + (ligaSozinho ? ' nos seus acertos. Já está ligado.' : ' nos seus acertos: ligue em Bônus de combate, na aba Combate.');
}
/* ao atacar com arma (act.atk): a magia ainda sem alvo fica com este */
function escolheAlvoDaMarca(ficha) {
  const campo = ficha && MAGIAS_DE_UM_ALVO[ficha.conc];
  const alvo = campo && !ficha[campo] ? alvoUnicoMarcado() : null;
  if (!alvo) return;
  mudaFicha(aberta => (aberta[campo] = alvo.id));
  mostraMarcaNoAlvo(tokenDaFichaAberta(), alvo, ficha.conc);
}
/* o alvo caiu (cuidaDoVoto, 250): avisa e libera o botão de passar adiante */
function cuidaDaMarca(ficha) {
  const alvo = MAGIAS_DE_UM_ALVO[ficha.conc] && MAPA.toks.get(ficha[MAGIAS_DE_UM_ALVO[ficha.conc]]);
  if (!alvo || !semVida(alvo) || ficha.marcaCaiu === ficha.conc) return;
  ficha.marcaCaiu = ficha.conc;
  salvaFicha(ficha);
  avisaNaMesa('🎯 ' + ficha.conc + ': o alvo caiu. Marque outro e use a ação bônus “Passar a marca para outro”.');
}
Object.assign(PASSOS_DOS_LIVROS, {
  passamarca: {
    eco: 'bo',
    mesa: true,
    impede: situacao => umMarcado(ALCANCE_DA_MARCA)(situacao) || (semVida(alvoUnicoMarcado()) ? 'esse alvo já caiu.' : ''),
    faz({ ficha, eu }) {
      const magia = ficha.conc;
      const campo = MAGIAS_DE_UM_ALVO[magia];
      const novo = alvoUnicoMarcado();
      if (!campo || !novo) return;
      const antigo = MAPA.toks.get(ficha[campo]);
      const efeito = antigo && efeitosDoToken(antigo).find(e => e.src === eu.id && (e.mag || e.n) === magia);
      if (efeito) tiraEfeito(antigo.id, [efeito.id]);
      const { tkn, tn } = efeito || {}; // Bruxaria: o atributo com desvantagem vai junto
      mostraMarcaNoAlvo(eu, novo, magia, { ...(tkn ? { tkn } : {}), ...(tn ? { tn } : {}) });
      mudaFicha(aberta => {
        aberta[campo] = novo.id;
        delete aberta.marcaCaiu;
      });
      avisaNaMesa('🎯 ' + magia + ' agora em ' + esc(nomeVisto(novo)) + '.');
    }
  }
});
