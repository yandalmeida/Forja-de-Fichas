/* ================= DADOS 3D (ligação com o site) =================
   O módulo src/mod/dados3d desenha os dados; aqui fica só a decisão de quando mostrar.
   Liga e desliga no perfil (PERFIL.ef.dados3d, ligado por padrão) e não aparece com "menos movimento". */
const dados3dLigado = () => (PERFIL.ef || {}).dados3d !== false && !semAnimacao();

// det: o detalhe de uma rolagem ("2d20[14,7] maior +5"). Chamado nas suas rolagens e nas que chegam da mesa.
function dados3dMostra(det) {
  if (!dados3dLigado() || !/d\d+\[/.test(String(det || ''))) return;
  modulo('dados3d')
    .then(m => m.rolar(m.gruposDoDetalhe(det)))
    .catch(() => {}); // sem rede ou sem WebGL: fica só o resultado em texto, como antes
}
