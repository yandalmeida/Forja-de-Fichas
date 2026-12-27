/* ---------- Livros extras (bloco K da frente automacao-dnd) ----------
   Costa da Espada (scag), Ravenloft (vrgr), Novos Arquétipos (na) e as espécies de Volo e Mordenkainen.
   - ACOES_DOS_LIVROS: o que se usa com um botão. O botão aparece ao lado do recurso que gasta (botoesDosLivrosExtras, chamada por
     botoesDoRecursoHTML, 030) ou, se não gasta nada, no cartão "Ações da subclasse e da espécie" (acoesDosLivrosHTML, chamada
     ao lado de recursosHTML, 020). Toque no botão: act.livroacao → usaAcaoDoLivro.
   - o resto são funções chamadas de um ponto só cada; o comentário de cada uma diz de onde.
   temSubclasse e recursoPorNome vêm de 40-ficha/192. */

const CONTOS_DO_ALEM = [
  {
    n: NOMES_DOS_CONTOS[0],
    t: 'por 10 minutos, soma D aos testes de INT, SAB e CAR',
    faz: ({ eu, alvo, D }) =>
      pedeCondicoes([alvo.id], [], 'Animal Esperto: +' + D + ' em testes de INT, SAB e CAR', { src: eu.id, livre: 1, n: 100, q: 'ini', anc: 'src' })
  },
  {
    n: NOMES_DOS_CONTOS[1],
    t: 'ataque mágico corpo a corpo: 2D + CAR de energia',
    faz({ eu, alvo, D, contas }) {
      const natural = sorteiaFace(20);
      const total = natural + contas.pb + contas.m.car;
      const ca = infoDoToken(alvo).ca;
      const acertou = natural === 20 || (natural !== 1 && (ca == null || total >= ca));
      const rolagem = rolaExpressao('2' + D + comSinal(contas.m.car), natural === 20);
      mostraRolagem({
        label: 'Duelista Famoso',
        total,
        nat: natural,
        det: esc('d20 ' + natural + ' · ' + nomeVisto(alvo) + (acertou ? ' sofre ' + rolagem.total + ' de energia (' + rolagem.det + ')' : ': errou'))
      });
      if (acertou) aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'energia', 'Duelista Famoso');
    }
  },
  {
    n: NOMES_DOS_CONTOS[2],
    t: 'o alvo e quem estiver a 1,5 m dele ganham D + CAR PV temporários',
    faz({ eu, alvo, D, contas }) {
      const vizinho = [...MAPA.toks.values()].find(t => t.id !== alvo.id && !opostos(t, eu) && estaDePe(t) && metrosEntre(t, alvo) <= 1.6);
      const valor = Math.max(1, rolaExpressao('1' + D).total + contas.m.car);
      [alvo, vizinho].filter(Boolean).forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Amigos Queridos', true));
    }
  },
  {
    n: NOMES_DOS_CONTOS[3],
    t: 'o alvo usa a reação para se teletransportar até 9 m',
    faz({ alvo }) {
      if (podeMexerNoToken(alvo)) comecaTeleporte(alvo, 9, 'Fugitivo');
      else avisaNaMesa('🌀 Fugitivo: ' + esc(nomeVisto(alvo)) + ' pode usar a reação para se teletransportar até 9 m.');
    }
  },
  {
    n: NOMES_DOS_CONTOS[4],
    t: 'por 1 minuto, quem acertar o alvo de perto sofre D de energia',
    faz: ({ eu, alvo, D }) => pedeCondicoes([alvo.id], [], 'Vingador', { ...porUmMinuto(eu), ret: '1' + D, rtp: 'energia' })
  },
  {
    n: NOMES_DOS_CONTOS[5],
    t: 'D + nível de bardo PV temporários, +3 m e +1 na CA enquanto durarem',
    faz({ eu, alvo, D, ficha }) {
      aplicaDanoDe(eu.id, alvo.id, rolaExpressao('1' + D).total + nivelNaClasse(ficha, 'bardo'), 'temp', 'Viajante', true);
      pedeCondicoes([alvo.id], [], 'Viajante (enquanto tiver os PV temporários)', { src: eu.id, ca: 1, vp: 3 });
    }
  },
  {
    n: NOMES_DOS_CONTOS[6],
    t: 'SAB ou 2D psíquico e incapacitado até o fim do próximo turno',
    inimigo: true,
    faz: s =>
      conjuraConto(s, [s.alvo], {
        at: 'sab',
        nome: 'Enganador',
        dano: { expr: '2' + s.D, tipo: 'psíquico', metade: false },
        cond: ['incapacitado'],
        ef: { src: s.eu.id, n: 1, q: 'fim', anc: 'alvo' }
      })
  },
  {
    n: NOMES_DOS_CONTOS[7],
    t: 'invisível até o fim do próximo turno dele ou até acertar um ataque',
    faz: ({ eu, alvo }) => pedeCondicoes([alvo.id], ['invisivel'], 'Fantasma', { src: eu.id, n: 1, q: 'fim', anc: 'alvo', atk: 2 })
  },
  {
    n: NOMES_DOS_CONTOS[8],
    t: 'inimigos marcados a 9 m: FOR ou 3D trovejante e caídos (metade se passar)',
    inimigo: true,
    faz: s => conjuraConto(s, s.inimigos, { at: 'for', nome: 'Brutamontes', dano: { expr: '3' + s.D, tipo: 'trovejante', metade: true }, cond: ['caido'] })
  },
  {
    n: NOMES_DOS_CONTOS[9],
    t: 'cone de 9 m: DES ou 4D de fogo (metade se passar)',
    inimigo: true,
    faz: s => conjuraConto(s, s.inimigos, { at: 'des', nome: 'Dragão', dano: { expr: '4' + s.D, tipo: 'fogo', metade: true } })
  },
  {
    n: NOMES_DOS_CONTOS[10],
    t: 'cura 2D + CAR e encerra cego, surdo, paralisado, petrificado ou envenenado',
    faz({ eu, alvo, D, contas }) {
      aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('2' + D + comSinal(contas.m.car)).total), '', 'Anjo', true);
      const tira = condicoesDe(alvo).filter(c => ['cego', 'surdo', 'paralisado', 'petrificado', 'envenenado'].includes(c));
      if (tira.length) avisaNaMesa('✨ Anjo: tire também uma condição de ' + esc(nomeVisto(alvo)) + ' (' + tira.map(nomeDaCondicao).join(', ') + ').');
    }
  },
  {
    n: NOMES_DOS_CONTOS[11],
    t: 'INT ou 3D psíquico e atordoado até o fim do próximo turno',
    inimigo: true,
    faz: s =>
      conjuraConto(s, [s.alvo], {
        at: 'int',
        nome: 'Dobra-Mentes',
        dano: { expr: '3' + s.D, tipo: 'psíquico', metade: false },
        cond: ['atordoado'],
        ef: { src: s.eu.id, n: 1, q: 'fim', anc: 'alvo' }
      })
  }
];

