/* ================= AS ÚLTIMAS MAGIAS (frente automacao-dnd, 25/12/2026) =================
   O que faltava das magias que mudam o combate. O que cabe numa tabela entra nas tabelas de sempre (EFEITO_MAGIA, MAGIAS_COM_ESCOLHA,
   EFEITOS_DAS_ZONAS); aqui ficam essas linhas novas, as criaturas que vêm do bestiário e as magias que precisam de conta própria:
   - magiaFinal(conj): chamada por resolveMagiaQueFaltava (mod/ficha/061); true = a magia já foi resolvida.
   - criaturasDaMagia(...): chamada por magiasResolvidasNaMesa (mod/ficha/161).
   As que só têm efeito fora do combate (Consertar, Sonho, Mansão Magnífica...) continuam como texto, de propósito. */

/* ---- efeitos no token ---- */
const DE_QUEM_CONJURA = { cond: [], quando: 'sempre', eu: 2 };
const EM_ALIADOS = { cond: [], quando: 'sempre', eu: 1 };
Object.assign(EFEITO_MAGIA, {
  geada: { cond: [], aa: -1, atk: 1, dur: ATE_O_TURNO_DO_ALVO },
  lufada: { cond: [], quando: 'falha', emp: 1, mt: 1.5, semConc: 1 },
  'pulso arcano': { cond: [], vp: -3, dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'acalmar emoções': { cond: [] },
  'patas de aranha': { ...EM_ALIADOS, nt: 'escala paredes e tetos com as mãos livres; escalada igual ao deslocamento' },
  'pés de pluma': { ...EM_ALIADOS, nt: 'vantagem em Furtividade; não deixa rastros' },
  'andar na água': { ...EM_ALIADOS, nt: 'anda sobre líquidos como se fossem chão firme' },
  'vento protetor': { ...DE_QUEM_CONJURA, cond: ['surdo'], adist: 1 },
  'garra terrestre de maximilian': { cond: ['contido'], nt: 'solta-se com um teste de FOR contra a CD da magia' },
  'enfeitiçar plateia': {
    cond: [],
    nt: '−10 em Percepção e na Percepção Passiva',
    v14: { nt: 'desvantagem para perceber qualquer um que não seja quem conjurou' }
  },
  'zona da verdade': { cond: [], nt: 'não consegue mentir de propósito enquanto estiver na área' },
  cochilo: { cond: ['inconsciente'], quando: 'sempre', nt: 'acorda se sofrer dano ou for sacudido' },
  'guardião da natureza': { ...DE_QUEM_CONJURA },
  'ruína elemental': { cond: [] },
  'fortalecer perícia': { ...EM_ALIADOS, nt: 'dobra a proficiência na perícia escolhida' },
  'inverter a gravidade': { cond: [], vel0: 1, nt: 'caiu para cima e flutua no topo; cai de volta quando a magia acabar' },
  'transmutar rocha': { cond: ['contido'], nt: 'gasta a ação para se soltar da lama' },
  dispersar: { cond: [], dur: ATE_O_TURNO_DE_QUEM_FEZ, nt: 'teletransportado: quem conjurou escolhe um lugar no chão a até 36 m' },
  'andar no vento': {
    ...EM_ALIADOS,
    vv: 90,
    res: 'físico',
    v14: { res: 'físico não mágico' },
    ic: 'caido',
    nt: 'nuvem: só pode Disparar ou começar a voltar à forma normal (1 minuto)'
  },
  'investidura de vento': { ...DE_QUEM_CONJURA, vv: 18, adist: 1, kd: '' },
  'antipatia/simpatia': { cond: [] },
  aprisionamento: { cond: [] },
  'metamorfose verdadeira': { cond: [], nt: 'transformado: use a ficha da nova forma' },
  'metamorfose em massa': { cond: [], nt: 'transformado em fera: use a ficha dela' },
  'forma animal': { ...EM_ALIADOS, nt: 'transformado em fera: use a ficha dela' },
  lábia: { ...DE_QUEM_CONJURA, nt: 'testes de Carisma valem no mínimo 15 no d20' },
  'mão arcana': { cond: [] }
});

/* ---- magias em que se escolhe o efeito ao conjurar. d: o que muda na magia (tipo de resolução, dano) com essa escolha ---- */
const SEM_DANO = { dado: '', up: '' };
Object.assign(MAGIAS_COM_ESCOLHA, {
  'acalmar emoções': {
    q: 'O que acalmar?',
    op: {
      'Medo e encanto': { ic: ['enfeiticado', 'amedrontado'], nt: 'medo e encanto que já tinha ficam suspensos' },
      Hostilidade: { nt: 'indiferente a quem você escolher, até sofrer dano ou ver aliados sofrendo' }
    }
  },
  'guardião da natureza': {
    q: 'Qual forma?',
    op: {
      'Besta Primal': { vp: 3, nt: 'vantagem nos ataques de Força; visão no escuro de 36 m; +1d6 de energia corpo a corpo' },
      'Árvore Grandiosa': { tps: 'con', nt: 'vantagem nos ataques de Destreza e Sabedoria; chão a até 4,5 m é terreno difícil para inimigos' }
    }
  },
  'ruína elemental': {
    q: 'Qual tipo de dano?',
    op: Object.fromEntries(
      ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'].map(tipo => [
        tipo,
        { semres: tipo, nt: 'perde a resistência a ' + tipo + '; +2d6 na 1ª vez por turno que sofrer esse dano' }
      ])
    )
  },
  'antipatia/simpatia': {
    q: 'Antipatia ou simpatia?',
    op: {
      Antipatia: { cond: ['amedrontado'], nt: 'usa o movimento para se afastar do alvo da magia' },
      Simpatia: { cond: ['enfeiticado'], nt: 'usa o movimento para chegar perto do alvo da magia' }
    }
  },
  aprisionamento: {
    q: 'Qual prisão?',
    op: {
      Acorrentamento: { cond: ['contido'], nt: 'correntes: não pode ser movido' },
      Enterro: { cond: ['incapacitado'], nt: 'sepultado num globo de energia' },
      'Prisão Cercada': { cond: ['incapacitado'], nt: 'preso num semiplano' },
      'Contenção Mínima': { cond: ['incapacitado'], nt: 'minúsculo, preso numa pedra preciosa' },
      Sono: { cond: ['inconsciente'], nt: 'dorme e não pode ser acordado' }
    }
  },
  'mão arcana': {
    q: 'O que a mão faz?',
    op: {
      'Punho Cerrado': { d: { kind: 'ATQ' } },
      'Mão Vigorosa (empurrar)': { emp: 1, mt: 1.5, d: { kind: 'FOR', ...SEM_DANO } },
      'Mão Agarradora': { cond: ['agarrado'], d: { kind: 'DES', ...SEM_DANO } },
      'Esmagar quem está agarrado': { d: { kind: 'AUTO', dado: '4d6+mod', up: '2d6', tipo: 'concussão' }, d14: { dado: '2d6+mod' } },
      'Mão Interposta': { quando: 'sempre', eu: 2, ca: 2, nt: 'meia cobertura contra quem estiver do outro lado da mão', d: { kind: '', ...SEM_DANO } }
    }
  }
});
/* o que a escolha muda na própria magia (chamada por magiaComTipo, mod/ficha/161) */
function magiaComEscolha(ficha, doLivro, escolhido) {
  const opcao = ((magiaOp(doLivro) || {}).op || {})[escolhido];
  if (!opcao || !opcao.d) return {};
  return { ...opcao.d, ...(ficha.sis === '2014' ? opcao.d14 : {}) };
}

