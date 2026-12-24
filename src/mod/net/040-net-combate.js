/* ================= NET COMO COMBATE =================
   Black ICE e demônios entram sozinhos na iniciativa (livro, p. 205 e 211): o ICE encontrado entra no topo da fila, um número
   acima de quem tinha a maior iniciativa; o demônio entra quando um netrunner conecta na arquitetura dele. Quem cuida disso é o
   app do mestre (só ele grava a iniciativa dos inimigos). Na vez de um deles, o mestre vê um painel com o ataque pronto.

   O ataque do mestre vira um aviso ('neta') para o netrunner atingido: o app dele mostra o golpe em tela cheia e aplica na
   própria ficha o que o ICE faz além do dano (fogo, atributos, programa destruído, travas). O dano no cérebro o mestre já aplica.

   Também aqui: Scanner (o mestre revela os pontos escondidos que o resultado alcança), fogo do Hellhound e fundo animado da NET. */

/* dano direto no cérebro de cada Black ICE antipessoal (Liche e Scorpion rolam 1d6, mas para baixar atributo) */
const DANO_NO_CEREBRO = { giant: '3d6', hellhound: '2d6', kraken: '3d6', raven: '1d6', wisp: '1d6', hellbolt: '2d6', vrizzbolt: '1d6' };
/* programas de ataque do netrunner inimigo que fazem o mesmo que um Black ICE (o efeito na ficha é aplicado igual) */
const MESMO_EFEITO = { hellbolt: 'hellhound', vrizzbolt: 'wisp', nervescrub: 'liche', deckkrash: 'giant' };
const DEFENSORES = ['armor', 'flak', 'shield'];
const UMA_HORA = 3600 * 1000;
const sorteia = lista => (lista.length ? lista[Math.floor(Math.random() * lista.length)] : null);

/* ---------- efeitos na ficha do netrunner (rodam no app dele, dono da ficha) ---------- */
function efeitosAtivos(ficha) {
  return ((ficha && ficha.cp && ficha.cp.efx) || []).filter(e => !e.ate || e.ate > Date.now());
}
function guardarEfeito(ficha, efeito) {
  ficha.cp.efx = [...efeitosAtivos(ficha).filter(e => e.n !== efeito.n), efeito];
}

/* programa ativo do deck que um Black ICE antiprograma atinge: o pedido pelo mestre ou um ao acaso */
function alvoNoDeck(ficha, pedido) {
  const ativos = ficha.cp.deck.progs
    .map((item, i) => [item, i])
    .filter(([item]) => {
      const programa = programaDoCatalogo(item.k);
      return item.on && programa && programa[5] > 0 && (+item.rez || 0) > 0;
    });
  if (pedido) {
    const certo = ativos.find(([item, i]) => item.k === pedido.k && i === pedido.i) || ativos.find(([item]) => item.k === pedido.k);
    if (certo) return certo;
  }
  return sorteia(ativos);
}
/* tira REZ de um programa; zerado, ele é destruído (o Backup Drive guarda programas comuns para reinstalar depois) */
function ferirPrograma(ficha, ice, pedido, dano) {
  const alvo = alvoNoDeck(ficha, pedido);
  if (!alvo) return 'Nenhum programa ativo no deck: o ' + esc(ice[1]) + ' não tem o que atacar.';
  const [item, indice] = alvo;
  const programa = programaDoCatalogo(item.k);
  const rolagem = dano == null ? cpDanoRolaTexto(cpLeDano(ice[8] || '1d6')) : { v: dano, tx: String(dano) };
  item.rez = Math.max(0, (+item.rez || 0) - rolagem.v);
  let linha = `${esc(programa[1])} perde <span class="cpconta">${rolagem.tx}</span> de REZ`;
  if (item.rez <= 0) {
    if (temHardware(ficha, 'backup') && !ehBlackIce(programa)) {
      item.on = false;
      linha += ' → <b>destruído</b>, mas o Backup Drive guardou uma cópia (reinstale com uma Ação Carnal)';
    } else {
      ficha.cp.deck.progs.splice(indice, 1);
      linha += ' → <b>destruído</b>';
    }
  } else {
    linha += ` (sobra ${item.rez})`;
  }
  cpSalvaFicha(ficha);
  return linha;
}
/* dano no cérebro: direto nos PV; o programa Armor ativo tira 4 */
function danoNoCerebro(token, ficha, ice) {
  const dados = DANO_NO_CEREBRO[ice[0]];
  if (!dados) return null;
  const rolagem = cpDanoRolaTexto(cpLeDano(dados));
  const armor = ficha && boosterAtivo(ficha, 'armor') ? 4 : 0;
  const dano = Math.max(0, rolagem.v - armor);
  if (dano) danoAplica(token.id, dano, '', ice[1]);
  return { dano, linha: `<span class="cpconta">${rolagem.tx}</span>${armor ? ' − 4 (Armor)' : ''} → <b>${dano}</b> no cérebro` };
}

