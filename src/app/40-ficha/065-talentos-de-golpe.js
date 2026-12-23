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
  { id: 'retalhador', tal: ['retalhador'], tipo: 'cortante', n: 'Retalhador', mot: '−3 m de deslocamento do alvo (no crítico, desvantagem nos ataques dele)' },
  // Mestre de Escudo: com escudo, corpo a corpo; o alvo faz FOR ou cai / é empurrado 1,5 m (uma das duas por turno)
  { id: 'escudo', tal: ['escudo'], escudo: true, n: 'Mestre de Escudo: derrubar', mot: 'FOR ou cai' },
  { id: 'escudoemp', tal: ['escudo'], escudo: true, n: 'Mestre de Escudo: empurrar', mot: 'FOR ou é empurrado 1,5 m' }
];
function talentosDeGolpe(f, w, src) {
  if (f.sis === '2014') return [];
  const tipo = tipoDaArma(w);
  const comEscudo = !!f.escudo && w.flag !== 'r';
  const usouEscudo = sitUsou(src, 'escudo') || sitUsou(src, 'escudoemp');
  const vale = x => (!x.tipo || x.tipo === tipo) && (!x.escudo || (comEscudo && !usouEscudo));
  return TALENTOS_DE_GOLPE.filter(x => temTal(f, x.tal) && vale(x) && sitModo(f, x.id) !== 'n' && !sitUsou(src, x.id)).map(x => ({
    id: x.id,
    n: x.n,
    tp: '',
    mot: x.mot,
    livre: !x.escudo,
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
  if ((o.id === 'escudo' || o.id === 'escudoemp') && src) {
    const f = F();
    const c = f ? calc(f) : null;
    const cd = c ? 8 + c.m.for + c.pb : 10;
    const empurrar = o.id === 'escudoemp';
    setTimeout(
      () =>
        svPedir({
          alvos: p.alvos.slice(),
          at: 'for',
          cd,
          nome: 'Mestre de Escudo',
          cond: empurrar ? [] : ['caido'],
          src: src.id,
          ef: empurrar ? { src: src.id, emp: 1, mt: 1.5 } : null
        }),
      500
    );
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
/* Combate com Armas Grandes (estilo de 2024): em arma de duas mãos ou versátil, 1 e 2 nos dados da arma contam como 3 */
const ARMAS_DUAS_MAOS = ['alabarda', 'espada grande', 'glaive', 'machado grande', 'malho', 'pique', 'lanca de montaria'];
const ARMAS_VERSATEIS = ['bordao', 'lanca', 'tridente', 'espada longa', 'machado de batalha', 'martelo de guerra'];
function minimoDaArma(f, w) {
  if (f.sis === '2014' || !temTal(f, ['armasduas']) || w.flag === 'r') return 0;
  const base = semAc(String(baseArma(w) || w.nome || '')).toLowerCase();
  const props = (w.props || []).map(x => semAc(String(x)).toLowerCase());
  const grande = ARMAS_DUAS_MAOS.includes(base) || ARMAS_VERSATEIS.includes(base) || props.some(x => /duas maos|versatil/.test(x));
  return grande ? 3 : 0;
}
/* exported talentosDeGolpe, talentoDeGolpeAplica, melhorDeDuas, minimoDaArma */
