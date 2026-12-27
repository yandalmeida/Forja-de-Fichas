/* ================= COZINHEIRO: PETISCOS ================= */
function contaDosPetiscos(f) {
  const classe = f.classes.find(x => x.c === 'cozinheiro');
  if (!classe) return null;
  const n = +classe.n,
    sk = (classe.sk || '').replace(/^cz(14)?_/, '');
  return { n, sk, known: window.COZ.KNOWN[Math.min(20, n) - 1] };
}
function petiscoHTML(ficha, contas) {
  const petiscos = contaDosPetiscos(ficha);
  if (!petiscos) return '';
  ficha.pet = ficha.pet || [];
  const cozinheiro = window.COZ,
    dc = 8 + contas.pb + contas.m.con,
    r = recursosDaFicha(ficha, contas).find(x => x.id === 'petiscos'),
    left = r ? r.max - Math.min(r.max, +(ficha.res.petiscos || 0)) : 0;
  const kn = ficha.pet.map(n => cozinheiro.PET.find(x => x[0] === n)).filter(Boolean);
  return (
    `<div class="card">` +
    `<h3>Petiscos <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">CD ${dc}</span></h3>` +
    `<div class="mini"><div class="stat"><small>Na bolsa</small><b>${left}/${r ? r.max : 0}</b></div>` +
    `<div class="stat"><small>Conhecidos</small><b>${kn.length}/${petiscos.known}</b></div></div>\n ` +
    `<div style="margin-top:10px">` +
    (kn
      .map(x => {
        const rl = x[4] ? cozinheiro.roll(x[4], petiscos.n) : '';
        return (
          `<div class="wp"><div><b>${esc(x[0])}</b>` +
          (x[2] ? ` <span class="mute" style="font-size:13px">${esc(window.COZ.CLASSES.cozinheiro.sub[x[2]].n)}</span>` : '') +
          `<small class="mute" style="display:block">${esc(x[3])}${rl ? ' · ' + rl : ''}${x[5] ? ' · ' + NOME_DO_ATRIBUTO[x[5]] + ' CD ' + dc : ''}` +
          `</small></div><div class="row" style="gap:6px">` +
          `<button class="btn sm pri" data-a="petuse" data-v="${esc(x[0])}">Servir</button>` +
          `<button class="btn sm" data-a="petdel" data-v="${esc(x[0])}" aria-label="Esquecer ${esc(x[0])}">✕</button></div></div>`
        );
      })
      .join('') || '<p class="mute" style="margin:0">Escolha seus petiscos.</p>') +
    `</div>\n <button class="btn sm" style="margin-top:10px" data-a="petpick">+ Petisco</button></div>`
  );
}
function faceHTML(ficha, c) {
  const cl = ficha.classes.find(x => x.c === 'bruxo' && /^br(14)?_rainha$/.test(x.sk || ''));
  if (!cl) return '';
  const nivel = +cl.n,
    maximo = nivel >= 9 ? 5 : Math.ceil(nivel / 2),
    F2 = window.FACES,
    fc = ficha.face || 'donzela',
    L = F2[fc][1];
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Faces da Bruxa-Rainha</h3><div class="chips">` +
    Object.entries(F2)
      .map(([k, v]) => `<button class="chip ${fc === k ? 'on' : ''}" data-a="setface" data-v="${k}">${v[0]}</button>`)
      .join('') +
    `</div>\n <p class="mute" style="font-size:14px;margin:8px 0 6px">Magias conhecidas enquanto veste a face` +
    (nivel >= 10 ? ' (troca com ação bônus)' : ' (troca ao fim de um descanso)') +
    `:</p>` +
    L.map((m, i) =>
      i > maximo
        ? ''
        : `<div class="row" style="justify-content:space-between"><span><b>${esc(m)}</b> ` +
          `<span class="mute" style="font-size:13px">${i ? i + 'º' : 'truque'}</span></span>${i ? '' : ''}</div>`
    ).join('') +
    `\n ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Doses da Infusão:` +
    ` ${2 * (nivel >= 17 ? 4 : nivel >= 11 ? 3 : nivel >= 2 ? 2 : 1)} (veja Recursos).</p></div>`
  );
}

/* magias que vêm de talentos: um toque adiciona à lista, já com o atributo de conjuração */
/* maior círculo de espaço que a ficha tem, contando o espaço de pacto */
function maiorCirculo(f) {
  const c = calcula(f);
  return Math.max(0, c.pact && c.pact.q ? +c.pact.lv || 0 : 0, ...(c.slots || []).map((q, i) => (q > 0 ? i + 1 : 0)));
}
function talentoMagiaHTML(ficha) {
  const nivel = nivelDaFicha(ficha),
    lista = (ficha.tl || []).map(t => [t, TALENTOS_E_ITENS.T[t.k]]).filter(([t, d]) => d && d.mag);
  if (!lista.length) return '';
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Magias de talentos</h3>` +
    lista
      .map(([t, d]) => {
        const ab = atributoDoTalento(ficha, t, d),
          ms = Object.entries(d.mag)
            .filter(([l]) => (d.magCirc ? maiorCirculo(ficha) : nivel) >= +l)
            .flatMap(x => x[1]);
        return (
          `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0">` +
          `<span class="mute" style="font-size:13px">${esc(d.n)} · ${SIGLA_DO_ATRIBUTO[ab]}</span><span>` +
          ms
            .map(
              m =>
                `<button class="btn sm" data-a="artmag" data-k="${esc(ficha.classes[0].c)}" data-ab="${ab}"` +
                ` data-v="${esc(m)}">${ficha.magias.some(x => x.nome === m) ? '✓ ' : ''}${esc(m)}</button>`
            )
            .join(' ') +
          `</span></div>`
        );
      })
      .join('') +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Entram sozinhas na lista. Se tirar alguma, toque nela para voltar. Usam o seu maior` +
    ` atributo entre INT, SAB e CAR; dá para mudar na própria magia.</p></div>`
  );
}
function artificeHTML(ficha, c) {
  return ficha.classes
    .map(classe => {
      const { S, tr, terreno } = magiasDaSubclasse(ficha, classe); // 40-ficha/161
      if (!S || !S.mag) return '';
      const n = +classe.n;
      const rows = Object.entries(S.mag).filter(([l]) => n >= +l);
      if (!rows.length) return '';
      return (
        `<div class="card" style="margin-bottom:12px">` +
        `<h3>Magias de ${esc(S.n)} ` +
        `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">sempre preparadas</span></h3>` +
        rows
          .map(
            ([l, ms]) =>
              `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0">` +
              `<span class="mute" style="font-size:13px">${esc(CLASSES[classe.c].n)} ${l}º</span><span>` +
              ms
                .map(m =>
                  MAGIAS_DND.porNome[m.toLowerCase()]
                    ? `<button class="btn sm" data-a="artmag" data-k="${classe.c}" data-v="${esc(m)}">${esc(m)}</button>`
                    : esc(m)
                )
                .join(' ') +
              `</span></div>`
          )
          .join('') +
        `<p class="mute" style="font-size:13px;margin:8px 0 0">` +
        (tr
          ? `<span class="chips" style="margin-bottom:8px">` +
            Object.keys(tr)
              .map(t => `<button class="chip ${t === terreno ? 'on' : ''}" data-a="setterr" data-v="${t}">${t}</button>`)
              .join('') +
            `</span>`
          : '') +
        `Entram sozinhas na lista e não contam no limite. Se tirar alguma, toque nela para voltar.` +
        (rows.flatMap(x => x[1]).some(m => MAGIAS_DND.porNome[m.toLowerCase()] && !ficha.magias.some(y => String(y.nome).toLowerCase() === m.toLowerCase()))
          ? ` <button class="btn sm" data-a="artmagt" data-k="${classe.c}" data-v="${esc(rows.flatMap(x => x[1]).join('|'))}">Adicionar todas</button>`
          : '') +
        `</p></div>`
      );
    })
    .join('');
}
