/* ================= NOVOS ARQUÉTIPOS: LADINO =================
   O que os botões de 40-ficha/237 fazem. */
const LEVES_PERFURANTES = /^(adaga|espada curta|dardo|foice de m[ãa]o)/i;
const ehLevePerfurante = arma =>
  /perfurante/i.test(arma.tipo || '') && ((arma.props || []).some(p => /^leve/i.test(p)) || LEVES_PERFURANTES.test(armaBase(arma) || arma.nome || ''));
const cdDoLadino = contas => cdDaClasse(contas, 'car');
/* teste de perícia de um botão: rola, mostra e devolve { total, passou } */
function testaPericia({ eu, contas }, pericia, rotulo, { cd = 0, vantagem = false } = {}) {
  const [, , atributo] = PERICIAS.find(([k]) => k === pericia);
  const noTeste = vantagemNoTeste(eu, 'chk', atributo);
  if (vantagem || (contas.it.skv || {})[pericia]) noTeste.v.push(rotulo);
  const modo = juntaVantagem(noTeste);
  const dados = modo ? [sorteiaFace(20), sorteiaFace(20)] : [sorteiaFace(20)];
  const natural = modo > 0 ? Math.max(...dados) : Math.min(...dados);
  const total = natural + contas.sk[pericia] + (noTeste.pen || 0);
  const passou = total >= cd;
  const contra = cd ? ' contra CD ' + cd + ': ' + (passou ? 'conseguiu' : 'não conseguiu') : '';
  mostraRolagem({
    label: rotulo + ' · ' + NOME_DA_PERICIA[pericia],
    total,
    nat: natural,
    det: esc('d20 ' + natural + ' ' + comSinal(total - natural) + contra)
  });
  return { total, passou };
}

/* ---- Caçador de Tesouros ---- */
const BUSCAS = [
  ['armadilha', 'Procurar armadilha (Investigação)'],
  ['abrir', 'Abrir fechadura ou desarmar (ferramentas de ladrão)'],
  ['tesouro', 'Procurar tesouro (Investigação)']
];
function invade(situacao) {
  const { contas, escolha } = situacao;
  if (escolha !== 'abrir') return testaPericia(situacao, 'inve', escolha === 'tesouro' ? 'Encontrar Tesouro' : 'Procurar armadilha', { vantagem: true });
  rolaD20('Ferramentas de ladrão', contas.m.des + contas.pb, { adv: true, daFicha: situacao.ficha.id });
}

/* Fuga Sobrenatural (17º): vantagem contra ficar preso (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) */
const fogeDaPrisao = (ficha, condicoes) => !!ficha && doLadino('tesouros', 17)(ficha) && condicoes.some(c => ['agarrado', 'contido', 'paralisado'].includes(c));

/* ---- Dançarino das Sombras ---- */
const LUGARES = [
  ['sombra', 'Escuridão ou penumbra'],
  ['luz', 'Luz plena']
];
const FORMA_DE_SOMBRA = 'Forma de Sombra';
/* na Forma de Sombra, o lugar decide a vantagem nos ataques e a desvantagem nas salvaguardas */
const efeitoDaForma = lugar => ({
  res: 'concussão, cortante e perfurante não mágico',
  ...(lugar === 'luz' ? { aa: -1, sm: -1, nt: 'sob luz plena' } : { aa: 1, nt: 'vantagem contra quem também está nas sombras' })
});
function mudaDeLugar({ eu, escolha }) {
  mudaFicha(ficha => {
    ficha.naSombra = escolha;
  });
  if (!eu) return;
  const forma = efeitosDoToken(eu).find(efeito => efeito.n === FORMA_DE_SOMBRA);
  if (forma) pedeCondicoes([eu.id], [], FORMA_DE_SOMBRA, { src: eu.id, n: forma.rest || 10, q: 'ini', anc: 'src', ...efeitoDaForma(escolha) });
  if (escolha === 'sombra') return pedeCondicoes([eu.id], [], 'Camuflagem Sombria', { src: eu.id, ac: -1, livre: 1 });
  tiraEfeitoPeloNome(eu, 'Camuflagem Sombria');
}
const nasSombras = ({ ficha }) => (ficha.naSombra === 'sombra' ? '' : 'você precisa estar na escuridão ou na penumbra (botão Onde estou).');
/* dados.umbra: volta sozinho no começo do turno (voltaDaUmbra, chamada por efeitosNoTurno, mod/mesa/070) */
function entraNaUmbra({ eu }) {
  pedeCondicoes([eu.id], [], 'Viagem Umbral', { ...ateMeuProximoTurno(eu), vel: 2, livre: 1, nt: 'atravessa criaturas e objetos como terreno difícil' });
  salvaDadosDoToken(eu, { plano: 'sombrio', umbra: 1 }).then(() =>
    avisaNaMesa('🌑 Viagem Umbral: some para o Plano das Sombras e volta no começo do próximo turno.')
  );
}
function voltaDaUmbra(token, momento) {
  if (momento === 'ini' && (token.dados || {}).umbra) salvaDadosDoToken(token, { plano: undefined, umbra: undefined });
}