/* o que cada Black ICE faz ao acertar, além do dano: recebe a situação e escreve em linhas o que aconteceu */
const EFEITOS_DO_ICE = {
  poisonflatline({ ficha, linhas }) {
    const comuns = ficha.cp.deck.progs.map((item, i) => [item, i]).filter(([item]) => !ehBlackIce(programaDoCatalogo(item.k) || [0, 0, '']));
    const alvo = sorteia(comuns);
    if (alvo) {
      ficha.cp.deck.progs.splice(alvo[1], 1);
      cpSalvaFicha(ficha);
      linhas.push(`<b>${esc((programaDoCatalogo(alvo[0].k) || [0, alvo[0].k])[1])}</b> foi destruído no seu deck`);
    } else linhas.push('Seu deck não tinha programa comum para destruir');
  },
  async superglue({ linhas, estado }) {
    if (estado) {
      const rodadas = d(6);
      await mudarEstado(() => ({ trava: { k: combateLigado() ? 'r' : 'l', ate: numeroDoTurno(estado) + rodadas, n: 'Superglue' } }));
      linhas.push(`Por ${rodadas} rodada${rodadas > 1 ? 's' : ''} você não desce nem desconecta com segurança`);
    }
  },
  asp({ ficha, linhas }) {
    const alvo = sorteia(ficha.cp.deck.progs.map((item, i) => [item, i]));
    if (alvo) {
      const nome = (programaDoCatalogo(alvo[0].k) || [0, alvo[0].k])[1];
      ficha.cp.deck.progs.splice(alvo[1], 1);
      cpSalvaFicha(ficha);
      linhas.push(`<b>${esc(nome)}</b> foi destruído no seu deck`);
    } else linhas.push('Seu deck não tinha programas para destruir');
  },
  giant({ ficha, linhas, nome, chave, semDerrubar }) {
    if (semDerrubar) return;
    if (temHardware(ficha, 'krash')) linhas.push('KRASH Barrier: você não foi derrubado');
    else {
      linhas.push('<b>Derrubado da NET</b>: desconexão insegura');
      setTimeout(() => desconexaoInsegura('O ' + nome + ' derrubou você da NET.', chave), 300);
    }
  },
  hellhound({ ficha, linhas }) {
    if (temHardware(ficha, 'insulated')) linhas.push('Fiação Isolada: nada pegou fogo');
    else {
      guardarEfeito(ficha, { n: 'Fogo', fogo: true, k: '' });
      cpSalvaFicha(ficha);
      linhas.push('🔥 <b>Deck e roupa pegando fogo</b>: 2 de dano por turno até gastar uma Ação Carnal para apagar');
    }
  },
  async kraken({ linhas, estado }) {
    if (estado) {
      await mudarEstado(() => ({ trava: { k: combateLigado() ? 'r' : 'l', ate: numeroDoTurno(estado) + 1, n: 'Kraken' } }));
      linhas.push('Até o fim do seu próximo turno você não desce nem desconecta com segurança');
    }
  },
  liche({ ficha, linhas, nome }) {
    const [a, b, c] = [d(6), d(6), d(6)];
    guardarEfeito(ficha, { n: nome, at: { int: -a, ref: -b, des: -c }, ate: Date.now() + UMA_HORA });
    cpSalvaFicha(ficha);
    linhas.push(`Por 1 hora: INT −${a}, REF −${b}, DES −${c} (mínimo 1)`);
  },
  raven({ ficha, linhas }) {
    const ligados = ficha.cp.deck.progs.filter(item => item.on && DEFENSORES.includes(item.k));
    const alvo = sorteia(ligados);
    if (alvo) {
      alvo.on = false;
      cpSalvaFicha(ficha);
      linhas.push(`<b>${esc(programaDoCatalogo(alvo.k)[1])}</b> foi desligado`);
    }
  },
  scorpion({ ficha, linhas }) {
    const queda = d(6);
    guardarEfeito(ficha, { n: 'Scorpion', at: { mov: -queda }, ate: Date.now() + UMA_HORA });
    cpSalvaFicha(ficha);
    linhas.push(`Por 1 hora: MOV −${queda} (mínimo 1)`);
  },
  async skunk({ linhas, estado, chave }) {
    if (estado) {
      await mudarEstado(e => ({ sk: [...new Set([...(e.sk || []), chave])] }));
      linhas.push('Slide com −2 até este Skunk ser derrubado');
    }
  },
  async wisp({ linhas, estado }) {
    if (estado) {
      const turno = turnoDo(estado);
      /* se você já está agindo neste turno, a perda fica para o próximo */
      const alvo = turno.n > 0 ? proximaChave(estado) : chaveDoTurno(estado);
      await mudarEstado(() => ({ menos: alvo }));
      linhas.push('−1 Ação na NET no seu próximo turno (mínimo 2)');
    }
  }
};
/* o que cada Black ICE antipessoal faz além do dano (textos do catálogo; os números vêm do livro) */
async function efeitoDoIce(token, ficha, ice, chave, { semDerrubar } = {}) {
  const situacao = { ficha, chave, semDerrubar, nome: ice[1], estado: estadoDo(token), linhas: [] };
  const efeito = EFEITOS_DO_ICE[MESMO_EFEITO[ice[0]] || ice[0]];
  if (efeito) await efeito(situacao);
  return situacao.linhas;
}
/* o ICE pegou o netrunner pelas mãos dele (emboscada ao descer, desconexão insegura): dano e efeito, tudo aqui */
async function iceAcertaComEfeito(token, ficha, ice, chave, opcoes = {}) {
  const linhas = [`<b>${esc(ice[1])}</b>: ${esc(ice[6])}`];
  if (ice[2] === 'bice_prog') {
    linhas.push(ferirPrograma(ficha, ice, null, null));
    return linhas.join('<br>');
  }
  const cerebro = danoNoCerebro(token, ficha, ice);
  if (cerebro) linhas.push(cerebro.linha);
  linhas.push(...(await efeitoDoIce(token, ficha, ice, chave, opcoes)));
  return linhas.join('<br>');
}

