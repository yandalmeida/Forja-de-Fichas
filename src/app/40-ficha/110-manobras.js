/* ================= MANOBRAS (Adepto Marcial) ================= */
const MANOBRAS_DND = window.MANOBRAS,
  TABELA_DE_MANOBRAS = window.LIVROS7.TAB;
function manobraInfo(ficha, contas) {
  const iniciativas = window.LIVROS8.INIC(ficha);
  if (!iniciativas.n) return null;
  const classe = ficha.classes.find(x => x.c === 'adepto') || {},
    quantas = Math.min(20, iniciativas.n),
    tr = (classe.sk || '').replace(/^tb(14)?_/, ''),
    s = classe.c ? REGRAS_DND.subDe(classe) : null,
    ch = (s && s.fx && s.fx.chave) || 'car',
    ALL = Object.keys(MANOBRAS_DND.DISC);
  return {
    n: quantas,
    tr,
    ch,
    disc: iniciativas.todas || !classe.c ? ALL : MANOBRAS_DND.TRILHA[tr] || [],
    max: Math.min(9, Math.ceil(quantas / 2)),
    known: TABELA_DE_MANOBRAS.known[quantas - 1],
    post: TABELA_DE_MANOBRAS.post[quantas - 1],
    prep: Math.max(1, contas.m[ch] + Math.floor(quantas / 2)),
    dc: 8 + contas.pb + contas.m[ch]
  };
}
function manobraHTML(ficha, contas) {
  const manobra = manobraInfo(ficha, contas);
  if (!manobra) return '';
  ficha.man = ficha.man || { k: [], pre: '', post: '' };
  const mm = ficha.man,
    byN = n => MANOBRAS_DND.L.find(x => x[0] === n);
  const kn = mm.k.map(byN).filter(Boolean),
    man = kn.filter(x => x[3] !== 'postura'),
    pos = kn.filter(x => x[3] === 'postura');
  const r = recursosDaFicha(ficha, contas),
    sl = r.find(x => x.id === 'manobras'),
    sp = r.find(x => x.id === 'manpred');
  const row = x =>
    `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto 32px">` +
    `<div><b>${esc(x[0])}</b> ` +
    `<span class="mute" style="font-size:13px">${x[2]}º · ${esc(MANOBRAS_DND.DISC[x[1]][0])} · ${x[3]}</span>` +
    `<small class="mute" style="display:block">${esc(x[4] || 'Descrição no livro (capítulo 5).')}</small></div>` +
    (x[3] === 'postura'
      ? `<button class="btn sm${mm.post === x[0] ? ' pri' : ''}" data-a="manpost"` + ` data-v="${esc(x[0])}">${mm.post === x[0] ? 'Ativa' : 'Adotar'}</button>`
      : `<button class="btn sm pri" data-a="manuse" data-v="${esc(x[0])}">Iniciar</button>`) +
    `<button class="x" data-a="manrm" data-v="${esc(x[0])}" aria-label="Remover">×</button></div>`;
  return (
    `<div class="card" style="margin-bottom:12px">` +
    `<h3>Manobras marciais ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${NOME_DO_ATRIBUTO[manobra.ch]}</span>` +
    `</h3>\n <div class="mini"><div class="stat"><small>Espaços</small><b>` +
    (sl ? sl.max - Math.min(sl.max, +(ficha.res.manobras || 0)) : 0) +
    `/${sl ? sl.max : 0}</b></div>` +
    (sp && sp.max ? `<div class="stat"><small>Predileta</small><b>${sp.max - Math.min(sp.max, +(ficha.res.manpred || 0))}/${sp.max}</b></div>` : '') +
    `<div class="stat"><small>CD</small><b>${manobra.dc}</b></div>` +
    `<div class="stat"><small>Até o</small><b>${manobra.max}º</b></div></div>\n ` +
    `<p class="mute" style="font-size:14px;margin:8px 0 0">Prepare` +
    ` ${manobra.prep}${manobra.n >= 3 ? ' (+2 da predileta)' : ''} por descanso curto. Disciplinas: ` +
    (manobra.disc.map(d => MANOBRAS_DND.DISC[d][0]).join(', ') || 'escolha a trilha') +
    `.</p>\n <div style="margin-top:10px"><label for="manpre">Disciplina predileta</label><select id="manpre" data-manpre>` +
    `<option value="">—</option>` +
    manobra.disc
      .map(d => `<option value="${d}"${mm.pre === d ? ' selected' : ''}>${esc(MANOBRAS_DND.DISC[d][0])} (${MANOBRAS_DND.DISC[d][1]})</option>`)
      .join('') +
    `</select></div>\n ` +
    `<h4 style="margin:14px 0 6px">Manobras ` +
    `<span class="mute" style="font-size:14px">${man.length}/${manobra.known}</span> ` +
    `<button class="btn sm" data-a="manpick" data-v="m">+ Manobra</button></h4>` +
    (man.map(row).join('') || '<p class="mute" style="margin:0">Nenhuma manobra ainda.</p>') +
    `\n ` +
    `<h4 style="margin:14px 0 6px">Posturas <span class="mute" style="font-size:14px">${pos.length}/${manobra.post}</span> ` +
    `<button class="btn sm" data-a="manpick" data-v="p">+ Postura</button></h4>` +
    (pos.map(row).join('') || '<p class="mute" style="margin:0">Nenhuma postura ainda.</p>') +
    `</div>`
  );
}
