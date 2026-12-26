/* ================= ENTENDER A FOLHA =================
   pdfEntende(D) transforma o que foi lido do PDF (D: campos, marcas e textos) no resumo O, que a tela "Confira a ficha" mostra.
   "r" é a leitura: { D, C (campos), usados (campos já aproveitados), O, campo(rótulo, nomes), marca(nome), duvidas, tudo } */

/* o que só existe nas regras de 2024 */
const SINAIS_DE_2024 = new RegExp(
  [
    'weapon mastery|maestria (?:em|de|com) armas?|explorador h[aá]bil|deft explorer|ordem divina|divine order|ordem primal|primal order',
    'golpes? aben[cç]oados?|blessed strikes|centelha divina|divine spark|mente t[aá]tica|tactical mind|mestre t[aá]tico|tactical master',
    'ancestralidade gigante|giant ancestry|forma grande|large form|ast[uú]cia m[aá]gica|magical cunning|heroic inspiration|origin feat',
    'talento de origem|abjurar inimigos|abjure foes|feiti[çc]aria inata|innate sorcery|pontos de foco|focus points',
    'aprimoramento de truque|adepto de ritual|memorizar magia|a[cç][aã]o (?:usar magia|influenciar)|espa[cç]o de magia de c[ií]rculo superior',
    'metabolismo (?:incomum|extraordin[aá]rio)|uncanny metabolism|^maestrias?[.:]|\\(nick\\)'
  ].join('|'),
  'im'
);
function edicaoDaFolha({ D, C, tudo }) {
  const campoDe2024 = Object.keys(C).some(k => /^(species|especie|weaponmastery|originfeat)/.test(k));
  const rotuloDe2024 = D.t.some(i => /^(species|esp[eé]cie|weapon mastery|heroic inspiration|origin feat)$/i.test(i.s));
  return campoDe2024 || rotuloDe2024 || SINAIS_DE_2024.test(tudo) ? '2024' : '2014';
}

/* abre a leitura: decide se há campos de formulário ou só texto e como procurar cada valor */
function abreLeitura(folha) {
  if (!Object.keys(folha.c).length) piMolde(folha) || piBloco(folha);
  const campos = folha.c;
  const temCampos = Object.keys(campos).length > 0;
  const rotulos = piRotulos(temCampos ? { t: [] } : folha);
  const usados = new Set();
  const textos = [...Object.values(campos).map(x => x.v)].join('\n') + '\n' + (folha.imagem ? linhasDoPdf(folha.t) : folha.t).map(i => i.s).join('\n'); // da imagem cada palavra vem solta
  return {
    D: folha,
    C: campos,
    temCampos,
    rotulos,
    usados,
    duvidas: new Set(),
    tudo: textos,
    O: { fonte: folha.bloco ? 'bloco' : folha.molde ? 'molde' : temCampos ? 'campos' : 'texto', n: folha.n, imagem: folha.imagem || 0 },
    /* o valor do primeiro campo com um desses nomes; sem campos, o que estava perto do rótulo no texto */
    campo(rotulo, nomes) {
      const achado = Object.keys(campos).find(k => nomes.test(k));
      if (achado === undefined) return rotulos.C[rotulo] || '';
      usados.add(achado);
      return campos[achado].v;
    },
    /* caixinha: 2 especialista, 1 marcada, 0 vazia, null não existe */
    marca(nome) {
      if (nome in folha.marca) return folha.marca[nome];
      if (!(nome in campos)) return null;
      usados.add(nome);
      if (/^(p|x|1|yes|sim|•|●|o|v|✓|✔)$/i.test(campos[nome].v)) return 1;
      return /^(e|2)$/i.test(campos[nome].v) ? 2 : 0;
    }
  };
}

