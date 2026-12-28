/* ---------- World of Warcraft: o que cada botão faz (bloco J) ----------
   Botões e contas em 40-ficha/211; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* ataque mágico feito por um botão: rola contra a CA do alvo e aplica o dano se acertar */
function ataqueDoBotao({ eu, contas }, alvo, { nome, atributo, dano, tipo, bonus = 0 }) {
  const natural = sorteiaFace(20);
  const total = natural + contas.pb + contas.m[atributo] + bonus;
  const { ca } = infoDoToken(alvo);
  const acertou = natural === 20 || (natural !== 1 && (ca == null || total >= ca));
  const rolagem = acertou && dano ? rolaExpressao(dano, natural === 20) : null;
  const resultado = rolagem ? ' sofre ' + rolagem.total + ' de ' + tipo + ' (' + rolagem.det + ')' : acertou ? ': acertou' : ': errou';
  mostraRolagem({ label: nome, total, nat: natural, det: esc('d20 ' + natural + ' · ' + nomeVisto(alvo) + resultado) });
  if (rolagem) aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolagem.total), tipo, nome);
  return acertou;
}

/* ---- Bárbaro ----
   Elementos Furiosos: cada elemento deixa uma marca que aumenta o próximo dano de outro. A soma só entra sozinha entre os três
   (com outra fonte de dano, o mestre soma: o texto fica no efeito) */
const ELEMENTOS_FURIOSOS = {
  gelida: { n: 'Fúria Gélida', faces: 8, tipo: 'frio', marca: ['fogo', '1d10'] },
  lava: { n: 'Explosão de Lava', faces: 4, tipo: 'fogo', marca: ['elétrico', '1d8'] },
  relampago: { n: 'Relâmpago', faces: 6, tipo: 'elétrico', marca: ['frio', '1d6'] }
};
function marcaElementalDe(alvo, tipo) {
  const anterior = Object.values(ELEMENTOS_FURIOSOS).find(e => e.marca[0] === tipo && efeitosDoToken(alvo).some(efeito => efeito.n === 'Marca: ' + e.n));
  return anterior ? '+' + anterior.marca[1] : '';
}
function usaElementoFurioso(situacao) {
  const { eu, ficha, contas, escolha } = situacao;
  const elemento = ELEMENTOS_FURIOSOS[escolha];
  const alvo = umInimigoPerto(eu, 9);
  const dano = dadosDaFuria(ficha) + 'd' + elemento.faces + marcaElementalDe(alvo, elemento.tipo);
  const cd = cdDaClasse(contas, 'con');
  if (escolha === 'gelida') ataqueDoBotao(situacao, alvo, { nome: elemento.n, atributo: 'con', dano, tipo: elemento.tipo });
  else pedeSalvaguarda({ alvos: [alvo.id], at: 'des', cd, nome: elemento.n, dano: { expr: dano, tipo: elemento.tipo, metade: true }, cond: [], src: eu.id });
  sobrecarregaElemento(situacao, alvo, dano); // mod/ficha/222
  const [tipoDepois, dadoDepois] = elemento.marca;
  pedeCondicoes([alvo.id], [], 'Marca: ' + elemento.n, { ...ateMeuProximoTurno(eu, true), nt: 'o próximo dano ' + tipoDepois + ' soma ' + dadoDepois });
}
const PROTETORES = { elétrico: 'Protetor do raio', fogo: 'Protetor do fogo', frio: 'Protetor do gelo' };
function usaProtetor(situacao) {
  const { eu, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 18);
  if (escolha === 'desafio') return pedeCondicoes([alvo.id], [], 'Protetores Espirituais', { ...ateMeuProximoTurno(eu), due: 1 });
  if (escolha === 'lentidao') return pedeCondicoes([alvo.id], [], 'Lentidão', { ...ateMeuProximoTurno(eu), vp: -3 });
  fereUm(situacao, '1d4', escolha, PROTETORES[escolha]);
}

