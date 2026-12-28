/* ================= CONJURAR =================
   conjuraMagia(i, modo, lv) paga a magia e resolve o que dá para resolver sozinho. "conj" é a conjuração em andamento:
   { i, modo, lv, nv, ficha, contas, magia, d (dados do catálogo), deNovo, token, st (CD e ataque), ef, efC, efQ, efM, dm, lab, kind, aviso } */

const comEspaco = modo => modo === 'slot' || modo === 'pact';

/* os dados do catálogo já com o tipo de dano escolhido ou sorteado */
function magiaComTipo(i, ficha, magia, deNovo) {
  const doCatalogo = magiaDoCatalogo(ficha, magia.nome);
  const d = doCatalogo && deNovo && deNovo.d ? { ...doCatalogo, ...deNovo.d } : doCatalogo;
  const escolhido = COMBATE.tpE && COMBATE.tpE.i === i ? COMBATE.tpE.t : null;
  COMBATE.tpE = null;
  if (!d) return d;
  if (escolhido) return { ...d, tipo: escolhido, ...magiaComEscolha(ficha, d, escolhido), tpE: escolhido }; // mod/ficha/219
  if (/aleat/i.test(d.tipo || '')) return { ...d, tipo: PASSAGEM_CAOS[sorteiaFace(8) - 1] };
  if (/proj[ée]til/i.test(d.tipo || '')) return { ...d, tipo: 'perfurante' };
  return d;
}

/* gasta espaço, pacto, pontos ou cargas; false = não deu para pagar */
function pagaMagia({ modo, lv: nivel, ficha, contas, magia }) {
  if (modo === 'slot') ficha.slots[nivel] = (+ficha.slots[nivel] || 0) + 1;
  if (comEspaco(modo) && +nivel >= 1) setTimeout(() => surtoSelvagem(ficha), 600); // Magia Selvagem (40-ficha/192)
  setTimeout(() => magiaDeGuerra(ficha, nivel), 650); // Cavaleiro Arcano (40-ficha/192)
  if (comEspaco(modo)) setTimeout(() => aoConjurar14A(ficha, magia, nivel), 660); // Ordem, Tempestade (40-ficha/202)
  setTimeout(() => presencaHeroica(fichaAberta(), magia), 740); // draenei (mod/ficha/242)
  if (modo !== 'free' || +nivel >= 2) setTimeout(() => auxilioAoConjurar(fichaAberta(), magia, nivel), 700); // Auxílio (40-ficha/196)
  setTimeout(() => armaMagicaAoConjurar(fichaAberta(), magia, nivel), 720); // Arma Mágica (40-ficha/196)
  if (modo === 'pact') ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
  if (modo === 'pontos' && !swGastaPontos(ficha, contas, magia, nivel)) return false; /* SW5e */
  if (comEspaco(modo)) gastaALei(ficha, magia); // mod/ficha/245
  if (comEspaco(modo)) grimorioCura(ficha, magia, nivel); // mod/ficha/248
  if (comEspaco(modo)) espiritoDeSacrificio(ficha, nivel); // mod/ficha/249
  if (comEspaco(modo)) protecaoArcanaAoConjurar(ficha, contas, magiaDoCatalogo(ficha, magia.nome), nivel); /* Abjurador (190-subclasses-mesa) */
  if (modo !== 'carga') return true;
  const item = magia.def && magia.def.carga ? (ficha.itens || []).find(x => x.n === magia.def.carga) : null;
  if (!item || (custoDaCarga(magia) > 0 && !(+item.cg >= custoDaCarga(magia)))) {
    mostraRolagem({ label: magia.nome, total: '—', det: 'Sem cargas.' });
    return false;
  }
  if (custoDaCarga(magia) > 0) item.cg = +item.cg - custoDaCarga(magia);
  return true;
}

/* a mira da área deu errado: devolve o que a magia gastou */
function estornaMagia({ modo, lv: nivel, magia, token, economiaDeAntes }) {
  if (token && economiaDeAntes && economiaDeAntes.k === idDoTurnoAtual(token)) salvaDadosDoToken(token, { eco: economiaDeAntes });
  const ficha = fichaAberta();
  if (!ficha) return;
  if (modo === 'slot') ficha.slots[nivel] = Math.max(0, (+ficha.slots[nivel] || 0) - 1);
  if (modo === 'pact') ficha.pactUsed = Math.max(0, (+ficha.pactUsed || 0) - 1);
  if (modo === 'carga') {
    const item = (ficha.itens || []).find(x => x.n === magia.def.carga);
    if (item) item.cg = Math.min(+item.max, (+item.cg || 0) + custoDaCarga(magia));
  }
  salvaFicha(ficha);
  if (FICHA_RAPIDA.ab || view === 'ficha') desenhaFicha();
}

