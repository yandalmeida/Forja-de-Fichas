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
  a = Object.fromEntries(Object.entries(a || {}).filter(([, v]) => /^[\w-]{0,20}$/.test(v))); // pode vir de outra pessoa da mesa
  return [a.e && a.e !== 'solido' ? 'an-' + a.e : '', a.w && a.w !== 'normal' ? 'an-' + a.w : '', a.g ? 'an-' + a.g : ''].filter(Boolean).join(' ');
}
function anelVariaveis(cor, a) {
  a = a || {};
  const c = corSegura(cor, '#b3263a');
  return `background:${c};--a:${c};--b:${corSegura(a.c2, '#f5c542')}`;
}
function tokenPvEstilo(ficha, c) {
  const lista = ((ficha && ficha.tokPv) || []).filter(x => x.img && +x.pct > 0).sort((a, b) => +a.pct - +b.pct);
  if (!lista.length) return null;
  try {
    c = c || (ehCpr(ficha) ? cpCalcula(ficha) : calcula(ficha));
  } catch (e) {
    return null;
  }
  const p = (Math.max(0, +ficha.pv.atual || 0) / Math.max(1, +c.pv || 1)) * 100;
  return lista.find(x => p <= +x.pct) || null;
}
function tokenPreviaHTML(ficha, px, img) {
  const cor = corDoAnel(ficha) || corDoTema(ficha) || '#b3263a',
    im = img !== undefined ? img : ficha.tokImg || ficha.foto;
  return (
    `<span class="tkprev" style="width:${px}px;height:${px}px">` +
    `<span class="tkr ${anelClasse(ficha.tokAnel)}" style="${anelVariaveis(cor, ficha.tokAnel)}"><span class="tki" style="` +
    (im
      ? `background-image:url('${imagemSegura(im)}')${im === ficha.foto ? fotoAntecedenteEstilo(ficha) : ''}`
      : `background:${esc(cor)};font-size:${Math.round(px / 3)}px`) +
    `">` +
    (im
      ? ''
      : esc(
          String(ficha.nome || '?')
            .trim()
            .split(/\s+/)
            .map(w => w[0] || '')
            .join('')
            .slice(0, 2)
            .toUpperCase()
        )) +
    `</span></span></span>`
  );
}
const tamanhoDoToken = f => {
  if (f && +f.tokTam) return +f.tokTam;
  const sp = f && especieDe(f);
  return (sp && TAMTOK[sp.tam]) || 1;
};
