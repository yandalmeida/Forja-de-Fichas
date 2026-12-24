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
function abreLeitura(D) {
  if (!Object.keys(D.c).length) piMolde(D) || piBloco(D);
  const C = D.c;
  const temCampos = Object.keys(C).length > 0;
  const rotulos = piRotulos(temCampos ? { t: [] } : D);
  const usados = new Set();
  const textos = [...Object.values(C).map(x => x.v)].join('\n') + '\n' + D.t.map(i => i.s).join('\n');
  return {
    D,
    C,
    temCampos,
    rotulos,
    usados,
    duvidas: new Set(),
    tudo: textos,
    O: { fonte: D.bloco ? 'bloco' : D.molde ? 'molde' : temCampos ? 'campos' : 'texto', n: D.n },
    /* o valor do primeiro campo com um desses nomes; sem campos, o que estava perto do rótulo no texto */
    campo(rotulo, nomes) {
      const achado = Object.keys(C).find(k => nomes.test(k));
      if (achado === undefined) return rotulos.C[rotulo] || '';
      usados.add(achado);
      return C[achado].v;
    },
    /* caixinha: 2 especialista, 1 marcada, 0 vazia, null não existe */
    marca(nome) {
      if (nome in D.marca) return D.marca[nome];
      if (!(nome in C)) return null;
      usados.add(nome);
      if (/^(p|x|1|yes|sim|•|●|o|v|✓|✔)$/i.test(C[nome].v)) return 1;
      return /^(e|2)$/i.test(C[nome].v) ? 2 : 0;
    }
  };
}

function leClassesDaFolha({ C, O, campo, duvidas, tudo }) {
  const nivel = primeiroNumero(campo('nivel', /^(level|nivel|characterlevel|charlevel|totallevel)$/));
  const subclasse = campo('sub', /^(subclass|subclasse|archetype|arquetipo)$/);
  O.clsTx = campo('classe', /^(class|classe|classlevel|classelevel|classenivel|classeenivel|classes|classandlevel)\d?$/);
  O.classes = piClasses(O.clsTx, nivel, subclasse, O.sis);
  O.classes.forEach(classe => completaSubclassePeloCampo(C, duvidas, O, classe));
  /* subclasse pelos nomes das características que só ela tem */
  const texto = ' ' + tiraAcentos(tudo).replace(/[^a-z0-9]+/g, ' ') + ' ';
  O.classes.forEach(classe => procuraSubclasseNoTexto(duvidas, O, texto, classe));
}

const nomesDoPdf = lista => lista.split('|').map(x => x.split('='));
function leEspecieEAntecedente({ D, O, duvidas }, especie, antecedente) {
  const especies = O.sis === '2014' ? PHB_2014.RACAS : ESPECIES;
  const antecedentes = O.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES;
  O.car = D.car || [];
  O.espTx = especie;
  const nomesDeEspecie = Object.entries(especies).map(([k, v]) => [v.n.replace(/\s*\(.*\)$/, ''), k]);
  const achada = achaNoTexto(especie, [...nomesDoPdf(PI_ESPECIE), ...nomesDeEspecie]);
  O.especie = achada ? especieNaEdicao(O, especies, achada.k) : '';
  if (!O.especie && especie && especie.length < 40) O.espNova = especie.replace(/\s+/g, ' ').trim();
  if (achada && O.especie !== achada.k) duvidas.add('especie');
  O.bgTx = antecedente;
  const nomesDeAntecedente = Object.entries(antecedentes).map(([k, v]) => [v.n, k]);
  const { k } = achaNoTexto(antecedente, [...nomesDoPdf(PI_ANTECEDENTE), ...nomesDeAntecedente]) || {};
  O.bg = [k, k + '24'].find(chave => antecedentes[chave]) || '';
}

function tendenciaPorExtenso(escrita) {
  const texto = tiraAcentos(escrita);
  if (!texto) return '';
  const ordem = /lawful|leal|^l[gne]$/.test(texto) ? 'Leal' : /chaotic|caotic|^c[gne]$/.test(texto) ? 'Caótica' : /neutr|^n/.test(texto) ? 'Neutra' : '';
  const moral = /good|bo[am]|[lcn]g$/.test(texto) ? 'Boa' : /evil|ma[lu]|ma$|[lcn]e$/.test(texto) ? 'Má' : 'Neutra';
  if (!ordem) return texto.slice(0, 30);
  return ordem === 'Neutra' && moral === 'Neutra' ? 'Neutra' : ordem + ' e ' + moral;
}