/* a ação escolhida antes (COMBATE.mag) sai da economia do turno */
function gastaAcaoDaMagia({ modo, nv, token, acao, economiaDeAntes }) {
  if (!token) return;
  armaEmboscadaMagica(token); // mod/ficha/243
  efeitosDeQuemAtacou(token, [], true);
  if (!acao) return;
  gastaAcao(acao, token);
  if (acao.tp === 're' || !economiaDeAntes) return;
  const marcas = {};
  if (nv && comEspaco(modo)) marcas.mgs = 1;
  if (acao.tp === 'bo') marcas.mgb = 1;
  if (Object.keys(marcas).length) gravaEconomia(token, marcas);
}

/* muda algo no meu token e explica na mesa */
function marcaMeuToken(dados, aviso, token = meuTokenNaCena()) {
  if (token) salvaDadosDoToken(token, dados).then(() => avisaNaMesa(aviso));
}
/* magias que só ligam uma marca no token de quem conjura: Forma Etérea, Piscar, Ver o Invisível. Vale também para monstro (mod/mesa/163) */
function marcaDaMagiaNoToken(rotulo, em2014, token = meuTokenNaCena()) {
  const nome = String(rotulo || '').toLowerCase();
  if (/forma et[ée]rea|etereidade|etherealness/.test(nome)) {
    marcaMeuToken(
      { plano: 'etereo' },
      '👻 Você está no Plano Etéreo: vê o Plano Material desbotado e só criaturas etéreas ' +
        '(ou quem enxerga o invisível) te veem. Volte em seu token → 🌀 Plano.',
      token
    );
  }
  if (/^piscar$|^blink$/.test(nome)) {
    marcaMeuToken(
      { piscar: { on: true, sis: em2014 ? '2014' : '2024' } },
      `👻 Piscar ativo: no fim de cada turno seu o app rola ${em2014 ? '1d6 (4+)' : '1d20 (11+)'}` +
        ' para ver se você some para o Plano Etéreo até o seu próximo turno. Desligue no seu token.',
      token
    );
  }
  if (/ver o invis|enxergar (o )?invis|see invis|vis[ãa]o da verdade|true seeing/.test(nome)) {
    const verdade = /verdade|true/.test(nome);
    marcaMeuToken(
      { vinv: { on: true, r: verdade ? 36 : 0, de: rotulo } },
      `👁 ${rotulo}: você agora enxerga criaturas invisíveis${verdade ? ' a até 36 m' : ''}. Para desligar, toque no seu token → “Vê invisível”.`,
      token
    );
  }
}

/* magias que o app resolve sozinho na mesa: Forma Etérea, Encontrar Montaria, invocações, Piscar, Ver o Invisível... */
function magiasResolvidasNaMesa({ ficha, contas, magia, lv: nivel }) {
  if (!SESSAO) return;
  const nome = String(magia.nome || '').toLowerCase();
  const em2014 = ficha.sis === '2014';
  marcaDaMagiaNoToken(magia.nome, em2014);
  if (/^encontrar montaria$|^find steed$/.test(nome)) corcelCria(ficha, nivel);
  if (/^dissipar magia$|^dispel magic$/.test(nome)) dissiparMagia(ficha, contas, magia, nivel); // 167-dissipar-reviver
  if (magiaDeReviver(nome)) revivificar(magia); // 167-dissipar-reviver
  if (qualRestauracao(nome)) restauracao(magia);
  criaturasDaMagia({ ficha, magia, lv: nivel }); // bestiário (mod/ficha/219)
  const espirito = invocacaoChave(nome);
  if (espirito && !(em2014 && MAGIAS_DE_INVOCAR[espirito].so2024)) criaInvocacao(ficha, nivel, invocacaoChave(nome), null, magia.nome);
  if (/^animar objetos$|^animate objects$/.test(nome) && $('#mapa')) {
    setTimeout(() => abreJanela(animarObjetosHTML(ficha, nivel, magia.nome)), 80);
  }
  teleporteDaMagia(nome, magia.nome);
  if (/^animar mortos$|^animate dead$/.test(nome) && $('#mapa')) setTimeout(() => abreJanela(mortosAnimadosHTML(nivel, magia.nome)), 80);
}

