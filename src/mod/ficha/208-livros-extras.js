/* ---------- Livros extras (bloco K da frente automacao-dnd) ----------
   Costa da Espada (scag), Ravenloft (vrgr), Novos Arquétipos (na) e as espécies de Volo e Mordenkainen.
   - ACOES_DOS_LIVROS: o que se usa com um botão. O botão aparece ao lado do recurso que gasta (botoesDosLivrosExtras, chamada por
     botoesDaSubclasseNoRecurso, 198) ou, se não gasta nada, no cartão "Ações da subclasse e da espécie" (acoesDosLivrosHTML, chamada
     ao lado de recursosHTML, 020). Toque no botão: act.livroacao → usaAcaoDoLivro.
   - o resto são funções chamadas de um ponto só cada; o comentário de cada uma diz de onde.
   temSubclasse e recursoPorNome vêm de 40-ficha/192. */

function usaAcaoDoLivro(id, pontos) {
  const ficha = fichaAberta();
  const acao = ACOES_DOS_LIVROS.find(a => a.id === id);
  if (!ficha || soLeitura || !acao || !acao.quando(ficha)) return;
  const contas = calcula(ficha);
  const recurso = recursoDaAcao(ficha, acao, contas);
  const eu = (SESSAO && tokenDaFichaAberta()) || null;
  const nome = acao.recurso && acao.n.length < 18 && recurso ? recurso.n : acao.n;
  if (acao.recurso && (!recurso || usosQueSobram(ficha, recurso) < (pontos || 1))) return mostraAviso(nome + ': sem usos até o descanso.');
  if (acao.mesa && !eu) return mostraAviso(nome + ': use na mesa, com o seu token no mapa. ' + acao.dica + '.');
  const situacao = { ficha, contas, eu, recurso, pontos };
  const falta = acao.impede ? acao.impede(situacao) : '';
  if (falta) return mostraAviso(nome + ': ' + falta);
  if (acao.quantos && !pontos) return perguntaQuantos(acao, Math.min(acao.quantos, usosQueSobram(ficha, recurso)));
  const usa = () => {
    if (recurso)
      mudaFicha(f => {
        f.res = { ...(f.res || {}), [recurso.id]: (+(f.res || {})[recurso.id] || 0) + (pontos || 1) };
      });
    acao.faz(situacao);
  };
  if (!eu || !acao.eco) return usa();
  pedeAcao(
    acao.eco,
    gasto => {
      gastaAcao(gasto, eu);
      usa();
    },
    { src: eu }
  );
}
function perguntaQuantos(acao, maximo) {
  const botoes = Array.from({ length: maximo }, (_, i) => `<button class="btn" data-a="livroacao" data-v="${acao.id}" data-q="${i + 1}">${i + 1}</button>`);
  abreJanela(`<h3>${acao.n}</h3><p class="mute">${acao.dica}. Quantos pontos?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`);
}
Object.assign(act, {
  livroacao(botao) {
    if (botao.dataset.q) fechaJanela();
    usaAcaoDoLivro(botao.dataset.v, +botao.dataset.q || 0);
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
  const deBardo = !magia.cls || magia.cls === 'bardo';
  return deBardo && ehDoLivro(ficha, 'bardo', 'vrgr_espiritos', 6) ? '+1d6' : '';
}

/* ---- depois de rolar o dano de um ataque, com arma ou magia (rolaDanoNosAlvos, mod/nucleo/900) ----
   Forma do Pavor: 1×/turno, o primeiro acertado faz SAB ou fica amedrontado */
function depoisDoDanoDosLivros(pendente) {
  const ficha = SESSAO && fichaAberta();
  const eu = ficha && tokenDaFichaAberta();
  const [alvo] = pendente.alvos || [];
  if (!eu || !alvo || !pendente.atq || !(ficha.dmgX || {}).pavor || !ehDoLivro(ficha, 'bruxo', 'vrgr_mortovivo', 1) || situacaoUsou(eu, 'pavor')) return;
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
  const paga = recurso => {
    ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  };
  const ki = ehDoLivro(ficha, 'monge', 'scag_longamorte', 11) && recursosDaFicha(ficha, contas).find(r => r.id === 'ki');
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
