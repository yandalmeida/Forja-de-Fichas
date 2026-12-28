/* ================= MAGIAS LANÇADAS POR MONSTROS =================
   Duas portas de entrada, um caminho só:
   - monstroConjura(tid, i): botão da lista "Conjuração" da ficha (monstroMagias, 20-mesa/090);
   - lancaMagiaDaAcao(token, grupo, i, v): ação, ação bônus ou ação lendária que diz "lança Medo" (magiasDaAcao lê o texto).
   As duas montam um "lance" e chamam lancaMagiaDoMonstro, que confere os usos, pergunta a escolha (Comando, Acalmar Emoções...), gasta a
   ação, passa pela Contramágica e entrega para monstroMagiaVai, onde o efeito é resolvido com as mesmas tabelas das magias dos jogadores.
   lance = { token, monstro, magias: {cd, ak, L}, magia, tipo (ação gasta), disponivel(), marca(), vezes, escolha, livre } */

/* ---- "lança X" no texto de uma ação ---- */
/* o app oferece estas duas sozinho, na hora em que elas servem */
const MAGIAS_DE_REACAO_AUTOMATICA = new Set(['contramágica', 'escudo arcano']);
const TRECHO_COM_MAGIA = /(?:\blança(?: a magia)?|\btrocar uma [^.]*? por) ([^.]*)/g;

/* "Curar Ferimentos (versão de nível 2) em si" → a magia do catálogo que começa o pedaço, ou null */
function magiaNoComeco(pedaco) {
  const palavras = pedaco
    .replace(/\([^)]*\)/g, ' ')
    .trim()
    .split(/\s+/);
  if (!/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(palavras[0] || '')) return null;
  for (let quantas = palavras.length; quantas > 0; quantas--) {
    const escrito = palavras.slice(0, quantas).join(' ').toLowerCase();
    const achada = MAGIAS_DND.porNome[(MAGIAS_COM_OUTRO_NOME[escrito] || escrito).toLowerCase()];
    if (achada) return achada;
  }
  return null;
}
function magiasNoTexto(texto) {
  const achadas = [];
  for (const trecho of String(texto || '').matchAll(TRECHO_COM_MAGIA))
    for (const pedaco of trecho[1].split(/, | ou /)) {
      const doLivro = magiaNoComeco(pedaco);
      if (!doLivro || MAGIAS_DE_REACAO_AUTOMATICA.has(doLivro.n.toLowerCase()) || achadas.some(m => m.n === doLivro.n)) continue;
      const nv = +doLivro.nv || 0;
      const lv = Math.max(nv, +(/nível (\d)/.exec(pedaco) || [])[1] || 0);
      achadas.push({ n: doLivro.n, nv, lv, max: 0, k: doLivro.n.toLowerCase(), ob: '', emSi: / em si\b/.test(pedaco) });
    }
  return achadas;
}

