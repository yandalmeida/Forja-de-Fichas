/* ================= SW5e: MODIFICAÇÕES E PROPRIEDADES QUE ENTRAM NA CONTA =================
   Uma arma, armadura ou escudo da ficha guarda as modificações instaladas em peca.mods = [chave do item, ...] (as chaves
   'sw5e_mod_<família>_<raridade>' de 025). O efeito de cada uma vem do catálogo (ef, feito em ferramentas/sw5e):
     p:   { propriedade: [valor, soma, teto] }: ganha a propriedade com esse valor; se já tiver, soma até o teto
     com: propriedades sem número que ela dá · sem: propriedades que ela tira
     tp: a arma passa a causar esse tipo de dano · min: { str, dex: degraus } baixa a FOR ou DES exigida (0 = some)
     fr: { bur, rap: [sem, com] }: ganha rajada ou disparo rápido gastando essa fração da recarga · smr, smrMais: inteligente
     at, dn: bônus no ataque e no dano · dd: dado de dano a mais · al: [normal, longo] metros de alcance a mais · fx: efeito no personagem (o mesmo formato dos itens)
   Propriedades que mudam a conta da arma: brutal (dados a mais no crítico), afiada (margem de crítico), viciosa (soma quando
   o dado sai no máximo), pesada (metade do mod. de FOR a mais) e potente (FOR ou DES). */
const SW_ESPACOS_DA_PECA = 4;
const swModificacao = chave => {
  const item = TALENTOS_E_ITENS.I[chave];
  return item && item.cat === 'Modificação' ? item : null;
};
const swModificacoesDe = peca => ((peca && peca.mods) || []).map(swModificacao).filter(Boolean);
const swEfeitosDaPeca = peca =>
  swModificacoesDe(peca)
    .map(m => m.ef)
    .filter(Boolean);

/* chave da arma do catálogo com este nome (o mapa é refeito quando o conteúdo expandido chega ou a Oficina cria uma arma) */
const swChavesPorNome = { quantas: -1, mapa: new Map() };
function swChaveDaArma(nome) {
  const chaves = Object.keys(SW_ARMAS);
  if (swChavesPorNome.quantas !== chaves.length) {
    swChavesPorNome.quantas = chaves.length;
    swChavesPorNome.mapa = new Map(chaves.map(k => [SW_ARMAS[k].n, k]));
  }
  return swChavesPorNome.mapa.get(nome) || '';
}
/* arma guardada antes de existir o swk: reconhece pelo nome, para não ser confundida com a de nome parecido do D&D (Pistola, Arco curto) */
function swReconheceArma(arma) {
  if (arma.swk) return;
  const chave = swChaveDaArma(arma.nome) || swChaveDaArma(((/\(([^)]+)\)$/.exec(arma.nome || '') || [])[1] || '').replace(/^./, c => c.toUpperCase()));
  if (chave) arma.swk = chave;
}
const swArmaDoCatalogo = arma => SW_ARMAS[arma.swk || swChaveDaArma(arma.nome)] || null;
/* alcance da arma à distância ou de arremesso, em metros: [normal, longo] ou null */
function swAlcanceDaArma(arma) {
  const doCatalogo = swArmaDoCatalogo(arma);
  const metros = String((doCatalogo && doCatalogo.alc) || '')
    .replace(/,/g, '.')
    .match(/[\d.]+/g);
  if (!metros || metros.length < 2) return null;
  const [normal, longo] = metros.map(Number);
  return swEfeitosDaPeca(arma).reduce((a, efeito) => (efeito.al ? [a[0] + efeito.al[0], a[1] + efeito.al[1]] : a), [normal, longo]);
}
/* propriedades da arma com as modificações: { valores: { bru: 2, ... }, tem: Set de propriedades } */
function swPropriedadesDaArma(arma) {
  const doCatalogo = swArmaDoCatalogo(arma);
  const valores = { ...((doCatalogo && doCatalogo.pv) || {}) };
  const tem = new Set((doCatalogo && doCatalogo.pp) || []);
  for (const efeito of swEfeitosDaPeca(arma)) {
    for (const [propriedade, [valor, soma, teto]] of Object.entries(efeito.p || {})) {
      const atual = valores[propriedade];
      valores[propriedade] = atual ? Math.max(atual, Math.min(teto, atual + soma)) : valor;
      tem.add(propriedade);
    }
    (efeito.com || []).forEach(p => tem.add(p));
    (efeito.sem || []).forEach(p => tem.delete(p));
  }
  for (const { fr } of swEfeitosDaPeca(arma)) {
    for (const [propriedade, fracoes] of Object.entries(fr || {})) {
      valores[propriedade] = swGastoPelaRecarga(valores.rel, fracoes, valores[propriedade] || 0);
      tem.add(propriedade);
    }
  }
  return { valores, tem };
}
const swMaiorEntre = (contas, a, b) => (contas.m[a] > contas.m[b] ? a : b);
/* arma potente à distância usa FOR ou DES, a maior; null = o atributo de sempre */
function swAtributoDaArma(ficha, arma, contas) {
  if (!ehSw(ficha) || arma.flag !== 'r' || (arma.attr && arma.attr !== 'auto')) return null;
  return swPropriedadesDaArma(arma).tem.has('mig') ? swMaiorEntre(contas, 'for', 'des') : null;
}
/* Crítico Aprimorado do Especialista de Assalto (3º nível): a margem de crítico com armas aumenta em 1 e soma com a da arma afiada */
const swMargemDoArquetipo = ficha =>
  ficha.classes.some(classe => /assault_specialist$/.test(classe.sk || '') && +classe.n >= 3 && !caracteristicaSem(ficha, classe.c, /^crítico aprimorado/i, 3))
    ? 1
    : 0;
