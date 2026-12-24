/* ================= SW5e: PROPRIEDADES QUE A PESSOA ESCOLHE OU QUE PEDEM SALVAGUARDA =================
   Completa 027 (que lê as propriedades da arma, já com as modificações). Aqui ficam as regras; os botões estão em 95-sw5e/070.
   arma.swm guarda o que está ligado: { dir, pic, pen, maos: 1 } valem até desligar; { def, rck: 1 ou { t, k } } mexem na CA e, numa
   mesa com iniciativa, acabam sozinhos no começo do próximo turno do token t (k = o turno em que foram ligados). */
const SW_MODOS_DA_ARMA = {
  dir: { n: 'Cruel', q: v => `−${v} no ataque e +${v} no dano` },
  pic: { n: 'Perfurante', q: v => `+${v} no ataque e −${v} no dano` },
  def: { n: 'Defensiva', q: v => `+${v} na CA; −${v} no ataque e no dano com esta arma, até o começo do seu próximo turno`, ca: 1 },
  rck: { n: 'Imprudente', q: v => `−${v} na CA; +${v} no ataque e no dano com esta arma, até o começo do seu próximo turno`, ca: -1 },
  pen: { n: 'Penetrante', q: v => `gasta ${v} de munição; o mesmo ataque vale contra quem estiver até 4,5 m atrás do alvo (marque os dois)` }
};
/* sinal de cada modo no ataque e no dano */
const SW_SINAL_DO_MODO = { dir: [-1, 1], pic: [1, -1], def: [-1, -1], rck: [1, 1] };

/* efeitos de quem é acertado: salvaguarda com a CD da propriedade */
const SW_AO_ACERTAR = {
  shk: { n: 'Chocante', at: 'des', tipo: 'elétrico', cond: 'chocado', quando: 'fim', txt: 'chocado' },
  son: { n: 'Sonora', at: 'con', tipo: 'sônico', cond: 'surdo', quando: 'fim', txt: 'surdo' },
  neu: { n: 'Neural', at: 'sab', tipo: 'psíquico', cond: 'amedrontado', quando: 'ini', txt: 'amedrontado' }
};
/* no lugar do ataque, o alvo faz uma salvaguarda contra o dano da arma. gasta: usa munição · teto: a CD não passa do número */
const SW_NO_LUGAR_DO_ATAQUE = {
  bur: { n: 'Rajada', at: 'des', gasta: 1, area: 1, q: 'todos num cubo de 3 m' },
  rap: { n: 'Disparo rápido', at: 'des', gasta: 1, dobra: 1, q: 'um alvo, dados de dano em dobro' },
  bit: { n: 'Mordida ácida', at: 'con', teto: 1, q: 'quem falhar tem desvantagem no próximo ataque', ef: { aa: -1, atk: 1, q: 'fim', anc: 'alvo' } },
  bri: { n: 'Queimar', at: 'des', teto: 1, q: 'quem falhar sofre o modificador do dano de novo, em fogo, no começo do próximo turno' },
  cor: { n: 'Corromper', at: 'sab', teto: 1, q: 'quem falhar não recupera PV até o começo do seu próximo turno' }
};

