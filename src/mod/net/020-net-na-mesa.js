/* ================= NET NA MESA =================
   Arquitetura = objeto da mesa (sessao_objs) do tipo 'net', criado pelo mestre:
     dados = {nome, dif: 'basica'|'padrao'|'incomum'|'avancada', andares: [{t: 'arquivo'|'senha'|'no'|'ice'|'demonio'|'vazio', dv, ice: [chave], dem, tok, n: nota}]}
     (no: tok = token do mapa que o nó controla, como uma torreta; demonio: dem = chave de CPR.DEMONIOS)
   Progresso de cada netrunner = no próprio token (o jogador pode gravar nele, sem mexer no banco):
     token.dados.net = {a: id da arquitetura, andar: índice do andar aberto (-1 = conectado, antes do primeiro), vis: andares vistos,
                        passou: [senhas quebradas], arq: [arquivos lidos], ctl: [nós controlados], ice: {'andar-n' ou 'andar-d': REZ restante},
                        perse: ['andar-n' do Black ICE que persegue], ac: {turno e Ações na NET (ver 030-regras-acesso.js)}, vt: [andares visitados]}
   Regras (livro, pp. 199-211): Interface + 1d10 contra o DV; ao abrir um andar com Black ICE, corrida de Velocidade (Interface + bônus + 1d10
   contra VEL + 1d10): se o ICE ganhar, acerta na hora; Slide contra PER + 1d10; ataque do ICE: ATK + 1d10 contra Interface + 1d10. */

/* DV de cada dificuldade (livro). "Simples" é da Forja: usa os números da Básica, para invasões rápidas fora de combate. */
const DIFICULDADES = { simples: ['Simples', 6], basica: ['Básica', 6], padrao: ['Padrão', 8], incomum: ['Incomum', 10], avancada: ['Avançada', 12] };
/* quantos andares: o livro sorteia 3d6 em qualquer nível; aqui o tamanho cresce com a dificuldade (escolha da Forja),
   e a Avançada continua podendo chegar aos 18 andares do livro */
const ANDARES_DA_DIFICULDADE = {
  simples: () => 1 + d(3) /* 2 a 4 */,
  basica: () => 2 + d(6) /* 3 a 8 */,
  padrao: () => 4 + d(6) /* 5 a 10 */,
  incomum: () => 4 + d(6) + d(4) /* 6 a 14 */,
  avancada: () => 6 + d(6) + d(6) /* 8 a 18 */
};
const NOME_DO_ANDAR = {
  arquivo: 'Arquivo',
  senha: 'Senha',
  no: 'Nó de controle',
  ice: 'Black ICE',
  demonio: 'Demônio',
  runner: 'Netrunner inimigo',
  vazio: 'Vazio'
};
const demonio = chave => ((window.CPR && CPR.DEMONIOS) || []).find(x => x[0] === chave) || null;
/* os dois primeiros andares (o "saguão"), rolados com 1d6 */
const SAGUAO = [
  ['arquivo', 6],
  ['senha', 6],
  ['senha', 8],
  ['ice', 'skunk'],
  ['ice', 'wisp'],
  ['ice', 'killer']
];
/* demais andares, rolados com 3d6 (de 3 a 18): Black ICE por chave; 9 e 12 senha, 10 arquivo, 11 nó (o DV vem da dificuldade) */
const ICE_POR_DIFICULDADE = {
  basica: {
    3: ['hellhound'],
    4: ['sabertooth'],
    5: ['raven', 'raven'],
    6: ['hellhound'],
    7: ['wisp'],
    8: ['raven'],
    13: ['skunk'],
    14: ['asp'],
    15: ['scorpion'],
    16: ['killer', 'skunk'],
    17: ['wisp', 'wisp', 'wisp'],
    18: ['liche']
  },
  padrao: {
    3: ['hellhound', 'hellhound'],
    4: ['hellhound', 'killer'],
    5: ['skunk', 'skunk'],
    6: ['sabertooth'],
    7: ['scorpion'],
    8: ['hellhound'],
    13: ['asp'],
    14: ['killer'],
    15: ['liche'],
    16: ['asp'],
    17: ['raven', 'raven', 'raven'],
    18: ['liche', 'raven']
  },
  incomum: {
    3: ['kraken'],
    4: ['hellhound', 'scorpion'],
    5: ['hellhound', 'killer'],
    6: ['raven', 'raven'],
    7: ['sabertooth'],
    8: ['hellhound'],
    13: ['killer'],
    14: ['liche'],
    15: ['dragon'],
    16: ['asp', 'raven'],
    17: ['dragon', 'wisp'],
    18: ['giant']
  },
  avancada: {
    3: ['hellhound', 'hellhound', 'hellhound'],
    4: ['asp', 'asp'],
    5: ['hellhound', 'liche'],
    6: ['wisp', 'wisp', 'wisp'],
    7: ['hellhound', 'sabertooth'],
    8: ['kraken'],
    13: ['giant'],
    14: ['dragon'],
    15: ['killer', 'scorpion'],
    16: ['kraken'],
    17: ['raven', 'wisp', 'hellhound'],
    18: ['dragon', 'dragon']
  }
};
const ANDAR_PELO_3D6 = { 9: 'senha', 10: 'arquivo', 11: 'no', 12: 'senha' };

const d = lados => 1 + Math.floor(Math.random() * lados);

/* ---------- ramos: cada andar guarda qual fica acima dele (campo p); sem p, é o anterior da lista ---------- */
const acimaDe = (andares, i) => (andares[i] && andares[i].p != null ? andares[i].p : i - 1);
const abaixoDe = (andares, i) => andares.map((_, j) => j).filter(j => acimaDe(andares, j) === i);
function profundidade(andares, i) {
  let passos = 0;
  for (let k = i; k >= 0 && passos <= andares.length; k = acimaDe(andares, k)) passos++;
  return passos;
}
/* ordem em que o Pathfinder revela os andares: os mais rasos primeiro, ramo por ramo */
function ordemDeLeitura(andares) {
  const ordem = [];
  let nivel = abaixoDe(andares, -1);
  while (nivel.length && ordem.length < andares.length) {
    ordem.push(...nivel);
    nivel = nivel.flatMap(j => abaixoDe(andares, j));
  }
  return ordem;
}
/* o último andar é a ponta mais funda: é lá que cabe o vírus */
function ultimoAndar(andares) {
  let melhor = -1;
  let maisFundo = 0;
  andares.forEach((_, i) => {
    if (abaixoDe(andares, i).length) return;
    const fundo = profundidade(andares, i);
    if (fundo > maisFundo) [melhor, maisFundo] = [i, fundo];
  });
  return melhor;
}
function andarJaVisto(andares, i, estado) {
  if ((estado.vt || []).includes(i)) return true;
  if (!estado.vt && i <= estado.andar) return true;
  const posicao = ordemDeLeitura(andares).indexOf(i);
  return posicao >= 0 && posicao < (estado.vis || 0);
}
/* demônio ou netrunner inimigo do andar, no formato [chave, nome, vida, Interface, Ações na NET] */
/* programas que o netrunner inimigo pode ter: ataques contra pessoas e defensores (livro) */
const PROGRAMAS_DE_RUNNER = ['hellbolt', 'vrizzbolt', 'nervescrub', 'superglue', 'poisonflatline', 'deckkrash', 'armor', 'flak', 'shield'];
const PROGRAMAS_DO_RUNNER_PADRAO = ['hellbolt', 'vrizzbolt', 'armor'];
function inimigoDoAndar(andar) {
  if (!andar) return null;
  if (andar.t === 'demonio') return demonio(andar.dem);
  if (andar.t === 'runner') {
    const programas = Array.isArray(andar.progs) ? andar.progs : PROGRAMAS_DO_RUNNER_PADRAO;
    return ['runner', andar.n || 'Netrunner inimigo', andar.pv || 25, Math.max(1, Math.min(10, andar.dv || 4)), acoesNaNet(andar.dv || 4), programas];
  }
  return null;
}

