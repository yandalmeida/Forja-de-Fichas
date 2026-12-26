/* ---- buscas em inglês: "Wizard", "Sentinel", "Hill Dwarf", "Rage" também acham ----
   Os nomes em inglês do conteúdo ficam em mod/ingles, baixado na primeira busca. Até ele chegar a resposta é vazia (a busca em
   português funciona do mesmo jeito); quando chega, cada busca que pediu (refaz) roda de novo, uma vez só. */
let emInglesDoConteudo = null;
const buscasEsperandoOIngles = new Set();
function nomeEmInglesNaBusca(tipo, chave, refaz) {
  if (emInglesDoConteudo) return emInglesDoConteudo(tipo, chave, true);
  if (!refaz) return '';
  if (!buscasEsperandoOIngles.size)
    modulo('ingles')
      .then(M => {
        emInglesDoConteudo = M.emInglesDe;
        const refazer = [...buscasEsperandoOIngles];
        buscasEsperandoOIngles.clear();
        refazer.forEach(f => f());
      })
      .catch(() => buscasEsperandoOIngles.clear());
  buscasEsperandoOIngles.add(refaz);
  return '';
}