/* ---- Clérigo ---- */
function disparaRaioSagrado(situacao) {
  const { eu, contas } = situacao;
  const [alvo] = marcadosSemMim(eu).filter(token => opostos(token, eu));
  ataqueDoBotao(situacao, alvo, { nome: 'Raio Sagrado', atributo: 'sab', dano: '2d10' + comSinal(contas.m.sab), tipo: 'radiante' });
  // a cura vai para o aliado marcado ou, sem nenhum, para o mais ferido
  const faltando = token => (infoDoToken(token).pv || [0, 0])[1] - (infoDoToken(token).pv || [0, 0])[0];
  const [curado] = aliadosDoBotao(eu, 18).sort((a, b) => faltando(b) - faltando(a));
  if (curado) aplicaDanoDe(eu.id, curado.id, Math.max(1, rolaExpressao('1d10' + comSinal(contas.m.sab)).total), '', 'Raio Sagrado', true);
}
function poeBarreiraLuminosa({ eu, ficha, contas }) {
  const valor = nivelNaClasse(ficha, 'clerigo') + Math.max(0, contas.m.sab);
  const abencoados = aliadosDoBotao(eu, 18);
  abencoados.forEach(token => aplicaDanoDe(eu.id, token.id, valor, 'temp', 'Barreira Luminosa', true));
  pedeCondicoes(idsDos(abencoados), [], 'Barreira Luminosa', { src: eu.id, res: 'todos', nt: 'enquanto tiver os PV temporários' });
}
/* Forma Sombria: +1d6 em magia psíquica ou necrótica; no 17º, Abraço Vampírico (danoDosLivrosNaMagia, mod/ficha/208) */
function danoDaFormaSombria(ficha, doLivro) {
  if (!(ficha.dmgX || {}).sombria || !ehWarcraft('clerigo', 'sombra', 3)(ficha)) return '';
  return tiposDe(doLivro.tipo || '').some(tipo => tipo === 'psíquico' || tipo === 'necrótico') ? '+1d6' : '';
}

/* ---- Ladino: Panache e Golpes Arrojados. [custo em d6, nível, nome] ---- */
const GOLPES_DO_ESPADACHIM = {
  provocar: ['Provocar', 1, 9],
  deslumbrar: ['Deslumbrar', 3, 9],
  revigorar: ['Revigorar', 2, 13],
  aparo: ['Postura de Aparo', 2, 13]
};
const golpesDoNivel = ({ ficha }) =>
  Object.entries(GOLPES_DO_ESPADACHIM)
    .filter(([, golpe]) => nivelNaClasse(ficha, 'ladino') >= golpe[2])
    .map(([id, [nome, custo]]) => [id, nome + ' (−' + custo + 'd6 no Furtivo)']);
function usaGolpeDoEspadachim({ eu, contas, escolha }) {
  const [nome, custo] = GOLPES_DO_ESPADACHIM[escolha];
  const alvos = idsDos(inimigosDoBotao(eu, 9));
  const salvaguarda = dados => pedeSalvaguarda({ alvos, at: 'sab', cd: cdDaClasse(contas, 'des'), nome, src: eu.id, cond: [], ...dados });
  if ((escolha === 'provocar' || escolha === 'deslumbrar') && !alvos.length) return mostraAviso(nome + ': marque (🎯) o alvo a até 9 m.');
  avisaNaMesa('⚔ ' + nome + ': tire ' + custo + 'd6 do Ataque Furtivo.');
  if (escolha === 'provocar') return salvaguarda({ alvos: alvos.slice(0, 1), ef: { src: eu.id, due: 1, n: 1, q: 'fim', anc: 'alvo' } });
  if (escolha === 'deslumbrar') return salvaguarda({ cond: ['enfeiticado'], ef: ateMeuProximoTurno(eu, true) });
  if (escolha === 'aparo') return pedeCondicoes([eu.id], [], nome, { ...ateMeuProximoTurno(eu), ca: rolaExpressao('1d6').total });
  const [aliado] = aliadosDoBotao(eu, 9).filter(token => token.id !== eu.id);
  pedeCondicoes([(aliado || eu).id], [], nome, { src: eu.id, da: '+1d6', ds: '+1d6', n: 1, q: 'fim', anc: 'alvo' });
}

