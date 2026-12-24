/* exported carregaCpr, faltaCpr */
/* ================= CATÁLOGO DO CYBERPUNK SOB DEMANDA =================
   O catálogo do Cyberpunk (cpr.js, cpr_inimigos.js e almanaque_cpr.js, ~130 KB) só interessa a quem joga Cyberpunk.
   No site publicado, o construir.js pode separá-lo num arquivo à parte e pôr o endereço em window.CPR_URL (como o do SW5e).
   Então:
   - quem está no modo Cyberpunk (ou abre uma ficha de Cyberpunk) chama carregaCpr(), que baixa o arquivo uma vez;
   - até ele chegar, cpArrumaFicha não mexe nas fichas (sem o catálogo, tiraria perícias e cyberware que não reconhece) e as telas
     do Cyberpunk esperam por ele;
   - quando chega, as fichas de Cyberpunk são normalizadas de novo.
   Sem window.CPR_URL (página de teste, index.html montado com tudo junto) o catálogo já está aqui e nada disso acontece. */

let cprCarregando = null;

function carregaCpr() {
  if (window.CPR || !window.CPR_URL) return Promise.resolve();
  if (!cprCarregando) cprCarregando = baixaCatalogoCpr().then(cprCatalogoChegou);
  return cprCarregando;
}

function baixaCatalogoCpr() {
  return new Promise((pronto, falhou) => {
    const script = document.createElement('script');
    script.src = window.CPR_URL;
    script.onload = () => {
      if (window.CPR) return pronto();
      cprCarregando = null;
      falhou(new Error('o arquivo do Cyberpunk veio sem o catálogo'));
    };
    script.onerror = () => {
      cprCarregando = null; // deixa tentar de novo
      falhou(new Error('não deu para baixar o Cyberpunk'));
    };
    document.head.appendChild(script);
  });
}

/* com o catálogo em mãos, as fichas de Cyberpunk guardadas sem normalizar passam pelo cpArrumaFicha */
function cprCatalogoChegou() {
  for (const id in fichas) {
    if (!ehCpr(fichas[id])) continue;
    try {
      cpArrumaFicha(fichas[id]);
    } catch (e) {
      /* uma ficha estragada não impede as outras */
    }
  }
}

/* falta o catálogo para mostrar isto? (ficha de Cyberpunk, ou o modo Cyberpunk quando f não é dada) */
function faltaCpr(f) {
  if (window.CPR || !window.CPR_URL) return false;
  return f ? ehCpr(f) : modoDoSite() === 'cpr';
}

/* os módulos cpr-* e net usam o catálogo e as funções do módulo cyberpunk (000-ponte.js): baixam depois deles */
function moduloCpr(nome) {
  return carregaCyberpunk().then(() => modulo(nome));
}