/* ramos ao gerar: 1d10, com 7 ou mais há um ramo (rola de novo para outro); só saem depois do 2º andar do ramo principal,
   e o ramo principal fica o mais longo, para haver um último andar */
function ramificar(andares) {
  let ramos = 0;
  while (ramos < 3 && d(10) >= 7) ramos++;
  const porRamo = Math.floor((andares.length - 3) / (ramos + 1));
  if (!ramos || porRamo < 1) return andares;
  const principal = andares.length - ramos * porRamo;
  /* a raiz do ramo fica alta o bastante para ele terminar antes da ponta do principal (raiz no índice ≥ 1, depois do 2º andar) */
  const raizMaxima = principal - porRamo - 2; /* ponta do ramo: (raiz + 1) + porRamo andares, menos que o principal */
  if (raizMaxima < 1) return andares;
  for (let r = 0; r < ramos; r++) {
    const inicio = principal + r * porRamo;
    andares[inicio].p = 1 + Math.floor(Math.random() * raizMaxima);
    for (let k = 1; k < porRamo; k++) andares[inicio + k].p = inicio + k - 1;
  }
  return andares;
}
const arquiteturas = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'net' && o.dados);
const blackIce = chave => programaDoCatalogo(chave);

/* ---------- gerar uma arquitetura pelas tabelas do livro (um ramo só; o mestre ajusta à mão) ---------- */
function gerarAndares(dificuldade) {
  const dv = DIFICULDADES[dificuldade][1];
  const total = ANDARES_DA_DIFICULDADE[dificuldade]();
  const tabela = ICE_POR_DIFICULDADE[dificuldade === 'simples' ? 'basica' : dificuldade];
  const andares = [];
  for (let i = 0; i < total; i++) {
    if (i < 2) {
      const [tipo, valor] = SAGUAO[d(6) - 1];
      andares.push(tipo === 'ice' ? { t: 'ice', ice: [valor], n: '' } : { t: tipo, dv: valor, n: '' });
      continue;
    }
    const rolagem = d(6) + d(6) + d(6);
    const tipo = ANDAR_PELO_3D6[rolagem];
    andares.push(tipo ? { t: tipo, dv, n: '' } : { t: 'ice', ice: tabela[rolagem].slice(), n: '' });
  }
  return ramificar(andares);
}

/* ---------- quem está na NET ---------- */
function meuTokenNaMesa() {
  return typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
}
function estadoDo(token) {
  return (token && token.dados && token.dados.net) || null;
}
function netrunnersEm(idArquitetura) {
  return [...MAPA.toks.values()].filter(t => estadoDo(t) && estadoDo(t).a === idArquitetura);
}
async function gravarEstado(token, estado) {
  await salvaDadosDoToken(token, { net: estado });
}
function iceVivo(estado, andar, n) {
  const arquitetura = arquiteturaPorId(estado.a);
  const programa = arquitetura && iceDaChave(arquitetura, andar + '-' + n);
  return !!programa && rezCompartilhado(estado.a, andar + '-' + n, programa[5]) > 0;
}

/* ---------- desenho ---------- */
function andarParaMestreHTML(arquitetura, andar, indice) {
  const id = esc(arquitetura.id);
  const tipos = Object.entries(NOME_DO_ANDAR)
    .map(([k, n]) => `<option value="${k}"${andar.t === k ? ' selected' : ''}>${n}</option>`)
    .join('');
  const valor = andar.t === 'ice' ? (andar.ice || []).join(', ') : andar.dv || '';
  const andares = arquitetura.dados.andares;
  const ramo =
    indice > 0
      ? `<select data-netcampo="p" data-id="${id}" data-i="${indice}" aria-label="Andar acima do andar ${indice + 1}">\n      ` +
        andares
          .slice(0, indice)
          .map((_, j) => `<option value="${j}"${acimaDe(andares, indice) === j ? ' selected' : ''}>Abaixo do ${j + 1}</option>`)
          .join('') +
        `</select>`
      : '';
  const extra =
    andar.t === 'demonio'
      ? `<select data-netcampo="dem" data-id="${id}" data-i="${indice}" aria-label="Demônio do andar ${indice + 1}">\n      ` +
        ((window.CPR && CPR.DEMONIOS) || [])
          .map(x => `<option value="${x[0]}"${andar.dem === x[0] ? ' selected' : ''}>${x[1]} (REZ ${x[2]}, Interface ${x[3]})</option>`)
          .join('') +
        `</select>`
      : andar.t === 'runner'
        ? `<div class="netprogs" role="group" aria-label="Programas do netrunner inimigo do andar ${indice + 1}">` +
          PROGRAMAS_DE_RUNNER.map(chave => {
            const programa = programaDoCatalogo(chave);
            const tem = (Array.isArray(andar.progs) ? andar.progs : PROGRAMAS_DO_RUNNER_PADRAO).includes(chave);
            return programa
              ? `<label class="netpchip${tem ? ' on' : ''}">` +
                  `<input type="checkbox" data-netcampo="prog" data-p="${chave}" data-id="${id}"` +
                  ` data-i="${indice}"${tem ? ' checked' : ''}>${esc(programa[1])}</label>`
              : '';
          }).join('') +
          `</div>`
        : andar.t === 'no'
          ? `<select data-netcampo="tok" data-id="${id}" data-i="${indice}"` +
            ` aria-label="Token que o nó do andar ${indice + 1} controla">\n      <option value="">Sem token no mapa</option>` +
            [...MAPA.toks.values()]
              .filter(t => !t.membro)
              .map(t => `<option value="${esc(t.id)}"${andar.tok === t.id ? ' selected' : ''}>Controla: ${esc(infoDoToken(t).nome)}</option>`)
              .join('') +
            `</select>`
          : '';
  const quem = netrunnersEm(arquitetura.id)
    .filter(t => estadoDo(t).andar === indice)
    .map(t => esc(infoDoToken(t).nome))
    .join(', ');
  return (
    `<div class="netand m${acimaDe(andares, indice) !== indice - 1 ? ' ramo' : ''}"><b class="netn">${indice + 1}</b>\n    ` +
    `<select data-netcampo="t" data-id="${id}" data-i="${indice}"` +
    ` aria-label="Tipo do andar ${indice + 1}">${tipos}</select>\n    ` +
    `<input data-netcampo="${andar.t === 'ice' ? 'ice' : 'dv'}" data-id="${id}" data-i="${indice}"` +
    ` value="${esc(String(valor))}"\n      placeholder="` +
    (andar.t === 'ice' ? 'hellhound, killer' : andar.t === 'runner' ? 'Interface' : 'DV') +
    `"\n      aria-label="` +
    (andar.t === 'ice' ? 'Black ICE' : andar.t === 'runner' ? 'Interface' : 'DV') +
    ` do andar ${indice + 1}">\n    ` +
    `<input data-netcampo="n" data-id="${id}" data-i="${indice}" value="${esc(andar.n || '')}"` +
    ` placeholder="O que é (câmeras, arquivo de folha de pagamento…)"\n      aria-label="Nota do andar ${indice + 1}">\n   ` +
    ` ` +
    `<button class="x" data-a="netAndarTira" data-id="${id}" data-i="${indice}"` +
    ` aria-label="Tirar o andar ${indice + 1}">✕</button>\n    ` +
    (extra || ramo ? `<div class="netext">${ramo}${extra}</div>` : '') +
    `${quem ? `<small class="netquem">⚡ ${quem}</small>` : ''}</div>`
  );
}