/* sem usos, algumas ações podem ser pagas com outro recurso (acao.reserva: { id, n }) */
function recursoOuReserva(ficha, acao, contas) {
  const recurso = recursoDaAcao(ficha, acao, contas);
  if (!acao.reserva || (recurso && usosQueSobram(ficha, recurso) > 0)) return recurso;
  const reserva = recursosDaFicha(ficha, contas).find(r => r.id === acao.reserva.id || r.n === acao.reserva.nome);
  return reserva && usosQueSobram(ficha, reserva) >= acao.reserva.n ? { ...reserva, daReserva: acao.reserva.n } : recurso;
}
function usaAcaoDoLivro(id, pontos, escolha) {
  const ficha = fichaAberta();
  const botao = ACOES_DOS_LIVROS.find(a => a.id === id);
  const acao = botao && { ...botao, ...PASSOS_DOS_LIVROS[id] };
  if (!ficha || soLeitura || !acao || !acao.quando(ficha)) return;
  const contas = calcula(ficha);
  const recurso = recursoOuReserva(ficha, acao, contas);
  const eu = (SESSAO && tokenDaFichaAberta()) || null;
  const nome = acao.recurso && acao.n.length < 18 && recurso ? recurso.n : acao.n;
  if (acao.recurso && (!recurso || usosQueSobram(ficha, recurso) < (pontos || 1))) return mostraAviso(nome + ': sem usos até o descanso.');
  if (acao.mesa && !eu) return mostraAviso(nome + ': use na mesa, com o seu token no mapa. ' + acao.dica + '.');
  const situacao = { ficha, contas, eu, recurso, pontos, escolha };
  const falta = acao.impede ? acao.impede(situacao) : '';
  if (falta) return mostraAviso(nome + ': ' + falta);
  if (acao.quantos && !pontos) return perguntaQuantos(acao, Math.min(acao.quantos, usosQueSobram(ficha, recurso)));
  // acao.escolhas(situacao) devolve [[valor, rótulo]]: com mais de uma, pergunta antes de gastar
  if (acao.numero && !escolha) return perguntaNumero(acao, nome);
  const escolhas = acao.escolhas && !escolha ? acao.escolhas(situacao) : [];
  if (escolhas.length > 1) return perguntaQual(acao, escolhas, nome);
  if (escolhas.length) situacao.escolha = escolhas[0][0];
  const custo = recurso && recurso.daReserva ? recurso.daReserva : acao.custo ? acao.custo(situacao) : pontos || 1;
  if (recurso && usosQueSobram(ficha, recurso) < custo) return mostraAviso(nome + ': precisa de ' + custo + ' pontos.');
  const eco = typeof acao.eco === 'function' ? acao.eco(situacao) : acao.eco;
  const usa = () => {
    if (recurso && recurso.max)
      mudaFicha(f => {
        f.res = { ...(f.res || {}), [recurso.id]: (+(f.res || {})[recurso.id] || 0) + custo };
      });
    acao.faz(situacao);
  };
  if (!eu || !eco) return usa();
  pedeAcao(
    eco,
    gasto => {
      gastaAcao(gasto, eu);
      usa();
    },
    { src: eu }
  );
}
function perguntaQual(acao, escolhas, nome) {
  const botoes = escolhas.map(([valor, rotulo]) => `<button class="btn" data-a="livroacao" data-v="${acao.id}" data-e="${esc(valor)}">${esc(rotulo)}</button>`);
  abreJanela(`<h3>${esc(nome)}</h3><p class="mute">${esc(acao.dica)}.</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`);
}
/* acao.numero: a pergunta de um valor que só a mesa sabe (quanto dano alguém causou); vem em situacao.escolha */
function perguntaNumero(acao, nome) {
  abreJanela(
    `<h3>${esc(nome)}</h3><label>${esc(acao.numero)}<input type="number" id="livronumero" inputmode="numeric" min="1" max="999"></label>` +
      `<button class="btn pri" style="margin-top:10px" data-a="livroacao" data-v="${acao.id}" data-n="1">Usar</button>`
  );
  $('#livronumero').focus();
}
function perguntaQuantos(acao, maximo) {
  const botoes = Array.from({ length: maximo }, (_, i) => `<button class="btn" data-a="livroacao" data-v="${acao.id}" data-q="${i + 1}">${i + 1}</button>`);
  abreJanela(`<h3>${acao.n}</h3><p class="mute">${acao.dica}. Quantos pontos?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`);
}
Object.assign(act, {
  livroacao(botao) {
    const numero = botao.dataset.n ? String(Math.max(0, Math.round(+$('#livronumero').value) || 0)) : '';
    if (numero === '0') return mostraAviso('Escreva um número maior que zero.');
    if (numero || botao.dataset.q || botao.dataset.e) fechaJanela();
    usaAcaoDoLivro(botao.dataset.v, +botao.dataset.q || 0, numero || botao.dataset.e);
  },
  livroelemento(botao) {
    fechaJanela();
    mudaFicha(ficha => {
      ficha.elemFuria = botao.dataset.v;
    });
  },
  livroconto(botao) {
    fechaJanela();
    guardaConto(+botao.dataset.v, +botao.dataset.d);
  }
});

/* ---- dano e cura das magias (danoDaSubclasseNaMagia, 198) ----
   Conjuração Potente: + SAB nos truques de clérigo; Foco Espiritual: + 1d6 nas magias de bardo que causam dano ou curam */
