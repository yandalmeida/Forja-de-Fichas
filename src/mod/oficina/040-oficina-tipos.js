/* Tipos de criação da Oficina, grupos do menu e a descrição curta de cada criação */
injectHB();
/* exported ofTipoMuda */
/* tipo de criação aberto na Oficina; o módulo de compartilhar troca por ofTipoMuda */
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.ofs !== undefined) act.oftipo({ dataset: { v: e.target.value } });
});
