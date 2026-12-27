/* ---- virada de turno (roda no app do mestre) ---- */
/* quem joga nesta vez; a montaria vem depois de quem a leva */
const tokensDaEntrada = e =>
  e && e.dados ? [...MAPA.toks.values()].filter(t => entradaTemToken(e, t)).sort((a, b) => entradaPropria(e, b) - entradaPropria(e, a)) : [];
let ultimaConcentracao = null;
function concentracaoMudou(ficha) {
  if (!SESSAO || !ficha || ehCpr(ficha)) return;
  const m = minhaFicha();
  if (!m || m.id !== ficha.id) return;
  const k = ficha.id + '|' + (ficha.conc || '');
  if (ultimaConcentracao === k) return;
  ultimaConcentracao = k;
  [60, 1700].forEach(ms =>
    setTimeout(() => {
      if (SESSAO) {
        cuidaDaMinhaConcentracao();
        zonaVigia();
      }
    }, ms)
  );
}
const ladoBase = t => (t.dados || {}).lado || (t.membro || (t.dono && SESSAO.mestre && t.dono !== SESSAO.mestre) ? 'ali' : 'ini');
/* combate só entre jogadores = cada um por si. O mestre pode forçar ou desligar (cfg.pvp) */
const pvpPelosLados = () => {
  const T = entradasDaIniciativa().flatMap(tokensDaEntrada);
  return T.length > 1 && T.every(t => ladoBase(t) === 'ali');
};
function pvpLigado() {
  const c = configDoCombate().pvp;
  if (c !== undefined) return !!c;
  const I = objetoDaIniciativa();
  if (!I || !I.dados) return false;
  return I.dados.pvp !== undefined ? !!I.dados.pvp : !!(SESSAO.souMestre && I.dados.on && pvpPelosLados());
}
const ladoDe = token => {
  const l = (token.dados || {}).lado;
  if (l === 'solo' || (!l && ladoBase(token) === 'ali' && pvpLigado())) return 'solo:' + (token.membro || token.dono || token.id);
  return l || ladoBase(token);
};
const opostos = (a, b) => {
  const x = ladoDe(a),
    y = ladoDe(b);
  return x !== y && x !== 'neu' && y !== 'neu';
};
const ARMADURA_ALCANCE = /^(alabarda|glaive|chicote|pique|lança de montaria)/i;
function temArmaDeAlcance(t) {
  const info = infoDoToken(t);
  if (info.f) {
    const longa = (info.f.armas || []).some(w => w.flag !== 'r' && ((w.props || []).includes('alcance') || ARMADURA_ALCANCE.test(w.base || w.nome || '')));
    return oportunidadeDoGuerreiro(t, info.f, longa ? 3 : 1.5); // 40-ficha/236
  }
  if (info.mon)
    return Math.max(
      1.5,
      ...(info.mon.ac || [])
        .filter(x => ataqueDoMonstro({ ...monstroVazio(), ...info.mon }, x) != null)
        .map(x => {
          const m = String(x.al || x.t || '').match(/alcance (\d+(?:,\d+)?)/i);
          return m ? +m[1].replace(',', '.') : 0;
        })
    );
  return 1.5;
}
const jogoDePes = f => !!f && (f.classes || []).some(x => x.c === 'ladino' && /espadachim/.test(x.sk || '') && +x.n >= 3);
/* quem ganha ataque de oportunidade se t for de (x0,y0) até (x1,y1) */
const armaHaste = (w, ficha) => {
  if (!w || w.flag === 'r' || w.ativa === false) return false;
  const n = armaBase(w) || w.nome || '',
    p = w.props || [];
  return (
    /^(bord[ãa]o|lan[çc]a$|alabarda|glaive|pique)/i.test(n) ||
    (ficha.sis !== '2014' && (/^lan[çc]a de montaria/i.test(n) || (p.includes('pesada') && p.includes('alcance'))))
  );
};
const usosDoToken = t => ((t && t.dados) || {}).mu || {};
const tokenDoMonstro = id => (SESSAO && MAPA.toks && String(id || '').startsWith('tk_') ? MAPA.toks.get(String(id).slice(3)) || null : null);
function usosDoMonstro(x) {
  const n = String((x && x.n) || ''),
    r = n.match(/recarga (\d)/i),
    d = n.match(/(\d+)\s*\/\s*dia/i);
  return { rec: r ? +r[1] : 0, dia: d ? +d[1] : /recarrega após/i.test(n) ? 1 : 0 };
}
function monstroSelo(criacao, g, i) {
  const t = tokenDoMonstro(criacao.id);
  if (!t || !podeMexerNoToken(t)) return '';
  const x = (criacao[g] || [])[i],
    usos = usosDoMonstro(x),
    k = g + '.' + i,
    M = usosDoToken(t),
    b = (tx, on) => `<button class="chip${on ? ' on' : ''}" data-a="monrec" data-id="${esc(t.id)}" data-v="${k}" title="Toque para mudar">${tx}</button> `;
  if (usos.rec) return (M.rec || {})[k] ? b('⏳ recarrega com ' + usos.rec + (usos.rec < 6 ? '+' : '')) : b('✓ pronta', 1);
  if (usos.dia && !(g === 'tr' && !/lend[áa]ria/i.test(x.n))) {
    const us = /resist[êe]ncia lend/i.test(x.n) ? +M.rl || 0 : +(M.dia || {})[k] || 0;
    return b(usos.dia - us + '/' + usos.dia + ' restantes', us < usos.dia);
  }
  return '';
}
/* começo do turno da criatura: recarrega e devolve as ações lendárias */
