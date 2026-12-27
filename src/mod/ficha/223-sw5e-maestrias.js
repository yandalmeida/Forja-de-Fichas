/* ================= SW5e: O QUE OS BOTÕES FAZEM E O QUE É AUTOMÁTICO =================
   Botões em 40-ficha/223; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* CD de foco do monge: SAB ou CAR, ou o atributo do Voto do Concentrado */
function cdDeFoco(ficha, contas) {
  const trocado = { foco_for: 'for', foco_con: 'con', foco_int: 'int' };
  const atributos = ['sab', 'car', ...Object.keys(trocado).filter(k => temEscolhaSw(ficha, k)).map(k => trocado[k])]; // prettier-ignore
  return 8 + contas.pb + Math.max(...atributos.map(a => contas.m[a]));
}
/* os marcados (🎯) no alcance fazem uma salvaguarda contra a CD de foco */
const tecnicaComSalvaguarda = (metros, dados) => ({
  eco: 'ac',
  mesa: true,
  impede: precisaMarcar(metros, 'marque (🎯) quem está na área.'),
  faz: ({ eu, ficha, contas }) => pedeSalvaguarda({ alvos: idsDos(marcadosNoAlcance(eu, metros)), cd: cdDeFoco(ficha, contas), src: eu.id, ...dados(eu) })
});
const metadeDe = (expr, tipo) => ({ expr, tipo, metade: true });

Object.assign(PASSOS_DOS_LIVROS, {
  causardano: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz({ eu, ficha, contas }) {
      const escolas = ((contas.swp || {}).forca || {}).escolas;
      const dano = Math.max(1, nivelNaClasse(ficha, 'sw_guardiao') + contas.m.car);
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'con',
        cd: escolas ? escolas.Universal.cd : cdDaClasse(contas, 'car'),
        nome: 'Causar Dano',
        dano: metadeDe(String(dano), 'necrótico'),
        src: eu.id
      });
    }
  },
  prestarauxilio: {
    eco: 'bo',
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      const cura = Math.max(1, nivelNaClasse(ficha, 'sw_guardiao') + contas.m.sab);
      const aliado = eu && aliadosMarcados(eu, 1.5)[0];
      if (aliado) aplicaDanoDe(eu.id, aliado.id, cura, '', 'Prestar Auxílio', true);
      else recebeDoLivro(situacao, cura, 'Prestar Auxílio');
    }
  },
  campodefensivo: {
    eco: 'bo',
    faz: situacao => recebeDoLivro(situacao, rolaExpressao('1d12+' + nivelNaClasse(situacao.ficha, 'sw_berserker')).total, 'Campo Defensivo', true)
  },
  cabodecaptura: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(4.5),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 4.5).id],
        at: 'for',
        cd: cdDaClasse(contas, 'for'),
        nome: 'Cabo de Captura',
        dano: { expr: String(Math.max(1, contas.m.for)), tipo: 'cinético', metade: false },
        src: eu.id,
        ef: { src: eu.id, emp: 1, mt: -3 }
      })
  },
  el_brasa: tecnicaComSalvaguarda(21, eu => ({
    at: 'con',
    nome: 'Floreio da Brasa Ardente',
    cond: ['cego'],
    ef: { src: eu.id, n: 1, q: 'fim', anc: 'src' }
  })),
  el_mao: tecnicaComSalvaguarda(10.5, eu => ({
    at: 'for',
    nome: 'Mão Esmagadora da Montanha',
    dano: { expr: '2d6', tipo: 'cinético', metade: false },
    cond: ['contido'],
    ef: porUmMinuto(eu)
  })),
  el_chama: tecnicaComSalvaguarda(9, () => ({ at: 'des', nome: 'Chama do Filhote', dano: metadeDe('3d8', 'fogo') })),
  el_gelo: tecnicaComSalvaguarda(28.5, () => ({ at: 'des', nome: 'Enxame de Coelhos de Gelo', dano: metadeDe('3d6', 'frio') })),
  el_terra: tecnicaComSalvaguarda(40, () => ({ at: 'des', nome: 'Terra que Alcança o Céu', dano: metadeDe('3d12', 'cinético') })),
  el_rio: tecnicaComSalvaguarda(45, () => ({ at: 'des', nome: 'Rio de Chama Faminta', dano: metadeDe('5d8', 'fogo') }))
});

/* ---- ataques a mais ----
   serve: que armas entram · pena: sem a proficiência · umaPorTurno: marca o turno, como as oportunidades de dano (10-nucleo/080) */
