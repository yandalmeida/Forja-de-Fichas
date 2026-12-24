/* ================= D20 que acompanha o cursor ================= */
(function () {
  const elemento = $('#d20wrap'),
    dado = $('#d20big'),
    hero = $('#hero');
  if (!elemento || !dado) return;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  setTimeout(() => {
    hero.classList.remove('entrada');
    document.querySelectorAll('#lista>*').forEach(e => e.style.removeProperty('--i'));
  }, 2200);
  if (calmo) return;
  let texto = 0,
    ty = 0,
    x = 0,
    y = 0,
    raf = 0;
  const MAX = 14;
  const passo = () => {
    x += (texto - x) * 0.08;
    y += (ty - y) * 0.08;
    dado.style.transform = `rotateX(${(-y * MAX).toFixed(2)}deg) rotateY(${(x * MAX).toFixed(2)}deg)`;
    if (Math.abs(texto - x) > 0.001 || Math.abs(ty - y) > 0.001) raf = requestAnimationFrame(passo);
    else raf = 0;
  };
  const alvo = (cx, cy) => {
    if (view !== 'inicio') return;
    const r = dado.getBoundingClientRect();
    if (!r.width) return;
    const ox = r.left + r.width / 2,
      oy = r.top + r.height / 2;
    texto = Math.max(-1, Math.min(1, (cx - ox) / (innerWidth / 2)));
    ty = Math.max(-1, Math.min(1, (cy - oy) / (innerHeight / 2)));
    if (!raf) raf = requestAnimationFrame(passo);
  };
  dado.classList.add('pronto');
  addEventListener('pointermove', e => alvo(e.clientX, e.clientY), { passive: true });
  document.addEventListener('pointerleave', () => {
    texto = 0;
    ty = 0;
    if (!raf) raf = requestAnimationFrame(passo);
  });
})();
