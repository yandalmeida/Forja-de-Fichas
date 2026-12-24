/* ================= INIMIGOS RÁPIDOS E EDITÁVEIS (Cyberpunk RED) =================
   Gerador: o mestre escolhe o nível (capanga, tenente, mini-chefe, chefe), o tipo ou "qualquer um" e quantos; os tokens
   nascem no mapa com os números dos inimigos prontos do livro (cpr_inimigos.js) ou dos PNJs da Oficina, cada um com um
   apelido para diferenciar. Editor: depois, qualquer inimigo do mapa pode ser ajustado (PV, PB, REF, Evasão, armas, nota)
   e, se quiser, guardado na Oficina como PNJ para usar de novo. */

const NIVEIS = [
  ['capanga', 'Capanga'],
  ['tenente', 'Tenente'],
  ['mini', 'Mini-chefe'],
  ['chefe', 'Chefe']
];
const APELIDOS = [
  'Faísca',
  'Cromo',
  'Vidro',
  'Ruído',
  'Cinza',
  'Bala',
  'Pixel',
  'Brasa',
  'Corvo',
  'Glitch',
  'Fumaça',
  'Neon',
  'Lâmina',
  'Estática',
  'Ferrugem',
  'Sombra',
  'Trovão',
  'Jaguar',
  'Agulha',
  'Fantasma',
  'Doze',
  'Sete',
  'Tinta',
  'Zero',
  'Faro',
  'Mosca',
  'Dente',
  'Cobra'
];
const MAXIMO_DE_ARMAS = 4;
const gerador = { nivel: 'capanga', tipo: '', quantos: 3, escondidos: false };

const modelos = () => window.CPR_INI || [];
const modelosDoNivel = nivel => modelos().filter(x => !nivel || x.nivel === nivel);
const sorteia = lista => lista[Math.floor(Math.random() * lista.length)];

/* dados do token a partir de um inimigo pronto (os mesmos campos que o Novo token preenche) */
function dadosDoModelo(modelo) {
  return {
    hp: modelo.pv,
    max: modelo.pv,
    ca: modelo.pb.corpo,
    cab: modelo.pb.cab,
    pb0: { ca: modelo.pb.corpo, cab: modelo.pb.cab }, // PB inteira: o dano gasta ca/cab, a cópia e a Oficina voltam a ela
    esq: modelo.esq,
    mov: modelo.at.mov,
    ref: modelo.at.ref,
    ini: modelo.k,
    ...(modelo.at.tco != null ? { tco: modelo.at.tco } : {}),
    ...(modelo.aut ? { aut: modelo.aut } : {}),
    armas: modelo.armas.map(arma => ({ ...arma })),
    ...(modelo.nota ? { nota: modelo.nota } : {}),
    temp: 0,
    cond: [],
    pub: false
  };
}

