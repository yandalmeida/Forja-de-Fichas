/* ---------- PDF que é imagem: foto, escaneamento ou "Imprimir em PDF" do Windows, que desenha as letras ----------
   Reconhece as letras no próprio aparelho (Tesseract, lib/ocr); nada sai dele. O resultado entra em folha.t, no mesmo formato do texto de um PDF comum, e
   daí em diante o caminho é o de sempre (piBloco...).
   São duas passadas por página: a primeira, rápida, acha onde há colunas de texto; a segunda lê cada coluna recortada, sem a arte em volta, que
   viraria letra falsa. O negrito sai da espessura do traço, porque é ele que separa os rótulos e as magias preparadas. */
const PONTOS_DA_PASSADA_RAPIDA = 120;
const PONTOS_DA_LEITURA = 250;
const PAGINAS_DE_IMAGEM = 12;
const LEITURA_DE_IMAGEM = { parar: false };

/* ---- a imagem ---- */
/* canal verde: vinho e preto ficam escuros, o pergaminho fica claro */
function cinzaDaImagem(rgba) {
  const cinza = new Uint8ClampedArray(rgba.length / 4);
  for (let i = 0; i < cinza.length; i++) cinza[i] = rgba[i * 4 + 1];
  return cinza;
}
/* média numa janela quadrada em volta de cada ponto, por somas acumuladas */
function mediaEmVolta(cinza, largura, altura, raio) {
  const passo = largura + 1;
  const soma = new Float64Array(passo * (altura + 1));
  for (let y = 0; y < altura; y++) {
    let linha = 0;
    for (let x = 0; x < largura; x++) {
      linha += cinza[y * largura + x];
      soma[(y + 1) * passo + x + 1] = soma[y * passo + x + 1] + linha;
    }
  }
  const media = new Float32Array(cinza.length);
  for (let y = 0; y < altura; y++) {
    const cima = Math.max(0, y - raio);
    const baixo = Math.min(altura, y + raio + 1);
    for (let x = 0; x < largura; x++) {
      const esquerda = Math.max(0, x - raio);
      const direita = Math.min(largura, x + raio + 1);
      const total = soma[baixo * passo + direita] - soma[cima * passo + direita] - soma[baixo * passo + esquerda] + soma[cima * passo + esquerda];
      media[y * largura + x] = total / ((baixo - cima) * (direita - esquerda));
    }
  }
  return media;
}
/* divide pelo papel em volta: a textura do pergaminho some e a letra continua escura */
function limpaPapel(cinza, largura, altura, raio) {
  const media = mediaEmVolta(cinza, largura, altura, raio);
  const limpa = new Uint8ClampedArray(cinza.length);
  for (let i = 0; i < cinza.length; i++) limpa[i] = ((cinza[i] / Math.max(1, media[i]) - 0.4) / 0.52) * 255;
  return limpa;
}
async function desenhaPagina(pagina, pontos) {
  const vista = pagina.getViewport({ scale: pontos / 72 });
  const tela = document.createElement('canvas');
  tela.width = Math.round(vista.width);
  tela.height = Math.round(vista.height);
  const pincel = tela.getContext('2d', { willReadFrequently: true });
  pincel.fillStyle = '#fff';
  pincel.fillRect(0, 0, tela.width, tela.height);
  await pagina.render({ canvasContext: pincel, viewport: vista }).promise;
  const { width: largura, height: altura } = tela;
  const limpa = limpaPapel(cinzaDaImagem(pincel.getImageData(0, 0, largura, altura).data), largura, altura, Math.round(pontos * 0.12));
  tela.width = tela.height = 0; // devolve a memória, que no celular é pouca
  return { limpa, largura, altura };
}
/* um pedaço da página limpa, como imagem para o leitor de letras */
function recorta({ limpa, largura }, { x0, y0, x1, y1 }) {
  const tela = document.createElement('canvas');
  tela.width = x1 - x0;
  tela.height = y1 - y0;
  const pincel = tela.getContext('2d');
  const imagem = pincel.createImageData(tela.width, tela.height);
  for (let y = y0, k = 0; y < y1; y++)
    for (let x = x0; x < x1; x++, k += 4) {
      imagem.data[k] = imagem.data[k + 1] = imagem.data[k + 2] = limpa[y * largura + x];
      imagem.data[k + 3] = 255;
    }
  pincel.putImageData(imagem, 0, 0);
  return tela;
}

