/* ================= SW5e: MAESTRIAS E ESCOLHAS NO COMBATE =================
   O que cada maestria de combate, a Presa do Caçador, a Armadura Personalizada e afins fazem sozinhas na mesa. As listas de escolha
   estão em 10-nucleo/026-sw5e-opcoes*.js; os botões de ação, em mod/ficha/223. O que não está aqui nem lá aparece como "Só texto" na
   janela de escolha (NO_COMBATE_SW, mod/ficha/223). */
const temEscolhaSw = (ficha, chave) => ehSw(ficha) && swVezesEscolhida(ficha, chave) > 0;

const temFluxoFocado = ficha => ehSw(ficha) && daClasseSw('sw_sentinela', 'path_of_focus', 13)(ficha).vezes > 0;
/* Maestria de Sentinela: esquivando, a primeira reação da rodada não acaba com a reação (gravaEconomia, 20-mesa/050) */
function reacaoDobradaSw(token) {
  const { esq, rx2, re } = economiaDe(token);
  const { f: ficha } = esq && !rx2 && !re ? infoDoToken(token) : {};
  return !!ficha && !ehCpr(ficha) && temEscolhaSw(ficha, 'sentinel_mastery');
}

/* ---- ataque e dano (última entrada de FONTES_DE_DANO_EXTRA, 10-nucleo/081) ----
   "abre mão da proficiência": tira o bônus do ataque e soma no dano; liga e desliga no botão do ataque */
function danosDoSw5e({ ficha, contas }, add) {
  if (!ehSw(ficha)) return;
  const { pb } = contas;
  const tem = chave => temEscolhaSw(ficha, chave);
  const propriedade = (W, p) => swPropriedadesDaArma(W.arma).tem.has(p);
  const grupo = W => (swArmaDoCatalogo(W.arma) || {}).grupo;
  const semProficiencia = (id, n, dano, serve, q) =>
    add({ id, n, e: String(dano), hit: -pb, w: W => W.arma.prof !== false && serve(W), q: `−${pb} no ataque e +${dano} no dano · ${q}` });
  const comMetade = Math.floor(pb * 1.5);
  if (tem('great_weapon_mastery'))
    semProficiencia('mae_grande', 'Maestria de Arma Grande', 2 * pb, W => propriedade(W, 'two') && grupo(W) !== 'blaster', 'arma de duas mãos');
  if (tem('sharpshooter_mastery')) semProficiencia('mae_elite', 'Maestria de Atirador de Elite', 2 * pb, W => grupo(W) === 'blaster', 'alvo a mais de 9 m');
  if (tem('split_mastery')) semProficiencia('mae_separavel', 'Maestria de Armas Separáveis', pb, W => W.corpo, 'com uma arma em cada mão');
  if (tem('twin_blade_mastery'))
    semProficiencia('mae_dupla', 'Maestria de Lâmina Dupla', comMetade, W => W.corpo && propriedade(W, 'dou'), 'arma dupla com as duas mãos');
  if (tem('versatile_mastery')) {
    const versatil = W => propriedade(W, 'ver');
    semProficiencia('mae_versatil', 'Maestria Versátil', pb, versatil, 'arma versátil em uma mão');
    semProficiencia('mae_versatil2', 'Maestria Versátil, duas mãos', comMetade, versatil, 'arma versátil nas duas mãos');
  }
  // uma vez por turno: na mesa, a pergunta aparece depois do acerto (OPORTUNIDADES_DE_DANO, 10-nucleo/080)
  const umaPorTurno = (id, n, e, w, q) => add({ id, n, e: String(e), w, q: '1×/turno, ' + q });
  if (tem('covert_mastery')) umaPorTurno('mae_furtiva', 'Maestria Furtiva', pb, null, 'atacando escondido');
  if (tem('guerrilla_mastery')) umaPorTurno('mae_guerrilha', 'Maestria de Guerrilha', 2 * pb, null, 'com outro inimigo do alvo a 1,5 m dele');
  if (tem('onslaught_mastery')) umaPorTurno('mae_investida', 'Maestria de Investida', pb, W => W.corpo, 'depois de andar 3 m em linha reta até o alvo');
  if (tem('mounted_mastery')) umaPorTurno('mae_montada', 'Maestria Montada', pb, W => W.corpo, 'montado, contra alguém a pé menor que a montaria');
  // Golpe Duplo (sentinela 2º): 1 ponto de Força; com o Fluxo Focado (13º), pode ser 1d4 de graça
  const sentinela = nivelNaClasse(ficha, 'sw_sentinela');
  if (sentinela >= 2) add({ id: 'golpeduplo', n: 'Golpe Duplo', e: '1' + swDadoPorNivel(sentinela), gasta: 'swforca', q: '1×/rodada, gasta 1 ponto de Força' });
  if (temFluxoFocado(ficha)) add({ id: 'golpefocado', n: 'Golpe Duplo (Fluxo Focado)', e: '1d4', q: '1×/rodada, sem gastar pontos' });
  if (tem('hab:Matador de Colossos')) umaPorTurno('colosso', 'Matador de Colossos', '1d8', null, 'alvo já ferido');
}

