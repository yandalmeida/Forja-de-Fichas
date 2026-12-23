/* ---------- Talentos de 2024 que mexem no golpe: Atacante Selvagem, Esmagador, Perfurador, Retalhador ----------
   Entram no quadro de oportunidades de dano ao acertar (sitOpcoes, 10-nucleo/080), uma vez por turno cada,
   e são aplicados por sitAplica (talentoDeGolpeAplica). */

/* tipo de dano da arma: o da ficha ou, se faltar, o da tabela de armas (WP) */
function tipoDaArma(w) {
  const proprio = tiposDe(w.tipo || w.tipo2 || '')[0];
  if (proprio) return proprio;
  const base = semAc(String(baseArma(w) || w.nome || '')).toLowerCase();
  const linha = WP.find(x => semAc(x[0]).toLowerCase() === base);
  return linha ? linha[2] : '';
}
const TALENTOS_DE_GOLPE = [
  { id: 'selvagem', tal: ['atacante'], n: 'Atacante Selvagem', mot: 'uma vez por turno: rola o dano duas vezes e fica com o maior' },
  { id: 'esmagador', tal: ['esmagador'], tipo: 'concussão', n: 'Esmagador', mot: 'empurra o alvo 1,5 m (no crítico, ataques contra ele têm vantagem)' },
  { id: 'perfurador', tal: ['perfurador'], tipo: 'perfurante', n: 'Perfurador', mot: 'no crítico, um dado de dano a mais' },
  { id: 'retalhador', tal: ['retalhador'], tipo: 'cortante', n: 'Retalhador', mot: '−3 m de deslocamento do alvo (no crítico, desvantagem nos ataques dele)' }
];
function talentosDeGolpe(f, w, src) {
  if (f.sis === '2014') return [];
  const tipo = tipoDaArma(w);
  return TALENTOS_DE_GOLPE.filter(x => temTal(f, x.tal) && (!x.tipo || x.tipo === tipo) && sitModo(f, x.id) !== 'n' && !sitUsou(src, x.id)).map(x => ({
    id: x.id,
    n: x.n,
    tp: '',
    mot: x.mot,
    livre: true,
    modo: sitModo(f, x.id)
  }));
}
/* primeiro dado da expressão de dano ('1d8+3' → 'd8') */
const dadoDaArma = expr => (String(expr || '').match(/\d*d(\d+)/) || [])[1];

function talentoDeGolpeAplica(p, o, src) {
  if (src) sitMarca(src, o.id);
  const ate = src ? { src: src.id, n: 1, q: 'ini', anc: 'src' } : null;
  if (o.id === 'selvagem') p.selvagem = 1;
  if (o.id === 'perfurador' && p.crit && dadoDaArma(p.expr)) return '1d' + dadoDaArma(p.expr);
  if (o.id === 'esmagador' && src) {
    p.alvos.forEach(id => empurra(MP.toks.get(id), src.id, 1.5));
    if (p.crit) condPede(p.alvos.slice(), [], 'Esmagador', { ...ate, ac: 1 });
  }
  if (o.id === 'retalhador' && ate) {
    condPede(p.alvos.slice(), [], 'Retalhador', { ...ate, vp: -3 });
    if (p.crit) condPede(p.alvos.slice(), [], 'Retalhador: crítico', { ...ate, aa: -1 });
  }
  return '';
}
/* Atacante Selvagem: rola o dano duas vezes e fica com o maior (rola = a função de rolagem de act.dano) */
function melhorDeDuas(rola) {
  return critico => {
    const a = rola(critico);
    const b = rola(critico);
    const melhor = b.total > a.total ? b : a;
    return { ...melhor, det: melhor.det + ' · Atacante Selvagem: ' + a.total + ' ou ' + b.total };
  };
}
/* exported talentosDeGolpe, talentoDeGolpeAplica, melhorDeDuas */
