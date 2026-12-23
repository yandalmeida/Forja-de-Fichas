/* exported cpPapelSocialHTML */
/* ================= HABILIDADES DOS PAPÉIS SOCIAIS (Rockerboy, Mídia, Fixer, Executivo) =================
   Antes eram só texto na aba Papel. Aqui viram rolagens e tabelas que acompanham o nível do papel:
   - Rockerboy: Impacto Carismático contra DV 8, 10 ou 12, conforme o tamanho do público.
   - Mídia: teste de credibilidade (1d10 contra a chance do nível, com bônus por provas) e rumor ativo.
   - Fixer: pechincha (FRI + Negociação + nível + 1d10, resistida) e o alcance de compra do nível.
   - Executivo: equipe com Lealdade, pedidos fora do comum (1d6 contra a Lealdade) e benefícios da corporação.
   Os textos são resumos próprios. A aba Papel (módulo cpr-abas) chama cpPapelSocialHTML(f, c). */

/* público do Rockerboy: [chave, nome, DV] */
const CP_ROCK_PUBLICO = [
  ['um', 'Um fã', 8],
  ['grupo', 'Grupo pequeno (até 6)', 10],
  ['multidao', 'Multidão', 12]
];

/* Mídia: chance de o público acreditar (em 10) pela faixa de nível */
function cpMidiaChance(nivel) {
  if (nivel >= 10) return 7;
  if (nivel >= 9) return 6;
  if (nivel >= 7) return 5;
  if (nivel >= 5) return 4;
  if (nivel >= 3) return 3;
  return 2;
}
/* provas: [chave, nome, bônus]. O total de bônus para em +3. */
const CP_MIDIA_PROVAS = [
  ['nenhuma', 'Sem provas', 0],
  ['uma', 'Uma prova que se confere', 1],
  ['muitas', 'Mais de 4 provas sólidas', 2],
  ['ambas', 'As duas coisas', 3]
];
/* DV para descobrir um rumor de propósito (rumor ativo) e de forma passiva (o mestre rola) */
const CP_MIDIA_RUMOR = [
  ['Vago', 13, 7],
  ['Comum', 15, 9],
  ['Consistente', 17, 11],
  ['Detalhado', 21, 13]
];

/* Fixer: [nível mínimo, o que consegue achar, o que ganha na pechincha e na rede] */
const CP_FIXER_FAIXAS = [
  [1, 'Itens Baratos e Quotidianos.', 'Pechincha: 10% a mais ou a menos no preço.'],
  [3, 'Até itens Caros.', 'Comprando 5 ou mais do mesmo item, leva mais 1 de graça. Ganha contato com mais uma cultura (idioma no nível 4).'],
  [5, 'Itens Super Luxuosos, só no Mercado Noturno (uma vez por mês).', 'Trabalhos que você arranja pagam 20% a mais por pessoa. Mais duas culturas.'],
  [7, 'Itens Muito Caros.', 'Paga metade agora e metade em um mês nos itens Luxuosos e Super Luxuosos. Mais três culturas.'],
  [9, 'Itens Luxuosos; acesso ao Mercado da Meia-Noite.', 'Pechincha: 20% a mais ou a menos no preço.'],
  [10, 'Itens Super Luxuosos.', 'Trabalho perigoso que você arranja paga o dobro por pessoa.']
];