/* ---- áreas que ficam no mapa. sv: a zona pede salvaguarda mesmo que a magia não tenha uma no catálogo; fica: a magia é instantânea,
   mas o terreno continua; camadas: várias salvaguardas de uma vez (Muralha Prismática) ---- */
Object.assign(EFEITOS_DAS_ZONAS, {
  'vento protetor': { w: 'ent ini', semSv: 1, em: 1, dif: 1, cond: ['surdo'] },
  'terra em erupção': { w: '', dif: 1, fica: 1 },
  'muralha de areia': { w: 'ent ini', semSv: 1, cast: 1, dif: 1, cond: ['cego'] },
  'transmutar rocha': { w: 'ent fim', sv: 'for', cast: 1, dif: 1, cond: ['contido'], solto: 1 },
  'círculo mágico': { w: '' },
  'luz do dia': { w: '' },
  'concha antivida': { w: '', em: 1 },
  'zona da verdade': { w: '' },
  consagrar: { w: '' },
  'controlar ventos': { w: '' },
  'controlar água': { w: '' },
  'inverter a gravidade': { w: '' },
  'encarceramento instantâneo': { w: '' },
  'muralha prismática': {
    w: '',
    op: 1,
    camadas: (em2014, cd) => [
      ...['fogo', 'ácido', 'elétrico', 'veneno', 'frio'].map(tipo => ({
        w: ['ent'],
        sv: 'des',
        cd,
        dano: { expr: em2014 ? '10d6' : '12d6', tipo, metade: true, mg: 1 }
      })),
      { w: ['ent'], sv: 'des', cd, cond: ['contido'] },
      { w: ['ent'], sv: 'des', cd, cond: ['cego'] }
    ]
  }
});
SEM_METADE.add('garra terrestre de maximilian');

