/* ================= MÓDULOS =================
   Código novo (ou migrado) com import/export fica em src/mod/<nome>/ e vira um módulo de JavaScript de verdade:
   os nomes de dentro não vazam para o resto do site, e só é baixado quando alguém precisa.
   modulo('importar') devolve uma promessa com o que o módulo exporta (export {...}); chamar de novo reaproveita.
   O mapa de módulos (o script type=importmap da página, escrito pelo montador e pelo construir.js) diz onde está cada arquivo,
   e também permite que um módulo use outro com  import {x} from 'mod/outro'.
   Um módulo enxerga os nomes globais do site (act, fichas, calc...), mas o código antigo só alcança o módulo por modulo(). */
const modulosPedidos = {};
function modulo(nome) {
  return (
    modulosPedidos[nome] ||
    (modulosPedidos[nome] = import('mod/' + nome).catch(e => {
      delete modulosPedidos[nome];
      throw e;
    }))
  );
}
