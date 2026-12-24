/* ================= FORMA SELVAGEM (Guia de Bestas) ================= */
const textoDoDesafio = n => (n === 0.125 ? '1/8' : n === 0.25 ? '1/4' : n === 0.5 ? '1/2' : String(n));
/* Forma Selvagem no mapa: o token ganha o nome e o tamanho da fera (usa o mesmo caminho das transformações) */
function formaLimite(ficha) {
  const classe = ficha.classes.find(x => x.c === 'druida');
  if (!classe || +classe.n < 2) return null;
  const n = +classe.n,
    v14 = ficha.sis === '2014',
    lua = /lua/i.test(classe.sub || ''),
    nd = lua ? (v14 ? (n >= 6 ? Math.floor(n / 3) : 1) : n >= 3 ? Math.max(1, Math.floor(n / 3)) : 0.25) : n >= 8 ? 1 : n >= 4 ? 0.5 : 0.25,
    voo = n >= 8,
    nat = v14 ? n >= 4 : true;
  return { n, lua, nd, voo, nat, temp: v14 ? 0 : lua ? 3 * n : n };
}
function formaHTML(ficha, c) {
  const L = formaLimite(ficha);
  if (!L) return '';
  const B = window.BESTAS,
    ok = b => b[2] <= L.nd && (L.voo || !b[7]) && (L.nat || !b[8]);
  const fm = ficha.forma && B[ficha.forma.i];
  const sel = ficha.formaSel != null ? +ficha.formaSel : fm ? ficha.forma.i : -1,
    b = B[sel];
  const mod = v => comSinal(Math.floor((v - 10) / 2));
  const bloco = b
    ? `<div class="card" style="padding:12px;margin-top:10px"><b>${esc(b[0])}</b> <span class="mute" style="font-size:14px">${b[1]} · ND ${textoDoDesafio(b[2])}</span>
` +
      `  <div class="mini" style="margin-top:8px">` +
      `<div class="stat"><small>CA</small><b>${b[3]}</b></div><div class="stat"><small>PV</small><b>${b[4]}</b>` +
      `</div><div class="stat"><small>FOR</small><b>${b[10]} (${mod(b[10])})</b></div><div class="stat"><small>DES</small>` +
      `<b>${b[11]} (${mod(b[11])})</b></div><div class="stat"><small>CON</small><b>${b[12]} (${mod(b[12])})</b>` +
      (`</div></div>
  <p class="mute" style="font-size:14px;margin:8px 0 0">Deslocamento ${b[6]} m${b[7] ? ' · voo ' + b[7] + ' m' : ''}` +
        `${b[8] ? ' · natação ' + b[8] + ' m' : ''}${b[9] ? ' · ' + b[9] + ' m' : ''}${b[13] ? '' : ''}</p>
` +
        `  ${b[13]
          .map((a, j) => {
            const [nm, bo, dm] = a.split('|');
            return (
              `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(nm)}</b><small class="mute" style="display:block">${comSinal(+bo)} ·` +
              ` ${esc(dm)}</small>` +
              `</div><button class="btn sm pri" data-a="bestatk" data-v="${sel}" data-k="${j}">Atacar</button></div>`
            );
          })
          .join('')}
` +
        (`  ` +
          (b[14] ? `<p style="font-size:14px;margin:8px 0 0">${esc(b[14])}</p>` : '') +
          `
  <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">` +
          (fm && ficha.forma.i === sel
            ? `<button class="btn" data-a="formasair">Voltar à forma normal</button>`
            : `<button class="btn pri" data-a="formaentrar" data-v="${sel}">Assumir esta forma</button>`) +
          `</div>`)) +
      `</div>`
    : '';
  return (
    `<div class="card"><h3>Forma Selvagem ` +
    (fm ? `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">em forma de ${esc(fm[0])}</span>` : '') +
    `</h3>
` +
    (` <p class="mute" style="font-size:14px;margin-top:0">Até ND ${textoDoDesafio(L.nd)}${L.voo ? '' : ', sem voo'}${L.nat ? '' : ', sem natação'}` +
      `${L.lua ? ' (Círculo da Lua)' : ''}.`) +
    (` ` +
      (ficha.sis === '2014'
        ? 'Você usa os PV da besta; ao zerar, volta com o dano restante.'
        : 'Você mantém seus PV e ganha ' + L.temp + ' PV temporários ao se transformar.') +
      `</p>
`) +
    (` ` +
      (fm && ficha.sis === '2014'
        ? `<div class="row" style="gap:8px;align-items:center;margin-bottom:8px"><span>PV da forma</span><button class="btn sm" data-a="formapv" data-v="-1">−</button>` +
          `<b>${ficha.forma.pv}/${fm[4]}</b><button class="btn sm" data-a="formapv" data-v="1">+</button></div>`
        : '') +
      `
`) +
    ` <label for="formasel">Escolher besta</label>` +
    (`<select id="formasel" data-formasel><option value="">— escolher —</option>` +
      B.map((x, i) =>
        ok(x)
          ? `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(x[0])} · ND ${textoDoDesafio(x[2])}${x[7] ? ' · voo' : ''}${x[8] ? ' · natação' : ''}</option>`
          : ''
      ).join('') +
      `</select>${bloco}</div>`)
  );
}
