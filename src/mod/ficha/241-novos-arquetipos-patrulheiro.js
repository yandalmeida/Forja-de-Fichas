/* ================= NOVOS ARQUÉTIPOS: PATRULHEIRO =================
   O que os botões de 40-ficha/241 fazem, as vantagens nos ataques e o que vem com cada acerto. */
const cdDoPatrulheiro = (contas, atributo = 'sab') => cdDaClasse(contas, atributo);
const alternaNaFicha =
  chave =>
  ({ ficha }) =>
    ligaNaFicha(chave, !(ficha.dmgX || {})[chave]);

/* ---- ganchos do combate ---- */
/* Disparada, Desengajar e Esconder com a ação bônus (caRapida, mod/mesa/060) */
function patrulheiroRapido(ficha, token, acao) {
  if (acao === 'dash' && noGrito(ficha)) return true;
  if (acao === 'esc') return doPatrulheiro('floresta', 7)(ficha) && emTerrenoFavorito(ficha) && situacaoUsou(token, 'tirodelonge');
  return doPatrulheiro('batedor', 7)(ficha) && ['', 'l'].includes(calcula(ficha).armT);
}
/* mordida e garras do Grito: quantos ataques a ação dá (ataquesPorAcao, mod/mesa/050) */
const ataquesDoGrito = ficha => (!noGrito(ficha) ? 0 : nivelDePatrulheiro(ficha) >= 5 ? 4 : 3);
/* Visão Aguçada: o arco alcança o dobro (alcanceDoGolpe, mod/ficha/221) */
const alcanceDoPatrulheiro = (ficha, arma, alcance) =>
  alcance.r && ehArco(arma) && doPatrulheiro('floresta', 3)(ficha) ? { ...alcance, r: alcance.r.map(metros => metros * 2) } : alcance;

const BUSCAR_E_ABATER = 'Buscar e Abater';
const LIDER_DE_CACADA = 'Líder de Caçada';
const NA_MIRA_DA_BESTA = 'Na mira da besta';
/* vantagens e bônus de ataque (vantagemNoAtaque, mod/mesa/060) */
function vantagemDosPatrulheiros(atacante, alvo, conta) {
  if (!atacante || !alvo) return;
  const noAlvo = (nome, serve) => efeitosDoToken(alvo).some(efeito => efeito.n === nome && serve(efeito));
  const { compSrc: dono } = atacante.dados || {};
  if (dono && noAlvo(NA_MIRA_DA_BESTA, efeito => efeito.src === dono)) conta.v.push('Companheiro de Caça');
  const liderado = efeito => efeito.src !== atacante.id && MAPA.toks.has(efeito.src) && !opostos(MAPA.toks.get(efeito.src), atacante);
  if (noAlvo(LIDER_DE_CACADA, liderado)) conta.v.push(LIDER_DE_CACADA);
  const { f: ficha } = infoDoToken(atacante);
  if (!ficha || ehCpr(ficha) || !nivelDePatrulheiro(ficha)) return;
  if (noAlvo(BUSCAR_E_ABATER, efeito => efeito.src === atacante.id)) conta.dd.push([String(Math.max(1, calcula(ficha).m.sab)), BUSCAR_E_ABATER]);
  if (!ehAVezDoToken(atacante)) return;
  if (doPatrulheiro('flagelo', 7)(ficha) && ehInimigoFavorito(ficha, alvo) && !situacaoUsou(atacante, 'miranofavorito')) conta.v.push('Caçador de Inimigos');
  if (noTerritorioDeCaca(ficha) && !situacaoUsou(atacante, 'primeiroataque')) conta.v.push('Território de Caça');
}
const gastaFlechaPerfeita = arma => {
  if (!/\(flecha perfeita\)$/.test(arma.nome || '')) return;
  mudaFicha(ficha => {
    ficha.flechasPerf = Math.max(0, (+ficha.flechasPerf || 0) - 1);
  });
};
/* depois de cada ataque com arma (anotaAtaqueDoPatrulheiro, 40-ficha/241) */
function ataqueDoPatrulheiro({ ficha, eu, extra, alvos }, acertos) {
  const errou = !acertos.length;
  const [alvo] = alvos;
  const arma = extra.sitW || {};
  if (alvo) COMBATE.atacou = { turno: situacaoTurno(), eu: eu.id, alvo: alvo.id }; // Destruidor de Hordas (255)
  if (noTerritorioDeCaca(ficha)) situacaoMarca(eu, 'primeiroataque');
  // os dois extras são do primeiro ataque: se ele errou, o seguinte não ganha
  if (errou && doPatrulheiro('batedor', 3)(ficha) && andouSeisMetros(eu)) situacaoMarca(eu, 'escaramuca');
  if (alvo && ehInimigoFavorito(ficha, alvo) && !situacaoUsou(eu, 'miranofavorito')) {
    situacaoMarca(eu, 'miranofavorito');
    if (errou) situacaoMarca(eu, 'cacainimigo');
  }
  if (alvo && /^arco/i.test((extra.alc || {}).base || '') && metrosEntre(eu, alvo) > 18) situacaoMarca(eu, 'tirodelonge');
  gastaFlechaPerfeita(arma);
  const buscava = COMBATE.buscando;
  COMBATE.buscando = false;
  if (errou) return;
  if (doPatrulheiro('feras', 15)(ficha))
    pedeCondicoes(acertos, [], NA_MIRA_DA_BESTA, { ...ateOFimDesteTurno(eu), livre: 1, nt: 'a besta tem vantagem contra ele' });
  if (buscava) pedeCondicoes(acertos, [], BUSCAR_E_ABATER, { ...porUmMinuto(eu), livre: 1, nt: 'o rastreador soma SAB nos ataques contra ele' });
  if (comEfeito(eu, 'Bote Dilacerador') && ARMAS_DO_GRITO.test(arma.nome || '')) {
    const pedido = { alvos: acertos, at: 'for', cd: cdDoPatrulheiro(calcula(ficha), 'for'), nome: 'Bote Dilacerador', cond: ['caido'], src: eu.id };
    setTimeout(() => pedeSalvaguarda(pedido), 600);
  }
}
/* Território de Caça e Grito Primitivo (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) */
function vantagemDoGuardiao(ficha, atributo, condicoes) {
  if (!ficha) return '';
  if (['for', 'des'].includes(atributo) && noTerritorioDeCaca(ficha)) return 'Território de Caça';
  return condicoes.includes('amedrontado') && (ficha.dmgX || {}).grito && noGrito(ficha) ? GRITO_PRIMITIVO : '';
}

