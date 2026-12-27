/* ================= MONTARIAS: o cartão na aba Combate =================
   Montarias da ficha: o corcel de Encontrar Montaria (Find Steed), as compradas na loja e as do estábulo (qualquer criatura do bestiário ou da
   Oficina). Tudo fica na própria ficha, sem tabela nova no banco:
   - ficha.estabulo[id] = { mon, nome, extra, fonte }: mon é a ficha de criatura personalizada (ou a da montaria acrescentada, com extra);
   - ficha.montarias[id] = { dano, uso }: o que o descanso longo zera;
   - item.mont = id: o item está na montaria (barda, sela, ferraduras, alforjes): não pesa nem vale para o personagem, e sim para ela.
   Aqui ficam as contas e o desenho do cartão; o que os botões fazem mora em mod/ficha/197 e o token no mapa em mod/mesa/156. */
/* tipos do corcel de 2024: [nome, dano da Investida, ação bônus, ícone, o que a ação bônus faz] */
const TIPOS_DE_CORCEL = {
  cel: ['Celestial', 'radiante', 'Toque Curativo', '✨', 'Cura 2d8 + o círculo da magia em uma criatura a até 1,5 m do corcel.'],
  fey: ['Feérico', 'psíquico', 'Passo Feérico', '🌀', 'Teleporta o corcel, com o cavaleiro, para um ponto a até 18 m.'],
  dem: [
    'Infernal',
    'necrótico',
    'Olhar Funesto',
    '👁',
    'Uma criatura a até 18 m faz SAB contra a sua CD de magia ou fica Amedrontada até o fim do seu próximo turno.'
  ]
};
/* montarias da loja e a criatura do bestiário (SRD) que é a ficha delas */
const MONTARIAS_DA_LOJA = {
  srd_cavalo_guerra: 'srd_warhorse',
  srd_cavalo_montaria: 'srd_riding_horse',
  srd_cavalo_tracao: 'srd_draft_horse',
  srd_ponei: 'srd_pony',
  srd_camelo: 'srd_camel',
  srd_mula: 'srd_mule',
  srd_burro: 'srd_mule', // o SRD não tem burro: a mula é a ficha mais próxima
  srd_mastim: 'srd_mastiff',
  srd_elefante: 'srd_elephant'
};
/* bardas da loja: [CA da armadura equivalente, peso] — L leve (+DES), M média (+DES até 2), P pesada (sem DES) */
const BARDAS = {
  srd_barda_acolchoada: [11, 'L'],
  srd_barda_couro: [11, 'L'],
  srd_barda_couro_batido: [12, 'L'],
  srd_barda_peles: [12, 'M'],
  srd_barda_camisao_malha: [13, 'M'],
  srd_barda_brunea: [14, 'M'],
  srd_barda_peitoral: [14, 'M'],
  srd_barda_meia_armadura: [15, 'M'],
  srd_barda_cota_aneis: [14, 'P'],
  srd_barda_cota_malha: [16, 'P'],
  srd_barda_talas: [17, 'P'],
  srd_barda_placas: [18, 'P']
};
/* quanto cada tamanho multiplica a carga (a regra de carga do personagem é FOR × 7,5 kg) */
const CARGA_POR_TAMANHO = { Miúdo: 0.5, Pequeno: 1, Médio: 1, Grande: 2, Enorme: 4, Imenso: 8 };
const temCorcel = ficha =>
  !!ficha.corcelTipo || !!ficha.corcelLv || (ficha.magias || []).some(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim()));
