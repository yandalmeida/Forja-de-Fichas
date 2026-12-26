/* ---------- folha em bloco de estatísticas (Homebrewery, GM Binder, documento próprio) ----------
   Sem campos de formulário: "Rótulo. valor", tabela de atributos e seções com título.
   "b" é a leitura em andamento: { D, secoes, linhas, usadas, C (campos achados), put, pega, principal (onde está a CA) }.
   Uma seção é { t: título, L: linhas, h, p }; uma linha é { t: texto, x, y, p, rot: rótulo em negrito }. */

/* tabela "quem termina onde": largura e borda direita de cada coluna de cada página */
function medeColunas(linhas, daImagem) {
  const larguras = {};
  const finais = {};
  linhas.forEach(g => {
    const coluna = g.p + '|' + g.c;
    larguras[coluna] = Math.max(larguras[coluna] || 0, g.w);
    (finais[coluna] = finais[coluna] || []).push(g.x + g.w);
  });
  // na leitura de imagem, numa coluna comprida, a borda é onde pelo menos três linhas chegam: uma sobra da arte lida como palavra não a estica
  const bordas = Object.fromEntries(Object.entries(finais).map(([coluna, xs]) => [coluna, xs.sort((a, b) => b - a)[daImagem && xs.length > 12 ? 2 : 0]]));
  return { larguras, bordas };
}

/* rótulos que sempre abrem um assunto novo na folha, mesmo colados no texto de cima */
const ROTULO_DA_FOLHA =
  /^(classe de armadura|pontos de vida|deslocamento|iniciativa|ferramentas?|testes? de resist[eê]ncia|salvaguardas?|per[ií]cias|caracter[ií]sticas|talentos?|resist[eê]ncias?|imunidades?|sentidos|idiomas?|l[ií]nguas|b[oô]nus de profici[eê]ncia|dinheiro|moedas|antecedente|skills|saving throws|senses|languages|feats|money)\b/i;

/* numa lista (itens, nomes de magia), linha curta que começa no mesmo recuo com maiúscula ou número é outra entrada, mesmo depois de uma linha cheia */
const TITULO_DE_LISTA = /invent[aá]ri|\bitens\b|\bitems\b|equipament|equipment|c[ií]rculo|truques?|cantrips?|\bmagias?\b|\bspells?\b/i;
const ehOutraDaLista = (titulo, paragrafo, g) =>
  TITULO_DE_LISTA.test(titulo) &&
  !!paragrafo &&
  paragrafo.t.length < 60 &&
  g.s.length < 60 &&
  Math.abs(g.x - paragrafo.x) < 4 &&
  /^[A-ZÀ-Ú\d]/.test(g.s.trim());

/* a linha g continua o parágrafo aberto? */
function continuaParagrafo(paragrafo, anterior, g, { mesmaColuna, cheia, comecaOutro }) {
  if (!paragrafo || anterior.tit || /\t/.test(paragrafo.t)) return false;
  const texto = g.s.trim();
  if (!mesmaColuna) return /^[a-zà-ú]/.test(texto);
  const salto = anterior.y - g.y;
  if (salto >= g.h * 1.7) return false;
  if (comecaOutro && ROTULO_DA_FOLHA.test(g.rot)) return false;
  if (g.x > paragrafo.x + 4 && !(comecaOutro && Math.abs(salto) < 3)) return true;
  if (comecaOutro || /^\([A-Za-zÀ-ú]{2,6}\)\s/.test(texto)) return false;
  return cheia || (paragrafo.t.length > 60 && /^[a-zà-ú]/.test(texto) && !/[.;:!?]$/.test(paragrafo.t));
}

