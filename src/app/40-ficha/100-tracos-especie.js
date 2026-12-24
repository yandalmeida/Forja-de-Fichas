/* ================= TRAÇOS DE ESPÉCIE ================= */
function recursosDaEspecie(f, t) {
  const r = [...(t.res || []), ...((transformacaoAtiva(f) || {}).res || [])];
  if (t.esc && f.espEsc && t.esc.op[f.espEsc] && t.esc.op[f.espEsc][1]) r.push(t.esc.op[f.espEsc][1]);
  return caracteristicaTiraRecurso(f, r);
}
function defesaEspecieHTML(f) {
  const t = tracosDe(f) || {};
  const it = [];
  const rr = recursosDaEspecie(f, t),
    sp = especieDe(f),
    mv = movimentoDe(f),
    TF = transformacaoAtiva(f);
  if (TF) it.push(['Forma atual', TF.n]);
  if (ehPacoteDaOficina(sp.pk) && sp.tam) it.push(['Tamanho', sp.tam]);
  TIPOS_DE_DESLOCAMENTO.forEach(([q, n]) => {
    if (mv[q]) it.push([n, String(mv[q]).replace('.', ',') + ' m' + (q === 'voo' && mv.paira ? ' (paira)' : '')]);
  });
  if (t.vcega || (TF && +TF.vcega)) it.push(['Percepção às cegas', Math.max(+t.vcega || 0, (TF && +TF.vcega) || 0) + ' m']);
  if (ehPacoteDaOficina(sp.pk) && (sp.idi || []).length) it.push(['Idiomas da espécie', sp.idi.join(', ') + (sp.idiX ? ' + ' + sp.idiX + ' à escolha' : '')]);
  if (t.dv || (TF && +TF.dv)) it.push(['Visão no escuro', Math.max(+t.dv || 0, (TF && +TF.dv) || 0) + ' m']);
  if (rr.length) it.push(['Resistências', rr.join(', ')]);
  if (t.imu && t.imu.length) it.push(['Imunidades', t.imu.join(', ')]);
  if (t.van && t.van.length) it.push(['Vantagem em', t.van.join('; ')]);
  if (!it.length) return '';
  return (
    `<div class="card"><h3>Defesas e sentidos <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(especieDe(f).n)}</span>` +
    (`</h3>` +
      it
        .map(
          ([a, b]) =>
            `<div class="row" style="justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)">` +
            `<span class="mute">${a}</span><b style="text-align:right">${esc(b)}</b></div>`
        )
        .join('') +
      `</div>`)
  );
}
function especieHTML(f, c) {
  const t = tracosDe(f),
    sp = especieDe(f);
  if (!t)
    return sp && sp.n
      ? `<div class="card"><h3>Traços de ${esc(sp.n)} ${sp.pk ? seloHTML(sp.pk) : ''}</h3>` +
          `${sp.nota ? `<p style="margin:0">${esc(sp.nota)}</p>` : ''}${caracteristicaLista(f, 'e')}${caracteristicaBotaoEspecie(f)}${caracteristicasRemovidasHTML(f, 'e')}</div>`
      : '';
  const ER = nivelMaximo(f) > 20 && window.EPICO.RACA[f.especie + (f.sis === '2014' && window.EPICO.RACA[f.especie + '_14'] ? '_14' : '')],
    tt = ER ? [...(t.tr || []), [ER[0] + ' (épico)', ER[1], 25]] : t.tr || [],
    lv = c.lvl,
    on = tt.filter(x => !x[2] || lv >= x[2]),
    pr = tt.filter(x => x[2] && lv < x[2]);
  const rr = recursosDaEspecie(f, t),
    sen = [
      t.dv ? 'Visão no escuro ' + t.dv + ' m' : '',
      rr.length ? 'Resistência: ' + rr.join(', ') : '',
      t.imu && t.imu.length ? 'Imunidade: ' + t.imu.join(', ') : ''
    ].filter(Boolean);
  return (
    `<div class="card"><h3>Traços de ${esc(sp.n)} ${sp.pk ? seloHTML(sp.pk) : ''}<a class="btn sm ghost" href="#tomo/especies/` +
    `${esc(encodeURIComponent(f.especie))}${f.sis === '2014' ? '/2014' : ''}">📚` +
    ` Estudar</a>` +
    (`</h3>` +
      (t.esc
        ? `<div style="margin-bottom:10px"><label for="espesc">${t.esc.lab}</label><select id="espesc" data-f="espEsc" data-r>` +
          `<option value="">— escolher —</option>${Object.entries(t.esc.op)
            .map(([k, v]) => `<option value="${k}"${f.espEsc === k ? ' selected' : ''}>${v[0]}${v[1] ? ` (${v[1]})` : ''}</option>`)
            .join('')}</select>` +
          `</div>`
        : '') +
      (sen.length ? `<p class="mute" style="font-size:14px;margin-top:0">${esc(sen.join(' · '))}</p>` : '') +
      on
        .map(x => {
          const kk = 'e:' + f.especie + ':' + x[0],
            ov = (f.txt || {})[kk],
            fe = edicaoDaCaracteristica(f, kk);
          if (fe.off) return '';
          return (
            `<div class="ft"><span class="lv">${x[2] || '—'}</span><div><b data-a="togdesc">${esc(fe.n || x[0])}</b>` +
            (ov != null || (f.fe && f.fe[kk]) ? ' <em>· editada</em>' : '') +
            `<p>${esc(ov != null ? ov : x[1])}</p>` +
            (/truque|magias\b|conjura/i.test(x[1]) && /linhagem|truque|legado|heran|magia|psi[ôo]nic|infernal/i.test(x[0])
              ? `<button class="btn sm" data-a="catmag" data-l="${/de mago/i.test(x[1]) ? 'mago' : ''}" data-tag="${esc(sp.n)}" data-livre="1">✨ Escolher` +
                ` magia da espécie</button>`
              : '') +
            `</div>` +
            (`<div class="col-x"><button class="x" data-a="edtx" data-t="txt" data-k="${esc(kk)}" data-o="${esc(x[1])}" data-n="${esc(x[0])}" aria-label="Editar` +
              ` ${esc(x[0])}" title="Editar nome, texto e usos">✎</button>`) +
            (`<button class="x" data-a="ferem" data-k="${esc(kk)}" data-n="${esc(fe.n || x[0])}" aria-label="Remover ${esc(fe.n || x[0])}" title="Remover` +
              ` da ficha">×</button>`) +
            `</div></div>`
          );
        })
        .join('') +
      (pr.length ? `<p class="mute" style="font-size:14px;margin:10px 0 0">${pr.map(x => 'No nível ' + x[2] + ': ' + x[0]).join(' · ')}.</p>` : '') +
      ((t.rs || []).length ? '<p class="mute" style="font-size:14px;margin:10px 0 0">Usos ficam em Recursos, na aba Combate.</p>' : '') +
      `${caracteristicaLista(f, 'e')}${caracteristicaBotaoEspecie(f)}${caracteristicasRemovidasHTML(f, 'e')}${especieExtrasHTML(f, c, t, sp)}</div>`)
  );
}
function especieExtrasHTML(f, c, t, sp) {
  let o = '';
  const lv = c.lvl;
  if ((t.mag || []).length)
    o +=
      `<div style="margin-top:10px"><b style="font-size:14px">Magias da espécie</b>` +
      t.mag
        .map((m, i) => {
          const tem = f.magias.some(x => String(x.nome).toLowerCase() === m.n.toLowerCase()),
            ok = lv >= m.nv,
            d = MAGIAS_DND.porNome[m.n.toLowerCase()];
          return (
            `<div class="row" style="gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)">` +
            (`<span style="flex:1;min-width:0">${esc(m.n)} <span class="mute" style="font-size:13px">· ` +
              (m.u === 'vontade' ? 'normal' : m.u === 'curto' ? '1×/descanso curto' : m.u === 'pb' ? c.pb + '×/descanso longo' : '1×/descanso longo') +
              `${m.nv > 1 ? ' · nível ' + m.nv : ''}${d ? '' : ' · não está no catálogo'}</span>`) +
            `</span>${tem ? '<span class="mute">✓ na ficha</span>' : ok && d ? `<button class="btn sm" data-a="espmag" data-v="${i}">+ Na ficha</button>` : ''}</div>`
          );
        })
        .join('') +
      `</div>`;
  if ((t.nat || []).length)
    o += `<div style="margin-top:10px"><b style="font-size:14px">Ataques naturais</b>${t.nat
      .map((a, i) => {
        const tem = f.armas.some(x => x.nome === a.n);
        return (
          `<div class="row" style="gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)">` +
          `<span style="flex:1">${esc(a.n)} <span class="mute" style="font-size:13px">· ${esc(a.dado)} ${esc(a.tipo)}</span>` +
          `</span>${tem ? '<span class="mute">✓ nas armas</span>' : `<button class="btn sm" data-a="espnat" data-v="${i}">+ Nas armas</button>`}</div>`
        );
      })
      .join('')}</div>`;
  return o;
}
