/* ---------- Classes de prestígio, Cozinheiro, Adepto Marcial e sobras do Místico (frente automacao-dnd) ----------
   Mesmo esquema do 216: contas e botões aqui; o que cada botão faz, e o que cada petisco causa, em mod/ficha/217.
   Só entra o que o catálogo dá com números. Na ficha: mantra (Escolhido), armaMorfica (Guerramorfo) e dmgX.bestial (Garra Sangrenta). */

const naClasse =
  (classe, nivel = 1) =>
  ficha =>
    nivelNaClasse(ficha, classe) >= nivel;
const doAdepto = (chave, nivel) => ficha => ehDoLivro(ficha, 'adepto', 'tb_' + chave, 1) && nivelNaClasse(ficha, 'adepto') >= nivel;
const doCozinheiro = (chave, nivel) => ficha => ehDoLivro(ficha, 'cozinheiro', 'cz_' + chave, 3) && nivelNaClasse(ficha, 'cozinheiro') >= nivel;
const doMistico = (chave, nivel) => ficha => ehDoLivro(ficha, 'mistico', 'mi_' + chave, 1) && nivelNaClasse(ficha, 'mistico') >= nivel;
const MANTRAS = {
  ca: '+1 na CA',
  sab: 'Vantagem em salvaguardas de SAB',
  dano: '+1d6 de dano',
  perc: 'Vantagem em Percepção',
  ataque: '+1 no ataque'
};
const ARMAS_MORFICAS = {
  garras: ['Garras mórficas', '1d10', 'cortante'],
  laminas: ['Lâminas mórficas', '2d4', 'cortante']
};
/* a postura marcial ativa (aba Magias, 40-ficha/110) é desta disciplina? */
function emPosturaDe(ficha, disciplina) {
  const postura = MANOBRAS_DND.L.find(manobra => manobra[0] === (ficha.man || {}).post);
  return !!postura && postura[1] === disciplina;
}
const canalDivino = ficha => (nivelNaClasse(ficha, 'paladino') >= 3 && !nivelNaClasse(ficha, 'clerigo') ? 'canal_p' : 'canal_c');

/* ---- danos a mais (10-nucleo/081) ---- */
function danosDoAdepto({ ficha, contas }, add) {
  if ((ficha.man || {}).post === 'Postura Punitiva')
    add({ id: 'punitiva', n: 'Postura Punitiva', e: '1d6', sempre: true, q: 'inimigos têm vantagem corpo a corpo contra você' });
  if (doAdepto('lamina', 1)(ficha)) add({ id: 'ardor', n: 'Ardor de Batalha', e: '1d8', q: 'quando o ataque acerta com desvantagem' });
  if (doAdepto('lamina', 6)(ficha)) add({ id: 'astuciabat', n: 'Astúcia de Batalha', e: '1d8', q: 'contra criatura surpresa' });
  if (doAdepto('lamina', 14)(ficha)) add({ id: 'maestriabat', n: 'Maestria de Batalha', e: '1d10', adv: true, q: 'em ataques de oportunidade · vantagem' });
  const criterioso = doAdepto('sabio', 1)(ficha) && recursosDaFicha(ficha, contas).find(r => r.n === 'Golpe Criterioso');
  if (criterioso)
    add({
      id: 'criterioso',
      n: 'Golpe Criterioso',
      e: '',
      hitD: '1d4',
      gastaAtk: criterioso.id,
      q: 'soma 1d4 ao ataque de um golpe · gasta ao rolar e desliga sozinho'
    });
}
function danosDoPrestigio({ ficha, contas }, add) {
  if (naClasse('rubi', 10)(ficha))
    add({
      id: 'furiadiv',
      n: 'Fúria Divina',
      e: '1d10',
      adv: true,
      gasta: canalDivino(ficha),
      q: 'num golpe marcial, com a ação bônus · vantagem · gasta 1 Canalizar Divindade ao rolar o dano'
    });
  if (naClasse('garra')(ficha)) add({ id: 'garrasbesta', n: 'Garras da Besta', e: '2', w: W => W.corpo, q: 'lutando com duas armas da Garra de Tigre' });
  if (naClasse('garra', 5)(ficha) && (ficha.dmgX || {}).bestial)
    add({ id: 'dilacerar', n: 'Dilacerar', e: '2d6', tp: 'cortante', q: 'transformado, ao acertar com as duas armas · cortante' });
  const escolhido = nivelNaClasse(ficha, 'escolhido');
  if (escolhido) {
    const ladino = Math.ceil(nivelNaClasse(ficha, 'ladino') / 2);
    add({
      id: 'furtivoesc',
      n: 'Ataque Furtivo (Escolhido)',
      e: escolhido + 'd6',
      w: W => W.acui || W.dist,
      q: '1×/turno, com vantagem ou aliado perto do alvo'
    });
    if (ficha.mantra === 'dano') add({ id: 'mantradano', n: 'Mantra do Escolhido', e: '1d6', sempre: true, q: 'mantra do dia' });
    if (ficha.mantra === 'ataque') add({ id: 'mantraatq', n: 'Mantra do Escolhido', e: '', hit: 1, sempre: true, q: 'mantra do dia' });
    const ressonancia = escolhido >= 3 && recursosDaFicha(ficha, contas).find(r => r.n === 'Ressonância da Alma');
    if (ressonancia)
      add({
        id: 'ressonancia',
        n: 'Ressonância da Alma',
        e: ladino + escolhido + 'd6',
        gasta: ressonancia.id,
        w: W => W.dist,
        q: 'um tiro de até 30 m com todo o Ataque Furtivo · no lugar dele · gasta 1 uso ao rolar o dano'
      });
  }
}

