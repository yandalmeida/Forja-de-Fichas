/* ================= ATAQUES E MAGIAS NO PAINEL DE COMBATE =================
   Na vez de quem joga, as armas e as magias da ficha aparecem no painel. Os botões fazem o mesmo que os da ficha (act.atk e act.cast).
   Sem alvo marcado, tocar na arma liga a "mira": o mapa destaca quem está no alcance e o próximo toque num token ataca. */

/* ---- mira ---- */
const armaDaMira = () => {
  const mira = MAPA.mira;
  const ficha = mira && ehMinhaVez() ? minhaFicha() : null;
  return ficha ? (ficha.armas || [])[mira.arma] : null;
};
/* por que esta arma não pega neste token ('' = pega) */
function foraDoAlcance(token, arma) {
  const eu = meuTokenNaCena();
  return eu ? avisoDoAtaque(eu, token, alcanceDoGolpe(minhaFicha(), arma)) : '';
}
function inimigosNaTela() {
  const eu = meuTokenNaCena();
  if (!eu) return [];
  return [...MAPA.toks.values()].filter(token => token.id !== eu.id && tokenAparece(token) && estaDePe(token) && opostos(token, eu));
}
function marcaDaMira(el, token) {
  const arma = armaDaMira();
  const eu = arma && meuTokenNaCena();
  const inimigo = !!eu && token.id !== eu.id && estaDePe(token) && opostos(token, eu);
  const pega = inimigo && !foraDoAlcance(token, arma);
  el.classList.toggle('miraSim', pega);
  el.classList.toggle('miraNao', !!eu && token.id !== eu.id && !pega);
}
function redesenhaMira() {
  desenhaMapaTokens();
  desenhaIniciativa();
}
function encerraMira() {
  if (!MAPA.mira) return;
  MAPA.mira = null;
  redesenhaMira();
}
/* com a mira ligada, o toque num token ataca; true se o toque já foi usado */
function miraEscolhe(id) {
  const arma = armaDaMira();
  const eu = arma && meuTokenNaCena();
  if (!eu || !id) return false;
  const indice = MAPA.mira.arma;
  MAPA.mira = null;
  if (id === eu.id) {
    redesenhaMira();
    return false;
  }
  MAPA.lastTap = null; // um segundo toque rápido não desmarca o alvo
  marcaAlvos([id]);
  ataca(indice);
  return true;
}
/* na captura e sem passar adiante: o mesmo Esc não pode também sair do modo imersivo */
document.addEventListener(
  'keydown',
  evento => {
    if (evento.key !== 'Escape' || !MAPA.mira) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    encerraMira();
  },
  true
);

/* ---- armas ---- */
function ataca(indice) {
  idDaFichaAberta = minhaFicha().id; // o ataque usa a ficha aberta
  act.atk({ dataset: { v: String(indice) } });
}
function atacaPeloPainel(indice) {
  const ficha = minhaFicha();
  if (!ficha || !(ficha.armas || [])[indice]) return;
  if (MAPA.mira && MAPA.mira.arma === indice) {
    encerraMira();
    return;
  }
  if (MAPA.alvos.size || !ehMinhaVez() || !inimigosNaTela().length) {
    MAPA.mira = null;
    ataca(indice);
    return;
  }
  MAPA.sel = null;
  MAPA.mira = { arma: indice };
  redesenhaMira();
}
function ataqueNoPainelHTML(ficha, contas, arma, indice, alvos) {
  const conta = contaDoAtaque(ficha, arma, contas);
  const extras = extrasDoAtaque(ficha, contas, arma, conta);
  const acerto = comSinal(conta.hit + extras.hit) + (extras.hitD.length ? '+' + extras.hitD.join('+') : '');
  const dano = juntaDano(conta.dmg, extras.e);
  const mirando = !!MAPA.mira && MAPA.mira.arma === indice;
  const aviso = alvos.length === 1 ? foraDoAlcance(alvos[0], arma) : '';
  return (
    `<button class="atkb${mirando ? ' on' : ''}" data-a="atkmapa" data-v="${indice}" aria-pressed="${mirando}" title="Atacar com ${esc(arma.nome)}">` +
    `<b>${esc(nomeDaPilha(arma))}</b><span>${esc(acerto)}</span><small>${esc(dano)} ${esc(tipoDeDanoDaArma(ficha, arma) || '')}` +
    (aviso ? `<em>${esc(aviso)}</em>` : '') +
    `</small></button>`
  );
}
function tituloDosAtaquesHTML(alvos) {
  if (armaDaMira()) return `<div class="atkt mirando"><b>Toque em quem atacar</b><button class="btn sm" data-a="mirafim">Cancelar</button></div>`;
  if (alvos.length === 1) return `<div class="atkt"><b>Atacar ${esc(nomeVisto(alvos[0]))}</b></div>`;
  if (alvos.length) return `<div class="atkt"><b>Atacar ${alvos.length} alvos</b></div>`;
  return `<div class="atkt"><b>Atacar</b><small class="mute">escolha a arma e toque no inimigo</small></div>`;
}