function danoDosLivrosNaMagia(ficha, contas, doLivro, magia) {
  const dominio = ['scag_arcano', 'na_criacao', 'na_mente', 'na_tempo'].some(chave => ehDoLivro(ficha, 'clerigo', chave, 8));
  const deClerigo = !magia.cls || magia.cls === 'clerigo';
  if (dominio && deClerigo && ficha.sis === '2014' && !(+doLivro.nv > 0) && contas.m.sab > 0) return '+' + contas.m.sab;
  const daSombra = danoDaFormaSombria(ficha, doLivro); // Warcraft (211)
  if (daSombra) return daSombra;
  const doFogo = danoDoVinculoAprimorado(ficha, doLivro); // Fogo Selvagem (213)
  if (doFogo) return doFogo;
  const daLinhagem = danoDaLinhagem(ficha, contas, doLivro); // Linhagem Elemental (216)
  if (daLinhagem) return daLinhagem;
  const deBardo = !magia.cls || magia.cls === 'bardo';
  return deBardo && (ehDoLivro(ficha, 'bardo', 'vrgr_espiritos', 6) || oficial('bardo', 'rv24_espiritos24', 6)(ficha)) ? '+1d6' : '';
}

/* ---- depois de rolar o dano de um ataque, com arma ou magia (rolaDanoNosAlvos, mod/nucleo/900) ----
   Forma do Pavor: 1×/turno, o primeiro acertado faz SAB ou fica amedrontado */
function depoisDoDanoDosLivros(pendente) {
  lembraUltimoDano(pendente); // Golpe Mortal (212)
  const ficha = SESSAO && fichaAberta();
  const eu = ficha && tokenDaFichaAberta();
  const [alvo] = pendente.alvos || [];
  if (eu && alvo && pendente.atq) escudoEspiritualNoAcerto(eu, calcula(ficha)); // Xamã (209)
  if (eu) acertoDosArquetipos(pendente, ficha, eu); // 230
  if (
    !eu ||
    !alvo ||
    !pendente.atq ||
    !(ficha.dmgX || {}).pavor ||
    !(ehDoLivro(ficha, 'bruxo', 'vrgr_mortovivo', 1) || oficial('bruxo', 'rv24_mortovivo24', 3)(ficha)) ||
    situacaoUsou(eu, 'pavor')
  )
    return;
  situacaoMarca(eu, 'pavor');
  const pedido = {
    alvos: [alvo],
    at: 'sab',
    cd: cdDaClasse(calcula(ficha), 'car'),
    nome: FORMA_DO_PAVOR,
    cond: ['amedrontado'],
    src: eu.id,
    ef: ateMeuProximoTurno(eu, true)
  };
  setTimeout(() => pedeSalvaguarda(pedido), 600);
}

/* ---- cair a 0 PV (quedaSegura, mod/mesa/130): { hp, tx } ou null ----
   Domínio da Morte (Longa Morte 11º): 1 ki. Casca Necrótica (Morto-Vivo 10º): explode em volta e dá exaustão */
function quedaDosLivros(ficha, contas) {
  const sentinela = sentinelaImortal(ficha, contas) || renasceNoFogo(ficha, contas) || quedaDosOficiais(ficha, contas) || quedaDosArquetipos(ficha, contas); // 212, 213, 215 e 230
  if (sentinela) return sentinela;
  const paga = recurso => {
    ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  };
  const ki = ehDoLivro(ficha, 'monge', 'scag_longamorte', 11) && recursosDaFicha(ficha, contas).find(r => r.id === 'ki' || r.id === 'foco');
  if (ki && usosQueSobram(ficha, ki) > 0) {
    paga(ki);
    return { hp: 1, tx: 'Domínio da Morte: gastou 1 ponto de ki e ficou com 1 PV' };
  }
  const casca = ehDoLivro(ficha, 'bruxo', 'vrgr_mortovivo', 10) && recursoPorNome(ficha, ['Casca Necrótica']);
  if (!casca || usosQueSobram(ficha, casca) < 1) return null;
  paga(casca);
  setTimeout(() => explodeACasca(nivelNaClasse(ficha, 'bruxo')), 700);
  return { hp: 1, tx: 'Casca Necrótica: explodiu e ficou com 1 PV; ganha 1 nível de exaustão' };
}
function explodeACasca(nivel) {
  const eu = meuTokenNaCena();
  if (!eu) return;
  const rolagem = rolaExpressao('2d10+' + nivel);
  const perto = [...MAPA.toks.values()].filter(t => t.id !== eu.id && opostos(t, eu) && estaDePe(t) && metrosEntre(eu, t) <= 9.1);
  perto.forEach(t => aplicaDanoDe(eu.id, t.id, rolagem.total, 'necrótico', 'Casca Necrótica'));
  const exaustao = condicoesDe(eu).includes('exausto') ? Math.min(6, (+(eu.dados || {}).exa || 1) + 1) : 1;
  salvaDadosDoToken(eu, { exa: exaustao, cond: [...new Set([...((eu.dados || {}).cond || []), 'exausto'])] });
  avisaNaMesa('👻 Casca Necrótica: ' + rolagem.total + ' necrótico em ' + (perto.length ? esc(nomesDosTokens(perto)) : 'ninguém') + '.');
}
function abateDosLivros(ficha, contas, aviso) {
  const fonte = aviso.u === usuarioLogado.id && toqueDaMorteFonte(ficha, contas);
  const eu = fonte && meuTokenNaCena();
  if (!eu || metrosEntre(eu, { x: aviso.x, y: aviso.y, tam: aviso.tam, dados: {} }) > 1.6) return;
  aplicaDanoDe(eu.id, eu.id, fonte.v, 'temp', fonte.n, true);
}

/* ---- ligar e desligar um dano extra (dxtog, mod/nucleo/900) ----
   Furioso de Batalha: Abandono Imprudente (6º) no Ataque Descuidado em fúria e Retaliação Espinhosa (14º) enquanto a fúria durar;
   Guerreiro Urso: +1 na CA em fúria (3º; mordida e garras em armasDosLivros) e Vigor do Urso (14º) */