/* ---------- golpe em tela cheia para quem foi atingido ---------- */
/* cartão próprio (o resultado comum some quando chega a vez de alguém): fica até fechar ou por 20 segundos */
let golpeSome = 0;
function mostrarGolpe(rotulo, total, detalhe) {
  let cartao = $('#netgolpecard');
  if (!cartao) {
    cartao = document.createElement('div');
    cartao.id = 'netgolpecard';
    cartao.setAttribute('role', 'alert');
    document.body.appendChild(cartao);
  }
  cartao.innerHTML =
    `<button class="tclose" data-a="netGolpeFecha" aria-label="Fechar o aviso">✕</button>` +
    `<small>NET · você foi atacado</small>\n    <b>${esc(rotulo)}</b>` +
    (total !== '' && total != null ? `<div class="netgt">${esc(String(total))}</div>` : '') +
    `<div class="netgd">${detalhe}</div>`;
  clearTimeout(golpeSome);
  golpeSome = setTimeout(() => cartao.remove(), 20000);
  const flash = document.createElement('div');
  flash.className = 'netgolpe';
  flash.setAttribute('aria-hidden', 'true');
  flash.innerHTML = `<b>${esc(rotulo)}</b>`;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 1600);
  if (navigator.vibrate) navigator.vibrate([90, 60, 160]);
}

/* ---------- ataques dos inimigos, rolados pelo app do mestre ---------- */
async function avisarAlvo(token, aviso) {
  await gravaObjeto({ id: 'neta' + uid(), tipo: 'neta', dados: { alvo: token.id, u: token.membro || null, ts: Date.now(), ...aviso } });
}
async function atacarComIce(token, chave) {
  const estado = estadoDo(token);
  const arquitetura = estado && arquiteturaPorId(estado.a);
  const ficha = fichaDoToken(token);
  const ice = arquitetura && iceDaChave(arquitetura, chave);
  if (!SESSAO.souMestre || !ice) return false;
  if (!ficha) {
    avisaNaMesa('Não dá para ver a ficha de ' + infoDoToken(token).nome + ': peça para ela ficar visível na mesa.');
    return false;
  }
  const rotulo = ice[1] + ' ataca ' + infoDoToken(token).nome;
  const ataque = cpRolaDado(ice[3]);
  if (ice[2] === 'bice_prog') {
    /* antiprograma: mira um programa ativo ao acaso, ATK + 1d10 contra a DEF do programa + 1d10 */
    const alvo = alvoNoDeck(ficha);
    if (!alvo) {
      anunciar(rotulo, '', 'Nenhum programa ativo no deck: o ICE não tem alvo neste turno.');
      return true;
    }
    const programa = programaDoCatalogo(alvo[0].k);
    const defesa = cpRolaDado(programa[4]);
    let detalhe = `ATK ${ice[3]} + 1d10 = ${ataque.total} contra ${esc(programa[1])} (DEF ${programa[4]} + 1d10 = ${defesa.total})<br>`;
    if (ataque.total > defesa.total) {
      const rolagem = cpDanoRolaTexto(cpLeDano(ice[8] || '1d6'));
      detalhe += `Acertou: <span class="cpconta">${rolagem.tx}</span> de REZ em ${esc(programa[1])}`;
      await avisarAlvo(token, {
        rotulo: '⚠ ' + rotulo,
        total: ataque.total,
        det: detalhe,
        ice: ice[0],
        k: chave,
        prog: { k: alvo[0].k, i: alvo[1], dano: rolagem.v }
      });
    } else detalhe += `${esc(programa[1])} aguentou.`;
    anunciar(rotulo, ataque.total, detalhe);
    return true;
  }
  const defesa = cpRolaDado(interfaceDe(ficha) + cpCalcula(ficha).mod);
  let detalhe = `ATK ${ice[3]} + 1d10 = ${ataque.total} contra Interface + 1d10 = ${defesa.total}<br>`;
  if (ataque.total > defesa.total) {
    const cerebro = danoNoCerebro(token, ficha, ice);
    detalhe += `<b>Acertou</b>: ${esc(ice[6])}${cerebro ? '<br>' + cerebro.linha : ''}`;
    await avisarAlvo(token, { rotulo: '⚠ ' + rotulo, total: ataque.total, det: detalhe, ice: ice[0], k: chave, efeito: true });
  } else detalhe += `${esc(infoDoToken(token).nome)} aguentou.`;
  anunciar(rotulo, ataque.total, detalhe);
  return true;
}
/* Zap de demônio ou ataque de netrunner inimigo (Zap ou um programa dele): Interface (+ ATK do programa) + 1d10 contra
   Interface + 1d10 do alvo. Flak do alvo zera o ATK de programa comum; Shield segura o primeiro dano no cérebro de programa
   comum e desliga; Armor tira 4. O resto do efeito (fogo, atributos, trava, programa destruído) o app do alvo aplica. */
