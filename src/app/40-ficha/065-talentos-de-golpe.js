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
  { id: 'escudo', tal: ['escudo'], escudo: true, grupo: 'escudo', n: 'Mestre de Escudo: derrubar', mot: 'FOR ou cai' },
  { id: 'escudoemp', tal: ['escudo'], escudo: true, grupo: 'escudo', n: 'Mestre de Escudo: empurrar', mot: 'FOR ou é empurrado 1,5 m' },
  // Investida: depois de andar 3 m em linha reta (a pessoa confirma), +1d8 ou empurrar 3 m
  { id: 'investida', tal: ['investida'], corpo: true, grupo: 'investida', n: 'Investida: +1d8', mot: 'se andou 3 m em linha reta até o alvo' },
  { id: 'investidaemp', tal: ['investida'], corpo: true, grupo: 'investida', n: 'Investida: empurrar 3 m', mot: 'se andou 3 m em linha reta até o alvo' }
];
function talentosDeGolpe(f, w, src) {
  if (f.sis === '2014') return [];
  const tipo = tipoDaArma(w);
  const corpo = w.flag !== 'r';
  // opções do mesmo grupo (as duas do Mestre de Escudo, as duas da Investida) valem uma vez por turno, juntas
  const usou = x => sitUsou(src, x.id) || (!!x.grupo && TALENTOS_DE_GOLPE.some(y => y.grupo === x.grupo && sitUsou(src, y.id)));
  const vale = x => (!x.tipo || x.tipo === tipo) && (!x.escudo || (f.escudo && corpo)) && (!x.corpo || corpo);
  return TALENTOS_DE_GOLPE.filter(x => temTal(f, x.tal) && vale(x) && sitModo(f, x.id) !== 'n' && !usou(x)).map(x => ({
    id: x.id,
    n: x.n,
    tp: '',
    mot: x.mot,
    livre: !x.grupo,
    modo: sitModo(f, x.id)
  }));
}
/* primeiro dado da expressão de dano ('1d8+3' → 'd8') */
const dadoDaArma = expr => (String(expr || '').match(/\d*d(\d+)/) || [])[1];

function talentoDeGolpeAplica(p, o, src) {
  if (src) sitMarca(src, o.id);
  const ate = src ? { src: src.id, n: 1, q: 'ini', anc: 'src' } : null;
  if (o.id === 'selvagem') p.selvagem = 1;
  if (o.id === 'investida') return '1d8';
  if (o.id === 'investidaemp' && src) p.alvos.forEach(id => empurra(MP.toks.get(id), src.id, 3));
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
/* Líder Inspirador (2024): ao terminar um descanso, até 6 aliados a até 9 m (você incluído) ganham PV temporários
   iguais ao nível + o maior entre SAB e CAR (o atributo que o talento aumenta) */
function liderInspirador() {
  const f = F();
  if (!f || f.sis === '2014' || !temTal(f, ['lider'])) return;
  const c = calc(f);
  const valor = c.lvl + Math.max(c.m.sab, c.m.car);
  const eu = SES ? tokDaFicha() : null;
  if (!eu) {
    tempGanha(f, valor, 'Líder Inspirador');
    save(f);
    return;
  }
  const aliados = [...MP.toks.values()]
    .filter(t => t.id === eu.id || (!opostos(t, eu) && ladoDe(t) !== 'neu' && tokMetros(eu, t) <= 9.01 && tokDePe(t)))
    .sort((a, b) => (a.id === eu.id ? -1 : b.id === eu.id ? 1 : tokMetros(eu, a) - tokMetros(eu, b)))
    .slice(0, 6);
  aliados.forEach(t => danoDe(eu.id, t.id, valor, 'temp', 'Líder Inspirador', true));
  sesAvisoTxt('✨ Líder Inspirador: ' + valor + ' PV temporários para ' + aliados.length + ' aliado(s).');
}
/* exported liderInspirador, talentosDeGolpe, talentoDeGolpeAplica, melhorDeDuas, minimoDaArma */
