/* ================= IMPORTAR FICHA (PDF ou texto) =================
   O leitor de PDF de D&D fica no módulo src/mod/importar/ e só é baixado quando alguém escolhe um PDF.
   O de Cyberpunk (cpPdfAbre, em 90-cyberpunk) usa as mesmas funções de leitura do módulo. */
document.addEventListener('change', e => {
  if (e.target.id !== 'impf') return;
  const fl = e.target.files[0];
  if (!fl) return;
  if (/\.pdf$/i.test(fl.name) || fl.type === 'application/pdf') {
    if (modoSis() === 'cpr') cpPdfAbre(fl);
    else
      modulo('importar').then(
        M => M.pdfAbre(fl),
        () => show({ label: 'Importar PDF', total: '✗', det: 'Não consegui carregar o leitor de PDF. Confira a internet e tente de novo.' })
      );
  } else
    fl.text().then(t => {
      const i = $('#imp');
      if (i) i.value = t;
    });
});
aoIniciar(() => setTimeout(dadosInicio, location.hash.startsWith('#sessao') ? 0 : 600));
PFaplica();
