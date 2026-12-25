/* ---------- Subclasses de 2014 (PHB, Xanathar e Tasha): Guerreiro, Ladino, Mago, Monge, Paladino e Patrulheiro ----------
   Bloco B da seção 2 do levantamento (docs/frentes/automacao-dnd-levantamento.md). Cada função diz onde é chamada.
   As subclasses de livros diferentes podem ter a mesma chave depois de subclasseDe tirar o prefixo (o Cavaleiro do Xanathar
   e o Cavaleiro Arcano são 'cavaleiro'; o Espadachim do Xanathar e o de Warcraft são 'espadachim'), então aqui a chave crua
   (f.classes[].sk) é conferida com o prefixo do livro. */

/* ================= Disparo Arcano (Arqueiro Arcano, 3º) =================
   O acerto com arco já foi rolado; o botão aplica a opção no alvo marcado (🎯). CD 8 + INT + proficiência; dados dobram no 18º. */
const DISPAROS_ARCANOS = {
  banir: { n: 'Flecha Banidora', at: 'car', cond: ['incapacitado'], ef: { vel0: 1, n: 1, q: 'fim', anc: 'alvo' }, dano18: ['2d6', 'energia'] },
  seduzir: { n: 'Flecha Sedutora', dano: ['2d6', 'psíquico'], at: 'sab', cond: ['enfeiticado'], ef: { n: 1, q: 'ini', anc: 'src' } },
  explosiva: { n: 'Flecha Explosiva', dano: ['2d6', 'energia'], area: 3 },
  debil: { n: 'Flecha Debilitante', dano: ['2d6', 'necrótico'], at: 'con', cond: [], ef: { n: 1, q: 'ini', anc: 'src' } },
  agarr: { n: 'Flecha Agarradora', dano: ['2d6', 'veneno'], ef: { vp: -3, n: 10, q: 'ini', anc: 'src' } },
  perfur: { n: 'Flecha Perfurante', at: 'des', tiro: 'perfurante', meio: true },
  busca: { n: 'Flecha Buscadora', at: 'des', tiro: 'energia', meio: true },
  sombria: { n: 'Flecha Sombria', dano: ['2d6', 'psíquico'], at: 'sab', cond: ['cego'], ef: { n: 1, q: 'ini', anc: 'src' } }
};
const dobraDados = expressao => expressao.replace(/^(\d+)d/, (_, n) => 2 * n + 'd');

function disparoArcanoJanela() {
  const ficha = fichaAberta();
  const conhecidos = ((ficha && ficha.esc) || {}).tiros || [];
  const opcoes = Object.entries(DISPAROS_ARCANOS).filter(([k]) => !conhecidos.length || conhecidos.includes(k));
  abreJanela(
    '<h3>Disparo Arcano</h3><p class="mute" style="margin:0 0 10px">Depois de acertar com o arco, marque (🎯) o alvo e escolha.</p>' +
      '<div style="display:grid;gap:8px">' +
      opcoes.map(([k, d]) => `<button class="btn" data-a="disparoarc" data-v="${k}">${esc(d.n)}</button>`).join('') +
      '</div>'
  );
}

function disparoArcano(chave) {
  const ficha = fichaAberta();
  const disparo = DISPAROS_ARCANOS[chave];
  if (!ficha || !disparo || !temSub14(ficha, 'guerreiro', 'xge', 'arqueiro', 3)) return;
  const contas = calcula(ficha);
  const recurso = recursoDaSub14(ficha, contas, 'Disparo Arcano');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Disparo Arcano (voltam no descanso curto).');
  fechaJanela();
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? inimigosMarcados(eu) : [];
  if (eu && !alvos.length) return mostraAviso('Disparo Arcano: marque (🎯) o alvo da flecha.');
  gastaRecurso(recurso.id);
  const aprimorado = nivelNaClasse(ficha, 'guerreiro') >= 18;
  const cd = 8 + contas.pb + contas.m.int;
  const dano = disparo.dano ? [aprimorado ? dobraDados(disparo.dano[0]) : disparo.dano[0], disparo.dano[1]] : aprimorado && disparo.dano18;
  if (!eu) return mostraAviso(disparo.n + ': CD ' + cd + (dano ? ' · ' + dano[0] + ' ' + dano[1] : '') + '. Aplique no alvo.');
  if (disparo.tiro) return disparoSemRolagem(ficha, contas, disparo, eu, alvos, cd, aprimorado);
  const atingidos = disparo.area ? tokensPerto(alvos[0], disparo.area) : alvos.slice(0, 1);
  if (dano) {
    const rolagem = rolaExpressao(dano[0]);
    atingidos.forEach(t => aplicaDanoDe(eu.id, t.id, rolagem.total, dano[1], disparo.n));
  }
  if (disparo.at)
    pedeSalvaguarda({ alvos: [alvos[0].id], at: disparo.at, cd, nome: disparo.n, cond: disparo.cond || [], src: eu.id, ef: { src: eu.id, ...disparo.ef } });
  else if (disparo.ef) pedeCondicoes([alvos[0].id], [], disparo.n, { src: eu.id, ...disparo.ef });
  avisaNaMesa('⚔ ' + esc(ficha.nome || 'Arqueiro') + ' usa ' + disparo.n + (dano ? ' (' + dano[0] + ' ' + dano[1] + ')' : '') + '.');
}

