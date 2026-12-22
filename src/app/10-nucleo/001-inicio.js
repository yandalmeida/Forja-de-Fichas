/* ---- início: o aplicativo é um script por pasta (10-nucleo, 20-mesa...). Uma função só existe depois que o script
   da pasta dela rodou, então o que precisa do aplicativo inteiro (conexão com o banco, dados pesados, qualquer coisa que
   continue depois de um await ou de um setTimeout) não começa no carregamento: entra aqui com aoIniciar(fn) e roda logo
   depois da primeira tela, quando todas as pastas já carregaram (ver ROTA em ferramentas/montar.js). ---- */
const INICIO = [],
  aoIniciar = fn => {
    INICIO.push(fn);
  };
