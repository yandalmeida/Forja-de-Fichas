/* ================= CRIATURAS QUE OS MONSTROS CHAMAM =================
   Três portas, um caminho só (chamaCriaturas): ação que chama ajuda (leInvocacao), magia de invocar lançada por monstro (criaturasDaMagiaDoMonstro)
   e ação de covil (resolveAcaoDeCovil, 160). As criaturas aparecem em volta de quem chamou, do lado dele, escondidas se ele estiver escondido, e
   entram na iniciativa logo depois dele.
   Dados do token: invSrc (quem chamou), invMon: 1, invMag (some quando ele perde a concentração nesta magia), invVida: 1 (some se ele cair).
   Também aqui: a criatura que se divide (Pudim Negro, Geleia Ocre). */

/* ---- ações de livro que chamam criaturas. criatura = nome no bestiário; molde = coisa que não está nele ---- */
const objetoChamado = ({ n, tam = 'Pequeno', ca, pv, imu = '', desl = '0 m', ac = [], tr = [] }) => ({
  ...monstroVazio(),
  id: 'inv_' + tiraAcentos(n).replace(/\W+/g, '_'),
  nome: n,
  tam,
  tipoM: 'Objeto',
  ca,
  pv,
  imu,
  desl,
  nd: '0',
  ac,
  tr
});
const ACOES_QUE_CHAMAM = {
  'criar espectro': { criatura: 'Espectro', quantos: '1', max: 7 },
  'repelir os intrusos': { criatura: 'Espectro de Springvale', quantos: '2' },
  'membros repulsivos': { criatura: 'Membro de Troll', quantos: '1', exaustao: 1 },
  'invocar os olhos': {
    quantos: '2',
    vida: 1,
    molde: () =>
      objetoChamado({
        n: "Olho de Immol'thar",
        tam: 'Miúdo',
        ca: 19,
        pv: 10,
        imu: 'Veneno, Psíquico',
        desl: 'Voo 18 m (flutuar)',
        tr: [{ n: 'Olhar', t: 'Quem começa o turno a 1,5 m do Olho luta muito pior neste turno: veja o texto da ação de Immol’thar.' }]
      })
  },
  'tomo antimagia': {
    quantos: '1',
    vida: 1,
    molde: () =>
      objetoChamado({
        n: 'Tomo Antimagia',
        tam: 'Miúdo',
        ca: 20,
        pv: 25,
        imu: 'Veneno, Psíquico',
        desl: 'Voo 6 m (flutuar)',
        tr: [{ n: 'Silêncio Arcano', t: 'Quem está a até 3 m do livro, menos o dono dele, não pode usar a ação Magia.' }]
      })
  },
  'totem de cura': {
    quantos: '1',
    vida: 1,
    molde: () =>
      objetoChamado({
        n: 'Totem de Cura',
        ca: 15,
        pv: 10,
        tr: [{ n: 'Cura', t: 'No início do turno do dono, uma criatura a até 9 m do totem recupera 7 (2d6) PV.' }]
      })
  },
  'totem abrasador': {
    quantos: '1',
    vida: 1,
    molde: () =>
      objetoChamado({ n: 'Totem Abrasador', ca: 15, pv: 10, ac: [{ n: 'Labareda', atk: 4, a: 'for', al: 'distância 9 m', dano: '4d6', td: 'Fogo', t: '' }] })
  }
};
/* o texto que a Oficina escreve: "Aparecem 2d4 Esqueleto a até 9 m do monstro, aliados dele. Somem se ele cair." */
const TEXTO_DE_CHAMADO = /Aparecem? (\d{1,2}(?:d\d{1,2}(?:[+-]\d{1,2})?)?) ([^.]+?) a até \d+(?:,\d+)? m do monstro/;
/* { nome, quantos, doLivro(), max, vida, exaustao } ou null */
function leInvocacao(acao) {
  const nome = tiraAcentos(String((acao && acao.n) || '').replace(/\s*\(.*/, '')).trim();
  const texto = String((acao && acao.t) || '');
  const doLivro = Object.entries(ACOES_QUE_CHAMAM).find(([chave]) => tiraAcentos(chave) === nome);
  if (doLivro) {
    const { criatura, molde, ...resto } = doLivro[1];
    const achada = criatura && criaturaPeloNome(criatura);
    if (molde || achada) return { ...resto, nome: molde ? molde().nome : achada[1].nome, doLivro: molde || (() => achada[1]) };
  }
  const escrito = TEXTO_DE_CHAMADO.exec(texto);
  const achada = escrito && criaturaPeloNome(escrito[2]);
  return achada ? { nome: achada[1].nome, quantos: escrito[1], vida: /Somem se ele cair/.test(texto) ? 1 : 0, doLivro: () => achada[1] } : null;
}

/* ---- pôr no mapa e na iniciativa ---- */
/* mesmo valor de quem chamou, com um desempate um pouco menor: agem logo depois dele */
async function entraDepoisDe(token, ids) {
  const entrada = entradaDoToken(token);
  if (!entrada || !ids.length) return;
  const base = { v: +entrada.dados.v || 0, d: (+entrada.dados.d || 0) - 0.5 };
  const novos = ids.map(id => MAPA.toks.get(id)).filter(Boolean);
  const juntos = regraMarcada('grp') && novos.length > 1;
  for (const grupo of juntos ? [novos] : novos.map(novo => [novo])) {
    const [primeiro] = grupo;
    const n = juntos ? textoDoGrupo(nomeDoGrupo(primeiro), grupo.length) : infoDoToken(primeiro).nome;
    const doGrupo = juntos ? { toks: grupo.map(t => t.id), gn: nomeDoGrupo(primeiro) + '|' + !!primeiro.oculto + '|' + ladoDe(primeiro) + '|' + token.id } : {};
    await gravaObjeto({ id: 'ie-' + primeiro.id, tipo: 'ie', oculto: !!primeiro.oculto, dados: { n, ...base, tok: primeiro.id, ...doGrupo } });
  }
}
const chamadasDe = (token, nome) =>
  [...MAPA.toks.values()].filter(
    t => (t.dados || {}).invSrc === token.id && ((t.dados.mon || {}).nome || '') === nome && !(+t.dados.max > 0 && +t.dados.hp <= 0)
  );
async function chamaCriaturas(token, { nome, quantos, max, vida, exaustao, doLivro }, marcas = {}) {
  const ja = chamadasDe(token, nome).length;
  const quantas = Math.min(20, max ? max - ja : 20, Math.max(1, rolaExpressao(String(quantos)).total));
  if (quantas < 1) return avisaNaMesa(`${infoDoToken(token).nome} já tem ${max} × ${nome}: é o máximo.`);
  const criatura = doLivro();
  const monstro = { ...monstroVazio(), ...clone(criatura), pv: pvDoMonstro({ ...monstroVazio(), ...criatura }) };
  delete monstro.img;
  const antes = new Set(MAPA.toks.keys());
  const { lado } = token.dados || {};
  const dados = { pub: false, invSrc: token.id, invMon: 1, ...(vida ? { invVida: 1 } : {}), ...(lado ? { lado } : {}), ...marcas };
  await poeVariasCriaturas(token, monstro, quantas, quantas === 1 && ja ? ' ' + (ja + 1) : '', dados, { oculto: !!token.oculto });
  await entraDepoisDe(
    token,
    [...MAPA.toks.keys()].filter(id => !antes.has(id))
  );
  if (exaustao) ganhaExaustao(token, exaustao);
  const texto = { label: infoDoToken(token).nome + ' chamou ajuda', total: '+' + quantas, det: esc(`${quantas} × ${nome}`) };
  mostraRolagem(texto);
  if (!token.oculto) publicaNaMesa({ ...texto, det: `${quantas} × ${nome}` });
}

/* ---- pela ação ---- */
const ehDivisao = acao => /^Dividir/.test(acao.n || '') && /se divide em du?[ao]i?s/.test(acao.t || '');
/* botão na ficha do monstro que está no mapa */
function invocacaoDaAcaoHTML(criacao, grupo, i) {
  const token = tokenDoMonstro(criacao.id);
  if (!token || !podeMexerNoToken(token)) return '';
  const acao = criacao[grupo][i];
  const chama = leInvocacao(acao);
  if (!chama && !ehDivisao(acao)) return '';
  const rotulo = chama ? `👥 Chamar ${chama.quantos === '1' ? '' : chama.quantos + ' '}${chama.nome}` : '✂ Dividir';
  return ` <button class="chip" data-a="monchama" data-id="${esc(criacao.id)}" data-g="${grupo}" data-i="${i}">${esc(rotulo)}</button>`;
}
/* true = a ação chama criaturas (ou divide o monstro) e já está sendo resolvida */
function chamaPelaAcao(token, grupo, i) {
  const acao = infoDoToken(token).mon[grupo][i];
  const chama = leInvocacao(acao);
  if (!chama && !ehDivisao(acao)) return false;
  fechaJanela();
  antesDoAtaqueDoMonstro({ dataset: { id: 'tk_' + token.id, g: grupo, i: String(i) } }, false, () =>
    chama ? chamaCriaturas(token, chama) : divideCriatura(token)
  );
  return true;
}

/* ---- pela magia ---- */
/* { rótulo: { quantos, doLivro } } das magias que põem criaturas no mapa, com os mesmos números das dos jogadores */
function opcoesDaMagiaDeInvocar(nome, circulo, em2014, st) {
  const chave = nome.toLowerCase();
  const doBestiario = id => () => SRDMON.find(m => m.id === id);
  if (chave === 'animar mortos')
    return Object.fromEntries(
      Object.entries(MORTOS_ANIMADOS).map(([qual, id]) => [
        qual === 'esqueleto' ? 'Esqueletos' : 'Zumbis',
        { quantos: quantosMortosAnimados(circulo), doLivro: doBestiario(id) }
      ])
    );
  const regra = CRIATURAS_DO_BESTIARIO[chave];
  if (regra && !(regra.so2014 && !em2014)) {
    const ajusta = regra.ajusta || (monstro => monstro);
    return Object.fromEntries(
      Object.entries(regra.op(Math.max(regra.nv, circulo), em2014)).map(([rotulo, { id, molde, quantos }]) => [
        rotulo,
        { quantos, doLivro: () => ajusta(molde ? molde() : clone(doBestiario(id)()), { md: st.md }) }
      ])
    );
  }
  const espirito = invocacaoChave(chave);
  const formas = espirito && MAGIAS_DE_INVOCAR[espirito].formas;
  if (!formas || (em2014 && MAGIAS_DE_INVOCAR[espirito].so2024)) return null;
  return Object.fromEntries(
    Object.keys(formas).map(forma => [forma, { quantos: 1, doLivro: () => monstroInvocado(espirito, forma, circulo, { atk: st.atk, dc: st.dc }) }])
  );
}
let invocacaoAberta = null; // a escolha aberta na janela: { token, opcoes, marcas }
/* true = a magia chama criaturas (chamada por magiaComRegraPropria, 163) */
function criaturasDaMagiaDoMonstro({ token, x, st, magiaDoLivro }) {
  const opcoes = opcoesDaMagiaDeInvocar(x.n, x.lv, regraDe(token) === '2014', st);
  if (!opcoes) return false;
  invocacaoAberta = { token, opcoes, marcas: magiaDoLivro && magiaDoLivro.conc ? { invMag: x.n } : {} };
  const rotulos = Object.keys(opcoes);
  if (rotulos.length === 1) escolheInvocacao(rotulos[0]);
  else
    abreJanela(
      `<h3>✨ ${esc(x.n)}</h3><p>O que ${esc(infoDoToken(token).nome)} chama?</p><div class="chips">` +
        rotulos
          .map(rotulo => {
            const { quantos } = opcoes[rotulo];
            return `<button class="chip" data-a="moninvoca" data-v="${esc(rotulo)}">${esc(rotulo)}${quantos > 1 && !/^\d/.test(rotulo) ? ' × ' + quantos : ''}</button>`;
          })
          .join('') +
        '</div>'
    );
  return true;
}
function escolheInvocacao(rotulo) {
  const { token, opcoes, marcas } = invocacaoAberta || {};
  const escolha = opcoes && opcoes[rotulo];
  invocacaoAberta = null;
  if (!escolha) return;
  const { nome } = escolha.doLivro();
  chamaCriaturas(token, { ...escolha, nome }, marcas);
}

/* ---- quando somem: a concentração acabou, ou caiu quem mantinha. Roda no app do mestre, junto de zonaVigia ---- */
function vigiaCriaturasChamadas() {
  if (!SESSAO || !SESSAO.souMestre || !MAPA.toks) return;
  const somem = [...MAPA.toks.values()].filter(({ dados: d }) => {
    const dono = d && d.invMon && MAPA.toks.get(d.invSrc);
    if (!dono || Date.now() - (+d.ts || 0) < 3000) return false;
    const { cond = [], concMag, hp, max } = dono.dados || {};
    const perdeuAMagia = d.invMag && (!cond.includes('concentrando') || concMag !== d.invMag || +d.hp <= 0);
    return perdeuAMagia || (d.invVida && +max > 0 && +hp <= 0);
  });
  if (!somem.length) return;
  tokenApagar(somem.map(t => t.id));
  avisaNaMesa('✨ ' + somem.map(t => nomeVisto(t)).join(', ') + (somem.length > 1 ? ' desapareceram.' : ' desapareceu.'));
}

/* ---- a criatura que se divide ---- */
const TAMANHO_DEPOIS_DE_DIVIDIR = { Grande: 'Médio', Médio: 'Pequeno' };
const podeDividir = token => !!TAMANHO_DEPOIS_DE_DIVIDIR[((token.dados || {}).mon || {}).tam] && +token.dados.hp >= 10;
/* vira duas, um tamanho menor, com metade dos PV cada; a nova age logo depois */
async function divideCriatura(token) {
  if (!podeDividir(token)) return avisaNaMesa(infoDoToken(token).nome + ' só se divide enquanto for Grande ou Médio e tiver 10 PV ou mais.');
  const { mon, hp } = token.dados;
  const metade = Math.floor(+hp / 2);
  const menor = { ...clone(mon), tam: TAMANHO_DEPOIS_DE_DIVIDIR[mon.tam] };
  const tam = TAMANHO_EM_QUADRADOS[menor.tam] || 1;
  await salvaDadosDoToken(token, { mon: menor, hp: metade, max: metade });
  await gravaColunasDoToken(token.id, { tam });
  token.tam = tam;
  const antes = new Set(MAPA.toks.keys());
  const { lado } = token.dados;
  await poeVariasCriaturas(token, { ...menor, pv: metade }, 1, ' (parte)', { pub: false, ...(lado ? { lado } : {}) }, { oculto: !!token.oculto });
  await entraDepoisDe(
    token,
    [...MAPA.toks.keys()].filter(id => !antes.has(id))
  );
  desenhaMapaTokens();
  mostraRolagem({ label: infoDoToken(token).nome, total: '✂', det: `Dividiu-se em duas criaturas de tamanho ${menor.tam}, com ${metade} PV cada.` });
}
/* o gatilho: dano Elétrico ou Cortante (mesmo imune), ou cair à metade dos PV. Chamada por danoNoToken (130) */
function ofereceDivisao(token, antes, depois, tipo) {
  const { mon, max } = token.dados || {};
  if (!mon || !SESSAO.souMestre || !(mon.re || []).some(ehDivisao) || !podeDividir(token)) return;
  const metade = +max / 2;
  const gatilho = tiposDe(tipo).some(t => t === 'elétrico' || t === 'cortante') || (antes > metade && depois <= metade);
  if (!gatilho || (economiaLigada(token) && economiaDe(token).re) || $('#modalroot').children.length) return;
  abreJanela(
    `<h3>✂ ${esc(infoDoToken(token).nome)} pode se dividir</h3><p>Vira duas criaturas menores, com ${Math.floor(depois / 2)} PV cada. Gasta a reação.</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Agora não</button>` +
      `<button class="btn pri" data-a="mondivide" data-id="${esc(token.id)}">Dividir</button></div>`
  );
}
Object.assign(act, {
  monchama(botao) {
    const token = tokenDoMonstro(botao.dataset.id);
    if (token) chamaPelaAcao(token, botao.dataset.g, +botao.dataset.i);
  },
  moninvoca(botao) {
    fechaJanela();
    escolheInvocacao(botao.dataset.v);
  },
  mondivide(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    fechaJanela();
    if (!token) return;
    if (economiaLigada(token)) gravaEconomia(token, { re: 1 });
    divideCriatura(token);
  }
});
