/* exported CW_PASSOS, CW_MET, cwTemEsp, cwLinhas, cwMin, cwOpcNome, cpRascunhoLimpa */
/* ---------- criação de ficha Cyberpunk RED ----------
   cw: {passo, metodo:'rato'|'edge'|'pacote', nome, papel, at:{}, rol, per:{chave:nível; 'rua' e 'casa' são Linguagem das Ruas e
       Especialista Local}, espc:{chave:especialização das perícias múltiplas}, fluxo:{}, idioma, kit:{grupo:opção}, cyb:{grupo:opção},
       armas:[chaves compradas], cyberX:[chaves compradas], armad:{cabeca,corpo}} */
let cw = null;
const CW_PASSOS = ['Papel', 'Atributos', 'Perícias', 'Fluxovida', 'Equipamento', 'Revisão'];
const CW_MET = {
  rato: ['Ratos de Rua', 'Rola 1d10 e copia a linha inteira do modelo do papel. O mais rápido.'],
  edge: ['Edgerunners', 'Rola 1d10 para cada atributo e pega o valor da coluna dele no modelo do papel.'],
  pacote: ['Pacote Completo', '62 pontos para dividir entre os atributos (de 2 a 8), 86 pontos de perícia e 2.550 ' + 'eb para comprar o equipamento.']
};
function cpNovoRasc() {
  return {
    passo: 0,
    fontes: ['core'],
    neuro: true,
    metodo: '',
    nome: '',
    apelido: '',
    papel: '',
    at: {},
    rol: null,
    per: {},
    espc: {},
    fluxo: {},
    idioma: '',
    kit: {},
    cyb: {},
    armas: [],
    cyberX: [],
    armad: { cabeca: '', corpo: '' }
  };
}
const CW_EXTRA = {
  rua: ['Linguagem das Ruas', 'int', 0, 1],
  casa: ['Especialista Local (sua casa)', 'int', 0, 1],
  /* no Pacote Completo os 86 pontos também compram outros idiomas e outras áreas que a pessoa conhece bem (livro) */
  idioma2: ['Outro idioma', 'int', 0, 0],
  idioma3: ['Mais um idioma', 'int', 0, 0],
  local2: ['Especialista Local (outro lugar)', 'int', 0, 0]
};
/* linhas que pedem especialização: as perícias múltiplas e os idiomas e lugares a mais */
const cwTemEsp = k => CP_MULTI.has(k) || /^(idioma|local)\d$/.test(k);
const cwPac = () => (CPR.PACOTES || {})[cw.papel] || null;
/* linhas de perícia da etapa atual: [chave, nome, atributo, ×2, básica] */
function cwLinha(k) {
  if (CW_EXTRA[k]) {
    const e = CW_EXTRA[k];
    return [k, e[0], e[1], e[2], e[3]];
  }
  const p = cpPerDe(k);
  return p ? [k, p[1], p[3], p[4], p[5]] : null;
}
function cwLinhas() {
  const P = cwPac();
  if (cw.metodo !== 'pacote' && P) return Object.keys(P.per).map(cwLinha).filter(Boolean);
  return ['rua', 'casa', 'idioma2', 'idioma3', 'local2', ...CPR.PER.filter(p => !['idioma', 'esp_local'].includes(p[0])).map(p => p[0])].map(cwLinha);
}
const cwMin = l => (cw.metodo === 'pacote' ? (l[4] ? 2 : 0) : 2);
const cwOpcNome = x => (x.startsWith('a:') ? (CPR.ARMAS.find(a => a[0] === x.slice(2)) || [])[1] || x : x);
/* ficha criada: some o rascunho (o cw é do app; o módulo não pode trocar a variável) */
function cpRascunhoLimpa() {
  cw = null;
}
/* o resto do assistente (passos, contas, criar a ficha) fica no módulo src/mod/cpr-criacao, baixado na primeira vez que ele abre */
let cpCriacaoMod = null;
function cpWzRender() {
  if (cpCriacaoMod) {
    cpCriacaoMod.cpWzDesenha();
    return;
  }
  const el = $('#v-nova');
  if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Abrindo a criação…</p>';
  moduloCpr('cpr-criacao')
    .then(m => {
      cpCriacaoMod = m;
      if (view === 'nova' && cw && modoSis() === 'cpr') m.cpWzDesenha();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir a criação. ' + 'Confira a internet.</p>';
    });
}
/* ---------- consulta do Cyberpunk: o Data Pool, módulo src/mod/cpr-datapool (baixado na primeira vez que abre) ---------- */
let cpDataPool = null;
function cpTomo() {
  if (cpDataPool) {
    cpDataPool.cpTomo();
    return;
  }
  const el = $('#v-tomo');
  if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center;font-family:ui-monospace,monospace">&gt; ' + 'conectando ao Data Pool…</p>';
  moduloCpr('cpr-datapool')
    .then(m => {
      cpDataPool = m;
      if (view === 'tomo' && modoSis() === 'cpr') m.cpTomo();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir o Data ' + 'Pool. Confira a internet.</p>';
    });
}
/* a Oficina criou ou mudou algo: os registros são refeitos na próxima vez */
function cpDataPoolInvalida() {
  if (cpDataPool) cpDataPool.invalidar();
}
/* ---------- fundo animado do modo Cyberpunk: chuva neon sobre a cidade ----------
   Só na tela inicial, com a animação ligada e sem "movimento reduzido". CF.ev: ''|'dez'|'um' (reação ao d10). */