async function atacarComZap(token, indiceDoAndar, chaveDoPrograma = '') {
  const estado = estadoDo(token);
  const arquitetura = estado && arquiteturaPorId(estado.a);
  const ficha = fichaDoToken(token);
  const dados = arquitetura && inimigoDoAndar(arquitetura.dados.andares[indiceDoAndar]);
  if (!SESSAO.souMestre || !dados) return false;
  if (!ficha) {
    avisaNaMesa('Não dá para ver a ficha de ' + infoDoToken(token).nome + ': peça para ela ficar visível na mesa.');
    return false;
  }
  const programa = chaveDoPrograma && dados[0] === 'runner' && (dados[5] || []).includes(chaveDoPrograma) ? programaDoCatalogo(chaveDoPrograma) : null;
  const nomeDoAtaque = programa ? programa[1] : 'Zap';
  const rotulo = dados[1] + ' usa ' + nomeDoAtaque + ' em ' + infoDoToken(token).nome;
  const flak = programa && boosterAtivo(ficha, 'flak');
  const atk = programa && !flak ? +programa[3] || 0 : 0;
  const ataque = cpRolaDado(dados[3] + atk);
  const defesa = cpRolaDado(interfaceDe(ficha) + cpCalcula(ficha).mod);
  let detalhe =
    `Interface ${dados[3]}${programa ? ` + ATK ${atk}${flak ? ' (Flak)' : ''}` : ''} + 1d10 = ${ataque.total} contra` +
    ` Interface + 1d10 = ${defesa.total}<br>`;
  if (!(ataque.total > defesa.total)) {
    detalhe += 'Aguentou.';
    anunciar(rotulo, ataque.total, detalhe);
    return true;
  }
  const dadosDeDano = programa ? DANO_NO_CEREBRO[programa[0]] : '1d6';
  let shield = false;
  if (dadosDeDano) {
    const rolagem = cpDanoRolaTexto(cpLeDano(dadosDeDano));
    shield = boosterAtivo(ficha, 'shield');
    const armor = !shield && boosterAtivo(ficha, 'armor') ? 4 : 0;
    const dano = shield ? 0 : Math.max(0, rolagem.v - armor);
    if (dano) danoAplica(token.id, dano, '', dados[1]);
    detalhe +=
      `<span class="cpconta">${rolagem.tx}</span>` +
      (shield ? ' → o Shield segurou tudo e desligou' : `${armor ? ' − 4 (Armor)' : ''} → <b>${dano}</b> no cérebro`);
  }
  if (programa) detalhe += `${dadosDeDano ? '<br>' : ''}<b>${esc(programa[1])}</b>: ${esc(programa[6])}`;
  await avisarAlvo(token, {
    rotulo: '⚠ ' + rotulo,
    total: ataque.total,
    det: detalhe,
    ...(programa ? { ice: programa[0], k: indiceDoAndar + '-d', efeito: true } : {}),
    shield
  });
  anunciar(rotulo, ataque.total, detalhe);
  return true;
}

/* ---------- iniciativa: os inimigos da NET entram e saem sozinhos (app do mestre) ---------- */
const ID_NA_INICIATIVA = (idArquitetura, chave) => 'ie-net-' + idArquitetura + '-' + chave;
function inimigosQueDevemAgir() {
  const lista = [];
  for (const arquitetura of arquiteturas()) {
    const dentro = netrunnersEm(arquitetura.id);
    if (!dentro.length) continue;
    const chavesDeIce = new Set(dentro.flatMap(t => iceAtras(arquitetura, estadoDo(t))));
    chavesDeIce.forEach(chave =>
      lista.push({ id: ID_NA_INICIATIVA(arquitetura.id, chave), a: arquitetura.id, k: chave, n: '🧊 ' + iceDaChave(arquitetura, chave)[1] })
    );
    arquitetura.dados.andares.forEach((andar, i) => {
      const dados = inimigoDoAndar(andar);
      if (!dados || rezCompartilhado(arquitetura.id, i + '-d', dados[2]) <= 0) return;
      /* o demônio entra quando alguém conecta; o netrunner inimigo, quando alguém chega no andar dele */
      if (dados[0] === 'runner' && !dentro.some(t => estadoDo(t).andar === i)) return;
      lista.push({ id: ID_NA_INICIATIVA(arquitetura.id, i + '-d'), a: arquitetura.id, k: i + '-d', n: (dados[0] === 'runner' ? '🤫 ' : '👻 ') + dados[1] });
    });
  }
  return lista;
}
let sincronizando = false;
async function sincronizarIniciativa() {
  if (!SESSAO || !SESSAO.souMestre || sincronizando || typeof entradasDaIniciativa !== 'function') return;
  const naFila = entradasDaIniciativa().filter(e => e.dados && e.dados.net);
  if (!combateLigado()) return;
  const devem = inimigosQueDevemAgir();
  const faltam = devem.filter(x => !OBJETOS_DA_MESA.m.get(x.id));
  const sobram = naFila.filter(e => !devem.some(x => x.id === e.id));
  if (!faltam.length && !sobram.length) return;
  sincronizando = true;
  try {
    for (const novo of faltam) {
      /* entra no topo: um número acima da maior iniciativa da fila */
      const topo = Math.max(0, ...entradasDaIniciativa().map(e => +e.dados.v || 0));
      await gravaObjeto({ id: novo.id, tipo: 'ie', dados: { n: novo.n, v: topo + 1, d: 0, tok: null, net: { a: novo.a, k: novo.k } } });
      publicaNaMesa({
        label: '⚡ ' + novo.n + ' entrou na iniciativa',
        total: topo + 1,
        det: 'No topo da fila (livro: Black ICE e demônios entram acima de todos).',
        mudo: false
      });
    }
    if (sobram.length) {
      const vez = combateLigado().dados.vez;
      if (sobram.some(e => e.id === vez) && typeof iniciativaAvanca === 'function') await iniciativaAvanca(1);
      await apagaObjetos(sobram.map(e => e.id));
    }
  } finally {
    sincronizando = false;
  }
}
/* quem está na vez da iniciativa, se for um inimigo da NET */
function inimigoDaVez() {
  const iniciativa = combateLigado();
  const entrada = iniciativa && OBJETOS_DA_MESA.m.get(iniciativa.dados.vez);
  return entrada && entrada.dados && entrada.dados.net ? entrada : null;
}
function alvosDoInimigo(entrada) {
  const { a, k } = entrada.dados.net;
  const arquitetura = arquiteturaPorId(a);
  if (!arquitetura) return [];
  const dentro = netrunnersEm(a);
  if (!k.endsWith('-d')) return dentro.filter(t => iceAtras(arquitetura, estadoDo(t)).includes(k));
  const andar = +k.split('-')[0];
  const dados = inimigoDoAndar(arquitetura.dados.andares[andar]);
  return dados && dados[0] === 'runner' ? dentro.filter(t => estadoDo(t).andar === andar) : dentro;
}
/* Zaps já dados na vez do demônio (ele tem 2 a 4 Ações na NET) */
const usosNaVez = new Map();
function painelDaVezHTML(entrada) {
  const { a, k } = entrada.dados.net;
  const arquitetura = arquiteturaPorId(a);
  const ehIce = !k.endsWith('-d');
  const dados = !ehIce && arquitetura && inimigoDoAndar(arquitetura.dados.andares[+k.split('-')[0]]);
  const chaveDaVez = entrada.id + '|' + (combateLigado().dados.r || 1);
  const usados = usosNaVez.get(chaveDaVez) || 0;
  const alvos = alvosDoInimigo(entrada);
  const ataques = !ehIce && dados[0] === 'runner' ? ['', ...(dados[5] || []).filter(k => (programaDoCatalogo(k) || [])[2] === 'ataque_pes')] : [''];
  const botoes = alvos
    .flatMap(alvo =>
      ataques.map(
        chave =>
          `<button class="btn sm pri" data-a="netVezAtaca" data-tok="${esc(alvo.id)}" data-p="${chave}">⚔ ` +
          (ehIce ? 'Atacar' : chave ? esc(programaDoCatalogo(chave)[1]) + ' em' : 'Zap em') +
          ` ${esc(infoDoToken(alvo).nome)}</button>`
      )
    )
    .join('');
  const resto = ehIce ? 'O Black ICE ataca uma vez por turno.' : `Ações na NET: ${Math.max(0, dados[4] - usados)} de ${dados[4]}.`;
  return (
    `<b>⚡ Vez de ${esc(entrada.dados.n)}</b><small>${resto}</small><div class="row">` +
    (botoes || '<span class="mute">Ninguém ao alcance dele.</span>') +
    `\n    <button class="btn sm ghost" data-a="netVezPassa">Passar a vez ⏭</button></div>`
  );
}
let assinaturaDaVez = '';
function painelDaVez() {
  const entrada = SESSAO && SESSAO.souMestre && view === 'sessao' ? inimigoDaVez() : null;
  let caixa = $('#netvez');
  if (!entrada) {
    if (caixa) caixa.remove();
    assinaturaDaVez = '';
    return;
  }
  const html = painelDaVezHTML(entrada);
  if (caixa && html === assinaturaDaVez) return;
  if (!caixa) {
    caixa = document.createElement('div');
    caixa.id = 'netvez';
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Vez do inimigo da NET');
    document.body.appendChild(caixa);
  }
  caixa.innerHTML = html;
  assinaturaDaVez = html;
}

