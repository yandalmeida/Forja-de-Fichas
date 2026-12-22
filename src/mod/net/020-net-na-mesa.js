/* ================= NET NA MESA =================
   Arquitetura = objeto da mesa (sessao_objs) do tipo 'net', criado pelo mestre:
     dados = {nome, dif: 'basica'|'padrao'|'incomum'|'avancada', andares: [{t: 'arquivo'|'senha'|'no'|'ice'|'demonio'|'vazio', dv, ice: [chave], dem, tok, n: nota}]}
     (no: tok = token do mapa que o nó controla, como uma torreta; demonio: dem = chave de CPR.DEMONIOS)
   Progresso de cada netrunner = no próprio token (o jogador pode gravar nele, sem mexer no banco):
     token.dados.net = {a: id da arquitetura, andar: índice do andar aberto (-1 = conectado, antes do primeiro), vis: andares vistos,
                        passou: [senhas quebradas], arq: [arquivos lidos], ctl: [nós controlados], ice: {'andar-n': REZ restante}, fora: ['andar-n']}
   Regras (livro, pp. 199-211): Interface + 1d10 contra o DV; ao abrir um andar com Black ICE, corrida de Velocidade (Interface + bônus + 1d10
   contra VEL + 1d10): se o ICE ganhar, acerta na hora; Slide contra PER + 1d10; ataque do ICE: ATK + 1d10 contra Interface + 1d10. */

const DIFICULDADES = {basica: ['Básica', 6], padrao: ['Padrão', 8], incomum: ['Incomum', 10], avancada: ['Avançada', 12]};
const NOME_DO_ANDAR = {arquivo: 'Arquivo', senha: 'Senha', no: 'Nó de controle', ice: 'Black ICE', demonio: 'Demônio', runner: 'Netrunner inimigo', vazio: 'Vazio'};
const demonio = chave => ((window.CPR && CPR.DEMONIOS) || []).find(x => x[0] === chave) || null;
/* os dois primeiros andares (o "saguão"), rolados com 1d6 */
const SAGUAO = [['arquivo', 6], ['senha', 6], ['senha', 8], ['ice', 'skunk'], ['ice', 'wisp'], ['ice', 'killer']];
/* demais andares, rolados com 3d6 (de 3 a 18): Black ICE por chave; 9 e 12 senha, 10 arquivo, 11 nó (o DV vem da dificuldade) */
const ICE_POR_DIFICULDADE = {
  basica: {3: ['hellhound'], 4: ['sabertooth'], 5: ['raven', 'raven'], 6: ['hellhound'], 7: ['wisp'], 8: ['raven'], 13: ['skunk'], 14: ['asp'],
    15: ['scorpion'], 16: ['killer', 'skunk'], 17: ['wisp', 'wisp', 'wisp'], 18: ['liche']},
  padrao: {3: ['hellhound', 'hellhound'], 4: ['hellhound', 'killer'], 5: ['skunk', 'skunk'], 6: ['sabertooth'], 7: ['scorpion'], 8: ['hellhound'],
    13: ['asp'], 14: ['killer'], 15: ['liche'], 16: ['asp'], 17: ['raven', 'raven', 'raven'], 18: ['liche', 'raven']},
  incomum: {3: ['kraken'], 4: ['hellhound', 'scorpion'], 5: ['hellhound', 'killer'], 6: ['raven', 'raven'], 7: ['sabertooth'], 8: ['hellhound'],
    13: ['killer'], 14: ['liche'], 15: ['dragon'], 16: ['asp', 'raven'], 17: ['dragon', 'wisp'], 18: ['giant']},
  avancada: {3: ['hellhound', 'hellhound', 'hellhound'], 4: ['asp', 'asp'], 5: ['hellhound', 'liche'], 6: ['wisp', 'wisp', 'wisp'],
    7: ['hellhound', 'sabertooth'], 8: ['kraken'], 13: ['giant'], 14: ['dragon'], 15: ['killer', 'scorpion'], 16: ['kraken'],
    17: ['raven', 'wisp', 'hellhound'], 18: ['dragon', 'dragon']},
};
const ANDAR_PELO_3D6 = {9: 'senha', 10: 'arquivo', 11: 'no', 12: 'senha'};

const d = lados => 1 + Math.floor(Math.random() * lados);

