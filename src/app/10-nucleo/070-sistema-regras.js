/* ================= SISTEMA DE REGRAS (D&D, SW5e ou Cyberpunk RED) =================
   PF.sis guarda o modo do site: 'dnd' (padrão), 'sw5e' ou 'cpr'. Cada modo tem o seu tema, a sua tela inicial e as suas fichas.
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
const sistemaAtual = () => SISTEMAS[modoSis()] || SISTEMAS.dnd;
// palavra do sistema da ficha (ou do modo do site, sem ficha): termoDoModo('magias', f) → "Poderes" numa ficha de SW5e
const termoDoModo = (chave, f) => ((f ? SISTEMAS[mundoDe(f)] : sistemaAtual()).termos || SISTEMAS.dnd.termos)[chave] || SISTEMAS.dnd.termos[chave];
/* atalhos da tela inicial: os mesmos quatro em todos os modos, com o nome de cada sistema */
function atalhosDoModoHTML() {
  const S = sistemaAtual();
  const item = (abre, ic, nome, desc) =>
    (abre[0] === '#' ? `<a href="${abre}">` : `<button data-a="${abre}">`) +
    `<span class="ic" aria-hidden="true">${ic}</span><span><b>${nome}</b><small>${desc}</small></span>` +
    (abre[0] === '#' ? '</a>' : '</button>');
  return (
    item('#sessoes', '🎲', 'Sessões', 'Suas mesas') +
    item('#oficina', '⚒', 'Oficina', esc(S.oficina)) +
    item('#tomo', '📚', esc(S.consulta.curto), esc(S.consulta.desc)) +
    item('importar', '📥', 'Importar', S.pdf ? 'PDF ou arquivo' : 'Arquivo da Forja')
  );
}
// cabeçalho e tela inicial acompanham o modo (chamado por PFaplica)
function telasDoModo() {
  const S = sistemaAtual();
  const nav = document.getElementById('atalhos');
  if (nav) nav.innerHTML = atalhosDoModoHTML();
  const tomo = document.getElementById('tomoBt');
  if (tomo) {
    tomo.title = S.consulta.nome + ' (enciclopédia)';
    tomo.setAttribute('aria-label', S.consulta.nome + ', a enciclopédia');
  }
  document.querySelectorAll('[data-a=exemplo]').forEach(b => (b.hidden = !S.exemplo));
}
/* SW5e troca três perícias do D&D: Arcanismo vira Tecnologia, História vira Saber e Religião vira Piedade (de SAB).
   As chaves continuam as mesmas (arca, hist, reli); no modo SW5e os nomes da tela mudam (periciasDoModo) e o cálculo da
   ficha usa o atributo daqui quando a ficha é de SW5e (050-calculos-automaticos). */
