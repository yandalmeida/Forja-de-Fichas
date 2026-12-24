function brasasSopro(n) {
  if (!BRASAS.raf) return;
  const d = $('#d20wrap').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = nasceBrasa({}, false);
    p.x = d.left + d.width * (0.2 + Math.random() * 0.6);
    p.y = d.top + d.height * (0.45 + Math.random() * 0.5);
    p.v = 70 + Math.random() * 150;
    p.a = 12 + Math.random() * 26;
    p.d = 1 + Math.random() * 1.6;
    p.so = 1;
    BRASAS.ps.push(p);
  }
}
