function edicaoDasInvocacoes(f) {
  return f.sis === '2014' ? '14' : f.sis === '2024' ? '24' : '*';
}
function invocacaoEscolhe() {
  const ficha = fichaAberta(),
    b = classeDeBruxo(ficha);
  if (!b) return;
  const n = +b.n,
    v = edicaoDasInvocacoes(ficha),
    I = window.INV;
  const all = Object.entries(I)
    .filter(([k, x]) => (x.v === '*' || v === '*' || x.v === v) && invocacaoDaEdicao(ficha, x))
    .map(([k, x]) => [k, x, invocacaoPorque(ficha, k, x, n)])
    .sort((a, b) => !!a[2] - !!b[2] || a[1].n.localeCompare(b[1].n));
  const max = window.INV_N(ficha.sis, n);
  abreJanela(
    `<h3>Invocações Místicas</h3><p class="mute" style="margin-top:0;font-size:14px">Bruxo ${n} · ${(ficha.inv || []).length}/${max} escolhidas.` +
      ` Opções indisponíveis aparecem esmaecidas com o motivo.</p>` +
      (`<div class="grid">` +
        all
          .map(
            ([k, x, why]) =>
              `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center${why ? ';opacity:.55' : ''}">` +
              (`<div><b>${esc(x.n)}</b> <span class="mute" style="font-size:13px">${x.lv > 1 ? x.lv + 'º' : ''}` +
                `${x.pacto ? ' · ' + PACTOS[x.pacto] : ''}${x.rq ? ' · ' + esc(x.rq) : ''}${x.pk !== 'phb' ? ' · ' + esc(NOME_DOS_PACOTES[x.pk] || x.pk) : ''}` +
                `${x.rep ? ' · repetível' : ''}</span>`) +
              (`<div class="mute" style="font-size:14px">${esc(x.r)}</div>` +
                (why ? `<div style="font-size:13px;color:var(--acc)">${esc(why)}</div>` : '') +
                `</div>` +
                (why ? '' : `<button class="btn sm pri" data-a="invadd" data-v="${k}">Escolher</button>`) +
                `</div>`)
          )
          .join('') +
        `</div>`) +
      `<div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
