const modoDaReacao = (f, n) => ((f && f.reaM) || {})[String(n).replace(/ (no ataque|no dano|com espaço.*|sem espaço)$/, '')] || '';
const REACAO_PERG = /^(Retaliação|Contra-ataque|Sentinela|Ataque Reativo|Matador de Magos)$/;
const reacaoSelecionado = (n, v) =>
  `<select data-ream="${esc(n)}" aria-label="Próximas vezes: ${esc(n)}">` +
  [['', 'Perguntar'], ...(REACAO_PERG.test(n) ? [] : [['s', 'Usar sempre']]), ['n', 'Não oferecer']]
    .map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`)
    .join('') +
  `</select>`;
async function esperaContramagica(token, nome, nv, go, perde, prof, raiz) {
  prof = prof || 0;
  let lista = [];
  try {
    if (SESSAO && token && +nv > 0 && prof < 3 && regraLigada('aju') && economiaLigada(token))
      lista = [...MAPA.toks.values()].filter(E => podeContramagica(E, token, raiz || token.id) && opcoesDeContramagica(E).length);
  } catch (e) {
    lista = [];
  }
  if (!lista.length) {
    go();
    return;
  }
  fechaJanela();
  const R = await pedeReacao('cm', { a: token.id, n: nome, nv: +nv, prof, raiz: raiz || token.id }, lista, 'Conjurando ' + nome + '…');
  if (!SESSAO) return;
  if (!R) {
    go();
    return;
  }
  const r = R.r,
    E = MAPA.toks.get(R.e),
    quem = E ? nomeVisto(E) : '?',
    nm = infoDoToken(token).nome;
  let parou,
    tot = '✖',
    det;
  if (r.sis === '2014') {
    parou = !!r.ok;
    det = r.det;
    if (r.t != null) tot = r.t;
  } else {
    const V = vantagemNoTeste(token, 'sv', 'con'),
      D = rolaDadosExtras(V.dd),
      m = juntaVantagem(V),
      a = sorteiaFace(20),
      b = m ? sorteiaFace(20) : a,
      n = m > 0 ? Math.max(a, b) : Math.min(a, b),
      md = salvaguardaDeCon(token) + V.pen;
    tot = n + md + D.v;
    parou = !(tot >= +r.dc);
    det = `${nm}: salvaguarda de CON d20[${a}${m ? ',' + b : ''}] ${comSinal(md)}${D.txt ? ' ' + D.txt : ''} contra CD ${+r.dc}`;
  }
  const texto = (parou ? nome + ' foi interrompida' : nome + ' segue normalmente') + (parou && r.sis !== '2014' ? ' e o espaço de magia não foi gasto' : '');
  publicaNaMesa({ label: quem + ' · ⚡ Contramágica contra ' + nome, total: tot, det: esc(det + ' · ' + texto) });
  if (!parou) {
    avisaNaMesa('✦ ' + quem + ' tentou Contramágica: ' + texto + '.');
    go();
    return;
  }
  perde(r.sis !== '2014');
  mostraRolagem({ label: '⚡ Contramágica de ' + quem, total: tot, det: esc(det) + '<br><b>' + esc(texto) + '.</b>', mudo: 1 });
}
const esperasDaReacao = new Map();
function opcoesDeAjuda(token, t, it) {
  const K = token.membro ? fichaDoMembro(token.membro) : {},
    f = K.f,
    c = K.c;
  if (!f || !c || !(it.v > 0)) return [];
  const eu = token.id === t.id,
    d = eu ? 0 : metrosEntre(token, t),
    q = it.q,
    ca = q && q.ca != null ? +q.ca : null,
    S = q && q.s && MAPA.toks.get(q.s),
    O = [],
    recursos = recursosDaFicha(f, c),
    vis = new Set(),
    nivel = c.lvl;
  const res = rx => {
    const r = recursos.find(z => rx.test(z.n) && +z.max > 0);
    return r ? { id: r.id, r, sobra: r.max - (+(f.res || {})[r.id] || 0) } : null;
  };
  const poe = (n, m, dd, fx, o = {}) => {
    if (d > m + 0.01 || vis.has(n)) return;
    vis.add(n);
    let g = null;
    if (o.rx) {
      g = res(o.rx);
      if (g && g.sobra < 1) return;
      if (!g && o.rx1) return;
    }
    O.push({
      n,
      d: dd + (g ? ' · gasta 1 uso (' + g.sobra + ')' : ''),
      fx,
      res: g && g.id,
      ...(/o atacante rola de novo/.test(dd) ? { ac: 1 } : {}),
      ...(o.x || {})
    });
  };
  const red = ex => v => {
    const r = rolaExpressao(ex);
    return { v: Math.max(0, v - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
  };
  const semCr = v => (q && q.vt > 0 && q.vn != null ? Math.min(v, Math.floor((v * q.vn) / q.vt)) : v);
  /* o atacante rola de novo. Com vantagem, a desvantagem anula e vale o primeiro dado */
  const dis =
    (pior = true) =>
    v => {
      const n = pior && q.m === 1 ? +q.a || sorteiaFace(20) : pior ? Math.min(q.n, sorteiaFace(20)) : sorteiaFace(20),
        tot = q.t - q.n + n,
        er = n === 1 || (n !== 20 && tot < ca);
      return er
        ? { v: 0, tx: 'novo dado ' + n + ' (total ' + tot + '): o ataque errou' }
        : {
            v,
            tx: 'novo dado ' + n + ' (total ' + tot + '): ainda acerta' + (q.n === 20 && n < 20 ? '; não é mais crítico' : ''),
            ...(q.n === 20 && n < 20 ? { v: semCr(v), cr0: 1 } : {})
          };
    };
  const atq = q && ca != null,
    podeD = atq && q.m !== -1,
    D_ = 'o atacante rola de novo e vale o menor',
    opcoes = opcoesDeFeitico(f),
    tl = (k, n, tx) => {
      if (temTalento(f, k) && !opcoes.some(x => new RegExp('(^|[:·] ?)' + n + '$', 'i').test(x.n))) opcoes.push({ n, t: tx, l: nivel });
    };
  tl(['intercepta'], 'Interceptação', '');
  tl(['protecao'], 'Proteção', 'escudo');
  opcoes.forEach(x => {
    const n = String(x.n || ''),
      l = +x.l || 1;
    if (!eu && /(^|[:·] ?)Interceptação$/i.test(n) && q && (usaEscudo(f) || (f.armas || []).some(w => w.ativa !== false)))
      poe('Interceptação', 1.5, 'reduz 1d10' + comSinal(c.pb), red('1d10' + comSinal(c.pb)));
    else if (!eu && /(^|[:·] ?)Proteção$/i.test(n) && /escudo/i.test(x.t) && podeD && usaEscudo(f))
      poe('Proteção', 1.5, D_, dis(), { x: { prot: f.sis !== '2014' } });
    else if (!eu && /^Escudo Espiritual$/i.test(n) && (f.dmgX || {}).furia) {
      const e = (l >= 14 ? 4 : l >= 10 ? 3 : 2) + 'd6';
      poe(n, 9, 'reduz ' + e, red(e));
    } else if (/^Palavras (Cortantes|de Interrupção)$/i.test(n) && S && opostos(S, token) && metrosEntre(token, S) <= 18.01) {
      const g = res(/^Inspiração de Bardo/i),
        m = g && String(g.r.roll || '').match(/1d(\d+)/);
      if (m && g.sobra > 0 && !vis.has(n)) {
        vis.add(n);
        const md = +m[1],
          texto = ' · gasta 1 Inspiração (' + g.sobra + ')';
        if (atq && q.n !== 20 && q.t - md < ca)
          O.push({
            n: n + ' no ataque',
            ac: 1,
            d: '−1d' + md + ' no total ' + q.t + ' contra CA ' + ca + texto,
            res: g.id,
            fx: v => {
              const k = sorteiaFace(md),
                tot = q.t - k;
              return tot < ca ? { v: 0, tx: '−' + k + ' (total ' + tot + '): o ataque errou' } : { v, tx: '−' + k + ' (total ' + tot + '): ainda acerta' };
            }
          });
        O.push({ n: n + ' no dano', d: '−1d' + md + ' no dano' + texto, res: g.id, fx: red('1d' + md) });
      }
    } else if (/^Espiral Protetora$/i.test(n)) {
      const e = (l >= 10 ? 2 : 1) + 'd8';
      poe(n, 18, 'reduz ' + e + ' · o tentáculo precisa estar a 3 m', red(e));
    } else if (/^Clarão Protetor$/i.test(n) && podeD) {
      // Clarão Protetor Aprimorado (clérigo da Luz de 2024, 6º): quem era o alvo ganha 2d6 + SAB PV temporários
      const aprimorado = f.sis !== '2014' && nivelNaClasse(f, 'clerigo') >= 6 && subclasseDe(f, 'clerigo') === 'luz';
      const fx = aprimorado
        ? v => {
            const r = dis()(v),
              temp = sorteiaFace(6) + sorteiaFace(6) + c.m.sab;
            if (temp > 0) danoAplica(t.id, temp, 'temp', 'Clarão Protetor Aprimorado', true, true);
            return { ...r, tx: r.tx + ' · ' + infoDoToken(t).nome + ' ganha ' + temp + ' PV temporários' };
          }
        : dis();
      poe(n, 9, D_ + (aprimorado ? ' · o alvo ganha 2d6 + SAB PV temporários' : ''), fx, { rx: /^Clarão Protetor/i });
    } else if (/^Labareda Protetora$/i.test(n) && podeD && (eu || l >= 6)) poe(n, 9, D_, dis(), { rx: /^Labareda Protetora/i });
    else if (eu && /^(Proteção Entrópica|Evasiva Sombria)$/i.test(n) && podeD) poe(n, 0, D_, dis(), { rx: new RegExp('^' + n, 'i') });
    else if (/^Sentinela na Porta da Morte$/i.test(n) && it.cr && q && q.vt > 0 && q.vn != null)
      poe(n, 9, 'o crítico vira acerto normal: ' + semCr(it.v) + ' de dano', v => ({ v: semCr(v), tx: 'o crítico virou acerto normal', cr0: 1 }), {
        rx: /^Sentinela na Porta/i
      });
    else if (/^Escudo Rúnico$/i.test(n) && !eu && atq) poe(n, 18, 'o atacante rola de novo e vale o novo', dis(false), { rx: /^Escudo Rúnico/i });
    else if (/^Manobra de Proteção$/i.test(n) && atq && q.n !== 20)
      poe(
        n,
        1.5,
        '+1d8 na CA; se ainda acertar, metade do dano',
        v => {
          const k = sorteiaFace(8);
          return q.t < ca + k ? { v: 0, tx: 'CA +' + k + ': o ataque errou' } : { v: Math.floor(v / 2), tx: 'CA +' + k + ': ainda acerta, com resistência' };
        },
        { rx: /^Manobra de Proteção/i }
      );
    else if (!eu && /^Proteção Projetada$/i.test(n) && d <= 9.01 && !vis.has(n)) {
      const g = res(/^Proteção Arcana/i);
      if (g && g.sobra > 0) {
        vis.add(n);
        const k = Math.min(g.sobra, it.v);
        O.push({ n, d: 'a Proteção Arcana absorve ' + k + ' (tem ' + g.sobra + ')', res: g.id, rq: k, fx: v => ({ v: v - k, tx: 'absorveu ' + k }) });
      }
    } else if (!eu && /^(Lealdade Divina|Aura do Guardião)$/i.test(n))
      poe(n, /Aura/i.test(n) ? (l >= 18 ? 9 : 3) : 1.5, 'você sofre os ' + it.v + ' no lugar', v => ({ v: 0, tx: 'recebeu o dano no lugar' }), {
        x: { toma: 1 }
      });
  });
  return O.filter(o => modoDaReacao(f, o.n) !== 'n');
}
const MODELOS_DE_MONSTRO = new Map();
function monstroMagias(m) {
  if (!m) return null;
  for (const g of ['ac', 'tr', 'bo', 're'])
    for (const x of m[g] || []) {
      if (!/conjura/i.test(x.n || '') || !/:/.test(x.t || '')) continue;
      const s = String(x.t).replace(/<[^>]+>/g, ' ');
      if (MODELOS_DE_MONSTRO.has(s)) return MODELOS_DE_MONSTRO.get(s);
      const cd = +(s.match(/CD[^\d.;:]{0,60}(\d+)/i) || [])[1] || 0,
        ak = +(s.match(/\+\s?(\d+)[^.;:)]{0,20}(?:acertar|ataque|atingir)/i) || [])[1] || (cd ? cd - 8 : 0),
        lista = [];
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
            const d = MAGIAS_DND.porNome[n.toLowerCase()],
              nv = d ? +d.nv || 0 : +k[3] || 1;
            lista.push({
              n,
              nv,
              lv: Math.max(nv, +(ob.match(/(?:nível|círculo) (\d)/i) || ob.match(/(\d)º/) || [])[1] || 0, +k[3] || 0),
              max: +k[2] || +k[4] || 0,
              k: k[3] && k[4] ? 's' + k[3] : n.toLowerCase(),
              ob: ob.replace(/‚/g, ',')
            });
          });
      });
      if (!lista.length) continue;
      const R_ = { cd, ak, L: lista };
      MODELOS_DE_MONSTRO.set(s, R_);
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
        `<button class="chip" data-a="moncast" data-id="${esc(t.id)}" data-v="${i}"${monstroMagiaLivre(t, x) ? '' : ' style="opacity:.5"'} title="${esc(x.ob)}">✦` +
        ` ${esc(x.n)}${x.lv > x.nv ? ' ' + x.lv + 'º' : ''}${x.max ? ' <small>' + (x.max - monstroMagiaUso(t, x)) + '/' + x.max + '</small>' : ''}</button>`
    ).join('') +
    `</div>`
  );
}