/* magias de teleporte: alcance em metros; leva = pode levar um aliado marcado a até 1,5 m (mod/mesa/155-teleporte) */
const MAGIAS_DE_TELEPORTE = [
  { re: /^passo nebuloso$|^misty step$/, m: 9 },
  { re: /^passo trovejante$|^thunder step$/, m: 27, leva: true },
  { re: /^porta dimensional$|^dimension door$/, m: 150, leva: true },
  { re: /^passo distante$|^far step$/, m: 18 }
];
function teleporteDaMagia(nome, rotulo, quemConjura = meuTokenNaCena()) {
  const regra = MAGIAS_DE_TELEPORTE.find(t => t.re.test(nome));
  const eu = regra && quemConjura;
  if (!eu) return;
  const perto = regra.leva ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(t => t && t.id !== eu.id && metrosEntre(eu, t) <= 1.6) : null;
  setTimeout(() => comecaTeleporte(eu, regra.m, rotulo, perto ? perto.id : null), 300);
}

/* passa a concentrar nesta magia; devolve o aviso se encerrou outra */
function comecaConcentracao({ ficha, contas, magia, d, lv: nivel }) {
  const encerrou = ficha.conc && ficha.conc !== magia.nome ? ' · encerrou ' + ficha.conc : '';
  ficha.conc = magia.nome;
  ficha.concNv = nivel;
  ficha.concEstendida = COMBATE.metaEstendida ? magia.nome : '';
  COMBATE.metaEstendida = false;
  // dano extra preso a esta concentração (Marca do Caçador, Bruxaria...): conjurar de novo liga, mesmo se foi desligado à mão
  const semAcento = texto => tiraAcentos(texto).toLowerCase();
  danosExtras(ficha, contas).forEach(o => {
    if (o.conc && ficha.dmgX && semAcento(o.conc) === semAcento(magia.nome)) delete ficha.dmgX[o.id];
  });
  guardaAlvoDaMarca(ficha, magia.nome); // 254
  guardaFormaAlterada(ficha, magia.nome, d); // 259
  return encerrou;
}

function curaTemporariaDaMagia({ ficha, magia, token, ef, efC, efM, dm, lab, aviso }) {
  const rolagem = rolaExpressao(dm);
  const ganho = ganhaPvTemporario(ficha, rolagem.total, magia.nome);
  salvaFicha(ficha);
  if (efC && ef.eu && SESSAO && token) pedeCondicoes([token.id], efC, magia.nome, efM);
  fechaJanela();
  desenhaFicha();
  mostraRolagem({
    label: lab + ' · PV temporários',
    total: ganho.ok ? '+' + rolagem.total : rolagem.total,
    det: rolagem.det + ' · ' + ganho.txt + aviso
  });
}

/* magias de vários raios: guarda na economia quantos faltam. Devolve o texto "(raio 2 de 3)", ou '' */
function contaRaios({ lv: nivel, contas, magia, d, token, kind, raios }) {
  let total = 1;
  if (kind === 'ATQ')
    total = d.raios
      ? degrauDoTruque(contas.lvl)
      : /^raio ardente$/i.test(d.n || magia.nome)
        ? 3 + Math.max(0, nivel - 2)
        : ataquesDaMagia(d.n || magia.nome, nivel); // mod/ficha/222
  if (total <= 1) return '';
  if (token && economiaLigada(token)) {
    const faltam = raios ? raios.q - 1 : total - 1;
    gravaEconomia(token, { rai: faltam > 0 ? { n: magia.nome, q: faltam, lv: nivel } : undefined });
    const texto = `✨ ${magia.nome}: falta${faltam > 1 ? 'm ' : ' '}${faltam} raio(s). Toque na magia de novo para o próximo, sem gastar nada.`;
    if (faltam > 0) setTimeout(() => avisaNaMesa(texto), 300);
  }
  return ` (raio ${raios ? total - raios.q + 1 : 1} de ${total})`;
}