const RETALIACAO_ESPINHOSA = 'Retaliação Espinhosa';
const FORMA_DE_URSO = 'Forma de Urso';
function aoLigarDanoDosLivros(id) {
  const ficha = fichaAberta();
  if (!ficha) return;
  const ligados = ficha.dmgX || {};
  if (id === 'ritual' && ligados.ritual) ajustaPvAoRitual(); // Caçador de Sangue (209)
  const eu = (SESSAO && tokenDaFichaAberta()) || null;
  if (id === 'descuid' && ligados.descuid && ligados.furia && ehDoLivro(ficha, 'barbaro', 'scag_batalha', 6))
    recebeDoLivro({ eu }, Math.max(1, calcula(ficha).m.con), 'Abandono Imprudente', true);
  // Guerreiro Urso (Novos Arquétipos, 14º)
  if (id === 'furia' && ligados.furia && ehDoLivro(ficha, 'barbaro', 'na_urso', 14))
    recebeDoLivro({ eu }, 2 * nivelNaClasse(ficha, 'barbaro'), 'Vigor do Urso', true);
  if (id !== 'furia' || !eu) return;
  if (!ligados.furia) {
    const acabam = efeitosDoToken(eu).filter(e => e.n === RETALIACAO_ESPINHOSA || e.n === FORMA_DE_URSO);
    if (acabam.length)
      tiraEfeito(
        eu.id,
        acabam.map(e => e.id)
      );
    return;
  }
  if (ehDoLivro(ficha, 'barbaro', 'scag_batalha', 14)) pedeCondicoes([eu.id], [], RETALIACAO_ESPINHOSA, { ...porUmMinuto(eu), ret: '3', rtp: 'perfurante' });
  if (ehDoLivro(ficha, 'barbaro', 'na_urso', 3)) pedeCondicoes([eu.id], [], FORMA_DE_URSO, { ...porUmMinuto(eu), ca: 1 });
}

/* ---- gastar um recurso que também ajuda aliados (resroll, mod/ficha/900; Surto de Ação, mod/mesa/902) ----
   Cavaleiro Dragão Púrpura: Grito de Batalha (3º) no Retomar o Fôlego e Surto Inspirador (10º) no Surto de Ação */
function aoUsarRecursoDosLivros(id, ficha) {
  const eu = SESSAO && ficha && meuTokenNaCena();
  if (eu && id === 'folego') aguentaFirme(ficha, eu); // 216
  if (eu && id === 'surto') surtoDeIncentivo(ficha, eu); // 215
  if (!eu || !ehDoLivro(ficha, 'guerreiro', 'scag_purpura', 3)) return;
  const nivel = nivelNaClasse(ficha, 'guerreiro');
  const aliados = aliadosDoBotao(eu, 18).filter(t => t.id !== eu.id);
  if (!aliados.length) return;
  if (id === 'folego') {
    const faltando = t => (infoDoToken(t).pv || [0, 0])[1] - (infoDoToken(t).pv || [0, 0])[0];
    const curados = aliados
      .filter(t => faltando(t) > 0)
      .sort((a, b) => faltando(b) - faltando(a))
      .slice(0, 3);
    curados.forEach(t => aplicaDanoDe(eu.id, t.id, nivel, '', 'Grito de Batalha', true));
    if (curados.length) avisaNaMesa('✨ Grito de Batalha: +' + nivel + ' PV para ' + esc(nomesDosTokens(curados)) + '.');
  }
  if (id === 'surto' && nivel >= 10) {
    const quantos = nivel >= 18 ? 'dois aliados' : 'um aliado';
    avisaNaMesa('⚔ Surto Inspirador: ' + quantos + ' a até 18 m (' + esc(nomesDosTokens(aliados)) + ') pode usar a reação para um ataque com arma.');
  }
}

/* ---- salvaguardas ----
   vantagem (ajusteDaSalvaguarda, mod/mesa/130): Propósito Inabalável e Campeão Exaltado (Coroa) */
function vantagemDosLivrosNaSalvaguarda(token, atributo, condicoes) {
  const ficha = infoDoToken(token).f;
  const firme = ficha && ehDoLivro(ficha, 'paladino', 'scag_coroa', 15) && condicoes.some(c => c === 'paralisado' || c === 'atordoado');
  if (firme) return 'Propósito Inabalável';
  const doSw5e = ficha && vantagemDoSw5eNaSalvaguarda(ficha, condicoes);
  if (doSw5e) return doSw5e;
  if (vantagemDosArquetipos(ficha, atributo)) return vantagemDosArquetipos(ficha, atributo); // 230
  if (atributo !== 'sab') return '';
  const exaltado = [...MAPA.toks.values()].some(
    t => (t.id === token.id || !opostos(t, token)) && metrosEntre(t, token) <= 9.1 && efeitosDoToken(t).some(e => e.n === CAMPEAO_EXALTADO)
  );
  return exaltado ? CAMPEAO_EXALTADO : '';
}
/* Vigor do Herói (Espírito Heroico 6º): −3 de dano físico não mágico, −5 no 10º (danoQuePassa, mod/mesa/131) */
function reducaoDosLivros(ficha, tipo) {
  if (!ehDoLivro(ficha, 'bruxo', 'na_heroico', 6) || /m[áa]gic/i.test(String(tipo || ''))) return 0;
  const tipos = tiposDe(tipo);
  const fisico = tipos.length > 0 && tipos.every(t => DANOS_FISICOS.includes(t));
  return fisico ? (nivelNaClasse(ficha, 'bruxo') >= 10 ? 5 : 3) : 0;
}

