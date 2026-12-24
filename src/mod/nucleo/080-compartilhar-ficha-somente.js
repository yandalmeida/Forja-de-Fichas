const situacaoTexto = (o, q) =>
  o.op
    ? (o.op.find(x => x.v === q.v) || o.op[0]).e
    : o.id === 'furtivo' && o.dados
      ? Math.max(0, o.dados - (q.g || []).reduce((a, k) => a + GOLPES_ASTUTOS.find(x => x.k === k).d, 0)) + 'd6'
      : o.e;
function situacaoAbre(p) {
  const q = {};
  p.sit.forEach(o => {
    q[o.id] = { on: o.modo === 's' || (o.livre && !o.modo), v: o.op ? o.op[0].v : '', g: [] };
  });
  if (!p.sit.some(o => !o.modo)) {
    situacaoAplica(p, q);
    return;
  }
  COMBATE.sit = { p, q };
  situacaoDesenha();
}
/* efeitos à escolha que vêm junto com um dado extra (hoje: Rajada do Perseguidor do Vigia Sombrio de 2024, no Golpe Terrível) */
function efeitoExtraHTML(o, q) {
  const L = EFEITOS_EXTRAS[o.efx],
    ativo = L.find(x => x.k === q.efx);
  return (
    `<div class="sitg"><small>Efeito junto (escolha um, CD ${o.cdx})</small><div class="chips">` +
    L.map(
      x => `<button class="chip${q.efx === x.k ? ' on' : ''}" data-a="sitefx" data-v="${o.id}" data-k="${x.k}" title="${esc(x.t)}">${esc(x.n)}</button>`
    ).join('') +
    `</div>${ativo ? `<small class="mute">${esc(ativo.t)}</small>` : ''}</div>`
  );
}
function efeitoExtraAplica(o, k, src, alvos) {
  if (k === 'subito') {
    avisaNaMesa('⚔ Golpe Súbito: faça outro ataque com a mesma arma contra uma criatura a até 1,5 m do alvo.');
    return;
  }
  if (k === 'medo') {
    const perto = new Set(alvos);
    alvos.forEach(id => {
      const alvo = MAPA.toks.get(id);
      if (!alvo) return;
      MAPA.toks.forEach(t => {
        if (t.id !== src.id && !t.dados?.morto && metrosEntre(alvo, t) <= 3.01) perto.add(t.id);
      });
    });
    setTimeout(
      () =>
        pedeSalvaguarda({
          alvos: [...perto],
          at: 'sab',
          cd: o.cdx,
          nome: 'Medo em Massa',
          cond: ['amedrontado'],
          src: src.id,
          ef: { src: src.id, n: 1, q: 'ini', anc: 'src' }
        }),
      500
    );
  }
}
function situacaoDesenha() {
  const S = COMBATE.sit;
  if (!S) return;
  const tt = $('#toast');
  if (tt) tt.classList.remove('show');
  const al = S.p.alvos.map(id => nomeVisto(MAPA.toks.get(id))).join(', ');
  abreJanela(
    `<h3>🎯 O que entra no dano?</h3><p class="mute" style="margin:0 0 10px">Você acertou <b>${esc(al)}</b>` +
      (S.p.crit ? ' com um <b style="color:var(--gold)">crítico</b>: os dados extras também dobram' : '') +
      `.</p><div class="sitl">` +
      S.p.sit
        .map(o => {
          const q = S.q[o.id];
          return (
            `<div class="sito${q.on ? ' on' : ''}">` +
            `<button class="sitb" data-a="sitliga" data-v="${o.id}" aria-pressed="${q.on}"><i class="sitc">${q.on ? '✓' : ''}</i>` +
            `<span><b>${esc(o.n)}</b><small>${esc(o.mot)}</small></span><em>+${esc(situacaoTexto(o, q))}</em></button>` +
            (q.on && o.op && o.op.length > 1
              ? `<div class="chips">` +
                o.op
                  .map(x => `<button class="chip${q.v === x.v ? ' on' : ''}" data-a="sitesp" data-v="${o.id}" data-k="${x.v}">${esc(x.n)} · ${x.e}</button>`)
                  .join('') +
                `</div>`
              : '') +
            (q.on && o.mn && o.mn.length
              ? `<div class="sitg"><small>Manobra junto com o dado (CD ${o.cdm}, opcional)</small><div class="chips">` +
                o.mn
                  .map(k => {
                    const M = MANOBRAS_COM_SALVAGUARDA.find(x => x.k === k);
                    return `<button class="chip${q.mn === k ? ' on' : ''}" data-a="sitman" data-k="${k}" title="${esc(M.t)}">${esc(M.n)}</button>`;
                  })
                  .join('') +
                `</div>` +
                (q.mn ? `<small class="mute">${esc(MANOBRAS_COM_SALVAGUARDA.find(x => x.k === q.mn).t)}</small>` : '') +
                `</div>`
              : '') +
            (q.on && o.efx ? efeitoExtraHTML(o, q) : '') +
            (q.on && o.gol && o.gol.length
              ? `<div class="sitg"><small>Golpe Astuto: troque dados por ${o.gmax > 1 ? 'até 2 efeitos' : 'um efeito'}</small>` +
                `<div class="chips">` +
                o.gol
                  .map(k => {
                    const g = GOLPES_ASTUTOS.find(x => x.k === k),
                      on = q.g.includes(k),
                      usado = q.g.reduce((a, z) => a + GOLPES_ASTUTOS.find(x => x.k === z).d, 0);
                    return (
                      `<button class="chip${on ? ' on' : ''}" data-a="sitgol" data-k="${k}" title="${esc(g.t)}"` +
                      (!on && ((q.g.length >= o.gmax && o.gmax > 1) || (usado + g.d > o.dados && o.gmax > 1) || g.d > o.dados) ? ' disabled' : '') +
                      `>${esc(g.n)} −${g.d}d6</button>`
                    );
                  })
                  .join('') +
                `</div>` +
                q.g
                  .map(k => `<small>${esc(GOLPES_ASTUTOS.find(x => x.k === k).n)}: ${esc(GOLPES_ASTUTOS.find(x => x.k === k).t)} (CD ${o.cd})</small>`)
                  .join('') +
                `</div>`
              : '') +
            `<label class="sitm">Da próxima vez <select data-sitm="${o.id}">${situacaoSelecionado(o.modo)}</select></label></div>`
          );
        })
        .join('') +
      `</div>\n <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
      `<button class="btn" data-a="sitvai" data-v="0">Só o dano normal</button>` +
      `<button class="btn pri" data-a="sitvai" data-v="1">Rolar dano</button></div>`
  );
}
function aplicaGolpeAstuto(p, src, o, z) {
  if (o.id === 'furtivo')
    (z.g || []).forEach((k, i) => {
      const G = GOLPES_ASTUTOS.find(x => x.k === k);
      if (G.k === 'recua') {
        if (src && idDoTurnoAtual(src)) gravaEconomia(src, { des: 1 });
        avisaNaMesa('💨 Recuar: ande metade do deslocamento sem provocar ataques de oportunidade.');
        return;
      }
      if (G.ca && src) {
        const v = sorteiaFace(6);
        pedeCondicoes([src.id], [], 'Postura de Aparo', { src: src.id, ca: v, n: 1, q: 'ini', anc: 'alvo' });
        avisaNaMesa('🛡 Postura de Aparo: +' + v + ' na CA até o começo do seu próximo turno.');
        return;
      }
      if (!G.at) {
        avisaNaMesa('🎯 ' + G.n + ': ' + G.t + '.');
        return;
      }
      setTimeout(
        () =>
          pedeSalvaguarda({
            alvos: p.alvos.slice(),
            at: G.at,
            cd: o.cd,
            nome: 'Golpe Astuto: ' + G.n,
            cond: G.cond.length ? G.cond : null,
            src: src ? src.id : undefined,
            ef:
              (G.cond.length || G.due) && G.k !== 'derruba'
                ? {
                    src: src ? src.id : null,
                    ...(G.due ? { due: 1 } : {}),
                    ...(G.min ? { ...duracaoDoEfeito('1 minuto'), rep: { at: G.at, cd: o.cd, q: 'fim' } } : { n: 1, q: 'fim', anc: 'alvo' })
                  }
                : null
          }),
        500 + i * 400
      );
    });
}
function aplicaManobra(p, src, o, z) {
  if (o.id === 'manobra' && z.mn) {
    const M = MANOBRAS_COM_SALVAGUARDA.find(x => x.k === z.mn),
      gr = p.alvos.filter(id => {
        const t = MAPA.toks.get(id);
        return M.tam && t && (+t.tam || 1) > M.tam;
      });
    if (gr.length) avisaNaMesa('Manobra ' + M.n + ': só funciona em criaturas Grandes ou menores.');
    const al = p.alvos.filter(id => !gr.includes(id));
    if (al.length)
      setTimeout(() => {
        pedeSalvaguarda({
          alvos: al,
          at: M.at,
          cd: o.cdm,
          nome: 'Manobra: ' + M.n,
          cond: M.cond || (M.push ? [] : null),
          src: src ? src.id : undefined,
          // Empurrão: quem falhar é empurrado 4,5 m sozinho (empurra, 20-mesa/060)
          ef: M.push ? { src: src ? src.id : null, emp: 1, mt: 4.5 } : M.ef ? { src: src ? src.id : null, ...M.ef } : null
        });
        if (M.k === 'desarme') avisaNaMesa('Desarmante: quem falhar larga aos pés um item que você escolher.');
      }, 500);
  }
}
function situacaoAplica(p, q) {
  const src = MAPA.toks.get(p.sitSrc),
    lista = p.sit.filter(o => q[o.id] && q[o.id].on),
    ficha = fichaAberta();
  p.sitOk = 1;
  const g = [...(p.gasta || [])],
    ex = [],
    nome = [];
  lista.forEach(o => {
    const z = q[o.id],
      e = TALENTOS_DE_GOLPE.some(x => x.id === o.id) ? talentoDeGolpeAplica(p, o, src) : situacaoTexto(o, z);
    if (e && !/^0d/.test(e)) {
      ex.push(e);
      p.partes = [...(p.partes || partesDoDano(p.expr, p.tipo)), [e, o.tp || ((p.partes || [])[0] || [])[1] || p.tipo || '']];
    }
    nome.push(o.n);
    if (o.op && z.v !== 'j') g.push(z.v === 'g' ? { res: 'destgr' } : z.v[0] === 'p' ? { pacto: 1 } : { slot: +z.v });
    else if (o.gasta) g.push(o.gasta === 'pacto' ? { pacto: 1 } : { res: o.gasta });
    if (/^dm_/.test(o.id)) destruicaoAplica(o, z, src, p.alvos);
    if (src && OPORTUNIDADES_DE_DANO[o.id] && (OPORTUNIDADES_DE_DANO[o.id].t || o.id === 'smite')) {
      situacaoMarca(src, o.id);
      if (o.id === 'smite' && ficha && ficha.sis !== '2014' && idDoTurnoAtual(src)) gravaEconomia(src, { bo: 1 });
    }
    if (o.efx && z.efx && src) efeitoExtraAplica(o, z.efx, src, p.alvos.slice());
    if (o.id === 'maodano' && o.medico && src && p.alvos.length)
      pedeCondicoes(p.alvos.slice(), ['envenenado'], 'Toque do Médico', { src: src.id, n: 1, q: 'fim', anc: 'src' });
    if (o.id === 'furtivo') lamentoMarca(ficha, src, p.alvos); // Lamentos do Túmulo (40-ficha/192)
    aplicaManobra(p, src, o, z);
    aplicaGolpeAstuto(p, src, o, z);
  });
  if (ex.length) {
    p.expr = juntaDano(p.expr, ex);
    p.label += ' + ' + nome.join(' + ');
  }
  p.gasta = g.length ? g : null;
  COMBATE.sit = null;
  danoEsperando = p;
  act.dano();
}
/* errou por pouco: oferece o que soma no ataque (Ataque Preciso, Golpe Guiado) */
