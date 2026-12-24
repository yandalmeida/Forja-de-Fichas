/* ================= D20_DA_TELA: UM TOQUE ROLA =================
   Icosaedro de verdade girando em 3D e projetado em traço; para sempre na face da frente, igual ao desenho parado.
   1 gela a tela e apaga as brasas, 20 atiça o fogo. É brincadeira: não entra no histórico nem na mesa. */
const D20_DA_TELA = { raf: 0, g: null };
function d20Geometria() {
  if (D20_DA_TELA.g) return D20_DA_TELA.g;
  const V = [],
    an = (r, z, A_) => A_.forEach(a => V.push([r * Math.cos((a * Math.FOLHA_DO_PDF) / 180), -r * Math.sin((a * Math.FOLHA_DO_PDF) / 180), z]));
  an(0.607, 0.795, [90, 210, 330]);
  an(0.982, 0.188, [30, 150, 270]);
  an(0.982, -0.188, [90, 210, 330]);
  an(0.607, -0.795, [30, 150, 270]);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    viz = (i, j) => d(V[i], V[j]) < 1.2,
    E_ = [],
    Fc = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      if (viz(i, j)) {
        E_.push([i, j, []]);
        for (let k = j + 1; k < 12; k++) if (viz(i, k) && viz(j, k)) Fc.push([i, j, k]);
      }
  E_.forEach(e =>
    Fc.forEach((f, n) => {
      if (f.includes(e[0]) && f.includes(e[1])) e[2].push(n);
    })
  );
  return (D20_DA_TELA.g = { V, E: E_, F: Fc });
}
function d20Traco(ax, ay, az) {
  const G = d20Geometria(),
    [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
  const P = G.V.map(([x, y, z]) => {
      let a = y * cx - z * sx,
        b = y * sx + z * cx,
        c = x * cy + b * sy;
      b = -x * sy + b * cy;
      return [c * cz - a * sz, c * sz + a * cz, b];
    }),
    fr = G.F.map(f => f.reduce((s, i) => s + P[i][2], 0) > 0),
    q = i => (100 + P[i][0] * 91.6).toFixed(1) + ' ' + (100 + P[i][1] * 91.6).toFixed(1);
  let fora = '',
    dentro = '';
  G.E.forEach(([i, j, f]) => {
    const n = fr[f[0]] + fr[f[1]];
    if (n === 1) fora += 'M' + q(i) + 'L' + q(j);
    else if (n === 2) dentro += 'M' + q(i) + 'L' + q(j);
  });
  return [fora, dentro];
}
function d20Geada() {
  const L = [];
  [
    [100, 10, 90],
    [177.9, 55, 30],
    [177.9, 145, -30],
    [100, 190, -90],
    [22.1, 145, -150],
    [22.1, 55, 150]
  ].forEach(([x, y, a], n) => {
    const p = (r, g, x0 = x, y0 = y) => [x0 + r * Math.cos((g * Math.FOLHA_DO_PDF) / 180), y0 - r * Math.sin((g * Math.FOLHA_DO_PDF) / 180)],
      t = 13 + (n % 3) * 4,
      f = q => q.map(v => v.toFixed(1)).join(' ');
    L.push('M' + x + ' ' + y + 'L' + f(p(t, a)));
    [0.45, 0.72].forEach(k =>
      [-58, 58].forEach(g => {
        const b = p(t * k, a);
        L.push('M' + f(b) + 'L' + f(p(t * 0.36, a + g, ...b)));
      })
    );
  });
  return L.map(q => `<path class="d20geada" pathLength="1" d="${q}"/>`).join('');
}
function d20Fim(n) {
  D20_DA_TELA.raf = 0;
  $('#d20gira').innerHTML = '';
  $('#d20est').style.display = '';
  const t = $('#d20n');
  t.textContent = n;
  t.style.opacity = '';
  const k = n === 20 ? 'fogo' : n === 1 ? 'gelo' : '';
  D20_DA_TELA.n = n;
  if (k) document.body.dataset.d20 = k;
  else delete document.body.dataset.d20;
  $('#d20gelo').innerHTML = k === 'gelo' ? d20Geada() : '';
  $('#d20fala').textContent = 'Saiu ' + n + (k === 'fogo' ? '. A forja se acende!' : k === 'gelo' ? '. A forja congelou.' : '');
  if (k === 'fogo') brasasSopro(34);
}
function d20Rola(n) {
  if (D20_DA_TELA.raf) return;
  n = n || sorteiaFace(20);
  $('#hero').classList.remove('entrada');
  $('#d20gelo').innerHTML = '';
  delete document.body.dataset.d20;
  if (semAnimacao()) {
    d20Fim(n);
    return;
  }
  const G = $('#d20gira'),
    t = $('#d20n'),
    s = () => (Math.random() < 0.5 ? -1 : 1),
    A_ = [s() * 2, s() * 3, s()].map(v => v * Math.FOLHA_DO_PDF * 2),
    D = 1700,
    t0 = performance.now();
  let visto = 0;
  $('#d20est').style.display = 'none';
  G.innerHTML = '<path class="l1"/><path class="l2"/>';
  const [a, b] = G.children;
  const passo = T => {
    const q = Math.min(1, (T - t0) / D);
    if (q >= 1) {
      d20Fim(n);
      return;
    }
    D20_DA_TELA.raf = requestAnimationFrame(passo);
    const r = Math.pow(1 - q, 2.6),
      [x, y] = d20Traco(A_[0] * r, A_[1] * r, A_[2] * r);
    a.setAttribute('d', x);
    b.setAttribute('d', y);
    const p = q < 0.62 ? Math.sin((q / 0.62) * Math.FOLHA_DO_PDF) * 26 : Math.sin(((q - 0.62) / 0.38) * Math.FOLHA_DO_PDF) * 6;
    G.setAttribute('transform', `translate(0 ${(-p).toFixed(1)})`);
    /* o número só aparece quando o dado já está quase parado; até lá passa por outros valores */
    t.style.opacity = q < 0.5 ? 0 : (q - 0.5) * 1.4;
    if (q >= 0.5 && q < 0.88 && T - visto > 90) {
      visto = T;
      t.textContent = 1 + Math.floor(Math.random() * 20);
    } else if (q >= 0.88) t.textContent = n;
  };
  D20_DA_TELA.raf = requestAnimationFrame(passo);
}