/* ---- Monge: Cerveja Mística ---- */
const TIPOS_DO_ESPIRITO_CELESTE = ['frio', 'necrótico', 'psíquico', 'radiante'];
const paresDoEspiritoCeleste = TIPOS_DO_ESPIRITO_CELESTE.flatMap((a, i) => TIPOS_DO_ESPIRITO_CELESTE.slice(i + 1).map(b => a + ' e ' + b));
function bebeCerveja({ eu, ficha, contas, escolha }) {
  if (escolha !== 'canela') return pedeCondicoes([eu.id], [], 'Espírito Celeste', { src: eu.id, res: escolha, n: 600, q: 'ini', anc: 'src' });
  const alvos = idsDos(marcadosSemMim(eu));
  if (!alvos.length) return mostraAviso('Dragão de Canela: marque (🎯) quem está no cone de 9 m.');
  pedeSalvaguarda({
    alvos,
    at: 'des',
    cd: cdDaClasse(contas, 'sab'),
    nome: 'Dragão de Canela',
    dano: { expr: dadoArtesMarciais(ficha).replace(/^\d*/, '4'), tipo: 'fogo', metade: true },
    cond: ['envenenado'],
    src: eu.id,
    ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo' }
  });
}

/* ---- Paladino da Lâmina de Ébano ---- */
function soltaEspiralDaMorte({ eu, ficha, contas, escolha }) {
  const alvo = umInimigoPerto(eu, 18);
  pedeSalvaguarda({
    alvos: [alvo.id],
    at: 'con',
    cd: cdDaClasse(contas, 'car'),
    nome: 'Espiral da Morte',
    dano: { expr: escolha + 'd8', tipo: 'necrótico', metade: true },
    cond: [],
    src: eu.id
  });
  // Espiral da Morte Aprimorada (14º): + CAR, passe ou não
  if (nivelNaClasse(ficha, 'paladino') >= 14) aplicaDanoDe(eu.id, alvo.id, Math.max(1, contas.m.car), 'necrótico', 'Espiral da Morte');
}
function usaPoderRunico({ eu, escolha }) {
  const alvo = umInimigoPerto(eu, 18);
  if (escolha === 'profana') return pedeCondicoes([alvo.id], [], 'Runa Profana', { ...porUmMinuto(eu), ds: '-1d6', uds: 1 });
  const atingidos = [...MAPA.toks.values()].filter(token => opostos(token, eu) && estaDePe(token) && metrosEntre(alvo, token) <= 3.1);
  const { total } = rolaExpressao('2d6');
  atingidos.forEach(token => aplicaDanoDe(eu.id, token.id, total, 'frio', 'Runa do Gelo'));
  avisaNaMesa('❄ Runa do Gelo: ' + total + ' de frio em ' + esc(nomesDosTokens(atingidos)) + '.');
}

/* ---- Cambalear e Balançar: cada dano recebido guarda 1d6 (danoNosPv, mod/mesa/131) ---- */
function guardaReacaoAdiada(ficha, contas, dano) {
  if (dano > 0 && cambaleia(ficha, contas)) ficha.adiada = (+ficha.adiada || 0) + 1;
}
/* sai direto dos PV: se passasse pelo dano comum, a própria reserva seria reduzida e guardaria outro dado */
function sofreReacaoAdiada({ ficha }) {
  const rolagem = rolaExpressao(ficha.adiada + 'd6');
  mudaFicha(f => {
    const dosTemporarios = Math.min(+f.pv.temp || 0, rolagem.total);
    f.pv.temp = (+f.pv.temp || 0) - dosTemporarios;
    f.pv.atual = Math.max(0, (+f.pv.atual || 0) - (rolagem.total - dosTemporarios));
    delete f.adiada;
  });
  mostraRolagem({ label: 'Reação Adiada', total: '−' + rolagem.total, det: esc(rolagem.det + ' de energia' + (ficha.conc ? ' · teste a concentração' : '')) });
}