/* ---- magias ---- */
/* o que dá para conjurar agora: truques e magias preparadas (quem não prepara, como o bruxo, vê todas) */
function magiasProntas(ficha) {
  const magias = (ficha.magias || []).map((magia, indice) => ({ magia, indice, nivel: +magia.nv || 0 }));
  const prepara = magias.some(m => m.nivel && m.magia.prep);
  return magias
    .filter(m => !formaImpedeMagia(ficha, m.magia)) // Forma Selvagem (mod/ficha/256)
    .filter(m => !m.nivel || !prepara || m.magia.prep || m.magia.livre)
    .sort((a, b) => a.nivel - b.nivel || a.indice - b.indice);
}
const NOME_DO_TEMPO = { ac: 'ação', bo: 'ação bônus', re: 'reação' };
function magiaNoPainelHTML(ficha, { magia, indice, nivel }) {
  const circulo = nivel ? nivel + 'º' : ehSw(ficha) ? 'à vontade' : 'truque';
  const tempo = NOME_DO_TEMPO[tipoDeAcaoDaMagia(magiaDoCatalogo(ficha, magia.nome))];
  return (
    `<button class="atkb" data-a="castmapa" data-v="${indice}"><b>${esc(magia.nome)}</b>` +
    `<small>${esc([circulo, tempo].filter(Boolean).join(' · '))}</small></button>`
  );
}
function magiasNoPainelHTML(ficha) {
  const prontas = magiasProntas(ficha);
  if (!prontas.length) return '';
  const aberto = !!MAPA.magiasAb;
  return (
    `<button class="btn sm atkm" data-a="magpainel" aria-expanded="${aberto}">✨ ${ehSw(ficha) ? 'Poderes' : 'Magias'} (${prontas.length}) ${aberto ? '▴' : '▾'}</button>` +
    (aberto ? prontas.map(pronta => magiaNoPainelHTML(ficha, pronta)).join('') : '')
  );
}
function conjuraPeloPainel(indice) {
  const ficha = minhaFicha();
  if (!ficha || !(ficha.magias || [])[indice]) return;
  MAPA.mira = null;
  idDaFichaAberta = ficha.id;
  act.cast({ dataset: { v: String(indice) } });
}

/* Alvo que some do mapa ou cai deixa de ser alvo, e o fim da luta limpa as marcas: antes, o próximo ataque ia para um morto.
   Personagem caído continua marcado (é quem se cura), e também a criatura que já estava caída ao ser marcada. No Cyberpunk, 0 PV ainda luta. */
const ALVOS_DE_PE = new Set();
let haviaLuta = false;
function cuidaDosAlvosMarcados() {
  if (!SESSAO || !MAPA.toks.size) return;
  const acabou = haviaLuta && !iniciativaLigada();
  haviaLuta = iniciativaLigada();
  const ficam = [...MAPA.alvos].filter(id => {
    const token = MAPA.toks.get(id);
    if (!token || acabou) return false;
    if (token.membro || mesaEhCyberpunk(SESSAO)) return true;
    if (!semVida(token)) ALVOS_DE_PE.add(id);
    return !semVida(token) || !ALVOS_DE_PE.has(id);
  });
  ALVOS_DE_PE.forEach(id => !ficam.includes(id) && ALVOS_DE_PE.delete(id));
  if (ficam.length !== MAPA.alvos.size) marcaAlvos(ficam);
}
function armasNoPainelHTML(token, ficha, contas) {
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(alvo => alvo && alvo.id !== token.id);
  const armas = (ficha.armas || [])
    .map((arma, i) =>
      arma.ativa === false || !armaServeNaForma(ficha, arma) ? '' : ataqueNoPainelHTML(ficha, contas, arma, i, alvos) + noChaoHTML(ficha, arma, i)
    )
    .join('');
  return armas ? tituloDosAtaquesHTML(alvos) + armas : '';
}
function ataquesNoPainelHTML(token) {
  const ficha = token.membro === usuarioLogado.id ? minhaFicha() : null;
  if (!ficha || ehCpr(ficha) || incapacitadoPor(token)) return '';
  const armas = armasNoPainelHTML(token, ficha, calcula(ficha));
  const magias = magiasNoPainelHTML(ficha);
  return armas || magias ? `<div class="atks">${armas}${magias}</div>` : '';
}
