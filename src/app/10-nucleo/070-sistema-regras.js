/* ================= SISTEMA DE REGRAS (D&D, SW5e ou Cyberpunk RED) =================
   PERFIL.sis guarda o modo do site: 'dnd' (padrão), 'sw5e' ou 'cpr'. Cada modo tem o seu tema, a sua tela inicial e as suas fichas.
   - Cyberpunk tem motor próprio: fichas com f.sis==='cpr' nunca passam pelos cálculos do D&D (ehCpr protege).
   - SW5e usa o motor do D&D (regras de 2014): a ficha tem f.sis==='2014' e f.mundo==='sw5e' (o mundo diz o conteúdo).
   O "mundo" de uma ficha ou de uma mesa é o modo a que ela pertence: a lista, a mesa e o "continuar com" mostram só o do modo atual. */
/* Cada modo diz aqui o que tem e como chama as coisas; as telas comuns (atalhos da tela inicial, cabeçalho, textos) leem daqui.
   Uma tela que um modo não tem fica visível neste registro, em vez de escondida num if espalhado (plano de padronização, Q5).
   - consulta: nome da enciclopédia do modo (a rota #tomo abre a de cada um)
   - oficina: o que a Oficina cria · exemplo: tem ficha de exemplo · pdf: importar PDF funciona
   - termos: palavras que mudam entre os sistemas (use termoDoModo('magias') em vez de escrever "Magias") */
const SISTEMAS = {
  dnd: {
    nome: 'D&D',
    motor: '5e',
    icone: '⚔',
    proximo: 'sw5e',
    consulta: { nome: 'Tomo das Brasas', curto: 'Tomo', desc: 'Enciclopédia' },
    oficina: 'Crie homebrew',
    exemplo: true,
    pdf: true,
    termos: { magias: 'Magias', magia: 'magia', subclasse: 'Subclasse', moedas: 'moedas', conjurar: 'Conjurar', preparadas: 'Preparadas' }
  },
  sw5e: {
    nome: 'SW5e',
    motor: '5e',
    icone: '★',
    proximo: 'cpr',
    temaFixo: true,
    fonte: 'Oxanium:wght@600;800',
    consulta: { nome: 'Holocron', curto: 'Holocron', desc: 'Enciclopédia da galáxia' },
    oficina: 'Crie conteúdo próprio',
    exemplo: false,
    pdf: false,
    termos: { magias: 'Poderes', magia: 'poder', subclasse: 'Arquétipo', moedas: 'créditos', conjurar: 'Usar', preparadas: 'Conhecidos' }
  },
  cpr: {
    nome: 'Cyberpunk RED',
    sigla: 'CPR', // no botão do topo, no celular
    motor: 'cpr',
    icone: '⚡',
    proximo: 'dnd',
    temaFixo: true,
    fonte: 'Orbitron:wght@600;800',
    consulta: { nome: 'Data Pool', curto: 'Data Pool', desc: 'Consulta da Rede' },
    oficina: 'Armas, cyberware e mais',
    exemplo: false,
    pdf: true,
    termos: { magias: 'Programas', magia: 'programa', subclasse: 'Papel', moedas: 'eurodólares', conjurar: 'Usar', preparadas: 'Carregados' }
  }
};
const sistemaAtual = () => SISTEMAS[modoDoSite()] || SISTEMAS.dnd;
// palavra do sistema da ficha (ou do modo do site, sem ficha): termoDoModo('magias', f) → "Poderes" numa ficha de SW5e
const termoDoModo = (chave, f) => ((f ? SISTEMAS[mundoDe(f)] : sistemaAtual()).termos || SISTEMAS.dnd.termos)[chave] || SISTEMAS.dnd.termos[chave];
/* atalhos da tela inicial: os mesmos quatro em todos os modos, com o nome de cada sistema */
function atalhosDoModoHTML() {
  const sistema = sistemaAtual();
  const item = (abre, ic, nome, desc) =>
    (abre[0] === '#' ? `<a href="${abre}">` : `<button data-a="${abre}">`) +
    `<span class="ic" aria-hidden="true">${ic}</span><span><b>${nome}</b>` +
    `<small>${desc}</small></span>${abre[0] === '#' ? '</a>' : '</button>'}`;
  return (
    item('#sessoes', '🎲', 'Sessões', 'Suas mesas') +
    item('#oficina', '⚒', 'Oficina', esc(sistema.oficina)) +
    item('#tomo', '📚', esc(sistema.consulta.curto), esc(sistema.consulta.desc)) +
    item('importar', '📥', 'Importar', sistema.pdf ? 'PDF ou arquivo' : 'Arquivo da Forja')
  );
}
// cabeçalho e tela inicial acompanham o modo (chamado por PFaplica)
function telasDoModo() {
  const sistema = sistemaAtual();
  const nav = document.getElementById('atalhos');
  if (nav) nav.innerHTML = atalhosDoModoHTML();
  const tomo = document.getElementById('tomoBt');
  if (tomo) {
    tomo.title = sistema.consulta.nome + ' (enciclopédia)';
    tomo.setAttribute('aria-label', sistema.consulta.nome + ', a enciclopédia');
  }
  document.querySelectorAll('[data-a=exemplo]').forEach(b => (b.hidden = !sistema.exemplo));
}
/* SW5e troca três perícias do D&D: Arcanismo vira Tecnologia, História vira Saber e Religião vira Piedade (de SAB).
   As chaves continuam as mesmas (arca, hist, reli); no modo SW5e os nomes da tela mudam (periciasDoModo) e o cálculo da
   ficha usa o atributo daqui quando a ficha é de SW5e (050-calculos-automaticos). */