function andarParaNetrunnerHTML(arquitetura, andar, indice, estado) {
  const andares = arquitetura.dados.andares;
  const emRamo = acimaDe(andares, indice) !== indice - 1 ? ' ramo' : '';
  if (!andarJaVisto(andares, indice, estado)) return `<div class="netand oculto${emRamo}"><b class="netn">${indice + 1}</b><span class="mute">???</span></div>`;
  const aqui = indice === estado.andar;
  let conteudo = NOME_DO_ANDAR[andar.t];
  let botoes = '';
  if (andar.t === 'senha') {
    const quebrada = (estado.passou || []).includes(indice);
    conteudo += quebrada ? ' · quebrada' : '';
    if (aqui && !quebrada) botoes = `<button class="btn sm pri" data-a="netRoda" data-h="Backdoor" data-i="${indice}">Backdoor</button>`;
  }
  if (andar.t === 'arquivo' || andar.t === 'no') {
    const lista = andar.t === 'arquivo' ? estado.arq : estado.ctl;
    const feito = (lista || []).includes(indice);
    if (feito && andar.n) conteudo += ': ' + esc(andar.n);
    const habilidade = andar.t === 'arquivo' ? 'Eye-Dee' : 'Control';
    if (aqui && !feito) botoes = `<button class="btn sm pri" data-a="netRoda" data-h="${habilidade}" data-i="${indice}">${habilidade}</button>`;
    /* nó ligado a um token do mapa: quem tem o controle usa o que está ligado nele (operar custa uma Ação na NET) */
    const alvo = andar.t === 'no' && andar.tok && MAPA.toks.get(andar.tok);
    if (feito && alvo) {
      conteudo += ` · você controla <b>${esc(infoDoToken(alvo).nome)}</b>`;
      botoes = `<button class="btn sm pri" data-a="netUsaNo" data-v="${esc(alvo.id)}">🎯 Atacar com ${esc(infoDoToken(alvo).nome)}</button>`;
    }
  }
  if (andar.t === 'demonio' || andar.t === 'runner') {
    const dados = inimigoDoAndar(andar);
    if (dados) {
      const chave = indice + '-d';
      const rez = rezCompartilhado(arquitetura.id, chave, dados[2]);
      const vivo = rez > 0;
      const vida = andar.t === 'runner' ? 'PV' : 'REZ';
      conteudo += `: <span class="netice${vivo ? '' : ' fora'}">${esc(dados[1])} <small>${vida} ${rez}/${dados[2]} · Interface ${dados[3]}</small></span>`;
      if (aqui && vivo) {
        const ficha = minhaFichaDeNetrunner();
        botoes =
          (ficha ? seletorDeAtaque(ficha, estado, andar.t === 'runner') : '') +
          `<button class="btn sm" data-a="netContraDemonio" data-i="${indice}">🎯 Atacar</button>`;
      }
    }
  }
  if (andar.t === 'ice') {
    conteudo +=
      ': ' +
      (andar.ice || [])
        .map((chave, n) => {
          const programa = blackIce(chave);
          if (!programa) return esc(chave);
          const vivo = iceVivo(estado, indice, n);
          const rez = rezCompartilhado(arquitetura.id, indice + '-' + n, programa[5]);
          const atras = (estado.perse || []).includes(indice + '-' + n) && vivo ? ' <small>· atrás de você</small>' : '';
          return `<span class="netice${vivo ? '' : ' fora'}">${esc(programa[1])} <small>REZ ${rez}/${programa[5]}</small>${atras}</span>`;
        })
        .join('');
  }
  return (
    `<div class="netand${aqui ? ' aqui' : ''}${emRamo}"><b class="netn">${indice + 1}</b><span>${conteudo}</span>` +
    `<span class="row netacs">${botoes}</span></div>`
  );
}

