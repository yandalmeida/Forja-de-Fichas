/* ---------- Subclasses do Livro do Jogador, 2024 e 2014 (frente automacao-dnd) ----------
   Habilidades que eram só texto. Mesmo esquema do 209: contas e botões aqui, o que cada botão faz em mod/ficha/212, pelo mesmo id.
   Na ficha: dmgX.duplicidade (Invocar Duplicidade), bastiaoLei (d8 guardados), maximiza (próxima magia com dano máximo) e
   sobrecargas (quantas vezes sobrecanalizou desde o descanso longo). */

/* a subclasse dos livros básicos (chave sem livro, phb14_, xge14_ ou tce14_), sem confundir com a de um livro extra que termina igual */
const daBase = (classe, chave, nivel2014, nivel2024) => ficha =>
  new RegExp('^((phb|xge|tce)_)?' + chave + '$').test(chaveComLivro(ficha, classe)) &&
  nivelNaClasse(ficha, classe) >= (ficha.sis === '2014' ? nivel2014 : nivel2024);
/* só existe numa das edições */
const NUNCA = 99;
const naFuria = regra => ficha => !!(ficha.dmgX || {}).furia && regra(ficha);

function danosDaBase({ ficha }, add) {
  if ((ficha.dmgX || {}).duplicidade)
    add({ id: 'duplicvan', n: 'Invocar Duplicidade', e: '', adv: true, q: 'contra quem está a até 1,5 m de você e da ilusão, e consegue vê-la' });
  if (ficha.forma && daBase('druida', 'lua', NUNCA, 14)(ficha))
    add({ id: 'formalunar', n: 'Forma Lunar', e: '2d10', tp: 'radiante', q: '1×/turno, ao acertar em Forma Selvagem · radiante' });
  if (daBase('ladino', 'alma', 9, 9)(ficha)) {
    const energia = recursoPorNome(ficha, ['Energia Psiônica', 'Dados Psiônicos', 'Poder Psiônico']);
    if (energia && energia.roll)
      add({
        id: 'teleguiado',
        n: 'Golpes Teleguiados',
        e: '',
        hitD: energia.roll,
        gastaAtk: energia.id,
        w: W => !!W.arma.psi,
        q: 'soma um dado psiônico ao ataque com a lâmina · gasta ao rolar (se errar mesmo assim, recupere o dado) e desliga sozinho'
      });
  }
}

