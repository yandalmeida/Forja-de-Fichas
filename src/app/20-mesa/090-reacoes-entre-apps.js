const modoDaReacao = (f, n) => ((f && f.reaM) || {})[String(n).replace(/ (no ataque|no dano|com espaço.*|sem espaço)$/, '')] || '';
const REACAO_PERG = /^(Retaliação|Contra-ataque|Sentinela|Ataque Reativo|Matador de Magos|Revide: .*)$/;
const reacaoSelecionado = (n, v) =>
  `<select data-ream="${esc(n)}" aria-label="Próximas vezes: ${esc(n)}">` +
  [['', 'Perguntar'], ...(REACAO_PERG.test(n) ? [] : [['s', 'Usar sempre']]), ['n', 'Não oferecer']]
    .map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`)
    .join('') +
  `</select>`;
const esperasDaReacao = new Map();
const MODELOS_DE_MONSTRO = new Map();
/* nomes que aparecem nas fichas de monstro e são outros no catálogo de magias */
const MAGIAS_COM_OUTRO_NOME = { 'caminhar no vento': 'Andar no Vento', 'mudança de plano': 'Viagem Planar', 'passos largos': 'Passos Longos' };
function monstroMagias(m) {
  if (!m) return null;
  for (const g of ['ac', 'tr', 'bo', 're'])
    for (const x of m[g] || []) {
      if (!/conjura/i.test(x.n || '') || !/:/.test(x.t || '')) continue;
      const texto = String(x.t).replace(/<[^>]+>/g, ' ');
      if (MODELOS_DE_MONSTRO.has(texto)) return MODELOS_DE_MONSTRO.get(texto);
      const cd = +(texto.match(/CD[^\d.;:]{0,60}(\d+)/i) || [])[1] || 0,
        ak = +(texto.match(/\+\s?(\d+)[^.;:)]{0,20}(?:acertar|ataque|atingir)/i) || [])[1] || (cd ? cd - 8 : 0),
        lista = [];
      const re = /(à vontade|\d+ cargas?(?:\s*cada)?|(\d+)\s*\/\s*dia(?:\s*cada)?|(\d)º\s*(?:nível|círculo)\s*(?:\((\d+) espaços?\))?)[^:—•\n]{0,30}:/gi,
        M = [...texto.matchAll(re)];
      M.forEach((trecho, j) => {
        const tr = texto.slice(trecho.index + trecho[0].length, j + 1 < M.length ? M[j + 1].index : undefined).split(/\n|•|\.\s+[A-ZÁÉÍÓÚ]/)[0];
        tr.replace(/\(([^)]*)\)/g, (_, q) => '(' + q.replace(/[,;]/g, '‚') + ')')
          .split(/,|;/)
          .forEach(z => {
            z = z
              .replace(/[—–-]\s*$/, '')
              .replace(/[.*_]/g, '')
              .trim();
            const ob = (z.match(/\(([^)]*)\)/) || [])[1] || '',
              escrito = z
                .replace(/\([^)]*\)/g, '')
                .trim()
                .replace(/^e /, ''),
              nome = MAGIAS_COM_OUTRO_NOME[escrito.toLowerCase()] || escrito;
            if (!nome || nome.length > 50) return;
            const d = MAGIAS_DND.porNome[nome.toLowerCase()],
              nv = d ? +d.nv || 0 : +trecho[3] || 1;
            lista.push({
              n: nome,
              nv,
              lv: Math.max(nv, +(ob.match(/(?:nível|círculo) (\d)/i) || ob.match(/(\d)º/) || [])[1] || 0, +trecho[3] || 0),
              max: +trecho[2] || +trecho[4] || 0,
              k: trecho[3] && trecho[4] ? 's' + trecho[3] : nome.toLowerCase(),
              ob: ob.replace(/‚/g, ',')
            });
          });
      });
      if (!lista.length) continue;
      const R_ = { cd, ak, L: lista };
      MODELOS_DE_MONSTRO.set(texto, R_);
      return R_;
    }
  return null;
}
const monstroMagiaUso = (t, x) => +(usosDoToken(t).dia || {})['mg.' + x.k] || 0,
  monstroMagiaLivre = (t, x) => !x.max || monstroMagiaUso(t, x) < x.max;
function monstroMagiaHTML(criacao) {
  const t = tokenDoMonstro(criacao.id);
  if (!t || !podeMexerNoToken(t)) return '';
  const G = monstroMagias(criacao);
  if (!G || !G.L.length) return '';
  return (
    `<div class="chips" style="margin:6px 0">` +
    G.L.map(
      (x, i) =>
        `<button class="chip" data-a="moncast" data-id="${esc(t.id)}"` +
        ` data-v="${i}"${monstroMagiaLivre(t, x) ? '' : ' style="opacity:.5"'}` +
        ` title="${esc(x.ob)}">${continuaMagiaDoMonstro(t, x.n) ? '↻' : '✦'} ${esc(x.n)}${x.lv > x.nv ? ' ' + x.lv + 'º' : ''}` +
        (x.max ? ` <small>${x.max - monstroMagiaUso(t, x)}/${x.max}</small>` : '') +
        `</button>`
    ).join('') +
    `</div>`
  );
}
