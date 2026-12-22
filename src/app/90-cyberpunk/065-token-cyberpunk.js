/* ================= TOKEN DE CYBERPUNK =================
   Mesmo modelo do token do D&D (f.tokImg, f.tokAnel {e: estilo, w: espessura, g: efeito, c2: segunda cor}, cor principal em f.tema.anel),
   então a mesa já desenha o token igual em qualquer sistema. Aqui só mudam o editor (Oficina de Cyberpunk e aba Personagem)
   e as molduras, com cara de Cyberpunk: viram as classes an-<estilo> do anel (anelCls), como as do D&D. */

const CP_MOLDURAS = [
  ['neon', 'Neon'], ['hex', 'Hexágono'], ['hud', 'Mira HUD'], ['circuito', 'Circuito'], ['glitch', 'Glitch'],
  ['cromo', 'Cromo'], ['scan', 'Varredura'], ['solido', 'Simples'], ['sem', 'Sem moldura'],
];
const CP_MOLDURA_EFEITOS = [['', 'Nenhum'], ['brilho', 'Brilho'], ['pulsa', 'Pulsante']];

/* estilos das molduras: entram pelo script para não pesar a página inicial */
{
  const estilo = document.createElement('style');
  estilo.textContent = `
.tkr.an-neon{background:transparent!important;box-shadow:0 0 0 2px var(--a),0 0 10px 2px var(--a),inset 0 0 8px 1px var(--b)!important}
.tkr.an-hex,.tkr.an-hex .tki{clip-path:polygon(25% 3%,75% 3%,99% 50%,75% 97%,25% 97%,1% 50%);border-radius:0!important}
.tkr.an-hex{background:linear-gradient(135deg,var(--a),var(--b))!important}
.tkr.an-hud{background:linear-gradient(var(--a),var(--a)) 0 0/28% 3px no-repeat,linear-gradient(var(--a),var(--a)) 0 0/3px 28% no-repeat,
 linear-gradient(var(--a),var(--a)) 100% 0/28% 3px no-repeat,linear-gradient(var(--a),var(--a)) 100% 0/3px 28% no-repeat,
 linear-gradient(var(--b),var(--b)) 0 100%/28% 3px no-repeat,linear-gradient(var(--b),var(--b)) 0 100%/3px 28% no-repeat,
 linear-gradient(var(--b),var(--b)) 100% 100%/28% 3px no-repeat,linear-gradient(var(--b),var(--b)) 100% 100%/3px 28% no-repeat!important;
 border-radius:6%!important;box-shadow:none!important}
.tkr.an-circuito{background:repeating-conic-gradient(var(--a) 0 6deg,transparent 6deg 14deg,var(--b) 14deg 18deg,transparent 18deg 30deg)!important;
 box-shadow:0 0 8px 1px var(--a)!important}
.tkr.an-glitch{background:var(--a)!important;box-shadow:-3px 0 0 #ff2a6d,3px 0 0 #05d9e8!important;animation:cpglitch 2.6s steps(1) infinite}
@keyframes cpglitch{0%,86%,100%{transform:none}88%{transform:translate(2px,-1px) skewX(6deg)}91%{transform:translate(-2px,1px)}94%{transform:translate(1px,0) skewX(-4deg)}}
.tkr.an-cromo{background:conic-gradient(#e5e7eb,#475569,#f8fafc,var(--a),#e5e7eb,#334155,#f1f5f9)!important}
.tkr.an-scan{background:conic-gradient(from var(--ang),transparent 0 70%,var(--a) 92%,var(--b))!important;box-shadow:0 0 0 2px var(--a),0 0 12px var(--a)!important;
 animation:angira 2.4s linear infinite}
@media (prefers-reduced-motion:reduce){.tkr.an-glitch,.tkr.an-scan{animation:none}}
#cpTokEd .cptokprev{display:flex;gap:18px;align-items:center;justify-content:center;padding:18px;margin-bottom:10px;border-radius:12px;
 background:linear-gradient(rgb(5 217 232/.08) 1px,transparent 1px) 0 0/16px 16px,linear-gradient(90deg,rgb(5 217 232/.08) 1px,transparent 1px) 0 0/16px 16px,#0b0f1a}
#cpTokEd .seg{width:auto;flex-wrap:wrap}`;
  document.head.appendChild(estilo);
}

function cpTokMeus() {
  return Object.values(fichas)
    .filter(f => !f.deleted && ehCpr(f) && f.id !== RO_ID && (ME ? f.dono === ME : !f.dono))
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
}

