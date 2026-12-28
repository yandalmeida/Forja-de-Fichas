/* ================= DADOS DE REGRAS (D&D 2024) ================= */
const ATRIBUTOS = ['for', 'des', 'con', 'int', 'sab', 'car'];
const SIGLA_DO_ATRIBUTO = { for: 'FOR', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };
const NOME_DO_ATRIBUTO = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };
const PERICIAS = [
  ['acro', 'Acrobacia', 'des'],
  ['ades', 'Adestrar Animais', 'sab'],
  ['arca', 'Arcanismo', 'int'],
  ['atle', 'Atletismo', 'for'],
  ['atua', 'Atuação', 'car'],
  ['enga', 'Enganação', 'car'],
  ['furt', 'Furtividade', 'des'],
  ['hist', 'História', 'int'],
  ['inti', 'Intimidação', 'car'],
  ['intu', 'Intuição', 'sab'],
  ['inve', 'Investigação', 'int'],
  ['medi', 'Medicina', 'sab'],
  ['natu', 'Natureza', 'int'],
  ['perc', 'Percepção', 'sab'],
  ['pers', 'Persuasão', 'car'],
  ['pres', 'Prestidigitação', 'des'],
  ['reli', 'Religião', 'int'],
  ['sobr', 'Sobrevivência', 'sab']
];
const NOME_DA_PERICIA = Object.fromEntries(PERICIAS.map(s => [s[0], s[1]]));
const TODAS_AS_PERICIAS = PERICIAS.map(s => s[0]);
const CLASSES = {
  barbaro: { n: 'Bárbaro', d: 12, sv: ['for', 'con'], k: 2, sk: ['ades', 'atle', 'inti', 'natu', 'perc', 'sobr'] },
  bardo: { n: 'Bardo', d: 8, sv: ['des', 'car'], k: 3, sk: TODAS_AS_PERICIAS, cast: 'full', ca: 'car' },
  bruxo: { n: 'Bruxo', d: 8, sv: ['sab', 'car'], k: 2, sk: ['arca', 'enga', 'hist', 'inti', 'inve', 'natu', 'reli'], cast: 'pact', ca: 'car' },
  clerigo: { n: 'Clérigo', d: 8, sv: ['sab', 'car'], k: 2, sk: ['hist', 'intu', 'medi', 'pers', 'reli'], cast: 'full', ca: 'sab' },
  druida: { n: 'Druida', d: 8, sv: ['int', 'sab'], k: 2, sk: ['arca', 'ades', 'intu', 'medi', 'natu', 'perc', 'reli', 'sobr'], cast: 'full', ca: 'sab' },
  feiticeiro: { n: 'Feiticeiro', d: 6, sv: ['con', 'car'], k: 2, sk: ['arca', 'enga', 'intu', 'inti', 'pers', 'reli'], cast: 'full', ca: 'car' },
  guerreiro: { n: 'Guerreiro', d: 10, sv: ['for', 'con'], k: 2, sk: ['acro', 'ades', 'atle', 'hist', 'intu', 'inti', 'pers', 'perc', 'sobr'] },
  ladino: { n: 'Ladino', d: 8, sv: ['des', 'int'], k: 4, sk: ['acro', 'atle', 'enga', 'intu', 'inti', 'inve', 'perc', 'pers', 'pres', 'furt'] },
  mago: { n: 'Mago', d: 6, sv: ['int', 'sab'], k: 2, sk: ['arca', 'hist', 'intu', 'inve', 'medi', 'natu', 'reli'], cast: 'full', ca: 'int' },
  monge: { n: 'Monge', d: 8, sv: ['for', 'des'], k: 2, sk: ['acro', 'atle', 'hist', 'intu', 'reli', 'furt'] },
  paladino: { n: 'Paladino', d: 10, sv: ['sab', 'car'], k: 2, sk: ['atle', 'intu', 'inti', 'medi', 'pers', 'reli'], cast: 'half', ca: 'car' },
  patrulheiro: {
    n: 'Patrulheiro',
    d: 10,
    sv: ['for', 'des'],
    k: 3,
    sk: ['ades', 'atle', 'intu', 'inve', 'natu', 'perc', 'furt', 'sobr'],
    cast: 'half',
    ca: 'sab'
  }
};
const ESPECIES = {
  aasimar: { n: 'Aasimar', m: 9 },
  anao: { n: 'Anão', m: 9, pv: 1, nota: '+1 PV por nível (Robustez Anã)' },
  draconato: { n: 'Draconato', m: 9 },
  elfo: { n: 'Elfo', m: 9, ex: { k: 1, of: ['intu', 'perc', 'sobr'] }, nota: '1 perícia entre Intuição, Percepção ou Sobrevivência' },
  gnomo: { n: 'Gnomo', m: 9 },
  golias: { n: 'Golias', m: 10.5 },
  halfling: { n: 'Halfling', m: 9 },
  humano: { n: 'Humano', m: 9, ex: { k: 1, of: null }, nota: '1 perícia à escolha (Habilidoso)' },
  orc: { n: 'Orc', m: 9 },
  tiefling: { n: 'Tiefling', m: 9 }
};
const ANTECEDENTES = {
  acolito: { n: 'Acólito', a: ['int', 'sab', 'car'], sk: ['intu', 'reli'], t: 'Iniciado em Magia (Clérigo)' },
  andarilho: { n: 'Andarilho', a: ['des', 'sab', 'car'], sk: ['intu', 'furt'], t: 'Sortudo' },
  artesao: { n: 'Artesão', a: ['for', 'des', 'int'], sk: ['inve', 'pers'], t: 'Artífice' },
  artista: { n: 'Artista', a: ['for', 'des', 'car'], sk: ['acro', 'atua'], t: 'Músico' },
  charlatao: { n: 'Charlatão', a: ['des', 'con', 'car'], sk: ['enga', 'pres'], t: 'Habilidoso' },
  criminoso: { n: 'Criminoso', a: ['des', 'con', 'int'], sk: ['pres', 'furt'], t: 'Alerta' },
  eremita: { n: 'Eremita', a: ['con', 'sab', 'car'], sk: ['medi', 'reli'], t: 'Curandeiro' },
  escriba: { n: 'Escriba', a: ['des', 'int', 'sab'], sk: ['inve', 'perc'], t: 'Habilidoso' },
  fazendeiro: { n: 'Fazendeiro', a: ['for', 'con', 'sab'], sk: ['ades', 'natu'], t: 'Vigoroso' },
  guarda: { n: 'Guarda', a: ['for', 'int', 'sab'], sk: ['atle', 'perc'], t: 'Alerta' },
  guia: { n: 'Guia', a: ['des', 'con', 'sab'], sk: ['furt', 'sobr'], t: 'Iniciado em Magia (Druida)' },
  marinheiro: { n: 'Marinheiro', a: ['for', 'des', 'sab'], sk: ['acro', 'perc'], t: 'Brigão de Taverna' },
  mercador: { n: 'Mercador', a: ['con', 'int', 'car'], sk: ['ades', 'pers'], t: 'Sortudo' },
  nobre: { n: 'Nobre', a: ['for', 'int', 'car'], sk: ['hist', 'pers'], t: 'Habilidoso' },
  sabio: { n: 'Sábio', a: ['con', 'int', 'sab'], sk: ['arca', 'hist'], t: 'Iniciado em Magia (Mago)' },
  soldado: { n: 'Soldado', a: ['for', 'des', 'con'], sk: ['atle', 'inti'], t: 'Atacante Selvagem' }
};
const ARMADURAS = {
  nenhuma: ['Sem armadura', 10, 'n'],
  acolchoada: ['Acolchoada', 11, 'l'],
  couro: ['Couro', 11, 'l'],
  couro_batido: ['Couro batido', 12, 'l'],
  traje_pirata: ['Traje Pirata', 12, 'l'],
  gibao: ['Gibão de peles', 12, 'm'],
  camisao: ['Camisão de malha', 13, 'm'],
  brunea: ['Brunea', 14, 'm'],
  peitoral: ['Peitoral', 14, 'm'],
  meia: ['Meia-armadura', 15, 'm'],
  aneis: ['Cota de anéis', 14, 'p'],
  malha: ['Cota de malha', 16, 'p'],
  talas: ['Cota de talas', 17, 'p'],
  placas: ['Placas', 18, 'p']
};
// [nome, dado, tipo de dano, flag: f=acuidade r=distância ''=corpo a corpo]
const ARMAS_DND = [
  ['Adaga', '1d4', 'perfurante', 'f'],
  ['Azagaia', '1d6', 'perfurante', ''],
  ['Bordão', '1d6', 'concussão', ''],
  ['Clava', '1d4', 'concussão', ''],
  ['Foice curta', '1d4', 'cortante', ''],
  ['Lança', '1d6', 'perfurante', ''],
  ['Maça', '1d6', 'concussão', ''],
  ['Machadinha', '1d6', 'cortante', ''],
  ['Martelo leve', '1d4', 'concussão', ''],
  ['Dardo', '1d4', 'perfurante', 'f'],
  ['Besta leve', '1d8', 'perfurante', 'r'],
  ['Arco curto', '1d6', 'perfurante', 'r'],
  ['Funda', '1d4', 'concussão', 'r'],
  ['Alabarda', '1d10', 'cortante', ''],
  ['Chicote', '1d4', 'cortante', 'f'],
  ['Cimitarra', '1d6', 'cortante', 'f'],
  ['Espada curta', '1d6', 'perfurante', 'f'],
  ['Espada longa', '1d8', 'cortante', ''],
  ['Espada grande', '2d6', 'cortante', ''],
  ['Glaive', '1d10', 'cortante', ''],
  ['Machado de batalha', '1d8', 'cortante', ''],
  ['Machado grande', '1d12', 'cortante', ''],
  ['Malho', '2d6', 'concussão', ''],
  ['Mangual', '1d8', 'concussão', ''],
  ['Martelo de guerra', '1d8', 'concussão', ''],
  ['Maça estrela', '1d8', 'perfurante', ''],
  ['Picareta de guerra', '1d8', 'perfurante', ''],
  ['Rapieira', '1d8', 'perfurante', 'f'],
  ['Tridente', '1d8', 'perfurante', ''],
  ['Arco longo', '1d8', 'perfurante', 'r'],
  ['Besta de mão', '1d6', 'perfurante', 'r'],
  ['Besta pesada', '1d10', 'perfurante', 'r'],
  ['Clava grande', '1d8', 'concussão', ''],
  ['Pique', '1d10', 'perfurante', ''],
  ['Lança de montaria', '1d10', 'perfurante', ''],
  ['Zarabatana', '1', 'perfurante', 'r'],
  ['Mosquete', '1d12', 'perfurante', 'r'],
  ['Pistola', '1d10', 'perfurante', 'r'],
  ['Rede', '0', '', 'r'] // sem dano: prende o alvo (redeExtra, 40-ficha/170-itens)
];
/* propriedades de cada arma básica, para usar como modelo */
/* dado diferente nas regras de 2014 */
const danoBaseDaArma = (x, sis) => (sis === '2014' && { Tridente: '1d6', 'Lança de montaria': '1d12' }[x[0]]) || x[1];
const PROPRIEDADES_EM_PORTUGUES = {
  Adaga: 'acuidade leve arremesso',
  Azagaia: 'arremesso',
  Bordão: 'versatil',
  Clava: 'leve',
  'Clava grande': 'duas',
  'Foice curta': 'leve',
  Lança: 'arremesso versatil',
  Machadinha: 'leve arremesso',
  'Martelo leve': 'leve arremesso',
  Dardo: 'acuidade arremesso',
  'Besta leve': 'municao recarga duas',
  'Arco curto': 'municao duas',
  Funda: 'municao',
  Alabarda: 'pesada alcance duas',
  Chicote: 'acuidade alcance',
  Cimitarra: 'acuidade leve',
  'Espada curta': 'acuidade leve',
  'Espada longa': 'versatil',
  'Espada grande': 'pesada duas',
  Glaive: 'pesada alcance duas',
  'Machado de batalha': 'versatil',
  'Machado grande': 'pesada duas',
  Malho: 'pesada duas',
  'Martelo de guerra': 'versatil',
  'Picareta de guerra': 'versatil',
  Rapieira: 'acuidade',
  Tridente: 'arremesso versatil',
  'Arco longo': 'municao pesada duas',
  'Besta de mão': 'municao leve recarga',
  'Besta pesada': 'municao pesada recarga duas',
  'Lança de montaria': 'pesada alcance duas',
  Pique: 'pesada alcance duas',
  Zarabatana: 'municao recarga',
  Mosquete: 'municao recarga duas',
  Pistola: 'municao recarga',
  Rede: 'arremesso'
};
const propriedadesDaArma = n =>
  String(PROPRIEDADES_EM_PORTUGUES[n] || '')
    .split(' ')
    .filter(k => PROPRIEDADES_DA_ARMA.some(p => p[0] === k));
