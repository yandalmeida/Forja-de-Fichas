/* ---------- rolar 1d20 (testes, salvaguardas e ataques) ----------
   extra: { ataque, adv, dis, crit, min, cond, ef, after, src, oa, alc, eco, sitF, sitW, mst... }. Num ataque com alvos marcados, uma
   rolagem vale para todos; cada alvo compara com a sua CA e pode ter vantagem ou desvantagem própria. Com umPorAlvo (Saraivada e Ataque
   Giratório do SW5e), cada alvo tem o seu d20. */

/* quem ataca e se é ataque de oportunidade */
function completaAtaque(extra) {
  if (extra.ataque && COMBATE.oa && !extra.oa) extra = { ...extra, oa: true };
  // revide sem o bônus de proficiência (mod/mesa/223): entra uma vez só, mesmo que a rolagem espere e volte
  if (extra.ataque && COMBATE.pena && !extra.comPena) extra = { ...extra, pen: (+extra.pen || 0) - COMBATE.pena, comPena: 1 };
  if (extra.ataque && COMBATE.vanNoRevide) extra = { ...extra, adv: true }; // Espada da Resposta (40-ficha/232)
  if (!extra.ataque || !SESSAO || extra.src !== undefined) return extra;
  const src = MAPA.atkTok || ((extra.eco === undefined && tokenDaFichaAberta()) || {}).id;
  return src ? { ...extra, src } : extra;
}

/* true = o ataque ficou esperando a vez ou o gasto da ação (e será rolado de novo quando puder) */
function ataqueFicouEsperando(label, bonus, extra) {
  if (!extra.cbOk && !podeAgir(() => rolaD20(label + (SESSAO && !ehMinhaVez() ? ' · ⚡ reação' : ''), bonus, extra))) return true;
  if (extra.ecoOk || !SESSAO) return false;
  const token = extra.src && MAPA.toks.get(extra.src);
  pedeAcao(
    token && extra.eco !== 'nada' ? extra.eco || 'atk' : null,
    g => {
      gastaAcao(g, token);
      rolaD20(label, bonus, { ...extra, cbOk: true, ecoOk: true });
    },
    { src: token || undefined }
  );
  return true;
}

/* rola os dados e junta o que vale para a rolagem toda e para cada alvo */
function rolaDados20(label, bonus, extra) {
  const src = (extra.ataque && SESSAO && extra.src && MAPA.toks.get(extra.src)) || null;
  const normal = !!extra.forceNormal;
  const adv = !normal && (!!extra.adv || modoDoD20 === 1);
  const dis = !normal && (!!extra.dis || modoDoD20 === -1);
  const comAlvos = extra.ataque && SESSAO && MAPA.alvos && MAPA.alvos.size;
  const alvos = comAlvos ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean) : [];
  /* cada alvo pode pedir vantagem diferente: rola os dois dados uma vez e usa o certo para cada um */
  const semAlvo = extra.ataque && SESSAO ? vantagemNoAtaque(src, null, extra.oa, extra.alc) : { v: [], d: [], pen: 0, dd: [] };
  const porAlvo = alvos.map(t => vantagemNoAtaque(src, t, extra.oa, extra.alc));
  const dadosDeTodos = rolaDadosExtras([...(semAlvo.dd || []), ...(extra.dd || [])], label);
  const dadosDoAlvo = porAlvo.map(v => rolaDadosExtras(v.db));
  const modos = porAlvo.map(v => (normal ? 0 : juntaVantagem(v, adv, dis))); // 1 vantagem, -1 desvantagem, 0 normal
  const modo = modos.length ? modos[0] : normal ? 0 : juntaVantagem(semAlvo, adv, dis);
  const misto = modos.some(x => x !== modo);
  // Presságio de um adivinho (40-ficha/192): o d20 do ataque, ou do teste/salvaguarda rolado na ficha (extra.presDe, comVantagem),
  // vira o valor guardado, com ou sem vantagem
  const quemRola = extra.ataque ? src : extra.presDe ? MAPA.toks.get(extra.presDe) : null;
  const presagio = quemRola && typeof pressagioDoToken === 'function' ? pressagioDoToken(quemRola) : null;
  if (presagio) tiraEfeito(quemRola.id, [presagio.id]);
  // extra.min: o d20 não fica abaixo disso (Forma Estrelada, Dragão: 9 ou menos vale 10)
  const sorte = !presagio && typeof sorteDoHalfling === 'function' ? sorteDoHalfling(extra, src) : null; // Sortudo do halfling (40-ficha/199)
  const dadosProntos = [...(extra.dadosProntos || [])]; // a rolagem que voltou da Sorte Farta (mod/mesa/236)
  const d20 = () => dadosProntos.shift() || (sorte ? sorte.rola() : sorteiaFace(20));
  const minimo = Math.max(+extra.min || 0, minimoDoTranse(extra.ataque ? src : null)); // Transe da Ordem (40-ficha/221)
  const rola = () => (presagio ? +presagio.pres : minimo ? Math.max(minimo, d20()) : d20());
  const primeira = rola();
  const segunda = modo !== 0 || misto ? rola() : null;
  const pares = extra.umPorAlvo && alvos.length > 1 ? alvos.map((_, k) => (k ? [rola(), rola()] : [primeira, segunda ?? rola()])) : null;
  const noModo = ([um, outro], x) => (x === 1 ? Math.max(um, outro) : x === -1 ? Math.min(um, outro) : um);
  const bonusFixo = bonus + (+extra.pen || 0) + (semAlvo.pen || 0);
  return {
    label,
    extra,
    src,
    alvos,
    semAlvo,
    porAlvo,
    dadosDeTodos,
    dadosDoAlvo,
    modos,
    modo,
    misto: misto || !!pares,
    pares,
    presagio,
    sorte: extra.sorteDoAliado || (sorte ? sorte.texto() : ''),
    a: primeira,
    b: segunda,
    minimo,
    bonusFixo,
    bonus: bonusFixo + dadosDeTodos.v,
    critico: extra.crit || 20,
    dadoNoModo: x => noModo([primeira, segunda], x),
    dadoDoAlvo: chave => noModo(pares ? pares[chave] : [primeira, segunda], modos[chave])
  };
}

