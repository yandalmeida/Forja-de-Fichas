/* ---------- Varinhas e cajados: as magias deles entram na lista de magias e gastam cargas do item ----------
   Cada item conhecido (chave do catálogo em f.itens[].k) lista [magia, cargas por uso, CD fixa (0 = a sua)].
   magiasDosItens(f) põe na ficha uma magia por linha, com def.carga = nome do item e def.custo = cargas por uso,
   e tira as de itens que saíram do inventário. O menu de conjurar já mostra "Usar carga" (castMenu, 160-magias). */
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
  ]
};
function magiasDosItens(f) {
  if (!f || !Array.isArray(f.magias) || !Array.isArray(f.itens) || typeof MG === 'undefined') return;
  const devem = [];
  for (const item of f.itens) {
    for (const [nome, custo, cd] of MAGIAS_DE_ITEM[item.k] || []) {
      const def = MG.porNome[nome.toLowerCase()];
      if (def) devem.push({ nome, nv: +def.nv || 0, item: item.n, custo, cd });
    }
  }
  const chave = m => m.nome + '|' + m.item;
  const querem = new Set(devem.map(chave));
  // tira as que vieram de item e não valem mais (o item saiu)
  f.magias = f.magias.filter(m => m.tag !== 'item' || !m.def || querem.has(m.nome + '|' + m.def.carga));
  const tem = new Set(f.magias.filter(m => m.tag === 'item' && m.def).map(m => m.nome + '|' + m.def.carga));
  for (const x of devem) {
    if (tem.has(chave(x))) continue;
    f.magias.push({ nome: x.nome, nv: x.nv, prep: true, tag: 'item', def: { carga: x.item, custo: x.custo, ...(x.cd ? { cd: x.cd } : {}) } });
  }
}
/* cargas que um uso gasta */
const custoDaCarga = sp => Math.max(1, +((sp && sp.def) || {}).custo || 1);
/* exported magiasDosItens, custoDaCarga */
