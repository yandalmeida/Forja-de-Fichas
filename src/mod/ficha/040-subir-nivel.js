function renderLu() {
  const f = F(),
    c = calc(f);
  const novo = lu.ci < 0,
    cls = novo ? lu.nc : f.classes[lu.ci].c,
    cur0 = novo ? null : f.classes[lu.ci],
    nv = novo ? 1 : +cur0.n + 1;
  const needSub = !novo && nv >= R.subNv(cls, f.sis) && !cur0.sk,
    sk = needSub ? lu.sk : cur0 ? cur0.sk : '';
  const d = CL[cls].d,
    avg = d / 2 + 1,
    asi = R.asiEm(cls, nv, f.sis),
    epic = nv === 19 && f.sis !== '2014';
  const gains = R.doNivel(cls, nv, sk, f.sis).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica/.test(t.n));
  const livres = Object.keys(CL).filter(k => !f.classes.some(x => x.c === k) && spOk(f, CL[k]));
  if (livres.length && !livres.includes(lu.nc)) lu.nc = livres[0]; // o que está marcado na tela é o que entra na ficha
  const attrOpts = sel => A.map(a => `<option value="${a}"${a === sel ? ' selected' : ''}>${AN[a]} (${f.attr[a]})</option>`).join('');
  let h =
    `<h3>Subir para o nível ${c.lvl + 1}</h3>
 <div><label for="lu-ci">Em qual classe?</label><select id="lu-ci" data-lu="ci" data-r>` +
    f.classes
      .map(
        (x, i) =>
          `<option value="${i}"${lu.ci === i ? ' selected' : ''}${CL[x.c].max && +x.n >= CL[x.c].max ? ' disabled' : ''}>${esc(CL[x.c].n)} (${x.n} →` +
          ` ${+x.n + 1})${CL[x.c].max && +x.n >= CL[x.c].max ? ' · nível máximo' : ''}</option>`
      )
      .join('') +
    (livres.length ? `<option value="-1"${novo ? ' selected' : ''}>Nova classe (multiclasse)…</option>` : '') +
    `</select>
` +
    (` ` +
      (novo
        ? `<select data-lu="nc" data-r style="margin-top:6px" aria-label="Nova classe">` +
          livres.map(k => `<option value="${k}"${k === lu.nc ? ' selected' : ''}>${esc(CL[k].n + (CL[k].prest ? ' (prestígio)' : ''))}</option>`).join('') +
          `</select>` +
          (CL[lu.nc] && CL[lu.nc].prest
            ? `<p class="mute" style="font-size:13px;margin:4px 0 0">Pré-requisitos: ${esc((R.FEAT[lu.nc][0] || [])[2] || '')}</p>`
            : '') +
          `<p` +
          ` class="mute" style="font-size:13px;margin:4px 0 0">Multiclasse exige 13 no atributo principal das duas classes (regra opcional do mestre).</p>`
        : '') +
      `</div>
`) +
    ` <section>` +
    (`<label>Pontos de Vida (d${d} ${sg(c.m.con)} CON)</label><div class="seg"><button data-a="luset" data-k="hp" data-v="media" class="` +
      `${lu.hp === 'media' ? 'on' : ''}">Média:` +
      ` +${Math.max(1, avg + c.m.con)}</button>`) +
    `<button data-a="luset" data-k="hp" data-v="rolar" class="${lu.hp === 'rolar' ? 'on' : ''}">Rolar d${d}</button>` +
    (`</div>
 ` +
      (lu.hp === 'rolar'
        ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-a="luroll" data-v="${d}">${lu.roll ? 'Rolar de novo' : 'Rolar'}</button>` +
          (lu.roll ? `<span>Resultado <b>${lu.roll}</b> ${sg(c.m.con)} = <b>+${Math.max(1, lu.roll + c.m.con)} PV</b></span>` : '') +
          `</div>`
        : '') +
      `</section>`);
  if (needSub)
    h +=
      `<section><label for="lu-sk">${termoDoModo('subclasse', f)} de ${esc(CL[cls].n)}</label><select id="lu-sk" data-lu="sk" data-r>` +
      `${subOpts(cls, lu.sk, f)}</select>` +
      (lu.sk === 'custom'
        ? `<input data-lu="subTxt" value="${esc(lu.subTxt)}" placeholder="Nome da subclasse (ex.: Espadachim)" style="margin-top:6px" aria-label="Nome da subclasse">`
        : '') +
      (lu.err === 'sub' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha a subclasse.</p>' : '') +
      `</section>`;
  if (asi)
    h +=
      `<section><label>Aumento no Valor de Atributo</label><div class="seg"><button data-a="luset" data-k="asi" data-v="2" class="${lu.asi === '2' ? 'on' : ''}">+2` +
      ` em um</button>` +
      `<button data-a="luset" data-k="asi" data-v="11" class="${lu.asi === '11' ? 'on' : ''}">+1 em dois</button>` +
      `<button data-a="luset" data-k="asi" data-v="tal" class="${lu.asi === 'tal' ? 'on' : ''}">Talento</button>` +
      (`</div>
  <div class="mini" style="margin-top:8px">` +
        (lu.asi === 'tal'
          ? `<p class="mute" style="margin:0">Você escolhe o talento no próximo passo, e a ficha aplica os efeitos dele.</p>`
          : `<select data-lu="a1" data-r aria-label="Atributo">${attrOpts(lu.a1)}</select>` +
            (lu.asi === '11' ? `<select data-lu="a2" data-r aria-label="Segundo atributo">${attrOpts(lu.a2)}</select>` : '')) +
        `</div>` +
        (lu.err === 'asi' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha dois atributos diferentes.</p>' : '') +
        `</section>`);
  if (epic)
    h += `<section><label>Dádiva Épica</label><p class="mute" style="margin:0">Você escolhe a dádiva no próximo passo (ela inclui +1 em um atributo).</p></section>`;
  h +=
    `<section><label>Você ganha</label><ul class="gain">` +
    (gains.length
      ? gains.map(t => `<li><b>${esc(t.n)}</b>${t.de ? ` <span class="mute">(${esc(t.de)})</span>` : ''} — ${esc(t.t)}</li>`).join('')
      : '<li class="mute">Nenhuma característica nova além dos números (PV, proficiência, magias).</li>') +
    `</ul>` +
    `</section>
 <div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="luok">Confirmar nível ${c.lvl + 1}</button></div>`;
  const box = $('#modalroot .modal>div');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = h;
    box.scrollTop = st;
  } else {
    modal(h);
    $('#modalroot .modal>div').classList.add('lu');
  }
}
function aplicaLu() {
  const f = F(),
    old = calc(f).pv;
  const novo = lu.ci < 0,
    cls = novo ? lu.nc : f.classes[lu.ci].c;
  const nv = novo ? 1 : +f.classes[lu.ci].n + 1,
    needSub = !novo && nv >= R.subNv(cls, f.sis) && !f.classes[lu.ci].sk;
  if (needSub && !lu.sk) {
    lu.err = 'sub';
    renderLu();
    return;
  }
  if (R.asiEm(cls, nv, f.sis) && lu.asi === '11' && lu.a1 === lu.a2) {
    lu.err = 'asi';
    renderLu();
    return;
  }
  let cl;
  if (novo) {
    cl = { c: cls, n: 1, sk: '', sub: '' };
    f.classes.push(cl);
  } else {
    cl = f.classes[lu.ci];
    cl.n = nv;
  }
  const d = CL[cls].d;
  const hbx = lu.hp === 'rolar' && lu.roll ? lu.roll - (d / 2 + 1) : 0;
  if (hbx) f.pv.bonus = (+f.pv.bonus || 0) + hbx;
  if (needSub) {
    cl.sk = lu.sk;
    cl.sub = subNome(cls, lu.sk, lu.subTxt.trim() || 'Homebrew');
  }
  const a0 = { ...f.attr },
    add = (a, v, cap) => (f.attr[a] = Math.min(cap, f.attr[a] + v));
  let pick = R.asiEm(cls, nv, f.sis) && lu.asi === 'tal' ? ['origem', 'geral', 'estilo', 'racial'] : nv === 19 && f.sis !== '2014' ? ['epica'] : null;
  if (!pick && f.sis !== '2014' && R.doNivel(cls, nv, (f.classes.find(x => x.c === cls) || {}).sk, f.sis).some(t => t.n === 'Estilo de Luta'))
    pick = ['estilo'];
  if (R.asiEm(cls, nv, f.sis)) {
    if (lu.asi === '2') add(lu.a1, 2, 20);
    else if (lu.asi === '11') {
      add(lu.a1, 1, 20);
      add(lu.a2, 1, 20);
    }
  }
  if (nv === 20 && cls === 'barbaro') {
    const cap = f.sis === '2014' ? 24 : 25;
    add('for', 4, cap);
    add('con', 4, cap);
  }
  if (nv === 20 && cls === 'monge' && f.sis !== '2014') {
    add('des', 4, 25);
    add('sab', 4, 25);
  }
  if (nv === 20 && cls === 'academico') add('int', 4, 24);
  const c = calc(f);
  if (c.pv > old) f.pv.atual += c.pv - old;
  {
    const at = {};
    A.forEach(a => {
      if (f.attr[a] !== a0[a]) at[a] = f.attr[a] - a0[a];
    });
    f.nvh = [...(f.nvh || []), { c: cls, n: nv, L: c.lvl, at, ...(hbx ? { hb: hbx } : {}) }].slice(-40);
  }
  const gains = R.doNivel(cls, nv, cl.sk, f.sis)
    .filter(t => !t.sub)
    .map(t => t.n);
  save(f);
  closeModal();
  lu = null;
  tab = 'carac';
  renderFicha();
  show({ label: `${CL[cls].n} ${nv}`, total: 'Nível ' + c.lvl, det: esc(gains.join(' · ') || 'PV e bônus atualizados') });
  const clx = f.classes.find(x => x.c === cls),
    gsp = perGanhos(f.sis, cls, nv, clx && clx.sk, f.classes[0].c === cls);
  const fpick = pick ? () => ftPick({ src: 'Nível ' + c.lvl, cats: pick }) : null;
  if (gsp.length) perPick(gsp, fpick);
  else if (fpick) fpick();
}
function perPick(gs, depois) {
  perp = { gs, sel: {}, depois };
  renderPerp();
}
function renderPerp() {
  const f = F(),
    prof = new Set([...Object.keys(f.skills).filter(k => f.skills[k] >= 1), ...Object.keys(f.ferr || {}).map(k => 't:' + k)]);
  modal(
    `<h3>Perícias do novo nível</h3><p class="mute" style="margin-top:0;font-size:14px">Especialização dobra o bônus de proficiência em perícias` +
      ` em que você já é proficiente.</p>${perChipsHTML(perp.gs, perp.sel, prof, 'pgp', [
        ...Object.keys(f.skills).filter(k => f.skills[k] >= 2),
        ...Object.keys(f.ferr || {})
          .filter(k => f.ferr[k] >= 2)
          .map(k => 't:' + k)
      ])}<div` +
      ` class="row" style="justify-content:flex-end;margin-top:14px">` +
      `<button class="btn" data-a="perpok" data-v="0">Depois</button><button class="btn pri" data-a="perpok" data-v="1">Confirmar</button>` +
      `</div>`
  );
}
function escSub(i) {
  const f = F(),
    x = f.classes[i],
    subs = Object.fromEntries(Object.entries(R.SUB[x.c] || {}).filter(([, v]) => okPk(f, v)));
  modal(
    `<h3>${termoDoModo('subclasse', f)} de ${esc(CL[x.c].n)}</h3>${Object.entries(subs)
      .map(
        ([k, s]) =>
          `<button class="card" data-a="setsub" data-k="${i}" data-v="${k}" style="text-align:left;cursor:pointer">` +
          `<b style="font-size:17px">${esc(s.n)}</b> ${seloHTML(s.pk)}<span class="mute" style="font-size:13px">${esc(livroTag(s.pk, f))}</span>` +
          `<div class="mute" style="font-size:14px">${esc(
            s.f
              .filter(t => t[0] === R.subNv(x.c, f.sis))
              .map(t => t[1])
              .join(' · ')
          )}</div>` +
          `</button>`
      )
      .join('')}
` +
      ` <div class="card">` +
      `<b>Outra / homebrew</b><div class="expr" style="margin-top:8px"><input id="subtxt" placeholder="Nome (ex.: Espadachim)" aria-label="Nome da subclasse">` +
      (`<button class="btn" data-a="setsub" data-k="${i}" data-v="custom">Usar</button></div><p class="mute" style="font-size:13px;margin:6px` +
        ` 0 0">Depois adicione as características dela na aba Características.</p>`) +
      `</div>
 <div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `</div>`
  );
}
