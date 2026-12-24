/* ---------- compartilhar criações: o link abre a versão atual, e quem recebe guarda uma cópia sua ---------- */
let criacaoPendente = null; // link #criacao/... esperando o login para abrir
/* exported guardaCriacaoPendente */
/* um módulo não muda nome do resto do site direto: pede por estas funções */
function guardaCriacaoPendente(v) {
  criacaoPendente = v;
}
/* o resto do compartilhamento (link, cópia, guardar) é o módulo src/mod/compartilhar/, baixado quando alguém usa: aqui ficam
   só a entrada de um link #criacao/... (roteador e login) e o botão do chat da mesa */
const chatTx = t =>
  esc(t).replace(
    /https?:\/\/[^\s]*?#criacao\/([0-9a-f-]{8,40}|[\w-]{1,40})\/([\w%-]{1,100})/g,
    (_, u, i) => `<button class="btn sm" data-a="crver" data-u="${u}" data-id="${i}" style="display:flex;margin-top:6px">📖 Ver a criação</button>`
  );