const SW_PERICIAS = { arca: ['Tecnologia', 'int'], hist: ['Saber', 'int'], reli: ['Piedade', 'sab'] };
const PERICIAS_DND = SK.map(s => [...s]);
const IDIOMAS_DND = { comuns: [...PROFS.IDI.comuns], raros: [...PROFS.IDI.raros] };
function periciasDoModo() {
  const sw = modoSis() === 'sw5e';
  SK.forEach((s, i) => {
    const troca = sw && SW_PERICIAS[s[0]];
    s[1] = troca ? troca[0] : PERICIAS_DND[i][1];
    s[2] = troca ? troca[1] : PERICIAS_DND[i][2];
    SKN[s[0]] = s[1];
  });
  /* a lista de idiomas para escolher também muda (SW_IDIOMAS em 025-sw5e-conteudo) */
  const idiomas = sw && typeof SW_IDIOMAS !== 'undefined' ? SW_IDIOMAS : IDIOMAS_DND;
  PROFS.IDI.comuns = [...idiomas.comuns];
  PROFS.IDI.raros = [...idiomas.raros];
}
function ehCpr(f) {
  return !!f && typeof f === 'object' && f.sis === 'cpr';
}
function ehSw(f) {
  return !!f && typeof f === 'object' && f.mundo === 'sw5e' && !ehCpr(f);
}
/* a que modo pertence uma ficha: 'cpr', 'sw5e' ou 'dnd' */
function mundoDe(f) {
  if (ehCpr(f)) return 'cpr';
  if (ehSw(f)) return 'sw5e';
  return 'dnd';
}
/* o sistema de uma mesa fica no tema dela (tema.sis = 'cpr' ou 'sw5e'; sem nada é D&D) */
function sesMundo(s) {
  const sis = s && s.tema && s.tema.sis;
  return SISTEMAS[sis] ? sis : 'dnd';
}
function sesCpr(s) {
  return sesMundo(s) === 'cpr';
}
function modoSis() {
  return PF && SISTEMAS[PF.sis] ? PF.sis : 'dnd';
}
function fichasDoModo(L) {
  const modo = modoSis();
  return L.filter(f => mundoDe(f) === modo);
}
function poeModo(m) {
  if (!SISTEMAS[m]) m = 'dnd';
  const antes = modoSis(),
    mudou = antes !== m;
  PF.sis = m;
  PFsalva();
  /* os catálogos pesados de D&D (textos de magias, monstros) ficam de fora no Cyberpunk; ao voltar para um modo do motor 5e eles chegam */
  if (mudou && SISTEMAS[m].motor === '5e' && SISTEMAS[antes].motor !== '5e' && typeof dadosCarrega === 'function') dadosCarrega();
  /* o bestiário do SW5e é um módulo: já começa a baixar ao entrar no modo (50-oficina/080-monstros.js) */
  if (m === 'sw5e' && typeof carregaBestiarioSw === 'function') carregaBestiarioSw();
  if (mudou && typeof route === 'function' && view !== 'ficha') route();
}
function PFaplica() {
  document.documentElement.classList.toggle('dicas', !!PF.dicas);
  const r = document.documentElement,
    t = TEXTOS.find(x => x[0] === PF.texto),
    e = PF.ef || {};
  if (t && PF.texto) {
    fonteVem(t);
    r.style.setProperty('--fb', t[2]);
  } else r.style.removeProperty('--fb');
  if (PF_TAM.some(x => x[0] && x[0] === PF.tam)) r.style.setProperty('--zt', PF.tam);
  else r.style.removeProperty('--zt');
  r.classList.toggle('calmo', !!e.calmo);
  r.dataset.sis = modoSis();
  periciasDoModo();
  telasDoModo();
  {
    const S = SISTEMAS[modoSis()],
      prox = SISTEMAS[S.proximo];
    if (S.fonte) fonteVem(['', '', '', S.fonte]);
    document.querySelectorAll('[data-a=sis][data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === modoSis())));
    const sb = document.getElementById('sisBt');
    if (sb) {
      sb.textContent = prox.icone;
      sb.title = 'Ir para ' + prox.nome;
      sb.setAttribute('aria-label', sb.title);
    }
  }
  try {
    if (e.brasas !== undefined) localStorage.brasasOff = e.brasas ? '0' : '1';
    if (e.fx !== undefined) localStorage.fxOff = e.fx ? '0' : '1';
  } catch (x) {}
  aplicaTema(view === 'ficha' ? F() : null);
  contaPinta();
  if (view === 'inicio') brIni();
}
function PFsalva() {
  PF.updatedAt = Date.now();
  if (SBuser) PF.dono = SBuser.id;
  try {
    localStorage.setItem(PF_K, JSON.stringify(PF));
  } catch (e) {}
  PFaplica();
  clearTimeout(pfT);
  if (SBuser) pfT = setTimeout(PFenvia, 700);
}
async function PFenvia() {
  if (!SB || !SBuser || PF.dono !== SBuser.id) return;
  const st = $('#pf-st');
  try {
    const r = await SB.from('registros').upsert(
      { user_id: SBuser.id, kind: 'perfil', id: 'perfil', data: clone(PF), updated_at: new Date().toISOString() },
      { onConflict: 'user_id,kind,id' }
    );
    if (r.error) throw r.error;
    if (st) st.textContent = 'Salvo na sua conta.';
  } catch (e) {
    if (st) st.textContent = 'Salvo neste aparelho. Não foi possível enviar para a conta agora.';
  }
}
async function PFpuxa() {
  if (!SB || !SBuser) return;
  const u = SBuser.id;
  if (PF.dono && PF.dono !== u) PF = {};
  try {
    const r = await SB.from('registros').select('data').eq('user_id', u).eq('kind', 'perfil').eq('id', 'perfil').maybeSingle();
    if (r.error || !SBuser || SBuser.id !== u) return;
    const d = r.data && r.data.data;
    if (d && (+d.updatedAt || 0) >= (+PF.updatedAt || 0)) {
      PF = clone(d);
      PF.dono = u;
      try {
        localStorage.setItem(PF_K, JSON.stringify(PF));
      } catch (e) {}
    } else if (PF.updatedAt) {
      if (!PF.dono && d && d.foto) PF.foto = d.foto;
      PF.dono = u;
      PFenvia();
    }
    PFaplica();
    if (view === 'conta') renderConta();
  } catch (e) {}
}
const pfFoto = () => (PF.foto && okImg(PF.foto)) || '';
function contaPinta() {
  const b = $('#contaBtn');
  if (!b) return;
  const n = SBuser ? nickDe(SBuser) || 'Conta' : 'Entrar',
    ft = SBuser && pfFoto();
  b.innerHTML = SBuser ? `<span class="ctav">${ft ? `<img src="${ft}" alt="">` : '👤'}</span><span class="ctn">${esc(n)}</span>` : 'Entrar';
  b.setAttribute('aria-label', SBuser ? 'Sua conta: ' + n : 'Entrar');
  b.classList.toggle('logado', !!SBuser);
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
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" ' +
  'aria-hidden="true"><path d="M16 2 28.1 9v14L16 30 3.9 23V9Z"/><path stroke-width="1.5" ' +
  'd="M16 7.4 23.5 20.3h-15ZM16 2v5.4L28.1 9l-4.6 11.3 4.6 2.7M16 7.4 3.9 9l4.6 11.3L3.9 ' +
  '23m4.6-2.7L16 30l7.5-9.7"/></svg>';
/* SW5e e Cyberpunk têm visual próprio (temaFixo): tema do site, claro/escuro, cor, fundo e fonte dos títulos não valem lá
   (aplicaTema ignora). Em vez de mostrar opções que não fazem nada, a Conta diz isso e deixa só o que vale (letras, tamanho, efeitos). */
function temaFixoNaConta(el) {
  const temas = el.querySelector('.temas'),
    secao = temas && temas.closest('section');
  if (secao)
    secao.innerHTML =
      `<h3>Visual do ${esc(sistemaAtual().nome)}</h3><p class="mute cdica">Este sistema tem cores, fundo e letras de título próprios. ` +
      `Os temas do site, o claro/escuro e os fundos valem no D&D; aqui ficam as letras dos textos, o tamanho e os efeitos.</p>`;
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
function renderConta() {
  const el = $('#v-conta'),
    T = PF.tema || {},
    e = PF.ef || {},
    on = !!SBuser,
    ft = on && pfFoto(),
    nk = on ? nickDe(SBuser) : '';
  [...FONTES, ...TEXTOS].forEach(fonteVem);
  const igual = t => ['modo', 'cor', 'fundo'].every(k => (T[k] || '') === (t[k] || '')),
    chip = (k, v, n, ini = '', st = '') =>
      `<button class="chip ${(k === 'texto' || k === 'tam' ? PF[k] || '' : T[k] || '') === v ? 'on' : ''}" data-a="pfset" data-k="${k}" data-v="${v}"${st ? ` style="${st}"` : ''}>${ini}${n}</button>`,
    seg = (k, L) =>
      `<div class="seg">${L.map(([v, n]) => `<button data-a="pfset" data-k="${k}" data-v="${v}" class="${(k === 'tam' ? PF.tam || '' : T[k] || '') === v ? 'on' : ''}" aria-pressed="${(k === 'tam' ? PF.tam || '' : T[k] || '') === v}">${n}</button>`).join('')}</div>`,
    chave = (k, n, tx, l) =>
      `<button class="cfgi" data-a="pftog" data-k="${k}" aria-pressed="${l}"><b>${n}</b><i class="lig" aria-label="${l ? 'Ligado' : 'Desligado'}">` +
      `</i><small>${tx}</small></button>`;
  el.innerHTML =
    `<section class="ctopo"><label class="cfoto${on ? '' : ' sem'}"${on ? ' title="Trocar a foto"' : ''}>${ft ? `<img src="${ft}" alt="Sua foto">` : `<span>${on ? esc((nk || SBuser.email || '?').trim()[0].toUpperCase()) : '👤'}</span>`}${on ? '<i aria-hidden="true">✎</i><input type="file" id="pf-f" accept="image/*" aria-label="Escolher foto">' : ''}</label>
` +
    ` <div style="flex:1">` +
    `<h1>${on ? esc(nk || 'Sua conta') : 'Seu jeito de jogar'}</h1><p class="mute" style="margin:4px 0 0">${on ? esc(SBuser.email || '') : 'Sem conta, as escolhas desta página ficam só neste aparelho.'}</p>` +
    (`<p class="mute" id="pf-st" role="status" style="font-size:13px;margin:2px 0 0;min-height:18px"></p></div>
 ${on ? `<div class="row">${ft ? '<button class="btn ghost sm" data-a="pffotorm">Tirar foto</button>' : ''}<button class="btn" data-a="sairconta">Sair` + ` da conta</button>` + `</div>` : SB ? '<button class="btn pri" data-a="conta">Entrar ou criar conta</button>' : ''}</section>
` +
      ` <section class="card">`) +
    (`<h3>Tema do site</h3><p class="mute cdica">Vale em todas as telas. Uma ficha ou mesa com cor própria continua com a dela.</p>
 <div` +
      ` class="temas">${TEMAS.map(([n, t], i) => `<button class="tm${igual(t) ? ' on' : ''}" data-a="pftema" data-v="${i}" data-tm="${i}" aria-pressed="${igual(t)}">` + `<span class="tmv">${D20_SVG}<b>${n}</b><i></i><i></i></span></button>`).join('')}</div>`) +
    (`</section>
 <div class="cols"><div class="grid"><section class="card"><h3>Ajuste fino</h3>
 <label>Claro ou escuro</label>${seg('modo', [
   ['', 'Igual ao aparelho'],
   ['light', 'Claro'],
   ['dark', 'Escuro']
 ])}
` +
      ` <label class="csep">Cor de destaque</label>`) +
    (`<div class="chips">${CORES.map(([k, n, h]) => chip('cor', k, n, `<i class="bola" style="background:${h}"></i>`, 'display:inline-flex;align-items:center;gap:7px')).join('')}<label` +
      ` class="chip ${T.cor === 'custom' ? 'on' : ''}" style="cursor:pointer">Outra <input type="color" id="pf-hex" value="${/^#[0-9a-f]{6}$/i.test(T.hex || '') ? T.hex : '#b0172d'}"` +
      ` style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none">`) +
    (`</label></div>
 <label class="csep">Fundo</label><div class="chips">${FUNDOS.map(([k, n]) => chip('fundo', k, n)).join('')}</div>
 <button` +
      ` class="btn ghost sm csep" data-a="pfreset">Voltar tudo ao padrão</button>`) +
    (`</section>${on ? `<section class="card"><h3>Apelido</h3><div><label for="ac-nick">Como os outros veem você</label><div class="expr">` + `<input id="ac-nick" maxlength="30" value="${esc(nk)}" placeholder="Ex.: Yan, o Mestre"><button class="btn" data-a="salvanick">Salvar</button>` + `</div><p class="mute" id="ac-mn" role="status" style="font-size:13px;margin:6px 0 0">Aparece no topo, na mesa e nas fichas que você compartilha.</p>` + (`</div></section><section class="card"><h3>Senha</h3><div><label for="ac-s1">Nova senha</label><input id="ac-s1" type="password" autocomplete="new-password"` + ` placeholder="mínimo 6 caracteres">`) + `<label for="ac-s2" style="margin-top:8px">Repita a nova senha</label><div class="expr"><input id="ac-s2" type="password" autocomplete="new-password">` + (`<button class="btn" data-a="salvasenha">Trocar senha</button></div><p id="ac-msg" class="mute" role="status" style="font-size:13px;min-height:20px;margin:6px` + ` 0 0">`) + `</p></div></section>` : ''}</div>
` +
      ` <div class="grid">`) +
    (`<section class="card"><h3>Letras</h3><label>Títulos</label><div class="chips">${FONTES.map(([k, n, ff]) => chip('fonte', k, n, '', `font-family:${ff.replace(/"/g, "'")}`)).join('')}</div>
` +
      ` <label class="csep">Textos</label>`) +
    (`<div class="chips">${TEXTOS.map(([k, n, ff]) => chip('texto', k, n, '', `font-family:${ff.replace(/"/g, "'")}`)).join('')}</div>
 <label` +
      ` class="csep">Tamanho</label>${seg('tam', PF_TAM)}<p class="mute" style="font-size:13px;margin:6px 0 0">O mapa da mesa tem zoom próprio` +
      ` e não muda de tamanho.</p>`) +
    `</section>
 <section class="card"><h3>Efeitos</h3><div class="cfgl sw" style="margin:0">${chave('brasas', 'Brasas na tela principal', 'As fagulhas que sobem no fundo', brLig())}${chave('fx', 'Efeitos no mapa', 'Magias, clima e golpes animados na mesa', fxOn())}${chave('dados3d', 'Dados 3D', 'Os dados caem na tela quando alguém rola', (PF.ef || {}).dados3d !== false)}${chave('calmo', 'Menos movimento', 'Desliga as animações do site inteiro', !!e.calmo)}</div>` +
    `</section></div></div>
 <figure class="frase" aria-hidden="true"><blockquote>“Você pode ser melhor ou você pode ser perfeito…”</blockquote>` +
    `<figcaption>Nyckollas, O crítico</figcaption></figure><p class="mute" style="font-size:12px;text-align:center;margin:0 0 10px">Versão ${APP_VER}</p>`;
  el.querySelectorAll('[data-tm]').forEach(b => {
    const t = TEMAS[+b.dataset.tm][1];
    b.style.colorScheme = t.modo || 'light dark';
    ['--acc', '--accInk', '--bg', '--panel', '--panel2', '--line'].forEach(v => b.style.setProperty(v, TEMA0[v]));
    temaVars(b.style, t);
  });
  if (sistemaAtual().temaFixo) temaFixoNaConta(el);
  equilibra(el);
}
/* cores originais, para as prévias não herdarem o tema atual */
const TEMA0 = {
  '--acc': 'light-dark(#b0172d,#e5475c)',
  '--accInk': '#fff',
  '--bg': 'light-dark(#f3ece2,#16100e)',
  '--panel': 'light-dark(#fffaf3,#211816)',
  '--panel2': 'light-dark(#ebe0d1,#2c201d)',
  '--line': 'light-dark(#dccdbb,#3b2c28)'
};
document.addEventListener('change', async e => {
  if (e.target.id === 'pf-hex') {
    PF.tema = { ...(PF.tema || {}), cor: 'custom', hex: e.target.value };
    PFsalva();
    renderConta();
  }
  if (e.target.id === 'pf-f' && e.target.files && e.target.files[0] && SBuser) {
    const st = $('#pf-st');
    try {
      st.textContent = 'Preparando a foto…';
      let u = await imgQuadrada(e.target.files[0], 192);
      PF.foto = u;
      PFsalva();
      renderConta();
    } catch (x) {
      st.textContent = (x && x.message) || 'Não foi possível abrir essa imagem.';
    }
  }
});
/* corta no meio e reduz: a foto inteira ocupa uns 10 KB */
async function imgQuadrada(file, t) {
  const u = await imgComprime(file, 900, 0.9),
    im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('Não foi possível abrir essa imagem.'));
      i.src = u;
    }),
    m = Math.min(im.width, im.height),
    c = document.createElement('canvas');
  c.width = c.height = t;
  c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2.6, m, m, 0, 0, t, t);
  return c.toDataURL('image/jpeg', 0.82);
}
/* o tema do site vale em tudo; numa ficha, o que ela tiver de próprio passa na frente */
function aplicaTema(f) {
  const r = document.documentElement,
    st = r.style,
    cp = !!SISTEMAS[modoSis()].temaFixo,
    T = {
      ...(cp ? {} : PF.tema || {}),
      ...Object.fromEntries(Object.entries((f && f.tema) || {}).filter(x => x[1] && !(cp && ['modo', 'fundo', 'fonte'].includes(x[0]))))
    };
  ['--acc', '--accInk', '--bg', '--panel', '--panel2', '--line', '--ff', '--gold'].forEach(v => st.removeProperty(v));
  r.removeAttribute('data-theme');
  document.body.style.removeProperty('background-image');
  if (T.modo) r.setAttribute('data-theme', T.modo);
  temaVars(st, T);
  if (T.fundo === 'noite')
    document.body.style.backgroundImage =
      'radial-gradient(1px 1px at 20% 30%,rgb(255 255 255/.35),transparent),radial-gradient(1px ' +
      '1px at 70% 80%,rgb(255 255 255/.25),transparent),radial-gradient(1.5px 1.5px at 40% ' +
      '60%,rgb(255 255 255/.2),transparent)';
  if (modoSis() === 'cpr' && T.cpf && CP_FUNDOS.some(z => z[0] === T.cpf)) r.dataset.cpf = T.cpf;
  else delete r.dataset.cpf;
  const fo = FONTES.find(x => x[0] === T.fonte);
  if (fo && T.fonte) {
    fonteVem(fo);
    st.setProperty('--ff', 'Ic,' + fo[2]);
  }
}
function temaVars(st, T) {
  const c = T.cor === 'custom' ? T.hex : (CORES.find(x => x[0] === T.cor) || [])[2];
  if (c && T.cor) {
    corPoe(st, c);
    st.setProperty('--gold', `light-dark(color-mix(in srgb,${c} 55%,#9a6a08),color-mix(in srgb,${c} 45%,#ecbc52))`);
  }
  const cc = c || '#b0172d';
  if (T.fundo === 'tinge') {
    st.setProperty('--bg', `light-dark(color-mix(in srgb,${cc} 10%,#f3ece2),color-mix(in srgb,${cc} 14%,#16100e))`);
    st.setProperty('--panel', `light-dark(color-mix(in srgb,${cc} 4%,#fffaf3),color-mix(in srgb,${cc} 9%,#211816))`);
    st.setProperty('--panel2', `light-dark(color-mix(in srgb,${cc} 12%,#ebe0d1),color-mix(in srgb,${cc} 16%,#2c201d))`);
    st.setProperty('--line', `light-dark(color-mix(in srgb,${cc} 18%,#dccdbb),color-mix(in srgb,${cc} 22%,#3b2c28))`);
  }
  if (T.fundo === 'pergaminho') {
    st.setProperty('--bg', 'light-dark(#e9dcc0,#1d170f)');
    st.setProperty('--panel', 'light-dark(#f6ecd6,#262014)');
    st.setProperty('--panel2', 'light-dark(#e2d2b2,#30281a)');
    st.setProperty('--line', 'light-dark(#cdb88f,#4a3d26)');
  }
  if (T.fundo === 'noite') {
    st.setProperty('--bg', 'light-dark(#e6e9f2,#0b0f1e)');
    st.setProperty('--panel', 'light-dark(#f7f8fc,#131a2e)');
    st.setProperty('--panel2', 'light-dark(#dde2ef,#1b2440)');
    st.setProperty('--line', 'light-dark(#c7cde0,#28324f)');
  }
  if (T.fundo === 'floresta') {
    st.setProperty('--bg', 'light-dark(#e3ecdf,#0f1a12)');
    st.setProperty('--panel', 'light-dark(#f4f8f1,#16241a)');
    st.setProperty('--panel2', 'light-dark(#d6e3d0,#1e3023)');
    st.setProperty('--line', 'light-dark(#bfd1b8,#2c4533)');
  }
}
function temaHTML(f) {
  const h = temaHTMLCompleto(f);
  // SW5e e Cyberpunk (temaFixo): modo, fundo e fonte dos títulos não valem (aplicaTema); ficam só cor e contorno do retrato
  if (!(SISTEMAS[mundoDe(f)] || {}).temaFixo) return h;
  const ini = h.indexOf('<label style="margin-top:10px">Modo</label>'),
    fim = h.search(/<button class="btn sm ghost" data-a="temareset"|<\/div>\s*$/);
  return ini > 0 && fim > ini ? h.slice(0, ini) + h.slice(fim) : h;
}
function temaHTMLCompleto(f) {
  const T = f.tema || {};
  return (
    `<div class="card"><h3>Aparência da ficha</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Só muda a aparência desta ficha.</p>
 <label>Cor</label>` +
    (`<div class="chips">${CORES.map(([k, n, h]) => `<button class="chip ${(T.cor || '') === k ? 'on' : ''}" data-a="tema" data-k="cor" data-v="${k}" style="gap:6px">` + `<i style="width:14px;height:14px;border-radius:50%;background:${h};display:inline-block"></i>${n}</button>`).join('')}<label` +
      ` class="chip ${T.cor === 'custom' ? 'on' : ''}" style="gap:6px;cursor:pointer">Outra <input type="color" id="tema-hex" value="${T.hex || '#b0172d'}"` +
      ` style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none">`) +
    (`</label></div>
 <label style="margin-top:10px">Contorno do retrato</label><div class="chips">${[['', 'Dourado (padrão)', 'var(--gold)'], ...CORES.slice(1)].map(([k, n, h]) => `<button class="chip ${(T.anel || '') === k ? 'on' : ''}" data-a="tema" data-k="anel" data-v="${k}" style="gap:6px">` + `<i style="width:14px;height:14px;border-radius:50%;border:3px solid ${h};display:inline-block"></i>${n}</button>`).join('')}<label` +
      ` class="chip ${T.anel === 'custom' ? 'on' : ''}" style="gap:6px;cursor:pointer">Outra <input type="color" id="tema-anel" value="${T.anelHex || '#d4af37'}"` +
      ` style="width:28px;height:24px;min-height:0;padding:0;border:0;background:none">`) +
    (`</label></div>
 <label style="margin-top:10px">Modo</label><div class="seg">${[
   ['', 'Automático'],
   ['light', 'Claro'],
   ['dark', 'Escuro']
 ]
   .map(([k, n]) => `<button data-a="tema" data-k="modo" data-v="${k}" class="${(T.modo || '') === k ? 'on' : ''}">${n}</button>`)
   .join('')}</div>
` +
      ` <label style="margin-top:10px">Fundo</label>`) +
    (`<div class="chips">${FUNDOS.map(([k, n]) => `<button class="chip ${(T.fundo || '') === k ? 'on' : ''}" data-a="tema" data-k="fundo" data-v="${k}">${n}</button>`).join('')}</div>
` +
      ` <label style="margin-top:10px">Fonte dos títulos</label>`) +
    (`<div class="chips">${FONTES.map(([k, n, ff]) => `<button class="chip ${(T.fonte || '') === k ? 'on' : ''}" data-a="tema" data-k="fonte" data-v="${k}" style="font-family:${ff.replace(/"/g, "'")}">${n}</button>`).join('')}</div>
` +
      ` ${f.tema && Object.keys(f.tema).length ? '<button class="btn sm ghost" data-a="temareset" style="margin-top:10px">Voltar ao padrão</button>' : ''}</div>`)
  );
}
/* ---------- Aba de anotações em grupos ---------- */
let notaBusca = '';
const gruposFechados = new Set();
function notasHTML(f) {
  const q = notaBusca.trim().toLowerCase(),
    G = f.grupos || [];
  const bate = x =>
    !q ||
    String(x || '')
      .toLowerCase()
      .includes(q);
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Anotações <button class="btn sm pri" data-a="gnovo">+ Novo grupo</button>` +
    (`</h3><p class="mute" style="font-size:14px;margin:0 0 8px">Organize em grupos (ex.: Missões, NPCs, Lugares, Sessão 3) e crie quantas` +
      ` anotações quiser dentro de cada um. Tudo salva sozinho.</p>
 <input type="search" id="nota-q" placeholder="Buscar nas anotações" value="${esc(notaBusca)}"` +
      ` aria-label="Buscar nas anotações">`) +
    `</div>
 ${
   G.length
     ? G.map((g, gi) => {
         const ns = g.notas.map((n, ni) => ({ ...n, ni })).filter(n => bate(g.n) || bate(n.t) || bate(n.x));
         if (q && !ns.length && !bate(g.n)) return '';
         const fech = gruposFechados.has(g.id) && !q;
         return (
           `<div class="card" style="margin-bottom:12px"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center">` +
           (`<button class="btn sm ghost" data-a="gtoggle" data-v="${g.id}" aria-expanded="${!fech}" aria-label="${fech ? 'Abrir' : 'Fechar'} grupo"` +
             ` style="width:40px;padding:0">${fech ? '▸' : '▾'}</button>`) +
           `<input data-gn="${gi}" value="${esc(g.n)}" aria-label="Nome do grupo" style="font-family:var(--ff);font-weight:700;font-size:18px;flex:1;min-width:0">` +
           `<span class="mute" style="font-size:13px;white-space:nowrap">${g.notas.length} nota${g.notas.length === 1 ? '' : 's'}</span>` +
           `<button class="x" data-a="gdel" data-v="${gi}" aria-label="Apagar grupo ${esc(g.n)}">×</button></div>
  ${
    fech
      ? ''
      : `<div class="grid" style="gap:10px;margin-top:10px">${ns.map(n => `<div style="border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--panel2)"><div class="row" style="gap:8px;flex-wrap:nowrap">` + `<input data-nt="${gi}" data-i="${n.ni}" value="${esc(n.t)}" placeholder="Título" aria-label="Título da anotação" style="font-weight:700;flex:1;min-width:0">` + `<button class="x" data-a="ndel" data-g="${gi}" data-v="${n.ni}" aria-label="Apagar anotação">×</button>` + (`</div><textarea data-nx="${gi}" data-i="${n.ni}" placeholder="Escreva aqui… (dá para colar imagens com Ctrl+V)" aria-label="Texto da` + ` anotação" style="margin-top:6px;min-height:90px;white-space:pre-wrap">${esc(n.x)}</textarea>${notaImgsHTML(n, gi)}</div>`)).join('')}
` +
        `  <button class="btn sm" data-a="nnova" data-v="${gi}">+ Anotação neste grupo</button>` +
        `</div>`
  }</div>`
         );
       }).join('')
     : '<div class="info">Nenhum grupo ainda. Toque em <b>+ Novo grupo</b> para começar.</div>'
 }`
  );
}
function notaImgsHTML(n, gi) {
  const im = n.im || [];
  return `<div class="nimgs">${im.map((u, k) => `<span class="nimg"><button data-a="nimgver" data-g="${gi}" data-i="${n.ni}" data-k="${k}" aria-label="Ver imagem ${k + 1}">` + (`<img src="${okImg(u)}" alt=""></button><button class="x" data-a="nimgrm" data-g="${gi}" data-i="${n.ni}" data-k="${k}" aria-label="Remover` + ` imagem ${k + 1}">×</button>`) + `</span>`).join('')}${im.length < 8 ? `<label class="btn sm ghost" style="cursor:pointer">🖼 ${im.length ? 'Mais imagens' : 'Adicionar imagem'}<input type="file" accept="image/*"` + ` multiple hidden data-nimg="${gi}" data-i="${n.ni}">` + `</label>` : ''}</div>`;
}
async function notaImgAdd(gi, ni, files) {
  const f = F();
  const n = f && f.grupos && f.grupos[gi] && f.grupos[gi].notas[ni];
  if (!n) return;
  const L = [...files].filter(x => /^image\//.test(x.type)).slice(0, 8 - (n.im || []).length);
  if (!L.length) {
    show({ label: 'Anotação', total: '🖼', det: 'Cada anotação guarda até 8 imagens.' });
    return;
  }
  try {
    for (const fl of L) {
      const u = await imgComprime(fl, 1000, 0.72);
      n.im = n.im || [];
      n.im.push(u);
    }
    save(f);
    renderFicha();
    show({ label: 'Anotação', total: '🖼 +' + L.length, det: 'Imagem adicionada à anotação.' });
  } catch (e) {
    show({ label: 'Anotação', total: '—', det: esc(e.message || 'Não foi possível abrir essa imagem.') });
  }
}
let edt = null;
/* ---------- Características editáveis: nome, texto, usos ----------
   f.fe[chave] = {n, u:{...}, rid, off} · f.rsx[id do recurso] = {n, q, rest, roll} · quantidade q = {m:'auto'|'fixo'|'pb'|atributo|'lv'|'cl', v, c} */
const feDe = (f, k) => (f.fe || {})[k] || {};
const feKey = (c, t) => 'c:' + c + ':' + t.nv + ':' + t.n;
/* características do nível já com nome e texto editados (as escondidas saem) */
/* características opcionais de Tasha (2014): as escolhidas podem tirar da ficha a que substituem */
const temOpc = (f, c, k) => f.sis !== '2024' && ((f.esc || {})['opc_' + c] || []).includes(k),
  explHab = f => (temOpc(f, 'patrulheiro', 'explhabil') ? nvCl(f, 'patrulheiro') : 0);
const opcTira = (f, c) => {
  const L = f.sis !== '2024' && (f.esc || {})['opc_' + c],
    g = L && L.length && window.ESC && ESC.G.find(x => x.id === 'opc_' + c);
  return g ? g.o.filter(o => L.includes(o[0]) && o[4] && o[4].tira && nvCl(f, c) >= o[2]).map(o => o[4].tira) : [];
};
const doNivelO = (f, x, l) => {
  const L = R.doNivel(x.c, l, x.sk, f.sis) || [],
    T = opcTira(f, x.c);
  return T.length ? L.filter(t => !T.some(re => re.test(t.n))) : L;
};
const doNivelF = (f, x, l) =>
  doNivelO(f, x, l)
    .map(t => {
      const k = feKey(x.c, t),
        e = feDe(f, k),
        tx = (f.txt || {})[k];
      return { ...t, k, off: !!e.off, n: e.n || t.n, t: tx != null ? tx : t.t };
    })
    .filter(t => !t.off);
function usoQtd(f, c, q, base) {
  q = q || { m: 'auto' };
  const v = Math.floor(+q.v || 0);
  let n =
    q.m === 'auto'
      ? base
      : q.m === 'fixo'
        ? v
        : q.m === 'pb'
          ? c.pb + v
          : q.m === 'lv'
            ? c.lvl + v
            : q.m === 'cl'
              ? (+((f.classes || []).find(x => x.c === q.c) || {}).n || 0) + v
              : c.m[q.m] !== undefined
                ? Math.max(1, c.m[q.m] + v)
                : base;
  return Math.max(0, Math.min(999, n || 0));
}
const usoOk = r => {
  try {
    parse(r);
    return true;
  } catch (e) {
    return false;
  }
};
/* aplica as mudanças da ficha nos recursos e soma os contadores criados pelo jogador */
function resEdita(f, c, L) {
  const X = f.rsx || {};
  L = feResFora(f, L).map(r => {
    const e = X[r.id];
    if (!e) return { ...r, _o: r };
    const o = { ...r, _o: r };
    if (e.n) o.n = e.n;
    if (e.q && e.q.m !== 'auto') o.max = usoQtd(f, c, e.q, r.max);
    if (e.rest) o.rest = e.rest;
    if (e.roll !== undefined) {
      o.roll = e.roll;
      if (e.roll !== r.roll && /^d?\d*d?\d+/.test(String(r.info || ''))) o.info = e.roll;
    }
    return o;
  });
  const cria = (id, n, u) => L.push({ id, n, max: usoQtd(f, c, u.q, 0), rest: u.rest || 'longo', roll: u.roll || undefined, prop: 1 });
  for (const k in f.fe || {}) {
    const e = f.fe[k];
    if (!e || !e.u || e.off) continue;
    const p = k.split(':');
    if (p[0] === 'c' && !(f.classes || []).some(x => x.c === p[1] && +x.n >= +p[2])) continue;
    if (p[0] === 'e' && p[1] !== f.especie) continue;
    cria(e.u.id, e.n || p.slice(p[0] === 'c' ? 3 : 2).join(':'), e.u);
  }
  (f.feats || []).forEach(t => {
    if (t && t.u && feVale(f, t)) cria(t.u.id, t.n, t.u);
  });
  itPwRes(f).forEach(r => L.push(r));
  return L;
}
const feBases = f => {
  const g = { ...f, fe: {}, rsx: {}, feats: [] };
  return allRes(g, calc(g)).filter(r => !r.ipw);
};
const usoLab = [
  ['longo', 'Descanso longo'],
  ['curto', 'Descanso curto'],
  ['curto1', '1 no curto, todos no longo'],
  ['combate', 'Fim do combate'],
  ['nunca', 'Não volta sozinho']
];
function usoForm(f, u, auto) {
  u = u || {};
  const q = u.q || { m: auto !== undefined ? 'auto' : 'fixo', v: 1 },
    cl = (f.classes || []).map(x => [`cl:${x.c}`, 'Nível de ' + ((CL[x.c] || {}).n || x.c)]);
  const cur_ = q.m === 'cl' ? 'cl:' + q.c : q.m;
  return (
    `<div class="mini"><div><label for="us-m">Quantidade</label><select id="us-m">${auto !== undefined ? `<option value="auto"${cur_ === 'auto' ? ' selected' : ''}>Automática (${auto})</option>` : ''}<option` +
    ` value="fixo"${cur_ === 'fixo' ? ' selected' : ''}>Número fixo</option>` +
    (`<option value="pb"${cur_ === 'pb' ? ' selected' : ''}>Bônus de proficiência</option>${A.map(a => `<option value="${a}"${cur_ === a ? ' selected' : ''}>Modificador de ${AN[a]} (mín. 1)</option>`).join('')}<option` +
      ` value="lv"${cur_ === 'lv' ? ' selected' : ''}>Nível do personagem</option>${cl.map(([k, n]) => `<option value="${k}"${cur_ === k ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`) +
    `</div><div id="us-vw"${cur_ === 'auto' ? ' hidden' : ''}><label for="us-v" id="us-vl">${cur_ === 'fixo' ? 'Usos' : 'Somar (opcional)'}</label>` +
    `<input id="us-v" type="number" min="-20" max="999" inputmode="numeric" value="${esc(q.v ?? (cur_ === 'fixo' ? 1 : 0))}">` +
    `</div><div><label for="us-r">Recupera em</label><select id="us-r">${usoLab.map(([k, n]) => `<option value="${k}"${(u.rest || 'longo') === k ? ' selected' : ''}>${n}</option>`).join('')}</select>` +
    (`</div></div>
 <div style="margin-top:8px"><label for="us-d">Dado para rolar (opcional)</label><input id="us-d" value="${esc(u.roll || '')}"` +
      ` placeholder="Ex.: 1d10+5">`) +
    `</div>`
  );
}
/* lê o formulário; null = dado inválido (já avisado) */
function usoLe() {
  const m = $('#us-m').value,
    v = Math.floor(+$('#us-v').value || 0),
    roll = $('#us-d').value.trim();
  if (roll && !usoOk(roll)) {
    $('#us-d').style.borderColor = 'var(--acc)';
    $('#us-d').focus();
    return null;
  }
  const q = m === 'auto' ? { m } : m.startsWith('cl:') ? { m: 'cl', c: m.slice(3), v } : { m, v };
  if (m === 'fixo') q.v = Math.max(0, v);
  return { q, rest: $('#us-r').value, roll };
}
const usoDeRes = (f, r) => {
  const e = (f.rsx || {})[r.id] || {};
  return { q: e.q || { m: 'auto' }, rest: e.rest || r.rest || 'longo', roll: e.roll !== undefined ? e.roll : r.roll || '' };
};
/* editor de uma característica de classe, subclasse ou espécie */
function edtTxt(k, orig, nome) {
  const f = F(),
    e = feDe(f, k),
    cur = (f.txt || {})[k],
    B = feBases(f),
    lig = e.u
      ? 'novo'
      : e.rid !== undefined
        ? e.rid
          ? 'r:' + e.rid
          : 'nao'
        : (B.find(r => semAc(r.n) === semAc(nome)) || {}).id
          ? 'r:' + B.find(r => semAc(r.n) === semAc(nome)).id
          : 'nao';
  edt = { tipo: 'txt', k, orig, nome, B };
  modal(
    `<h3>Editar característica</h3><p class="mute" style="font-size:13px;margin:0 0 8px">As mudanças valem só para esta ficha.</p>
 <label for="ed-n">Nome</label>` +
      `<input id="ed-n" maxlength="80" value="${esc(e.n || nome)}">
 <label for="ed-t" style="margin-top:8px">Texto</label>` +
      (`<textarea id="ed-t" style="min-height:150px;white-space:pre-wrap">${esc(cur != null ? cur : orig)}</textarea>
 <div style="border-top:1px` +
        ` solid var(--line);margin-top:12px;padding-top:10px">`) +
      `<label for="ed-us">Usos</label><select id="ed-us"><option value="nao"${lig === 'nao' ? ' selected' : ''}>Sem contador</option>` +
      `<option value="novo"${lig === 'novo' ? ' selected' : ''}>Criar contador para ela</option>${B.length ? `<optgroup label="Usar um recurso que já existe">${B.map(r => `<option value="r:${esc(r.id)}"${lig === 'r:' + r.id ? ' selected' : ''}>${esc(((f.rsx || {})[r.id] || {}).n || r.n)}${r.max ? ' (' + r.max + ')' : ''}</option>`).join('')}</optgroup>` : ''}</select>` +
      (`<div id="ed-uf" style="margin-top:8px">${edUsoHTML(f, lig, e, B)}</div></div>
 <p class="mute" id="ed-st" style="font-size:13px;margin:8px` +
        ` 0 0">O contador aparece em Recursos, na aba Combate.</p>
 <div class="row" style="justify-content:space-between;margin-top:12px;gap:8px;flex-wrap:wrap">`) +
      (`<span class="row" style="gap:8px">${cur != null || (f.fe && f.fe[k]) ? '<button class="btn ghost" data-a="edrestaura">Restaurar original</button>' : ''}<button` +
        ` class="btn ghost" data-a="edesconde" style="color:var(--acc)">Remover</button>`) +
      `</span><div class="row"><button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="edsalva">Salvar</button>` +
      `</div></div>`
  );
}
function edUsoHTML(f, lig, e, B) {
  if (lig === 'nao') return '';
  if (lig === 'novo') return usoForm(f, e.u);
  const r = B.find(x => 'r:' + x.id === lig);
  return r ? usoForm(f, usoDeRes(f, r), r.max) : '';
}
/* editor de um recurso da aba Combate */
function resModal(id) {
  const f = F(),
    c = calc(f),
    r = allRes(f, c).find(x => x.id === id);
  if (!r) return;
  const e = (f.rsx || {})[id] || {},
    o = r._o || r;
  edt = { tipo: 'res', id, prop: !!r.prop, o };
  const own = r.prop ? Object.values(f.fe || {}).find(x => x && x.u && x.u.id === id) || (f.feats || []).find(x => x && x.u && x.u.id === id) : null;
  modal(
    `<h3>Editar recurso</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Vale só para esta ficha.</p>` +
      `<label for="ed-n">Nome</label><input id="ed-n" maxlength="80" value="${esc(r.n)}"><div style="margin-top:8px">${own ? usoForm(f, own.u) : usoForm(f, usoDeRes(f, o), o.max)}</div>` +
      (`<div class="row" style="justify-content:space-between;margin-top:12px">${!r.prop ? `<span class="row" style="gap:8px">${Object.keys(e).length ? '<button class="btn ghost" data-a="resrest">Restaurar original</button>' : ''}<button` + ` class="btn ghost" data-a="resrem" style="color:var(--acc)">Remover</button>` + `</span>` : '<span></span>'}<div` +
        ` class="row">`) +
      `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="ressalva">Salvar</button>` +
      `</div></div>`
  );
}
/* grava mudança num recurso existente, guardando só o que difere do original */
function rsxGrava(f, o, nome, u) {
  const e = {};
  if (nome && nome !== o.n) e.n = nome;
  if (u.q.m !== 'auto') e.q = u.q;
  if (u.rest !== (o.rest || 'longo')) e.rest = u.rest;
  if (u.roll !== (o.roll || '')) e.roll = u.roll;
  f.rsx = f.rsx || {};
  if (Object.keys(e).length) f.rsx[o.id] = e;
  else delete f.rsx[o.id];
}
/* características adicionadas pelo jogador: t.g = 'c:classe' | 's:classe' (subclasse) | 'e:espécie' | '' (solta) */
/* nível do personagem: a soma das classes ou, com classes em paralelo (gestalt), a maior delas */
function nvF(f) {
  const L = (f.classes || []).map(x => +x.n || 0);
  return f.gest && L.length > 1 ? Math.max(...L) : L.reduce((a, x) => a + x, 0);
}
function feNivel(f, t) {
  const g = String(t.g || '');
  if (g[0] === 'c' || g[0] === 's') return +((f.classes || []).find(x => x.c === g.slice(2)) || {}).n || 0;
  return (f.classes || []).reduce((a, x) => a + (+x.n || 0), 0);
}
function feDono(f, t) {
  const g = String(t.g || '');
  if (g[0] === 'c' || g[0] === 's') return (f.classes || []).some(x => x.c === g.slice(2)) ? 'c:' + g.slice(2) : '';
  return g[0] === 'e' && g.slice(2) === f.especie ? 'e' : '';
}
function feVale(f, t) {
  return !!t && !(t.g && !feDono(f, t)) && !(+t.nv > feNivel(f, t));
}
function feGrupos(f, g) {
  const L = [];
  (f.classes || []).forEach(x => {
    const n = (CL[x.c] || {}).n || x.c;
    L.push(['c:' + x.c, 'Classe: ' + n], ['s:' + x.c, 'Subclasse: ' + (x.sub || 'de ' + n)]);
  });
  const sp = spOf(f);
  if (f.especie) L.push(['e:' + f.especie, 'Espécie: ' + ((sp && sp.n) || f.especie)]);
  L.push(['', 'Outra origem']);
  if (g && !L.some(x => x[0] === g)) L.unshift([g, 'Origem atual (fora da ficha)']);
  return L;
}
function feLinha(f, t, i) {
  const vale = feVale(f, t),
    D = feDono(f, t),
    g = String(t.g || ''),
    cx = (f.classes || []).find(x => x.c === g.slice(2)),
    de = t.g
      ? D
        ? g[0] === 's'
          ? (cx && cx.sub) || 'Subclasse'
          : ''
        : 'era de ' + (g[0] === 'e' ? (spOf({ ...f, especie: g.slice(2) }) || {}).n || g.slice(2) : (CL[g.slice(2)] || {}).n || g.slice(2)) + ', fora da ficha'
      : t.de;
  return (
    `<div class="ft${g[0] === 's' ? ' sb' : ''}"${t.g && !vale ? ' style="opacity:.55"' : ''}><span class="lv">${t.nv ? esc(t.nv) : '•'}</span>` +
    `<div><b data-a="togdesc">${esc(t.n)}</b>${de ? ` <em>${esc(de)}</em>` : ''}${D ? ' <em>· adicionada</em>' : ''}${D && !vale ? ` <em>· a partir do nível ${esc(t.nv)}</em>` : ''}${+t.ca ? ` <em style="color:var(--sup)">· ${sg(+t.ca)} CA</em>` : ''}<p>${esc(t.t)}</p>` +
    `</div><div class="col-x"><button class="x" data-a="edtx" data-t="feat" data-v="${i}" aria-label="Editar ${esc(t.n)}" title="Editar">✎</button>` +
    `<button class="x" data-a="rmfeat" data-v="${i}" aria-label="Remover ${esc(t.n)}">×</button></div></div>`
  );
}
const feLista = (f, dono) => (f.feats || []).map((t, i) => (feDono(f, t) === dono ? feLinha(f, t, i) : '')).join('');
const feBot = (g, txt) => `<button class="btn sm" data-a="novafeat" data-v="${esc(g)}">+ ${txt}</button>`;
const feBotClasse = x =>
  `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${feBot('c:' + x.c, 'Característica de classe')}${feBot('s:' + x.c, 'Característica de subclasse')}</div>`;
const feBotEsp = f => `<div style="margin-top:10px">${feBot('e:' + f.especie, 'Traço de espécie')}</div>`;
/* ---- remoção: a característica sai da lista e leva junto o contador e o bônus automático ---- */
const feRemK = f => Object.keys(f.fe || {}).filter(k => f.fe[k] && f.fe[k].off);
/* true = a classe tinha uma característica com esse nome, foi removida e não sobrou outra igual. cls '' = qualquer classe; nv = só a desse nível */
function feSem(f, cls, re, nv) {
  if (!f.fe || !feRemK(f).length) return false;
  let tirou = false;
  for (const x of f.classes || []) {
    if (cls && x.c !== cls) continue;
    for (let l = 1; l <= Math.min(30, +x.n || 0); l++) {
      if (nv && l !== nv) continue;
      for (const t of R.doNivel(x.c, l, x.sk, f.sis) || [])
        if (re.test(t.n)) {
          if (feDe(f, feKey(x.c, t)).off) tirou = true;
          else return false;
        }
    }
  }
  return tirou;
}
const feRemEsp = f =>
  feRemK(f)
    .filter(k => k.startsWith('e:' + f.especie + ':'))
    .map(k => k.slice(('e:' + f.especie + ':').length));
const feNomeR = n =>
  semAc(String(n || ''))
    .replace(/\s*\(.*?\)/g, '')
    .trim();
/* recursos que saem por causa das características removidas */
function feResFora(f, L) {
  const rem = feRemK(f),
    X = f.rsx || {};
  if (!rem.length) return L.filter(r => !(X[r.id] && X[r.id].off));
  const nomes = [],
    ids = new Set(),
    vivas = new Set();
  (f.classes || []).forEach(x => {
    for (let l = 1; l <= Math.min(30, +x.n || 0); l++)
      (R.doNivel(x.c, l, x.sk, f.sis) || []).forEach(t => {
        const e = feDe(f, feKey(x.c, t));
        if (e.off) {
          nomes.push(feNomeR(t.n));
          if (e.rid) ids.add(e.rid);
        } else vivas.add(feNomeR(t.n));
      });
  });
  feRemEsp(f).forEach(n => nomes.push('e|' + feNomeR(n)));
  const LIG = { foco: /^foco do monge$/, ki: /^ki$/, pontos: /^fonte de magia$/ };
  return L.filter(r => {
    if ((X[r.id] && X[r.id].off) || ids.has(r.id)) return false;
    const n = feNomeR(r.n),
      esp = /^esp_/.test(r.id);
    return !nomes.some(q => {
      if (q.startsWith('e|')) return esp && n.includes(q.slice(2));
      return !esp && !vivas.has(q) && (LIG[r.id] ? LIG[r.id].test(q) : q.length > 3 && n.startsWith(q));
    });
  });
}
/* resistências da espécie que vieram de um traço removido */
function feTiraRes(f, L) {
  const rem = feRemEsp(f);
  if (!rem.length) return L;
  const tx = ((trOf(f) || {}).tr || [])
    .filter(x => rem.includes(x[0]))
    .map(x => semAc(x[0] + ' ' + x[1]))
    .filter(x => /resist/.test(x));
  return tx.length ? L.filter(d => !tx.some(x => x.includes(semAc(d)) || /linhagem|ancestral|heranca/.test(x))) : L;
}
const feTagR = (a, v, n) => `<button class="btn sm ghost" data-a="${a}" data-v="${esc(v)}" title="Trazer de volta">↩ ${esc(n)}</button>`;
/* lista de removidas de um cartão: 'c:classe', 'e' ou '' */
function feRemHTML(f, dono) {
  const ro = RO && f.id === RO_ID,
    pre = dono === 'e' ? 'e:' + f.especie + ':' : dono ? dono + ':' : null,
    h = (pre ? feRemK(f).filter(k => k.startsWith(pre)) : [])
      .map(k =>
        feTagR(
          'fevolta',
          k,
          f.fe[k].n ||
            k
              .split(':')
              .slice(dono === 'e' ? 2 : 3)
              .join(':')
        )
      )
      .concat(
        (f.feRem || []).map((t, i) =>
          feDono(f, t) === dono
            ? `<span class="row" style="gap:2px;flex-wrap:nowrap">${feTagR('fevoltaad', i, t.n)}<button class="x" data-a="feapaga" data-v="${i}" aria-label="Apagar` +
              ` ${esc(t.n)} de vez" title="Apagar de vez">×</button>` +
              `</span>`
            : ''
        )
      )
      .filter(Boolean);
  return h.length && !ro
    ? `<div style="margin-top:10px"><small class="mute">Removidas (toque para trazer de volta)</small><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${h.join('')}</div>` +
        `</div>`
    : '';
}
const feAvisaRem = n =>
  show({ label: 'Característica removida', total: '✓', det: esc(n) + ' saiu da ficha. Para trazer de volta, toque no nome em “Removidas”, no fim do cartão.' });
/* acervo: características de qualquer classe, subclasse ou espécie liberada na ficha */
function feAcervo(f) {
  const L = [],
    ja = new Set(),
    add = (o, n, t, nv, q) => {
      const k = o + '|' + n + '|' + t;
      if (ja.has(k)) return;
      ja.add(k);
      L.push({ o, n, t, nv, q: semAc(o + ' ' + n) });
    };
  for (const c in CL)
    for (const k of ['', ...Object.keys(R.SUB[c] || {}).filter(k => okPk(f, R.SUB[c][k]))])
      for (let l = 1; l <= 20; l++)
        (R.doNivel(c, l, k, f.sis) || []).forEach(t => {
          if (t.sub || /^Aumento no Valor|^Dádiva Épica/.test(t.n) || (k && !t.de)) return;
          add(CL[c].n + (t.de ? ' · ' + t.de : ''), t.n, t.t, l);
        });
  const S = SPT(f);
  for (const e in S) {
    const t = trOf({ ...f, especie: e });
    ((t && t.tr) || []).forEach(x => add('Espécie · ' + S[e].n, x[0], x[1], x[2] || ''));
  }
  return L;
}
let FAC = null;
function feAcervoLista() {
  const q = semAc($('#fac-q').value.trim()).split(/\s+/).filter(Boolean),
    L = FAC.L.map((x, i) => [x, i]).filter(([x]) => q.every(w => x.q.includes(w))),
    m = L.slice(0, 60);
  $('#fac-l').innerHTML =
    m
      .map(
        ([x, i]) =>
          `<button class="cfgi" data-a="feusa" data-v="${i}"><b>${esc(x.n)}</b><i>${x.nv ? 'nível ' + x.nv : ''}</i>` +
          `<small><b>${esc(x.o)}</b> — ${esc(String(x.t || '').slice(0, 160))}${String(x.t || '').length > 160 ? '…' : ''}</small>` +
          `</button>`
      )
      .join('') +
    (L.length > 60
      ? `<p class="mute" style="font-size:13px">Mostrando 60 de ${L.length}. Escreva mais para filtrar.</p>`
      : L.length
        ? ''
        : '<p class="mute">Nada encontrado.</p>');
}
function feAcervoModal(g) {
  const f = F();
  FAC = { g, L: feAcervo(f) };
  modal(
    `<h3>📖 Copiar do acervo</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Escolha uma característica de qualquer classe, subclasse` +
      ` ou espécie. Você pode mudar tudo antes de salvar.</p>` +
      `<label for="fac-q">Buscar</label><input id="fac-q" placeholder="Nome, classe ou espécie" autocomplete="off">` +
      `<div id="fac-l" class="cfgl" style="max-height:50vh;overflow:auto"></div><div class="row" style="justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="novafeat" data-v="${esc(g)}">Voltar</button></div>`
  );
  feAcervoLista();
  $('#fac-q').addEventListener('input', feAcervoLista);
}

function edtModal(tipo, i, g, pre) {
  const f = F(),
    ft = tipo === 'feat' ? (i < 0 ? { g, n: '', t: '', nv: /^[cs]:/.test(g) ? feNivel(f, { g }) || 1 : '', ...(pre || {}) } : f.feats[i]) : null;
  let nome = '',
    txt = '',
    nv = '',
    hb = false,
    orig = '',
    lab = '';
  if (tipo === 'tal') {
    const t = f.tl[i],
      d = TL.T[t.k] || { n: t.n, r: '' };
    hb = t.k.startsWith('hb_') && !!HB[t.k.slice(3)];
    nome = hb ? HB[t.k.slice(3)].nome : d.n;
    orig = d.r || '';
    txt = t.rx != null ? t.rx : orig;
    lab = hb ? 'Talento homebrew: a mudança vale para todas as fichas que usam esse talento.' : 'Talento oficial: o texto editado vale só para esta ficha.';
  }
  if (tipo === 'feat') {
    const t = ft;
    nome = t.n;
    txt = t.t || '';
    nv = t.nv || '';
    lab = 'Vale só para esta ficha.';
  }
  if (tipo === 'feat')
    var extraF =
      `<div class="f2" style="margin:0 0 8px"><div><label for="ed-g">Pertence a</label><select id="ed-g">${feGrupos(f, ft.g)
        .map(([k, n]) => `<option value="${esc(k)}"${(ft.g || '') === k ? ' selected' : ''}>${esc(n)}</option>`)
        .join('')}</select>` +
      (`</div><div id="ed-dw"${ft.g ? ' hidden' : ''}><label for="ed-o">Origem (opcional)</label><input id="ed-o" value="${esc(ft.de || '')}"` +
        ` placeholder="Ex.: Dádiva do mestre">`) +
      `</div></div><div style="margin-bottom:8px"><label for="ed-ca">Bônus de CA</label><input id="ed-ca" type="number" inputmode="numeric" value="${+ft.ca || 0}">` +
      (`</div><label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px"><input type="checkbox" id="ed-fu"${ft.u ? ' checked' : ''} style="width:20px;min-height:20px">` +
        ` Tem usos limitados</label>`) +
      `<div id="ed-uf"${ft.u ? '' : ' hidden'} style="margin-bottom:8px">${usoForm(f, ft.u)}</div>`;
  let extra = '';
  if (tipo === 'item') {
    const x = f.itens[i];
    hb = !!(x.k && x.k.startsWith('hb_') && HB[x.k.slice(3)]);
    nome = x.n;
    txt = hb ? HB[x.k.slice(3)].r || '' : x.obs || '';
    lab = hb
      ? 'Item homebrew: a descrição vale para todas as fichas; o nome e as características mudam só nesta.'
      : 'Nome, características e anotação do item nesta ficha.';
    extra =
      `<div class="mini"><div><label for="ed-kg">Peso (kg, cada)</label><input id="ed-kg" type="number" min="0" step="0.1" inputmode="decimal" value="${+x.kg || 0}">` +
      `</div><div><label for="ed-cg">Cargas máximas</label><input id="ed-cg" type="number" min="0" inputmode="numeric" value="${+x.max || 0}">` +
      (`</div></div><label class="row" style="gap:8px;cursor:pointer;margin:8px 0"><input type="checkbox" id="ed-sr" style="width:20px;min-height:20px"${itReq(x) ? ' checked' : ''}>` +
        ` Requer sintonização</label>${fxForm('itx', itFx(x))}${pwForm(itPw(x))}`);
  }
  edt = { tipo, i, hb, orig };
  modal(
    `<h3>${tipo === 'item' ? 'Editar item' : tipo === 'feat' ? (i < 0 ? 'Nova característica' : 'Editar característica') : 'Editar texto'}</h3>${tipo === 'feat' && i < 0 ? `<button class="btn sm" data-a="feacervo" data-v="${esc(ft.g || '')}" style="margin:0 0 8px">📖 Copiar de uma classe, subclasse ou espécie</button>` : ''}<p` +
      ` class="mute" style="font-size:13px;margin:0 0 8px">${esc(lab)}</p>
 ${tipo === 'tal' && !hb ? `<p style="margin:0 0 8px"><b>${esc(nome)}</b></p>` : `<div class="f2" style="margin:0 0 8px"><div><label for="ed-n">Nome</label><input id="ed-n" value="${esc(nome)}">` + `</div>${tipo === 'feat' ? `<div><label for="ed-l">Nível</label><input id="ed-l" type="number" min="1" max="30" inputmode="numeric" value="${esc(nv)}"></div>` : ''}</div>`}
` +
      `  ${extra}${tipo === 'feat' ? extraF : ''}<label for="ed-t">${tipo === 'item' ? 'Descrição / anotação' : 'Texto'}</label>` +
      (`<textarea id="ed-t" style="min-height:${tipo === 'item' ? 120 : 220}px;white-space:pre-wrap">${esc(txt)}</textarea>
 <p class="mute"` +
        ` style="font-size:13px;margin:6px 0 0">Quebras de linha e espaços são mantidos como você digitar.</p>
 <div class="row" style="justify-content:space-between;margin-top:12px">${tipo === 'tal' && !hb && f.tl[i].rx != null ? '<button class="btn ghost" data-a="edrestaura">Restaurar original</button>' : '<span></span>'}<div` +
        ` class="row">`) +
      `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="edsalva">Salvar</button>` +
      `</div></div>`
  );
}
const capOf = (f, c) => Math.max(0, c.at.for * 7.5 * (+(f.carga || {}).mult || 1) + (+(f.carga || {}).extra || 0));
let cargaOpen = false;
