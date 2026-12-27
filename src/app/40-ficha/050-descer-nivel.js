/* ================= DESCER DE NÍVEL =================
   Cada nível ganho deixa um registro em f.nvh: {c,n,L,hb,at,sk,bf,k,pe}. Com ele a volta é exata; sem ele a ficha pergunta o que o nível tinha dado. */
let descidaDeNivel = null;
const registroDoNivel = (f, c, n) => (f.nvh || []).filter(x => x.c === c && +x.n === +n).pop();
/* valores antes das escolhas de perícia, para poder voltar */
function descidaInfo(ficha, ci) {
  const classe = ficha.classes[ci],
    nivel = +classe.n,
    contas = calcula(ficha),
    h = registroDoNivel(ficha, classe.c, nivel),
    asi = REGRAS_DND.asiEm(classe.c, nivel, ficha.sis) || (nivel === 19 && ficha.sis !== '2014'),
    L = h ? h.L : ficha.classes.length === 1 ? nivel : contas.lvl;
  const src = new Set(h ? ['Nível ' + L] : [CLASSES[classe.c].n + ' ' + nivel, ...(ficha.classes.length === 1 ? ['Nível ' + nivel] : [])]),
    tl = (ficha.tl || []).map((t, i) => ({ t, i })).filter(o => src.has(o.t.src));
  let at = h && h.at ? { ...h.at } : {};
  if (!h && nivel === 20 && classe.c === 'barbaro') at = { for: 4, con: 4 };
  if (!h && nivel === 20 && classe.c === 'monge' && ficha.sis !== '2014') at = { des: 4, sab: 4 };
  return {
    x: classe,
    n: nivel,
    h,
    asi,
    L,
    tl,
    at,
    perde: REGRAS_DND.doNivel(classe.c, nivel, classe.sk, edicaoDaClasse(ficha, classe.c)).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica/.test(t.n)),
    sub: classe.sk && nivel - 1 < REGRAS_DND.subNv(classe.c, ficha.sis),
    fora: nivel === 1
  };
}
function descidaAplica(ficha, opcoes) {
  const info = descidaInfo(ficha, opcoes.ci),
    classe = info.x,
    c0 = calcula(ficha),
    cheio = +ficha.pv.atual >= c0.pv;
  info.tl
    .filter(q => !(opcoes.fica || []).includes(q.i))
    .map(q => q.i)
    .sort((a, b) => b - a)
    .forEach(i => tiraTalento(ficha, i));
  const at = opcoes.at || info.at;
  for (const a in at) ficha.attr[a] = Math.max(1, (+ficha.attr[a] || 10) - (+at[a] || 0));
  if (info.h) {
    const h = info.h;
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
  if (info.fora) ficha.classes.splice(opcoes.ci, 1);
  else {
    classe.n = info.n - 1;
    if (info.sub) {
      classe.sk = '';
      classe.sub = '';
    }
  }
  if (info.fora) ficha.hd = {};
  else if (+(ficha.hd || {})[opcoes.ci] > dadosDeVidaDaClasse(ficha, opcoes.ci)) ficha.hd[opcoes.ci] = dadosDeVidaDaClasse(ficha, opcoes.ci);
  const contas = calcula(ficha);
  ficha.pv.atual = cheio ? contas.pv : Math.min(+ficha.pv.atual || 0, contas.pv);
  for (const k in ficha.slots || {}) ficha.slots[k] = Math.min(+ficha.slots[k] || 0, (contas.slots || [])[+k - 1] || 0);
  if (contas.pact) ficha.pactUsed = Math.min(+ficha.pactUsed || 0, +contas.pact.q || 0);
  else ficha.pactUsed = 0;
  if (opcoes.mag) {
    const m = maiorCirculo(ficha);
    ficha.magias = (ficha.magias || []).filter(sp => !(+sp.nv > m));
  }
  return contas;
}
function magiasPerdidasHTML(mg) {
  return (
    `<section><label class="row ldck">` +
    `<input type="checkbox" data-ld="mag"${descidaDeNivel.mag ? ' checked' : ''}> ` +
    `<span>Tirar ${mg.length === 1 ? 'a magia' : 'as ' + mg.length + ' magias'} de círculo que você não alcança mais ` +
    `<small class="mute">(` +
    esc(
      mg
        .slice(0, 6)
        .map(x => x.nome)
        .join(', ')
    ) +
    `${mg.length > 6 ? '…' : ''})</small></span></label></section>`
  );
}
function aumentoPerdidoHTML(op) {
  return (
    `<section><label for="ld-as">Este nível dava aumento de atributo. O que você tinha escolhido?</label>` +
    `<select id="ld-as" data-ld="as"><option value="">Não mexer nos atributos</option>` +
    `<option value="2"${descidaDeNivel.as === '2' ? ' selected' : ''}>+2 em um atributo</option>` +
    `<option value="11"${descidaDeNivel.as === '11' ? ' selected' : ''}>+1 em dois atributos</option></select>` +
    (descidaDeNivel.as
      ? `<div class="mini" style="margin-top:8px"><select data-ld="a1" aria-label="Atributo">${op(descidaDeNivel.a1)}</select>` +
        (descidaDeNivel.as === '11' ? `<select data-ld="a2" aria-label="Segundo atributo">${op(descidaDeNivel.a2)}</select>` : '') +
        `</div>`
      : '') +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Se foi um talento, remova-o depois na aba Características.</p>` +
    `</section>`
  );
}
function desenhaDescida() {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    info = descidaInfo(ficha, descidaDeNivel.ci),
    cp = JSON.parse(JSON.stringify(ficha));
  const d = descidaAplica(cp, { ...descidaDeNivel, mag: 0, at: descidaAt(info) }),
    mx = maiorCirculo(cp),
    mg = (ficha.magias || []).filter(sp => +sp.nv > mx && +sp.nv > 0),
    perg = info.asi && !info.h && !info.tl.length,
    op = s => ATRIBUTOS.map(a => `<option value="${a}"${a === s ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]} (${ficha.attr[a]})</option>`).join('');
  const alvo = nivelDepoisDeDescer(ficha), // gestalt (mod/ficha/041)
    podem = classesQuePodemDescer(ficha);
  const li = [
    `Pontos de Vida: ${contas.pv} → <b>${d.pv}</b>`,
    contas.pb !== d.pb ? `Proficiência: ${comSinal(contas.pb)} → <b>${comSinal(d.pb)}</b>` : '',
    info.fora ? `Sai a classe <b>${esc(CLASSES[info.x.c].n)}</b>` : '',
    info.sub ? `Sai a subclasse <b>${esc(info.x.sub || (REGRAS_DND.subDe(info.x) || {}).n || '')}</b>` : '',
    ...ATRIBUTOS.filter(a => ficha.attr[a] !== cp.attr[a]).map(a => `${NOME_DO_ATRIBUTO[a]}: ${ficha.attr[a]} → <b>${cp.attr[a]}</b>`),
    ...info.perde.map(t => `<b>${esc(t.n)}</b>`),
    info.h && Object.keys(info.h.pe || {}).length ? 'As perícias escolhidas neste nível voltam ao que eram' : ''
  ].filter(Boolean);
  const html =
    `<h3>Descer para o nível ${alvo}</h3>\n ` +
    (ehGestalt(ficha) ? `<p class="mute" style="margin-top:0">Gestalt: desce um nível em cada lado.</p>` : '') +
    (ficha.classes.length > 1
      ? `<div><label for="ld-ci">De qual classe?</label><select id="ld-ci" data-ld="ci">` +
        ficha.classes
          .map(
            (x, i) =>
              podem.includes(i) &&
              `<option value="${i}"${i === descidaDeNivel.ci ? ' selected' : ''}>${esc(CLASSES[x.c].n)} (${x.n} → ${+x.n - 1 || 'sai'})</option>`
          )
          .filter(Boolean)
          .join('') +
        `</select></div>`
      : '') +
    `\n <section><label>O que muda</label><ul class="gain">${li.map(x => `<li>${x}</li>`).join('')}</ul></section>\n ` +
    (info.tl.length
      ? `<section><label>Talentos deste nível</label>` +
        info.tl
          .map(
            q =>
              `<label class="row ldck">` +
              `<input type="checkbox" data-ldt="${q.i}"${descidaDeNivel.fica.includes(q.i) ? '' : ' checked'}> <span>Tirar ` +
              `<b>${esc(q.t.n)}</b></span></label>`
          )
          .join('') +
        `</section>`
      : '') +
    `\n ${perg ? aumentoPerdidoHTML(op) : ''}\n ${mg.length ? magiasPerdidasHTML(mg) : ''}\n ` +
    `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="ldok">Confirmar nível ${alvo}</button></div>`;
  const box = $('#modalroot .modal>div.lu');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = html;
    box.scrollTop = st;
  } else {
    abreJanela(html);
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