/* junta as linhas soltas em seções (título grande) e parágrafos, uma coluna de cada vez */
function secoesDoBloco(D) {
  const alturaComum = D.t.map(i => i.h).sort((a, b) => a - b)[D.t.length >> 1];
  const linhas = linhasDoPdf(D.t)
    .map(g => ({ ...g, c: g.x >= ((D.w || {})[g.p] || 595) / 2 - 4 ? 1 : 0 }))
    .sort((a, b) => a.p - b.p || a.c - b.c || b.y - a.y || a.x - b.x);
  const { larguras, bordas } = medeColunas(linhas, D.imagem);
  let secao = { t: '', L: [] };
  const secoes = [secao];
  let anterior = null;
  let paragrafo = null;
  linhas.forEach(linha => {
    const texto = linha.s.trim();
    const mesmaColuna = !!anterior && anterior.p === linha.p && anterior.c === linha.c;
    if (linha.h >= alturaComum * 1.2 && texto.length < 70) {
      const tituloEmDuasLinhas = mesmaColuna && anterior.tit && Math.abs(anterior.h - linha.h) < 1 && anterior.y - linha.y < linha.h * 1.4 && !secao.L.length;
      if (tituloEmDuasLinhas) secao.t += ' ' + texto;
      else secoes.push((secao = { t: texto, L: [], h: linha.h, p: linha.p }));
      paragrafo = null;
      anterior = { ...linha, tit: 1 };
      return;
    }
    const rotulo = linha.rot && linha.rot.length < 49 ? linha.rot : '';
    const coluna = anterior ? anterior.p + '|' + anterior.c : '';
    const primeiraPalavra = linha.w * (texto.split(' ')[0].length / texto.length);
    /* linha cheia: a primeira palavra desta não caberia no fim da anterior */
    const cheia = !!anterior && !anterior.tit && anterior.x + anterior.w + primeiraPalavra > (bordas[coluna] || 0) - 12;
    const frasePronta = !paragrafo || /[.!?:;)]$/.test(paragrafo.t);
    const comecaOutro = !!rotulo && ((/[.:]$/.test(rotulo) && frasePronta) || !cheia || ROTULO_DA_FOLHA.test(rotulo));
    if (mesmaColuna && !anterior.tit && Math.abs(anterior.y - linha.y) < 3 && paragrafo && !linha.rot) paragrafo.t += '\t' + texto;
    else if (
      !(mesmaColuna && ehOutraDaLista(secao.t, paragrafo, linha)) &&
      continuaParagrafo(paragrafo, anterior, linha, { mesmaColuna, cheia, comecaOutro })
    ) {
      const linhaCurta = anterior.w < (larguras[coluna] || 0) * 0.45;
      paragrafo.t += (linhaCurta ? '\n' : ' ') + texto;
      if (!mesmaColuna) paragrafo.x = linha.x;
    } else secao.L.push((paragrafo = { t: texto, x: linha.x, y: linha.y, p: linha.p, rot: rotulo, f: linha.f }));
    anterior = linha;
  });
  return secoes;
}

const nomesDeClasse = () => [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])];

/* o texto da classe ("Mago 5") e, se o título de uma seção der a pista, o da subclasse */
function classeDoBloco(b, antes) {
  const nivel = b.pega('n[ií]vel|classes? e n[ií]vel|classes?|level|class(?:es)?(?: & level)?');
  if (nivel && achaNoTexto(nivel.v, nomesDeClasse())) return { classe: nivel.v, subclasse: '' };
  const linha = antes.find(q => piClasses(q.t, 0, '', '2024').length && /\d/.test(q.t));
  if (linha) return { classe: linha.t, subclasse: '' };
  if (nivel && /^\d/.test(nivel.v)) {
    const nomes = nomesDeClasse();
    const comClasse = b.secoes.filter(z => z !== b.principal && z.t && achaNoTexto(z.t, nomes));
    const chaves = [...new Set(comClasse.map(z => achaNoTexto(z.t, nomes).k))];
    if (chaves.length === 1) return { classe: CLASSES[chaves[0]].n + ' ' + primeiroNumero(nivel.v), subclasse: comClasse[0].t };
  }
  return { classe: classePelosTextos(b), subclasse: '' };
}

/* o nome do personagem é o título da seção principal ou o maior título antes dela */
function nomeNoBloco({ secoes, principal }) {
  if (principal.t) return principal.t;
  const titulos = secoes.slice(0, secoes.indexOf(principal)).filter(z => z.t);
  return (titulos.sort((x, y) => y.h - x.h)[0] || {}).t || '';
}