/* ---- Arqueiro da Floresta Alta ---- */
function testaEntalhe({ ficha, contas }, rotulo, cd) {
  const treino = (ficha.ferr || {}).entalhador ? ferramentaBonus(ficha, contas, 'entalhador') - contas.m.des : contas.pb;
  const bonus = contas.m.des + Math.max(contas.pb, treino);
  const natural = sorteiaFace(20);
  const total = natural + bonus;
  const quantas = total >= cd ? rolaExpressao('2d10').total : 0;
  const resultado = quantas ? quantas + ' flechas' : 'não conseguiu';
  mostraRolagem({ label: rotulo, total, nat: natural, det: esc('d20 ' + natural + ' ' + comSinal(bonus) + ' contra CD ' + cd + ': ' + resultado) });
  return quantas;
}
function guardaFlechas(quantas) {
  mudaFicha(ficha => {
    ficha.itens = ficha.itens || [];
    const flechas = ficha.itens.find(item => /^flechas?$/i.test(item.n || ''));
    if (flechas) flechas.q = (+flechas.q || 0) + quantas;
    else ficha.itens.push({ n: 'Flechas', q: quantas, kg: 0.025, mid: uid() });
  });
}
function atiraComMisericordia(situacao) {
  const { eu, contas } = situacao;
  const nome = 'Tiro de Misericórdia';
  const alvo = umInimigoPerto(eu, 360);
  const [pv, maximo] = infoDoToken(alvo).pv || [0, 0];
  const arma = armaEscolhida(situacao);
  gastaFlechaPerfeita(arma);
  if (!golpeDeArma(situacao, alvo, arma, nome) || pv >= maximo / 2) return;
  const dano = { expr: '10d8', tipo: 'perfurante', metade: true };
  setTimeout(() => pedeSalvaguarda({ alvos: [alvo.id], at: 'con', cd: cdDoPatrulheiro(contas), nome, dano, cond: [], src: eu.id }), 600);
}