function botoesDeDescerHTML(estado, bloqueado, caminhos, fim) {
  return fim
    ? `<button class="btn pri" disabled>⬇ Descer</button>`
    : caminhos
        .map(
          j =>
            `<button class="btn pri" data-a="netDesce" data-v="${j}"${bloqueado ? ' disabled' : ''}>\n      ⬇ ` +
            (estado.andar < 0
              ? 'Abrir o primeiro andar'
              : caminhos.length > 1
                ? 'Descer para o andar ' + (j + 1) + (j !== estado.andar + 1 ? ' (ramo)' : '')
                : 'Descer um andar') +
            `</button>`
        )
        .join('');
}
function arquiteturaHTML(arquitetura) {
  const dados = arquitetura.dados;
  const mestre = SESSAO.souMestre;
  const meuToken = meuTokenNaMesa();
  const estado = estadoDo(meuToken);
  const conectado = estado && estado.a === arquitetura.id;
  const cabecalho =
    `<div class="row nettop">` +
    `<h4>${esc(dados.nome || 'Arquitetura')}</h4><span class="chip">${DIFICULDADES[dados.dif || 'padrao'][0]}</span>\n    ` +
    `<span class="chip">${dados.andares.length} andares</span></div>`;
  if (mestre) {
    const dificuldades = Object.entries(DIFICULDADES)
      .map(([k, [n]]) => `<option value="${k}"${dados.dif === k ? ' selected' : ''}>${n}</option>`)
      .join('');
    return (
      `<div class="card netarq">${cabecalho}\n      <div class="row netcfg">` +
      `<input data-netcampo="nome" data-id="${esc(arquitetura.id)}" value="${esc(dados.nome || '')}"` +
      ` aria-label="Nome da arquitetura">\n      ` +
      `<select data-netcampo="dif" data-id="${esc(arquitetura.id)}" aria-label="Dificuldade">${dificuldades}</select>\n      ` +
      `<button class="btn sm" data-a="netGera" data-id="${esc(arquitetura.id)}">🎲 Rolar andares</button>\n      ` +
      `<button class="btn sm" data-a="netAndarMais" data-id="${esc(arquitetura.id)}">+ Andar</button>\n      ` +
      `<button class="btn sm ghost" data-a="netApaga" data-id="${esc(arquitetura.id)}">Apagar</button></div>\n      ` +
      `<label class="row netpub">` +
      `<input type="checkbox" data-netcampo="pub" data-id="${esc(arquitetura.id)}"${dados.pub ? ' checked' : ''}>\n        ` +
      `<span>` +
      `<b>Pública</b>: os outros jogadores acompanham a invasão pelo botão ⚡ do mapa (bom fora de combate, como abrir uma` +
      ` câmera)</span></label>\n      ${pontosDoMestreHTML(arquitetura)}\n      ${inimigosParaMestreHTML(arquitetura)}\n     ` +
      ` ` +
      dados.andares.map((andar, i) => andarParaMestreHTML(arquitetura, andar, i)).join('') +
      `</div>`
    );
  }
  if (!conectado) {
    const ficha = minhaFichaDeNetrunner();
    const netrunner = ficha && ficha.cp.papel === 'netrunner';
    const motivo = netrunner ? motivoParaNaoConectar(ficha, meuToken, arquitetura.id) : '';
    const conectar = !netrunner
      ? ''
      : motivo
        ? `<p class="mute">${esc(motivo)}</p>`
        : `<button class="btn pri" data-a="netConecta" data-id="${esc(arquitetura.id)}">⚡ Conectar (1 Ação na NET)</button>`;
    return `<div class="card netarq">${cabecalho}${conectar}${dados.pub ? vistaPublicaHTML(arquitetura) : ''}</div>`;
  }
  const fichaNet = minhaFichaDeNetrunner();
  const atual = dados.andares[estado.andar];
  const bloqueado = atual && atual.t === 'senha' && !(estado.passou || []).includes(estado.andar);
  const caminhos = abaixoDe(dados.andares, estado.andar);
  const fim = !caminhos.length;
  const ultimo = dados.andares.length > 0 && estado.andar === ultimoAndar(dados.andares);
  const desce = botoesDeDescerHTML(estado, bloqueado, caminhos, fim);
  const sobe = estado.andar >= 0 ? '<button class="btn ghost" data-a="netSobe">⬆ Subir</button>' : '';
  return (
    `<div class="card netarq">${cabecalho}${fichaNet ? turnoHTML(fichaNet, estado) : ''}\n    ` +
    (fichaNet ? perseguicaoHTML(arquitetura, fichaNet, estado) : '') +
    `\n    <div class="row netcfg">${desce}${sobe}\n    ` +
    `<button class="btn" data-a="netRoda" data-h="Pathfinder">Pathfinder</button>` +
    `<button class="btn ghost" data-a="netSai">Desconectar</button></div>\n    ` +
    (bloqueado
      ? '<p class="mute">Uma senha bloqueia a descida: use Backdoor.</p>'
      : ultimo
        ? `<div class="netvir">` +
          `<p class="mute">Último andar: aqui dá para deixar um vírus.\n      Diga o que ele faz (até 2 ações ou mudanças); o` +
          ` mestre dá o DV e quantas Ações na NET leva.</p>\n      <div class="row" style="gap:6px">` +
          `<input id="net-virus" placeholder="O que o vírus faz (ex.: abre todas as portas do andar 3)"` +
          ` aria-label="O que o vírus faz">\n      <button class="btn sm pri" data-a="netVirus">Virus</button></div></div>`
        : fim
          ? '<p class="mute">Fim deste ramo: suba e procure outro caminho.</p>'
          : '') +
    `\n    <div class="nettorre">` +
    dados.andares.map((andar, i) => andarParaNetrunnerHTML(arquitetura, andar, i, estado)).join('') +
    `</div></div>`
  );
}

/* pontos de acesso da arquitetura (mestre): pôr tocando no mapa, escondido ou não, e o DV para o Scanner achar */
function pontosDoMestreHTML(arquitetura) {
  const id = esc(arquitetura.id);
  const dados = arquitetura.dados;
  const pontos = pontosDeAcesso(arquitetura.id, true);
  const lista = pontos
    .map(
      (ponto, i) =>
        `<div class="row netponto">\n      ` +
        `<span>📌 Ponto ${i + 1} · ${ponto.oculto ? '<b>escondido</b>' : 'à vista'}</span>\n      ` +
        `<label class="netpdv">DV do Scanner ` +
        `<input type="number" min="1" max="40" value="${+ponto.dados.netdv || 13}"` +
        ` data-netcampo="pontoDv"\n        data-v="${esc(ponto.id)}" aria-label="DV para o Scanner achar o ponto ${i + 1}">` +
        `</label>\n      ` +
        `<button class="btn sm ghost" data-a="netPontoVer"` +
        ` data-v="${esc(ponto.id)}">${ponto.oculto ? '👁 Mostrar' : '🙈 Esconder'}</button></div>`
    )
    .join('');
  return (
    `<div class="netpontos"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">\n      ` +
    `<button class="btn sm pri" data-a="netPontoPoe" data-id="${id}">📌 Pôr ponto de acesso no mapa</button>\n      ` +
    `<label class="row" style="gap:4px">` +
    `<input type="checkbox" data-netcampo="peOc" data-id="${id}"${dados.peOc ? ' checked' : ''}> Escondido</label>\n      ` +
    `<label class="netpdv">DV ` +
    `<input type="number" min="1" max="40" data-netcampo="peDv" data-id="${id}" value="${+dados.peDv || 13}"` +
    ` aria-label="DV para o Scanner achar"></label>\n      <label class="netpdv">Alcance do Scanner ` +
    `<input type="number" min="5" max="200" step="5" data-netcampo="scanM" data-id="${id}"` +
    ` value="${alcanceDoScanner(arquitetura.id)}"\n        aria-label="Alcance do Scanner em metros"> m</label></div>\n    ` +
    `<p class="mute">` +
    (pontos.length
      ? `Os netrunners conectam a até ${ALCANCE_DO_ACESSO} m de um ponto (8 m com Range Upgrade). Ponto escondido só aparece
      para quem` + ` passar do DV com o Scanner e estiver a até ${alcanceDoScanner(arquitetura.id)} m dele.`
      : 'Sem ponto de acesso no mapa: ninguém consegue conectar. Toque em 📌 e depois no lugar do mapa.') +
    `</p>${lista}</div>`
  );
}