/* ---- números fixos: CA, deslocamento e redução de dano ---- */
const caDoPrestigio = ficha => (naClasse('burilado', 3)(ficha) ? 3 : 0) + (ficha.mantra === 'ca' && naClasse('escolhido')(ficha) ? 1 : 0);
const deslocamentoDoPrestigio = ficha => (naClasse('burilado')(ficha) ? 3 : 0);
/* Reorganização Estrutural (Guerramorfo 2º) e Endurecido (Burilado 2º), em danoQuePassa (mod/mesa/131) */
function reducaoDoPrestigio(ficha, tipo) {
  if (naClasse('guerramorfo', 2)(ficha)) return 1;
  if (!naClasse('burilado', 2)(ficha) || /m[áa]gic/i.test(String(tipo || ''))) return 0;
  const tipos = tiposDe(tipo);
  return tipos.length && tipos.every(t => DANOS_FISICOS.includes(t)) ? 3 : 0;
}

/* ataques que entram sozinhos na lista (armasDosLivros, 208) */
function armasDoPrestigio(ficha, contas) {
  const armas = [];
  const burilado = Math.min(3, nivelNaClasse(ficha, 'burilado'));
  if (burilado) armas.push({ nome: 'Membros de Aço', dado: ['1d8', '1d10', '1d12'][burilado - 1], tipo: 'concussão', attr: 'for' });
  const solSombrio = nivelNaClasse(ficha, 'solsombrio');
  if (solSombrio) armas.push({ nome: 'Artes Marciais do Sol Sombrio', dado: solSombrio >= 6 ? '1d8' : '1d6', tipo: 'concussão', attr: 'des', flag: 'f' });
  // Transformação Bestial: FOR 17; quem tem menos ganha a diferença no ataque e no dano
  if ((ficha.dmgX || {}).bestial && naClasse('garra')(ficha))
    armas.push({ nome: 'Garras bestiais', dado: '1d4', tipo: 'cortante', attr: 'for', bonus: Math.max(0, 3 - contas.m.for) });
  const morfica = naClasse('guerramorfo')(ficha) && ARMAS_MORFICAS[ficha.armaMorfica];
  if (morfica) armas.push({ nome: morfica[0], dado: morfica[1], tipo: morfica[2], attr: 'for', bonus: naClasse('guerramorfo', 3)(ficha) ? 2 : 1 });
  if (doCozinheiro('amassador', 10)(ficha)) armas.push({ nome: 'Bolsa de Combate (9/36 m)', dado: '1d12', tipo: 'concussão', attr: 'des', flag: 'r' });
  return armas;
}

