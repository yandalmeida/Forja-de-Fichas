/* ================= TRANSFORMAÇÕES LIVRES ================= */
function transformacaoAtiva(f) {
  return (f && f.tfAtiva && (f.tfs || []).find(x => x.id === f.tfAtiva)) || null;
}
/* voo, natação e escalada que valem agora. "Igual ao deslocamento" é o da conta (monge, bárbaro, talentos), não só o da espécie */
function movimentoDe(ficha, contas = calcula(ficha)) {
  if (feraAtual(ficha) && !transformacaoAtiva(ficha)) return movimentoDaFera(ficha); // Forma Selvagem (256)
  const mv = { ...(especieDe(ficha).mov || {}), ...((tracosDe(ficha) || {}).movL || {}) },
    transformacao = transformacaoAtiva(ficha),
    aPe = +contas.desl || 0;
  semOMovimentoProibido(ficha, contas, mv); // 40-ficha/229
  {
    const L = (ficha.tl || []).map(t => (TALENTOS_E_ITENS.T[t.k] || {}).fx || {});
    if (L.some(e => e.nado)) mv.nado = Math.max(+mv.nado || 0, aPe);
  }
  if (transformacao)
    TIPOS_DE_DESLOCAMENTO.forEach(([q]) => {
      if (+transformacao[q] > 0) mv[q] = Math.max(+mv[q] || 0, +transformacao[q]);
    });
  if (transformacao && transformacao.paira && mv.voo) mv.paira = true;
  // Sintonia Totêmica da Águia (bárbaro de 2014, 14º): em fúria, voa no deslocamento normal (40-ficha/192)
  if (!transformacao && typeof sintoniaDaAguiaVoa === 'function' && sintoniaDaAguiaVoa(ficha)) mv.voo = Math.max(+mv.voo || 0, aPe);
  // itens com voo, natação ou escalada (fx voo/nado/escal; 'desl' = igual ao deslocamento a pé)
  const doItem = somaDosItens(fontesFx(ficha)).mov;
  for (const q in doItem) mv[q] = Math.max(+mv[q] || 0, doItem[q] === 'desl' ? aPe : +doItem[q] || 0);
  // Poção de Voo (40-ficha/197)
  if (typeof pocaoDeVooAtiva === 'function' && pocaoDeVooAtiva(ficha)) mv.voo = Math.max(+mv.voo || 0, aPe);
  if (!transformacao && ehExploradorHabil(ficha) >= 6) {
    mv.nado = Math.max(+mv.nado || 0, aPe);
    mv.escal = Math.max(+mv.escal || 0, aPe);
  }
  return somaMovimentoDosTextos(ficha, contas, mv); // 40-ficha/229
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
      : `<p class="mute dica" style="font-size:14px;margin-top:0">Para formas que não vêm da classe nem da raça: fruta do` +
        ` diabo, licantropia, maldições, dádivas do mestre… Ou ligue a forma a um poder da ficha para ela entrar sozinha.</p>`) +
    `\n ` +
    L.map((transformacao, i) => {
      const on = ficha.tfAtiva === transformacao.id,
        rid = 'tf_' + transformacao.id,
        us = +transformacao.usos > 0 ? Math.max(0, +transformacao.usos - (+(ficha.res || {})[rid] || 0)) : null;
      return (
        `<div class="wp" style="grid-template-columns:auto minmax(0,1fr) auto;gap:10px;` +
        (on ? 'background:rgb(245 197 66/.12);border-radius:10px;padding:8px' : '') +
        `">${tokenPreviaHTML(ficha, 44, transformacao.img || undefined)}` +
        `<div><b>${esc(transformacao.n || 'Forma')}</b><small class="mute" style="display:block">${esc(transformacaoResumo(transformacao))}` +
        (us != null ? ` · ${us}/${transformacao.usos} uso${+transformacao.usos > 1 ? 's' : ''}` : '') +
        `</small>` +
        (transformacao.liga ? `<small style="display:block">⚡ Ativa com ${esc(nomeDaLigacao(transformacao.liga))}</small>` : '') +
        `</div><div class="row" style="gap:6px;flex-wrap:nowrap">` +
        (on
          ? `<button class="btn sm" data-a="tfsai">↩ Voltar</button>`
          : `<button class="btn sm pri" data-a="tfentra" data-v="${i}"${us === 0 ? ' disabled title="Sem usos até o descanso"' : ''}>Transformar</button>`) +
        `<button class="x" data-a="tfed" data-v="${i}" aria-label="Editar ${esc(transformacao.n)}" title="Editar">✎</button></div></div>`
      );
    }).join('') +
    `\n ` +
    (transformacao && (transformacao.atq || []).filter(a => a.n && a.dado).length
      ? `<div style="margin-top:8px"><b style="font-size:14px">Ataques da forma</b>` +
        transformacao.atq
          .filter(a => a.n && a.dado)
          .map((a, j) => {
            const ataque = contaDoAtaque(ficha, transformacaoArma(a), contas);
            return (
              `<div class="wp">` +
              `<div><b>${esc(a.n)}</b><small>${esc(a.dado)} ${esc(a.tipo || '')} · ${SIGLA_DO_ATRIBUTO[ataque.a]}</small></div>` +
              `<button class="btn sm pri" data-a="tfatk" data-v="${j}">${comSinal(ataque.hit)}</button>` +
              `<button class="btn sm" data-a="tfdmg" data-v="${j}">${esc(ataque.dmg)}</button></div>`
            );
          })
          .join('') +
        `</div>`
      : '') +
    `\n ` +
    (transformacao && transformacao.efx ? `<p style="font-size:14px;margin:8px 0 0;white-space:pre-wrap">${esc(transformacao.efx)}</p>` : '') +
    `\n <button class="btn sm" style="margin-top:10px" data-a="tfnova">+ Nova transformação</button></div>`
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
