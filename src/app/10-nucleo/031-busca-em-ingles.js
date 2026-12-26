/* ---- buscas em inglês: "Wizard", "Sentinel", "Hill Dwarf" também acham ----
   Os nomes em inglês de classes, subclasses, espécies, antecedentes e talentos ficam em mod/ingles, baixado na primeira busca.
   Até ele chegar a resposta é vazia (a busca em português funciona do mesmo jeito); quando chega, refaz() repete a busca. */
let emInglesDoConteudo = null;
function nomeEmInglesNaBusca(tipo, chave, refaz) {
  if (emInglesDoConteudo) return emInglesDoConteudo(tipo, chave, true);
  if (refaz)
    modulo('ingles')
      .then(M => {
        emInglesDoConteudo = M.emInglesDe;
        refaz();
      })
      .catch(() => {});
  return '';
}
