/* ================= SW5e: TELA INICIAL =================
   O modo SW5e (PF.sis='sw5e') usa o motor do D&D com outro conteúdo (veja SISTEMAS em 10-nucleo/070-sistema-regras.js).
   Aqui fica o que é só dele na tela inicial:
   - o céu do canvas #swfundo: estrelas que cintilam e, num 20 natural, o salto para o hiperespaço;
   - o d20 holográfico (#swholo), que rola com um toque;
   - as telas "em construção" enquanto classes, espécies e poderes não chegam (etapas E1 a E4 em docs/frentes/sw5e.md).
   O céu liga e desliga junto com as brasas do D&D e a chuva do Cyberpunk (mesmo botão, mesma escolha de "menos movimento"). */

const CEU = { estrelas: [], largura: 0, altura: 0, escala: 1, quadro: 0, ultimo: 0, saltoAte: 0, saltoInicio: 0 };
const SALTO_MS = 1400;

function ceuPode() {
  return view === 'inicio' && modoSis() === 'sw5e' && !document.hidden && !brQuieto() && brLig() && !$('#loginTela');
}

/* uma estrela nasce perto do centro (no salto) ou em qualquer lugar do céu; x e y vão de -1 a 1, z é a proximidade */
function ceuEstrela(pertoDoCentro) {
  const raio = pertoDoCentro ? 0.15 : 1;
  return {
    x: (Math.random() * 2 - 1) * raio,
    y: (Math.random() * 2 - 1) * raio,
    z: 0.25 + Math.random() * 0.75,
    fase: Math.random() * 6.3,
    ritmo: 0.6 + Math.random() * 1.6
  };
}

function ceuMede() {
  const tela = $('#swfundo');
  CEU.escala = Math.min(1.5, devicePixelRatio || 1);
  CEU.largura = innerWidth;
  CEU.altura = innerHeight;
  tela.width = Math.round(CEU.largura * CEU.escala);
  tela.height = Math.round(CEU.altura * CEU.escala);
  const quantas = Math.min(320, Math.round((CEU.largura * CEU.altura) / 3200));
  CEU.estrelas = Array.from({ length: quantas }, () => ceuEstrela(false));
}

function ceuIni() {
  const tela = $('#swfundo');
  if (!tela) return;
  if (!ceuPode()) {
    ceuPara();
    return;
  }
  if (!CEU.estrelas.length || CEU.largura !== innerWidth || CEU.altura !== innerHeight) ceuMede();
  tela.classList.add('on');
  if (!CEU.quadro) {
    CEU.ultimo = performance.now();
    CEU.quadro = requestAnimationFrame(ceuPasso);
  }
}

function ceuPara() {
  if (CEU.quadro) cancelAnimationFrame(CEU.quadro);
  CEU.quadro = 0;
  const tela = $('#swfundo');
  if (tela) tela.classList.remove('on');
}

/* força do salto de 0 a 1: sobe rápido, segura e desacelera no fim */
function ceuForcaDoSalto(agora) {
  if (agora >= CEU.saltoAte) return 0;
  const t = (agora - CEU.saltoInicio) / SALTO_MS;
  if (t < 0.25) return t / 0.25;
  if (t < 0.7) return 1;
  return Math.max(0, (1 - t) / 0.3);
}

