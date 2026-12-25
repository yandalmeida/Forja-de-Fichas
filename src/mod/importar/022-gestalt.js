/* ================= FICHAS GESTALT NO PDF =================
   Reconhece quem sobe em duas classes ao mesmo tempo (regra em 10-nucleo/054). Os sinais, do mais forte para o mais fraco:
   "//" ou "||" entre as classes, ou a palavra "gestalt"; o nível escrito; a proficiência; dados de vida em paralelo ("7d10/7d6");
   e, quando nada disso decide, os PV máximos. O que for só palpite fica em dourado na tela, com a dúvida 'gest'.
   Em O (o resumo): gest (0 ou 1), gestEsp (como contar os espaços) e classes[i].lado (0 ou 1). */

const SEPARA_LADOS = /\s*(?:\/\/|\|\|?)\s*/;

/* "Classe 2", "Nível 2" em campos próprios: junta tudo num texto só */
function textoDasClasses(campos, usados, primeiro) {
  const comNivel = (texto, numero) => {
    const doNivel = ['level', 'nivel'].map(nome => nome + numero).find(nome => campos[nome]);
    if (!doNivel) return texto;
    usados.add(doNivel);
    return /\d/.test(texto) ? texto : texto + ' ' + campos[doNivel].v;
  };
  const outras = Object.keys(campos).filter(k => /^(class|classe)\d$/.test(k) && !usados.has(k) && campos[k].v.trim());
  let texto = outras.length ? comNivel(primeiro, 1) : primeiro;
  outras.forEach(k => {
    if (texto.includes(campos[k].v)) return;
    usados.add(k);
    texto += ' / ' + comNivel(campos[k].v, k.slice(-1));
  });
  return texto;
}

/* lado de cada classe quando o texto separa os dois: "Guerreiro 5 / Ladino 3 // Mago 8" */
function poeLadosDoTexto(classes, texto) {
  const partes = String(texto || '')
    .split(SEPARA_LADOS)
    .filter(parte => /[a-z]/i.test(parte));
  if (partes.length !== 2) return;
  const lados = classes.map(classe => partes.findIndex(parte => parte.includes(classe.tx.trim())));
  if (!lados.includes(0) || !lados.includes(1) || lados.includes(-1)) return;
  classes.forEach((classe, i) => (classe.lado = lados[i]));
}
/* classe sem número escrito ("Feiticeiro // Paladino 7"): completa com o nível do personagem */
function completaNiveis(classes, nivelEscrito) {
  const semNivel = classes.filter(classe => !classe.n);
  if (classes.length < 2 || !semNivel.length) return;
  const comLados = classes.every(classe => classe.lado != null);
  const soma = lista => lista.reduce((total, classe) => total + classe.n, 0);
  const alvo = nivelEscrito || Math.max(...(comLados ? [0, 1].map(lado => soma(classes.filter(x => x.lado === lado))) : classes.map(x => x.n)));
  if (!alvo) return;
  if (comLados) semNivel.forEach(classe => (classe.n = Math.max(1, alvo - soma(classes.filter(x => x.lado === classe.lado && x !== classe)))));
  // "Guerreiro/Mago", nível 5, sem dizer quantos de cada: só faz sentido em gestalt
  else if (semNivel.length === classes.length) semNivel.forEach(classe => (classe.n = alvo));
  else if (semNivel.length === 1 && nivelEscrito > soma(classes)) semNivel[0].n = nivelEscrito - soma(classes);
}

const somaDosNiveis = O => O.classes.reduce((total, classe) => total + (+classe.n || 0), 0) || 1;
/* os lados: os escritos ou a divisão mais parecida */
function niveisDosLados(O) {
  const escritos = O.classes.every(classe => classe.lado != null);
  const lados = escritos ? O.classes.map(classe => classe.lado) : repartEmLados(O.classes.map(classe => +classe.n || 1));
  return [0, 1].map(lado => O.classes.reduce((total, classe, i) => total + (lados[i] === lado ? +classe.n || 1 : 0), 0));
}
const nivelNaFolha = O => (O.gest ? Math.max(...niveisDosLados(O)) : somaDosNiveis(O));
function reparteClassesDaFolha(O) {
  if (O.classes.length > 1 && O.classes.some(classe => classe.lado == null)) {
    const lados = repartEmLados(O.classes.map(classe => +classe.n || 1));
    O.classes.forEach((classe, i) => (classe.lado = lados[i]));
  }
}

/* 1 é gestalt, 0 não é, null não dá para saber só com isto */
function sinalDeGestalt({ O, tudo }) {
  const [a, b] = niveisDosLados(O);
  const alto = Math.max(a, b);
  const soma = somaDosNiveis(O);
  if (O.classes.every(classe => classe.lado != null) || /\bgestalt\b/i.test(tudo.replace(/.ncora gestalt/gi, ''))) return 1; // Âncora Gestalt é uma característica
  if (a !== b) return 0; // sem o sinal escrito, os dois lados têm de estar no mesmo nível
  if (soma > 20) return 1;
  if (O.nivelEscrito === alto) return 1;
  if (O.nivelEscrito === soma) return 0;
  if (O.pbEscrito && proficienciaNoNivel(alto) !== proficienciaNoNivel(soma)) return O.pbEscrito === proficienciaNoNivel(alto) ? 1 : 0;
  const paralelos = tudo.match(/\b(\d+)d(?:6|8|10|12)\s*\/\s*(\d+)d(?:6|8|10|12)\b/i);
  return paralelos && +paralelos[1] === alto && +paralelos[2] === alto ? 1 : null;
}
function decideGestalt(leitura) {
  const { O } = leitura;
  const sinal = O.classes.length > 1 ? sinalDeGestalt(leitura) : 0;
  O.gest = sinal ? 1 : 0;
  O.gestIncerto = sinal === null;
  if (O.gest) reparteClassesDaFolha(O);
}
/* sem outro sinal, ganha a conta de PV que chega mais perto do que está escrito */
function confirmaGestaltPelosPv({ O, duvidas }) {
  if (!O.gestIncerto || !O.pvMax) return;
  const con = Math.floor((O.attr.con - 10) / 2);
  const ficha = { classes: O.classes.map(({ c, n }) => ({ c, n })), sis: O.sis };
  const conta = gest => pvDosDados({ ficha: { ...ficha, gest }, m: { con } });
  const distancia = gest => Math.abs(conta(gest) - O.pvMax);
  if (distancia(1) >= distancia(0)) return;
  O.gest = 1;
  duvidas.add('gest');
  reparteClassesDaFolha(O);
}

