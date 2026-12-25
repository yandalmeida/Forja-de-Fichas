/* ---------- Subclasses dos livros de fãs (frente automacao-dnd) ----------
   Tal'Dorei (tdr), Explorando Eberron (exe), Runeterra e DMs Guild (fan), Planeshift (psa), Bruxa-Rainha (br), Pistoleiro (crm),
   UA (uat) e o que está completo no catálogo dos Novos Arquétipos (na). Só entra a regra que o catálogo dá com números: o resto
   continua à mão. Mesmo esquema do 215; o que cada botão faz está em mod/ficha/216, pelo mesmo id.
   Na ficha: formaRenegado (Pistoleiro ou Atirador), aposta (Curinga), golpeManifesto (Arma Viva) e elemLinhagem (Linhagem Elemental). */

const TIPOS_DO_GOLPE_MANIFESTO = ['concussão', 'cortante', 'perfurante', 'elétrico', 'frio', 'necrótico', 'psíquico', 'trovejante'];
const GLIFO_DA_HEMORRAGIA = 'Glifo da Hemorragia';
const LACO_DO_DESTINO = 'Laços que Unem';
const dadoDoSolo = ficha => {
  const nivel = nivelNaClasse(ficha, 'druida');
  return nivel >= 14 ? '1d8' : nivel >= 10 ? '1d6' : '1d4';
};
/* druida de 20º nível em 2014: Forma Selvagem sem limite, então não há contador */
const formaSemLimite = ficha => ficha.sis === '2014' && nivelNaClasse(ficha, 'druida') >= 20;
const algumMarcadoCom = nome => !!SESSAO && tokensMarcados().some(token => efeitosDoToken(token).some(efeito => efeito.n === nome));

function danosDosFas({ ficha }, add) {
  if (oficial('barbaro', 'tdr_juggernaut', 6)(ficha))
    add({ id: 'demolidora', n: 'Força Demolidora', e: '1d8', w: W => W.corpo, q: 'corpo a corpo, contra construtos' });
  if (oficial('druida', 'tdr_corrompido', 3)(ficha))
    add({ id: 'soloprof', n: 'Solo Profanado', e: dadoDoSolo(ficha), tp: 'necrótico', q: '1×/turno, em quem está no solo profanado · necrótico' });
  if (oficial('mago', 'tdr_sangue', 10)(ficha) && algumMarcadoCom(GLIFO_DA_HEMORRAGIA))
    add({ id: 'glifohem', n: GLIFO_DA_HEMORRAGIA, e: '1d6', tp: 'necrótico', sempre: true, q: 'contra o amaldiçoado' });
  if (oficial('monge', 'exe_armaviva', 6)(ficha))
    add({
      id: 'golpemanif',
      n: 'Golpe Manifesto',
      e: nivelNaClasse(ficha, 'monge') >= 11 ? '2d6' : '1d6',
      tp: ficha.golpeManifesto || '',
      q: 'na primeira criatura que acertar desarmado no turno · ' + (ficha.golpeManifesto || 'escolha o tipo em Combate')
    });
}
function caDosFas(ficha) {
  const encarnacao = oficial('druida', 'tdr_corrompido', 14)(ficha) ? 2 : 0; // Encarnação da Corrupção
  const punho = oficial('artifice', 'fan_mestremaos', 9)(ficha) && !ficha.escudo ? 2 : 0; // o Punho conta como escudo
  return encarnacao + punho;
}
/* em Forma Selvagem: Forma Corrompida e Pele de Aço */
const caDaFeraDosFas = ficha =>
  (oficial('druida', 'tdr_corrompido', 3)(ficha) || oficial('druida', 'exe_forjados', 3)(ficha) ? 2 : 0) +
  (oficial('druida', 'tdr_corrompido', 14)(ficha) ? 2 : 0);
