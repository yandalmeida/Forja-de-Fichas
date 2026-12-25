/* ---------- Subclasses dos outros livros oficiais (frente automacao-dnd) ----------
   Faerûn (fr24), Ravenloft (rv24), Arcana Unleashed (au24), Eberron (ef24), D&D Beyond Drops (dd24), Wildemount (egw), Fizban (ftd),
   Glória dos Gigantes (bgg), Guia do Mestre de 2014 (dmo) e Dragonlance (dlq).
   Mesmo esquema do 212: contas e botões aqui; o que cada botão faz em mod/ficha/215, pelo mesmo id.
   As reedições de 2024 (cantante, fantasma, espíritos, morto-vivo, sombras...) reaproveitam o que a versão de 2014 já fazia.
   Na ficha: elemCutelo (Caminho do Gigante), alianca (Herdeiro dos Três) e dmgX.toquemortecl/luto/oco... */

const oficial = (classe, chave, nivel) => ficha => ehDoLivro(ficha, classe, chave, nivel);
const comFuria = regra => ficha => !!(ficha.dmgX || {}).furia && regra(ficha);
const DEUSES_DA_ALIANCA = { bane: ['Bane', 'psíquico'], bhaal: ['Bhaal', 'veneno'], myrkul: ['Myrkul', 'necrótico'] };
const ELEMENTOS_DO_GIGANTE = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'];

function danosDosOficiais({ ficha, contas }, add) {
  const nivelDe = classe => nivelNaClasse(ficha, classe);
  if (comFuria(oficial('barbaro', 'bgg_gigante', 6))(ficha))
    add({
      id: 'cutelo',
      n: 'Cutelo Elemental',
      e: nivelDe('barbaro') >= 14 ? '2d6' : '1d6',
      tp: ficha.elemCutelo || '',
      q: 'em fúria, com a arma imbuída · ' + (ficha.elemCutelo || 'escolha o elemento em Combate')
    });
  if (oficial('clerigo', 'dmo_morte', 2)(ficha))
    add({
      id: 'toquemortecl',
      n: 'Toque da Morte',
      e: String(5 + 2 * nivelDe('clerigo')),
      tp: 'necrótico',
      gasta: 'canal_c',
      w: W => W.corpo,
      q: 'corpo a corpo · necrótico · gasta 1 Canalizar Divindade ao rolar o dano e desliga sozinho'
    });
  if (oficial('clerigo', 'rv24_sepultura24', 3)(ficha))
    add({
      id: 'mortalidade',
      n: 'Círculo da Mortalidade',
      e: nivelDe('clerigo') >= 11 ? '1d6' : '1d4',
      tp: 'necrótico',
      q: '1×/turno, em quem já perdeu PV · necrótico'
    });
  if (oficial('paladino', 'dmo_quebrador', 7)(ficha))
    add({ id: 'auraodio', n: 'Aura de Ódio', e: String(Math.max(1, contas.m.car)), w: W => W.corpo, sempre: true, q: 'corpo a corpo, com arma' });
  if (oficial('patrulheiro', 'fr24_inverno', 3)(ficha))
    add({
      id: 'polares',
      n: 'Golpes Polares',
      e: nivelDe('patrulheiro') >= 11 ? '1d6' : '1d4',
      tp: 'frio',
      q: '1×/turno, ao acertar com arma · frio, ignora resistência'
    });
  if (oficial('patrulheiro', 'rv24_oco', 15)(ficha))
    add({ id: 'guardanc', n: 'Guardião Ancestral', e: String(Math.max(1, contas.m.sab)), q: 'transformado, contra quem está amedrontado' });
  if (oficial('artifice', 'ef24_cartografo', 5)(ficha))
    add({ id: 'precguiada', n: 'Precisão Guiada', e: String(Math.max(1, contas.m.int)), q: '1×/turno, contra quem está sob o seu Fogo das Fadas' });
}
/* resistências que dependem de uma escolha (defesasDaFicha, 20-mesa/120) */
function defesasDosOficiais(ficha) {
  const [deus, tipo] = DEUSES_DA_ALIANCA[ficha.alianca] || [];
  return deus && oficial('ladino', 'fr24_tres', 3)(ficha) ? [{ k: 'of.alianca', n: 'Aliança Terrível (' + deus + ')', tp: 'res', t: [tipo] }] : [];
}

