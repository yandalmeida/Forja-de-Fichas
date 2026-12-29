/* ================= FRASCOS, BOMBAS E OUTROS ITENS GASTOS EM COMBATE =================
   O botão "Usar" do inventário (act.italq, mod/nucleo/900) e do filtro de ações. Antes ele só rolava um número e gastava o item.
   Sem alvo, ou se a pessoa desistir da mira, nada é gasto. Fora da mesa continua a rolagem simples.

   Cada item é um destes jeitos de usar:
   - sv: salvaguarda { at, cd, dano, tipo, metade, cond, ef }, em quem está marcado ou na area da mira;
   - ataque: { dano, tipo, ef, so }: ataque à distância com arma improvisada (DES, sem proficiência);
   - zona: { at, cd, ... } que fica no chão; quem entra testa;
   - em: efeito em você ou no aliado marcado;
   - faz(uso): resolve à parte. */
const ARREMESSO = 6;
const chaoDe = (metros, lab) => ({ f: 'cubo', m: metros, livre: 1, lab });
const PEGA_FOGO = { per: { q: 'ini', e: '1d4', tp: 'fogo' }, n: 100, nt: 'até alguém gastar uma ação para apagar (DES CD 10)' };
const sofreComAguaBenta = token => /corruptor|mort[oa]s?[- ]viv/i.test(tipoDaCriatura(token));
const explosao = (tipo, cond) => ({ area: () => esferaA(9), sv: { at: 'des', cd: 10, dano: '3d6', tipo, metade: true, cond } });
const soproAlquimico = tipo => ({ area: () => coneDe(9), sv: { at: 'des', cd: 12, dano: '2d6', tipo, metade: true } });
const papelNaArma = tipo => ({ em: () => ({ dm: '+1d6', dmt: tipo, n: sorteiaFace(6) }) });

const ITENS_EM_COMBATE = {
  /* livro básico: em 2024 o alvo faz DES contra a sua CD; em 2014 você faz um ataque à distância */
  acido: { sv: { at: 'des', dano: '2d6', tipo: 'ácido' }, ataque: { dano: '2d6', tipo: 'ácido' } },
  fogoalq: { sv: { at: 'des', dano: '1d4', tipo: 'fogo', ef: PEGA_FOGO }, ataque: { ef: PEGA_FOGO } },
  aguabenta: {
    sv: { at: 'des', dano: '2d8', tipo: 'radiante' },
    ataque: { dano: '2d6', tipo: 'radiante' },
    so: sofreComAguaBenta,
    soTexto: 'corruptores e mortos-vivos'
  },
  antitoxina: { em: () => ({ vven: 1, n: 600, nt: 'vantagem em salvaguardas contra veneno' }) },
  estrepes: { zona: { area: chaoDe(1.5, 'Quadrado de 1,5 m'), at: 'des', cd: 15, dano: { expr: '1', tipo: 'perfurante' }, ef: { vel0: 1, n: 1 } } },
  esferas: { zona: { area: chaoDe(3, 'Quadrado de 3 m'), at: 'des', cd: 10, cond: ['caido'] } },
  srd_veneno: { em: () => ({ dm: '+1d4', dmt: 'veneno', uma: 1, n: 10, nt: 'com a arma envenenada' }) },
  /* Manual do Alquimista */
  a_acido: { ataque: { dano: '1d6', tipo: 'ácido' } },
  a_aguabenta: { ataque: { dano: '1d6', tipo: 'radiante' }, so: sofreComAguaBenta, soTexto: 'corruptores e mortos-vivos' },
  a_antidoto: { em: () => ({ vven: 1, n: sorteiaFace(6), nt: 'vantagem contra venenos e doenças naturais' }) },
  a_cola: { area: () => esferaA(1.5), sv: { at: 'des', cd: 10, cond: ['incapacitado'], ef: () => ({ n: sorteiaFace(4) }), repete: true } },
  a_fumaca: { area: () => esferaA(6), sv: { at: 'con', cd: 8, cond: ['atordoado'], ef: { n: 1 } } },
  a_luz: { area: () => esferaA(4.5), sv: { at: 'con', cd: 10, cond: ['cego'], ef: { n: 1 } } },
  a_congelante: explosao('frio'),
  a_eletrica: explosao('elétrico'),
  a_flamejante: explosao('fogo'),
  a_explosiva: { area: () => esferaA(9), faz: explodeEmAneis },
  a_fogovivo: { sv: { at: 'des', cd: 10, dano: '1d4', tipo: 'fogo', ef: PEGA_FOGO } },
  a_inc_atord: { sv: { at: 'con', cd: 12, cond: ['atordoado'], ef: () => ({ n: 10 * sorteiaFace(4) }) }, metros: 9999 },
  a_sopro_gelo: soproAlquimico('frio'),
  a_sopro_acido: soproAlquimico('ácido'),
  a_sopro_eletr: soproAlquimico('elétrico'),
  a_sopro_fogo: soproAlquimico('fogo'),
  a_papel_eletr: papelNaArma('elétrico'),
  a_papel_fogo: papelNaArma('fogo'),
  a_energetica: { faz: recuperaEspacoDe1, falta: semEspacoDe1Gasto }
};

