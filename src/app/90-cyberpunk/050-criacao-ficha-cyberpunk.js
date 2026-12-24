/* exported CW_PASSOS, CW_METODOS, cwPedeEspecialidade, cwLinhasDePericia, cwNivelMinimo, cwNomeDaOpcao, cpRascunhoLimpa */
/* ---------- criação de ficha Cyberpunk RED ----------
   cw: {passo, metodo:'rato'|'edge'|'pacote', nome, papel, at:{}, rol, per:{chave:nível; 'rua' e 'casa' são Linguagem das Ruas e
       Especialista Local}, espc:{chave:especialização das perícias múltiplas}, fluxo:{}, idioma, kit:{grupo:opção}, cyb:{grupo:opção},
       armas:[chaves compradas], cyberX:[chaves compradas], armad:{cabeca,corpo}} */
let rascunhoCyberpunk = null;
const CW_PASSOS = ['Papel', 'Atributos', 'Perícias', 'Fluxovida', 'Equipamento', 'Revisão'];
const CW_METODOS = {
  rato: ['Ratos de Rua', 'Rola 1d10 e copia a linha inteira do modelo do papel. O mais rápido.'],
  edge: ['Edgerunners', 'Rola 1d10 para cada atributo e pega o valor da coluna dele no modelo do papel.'],
  pacote: ['Pacote Completo', '62 pontos para dividir entre os atributos (de 2 a 8), 86 pontos de perícia e 2.550 eb para comprar o equipamento.']
};
function cpNovoRascunho() {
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
/* o resto do assistente (passos, contas, criar a ficha) fica no módulo src/mod/cpr-criacao, baixado na primeira vez que ele abre */
let cpCriacaoMod = null;
function cpDesenhaCriacao() {
  if (cpCriacaoMod) {
    cpCriacaoMod.cpDesenhaPassoDaCriacao();
    return;
  }
  const el = $('#v-nova');
  if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Abrindo a criação…</p>';
  moduloCpr('cpr-criacao')
    .then(m => {
      cpCriacaoMod = m;
      if (view === 'nova' && rascunhoCyberpunk && modoDoSite() === 'cpr') m.cpDesenhaPassoDaCriacao();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir a criação. Confira a internet.</p>';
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
      if (view === 'tomo' && modoDoSite() === 'cpr') m.cpTomo();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir o Data Pool. Confira a internet.</p>';
    });
}
/* a Oficina criou ou mudou algo: os registros são refeitos na próxima vez */
function cpDataPoolInvalida() {
  if (cpDataPool) cpDataPool.invalidar();
}
/* ---------- fundo animado do modo Cyberpunk: chuva neon sobre a cidade ----------
   Só na tela inicial, com a animação ligada e sem "movimento reduzido". chuvaNeon.ev: ''|'dez'|'um' (reação ao d10). */
var chuvaNeon = { raf: 0, t: 0, ult: 0, w: 0, h: 0, k: 1, gotas: [], predios: [], fa: [], ev: '', evT: 0, gl: 0 };
function podeChuvaNeon() {
  return view === 'inicio' && modoDoSite() === 'cpr' && !document.hidden && !semAnimacao() && fundoLigado() && !$('#loginTela');
}
function medeChuvaNeon() {
  const elemento = $('#cpfundo');
  chuvaNeon.k = Math.min(ESCALA_DO_FUNDO, devicePixelRatio || 1);
  chuvaNeon.w = innerWidth;
  chuvaNeon.h = innerHeight;
  elemento.width = Math.round(chuvaNeon.w * chuvaNeon.k);
  elemento.height = Math.round(chuvaNeon.h * chuvaNeon.k);
  const n = Math.round(Math.max(FUNDO_LEVE ? 24 : 40, Math.min(130, (chuvaNeon.w * chuvaNeon.h) / 9000)));
  chuvaNeon.gotas = Array.from({ length: n }, () => gotaDaChuvaNeon({}, true));
  chuvaNeon.predios = [];
  let x = -10;
  while (x < chuvaNeon.w + 10) {
    const w = 30 + Math.random() * 70,
      h = chuvaNeon.h * (0.1 + Math.random() * 0.24),
      jan = [];
    for (let yy = 10; yy < h - 8; yy += 12)
      for (let xx = 6; xx < w - 6; xx += 10) if (Math.random() < 0.3) jan.push([xx, yy, Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2, Math.random()]);
    chuvaNeon.predios.push({ x, w, h, jan });
    x += w + 2 + Math.random() * 8;
  }
}
function gotaDaChuvaNeon(g, ini) {
  g.x = Math.random() * chuvaNeon.w;
  g.y = ini ? Math.random() * chuvaNeon.h : -40 - Math.random() * chuvaNeon.h * 0.3;
  g.l = 10 + Math.random() * 26;
  g.v = 280 + Math.random() * 420;
  g.a = 0.12 + Math.random() * 0.25;
  return g;
}
function iniciaChuvaNeon() {
  const elemento = $('#cpfundo');
  if (!elemento || !chuvaNeon) return;
  if (!podeChuvaNeon()) {
    paraChuvaNeon();
    return;
  }
  if (!chuvaNeon.gotas.length || chuvaNeon.w !== innerWidth || chuvaNeon.h !== innerHeight) medeChuvaNeon();
  elemento.classList.add('on');
  if (!chuvaNeon.raf) {
    chuvaNeon.ult = performance.now();
    chuvaNeon.raf = requestAnimationFrame(passoDaChuvaNeon);
  }
}
function paraChuvaNeon() {
  if (!chuvaNeon) return;
  if (chuvaNeon.raf) cancelAnimationFrame(chuvaNeon.raf);
  chuvaNeon.raf = 0;
  const c = $('#cpfundo');
  if (c) c.classList.remove('on');
}
var CORES_DA_CHUVA_NEON = ['0,229,255', '255,51,85', '245,230,0'];
function passoDaChuvaNeon(now) {
  if (!podeChuvaNeon()) {
    paraChuvaNeon();
    return;
  }
  chuvaNeon.raf = requestAnimationFrame(passoDaChuvaNeon);
  if (now - chuvaNeon.ult < 33) return;
  const dt = Math.min(0.1, (now - chuvaNeon.ult) / 1000);
  chuvaNeon.ult = now;
  chuvaNeon.t += dt;
  const pincel = $('#cpfundo').getContext('2d'),
    largura = chuvaNeon.w,
    altura = chuvaNeon.h,
    ev = chuvaNeon.ev && now < chuvaNeon.evT ? chuvaNeon.ev : '';
  if (!ev) chuvaNeon.ev = '';
  pincel.setTransform(chuvaNeon.k, 0, 0, chuvaNeon.k, 0, 0);
  pincel.clearRect(0, 0, largura, altura);
  /* chuva: ciano; dourada e rápida no 10; vermelha, lenta e tremida no 1 */
  const cor = ev === 'dez' ? '245,230,0' : ev === 'um' ? '255,51,85' : '0,229,255',
    vel = ev === 'dez' ? 2.2 : ev === 'um' ? 0.35 : 1;
  pincel.lineWidth = 1.2;
  for (const g of chuvaNeon.gotas) {
    g.y += g.v * vel * dt;
    if (g.y - g.l > altura) gotaDaChuvaNeon(g);
    const jx = ev === 'um' ? (Math.random() - 0.5) * 6 : 0;
    pincel.strokeStyle = `rgba(${cor},${g.a})`;
    pincel.beginPath();
    pincel.moveTo(g.x + jx, g.y - g.l);
    pincel.lineTo(g.x + jx, g.y);
    pincel.stroke();
  }
  /* cidade: silhuetas com janelas que piscam; todas acesas no 10, apagadas no 1 */
  for (const p of chuvaNeon.predios) {
    const y0 = altura - p.h;
    pincel.fillStyle = 'rgba(8,10,18,.92)';
    pincel.fillRect(p.x, y0, p.w, p.h);
    pincel.strokeStyle = 'rgba(0,229,255,.18)';
    pincel.strokeRect(p.x + 0.5, y0 + 0.5, p.w - 1, p.h);
    for (const j of p.jan) {
      let a = ev === 'um' ? 0.03 : ev === 'dez' ? 0.85 : 0.25 + 0.35 * Math.max(0, Math.sin(chuvaNeon.t * (0.6 + j[3]) + j[3] * 40));
      if (!ev && j[3] < 0.04 && Math.random() < 0.08) a = 0;
      pincel.fillStyle = `rgba(${ev === 'dez' ? CORES_DA_CHUVA_NEON[2] : CORES_DA_CHUVA_NEON[j[2]]},${a})`;
      pincel.fillRect(p.x + j[0], y0 + j[1], 5, 6);
    }
  }
  /* faíscas do 10 */
  chuvaNeon.fa = chuvaNeon.fa.filter(f => (f.t += dt) < f.d);
  for (const f of chuvaNeon.fa) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy += 380 * dt;
    pincel.fillStyle = `rgba(245,230,0,${1 - f.t / f.d})`;
    pincel.fillRect(f.x, f.y, 2.4, 2.4);
  }
  /* faixa de glitch de vez em quando (sempre no 1) */
  if (ev === 'um' || Math.random() < 0.006) chuvaNeon.gl = 0.12;
  if (chuvaNeon.gl > 0) {
    chuvaNeon.gl -= dt;
    const y = Math.random() * altura,
      hh = 2 + Math.random() * 10;
    pincel.fillStyle = `rgba(${ev === 'um' ? '255,51,85' : '0,229,255'},.13)`;
    pincel.fillRect(0, y, largura, hh);
  }
}
/* reação ao resultado do d10 da tela inicial */
function eventoDaChuvaNeon(n) {
  const corpo = document.body,
    tipo = n === 10 ? 'dez' : n === 1 ? 'um' : '';
  clearTimeout(eventoDaChuvaNeon.t);
  corpo.dataset.d10 = tipo;
  if (!tipo) return;
  chuvaNeon.ev = tipo;
  chuvaNeon.evT = performance.now() + (tipo === 'dez' ? 1800 : 1600);
  if (tipo === 'dez' && chuvaNeon.raf) {
    const r = $('#d10wrap').getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2,
        v = 140 + Math.random() * 420;
      chuvaNeon.fa.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, d: 0.7 + Math.random() * 0.8 });
    }
  }
  eventoDaChuvaNeon.t = setTimeout(
    () => {
      corpo.dataset.d10 = '';
    },
    tipo === 'dez' ? 1800 : 1600
  );
}
addEventListener('resize', () => {
  if (chuvaNeon.raf) {
    chuvaNeon.gotas = [];
    iniciaChuvaNeon();
  }
});
if (typeof view !== 'undefined' && view === 'inicio') iniciaFundo();