/* ---- Flagelo dos Inimigos ---- */
const DADOS_DO_INIMIGO = {
  ca: ['Classe de Armadura', m => m.ca],
  pv: ['Pontos de vida atuais', (m, token) => (infoDoToken(token).pv || [m.pv])[0]],
  desl: ['Deslocamentos', m => m.desl],
  fisico: ['Atributos físicos', m => ['for', 'des', 'con'].map(a => a.toUpperCase() + ' ' + (m.at || {})[a]).join(', ')],
  defesas: ['Resistências e imunidades', m => [m.res, m.imu, m.imuC].filter(Boolean).join('; ') || 'nenhuma'],
  sentidos: ['Sentidos', m => m.sent || 'nenhum especial'],
  traco: ['Um traço especial', m => ((m.tr || [])[0] ? m.tr[0].n + ': ' + m.tr[0].t : 'nenhum')],
  acao: ['Uma ação de combate', m => ((m.ac || [])[0] ? m.ac[0].n + ' ' + (m.ac[0].dano || '') + ' ' + (m.ac[0].t || '') : 'nenhuma')]
};
/* o alvo e quantos dados ainda dá para ver ficam em COMBATE.estudo */
function estudaInimigo(situacao) {
  const alvo = umInimigoPerto(situacao.eu, 180);
  const monstro = (infoDoToken(alvo) || {}).mon || {};
  const cd = 5 + Math.floor(ndEmNumero(monstro.nd));
  const { total, passou } = testaPericia(situacao, 'perc', 'Estudar Inimigo', { cd });
  if (!passou) return;
  COMBATE.estudo = { alvo: alvo.id, faltam: total >= cd + 5 ? 2 : 1 };
  abreEstudo();
}
function abreEstudo(resposta = '') {
  const { alvo, faltam } = COMBATE.estudo;
  const botoes = Object.entries(DADOS_DO_INIMIGO).map(([chave, [nome]]) => `<button class="btn" data-a="estudavejo" data-v="${chave}">${nome}</button>`);
  abreJanela(
    `<h3>Estudar ${esc(nomeVisto(MAPA.toks.get(alvo)))}</h3>${resposta}` +
      (faltam ? `<p class="mute">Escolha o que descobrir (${faltam}):</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>` : '')
  );
}
Object.assign(act, {
  estudavejo(botao) {
    const estudo = COMBATE.estudo;
    const token = estudo && estudo.faltam > 0 && MAPA.toks.get(estudo.alvo);
    if (!token) return;
    estudo.faltam--;
    const [nome, valor] = DADOS_DO_INIMIGO[botao.dataset.v];
    abreEstudo(`<p><b>${nome}:</b> ${esc(String(valor(infoDoToken(token).mon || {}, token) ?? '?'))}</p>`);
  }
});
function escolheInimigoFavorito({ ficha, escolha }) {
  const atuais = ficha.inimFav || [];
  mudaFicha(dados => {
    dados.inimFav = atuais.includes(escolha) ? atuais.filter(tipo => tipo !== escolha) : [...atuais, escolha].slice(-quantosInimigosFavoritos(ficha));
  });
}

/* ---- Guardião Selvagem ---- */
function daOGrito({ eu }) {
  ligaNaFicha('grito', true);
  if (eu) pedeCondicoes([eu.id], [], GRITO_PRIMITIVO, { ...porUmMinuto(eu), livre: 1, nt: 'mordida, garras e vantagem contra medo; sem concentração' });
  mudaFicha(ficha => {
    if (ficha.conc) ficha.conc = '';
  });
}

