/* ================= ABAS PAPEL, PERSONAGEM E NOTAS DA FICHA DE CYBERPUNK =================
   A Habilidade do Papel (faixas de nível, regras, kit, quickhacks), a aba Personagem (aparência, visual, lista do papel)
   e o histórico de Pontos de Melhoria. Fazem parte do módulo cpr-abas; no app ficam as tabelas que o combate e a ficha
   usam (CP_HABILIDADES_DO_SOLO, CP_ESPECIALIDADES, CP_DROGAS, CP_APARENCIA, CP_DESCRICAO_DO_ATRIBUTO, CP_FUNDOS) e o cartão da NET. O fundo Skyline (SVG grande) entra
   quando o módulo carrega, que é quando uma ficha de Cyberpunk é desenhada. */
const CP_DV_TEC = [
  ['Barato/Quotidiano', 9, '1 hora'],
  ['Oneroso', 13, '6 horas'],
  ['Premium', 17, '1 dia'],
  ['Caro', 21, '1 semana'],
  ['Muito Caro', 24, '2 semanas'],
  ['Luxuoso', 29, '1 mês'],
  ['Super Luxuoso', 29, '1 mês por 10.000 eb']
];
const CP_CRIO = [
  'Ganha uma Cryopump.',
  'Vira técnico registrado de criotanques, com acesso a um tanque por vez em instalações médicas.',
  'Ganha um criotanque instalado numa sala à sua escolha.',
  'Ganha mais 2 criotanques; a Cryopump passa a 2 cargas e 2 pessoas.',
  'Ganha mais 3 criotanques; a Cryopump passa a 3 cargas e 3 pessoas.'
];
/* faixas de nível com o que muda (resumos próprios do livro) */
const CP_FAIXAS = {
  rockerboy: [
    [
      1,
      'Toca em pequenos clubes locais. Um fã faz um pequeno favor (DV8); um grupo de até 6 pede autógrafos e vira amigo (DV10); ainda não há grandes grupos.'
    ],
    [
      3,
      'Clubes conhecidos. Um fã faz um grande favor (DV8); um grupo anda com você e dá bebidas e favores (DV10); seguidores locais compram suas músicas (DV12).'
    ],
    [
      5,
      'Clubes grandes. Um fã comete um crime menor por você (DV8); um grupo vira sua turma pessoal (DV10); fãs pela cidade toda fazem grandes favores (DV12).'
    ],
    [
      7,
      'Salas de concerto pequenas e vídeo local. Um fã arrisca a vida por você (DV8); um ' +
        'grupo comete crimes menores (DV10); fãs leais brigam e formam redes de informação ' +
        '(DV12).'
    ],
    [
      9,
      'Grandes salas e vídeo nacional. Um fã ou um grupo comete crimes graves por você (DV8/DV10); ' +
        'fãs viram seguidores de culto que se revoltam e até matam (DV12).'
    ],
    [
      10,
      'Estádios e vídeo internacional. Um fã se sacrifica (DV8); um grupo arrisca a vida ' +
        'como sua proteção (DV10); fãs do mundo todo são um exército pessoal (DV12).'
    ]
  ],
  midia: [
    [1, 'Fontes: chefões locais e líderes de gangue. Público: o bairro. 2 em 10 acreditam. Impacto pequeno e local.'],
    [3, 'Fontes: gangues da cidade, políticos menores, executivos. Público: screamsheets e Data Pool locais. 3 em 10 acreditam. Bandidos locais caem.'],
    [5, 'Fontes: grandes nomes e políticos da cidade, celebridades locais. Público: a cidade toda. 4 em 10 acreditam. Muda a cidade e até leis locais.'],
    [7, 'Fontes: presidentes de corporações locais, prefeitos. Público: o estado; você é uma celebridade menor. 5 em 10 acreditam. Muda várias cidades.'],
    [
      9,
      'Fontes: chefes de divisão de corporações, políticos, celebridades. Público: o país. ' +
        '6 em 10 acreditam. Pode derrubar grandes corporações e governos locais.'
    ],
    [10, 'Fontes: líderes mundiais e chefes de megacorporações. Público: o mundo. 7 em 10 acreditam. Megacorps e governos podem cair.']
  ],
  netrunner: [
    [1, '2 Ações na NET por turno.'],
    [4, '3 Ações na NET por turno.'],
    [7, '4 Ações na NET por turno.'],
    [10, '5 Ações na NET por turno.']
  ]
};
const CP_PAPEL_REGRA = {
  rockerboy:
    'Fora de combate, transforma pessoas em fãs rolando Impacto Carismático + 1d10 contra ' +
    'DV8 (uma pessoa), DV10 (grupo de até 6) ou DV12 (multidão). Para pedir um favor, ' +
    'ele tem de caber no seu nível; se falhar, não pode pedir o mesmo favor por uma semana.',
  solo:
    'No começo do combate (antes da Iniciativa), fora do combate ou com uma Ação, divida ' +
    'os pontos de Consciência de Combate entre as vantagens abaixo. A divisão anterior ' +
    'continua valendo até você mudar.',
  netrunner: 'Com um cyberdeck e Plugues de Interface, entra na NET. Cada Habilidade de Interface é rolada com Interface + 1d10. Mais detalhes no netrunning.',
  tech:
    'Cada vez que o Artífice sobe 1 nível, ganha 1 nível em duas especialidades diferentes. ' +
    'Upgrade, Fabricação e Invenção: TEC + perícia técnica do item + nível da especialidade ' +
    '+ 1d10 contra o DV da categoria de preço.',
  medtech:
    'Cada nível de Medicina dá 1 ponto numa especialidade. Cirurgia dá 2 níveis da perícia ' +
    'Cirurgia por ponto (máximo 10) e trata as lesões mais graves e instala cyberware; ' +
    'Farmácia e Criossistemas somam na perícia Tecnologia Médica (máximo 5 pontos em cada).',
  midia:
    'O mestre rola em segredo Credibilidade + 1d10 pelo menos duas vezes por semana e ' +
    'conta o melhor rumor que você ouviu (DV 7, 9, 11 ou 13). Ao publicar, o público acredita ' +
    'conforme a sua faixa; +1 com uma prova clara, +2 com mais de 4 provas. Sorte não ' +
    'vale aqui.',
  executivo:
    'A corporação dá benefícios conforme o nível: no 1 um terno de grife, no 2 moradia ' +
    'corporativa (que melhora em níveis maiores), plano de saúde Trauma Team a partir ' +
    'do 6 e membros de equipe no 3, no 5 e no 9, cada um com Lealdade, um trabalho de ' +
    'fachada e um de verdade.',
  policial:
    'Em perigo, uma Ação e 1d10: tirando o seu nível de Reforço ou menos, colegas armados ' +
    'e blindados da sua faixa chegam em 1d6 rodadas (no 6, vem a faixa de cima; no nível ' +
    '10, dois grupos).',
  fixer:
    'Consegue mercadorias e negócios no mercado negro do seu nível ou abaixo, circula ' +
    'entre as culturas da Rua (ganhando idiomas no 4 em níveis mais altos) e negocia com ' +
    'Negociação + Operador + 1d10.',
  nomade: 'Soma o nível de Moto aos testes de dirigir e pilotar. A cada nível, pega um veículo da família do seu nível ou abaixo, ou melhora um que já tem.'
};
const CP_KIT_PAPEL = {
  fixer: 'Nos anos 2070, consegue itens Caros peça por peça mesmo quando faltam, desde o Operador 1; Muito Caros no 4, Luxuosos no 7 e Super Luxuosos no 9.',
  executivo: 'Nos anos 2070, consegue itens Caros peça por peça mesmo quando faltam, a partir do nível 4.',
  midia: 'Nos anos 2070, consegue itens Caros peça por peça mesmo quando faltam, a partir do nível 4.',
  rockerboy: 'Nos anos 2070, consegue itens Caros peça por peça mesmo quando faltam, a partir do nível 4.',
  policial: 'Nos anos 2070, consegue itens Caros ligados ao trabalho (armas, armaduras e equipamento que o mestre aprovar) peça por peça, a partir do nível 4.',
  nomade: 'Nos anos 2070, consegue qualquer veículo e melhoria de veículo peça por peça, desde o Moto 1.',
  netrunner: 'Nos anos 2070, Interface inclui os quickhacks em cyberware e o Scanner vira Ação na NET.',
  solo: '',
  tech: '',
  medtech: ''
};
const cpNivelDoQuickhack = dv => (dv <= 6 ? 1 : dv <= 8 ? 2 : dv <= 10 ? 3 : 4);
function cpQuickhacksHTML(f) {
  const iv = f.cp.papel === 'netrunner' ? f.cp.hab : 0;
  return (
    `<div class="card cpbox"><h3>Quickhacks ${CP_KIT_TAG}</h3>` +
    `<p class="mute" style="margin:0;font-size:13px">${esc(CPR.QH_REGRA)}</p>\n ` +
    `<p class="mute" style="margin:0;font-size:13px">Interface libera os quickhacks simples (DV6) no nível 1, os padrão` +
    ` (DV8) no 2, os difíceis (DV10) no 3 e os avançados (DV12) no 4. Com Interface 1 ou 2, entrar num Neuroport pede antes` +
    ` um teste de Interface contra DV6; do nível 3 em diante, o firewall básico cai sozinho.</p>\n <div class="cpnet">` +
    CPR.QUICKHACKS.map((q, i) => {
      const nv = cpNivelDoQuickhack(q[1]),
        ok = iv >= nv;
      return (
        `<button class="card cpnetb${ok ? '' : ' cplock'}" data-a="cpQh"` +
        ` data-i="${i}"${ok ? '' : ` disabled title="Libera com Interface ${nv}"`}><b>${esc(q[0])} ` +
        `<small class="cpdv">DV${q[1]}</small></b>` +
        `<span class="mute">${esc(q[2])}</span>${ok ? '' : `<small class="cpdv">🔒 Interface ${nv}</small>`}</button>`
      );
    }).join('') +
    `</div>` +
    (iv ? '' : '<p class="mute" style="margin:0;font-size:13px">Sem o papel de Netrunner, a Interface conta como 0.</p>') +
    `</div>`
  );
}
function papelMedtechHTML(contas, rk, med, t, cir, tm) {
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center">` +
    `<h3>Especialidades de Medicina</h3><span class="chip${t > rk ? ' cpruim' : ''}">Pontos ` +
    `<b>${t}</b> / ${rk}</span></div>\n  ` +
    [
      ['cir', 'Cirurgia', 'Cada ponto dá 2 níveis em Cirurgia (TEC). Trata as lesões mais graves e instala ou tira cyberware.', 10],
      ['farm', 'Farmácia', 'Cada ponto dá 1 nível em Tecnologia Médica e libera um fármaco. Máximo 5.', 5],
      ['crio', 'Criossistemas', 'Cada ponto dá 1 nível em Tecnologia Médica e um benefício abaixo. Máximo 5.', 5]
    ]
      .map(
        ([k, n, tx]) =>
          `<div class="cpsol"><div><b>${n}</b><p class="mute">${tx}</p></div><div class="cpsolv">` +
          cpBotaoHTML('cpMed', '−', 'data-k="' + k + '" data-v="-1" aria-label="Tirar de ' + n + '"', 'btn sm ghost') +
          `<b>${med[k]}</b>` +
          cpBotaoHTML('cpMed', '+', 'data-k="' + k + '" data-v="1" aria-label="Pôr em ' + n + '"', 'btn sm ghost') +
          `</div></div>`
      )
      .join('') +
    `\n  <div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpRolaX', '🎲 Cirurgia (' + (contas.at.tec + cir) + ')', 'data-n="Cirurgia" data-v="' + cir + '"', 'btn sm') +
    cpBotaoHTML('cpRolaX', '🎲 Tecnologia Médica (' + (contas.at.tec + tm) + ')', 'data-n="Tecnologia Médica" data-v="' + tm + '"', 'btn sm') +
    `</div></div>\n  <div class="card cpbox"><h3>Fármacos (${med.drogas.length} de ${med.farm})</h3>` +
    `<p class="mute" style="margin:0;font-size:13px">Sintetiza com Tecnologia Médica contra DV13. Aplicar uma dose custa` +
    ` uma Ação.</p>` +
    CP_DROGAS.map(([k, n, texto]) => {
      const on = med.drogas.includes(k);
      return (
        `<label class="cpchk cpdrog"><input type="checkbox" data-a="cpDroga" data-k="${k}"${on ? ' checked' : ''}` +
        ((!on && med.drogas.length >= med.farm) || soLeitura ? ' disabled' : '') +
        `><span><b>${n}</b> ${texto}</span></label>`
      );
    }).join('') +
    `</div>\n  ` +
    (med.crio
      ? `<div class="card cpbox"><h3>Criossistemas</h3><ul class="cprevl">` +
        CP_CRIO.slice(0, med.crio)
          .map((t, i) => `<li><span>${t}</span><b>${i + 1}</b></li>`)
          .join('') +
        `</ul></div>`
      : '')
  );
}
function papelTechHTML(ficha, x, rk, t) {
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center">` +
    `<h3>Especialidades de Artífice</h3><span class="chip${t > rk * 2 ? ' cpruim' : ''}">Pontos ` +
    `<b>${t}</b> / ${rk * 2}</span></div>\n  ` +
    CP_ESPECIALIDADES.map(([k, n, texto]) => {
      const v = x.esp[k] || 0;
      return (
        `<div class="cpsol"><div><b>${n}</b><p class="mute">${texto}</p></div><div class="cpsolv">` +
        cpBotaoHTML('cpEsp', '−', 'data-k="' + k + '" data-v="-1" aria-label="Tirar de ' + n + '"', 'btn sm ghost') +
        `<b>${v}</b>` +
        cpBotaoHTML('cpEsp', '+', 'data-k="' + k + '" data-v="1" aria-label="Pôr em ' + n + '"', 'btn sm ghost') +
        `</div></div>`
      );
    }).join('') +
    `</div>\n  <div class="card cpbox" id="tecbanc">${bancadaHTML(ficha)}</div>\n  <div class="card cpbox">` +
    `<h3>DV e tempo por categoria de preço</h3><table class="cptab"><tr><th>Categoria</th><th>DV</th><th>Tempo</th></tr>` +
    CP_DV_TEC.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')
  );
}
function papelSoloHTML(x, rk, g) {
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center">` +
    `<h3>Consciência de Combate</h3><span class="chip${g > rk ? ' cpruim' : ''}">Pontos ` +
    `<b>${g}</b> / ${rk}</span></div>\n  ` +
    CP_HABILIDADES_DO_SOLO.map(([k, n, cu, maximo, texto]) => {
      const v = x.sol[k] || 0;
      return (
        `<div class="cpsol">` +
        `<div><b>${n}</b> ` +
        `<small class="mute">${cu} ponto${cu > 1 ? 's' : ''} por nível${maximo < 10 ? ' · máx. ' + maximo : ''}</small>` +
        `<p class="mute">${texto}</p></div><div class="cpsolv">` +
        cpBotaoHTML('cpSol', '−', 'data-k="' + k + '" data-v="-1" aria-label="Tirar de ' + n + '"', 'btn sm ghost') +
        `<b>${v}</b>` +
        cpBotaoHTML('cpSol', '+', 'data-k="' + k + '" data-v="1" aria-label="Pôr em ' + n + '"', 'btn sm ghost') +
        `</div></div>`
      );
    }).join('') +
    `\n  <div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpSol', 'Zerar', 'data-k="@zero"', 'btn sm ghost') +
    `</div>` +
    `<p class="mute" style="margin:0;font-size:13px">Reação de Iniciativa, Ataque de Precisão e Detecção de Ameaça já` +
    ` entram sozinhos nas`
  );
}
function cpPapelHTML(ficha, contas) {
  const cp = ficha.cp,
    papel = CPR.PAPEIS[cp.papel],
    rk = cp.hab;
  if (!papel) return '<p class="mute" style="margin-top:16px">Escolha o papel no topo da ficha.</p>';
  const fx = (CP_FAIXAS[cp.papel] || []).filter(z => z[0] <= Math.max(1, rk)).pop();
  let corpo = '';
  if (cp.papel === 'solo') {
    const g = cpPontosGastosDoSolo(cp.sol);
    corpo = papelSoloHTML(cp, rk, g) + ` rolagens da ficha.</p></div>`;
  }
  if (cp.papel === 'tech') {
    const t = CP_ESPECIALIDADES.reduce((s, o) => s + (cp.esp[o[0]] || 0), 0);
    corpo = papelTechHTML(ficha, cp, rk, t) + `</table></div>`;
  }
  if (cp.papel === 'medtech') {
    const m = cp.med,
      t = m.cir + m.farm + m.crio,
      cir = Math.min(10, m.cir * 2),
      tm = Math.min(10, m.farm + m.crio);
    corpo = papelMedtechHTML(contas, rk, m, t, cir, tm);
  }
  if (cp.papel === 'netrunner') corpo = cpNetCaixa(ficha);
  if (cp.papel === 'nomade') corpo = cpNomadeHTML(ficha);
  if (!corpo) corpo = cpPapelSocialHTML(ficha, contas);
  if (cpTemKit(ficha) && (cp.papel === 'netrunner' || cp.cyber.some(y => /neuroport/i.test(y.n)))) corpo += cpQuickhacksHTML(ficha);
  if (cp.papel === 'policial')
    corpo =
      `<div class="card cpbox"><h3>Chamar reforço</h3>` +
      `<p class="mute" style="margin:0;font-size:13px">Uma Ação: 1d10 até ${rk}, alguém atende.\n      Depois, 1d6 diz em` +
      ` quantas rodadas chega; um 6 traz o grupo da faixa acima. Na mesa, o mestre põe os tokens com um toque.` +
      `</p>\n      ${cpBotaoHTML('cpReforco', '🎲 Chamar reforço', '', 'btn pri')}${cpReforcoTabelaHTML(rk)}</div>`;
  return (
    `<div class="cols cpcbt"><div class="grid">` +
    `<div class="card cpbox cppapel"><span class="mute">Habilidade do Papel · ${esc(papel.n)}</span>` +
    `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
    `<h3 class="cpph">${esc(papel.hab)} <b>${rk}</b></h3><span class="row" style="gap:6px">` +
    cpBotaoHTML('cpRola', '🎲 Rolar', 'data-k="@hab"', 'btn sm pri') +
    `<button class="btn sm ghost" data-a="cpPM" data-k="@hab"` +
    ` title="Subir para ${rk + 1} por ${cpCustoDaHabilidade(rk + 1)} PM"` +
    (cp.pm < cpCustoDaHabilidade(rk + 1) || rk >= 10 || soLeitura ? ' disabled' : '') +
    `>↑ ${cpCustoDaHabilidade(rk + 1)} PM</button></span></div>\n  <p>${esc(papel.habTx)}</p>` +
    `<p class="mute" style="font-size:14px;margin:0">${esc(CP_PAPEL_REGRA[cp.papel] || '')}</p>` +
    (cpTemKit(ficha) && CP_KIT_PAPEL[cp.papel] ? `<p class="cpkitp">${CP_KIT_TAG} ${esc(CP_KIT_PAPEL[cp.papel])}</p>` : '') +
    (fx ? `<div class="cpwinfo"><b>No nível ${rk}:</b> ${esc(fx[1])}</div>` : '') +
    `</div>\n  ${cpListaHTML(ficha)}<label class="cpfx"><span>Anotações do papel</span>` +
    `<textarea data-cp="papelNt" style="min-height:140px"${soLeitura ? ' disabled' : ''}>${esc(cp.papelNt)}</textarea>` +
    `</label></div>\n  <div class="grid">` +
    (corpo || `<div class="card cpbox"><h3>${esc(papel.n)}</h3><p class="mute" style="margin:0">${esc(papel.tx)}</p></div>`) +
    `</div></div>`
  );
}
/* o fundo Skyline tem um SVG grande: entra pelo script (fora da página inicial, que precisa ficar pequena) */
{
  const elemento = document.createElement('style');
  elemento.textContent =
    ':root[data-sis=cpr][data-cpf=cidade] body{background-image:url("data:image/svg+xml,%3Csvg ' +
    "xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 320' preserveAspectRatio='xMidYMax " +
    "meet'%3E%3Crect x='0' y='202' width='81' height='118' fill='%2304060b'/%3E%3Crect " +
    "x='22' y='214' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='36' " +
    "y='214' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='50' y='214' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='8' y='232' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='22' y='232' width='5' height='7' " +
    "fill='%2300e5ff' opacity='.55'/%3E%3Crect x='50' y='232' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='64' y='232' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='36' y='250' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='8' " +
    "y='268' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='36' y='268' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='22' y='286' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='8' y='304' width='5' height='7' " +
    "fill='%2300e5ff' opacity='.55'/%3E%3Crect x='84' y='164' width='86' height='156' " +
    "fill='%2304060b'/%3E%3Crect x='134' y='176' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='148' y='194' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='92' y='230' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='120' " +
    "y='266' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='175' y='139' " +
    "width='71' height='181' fill='%2304060b'/%3E%3Crect x='211' y='151' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='197' y='169' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='183' y='205' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='197' y='205' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='211' " +
    "y='223' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='211' y='241' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='249' y='212' width='60' " +
    "height='108' fill='%2304060b'/%3E%3Crect x='271' y='224' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='285' y='242' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='257' y='260' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='257' " +
    "y='278' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='257' y='296' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='313' y='188' width='42' " +
    "height='132' fill='%2304060b'/%3E%3Crect x='321' y='218' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='335' y='254' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='359' y='34' width='64' height='286' fill='%2304060b'/%3E%3Crect x='367' y='118' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='395' y='154' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='409' y='154' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='381' y='226' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='381' y='262' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='395' y='262' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='381' " +
    "y='280' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='424' y='174' " +
    "width='81' height='146' fill='%2304060b'/%3E%3Crect x='460' y='186' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='460' y='222' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='446' y='240' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='488' y='258' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='432' " +
    "y='276' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='510' y='125' " +
    "width='75' height='195' fill='%2304060b'/%3E%3Crect x='560' y='191' width='5' height='7' " +
    "fill='%2300e5ff' opacity='.55'/%3E%3Crect x='560' y='209' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='546' y='263' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='574' y='281' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='532' " +
    "y='299' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='591' y='67' " +
    "width='94' height='253' fill='%2304060b'/%3E%3Crect x='627' y='79' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='669' y='79' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='655' y='97' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='599' y='115' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='613' " +
    "y='115' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='613' y='133' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='655' y='169' width='5' " +
    "height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='655' y='187' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='599' y='241' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='613' y='241' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='669' y='241' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='599' " +
    "y='277' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='613' y='277' " +
    "width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='641' y='295' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='655' y='295' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='637' y='37' width='2' height='30' fill='%2304060b'/%3E%3Ccircle " +
    "cx='638' cy='36' r='2.5' fill='%23ff3355'/%3E%3Crect x='689' y='217' width='40' height='103' " +
    "fill='%2304060b'/%3E%3Crect x='711' y='229' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='697' y='283' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='697' y='301' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='735' " +
    "y='56' width='81' height='264' fill='%2304060b'/%3E%3Crect x='757' y='68' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='785' y='68' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='785' y='86' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='771' y='104' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='785' y='122' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='785' " +
    "y='140' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='771' y='158' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='771' y='176' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='771' y='212' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='799' y='212' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='757' y='230' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='757' y='248' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='771' " +
    "y='248' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='799' y='248' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='743' y='284' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='799' y='284' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='743' y='302' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='817' y='92' width='49' height='228' fill='%2304060b'/%3E%3Crect " +
    "x='825' y='104' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='825' " +
    "y='122' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='839' y='158' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='853' y='194' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='825' y='212' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='853' y='212' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='839' y='284' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='853' y='284' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='870' " +
    "y='192' width='80' height='128' fill='%2304060b'/%3E%3Crect x='920' y='204' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='920' y='222' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='892' y='240' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='878' y='294' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='909' y='162' width='2' height='30' fill='%2304060b'/%3E%3Ccircle cx='910' cy='161' " +
    "r='2.5' fill='%23ff3355'/%3E%3Crect x='952' y='131' width='97' height='189' fill='%2304060b'/%3E%3Crect " +
    "x='960' y='143' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='988' " +
    "y='161' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1002' y='197' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1016' y='215' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1002' y='233' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='1030' y='251' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='960' y='269' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect " +
    "x='1016' y='269' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1030' " +
    "y='269' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1016' y='287' " +
    "width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='988' y='305' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='999' y='101' width='2' height='30' " +
    "fill='%2304060b'/%3E%3Ccircle cx='1000' cy='100' r='2.5' fill='%23ff3355'/%3E%3Crect " +
    "x='1053' y='238' width='40' height='82' fill='%2304060b'/%3E%3Crect x='1072' y='208' " +
    "width='2' height='30' fill='%2304060b'/%3E%3Ccircle cx='1073' cy='207' r='2.5' fill='%23ff3355'/%3E%3Crect " +
    "x='1096' y='226' width='79' height='94' fill='%2304060b'/%3E%3Crect x='1104' y='238' " +
    "width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1146' y='238' width='5' " +
    "height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1132' y='256' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='1118' y='274' width='5' height='7' fill='%23ff3355' " +
    "opacity='.55'/%3E%3Crect x='1177' y='81' width='53' height='239' fill='%2304060b'/%3E%3Crect " +
    "x='1185' y='129' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1199' " +
    "y='129' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1185' y='147' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1185' y='183' width='5' " +
    "height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1185' y='219' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='1213' y='237' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='1185' y='273' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='1213' y='291' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1202' " +
    "y='51' width='2' height='30' fill='%2304060b'/%3E%3Ccircle cx='1203' cy='50' r='2.5' " +
    "fill='%23ff3355'/%3E%3Crect x='1232' y='233' width='100' height='87' fill='%2304060b'/%3E%3Crect " +
    "x='1254' y='263' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1240' " +
    "y='299' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1296' y='299' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1310' y='299' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1338' y='38' width='89' height='282' " +
    "fill='%2304060b'/%3E%3Crect x='1374' y='86' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='1402' y='86' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='1416' y='86' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1402' " +
    "y='104' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1346' y='122' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1416' y='122' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1416' y='140' width='5' height='7' " +
    "fill='%23ff3355' opacity='.55'/%3E%3Crect x='1360' y='176' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='1388' y='176' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='1402' y='194' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1416' " +
    "y='212' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1388' y='248' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1346' y='266' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1360' y='266' width='5' height='7' " +
    "fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1388' y='266' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='1346' y='284' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='1402' y='284' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1360' " +
    "y='302' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1402' y='302' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1416' y='302' width='5' " +
    "height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1429' y='168' width='92' " +
    "height='152' fill='%2304060b'/%3E%3Crect x='1465' y='180' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='1437' y='216' width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect " +
    "x='1451' y='234' width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1465' " +
    "y='234' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1479' y='234' " +
    "width='5' height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1493' y='252' width='5' " +
    "height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1479' y='270' width='5' height='7' " +
    "fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1437' y='288' width='5' height='7' fill='%23f5e600' " +
    "opacity='.55'/%3E%3Crect x='1474' y='138' width='2' height='30' fill='%2304060b'/%3E%3Ccircle " +
    "cx='1475' cy='137' r='2.5' fill='%23ff3355'/%3E%3Crect x='1524' y='200' width='106' " +
    "height='120' fill='%2304060b'/%3E%3Crect x='1546' y='212' width='5' height='7' fill='%2300e5ff' " +
    "opacity='.55'/%3E%3Crect x='1532' y='266' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect " +
    "x='1546' y='284' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1574' " +
    "y='284' width='5' height='7' fill='%23ff3355' opacity='.55'/%3E%3Crect x='1616' y='284' " +
    "width='5' height='7' fill='%2300e5ff' opacity='.55'/%3E%3Crect x='1532' y='302' width='5' " +
    "height='7' fill='%23f5e600' opacity='.55'/%3E%3Crect x='1574' y='302' width='5' height='7' " +
    "fill='%23f5e600' opacity='.55'/%3E%3Crect x='1576' y='170' width='2' height='30' " +
    "fill='%2304060b'/%3E%3Ccircle cx='1577' cy='169' r='2.5' fill='%23ff3355'/%3E%3C/svg%3E\"),linear-gradient(180deg,#0a0614 " +
    '0%,#1a0a24 55%,#2b0d2a 80%,#3a1030 100%);background-size:auto 38vh,auto;background-position:center ' +
    'bottom,0 0;background-repeat:repeat-x,no-repeat}';
  document.head.appendChild(elemento);
}
function cpPersonagemHTML(ficha) {
  const cp = ficha.cp,
    aparencia = cp.apar;
  return (
    `<div class="cols cpcbt"><div class="grid">\n <div class="card cpbox"><h3>Retrato</h3>` +
    `<div class="row" style="gap:16px;align-items:center">` +
    (ficha.foto ? imagemDaFoto(ficha, '', 'cpfoto', 'Retrato de ' + esc(ficha.nome)) : `<div class="cpfoto cpsemfoto">Sem foto</div>`) +
    `<div class="grid" style="gap:8px">` +
    (soLeitura
      ? ''
      : `<label class="btn" style="cursor:pointer">${ficha.foto ? 'Trocar foto' : 'Escolher foto'}` +
        `<input type="file" accept="image/*" id="fotoIn" hidden></label>` +
        `<button class="btn ghost" data-a="cpTokEd" data-id="${esc(ficha.id)}">✨ Estilizar token</button>` +
        (ficha.foto
          ? `<button class="btn ghost" data-a="fotoaj"${fotoEnquadrada === ficha.id ? ' aria-pressed="true"' : ''}>Ajustar` +
            ` enquadramento</button><button class="btn ghost" data-a="fotorm" style="color:var(--acc)">Remover</button>`
          : '')) +
    `</div></div>${soLeitura ? '' : fotoAjudaHTML(ficha)}` +
    `<p class="mute" style="font-size:13px;margin:0">A imagem é reduzida automaticamente e aparece no topo da ficha e na` +
    ` lista.</p></div>\n <div class="card cpbox"><h3>Identidade e aparência</h3><div class="cpapar">` +
    CP_APARENCIA.map(([k, n]) => `<label>${n}${cpCampoHTML('apar.' + k, aparencia[k], { lab: n })}</label>`).join('') +
    `</div>\n  <label class="cpfx"><span>Descrição física, estilo e marcas</span>` +
    `<textarea data-cp="apar.desc" style="min-height:140px"` +
    ` placeholder="Como os outros te veem na Rua: roupas, implantes à mostra, tatuagens, cicatrizes, jeito de` +
    ` andar…"${soLeitura ? ' disabled' : ''}>${esc(aparencia.desc)}</textarea></label></div></div>\n <div class="grid">` +
    `<div class="card cpbox"><h3>Fontes</h3>` +
    `<p class="mute" style="font-size:13px;margin:0">Os catálogos da ficha mostram só o conteúdo das fontes ligadas.</p>` +
    `<div class="chips">` +
    Object.entries(CPR.FONTES)
      .map(
        ([k, n]) =>
          `<button class="chip${cp.fontes.includes(k) ? ' on' : ''}" data-a="cpFonte" data-v="${k}"` +
          ` aria-pressed="${cp.fontes.includes(k)}"${k === 'core' || soLeitura ? ' disabled' : ''}>${n}</button>`
      )
      .join('') +
    `</div></div>\n  ${visualDaFichaHTML(ficha)}</div></div>`
  );
}
/* lista própria de cada papel: [título, rótulo do nome, rótulo do tipo, opções do tipo, dica] */
const CP_LISTA = {
  rockerboy: [
    'Banda e fãs',
    'Nome',
    'Quem é',
    ['Membro da banda', 'Fã', 'Grupo de fãs', 'Empresário', 'Rival'],
    'Quem toca com você e quem já virou fã. Anote o favor que cada um te deve.'
  ],
  midia: [
    'Matérias e fontes',
    'Título ou nome',
    'O que é',
    ['Matéria publicada', 'Investigação em andamento', 'Fonte', 'Rumor'],
    'Suas matérias, investigações e as fontes que você protege.'
  ],
  executivo: [
    'Contatos na corporação',
    'Nome',
    'Quem é',
    ['Chefe', 'Colega', 'Rival', 'Contato no RH', 'Outro'],
    'Gente da empresa que pode ajudar ou atrapalhar. A equipe com Lealdade fica no cartão Equipe.'
  ],
  policial: [
    'Parceiros e casos',
    'Nome',
    'O que é',
    ['Parceiro', 'Informante', 'Caso em aberto', 'Superior'],
    'Quem anda com você no distintivo e os casos que estão na mesa.'
  ],
  fixer: [
    'Contatos e negócios',
    'Nome',
    'O que é',
    ['Contato', 'Fornecedor', 'Cliente', 'Negócio em andamento', 'Cultura da Rua'],
    'Sua rede: quem te vende, quem te compra e o que está rolando.'
  ],
  nomade: [
    'Veículos da família',
    'Veículo',
    'Tipo',
    ['Motocicleta', 'Carro compacto', 'Carro de passeio', 'Picape', 'Van', 'Barco', 'Aeronave', 'Outro'],
    'A cada nível de Moto, ganhe um veículo da família ou um upgrade. Anote as melhorias de cada um.'
  ],
  solo: ['Contatos', 'Nome', 'O que é', ['Contato', 'Cliente', 'Rival', 'Informante'], ''],
  netrunner: ['Contatos e arquiteturas', 'Nome', 'O que é', ['Contato', 'Arquitetura visitada', 'Programa', 'Rival'], ''],
  tech: ['Projetos', 'Projeto', 'Tipo', ['Conserto', 'Upgrade', 'Fabricação', 'Invenção', 'Cliente'], 'Itens em andamento, prazos e materiais.'],
  medtech: ['Pacientes e contatos', 'Nome', 'O que é', ['Paciente', 'Clínica', 'Fornecedor', 'Contato'], '']
};
function cpListaHTML(f) {
  const x = f.cp,
    sugestoes = CP_LISTA[x.papel];
  if (!sugestoes) return '';
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center"><h3>${sugestoes[0]}</h3>` +
    cpBotaoHTML('cpAdd', '+ Adicionar', 'data-t="lista"', 'btn sm') +
    `</div>` +
    (sugestoes[4] ? `<p class="mute" style="margin:0;font-size:13px">${sugestoes[4]}</p>` : '') +
    `\n ` +
    (x.lista
      .map(
        (y, i) =>
          `<div class="cplis"><div class="cplisl">` +
          cpCampoHTML('lista.' + i + '.n', y.n, { ph: sugestoes[1], lab: sugestoes[1] }) +
          `<select data-cp="lista.${i}.t" aria-label="${sugestoes[2]}"${soLeitura ? ' disabled' : ''}><option value="">${sugestoes[2]}</option>` +
          sugestoes[3].map(o => `<option${y.t === o ? ' selected' : ''}>${o}</option>`).join('') +
          `</select>` +
          cpBotaoHTML('cpDel', '✕', 'data-t="lista" data-i="' + i + '" aria-label="Tirar"', 'btn sm ghost') +
          `</div>` +
          cpCampoHTML('lista.' + i + '.nt', y.nt, { ph: 'Anotações', lab: 'Anotações' }) +
          `</div>`
      )
      .join('') || '<p class="mute" style="margin:0">Nada ainda.</p>') +
    `</div>`
  );
}
/* histórico de Pontos de Melhoria */
function cpPontosDeMelhoriaHTML(f) {
  const cp = f.cp,
    registro = cp.pmLog.slice().reverse(),
    ganho = cp.pmLog.filter(y => y.v > 0).reduce((s, y) => s + y.v, 0);
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center">` +
    `<h3>Pontos de Melhoria</h3><span class="chip">Agora <b>${cp.pm}</b></span></div>\n ` +
    `<p class="mute" style="margin:0;font-size:13px">O mestre dá PM no fim de cada sessão. Gaste subindo perícias (nível` +
    ` novo × 20, ou × 40 nas ×2) e a Habilidade do Papel (nível novo × 60) com os botões ↑.</p>\n ` +
    (soLeitura
      ? ''
      : `<div class="cpadd">` +
        `<input id="cpPmV" type="number" inputmode="numeric" placeholder="PM" aria-label="PM ganhos" style="width:90px">` +
        `<input id="cpPmM" placeholder="Motivo (ex.: sessão 3)" aria-label="Motivo">` +
        `<button class="btn sm pri" data-a="cpPmGanha">+ Ganhar</button>` +
        `<button class="btn sm" data-a="cpPmTira">− Tirar</button></div>`) +
    `\n ` +
    (registro.length
      ? `<ul class="cprevl cppml">` +
        registro
          .slice(0, 30)
          .map(
            y =>
              `<li><span>${esc(y.m || '—')} <small class="mute">${esc(y.d)}</small></span>` +
              `<b class="${y.v < 0 ? 'cpneg' : 'cppos'}">${y.v > 0 ? '+' : ''}${y.v}</b></li>`
          )
          .join('') +
        `</ul><p class="mute" style="margin:0;font-size:12px">Total ganho: ${ganho} PM` +
        (cp.pmLog.some(y => y.v < 0) ? ' · tirados: ' + cp.pmLog.filter(y => y.v < 0).reduce((s, y) => s - y.v, 0) + ' PM' : '') +
        `.</p>`
      : '') +
    `</div>`
  );
}