/* bônus de proficiência; se ele só bate com a maior classe (e não com a soma), a ficha é gestalt */
function leProficiencia({ O, campo }) {
  const niveis = O.classes.map(x => x.n);
  const somaDosNiveis = niveis.reduce((total, n) => total + n, 0) || 1;
  const maior = Math.max(1, ...niveis);
  const noNivel = n => 2 + Math.floor((n - 1) / 4);
  const escrito = primeiroNumero(campo('pb', /^(profbonus|proficiencybonus|bonusdeproficiencia|proficiencia|profbonus2)$/));
  const pareceGestalt = escrito ? escrito === noNivel(maior) && escrito !== noNivel(somaDosNiveis) : somaDosNiveis > 20;
  O.gest = niveis.length > 1 && pareceGestalt ? 1 : 0;
  O.pb = escrito >= 2 && escrito <= 9 ? escrito : noNivel(O.gest ? maior : somaDosNiveis);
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
  const { D, O } = r;
  O.skills = {};
  O.lk = {};
  const lidas = PERICIAS.map(pericia => lePericiaDaFolha(r, pericia, modificador, semCaixasNumeradas));
  const folhaDizEspecialista = lidas.some(x => x.temEspecialista);
  const temMarcas = lidas.some(x => x.marca > 0);
  lidas.forEach(pericia => {
    const { k, sobra, marca, especialista } = pericia;
    if (temMarcas && !marca && !especialista) return;
    const outro = D.bloco && outroAtributoDaPericia(r, pericia, modificador, folhaDizEspecialista);
    if (outro) {
      O.skills[k] = 1;
      (O.skA = O.skA || {})[k] = outro;
    } else if (especialista || marca === 2 || (!folhaDizEspecialista && sobra != null && sobra >= 2 * O.pb)) O.skills[k] = 2;
    else if (marca || (sobra != null && sobra >= O.pb)) O.skills[k] = 1;
  });
}

