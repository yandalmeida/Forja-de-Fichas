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

/* ---------- ponto de acesso ---------- */
function pontosDeAcesso(idArquitetura) {
  return [...MP.toks.values()].filter(t => t.dados && t.dados.netp === idArquitetura);
}
function distanciaAoAcesso(token, idArquitetura) {
  const pontos = pontosDeAcesso(idArquitetura);
  if (!token || !pontos.length) return Infinity;
  return Math.min(...pontos.map(ponto => cpMetros(token, ponto)));
}
function noAlcance(token, idArquitetura) {
  return distanciaAoAcesso(token, idArquitetura) <= ALCANCE_DO_ACESSO;
}

/* ---------- quem pode conectar ---------- */
function motivoParaNaoConectar(ficha, token, idArquitetura) {
  if (!token) return 'Ponha o seu token no mapa primeiro (aba Mapa, Tokens, Meu token).';
  if (!ficha) return 'Escolha a sua ficha de Cyberpunk na aba Mesa.';
  if (ficha.cp.papel !== 'netrunner' || interfaceDe(ficha) < 1) return 'Só netrunners (com Interface) conectam na NET.';
  if (!ficha.cp.deck.q) return 'Sem cyberdeck não dá para conectar: escolha um na aba Papel.';
  if (!pontosDeAcesso(idArquitetura).length) return 'O mestre ainda não pôs um ponto de acesso desta arquitetura no mapa.';
  if (!noAlcance(token, idArquitetura)) {
    return `Vá até o ponto de acesso no mapa: você está a ${distanciaAoAcesso(token, idArquitetura)} m e precisa estar a até ${ALCANCE_DO_ACESSO} m.`;
  }
  const estado = estadoDo(token);
  if (estado && estado.a !== idArquitetura) return 'Você já está conectado em outra arquitetura: desconecte antes.';
  return '';
}

/* ---------- turno e Ações na NET ---------- */
function combateLigado() {
  const iniciativa = typeof iniObj === 'function' ? iniObj() : null;
  return iniciativa && iniciativa.dados && iniciativa.dados.on ? iniciativa : null;
}
function chaveDoTurno(estado) {
  const iniciativa = combateLigado();
  return iniciativa ? 'r' + (iniciativa.dados.r || 1) : 'livre' + ((estado.ac && estado.ac.livre) || 0);
}
function turnoDo(estado) {
  const chave = chaveDoTurno(estado);
  const atual = estado.ac && estado.ac.k === chave ? estado.ac : {k: chave, n: 0, p: [], nos: [], sl: false};
  return {...atual, livre: (estado.ac && estado.ac.livre) || 0};
}
/* devolve o motivo do bloqueio, ou '' se pode */
function motivoParaNaoAgir(ficha, estado, {programa, no, slide} = {}) {
  const token = meuTokenNaMesa();
  if (combateLigado() && !(typeof iniVezTok === 'function' && iniVezTok(token))) return 'Espere a sua vez na iniciativa.';
  const turno = turnoDo(estado);
  if (turno.n >= acoesNaNet(interfaceDe(ficha))) return `Você já usou as ${turno.n} Ações na NET deste turno.`;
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
    sesAvisoTxt(motivo);
    return false;
  }
  const turno = turnoDo(estado);
  const novo = {
    ...turno,
    n: turno.n + 1,
    p: extra.programa ? [...turno.p, extra.programa] : turno.p,
    nos: extra.no != null ? [...turno.nos, extra.no] : turno.nos,
    sl: turno.sl || !!extra.slide,
  };
  await mudarEstado(() => ({ac: novo}));
  return true;
}
function turnoHTML(ficha, estado) {
  const turno = turnoDo(estado);
  const total = acoesNaNet(interfaceDe(ficha));
  const emCombate = !!combateLigado();
  const vez = !emCombate || (typeof iniVezTok === 'function' && iniVezTok(meuTokenNaMesa()));
  const novo = emCombate ? '' : '<button class="btn sm ghost" data-a="netNovoTurno" title="Fora de combate: começa outro turno">⟳ Novo turno</button>';
  return `<div class="row netturno"><span class="chip${turno.n >= total ? ' cpruim' : ''}">Ações na NET <b>${total - turno.n}</b> / ${total}</span>
    <span class="mute">${emCombate ? (vez ? 'Sua vez' : 'Espere a sua vez') : 'Fora de combate'}</span>${novo}</div>`;
}