/* ---------- ramos: cada andar guarda qual fica acima dele (campo p); sem p, é o anterior da lista ---------- */
const acimaDe = (andares, i) => andares[i] && andares[i].p != null ? andares[i].p : i - 1;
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
function foiVisto(andares, i, estado) {
  if ((estado.vt || []).includes(i)) return true;
  if (!estado.vt && i <= estado.andar) return true;
  const posicao = ordemDeLeitura(andares).indexOf(i);
  return posicao >= 0 && posicao < (estado.vis || 0);
}
/* demônio ou netrunner inimigo do andar, no formato [chave, nome, vida, Interface, Ações na NET] */
function inimigoDoAndar(andar) {
  if (!andar) return null;
  if (andar.t === 'demonio') return demonio(andar.dem);
  if (andar.t === 'runner') return ['runner', andar.n || 'Netrunner inimigo', andar.pv || 25, Math.max(1, Math.min(10, andar.dv || 4)), 2];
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
const arquiteturas = () => [...MO.m.values()].filter(o => o.tipo === 'net' && o.dados);
const blackIce = chave => programaDoCatalogo(chave);

/* ---------- gerar uma arquitetura pelas tabelas do livro (um ramo só; o mestre ajusta à mão) ---------- */
function gerarAndares(dificuldade) {
  const dv = DIFICULDADES[dificuldade][1];
  const total = d(6) + d(6) + d(6);
  const andares = [];
  for (let i = 0; i < total; i++) {
    if (i < 2) {
      const [tipo, valor] = SAGUAO[d(6) - 1];
      andares.push(tipo === 'ice' ? {t: 'ice', ice: [valor], n: ''} : {t: tipo, dv: valor, n: ''});
      continue;
    }
    const rolagem = d(6) + d(6) + d(6);
    const tipo = ANDAR_PELO_3D6[rolagem];
    andares.push(tipo ? {t: tipo, dv, n: ''} : {t: 'ice', ice: ICE_POR_DIFICULDADE[dificuldade][rolagem].slice(), n: ''});
  }
  return ramificar(andares);
}

/* ---------- quem está na NET ---------- */
function meuTokenNaMesa() {
  return typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
}
function estadoDo(token) {
  return (token && token.dados && token.dados.net) || null;
}
function netrunnersEm(idArquitetura) {
  return [...MP.toks.values()].filter(t => estadoDo(t) && estadoDo(t).a === idArquitetura);
}
async function gravarEstado(token, estado) {
  await mpDadosSalva(token, {net: estado});
}
function iceVivo(estado, andar, n) {
  const chave = andar + '-' + n;
  return !(estado.fora || []).includes(chave) && (estado.ice || {})[chave] !== 0;
}

/* ---------- desenho ---------- */
function andarParaMestreHTML(arquitetura, andar, indice) {
  const id = esc(arquitetura.id);
  const tipos = Object.entries(NOME_DO_ANDAR).map(([k, n]) => `<option value="${k}"${andar.t === k ? ' selected' : ''}>${n}</option>`).join('');
  const valor = andar.t === 'ice' ? (andar.ice || []).join(', ') : andar.dv || '';
  const andares = arquitetura.dados.andares;
  const ramo = indice > 0 ? `<select data-netcampo="p" data-id="${id}" data-i="${indice}" aria-label="Andar acima do andar ${indice + 1}">
      ${andares.slice(0, indice).map((_, j) => `<option value="${j}"${acimaDe(andares, indice) === j ? ' selected' : ''}>Abaixo do ${j + 1}</option>`).join('')}</select>` : '';
  const extra = andar.t === 'demonio' ? `<select data-netcampo="dem" data-id="${id}" data-i="${indice}" aria-label="Demônio do andar ${indice + 1}">
      ${((window.CPR && CPR.DEMONIOS) || []).map(x => `<option value="${x[0]}"${andar.dem === x[0] ? ' selected' : ''}>${x[1]} (REZ ${x[2]}, Interface ${x[3]})</option>`).join('')}</select>`
    : andar.t === 'no' ? `<select data-netcampo="tok" data-id="${id}" data-i="${indice}" aria-label="Token que o nó do andar ${indice + 1} controla">
      <option value="">Sem token no mapa</option>${[...MP.toks.values()].filter(t => !t.membro).map(t =>
        `<option value="${esc(t.id)}"${andar.tok === t.id ? ' selected' : ''}>Controla: ${esc(mpInfo(t).nome)}</option>`).join('')}</select>` : '';
  const quem = netrunnersEm(arquitetura.id).filter(t => estadoDo(t).andar === indice).map(t => esc(mpInfo(t).nome)).join(', ');
  return `<div class="netand m${acimaDe(andares, indice) !== indice - 1 ? ' ramo' : ''}"><b class="netn">${indice + 1}</b>
    <select data-netcampo="t" data-id="${id}" data-i="${indice}" aria-label="Tipo do andar ${indice + 1}">${tipos}</select>
    <input data-netcampo="${andar.t === 'ice' ? 'ice' : 'dv'}" data-id="${id}" data-i="${indice}" value="${esc(String(valor))}"
      placeholder="${andar.t === 'ice' ? 'hellhound, killer' : andar.t === 'runner' ? 'Interface' : 'DV'}"
      aria-label="${andar.t === 'ice' ? 'Black ICE' : andar.t === 'runner' ? 'Interface' : 'DV'} do andar ${indice + 1}">
    <input data-netcampo="n" data-id="${id}" data-i="${indice}" value="${esc(andar.n || '')}" placeholder="O que é (câmeras, arquivo de folha de pagamento…)"
      aria-label="Nota do andar ${indice + 1}">
    <button class="x" data-a="netAndarTira" data-id="${id}" data-i="${indice}" aria-label="Tirar o andar ${indice + 1}">✕</button>
    ${extra || ramo ? `<div class="netext">${ramo}${extra}</div>` : ''}${quem ? `<small class="netquem">⚡ ${quem}</small>` : ''}</div>`;
}

function andarParaNetrunnerHTML(arquitetura, andar, indice, estado) {
  const andares = arquitetura.dados.andares;
  const emRamo = acimaDe(andares, indice) !== indice - 1 ? ' ramo' : '';
  if (!foiVisto(andares, indice, estado)) return `<div class="netand oculto${emRamo}"><b class="netn">${indice + 1}</b><span class="mute">???</span></div>`;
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
    const alvo = andar.t === 'no' && andar.tok && MP.toks.get(andar.tok);
    if (feito && alvo) {
      conteudo += ` · você controla <b>${esc(mpInfo(alvo).nome)}</b>`;
      botoes = `<button class="btn sm pri" data-a="netUsaNo" data-v="${esc(alvo.id)}">🎯 Atacar com ${esc(mpInfo(alvo).nome)}</button>`;
    }
  }
  if (andar.t === 'demonio' || andar.t === 'runner') {
    const dados = inimigoDoAndar(andar);
    if (dados) {
      const chave = indice + '-d';
      const rez = (estado.ice || {})[chave];
      const vivo = rez !== 0;
      const vida = andar.t === 'runner' ? 'PV' : 'REZ';
      conteudo += `: <span class="netice${vivo ? '' : ' fora'}">${esc(dados[1])} <small>${vida} ${rez == null ? dados[2] : rez}/${dados[2]} · Interface ${dados[3]}</small></span>`;
      if (aqui && vivo) {
        botoes = `<button class="btn sm" data-a="netContraDemonio" data-i="${indice}">🎯 Atacar</button>`
          + `<button class="btn sm ghost" data-a="netDemonioZap" data-i="${indice}">${andar.t === 'runner' ? 'Ele usa Zap' : 'Demônio usa Zap'}</button>`;
      }
    }
  }
  if (andar.t === 'ice') {
    conteudo += ': ' + (andar.ice || []).map((chave, n) => {
      const programa = blackIce(chave);
      if (!programa) return esc(chave);
      const vivo = iceVivo(estado, indice, n);
      const rez = (estado.ice || {})[indice + '-' + n];
      const acoes = aqui && vivo ? ` <button class="btn sm" data-a="netContraIce" data-i="${indice}" data-n="${n}">🎯 Atacar</button>`
        + ` <button class="btn sm ghost" data-a="netIceAtaca" data-i="${indice}" data-n="${n}">ICE ataca</button>`
        + ` <button class="btn sm ghost" data-a="netRoda" data-h="Slide" data-i="${indice}" data-n="${n}">Slide</button>` : '';
      return `<span class="netice${vivo ? '' : ' fora'}">${esc(programa[1])} <small>REZ ${rez == null ? programa[5] : rez}/${programa[5]}</small>${acoes}</span>`;
    }).join('');
  }
  return `<div class="netand${aqui ? ' aqui' : ''}${emRamo}"><b class="netn">${indice + 1}</b><span>${conteudo}</span><span class="row netacs">${botoes}</span></div>`;
}

