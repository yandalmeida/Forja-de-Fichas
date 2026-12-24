/* ================= NET: PONTO DE ACESSO NO MAPA E REGRAS DO TURNO =================
   Ponto de acesso = token do mapa com dados.netp = id da arquitetura (o mestre põe pelo quadro da NET).
   Conectar só a até 6 m de um ponto de acesso dela; sair do alcance conectado é desconexão insegura (livro, p. 197):
   o netrunner sofre o efeito de todo Black ICE que encontrou e não derrubou.
   Turno: cada coisa feita na NET gasta 1 Ação na NET (Interface 1–3: 2; 4–6: 3; 7–9: 4; 10: 5); andar pela arquitetura não gasta.
   Em combate, só na vez do netrunner e o contador volta a cada rodada; fora de combate, o botão "Novo turno" zera o contador.
   Cada programa e cada nó de controle só uma vez por turno. Estado do turno em token.dados.net.ac = {k: turno, n: ações usadas,
   p: [programas usados], nos: [nós usados], sl: Slide já tentado}.
   Black ICE: ao encontrar, entra na perseguição (estado.perse = ['andar-n']) e segue o netrunner por toda a arquitetura até ser
   derrubado ou despistado com Slide; o REZ de um ICE vale para todos os netrunners (o menor registrado entre eles). */

const ALCANCE_DO_ACESSO = 6;
/* com o hardware Range Upgrade no deck, o alcance sobe para 8 m (livro) */
function alcanceDe(ficha) {
  return ficha && ficha.cp && ficha.cp.deck && (ficha.cp.deck.hw || []).includes('range') ? 8 : ALCANCE_DO_ACESSO;
}
const temHardware = (ficha, chave) => !!(ficha && ficha.cp && ficha.cp.deck && (ficha.cp.deck.hw || []).includes(chave));

/* ---------- ponto de acesso ---------- */
/* alcance do Scanner: o livro não dá um número. Padrão da Forja: 20 m (um andar de prédio); o mestre muda por arquitetura
   (dados.scanM, de 5 a 200 m) no painel de pontos de acesso. */
const ALCANCE_PADRAO_DO_SCANNER = 20;
function alcanceDoScanner(idArquitetura) {
  const arquitetura = typeof arquiteturaPorId === 'function' ? arquiteturaPorId(idArquitetura) : null;
  const metros = arquitetura && +arquitetura.dados.scanM;
  return metros > 0 ? metros : ALCANCE_PADRAO_DO_SCANNER;
}
/* ponto escondido (token oculto) só existe para o mestre até o Scanner de alguém revelar */
/* ponto escondido nem chega ao app do jogador (o banco esconde o token oculto); quem revela é o app do mestre, pelo Scanner */
function pontosDeAcesso(idArquitetura, inclusiveEscondidos) {
  const veTudo = inclusiveEscondidos || (SESSAO && SESSAO.souMestre);
  return [...MAPA.toks.values()].filter(t => t.dados && t.dados.netp === idArquitetura && (veTudo || !t.oculto));
}
/* com parede no meio (porta aberta não conta) o ponto não serve para conectar */
function distanciaAoAcesso(token, idArquitetura, { ignorarParede } = {}) {
  const pontos = pontosDeAcesso(idArquitetura).filter(ponto => ignorarParede || typeof cpNetParedeEntre !== 'function' || !cpNetParedeEntre(token, ponto));
  if (!token || !pontos.length) return Infinity;
  return Math.min(...pontos.map(ponto => cpMetros(token, ponto)));
}
function noAlcance(token, idArquitetura, ficha, opcoes) {
  return distanciaAoAcesso(token, idArquitetura, opcoes) <= alcanceDe(ficha || minhaFichaDeNetrunner());
}