/* ---------- Black ICE compartilhado e perseguição ---------- */
/* REZ atual de um ICE ou inimigo: o menor registrado entre os netrunners da arquitetura (quem derrubou, derrubou para todos) */
function rezCompartilhado(idArquitetura, chave, maximo) {
  const valores = netrunnersEm(idArquitetura).map(t => (estadoDo(t).ice || {})[chave]).filter(v => v != null);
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
  const programas = ficha.cp.deck.progs.filter(p => p.on).map(p => programaDoCatalogo(p.k)).filter(Boolean);
  const servem = programas.filter(p => (contraPessoa ? ['hellbolt', 'vrizzbolt'].includes(p[0]) : p[2] === 'ataque_prog'));
  return [['zap', 'Zap (1d6)'], ...servem.filter(p => !turno.p.includes(p[0])).map(p => [p[0], `${p[1]} (ATK ${p[3]})`])];
}
function seletorDeAtaque(ficha, estado, contraPessoa) {
  return `<select data-netarma aria-label="Com o que atacar">${opcoesDeAtaque(ficha, estado, contraPessoa)
    .map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`;
}
function armaEscolhida(botao, ficha, contraPessoa) {
  const escolha = ((botao.closest('.netand, .netperse') || document).querySelector('[data-netarma]') || {}).value || 'zap';
  if (escolha === 'zap') return null;
  const programa = programaDoCatalogo(escolha);
  const ativo = ficha.cp.deck.progs.some(p => p.k === escolha && p.on);
  if (!programa || !ativo) return null;
  return contraPessoa ? (['hellbolt', 'vrizzbolt'].includes(escolha) ? programa : null) : (programa[2] === 'ataque_prog' ? programa : null);
}

function perseguicaoHTML(arquitetura, ficha, estado) {
  const atras = iceAtras(arquitetura, estado);
  if (!atras.length) return '';
  return `<div class="netperse"><b>⚠ Black ICE atrás de você</b>${atras.map(chave => {
    const programa = iceDaChave(arquitetura, chave);
    const rez = rezCompartilhado(arquitetura.id, chave, programa[5]);
    return `<div class="row netpr"><span class="netice">${esc(programa[1])} <small>REZ ${rez}/${programa[5]} · andar ${+chave.split('-')[0] + 1}</small></span>
      ${seletorDeAtaque(ficha, estado, false)}
      <button class="btn sm" data-a="netContraIce" data-k="${chave}">🎯 Atacar</button>
      <button class="btn sm ghost" data-a="netRoda" data-h="Slide" data-k="${chave}">Slide</button></div>`;
  }).join('')}<small class="mute">O ICE segue você pela arquitetura até ser derrubado ou despistado com Slide. O mestre rola o ataque dele na vez dele.</small></div>`;
}

/* ---------- turno dos inimigos, nas mãos do mestre ---------- */
function inimigosParaMestreHTML(arquitetura) {
  const linhas = netrunnersEm(arquitetura.id).flatMap(token => {
    const estado = estadoDo(token);
    const nome = esc(mpInfo(token).nome);
    const ice = iceAtras(arquitetura, estado).map(chave => {
      const programa = iceDaChave(arquitetura, chave);
      return `<button class="btn sm" data-a="netMestreIce" data-tok="${esc(token.id)}" data-k="${chave}">⚔ ${esc(programa[1])} ataca ${nome}</button>`;
    });
    const inimigos = arquitetura.dados.andares.map((andar, i) => [inimigoDoAndar(andar), i]).filter(([dados, i]) =>
      dados && rezCompartilhado(arquitetura.id, i + '-d', dados[2]) > 0 && (dados[0] !== 'runner' || estado.andar === i))
      .map(([dados, i]) => `<button class="btn sm" data-a="netMestreZap" data-tok="${esc(token.id)}" data-i="${i}">⚔ ${esc(dados[1])} usa Zap em ${nome}</button>`);
    return [...ice, ...inimigos];
  });
  if (!linhas.length) return '';
  return `<div class="netmestre"><b>Vez dos inimigos</b><div class="row" style="gap:6px;flex-wrap:wrap">${linhas.join('')}</div>
    <small class="mute">Na vez de cada um na iniciativa, toque no ataque. Demônios enxergam a arquitetura toda; o netrunner inimigo só quem está no andar dele.</small></div>`;
}

/* defesa do netrunner contra um ataque de inimigo da NET, rolada pelo app do mestre com a ficha do jogador */
function fichaDoToken(token) {
  const dados = token && token.membro && typeof mpFicha === 'function' ? mpFicha(token.membro) : null;
  return dados && dados.f && ehCpr(dados.f) ? dados.f : null;
}