function arquiteturaHTML(arquitetura) {
  const dados = arquitetura.dados;
  const mestre = SES.souMestre;
  const meuToken = meuTokenNaMesa();
  const estado = estadoDo(meuToken);
  const conectado = estado && estado.a === arquitetura.id;
  const cabecalho = `<div class="row nettop"><h4>${esc(dados.nome || 'Arquitetura')}</h4><span class="chip">${DIFICULDADES[dados.dif || 'padrao'][0]}</span>
    <span class="chip">${dados.andares.length} andares</span></div>`;
  if (mestre) {
    const dificuldades = Object.entries(DIFICULDADES).map(([k, [n]]) => `<option value="${k}"${dados.dif === k ? ' selected' : ''}>${n}</option>`).join('');
    return `<div class="card netarq">${cabecalho}
      <div class="row netcfg"><input data-netcampo="nome" data-id="${esc(arquitetura.id)}" value="${esc(dados.nome || '')}" aria-label="Nome da arquitetura">
      <select data-netcampo="dif" data-id="${esc(arquitetura.id)}" aria-label="Dificuldade">${dificuldades}</select>
      <button class="btn sm" data-a="netGera" data-id="${esc(arquitetura.id)}">🎲 Rolar andares</button>
      <button class="btn sm" data-a="netAndarMais" data-id="${esc(arquitetura.id)}">+ Andar</button>
      <button class="btn sm ghost" data-a="netApaga" data-id="${esc(arquitetura.id)}">Apagar</button></div>
      ${dados.andares.map((andar, i) => andarParaMestreHTML(arquitetura, andar, i)).join('')}</div>`;
  }
  if (!conectado) {
    return `<div class="card netarq">${cabecalho}<button class="btn pri" data-a="netConecta" data-id="${esc(arquitetura.id)}">⚡ Conectar</button></div>`;
  }
  const atual = dados.andares[estado.andar];
  const bloqueado = atual && atual.t === 'senha' && !(estado.passou || []).includes(estado.andar);
  const caminhos = abaixoDe(dados.andares, estado.andar);
  const fim = !caminhos.length;
  const ultimo = dados.andares.length > 0 && estado.andar === ultimoAndar(dados.andares);
  const desce = fim ? `<button class="btn pri" disabled>⬇ Descer</button>` : caminhos.map(j => `<button class="btn pri" data-a="netDesce" data-v="${j}"${bloqueado ? ' disabled' : ''}>
      ⬇ ${estado.andar < 0 ? 'Abrir o primeiro andar' : caminhos.length > 1 ? 'Descer para o andar ' + (j + 1) + (j !== estado.andar + 1 ? ' (ramo)' : '') : 'Descer um andar'}</button>`).join('');
  const sobe = estado.andar >= 0 ? '<button class="btn ghost" data-a="netSobe">⬆ Subir</button>' : '';
  return `<div class="card netarq">${cabecalho}
    <div class="row netcfg">${desce}${sobe}
    <button class="btn" data-a="netRoda" data-h="Pathfinder">Pathfinder</button><button class="btn ghost" data-a="netSai">Desconectar</button></div>
    ${bloqueado ? '<p class="mute">Uma senha bloqueia a descida: use Backdoor.</p>' : ultimo ? `<div class="netvir"><p class="mute">Último andar: aqui dá para deixar um vírus.
      Diga o que ele faz (até 2 ações ou mudanças); o mestre dá o DV e quantas Ações na NET leva.</p>
      <div class="row" style="gap:6px"><input id="net-virus" placeholder="O que o vírus faz (ex.: abre todas as portas do andar 3)" aria-label="O que o vírus faz">
      <button class="btn sm pri" data-a="netVirus">Virus</button></div></div>` : fim ? '<p class="mute">Fim deste ramo: suba e procure outro caminho.</p>' : ''}
    ${dados.andares.map((andar, i) => andarParaNetrunnerHTML(arquitetura, andar, i, estado)).join('')}</div>`;
}

