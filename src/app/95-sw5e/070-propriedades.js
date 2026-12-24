/* ================= SW5e: BOTÕES DAS PROPRIEDADES DA ARMA =================
   Na linha do ataque: o que se liga e desliga (cruel, perfurante, defensiva, imprudente, penetrante, duas mãos) e o que troca o
   ataque por uma salvaguarda do alvo (rajada, disparo rápido, mordente...). As regras estão em 10-nucleo/028-sw5e-propriedades.js. */
function swChipDoModo(arma, i, modo, texto, explica) {
  const ligado = swModoLigado(arma, modo);
  return (
    `<button class="chip${ligado ? ' on' : ''}" data-a="swmodo" data-v="${i}" data-k="${modo}" aria-pressed="${ligado}"` +
    ` title="${esc(explica)}">${ligado ? '✓ ' : ''}${esc(texto)}</button>`
  );
}
/* arma de uma mão que pede FOR: segurar com as duas baixa a exigência */
function swChipDuasMaos(ficha, contas, arma, i) {
  const { valores, tem } = swPropriedadesDaArma(arma);
  if (!valores.str || tem.has('two')) return '';
  const ajuda = swModoLigado(arma, 'maos') || swFaltaParaAArma(ficha, arma, contas).str;
  return ajuda ? swChipDoModo(arma, i, 'maos', 'Com as duas mãos', 'A FOR exigida cai um degrau; abaixo de 11, some') : '';
}
function swAvisosDaArma(ficha, contas, arma) {
  if (!ehSw(ficha)) return '';
  const { valores, tem } = swPropriedadesDaArma(arma);
  const falta = Object.values(swFaltaParaAArma(ficha, arma, contas));
  const aoAcertar = Object.keys(SW_AO_ACERTAR)
    .filter(p => valores[p])
    .map(p => {
      const efeito = SW_AO_ACERTAR[p];
      return `ao acertar: ${SIGLA_DO_ATRIBUTO[efeito.at]} CD ${valores[p]} ou +1d4 ${efeito.tipo} e ${efeito.txt}`;
    });
  return (
    (falta.length ? `<small style="color:var(--acc)">Desvantagem nos ataques: precisa de ${esc(falta.join(' e '))}</small>` : '') +
    [...aoAcertar, ...(tem.has('aut') ? ['automática: só dispara em rajada, penetrante ou rápido'] : [])].map(t => `<small>${esc(t)}</small>`).join('')
  );
}
function swBotoesDaArmaHTML(ficha, contas, arma, i) {
  if (!ehSw(ficha)) return '';
  const { valores } = swPropriedadesDaArma(arma);
  const modos = Object.entries(SW_MODOS_DA_ARMA)
    .filter(([modo]) => valores[modo])
    .map(([modo, { n, q }]) => swChipDoModo(arma, i, modo, `${n} ${valores[modo]}`, q(valores[modo])));
  const tiros = swNoLugarDoAtaque(ficha, arma, contas).map(
    tiro =>
      `<button class="chip" data-a="swtiro" data-v="${i}" data-k="${tiro.p}"${tiro.impede ? ' disabled' : ''}` +
      ` title="${esc(tiro.impede || tiro.q)}">🎲 ${esc(tiro.n)} · ${SIGLA_DO_ATRIBUTO[tiro.at]} CD ${tiro.cd}</button>`
  );
  const botoes = [...modos, swChipDuasMaos(ficha, contas, arma, i), ...tiros].join('');
  return botoes ? `<div class="chips" style="grid-column:1/-1">${botoes}</div>` : '';
}

/* fora da mesa: rola o dano e mostra a CD para o mestre pedir */
function swTiroSemMesa(arma, tiro) {
  const dano = rolaExpressao(tiro.expr);
  mostraRolagem({
    label: `${tiro.n} · ${arma.nome}`,
    total: dano.total,
    det: `${dano.det}<br>${NOME_DO_ATRIBUTO[tiro.at]} CD ${tiro.cd}: quem falhar sofre o dano (${esc(tiro.q)})`
  });
}
function swTiroNaMesa(arma, tiro) {
  const src = tokenDaFichaAberta();
  const alcance = alcanceDaArma(arma).r;
  const alvos = [...MAPA.alvos].filter(id => MAPA.toks.has(id));
  const longe = src && alcance && tiro.gasta ? alvos.filter(id => metrosEntre(src, MAPA.toks.get(id)) > alcance[0] + 0.01) : [];
  pedeSalvaguarda({
    alvos,
    at: tiro.at,
    cd: tiro.cd,
    nome: `${tiro.n} · ${arma.nome}`,
    dano: { expr: tiro.expr, tipo: arma.tipo || '', metade: false },
    cond: [],
    ef: tiro.ef ? { ...tiro.ef, n: 1, src: src ? src.id : null } : null,
    van: longe,
    vanN: 'Alcance longo',
    src: src ? src.id : undefined
  });
}
function swAtira(botao) {
  const ficha = fichaAberta();
  const arma = ficha.armas[+botao.dataset.v];
  const tiro = swNoLugarDoAtaque(ficha, arma, calcula(ficha)).find(x => x.p === botao.dataset.k);
  if (!tiro || tiro.impede) return;
  const denovo = () => swAtira(botao);
  if (!municaoPode(ficha, arma, denovo, tiro.gasta || 1) || !podeAgir(denovo)) return;
  if (SESSAO) {
    if (!confirmaAtaque(alcanceDaArma(arma), tokenDaFichaAberta(), denovo, tiro.area ? { varios: true } : {})) return;
    const marcados = MAPA.alvos.size;
    if (!marcados || (!tiro.area && marcados > 1)) {
      avisaNaMesa(marcados ? `${tiro.n} vale contra um alvo só: deixe um marcado.` : 'Marque os alvos primeiro (🎯 no token).');
      return;
    }
  }
  pedeAcao(
    'atk',
    gasto => {
      gastaAcao(gasto);
      if (tiro.gasta) municaoGasta(ficha, arma, tiro.gasta);
      if (SESSAO) swTiroNaMesa(arma, tiro);
      else swTiroSemMesa(arma, tiro);
    },
    { src: tokenDaFichaAberta() || undefined }
  );
}
function swTrocaModo(arma, modo) {
  const ligar = !swModoLigado(arma, modo);
  arma.swm = arma.swm || {};
  if (!ligar) {
    delete arma.swm[modo];
    if (!Object.keys(arma.swm).length) delete arma.swm;
    return;
  }
  const token = SW_MODOS_DA_ARMA[modo] && SW_MODOS_DA_ARMA[modo].ca ? tokenDaFichaAberta() : null;
  const turno = token && idDoTurnoAtual(token);
  arma.swm[modo] = turno ? { t: token.id, k: turno } : 1;
}
Object.assign(act, {
  swmodo(botao) {
    mudaFicha(ficha => swTrocaModo(ficha.armas[+botao.dataset.v], botao.dataset.k));
  },
  swtiro(botao) {
    swAtira(botao);
  }
});
