/* ================= LIVRO DO JOGADOR: o que os botões de 40-ficha/243 fazem ================= */

/* ---- ganchos ---- */
/* Mestre Tático (guerreiro 9, 2024): a maestria trocada (maestriaAplicavel, mod/ficha/080). maestria: { k, n, ... } */
function maestriaTrocada(ficha, maestria) {
  const troca = ficha.mestreTatico;
  return maestria && NOMES_DA_TROCA[troca] && so2024('guerreiro', 9)(ficha) ? { ...maestria, k: troca, n: NOMES_DA_TROCA[troca] } : maestria;
}
/* Foco Elevado (monge 10) e Epítome Elemental (17): Defesa Paciente e Passo do Vento (mod/mesa/050) */
function focoElevado(ficha, token, qual) {
  if (!so2024('monge', 10)(ficha)) return;
  const contas = calcula(ficha);
  if (qual === 'paci') {
    const valor = rolaExpressao('2' + dadoMarcial(ficha, contas)).total;
    aplicaDanoDe(token.id, token.id, valor, 'temp', 'Foco Elevado', true);
    return;
  }
  avisaNaMesa('🌬 Foco Elevado: pode levar junto uma criatura voluntária Grande ou menor a até 1,5 m, sem provocar ataques.');
  if (emSintonia(ficha) && nivelNaClasse(ficha, 'monge') >= 17) pedeCondicoes([token.id], [], 'Epítome: passo', { ...ateOFimDesteTurno(token), vp: 6 });
}
/* Escudo de Pensamentos (Grande Antigo 10º): quem causa dano psíquico sofre o mesmo tanto (danoNaFicha, mod/mesa/131) */
const ESCUDO_DE_PENSAMENTOS = 'Escudo de Pensamentos';
function devolveOPensamento(token, ficha, { ataque, de, dano, tipo }) {
  const fonte = (ataque && ataque.s) || COMBATE.fonte;
  const agressor = fonte && fonte !== token.id && de !== ESCUDO_DE_PENSAMENTOS && MAPA.toks.get(fonte);
  if (!agressor || !(dano > 0) || !tiposDe(tipo).includes('psíquico') || !daBase('bruxo', 'grande', 10, 10)(ficha)) return;
  aplicaDanoDe(token.id, agressor.id, dano, 'psíquico', ESCUDO_DE_PENSAMENTOS);
}
/* Emboscada Mágica (Trapaceiro Arcano 9º): quem estava invisível ou escondido ao conjurar. Marca o turno antes de a pessoa aparecer
   (gastaAcaoDaMagia, mod/ficha/161); quem olha a marca é ajusteDaSalvaguarda (mod/mesa/130) */
const EMBOSCADA_MAGICA = 'Emboscada Mágica';
function armaEmboscadaMagica(token) {
  const { f: ficha } = infoDoToken(token);
  if (!ficha || !condicoesDe(token).includes('invisivel') || !daBase('ladino', 'trapaceiro', 9, 9)(ficha)) return;
  pedeCondicoes([token.id], [], EMBOSCADA_MAGICA, { ...ateOFimDesteTurno(token), livre: 1 });
}
const caiuNaEmboscada = dados => efeitosDoToken(MAPA.toks.get(dados.src)).some(efeito => efeito.n === EMBOSCADA_MAGICA);
/* Golpe Ardiloso (aplicaGolpeAstuto, mod/nucleo/080). Envenenar Armas (Assassino 13º, 2024): 2d6 de veneno em cada falha, e a
   resistência não reduz. Furtividade Suprema (Ladrão 9º, 2024): quem atacou escondido continua escondido */
