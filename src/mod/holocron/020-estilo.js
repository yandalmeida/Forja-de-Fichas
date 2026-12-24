/* ================= HOLOCRON: estilo =================
   Tema: um holocron Jedi projetando arquivos. Capa com o cubo de luz girando sobre o projetor, arquivos como cristais de memória
   (cantos de mira, linhas de varredura, brilho ao passar), mesa holográfica em perspectiva no fundo e verbetes que se "materializam".
   Poderes do lado sombrio trocam o azul pelo vermelho (data-lado=sombra). "Menos movimento" desliga giro, piscar e entradas.
   Fica no módulo (e não em src/estilo/) para não pesar a página de quem nunca abre o Holocron; desenhaHolocron põe uma vez no <head>. */
const ESTILO_DO_HOLOCRON =
  `
.hc{--holo:var(--sup);--holoA:92 207 255;position:relative;overflow-x:clip;max-width:1100px;margin:0 auto;padding:18px 4px 60px;isolation:isolate}
/*` +
  ` mesa holográfica: grade azul em perspectiva que some para o horizonte */
.hc::before{content:'';position:absolute;inset:auto -10% 0;height:420px;z-index:-1;pointer-events:none;opacity:.5;
` +
  `  background:linear-gradient(rgb(var(--holoA)/.22) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,rgb(var(--holoA)/.22) 1px,transparent` +
  ` 1px) 0 0/48px 48px;
  transform:perspective(500px) rotateX(62deg);transform-origin:50% 100%;-webkit-mask-image:linear-gradient(to top,#000,transparent` +
  ` 85%);mask-image:linear-gradient(to top,#000,transparent 85%)}

/* capa */
.hc-capa{display:grid;grid-template-columns:minmax(0,1fr)` +
  ` auto auto;align-items:center;gap:8px 24px;margin:4px 0 18px}
.hc-capa h1{margin:0;font-size:clamp(30px,5.4vw,52px);line-height:1.05;text-shadow:0` +
  ` 0 18px rgb(var(--holoA)/.45),0 0 2px rgb(var(--holoA)/.9)}
.hc-leitura{margin:8px 0 0;font:600 13px/1.3 var(--ff);letter-spacing:.12em;text-transform:uppercase;color:var(--holo)}
.hc-leitura::before{content:'';display:inline-block;width:8px;height:8px;margin-right:8px;border-radius:50%;background:var(--holo);box-shadow:0` +
  ` 0 8px var(--holo);animation:hcpulso 2.4s ease-in-out infinite}
.hc-volta{align-self:start}
.hc-selo{margin:0;color:var(--holo);font:700` +
  ` 13px var(--ff);letter-spacing:.28em;text-transform:uppercase}

/* o holocron: cubo 3D de faces gravadas, feixe de luz e o projetor` +
  ` embaixo */
.hc-holo{position:relative;width:150px;height:170px;perspective:600px;display:grid;justify-items:center}
.hc-cubo{position:absolute;top:26px;width:72px;height:72px;transform-style:preserve-3d;animation:hcgira` +
  ` 16s linear infinite}
.hc-cubo i{position:absolute;inset:0;border:2px solid rgb(var(--holoA)/.9);border-radius:6px;
  background:radial-gradient(circle` +
  ` at 50% 50%,rgb(var(--holoA)/.55) 0 9%,transparent 10%),
    linear-gradient(45deg,transparent 46%,rgb(var(--holoA)/.35) 47% 53%,transparent` +
  ` 54%),linear-gradient(-45deg,transparent 46%,rgb(var(--holoA)/.35) 47% 53%,transparent 54%),
    rgb(var(--holoA)/.1);box-shadow:inset` +
  ` 0 0 14px rgb(var(--holoA)/.55),0 0 18px rgb(var(--holoA)/.35)}
.hc-cubo i::after{content:'';position:absolute;inset:12px;border:1px` +
  ` solid rgb(var(--holoA)/.6);border-radius:3px}
.hc-cubo i:nth-child(1){transform:translateZ(36px)}.hc-cubo i:nth-child(2){transform:rotateY(180deg)` +
  ` translateZ(36px)}
.hc-cubo i:nth-child(3){transform:rotateY(90deg) translateZ(36px)}.hc-cubo i:nth-child(4){transform:rotateY(-90deg)` +
  ` translateZ(36px)}
.hc-cubo i:nth-child(5){transform:rotateX(90deg) translateZ(36px)}.hc-cubo i:nth-child(6){transform:rotateX(-90deg)` +
  ` translateZ(36px)}
.hc-holo::after{content:'';position:absolute;top:46px;width:128px;height:34px;border:1px solid rgb(var(--holoA)/.45);border-radius:50%;
` +
  `  box-shadow:0 0 12px rgb(var(--holoA)/.3);transform:rotate(-8deg);animation:hcorbita 6s ease-in-out infinite}
@keyframes hcorbita{0%,100%{transform:rotate(-8deg)` +
  ` scaleX(1)}50%{transform:rotate(8deg) scaleX(.9)}}
.hc-feixe{position:absolute;bottom:18px;width:130px;height:150px;clip-path:polygon(42%` +
  ` 100%,58% 100%,100% 0,0 0);
  background:linear-gradient(to top,rgb(var(--holoA)/.45),rgb(var(--holoA)/0));animation:hcluz 3.4s ease-in-out` +
  ` infinite}
.hc-projetor{position:absolute;bottom:4px;width:60px;height:16px;border-radius:50%;background:radial-gradient(ellipse,rgb(var(--holoA)/.9),rgb(var(--holoA)/.15)` +
  ` 60%,transparent 70%);
  box-shadow:0 0 22px rgb(var(--holoA)/.6)}
@keyframes hcgira{from{transform:rotateX(-22deg) rotateY(0)}to{transform:rotateX(-22deg)` +
  ` rotateY(360deg)}}
@keyframes hcluz{0%,100%{opacity:.65}50%{opacity:1}}
@keyframes hcpulso{0%,100%{opacity:1}50%{opacity:.35}}

/* busca:` +
  ` um terminal de consulta */
.hc-busca{width:100%;min-height:48px;margin:0 0 16px;font-size:16px;border:1px solid rgb(var(--holoA)/.35);border-radius:12px;color:var(--ink);padding:0` +
  ` 14px 0 42px;
  background:no-repeat 14px 50%/16px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24` +
  ` 24' fill='none' stroke='%235ccfff' stroke-width='2.5'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E"),
` +
  `  linear-gradient(90deg,rgb(var(--holoA)/.08),var(--panel) 40%);box-shadow:inset 0 0 0 1px rgb(var(--holoA)/.05)}
.hc-busca:focus{outline:2px` +
  ` solid var(--holo);outline-offset:1px;box-shadow:0 0 18px rgb(var(--holoA)/.25)}

/* cristais de memória (as seções) */
.hc-secoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:8px}
.hc-secao{--canto:rgb(var(--holoA)/.8);position:relative;display:grid;align-content:start;gap:4px;padding:18px` +
  ` 16px 16px;min-height:132px;overflow:hidden;
  border:1px solid rgb(var(--holoA)/.28);border-radius:4px;color:var(--ink);text-decoration:none;
` +
  `  background:
    linear-gradient(var(--canto),var(--canto)) top left/14px 2px,linear-gradient(var(--canto),var(--canto)) top left/2px` +
  ` 14px,
    linear-gradient(var(--canto),var(--canto)) top right/14px 2px,linear-gradient(var(--canto),var(--canto)) top right/2px 14px,
` +
  `    linear-gradient(var(--canto),var(--canto)) bottom left/14px 2px,linear-gradient(var(--canto),var(--canto)) bottom left/2px 14px,
` +
  `    linear-gradient(var(--canto),var(--canto)) bottom right/14px 2px,linear-gradient(var(--canto),var(--canto)) bottom right/2px 14px,
` +
  `    radial-gradient(ellipse 90% 70% at 50% 110%,rgb(var(--holoA)/.16),transparent 70%),linear-gradient(160deg,rgb(var(--holoA)/.08),var(--panel)` +
  ` 55%);
  background-repeat:no-repeat;transition:transform .2s,border-color .2s,box-shadow .2s;animation:hcsurge .5s calc(var(--i,0)*60ms)` +
  ` both}
/* linhas de varredura e um brilho que desce ao passar o mouse */
.hc-secao::before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgb(var(--holoA)/.05)` +
  ` 0 1px,transparent 1px 3px)}
.hc-secao::after{content:'';position:absolute;left:0;right:0;top:-40%;height:40%;pointer-events:none;opacity:0;
` +
  `  background:linear-gradient(transparent,rgb(var(--holoA)/.18),transparent)}
.hc-secao:hover,.hc-secao:focus-visible{transform:translateY(-3px);border-color:var(--holo);box-shadow:0` +
  ` 0 0 1px rgb(var(--holoA)/.5),0 10px 30px -10px rgb(var(--holoA)/.45)}
.hc-secao:hover::after,.hc-secao:focus-visible::after{opacity:1;animation:hcvarre` +
  ` 1.1s ease-out}
.hc-ic{display:grid;place-items:center;width:44px;height:44px;margin-bottom:6px;font-size:22px;color:var(--holo);
  clip-path:polygon(25%` +
  ` 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);background:rgb(var(--holoA)/.14)}
.hc-secao b{font-size:19px}.hc-secao small{color:var(--mute)}
.hc-secao` +
  ` i{position:absolute;top:16px;right:14px;font:600 11px var(--ff);font-style:normal;letter-spacing:.08em;text-transform:uppercase;color:var(--holo)}
@keyframes` +
  ` hcsurge{from{opacity:0;transform:translateY(10px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes hcvarre{from{top:-40%}to{top:110%}}

/*` +
  ` listas: linhas de registro com uma barra de luz */
.hc-topo{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:8px` +
  ` 0 16px}
.hc-topo h1{margin:0;font-size:clamp(26px,5vw,42px);text-shadow:0 0 16px rgb(var(--holoA)/.4)}
.hc-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}
.hc-item{position:relative;display:grid;gap:2px;padding:10px` +
  ` 12px 10px 16px;min-height:44px;border:1px solid var(--line);border-radius:6px;
  background:linear-gradient(90deg,rgb(var(--holoA)/.07),var(--panel)` +
  ` 45%);color:var(--ink);text-decoration:none;transition:border-color .15s,background .15s}
.hc-item::before{content:'';position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:2px;background:var(--holo);box-shadow:0` +
  ` 0 8px var(--holo);opacity:.6}
.hc-item:hover,.hc-item:focus-visible{border-color:var(--holo);background:linear-gradient(90deg,rgb(var(--holoA)/.16),var(--panel)` +
  ` 60%)}
.hc-item:hover::before{opacity:1}.hc-item small{color:var(--mute);font-size:13px}
.hc-item[data-lado=sombra]::before{background:#ff4d5e;box-shadow:0` +
  ` 0 8px #ff4d5e}
.hc-filtros{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}.hc-filtros select{min-height:44px;width:auto;flex:1` +
  ` 1 200px;max-width:320px}
.hc-sub{margin:-8px 0 14px;color:var(--mute)}

/* verbete: uma projeção (cantos de mira, varredura e uma faixa` +
  ` de luz que materializa o texto de baixo para cima) */
.hc-proj[data-lado=sombra]{--holo:#ff4d5e;--holoA:255 77 94}
.hc-proj .hc-selo{color:var(--holo)}
.hc-verbete{position:relative;border:1px` +
  ` solid rgb(var(--holoA)/.3);border-radius:6px;padding:18px 20px;overflow:hidden;
  background:linear-gradient(180deg,rgb(var(--holoA)/.07),var(--panel)` +
  ` 30%);box-shadow:0 0 30px -12px rgb(var(--holoA)/.5);animation:hcmaterializa .55s ease-out both}
.hc-verbete::before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgb(var(--holoA)/.035)` +
  ` 0 1px,transparent 1px 3px)}
.hc-verbete h2{margin:18px 0 8px;font-size:20px;color:var(--holo)}
@keyframes hcmaterializa{from{clip-path:inset(100%` +
  ` 0 0 0);opacity:.3}to{clip-path:inset(0 0 0 0);opacity:1}}
.hc-lead{font-size:17px;margin:0 0 12px}
.hc-fatos{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px` +
  ` 16px;margin:0 0 8px}
.hc-fatos div{border-left:3px solid var(--acc);padding:2px 0 2px 10px}.hc-fatos dt{font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:.06em}.hc-fatos` +
  ` dd{margin:0}
.hc-car{display:flex;gap:10px;padding:8px 0;border-top:1px solid rgb(var(--holoA)/.18)}.hc-car p{margin:2px 0 0;color:var(--ink)}.hc-car` +
  ` small{color:var(--mute)}
.hc-nv{flex:none;width:38px;height:28px;display:grid;place-items:center;border-radius:6px;background:rgb(var(--holoA)/.12);color:var(--holo);font-weight:800;font-size:13px}
.hc-arqs{display:grid;gap:8px}.hc-arq{border:1px` +
  ` solid rgb(var(--holoA)/.22);border-radius:6px;padding:8px 12px;background:var(--panel2)}
.hc-arq summary{cursor:pointer;display:grid;gap:2px;min-height:40px}.hc-arq` +
  ` summary span{color:var(--mute);font-size:14px}

@media(max-width:700px){
  .hc-capa{grid-template-columns:minmax(0,1fr) auto}.hc-holo{grid-row:1;grid-column:2;transform:scale(.62);transform-origin:top` +
  ` right;margin:0 0 -64px -56px}
  .hc-volta{grid-column:1/-1;justify-self:start}.hc::before{opacity:.3}
}
@media (prefers-reduced-motion:reduce){.hc` +
  ` *,.hc *::before,.hc *::after{animation:none!important}}
:root.calmo .hc *,:root.calmo .hc *::before,:root.calmo .hc *::after{animation:none!important}
`;
let estiloPosto = false;
function poeEstiloDoHolocron() {
  if (estiloPosto) return;
  estiloPosto = true;
  const estilo = document.createElement('style');
  estilo.textContent = ESTILO_DO_HOLOCRON;
  document.head.appendChild(estilo);
}
