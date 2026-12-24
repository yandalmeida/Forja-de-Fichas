/* estilos só do Cyberpunk que não precisam estar na página inicial (ela tem limite de tamanho): bandeja de dados sem as opções do
   D&D, botão Saques do D&D escondido e os ajustes de celular da ficha (lesões, esqueleto, caixas, Mercado, abas, passos da criação) */
{
  const estilo = document.createElement('style');
  estilo.textContent =
    `:root[data-sis=cpr] #modo,:root[data-sis=cpr] .dice [data-v="4d6kh3"],:root[data-sis=cpr] .mprail [data-a=mpsaque]{display:none}:root[data-sis=cpr]` +
    ` .dice button.d20{background:none;color:inherit;border-color:var(--line)}:root[data-sis=cpr] .dice [data-v="10"]{background:var(--acc);color:var(--accInk);border-color:var(--acc)}.cpcrit>b{flex:0` +
    ` 1 auto!important;min-width:8em}@media(max-width:480px){.cpcrit{flex-wrap:wrap}.cpcrit>span{flex-basis:100%!important;order:3}}:root[data-sis=cpr]` +
    ` .cpbase,:root[data-sis=cpr] .cpslp{position:relative}:root[data-sis=cpr] .cpbase::before{content:'';position:absolute;inset:-9px}:root[data-sis=cpr]` +
    ` .cpslp::before{content:'';position:absolute;inset:-6px}:root[data-sis=cpr] .cpslp{margin-left:8px}:root[data-sis=cpr] .cpchk{min-height:36px;cursor:pointer}:root[data-sis=cpr]` +
    ` .cpchk input[type=checkbox]{width:20px;height:20px;flex:none}@media(max-width:700px){.cpmk .lj-cats{-webkit-mask-image:linear-gradient(90deg,#000` +
    ` 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent);padding-right:24px}}@media(max-width:700px){:root[data-sis=cpr]` +
    ` #v-ficha>.tabs.cptabs,:root[data-sis=cpr] .cpmain>.cptabs{padding-right:64px}}@media(max-width:520px){:root[data-sis=cpr] .cpstep li:not(.agora)` +
    ` span span,:root[data-sis=cpr] .cpstep li:not(.agora) button span{display:none}:root[data-sis=cpr] .cpstep li.agora{flex:none}:root[data-sis=cpr]` +
    ` .cpstep li:not(.agora)>*{padding:8px 4px;justify-content:center}:root[data-sis=cpr] .cpstep{gap:4px}:root[data-sis=cpr] .cpstep li.agora` +
    ` span span{overflow:visible}}:root[data-sis=cpr] .cpcrit>button{margin-left:auto}`;
  document.head.appendChild(estilo);
}