const armaOpcoes = sel =>
  `<option value="">Nenhuma</option>` +
  ARMAS_DND.slice()
    .sort((a, b) => a[0].localeCompare(b[0], 'pt'))
    .map(x => `<option value="${x[0]}"${sel === x[0] ? ' selected' : ''}>${x[0]} (${x[1]} ${x[2]})</option>`)
    .join('');
/* ---- munição ligada à arma ----
   w.mun: undefined = ainda não escolheu · '' = não contar · id do item. item.mid = id, item.unp = unidades por pacote, item.mg = gastas */
const FOGO = ['Mosquete', 'Pistola'];
/* no SW5e, toda arma de disparo aceita ligar munição: cartuchos, células e virotes especiais, e os lançadores (mod/ficha/224) */
const usaMunicao = w =>
  !!w &&
  ((w.swk && w.flag === 'r') || (w.props || []).includes('municao') || (!(w.props || []).length && propriedadesDaArma(armaBase(w) || '').includes('municao')));
const itemDeMunicao = (f, w) => (w && w.mun ? (f.itens || []).find(x => x.mid === w.mun) || null : null);
const municaoBonus = (f, w) => {
  const x = itemDeMunicao(f, w),
    m = x && String(x.n).match(/\+(\d)\b/);
  return m ? +m[1] : 0;
};
function municaoPode(ficha, arma, go, quantos = 1) {
  if (!arma.mun) return true;
  const x = itemDeMunicao(ficha, arma);
  if (!x || (+x.q || 0) >= quantos || COMBATE.semMun) return true;
  const i = ficha.armas.indexOf(arma),
    trava = SESSAO && !SESSAO.souMestre && tokenDaFichaAberta() && economiaLigada(tokenDaFichaAberta()) && limiteDeAcoesLigado();
  COMBATE.munGo = go;
  abreJanela(
    `<h3>Sem munição</h3><p><b>${esc(arma.nome)}</b> usa <b>${esc(x.n)}</b>, e ` +
      (+x.q > 0 ? `este disparo gasta ${quantos}: só ${+x.q > 1 ? 'restam' : 'resta'} ${+x.q}.</p>` : `não sobrou nenhuma.</p>`) +
      `<div style="display:grid;gap:8px">` +
      `<button class="btn pri" data-a="munlig" data-v="${i}">Repor ou trocar a munição</button>` +
      (trava ? '' : '<button class="btn" data-a="munsem">Atacar mesmo assim</button>') +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
  return false;
}
function municaoGasta(ficha, w, quantos = 1) {
  if (!w.mun || (soLeitura && ficha.id === ID_SO_LEITURA)) return;
  const x = itemDeMunicao(ficha, w);
  if (!x || !((+x.q || 0) > 0)) return;
  const gastas = Math.min(+x.q, quantos);
  x.q = +x.q - gastas;
  x.mg = (+x.mg || 0) + gastas;
  salvaFicha(ficha);
  const n = x.q;
  if (n <= 5) setTimeout(() => avisaNaMesa(n ? '🎯 ' + x.n + ': resta' + (n > 1 ? 'm ' : ' ') + n + '.' : '🎯 Acabou: ' + x.n + '.'), 500);
  if (view === 'ficha' || (typeof FICHA_RAPIDA !== 'undefined' && FICHA_RAPIDA.ab)) setTimeout(desenhaFicha, 0);
}
/* linha na lista de ataques */
const venenoNaArmaHTML = ({ veneno }) =>
  veneno ? `<small style="display:block">☠ ${esc(veneno.n)}: ${veneno.resta > 1 ? veneno.resta + ' acertos' : 'próximo acerto'}, CD ${veneno.cd}</small>` : '';
function municaoLinha(ficha, w, i) {
  if (!usaMunicao(w) && !w.mun) return '';
  const municao = itemDeMunicao(ficha, w),
    ro = soLeitura && ficha.id === ID_SO_LEITURA;
  if (!municao)
    return w.mun === '' || ro
      ? ''
      : `<span style="display:block;margin-top:4px"><button class="btn sm ghost" data-a="munlig" data-v="${i}">🎯 Ligar munição</button></span>`;
  const q = +municao.q || 0,
    rec = !w.swk && !FOGO.includes(armaBase(w)) && (+municao.mg || 0) > 1 ? Math.floor(municao.mg / 2) : 0;
  return (
    `<span class="munl"><span${q ? '' : ' style="color:var(--acc);font-weight:700"'}>🎯 ${esc(municao.n)}: <b>${q}</b></span>` +
    (ro
      ? ''
      : `<button class="x" data-a="munq" data-v="${esc(municao.mid)}" data-k="-1" aria-label="Tirar uma">−</button>` +
        `<button class="x" data-a="munq" data-v="${esc(municao.mid)}" data-k="1" aria-label="Somar uma">+</button>` +
        `<button class="x" data-a="munlig" data-v="${i}" aria-label="Mudar a munição" title="Mudar a munição">✎</button>` +
        (rec
          ? `<button class="btn sm ghost" data-a="munrec" data-v="${esc(municao.mid)}"` +
            ` title="Depois do combate, dá para recuperar metade do que foi disparado">↩ Recuperar ${rec}</button>`
          : '')) +
    `</span>`
  );
}
function armaInfoHTML(nome, ficha) {
  if (!nome) return 'Escolha uma arma básica para copiar dano, propriedades, alcance, proficiência e maestria.';
  const M = PROFS.MPROP[PROFS.MAEST[nome]],
    p = [
      ...((ARMAS_DND.find(x => x[0] === nome) || [])[3] === 'f' ? ['Acuidade'] : []),
      ...propriedadesDaArma(nome).map(k => (PROPRIEDADES_DA_ARMA.find(x => x[0] === k) || [undefined, k])[1])
    ],
    r = ALCANCE_D[nome] || ALCANCE_A[nome],
    tem = ficha && M && !!maestriaDaArma(ficha, nome, { nome: nome, base: nome });
  return [
    p.length ? '<b>Propriedades:</b> ' + esc(p.join(', ')) : '',
    r ? `<b>Alcance:</b> ${r.map(x => String(x).replace('.', ',')).join('/')} m` : '',
    M
      ? `<b>Maestria:</b> ${esc(M[0])} — ${esc(M[1])}` +
        (ficha
          ? ficha.sis === '2014'
            ? ' <span class="mute">(só na regra 2024)</span>'
            : tem
              ? ' <span style="color:var(--ok)">✓ você tem</span>'
              : ` <span class="mute">(vale se você tiver maestria com ${esc(nome)})</span>`
          : '')
      : ''
  ]
    .filter(Boolean)
    .join('<br>');
}
const FULL = [
  [],
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1]
];
const PB_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