const temAlvosMarcados = () => !!(SESSAO && MAPA.alvos && MAPA.alvos.size);

/* o dano de uma magia de ataque, com Bruxaria, Marca do Caçador (2024), Maldição da Lâmina e Ira do Gênio (10-nucleo/081) */
function danoDoAtaqueMagico({ ficha, contas, lab, dm, d, token }) {
  const tipo = (d && d.tipo) || '';
  const extras = extrasDoAtaqueMagico(ficha, contas, token);
  if (d && d.dadoExtra) {
    extras.partes.push([d.dadoExtra.slice(1), tipo]);
    extras.nomes.push(d.dadoExtra);
  }
  const dano = { label: 'Dano · ' + lab, expr: dm, tipo, fl: 'ms' + marcasDaMagia(ficha, d), ...magiaPotencializada(ficha) };
  if (!extras.partes.length) return dano;
  return {
    ...dano,
    label: dano.label + ' + ' + extras.nomes.join(' + '),
    expr: [dm, ...extras.partes.map(p => p[0])].join('+'),
    partes: [...partesDoDano(dm, tipo), ...extras.partes],
    ...(extras.umaVez.length && token ? { umaVez: extras.umaVez, umaVezDe: token.id } : {})
  };
}

function ataqueDaMagia(conj, textoDoRaio) {
  const { ficha, contas, magia, d: dano, token, st, efC, efQ, efM, dm, lab } = conj;
  if (ataqueMagicoBarrado(conj)) return; // Globo de Invulnerabilidade e Campo Antimagia (20-mesa/061)
  const bonus = bonusAtaque({ pA: danosExtras(ficha, contas).filter(o => o.mag && danoExtraLigado(ficha, o)) });
  if (magiaDaArmaAcerta(conj)) return; // guardada na arma: o golpe já acertou (259)
  const repulsiva = explosaoRepulsiva(ficha, magia, token);
  const tipo = (dano && dano.tipo) || '';
  rolaD20('Ataque mágico · ' + lab + textoDoRaio + (bonus.txt ? ' (' + bonus.txt + ')' : ''), st.atk + bonus.v, {
    ...(st.adv || conj.comVantagem ? { adv: true } : {}),
    ataque: true,
    cbOk: true,
    ecoOk: true,
    src: token ? token.id : undefined,
    fxMag: true,
    tipo,
    crit: 20,
    cond: efC && efQ !== 'sempre' ? efC : repulsiva ? [] : null,
    ef: efM || repulsiva,
    efn: magia.nome,
    alc: { ...alcanceDaRajada(ficha, magia, alcanceMagia(dano)), mag: 1 }, // 255
    noAcerto: raioQueAcerta(ficha, magia, token),
    after: dm ? danoDoAtaqueMagico(conj) : null
  });
  if (efC && efQ === 'sempre' && temAlvosMarcados()) pedeCondicoes([...MAPA.alvos], efC, magia.nome, efM);
}

/* menor valor de cada dado de cura: Curandeiro (2024) e Marca Maior da Cura */
const pisoDaCura = (ficha, magia) =>
  temMarcaMaior(ficha, 'cura') && semMaiusculas(magia.nome) === 'curar ferimentos' ? 3 : ficha.sis !== '2014' && temTalento(ficha, ['curandeiro']) ? 2 : 0;
function rolaCuraDaMagia({ modo, lv: nivel, ficha, contas, magia, aviso, dm, lab }) {
  try {
    const rolagem = rolaExpressao(dm, false, curaSuprema(ficha) ? 99 : pisoDaCura(ficha, magia), curaFortalecida(ficha)); // 246 · // Cura Suprema: 40-ficha/201
    const clerigo = nivelNaClasse(ficha, 'clerigo');
    const daVida = subclasseDe(ficha, 'clerigo') === 'vida' && clerigo >= (ficha.sis === '2014' ? 1 : 3) && +nivel >= 1 ? 2 + +nivel : 0;
    const total = rolagem.total + daVida;
    const alvos = curaAlvos();
    if (+nivel >= 1 && comEspaco(modo)) calice(ficha, contas); // Forma Estrelada (190-subclasses-mesa)
    if (+nivel >= 1 && comEspaco(modo)) curaDoUnicornio(ficha, alvos); // Pastor (40-ficha/192)
    const mostra = { label: lab + ' · cura', total, det: rolagem.det + (daVida ? ' +' + daVida + ' (Discípulo da Vida)' : '') + aviso };
    sinalizadorRepassa(alvos, total); // mod/ficha/222
    if (alvos.length) {
      const curaEmVoce = daVida && clerigo >= 6 ? { cv: 2 + +nivel } : {};
      // quem foi marcado antes de conjurar recebe a cura direto (aplicaDanoSozinho, mod/nucleo/900); sem marca, a pessoa escolhe
      const marcados = alvos.every(id => MAPA.alvos.has(id));
      MAPA.dnPend = { alvos, v: total, cura: 1, tipo: '', de: magia.nome, nv: nivel, ...curaEmVoce, ...(marcados ? { marcados: 1 } : {}) };
      mostraRolagem({ ...mostra, aplica: true });
    } else mostraRolagem({ ...mostra, after: { kind: 'heal', v: total } });
  } catch (e) {}
}

