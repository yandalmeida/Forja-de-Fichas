/* ================= TRANSFORMAÇÕES LIVRES ================= */
function transformacaoAtiva(f) {
  return (f && f.tfAtiva && (f.tfs || []).find(x => x.id === f.tfAtiva)) || null;
}
function movimentoDe(ficha) {
  const mv = { ...(especieDe(ficha).mov || {}) },
    transformacao = transformacaoAtiva(ficha);
  {
    const L = (ficha.tl || []).map(t => (TALENTOS_E_ITENS.T[t.k] || {}).fx || {});
    if (L.some(e => e.nado)) mv.nado = Math.max(+mv.nado || 0, (+especieDe(ficha).m || 9) + L.reduce((a, e) => a + (+e.desl || 0), 0));
  }
  if (transformacao)
    TIPOS_DE_DESLOCAMENTO.forEach(([q]) => {
      if (+transformacao[q] > 0) mv[q] = Math.max(+mv[q] || 0, +transformacao[q]);
    });
  if (transformacao && transformacao.paira && mv.voo) mv.paira = true;
  // Sintonia Totêmica da Águia (bárbaro de 2014, 14º): em fúria, voa no deslocamento normal (40-ficha/192)
  if (!transformacao && typeof sintoniaDaAguiaVoa === 'function' && sintoniaDaAguiaVoa(ficha)) mv.voo = Math.max(+mv.voo || 0, +especieDe(ficha).m || 9);
  if (!transformacao && ehExploradorHabil(ficha) >= 6) {
    const b = (+especieDe(ficha).m || 9) + 1.5;
    mv.nado = Math.max(+mv.nado || 0, b);
    mv.escal = Math.max(+mv.escal || 0, b);
  }
  return mv;
}
function transformacaoHTML(ficha, contas) {
  const L = ficha.tfs || [],
    transformacao = transformacaoAtiva(ficha);
  return (
    `<div class="card"><h3>Transformações ` +
    (transformacao ? `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">em forma de ${esc(transformacao.n)}</span>` : '') +
    `</h3>` +
    (L.length
      ? ''
      : '<p class="mute dica" style="font-size:14px;margin-top:0">Para formas que não vêm ' +
        'da classe nem da raça: fruta do diabo, licantropia, maldições, dádivas do mestre…</p>') +
    `
` +
    (` ` +
      L.map((x, i) => {
        const on = ficha.tfAtiva === x.id,
          rid = 'tf_' + x.id,
          us = +x.usos > 0 ? Math.max(0, +x.usos - (+(ficha.res || {})[rid] || 0)) : null;
        return (
          `<div class="wp" style="grid-template-columns:auto minmax(0,1fr) auto;gap:10px;` +
          (on ? 'background:rgb(245 197 66/.12);border-radius:10px;padding:8px' : '') +
          `">${tokenPreviaHTML(ficha, 44, x.img || undefined)}<div>` +
          (`<b>${esc(x.n || 'Forma')}</b><small class="mute" style="display:block">${esc(transformacaoResumo(x))}` +
            (us != null ? ` · ${us}/${x.usos} uso${+x.usos > 1 ? 's' : ''}` : '') +
            `</small>`) +
          (`</div><div class="row" style="gap:6px;flex-wrap:nowrap">` +
            (on
              ? `<button class="btn sm" data-a="tfsai">↩ Voltar</button>`
              : `<button class="btn sm pri" data-a="tfentra" data-v="${i}"${us === 0 ? ' disabled title="Sem usos até o descanso"' : ''}>Transformar</button>`) +
            `<button` +
            ` class="x" data-a="tfed" data-v="${i}" aria-label="Editar ${esc(x.n)}" title="Editar">✎</button>`) +
          `</div></div>`
        );
      }).join('') +
      `
`) +
    (` ` +
      (transformacao && (transformacao.atq || []).filter(a => a.n && a.dado).length
        ? `<div style="margin-top:8px"><b style="font-size:14px">Ataques da forma</b>` +
          transformacao.atq
            .filter(a => a.n && a.dado)
            .map((a, j) => {
              const ataque = contaDoAtaque(ficha, transformacaoArma(a), contas);
              return (
                `<div class="wp"><div><b>${esc(a.n)}</b><small>${esc(a.dado)} ${esc(a.tipo || '')} · ${SIGLA_DO_ATRIBUTO[ataque.a]}</small>` +
                `</div><button class="btn sm pri" data-a="tfatk" data-v="${j}">${comSinal(ataque.hit)}</button><button class="btn sm" data-a="tfdmg" data-v="${j}">${esc(ataque.dmg)}</button>` +
                `</div>`
              );
            })
            .join('') +
          `</div>`
        : '') +
      `
`) +
    ` ${transformacao && transformacao.efx ? `<p style="font-size:14px;margin:8px 0 0;white-space:pre-wrap">${esc(transformacao.efx)}</p>` : ''}
 <button class="btn sm" style="margin-top:10px"` +
    ` data-a="tfnova">+ Nova transformação</button>` +
    `</div>`
  );
}
function transformacaoResumo(x) {
  const mv = TIPOS_DE_DESLOCAMENTO.filter(([q]) => +x[q] > 0).map(([q, n]) => n.toLowerCase() + ' ' + String(+x[q]).replace('.', ',') + ' m');
  return [
    x.acao || 'Ação',
    x.dur || '',
    +x.desl > 0 ? 'a pé ' + String(+x.desl).replace('.', ',') + ' m' : '',
    ...mv,
    x.caM && x.caM !== 'nao' ? 'CA ' + (x.caM === 'bonus' ? comSinal(+x.ca || 0) : x.caM === 'fixo' ? +x.ca || 0 : (+x.ca || 10) + '+DES') : '',
    x.tam ? (+x.tam === 1 ? 'Médio' : tamanhoNome(x.tam)) : ''
  ]
    .filter(Boolean)
    .join(' · ');
}
const transformacaoArma = a => ({
  nome: a.n,
  dado: a.dado,
  tipo: a.tipo || 'concussão',
  flag: a.attr === 'f' ? 'f' : '',
  prof: true,
  profMan: true,
  bonus: 0,
  attr: a.attr === 'des' ? 'des' : a.attr === 'f' ? 'auto' : a.attr === 'car' ? 'car' : 'for'
});
let transformacaoEditada = null;