/* PV máximos do corcel sem personalizar: os mesmos números da ficha dele (mod/ficha/197) */
const pvDoCorcel = ficha => (ficha.sis === '2014' ? 19 : 5 + 10 * Math.max(2, +ficha.corcelLv || 2));
/* o essencial do corcel para as contas do cartão (a ficha inteira é corcelMonstro, mod/ficha/197) */
function corcelDoCartao(ficha) {
  const nivel = Math.max(2, +ficha.corcelLv || 2),
    v14 = ficha.sis === '2014';
  return { tam: 'Grande', ca: v14 ? 11 : 10 + nivel, desl: '18 m' + (!v14 && nivel >= 4 ? ', Voo 18 m' : ''), at: { for: 18, des: 12 } };
}
/* a montaria ainda existe na ficha? (item que aponta para montaria que sumiu volta a ser do personagem) */
function montariaExiste(ficha, id) {
  if (!id) return false;
  if (id === 'corcel') return temCorcel(ficha);
  if (MONTARIAS_DA_LOJA[id]) return (ficha.itens || []).some(item => item.k === id);
  const doEstabulo = (ficha.estabulo || {})[id];
  return !!(doEstabulo && doEstabulo.extra && doEstabulo.mon);
}
const temMontaria = ficha =>
  temCorcel(ficha) || (ficha.itens || []).some(item => MONTARIAS_DA_LOJA[item.k]) || Object.values(ficha.estabulo || {}).some(x => x.extra && x.mon);
