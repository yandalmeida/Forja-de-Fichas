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
function efeitoExtraAplica(extra, k, src, alvos) {
  if (golpeBrutalAplica(k, src, alvos)) return; // Golpe Brutal (40-ficha/201)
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
          cd: extra.cdx,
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
        .map(extra => {
          const escolhido = S.q[extra.id];
          return (
            `<div class="sito${escolhido.on ? ' on' : ''}">` +
            `<button class="sitb" data-a="sitliga" data-v="${extra.id}" aria-pressed="${escolhido.on}"><i class="sitc">${escolhido.on ? '✓' : ''}</i>` +
            `<span><b>${esc(extra.n)}</b><small>${esc(extra.mot)}</small></span><em>+${esc(situacaoTexto(extra, escolhido))}</em></button>` +
            (escolhido.on && extra.op && extra.op.length > 1
              ? `<div class="chips">` +
                extra.op
                  .map(
                    x =>
                      `<button class="chip${escolhido.v === x.v ? ' on' : ''}" data-a="sitesp" data-v="${extra.id}" data-k="${x.v}">${esc(x.n)} · ${x.e}</button>`
                  )
                  .join('') +
                `</div>`
              : '') +
            (escolhido.on && extra.mn && extra.mn.length
              ? `<div class="sitg"><small>Manobra junto com o dado (CD ${extra.cdm}, opcional)</small><div class="chips">` +
                extra.mn
                  .map(k => {
                    const M = MANOBRAS_COM_SALVAGUARDA.find(x => x.k === k);
                    return `<button class="chip${escolhido.mn === k ? ' on' : ''}" data-a="sitman" data-k="${k}" title="${esc(M.t)}">${esc(M.n)}</button>`;
                  })
                  .join('') +
                `</div>` +
                (escolhido.mn ? `<small class="mute">${esc(MANOBRAS_COM_SALVAGUARDA.find(x => x.k === escolhido.mn).t)}</small>` : '') +
                `</div>`
              : '') +
            (escolhido.on && extra.efx ? efeitoExtraHTML(extra, escolhido) : '') +
            (escolhido.on && extra.gol && extra.gol.length
              ? `<div class="sitg"><small>Golpe Astuto: troque dados por ${extra.gmax > 1 ? 'até 2 efeitos' : 'um efeito'}</small>` +
                `<div class="chips">` +
                extra.gol
                  .map(k => {
                    const g = GOLPES_ASTUTOS.find(x => x.k === k),
                      on = escolhido.g.includes(k),
                      usado = escolhido.g.reduce((a, z) => a + GOLPES_ASTUTOS.find(x => x.k === z).d, 0);
                    return (
                      `<button class="chip${on ? ' on' : ''}" data-a="sitgol" data-k="${k}" title="${esc(g.t)}"` +
                      (!on && ((escolhido.g.length >= extra.gmax && extra.gmax > 1) || (usado + g.d > extra.dados && extra.gmax > 1) || g.d > extra.dados)
                        ? ' disabled'
                        : '') +
                      `>${esc(g.n)} −${g.d}d6</button>`
                    );
                  })
                  .join('') +
                `</div>` +
                escolhido.g
                  .map(k => `<small>${esc(GOLPES_ASTUTOS.find(x => x.k === k).n)}: ${esc(GOLPES_ASTUTOS.find(x => x.k === k).t)} (CD ${extra.cd})</small>`)
                  .join('') +
                `</div>`
              : '') +
            `<label class="sitm">Da próxima vez <select data-sitm="${extra.id}">${situacaoSelecionado(extra.modo)}</select></label></div>`
          );
        })
        .join('') +
      `</div>\n <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
      `<button class="btn" data-a="sitvai" data-v="0">Só o dano normal</button>` +
      `<button class="btn pri" data-a="sitvai" data-v="1">Rolar dano</button></div>`
  );
}
function aplicaGolpeAstuto(pendente, src, extra, z) {
  if (extra.id === 'furtivo')
    (z.g || []).forEach((k, i) => {
      const golpe = GOLPES_ASTUTOS.find(x => x.k === k);
      const veneno = golpe.k === 'veneno' && src ? window.venenoDoAssassino(infoDoToken(src).f) : null; // mod/ficha/243
      if (golpe.k === 'recua') {
        if (src && idDoTurnoAtual(src)) gravaEconomia(src, { des: 1 });
        avisaNaMesa('💨 Recuar: ande metade do deslocamento sem provocar ataques de oportunidade.');
        return;
      }
      if (golpe.ca && src) {
        const v = sorteiaFace(6);
        pedeCondicoes([src.id], [], 'Postura de Aparo', { src: src.id, ca: v, n: 1, q: 'ini', anc: 'alvo' });
        avisaNaMesa('🛡 Postura de Aparo: +' + v + ' na CA até o começo do seu próximo turno.');
        return;
      }
      if (golpe.k === 'some' && src) return window.continuaEscondido(src); // mod/ficha/243
      if (!golpe.at) {
        avisaNaMesa('🎯 ' + golpe.n + ': ' + golpe.t + '.');
        return;
      }
      setTimeout(
        () =>
          pedeSalvaguarda({
            alvos: pendente.alvos.slice(),
            at: golpe.at,
            cd: extra.cd,
            nome: 'Golpe Astuto: ' + golpe.n,
            cond: golpe.cond.length ? golpe.cond : null,
            src: src ? src.id : undefined,
            ...(veneno ? { dano: veneno.dano } : {}),
            ef:
              (golpe.cond.length || golpe.due) && golpe.k !== 'derruba'
                ? {
                    src: src ? src.id : null,
                    ...(golpe.due ? { due: 1 } : {}),
                    ...(golpe.min
                      ? { ...duracaoDoEfeito('1 minuto'), rep: { at: golpe.at, cd: extra.cd, q: 'fim', ...(veneno ? { dn: veneno.deNovo } : {}) } }
                      : { n: 1, q: 'fim', anc: 'alvo' })
                  }
                : null
          }),
        500 + i * 400
      );
    });
}
function aplicaManobra(p, src, extra, z) {
  if (extra.id === 'manobra' && z.mn) {
    const manobra = MANOBRAS_COM_SALVAGUARDA.find(x => x.k === z.mn),
      gr = p.alvos.filter(id => {
        const t = MAPA.toks.get(id);
        return manobra.tam && t && (+t.tam || 1) > manobra.tam;
      });
    if (gr.length) avisaNaMesa('Manobra ' + manobra.n + ': só funciona em criaturas Grandes ou menores.');
    const al = p.alvos.filter(id => !gr.includes(id));
    if (al.length)
      setTimeout(() => {
        pedeSalvaguarda({
          alvos: al,
          at: manobra.at,
          cd: extra.cdm,
          nome: 'Manobra: ' + manobra.n,
          cond: manobra.cond || (manobra.push ? [] : null),
          src: src ? src.id : undefined,
          // Empurrão: quem falhar é empurrado 4,5 m sozinho (empurra, 20-mesa/060)
          ef: manobra.push ? { src: src ? src.id : null, emp: 1, mt: 4.5 } : manobra.ef ? { src: src ? src.id : null, ...manobra.ef } : null
        });
        if (manobra.k === 'desarme') avisaNaMesa('Desarmante: quem falhar larga aos pés um item que você escolher.');
      }, 500);
  }
}
function situacaoAplica(pendente, q) {
  const src = MAPA.toks.get(pendente.sitSrc),
    lista = pendente.sit.filter(o => q[o.id] && q[o.id].on),
    ficha = fichaAberta();
  pendente.sitOk = 1;
  const gastos = [...(pendente.gasta || [])],
    ex = [],
    nome = [];
  const comPiso = (texto, extra) => (extra.id === 'furtivo' && ficha ? comPisoNoFurtivo(ficha, texto) : texto); // 40-ficha/248
  lista.forEach(extra => {
    const escolhido = q[extra.id],
      e = TALENTOS_DE_GOLPE.some(x => x.id === extra.id) ? talentoDeGolpeAplica(pendente, extra, src) : comPiso(situacaoTexto(extra, escolhido), extra);
    if (e && !/^0d/.test(e)) {
      ex.push(e);
      pendente.partes = [
        ...(pendente.partes || partesDoDano(pendente.expr, pendente.tipo)),
        [e, extra.tp || ((pendente.partes || [])[0] || [])[1] || pendente.tipo || '']
      ];
    }
    nome.push(extra.n);
    if (extra.op && escolhido.v !== 'j') gastos.push(escolhido.v === 'g' ? { res: 'destgr' } : escolhido.v[0] === 'p' ? { pacto: 1 } : { slot: +escolhido.v });
    else if (extra.gasta) gastos.push(extra.gasta === 'pacto' ? { pacto: 1 } : { res: extra.gasta });
    if (/^dm_/.test(extra.id)) destruicaoAplica(extra, escolhido, src, pendente.alvos);
    if (src && OPORTUNIDADES_DE_DANO[extra.id] && (OPORTUNIDADES_DE_DANO[extra.id].t || extra.id === 'smite')) {
      situacaoMarca(src, extra.id);
      if (extra.id === 'smite' && ficha && ficha.sis !== '2014' && idDoTurnoAtual(src)) gravaEconomia(src, { bo: 1 });
    }
    if (extra.efx && escolhido.efx && src) efeitoExtraAplica(extra, escolhido.efx, src, pendente.alvos.slice());
    if (extra.id === 'maodano' && extra.medico && src && pendente.alvos.length)
      pedeCondicoes(pendente.alvos.slice(), ['envenenado'], 'Toque do Médico', { src: src.id, n: 1, q: 'fim', anc: 'src' });
    if (extra.id === 'furtivo') lamentoMarca(ficha, src, pendente.alvos); // Lamentos do Túmulo (40-ficha/192)
    aplicaManobra(pendente, src, extra, escolhido);
    aplicaGolpeAstuto(pendente, src, extra, escolhido);
    efeitoDaEspecieNoAcerto(extra, src, pendente); // Ancestral Gigante: Gelo e Colina (40-ficha/199)
  });
  if (ex.length) {
    pendente.expr = juntaDano(pendente.expr, ex);
    pendente.label += ' + ' + nome.join(' + ');
  }
  pendente.gasta = gastos.length ? gastos : null;
  COMBATE.sit = null;
  danoEsperando = pendente;
  act.dano();
}
/* errou por pouco: oferece o que soma no ataque (Ataque Preciso, Golpe Guiado) */