/* ---- as colunas ---- */
const linhasLidas = blocos => (blocos || []).flatMap(b => b.paragraphs).flatMap(p => p.lines);
const palavraBoa = ({ confidence, text }) => confidence > 72 && /[A-Za-zÀ-ú]{3,}/.test(text);
/* palavras vizinhas da mesma linha; um vão grande separa (a outra coluna, a arte do fundo) */
function pedacosDeLinha(linhas) {
  const pedacos = [];
  linhas.forEach(({ words }) => {
    let atual = null;
    words.forEach(palavra => {
      const { x0, x1, y0, y1 } = palavra.bbox;
      if (atual && x0 - atual.x1 < Math.max(14, (y1 - y0) * 1.3)) {
        Object.assign(atual, { x1: Math.max(atual.x1, x1), y0: Math.min(atual.y0, y0), y1: Math.max(atual.y1, y1) });
        atual.palavras.push(palavra);
      } else pedacos.push((atual = { x0, x1, y0, y1, palavras: [palavra] }));
    });
  });
  return pedacos;
}
/* junta em colunas os pedaços confiáveis que ficam um embaixo do outro */
function achaColunas(linhas, altura) {
  const colunas = [];
  pedacosDeLinha(linhas)
    .filter(({ palavras }) => palavras.filter(palavraBoa).length >= Math.max(1, palavras.length / 2))
    .sort((a, b) => a.y0 - b.y0)
    .forEach(pedaco => {
      const coluna = colunas.find(c => {
        const emComum = Math.min(c.x1, pedaco.x1) - Math.max(c.x0, pedaco.x0);
        return emComum > Math.min(c.x1 - c.x0, pedaco.x1 - pedaco.x0) / 2 && pedaco.y0 - c.y1 < altura * 0.12;
      });
      if (!coluna) colunas.push({ ...pedaco, quantas: pedaco.palavras.length });
      else {
        coluna.x0 = Math.min(coluna.x0, pedaco.x0);
        coluna.x1 = Math.max(coluna.x1, pedaco.x1);
        coluna.y1 = Math.max(coluna.y1, pedaco.y1);
        coluna.quantas += pedaco.palavras.length;
      }
    });
  return colunas.filter(({ quantas }) => quantas >= 4);
}