function mesaNetHTML() {
  const lista = arquiteturas();
  const meu = estadoDo(meuTokenNaMesa());
  const orfao = meu && !arquiteturaPorId(meu.a)
    ? '<div class="card netarq"><p>A arquitetura em que você estava foi apagada.</p><button class="btn" data-a="netSai">Desconectar</button></div>' : '';
  const vazio = SES.souMestre ? 'Nenhuma arquitetura ainda. Crie uma para os netrunners invadirem.' : 'O mestre ainda não criou nenhuma arquitetura da NET.';
  return `<div id="netm"><h3>⚡ NET</h3>${SES.souMestre ? '<button class="btn pri" data-a="netNova">+ Nova arquitetura</button>' : ''}
    ${orfao}${lista.map(arquiteturaHTML).join('') || (orfao ? '' : `<p class="mute">${vazio}</p>`)}
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="fechamodal">Fechar</button></div></div>`;
}

/* repinta o quadro aberto quando a mesa muda (outro jogador, o mestre editou), sem atrapalhar quem está digitando */
let ultimaAssinatura = '';
function mesaRepinta(forcar) {
  const caixa = $('#netm');
  if (!caixa) return;
  const assinatura = JSON.stringify([arquiteturas().map(o => [o.id, o.dados]), [...MP.toks.values()].map(t => estadoDo(t))]);
  if (!forcar && assinatura === ultimaAssinatura) return;
  if (!forcar && document.activeElement && caixa.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  ultimaAssinatura = assinatura;
  caixa.outerHTML = mesaNetHTML();
}
function mesaAbre() {
  modal(mesaNetHTML());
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
  const modificador = ficha ? cpCalc(ficha).mod : 0;
  const rolagem = cpRola(base + modificador);
  const termos = modificador ? [...partes, ['ferimento', modificador]] : partes;
  return {total: rolagem.total, conta: cpConta(rolagem, termos)};
}
function partesDaHabilidade(ficha, habilidade) {
  const partes = [['Interface', interfaceDe(ficha)]];
  const booster = BOOSTER_DA_HABILIDADE[habilidade];
  if (booster && boosterAtivo(ficha, booster)) partes.push([programaDoCatalogo(booster)[1], 2]);
  return partes;
}
function anunciar(rotulo, total, detalhe) {
  show({label: rotulo, total, det: detalhe, mudo: true, fica: true});
  sesPublica({label: rotulo, total, det: detalhe, mudo: false});
}

/* ICE que pega o netrunner: efeito e, se tiver, dano no cérebro (direto nos PV; o programa Armor tira 4) */
function iceAcerta(token, ficha, programa) {
  let detalhe = esc(programa[1] + ': ' + programa[6]);
  if (programa[8] && programa[2] === 'bice_pes') {
    const rolagem = cpDanoRolaTx(cpDanoLe(programa[8]));
    const armor = boosterAtivo(ficha, 'armor') ? 4 : 0;
    const dano = Math.max(0, rolagem.v - armor);
    detalhe += `<br><span class="cpconta">${rolagem.tx}</span>${armor ? ' − 4 (Armor)' : ''} → <b>${dano}</b> no cérebro`;
    if (dano) danoAplica(token.id, dano, '', programa[1]);
  }
  if (programa[8] && programa[2] === 'bice_prog') {
    const rolagem = cpDanoRolaTx(cpDanoLe(programa[8]));
    detalhe += `<br><span class="cpconta">${rolagem.tx}</span> de REZ num programa ativo (tire na aba Papel; se zerar, ele é destruído)`;
  }
  return detalhe;
}

/* ---------- ações ---------- */
function arquiteturaPorId(id) {
  const objeto = MO.m.get(id);
  return objeto && objeto.tipo === 'net' ? objeto : null;
}
/* sem forçar: se o mestre já está digitando em outro campo, o quadro espera ele sair do campo para repintar */
async function gravarArquitetura(objeto, mudanca) {
  await moSalva({...objeto, dados: {...objeto.dados, ...mudanca}});
  mesaRepinta();
}
async function mudarEstado(mudanca) {
  const token = meuTokenNaMesa();
  const estado = estadoDo(token);
  if (!token || !estado) return null;
  const novo = {...estado, ...mudanca(estado)};
  await gravarEstado(token, novo);
  mesaRepinta(true);
  return novo;
}

/* o progresso dos netrunners é guardado pela posição dos andares: mudar a lista com alguém dentro bagunça esse progresso */
function confirmarMudanca(objeto) {
  const dentro = objeto ? netrunnersEm(objeto.id) : [];
  return !dentro.length || confirm(dentro.map(t => mpInfo(t).nome).join(', ') + ' está nesta arquitetura. Mudar os andares pode bagunçar o progresso. Continuar?');
}

Object.assign(act, {
  async netNova() {
    if (!SES.souMestre) return;
    await moSalva({id: 'net' + uid(), tipo: 'net', dados: {nome: 'Arquitetura da NET', dif: 'padrao', andares: gerarAndares('padrao')}});
    mesaRepinta(true);
  },
  async netGera(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (!confirmarMudanca(objeto)) return;
    if (objeto && SES.souMestre) await gravarArquitetura(objeto, {andares: gerarAndares(objeto.dados.dif || 'padrao')});
  },
  async netAndarMais(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (objeto && SES.souMestre) await gravarArquitetura(objeto, {andares: [...objeto.dados.andares, {t: 'senha', dv: 8, n: ''}]});
  },
  async netAndarTira(botao) {
    const objeto = arquiteturaPorId(botao.dataset.id);
    if (!objeto || !SES.souMestre || !confirmarMudanca(objeto)) return;
    const tirado = +botao.dataset.i;
    const antes = objeto.dados.andares;
    /* quem ficava abaixo do andar tirado passa a ficar abaixo do andar de cima dele; índices depois dele andam um para trás */
    const novo = indice => (indice === tirado ? acimaDe(antes, tirado) : indice > tirado ? indice - 1 : indice);
    const andares = antes.map((andar, i) => ({...andar, p: novo(acimaDe(antes, i))})).filter((_, i) => i !== tirado)
      .map((andar, j) => {
        const {p, ...resto} = andar;
        if (p < 0 && j > 0) return {...resto, p: 0}; /* só o primeiro andar fica na entrada */
        return p === j - 1 ? resto : andar;
      });
    await gravarArquitetura(objeto, {andares});
  },
  async netApaga(botao) {
    if (SES.souMestre && confirm('Apagar esta arquitetura da NET?')) {
      await moApaga([botao.dataset.id]);
      mesaRepinta(true);
    }
  },
  async netConecta(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    if (!token || !ficha) {
      sesAvisoTxt('Ponha o seu token no mapa e escolha a sua ficha de Cyberpunk na aba Mesa.');
      return;
    }
    if (!ficha.cp.deck.q) sesAvisoTxt('Lembrete: sem cyberdeck na ficha, não há programas para usar.');
    await gravarEstado(token, {a: botao.dataset.id, andar: -1, vis: 0, passou: [], arq: [], ctl: [], ice: {}, fora: []});
    sesPublica({label: '⚡ ' + mpInfo(token).nome + ' conectou na NET', total: '', det: esc((arquiteturaPorId(botao.dataset.id) || {dados: {nome: ''}}).dados.nome), mudo: false});
    mesaRepinta(true);
  },
  async netSai() {
    const token = meuTokenNaMesa();
    if (!token) return;
    await gravarEstado(token, null);
    sesPublica({label: '⚡ ' + mpInfo(token).nome + ' desconectou', total: '', det: '', mudo: false});
    mesaRepinta(true);
  },
  /* descer: abre a próxima porta; Black ICE à espera disputa a Velocidade e, se ganhar, acerta na hora */
  /* subir volta ao andar de cima (para trocar de ramo); não há teste */
  async netSobe() {
    const estado = estadoDo(meuTokenNaMesa());
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || estado.andar < 0) return;
    await mudarEstado(e => ({andar: acimaDe(objeto.dados.andares, e.andar)}));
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
    /* andares já visitados ficam à mostra (vt); estados antigos sem vt contam os andares até o atual */
    const visitados = e => e.vt || andares.map((_, i) => i).filter(i => i <= e.andar);
    await mudarEstado(e => ({andar: indice, vt: [...new Set([...visitados(e), indice])]}));
    if (andar.t !== 'ice') return;
    const linhas = [];
    (andar.ice || []).forEach((chave, n) => {
      const programa = blackIce(chave);
      if (!programa || !iceVivo(estado, indice, n)) return;
      const minha = rolar('Velocidade', [['Interface', interfaceDe(ficha)], ...(boosterAtivo(ficha, 'speedy') ? [['Speedy Gonzalvez', 2]] : [])], null);
      const dele = cpRola(programa[10]);
      const pegou = dele.total > minha.total;
      linhas.push(`<b>${esc(programa[1])}</b>: sua Velocidade ${minha.total} contra ${dele.total}` + (pegou ? ' → <b>te pegou</b><br>' + iceAcerta(token, ficha, programa) : ' → você foi mais rápido'));
    });
    if (linhas.length) anunciar('⚠ Black ICE no andar ' + (indice + 1), '', linhas.join('<br>'));
  },
  /* Backdoor, Eye-Dee, Control, Slide e Pathfinder contra o que está no andar */
  async netRoda(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || !ficha) return;
    const habilidade = botao.dataset.h;
    const indice = botao.dataset.i == null ? estado.andar : +botao.dataset.i;
    const andar = objeto.dados.andares[indice];
    if (!andar && habilidade !== 'Pathfinder') return;
    if (habilidade === 'Slide' && !blackIce((andar.ice || [])[+botao.dataset.n])) return;
    const minha = rolar(habilidade, partesDaHabilidade(ficha, habilidade), ficha);
    if (habilidade === 'Pathfinder') {
      /* vê tantos andares quanto o resultado, parando na primeira senha com DV maior que a rolagem */
      let vistos = 0;
      for (const proximo of ordemDeLeitura(objeto.dados.andares).map(j => objeto.dados.andares[j])) {
        if (vistos >= minha.total) break;
        vistos++;
        if (proximo.t === 'senha' && proximo.dv > minha.total) break;
      }
      await mudarEstado(e => ({vis: Math.max(e.vis || 0, vistos)}));
      anunciar('Pathfinder', minha.total, minha.conta + `<br>Mapa: ${vistos} andar${vistos === 1 ? '' : 'es'} visto${vistos === 1 ? '' : 's'}.`);
      return;
    }
    if (habilidade === 'Slide') {
      const n = +botao.dataset.n;
      const programa = blackIce(andar.ice[n]);
      const dele = cpRola(programa[9]);
      const escapou = minha.total > dele.total;
      if (escapou) await mudarEstado(e => ({fora: [...(e.fora || []), indice + '-' + n]}));
      anunciar('Slide contra ' + programa[1], minha.total, minha.conta + `<br>Percepção do ICE: ${dele.total} → ${escapou ? '<b>escapou</b>' : 'não escapou'}`);
      return;
    }
    const passou = minha.total > (andar.dv || 0);
    const campo = {Backdoor: 'passou', 'Eye-Dee': 'arq', Control: 'ctl'}[habilidade];
    if (passou && campo) await mudarEstado(e => ({[campo]: [...(e[campo] || []), indice]}));
    anunciar(habilidade + ' no andar ' + (indice + 1), minha.total, minha.conta + `<br>${passou ? '<b>Conseguiu</b>' : 'Não conseguiu'}` + (passou && andar.n ? ': ' + esc(andar.n) : ''));
  },
  /* ataque contra um Black ICE: Zap (1d6) ou um programa de ataque do deck, contra DEF + 1d10 */
  async netContraIce(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || !ficha) return;
    const indice = +botao.dataset.i;
    const n = +botao.dataset.n;
    const alvo = blackIce(((objeto.dados.andares[indice] || {}).ice || [])[n]);
    if (!alvo) return;
    const ataques = ficha.cp.deck.progs.map(p => programaDoCatalogo(p.k)).filter(p => p && p[2] === 'ataque_prog');
    const arma = ataques.find(p => p[0] === 'sword') || ataques[0] || null;
    const partes = [['Interface', interfaceDe(ficha)], ...(arma ? [['ATK ' + arma[1], arma[3]]] : [])];
    const minha = rolar(arma ? arma[1] : 'Zap', partes, ficha);
    const defesa = cpRola(alvo[4]);
    let detalhe = minha.conta + `<br>Defesa do ${esc(alvo[1])}: ${defesa.total}`;
    if (minha.total > defesa.total) {
      /* Sword tira 3d6 de Black ICE; Banhammer, 2d6; sem programa, o Zap tira 1d6 */
      const dados = !arma ? '1d6' : arma[0] === 'sword' ? '3d6' : '2d6';
      const rolagem = cpDanoRolaTx(cpDanoLe(dados));
      const chave = indice + '-' + n;
      const resta = Math.max(0, ((estado.ice || {})[chave] ?? alvo[5]) - rolagem.v);
      await mudarEstado(e => ({ice: {...(e.ice || {}), [chave]: resta}}));
      detalhe += `<br>Acertou: <span class="cpconta">${rolagem.tx}</span> de REZ → ${resta ? resta + ' de REZ' : '<b>derrubado</b>'}`;
    } else {
      detalhe += '<br>Errou.';
    }
    anunciar((arma ? arma[1] : 'Zap') + ' contra ' + alvo[1], minha.total, detalhe);
  },
  /* nó de controle ligado a um token: abre o ataque com aquele token como atirador (vale só para este ataque) */
  netUsaNo(botao) {
    if (!MP.toks.get(botao.dataset.v)) return;
    MP.cpFonte = botao.dataset.v;
    modal(cpAtqModalHTML());
  },
  /* demônio: defende com Interface + 1d10 (não tem DEF); Sword tira 3d6, Banhammer 2d6, Zap 1d6 */
  async netContraDemonio(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    const indice = +botao.dataset.i;
    const dados = objeto && inimigoDoAndar(objeto.dados.andares[indice]);
    if (!dados || !ficha) return;
    /* contra um netrunner inimigo valem os programas antipessoais com dano no cérebro (Hellbolt, Vrizzbolt) ou o Zap;
       Sword e Banhammer são contra programas (demônio) */
    const contraPessoa = dados[0] === 'runner';
    const programas = ficha.cp.deck.progs.map(p => programaDoCatalogo(p.k)).filter(Boolean);
    const arma = contraPessoa
      ? programas.find(p => p[0] === 'hellbolt') || programas.find(p => p[0] === 'vrizzbolt') || null
      : programas.filter(p => p[2] === 'ataque_prog').find(p => p[0] === 'sword') || programas.find(p => p[2] === 'ataque_prog') || null;
    const minha = rolar(arma ? arma[1] : 'Zap', [['Interface', interfaceDe(ficha)], ...(arma ? [['ATK ' + arma[1], arma[3]]] : [])], ficha);
    const defesa = cpRola(dados[3]);
    let detalhe = minha.conta + `<br>Defesa do ${esc(dados[1])} (Interface ${dados[3]} + 1d10): ${defesa.total}`;
    if (minha.total > defesa.total) {
      const dadosDeDano = !arma ? '1d6' : contraPessoa ? arma[8] || '1d6' : arma[0] === 'sword' ? '3d6' : '2d6';
      const rolagem = cpDanoRolaTx(cpDanoLe(dadosDeDano));
      const chave = indice + '-d';
      const resta = Math.max(0, ((estado.ice || {})[chave] ?? dados[2]) - rolagem.v);
      await mudarEstado(e => ({ice: {...(e.ice || {}), [chave]: resta}}));
      const vida = dados[0] === 'runner' ? 'PV' : 'REZ';
      const caiu = dados[0] === 'runner' ? '<b>desconectado</b>: o netrunner inimigo cai da NET' : '<b>derrubado</b>: os nós dele ficam sem dono';
      detalhe += `<br>Acertou: <span class="cpconta">${rolagem.tx}</span> de ${vida} → ${resta ? resta + ' de ' + vida : caiu}`;
    } else {
      detalhe += '<br>Errou.';
    }
    anunciar((arma ? arma[1] : 'Zap') + ' contra ' + dados[1], minha.total, detalhe);
  },
  /* o demônio só tem Zap contra o netrunner: Interface + 1d10 contra Interface + 1d10, 1d6 no cérebro */
  netDemonioZap(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    const dados = objeto && inimigoDoAndar(objeto.dados.andares[+botao.dataset.i]);
    if (!dados || !ficha) return;
    const ataque = cpRola(dados[3]);
    const defesa = rolar('Defesa', [['Interface', interfaceDe(ficha)]], ficha);
    let detalhe = `Zap do ${esc(dados[1])}: Interface ${dados[3]} + 1d10 = ${ataque.total} contra a sua defesa ${defesa.total}<br>`;
    if (ataque.total > defesa.total) {
      const rolagem = cpDanoRolaTx(cpDanoLe('1d6'));
      const dano = Math.max(0, rolagem.v - (boosterAtivo(ficha, 'armor') ? 4 : 0));
      if (dano) danoAplica(token.id, dano, '', dados[1]);
      detalhe += `<span class="cpconta">${rolagem.tx}</span> → <b>${dano}</b> no cérebro`;
    } else {
      detalhe += 'Você aguentou.';
    }
    anunciar(dados[1] + ' usa Zap', ataque.total, detalhe);
  },
  /* vírus no último andar: Interface + 1d10; o mestre compara com o DV que ele deu e anota o vírus na arquitetura */
  netVirus() {
    const ficha = minhaFichaDeNetrunner();
    const texto = (($('#net-virus') || {}).value || '').trim();
    if (!ficha) return;
    if (!texto) {
      sesAvisoTxt('Escreva o que o vírus faz antes de rolar.');
      return;
    }
    const minha = rolar('Virus', [['Interface', interfaceDe(ficha)]], ficha);
    anunciar('Vírus deixado na NET', minha.total, minha.conta + '<br>' + esc(texto)
      + '<br><small>O mestre compara com o DV do vírus. Quem quiser apagá-lo depois precisa passar deste número.</small>');
  },
  /* turno do Black ICE: ATK + 1d10 contra Interface + 1d10 (o netrunner aperta quando o mestre disser que é a vez do ICE) */
  netIceAtaca(botao) {
    const token = meuTokenNaMesa();
    const ficha = minhaFichaDeNetrunner();
    const estado = estadoDo(token);
    const objeto = estado && arquiteturaPorId(estado.a);
    if (!objeto || !ficha) return;
    const programa = blackIce(((objeto.dados.andares[+botao.dataset.i] || {}).ice || [])[+botao.dataset.n]);
    if (!programa) return;
    const ataque = cpRola(programa[3]);
    const defesa = rolar('Defesa', [['Interface', interfaceDe(ficha)]], ficha);
    const acertou = ataque.total > defesa.total;
    anunciar(programa[1] + ' ataca', ataque.total, `ATK ${programa[3]} + 1d10 = ${ataque.total} contra a sua defesa ${defesa.total}<br>`
      + (acertou ? iceAcerta(token, ficha, programa) : 'Você aguentou.'));
  },
});

