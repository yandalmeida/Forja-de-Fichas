/* ================= FORMA SELVAGEM (Guia de Bestas) ================= */
const textoDoDesafio = n => (n === 0.125 ? '1/8' : n === 0.25 ? '1/4' : n === 0.5 ? '1/2' : String(n));
/* Forma Selvagem no mapa: o token ganha o nome e o tamanho da fera (usa o mesmo caminho das transformações) */
function formaLimite(ficha) {
  const classe = ficha.classes.find(x => x.c === 'druida');
  if (!classe || +classe.n < 2) return null;
  const n = +classe.n,
    v14 = ficha.sis === '2014',
    lua = /(^|_)lua$/.test(subclasseDe(ficha, 'druida') || '') || /c[íi]rculo da lua/i.test(classe.sub || ''),
    nd = lua ? (v14 ? (n >= 6 ? Math.floor(n / 3) : 1) : n >= 3 ? Math.max(1, Math.floor(n / 3)) : 0.25) : n >= 8 ? 1 : n >= 4 ? 0.5 : 0.25,
    voo = n >= 8,
    nat = v14 ? n >= 4 : true;
  return { n, lua, nd, voo, nat, temp: v14 ? 0 : lua ? 3 * n : n };
}
function formaHTML(ficha, c) {
  const limite = formaLimite(ficha);
  if (!limite) return '';
  const bestas = window.BESTAS,
    ok = b => b[2] <= limite.nd && (limite.voo || !b[7]) && (limite.nat || !b[8]);
  const fm = ficha.forma && bestas[ficha.forma.i];
  const sel = ficha.formaSel != null ? +ficha.formaSel : fm ? ficha.forma.i : -1,
    besta = bestas[sel];
  const mod = v => comSinal(Math.floor((v - 10) / 2));
  const bloco = besta
    ? `<div class="card" style="padding:12px;margin-top:10px"><b>${esc(besta[0])}</b> ` +
      `<span class="mute" style="font-size:14px">${besta[1]} · ND ${textoDoDesafio(besta[2])}</span>\n  ` +
      `<div class="mini" style="margin-top:8px"><div class="stat"><small>CA</small><b>${besta[3]}</b></div>` +
      `<div class="stat"><small>PV</small><b>${besta[4]}</b></div>` +
      `<div class="stat"><small>FOR</small><b>${besta[10]} (${mod(besta[10])})</b></div>` +
      `<div class="stat"><small>DES</small><b>${besta[11]} (${mod(besta[11])})</b></div>` +
      `<div class="stat"><small>CON</small><b>${besta[12]} (${mod(besta[12])})</b></div></div>\n  ` +
      `<p class="mute" style="font-size:14px;margin:8px 0 0">Deslocamento ${besta[6]}` +
      ` m${besta[7] ? ' · voo ' + besta[7] + ' m' : ''}${besta[8] ? ' · natação ' + besta[8] + ' m' : ''}${besta[9] ? ' · ' + besta[9] + ' m' : ''}${besta[13] ? '' : ''}` +
      `</p>\n  ` +
      besta[13]
        .map((a, j) => {
          const [nm, bo, dm] = a.split('|');
          return (
            `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto">` +
            `<div><b>${esc(nm)}</b><small class="mute" style="display:block">${comSinal(+bo)} · ${esc(dm)}</small></div>` +
            `<button class="btn sm pri" data-a="bestatk" data-v="${sel}" data-k="${j}">Atacar</button></div>`
          );
        })
        .join('') +
      `\n  ` +
      (besta[14] ? `<p style="font-size:14px;margin:8px 0 0">${esc(besta[14])}</p>` : '') +
      `\n  <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">` +
      (fm && ficha.forma.i === sel
        ? `<button class="btn" data-a="formasair">Voltar à forma normal</button>`
        : `<button class="btn pri" data-a="formaentrar" data-v="${sel}">Assumir esta forma</button>`) +
      `</div></div>`
    : '';
  return (
    `<div class="card"><h3>Forma Selvagem ` +
    (fm ? `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">em forma de ${esc(fm[0])}</span>` : '') +
    `</h3>\n ` +
    `<p class="mute" style="font-size:14px;margin-top:0">Até ND` +
    ` ${textoDoDesafio(limite.nd)}${limite.voo ? '' : ', sem voo'}${limite.nat ? '' : ', sem natação'}${limite.lua ? ' (Círculo da Lua)' : ''}.` +
    ` ` +
    (ficha.sis === '2014'
      ? 'Você usa os PV da besta; ao zerar, volta com o dano restante.'
      : 'Você mantém seus PV e ganha ' + limite.temp + ' PV temporários ao se transformar.') +
    `</p>\n ` +
    (fm && ficha.sis === '2014'
      ? `<div class="row" style="gap:8px;align-items:center;margin-bottom:8px"><span>PV da forma</span>` +
        `<button class="btn sm" data-a="formapv" data-v="-1">−</button><b>${ficha.forma.pv}/${fm[4]}</b>` +
        `<button class="btn sm" data-a="formapv" data-v="1">+</button></div>`
      : '') +
    `\n <label for="formasel">Escolher besta</label><select id="formasel" data-formasel>` +
    `<option value="">— escolher —</option>` +
    bestas
      .map((x, i) =>
        ok(x)
          ? `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(x[0])} · ND` +
            ` ${textoDoDesafio(x[2])}${x[7] ? ' · voo' : ''}${x[8] ? ' · natação' : ''}</option>`
          : ''
      )
      .join('') +
    `</select>${bloco}</div>`
  );
}
