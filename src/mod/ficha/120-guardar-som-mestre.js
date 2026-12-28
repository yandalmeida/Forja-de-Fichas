const comMarcaNoTipo = (tipo, fl) => (tipo && !/;/.test(tipo) ? tipo + ';' + fl : tipo);
/* lista de monstro ou token: "fogo; concussão e cortante não mágicos" */
const defesaLista = (tx, tipo, n) =>
  String(tx || '')
    .split(/[;.]/)
    .filter(x => x.trim() && !/empunhad/i.test(x))
    .map(x => ({
      tp: tipo,
      t: tiposDe(/dano de magias/i.test(x) ? 'todo dano' : x),
      sp: /dano de magias/i.test(x),
      nm: /n[ãa]o[- ]m[áa]gic/i.test(x),
      n,
      on: true
    }))
    .filter(x => x.t.length);
function defesasDoToken(token) {
  const info = infoDoToken(token),
    dados = (token && token.dados) || {};
  let defesas = token && token.x != null ? auraDefesa(token) : [];
  if (info.f) defesas.push(...defesasDaFicha(info.f).filter(x => x.on));
  else if (info.mon) ['res', 'imu', 'vul'].forEach(k => defesas.push(...defesaLista(info.mon[k], k, '')));
  ['res', 'imu', 'vul'].forEach(k => defesas.push(...defesaLista(dados[k], k, '')));
  efeitosDoToken(token).forEach(e => {
    ['res', 'imu', 'vul'].forEach(k => {
      if (e[k]) defesas.push(...defesaLista(e[k], k, e.n)); // "não mágico" e "dano de magias" também valem nos efeitos
    });
  });
  // Ruína Elemental (mod/ficha/219) e Marca da Vingança (mod/ficha/232): perde a resistência ao tipo; com semimu, a imunidade também
  efeitosDoToken(token)
    .filter(e => e.semres)
    .forEach(({ semres, semimu }) => {
      const perde = defesa => defesa.tp === 'res' || (semimu && defesa.tp === 'imu');
      defesas = defesas.map(defesa => (perde(defesa) ? { ...defesa, t: defesa.t.filter(t => t !== semres) } : defesa));
    });
  if (info.cond.includes('petrificado')) {
    defesas.push({ tp: 'res', t: TIPOS_DE_DANO, n: 'Petrificado', on: true });
    if (regraDe(token) === '2014') defesas.push({ tp: 'imu', t: ['veneno'], n: 'Petrificado', on: true });
  }
  return auraDeEquidadeTira(token, defesas); // mod/ficha/240
}
/* dano depois das defesas: {v, txt, m}. Cada tipo é calculado em separado; resistência e vulnerabilidade não acumulam com elas mesmas */
function danoDepoisDasDefesas(L, tipo, dano) {
  const doDano = leTipoDeDano(tipo),
    S = doDano.p.reduce((a, x) => a + x[1], 0) || 1,
    texto = [];
  let falta = dano,
    out = 0;
  const bate = (x, n) => x.t.includes(n) && !(x.nm && doDano.m) && !(x.sp && !doDano.s);
  doDano.p.forEach(([tipoDoDano, p], i) => {
    const a = i === doDano.p.length - 1 ? falta : Math.min(falta, Math.round((dano * p) / S));
    falta -= a;
    const g = k => L.find(x => x.tp === k && bate(x, tipoDoDano)),
      de = x => (x && x.n ? ' (' + x.n + ')' : ''),
      ig = doDano.ig.includes('*') || doDano.ig.includes(tipoDoDano),
      im0 = g('imu'),
      furaImune = ig && im0 && (doDano.ig.includes('imu') || doDano.ig.includes('imu2')),
      im = furaImune ? null : im0,
      re0 = g('res'),
      re = furaImune && !doDano.ig.includes('imu') ? im0 : ig ? null : re0, // imu2: a imunidade vale como resistência
      vu = g('vul');
    if (ig && (re0 || furaImune) && !im) texto.push((doDano.p.length > 1 ? tipoDoDano + ': ' : '') + (furaImune ? 'ignora imunidade' : 'ignora resistência'));
    let reducao = a;
    if (im) {
      reducao = 0;
      texto.push((doDano.p.length > 1 ? tipoDoDano + ': ' : '') + 'imune' + de(im));
    } else {
      if (re) {
        reducao = Math.floor(reducao / 2);
        texto.push((doDano.p.length > 1 ? tipoDoDano + ': ' : '') + 'resistência' + de(re));
      }
      if (vu) {
        reducao *= 2;
        texto.push((doDano.p.length > 1 ? tipoDoDano + ': ' : '') + 'vulnerável' + de(vu));
      }
    }
    out += reducao;
  });
  return { v: out, txt: texto.join(' · '), mudou: out !== dano || texto.length > 0 };
}
/* Mestre em Armadura Pesada: só dano físico, vestindo armadura pesada */
function redPesada(ficha, contas, tipo) {
  const a = ARMADURAS[ficha.armadura];
  if (!a || a[2] !== 'p') return 0;
  const q = leTipoDeDano(tipo);
  if (!q.p.length || !q.p.every(x => DANOS_FISICOS.includes(x[0]))) return 0;
  if (temTalento(ficha, ['mestrepesada'])) return contas.pb;
  return temTalento(ficha, ['mestrepesada14']) && !q.m ? 3 : 0;
}
const MAGIA_DEFESC = { 'proteção contra energia': ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'] };
const PASSAGEM_CAOS = ['ácido', 'frio', 'fogo', 'energia', 'elétrico', 'veneno', 'psíquico', 'trovejante'];
function tipoPergunta(magiaDoLivro) {
  if (!magiaDoLivro) return null;
  const O_ = magiaOp(magiaDoLivro);
  if (O_) return Object.keys(O_.op);
  const n = magiaDoLivro.n.toLowerCase();
  if (MAGIA_DEFESC[n]) return MAGIA_DEFESC[n];
  if (magiaDoLivro.dado && /escolhid/i.test(magiaDoLivro.tipo || '')) {
    const L = tiposDe(magiaDoLivro.res);
    return L.length > 1 ? L : ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante', 'veneno', 'radiante', 'necrótico', 'psíquico'];
  }
  return null;
}
