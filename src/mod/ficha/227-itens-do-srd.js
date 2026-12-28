/* ---------- Itens mágicos que conjuram, chamam criaturas ou matam no 20 (catálogo itens_srd.js; contas em app/40-ficha/227) ----------
   poder.mg = { nv, cd, atk }: conjura a magia de nome poder.n, com a CD e o ataque do item (sem eles, valem os seus), sem gastar espaço.
   poder.inv = { ids, q }: põe no mapa criaturas do bestiário; com mais de uma em ids, a pessoa escolhe.
   poder.cg: quantas cargas do item cada uso gasta. */
const poderPeloId = (ficha, id) => poderesDosItens(ficha).find(({ p }) => p.id === id);

/* por que não dá para usar agora, ou '' */
function impedeOPoder(ficha, { p: poder, x: item, nome, on, falta }) {
  if (!on) return 'Para usar, ' + falta + ' o item ' + nome + '.';
  if (+poder.max && +((ficha.res || {})['ip_' + poder.id] || 0) >= +poder.max) return 'Sem usos: ' + TEXTO_DA_RECARGA[poder.rest || 'longo'] + '.';
  if (+poder.cg && +(item.cg || 0) < +poder.cg) return 'Faltam cargas: precisa de ' + poder.cg + ' e restam ' + (+item.cg || 0) + '.';
  return '';
}
function gastaUsoDoPoder(ficha, { p: poder, x: item }) {
  ficha.res = ficha.res || {};
  if (+poder.max) ficha.res['ip_' + poder.id] = (+ficha.res['ip_' + poder.id] || 0) + 1;
  if (+poder.cg) item.cg = Math.max(0, +item.cg - +poder.cg);
}
/* usaPoder (10-nucleo/050) entrega para cá os poderes que não cabem lá */
function poderDoItem(id, escolha) {
  const ficha = fichaAberta();
  const dono = ficha && poderPeloId(ficha, id);
  if (!dono) return;
  const impede = impedeOPoder(ficha, dono);
  if (impede) return mostraAviso(impede);
  if (dono.p.ef === 'repele') return repeleMarcado(dono);
  if (dono.p.ef === 'feiticaria') return recuperaFeiticaria(ficha, dono);
  if (dono.p.ef === 'dissipa') return dissipaMarcado(dono);
  if (dono.p.ef === 'magia') conjuraDoItem(ficha, dono, escolha);
  else invocaDoItem(dono, escolha);
}
const escolhasDoPoderHTML = (id, titulo, opcoes) =>
  `<h3>✨ ${esc(titulo)}</h3><p>O que escolher?</p><div class="chips">` +
  opcoes.map(([valor, nome]) => `<button class="chip" data-a="itpoder" data-v="${esc(id)}" data-k="${esc(valor)}">${esc(nome)}</button>`).join('') +
  '</div>';

/* Escudo de Repulsão pelo botão da ficha, para quando a mesa não perguntou (o mestre aplicou o dano à mão) */
function repeleMarcado(dono) {
  const eu = SESSAO && tokenDaFichaAberta();
  const marcados = eu ? marcadosSemMim(eu) : [];
  if (marcados.length !== 1) return mostraAviso(dono.nome + ': marque (🎯) quem acertou você.');
  if (!podeSerRepelido(eu, marcados[0])) return mostraAviso(dono.nome + ': só alguém Grande ou menor, a até 1,5 m.');
  pedeAcao(economiaLigada(eu) ? 're' : null, () => {
    mudaFicha(ficha => gastaUsoDoPoder(ficha, poderPeloId(ficha, dono.p.id)));
    empurra(marcados[0], eu.id, REPULSAO.metros);
  });
}
/* Orbe da Feitiçaria: devolve até poder.v pontos de feitiçaria gastos */
function recuperaFeiticaria(ficha, dono) {
  const pontos = pontosDeFeiticaria(ficha, calcula(ficha));
  if (!pontos) return mostraAviso(dono.nome + ': você não gastou pontos de feitiçaria.');
  const voltam = Math.min(+dono.p.v, +ficha.res[pontos.id]);
  pedeAcao(dono.p.ac, gasto => {
    gastaAcao(gasto, tokenDaFichaAberta());
    mudaFicha(aberta => gastaUsoDoPoder(aberta, poderPeloId(aberta, dono.p.id)));
    devolveUsos(pontos.id, voltam);
    mostraRolagem({ label: dono.nome, total: '+' + voltam, det: 'Pontos de feitiçaria recuperados' });
  });
}
/* Munição Dissipadora: acaba toda magia até o círculo poder.v em quem foi atingido, sem teste */
function dissipaMarcado(dono) {
  const eu = SESSAO && tokenDaFichaAberta();
  const [alvo, ...outros] = eu ? marcadosSemMim(eu) : [];
  if (!alvo || outros.length) return mostraAviso(dono.nome + ': marque (🎯) quem sofreu o dano.');
  const circuloDe = efeito => (MAGIAS_DND.porNome[String(efeito.mag || efeito.n || '').toLowerCase()] || {}).nv;
  const acabam = efeitosDoToken(alvo).filter(efeito => circuloDe(efeito) <= +dono.p.v);
  if (acabam.length)
    tiraEfeito(
      alvo.id,
      acabam.map(efeito => efeito.id)
    );
  const nomes = [...new Set(acabam.map(efeito => efeito.mag || efeito.n))].map(esc).join(', ');
  avisaNaMesa(
    '✨ ' + esc(dono.nome) + ' em ' + esc(nomeVisto(alvo)) + ': ' + (nomes ? 'acabou ' + nomes : 'nenhuma magia até o ' + dono.p.v + 'º círculo') + '.'
  );
}
/* cargas gastas que sobram depois do descanso longo: em "longo1d4" só volta 1d4 (act.longo, mod/ficha/900) */
const gastosDepoisDoDescanso = (poder, gastos) =>
  poder.rest === 'nunca' ? gastos : poder.rest === 'longo1d4' ? Math.max(0, gastos - rolaExpressao('1d4').total) : 0;