/* ---- Face Fantasmagórica ---- */
const comMedoDeMim = (eu, alvo) => !!alvo && efeitosDoToken(alvo).some(efeito => efeito.src === eu.id && (efeito.cond || []).includes('amedrontado'));
/* no 17º, o medo pega até quem é imune, que só ganha vantagem na salvaguarda (fura: poeEfeito, mod/mesa/060) */
function apavora(situacao, alvo, nome, imuneSePassar) {
  const { eu, ficha, contas } = situacao;
  const cd = cdDoLadino(contas);
  const forte = doLadino('face', 17)(ficha);
  const eImune = forte && imuneCondicao(alvo, 'amedrontado');
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: 'sab', cd, nome, cond: ['amedrontado'], src: eu.id },
    ef: { ...porUmMinuto(eu), rep: { at: 'sab', cd, q: 'fim' }, ...(forte ? { fura: 1 } : {}) },
    ...(eImune ? { van: [alvo.id], vanN: 'imune a medo' } : {}),
    ...(imuneSePassar ? { efOk: { src: eu.id, n: 14400, q: 'ini', anc: 'src', livre: 1, nt: 'imune por 24 horas' } } : {})
  });
}
const pedeComMedo =
  metros =>
  ({ eu }) =>
    comMedoDeMim(eu, umInimigoPerto(eu, metros)) ? '' : 'marque (🎯) uma criatura amedrontada por você.';

/* ---- Lâmina Invisível ---- */
const comLevePerfurante = pedeArma(ehLevePerfurante, 'uma arma leve perfurante');
const furtivoAMais = situacao => ({ adv: true, maisDano: dadosDoFurtivo(situacao.ficha) });
/* o alvo da Lâmina Veloz: ao alcance do braço, ou do arremesso */
function revideDaLaminaFurtiva(atacante) {
  const ficha = fichaAberta();
  const eu = tokenDaFichaAberta();
  const alvo = MAPA.toks.get(atacante);
  const [arma] = ficha ? armasPara(ficha, ehLevePerfurante) : [];
  if (!eu || !alvo || !arma) return;
  MAPA.alvos.clear();
  MAPA.alvos.add(alvo.id);
  const situacao = { eu, ficha, contas: calcula(ficha), escolha: arma[0] };
  golpeComArma(situacao, 'Lâmina Furtiva', furtivoAMais(situacao));
}