/* o jogador que não é netrunner só vê as arquiteturas que o mestre deixou públicas */
function arquiteturasVisiveis() {
  if (SESSAO.souMestre) return arquiteturas();
  const ficha = minhaFichaDeNetrunner();
  const netrunner = ficha && ficha.cp.papel === 'netrunner';
  const meu = estadoDo(meuTokenNaMesa());
  return arquiteturas().filter(o => netrunner || o.dados.pub || (meu && meu.a === o.id));
}
function mesaNetHTML() {
  const lista = arquiteturasVisiveis();
  const meu = estadoDo(meuTokenNaMesa());
  const orfao =
    meu && !arquiteturaPorId(meu.a)
      ? `<div class="card netarq"><p>A arquitetura em que você estava foi apagada.</p><button class="btn" data-a="netSai">Desconectar</button></div>`
      : '';
  const vazio = SESSAO.souMestre
    ? 'Nenhuma arquitetura ainda. Crie uma para os netrunners invadirem.'
    : arquiteturas().length
      ? 'Nenhuma invasão aberta para acompanhar: o mestre pode deixar uma arquitetura pública.'
      : 'O mestre ainda não criou nenhuma arquitetura da NET.';
  return (
    `<div id="netm"><h3>⚡ NET</h3>` +
    (SESSAO.souMestre ? '<button class="btn pri" data-a="netNova">+ Nova arquitetura</button>' : '') +
    `\n    ${orfao}` +
    (lista.map(arquiteturaHTML).join('') || (orfao ? '' : `<p class="mute">${vazio}</p>`)) +
    `\n    <div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div></div>`
  );
}

/* repinta o quadro aberto quando a mesa muda (outro jogador, o mestre editou), sem atrapalhar quem está digitando */
let ultimaAssinatura = '';
/* o quadro só fica parado enquanto alguém digita (3 s); com o botão do mouse/dedo apertado, espera o clique terminar */
let ultimaDigitacao = 0;
/* hora em que o dedo/mouse apertou (0 = solto); mais de 1,5 s apertado conta como solto (arrastar, toque cancelado) */
let ponteiroDesde = 0;
const ponteiroApertado = () => ponteiroDesde && Date.now() - ponteiroDesde < 1500;
document.addEventListener('input', evento => {
  if (evento.target && evento.target.closest && evento.target.closest('#netm')) ultimaDigitacao = Date.now();
});
addEventListener('pointerdown', () => (ponteiroDesde = Date.now()), true);
['pointerup', 'pointercancel'].forEach(tipo => addEventListener(tipo, () => setTimeout(() => (ponteiroDesde = 0), 0), true));
function mesaRepinta(forcar) {
  const caixa = $('#netm');
  if (!caixa) return;
  if (ponteiroApertado()) {
    setTimeout(() => mesaRepinta(forcar), 120);
    return;
  }
  const assinatura = JSON.stringify([
    arquiteturas().map(o => [o.id, o.dados]),
    [...MAPA.toks.values()].map(t => [estadoDo(t), t.oculto, t.dados && t.dados.netdv]),
    (minhaFichaDeNetrunner() || { cp: {} }).cp.efx,
    combateLigado() && combateLigado().dados.vez
  ]);
  if (!forcar && assinatura === ultimaAssinatura) return;
  const digitando = Date.now() - ultimaDigitacao < 3000 && document.activeElement && caixa.contains(document.activeElement);
  if (!forcar && digitando) {
    setTimeout(() => mesaRepinta(), 3100);
    return;
  }
  ultimaAssinatura = assinatura;
  /* o texto do vírus que alguém está escrevendo não se perde */
  const virus = ($('#net-virus') || {}).value;
  const focado = document.activeElement && caixa.contains(document.activeElement) ? document.activeElement.id : '';
  caixa.outerHTML = mesaNetHTML();
  if (virus && $('#net-virus')) $('#net-virus').value = virus;
  if (focado && $('#' + focado)) $('#' + focado).focus();
}
function mesaAbre() {
  abreJanela('<canvas class="netfundo" aria-hidden="true"></canvas>' + mesaNetHTML());
  ligarFundo();
  /* o modal foca o primeiro campo; sem tirar o foco, a repintura automática ficaria parada */
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  ultimaAssinatura = '';
}

/* ---------- rolagens ---------- */
function minhaFichaDeNetrunner() {
  const ficha = minhaFicha();
  return ficha && ehCpr(ficha) ? ficha : null;
}
function rolar(rotulo, partes, ficha) {
  const base = partes.reduce((soma, parte) => soma + parte[1], 0);
  const modificador = ficha ? cpCalcula(ficha).mod : 0;
  const rolagem = cpRolaDado(base + modificador);
  const termos = modificador ? [...partes, ['ferimento', modificador]] : partes;
  return { total: rolagem.total, conta: cpConta(rolagem, termos) };
}
function partesDaHabilidade(ficha, habilidade) {
  const partes = [['Interface', interfaceDe(ficha)]];
  const booster = BOOSTER_DA_HABILIDADE[habilidade];
  if (booster && boosterAtivo(ficha, booster)) partes.push([programaDoCatalogo(booster)[1], 2]);
  return partes;
}
function anunciar(rotulo, total, detalhe) {
  mostraRolagem({ label: rotulo, total, det: detalhe, mudo: true, fica: true });
  publicaNaMesa({ label: rotulo, total, det: detalhe, mudo: false });
}

/* ---------- ações ---------- */
function arquiteturaPorId(id) {
  const objeto = OBJETOS_DA_MESA.m.get(id);
  return objeto && objeto.tipo === 'net' ? objeto : null;
}
/* sem forçar: se o mestre já está digitando em outro campo, o quadro espera ele sair do campo para repintar */
async function gravarArquitetura(objeto, mudanca) {
  await gravaObjeto({ ...objeto, dados: { ...objeto.dados, ...mudanca } });
  mesaRepinta();
}
async function mudarEstado(mudanca) {
  const token = meuTokenNaMesa();
  const estado = estadoDo(token);
  if (!token || !estado) return null;
  const novo = { ...estado, ...mudanca(estado) };
  await gravarEstado(token, novo);
  mesaRepinta(true);
  return novo;
}

/* Slide: Interface + 1d10 contra PER do ICE + 1d10; despistado, o ICE para de perseguir e volta a esperar no andar dele */
async function deslizar(chave, ficha, estado, objeto) {
  const programa = chave && iceDaChave(objeto, chave);
  if (!programa || !iceAtras(objeto, estado).includes(chave)) return;
  if (!(await usarAcao(ficha, { slide: true }))) return;
  const skunks = skunksVivos(estado);
  const minha = rolar('Slide', [...partesDaHabilidade(ficha, 'Slide'), ...(skunks ? [['Skunk', -2 * skunks]] : [])], ficha);
  const dele = cpRolaDado(programa[9]);
  const escapou = minha.total > dele.total;
  if (escapou) await mudarEstado(e => ({ perse: (e.perse || []).filter(k => k !== chave) }));
  anunciar(
    'Slide contra ' + programa[1],
    minha.total,
    minha.conta + `<br>Percepção do ICE: ${dele.total} → ${escapou ? '<b>escapou</b>: o ICE volta a esperar no andar dele' : 'não escapou'}`
  );
}