/* ---------- quem pode conectar ---------- */
function motivoParaNaoConectar(ficha, token, idArquitetura) {
  if (!token) return 'Ponha o seu token no mapa primeiro (aba Mapa, Tokens, Meu token).';
  if (!ficha) return 'Escolha a sua ficha de Cyberpunk na aba Mesa.';
  if (ficha.cp.papel !== 'netrunner' || interfaceDe(ficha) < 1) return 'Só netrunners (com Interface) conectam na NET.';
  if (!ficha.cp.deck.q) return 'Sem cyberdeck não dá para conectar: escolha um na aba Papel.';
  if (espacosUsados(ficha) > espacosTotais(ficha)) return 'O deck passou dos espaços: tire programas ou hardware na aba Papel antes de conectar.';
  if (!pontosDeAcesso(idArquitetura).length) {
    return 'Nenhum ponto de acesso à vista: o mestre ainda não pôs um no mapa, ou ele está escondido. ' + 'Use o Scanner no painel do seu token para procurar.';
  }
  if (!noAlcance(token, idArquitetura, ficha) && noAlcance(token, idArquitetura, ficha, { ignorarParede: true })) {
    return 'Uma parede fica entre você e o ponto de acesso: chegue por outro lado (porta aberta não atrapalha).';
  }
  if (!noAlcance(token, idArquitetura, ficha)) {
    return (
      `Vá até o ponto de acesso no mapa: você está a ${distanciaAoAcesso(token, idArquitetura, { ignorarParede: true })} m e precisa estar` +
      ` a até ${alcanceDe(ficha)} m.`
    );
  }
  if (combateLigado() && typeof cpNetCarnalNaRodada === 'function' && cpNetCarnalNaRodada()) {
    return 'Você já fez uma Ação Carnal neste turno: conecte no próximo.';
  }
  const estado = estadoDo(token);
  if (estado && estado.a !== idArquitetura) return 'Você já está conectado em outra arquitetura: desconecte antes.';
  return '';
}

/* ---------- turno e Ações na NET ---------- */
function combateLigado() {
  const iniciativa = typeof objetoDaIniciativa === 'function' ? objetoDaIniciativa() : null;
  return iniciativa && iniciativa.dados && iniciativa.dados.on ? iniciativa : null;
}
/* rodada em combate (com o id do combate, para um combate novo não herdar o anterior) ou contador fora dele */
const chaveDaRodada = (iniciativa, mais = 0) => 'r' + ((iniciativa.dados.r || 1) + mais) + '@' + (iniciativa.dados.cid || '');
function chaveDoTurno(estado) {
  const iniciativa = combateLigado();
  return iniciativa ? chaveDaRodada(iniciativa) : 'livre' + ((estado.ac && estado.ac.livre) || 0);
}
function turnoDo(estado) {
  const chave = chaveDoTurno(estado);
  const atual = estado.ac && estado.ac.k === chave ? estado.ac : { k: chave, n: 0, p: [], nos: [], sl: false };
  return { ...atual, livre: (estado.ac && estado.ac.livre) || 0 };
}
/* devolve o motivo do bloqueio, ou '' se pode */
/* Ações na NET deste turno: pela Interface, menos 1 se um Wisp ou Vrizzbolt pegou (mínimo 2) */
function acoesDoTurno(ficha, estado) {
  const total = acoesNaNet(interfaceDe(ficha));
  return estado && estado.menos && estado.menos === chaveDoTurno(estado) ? Math.max(2, total - 1) : total;
}
/* a chave do turno seguinte (para efeitos que valem "no próximo turno") */
function proximaChave(estado) {
  const iniciativa = combateLigado();
  return iniciativa ? chaveDaRodada(iniciativa, 1) : 'livre' + (((estado.ac && estado.ac.livre) || 0) + 1);
}
/* número do turno (rodada em combate, contador fora dele): Kraken e Superglue valem até certo número */
function numeroDoTurno(estado) {
  const iniciativa = combateLigado();
  return iniciativa ? iniciativa.dados.r || 1 : (estado.ac && estado.ac.livre) || 0;
}
function travado(estado) {
  return !!(estado && estado.trava && estado.trava.ate >= numeroDoTurno(estado) && estado.trava.k === (combateLigado() ? 'r' : 'l'));
}
function motivoParaNaoAgir(ficha, estado, { programa, no, slide } = {}) {
  const token = meuTokenNaMesa();
  if (combateLigado() && !(typeof ehAVezDoToken === 'function' && ehAVezDoToken(token))) return 'Espere a sua vez na iniciativa.';
  /* livro: no turno, ou uma Ação Carnal ou as Ações na NET (o movimento vale nos dois casos) */
  if (combateLigado() && typeof cpNetCarnalNaRodada === 'function' && cpNetCarnalNaRodada()) {
    return 'Você já fez uma Ação Carnal neste turno: as Ações na NET voltam no próximo.';
  }
  const turno = turnoDo(estado);
  if (turno.n >= acoesDoTurno(ficha, estado)) return `Você já usou as ${turno.n} Ações na NET deste turno.`;
  if (programa && turno.p.includes(programa)) return 'Cada programa só pode ser usado uma vez por turno.';
  if (no != null && turno.nos.includes(no)) return 'Cada nó de controle só pode ser operado uma vez por turno.';
  if (slide && turno.sl) return 'Slide só uma vez por turno.';
  return '';
}
/* gasta uma Ação na NET (e marca o programa, o nó ou o Slide); devolve false e avisa se não pode */
async function usarAcao(ficha, extra = {}) {
  const estado = estadoDo(meuTokenNaMesa());
  if (!estado) return false;
  const motivo = motivoParaNaoAgir(ficha, estado, extra);
  if (motivo) {
    avisaNaMesa(motivo);
    return false;
  }
  const turno = turnoDo(estado);
  const novo = {
    ...turno,
    n: turno.n + 1,
    p: extra.programa ? [...turno.p, extra.programa] : turno.p,
    nos: extra.no != null ? [...turno.nos, extra.no] : turno.nos,
    sl: turno.sl || !!extra.slide
  };
  await mudarEstado(() => ({ ac: novo }));
  return true;
}
function turnoHTML(ficha, estado) {
  const turno = turnoDo(estado);
  const total = acoesDoTurno(ficha, estado);
  const emCombate = !!combateLigado();
  const vez = !emCombate || (typeof ehAVezDoToken === 'function' && ehAVezDoToken(meuTokenNaMesa()));
  const novo = emCombate ? '' : '<button class="btn sm ghost" data-a="netNovoTurno" title="Fora de combate: começa outro turno">⟳ Novo turno</button>';
  return (
    `<div class="row netturno"><span class="chip${turno.n >= total ? ' cpruim' : ''}">Ações na NET ` +
    `<b>${total - turno.n}</b> / ${total}</span>\n    <span class="mute">` +
    (emCombate ? (vez ? 'Sua vez' : 'Espere a sua vez') : 'Fora de combate') +
    `</span>${novo}</div>${efeitosHTML(estado)}`
  );
}