function contaDoD20Texto({ minimo, modo, misto, pares, a, b, bonusFixo, dadosDeTodos, presagio, sorte }) {
  return (
    (pares ? 'um d20 para cada alvo' : modo ? `2d20[${a},${b}] ${modo > 0 ? 'maior' : 'menor'}` : misto ? `d20[${a}] e [${b}]` : `d20[${a}]`) +
    (bonusFixo ? ` ${bonusFixo < 0 ? '−' : '+'}${Math.abs(bonusFixo)}` : '') +
    (dadosDeTodos.txt ? ' ' + dadosDeTodos.txt : '') +
    (minimo ? ` (d20 mínimo ${minimo})` : '') +
    (presagio ? ` (${presagio.n}: o d20 vira ${a})` : '') +
    (sorte ? ` (${sorte})` : '')
  );
}

/* corpo a corpo? null quando não dá para saber */
function ataqueCorpoACorpo({ extra, src }, token) {
  if (extra.alc) return extra.alc.t === 'cac' && !(src && !extra.oa && metrosEntre(src, token) > extra.alc.n + 0.01);
  return src ? metrosEntre(src, token) <= 3 : null;
}

/* círculo da magia do ataque, pelo nome no título; truque e magia desconhecida contam como 1 */
const circuloDoAtaque = ({ label }) => Math.max(1, ...label.split(' · ').map(parte => +(MAGIAS_DND.porNome[parte.trim().toLowerCase()] || {}).nv || 0));
/* compara a rolagem com a CA de um alvo; guarda o resultado em ataque (acertos, criticos, ATQ) e devolve a linha para a tela */
function resultadoNoAlvo(rolagem, ataque, token, chave) {
  const { src, porAlvo, dadosDoAlvo, modos, misto, bonus, a } = rolagem;
  const critico = criticoContra(token, rolagem.critico, rolagem.extra.fxMag); // 40-ficha/221
  const info = infoDoToken(token);
  const ver = info.pub || podeMexerNoToken(token);
  const dado = rolagem.dadoDoAlvo(chave);
  const total = dado + bonus + dadosDoAlvo[chave].v;
  const ca = info.ca == null ? info.ca : info.ca + (porAlvo[chave].cob || 0);
  const semCa = ca == null || isNaN(ca);
  const passou = dado >= critico || (dado !== 1 && !semCa && total >= ca);
  if (ataque.plano && planoDe(token) !== ataque.plano) {
    return `🎯 ${esc(nomeVisto(token))}: <b style="color:#a78bfa">🌀 em outro plano, não pode ser atingido</b>`;
  }
  ataque.ATQ[token.id] = {
    t: total,
    n: dado,
    m: modos[chave],
    a,
    ca: semCa ? null : ca,
    s: src ? src.id : null,
    c: ataqueCorpoACorpo(rolagem, token),
    ...(rolagem.extra.fxMag ? { mg: circuloDoAtaque(rolagem) } : {}) // ataque mágico, com o círculo (Tocado por Mythal, 40-ficha/232)
  };
  const podeAcertar = dado !== 1 && (passou || semCa);
  const imagem = podeAcertar && regraLigada('efx') ? imagemDesvia(token, src, total) || (semCa ? '' : majestadeDesvia(token, src)) : '';
  const acertou = podeAcertar && !imagem;
  // Armadura de Adamante (40-ficha/197): crítico contra quem a veste vira acerto normal
  const foiCritico = acertou && (dado >= critico || porAlvo[chave].crit) && !(typeof criticoViraNormal === 'function' && criticoViraNormal(token));
  if (acertou) ataque.acertos.push(token.id);
  if (foiCritico) ataque.criticos.push(token.id);
  if (foiCritico && dado < critico) ataque.critTxt = 'alvo ' + (condicoesDe(token).includes('paralisado') ? 'Paralisado' : 'Inconsciente') + ' e perto';
  const errou = '<b style="color:var(--acc)">ERROU</b>';
  const acerto = '<b style="color:#2f9e6a">ACERTOU</b>' + (foiCritico ? ' <b style="color:var(--gold)">crítico</b>' : '');
  const resultado = dado === 1 ? errou : imagem || (semCa ? 'CA desconhecida' : passou ? acerto : errou);
  const motivos = [misto || chave > 0 ? textoDaVantagem(porAlvo[chave]) : '', dadosDoAlvo[chave].txt].filter(Boolean).join(' · ');
  return (
    `🎯 ${esc(ver ? info.nome : nomeVisto(token))}${ver && !semCa ? ' (CA ' + ca + ')' : ''}: ${misto || dadosDoAlvo[chave].v ? `<b>${total}</b>${rolagem.pares ? ` (d20: ${dado})` : ''} ` : ''}` +
    resultado +
    (motivos ? ` <small>${motivos}</small>` : '')
  );
}

