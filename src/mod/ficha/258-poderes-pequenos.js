/* ================= PODERES PEQUENOS QUE FALTAVAM: o que os botões de 40-ficha/258 fazem ================= */

/* ---- Infusão de Luz (Portador da Luz 15º): dano radiante de magia devolve a reserva da Cura pelas Mãos ---- */
/* quanto deste dano é radiante, depois das defesas de quem sofreu */
function radianteQueEntrou(token, tipo, dano) {
  const { p: partes, s: deMagia } = leTipoDeDano(tipo);
  const radiante = partes.find(([nome]) => nome === 'radiante');
  if (!token || !radiante || !deMagia) return 0;
  const total = partes.reduce((soma, [, valor]) => soma + valor, 0) || 1;
  return danoDepoisDasDefesas(defesasDoToken(token), 'radiante;ms', Math.round((dano * radiante[1]) / total)).v;
}
function recuperaMaos(valor) {
  const gasto = +((fichaAberta() || {}).res || {}).maos || 0;
  const volta = Math.min(gasto, valor);
  if (!volta) return 0;
  mudaFicha(ficha => (ficha.res = { ...ficha.res, maos: gasto - volta }));
  avisaNaMesa('✋ Infusão de Luz: a Cura pelas Mãos recupera ' + volta + ' PV.');
  return volta;
}
/* golpes: [{ id, tipo, valor }], aplicados por mim (aplicadano, mod/nucleo/900, e svdano, mod/mesa/903) */
function infusaoDeLuz(golpes, src) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || (src && src !== eu.id) || !temInfusaoDeLuz(fichaAberta())) return;
  const total = golpes.reduce((soma, { id, tipo, valor }) => soma + radianteQueEntrou(MAPA.toks.get(id), tipo, valor), 0);
  if (total) recuperaMaos(total);
}

/* ---- Poder sem Limites (Lâmina Elemental 18º): '+fogo' depois do "!" faz os dados de fogo darem o máximo (rolaPartes, 20-mesa/120) ---- */
function poderSemLimites(pendente) {
  const ficha = pendente.atq && fichaAberta();
  const elemento = ficha && ficha.semLimites && ficha.elemEspirito;
  const temElemento = elemento && (pendente.partes || partesDoDano(pendente.expr, pendente.tipo)).some(([, tipo]) => tiposDe(tipo)[0] === elemento);
  if (!temElemento) return;
  const marcas = pendente.fl || '';
  pendente.fl = marcas + (marcas.includes('!') ? ',' : '!') + '+' + elemento;
  pendente.label += ' · Poder sem Limites';
  mudaFicha(aberta => delete aberta.semLimites);
}

/* ---- Transmutação Fortalecida (Transmutador 6º), ao conjurar (conjuraMagia, 161) ---- */
function circuloDaTransmutacao({ ficha, modo, d: doLivro, lv: nivel, deNovo }) {
  if (!ficha.transmutaMais || deNovo || !doLivro || !comEspaco(modo) || +nivel >= 9) return nivel;
  if (!/^transmuta/i.test(doLivro.esc || '') || doLivro.kind === 'ATQ' || ATRIBUTO_DA_SIGLA[doLivro.kind]) return nivel;
  delete ficha.transmutaMais; // conjuraMagia salva a ficha
  return +nivel + 1;
}

/* ---- Avatar da Velocidade (Místico Avatar 14º): aliados a 9 m usam Disparada como ação bônus (caRapida, mod/mesa/060) ---- */
const avatarDaVelocidadePerto = token =>
  [...MAPA.toks.values()].some(outro => {
    if (outro.id === token.id || opostos(outro, token) || semVida(outro)) return false;
    const { f: ficha } = infoDoToken(outro);
    return !!ficha && !ehCpr(ficha) && oficial('mistico', 'mi_avatar', 14)(ficha) && metrosEntre(outro, token) <= 9.1;
  });

/* os dois descansos (descansoDosNovosOficiais, 248) */
function descansoDosPoderesPequenos(ficha) {
  delete ficha.cdSombria;
}

Object.assign(PASSOS_DOS_LIVROS, {
  infusaoluz: {
    eco: '',
    numero: 'Quanto dano radiante a sua magia causou?',
    faz: ({ escolha }) => {
      if (!recuperaMaos(+escolha)) mostraAviso('A Cura pelas Mãos já está cheia.');
    }
  },
  semlimites: {
    eco: '',
    impede: ({ ficha }) => (ficha.elemEspirito ? '' : 'escolha antes o elemento do espírito.'),
    faz: () => mudaFicha(ficha => (ficha.semLimites = 1))
  },
  sopromeu: { ...PASSOS_DOS_LIVROS.soprodragao, eco: 'ac' },
  transmutamais: { eco: '', faz: () => mudaFicha(ficha => (ficha.transmutaMais = 1)) },
  consombria: {
    eco: '',
    faz({ ficha, contas }) {
      const cd = cdDaConstituicaoSombria(ficha);
      const d20 = sorteiaFace(20);
      const total = d20 + contas.sv.con;
      const det = `d20[${d20}] ${comSinal(contas.sv.con)} contra CD ${cd}: ` + (total >= cd ? 'o seu máximo de PV não diminui.' : 'o máximo de PV diminui.');
      mudaFicha(aberta => (aberta.cdSombria = (+aberta.cdSombria || 0) + 1));
      mostraRolagem({ label: 'Constituição Sombria', total, det, nat: d20 });
    }
  },
  cambaleante: {
    eco: '',
    mesa: true,
    impede({ eu }) {
      const { bo, esq } = economiaDe(eu);
      return !bo ? 'use antes outra ação bônus neste turno.' : esq ? 'você já está esquivando.' : '';
    },
    faz({ eu, ficha }) {
      gravaEconomia(eu, { esq: 1, des: 1 });
      focoElevado(ficha, eu, 'paci'); // 243
      avisaNaMesa('🍺 Monge Cambaleante: ' + esc(nomeVisto(eu)) + ' está esquivando e desengajado.');
    }
  },
  palavraseco: {
    eco: '',
    mesa: true,
    numero: 'Quantos PV máximos tem o seu espírito?',
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length ? '' : 'marque (🎯) os aliados a até 18 m que vão dividir a cura.'),
    faz({ eu, escolha }) {
      const aliados = aliadosMarcados(eu, 18);
      const parte = Math.floor(+escolha / aliados.length);
      const sobra = +escolha % aliados.length;
      aliados.forEach((token, i) => aplicaDanoDe(eu.id, token.id, parte + (i < sobra ? 1 : 0), '', 'Palavras Ecoadas', true));
    }
  }
});