/* suplementos: subclasses, espécies, magias e itens */
const LIVROS_DND = window.LIVROS;
Object.values(LIVROS_DND.PACKS_SUB).forEach(P => {
  carregaPacote(P);
  carregaPacote({ ...P, id: P.id + '14', nativo2024: true });
});
for (const k in LIVROS_DND.ESP) {
  const e = LIVROS_DND.ESP[k];
  if (!e.so14 && !ESPECIES[k]) ESPECIES[k] = { n: e.n, m: e.m, nota: e.nota, pk: e.pk };
  PHB_2014.RACAS[k] = { n: e.n, m: e.m, a: e.a14 || {}, esc: e.esc, sk: e.sk, nota: e.nota, pk: e.pk };
}
MAGIAS_DND.add(LIVROS_DND.MAG);
{
  const NOMES_DAS_OPCOES = {
    genasi_ar: ['10,5 m, resistência a elétrico, Toque Chocante, Queda Suave e Levitação', 'Respiração infinita e Levitação inata'],
    genasi_terra: ['Ignora terreno difícil no chão, Proteção de Lâminas e Passos sem Rastro', 'Ignora terreno difícil de pedra e Passos sem Rastro inato'],
    genasi_fogo: ['Visão no escuro, resistência a fogo e magias de fogo', 'Visão no escuro, resistência a fogo e Produzir Chamas inato'],
    genasi_agua: ['Resistência a ácido, natação 9 m e magias de água', 'Resistência a ácido, anfíbio, natação 9 m e Moldar Água'],
    githyanki: [
      'Resistência a psíquico, proficiências que trocam no descanso longo, Salto e Passo Nebuloso',
      'Armadura leve e média, espadas, Salto e Passo Nebuloso inatos'
    ],
    githzerai: [
      'Resistência a psíquico, disciplina mental, Escudo Arcano e Detectar Pensamentos',
      'Disciplina mental, Escudo Arcano e Detectar Pensamentos inatos'
    ],
    tritao: [
      'Natação 9 m, resistência a frio, Névoa Obscurecente, Lufada de Vento e Andar na Água',
      'Natação 9 m, resistência a frio, Névoa Obscurecente, Lufada de Vento e Muralha de Água'
    ]
  };
  for (const k in NOMES_DAS_OPCOES) {
    ESPECIES[k].nota = NOMES_DAS_OPCOES[k][0];
    PHB_2014.RACAS[k].nota = NOMES_DAS_OPCOES[k][1];
  }
  for (const [k, [de2014, de2024]] of Object.entries(LIVROS_DND.DUAS_VERSOES)) {
    Object.assign(PHB_2014.RACAS[k], de2014);
    if (de2024) Object.assign(ESPECIES[k], de2024);
  }
  ESPECIES.genasi_ar.m = 10.5;
  ['genasi_agua', 'tritao'].forEach(k => {
    ESPECIES[k].mov = { nado: 9 };
    PHB_2014.RACAS[k].mov = { nado: 9 };
  });
}
{
  const L5 = window.LIVROS5;
  for (const k in L5.ESP) {
    const e = L5.ESP[k];
    ESPECIES[k] = { n: e.n, m: e.m, nota: e.nota, pk: e.pk };
    PHB_2014.RACAS[k] = { n: e.n, m: e.m, a: e.a14 || {}, nota: e.nota, pk: e.pk };
  }
  for (const k in window.LIVROS7.TAL) {
    const t = window.LIVROS7.TAL[k];
    TALENTOS_E_ITENS.T[k] = { cat: 'geral', ...t };
    TALENTOS_E_ITENS.T[k + '_14'] = { cat: 'geral', ...t, pk: 'tb14' };
  }
  for (const k in L5.TAL) {
    const t = L5.TAL[k];
    TALENTOS_E_ITENS.T[k] = { ...t };
    TALENTOS_E_ITENS.T[k + '_14'] = { ...t, pk: t.pk + '14' };
  }
  carregaPacote({ id: 'ar', sub: L5.SUB });
  carregaPacote(window.LIVROS6);
  carregaPacote({ ...window.LIVROS6, id: 'na14', nativo2024: true });
  carregaPacote({ id: 'ar14', nativo2024: true, sub: L5.SUB });
  for (const k in L5.POC) TALENTOS_E_ITENS.I['m_pm_' + k] = { ...L5.POC[k], cat: 'Mágico', pk: 'pm', fx: null, cargas: 0 };
}
{
  const L2 = window.LIVROS2;
  const L3 = window.LIVROS3,
    CLS2 = {
      ...L2.CLASSES,
      ...L3.CLASSES,
      ...window.LIVROS4.CLASSES,
      ...window.LIVROS7.CLASSES,
      ...window.LIVROS8.CLASSES,
      ...window.EPICO.CLASSES,
      ...window.COZ.CLASSES,
      ...window.ACAD.CLASSES,
      ...window.ARTIF.CLASSES
    };
  for (const k in CLS2) {
    const classe = CLS2[k];
    CLASSES[k] = {
      n: classe.n,
      d: classe.d,
      sv: classe.sv,
      k: classe.k,
      sk: classe.sk,
      pk: classe.pk,
      tambem: classe.tambem, // outro livro que também traz a classe (Artífice: Forja do Artífice)
      cast: classe.cast,
      ca: classe.ca,
      listaMag: classe.listaMag,
      psi: classe.psi,
      manobras: classe.manobras,
      prest: classe.prest,
      max: classe.max
    };
    PHB_2014.SUBNV[k] = (window.SUBNV_X || {})[k] || 3;
    REGRAS_DND.FEAT[k] = classe.f;
    PHB_2014.FEAT[k] = classe.f;
    if (classe.sub) {
      carregaPacote({ id: classe.pk, nativo2024: true, sub: { [k]: classe.sub } });
      carregaPacote({ id: classe.pk + '14', nativo2024: true, sub: { [k]: classe.sub } });
    }
  }
  MAGIAS_DND.add(L3.MAG);
  L3.MAG.forEach(x => {
    const s = MAGIAS_DND.porNome[x[0].toLowerCase()];
    if (s) s.cl = ['ninja'];
  });
  [...window.ARTIF.LISTA, ...window.ARTIF.LISTA24].forEach(n => {
    const s = MAGIAS_DND.porNome[n.toLowerCase()];
    if (s && !s.cl.includes('artifice')) s.cl.push('artifice');
  });
  L3.XAMA.forEach(n => {
    const s = MAGIAS_DND.porNome[n.toLowerCase()];
    if (s && !s.cl.includes('xama')) s.cl.push('xama');
  });
  for (const k in L2.TAL) {
    const t = L2.TAL[k];
    TALENTOS_E_ITENS.T[k] = { ...t };
    if (t.pk === 'xge' || t.pk === 'vrgr') TALENTOS_E_ITENS.T[k + '_14'] = { ...t, pk: t.pk + '14' };
  }
}
{
  const conteudo = window.CONT,
    LETRA_DO_ATRIBUTO = { f: 'for', d: 'des', c: 'con', i: 'int', s: 'sab', r: 'car' },
    DG = window.TRACOS.draconato.esc.op,
    so = L => Object.fromEntries(L.map(k => [k, DG[k]])),
    TIPOS_DO_DRAGAO = {
      cromatico: so(['azul', 'branco', 'negro', 'verde', 'vermelho']),
      metalico: so(['bronze', 'cobre', 'latao', 'ouro', 'prata']),
      gema: conteudo.GEMAS
    };
  for (const id in conteudo.SUB) {
    const P = conteudo.SUB[id];
    if (P.v === '24') carregaPacote({ id, nativo2024: true, sub: P.sub });
    else {
      if (P.v === '*') carregaPacote({ id, sub: P.sub });
      carregaPacote({ id: P.v === '14' ? id : id + '14', nativo2024: true, sub: P.sub });
    }
  }
  const ancestralSoDoSopro = tipoFixo => ({
    lab: 'Ancestral dracônico',
    op: Object.fromEntries(
      Object.entries(window.TRACOS.draconato_14.esc.op).map(([cor, [nome, tipo]]) => {
        const sopro = tipoFixo === 1 ? tipo : tipoFixo;
        return [cor, [`${nome} (sopro: ${sopro})`, '', { tr: 'Ancestral Dracônico', tx: 'Define a área do sopro, de dano ' + sopro + '.', sopro }]];
      })
    )
  });
  for (const k in conteudo.RACAS) {
    const e = conteudo.RACAS[k],
      b = { n: e.n, m: e.m, nota: e.nota, pk: e.pk, mov: e.mov, ...(e.skF ? { skF: e.skF } : {}), ...(e.pv ? { pv: e.pv } : {}) };
    if (e.v !== '24') PHB_2014.RACAS[k] = { ...b, a: e.a || {}, esc: e.esc, sk: e.sk, ex: e.ex, talento: e.talento };
    // de24: o que a versão de 2024 (Mordenkainen Presents) muda; os traços antigos vão em t14
    if (e.v !== '14') ESPECIES[k] = { ...b, ex: e.ex || (e.sk ? { k: e.sk.length, of: e.sk } : undefined), ...e.de24 };
    window.TRACOS[k] = typeof e.t.esc === 'string' ? { ...e.t, esc: { lab: 'Ancestral dracônico', op: TIPOS_DO_DRAGAO[e.t.esc] } } : e.t;
    if (e.t14) window.TRACOS[k + '_14'] = e.t14; // traços de 2014 diferentes dos de 2024
    // draconatos sem a resistência do ancestral (Wildemount, Revenant): ele define só o sopro. ancestral14 = 1 ou o tipo de dano fixo
    if (e.t.ancestral14) window.TRACOS[k].esc = ancestralSoDoSopro(e.t.ancestral14);
  }
  for (const k in conteudo.TAL) {
    const [n, cat, pk, a, r, x] = conteudo.TAL[k],
      t = { n, cat, pk, r, ...(a ? { a: a === '*' ? 'todos' : [...a].map(q => LETRA_DO_ATRIBUTO[q]) } : {}), ...x };
    TALENTOS_E_ITENS.T[k] = t;
    if (!PACOTES_2024.includes(pk)) TALENTOS_E_ITENS.T[k + '_14'] = { ...t, pk: pk + '14' };
  }
  for (const k in conteudo.BG24) {
    const [n, pk, a, sk, tk, fe, armas, it, po, nt] = conteudo.BG24[k];
    ANTECEDENTES[k] = { n, a, sk, t: TALENTOS_E_ITENS.T[tk].n + (nt ? '. ' + nt : ''), pk };
    TALENTOS_E_ITENS.BGTAL[k] = tk;
    PROFS.BGX['2024'][k] = { ...(/^[A-Z]/.test(fe) ? { esc: { q: 1, de: fe } } : { fixo: [fe] }), armas, it, po };
  }
  /* "0 Amizade; 1 Comando" vira "Truques: Amizade. 1º círculo: Comando." */
  const textoDasMagias = tabela =>
    tabela
      ? ' Se você conjura, estas magias entram na lista da sua classe. ' +
        tabela.replace(/(\d) /g, (tudo, circulo) => (+circulo ? circulo + 'º círculo: ' : 'Truques: ')).replace(/;/g, '.') +
        '.'
      : '';
  for (const k in conteudo.BG14) {
    const [n, pk, sk, x, c, o] = conteudo.BG14[k];
    PHB_2014.BGS[k] = {
      n,
      sk,
      skQ: x.q,
      skFixa: x.fixa,
      talentos: x.tal,
      pk: pk === 'phb14' ? undefined : pk,
      r: ((/^Dá (o|um) talento/.test(o || '') ? '' : 'Característica: ' + c.replace(/\.$/, '') + '. ') + (o || '') + textoDasMagias(conteudo.MAG14[k])).trim()
    };
    const doPacote = conteudo.EQ14[k] || { it: [['Roupas comuns', 1, 1.5]] };
    const { it, armas, infiltrado } = doPacote.de ? conteudo.EQ14[doPacote.de] || PROFS.BGX['2014'][doPacote.de] : doPacote;
    PROFS.BGX['2014'][k] = { idi: x.idi, fixo: x.fixo, esc: x.esc ? { q: x.escQ || 1, de: x.esc } : undefined, it, armas, infiltrado, po: x.po };
  }
}
const opcoesDeClasse = (ficha, sel, semPrest) =>
  opcoesComSelo(
    Object.entries(CLASSES).filter(([k, v]) => (especieLiberada(ficha, v) && !(semPrest && v.prest)) || k === sel),
    sel,
    ficha
  );
{
  const nomes = new Set(Object.values(LIVROS_DND.ITM).map(v => v.n.toLowerCase()));
  for (const k in TALENTOS_E_ITENS.I) {
    const v = TALENTOS_E_ITENS.I[k];
    if (v.cat === 'Mágico' && nomes.has(v.n.toLowerCase())) v.oculto = 1;
  }
  for (const k in window.LIVROS4.ALQ) {
    const v = window.LIVROS4.ALQ[k];
    TALENTOS_E_ITENS.I[k] = { ...v, cat: 'Alquímico', pk: 'alq' };
  }
  for (const k in LIVROS_DND.ITM) {
    const v = LIVROS_DND.ITM[k];
    TALENTOS_E_ITENS.I['m_' + k] = { ...v, cat: 'Mágico', pk: v.pk || 'dmg', fx: v.fx || null, cargas: v.cargas || 0 };
  }
  // poção que já existe na lista de poções (Poção de Cura, p_cura): a loja mostra só essa (a cópia dos livros fica escondida)
  const pocoes = new Set(
    Object.values(TALENTOS_E_ITENS.I)
      .filter(v => v.cat === 'Poção')
      .map(v => v.n.toLowerCase())
  );
  for (const k in LIVROS_DND.ITM) if (pocoes.has(LIVROS_DND.ITM[k].n.toLowerCase())) TALENTOS_E_ITENS.I['m_' + k].oculto = 1;
}
const especieLiberada = (ficha, v) =>
  ehSw(ficha)
    ? ehPacoteSw(v.pk) && pacotesDaFicha(ficha).has(v.pk)
    : ehPacoteSw(v.pk)
      ? false
      : !v.pk ||
        v.pk === 'hb' ||
        (ficha && ficha.sis === 'hb') ||
        ((ficha && ficha.packs) || []).includes(v.pk) ||
        (!!v.tambem && ficha && ficha.sis !== '2014' && (ficha.packs || []).includes(v.tambem));
const opcoesDeMagia = (ficha, sel) =>
  opcoesComSelo(
    Object.entries(especiesDaEdicao(ficha)).filter(([k, v]) => especieLiberada(ficha, v) || k === sel),
    sel,
    ficha
  );
