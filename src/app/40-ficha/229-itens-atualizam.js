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
  if (linha && linha.k === peca.mk) {
    linha.n = peca.nome || peca.n || linha.n;
    linha.fx = null; // o efeito já vale pela arma ou pela peça de defesa: a linha só guarda cargas e botões
  }
}

/* ---------- armadura e escudo mágicos do catálogo vão para as defesas (aba Combate), não para a lista de itens ----------
   Escudo: item.escudo (bônus além dos +2 do escudo). Armadura: item.arm (a armadura comum de base; lista = o jogador escolhe na loja).
   O ca do fx vira o bônus da peça (assim não conta duas vezes); o resto do fx vai junto. Armadura e Escudo +1 a +3 seguem o caminho antigo. */
function pecaDeDefesaDoCatalogo(chave, item, base) {
  if (!item || EH_ESCUDO_ANTIGO.test(chave) || EH_ARMADURA_ANTIGA.test(chave)) return null;
  const { ca, ...outros } = item.fx || {};
  const comum = { n: item.n, fx: Object.keys(outros).length ? outros : null, obs: item.r || '', mk: chave, sintReq: !!item.sint, sint: false };
  if (item.escudo !== undefined) return { t: 'escudo', base: 2, bonus: +item.escudo || +ca || 0, kg: 3, ...comum };
  if (!item.arm) return null;
  const escolhida = Array.isArray(item.arm) ? armaduraEscolhida(item.arm, base) : item.arm;
  if (!ARMADURAS[escolhida]) return null;
  const nome = Array.isArray(item.arm) ? `${item.n} (${ARMADURAS[escolhida][0]})` : item.n;
  return { t: 'armadura', k: escolhida, bonus: +ca || 0, kg: PESO_DA_ARMADURA[escolhida] || 0, ...comum, n: nome };
}
const armaduraEscolhida = (opcoes, base) => (opcoes.includes(base) ? base : opcoes.includes('malha') ? 'malha' : opcoes[0]);

/* fichas de antes: a armadura ou o escudo mágico que ficou na lista de itens passa para as defesas. Se estava equipado e a peça vestida
   é comum (sem bônus nem catálogo), veste o mágico. Com cargas, a linha fica só para guardar as cargas e os botões (sem efeito) */
function defesasDoCatalogo(ficha) {
  if (!ficha.defesa) return;
  let mudou = false;
  (ficha.itens || []).slice().forEach(item => {
    if (item.mont) return; // está na montaria (40-ficha/194): fica com ela
    const peca = pecaDeDefesaDoCatalogo(item.k, TALENTOS_E_ITENS.I[item.k], null);
    if (!peca || ficha.defesa.some(defesa => defesa.mk === item.k)) return;
    const id = uid();
    ficha.defesa.push({ id, ...peca, n: item.n || peca.n, obs: item.obs || peca.obs, sint: !!item.sint }); // a anotação do jogador fica
    vesteSeAComumEstiver(ficha, peca.t, id, !!item.eq);
    if ((TALENTOS_E_ITENS.I[item.k] || {}).cargas) item.fx = null;
    else ficha.itens.splice(ficha.itens.indexOf(item), 1);
    mudou = true;
  });
  if (mudou) sincronizaDefesa(ficha);
}
function vesteSeAComumEstiver(ficha, tipo, id, equipado) {
  const campo = tipo === 'escudo' ? 'defEsc' : 'defArm';
  const vestida = ficha.defesa.find(defesa => defesa.id === ficha[campo]);
  const comum = vestida && !vestida.mk && !+vestida.bonus;
  if (!vestida || (equipado && comum)) ficha[campo] = id;
}