/* criaturas a até `metros` de um token (ele incluído) */
const tokensPerto = (centro, metros) => [...MAPA.toks.values()].filter(t => t.id === centro.id || metrosEntre(centro, t) <= metros + 0.01);

/* Perfurante e Buscadora: sem rolagem de ataque; DES contra o dano da flecha + 1d6 (2d6 no 18º), metade se passar */
function disparoSemRolagem(ficha, contas, disparo, eu, alvos, cd, aprimorado) {
  const arco = (ficha.armas || []).find(w => w.ativa !== false && /arco/i.test(w.nome || '')) || { dado: '1d8' };
  const expr = arco.dado + '+' + (aprimorado ? '2d6' : '1d6') + comSinal(contas.m.des);
  pedeSalvaguarda({ alvos: alvos.map(t => t.id), at: 'des', cd, nome: disparo.n, dano: { expr, tipo: disparo.tiro, metade: true }, cond: [], src: eu.id });
}

/* ================= Poder Gigante e runas (Cavaleiro Rúnico) ================= */
function poderGigante(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'guerreiro', 'tce', 'runico', 3)) return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), gigante: false }));
    if (eu) tiraEfeitoPeloNome(eu, 'Poder Gigante');
    return mostraAviso('Poder Gigante encerrado.');
  }
  const recurso = recursoDaSub14(ficha, calcula(ficha), 'Poder Gigante');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Poder Gigante.');
  const faz = () => {
    gastaRecurso(recurso.id);
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), gigante: true }));
    if (eu) pedeCondicoes([eu.id], [], 'Poder Gigante', { src: eu.id, tp: 'for', n: 10, q: 'ini', anc: 'src' });
    const enorme = nivelNaClasse(ficha, 'guerreiro') >= 18 ? ' (ou Enorme, com +1,5 m de alcance)' : '';
    mostraAviso('Poder Gigante: Grande' + enorme + ' por 1 minuto, vantagem em FOR e +dano 1×/turno (entra no dano da arma).');
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

function tiraEfeitoPeloNome(token, nome) {
  const ids = efeitosDoToken(token)
    .filter(e => e.n === nome)
    .map(e => e.id);
  if (ids.length) tiraEfeito(token.id, ids);
}

