/* ================= BRASAS DA TELA PRINCIPAL =================
   Canvas fixo atrás do conteúdo. Para sozinho fora da tela principal, com a aba escondida, com a tela de login aberta
   ou quando o aparelho pede menos movimento. A escolha de desligar fica guardada no aparelho (brasasOff). */
const BRASAS = { raf: 0, ps: [], t: 0, w: 0, h: 0, k: 1, sp: null, esc: null, i: 1, n: 0 };
/* quanto a forja arde: 0 apagada, 1 normal, 2,4 atiçada */
const brasasAlvo = () => ({ fogo: 2.4, gelo: 0 })[document.body.dataset.d20] ?? 1;
/* celular e tablet: menos partículas, menos pixels e no máximo 30 quadros por segundo, para poupar a bateria (vale para os três fundos) */
const FUNDO_LEVE = matchMedia('(pointer:coarse)').matches;
const ESCALA_DO_FUNDO = FUNDO_LEVE ? 1 : 1.5;
const INTERVALO_DO_FUNDO = FUNDO_LEVE ? 32 : 15;
const brasasCalmo = matchMedia('(prefers-reduced-motion:reduce)');
function fundoLigado() {
  try {
    return localStorage.brasasOff !== '1';
  } catch (e) {
    return BRASAS.lig !== false;
  }
}
/* as telas da Forja (apresentação e página principal, 015-hub) têm brasas em qualquer sistema */
const naForja = () => view === 'entrada' || view === 'hub' || (view === 'novidades' && visitante);
function brasasPode() {
  // na página principal (hub) o fundo é outro (#hubFundo, 25-hub.css): brasas só no início do D&D e na apresentação
  return (
    ((view === 'inicio' && modoDoSite() === 'dnd') || view === 'entrada' || (view === 'novidades' && visitante)) &&
    !document.hidden &&
    !semAnimacao() &&
    fundoLigado() &&
    !$('#loginTela')
  );
}
function brasasEscuro() {
  const m = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
  return (m[0] * 3 + m[1] * 6 + m[2]) / 10 < 128;
}
/* quatro temperaturas, da mais quente (recém-saída do fogo) à que está apagando */
function desenhosDasBrasas(esc) {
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
    const elemento = document.createElement('canvas');
    elemento.width = elemento.height = 32;
    const x = elemento.getContext('2d'),
      q = x.createRadialGradient(16, 16, 0, 16, 16, 16),
      k = a => `rgba(${r},${g},${b},${a})`;
    q.addColorStop(0, k(1));
    q.addColorStop(0.2, k(1));
    q.addColorStop(0.3, k(esc ? 0.34 : 0.2));
    q.addColorStop(1, k(0));
    x.fillStyle = q;
    x.fillRect(0, 0, 32, 32);
    return elemento;
  });
}
function brasasMede() {
  const elemento = $('#brasas');
  BRASAS.k = Math.min(ESCALA_DO_FUNDO, devicePixelRatio || 1);
  BRASAS.w = innerWidth;
  BRASAS.h = innerHeight;
  elemento.width = Math.round(BRASAS.w * BRASAS.k);
  elemento.height = Math.round(BRASAS.h * BRASAS.k);
}
function nasceBrasa(p, meio) {
  const sob = Math.random() < 0.45,
    d = $('#d20wrap').getBoundingClientRect();
  p.x = sob && d.width ? d.left + d.width * (Math.random() * 1.3 - 0.15) : Math.random() * BRASAS.w;
  p.y = BRASAS.h + 8;
  p.r = Math.random() < 0.16 ? 3 + Math.random() * 1.8 : 1.1 + Math.random() * 1.6;
  p.v = 26 + Math.random() * 46;
  p.f = Math.random() * 6.3;
  p.o = 0.5 + Math.random() * 1.1;
  p.a = 5 + Math.random() * 15;
  p.d = (BRASAS.h * (0.45 + Math.random() * 0.6)) / p.v;
  p.t = meio ? Math.random() * p.d : 0;
  p.y -= p.v * p.t;
  p.on = 1;
  return p;
}
/* sopro de brasas saindo do dado */
function brasasPasso(t) {
  BRASAS.raf = 0;
  if (!brasasPode()) {
    paraFundo();
    return;
  }
  BRASAS.raf = requestAnimationFrame(brasasPasso);
  const dt = Math.min(0.05, (t - BRASAS.t) / 1000);
  if (t - BRASAS.t < INTERVALO_DO_FUNDO) return;
  BRASAS.t = t;
  const c = $('#brasas'),
    x = c.getContext('2d');
  x.setTransform(BRASAS.k, 0, 0, BRASAS.k, 0, 0);
  x.clearRect(0, 0, BRASAS.w, BRASAS.h);
  const al = brasasAlvo();
  BRASAS.i += (al - BRASAS.i) * Math.min(1, dt * (al < 1 ? 2.2 : 1.6));
  const vivas = Math.round(BRASAS.n * BRASAS.i);
  let j = 0;
  while (al && BRASAS.ps.length < vivas) BRASAS.ps.push(nasceBrasa({}, false));
  BRASAS.ps = BRASAS.ps.filter(p => !(p.t >= p.d && (p.so || al === 0 || BRASAS.ps.length > Math.max(BRASAS.n, vivas))));
  for (const p of BRASAS.ps) {
    const cabe = j++ < vivas;
    if (al === 0) p.t += dt * p.d * 0.9;
    p.t += dt;
    if (p.t >= p.d) {
      if (!cabe || p.so || al === 0) continue;
      nasceBrasa(p);
    }
    p.y -= p.v * dt * (BRASAS.i > 1 ? 1 + (BRASAS.i - 1) * 0.35 : 1);
    const q = p.t / p.d,
      X = p.x + Math.sin(p.f + p.t * p.o) * p.a * (0.4 + q),
      r = p.r * (1 - q * 0.55) * 3.3 * (BRASAS.i > 1 ? 1 + (BRASAS.i - 1) * 0.22 : 1);
    x.globalAlpha = Math.min(1, q * 9, (1 - q) * 2.4) * (0.72 + 0.28 * Math.sin(p.f + p.t * (5 + p.o * 4)));
    x.drawImage(BRASAS.sp[q < 0.22 ? 0 : q < 0.5 ? 1 : q < 0.78 ? 2 : 3], X - r, p.y - r, r * 2, r * 2);
  }
  x.globalAlpha = 1;
}
function paraFundo() {
  if (BRASAS.raf) cancelAnimationFrame(BRASAS.raf);
  BRASAS.raf = 0;
  $('#brasas').classList.remove('on');
}
function iniciaFundo() {
  const elemento = $('#brBt'),
    modo = naForja() ? 'dnd' : modoDoSite(),
    cp = modo === 'cpr',
    sw = modo === 'sw5e';
  elemento.hidden = semAnimacao();
  const efeito = cp ? 'a chuva neon' : sw ? 'as estrelas' : 'as brasas animadas';
  elemento.textContent = (fundoLigado() ? 'Desligar ' : 'Ligar ') + efeito;
  /* cada modo tem o seu fundo animado: a chuva do Cyberpunk fica em 90-cyberpunk, o céu do SW5e em 95-sw5e */
  if (!sw && typeof ceuPara === 'function') ceuPara();
  if (sw) {
    paraFundo();
    if (typeof paraChuvaNeon === 'function') paraChuvaNeon();
    if (typeof iniciaCeu === 'function') iniciaCeu();
    return;
  }
  if (cp) {
    paraFundo();
    if (typeof iniciaChuvaNeon === 'function') iniciaChuvaNeon();
    return;
  }
  if (typeof paraChuvaNeon === 'function') paraChuvaNeon();
  if (!brasasPode()) {
    paraFundo();
    return;
  }
  const esc = brasasEscuro();
  if (!BRASAS.sp || BRASAS.esc !== esc) {
    BRASAS.sp = desenhosDasBrasas(esc);
    BRASAS.esc = esc;
  }
  brasasMede();
  const n = FUNDO_LEVE ? 16 : Math.round(Math.max(22, Math.min(76, (BRASAS.w * BRASAS.h) / 14000)));
  while (BRASAS.ps.length < n) BRASAS.ps.push(nasceBrasa({}, true));
  BRASAS.ps.length = n;
  BRASAS.n = n;
  BRASAS.i = brasasAlvo();
  $('#brasas').classList.add('on');
  if (!BRASAS.raf) {
    BRASAS.t = performance.now();
    BRASAS.raf = requestAnimationFrame(brasasPasso);
  }
}
addEventListener('resize', () => {
  if (BRASAS.raf) iniciaFundo();
});
document.addEventListener('visibilitychange', () => {
  if (view === 'inicio' || naForja()) iniciaFundo();
});
brasasCalmo.addEventListener('change', () => {
  if (view === 'inicio' || naForja()) iniciaFundo();
});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => {
  if (view === 'inicio' || naForja()) iniciaFundo();
});
