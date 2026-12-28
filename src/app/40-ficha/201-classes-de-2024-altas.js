/* ---------- Classes de 2024 (e o que valia igual em 2014) do 12º ao 20º nível, e restos da leva 3 ----------
   Cada função diz onde é chamada. temSubclasse e gastaRecurso vêm de 40-ficha/192. */

/* ---- Golpe Brutal (bárbaro 9º, 2024) e Golpe Brutal Aprimorado (13º e 17º): efeitos que vêm com o dado extra ----
   Entram na janela "O que entra no dano?" (EFEITOS_EXTRAS, 10-nucleo/080) e são aplicados por efeitoExtraAplica (mod/nucleo/080). */
const EFEITOS_DO_GOLPE_BRUTAL = [
  { k: 'forte', n: 'Golpe Forte', nv: 9, t: 'empurra o alvo 4,5 m; você pode avançar até metade do deslocamento sem provocar ataques de oportunidade' },
  { k: 'incap', n: 'Golpe Incapacitante', nv: 9, t: '−4,5 m de deslocamento do alvo até o começo do seu próximo turno' },
  { k: 'desconc', n: 'Golpe Desconcertante', nv: 13, t: 'desvantagem na próxima salvaguarda do alvo e sem ataques de oportunidade até o seu próximo turno' },
  { k: 'despedaca', n: 'Golpe Despedaçante', nv: 13, t: 'o próximo ataque de outra criatura contra o alvo ganha +5' }
];
function opcoesDoGolpeBrutal(nivel) {
  const simples = EFEITOS_DO_GOLPE_BRUTAL.filter(e => nivel >= e.nv);
  if (nivel < 17) return simples;
  // no 17º, dois efeitos diferentes: cada par vira uma opção
  const pares = [];
  simples.forEach((a, i) => simples.slice(i + 1).forEach(b => pares.push({ k: a.k + '+' + b.k, n: a.n + ' + ' + b.n, t: a.t + '; ' + b.t })));
  return pares;
}
OPORTUNIDADES_DE_DANO.brutal = { t: 1, semVan: 1 }; // uma vez por turno, na janela do acerto, só se o ataque saiu sem vantagem
Object.assign(EFEITOS_EXTRAS, {
  brutal9: opcoesDoGolpeBrutal(9),
  brutal13: opcoesDoGolpeBrutal(13),
  brutal17: opcoesDoGolpeBrutal(17)
});
/* qual lista o Golpe Brutal usa (chamada por danosDoBarbaro, 10-nucleo/081) */
const efeitosDoGolpeBrutal = nivel => (nivel >= 17 ? 'brutal17' : nivel >= 13 ? 'brutal13' : 'brutal9');

/* aplica os efeitos escolhidos; devolve true se a escolha era do Golpe Brutal */
function golpeBrutalAplica(escolha, src, alvos) {
  const partes = String(escolha || '').split('+');
  if (!partes.every(k => EFEITOS_DO_GOLPE_BRUTAL.some(e => e.k === k))) return false;
  const ate = { src: src.id, n: 1, q: 'ini', anc: 'src' };
  partes.forEach(k => {
    if (k === 'forte') {
      pedeCondicoes(alvos, [], 'Golpe Forte', { src: src.id, emp: 1, mt: 4.5 });
      avisaNaMesa('⚔ Golpe Forte: você pode avançar até metade do deslocamento sem provocar ataques de oportunidade (arraste o token).');
    }
    if (k === 'incap') pedeCondicoes(alvos, [], 'Golpe Incapacitante', { ...ate, vp: -4.5 });
    if (k === 'desconc') {
      pedeCondicoes(alvos, [], 'Golpe Desconcertante', { ...ate, sm: -1 });
      avisaNaMesa('⚔ Golpe Desconcertante: o alvo não faz ataques de oportunidade até o começo do seu próximo turno.');
    }
    if (k === 'despedaca') pedeCondicoes(alvos, [], 'Golpe Despedaçante', { ...ate, dc: '5', uma: 1 });
  });
  return true;
}

/* Ataques Estudados (guerreiro 13º, 2024): ao errar, vantagem no próximo ataque contra a mesma criatura até o fim do seu próximo turno.
   Chamada por efeitosDeTerAtacado (10-nucleo/092) com quem atacou, os alvos e os ids de quem foi acertado. */
function ataquesEstudados(src, alvos, acertos) {
  const ficha = src && infoDoToken(src).f;
  if (!ficha || ficha.sis === '2014' || nivelNaClasse(ficha, 'guerreiro') < 13) return;
  const errados = (alvos || []).filter(t => t && !acertos.includes(t.id) && t.id !== src.id).map(t => t.id);
  if (errados.length) pedeCondicoes(errados, [], 'Ataques Estudados', { src: src.id, vx: 1, uma: 1, n: 1, q: 'fim', anc: 'src' });
}

/* Feitiçaria Encarnada (feiticeiro 7º, 2024): sem usos de Feitiçaria Inata, ativa por 2 Pontos de Feitiçaria.
   Chamada por act.inata (mod/ficha/901) quando os usos acabaram: true = ativou. */
function encarnadaPode(ficha) {
  if (!ficha || ficha.sis === '2014' || nivelNaClasse(ficha, 'feiticeiro') < 7) return false;
  const pontos = recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'pontos');
  return !!pontos && pontos.max - (+(ficha.res || {}).pontos || 0) >= 2;
}

/* ---- Botões nos recursos (chamada por botoesExtrasDoRecurso, 40-ficha/192) ---- */
function botoesDasClassesAltas(ficha, recurso, desligado) {
  if (recurso.id === 'veu' && ficha.sis !== '2014')
    return `<button class="btn sm" data-a="veunatureza"${desligado} title="Ação bônus: invisível até o fim do seu próximo turno">Usar</button>`;
  if ((recurso.id === 'foco' || recurso.id === 'ki') && ficha.sis !== '2014' && temSubclasse(ficha, 'monge', 'mao', 99, 17))
    return (
      `<button class="btn sm" data-a="palmavibra" title="Depois de acertar com golpe desarmado: 4 Focos e marca o alvo">Palma Vibrante</button>` +
      (ficha.palma ? `<button class="btn sm" data-a="palmavibra" data-v="1" title="Encerra as vibrações: CON ou 10d12 de energia">Vibrar</button>` : '')
    );
  if (recurso.id === 'sb_inf')
    return `<button class="btn sm" data-a="arremessainf"${desligado} title="Depois de acertar: CAR ou 8d10 psíquico e incapacitado">Usar</button>`;
  if (recurso.id === 'sb_clar')
    return `<button class="btn sm" data-a="clarividente"${desligado} title="SAB: se falhar, desvantagem contra você e vantagem sua contra ele">Usar</button>`;
  if (recurso.id === 'sb_p20') return `<button class="btn sm" data-a="paladino20"${desligado} title="Ação bônus: assume a forma do 20º nível">Usar</button>`;
  return '';
}

/* exported efeitosDoGolpeBrutal, golpeBrutalAplica, ataquesEstudados, encarnadaPode, botoesDasClassesAltas */
