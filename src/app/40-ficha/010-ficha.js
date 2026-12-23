/* ================= FICHA ================= */
const F = () => fichas[cur];
/* celular: vida e abas sempre à mão, no pé da tela */
const FB_EX = [
  ['carac', '📖', 'Características'],
  ['notas', '📝', 'Anotações'],
  ['perso', '👤', 'Personagem']
];
const fbTela = matchMedia('(max-width:700px)');
function fbarHTML(f, c) {
  if (!fbTela.matches) return '';
  const p = Math.max(0, Math.min(100, c.pv ? (f.pv.atual / c.pv) * 100 : 0)),
    ex = FB_EX.find(x => x[0] === tab),
    b = (k, ic, n) =>
      `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}"${tab === k ? ' aria-current="page"' : ''}><span class="ic">${ic}</span>${n}</button>`;
  return (
    `<div class="fbar"><div class="fbmais" hidden>${FB_EX.map(x => b(...x)).join('')}</div><button class="fbpv" data-a="tab" data-v="combate"` +
    ` aria-label="Pontos de Vida ${f.pv.atual} de ${c.pv}. Abrir Combate">` +
    `<b>PV ${f.pv.atual}/${c.pv}${+f.pv.temp ? ` <em>+${+f.pv.temp}</em>` : ''}</b><i><u class="${p <= 25 ? 'pessimo' : p <= 50 ? 'mal' : ''}" style="width:${p}%">` +
    (`</u></i><b>CA ${c.ca}</b></button><nav aria-label="Partes da ficha">${b('geral', '🎲', 'Atributos')}${b('combate', '⚔', 'Combate')}${b('magias', '✨', termoDoModo('magias', f))}${b('inv', '🎒', 'Inventário')}<button` +
      ` data-a="fbmais" class="${ex ? 'on' : ''}" aria-expanded="false">`) +
    `<span class="ic">${ex ? ex[1] : '☰'}</span>${ex ? (ex[0] === 'carac' ? 'Caract.' : ex[2]) : 'Mais'}</button>` +
    `</nav></div>`
  );
}
const COLQ = {};
function equilibra(raiz) {
  if (!raiz) return;
  raiz.querySelectorAll('.cols:not(.cols1)').forEach(C => {
    if (C.children.length !== 2 || getComputedStyle(C).gridTemplateColumns.split(' ').length < 2) return;
    [...C.children].forEach(x => {
      if (x.classList.contains('card')) {
        const g = document.createElement('div');
        g.className = 'grid';
        x.replaceWith(g);
        g.append(x);
      }
    });
    const [a, b] = C.children,
      nome = x => {
        const t = x.querySelector('h3');
        return (t ? t.textContent : x.textContent).trim().slice(0, 24);
      },
      alt = x => x.offsetHeight;
    const k = view + '|' + cur + '|' + tab,
      ass = [...a.children].map(nome).join('~') + '#' + [...b.children].map(nome).join('~');
    let m = COLQ[k];
    if (!m || m.ass !== ass) {
      m = COLQ[k] = { ass, de: alt(a) >= alt(b) ? 0 : 1, q: [] };
      const D = C.children[m.de],
        P = C.children[1 - m.de],
        ord = [...D.children];
      for (let v = 0; v < 12; v++) {
        const hd = alt(D),
          hp = alt(P);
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
        m.q.push(ord.indexOf(mel));
        poeCol(P, mel, ord, m.q);
      }
    } else {
      const D = C.children[m.de],
        P = C.children[1 - m.de],
        ord = [...D.children];
      m.q.forEach((i, j) => ord[i] && poeCol(P, ord[i], ord, m.q.slice(0, j + 1)));
    }
    /* sobra pequena: o último bloco da coluna mais curta estica e as duas terminam na mesma linha */
    const ha = alt(a),
      hb = alt(b),
      d = Math.abs(ha - hb),
      u = (ha < hb ? a : b).lastElementChild;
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