function venenoDoAssassino(ficha) {
  if (!ficha || !daBase('ladino', 'assassino', NUNCA, 13)(ficha)) return null;
  return {
    dano: { expr: '2d6', tipo: 'veneno', metade: false, ig: 'veneno' },
    deNovo: { e: '2d6', tp: comIgnoradosNoTipo('veneno', 'veneno') }
  };
}
function continuaEscondido(token) {
  if (condicoesDe(token).includes('invisivel')) return;
  pedeCondicoes([token.id], ['invisivel'], 'Escondido', { src: token.id, atk: 2, livre: 1 });
  avisaNaMesa('🫥 Furtividade Suprema: ' + esc(infoDoToken(token).nome) + ' continua escondido. Termine o turno atrás de boa cobertura.');
}
/* tempo de conjuração que a subclasse muda (pedeAcaoParaConjurar, mod/ficha/160): 'bo' se a ação bônus está livre */
function tempoDaSubclasse(ficha, magia, tipo) {
  if (tipo !== 'ac' || !magia) return tipo;
  const eu = SESSAO && tokenDaFichaAberta();
  const nome = nomeSimples(magia.n);
  const rapida =
    (nome === 'mao magica' && daBase('ladino', 'trapaceiro', NUNCA, 3)(ficha)) ||
    (nome === 'ilusao menor' && daBase('mago', 'ilusionista', NUNCA, 3)(ficha)) ||
    leiServe(ficha, magia) || // Encarnação da Lei (245)
    (nome === 'dissipar magia' && daBase('mago', 'abjurador', NUNCA, 10)(ficha));
  return rapida && !(eu && economiaLigada(eu) && economiaDe(eu).bo) ? 'bo' : tipo;
}
/* Ilusões Aprimoradas: + 18 m nas ilusões de alcance 3 m ou mais (pedeAcaoParaConjurar, mod/ficha/160) */
const alcanceDaIlusao = (ficha, magia, alcance) =>
  alcance && alcance.n >= 3 && /^ilu/i.test((magia || {}).esc || '') && daBase('mago', 'ilusionista', NUNCA, 3)(ficha)
    ? { ...alcance, n: alcance.n + 18 }
    : alcance;
/* Maldição Mística (Grande Antigo 10º, 2024): o atributo da Bruxaria também leva desvantagem nas salvaguardas (efeitoMagia, mod/ficha/060) */
const maldicaoMistica = (ficha, nome, efeito) =>
  nome === 'bruxaria' && efeito && efeito.tkn && daBase('bruxo', 'grande', NUNCA, 10)(ficha) ? { ...efeito, tkn: '', tn: efeito.tkn } : efeito;
/* Guerreiro Heroico (Campeão 10º, 2024): começou o seu turno em combate sem Inspiração, ganha uma. No aparelho do dono
   (desenhaIniciativa, mod/mesa/040); guarda o turno para não repetir quando ele gasta */
let turnoDoHeroi = '';
function guerreiroHeroico() {
  const eu = SESSAO && !SESSAO.souMestre && ehMinhaVez() && meuTokenNaCena();
  const ficha = eu && minhaFicha();
  const turno = ficha && idDoTurnoAtual(eu);
  if (!turno || turno === turnoDoHeroi || ehCpr(ficha)) return;
  turnoDoHeroi = turno;
  if (ficha.insp || !(+(ficha.pv || {}).atual > 0) || !daBase('guerreiro', 'campeao', NUNCA, 10)(ficha)) return;
  ficha.insp = true;
  salvaFicha(ficha);
  mostraAviso('✨ Guerreiro Heroico: você ganhou Inspiração Heroica.');
  if (view === 'ficha' || FICHA_RAPIDA.ab) desenhaFicha();
}
/* Reflexos de Ladrão (Ladrão 17º): na primeira rodada, outro turno na iniciativa menos 10. dados.seg = a linha de verdade
   (iniini, mod/mesa/902, e iniciativaAvanca, mod/mesa/040) */
function segundosTurnos(entradas) {
  return entradas
    .filter(entrada => {
      const token = tokensDaEntrada(entrada).find(t => t.membro);
      const { f: ficha } = (token && infoDoToken(token)) || {};
      return !!ficha && !ehCpr(ficha) && temReflexosDeLadrao(ficha) && !(entrada.dados.sur && ficha.sis === '2014');
    })
    .map(({ id, dono, dados }) => ({ id: id + '-seg', tipo: 'ie', dono, dados: { ...dados, n: dados.n + ' (2º turno)', v: (+dados.v || 0) - 10, seg: id } }));
}
const apagaSegundosTurnos = () => {
  const ids = todasAsEntradas()
    .filter(entrada => entrada.dados.seg)
    .map(entrada => entrada.id);
  if (ids.length) apagaObjetos(ids);
};
/* Passos em Conjunto: só o mestre mexe na iniciativa dos outros (recado "inimais", mod/mesa/020) */
function somaNaIniciativa({ toks: ids = [], v: valor } = {}) {
  if (!SESSAO || !SESSAO.souMestre || !(+valor > 0) || +valor > 20) return;
  const deles = entradasDaIniciativa().filter(entrada => ids.some(id => entradaTemToken(entrada, MAPA.toks.get(id))));
  deles.forEach(entrada => gravaObjeto({ ...entrada, dados: { ...entrada.dados, v: (+entrada.dados.v || 0) + +valor } }));
}
/* descansos (act.curto e act.longo, mod/ficha/900): muda a ficha recebida */
function descansoDoJogador(ficha) {
  delete ficha.terceiroOlho;
  delete ficha.periciaEmprestada; // Conhecimento Emprestado (252)
  descansoDoJogador14(ficha); // mod/ficha/244
}

