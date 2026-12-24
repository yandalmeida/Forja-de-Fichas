function desenhaSubida() {
  const f = fichaAberta(),
    c = calcula(f);
  const novo = subidaDeNivel.ci < 0,
    cls = novo ? subidaDeNivel.nc : f.classes[subidaDeNivel.ci].c,
    cur0 = novo ? null : f.classes[subidaDeNivel.ci],
    nv = novo ? 1 : +cur0.n + 1;
  const needSub = !novo && nv >= REGRAS_DND.subNv(cls, f.sis) && !cur0.sk,
    sk = needSub ? subidaDeNivel.sk : cur0 ? cur0.sk : '';
  const d = CLASSES[cls].d,
    avg = d / 2 + 1,
    asi = REGRAS_DND.asiEm(cls, nv, f.sis),
    epic = nv === 19 && f.sis !== '2014';
  const gains = REGRAS_DND.doNivel(cls, nv, sk, f.sis).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica/.test(t.n));
  const livres = Object.keys(CLASSES).filter(k => !f.classes.some(x => x.c === k) && especieLiberada(f, CLASSES[k]));
  if (livres.length && !livres.includes(subidaDeNivel.nc)) subidaDeNivel.nc = livres[0]; // o que está marcado na tela é o que entra na ficha
  const attrOpts = sel => ATRIBUTOS.map(a => `<option value="${a}"${a === sel ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]} (${f.attr[a]})</option>`).join('');
  let h =
    `<h3>Subir para o nível ${c.lvl + 1}</h3>
 <div><label for="lu-ci">Em qual classe?</label><select id="lu-ci" data-lu="ci" data-r>` +
    f.classes
      .map(
        (x, i) =>
          `<option value="${i}"${subidaDeNivel.ci === i ? ' selected' : ''}${CLASSES[x.c].max && +x.n >= CLASSES[x.c].max ? ' disabled' : ''}>${esc(CLASSES[x.c].n)} (${x.n} →` +
          ` ${+x.n + 1})${CLASSES[x.c].max && +x.n >= CLASSES[x.c].max ? ' · nível máximo' : ''}</option>`
      )
      .join('') +
    (livres.length ? `<option value="-1"${novo ? ' selected' : ''}>Nova classe (multiclasse)…</option>` : '') +
    `</select>
` +
    (` ` +
      (novo
        ? `<select data-lu="nc" data-r style="margin-top:6px" aria-label="Nova classe">` +
          livres
            .map(
              k => `<option value="${k}"${k === subidaDeNivel.nc ? ' selected' : ''}>${esc(CLASSES[k].n + (CLASSES[k].prest ? ' (prestígio)' : ''))}</option>`
            )
            .join('') +
          `</select>` +
          (CLASSES[subidaDeNivel.nc] && CLASSES[subidaDeNivel.nc].prest
            ? `<p class="mute" style="font-size:13px;margin:4px 0 0">Pré-requisitos: ${esc((REGRAS_DND.FEAT[subidaDeNivel.nc][0] || [])[2] || '')}</p>`
            : '') +
          `<p` +
          ` class="mute" style="font-size:13px;margin:4px 0 0">Multiclasse exige 13 no atributo principal das duas classes (regra opcional do mestre).</p>`
        : '') +
      `</div>
`) +
    ` <section>` +
    (`<label>Pontos de Vida (d${d} ${comSinal(c.m.con)} CON)</label><div class="seg"><button data-a="luset" data-k="hp" data-v="media" class="` +
      `${subidaDeNivel.hp === 'media' ? 'on' : ''}">Média:` +
      ` +${Math.max(1, avg + c.m.con)}</button>`) +
    `<button data-a="luset" data-k="hp" data-v="rolar" class="${subidaDeNivel.hp === 'rolar' ? 'on' : ''}">Rolar d${d}</button>` +
    (`</div>
 ` +
      (subidaDeNivel.hp === 'rolar'
        ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-a="luroll" data-v="${d}">${subidaDeNivel.roll ? 'Rolar de novo' : 'Rolar'}</button>` +
          (subidaDeNivel.roll
            ? `<span>Resultado <b>${subidaDeNivel.roll}</b> ${comSinal(c.m.con)} = <b>+${Math.max(1, subidaDeNivel.roll + c.m.con)} PV</b></span>`
            : '') +
          `</div>`
        : '') +
      `</section>`);
  if (needSub)
    h +=
      `<section><label for="lu-sk">${termoDoModo('subclasse', f)} de ${esc(CLASSES[cls].n)}</label><select id="lu-sk" data-lu="sk" data-r>` +
      `${opcoesDeSubclasse(cls, subidaDeNivel.sk, f)}</select>` +
      (subidaDeNivel.sk === 'custom'
        ? `<input data-lu="subTxt" value="${esc(subidaDeNivel.subTxt)}" placeholder="Nome da subclasse (ex.: Espadachim)" style="margin-top:6px" aria-label="Nome da subclasse">`
        : '') +
      (subidaDeNivel.err === 'sub' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha a subclasse.</p>' : '') +
      `</section>`;
  if (asi)
    h +=
      `<section><label>Aumento no Valor de Atributo</label><div class="seg"><button data-a="luset" data-k="asi" data-v="2" class="${subidaDeNivel.asi === '2' ? 'on' : ''}">+2` +
      ` em um</button>` +
      `<button data-a="luset" data-k="asi" data-v="11" class="${subidaDeNivel.asi === '11' ? 'on' : ''}">+1 em dois</button>` +
      `<button data-a="luset" data-k="asi" data-v="tal" class="${subidaDeNivel.asi === 'tal' ? 'on' : ''}">Talento</button>` +
      (`</div>
  <div class="mini" style="margin-top:8px">` +
        (subidaDeNivel.asi === 'tal'
          ? `<p class="mute" style="margin:0">Você escolhe o talento no próximo passo, e a ficha aplica os efeitos dele.</p>`
          : `<select data-lu="a1" data-r aria-label="Atributo">${attrOpts(subidaDeNivel.a1)}</select>` +
            (subidaDeNivel.asi === '11' ? `<select data-lu="a2" data-r aria-label="Segundo atributo">${attrOpts(subidaDeNivel.a2)}</select>` : '')) +
        `</div>` +
        (subidaDeNivel.err === 'asi' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha dois atributos diferentes.</p>' : '') +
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
    abreJanela(h);
    $('#modalroot .modal>div').classList.add('lu');
  }
}
function aplicaSubida() {
  const f = fichaAberta(),
    old = calcula(f).pv;
  const novo = subidaDeNivel.ci < 0,
    cls = novo ? subidaDeNivel.nc : f.classes[subidaDeNivel.ci].c;
  const nv = novo ? 1 : +f.classes[subidaDeNivel.ci].n + 1,
    needSub = !novo && nv >= REGRAS_DND.subNv(cls, f.sis) && !f.classes[subidaDeNivel.ci].sk;
  if (needSub && !subidaDeNivel.sk) {
    subidaDeNivel.err = 'sub';
    desenhaSubida();
    return;
  }
  if (REGRAS_DND.asiEm(cls, nv, f.sis) && subidaDeNivel.asi === '11' && subidaDeNivel.a1 === subidaDeNivel.a2) {
    subidaDeNivel.err = 'asi';
    desenhaSubida();
    return;
  }
  let cl;
  if (novo) {
    cl = { c: cls, n: 1, sk: '', sub: '' };
    f.classes.push(cl);
  } else {
    cl = f.classes[subidaDeNivel.ci];
    cl.n = nv;
  }
  const d = CLASSES[cls].d;
  const hbx = subidaDeNivel.hp === 'rolar' && subidaDeNivel.roll ? subidaDeNivel.roll - (d / 2 + 1) : 0;
  if (hbx) f.pv.bonus = (+f.pv.bonus || 0) + hbx;
  if (needSub) {
    cl.sk = subidaDeNivel.sk;
    cl.sub = nomeDaSubclasse(cls, subidaDeNivel.sk, subidaDeNivel.subTxt.trim() || 'Homebrew');
  }
  const a0 = { ...f.attr },
    add = (a, v, cap) => (f.attr[a] = Math.min(cap, f.attr[a] + v));
  let pick =
    REGRAS_DND.asiEm(cls, nv, f.sis) && subidaDeNivel.asi === 'tal'
      ? ['origem', 'geral', 'estilo', 'racial']
      : nv === 19 && f.sis !== '2014'
        ? ['epica']
        : null;
  if (!pick && f.sis !== '2014' && REGRAS_DND.doNivel(cls, nv, (f.classes.find(x => x.c === cls) || {}).sk, f.sis).some(t => t.n === 'Estilo de Luta'))
    pick = ['estilo'];
  if (REGRAS_DND.asiEm(cls, nv, f.sis)) {
    if (subidaDeNivel.asi === '2') add(subidaDeNivel.a1, 2, 20);
    else if (subidaDeNivel.asi === '11') {
      add(subidaDeNivel.a1, 1, 20);
      add(subidaDeNivel.a2, 1, 20);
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
  const c = calcula(f);
  if (c.pv > old) f.pv.atual += c.pv - old;
  {
    const at = {};
    ATRIBUTOS.forEach(a => {
      if (f.attr[a] !== a0[a]) at[a] = f.attr[a] - a0[a];
    });
    f.nvh = [...(f.nvh || []), { c: cls, n: nv, L: c.lvl, at, ...(hbx ? { hb: hbx } : {}) }].slice(-40);
  }
  const gains = REGRAS_DND.doNivel(cls, nv, cl.sk, f.sis)
    .filter(t => !t.sub)
    .map(t => t.n);
  salvaFicha(f);
  fechaJanela();
  subidaDeNivel = null;
  abaDaFicha = 'carac';
  desenhaFicha();
  mostraRolagem({ label: `${CLASSES[cls].n} ${nv}`, total: 'Nível ' + c.lvl, det: esc(gains.join(' · ') || 'PV e bônus atualizados') });
  const clx = f.classes.find(x => x.c === cls),
    gsp = periciasGanhas(f.sis, cls, nv, clx && clx.sk, f.classes[0].c === cls);
  const fpick = pick ? () => abreEscolhaDeTalento({ src: 'Nível ' + c.lvl, cats: pick }) : null;
  if (gsp.length) abreEscolhaDePericias(gsp, fpick);
  else if (fpick) fpick();
}
function abreEscolhaDePericias(gs, depois) {
  escolhaDePericias = { gs, sel: {}, depois };
  desenhaPericiasNovas();
}
function desenhaPericiasNovas() {
  const f = fichaAberta(),
    prof = new Set([...Object.keys(f.skills).filter(k => f.skills[k] >= 1), ...Object.keys(f.ferr || {}).map(k => 't:' + k)]);
  abreJanela(
    `<h3>Perícias do novo nível</h3><p class="mute" style="margin-top:0;font-size:14px">Especialização dobra o bônus de proficiência em perícias` +
      ` em que você já é proficiente.</p>${periciasEmFichasHTML(escolhaDePericias.gs, escolhaDePericias.sel, prof, 'pgp', [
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
  const f = fichaAberta(),
    x = f.classes[i],
    subs = Object.fromEntries(Object.entries(REGRAS_DND.SUB[x.c] || {}).filter(([, v]) => pacoteLiberado(f, v)));
  abreJanela(
    `<h3>${termoDoModo('subclasse', f)} de ${esc(CLASSES[x.c].n)}</h3>${Object.entries(subs)
      .map(
        ([k, s]) =>
          `<button class="card" data-a="setsub" data-k="${i}" data-v="${k}" style="text-align:left;cursor:pointer">` +
          `<b style="font-size:17px">${esc(s.n)}</b> ${seloHTML(s.pk)}<span class="mute" style="font-size:13px">${esc(etiquetaDoLivro(s.pk, f))}</span>` +
          `<div class="mute" style="font-size:14px">${esc(
            s.f
              .filter(t => t[0] === REGRAS_DND.subNv(x.c, f.sis))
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
