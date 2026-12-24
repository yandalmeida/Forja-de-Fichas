function manobraEscolhe(tp) {
  const ficha = fichaAberta(),
    c = calcula(ficha),
    P = manobraInfo(ficha, c);
  if (!P) return;
  const tem = new Set(ficha.man.k);
  const L = MANOBRAS_DND.L.filter(x => P.disc.includes(x[1]) && x[2] <= P.max && (tp === 'p' ? x[3] === 'postura' : x[3] !== 'postura')).sort(
    (a, b) => a[2] - b[2] || a[0].localeCompare(b[0])
  );
  abreJanela(
    `<h3>${tp === 'p' ? 'Posturas' : 'Manobras'} até o ${P.max}º nível</h3><p class="mute" style="margin-top:0;font-size:14px">Só as disciplinas da sua trilha.</p>` +
      (`<div class="grid">` +
        L.map(
          x =>
            `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` +
            (`<div><b>${esc(x[0])}</b> <span class="mute" style="font-size:13px">${x[2]}º · ${esc(MANOBRAS_DND.DISC[x[1]][0])} · ${x[3]}</span>` +
              (x[4] ? `<div class="mute" style="font-size:14px">${esc(x[4])}</div>` : '') +
              `</div>` +
              (tem.has(x[0])
                ? '<span class="mute" style="font-weight:700">✓</span>'
                : `<button class="btn sm pri" data-a="manadd" data-k="${tp}" data-v="${esc(x[0])}" aria-label="Adicionar ${esc(x[0])}">+</button>`) +
              `</div>`)
        ).join('') +
        `</div>`) +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
function usaManobra(nm) {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    P = manobraInfo(ficha, contas),
    x = MANOBRAS_DND.L.find(y => y[0] === nm);
  if (!x || !P) return;
  const r = recursosDaFicha(ficha, contas),
    sl = r.find(y => y.id === 'manobras'),
    sp = r.find(y => y.id === 'manpred');
  let usado;
  const predOk = sp && sp.max && ficha.man.pre === x[1] && (+ficha.res.manpred || 0) < sp.max;
  if (sl && (+ficha.res.manobras || 0) < sl.max) {
    ficha.res.manobras = (+ficha.res.manobras || 0) + 1;
    usado = 'espaço de manobra';
  } else if (predOk) {
    ficha.res.manpred = (+ficha.res.manpred || 0) + 1;
    usado = 'espaço da predileta';
  } else {
    mostraRolagem({ label: x[0], total: '—', det: 'Sem espaços de manobra. Faça um descanso curto.' });
    return;
  }
  salvaFicha(ficha);
  desenhaFicha();
  const det = esc(x[4] || 'Veja a descrição no livro.') + ' · ' + usado + ' · CD ' + P.dc;
  if (x[5]) {
    const rr = rolaExpressao(x[5]);
    mostraRolagem({ label: x[0] + ' · dano extra', total: rr.total, det: rr.det + ' · ' + det });
  } else mostraRolagem({ label: x[0], total: '✦', det });
}