/* campos do mestre: nome, dificuldade e cada andar (gravam ao sair do campo) */
document.addEventListener('change', evento => {
  const campo = evento.target && evento.target.dataset && evento.target.dataset.netcampo;
  if (!campo || !SES || !SES.souMestre) return;
  const objeto = arquiteturaPorId(evento.target.dataset.id);
  if (!objeto) return;
  const valor = evento.target.value;
  if (campo === 'nome' || campo === 'dif') {
    gravarArquitetura(objeto, {[campo]: campo === 'nome' ? valor.slice(0, 60) : valor});
    return;
  }
  const andares = objeto.dados.andares.map(a => ({...a}));
  const andar = andares[+evento.target.dataset.i];
  if (!andar) return;
  if (campo === 't') {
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
  if (campo === 'ice') {
    const nomes = valor.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    const invalidos = nomes.filter(x => !blackIce(x) || !blackIce(x)[2].startsWith('bice'));
    if (invalidos.length) sesAvisoTxt('Black ICE desconhecido: ' + invalidos.join(', ') + '. Use: asp, giant, hellhound, kraken, liche, raven, scorpion, skunk, wisp, dragon, killer, sabertooth.');
    andar.ice = nomes.filter(x => !invalidos.includes(x));
  }
  if (campo === 'n') andar.n = valor.slice(0, 200);
  if (campo === 'dem') andar.dem = demonio(valor) ? valor : 'imp';
  if (campo === 'tok') andar.tok = MP.toks.get(valor) ? valor : '';
  gravarArquitetura(objeto, {andares});
});

/* o que o resto do site usa deste módulo (pelo objeto que modulo('net') devolve) */
export {netHTML, espacosTotais, espacosUsados, acoesNaNet, velocidadeDe, mesaNetHTML, mesaAbre, mesaRepinta, gerarAndares, ordemDeLeitura, ultimoAndar};