var CF = { raf: 0, t: 0, ult: 0, w: 0, h: 0, k: 1, gotas: [], predios: [], fa: [], ev: '', evT: 0, gl: 0 };
function cfPode() {
  return view === 'inicio' && modoSis() === 'cpr' && !document.hidden && !brQuieto() && brLig() && !$('#loginTela');
}
function cfMede() {
  const c = $('#cpfundo');
  CF.k = Math.min(ESCALA_DO_FUNDO, devicePixelRatio || 1);
  CF.w = innerWidth;
  CF.h = innerHeight;
  c.width = Math.round(CF.w * CF.k);
  c.height = Math.round(CF.h * CF.k);
  const n = Math.round(Math.max(FUNDO_LEVE ? 24 : 40, Math.min(130, (CF.w * CF.h) / 9000)));
  CF.gotas = Array.from({ length: n }, () => cfGota({}, true));
  CF.predios = [];
  let x = -10;
  while (x < CF.w + 10) {
    const w = 30 + Math.random() * 70,
      h = CF.h * (0.1 + Math.random() * 0.24),
      jan = [];
    for (let yy = 10; yy < h - 8; yy += 12)
      for (let xx = 6; xx < w - 6; xx += 10) if (Math.random() < 0.3) jan.push([xx, yy, Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2, Math.random()]);
    CF.predios.push({ x, w, h, jan });
    x += w + 2 + Math.random() * 8;
  }
}
function cfGota(g, ini) {
  g.x = Math.random() * CF.w;
  g.y = ini ? Math.random() * CF.h : -40 - Math.random() * CF.h * 0.3;
  g.l = 10 + Math.random() * 26;
  g.v = 280 + Math.random() * 420;
  g.a = 0.12 + Math.random() * 0.25;
  return g;
}
function cfIni() {
  const c = $('#cpfundo');
  if (!c || !CF) return;
  if (!cfPode()) {
    cfPara();
    return;
  }
  if (!CF.gotas.length || CF.w !== innerWidth || CF.h !== innerHeight) cfMede();
  c.classList.add('on');
  if (!CF.raf) {
    CF.ult = performance.now();
    CF.raf = requestAnimationFrame(cfPasso);
  }
}
function cfPara() {
  if (!CF) return;
  if (CF.raf) cancelAnimationFrame(CF.raf);
  CF.raf = 0;
  const c = $('#cpfundo');
  if (c) c.classList.remove('on');
}
var CF_COR = ['0,229,255', '255,51,85', '245,230,0'];
function cfPasso(now) {
  if (!cfPode()) {
    cfPara();
    return;
  }
  CF.raf = requestAnimationFrame(cfPasso);
  if (now - CF.ult < 33) return;
  const dt = Math.min(0.1, (now - CF.ult) / 1000);
  CF.ult = now;
  CF.t += dt;
  const x = $('#cpfundo').getContext('2d'),
    W = CF.w,
    H = CF.h,
    ev = CF.ev && now < CF.evT ? CF.ev : '';
  if (!ev) CF.ev = '';
  x.setTransform(CF.k, 0, 0, CF.k, 0, 0);
  x.clearRect(0, 0, W, H);
  /* chuva: ciano; dourada e rápida no 10; vermelha, lenta e tremida no 1 */
  const cor = ev === 'dez' ? '245,230,0' : ev === 'um' ? '255,51,85' : '0,229,255',
    vel = ev === 'dez' ? 2.2 : ev === 'um' ? 0.35 : 1;
  x.lineWidth = 1.2;
  for (const g of CF.gotas) {
    g.y += g.v * vel * dt;
    if (g.y - g.l > H) cfGota(g);
    const jx = ev === 'um' ? (Math.random() - 0.5) * 6 : 0;
    x.strokeStyle = `rgba(${cor},${g.a})`;
    x.beginPath();
    x.moveTo(g.x + jx, g.y - g.l);
    x.lineTo(g.x + jx, g.y);
    x.stroke();
  }
  /* cidade: silhuetas com janelas que piscam; todas acesas no 10, apagadas no 1 */
  for (const p of CF.predios) {
    const y0 = H - p.h;
    x.fillStyle = 'rgba(8,10,18,.92)';
    x.fillRect(p.x, y0, p.w, p.h);
    x.strokeStyle = 'rgba(0,229,255,.18)';
    x.strokeRect(p.x + 0.5, y0 + 0.5, p.w - 1, p.h);
    for (const j of p.jan) {
      let a = ev === 'um' ? 0.03 : ev === 'dez' ? 0.85 : 0.25 + 0.35 * Math.max(0, Math.sin(CF.t * (0.6 + j[3]) + j[3] * 40));
      if (!ev && j[3] < 0.04 && Math.random() < 0.08) a = 0;
      x.fillStyle = `rgba(${ev === 'dez' ? CF_COR[2] : CF_COR[j[2]]},${a})`;
      x.fillRect(p.x + j[0], y0 + j[1], 5, 6);
    }
  }
  /* faíscas do 10 */
  CF.fa = CF.fa.filter(f => (f.t += dt) < f.d);
  for (const f of CF.fa) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy += 380 * dt;
    x.fillStyle = `rgba(245,230,0,${1 - f.t / f.d})`;
    x.fillRect(f.x, f.y, 2.4, 2.4);
  }
  /* faixa de glitch de vez em quando (sempre no 1) */
  if (ev === 'um' || Math.random() < 0.006) CF.gl = 0.12;
  if (CF.gl > 0) {
    CF.gl -= dt;
    const y = Math.random() * H,
      hh = 2 + Math.random() * 10;
    x.fillStyle = `rgba(${ev === 'um' ? '255,51,85' : '0,229,255'},.13)`;
    x.fillRect(0, y, W, hh);
  }
}
/* reação ao resultado do d10 da tela inicial */
function cfEvento(n) {
  const b = document.body,
    tipo = n === 10 ? 'dez' : n === 1 ? 'um' : '';
  clearTimeout(cfEvento.t);
  b.dataset.d10 = tipo;
  if (!tipo) return;
  CF.ev = tipo;
  CF.evT = performance.now() + (tipo === 'dez' ? 1800 : 1600);
  if (tipo === 'dez' && CF.raf) {
    const r = $('#d10wrap').getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2,
        v = 140 + Math.random() * 420;
      CF.fa.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, d: 0.7 + Math.random() * 0.8 });
    }
  }
  cfEvento.t = setTimeout(
    () => {
      b.dataset.d10 = '';
    },
    tipo === 'dez' ? 1800 : 1600
  );
}
addEventListener('resize', () => {
  if (CF.raf) {
    CF.gotas = [];
    cfIni();
  }
});
if (typeof view !== 'undefined' && view === 'inicio') brIni();
/* o que o carregamento das pastas anteriores deixou para quando o Cyberpunk existisse: catálogo com as criações da Oficina e fichas arrumadas */
cpHbInject();
for (const id in fichas)
  if (ehCpr(fichas[id])) {
    try {
      cpNorm(fichas[id]);
    } catch (e) {}
  }
