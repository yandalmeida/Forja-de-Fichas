/* ================= DADOS NOS TESTES =================
   Talentos e espécies que somam um dado a testes de perícia ou de ferramenta (Marcas do Dragão, Eloquência Arcana, Coveiro Arcano):
   - fx.skd = { perícia: '1d4' } no talento, ou t.skd na espécie (as marcas de 2014);
   - fx.fd = { ferramenta: '1d4' }, com 'artesao' valendo para qualquer ferramenta de artesão;
   - t.skdEx na espécie: o dado vale nas perícias escolhidas da espécie (vedalken).
   O dado entra em extra.dd do rolaD20 (act.skr e act.ferr, mod/ficha/900) e nas disputas da mesa (rolaDisputa, mod/mesa/060);
   a linha da perícia ou da ferramenta mostra "+1d4". Testes passivos não somam o dado (regra do livro). */
function fontesDeDadosNosTestes(ficha) {
  const fontes = [];
  for (const escolhido of ficha.tl || []) {
    const talento = TALENTOS_E_ITENS.T[escolhido.k];
    if (talento && talento.fx && (talento.fx.skd || talento.fx.fd)) fontes.push([talento.n, dadoDaMarca(ficha, escolhido.k, talento.fx)]); // 40-ficha/230
  }
  const especie = especieDe(ficha),
    tracos = tracosDe(ficha); // os traços da espécie (10-nucleo/010)
  if (tracos && (tracos.skd || tracos.fd)) fontes.push([especie.n, tracos]);
  // Precisão Incansável do vedalken (t.skdEx): o dado vale na perícia que o jogador escolheu da espécie (ficha.skE)
  if (tracos && tracos.skdEx) fontes.push([especie.n, { skd: Object.fromEntries((ficha.skE || []).map(k => [k, tracos.skdEx])) }]);
  return fontes;
}
/* [['1d4', 'Marca da Sentinela'], ...]: um dado por fonte */
function dadosNaPericia(ficha, pericia) {
  return fontesDeDadosNosTestes(ficha)
    .filter(([, efeito]) => efeito.skd && efeito.skd[pericia])
    .map(([nome, efeito]) => [efeito.skd[pericia], nome]);
}
function dadosNaFerramenta(ficha, ferramenta) {
  const deArtesao = ((PROFS.FN || {})[ferramenta] || [])[3] === 'Artesão';
  return fontesDeDadosNosTestes(ficha)
    .map(([nome, efeito]) => [(efeito.fd || {})[ferramenta] || (deArtesao && (efeito.fd || {}).artesao), nome])
    .filter(([dado]) => dado);
}
/* o "+1d4" ao lado do bônus, na linha da perícia ou da ferramenta */
function dadosNaLinhaHTML(dados) {
  if (!dados.length) return '';
  return (
    `<em class="skx" style="color:var(--gold)" title="${esc(dados.map(([dado, nome]) => nome + ': +' + dado).join(' · '))}">` +
    dados.map(([dado]) => '+' + dado).join(' ') +
    `</em>`
  );
}