/* runas que dá para invocar com um toque: Fogo (no alvo acertado), Pedra (alvo marcado), Colina e Gelo (em você) */
function invocaRuna(runa) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'guerreiro', 'tce', 'runico', 3)) return;
  const contas = calcula(ficha);
  const nome = { fogo: 'Runa do Fogo', pedra: 'Runa da Pedra', colina: 'Runa da Colina', gelo: 'Runa do Gelo' }[runa];
  const recurso = recursoDaSub14(ficha, contas, nome);
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso(nome + ' já foi invocada (volta no descanso curto).');
  const cd = 8 + contas.pb + contas.m.con;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if ((runa === 'fogo' || runa === 'pedra') && eu && !alvo) return mostraAviso(nome + ': marque (🎯) o alvo.');
  gastaRecurso(recurso.id);
  if (!eu) return mostraAviso(nome + ' invocada (CD ' + cd + '). Aplique o efeito à mão.');
  if (runa === 'fogo') {
    const rolagem = rolaExpressao('2d6');
    aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'fogo', nome);
    const queima = { src: eu.id, n: 10, q: 'ini', anc: 'src', per: { e: '2d6', tp: 'fogo', q: 'ini' }, rep: { at: 'for', cd } };
    pedeSalvaguarda({ alvos: [alvo.id], at: 'for', cd, nome, cond: ['impedido'], src: eu.id, ef: queima });
  }
  if (runa === 'pedra') {
    const ef = { src: eu.id, vel0: 1, n: 10, q: 'ini', anc: 'src', rep: { at: 'sab', cd } };
    pedeSalvaguarda({ alvos: [alvo.id], at: 'sab', cd, nome, cond: ['enfeiticado', 'incapacitado'], src: eu.id, ef });
  }
  if (runa === 'colina') pedeCondicoes([eu.id], [], nome, { src: eu.id, res: 'contundente,cortante,perfurante', n: 10, q: 'ini', anc: 'src' });
  if (runa === 'gelo') avisaNaMesa('❄ Runa do Gelo: +2 em testes e salvaguardas de FOR e CON por 10 minutos.');
  else avisaNaMesa('✨ ' + esc(ficha.nome || 'Cavaleiro Rúnico') + ' invoca a ' + nome + '.');
}

/* ================= Canção da Lâmina (Lâmina Cantante, 2º) =================
   Ação bônus, 1 minuto: + INT na CA (caDeSubclasses14b) e +3 m de deslocamento (efeito no token). Acaba com o combate. */
function cancaoDaLamina(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'mago', 'tce', 'cantante', 2)) return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), cancao: false }));
    if (eu) tiraEfeitoPeloNome(eu, 'Canção da Lâmina');
    return mostraAviso('Canção da Lâmina encerrada.');
  }
  const contas = calcula(ficha);
  const recurso = recursoDaSub14(ficha, contas, 'Canção da Lâmina');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Canção da Lâmina.');
  if (ficha.escudo) return mostraAviso('Canção da Lâmina: não funciona com escudo.');
  const inteligencia = Math.max(1, contas.m.int);
  const faz = () => {
    gastaRecurso(recurso.id);
    mudaFicha(g => {
      g.dmgX = { ...(g.dmgX || {}), cancao: true };
      g.cancaoCa = inteligencia;
    });
    if (eu) pedeCondicoes([eu.id], [], 'Canção da Lâmina', { src: eu.id, vp: 3, n: 10, q: 'ini', anc: 'src' });
    mostraAviso('Canção da Lâmina: +' + inteligencia + ' na CA e na concentração, +3 m de deslocamento e vantagem em Acrobacia por 1 minuto.');
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Surto de Poder (Mago de Guerra, 6º): 1×/turno, depois de causar dano com magia de mago, um alvo sofre metade do nível de mago em energia */
function surtoDePoder() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'mago', 'xge', 'guerra', 6)) return;
  const recurso = recursoDaSub14(ficha, calcula(ficha), 'Surto de Poder');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem Surtos de Poder guardados.');
  const valor = Math.max(1, Math.floor(nivelNaClasse(ficha, 'mago') / 2));
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if (eu && !alvo) return mostraAviso('Surto de Poder: marque (🎯) o alvo que a magia acabou de ferir.');
  gastaRecurso(recurso.id);
  if (!eu) return mostraAviso('Surto de Poder: +' + valor + ' de energia num alvo da magia.');
  aplicaDanoDe(eu.id, alvo.id, valor, 'energia', 'Surto de Poder');
}

/* Marca Inabalável: desvantagem para o marcado atacar outro que não quem marcou, se estiver a até 1,5 m dele.
   Chamada por vantagemNoAtaque (mod/mesa/060). */
function desvantagemDeSubclasses14b(atacante, alvo, conta) {
  if (!atacante || !alvo) return;
  const marca = efeitosDoToken(atacante).find(e => e.mi && e.src && e.src !== alvo.id);
  const quemMarcou = marca && MAPA.toks.get(marca.src);
  if (quemMarcou && metrosEntre(atacante, quemMarcou) <= 1.51) conta.d.push('Marca Inabalável');
}

