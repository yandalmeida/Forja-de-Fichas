/* ================= NOVOS ARQUÉTIPOS: DRUIDA =================
   O que os botões de 40-ficha/234 fazem, e a janela de escolher uma criatura do bestiário (também do Criar Constructo, 233). */
const cdDoCirculo = ({ contas }) => cdDeMagiaDa(contas, 'druida');
const nivelDeDruida = ficha => nivelNaClasse(ficha, 'druida');
const FISICO_NAO_MAGICO = 'Concussão, Cortante e Perfurante não mágico';

/* ---- criaturas do bestiário para ações dos livros: escolhas [[id, nome]], da mais forte para a mais fraca ---- */
const DO_MENOR_AO_MAIOR = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
function criaturasAte(tipos, nd, maiorTamanho = 'Imenso') {
  const cabe = criatura => DO_MENOR_AO_MAIOR.indexOf(criatura.tam) <= DO_MENOR_AO_MAIOR.indexOf(maiorTamanho);
  return SRDMON.filter(criatura => tipos.some(tipo => criatura.tipoM.startsWith(tipo)) && ndEmNumero(criatura.nd) <= nd && cabe(criatura))
    .sort((a, b) => ndEmNumero(b.nd) - ndEmNumero(a.nd) || a.nome.localeCompare(b.nome))
    .map(criatura => [criatura.id, criatura.nome + ' (ND ' + criatura.nd + ')']);
}
/* invMag: some a 0 PV; sem semConc, some também quando a concentração acaba (invocacaoVigia, mod/mesa/150) */
function poeCriaturaDoLivro(situacao, nome, { quantas = 1, semConc = false, ajusta = criatura => criatura, ...marcas } = {}) {
  const { eu, ficha, escolha } = situacao;
  const criatura = invocadorPoderoso(ficha, ajusta(clone(SRDMON.find(({ id }) => id === escolha)))); // mod/ficha/246
  if (!semConc)
    mudaFicha(dados => {
      dados.conc = nome;
      dados.concNv = 0;
    });
  const dono = { invDe: ficha.id, invMag: nome, invSrc: eu.id, ...(semConc ? { invFica: 1 } : {}), ...marcas };
  poeVariasCriaturas(eu, criatura, quantas, ' de ' + (ficha.nome || '?'), dono);
  setTimeout(() => window.iniciativaDaInvocacao(eu, nome), 1200);
  return criatura;
}
const comResistenciaFisica = criatura => ({ ...criatura, res: [criatura.res, FISICO_NAO_MAGICO].filter(Boolean).join('; ') });
/* Fortalecer Invocações (Feras, 10º) */
const fortalecida = ficha => (doCirculo('feras', 10)(ficha) ? comResistenciaFisica : criatura => criatura);
const DA_NATUREZA = ['Besta', 'Fada', 'Elemental', 'Planta'];

/* ---- Infestação ---- */
const AURA_ANTINATURAL = 'Aura Antinatural';
const ehFeraOuPlanta = token => /^(besta|planta|enxame de bestas)/i.test(tipoDaCriatura(token));
const novosNaAura = eu =>
  [...MAPA.toks.values()].filter(
    token =>
      token.id !== eu.id &&
      opostos(token, eu) &&
      estaDePe(token) &&
      metrosEntre(eu, token) <= 6.1 &&
      !efeitosDoToken(token).some(efeito => String(efeito.n).startsWith(AURA_ANTINATURAL))
  );
function espalhaAura(situacao) {
  const { eu } = situacao;
  const cd = cdDoCirculo(situacao);
  const [fogem, resistem] = [novosNaAura(eu).filter(ehFeraOuPlanta), novosNaAura(eu).filter(token => !ehFeraOuPlanta(token))];
  if (fogem.length) pedeCondicoes(idsDos(fogem), [], AURA_ANTINATURAL, { src: eu.id, livre: 1, nt: 'angustiada: usa o turno para se afastar o quanto puder' });
  if (!resistem.length) return;
  testeDe(situacao, resistem, 'sab', {
    ...{ at: 'sab', cd, nome: AURA_ANTINATURAL },
    ef: { src: eu.id, sm: -1, tkn: 'for des con int sab car', rep: { at: 'sab', cd, q: 'fim' }, nt: 'só enquanto estiver a até 6 m' },
    efOk: { src: eu.id, n: 14400, q: 'ini', anc: 'src', livre: 1, nt: 'imune por 24 horas' }
  });
}

/* ---- Fadas ---- */
const FORMA_FEERICA = 'Criatura de Faéria';
const naFormaFeerica = ({ eu }) => (comEfeito(eu, FORMA_FEERICA) ? '' : 'assuma a forma de ' + FORMA_FEERICA + ' primeiro.');
/* Personalidade Feérica (2º): vantagem quando a fonte da salvaguarda é fera, fada ou planta (ajusteDaSalvaguarda, mod/mesa/130) */
function personalidadeFeerica(ficha, fonte) {
  const origem = MAPA.toks.get(fonte);
  return !!origem && !!infoDoToken(origem).mon && /^(besta|fada|fe[ée]rico|planta)/i.test(tipoDaCriatura(origem)) && doCirculo('fadas', 2)(ficha);
}

