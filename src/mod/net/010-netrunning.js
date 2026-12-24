/* ================= NETRUNNING (Cyberpunk RED, ficha) =================
   Módulo baixado só quando alguém abre a aba Papel de um netrunner (cpNetCaixa, em 90-cyberpunk/020).
   Dados da ficha: f.cp.deck = {q: 'ruim'|'padrao'|'exc'|'', progs: [{k, rez, on}], hw: [k]}.
   Catálogo: CPR.PROGS [k, nome, classe, ATK, DEF, REZ, efeito, preço, dano, PER, VEL] e CPR.HW [k, nome, espaços, preço, efeito].
   Regras (livro, pp. 197-208): toda Habilidade de Interface é Interface + 1d10 contra um DV; o deck tem 5, 7 ou 9 espaços;
   Black ICE ocupa 2; programas de ataque se desligam sozinhos depois de usados; dano "no cérebro" sai direto dos PV. */

const ESPACOS_POR_QUALIDADE = { ruim: 5, padrao: 7, exc: 9 };
const NOME_DA_QUALIDADE = { '': 'Sem cyberdeck', ruim: 'Ruim (5)', padrao: 'Padrão (7)', exc: 'Excelente (9)' };
const NOME_DA_CLASSE = {
  booster: 'Booster',
  defensor: 'Defensor',
  ataque_prog: 'Ataque antiprograma',
  ataque_pes: 'Ataque antipessoal',
  bice_pes: 'Black ICE antipessoal',
  bice_prog: 'Black ICE antiprograma'
};
/* Habilidades de Interface (resumos próprios) */
const HABILIDADES = [
  ['Backdoor', 'Quebra senhas e outras barreiras da arquitetura.'],
  ['Cloak', 'Esconde as suas ações na arquitetura antes de sair.'],
  ['Control', 'Controla o que está ligado à arquitetura.'],
  ['Eye-Dee', 'Descobre o que é um dado encontrado e quanto vale.'],
  ['Pathfinder', 'Revela o mapa da arquitetura.'],
  ['Scanner', 'Acha pontos de acesso escondidos por perto (20 m, ou o que o mestre definir na arquitetura).'],
  ['Slide', 'Foge de um Black ICE que o persegue.'],
  ['Virus', 'Deixa um vírus próprio no núcleo da arquitetura.'],
  ['Zap', 'Ataque básico contra programas e outros netrunners.']
];
/* booster que soma em cada habilidade */
const BOOSTER_DA_HABILIDADE = { Backdoor: 'worm', Cloak: 'eraser', Pathfinder: 'seeya' };

function programaDoCatalogo(chave) {
  return (window.CPR.PROGS || []).find(p => p[0] === chave) || null;
}
function hardwareDoCatalogo(chave) {
  return (window.CPR.HW || []).find(h => h[0] === chave) || null;
}
const ehBlackIce = programa => programa[2].startsWith('bice');
const ehAtaque = programa => programa[2].startsWith('ataque');

function interfaceDe(ficha) {
  return ficha.cp.papel === 'netrunner' ? ficha.cp.hab : 0;
}
/* Ações na NET por turno: 2 (Interface 1-3), 3 (4-6), 4 (7-9), 5 (10) */
function acoesNaNet(nivelInterface) {
  if (nivelInterface >= 10) return 5;
  if (nivelInterface >= 7) return 4;
  if (nivelInterface >= 4) return 3;
  return 2;
}
function boosterAtivo(ficha, chave) {
  return ficha.cp.deck.progs.some(p => p.k === chave && p.on);
}
function velocidadeDe(ficha) {
  return interfaceDe(ficha) + (boosterAtivo(ficha, 'speedy') ? 2 : 0);
}

