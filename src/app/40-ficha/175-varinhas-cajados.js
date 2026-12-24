/* ---------- Varinhas e cajados: as magias deles entram na lista de magias e gastam cargas do item ----------
   Cada item conhecido (chave do catálogo em f.itens[].k) lista [magia, cargas por uso, CD fixa (0 = a sua)].
   magiasDosItens(f) põe na ficha uma magia por linha, com def.carga = nome do item e def.custo = cargas por uso,
   e tira as de itens que saíram do inventário. O menu de conjurar já mostra "Usar carga" (menuDeConjurar, 160-magias). */
const MAGIAS_DE_ITEM = {
  m_varinha_mm: [['Mísseis Mágicos', 1, 0]],
  m_varinha_teia: [['Teia', 1, 15]],
  m_varinha_bolas: [['Bola de Fogo', 1, 15]],
  m_varinha_relampago: [['Relâmpago', 1, 15]],
  m_varinha_detectar: [['Detectar Magia', 1, 0]],
  m_cajado_cura: [
    ['Curar Ferimentos', 1, 0],
    ['Restauração Menor', 2, 0],
    ['Curar Ferimentos em Massa', 5, 0]
  ],
  m_cajado_fogo: [
    ['Mãos Flamejantes', 1, 0],
    ['Bola de Fogo', 3, 0],
    ['Muralha de Fogo', 4, 0]
  ],
  m_cajado_gelo: [
    ['Névoa Obscurecente', 1, 0],
    ['Cone de Frio', 5, 0],
    ['Tempestade de Gelo', 4, 0],
    ['Muralha de Gelo', 4, 0]
  ],
  m_cajado_encanto: [
    ['Enfeitiçar Pessoa', 1, 0],
    ['Comando', 1, 0],
    ['Compreender Idiomas', 1, 0]
  ],
  /* Cajado do Poder (custo em cargas como no livro: as de círculo alto saem no círculo do livro do item, aqui no círculo base) */
  m_cajado_poder: [
    ['Mísseis Mágicos', 1, 0],
    ['Raio Enfraquecedor', 1, 0],
    ['Levitação', 2, 0],
    ['Bola de Fogo', 5, 0],
    ['Relâmpago', 5, 0],
    ['Cone de Frio', 5, 0],
    ['Imobilizar Monstro', 5, 0],
    ['Muralha de Força', 5, 0],
    ['Globo de Invulnerabilidade', 6, 0]
  ],
  /* Cajado dos Magos: as de custo 0 são à vontade */
  m_cajado_magos: [
    ['Detectar Magia', 0, 0],
    ['Aumentar/Reduzir', 0, 0],
    ['Luz', 0, 0],
    ['Mão Mágica', 0, 0],
    ['Proteção contra o Bem e o Mal', 0, 0],
    ['Arrombar', 2, 0],
    ['Esfera Flamejante', 2, 0],
    ['Invisibilidade', 2, 0],
    ['Teia', 2, 0],
    ['Dissipar Magia', 3, 0],
    ['Tempestade de Gelo', 4, 0],
    ['Muralha de Fogo', 4, 0],
    ['Atravessar Paredes', 5, 0],
    ['Telecinésia', 5, 0],
    ['Bola de Fogo', 7, 0],
    ['Relâmpago', 7, 0],
    ['Conjurar Elemental', 7, 0],
    ['Viagem Planar', 7, 0]
  ],
  /* itens com magia à vontade (0) ou uma vez por dia ('dia') */
  m_botas_levitacao: [['Levitação', 0, 0]],
  m_capa_saltimbanco: [['Porta Dimensional', 'dia', 0]],
  m_elmo_telepatia: [
    ['Detectar Pensamentos', 0, 13],
    ['Sugestão', 'dia', 13]
  ],
  m_chapeu_disfarce: [['Disfarçar-se', 0, 0]],
  m_cajado_bosque: [
    ['Passos sem Rastro', 0, 0],
    ['Amizade Animal', 1, 0],
    ['Falar com Animais', 1, 0],
    ['Pele de Árvore', 2, 0],
    ['Localizar Animais ou Plantas', 2, 0],
    ['Falar com Plantas', 3, 0],
    ['Despertar', 5, 0],
    ['Muralha de Espinhos', 6, 0]
  ]
};
function magiasDosItens(ficha) {
  if (!ficha || !Array.isArray(ficha.magias) || !Array.isArray(ficha.itens) || typeof MAGIAS_DND === 'undefined') return;
  const devem = [];
  for (const item of ficha.itens) {
    for (const [nome, custo, cd] of MAGIAS_DE_ITEM[item.k] || []) {
      const def = MAGIAS_DND.porNome[nome.toLowerCase()];
      // custo 'dia' = uma vez por dia (volta no descanso longo), sem cargas
      if (def) devem.push({ nome, nv: +def.nv || 0, item: item.n, custo: custo === 'dia' ? 0 : custo, cd, dia: custo === 'dia' });
    }
  }
  const chave = m => m.nome + '|' + m.item;
  const querem = new Set(devem.map(chave));
  // tira as que vieram de item e não valem mais (o item saiu)
  ficha.magias = ficha.magias.filter(m => m.tag !== 'item' || !m.def || querem.has(m.nome + '|' + m.def.carga));
  const tem = new Set(ficha.magias.filter(m => m.tag === 'item' && m.def).map(m => m.nome + '|' + m.def.carga));
  for (const x of devem) {
    if (tem.has(chave(x))) continue;
    ficha.magias.push({
      nome: x.nome,
      nv: x.nv,
      prep: true,
      tag: 'item',
      ...(x.dia ? { usos: { max: 1, u: 0, r: 'longo' } } : {}),
      def: { carga: x.item, custo: x.custo, ...(x.cd ? { cd: x.cd } : {}), ...(x.dia ? { dia: 1 } : {}) }
    });
  }
}
/* cargas que um uso gasta */