/* ---- Larápio de Almas ---- */
const criaturaViva = token => !/^(constructo|morto-vivo|enxame de mortos-vivos)/i.test(tipoDaCriatura(token));
const pedeVivo = ({ eu }) => {
  const alvo = umInimigoPerto(eu, 3);
  return !alvo ? 'marque (🎯) quem você acertou.' : criaturaViva(alvo) ? '' : 'só funciona em criatura viva.';
};
const furtivoLivre = situacao => pedeVivo(situacao) || (situacaoUsou(situacao.eu, 'furtivo') ? 'o Ataque Furtivo deste turno já foi usado.' : '');
function furtaVida({ eu, ficha, contas }) {
  const alvo = umInimigoPerto(eu, 3);
  const { total } = rolaExpressao(dadosDoFurtivo(ficha));
  situacaoMarca(eu, 'furtivo');
  const fere = quanto => ({ src: eu.id, fere: { e: String(quanto), tp: 'necrótico' } });
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: 'con', cd: cdDoLadino(contas), nome: FURTO_DE_VIDA, cond: [], src: eu.id },
    ef: { ...fere(total), mais: { src: eu.id, livre: 1, rot: ' (PV máximos)', nt: 'PV máximos −' + total } },
    efOk: fere(Math.floor(total / 2))
  });
}
const FURTO_DE_VIDA = 'Furto de Vida';
const USURPAR = 'Usurpar a Alma';
/* o que volta para o ladino quando o golpe pega (drenaVida, mod/ficha/219): quem = token do ladino */
function almaRoubada(quem, de, dano) {
  if (de === FURTO_DE_VIDA) aplicaDanoDe(quem.id, quem.id, dano, '', FURTO_DE_VIDA + ' (dreno)', true, true);
  if (de === USURPAR) pedeCondicoes([quem.id], [], 'Alma usurpada', { ...ateMeuProximoTurno(quem, true), sm: 1, tk: ATRIBUTOS.join(' ') });
}
function sentirVida(situacao) {
  const { eu } = situacao;
  if (!testaPericia(situacao, 'perc', 'Sentir Vida', { cd: 15 }).passou) return;
  const vivos = [...MAPA.toks.values()].filter(
    token => token.id !== eu.id && estaDePe(token) && criaturaViva(token) && planoDe(token) === planoDe(eu) && metrosEntre(eu, token) <= 18.1
  );
  const alvo = umInimigoPerto(eu, 18);
  const { pv } = (alvo && infoDoToken(alvo)) || {};
  const estado = pv ? ' ' + esc(nomeVisto(alvo)) + ' está com ' + (pv[0] * 2 < pv[1] ? 'menos' : 'mais') + ' da metade dos PV.' : '';
  avisaNaMesa('❤ Sentir Vida: ' + vivos.length + (vivos.length === 1 ? ' criatura viva' : ' criaturas vivas') + ' a até 18 m.' + estado);
}

/* ---- Mimetizador ---- */
/* o que dá para copiar da criatura marcada: ações, ações bônus e reações; no 11º, os traços também */
const TEM_LIMITE = /recarga|\/dia|por dia|\d+\s*[x×]/i;
function habilidadesCopiaveis({ eu, ficha }, limitadas) {
  const alvo = umInimigoPerto(eu, 180);
  const monstro = alvo && infoDoToken(alvo).mon;
  if (!monstro) return [];
  const listas = [monstro.ac, monstro.ab, monstro.re, nivelDeLadino(ficha) >= 11 ? monstro.tr : []];
  const nomes = listas
    .flatMap(lista => lista || [])
    .filter(x => x.n && !/^(conjura|ataques? m[úu]ltiplos)/i.test(x.n) && TEM_LIMITE.test(x.n + ' ' + (x.rec || '')) === limitadas);
  return nomes.map(({ n }) => [n, n]);
}
function pedeCopiavel(limitadas) {
  return situacao => {
    const alvo = umInimigoPerto(situacao.eu, 180);
    const { mon } = (alvo && infoDoToken(alvo)) || {};
    if (!mon) return 'marque (🎯) uma criatura do bestiário.';
    if (ndEmNumero(mon.nd) > nivelDeLadino(situacao.ficha) / 2) return 'o ND dela passa da metade do seu nível de ladino.';
    return habilidadesCopiaveis(situacao, limitadas).length ? '' : 'ela não tem nada desse tipo para copiar.';
  };
}
function copiaHabilidade(situacao, cd, usos) {
  const { eu, escolha } = situacao;
  if (!testaPericia(situacao, 'intu', 'Copiar ' + escolha, { cd }).passou) return;
  const alvo = umInimigoPerto(eu, 180);
  pedeCondicoes([eu.id], [], 'Copiada: ' + escolha, { src: eu.id, n: 600, q: 'ini', anc: 'src', livre: 1, nt: usos + ', como ' + nomeVisto(alvo) });
}
const todasAsHabilidades = situacao => [...habilidadesCopiaveis(situacao, false), ...habilidadesCopiaveis(situacao, true)];
function usurpaCaracteristica(situacao) {
  const { eu, contas, escolha } = situacao;
  const limitada = habilidadesCopiaveis(situacao, true).some(([nome]) => nome === escolha);
  if (!testaPericia(situacao, 'intu', 'Usurpar ' + escolha, { cd: limitada ? 15 : 10 }).passou) return;
  const ef = { src: eu.id, n: 600, q: 'ini', anc: 'src', livre: 1, nt: 'não pode usar ' + escolha };
  pedeSalvaguarda({ alvos: [umInimigoPerto(eu, 1.5).id], at: 'car', cd: cdDoLadino(contas), nome: 'Usurpar Característica', cond: [], ef, src: eu.id });
}