/* espaços: a qualidade do deck, +1 com traje bodyweight e +1 com cyberdeck no cyberbraço */
function espacosTotais(ficha) {
  const deck = ficha.cp.deck;
  if (!deck.q) return 0;
  let total = ESPACOS_POR_QUALIDADE[deck.q];
  if (ficha.cp.armad.corpo && ficha.cp.armad.corpo.k === 'bodyweight') total += 1;
  if (ficha.cp.cyber.some(peca => /deck no bra/i.test(peca.n))) total += 1;
  return total;
}
function espacosUsados(ficha) {
  const deck = ficha.cp.deck;
  const porPrograma = deck.progs.reduce((soma, p) => {
    const programa = programaDoCatalogo(p.k);
    return soma + (programa && ehBlackIce(programa) ? 2 : 1);
  }, 0);
  const porHardware = deck.hw.reduce((soma, chave) => soma + (hardwareDoCatalogo(chave) || [0, 0, 1])[2], 0);
  return porPrograma + porHardware;
}

/* ---------- desenho ---------- */
function habilidadesHTML(ficha) {
  const nivel = interfaceDe(ficha);
  const botoes = HABILIDADES.map(([nome, texto]) => {
    const booster = BOOSTER_DA_HABILIDADE[nome];
    const bonus = booster && boosterAtivo(ficha, booster) ? 2 : 0;
    const extra = bonus ? ` <small class="cpnetbon">+2 ${esc(programaDoCatalogo(booster)[1])}</small>` : '';
    return `<button class="card cpnetb" data-a="netHab" data-n="${nome}"><b>${nome}${extra}</b><span class="mute">${texto}</span></button>`;
  }).join('');
  return (
    `<div class="card cpbox"><h3>Habilidades de Interface</h3>\n    ` +
    `<p class="mute" style="margin:0;font-size:13px">Cada uma rola Interface ${nivel} + 1d10 contra o DV. Zap rola contra a` +
    ` defesa do alvo e tira 1d6.</p>\n    <div class="cpnet">${botoes}</div>\n    <div class="row" style="margin-top:8px">` +
    cpBotaoHTML('netZapDano', '💥 Dano do Zap (1d6)', '', 'btn sm ghost') +
    `</div></div>`
  );
}

function programaHTML(item, indice) {
  const programa = programaDoCatalogo(item.k);
  if (!programa) return '';
  const [, nome, classe, ataque, defesa, rezMaximo, efeito, , dano] = programa;
  const temRez = rezMaximo > 0;
  const liga = !ehAtaque(programa)
    ? cpBotaoHTML('netLiga', item.on ? 'Ativo' : 'Desligado', `data-i="${indice}" aria-pressed="${item.on}"`, 'btn sm' + (item.on ? ' pri' : ' ghost'))
    : '';
  const atacar =
    ehAtaque(programa) || ehBlackIce(programa) ? cpBotaoHTML('netAtaca', '🎯 Atacar', `data-i="${indice}" aria-label="Atacar com ${esc(nome)}"`, 'btn sm') : '';
  const rolarDano = dano ? cpBotaoHTML('netDano', '💥 ' + dano, `data-i="${indice}" aria-label="Dano de ${esc(nome)}"`, 'btn sm ghost') : '';
  const rez = temRez
    ? `<span class="cpnetrez">REZ <b>${item.rez}</b>/${rezMaximo}</span>` +
      cpBotaoHTML('netRez', '−', `data-i="${indice}" data-d="-1" aria-label="Tirar REZ de ${esc(nome)}"`, 'btn sm ghost') +
      cpBotaoHTML('netRez', '+', `data-i="${indice}" data-d="1" aria-label="Devolver REZ a ${esc(nome)}"`, 'btn sm ghost')
    : '';
  const numeros = `ATK ${ataque} · DEF ${defesa}` + (ehBlackIce(programa) ? ` · PER ${programa[9]} · VEL ${programa[10]}` : '');
  return (
    `<div class="cpnetp${item.on ? ' on' : ''}">` +
    `<div class="cpnetpn"><b>${esc(nome)}</b>\n      <small class="mute">${NOME_DA_CLASSE[classe]} · ${numeros}</small>` +
    `<small>${esc(efeito)}</small></div>\n    <div class="row cpnetpa">${liga}${atacar}${rolarDano}${rez}` +
    cpBotaoHTML('netTira', '✕', `data-i="${indice}" data-t="progs" aria-label="Tirar ${esc(nome)} do deck"`, 'btn sm ghost') +
    `</div></div>`
  );
}