function lePvECa({ D, O, campo }) {
  const ate = (valor, minimo, maximo) => (valor > minimo && valor < maximo ? valor : null);
  O.ca = ate(primeiroNumero(campo('ca', /^(ac|armorclass|armourclass|ca|classedearmadura)$/)), 4, 41);
  const nomesDoMaximo = /^(hpmax|maxhp|hitpointmaximum|hitpointsmax|maxhitpoints|pvmax|pvmaximo|pontosdevidamaximos|maximodepontosdevida|maximumhp)$/;
  const maximo = primeiroNumero(campo('pvmax', nomesDoMaximo));
  O.pvAt = primeiroNumero(campo('pvatual', /^(hpcurrent|currenthp|currenthitpoints|pvatual|pvatuais|pontosdevidaatuais|pontosdevida|hp|pv)$/));
  O.pvTp = primeiroNumero(campo('', /^(hptemp|temphp|temporaryhitpoints|pvtemp|pvtemporarios|pontosdevidatemporarios)$/)) || 0;
  O.pvMax = ate(maximo, 0, 2000) || ate(O.pvAt, 0, 2000);
  /* bloco com atual acima do máximo: a diferença são PV temporários */
  if (D.bloco && O.pvMax && O.pvAt > O.pvMax && !O.pvTp) {
    O.pvTp = O.pvAt - O.pvMax;
    O.pvAt = O.pvMax;
  }
  O.desl = campo('desl', /^(speed|deslocamento|walkingspeed|walkspeed)$/);
  O.ini = primeiroNumero(campo('', /^(initiative|init|iniciativa)$/));
  O.pas = primeiroNumero(campo('', /^(passive\d?|passiveperception|percepcaopassiva)$/));
  campo('', /^(hd|hdtotal|size|tamanho)$/); // o site calcula: só marca como aproveitado
  O.insp = !!(D.marca.inspiration || D.marca.heroicinspiration || D.marca.inspiracao);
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
function coletores({ O }, apelidos) {
  const arma = w => {
    if (w && !O.armas.some(x => x.nome === w.nome) && O.armas.length < 20) O.armas.push(w);
  };
  const dinheiro = linha => leMoedaSolta(O, linha);
  return {
    arma,
    dinheiro,
    /* devolve o nome da magia se o texto for uma; preparada 0 = na lista, mas não preparada */
    magia(texto, preparada) {
      const nome = achaMagia(texto) || (/[-–=(]/.test(texto) ? achaMagia(String(texto).split(/\s*[-–=(]\s*/)[0]) : '');
      const magia = nome && !O.magias.some(x => x.n === nome) && MAGIAS_DND.porNome[nome.toLowerCase()];
      if (magia) O.magias.push({ n: magia.n, nv: magia.nv, p: preparada !== 0 });
      return nome;
    },
    item: (texto, quantidade) => leItemDaFolha(O, apelidos, arma, dinheiro, texto, quantidade)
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
function leEquipamentoEMagias(r) {
  const { D, C, O, usados, campo, rotulos, temCampos } = r;
  Object.assign(O, { armas: [], magias: [], itens: [], armadura: 'nenhuma', escudo: false });
  const armas = camposDeArma(r);
  leArmaduraEscritaNaCa(campo, O);
  const apelidos = apelidosDeArma(armas);
  const coleta = coletores(r, apelidos);
  Object.keys(armas)
    .sort((a, b) => a - b)
    .map(i => armas[i])
    .filter(w => w.n)
    .forEach(w => {
      if (!coleta.magia(w.n)) coleta.arma(achaArma(w.n, w.a, (w.d || '') + ' ' + (w.t || ''), w.x, apelidos));
    });
  /* magias e itens em campos próprios, depois as listas em caixas de texto */
  Object.keys(C).forEach(k => {
    const numerado = k.match(/^(?:eq|equip|item|inventory|inventario|gear)(?:name|nome)?(\d+)(?:name|nome)?$/);
    let le = null;
    if (/^(spellname|spells?|magias?|truques?|turques?|cantrips?|spell\d+name)\d*$/.test(k) && !/slots|total|save/.test(k)) le = leCampoDeMagias;
    else if (numerado) le = leCampoDeItem;
    else if (/^(equipment|equipamentos?|inventory|inventario|treasure\d?|tesouro|gear|itens)$/.test(k)) le = leCaixaDeEquipamento;
    else if (/^(attacksspellcasting|attacks|ataques|ataquesemagias)$/.test(k)) le = leCaixaDeAtaques;
    if (!le) return;
    usados.add(k);
    le(r, coleta, k, numerado && numerado[1]);
  });
  Object.keys(C)
    .filter(k => /^(spell|magia|sslots?)/.test(k))
    .forEach(k => usados.add(k));
  leItensSintonizados(C, D.marca, usados, O);
  if (!temCampos) leLinhasSoltas(rotulos, coleta.magia, coleta.arma);
  leMagiasDaFolha(D, O);
  leTruquesNosTracos(O);
  O.cdM = primeiroNumero(campo('', /^spellsavedc\d?$/));
  O.atM = primeiroNumero(campo('', /^(spellattackbonus|spellatkbonus|spellattack)\d?$/));
  /* pacote já contado ("Flechas (20)" com 20) não multiplica de novo */
  O.itens.forEach(x => {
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
  if (!O.especie && O.espTx && D.bloco) notas.set('Espécie no PDF', O.espTx);
  O.notas = [...notas].map(([t, x]) => ({ t: t.slice(0, 60), x: x.slice(0, 9000) }));
}

function pdfEntende(D) {
  const r = abreLeitura(D);
  const { C, O, campo, duvidas, tudo } = r;
  O.nome = campo('nome', /^(charactername|nomedopersonagem|charname|nome|name|personagem)\d?$/);
  O.jogador = campo('jogador', /^(playername|nomedojogador|jogador|player)$/);
  const especie = campo('especie', /^(race|species|raca|especie|racename|speciesname)$/);
  const antecedente = campo('bg', /^(background|antecedente)$/);
  O.sis = edicaoDaFolha(r);
  FOLHA_DO_PDF.sis = O.sis;
  leClassesDaFolha(r);
  leEspecieEAntecedente(r, especie, antecedente);
  O.alin = tendenciaPorExtenso(campo('alin', /^(alignment|alinhamento|tendencia)$/));
  Object.assign(O, { attr: {}, mod: {}, saves: {} });
  leAtributosDaFolha(r.rotulos, campo, duvidas, O);
  leProficiencia(r);
  const modificador = a => Math.floor((O.attr[a] - 10) / 2);
  const semCaixasNumeradas = Object.keys(C).some(k => /^rb[a-z]/.test(k));
  const salvaguardas = [];
  leSalvaguardasDaFolha(campo, O, r.marca, salvaguardas, semCaixasNumeradas);
  marcaSalvaguardas(O, O.pb, modificador, salvaguardas);
  lePericiasDaFolha(r, modificador, semCaixasNumeradas);
  lePvECa(r);
  leEquipamentoEMagias(r);
  O.def = D.def;
  O.usos = D.usos || [];
  const adepto = tudo.match(/(?:elemental adept|adepto elemental)\s*\(([^)]+)\)/i);
  O.ign = (adepto && TIPOS_DE_DANO.find(x => tiraAcentos(adepto[1]).includes(tiraAcentos(x)))) || '';
  const metamagias = Object.values(C).filter(x => /metam/i.test(x.n));
  metamagiasNoTexto(O, tiraAcentos(metamagias.map(x => x.v).join('\n')));
  leDinheiro(r);
  O.xp = primeiroNumero(campo('', /^(xp|experiencepoints|pontosdeexperiencia|experience)$/)) || 0;
  leIdiomasDaFolha(r);
  leFerramentasDaFolha(C, O); // ferramentas, estilo de luta e maestrias escritos por extenso
  leTalentosDaFolha(C, O); // só linhas que são o nome, para não confundir com o texto
  guardaNotas(r);
  O.dv = duvidas;
  O.lido = [O.nome, O.classes.length, O.especie, O.bg, O.semAt === 6 ? '' : 1, O.ca, O.pvMax].filter(Boolean).length;
  return O;
}