/* ---------- desconexão insegura ---------- */
let desconectando = false;
async function desconexaoInsegura(motivo) {
  const token = meuTokenNaMesa();
  const ficha = minhaFichaDeNetrunner();
  const estado = estadoDo(token);
  const arquitetura = estado && arquiteturaPorId(estado.a);
  if (!token || !estado || desconectando) return;
  desconectando = true;
  try {
    const efeitos = arquitetura && ficha ? iceAtras(arquitetura, estado).map(chave => iceAcerta(token, ficha, iceDaChave(arquitetura, chave))) : [];
    await gravarEstado(token, null);
    anunciar('⚡ Desconexão insegura: ' + mpInfo(token).nome, '', esc(motivo) + (efeitos.length ? '<br>' + efeitos.join('<br>') : '<br>Nenhum Black ICE atrás.'));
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
  if (!noAlcance(token, estado.a)) desconexaoInsegura('Saiu do alcance do ponto de acesso (mais de ' + ALCANCE_DO_ACESSO + ' m).');
}

/* conectar pelo painel do token no mapa: grava o estado e abre o quadro da arquitetura */
async function conectarPeloMapa(idArquitetura) {
  await act.netConecta({dataset: {id: idArquitetura}});
}

Object.assign(act, {
  async netNovoTurno() {
    if (combateLigado()) return;
    await mudarEstado(e => ({ac: {k: 'livre' + (((e.ac && e.ac.livre) || 0) + 1), n: 0, p: [], nos: [], sl: false, livre: ((e.ac && e.ac.livre) || 0) + 1}}));
  },
  /* mestre põe um ponto de acesso da arquitetura no mapa (no centro da tela; depois é só arrastar) */
  async netPontoNovo(botao) {
    const arquitetura = arquiteturaPorId(botao.dataset.id);
    if (!SES.souMestre || !arquitetura) return;
    await mpNovoTok({nome: '⚡ ' + (arquitetura.dados.nome || 'Ponto de acesso'), cor: '#06b6d4', tam: 1, dados: {netp: arquitetura.id}});
    sesAvisoTxt('Ponto de acesso no mapa: arraste até o lugar certo (um terminal, uma tomada de rede).');
    mesaRepinta(true);
  },
  /* ataque do Black ICE que persegue um netrunner: ATK + 1d10 contra Interface + 1d10 do netrunner */
  netMestreIce(botao) {
    const token = MP.toks.get(botao.dataset.tok);
    const estado = estadoDo(token);
    const arquitetura = estado && arquiteturaPorId(estado.a);
    const ficha = fichaDoToken(token);
    const programa = arquitetura && iceDaChave(arquitetura, botao.dataset.k);
    if (!SES.souMestre || !programa || !ficha) return;
    const ataque = cpRola(programa[3]);
    const defesa = cpRola(interfaceDe(ficha) + cpCalc(ficha).mod);
    const acertou = ataque.total > defesa.total;
    anunciar(programa[1] + ' ataca ' + mpInfo(token).nome, ataque.total, `ATK ${programa[3]} + 1d10 = ${ataque.total} contra Interface + 1d10 = ${defesa.total}<br>`
      + (acertou ? iceAcerta(token, ficha, programa) : 'Aguentou.'));
  },
  /* Zap de um demônio ou do netrunner inimigo: Interface + 1d10 contra Interface + 1d10, 1d6 no cérebro (Armor ativo tira 4) */
  netMestreZap(botao) {
    const token = MP.toks.get(botao.dataset.tok);
    const estado = estadoDo(token);
    const arquitetura = estado && arquiteturaPorId(estado.a);
    const ficha = fichaDoToken(token);
    const dados = arquitetura && inimigoDoAndar(arquitetura.dados.andares[+botao.dataset.i]);
    if (!SES.souMestre || !dados || !ficha) return;
    const ataque = cpRola(dados[3]);
    const defesa = cpRola(interfaceDe(ficha) + cpCalc(ficha).mod);
    let detalhe = `Interface ${dados[3]} + 1d10 = ${ataque.total} contra Interface + 1d10 = ${defesa.total}<br>`;
    if (ataque.total > defesa.total) {
      const rolagem = cpDanoRolaTx(cpDanoLe('1d6'));
      const dano = Math.max(0, rolagem.v - (boosterAtivo(ficha, 'armor') ? 4 : 0));
      if (dano) danoAplica(token.id, dano, '', dados[1]);
      detalhe += `<span class="cpconta">${rolagem.tx}</span>${boosterAtivo(ficha, 'armor') ? ' − 4 (Armor)' : ''} → <b>${dano}</b> no cérebro`;
    } else {
      detalhe += 'Aguentou.';
    }
    anunciar(dados[1] + ' usa Zap em ' + mpInfo(token).nome, ataque.total, detalhe);
  },
});

/* o que o resto do site usa deste módulo (pelo objeto que modulo('net') devolve) */
export {netHTML, espacosTotais, espacosUsados, acoesNaNet, velocidadeDe, mesaNetHTML, mesaAbre, mesaRepinta, gerarAndares, ordemDeLeitura, ultimoAndar,
  vigiarDistancia, conectarPeloMapa, pontosDeAcesso, noAlcance, motivoParaNaoConectar, ALCANCE_DO_ACESSO};