/* ---- cada jeito de usar ---- */
const efeitoDoItemUsado = (eu, molde) => ({ src: eu.id, q: 'ini', anc: 'src', ...(typeof molde === 'function' ? molde() : molde) });
function pedeSalvaguardaDoItem({ eu, contas, nome, alvos }, { at, cd, dano, tipo, metade, cond, ef, repete }) {
  const dificuldade = cd || 8 + contas.pb + contas.m.des;
  const efeito = cond || ef ? { ...efeitoDoItemUsado(eu, ef || {}), ...(repete ? { rep: { at, cd: dificuldade } } : {}) } : null;
  pedeSalvaguarda({
    alvos: idsDos(alvos),
    at,
    cd: dificuldade,
    nome,
    cond: cond || [],
    ef: efeito,
    dano: dano ? { expr: dano, tipo, metade: !!metade } : null,
    src: eu.id
  });
}
function arremessaNoAlvo(uso, { dano, tipo, ef }) {
  const { eu, contas, nome, alvos } = uso;
  const acertou = ataqueDoBotao(uso, alvos[0], { nome, atributo: 'des', bonus: -contas.pb, dano, tipo });
  if (acertou && ef) pedeCondicoes([alvos[0].id], [], nome, efeitoDoItemUsado(eu, ef));
}
/* Bomba Explosiva: 3d6 + 1d6 de fogo até 3 m do centro, 2d6 até 6 m e 1d6 até 9 m */
function explodeEmAneis({ eu, nome, alvos, area }) {
  const forte = rolaExpressao('3d6').total;
  const fogo = rolaExpressao('1d6').total;
  const medio = rolaExpressao('2d6').total;
  const fraco = rolaExpressao('1d6').total;
  const { x, y } = area.a;
  const metros = token => (Math.hypot(token.x - x, token.y - y) / tamanhoDaCelula()) * 1.5;
  alvos.forEach(token => {
    const distancia = metros(token);
    aplicaDanoDe(eu.id, token.id, distancia <= 3.1 ? forte : distancia <= 6.1 ? medio : fraco, 'concussão', nome);
    if (distancia <= 3.1) aplicaDanoDe(eu.id, token.id, fogo, 'fogo', nome);
  });
  mostraRolagem({ label: nome, total: forte + fogo, det: `centro ${forte} + ${fogo} de fogo · até 6 m ${medio} · até 9 m ${fraco}` });
}
/* Poção Energética: um espaço de 1º círculo de volta */
function semEspacoDe1Gasto({ ficha }) {
  return +(ficha.slots || {})[1] > 0 ? '' : 'nenhum espaço de 1º círculo gasto.';
}
function recuperaEspacoDe1({ nome }) {
  mudaFicha(ficha => (ficha.slots = { ...ficha.slots, 1: Math.max(0, +ficha.slots[1] - 1) }));
  mostraAviso(nome + ': recuperou um espaço de 1º círculo.');
}