/* ---- reações (reacaoFicha, 20-mesa/080) ---- */
function reacoesDosOficiais(ficha, contas, ataque) {
  const opcoes = [];
  const agressor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!agressor) return opcoes;
  const eu = tokenDaFichaAberta();
  const comUso = (regra, nome) => {
    const recurso = regra(ficha) && recursoPorNome(ficha, [nome]);
    return recurso && usosQueSobram(ficha, recurso) > 0 ? recurso : null;
  };
  // Repreensão Elemental (Gênios Nobres 15º)
  const repreensao = comUso(oficial('paladino', 'fr24_genios', 15), 'Repreensão Elemental');
  if (repreensao)
    opcoes.push({
      n: 'Repreensão Elemental',
      d: 'metade do dano, e o atacante faz DES ou sofre 2d10 + CAR',
      res: repreensao.id,
      fx: v => Math.floor(v / 2),
      apos: () =>
        pedeSalvaguarda({
          alvos: [agressor.id],
          at: 'des',
          cd: 8 + contas.pb + contas.m.car,
          nome: 'Repreensão Elemental',
          dano: { expr: '2d10' + comSinal(contas.m.car), tipo: 'fogo', metade: true },
          cond: [],
          src: eu.id
        })
    });
  // Retaliação Arrepiante (Andarilho do Inverno 11º)
  const retaliacao = comUso(oficial('patrulheiro', 'fr24_inverno', 11), 'Retaliação Arrepiante');
  if (retaliacao)
    opcoes.push({
      n: 'Retaliação Arrepiante',
      d: 'sofre o dano, e o atacante faz SAB ou fica atordoado e parado',
      res: retaliacao.id,
      fx: v => v,
      apos: () =>
        pedeSalvaguarda({
          alvos: [agressor.id],
          at: 'sab',
          cd: 8 + contas.pb + contas.m.sab,
          nome: 'Retaliação Arrepiante',
          cond: ['atordoado'],
          src: eu.id,
          ef: { src: eu.id, vel0: 1, n: 1, q: 'fim', anc: 'src' }
        })
    });
  // Manto do Luto (Cavaleiro do Pesar 18º): depois do Surto de Ação, por 1 minuto
  if (eu && efeitosDoToken(eu).some(efeito => efeito.n === 'Manto do Luto'))
    opcoes.push({ n: 'Manto do Luto', d: 'zera o dano deste ataque', fx: () => 0, ac: 1 });
  // Encanto Instintivo (encantador: 6º em 2014, 10º em 2024): o ataque vai para outra criatura
  const encanto2014 = daBase('mago', 'encantamento', 6, NUNCA)(ficha);
  const encanto2024 = comUso(oficial('mago', 'au24_encantador24', 10), 'Encanto Instintivo');
  if (encanto2014 || encanto2024) {
    const cd = 8 + contas.pb + contas.m.int;
    const tenta = v => {
      const teste = rolaExpressao('1d20' + comSinal(modificadorDoToken(agressor, 'sab')));
      const errou = teste.total < cd;
      return { v: errou ? 0 : v, tx: 'SAB ' + teste.total + ' contra CD ' + cd + (errou ? ': o ataque vai para outra criatura ao alcance' : ': resistiu') };
    };
    opcoes.push({
      n: 'Encanto Instintivo',
      d: nomeVisto(agressor) + ' faz SAB ou o ataque vai para outra criatura',
      fx: tenta,
      ...(encanto2024 ? { res: encanto2024.id } : {})
    });
  }
  return opcoes;
}
/* modificador (ou bônus de salvaguarda, se a ficha tiver) de um token, personagem ou criatura */
function modificadorDoToken(token, atributo) {
  const { c: contas, mon } = infoDoToken(token);
  if (contas && contas.sv) return contas.sv[atributo];
  return Math.floor((((mon || {}).at || {})[atributo] ?? 10) / 2) - 5;
}
REGRAS_DE_AJUDA.push({
  nome: /^Sentinela às Portas da Morte$/i,
  vale: s => !!s.q,
  ajuda: s =>
    s.oferece(18, 'metade do dano, e um crítico vira acerto comum', v => ({ v: Math.floor(danoSemCritico(s.q, v) / 2), tx: 'metade do dano', cr0: 1 }), {
      gasta: /^Sentinela às Portas/i
    })
});