const daPropriedade = p => arma => swPropriedadesDaArma(arma).tem.has(p);
const doBlaster = arma => (swArmaDoCatalogo(arma) || {}).grupo === 'blaster';
const corpoACorpo = arma => arma.flag !== 'r';
const desarmada = arma => corpoACorpo(arma) && !swArmaDoCatalogo(arma);
function golpeSw(eco, id, rotulo, { serve = corpoACorpo, metros = 3, pena = true, umaPorTurno = false, mais } = {}) {
  return {
    eco,
    mesa: true,
    impede: ({ eu }) => umMarcado(metros)({ eu }) || (umaPorTurno && situacaoUsou(eu, id) ? 'já usado neste turno.' : ''),
    escolhas: ({ ficha }) =>
      (ficha.armas || []).map((arma, i) => [String(i), arma.nome || 'Arma', arma]).filter(([, , arma]) => arma.ativa !== false && serve(arma)),
    faz(situacao) {
      const { eu, contas } = situacao;
      if (umaPorTurno) situacaoMarca(eu, id);
      golpeComArma(situacao, rotulo, { ...(pena ? { pen: -contas.pb } : {}), ...(mais ? mais(eu) : {}) });
    }
  };
}
const umPorTurno = { umaPorTurno: true };
Object.assign(PASSOS_DOS_LIVROS, {
  mg_grande: golpeSw('bo', 'mg_grande', 'Arma Grande', { pena: false }),
  mg_tiro: golpeSw('bo', 'mg_tiro', 'Tiro Rápido', { serve: doBlaster, metros: 9 }),
  mg_duas: golpeSw('', 'mg_duas', 'Duas Armas', umPorTurno),
  mg_separavel: golpeSw('', 'mg_separavel', 'Armas Separáveis', umPorTurno),
  mg_briga: golpeSw('', 'mg_briga', 'Briga', { ...umPorTurno, serve: desarmada, metros: 1.5 }),
  mg_arremesso: golpeSw('', 'mg_arremesso', 'Arremesso', { ...umPorTurno, serve: daPropriedade('thr'), metros: 36 }),
  mg_fixa: golpeSw('', 'mg_fixa', 'Arma fixa', { ...umPorTurno, serve: daPropriedade('fix'), metros: 180 }),
  mg_duelo: golpeSw('re', 'mg_duelo', 'Duelista'),
  mg_antecipa: golpeSw('re', 'mg_antecipa', 'Contra-ataque', {
    mais: eu => ({ efn: 'Contra-ataque', ef: { src: eu.id, aa: -1, atk: 1, n: 1, q: 'fim', anc: 'alvo' } })
  }),
  mg_postura: { eco: 'bo', mesa: true, faz: ({ eu, contas }) => gravaEconomia(eu, { opx: contas.pb }) },
  tempolento: {
    eco: '',
    mesa: true,
    impede: ({ eu, contas }) =>
      usouNaRodada(eu, 'tempolento') ? 'já usado nesta rodada.' : (((contas.swp || {}).forca || {}).resta || 0) < 1 ? 'sem pontos de Força.' : '',
    faz({ eu, ficha }) {
      const { total } = rolaExpressao('1' + swDadoPorNivel(nivelNaClasse(ficha, 'sw_sentinela')));
      gastaDanoExtra([{ res: 'swforca' }]);
      situacaoMarca(eu, 'tempolento');
      pedeCondicoes([eu.id], [], 'Tempo Lento', { ...ateOFimDesteTurno(eu), vp: 1.5 * total });
      avisaNaMesa('💨 Tempo Lento: +' + metrosPorExtenso(1.5 * total) + ' de deslocamento neste turno.');
    }
  },
  mg_horda: golpeSw('', 'mg_horda', 'Quebra-Hordas', { ...umPorTurno, pena: false, serve: () => true, metros: 180 })
});

/* Maestria de Defesa: com armadura média ou pesada, tira a proficiência do dano de armas (danoQuePassa, mod/mesa/131) */
function reducaoDaMaestria(ficha, contas, tipo) {
  const armadura = (ARMADURAS[ficha.armadura] || [])[2];
  if (!['m', 'p'].includes(armadura) || !temEscolhaSw(ficha, 'defense_mastery')) return 0;
  const tipos = tiposDe(tipo);
  return tipos.length && tipos.every(t => t === 'cinético' || t === 'energia') ? contas.pb : 0;
}