/* ---- magia guardada (Arma, Armadura e Cajado Encantados): poder.mg.guarda = { nv, esc } ----
   a pessoa escolhe a magia uma vez; ela fica no próprio item (item.mag) */
const PREFIXO_DA_MAGIA_GUARDADA = 'guarda:';
const magiasQueCabemNoItem = guarda =>
  MAGIAS_DND.lista.filter(magia => magia.nv === guarda.nv && (!guarda.esc || guarda.esc.includes(magia.esc))).sort((a, b) => a.n.localeCompare(b.n));
/* nome da magia que o poder conjura; '' quando ainda falta escolher (aí abre a lista) */
function magiaQueOPoderConjura(poder, escolha) {
  if (!poder.mg.guarda) return poder.n;
  if (String(escolha || '').startsWith(PREFIXO_DA_MAGIA_GUARDADA)) {
    const escolhida = escolha.slice(PREFIXO_DA_MAGIA_GUARDADA.length);
    mudaFicha(ficha => (poderPeloId(ficha, poder.id).x.mag = escolhida));
  }
  const guardada = (poderPeloId(fichaAberta(), poder.id).x || {}).mag;
  if (guardada) return guardada;
  const opcoes = magiasQueCabemNoItem(poder.mg.guarda).map(magia => [PREFIXO_DA_MAGIA_GUARDADA + magia.n, magia.n]);
  abreJanela(escolhasDoPoderHTML(poder.id, 'Qual magia o item guarda?', opcoes));
  return '';
}

/* ---- conjurar pelo item ---- */
function conjuraDoItem(ficha, { p: poder }, escolha) {
  const nomeDaMagia = magiaQueOPoderConjura(poder, escolha);
  if (!nomeDaMagia) return;
  const tipoEscolhido = String(escolha || '').startsWith(PREFIXO_DA_MAGIA_GUARDADA) ? '' : escolha;
  const doLivro = magiaDoCatalogo(fichaAberta(), nomeDaMagia);
  if (!doLivro) return mostraAviso('A magia ' + poder.n + ' não está no catálogo.');
  const tipos = !tipoEscolhido && tipoPergunta(doLivro);
  if (tipos)
    return abreJanela(
      escolhasDoPoderHTML(
        poder.id,
        doLivro.n,
        tipos.map(t => [t, t])
      )
    );
  fechaJanela();
  const tempo = /b[ôo]nus/i.test(doLivro.t) ? 'bo' : /rea[çc]/i.test(doLivro.t) ? 're' : poder.ac || 'ac';
  pedeAcao(SESSAO && economiaLigada(tokenDaFichaAberta()) ? tempo : null, gasto => {
    const daVez = fichaAberta();
    const { nv, cd, atk } = poder.mg;
    gastaUsoDoPoder(daVez, poderPeloId(daVez, poder.id));
    limpaMagiasDePergaminho(daVez); // mesma marca do pergaminho: some na próxima leitura e no descanso longo
    const contas = calcula(daVez);
    daVez.magias.push({ nome: doLivro.n, nv: doLivro.nv, dano: '', prep: true, cls: classeQueConjura(daVez, contas), tag: 'Pergaminho', def: { cd, atk } });
    const i = daVez.magias.length - 1;
    COMBATE.mag = gasto ? { i, g: gasto } : null;
    COMBATE.tpE = tipoEscolhido ? { i, t: tipoEscolhido, ok: 1 } : null;
    conjuraMagia(i, 'free', Math.max(nv, doLivro.nv));
  });
}

