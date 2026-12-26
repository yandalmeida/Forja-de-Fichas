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
const temMontaria = ficha =>
  !!ficha.corcelTipo || !!ficha.corcelLv || (ficha.magias || []).some(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim()));
function montariaHTML(ficha) {
  if (!temMontaria(ficha)) return '';
  const nivel = Math.max(2, +ficha.corcelLv || 2),
    de2014 = ficha.sis === '2014',
    tipo = TIPOS_DE_CORCEL[ficha.corcelTipo];
  const resumo = de2014
    ? 'CA 11 · 19 PV · 18 m · Cascos +6 (2d6+4 contundente)'
    : `CA ${10 + nivel} · ${5 + 10 * nivel} PV · 18 m${nivel >= 4 ? ', voo 18 m' : ''} · Investida 1d8+${nivel}` + (tipo ? ' ' + tipo[1] : '');
  const nome = de2014 ? 'Corcel (cavalo de guerra)' : tipo ? `${tipo[3]} Corcel ${tipo[0]}` : 'Corcel sobrenatural (escolha o tipo)';
  return (
    `<div class="card montaria"><h3>♞ Montaria</h3>` +
    `<p style="margin:0"><b>${esc(nome)}</b>${de2014 ? '' : ` <span class="mute">· ${nivel}º círculo</span>`}</p>` +
    `<p class="mute" style="margin:4px 0 10px;font-size:13px">${esc(resumo)}</p>` +
    `<div class="row" style="gap:8px"><button class="btn sm" data-a="corcelficha">Ver a ficha do corcel</button></div></div>`
  );
}