/* ---- reações ao dano (reacaoFicha, 20-mesa/080) ---- */
function reacoesDoPrestigio(ficha, contas, ataque, dano, tipo) {
  const opcoes = [];
  const usoLivre = nome => {
    const recurso = recursosDaFicha(ficha, contas).find(r => r.n === nome || r.id === nome);
    return recurso && usosQueSobram(ficha, recurso) > 0 ? recurso : null;
  };
  const metade = v => Math.floor(v / 2);
  if (ataque && naClasse('eterna', 3)(ficha)) opcoes.push({ n: 'Esquiva Sobrenatural Guiada', d: 'metade do dano', fx: metade });
  const saude = doMistico('imortal', 6)(ficha) && usoLivre('Aumento de Saúde');
  if (saude) opcoes.push({ n: 'Aumento de Saúde', d: 'gasta o foco: metade do dano', res: saude.id, fx: metade });
  // Domínio Elemental (Wu Jen 14º): zera um tipo a que já resiste, por 2 pontos psi
  const psi = doMistico('wujen', 14)(ficha) && usoLivre('psi');
  const resiste =
    psi && defesasDaFicha(ficha, contas).some(defesa => defesa.on !== false && defesa.tp === 'res' && tiposDe(tipo).some(t => defesa.t.includes(t)));
  if (resiste && usosQueSobram(ficha, psi) >= 2)
    opcoes.push({
      n: 'Domínio Elemental',
      d: 'imune a ' + tipo + ' agora · gasta 2 pontos psi',
      res: psi.id,
      fx: () => 0,
      apos: () => gastaMaisUsos(psi.id, 1)
    });
  // Chama do Sol Sombrio (2º): resistência a frio e um raio de fogo de volta
  const chi = tiposDe(tipo).includes('frio') && naClasse('solsombrio', 2)(ficha) && usoLivre('Chi (Sol Sombrio)');
  if (chi) opcoes.push({ n: 'Chama do Sol Sombrio', d: 'metade do frio; depois, use o botão do raio de fogo · gasta 1 chi', res: chi.id, fx: metade });
  return opcoes;
}