/* ---------- Black ICE compartilhado e perseguição ---------- */
/* REZ atual de um ICE ou inimigo: o menor registrado entre os netrunners da arquitetura (quem derrubou, derrubou para todos) */
function rezCompartilhado(idArquitetura, chave, maximo) {
  const valores = netrunnersEm(idArquitetura)
    .map(t => (estadoDo(t).ice || {})[chave])
    .filter(v => v != null);
  return valores.length ? Math.min(maximo, ...valores) : maximo;
}
function iceDaChave(arquitetura, chave) {
  const [andar, n] = chave.split('-');
  return blackIce(((arquitetura.dados.andares[+andar] || {}).ice || [])[+n]);
}
function iceAtras(arquitetura, estado) {
  return (estado.perse || []).filter(chave => {
    const programa = iceDaChave(arquitetura, chave);
    return programa && rezCompartilhado(arquitetura.id, chave, programa[5]) > 0;
  });
}

/* escolha do ataque: Zap ou um programa de ataque ativo do deck que ainda não foi usado neste turno */
function opcoesDeAtaque(ficha, estado, contraPessoa) {
  const turno = turnoDo(estado);
  const programas = ficha.cp.deck.progs
    .filter(p => p.on)
    .map(p => programaDoCatalogo(p.k))
    .filter(Boolean);
  const servem = programas.filter(p => (contraPessoa ? ['hellbolt', 'vrizzbolt'].includes(p[0]) : p[2] === 'ataque_prog'));
  return [['zap', 'Zap (1d6)'], ...servem.filter(p => !turno.p.includes(p[0])).map(p => [p[0], `${p[1]} (ATK ${p[3]})`])];
}
function seletorDeAtaque(ficha, estado, contraPessoa) {
  return (
    `<select data-netarma aria-label="Com o que atacar">` +
    opcoesDeAtaque(ficha, estado, contraPessoa)
      .map(([k, n]) => `<option value="${k}">${esc(n)}</option>`)
      .join('') +
    `</select>`
  );
}
function armaEscolhida(botao, ficha, contraPessoa) {
  const escolha = ((botao.closest('.netpr, .netand, .netperse') || document).querySelector('[data-netarma]') || {}).value || 'zap';
  if (escolha === 'zap') return null;
  const programa = programaDoCatalogo(escolha);
  const ativo = ficha.cp.deck.progs.some(p => p.k === escolha && p.on);
  if (!programa || !ativo) return null;
  return contraPessoa ? (['hellbolt', 'vrizzbolt'].includes(escolha) ? programa : null) : programa[2] === 'ataque_prog' ? programa : null;
}