/* ---- espíritos com ficha própria (mod/ficha/150) ---- */
Object.assign(MAGIAS_DE_INVOCAR, {
  'inseto gigante': {
    so2024: 1, // em 2014 a magia aumenta insetos comuns: CRIATURAS_DO_BESTIARIO
    nv: 4,
    esp: 'Inseto Gigante',
    tam: 'Grande',
    tipoM: 'Fera',
    ca: 11,
    pv: 30,
    por: 10,
    at: { for: 17, des: 13, con: 15, int: 4, sab: 14, car: 3 },
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    desl: '12 m, Escalada 12 m',
    tr: [['Escalada de Aranha', 'Escala qualquer superfície, até o teto, sem teste.']],
    formas: {
      Aranha: {
        ac: [
          { n: 'Ferroada Venenosa', d: '1d6', k: 3, td: 'Perfurante', al: 'alcance 3 m', t: 'Mais 1d4 de dano de Veneno.' },
          { n: 'Rajada de Teia', d: '1d10', k: 3, td: 'Concussão', al: 'distância 18 m', t: 'O deslocamento do alvo cai para 0 até o próximo turno do inseto.' }
        ]
      },
      Centopeia: { bo: 'Uma criatura a até 3 m faz CON contra a CD das suas magias ou fica Envenenada até o próximo turno do inseto.' },
      Vespa: { desl: '12 m, Escalada 12 m, Voo 12 m' }
    },
    ac: [{ n: 'Ferroada Venenosa', d: '1d6', k: 3, td: 'Perfurante', al: 'alcance 3 m', t: 'Mais 1d4 de dano de Veneno.' }],
    boN: 'Jato Peçonhento'
  },
  'familiar de batalha': {
    semConc: 1, // dura 1 hora sem concentração
    nv: 2,
    esp: 'Familiar de Batalha',
    tam: 'Médio',
    tipoM: 'Celestial, Feérico ou Ínfero',
    ca: 11,
    pv: 20,
    pvF: { Bruto: 30 },
    por: 5,
    at: { for: 16, des: 16, con: 12, int: 8, sab: 13, car: 10 },
    imuC: 'Amedrontado, Enfeitiçado',
    sent: 'Percepção Passiva 11',
    idi: 'entende os idiomas que você fala',
    desl: '12 m',
    formas: {
      Bruto: { caX: 2 },
      Voador: { desl: '12 m, Voo 9 m (pairando), Natação 9 m', tr: [['Voo Rasante', 'Não provoca Ataques de Oportunidade ao sair voando do alcance.']] },
      Espreitador: { tr: [['Espreitar', 'No lugar de um ataque, anda metade do deslocamento sem provocar Ataques de Oportunidade e pode se Esconder.']] }
    },
    ac: [{ n: 'Dilacerar', d: '1d8', k: 3, td: 'Energia' }]
  }
});