function inimigosDoBotao(eu, metros) {
  const noAlcance = token => token.id !== eu.id && estaDePe(token) && metrosEntre(eu, token) <= metros + 0.1;
  const marcados = tokensMarcados().filter(noAlcance);
  return marcados.length ? marcados : [...MAPA.toks.values()].filter(token => noAlcance(token) && opostos(token, eu));
}
function aliadosDoBotao(eu, metros) {
  const marcados = tokensMarcados().filter(token => !opostos(token, eu) && metrosEntre(eu, token) <= metros + 0.1);
  return marcados.length ? marcados : aliadosPerto(metros);
}
const nomesDosTokens = tokens => tokens.map(token => nomeVisto(token)).join(', ');
const idsDos = tokens => tokens.map(token => token.id);
/* duração contada nos turnos de quem usou */
const ateMeuProximoTurno = (eu, fim) => ({ src: eu.id, n: 1, q: fim ? 'fim' : 'ini', anc: 'src' });
/* ja: conta este turno (sem ele, 'fim' é o fim do próximo; mod/mesa/060) */
const ateOFimDesteTurno = eu => ({ src: eu.id, n: 1, q: 'fim', anc: 'src', ja: 1 });
const porUmMinuto = eu => ({ src: eu.id, n: 10, q: 'ini', anc: 'src' });
const cdDaClasse = (contas, atributo) => 8 + contas.pb + contas.m[atributo];

/* cura ou PV temporários na própria ficha; na mesa passa pelo token, para todos verem */
function recebeDoLivro({ eu }, valor, nome, temporario) {
  if (eu) return aplicaDanoDe(eu.id, eu.id, valor, temporario ? 'temp' : '', nome, true);
  mudaFicha(ficha => {
    if (temporario) ganhaPvTemporario(ficha, valor, nome);
    else ficha.pv.atual = Math.min(calcula(ficha).pv, (+ficha.pv.atual || 0) + valor);
  });
  mostraAviso(nome + ': ' + valor + (temporario ? ' PV temporários.' : ' PV.'));
}
const curaRolada = (nome, expressao) => situacao => {
  const rolagem = rolaExpressao(expressao(situacao));
  recebeDoLivro(situacao, Math.max(1, rolagem.total), nome);
  mostraRolagem({ label: '✨ ' + nome, total: '+' + Math.max(1, rolagem.total), det: esc(rolagem.det), mudo: true });
};

/* ---- Contos do Além (bardo dos Espíritos, 3º): guarda um conto e depois conta. D = dado de Inspiração ---- */
const conjuraConto = (situacao, alvos, dados) =>
  pedeSalvaguarda({ alvos: idsDos(alvos), cd: cdDaClasse(situacao.contas, 'car'), src: situacao.eu.id, cond: [], ...dados });
const dadoDaInspiracao = situacao => 'd' + ((String(situacao.recurso.roll || '').match(/d(\d+)/) || [])[1] || 6);
/* guarda o conto sorteado; no 14º (Conexão Mística) rola duas vezes e escolhe */
function sorteiaConto(situacao) {
  const { ficha } = situacao;
  const faces = +dadoDaInspiracao(situacao).slice(1);
  const primeiro = sorteiaFace(faces);
  const segundo = nivelNaClasse(ficha, 'bardo') >= 14 ? sorteiaFace(faces) : primeiro;
  if (primeiro === segundo && nivelNaClasse(ficha, 'bardo') < 14) return guardaConto(primeiro, faces);
  // dois números iguais: escolhe qualquer conto que o dado alcance
  const opcoes = primeiro === segundo ? Array.from({ length: faces }, (_, i) => i + 1) : [primeiro, segundo];
  const botao = n =>
    `<button class="btn" style="text-align:left" data-a="livroconto" data-v="${n}" data-d="${faces}"><b>${n}. ${CONTOS_DO_ALEM[n - 1].n}</b><br>` +
    `<small class="mute">${CONTOS_DO_ALEM[n - 1].t}</small></button>`;
  abreJanela(`<h3>Contos do Além</h3><p class="mute">Qual conto você guarda?</p><div style="display:grid;gap:8px">${opcoes.map(botao).join('')}</div>`);
}
function guardaConto(numero, faces) {
  mudaFicha(ficha => {
    ficha.conto = { n: numero, d: faces };
  });
  const conto = CONTOS_DO_ALEM[numero - 1];
  mostraAviso('Contos do Além: ' + conto.n + ' (' + conto.t + '). Use "Contar" quando quiser.');
}
function contaOConto(situacao) {
  const { ficha, eu } = situacao;
  const conto = CONTOS_DO_ALEM[ficha.conto.n - 1];
  const marcados = tokensMarcados().filter(t => metrosEntre(eu, t) <= 9.1);
  const alvo = marcados[0] || eu;
  conto.faz({ ...situacao, alvo, inimigos: marcados.filter(t => t.id !== eu.id), D: 'd' + ficha.conto.d });
  mudaFicha(f => {
    delete f.conto;
  });
  avisaNaMesa('✨ ' + esc(ficha.nome || 'O bardo') + ' conta: ' + conto.n + ' (' + esc(nomeVisto(alvo)) + ').');
}

/* ---- as ações ----
   quando(ficha) · recurso: nome ou id do que gasta. O que o botão faz está em PASSOS_DOS_LIVROS (mod/ficha/208), pelo mesmo id */
const semInimigos =
  metros =>
  ({ eu }) =>
    inimigosDoBotao(eu, metros).length ? '' : 'ninguém a até ' + String(metros).replace('.', ',') + ' m.';
const CAMPEAO_EXALTADO = 'Campeão Exaltado';
const FORMA_DO_PAVOR = 'Forma do Pavor';

/* todos a até 3 m, aliados também: o brilho não escolhe */
const perto3m = eu => [...MAPA.toks.values()].filter(t => t.id !== eu.id && estaDePe(t) && metrosEntre(eu, t) <= 3.1);
/* o único inimigo marcado (🎯) no alcance, ou null */
function umInimigoPerto(eu, metros) {
  const marcados = tokensMarcados().filter(token => token.id !== eu.id);
  return marcados.length === 1 && metrosEntre(eu, marcados[0]) <= metros + 0.1 ? marcados[0] : null;
}
/* rola o dano e aplica no inimigo marcado; devolve o total */
function fereUm({ eu }, expressao, tipo, nome) {
  const [alvo] = tokensMarcados().filter(token => token.id !== eu.id);
  const rolagem = rolaExpressao(expressao);
  const total = Math.max(1, rolagem.total);
  aplicaDanoDe(eu.id, alvo.id, total, tipo, nome);
  mostraRolagem({ label: nome, total, det: esc(rolagem.det + ' · ' + nomeVisto(alvo)), mudo: true });
  return total;
}
/* o recurso de feitiçaria, só se houver ponto gasto */
const pontosDeFeiticaria = (ficha, contas) => recursosDaFicha(ficha, contas).find(r => /pontos? de feiti/i.test(r.n) && +(ficha.res || {})[r.id] > 0);
const feridosPelaMetade = eu =>
  aliadosDoBotao(eu, 9).filter(token => {
    const { pv } = infoDoToken(token);
    return pv && pv[1] > 0 && pv[0] <= pv[1] / 2;
  });
