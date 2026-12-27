function escolhasDoNivelHTML(ficha, contas, novo, livres, passo) {
  const podem = passo ? passo.lado.map(({ i }) => i) : ficha.classes.map((_, i) => i);
  return (
    `<h3>Subir para o nível ${passo ? passo.alvo : contas.lvl + 1}</h3>\n ` +
    (passo ? `<p class="mute" style="margin-top:0">Gestalt: passo ${passo.ultimo ? 2 : 1} de 2, um nível em cada lado.</p>` : '') +
    `<div><label for="lu-ci">Em qual classe?</label>` +
    `<select id="lu-ci" data-lu="ci" data-r>` +
    ficha.classes
      .map(
        (x, i) =>
          podem.includes(i) &&
          `<option value="${i}"${subidaDeNivel.ci === i ? ' selected' : ''}` +
            (CLASSES[x.c].max && +x.n >= CLASSES[x.c].max ? ' disabled' : '') +
            `>${esc(CLASSES[x.c].n)} (${x.n} → ${+x.n + 1})` +
            (CLASSES[x.c].max && +x.n >= CLASSES[x.c].max ? ' · nível máximo' : '') +
            `</option>`
      )
      .filter(Boolean)
      .join('') +
    (livres.length ? `<option value="-1"${novo ? ' selected' : ''}>Nova classe (multiclasse)…</option>` : '') +
    `</select>\n ` +
    (novo
      ? `<select data-lu="nc" data-r style="margin-top:6px" aria-label="Nova classe">` +
        livres
          .map(k => `<option value="${k}"${k === subidaDeNivel.nc ? ' selected' : ''}>${esc(CLASSES[k].n + (CLASSES[k].prest ? ' (prestígio)' : ''))}</option>`)
          .join('') +
        `</select>` +
        (CLASSES[subidaDeNivel.nc] && CLASSES[subidaDeNivel.nc].prest
          ? `<p class="mute" style="font-size:13px;margin:4px 0 0">Pré-requisitos: ${esc((REGRAS_DND.FEAT[subidaDeNivel.nc][0] || [])[2] || '')}</p>`
          : '') +
        `<p class="mute" style="font-size:13px;margin:4px 0 0">Multiclasse exige 13 no atributo principal das duas classes` +
        ` (regra opcional do mestre).</p>`
      : '') +
    `</div>`
  );
}
/* PV do nível; em gestalt aparecem no segundo passo, com o maior dado dos dois lados */
function pvDoNivelHTML(contas, dado, passo) {
  if (passo && !passo.ultimo)
    return `<section><label>Pontos de Vida</label><p class="mute" style="margin:0">Você escolhe no próximo passo, com o maior dado dos dois lados.</p></section>`;
  const comCon = valor => Math.max(1, valor + contas.m.con);
  const rolado = subidaDeNivel.roll;
  return (
    `<section><label>Pontos de Vida (d${dado} ${comSinal(contas.m.con)} CON)</label><div class="seg">` +
    `<button data-a="luset" data-k="hp" data-v="media" class="${subidaDeNivel.hp === 'media' ? 'on' : ''}">Média: +${comCon(dado / 2 + 1)}</button>` +
    `<button data-a="luset" data-k="hp" data-v="rolar" class="${subidaDeNivel.hp === 'rolar' ? 'on' : ''}">Rolar d${dado}</button></div>` +
    (subidaDeNivel.hp === 'rolar'
      ? `<div class="row" style="margin-top:8px">` +
        `<button class="btn sm" data-a="luroll" data-v="${dado}">${rolado ? 'Rolar de novo' : 'Rolar'}</button>` +
        (rolado ? `<span>Resultado <b>${rolado}</b> ${comSinal(contas.m.con)} = <b>+${comCon(rolado)} PV</b></span>` : '') +
        `</div>`
      : '') +
    `</section>`
  );
}
function desenhaSubida() {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    passo = preparaPassoDaSubida(ficha); // gestalt (041)
  const novo = subidaDeNivel.ci < 0,
    cls = novo ? subidaDeNivel.nc : ficha.classes[subidaDeNivel.ci].c,
    cur0 = novo ? null : ficha.classes[subidaDeNivel.ci],
    nv = novo ? 1 : +cur0.n + 1;
  const needSub = !novo && nv >= REGRAS_DND.subNv(cls, ficha.sis) && !cur0.sk,
    sk = needSub ? subidaDeNivel.sk : cur0 ? cur0.sk : '';
  const dado = Math.max(CLASSES[cls].d, passo ? passo.dadoDoOutro : 0),
    asi = !subidaDeNivel.semAumento && REGRAS_DND.asiEm(cls, nv, ficha.sis),
    epic = !subidaDeNivel.semAumento && nv === 19 && ficha.sis !== '2014';
  const gains = REGRAS_DND.doNivel(cls, nv, sk, edicaoDaClasse(ficha, cls, sk)).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica/.test(t.n));
  const livres = Object.keys(CLASSES).filter(k => !ficha.classes.some(x => x.c === k) && especieLiberada(ficha, CLASSES[k]));
  if (livres.length && !livres.includes(subidaDeNivel.nc)) subidaDeNivel.nc = livres[0]; // o que está marcado na tela é o que entra na ficha
  const attrOpts = sel => ATRIBUTOS.map(a => `<option value="${a}"${a === sel ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]} (${ficha.attr[a]})</option>`).join('');
  let html = escolhasDoNivelHTML(ficha, contas, novo, livres, passo) + pvDoNivelHTML(contas, dado, passo);
  if (subidaDeNivel.semAumento && daAumento(ficha, cls, nv))
    html += `<section><label>Aumento no Valor de Atributo</label><p class="mute" style="margin:0">Os dois lados dão neste nível: conta uma vez só, e você já escolheu.</p></section>`;
  if (needSub)
    html +=
      `<section><label for="lu-sk">${termoDoModo('subclasse', ficha)} de ${esc(CLASSES[cls].n)}</label>` +
      `<select id="lu-sk" data-lu="sk" data-r>${opcoesDeSubclasse(cls, subidaDeNivel.sk, ficha)}</select>` +
      (subidaDeNivel.sk === 'custom'
        ? `<input data-lu="subTxt" value="${esc(subidaDeNivel.subTxt)}" placeholder="Nome da subclasse (ex.: Espadachim)"` +
          ` style="margin-top:6px" aria-label="Nome da subclasse">`
        : '') +
      (subidaDeNivel.err === 'sub' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha a subclasse.</p>' : '') +
      `</section>`;
  if (asi)
    html +=
      `<section><label>Aumento no Valor de Atributo</label><div class="seg">` +
      `<button data-a="luset" data-k="asi" data-v="2" class="${subidaDeNivel.asi === '2' ? 'on' : ''}">+2 em um</button>` +
      `<button data-a="luset" data-k="asi" data-v="11" class="${subidaDeNivel.asi === '11' ? 'on' : ''}">+1 em dois</button>` +
      `<button data-a="luset" data-k="asi" data-v="tal" class="${subidaDeNivel.asi === 'tal' ? 'on' : ''}">Talento</button>` +
      `</div>\n  <div class="mini" style="margin-top:8px">` +
      (subidaDeNivel.asi === 'tal'
        ? `<p class="mute" style="margin:0">Você escolhe o talento no próximo passo, e a ficha aplica os efeitos dele.</p>`
        : `<select data-lu="a1" data-r aria-label="Atributo">${attrOpts(subidaDeNivel.a1)}</select>` +
          (subidaDeNivel.asi === '11' ? `<select data-lu="a2" data-r aria-label="Segundo atributo">${attrOpts(subidaDeNivel.a2)}</select>` : '')) +
      `</div>` +
      (subidaDeNivel.err === 'asi' ? '<p style="color:var(--acc);margin:4px 0 0">Escolha dois atributos diferentes.</p>' : '') +
      `</section>`;
  if (epic)
    html +=
      `<section><label>Dádiva Épica</label>` +
      `<p class="mute" style="margin:0">Você escolhe a dádiva no próximo passo (ela inclui +1 em um atributo).</p></section>`;
  html +=
    `<section><label>Você ganha</label><ul class="gain">` +
    (gains.length
      ? gains.map(t => `<li><b>${esc(t.n)}</b>${t.de ? ` <span class="mute">(${esc(t.de)})</span>` : ''} — ${esc(t.t)}</li>`).join('')
      : '<li class="mute">Nenhuma característica nova além dos números (PV, proficiência, magias).</li>') +
    `</ul></section>\n <div class="row" style="justify-content:flex-end">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="luok">${passo && !passo.ultimo ? 'Continuar' : 'Confirmar nível ' + (passo ? passo.alvo : contas.lvl + 1)}</button></div>`;
  const box = $('#modalroot .modal>div');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = html;
    box.scrollTop = st;
  } else {
    abreJanela(html);
    $('#modalroot .modal>div').classList.add('lu');
  }
}
/* talento que o nível dá para escolher: as categorias que servem, ou null */
function categoriasDoTalentoGanho(ficha, classe, nivel) {
  if (subidaDeNivel.semAumento && daAumento(ficha, classe, nivel)) return null; // gestalt: já escolhido no outro lado
  if (REGRAS_DND.asiEm(classe, nivel, ficha.sis) && subidaDeNivel.asi === 'tal') return ['origem', 'geral', 'estilo', 'racial'];
  if (ficha.sis === '2014') return null;
  if (nivel === 19) return ['epica'];
  const subclasse = (ficha.classes.find(x => x.c === classe) || {}).sk;
  const ganhaEstilo = REGRAS_DND.doNivel(classe, nivel, subclasse, ficha.sis).some(t => t.n === 'Estilo de Luta');
  return ganhaEstilo ? ['estilo'] : null;
}
/* aumentos escolhidos na tela e os do 20º nível (Bárbaro, Monge de 2024, Acadêmico) */
function aumentaAtributosDaSubida(ficha, classe, nivel) {
  const aumenta = (atributo, quanto, maximo) => (ficha.attr[atributo] = Math.min(maximo, ficha.attr[atributo] + quanto));
  if (!subidaDeNivel.semAumento && REGRAS_DND.asiEm(classe, nivel, ficha.sis)) {
    if (subidaDeNivel.asi === '2') aumenta(subidaDeNivel.a1, 2, 20);
    else if (subidaDeNivel.asi === '11') {
      aumenta(subidaDeNivel.a1, 1, 20);
      aumenta(subidaDeNivel.a2, 1, 20);
    }
  }
  if (nivel !== 20) return;
  if (classe === 'barbaro') {
    const maximo = ficha.sis === '2014' ? 24 : 25;
    aumenta('for', 4, maximo);
    aumenta('con', 4, maximo);
  }
  if (classe === 'monge' && ficha.sis !== '2014') {
    aumenta('des', 4, 25);
    aumenta('sab', 4, 25);
  }
  if (classe === 'academico') aumenta('int', 4, 24);
}
function aplicaSubida() {
  const ficha = fichaAberta(),
    old = calcula(ficha).pv,
    passo = preparaPassoDaSubida(ficha);
  const novo = subidaDeNivel.ci < 0,
    cls = novo ? subidaDeNivel.nc : ficha.classes[subidaDeNivel.ci].c;
  const nv = novo ? 1 : +ficha.classes[subidaDeNivel.ci].n + 1,
    needSub = !novo && nv >= REGRAS_DND.subNv(cls, ficha.sis) && !ficha.classes[subidaDeNivel.ci].sk;
  if (needSub && !subidaDeNivel.sk) {
    subidaDeNivel.err = 'sub';
    desenhaSubida();
    return;
  }
  if (!subidaDeNivel.semAumento && REGRAS_DND.asiEm(cls, nv, ficha.sis) && subidaDeNivel.asi === '11' && subidaDeNivel.a1 === subidaDeNivel.a2) {
    subidaDeNivel.err = 'asi';
    desenhaSubida();
    return;
  }
  let cl;
  if (novo) {
    cl = { c: cls, n: 1, sk: '', sub: '', ...(passo ? { lado: passo.lado[0].classe.lado } : {}) };
    ficha.classes.push(cl);
  } else {
    cl = ficha.classes[subidaDeNivel.ci];
    cl.n = nv;
  }
  const d = Math.max(CLASSES[cls].d, passo ? passo.dadoDoOutro : 0);
  const hbx = subidaDeNivel.hp === 'rolar' && subidaDeNivel.roll && (!passo || passo.ultimo) ? subidaDeNivel.roll - (d / 2 + 1) : 0;
  if (hbx) ficha.pv.bonus = (+ficha.pv.bonus || 0) + hbx;
  if (needSub) {
    cl.sk = subidaDeNivel.sk;
    cl.sub = nomeDaSubclasse(cls, subidaDeNivel.sk, subidaDeNivel.subTxt.trim() || 'Homebrew');
  }
  const antes = { ...ficha.attr };
  const pick = categoriasDoTalentoGanho(ficha, cls, nv);
  aumentaAtributosDaSubida(ficha, cls, nv);
  const contas = calcula(ficha);
  if (contas.pv > old) ficha.pv.atual += contas.pv - old;
  const at = {};
  ATRIBUTOS.forEach(a => {
    if (ficha.attr[a] !== antes[a]) at[a] = ficha.attr[a] - antes[a];
  });
  ficha.nvh = [...(ficha.nvh || []), { c: cls, n: nv, L: contas.lvl, at, ...(hbx ? { hb: hbx } : {}) }].slice(-40);
  const gains = REGRAS_DND.doNivel(cls, nv, cl.sk, edicaoDaClasse(ficha, cls))
    .filter(t => !t.sub)
    .map(t => t.n);
  salvaFicha(ficha);
  fechaJanela();
  subidaDeNivel = null;
  abaDaFicha = 'carac';
  desenhaFicha();
  if (!passo || passo.ultimo)
    mostraRolagem({ label: `${CLASSES[cls].n} ${nv}`, total: 'Nível ' + contas.lvl, det: esc(gains.join(' · ') || 'PV e bônus atualizados') });
  const clx = ficha.classes.find(x => x.c === cls),
    gsp = periciasGanhas(ficha.sis, cls, nv, clx && clx.sk, ficha.classes[0].c === cls);
  const outroLado = passo ? () => continuaGestalt('lvl') : null; // em gestalt, o outro lado do nível abre sozinho
  const fpick = pick ? () => abreEscolhaDeTalento({ src: 'Nível ' + contas.lvl, cats: pick, depois: outroLado }) : outroLado;
  if (gsp.length) abreEscolhaDePericias(gsp, fpick);
  else if (fpick) fpick();
}
function abreEscolhaDePericias(gs, depois) {
  escolhaDePericias = { gs, sel: {}, depois };
  desenhaPericiasNovas();
}
function desenhaPericiasNovas() {
  const ficha = fichaAberta(),
    prof = new Set([...Object.keys(ficha.skills).filter(k => ficha.skills[k] >= 1), ...Object.keys(ficha.ferr || {}).map(k => 't:' + k)]);
  abreJanela(
    `<h3>Perícias do novo nível</h3>` +
      `<p class="mute" style="margin-top:0;font-size:14px">Especialização dobra o bônus de proficiência em perícias em que` +
      ` você já é proficiente.</p>` +
      periciasEmFichasHTML(escolhaDePericias.gs, escolhaDePericias.sel, prof, 'pgp', [
        ...Object.keys(ficha.skills).filter(k => ficha.skills[k] >= 2),
        ...Object.keys(ficha.ferr || {})
          .filter(k => ficha.ferr[k] >= 2)
          .map(k => 't:' + k)
      ]) +
      `<div class="row" style="justify-content:flex-end;margin-top:14px">` +
      `<button class="btn" data-a="perpok" data-v="0">Depois</button>` +
      `<button class="btn pri" data-a="perpok" data-v="1">Confirmar</button></div>`
  );
}
function escSub(i) {
  const ficha = fichaAberta(),
    classe = ficha.classes[i],
    subs = Object.fromEntries(Object.entries(REGRAS_DND.SUB[classe.c] || {}).filter(([, v]) => pacoteLiberado(ficha, v)));
  abreJanela(
    `<h3>${termoDoModo('subclasse', ficha)} de ${esc(CLASSES[classe.c].n)}</h3>` +
      Object.entries(subs)
        .map(
          ([k, s]) =>
            `<button class="card" data-a="setsub" data-k="${i}" data-v="${k}" style="text-align:left;cursor:pointer">` +
            `<b style="font-size:17px">${esc(s.n)}</b> ${seloHTML(s.pk)}` +
            `<span class="mute" style="font-size:13px">${esc(etiquetaDoLivro(s.pk, ficha))}</span>` +
            `<div class="mute" style="font-size:14px">` +
            esc(
              s.f
                .filter(t => t[0] === REGRAS_DND.subNv(classe.c, ficha.sis))
                .map(t => t[1])
                .join(' · ')
            ) +
            `</div></button>`
        )
        .join('') +
      `\n <div class="card"><b>Outra / homebrew</b><div class="expr" style="margin-top:8px">` +
      `<input id="subtxt" placeholder="Nome (ex.: Espadachim)" aria-label="Nome da subclasse">` +
      `<button class="btn" data-a="setsub" data-k="${i}" data-v="custom">Usar</button></div>` +
      `<p class="mute" style="font-size:13px;margin:6px 0 0">Depois adicione as características dela na aba Características.` +
      `</p></div>\n <div class="row" style="justify-content:flex-end">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}