function descansoDosOficiais(ficha) {
  delete ficha.conto24;
}

/* ---- os botões ---- */
ACOES_DOS_LIVROS.push(
  /* ===== Glória dos Gigantes ===== */
  {
    id: 'elemcutelo',
    n: 'Cutelo Elemental',
    dica: 'O elemento da arma imbuída em fúria (ação bônus para trocar)',
    rotulo: f => 'Cutelo' + (f.elemCutelo ? ': ' + f.elemCutelo : ': escolher elemento'),
    quando: comFuria(oficial('barbaro', 'bgg_gigante', 6))
  },
  {
    id: 'arremessapod',
    n: 'Arremesso Poderoso',
    dica: 'Em fúria, ação bônus: joga alguém ao seu alcance até 9 m; quem não quer faz FOR',
    quando: comFuria(oficial('barbaro', 'bgg_gigante', 10))
  },
  /* ===== Faerûn ===== */
  {
    id: 'eclipse',
    n: 'Eclipse Inspirador',
    dica: 'Ação bônus: dá Inspiração ao aliado marcado, fica invisível e se teletransporta até 9 m',
    quando: oficial('bardo', 'fr24_lua', 3),
    recurso: 'insp'
  },
  {
    id: 'vitalunar',
    n: 'Vitalidade Lunar',
    dica: '1×/turno, quando uma magia sua cura: soma um dado de Inspiração à cura do aliado marcado, que ganha +3 m',
    quando: oficial('bardo', 'fr24_lua', 3),
    recurso: 'insp'
  },
  {
    id: 'presciencia',
    n: 'Usar',
    dica: 'Ação bônus, 1 hora: vantagem em todos os testes de d20',
    quando: oficial('clerigo', 'fr24_conhecimento24', 17),
    recurso: 'Presciência Divina'
  },
  {
    id: 'fogomagico',
    n: 'Rajada de Fogo Mágico',
    dica: '1×/turno, ao gastar pontos de feitiçaria: PV temporários para alguém a 9 m ou dano de fogo ou radiante',
    quando: oficial('feiticeiro', 'fr24_fogomagico', 3)
  },
  {
    id: 'coroafogo',
    n: 'Usar',
    dica: 'Com a Feitiçaria Inata: voo de 18 m por 1 minuto, e dados de vida para reduzir dano',
    quando: oficial('feiticeiro', 'fr24_fogomagico', 18),
    recurso: 'Coroa de Fogo Mágico',
    reserva: { id: 'pontos', n: 5 }
  },
  {
    id: 'recgrupo',
    n: 'Usar',
    dica: 'Ao usar Retomar o Fôlego: até CAR aliados a 9 m (18 m no 18º) recuperam 1d4 + nível; no 7º, também têm vantagem',
    quando: oficial('guerreiro', 'fr24_estandarte', 3),
    recurso: 'Recuperação em Grupo'
  },
  {
    id: 'sedesangue',
    n: 'Usar',
    dica: 'Reação, quando um inimigo a 9 m fica sangrando: teletransporte para o lado dele e um ataque',
    quando: oficial('ladino', 'fr24_tres', 3),
    recurso: 'Sede de Sangue'
  },
  {
    id: 'alianca',
    n: 'Aliança Terrível',
    dica: 'O deus da aliança define a sua resistência; troque no descanso longo',
    rotulo: f => 'Aliança' + (f.alianca ? ': ' + DEUSES_DA_ALIANCA[f.alianca][0] : ': escolher'),
    quando: oficial('ladino', 'fr24_tres', 3)
  },
  {
    id: 'aterroriza',
    n: 'Aterrorizar',
    dica: 'Golpe Astuto, −1d6 no Furtivo: SAB ou amedrontado por 1 minuto, repetindo no fim de cada turno',
    quando: oficial('ladino', 'fr24_tres', 9)
  },
  {
    id: 'destelem',
    n: 'Destruição Elemental',
    dica: 'Logo depois da Destruição Divina: o efeito de um dos gênios',
    quando: oficial('paladino', 'fr24_genios', 3),
    recurso: 'canal_p'
  },
  {
    id: 'auraelem',
    n: 'Aura de Proteção Elemental',
    dica: 'Você e aliados a até 3 m resistem ao tipo escolhido; troque no começo do seu turno',
    quando: oficial('paladino', 'fr24_genios', 7)
  },
  {
    id: 'herdeiro',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: voo de 18 m, e a reação faz um teste que falhou dar certo',
    quando: oficial('paladino', 'fr24_genios', 20),
    recurso: 'Herdeiro Nobre'
  },
  {
    id: 'geadacacador',
    n: 'Geada do Caçador',
    dica: 'Ao conjurar Marca do Caçador: 1d10 + nível PV temporários',
    quando: oficial('patrulheiro', 'fr24_inverno', 3)
  },
  {
    id: 'almafort',
    n: 'Usar',
    dica: 'Ação: até SAB aliados recuperam 1d10 + nível, com vantagem contra amedrontado por 1 hora',
    quando: oficial('patrulheiro', 'fr24_inverno', 7),
    recurso: 'Alma Fortificante'
  },
  {
    id: 'assombra',
    n: 'Usar',
    dica: 'Com a Marca do Caçador: forma espectral, imune a frio',
    quando: oficial('patrulheiro', 'fr24_inverno', 15),
    recurso: 'Assombração Congelada'
  },
  {
    id: 'assombrafrio',
    n: 'Assombração: frio',
    dica: 'No começo do seu turno, na forma espectral: 2d4 de frio nos inimigos a 4,5 m',
    quando: oficial('patrulheiro', 'fr24_inverno', 15)
  },
  /* ===== Ravenloft ===== */
  {
    id: 'espirito24',
    n: 'Chamar espírito',
    dica: 'Ação bônus: gasta uma Inspiração e escolhe um espírito, que fica com você até ser liberado',
    quando: oficial('bardo', 'rv24_espiritos24', 3),
    recurso: 'insp'
  },
  {
    id: 'libera24',
    n: 'Liberar',
    dica: 'Ação: o espírito age no alvo marcado a até 9 m (ou em você)',
    rotulo: f => 'Liberar: ' + ESPIRITOS_DE_2024[f.conto24.n - 1],
    quando: f => !!f.conto24 && oficial('bardo', 'rv24_espiritos24', 3)(f)
  },
  {
    id: 'pavor24',
    n: 'Assumir a forma',
    dica: 'Ação bônus, 1 minuto: 1d10 + nível PV temporários; 1×/turno, quem você acertar faz SAB. No 14º, também voo e resistência física',
    quando: oficial('bruxo', 'rv24_mortovivo24', 3),
    recurso: 'Forma do Pavor'
  },
  {
    id: 'caminhosep24',
    n: 'Caminho para a Sepultura',
    dica: 'Ação bônus: alguém a até 9 m tem desvantagem em ataques e salvaguardas até o seu próximo turno',
    quando: oficial('clerigo', 'rv24_sepultura24', 3),
    recurso: 'canal_c'
  },
  {
    id: 'fechasep24',
    n: 'Encerrar a maldição',
    dica: 'Quando você ou um aliado acerta o amaldiçoado: mais dano necrótico igual ao seu nível de clérigo',
    quando: oficial('clerigo', 'rv24_sepultura24', 3)
  },
  {
    id: 'guardalma24',
    n: 'Usar',
    dica: 'Quando um inimigo morre a até 18 m: você ou o aliado marcado recupera o dobro do seu nível de clérigo',
    quando: oficial('clerigo', 'rv24_sepultura24', 17),
    recurso: 'Guardião de Almas'
  },
  {
    id: 'andasombra24',
    n: 'Caminhar nas Sombras',
    dica: 'Ação bônus, na penumbra ou no escuro: teletransporte de até 36 m',
    quando: oficial('feiticeiro', 'rv24_sombras24', 14)
  },
  {
    id: 'umbral24',
    n: 'Usar',
    dica: 'Com a Feitiçaria Inata: resistência a todo dano, menos energia e radiante, e atravessa criaturas e objetos',
    quando: oficial('feiticeiro', 'rv24_sombras24', 18),
    recurso: 'Forma Umbral',
    reserva: { id: 'pontos', n: 6 }
  },
  {
    id: 'fantasmal24',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: voo de 3 m, ataques contra você com desvantagem, atravessa criaturas e objetos',
    quando: oficial('ladino', 'rv24_fantasma24', 13),
    recurso: 'Caminhada Fantasma'
  },
  {
    id: 'iraselvagem',
    n: 'Ira Selvagem',
    dica: 'Ação bônus, 1 minuto: +1 na CA (+2 no 11º), e inimigos a 3 m fazem SAB ou ficam amedrontados',
    quando: oficial('patrulheiro', 'rv24_oco', 3),
    recurso: 'marca'
  },
  {
    id: 'aurainquieta',
    n: 'Aura Inquietante',
    dica: 'No começo do seu turno, transformado: inimigos a 3 m fazem SAB ou ficam amedrontados',
    quando: oficial('patrulheiro', 'rv24_oco', 3)
  },
  {
    id: 'podfaminto',
    n: 'Poder Faminto',
    dica: '1×/turno, transformado e sangrando, ao acertar: recupera 1d10 + SAB',
    quando: oficial('patrulheiro', 'rv24_oco', 7)
  },
  {
    id: 'choquevida',
    n: 'Usar',
    dica: 'Ao conjurar Poupar os Moribundos: o alvo recupera o seu nível em PV, e inimigos a 3 m dele fazem DES ou sofrem dano elétrico',
    quando: oficial('artifice', 'rv24_reanimador', 3),
    recurso: 'Choque de Vida'
  },
  {
    id: 'reanima',
    n: 'Criar',
    dica: 'Ação: o companheiro reanimado aparece ao seu lado',
    quando: oficial('artifice', 'rv24_reanimador', 3),
    recurso: 'Companheiro Reanimado'
  },
  /* ===== Eberron e D&D Beyond Drops ===== */
  {
    id: 'saltoportal',
    n: 'Salto de Portal',
    dica: 'No seu turno, metade do deslocamento: teletransporte de até 3 m',
    quando: oficial('artifice', 'ef24_cartografo', 3)
  },
  {
    id: 'protdaninho',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: Desengajar e Disparada juntos; no 14º, resistência a dano físico',
    quando: oficial('druida', 'dd24_enxame', 10),
    recurso: 'Protetores Daninhos'
  },
  {
    id: 'infestaalvo',
    n: 'Infestar',
    dica: 'Ao acertar, com os Protetores ativos: CON ou 1d8 necrótico e empurrado 3 m',
    quando: oficial('druida', 'dd24_enxame', 10)
  },
  {
    id: 'desespero',
    n: 'Golpe Desesperador',
    dica: 'Depois de acertar com arma: o dado em dano psíquico, com Abandonado ou Pavor',
    quando: oficial('guerreiro', 'dd24_pesar', 3),
    recurso: 'Golpes Desesperadores'
  },
  {
    id: 'aparicao',
    n: 'Usar',
    dica: 'Com a Mudança Tática: teletransporte de até 9 m; inimigos marcados a 3 m do destino fazem SAB',
    quando: oficial('guerreiro', 'dd24_pesar', 7),
    recurso: 'Aparição Temida'
  },
  {
    id: 'mantoluto',
    n: 'Manto do Luto',
    dica: 'Ao usar Surto de Ação, 1 minuto: a reação zera o dano de um ataque',
    quando: oficial('guerreiro', 'dd24_pesar', 18)
  },
  /* ===== Arcana Unleashed ===== */
  { id: 'vestigio', n: 'Chamar o vestígio', dica: 'Põe o vestígio no mapa, na forma escolhida', quando: oficial('bruxo', 'au24_vestigio', 3) },
  {
    id: 'poderdivino',
    n: 'Poder Divino',
    dica: 'Ação bônus do vestígio: cura, troca de lugar ou desvantagem, conforme a forma',
    quando: oficial('bruxo', 'au24_vestigio', 3),
    recurso: 'Poder Divino (descanso longo até o 5º)'
  },
  {
    id: 'modmagia',
    n: 'Modificar Magia',
    dica: 'Ao conjurar: tira 1d6 da primeira salvaguarda do alvo marcado',
    quando: oficial('clerigo', 'au24_arcano24', 3),
    recurso: 'canal_c'
  },
  {
    id: 'tiroarcano',
    n: 'Tiro Arcano',
    dica: '1×/turno, ao acertar com arma de munição: escolha uma das opções que você conhece',
    quando: oficial('guerreiro', 'au24_arqueiro24', 3),
    recurso: 'Tiro Arcano'
  },
  {
    id: 'transposicao24',
    n: 'Usar',
    dica: 'Ação bônus: teletransporte de até 9 m (18 m no 6º), ou troca de lugar com um aliado',
    quando: oficial('mago', 'au24_conjurador24', 3),
    recurso: 'Transposição Benigna'
  },
  {
    id: 'invocadura',
    n: 'Invocações Duradouras',
    dica: 'As criaturas que você acabou de invocar e marcar: PV temporários iguais ao dobro do nível e resistência enquanto os tiverem',
    quando: oficial('mago', 'au24_conjurador24', 6)
  },
  {
    id: 'hipnotico24',
    n: 'Usar',
    dica: 'Ação: alguém a 3 m faz SAB ou fica enfeitiçado, incapacitado e parado por 1 minuto',
    quando: oficial('mago', 'au24_encantador24', 3),
    recurso: 'Presença Hipnótica'
  },
  {
    id: 'colhemorto',
    n: 'Colher Morto-Vivo',
    dica: 'Reação ao ficar sangrando: o morto-vivo seu que você marcar cai, e você recupera o seu nível de mago',
    quando: oficial('mago', 'au24_necromante24', 10)
  },
  {
    id: 'fortmorto',
    n: 'Usar',
    dica: 'Ação bônus: os mortos-vivos marcados a até 18 m ganham PV temporários iguais ao seu nível de mago',
    quando: oficial('mago', 'au24_necromante24', 14),
    recurso: 'Fortalecer Mortos-Vivos'
  },
  {
    id: 'focomistico',
    n: 'Foco Místico',
    dica: 'Gasta um espaço, sem ação, e recupera Foco igual ao círculo',
    quando: f => oficial('monge', 'au24_mistico24', 6)(f) && +(f.res || {}).foco > 0
  },
  /* ===== Wildemount ===== */
  { id: 'manifestaeco', n: 'Manifestar Eco', dica: 'Ação bônus: o eco aparece ao seu lado (arraste até 4,5 m)', quando: oficial('guerreiro', 'egw_eco', 3) },
  { id: 'trocaeco', n: 'Trocar com o eco', dica: 'Ação bônus e 4,5 m de deslocamento: troca de lugar com o eco', quando: oficial('guerreiro', 'egw_eco', 3) },
  {
    id: 'encarnacao',
    n: 'Usar',
    dica: 'Na ação Atacar: mais um ataque corpo a corpo a partir do eco',
    quando: oficial('guerreiro', 'egw_eco', 3),
    recurso: 'Liberar Encarnação'
  },
  {
    id: 'martireco',
    n: 'Usar',
    dica: 'Reação, antes da rolagem: o eco vira o alvo do ataque no lugar de quem você vê',
    quando: oficial('guerreiro', 'egw_eco', 10),
    recurso: 'Mártir Sombrio'
  },
  {
    id: 'potencialeco',
    n: 'Usar',
    dica: 'Quando o eco é destruído por dano: 2d6 + CON PV temporários',
    quando: oficial('guerreiro', 'egw_eco', 15),
    recurso: 'Recuperar Potencial'
  },
  {
    id: 'desloctempo',
    n: 'Usar',
    dica: 'Reação depois de um d20 a até 9 m: a criatura rola de novo e fica com o segundo resultado',
    quando: oficial('mago', 'egw_cronurgia', 2),
    recurso: 'Deslocamento Temporal'
  },
  {
    id: 'estase',
    n: 'Usar',
    dica: 'Ação: alguém Grande ou menor a até 18 m faz CON ou fica incapacitado e parado até o fim do seu próximo turno',
    quando: oficial('mago', 'egw_cronurgia', 6),
    recurso: 'Estase Momentânea'
  },
  {
    id: 'futuroconv',
    n: 'Futuro Convergente',
    dica: 'Reação: decide se um d20 a até 18 m passa ou falha; você ganha 1 nível de exaustão',
    quando: oficial('mago', 'egw_cronurgia', 14)
  },
  {
    id: 'densidade',
    n: 'Ajustar Densidade',
    dica: 'Ação, concentração, 1 minuto: metade ou o dobro do peso de alguém a até 9 m',
    quando: oficial('mago', 'egw_graviturgia', 2)
  },
  { id: 'pocograv', n: 'Poço de Gravidade', dica: 'Quando uma magia sua pega no alvo: move-o 1,5 m', quando: oficial('mago', 'egw_graviturgia', 6) },
  {
    id: 'atracaoviol',
    n: 'Usar',
    dica: 'Reação, a até 18 m: +1d10 no dano de um acerto com arma, ou +2d10 numa queda',
    quando: oficial('mago', 'egw_graviturgia', 10),
    recurso: 'Atração Violenta'
  },
  {
    id: 'horizonteev',
    n: 'Usar',
    dica: 'Ação, concentração, 1 minuto: inimigos que começam o turno a 9 m fazem FOR',
    quando: oficial('mago', 'egw_graviturgia', 14),
    recurso: 'Horizonte de Eventos'
  },
  {
    id: 'horizontepuxa',
    n: 'Horizonte: salvaguarda',
    dica: 'Com o Horizonte ativo: os inimigos marcados fazem FOR ou sofrem 2d10 e ficam parados',
    quando: oficial('mago', 'egw_graviturgia', 14)
  },
  /* ===== Fizban ===== */
  {
    id: 'soprodrag',
    n: 'Soprar',
    dica: 'No lugar de um ataque: quem você marcar faz DES ou sofre dados de Artes Marciais, metade se passar',
    quando: oficial('monge', 'ftd_dragao', 3),
    recurso: 'Sopro do Dragão (monge)',
    reserva: { id: 'ki', nome: 'Pontos de Foco', n: 2 }
  },
  {
    id: 'asasabertas',
    n: 'Usar',
    dica: 'Com o Passo do Vento: voo igual ao deslocamento até o fim do turno',
    quando: oficial('monge', 'ftd_dragao', 6),
    recurso: 'Asas Abertas'
  },
  {
    id: 'aspectowyrm',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: aura de 3 m que assusta ou dá resistência. No 17º, também causa 3d10',
    quando: oficial('monge', 'ftd_dragao', 11),
    recurso: 'Aspecto do Wyrm',
    reserva: { id: 'ki', nome: 'Pontos de Foco', n: 3 }
  },
  {
    id: 'invocadraco',
    n: 'Invocar',
    dica: 'Ação: o draco aparece ao seu lado, com o elemento escolhido',
    quando: oficial('patrulheiro', 'ftd_draco', 3),
    recurso: 'Invocar o Draco'
  },
  {
    id: 'soprodraco',
    n: 'Soprar',
    dica: 'Ação, cone de 9 m: os marcados fazem DES ou sofrem 8d6 (10d6 no 15º), metade se passarem',
    quando: oficial('patrulheiro', 'ftd_draco', 11),
    recurso: 'Sopro do Draco'
  },
  /* ===== Guia do Mestre e Dragonlance ===== */
  {
    id: 'controlamorto',
    n: 'Controlar Morto-Vivo',
    dica: 'Ação: um morto-vivo a até 9 m faz SAB ou obedece você por 24 horas',
    quando: oficial('paladino', 'dmo_quebrador', 3),
    recurso: 'canal_p'
  },
  {
    id: 'aspectoterr',
    n: 'Aspecto Terrível',
    dica: 'Ação: criaturas a até 9 m fazem SAB ou ficam amedrontadas por 1 minuto',
    quando: oficial('paladino', 'dmo_quebrador', 3),
    recurso: 'canal_p'
  },
  {
    id: 'senhorterror',
    n: 'Usar',
    dica: 'Ação, 1 minuto: aura sombria de 9 m; ataques contra você têm desvantagem',
    quando: oficial('paladino', 'dmo_quebrador', 20),
    recurso: 'Senhor do Terror'
  },
  {
    id: 'sombraataca',
    n: 'Sombras: atacar',
    dica: 'Ação bônus, com o Senhor do Terror ativo: ataque mágico de 3d10 + CAR necrótico em alguém a até 9 m',
    quando: oficial('paladino', 'dmo_quebrador', 20)
  },
  {
    id: 'fenomenolunar',
    n: 'Usar',
    dica: 'Ação bônus: o poder da fase da lua',
    quando: oficial('feiticeiro', 'dlq_lunar', 18),
    recurso: 'Fenômeno Lunar (1 por fase)'
  }
);
const ESPIRITOS_DE_2024 = [
  'Amado',
  'Atirador',
  'Vingador',
  'Renegado',
  'Vidente',
  'Andarilho',
  'Trapaceiro',
  'Sombra',
  'Incendiário',
  'Covarde',
  'Bruto',
  'Sacerdote'
];

/* exported danosDosOficiais, defesasDosOficiais, reacoesDosOficiais, descansoDosOficiais */