/* Punhos de Osso e Aço (Arma Viva): dado desarmado próprio, igual nas duas edições */
function dadoDaArmaViva(ficha) {
  if (!oficial('monge', 'exe_armaviva', 3)(ficha)) return '';
  const nivel = nivelNaClasse(ficha, 'monge');
  return nivel >= 17 ? '1d12' : nivel >= 11 ? '1d10' : nivel >= 5 ? '1d8' : '1d6';
}
/* ataques que entram sozinhos na lista (armasDosLivros, 208) */
function armasDosFas(ficha, contas) {
  const armas = [];
  if (oficial('guerreiro', 'fan_renegado', 3)(ficha)) {
    const nivel = nivelNaClasse(ficha, 'guerreiro');
    const dado = nivel >= 20 ? '6d10' : nivel >= 11 ? '4d10' : nivel >= 5 ? '2d10' : '1d10';
    armas.push(
      ficha.formaRenegado === 'atirador'
        ? { nome: 'Tiro do Atirador (36 m)', dado, tipo: 'perfurante', attr: 'des', flag: 'r' }
        : { nome: 'Tiro do Pistoleiro (9 m)', dado: '1d6', tipo: 'perfurante', attr: 'des', flag: 'r' }
    );
  }
  if (oficial('artifice', 'fan_mestremaos', 3)(ficha)) {
    const attr = contas && contas.m.for > contas.m.int ? 'for' : 'int';
    armas.push({ nome: 'Punho de Batalha', dado: nivelNaClasse(ficha, 'artifice') >= 9 ? '2d10' : '1d10', tipo: 'concussão', attr });
  }
  return armas;
}

/* ---- reações (reacaoFicha, 20-mesa/080) ---- */
function reacoesDosFas(ficha, contas, ataque, dano, tipo) {
  const opcoes = [];
  const livre = (regra, nome) => {
    const recurso = regra(ficha) && recursosDaFicha(ficha, contas).find(r => r.n === nome);
    return recurso && usosQueSobram(ficha, recurso) > 0 ? recurso : null;
  };
  // Glifos de Égide (Filho das Runas): 1d6 (1d8 no 14º) por runa
  const runas = livre(oficial('feiticeiro', 'tdr_runa', 3), 'Runas carregadas');
  const faces = nivelNaClasse(ficha, 'feiticeiro') >= 14 ? 'd8' : 'd6';
  [1, 2, 3, 5]
    .filter(quantas => runas && quantas <= usosQueSobram(ficha, runas))
    .forEach(quantas =>
      opcoes.push({
        n: 'Glifos de Égide (' + quantas + ')',
        d: 'reduz ' + quantas + faces + ' · gasta ' + quantas + (quantas > 1 ? ' runas' : ' runa'),
        res: runas.id,
        fx: reduzDano(quantas + faces),
        apos: () => quantas > 1 && gastaMaisUsos(runas.id, quantas - 1)
      })
    );
  const agressor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!agressor) return opcoes;
  const eu = tokenDaFichaAberta();
  // Vínculo de Sofrimento Mútuo (Magia de Sangue 6º)
  const vinculo = livre(oficial('mago', 'tdr_sangue', 6), 'Vínculo de Sofrimento Mútuo');
  if (vinculo)
    opcoes.push({
      n: 'Vínculo de Sofrimento Mútuo',
      d: nomeVisto(agressor) + ' sofre os mesmos ' + dano + ' (menos construtos e mortos-vivos)',
      res: vinculo.id,
      fx: v => v,
      apos: () => aplicaDanoDe(eu.id, agressor.id, dano, tipo, 'Vínculo de Sofrimento Mútuo')
    });
  // Rebento das Profundezas (Kraken 10º): o elétrico anulado volta nos inimigos
  if (tiposDe(tipo).includes('elétrico') && oficial('bruxo', 'fan_kraken', 10)(ficha))
    opcoes.push({
      n: 'Rebento das Profundezas',
      d: 'inimigos a 9 m sofrem ' + (contas.m.car + contas.pb) + ' de elétrico',
      fx: v => v,
      apos: () => inimigosAPerto(eu, 9).forEach(token => aplicaDanoDe(eu.id, token.id, contas.m.car + contas.pb, 'elétrico', 'Rebento das Profundezas'))
    });
  // Dados Viciados (Curinga): −1d6 no ataque; 2 no 9º, 3 no 17º
  const viciados = ficha.aposta === 'dados' && ataque.n !== 20 && livre(oficial('ladino', 'fan_curinga', 3), 'Dados Viciados');
  if (viciados) {
    const nivel = nivelNaClasse(ficha, 'ladino');
    const quantos = Math.min(nivel >= 17 ? 3 : nivel >= 9 ? 2 : 1, usosQueSobram(ficha, viciados));
    const ca = ataque.ca ?? contas.ca;
    const subtrai = v => {
      const { total } = rolaExpressao(quantos + 'd6');
      const errou = ataque.t - total < ca;
      return { v: errou ? 0 : v, tx: '−' + total + ' (total ' + (ataque.t - total) + '): ' + (errou ? 'o ataque errou' : 'ainda acerta') };
    };
    if (ataque.t - 6 * quantos < ca)
      opcoes.push({
        n: 'Dados Viciados',
        ac: 1,
        d: '−' + quantos + 'd6 no total ' + ataque.t + ' contra CA ' + ca,
        res: viciados.id,
        fx: subtrai,
        apos: () => quantos > 1 && gastaMaisUsos(viciados.id, quantos - 1)
      });
  }
  return opcoes;
}
const inimigosAPerto = (eu, metros) => [...MAPA.toks.values()].filter(token => opostos(token, eu) && estaDePe(token) && metrosEntre(eu, token) <= metros + 0.1);
function gastaMaisUsos(id, quantos) {
  mudaFicha(ficha => {
    ficha.res = { ...(ficha.res || {}), [id]: (+(ficha.res || {})[id] || 0) + quantos };
  });
}

