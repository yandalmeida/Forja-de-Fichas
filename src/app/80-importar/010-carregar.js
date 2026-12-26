/* ================= IMPORTAR FICHA (PDF ou texto) =================
   O leitor de PDF de D&D fica no módulo src/mod/importar/ e só é baixado quando alguém escolhe um PDF.
   O de Cyberpunk (cpPdfAbre, em 90-cyberpunk) usa as mesmas funções de leitura do módulo. */
/* arquivo de outro site? Hoje, a ficha do sw5e.com (módulo importar-sw5e). true = alguém já está cuidando dele */
function importaDeOutroSite(texto) {
  let arquivo = null;
  try {
    arquivo = JSON.parse(texto);
  } catch (e) {
    return false;
  }
  if (!arquivo || !arquivo.baseAbilityScores || !arquivo.species || !Array.isArray(arquivo.classes)) return false;
  modulo('importar-sw5e').then(
    M => M.abreArquivoDoSw5e(arquivo),
    () => mostraRolagem({ label: 'Importar ficha', total: '✗', det: 'Não consegui carregar o leitor. Confira a internet e tente de novo.' })
  );
  return true;
}
document.addEventListener('change', e => {
  if (e.target.id !== 'impf') return;
  const fl = e.target.files[0];
  if (!fl) return;
  if (/\.pdf$/i.test(fl.name) || fl.type === 'application/pdf') {
    // SW5e ainda não lê PDF: antes criava uma ficha de D&D e trocava de modo sem avisar
    if (!sistemaAtual().pdf)
      return mostraRolagem({
        label: 'Importar PDF',
        total: '—',
        det: 'Ler PDF ainda não funciona para fichas de SW5e. Use um arquivo .json, da Forja ou do sw5e.com.'
      });
    if (modoDoSite() === 'cpr') cpPdfAbre(fl);
    else
      modulo('importar').then(
        M => M.pdfAbre(fl),
        () => mostraRolagem({ label: 'Importar PDF', total: '✗', det: 'Não consegui carregar o leitor de PDF. Confira a internet e tente de novo.' })
      );
  } else
    fl.text().then(t => {
      if (importaDeOutroSite(t)) return;
      const i = $('#imp');
      if (i) i.value = t;
    });
});
aoIniciar(() => emSegundoPlano(dadosInicio, location.hash.startsWith('#sessao') ? 0 : 600, forJogador));
aplicaPerfil();
