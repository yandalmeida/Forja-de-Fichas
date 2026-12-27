/* ================= MAGIAS QUE O JOGADOR ESCOLHE PARA FICAR SEMPRE PREPARADAS =================
   Ações dos cartões de MAGIAS_A_ESCOLHER e do × da lista (as regras e os cartões ficam em app/40-ficha/161). */
/* tira a magia da lista; a que o site põe sozinho fica anotada para não voltar */
function tiraMagia(ficha, indice) {
  const [magia] = ficha.magias.splice(indice, 1);
  if (magia && magia.auto && !magia.escolha) ficha.semSempre = [...new Set([...(ficha.semSempre || []), semMaiusculas(magia.nome)])];
}
function escolheDoCatalogo(doLivro) {
  const ficha = fichaAberta(),
    regra = escolhasDeMagia(ficha).find(r => r.id === catalogoDeMagias.esc);
  if (!regra) return;
  if (!regraAceita(ficha, regra, doLivro)) return mostraAviso(`${regra.nome}: esta magia não serve aqui.`);
  if (escolhidasNaMagia(ficha, regra, doLivro.nv).length >= vagasDaEscolha(ficha, regra, doLivro.nv))
    return mostraAviso('Você já escolheu todas. Toque numa escolhida para trocar.');
  mudaFicha(f => {
    // a que o jogador já tinha como preparada comum só ganha a marca
    let magia = f.magias.find(m => semMaiusculas(m.nome) === semMaiusculas(doLivro.n) && !m.tag && !m.escolha);
    if (!magia) {
      magia = { nome: doLivro.n, nv: doLivro.nv, dano: '', prep: true, cls: regra.classe, ab: regra.ab || '', tag: 'sempre', auto: 'nova' };
      f.magias.push(magia);
    }
    marcaEscolha(magia, regra, f);
  });
  desenhaCatalogoDeMagias();
}
Object.assign(act, {
  /* toque numa magia do cartão: escolhe ou desfaz. Sem vaga, a escolha mais antiga dá lugar à nova */
  magescolhe(botao) {
    mudaFicha(f => {
      const regra = escolhasDeMagia(f).find(r => r.id === botao.dataset.k),
        magia = f.magias[+botao.dataset.v];
      if (!regra || !magia) return;
      if (magia.escolha === regra.id) return void desfazEscolha(magia); // poeMagiasSempre tira a marca (ou a magia, se veio do catálogo)
      const ocupadas = escolhidasNaMagia(f, regra, magia.nv);
      if (ocupadas.length >= vagasDaEscolha(f, regra, magia.nv)) desfazEscolha(ocupadas[0]);
      marcaEscolha(magia, regra, f);
    });
  }
});