function hardwareHTML(chave, indice) {
  const peca = hardwareDoCatalogo(chave);
  if (!peca) return '';
  return (
    `<div class="cpnetp">` +
    `<div class="cpnetpn"><b>${esc(peca[1])}</b>` +
    `<small class="mute">Hardware · ${peca[2]} espaço${peca[2] > 1 ? 's' : ''}</small>\n    ` +
    `<small>${esc(peca[4])}</small></div><div class="row cpnetpa">` +
    cpBotaoHTML('netTira', '✕', `data-i="${indice}" data-t="hw" aria-label="Tirar ${esc(peca[1])}"`, 'btn sm ghost') +
    `</div></div>`
  );
}

function deckHTML(ficha) {
  const deck = ficha.cp.deck;
  const total = espacosTotais(ficha);
  const usados = espacosUsados(ficha);
  const qualidades = Object.keys(NOME_DA_QUALIDADE)
    .map(
      q =>
        `<button class="chip${deck.q === q ? ' on' : ''}" data-a="netQualidade" data-v="${q}"` +
        ` aria-pressed="${deck.q === q}">${NOME_DA_QUALIDADE[q]}</button>`
    )
    .join('');
  const chips =
    `<span class="chip">Espaços <b>${usados}</b> / ${total}</span><span class="chip">Ações na NET por turno ` +
    `<b>${acoesNaNet(interfaceDe(ficha))}</b></span><span class="chip">Velocidade <b>${velocidadeDe(ficha)}</b></span>`;
  const aviso = usados > total ? `<p class="cpnetav">Passou dos espaços do deck: tire ${usados - total}.</p>` : '';
  const opcoesPrograma = (window.CPR.PROGS || [])
    .map(p => `<option value="${p[0]}">${esc(p[1])} · ${NOME_DA_CLASSE[p[2]]}${ehBlackIce(p) ? ' (2 espaços)' : ''}</option>`)
    .join('');
  const opcoesHardware = (window.CPR.HW || []).map(h => `<option value="${h[0]}">${esc(h[1])} · ${h[2]} espaço${h[2] > 1 ? 's' : ''}</option>`).join('');
  const adicionar = soLeitura
    ? ''
    : `<div class="row cpnetadd"><select id="net-prog" aria-label="Programa">` +
      `<option value="">Programa…</option>${opcoesPrograma}</select>\n      <select id="net-hw" aria-label="Hardware">` +
      `<option value="">Hardware…</option>${opcoesHardware}</select></div>\n    ` +
      `<p class="mute" style="margin:0;font-size:12.5px">Escolher na lista já instala no deck. Para comprar com eb, use o` +
      ` Mercado Noturno (aba Equipamento). Instalar ou tirar um programa leva uma hora.</p>`;
  return (
    `<div class="card cpbox"><h3>Cyberdeck</h3><div class="cpchips">${qualidades}</div>` +
    `<div class="cpchips">${chips}</div>${aviso}\n    ` +
    (deck.progs.map(programaHTML).join('') || '<p class="mute" style="margin:0">Nenhum programa instalado.</p>') +
    `\n    ${deck.hw.map(hardwareHTML).join('')}${adicionar}</div>`
  );
}

function netHTML(ficha) {
  return habilidadesHTML(ficha) + deckHTML(ficha);
}