/* ---------- Scanner: o app do mestre revela os pontos escondidos que o resultado alcança ---------- */
const DV_PADRAO_DO_PONTO = 13;
async function revelarPeloScanner() {
  if (!SESSAO || !SESSAO.souMestre) return;
  const feitos = jaResolvidos();
  for (const token of MAPA.toks.values()) {
    const scan = token.dados && token.dados.scan;
    if (!scan || !scan.t || Date.now() - scan.t > 10 * 60000) continue;
    const marca = 'netscan-' + token.id + '-' + scan.t;
    if (feitos.has(marca)) continue;
    marcaResolvido(marca);
    /* acha o ponto escondido quem passar do DV dele e estiver dentro do alcance do Scanner daquela arquitetura */
    const achados = [...MAPA.toks.values()].filter(
      p => p.oculto && p.dados && p.dados.netp && scan.v > (+p.dados.netdv || DV_PADRAO_DO_PONTO) && cpMetros(token, p) <= alcanceDoScanner(p.dados.netp)
    );
    for (const ponto of achados) {
      const r = await gravaColunasDoToken(ponto.id, { oculto: false });
      if (!(r && r.error)) ponto.oculto = false;
    }
    if (achados.length && typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
    publicaNaMesa({
      label: '🔎 Scanner de ' + infoDoToken(token).nome,
      total: scan.v,
      det: achados.length
        ? 'Achou: ' + achados.map(p => esc(infoDoToken(p).nome)).join(', ')
        : 'Nenhum ponto de acesso escondido ao alcance (DV e distância do Scanner).',
      mudo: false
    });
  }
}

/* ---------- avisos de golpe e fogo (app do netrunner) ---------- */
async function receberGolpes() {
  const meu = meuTokenNaMesa();
  if (!meu) return;
  const avisos = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'neta' && o.dados && o.dados.alvo === meu.id && Date.now() - o.dados.ts < 10 * 60000);
  for (const aviso of avisos) {
    const marca = 'neta-' + aviso.id;
    if (jaResolvidos().has(marca)) continue;
    marcaResolvido(marca);
    const dados = aviso.dados;
    const ficha = minhaFichaDeNetrunner();
    const ice = dados.ice && programaDoCatalogo(dados.ice);
    let extra = [];
    if (ficha && dados.shield) {
      const shield = ficha.cp.deck.progs.find(item => item.k === 'shield' && item.on);
      if (shield) {
        shield.on = false;
        cpSalvaFicha(ficha);
      }
    }
    if (ficha && ice && dados.prog) extra = [ferirPrograma(ficha, ice, dados.prog, dados.prog.dano)];
    else if (ficha && ice && dados.efeito) extra = await efeitoDoIce(meu, ficha, ice, dados.k);
    mostrarGolpe(dados.rotulo || '⚠ Atacado na NET', dados.total, (dados.det || '') + (extra.length ? '<br>' + extra.join('<br>') : ''));
    mesaRepinta(true);
  }
}
/* fogo do Hellhound: 2 de dano a cada turno novo, até apagar (Ação Carnal) */
function chaveDoFogo() {
  const iniciativa = combateLigado();
  if (iniciativa) return chaveDaRodada(iniciativa);
  const estado = estadoDo(meuTokenNaMesa());
  return estado ? chaveDoTurno(estado) : '';
}
function queimar() {
  const meu = meuTokenNaMesa();
  const ficha = minhaFichaDeNetrunner();
  const fogo = ficha && efeitosAtivos(ficha).find(e => e.fogo);
  const chave = chaveDoFogo();
  if (!meu || !fogo || !chave || fogo.k === chave) return;
  const primeiraVez = !fogo.k;
  fogo.k = chave;
  cpSalvaFicha(ficha);
  if (primeiraVez) return;
  danoAplica(meu.id, 2, '', 'Fogo');
  mostrarGolpe('🔥 Você está pegando fogo', 2, '2 de dano. Gaste uma Ação Carnal para apagar (botão 🔥 no painel da NET ou do seu token).');
}
function apagarFogo() {
  const ficha = minhaFichaDeNetrunner();
  if (!ficha || !efeitosAtivos(ficha).some(e => e.fogo)) return false;
  if (typeof cpNetPodeCarnal === 'function' && !cpNetPodeCarnal()) return false;
  ficha.cp.efx = efeitosAtivos(ficha).filter(e => !e.fogo);
  cpSalvaFicha(ficha);
  publicaNaMesa({ label: '🔥 ' + ficha.nome + ' apagou o fogo', total: '', det: 'Ação Carnal.', mudo: false });
  mesaRepinta(true);
  return true;
}
/* efeitos em curso, no painel do turno */
function efeitosHTML(estado) {
  const ficha = minhaFichaDeNetrunner();
  const partes = [];
  if (ficha && efeitosAtivos(ficha).some(e => e.fogo)) partes.push('<button class="btn sm" data-a="netApagaFogo">🔥 Apagar o fogo (Ação Carnal)</button>');
  if (travado(estado)) partes.push(`<span class="chip cpruim">🔒 ${esc(estado.trava.n || 'Travado')}: sem descer nem desconectar com segurança</span>`);
  if (estado && estado.menos === chaveDoTurno(estado)) partes.push('<span class="chip cpruim">Wisp: −1 Ação na NET neste turno</span>');
  const skunks = skunksVivos(estado);
  if (skunks) partes.push(`<span class="chip cpruim">Skunk: Slide −${2 * skunks}</span>`);
  return partes.length ? `<div class="row netefx">${partes.join('')}</div>` : '';
}
function skunksVivos(estado) {
  const arquitetura = estado && arquiteturaPorId(estado.a);
  if (!arquitetura) return 0;
  return (estado.sk || []).filter(chave => {
    const ice = iceDaChave(arquitetura, chave);
    return ice && rezCompartilhado(arquitetura.id, chave, ice[5]) > 0;
  }).length;
}

