/* Tela "Confira a ficha": o que entrou e o que pede atenção, antes de gravar */
let fichaLidaDoSw5e = null;

const quantosDe = (n, um, varios) => (n ? `${n} ${n === 1 ? um : varios}` : '');
function resumoDaFichaLidaHTML({ ficha, avisos, contas }) {
  const classes = ficha.classes.map(classe => `${CLASSES[classe.c].n} ${classe.n}${classe.sub ? ` (${classe.sub})` : ''}`).join(' · ');
  const fundo = ficha.bg === 'custom' ? ficha.bgc.n : PHB_2014.BGS[ficha.bg].n;
  const opcoes = Object.values(ficha.esc).flat().length;
  const partes = [
    quantosDe(ficha.tl.length, 'talento', 'talentos'),
    quantosDe(opcoes, 'escolha de classe', 'escolhas de classe'),
    quantosDe(ficha.magias.length, 'poder', 'poderes'),
    quantosDe(ficha.armas.length, 'arma', 'armas'),
    quantosDe(ficha.defesa.length, 'armadura ou escudo', 'armaduras e escudos'),
    quantosDe(ficha.itens.length, 'item', 'itens'),
    quantosDe(ficha.feats.length, 'característica própria', 'características próprias')
  ].filter(Boolean);
  const numeros = [['PV', contas.pv], ['CA', contas.ca], ...ATRIBUTOS.map(a => [a.toUpperCase(), contas.at ? contas.at[a] : ficha.attr[a]])];
  return (
    `<div class="pimp"><h3>Confira a ficha</h3><p style="margin:0"><b style="font-size:18px">${esc(ficha.nome)}</b><br>` +
    `${esc(PHB_2014.RACAS[ficha.especie].n)} · ${esc(classes)}<br><span class="mute">${esc(fundo)} · ${swCreditos(ficha.moedas.po)}</span></p>` +
    `<div class="swimp">${numeros.map(([nome, valor]) => `<span><small>${nome}</small><b>${esc(valor)}</b></span>`).join('')}</div>` +
    `<p style="margin:0">Entraram ${esc(partes.join(', '))}.</p>` +
    (avisos.length
      ? `<div class="info" style="margin-top:12px"><b>Para conferir</b><ul>${avisos.map(aviso => `<li>${esc(aviso)}</li>`).join('')}</ul></div>`
      : '') +
    `<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="swimpcria">Criar ficha</button></div></div>`
  );
}
function abreArquivoDoSw5e(arquivo) {
  abreJanela('<div class="pimp"><h3>Importar do sw5e.com</h3><p id="swimpst" role="status">Lendo a ficha…</p></div>');
  return carregaSw5e(true)
    .then(() => {
      fichaLidaDoSw5e = fichaDoSw5e(arquivo);
      if ($('#swimpst')) abreJanela(resumoDaFichaLidaHTML(fichaLidaDoSw5e));
    })
    .catch(erro => {
      console.warn('importar sw5e.com', erro);
      const aviso = $('#swimpst');
      if (aviso)
        aviso.textContent =
          erro && erro.message === 'sem classe'
            ? 'Essa ficha ainda não tem classe. Escolha uma no sw5e.com e exporte de novo.'
            : 'Não consegui ler essa ficha. Confira a internet e tente de novo.';
    });
}
Object.assign(act, {
  swimpcria() {
    if (!fichaLidaDoSw5e) return;
    const { ficha } = fichaLidaDoSw5e;
    fichaLidaDoSw5e = null;
    fechaJanela();
    salvaFicha(ficha);
    abreFicha(ficha.id);
  }
});

export { abreArquivoDoSw5e, fichaDoSw5e, ehArquivoDoSw5e };
