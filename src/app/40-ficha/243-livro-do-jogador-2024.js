/* ================= LIVRO DO JOGADOR: O QUE AINDA ERA SÓ TEXTO (2024) =================
   Classes e subclasses de 2024, e o que é igual em 2014. Contas e botões aqui; o que cada botão faz está em mod/ficha/243, pelo mesmo id.
   Na ficha: dmgX.sintonia e elemMonge (Sintonia Elemental), mestreTatico (a maestria trocada), infernal (o tipo da resistência do
   Corruptor), armasVinc (nomes das armas do vínculo) e dmgX.luzlua (Forma Selvagem radiante). daBase vem de 40-ficha/212. */
const so2024 = (classe, nivel) => ficha => ficha.sis !== '2014' && nivelNaClasse(ficha, classe) >= nivel;

/* ---- contas ---- */
/* Conhecimento Primitivo: em fúria, estas perícias podem usar Força (periciasNaConta, 10-nucleo/055) */
const PERICIAS_DA_FURIA = ['acro', 'furt', 'inti', 'perc', 'sobr'];
const usaForcaNaFuria = (ficha, pericia, modificadores, atributo) =>
  PERICIAS_DA_FURIA.includes(pericia) && !!(ficha.dmgX || {}).furia && modificadores.for > modificadores[atributo] && so2024('barbaro', 3)(ficha);
/* Formas do Círculo Aprimoradas: + SAB nas salvaguardas de CON (salvaguardasNaConta, 10-nucleo/055) */
const formaFirme = (ficha, modificadores) => (ficha.forma && daBase('druida', 'lua', NUNCA, 6)(ficha) ? Math.max(0, modificadores.sab) : 0);
const emSintonia = ficha => !!ficha && !ehCpr(ficha) && !!(ficha.dmgX || {}).sintonia && daBase('monge', 'elementos', NUNCA, 3)(ficha);
function fontesDoJogador(ficha) {
  const fontes = [];
  if (emSintonia(ficha) && nivelNaClasse(ficha, 'monge') >= 11) fontes.push(['Passada dos Elementos', { voo: 'desl', nado: 'desl' }]);
  return fontes;
}
/* Resiliência Infernal (2024) e Resistência Demoníaca (2014): o tipo escolhido no descanso (defesasDosLivros, 40-ficha/208) */
const doCorruptor = daBase('bruxo', 'corruptor', 10, 10);
const defesasDoJogador = ficha =>
  ficha.infernal && doCorruptor(ficha)
    ? [{ k: 'livro.infernal', n: ficha.sis === '2014' ? 'Resistência Demoníaca' : 'Resiliência Infernal', tp: 'res', t: [ficha.infernal] }]
    : [];
/* defesas que o texto traz e que só valem com algo ligado (defesasDasClasses, 20-mesa/120) */
const defesaDesligada = (ficha, nome) => nome === 'Epítome Elemental' && ficha.sis !== '2014' && !emSintonia(ficha);

const ehDesarmado = arma => /desarmad|punho|artes marciais/i.test((arma || {}).nome || '');
const dadoMarcial = (ficha, contas) => {
  const artes = recursosDaFicha(ficha, contas).find(recurso => recurso.id === 'artes');
  return ((artes && String(artes.roll || '').match(/d\d+/)) || ['d8'])[0];
};
/* Sintonia Elemental: + 3 m nos golpes desarmados (alcanceDoGolpe, mod/ficha/221) */
const alcanceDaSintonia = (ficha, arma, alcance) =>
  alcance.t === 'cac' && ehDesarmado(arma) && emSintonia(ficha) && (!iniciativaLigada() || ehMinhaVez()) ? { ...alcance, n: alcance.n + 3 } : alcance;
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  if (emSintonia(ficha) && nivelNaClasse(ficha, 'monge') >= 17)
    add({
      ...{ id: 'epitome', n: 'Epítome Elemental', e: '1' + dadoMarcial(ficha, contas), tp: ficha.elemMonge || 'fogo' },
      ...{ w: W => ehDesarmado(W.arma), q: '1×/turno, com um golpe desarmado em Sintonia Elemental' }
    });
  const inspiracao = daBase('bardo', 'conhecimento', NUNCA, 14)(ficha) && recursosDaFicha(ficha, contas).find(recurso => recurso.id === 'insp');
  if (inspiracao)
    add({
      id: 'inigualavel',
      n: 'Perícia Inigualável',
      e: '',
      hitD: inspiracao.roll || '1d10',
      gastaAtk: 'insp',
      q: 'soma a Inspiração de Bardo ao ataque que errou'
    });
});
OPORTUNIDADES_DE_DANO.epitome = { t: 1 };
SITUACAO_ERRO.inigualavel = 1;