/* ---- criaturas do bestiário. op(círculo, em2014): nome da escolha → { id do srdmon.js, quantos } ---- */
const ndEmNumero = nd => (/\//.test(nd) ? 1 / +String(nd).split('/')[1] : +nd || 0);
const corruptoresAte = (tipo, nd, quantos) =>
  Object.fromEntries(
    SRDMON.filter(m => m.tipoM.includes(tipo) && ndEmNumero(m.nd) <= nd)
      .sort((a, b) => ndEmNumero(b.nd) - ndEmNumero(a.nd))
      .map(m => [m.nome + ' (ND ' + m.nd + ')', { id: m.id, quantos }])
  );
/* 1d6: quantos demônios e de que ND; espaço de 6º ou 7º dobra, de 8º ou 9º triplica */
function demoniosMenores(circulo) {
  const d6 = sorteiaFace(6);
  const [quantos, nd] = d6 <= 2 ? [2, 1] : d6 <= 4 ? [4, 1 / 2] : [8, 1 / 4];
  avisaNaMesa('🎲 Invocar Demônios Menores: 1d6 = ' + d6 + '.');
  return corruptoresAte('Demônio', nd, quantos * (circulo >= 8 ? 3 : circulo >= 6 ? 2 : 1));
}
function mortosCriados(circulo) {
  const op = { Carniçais: { id: 'srd_ghoul', quantos: Math.max(3, circulo - 3) } };
  if (circulo >= 8) Object.assign(op, { Lívidos: { id: 'srd_ghast', quantos: circulo - 6 }, Inumanos: { id: 'srd_wight', quantos: circulo - 6 } });
  if (circulo >= 9) op.Múmias = { id: 'srd_mummy', quantos: 2 };
  return op;
}
const SERVO_MINUSCULO = () =>
  monstroSimples({
    id: 'servo_minusculo',
    nome: 'Servo Minúsculo',
    tam: 'Miúdo',
    tipoM: 'Constructo',
    ca: 15,
    pv: 10,
    pvD: '4d4',
    desl: '9 m, Escalada 9 m',
    at: { for: 4, des: 16, con: 10, int: 2, sab: 10, car: 1 },
    imu: 'Veneno, Psíquico',
    imuC: 'Amedrontado, Cego, Enfeitiçado, Envenenado, Exaustão, Paralisado, Petrificado, Surdo',
    sent: 'Visão às cegas 18 m',
    ac: [{ n: 'Pancada', atk: 5, a: 'des', al: 'alcance 1,5 m', dano: '1d4+3', td: 'Concussão', t: '' }]
  });
const servoHomunculo = circulo => ({
  ...monstroVazio(),
  id: 'servo_homunculo',
  nome: 'Servo Homúnculo',
  tam: 'Miúdo',
  tipoM: 'Constructo',
  ali: 'Neutro',
  ca: 13,
  pv: 5 + 5 * circulo,
  desl: '6 m, Voo 9 m',
  at: { for: 4, des: 15, con: 12, int: 10, sab: 10, car: 7 },
  nd: '—',
  imu: 'veneno',
  imuC: 'exausto, envenenado',
  sent: 'Visão no escuro 18 m',
  idi: 'entende os idiomas que você fala',
  tr: [{ n: 'Servo', t: 'Divide a iniciativa com quem o criou e age logo depois.' }],
  ac: [{ n: 'Golpe de Força', atk: 0, a: 'mag', al: 'alcance 9 m', dano: '1d6+' + circulo, td: 'Energia', t: 'O seu ataque mágico.' }],
  r: 'Magia Servo Homúnculo, ' + circulo + 'º círculo'
});
const CRIATURAS_DO_BESTIARIO = {
  'dança macabra': {
    nv: 5,
    op: circulo => ({
      Esqueletos: { id: 'srd_skeleton', quantos: 5 + 2 * (circulo - 5) },
      Zumbis: { id: 'srd_zombie', quantos: 5 + 2 * (circulo - 5) }
    }),
    ajusta: (monstro, conta) => somaNosAtaques(monstro, conta.md)
  },
  'criar mortos-vivos': { nv: 6, op: mortosCriados },
  // Forja do Artífice: um só por vez, sem concentração
  'servo homúnculo': {
    nv: 2,
    um: 1,
    op: circulo => ({ 'Servo Homúnculo': { quantos: 1, molde: () => servoHomunculo(circulo) } }),
    ajusta: (monstro, conta) => ({ ...monstro, ac: monstro.ac.map(ataque => ({ ...ataque, atk: conta.atk })) })
  },
  'inseto gigante': {
    so2014: 1,
    nv: 4,
    op: () => ({
      '3 aranhas': { id: 'srd_giant_spider', quantos: 3 },
      '10 centopeias': { id: 'srd_giant_centipede', quantos: 10 },
      '5 vespas': { id: 'srd_giant_wasp', quantos: 5 },
      '1 escorpião': { id: 'srd_giant_scorpion', quantos: 1 }
    })
  },
  'encontrar montaria maior': {
    nv: 4,
    op: () => ({
      Grifo: { id: 'srd_griffon', quantos: 1 },
      Pégaso: { id: 'srd_pegasus', quantos: 1 },
      'Lobo atroz': { id: 'srd_dire_wolf', quantos: 1 },
      Rinoceronte: { id: 'srd_rhinoceros', quantos: 1 },
      'Tigre-dentes-de-sabre': { id: 'srd_saber_toothed_tiger', quantos: 1 }
    }),
    ajusta: monstro => ({ ...monstro, tipoM: 'Celestial, Feérico ou Corruptor', at: { ...monstro.at, int: Math.max(6, monstro.at.int) } })
  },
  'montaria fantasma': {
    nv: 3,
    op: () => ({ Montaria: { id: 'srd_riding_horse', quantos: 1 } }),
    ajusta: monstro => ({ ...monstro, nome: 'Montaria Fantasma', desl: '30 m', pv: 1 }) // qualquer dano acaba com ela
  },
  'servo minúsculo': { nv: 3, op: circulo => ({ Servo: { molde: SERVO_MINUSCULO, quantos: 1 + 2 * (circulo - 3) } }) },
  'invocar demônios menores': { nv: 3, op: demoniosMenores, hostil: 1 },
  'invocar demônio maior': { nv: 4, op: circulo => corruptoresAte('Demônio', 5 + (circulo - 4), 1) },
  'chamado infernal': { nv: 5, op: circulo => corruptoresAte('Diabo', 6 + (circulo - 5), 1), hostil: 1 }
};
/* Dança Macabra: o modificador de conjuração entra no ataque e no dano */
function somaNosAtaques(monstro, valor) {
  const ataques = (monstro.ac || []).map(a => (a.dano && a.atk !== '' ? { ...a, atk: +a.atk + valor, dano: a.dano + comSinal(valor) } : a));
  return { ...monstro, ac: ataques };
}
let criaturasEscolhidas = null; // a escolha aberta na janela: { regra, opcoes, magia, circulo }
function criaturasDaMagia({ ficha, magia, lv: circulo }) {
  const regra = CRIATURAS_DO_BESTIARIO[String(magia.nome || '').toLowerCase()];
  if (!regra || (regra.so2014 && ficha.sis !== '2014') || !$('#mapa')) return;
  const opcoes = regra.op(Math.max(regra.nv, +circulo || 0), ficha.sis === '2014');
  criaturasEscolhidas = { regra, opcoes, magia };
  const nomes = Object.keys(opcoes);
  if (nomes.length === 1) return setTimeout(() => poeCriaturasDaMagia(nomes[0]), 80);
  const botoes = nomes.map(nome => {
    const { quantos } = opcoes[nome];
    return `<button class="btn" data-a="criaturamagia" data-v="${esc(nome)}">${esc(nome)}${quantos > 1 && !/^\d/.test(nome) ? ' × ' + quantos : ''}</button>`;
  });
  setTimeout(
    () => abreJanela(`<h3>✨ ${esc(magia.nome)}</h3><p>O que aparece?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`),
    80
  );
}
/* põe as criaturas em volta de quem conjurou. Com concentração, somem com ela (invocacaoVigia lê invMag) */
async function poeCriaturasDaMagia(nome) {
  const { regra, opcoes, magia } = criaturasEscolhidas || {};
  const escolha = opcoes && opcoes[nome];
  const eu = escolha && meuTokenNaCena();
  if (!eu) return;
  criaturasEscolhidas = null;
  fechaJanela();
  const ficha = fichaAberta();
  const conta = contaDaMagia(ficha, calcula(ficha), magia);
  const base = escolha.molde ? escolha.molde() : clone(SRDMON.find(m => m.id === escolha.id));
  const monstro = regra.ajusta ? regra.ajusta(base, conta) : base;
  const doLivro = magiaDoCatalogo(ficha, magia.nome);
  const some = doLivro && doLivro.conc ? { invDe: ficha.id, invSrc: eu.id, invMag: magia.nome } : { animDe: ficha.id, animSrc: eu.id };
  if (regra.um) {
    const anteriores = [...MAPA.toks.values()].filter(t => t.dados && t.dados.animDe === ficha.id && (t.dados.mon || {}).id === monstro.id);
    if (anteriores.length) await tokenApagar(anteriores.map(t => t.id)); // só um por vez: o novo toma o lugar
  }
  await poeVariasCriaturas(eu, monstro, escolha.quantos, regra.hostil ? '' : ' de ' + (ficha.nome || '?'), {
    ...some,
    ...(regra.hostil ? { lado: 'ini' } : {})
  });
  const aviso = regra.hostil ? ' Quem manda nas ações é o mestre: elas não são suas aliadas.' : '';
  avisaNaMesa('✨ ' + esc(magia.nome) + ': ' + escolha.quantos + ' × ' + esc(monstro.nome) + ' no mapa.' + aviso);
}

/* ---- magias com conta própria. Cada uma devolve true quando já resolveu tudo ---- */
const alvosDaMagia = () => (SESSAO ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean) : []);
const ehMortoVivo = token => /morto-?\s?vivo/i.test((infoDoToken(token).mon || {}).tipoM || '');
const daMagiaPara = (conj, alvo, valor, tipo, cura) => aplicaDanoDe(conj.token ? conj.token.id : null, alvo.id, valor, tipo, conj.magia.nome, cura, true);
const nomesDosAlvos = alvos => alvos.map(t => esc(nomeVisto(t))).join(', ');

