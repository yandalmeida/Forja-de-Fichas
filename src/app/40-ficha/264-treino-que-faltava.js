/* ================= TREINO COM ARMAS E ARMADURAS QUE SÓ ESTAVA NO TEXTO =================
   Subclasses, espécies, talentos de 2014 e classes de fãs que dão treino (treinoDe, 10-nucleo/080): [armas, armaduras], com as letras de TREINO.
   Quem dá armas "à escolha" (Mestre de Armas de 2014, Lâmina Cantante de 2014, Feitiçaria da Espada) fica com o "+ Arma específica" do cartão. */
/* marciais corpo a corpo que não são pesadas nem de duas mãos */
const MARCIAIS_DE_UMA_MAO =
  'Chicote,Cimitarra,Espada curta,Espada longa,Maça estrela,Machado de batalha,Mangual,Martelo de guerra,Picareta de guerra,Rapieira,Tridente';
/* a chave leva o livro ("na_terra"); a edição de 2014 usa o mesmo nome com 14 ("na14_terra") */
const TREINO_DAS_SUBCLASSES = {
  academico: { sc_tatico: ['m', 'm,e'] },
  adepto: { tb_cruzado: ['', 'm,p,e'], tb_lamina: ['', 'm,p,e'] },
  bardo: { xge_espadas: ['Cimitarra', 'm'] },
  clerigo: {
    dmo_morte: ['m', ''],
    na_criacao: ['', 'p'],
    na_terra: ['', 'p'],
    psa_forca: ['', 'p'],
    psa_solidariedade: ['', 'p'],
    tdr_sangue: ['m', '']
  },
  cozinheiro: { cz_mestrecuca: ['m', ''] },
  druida: { na_infestacao: ['', 'p'] },
  mago: { fr24_cantante24: [MARCIAIS_DE_UMA_MAO, ''] },
  mistico: { mi_avatar: ['', 'm,e'], mi_lamina: ['m', 'm'] },
  ninja: { nj_lobo: ['m', 'l'] },
  xama: { xm_vinganca: ['m', ''] }
};
/* traços de 2014; Khenra e Giff são iguais nas duas edições */
const TREINO_DAS_ESPECIES = {
  duergar: ['Machado de batalha,Machadinha,Martelo leve,Martelo de guerra', ''],
  elfo_marinho: ['Lança,Tridente,Besta leve,Rede', ''],
  githyanki: ['Espada curta,Espada longa,Espada grande', 'l,m'],
  hobgoblin: ['', 'l']
};
const TREINO_NAS_DUAS_EDICOES = { khenra: ['Lança,Azagaia', ''], giff: ['Mosquete,Pistola', ''] };

['2014', '2024'].forEach(edicao => {
  const { sub: daEdicao } = TREINO[edicao];
  for (const classe in TREINO_DAS_SUBCLASSES) {
    const novas = Object.entries(TREINO_DAS_SUBCLASSES[classe]).flatMap(([chave, treino]) => [
      [chave, treino],
      [chave.replace('_', '14_'), treino]
    ]);
    daEdicao[classe] = { ...daEdicao[classe], ...Object.fromEntries(novas) };
  }
  // Caçador de Sangue: o livro dá o mesmo treino do patrulheiro
  TREINO[edicao].base.cacador = ['s,m', 'l,m,e'];
  TREINO[edicao].multi.cacador = ['s,m', 'l,m,e'];
  TREINO[edicao].esp = { ...TREINO[edicao].esp, ...TREINO_NAS_DUAS_EDICOES, ...(edicao === '2014' ? TREINO_DAS_ESPECIES : {}) };
});
Object.assign(TREINO_DE_ARMADURA, { leve14: ['', 'l'], moderado14: ['', 'm,e'], blindado14: ['', 'p'] });