/* Executivo: benefícios da corporação por nível */
const CP_EXEC_BENEFICIOS = [
  [1, 'Roupas de negócios completas (paletó, camisa, calça e sapatos) além do equipamento inicial.'],
  [2, 'Moradia num apartamento da corporação, sem aluguel enquanto ficar nela (o estilo de vida ainda é por sua conta).'],
  [3, 'Primeiro membro da equipe.'],
  [5, 'Segundo membro da equipe.'],
  [6, 'Plano Prata do Trauma Team, pago todo mês pela corporação.'],
  [7, 'A moradia vira um apartamento em Beaverville, na Zona Executiva.'],
  [8, 'O Trauma Team passa ao plano Executivo.'],
  [9, 'Terceiro membro da equipe (o máximo).'],
  [10, 'A moradia vira uma mansão em Beaverville ou uma cobertura de luxo na Zona Corporativa.']
];
/* o que muda a Lealdade de um membro: [texto, quanto] */
const CP_EXEC_LEALDADE = [
  ['Elogiar o trabalho (repetir demais na semana para de contar)', 1],
  ['Dar um bônus ou regalia de 200 eb ou mais', 4],
  ['Defender a pessoa diante da diretoria', 4],
  ['Dar 20% do que você ganhou num trabalho', 6],
  ['Dar folga paga por uma sessão inteira', 6],
  ['Correr risco físico por ela', 8],
  ['Uma sessão inteira sem ganhar Lealdade', -1],
  ['Dar bronca pelo trabalho', -2],
  ['Ignorar o que ela fez num trabalho', -4],
  ['Esquecer o aniversário', -4],
  ['Prometer bônus e não cumprir', -6],
  ['Jogar a culpa nela diante da diretoria', -6],
  ['Abandoná-la sob fogo', -8]
];
const CP_EXEC_MAX_EQUIPE = 3;

/* quantos membros a corporação dá no nível */
function cpExecVagas(nivel) {
  if (nivel >= 9) return 3;
  if (nivel >= 5) return 2;
  if (nivel >= 3) return 1;
  return 0;
}

/* a lista de faixas até o nível atual, marcando a mais nova */
function cpFaixasAteHTML(faixas, nivel, texto) {
  return `<ul class="cprevl">${faixas
    .map(faixa => {
      const liberada = faixa[0] <= Math.max(1, nivel);
      return `<li${liberada ? '' : ' class="mute"'}><span>${texto(faixa)}</span><b style="white-space:nowrap">${faixa[0]}</b></li>`;
    })
    .join('')}</ul>`;
}

function cpRockerboyHTML(f) {
  const nivel = f.cp.hab;
  const botoes = CP_ROCK_PUBLICO.map(([chave, nome, dv]) =>
    cpBtn('cpRockImpacto', `🎲 ${nome} · DV${dv}`, `data-k="${chave}"`, 'btn sm' + (chave === 'um' ? ' pri' : ''))
  ).join('');
  return `<div class="card cpbox" id="cprock"><h3>Impacto Carismático</h3>
  <p class="mute" style="margin:0;font-size:13px">Rola o nível (${nivel}) + 1d10 contra o tamanho do público. Só funciona com fãs; gente nova vira fã fora de combate, e nunca quem já não gosta de você. Se o favor não cabe no seu nível, falha sozinho. Se falhar, esses fãs não fazem o mesmo favor por uma semana.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap">${botoes}</div></div>`;
}

function cpMidiaHTML(f, c) {
  const nivel = f.cp.hab;
  const chance = cpMidiaChance(nivel);
  const provas = CP_MIDIA_PROVAS.map(([chave, nome, bonus]) =>
    cpBtn('cpMidiaCredito', `🎲 ${nome}${bonus ? ' (+' + bonus + ')' : ''}`, `data-k="${chave}"`, 'btn sm' + (chave === 'nenhuma' ? ' pri' : ''))
  ).join('');
  const rumorAtivo = cpBase(f, 'percepcao', c);
  const linhasRumor = CP_MIDIA_RUMOR.map(([nome, dvAtivo, dvPassivo]) => `<tr><td>${nome}</td><td>${dvAtivo}</td><td>${dvPassivo}</td></tr>`).join('');
  return `<div class="card cpbox" id="cpmidia"><div class="row" style="justify-content:space-between;align-items:center"><h3>Credibilidade</h3><span class="chip">${chance} em 10 acreditam</span></div>
  <p class="mute" style="margin:0;font-size:13px">Ao publicar, role 1d10: tirando ${chance} ou menos (mais o bônus das provas, até +3), o público acredita. Sorte não vale aqui.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap">${provas}</div></div>
  <div class="card cpbox"><h3>Rumores</h3>
  <p class="mute" style="margin:0;font-size:13px">Duas vezes por semana o mestre rola Credibilidade + 1d10 para ver se um rumor chega a você sozinho. Para ir atrás de um, role atributo + perícia (como Percepção ou Conversação) contra o DV ativo.</p>
  <table class="cptab"><tr><th>Rumor</th><th>DV ativo</th><th>DV passivo</th></tr>${linhasRumor}</table>
  <div class="row" style="gap:6px;flex-wrap:wrap">${cpBtn('cpMidiaPassivo', '🎲 Rumor passivo (' + nivel + ' + 1d10)', '', 'btn sm')}${rumorAtivo ? cpBtn('cpRola', '🎲 Percepção (' + rumorAtivo + ')', 'data-k="percepcao"', 'btn sm') : ''}</div></div>`;
}