/* ---- espaços de magia escritos na folha: campos (SlotsTotal 19 a 27 na oficial) ou "1º círculo (4 espaços)" no texto ---- */
const CIRCULOS_POR_EXTENSO = ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'setimo', 'oitavo', 'nono'];
function leEspacosDaFolha({ C, O, tudo }) {
  const espacos = [];
  Object.keys(C).forEach(k => {
    const achado = k.match(/^(?:spell)?slotstotal(\d+)$/);
    const circulo = achado && (+achado[1] >= 19 ? +achado[1] - 18 : +achado[1]);
    const total = achado && primeiroNumero(C[k].v);
    if (circulo >= 1 && circulo <= 9 && total > 0) espacos[circulo - 1] = total;
  });
  const noTexto = /(\d|[a-z]+)\D{0,3}\s*(?:circulo|level|nivel)\s*[:(–-]\s*(\d{1,2})\s*(?:espacos?|slots?)/g;
  for (const [, qual, total] of tiraAcentos(tudo).matchAll(noTexto)) {
    const circulo = +qual || CIRCULOS_POR_EXTENSO.indexOf(qual) + 1;
    if (circulo >= 1 && circulo <= 9 && +total > 0) espacos[circulo - 1] = espacos[circulo - 1] || +total;
  }
  if (espacos.length) O.espacos = Array.from(espacos, n => n || 0);
}
/* entre os três jeitos de contar, o que dá os números da folha */
function escolheEspacosDoGestalt(O) {
  if (!O.gest || !O.espacos) return;
  const classes = O.classes.filter(classe => classe.c);
  const contas = modo => {
    const ficha = pdfCria(JSON.parse(JSON.stringify({ ...O, classes, gestEsp: modo, dv: 0 })));
    return calcula(ficha).slots;
  };
  const erros = modo => {
    const slots = contas(modo);
    return Array.from({ length: 9 }, (_, i) => ((slots[i] || 0) === (O.espacos[i] || 0) ? 0 : 1)).reduce((a, b) => a + b, 0);
  };
  O.gestEsp = Object.keys(ESPACOS_DO_GESTALT).sort((a, b) => erros(a) - erros(b))[0];
}

/* ---- a tela "Confira a ficha" ---- */
function caixaDoGestaltHTML(O, classes) {
  const mais = classes.length < 4 ? `<button class="btn sm" data-a="piclasse">+ Outra classe</button>` : '';
  if (classes.length < 2) return `<div class="pigestalt">${mais}</div>`;
  const conjuram = classes.filter(({ c }) => c && CLASSES[c].cast && !/^pact/.test(CLASSES[c].cast));
  return (
    `<div class="pigestalt"><label class="pigest${O.dv.has('gest') ? ' piq' : ''}">` +
    `<input type="checkbox" id="pi-gest" data-pi="gest"${O.gest ? ' checked' : ''}> ` +
    `<span>Personagem gestalt: sobe nas duas classes ao mesmo tempo. É de nível ` +
    `${O.gest ? `<b>${nivelNaFolha(O)}</b>, não ${somaDosNiveis(O)}` : `<b>${somaDosNiveis(O)}</b>; marcado, seria ${Math.max(...niveisDosLados(O))}`}</span></label>` +
    (O.gest && classes.length > 2
      ? classes
          .map(
            (classe, i) =>
              `<div class="row"><span>${esc(classe.c ? CLASSES[classe.c].n : 'Classe ' + (i + 1))}</span><div class="seg">` +
              [0, 1]
                .map(lado => `<button data-a="pilado" data-i="${i}" data-v="${lado}" class="${classe.lado === lado ? 'on' : ''}">Lado ${lado + 1}</button>`)
                .join('') +
              `</div></div>`
          )
          .join('')
      : '') +
    (O.gest && conjuram.length > 1
      ? `<label for="pi-gestEsp">Espaços de magia dos dois lados</label><select id="pi-gestEsp" data-pi="gestEsp">` +
        Object.entries(ESPACOS_DO_GESTALT)
          .map(([valor, texto]) => `<option value="${valor}"${(O.gestEsp || '') === valor ? ' selected' : ''}>${texto}</option>`)
          .join('') +
        `</select>`
      : '') +
    `${mais}</div>`
  );
}
Object.assign(act, {
  piclasse() {
    const O = FOLHA_DO_PDF.R;
    if (!O.classes.length) O.classes.push({ c: '', n: 1, sk: '' });
    O.classes.push({ c: '', n: +O.classes[0].n || 1, sk: '', ...(O.gest ? { lado: 1 } : {}) });
    pdfTela();
  },
  pilado(botao) {
    FOLHA_DO_PDF.R.classes[+botao.dataset.i].lado = +botao.dataset.v;
    pdfTela();
  }
});