/* o que as modificações e propriedades somam num ataque com a arma: { at, dn, dados, brutal, afiada, viciosa, notas }.
   mod e pb: os da arma inteligente, no lugar dos da ficha · escolhido: parte de at que vem de cruel ou perfurante */
function swContaDaArma(ficha, arma, atributo, contas) {
  const conta = { at: 0, dn: 0, dados: [], brutal: 0, afiada: 0, viciosa: 0, escolhido: 0, notas: [] };
  if (!ehSw(ficha) || !itemFunciona(arma)) return conta;
  const { valores, tem } = swPropriedadesDaArma(arma);
  for (const modificacao of swModificacoesDe(arma)) {
    const efeito = modificacao.ef || {};
    conta.at += efeito.at || 0;
    conta.dn += efeito.dn || 0;
    if (efeito.dd) conta.dados.push(efeito.dd);
    conta.notas.push(modificacao.n);
  }
  swSomaModos(arma, conta, valores);
  const inteligente = atributo === 'des' ? swArmaInteligente(arma) : null;
  if (inteligente) {
    conta.mod = modDoValor(inteligente[0]);
    conta.pb = inteligente[1];
  }
  conta.brutal = +valores.bru || 0;
  conta.afiada = (+valores.ken || 0) + swMargemDoArquetipo(ficha);
  conta.viciosa = +valores.vic || 0;
  if (tem.has('hvy') && atributo === 'for') conta.dn += Math.max(1, Math.ceil(contas.m.for / 2));
  return conta;
}
/* expressão que vai para os dados: "2d4" viciosa 1 e brutal 1 → "2d4v1+1d4v1c" (v = soma quando sai o máximo; c = só no crítico) */
function swDadoDaArma(dado, conta) {
  const viciosa = conta.viciosa ? 'v' + conta.viciosa : '';
  const face = (String(dado || '').match(/d(\d+)/i) || [])[1];
  const daArma = String(dado || '').replace(/(\d*d\d+)/i, '$1' + viciosa);
  return daArma + (conta.brutal && face ? `+${conta.brutal}d${face}${viciosa}c` : '');
}
/* "19–20 no crítico, brutal 1": para mostrar na linha do ataque */
function swNotasDaArma(conta, critico) {
  return [
    ...conta.notas,
    conta.afiada ? `crítico com ${critico}–20` : '',
    conta.brutal ? `brutal ${conta.brutal}` : '',
    conta.viciosa ? `viciosa ${conta.viciosa}` : ''
  ].filter(Boolean);
}

/* propriedades que o resto do site lê direto na arma (props e flag): a modificação muda ali e lembra o que mudou, para desfazer ao tirar */
const SW_PROPRIEDADE_NO_MOTOR = { lgt: 'leve', hvy: 'pesada', two: 'duas', rch: 'alcance', thr: 'arremesso', ver: 'versatil' };
function swAplicaNaArma(arma) {
  const antes = arma.modMudou;
  if (antes) {
    arma.props = (arma.props || []).filter(p => !antes.pos.includes(p)).concat(antes.tirou.filter(p => !(arma.props || []).includes(p)));
    if (antes.flag !== undefined && arma.flag === 'f') arma.flag = antes.flag;
    if (antes.tipo !== undefined) arma.tipo = antes.tipo;
    delete arma.modMudou;
  }
  const props = new Set(arma.props || []);
  const mudou = { pos: [], tirou: [] };
  for (const efeito of swEfeitosDaPeca(arma)) {
    if (efeito.tp) {
      if (mudou.tipo === undefined) mudou.tipo = arma.tipo || '';
      arma.tipo = efeito.tp;
    }
    for (const propriedade of efeito.com || []) {
      const nome = SW_PROPRIEDADE_NO_MOTOR[propriedade];
      if (nome && !props.has(nome)) {
        props.add(nome);
        mudou.pos.push(nome);
      }
      if (propriedade === 'fin' && !arma.flag) {
        mudou.flag = arma.flag || '';
        arma.flag = 'f';
      }
    }
    for (const propriedade of efeito.sem || []) {
      const nome = SW_PROPRIEDADE_NO_MOTOR[propriedade];
      if (nome && props.delete(nome)) mudou.tirou.push(nome);
    }
  }
  arma.props = [...props];
  if (mudou.pos.length || mudou.tirou.length || mudou.flag !== undefined || mudou.tipo !== undefined) arma.modMudou = mudou;
}
/* a armadura vestida ficou silenciosa? (perdeu "volumosa" e o escudo não é "chamativo") */
function swSemBarulho(ficha) {
  if (!ehSw(ficha)) return false;
  const vestida = (ficha.defesa || []).find(d => d.id === ficha.defArm);
  return swEfeitosDaPeca(vestida).some(efeito => (efeito.sem || []).includes('Bulky'));
}
/* efeitos no personagem das modificações das peças em uso: [[nome, fx], ...], como fontesFx */
function swFontesDasModificacoes(ficha) {
  if (!ehSw(ficha)) return [];
  const emUso = [...(ficha.armas || []).filter(a => a.ativa !== false), ...defesasEmUso(ficha)].filter(itemFunciona);
  return emUso
    .flatMap(swModificacoesDe)
    .filter(m => m.ef && m.ef.fx)
    .map(m => [m.n, m.ef.fx]);
}
