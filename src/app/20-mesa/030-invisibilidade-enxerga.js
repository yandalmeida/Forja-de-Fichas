/* ---- invisibilidade: quem enxerga o quê ---- */
const invTok = t => !!(t && mpInfo(t).cond.includes('invisivel'));
const tokMeu = t => !!(t && (t.membro === SBuser.id || (!t.membro && t.dono === SBuser.id)));
function vinvDe(t) {
  const v = t && (t.dados || {}).vinv;
  return v && v.on ? v : null;
}
function podeVerInv(t) {
  if (!SES || SES.souMestre || tokMeu(t)) return true;
  const cel = mpCel(),
    m = +mpG().m || 1.5;
  return [...MP.toks.values()].some(o => {
    if (!tokMeu(o)) return false;
    const v = vinvDe(o);
    if (!v) return false;
    if (!+v.r) return true;
    return (Math.hypot(o.x - t.x, o.y - t.y) / cel) * m <= +v.r + 0.01;
  });
}
const tokVisto = t => !invTok(t) || podeVerInv(t);
const nomeVisto = t => (t ? (tokVisto(t) && planoVis(t) ? mpInfo(t).nome : 'Criatura não vista') : '?');
/* ---- planos de existência ---- */
const PLANOS = [
  ['material', 'Plano Material', '🌍'],
  ['etereo', 'Plano Etéreo', '👻'],
  ['feerico', 'Agrestia das Fadas', '🧚'],
  ['sombrio', 'Pendor das Sombras', '🌑'],
  ['astral', 'Plano Astral', '✨']
];
/* ---- andares: cada um é um objeto "andar" (nome, névoa; a imagem fica na coluna grande). '' = térreo, que é o mapa da sessão.
   Token e objeto guardam em dados.and o andar em que estão. Todos dividem o mesmo tamanho e a mesma grade. ---- */
const andDe = t => (t && t.dados && t.dados.and) || '',
  AND_T = ['des', 'nota', 'area', 'muro', 'luz', 'tp', 'gat'],
  ANDI = new Map();
/* uma área que anda com alguém está no andar dessa pessoa */
const planoDe = t => plB(t) + (andDe(t) ? '@' + andDe(t) : ''),
  plB = t => (t && t.dados && t.dados.plano) || 'material';
function meuPlano() {
  const t =
    (TV && [...MP.toks.values()].find(t => t.membro)) || [...MP.toks.values()].find(t => t.membro === SBuser.id) || [...MP.toks.values()].find(t => tokMeu(t));
  return t ? planoDe(t) : 'material';
}
function planoVis(t) {
  const p = plB(t);
  if (!SES || SES.souMestre) return p === 'material' ? 1 : 2;
  const [eu, ea = ''] = meuPlano().split('@');
  if (tokMeu(t)) return p === eu ? 1 : 2;
  if (andDe(t) !== (TV ? MP.and || '' : ea)) return 0;
  if (p === eu) return 1;
  if (eu === 'etereo' && p === 'material') return 2;
  if (p === 'etereo' && eu === 'material' && vinvAlcance(t)) return 2;
  return 0;
}
function vinvAlcance(t) {
  const cel = mpCel(),
    m = +mpG().m || 1.5;
  return [...MP.toks.values()].some(o => {
    if (!tokMeu(o)) return false;
    const v = vinvDe(o);
    if (!v) return false;
    if (!+v.r) return true;
    return (Math.hypot(o.x - t.x, o.y - t.y) / cel) * m <= +v.r + 0.01;
  });
}
/* ---- auras (paladino, Guardiões Espirituais…) ---- */
const FX = { L: [], raf: 0 };