/* ---- Verdejante ---- */
const ALIADO_PLANTA = 'Aliado Planta';
const plantasDoAliado = ({ ficha }) => {
  const nivel = nivelDeDruida(ficha);
  const [nd, tamanho] = nivel >= 13 ? [1, 'Grande'] : nivel >= 9 ? [0.5, 'Médio'] : [0.25, 'Pequeno'];
  return criaturasAte(['Planta'], nd, tamanho);
};
function chamaAliadoPlanta(situacao) {
  const { eu, ficha, contas } = situacao;
  const antigos = [...MAPA.toks.values()].filter(token => (token.dados || {}).invMag === ALIADO_PLANTA && token.dados.invSrc === eu.id);
  if (antigos.length) tokenApagar(idsDos(antigos));
  const comProficiencia = planta => somaNosAtaques({ ...planta, ca: +planta.ca + contas.pb, pv: Math.max(+planta.pv, 4 * nivelDeDruida(ficha)) }, contas.pb);
  poeCriaturaDoLivro(situacao, ALIADO_PLANTA, { semConc: true, ajusta: comProficiencia });
}
/* o ent animado não pensa, não fala e não anima outras árvores */
const entSimples = ent => ({
  ...ent,
  at: { ...ent.at, int: 1, car: 1 },
  ac: ent.ac.filter(acao => !/animar/i.test(acao.n)),
  idi: ''
});

const gastaEspacoDe = circulo =>
  mudaFicha(ficha => {
    ficha.slots = { ...(ficha.slots || {}), [circulo]: (+(ficha.slots || {})[circulo] || 0) + 1 };
  });
const pedeEspacoDe = circulo => situacao =>
  espacosDeMagia(situacao).some(([livre]) => +livre === circulo) ? '' : 'precisa de um espaço livre de ' + circulo + 'º círculo.';
const INFECTADOS = { galhos: 'oito galhos infectados', espetos: 'quatro espetos infectados', vinhas: 'duas vinhas infectadas' };