/* ---------- vigia: chamado a cada mudança da mesa ---------- */
let ultimaLimpeza = 0;
function vigiar() {
  if (!SESSAO) return;
  vigiarDistancia();
  if (SESSAO.souMestre) {
    sincronizarIniciativa();
    revelarPeloScanner();
    painelDaVez();
    if (Date.now() - ultimaLimpeza > 60000) {
      ultimaLimpeza = Date.now();
      const velhos = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'neta' && o.dados && Date.now() - o.dados.ts > 10 * 60000).map(o => o.id);
      if (velhos.length) apagaObjetos(velhos);
    }
  } else {
    receberGolpes();
    queimar();
  }
}

/* ---------- vista pública: quem não está conectado acompanha a invasão ---------- */
function vistaPublicaHTML(arquitetura) {
  const andares = arquitetura.dados.andares;
  const dentro = netrunnersEm(arquitetura.id);
  const visto = i => dentro.some(t => andarJaVisto(andares, i, estadoDo(t)));
  const linhas = andares.map((andar, i) => {
    const emRamo = acimaDe(andares, i) !== i - 1 ? ' ramo' : '';
    const aqui = dentro.filter(t => estadoDo(t).andar === i);
    const quem = aqui.length ? `<small class="netquem">⚡ ${aqui.map(t => esc(infoDoToken(t).nome)).join(', ')}</small>` : '';
    if (!visto(i)) return `<div class="netand oculto${emRamo}"><b class="netn">${i + 1}</b><span class="mute">???</span>${quem}</div>`;
    let conteudo = NOME_DO_ANDAR[andar.t];
    if (andar.t === 'ice') {
      conteudo +=
        ': ' +
        (andar.ice || [])
          .map((chave, n) => {
            const ice = blackIce(chave);
            if (!ice) return '';
            const rez = rezCompartilhado(arquitetura.id, i + '-' + n, ice[5]);
            return `<span class="netice${rez > 0 ? '' : ' fora'}">${esc(ice[1])} <small>REZ ${rez}/${ice[5]}</small></span>`;
          })
          .join('');
    }
    const inimigo = inimigoDoAndar(andar);
    if (inimigo) {
      const rez = rezCompartilhado(arquitetura.id, i + '-d', inimigo[2]);
      conteudo +=
        `: <span class="netice${rez > 0 ? '' : ' fora'}">${esc(inimigo[1])} ` +
        `<small>${inimigo[0] === 'runner' ? 'PV' : 'REZ'} ${rez}/${inimigo[2]}</small></span>`;
    }
    return `<div class="netand${aqui.length ? ' aqui' : ''}${emRamo}"><b class="netn">${i + 1}</b><span>${conteudo}</span>${quem}</div>`;
  });
  return (
    `<p class="mute netao">👁 Ao vivo: você acompanha a invasão ` +
    (dentro.length ? 'de ' + dentro.map(t => esc(infoDoToken(t).nome)).join(', ') : '(ninguém conectado agora)') +
    `.</p>\n    <div class="nettorre">${linhas.join('')}</div>`
  );
}

