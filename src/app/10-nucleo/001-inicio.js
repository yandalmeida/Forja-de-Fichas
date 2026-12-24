/* ---- início: o aplicativo é um script por pasta (10-nucleo, 20-mesa...). Uma função só existe depois que o script
   da pasta dela rodou, então o que precisa do aplicativo inteiro (conexão com o banco, dados pesados, qualquer coisa que
   continue depois de um await ou de um setTimeout) não começa no carregamento: entra aqui com aoIniciar(fn) e roda logo
   depois da primeira tela, quando todas as pastas já carregaram (ver ROTA em ferramentas/montar.js). ---- */
const INICIO = [],
  aoIniciar = fn => {
    INICIO.push(fn);
  };

/* ---- segundo plano: o que baixa com calma depois da primeira tela. Cada pedido pode dizer quando faz sentido (`precisa`):
   um visitante lendo a apresentação não baixa a ficha nem a mesa, e quem não tem mesa não baixa a mesa. Os que ainda não fazem
   sentido ficam em ESPERANDO_A_VEZ e são revistos por revisaSegundoPlano (a cada troca de tela, ao entrar e ao listar as mesas).
   Quem precisar antes não espera: as pontes (000-ponte.js) baixam na hora do uso. ---- */
const ESPERANDO_A_VEZ = new Set();
const forJogador = () => !document.body.dataset.visitante;
function emSegundoPlano(baixa, espera, precisa = () => true) {
  const pedido = { baixa, precisa };
  setTimeout(() => {
    ESPERANDO_A_VEZ.add(pedido);
    revisaSegundoPlano();
  }, espera);
}
function revisaSegundoPlano() {
  for (const pedido of [...ESPERANDO_A_VEZ]) {
    if (!pedido.precisa()) continue;
    ESPERANDO_A_VEZ.delete(pedido);
    const comeca = () => Promise.resolve(pedido.baixa()).catch(() => {});
    if (window.requestIdleCallback) requestIdleCallback(comeca);
    else comeca();
  }
}