/* ---------- Bancada do Tech: Upgrade, Fabricação e Invenção (C6) ----------
   O teste é TEC + perícia técnica do item + nível da especialidade + 1d10 contra o DV da categoria de preço do item.
   Fabricar pede material de uma categoria de preço abaixo; o tempo vem da mesma tabela. Deu certo: o trabalho entra na lista de Projetos. */
const bancada = { trabalho: 'upgrade', pericia: 'tec_basica', item: '', preco: '' };
const TRABALHOS_DO_TECH = [
  ['upgrade', 'Upgrade'],
  ['fabric', 'Fabricação'],
  ['inven', 'Invenção']
];
const PERICIAS_DA_BANCADA = ['tec_basica', 'armeiro', 'cibertec', 'eletronica', 'tec_terrestre', 'tec_maritimo', 'tec_aereo', 'demolicoes'];
/* categorias de preço do livro (eb): Barato 10, Quotidiano 20, Oneroso 50, Premium 100, Caro 500, Muito Caro 1.000, Luxuoso 5.000, Super Luxuoso 10.000+ */
const PRECOS_DAS_CATEGORIAS = [10, 20, 50, 100, 500, 1000, 5000, 10000];
function linhaDaTabela(preco) {
  if (preco <= 20) return 0;
  const limites = [50, 100, 500, 1000, 5000];
  const i = limites.findIndex(limite => preco <= limite);
  return i < 0 ? 6 : i + 1;
}
function materialDe(preco) {
  const i = PRECOS_DAS_CATEGORIAS.findIndex(valor => preco <= valor);
  if (i < 0) return Math.round(preco / 2);
  return i === 0 ? PRECOS_DAS_CATEGORIAS[0] : PRECOS_DAS_CATEGORIAS[i - 1];
}
/* nome → preço, de tudo o que tem preço no catálogo */
function precosDoCatalogo() {
  const C = window.CPR || {};
  const lista = [
    ...(C.MERCADO || []).map(m => [m[1], m[2]]),
    ...(C.ARMAS || []).map(a => [a[1], a[7]]),
    ...(C.ARMAD || []).map(a => [a[1], a[4]]),
    ...(C.CYBER || []).map(y => [y[1], y[4]]),
    ...(C.PROGS || []).map(p => [p[1], p[7]]),
    ...(C.VEICULOS || []).map(v => [v[1], v[7]])
  ];
  return new Map(lista.filter(([, preco]) => +preco > 0).map(([nome, preco]) => [nome, +preco]));
}
function bancadaHTML(f) {
  const cp = f.cp,
    contas = cpCalcula(f);
  const preco = Math.max(0, Math.round(+bancada.preco) || 0);
  const linha = CP_DV_TEC[linhaDaTabela(preco)];
  const pericia = cpPericiaDe(bancada.pericia);
  const base = contas.at.tec + (+cp.per[bancada.pericia] || 0) + (+cp.esp[bancada.trabalho] || 0) + contas.mod;
  const opcoes = (lista, atual) => lista.map(([v, n]) => `<option value="${v}"${v === atual ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const nomes = [...precosDoCatalogo().keys()];
  const resumo = preco
    ? `${linha[0]}: DV <b>${linha[1]}</b> · tempo ${linha[2]}` +
      (bancada.trabalho === 'fabric' ? ` · material <b>${materialDe(preco).toLocaleString('pt-BR')} eb</b>` : '')
    : 'Escolha o item (ou escreva o preço dele) para ver o DV e o tempo.';
  return (
    `<h3>Bancada</h3>` +
    `<p class="mute" style="margin:0 0 8px">Teste: TEC + perícia técnica + nível da especialidade + 1d10 contra o DV da` +
    ` categoria de preço do item.` +
    (bancada.trabalho === 'inven' ? ' Na Invenção, o mestre diz como o item novo funciona e quanto ele vale.' : '') +
    `</p><datalist id="tecbanc-dl">${nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist><div class="mini">` +
    `<div><label for="tb-t">Trabalho</label>` +
    `<select id="tb-t" data-tb="trabalho"${soLeitura ? ' disabled' : ''}>${opcoes(TRABALHOS_DO_TECH, bancada.trabalho)}` +
    `</select></div><div><label for="tb-p">Perícia</label>` +
    `<select id="tb-p" data-tb="pericia"${soLeitura ? ' disabled' : ''}>` +
    opcoes(
      PERICIAS_DA_BANCADA.map(k => [k, (cpPericiaDe(k) || [k, k])[1]]),
      bancada.pericia
    ) +
    `</select></div><div><label for="tb-i">Item</label>` +
    `<input id="tb-i" data-tb="item" list="tecbanc-dl" value="${esc(bancada.item)}"` +
    ` placeholder="Ex.: Pistola Pesada"${soLeitura ? ' disabled' : ''}></div><div><label for="tb-v">Preço (eb)</label>` +
    `<input id="tb-v" data-tb="preco" type="number" min="0" inputmode="numeric"` +
    ` value="${esc(bancada.preco)}"${soLeitura ? ' disabled' : ''}></div></div>` +
    `<p id="tb-res" style="margin:8px 0">${resumo}</p>` +
    `<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><span class="mute">Base do teste: ` +
    `<b>${base}</b> (TEC ${contas.at.tec} + ${esc(pericia ? pericia[1] : '')} ${+cp.per[bancada.pericia] || 0} +` +
    ` especialidade ${+cp.esp[bancada.trabalho] || 0}${contas.mod ? ' ' + contas.mod : ''})</span>` +
    (soLeitura ? '' : cpBotaoHTML('tecRola', '🎲 Rolar', preco ? '' : 'disabled', 'btn pri')) +
    `</div>`
  );
}
function redesenhaBancada() {
  const caixa = $('#tecbanc');
  const f = typeof fichaAberta === 'function' ? fichaAberta() : null;
  if (caixa && f && ehCpr(f)) caixa.innerHTML = bancadaHTML(f);
}
/* campos da bancada: guardam no estado e redesenham só a bancada; o item do catálogo já traz o preço */
document.addEventListener('change', evento => {
  const campo = evento.target && evento.target.closest && evento.target.closest('#tecbanc [data-tb]');
  if (!campo) return;
  bancada[campo.dataset.tb] = campo.value;
  if (campo.dataset.tb === 'item') {
    const preco = precosDoCatalogo().get(campo.value.trim());
    if (preco) bancada.preco = String(preco);
  }
  redesenhaBancada();
});

/* o que o app pede por cpAbaDoModulo */
Object.assign(act, {
  tecRola() {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      cp = ficha.cp,
      contas = cpCalcula(ficha);
    const preco = Math.max(0, Math.round(+bancada.preco) || 0);
    if (!preco) return;
    const [categoria, dv, tempo] = CP_DV_TEC[linhaDaTabela(preco)];
    const trabalho = (TRABALHOS_DO_TECH.find(t => t[0] === bancada.trabalho) || [0, 'Trabalho'])[1];
    const pericia = cpPericiaDe(bancada.pericia);
    const termos = [
      ['TEC', contas.at.tec],
      [pericia ? pericia[1] : 'perícia', +cp.per[bancada.pericia] || 0],
      [trabalho, +cp.esp[bancada.trabalho] || 0],
      ...(contas.mod ? [['ferimento', contas.mod]] : [])
    ];
    const rolagem = cpRolaDado(termos.reduce((soma, [, v]) => soma + v, 0));
    const deuCerto = rolagem.total >= dv;
    const item = bancada.item.trim() || 'item de ' + preco + ' eb';
    if (deuCerto) {
      const material = bancada.trabalho === 'fabric' ? ` · material ${materialDe(preco).toLocaleString('pt-BR')} eb` : '';
      cp.lista = cp.lista || [];
      cp.lista.push({ n: item, t: trabalho, nt: `Pronto em ${tempo} (${categoria}, DV ${dv}, tirou ${rolagem.total})${material}` });
      cpSalvaFicha(ficha);
    }
    mostraRolagem({
      label: trabalho + ' · ' + item,
      total: rolagem.total,
      det:
        `${cpConta(rolagem, termos)}<br>DV ${dv} (${categoria}): ` +
        (deuCerto ? `<b>deu certo</b>, fica pronto em ${tempo}. Entrou na lista de Projetos.` : '<b>não deu certo</b>.'),
      isCrit: rolagem.explode,
      nat: rolagem.implode ? 1 : undefined
    });
  }
});

export { cpCyberHTML, cpEquipHTML, cpFluxoHTML, cpPapelHTML, cpPersonagemHTML, cpPontosDeMelhoriaHTML, cpSaudeHTML };
