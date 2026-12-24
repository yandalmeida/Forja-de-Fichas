/* exported cpCobEntre, cpGranArmas, cpGranSelHTML, cpPtQuad */
/* ===== Cobertura e granadas (mesa de Cyberpunk) =====
   Cobertura: token com dados.cob={m:material}, hp e max. Protege quem está colado nela (até 1 quadrado) do lado de
   quem ataca: ela precisa estar entre os dois, num ângulo de até 60°. Não esquiva e não tem PB; o dano tira PV dela.
   Tiro em quem está atrás acerta a cobertura (cpAtqVai); explosão só passa se o dano destruir a cobertura (cpDanoGrupo).
   Granadas: f.cp.gran={tipo:quantidade}; arremesso = DES + Atletismo até 25 m, com a tabela do lança-granadas. */
const CP_COB_MAT = [
  ['aco', 'Aço', 50, 25],
  ['pedra', 'Pedra', 40, 20],
  ['vidro', 'Vidro blindado', 30, 15],
  ['concreto', 'Concreto', 25, 10],
  ['madeira', 'Madeira', 20, 5],
  ['gesso', 'Gesso, espuma ou plástico', 15, 0]
];
const CP_COB_EX = [
  ['Porta de cofre', 'aco', 50],
  ['Bloco de motor', 'aco', 50],
  ['Hidrante', 'aco', 50],
  ['Rocha', 'pedra', 40],
  ['Janela blindada', 'vidro', 30],
  ['Porta de carro', 'aco', 25],
  ['Geladeira ou contêiner', 'aco', 25],
  ['Barricada de concreto', 'concreto', 25],
  ['Poste', 'concreto', 25],
  ['Terminal de dados', 'concreto', 25],
  ['Porta de metal', 'aco', 20],
  ['Balcão de bar', 'madeira', 20],
  ['Árvore', 'madeira', 20],
  ['Estátua', 'pedra', 20],
  ['Parede de escritório', 'gesso', 15],
  ['Sofá', 'gesso', 15],
  ['Para-brisa blindado', 'vidro', 15],
  ['Mesa virada', 'madeira', 5],
  ['Porta de madeira', 'madeira', 5]
];
/* [chave, nome, dano, efeito, preço] — textos próprios, resumindo o livro */
const CP_GRAN = [
  ['exp', 'Explosiva comum', '6d6', 'Explosão de 6d6 em 10 × 10 m.', 100],
  ['ap', 'Anti-blindagem', '6d6', 'Explosão: a armadura atingida perde 2 pontos em vez de 1.', 100],
  [
    'inc',
    'Incendiária',
    '6d6',
    'Explosão e fogo: quem levar dano passa a queimar, com 2 de dano direto nos PV no ' + 'fim de cada turno, até gastar uma Ação para se apagar.',
    100
  ],
  [
    'bio',
    'Biotoxina',
    '',
    'Sem dano da explosão: cada atingido testa Resistência à Tortura/Drogas contra DV ' + '15; quem falhar leva 3d6 direto nos PV.',
    500
  ],
  ['ven', 'Veneno', '', 'Sem dano da explosão: cada atingido testa Resistência à Tortura/Drogas contra DV ' + '13; quem falhar leva 2d6 direto nos PV.', 100],
  [
    'sono',
    'Sonífera',
    '',
    'Sem dano da explosão: cada atingido testa Resistência à Tortura/Drogas contra DV ' +
      '13; quem falhar cai inconsciente por 1 minuto (acorda ao levar dano ou se alguém ' +
      'gastar uma Ação para acordá-lo).',
    500
  ],
  [
    'flash',
    'Flashbang',
    '',
    'Sem dano da explosão: cada atingido testa Resistência à Tortura/Drogas contra DV ' +
      '15; quem falhar fica com Olho Danificado e Ouvido Danificado por 1 minuto, sem o ' +
      'dano extra da lesão.',
    100
  ],
  [
    'gas',
    'Gás lacrimogêneo',
    '',
    'Sem dano da explosão: quem tem olhos de carne testa Resistência à Tortura/Drogas ' +
      'contra DV 13; quem falhar fica com Olho Danificado por 1 minuto, sem o dano extra.',
    50
  ],
  [
    'emp',
    'EMP',
    '',
    'Sem dano da explosão: cada atingido testa Cibertecnologia contra DV 15; quem falhar ' +
      'tem 2 peças de cyberware ou aparelhos, à escolha do mestre, desligadas por 1 minuto.',
    500
  ],
  ['fum', 'Fumaça', '', 'Cobre 10 × 10 m de fumaça por 1 minuto: −4 para agir dentro dela. Não pede teste.', 50]
];
/* estilos desta parte vêm pelo script, para a página inicial continuar pequena */
{
  const st = document.createElement('style');
  st.textContent =
    `.cpdvc.cob{color:var(--ink);border-color:#9ca3af;background:color-mix(in srgb,#9ca3af 14%,var(--panel))}.cpcobm{margin:0 0 12px;border:1px` +
    ` solid var(--line);border-radius:10px;padding:8px 10px}.cpcobm>summary{cursor:pointer;font-weight:600}.cpcobx{gap:6px;flex-wrap:wrap;margin:8px` +
    ` 0;max-height:120px;overflow:auto}.cpcobt{font-size:12px;margin:6px 0 8px}.cpgrana{gap:6px;margin:8px 0 6px;flex-wrap:nowrap}.cpgrana` +
    ` select{flex:1;min-width:0}.cpow{display:grid;gap:10px}.cpowl{display:grid;grid-template-columns:2fr 1.4fr 1fr 1fr .8fr .8fr;gap:8px;padding:10px;border:1px` +
    ` solid var(--line);border-radius:10px}.cpowl label:last-child{grid-column:1/-1}@media(max-width:700px){.cpowl{grid-template-columns:1fr` +
    ` 1fr}}.cpveicm,.cpveica{gap:6px;flex-wrap:nowrap;margin:8px 0}.cpveicm select,.cpveica select{flex:1;min-width:0}.cpveic .cpl{margin-top:6px}.cpveicup{margin:6px` +
    ` 0 0;padding-left:18px;font-size:13px}.cpfam{padding:8px 0;border-top:1px solid var(--line)}.cpmk0{gap:10px;align-items:center;flex-wrap:wrap;margin:4px` +
    ` 0 12px}`;
  document.head.appendChild(st);
}
const cpCobEh = t => !!(t && t.dados && t.dados.cob);
/* quadrados entre um ponto do mapa e um token (0 = o token ocupa o ponto) */
const cpPtQuad = (P, t) => Math.max(0, Math.round(Math.max(Math.abs(P.x - t.x), Math.abs(P.y - t.y)) / mpCel() - (Math.max(1, +t.tam || 1) - 1) / 2));
/* a cobertura que protege t de quem está em src (token ou ponto), ou null */
function cpCobEntre(src, t) {
  if (!src || !t || cpCobEh(t)) return null;
  const ax = src.x - t.x,
    ay = src.y - t.y,
    la = Math.hypot(ax, ay);
  if (!la) return null;
  let best = null,
    bc = 0.5;
  for (const c of MP.toks.values()) {
    if (!cpCobEh(c) || c.id === t.id || c.id === src.id || !(+c.dados.hp > 0) || andDe(c) !== andDe(t) || tokQuad(c, t) > 1) continue;
    const bx = c.x - t.x,
      by = c.y - t.y,
      lb = Math.hypot(bx, by);
    if (!lb || lb >= la) continue;
    const cs = (ax * bx + ay * by) / (la * lb);
    if (cs >= bc) {
      bc = cs;
      best = c;
    }
  }
  return best;
}
/* dano numa cobertura: direto nos PV; em 0 ela some como proteção */
function cpCobDano(t, v, de, q) {
  const d = t.dados || {},
    fraco = !!(d.veic && q && q.loc === 'cabeca'),
    pb = +d.pb || 0;
  v = Math.max(0, v - pb) * (fraco ? 2 : 1);
  /* chassis blindado: o PB tira primeiro; o ponto fraco dobra o que passa */ const hp0 = +d.hp || 0,
    hp = Math.max(0, hp0 - v),
    tira = Math.min(v, hp0);
  mpDadosSalva(t, { hp });
  const tx = '−' + tira;
  mpFloat(t.id, tx, '#9ca3af');
  mpSend('fx', { tok: t.id, txt: tx, cor: '#9ca3af' });
  const st = (hp ? hp + '/' + (+d.max || hp0) + (d.veic ? ' PDE' : ' PV') : d.veic ? 'destruído' : 'destruída') + (fraco ? ' · ponto fraco: dano ×2' : '');
  sesAvisoTxt('🧱 ' + mpInfo(t).nome + ': ' + tx + ' (' + st + ')' + (hp ? '' : '. Quem estava atrás dela fica exposto.'));
  sesPublica({
    label: '🧱 ' + mpInfo(t).nome + (hp ? ' levou dano' : ' foi destruída'),
    total: tira,
    det: esc(v + ' de dano' + (de ? ' de ' + de : '') + ' · ' + st),
    mudo: false
  });
}
/* bloco do modal "Novo token" (só mestre, mesa de Cyberpunk) */
function cpCobModalHTML() {
  return (
    cpGeradorBotaoHTML() +
    (`<details class="cpcobm"><summary>🧱 Cobertura (objeto que para balas)</summary>
 <div class="row cpcobx">` +
      CP_COB_EX.map((x, i) => `<button class="chip" data-a="cpCobPre" data-v="${i}">${esc(x[0])} <span class="mute">${x[2]}</span></button>`).join('') +
      `</div>
` +
      (` <div class="cpof"><label>Nome<input id="cb-n" value="Barricada de concreto" maxlength="40"></label><label>Material<select id="cb-m">` +
        CP_COB_MAT.map(m => `<option value="${m[0]}"${m[0] === 'concreto' ? ' selected' : ''}>${m[1]}</option>`).join('') +
        `</select>`) +
      `</label>
 <label>Espessura<select id="cb-e"><option value="g">Grossa</option><option value="f">Fina</option>` +
      `</select></label><label>PV<input id="cb-hp" type="number" inputmode="numeric" min="1" value="25"></label>
 <label>Tamanho<select id="cb-t">` +
      `<option value="1">1 quadrado</option><option value="2">2 × 2</option><option value="3">3 × 3</option>` +
      `</select></label></div>
 <p class="mute cpcobt">Protege quem estiver colado nela, do lado de quem ataca. Tiros acertam a cobertura até` +
      ` ela chegar a 0 PV; explosões só passam se a destruírem. Material e espessura preenchem os PV pela tabela do livro.</p>
 <button class="btn"` +
      ` data-a="cpCobCria">🧱 Criar cobertura</button></details>`)
  );
}
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id !== 'cb-m' && id !== 'cb-e') return;
  const m = CP_COB_MAT.find(x => x[0] === $('#cb-m').value);
  if (m) $('#cb-hp').value = $('#cb-e').value === 'f' ? m[3] : m[2];
});
/* granadas da ficha viram opções de arremesso no ataque da mesa (índices −10, −11…) */
const cpGranArmas = f =>
  CP_GRAN.map((x, j) => [-10 - j, x])
    .filter(([, x]) => (+(f.cp.gran || {})[x[0]] || 0) > 0)
    .map(([i, x]) => [i, { n: 'Arremessar granada: ' + x[1] + ' (' + f.cp.gran[x[0]] + ')', per: 'atletismo', tp: 'arremesso', gk: x[0], dano: x[2] }]);
