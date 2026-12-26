/* ---------- Magia da Oficina no combate automático ----------
   Alcance, área, tempo e duração são escolhas, para a mira abrir no mapa e os efeitos acabarem na hora. Ao salvar, magiaComAlcanceEArea escreve
   `al` (o texto do alcance) e `ar` (a área, lida por areaDaDefesa em mod/ficha/160).
   Campos: alT ('pessoal', 'toque', 'dist', 'vista', 'ilim') · alM metros · arF/arM/arW área. */
const TEMPOS_DE_MAGIA = ['Ação', 'Ação bônus', 'Reação', '1 minuto', '10 minutos', '1 hora'];
const DURACOES_DE_MAGIA = ['Instantânea', '1 rodada', '1 minuto', '10 minutos', '1 hora', '8 horas', '24 horas', 'Até ser dissipada'];
const ALCANCES_DE_MAGIA = [
  ['pessoal', 'Pessoal'],
  ['toque', 'Toque'],
  ['dist', 'Distância'],
  ['vista', 'Visão'],
  ['ilim', 'Ilimitado']
];
/* criação de antes: lê o alcance e a área do que estava escrito */
function preparaMagiaParaEditar(magia) {
  if (magia.alT) return;
  const lido = masmorraAlcanceGuess({ a: magia.al, res: magia.r, ar: magia.ar });
  Object.assign(magia, { alT: magia.al ? lido.t : 'dist', alM: lido.m || '', arF: lido.f || '', arM: String(lido.as || ''), arW: String(lido.aw || '') });
}
const areaDosCampos = magia => {
  const metros = numeroDoCampo(magia.arM);
  if (!magia.arF || !metros) return null;
  const largura = ['linha', 'muralha'].includes(magia.arF) ? numeroDoCampo(magia.arW) : 0;
  return { f: magia.arF, m: metros, ...(largura ? { w: largura } : {}) };
};
function magiaComAlcanceEArea(magia) {
  const ar = areaDosCampos(magia);
  const alcance = magia.alT === 'dist' ? metrosEscritos(numeroDoCampo(magia.alM)) : (ALCANCES_DE_MAGIA.find(([k]) => k === magia.alT) || ['', 'Pessoal'])[1];
  const area = ar ? areaDaDefesa(ar).lab : '';
  return { ...magia, ar, al: alcance + (area ? ` (${area.charAt(0).toLowerCase()}${area.slice(1)})` : '') };
}
function faltaNaMagia(magia) {
  preparaMagiaParaEditar(magia);
  const falta = [];
  const causaDano = String(magia.dado || '').trim() && !['', 'CURA', 'TEMP'].includes(magia.kind);
  if (causaDano && !magia.tipo2) falta.push('o tipo de dano');
  if (['AUTO', 'CURA', 'TEMP'].includes(magia.kind) && !String(magia.dado || '').trim()) falta.push('os dados');
  if (magia.kind && magia.alT === 'dist' && !numeroDoCampo(magia.alM)) falta.push('o alcance em metros');
  if (magia.arF && !numeroDoCampo(magia.arM)) falta.push('o tamanho da área');
  return falta;
}
function leituraDaMagiaHTML(magia) {
  const falta = faltaNaMagia(magia);
  if (falta.length) return `<b style="color:var(--acc)">⚠ Falta ${esc(comVirgulas(falta))}.</b>`;
  if (!magia.kind && !magia.arF && !efeitoTemX(magia.ef)) return '📖 Só texto: na mesa, ela é anunciada e o mestre resolve à mão.';
  const area = areaDosCampos(magia);
  const como = { ATQ: 'ataque mágico', AUTO: 'dano direto', CURA: 'cura', TEMP: 'PV temporários' }[magia.kind];
  const atributo = ATRIBUTO_DA_SIGLA[magia.kind];
  const partes = [
    como || (atributo ? 'salvaguarda de ' + NOME_DO_ATRIBUTO[atributo] : ''),
    area ? 'mira no mapa: ' + areaDaDefesa(area).lab.toLowerCase() : 'nos alvos marcados',
    magia.dado ? `${magia.dado} ${magia.tipo2 || ''}`.trim() : ''
  ];
  return `⚙ <b>No combate:</b> ${esc(partes.filter(Boolean).join(' · '))}`;
}
const opcaoDeAntes = (opcoes, atual) => (atual && !opcoes.includes(atual) ? [...opcoes, atual] : opcoes).map(nome => [nome, nome]);
const escolhaDaMagia = (chave, rotulo, opcoes, atual) =>
  `<div><label for="hb-${chave}">${rotulo}</label><select id="hb-${chave}" data-hb="${chave}">${opcoesDoCampoHTML(opcoes, atual)}</select></div>`;
const numeroDaMagia = (chave, rotulo, valor, exemplo) =>
  `<div><label for="hb-${chave}">${rotulo}</label><input id="hb-${chave}" data-hb="${chave}" inputmode="decimal" value="${esc(valor || '')}" placeholder="${exemplo}"></div>`;
const alcanceDaMagiaHTML = magia =>
  escolhaDaMagia('t', 'Tempo', opcaoDeAntes(TEMPOS_DE_MAGIA, magia.t), magia.t || 'Ação') +
  escolhaDaMagia('alT', 'Alcance', ALCANCES_DE_MAGIA, magia.alT) +
  (magia.alT === 'dist' ? numeroDaMagia('alM', 'Metros', magia.alM, '18') : '') +
  escolhaDaMagia('arF', 'Área', MASMORRA_AREAS, magia.arF) +
  (magia.arF ? numeroDaMagia('arM', MASMORRA_ALAB[magia.arF], magia.arM, '6') : '') +
  (['linha', 'muralha'].includes(magia.arF) ? numeroDaMagia('arW', 'Largura (m)', magia.arW, magia.arF === 'muralha' ? '0,3' : '1,5') : '') +
  escolhaDaMagia('dur', 'Duração', opcaoDeAntes(DURACOES_DE_MAGIA, magia.dur), magia.dur || 'Instantânea');
document.addEventListener('change', () => {
  const linha = document.getElementById('leitura-mag');
  if (linha && criacaoAberta && criacaoAberta.tipo === 'mag') linha.innerHTML = leituraDaMagiaHTML(criacaoAberta);
});
