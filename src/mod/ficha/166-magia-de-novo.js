function usarMagiaDeNovo(escolha) {
  const ficha = fichaAberta();
  const x = magiaDeNovoDe(ficha);
  if (!x) return;
  const indice = ficha.magias.findIndex(m => m.nome === x.nome);
  // Mão Arcana: cada uso escolhe o efeito outra vez
  const opcoes = x.pergunta && magiaOp(magiaDoCatalogo(ficha, x.nome));
  if (opcoes && !escolha) return abreJanela(escolhaDeNovoHTML(x.nome, opcoes));
  const nivel = (ficha.conc ? +ficha.concNv : +ficha.magiaAtivaNv) || +ficha.magias[indice].nv;
  pedeAcao(x.acao, g => {
    COMBATE.mag = g ? { i: indice, g } : null;
    COMBATE.deNovo = { nome: x.nome, d: x.d || null, ef: x.ef || null };
    if (escolha) COMBATE.tpE = { i: indice, t: escolha, ok: 1 };
    conjuraMagia(indice, 'free', nivel);
  });
}
function escolhaDeNovoHTML(nome, { q, op }) {
  const botoes = Object.keys(op).map(k => `<button class="chip" data-a="denovoqual" data-v="${esc(k)}">${esc(k)}</button>`);
  return (
    `<h3>✦ ${esc(nome)}</h3><p>${q}</p><div class="chips">${botoes.join('')}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */

/* magia sem concentração que se usa de novo: ao conjurar, fica marcada como ativa até o fim do combate (161-conjurar) */
const ficaAtivaSemConcentrar = (doLivro, magia) => !!doLivro && !doLivro.conc && !!MAGIA_DE_NOVO[String(magia.nome || '').toLowerCase()];