Object.assign(PASSOS_DOS_LIVROS, {
  invasor: { mesa: false, escolhas: ({ ficha }) => (doLadino('tesouros', 13)(ficha) ? BUSCAS : BUSCAS.slice(0, 2)), faz: invade },
  fugasobre: { eco: 'ac', mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 4.5, 'Fuga Sobrenatural') },
  camuflasombra: { escolhas: () => LUGARES, faz: mudaDeLugar },
  projecaosombra: {
    eco: 'ac',
    mesa: true,
    impede: situacao => nasSombras(situacao) || umMarcado(15)(situacao) || pedeArma(naoAtira, 'uma arma corpo a corpo')(situacao),
    escolhas: comArmas(naoAtira),
    faz: situacao => golpeComArma(situacao, 'Projeção Sombria', { alc: { t: 'cac', n: 15 }, semRevelar: 1, comOportunidades: true })
  },
  viagemumbral: { eco: 'ac', mesa: true, faz: entraNaUmbra },
  umbralgratis: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (usouNaRodada(eu, 'umbral') ? 'só uma vez por rodada.' : ''),
    faz(situacao) {
      situacaoMarca(situacao.eu, 'umbral');
      entraNaUmbra(situacao);
    }
  },
  formasombra: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu, ficha }) => pedeCondicoes([eu.id], [], FORMA_DE_SOMBRA, { ...porUmMinuto(eu), ...efeitoDaForma(ficha.naSombra) })
  },
  intimidou: {
    mesa: true,
    impede: umMarcado(18),
    faz: ({ eu, ficha }) =>
      pedeCondicoes([umInimigoPerto(eu, 18).id], ['amedrontado'], 'Presença Intimidante', {
        ...ateMeuProximoTurno(eu),
        ...(doLadino('face', 17)(ficha) ? { fura: 1 } : {})
      })
  },
  apavora: {
    mesa: true,
    impede({ eu }) {
      const alvo = umInimigoPerto(eu, 3);
      if (!alvo) return 'marque (🎯) quem você acertou.';
      return comEfeito(alvo, 'Ataque Apavorante (passou)') ? 'ele já resistiu: imune por 24 horas.' : '';
    },
    faz: situacao => apavora(situacao, umInimigoPerto(situacao.eu, 3), 'Ataque Apavorante', true)
  },
  pesadelofurt: {
    eco: 'bo',
    mesa: true,
    impede: pedeComMedo(180),
    faz(situacao) {
      const { eu } = situacao;
      if (!testaPericia(situacao, 'furt', 'Pesadelo Furtivo', { cd: 15 }).passou) return;
      const alvo = umInimigoPerto(eu, 180);
      pedeCondicoes([alvo.id], [], 'Pesadelo Furtivo', {
        src: eu.id,
        vx: 1,
        uma: 1,
        dsrc: 1,
        livre: 1,
        nt: 'não vê ' + nomeVisto(eu) + ', até ser atacado ou enfeitiçado por ele'
      });
    }
  },
  invertemedo: {
    eco: 're',
    mesa: true,
    impede: umMarcado(180),
    faz: situacao => apavora(situacao, umInimigoPerto(situacao.eu, 180), 'Inversão do Medo', false)
  },
  pavoratorm: { eco: 're', mesa: true, impede: pedeComMedo(180), faz: situacao => fereUm(situacao, '4d10', 'psíquico', 'Pavor Atormentador') },
  maoinvisivel: {
    eco: 'ac',
    mesa: true,
    impede: situacao => umMarcado(18)(situacao) || comLevePerfurante(situacao),
    escolhas: comArmas(ehLevePerfurante),
    faz(situacao) {
      golpeComArma(situacao, 'Mão Invisível', { semRevelar: 1, comOportunidades: true });
      avisaNaMesa('🗡 Mão Invisível: o alvo só percebe o dano no fim do próximo turno de quem atacou.');
    }
  },
  laminaveloz: {
    eco: 'bo',
    mesa: true,
    impede: situacao => umMarcado(18)(situacao) || comLevePerfurante(situacao) || (situacaoUsou(situacao.eu, 'laminaveloz') ? 'só uma vez por turno.' : ''),
    escolhas: comArmas(ehLevePerfurante),
    faz(situacao) {
      situacaoMarca(situacao.eu, 'laminaveloz');
      golpeComArma(situacao, 'Lâmina Veloz', furtivoAMais(situacao));
    }
  },
  somenamultidao: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], ['invisivel'], 'Desaparecer na Multidão', {
        ...porUmMinuto(eu),
        atk: 2,
        nt: 'só para os inimigos do outro lado; acaba com qualquer barulho'
      })
  },
  laminafurtiva: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Técnica da Lâmina Furtiva', { ...porUmMinuto(eu), livre: 1, nt: 'reação: Prestidigitação no lugar da CA, e revide' })
  },
  furtovida: { mesa: true, impede: furtivoLivre, faz: furtaVida },
  sentevida: { eco: 'ac', mesa: true, faz: sentirVida },
  drenamistica: {
    mesa: true,
    impede: furtivoLivre,
    faz({ eu, contas }) {
      situacaoMarca(eu, 'furtivo');
      const ef = { src: eu.id, n: 1, q: 'fim', anc: 'alvo', livre: 1, nt: 'perde o espaço de magia mais alto, até o 5º círculo' };
      pedeSalvaguarda({ alvos: [umInimigoPerto(eu, 3).id], at: 'car', cd: cdDoLadino(contas), nome: 'Drenar Energia Mística', cond: [], ef, src: eu.id });
    }
  },
  armadrenada: {
    mesa: true,
    faz({ eu, escolha }) {
      const circulo = Math.max(1, Math.min(5, +escolha || 1));
      pedeCondicoes([eu.id], [], 'Arma drenadora', { ...porUmMinuto(eu), dm: '+' + circulo, nt: 'a arma conta como mágica' });
    }
  },
  usurpaalma: {
    mesa: true,
    impede(situacao) {
      const { pv } = (umInimigoPerto(situacao.eu, 3) && infoDoToken(umInimigoPerto(situacao.eu, 3))) || {};
      return pedeVivo(situacao) || (pv && pv[0] >= 40 ? 'o alvo ainda tem 40 PV ou mais.' : '');
    },
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 3).id],
        at: 'con',
        cd: cdDoLadino(contas),
        nome: USURPAR,
        cond: [],
        ef: { src: eu.id, zera: 1, livre: 1 },
        src: eu.id
      })
  },
  copiahab: {
    mesa: true,
    impede: pedeCopiavel(false),
    escolhas: situacao => habilidadesCopiaveis(situacao, false),
    faz: situacao => copiaHabilidade(situacao, 10, 'pode usar por 1 hora')
  },
  simulaavanc: {
    mesa: true,
    impede: pedeCopiavel(true),
    escolhas: situacao => habilidadesCopiaveis(situacao, true),
    faz: situacao => copiaHabilidade(situacao, 15, 'pode usar uma vez')
  },
  simulamagia: {
    mesa: true,
    faz(situacao) {
      const circulo = Math.max(0, +situacao.escolha || 0);
      const limite = Math.floor(nivelDeLadino(situacao.ficha) / 4);
      if (circulo > limite) return avisaNaMesa('Simular Conjuração: só até o ' + limite + 'º círculo.');
      if (testaPericia(situacao, 'intu', 'Simular Conjuração', { cd: 15 + circulo }).passou)
        pedeCondicoes([situacao.eu.id], [], 'Magia copiada', {
          src: situacao.eu.id,
          n: 600,
          q: 'ini',
          anc: 'src',
          livre: 1,
          nt: 'pode conjurar a magia uma vez'
        });
    }
  },
  usurpacarac: {
    eco: 'ac',
    mesa: true,
    impede: situacao => umMarcado(1.5)(situacao) || (todasAsHabilidades(situacao).length ? '' : 'ela não tem nada que você possa copiar.'),
    escolhas: todasAsHabilidades,
    faz: usurpaCaracteristica
  }
});

/* exported voltaDaUmbra, revideDaLaminaFurtiva, almaRoubada */

const nivelDeLadino = ficha => nivelNaClasse(ficha, 'ladino');
const dadosDoFurtivo = ficha => Math.ceil(nivelDeLadino(ficha) / 2) + 'd6';
/* Sentir Armadilha (gatilhoDispara, mod/mesa/100, e ajusteDaSalvaguarda, mod/mesa/130) */
const senteArmadilha = ficha => !!ficha && doLadino('tesouros', 3)(ficha);
/* arma que conta como mágica por um efeito: Drenar Energia Mística (rolagem de dano, mod/ficha/900) */
const armaDrenouMagia = (ficha, arma) => arma.flag !== 'r' && !!efeitoNoTokenDaFicha(ficha, 'Arma drenadora');