/* o que a mesa e a ficha fazem sozinhas com cada escolha; quem não está aqui é "Só texto" */
const TROCA_NO_ATAQUE = 'botão no ataque: tira a proficiência do acerto e soma no dano';
const NO_COMBATE_SW = {
  'hab:Matador de Gigantes': 'reação contra quem é Grande ou maior',
  'hab:Quebra-Hordas': 'botão do segundo ataque',
  'hab:Ataque Giratório': 'botão que ataca cada inimigo em volta',
  'hab:Saraivada': 'botão que mira a área no mapa e atira em cada inimigo',
  secured_mastery: 'botão do ataque com a arma fixa',
  brawler_mastery: 'botão do golpe extra',
  dual_wield_mastery: 'botão do golpe extra',
  counterstrike_mastery: 'botão do golpe antecipado, que dá desvantagem ao agressor',
  disruption_mastery: 'reação contra quem conjura a até 9 m',
  berserk_mastery: 'vantagem na salvaguarda contra ficar amedrontado e revide em quem o ferir de perto',
  covert_mastery: 'pergunta o dano extra ao acertar com vantagem',
  defense_mastery: 'reduz o dano cinético e de energia que você sofre',
  duelist_mastery: 'reações: soma a proficiência na CA ou dá um golpe extra',
  equilibrium_mastery: 'reações: faz o ataque errar pela proficiência ou revida quem errou',
  formation_mastery: 'reações: protege um aliado a 1,5 m ou ataca quem o errou',
  formfighting_mastery: 'abre a escolha das formas',
  explosives_mastery: 'sua CD em granadas, minas e mísseis, vantagem contra os próprios e a troca de CD por dano',
  poisoner_mastery: 'sua CD nos venenos, um acerto a mais por dose e a troca de CD por dano',
  area_mastery: 'sua CD nos cartuchos projetores, cobertura menor e a troca de CD por dano',
  great_weapon_mastery: 'botão do golpe da ação bônus e ' + TROCA_NO_ATAQUE,
  guerrilla_mastery: 'pergunta o dano extra quando há um aliado colado no alvo',
  gunning_mastery: 'a FOR exigida pelas armas cai um degrau',
  mounted_mastery: 'pergunta o dano extra ao acertar',
  onslaught_mastery: 'ataque de oportunidade em quem cai ou se levanta ao lado, e pergunta o dano extra ao acertar',
  sentinel_mastery: 'ataque de oportunidade mesmo contra quem Desengaja, botão da postura defensiva e duas reações por rodada ao Esquivar',
  sharpshooter_mastery: 'longo alcance sem desvantagem, cobertura menor e ' + TROCA_NO_ATAQUE,
  shield_mastery: 'escudo nas salvaguardas de DES e reação que reduz o dano',
  snapshot_mastery: 'reação contra quem chega a 9 m, botão do tiro extra e cobertura menor de perto',
  split_mastery: 'botão do golpe extra e ' + TROCA_NO_ATAQUE,
  superiority_mastery: 'abre as manobras e soma os dados nos Recursos',
  throwing_mastery: 'botão do arremesso extra e longo alcance sem desvantagem',
  twin_blade_mastery: TROCA_NO_ATAQUE,
  versatile_mastery: TROCA_NO_ATAQUE,
  ashla: 'poder da Luz dá PV máximos e atuais ao aliado marcado, ou a você, por 1 minuto',
  bogan: 'os dados de dano dos poderes sombrios têm um valor mínimo',
  bendu: 'soma SAB e CAR nos pontos de Força',
  'hab:Causar Dano': 'botão em Recursos',
  'hab:Prestar Auxílio': 'botão em Recursos',
  'hab:Matador de Colossos': 'pergunta o dano extra contra quem está ferido',
  'hab:Defesa contra Ataques Múltiplos': '+4 na CA contra quem o acertou, até o fim do turno',
  'hab:Resistir à Maré': 'reação que joga o ataque errado em outra criatura',
  'hab:Escapar da Horda': 'desvantagem nos ataques de oportunidade contra você',
  'hab:Vontade de Aço': 'vantagem na salvaguarda contra ficar amedrontado',
  'hab:Evasão': 'nada de dano ao passar em DES, metade ao falhar',
  'hab:Esquiva Sobrenatural': 'reação: metade do dano',
  'hab:Campo Defensivo': 'contador e botão em Recursos',
  'hab:Camada Defletora': '+1 na CA',
  'hab:Cabo de Captura': 'botão na aba de ações',
  'hab:Interface Neural': 'imune a enfeitiçado e amedrontado',
  'hab:Sonar Integrado': 'contador em Recursos'
};
const GRUPOS_COM_AVISO =
  /^sw_(maestrias|d_(mae_estrategista|canalizar|afinidade|presa|defensivas|multiplo|superior|personalizada|adepto_elem|mestre_elem|paradigma))$/;
/* "No combate: ..." ou "Só texto" embaixo da opção (abreEscolha, mod/ficha/130) */
function avisoNoCombateSw(grupo, [chave]) {
  if (chave.startsWith('adepto:')) return 'No combate: seus poderes ignoram a resistência e o 1 vira 2.';
  if (!GRUPOS_COM_AVISO.test(grupo.id)) return '';
  const botao = ACOES_DOS_LIVROS.find(acao => 'hab:' + acao.n === chave);
  const texto = NO_COMBATE_SW[chave] || (botao && 'botão em Recursos');
  return texto ? 'No combate: ' + texto + '.' : 'Só texto: aplique na mesa.';
}

/* ---- salvaguardas ---- */
/* motivo da vantagem contra estas condições, ou '' (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) */
function vantagemDoSw5eNaSalvaguarda(ficha, condicoes) {
  if (!condicoes.includes('amedrontado')) return '';
  if (temEscolhaSw(ficha, 'berserk_mastery')) return 'Maestria Berserker';
  return temEscolhaSw(ficha, 'hab:Vontade de Aço') ? 'Vontade de Aço' : '';
}
