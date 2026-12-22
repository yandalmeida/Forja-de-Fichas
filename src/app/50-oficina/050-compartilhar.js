/* ---------- compartilhar criações: o link abre a versão atual, e quem recebe guarda uma cópia sua ---------- */
let CR_P = null; // link #criacao/... esperando o login para abrir
/* exported crGuardaPendente */
/* um módulo não muda nome do resto do site direto: pede por estas funções */
function crGuardaPendente(v) {
  CR_P = v;
}
/* o resto do compartilhamento (link, cópia, guardar) é o módulo src/mod/compartilhar/, baixado quando alguém usa: aqui ficam
   só a entrada de um link #criacao/... (roteador e login) e o botão do chat da mesa */
const crAbre = (u, i) => modulo('compartilhar').then(m => m.crAbre(u, i));
/* no chat, o link de criação vira botão */
const chatTx = t =>
  esc(t).replace(
    /https?:\/\/[^\s]*?#criacao\/([0-9a-f-]{8,40}|[\w-]{1,40})\/([\w%-]{1,100})/g,
    (_, u, i) => `<button class="btn sm" data-a="crver" data-u="${u}" data-id="${i}" style="display:flex;margin-top:6px">📖 Ver a criação</button>`
  );