function cpFixerHTML(f, c) {
  const nivel = f.cp.hab;
  const base = cpFixerBase(f, c);
  return `<div class="card cpbox" id="cpfixer"><h3>Pechincha</h3>
  <p class="mute" style="margin:0;font-size:13px">FRI + Negociação + nível do papel + 1d10, contra a mesma rolagem do outro lado (que só soma o nível se também for Fixer). Ganhando, fecha um negócio do seu nível ou abaixo.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap">${cpBtn('cpFixerPechincha', '🎲 Pechinchar (' + base + ')', '', 'btn pri')}</div></div>
  <div class="card cpbox"><h3>Alcance da rede</h3>${cpFaixasAteHTML(CP_FIXER_FAIXAS, nivel, faixa => `<b>${esc(faixa[1])}</b> ${esc(faixa[2])}`)}</div>`;
}

function cpFixerBase(f, c) {
  return cpBase(f, 'negociacao', c) + f.cp.hab;
}

function cpExecHTML(f) {
  const nivel = f.cp.hab;
  const equipe = f.cp.equipe;
  const vagas = cpExecVagas(nivel);
  const membros = equipe
    .map((membro, i) => {
      const traiu = membro.leal <= 0;
      return `<div class="cplis cpexec"><div class="cplisl">${cpIn('equipe.' + i + '.n', membro.n, { ph: 'Nome', lab: 'Nome' })}${cpIn('equipe.' + i + '.cargo', membro.cargo, { ph: 'Trabalho de fachada (assistente, manobrista…)', lab: 'Trabalho de fachada' })}${cpIn('equipe.' + i + '.oculto', membro.oculto, { ph: 'Trabalho de verdade (guarda-costas, netrunner…)', lab: 'Trabalho de verdade' })}</div>
      <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="chip${traiu ? ' cpruim' : ''}">Lealdade <b>${membro.leal}</b></span>${cpBtn('cpExecLeal', '−', 'data-i="' + i + '" data-v="-1" aria-label="Tirar Lealdade"', 'btn sm ghost')}${cpBtn('cpExecLeal', '+', 'data-i="' + i + '" data-v="1" aria-label="Dar Lealdade"', 'btn sm ghost')}${cpBtn('cpExecPedido', '🎲 Pedido fora do comum', 'data-i="' + i + '"', 'btn sm')}${cpBtn('cpExecTira', '✕', 'data-i="' + i + '" aria-label="Tirar da equipe"', 'btn sm ghost')}</div>
      ${traiu ? '<p class="cpruim" style="margin:0;font-size:13px">Com Lealdade 0 ou menos, essa pessoa trabalha contra você.</p>' : ''}</div>`;
    })
    .join('');
  const podeContratar = equipe.length < CP_EXEC_MAX_EQUIPE;
  const tabelaLeal = CP_EXEC_LEALDADE.map(([texto, valor]) => `<tr><td>${esc(texto)}</td><td>${valor > 0 ? '+' + valor : valor}</td></tr>`).join('');
  return `<div class="card cpbox" id="cpexec"><div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><h3>Equipe</h3><span class="chip">${equipe.length} de ${vagas} da corporação</span></div>
  <p class="mute" style="margin:0;font-size:13px">Escolha o trabalho de verdade (guarda-costas, agente secreto, motorista, netrunner ou tech) e, se quiser, um de fachada. O mestre controla a equipe; ninguém ganha Pontos de Melhoria nem usa armadura além da Blindagem Leve. A Lealdade inicial é 1d6+1. Quem substitui um membro perdido começa com 1 e custa 200 eb ao RH. Entre sessões a Lealdade vai até 10; abaixo de 0 no fim da sessão, a pessoa vai embora.</p>
  ${membros || '<p class="mute" style="margin:0">Ninguém na equipe ainda.</p>'}
  ${podeContratar ? `<div class="row" style="gap:6px;flex-wrap:wrap">${cpBtn('cpExecAdd', '+ Novo membro (1d6+1)', '', 'btn sm')}${cpBtn('cpExecAdd', '+ Substituto (Lealdade 1)', 'data-v="1"', 'btn sm ghost')}</div>` : ''}</div>
  <div class="card cpbox"><h3>O que muda a Lealdade</h3><table class="cptab"><tr><th>Atitude</th><th>Lealdade</th></tr>${tabelaLeal}</table></div>
  <div class="card cpbox"><h3>Benefícios da corporação</h3>${cpFaixasAteHTML(CP_EXEC_BENEFICIOS, nivel, faixa => esc(faixa[1]))}</div>`;
}