/* ---- reações (reacaoFicha, 20-mesa/080) ---- */
function reacoesDaBase(ficha) {
  const opcoes = [];
  // Bastião da Lei (Feitiçaria Mecânica 6º): gasta os d8 guardados, sem usar a reação
  if (+ficha.bastiaoLei > 0) {
    const gasta = dano => {
      const rolagem = rolaExpressao(ficha.bastiaoLei + 'd8');
      return { v: Math.max(0, dano - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
    };
    opcoes.push({ n: 'Bastião da Lei', d: 'gasta os ' + ficha.bastiaoLei + 'd8 e reduz o dano pelo total', fx: gasta, apos: () => gastaBastiaoDaLei() });
  }
  const nevoa = daBase('bruxo', 'arquifada', 6, NUNCA)(ficha) && recursoPorNome(ficha, ['Névoa de Fuga']);
  if (nevoa && usosQueSobram(ficha, nevoa) > 0)
    opcoes.push({ n: 'Névoa de Fuga', d: 'sofre o dano, fica invisível e se teletransporta até 18 m', res: nevoa.id, fx: v => v, apos: () => fogeNaNevoa() });
  return opcoes;
}
const gastaBastiaoDaLei = () =>
  mudaFicha(ficha => {
    delete ficha.bastiaoLei;
  });
function fogeNaNevoa() {
  const eu = meuTokenNaCena();
  if (!eu) return;
  pedeCondicoes([eu.id], ['invisivel'], 'Névoa de Fuga', { src: eu.id, n: 1, q: 'ini', anc: 'src', atk: 2 });
  comecaTeleporte(eu, 18, 'Névoa de Fuga');
}
/* reações que também protegem aliados (20-mesa/091) */
const DANOS_ELEMENTAIS = /[áa]cido|el[ée]trico|fogo|frio|trovejante/i;
REGRAS_DE_AJUDA.push(
  {
    nome: /^Atenuar Elementos$/i,
    vale: s => DANOS_ELEMENTAIS.test(s.dano.tipo || ''),
    ajuda: s => s.oferece(9, 'resistência: ' + Math.floor(s.dano.v / 2), v => Math.floor(v / 2))
  },
  {
    nome: /^Esquiva Sombria$/i,
    vale: s => s.eu && cabeDesvantagem(s),
    ajuda: s => s.oferece(0, NOVA_ROLAGEM + ' · depois, teletransporte de até 9 m', atacanteRolaDeNovo(s))
  },
  {
    nome: /^Defesa Gloriosa$/i,
    vale: s => s.q && s.ca != null && s.q.n !== 20 && s.q.t < s.ca + Math.max(1, s.contas.m.car),
    ajuda: s =>
      s.oferece(3, 'CA ' + (s.ca + Math.max(1, s.contas.m.car)) + ' contra ' + s.q.t + ': o ataque erra, e você pode atacar o agressor', () => 0, {
        gasta: /^Defesa Gloriosa/i,
        mais: { ac: 1 }
      })
  }
);

/* ---- os botões ----
   reserva: { id, nome, n } = quando acabam os usos, dá para pagar com n de outro recurso */
const mutavel = (n14, n24) => ficha => (ficha.sis === '2014' ? n14 : n24);
ACOES_DOS_LIVROS.push(
  /* Bárbaro */
  {
    id: 'intimida24',
    n: 'Usar',
    dica: 'Ação bônus: inimigos a até 9 m fazem SAB ou ficam amedrontados por 1 minuto, repetindo no fim de cada turno',
    quando: daBase('barbaro', 'furioso', NUNCA, 14),
    recurso: 'Presença Intimidante',
    reserva: { id: 'furia', n: 1 }
  },
  {
    id: 'intimida14',
    n: 'Presença Intimidante',
    dica: 'Ação: alguém a até 9 m faz SAB ou fica amedrontado até o fim do seu próximo turno',
    quando: daBase('barbaro', 'furioso', 10, NUNCA)
  },
  {
    id: 'poderselvagem',
    n: 'Poder do Selvagem',
    dica: 'Em fúria: Carneiro (derruba quem você acertou), Falcão (voo) ou Leão (inimigos ao lado têm desvantagem contra os outros)',
    quando: naFuria(daBase('barbaro', 'coracao', NUNCA, 14))
  },
  {
    id: 'furiadeuses',
    n: 'Assumir',
    dica: 'Em fúria, 1 minuto: voo igual ao deslocamento, pairando, e resistência a necrótico, psíquico e radiante',
    // só o do Livro do Jogador de 2024: no do Xanathar, o 14º é a Fúria Além da Morte
    quando: naFuria(ficha => chaveComLivro(ficha, 'barbaro') === 'fanatico' && nivelNaClasse(ficha, 'barbaro') >= 14),
    recurso: 'Fúria dos Deuses'
  },
  {
    id: 'viagemarvore',
    n: 'Viagem pela Árvore',
    dica: 'Em fúria, ação bônus: teletransporte de até 18 m (uma vez por fúria, até 45 m, com até seis aliados)',
    quando: naFuria(daBase('barbaro', 'arvore', NUNCA, 14))
  },
  /* Bardo e Bruxo */
  {
    id: 'majestade',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: na primeira vez no turno em que alguém acerta você, faz CAR ou o ataque erra',
    quando: daBase('bardo', 'glamour', NUNCA, 14),
    recurso: 'Majestade Inquebrável'
  },
  {
    id: 'presfeerica',
    n: 'Usar',
    dica: 'Ação: os marcados num cubo de 3 m à sua frente fazem SAB ou ficam enfeitiçados ou amedrontados até o fim do seu próximo turno',
    quando: daBase('bruxo', 'arquifada', 1, NUNCA),
    recurso: 'Presença Feérica'
  },
  {
    id: 'delirio',
    n: 'Usar',
    dica: 'Ação: alguém a até 18 m faz SAB ou fica enfeitiçado ou amedrontado por 1 minuto (concentração) ou até sofrer dano',
    quando: daBase('bruxo', 'arquifada', 14, NUNCA),
    recurso: 'Delírio Sombrio'
  },
  {
    id: 'inferno14',
    n: 'Usar',
    dica: 'Depois de acertar: o alvo some até o fim do seu próximo turno e sofre 10d10 psíquico (menos corruptores)',
    quando: daBase('bruxo', 'corruptor', 14, NUNCA),
    recurso: 'Lançar no Inferno'
  },
  {
    id: 'vingabras',
    n: 'Usar',
    dica: 'Quando você ou um aliado a até 18 m faria uma salvaguarda contra a morte: recupera metade dos PV, e inimigos a 9 m dele sofrem 2d8 + CAR',
    quando: ficha => chaveComLivro(ficha, 'bruxo') === 'celestial' && nivelNaClasse(ficha, 'bruxo') >= 14,
    recurso: 'Vingança Abrasadora'
  },
  {
    id: 'lacaio',
    n: 'Criar Lacaio',
    dica: 'Ação: toca um humanoide incapacitado, que fica enfeitiçado por você',
    quando: daBase('bruxo', 'grande', 14, NUNCA)
  },
  /* Clérigo */
  {
    id: 'bencaotrap',
    n: 'Bênção do Trapaceiro',
    dica: 'Ação: um aliado marcado (ou você, em 2024) tem vantagem em Furtividade',
    quando: daBase('clerigo', 'enganacao', 1, 3)
  },
  {
    id: 'duplicidade',
    n: 'Duplicidade',
    dica: '1 minuto: uma ilusão sua a até 9 m; ligue a vantagem em Combate contra quem estiver ao lado de vocês dois',
    quando: ficha => daBase('clerigo', 'enganacao', 2, 3)(ficha) && !(ficha.dmgX || {}).duplicidade,
    recurso: 'canal_c'
  },
  {
    id: 'fimduplic',
    n: 'Encerrar a Duplicidade',
    dica: 'A ilusão some; no 17º (2024), você ou alguém ao lado dela recupera PV iguais ao nível de clérigo',
    quando: ficha => !!(ficha.dmgX || {}).duplicidade
  },
  {
    id: 'mantosombras',
    n: 'Manto das Sombras',
    dica: 'Ação: invisível até o fim do seu próximo turno, ou até atacar ou conjurar',
    quando: daBase('clerigo', 'enganacao', 6, NUNCA),
    recurso: 'canal_c'
  },
  {
    id: 'radiancia14',
    n: 'Radiância do Amanhecer',
    dica: 'Ação: inimigos a até 9 m fazem CON ou sofrem 2d10 + nível radiante, metade se passarem',
    quando: daBase('clerigo', 'luz', 2, NUNCA),
    recurso: 'canal_c'
  },
  {
    id: 'coroaluz',
    n: 'Usar',
    dica: 'Ação, 1 minuto: inimigos a até 18 m têm desvantagem contra as suas magias de fogo ou radiante',
    quando: daBase('clerigo', 'luz', NUNCA, 17),
    recurso: 'Coroa de Luz'
  },
  {
    id: 'encantabicho',
    n: 'Enfeitiçar Animais e Plantas',
    dica: 'Ação: feras e plantas marcadas a até 9 m fazem SAB ou ficam enfeitiçadas por 1 minuto ou até sofrer dano',
    quando: daBase('clerigo', 'natureza', 2, NUNCA),
    recurso: 'canal_c'
  },
  {
    id: 'iradestrutiva',
    n: 'Ira Destrutiva',
    dica: 'A sua próxima magia elétrica ou trovejante causa o dano máximo',
    quando: daBase('clerigo', 'tempestade', 2, NUNCA),
    recurso: 'canal_c'
  },
  {
    id: 'golpetrov',
    n: 'Golpe Trovejante',
    dica: 'Ao causar dano elétrico a uma criatura Grande ou menor: empurra até 3 m',
    quando: daBase('clerigo', 'tempestade', 6, NUNCA)
  },
  {
    id: 'deusguerra',
    n: 'Bênção do Deus da Guerra',
    dica: 'Reação quando um aliado a até 9 m ataca: +10 nesse ataque',
    quando: daBase('clerigo', 'guerra', 6, NUNCA),
    recurso: 'canal_c'
  },
  /* Druida */
  {
    id: 'santnatureza',
    n: 'Santuário da Natureza',
    dica: 'Ação: por 1 minuto, os aliados marcados dentro do cubo de 4,5 m têm meia cobertura (+2 na CA)',
    quando: daBase('druida', 'terra', NUNCA, 14),
    recurso: 'forma'
  },
  {
    id: 'curafera',
    n: 'Curar a fera',
    dica: 'Transformado, ação bônus: gasta um espaço e recupera 1d8 PV por círculo',
    quando: ficha => !!ficha.forma && daBase('druida', 'lua', 2, NUNCA)(ficha)
  },
  {
    id: 'presscosmico',
    n: 'Usar',
    dica: 'Reação: 1d6 a mais (Bem-aventurança) ou a menos (Infortúnio) no d20 de alguém a até 9 m',
    quando: daBase('druida', 'estrelas', 6, 6),
    recurso: 'Presságio Cósmico'
  },
  /* Feiticeiro */
  {
    id: 'implosao',
    n: 'Usar',
    dica: 'Ação: quem estiver a até 9 m faz FOR ou sofre 3d10 de energia (metade se passar) e você se teletransporta até 36 m',
    quando: daBase('feiticeiro', 'aberrante', 18, 18),
    recurso: 'Implosão Distorcida',
    reserva: { id: 'pontos', n: 5 }
  },
  {
    id: 'revelacarne',
    n: 'Revelação na Carne',
    dica: 'Ação bônus, 1 ponto por benefício, 10 minutos',
    quando: daBase('feiticeiro', 'aberrante', 14, 14),
    recurso: 'pontos'
  },
  {
    id: 'equilibrio',
    n: 'Usar',
    dica: 'Reação: o próximo d20 de alguém a até 18 m fica sem vantagem e sem desvantagem',
    quando: daBase('feiticeiro', 'mecanica', 1, 3),
    recurso: mutavel('Restaurar o Equilíbrio', 'Restaurar Equilíbrio')
  },
  {
    id: 'bastiaolei',
    n: 'Bastião da Lei',
    dica: 'Ação, 1 a 5 pontos: você ou um aliado marcado a até 9 m guarda essa quantidade de d8 para reduzir dano',
    quando: daBase('feiticeiro', 'mecanica', 6, 6),
    recurso: 'pontos'
  },
  {
    id: 'transe',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: ninguém tem vantagem contra você, e os seus d20 de 9 ou menos valem 10',
    quando: daBase('feiticeiro', 'mecanica', 14, 14),
    recurso: 'Transe da Ordem',
    reserva: { id: 'pontos', n: 5 }
  },
  {
    id: 'asas24',
    n: 'Usar',
    dica: 'Ação bônus: voo de 18 m por 1 hora',
    quando: daBase('feiticeiro', 'draconica', NUNCA, 14),
    recurso: 'Asas de Dragão',
    reserva: { id: 'pontos', n: 3 }
  },
  { id: 'asas14', n: 'Asas de Dragão', dica: 'Ação bônus: voo igual ao deslocamento até você dispensar', quando: daBase('feiticeiro', 'draconica', 14, NUNCA) },
  {
    id: 'presdragao',
    n: 'Presença Dracônica',
    dica: 'Ação, 5 pontos: inimigos a até 18 m fazem SAB ou ficam enfeitiçados ou amedrontados',
    quando: daBase('feiticeiro', 'draconica', 18, NUNCA),
    recurso: 'pontos'
  },
  {
    id: 'mares',
    n: 'Usar',
    dica: 'Vantagem no seu próximo ataque, teste ou salvaguarda',
    quando: daBase('feiticeiro', 'selvagem', 1, 3),
    recurso: 'Marés do Caos'
  },
  {
    id: 'dobrasorte',
    n: 'Dobrar a Sorte',
    dica: 'Reação: 1d4 a mais ou a menos no d20 que outra criatura acabou de rolar (1 ponto em 2024, 2 em 2014)',
    quando: daBase('feiticeiro', 'selvagem', 6, 6),
    recurso: 'pontos'
  },
  /* Guerreiro Psiônico */
  {
    id: 'saltopsi',
    n: 'Usar',
    dica: 'Ação bônus: voo igual ao dobro do deslocamento até o fim do turno',
    quando: daBase('guerreiro', 'psiquico', 7, 7),
    recurso: mutavel('Salto Psíquico', 'Salto Psi'),
    reserva: { id: 'psi', nome: 'Energia Psiônica', n: 1 }
  },
  {
    id: 'baluarte',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: até INT aliados a 9 m, você incluído, têm meia cobertura (+2 na CA)',
    quando: daBase('guerreiro', 'psiquico', 15, 15),
    recurso: 'Baluarte de Força',
    reserva: { id: 'psi', nome: 'Energia Psiônica', n: 1 }
  },
  /* Ladino */
  {
    id: 'golpemortal',
    n: 'Golpe Mortal',
    rotulo: ficha => (ficha.sis === '2014' ? 'Golpe Letal' : 'Golpe Mortal'),
    dica: 'Depois do dano, na primeira rodada (2014: contra quem está surpreso): CON ou o mesmo dano de novo',
    quando: daBase('ladino', 'assassino', 17, 17)
  },
  {
    id: 'telepsi',
    n: 'Teletransporte Psíquico',
    dica: 'Ação bônus, 1 dado psiônico: teletransporte de 3 m × o resultado',
    quando: daBase('ladino', 'alma', 9, 9),
    recurso: mutavel('Energia Psiônica', 'psi')
  },
  {
    id: 'veupsi',
    n: 'Usar',
    dica: 'Ação: invisível por 1 hora, ou até causar dano ou forçar uma salvaguarda',
    quando: daBase('ladino', 'alma', 13, 13),
    recurso: 'Véu Psíquico',
    reserva: { id: 'psi', nome: 'Energia Psiônica', n: 1 }
  },
  {
    id: 'rasgarmente',
    n: 'Usar',
    dica: 'Depois do Ataque Furtivo com a lâmina: SAB ou atordoado por 1 minuto, repetindo no fim de cada turno',
    quando: daBase('ladino', 'alma', 17, 17),
    recurso: 'Rasgar a Mente',
    reserva: { id: 'psi', nome: 'Energia Psiônica', n: 3 }
  },
  {
    id: 'versatil',
    n: 'Trapaceiro Versátil',
    dica: 'Ação bônus: a mão espectral distrai alguém ao lado dela; vantagem no seu próximo ataque contra ele',
    quando: daBase('ladino', 'trapaceiro', 13, NUNCA)
  },
  /* Mago */
  {
    id: 'sobrecanaliza',
    n: 'Sobrecanalizar',
    dica: 'A sua próxima magia de mago de 1º a 5º círculo causa o dano máximo. Do segundo uso em diante, você sofre necrótico',
    rotulo: ficha => (ficha.sis === '2014' ? 'Sobrecarga' : 'Sobrecanalizar') + (ficha.maximiza === 'magia' ? ' (pronta)' : ''),
    quando: ficha => daBase('mago', 'evocador', NUNCA, 14)(ficha) || daBase('mago', 'evocacao', 14, NUNCA)(ficha)
  },
  {
    id: 'espadivinha',
    n: 'Recuperar espaço',
    dica: 'Depois de conjurar uma Adivinhação de 2º círculo ou mais: recupera um espaço gasto de círculo menor, até o 5º',
    quando: ficha => daBase('mago', 'adivinho', NUNCA, 6)(ficha) || daBase('mago', 'adivinhacao', 6, NUNCA)(ficha)
  },
  {
    id: 'transposicao',
    n: 'Usar',
    dica: 'Ação: teletransporte de até 9 m (ou troca de lugar com um aliado Pequeno ou Médio)',
    quando: daBase('mago', 'conjuracao', 6, NUNCA),
    recurso: 'Transposição Benigna'
  },
  {
    id: 'invocaresist',
    n: 'Invocações Resistentes',
    dica: '30 PV temporários para as criaturas invocadas que você marcar',
    quando: daBase('mago', 'conjuracao', 14, NUNCA)
  },
  {
    id: 'hipnotico',
    n: 'Olhar Hipnótico',
    dica: 'Ação: alguém a até 1,5 m faz SAB ou fica enfeitiçado, incapacitado e parado até o fim do seu próximo turno',
    quando: daBase('mago', 'encantamento', 2, NUNCA)
  },
  {
    id: 'colheitasomb',
    n: 'Colheita Sombria',
    dica: 'Ao matar com uma magia de 1º círculo ou mais: recupera o dobro do círculo em PV, ou o triplo se for de necromancia',
    quando: daBase('mago', 'necromancia', 2, NUNCA)
  },
  {
    id: 'comandamorto',
    n: 'Comandar Mortos-Vivos',
    dica: 'Ação: um morto-vivo a até 18 m faz CAR ou passa a obedecer a você',
    quando: daBase('mago', 'necromancia', 14, NUNCA)
  },
  /* Monge */
  {
    id: 'integridade',
    n: 'Usar',
    dica: '2024: ação bônus, dado de Artes Marciais + SAB. 2014: ação, 3 × nível de monge',
    quando: daBase('monge', 'mao', 6, 6),
    recurso: mutavel('Integridade Corporal', 'Integridade do Corpo')
  },
  {
    id: 'tranquilidade',
    n: 'Tranquilidade',
    dica: 'Depois do descanso longo: quem atacar você faz SAB, como em Santuário',
    quando: daBase('monge', 'mao', 11, NUNCA)
  },
  {
    id: 'mantosombra24',
    n: 'Manto de Sombras',
    dica: 'Na penumbra ou no escuro, ação, 3 Focos: invisível por 1 minuto',
    quando: daBase('monge', 'sombra', NUNCA, 17),
    recurso: 'foco'
  },
  {
    id: 'mantosombra14',
    n: 'Manto das Sombras',
    dica: 'Na penumbra ou no escuro, ação: invisível até atacar ou conjurar',
    quando: daBase('monge', 'sombra', 11, NUNCA)
  },
  {
    id: 'misericordia',
    n: 'Usar',
    dica: 'Ação, 5 pontos de Foco ou ki: quem morreu há até 24 horas volta com 4d10 + SAB PV',
    quando: daBase('monge', 'misericordia', 17, 17),
    recurso: 'Mão da Misericórdia Suprema'
  },
  /* Paladino */
  {
    id: 'atleta',
    n: 'Atleta Inigualável',
    dica: 'Ação bônus, 1 hora: vantagem em Atletismo e Acrobacia, e saltos com 3 m a mais',
    quando: daBase('paladino', 'gloria', 3, 3),
    recurso: 'canal_p'
  },
  {
    id: 'aureola',
    n: 'Usar',
    dica: 'Ação, 1 minuto: inimigos que começam o turno a até 9 m sofrem 10 radiante',
    quando: daBase('paladino', 'devocao', 20, NUNCA),
    recurso: 'Auréola Sagrada'
  },
  {
    id: 'aureolaqueima',
    n: 'Auréola: queimar',
    dica: '10 radiante nos inimigos a até 9 m; use uma vez por rodada',
    quando: ficha => !!(ficha.dmgX || {}).aureola
  },
  /* Patrulheiro */
  {
    id: 'presasuperior',
    n: 'Presa Superior',
    dica: '1×/turno, ao ferir o alvo da Marca do Caçador: marque outra criatura a até 9 m dele, que sofre o dano da marca',
    quando: daBase('patrulheiro', 'cacador', NUNCA, 11)
  },
  {
    id: 'torcao',
    n: 'Torção Sedutora',
    dica: 'Reação, quando alguém passa contra enfeitiçar ou amedrontar: outra criatura a até 36 m faz SAB ou fica assim por 1 minuto',
    quando: daBase('patrulheiro', 'feerico', 7, 7)
  }
);

/* exported danosDaBase, reacoesDaBase */
