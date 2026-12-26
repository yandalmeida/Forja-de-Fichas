/* ---------- Chefes na mesa: troca de fase e covil ----------
   O formato das fases está em 50-oficina/085. No token, dados.mon só guarda as ações que já valem; as das próximas fases ficam em
   dados.mon.guarda e entram quando a fase vira, para os botões do painel nunca oferecerem o que ainda não existe. dados.fase = quantas já viraram. */
const GRUPOS_DE_ACAO = ['tr', 'ac', 'bo', 're', 'le'];
function guardaAcoesDasFases(monstro) {
  if (!(monstro.fases || []).length) return monstro;
  monstro.guarda = [];
  // as imagens não vão com o token (dados.mon viaja inteiro a cada mudança): ao virar, vêm da criação na Oficina (imagemNovaDoToken)
  monstro.fases = monstro.fases.map(({ img, ...fase }) => (img ? { ...fase, temImg: 1 } : fase));
  GRUPOS_DE_ACAO.forEach(grupo => {
    const todas = monstro[grupo] || [];
    todas.filter(faseDaAcao).forEach(acao => monstro.guarda.push({ g: grupo, a: acao }));
    monstro[grupo] = todas.filter(acao => !faseDaAcao(acao));
  });
  return monstro;
}
const fasesDoToken = token => (((token.dados || {}).mon || {}).fases || []).filter(fase => fase.n);

/* a próxima fase que vira com estes PV: a primeira ainda não usada cujo gatilho aconteceu. -1 = nenhuma */
function faseQueVira(token, hp) {
  const dados = token.dados || {};
  const jaViraram = +dados.fase || 0;
  return fasesDoToken(token).findIndex((fase, i) => {
    if (i < jaViraram) return false;
    const quando = fase.quando || 'zero';
    return (quando === 'zero' && hp <= 0) || (quando === 'metade' && hp > 0 && hp <= (+dados.max || 0) / 2);
  });
}

/* as ações que valem na fase nova; os usos já gastos (dados.mu) acompanham cada ação para o lugar novo dela */
function acoesDaFase(monstro, usos, numero) {
  const novo = { ...monstro };
  const mudou = {};
  GRUPOS_DE_ACAO.forEach(grupo => {
    const antes = monstro[grupo] || [];
    const ficam = antes.filter(acao => !acaoSoNaFase(acao));
    const entram = (monstro.guarda || [])
      .filter(x => x.g === grupo && (acaoSoNaFase(x.a) ? faseDaAcao(x.a) === numero : faseDaAcao(x.a) <= numero))
      .map(x => x.a);
    ficam.forEach((acao, i) => (mudou[grupo + '.' + antes.indexOf(acao)] = grupo + '.' + i));
    novo[grupo] = [...ficam, ...entram];
  });
  novo.guarda = (monstro.guarda || []).filter(x => faseDaAcao(x.a) > numero);
  const leva = gastos => Object.fromEntries(Object.entries(gastos || {}).filter(([chave]) => mudou[chave]).map(([chave, v]) => [mudou[chave], v])); // prettier-ignore
  return { mon: novo, mu: { ...usos, rec: leva(usos.rec), dia: leva(usos.dia), leu: undefined } };
}
const pvDaFase = (fase, dados) => {
  const texto = String(fase.pv || '').trim();
  const atual = Math.max(1, +dados.hp || 0);
  if (!texto) return { hp: atual };
  if (texto.startsWith('+')) return { hp: Math.min(+dados.max || 9999, (+dados.hp || 0) + (parseInt(texto.slice(1), 10) || 0)) };
  const pv = Math.max(1, parseInt(texto, 10) || 1);
  return { hp: pv, max: pv }; // o máximo acompanha: "metade dos PV" e a barra passam a contar desta fase
};
const juntaTipos = (velhos, novos) => [velhos, novos].filter(Boolean).join(', ');