/* o progresso dos netrunners é guardado pela posição dos andares: mudar a lista com alguém dentro bagunça esse progresso */
function confirmarMudanca(objeto) {
  const dentro = objeto ? netrunnersEm(objeto.id) : [];
  if (!dentro.length) return true;
  avisaNaMesa(dentro.map(t => infoDoToken(t).nome).join(', ') + ' está nesta arquitetura: espere desconectar para mudar ou apagar os andares.');
  return false;
}

Object.assign(act, {
  async netNova() {
    if (!SESSAO.souMestre) return;
    await gravaObjeto({ id: 'net' + uid(), tipo: 'net', dados: { nome: 'Arquitetura da NET', dif: 'padrao', andares: gerarAndares('padrao') } });
    mesaRepinta(true);
  },
  async netGera(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (!confirmarMudanca(objeto)) return;
    if (objeto && SESSAO.souMestre) await gravarArquitetura(objeto, { andares: gerarAndares(objeto.dados.dif || 'padrao') });
  },
  async netAndarMais(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (objeto && SESSAO.souMestre) await gravarArquitetura(objeto, { andares: [...objeto.dados.andares, { t: 'senha', dv: 8, n: '' }] });
  },
  async netAndarTira(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (!objeto || !SESSAO.souMestre || !confirmarMudanca(objeto)) return;
    const tirado = +botao.dataset.i;
    const antes = objeto.dados.andares;
    /* quem ficava abaixo do andar tirado passa a ficar abaixo do andar de cima dele; índices depois dele andam um para trás */
    const novo = indice => (indice === tirado ? acimaDe(antes, tirado) : indice > tirado ? indice - 1 : indice);
    const andares = antes
      .map((andar, i) => ({ ...andar, p: novo(acimaDe(antes, i)) }))
      .filter((_, i) => i !== tirado)
      .map((andar, j) => {
        const { p, ...resto } = andar;
        if (p < 0 && j > 0) return { ...resto, p: 0 }; /* só o primeiro andar fica na entrada */
        return p === j - 1 ? resto : andar;
      });
    await gravarArquitetura(objeto, { andares });
  },
  async netApaga(botao) {
    if (SESSAO.souMestre && confirmarMudanca(arquiteturaPorId(botao.dataset.id)))
      cpConfirma(
        'Apagar esta arquitetura da NET?',
        async () => {
          await apagaObjetos([botao.dataset.id]);
          mesaRepinta(true);
        },
        'Apagar'
      );
  },
  async netConecta(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const motivo = motivoParaNaoConectar(ficha, token, botao.dataset.id);
    if (motivo) {
      avisaNaMesa(motivo);
      return;
    }
    if (combateLigado() && !(typeof ehAVezDoToken === 'function' && ehAVezDoToken(token))) {
      avisaNaMesa('Espere a sua vez na iniciativa para conectar.');
      return;
    }
    if (estadoDo(token)) return;
    const turno = { k: '', n: 1, p: [], nos: [], sl: false };
    await gravarEstado(token, { a: botao.dataset.id, andar: -1, vis: 0, vt: [], passou: [], arq: [], ctl: [], ice: {}, perse: [], ac: turno });
    /* o turno conta a partir de agora (a conexão gastou 1 Ação na NET) */
    await mudarEstado(e => ({ ac: { ...turno, k: chaveDoTurno(e) } }));
    publicaNaMesa({
      label: '⚡ ' + infoDoToken(token).nome + ' conectou na NET',
      total: '',
      det: esc((arquiteturaPorId(botao.dataset.id) || { dados: { nome: '' } }).dados.nome),
      mudo: false
    });
    if (!$('#netm')) mesaAbre();
    mesaRepinta(true);
  },
  /* desconectar com segurança gasta 1 Ação na NET e precisa estar no alcance do ponto de acesso; fora dele, é insegura */
  async netSai() {
    const token = meuTokenNaMesa();
    const estado = estadoDo(token);
    if (!token || !estado) return;
    const ficha = minhaFichaDeNetrunner();
    if (arquiteturaPorId(estado.a) && pontosDeAcesso(estado.a).length && !noAlcance(token, estado.a, ficha, { ignorarParede: true })) {
      await desconexaoInsegura('Desconectou fora do alcance do ponto de acesso.');
      return;
    }
    if (travado(estado)) {
      const trava = estado.trava.n;
      cpConfirma(
        trava +
          (' impede a desconexão segura até o fim do seu próximo turno. Desconectar assim mesmo, ' +
            'sem segurança (você sofre o efeito do Black ICE atrás de você)?'),
        () => desconexaoInsegura('Desconectou à força, preso pelo ' + trava + '.'),
        'Desconectar assim mesmo'
      );
      return;
    }
    if (ficha && arquiteturaPorId(estado.a) && !(await usarAcao(ficha))) return;
    await gravarEstado(token, null);
    publicaNaMesa({ label: '⚡ ' + infoDoToken(token).nome + ' desconectou', total: '', det: '', mudo: false });
    mesaRepinta(true);
  },
  /* descer: abre a próxima porta; Black ICE à espera disputa a Velocidade e, se ganhar, acerta na hora */
  /* subir volta ao andar de cima (para trocar de ramo); não há teste */
  async netSobe() {
    const estado = estadoDo(meuTokenNaMesa());
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || estado.andar < 0) return;
    await mudarEstado(e => ({ andar: acimaDe(objeto.dados.andares, e.andar) }));
  },
  async netDesce(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || !ficha) return;
    const andares = objeto.dados.andares;
    const caminhos = abaixoDe(andares, estado.andar);
    const pedido = botao && botao.dataset && botao.dataset.v != null ? +botao.dataset.v : caminhos[0];
    const indice = caminhos.includes(pedido) ? pedido : -1;
    const andar = andares[indice];
    const atual = andares[estado.andar];
    const bloqueado = atual && atual.t === 'senha' && !(estado.passou || []).includes(estado.andar);
    if (!andar || bloqueado) return;
    if (travado(estado)) {
      avisaNaMesa(estado.trava.n + ': até o fim do seu próximo turno você não desce na arquitetura.');
      return;
    }
    /* andares já visitados ficam à mostra (vt); estados antigos sem vt contam os andares até o atual */
    const visitados = e => e.vt || andares.map((_, i) => i).filter(i => i <= e.andar);
    await mudarEstado(e => ({ andar: indice, vt: [...new Set([...visitados(e), indice])] }));
    if (andar.t !== 'ice') return;
    const linhas = [];
    const novos = [];
    let pegouAlgum = false;
    const iceDoAndar = andar.ice || [];
    for (let n = 0; n < iceDoAndar.length; n++) {
      const programa = blackIce(iceDoAndar[n]);
      const chave = indice + '-' + n;
      if (!programa || !iceVivo(estado, indice, n) || (estado.perse || []).includes(chave)) continue;
      novos.push(chave);
      await mudarEstado(e => ({ perse: [...new Set([...(e.perse || []), chave])] }));
      const minha = rolar('Velocidade', [['Interface', interfaceDe(ficha)], ...(boosterAtivo(ficha, 'speedy') ? [['Speedy Gonzalvez', 2]] : [])], null);
      const dele = cpRolaDado(programa[10]);
      const pegou = dele.total > minha.total;
      pegouAlgum = pegouAlgum || pegou;
      linhas.push(
        `Velocidade ${minha.total} contra ${dele.total} do ${esc(programa[1])}` +
          (pegou ? ' → <b>te pegou</b><br>' + (await iceAcertaComEfeito(token, ficha, programa, chave)) : ' → você foi mais rápido')
      );
    }
    if (linhas.length) {
      const rotulo = '⚠ Black ICE no andar ' + (indice + 1);
      const detalhe =
        linhas.join('<br>') +
        (combateLigado()
          ? '<br><small>O ICE agora persegue você e entra na iniciativa.</small>'
          : '<br><small>O ICE agora persegue você: fora de combate, o mestre rola o ataque dele a cada turno.</small>');
      if (pegouAlgum) mostrarGolpe(rotulo, '', detalhe);
      else mostraRolagem({ label: rotulo, total: '', det: detalhe, mudo: true, fica: true });
      publicaNaMesa({ label: rotulo, total: '', det: detalhe, mudo: false });
    }
  },
  /* Backdoor, Eye-Dee, Control, Slide e Pathfinder contra o que está no andar */
  async netRoda(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || !ficha) return;
    const habilidade = botao.dataset.h;
    if (habilidade === 'Slide') {
      await deslizar(botao.dataset.k, ficha, estado, objeto);
      return;
    }
    const indice = estado.andar;
    const andar = objeto.dados.andares[indice];
    if (!andar && habilidade !== 'Pathfinder') return;
    const feito = { Backdoor: 'passou', 'Eye-Dee': 'arq', Control: 'ctl' }[habilidade];
    if (feito && (estado[feito] || []).includes(indice)) return;
    if (!(await usarAcao(ficha))) return;
    const minha = rolar(habilidade, partesDaHabilidade(ficha, habilidade), ficha);
    if (habilidade === 'Pathfinder') {
      /* vê tantos andares quanto o resultado, parando na primeira senha com DV maior que a rolagem */
      let vistos = 0;
      for (const proximo of ordemDeLeitura(objeto.dados.andares).map(j => objeto.dados.andares[j])) {
        if (vistos >= minha.total) break;
        vistos++;
        if (proximo.t === 'senha' && proximo.dv > minha.total) break;
      }
      await mudarEstado(e => ({ vis: Math.max(e.vis || 0, vistos) }));
      anunciar('Pathfinder', minha.total, minha.conta + `<br>Mapa: ${vistos} andar${vistos === 1 ? '' : 'es'} visto${vistos === 1 ? '' : 's'}.`);
      return;
    }
    const passou = minha.total > (andar.dv || 0);
    const campo = { Backdoor: 'passou', 'Eye-Dee': 'arq', Control: 'ctl' }[habilidade];
    if (passou && campo) await mudarEstado(e => ({ [campo]: [...(e[campo] || []), indice] }));
    anunciar(
      habilidade + ' no andar ' + (indice + 1),
      minha.total,
      `${minha.conta}<br>${passou ? '<b>Conseguiu</b>' : 'Não conseguiu'}${passou && andar.n ? ': ' + esc(andar.n) : ''}`
    );
  },
  /* ataque contra um Black ICE: Zap (1d6) ou um programa de ataque do deck, contra DEF + 1d10 */
  async netContraIce(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    const chave = botao.dataset.k;
    const alvo = objeto && chave && iceDaChave(objeto, chave);
    if (!alvo || !ficha || !iceAtras(objeto, estado).includes(chave)) return;
    const arma = armaEscolhida(botao, ficha, false);
    if (!(await usarAcao(ficha, { programa: arma ? arma[0] : null }))) return;
    const partes = [['Interface', interfaceDe(ficha)], ...(arma ? [['ATK ' + arma[1], arma[3]]] : [])];
    const minha = rolar(arma ? arma[1] : 'Zap', partes, ficha);
    const defesa = cpRolaDado(alvo[4]);
    let detalhe = minha.conta + `<br>Defesa do ${esc(alvo[1])}: ${defesa.total}`;
    if (minha.total > defesa.total) {
      /* Sword tira 3d6 de Black ICE; Banhammer, 2d6; sem programa, o Zap tira 1d6 */
      const dados = !arma ? '1d6' : arma[0] === 'sword' ? '3d6' : '2d6';
      const rolagem = cpDanoRolaTexto(cpLeDano(dados));
      const resta = Math.max(0, rezCompartilhado(objeto.id, chave, alvo[5]) - rolagem.v);
      await mudarEstado(e => ({ ice: { ...(e.ice || {}), [chave]: resta } }));
      detalhe += `<br>Acertou: <span class="cpconta">${rolagem.tx}</span> de REZ → ${resta ? resta + ' de REZ' : '<b>derrubado</b>'}`;
    } else {
      detalhe += '<br>Errou.';
    }
    anunciar((arma ? arma[1] : 'Zap') + ' contra ' + alvo[1], minha.total, detalhe);
  },
  /* nó de controle ligado a um token: abre o ataque com aquele token como atirador (vale só para este ataque) */
  async netUsaNo(botao) {
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(meuTokenNaMesa());
    if (!MAPA.toks.get(botao.dataset.v) || !ficha || !estado) return;
    if (!(await usarAcao(ficha, { no: estado.andar }))) return;
    MAPA.cpFonte = botao.dataset.v;
    abreJanela(cpJanelaDeAtaqueHTML({ rede: true }));
  },
  /* demônio: defende com Interface + 1d10 (não tem DEF); Sword tira 3d6, Banhammer 2d6, Zap 1d6 */
  async netContraDemonio(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    const indice = +botao.dataset.i;
    const dados = objeto && inimigoDoAndar(objeto.dados.andares[indice]);
    if (!dados || !ficha || indice !== estado.andar || rezCompartilhado(objeto.id, indice + '-d', dados[2]) <= 0) return;
    /* contra um netrunner inimigo valem os programas antipessoais com dano no cérebro (Hellbolt, Vrizzbolt) ou o Zap;
       Sword e Banhammer são contra programas (demônio) */
    const contraPessoa = dados[0] === 'runner';
    const arma = armaEscolhida(botao, ficha, contraPessoa);
    if (!(await usarAcao(ficha, { programa: arma ? arma[0] : null }))) return;
    /* defensores do netrunner inimigo: Flak zera o ATK do programa comum, Armor tira 4 do dano no cérebro */
    const flak = contraPessoa && arma && (dados[5] || []).includes('flak');
    const minha = rolar(
      arma ? arma[1] : 'Zap',
      [['Interface', interfaceDe(ficha)], ...(arma ? [['ATK ' + arma[1] + (flak ? ' (Flak)' : ''), flak ? 0 : arma[3]]] : [])],
      ficha
    );
    const defesa = cpRolaDado(dados[3]);
    let detalhe = minha.conta + `<br>Defesa do ${esc(dados[1])} (Interface ${dados[3]} + 1d10): ${defesa.total}`;
    if (minha.total > defesa.total) {
      const dadosDeDano = !arma ? '1d6' : contraPessoa ? arma[8] || '1d6' : arma[0] === 'sword' ? '3d6' : '2d6';
      const rolagem = cpDanoRolaTexto(cpLeDano(dadosDeDano));
      const armor = contraPessoa && (dados[5] || []).includes('armor') ? 4 : 0;
      if (armor) rolagem.tx += ' − 4 (Armor)';
      const chave = indice + '-d';
      const resta = Math.max(0, rezCompartilhado(objeto.id, chave, dados[2]) - Math.max(0, rolagem.v - armor));
      await mudarEstado(e => ({ ice: { ...(e.ice || {}), [chave]: resta } }));
      const vida = dados[0] === 'runner' ? 'PV' : 'REZ';
      const caiu = dados[0] === 'runner' ? '<b>desconectado</b>: o netrunner inimigo cai da NET' : '<b>derrubado</b>: os nós dele ficam sem dono';
      detalhe += `<br>Acertou: <span class="cpconta">${rolagem.tx}</span> de ${vida} → ${resta ? resta + ' de ' + vida : caiu}`;
    } else {
      detalhe += '<br>Errou.';
    }
    anunciar((arma ? arma[1] : 'Zap') + ' contra ' + dados[1], minha.total, detalhe);
  },
  /* vírus no último andar: Interface + 1d10; o mestre compara com o DV que ele deu e anota o vírus na arquitetura */
  async netVirus() {
    const ficha = minhaFichaDeNetrunner();
    const texto = (($('#net-virus') || {}).value || '').trim();
    if (!ficha) return;
    if (!texto) {
      avisaNaMesa('Escreva o que o vírus faz antes de rolar.');
      return;
    }
    const estado = estadoDo(meuTokenNaMesa());
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || estado.andar !== ultimoAndar(objeto.dados.andares)) return;
    if (iceAtras(objeto, estado).length) {
      avisaNaMesa('Com Black ICE atrás de você não dá para deixar o vírus: derrube ou despiste antes.');
      return;
    }
    if (!(await usarAcao(ficha))) return;
    const minha = rolar('Virus', [['Interface', interfaceDe(ficha)]], ficha);
    anunciar(
      'Vírus deixado na NET',
      minha.total,
      `${minha.conta}<br>${esc(texto)}<br>` + `<small>O mestre compara com o DV do vírus. Quem quiser apagá-lo depois precisa passar deste número.</small>`
    );
  }
});