/* ---------- ações (os botões só existem depois que o módulo desenha) ---------- */
function fichaNet() {
  const ficha = fichaAberta();
  return ficha && ehCpr(ficha) ? ficha : null;
}
function rolarDado(texto, rotulo) {
  const leitura = cpLeDano(texto);
  if (!leitura) return;
  const rolagem = cpDanoRolaTexto(leitura);
  mostraRolagem({ label: rotulo, total: rolagem.v, det: `<span class="cpconta">${rolagem.tx}</span>` });
}

/* escolher um programa ou hardware na lista já instala (como o cyberware na ficha) */
document.addEventListener('change', evento => {
  const lista = evento.target;
  if (!lista || (lista.id !== 'net-prog' && lista.id !== 'net-hw') || !lista.value) return;
  if (lista.id === 'net-prog') act.netProgAdd();
  else act.netHwAdd();
});
Object.assign(act, {
  netHab(botao) {
    const ficha = fichaNet();
    if (!ficha) return;
    const nome = botao.dataset.n;
    const nivel = interfaceDe(ficha);
    const booster = BOOSTER_DA_HABILIDADE[nome];
    const partes = [['Interface', nivel]];
    if (booster && boosterAtivo(ficha, booster)) partes.push([programaDoCatalogo(booster)[1], 2]);
    const base = partes.reduce((soma, parte) => soma + parte[1], 0);
    cpMostraRolagem(nome, base, cpCalcula(ficha).mod, partes);
  },
  netZapDano() {
    rolarDado('1d6', 'Zap: dano no REZ do programa ou no cérebro do netrunner');
  },
  netQualidade(botao) {
    const ficha = fichaNet();
    if (!ficha || soLeitura) return;
    ficha.cp.deck.q = botao.dataset.v;
    cpSalvaFicha(ficha);
  },
  netProgAdd() {
    const ficha = fichaNet();
    const programa = programaDoCatalogo(($('#net-prog') || {}).value || '');
    if (!ficha || !programa || soLeitura) return;
    ficha.cp.deck.progs.push({ k: programa[0], rez: programa[5], on: false });
    cpSalvaFicha(ficha);
  },
  netHwAdd() {
    const ficha = fichaNet();
    const peca = hardwareDoCatalogo(($('#net-hw') || {}).value || '');
    if (!ficha || !peca || soLeitura) return;
    ficha.cp.deck.hw.push(peca[0]);
    cpSalvaFicha(ficha);
  },
  netTira(botao) {
    const ficha = fichaNet();
    if (!ficha || soLeitura) return;
    const lista = ficha.cp.deck[botao.dataset.t];
    if (Array.isArray(lista)) lista.splice(+botao.dataset.i, 1);
    cpSalvaFicha(ficha);
  },
  /* ligar devolve o REZ cheio: o livro manda desligar e ligar de novo para recuperar um programa derrubado */
  async netLiga(botao) {
    const ficha = fichaNet();
    const item = ficha && ficha.cp.deck.progs[+botao.dataset.i];
    if (!item || soLeitura) return;
    /* conectado numa arquitetura, ligar ou desligar um programa gasta 1 Ação na NET */
    const conectado = typeof SESSAO !== 'undefined' && SESSAO && typeof meuTokenNaMesa === 'function' && estadoDo(meuTokenNaMesa());
    if (conectado && ficha === minhaFichaDeNetrunner() && !(await usarAcao(ficha))) return;
    item.on = !item.on;
    const programa = programaDoCatalogo(item.k);
    if (item.on && programa) item.rez = programa[5];
    cpSalvaFicha(ficha);
  },
  netRez(botao) {
    const ficha = fichaNet();
    const item = ficha && ficha.cp.deck.progs[+botao.dataset.i];
    const programa = item && programaDoCatalogo(item.k);
    if (!programa || soLeitura) return;
    item.rez = Math.max(0, Math.min(programa[5], item.rez + +botao.dataset.d));
    if (item.rez === 0) item.on = false;
    cpSalvaFicha(ficha);
  },
  /* ataque de programa: Interface + ATK + 1d10; Black ICE próprio ataca só com o ATK dele + 1d10 */
  netAtaca(botao) {
    const ficha = fichaNet();
    const item = ficha && ficha.cp.deck.progs[+botao.dataset.i];
    const programa = item && programaDoCatalogo(item.k);
    if (!programa) return;
    const partes = ehBlackIce(programa)
      ? [['ATK do Black ICE', programa[3]]]
      : [
          ['Interface', interfaceDe(ficha)],
          ['ATK', programa[3]]
        ];
    const base = partes.reduce((soma, parte) => soma + parte[1], 0);
    cpMostraRolagem(programa[1] + ' (contra Interface ou DEF + 1d10)', base, ehBlackIce(programa) ? 0 : cpCalcula(ficha).mod, partes);
  },
  netDano(botao) {
    const ficha = fichaNet();
    const item = ficha && ficha.cp.deck.progs[+botao.dataset.i];
    const programa = item && programaDoCatalogo(item.k);
    if (programa && programa[8]) rolarDado(programa[8], programa[1] + ': ' + programa[6]);
  }
});

