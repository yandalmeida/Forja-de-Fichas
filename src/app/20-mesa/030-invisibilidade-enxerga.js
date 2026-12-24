/* ---- invisibilidade: quem enxerga o quê ---- */
const invTok = t => !!(t && mpInfo(t).cond.includes('invisivel'));
const tokMeu = t => !!(t && (t.membro === usuarioLogado.id || (!t.membro && t.dono === usuarioLogado.id)));
function vinvDe(t) {
  const v = t && (t.dados || {}).vinv;
  return v && v.on ? v : null;
}
function podeVerInv(t) {
  if (!SESSAO || SESSAO.souMestre || tokMeu(t)) return true;
  const cel = mpCel(),
    m = +gradeDoMapa().m || 1.5;
  return [...MAPA.toks.values()].some(o => {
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
const planoN = p => PLANOS.find(x => x[0] === String(p).split('@')[0]) || PLANOS[0];
function meuPlano() {
  const t =
    (TV && [...MAPA.toks.values()].find(t => t.membro)) ||
    [...MAPA.toks.values()].find(t => t.membro === usuarioLogado.id) ||
    [...MAPA.toks.values()].find(t => tokMeu(t));
  return t ? planoDe(t) : 'material';
}
function planoVis(t) {
  const p = plB(t);
  if (!SESSAO || SESSAO.souMestre) return p === 'material' ? 1 : 2;
  const [eu, ea = ''] = meuPlano().split('@');
  if (tokMeu(t)) return p === eu ? 1 : 2;
  if (andDe(t) !== (TV ? MAPA.and || '' : ea)) return 0;
  if (p === eu) return 1;
  if (eu === 'etereo' && p === 'material') return 2;
  if (p === 'etereo' && eu === 'material' && vinvAlcance(t)) return 2;
  return 0;
}
function vinvAlcance(t) {
  const cel = mpCel(),
    m = +gradeDoMapa().m || 1.5;
  return [...MAPA.toks.values()].some(o => {
    if (!tokMeu(o)) return false;
    const v = vinvDe(o);
    if (!v) return false;
    if (!+v.r) return true;
    return (Math.hypot(o.x - t.x, o.y - t.y) / cel) * m <= +v.r + 0.01;
  });
}
/* ---- auras (paladino, Guardiões Espirituais…) ---- */
function auraDef(t) {
  const L = [];
  try {
    auraFontes(t).forEach(s => {
      const de = ' de ' + mpInfo(s).nome,
        f = mpInfo(s).f;
      auraDados(s).forEach(a => {
        if (a && a.on !== false && a.res && auraPerto(s, t, a.r))
          L.push({ tp: a.tp === 'imu' ? 'imu' : 'res', t: tiposDe(a.res), n: a.n + (s.id === t.id ? '' : de), on: true });
      });
      if (!f || s.id === t.id || (s.dados || {}).auraAutoOff) return;
      feitosDe(f).forEach(x => {
        const tx = String(x.t || '');
        if (/^Tempestade Protetora$/i.test(x.n)) {
          if ((f.dmgX || {}).furia && auraPerto(s, t, 3)) {
            const T = [
              ...new Set(
                defFicha(f)
                  .filter(z => /^Alma da Tempestade/i.test(z.n) && z.tp === 'res')
                  .flatMap(z => z.t)
              )
            ];
            if (T.length) L.push({ tp: 'res', t: T, n: x.n + de, on: true });
          }
          return;
        }
        if (!AURA_TX.test(tx) || !/resist|imun/i.test(tx) || !auraPerto(s, t, auraRaio(x))) return;
        defTexto(tx)
          .filter(z => !z.sit && !z.esc && z.t.length)
          .forEach(z => L.push({ ...z, n: x.n + de, on: true }));
      });
    });
  } catch (e) {}
  return L;
}
const AURA_TX = /\b(na|dentro da) aura\b|aliados (na aura|a até|a \d|num raio)/i,
  AURA_COND = { amedrontado: /^Aura de Coragem|^Aura de Proteção e Coragem/i, enfeiticado: /^Aura de Devoção/i };
function auraMinha() {
  const t = aoeMeuTok();
  return t ? auraSvBonus(t) : { v: 0, n: '' };
}
/* ---- efeitos animados de magias e ataques ---- */
const EFEITOS_VISUAIS = { L: [], raf: 0 };
function efeitosVisuaisLigados() {
  try {
    if (localStorage.fxOff === '1') return false;
    if (localStorage.fxOff === '0') return true;
    return !matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    return true;
  }
}
function fxAtaque(alvos, tipo, mag) {
  const src = (MAPA.atkTok && MAPA.toks.get(MAPA.atkTok)) || (!SESSAO.souMestre ? aoeMeuTok() : null);
  const cel = mpCel();
  alvos.forEach(t => {
    if (!t) return;
    const longe = src && Math.hypot(src.x - t.x, src.y - t.y) > cel * 1.6;
    if (mag && src) fxPlay({ k: 'proj', a: { x: src.x, y: src.y }, b: { x: t.x, y: t.y }, c: fxCores(tipo) });
    else if (longe) fxPlay({ k: 'proj', a: { x: src.x, y: src.y }, b: { x: t.x, y: t.y }, c: 'fis', seta: 1 });
    else fxPlay({ k: 'slash', x: t.x, y: t.y, c: 'fis' });
  });
}
function planoAtk() {
  const a = MAPA.atkTok && MAPA.toks.get(MAPA.atkTok);
  if (a) return planoDe(a);
  if (SESSAO && !SESSAO.souMestre) return meuPlano();
  return null;
}