/* ---- mostrar as defesas de alguém ---- */
function contaAsDefesas(titulo, alvo) {
  const defesas = defesasDoToken(alvo);
  const { mon: monstro } = infoDoToken(alvo);
  const textos = ['imu', 'res', 'vul'].map(tipo => {
    const tipos = defesas.filter(defesa => defesa.tp === tipo).flatMap(defesa => defesa.t);
    return NOME_DA_DEFESA[tipo] + ': ' + ([...new Set(tipos)].join(', ') || 'nenhuma');
  });
  if (monstro && monstro.imuC) textos.push('condições: ' + monstro.imuC);
  mostraAviso(titulo + ' · ' + nomeVisto(alvo) + ' · ' + textos.join(' · '));
}

/* ---- Cavalgada Mecânica: a cura vai primeiro para quem está mais ferido em proporção ---- */
const feridaDe = token => {
  const { pv } = infoDoToken(token);
  return pv ? Math.max(0, pv[1] - pv[0]) : 0;
};
function reparteACura(alvos, total) {
  const partes = new Map(alvos.map(token => [token, 0]));
  let resta = total;
  while (resta > 0) {
    const faltam = alvos.filter(token => feridaDe(token) > partes.get(token));
    if (!faltam.length) break;
    const cada = Math.max(1, Math.floor(resta / faltam.length));
    faltam.forEach(token => {
      const parte = Math.min(cada, resta, feridaDe(token) - partes.get(token));
      partes.set(token, partes.get(token) + parte);
      resta -= parte;
    });
  }
  return [...partes].filter(([, valor]) => valor > 0);
}
function cavalgaAOrdem({ eu }) {
  const nome = 'Cavalgada Mecânica';
  const alvos = [...new Set([eu, ...aliadosDoBotao(eu, 9)])];
  const partes = reparteACura(alvos, 100);
  partes.forEach(([token, valor]) => aplicaDanoDe(eu.id, token.id, valor, '', nome, true));
  // efeitos postos por inimigos com magia; os dos aliados ficam
  alvos.forEach(token => {
    const deInimigo = efeito => efeito.mag && MAPA.toks.has(efeito.src) && opostos(MAPA.toks.get(efeito.src), token);
    const presos = efeitosDoToken(token).filter(deInimigo);
    if (presos.length && podeMexerNoToken(token))
      tiraEfeito(
        token.id,
        presos.map(({ id }) => id)
      );
    else if (presos.length) avisaNaMesa('⚙ ' + nome + ': encerre em ' + esc(nomeVisto(token)) + ' ' + presos.map(({ n }) => esc(n)).join(', ') + '.');
  });
  avisaNaMesa('⚙ ' + nome + ': ' + (partes.length ? partes.reduce((soma, [, valor]) => soma + valor, 0) + ' PV de cura' : 'ninguém ferido') + ' a até 9 m.');
}

/* ---- Sintonia Elemental: o tipo de dano fica escrito nos golpes desarmados e volta depois ---- */
const ELEMENTOS_DO_MONGE = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'].map(tipo => [tipo, tipo]);
function vesteOElemento(ficha, tipo) {
  (ficha.armas || []).filter(ehDesarmado).forEach(arma => {
    if (tipo) arma.tipoAntes = arma.tipoAntes || arma.tipo || 'concussão';
    arma.tipo = tipo || arma.tipoAntes || arma.tipo;
    if (!tipo) delete arma.tipoAntes;
  });
  ficha.elemMonge = tipo || '';
}
const encerraSintonia = () => {
  mudaFicha(ficha => {
    vesteOElemento(ficha, '');
    ficha.dmgX = { ...(ficha.dmgX || {}), sintonia: false };
  });
  redesenhaFichaEPainel();
};
const moveComElemento = metros => ({
  mesa: true,
  impede: umMarcado(4.6),
  faz: situacao =>
    testeDe(situacao, [umInimigoPerto(situacao.eu, 4.6)], 'sab', {
      at: 'for',
      nome: 'Sintonia Elemental',
      cond: [],
      ef: { src: situacao.eu.id, emp: 1, mt: metros }
    })
});