/* o modo está ligado agora? */
function swModoLigado(arma, modo) {
  const ligado = (arma.swm || {})[modo];
  if (!ligado || typeof ligado !== 'object') return !!ligado;
  const token = SESSAO && MAPA.toks && MAPA.toks.get(ligado.t);
  return !!token && idDoTurnoAtual(token) === ligado.k;
}
/* quanto a modificação de recarga (Núcleo de rajada, Núcleo rápido) deixa a propriedade gastando */
function swGastoPelaRecarga(recarga, fracoes, atual) {
  if (!recarga) return atual;
  const fatia = Math.max(2, Math.ceil(recarga / fracoes[atual ? 1 : 0]));
  return atual ? Math.min(atual, fatia) : fatia;
}
/* a DES e a proficiência de uma arma inteligente: [DES, proficiência], ou null */
function swArmaInteligente(arma) {
  const doCatalogo = swArmaDoCatalogo(arma);
  let numeros = ((doCatalogo && doCatalogo.pv) || {}).smr || null;
  for (const { smr, smrMais } of swEfeitosDaPeca(arma)) {
    if (!smr) continue;
    numeros = numeros ? [Math.min(20, numeros[0] + smrMais[0]), Math.min(6, numeros[1] + smrMais[1])] : smr;
  }
  return numeros;
}
/* FOR ou DES mínima, com as modificações e com a arma de uma mão segurada com as duas. 0 = sem exigência */
function swMinimoDaArma(arma, propriedade, { valores, tem }) {
  let minimo = +valores[propriedade] || 0;
  const desce = degraus => {
    minimo -= 2 * degraus;
    if (minimo < 11) minimo = 0;
  };
  for (const { min } of swEfeitosDaPeca(arma)) {
    if (!minimo || !min || min[propriedade] === undefined) continue;
    if (min[propriedade]) desce(min[propriedade]);
    else minimo = 0;
  }
  if (minimo && propriedade === 'str' && !tem.has('two') && swModoLigado(arma, 'maos')) desce(1);
  return minimo;
}
/* o que falta para usar a arma sem desvantagem: { str: 'FOR 15', dex: 'DES 13' } */
function swFaltaParaAArma(ficha, arma, contas) {
  if (!ehSw(ficha)) return {};
  const propriedades = swPropriedadesDaArma(arma);
  const inteligente = swArmaInteligente(arma);
  const forca = swMinimoDaArma(arma, 'str', propriedades);
  const destreza = swMinimoDaArma(arma, 'dex', propriedades);
  const temDes = inteligente ? inteligente[0] : contas.at.des;
  return {
    ...(forca > contas.at.for ? { str: 'FOR ' + forca } : {}),
    ...(destreza > temDes ? { dex: 'DES ' + destreza } : {})
  };
}
/* soma os modos ligados na conta da arma (swContaDaArma) */
function swSomaModos(arma, conta, valores) {
  for (const [modo, [noAtaque, noDano]] of Object.entries(SW_SINAL_DO_MODO)) {
    const valor = +valores[modo] || 0;
    if (!valor || !swModoLigado(arma, modo)) continue;
    conta.at += noAtaque * valor;
    conta.dn += noDano * valor;
    if (modo === 'dir' || modo === 'pic') conta.escolhido += noAtaque * valor;
    conta.notas.push(SW_MODOS_DA_ARMA[modo].n.toLowerCase() + ' ligada');
  }
}
/* bônus e penalidades na CA das armas em uso: [[nome, valor], ...] */
function swCaDosModos(ficha) {
  if (!ehSw(ficha)) return [];
  return (ficha.armas || [])
    .filter(arma => arma.swm && arma.ativa !== false && itemFunciona(arma))
    .flatMap(arma => {
      const { valores } = swPropriedadesDaArma(arma);
      return ['def', 'rck']
        .filter(modo => valores[modo] && swModoLigado(arma, modo))
        .map(modo => [arma.nome + ' (' + SW_MODOS_DA_ARMA[modo].n.toLowerCase() + ')', SW_MODOS_DA_ARMA[modo].ca * valores[modo]]);
    });
}
/* munição que um ataque comum gasta: 1, ou o número de "penetrante" quando ligada */
function swMunicaoDoAtaque(ficha, arma) {
  if (!ehSw(ficha) || !swModoLigado(arma, 'pen')) return 1;
  return +swPropriedadesDaArma(arma).valores.pen || 1;
}
/* o que o ataque leva para a rolagem: desvantagem por atributo mínimo e as salvaguardas de quem for acertado */
function swExtrasDoAtaque(ficha, arma, ataque, contas) {
  if (!ehSw(ficha)) return {};
  const falta = Object.values(swFaltaParaAArma(ficha, arma, contas));
  const { valores, tem } = swPropriedadesDaArma(arma);
  const acertos = itemFunciona(arma) ? Object.keys(SW_AO_ACERTAR).filter(p => valores[p]) : [];
  const swAcerto = { lista: acertos.map(p => ({ p, cd: valores[p] })), desarma: tem.has('drm') ? ataque.cd : 0 };
  return {
    ...(falta.length ? { dis: true, disMotivo: 'precisa de ' + falta.join(' e ') } : {}),
    ...(swAcerto.lista.length || swAcerto.desarma ? { swAcerto } : {})
  };
}
/* depois do acerto, na mesa: pede as salvaguardas */
function swAoAcertar({ lista, desarma }, src, atingidos, criticos) {
  if (!SESSAO || !atingidos.length) return;
  for (const { p, cd } of lista) {
    const efeito = SW_AO_ACERTAR[p];
    pedeSalvaguarda({
      alvos: atingidos,
      at: efeito.at,
      cd,
      nome: efeito.n,
      dano: { expr: '1d4', tipo: efeito.tipo, metade: false },
      cond: [efeito.cond],
      ef: { src: src.id, n: 1, q: efeito.quando, anc: 'alvo' },
      src: src.id
    });
  }
  const desarmados = desarma ? atingidos.filter(id => criticos.includes(id)) : [];
  if (desarmados.length) pedeSalvaguarda({ alvos: desarmados, at: 'for', cd: desarma, nome: 'Desarmar (larga um objeto)', src: src.id });
}
/* tiros e golpes que trocam o ataque por uma salvaguarda: [{ p, n, at, cd, gasta, expr, impede, ... }] */
function swNoLugarDoAtaque(ficha, arma, contas) {
  if (!ehSw(ficha) || !itemFunciona(arma)) return [];
  const { valores } = swPropriedadesDaArma(arma);
  const existem = Object.keys(SW_NO_LUGAR_DO_ATAQUE).filter(p => valores[p] && (SW_NO_LUGAR_DO_ATAQUE[p].gasta ? arma.flag === 'r' : arma.flag !== 'r'));
  if (!existem.length) return [];
  // cruel e perfurante valem só para rolagens de ataque
  const semEscolha = { ...arma, swm: { ...arma.swm, dir: 0, pic: 0 } };
  const ataque = contaDoAtaque(ficha, semEscolha, contas);
  const falta = swFaltaParaAArma(ficha, arma, contas).str;
  return existem.map(p => {
    const regra = SW_NO_LUGAR_DO_ATAQUE[p];
    return {
      ...regra,
      p,
      cd: regra.teto ? Math.min(ataque.cd, valores[p]) : ataque.cd,
      gasta: regra.gasta ? valores[p] : 0,
      expr: regra.dobra ? ataque.rola.replace(/^(\d*)d/, (_, n) => 2 * (+n || 1) + 'd') : ataque.rola,
      impede: regra.gasta && falta ? 'precisa de ' + falta : ''
    };
  });
}