/* linhas entre o nome e a CA: "Elfo, leal e bom" */
function leEspecieETendencia({ C, put, usadas }, antes) {
  antes.forEach(q => {
    usadas.add(q);
    const partes = q.t.split(/[,;]/);
    if (partes[0] && !C.race) put('race', partes[0]);
    const tendencia = partes.find(x => /neutr|leal|ca[oó]tic|lawful|chaotic/i.test(x));
    if (!tendencia) return;
    const naOrdem = tendencia.trim().replace(/^(bom|boa|mau|m[aá]|maligno|neutro)\s+e\s+(leal|ca[oó]tico|neutro)\b/i, '$2 e $1');
    put('alignment', naOrdem.split(/\s+e\s+(?!bo|ma|neutr)/i)[0]);
  });
}

const ROTULOS_DO_BLOCO = [
  ['hpcurrent', 'pontos de vida atua(?:is|l)|pv atua(?:is|l)|current (?:hit points|hp)'],
  ['hptemp', 'pontos de vida tempor[aá]rios|pv temp(?:or[aá]rios)?|temp(?:orary)? (?:hit points|hp)'],
  ['speed', 'deslocamento|velocidade|speed'],
  ['profbonus', '(?:modificador|b[oô]nus) de profici[eê]ncia|proficiency bonus|profici[eê]ncia'],
  ['initiative', 'iniciativa|initiative'],
  ['background', 'antecedente|background'],
  ['subclass', 'subclasse|subclass'],
  ['playername', 'jogador|player(?: name)?']
];
function leRotulosDoBloco({ C, put, pega, linhas, principal }) {
  ROTULOS_DO_BLOCO.forEach(([campo, rotulo]) => put(campo, (pega(rotulo) || {}).v));
  const especies = PI_ESPECIE.split('|').map(x => x.split('='));
  if (!C.race || !achaNoTexto(C.race.v, especies)) {
    const especie = pega('esp[eé]cie|ra[cç]a|race|species');
    if (especie) C.race = { n: 'race', v: especie.v, r: '' };
  }
  if (C.speed && /v[oôó]o|fly|nata[cç]|swim|escalad|climb/i.test(C.speed.v)) put('classesecdesl', C.speed.v, 'Deslocamento');
  put('languages', (pega('idiomas?|l[ií]nguas?|languages?') || {}).v);
  const passiva = linhas.find(o => /percep[cç][aã]o passiva|passive perception/i.test(o.q.t));
  if (passiva && passiva.z === principal) {
    put('passiveperception', (passiva.q.t.match(/(?:percep[cç][aã]o passiva|passive perception)\D{0,4}(\d+)/i) || [])[1]);
  }
}