/* ---------- fundo da NET: símbolos subindo, como na Matrix (para com "menos movimento" ou efeitos desligados) ---------- */
const SIMBOLOS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789ABCDEF<>/\\{}[]#$%&*+=';
const CORES_DA_NET = ['0,229,255', '0,255,170', '255,51,85'];
function fundoPode() {
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ligado = typeof fundoLigado === 'function' ? fundoLigado() : true;
  return !calmo && ligado && !document.hidden;
}
function fundoDaNet(tela) {
  const contexto = tela.getContext('2d');
  const simbolos = [];
  let largura = 0;
  let altura = 0;
  let ultimo = 0;
  const novo = embaixo => ({
    x: Math.random() * largura,
    y: embaixo ? altura + Math.random() * 40 : Math.random() * altura,
    v: 18 + Math.random() * 46,
    t: 12 + Math.random() * 14,
    c: Math.random() < 0.82 ? 0 : Math.random() < 0.75 ? 1 : 2,
    s: SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)],
    troca: Math.random() * 2
  });
  const medir = () => {
    const caixa = tela.parentElement.getBoundingClientRect();
    largura = caixa.width;
    altura = caixa.height;
    const k = Math.min(1.5, devicePixelRatio || 1);
    tela.width = Math.round(largura * k);
    tela.height = Math.round(altura * k);
    contexto.setTransform(k, 0, 0, k, 0, 0);
    const quantos = Math.round(Math.max(30, Math.min(140, (largura * altura) / 3600)));
    while (simbolos.length < quantos) simbolos.push(novo(false));
    simbolos.length = quantos;
  };
  const passo = agora => {
    if (!tela.isConnected) return;
    requestAnimationFrame(passo);
    if (!fundoPode() || agora - ultimo < 40) return;
    const dt = Math.min(0.1, (agora - (ultimo || agora)) / 1000);
    ultimo = agora;
    const caixa = tela.parentElement.getBoundingClientRect();
    if (Math.abs(caixa.height - altura) > 4 || Math.abs(caixa.width - largura) > 4) medir();
    contexto.clearRect(0, 0, largura, altura);
    for (const simbolo of simbolos) {
      simbolo.y -= simbolo.v * dt;
      simbolo.troca -= dt;
      if (simbolo.troca <= 0) {
        simbolo.s = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
        simbolo.troca = 0.4 + Math.random() * 1.6;
      }
      if (simbolo.y < -20) Object.assign(simbolo, novo(true));
      /* some devagar perto do topo */
      const opacidade = Math.max(0, Math.min(1, simbolo.y / (altura * 0.6))) * 0.8;
      contexto.font = `${simbolo.t}px ui-monospace, monospace`;
      contexto.fillStyle = `rgba(${CORES_DA_NET[simbolo.c]},${opacidade.toFixed(3)})`;
      contexto.fillText(simbolo.s, simbolo.x, simbolo.y);
    }
  };
  medir();
  requestAnimationFrame(passo);
}
function ligarFundo() {
  const tela = document.querySelector('#modalroot canvas.netfundo');
  if (tela && !tela.dataset.on) {
    tela.dataset.on = '1';
    fundoDaNet(tela);
  }
}

Object.assign(act, {
  async netVezAtaca(botao) {
    const entrada = inimigoDaVez();
    const token = MAPA.toks.get(botao.dataset.tok);
    if (!entrada || !token) return;
    const { k } = entrada.dados.net;
    if (!k.endsWith('-d')) {
      if (await atacarComIce(token, k)) await iniciativaAvanca(1);
      return;
    }
    const arquitetura = arquiteturaPorId(entrada.dados.net.a);
    const dados = arquitetura && inimigoDoAndar(arquitetura.dados.andares[+k.split('-')[0]]);
    const chaveDaVez = entrada.id + '|' + (combateLigado().dados.r || 1);
    if (!dados || !(await atacarComZap(token, +k.split('-')[0], botao.dataset.p || ''))) return;
    const usados = (usosNaVez.get(chaveDaVez) || 0) + 1;
    usosNaVez.set(chaveDaVez, usados);
    if (usados >= dados[4]) await iniciativaAvanca(1);
    else painelDaVez();
  },
  async netVezPassa() {
    if (SESSAO.souMestre && inimigoDaVez()) await iniciativaAvanca(1);
  },
  netGolpeFecha() {
    const cartao = $('#netgolpecard');
    if (cartao) cartao.remove();
  },
  netApagaFogo() {
    apagarFogo();
  },
  /* fora de combate, o mestre rola pelos botões do quadro da arquitetura */
  netMestreIce(botao) {
    const token = MAPA.toks.get(botao.dataset.tok);
    if (token) atacarComIce(token, botao.dataset.k);
  },
  netMestreZap(botao) {
    const token = MAPA.toks.get(botao.dataset.tok);
    if (token) atacarComZap(token, +botao.dataset.i, botao.dataset.p || '');
  }
});