function usaNovaChance(tipo) {
  const chance = COMBATE.novaChance;
  fechaJanela();
  if (!chance) return;
  COMBATE.novaChance = null;
  const src = MAPA.toks.get(chance.src);
  const dados = tipo === 'duelista' ? [sorteiaFace(20), sorteiaFace(20)] : [sorteiaFace(20)];
  const d20 = Math.max(...dados);
  if (tipo === 'duelista') gastaRecurso(chance.duelista);
  else if (src) situacaoMarca(src, tipo);
  const nome = { duelista: 'Mestre Duelista', precisao: 'Precisão Infalível', agitacao: 'Agitação Perseguidora' }[tipo];
  // refaz soma ao total antigo: passa a diferença entre o total novo e o antigo
  const novoTotal = d20 + chance.bonus;
  chance.refaz(novoTotal - chance.antigo, nome + ' d20[' + dados.join(',') + ']');
}

/* Braços da Forma Astral (Forma Astral, 3º): ação bônus e 1 ki; inimigos marcados a até 3 m fazem DES ou sofrem dois dados de Artes
   Marciais de energia. Ficam ligados (dmgX.bracos) até recolher ou o combate acabar. */
function bracosAstrais(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'monge', 'tce', 'astral', 3)) return;
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), bracos: false }));
    return mostraAviso('Braços Astrais recolhidos.');
  }
  const contas = calcula(ficha);
  const ki = recursoDoMonge(ficha, contas);
  if (sobraDoRecurso(ficha, ki) < 1) return mostraAviso('Braços Astrais: precisa de 1 ponto de ki.');
  const eu = SESSAO && tokenDaFichaAberta();
  const dados = '2' + dadoArtesMarciais(ficha).slice(1);
  const cd = 8 + contas.pb + contas.m.sab;
  const faz = () => {
    gastaRecurso(ki.id);
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), bracos: true }));
    const alvos = eu ? inimigosMarcados(eu, 3) : [];
    if (alvos.length)
      pedeSalvaguarda({
        alvos: alvos.map(t => t.id),
        at: 'des',
        cd,
        nome: 'Braços Astrais',
        dano: { expr: dados, tipo: 'energia', metade: false },
        cond: [],
        src: eu.id
      });
    mostraAviso(
      'Braços Astrais: golpes com +1,5 m de alcance, SAB no ataque e no dano, dano de energia. Quem estava a 3 m: DES CD ' + cd + ' ou ' + dados + '.'
    );
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Explosão Calcinante (Alma Solar, 11º): ação e 2 ki; esfera de 6 m; CON ou 2d6 radiante (quem passa não sofre nada); cada ki a mais,
   até 3, soma 2d6. Na mesa: os inimigos marcados fazem a salvaguarda. */
function explosaoCalcinante(extra) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'monge', 'xge', 'almasolar', 11)) return;
  const contas = calcula(ficha);
  const ki = recursoDoMonge(ficha, contas);
  const sobra = sobraDoRecurso(ficha, ki);
  if (sobra < 2) return mostraAviso('Explosão Calcinante: precisa de 2 pontos de ki.');
  if (extra == null)
    return abreJanela(
      '<h3>Explosão Calcinante</h3><p>Pontos de ki a mais (cada um soma 2d6):</p><div class="row">' +
        [0, 1, 2, 3]
          .filter(n => n + 2 <= sobra)
          .map(n => `<button class="btn sm" data-a="explosaocalc" data-v="${n}">+${n} (${2 + 2 * n}d6)</button>`)
          .join('') +
        '</div>'
    );
  fechaJanela();
  mudaFicha(g => {
    g.res = g.res || {};
    g.res[ki.id] = (+g.res[ki.id] || 0) + 2 + extra;
  });
  const dados = 2 + 2 * extra + 'd6';
  const cd = 8 + contas.pb + contas.m.sab;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? inimigosMarcados(eu) : [];
  if (!alvos.length) return mostraAviso('Explosão Calcinante: ' + dados + ' radiante, CON CD ' + cd + ' (quem passa não sofre nada).');
  pedeSalvaguarda({
    alvos: alvos.map(t => t.id),
    at: 'con',
    cd,
    nome: 'Explosão Calcinante',
    dano: { expr: dados, tipo: 'radiante', metade: false },
    cond: [],
    src: eu.id
  });
}

