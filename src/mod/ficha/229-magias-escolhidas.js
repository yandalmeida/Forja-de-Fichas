/* ================= MAGIAS QUE O JOGADOR ESCOLHE PARA FICAR SEMPRE PREPARADAS =================
   Ações dos cartões de MAGIAS_A_ESCOLHER e do × da lista (as regras e os cartões ficam em app/40-ficha/161). */
/* tira a magia da lista; a que o site põe sozinho fica anotada para não voltar */
function tiraMagia(ficha, indice) {
  const [magia] = ficha.magias.splice(indice, 1);
  if (magia && magia.auto && !magia.escolha) ficha.semSempre = [...new Set([...(ficha.semSempre || []), semMaiusculas(magia.nome)])];
}
function marcaEscolha(magia, regra) {
  magia.escolha = regra.id;
  if (regra.id === 'assinatura') magia.usos = { max: 1, u: 0, r: 'curto' };
}
function escolheDoCatalogo(doLivro) {
  const ficha = fichaAberta(),
    regra = escolhasDeMagia(ficha).find(r => r.id === catalogoDeMagias.esc);
  if (!regra) return;
  const vagas = vagasDaEscolha(regra, doLivro.nv);
  if (!vagas) return mostraAviso(`${regra.nome} não aceita magia de ${doLivro.nv}º círculo.`);
  if (regra.id === 'descobertas' && doLivro.nv > maiorCirculo(ficha)) return mostraAviso(`Você ainda não alcança o ${doLivro.nv}º círculo.`);
  if (escolhidasNaMagia(ficha, regra, doLivro.nv).length >= vagas) return mostraAviso('Você já escolheu todas. Toque numa escolhida para trocar.');
  if (magiaPropria(ficha, doLivro.n)) return mostraAviso('Esta magia já está na sua lista.');
  mudaFicha(f => {
    const magia = { nome: doLivro.n, nv: doLivro.nv, dano: '', prep: true, cls: regra.classe, ab: '', tag: 'sempre', auto: 'nova' };
    marcaEscolha(magia, regra);
    f.magias.push(magia);
  });
  desenhaCatalogoDeMagias();
}
Object.assign(act, {
  /* toque numa magia do cartão: escolhe ou desfaz. Sem vaga, a escolha mais antiga dá lugar à nova */
  magescolhe(botao) {
    mudaFicha(f => {
      const regra = MAGIAS_A_ESCOLHER.find(r => r.id === botao.dataset.k),
        magia = f.magias[+botao.dataset.v];
      if (!regra || !magia) return;
      if (magia.escolha === regra.id) return void desfazEscolha(magia); // poeMagiasSempre tira a marca (ou a magia, se veio do catálogo)
      const ocupadas = escolhidasNaMagia(f, regra, magia.nv);
      if (ocupadas.length >= vagasDaEscolha(regra, magia.nv)) desfazEscolha(ocupadas[0]);
      marcaEscolha(magia, regra);
    });
  }
});