/* ---- Prestidigitação e companhia (Mãos Rápidas) ---- */
const USOS_DAS_MAOS = [
  ['pres', 'Bater carteira ou plantar algo (Prestidigitação)'],
  ['ferramenta', 'Fechadura ou armadilha (ferramentas de ladrão)'],
  ['objeto', 'Usar um objeto']
];
function usaMaosRapidas({ contas, escolha }) {
  if (escolha === 'objeto') return avisaNaMesa('🤹 Mãos Rápidas: um objeto usado com a ação bônus.');
  if (escolha === 'pres') return act.skr({ dataset: { v: 'pres' } });
  rolaD20('Ferramentas de ladrão', contas.m.des + contas.pb * (contas.exFerr ? 2 : 1), { daFicha: fichaAberta().id });
}

/* ---- Terceiro Olho: 1×/descanso curto ou longo ---- */
const OLHARES = {
  escuro: ficha => ['Visão no escuro', { nt: 'visão no escuro de ' + (ficha.sis === '2014' ? 18 : 36) + ' m' }],
  idioma: () => ['Compreensão superior', { nt: 'lê qualquer idioma' }],
  invisivel: ficha => ['Ver o invisível', { nt: ficha.sis === '2014' ? 'vê o invisível a até 3 m' : 'vê criaturas e objetos invisíveis' }],
  etereo: () => ['Visão etérea', { nt: 'enxerga o Plano Etéreo a até 18 m' }]
};
const ATE_O_DESCANSO = eu => ({ src: eu.id, n: 4800, q: 'ini', anc: 'src', livre: 1 });
function abreOTerceiroOlho({ eu, ficha, escolha }) {
  const [nome, efeito] = OLHARES[escolha](ficha);
  mudaFicha(dados => {
    dados.terceiroOlho = nome;
  });
  const recurso = recursoPorNome(ficha, ['O Terceiro Olho']);
  if (recurso) gastaRecurso(recurso.id);
  if (!eu) return mostraAviso('👁 O Terceiro Olho: ' + efeito.nt + '.');
  pedeCondicoes([eu.id], [], 'O Terceiro Olho: ' + nome, { ...ATE_O_DESCANSO(eu), ...efeito });
  if (escolha === 'invisivel') salvaDadosDoToken(eu, { vinv: { on: true, r: ficha.sis === '2014' ? 3 : 0, de: 'O Terceiro Olho' } });
}

const TIPOS_DO_CORRUPTOR = ficha => TIPOS_DE_DANO.filter(tipo => ficha.sis === '2014' || tipo !== 'energia').map(tipo => [tipo, tipo]);
const ORDENS_DO_MANTO = [
  ['Aproximar-se', { nt: 'no turno dele, vem direto até você e encerra o turno a 1,5 m' }],
  ['Largar', { nt: 'no turno dele, larga o que segura e encerra o turno' }],
  ['Fugir', { nt: 'passa o turno dele fugindo de você' }],
  ['Cair', { cond: ['caido'] }],
  ['Parar', { cond: ['incapacitado'], vel0: 1 }]
];
function mandaPeloManto(situacao) {
  const { eu, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 18);
  const { cond = [], ...efeito } = ORDENS_DO_MANTO.find(([nome]) => nome === escolha)[1];
  const nome = 'Comando: ' + escolha;
  const ate = escolha === 'Cair' ? { src: eu.id } : { src: eu.id, n: 1, q: 'fim', anc: 'alvo', ...efeito };
  // quem você enfeitiçou falha sem rolar
  const encantado = efeitosDoToken(alvo).some(e => e.src === eu.id && (e.cond || []).includes('enfeiticado'));
  if (encantado) return pedeCondicoes([alvo.id], cond, nome, ate);
  testeDe(situacao, [alvo], 'car', { at: 'sab', nome, cond, ef: ate, mg: 1 });
}
const comandoDoManto = extra => ({ eco: 'bo', mesa: true, impede: umMarcado(18), escolhas: () => ORDENS_DO_MANTO.map(([nome]) => [nome, nome]), ...extra });