Object.assign(PASSOS_DOS_LIVROS, {
  protetores: {
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => [
      ['desafio', 'Desvantagem para atacar outros'],
      ['lentidao', 'Lentidão (−3 m)'],
      ['elétrico', '1d4 elétrico'],
      ['fogo', '1d4 de fogo'],
      ['frio', '1d4 de frio']
    ],
    faz: usaProtetor
  },
  elementosfur: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    escolhas: ({ ficha }) => Object.entries(ELEMENTOS_FURIOSOS).map(([id, e]) => [id, e.n + ' (' + dadosDaFuria(ficha) + 'd' + e.faces + ' ' + e.tipo + ')']),
    faz: usaElementoFurioso
  },
  raiosagrado: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (marcadosSemMim(eu).some(token => opostos(token, eu)) ? '' : 'marque (🎯) um inimigo.'),
    faz: disparaRaioSagrado
  },
  barreiralum: { eco: 'bo', mesa: true, faz: poeBarreiraLuminosa },
  formasombria: {
    eco: 'bo',
    faz({ eu }) {
      ligaNaFicha('sombria', true);
      if (eu) pedeCondicoes([eu.id], [], 'Forma Sombria', { ...porUmMinuto(eu), livre: 1 });
    }
  },
  fimsombria: {
    faz({ eu }) {
      ligaNaFicha('sombria', false);
      encerraEfeito(eu, 'Forma Sombria');
    }
  },
  praga: {
    mesa: true,
    impede: umMarcado(9),
    faz: situacao => recebeDoLivro(situacao, fereUm(situacao, '1d10', 'necrótico', 'Praga Devoradora'), 'Praga Devoradora')
  },
  golpeswow: { mesa: true, escolhas: golpesDoNivel, faz: usaGolpeDoEspadachim },
  cerveja: {
    mesa: true,
    escolhas: () => [['canela', 'Dragão de Canela'], ...paresDoEspiritoCeleste.map(par => [par, 'Espírito Celeste: ' + par])],
    faz: bebeCerveja
  },
  espiralmorte: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(18),
    escolhas: ({ ficha, contas, recurso }) =>
      Array.from({ length: Math.min(Math.max(1, contas.m.car), usosQueSobram(ficha, recurso)) }, (_, i) => [String(i + 1), i + 1 + 'd8']),
    custo: ({ escolha }) => +escolha,
    faz: soltaEspiralDaMorte
  },
  poderrunico: {
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => [
      ['gelo', 'Gelo'],
      ['profana', 'Profana']
    ],
    faz: usaPoderRunico
  },
  maestriagelo: {
    mesa: true,
    impede: ({ eu }) => (marcadosSemMim(eu).length ? '' : 'marque (🎯) quem está no cone de 9 m.'),
    area: { f: 'cone', m: 9, lab: 'Cone de 9 m' },
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: idsDos(marcadosSemMim(eu)),
        at: 'des',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Runa do Gelo',
        dano: { expr: '8d6', tipo: 'frio', metade: true },
        cond: [],
        src: eu.id
      })
  },
  sinalizador: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length === 1 ? '' : 'marque (🎯) um aliado a até 18 m.'),
    faz: ({ eu }) =>
      pedeCondicoes([aliadosMarcados(eu, 18)[0].id], [], 'Sinalizador de Luz', {
        ...porUmMinuto(eu),
        livre: 1,
        nt: 'recupera metade do que ' + nomeVisto(eu) + ' curar em outros'
      })
  },
  clivar: {
    mesa: true,
    impede: semInimigos(3),
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 3)),
        at: 'des',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Clivar Almas',
        dano: { expr: (nivelNaClasse(ficha, 'patrulheiro') >= 15 ? 2 : 1) + 'd12' + comSinal(contas.m.sab), tipo: 'psíquico', metade: false },
        cond: [],
        src: eu.id
      });
      recebeDoLivro(situacao, Math.max(1, contas.m.sab), 'Clivar Almas');
    }
  },
  adiada: { faz: sofreReacaoAdiada },
  adiadamenos: {
    eco: 'bo',
    faz: ({ contas }) =>
      mudaFicha(ficha => {
        ficha.adiada = Math.max(0, (+ficha.adiada || 0) - Math.max(1, contas.m.sab));
      })
  }
});

/* Cambalear e Balançar (talento): tira DES do dano e guarda 1d6 em ficha.adiada para o fim do turno (danoQuePassa, mod/mesa/131) */
const cambaleia = (ficha, contas) => ((ficha.tl || []).some(t => t.k === 'wg_cambalear') ? Math.max(1, contas.m.des) : 0);