/* ---- as palavras ---- */
/* espessura do traço: 2 × área ÷ contorno. Negrito fica uns 45% mais grosso que o texto comum do mesmo tamanho */
function espessuraDoTraco({ limpa, largura }, { x0, y0, x1, y1 }) {
  const tinta = (x, y) => limpa[y * largura + x] < 128;
  let area = 0;
  let contorno = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (!tinta(x, y)) continue;
      area++;
      if (!tinta(x - 1, y) || !tinta(x + 1, y) || !tinta(x, y - 1) || !tinta(x, y + 1)) contorno++;
    }
  return contorno ? (2 * area) / contorno : 0;
}
const mediana = lista => lista.slice().sort((a, b) => a - b)[lista.length >> 1] || 0;
const PALAVRAS_CURTAS = /^(a|à|e|é|o|ó|u|cd|ca|pv|um|de|do|da|em|no|na|os|as|ao|se|ou|eu|po|pp|pc|ex|ii|iii|iv)$/i;
/* sobra da arte ou marcador de lista nas pontas: "| +", "Ai)", "«". Número, "2x", sigla entre parênteses e palavra de verdade ficam */
function sobraNaPonta({ text, confidence }) {
  if (!/[A-Za-zÀ-ú0-9]/.test(text)) return true;
  if (text.length > 3 || /^\d{1,3}x$/i.test(text)) return false;
  if (/^[\d(+]/.test(text)) return confidence < 60;
  return confidence < (PALAVRAS_CURTAS.test(text.replace(/[.,;:)\]]/g, '')) || text.length > 2 ? 50 : 85);
}
/* a sigla que abre a linha no recuo do texto ("CD de Feitiço") fica, mesmo mal lida */
const ehFileiraDeNumeros = palavras => palavras.filter(p => /^\d{1,2}(\D|$)/.test(p.text)).length > 3;
function semSobras(palavras, comecaNoRecuo = () => false) {
  if (ehFileiraDeNumeros(palavras)) return palavras; // os valores dos atributos: um que falte viraria 10
  const abreALinha = ({ text, bbox }) => /^[A-ZÀ-Ú]{2}$/.test(text) && comecaNoRecuo(bbox.x0);
  let de = 0;
  let ate = palavras.length;
  while (de < ate && sobraNaPonta(palavras[de]) && !abreALinha(palavras[de])) de++;
  while (ate > de && sobraNaPonta(palavras[ate - 1])) ate--;
  return palavras.slice(de, ate);
}
/* borda esquerda do texto: o menor x em que várias linhas começam. O que fica inteiro antes dela é arte ou marcador de lista */
function bordaEsquerda(linhas) {
  const comecos = linhas
    .map(l => semSobras(l))
    .filter(l => l.length > 1)
    .map(l => l[0].bbox.x0)
    .sort((a, b) => a - b);
  const minimo = Math.max(3, comecos.length * 0.08);
  return comecos.find(x => comecos.filter(outro => Math.abs(outro - x) < 8).length >= minimo) || 0;
}
/* "e Detectar Magia": o marcador lido como letra, quando a palavra seguinte é que começa no recuo da lista */
const semMarcadorSolto = (palavras, comecaNoRecuo) =>
  palavras.length > 1 && palavras[0].text.length === 1 && comecaNoRecuo(palavras[1].bbox.x0) ? palavras.slice(1) : palavras;
/* linha sem palavra boa ainda vale se começa no recuo das outras ("Luz", sozinha numa lista) ou se é uma fileira de números (os atributos) */
const linhaConfiavel = (palavras, comecaNoRecuo) =>
  !palavras.some(p => /[—_]{3}/.test(p.text)) && // um friso da arte, lido como traços
  (palavras.some(palavraBoa) ||
    ehFileiraDeNumeros(palavras) ||
    (/[A-Za-zÀ-ú]{3}/.test(palavras.map(p => p.text).join('')) && comecaNoRecuo(palavras[0].bbox.x0)));
/* palavra pouco confiável, depois de um vão largo no fim da linha, é o desenho ao lado */
function semArteNoFim(palavras) {
  const corte = palavras.findIndex((p, i) => i > 0 && p.bbox.x0 - palavras[i - 1].bbox.x1 > 45 && palavras.slice(i).every(q => q.confidence < 75));
  return corte > 0 ? palavras.slice(0, corte) : palavras;
}
/* "2xAdaga" e "l0xpotes": a quantidade grudada no nome */
const separaQuantidade = texto =>
  texto.replace(/^([lI|\d][\dlOo]{0,2})x(?=[A-Za-zÀ-ú]{3})/, (_, numero) => numero.replace(/[lI|]/g, '1').replace(/[Oo]/g, '0') + 'x ');
/* "131)": o parêntese do modificador lido como nada. Só separa quando a conta do atributo fecha (13 dá +1) */
const separaModificador = texto =>
  texto.replace(/^(\d{1,2})(\d)\)$/, (inteiro, valor, modificador) => (Math.floor((valor - 10) / 2) === +modificador ? `${valor}(${modificador})` : inteiro));
