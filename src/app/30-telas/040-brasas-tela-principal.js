/* ================= BRASAS DA TELA PRINCIPAL =================
   Canvas fixo atrás do conteúdo. Para sozinho fora da tela principal, com a aba escondida, com a tela de login aberta
   ou quando o aparelho pede menos movimento. A escolha de desligar fica guardada no aparelho (brasasOff). */
const BR = { raf: 0, ps: [], t: 0, w: 0, h: 0, k: 1, sp: null, esc: null, i: 1, n: 0 };
/* quanto a forja arde: 0 apagada, 1 normal, 2,4 atiçada */
const brAlvo = () => ({ fogo: 2.4, gelo: 0 })[document.body.dataset.d20] ?? 1;
/* celular e tablet: menos partículas, menos pixels e no máximo 30 quadros por segundo, para poupar a bateria (vale para os três fundos) */
const FUNDO_LEVE = matchMedia('(pointer:coarse)').matches;
const ESCALA_DO_FUNDO = FUNDO_LEVE ? 1 : 1.5;
const INTERVALO_DO_FUNDO = FUNDO_LEVE ? 32 : 15;
const brCalmo = matchMedia('(prefers-reduced-motion:reduce)');
function brLig() {
  try {
    return localStorage.brasasOff !== '1';
  } catch (e) {
    return BR.lig !== false;
  }
}
/* as telas da Forja (apresentação e página principal, 015-hub) têm brasas em qualquer sistema */
const naForja = () => view === 'entrada' || view === 'hub' || (view === 'novidades' && visitante);
function brPode() {
  // na página principal (hub) o fundo é outro (#hubFundo, 25-hub.css): brasas só no início do D&D e na apresentação
  return (
    ((view === 'inicio' && modoSis() === 'dnd') || view === 'entrada' || (view === 'novidades' && visitante)) &&
    !document.hidden &&
    !brQuieto() &&
    brLig() &&
    !$('#loginTela')
  );
}
function brEscuro() {
  const m = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
  return (m[0] * 3 + m[1] * 6 + m[2]) / 10 < 128;
}
/* quatro temperaturas, da mais quente (recém-saída do fogo) à que está apagando */
function brSprites(esc) {
  const C = esc
    ? [
        [255, 206, 112],
        [255, 154, 54],
        [244, 96, 36],
        [168, 42, 28]
      ]
    : [
        [244, 138, 20],
        [232, 100, 12],
        [208, 58, 22],
        [150, 44, 34]
      ];
  return C.map(([r, g, b]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'),
      q = x.createRadialGradient(16, 16, 0, 16, 16, 16),
      k = a => `rgba(${r},${g},${b},${a})`;
    q.addColorStop(0, k(1));
    q.addColorStop(0.2, k(1));
    q.addColorStop(0.3, k(esc ? 0.34 : 0.2));
    q.addColorStop(1, k(0));
    x.fillStyle = q;
    x.fillRect(0, 0, 32, 32);
    return c;
  });
}
function brMede() {
  const c = $('#brasas');
  BR.k = Math.min(ESCALA_DO_FUNDO, devicePixelRatio || 1);
  BR.w = innerWidth;
  BR.h = innerHeight;
  c.width = Math.round(BR.w * BR.k);
  c.height = Math.round(BR.h * BR.k);
}
function brNasce(p, meio) {
  const sob = Math.random() < 0.45,
    d = $('#d20wrap').getBoundingClientRect();
  p.x = sob && d.width ? d.left + d.width * (Math.random() * 1.3 - 0.15) : Math.random() * BR.w;
  p.y = BR.h + 8;
  p.r = Math.random() < 0.16 ? 3 + Math.random() * 1.8 : 1.1 + Math.random() * 1.6;
  p.v = 26 + Math.random() * 46;
  p.f = Math.random() * 6.3;
  p.o = 0.5 + Math.random() * 1.1;
  p.a = 5 + Math.random() * 15;
  p.d = (BR.h * (0.45 + Math.random() * 0.6)) / p.v;
  p.t = meio ? Math.random() * p.d : 0;
  p.y -= p.v * p.t;
  p.on = 1;
  return p;
}
/* sopro de brasas saindo do dado */
function brPasso(t) {
  BR.raf = 0;
  if (!brPode()) {
    brPara();
    return;
  }
  BR.raf = requestAnimationFrame(brPasso);
  const dt = Math.min(0.05, (t - BR.t) / 1000);
  if (t - BR.t < INTERVALO_DO_FUNDO) return;
  BR.t = t;
  const c = $('#brasas'),
    x = c.getContext('2d');
  x.setTransform(BR.k, 0, 0, BR.k, 0, 0);
  x.clearRect(0, 0, BR.w, BR.h);
  const al = brAlvo();
  BR.i += (al - BR.i) * Math.min(1, dt * (al < 1 ? 2.2 : 1.6));
  const vivas = Math.round(BR.n * BR.i);
  let j = 0;
  while (al && BR.ps.length < vivas) BR.ps.push(brNasce({}, false));
  BR.ps = BR.ps.filter(p => !(p.t >= p.d && (p.so || al === 0 || BR.ps.length > Math.max(BR.n, vivas))));
  for (const p of BR.ps) {
    const cabe = j++ < vivas;
    if (al === 0) p.t += dt * p.d * 0.9;
    p.t += dt;
    if (p.t >= p.d) {
      if (!cabe || p.so || al === 0) continue;
      brNasce(p);
    }
    p.y -= p.v * dt * (BR.i > 1 ? 1 + (BR.i - 1) * 0.35 : 1);
    const q = p.t / p.d,
      X = p.x + Math.sin(p.f + p.t * p.o) * p.a * (0.4 + q),
      r = p.r * (1 - q * 0.55) * 3.3 * (BR.i > 1 ? 1 + (BR.i - 1) * 0.22 : 1);
    x.globalAlpha = Math.min(1, q * 9, (1 - q) * 2.4) * (0.72 + 0.28 * Math.sin(p.f + p.t * (5 + p.o * 4)));
    x.drawImage(BR.sp[q < 0.22 ? 0 : q < 0.5 ? 1 : q < 0.78 ? 2 : 3], X - r, p.y - r, r * 2, r * 2);
  }
  x.globalAlpha = 1;
}
function brPara() {
  if (BR.raf) cancelAnimationFrame(BR.raf);
  BR.raf = 0;
  $('#brasas').classList.remove('on');
}
function brIni() {
  const b = $('#brBt'),
    modo = naForja() ? 'dnd' : modoSis(),
    cp = modo === 'cpr',
    sw = modo === 'sw5e';
  b.hidden = brQuieto();
  const efeito = cp ? 'a chuva neon' : sw ? 'as estrelas' : 'as brasas animadas';
  b.textContent = (brLig() ? 'Desligar ' : 'Ligar ') + efeito;
  /* cada modo tem o seu fundo animado: a chuva do Cyberpunk fica em 90-cyberpunk, o céu do SW5e em 95-sw5e */
  if (!sw && typeof ceuPara === 'function') ceuPara();
  if (sw) {
    brPara();
    if (typeof cfPara === 'function') cfPara();
    if (typeof ceuIni === 'function') ceuIni();
    return;
  }
  if (cp) {
    brPara();
    if (typeof cfIni === 'function') cfIni();
    return;
  }
  if (typeof cfPara === 'function') cfPara();
  if (!brPode()) {
    brPara();
    return;
  }
  const esc = brEscuro();
  if (!BR.sp || BR.esc !== esc) {
    BR.sp = brSprites(esc);
    BR.esc = esc;
  }
  brMede();
  const n = FUNDO_LEVE ? 16 : Math.round(Math.max(22, Math.min(76, (BR.w * BR.h) / 14000)));
  while (BR.ps.length < n) BR.ps.push(brNasce({}, true));
  BR.ps.length = n;
  BR.n = n;
  BR.i = brAlvo();
  $('#brasas').classList.add('on');
  if (!BR.raf) {
    BR.t = performance.now();
    BR.raf = requestAnimationFrame(brPasso);
  }
}
addEventListener('resize', () => {
  if (BR.raf) brIni();
});
document.addEventListener('visibilitychange', () => {
  if (view === 'inicio' || naForja()) brIni();
});
brCalmo.addEventListener('change', () => {
  if (view === 'inicio' || naForja()) brIni();
});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => {
  if (view === 'inicio' || naForja()) brIni();
});
