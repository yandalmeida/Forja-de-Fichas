/* ================= MÓDULOS =================
   Código novo (ou migrado) com import/export fica em src/mod/<nome>/ e vira um módulo de JavaScript de verdade:
   os nomes de dentro não vazam para o resto do site, e só é baixado quando alguém precisa.
   modulo('importar') devolve uma promessa com o que o módulo exporta (export {...}); chamar de novo reaproveita.
   O mapa de módulos (o script type=importmap da página, escrito pelo montador e pelo construir.js) diz onde está cada arquivo,
   e também permite que um módulo use outro com  import {x} from 'mod/outro'.
   Um módulo enxerga os nomes globais do site (act, fichas, calc...), mas o código antigo só alcança o módulo por modulo(). */
const modulosPedidos = {};
/* Módulo grande sai em pedaços (ferramentas/montar.js). Na versão publicada, window.MODULOS_JUNTOS diz os arquivos de cada um: pedir todos
   de uma vez poupa as idas e voltas de descobrir um arquivo dentro do outro. É só um adiantamento: se falhar, o import baixa do mesmo jeito. */
function adiantaPedacos(nome) {
  for (const endereco of (window.MODULOS_JUNTOS || {})[nome] || []) {
    if (document.querySelector(`link[rel=modulepreload][href="${endereco}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.href = endereco;
    document.head.appendChild(link);
  }
}
/* Um módulo usa, ao carregar, nomes de todas as pastas do site. Pedido cedo demais (a tela da TV pede a mesa logo de saída), ele podia rodar
   antes da última pasta e quebrar: o download começa na hora, mas a execução espera o site terminar de carregar. */
const siteCarregado = new Promise(pronto => aoIniciar(pronto));
function modulo(nome) {
  if (!modulosPedidos[nome]) adiantaPedacos(nome);
  return (
    modulosPedidos[nome] ||
    (modulosPedidos[nome] = siteCarregado
      .then(() => import('mod/' + nome))
      .catch(e => {
        delete modulosPedidos[nome];
        // página aberta desde antes de uma publicação: o arquivo desta versão não existe mais no site
        if (typeof verFaltouArquivo === 'function') verFaltouArquivo();
        throw e;
      }))
  );
}