/* ---- os botões ---- */
ACOES_DOS_LIVROS.push(
  /* ===== Cozinheiro ===== */
  {
    id: 'temperos',
    n: 'Temperos Aromáticos',
    dica: 'Ação bônus, num aliado que você toque: ele repete a salvaguarda contra enfeitiçado ou amedrontado',
    quando: naClasse('cozinheiro')
  },
  {
    id: 'refrotunda',
    n: 'Usar',
    dica: 'Reação, ao ser acertado corpo a corpo por alguém Grande ou menor: DES ou empurrado ou derrubado',
    quando: naClasse('cozinheiro', 5),
    recurso: 'Reflexão Rotunda'
  },
  {
    id: 'suoraroma',
    n: 'Suor Aromático',
    dica: '1×/descanso longo, ação: aliados a 9 m recuperam o seu nível de cozinheiro e podem atacar com a reação',
    quando: doCozinheiro('sous', 10)
  },
  {
    id: 'arroto',
    n: 'Arroto Sonoro',
    dica: 'CON vezes por descanso longo, ação, cone de 3 m: SAB ou desvantagem para atacar outros',
    quando: doCozinheiro('sargento', 6)
  },
  { id: 'fedor', n: 'Fedor Horroroso', dica: 'Hostis a 3 m subtraem 1d4 das salvaguardas até o seu próximo turno', quando: doCozinheiro('mestrecuca', 10) },
  {
    id: 'pilulagas',
    n: 'Pílula Gasosa',
    dica: 'Petisco lendário num inimigo: CON ou envenenado e com metade do deslocamento',
    quando: doCozinheiro('mestrecuca', 18),
    recurso: 'Petisco Lendário'
  },
  {
    id: 'intoxica',
    n: 'Intoxicar',
    dica: 'Quem comeu dois petiscos adulterados: 1 minuto imune a enfeitiçado e amedrontado, com os seus bônus',
    quando: doCozinheiro('cervejeiro', 3)
  },
  {
    id: 'observavital',
    n: 'Observância Vital',
    dica: 'CON vezes por descanso longo, 1 minuto observando: vê as defesas do alvo marcado',
    quando: doCozinheiro('amassador', 14)
  },
  /* ===== Místico ===== */
  { id: 'avatarcura', n: 'Avatar da Cura', dica: 'Ao curar com uma disciplina: aliados a 9 m recuperam INT PV a mais', quando: doMistico('avatar', 6) },
  { id: 'viagemsem', n: 'Viagem sem Esforço', dica: '1×/turno: troca até 9 m de movimento por teletransporte', quando: doMistico('nomade', 14) },
  /* ===== Adepto Marcial ===== */
  { id: 'clarezabat', n: 'Usar', dica: 'Reação: +1d4 numa salvaguarda de DES sua', quando: doAdepto('lamina', 1), recurso: 'Clareza de Batalha' },
  {
    id: 'posturadef',
    n: 'Usar',
    dica: 'Reação, em postura: vantagem num teste ou salvaguarda de FOR ou DES',
    quando: doAdepto('sabio', 6),
    recurso: 'Postura Defensiva'
  },
  /* ===== Prestígio: Nove Espadas ===== */
  {
    id: 'recdivinarubi',
    n: 'Recuperação Divina',
    dica: 'Ação bônus e 1 Canalizar Divindade: recupera um espaço de manobra',
    quando: naClasse('rubi'),
    recurso: canalDivino
  },
  {
    id: 'impulsodiv',
    n: 'Impulso Divino',
    dica: '1 Canalizar Divindade: mais uma ação bônus ou reação nesta rodada',
    quando: naClasse('rubi', 6),
    recurso: canalDivino
  },
  { id: 'ricorelamp', n: 'Ricochete Relâmpago', dica: 'Ação bônus: arremesso contra alguém a até 6 m, e a arma volta', quando: naClasse('tempestade', 5) },
  {
    id: 'ventosang',
    n: 'Usar',
    dica: 'Ação e um espaço de manobra: um ataque em cada inimigo a até 3 m',
    quando: naClasse('tempestade', 6),
    recurso: 'Ricochete do Vento Sangrento'
  },
  {
    id: 'laminatemp',
    n: 'Usar',
    dica: 'Ação e um espaço de manobra: um ataque à distância em cada inimigo a até 6 m',
    quando: naClasse('tempestade', 10),
    recurso: 'Lâmina da Tempestade'
  },
  {
    id: 'olhotemp',
    n: 'Olho da Tempestade',
    dica: 'Em postura do Coração de Ferro: vantagem em DES até o seu próximo turno',
    quando: ficha => naClasse('tempestade', 7)(ficha) && emPosturaDe(ficha, 'cf')
  },
  {
    id: 'chuvasangue',
    n: 'Chuva de Sangue',
    dica: 'Em postura do Coração de Ferro, ao acertar: o alvo sangra 1 por turno (acumula)',
    quando: ficha => naClasse('tempestade', 9)(ficha) && emPosturaDe(ficha, 'cf')
  },
  { id: 'guialamina', n: 'Guia da Lâmina', dica: 'Põe no mapa o espírito do ancião élfico', quando: naClasse('eterna') },
  {
    id: 'treinoeterno',
    n: 'Usar',
    dica: '1 minuto: + INT no ataque, e ação bônus para recuperar um espaço de manobra',
    quando: naClasse('eterna'),
    recurso: 'Treinamento Eterno'
  },
  { id: 'treinomanobra', n: 'Treinamento: recuperar manobra', dica: 'Ação bônus, com o Treinamento Eterno ativo', quando: naClasse('eterna') },
  { id: 'perspdef', n: 'Perspicácia Defensiva', dica: 'Ação bônus: + INT na CA contra o próximo ataque', quando: naClasse('eterna', 6) },
  { id: 'persptat', n: 'Perspicácia Tática', dica: 'Ação bônus: aliados têm vantagem contra quem você acertou', quando: naClasse('eterna', 9) },
  { id: 'colerarc', n: 'Cólera Arcana', dica: 'Ação bônus e um espaço de magia: vantagem no próximo ataque e +1d8 por círculo', quando: naClasse('fenix') },
  {
    id: 'passarofogo',
    n: 'Usar',
    dica: 'Um espaço de magia, 1 minuto: resistência a fogo e aura de 1d4 por círculo',
    quando: naClasse('fenix', 6),
    recurso: 'Pássaro de Fogo'
  },
  {
    id: 'passarofere',
    n: 'Pássaro de Fogo: aura',
    dica: 'Com a postura ativa: fogo em quem está na aura (marque os alvos)',
    quando: ficha => naClasse('fenix', 6)(ficha) && +ficha.passaroDeFogo > 0
  },
  {
    id: 'imolacao',
    n: 'Usar',
    dica: 'Explode: 10d6 de fogo em quem está a 6 m. Você cai e renasce 1d6 rodadas depois',
    quando: naClasse('fenix', 10),
    recurso: 'Imolação Esmeralda'
  },
  {
    id: 'bestial',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: garras de 1d4 com FOR 17, dois ataques por ação',
    quando: naClasse('garra'),
    recurso: 'Transformação Bestial'
  },
  { id: 'bote', n: 'Ataque de Bote', dica: 'Depois de correr 6 m e acertar: FOR ou cai', quando: naClasse('garra', 3) },
  {
    id: 'toquesol',
    n: 'Toque do Sol Sombrio',
    dica: '1 chi: ataque necrótico; o aliado marcado (ou você) recupera o mesmo valor',
    quando: naClasse('solsombrio'),
    recurso: 'Chi (Sol Sombrio)'
  },
  {
    id: 'raiosol',
    n: 'Chama: raio de fogo',
    dica: 'Depois da reação da Chama do Sol Sombrio: 2d6 + SAB de fogo no alvo marcado',
    quando: naClasse('solsombrio', 2)
  },
  {
    id: 'luzescuridao',
    n: 'Luz Dentro da Escuridão',
    dica: '1 chi, saindo do esconderijo: inimigos a 18 m fazem CON ou ficam cegos',
    quando: naClasse('solsombrio', 3),
    recurso: 'Chi (Sol Sombrio)'
  },
  {
    id: 'equilibriosol',
    n: 'Equilíbrio entre Luz e Escuridão',
    dica: 'Ação bônus, 1 minuto: criatura de escuridão, imune a veneno',
    quando: naClasse('solsombrio', 10)
  },
  { id: 'colisao', n: 'Colisão da Grande Montanha', dica: 'Desfaz o pilar: quem está em volta faz DES CD 15 ou cai', quando: naClasse('sentinela', 2) },
  { id: 'maldpedra', n: 'Maldição da Pedra', dica: 'Ação bônus, depois de atacar: SAB ou contido', quando: naClasse('sentinela', 3) },
  { id: 'dentedragao', n: 'Dente do Dragão', dica: 'Ação: um pilar a até 18 m; quem você marcar faz DES ou cai', quando: naClasse('sentinela', 4) },
  { id: 'dragaopedra', n: 'Usar', dica: 'Terremoto de 18 m: DES ou 12d6 e cai', quando: naClasse('sentinela', 5), recurso: 'Despertar o Dragão de Pedra' },
  /* ===== Prestígio: épicas ===== */
  {
    id: 'sugestaodiab',
    n: 'Usar',
    dica: 'Sugestão sem duração nem concentração: SAB ou enfeitiçado',
    quando: naClasse('acolito'),
    recurso: 'Sugestão Diabólica'
  },
  {
    id: 'mantra',
    n: 'Mantra do Escolhido',
    dica: 'O mantra do dia; troque no descanso longo',
    rotulo: ficha => 'Mantra' + (MANTRAS[ficha.mantra] ? ': ' + MANTRAS[ficha.mantra] : ': escolher'),
    quando: naClasse('escolhido')
  },
  {
    id: 'morfica',
    n: 'Arma mórfica',
    dica: '1 ponto, 1 minuto: garras, lâminas ou o escudo carapaça',
    quando: naClasse('guerramorfo'),
    recurso: 'Pontos de Transformação'
  },
  { id: 'curamorfica', n: 'Usar', dica: 'Ação: recupera 20 PV', quando: naClasse('guerramorfo', 2), recurso: 'Cura Mórfica' }
);

/* exported danosDoAdepto, danosDoPrestigio, caDoPrestigio, deslocamentoDoPrestigio, reducaoDoPrestigio, armasDoPrestigio, reacoesDoPrestigio */
