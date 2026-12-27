/* ---------- Talentos de 2024 que mexem no golpe: Atacante Selvagem, Esmagador, Perfurador, Retalhador ----------
   Entram no quadro de oportunidades de dano ao acertar (situacaoOpcoes, 10-nucleo/080), uma vez por turno cada,
   e são aplicados por situacaoAplica (talentoDeGolpeAplica). */

/* tipo de dano da arma: o da ficha ou, se faltar, o da tabela de armas (ARMAS_DND) */
function tipoDaArma(nome) {
  const proprio = tiposDe(nome.tipo || nome.tipo2 || '')[0];
  if (proprio) return proprio;
  const base = tiraAcentos(String(armaBase(nome) || nome.nome || '')).toLowerCase();
  const linha = ARMAS_DND.find(x => tiraAcentos(x[0]).toLowerCase() === base);
  return linha ? linha[2] : '';
}
const TALENTOS_DE_GOLPE = [
  { id: 'selvagem', tal: ['atacante'], n: 'Atacante Selvagem', mot: 'uma vez por turno: rola o dano duas vezes e fica com o maior' },
  // 2014 (v14): só arma corpo a corpo; as outras entradas são só de 2024
  {
    id: 'selvagem14',
    tal: ['selvagem14'],
    corpo: true,
    v14: true,
    n: 'Atacante Selvagem',
    mot: 'uma vez por turno: rola o dano duas vezes e fica com o maior'
  },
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
function talentosDeGolpe(ficha, nome, src) {
  const v14 = ficha.sis === '2014';
  const tipo = tipoDaArma(nome);
  const corpo = nome.flag !== 'r';
  // opções do mesmo grupo (as duas do Mestre de Escudo, as duas da Investida) valem uma vez por turno, juntas
  const usou = x => situacaoUsou(src, x.id) || (!!x.grupo && TALENTOS_DE_GOLPE.some(y => y.grupo === x.grupo && situacaoUsou(src, y.id)));
  const vale = x => !!x.v14 === v14 && (!x.tipo || x.tipo === tipo) && (!x.escudo || (ficha.escudo && corpo)) && (!x.corpo || corpo);
  return TALENTOS_DE_GOLPE.filter(x => temTalento(ficha, x.tal) && vale(x) && modoDaOportunidade(ficha, x.id) !== 'n' && !usou(x)).map(x => ({
    id: x.id,
    n: x.n,
    tp: '',
    mot: x.mot,
    livre: !x.grupo,
    modo: modoDaOportunidade(ficha, x.id)
  }));
}
/* primeiro dado da expressão de dano ('1d8+3' → 'd8') */
const dadoDaArma = expr => (String(expr || '').match(/\d*d(\d+)/) || [])[1];

function talentoDeGolpeAplica(pendente, opcao, src) {
  if (src) situacaoMarca(src, opcao.id);
  const ate = src ? { src: src.id, n: 1, q: 'ini', anc: 'src' } : null;
  if (opcao.id === 'selvagem' || opcao.id === 'selvagem14') pendente.selvagem = 1;
  if (opcao.id === 'investida') return '1d8';
  if (opcao.id === 'investidaemp' && src) pendente.alvos.forEach(id => empurra(MAPA.toks.get(id), src.id, 3));
  if (opcao.id === 'perfurador' && pendente.crit && dadoDaArma(pendente.expr)) return '1d' + dadoDaArma(pendente.expr);
  if (opcao.id === 'esmagador' && src) {
    pendente.alvos.forEach(id => empurra(MAPA.toks.get(id), src.id, 1.5));
    if (pendente.crit) pedeCondicoes(pendente.alvos.slice(), [], 'Esmagador', { ...ate, ac: 1 });
  }
  if (opcao.id === 'retalhador' && ate) {
    pedeCondicoes(pendente.alvos.slice(), [], 'Retalhador', { ...ate, vp: -3 });
    if (pendente.crit) pedeCondicoes(pendente.alvos.slice(), [], 'Retalhador: crítico', { ...ate, aa: -1 });
  }
  if ((opcao.id === 'escudo' || opcao.id === 'escudoemp') && src) {
    const f = fichaAberta();
    const c = f ? calcula(f) : null;
    const cd = c ? 8 + c.m.for + c.pb : 10;
    const empurrar = opcao.id === 'escudoemp';
    setTimeout(
      () =>
        pedeSalvaguarda({
          alvos: pendente.alvos.slice(),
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
function minimoDaArma(f, nome) {
  if (typeof lancaComUmaMao === 'function' && lancaComUmaMao(f, nome)) return 0; // montado, a Lança de montaria é de uma mão (20-mesa/020)
  // 2014: o estilo de luta Combate com Armas Grandes (escolha 'grandes') rerrola 1 e 2 uma vez: devolve -2 (sorteiaComPiso, 090-dados)
  const estilo2014 = f.sis === '2014' && Object.values(f.esc || {}).some(lista => Array.isArray(lista) && lista.includes('grandes'));
  if (estilo2014 && nome.flag !== 'r') return armaGrandeOuVersatil(nome) ? -2 : 0;
  if (temTalento(f, ['wg_punhos']) && nome.corpo !== false && punhoOuArmaLeve(nome)) return 2; // Punhos da Fúria (World of Warcraft): 1 vira 2
  if (f.sis === '2014' || !temTalento(f, ['armasduas']) || nome.flag === 'r') return 0;
  return armaGrandeOuVersatil(nome) ? 3 : 0;
}
const punhoOuArmaLeve = arma => /desarmado/i.test(arma.nome || '') || (arma.props || []).includes('leve') || ARMAS_LEVES.includes(armaBase(arma));
function armaGrandeOuVersatil(nome) {
  const base = tiraAcentos(String(armaBase(nome) || nome.nome || '')).toLowerCase();
  const props = (nome.props || []).map(x => tiraAcentos(String(x)).toLowerCase());
  const grande = ARMAS_DUAS_MAOS.includes(base) || ARMAS_VERSATEIS.includes(base) || props.some(x => /duas maos|versatil/.test(x));
  return grande;
}
/* Líder Inspirador (2024): ao terminar um descanso, até 6 aliados a até 9 m (você incluído) ganham PV temporários
   iguais ao nível + o maior entre SAB e CAR (o atributo que o talento aumenta) */
