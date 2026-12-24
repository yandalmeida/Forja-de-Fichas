/* exported cpTokenListaHTML */
/* ================= TOKEN DE CYBERPUNK =================
   Mesmo modelo do token do D&D (f.tokImg, f.tokAnel {e: estilo, w: espessura, g: efeito, c2: segunda cor}, cor principal em f.tema.anel),
   então a mesa já desenha o token igual em qualquer sistema. Aqui só mudam o editor (Oficina de Cyberpunk e aba Personagem)
   e as molduras, com cara de Cyberpunk: viram as classes an-<estilo> do anel (anelClasse), como as do D&D. */

const CP_MOLDURAS = [
  ['neon', 'Neon'],
  ['hex', 'Hexágono'],
  ['hud', 'Mira HUD'],
  ['circuito', 'Circuito'],
  ['glitch', 'Glitch'],
  ['cromo', 'Cromo'],
  ['scan', 'Varredura'],
  ['solido', 'Simples'],
  ['sem', 'Sem moldura']
];
const CP_MOLDURA_EFEITOS = [
  ['', 'Nenhum'],
  ['brilho', 'Brilho'],
  ['pulsa', 'Pulsante']
];

/* estilos das molduras: entram pelo script para não pesar a página inicial */
{
  const estilo = document.createElement('style');
  estilo.textContent =
    `
.tkr.an-neon{background:transparent!important;box-shadow:0 0 0 2px var(--a),0 0 10px 2px var(--a),inset 0 0 8px 1px var(--b)!important}
.tkr.an-hex,.tkr.an-hex` +
    ` .tki{clip-path:polygon(25% 3%,75% 3%,99% 50%,75% 97%,25% 97%,1% 50%);border-radius:0!important}
.tkr.an-hex{background:linear-gradient(135deg,var(--a),var(--b))!important}
.tkr.an-hud{background:linear-gradient(var(--a),var(--a))` +
    ` 0 0/28% 3px no-repeat,linear-gradient(var(--a),var(--a)) 0 0/3px 28% no-repeat,
 linear-gradient(var(--a),var(--a)) 100% 0/28% 3px` +
    ` no-repeat,linear-gradient(var(--a),var(--a)) 100% 0/3px 28% no-repeat,
 linear-gradient(var(--b),var(--b)) 0 100%/28% 3px no-repeat,linear-gradient(var(--b),var(--b))` +
    ` 0 100%/3px 28% no-repeat,
 linear-gradient(var(--b),var(--b)) 100% 100%/28% 3px no-repeat,linear-gradient(var(--b),var(--b)) 100% 100%/3px` +
    ` 28% no-repeat!important;
 border-radius:6%!important;box-shadow:none!important}
.tkr.an-circuito{background:repeating-conic-gradient(var(--a)` +
    ` 0 6deg,transparent 6deg 14deg,var(--b) 14deg 18deg,transparent 18deg 30deg)!important;
 box-shadow:0 0 8px 1px var(--a)!important}
.tkr.an-glitch{background:var(--a)!important;box-shadow:-3px` +
    ` 0 0 #ff2a6d,3px 0 0 #05d9e8!important;animation:cpglitch 2.6s steps(1) infinite}
@keyframes cpglitch{0%,86%,100%{transform:none}88%{transform:translate(2px,-1px)` +
    ` skewX(6deg)}91%{transform:translate(-2px,1px)}94%{transform:translate(1px,0) skewX(-4deg)}}
.tkr.an-cromo{background:conic-gradient(#e5e7eb,#475569,#f8fafc,var(--a),#e5e7eb,#334155,#f1f5f9)!important}
.tkr.an-scan{background:conic-gradient(from` +
    ` var(--ang),transparent 0 70%,var(--a) 92%,var(--b))!important;box-shadow:0 0 0 2px var(--a),0 0 12px var(--a)!important;
 animation:angira` +
    ` 2.4s linear infinite}
@media (prefers-reduced-motion:reduce){.tkr.an-glitch,.tkr.an-scan{animation:none}}
#cpTokEd .cptokprev{display:flex;gap:18px;align-items:center;justify-content:center;padding:18px;margin-bottom:10px;border-radius:12px;
` +
    ` background:linear-gradient(rgb(5 217 232/.08) 1px,transparent 1px) 0 0/16px 16px,linear-gradient(90deg,rgb(5 217 232/.08) 1px,transparent` +
    ` 1px) 0 0/16px 16px,#0b0f1a}
#cpTokEd .seg{width:auto;flex-wrap:wrap}`;
  document.head.appendChild(estilo);
}