const SW_PERICIAS = { arca: ['Tecnologia', 'int'], hist: ['Saber', 'int'], reli: ['Piedade', 'sab'] };
const PERICIAS_DND = PERICIAS.map(s => [...s]);
const IDIOMAS_DND = { comuns: [...PROFS.IDI.comuns], raros: [...PROFS.IDI.raros] };
function periciasDoModo() {
  const sw = modoDoSite() === 'sw5e';
  PERICIAS.forEach((s, i) => {
    const troca = sw && SW_PERICIAS[s[0]];
    s[1] = troca ? troca[0] : PERICIAS_DND[i][1];
    s[2] = troca ? troca[1] : PERICIAS_DND[i][2];
    NOME_DA_PERICIA[s[0]] = s[1];
  });
  /* a lista de idiomas para escolher também muda (SW_IDIOMAS em 025-sw5e-conteudo) */
  const idiomas = sw && typeof SW_IDIOMAS !== 'undefined' ? SW_IDIOMAS : IDIOMAS_DND;
  PROFS.IDI.comuns = [...idiomas.comuns];
  PROFS.IDI.raros = [...idiomas.raros];
}
/* o sistema de uma mesa fica no tema dela (tema.sis = 'cpr' ou 'sw5e'; sem nada é D&D) */
function mundoDaMesa(s) {
  const sis = s && s.tema && s.tema.sis;
  return SISTEMAS[sis] ? sis : 'dnd';
}
function mesaEhCyberpunk(s) {
  return mundoDaMesa(s) === 'cpr';
}
function modoDoSite() {
  return PERFIL && SISTEMAS[PERFIL.sis] ? PERFIL.sis : 'dnd';
}
function fichasDoModo(L) {
  const modo = modoDoSite();
  return L.filter(f => mundoDe(f) === modo);
}
function poeModo(m) {
  if (!SISTEMAS[m]) m = 'dnd';
  const antes = modoDoSite(),
    mudou = antes !== m;
  PERFIL.sis = m;
  guardaPerfil();
  /* os catálogos pesados de D&D (textos de magias, monstros) ficam de fora no Cyberpunk; ao voltar para um modo do motor 5e eles chegam */
  if (mudou && SISTEMAS[m].motor === '5e' && SISTEMAS[antes].motor !== '5e' && typeof dadosCarrega === 'function') dadosCarrega();
  /* o bestiário do SW5e é um módulo: já começa a baixar ao entrar no modo (50-oficina/080-monstros.js) */
  if (m === 'sw5e' && typeof carregaBestiarioSw === 'function') carregaBestiarioSw();
  if (mudou && typeof abreRota === 'function' && view !== 'ficha') abreRota();
}
function aplicaPerfil() {
  document.documentElement.classList.toggle('dicas', !!PERFIL.dicas);
  const r = document.documentElement,
    t = TEXTOS.find(x => x[0] === PERFIL.texto),
    efeitos = PERFIL.ef || {};
  if (t && PERFIL.texto) {
    carregaFonte(t);
    r.style.setProperty('--fb', t[2]);
  } else r.style.removeProperty('--fb');
  if (TAMANHOS_DE_LETRA.some(x => x[0] && x[0] === PERFIL.tam)) r.style.setProperty('--zt', PERFIL.tam);
  else r.style.removeProperty('--zt');
  r.classList.toggle('calmo', !!efeitos.calmo);
  r.dataset.sis = modoDoSite();
  periciasDoModo();
  telasDoModo();
  {
    const S = SISTEMAS[modoDoSite()];
    if (S.fonte) carregaFonte(['', '', '', S.fonte]);
    document.querySelectorAll('[data-a=sis][data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === modoDoSite())));
    const elemento = document.getElementById('sisBt');
    if (elemento) {
      // o nome do sistema em que a pessoa está; tocar abre o menu com os três (act.sis)
      elemento.innerHTML = `<span>${S.nome.replace(' RED', '')}</span><abbr>${S.sigla || S.nome}</abbr>`;
      elemento.title = 'Trocar de sistema';
      elemento.setAttribute('aria-haspopup', 'menu');
      elemento.setAttribute('aria-label', 'Sistema: ' + S.nome + '. Trocar de sistema');
    }
  }
  try {
    if (efeitos.brasas !== undefined) localStorage.brasasOff = efeitos.brasas ? '0' : '1';
    if (efeitos.fx !== undefined) localStorage.fxOff = efeitos.fx ? '0' : '1';
  } catch (x) {}
  aplicaTema(view === 'ficha' ? fichaAberta() : null);
  contaPinta();
  if (view === 'inicio') iniciaFundo();
}
function guardaPerfil() {
  PERFIL.updatedAt = Date.now();
  if (usuarioLogado) PERFIL.dono = usuarioLogado.id;
  try {
    localStorage.setItem(CHAVE_DO_PERFIL, JSON.stringify(PERFIL));
  } catch (e) {}
  aplicaPerfil();
  clearTimeout(relogioDoPerfil);
  if (usuarioLogado) relogioDoPerfil = setTimeout(enviaPerfil, 700);
}
async function enviaPerfil() {
  if (!SUPABASE || !usuarioLogado || PERFIL.dono !== usuarioLogado.id) return;
  const elemento = $('#pf-st');
  try {
    const resposta = await SUPABASE.from('registros').upsert(
      { user_id: usuarioLogado.id, kind: 'perfil', id: 'perfil', data: clone(PERFIL), updated_at: new Date().toISOString() },
      { onConflict: 'user_id,kind,id' }
    );
    if (resposta.error) throw resposta.error;
    if (elemento) elemento.textContent = 'Salvo na sua conta.';
  } catch (e) {
    if (elemento) elemento.textContent = 'Salvo neste aparelho. Não foi possível enviar para a conta agora.';
  }
}
async function PFpuxa() {
  if (!SUPABASE || !usuarioLogado) return;
  const usuario = usuarioLogado.id;
  if (PERFIL.dono && PERFIL.dono !== usuario) PERFIL = {};
  try {
    const r = await SUPABASE.from('registros').select('data').eq('user_id', usuario).eq('kind', 'perfil').eq('id', 'perfil').maybeSingle();
    if (r.error || !usuarioLogado || usuarioLogado.id !== usuario) return;
    const d = r.data && r.data.data;
    if (d && (+d.updatedAt || 0) >= (+PERFIL.updatedAt || 0)) {
      PERFIL = clone(d);
      PERFIL.dono = usuario;
      try {
        localStorage.setItem(CHAVE_DO_PERFIL, JSON.stringify(PERFIL));
      } catch (e) {}
    } else if (PERFIL.updatedAt) {
      if (!PERFIL.dono && d && d.foto) PERFIL.foto = d.foto;
      PERFIL.dono = usuario;
      enviaPerfil();
    }
    aplicaPerfil();
    if (view === 'conta') desenhaConta();
  } catch (e) {}
}
const minhaFoto = () => (PERFIL.foto && imagemSegura(PERFIL.foto)) || '';
function contaPinta() {
  const elemento = $('#contaBtn');
  if (!elemento) return;
  const n = usuarioLogado ? apelidoDe(usuarioLogado) || 'Conta' : 'Entrar',
    ft = usuarioLogado && minhaFoto();
  elemento.innerHTML = usuarioLogado ? `<span class="ctav">${ft ? `<img src="${ft}" alt="">` : '👤'}</span><span class="ctn">${esc(n)}</span>` : 'Entrar';
  elemento.setAttribute('aria-label', usuarioLogado ? 'Sua conta: ' + n : 'Entrar');
  elemento.classList.toggle('logado', !!usuarioLogado);
}
const TEMAS = [
  ['Forja', {}],
  ['Masmorra', { modo: 'dark', cor: 'laranja', fundo: 'tinge' }],
  ['Noite estrelada', { modo: 'dark', cor: 'azul', fundo: 'noite' }],
  ['Floresta', { modo: 'dark', cor: 'verde', fundo: 'floresta' }],
  ['Abismo', { modo: 'dark', cor: 'roxo', fundo: 'tinge' }],
  ['Pergaminho', { modo: 'light', cor: 'vinho', fundo: 'pergaminho' }],
  ['Geleira', { modo: 'light', cor: 'ciano', fundo: 'noite' }],
  ['Feéria', { modo: 'light', cor: 'rosa', fundo: 'tinge' }]
];
const D20_SVG =
  `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"` +
  ` aria-hidden="true"><path d="M16 2 28.1 9v14L16 30 3.9 23V9Z"/>` +
  `<path stroke-width="1.5" d="M16 7.4 23.5 20.3h-15ZM16 2v5.4L28.1 9l-4.6 11.3 4.6 2.7M16 7.4 3.9 9l4.6 11.3L3.9 ` +
  `23m4.6-2.7L16 30l7.5-9.7"/></svg>`;
/* SW5e e Cyberpunk têm visual próprio (temaFixo): os temas do D&D (claro/escuro, cor, fundo e fonte dos títulos) não valem lá
   (aplicaTema ignora). No lugar deles, a Conta mostra as escolhas do próprio sistema (068) e as que valem em todos (letras, tamanho, efeitos). */
function temaFixoNaConta(el) {
  const temas = el.querySelector('.temas'),
    secao = temas && temas.closest('section');
  if (secao) secao.innerHTML = visualDoModoHTML(); // paletas, fundos e letras do próprio sistema (068)
  const efeito = EFEITO_DE_FUNDO_DOS_MODOS[modoDoSite()];
  const chaveBrasas = efeito && el.querySelector('[data-a=pftog][data-k=brasas]');
  if (chaveBrasas) {
    chaveBrasas.querySelector('b').textContent = efeito[0];
    chaveBrasas.querySelector('small').textContent = efeito[1];
  }
  el.querySelectorAll('section.card').forEach(s => {
    const h = s.querySelector('h3');
    if (h && h.textContent.trim() === 'Ajuste fino') s.remove();
  });
  const titulos = [...el.querySelectorAll('section.card label')].find(l => l.textContent.trim() === 'Títulos');
  if (titulos) {
    const chips = titulos.nextElementSibling;
    if (chips && chips.classList.contains('chips')) chips.remove();
    titulos.remove();
  }
}
function fotoDaContaHTML(on, ft, nk) {
  return (
    `<section class="ctopo"><label class="cfoto${on ? '' : ' sem'}"${on ? ' title="Trocar a foto"' : ''}>` +
    (ft ? `<img src="${ft}" alt="Sua foto">` : `<span>${on ? esc((nk || usuarioLogado.email || '?').trim()[0].toUpperCase()) : '👤'}</span>`) +
    (on ? '<i aria-hidden="true">✎</i><input type="file" id="pf-f" accept="image/*" aria-label="Escolher foto">' : '') +
    `</label>\n <div style="flex:1"><h1>${on ? esc(nk || 'Sua conta') : 'Seu jeito de jogar'}</h1>` +
    `<p class="mute" style="margin:4px 0 0">` +
    (on ? esc(usuarioLogado.email || '') : 'Sem conta, as escolhas desta página ficam só neste aparelho.') +
    `</p><p class="mute" id="pf-st" role="status" style="font-size:13px;margin:2px 0 0;min-height:18px"></p></div>\n ` +
    (on
      ? `<div class="row">` +
        (ft ? '<button class="btn ghost sm" data-a="pffotorm">Tirar foto</button>' : '') +
        `<button class="btn" data-a="sairconta">Sair da conta</button></div>`
      : SUPABASE
        ? '<button class="btn pri" data-a="conta">Entrar ou criar conta</button>'
        : '') +
    `</section>\n <section class="card">`
  );
}
function apelidoNaContaHTML(on, nk) {
  return (
    `</section>` +
    (on
      ? `<section class="card"><h3>Apelido</h3><div><label for="ac-nick">Como os outros veem você</label><div class="expr">` +
        `<input id="ac-nick" maxlength="30" value="${esc(nk)}" placeholder="Ex.: Yan, o Mestre">` +
        `<button class="btn" data-a="salvanick">Salvar</button></div>` +
        `<p class="mute" id="ac-mn" role="status"` +
        ` style="font-size:13px;margin:6px 0 0">Aparece no topo, na mesa e nas fichas que você compartilha.</p></div></section>` +
        `<section class="card"><h3>Senha</h3><div><label for="ac-s1">Nova senha</label>` +
        `<input id="ac-s1" type="password" autocomplete="new-password" placeholder="mínimo 6 caracteres">` +
        `<label for="ac-s2" style="margin-top:8px">Repita a nova senha</label><div class="expr">` +
        `<input id="ac-s2" type="password" autocomplete="new-password">` +
        `<button class="btn" data-a="salvasenha">Trocar senha</button></div>` +
        `<p id="ac-msg" class="mute" role="status" style="font-size:13px;min-height:20px;margin:6px 0 0"></p></div></section>`
      : '') +
    `</div>\n <div class="grid">`
  );
}
function desenhaConta() {
  const el = $('#v-conta'),
    tema = PERFIL.tema || {},
    efeitos = PERFIL.ef || {},
    on = !!usuarioLogado,
    ft = on && minhaFoto(),
    nk = on ? apelidoDe(usuarioLogado) : '';
  [...FONTES, ...TEXTOS].forEach(carregaFonte);
  const igual = t => ['modo', 'cor', 'fundo'].every(k => (tema[k] || '') === (t[k] || '')),
    chip = (k, v, n, ini = '', st = '') =>
      `<button class="chip ` +
      ((k === 'texto' || k === 'tam' ? PERFIL[k] || '' : tema[k] || '') === v ? 'on' : '') +
      `" data-a="pfset" data-k="${k}" data-v="${v}"${st ? ` style="${st}"` : ''}>${ini}${n}</button>`,
    seg = (k, L) =>
      `<div class="seg">` +
      L.map(
        ([v, n]) =>
          `<button data-a="pfset" data-k="${k}" data-v="${v}" class="` +
          ((k === 'tam' ? PERFIL.tam || '' : tema[k] || '') === v ? 'on' : '') +
          `" aria-pressed="${(k === 'tam' ? PERFIL.tam || '' : tema[k] || '') === v}">${n}</button>`
      ).join('') +
      `</div>`,
    chave = (k, n, tx, l) =>
      `<button class="cfgi" data-a="pftog" data-k="${k}" aria-pressed="${l}"><b>${n}</b>` +
      `<i class="lig" aria-label="${l ? 'Ligado' : 'Desligado'}"></i><small>${tx}</small></button>`;
  el.innerHTML =
    `${fotoDaContaHTML(on, ft, nk)}<h3>Tema do site</h3>` +
    `<p class="mute cdica">Vale em todas as telas. Uma ficha ou mesa com cor própria continua com a dela.</p>\n ` +
    `<div class="temas">` +
    TEMAS.map(
      ([n, t], i) =>
        `<button class="tm${igual(t) ? ' on' : ''}" data-a="pftema" data-v="${i}" data-tm="${i}" aria-pressed="${igual(t)}">` +
        `<span class="tmv">${D20_SVG}<b>${n}</b><i></i><i></i></span></button>`
    ).join('') +
    `</div></section>\n <div class="cols"><div class="grid"><section class="card"><h3>Ajuste fino</h3>\n ` +
    `<label>Claro ou escuro</label>` +
    seg('modo', [
      ['', 'Igual ao aparelho'],
      ['light', 'Claro'],
      ['dark', 'Escuro']
    ]) +
    `\n <label class="csep">Cor de destaque</label><div class="chips">` +
    CORES.map(([k, n, h]) => chip('cor', k, n, `<i class="bola" style="background:${h}"></i>`, 'display:inline-flex;align-items:center;gap:7px')).join('') +
    `<label class="chip ${tema.cor === 'custom' ? 'on' : ''}" style="cursor:pointer">Outra ` +
    `<input type="color" id="pf-hex" value="` +
    (/^#[0-9a-f]{6}$/i.test(tema.hex || '') ? tema.hex : '#b0172d') +
    `" style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none"></label></div>\n ` +
    `<label class="csep">Fundo</label><div class="chips">${FUNDOS.map(([k, n]) => chip('fundo', k, n)).join('')}</div>\n ` +
    `<button class="btn ghost sm csep" data-a="pfreset">Voltar tudo ao padrão</button>${apelidoNaContaHTML(on, nk)}` +
    `<section class="card"><h3>Letras</h3><label>Títulos</label><div class="chips">` +
    FONTES.map(([k, n, ff]) => chip('fonte', k, n, '', `font-family:${ff.replace(/"/g, "'")}`)).join('') +
    `</div>\n <label class="csep">Textos</label><div class="chips">` +
    TEXTOS.map(([k, n, ff]) => chip('texto', k, n, '', `font-family:${ff.replace(/"/g, "'")}`)).join('') +
    `</div>\n <label class="csep">Tamanho</label>${seg('tam', TAMANHOS_DE_LETRA)}` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">O mapa da mesa tem zoom próprio e não muda de tamanho.</p>` +
    `</section>\n <section class="card"><h3>Efeitos</h3><div class="cfgl sw" style="margin:0">` +
    chave('brasas', 'Brasas na tela principal', 'As fagulhas que sobem no fundo', fundoLigado()) +
    chave('fx', 'Efeitos no mapa', 'Magias, clima e golpes animados na mesa', efeitosVisuaisLigados()) +
    chave('dados3d', 'Dados 3D', 'Os dados caem na tela quando alguém rola', (PERFIL.ef || {}).dados3d !== false) +
    chave('calmo', 'Menos movimento', 'Desliga as animações do site inteiro', !!efeitos.calmo) +
    `</div></section></div></div>\n <figure class="frase" aria-hidden="true">` +
    `<blockquote>“Você pode ser melhor ou você pode ser perfeito…”</blockquote>` +
    `<figcaption>Nyckollas, O crítico</figcaption></figure>` +
    `<p class="mute" style="font-size:12px;text-align:center;margin:0 0 10px">Versão ${APP_VER}</p>`;
  el.querySelectorAll('[data-tm]').forEach(b => {
    const t = TEMAS[+b.dataset.tm][1];
    b.style.colorScheme = t.modo || 'light dark';
    ['--acc', '--accInk', '--bg', '--panel', '--panel2', '--line'].forEach(v => b.style.setProperty(v, TEMA0[v]));
    temaVariaveis(b.style, t);
  });
  // aberta pelo hub: o visual do hub no lugar dos temas do sistema (30-telas/016)
  if (document.body.dataset.forja && typeof visualDoHubNaConta === 'function') {
    aplicaVisualDoHub();
    visualDoHubNaConta(el);
  } else if (sistemaAtual().temaFixo) temaFixoNaConta(el);
  equilibra(el);
}
/* cores originais, para as prévias não herdarem o tema atual */
const TEMA0 = {
  '--acc': 'light-dark(#b0172d,#ea5567)',
  '--accInk': '#fff',
  '--bg': 'light-dark(#f3ece2,#16100e)',
  '--panel': 'light-dark(#fffaf3,#211816)',
  '--panel2': 'light-dark(#ebe0d1,#2c201d)',
  '--line': 'light-dark(#dccdbb,#3b2c28)'
};
document.addEventListener('change', async evento => {
  if (evento.target.id === 'pf-hex') {
    PERFIL.tema = { ...(PERFIL.tema || {}), cor: 'custom', hex: evento.target.value };
    guardaPerfil();
    desenhaConta();
  }
  if (evento.target.id === 'pf-f' && evento.target.files && evento.target.files[0] && usuarioLogado) {
    const elemento = $('#pf-st');
    try {
      elemento.textContent = 'Preparando a foto…';
      let u = await imagemQuadrada(evento.target.files[0], 192);
      PERFIL.foto = u;
      guardaPerfil();
      desenhaConta();
    } catch (x) {
      elemento.textContent = (x && x.message) || 'Não foi possível abrir essa imagem.';
    }
  }
});
/* corta no meio e reduz: a foto inteira ocupa uns 10 KB */
async function imagemQuadrada(file, t) {
  const u = await comprimeImagem(file, 900, 0.9),
    im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('Não foi possível abrir essa imagem.'));
      i.src = u;
    }),
    m = Math.min(im.width, im.height),
    elemento = document.createElement('canvas');
  elemento.width = elemento.height = t;
  elemento.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2.6, m, m, 0, 0, t, t);
  return elemento.toDataURL('image/jpeg', 0.82);
}
/* o tema do site vale em tudo; numa ficha, o que ela tiver de próprio passa na frente */
function aplicaTema(ficha) {
  const raiz = document.documentElement,
    st = raiz.style,
    cp = !!SISTEMAS[modoDoSite()].temaFixo,
    tema = {
      ...(cp ? {} : PERFIL.tema || {}),
      ...Object.fromEntries(Object.entries((ficha && ficha.tema) || {}).filter(x => x[1] && !(cp && ['modo', 'fundo', 'fonte'].includes(x[0]))))
    };
  ['--acc', '--accInk', '--bg', '--panel', '--panel2', '--line', '--ff', '--gold', '--sup'].forEach(v => st.removeProperty(v));
  delete raiz.dataset.swf;
  raiz.removeAttribute('data-theme');
  document.body.style.removeProperty('background-image');
  if (tema.modo) raiz.setAttribute('data-theme', tema.modo);
  temaVariaveis(st, tema);
  if (tema.fundo === 'noite')
    document.body.style.backgroundImage =
      'radial-gradient(1px 1px at 20% 30%,rgb(255 255 255/.35),transparent),radial-gradient(1px ' +
      '1px at 70% 80%,rgb(255 255 255/.25),transparent),radial-gradient(1.5px 1.5px at 40% ' +
      '60%,rgb(255 255 255/.2),transparent)';
  if (modoDoSite() === 'cpr' && tema.cpf && CP_FUNDOS.some(z => z[0] === tema.cpf)) raiz.dataset.cpf = tema.cpf;
  else delete raiz.dataset.cpf;
  /* Cyberpunk e SW5e: paleta, fundo e letras escolhidos na Conta (068); a cor e o fundo da ficha vencem */
  if (cp) aplicaVisualDoModo(raiz, st, tema);
  const fo = FONTES.find(x => x[0] === tema.fonte);
  if (fo && tema.fonte) {
    carregaFonte(fo);
    st.setProperty('--ff', 'Ic,' + fo[2]);
  }
}
function temaVariaveis(st, tema) {
  const c = tema.cor === 'custom' ? tema.hex : (CORES.find(x => x[0] === tema.cor) || [])[2];
  if (c && tema.cor) {
    corPoe(st, c);
    st.setProperty('--gold', `light-dark(color-mix(in srgb,${c} 55%,#9a6a08),color-mix(in srgb,${c} 45%,#ecbc52))`);
  }
  const cc = c || '#b0172d';
  if (tema.fundo === 'tinge') {
    st.setProperty('--bg', `light-dark(color-mix(in srgb,${cc} 10%,#f3ece2),color-mix(in srgb,${cc} 14%,#16100e))`);
    st.setProperty('--panel', `light-dark(color-mix(in srgb,${cc} 4%,#fffaf3),color-mix(in srgb,${cc} 9%,#211816))`);
    st.setProperty('--panel2', `light-dark(color-mix(in srgb,${cc} 12%,#ebe0d1),color-mix(in srgb,${cc} 16%,#2c201d))`);
    st.setProperty('--line', `light-dark(color-mix(in srgb,${cc} 18%,#dccdbb),color-mix(in srgb,${cc} 22%,#3b2c28))`);
  }
  if (tema.fundo === 'pergaminho') {
    st.setProperty('--bg', 'light-dark(#e9dcc0,#1d170f)');
    st.setProperty('--panel', 'light-dark(#f6ecd6,#262014)');
    st.setProperty('--panel2', 'light-dark(#e2d2b2,#30281a)');
    st.setProperty('--line', 'light-dark(#cdb88f,#4a3d26)');
  }
  if (tema.fundo === 'noite') {
    st.setProperty('--bg', 'light-dark(#e6e9f2,#0b0f1e)');
    st.setProperty('--panel', 'light-dark(#f7f8fc,#131a2e)');
    st.setProperty('--panel2', 'light-dark(#dde2ef,#1b2440)');
    st.setProperty('--line', 'light-dark(#c7cde0,#28324f)');
  }
  if (tema.fundo === 'floresta') {
    st.setProperty('--bg', 'light-dark(#e3ecdf,#0f1a12)');
    st.setProperty('--panel', 'light-dark(#f4f8f1,#16241a)');
    st.setProperty('--panel2', 'light-dark(#d6e3d0,#1e3023)');
    st.setProperty('--line', 'light-dark(#bfd1b8,#2c4533)');
  }
}
function temaHTML(ficha) {
  // SW5e e Cyberpunk (temaFixo): os temas do D&D não valem; a ficha escolhe paleta, fundo e letras do próprio sistema (068)
  if ((SISTEMAS[mundoDe(ficha)] || {}).temaFixo) return visualDaFichaHTML(ficha);
  return temaHTMLCompleto(ficha);
}
function temaHTMLCompleto(ficha) {
  const tema = ficha.tema || {};
  return (
    `<div class="card"><h3>Aparência da ficha</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 8px">Só muda a aparência desta ficha.</p>\n <label>Cor</label>` +
    `<div class="chips">` +
    CORES.map(
      ([k, n, h]) =>
        `<button class="chip ${(tema.cor || '') === k ? 'on' : ''}" data-a="tema" data-k="cor" data-v="${k}" style="gap:6px">` +
        `<i style="width:14px;height:14px;border-radius:50%;background:${h};display:inline-block"></i>${n}</button>`
    ).join('') +
    `<label class="chip ${tema.cor === 'custom' ? 'on' : ''}" style="gap:6px;cursor:pointer">Outra ` +
    `<input type="color" id="tema-hex" value="${tema.hex || '#b0172d'}"` +
    ` style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none"></label></div>\n ` +
    `<label style="margin-top:10px">Contorno do retrato</label><div class="chips">` +
    [['', 'Dourado (padrão)', 'var(--gold)'], ...CORES.slice(1)]
      .map(
        ([k, n, h]) =>
          `<button class="chip ${(tema.anel || '') === k ? 'on' : ''}" data-a="tema" data-k="anel" data-v="${k}" style="gap:6px">` +
          `<i style="width:14px;height:14px;border-radius:50%;border:3px solid ${h};display:inline-block"></i>${n}</button>`
      )
      .join('') +
    `<label class="chip ${tema.anel === 'custom' ? 'on' : ''}" style="gap:6px;cursor:pointer">Outra ` +
    `<input type="color" id="tema-anel" value="${tema.anelHex || '#d4af37'}"` +
    ` style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none"></label></div>\n ` +
    `<label style="margin-top:10px">Modo</label><div class="seg">` +
    [
      ['', 'Automático'],
      ['light', 'Claro'],
      ['dark', 'Escuro']
    ]
      .map(([k, n]) => `<button data-a="tema" data-k="modo" data-v="${k}" class="${(tema.modo || '') === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>\n <label style="margin-top:10px">Fundo</label><div class="chips">` +
    FUNDOS.map(([k, n]) => `<button class="chip ${(tema.fundo || '') === k ? 'on' : ''}" data-a="tema" data-k="fundo" data-v="${k}">${n}</button>`).join('') +
    `</div>\n <label style="margin-top:10px">Fonte dos títulos</label><div class="chips">` +
    FONTES.map(
      ([k, n, ff]) =>
        `<button class="chip ${(tema.fonte || '') === k ? 'on' : ''}" data-a="tema" data-k="fonte" data-v="${k}"` +
        ` style="font-family:${ff.replace(/"/g, "'")}">${n}</button>`
    ).join('') +
    `</div>\n ` +
    (ficha.tema && Object.keys(ficha.tema).length ? '<button class="btn sm ghost" data-a="temareset" style="margin-top:10px">Voltar ao padrão</button>' : '') +
    `</div>`
  );
}
/* ---------- Aba de anotações em grupos ---------- */
let notaBusca = '';
const gruposFechados = new Set();
function notasHTML(f) {
  const busca = notaBusca.trim().toLowerCase(),
    grupos = f.grupos || [];
  const bate = x =>
    !busca ||
    String(x || '')
      .toLowerCase()
      .includes(busca);
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Anotações ` +
    `<button class="btn sm pri" data-a="gnovo">+ Novo grupo</button></h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 8px">Organize em grupos (ex.: Missões, NPCs, Lugares, Sessão 3) e` +
    ` crie quantas anotações quiser dentro de cada um. Tudo salva sozinho.</p>\n ` +
    `<input type="search" id="nota-q" placeholder="Buscar nas anotações" value="${esc(notaBusca)}"` +
    ` aria-label="Buscar nas anotações"></div>\n ` +
    (grupos.length
      ? grupos
          .map((g, gi) => {
            const ns = g.notas.map((n, ni) => ({ ...n, ni })).filter(n => bate(g.n) || bate(n.t) || bate(n.x));
            if (busca && !ns.length && !bate(g.n)) return '';
            const fech = gruposFechados.has(g.id) && !busca;
            return (
              `<div class="card" style="margin-bottom:12px"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center">` +
              `<button class="btn sm ghost" data-a="gtoggle" data-v="${g.id}" aria-expanded="${!fech}"` +
              ` aria-label="${fech ? 'Abrir' : 'Fechar'} grupo" style="width:40px;padding:0">${fech ? '▸' : '▾'}</button>` +
              `<input data-gn="${gi}" value="${esc(g.n)}" aria-label="Nome do grupo"` +
              ` style="font-family:var(--ff);font-weight:700;font-size:18px;flex:1;min-width:0">` +
              `<span class="mute" style="font-size:13px;white-space:nowrap">${g.notas.length} nota${g.notas.length === 1 ? '' : 's'}` +
              `</span><button class="x" data-a="gdel" data-v="${gi}" aria-label="Apagar grupo ${esc(g.n)}">×</button></div>\n  ` +
              (fech
                ? ''
                : `<div class="grid" style="gap:10px;margin-top:10px">` +
                  ns
                    .map(
                      n =>
                        `<div style="border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--panel2)">` +
                        `<div class="row" style="gap:8px;flex-wrap:nowrap">` +
                        `<input data-nt="${gi}" data-i="${n.ni}" value="${esc(n.t)}" placeholder="Título" aria-label="Título da anotação"` +
                        ` style="font-weight:700;flex:1;min-width:0">` +
                        `<button class="x" data-a="ndel" data-g="${gi}" data-v="${n.ni}" aria-label="Apagar anotação">×</button></div>` +
                        `<textarea data-nx="${gi}" data-i="${n.ni}" placeholder="Escreva aqui… (dá para colar imagens com Ctrl+V)"` +
                        ` aria-label="Texto da anotação"` +
                        ` style="margin-top:6px;min-height:90px;white-space:pre-wrap">${esc(n.x)}</textarea>${notaImgsHTML(n, gi)}</div>`
                    )
                    .join('') +
                  `\n  <button class="btn sm" data-a="nnova" data-v="${gi}">+ Anotação neste grupo</button></div>`) +
              `</div>`
            );
          })
          .join('')
      : '<div class="info">Nenhum grupo ainda. Toque em <b>+ Novo grupo</b> para começar.</div>')
  );
}
function notaImgsHTML(nota, gi) {
  const im = nota.im || [];
  return (
    `<div class="nimgs">` +
    im
      .map(
        (u, k) =>
          `<span class="nimg">` +
          `<button data-a="nimgver" data-g="${gi}" data-i="${nota.ni}" data-k="${k}" aria-label="Ver imagem ${k + 1}">` +
          `<img src="${imagemSegura(u)}" alt=""></button>` +
          `<button class="x" data-a="nimgrm" data-g="${gi}" data-i="${nota.ni}" data-k="${k}"` +
          ` aria-label="Remover imagem ${k + 1}">×</button></span>`
      )
      .join('') +
    (im.length < 8
      ? `<label class="btn sm ghost" style="cursor:pointer">🖼 ${im.length ? 'Mais imagens' : 'Adicionar imagem'}` +
        `<input type="file" accept="image/*" multiple hidden data-nimg="${gi}" data-i="${nota.ni}"></label>`
      : '') +
    `</div>`
  );
}
async function notaImagemAdiciona(gi, ni, files) {
  const ficha = fichaAberta();
  const nota = ficha && ficha.grupos && ficha.grupos[gi] && ficha.grupos[gi].notas[ni];
  if (!nota) return;
  const lista = [...files].filter(x => /^image\//.test(x.type)).slice(0, 8 - (nota.im || []).length);
  if (!lista.length) {
    mostraRolagem({ label: 'Anotação', total: '🖼', det: 'Cada anotação guarda até 8 imagens.' });
    return;
  }
  try {
    for (const fl of lista) {
      const u = await comprimeImagem(fl, 1000, 0.72);
      nota.im = nota.im || [];
      nota.im.push(u);
    }
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({ label: 'Anotação', total: '🖼 +' + lista.length, det: 'Imagem adicionada à anotação.' });
  } catch (e) {
    mostraRolagem({ label: 'Anotação', total: '—', det: esc(e.message || 'Não foi possível abrir essa imagem.') });
  }
}
let caracteristicaEditada = null;
/* ---------- Características editáveis: nome, texto, usos ----------
   f.fe[chave] = {n, u:{...}, rid, off} · f.rsx[id do recurso] = {n, q, rest, roll} · quantidade q = {m:'auto'|'fixo'|'pb'|atributo|'lv'|'cl', v, c} */
const edicaoDaCaracteristica = (f, k) => (f.fe || {})[k] || {};
const chaveDaCaracteristica = (c, t) => 'c:' + c + ':' + t.nv + ':' + t.n;
/* características do nível já com nome e texto editados (as escondidas saem) */
/* características opcionais de Tasha (2014): as escolhidas podem tirar da ficha a que substituem */
const temOpcionalDeClasse = (f, c, k) => f.sis !== '2024' && ((f.esc || {})['opc_' + c] || []).includes(k),
  ehExploradorHabil = f => (temOpcionalDeClasse(f, 'patrulheiro', 'explhabil') ? nivelNaClasse(f, 'patrulheiro') : 0);
const opcionaisTirados = (ficha, c) => {
  const L = ficha.sis !== '2024' && (ficha.esc || {})['opc_' + c],
    g = L && L.length && window.ESC && ESC.G.find(x => x.id === 'opc_' + c);
  return g ? g.o.filter(o => L.includes(o[0]) && o[4] && o[4].tira && nivelNaClasse(ficha, c) >= o[2]).map(o => o[4].tira) : [];
};
const doNivelO = (f, x, l) => {
  const L = REGRAS_DND.doNivel(x.c, l, x.sk, f.sis) || [],
    T = opcionaisTirados(f, x.c);
  return T.length ? L.filter(t => !T.some(re => re.test(t.n))) : L;
};
const doNivelF = (ficha, classe, l) =>
  doNivelO(ficha, classe, l)
    .map(t => {
      const k = chaveDaCaracteristica(classe.c, t),
        e = edicaoDaCaracteristica(ficha, k),
        tx = (ficha.txt || {})[k];
      return { ...t, k, off: !!e.off, n: e.n || t.n, t: tx != null ? tx : t.t };
    })
    .filter(t => !t.off);
function quantidadeDeUsos(ficha, contas, uso, base) {
  uso = uso || { m: 'auto' };
  const valor = Math.floor(+uso.v || 0);
  let total =
    uso.m === 'auto'
      ? base
      : uso.m === 'fixo'
        ? valor
        : uso.m === 'pb'
          ? contas.pb + valor
          : uso.m === 'lv'
            ? contas.lvl + valor
            : uso.m === 'cl'
              ? (+((ficha.classes || []).find(x => x.c === uso.c) || {}).n || 0) + valor
              : contas.m[uso.m] !== undefined
                ? Math.max(1, contas.m[uso.m] + valor)
                : base;
  return Math.max(0, Math.min(999, total || 0));
}
function recursoEdita(ficha, contas, recursos) {
  const X = ficha.rsx || {};
  recursos = caracteristicaRecursoFora(ficha, recursos).map(r => {
    const e = X[r.id];
    if (!e) return { ...r, _o: r };
    const o = { ...r, _o: r };
    if (e.n) o.n = e.n;
    if (e.q && e.q.m !== 'auto') o.max = quantidadeDeUsos(ficha, contas, e.q, r.max);
    if (e.rest) o.rest = e.rest;
    if (e.roll !== undefined) {
      o.roll = e.roll;
      if (e.roll !== r.roll && /^d?\d*d?\d+/.test(String(r.info || ''))) o.info = e.roll;
    }
    return o;
  });
  const cria = (id, n, u) =>
    recursos.push({ id, n, max: quantidadeDeUsos(ficha, contas, u.q, 0), rest: u.rest || 'longo', roll: u.roll || undefined, prop: 1 });
  for (const k in ficha.fe || {}) {
    const e = ficha.fe[k];
    if (!e || !e.u || e.off) continue;
    const p = k.split(':');
    if (p[0] === 'c' && !(ficha.classes || []).some(x => x.c === p[1] && +x.n >= +p[2])) continue;
    if (p[0] === 'e' && p[1] !== ficha.especie) continue;
    cria(e.u.id, e.n || p.slice(p[0] === 'c' ? 3 : 2).join(':'), e.u);
  }
  (ficha.feats || []).forEach(t => {
    if (t && t.u && caracteristicaVale(ficha, t)) cria(t.u.id, t.n, t.u);
  });
  recursosDosPoderesDoItem(ficha).forEach(r => recursos.push(r));
  return recursos;
}
const caracteristicaBases = f => {
  const g = { ...f, fe: {}, rsx: {}, feats: [] };
  return recursosDaFicha(g, calcula(g)).filter(r => !r.ipw);
};
const NOMES_DOS_DESCANSOS = [
  ['longo', 'Descanso longo'],
  ['curto', 'Descanso curto'],
  ['curto1', '1 no curto, todos no longo'],
  ['combate', 'Fim do combate'],
  ['nunca', 'Não volta sozinho']
];
function formularioDeUsos(ficha, usos, auto) {
  usos = usos || {};
  const quantidade = usos.q || { m: auto !== undefined ? 'auto' : 'fixo', v: 1 },
    cl = (ficha.classes || []).map(x => [`cl:${x.c}`, 'Nível de ' + ((CLASSES[x.c] || {}).n || x.c)]);
  const cur_ = quantidade.m === 'cl' ? 'cl:' + quantidade.c : quantidade.m;
  return (
    `<div class="mini"><div><label for="us-m">Quantidade</label><select id="us-m">` +
    (auto !== undefined ? `<option value="auto"${cur_ === 'auto' ? ' selected' : ''}>Automática (${auto})</option>` : '') +
    `<option value="fixo"${cur_ === 'fixo' ? ' selected' : ''}>Número fixo</option>` +
    `<option value="pb"${cur_ === 'pb' ? ' selected' : ''}>Bônus de proficiência</option>` +
    ATRIBUTOS.map(a => `<option value="${a}"${cur_ === a ? ' selected' : ''}>Modificador de ${NOME_DO_ATRIBUTO[a]} (mín. 1)</option>`).join('') +
    `<option value="lv"${cur_ === 'lv' ? ' selected' : ''}>Nível do personagem</option>` +
    cl.map(([k, n]) => `<option value="${k}"${cur_ === k ? ' selected' : ''}>${esc(n)}</option>`).join('') +
    `</select></div><div id="us-vw"${cur_ === 'auto' ? ' hidden' : ''}>` +
    `<label for="us-v" id="us-vl">${cur_ === 'fixo' ? 'Usos' : 'Somar (opcional)'}</label>` +
    `<input id="us-v" type="number" min="-20" max="999" inputmode="numeric"` +
    ` value="${esc(quantidade.v ?? (cur_ === 'fixo' ? 1 : 0))}"></div><div><label for="us-r">Recupera em</label><select id="us-r">` +
    NOMES_DOS_DESCANSOS.map(([k, n]) => `<option value="${k}"${(usos.rest || 'longo') === k ? ' selected' : ''}>${n}</option>`).join('') +
    `</select></div></div>\n <div style="margin-top:8px"><label for="us-d">Dado para rolar (opcional)</label>` +
    `<input id="us-d" value="${esc(usos.roll || '')}" placeholder="Ex.: 1d10+5"></div>`
  );
}
/* lê o formulário; null = dado inválido (já avisado) */
const usoDeRecurso = (f, r) => {
  const e = (f.rsx || {})[r.id] || {};
  return { q: e.q || { m: 'auto' }, rest: e.rest || r.rest || 'longo', roll: e.roll !== undefined ? e.roll : r.roll || '' };
};
/* editor de uma característica de classe, subclasse ou espécie */
function textoDeEditar(chave, orig, nome) {
  const ficha = fichaAberta(),
    edicao = edicaoDaCaracteristica(ficha, chave),
    cur = (ficha.txt || {})[chave],
    bases = caracteristicaBases(ficha),
    lig = edicao.u
      ? 'novo'
      : edicao.rid !== undefined
        ? edicao.rid
          ? 'r:' + edicao.rid
          : 'nao'
        : (bases.find(r => tiraAcentos(r.n) === tiraAcentos(nome)) || {}).id
          ? 'r:' + bases.find(r => tiraAcentos(r.n) === tiraAcentos(nome)).id
          : 'nao';
  caracteristicaEditada = { tipo: 'txt', k: chave, orig, nome, B: bases };
  abreJanela(
    `<h3>Editar característica</h3>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">As mudanças valem só para esta ficha.</p>\n ` +
      `<label for="ed-n">Nome</label><input id="ed-n" maxlength="80" value="${esc(edicao.n || nome)}">\n ` +
      `<label for="ed-t" style="margin-top:8px">Texto</label>` +
      `<textarea id="ed-t" style="min-height:150px;white-space:pre-wrap">${esc(cur != null ? cur : orig)}</textarea>\n ` +
      `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><label for="ed-us">Usos</label>` +
      `<select id="ed-us"><option value="nao"${lig === 'nao' ? ' selected' : ''}>Sem contador</option>` +
      `<option value="novo"${lig === 'novo' ? ' selected' : ''}>Criar contador para ela</option>` +
      (bases.length
        ? `<optgroup label="Usar um recurso que já existe">` +
          bases
            .map(
              r =>
                `<option value="r:${esc(r.id)}"${lig === 'r:' + r.id ? ' selected' : ''}` +
                `>${esc(((ficha.rsx || {})[r.id] || {}).n || r.n)}${r.max ? ' (' + r.max + ')' : ''}</option>`
            )
            .join('') +
          `</optgroup>`
        : '') +
      `</select><div id="ed-uf" style="margin-top:8px">${editorUsoHTML(ficha, lig, edicao, bases)}</div></div>\n ` +
      `<p class="mute" id="ed-st"` +
      ` style="font-size:13px;margin:8px 0 0">O contador aparece em Recursos, na aba Combate.</p>\n ` +
      `<div class="row" style="justify-content:space-between;margin-top:12px;gap:8px;flex-wrap:wrap">` +
      `<span class="row" style="gap:8px">` +
      (cur != null || (ficha.fe && ficha.fe[chave]) ? '<button class="btn ghost" data-a="edrestaura">Restaurar original</button>' : '') +
      `<button class="btn ghost" data-a="edesconde" style="color:var(--acc)">Remover</button></span><div class="row">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="edsalva">Salvar</button></div></div>`
  );
}
function editorUsoHTML(ficha, lig, e, B) {
  if (lig === 'nao') return '';
  if (lig === 'novo') return formularioDeUsos(ficha, e.u);
  const r = B.find(x => 'r:' + x.id === lig);
  return r ? formularioDeUsos(ficha, usoDeRecurso(ficha, r), r.max) : '';
}
/* editor de um recurso da aba Combate */
function recursoJanela(id) {
  const ficha = fichaAberta(),
    c = calcula(ficha),
    r = recursosDaFicha(ficha, c).find(x => x.id === id);
  if (!r) return;
  const e = (ficha.rsx || {})[id] || {},
    o = r._o || r;
  caracteristicaEditada = { tipo: 'res', id, prop: !!r.prop, o };
  const own = r.prop ? Object.values(ficha.fe || {}).find(x => x && x.u && x.u.id === id) || (ficha.feats || []).find(x => x && x.u && x.u.id === id) : null;
  abreJanela(
    `<h3>Editar recurso</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Vale só para esta ficha.</p>` +
      `<label for="ed-n">Nome</label><input id="ed-n" maxlength="80" value="${esc(r.n)}"><div style="margin-top:8px">` +
      (own ? formularioDeUsos(ficha, own.u) : formularioDeUsos(ficha, usoDeRecurso(ficha, o), o.max)) +
      `</div><div class="row" style="justify-content:space-between;margin-top:12px">` +
      (!r.prop
        ? `<span class="row" style="gap:8px">` +
          (Object.keys(e).length ? '<button class="btn ghost" data-a="resrest">Restaurar original</button>' : '') +
          `<button class="btn ghost" data-a="resrem" style="color:var(--acc)">Remover</button></span>`
        : '<span></span>') +
      `<div class="row"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="ressalva">Salvar</button></div></div>`
  );
}
/* grava mudança num recurso existente, guardando só o que difere do original */
function nivelDaFicha(f) {
  const L = (f.classes || []).map(x => +x.n || 0);
  return f.gest && L.length > 1 ? Math.max(...L) : L.reduce((a, x) => a + x, 0);
}
function nivelParaCaracteristica(ficha, t) {
  const g = String(t.g || '');
  if (g[0] === 'c' || g[0] === 's') return +((ficha.classes || []).find(x => x.c === g.slice(2)) || {}).n || 0;
  return (ficha.classes || []).reduce((a, x) => a + (+x.n || 0), 0);
}
function caracteristicaTemDono(ficha, t) {
  const g = String(t.g || '');
  if (g[0] === 'c' || g[0] === 's') return (ficha.classes || []).some(x => x.c === g.slice(2)) ? 'c:' + g.slice(2) : '';
  return g[0] === 'e' && g.slice(2) === ficha.especie ? 'e' : '';
}
function caracteristicaVale(f, t) {
  return !!t && !(t.g && !caracteristicaTemDono(f, t)) && !(+t.nv > nivelParaCaracteristica(f, t));
}
function caracteristicaGrupos(ficha, g) {
  const lista = [];
  (ficha.classes || []).forEach(x => {
    const n = (CLASSES[x.c] || {}).n || x.c;
    lista.push(['c:' + x.c, 'Classe: ' + n], ['s:' + x.c, 'Subclasse: ' + (x.sub || 'de ' + n)]);
  });
  const sp = especieDe(ficha);
  if (ficha.especie) lista.push(['e:' + ficha.especie, 'Espécie: ' + ((sp && sp.n) || ficha.especie)]);
  lista.push(['', 'Outra origem']);
  if (g && !lista.some(x => x[0] === g)) lista.unshift([g, 'Origem atual (fora da ficha)']);
  return lista;
}
function caracteristicaLinha(ficha, caracteristica, i) {
  const vale = caracteristicaVale(ficha, caracteristica),
    temDono = caracteristicaTemDono(ficha, caracteristica),
    grupo = String(caracteristica.g || ''),
    classe = (ficha.classes || []).find(x => x.c === grupo.slice(2)),
    de = caracteristica.g
      ? temDono
        ? grupo[0] === 's'
          ? (classe && classe.sub) || 'Subclasse'
          : ''
        : 'era de ' +
          (grupo[0] === 'e'
            ? (especieDe({ ...ficha, especie: grupo.slice(2) }) || {}).n || grupo.slice(2)
            : (CLASSES[grupo.slice(2)] || {}).n || grupo.slice(2)) +
          ', fora da ficha'
      : caracteristica.de;
  return (
    `<div class="ft${grupo[0] === 's' ? ' sb' : ''}"${caracteristica.g && !vale ? ' style="opacity:.55"' : ''}>` +
    `<span class="lv">${caracteristica.nv ? esc(caracteristica.nv) : '•'}</span>` +
    `<div>` +
    `<b data-a="togdesc">${esc(caracteristica.n)}` +
    `</b>${de ? ` <em>${esc(de)}</em>` : ''}${temDono ? ' <em>· adicionada</em>' : ''}` +
    (temDono && !vale ? ` <em>· a partir do nível ${esc(caracteristica.nv)}</em>` : '') +
    (+caracteristica.ca ? ` <em style="color:var(--sup)">· ${comSinal(+caracteristica.ca)} CA</em>` : '') +
    `<p>${esc(caracteristica.t)}</p></div><div class="col-x">` +
    `<button class="x" data-a="edtx" data-t="feat" data-v="${i}" aria-label="Editar ${esc(caracteristica.n)}"` +
    ` title="Editar">✎</button>` +
    `<button class="x" data-a="rmfeat" data-v="${i}" aria-label="Remover ${esc(caracteristica.n)}">×</button></div></div>`
  );
}
const caracteristicaLista = (f, dono) => (f.feats || []).map((t, i) => (caracteristicaTemDono(f, t) === dono ? caracteristicaLinha(f, t, i) : '')).join('');
const botaoNovaCaracteristica = (g, txt) => `<button class="btn sm" data-a="novafeat" data-v="${esc(g)}">+ ${txt}</button>`;
const caracteristicaBotaoClasse = x =>
  `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">` +
  botaoNovaCaracteristica('c:' + x.c, 'Característica de classe') +
  botaoNovaCaracteristica('s:' + x.c, 'Característica de subclasse') +
  `</div>`;
const caracteristicaBotaoEspecie = f => `<div style="margin-top:10px">${botaoNovaCaracteristica('e:' + f.especie, 'Traço de espécie')}</div>`;
/* ---- remoção: a característica sai da lista e leva junto o contador e o bônus automático ---- */
const caracteristicasRemovidas = f => Object.keys(f.fe || {}).filter(k => f.fe[k] && f.fe[k].off);
/* true = a classe tinha uma característica com esse nome, foi removida e não sobrou outra igual. cls '' = qualquer classe; nv = só a desse nível */
function caracteristicaSem(ficha, cls, re, nv) {
  if (!ficha.fe || !caracteristicasRemovidas(ficha).length) return false;
  let tirou = false;
  for (const classe of ficha.classes || []) {
    if (cls && classe.c !== cls) continue;
    for (let l = 1; l <= Math.min(30, +classe.n || 0); l++) {
      if (nv && l !== nv) continue;
      for (const t of REGRAS_DND.doNivel(classe.c, l, classe.sk, ficha.sis) || [])
        if (re.test(t.n)) {
          if (edicaoDaCaracteristica(ficha, chaveDaCaracteristica(classe.c, t)).off) tirou = true;
          else return false;
        }
    }
  }
  return tirou;
}
const tracosRemovidos = ficha =>
  caracteristicasRemovidas(ficha)
    .filter(k => k.startsWith('e:' + ficha.especie + ':'))
    .map(k => k.slice(('e:' + ficha.especie + ':').length));
const nomeSemUsos = n =>
  tiraAcentos(String(n || ''))
    .replace(/\s*\(.*?\)/g, '')
    .trim();
/* recursos que saem por causa das características removidas */
function caracteristicaRecursoFora(ficha, recursos) {
  const rem = caracteristicasRemovidas(ficha),
    edicoes = ficha.rsx || {};
  if (!rem.length) return recursos.filter(r => !(edicoes[r.id] && edicoes[r.id].off));
  const nomes = [],
    ids = new Set(),
    vivas = new Set();
  (ficha.classes || []).forEach(classe => {
    for (let l = 1; l <= Math.min(30, +classe.n || 0); l++)
      (REGRAS_DND.doNivel(classe.c, l, classe.sk, ficha.sis) || []).forEach(t => {
        const e = edicaoDaCaracteristica(ficha, chaveDaCaracteristica(classe.c, t));
        if (e.off) {
          nomes.push(nomeSemUsos(t.n));
          if (e.rid) ids.add(e.rid);
        } else vivas.add(nomeSemUsos(t.n));
      });
  });
  tracosRemovidos(ficha).forEach(n => nomes.push('e|' + nomeSemUsos(n)));
  const LIG = { foco: /^foco do monge$/, ki: /^ki$/, pontos: /^fonte de magia$/ };
  return recursos.filter(r => {
    if ((edicoes[r.id] && edicoes[r.id].off) || ids.has(r.id)) return false;
    const n = nomeSemUsos(r.n),
      esp = /^esp_/.test(r.id);
    return !nomes.some(q => {
      if (q.startsWith('e|')) return esp && n.includes(q.slice(2));
      return !esp && !vivas.has(q) && (LIG[r.id] ? LIG[r.id].test(q) : q.length > 3 && n.startsWith(q));
    });
  });
}
/* resistências da espécie que vieram de um traço removido */
function caracteristicaTiraRecurso(ficha, L) {
  const rem = tracosRemovidos(ficha);
  if (!rem.length) return L;
  const texto = ((tracosDe(ficha) || {}).tr || [])
    .filter(x => rem.includes(x[0]))
    .map(x => tiraAcentos(x[0] + ' ' + x[1]))
    .filter(x => /resist/.test(x));
  return texto.length ? L.filter(d => !texto.some(x => x.includes(tiraAcentos(d)) || /linhagem|ancestral|heranca/.test(x))) : L;
}
const caracteristicaTagR = (a, v, n) => `<button class="btn sm ghost" data-a="${a}" data-v="${esc(v)}" title="Trazer de volta">↩ ${esc(n)}</button>`;
/* lista de removidas de um cartão: 'c:classe', 'e' ou '' */
function caracteristicasRemovidasHTML(ficha, dono) {
  const ro = soLeitura && ficha.id === ID_SO_LEITURA,
    pre = dono === 'e' ? 'e:' + ficha.especie + ':' : dono ? dono + ':' : null,
    removidas = (pre ? caracteristicasRemovidas(ficha).filter(k => k.startsWith(pre)) : [])
      .map(k =>
        caracteristicaTagR(
          'fevolta',
          k,
          ficha.fe[k].n ||
            k
              .split(':')
              .slice(dono === 'e' ? 2 : 3)
              .join(':')
        )
      )
      .concat(
        (ficha.feRem || []).map((caracteristica, i) =>
          caracteristicaTemDono(ficha, caracteristica) === dono
            ? `<span class="row" style="gap:2px;flex-wrap:nowrap">${caracteristicaTagR('fevoltaad', i, caracteristica.n)}` +
              `<button class="x" data-a="feapaga" data-v="${i}" aria-label="Apagar ${esc(caracteristica.n)} de vez"` +
              ` title="Apagar de vez">×</button></span>`
            : ''
        )
      )
      .filter(Boolean);
  return removidas.length && !ro
    ? `<div style="margin-top:10px"><small class="mute">Removidas (toque para trazer de volta)</small>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${removidas.join('')}</div></div>`
    : '';
}
const caracteristicaAvisaRemove = n =>
  mostraRolagem({
    label: 'Característica removida',
    total: '✓',
    det: esc(n) + ' saiu da ficha. Para trazer de volta, toque no nome em “Removidas”, no fim do cartão.'
  });
/* peso, cargas, sintonização, efeitos e poderes */
function camposDoItemHTML(item) {
  return (
    `<div class="mini"><div><label for="ed-kg">Peso (kg, cada)</label>` +
    `<input id="ed-kg" type="number" min="0" step="0.1" inputmode="decimal" value="${+item.kg || 0}"></div>` +
    `<div><label for="ed-cg">Cargas máximas</label>` +
    `<input id="ed-cg" type="number" min="0" inputmode="numeric" value="${+item.max || 0}"></div></div>` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0">` +
    `<input type="checkbox" id="ed-sr"` +
    ` style="width:20px;min-height:20px"${pedeSintonia(item) ? ' checked' : ''}> Requer sintonização` +
    `</label>${fxForm('itx', efeitosDoItem(item))}${poderForm(poderesDoItem(item))}`
  );
}
/* a quem pertence, bônus de CA e usos */
function camposDaCaracteristicaHTML(ficha, ft) {
  return (
    `<div class="f2" style="margin:0 0 8px"><div><label for="ed-g">Pertence a</label><select id="ed-g">` +
    caracteristicaGrupos(ficha, ft.g)
      .map(([k, n]) => `<option value="${esc(k)}"${(ft.g || '') === k ? ' selected' : ''}>${esc(n)}</option>`)
      .join('') +
    `</select></div><div id="ed-dw"${ft.g ? ' hidden' : ''}><label for="ed-o">Origem (opcional)</label>` +
    `<input id="ed-o" value="${esc(ft.de || '')}" placeholder="Ex.: Dádiva do mestre"></div></div>` +
    `<div style="margin-bottom:8px"><label for="ed-ca">Bônus de CA</label>` +
    `<input id="ed-ca" type="number" inputmode="numeric" value="${+ft.ca || 0}"></div>` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px">` +
    `<input type="checkbox" id="ed-fu"${ft.u ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Tem usos limitados</label>` +
    `<div id="ed-uf"${ft.u ? '' : ' hidden'} style="margin-bottom:8px">${formularioDeUsos(ficha, ft.u)}</div>`
  );
}
/* acervo: características de qualquer classe, subclasse ou espécie liberada na ficha */
function janelaDeEditar(tipo, i, g, pre) {
  const ficha = fichaAberta(),
    ft =
      tipo === 'feat'
        ? i < 0
          ? { g, n: '', t: '', nv: /^[cs]:/.test(g) ? nivelParaCaracteristica(ficha, { g }) || 1 : '', ...(pre || {}) }
          : ficha.feats[i]
        : null;
  let nome = '',
    txt = '',
    nv = '',
    hb = false,
    orig = '',
    lab = '';
  if (tipo === 'tal') {
    const talento = ficha.tl[i],
      d = TALENTOS_E_ITENS.T[talento.k] || { n: talento.n, r: '' };
    hb = talento.k.startsWith('hb_') && !!CRIACOES[talento.k.slice(3)];
    nome = hb ? CRIACOES[talento.k.slice(3)].nome : d.n;
    orig = d.r || '';
    txt = talento.rx != null ? talento.rx : orig;
    lab = hb ? 'Talento homebrew: a mudança vale para todas as fichas que usam esse talento.' : 'Talento oficial: o texto editado vale só para esta ficha.';
  }
  if (tipo === 'feat') {
    const t = ft;
    nome = t.n;
    txt = t.t || '';
    nv = t.nv || '';
    lab = 'Vale só para esta ficha.';
  }
  if (tipo === 'feat') var extraF = camposDaCaracteristicaHTML(ficha, ft);
  let extra = '';
  if (tipo === 'item') {
    const item = ficha.itens[i];
    hb = !!(item.k && item.k.startsWith('hb_') && CRIACOES[item.k.slice(3)]);
    nome = item.n;
    txt = hb ? CRIACOES[item.k.slice(3)].r || '' : item.obs || '';
    lab = hb
      ? 'Item homebrew: a descrição vale para todas as fichas; o nome e as características mudam só nesta.'
      : 'Nome, características e anotação do item nesta ficha.';
    extra = camposDoItemHTML(item);
  }
  caracteristicaEditada = { tipo, i, hb, orig };
  abreJanela(
    `<h3>` +
      (tipo === 'item' ? 'Editar item' : tipo === 'feat' ? (i < 0 ? 'Nova característica' : 'Editar característica') : 'Editar texto') +
      `</h3>` +
      (tipo === 'feat' && i < 0
        ? `<button class="btn sm" data-a="feacervo" data-v="${esc(ft.g || '')}"` +
          ` style="margin:0 0 8px">📖 Copiar de uma classe, subclasse ou espécie</button>`
        : '') +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">${esc(lab)}</p>\n ` +
      (tipo === 'tal' && !hb
        ? `<p style="margin:0 0 8px"><b>${esc(nome)}</b></p>`
        : `<div class="f2" style="margin:0 0 8px"><div><label for="ed-n">Nome</label><input id="ed-n" value="${esc(nome)}"></div>` +
          (tipo === 'feat'
            ? `<div><label for="ed-l">Nível</label><input id="ed-l" type="number" min="1" max="30" inputmode="numeric" value="${esc(nv)}"></div>`
            : '') +
          `</div>`) +
      `\n  ${extra}${tipo === 'feat' ? extraF : ''}` +
      `<label for="ed-t">${tipo === 'item' ? 'Descrição / anotação' : 'Texto'}</label>` +
      `<textarea id="ed-t" style="min-height:${tipo === 'item' ? 120 : 220}px;white-space:pre-wrap">${esc(txt)}</textarea>\n ` +
      `<p class="mute" style="font-size:13px;margin:6px 0 0">Quebras de linha e espaços são mantidos como você digitar.` +
      `</p>\n <div class="row" style="justify-content:space-between;margin-top:12px">` +
      (tipo === 'tal' && !hb && ficha.tl[i].rx != null ? '<button class="btn ghost" data-a="edrestaura">Restaurar original</button>' : '<span></span>') +
      `<div class="row"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="edsalva">Salvar</button></div></div>`
  );
}
const capacidadeDeCarga = (f, c) => Math.max(0, c.at.for * 7.5 * (+(f.carga || {}).mult || 1) + (+(f.carga || {}).extra || 0));
let cargaAberta = false;