/* chamado pela aba Papel: devolve os cartões do papel, ou '' se o papel não é um destes */
function cpPapelSocialHTML(f, c) {
  const papel = f.cp.papel;
  if (papel === 'rockerboy') return cpRockerboyHTML(f);
  if (papel === 'midia') return cpMidiaHTML(f, c);
  if (papel === 'fixer') return cpFixerHTML(f, c);
  if (papel === 'executivo') return cpExecHTML(f);
  return '';
}

/* equipe do Executivo, normalizada junto com a ficha (cpNorm) */
function cpNormEquipe(cp) {
  if (!Array.isArray(cp.equipe)) cp.equipe = cpEquipeDaListaAntiga(cp);
  const lista = cp.equipe;
  cp.equipe = lista.slice(0, CP_EXEC_MAX_EQUIPE).map(membro => ({
    n: String((membro && membro.n) || '').slice(0, 80),
    cargo: String((membro && membro.cargo) || '').slice(0, 80),
    oculto: String((membro && membro.oculto) || '').slice(0, 80),
    leal: Math.max(-20, Math.min(30, Math.round(+(membro && membro.leal)) || 0))
  }));
}

/* fichas antigas anotavam a equipe na lista do papel (tipo = cargo): leva esses nomes para o cartão Equipe uma vez */
const CP_EXEC_CARGOS_ANTIGOS = ['Guarda-costas', 'Agente secreto', 'Motorista', 'Netrunner', 'Tech', 'Medtech'];
function cpEquipeDaListaAntiga(cp) {
  if (cp.papel !== 'executivo' || !Array.isArray(cp.lista)) return [];
  const daEquipe = cp.lista.filter(item => item && CP_EXEC_CARGOS_ANTIGOS.includes(item.t));
  if (!daEquipe.length) return [];
  cp.lista = cp.lista.filter(item => !daEquipe.includes(item));
  return daEquipe.slice(0, CP_EXEC_MAX_EQUIPE).map(item => ({ n: item.n, cargo: item.nt, oculto: item.t, leal: 4 }));
}