const itemNaMontaria = (ficha, item) => !!item.mont && montariaExiste(ficha, item.mont);
/* cada montaria da ficha: {id, nome, monstro, max, corcel, extra, personalizada} */
function montariasDaFicha(ficha) {
  const estabulo = ficha.estabulo || {},
    lista = [];
  const comAjuste = (id, base) => {
    const meu = (estabulo[id] || {}).mon;
    return { monstro: meu || base, personalizada: !!meu, nome: (estabulo[id] || {}).nome || (meu && meu.nome) || '' };
  };
  if (temCorcel(ficha)) {
    const c = comAjuste('corcel', corcelDoCartao(ficha));
    lista.push({ id: 'corcel', corcel: true, ...c, max: c.personalizada ? pvDoMonstro(c.monstro) : pvDoCorcel(ficha) });
  }
  const vistas = new Set();
  for (const item of ficha.itens || []) {
    const doBestiario = MONTARIAS_DA_LOJA[item.k];
    if (!doBestiario || vistas.has(item.k)) continue;
    vistas.add(item.k);
    const daLoja = typeof monstroDoSrd === 'function' && dadosProntos() ? monstroDoSrd(doBestiario) : null,
      c = comAjuste(item.k, daLoja);
    lista.push({ id: item.k, ...c, nome: c.nome || item.n, max: c.monstro ? pvDoMonstro(c.monstro) : 0 });
  }
  for (const [id, x] of Object.entries(estabulo))
    if (x.extra && x.mon)
      lista.push({
        id,
        extra: true,
        personalizada: true,
        monstro: x.mon,
        nome: x.nome || x.mon.nome,
        max: Math.max(pvDoMonstro(x.mon), x.fiel ? 5 * nivelNaClasse(ficha, 'guerreiro') : 0)
      }); // fiel: Montaria Fiel (236)
  return lista;
}
/* a montaria com o que leva: CA da barda, deslocamento das ferraduras, carga e avisos */
function montariaComItens(ficha, montaria) {
  const m = montaria.monstro || {},
    itens = (ficha.itens || []).filter(item => item.mont === montaria.id),
    destreza = Math.floor(((+(m.at || {}).des || 10) - 10) / 2);
  let ca = +m.ca || 10,
    temBarda = false,
    caDe = '',
    maisDesl = 0;
  const avisos = [];
  for (const item of itens) {
    const barda = BARDAS[item.k];
    if (barda || /^barda/i.test(item.n || '')) temBarda = true;
    if (barda) {
      const daBarda = barda[0] + (barda[1] === 'L' ? destreza : barda[1] === 'M' ? Math.min(2, destreza) : 0);
      if (daBarda > ca) [ca, caDe] = [daBarda, item.n]; // barda não soma com a armadura natural: vale a maior
    }
    const efeito = efeitosDoItem(item) || {};
    if (+efeito.ca) ca += +efeito.ca;
    if (+efeito.desl) maisDesl += +efeito.desl;
    if (/ferradura_veloz$/.test(item.k || '') || /^ferraduras da velocidade/i.test(item.n || '')) maisDesl += 9;
    if (/ferradura_zefiro$/.test(item.k || '') || /^ferraduras do z[eé]firo/i.test(item.n || '')) avisos.push('anda sobre água e lava sem deixar rastro');
    if (item.k === 'srd_sela_militar') avisos.push('vantagem para não cair da sela');
  }
  // o deslocamento a pé é o primeiro número ("18 m, Voo 18 m"): as ferraduras somam nele
  const desl = maisDesl ? String(m.desl || '').replace(/(\d+(?:[.,]\d+)?)/, n => String(+n.replace(',', '.') + maisDesl).replace('.', ',')) : m.desl || '';
  if (/voo|nado|nata/i.test(desl) && !montaria.corcel && !itens.some(item => item.k === 'srd_sela_exotica'))
    avisos.push('para montar uma criatura que voa ou nada, use uma sela exótica');
  const carga = itens.reduce((soma, item) => soma + (+item.kg || 0) * (+item.q || 1), 0),
    capacidade = (+(m.at || {}).for || 10) * 7.5 * (CARGA_POR_TAMANHO[m.tam] || 1);
  return { ca, caDe, temBarda, desl, itens, avisos, carga, capacidade };
}
/* a montaria leva uma barda? (é o que troca as imagens para as "com armadura") */
const montariaArmada = (ficha, id) => (ficha.itens || []).some(item => item.mont === id && (BARDAS[item.k] || /^barda/i.test(item.n || '')));
/* a imagem da montaria: com barda, a "com armadura" (se houver); sem, a normal (a do estábulo, a do corcel antiga ou a da criatura) */
function imagemDaMontaria(ficha, montaria, comItens) {
  const doEstabulo = (ficha.estabulo || {})[montaria.id] || {},
    armada = comItens ? comItens.temBarda : montariaArmada(ficha, montaria.id);
  if (armada && doEstabulo.imgArm) return doEstabulo.imgArm;
  return doEstabulo.img || (montaria.corcel && ficha.tokImgCorcel) || (montaria.monstro && montaria.monstro.img) || '';
}
let pediuOBestiarioDasMontarias = false;
const kgDaMontaria = n => String(Math.round(n * 10) / 10).replace('.', ',');
function nomeDaMontaria(ficha, montaria) {
  if (montaria.nome || !montaria.corcel) return montaria.nome || 'Montaria';
  const nivel = Math.max(2, +ficha.corcelLv || 2),
    tipo = TIPOS_DE_CORCEL[ficha.corcelTipo];
  return ficha.sis === '2014'
    ? 'Corcel (cavalo de guerra)'
    : tipo
      ? `${tipo[3]} Corcel ${tipo[0]} · ${nivel}º círculo`
      : 'Corcel sobrenatural (escolha o tipo)';
}
function linhaDaMontariaHTML(ficha, montaria) {
  const guardado = (ficha.montarias || {})[montaria.id] || {},
    pv = montaria.max ? Math.max(0, montaria.max - (+guardado.dano || 0)) : null,
    nome = nomeDaMontaria(ficha, montaria),
    id = esc(montaria.id);
  let resumo = 'carregando o bestiário…',
    extras = '';
  if (montaria.monstro) {
    const x = montariaComItens(ficha, montaria);
    resumo =
      `CA ${x.ca}${x.caDe ? ' (' + x.caDe.toLowerCase() + ')' : ''} · ${x.desl}` +
      (montaria.corcel && !montaria.personalizada && ficha.sis !== '2014' ? ` · Investida 1d8+${Math.max(2, +ficha.corcelLv || 2)}` : '') +
      ` · carga ${kgDaMontaria(x.carga)}/${kgDaMontaria(x.capacidade)} kg`;
    extras =
      (x.itens.length ? `<p class="mute" style="margin:0 0 6px;font-size:13px">Leva: ${x.itens.map(item => esc(item.n)).join(', ')}</p>` : '') +
      x.avisos.map(t => `<p class="mute" style="margin:0 0 6px;font-size:13px">• ${esc(t)}</p>`).join('');
  }
  const imagem = imagemSegura(imagemDaMontaria(ficha, montaria)),
    retrato = imagem
      ? `<img src="${imagem}" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px">`
      : '';
  const acao =
    montaria.corcel && ficha.sis !== '2014' && TIPOS_DE_CORCEL[ficha.corcelTipo]
      ? `<button class="btn sm${guardado.uso ? '' : ' pri'}" data-a="montacao" aria-pressed="${!!guardado.uso}"` +
        ` title="Volta no descanso longo">${esc(TIPOS_DE_CORCEL[ficha.corcelTipo][2])}: ${guardado.uso ? 'usada' : 'disponível'}</button>`
      : '';
  return (
    `<div class="montl" data-m="${id}" style="padding:8px 0;border-top:1px solid var(--line)">` +
    `<p style="margin:0">${retrato}<b>${esc(nome)}</b>${pv === null ? '' : ` <span class="mute">· PV ${pv}/${montaria.max}</span>`}` +
    (montaria.personalizada && !montaria.extra ? ' <span class="mute" style="font-size:13px">· personalizada</span>' : '') +
    `</p><p class="mute" style="margin:2px 0 6px;font-size:13px">${esc(resumo)}</p>${extras}` +
    `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">` +
    (pv === null
      ? ''
      : `<input id="montq-${id}" type="number" inputmode="numeric" min="0" placeholder="Valor" style="width:84px"` +
        ` aria-label="Dano ou cura em ${esc(nome)}">` +
        `<button class="btn sm" data-a="montdano" data-m="${id}" style="color:var(--acc)">− Dano</button>` +
        `<button class="btn sm" data-a="montcura" data-m="${id}" style="color:var(--ok)">+ Cura</button>`) +
    acao +
    `<button class="btn sm ghost" data-a="montficha" data-m="${id}">Ficha</button>` +
    `<button class="btn sm ghost" data-a="montitens" data-m="${id}">🎒 Itens</button>` +
    (typeof SESSAO !== 'undefined' && SESSAO ? `<button class="btn sm ghost" data-a="montmapa" data-m="${id}">♞ No mapa</button>` : '') +
    `</div></div>`
  );
}
function montariaHTML(ficha) {
  if (typeof ehCpr === 'function' && ehCpr(ficha)) return '';
  const montarias = montariasDaFicha(ficha);
  if (!montarias.length && typeof ehSw === 'function' && ehSw(ficha)) return ''; // no SW5e o cartão só aparece com montaria
  // a ficha das montarias da loja vem do bestiário, que chega depois do site: quando chegar, a ficha se redesenha
  if (montarias.some(m => !m.monstro) && !pediuOBestiarioDasMontarias && typeof dadosCarrega === 'function') {
    pediuOBestiarioDasMontarias = true;
    dadosCarrega().then(() => typeof desenhaFicha === 'function' && desenhaFicha());
  }
  return (
    `<div class="card montaria"><h3 class="row" style="justify-content:space-between;gap:8px">♞ Montaria${montarias.length > 1 ? 's' : ''}` +
    `<button class="btn sm ghost" data-a="montnova">+ Montaria</button></h3>` +
    (montarias.length
      ? montarias.map(m => linhaDaMontariaHTML(ficha, m)).join('')
      : `<p class="mute" style="margin:0;font-size:13px">Nenhuma. Compre uma na loja, chame o corcel ou acrescente qualquer criatura.</p>`) +
    `</div>`
  );
}
/* o botão do inventário que põe o item na montaria (ou devolve ao personagem) */
function botaoDaMontariaNoItemHTML(ficha, item, i) {
  if (MONTARIAS_DA_LOJA[item.k] || !temMontaria(ficha)) return '';
  const na = itemNaMontaria(ficha, item);
  return (
    `<button class="chip ${na ? 'on' : ''}" data-a="itmont" data-v="${i}" title="Levar na montaria: não pesa para você">` +
    `${na ? '♞ Na montaria' : '♞ Montaria'}</button>`
  );
}