function ceuPasso(agora) {
  CEU.quadro = 0;
  if (!ceuPode()) {
    ceuPara();
    return;
  }
  const dt = Math.min(50, agora - CEU.ultimo);
  CEU.ultimo = agora;
  const ctx = $('#swfundo').getContext('2d'),
    L = CEU.largura,
    A = CEU.altura,
    cx = L / 2,
    cy = A / 2;
  const salto = ceuForcaDoSalto(agora);
  ctx.setTransform(CEU.escala, 0, 0, CEU.escala, 0, 0);
  ctx.clearRect(0, 0, L, A);
  /* sem salto, o céu quase não anda (só se afasta do centro bem devagar); no salto, as estrelas viram riscos */
  const velocidade = 0.000012 + salto * 0.0032;
  for (const e of CEU.estrelas) {
    const antesX = e.x,
      antesY = e.y;
    const fator = 1 + velocidade * dt * e.z * (salto ? 3 : 1);
    e.x *= fator;
    e.y *= fator;
    if (Math.abs(e.x) > 1.15 || Math.abs(e.y) > 1.15) Object.assign(e, ceuEstrela(salto > 0));
    const px = cx + e.x * cx,
      py = cy + e.y * cy;
    if (salto > 0.05) {
      const qx = cx + antesX * cx,
        qy = cy + antesY * cy,
        rastro = 1 + salto * 14;
      ctx.strokeStyle = `rgba(200,235,255,${0.35 + 0.5 * e.z})`;
      ctx.lineWidth = e.z * 1.6;
      ctx.beginPath();
      ctx.moveTo(px - (px - qx) * rastro, py - (py - qy) * rastro);
      ctx.lineTo(px, py);
      ctx.stroke();
    } else {
      const brilho = 0.35 + 0.65 * Math.abs(Math.sin((agora / 1000) * e.ritmo + e.fase));
      ctx.fillStyle = `rgba(230,240,255,${brilho * e.z})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.5 + e.z * 1.1, 0, 6.3);
      ctx.fill();
    }
  }
  CEU.quadro = requestAnimationFrame(ceuPasso);
}

function ceuSalta() {
  CEU.saltoInicio = performance.now();
  CEU.saltoAte = CEU.saltoInicio + SALTO_MS;
}

addEventListener('resize', () => {
  if (CEU.quadro) {
    CEU.estrelas = [];
    ceuIni();
  }
});

/* ---------- d20 holográfico ---------- */
const HOLO = { rolando: false, limpa: 0 };
function holoRola() {
  if (HOLO.rolando) return;
  const botao = $('#swholo'),
    numero = $('#swn');
  if (!botao || !numero) return;
  const resultado = rnd(20),
    calmo = brQuieto();
  HOLO.rolando = true;
  clearTimeout(HOLO.limpa);
  delete document.body.dataset.sw;
  botao.classList.remove('gira');
  void botao.offsetWidth;
  botao.classList.add('gira');
  /* enquanto gira, o número troca rápido; no fim fica o resultado */
  const troca = calmo
    ? 0
    : setInterval(() => {
        numero.textContent = rnd(20);
      }, 70);
  setTimeout(
    () => {
      clearInterval(troca);
      numero.textContent = resultado;
      HOLO.rolando = false;
      botao.classList.remove('gira');
      const fala = $('#d20fala');
      if (resultado === 20) {
        document.body.dataset.sw = 'vinte';
        if (!calmo) ceuSalta();
      } else if (resultado === 1) document.body.dataset.sw = 'um';
      if (fala) fala.textContent = 'Saiu ' + resultado + (resultado === 20 ? '. Salto para o hiperespaço!' : resultado === 1 ? '. O holograma falhou.' : '');
      HOLO.limpa = setTimeout(
        () => {
          delete document.body.dataset.sw;
        },
        resultado === 20 ? SALTO_MS + 400 : 1600
      );
    },
    calmo ? 0 : 700
  );
}

/* ---------- telas em construção ---------- */
const SW_OBRAS = {
  oficina: {
    titulo: 'Oficina do SW5e',
    texto:
      'Em breve a Oficina vai criar espécies, armas e poderes próprios para as suas mesas. ' +
      'Por enquanto, aqui você já estiliza o token dos seus personagens.'
  },
  tomo: {
    titulo: 'Holocron',
    texto: 'A enciclopédia do SW5e (classes, espécies, poderes da Força e de Tecnologia, equipamentos) ' + 'chega junto com o conteúdo.'
  }
};
function swObrasHTML(qual) {
  const o = SW_OBRAS[qual];
  return (
    `<section class="card swobras"><span class="ic" aria-hidden="true">★</span><h1>${esc(o.titulo)}</h1><p>${esc(o.texto)}</p>
    <div class="row"` +
    ` style="justify-content:center;gap:8px">` +
    `<a class="btn" href="#inicio">Voltar ao início</a><a class="btn ghost" href="#novidades">Ver novidades</a>` +
    `</div></section>`
  );
}

/* enquanto a Oficina do SW5e não chega, ela já mostra os tokens dos personagens de SW5e (a mesma tela do D&D) */
function swOficinaTokensHTML() {
  const lista = ftokHTML(true);
  return lista ? `<section class="sw-tokens">${lista}</section>` : '';
}

/* ---------- criação de ficha ---------- */
/* o rascunho do assistente de criação do D&D, já no mundo SW5e (regras de 2014, só o pacote sw5e) */
function swNovoRascunho() {
  return { ...newDraft(), sis: '2014', mundo: 'sw5e', packs: ['sw5e'], classe: 'sw_guerreiro', sk: '', especie: 'human', bg: 'soldier', re: [], bgSk: [] };
}

/* quem já abre o site no modo SW5e já baixa o bestiário (para a mesa ter os inimigos na hora) */
aoIniciar(() => {
  if (modoSis() === 'sw5e') carregaBestiarioSw();
});