/* efeito em quem conjurou ou nos aliados marcados (Bênção, Escudo da Fé...) */
function efeitoNosAliados({ magia, token, ef, efC, efM }) {
  const meuLado = token ? ladoDe(token) : 'ali';
  const aliado = id => {
    const t = MAPA.toks.get(id);
    return t && ladoDe(t) === meuLado;
  };
  const aliados = ef.eu === 2 ? [] : [...MAPA.alvos].filter(aliado);
  const semMarca = !token ? [] : ef.emVolta ? aliadosEmVolta(token, ef.emVolta) : [token.id];
  pedeCondicoes(aliados.length ? aliados : semMarca, efC, magia.nome, efM);
  if (aliados.length) marcaAlvos([...MAPA.alvos].filter(id => !aliados.includes(id)));
}

/* o que sofre quem PASSA na salvaguarda, quando a magia tem isso (ef.ok, mod/ficha/222) */
const efeitoSePassar = ({ ef, token }) => (ef && ef.ok ? { efOk: { src: token ? token.id : null, ...ef.ok } } : {});

/* o dano que acompanha uma salvaguarda, para o painel do mapa rolar */
/* Convocar Relâmpagos conjurada ao ar livre numa tempestade: +1d10 em todos os raios (caixa na janela de conjurar, mod/ficha/163) */
const comTempestade = (ficha, d, dm) => (d && d.n === 'Convocar Relâmpagos' && ficha.relampagoTempestade ? dm + '+1d10' : dm);
function danoComSalvaguarda({ nv, ficha, d, dm, ef }) {
  if (!dm || (ef && ef.soNoTurno)) return null;
  const metade = metadeNoSucesso(nv, d && d.n, d) || truquePotente(ficha, nv); // Truque Potente (40-ficha/198)
  return { expr: comTempestade(ficha, d, dm), tipo: (d && d.tipo) || '', metade, mg: 1, ig: marcasDaMagia(ficha, d), ...magiaPotencializada(ficha) };
}

/* magia de área com o mapa aberto: começa a mira. true = a área cuida do resto */
/* até onde o ponto da área pode ir: o da tabela (AREA_FIX: Convocar Relâmpagos, alc e alc14) ou o alcance da magia */
function alcanceDaMiraDaMagia(ficha, doLivro, area) {
  if (area.alc) return ficha.sis === '2014' && area.alc14 ? area.alc14 : area.alc;
  return metrosDoAlcanceDaMagia(doLivro);
}
function miraAreaDaMagia(conj, { marcada, atributo, condicoes, fechouFicha }) {
  const { ficha, magia, d: doLivro, deNovo, st, efM, dm, lab, kind } = conj;
  const molde = deNovo ? null : zonaMolde(ficha, doLivro, magia, st, kind, dm);
  if (molde && molde.gi) molde.gi = Math.max(molde.gi, (+conj.lv || 0) - 1); // Globo num círculo maior barra até lv−1 · bloco L
  const deixaZona = !deNovo && zonaDe(doLivro, magia) && regraLigada('zon');
  if (!marcada || !(atributo || deixaZona) || !SESSAO || !$('#mapa')) return false;
  const area = areaDaMagia(ficha, doLivro, magia);
  return (
    !!area &&
    comecaArea({
      ...area,
      mg: 1,
      quem: (tokenDaFichaAberta() || {}).id,
      alcance: alcanceDaMiraDaMagia(ficha, doLivro, area),
      frEra: fechouFicha,
      canto: ficha.sis === '2014' && MAGIAS_QUE_DOBRAM_ESQUINAS.test((doLivro && doLivro.n) || magia.nome),
      nome: lab,
      z: molde,
      sv: atributo,
      cd: st.dc,
      cond: condicoes,
      ef: condicoes ? efM : null,
      ...efeitoSePassar(conj),
      dano: danoComSalvaguarda(conj),
      inst: /instant/i.test((doLivro && doLivro.dur) || '') && !(molde && molde.fica),
      estorna: () => estornaMagia(conj)
    })
  );
}