/* campos do mestre: nome, dificuldade e cada andar (gravam ao sair do campo) */
document.addEventListener('change', evento => {
  const campo = evento.target && evento.target.dataset && evento.target.dataset.netcampo;
  if (!campo || !SESSAO || !SESSAO.souMestre) return;
  /* DV de um ponto já posto: grava ao sair do campo, sem botão */
  if (campo === 'pontoDv') {
    const ponto = MAPA.toks.get(evento.target.dataset.v);
    if (ponto) salvaDadosDoToken(ponto, { netdv: Math.max(1, Math.min(40, Math.round(+evento.target.value) || 13)) });
    return;
  }
  const objeto = arquiteturaPorId(evento.target.dataset.id);
  if (!objeto) return;
  const valor = evento.target.value;
  if (campo === 'pub' || campo === 'peOc') {
    gravarArquitetura(objeto, { [campo]: !!evento.target.checked });
    return;
  }
  if (campo === 'scanM') {
    gravarArquitetura(objeto, { scanM: Math.max(5, Math.min(200, Math.round(+valor) || ALCANCE_PADRAO_DO_SCANNER)) });
    return;
  }
  if (campo === 'peDv') {
    gravarArquitetura(objeto, { peDv: Math.max(1, Math.min(40, Math.round(+valor) || 13)) });
    return;
  }
  if (campo === 'nome' || campo === 'dif') {
    gravarArquitetura(objeto, { [campo]: campo === 'nome' ? valor.slice(0, 60) : valor });
    return;
  }
  const andares = objeto.dados.andares.map(a => ({ ...a }));
  const andar = andares[+evento.target.dataset.i];
  if (!andar) return;
  if (campo === 't') {
    /* troca de tipo: limpa o que era do tipo anterior (ICE, demônio, token do nó) */
    delete andar.ice;
    delete andar.dem;
    delete andar.tok;
    delete andar.progs;
    andar.t = valor;
    if (valor === 'ice') andar.ice = andar.ice || ['hellhound'];
    else if (valor === 'demonio') andar.dem = andar.dem || 'imp';
    else if (valor === 'runner') andar.dv = andar.dv && andar.dv <= 10 ? andar.dv : 4;
    else andar.dv = DIFICULDADES[objeto.dados.dif || 'padrao'][1]; /* troca de tipo: o DV volta ao da dificuldade (não herda a Interface) */
  }
  if (campo === 'dv') andar.dv = Math.max(0, Math.round(+valor || 0));
  if (campo === 'p') {
    const acima = Math.round(+valor);
    const indice = +evento.target.dataset.i;
    if (acima >= 0 && acima < indice) {
      if (acima === indice - 1) delete andar.p;
      else andar.p = acima;
    }
  }
  if (campo === 'prog') {
    const atuais = new Set(Array.isArray(andar.progs) ? andar.progs : PROGRAMAS_DO_RUNNER_PADRAO);
    if (evento.target.checked) atuais.add(evento.target.dataset.p);
    else atuais.delete(evento.target.dataset.p);
    andar.progs = PROGRAMAS_DE_RUNNER.filter(k => atuais.has(k));
  }
  if (campo === 'ice') {
    const nomes = valor
      .split(',')
      .map(x => x.trim().toLowerCase())
      .filter(Boolean);
    const invalidos = nomes.filter(x => !blackIce(x) || !blackIce(x)[2].startsWith('bice'));
    if (invalidos.length)
      avisaNaMesa(
        'Black ICE desconhecido: ' +
          invalidos.join(', ') +
          '. Use: asp, giant, hellhound, kraken, liche, raven, scorpion, skunk, wisp, dragon, killer, sabertooth.'
      );
    andar.ice = nomes.filter(x => !invalidos.includes(x));
  }
  if (campo === 'n') andar.n = valor.slice(0, 200);
  if (campo === 'dem') andar.dem = demonio(valor) ? valor : 'imp';
  if (campo === 'tok') andar.tok = MAPA.toks.get(valor) ? valor : '';
  gravarArquitetura(objeto, { andares });
});