/* estilos do módulo: entram quando ele carrega, para não pesar a página de quem não usa */
{
  const estilo = document.createElement('style');
  estilo.textContent =
    `.cpnetp{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;padding:10px 0;border-top:1px solid` +
    ` var(--line)}
.cpnetp.on .cpnetpn>b{color:var(--acc)}.cpnetpn{display:grid;gap:2px;flex:1 1 260px;min-width:0}.cpnetpn small{font-size:12.5px}
.cpnetpa{gap:6px;align-items:center;flex-wrap:wrap}.cpnetrez{font-size:13px}.cpnetbon{color:var(--acc);font-size:11.5px}
.cpnetav{color:var(--acc);font-weight:700;margin:6px` +
    ` 0}.cpnetadd{gap:6px;flex-wrap:wrap;margin:10px 0 6px}.cpnetadd select{flex:1 1 180px;min-width:0}
#netm .netarq{margin:10px 0;padding:12px}.nettop{gap:8px;align-items:center;flex-wrap:wrap}.nettop` +
    ` h4{margin:0;flex:1}
.netcfg{gap:6px;flex-wrap:wrap;margin:8px 0}.netcfg input{flex:1 1 160px}
.netand{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:6px` +
    ` 0;border-top:1px solid var(--line)}.netand.oculto{opacity:.55}
.netand.aqui{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:8px;padding:6px` +
    ` 8px}
.netand input{flex:1 1 120px;min-width:0}.netand select{flex:0 0 150px}.netn{width:26px;text-align:center;font-family:var(--ff)}
.netice{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;margin-right:8px}.netice.fora{text-decoration:line-through;opacity:.6}
.netturno{gap:8px;align-items:center;margin:6px` +
    ` 0}.netperse,.netmestre{border:1px solid var(--acc);border-radius:12px;padding:8px 10px;margin:8px 0;display:grid;gap:6px}.netpr{gap:6px;align-items:center;flex-wrap:wrap}.netpr` +
    ` select,.netand select[data-netarma]{min-height:32px;font-size:13px;width:auto}.netpontos{margin:4px 0 8px;font-size:13px}.netand.ramo{margin-left:22px;padding-left:10px;border-left:2px` +
    ` solid var(--sup)}.netacs{gap:6px;margin-left:auto}.netext{grid-column:2/-1}.netext select{width:100%}.netvir input{flex:1}.netand.m{display:grid;grid-template-columns:26px` +
    ` minmax(100px,140px) 80px minmax(0,1fr) 30px;gap:6px}.netand.m>*{min-width:0;flex:none}
.netand.m .netquem{grid-column:1/-1}.netcfg` +
    ` select{flex:0 0 130px}.netquem{color:var(--acc);width:100%;padding-left:34px}`;
  document.head.appendChild(estilo);
}