function cpTokListaHTML() {
  const lista = cpTokMeus();
  if (!lista.length) {
    return '<div class="ofv"><h2>👤 Tokens</h2><p>Crie um personagem de Cyberpunk para estilizar o token dele na mesa.</p></div>';
  }
  const cartoes = lista.map(f => {
    const moldura = (CP_MOLDURAS.find(m => m[0] === (f.tokAnel || {}).e) || ['', 'Simples'])[1];
    const imagem = f.tokImg ? 'imagem própria' : f.foto ? 'usando o retrato' : 'sem imagem';
    return `<div class="card fc" data-a="cpTokEd" data-id="${esc(f.id)}" role="button" tabindex="0" style="display:flex;gap:12px;align-items:center">
      ${tokPrevHTML(f, 64)}<div style="min-width:0"><b>${esc(f.nome || 'Sem nome')}</b>
      <div class="mute" style="font-size:13px">${imagem} · moldura ${esc(moldura.toLowerCase())}</div>
      <div style="font-size:13px;color:var(--acc);font-weight:700;margin-top:2px">✨ Estilizar token</div></div></div>`;
  }).join('');
  return `<h3 style="margin:18px 0 8px">Tokens dos meus personagens</h3>
    <p class="mute" style="font-size:14px;margin:0 0 10px">O token aparece em qualquer mesa de Cyberpunk em que você jogar com o personagem. Sem imagem própria, a mesa usa o retrato.</p>
    <div class="list">${cartoes}</div>`;
}

function cpTokEdHTML(id) {
  const f = fichas[id];
  if (!f) return '';
  const anel = f.tokAnel || {};
  const cor = okHex(anelCor(f) || temaCor(f), '#05d9e8');
  const botoes = (chave, opcoes, atual) => `<div class="seg">${opcoes.map(([valor, nome]) => {
    const ligado = (atual || '') === valor || (!atual && valor === opcoes[0][0]);
    return `<button data-a="ftokan" data-id="${esc(id)}" data-k="${chave}" data-v="${valor}" class="${ligado ? 'on' : ''}">${nome}</button>`;
  }).join('')}</div>`;
  const imagem = `<label class="btn sm" style="cursor:pointer">🖼 ${f.tokImg ? 'Trocar imagem' : 'Enviar imagem'}<input type="file" accept="image/*" hidden data-ftok="${esc(id)}"></label>`
    + (f.tokImg ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg">Usar o retrato</button>` : '');
  return `<div id="cpTokEd"><h3>Token de ${esc(f.nome || 'personagem')}</h3>
    <div class="cptokprev">${tokPrevHTML(f, 110)}${tokPrevHTML(f, 56)}</div>
    <label>Imagem</label><div class="row" style="gap:6px;flex-wrap:wrap">${imagem}</div>
    <label style="margin-top:12px">Moldura</label>${botoes('e', CP_MOLDURAS, anel.e || 'neon')}
    <div class="mini" style="margin-top:8px"><div><label for="cptc-${esc(id)}">Cor principal</label>
      <input id="cptc-${esc(id)}" type="color" data-ftokcor="${esc(id)}" value="${cor}" style="min-height:44px;padding:4px"></div>
      <div><label for="cptc2-${esc(id)}">Segunda cor</label>
      <input id="cptc2-${esc(id)}" type="color" data-ftokcor2="${esc(id)}" value="${okHex(anel.c2, '#ff2a6d')}" style="min-height:44px;padding:4px"></div></div>
    <label style="margin-top:8px">Espessura</label>${botoes('w', ANEL_W, anel.w || 'normal')}
    <label style="margin-top:8px">Efeito</label>${botoes('g', CP_MOLDURA_EFEITOS, anel.g)}
    <p class="mute" style="font-size:13px;margin:10px 0 0">Tudo salva na hora e aparece nas mesas em que você joga com ${esc(f.nome || 'o personagem')}.</p>
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" data-a="fechamodal">Pronto</button></div></div>`;
}

/* um personagem novo de Cyberpunk começa com a moldura neon, a não ser que o jogador já tenha escolhido outra */
function cpTokAbre(id) {
  const f = fichas[id];
  if (!f) return;
  if (!f.tokAnel || !f.tokAnel.e) {
    f.tokAnel = {...(f.tokAnel || {}), e: 'neon'};
    save(f);
  }
  modal(cpTokEdHTML(id));
}

Object.assign(act, {
  cpTokEd(botao) {
    cpTokAbre(botao.dataset.id);
  },
});