async function viraFase(token, indice) {
  const vivo = MAPA.toks.get(token.id) || token;
  const dados = vivo.dados || {};
  const fase = fasesDoToken(vivo)[indice];
  if (!fase) return;
  const { mon, mu } = acoesDaFase(dados.mon, usosDoToken(vivo), indice + 1);
  if (fase.desl) mon.desl = fase.desl;
  if (fase.tam) mon.tam = fase.tam;
  if (fase.ca) mon.ca = +fase.ca;
  mon.res = juntaTipos(mon.res, fase.res);
  mon.imu = juntaTipos(mon.imu, fase.imu);
  if (fase.rl) mu.rl = 0;
  const efeitos = fase.limpa ? [] : efeitosDoToken(vivo);
  const maisDano = fase.dm ? [{ id: 'ef' + uid(), n: fase.n, cond: [], src: vivo.id, dm: '+' + fase.dm, ts: Date.now() }] : [];
  salvaDadosDoToken(vivo, {
    ...pvDaFase(fase, dados),
    ...(fase.ca ? { ca: +fase.ca } : {}),
    ...(fase.limpa ? { cond: [] } : {}),
    efs: [...efeitos, ...maisDano],
    mon,
    mu,
    fase: indice + 1
  });
  const imagem = imagemNovaDoToken(dados.mon, fase, indice);
  if (imagem) trocaImagemDoToken(vivo, imagem);
  anunciaFase(vivo, fase, indice);
  if (fase.tam && TAMANHO_EM_QUADRADOS[fase.tam]) await mudaTamanhoDoToken(vivo, TAMANHO_EM_QUADRADOS[fase.tam]);
}
/* a imagem enviada para a fase mora na criação do mestre; se ela foi apagada ou mudou, vale a arte pronta */
function imagemNovaDoToken(monstro, fase, indice) {
  const naOficina = ((CRIACOES[monstro.id] || {}).fases || []).filter(x => x.n);
  const original = naOficina.find(x => x.n === fase.n && x.img) || naOficina[indice] || {};
  if (fase.temImg && !imagemSegura(original.img)) avisaNaMesa('A imagem da fase “' + esc(fase.n) + '” não está mais na sua Oficina.');
  return imagemDaFase({ arte: fase.arte, img: fase.temImg ? original.img : '' });
}
async function mudaTamanhoDoToken(token, quadrados) {
  token.tam = quadrados;
  encaixaNaGrade(token);
  desenhaMapaTokens();
  await gravaColunasDoToken(token.id, { tam: token.tam, x: token.x, y: token.y });
}
function anunciaFase(token, fase, indice) {
  const rolagem = { label: '👑 ' + infoDoToken(token).nome + ' · fase ' + (indice + 2), total: '👑', det: esc(fase.n + (fase.fala ? ': ' + fase.fala : '')) };
  mostraRolagem({ ...rolagem, mudo: true });
  if (!token.oculto) publicaNaMesa(rolagem);
  try {
    mostraEfeitoVisual({ k: 'cura', x: token.x, y: token.y, r: tamanhoDaCelula() * (+token.tam || 1) * 1.2, c: 'fogo' });
  } catch (e) {}
}
/* feridas que uma cura fecha (efeito.fch); chamada por quem cuida do token, depois da cura (danoAplica, mod/mesa/130) */
function fechaFeridas(token) {
  const feridas = efeitosDoToken(MAPA.toks.get(token.id) || token).filter(efeito => efeito.fch);
  if (!feridas.length) return;
  tiraEfeito(
    token.id,
    feridas.map(efeito => efeito.id)
  );
  avisaNaMesa('✨ ' + esc(infoDoToken(token).nome) + ': a cura fechou ' + esc(feridas.map(efeito => efeito.n).join(', ')) + '.');
}