/* ---- chamar criaturas ---- */
function invocaDoItem({ p: poder }, escolhida) {
  const doBestiario = poder.inv.ids.map(id => SRDMON.find(m => m.id === id)).filter(Boolean);
  const monstro = doBestiario.length === 1 ? doBestiario[0] : doBestiario.find(m => m.id === escolhida);
  const eu = SESSAO && meuTokenNaCena();
  if (!eu) return mostraAviso('Abra a mesa e ponha o seu token no mapa: a criatura aparece ao seu lado.');
  if (!monstro)
    return abreJanela(
      escolhasDoPoderHTML(
        poder.id,
        poder.n,
        doBestiario.map(m => [m.id, m.nome])
      )
    );
  fechaJanela();
  pedeAcao(economiaLigada(eu) ? poder.ac || 'ac' : null, async gasto => {
    if (gasto) gastaAcao(gasto, eu);
    mudaFicha(ficha => gastaUsoDoPoder(ficha, poderPeloId(ficha, poder.id)));
    const { nome } = fichaAberta();
    const quantos = Math.max(1, rolaExpressao(poder.inv.q || '1').total);
    await poeVariasCriaturas(eu, monstro, quantos, ' de ' + (nome || '?'), { itemDe: fichaAberta().id });
    avisaNaMesa('✨ ' + esc(poder.n) + ': ' + (quantos > 1 ? quantos + '× ' : '') + esc(monstro.nome) + ' ao lado de ' + esc(nome || '?') + '.');
  });
}

/* ---- Ladra de Nove Vidas: 20 natural (ataqueNosAlvos, 10-nucleo/092) ---- */
const VIDA_QUE_A_LADRA_LEVA = 100;
function ladraDeNoveVidas(eu, acertos) {
  const alvos = acertos.filter(id => {
    const token = MAPA.toks.get(id);
    const tipo = tipoDaCriaturaDoToken(token);
    const { pv } = infoDoToken(token);
    return pv && pv[0] < VIDA_QUE_A_LADRA_LEVA && !ehDoTipo(tipo, 'Constructo') && !ehDoTipo(tipo, 'Morto-vivo');
  });
  if (alvos.length) pedeSalvaguarda({ alvos, at: 'con', cd: 15, nome: 'Ladra de Nove Vidas', cond: ['morto'], src: eu.id });
}

/* trocar a magia guardada sem conjurar (botão "Trocar magia" da linha do item, poderLinhas em 10-nucleo/050) */
function janelaDeTrocaDaMagiaHTML(poder, atual) {
  const opcoes = magiasQueCabemNoItem(poder.mg.guarda);
  return (
    `<h3>✨ Trocar a magia guardada</h3><p>Agora: <b>${esc(atual || 'nenhuma')}</b>. Qual fica no lugar?</p><div class="chips">` +
    opcoes
      .map(
        magia =>
          `<button class="chip${magia.n === atual ? ' on' : ''}" data-a="ipmaggrava" data-v="${esc(poder.id)}" data-k="${esc(magia.n)}">${esc(magia.n)}</button>`
      )
      .join('') +
    '</div>'
  );
}

Object.assign(act, {
  ipmagtroca({ dataset }) {
    const dono = poderPeloId(fichaAberta(), dataset.v);
    if (dono && dono.p.mg && dono.p.mg.guarda) abreJanela(janelaDeTrocaDaMagiaHTML(dono.p, dono.x.mag));
  },
  ipmaggrava({ dataset }) {
    mudaFicha(ficha => (poderPeloId(ficha, dataset.v).x.mag = dataset.k));
    fechaJanela();
  },
  itpoder({ dataset }) {
    poderDoItem(dataset.v, dataset.k);
  }
});

/* algum item em uso dá esse efeito (fx)? rm: vantagem contra magia; dmag: ataque mágico contra você com desvantagem */
const itemDaEfeito = (ficha, efeito) => !!ficha && fontesFx(ficha).some(([, fx]) => fx[efeito]);
const itemResisteAMagia = token => itemDaEfeito(infoDoToken(token).f, 'rm');
const itemAtrapalhaMagia = (alvo, alcance) => !!alvo && !!alcance && !!alcance.mag && itemDaEfeito(infoDoToken(alvo).f, 'dmag');