/* ---- reações de quem foi atingido (reacaoFicha, 20-mesa/080) ---- */
function reacoesDoSw5e(ficha, contas, ataque, dano) {
  if (!ehSw(ficha)) return [];
  const { pb } = contas;
  const opcoes = [];
  const ca = ataque ? (ataque.ca ?? contas.ca) : contas.ca;
  const erraria = bonus => !!ataque && ataque.n !== 20 && ataque.t < ca + bonus;
  const naCa = (n, bonus, mais = {}) =>
    erraria(bonus) && opcoes.push({ n, d: `CA ${ca + bonus} contra ${ataque.t}: o ataque erra`, fx: () => 0, ac: 1, ...mais });
  const comArma = !!ataque && !ataque.mag;
  const armadura = (ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma)[2];
  if (temEscolhaSw(ficha, 'duelist_mastery') && comArma && ataque.c !== false && !ficha.escudo) naCa('Maestria de Duelista', pb);
  if (temEscolhaSw(ficha, 'equilibrium_mastery') && comArma && !ficha.escudo && (armadura === 'n' || armadura === 'l')) naCa('Maestria de Equilíbrio', pb);
  if (temEscolhaSw(ficha, 'shield_mastery') && ficha.escudo && ataque && dano > 0)
    opcoes.push({ n: 'Maestria de Escudo', d: 'reduz ' + pb + ' do dano', fx: v => ({ v: Math.max(0, v - pb), tx: 'reduziu ' + pb }) });
  // Escudo da Força (consular 2º): soma SAB ou CAR à CA, com contador próprio (10-nucleo/029)
  const escudo = recursosDaFicha(ficha, contas).find(r => r.n === 'Escudo da Força');
  if (escudo && usosQueSobram(ficha, escudo) > 0) naCa('Escudo da Força', Math.max(1, contas.m.sab, contas.m.car), { res: escudo.id });
  // Deflexão (sentinela 2º): 1 ponto de Força, soma o dado de Combate Cinético à CA
  const sentinela = nivelNaClasse(ficha, 'sw_sentinela');
  const pontos = ((contas.swp || {}).forca || {}).resta || 0;
  if (sentinela >= 2 && pontos > 0) {
    const dado = swDadoPorNivel(sentinela);
    if (erraria(+dado.slice(1)))
      opcoes.push({
        n: 'Deflexão',
        d: `+1${dado} na CA ${ca} contra ${ataque.t} · gasta 1 ponto de Força, sem usar a reação`,
        fx(v) {
          const { total } = rolaExpressao('1' + dado);
          const errou = ataque.t < ca + total;
          setTimeout(() => mudaFicha(f => (f.swPts = { ...f.swPts, forca: (+(f.swPts || {}).forca || 0) + 1 })), 0);
          return { v: errou ? 0 : v, tx: 'CA +' + total + ': ' + (errou ? 'o ataque errou' : 'ainda acerta') };
        }
      });
  }
  return opcoes;
}

/* ---- salvaguardas ---- */
/* motivo da vantagem contra estas condições, ou '' (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) */
function vantagemDoSw5eNaSalvaguarda(ficha, condicoes) {
  if (!condicoes.includes('amedrontado')) return '';
  if (temEscolhaSw(ficha, 'berserk_mastery')) return 'Maestria Berserker';
  return temEscolhaSw(ficha, 'hab:Vontade de Aço') ? 'Vontade de Aço' : '';
}
/* Calmo e Controlado (erudito 14º): soma INT depois de falhar (salvaguardaOpcoes, 20-mesa/130) */
function calmoEControlado(ficha, contas, teste) {
  const recurso = ehSw(ficha) && recursosDaFicha(ficha, contas).find(r => r.n === 'Calmo e Controlado');
  if (!recurso || usosQueSobram(ficha, recurso) < 1 || contas.m.int < 1 || teste.tot + contas.m.int < teste.cd) return null;
  return { d: 'soma ' + contas.m.int + ' (INT) ao total ' + teste.tot, res: recurso.id, soma: String(contas.m.int) };
}