/* Palavra de Poder: Fortalecer (7º): 120 PV temporários por igual entre até seis marcados */
const divideTemporarios = ({ magia }) => /^palavra de poder: fortalecer$/i.test(magia.nome) && alvosDaMagia().length > 0;
function palavraFortalecer(conj) {
  const alvos = alvosDaMagia().slice(0, 6);
  if (!alvos.length) return false;
  const cada = Math.floor(120 / alvos.length);
  alvos.forEach(alvo => daMagiaPara(conj, alvo, cada, 'temp', true));
  mostraRolagem({ label: conj.lab, total: '+' + cada, det: 'PV temporários para cada: ' + nomesDosAlvos(alvos) });
  return true;
}
/* Curar em Massa (9º): 700 PV, primeiro para quem perdeu mais, e tira condições */
function curarEmMassa(conj) {
  const em2014 = conj.ficha.sis === '2014';
  const naoCura = token => em2014 && (ehMortoVivo(token) || /constructo/i.test((infoDoToken(token).mon || {}).tipoM || ''));
  const alvos = alvosDaMagia().filter(token => !naoCura(token));
  if (!alvos.length) return false;
  const falta = token => (pv => (pv ? Math.max(0, pv[1] - pv[0]) : 0))(infoDoToken(token).pv);
  let sobra = 700;
  [...alvos]
    .sort((a, b) => falta(b) - falta(a))
    .forEach(alvo => {
      const cura = Math.min(sobra, falta(alvo));
      sobra -= cura;
      if (cura) daMagiaPara(conj, alvo, cura, '', true);
      const tira = em2014 ? ['cego', 'surdo'] : ['cego', 'surdo', 'envenenado'];
      condicoesDe(alvo)
        .filter(c => tira.includes(c))
        .forEach(c => restauraCondicao(alvo.id, c, conj.magia.nome));
    });
  mostraRolagem({ label: conj.lab, total: '+' + (700 - sobra), det: 'PV recuperados por ' + nomesDosAlvos(alvos) + ' · sobram ' + sobra });
  return true;
}
/* Inundação de Energia Negativa (5º): morto-vivo não faz salvaguarda e ganha metade em PV temporários */
function inundacaoNegativa(conj) {
  const alvos = alvosDaMagia();
  if (!alvos.length || !alvos.every(ehMortoVivo)) return false;
  const rolagem = rolaExpressao(conj.dm);
  const ganho = Math.floor(rolagem.total / 2);
  alvos.forEach(alvo => daMagiaPara(conj, alvo, ganho, 'temp', true));
  mostraRolagem({ label: conj.lab, total: '+' + ganho, det: rolagem.det + ' · metade em PV temporários para ' + nomesDosAlvos(alvos) });
  return true;
}
/* Parar o Tempo (9º): 1d4 + 1 turnos seguidos */
function pararOTempo(conj) {
  const rolagem = rolaExpressao('1d4+1');
  const texto = rolagem.total + ' turnos seguidos só seus; acaba se algo que você fizer afetar outra criatura ou se for a mais de 300 m';
  mostraRolagem({ label: conj.lab, total: rolagem.total, det: rolagem.det + ' · ' + texto });
  return true;
}
/* Bom Fruto (1º): dez frutos no inventário, 1 PV cada (o item de uso rola a cura) */
function bomFruto(conj) {
  mudaFicha(ficha => {
    ficha.itens = (ficha.itens || []).filter(item => item.k !== 'bom_fruto'); // os velhos perdem o efeito
    ficha.itens.push({ k: 'bom_fruto', n: 'Bom Fruto', q: 10, kg: 0, eq: false, sint: false, max: 0, cg: 0 }); // 40-ficha/220
  });
  mostraRolagem({ label: conj.lab, total: '10', det: 'frutos no seu inventário: cada um cura 1 PV e alimenta por um dia' });
  return true;
}
/* Remover Maldição (3º): tira do alvo os efeitos que são maldições */
const EH_MALDICAO = /maldi[çc]|bruxaria|praga|amaldi/i;
function removerMaldicao(conj) {
  const alvo = SESSAO && alvoUnicoDaMagia(conj);
  if (!alvo) return false;
  const saem = efeitosDoToken(alvo).filter(efeito => EH_MALDICAO.test(efeito.n + ' ' + (efeito.mag || '')));
  if (saem.length) saem.forEach(efeito => encerraEfeito(alvo, efeito.n));
  const texto = saem.length ? 'saem ' + saem.map(e => e.n).join(', ') : 'nenhuma maldição marcada no token';
  mostraRolagem({ label: conj.lab, total: '✦', det: esc(nomeVisto(alvo) + ': ' + texto + '. Item amaldiçoado: a sintonia acaba.') });
  return true;
}
/* liga uma marca com duração na ficha (mod/ficha/218 conta o tempo) e segue o fluxo normal */
const ligaMarca = marca => conj => {
  conj.ficha.dmgX = { ...(conj.ficha.dmgX || {}), [marca]: true };
  salvaFicha(conj.ficha);
  desenhaFicha();
  return false;
};
/* Guardião da Natureza (4º), Árvore Grandiosa: 10 PV temporários */
function guardiaoDaNatureza(conj) {
  if (!conj.d || conj.d.tpE !== 'Árvore Grandiosa') return false;
  ganhaPvTemporario(conj.ficha, 10, conj.magia.nome);
  salvaFicha(conj.ficha);
  desenhaFicha();
  return false;
}
/* Enervação usada de novo: 4d8 (+1d8 por círculo) sem salvaguarda. A cura de metade vem de drenaVida */
const CONTAS_DAS_MAGIAS = {
  'palavra de poder: fortalecer': palavraFortalecer,
  'curar em massa': curarEmMassa,
  'inundação de energia negativa': inundacaoNegativa,
  'parar o tempo': pararOTempo,
  'bom fruto': bomFruto,
  'remover maldição': removerMaldicao,
  'bordão místico': ligaMarca('bordao'),
  lábia: ligaMarca('labia'),
  'guardião da natureza': guardiaoDaNatureza
};
function magiaFinal(conj) {
  const conta =
    CONTAS_DAS_MAGIAS[
      String((conj.d && conj.d.n) || conj.magia.nome || '')
        .toLowerCase()
        .trim()
    ];
  return !!conta && !conj.deNovo && conta(conj);
}

/* Toque Vampírico e Enervação: quem conjurou recupera metade do dano que o alvo sofreu de verdade, já com as resistências.
   Chamada por danoNoToken e danoNaFicha (mod/mesa/130), no aparelho de quem controla o alvo. */
const MAGIAS_QUE_DRENAM = /toque vamp[íi]rico|enerva[çc][ãa]o/i;
function drenaVida(alvo, de, dano) {
  const quem = COMBATE.fonte && MAPA.toks.get(COMBATE.fonte);
  const metade = Math.floor(dano / 2);
  if (quem && quem.id !== alvo.id) almaRoubada(quem, de, dano); // Larápio de Almas (237)
  if (!quem || quem.id === alvo.id || metade < 1 || !MAGIAS_QUE_DRENAM.test(de || '')) return;
  const nome = /vamp/i.test(de) ? 'Toque Vampírico' : 'Enervação';
  setTimeout(() => aplicaDanoDe(quem.id, quem.id, metade, '', nome + ' (dreno)', true, true), 0);
}