function disparaDeNovo(eu) {
  gravaEconomia(eu, { dx: (+economiaDe(eu).dx || 0) + 1 });
  desenhaIniciativa();
}
function ligaNaFicha(chave, ligado) {
  mudaFicha(ficha => {
    ficha.dmgX = { ...(ficha.dmgX || {}), [chave]: ligado };
  });
}
function ativaTransformacaoDoAasimar({ ficha, eu, contas }) {
  const { n: nome } = transformacaoDoAasimar(ficha);
  ligaNaFicha('aasimar', true);
  const voo = ficha.especie === 'aasimar_protetor' ? ' Você voa com deslocamento de 9 m.' : '';
  mostraAviso(nome + ': por 1 minuto, 1×/turno, some ' + contas.lvl + ' ao dano de um ataque ou magia.' + voo);
  const perto = ficha.especie === 'aasimar_caido' && eu ? inimigosDoBotao(eu, 3) : [];
  if (!perto.length) return;
  pedeSalvaguarda({
    alvos: idsDos(perto),
    at: 'car',
    cd: cdDaClasse(contas, 'car'),
    nome,
    cond: ['amedrontado'],
    src: eu.id,
    ef: ateMeuProximoTurno(eu, true)
  });
}

/* Fúria Imortal (bárbaro): o Dano de Fúria, em dobro a partir do 10º (Ira Sangrenta) */
function bonusDaFuriaImortal(ficha) {
  const nivel = nivelNaClasse(ficha, 'barbaro');
  return (nivel >= 16 ? 4 : nivel >= 9 ? 3 : 2) * (nivel >= 10 ? 2 : 1);
}
function escolheElemento() {
  const botao = ([chave, [nome, tipo]]) => `<button class="btn" data-a="livroelemento" data-v="${chave}">${nome} (${tipo})</button>`;
  const botoes = Object.entries(ELEMENTOS_DA_FURIA).map(botao).join('');
  abreJanela(`<h3>Despertar do Elemento</h3><p class="mute">Qual é o seu elemento?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes}</div>`);
}

/* o que cada botão de ACOES_DOS_LIVROS (40-ficha/208) faz, pelo id.
   eco: 'ac', 'bo' ou nada · mesa: precisa do token no mapa · impede(situacao): o que falta, antes de gastar · faz(situacao) */