/* ---- em quem ---- */
/* os alvos marcados que valem, ou { falta } */
function alvosDoItem(regra, { eu, nome }) {
  if (regra.em) {
    const falta = ajudaNaoChega(eu, 1.5); // 264
    return falta ? { falta: nome + ': ' + falta } : { alvos: [aliadoOuEu(eu, 1.5)] };
  }
  if (!regra.sv && !regra.ataque) return { alvos: [] };
  const metros = regra.metros || ARREMESSO;
  const marcados = marcadosSemMim(eu).filter(token => metrosEntre(eu, token) <= metros + 0.1);
  if (!marcados.length) return { falta: nome + ': marque (🎯) o alvo' + (metros < 9999 ? ' a até ' + metros + ' m' : '') + '. Nada foi gasto.' };
  const valem = regra.so ? marcados.filter(regra.so) : marcados;
  return valem.length ? { alvos: valem } : { falta: nome + ': só faz efeito em ' + regra.soTexto + '. Nada foi gasto.' };
}
/* um frasco acerta uma criatura; o incenso, quem estiver marcado */
const soUmAlvo = regra => !regra.area && (regra.metros || ARREMESSO) === ARREMESSO;

/* ---- pagar e resolver ---- */
function gastaUmItem(indice) {
  mudaFicha(ficha => {
    const item = ficha.itens[indice];
    item.q = (item.q === undefined || item.q === '' ? 1 : +item.q || 0) - 1;
    if (item.q <= 0) ficha.itens.splice(indice, 1);
  });
}
function resolveItem(regra, uso) {
  const { eu, ficha, nome, alvos } = uso;
  if (regra.faz) return regra.faz(uso);
  if (regra.em) return pedeCondicoes(idsDos(alvos), [], nome, efeitoDoItemUsado(eu, regra.em));
  const comAtaque = regra.ataque && (!regra.sv || ficha.sis === '2014');
  return comAtaque ? arremessaNoAlvo(uso, regra.ataque) : pedeSalvaguardaDoItem(uso, regra.sv);
}
/* a zona fica no chão; a ação e o item só saem com o lugar escolhido (area.paga, mod/mesa/901) */
function espalhaNoChao({ eu, nome, paga }, { area, at, cd, dano, cond = [], ef }) {
  const gatilho = {
    w: ['ent'],
    sv: at,
    cd,
    cond,
    ...(dano ? { dano: { ...dano, metade: false } } : {}),
    ...(ef || cond.length ? { ef: { src: eu.id, q: 'fim', anc: 'alvo', ...(ef || {}) } } : {})
  };
  poeZonaDoBotao(nome, { ...area, alcance: area.m, quem: eu.id, paga: (_, continua) => paga(continua) }, eu, gatilho, { rest: 600 });
}
/* true = este arquivo cuidou do uso */
function usaItemEmCombate(indice) {
  const ficha = fichaAberta();
  const item = (ficha.itens || [])[indice];
  const eu = SESSAO && tokenDaFichaAberta();
  const regra = item && ITENS_EM_COMBATE[item.k];
  if (!regra || !eu) return false;
  const uso = { eu, ficha, contas: calcula(ficha), nome: item.n };
  const falta = regra.falta && regra.falta(uso);
  if (falta) {
    mostraAviso(item.n + ': ' + falta);
    return true;
  }
  uso.paga = continua =>
    pedeAcao(
      window.gastoDoItem(ficha, indice), // mod/mesa/056
      gasto => {
        gastaAcao(gasto, eu);
        gastaUmItem(indice);
        continua();
        desenhaIniciativa();
      },
      { src: eu }
    );
  if (regra.zona) {
    espalhaNoChao(uso, regra.zona);
    return true;
  }
  if (regra.area) {
    const segue = (alvos, area) => uso.paga(() => resolveItem(regra, { ...uso, alvos: tokensMarcados(), area }));
    if (miraParaMarcar(item.n, regra.area(), segue)) return true;
  }
  const { alvos, falta: semAlvo } = alvosDoItem(regra, uso);
  if (semAlvo) mostraAviso(semAlvo);
  else uso.paga(() => resolveItem(regra, { ...uso, alvos: soUmAlvo(regra) ? alvos.slice(0, 1) : alvos }));
  return true;
}

/* ---- antitoxina e antídoto: vantagem contra veneno (ajusteDaSalvaguarda, mod/mesa/130) ---- */
function antitoxinaNaSalvaguarda(token, { cond: condicoes, dano }, vantagem) {
  const contraVeneno = (condicoes || []).includes('envenenado') || /veneno/.test((dano || {}).tipo || '');
  if (contraVeneno) efeitosDoToken(token).forEach(({ vven, n }) => vven && vantagem.v.push(n));
}