/* a fera do Mestre das Feras: a de 2024 ou a de Tasha (companheiroDoMeuToken) e a chamada pelo botão de 2014 (minhaBesta) */
const feraDe = eu => window.companheiroDoMeuToken() || minhaBesta(eu);
const ORDENS_DA_FERA = [
  ['ajudar', 'Ajudar'],
  ['desengajar', 'Desengajar'],
  ['disparar', 'Disparar'],
  ['esquivar', 'Esquivar']
];
const marcadoPelaMarca = eu => {
  const marcado = token => efeitosDoToken(token).some(efeito => efeito.src === eu.id && /^marca do ca[çc]ador/i.test(efeito.n || ''));
  const { marcaAlvo } = fichaAberta() || {};
  return [...MAPA.toks.values()].find(marcado) || MAPA.toks.get(marcaAlvo) || umInimigoPerto(eu, 36);
};

Object.assign(PASSOS_DOS_LIVROS, {
  mestretatico: {
    escolhas: () => [['', 'A maestria da arma'], ...Object.entries(NOMES_DA_TROCA)].map(([chave, nome]) => [chave || 'arma', nome]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.mestreTatico = escolha === 'arma' ? '' : escolha;
      })
  },
  potentetemp: {
    mesa: true,
    faz({ eu, contas }) {
      const quem = aliadoOuEu(eu, 18);
      aplicaDanoDe(eu.id, quem.id, Math.max(2, 2 * contas.m.sab), 'temp', 'Conjuração Potente', true);
    }
  },
  passosconjunto: {
    mesa: true,
    impede: ({ eu }) => (entradaDoToken(eu) ? '' : 'role a sua iniciativa antes.'),
    faz(situacao) {
      const { eu } = situacao;
      const rolagem = rolaExpressao('1' + dadoDaInspiracao(situacao));
      const quem = [...new Set([eu, ...aliadosDoBotao(eu, 9)])].filter(entradaDoToken);
      const recado = { toks: idsDos(quem), v: rolagem.total };
      if (SESSAO.souMestre) somaNaIniciativa(recado);
      else mandaParaMesa('inimais', recado);
      mostraRolagem({ label: 'Passos em Conjunto', total: '+' + rolagem.total, det: 'na iniciativa de ' + esc(nomesDosTokens(quem)) });
    }
  },
  mantomajest: comandoDoManto({
    faz(situacao) {
      mudaFicha(ficha => {
        ficha.conc = 'Manto de Majestade';
      });
      mandaPeloManto(situacao);
    }
  }),
  mantocomando: comandoDoManto({ faz: mandaPeloManto }),
  periciainig: {
    faz(situacao) {
      const rolagem = rolaExpressao('1' + dadoDaInspiracao(situacao));
      const volta = situacao.ficha.sis === '2014' ? '' : ' Se mesmo assim falhar, devolva o uso em Inspiração de Bardo.';
      mostraRolagem({ label: 'Perícia Inigualável', total: '+' + rolagem.total, det: 'some ao teste que você acabou de fazer.' + volta });
    }
  },
  defsedutora14: {
    eco: 're',
    mesa: true,
    impede: umMarcado(36),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 36)], 'car', {
        ...{ at: 'sab', nome: 'Defesas Sedutoras', cond: ['enfeiticado'], ef: { ...porUmMinuto(situacao.eu), nt: 'acaba se sofrer dano' } }
      })
  },
  infernal: {
    escolhas: ({ ficha }) => TIPOS_DO_CORRUPTOR(ficha),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.infernal = escolha;
      })
  },
  elomental: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (marcadosNoAlcance(eu, 9).length ? '' : 'marque (🎯) uma criatura a até 9 m.'),
    faz({ eu, ficha, contas }) {
      const [alvo] = marcadosNoAlcance(eu, 9);
      const nome = 'Elo telepático';
      [...MAPA.toks.values()]
        .filter(token => efeitosDoToken(token).some(e => e.n === nome && e.src === eu.id))
        .forEach(token => tiraEfeitoPeloNome(token, nome));
      const nivel = Math.max(daBase('bruxo', 'grande', NUNCA, 3)(ficha) ? nivelNaClasse(ficha, 'bruxo') : 0, nivelNaClasse(ficha, 'feiticeiro'));
      const longe = String(Math.max(1, contas.m.car) * 1.5).replace('.', ',');
      pedeCondicoes([alvo.id], [], nome, { ...porMinutos(eu, nivel), livre: 1, nt: 'conversa por telepatia com ' + nomeVisto(eu) + ' a até ' + longe + ' km' });
    }
  },
  cavalgada: { eco: 'ac', mesa: true, faz: cavalgaAOrdem },
  luzlua: { faz: ({ ficha }) => ligaNaFicha('luzlua', !(ficha.dmgX || {}).luzlua) },
  conheceinim: { eco: 'bo', mesa: true, impede: umMarcado(9), faz: ({ eu }) => contaAsDefesas('Conheça seu Inimigo', umInimigoPerto(eu, 9)) },
  vinculaarma: {
    impede: ({ ficha }) => ((ficha.armas || []).length ? '' : 'a ficha não tem armas.'),
    escolhas: ({ ficha }) => [...new Set(ficha.armas.map(arma => arma.nome))].map(nome => [nome, ((ficha.armasVinc || []).includes(nome) ? '✓ ' : '') + nome]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        const antes = ficha.armasVinc || [];
        ficha.armasVinc = antes.includes(escolha) ? antes.filter(nome => nome !== escolha) : [...antes, escolha].slice(-2);
      })
  },
  chamaarma: {
    eco: 'bo',
    escolhas: ({ ficha }) => ficha.armasVinc.map(nome => [nome, nome]),
    faz({ escolha }) {
      mudaFicha(ficha => {
        const arma = ficha.armas.find(({ nome }) => nome === escolha);
        if (arma) recolheArmas(ficha, ficha.armas.indexOf(arma));
        if (arma) arma.ativa = true;
      });
      mostraAviso('🔗 ' + escolha + ' apareceu na sua mão.');
    }
  },
  golpetele: {
    eco: 'bo',
    mesa: true,
    escolhas: ({ ficha }) => armasPara(ficha, () => true),
    faz: situacao => golpeComArma(situacao, 'Mestre Telecinético', { comOportunidades: true })
  },
  maosrapidas: { eco: 'bo', escolhas: () => USOS_DAS_MAOS, faz: usaMaosRapidas },
  terceiroolho: {
    eco: ({ ficha }) => (ficha.sis === '2014' ? 'ac' : 'bo'),
    impede: ({ ficha }) => (ficha.terceiroOlho ? 'já usado: volta depois de um descanso curto ou longo.' : ''),
    escolhas: ({ ficha }) =>
      Object.entries(OLHARES)
        .filter(([chave]) => chave !== 'etereo' || ficha.sis === '2014')
        .map(([chave, olhar]) => [chave, olhar(ficha)[1].nt]),
    faz: abreOTerceiroOlho
  },
  fantasmag: {
    mesa: true,
    impede: ({ eu }) => (fantasmaDe(eu) ? '' : 'conjure Invocar Fera ou Invocar Fada antes.'),
    faz({ eu }) {
      const criatura = fantasmaDe(eu);
      const { hp, max } = criatura.dados;
      const metade = Math.max(1, Math.floor(+max / 2));
      salvaDadosDoToken(criatura, { max: metade, hp: Math.min(+hp, metade), fantasma: 1 });
      avisaNaMesa('🌫 ' + esc(nomeVisto(criatura)) + ' é uma ilusão: ' + metade + ' PV.');
    }
  },
  sintonia: {
    escolhas: () => ELEMENTOS_DO_MONGE,
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.dmgX = { ...(ficha.dmgX || {}), sintonia: true };
        vesteOElemento(ficha, escolha);
      })
  },
  trocaelemento: { escolhas: () => ELEMENTOS_DO_MONGE, faz: ({ escolha }) => mudaFicha(ficha => vesteOElemento(ficha, escolha)) },
  empurraelem: moveComElemento(3),
  puxaelem: moveComElemento(-3),
  fimsintonia: { faz: encerraSintonia },
  epitomepasso: {
    mesa: true,
    impede: precisaMarcar(1.5, 'marque (🎯) por quem você passou, a até 1,5 m.'),
    faz({ eu, ficha, contas }) {
      const novos = marcadosNoAlcance(eu, 1.5).filter(token => !situacaoUsou(eu, 'epitome_' + token.id));
      novos.forEach(token => {
        situacaoMarca(eu, 'epitome_' + token.id);
        aplicaDanoDe(eu.id, token.id, rolaExpressao('1' + dadoMarcial(ficha, contas)).total, ficha.elemMonge || 'fogo', 'Epítome Elemental');
      });
      if (!novos.length) avisaNaMesa('Epítome Elemental: cada criatura só sofre uma vez por turno.');
    }
  },
  destprotetora: {
    mesa: true,
    faz({ eu, ficha }) {
      const metros = nivelNaClasse(ficha, 'paladino') >= 18 ? 9 : 3;
      const quem = [...new Set([eu, ...[...MAPA.toks.values()].filter(t => !opostos(t, eu) && estaDePe(t) && metrosEntre(t, eu) <= metros + 0.1)])];
      pedeCondicoes(idsDos(quem), [], 'Destruição Protetora', { ...ateMeuProximoTurno(eu), ca: 2, nt: 'meia cobertura, dentro da aura' });
    }
  },
  treinofera: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (feraDe(eu) ? '' : 'chame a sua fera primeiro.'),
    escolhas: () => ORDENS_DA_FERA,
    faz({ eu, escolha }) {
      const fera = feraDe(eu);
      const marcas = { desengajar: { des: 1 }, disparar: { dx: (+economiaDe(fera).dx || 0) + 1 }, esquivar: { esq: 1 } }[escolha];
      if (marcas) gravaEconomia(fera, marcas);
      const alvo = escolha === 'ajudar' && umInimigoPerto(fera, 1.6);
      if (alvo) pedeCondicoes([alvo.id], [], 'Ajuda da fera', { ...ateMeuProximoTurno(eu), vx: 1, uma: 1 });
      avisaNaMesa('🐾 ' + esc(nomeVisto(fera)) + ' usa ' + ORDENS_DA_FERA.find(([chave]) => chave === escolha)[1] + '.');
    }
  },
  fadasemconc: {
    mesa: true,
    faz({ eu }) {
      const fada = [...MAPA.toks.values()].find(({ dados = {} }) => dados.invSrc === eu.id && nomeSimples(dados.invMag) === 'invocar fada');
      if (fada) salvaDadosDoToken(fada, { invFica: 1 });
      mudaFicha(ficha => {
        ficha.conc = '';
      });
      avisaNaMesa('🧚 Reforços Feéricos: a fada fica por 1 minuto, sem concentração.');
    }
  },
  visaoumbral: {
    mesa: true,
    faz({ eu }) {
      const nome = 'Visão Umbral';
      if (efeitosDoToken(eu).some(efeito => efeito.n === nome)) return tiraEfeitoPeloNome(eu, nome);
      pedeCondicoes([eu.id], ['invisivel'], nome, { src: eu.id, n: 600, q: 'ini', anc: 'src', nt: 'no escuro total, para quem depende de visão no escuro' });
    }
  },
  sabercacador: {
    mesa: true,
    impede: ({ eu }) => (marcadoPelaMarca(eu) ? '' : 'use a Marca do Caçador em alguém, ou marque o alvo (🎯).'),
    faz: ({ eu }) => contaAsDefesas('Saber do Caçador', marcadoPelaMarca(eu))
  }
});
const fantasmaDe = eu =>
  [...MAPA.toks.values()].find(({ dados = {} }) => dados.invSrc === eu.id && !dados.fantasma && /^invocar (fera|fada)$/.test(nomeSimples(dados.invMag)));

/* exported maestriaTrocada, focoElevado, devolveOPensamento, armaEmboscadaMagica, caiuNaEmboscada, tempoDaSubclasse, alcanceDaIlusao,
   maldicaoMistica, venenoDoAssassino, continuaEscondido, guerreiroHeroico, segundosTurnos, apagaSegundosTurnos, somaNaIniciativa, descansoDoJogador */

/* Sintonia Elemental: + 3 m nos golpes desarmados (alcanceDoGolpe, mod/ficha/221) */
const alcanceDaSintonia = (ficha, arma, alcance) =>
  alcance.t === 'cac' && ehDesarmado(arma) && emSintonia(ficha) && (!iniciativaLigada() || ehMinhaVez()) ? { ...alcance, n: alcance.n + 3 } : alcance;

/* ---- turno a mais e Inspiração ---- */
const temReflexosDeLadrao = daBase('ladino', 'ladrao', 17, 17);
