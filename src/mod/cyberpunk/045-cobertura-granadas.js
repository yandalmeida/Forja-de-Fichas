/* quadrados entre um ponto do mapa e um token (0 = o token ocupa o ponto) */
const cpQuadradosAte = (P, t) =>
  Math.max(0, Math.round(Math.max(Math.abs(P.x - t.x), Math.abs(P.y - t.y)) / tamanhoDaCelula() - (Math.max(1, +t.tam || 1) - 1) / 2));
/* a cobertura que protege t de quem está em src (token ou ponto), ou null */
function cpCoberturaEntre(src, t) {
  if (!src || !t || cpEhCobertura(t)) return null;
  const ax = src.x - t.x,
    ay = src.y - t.y,
    la = Math.hypot(ax, ay);
  if (!la) return null;
  let best = null,
    bc = 0.5;
  for (const token of MAPA.toks.values()) {
    if (
      !cpEhCobertura(token) ||
      token.id === t.id ||
      token.id === src.id ||
      !(+token.dados.hp > 0) ||
      andarDe(token) !== andarDe(t) ||
      quadradosEntre(token, t) > 1
    )
      continue;
    const bx = token.x - t.x,
      by = token.y - t.y,
      lb = Math.hypot(bx, by);
    if (!lb || lb >= la) continue;
    const cs = (ax * bx + ay * by) / (la * lb);
    if (cs >= bc) {
      bc = cs;
      best = token;
    }
  }
  return best;
}
/* granadas da ficha viram opções de arremesso no ataque da mesa (índices −10, −11…) */
const cpGranadasComoArmas = ficha =>
  CP_GRANADAS.map((x, j) => [-10 - j, x])
    .filter(([, x]) => (+(ficha.cp.gran || {})[x[0]] || 0) > 0)
    .map(([i, x]) => [i, { n: 'Arremessar granada: ' + x[1] + ' (' + ficha.cp.gran[x[0]] + ')', per: 'atletismo', tp: 'arremesso', gk: x[0], dano: x[2] }]);
const cpGranSelecionadoHTML = pnj =>
  `<label class="cpatqw">` +
  (pnj ? 'Tipo de granada <small>se for lança-granadas ou arremesso</small>' : 'Granada carregada') +
  `<select id="cpq-g">` +
  CP_GRANADAS.map(x => `<option value="${x[0]}">${esc(x[1])}${x[2] ? ' · ' + x[2] : ' · efeito'}</option>`).join('') +
  `</select>` +
  `</label>`;
/* cartão da aba Combate da ficha */
function cpGranHTML(f) {
  const g = f.cp.gran || {},
    tem = CP_GRANADAS.filter(x => +g[x[0]] > 0);
  return (
    `<div class="card cpbox cpgran"><h3>Granadas</h3>` +
    (tem
      .map(
        x =>
          `<div class="cpl" title="${esc(x[3])}"><span class="cpn">${esc(x[1])}</span><span class="mute">${x[2] || 'efeito'}</span>` +
          (`<b class="cpb">${+g[x[0]]}</b>` +
            `${cpBotaoHTML('cpGran', '−', 'data-k="' + x[0] + '" data-d="-1" aria-label="Tirar uma granada ' + esc(x[1]) + '"', 'btn sm ghost')}` +
            `${cpBotaoHTML('cpGran', '+', 'data-k="' + x[0] + '" data-d="1" aria-label="Pôr mais uma granada ' + esc(x[1]) + '"', 'btn sm ghost')}</div>`)
      )
      .join('') || '<p class="mute" style="margin:0">Nenhuma granada.</p>') +
    `
` +
    (` ` +
      (soLeitura
        ? ''
        : `<div class="row cpgrana"><select id="cpGranSel" aria-label="Tipo de granada">` +
          CP_GRANADAS.map(x => `<option value="${x[0]}">${esc(x[1])} · ${x[4]} eb</option>`).join('') +
          `</select>${cpBotaoHTML('cpGranAdd', '+ Granada', '', 'btn sm')}</div>`) +
      `
`) +
    ` <p class="mute" style="margin:0;font-size:13px">Na mesa, 🎯 Atacar arremessa: DES + Atletismo + 1d10 até 25 m. Explode em 10 × 10 m;` +
    ` se errar, cai perto do alvo.</p></div>`
  );
}
Object.assign(act, {
  cpCobPre(b) {
    const x = CP_COBERTURA_EXEMPLOS[+b.dataset.v];
    if (!x) return;
    $('#cb-n').value = x[0];
    $('#cb-m').value = x[1];
    $('#cb-hp').value = x[2];
  },
  async cpCobCria(botao) {
    const n = ($('#cb-n').value || '').trim().slice(0, 40) || 'Cobertura',
      hp = Math.round(+$('#cb-hp').value || 0),
      valor = $('#cb-m').value;
    if (hp < 1) {
      avisaNaMesa('Isso não para uma bala: sem PV não é cobertura.');
      return;
    }
    botao.disabled = true;
    const ok = await novoToken({
      dono: usuarioLogado.id,
      nome: n,
      cor: '#6b7280',
      tam: +$('#cb-t').value || 1,
      dados: { cob: { m: valor }, hp, max: hp, ca: 0 }
    });
    if (ok) fechaJanela();
    else botao.disabled = false;
  },
  cpGran(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      k = botao.dataset.k;
    if (!CP_GRANADAS.some(x => x[0] === k)) return;
    ficha.cp.gran[k] = Math.max(0, Math.min(99, (+ficha.cp.gran[k] || 0) + (+botao.dataset.d || 0)));
    cpSalvaFicha(ficha);
  },
  cpGranAdd() {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      k = ($('#cpGranSel') || {}).value;
    if (!CP_GRANADAS.some(x => x[0] === k)) return;
    ficha.cp.gran[k] = Math.min(99, (+ficha.cp.gran[k] || 0) + 1);
    cpSalvaFicha(ficha);
  }
});
