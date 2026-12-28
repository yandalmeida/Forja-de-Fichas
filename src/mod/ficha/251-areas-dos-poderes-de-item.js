/* ================= ÁREA DOS PODERES DE ITEM =================
   Poder de item que pede salvaguarda numa área (cone da Arma da Fúria do Dragão, Trombeta do Estrondo...) abre a mira do mapa, como o
   sopro do draconato: quem estiver dentro fica marcado e o poder segue. Antes só valia para quem já estivesse marcado.
   A tabela é pela chave do item no catálogo, e não pelo poder, para valer também nas fichas que guardam o poder antigo. */
const coneDe = metros => ({ f: 'cone', m: metros, lab: 'Cone de ' + metrosPorExtenso(metros) });
const linhaDe = (metros, largura) => ({ f: 'linha', m: metros, w: largura, lab: 'Linha de ' + metrosPorExtenso(metros) });
const emVoltaDe = metros => ({ f: 'circ', m: metros, em: 1, lab: 'Emanação de ' + metrosPorExtenso(metros) });
/* "quem você escolher": os aliados ficam de fora */
const inimigosEmVoltaDe = metros => ({ ...emVoltaDe(metros), soInimigos: 1 });
const esferaA = (raio, alcance) => ({ f: 'circ', m: raio, alcance, lab: 'Esfera de ' + metrosPorExtenso(raio) + ' de raio' });
/* cada entrada recebe o poder, para o item em que só um deles tem área */
const AREA_DO_ITEM = {
  furia_dragao_3: () => coneDe(9),
  furia_dragao_4: () => coneDe(18),
  cajado_trovao: poder => (/rel[âa]mpago/i.test(poder.n) ? linhaDe(36, 1.5) : emVoltaDe(18)),
  azagaia_raio: () => linhaDe(36, 1.5),
  maca_terror: () => inimigosEmVoltaDe(9),
  bastao_poderio: poder => (/aterrorizar/i.test(poder.n) ? inimigosEmVoltaDe(9) : null),
  bastao_governo: () => inimigosEmVoltaDe(36),
  manto_cores: () => inimigosEmVoltaDe(9),
  conta_forca: () => esferaA(3, 18),
  trombeta_estrondo: () => coneDe(9),
  flauta_medo: () => inimigosEmVoltaDe(9),
  po_espirro: () => emVoltaDe(9),
  saco_feijoes: () => esferaA(3),
  fz_mangual_tiamat: () => coneDe(27),
  bm_armadura_esporos: () => emVoltaDe(3),
  bm_carta_cometa: () => esferaA(6, 36),
  gr_morteiro_mizzium: () => esferaA(3, 18),
  gr_piroconvergente: () => coneDe(3),
  gr_forjasol: () => esferaA(6, 36),
  au_fole: poder => (/cone/i.test(poder.n) ? coneDe(9) : null),
  au_bastao_sono: () => emVoltaDe(9),
  au_dissuasor: poder => (/aura/i.test(poder.n) ? inimigosEmVoltaDe(9) : null),
  au_varinha_dentes: () => coneDe(9),
  au_p_sopro: () => coneDe(4.5),
  au_armadura_tramontana: () => inimigosEmVoltaDe(6),
  wl_rosa_preta: () => coneDe(6),
  wl_rosa_azul: () => coneDe(6),
  wl_rosa_verde: () => coneDe(6),
  wl_rosa_vermelha: () => coneDe(6),
  wl_rosa_branca: () => coneDe(6),
  ob_gorro_mental: () => coneDe(18),
  es_granada_gnomo: () => esferaA(6, 18),
  ww_coroa_ogro: () => coneDe(6),
  ww_sulfuras: () => esferaA(3)
};
function areaDoPoderDoItem(item, poder) {
  const daTabela = AREA_DO_ITEM[semPrefixo((item || {}).mk || (item || {}).k || '')];
  return daTabela ? daTabela(poder) : null;
}
/* antes de gastar o uso (usaPoder, 10-nucleo/050): abre a mira da área ou confere se há alvo marcado */
function escolheAlvosDoPoder(id) {
  const dono = poderesDosItens(fichaAberta()).find(({ p: poder }) => poder.id === id);
  const eu = tokenDaFichaAberta();
  if (!dono || !eu) return;
  const nome = dono.p.n || dono.nome;
  const segue = () => usaPoder(id, 'mirado');
  const area = areaDoPoderDoItem(dono.x, dono.p);
  if (area && miraParaMarcar(nome, area, segue)) return;
  if (!marcadosSemMim(eu).length) return mostraAviso(nome + ': marque (🎯) os alvos antes. Nada foi gasto.');
  segue();
}

/* ================= DANO EM VOLTA NO FIM DO SEU TURNO =================
   Brilho Interior (aasimar de 2024) e Consumo Radiante (aasimar flagelo): saem sozinhos quando a sua vez acaba (iniciativaAnuncia,
   mod/mesa/040), no aparelho do dono. Fora da iniciativa continuam no botão (40-ficha/208). */
const DANO_NO_FIM_DO_TURNO = {
  brilho: (ficha, eu) => ficha.revelacao === 'brilho' && !!(ficha.dmgX || {}).revelacao && perto3m(eu).length > 0,
  consumo: ficha => ehDaEspecie(ficha, 'aasimar_flagelo') && !!(ficha.dmgX || {}).aasimar
};
function danoNoFimDoMeuTurno(idDaEntrada) {
  const eu = SESSAO && !SESSAO.souMestre && meuTokenNaCena();
  const ficha = eu && minhaFicha();
  const entrada = idDaEntrada && OBJETOS_DA_MESA.m.get(idDaEntrada);
  if (!ficha || ehCpr(ficha) || !entrada || !(entrada.dados.u === usuarioLogado.id || entrada.dados.tok === eu.id)) return;
  const situacao = { ficha, eu, contas: calcula(ficha) };
  for (const [passo, vale] of Object.entries(DANO_NO_FIM_DO_TURNO)) if (vale(ficha, eu)) PASSOS_DOS_LIVROS[passo].faz(situacao);
}
/* exported escolheAlvosDoPoder, danoNoFimDoMeuTurno */