const PASSOS_DOS_LIVROS = {
  /* Costa da Espada */
  colheita: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(9),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 9)),
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Hora da Colheita',
        cond: ['amedrontado'],
        src: eu.id,
        ef: ateMeuProximoTurno(eu, true)
      });
    }
  },
  longamorte: {
    eco: 'ac',
    mesa: true,
    quantos: 10,
    impede: ({ eu }) => (inimigosDoBotao(eu, 1.5).length === 1 ? '' : 'marque (🎯) uma criatura a até 1,5 m.'),
    faz({ eu, contas, pontos }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 1.5)),
        at: 'con',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Toque da Longa Morte',
        dano: { expr: 2 * pontos + 'd10', tipo: 'necrótico', metade: true },
        cond: [],
        src: eu.id
      });
    }
  },
  desafio: {
    eco: 'bo',
    mesa: true,
    impede: semInimigos(9),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 9)),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Desafio do Campeão',
        cond: [],
        src: eu.id,
        ef: { src: eu.id, livre: 1 }
      });
    }
  },
  mare: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (feridosPelaMetade(eu).length ? '' : 'nenhum aliado a até 9 m está com metade dos PV ou menos.'),
    faz({ eu, contas }) {
      const curados = feridosPelaMetade(eu);
      curados.forEach(t => aplicaDanoDe(eu.id, t.id, Math.max(1, rolaExpressao('1d6').total + contas.m.car), '', 'Virar a Maré', true));
      avisaNaMesa('✨ Virar a Maré: ' + esc(nomesDosTokens(curados)) + '.');
    }
  },
  exaltado: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], CAMPEAO_EXALTADO, { src: eu.id, res: 'concussão, cortante e perfurante não mágico', n: 600, q: 'ini', anc: 'src' })
  },
  abjuracao: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (inimigosDoBotao(eu, 9).length === 1 && tokensMarcados().length ? '' : 'marque (🎯) uma criatura a até 9 m.'),
    faz({ eu, ficha, contas }) {
      const nivel = nivelNaClasse(ficha, 'clerigo');
      const [alvo] = inimigosDoBotao(eu, 9);
      const desafio = nivel >= 17 ? '4' : nivel >= 14 ? '3' : nivel >= 11 ? '2' : nivel >= 8 ? '1' : '1/2';
      pedeSalvaguarda({
        alvos: [alvo.id],
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Abjuração Arcana',
        cond: ['amedrontado'],
        src: eu.id,
        ef: { ...porUmMinuto(eu), sr: 1 }
      });
      const banimento = nivel >= 5 ? ' Se falhar, com ND até ' + desafio + ' e fora do plano de origem, é banido por 1 minuto.' : '';
      avisaNaMesa('✨ Abjuração Arcana só afeta celestial, corruptor, elemental ou fada; acaba se o alvo sofrer dano.' + banimento);
    }
  },
  desafiamorte: {
    faz: curaRolada('Desafiar a Morte', ({ contas }) => '1d8' + comSinal(contas.m.con))
  },
  indestrutivel: {
    eco: 'bo',
    faz: curaRolada('Vida Indestrutível', ({ ficha }) => '1d8+' + nivelNaClasse(ficha, 'bruxo'))
  },
  /* Ravenloft */
  conto: {
    eco: 'bo',
    faz: sorteiaConto
  },
  contar: {
    eco: 'ac',
    mesa: true,
    impede({ eu, ficha }) {
      const conto = CONTOS_DO_ALEM[ficha.conto.n - 1];
      const temInimigo = tokensMarcados().some(t => t.id !== eu.id && metrosEntre(eu, t) <= 9.1);
      return conto.inimigo && !temInimigo ? conto.n + ': marque (🎯) o alvo a até 9 m.' : '';
    },
    faz: contaOConto
  },
  pavor: {
    eco: 'bo',
    faz(situacao) {
      recebeDoLivro(situacao, rolaExpressao('1d10+' + nivelNaClasse(situacao.ficha, 'bruxo')).total, 'Forma do Pavor', true);
      ligaNaFicha('pavor', true);
      if (situacao.eu) pedeCondicoes([situacao.eu.id], [], FORMA_DO_PAVOR, { ...porUmMinuto(situacao.eu), livre: 1 });
    }
  },
  /* Volo e Mordenkainen */
  transforma: {
    eco: 'ac',
    faz: ativaTransformacaoDoAasimar
  },
  consumo: {
    mesa: true,
    faz({ eu, contas }) {
      const dano = Math.ceil(contas.lvl / 2);
      const perto = [...MAPA.toks.values()].filter(t => estaDePe(t) && metrosEntre(eu, t) <= 3.1);
      perto.forEach(t => aplicaDanoDe(eu.id, t.id, dano, 'radiante', 'Consumo Radiante'));
      avisaNaMesa('🔥 Consumo Radiante: ' + dano + ' radiante em ' + esc(nomesDosTokens(perto)) + '.');
    }
  },
  brilho: {
    mesa: true,
    impede: ({ eu }) => (perto3m(eu).length ? '' : 'ninguém a até 3 m.'),
    faz({ eu, contas }) {
      const perto = perto3m(eu);
      perto.forEach(t => aplicaDanoDe(eu.id, t.id, contas.pb, 'radiante', 'Brilho Interior'));
      avisaNaMesa('🔥 Brilho Interior: ' + contas.pb + ' radiante em ' + esc(nomesDosTokens(perto)) + '.');
    }
  },
  rainha: {
    eco: 'bo',
    mesa: true,
    faz({ eu, contas }) {
      comecaTeleporte(eu, 9, 'Bênção da Rainha Corvo');
      if (contas.lvl >= 3) pedeCondicoes([eu.id], [], 'Bênção da Rainha Corvo', { ...ateMeuProximoTurno(eu), res: 'todos' });
    }
  },
  /* kobold de 2014 */
  rastejar: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(3),
    faz: ({ eu }) => pedeCondicoes(idsDos(inimigosDoBotao(eu, 3)), [], 'Rastejar e Implorar', { ...ateMeuProximoTurno(eu, true), ac: 1 })
  },
  draconiano: {
    eco: 'bo',
    mesa: true,
    impede: semInimigos(3),
    faz: ({ eu }) => pedeCondicoes(idsDos(inimigosDoBotao(eu, 3)), [], 'Grito Draconiano', { ...ateMeuProximoTurno(eu), ac: 1 })
  },
  oculto: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], ['invisivel'], 'Passo Oculto', { ...ateMeuProximoTurno(eu), atk: 2 })
  },
  mandibulas: {
    eco: 'bo',
    faz(situacao) {
      const { ficha, contas } = situacao;
      const temporarios = ficha.sis === '2014' ? Math.max(1, contas.m.con) : contas.pb;
      recebeDoLivro(situacao, temporarios, 'Mandíbulas Famintas', true);
      mostraAviso('Mandíbulas Famintas: role o ataque de mordida. Se errar, tire os ' + temporarios + ' PV temporários.');
    }
  },
  agressivo: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => disparaDeNovo(eu)
  },
  felina: {
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Agilidade Felina', { ...ateOFimDesteTurno(eu), vel: 2 })
  },
  furiosadisp: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => disparaDeNovo(eu)
  },
  /* Novos Arquétipos */
  imortal: {
    eco: 'bo',
    impede: ({ ficha, contas }) => ((+ficha.pv.atual || 0) < contas.pv / 2 ? '' : 'só abaixo da metade dos PV.'),
    faz: situacao => recebeDoLivro(situacao, bonusDaFuriaImortal(situacao.ficha), 'Fúria Imortal')
  },
  bastiao: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(18),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 18)),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Bastião Incansável',
        cond: [],
        src: eu.id,
        ef: { ...porUmMinuto(eu), due: 1, rep: { at: 'sab', cd: cdDaClasse(contas, 'car') } }
      });
    }
  },
  pesadelo: {
    eco: 'ac',
    mesa: true,
    impede: () => (tokensMarcados().length === 1 ? '' : 'marque (🎯) um alvo.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(tokensMarcados()),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Pesadelo Interior',
        dano: { expr: '4d10', tipo: 'psíquico', metade: false },
        cond: [],
        src: eu.id
      });
      avisaNaMesa('👻 Pesadelo Interior: se falhar, o alvo também passa a ter medo de um aliado dele, à sua escolha.');
    }
  },
  ventocortante: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (tokensMarcados().some(t => t.id !== eu.id && metrosEntre(eu, t) <= 18.1) ? '' : 'marque (🎯) quem está na linha de 18 m.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 18)),
        at: 'des',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Vento Cortante',
        dano: { expr: '5d10', tipo: 'cortante', metade: true },
        cond: [],
        src: eu.id
      });
    }
  },
  elemento: {
    faz: escolheElemento
  },
  abracourso: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você está agarrando.'),
    faz: situacao => fereUm(situacao, '2d8' + comSinal(situacao.contas.m.for), 'concussão', 'Abraço Esmagador')
  },
  esmagamento: {
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 36) ? '' : 'marque (🎯) quem está preso no Abraço da Terra.'),
    faz: situacao => fereUm(situacao, '2d8' + comSinal(situacao.contas.m.sab), 'concussão', 'Esmagamento Rochoso')
  },
  vinganca: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 18) ? '' : 'marque (🎯) um alvo a até 18 m.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'car',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Marca da Vingança',
        cond: [],
        src: eu.id,
        ef: { ...porUmMinuto(eu), vul: 'radiante' }
      });
    }
  },
  fontesangue: {
    eco: 'ac',
    impede: ({ ficha, contas }) => (pontosDeFeiticaria(ficha, contas) ? '' : 'nenhum ponto de feitiçaria gasto.'),
    faz({ ficha, contas }) {
      const recurso = pontosDeFeiticaria(ficha, contas);
      const rolagem = rolaExpressao('1d6');
      mudaFicha(f => {
        f.res[recurso.id] -= 1;
        // o sangue é seu: não passa por resistências
        f.pv.atual = Math.max(0, (+f.pv.atual || 0) - rolagem.total);
      });
      mostraRolagem({ label: 'Fonte de Sangue', total: '−' + rolagem.total, det: 'PV · recuperou 1 ponto de feitiçaria', mudo: true });
    }
  },
  /* mais espécies */
  presente: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 9) ? '' : 'marque (🎯) um inimigo a até 9 m.'),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Presente Feérico', { ...ateMeuProximoTurno(eu), ac: 1, uma: 1 })
  },
  vampirica: {
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você mordeu, a até 1,5 m.'),
    faz(situacao) {
      const dano = fereUm(situacao, '1d4' + comSinal(situacao.contas.m.con), 'perfurante', 'Mordida Vampírica');
      recebeDoLivro(situacao, dano, 'Mordida Vampírica');
    }
  },
  /* Naga (Plane Shift: Amonkhet) */
  impulsonaga: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Impulso Veloz', { ...ateOFimDesteTurno(eu), vp: 1.5 })
  },
  venenonaga: {
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você mordeu, a até 1,5 m.'),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 1.5).id],
        at: 'con',
        cd: cdDaClasse(contas, 'con'),
        nome: 'Mordida da Naga',
        dano: { expr: '1d4', tipo: 'veneno', metade: false },
        src: eu.id
      })
  },
  constricao: {
    mesa: true,
    impede({ eu }) {
      if ([...MAPA.toks.values()].some(token => efeitosDoToken(token).some(e => e.src === eu.id && e.n === 'Constrição')))
        return 'você já está prendendo alguém.';
      return umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você acertou, a até 1,5 m.';
    },
    // esc = CD para escapar (disputaEscapa, mod/mesa/060); ao escapar, o efeito inteiro sai
    faz: ({ eu, contas }) =>
      pedeCondicoes([umInimigoPerto(eu, 1.5).id], ['agarrado', 'contido'], 'Constrição', { src: eu.id, livre: 1, esc: cdDaClasse(contas, 'for') })
  },
  /* vampiros de Plane Shift: Ixalan e Zendikar */
  bebersangue: {
    eco: 'ac',
    mesa: true,
    impede({ eu }) {
      const alvo = tokensMarcados().filter(token => token.id !== eu.id)[0];
      if (!alvo || metrosEntre(eu, alvo) > 1.6) return 'marque (🎯) o alvo, a até 1,5 m.';
      return !opostos(alvo, eu) || condicoesDe(alvo).some(c => ALVO_DA_SEDE.includes(c)) ? '' : 'o alvo precisa estar agarrado, contido ou incapacitado.';
    },
    faz: bebeSangue
  },
  asasvestigiais: {
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Asas Vestigiais', { ...ateOFimDesteTurno(eu), vv: contas.desl || 9 })
  }
};