/* ================= paladinos 15º e 20º ================= */
/* Repreensão Vigilante (Vigilantes, 15º): reação quando você ou alguém a até 9 m passa numa salvaguarda de INT, SAB ou CAR;
   quem causou (marcado) sofre 2d8 + CAR de energia */
function repreensaoVigilante() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'paladino', 'tce', 'vigilantes', 15)) return;
  const contas = calcula(ficha);
  const rolagem = rolaExpressao('2d8' + comSinal(contas.m.car));
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if (!alvo)
    return mostraRolagem({
      label: '🛡 Repreensão Vigilante',
      total: rolagem.total,
      det: esc(rolagem.det + ' de energia em quem causou a salvaguarda'),
      mudo: true
    });
  const faz = () => aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'energia', 'Repreensão Vigilante');
  pedeAcao('re', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Espírito Protetor (Redenção, 15º): no fim do seu turno, abaixo da metade dos PV, recupera 1d6 + metade do nível de paladino */
function espiritoProtetor() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'paladino', 'xge', 'redencao', 15)) return;
  const contas = calcula(ficha);
  if ((+ficha.pv.atual || 0) * 2 >= contas.pv) return mostraAviso('Espírito Protetor: só abaixo da metade dos PV.');
  const rolagem = rolaExpressao('1d6+' + Math.floor(nivelNaClasse(ficha, 'paladino') / 2));
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu) aplicaDanoDe(eu.id, eu.id, rolagem.total, '', 'Espírito Protetor', true);
  else mudaFicha(g => (g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + rolagem.total)));
  mostraRolagem({ label: '✨ Espírito Protetor', total: rolagem.total, det: esc(rolagem.det + ' PV recuperados'), mudo: true });
}

/* Conquistador Invencível (Conquista, 20º) e Baluarte Mortal (Vigilantes, 20º): ação ou ação bônus, 1 minuto */
const PALADINOS_20 = {
  conquista: ['Conquistador Invencível', 'resistência a todo dano, um ataque a mais na ação Atacar e crítico corpo a corpo com 19 ou 20', 'ac'],
  vigilantes: [
    'Baluarte Mortal',
    'visão verdadeira de 36 m, vantagem contra aberrações, celestiais, corruptores, elementais e fadas; ao ferir, CAR ou banido',
    'bo'
  ]
};
function supremoDoPaladino14(chave) {
  const ficha = fichaAberta();
  const [nome, efeito, acao] = PALADINOS_20[chave] || [];
  if (!ficha || !nome) return;
  const recurso = recursoDaSub14(ficha, calcula(ficha), nome);
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso(nome + ' já foi usado (volta no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  const faz = () => {
    gastaRecurso(recurso.id);
    const res = chave === 'conquista' ? TIPOS_DE_DANO.join(',') : '';
    if (eu) pedeCondicoes([eu.id], [], nome, { src: eu.id, n: 10, q: 'ini', anc: 'src', ...(res ? { res } : {}) });
    const tx = '✨ ' + nome + ' (1 minuto): ' + efeito + '.';
    if (eu) avisaNaMesa(esc(tx));
    mostraAviso(tx);
  };
  if (!eu) return faz();
  pedeAcao(acao, g => {
    gastaAcao(g, eu);
    faz();
  });
}

Object.assign(act, {
  disparoarcjan() {
    disparoArcanoJanela();
  },
  disparoarc(b) {
    disparoArcano(b.dataset.v);
  },
  podergigante(b) {
    poderGigante(b.dataset.v === '1');
  },
  invocaruna(b) {
    invocaRuna(b.dataset.v);
  },
  cancaolamina(b) {
    cancaoDaLamina(b.dataset.v === '1');
  },
  surtopoder() {
    surtoDePoder();
  },
  novachance(b) {
    usaNovaChance(b.dataset.v);
  },
  bracosastrais(b) {
    bracosAstrais(b.dataset.v === '1');
  },
  explosaocalc(b) {
    explosaoCalcinante(b.dataset.v == null ? null : +b.dataset.v);
  },
  repreensaovig() {
    repreensaoVigilante();
  },
  espprotetor() {
    espiritoProtetor();
  },
  pal20de14(b) {
    supremoDoPaladino14(b.dataset.v);
  }
});