/* ---------- gerador ---------- */
function geradorHTML() {
  const niveis = [['', 'Qualquer'], ...NIVEIS]
    .map(
      ([k, n]) => `<button class="chip${gerador.nivel === k ? ' on' : ''}" data-a="cpgNivel" data-v="${k}" aria-pressed="${gerador.nivel === k}">${n}</button>`
    )
    .join('');
  const lista = modelosDoNivel(gerador.nivel);
  if (gerador.tipo && !lista.some(x => x.k === gerador.tipo)) gerador.tipo = '';
  const tipos = [['', 'Sortear entre eles']]
    .concat(lista.map(x => [x.k, x.n + (x.hb ? ' ✦' : x.forja ? ' ◆' : '')]))
    .map(
      ([k, n]) =>
        `<button class="chip${gerador.tipo === k ? ' on' : ''}" data-a="cpgTipo" data-v="${k}"` + ` aria-pressed="${gerador.tipo === k}">${esc(n)}</button>`
    )
    .join('');
  const escolhido = gerador.tipo && cpIniciativaDe(gerador.tipo);
  return (
    `<div class="cpger"><h3>🎲 Gerar inimigos</h3>` +
    `<p class="mute" style="margin-top:0">Os números vêm dos inimigos prontos do livro, dos criados pela Forja no mesmo` +
    ` formato (◆) e dos PNJs da sua Oficina (✦). Cada um ganha um apelido. Depois, toque num token e use ` +
    `<b>Editar inimigo</b> para ajustar.</p><label>Encontro pronto</label><div class="chips">${encontrosHTML()}</div>` +
    `<label>Nível</label><div class="chips">${niveis}</div><label style="margin-top:10px">Tipo</label>` +
    `<div class="chips cpgtipos">${tipos}</div><p class="mute cpgres">` +
    (escolhido ? cpIniciativaResumo(escolhido.k) : lista.length + ' tipos nesse nível: cada token sorteia um.') +
    `</p><div class="row" style="gap:10px;align-items:end;flex-wrap:wrap"><label>Quantos` +
    `<input id="cpg-q" type="number" min="1" max="12" value="${gerador.quantos}" inputmode="numeric" style="width:90px">` +
    `</label><label class="row" style="gap:6px;align-items:center">` +
    `<input type="checkbox" id="cpg-oc"${gerador.escondidos ? ' checked' : ''}> Escondidos dos jogadores</label></div>` +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button>` +
    `<button class="btn pri" data-a="cpgGera"${lista.length ? '' : ' disabled'}>🎲 Gerar e pôr no mapa</button></div></div>`
  );
}
function abrirGerador() {
  if (!SESSAO || !SESSAO.souMestre) return;
  abreJanela(geradorHTML());
}
/* encontros prontos: grupos que fazem sentido em Night City, com os inimigos do livro e os da Forja */
const ENCONTROS = [
  ['ncpd', 'Batida do NCPD', [['ncpd', 3]]],
  ['maelstrom', 'Bando da Maelstrom', [['maelstrom', 4]]],
  ['estrada', 'Emboscada na estrada', [['gangue_estrada', 4]]],
  [
    'seguranca',
    'Segurança corporativa',
    [
      ['seguranca', 3],
      ['oficial_seguranca', 1]
    ]
  ],
  [
    'arasaka',
    'Esquadrão da Arasaka',
    [
      ['agente_arasaka', 2],
      ['seguranca', 2]
    ]
  ],
  [
    'tyger',
    'Território dos Tyger Claws',
    [
      ['booster', 3],
      ['tyger_claws', 1]
    ]
  ],
  ['trauma', 'Resgate do Trauma Team', [['trauma_team', 3]]],
  [
    'nomades',
    'Clã nômade',
    [
      ['nomade', 3],
      ['batedor', 1]
    ]
  ],
  ['psico', 'Ciberpsicose solta', [['ciberpsicopata', 1]]]
];
function encontrosHTML() {
  return ENCONTROS.filter(([, , grupo]) => grupo.every(([k]) => cpIniciativaDe(k)))
    .map(([k, nome, grupo]) => {
      const quem = grupo.map(([m, n]) => n + '× ' + cpIniciativaDe(m).n).join(', ');
      return `<button class="chip" data-a="cpgEncontro" data-v="${k}" title="${esc(quem)}">${esc(nome)}</button>`;
    })
    .join('');
}
/* põe no mapa os modelos dados, em fileiras de 4 a partir do centro da tela */
async function porNoMapa(modelosParaPor, escondidos) {
  const centro = centroDaTela();
  const celula = tamanhoDaCelula();
  const apelidos = [...APELIDOS].sort(() => Math.random() - 0.5);
  let feitos = 0;
  for (let i = 0; i < modelosParaPor.length; i++) {
    const modelo = modelosParaPor[i];
    const ok = await novoToken({
      dono: usuarioLogado.id,
      nome: (modelo.n + ' · ' + apelidos[i % apelidos.length]).slice(0, 40),
      cor: '#ff3355',
      tam: 1,
      oculto: escondidos,
      x: centro.x + (i % 4) * celula,
      y: centro.y + Math.floor(i / 4) * celula,
      dados: dadosDoModelo(modelo)
    });
    if (ok) feitos++;
  }
  fechaJanela();
  avisaNaMesa(feitos + (feitos === 1 ? ' inimigo posto' : ' inimigos postos') + ' no mapa. Toque num deles e use Editar inimigo para ajustar.');
}
async function gerarEncontro(chave) {
  const encontro = ENCONTROS.find(x => x[0] === chave);
  if (!encontro) return;
  const modelosParaPor = encontro[2].flatMap(([k, n]) => Array(n).fill(cpIniciativaDe(k))).filter(Boolean);
  await porNoMapa(modelosParaPor, !!($('#cpg-oc') || {}).checked);
}
async function gerar() {
  const quantos = Math.max(1, Math.min(12, Math.round(+($('#cpg-q') || {}).value || gerador.quantos)));
  gerador.quantos = quantos;
  gerador.escondidos = !!($('#cpg-oc') || {}).checked;
  const lista = gerador.tipo ? [cpIniciativaDe(gerador.tipo)].filter(Boolean) : modelosDoNivel(gerador.nivel);
  if (!lista.length) return;
  await porNoMapa(
    Array.from({ length: quantos }, () => sorteia(lista)),
    gerador.escondidos
  );
}

/* ---------- editor de um inimigo do mapa ---------- */
const TIPOS_DE_ARMA = () => [...Object.entries(CP_DV_POR_ALCANCE), ...Object.entries(CP_CORPO_A_CORPO)];
function campo(id, rotulo, valor, tipo = 'number', extra = '') {
  return (
    `<label>${rotulo}` +
    `<input id="cpe-${id}" type="${tipo}"` +
    ` value="${esc(String(valor ?? ''))}"${tipo === 'number' ? ' inputmode="numeric"' : ''}${extra}></label>`
  );
}
function armaHTML(arma, i) {
  const tipos = TIPOS_DE_ARMA()
    .map(([k, v]) => `<option value="${k}"${(arma.tp || 'pistola') === k ? ' selected' : ''}>${esc(v[0])}</option>`)
    .join('');
  return (
    `<div class="cpe-arma">` +
    campo('w' + i + 'n', 'Arma ' + (i + 1), arma.n || '', 'text', ' placeholder="Nome (vazio = sem arma)" maxlength="60"') +
    `<label>Tipo<select id="cpe-w${i}t">${tipos}</select></label>` +
    campo('w' + i + 'd', 'Dano', arma.dano || '', 'text', ' placeholder="2d6" maxlength="20"') +
    `${campo('w' + i + 'b', 'Base', arma.base ?? '')}${campo('w' + i + 'r', 'CDT', arma.cdt ?? 1)}${campo('w' + i + 'c', 'Pente', arma.cap ?? '')}` +
    `</div>`
  );
}
function editorHTML(token) {
  const dados = token.dados || {};
  const nivelAtual = (cpIniciativaDe(dados.ini) || {}).nivel || 'capanga';
  const armas = [...(dados.armas || [])];
  while (armas.length < MAXIMO_DE_ARMAS) armas.push({});
  const niveis = NIVEIS.map(([k, n]) => `<option value="${k}"${nivelAtual === k ? ' selected' : ''}>${n}</option>`).join('');
  return (
    `<div class="cpger"><h3>✏ Editar inimigo</h3><div class="cpe-grade">` +
    campo('nome', 'Nome', infoDoToken(token).nome, 'text', ' maxlength="40"') +
    `${campo('hp', 'PV agora', dados.hp ?? dados.max ?? '')}${campo('max', 'PV máximo', dados.max ?? '')}${campo('ca', 'PB do corpo', dados.ca ?? '')}${campo('cab', 'PB da cabeça', dados.cab ?? '')}${campo('ref', 'REF', dados.ref ?? '')}${campo('esq', 'Evasão (base)', dados.esq ?? '')}${campo('mov', 'MOV', dados.mov ?? '')}${campo('tco', 'TCO', dados.tco ?? '')}` +
    `<label>Nível (se guardar como PNJ)<select id="cpe-nivel">${niveis}</select></label></div>` +
    `<h4 style="margin:14px 0 6px">Armas</h4>${armas.slice(0, MAXIMO_DE_ARMAS).map(armaHTML).join('')}` +
    `<label style="margin-top:10px">Nota` +
    `<textarea id="cpe-nota" maxlength="300" rows="2">${esc(dados.nota || '')}</textarea></label>` +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn" data-a="cpeOficina" data-v="${esc(token.id)}">💾 Salvar e guardar na Oficina</button>` +
    `<button class="btn pri" data-a="cpeSalva" data-v="${esc(token.id)}">Salvar</button></div></div>`
  );
}
function abrirEditor(idDoToken) {
  const token = MAPA.toks.get(idDoToken);
  if (!token || !SESSAO || !SESSAO.souMestre) return;
  abreJanela(editorHTML(token));
}
/* lê o formulário; número vazio fica de fora (não apaga o que o token tinha) */
function lerEditor() {
  const texto = id => (($('#cpe-' + id) || {}).value || '').trim();
  const numero = (id, minimo, maximo) => {
    const bruto = texto(id);
    if (bruto === '') return undefined;
    return Math.max(minimo, Math.min(maximo, Math.round(+bruto) || 0));
  };
  const armas = [];
  for (let i = 0; i < MAXIMO_DE_ARMAS; i++) {
    const nome = texto('w' + i + 'n');
    if (!nome) continue;
    const pente = numero('w' + i + 'c', 0, 999);
    armas.push({
      n: nome.slice(0, 60),
      tp: texto('w' + i + 't') || 'pistola',
      dano: texto('w' + i + 'd').slice(0, 20) || '2d6',
      base: numero('w' + i + 'b', 0, 40) ?? 10,
      cdt: numero('w' + i + 'r', 1, 9) ?? 1,
      ...(pente ? { cap: pente, mun: pente } : {})
    });
  }
  const valores = {
    nome: texto('nome').slice(0, 40),
    max: numero('max', 1, 999),
    hp: numero('hp', 0, 999),
    ca: numero('ca', 0, 30),
    cab: numero('cab', 0, 30),
    ref: numero('ref', 0, 20),
    esq: numero('esq', 0, 40),
    mov: numero('mov', 0, 20),
    tco: numero('tco', 0, 20),
    nivel: texto('nivel') || 'capanga',
    nota: texto('nota').slice(0, 300),
    armas
  };
  if (valores.max != null && valores.hp != null) valores.hp = Math.min(valores.hp, valores.max);
  return valores;
}
async function salvarToken(idDoToken) {
  const token = MAPA.toks.get(idDoToken);
  if (!token) return null;
  const valores = lerEditor();
  const antes = token.dados || {};
  /* a munição que sobrou continua, a não ser que o pente tenha mudado */
  const armas = valores.armas.map(arma => {
    const velha = (antes.armas || []).find(a => a.n === arma.n);
    if (!velha) return arma;
    /* o formulário não mostra as etiquetas (Explosivo, Qualidade ruim...): ficam as da arma antiga do mesmo nome */
    const { mun, ...resto } = velha;
    const nova = { ...resto, ...arma };
    if (arma.cap && velha.cap === arma.cap && mun != null) nova.mun = Math.min(mun, arma.cap);
    return nova;
  });
  const mudanca = { armas, nota: valores.nota };
  /* PB digitada no editor vira a PB inteira do inimigo */
  if (valores.ca !== undefined || valores.cab !== undefined) {
    const inteira = pbInteira(antes);
    mudanca.pb0 = { ca: valores.ca ?? inteira.ca, cab: valores.cab ?? inteira.cab };
  }
  ['hp', 'max', 'ca', 'cab', 'ref', 'esq', 'mov', 'tco'].forEach(k => {
    if (valores[k] !== undefined) mudanca[k] = valores[k];
  });
  await salvaDadosDoToken(token, mudanca);
  if (valores.nome && valores.nome !== token.nome) {
    const r = await gravaColunasDoToken(token.id, { nome: valores.nome });
    if (!(r && r.error)) token.nome = valores.nome;
    if (typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
  }
  return valores;
}
/* PB sem o desgaste: a guardada na criação, a do modelo do livro ou, por último, a atual */
function pbInteira(dados) {
  if (dados.pb0) return dados.pb0;
  const modelo = typeof cpIniciativaDe === 'function' && dados.ini ? cpIniciativaDe(dados.ini) : null;
  if (modelo) return { ca: modelo.pb.corpo, cab: modelo.pb.cab };
  return { ca: dados.ca, cab: dados.cab };
}

/* cópia do inimigo ao lado dele, com PV cheio, munição cheia e outro apelido (as mudanças feitas no editor vão junto) */
async function duplicar(idDoToken) {
  const token = MAPA.toks.get(idDoToken);
  if (!token || !SESSAO || !SESSAO.souMestre) return;
  const dados = clone(token.dados || {});
  if (dados.max) dados.hp = dados.max;
  dados.temp = 0;
  dados.cond = [];
  const pb = pbInteira(dados);
  dados.ca = pb.ca;
  dados.cab = pb.cab;
  /* lesões, efeitos, veículo que dirige, NET e forma alternativa são do original */
  ['crit', 'efs', 'mont', 'net', 'forma'].forEach(chave => delete dados[chave]);
  dados.armas = (dados.armas || []).map(arma => (arma.cap ? { ...arma, mun: arma.cap } : arma));
  const base = String(infoDoToken(token).nome || 'Inimigo').split(' · ')[0];
  const usados = new Set([...MAPA.toks.values()].map(t => String(t.nome || '')));
  const apelido = [...APELIDOS].sort(() => Math.random() - 0.5).find(a => !usados.has(base + ' · ' + a)) || String(usados.size);
  const celula = tamanhoDaCelula();
  const ok = await novoToken({
    dono: usuarioLogado.id,
    nome: (base + ' · ' + apelido).slice(0, 40),
    cor: token.cor || '#ff3355',
    img: token.img || (MAPA.imgs && MAPA.imgs[token.id]) || null,
    img2: token.img2 || (MAPA.imgs2 && MAPA.imgs2[token.id]) || null,
    tam: +token.tam || 1,
    oculto: !!token.oculto,
    x: token.x + celula * (+token.tam || 1),
    y: token.y,
    dados
  });
  if (ok) avisaNaMesa('Cópia de ' + base + ' posta ao lado.');
}

/* guarda como PNJ da Oficina (tipo cpr_pnj): volta no gerador e no Novo token com ✦ */
function guardarNaOficina(valores, dadosDoToken) {
  const id = uid();
  const pb = pbInteira({ ...(dadosDoToken || {}), ca: valores.ca, cab: valores.cab });
  CRIACOES[id] = {
    id,
    tipo: 'cpr_pnj',
    nome: String(valores.nome || 'Inimigo').split(' · ')[0],
    nivel: valores.nivel,
    pv: valores.max ?? valores.hp ?? 20,
    pb: pb.ca ?? 0,
    pbc: pb.cab ?? 0,
    ...(dadosDoToken && +dadosDoToken.aut > 0 ? { aut: +dadosDoToken.aut } : {}),
    ref: valores.ref ?? 6,
    mov: valores.mov ?? 4,
    esq: valores.esq ?? 0,
    tx: valores.nota,
    armas: valores.armas.slice(0, MAXIMO_DE_ARMAS).map(arma => ({
      n: arma.n,
      tp: arma.tp,
      dano: arma.dano,
      base: arma.base,
      cap: arma.cap || 0,
      cdt: arma.cdt,
      tags: (arma.tags || []).join(', ')
    })),
    updatedAt: Date.now()
  };
  gravaCriacoes();
  enviaCriacao(id);
  registraCriacoes();
}

Object.assign(act, {
  cpgNivel(botao) {
    gerador.nivel = botao.dataset.v;
    gerador.tipo = '';
    abreJanela(geradorHTML());
  },
  cpgTipo(botao) {
    gerador.tipo = botao.dataset.v;
    abreJanela(geradorHTML());
  },
  async cpgGera(botao) {
    botao.disabled = true;
    await gerar();
  },
  async cpgEncontro(botao) {
    botao.disabled = true;
    await gerarEncontro(botao.dataset.v);
  },
  async cpeSalva(botao) {
    if (await salvarToken(botao.dataset.v)) {
      fechaJanela();
      avisaNaMesa('Inimigo atualizado.');
    }
  },
  async cpeOficina(botao) {
    const valores = await salvarToken(botao.dataset.v);
    if (!valores) return;
    const token = MAPA.toks.get(botao.dataset.v);
    const dados = (token && token.dados) || {};
    /* as armas já gravadas no token têm as etiquetas que o formulário não mostra */
    guardarNaOficina({ ...valores, armas: dados.armas && dados.armas.length ? dados.armas : valores.armas }, dados);
    fechaJanela();
    avisaNaMesa('“' + String(valores.nome || 'Inimigo').split(' · ')[0] + '” guardado na Oficina como PNJ: aparece no gerador e no Novo token com ✦.');
  }
});

{
  const estilo = document.createElement('style');
  estilo.textContent =
    `.cpger label{display:grid;gap:4px;font-size:13px}.cpger label.row{display:flex}.cpger input[type=checkbox]{width:20px;height:20px;min-height:0;flex:none;margin:0}.cpger` +
    ` .chips{gap:6px;flex-wrap:wrap}.cpgres{font-size:13px;margin:10px 0}
.cpe-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.cpe-arma{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px` +
    ` solid var(--line);align-items:end}
.cpe-arma>label:nth-child(1),.cpe-arma>label:nth-child(2){grid-column:span 2}
@media (max-width:640px){.cpe-arma{grid-template-columns:1fr` +
    ` 1fr}.cpe-arma>label:nth-child(1),.cpe-arma>label:nth-child(2){grid-column:1/-1}}`;
  document.head.appendChild(estilo);
}

/* o que o resto do site usa deste módulo */
export { abrirGerador, abrirEditor, dadosDoModelo, duplicar };
