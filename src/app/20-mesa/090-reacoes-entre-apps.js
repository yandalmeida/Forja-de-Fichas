const reaModo = (f, n) => ((f && f.reaM) || {})[String(n).replace(/ (no ataque|no dano|com espaço.*|sem espaço)$/, '')] || '';
const ACW = new Map();
const MMC = new Map();
function monMagias(m) {
  if (!m) return null;
  for (const g of ['ac', 'tr', 'bo', 're'])
    for (const x of m[g] || []) {
      if (!/conjura/i.test(x.n || '') || !/:/.test(x.t || '')) continue;
      const s = String(x.t).replace(/<[^>]+>/g, ' ');
      if (MMC.has(s)) return MMC.get(s);
      const cd = +(s.match(/CD[^\d.;:]{0,60}(\d+)/i) || [])[1] || 0,
        ak = +(s.match(/\+\s?(\d+)[^.;:)]{0,20}(?:acertar|ataque|atingir)/i) || [])[1] || (cd ? cd - 8 : 0),
        L = [];
      const re = /(à vontade|(\d+)\s*\/\s*dia(?:\s*cada)?|(\d)º\s*(?:nível|círculo)\s*(?:\((\d+) espaços?\))?)[^:—•\n]{0,30}:/gi,
        M = [...s.matchAll(re)];
      M.forEach((k, j) => {
        const tr = s.slice(k.index + k[0].length, j + 1 < M.length ? M[j + 1].index : undefined).split(/\n|•|\.\s+[A-ZÁÉÍÓÚ]/)[0];
        tr.replace(/\(([^)]*)\)/g, (_, q) => '(' + q.replace(/[,;]/g, '‚') + ')')
          .split(/,|;/)
          .forEach(z => {
            z = z
              .replace(/[—–-]\s*$/, '')
              .replace(/[.*_]/g, '')
              .trim();
            const ob = (z.match(/\(([^)]*)\)/) || [])[1] || '',
              n = z
                .replace(/\([^)]*\)/g, '')
                .trim()
                .replace(/^e /, '');
            if (!n || n.length > 50) return;
            const d = MG.porNome[n.toLowerCase()],
              nv = d ? +d.nv || 0 : +k[3] || 1;
            L.push({
              n,
              nv,
              lv: Math.max(nv, +(ob.match(/(?:nível|círculo) (\d)/i) || ob.match(/(\d)º/) || [])[1] || 0, +k[3] || 0),
              max: +k[2] || +k[4] || 0,
              k: k[3] && k[4] ? 's' + k[3] : n.toLowerCase(),
              ob: ob.replace(/‚/g, ',')
            });
          });
      });
      if (!L.length) continue;
      const R_ = { cd, ak, L };
      MMC.set(s, R_);
      return R_;
    }
  return null;
}
const monMgUso = (t, x) => +(muDe(t).dia || {})['mg.' + x.k] || 0,
  monMgLivre = (t, x) => !x.max || monMgUso(t, x) < x.max;
function monMgHTML(h) {
  const t = tokDeMon(h.id);
  if (!t || !mpPode(t)) return '';
  const G = monMagias(h);
  if (!G || !G.L.length) return '';
  return `<div class="chips" style="margin:6px 0">${G.L.map((x, i) => `<button class="chip" data-a="moncast" data-id="${esc(t.id)}" data-v="${i}"${monMgLivre(t, x) ? '' : ' style="opacity:.5"'} title="${esc(x.ob)}">✦` + ` ${esc(x.n)}${x.lv > x.nv ? ' ' + x.lv + 'º' : ''}${x.max ? ' <small>' + (x.max - monMgUso(t, x)) + '/' + x.max + '</small>' : ''}</button>`).join('')}</div>`;
}
