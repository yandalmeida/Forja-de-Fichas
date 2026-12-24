/* ---- act: o que cada botão com data-a="nome" faz. Começa vazio; cada área acrescenta as suas ações com
   Object.assign(act,{...}) (ver 20-mesa/900-acoes.js, 40-ficha/900-acoes.js, 60-acoes/020-acoes.js...). Os cliques chegam por
   60-acoes/030-novidades.js (act[b.dataset.a](b,e)). ---- */
const act = {};

/* acrescenta uma regra em volta de uma ação que mora em outro lugar (o Cyberpunk faz isso com ações da mesa e da bandeja).
   `regra(original, botao, evento)` decide se chama a original. Trocar act.x direto não serve: a ação de verdade chega depois, com o
   módulo dela, e apagava a regra. Aqui, quem for posto em act.x mais tarde vira a nova original, e a regra continua por fora. */
function embrulhaAcao(nome, regra) {
  let original = act[nome];
  const embrulhada = function (botao, evento) {
    return regra.call(this, (...args) => original && original.apply(this, args), botao, evento);
  };
  Object.defineProperty(act, nome, {
    configurable: true,
    enumerable: true,
    get: () => embrulhada,
    set(nova) {
      original = nova;
    }
  });
}