/* o que acontece por ter atacado, acertando ou não */
function efeitosDeTerAtacado({ extra, src, alvos }, acertos) {
  if (src && economiaLigada(src) && ehAVezDoToken(src) && jogoDePes(infoDoToken(src).f)) {
    const perto = alvos.filter(t => metrosEntre(src, t) <= temArmaDeAlcance(src) + 0.01).map(t => t.id);
    if (perto.length) gravaEconomia(src, { fe: [...new Set([...(economiaDe(src).fe || []), ...perto])] });
  }
  efeitosDeQuemAtacou(src, alvos, false, acertos.length > 0, extra.semRevelar);
  if (typeof anotaAtaqueDoGuerreiro === 'function') anotaAtaqueDoGuerreiro({ extra, src }, acertos); // 40-ficha/236
  if (extra.oa && src && acertos.length && temTalento(infoDoToken(src).f, ['sentinela', 'sentinela14'])) {
    pedeCondicoes(acertos, [], 'Sentinela', { src: src.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo', ja: 1 });
  }
  if (extra.oa && src && acertos.length && typeof vingadorImplacavel === 'function') vingadorImplacavel(src, acertos); // 40-ficha/192
  if (typeof aoAtacarSubclasses14b === 'function') aoAtacarSubclasses14b(extra, src, alvos, acertos); // Marca Inabalável, Manter a Linha (40-ficha/203)
  if (src && typeof ataquesEstudados === 'function') ataquesEstudados(src, alvos, acertos); // 40-ficha/201
}

/* o que vem com o acerto, depois da janela de reação; fora: quem escapou com a reação (Escudo Arcano...) */
function efeitosDoAcerto({ label, extra, src, alvos }, { acertos, criticos, ATQ }, fora) {
  const atingidos = acertos.filter(id => !fora.includes(id));
  atingidos.forEach(id => {
    const t = MAPA.toks.get(id);
    if (t) efeitoRevida(t, src, ATQ[id].c);
  });
  if ((extra.cond || extra.ef) && atingidos.length) pedeCondicoes(atingidos, extra.cond || [], extra.efn || label, extra.ef);
  if (extra.avisoNoAcerto && atingidos.length) extra.avisoNoAcerto();
  if (extra.feridaNoAcerto && atingidos.length) pedeSalvaguardaDaFerida(extra.feridaNoAcerto, atingidos); // 50-oficina/085
  if (!src) return;
  alvos.forEach(alvo => {
    const doAlvo = ATQ[alvo.id];
    const respondoPorEle = alvo.membro === usuarioLogado.id || (alvo.membro && MAPA.rt);
    if (!atingidos.includes(alvo.id) && doAlvo && doAlvo.c && doAlvo.ca != null && respondoPorEle) {
      mandaReacao({ k: 'er', id: 'er', e: alvo.id, a: src.id }, donoDaReacao(alvo));
    }
  });
  defendeDeMultiplosSw(src, atingidos); // mod/mesa/223
  if (extra.rede && typeof redeAplica === 'function') redeAplica(extra.rede, src, alvos, atingidos);
  if (extra.swAcerto) swAoAcertar(extra.swAcerto, src, atingidos, criticos);
  if (extra.swMunicao) {
    municaoAcerta(extra.swMunicao, src, atingidos); // mod/ficha/224
    municaoExplode(extra.swMunicao, src, alvos, atingidos);
  }
  if (extra.mst)
    try {
      aplicaMaestria(extra.mst, src, alvos, atingidos);
    } catch (e) {}
  reacoesAoAtaque(
    src,
    alvos.map(t => t.id),
    atingidos
  );
}

/* alguém tomou o lugar do alvo (Guardião Vigilante): o acerto, o crítico e os efeitos passam a ser dele. trocas: Map(alvo → quem entrou) */
function mudaAlvosDoAtaque({ alvos }, { acertos, criticos, ATQ }, trocas) {
  trocas.forEach((entrou, saiu) => {
    ATQ[entrou] = ATQ[saiu];
    delete ATQ[saiu];
    [acertos, criticos].forEach(lista => lista.includes(saiu) && lista.splice(lista.indexOf(saiu), 1, entrou));
    const lugar = alvos.findIndex(token => token.id === saiu);
    if (lugar >= 0 && MAPA.toks.has(entrou)) alvos.splice(lugar, 1, MAPA.toks.get(entrou));
  });
}
/* pergunta a quem foi acertado se usa uma reação para subir a CA; devolve o id da espera ('' se ninguém pode) */
function esperaReacoesDeCa({ label, extra, src }, ataque, depois) {
  let quem = [];
  try {
    if (ataque.acertos.length && src && regraLigada('rea')) {
      // o monstro rola com "Goblin · Cimitarra"; o personagem, com "Ataque · Espada"
      const doMonstro = infoDoToken(src).nome + ' · ';
      const semTitulo = (label.startsWith(doMonstro) ? label.slice(doMonstro.length) : label).replace(/^.*?Ataque( mágico)? ?· ?/, '').replace(/ · .*/, '');
      const dados = { s: src.id, tipo: extra.tipo || (extra.after && extra.after.tipo) || '', de: semTitulo.slice(0, 60) };
      quem = quemReageACa(src, ataque.acertos, ataque.ATQ, dados);
    }
  } catch (e) {}
  const id = quem.length ? 'ac' + uid() : '';
  if (id) setTimeout(() => esperaReacaoDeCa(id, quem, label, depois), 0);
  else setTimeout(() => depois([]), 0);
  return id;
}

function poeSituacoes(after, ficha, { extra, src }, alvos, modoDoAlvo) {
  const opcoes = situacaoOpcoes(ficha, extra.sitW, src, alvos, modoDoAlvo);
  if (!opcoes.length) return;
  after.sit = opcoes;
  after.sitSrc = src.id;
}

/* errou por pouco: oferece o que ainda pode virar o ataque (dado de superioridade, sorte...) */
function ofereceVirarOErro(rolagem, after, ficha, ataque) {
  const { label, extra, src, alvos, modos } = rolagem;
  const alvo = alvos[0];
  const { ca, t: total } = ataque.ATQ[alvo.id] || {};
  const natural1 = ataque.ATQ[alvo.id] && ataque.ATQ[alvo.id].n === 1;
  if (ca == null || !(natural1 || ca > total)) return;
  // nat: o novo d20, quando a ajuda rola de novo (20 acerta sempre, 1 erra sempre)
  const refaz = (valor, texto, nat) => {
    const novoTotal = total + valor;
    const acertou = nat !== 1 && (nat === 20 || novoTotal >= ca);
    const depois = acertou && after ? { ...after, errou: false, alvos: [alvo.id] } : undefined;
    if (depois && ficha) poeSituacoes(depois, ficha, rolagem, depois.alvos, () => modos[0] || 0);
    const resultado = acertou ? '<b style="color:#2f9e6a">ACERTOU</b>' : '<b style="color:var(--acc)">ERROU</b>';
    mostraRolagem({
      label: label + ' + ' + texto,
      total: novoTotal,
      det: '🎯 ' + esc(nomeVisto(alvo)) + ': ' + resultado + ' (' + total + ' ' + comSinal(valor) + ')',
      nat,
      isCrit: acertou && nat >= rolagem.critico,
      after: depois
    });
  };
  const inspiracao = inspiracaoNoAtaque(rolagem, ataque.ATQ[alvo.id], refaz); // 093
  if (natural1 || !ficha) {
    if (inspiracao) setTimeout(() => janelaDoErro(alvo, [], inspiracao), 500);
    return;
  }
  if (typeof novaChanceNoErro === 'function' && novaChanceNoErro(ficha, rolagem, ataque.ATQ[alvo.id], refaz, inspiracao)) return; // 40-ficha/203
  setTimeout(() => situacaoErro(ficha, extra.sitW, src, alvo, ca - total, refaz, inspiracao), 500);
}

/* compara com cada alvo, dispara os efeitos do ataque e devolve { linhas, critN, critTxt, after } */
function ataqueNosAlvos(rolagem, nat) {
  const { label, extra, src, alvos, modos, critico } = rolagem;
  const ataque = { acertos: [], criticos: [], ATQ: {}, critTxt: '', plano: null };
  const atacanteDeAntes = MAPA.atkTok;
  if (src && !src.membro) MAPA.atkTok = src.id;
  ataque.plano = planoAtaque();
  try {
    fxAtaque(alvos, extra.tipo, !!extra.fxMag);
  } catch (e) {}
  MAPA.atkTok = atacanteDeAntes;
  const linhas = alvos.map((token, k) => resultadoNoAlvo(rolagem, ataque, token, k)).join('<br>');
  const { acertos, criticos, ATQ } = ataque;
  setTimeout(() => efeitosDeTerAtacado(rolagem, acertos), 0);
  const espera = esperaReacoesDeCa(rolagem, ataque, (fora, trocas) => {
    if (trocas) mudaAlvosDoAtaque(rolagem, ataque, trocas);
    efeitosDoAcerto(rolagem, ataque, fora);
  });
  const critN = (criticos.length > 0 && criticos.length === acertos.length) || (nat >= critico && !acertos.length);
  let after = extra.after;
  if (after)
    after = {
      ...after,
      ...(espera ? { espera } : {}),
      errou: !acertos.length,
      alvos: acertos,
      atq: ATQ,
      misto: criticos.length && criticos.length < acertos.length ? criticos : null,
      tipo: extra.tipo || after.tipo || '',
      de: label.replace(/^Ataque( mágico)? · /, '')
    };
  const ficha = extra.sitW && fichas[extra.sitF];
  if (after && ficha) after.minArma = minimoDaArma(ficha, extra.sitW); // 40-ficha/065
  if (after && ficha) after.corpoACorpo = extra.sitW.flag !== 'r'; // Marca Maior do Trato (mod/ficha/230)
  // Golpe Místico (Cavaleiro Arcano): quem foi acertado com arma tem desvantagem na próxima salvaguarda contra magia dele (40-ficha/192)
  if (ficha && src && acertos.length && typeof golpeMisticoMarca === 'function') golpeMisticoMarca(ficha, src, acertos);
  if (ficha && src && acertos.length && typeof armaEspecialNoAcerto === 'function') armaEspecialNoAcerto(extra.sitW, src, acertos); // 40-ficha/197
  if (ficha && src && acertos.length && nat === 20 && ehArmaDoCatalogo(extra.sitW, 'esp_vorpal')) vorpalDecapita(acertos); // mod/ficha/220
  if (ficha && src && nat === 20 && typeof furiaDoDragaoNo20 === 'function') furiaDoDragaoNo20(extra.sitW, src, alvos); // 40-ficha/197
  if (ficha && src && acertos.length && nat === 20 && ehArmaDoCatalogo(extra.sitW, 'nove_vidas')) ladraDeNoveVidas(src, acertos); // mod/ficha/227
  if (ficha && src && typeof acertoComArma14A === 'function') acertoComArma14A(ficha, src, acertos, extra); // subclasses de 2014 (40-ficha/202)
  if (ficha && src && typeof armaduraAcertou === 'function') armaduraAcertou(ficha, src, acertos, extra.sitW); // Armeiro (40-ficha/204)
  if (after && ficha && src) {
    if (acertos.length) poeSituacoes(after, ficha, rolagem, acertos, id => modos[alvos.findIndex(t => t.id === id)] || 0);
  }
  if (src && alvos.length === 1 && !acertos.length) ofereceVirarOErro(rolagem, after, after && ficha, ataque);
  return { linhas, critN, critTxt: critN ? ataque.critTxt : '', after };
}

/* tirou 1 e um aliado tem Sorte Farta: a rolagem espera a resposta dele (mod/mesa/236) */
const esperaSorteFarta = (rolagem, refaz) =>
  !!SESSAO && !rolagem.extra.dadosProntos && !rolagem.presagio && !rolagem.pares && sorteNoD20(rolagem, rolagem.label, refaz) === true;
function comNovoDado({ extra, a, b }, novo) {
  const dados = a === 1 ? [novo, b] : [a, novo];
  const texto = novo > 1 ? 'Sorte Farta: o 1 virou ' + novo : '';
  return { ...extra, cbOk: true, ecoOk: true, dadosProntos: dados.filter(Boolean), sorteDoAliado: texto };
}
function rolaD20(label, bonus, extra) {
  extra = completaAtaque(extra || {});
  if (extra.ataque && ataqueFicouEsperando(label, bonus, extra)) return;
  const rolagem = rolaDados20(label, bonus, extra);
  const { src, alvos, modo, misto, critico } = rolagem;
  const nat = rolagem.dadoNoModo(modo);
  if (nat === 1 && esperaSorteFarta(rolagem, novo => rolaD20(label, bonus, comNovoDado(rolagem, novo)))) return;
  if (nat === 1 && SESSAO) avisaDoUmNatural(src || (extra.presDe && MAPA.toks.get(extra.presDe))); // Poesia na Miséria (mod/mesa/237)
  const contaTexto = contaDoD20Texto(rolagem);
  const motivosGerais = () => [textoDaVantagem(rolagem.semAlvo), extra.vtxt || ''].filter(Boolean).join(' · ');
  const motivos = misto ? '' : alvos.length ? textoDaVantagem(rolagem.porAlvo[0]) : motivosGerais();
  let resultado = { linhas: '', critN: nat >= critico, critTxt: '', after: extra.after };
  if (alvos.length) resultado = ataqueNosAlvos(rolagem, nat);
  else if (src) setTimeout(() => efeitosDeQuemAtacou(src, [], false), 0);
  const modoTexto = misto ? '' : modo === 1 ? ' · vantagem' : modo === -1 ? ' · desvantagem' : '';
  mostraRolagem({
    label: label + modoTexto + (extra.disMotivo && modo === -1 ? ' (' + extra.disMotivo + ')' : ''),
    total: rolagem.pares ? (resultado.after ? resultado.after.alvos.length + ' de ' : '') + alvos.length : nat + rolagem.bonus,
    det: [contaTexto, motivos, resultado.linhas].filter(Boolean).join('<br>'),
    nat,
    isCrit: resultado.critN,
    critTxt: nat >= critico ? '' : resultado.critTxt,
    after: resultado.after,
    insp: inspiracaoNoResultado(rolagem, resultado.after) // 093
  });
}
