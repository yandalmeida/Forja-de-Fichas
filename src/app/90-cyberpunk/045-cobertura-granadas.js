/* exported cpCoberturaEntre, cpGranadasComoArmas, cpGranSelecionadoHTML, cpQuadradosAte */
/* ===== Cobertura e granadas (mesa de Cyberpunk) =====
   Cobertura: token com dados.cob={m:material}, hp e max. Protege quem está colado nela (até 1 quadrado) do lado de
   quem ataca: ela precisa estar entre os dois, num ângulo de até 60°. Não esquiva e não tem PB; o dano tira PV dela.
   Tiro em quem está atrás acerta a cobertura (cpFazAtaque); explosão só passa se o dano destruir a cobertura (cpDanoGrupo).
   Granadas: f.cp.gran={tipo:quantidade}; arremesso = DES + Atletismo até 25 m, com a tabela do lança-granadas. */
const CP_COBERTURA_MAT = [
  ['aco', 'Aço', 50, 25],
  ['pedra', 'Pedra', 40, 20],
  ['vidro', 'Vidro blindado', 30, 15],
  ['concreto', 'Concreto', 25, 10],
  ['madeira', 'Madeira', 20, 5],
  ['gesso', 'Gesso, espuma ou plástico', 15, 0]
];
const CP_COBERTURA_EXEMPLOS = [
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
const CP_GRANADAS = [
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
  const elemento = document.createElement('style');
  elemento.textContent =
    `.cpdvc.cob{color:var(--ink);border-color:#9ca3af;background:color-mix(in srgb,#9ca3af 14%,var(--panel))}.cpcobm{margin:0 0 12px;border:1px` +
    ` solid var(--line);border-radius:10px;padding:8px 10px}.cpcobm>summary{cursor:pointer;font-weight:600}.cpcobx{gap:6px;flex-wrap:wrap;margin:8px` +
    ` 0;max-height:120px;overflow:auto}.cpcobt{font-size:12px;margin:6px 0 8px}.cpgrana{gap:6px;margin:8px 0 6px;flex-wrap:nowrap}.cpgrana` +
    ` select{flex:1;min-width:0}.cpow{display:grid;gap:10px}.cpowl{display:grid;grid-template-columns:2fr 1.4fr 1fr 1fr .8fr .8fr;gap:8px;padding:10px;border:1px` +
    ` solid var(--line);border-radius:10px}.cpowl label:last-child{grid-column:1/-1}@media(max-width:700px){.cpowl{grid-template-columns:1fr` +
    ` 1fr}}.cpveicm,.cpveica{gap:6px;flex-wrap:nowrap;margin:8px 0}.cpveicm select,.cpveica select{flex:1;min-width:0}.cpveic .cpl{margin-top:6px}.cpveicup{margin:6px` +
    ` 0 0;padding-left:18px;font-size:13px}.cpfam{padding:8px 0;border-top:1px solid var(--line)}.cpmk0{gap:10px;align-items:center;flex-wrap:wrap;margin:4px` +
    ` 0 12px}`;
  document.head.appendChild(elemento);
}
const cpEhCobertura = t => !!(t && t.dados && t.dados.cob);
/* dano numa cobertura: direto nos PV; em 0 ela some como proteção */
function cpCoberturaDano(token, dano, de, q) {
  const dados = token.dados || {},
    fraco = !!(dados.veic && q && q.loc === 'cabeca'),
    pb = +dados.pb || 0;
  dano = Math.max(0, dano - pb) * (fraco ? 2 : 1);
  /* chassis blindado: o PB tira primeiro; o ponto fraco dobra o que passa */ const hp0 = +dados.hp || 0,
    hp = Math.max(0, hp0 - dano),
    tira = Math.min(dano, hp0);
  salvaDadosDoToken(token, { hp });
  const texto = '−' + tira;
  numeroFlutuante(token.id, texto, '#9ca3af');
  mandaParaMesa('fx', { tok: token.id, txt: texto, cor: '#9ca3af' });
  const st =
    (hp ? hp + '/' + (+dados.max || hp0) + (dados.veic ? ' PDE' : ' PV') : dados.veic ? 'destruído' : 'destruída') + (fraco ? ' · ponto fraco: dano ×2' : '');
  avisaNaMesa('🧱 ' + infoDoToken(token).nome + ': ' + texto + ' (' + st + ')' + (hp ? '' : '. Quem estava atrás dela fica exposto.'));
  publicaNaMesa({
    label: '🧱 ' + infoDoToken(token).nome + (hp ? ' levou dano' : ' foi destruída'),
    total: tira,
    det: esc(dano + ' de dano' + (de ? ' de ' + de : '') + ' · ' + st),
    mudo: false
  });
}
/* bloco do modal "Novo token" (só mestre, mesa de Cyberpunk) */
function cpCoberturaJanelaHTML() {
  return (
    `${cpGeradorBotaoHTML()}<details class="cpcobm"><summary>🧱 Cobertura (objeto que para balas)</summary>\n ` +
    `<div class="row cpcobx">` +
    CP_COBERTURA_EXEMPLOS.map((x, i) => `<button class="chip" data-a="cpCobPre" data-v="${i}">${esc(x[0])} <span class="mute">${x[2]}</span></button>`).join(
      ''
    ) +
    `</div>\n <div class="cpof"><label>Nome<input id="cb-n" value="Barricada de concreto" maxlength="40"></label>` +
    `<label>Material<select id="cb-m">` +
    CP_COBERTURA_MAT.map(m => `<option value="${m[0]}"${m[0] === 'concreto' ? ' selected' : ''}>${m[1]}</option>`).join('') +
    `</select></label>\n <label>Espessura<select id="cb-e"><option value="g">Grossa</option>` +
    `<option value="f">Fina</option></select></label><label>PV` +
    `<input id="cb-hp" type="number" inputmode="numeric" min="1" value="25"></label>\n <label>Tamanho<select id="cb-t">` +
    `<option value="1">1 quadrado</option><option value="2">2 × 2</option>` +
    `<option value="3">3 × 3</option></select></label></div>\n ` +
    `<p class="mute cpcobt">Protege quem estiver colado nela, do lado de quem ataca. Tiros acertam a cobertura até ela` +
    ` chegar a 0 PV; explosões só passam se a destruírem. Material e espessura preenchem os PV pela tabela do livro.</p>\n ` +
    `<button class="btn" data-a="cpCobCria">🧱 Criar cobertura</button></details>`
  );
}
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id !== 'cb-m' && id !== 'cb-e') return;
  const m = CP_COBERTURA_MAT.find(x => x[0] === $('#cb-m').value);
  if (m) $('#cb-hp').value = $('#cb-e').value === 'f' ? m[3] : m[2];
});