/* quem não consegue se defender da Sede de Sangue */
const ALVO_DA_SEDE = ['agarrado', 'contido', 'incapacitado', 'paralisado', 'atordoado', 'inconsciente', 'petrificado'];

/* Sede de Sangue: ataque de FOR (Zendikar: FOR ou DES); quem não resiste (aliado) é acertado sempre */
function bebeSangue({ ficha, eu, contas }) {
  const [alvo] = tokensMarcados().filter(token => token.id !== eu.id);
  const deZendikar = ehDaEspecie(ficha, 'vampiro_zendikar');
  const atributo = deZendikar ? Math.max(contas.m.for, contas.m.des) : contas.m.for;
  const chances = vantagemNoAtaque(eu, alvo, { t: 'cac', n: 1.5 });
  const lado = Math.sign((chances.v.length ? 1 : 0) - (chances.d.length ? 1 : 0));
  const dados = [sorteiaFace(20), ...(lado ? [sorteiaFace(20)] : [])];
  const natural = lado < 0 ? Math.min(...dados) : Math.max(...dados);
  const total = natural + contas.pb + atributo;
  const ca = infoDoToken(alvo).ca;
  const acertou = !opostos(alvo, eu) || natural === 20 || (natural !== 1 && (ca == null || total >= ca));
  const necrotico = acertou ? rolaExpressao('1d6', natural === 20).total : 0;
  const resultado = acertou ? ` sofre 1 perfurante e ${necrotico} necrótico; os PV máximos caem ${necrotico} até o descanso longo` : ': errou';
  mostraRolagem({ label: 'Sede de Sangue', total, nat: natural, det: esc(`d20 ${dados.join(', ')} · ${nomeVisto(alvo)}${resultado}`) });
  if (!acertou) return;
  aplicaDanoDe(eu.id, alvo.id, 1, 'perfurante', 'Sede de Sangue');
  aplicaDanoDe(eu.id, alvo.id, necrotico, 'necrótico', 'Sede de Sangue');
  aplicaDanoDe(eu.id, eu.id, necrotico, '', 'Sede de Sangue', true);
  if (!deZendikar) pedeCondicoes([eu.id], [], 'Banquete de Sangue: vantagem em testes e salvaguardas de FOR e DES', { ...porUmMinuto(eu), vp: 3 });
}

/* Táticas de Matilha (kobold de 2014): vantagem se um aliado dele, de pé, está a até 1,5 m do alvo. Chamada por vantagemNoAtaque (mod/mesa/060) */
function taticasDeMatilha(atacante, alvo) {
  const ficha = atacante && alvo && infoDoToken(atacante).f;
  if (!ficha || ficha.sis !== '2014' || !ehDaEspecie(ficha, 'kobold')) return false;
  return [...MAPA.toks.values()].some(
    t =>
      t.id !== atacante.id &&
      t.id !== alvo.id &&
      !opostos(t, atacante) &&
      ladoDe(t) !== 'neu' &&
      estaDePe(t) &&
      !incapacitadoPor(t) &&
      metrosEntre(t, alvo) <= 1.6
  );
}
