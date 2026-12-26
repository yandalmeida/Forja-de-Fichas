/* ================= MONTARIA DO PALADINO: o cartão na aba Combate =================
   Quem tem Encontrar Montaria (Find Steed) vê o corcel na aba Combate: tipo, CA, PV, deslocamento e a Investida, com o botão que abre a
   ficha completa dele (corcelFicha, mod/ficha/197). No mapa, o token do corcel leva a mesma ficha (corcelCria, mod/mesa/050).
   O círculo do corcel é o da última vez que a magia foi conjurada (ficha.corcelLv; sem isso, 2º). */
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
  srd_mastim: 'srd_mastiff',
  srd_elefante: 'srd_elephant'
};
const temCorcel = ficha =>
  !!ficha.corcelTipo || !!ficha.corcelLv || (ficha.magias || []).some(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim()));
/* PV máximos do corcel: os mesmos números da ficha dele (mod/ficha/197) */
const pvDoCorcel = ficha => (ficha.sis === '2014' ? 19 : 5 + 10 * Math.max(2, +ficha.corcelLv || 2));
/* cada montaria da ficha: {id, nome, max, corcel}. O dano sofrido fica em ficha.montarias[id].dano (o descanso longo zera) */
function montariasDaFicha(ficha) {
  const lista = [];
  if (temCorcel(ficha)) lista.push({ id: 'corcel', corcel: true, max: pvDoCorcel(ficha) });
  const vistas = new Set();
  for (const item of ficha.itens || []) {
    const doBestiario = MONTARIAS_DA_LOJA[item.k];
    if (!doBestiario || vistas.has(item.k)) continue;
    vistas.add(item.k);
    const monstro = typeof monstroDoSrd === 'function' && dadosProntos() ? monstroDoSrd(doBestiario) : null;
    lista.push({ id: item.k, nome: item.n, max: monstro ? +monstro.pv || 0 : 0, monstro });
  }
  return lista;
}
let pediuOBestiarioDasMontarias = false;
function linhaDaMontariaHTML(ficha, montaria) {
  const guardado = (ficha.montarias || {})[montaria.id] || {},
    pv = montaria.max ? Math.max(0, montaria.max - (+guardado.dano || 0)) : null;
  let nome, resumo;
  if (montaria.corcel) {
    const nivel = Math.max(2, +ficha.corcelLv || 2),
      tipo = TIPOS_DE_CORCEL[ficha.corcelTipo];
    nome =
      ficha.sis === '2014' ? 'Corcel (cavalo de guerra)' : tipo ? `${tipo[3]} Corcel ${tipo[0]} · ${nivel}º círculo` : 'Corcel sobrenatural (escolha o tipo)';
    resumo =
      ficha.sis === '2014'
        ? 'CA 11 · 18 m · Cascos +6 (2d6+4 contundente)'
        : `CA ${10 + nivel} · 18 m${nivel >= 4 ? ', voo 18 m' : ''} · Investida 1d8+${nivel}` + (tipo ? ' ' + tipo[1] : '');
  } else {
    nome = montaria.nome;
    const m = montaria.monstro;
    resumo = m ? `CA ${m.ca} · ${m.desl}` : 'carregando o bestiário…';
  }
  const acao =
    montaria.corcel && ficha.sis !== '2014' && TIPOS_DE_CORCEL[ficha.corcelTipo]
      ? `<button class="btn sm${guardado.uso ? '' : ' pri'}" data-a="montacao" aria-pressed="${!!guardado.uso}"` +
        ` title="Volta no descanso longo">${esc(TIPOS_DE_CORCEL[ficha.corcelTipo][2])}: ${guardado.uso ? 'usada' : 'disponível'}</button>`
      : '';
  return (
    `<div class="montl" data-m="${esc(montaria.id)}" style="padding:8px 0;border-top:1px solid var(--line)">` +
    `<p style="margin:0"><b>${esc(nome)}</b>${pv === null ? '' : ` <span class="mute">· PV ${pv}/${montaria.max}</span>`}</p>` +
    `<p class="mute" style="margin:2px 0 8px;font-size:13px">${esc(resumo)}</p>` +
    `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">` +
    (pv === null
      ? ''
      : `<input id="montq-${esc(montaria.id)}" type="number" inputmode="numeric" min="0" placeholder="Valor" style="width:84px"` +
        ` aria-label="Dano ou cura em ${esc(nome)}">` +
        `<button class="btn sm" data-a="montdano" data-m="${esc(montaria.id)}" style="color:var(--acc)">− Dano</button>` +
        `<button class="btn sm" data-a="montcura" data-m="${esc(montaria.id)}" style="color:var(--ok)">+ Cura</button>`) +
    acao +
    `<button class="btn sm ghost" data-a="montficha" data-m="${esc(montaria.id)}">Ver a ficha</button></div></div>`
  );
}
function montariaHTML(ficha) {
  const montarias = montariasDaFicha(ficha);
  if (!montarias.length) return '';
  // a ficha das montarias da loja vem do bestiário, que chega depois do site: quando chegar, a ficha se redesenha
  if (montarias.some(m => !m.corcel && !m.monstro) && !pediuOBestiarioDasMontarias && typeof dadosCarrega === 'function') {
    pediuOBestiarioDasMontarias = true;
    dadosCarrega().then(() => typeof desenhaFicha === 'function' && desenhaFicha());
  }
  return `<div class="card montaria"><h3>♞ Montaria${montarias.length > 1 ? 's' : ''}</h3>${montarias.map(m => linhaDaMontariaHTML(ficha, m)).join('')}</div>`;
}