/* salvaguarda contra a magia: pede aos alvos marcados ou, sem alvos, só anuncia a CD */
function salvaguardaContraMagia(conj, atributo, condicoes) {
  const { ficha, nv, d: doLivro, aviso, st, efM, dm, lab } = conj;
  const nome = NOME_DO_ATRIBUTO[atributo];
  if (temAlvosMarcados()) {
    const pedido = {
      mg: 1,
      at: atributo,
      cd: st.dc,
      nome: lab,
      cond: condicoes,
      ef: condicoes ? efM : null,
      ...efeitoSePassar(conj),
      ...desvantagemDaArma(), // Encantar Lâmina (259)
      dano: danoComSalvaguarda(conj)
    };
    pedeSalvaguarda(pedido).then(ok => {
      if (!ok) return;
      const depois = (dm ? 'O dano rola' : 'O resultado aparece') + ' no painel do mapa.';
      mostraRolagem({ label: lab, total: '🛡', det: `Salvaguarda de ${nome} CD ${st.dc} pedida a ${MAPA.alvos.size} alvo(s). ${depois}${aviso}` });
    });
    return;
  }
  if (!dm) {
    mostraRolagem({ label: lab, total: 'CD ' + st.dc, det: 'Salvaguarda de ' + nome + aviso });
    return;
  }
  try {
    const rolagem = rolaExpressao(dm, false, temLimiar(ficha, doLivro) ? 'limiar' : 0);
    const metade = metadeNoSucesso(nv, doLivro && doLivro.n, doLivro) === true ? ` · metade: ${Math.floor(rolagem.total / 2)}` : '';
    mostraRolagem({ label: `${lab} · CD ${st.dc} · salvaguarda de ${nome}`, total: rolagem.total, det: rolagem.det + metade + aviso });
  } catch (e) {}
}

/* Mísseis Mágicos em vários alvos: cada dardo rola e vai para um alvo por vez */
function rolaMisseisMagicos(lv, alvos) {
  const dardos = Array.from({ length: 2 + lv }, () => rolaExpressao('1d4+1').total);
  const porAlvo = {};
  dardos.forEach((v, k) => {
    const id = alvos[k % alvos.length];
    porAlvo[id] = (porAlvo[id] || 0) + v;
  });
  const total = dardos.reduce((soma, v) => soma + v, 0);
  return { rolagem: { total, det: dardos.length + ' dardos [' + dardos.join(', ') + '] divididos entre os alvos' }, porAlvo };
}
function rolaDanoDaMagia({ lv: nivel, ficha, magia, d, aviso, dm, lab }) {
  const tipo = (d && d.tipo) || '';
  try {
    const ehMissil = /^mísseis mágicos/i.test((d && d.n) || magia.nome);
    const marcados = SESSAO ? [...MAPA.alvos].filter(id => MAPA.toks.has(id)) : [];
    const alvos = ehMissil ? semQuemIgnoraMisseis(marcados) : marcados; // Broche Escudo (mod/ficha/220)
    const misseis = ehMissil && alvos.length > 1;
    const { rolagem, porAlvo } = misseis
      ? rolaMisseisMagicos(nivel, alvos)
      : { rolagem: rolaExpressao(dm, false, temLimiar(ficha, d) ? 'limiar' : 0), porAlvo: {} };
    if (alvos.length) {
      const comMarcas = comMarcaNoTipo(tipo, 'ms' + marcasDaMagia(ficha, d));
      MAPA.dnPend = { alvos, v: rolagem.total, vs: porAlvo, tipo: comMarcas, de: magia.nome };
    }
    mostraRolagem({ label: lab + (tipo ? ' · ' + tipo : ''), total: rolagem.total, det: rolagem.det + aviso, aplica: alvos.length > 0 });
  } catch (e) {
    mostraRolagem({ label: lab, total: '✦', det: 'Conjurada' + aviso });
  }
}