Object.assign(PASSOS_DOS_LIVROS, {
  auraantinat: { mesa: true, impede: ({ eu }) => (novosNaAura(eu).length ? '' : 'ninguém novo a até 6 m.'), faz: espalhaAura },
  corromper: {
    eco: 'ac',
    escolhas: () => Object.entries(INFECTADOS).map(([chave, texto]) => [chave, texto[0].toUpperCase() + texto.slice(1)]),
    faz: ({ escolha }) =>
      avisaNaMesa(
        '🥀 Corromper a Natureza: surgem ' +
          INFECTADOS[escolha] +
          ', com resistência física não mágica e vantagem a até 9 m do druida. Rolem a iniciativa deles.'
      )
  },
  explodeinfectado: {
    mesa: true,
    faz: ({ escolha }) =>
      comecaArea({
        ...{ f: 'circ', m: 3, lab: 'Explosão de 3 m', nome: 'Infectado explode', sv: 'des', cd: 15, cond: null, ef: null, z: null, mg: 1, inst: true },
        dano: { expr: Math.min(40, +escolha) + 'd8', tipo: 'necrótico', metade: true, mg: 1 }
      })
  },
  ervascurativas: {
    mesa: true,
    faz({ eu, contas }) {
      const marcados = aliadosMarcados(eu, 18);
      const tratados = (marcados.length ? marcados : [eu]).slice(0, Math.max(1, contas.m.sab));
      tratados.forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, rolaExpressao('1d8' + comSinal(contas.m.sab)).total), '', 'Ervas Curativas', true));
    }
  },
  ritualfartura: { faz: () => avisaNaMesa('🌾 Ritual de Fartura: por 24 horas, vantagem em Sobrevivência para achar comida e água, e o dobro delas.') },
  celebracaovida: {
    mesa: true,
    faz({ eu }) {
      const festa = { src: eu.id, n: 14400, q: 'ini', anc: 'src', tp: 'con', nt: 'recupera 1 PV por minuto; acaba se matar uma criatura viva' };
      pedeCondicoes(idsDos(aliadosDoBotao(eu, 36)), [], 'Celebração da Vida', festa);
      avisaNaMesa('🎉 Celebração da Vida: quem participou das 8 horas de festa ganha um descanso longo.');
    }
  },
  encruzilhada: { faz: () => avisaNaMesa('🍄 Encontrar Encruzilhada: o mestre diz onde ficam as passagens num raio de 10 km e como usá-las.') },
  criaturafaeria: {
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], FORMA_FEERICA, { src: eu.id, n: 600, q: 'ini', anc: 'src', livre: 1, vmg: 1 })
  },
  passoarvore: {
    mesa: true,
    impede: situacao => naFormaFeerica(situacao) || (situacaoUsou(situacao.eu, 'passoarvore') ? 'já usou neste turno.' : ''),
    faz({ eu }) {
      situacaoMarca(eu, 'passoarvore');
      gravaEconomia(eu, { mv: (+economiaDe(eu).mv || 0) + 3 });
      comecaTeleporte(eu, 18, 'Passo entre árvores');
    }
  },
  invisfaeria: {
    eco: 'bo',
    mesa: true,
    impede: naFormaFeerica,
    faz({ eu }) {
      mudaFicha(ficha => {
        ficha.conc = 'Invisibilidade';
        ficha.concNv = 0;
      });
      pedeCondicoes([eu.id], ['invisivel'], 'Invisibilidade', { src: eu.id, n: 600, q: 'ini', anc: 'src', atk: 2, conc: 1, mag: 'Invisibilidade' });
    }
  },
  chamadoselv: {
    eco: 'ac',
    mesa: true,
    escolhas: ({ ficha }) => criaturasAte(nivelDeDruida(ficha) >= 8 ? DA_NATUREZA : ['Besta'], Math.floor(nivelDeDruida(ficha) / 3)),
    faz(situacao) {
      const { nome } = poeCriaturaDoLivro(situacao, 'Chamado Selvagem', { semConc: true, ajusta: fortalecida(situacao.ficha) });
      avisaNaMesa('🐾 Chamado Selvagem: ' + esc(nome) + ' chega em ' + sorteiaFace(4) + ' rodada(s). Até lá, não age. Foge com 1 PV.');
    }
  },
  vinculoselv: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) a criatura sob o seu comando.'),
    faz: ({ eu }) => pedeCondicoes([aliadosMarcados(eu, 36)[0].id], [], 'Vínculo Selvagem', { ...ateMeuProximoTurno(eu), aa: 1, uma: 1 })
  },
  fortaleceinv: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) as criaturas que você conjurou.'),
    faz: ({ eu }) =>
      pedeCondicoes(idsDos(aliadosMarcados(eu, 36)), [], 'Fortalecer Invocações', {
        src: eu.id,
        res: FISICO_NAO_MAGICO,
        nt: 'ataques naturais contam como mágicos'
      })
  },
  convocanciao: {
    mesa: true,
    escolhas({ ficha }) {
      const nd = Math.floor(nivelDeDruida(ficha) / 2);
      return criaturasAte(DA_NATUREZA, nd);
    },
    faz(situacao) {
      const escolhida = SRDMON.find(({ id }) => id === situacao.escolha);
      const nd = ndEmNumero(escolhida.nd);
      const cabem = nd > 0 ? Math.floor(nivelDeDruida(situacao.ficha) / 2 / nd) : 8;
      const quantas = escolhida.tipoM.startsWith('Besta') ? Math.max(1, Math.min(8, cabem)) : 1;
      poeCriaturaDoLivro(situacao, 'Convocar Ancião', { quantas, ajusta: fortalecida(situacao.ficha) });
      const plural = quantas > 1;
      avisaNaMesa(
        '🌲 Convocar Ancião: ' + quantas + ' × ' + esc(escolhida.nome) + (plural ? ' atendem' : ' atende') + ' ao chamado, enquanto o druida se concentrar.'
      );
    }
  },
  atalhoplanar: {
    impede: pedeEspacoDe(3),
    faz({ contas }) {
      gastaEspacoDe(3);
      const natural = sorteiaFace(20);
      const total = natural + (+contas.sk.arca || 0);
      const achou = total >= 15 ? ': achou o portal e sabe o que ele pede' : ': não achou';
      mostraRolagem({ label: 'Atalho Planar · Arcanismo', total, nat: natural, det: 'CD 15' + achou });
    }
  },
  protetormundos: {
    impede: pedeEspacoDe(7),
    faz() {
      gastaEspacoDe(7);
      avisaNaMesa('🌌 Protetor dos Mundos: você e os aliados a até 9 m viajam ao plano em desequilíbrio, sem sofrer os perigos nem o terreno difícil dele.');
    }
  },
  aliadoplanta: { mesa: true, escolhas: plantasDoAliado, faz: chamaAliadoPlanta },
  virente: {
    eco: 'ac',
    faz() {
      const quantas = sorteiaFace(4);
      avisaNaMesa(
        '🌳 Crescimento Virente: ' + quantas + (quantas > 1 ? ' árvores brotam' : ' árvore brota') + ', com comida para ' + 4 * quantas + ' criaturas.'
      );
    }
  },
  senhorverde: {
    eco: 'ac',
    mesa: true,
    escolhas: () => [['srd_treant', 'Ent']],
    faz: situacao => poeCriaturaDoLivro(situacao, 'Chamado do Senhor Verdejante', { quantas: nivelDeDruida(situacao.ficha) >= 20 ? 2 : 1, ajusta: entSimples })
  }
});

/* exported personalidadeFeerica, criaturasAte, poeCriaturaDoLivro */