/* ---- CA e armadura ---- */
const caDoSw5e = ficha => (temEscolhaSw(ficha, 'hab:Camada Defletora') ? [['Camada Defletora', 1]] : []);

/* ---- botões ao lado do contador que gastam (o que fazem: PASSOS_DOS_LIVROS, mod/ficha/223) ---- */
const tecnicaElemental = (id, nome, dica, recurso = 'Adepto Elemental') => ({
  id,
  n: nome,
  dica,
  recurso,
  quando: ficha => temEscolhaSw(ficha, 'hab:' + nome)
});
ACOES_DOS_LIVROS.push(
  {
    id: 'causardano',
    n: 'Causar Dano',
    dica: 'Ação: um inimigo a até 18 m faz CON ou sofre dano necrótico, metade se passar',
    recurso: 'Canalizar a Força',
    quando: ficha => temEscolhaSw(ficha, 'hab:Causar Dano')
  },
  {
    id: 'prestarauxilio',
    n: 'Prestar Auxílio',
    dica: 'Ação bônus: cura quem você marcar a até 1,5 m; sem ninguém marcado, você',
    recurso: 'Canalizar a Força',
    quando: ficha => temEscolhaSw(ficha, 'hab:Prestar Auxílio')
  },
  {
    id: 'campodefensivo',
    n: 'Ligar o campo',
    dica: 'Ação bônus: 1d12 + nível de berserker em PV temporários',
    recurso: 'Campo Defensivo',
    quando: ficha => temEscolhaSw(ficha, 'hab:Campo Defensivo')
  },
  {
    id: 'cabodecaptura',
    n: 'Cabo de Captura',
    dica: 'Ação bônus: uma criatura marcada a até 4,5 m faz FOR ou é puxada 3 m',
    quando: ficha => temEscolhaSw(ficha, 'hab:Cabo de Captura')
  },
  tecnicaElemental('el_brasa', 'Floreio da Brasa Ardente', 'Ação: os marcados fazem CON ou ficam cegos até o fim do seu próximo turno'),
  tecnicaElemental('el_mao', 'Mão Esmagadora da Montanha', 'Ação: um alvo marcado faz FOR ou sofre 2d6 cinético e fica contido'),
  tecnicaElemental('el_chama', 'Chama do Filhote', 'Ação: linha de 9 m, os marcados fazem DES, 3d8 de fogo, metade se passar'),
  tecnicaElemental('el_gelo', 'Enxame de Coelhos de Gelo', 'Ação: os marcados a até 27 m fazem DES, 3d6 de frio, metade se passar'),
  tecnicaElemental('el_terra', 'Terra que Alcança o Céu', 'Ação: cubo de 6 m, os marcados fazem DES, 3d12 cinético, metade se passar', 'Mestre Elemental'),
  tecnicaElemental('el_rio', 'Rio de Chama Faminta', 'Ação: parede de fogo, os marcados fazem DES, 5d8 de fogo, metade se passar', 'Mestre Elemental')
);