/* CD e bônus de ataque: o que a ação diz, o atributo que ela cita ou os números da lista de Conjuração */
function numerosDaConjuracao(monstro, texto) {
  const completo = { ...monstroVazio(), ...monstro, at: { ...monstroVazio().at, ...(monstro.at || {}) } };
  const proficiencia = proficienciaDoDesafio(monstro.nd);
  const comAtributo = atributo => 8 + proficiencia + modificadorDoMonstro(completo, atributo);
  const escrita = +(/CD de salvaguarda (\d+)/.exec(texto) || [])[1];
  const citado = ATRIBUTO_NO_TEXTO[(/usando (\S+?)(?: como atributo|\.|$)/.exec(texto) || [])[1]];
  const daLista = monstroMagias(monstro);
  const cd = escrita || (citado && comAtributo(citado)) || (daLista && daLista.cd) || Math.max(...['int', 'sab', 'car'].map(comAtributo));
  return { cd, ak: +(/\+(\d+) para acertar/.exec(texto) || [])[1] || cd - 8 };
}
const magiasLidas = new Map();
function magiasDaAcao(monstro, acao) {
  const texto = String((acao && acao.t) || '');
  // a lista "Conjuração" tem os próprios botões
  if (!/lança/.test(texto) || /magias a seguir/.test(texto)) return null;
  const chave = [monstro.nome, monstro.nd, acao.n, texto].join('|');
  if (!magiasLidas.has(chave)) {
    const L = magiasNoTexto(texto);
    magiasLidas.set(chave, L.length ? { ...numerosDaConjuracao(monstro, texto), L, vezes: /duas vezes/.test(texto) ? 2 : 1 } : null);
  }
  return magiasLidas.get(chave);
}
const nomeComNivel = magia => esc(magia.n) + (magia.lv > magia.nv ? ' ' + magia.lv + 'º' : '');
function botoesDeMagiaHTML(token, grupo, i, magias) {
  return magias.L.map(
    (magia, v) =>
      `<button class="chip" data-a="monlanca" data-id="${esc(token.id)}" data-g="${grupo}" data-i="${i}" data-v="${v}">` +
      `${continuaMagiaDoMonstro(token, magia.n) ? '↻' : '✦'} ${nomeComNivel(magia)}</button>`
  ).join(' ');
}
/* botões na ficha do monstro que está no mapa */
function magiasDaAcaoHTML(criacao, grupo, i) {
  const token = grupo !== 'tr' && tokenDoMonstro(criacao.id);
  const magias = token && podeMexerNoToken(token) && magiasDaAcao(criacao, criacao[grupo][i]);
  return magias ? ` <span class="chips" style="display:inline-flex">${botoesDeMagiaHTML(token, grupo, i, magias)}</span>` : '';
}
/* true = a ação é de lançar magia e já está sendo resolvida. v: qual delas, quando a ação deixa escolher */
function lancaMagiaDaAcao(token, grupo, i, v) {
  const monstro = infoDoToken(token).mon;
  const magias = monstro && magiasDaAcao(monstro, monstro[grupo][i]);
  if (!magias || !podeMexerNoToken(token)) return false;
  if (v == null && magias.L.length > 1) {
    abreJanela(
      `<h3>✦ ${esc(monstro[grupo][i].n)}</h3><p>Qual magia?</p><div class="chips">${botoesDeMagiaHTML(token, grupo, i, magias)}</div>` +
        '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button></div>'
    );
    return true;
  }
  lancaMagiaDoMonstro({
    token,
    monstro,
    magias,
    magia: magias.L[v || 0],
    vezes: magias.vezes,
    tipo: { ac: 'ac', bo: 'bo', re: 're' }[grupo] || null,
    disponivel: () => usoDisponivel(token, grupo, i),
    marca: () => marcaUsoDoMonstro(token, grupo, i)
  });
  return true;
}
/* botão da lista de Conjuração */
function monstroConjura(tid, i, livre) {
  const token = MAPA.toks.get(tid);
  const monstro = token && infoDoToken(token).mon;
  const magias = monstroMagias(monstro);
  const magia = magias && magias.L[i];
  if (!magia || !podeMexerNoToken(token)) return;
  const doLivro = MAGIAS_DND.porNome[magia.n.toLowerCase()];
  lancaMagiaDoMonstro({
    token,
    monstro,
    magias,
    magia,
    livre,
    tipo: doLivro ? tipoDeAcaoDaMagia(doLivro) : 'ac',
    disponivel: () => ({ ok: monstroMagiaLivre(token, magia), txt: `Os usos de ${magia.n} acabaram.` }),
    marca: () => monstroMagiaMarca(token, magia)
  });
}

/* ---- magia que continua: concentrando em Esquentar Metal, o botão vira "usar de novo" e não gasta outro uso ---- */
function continuaMagiaDoMonstro(token, nome) {
  const dados = token.dados || {};
  const mesma = (dados.cond || []).includes('concentrando') && dados.concMag === nome;
  return (mesma && MAGIA_DE_NOVO[nome.toLowerCase()]) || null;
}