/* estilos: torre da arquitetura, fundo, golpe e painel da vez */
{
  const estilo = document.createElement('style');
  estilo.textContent =
    `#modalroot .modal>div:has(#netm){position:relative;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,#071a22 0%,#05080d` +
    ` 70%);
  border:1px solid rgba(0,229,255,.35);box-shadow:0 0 0 1px rgba(0,229,255,.08),0 0 40px rgba(0,229,255,.12)}
#modalroot canvas.netfundo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
#netm{position:relative;z-index:1}#netm` +
    ` h3{letter-spacing:.08em;text-shadow:0 0 12px rgba(0,229,255,.6)}
#netm .netarq{background:rgba(6,14,20,.58);backdrop-filter:blur(2px);border-color:rgba(0,229,255,.25)}
#netm` +
    ` .nettorre,#netm .netarq{counter-reset:none}
#netm .netarq>.netand:not(.m),#netm .nettorre>.netand{position:relative;margin:6px 0 6px` +
    ` 18px;padding:8px 10px;border:1px solid rgba(0,229,255,.22);
  border-radius:10px;background:linear-gradient(90deg,rgba(0,229,255,.07),rgba(0,0,0,.15))}
#netm` +
    ` .netarq>.netand:not(.m)::before,#netm .nettorre>.netand::before{content:'';position:absolute;left:-12px;top:-8px;bottom:-8px;width:2px;background:rgba(0,229,255,.35)}
#netm` +
    ` .netand.aqui{border-color:#00e5ff;box-shadow:0 0 14px rgba(0,229,255,.35) inset,0 0 10px rgba(0,229,255,.25)}
#netm .netand.oculto{border-style:dashed;opacity:.5}#netm` +
    ` .netand.ramo{margin-left:42px}
#netm .netn{color:#00e5ff;font-weight:800}#netm .netprogs{display:flex;flex-wrap:wrap;gap:6px}
#netm` +
    ` .netpchip{display:inline-flex;gap:6px;align-items:center;padding:4px 10px;border:1px solid rgba(0,229,255,.25);border-radius:999px;font-size:12.5px;cursor:pointer}
#netm` +
    ` .netpchip.on{border-color:#ff3355;background:rgba(255,51,85,.12)}#netm .netpchip input{width:16px;height:16px}#netm input[type=checkbox]{width:20px;height:20px;min-height:0;flex:none;margin:2px` +
    ` 0 0;accent-color:#00e5ff}
#netm .netpub span{flex:1}#netm .netpub{gap:8px;align-items:flex-start;flex-wrap:nowrap;margin:6px 0;font-size:13px;cursor:pointer}
#netm` +
    ` .netpontos label.row{align-items:center;font-size:13px}#netm .netpdv{display:inline-flex;gap:6px;align-items:center;font-size:13px}
#netm` +
    ` .netpdv input{width:72px;min-height:32px;padding:4px 8px}#netm .netponto{gap:8px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px` +
    ` solid rgba(0,229,255,.15);font-size:13px}.netefx{gap:6px;flex-wrap:wrap;margin:4px 0}.netao{margin:6px 0}
.netgolpe{position:fixed;inset:0;z-index:9998;pointer-events:none;display:grid;place-items:center;
` +
    `  background:radial-gradient(circle,rgba(255,51,85,.0) 30%,rgba(255,51,85,.45) 100%);animation:netgolpe 1.5s ease-out forwards}
.netgolpe` +
    ` b{font-size:clamp(22px,5vw,44px);color:#fff;text-shadow:0 0 18px #ff3355,2px 0 #00e5ff,-2px 0 #ff3355;letter-spacing:.06em;text-align:center;padding:0` +
    ` 16px}
@keyframes netgolpe{0%{opacity:0}8%{opacity:1}20%{transform:translateX(-6px)}28%{transform:translateX(6px)}36%{transform:none}100%{opacity:0}}
@media` +
    ` (prefers-reduced-motion:reduce){.netgolpe{animation:none;opacity:.9}}
#netgolpecard{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9997;width:min(460px,calc(100vw` +
    ` - 24px));display:grid;gap:6px;
  padding:14px 16px;border-radius:14px;background:rgba(20,4,10,.96);border:2px solid #ff3355;color:#fff;box-shadow:0` +
    ` 0 30px rgba(255,51,85,.5)}
#netgolpecard small{color:#ff8fa3;letter-spacing:.08em;text-transform:uppercase;font-size:12px}#netgolpecard` +
    ` b{font-size:18px}
#netgolpecard .netgt{font-size:34px;font-weight:900;color:#ff3355;line-height:1}#netgolpecard .netgd{font-size:13.5px;line-height:1.45}
#netgolpecard` +
    ` .tclose{position:absolute;right:8px;top:6px}
#netvez{position:fixed;right:16px;bottom:16px;z-index:60;max-width:min(420px,calc(100vw` +
    ` - 32px));display:grid;gap:6px;padding:12px 14px;border-radius:14px;
  background:rgba(6,14,20,.95);border:1px solid #00e5ff;box-shadow:0` +
    ` 0 24px rgba(0,229,255,.35);color:#e6faff}
#netvez .row{gap:6px;flex-wrap:wrap}#netvez small{opacity:.8}`;
  document.head.appendChild(estilo);
}

/* o que o resto do site usa deste módulo (pelo objeto que modulo('net') devolve) */
export {
  netHTML,
  espacosTotais,
  espacosUsados,
  acoesNaNet,
  velocidadeDe,
  mesaNetHTML,
  mesaAbre,
  mesaRepinta,
  gerarAndares,
  ordemDeLeitura,
  ultimoAndar,
  vigiarDistancia,
  vigiar,
  conectarPeloMapa,
  pontosDeAcesso,
  noAlcance,
  motivoParaNaoConectar,
  alcanceDe,
  ALCANCE_DO_ACESSO,
  alcanceDoScanner,
  apagarFogo,
  efeitosAtivos
};