/* marcador de lista lido como letra ("e Tinta", "1 Mochila"): um sinal curto que se repete no mesmo x, com o texto sempre no mesmo recuo */
function tiraMarcadores(linhas) {
  const curtas = linhas.filter(l => l.length > 1 && l[0].text.length < 3 && l[1].bbox.x0 - l[0].bbox.x1 > 4);
  const recuo = mediana(curtas.map(l => l[1].bbox.x0));
  const deLista = curtas.filter(l => Math.abs(l[1].bbox.x0 - recuo) < 9);
  const temSinal = deLista.some(l => !/[A-Za-z0-9]/.test(l[0].text));
  const mesmaLetra = deLista.every(l => /^[eo]$/.test(l[0].text) && /^[A-ZÀ-Ú\d]/.test(l[1].text)); // a bolinha vira "e" ou "o" na lista toda
  if (deLista.length < 3 || !(temSinal || mesmaLetra)) return linhas;
  return linhas.map(l => (deLista.includes(l) && !/^\d+x$/i.test(l[0].text) ? l.slice(1) : l));
}
/* altura do "x" da linha: não muda com acento nem com letra comprida, e nos títulos em versalete é bem maior */
function alturaDaLetra({ rowAttributes: medida, bbox }) {
  const { rowHeight = bbox.y1 - bbox.y0, ascenders = 0, descenders = 0 } = medida || {};
  return Math.max(4, rowHeight - ascenders - descenders);
}