function perseguicaoHTML(arquitetura, ficha, estado) {
  const atras = iceAtras(arquitetura, estado);
  if (!atras.length) return '';
  return (
    `<div class="netperse"><b>⚠ Black ICE atrás de você</b>` +
    atras
      .map(chave => {
        const programa = iceDaChave(arquitetura, chave);
        const rez = rezCompartilhado(arquitetura.id, chave, programa[5]);
        return (
          `<div class="row netpr"><span class="netice">${esc(programa[1])} ` +
          `<small>REZ ${rez}/${programa[5]} · andar ${+chave.split('-')[0] + 1}</small>` +
          `</span>\n      ${seletorDeAtaque(ficha, estado, false)}\n      ` +
          `<button class="btn sm" data-a="netContraIce" data-k="${chave}">🎯 Atacar</button>\n      ` +
          `<button class="btn sm ghost" data-a="netRoda" data-h="Slide" data-k="${chave}">Slide</button></div>`
        );
      })
      .join('') +
    `<small class="mute">O ICE segue você pela arquitetura até ser derrubado ou despistado com Slide. O mestre rola o` +
    ` ataque dele na vez dele.</small></div>`
  );
}

/* ---------- turno dos inimigos, nas mãos do mestre ---------- */
function inimigosParaMestreHTML(arquitetura) {
  const linhas = netrunnersEm(arquitetura.id).flatMap(token => {
    const estado = estadoDo(token);
    const nome = esc(infoDoToken(token).nome);
    const ice = iceAtras(arquitetura, estado).map(chave => {
      const programa = iceDaChave(arquitetura, chave);
      return `<button class="btn sm" data-a="netMestreIce" data-tok="${esc(token.id)}" data-k="${chave}">⚔ ${esc(programa[1])} ataca ${nome}</button>`;
    });
    const inimigos = arquitetura.dados.andares
      .map((andar, i) => [inimigoDoAndar(andar), i])
      .filter(([dados, i]) => dados && rezCompartilhado(arquitetura.id, i + '-d', dados[2]) > 0 && (dados[0] !== 'runner' || estado.andar === i))
      .flatMap(([dados, i]) =>
        ['', ...(dados[0] === 'runner' ? (dados[5] || []).filter(k => (programaDoCatalogo(k) || [])[2] === 'ataque_pes') : [])].map(
          chave =>
            `<button class="btn sm" data-a="netMestreZap" data-tok="${esc(token.id)}" data-i="${i}"` +
            ` data-p="${chave}">⚔ ${esc(dados[1])} usa ${chave ? esc(programaDoCatalogo(chave)[1]) : 'Zap'} em ${nome}</button>`
        )
      );
    return [...ice, ...inimigos];
  });
  if (!linhas.length) return '';
  return (
    `<div class="netmestre"><b>Vez dos inimigos</b>` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${linhas.join('')}</div>\n    ` +
    `<small class="mute">Na vez de cada um na iniciativa, toque no ataque. Demônios enxergam a arquitetura toda; o` +
    ` netrunner inimigo só quem está no andar dele.</small></div>`
  );
}

/* defesa do netrunner contra um ataque de inimigo da NET, rolada pelo app do mestre com a ficha do jogador */
function fichaDoToken(token) {
  const dados = token && token.membro && typeof fichaDoMembro === 'function' ? fichaDoMembro(token.membro) : null;
  return dados && dados.f && ehCpr(dados.f) ? dados.f : null;
}

/* ---------- desconexão insegura ---------- */
let desconectando = false;
async function desconexaoInsegura(motivo, semEste) {
  const token = meuTokenNaMesa();
  const ficha = minhaFichaDeNetrunner();
  const estado = estadoDo(token);
  const arquitetura = estado && arquiteturaPorId(estado.a);
  if (!token || !estado || desconectando) return;
  desconectando = true;
  try {
    const efeitos = [];
    if (arquitetura && ficha) {
      for (const chave of iceAtras(arquitetura, estado).filter(k => k !== semEste)) {
        efeitos.push(await iceAcertaComEfeito(token, ficha, iceDaChave(arquitetura, chave), chave, { semDerrubar: true }));
      }
    }
    await gravarEstado(token, null);
    anunciar(
      '⚡ Desconexão insegura: ' + infoDoToken(token).nome,
      '',
      esc(motivo) + (efeitos.length ? '<br>' + efeitos.join('<br>') : '<br>Nenhum Black ICE atrás.')
    );
    mesaRepinta(true);
  } finally {
    desconectando = false;
  }
}
/* chamado quando os tokens se mexem: conectado e fora do alcance de todos os pontos de acesso → desconexão insegura */
function vigiarDistancia() {
  const token = meuTokenNaMesa();
  const estado = estadoDo(token);
  if (!estado || !arquiteturaPorId(estado.a) || !pontosDeAcesso(estado.a).length) return;
  const ficha = minhaFichaDeNetrunner();
  /* conectado, só a distância conta (o livro fala de parede para conectar, não para quem já está dentro) */
  if (!noAlcance(token, estado.a, ficha, { ignorarParede: true }))
    desconexaoInsegura('Saiu do alcance do ponto de acesso (mais de ' + alcanceDe(ficha) + ' m).');
}

/* conectar pelo painel do token no mapa: grava o estado e abre o quadro da arquitetura */
async function conectarPeloMapa(idArquitetura) {
  await act.netConecta({ dataset: { id: idArquitetura } });
}

Object.assign(act, {
  async netNovoTurno() {
    if (combateLigado()) return;
    await mudarEstado(e => ({
      ac: { k: 'livre' + (((e.ac && e.ac.livre) || 0) + 1), n: 0, p: [], nos: [], sl: false, livre: ((e.ac && e.ac.livre) || 0) + 1 }
    }));
  },
  /* mestre põe um ponto de acesso: o quadro fecha e o próximo toque no mapa marca o lugar (075-net-no-mapa.js recebe o toque) */
  netPontoPoe(botao) {
    const arquitetura = arquiteturaPorId(botao.dataset.id);
    if (!SESSAO.souMestre || !arquitetura) return;
    /* lê o que está na tela agora (marcar e digitar já valem, sem outro passo) e guarda como padrão da arquitetura */
    const caixa = document.querySelector(`[data-netcampo=peOc][data-id="${arquitetura.id}"]`);
    const campoDv = document.querySelector(`[data-netcampo=peDv][data-id="${arquitetura.id}"]`);
    const escondido = caixa ? caixa.checked : !!arquitetura.dados.peOc;
    const dv = Math.max(1, Math.min(40, Math.round(+(campoDv ? campoDv.value : arquitetura.dados.peDv)) || 13));
    if (escondido !== !!arquitetura.dados.peOc || dv !== +arquitetura.dados.peDv) gravarArquitetura(arquitetura, { peOc: escondido, peDv: dv });
    if (typeof cpNetComecaAPor === 'function') cpNetComecaAPor({ a: arquitetura.id, nome: arquitetura.dados.nome || 'Ponto de acesso', oculto: escondido, dv });
  },
  /* mostrar ou esconder um ponto já posto (escondido, só o Scanner revela para os jogadores) */
  async netPontoVer(botao) {
    const ponto = MAPA.toks.get(botao.dataset.v);
    if (!SESSAO.souMestre || !ponto) return;
    const r = await gravaColunasDoToken(ponto.id, { oculto: !ponto.oculto });
    if (!(r && r.error)) ponto.oculto = !ponto.oculto;
    if (typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
    mesaRepinta(true);
  }
});
