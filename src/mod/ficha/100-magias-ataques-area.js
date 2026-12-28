const MAGIAS_QUE_DOBRAM_ESQUINAS = /^(bola de fogo|chuva de meteoro)/i;

/* metros do alcance de uma magia do catálogo ("36 m"); 0 quando é pessoal, toque ou sem número */
function metrosDoAlcanceDaMagia(doLivro) {
  const texto = String((doLivro && doLivro.a) || '');
  if (/pessoal|toque|si mesmo/i.test(texto)) return 0;
  const achado = texto.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return achado ? +achado[1].replace(',', '.') : 0;
}