/* o que sobra: dano direto, dano que vale nos próximos acertos ou só o anúncio */
function resolveMagiaSimples(conj) {
  const { modo, lv: nivel, ficha, magia, d, aviso, dm, lab } = conj;
  const dano = dm && d ? '+' + esc(dm) + (d.tipo ? ' de ' + esc(d.tipo) : '') : '';
  const avisaDanoExtra = det => mostraRolagem({ label: 'Conjurou ' + lab, total: '✦', det: det + aviso });
  if (dano && destruicaoConjurada(ficha, magia, nivel)) avisaDanoExtra('O próximo acerto corpo a corpo leva ' + dano + ' e o efeito.');
  else if (dano && MAGIA_EXTRA.has(d.n.toLowerCase()))
    avisaDanoExtra(avisoDoDanoDaMagia(conj, dano)); // 254
  else if (dm) rolaDanoDaMagia(conj);
  else mostraRolagem({ label: 'Conjurou', total: '✦', det: esc(lab) + (comEspaco(modo) ? ` · espaço de ${nivel}º gasto` : '') + aviso });
}

/* o efeito da magia, a CD, o dano e o texto dos avisos */
function preparaEfeitoDaMagia(conj) {
  const { lv: nivel, nv, ficha, contas, magia, d: doLivro, deNovo } = conj;
  const ef = deNovo && deNovo.ef ? { cond: [], quando: 'falha', ...deNovo.ef } : efeitoMagia(ficha, doLivro, magia);
  const efC = efeitoTemX(ef) ? ef.cond || [] : null;
  efeitoEu(ef, magia.nome);
  conj.aviso = ef && textoDoEfeito(ef) ? ' · 🎭 ' + textoDoEfeito(ef) : '';
  if (doLivro && doLivro.conc && !deNovo) conj.aviso = comecaConcentracao(conj) || conj.aviso;
  // Arma Espiritual de 2014 (sem concentração): fica ativa para "Usar de novo" (40-ficha/166)
  if (!deNovo && ficaAtivaSemConcentrar(doLivro, magia)) {
    ficha.magiaAtiva = magia.nome;
    ficha.magiaAtivaNv = conj.lv;
  }
  const conta = contaDaMagia(ficha, contas, magia);
  const soOEfeito = !!ef && ef.kd === '' && !deNovo; // Investidura de Vento: o dano só vem ao usar de novo
  const efM = efC ? efeitoMolde(ef, doLivro, magia, conta, doLivro ? doLivro.kind : '') : null;
  /* efeito que se repete por nível do espaço: guarda quantas vezes no molde, antes de calcular o dano */
  if (efM && ef.retN) efM.ret = String(ef.retN * Math.max(1, +nivel || 1));
  if (efM && ef.perPorCirculo) efM.per = { ...efM.per, e: Math.max(1, +nivel || 1) + 'd' + ef.perPorCirculo };
  if (efM && ef.dobra) efM.dobra = metrosDaDobra(nivel); // Dobra do Vórtice (mod/ficha/252)
  return Object.assign(conj, {
    ef,
    efC,
    efQ: (ef && ef.quando) || 'falha',
    st: conta,
    efM,
    dm: soOEfeito ? '' : danoMaximoDaMagia(conj, danoDaSubclasseNaMagia(ficha, contas, doLivro, magia, danoDaMagia(magia, doLivro, contas, conta, nivel))), // Afinidade Elemental, Evocação Fortalecida, Alma Radiante (40-ficha/198)
    lab: magia.nome + (nv && nivel > nv ? ` (${nivel}º)` : ''),
    kind: ef && ef.kd != null && !deNovo ? ef.kd : doLivro ? doLivro.kind : magia.dano ? 'AUTO' : ''
  });
}