/* "Furtividade +7, Percepção (+5)": [[nome, bônus], ...] */
const paresDeBonus = texto =>
  [...String(texto).matchAll(/([A-Za-zÀ-ú][A-Za-zÀ-ú' ]*?)\s*\(?([+−–-]\s?\d+)\)?/g)].map(m => [m[1].trim(), m[2].replace(/[−–]/g, '-').replace(/\s/g, '')]);
const periciaPeloNome = nome => PERICIAS_NO_PDF[soLetrasENumeros(nome)] || (PERICIAS.find(z => tiraAcentos(z[1]) === tiraAcentos(nome).trim()) || [])[0];

/* "Arcanismo INT(+10)EX, História INT(+7)": o atributo pode vir junto, e EX (ou um E entre parênteses) é especialização.
   Lista curta só traz as perícias treinadas: todas contam, mesmo com o número desatualizado */
const PERICIAS_DE_LISTA_CURTA = 12;
function leListaDePericias(escritas, put) {
  const semAtributo = escritas.replace(/\b(?:FOR|DES|CON|INT|SAB|CAR|STR|DEX|WIS|CHA)\b\s*(?=\()/g, '');
  const pares = paresDeBonus(semAtributo);
  const especialistas = [
    ...semAtributo.matchAll(
      /([A-Za-zÀ-ú][A-Za-zÀ-ú' ]*?)\s*\(?[+−–-]\s?\d+\)?\s*\(?(?:EX|E|esp(?:ecializa[cç][aã]o|ecialista|\.)?|expertise)\b\)?(?=\s*(?:[,;.]|$))/g
    )
  ].map(m => m[1].trim());
  pares.forEach(([nome, bonus]) => {
    const limpo = nome.replace(/^(e|ex|and)\s+/i, '');
    const chave = soLetrasENumeros(limpo);
    put(chave, bonus, limpo);
    if (!periciaPeloNome(limpo) || pares.length > PERICIAS_DE_LISTA_CURTA) return;
    put(chave + 'prof', 'x');
    if (especialistas.includes(nome)) put(chave + 'exp', 'x');
  });
}

function leProficienciasDoBloco({ D: folha, secoes, principal, put, pega, achadoDaCa }) {
  const pericias = pega('per[ií]cias|habilidades|skills');
  leListaDePericias(pericias ? pericias.v : '', put);
  put('tools', (pega('ferramentas?|tools?') || {}).v);
  leMoedasNaOrdem(secoes, put);
  const dinheiro = pega('dinheiro|moedas|money|coins');
  if (dinheiro) poeMoedas(put, dinheiro.v);
  const talentos = pega('talentos?|feats?');
  if (talentos) put('talentos', talentos.v, 'Talentos');
  pega('caracter[ií]sticas'); // só os nomes; as de classe a ficha já põe, e as próprias vêm descritas embaixo
  leCaixaMarcada(folha, achadoDaCa, put, periciaPeloNome);
  const salvaguardas = pega('salvaguardas|testes? de resist[eê]ncia|resist[eê]ncias? \\(saves?\\)|saving throws|saves');
  paresDeBonus(salvaguardas ? salvaguardas.v : '').forEach(([nome, bonus]) => {
    const atributo = ATRIBUTOS.find(a => NOMES_DOS_ATRIBUTOS_NO_PDF[a].includes(tiraAcentos(nome).replace(/^(e|and) /, '')));
    if (atributo) put(atributo + 'save', bonus);
  });
  const naPrincipal = rotulo => (pega(rotulo, principal) || {}).v || '';
  folha.def = {
    res: naPrincipal('resist[eê]ncias?(?: a dano)?|damage resistances?|resistances?'),
    imu: ['imunidades?(?: a (?:dano|condi[cç][oõ]es))?', '(?:damage|condition) immunit(?:y|ies)', 'immunities'].map(naPrincipal).filter(Boolean).join(', ')
  };
}

/* o título "Conjuração (CD 15, +7 para acertar)" dá a CD e o ataque mágico */
function leCdDeMagia({ secoes, linhas, put }) {
  const temCd = z => /\b([cg]d|dc)\b[^.]{0,25}\d/i.test(z.t); // "GD": como a leitura de imagem às vezes vê o CD em versalete
  const secao = (linhas.find(o => temCd(o.z)) || {}).z || secoes.find(temCd);
  if (!secao) return;
  put('spellsavedc', (secao.t.match(/\b(?:[cg]d|dc)\b\D{0,25}(\d+)/i) || [])[1]);
  put('spellattackbonus', (secao.t.match(/(?:acerto|ataque|attack|hit)\D{0,12}(\+\d+)/i) || [])[1]);
}

/* ---- seções: cada uma vira armas, magias, itens, traços ou texto ---- */
const soma = lista => lista.reduce((total, v) => total + v, 0);
function poeArmaDoBloco(b, dados) {
  b.armas++;
  for (const [campo, valor] of Object.entries(dados)) b.put('wpn' + b.armas + campo, valor);
}
function poeItemDoBloco(b, nome, quantidade) {
  b.put('eqname' + b.itens, nome);
  if (quantidade !== undefined) b.put('eqqty' + b.itens, quantidade);
  b.itens++;
}

/* linha só com dinheiro ("25 po, 3 pp"): vira moedas; false = não era */
function leLinhaDeDinheiro({ put }, q) {
  if (q.t.trim().length >= 60 || /\t/.test(q.t) || /[a-z]{4}/i.test(tiraAcentos(q.t))) return false;
  return poeMoedas(put, q.t);
}
function poeMoedas(put, texto) {
  const moedas = [...texto.matchAll(/(\d[\d.,]*)\s*(po|pp|pc|pe|pl|gp|sp|cp|ep)\b/gi)];
  moedas.forEach(x => put(x[2].toLowerCase(), x[1].replace(/[.,](?=\d{3}\b)/g, '').replace(/[.,]\d+$/, '')));
  return moedas.length > 0;
}

/* título que é a própria arma: "Rapieira. 1d8 + 4 (DES) de dano perfurante". true = a seção era isso */
function leArmaNoTitulo(bloco, secao, linhas) {
  const dano = [...secao.t.matchAll(/(\d*d\d+)((?:\s*\+\s*\d+(?:\s*\([^)]*\))?)*)/g)].pop();
  if (!dano || secao === bloco.principal || !/\bdano\b|damage|cortante|perfurante|contundente/i.test(secao.t)) return false;
  const nome = secao.t.split(/[.:]\s|\s\d*d\d/)[0].trim();
  const parcelas = [...dano[2].matchAll(/\+\s*(\d+)(?:\s*\(([^)]*)\))?/g)];
  const doAtributo = parcelas.find(x => x[2]);
  const magico = parcelas.length > 1 ? soma(parcelas.filter(x => x !== doAtributo).map(x => +x[1])) : 0;
  const itens = linhas.filter(q => /^\d{1,3}\s*x?\s+\S.{2,45}$/.test(q.t));
  const notas = linhas.filter(q => !itens.includes(q) && /[a-z]/i.test(q.t)).map(q => q.t);
  poeArmaDoBloco(bloco, {
    name: nome + (magico && magico < 4 && !/\+\d/.test(nome) ? ' +' + magico : ''),
    damage: dano[1] + (parcelas.length ? '+' + soma(parcelas.map(x => +x[1])) : '') + ' ' + secao.t.slice(dano.index + dano[0].length),
    notes: (doAtributo && /des|dex/i.test(doAtributo[2]) ? 'Acuidade. ' : '') + notas.join(' ') + ' Dano: ' + secao.t.slice(nome.length).replace(/^[\s.:]+/, '')
  });
  itens.forEach(q => poeItemDoBloco(bloco, q.t));
  return true;
}

const ORDINAIS = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav', 'non'];
const COLUNA_DE_QUANTIDADE = /quantidade|\bqtd|\bqty|quantity/i;
const ehSecaoDeMagias = (titulo, linhas) =>
  /truque|cantrip|circulo|\b\d(?:st|nd|rd|th)?[- ]level|nivel \d|\bmagias?\b|\bspells?\b/.test(titulo) &&
  !/metam|\b(cd|dc)\b/.test(titulo) &&
  linhas.filter(q => q.t.split('\n').every(l => l.length < 75)).length > linhas.length * 0.7;
const ehInventario = (titulo, linhas) =>
  /inventar|equipament|equipment|inventory|itens|items|mochila|bolsa|backpack/.test(titulo) ||
  (/\t/.test(linhas[0].t) && COLUNA_DE_QUANTIDADE.test(linhas[0].t));

/* tabela "Item / Quantidade" (colunas separadas por tab) ou uma lista simples */
function leInventarioDoBloco(bloco, linhas) {
  const { put } = bloco;
  const cabecalho = linhas.findIndex(q => COLUNA_DE_QUANTIDADE.test(q.t) && /\t/.test(q.t));
  const titulos = cabecalho >= 0 ? linhas[cabecalho].t.split('\t') : [];
  const coluna = titulos.findIndex(x => /quantidade|qtd|qty|quantity/i.test(x));
  linhas.forEach((q, j) => {
    if (j === cabecalho) return;
    if (!(coluna > 0)) {
      q.t.split(/\n/).forEach(x => poeItemDoBloco(bloco, x.replace(/\t/g, ' ')));
      return;
    }
    const celulas = q.t.split('\t');
    if (celulas.length < 2) {
      put('classesecx' + j, rotuloETexto(q.t, q.rot), 'Outros dados do PDF');
      return;
    }
    const ultima = celulas[celulas.length - 1];
    const quantidade = (celulas.length > titulos.length ? ultima : celulas[coluna]) || ultima || '1';
    const nome = tiraAcentos(celulas[0])
      .replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*kg\b.*$/i, '')
      .trim();
    /* "Moedas de ouro, prata e cobre" com "2460,1,2" */
    if (/^moedas? de ouro,? prata e cobre/.test(nome)) {
      const [ouro, prata, cobre] = String(quantidade).split(/\s*,\s*/);
      put('gp', ouro || '0');
      put('sp', prata || '0');
      put('cp', cobre || '0');
      return;
    }
    const moeda = siglaDaMoeda(nome);
    if (moeda) put(moeda, quantidade);
    else poeItemDoBloco(bloco, celulas[0], /\d/.test(quantidade) ? quantidade : '1');
  });
}

/* "Arco longo. +7 para acertar, 1d8+4+2 perfurante"; false = a linha não é um ataque */
function leAtaqueDoBloco(b, linha) {
  const acerto =
    linha.t.match(/([+−-]\d+)\s*(?:para\s+(?:acertar|atingir)|de acerto|no ataque|to hit)/i) || linha.t.match(/(?:acerto|ataque|hit)\W{0,3}(\+\d+)/i);
  const dano = linha.t.match(/\d+d\d+(?:\s*[+−-]\s*\d+)?[^.;\n]*/);
  if (!acerto || !dano) return false;
  const comeco = linha.t.split(/[.:]\s/)[0];
  const propriedades = comeco.match(/\(([^)]*)\)/);
  const nome = (linha.rot || comeco).split(/\s+(?:ataque|acerto|dano|hit|attack)\b|,/i)[0].replace(/[.:\s]+$/, '');
  /* dano com vários bônus (1d8+4+2+2) vira um só (1d8+8) */
  const partes = dano[0].match(/^(\d+d\d+)((?:\s*[+−-]\s*\d+(?![d\d]))*)/);
  const bonus = partes ? soma([...partes[2].matchAll(/([+−-])\s*(\d+)/g)].map(m => (m[1] === '+' ? 1 : -1) * +m[2])) : 0;
  poeArmaDoBloco(b, {
    name: nome.replace(/\s*\([^)]*\)/, ''),
    atkbonus: acerto[1].replace('−', '-'),
    damage: partes ? partes[1] + (bonus ? (bonus > 0 ? '+' : '') + bonus : '') : dano[0],
    notes: (propriedades ? propriedades[1] + '. ' : '') + linha.t.slice(comeco.length + 2).trim()
  });
  return true;
}

function leSecaoDoBloco(bloco, secao, i) {
  const { D: folha, C: campos, put, principal } = bloco;
  const titulo = tiraAcentos(secao.t);
  const usos = secao.t.match(/(\d+)\s*\/\s*(\d+)/);
  if (usos) folha.usos.push({ t: titulo, a: +usos[1], b: +usos[2] });
  let linhas = linhasQueSobraram(bloco.usadas, bloco.achadoDaCa, secao).filter(q => !leLinhaDeDinheiro(bloco, q));
  if (leArmaNoTitulo(bloco, secao, linhas) || !linhas.length) return;
  if (ehDescricaoDeMagia(linhas)) {
    folha.descritas.push(leMagiaDescrita(secao.t.replace(/\s+/g, ' ').trim(), linhas)); // 025
    return;
  }
  if (ehSecaoDeMagias(titulo, linhas)) {
    leMagiasDaSecao(folha, ORDINAIS, titulo, linhas);
    return;
  }
  if (ehInventario(titulo, linhas)) {
    leInventarioDoBloco(bloco, linhas);
    return;
  }
  if (/^(acoes|acao|actions?|ataques?|attacks?|armas|weapons)( e .*)?$/.test(titulo)) linhas = linhas.filter(q => !leAtaqueDoBloco(bloco, q));
  const deTracos = secao === principal || tituloEhAEspecie(campos, secao) || /^(tracos|caracteristicas|habilidades)( d[aeo]s? .*)?$/.test(titulo);
  if (deTracos && folha.imagem) linhas = juntaAoTitulo(linhas);
  if (deTracos) linhas = linhas.filter(q => leLinhaDeTraco(folha, rotuloETexto, q));
  if (!linhas.length) return;
  const texto = linhas.map(q => rotuloETexto(q.t, q.rot)).join('\n');
  if (/^(talentos?|feats?)$/.test(titulo)) put('talentos', texto, secao.t);
  else put('classesec' + i, texto, secao === principal ? 'Outros dados do PDF' : secao.t || 'Começo do PDF');
}

/* palavra curta e solta, longe do fim da linha, é pedaço do desenho ao lado */
const semRestoDaArte = texto => texto.replace(/[\s—]*\t[^\s\t]{1,6}(?=\s|$)/g, '');
/* na leitura de imagem o negrito diz onde cada característica começa: o parágrafo comum que vem depois ainda é dela */
function juntaAoTitulo(linhas) {
  const abreCaracteristica = q => /\.$/.test(q.rot);
  if (linhas.filter(abreCaracteristica).length < 3) return linhas;
  const juntas = [];
  linhas.forEach(q => {
    const aberta = juntas[juntas.length - 1];
    if (aberta && abreCaracteristica(aberta) && !q.rot) aberta.t += '\n' + semRestoDaArte(q.t);
    else juntas.push({ ...q });
  });
  return juntas;
}

/* lê a folha em bloco para D.c (os mesmos campos de um formulário); false = não parece uma ficha */
function piBloco(folha) {
  if (!folha.t.length) return false;
  const secoes = secoesDoBloco(folha);
  const linhas = secoes.flatMap(z => z.L.map(q => ({ z, q })));
  const usadas = new Set();
  const pega = (rotulo, so) => procuraRotuloNoBloco(linhas, usadas, rotulo, so);
  const ca = pega('classe de armadura|armou?r class|c\\.?a\\.?|ac');
  const pv = ca && pega('pontos de vida(?: m[aá]ximos)?|pv(?: m[aá]ximos?)?|(?:max(?:imum)? )?hit points|hp');
  if (!ca || !pv) return false;
  const campos = {};
  /* o primeiro valor achado para um campo é o que vale */
  const put = (campo, valor, nome) => {
    const texto = String(valor == null ? '' : valor).trim();
    if (texto && !campos[campo]) campos[campo] = { n: nome || campo, v: texto, r: '' };
  };
  const bloco = { D: folha, secoes, linhas, usadas, pega, put, C: campos, principal: ca.z, achadoDaCa: ca, armas: 0, itens: 0 };
  const antes = ca.z.L.slice(0, ca.z.L.indexOf(ca.q)).filter(q => !/^\W*$/.test(q.t));
  const { classe, subclasse } = classeDoBloco(bloco, antes);
  if (!classe) return false;
  /* atributos: o valor fica embaixo do nome; ao lado dele, modificador e salvaguarda */
  leTabelaDeAtributosDoBloco(folha, ca, put);
  if (ATRIBUTOS.filter(a => campos[a]).length < 4) return false;
  put('charactername', nomeNoBloco(bloco).replace(/\s+/g, ' '));
  leEspecieETendencia(bloco, antes);
  put('class', classe);
  put('subclass', subclasse);
  put('ac', ca.v);
  put('hpmax', pv.v);
  leRotulosDoBloco(bloco);
  leProficienciasDoBloco(bloco);
  leCdDeMagia(bloco);
  folha.mag = [];
  folha.descritas = [];
  folha.usos = [];
  secoes.forEach((secao, i) => leSecaoDoBloco(bloco, secao, i));
  folha.c = campos;
  folha.bloco = 1;
  return true;
}