/* ---- ataques a mais que a maestria dá (sem contador: "Ações da subclasse e da espécie") ---- */
const golpeDaMaestria = (id, n, chave, dica) => ({ id, n, dica, quando: ficha => temEscolhaSw(ficha, chave) });
ACOES_DOS_LIVROS.push(
  golpeDaMaestria(
    'mg_grande',
    'Golpe da Arma Grande',
    'great_weapon_mastery',
    'Ação bônus, depois de um crítico ou de derrubar alguém a 0 PV: um ataque corpo a corpo'
  ),
  golpeDaMaestria(
    'mg_tiro',
    'Tiro extra',
    'snapshot_mastery',
    'Ação bônus: um tiro de blaster a até 9 m, sem a proficiência; tire-a também do primeiro ataque'
  ),
  golpeDaMaestria('mg_duas', 'Golpe extra: Duas Armas', 'dual_wield_mastery', '1×/turno, junto do ataque da ação bônus: mais um golpe sem a proficiência'),
  golpeDaMaestria(
    'mg_separavel',
    'Golpe extra: Armas Separáveis',
    'split_mastery',
    '1×/turno, junto do ataque da ação bônus: mais um golpe sem a proficiência'
  ),
  golpeDaMaestria(
    'mg_briga',
    'Golpe extra: Briga',
    'brawler_mastery',
    '1×/turno, depois de acertar desarmado ou com arma de uma mão: um ataque desarmado sem a proficiência'
  ),
  golpeDaMaestria('mg_arremesso', 'Arremesso extra', 'throwing_mastery', '1×/turno: um arremesso sem a proficiência'),
  golpeDaMaestria(
    'mg_fixa',
    'Ataque da arma fixa',
    'secured_mastery',
    '1×/turno, depois de errar com outra arma: um ataque com a arma fixa, sem a proficiência'
  ),
  golpeDaMaestria('mg_duelo', 'Golpe extra: Duelista', 'duelist_mastery', 'Reação: mais um golpe sem a proficiência; tire-a também do primeiro ataque'),
  golpeDaMaestria(
    'mg_antecipa',
    'Golpe antecipado',
    'counterstrike_mastery',
    'Reação, quando você for o alvo: ataca antes, sem a proficiência; se acertar, o próximo ataque dele tem desvantagem'
  ),
  golpeDaMaestria(
    'mg_postura',
    'Postura defensiva',
    'sentinel_mastery',
    'Ação bônus: até o seu próximo turno, ataques de oportunidade a mais, iguais ao bônus de proficiência, sem gastar a reação'
  ),
  {
    id: 'tempolento',
    n: 'Tempo Lento',
    dica: '1×/rodada, 1 ponto de Força: anda 1,5 m a mais por ponto do dado de Combate Cinético, até o fim do turno',
    quando: ficha => ehSw(ficha) && nivelNaClasse(ficha, 'sw_sentinela') >= 2
  },
  golpeDaMaestria('mg_horda', 'Quebra-Hordas', 'hab:Quebra-Hordas', '1×/turno: a mesma arma ataca outra criatura a 1,5 m do primeiro alvo')
);

/* ---- atacar vários de uma vez, e os explosivos e venenos do inventário (mod/ficha/224 e 225) ---- */
const EXPLOSIVO_DE_USAR = /^sw5e_(ap_)?(grenade_(?!launcher)|thermal_detonator|mine_|charge_|projector_|flechette_(clip|mag)|poison(_\d)?$)/;
/* sobra unidade, disparo de um cartucho começado ou mina já armada? */
const explosivoPronto = item => EXPLOSIVO_DE_USAR.test(item.k || '') && [item.q, item.disparos, item.armadas].some(quantos => +quantos > 0);
/* na linha do item (itemHTML, 10-nucleo/050): usar, ou a troca de CD por dano dos mísseis, que vão com o ataque */
function botaoDoExplosivoHTML(ficha, item, indice) {
  if (explosivoPronto(item)) return `<button class="btn sm" data-a="explosivo" data-v="${indice}">Usar</button>`;
  if (!/^sw5e_(ap_)?(missile|rocket)_/.test(item.k || '') || !temEscolhaSw(ficha, 'explosives_mastery')) return '';
  return `<button class="chip ${item.baixa ? 'on' : ''}" data-a="explosivobaixa" data-v="${indice}">CD menor, mais dano</button>`;
}
ACOES_DOS_LIVROS.push(
  golpeDaMaestria('giratorio', 'Ataque Giratório', 'hab:Ataque Giratório', 'Ação: um ataque corpo a corpo contra cada inimigo a até 1,5 m'),
  golpeDaMaestria('saraivada', 'Saraivada', 'hab:Saraivada', 'Ação: um tiro em cada inimigo a até 3 m do ponto que você escolher no mapa'),
  {
    id: 'explosivos',
    n: 'Explosivos e venenos',
    dica: 'Granadas, minas, cartuchos projetores e venenos do inventário',
    quando: ficha => ehSw(ficha) && (ficha.itens || []).some(explosivoPronto)
  }
);

/* as que são uma pergunta da mesa, para a lista "Reações no combate automático" (reacoesPossiveis, 10-nucleo/080) */
const REVIDES_SW = [
  ['equilibrium_mastery', 'Equilíbrio'],
  ['berserk_mastery', 'Berserker'],
  ['formation_mastery', 'Formação'],
  ['onslaught_mastery', 'Investida'],
  ['snapshot_mastery', 'Tiro Rápido'],
  ['disruption_mastery', 'Interrupção'],
  ['hab:Matador de Gigantes', 'Matador de Gigantes'],
  ['hab:Resistir à Maré', 'Resistir à Maré']
];
const revidesDoSw5e = ficha => REVIDES_SW.filter(([chave]) => temEscolhaSw(ficha, chave)).map(([, nome]) => 'Revide: ' + nome);

/* exported danosDoSw5e, reacoesDoSw5e, vantagemDoSw5eNaSalvaguarda, calmoEControlado, caDoSw5e, botaoDoExplosivoHTML, reacaoDobradaSw */