const cpGranSelHTML = pnj =>
  `<label class="cpatqw">` +
  (pnj ? 'Tipo de granada <small>se for lança-granadas ou arremesso</small>' : 'Granada carregada') +
  `<select id="cpq-g">` +
  CP_GRAN.map(x => `<option value="${x[0]}">${esc(x[1])}${x[2] ? ' · ' + x[2] : ' · efeito'}</option>`).join('') +
  `</select>` +
  `</label>`;
/* cartão da aba Combate da ficha */
function cpGranHTML(f) {
  const g = f.cp.gran || {},
    tem = CP_GRAN.filter(x => +g[x[0]] > 0);
  return (
    `<div class="card cpbox cpgran"><h3>Granadas</h3>` +
    (tem
      .map(
        x =>
          `<div class="cpl" title="${esc(x[3])}"><span class="cpn">${esc(x[1])}</span><span class="mute">${x[2] || 'efeito'}</span>` +
          (`<b class="cpb">${+g[x[0]]}</b>` +
            `${cpBtn('cpGran', '−', 'data-k="' + x[0] + '" data-d="-1" aria-label="Tirar uma granada ' + esc(x[1]) + '"', 'btn sm ghost')}` +
            `${cpBtn('cpGran', '+', 'data-k="' + x[0] + '" data-d="1" aria-label="Pôr mais uma granada ' + esc(x[1]) + '"', 'btn sm ghost')}</div>`)
      )
      .join('') || '<p class="mute" style="margin:0">Nenhuma granada.</p>') +
    `
` +
    (` ` +
      (RO
        ? ''
        : `<div class="row cpgrana"><select id="cpGranSel" aria-label="Tipo de granada">` +
          CP_GRAN.map(x => `<option value="${x[0]}">${esc(x[1])} · ${x[4]} eb</option>`).join('') +
          `</select>${cpBtn('cpGranAdd', '+ Granada', '', 'btn sm')}</div>`) +
      `
`) +
    ` <p class="mute" style="margin:0;font-size:13px">Na mesa, 🎯 Atacar arremessa: DES + Atletismo + 1d10 até 25 m. Explode em 10 × 10 m;` +
    ` se errar, cai perto do alvo.</p></div>`
  );
}
Object.assign(act, {
  cpCobPre(b) {
    const x = CP_COB_EX[+b.dataset.v];
    if (!x) return;
    $('#cb-n').value = x[0];
    $('#cb-m').value = x[1];
    $('#cb-hp').value = x[2];
  },
  async cpCobCria(b) {
    const n = ($('#cb-n').value || '').trim().slice(0, 40) || 'Cobertura',
      hp = Math.round(+$('#cb-hp').value || 0),
      m = $('#cb-m').value;
    if (hp < 1) {
      sesAvisoTxt('Isso não para uma bala: sem PV não é cobertura.');
      return;
    }
    b.disabled = true;
    const ok = await mpNovoTok({ dono: SBuser.id, nome: n, cor: '#6b7280', tam: +$('#cb-t').value || 1, dados: { cob: { m }, hp, max: hp, ca: 0 } });
    if (ok) closeModal();
    else b.disabled = false;
  },
  cpGran(b) {
    if (RO) return;
    const f = F(),
      k = b.dataset.k;
    if (!CP_GRAN.some(x => x[0] === k)) return;
    f.cp.gran[k] = Math.max(0, Math.min(99, (+f.cp.gran[k] || 0) + (+b.dataset.d || 0)));
    cpSalva(f);
  },
  cpGranAdd() {
    if (RO) return;
    const f = F(),
      k = ($('#cpGranSel') || {}).value;
    if (!CP_GRAN.some(x => x[0] === k)) return;
    f.cp.gran[k] = Math.min(99, (+f.cp.gran[k] || 0) + 1);
    cpSalva(f);
  }
});