/* Furtividade Suprema (Ladrão 9º, 2024): mais um Golpe Ardiloso. Efeito em aplicaGolpeAstuto (mod/nucleo/080) */
GOLPES_ASTUTOS.push({
  k: 'some',
  n: 'Ataque Furtivo oculto',
  d: 1,
  nv: 9,
  sk: 'ladrao',
  t: 'o ataque não revela você, se terminar o turno atrás de boa cobertura'
});

/* ---- turno a mais e Inspiração ---- */
const temReflexosDeLadrao = daBase('ladino', 'ladrao', 17, 17);

/* ---- botões ---- */
/* o do Livro do Jogador, não o Cavaleiro (Cavalier) do Xanathar, que tem a mesma chave */
const cavaleiroArcano3 = ficha => /^(phb_)?cavaleiro$/.test(chaveComLivro(ficha, 'guerreiro')) && nivelNaClasse(ficha, 'guerreiro') >= 3;
const rotuloComEscolha = (nome, chave) => ficha => nome + ': ' + (ficha[chave] || 'escolher');
const NOMES_DA_TROCA = { empurrao: 'Empurrão', enfraquecer: 'Enfraquecer', lentidao: 'Lentidão' };
ACOES_DOS_LIVROS.push(
  /* classes */
  {
    id: 'mestretatico',
    n: 'Mestre Tático',
    dica: 'Troca a maestria da arma por Empurrão, Enfraquecer ou Lentidão, até você mudar de novo',
    rotulo: ficha => 'Mestre Tático: ' + (NOMES_DA_TROCA[ficha.mestreTatico] || 'a da arma'),
    quando: so2024('guerreiro', 9)
  },
  {
    id: 'potentetemp',
    n: 'Conjuração Potente',
    dica: 'Depois de causar dano com um truque de clérigo: 2 × SAB PV temporários para você ou um aliado marcado a até 18 m',
    quando: so2024('clerigo', 14)
  },
  /* bardo */
  {
    id: 'passosconjunto',
    n: 'Passos em Conjunto',
    dica: 'Ao rolar a iniciativa: gasta uma Inspiração de Bardo e soma o dado à sua iniciativa e à dos aliados a até 9 m',
    quando: daBase('bardo', 'danca', NUNCA, 6),
    recurso: 'insp'
  },
  {
    id: 'mantomajest',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto, com concentração: Comando sem espaço agora e, depois, com a ação bônus de cada turno',
    // só o do Livro do Jogador: o do Xanathar tem o seu Manto da Majestade (40-ficha/221)
    quando: ficha => chaveComLivro(ficha, 'bardo') === 'glamour' && nivelNaClasse(ficha, 'bardo') >= 6 && ficha.sis !== '2014',
    recurso: 'Manto de Majestade'
  },
  {
    id: 'mantocomando',
    n: 'Comando (Manto)',
    dica: 'Ação bônus, com o Manto de Majestade ativo: Comando sem gastar espaço',
    quando: ficha => ficha.conc === 'Manto de Majestade'
  },
  {
    id: 'periciainig',
    n: 'Perícia Inigualável',
    dica: 'Depois de rolar um teste de atributo: gasta uma Inspiração de Bardo e soma o dado. Em 2024, se ainda falhar, o uso volta',
    quando: daBase('bardo', 'conhecimento', 14, 14),
    recurso: 'insp'
  },
  /* bruxo e feiticeiro */
  {
    id: 'defsedutora14',
    n: 'Defesas Sedutoras',
    dica: 'Reação, quando alguém tenta enfeitiçar você: ele faz SAB ou fica enfeitiçado por você por 1 minuto, ou até sofrer dano',
    quando: daBase('bruxo', 'arquifada', 10, NUNCA)
  },
  {
    id: 'infernal',
    n: 'Resistência',
    dica: 'Depois de um descanso curto ou longo: o tipo de dano a que você resiste',
    rotulo: ficha => (ficha.sis === '2014' ? 'Resistência Demoníaca: ' : 'Resiliência Infernal: ') + (ficha.infernal || 'escolher'),
    quando: doCorruptor
  },
  {
    id: 'elomental',
    n: 'Elo telepático',
    dica: 'Ação bônus: você e a criatura marcada a até 9 m conversam por telepatia, por minutos iguais ao seu nível',
    quando: ficha => daBase('bruxo', 'grande', NUNCA, 3)(ficha) || daBase('feiticeiro', 'aberrante', 1, 3)(ficha)
  },
  {
    id: 'cavalgada',
    n: 'Usar',
    dica: 'Ação, cubo de 9 m: reparte 100 PV de cura entre os marcados (ou os aliados perto) e encerra magias de até 6º círculo neles',
    quando: daBase('feiticeiro', 'mecanica', 18, 18),
    recurso: 'Cavalgada Mecânica',
    reserva: { id: 'pontos', n: 7 }
  },
  /* druida */
  {
    id: 'luzlua',
    n: 'Golpes da forma',
    dica: 'Em Forma Selvagem, os ataques causam dano radiante ou o normal da fera',
    rotulo: ficha => 'Golpes da forma: ' + ((ficha.dmgX || {}).luzlua ? 'radiante' : 'normais'),
    quando: ficha => !!ficha.forma && daBase('druida', 'lua', NUNCA, 6)(ficha)
  },
  /* guerreiro */
  {
    id: 'conheceinim',
    n: 'Usar',
    dica: 'Ação bônus: mostra imunidades, resistências e vulnerabilidades da criatura marcada a até 9 m',
    quando: daBase('guerreiro', 'mestre', NUNCA, 7),
    recurso: 'Conheça seu Inimigo',
    reserva: { id: 'sup', n: 1 }
  },
  {
    id: 'vinculaarma',
    n: 'Vincular arma',
    dica: 'Ritual de 1 hora: vincula ou desvincula uma arma, até duas',
    rotulo: ficha => 'Armas vinculadas: ' + ((ficha.armasVinc || []).join(', ') || 'nenhuma'),
    quando: cavaleiroArcano3
  },
  {
    id: 'chamaarma',
    n: 'Chamar a arma',
    dica: 'Ação bônus: a arma vinculada volta para a sua mão',
    quando: ficha => cavaleiroArcano3(ficha) && (ficha.armasVinc || []).length > 0
  },
  {
    id: 'golpetele',
    n: 'Atacar com Telecinésia',
    dica: 'Ação bônus, enquanto se concentra em Telecinésia: um ataque com arma',
    quando: ficha => daBase('guerreiro', 'psiquico', 18, 18)(ficha) && nomeSimples(ficha.conc) === 'telecinesia'
  },
  /* ladino */
  {
    id: 'maosrapidas',
    n: 'Mãos Rápidas',
    dica: 'Ação bônus: Prestidigitação, ferramentas de ladrão ou usar um objeto',
    quando: daBase('ladino', 'ladrao', 3, 3)
  },
  /* mago */
  {
    id: 'terceiroolho',
    n: 'O Terceiro Olho',
    dica: 'Até o próximo descanso: visão no escuro, ler qualquer idioma ou ver o invisível (em 2014, também o Plano Etéreo)',
    quando: ficha => daBase('mago', 'adivinho', NUNCA, 10)(ficha) || daBase('mago', 'adivinhacao', 10, NUNCA)(ficha)
  },
  {
    id: 'fantasmag',
    n: 'Criatura Fantasmagórica',
    dica: 'Depois de conjurar Invocar Fera ou Invocar Fada sem gastar espaço: a criatura fica com metade dos PV',
    quando: daBase('mago', 'ilusionista', NUNCA, 6)
  },
  /* monge */
  {
    id: 'sintonia',
    n: 'Sintonia Elemental',
    dica: 'Começo do turno, 1 ponto de Foco, 10 minutos: golpes desarmados com mais 3 m de alcance e o tipo de dano que você escolher',
    quando: ficha => daBase('monge', 'elementos', NUNCA, 3)(ficha) && !emSintonia(ficha),
    recurso: 'foco'
  },
  {
    id: 'trocaelemento',
    n: 'Elemento',
    dica: 'Troca o tipo de dano dos golpes desarmados em Sintonia Elemental',
    rotulo: rotuloComEscolha('Elemento', 'elemMonge'),
    quando: emSintonia
  },
  {
    id: 'empurraelem',
    n: 'Mover com o elemento',
    dica: 'Depois de acertar um golpe desarmado com o elemento: FOR ou o alvo marcado é movido até 3 m para longe',
    quando: emSintonia
  },
  {
    id: 'puxaelem',
    n: 'Puxar com o elemento',
    dica: 'Depois de acertar um golpe desarmado com o elemento: FOR ou o alvo marcado é puxado até 3 m para perto',
    quando: emSintonia
  },
  { id: 'fimsintonia', n: 'Encerrar a Sintonia', dica: 'Os golpes voltam ao normal', quando: emSintonia },
  {
    id: 'epitomepasso',
    n: 'Epítome: ferir ao passar',
    dica: 'Com o Passo do Vento: um dado de Artes Marciais em quem você marcou a até 1,5 m, 1×/turno cada',
    quando: ficha => emSintonia(ficha) && nivelNaClasse(ficha, 'monge') >= 17
  },
  /* paladino */
  {
    id: 'destprotetora',
    n: 'Destruição Protetora',
    dica: 'Ao conjurar Destruição Divina: você e os aliados na aura têm meia cobertura até o começo do seu próximo turno',
    quando: daBase('paladino', 'devocao', NUNCA, 15)
  },
  /* patrulheiro */
  {
    id: 'treinofera',
    n: 'Treinamento Excepcional',
    dica: 'Ação bônus: a fera também pode Ajudar, Desengajar, Disparar ou Esquivar',
    quando: daBase('patrulheiro', 'feras', 7, 7)
  },
  {
    id: 'fadasemconc',
    n: 'Fada sem concentração',
    dica: 'Reforços Feéricos: solta a concentração em Invocar Fada, e a criatura fica por mais 1 minuto',
    quando: ficha => daBase('patrulheiro', 'feerico', NUNCA, 11)(ficha) && nomeSimples(ficha.conc) === 'invocar fada'
  },
  {
    id: 'visaoumbral',
    n: 'Visão Umbral',
    dica: 'No escuro total: invisível para quem depende de visão no escuro. Toque de novo ao sair do escuro',
    quando: ficha => daBase('patrulheiro', 'sombrio', NUNCA, 3)(ficha) || daBase('patrulheiro', 'perseguidor', 3, NUNCA)(ficha)
  },
  {
    id: 'sabercacador',
    n: 'Saber do Caçador',
    dica: 'Mostra imunidades, resistências e vulnerabilidades do alvo da Marca do Caçador',
    quando: daBase('patrulheiro', 'cacador', NUNCA, 3)
  }
);

/* exported usaForcaNaFuria, formaFirme, fontesDoJogador, defesasDoJogador, defesaDesligada, alcanceDaSintonia, temReflexosDeLadrao */
