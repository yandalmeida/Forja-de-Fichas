/* ================= FICHA ================= */
const fichaAberta = () => fichas[idDaFichaAberta];
/* celular: vida e abas sempre à mão, no pé da tela */
const BOTOES_DO_CELULAR = [
  ['carac', '📖', 'Características'],
  ['notas', '📝', 'Anotações'],
  ['perso', '👤', 'Personagem']
];
const telaPequena = matchMedia('(max-width:700px)');
telaPequena.addEventListener('change', () => {
  if (view === 'ficha' && fichaAberta() && !$('#modalroot .modal')) desenhaFicha();
});
/* o dado mora na barra do pé: solto na tela, ele cobria o texto da ficha. A mesma peça serve à gaveta de combate da mesa */
function dadoDaBarraHTML() {
  return (
    `<button class="fbdado" data-a="tray" aria-label="Rolar dados">` +
    `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"` +
    ` aria-hidden="true"><path d="M16 2 28.1 9v14L16 30 3.9 23V9Z"/>` +
    `<path stroke-width="1.5" d="M16 7.4 23.4 20.3H8.6Z"/></svg>` +
    `<small class="marcaModo"${modoDoD20 ? '' : ' hidden'}>${modoDoD20 > 0 ? 'VAN' : 'DES'}</small></button>`
  );
}
/* no celular, subir de nível, resumo e dicas ficam atrás deste botão (act.fichamais); a bolinha avisa que há nível para subir na mesa */
function botaoMaisDaFichaHTML(f, contas) {
  if (FICHA_RAPIDA.ab && view === 'sessao') return '';
  const nivelDaMesa = regraMeuNivel(f);
  const temNivel = nivelDaMesa && contas.lvl < nivelDaMesa;
  return (
    `<button class="fichaMais${temNivel ? ' tem' : ''}" data-a="fichamais" aria-haspopup="menu" aria-expanded="false"` +
    ` aria-label="Mais ações da ficha${temNivel ? ' (há nível para subir)' : ''}">⋯</button>`
  );
}
function barraDoCelularHTML(ficha, contas) {
  if (!telaPequena.matches) return '';
  const p = Math.max(0, Math.min(100, contas.pv ? (ficha.pv.atual / contas.pv) * 100 : 0)),
    ex = BOTOES_DO_CELULAR.find(x => x[0] === abaDaFicha),
    botao = (k, ic, n) =>
      `<button data-a="tab" data-v="${k}"` +
      ` class="${abaDaFicha === k ? 'on' : ''}"${abaDaFicha === k ? ' aria-current="page"' : ''}>` +
      `<span class="ic">${ic}</span>${n}</button>`;
  return (
    `<div class="fbar"><div class="fbmais" hidden>${BOTOES_DO_CELULAR.map(x => botao(...x)).join('')}</div><div class="fbtopo">` +
    `<button class="fbpv" data-a="tab" data-v="combate"` +
    ` aria-label="Pontos de Vida ${ficha.pv.atual} de ${contas.pv}. Abrir Combate">` +
    `<b>PV ${ficha.pv.atual}/${contas.pv}${+ficha.pv.temp ? ` <em>+${+ficha.pv.temp}</em>` : ''}</b><i>` +
    `<u class="${p <= 25 ? 'pessimo' : p <= 50 ? 'mal' : ''}" style="width:${p}%"></u></i>` +
    `<b>CA ${contas.ca}</b></button>${dadoDaBarraHTML()}</div>` +
    `<nav aria-label="Partes da` +
    ` ficha">${botao('geral', '🎲', 'Atributos')}${botao('combate', '⚔', 'Combate')}${botao('magias', '✨', termoDoModo('magias', ficha))}${botao('inv', '🎒', 'Inventário')}` +
    `<button data-a="fbmais" class="${ex ? 'on' : ''}" aria-expanded="false">` +
    `<span class="ic">${ex ? ex[1] : '☰'}</span>${ex ? (ex[0] === 'carac' ? 'Caract.' : ex[2]) : 'Mais'}</button></nav>` +
    `</div>`
  );
}
document.addEventListener('click', evento => {
  if (evento.target.closest('.fbar [data-a=tab]')) requestAnimationFrame(() => scrollTo(0, 0));
  const m = document.querySelector('.fbmais:not([hidden])');
  if (m && !evento.target.closest('.fbar')) {
    m.hidden = true;
    const b = $('[data-a=fbmais]');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
});
/* Colunas sem buraco: quando uma coluna fica bem mais alta que a outra, os últimos blocos dela passam para o fim da mais curta.
   A escolha fica guardada por ficha e aba enquanto os blocos forem os mesmos, para nada pular de lugar ao marcar um uso ou perder PV. */
const colunasEquilibradas = {};
function equilibra(raiz) {
  if (!raiz) return;
  raiz.querySelectorAll('.cols:not(.cols1)').forEach(colunas => {
    if (colunas.children.length !== 2 || getComputedStyle(colunas).gridTemplateColumns.split(' ').length < 2) return;
    [...colunas.children].forEach(x => {
      if (x.classList.contains('card')) {
        const elemento = document.createElement('div');
        elemento.className = 'grid';
        x.replaceWith(elemento);
        elemento.append(x);
      }
    });
    const [esquerda, direita] = colunas.children,
      nome = x => {
        const t = x.querySelector('h3');
        return (t ? t.textContent : x.textContent).trim().slice(0, 24);
      },
      alt = x => x.offsetHeight;
    const k = view + '|' + idDaFichaAberta + '|' + abaDaFicha,
      ass = [...esquerda.children].map(nome).join('~') + '#' + [...direita.children].map(nome).join('~');
    let guardado = colunasEquilibradas[k];
    if (!guardado || guardado.ass !== ass) {
      guardado = colunasEquilibradas[k] = { ass, de: alt(esquerda) >= alt(direita) ? 0 : 1, q: [] };
      const D = colunas.children[guardado.de],
        outra = colunas.children[1 - guardado.de],
        ord = [...D.children];
      for (let v = 0; v < 12; v++) {
        const hd = alt(D),
          hp = alt(outra);
        let mel = null,
          mh = hd - 40;
        [...D.children].slice(1).forEach(x => {
          const h = alt(x) + 16,
            r = Math.max(hd - h, hp + h);
          if (r <= mh) {
            mh = r;
            mel = x;
          }
        });
        if (!mel) break;
        guardado.q.push(ord.indexOf(mel));
        poeCol(outra, mel, ord, guardado.q);
      }
    } else {
      const D = colunas.children[guardado.de],
        P = colunas.children[1 - guardado.de],
        ord = [...D.children];
      guardado.q.forEach((i, j) => ord[i] && poeCol(P, ord[i], ord, guardado.q.slice(0, j + 1)));
    }
    /* sobra pequena: o último bloco da coluna mais curta estica e as duas terminam na mesma linha */
    const ha = alt(esquerda),
      hb = alt(direita),
      d = Math.abs(ha - hb),
      u = (ha < hb ? esquerda : direita).lastElementChild;
    if (d > 1 && d < 260 && u && u.classList.contains('card')) u.style.minHeight = u.offsetHeight + d + 'px';
  });
}
function poeCol(P, x, ord, q) {
  const i = ord.indexOf(x),
    dep = [...P.children].find(y => {
      const j = ord.indexOf(y);
      return j > i && q.includes(j);
    });
  P.insertBefore(x, dep || null);
}
matchMedia('(max-width:860px)').addEventListener('change', () => {
  if (view === 'ficha' && !$('#modalroot .modal')) desenhaFicha();
});
