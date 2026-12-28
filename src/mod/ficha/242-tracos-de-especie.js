/* ================= TRAÇOS DE ESPÉCIE: o que os botões de 40-ficha/242 fazem ================= */

/* ---- ganchos ---- */
const ACERTOU_DE_PERTO = 'acertoudeperto';
/* depois de cada ataque (efeitosDeTerAtacado, 10-nucleo/092): os botões que pedem "depois de acertar corpo a corpo" olham esta marca */
function ataqueDeQuemTemTraco({ extra, src }, acertos) {
  const { f: ficha } = (src && infoDoToken(src)) || {};
  if (!ficha || ehCpr(ficha) || !acertos.length || !extra.alc || extra.alc.t !== 'cac') return;
  const perto = acertos.some(id => metrosEntre(src, MAPA.toks.get(id)) <= extra.alc.n + 0.1);
  if (perto) situacaoMarca(src, ACERTOU_DE_PERTO);
}
/* começo do turno (virada do turno, mod/mesa/070). Natureza Implacável: 1 PV, abaixo da metade */
function tracosNoTurno(token, momento) {
  const { f: ficha, pv } = infoDoToken(token);
  if (momento !== 'ini' || !ficha || ehCpr(ficha) || !pv || pv[0] < 1 || pv[0] >= pv[1] / 2) return;
  if (comTraco('Natureza Implacável')(ficha)) aplicaDanoDe(token.id, token.id, 1, '', 'Natureza Implacável', true, true);
}
/* Presença Heroica do draenei: conjurar magia da linhagem dá Inspiração Heroica a quem não tem (pagaMagia, mod/ficha/161) */
function presencaHeroica(ficha, magia) {
  const recurso = ficha && !ficha.insp && comTraco('Presença Heroica')(ficha) && usosDoTraco(ficha, 'Presença Heroica');
  const daLinhagem = recurso && (tracosDe(ficha).mag || []).some(m => tiraAcentos(m.n || m.nome || '') === tiraAcentos(magia.nome));
  if (!daLinhagem) return;
  gastaRecurso(recurso.id);
  mudaFicha(dados => {
    dados.insp = true;
  });
  mostraAviso('✨ Presença Heroica: você ganhou Inspiração Heroica.');
}
/* Favor dos Loa: um 1 no d20 dá Inspiração Heroica (rolaD20, 10-nucleo/092, e salvaguardas da mesa) */
function favorDosLoa(ficha, natural) {
  if (natural !== 1 || !ficha || ehCpr(ficha) || ficha.insp || !comTraco('Favor dos Loa')(ficha)) return;
  setTimeout(() => {
    const atual = fichas[ficha.id];
    if (!atual) return;
    atual.insp = true;
    salvaFicha(atual);
    if (view === 'ficha' && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
    mostraAviso('✨ Favor dos Loa: o 1 virou Inspiração Heroica.');
  }, 900);
}
/* a vantagem de um teste só: some depois de rolar (act.skr, mod/ficha/900) */
function gastaTesteArmado(ficha, pericia) {
  const [, pericias] = TESTES_ARMADOS[(ficha.dmgX || {}).testeArmado] || ['', []];
  if (pericias.includes(pericia)) ligaNaFicha('testeArmado', false);
}
/* descanso longo (act.longo, mod/ficha/900): muda a ficha recebida */
function descansoDosTracos(ficha) {
  if (ficha.sis !== '2014' && comTraco('Engenhoso')(ficha)) ficha.insp = true;
  if (+ficha.letargia > 0) ficha.letargia -= 1;
  if (ficha.res) delete ficha.res.cuspeacido;
  if (ficha.magiaInterior) ficha.domNovo = 1; // depois do descanso, trocar o dom é de graça
}

/* ---- Arcana Abissal: um sorteio por círculo; as magias sorteadas antes saem ---- */
const ARCANA_ABISSAL = [
  [1, 0, ['Luzes Dançantes', 'Ataque Certeiro', 'Luz', 'Mensagem', 'Estabilizar', 'Prestidigitação']],
  [3, 2, ['Mãos Flamejantes', 'Enfeitiçar Pessoa', 'Mísseis Mágicos', 'Curar Ferimentos', 'Riso Histérico', 'Onda Trovejante']],
  [5, 2, ['Alterar-se', 'Escuridão', 'Invisibilidade', 'Levitação', 'Reflexos', 'Patas de Aranha']]
];
function sorteiaArcanaAbissal({ ficha }) {
  const nivel = nivelDaFicha(ficha);
  const sorteadas = ARCANA_ABISSAL.filter(([desde]) => nivel >= desde).map(([, circulo, nomes]) => [nomes[sorteiaFace(6) - 1], circulo]);
  mudaFicha(dados => {
    dados.magias = (dados.magias || []).filter(magia => magia.tag !== 'Arcana Abissal');
    sorteadas.forEach(([nome, nv]) => {
      if (dados.magias.some(magia => tiraAcentos(magia.nome) === tiraAcentos(nome))) return;
      dados.magias.push({ nome, nv, dano: '', prep: true, ab: 'car', tag: 'Arcana Abissal', ...(nv ? { usos: { n: 1, u: 0, r: 'longo' } } : {}) });
    });
  });
  mostraAviso('🎲 Arcana Abissal: ' + sorteadas.map(([nome]) => nome).join(', ') + '.');
}

/* ---- chifres ---- */
const depoisDeAcertar = metros => situacao => {
  if (iniciativaLigada() && !situacaoUsou(situacao.eu, ACERTOU_DE_PERTO)) return 'só depois de acertar um ataque corpo a corpo neste turno.';
  return umMarcado(metros)(situacao);
};
const empurraoDe = (eu, metros) => ({ src: eu.id, emp: 1, mt: metros });
const correuSeisMetros = ({ eu }) =>
  !iniciativaLigada() || (economiaDe(eu).dx > 0 && (+economiaDe(eu).mv || 0) >= 6) ? '' : 'só depois da Disparada e de andar 6 m.';
const investidaDeChifres = rotulo => ({
  eco: 'bo',
  mesa: true,
  impede: situacao =>
    correuSeisMetros(situacao) || umMarcado(1.5)(situacao) || (chifresDe(situacao.ficha) < 0 ? 'a ficha não tem os chifres na lista de armas.' : ''),
  faz: situacao => golpeComArma({ ...situacao, escolha: chifresDe(situacao.ficha) }, rotulo)
});
const chifresDe = ficha => (ficha.armas || []).findIndex(arma => /^chifres/i.test(arma.nome || ''));
const melhorDe = (contas, atributos) => atributos.reduce((melhor, atributo) => (contas.m[atributo] > contas.m[melhor] ? atributo : melhor));
const DO_TAUREN = ['for', 'con', 'sab'];

/* ---- escolhas ---- */
const DONS_INTERIORES = [
  ['ardor', 'Ardor: vantagem em testes de CAR e contra amedrontado'],
  ['mobilidade', 'Mobilidade: +3 m de deslocamento'],
  ['vigor', 'Vigor: PV temporários e vantagem em Atletismo e Acrobacia']
];
function escolheDomInterior({ eu, ficha, contas, escolha }) {
  const recurso = ficha.magiaInterior && !ficha.domNovo && usosDoTraco(ficha, 'Trocar Magia Interior', contas);
  if (recurso) gastaRecurso(recurso.id);
  mudaFicha(dados => {
    dados.magiaInterior = escolha;
    delete dados.domNovo;
    if (escolha === 'vigor') dados.pv.temp = Math.max(+dados.pv.temp || 0, contas.pb);
  });
  if (eu && recurso) gravaEconomia(eu, { bo: 1 });
}
const ADAPTACOES = [
  ['planar', 'Planar'],
  ['escalada', 'Escalada ágil'],
  ['aquatica', 'Adaptação aquática']
];
const ADAPTACOES_DO_5 = [
  ['apendices', 'Apêndices que agarram (1d6)'],
  ['carapaca', 'Carapaça (+1 na CA)'],
  ['cuspe', 'Cuspe ácido']
];
const guardaAdaptacao =
  lugar =>
  ({ escolha }) =>
    mudaFicha(dados => {
      dados.adaptacoes = { ...(dados.adaptacoes || {}), [lugar]: escolha };
    });

const CASCO = 'Defesa do Casco';
const armaTeste = chave => ({
  faz() {
    ligaNaFicha('testeArmado', chave);
  }
});
const teleporta = (nome, metros) => ({
  eco: 'bo',
  mesa: true,
  faz: ({ eu, contas }) => comecaTeleporte(eu, metros || 1.5 * contas.pb, nome)
});
Object.assign(PASSOS_DOS_LIVROS, {
  passoestelar: teleporta('Passo Estelar', 9),
  saltocoelho: teleporta('Salto do Coelho'), // como teleporte: não provoca ataque de oportunidade nem gasta deslocamento
  camufla: armaTeste('camufla'),
  vigorosa: armaTeste('vigorosa'),
  sopmetalico: {
    eco: 'atk',
    mesa: true,
    impede: precisaMarcar(4.5, 'marque (🎯) quem está no cone de 4,5 m.'),
    escolhas: () => [
      ['gas', 'Gás debilitante: CON ou incapacitado'],
      ['repulsao', 'Repulsão: FOR ou empurrado 6 m e caído']
    ],
    faz(situacao) {
      const { eu, escolha } = situacao;
      const nome = 'Sopro Metálico';
      const efeitos = {
        gas: { at: 'con', cond: ['incapacitado'], ef: ateMeuProximoTurno(eu) },
        repulsao: { at: 'for', cond: ['caido'], ef: empurraoDe(eu, 6) }
      };
      testeDe(situacao, marcadosNoAlcance(eu, 4.5), 'con', { nome, ...efeitos[escolha] });
    }
  },
  rugidoleao: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (inimigosSemMarca(eu, 3).length ? '' : 'nenhum inimigo a até 3 m.'),
    faz: situacao =>
      testeDe(situacao, inimigosSemMarca(situacao.eu, 3), 'con', {
        ...{ at: 'sab', nome: 'Rugido Assustador', cond: ['amedrontado'], ef: ateMeuProximoTurno(situacao.eu, true) }
      })
  },
  azerita: {
    eco: 'atk',
    mesa: true,
    impede: precisaMarcar(4.5, 'marque (🎯) quem está no cone de 4,5 m.'),
    faz(situacao) {
      const { eu, contas } = situacao;
      const nome = 'Surto de Azerita';
      const dados = (contas.lvl >= 17 ? 4 : contas.lvl >= 11 ? 3 : contas.lvl >= 5 ? 2 : 1) + 'd10';
      const marcados = marcadosNoAlcance(eu, 4.5);
      const cura = rolaExpressao(dados).total;
      marcados.filter(token => !opostos(token, eu)).forEach(token => aplicaDanoDe(eu.id, token.id, cura, '', nome, true));
      const inimigos = marcados.filter(token => opostos(token, eu));
      if (inimigos.length) testeDe(situacao, inimigos, 'con', { at: 'des', nome, dano: { expr: dados, tipo: 'radiante', metade: true } });
    }
  },
  toquetumulo: {
    mesa: true,
    impede: umMarcado(180),
    faz({ eu, contas }) {
      const nome = 'Toque do Túmulo';
      const valor = rolaExpressao(contas.pb + 'd4').total;
      aplicaDanoDe(eu.id, umInimigoPerto(eu, 180).id, valor, 'necrótico', nome);
      aplicaDanoDe(eu.id, eu.id, valor, '', nome, true);
    }
  },
  magiainterior: {
    impede: ({ ficha, contas }) =>
      !ficha.magiaInterior || ficha.domNovo || usosDoTraco(ficha, 'Trocar Magia Interior', contas) ? '' : 'sem usos para trocar até o descanso longo.',
    escolhas: () => DONS_INTERIORES,
    faz: escolheDomInterior
  },
  adaptaanimal: { escolhas: () => ADAPTACOES, faz: guardaAdaptacao('a') },
  adaptaanimal5: {
    escolhas: ({ ficha }) => [...ADAPTACOES.filter(([forma]) => forma !== (ficha.adaptacoes || {}).a), ...ADAPTACOES_DO_5],
    faz: guardaAdaptacao('b')
  },
  cuspeacido: {
    eco: 'ac',
    mesa: true,
    impede: situacao => (cuspesQueRestam(situacao.ficha, situacao.contas) > 0 ? umMarcado(9)(situacao) : 'sem usos até o descanso longo.'),
    faz(situacao) {
      const { eu, contas } = situacao;
      gastaRecurso('cuspeacido');
      const expr = (contas.lvl >= 17 ? 4 : contas.lvl >= 11 ? 3 : 2) + 'd10';
      testeDe(situacao, [umInimigoPerto(eu, 9)], 'con', { at: 'des', nome: 'Cuspe ácido', dano: { expr, tipo: 'ácido' } });
    }
  },
  gemeokhenra: { faz: ({ ficha }) => ligaNaFicha('gemeo', !(ficha.dmgX || {}).gemeo) },
  chifresempurra: {
    eco: 'bo',
    mesa: true,
    impede: depoisDeAcertar(1.5),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 1.5)], 'for', {
        at: 'for',
        nome: 'Chifres Marteladores',
        ef: { ...empurraoDe(situacao.eu, 3), tmx: window.tamanhoDaCriatura(situacao.eu) + 1 }
      })
  },
  chifremartela: {
    eco: 'bo',
    mesa: true,
    impede: depoisDeAcertar(1.5),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 1.5).id], [], 'Chifres Martelantes', empurraoDe(eu, 3))
  },
  investchifre: investidaDeChifres('Investida Chifruda'),
  corridaperf: investidaDeChifres('Corrida Perfurante'),
  investemontanha: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(12, 'marque (🎯) quem está no caminho.'),
    faz(situacao) {
      const { eu, contas } = situacao;
      gravaEconomia(eu, { des: 1 }); // a investida não provoca ataques de oportunidade
      const expr = String(Math.max(1, contas.pb + contas.m.for));
      testeDe(situacao, marcadosNoAlcance(eu, 12), melhorDe(contas, DO_TAUREN), {
        ...{ at: 'for', nome: 'Investida da Montanha', cond: ['caido'], dano: { expr, tipo: 'concussão' }, ef: { src: eu.id, livre: 1, tmx: 2 } }
      });
    }
  },
  pisaoguerra: {
    eco: 'atk',
    mesa: true,
    impede: ({ eu }) =>
      condicoesDe(eu).includes('caido') || alturaDe(eu) > 0
        ? 'não dá caído nem voando.'
        : marcadosNoAlcance(eu, 1.5).length
          ? ''
          : 'marque (🎯) quem está a até 1,5 m.',
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 1.5), melhorDe(situacao.contas, DO_TAUREN), {
        ...{ at: 'con', nome: 'Pisão de Guerra', cond: ['atordoado'], ef: ateOFimDesteTurno(situacao.eu) }
      })
  },
  boteferal: {
    mesa: true,
    impede: situacao => (iniciativaLigada() && situacaoUsou(situacao.eu, 'boteferal') ? 'só uma vez por turno.' : depoisDeAcertar(1.5)(situacao)),
    escolhas: () => [
      ['longe', 'Empurrar 1,5 m'],
      ['cai', 'Derrubar']
    ],
    faz(situacao) {
      const { eu, escolha } = situacao;
      situacaoMarca(eu, 'boteferal');
      const efeito = escolha === 'cai' ? { cond: ['caido'] } : { ef: empurraoDe(eu, 1.5) };
      testeDe(situacao, [umInimigoPerto(eu, 1.5)], 'for', { at: 'for', nome: 'Bote Feral', ...efeito });
    }
  },
  casco: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (comEfeito(eu, CASCO) ? 'você já está no casco.' : ''),
    faz({ eu }) {
      const dentro = { src: eu.id, livre: 1 };
      pedeCondicoes([eu.id], ['caido'], CASCO, { ...dentro, ca: 4, tps: 'for', tn: 'des', vel0: 1, sr: 1, nt: 'só pode sair do casco, com a ação bônus' });
      pedeCondicoes([eu.id], [], CASCO + ' (firme)', { ...dentro, tps: 'con' });
    }
  },
  saidocasco: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (comEfeito(eu, CASCO) ? '' : 'você não está no casco.'),
    faz({ eu }) {
      tiraEfeitoPeloNome(eu, CASCO);
      setTimeout(() => tiraEfeitoPeloNome(eu, CASCO + ' (firme)'), 300);
    }
  },
  arcanaabissal: { faz: sorteiaArcanaAbissal }
});

/* exported ataqueDeQuemTemTraco, tracosNoTurno, presencaHeroica, favorDosLoa, gastaTesteArmado, descansoDosTracos */

const ignoraLongoAlcance = (ficha, alcance) =>
  !!ficha && !ehCpr(ficha) && (comTraco('Olhos de Falcão')(ficha) || (usaArmaDeFogo(alcance.base) && comTraco('Maestria em Armas de Fogo')(ficha)));
/* Membros Longos: +1,5 m corpo a corpo, no seu turno (alcanceDoGolpe, mod/ficha/221) */
const alcanceDosTracos = (ficha, alcance) =>
  alcance.t === 'cac' && comTraco('Membros Longos')(ficha) && (!iniciativaLigada() || ehMinhaVez()) ? { ...alcance, n: alcance.n + 1.5 } : alcance;
const semGemeo = ficha => !!ficha && !ehCpr(ficha) && comTraco('Gêmeos Khenra')(ficha) && !(ficha.dmgX || {}).gemeo;