function cpTokenEditorHTML(id) {
  const ficha = fichas[id];
  if (!ficha) return '';
  const anel = ficha.tokAnel || {};
  const cor = corSegura(corDoAnel(ficha) || corDoTema(ficha), '#05d9e8');
  const botoes = (chave, opcoes, atual) =>
    `<div class="seg">` +
    opcoes
      .map(([valor, nome]) => {
        const ligado = (atual || '') === valor || (!atual && valor === opcoes[0][0]);
        return `<button data-a="ftokan" data-id="${esc(id)}" data-k="${chave}" data-v="${valor}" class="${ligado ? 'on' : ''}">${nome}</button>`;
      })
      .join('') +
    `</div>`;
  const imagem =
    `<label class="btn sm" style="cursor:pointer">🖼 ${ficha.tokImg ? 'Trocar imagem' : 'Enviar imagem'}` +
    `<input type="file" accept="image/*" hidden data-ftok="${esc(id)}"></label>` +
    (ficha.tokImg ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg">Usar o retrato</button>` : '');
  return (
    `<div id="cpTokEd"><h3>Token de ${esc(ficha.nome || 'personagem')}</h3>\n    ` +
    `<div class="cptokprev">${tokenPreviaHTML(ficha, 110)}${tokenPreviaHTML(ficha, 56)}</div>\n    <label>Imagem</label>` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${imagem}</div>\n    ` +
    `<label style="margin-top:12px">Moldura</label>${botoes('e', CP_MOLDURAS, anel.e || 'neon')}\n    ` +
    `<div class="mini" style="margin-top:8px"><div><label for="cptc-${esc(id)}">Cor principal</label>\n      ` +
    `<input id="cptc-${esc(id)}" type="color" data-ftokcor="${esc(id)}" value="${cor}" style="min-height:44px;padding:4px">` +
    `</div>\n      <div><label for="cptc2-${esc(id)}">Segunda cor</label>\n      ` +
    `<input id="cptc2-${esc(id)}" type="color" data-ftokcor2="${esc(id)}" value="${corSegura(anel.c2, '#ff2a6d')}"` +
    ` style="min-height:44px;padding:4px"></div></div>\n    ` +
    `<label style="margin-top:8px">Espessura</label>${botoes('w', GROSSURAS_DO_ANEL, anel.w || 'normal')}\n    ` +
    `<label style="margin-top:8px">Efeito` +
    `</label>${botoes('g', CP_MOLDURA_EFEITOS, anel.g)}\n    ${cpTokenVeiculoHTML(ficha)}${cpTokenVidaHTML(ficha)}\n    ` +
    `<div class="mini" style="margin-top:12px"><div><label for="cptt-${esc(id)}">Tamanho no mapa</label>\n      ` +
    `<select id="cptt-${esc(id)}" data-ftoktam="${esc(id)}">` +
    [
      ['', 'Normal (1 quadrado)'],
      ['2', 'Grande (2 × 2)'],
      ['3', 'Enorme (3 × 3)']
    ]
      .map(([v, n]) => `<option value="${v}"${String(ficha.tokTam || '') === v ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div></div>\n    ` +
    `<p class="mute" style="font-size:13px;margin:10px 0 0">Tudo salva na hora e aparece nas mesas em que você joga com` +
    ` ${esc(ficha.nome || 'o personagem')}.</p>\n    <div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div></div>`
  );
}

/* imagem dirigindo: a mesa troca o token por ela enquanto o personagem está num veículo (é a imagem "montado" do D&D) */
function cpTokenVeiculoHTML(ficha) {
  const id = esc(ficha.id);
  const trocar =
    `<label class="btn sm ghost" style="cursor:pointer">${ficha.tokImgMont ? 'Trocar imagem' : '+ Imagem'}` +
    `<input type="file" accept="image/*" hidden data-ftokm="${id}"></label>`;
  const tirar = ficha.tokImgMont ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${id}" data-k="tokImgMont">Tirar</button>` : '';
  return (
    `<label style="margin-top:12px">Dirigindo um veículo</label>\n    ` +
    `<p class="mute" style="font-size:13px;margin:0 0 6px">Aparece no lugar do token, do tamanho do veículo, enquanto você` +
    ` estiver dentro de um carro, moto ou aerodyne na mesa.</p>\n    ` +
    `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
    (ficha.tokImgMont ? tokenPreviaHTML(ficha, 56, ficha.tokImgMont) : '') +
    `${trocar}${tirar}</div>`
  );
}

/* etapas de vida: o token troca sozinho quando os PV chegam na porcentagem; atalhos para os estados de ferimento do Cyberpunk */
function cpTokenVidaHTML(ficha) {
  const id = esc(ficha.id);
  const etapas = (ficha.tokPv || [])
    .map(
      (etapa, k) =>
        `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--line)">\n ` +
        `   ${tokenPreviaHTML(ficha, 48, etapa.img || undefined)}\n    ` +
        `<label class="row" style="gap:6px;margin:0;font-size:14px">Com ` +
        `<input type="number" min="1" max="99" inputmode="numeric" data-ftokpvp="${id}|${k}"\n      value="${+etapa.pct || 50}"` +
        ` style="width:70px" aria-label="Porcentagem de vida"> % dos PV ou menos</label>\n    ` +
        `<span class="row" style="gap:6px"><label class="btn sm" style="cursor:pointer">🖼 ${etapa.img ? 'Trocar' : 'Imagem'}` +
        `<input type="file" accept="image/*" hidden data-ftokpv="${id}|${k}"></label>\n    ` +
        `<button class="x" data-a="ftokpvrm" data-id="${id}" data-v="${k}" aria-label="Tirar a etapa">×</button></span>\n    ` +
        (etapa.img ? '' : '<small style="color:var(--acc);flex-basis:100%">Escolha uma imagem para esta etapa valer.</small>') +
        `</div>`
    )
    .join('');
  return (
    `<label style="margin-top:12px">Aparência ao perder vida</label>\n    ` +
    `<p class="mute" style="font-size:13px;margin:0 0 6px">O token troca sozinho na mesa quando os PV chegam na porcentagem` +
    ` escolhida.</p>${etapas}\n    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">\n      ` +
    `<button class="btn sm" data-a="cpTokEtapa" data-id="${id}"` +
    ` data-v="50">+ Gravemente ferido (metade dos PV)</button>\n      ` +
    `<button class="btn sm" data-a="cpTokEtapa" data-id="${id}" data-v="1">+ Mortalmente ferido (0 PV)</button>\n      ` +
    `<button class="btn sm ghost" data-a="ftokpvadd" data-id="${id}">+ Outra porcentagem</button></div>`
  );
}