function leClassesDaFolha({ C, O, usados, campo, duvidas, tudo }) {
  const nivel = primeiroNumero(campo('nivel', /^(level|nivel|characterlevel|charlevel|totallevel)$/));
  const subclasse = campo('sub', /^(subclass|subclasse|archetype|arquetipo)$/);
  O.clsTx = textoDasClasses(C, usados, campo('classe', /^(class|classe|classlevel|classelevel|classenivel|classeenivel|classes|classandlevel)\d?$/));
  O.nivelEscrito = nivel;
  O.classes = piClasses(O.clsTx, nivel, subclasse, O.sis);
  O.classes.forEach(classe => completaSubclassePeloCampo(C, duvidas, O, classe));
  /* subclasse pelos nomes das características que só ela tem */
  const texto = ' ' + tiraAcentos(tudo).replace(/[^a-z0-9]+/g, ' ') + ' ';
  O.classes.forEach(classe => procuraSubclasseNoTexto(duvidas, O, texto, classe));
}

const nomesDoPdf = lista => lista.split('|').map(x => x.split('='));
function leEspecieEAntecedente({ D, O: resumo, duvidas }, especie, antecedente) {
  const especies = resumo.sis === '2014' ? PHB_2014.RACAS : ESPECIES;
  const antecedentes = resumo.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES;
  resumo.car = D.car || [];
  resumo.espTx = especie;
  const nomesDeEspecie = Object.entries(especies).map(([k, v]) => [v.n.replace(/\s*\(.*\)$/, ''), k]);
  const achada = achaNoTexto(especie, [...nomesDoPdf(PI_ESPECIE), ...nomesDeEspecie]);
  resumo.especie = achada ? especieNaEdicao(resumo, especies, achada.k) : '';
  if (!resumo.especie && especie && especie.length < 40) resumo.espNova = especie.replace(/\s+/g, ' ').trim();
  if (achada && resumo.especie !== achada.k) duvidas.add('especie');
  /* "Meio-feérico (Humano)": a espécie da mesa não existe aqui; a dos parênteses serve de base, como palpite */
  const [, daMesa] = String(especie).match(/^([^(]{3,40})\(/) || [];
  if (achada && daMesa && !achaNoTexto(daMesa, [...nomesDoPdf(PI_ESPECIE), ...nomesDeEspecie])) {
    duvidas.add('especie');
    resumo.espDaMesa = especie.trim();
  }
  resumo.bgTx = antecedente;
  const nomesDeAntecedente = Object.entries(antecedentes).map(([k, v]) => [v.n, k]);
  const { k } = achaNoTexto(antecedente, [...nomesDoPdf(PI_ANTECEDENTE), ...nomesDeAntecedente]) || {};
  resumo.bg = [k, k + '24'].find(chave => antecedentes[chave]) || '';
}

function tendenciaPorExtenso(escrita) {
  const texto = tiraAcentos(escrita);
  if (!texto) return '';
  const ordem = /lawful|leal|^l[gne]$/.test(texto) ? 'Leal' : /chaotic|caotic|^c[gne]$/.test(texto) ? 'Caótica' : /neutr|^n/.test(texto) ? 'Neutra' : '';
  const moral = /good|bo[am]|[lcn]g$/.test(texto) ? 'Boa' : /evil|ma[lu]|ma$|[lcn]e$/.test(texto) ? 'Má' : 'Neutra';
  if (!ordem) return texto.slice(0, 30);
  return ordem === 'Neutra' && moral === 'Neutra' ? 'Neutra' : ordem + ' e ' + moral;
}

/* bônus de proficiência; a decisão de gestalt está em 022 */
const proficienciaNoNivel = n => 2 + Math.floor((Math.max(1, n) - 1) / 4);
function leProficiencia(leitura) {
  const { O, campo } = leitura;
  const escrito = primeiroNumero(campo('pb', /^(profbonus|proficiencybonus|bonusdeproficiencia|proficiencia|profbonus2)$/));
  O.pbEscrito = escrito >= 2 && escrito <= 9 ? escrito : 0;
  decideGestalt(leitura);
  O.pb = O.pbEscrito || proficienciaNoNivel(nivelNaFolha(O));
}

/* um só valor de perícia: { k, sobra (bônus menos o atributo), marca, especialista, temEspecialista } */
function lePericiaDaFolha({ O, campo, marca, rotulos }, [k, nome, atributo], modificador, semCaixasNumeradas) {
  const apelidos = [...new Set([...Object.keys(PERICIAS_NO_PDF).filter(e => PERICIAS_NO_PDF[e] === k), soLetrasENumeros(nome), ...PI_SKA[k]])];
  const escritos = apelidos.map(e => campo('', new RegExp('^(skill|pericia)?' + e + '(mod|bonus|total)?$')));
  const valor = primeiroNumero(escritos.find(Boolean) || rotulos.C['sk_' + k]);
  const caixas = apelidos.flatMap(e => ['rb' + e, e + 'prof', 'prof' + e]);
  if (!semCaixasNumeradas) caixas.push('checkbox' + (23 + PI_SKO.indexOf(k)));
  const deEspecialista = apelidos.flatMap(e => [marca(e + 'exp'), marca(e + 'expertise')]).filter(x => x != null);
  if (valor != null) O.lk[k] = valor;
  return {
    k,
    sobra: valor == null ? null : valor - modificador(atributo),
    marca: caixas.map(marca).find(x => x != null),
    especialista: deEspecialista.find(Boolean),
    temEspecialista: deEspecialista.length > 0
  };
}
/* perícia que só bate com outro atributo (Atletismo com DES): devolve esse atributo */
function outroAtributoDaPericia({ O }, pericia, modificador, folhaDizEspecialista) {
  const { k, sobra, especialista, marca } = pericia;
  if (sobra == null || [0, O.pb, 2 * O.pb].includes(sobra) || especialista || marca === 2 || (sobra > O.pb && folhaDizEspecialista)) return '';
  const normal = PERICIAS.find(x => x[0] === k)[2];
  const batem = ATRIBUTOS.filter(a => a !== normal && O.lk[k] - modificador(a) === O.pb && modificador(a) > modificador(normal));
  return batem.sort((a, b) => (b === 'sab') - (a === 'sab'))[0] || '';
}
function lePericiasDaFolha(r, modificador, semCaixasNumeradas) {
  const { D, O: resumo } = r;
  resumo.skills = {};
  resumo.lk = {};
  const lidas = PERICIAS.map(pericia => lePericiaDaFolha(r, pericia, modificador, semCaixasNumeradas));
  const folhaDizEspecialista = lidas.some(x => x.temEspecialista);
  const temMarcas = lidas.some(x => x.marca > 0);
  lidas.forEach(pericia => {
    const { k, sobra, marca, especialista } = pericia;
    if (temMarcas && !marca && !especialista) return;
    const outro = D.bloco && outroAtributoDaPericia(r, pericia, modificador, folhaDizEspecialista);
    if (outro) {
      resumo.skills[k] = 1;
      (resumo.skA = resumo.skA || {})[k] = outro;
    } else if (especialista || marca === 2 || (!folhaDizEspecialista && sobra != null && sobra >= 2 * resumo.pb)) resumo.skills[k] = 2;
    else if (marca || (sobra != null && sobra >= resumo.pb)) resumo.skills[k] = 1;
  });
}

function lePvECa({ D: folha, O: resumo, campo }) {
  const ate = (valor, minimo, maximo) => (valor > minimo && valor < maximo ? valor : null);
  resumo.ca = ate(primeiroNumero(campo('ca', /^(ac|armorclass|armourclass|ca|classedearmadura)$/)), 4, 41);
  const nomesDoMaximo = /^(hpmax|maxhp|hitpointmaximum|hitpointsmax|maxhitpoints|pvmax|pvmaximo|pontosdevidamaximos|maximodepontosdevida|maximumhp)$/;
  const maximo = primeiroNumero(campo('pvmax', nomesDoMaximo));
  resumo.pvAt = primeiroNumero(campo('pvatual', /^(hpcurrent|currenthp|currenthitpoints|pvatual|pvatuais|pontosdevidaatuais|pontosdevida|hp|pv)$/));
  resumo.pvTp = primeiroNumero(campo('', /^(hptemp|temphp|temporaryhitpoints|pvtemp|pvtemporarios|pontosdevidatemporarios)$/)) || 0;
  resumo.pvMax = ate(maximo, 0, 2000) || ate(resumo.pvAt, 0, 2000);
  /* bloco com atual acima do máximo: a diferença são PV temporários */
  if (folha.bloco && resumo.pvMax && resumo.pvAt > resumo.pvMax && !resumo.pvTp) {
    resumo.pvTp = resumo.pvAt - resumo.pvMax;
    resumo.pvAt = resumo.pvMax;
  }
  resumo.desl = campo('desl', /^(speed|deslocamento|walkingspeed|walkspeed)$/);
  resumo.ini = primeiroNumero(campo('', /^(initiative|init|iniciativa)$/));
  resumo.pas = primeiroNumero(campo('', /^(passive\d?|passiveperception|percepcaopassiva)$/));
  campo('', /^(hd|hdtotal|size|tamanho)$/); // o site calcula: só marca como aproveitado
  resumo.insp = !!(folha.marca.inspiration || folha.marca.heroicinspiration || folha.marca.inspiracao);
}

/* nome, ataque e dano em campos separados: { número: { n, a, d, t, x } } */
function camposDeArma({ C, usados }) {
  const armas = {};
  leCamposDeAtaque(C, usados, armas);
  /* folha brasileira: 'Arma N', 'Bônus N' e 'Dano / Tipo N' em campos soltos */
  if (Object.keys(C).some(k => /^arma\d+$/.test(k)))
    Object.keys(C).forEach(k => {
      const m = k.match(/^(bonus|danotipo|dano)(\d+)$/);
      if (!m || !armas[m[2]]) return;
      usados.add(k);
      armas[m[2]][m[1] === 'bonus' ? 'a' : 'd'] = C[k].v;
    });
  return armas;
}
/* "Rapieira (Ferrão)": o apelido entre parênteses também vale para reconhecer a arma em outra linha */
function apelidosDeArma(armas) {
  const apelidos = [];
  Object.values(armas).forEach(arma => {
    const m = String(arma.n || '').match(/^(.+?)\s*\(([^)]{3,30})\)/);
    const modelo = m && achaNoTexto(m[1], listaDeArmasDoPdf());
    if (modelo && !achaNoTexto(m[2], listaDeArmasDoPdf())) apelidos.push([tiraAcentos(m[2]).trim(), modelo.k]);
  });
  return apelidos;
}

/* onde armas, magias e itens entram: { magia, arma, item, dinheiro } */
function coletores({ O: resumo }, apelidos) {
  const arma = w => {
    if (w && !resumo.armas.some(x => x.nome === w.nome) && resumo.armas.length < 20) resumo.armas.push(w);
  };
  const dinheiro = linha => leMoedaSolta(resumo, linha);
  return {
    arma,
    dinheiro,
    /* devolve o nome da magia se o texto for uma; preparada 0 = na lista, mas não preparada */
    magia(texto, preparada) {
      const nome = achaMagia(texto) || (/[-–=(]/.test(texto) ? achaMagia(String(texto).split(/\s*[-–=(]\s*/)[0]) : '');
      const magia = nome && !resumo.magias.some(x => x.n === nome) && MAGIAS_DND.porNome[nome.toLowerCase()];
      if (magia) resumo.magias.push({ n: magia.n, nv: magia.nv, p: preparada !== 0 });
      return nome;
    },
    item: (texto, quantidade) => leItemDaFolha(resumo, apelidos, arma, dinheiro, texto, quantidade)
  };
}

/* campos "Spell Name 12", "Magias": um nome por linha ou separados por vírgula */
function leCampoDeMagias({ C, marca }, { magia }, k) {
  const caixa = 'spellprepared' + (k.match(/\d+/) || [''])[0];
  const preparada = marca(caixa) === 0 && caixa in C ? 0 : 1;
  C[k].v.split(/[\n,;]+/).forEach(nome => {
    if (!/^=+/.test(nome)) magia(nome, preparada);
  });
}
function leCampoDeItem({ C, usados }, { item }, k, numero) {
  const quantidades = ['eqqty', 'itemqty', 'qty', 'quantidade'].map(q => q + numero).filter(q => C[q]);
  quantidades.forEach(q => usados.add(q));
  ['eqweight', 'itemweight'].forEach(q => usados.add(q + numero));
  item(C[k].v, quantidades.map(q => primeiroNumero(C[q].v)).find(Boolean));
}
/* caixa de texto com o equipamento todo */
function leCaixaDeEquipamento({ C, O }, { item }, k) {
  C[k].v
    .replace(/\(([^()\n]*)\n([^()]*)\)/g, '($1 $2)')
    .split(/\n|,(?![^(]*\))|;/)
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(texto => {
      if (texto.length <= 60) item(texto);
      else O.itens.push({ k: '', n: texto.slice(0, 90), q: 1 });
    });
}
/* caixa "Ataques e magias": cada linha pode ser arma, dinheiro, item ou nomes de magias */
function leCaixaDeAtaques({ C }, { arma, magia, item, dinheiro }, k) {
  C[k].v.split('\n').forEach(linha => {
    const achada = /\d+d\d+/.test(linha) && achaArma(linha.split(/[:+(]|\d+d/)[0], (linha.match(/\+\d+/) || [''])[0], linha);
    if (achada) {
      arma(achada);
      return;
    }
    if (dinheiro(linha)) return;
    const semPreco = linha.replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*(po|gp|g|pp|pc|kg)\b.*$/i, '').trim();
    if (semPreco && (piArmadura(semPreco) || (piItem(semPreco) || {}).k) && !achaMagia(semPreco)) item(semPreco);
    else linha.split(/[,;]/).forEach(nome => / /.test(nome.trim()) && magia(nome));
  });
}

/* armas, magias, itens e armadura, de todos os lugares em que a folha pode trazer */
function leEquipamentoEMagias(leitura) {
  const { D: folha, C: campos, O: resumo, usados, campo, rotulos, temCampos } = leitura;
  Object.assign(resumo, { armas: [], magias: [], itens: [], armadura: 'nenhuma', escudo: false });
  const armas = camposDeArma(leitura);
  leArmaduraEscritaNaCa(campo, resumo);
  const apelidos = apelidosDeArma(armas);
  const coleta = coletores(leitura, apelidos);
  Object.keys(armas)
    .sort((a, b) => a - b)
    .map(i => armas[i])
    .filter(w => w.n)
    .forEach(w => {
      if (!coleta.magia(w.n)) coleta.arma(achaArma(w.n, w.a, (w.d || '') + ' ' + (w.t || ''), w.x, apelidos));
    });
  /* magias e itens em campos próprios, depois as listas em caixas de texto */
  Object.keys(campos).forEach(k => {
    const numerado = k.match(/^(?:eq|equip|item|inventory|inventario|gear)(?:name|nome)?(\d+)(?:name|nome)?$/);
    let le = null;
    if (/^(spellname|spells?|magias?|truques?|turques?|cantrips?|spell\d+name)\d*$/.test(k) && !/slots|total|save/.test(k)) le = leCampoDeMagias;
    else if (numerado) le = leCampoDeItem;
    else if (/^(equipment|equipamentos?|inventory|inventario|treasure\d?|tesouro|gear|itens)$/.test(k)) le = leCaixaDeEquipamento;
    else if (/^(attacksspellcasting|attacks|ataques|ataquesemagias)$/.test(k)) le = leCaixaDeAtaques;
    if (!le) return;
    usados.add(k);
    le(leitura, coleta, k, numerado && numerado[1]);
  });
  Object.keys(campos)
    .filter(k => /^(spell|magia|sslots?)/.test(k))
    .forEach(k => usados.add(k));
  leItensSintonizados(campos, folha.marca, usados, resumo);
  if (!temCampos) leLinhasSoltas(rotulos, coleta.magia, coleta.arma);
  leMagiasDaFolha(folha, resumo);
  resumo.semLista = completaMagiasDescritas(leitura); // 025
  leTruquesNosTracos(resumo);
  resumo.cdM = primeiroNumero(campo('', /^spellsavedc\d?$/));
  resumo.atM = primeiroNumero(campo('', /^(spellattackbonus|spellatkbonus|spellattack)\d?$/));
  /* pacote já contado ("Flechas (20)" com 20) não multiplica de novo */
  resumo.itens.forEach(x => {
    const m = String(x.n || '').match(/\((\d+)\)\s*$/);
    if (m && +m[1] === +x.q) x.q = 1;
  });
}

/* dinheiro: peças de electro e platina viram prata e ouro */
function leDinheiro({ C, O, campo }) {
  const pecas = sigla => Math.max(0, primeiroNumero(campo('', new RegExp('^' + sigla + '$'))) || 0);
  const emIngles = 'gp' in C || 'cp' in C || !('po' in C || 'pc' in C);
  const [cobre, prata, electro, ouro, platina] = emIngles ? ['cp', 'sp', 'ep', 'gp', 'pp'] : ['pc', 'pp', 'pe', 'po', 'pl'];
  O.moedas = { pc: pecas(cobre), pp: pecas(prata) + 5 * pecas(electro), po: pecas(ouro) + 10 * pecas(platina) };
  for (const [k, v] of Object.entries(O.moedaTx || {})) O.moedas[k] = (O.moedas[k] || 0) + v;
}

function leIdiomasDaFolha({ D, C, O, usados }) {
  const texto = Object.keys(C)
    .filter(k => /lang|idioma/.test(k))
    .map(k => C[k].v)
    .join('\n');
  idiomasDaFolha(O, texto);
  leIdiomasDoBloco(D, O, texto);
  if (D.bloco) usados.add('languages');
}

/* "Talentos: Haki do Rei, Mantra": os que só existem na mesa viram características da ficha, para não se perderem nas anotações */
function talentosDaMesa({ D, C, O, usados }) {
  if (!D.bloco || !C.talentos || /[:\n]/.test(C.talentos.v)) return;
  const nomes = C.talentos.v.split(/\s*[,;]\s*/).map(n => n.replace(/[.\s]+$/, ''));
  if (nomes.some(n => n.length > 45)) return;
  usados.add('talentos');
  const achados = O.tal.map(k => tiraAcentos(O.talN[k] || TALENTOS_E_ITENS.T[k].n));
  nomes
    .filter(n => n.length > 2 && !achados.includes(tiraAcentos(n)) && !O.car.some(c => tiraAcentos(c.n) === tiraAcentos(n)))
    .forEach(n => O.car.push({ n, t: 'Talento escrito na ficha do PDF, sem descrição.' }));
}

/* o que sobrou com texto vai para as anotações, com o nome do campo */
function guardaNotas({ D, C, O, usados, temCampos }) {
  const notas = new Map();
  guardaCamposSemUso(C, usados, O, NOMES_DOS_BLOCOS(), notas);
  if (!temCampos) {
    const texto = linhasDoPdf(D.t)
      .map(g => g.s)
      .join('\n');
    if (texto) notas.set('Texto do PDF', texto.slice(0, 9000));
  }
  if ((!O.especie || O.espDaMesa) && O.espTx && D.bloco) notas.set('Espécie no PDF', O.espTx);
  (O.semLista || []).forEach(({ nome, def }) => notas.set('Magia no PDF: ' + nome, def.res));
  O.notas = [...notas].map(([t, x]) => ({ t: t.slice(0, 60), x: x.slice(0, 9000) }));
}

function pdfEntende(folha) {
  const leitura = abreLeitura(folha);
  const { C: campos, O: resumo, campo, duvidas, tudo } = leitura;
  resumo.nome = campo('nome', /^(charactername|nomedopersonagem|charname|nome|name|personagem)\d?$/);
  // título em versalete: a leitura da imagem só vê maiúsculas
  if (folha.imagem && resumo.nome === resumo.nome.toUpperCase())
    resumo.nome = resumo.nome
      .toLowerCase()
      .replace(/(^|[\s'’-])([a-zà-ú])/g, (_, antes, letra) => antes + letra.toUpperCase())
      .replace(/ (D[aeo]s?|E) /g, m => m.toLowerCase());
  resumo.jogador = campo('jogador', /^(playername|nomedojogador|jogador|player)$/);
  const especie = campo('especie', /^(race|species|raca|especie|racename|speciesname)$/);
  const antecedente = campo('bg', /^(background|antecedente)$/);
  resumo.sis = edicaoDaFolha(leitura);
  FOLHA_DO_PDF.sis = resumo.sis;
  leClassesDaFolha(leitura);
  leEspecieEAntecedente(leitura, especie, antecedente);
  resumo.alin = tendenciaPorExtenso(campo('alin', /^(alignment|alinhamento|tendencia)$/));
  Object.assign(resumo, { attr: {}, mod: {}, saves: {} });
  leAtributosDaFolha(leitura.rotulos, campo, duvidas, resumo);
  leProficiencia(leitura);
  const modificador = a => Math.floor((resumo.attr[a] - 10) / 2);
  const semCaixasNumeradas = Object.keys(campos).some(k => /^rb[a-z]/.test(k));
  const salvaguardas = [];
  leSalvaguardasDaFolha(campo, resumo, leitura.marca, salvaguardas, semCaixasNumeradas);
  marcaSalvaguardas(resumo, resumo.pb, modificador, salvaguardas);
  lePericiasDaFolha(leitura, modificador, semCaixasNumeradas);
  lePvECa(leitura);
  leEspacosDaFolha(leitura); // espaços de magia escritos na folha (022)
  confirmaGestaltPelosPv(leitura);
  leEquipamentoEMagias(leitura);
  resumo.def = folha.def;
  resumo.usos = folha.usos || [];
  const adepto = tudo.match(/(?:elemental adept|adepto elemental)\s*\(([^)]+)\)/i);
  resumo.ign = (adepto && TIPOS_DE_DANO.find(x => tiraAcentos(adepto[1]).includes(tiraAcentos(x)))) || '';
  const metamagias = Object.values(campos).filter(x => /metam/i.test(x.n));
  metamagiasNoTexto(resumo, tiraAcentos(metamagias.map(x => x.v).join('\n')));
  leDinheiro(leitura);
  resumo.xp = primeiroNumero(campo('', /^(xp|experiencepoints|pontosdeexperiencia|experience)$/)) || 0;
  leIdiomasDaFolha(leitura);
  leFerramentasDaFolha(campos, resumo); // ferramentas, estilo de luta e maestrias escritos por extenso
  leTalentosDaFolha(campos, resumo); // só linhas que são o nome, para não confundir com o texto
  talentosDaMesa(leitura);
  guardaNotas(leitura);
  escolheEspacosDoGestalt(resumo);
  resumo.dv = duvidas;
  resumo.lido = [resumo.nome, resumo.classes.length, resumo.especie, resumo.bg, resumo.semAt === 6 ? '' : 1, resumo.ca, resumo.pvMax].filter(Boolean).length;
  return resumo;
}
