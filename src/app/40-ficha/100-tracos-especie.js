/* ================= TRAÇOS DE ESPÉCIE ================= */
function recursosDaEspecie(ficha, t) {
  const r = [...(t.res || []), ...((transformacaoAtiva(ficha) || {}).res || [])];
  if (t.esc && ficha.espEsc && t.esc.op[ficha.espEsc] && t.esc.op[ficha.espEsc][1]) r.push(t.esc.op[ficha.espEsc][1]);
  return caracteristicaTiraRecurso(ficha, r);
}
function defesaEspecieHTML(ficha) {
  const tracos = tracosDe(ficha) || {};
  const it = [];
  const rr = recursosDaEspecie(ficha, tracos),
    especie = especieDe(ficha),
    mv = movimentoDe(ficha),
    transformacao = transformacaoAtiva(ficha);
  if (transformacao) it.push(['Forma atual', transformacao.n]);
  if (ehPacoteDaOficina(especie.pk) && especie.tam) it.push(['Tamanho', especie.tam]);
  TIPOS_DE_DESLOCAMENTO.forEach(([q, n]) => {
    if (mv[q]) it.push([n, String(mv[q]).replace('.', ',') + ' m' + (q === 'voo' && mv.paira ? ' (paira)' : '')]);
  });
  if (tracos.vcega || (transformacao && +transformacao.vcega))
    it.push(['Percepção às cegas', Math.max(+tracos.vcega || 0, (transformacao && +transformacao.vcega) || 0) + ' m']);
  if (ehPacoteDaOficina(especie.pk) && (especie.idi || []).length)
    it.push(['Idiomas da espécie', especie.idi.join(', ') + (especie.idiX ? ' + ' + especie.idiX + ' à escolha' : '')]);
  const noEscuro = visaoNoEscuroDaFicha(ficha); // 40-ficha/229
  if (noEscuro) it.push(['Visão no escuro', String(noEscuro).replace('.', ',') + ' m']);
  if (rr.length) it.push(['Resistências', rr.join(', ')]);
  if (tracos.imu && tracos.imu.length) it.push(['Imunidades', tracos.imu.join(', ')]);
  if (tracos.van && tracos.van.length) it.push(['Vantagem em', tracos.van.join('; ')]);
  if (!it.length) return '';
  return (
    `<div class="card">` +
    `<h3>Defesas e sentidos ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(especieDe(ficha).n)}</span></h3>` +
    it
      .map(
        ([a, b]) =>
          `<div class="row" style="justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)">` +
          `<span class="mute">${a}</span><b style="text-align:right">${esc(b)}</b></div>`
      )
      .join('') +
    `</div>`
  );
}
function especieHTML(ficha, contas) {
  const tracos = tracosDe(ficha),
    especie = especieDe(ficha);
  if (!tracos)
    return especie && especie.n
      ? `<div class="card"><h3>Traços de ${esc(especie.n)} ${especie.pk ? seloHTML(especie.pk) : ''}</h3>` +
          (especie.nota ? `<p style="margin:0">${esc(especie.nota)}</p>` : '') +
          `${caracteristicaLista(ficha, 'e')}${caracteristicaBotaoEspecie(ficha)}${caracteristicasRemovidasHTML(ficha, 'e')}` +
          `</div>`
      : '';
  const ER = nivelMaximo(ficha) > 20 && window.EPICO.RACA[ficha.especie + (ficha.sis === '2014' && window.EPICO.RACA[ficha.especie + '_14'] ? '_14' : '')],
    titulo = ER ? [...(tracos.tr || []), [ER[0] + ' (épico)', ER[1], 25]] : tracos.tr || [],
    lv = contas.lvl,
    on = titulo.filter(x => !x[2] || lv >= x[2]),
    pr = titulo.filter(x => x[2] && lv < x[2]);
  const rr = recursosDaEspecie(ficha, tracos),
    sen = [
      tracos.dv ? 'Visão no escuro ' + tracos.dv + ' m' : '',
      rr.length ? 'Resistência: ' + rr.join(', ') : '',
      tracos.imu && tracos.imu.length ? 'Imunidade: ' + tracos.imu.join(', ') : ''
    ].filter(Boolean);
  return (
    `<div class="card"><h3>Traços de ${esc(especie.n)} ${especie.pk ? seloHTML(especie.pk) : ''}` +
    `<a class="btn sm ghost" href="#tomo/especies/${esc(encodeURIComponent(ficha.especie))}${ficha.sis === '2014' ? '/2014' : ''}` +
    `">📚 Estudar</a></h3>` +
    (tracos.esc
      ? `<div style="margin-bottom:10px"><label for="espesc">${tracos.esc.lab}</label>` +
        `<select id="espesc" data-f="espEsc" data-r><option value="">— escolher —</option>` +
        Object.entries(tracos.esc.op)
          .map(([k, v]) => `<option value="${k}"${ficha.espEsc === k ? ' selected' : ''}>${v[0]}${v[1] ? ` (${v[1]})` : ''}</option>`)
          .join('') +
        `</select></div>`
      : '') +
    (sen.length ? `<p class="mute" style="font-size:14px;margin-top:0">${esc(sen.join(' · '))}</p>` : '') +
    on
      .map(traco => {
        const kk = 'e:' + ficha.especie + ':' + traco[0],
          ov = (ficha.txt || {})[kk],
          fe = edicaoDaCaracteristica(ficha, kk);
        if (fe.off) return '';
        return (
          `<div class="ft"><span class="lv">${traco[2] || '—'}</span><div><b data-a="togdesc">${esc(fe.n || traco[0])}</b>` +
          (ov != null || (ficha.fe && ficha.fe[kk]) ? ' <em>· editada</em>' : '') +
          marcaDeAreaEditada(ficha, fe.n || traco[0]) +
          `<p>${esc(ov != null ? ov : traco[1])}</p>` +
          (/truque|magias\b|conjura/i.test(traco[1]) && /linhagem|truque|legado|heran|magia|psi[ôo]nic|infernal/i.test(traco[0])
            ? `<button class="btn sm" data-a="catmag" data-l="${/de mago/i.test(traco[1]) ? 'mago' : ''}" data-tag="${esc(especie.n)}"` +
              ` data-livre="1">✨ Escolher magia da espécie</button>`
            : '') +
          `</div><div class="col-x">` +
          botaoDaAreaHTML(ficha, fe.n || traco[0], ov != null ? ov : traco[1]) +
          `<button class="x" data-a="edtx" data-t="txt" data-k="${esc(kk)}" data-o="${esc(traco[1])}" data-n="${esc(traco[0])}"` +
          ` aria-label="Editar ${esc(traco[0])}" title="Editar nome, texto e usos">✎</button>` +
          `<button class="x" data-a="ferem" data-k="${esc(kk)}" data-n="${esc(fe.n || traco[0])}"` +
          ` aria-label="Remover ${esc(fe.n || traco[0])}" title="Remover da ficha">×</button></div></div>`
        );
      })
      .join('') +
    (pr.length ? `<p class="mute" style="font-size:14px;margin:10px 0 0">${pr.map(x => 'No nível ' + x[2] + ': ' + x[0]).join(' · ')}.</p>` : '') +
    ((tracos.rs || []).length ? '<p class="mute" style="font-size:14px;margin:10px 0 0">Usos ficam em Recursos, na aba Combate.</p>' : '') +
    `${caracteristicaLista(ficha, 'e')}${caracteristicaBotaoEspecie(ficha)}${caracteristicasRemovidasHTML(ficha, 'e')}${especieExtrasHTML(ficha, contas, tracos, especie)}` +
    `</div>`
  );
}
function especieExtrasHTML(ficha, contas, tracos, sp) {
  let html = '';
  const nivel = contas.lvl;
  if ((tracos.mag || []).length)
    html +=
      `<div style="margin-top:10px"><b style="font-size:14px">Magias da espécie</b>` +
      tracos.mag
        .map((m, i) => {
          const tem = ficha.magias.some(x => String(x.nome).toLowerCase() === m.n.toLowerCase()),
            ok = nivel >= m.nv,
            d = MAGIAS_DND.porNome[m.n.toLowerCase()];
          return (
            `<div class="row" style="gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)">` +
            `<span style="flex:1;min-width:0">${esc(m.n)} <span class="mute" style="font-size:13px">· ` +
            (m.u === 'vontade' ? 'normal' : m.u === 'curto' ? '1×/descanso curto' : m.u === 'pb' ? contas.pb + '×/descanso longo' : '1×/descanso longo') +
            `${m.nv > 1 ? ' · nível ' + m.nv : ''}${d ? '' : ' · não está no catálogo'}</span></span>` +
            (tem ? '<span class="mute">✓ na ficha</span>' : ok && d ? `<button class="btn sm" data-a="espmag" data-v="${i}">+ Na ficha</button>` : '') +
            `</div>`
          );
        })
        .join('') +
      `</div>`;
  if ((tracos.nat || []).length)
    html +=
      `<div style="margin-top:10px"><b style="font-size:14px">Ataques naturais</b>` +
      tracos.nat
        .map((a, i) => {
          const tem = ficha.armas.some(x => x.nome === a.n);
          return (
            `<div class="row" style="gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)">` +
            `<span style="flex:1">${esc(a.n)} ` +
            `<span class="mute" style="font-size:13px">· ${esc(a.dado)} ${esc(a.tipo)}</span></span>` +
            (tem ? '<span class="mute">✓ nas armas</span>' : `<button class="btn sm" data-a="espnat" data-v="${i}">+ Nas armas</button>`) +
            `</div>`
          );
        })
        .join('') +
      `</div>`;
  return html;
}