/* ---- Mestre das Bestas ---- */
const bestasDaPatrulha = ({ ficha }) => {
  const nivel = nivelDePatrulheiro(ficha);
  return criaturasAte(['Besta'], nivel >= 13 ? 1 : nivel >= 9 ? 0.5 : 0.25, nivel >= 13 ? 'Grande' : 'Médio');
};
const minhaBesta = eu => [...MAPA.toks.values()].find(token => (token.dados || {}).compSrc === eu.id && podeMexerNoToken(token));
/* CA, ataque e dano somam a proficiência; no 7º, dois ataques, se ela não tiver Ataques Múltiplos */
function bestaTreinada({ ficha, contas, escolha }) {
  const besta = clone(SRDMON.find(({ id }) => id === escolha));
  const nivel = nivelDePatrulheiro(ficha);
  const { pb } = contas;
  const soma = golpe => (golpe.dano && golpe.atk !== '' && golpe.atk != null ? { ...golpe, atk: +golpe.atk + pb, dano: golpe.dano + '+' + pb } : golpe);
  const temMultiplos = [...(besta.tr || []), ...(besta.ac || [])].some(({ n }) => /^ataques m[úu]ltiplos/i.test(n || ''));
  const furia = nivel >= 7 && !temMultiplos ? [{ n: 'Ataques Múltiplos', t: 'Faz dois ataques (Fúria Bestial).' }] : [];
  return { ...besta, ca: +besta.ca + pb, pv: Math.max(+besta.pv || 1, 4 * nivel), ac: (besta.ac || []).map(soma), tr: [...(besta.tr || []), ...furia] };
}
function trazABesta(situacao) {
  const { eu, ficha } = situacao;
  const besta = bestaTreinada(situacao);
  const velha = minhaBesta(eu);
  const dados = { compDe: ficha.id, compSrc: eu.id };
  if (velha) salvaDadosDoToken(velha, { ...dados, mon: besta, hp: besta.pv, max: besta.pv, ca: besta.ca, temp: 0, cond: [], efs: [] });
  else poeVariasCriaturas(eu, besta, 1, ' de ' + (ficha.nome || '?'), dados);
  avisaNaMesa('🐾 ' + esc(besta.nome) + ' anda com você: CA ' + besta.ca + ', ' + besta.pv + ' PV.');
}
const semBesta = ({ eu }) => (minhaBesta(eu) ? '' : 'chame a sua besta primeiro.');

/* ---- Rastreador Urbano ---- */
const estaSendoCacado = (eu, alvo) => !!alvo && efeitosDoToken(alvo).some(efeito => efeito.n === BUSCAR_E_ABATER && efeito.src === eu.id);
function lideraACacada(situacao) {
  const { eu, contas, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 180);
  if (escolha === 'aliados')
    return pedeCondicoes([alvo.id], [], LIDER_DE_CACADA, { ...ateMeuProximoTurno(eu), livre: 1, nt: 'os aliados do rastreador têm vantagem contra ele' });
  const arma = situacao.ficha.armas[+escolha];
  const { hit } = contaDoAtaque(situacao.ficha, arma, contas);
  // só interessa se acertou: o bônus da arma entra no lugar de proficiência e atributo
  if (!ataqueDoBotao(situacao, alvo, { nome: 'Golpe que cansa', atributo: 'des', bonus: hit - contas.pb - contas.m.des })) return;
  pedeSalvaguarda({
    alvos: [alvo.id],
    at: 'con',
    cd: cdDoPatrulheiro(contas, 'des'),
    nome: LIDER_DE_CACADA,
    cond: [],
    ef: { src: eu.id, exa: 1, livre: 1 },
    src: eu.id
  });
}

