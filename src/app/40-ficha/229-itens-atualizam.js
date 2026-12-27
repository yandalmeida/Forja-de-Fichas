/* ================= ITENS DAS FICHAS DE ANTES PEGAM O QUE O CATÁLOGO GANHOU =================
   Ao entrar na ficha, o item copia os poderes do catálogo (copiaPoderes, 10-nucleo/050) e as cargas. Quando o catálogo ganha poderes ou
   cargas depois (catalogos/poderes_dos_itens.js), a ficha antiga não via. Aqui, a cada conta da ficha (atualizaDefesas chama), o item:
   - ganha os poderes do catálogo que ainda não tem (pelo nome), uma vez só: item.pwDe guarda os do catálogo já oferecidos, assim o que o
     jogador apagar não volta;
   - ganha as cargas, se não tinha nenhuma;
   - arma ou escudo mágico com cargas ganha a linha no inventário que guarda as cargas e os botões (como faz ganhaArmaMagica). */

function itensPegamDoCatalogo(ficha) {
  (ficha.itens || []).forEach(item => itemPegaDoCatalogo(item));
  [...(ficha.armas || []), ...(ficha.defesa || [])].forEach(peca => linhaDosPoderesDaPeca(ficha, peca));
}

function itemPegaDoCatalogo(item) {
  const doCatalogo = item && TALENTOS_E_ITENS.I[item.k];
  if (!doCatalogo) return;
  if (doCatalogo.cargas && !+item.max) {
    item.max = doCatalogo.cargas;
    item.cg = doCatalogo.cargas;
  }
  const doLivro = doCatalogo.pw || [];
  if (!doLivro.length) return;
  const jaOferecidos = item.pwDe || [];
  const atuais = item.pw !== undefined ? item.pw : null;
  if (!atuais) return; // sem cópia própria: poderesDoItem já lê o catálogo direto
  const faltam = doLivro.filter(poder => !jaOferecidos.includes(poder.id) && !atuais.some(meu => meu.n === poder.n));
  if (faltam.length) item.pw = [...atuais, ...copiaPoderes(faltam)];
  if (faltam.length || jaOferecidos.length !== doLivro.length) item.pwDe = doLivro.map(poder => poder.id);
}

/* arma ou escudo do catálogo (peca.mk) com cargas: a linha do inventário guarda as cargas e mostra os botões (poderesDosItens não
   repete os da arma quando a linha existe) */
function linhaDosPoderesDaPeca(ficha, peca) {
  const doCatalogo = peca && peca.mk && TALENTOS_E_ITENS.I[peca.mk];
  if (!doCatalogo || !doCatalogo.cargas) return;
  if ((ficha.itens || []).some(item => item.k === peca.mk)) return;
  adicionaItem(ficha, peca.mk); // 40-ficha/180
  const linha = ficha.itens[ficha.itens.length - 1];
  if (linha && linha.k === peca.mk) linha.n = peca.nome || peca.n || linha.n;
}
