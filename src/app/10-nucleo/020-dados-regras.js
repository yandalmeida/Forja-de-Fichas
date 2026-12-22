/* ================= DADOS DE REGRAS (D&D 2024) ================= */
const A = ['for', 'des', 'con', 'int', 'sab', 'car'];
const AB = { for: 'FOR', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };
const AN = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };
const SK = [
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
const SKN = Object.fromEntries(SK.map(s => [s[0], s[1]]));
const ALLSK = SK.map(s => s[0]);
const CL = {
  barbaro: { n: 'Bárbaro', d: 12, sv: ['for', 'con'], k: 2, sk: ['ades', 'atle', 'inti', 'natu', 'perc', 'sobr'] },
  bardo: { n: 'Bardo', d: 8, sv: ['des', 'car'], k: 3, sk: ALLSK, cast: 'full', ca: 'car' },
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
const SP = {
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
const BG = {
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
const ARM = {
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
const WP = [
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
const wpDado = (x, sis) => (sis === '2014' && { Tridente: '1d6', 'Lança de montaria': '1d12' }[x[0]]) || x[1];
const WPP = {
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
const wpProps = n =>
  String(WPP[n] || '')
    .split(' ')
    .filter(k => WPROPS.some(p => p[0] === k));
const wpOpts = sel =>
  `<option value="">Nenhuma</option>${WP.slice()
    .sort((a, b) => a[0].localeCompare(b[0], 'pt'))
    .map(x => `<option value="${x[0]}"${sel === x[0] ? ' selected' : ''}>${x[0]} (${x[1]} ${x[2]})</option>`)
    .join('')}`;
/* ---- munição ligada à arma ----
   w.mun: undefined = ainda não escolheu · '' = não contar · id do item. item.mid = id, item.unp = unidades por pacote, item.mg = gastas */
const FOGO = ['Mosquete', 'Pistola'];
const usaMun = w => !!w && ((w.props || []).includes('municao') || (!(w.props || []).length && wpProps(baseArma(w) || '').includes('municao')));
const munItem = (f, w) => (w && w.mun ? (f.itens || []).find(x => x.mid === w.mun) || null : null);
const munBon = (f, w) => {
  const x = munItem(f, w),
    m = x && String(x.n).match(/\+(\d)\b/);
  return m ? +m[1] : 0;
};
const munNome = w => {
  const b = baseArma(w) || '';
  return /arco/i.test(b)
    ? ['Flechas', 20]
    : /besta/i.test(b)
      ? ['Virotes', 20]
      : b === 'Funda'
        ? ['Balas de funda', 20]
        : b === 'Zarabatana'
          ? ['Agulhas', 50]
          : FOGO.includes(b)
            ? ['Balas', 10]
            : ['Munição', 20];
};
const munPareceItem = x => /flecha|virote|bala|muni[çc]|agulha|cartucho|proj[ée]til|dardo|seta/i.test(x.n || '') && !/escudo|luvas/i.test(x.n || '');
/* transforma "Flechas (20)" ×2 em 40 flechas e dá um id ao item */
function munPrepara(x) {
  if (!x.mid) x.mid = uid();
  const m = String(x.n).match(/^(.*?)\s*\((\d+)\)\s*$/);
  if (m && !x.unp) {
    const n = +m[2];
    x.n = m[1];
    x.unp = n;
    x.q = (+x.q || 1) * n;
    x.kg = Math.round(((+x.kg || 0) / n) * 10000) / 10000;
  }
  return x;
}
/* aviso quando acabou; true = pode atirar */
function munPode(f, w, go) {
  if (!w.mun) return true;
  const x = munItem(f, w);
  if (!x || (+x.q || 0) > 0 || CB.semMun) return true;
  const i = f.armas.indexOf(w),
    trava = SES && !SES.souMestre && tokDaFicha() && ecoLig(tokDaFicha()) && limOn();
  CB.munGo = go;
  modal(
    `<h3>Sem munição</h3><p><b>${esc(w.nome)}</b> usa <b>${esc(x.n)}</b>, e não sobrou nenhuma.</p><div style="display:grid;gap:8px">` +
      (`<button class="btn pri" data-a="munlig" data-v="${i}">Repor ou trocar a munição</button>${trava ? '' : '<button class="btn" data-a="munsem">Atacar mesmo assim</button>'}<button` +
        ` class="btn ghost" data-a="fechamodal">Cancelar</button>`) +
      `</div>`
  );
  return false;
}
function munGasta(f, w) {
  if (!w.mun || (RO && f.id === RO_ID)) return;
  const x = munItem(f, w);
  if (!x || !((+x.q || 0) > 0)) return;
  x.q = +x.q - 1;
  x.mg = (+x.mg || 0) + 1;
  save(f);
  const n = x.q;
  if (n <= 5) setTimeout(() => sesAvisoTxt(n ? '🎯 ' + x.n + ': resta' + (n > 1 ? 'm ' : ' ') + n + '.' : '🎯 Acabou: ' + x.n + '.'), 500);
  if (view === 'ficha' || (typeof FR !== 'undefined' && FR.ab)) setTimeout(renderFicha, 0);
}
/* linha na lista de ataques */
function munLinha(f, w, i) {
  if (!usaMun(w) && !w.mun) return '';
  const x = munItem(f, w),
    ro = RO && f.id === RO_ID;
  if (!x)
    return w.mun === '' || ro
      ? ''
      : `<span style="display:block;margin-top:4px"><button class="btn sm ghost" data-a="munlig" data-v="${i}">🎯 Ligar munição</button></span>`;
  const q = +x.q || 0,
    rec = !FOGO.includes(baseArma(w)) && (+x.mg || 0) > 1 ? Math.floor(x.mg / 2) : 0;
  return (
    `<span class="munl"><span${q ? '' : ' style="color:var(--acc);font-weight:700"'}>🎯 ${esc(x.n)}: <b>${q}</b>` +
    `</span>${ro ? '' : `<button class="x" data-a="munq" data-v="${esc(x.mid)}" data-k="-1" aria-label="Tirar uma">−</button><button class="x" data-a="munq"` + ` data-v="${esc(x.mid)}" data-k="1" aria-label="Somar uma">+</button>` + `<button class="x" data-a="munlig" data-v="${i}" aria-label="Mudar a munição" title="Mudar a munição">✎</button>${rec ? `<button class="btn sm ghost" data-a="munrec" data-v="${esc(x.mid)}" title="Depois do combate, dá para recuperar metade do que foi disparado">↩` + ` Recuperar ${rec}</button>` : ''}`}</span>`
  );
}
function munModalHTML(f, i) {
  const w = f.armas[i],
    cur_ = munItem(f, w),
    [nm, qt] = munNome(w),
    I = (f.itens || []).map((x, k) => [x, k]),
    A_ = I.filter(([x]) => munPareceItem(x)),
    B_ = I.filter(([x]) => !munPareceItem(x)),
    op = ([x, k]) => `<option value="i${k}"${cur_ === x ? ' selected' : ''}>${esc(x.n)} (×${+x.q || 1})</option>`,
    sel = cur_ ? '' : A_.length ? '' : 'novo';
  return (
    `<h3>🎯 Munição de ${esc(w.nome)}</h3><p class="mute" style="margin:0 0 8px">Cada ataque com a arma gasta 1 do inventário.</p>` +
    (`<div><label for="mu-s">De onde sai</label><select id="mu-s" data-mus><option value="novo"${sel === 'novo' ? ' selected' : ''}>➕ Criar` +
      ` munição nova</option>${A_.length ? `<optgroup label="Munição no inventário">${A_.map((o, j) => (!cur_ && !j ? op(o).replace('">', '" selected>') : op(o))).join('')}</optgroup>` : ''}${B_.length ? `<optgroup label="Outros itens">${B_.map(op).join('')}</optgroup>` : ''}<option` +
      ` value="nao"${w.mun === '' ? ' selected' : ''}>Não contar munição desta arma</option>`) +
    `</select></div>
 <div class="mini" id="mu-nv" style="margin-top:8px"${sel === 'novo' ? '' : ' hidden'}>` +
    `<div style="grid-column:span 2"><label for="mu-n">Nome</label><input id="mu-n" maxlength="60" value="${esc(nm)}">` +
    `</div><div><label for="mu-q">Quantidade</label><input id="mu-q" type="number" min="0" max="9999" inputmode="numeric" value="${qt}">` +
    (`</div></div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Pacotes como “Flechas (20)” viram 20 unidades. Munição com +1, +2` +
      ` ou +3 no nome soma no ataque e no dano.</p>
 <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="munok" data-v="${i}">Salvar</button>` +
    `</div>`
  );
}

/* o que vem junto com o modelo */
function wpInfoHTML(n, f) {
  if (!n) return 'Escolha uma arma básica para copiar dano, propriedades, alcance, proficiência e maestria.';
  const M = PROFS.MPROP[PROFS.MAEST[n]],
    p = [...((WP.find(x => x[0] === n) || [])[3] === 'f' ? ['Acuidade'] : []), ...wpProps(n).map(k => (WPROPS.find(x => x[0] === k) || [undefined, k])[1])],
    r = ALC_D[n] || ALC_A[n],
    tem = f && M && !!maestDe(f, n, { nome: n, base: n });
  return [
    p.length ? '<b>Propriedades:</b> ' + esc(p.join(', ')) : '',
    r ? '<b>Alcance:</b> ' + r.map(x => String(x).replace('.', ',')).join('/') + ' m' : '',
    M
      ? '<b>Maestria:</b> ' +
        esc(M[0]) +
        ' — ' +
        esc(M[1]) +
        (f
          ? f.sis === '2014'
            ? ' <span class="mute">(só na regra 2024)</span>'
            : tem
              ? ' <span style="color:#2f9e6a">✓ você tem</span>'
              : ' <span class="mute">(vale se você tiver maestria com ' + esc(n) + ')</span>'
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
const LV = window.LIVROS;
Object.values(LV.PACKS_SUB).forEach(P => {
  loadPack(P);
  loadPack({ ...P, id: P.id + '14', nativo2024: true });
});
for (const k in LV.ESP) {
  const e = LV.ESP[k];
  if (!e.so14 && !SP[k]) SP[k] = { n: e.n, m: e.m, nota: e.nota, pk: e.pk };
  P14.RACAS[k] = { n: e.n, m: e.m, a: e.a14 || {}, esc: e.esc, sk: e.sk, nota: e.nota, pk: e.pk };
}
MG.add(LV.MAG);
{
  const N = {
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
  for (const k in N) {
    SP[k].nota = N[k][0];
    P14.RACAS[k].nota = N[k][1];
  }
  SP.genasi_ar.m = 10.5;
  ['genasi_agua', 'tritao'].forEach(k => {
    SP[k].mov = { nado: 9 };
    P14.RACAS[k].mov = { nado: 9 };
  });
}
{
  const L5 = window.LIVROS5;
  for (const k in L5.ESP) {
    const e = L5.ESP[k];
    SP[k] = { n: e.n, m: e.m, nota: e.nota, pk: e.pk };
    P14.RACAS[k] = { n: e.n, m: e.m, a: e.a14 || {}, nota: e.nota, pk: e.pk };
  }
  for (const k in window.LIVROS7.TAL) {
    const t = window.LIVROS7.TAL[k];
    TL.T[k] = { cat: 'geral', ...t };
    TL.T[k + '_14'] = { cat: 'geral', ...t, pk: 'tb14' };
  }
  for (const k in L5.TAL) {
    const t = L5.TAL[k];
    TL.T[k] = { ...t };
    TL.T[k + '_14'] = { ...t, pk: t.pk + '14' };
  }
  loadPack({ id: 'ar', sub: L5.SUB });
  loadPack(window.LIVROS6);
  loadPack({ ...window.LIVROS6, id: 'na14', nativo2024: true });
  loadPack({ id: 'ar14', nativo2024: true, sub: L5.SUB });
  for (const k in L5.POC) TL.I['m_pm_' + k] = { ...L5.POC[k], cat: 'Mágico', pk: 'pm', fx: null, cargas: 0 };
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
    const c = CLS2[k];
    CL[k] = {
      n: c.n,
      d: c.d,
      sv: c.sv,
      k: c.k,
      sk: c.sk,
      pk: c.pk,
      cast: c.cast,
      ca: c.ca,
      listaMag: c.listaMag,
      psi: c.psi,
      manobras: c.manobras,
      prest: c.prest,
      max: c.max
    };
    P14.SUBNV[k] = (window.SUBNV_X || {})[k] || 3;
    R.FEAT[k] = c.f;
    P14.FEAT[k] = c.f;
    if (c.sub) {
      loadPack({ id: c.pk, nativo2024: true, sub: { [k]: c.sub } });
      loadPack({ id: c.pk + '14', nativo2024: true, sub: { [k]: c.sub } });
    }
  }
  MG.add(L3.MAG);
  L3.MAG.forEach(x => {
    const s = MG.porNome[x[0].toLowerCase()];
    if (s) s.cl = ['ninja'];
  });
  window.ARTIF.LISTA.forEach(n => {
    const s = MG.porNome[n.toLowerCase()];
    if (s && !s.cl.includes('artifice')) s.cl.push('artifice');
  });
  L3.XAMA.forEach(n => {
    const s = MG.porNome[n.toLowerCase()];
    if (s && !s.cl.includes('xama')) s.cl.push('xama');
  });
  for (const k in L2.TAL) {
    const t = L2.TAL[k];
    TL.T[k] = { ...t };
    if (t.pk === 'xge' || t.pk === 'vrgr') TL.T[k + '_14'] = { ...t, pk: t.pk + '14' };
  }
}
{
  const C = window.CONT,
    LT = { f: 'for', d: 'des', c: 'con', i: 'int', s: 'sab', r: 'car' },
    DG = window.TRACOS.draconato.esc.op,
    so = L => Object.fromEntries(L.map(k => [k, DG[k]])),
    TP = { cromatico: so(['azul', 'branco', 'negro', 'verde', 'vermelho']), metalico: so(['bronze', 'cobre', 'latao', 'ouro', 'prata']), gema: C.GEMAS };
  for (const id in C.SUB) {
    const P = C.SUB[id];
    if (P.v === '24') loadPack({ id, nativo2024: true, sub: P.sub });
    else {
      if (P.v === '*') loadPack({ id, sub: P.sub });
      loadPack({ id: P.v === '14' ? id : id + '14', nativo2024: true, sub: P.sub });
    }
  }
  for (const k in C.RACAS) {
    const e = C.RACAS[k],
      b = { n: e.n, m: e.m, nota: e.nota, pk: e.pk, mov: e.mov, ...(e.skF ? { skF: e.skF } : {}) };
    if (e.v !== '24') P14.RACAS[k] = { ...b, a: e.a || {}, esc: e.esc, sk: e.sk, ex: e.ex, talento: e.talento };
    if (e.v !== '14') SP[k] = { ...b, ex: e.ex || (e.sk ? { k: e.sk.length, of: e.sk } : undefined) };
    window.TRACOS[k] = typeof e.t.esc === 'string' ? { ...e.t, esc: { lab: 'Ancestral dracônico', op: TP[e.t.esc] } } : e.t;
  }
  for (const k in C.TAL) {
    const [n, cat, pk, a, r, x] = C.TAL[k],
      t = { n, cat, pk, r, ...(a ? { a: a === '*' ? 'todos' : [...a].map(q => LT[q]) } : {}), ...x };
    TL.T[k] = t;
    if (!OF24.includes(pk)) TL.T[k + '_14'] = { ...t, pk: pk + '14' };
  }
  for (const k in C.BG24) {
    const [n, pk, a, sk, tk, fe, armas, it, po, nt] = C.BG24[k];
    BG[k] = { n, a, sk, t: TL.T[tk].n + (nt ? '. ' + nt : ''), pk };
    TL.BGTAL[k] = tk;
    PROFS.BGX['2024'][k] = { ...(/^[A-Z]/.test(fe) ? { esc: { q: 1, de: fe } } : { fixo: [fe] }), armas, it, po };
  }
  for (const k in C.BG14) {
    const [n, pk, sk, x, c, o] = C.BG14[k];
    P14.BGS[k] = { n, sk, pk: pk === 'phb14' ? undefined : pk, r: (/^Dá (o|um) talento/.test(o || '') ? '' : 'Característica: ' + c + '. ') + (o || '') };
    PROFS.BGX['2014'][k] = { idi: x.idi, fixo: x.fixo, esc: x.esc ? { q: 1, de: x.esc } : undefined, it: [['Roupas comuns', 1, 1.5]], po: x.po };
  }
}
const optsCl = (o, sel, semPrest) =>
  optsSelo(
    Object.entries(CL).filter(([k, v]) => (spOk(o, v) && !(semPrest && v.prest)) || k === sel),
    sel,
    o
  );
{
  const nomes = new Set(Object.values(LV.ITM).map(v => v.n.toLowerCase()));
  for (const k in TL.I) {
    const v = TL.I[k];
    if (v.cat === 'Mágico' && nomes.has(v.n.toLowerCase())) v.oculto = 1;
  }
  for (const k in window.LIVROS4.ALQ) {
    const v = window.LIVROS4.ALQ[k];
    TL.I[k] = { ...v, cat: 'Alquímico', pk: 'alq' };
  }
  for (const k in LV.ITM) {
    const v = LV.ITM[k];
    TL.I['m_' + k] = { ...v, cat: 'Mágico', pk: v.pk || 'dmg', fx: v.fx || null, cargas: v.cargas || 0 };
  }
}
const spOk = (o, v) =>
  ehSw(o)
    ? ehPacoteSw(v.pk) && allowed(o).has(v.pk)
    : ehPacoteSw(v.pk)
      ? false
      : !v.pk || v.pk === 'hb' || (o && o.sis === 'hb') || ((o && o.packs) || []).includes(v.pk);
const optsSp = (o, sel) =>
  optsSelo(
    Object.entries(SPT(o)).filter(([k, v]) => spOk(o, v) || k === sel),
    sel,
    o
  );