async function lePaginaDeImagem(leitor, pagina, numero) {
  const rapida = await desenhaPagina(pagina, PONTOS_DA_PASSADA_RAPIDA);
  await leitor.setParameters({ tessedit_pageseg_mode: '3' });
  const { data } = await leitor.recognize(recorta(rapida, { x0: 0, y0: 0, x1: rapida.largura, y1: rapida.altura }), {}, { blocks: true, text: false });
  const colunas = achaColunas(linhasLidas(data.blocks), rapida.altura);
  if (!colunas.length) return [];
  const nitida = await desenhaPagina(pagina, PONTOS_DA_LEITURA);
  const escala = PONTOS_DA_LEITURA / PONTOS_DA_PASSADA_RAPIDA;
  const paraPagina = 72 / PONTOS_DA_LEITURA;
  await leitor.setParameters({ tessedit_pageseg_mode: '4' });
  const textos = [];
  for (const coluna of colunas) {
    const corte = {
      x0: Math.max(0, Math.round((coluna.x0 - 9) * escala)),
      x1: Math.min(nitida.largura, Math.round((coluna.x1 + 17) * escala)),
      y0: Math.max(0, Math.round((coluna.y0 - 34) * escala)),
      y1: Math.min(nitida.altura, Math.round((coluna.y1 + 76) * escala))
    };
    const lida = await leitor.recognize(recorta(nitida, corte), {}, { blocks: true, text: false });
    const todas = linhasLidas(lida.data.blocks);
    const medidas = new Map(todas.flatMap(l => l.words.map(palavra => [palavra, l])));
    const linhas = tiraMarcadores(todas.map(l => l.words.filter(p => p.text.trim())));
    const borda = bordaEsquerda(linhas);
    const recuos = linhas
      .map(l => semSobras(l))
      .filter(l => l.some(palavraBoa))
      .map(l => l[0].bbox.x0);
    const comecaNoRecuo = x => recuos.filter(outro => Math.abs(outro - x) < 8).length > 2;
    linhas
      .map(l =>
        semMarcadorSolto(
          l.filter(p => p.bbox.x1 > borda),
          comecaNoRecuo
        )
      )
      .map(l => semArteNoFim(semSobras(l, comecaNoRecuo)))
      .filter(l => l.length && linhaConfiavel(l, comecaNoRecuo))
      .flat()
      .forEach(palavra => {
        const { x0, x1, y0, y1 } = palavra.bbox;
        const linha = medidas.get(palavra);
        const caixa = { x0: x0 + corte.x0, x1: x1 + corte.x0, y0: y0 + corte.y0, y1: y1 + corte.y0 };
        const altura = alturaDaLetra(linha);
        textos.push({
          p: numero,
          s: separaModificador(separaQuantidade(palavra.text)),
          x: caixa.x0 * paraPagina,
          y: (nitida.altura - corte.y0 - (linha.baseline.y0 + linha.baseline.y1) / 2) * paraPagina,
          w: (x1 - x0) * paraPagina,
          h: (altura * paraPagina) / 0.5,
          linha,
          traco: /[a-zà-ú]{2}/i.test(palavra.text) ? espessuraDoTraco(nitida, caixa) : 0
        });
      });
  }
  return marcaNegrito(textos);
}
/* separa as espessuras em dois grupos, no maior salto; um grupo só (página toda igual) devolve Infinity */
function limiteDoNegrito(espessuras) {
  const emOrdem = espessuras.slice().sort((a, b) => a - b);
  let limite = Infinity;
  let maior = 0;
  const folga = Math.max(2, Math.floor(emOrdem.length * 0.02)); // uma medida estranha sozinha não faz um grupo
  for (let i = folga; i <= emOrdem.length - folga; i++) {
    const fino = mediana(emOrdem.slice(0, i));
    const grosso = mediana(emOrdem.slice(i));
    const salto = emOrdem[i] - emOrdem[i - 1];
    if (grosso > fino * 1.22 && salto > maior) {
      maior = salto;
      limite = (emOrdem[i] + emOrdem[i - 1]) / 2;
    }
  }
  return limite;
}
/* linha só de maiúsculas e números parece mais alta do que é: a tabela de atributos e o dinheiro nunca são título */
const SIGLAS_DE_ATRIBUTO = /\b(FOR|DES|CON|INT|SAB|CAR|STR|DEX|WIS|CHA)\b/g;
const nuncaEhTitulo = texto =>
  /^(FOR|DES|CON|INT|SAB|CAR|STR|DEX|WIS|CHA) ?\(/.test(texto) || // "SAB(+4)": o fim da lista de perícias
  (texto.match(SIGLAS_DE_ATRIBUTO) || []).length > 3 ||
  (texto.match(/(^|\s)\d{1,2}(?=\s|\(|$)/g) || []).length > 3 ||
  /\d\s*(PO|PP|PC|GP|SP|CP)\b/.test(texto);
function acertaAlturas(textos, corpo) {
  const porLinha = new Map();
  textos.forEach(t => porLinha.set(t.linha, [...(porLinha.get(t.linha) || []), t]));
  porLinha.forEach(daLinha => {
    if (nuncaEhTitulo(daLinha.map(t => t.s).join(' '))) daLinha.forEach(t => (t.h = Math.min(t.h, corpo)));
  });
}
/* a fileira de valores embaixo de FOR DES CON INT SAB CAR: se há um valor para cada nome, casa pela ordem (as colunas da imagem nem sempre
   ficam alinhadas) e refaz o modificador pela conta, porque o "+1" pequeno costuma sair "41" ou "l" */
const porX = (a, b) => a.x - b.x;
function casaAtributos(textos) {
  const nomes = textos.filter(t => /^(FOR|DES|CON|INT|SAB|CAR|STR|DEX|WIS|CHA)$/.test(t.s)).sort(porX);
  const daFileira = nomes.filter(t => t.linha === (nomes[0] || {}).linha);
  if (daFileira.length !== 6) return;
  const [{ y, h, x }] = daFileira;
  const direita = daFileira[5].x + 40;
  const embaixo = textos.filter(t => y - t.y > 2 && y - t.y < h * 2.6 && t.x > x - 12 && t.x < direita).sort(porX);
  const valores = embaixo.filter(t => /^\d/.test(t.s));
  if (valores.length !== 6) return;
  valores.forEach((t, i) => {
    const valor = +t.s.match(/^\d{1,2}/)[0];
    const modificador = Math.floor((valor - 10) / 2);
    Object.assign(t, { s: `${valor}(${modificador < 0 ? '' : '+'}${modificador})`, x: daFileira[i].x, w: daFileira[i].w });
  });
  embaixo.filter(t => /^\(/.test(t.s)).forEach(t => textos.splice(textos.indexOf(t), 1));
}
/* f: 'titulo', 'negrito' ou 'comum'. Palavra sem medida (número, sinal) segue a próxima da mesma linha, ou a anterior; o número que fecha a linha é o valor do rótulo */
function marcaNegrito(textos) {
  const corpo = mediana(textos.map(t => t.h));
  acertaAlturas(textos, corpo);
  casaAtributos(textos);
  const ehTitulo = t => t.h > corpo * 1.2;
  const limite = limiteDoNegrito(textos.filter(t => t.traco && !ehTitulo(t)).map(t => t.traco));
  const tipo = t => (ehTitulo(t) ? 'titulo' : t.traco ? (t.traco > limite ? 'negrito' : 'comum') : '');
  return textos.map((t, i) => {
    const { traco, linha, ...texto } = t;
    const daLinha = textos.slice(i).find(o => o.linha !== linha || tipo(o));
    const antes = textos
      .slice(0, i)
      .reverse()
      .find(o => o.linha !== linha || tipo(o));
    const depois = daLinha && daLinha.linha === linha ? tipo(daLinha) : '';
    const doAnterior = antes && antes.linha === linha ? tipo(antes) : '';
    const valorDoRotulo = !depois && doAnterior === 'negrito' && /^[+\d]/.test(t.s); // "Classe de Armadura 13": só o rótulo é negrito
    const f = tipo(t) || depois || (valorDoRotulo ? '' : doAnterior) || 'comum';
    return { ...texto, f };
  });
}

/* ---- o leitor ---- */
const enderecoDoLeitor = qual => new URL((window.OCR_URL || {})[qual] || 'lib/ocr/' + qual, document.baseURI).href;
async function abreLeitorDeImagem() {
  const { default: Tesseract } = await import(enderecoDoLeitor('tesseract.esm.min.js'));
  return new Promise((abriu, falhou) => {
    Tesseract.createWorker('por', 1, {
      workerPath: enderecoDoLeitor('worker.min.js'),
      corePath: enderecoDoLeitor('tesseract-core-simd-lstm.wasm.js'),
      langPath: enderecoDoLeitor('por.traineddata.gz').replace(/\/[^/]*$/, ''), // ele mesmo acrescenta o nome do arquivo
      workerBlobURL: false,
      cacheMethod: 'none',
      errorHandler: falhou // sem isto, uma falha ao abrir deixaria a tela esperando para sempre
    }).then(abriu, falhou);
  });
}
function mostraAndamento(pagina, total) {
  const lugar = $('#pist');
  if (!lugar) return;
  lugar.innerHTML =
    `Esta ficha é uma imagem. Reconhecendo as letras: <b>página ${pagina} de ${total}</b>.` +
    `<span class="mute" style="display:block;margin-top:8px;font-size:14px">Tudo acontece no seu aparelho e pode levar um ou dois minutos.</span>` +
    `<progress max="${total}" value="${pagina - 1}" style="width:100%;margin-top:12px"></progress>` +
    (pagina > 1 ? `<span class="row" style="margin-top:12px"><button class="btn" data-a="piparar">Parar e usar o que já leu</button></span>` : '');
}
/* lê as páginas e põe o texto em folha.t; folha.imagem = 1 avisa a conferência */
async function leImagemDoPdf(doc, folha) {
  LEITURA_DE_IMAGEM.parar = false;
  const total = Math.min(doc.numPages, PAGINAS_DE_IMAGEM);
  mostraAndamento(1, total);
  let leitor;
  try {
    leitor = await abreLeitorDeImagem();
  } catch (erro) {
    console.warn('leitor de imagem', erro);
    throw { m: 'Essa ficha é uma imagem, e não consegui carregar o leitor de letras. Confira sua conexão e tente de novo.' };
  }
  try {
    const textos = [];
    for (let numero = 1; numero <= total && !LEITURA_DE_IMAGEM.parar && $('#pist'); numero++) {
      mostraAndamento(numero, total);
      textos.push(...(await lePaginaDeImagem(leitor, await doc.getPage(numero), numero)));
    }
    folha.t = textos.slice(0, 6000);
    folha.imagem = 1;
  } finally {
    leitor.terminate();
  }
}
Object.assign(act, {
  piparar(botao) {
    LEITURA_DE_IMAGEM.parar = true;
    botao.disabled = true;
    botao.textContent = 'Terminando esta página…';
  }
});