/* ---- vários raios, ou "lança Bola de Fogo duas vezes": o que falta sai no mesmo botão, sem gastar nada ---- */
const faltaRepetir = (token, magia) => {
  const repete = COMBATE.repeteMagia;
  return repete && repete.tok === token.id && repete.n === magia.n && repete.vez === vezAtual() ? repete.faltam : 0;
};
function anotaRepeticao(token, magia, total, oQue) {
  const faltam = (faltaRepetir(token, magia) || total) - 1;
  COMBATE.repeteMagia = faltam > 0 ? { tok: token.id, n: magia.n, vez: vezAtual(), faltam } : null;
  if (faltam > 0) avisaNaMesa(`✨ ${esc(magia.n)}: falta${faltam > 1 ? 'm' : ''} ${faltam} ${oQue}. Toque na magia de novo, sem gastar nada.`);
}

/* ---- antes de lançar ---- */
/* a magia do catálogo já com o que foi escolhido (a ordem do Comando, o tipo de dano...) */
function magiaDoLance({ token, magia, escolha, deNovo }) {
  const doCatalogo = MAGIAS_DND.porNome[magia.n.toLowerCase()];
  if (!doCatalogo) return doCatalogo;
  const doLivro = { ...doCatalogo, ...(deNovo && deNovo.d) };
  if (escolha) return { ...doLivro, tipo: escolha, ...magiaComEscolha({ sis: regraDe(token) }, doLivro, escolha), tpE: escolha };
  if (/aleat/i.test(doLivro.tipo || '')) return { ...doLivro, tipo: PASSAGEM_CAOS[sorteiaFace(8) - 1] };
  if (/proj[ée]til/i.test(doLivro.tipo || '')) return { ...doLivro, tipo: 'perfurante' };
  return doLivro;
}
function perguntaEscolhaDaMagia(lance, doLivro, opcoes) {
  COMBATE.lanceDoMonstro = lance;
  const pergunta = (magiaOp(doLivro) || {}).q || 'Qual tipo de dano?';
  abreJanela(
    `<h3>✦ ${esc(lance.magia.n)}</h3><p>${esc(pergunta)}</p><div class="chips">` +
      opcoes.map(opcao => `<button class="chip" data-a="monescolhe" data-k="${esc(opcao)}">${esc(opcao)}</button>`).join('') +
      '</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button></div>'
  );
}
function avisaMagiaIndisponivel(lance, motivo) {
  COMBATE.mon = () => lancaMagiaDoMonstro({ ...lance, livre: true });
  abreJanela(
    `<h3>⏳ Indisponível</h3><p>${esc(motivo || 'Os usos acabaram.')}</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      (SESSAO.souMestre ? '<button class="btn pri" data-a="monlib">🔓 Usar mesmo assim</button>' : '') +
      `</div>`
  );
}
function areaDoLance({ token, magia }, doLivro) {
  if (!doLivro || !areaMarcaSozinha() || !$('#mapa')) return null;
  const fica = zonaDe(doLivro, { nome: magia.n }) && regraLigada('zon');
  return ATRIBUTO_DA_SIGLA[doLivro.kind] || fica ? areaDaMagia({ sis: regraDe(token) }, doLivro, { nome: magia.n }) : null;
}
/* o aviso de "sem alvo" ou "fora do alcance", para quem precisa de alvo */
function alvoConfirmado(token, doLivro, refaz) {
  const ataque = doLivro && doLivro.kind === 'ATQ';
  const precisa = ataque || (doLivro && (ATRIBUTO_DA_SIGLA[doLivro.kind] || (doLivro.kind === 'AUTO' && doLivro.dado)));
  return !precisa || confirmaAtaque(ataque ? { ...alcanceMagia(doLivro), mag: 1 } : null, token, refaz, { varios: !ataque });
}
function lancaMagiaDoMonstro(lance) {
  const { token, magia, livre } = lance;
  const refaz = () => lancaMagiaDoMonstro(lance);
  if (!podeAgir(refaz)) return;
  const faltam = faltaRepetir(token, magia);
  lance.deNovo = continuaMagiaDoMonstro(token, magia.n);
  const semCusto = livre || faltam > 0 || !!lance.deNovo;
  const uso = semCusto ? { ok: true } : lance.disponivel();
  if (!uso.ok) return avisaMagiaIndisponivel(lance, uso.txt);
  const doLivro = magiaDoLance(lance);
  const opcoes = lance.escolha ? null : tipoPergunta(doLivro);
  if (opcoes) return perguntaEscolhaDaMagia(lance, doLivro, opcoes);
  fechaJanela();
  const area = areaDoLance(lance, doLivro);
  const { eco, mu, cond, concMag } = token.dados || {};
  if (!area && !alvoConfirmado(token, doLivro, refaz)) return;
  const conjuracao = { ...lance, doLivro, area, faltam, economiaDeAntes: { eco, mu, cond, concMag } };
  // os raios que faltam são da mesma conjuração: nem ação, nem Contramágica
  if (faltam && doLivro && doLivro.kind === 'ATQ') return monstroMagiaVai(conjuracao);
  const tipo = faltam ? null : lance.deNovo ? lance.deNovo.acao[regraDe(token) === '2014' ? 2014 : 2024] : lance.tipo;
  pedeAcao(
    tipo,
    acaoGasta => {
      gastaAcao(acaoGasta, token);
      if (!semCusto) lance.marca();
      if (lance.deNovo) return monstroMagiaVai(conjuracao);
      if (lance.vezes > 1) anotaRepeticao(token, magia, lance.vezes, 'vez');
      esperaContramagica(
        token,
        magia.n,
        magia.lv,
        () => monstroMagiaVai(conjuracao),
        () => desenhaIniciativa()
      );
    },
    { src: token }
  );
}

/* ---------- a magia acontece ----------
   "conj": { token, x (n, nv, lv, ob), d (dados do catálogo), magiaDoLivro, st (CD, ataque, modificador), dm (dano), ef, condicoes, molde, kind, tipo, alvos } */

/* a concentração nova derruba os efeitos e as áreas da anterior */
function monstroConcentra(token, nome) {
  [...MAPA.toks.values()].forEach(outro => {
    const efeitos = efeitosDoToken(outro).filter(e => e.conc && e.src === token.id);
    if (!efeitos.length) return;
    tiraEfeito(
      outro.id,
      efeitos.map(e => e.id)
    );
  });
  apagaObjetos(
    zonas()
      .filter(({ dados }) => dados.z.conc && dados.z.src === token.id)
      .map(objeto => objeto.id)
  );
  const condicoes = ((token.dados || {}).cond || []).filter(c => c !== 'concentrando');
  salvaDadosDoToken(token, { cond: [...condicoes, 'concentrando'], concMag: nome });
}

/* dano, efeito e CD da magia, como se o monstro fosse um conjurador do nível do desafio dele */
function preparaMagiaDoMonstro({ token, monstro, magias, magia: x, doLivro: magiaDoLivro, deNovo }) {
  const doLivro = magiaDoLivro || {};
  const magia = { nome: x.n, nv: x.nv };
  const proficiencia = proficienciaDoDesafio(monstro.nd);
  const st = { dc: magias.cd || 8 + proficiencia, atk: magias.ak, md: Math.max(0, (magias.cd || 10) - 8 - proficiencia) };
  const nivel = String(monstro.nd).includes('/') ? 1 : Math.max(1, +monstro.nd || 1);
  const sis = regraDe(token) === '2014' ? '2014' : '2024';
  const conj = {
    token,
    x,
    d: doLivro,
    magiaDoLivro,
    magia,
    st,
    nivel,
    nome: infoDoToken(token).nome,
    lab: x.n + (x.lv > x.nv ? ' (' + x.lv + 'º)' : ''),
    alvos: [...MAPA.alvos].filter(id => MAPA.toks.has(id)),
    tipo: /escolhid/i.test(doLivro.tipo || '') ? '' : doLivro.tipo || '',
    kind: doLivro.kind || '',
    dm: '',
    ef: null,
    condicoes: null,
    molde: null
  };
  if (!magiaDoLivro) return conj;
  try {
    conj.dm = danoDaMagia(magia, magiaDoLivro, { lvl: nivel }, st, x.lv);
  } catch (e) {}
  conj.ef = deNovo && deNovo.ef ? { cond: [], quando: 'falha', ...deNovo.ef } : efeitoMagia({ sis }, magiaDoLivro, magia);
  if (conj.ef && x.emSi) conj.ef = { ...conj.ef, eu: 2 };
  if (conj.ef && conj.ef.kd != null && !deNovo) {
    conj.kind = conj.ef.kd;
    if (!conj.ef.kd) conj.dm = '';
  }
  if (!efeitoTemX(conj.ef)) return conj;
  conj.condicoes = conj.ef.cond || [];
  conj.molde = moldeDoMonstro(conj, sis);
  return conj;
}
function moldeDoMonstro({ token, x, ef, magiaDoLivro, magia, st }, sis) {
  const molde = efeitoMolde(ef, magiaDoLivro, magia, st, magiaDoLivro.kind) || null;
  if (!molde) return null;
  molde.src = token.id;
  if (ef.retN) molde.ret = String(ef.retN * Math.max(1, x.lv)); // Armadura de Agathys
  const danoAoFalharDeNovo = danoRepetidoDaMagia(magiaDoLivro.n, x.lv, sis === '2014');
  if (danoAoFalharDeNovo && molde.rep) molde.rep.dn = danoAoFalharDeNovo; // Assassino Fantasmagórico
  return molde;
}

function ataqueMagicoDoMonstro({ token, x: magia, d, magiaDoLivro, st, nivel, nome, lab, tipo, dm, ef, condicoes, molde }) {
  const raios = d.raios ? degrauDoTruque(nivel) : /^raio ardente$/i.test(magia.n) ? 3 + Math.max(0, magia.lv - 2) : ataquesDaMagia(magia.n, magia.lv);
  if (raios > 1) anotaRepeticao(token, magia, raios, 'raio(s)');
  rolaD20(nome + ' · Ataque mágico · ' + lab, st.atk, {
    ataque: true,
    cbOk: true,
    ecoOk: true,
    src: token.id,
    fxMag: true,
    tipo,
    crit: 20,
    cond: condicoes && ef.quando !== 'sempre' ? condicoes : null,
    ef: molde,
    efn: magia.n,
    alc: { ...alcanceMagia(magiaDoLivro), mag: 1 },
    after: dm ? { label: 'Dano · ' + lab, expr: dm, tipo, fl: 'ms' } : null
  });
}

/* o que a salvaguarda do alvo evita (condições e dano) e o que sofre mesmo quem passa (ef.ok) */
function salvaguardaDaMagiaDoMonstro({ token, x, st, lab, tipo, dm, d, ef, condicoes, molde, kind }) {
  const naFalha = condicoes && (ef.quando || 'falha') === 'falha' && ATRIBUTO_DA_SIGLA[kind];
  return {
    mg: 1,
    cd: st.dc,
    nome: lab,
    cond: naFalha ? condicoes : null,
    ef: naFalha ? molde : null,
    ...(ef && ef.ok ? { efOk: { src: token.id, ...ef.ok } } : {}),
    dano: dm ? { expr: dm, tipo, metade: metadeNoSucesso(x.nv, x.n, d), mg: 1 } : null
  };
}

/* começa a mira da área; economiaDeAntes volta se a mira for cancelada */
function areaDoMonstro(conj, area, economiaDeAntes, deNovo) {
  const { token, d: doLivro, magiaDoLivro, magia, x, st, lab, dm, kind } = conj;
  const zona = deNovo ? null : zonaMolde({ sis: regraDe(token) }, magiaDoLivro, magia, st, kind, dm);
  if (zona) {
    zona.src = token.id;
    if (zona.gi) zona.gi = Math.max(zona.gi, x.lv - 1); // Globo de Invulnerabilidade lançado num círculo maior
    if (zona.rest != null) zona.anc = token.id;
    zona.tr.forEach(gatilho => {
      if (gatilho.ef) gatilho.ef.src = token.id;
    });
  }
  return comecaArea({
    ...area,
    ...salvaguardaDaMagiaDoMonstro(conj),
    canto: regraDe(token) === '2014' && MAGIAS_QUE_DOBRAM_ESQUINAS.test(magiaDoLivro.n || lab),
    tok: token.id,
    // o ponto da área até o alcance da magia, como na ficha (mod/mesa/100)
    alcance: area.alc ? (regraDe(token) === '2014' && area.alc14 ? area.alc14 : area.alc) : metrosDoAlcanceDaMagia(magiaDoLivro),
    z: zona,
    sv: ATRIBUTO_DA_SIGLA[kind],
    inst: /instant/i.test(doLivro.dur || '') && !(zona && zona.fica),
    estorna: () => {
      COMBATE.repeteMagia = null;
      salvaDadosDoToken(MAPA.toks.get(token.id) || token, economiaDeAntes);
    }
  });
}

/* cura ou dano direto; Mísseis Mágicos se dividem entre os alvos */
function rolaMagiaDoMonstro({ token, x, nome, lab, tipo, dm, alvos, kind }) {
  const cura = kind === 'CURA';
  const missil = /^mísseis mágicos/i.test(x.n);
  const quem = missil ? semQuemIgnoraMisseis(alvos) : alvos.length ? alvos : cura ? [token.id] : [];
  try {
    const { rolagem, porAlvo } = missil && quem.length > 1 ? rolaMisseisMagicos(Math.max(1, x.lv), quem) : { rolagem: rolaExpressao(dm), porAlvo: undefined };
    // cura em quem o mestre marcou vai direto (como a do jogador, mod/ficha/161); sem marcar, ele escolhe no aviso
    const marcas = cura ? { cura: 1, tipo: '', ...(alvos.length ? { marcados: 1 } : {}) } : { tipo: comMarcaNoTipo(tipo, 'ms') };
    if (quem.length) MAPA.dnPend = { alvos: quem, v: rolagem.total, ...(porAlvo ? { vs: porAlvo } : {}), ...marcas, de: x.n };
    mostraRolagem({ label: nome + ' · ' + lab + (cura ? ' · cura' : ''), total: rolagem.total, det: rolagem.det, aplica: quem.length > 0 });
  } catch (e) {}
}
/* PV temporários não se somam: fica o maior */
function vidaTemporariaDoMonstro({ token, nome, lab, dm }) {
  const rolagem = rolaExpressao(dm);
  salvaDadosDoToken(token, { temp: Math.max(+(token.dados || {}).temp || 0, rolagem.total) });
  mostraRolagem({ label: nome + ' · ' + lab + ' · PV temporários', total: rolagem.total, det: rolagem.det });
}

/* magias com regra própria na mesa. true = já está resolvida */
function magiaComRegraPropria(conj) {
  const { token, magia, st, x } = conj;
  const nome = magia.nome.toLowerCase();
  const em2014 = regraDe(token) === '2014';
  marcaDaMagiaNoToken(magia.nome, em2014, token);
  teleporteDaMagia(nome, magia.nome, token);
  // o mesmo formato das magias dos jogadores, para as contas de mod/ficha/061 e 219
  const comoFicha = { ...conj, ficha: { sis: em2014 ? '2014' : '2024' }, lv: x.lv };
  if (nome === 'faca de gelo') facaDeGeloExplode(comoFicha);
  if (nome === 'curar') curarTiraCondicoes(comoFicha);
  if (nome === 'remover maldição') return removerMaldicao(comoFicha);
  if (criaturasDaMagiaDoMonstro(conj)) return true; // mod/mesa/167
  if (nome === 'parar o tempo') return pararOTempo(comoFicha);
  if (nome === 'palavra de poder: curar') return palavraDePoderCurar(comoFicha);
  if (nome === 'dissipar magia') dissiparMagia(null, null, magia, x.lv, st.md);
  else if (qualRestauracao(nome)) restauracao(magia, token);
  else if (magiaDeReviver(nome)) revivificar(magia);
  else return false;
  return true;
}
/* Globo de Invulnerabilidade e Campo Antimagia: false = todos os marcados estão protegidos */
function sobraAlvoForaDasBarreiras(conj) {
  if (!conj.alvos.length || ATRIBUTO_DA_SIGLA[conj.kind]) return true; // a salvaguarda já confere sozinha
  const fora = foraDasBarreiras({ nome: conj.x.n, nv: conj.x.lv, src: conj.token.id }, conj.alvos);
  if (fora.length === conj.alvos.length) return true;
  marcaAlvos(fora);
  conj.alvos = fora;
  return fora.length > 0;
}
function anunciaMagiaDoMonstro({ nome, lab, x, st, kind }) {
  const atributo = ATRIBUTO_DA_SIGLA[kind];
  const cdTexto = atributo ? NOME_DO_ATRIBUTO[atributo] + ' CD ' + st.dc : '';
  mostraRolagem({ label: nome + ' conjurou', total: '✦', det: [esc(lab), cdTexto, esc(x.ob || '')].filter(Boolean).join(' · ') });
  publicaNaMesa({ label: nome + ' conjurou ' + lab, total: '✦', det: cdTexto });
}
function pedeSalvaguardaContraMonstro(conj, atributo) {
  const { token, nome, lab, st, alvos } = conj;
  pedeSalvaguarda({ ...salvaguardaDaMagiaDoMonstro(conj), src: token.id, at: atributo }).then(ok => {
    if (!ok) return;
    const pedido = `Salvaguarda de ${NOME_DO_ATRIBUTO[atributo]} CD ${st.dc} pedida a ${alvos.length} alvo(s).`;
    mostraRolagem({ label: nome + ' · ' + lab, total: '🛡', det: pedido });
  });
}
function monstroMagiaVai(lance) {
  const { magia, doLivro, area, faltam, deNovo, economiaDeAntes } = lance;
  const token = MAPA.toks.get(lance.token.id) || lance.token;
  if (!faltam) conjuracaoReage(token);
  if (doLivro && doLivro.conc && !deNovo) monstroConcentra(token, magia.n);
  const conj = preparaMagiaDoMonstro({ ...lance, token });
  if (!faltam && !deNovo && magiaComRegraPropria(conj)) return;
  if (!sobraAlvoForaDasBarreiras(conj)) return;
  const { kind, dm, ef, condicoes, molde, alvos } = conj;
  if (kind === 'ATQ') return ataqueMagicoDoMonstro(conj);
  const atributo = ATRIBUTO_DA_SIGLA[kind];
  if (condicoes && ef.eu) efeitoNosAliados({ magia: conj.magia, token, ef, efC: condicoes, efM: molde });
  else if (condicoes && alvos.length && (ef.quando === 'sempre' || !atributo)) pedeCondicoes(alvos, condicoes, magia.n, molde);
  if (area && areaDoMonstro(conj, area, economiaDeAntes, deNovo)) return;
  if (atributo && alvos.length) return pedeSalvaguardaContraMonstro(conj, atributo);
  if (kind === 'TEMP' && dm) return vidaTemporariaDoMonstro(conj);
  if ((kind === 'CURA' || kind === 'AUTO') && dm && !MAGIA_EXTRA.has(magia.n.toLowerCase())) return rolaMagiaDoMonstro(conj);
  anunciaMagiaDoMonstro(conj);
}

Object.assign(act, {
  monlanca(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    fechaJanela();
    if (token) lancaMagiaDaAcao(token, botao.dataset.g, +botao.dataset.i, +botao.dataset.v);
  },
  monescolhe(botao) {
    const lance = COMBATE.lanceDoMonstro;
    COMBATE.lanceDoMonstro = null;
    fechaJanela();
    if (lance) lancaMagiaDoMonstro({ ...lance, escolha: botao.dataset.k });
  }
});