/* ---- os botões ---- */
ACOES_DOS_LIVROS.push(
  /* ===== Bárbaro ===== */
  {
    id: 'empurraoju',
    n: 'Golpe Trovejante',
    dica: 'Em fúria, ao acertar corpo a corpo: empurra o alvo 1,5 m (3 m no 10º)',
    quando: comFuria(oficial('barbaro', 'tdr_juggernaut', 3))
  },
  {
    id: 'posturares',
    n: 'Postura Resoluta',
    dica: 'No começo do turno: ataques contra você e os seus têm desvantagem até o seu próximo turno, e ninguém o agarra',
    quando: oficial('barbaro', 'tdr_juggernaut', 6)
  },
  {
    id: 'golpefuracao',
    n: 'Golpe do Furacão',
    dica: 'Reação, ao empurrar alguém: salta para o lado dele; FOR ou cai',
    quando: oficial('barbaro', 'tdr_juggernaut', 10)
  },
  {
    id: 'imparavel',
    n: 'Imparável',
    dica: 'Ao entrar em fúria: imune a amedrontado, atordoado, caído e paralisado',
    quando: comFuria(oficial('barbaro', 'tdr_juggernaut', 14))
  },
  {
    id: 'linhaarrasto',
    n: 'Linha de Arrasto',
    dica: 'Em fúria, ação bônus: alguém a 4,5 m faz FOR ou é puxado até 3 m',
    quando: comFuria(oficial('barbaro', 'fan_profundezas', 3))
  },
  {
    id: 'mergulhofant',
    n: 'Mergulho Fantasma',
    dica: 'Ação: teletransporte de até 9 m, com um ataque antes ou depois',
    quando: oficial('barbaro', 'fan_profundezas', 6)
  },
  {
    id: 'coracaoabismo',
    n: 'Coração',
    dica: 'Manifestação do Abismo, ação bônus: 1d12 + nível PV temporários',
    quando: oficial('barbaro', 'fan_profundezas', 10),
    recurso: 'Manifestação (Olhos ou Coração)'
  },
  {
    id: 'cargaprof',
    n: 'Carga de Profundidade',
    dica: 'Ao surgir do Mergulho: criaturas a 3 m fazem FOR ou sofrem 3d6 e caem',
    quando: oficial('barbaro', 'fan_profundezas', 14)
  },
  {
    id: 'descrevig',
    n: 'Descanso Revigorante',
    dica: 'Num descanso curto longe de magia: recupera CON + nível',
    quando: oficial('barbaro', 'na_desistente', 6)
  },
  {
    id: 'furiaprotet',
    n: 'Fúria Protetora',
    dica: 'Em fúria, com escudo, ação bônus: +2 na CA corpo a corpo',
    quando: comFuria(oficial('barbaro', 'na_protetor', 3))
  },
  /* ===== Bardo ===== */
  {
    id: 'destinolam',
    n: 'Usar',
    dica: 'Quando o alvo falha na salvaguarda (feita com CAR): um dado de Inspiração em dano psíquico e remorso por 1 minuto',
    quando: oficial('bardo', 'tdr_tragedia', 3),
    recurso: 'Destino Lamentável'
  },
  {
    id: 'poesiamis',
    n: 'Poesia na Miséria',
    dica: 'Reação, quando você ou um aliado a 9 m tira 1 natural: recupera uma Inspiração',
    quando: oficial('bardo', 'tdr_tragedia', 3)
  },
  {
    id: 'desgraca',
    n: 'Usar',
    dica: '+10 num ataque ou salvaguarda; o próximo sofre −10',
    quando: oficial('bardo', 'tdr_tragedia', 6),
    recurso: 'Desgraça Iminente'
  },
  {
    id: 'nimbo',
    n: 'Usar',
    dica: 'Ação, um aliado: +4 na CA, vantagem em ataques e salvaguardas e +1d10 no dano por 1 minuto; no fim, cai a 0 PV',
    quando: oficial('bardo', 'tdr_tragedia', 14),
    recurso: 'Nimbo do Páthos'
  },
  {
    id: 'inspampla',
    n: 'Inspiração Ampla',
    dica: 'Ação bônus, um uso: dois aliados marcados a até 18 m recebem um dado cada',
    quando: oficial('bardo', 'exe_endecha', 3),
    recurso: 'insp'
  },
  {
    id: 'mestrecom',
    n: 'Contraencantamento',
    dica: 'Ação bônus: aliados a 9 m somam 1d4 às salvaguardas até o seu próximo turno',
    quando: oficial('bardo', 'exe_endecha', 14)
  },
  {
    id: 'tecnicamaestro',
    n: 'Sinfonia do Conflito',
    dica: 'Uma técnica que você conhece, com um dado de Inspiração',
    quando: oficial('bardo', 'fan_maestro', 3),
    recurso: 'insp'
  },
  {
    id: 'crescendo',
    n: 'Usar',
    dica: 'Ação: um dado de Inspiração para cada aliado marcado a até 18 m, um uso por aliado',
    quando: oficial('bardo', 'fan_maestro', 6),
    recurso: 'Crescendo Frenético'
  },
  {
    id: 'virtuosefasc',
    n: 'Usar',
    dica: 'Ação: escolhidos a 18 m têm desvantagem contra enfeitiçado e sono e para perceber qualquer coisa além de você',
    quando: oficial('bardo', 'fan_maestro', 14),
    recurso: 'Virtuose do Fascínio'
  },
  {
    id: 'sortejogo',
    n: 'Sorte no Jogo',
    dica: 'Ação bônus: soma um dado de Inspiração a uma rolagem sua',
    quando: oficial('bardo', 'na_fortuna', 3),
    recurso: 'insp'
  },
  /* ===== Bruxo ===== */
  {
    id: 'avatarrainha',
    n: 'Usar',
    dica: '1 minuto levitando: Donzela dá vantagem nos ataques, Progenitora cura, Velha amaldiçoa',
    quando: oficial('bruxo', 'br_rainha', 14),
    recurso: 'Avatar da Bruxa-Rainha'
  },
  { id: 'curaprogen', n: 'Progenitora: curar', dica: 'No seu turno, como Avatar: aliados a 9 m recuperam 10 PV', quando: oficial('bruxo', 'br_rainha', 14) },
  { id: 'garrakraken', n: 'Garra do Kraken', dica: 'Ação: os marcados a até 18 m fazem FOR ou ficam agarrados', quando: oficial('bruxo', 'fan_kraken', 3) },
  {
    id: 'fugatinta',
    n: 'Usar',
    dica: 'Reação ao sofrer dano: Escuridão que não atrapalha você, até o fim do seu próximo turno',
    quando: oficial('bruxo', 'fan_kraken', 6),
    recurso: 'Fuga na Tinta'
  },
  {
    id: 'libertakraken',
    n: 'Fúria',
    dica: 'Ação: até 5 marcados fazem DES ou sofrem 10d6 e ficam contidos por 1 minuto',
    quando: oficial('bruxo', 'fan_kraken', 14),
    recurso: 'Libertar o Kraken'
  },
  /* ===== Clérigo ===== */
  {
    id: 'sangria',
    n: 'Foco em Sangria',
    dica: 'Depois de ferir com magia de 1º ou maior: 2 + o círculo de necrótico em cada marcado',
    quando: oficial('clerigo', 'tdr_sangue', 3)
  },
  {
    id: 'marionete',
    n: 'Marionete de Sangue',
    dica: 'Ação, concentração: alguém com sangue a até 18 m faz SAB ou obedece você por 1 minuto',
    quando: oficial('clerigo', 'tdr_sangue', 6),
    recurso: 'canal_c'
  },
  {
    id: 'recordasangue',
    n: 'Usar',
    dica: 'Ação: recupera espaços até metade do nível e sofre 1d8 por círculo',
    quando: oficial('clerigo', 'tdr_sangue', 6),
    recurso: 'Recordação Sanguínea'
  },
  { id: 'corrupcaovasc', n: 'Usar', dica: 'Ação, 1 minuto: aura de 9 m', quando: oficial('clerigo', 'tdr_sangue', 17), recurso: 'Aura de Corrupção Vascular' },
  {
    id: 'corrupcaofere',
    n: 'Aura: ferir',
    dica: 'Com a aura ativa: inimigos que entram ou começam o turno nela sofrem 3d6 necrótico',
    quando: oficial('clerigo', 'tdr_sangue', 17)
  },
  {
    id: 'clarezacatha',
    n: 'Usar',
    dica: 'Reação: vantagem na salvaguarda de SAB de alguém a 9 m',
    quando: oficial('clerigo', 'tdr_lua', 3),
    recurso: 'Clareza de Catha'
  },
  {
    id: 'luacheia',
    n: 'Bênção da Lua Cheia',
    dica: 'Ação: um aliado a até 9 m recebe a Lua Vigilante ou a Sangrenta',
    quando: oficial('clerigo', 'tdr_lua', 3),
    recurso: 'canal_c'
  },
  {
    id: 'eclipseagouro',
    n: 'Usar',
    dica: 'Ação bônus, concentração, 1 minuto: inimigos a até 18 m têm desvantagem nas salvaguardas',
    quando: oficial('clerigo', 'tdr_lua', 17),
    recurso: 'Eclipse de Mau Agouro'
  },
  {
    id: 'eclipsemald',
    n: 'Eclipse: amaldiçoar',
    dica: '1×/turno, ao causar dano radiante no eclipse: metade do deslocamento e sem recuperar PV',
    quando: oficial('clerigo', 'tdr_lua', 17)
  },
  {
    id: 'retornopsi',
    n: 'Retorno Psíquico',
    dica: 'Reação, quando alguém a 9 m faz salvaguarda de SAB: desvantagem e metade do seu nível em dano psíquico',
    quando: oficial('clerigo', 'exe_mentepsi', 3),
    recurso: 'canal_c'
  },
  {
    id: 'dobrareal',
    n: 'Usar',
    dica: 'Quando um aliado a 9 m falha numa salvaguarda: o dado vira 20',
    quando: oficial('clerigo', 'exe_mentepsi', 17),
    recurso: 'Dobrar a Realidade'
  },
  { id: 'refugiobeleza', n: 'Refúgio da Beleza', dica: 'Num descanso: até 12 aliados ganham PV temporários', quando: oficial('clerigo', 'fan_beleza', 3) },
  {
    id: 'repreprofan',
    n: 'Usar',
    dica: 'Reação, quando alguém a 9 m causa dano: SAB ou sofre o mesmo valor em psíquico',
    quando: oficial('clerigo', 'fan_beleza', 3),
    recurso: 'Repreender o Profanador'
  },
  {
    id: 'treguabeleza',
    n: 'Trégua da Beleza',
    dica: 'Ação: todos a 30 m fazem CAR ou ficam enfeitiçados uns pelos outros por 1 hora',
    quando: oficial('clerigo', 'fan_beleza', 3),
    recurso: 'canal_c'
  },
  {
    id: 'almabeleza',
    n: 'Alma da Beleza',
    dica: 'Reação: penalidade igual ao seu CAR nos ataques e salvaguardas do alvo até o fim do turno',
    quando: oficial('clerigo', 'fan_beleza', 17)
  },
  {
    id: 'oketra',
    n: 'Bênção de Oketra',
    dica: 'Reação: +10 no ataque de alguém a 9 m',
    quando: oficial('clerigo', 'psa_solidariedade', 6),
    recurso: 'canal_c'
  },
  {
    id: 'facanhaforca',
    n: 'Façanha de Força',
    dica: '+10 num ataque, teste ou salvaguarda de FOR seu (no 6º, também de alguém a 9 m)',
    quando: oficial('clerigo', 'psa_forca', 3),
    recurso: 'canal_c'
  },
  {
    id: 'mantoambicao',
    n: 'Manto de Sombras',
    dica: 'Ação: invisível até o fim do seu próximo turno, ou até atacar ou conjurar',
    quando: oficial('clerigo', 'psa_ambicao', 6),
    recurso: 'canal_c'
  },
  {
    id: 'duplicambicao',
    n: 'Duplicidade',
    dica: 'Ação, 1 minuto: uma ilusão sua a até 9 m; ligue a vantagem em Combate contra quem estiver ao lado de vocês dois',
    quando: ficha => oficial('clerigo', 'psa_ambicao', 3)(ficha) && !(ficha.dmgX || {}).duplicidade,
    recurso: 'canal_c'
  },
  {
    id: 'lacosdestino',
    n: 'Usar',
    dica: 'Ação: um fio do destino por 1 hora com a criatura tocada',
    quando: oficial('clerigo', 'uat_destino', 3),
    recurso: LACO_DO_DESTINO
  },
  {
    id: 'lacosdano',
    n: 'Laços: +1d6',
    dica: '1×/turno, uma magia sua com espaço que fira ou cure quem está ligado: +1d6',
    quando: oficial('clerigo', 'uat_destino', 3)
  },
  {
    id: 'golpepersp',
    n: 'Usar',
    dica: 'Ação bônus, alguém a 9 m: +1d6 no seu próximo ataque contra ele, ou −1d6 na próxima salvaguarda dele',
    quando: oficial('clerigo', 'uat_destino', 6),
    recurso: 'Golpe Perspicaz'
  },
  /* ===== Druida ===== */
  {
    id: 'profanasolo',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: corrompe um raio de 3 m (6 m no 10º) a até 18 m',
    quando: oficial('druida', 'tdr_corrompido', 3),
    recurso: 'Profanar o Solo'
  },
  {
    id: 'sementesomb',
    n: 'Usar',
    dica: 'Reação, quando alguém sofre dano no solo profanado: um broto aparece ao seu lado',
    quando: oficial('druida', 'tdr_corrompido', 6),
    recurso: 'Sementes Sombrias'
  },
  {
    id: 'explosaovil',
    n: 'Conjuração Vil: explodir',
    dica: 'A criatura invocada que você marcar explode: quem está a 1,5 m faz CON',
    quando: oficial('druida', 'tdr_corrompido', 10)
  },
  {
    id: 'encarnacorr',
    n: 'Encarnação da Corrupção',
    dica: 'Ação bônus, ao começar o turno no solo profanado: proficiência em PV temporários',
    quando: oficial('druida', 'tdr_corrompido', 14)
  },
  {
    id: 'primevo',
    n: 'Companheiro Primevo',
    dica: 'Ação e um uso de Forma Selvagem: a fera pré-histórica aparece no mapa',
    quando: ficha => !formaSemLimite(ficha) && oficial('druida', 'uat_primevo', 3)(ficha),
    recurso: 'forma'
  },
  {
    id: 'primevolivre',
    n: 'Companheiro Primevo',
    dica: 'Ação: a fera pré-histórica aparece no mapa',
    quando: ficha => formaSemLimite(ficha) && oficial('druida', 'uat_primevo', 3)(ficha)
  },
  {
    id: 'vinculotita',
    n: 'Vínculo Titânico',
    dica: '1×/turno, ao ferir alguém com o companheiro invocado: SAB ou amedrontado',
    quando: oficial('druida', 'uat_primevo', 10)
  },
  /* ===== Feiticeiro ===== */
  {
    id: 'carregarunas',
    n: 'Carregar',
    dica: 'Ação bônus e 1 ponto de feitiçaria: 2 runas; ou o mesmo número dos pontos que gastou no turno',
    quando: oficial('feiticeiro', 'tdr_runa', 3)
  },
  {
    id: 'torrenterun',
    n: 'Torrente Rúnica',
    dica: 'Ao conjurar, 2 runas: cada alvo faz FOR ou cai ou é empurrado 4,5 m',
    quando: oficial('feiticeiro', 'tdr_runa', 14),
    recurso: 'Runas carregadas'
  },
  {
    id: 'exemplararc',
    n: 'Usar',
    dica: 'Ação bônus e uma runa: voo de 18 m e resistência a dano de magia até o fim do turno',
    quando: oficial('feiticeiro', 'tdr_runa', 18),
    recurso: 'Exemplar Arcano'
  },
  {
    id: 'elemlinhagem',
    n: 'Linhagem Elemental',
    dica: 'O seu elemento: no 6º, soma CAR no dano das magias dele',
    rotulo: f => 'Linhagem' + (f.elemLinhagem ? ': ' + f.elemLinhagem : ': escolher elemento'),
    quando: oficial('feiticeiro', 'na_elemental', 3)
  },
  /* ===== Guerreiro ===== */
  {
    id: 'formareneg',
    n: 'Forma de Pistoleiro',
    dica: 'Pistoleiro: vários tiros de 1d6 a 9 m. Atirador: um tiro forte a 36 m',
    rotulo: f => 'Forma: ' + (f.formaRenegado === 'atirador' ? 'Atirador' : 'Pistoleiro'),
    quando: oficial('guerreiro', 'fan_renegado', 3)
  },
  {
    id: 'fogoneles',
    n: 'Usar',
    dica: 'Ação bônus: os marcados fazem DES ou sofrem 12d6 de energia',
    quando: oficial('guerreiro', 'fan_renegado', 18),
    recurso: 'Fogo Neles'
  },
  {
    id: 'tirogarra',
    n: 'Tiro especial',
    dica: 'Um por ataque com arma de fogo: escolha um dos que você aprendeu',
    quando: oficial('guerreiro', 'crm_pistoleiro', 3),
    recurso: 'Pontos de Garra'
  },
  {
    id: 'tirorapido',
    n: 'Tiro Rápido',
    dica: 'Ação bônus: mais um ataque com arma de munição (com desvantagem até o 15º)',
    quando: oficial('guerreiro', 'na_atirador', 3)
  },
  { id: 'umtiro', n: 'Um Tiro, uma Morte', dica: 'Depois de acertar: quem ficou com 20 PV ou menos cai', quando: oficial('guerreiro', 'na_atirador', 18) },
  {
    id: 'protegealiado',
    n: 'Proteger Aliado',
    dica: 'Com escudo, ação bônus: +2 na CA de um aliado a 1,5 m até o seu próximo turno',
    quando: oficial('guerreiro', 'na_defensor', 7)
  },
  /* ===== Ladino ===== */
  {
    id: 'aposta',
    n: 'Aposta',
    dica: 'A opção que você escolheu; troque ao subir de nível',
    rotulo: f => 'Aposta: ' + ({ dados: 'Dados Viciados', xadrez: 'Xadrez de Dragão', cartas: 'Cartas' }[f.aposta] || 'escolher'),
    quando: oficial('ladino', 'fan_curinga', 3)
  },
  {
    id: 'xadrez',
    n: 'Xadrez',
    dica: 'Ação bônus: Dragão, Grifo ou Sílfide',
    quando: f => f.aposta === 'xadrez' && oficial('ladino', 'fan_curinga', 3)(f),
    recurso: 'Xadrez ou Cartas'
  },
  {
    id: 'cartas',
    n: 'Lançar carta',
    dica: 'Ação, sem Ataque Furtivo no turno: 1d4 + DES a 9 m, e o d4 define o naipe',
    quando: f => f.aposta === 'cartas' && oficial('ladino', 'fan_curinga', 3)(f),
    recurso: 'Xadrez ou Cartas'
  },
  {
    id: 'mudachances',
    n: 'Usar',
    dica: 'Ação bônus: criaturas a 3 m fazem DES (4d10 de energia); depois, teletransporte de até 36 m',
    quando: oficial('ladino', 'fan_curinga', 9),
    recurso: 'Mudar as Chances'
  },
  {
    id: 'coringa',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: resiste a todo dano, dobra o deslocamento e recupera a Aposta',
    quando: oficial('ladino', 'fan_curinga', 17),
    recurso: 'Coringa'
  },
  /* ===== Mago ===== */
  {
    id: 'glifohemor',
    n: 'Usar',
    dica: 'Ao ferir alguém com magia: 1 minuto sofrendo +1d6 necrótico em cada acerto; CON no fim do turno encerra',
    quando: oficial('mago', 'tdr_sangue', 10),
    recurso: GLIFO_DA_HEMORRAGIA
  },
  /* ===== Monge ===== */
  {
    id: 'extraiasp',
    n: 'Extrair Aspectos',
    dica: 'Ao acertar com a Rajada de Golpes: vê as defesas do alvo marcado',
    quando: oficial('monge', 'tdr_cobalto', 3)
  },
  {
    id: 'extorque',
    n: 'Extorquir a Verdade',
    dica: 'Ao acertar desarmado, 1 ponto: CAR ou não mente por 10 minutos',
    quando: oficial('monge', 'tdr_cobalto', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'mercurio',
    n: 'Mente de Mercúrio',
    dica: '1×/turno, depois de usar a reação, 1 ponto: ganha outra',
    quando: oficial('monge', 'tdr_cobalto', 11),
    recurso: pontosDoMonge
  },
  {
    id: 'barragem',
    n: 'Barragem Debilitante',
    dica: 'Ao acertar desarmado, 3 pontos: vulnerável a um tipo de dano',
    quando: oficial('monge', 'tdr_cobalto', 17),
    recurso: pontosDoMonge
  },
  {
    id: 'discmarcial',
    n: 'Disciplina Marcial',
    dica: 'Ao acertar desarmado, 1 ponto: o efeito da disciplina que você escolheu',
    quando: oficial('monge', 'exe_armaviva', 3),
    recurso: pontosDoMonge
  },
  {
    id: 'tipomanif',
    n: 'Golpe Manifesto',
    dica: 'O tipo de dano do dia; troque no descanso longo',
    rotulo: f => 'Golpe Manifesto: ' + (f.golpeManifesto || 'escolher tipo'),
    quando: oficial('monge', 'exe_armaviva', 6)
  },
  { id: 'cortepsi', n: 'Corte Psíquico', dica: 'Quando um golpe da Rajada causa dano psíquico: escolha o efeito', quando: oficial('monge', 'fan_facaalma', 3) },
  {
    id: 'laminaespec',
    n: 'Lâminas Espectrais',
    dica: '1×/turno, no lugar de um ataque desarmado: DES ou o dano dele como psíquico, metade se passar',
    quando: oficial('monge', 'fan_facaalma', 11)
  },
  {
    id: 'formapsi',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: resistência a todo dano, voo de 9 m e atravessa criaturas e objetos',
    quando: oficial('monge', 'fan_facaalma', 17),
    recurso: 'Forma Psíquica'
  },
  /* ===== Paladino ===== */
  {
    id: 'camadamar',
    n: 'Camada Marinha',
    dica: 'Ação, 10 minutos: névoa densa de 6 m que acompanha você',
    quando: oficial('paladino', 'tdr_mar', 3),
    recurso: 'canal_p'
  },
  {
    id: 'furiamares',
    n: 'Fúria das Marés',
    dica: 'Ação bônus, 1 minuto: 1×/turno, os seus acertos com arma empurram 3 m',
    quando: oficial('paladino', 'tdr_mar', 3),
    recurso: 'canal_p'
  },
  {
    id: 'mareempurra',
    n: 'Marés: empurrar',
    dica: 'Com a Fúria das Marés, ao acertar: empurra 3 m; se bater em algo, CAR de concussão',
    quando: oficial('paladino', 'tdr_mar', 3)
  },
  {
    id: 'aguastemp',
    n: 'Águas Tempestuosas',
    dica: 'Reação, quando alguém entra ou sai do seu alcance: 1d12 e FOR ou cai',
    quando: oficial('paladino', 'tdr_mar', 15)
  },
  {
    id: 'espmitico',
    n: 'Usar',
    dica: 'Ação, 1 minuto: vantagem em Atletismo e em DES, escalada, e Disparada ou Desengajar como ação bônus',
    quando: oficial('paladino', 'tdr_mar', 20),
    recurso: 'Espadachim Mítico'
  },
  /* ===== Artífice ===== */
  {
    id: 'runasguerra',
    n: 'Usar',
    dica: 'Ação, concentração, 1 minuto: aliados a 9 m causam +1d4 do elemento com armas',
    quando: oficial('artifice', 'exe_forja', 9),
    recurso: 'Runas de Guerra'
  }
);
/* exported danosDosFas, caDosFas, caDaFeraDosFas, dadoDaArmaViva, armasDosFas, reacoesDosFas, TIPOS_DO_GOLPE_MANIFESTO */
