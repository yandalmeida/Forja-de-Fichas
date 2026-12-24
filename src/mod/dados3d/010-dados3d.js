/* ================= DADOS 3D =================
   Mostra os dados caindo na tela, com física (biblioteca dice-box-threejs, em lib/dados3d.js).
   O resultado NÃO vem daqui: quem sorteia é o rnd() do site, e a biblioteca só faz cada dado parar na face já sorteada
   (notação "2d20@14,7"). Assim a rolagem continua justa e igual para todos na mesa.
   A biblioteca (~550 KB) só é baixada na primeira rolagem com os dados 3D ligados. */

const FACES_COM_DADO = [4, 6, 8, 10, 12, 20];
const MAXIMO_DE_DADOS = 20; // uma Bola de Fogo crítica tem 16d6; mais que isso vira poluição na tela
const TEMPO_NA_TELA = 2600; // ms que os dados ficam parados antes de sumir

let caixa = null;
let carregando = null;
let corAtual = '';
let tempoDeSumir = 0;
let rolando = Promise.resolve();

// o palco cobre a tela inteira e deixa os cliques passarem (os dados são só para ver)
function palco() {
  let el = document.getElementById('dados3d');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dados3d';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  return el;
}

// os dados usam a cor de destaque do tema atual (muda com o tema e com o sistema). As variáveis do tema usam
// light-dark(...), que o canvas não entende: a cor é lida já resolvida, num elemento de teste, e passada em hexadecimal.
function corResolvida(variavel, reserva) {
  const teste = document.createElement('i');
  teste.style.cssText = 'position:absolute;visibility:hidden;color:var(' + variavel + ')';
  document.body.appendChild(teste);
  const rgb = (getComputedStyle(teste).color.match(/[\d.]+/g) || []).map(Number);
  teste.remove();
  if (rgb.length < 3) return reserva;
  return (
    '#' +
    rgb
      .slice(0, 3)
      .map(v => Math.round(v).toString(16).padStart(2, '0'))
      .join('')
  );
}
function coresDoTema() {
  const fundo = corResolvida('--acc', '#b4532a');
  const tinta = corResolvida('--accInk', '#ffffff');
  return { name: 'forja-' + fundo + tinta, foreground: tinta, background: fundo, outline: fundo, texture: 'none', material: 'plastic' };
}

async function preparaCaixa() {
  if (caixa) return caixa;
  if (!carregando) {
    carregando = (async () => {
      const endereco = new URL(window.DADOS3D_URL || 'lib/dados3d.js', location.href).href;
      const { default: DiceBox } = await import(endereco);
      palco();
      const cores = coresDoTema();
      const nova = new DiceBox('#dados3d', {
        sounds: false,
        shadows: true,
        theme_customColorset: cores,
        gravity_multiplier: 400,
        baseScale: 100,
        strength: 1
      });
      await nova.initialize();
      corAtual = cores.background;
      caixa = nova;
      return nova;
    })().catch(erro => {
      carregando = null;
      throw erro;
    });
  }
  return carregando;
}

// [{faces:20, valores:[14,7]}, ...] → "2d20+1d6@14,7,3", sem dados que a biblioteca não tem (d2, d100...)
export function notacao(grupos) {
  const validos = grupos.filter(g => FACES_COM_DADO.includes(g.faces) && g.valores.length);
  const partes = [];
  const valores = [];
  let total = 0;
  for (const g of validos) {
    const cabem = g.valores.slice(0, MAXIMO_DE_DADOS - total);
    if (!cabem.length) break;
    total += cabem.length;
    partes.push(cabem.length + 'd' + g.faces);
    valores.push(...cabem.map(v => Math.min(g.faces, Math.max(1, v))));
  }
  return partes.length ? partes.join('+') + '@' + valores.join(',') : '';
}

// lê o detalhe de uma rolagem do site ("2d20[14,7] maior +5", "8d6[3,<s>1</s>,6]") e devolve os grupos de dados
export function gruposDoDetalhe(detalhe) {
  const texto = String(detalhe || '').replace(/<[^>]*>/g, '');
  const grupos = [];
  const padrao = /(\d*)d(\d+)\[([\d,\s]+)\]/g;
  let achado;
  while ((achado = padrao.exec(texto))) {
    const valores = achado[3]
      .split(',')
      .map(v => parseInt(v, 10))
      .filter(v => v > 0);
    grupos.push({ faces: +achado[2], valores });
  }
  return grupos;
}

// rola na tela; as rolagens que chegam juntas entram em fila para não se atropelarem
export function rolar(grupos) {
  const texto = notacao(grupos);
  if (!texto) return Promise.resolve(false);
  rolando = rolando.then(() => rolarAgora(texto)).catch(() => false);
  return rolando;
}

async function rolarAgora(texto) {
  const caixa = await preparaCaixa();
  const cores = coresDoTema();
  if (cores.background !== corAtual) {
    corAtual = cores.background;
    await caixa.updateConfig({ theme_customColorset: cores });
  }
  clearTimeout(tempoDeSumir);
  const el = palco();
  el.classList.add('on');
  const resultado = await caixa.roll(texto);
  tempoDeSumir = setTimeout(() => {
    el.classList.remove('on');
    setTimeout(() => caixa.clearDice(), 400);
  }, TEMPO_NA_TELA);
  return resultado;
}

// para os testes: as faces que ficaram para cima na última rolagem
export function ultimasFaces() {
  if (!caixa || !caixa.diceList) return [];
  return caixa.diceList.map(d => d.getLastValue().value);
}
