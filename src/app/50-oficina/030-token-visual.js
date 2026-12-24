/* Aparência dos tokens: anel, cor, estágios de vida e tamanho no mapa (usado também pela mesa e pelo Cyberpunk) */
const ANEL_E = [
    ['solido', 'Liso'],
    ['duplo', 'Duplo'],
    ['grad', 'Degradê'],
    ['conico', 'Prisma'],
    ['tracejado', 'Tracejado'],
    ['gira', 'Girando'],
    ['dourado', 'Dourado'],
    ['prata', 'Prateado'],
    ['sem', 'Sem anel']
  ],
  GROSSURAS_DO_ANEL = [
    ['fino', 'Fino'],
    ['normal', 'Normal'],
    ['grosso', 'Grosso']
  ],
  ANEL_G = [
    ['', 'Nenhum'],
    ['brilho', 'Brilho'],
    ['pulsa', 'Pulsante']
  ];
const corSegura = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
function anelClasse(a) {
  a = a || {};
  return [a.e && a.e !== 'solido' ? 'an-' + a.e : '', a.w && a.w !== 'normal' ? 'an-' + a.w : '', a.g ? 'an-' + a.g : ''].filter(Boolean).join(' ');
}
function anelVariaveis(cor, a) {
  a = a || {};
  const c = corSegura(cor, '#b3263a');
  return `background:${c};--a:${c};--b:${corSegura(a.c2, '#f5c542')}`;
}
function tokenPvEstilo(f, c) {
  const L = ((f && f.tokPv) || []).filter(x => x.img && +x.pct > 0).sort((a, b) => +a.pct - +b.pct);
  if (!L.length) return null;
  try {
    c = c || (ehCpr(f) ? cpCalcula(f) : calcula(f));
  } catch (e) {
    return null;
  }
  const p = (Math.max(0, +f.pv.atual || 0) / Math.max(1, +c.pv || 1)) * 100;
  return L.find(x => p <= +x.pct) || null;
}
function tokenPreviaHTML(f, px, img) {
  const cor = corDoAnel(f) || corDoTema(f) || '#b3263a',
    im = img !== undefined ? img : f.tokImg || f.foto;
  return (
    `<span class="tkprev" style="width:${px}px;height:${px}px"><span class="tkr ${anelClasse(f.tokAnel)}" style="${anelVariaveis(cor, f.tokAnel)}">` +
    (`<span class="tki" style="` +
      (im
        ? `background-image:url('${imagemSegura(im)}')${im === f.foto ? fotoAntecedenteEstilo(f) : ''}`
        : `background:${esc(cor)};font-size:${Math.round(px / 3)}px`) +
      `">` +
      (im
        ? ''
        : esc(
            String(f.nome || '?')
              .trim()
              .split(/\s+/)
              .map(w => w[0] || '')
              .join('')
              .slice(0, 2)
              .toUpperCase()
          )) +
      `</span>`) +
    `</span></span>`
  );
}
const tamanhoDoToken = f => {
  if (f && +f.tokTam) return +f.tokTam;
  const sp = f && especieDe(f);
  return (sp && TAMTOK[sp.tam]) || 1;
};
