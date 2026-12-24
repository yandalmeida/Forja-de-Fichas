/* ================= DESCER DE NÍVEL =================
   Cada nível ganho deixa um registro em f.nvh: {c,n,L,hb,at,sk,bf,k,pe}. Com ele a volta é exata; sem ele a ficha pergunta o que o nível tinha dado. */
let descidaDeNivel = null;
const registroDoNivel = (f, c, n) => (f.nvh || []).filter(x => x.c === c && +x.n === +n).pop();
/* valores antes das escolhas de perícia, para poder voltar */
function descidaInfo(ficha, ci) {
  const classe = ficha.classes[ci],
    n = +classe.n,
    contas = calcula(ficha),
    h = registroDoNivel(ficha, classe.c, n),
    asi = REGRAS_DND.asiEm(classe.c, n, ficha.sis) || (n === 19 && ficha.sis !== '2014'),
    L = h ? h.L : ficha.classes.length === 1 ? n : contas.lvl;
  const src = new Set(h ? ['Nível ' + L] : [CLASSES[classe.c].n + ' ' + n, ...(ficha.classes.length === 1 ? ['Nível ' + n] : [])]),
    tl = (ficha.tl || []).map((t, i) => ({ t, i })).filter(o => src.has(o.t.src));
  let at = h && h.at ? { ...h.at } : {};
  if (!h && n === 20 && classe.c === 'barbaro') at = { for: 4, con: 4 };
  if (!h && n === 20 && classe.c === 'monge' && ficha.sis !== '2014') at = { des: 4, sab: 4 };
  return {
    x: classe,
    n,
    h,
    asi,
    L,
    tl,
    at,
    perde: REGRAS_DND.doNivel(classe.c, n, classe.sk, ficha.sis).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica/.test(t.n)),
    sub: classe.sk && n - 1 < REGRAS_DND.subNv(classe.c, ficha.sis),
    fora: n === 1
  };
}
function descidaAplica(ficha, o) {
  const I = descidaInfo(ficha, o.ci),
    x = I.x,
    c0 = calcula(ficha),
    cheio = +ficha.pv.atual >= c0.pv;
  I.tl
    .filter(q => !(o.fica || []).includes(q.i))
    .map(q => q.i)
    .sort((a, b) => b - a)
    .forEach(i => tiraTalento(ficha, i));
  const at = o.at || I.at;
  for (const a in at) ficha.attr[a] = Math.max(1, (+ficha.attr[a] || 10) - (+at[a] || 0));
  if (I.h) {
    const h = I.h;
    if (h.hb) ficha.pv.bonus = (+ficha.pv.bonus || 0) - h.hb;
    for (const k in h.pe || {}) {
      const v = +h.pe[k];
      if (k.startsWith('t:')) {
        if (v) ficha.ferr[k.slice(2)] = v;
        else delete ficha.ferr[k.slice(2)];
      } else if (v) ficha.skills[k] = v;
      else delete ficha.skills[k];
    }
    ficha.nvh = ficha.nvh.filter(y => y !== h);
  }
  if (I.fora) ficha.classes.splice(o.ci, 1);
  else {
    x.n = I.n - 1;
    if (I.sub) {
      x.sk = '';
      x.sub = '';
    }
  }
  if (I.fora) ficha.hd = {};
  else if (+(ficha.hd || {})[o.ci] > x.n) ficha.hd[o.ci] = x.n;
  const contas = calcula(ficha);
  ficha.pv.atual = cheio ? contas.pv : Math.min(+ficha.pv.atual || 0, contas.pv);
  for (const k in ficha.slots || {}) ficha.slots[k] = Math.min(+ficha.slots[k] || 0, (contas.slots || [])[+k - 1] || 0);
  if (contas.pact) ficha.pactUsed = Math.min(+ficha.pactUsed || 0, +contas.pact.q || 0);
  else ficha.pactUsed = 0;
  if (o.mag) {
    const m = maiorCirculo(ficha);
    ficha.magias = (ficha.magias || []).filter(sp => !(+sp.nv > m));
  }
  return contas;
}
function desenhaDescida() {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    I = descidaInfo(ficha, descidaDeNivel.ci),
    cp = JSON.parse(JSON.stringify(ficha));
  const d = descidaAplica(cp, { ...descidaDeNivel, mag: 0, at: descidaAt(I) }),
    mx = maiorCirculo(cp),
    mg = (ficha.magias || []).filter(sp => +sp.nv > mx && +sp.nv > 0),
    perg = I.asi && !I.h && !I.tl.length,
    op = s => ATRIBUTOS.map(a => `<option value="${a}"${a === s ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]} (${ficha.attr[a]})</option>`).join('');
  const li = [
    `Pontos de Vida: ${contas.pv} → <b>${d.pv}</b>`,
    contas.pb !== d.pb ? `Proficiência: ${comSinal(contas.pb)} → <b>${comSinal(d.pb)}</b>` : '',
    I.fora ? `Sai a classe <b>${esc(CLASSES[I.x.c].n)}</b>` : '',
    I.sub ? `Sai a subclasse <b>${esc(I.x.sub || (REGRAS_DND.subDe(I.x) || {}).n || '')}</b>` : '',
    ...ATRIBUTOS.filter(a => ficha.attr[a] !== cp.attr[a]).map(a => `${NOME_DO_ATRIBUTO[a]}: ${ficha.attr[a]} → <b>${cp.attr[a]}</b>`),
    ...I.perde.map(t => '<b>' + esc(t.n) + '</b>'),
    I.h && Object.keys(I.h.pe || {}).length ? 'As perícias escolhidas neste nível voltam ao que eram' : ''
  ].filter(Boolean);
  const h =
    `<h3>Descer para o nível ${contas.lvl - 1}</h3>
 ` +
    (ficha.classes.length > 1
      ? `<div><label for="ld-ci">De qual classe?</label><select id="ld-ci" data-ld="ci">` +
        ficha.classes
          .map((x, i) => `<option value="${i}"${i === descidaDeNivel.ci ? ' selected' : ''}>${esc(CLASSES[x.c].n)} (${x.n} → ${+x.n - 1 || 'sai'})</option>`)
          .join('') +
        `</select>` +
        `</div>`
      : '') +
    `
` +
    ` <section>` +
    (`<label>O que muda</label><ul class="gain">${li.map(x => `<li>${x}</li>`).join('')}</ul></section>
 ` +
      (I.tl.length
        ? `<section><label>Talentos deste nível</label>` +
          I.tl
            .map(
              q =>
                `<label class="row ldck"><input type="checkbox" data-ldt="${q.i}"${descidaDeNivel.fica.includes(q.i) ? '' : ' checked'}> <span>Tirar <b>${esc(q.t.n)}</b></span></label>`
            )
            .join('') +
          `</section>`
        : '') +
      `
` +
      (` ` +
        (perg
          ? `<section><label for="ld-as">Este nível dava aumento de atributo. O que você tinha escolhido?</label><select id="ld-as" data-ld="as">` +
            `<option value="">Não mexer nos atributos</option><option value="2"${descidaDeNivel.as === '2' ? ' selected' : ''}>+2 em um atributo</option>` +
            (`<option value="11"${descidaDeNivel.as === '11' ? ' selected' : ''}>+1 em dois atributos</option></select>` +
              (descidaDeNivel.as
                ? `<div class="mini" style="margin-top:8px"><select data-ld="a1" aria-label="Atributo">${op(descidaDeNivel.a1)}</select>` +
                  (descidaDeNivel.as === '11' ? `<select data-ld="a2" aria-label="Segundo atributo">${op(descidaDeNivel.a2)}</select>` : '') +
                  `</div>`
                : '') +
              `<p` +
              ` class="mute" style="font-size:13px;margin:6px 0 0">Se foi um talento, remova-o depois na aba Características.</p>`) +
            `</section>`
          : '') +
        `
`) +
      (` ` +
        (mg.length
          ? `<section><label class="row ldck"><input type="checkbox" data-ld="mag"${descidaDeNivel.mag ? ' checked' : ''}> <span>Tirar ` +
            `${mg.length === 1 ? 'a magia' : 'as ' + mg.length + ' magias'} de` +
            ` círculo que você não alcança mais <small class="mute">(${esc(
              mg
                .slice(0, 6)
                .map(x => x.nome)
                .join(', ')
            )}${mg.length > 6 ? '…' : ''})</small>` +
            `</span></label></section>`
          : '') +
        `
`) +
      ` <div class="row" style="justify-content:flex-end">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="ldok">Confirmar nível ${contas.lvl - 1}</button>` +
    `</div>`;
  const box = $('#modalroot .modal>div.lu');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = h;
    box.scrollTop = st;
  } else {
    abreJanela(h);
    $('#modalroot .modal>div').classList.add('lu');
  }
}
const descidaAt = I => {
  const o = { ...I.at };
  if (I.asi && !I.h && !I.tl.length && descidaDeNivel.as) {
    if (descidaDeNivel.as === '2') o[descidaDeNivel.a1] = (o[descidaDeNivel.a1] || 0) + 2;
    else if (descidaDeNivel.a1 !== descidaDeNivel.a2) [descidaDeNivel.a1, descidaDeNivel.a2].forEach(a => (o[a] = (o[a] || 0) + 1));
  }
  return o;
};
document.addEventListener('change', e => {
  const alvoDoClique = e.target;
  if (!descidaDeNivel || !$('#modalroot .lu')) return;
  if (alvoDoClique.dataset.ldt !== undefined) {
    const i = +alvoDoClique.dataset.ldt;
    descidaDeNivel.fica = alvoDoClique.checked ? descidaDeNivel.fica.filter(x => x !== i) : [...descidaDeNivel.fica, i];
    desenhaDescida();
  } else if (alvoDoClique.dataset.ld) {
    const k = alvoDoClique.dataset.ld;
    if (k === 'ci') {
      descidaDeNivel.ci = +alvoDoClique.value;
      descidaDeNivel.fica = [];
      descidaDeNivel.as = '';
    } else if (k === 'mag') descidaDeNivel.mag = alvoDoClique.checked;
    else descidaDeNivel[k] = alvoDoClique.value;
    desenhaDescida();
  }
});