/* ---- botões do chefe na ficha aberta pelo mapa (mpmonver, mod/mesa/901) ---- */
function chefeNaMesaHTML(token) {
  const fases = fasesDoToken(token);
  const viradas = +(token.dados || {}).fase || 0;
  const covil = String(((token.dados || {}).mon || {}).covil || '').trim();
  if (!SESSAO.souMestre || (!fases.length && !covil)) return '';
  const proxima = fases[viradas];
  return (
    `<div class="card" style="margin:0 0 10px;padding:10px"><b>👑 Chefe</b>` +
    (fases.length ? ` <span class="mute">fase ${viradas + 1} de ${fases.length + 1}</span>` : '') +
    `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">` +
    (proxima ? `<button class="btn sm" data-a="chefefasevira" data-v="${esc(token.id)}">Virar agora: ${esc(proxima.n)}</button>` : '') +
    (covil ? `<button class="btn sm" data-a="chefecovil" data-v="${esc(token.id)}">🏰 Pôr o covil na iniciativa</button>` : '') +
    `</div></div>`
  );
}
/* "Nome: o que faz", uma por linha (covok, mod/mesa/902, e o covil do chefe) */
const leAcoesDeCovil = texto =>
  String(texto || '')
    .split('\n')
    .map(linha => linha.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map(linha => {
      const i = linha.indexOf(':');
      return i > 0 && i < 60 ? { n: linha.slice(0, i).trim(), t: linha.slice(i + 1).trim() } : { n: linha.slice(0, 60), t: linha.slice(60) };
    });
/* Ação de covil na mesa: a salvaguarda, o dano, a condição e a área saem do texto, como nas ações do monstro.
   "Terreno Difícil" e "Escuridão" com uma área viram zona no mapa, que sai quando o covil age de novo. true = o app já resolveu */
function resolveAcaoDeCovil({ n, t }) {
  apagaObjetos(
    zonas()
      .filter(({ dados }) => dados.z.covil)
      .map(objeto => objeto.id)
  );
  const chama = leInvocacao({ n: '', t }); // reforços: aparecem em volta do dono do covil (mod/mesa/167)
  const dono = chama && [...MAPA.toks.values()].find(token => ((token.dados || {}).mon || {}).covil && +token.dados.hp > 0);
  if (chama && !dono) {
    avisaNaMesa('Os reforços aparecem em volta do dono do covil, e ele não está no mapa.');
    return false;
  }
  if (chama) {
    chamaCriaturas(dono, chama);
    return true;
  }
  const pedida = /[Ss]alvaguarda de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma):? CD (\d+)/.exec(t);
  if (pedida) {
    const dano = danoDoTexto(t) || { expr: '', tipo: '' };
    const acao = { n, t, atk: '', sv: ATRIBUTO_NO_TEXTO[pedida[1]], cd: +pedida[2], dano: dano.expr, td: dano.tipo };
    monstrosMostrados.covil = { ...monstroVazio(), id: 'covil', nome: 'Covil', ac: [acao] };
    act.monsv_({ dataset: { id: 'covil', g: 'ac', i: '0' } });
    return true;
  }
  const escurece = /Escuridão|Obscurecid/.test(t);
  const area = (escurece || /Terreno Difícil/.test(t)) && areaDe(t, '');
  if (!area) return false;
  // rest 2: se o covil não agir na rodada seguinte, a zona acaba sozinha
  const zona = { n: (escurece ? 'Escuridão · ' : '') + n, src: null, anc: null, tr: [], covil: 1, rest: 2, q: 'ini', ...(escurece ? {} : { dif: 1 }) };
  return comecaArea({ ...area, em: 0, nome: 'Covil · ' + n, z: zona, livre: 1 });
}
async function poeCovilNaIniciativa(lista) {
  const covil = objetoDoCovil();
  if (await gravaObjeto({ id: 'cov-' + SESSAO.id, tipo: 'cov', oculto: true, dados: { ...((covil || {}).dados || {}), L: lista } }))
    if (!entradasDaIniciativa().some(e => e.id === idDoCovil()))
      await gravaObjeto({ id: idDoCovil(), tipo: 'ie', dados: { n: 'Covil', v: 20, d: -99, tok: null } });
  desenhaIniciativa();
}
Object.assign(act, {
  chefefasevira(botao) {
    const token = MAPA.toks.get(botao.dataset.v);
    if (!token || !SESSAO.souMestre) return;
    fechaJanela();
    viraFase(token, +(token.dados || {}).fase || 0);
  },
  chefecovil(botao) {
    const token = MAPA.toks.get(botao.dataset.v);
    if (!token || !SESSAO.souMestre) return;
    fechaJanela();
    poeCovilNaIniciativa(leAcoesDeCovil(token.dados.mon.covil));
    mostraRolagem({ label: 'Covil', total: '🏰', det: 'As ações de covil entram na iniciativa 20.', mudo: true });
  }
});