/* mostra uma rolagem d10 contra um DV, com a conta por extenso */
function cpMostraContraDV(rotulo, base, partes, dv) {
  const r = cpRola(base);
  const passou = r.total >= dv;
  show({
    label: rotulo + ' · DV' + dv,
    total: r.total,
    det: cpConta(r, partes) + '<br><b>' + (passou ? 'Conseguiu' : 'Falhou') + '</b>',
    isCrit: r.explode,
    critTxt: r.explode ? 'explodiu' : '',
    nat: r.implode ? 1 : undefined
  });
  return passou;
}

function cpFichaQueMudaPapel() {
  const f = F();
  if (!f || !ehCpr(f) || RO) return null;
  return f;
}

Object.assign(act, {
  cpRockImpacto(b) {
    const f = F();
    const publico = CP_ROCK_PUBLICO.find(p => p[0] === b.dataset.k) || CP_ROCK_PUBLICO[0];
    cpMostraContraDV('Impacto Carismático: ' + publico[1], f.cp.hab, [['nível', f.cp.hab]], publico[2]);
  },
  cpMidiaCredito(b) {
    const f = F();
    const prova = CP_MIDIA_PROVAS.find(p => p[0] === b.dataset.k) || CP_MIDIA_PROVAS[0];
    const chance = Math.min(10, cpMidiaChance(f.cp.hab) + prova[2]);
    const dado = 1 + Math.floor(Math.random() * 10);
    const acreditam = dado <= chance;
    show({
      label: 'Credibilidade',
      total: acreditam ? 'Acreditam' : 'Não colou',
      det: esc('d10 ' + dado + ' contra ' + chance + ' ou menos (nível ' + f.cp.hab + (prova[2] ? ', provas +' + prova[2] : '') + ')')
    });
  },
  cpMidiaPassivo() {
    const f = F();
    cpMostra('Rumor passivo', f.cp.hab, 0, [['Credibilidade', f.cp.hab]]);
  },
  cpFixerPechincha() {
    const f = F();
    const c = cpCalc(f);
    const negociacao = cpBase(f, 'negociacao', c);
    cpMostra('Pechincha', negociacao + f.cp.hab, c.mod, [
      ['FRI + Negociação', negociacao],
      ['Operador', f.cp.hab]
    ]);
  },
  cpExecAdd(b) {
    const f = cpFichaQueMudaPapel();
    if (!f || f.cp.equipe.length >= CP_EXEC_MAX_EQUIPE) return;
    /* membro novo: 1d6+1 de Lealdade; substituto de quem se perdeu: 1 */
    const lealdade = +b.dataset.v || 2 + Math.floor(Math.random() * 6);
    f.cp.equipe.push({ n: '', cargo: '', oculto: '', leal: lealdade });
    save(f);
    renderFicha();
  },
  cpExecTira(b) {
    const f = cpFichaQueMudaPapel();
    if (!f) return;
    const i = +b.dataset.i;
    const nome = (f.cp.equipe[i] && f.cp.equipe[i].n) || 'este membro';
    cpConfirma('Tirar ' + nome + ' da equipe?', () => {
      f.cp.equipe.splice(i, 1);
      save(f);
      renderFicha();
    }, 'Tirar');
  },
  cpExecLeal(b) {
    const f = cpFichaQueMudaPapel();
    const membro = f && f.cp.equipe[+b.dataset.i];
    if (!membro) return;
    membro.leal = Math.max(-20, Math.min(30, membro.leal + (+b.dataset.v || 0)));
    save(f);
    renderFicha();
  },
  cpExecPedido(b) {
    const f = F();
    const membro = f.cp.equipe[+b.dataset.i];
    if (!membro) return;
    const dado = 1 + Math.floor(Math.random() * 6);
    const topa = dado <= membro.leal;
    show({
      label: 'Pedido a ' + (membro.n || 'membro da equipe'),
      total: topa ? 'Topa' : 'Recusa',
      det: esc('d6 ' + dado + ' contra Lealdade ' + membro.leal + ' (o mestre pode somar ou tirar conforme o pedido)')
    });
  }
});