const espacosDesde = circulo => situacao => espacosDeMagia(situacao).filter(([livre]) => +livre >= circulo);
Object.assign(PASSOS_DOS_LIVROS, {
  terrenofav: { faz: alternaNaFicha('terrenofav') },
  nacidade: { faz: alternaNaFicha('nacidade') },
  entalhaflecha: {
    faz(situacao) {
      const quantas = testaEntalhe(situacao, 'Entalhar flechas', 15);
      if (quantas) guardaFlechas(quantas);
    }
  },
  flechaperfeita: {
    faz(situacao) {
      const quantas = testaEntalhe(situacao, 'Flechas Perfeitas', 20);
      if (quantas)
        mudaFicha(ficha => {
          ficha.flechasPerf = (+ficha.flechasPerf || 0) + quantas;
        });
    }
  },
  tiromisericord: {
    eco: 'ac',
    mesa: true,
    impede: situacao => umMarcado(360)(situacao) || pedeArma(ehArco, 'um arco')(situacao),
    escolhas: comArmas(ehArco),
    faz: atiraComMisericordia
  },
  inimigofav: {
    escolhas: ({ ficha }) => INIMIGOS_FAVORITOS.map(tipo => [tipo, ((ficha.inimFav || []).includes(tipo) ? '✓ ' : '') + tipo]),
    faz: escolheInimigoFavorito
  },
  estudainimigo: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu, ficha }) => (ehInimigoFavorito(ficha, umInimigoPerto(eu, 180)) ? '' : 'marque (🎯) um inimigo favorito seu.'),
    faz: estudaInimigo
  },
  inimizadeimed: {
    eco: 'ac',
    mesa: true,
    impede: situacao => (espacosDesde(4)(situacao).length ? '' : 'precisa de um espaço livre de 4º círculo ou maior.'),
    escolhas: situacao =>
      espacosDesde(4)(situacao).flatMap(([circulo, nome]) =>
        INIMIGOS_FAVORITOS.filter(tipo => !(situacao.ficha.inimFav || []).includes(tipo)).map(tipo => [circulo + ':' + tipo, tipo + ' · ' + nome])
      ),
    faz({ eu, escolha }) {
      const [circulo, tipo] = escolha.split(':');
      gastaEspacoDe(+circulo);
      pedeCondicoes([eu.id], [], 'Inimizade Imediata', { src: eu.id, n: +circulo >= 5 ? 4800 : 600, q: 'ini', anc: 'src', livre: 1, nt: tipo });
    }
  },
  gritoprim: { eco: 'bo', faz: daOGrito },
  fimdogrito: {
    faz({ eu }) {
      ligaNaFicha('grito', false);
      if (eu) tiraEfeitoPeloNome(eu, GRITO_PRIMITIVO);
    }
  },
  botedilacera: {
    mesa: true,
    impede: ({ eu }) => (!iniciativaLigada() || (economiaDe(eu).bo && andouSeisMetros(eu)) ? '' : 'use a Disparada com a ação bônus e corra 6 m antes.'),
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Bote Dilacerador', { ...ateOFimDesteTurno(eu), livre: 1, nt: '+1d8 por mordida ou garra; FOR ou cai' })
  },
  chamabesta: { mesa: true, escolhas: bestasDaPatrulha, faz: trazABesta },
  mandabesta: { mesa: true, impede: semBesta, faz: () => window.companheiroComanda() },
  forcabesta: {
    eco: 'ac',
    mesa: true,
    impede: situacao => semBesta(situacao) || (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      gastaEspacoDe(+escolha);
      pedeCondicoes([minhaBesta(eu).id], [], 'Compartilhar Magias', { ...ateOFimDesteTurno(eu), dm: '+' + escolha + 'd6' });
    }
  },
  buscaabater: {
    mesa: true,
    impede(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 360);
      if (!alvo) return umMarcado(360)(situacao);
      if (iniciativaLigada() && !surpresaDe(alvo) && !(regraDe(alvo) !== '2014' && aindaNaoTeveAVez(alvo))) return 'o alvo não está surpreso.';
      return espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.';
    },
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      gastaEspacoDe(+escolha);
      COMBATE.buscando = true;
      pedeCondicoes([eu.id], [], BUSCAR_E_ABATER, { ...ateOFimDesteTurno(eu), uma: 1, livre: 1, dadosMg: escolha + 'd10' });
    }
  },
  lidercacada: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (estaSendoCacado(eu, umInimigoPerto(eu, 180)) ? '' : 'marque (🎯) quem está sob o seu Buscar e Abater.'),
    escolhas: ({ ficha }) => [
      ['aliados', 'Vantagem para os aliados'],
      ...armasPara(ficha, () => true).map(([posicao, nome]) => [posicao, 'Cansar com ' + nome])
    ],
    faz: lideraACacada
  }
});

/* exported patrulheiroRapido, ataquesDoGrito, alcanceDoPatrulheiro, vantagemDosPatrulheiros, ataqueDoPatrulheiro, vantagemDoGuardiao */

/* ---- Flagelo: ficha.inimFav guarda os tipos; os da classe (2014) e os da subclasse contam juntos ---- */
const INIMIGOS_FAVORITOS = [
  ...['Aberração', 'Besta', 'Celestial', 'Constructo', 'Corruptor', 'Dragão', 'Elemental', 'Fada', 'Gigante', 'Humanoide', 'Limo'],
  ...['Monstruosidade', 'Morto-vivo', 'Planta']
];
const quantosInimigosFavoritos = ficha => {
  const nivel = nivelDePatrulheiro(ficha);
  const daClasse = ficha.sis === '2014' ? 1 + (nivel >= 6 ? 1 : 0) + (nivel >= 14 ? 1 : 0) : 0;
  return daClasse + (doPatrulheiro('flagelo', 3)(ficha) ? 1 + (nivel >= 10 ? 1 : 0) : 0);
};
