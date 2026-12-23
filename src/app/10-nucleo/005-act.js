/* ---- act: o que cada botão com data-a="nome" faz. Começa vazio; cada área acrescenta as suas ações com
   Object.assign(act,{...}) (ver 20-mesa/900-acoes.js, 40-ficha/900-acoes.js, 60-acoes/020-acoes.js...). Os cliques chegam por
   60-acoes/030-novidades.js (act[b.dataset.a](b,e)). ---- */
const act = {};
/* ações que vivem num pedaço do app baixado sob demanda (src/mod/mesa...): nome → função que carrega esse pedaço.
   Cada ponte (000-ponte.js, gerado por ferramentas/separa-pasta.js) registra as suas; o despachante carrega antes de chamar. */
const ACOES_SOB_DEMANDA = new Map();
