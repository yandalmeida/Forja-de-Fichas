/* ---- invisibilidade: quem enxerga o quê ---- */
const tokenInvisivel = t => !!(t && infoDoToken(t).cond.includes('invisivel'));
const tokenEhMeu = t => !!(t && (t.membro === usuarioLogado.id || (!t.membro && t.dono === usuarioLogado.id)));
function visaoDoInvisivel(t) {
  const v = t && (t.dados || {}).vinv;
  return v && v.on ? v : null;
}
function podeVerInvocacao(token) {
  if (!SESSAO || SESSAO.souMestre || tokenEhMeu(token)) return true;
  const cel = tamanhoDaCelula(),
    m = +gradeDoMapa().m || 1.5;
  return [...MAPA.toks.values()].some(o => {
    if (!tokenEhMeu(o)) return false;
    const v = visaoDoInvisivel(o);
    if (!v) return false;
    if (!+v.r) return true;
    return (Math.hypot(o.x - token.x, o.y - token.y) / cel) * m <= +v.r + 0.01;
  });
}
const tokenVisivel = t => !tokenInvisivel(t) || podeVerInvocacao(t);
const nomeVisto = t => (t ? (tokenVisivel(t) && planoVisivel(t) ? infoDoToken(t).nome : 'Criatura não vista') : '?');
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
const andarDe = t => (t && t.dados && t.dados.and) || '',
  TIPOS_POR_ANDAR = ['des', 'nota', 'area', 'muro', 'luz', 'tp', 'gat'],
  andarNoDesfazer = new Map();
/* uma área que anda com alguém está no andar dessa pessoa */
const planoDe = t => planoBase(t) + (andarDe(t) ? '@' + andarDe(t) : ''),
  planoBase = t => (t && t.dados && t.dados.plano) || 'material';
const nomeDoPlano = p => PLANOS.find(x => x[0] === String(p).split('@')[0]) || PLANOS[0];
function meuPlano() {
  const token =
    (TV && [...MAPA.toks.values()].find(t => t.membro)) ||
    [...MAPA.toks.values()].find(t => t.membro === usuarioLogado.id) ||
    [...MAPA.toks.values()].find(t => tokenEhMeu(t));
  return token ? planoDe(token) : 'material';
}
function planoVisivel(token) {
  const p = planoBase(token);
  if (!SESSAO || SESSAO.souMestre) return p === 'material' ? 1 : 2;
  const [eu, ea = ''] = meuPlano().split('@');
  if (tokenEhMeu(token)) return p === eu ? 1 : 2;
  if (andarDe(token) !== (TV ? MAPA.and || '' : ea)) return 0;
  if (p === eu) return 1;
  if (eu === 'etereo' && p === 'material') return 2;
  if (p === 'etereo' && eu === 'material' && alcanceDaVisao(token)) return 2;
  return 0;
}
function alcanceDaVisao(token) {
  const cel = tamanhoDaCelula(),
    m = +gradeDoMapa().m || 1.5;
  return [...MAPA.toks.values()].some(o => {
    if (!tokenEhMeu(o)) return false;
    const v = visaoDoInvisivel(o);
    if (!v) return false;
    if (!+v.r) return true;
    return (Math.hypot(o.x - token.x, o.y - token.y) / cel) * m <= +v.r + 0.01;
  });
}
/* ---- auras (paladino, Guardiões Espirituais…) ---- */
function auraDefesa(token) {
  const lista = [];
  try {
    auraFontes(token).forEach(fonte => {
      const de = ' de ' + infoDoToken(fonte).nome,
        ficha = infoDoToken(fonte).f;
      auraDados(fonte).forEach(a => {
        if (a && a.on !== false && a.res && auraPerto(fonte, token, a.r))
          lista.push({ tp: a.tp === 'imu' ? 'imu' : 'res', t: tiposDe(a.res), n: a.n + (fonte.id === token.id ? '' : de), on: true });
      });
      if (!ficha || fonte.id === token.id || (fonte.dados || {}).auraAutoOff) return;
      opcoesDeFeitico(ficha).forEach(opcao => {
        const texto = String(opcao.t || '');
        if (/^Tempestade Protetora$/i.test(opcao.n)) {
          if ((ficha.dmgX || {}).furia && auraPerto(fonte, token, 3)) {
            const T = [
              ...new Set(
                defesasDaFicha(ficha)
                  .filter(z => /^Alma da Tempestade/i.test(z.n) && z.tp === 'res')
                  .flatMap(z => z.t)
              )
            ];
            if (T.length) lista.push({ tp: 'res', t: T, n: opcao.n + de, on: true });
          }
          return;
        }
        if (!AURA_TX.test(texto) || !/resist|imun/i.test(texto) || !auraPerto(fonte, token, raioDaAura(opcao))) return;
        defesasNoTexto(texto)
          .filter(z => !z.sit && !z.esc && z.t.length)
          .forEach(z => lista.push({ ...z, n: opcao.n + de, on: true }));
      });
    });
  } catch (e) {}
  return lista;
}
const AURA_TX = /\b(na|dentro da) aura\b|aliados (na aura|a até|a \d|num raio)/i,
  AURAS_CONTRA_CONDICAO = { amedrontado: /^Aura de Coragem|^Aura de Proteção e Coragem/i, enfeiticado: /^Aura de Devoção/i };
function auraMinha() {
  const t = meuTokenNaCena();
  return t ? auraSalvaguardaBonus(t) : { v: 0, n: '' };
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
  const src = (MAPA.atkTok && MAPA.toks.get(MAPA.atkTok)) || (!SESSAO.souMestre ? meuTokenNaCena() : null);
  const cel = tamanhoDaCelula();
  alvos.forEach(alvo => {
    if (!alvo) return;
    const longe = src && Math.hypot(src.x - alvo.x, src.y - alvo.y) > cel * 1.6;
    if (mag && src) mostraEfeitoVisual({ k: 'proj', a: { x: src.x, y: src.y }, b: { x: alvo.x, y: alvo.y }, c: coresDoEfeito(tipo) });
    else if (longe) mostraEfeitoVisual({ k: 'proj', a: { x: src.x, y: src.y }, b: { x: alvo.x, y: alvo.y }, c: 'fis', seta: 1 });
    else mostraEfeitoVisual({ k: 'slash', x: alvo.x, y: alvo.y, c: 'fis' });
  });
}
function planoAtaque() {
  const a = MAPA.atkTok && MAPA.toks.get(MAPA.atkTok);
  if (a) return planoDe(a);
  if (SESSAO && !SESSAO.souMestre) return meuPlano();
  return null;
}