function conjuraMagia(i, modo, nivel) {
  const caixaDaArea = $('#cm-area');
  const areaEscolhida = COMBATE.cmA != null ? COMBATE.cmA : caixaDaArea ? caixaDaArea.checked : null;
  COMBATE.cmA = null;
  const ficha = fichaAberta();
  const contas = calcula(ficha);
  const magia = ficha.magias[i];
  // "Usar de novo" enquanto concentra (166-magia-de-novo): sem contramágica, invocação, zona nem nova concentração
  const deNovo = COMBATE.deNovo && COMBATE.deNovo.nome === magia.nome ? COMBATE.deNovo : null;
  const doLivro = magiaConvertida(magia, magiaComTipo(i, ficha, magia, deNovo)); // Conjuração Elemental, Manipulação de Energia (232)
  COMBATE.deNovo = null;
  const usoGratis = COMBATE.usoGratis;
  COMBATE.usoGratis = null;
  const nv = +magia.nv;
  const conj = { i, modo, lv: +nivel || nv, nv, ficha, contas, magia, d: doLivro, deNovo };
  if (!pagaMagia(conj)) return;
  conj.lv = circuloComSangue(conj); // Magia do Sangue (mod/ficha/235)
  conj.lv = circuloDaTransmutacao(conj); // Transmutação Fortalecida (258)
  if (!deNovo) setTimeout(() => marcaAoConjurar(conj, usoGratis), 900); // evoluções das marcas do dragão (mod/ficha/230)
  if (!deNovo) setTimeout(() => ashlaAoConjurar(fichaAberta(), magia, conj.lv), 720); // Ashla, SW5e (mod/ficha/225)
  if (!COMBATE.semConj && SESSAO && !deNovo) conjuracaoReage(tokenDaFichaAberta());
  const token = tokenDaFichaAberta();
  Object.assign(conj, {
    token,
    acao: COMBATE.mag && COMBATE.mag.i === i ? COMBATE.mag.g : null,
    raios: COMBATE.rai,
    economiaDeAntes: token && idDoTurnoAtual(token) ? economiaDe(token) : null
  });
  COMBATE.mag = null;
  COMBATE.rai = null;
  gastaAcaoDaMagia(conj);
  if (!deNovo) magiasResolvidasNaMesa(conj);
  const { ef, efC, efQ, efM, st, dm, lab, kind, aviso } = preparaEfeitoDaMagia(conj);
  if (!deNovo) magiaLigaTransformacao(ficha, magia.nome); // 40-ficha/091
  if (kind === 'TEMP' && dm && !divideTemporarios(conj)) return curaTemporariaDaMagia(conj);
  salvaFicha(ficha);
  fechaJanela();
  const fechouFicha = SESSAO && FICHA_RAPIDA.ab && view === 'sessao';
  if (fechouFicha) fechaFichaRapida();
  desenhaFicha();
  const nome = (doLivro && doLivro.n) || magia.nome;
  if (resolveMagiaQueFaltava(conj)) return; // Transferência de Vida, Palavra de Poder: Curar... (20-mesa/061)
  const lamina = LAMINAS[String(nome).toLowerCase()];
  if (lamina) return escolheLamina(ficha, contas, lamina, lab, st.ab, aviso, nome);
  const textoDoRaio = contaRaios(conj);
  if (kind === 'ATQ') return ataqueDaMagia(conj, textoDoRaio);
  // Globo de Invulnerabilidade e Campo Antimagia barram também dano direto e efeito sem salvaguarda (o ataque mágico já é barrado em ataqueMagicoBarrado, 20-mesa/061) · bloco L
  if (SESSAO && MAPA.alvos.size && typeof window.foraDasBarreiras === 'function')
    marcaAlvos(window.foraDasBarreiras({ nome: magia.nome, nv: conj.lv, src: token && token.id }, [...MAPA.alvos]));
  if (kind === 'CURA' && dm) return rolaCuraDaMagia(conj);
  const atributo = ATRIBUTO_DA_SIGLA[kind];
  if (efC && ef.eu && SESSAO) efeitoNosAliados(conj);
  else if (efC && (efQ === 'sempre' || !atributo) && temAlvosMarcados()) pedeCondicoes([...MAPA.alvos], efC, magia.nome, efM);
  const condicoes = efC && efQ === 'falha' && atributo ? efC : null;
  const marcada = areaEscolhida !== null ? areaEscolhida : areaMarcaSozinha();
  if (miraAreaDaMagia(conj, { marcada, atributo, condicoes, fechouFicha })) {
    if (aviso) avisaNaMesa(aviso.replace(/^ · /, ''));
    return;
  }
  if (atributo) salvaguardaContraMagia(conj, atributo, condicoes);
  else resolveMagiaSimples(conj);
}
