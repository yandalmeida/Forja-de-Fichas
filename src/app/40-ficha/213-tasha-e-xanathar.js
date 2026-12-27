/* ---------- Subclasses de Tasha e Xanathar: o que ainda era só texto (frente automacao-dnd) ----------
   Mesmo esquema do 212 (daBase, mutavel, reserva): contas e botões aqui, o que cada botão faz em mod/ficha/213, pelo mesmo id.
   As mais usadas destes livros já estavam em 202 e 203.
   Na ficha: agucar (bônus de Aguçar a Lâmina) e dmgX.escudosolar (luz do Escudo Solar). */

/* subclasse de 2014 que, na edição de 2024, começa no 3º nível */
const deSuplemento = (classe, chave, nivel) => daBase(classe, chave, nivel, Math.max(3, nivel));
/* a versão do Xanathar, quando a de 2024 tem o mesmo nome mas outras habilidades */
const doXanathar = (classe, chave, nivel) => ficha => chaveComLivro(ficha, classe) === 'xge_' + chave && deSuplemento(classe, chave, nivel)(ficha);
const pontosDoMonge = mutavel('ki', 'foco');
const MALDICAO_DA_LAMINA = 'Maldição da Lâmina Maldita';
const alvoComEfeitoMeu = nome => !!SESSAO && tokensMarcados().some(token => efeitosDoToken(token).some(efeito => efeito.n === nome));

function danosDeSuplementos({ ficha }, add) {
  const bonus = +ficha.agucar || 0;
  if (bonus) add({ id: 'agucar', n: 'Aguçar a Lâmina', e: String(bonus), hit: bonus, sempre: true, q: 'por 1 minuto, com a arma de kensei escolhida' });
  if (deSuplemento('clerigo', 'ordem', 17)(ficha) && alvoComEfeitoMeu('Ira da Ordem'))
    add({ id: 'iraordem', n: 'Ira da Ordem', e: '2d8', tp: 'psíquico', q: 'o próximo aliado que acertar o amaldiçoado · psíquico' });
}
/* Maldição da Lâmina Maldita: crítico com 19 ou 20 contra o amaldiçoado (criticoNaConta, 10-nucleo/055) */
const criticoDaMaldicao = ficha =>
  (ficha.dmgX || {}).hexblade && deSuplemento('bruxo', 'laminamaldita', 1)(ficha) && (!SESSAO || alvoComEfeitoMeu(MALDICAO_DA_LAMINA)) ? 19 : 20;
/* Corpo Fúngico (Esporos 14º): crítico contra você vira acerto comum (criticoViraNormal, 40-ficha/197) */
const corpoFungico = ficha => deSuplemento('druida', 'esporos', 14)(ficha);

/* ---- reações (reacaoFicha, 20-mesa/080) ---- */
function reacoesDeSuplementos(ficha, contas, ataque, dano, tipo) {
  const opcoes = [];
  const agressor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  // Escudo Solar (Alma Solar 17º): com a luz acesa, quem acerta de perto sofre 5 + SAB
  if (agressor && ataque.c !== false && (ficha.dmgX || {}).escudosolar) {
    const revida = 5 + contas.m.sab;
    opcoes.push({
      n: 'Escudo Solar',
      d: 'sofre o dano e ' + nomeVisto(agressor) + ' sofre ' + revida + ' radiante',
      fx: v => v,
      apos: () => aplicaDanoDe(tokenDaFichaAberta().id, agressor.id, revida, 'radiante', 'Escudo Solar')
    });
  }
  // Corpo da Forma Astral (11º): com os Braços Astrais, reduz 1d10 + SAB de dano elemental ou de energia
  if ((ficha.dmgX || {}).bracos && deSuplemento('monge', 'astral', 11)(ficha) && /[áa]cido|el[ée]trico|energia|fogo|frio|trovejante/i.test(tipo || '')) {
    const expressao = '1d10' + comSinal(contas.m.sab);
    opcoes.push({ n: 'Corpo da Forma Astral', d: 'reduz ' + expressao, fx: reduzDano(expressao) });
  }
  // Um com a Palavra (Escribas 14º)
  const palavra = deSuplemento('mago', 'escribas', 14)(ficha) && recursoPorNome(ficha, ['Um com a Palavra']);
  if (palavra && usosQueSobram(ficha, palavra) > 0) {
    const evita = () => {
      const rolagem = rolaExpressao('3d6');
      return { v: 0, tx: 'evitou tudo · magias que somem ' + rolagem.total + ' círculos ficam indisponíveis por 1d6 descansos longos' };
    };
    opcoes.push({ n: 'Um com a Palavra', d: 'dispensa a mente manifestada e evita os ' + dano + ' de dano', res: palavra.id, fx: evita });
  }
  return opcoes;
}

/* ---- os botões ---- */
ACOES_DOS_LIVROS.push(
  /* Bárbaro e Bardo */
  {
    id: 'magiafort',
    n: 'Usar',
    dica: 'Ação: você ou um aliado marcado soma 1d3 a ataques e testes por 10 minutos, ou recupera um espaço de até 1d3',
    quando: deSuplemento('barbaro', 'magiaselvagem', 6),
    recurso: 'Magia Fortalecedora'
  },
  {
    id: 'perfarreb',
    n: 'Usar',
    dica: 'Depois de 1 minuto de apresentação: até CAR humanoides marcados fazem SAB ou ficam enfeitiçados por 1 hora',
    quando: doXanathar('bardo', 'glamour', 3),
    recurso: 'Performance Arrebatadora'
  },
  {
    id: 'majestade14',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: quem atacar você pela primeira vez no turno faz CAR ou escolhe outro alvo',
    quando: daBase('bardo', 'glamour', 14, NUNCA),
    recurso: 'Majestade Inquebrável'
  },
  {
    id: 'floreio',
    n: 'Floreio de Lâminas',
    dica: 'Depois de acertar: gasta uma Inspiração, soma o dado ao dano e faz o efeito do floreio',
    quando: deSuplemento('bardo', 'espadas', 3),
    recurso: 'insp'
  },
  { id: 'floreiomestre', n: 'Floreio do Mestre (1d6)', dica: 'Um floreio com 1d6, sem gastar Inspiração', quando: deSuplemento('bardo', 'espadas', 14) },
  {
    id: 'terrorbardo',
    n: 'Usar',
    dica: 'Depois de conversar a sós por 1 minuto: um humanoide faz SAB ou fica amedrontado por 1 hora',
    quando: deSuplemento('bardo', 'sussurros', 3),
    recurso: 'Palavras de Terror'
  },
  {
    id: 'conhecesombra',
    n: 'Usar',
    dica: 'Ação: alguém a até 9 m faz SAB ou fica enfeitiçado por 8 horas',
    quando: deSuplemento('bardo', 'sussurros', 14),
    recurso: 'Conhecimento das Sombras'
  },
  {
    id: 'animaitem',
    n: 'Animar',
    dica: 'Ação: um item Grande ou menor vira uma criatura ao seu lado por 1 hora',
    quando: deSuplemento('bardo', 'criacao', 6),
    recurso: 'Performance Animadora'
  },
  {
    id: 'contagiante',
    n: 'Usar',
    dica: 'Reação, quando alguém tem sucesso com a sua Inspiração: outro aliado marcado ganha uma, sem gastar uso',
    quando: deSuplemento('bardo', 'eloquencia', 14),
    recurso: 'Eloquência Contagiante'
  },
  /* Bruxo */
  {
    id: 'iluminacura',
    n: 'Curar',
    dica: 'Ação bônus: cura você ou um aliado marcado a até 18 m, gastando até CAR dados',
    quando: doXanathar('bruxo', 'celestial', 1),
    recurso: 'Iluminação Curativa (d6)'
  },
  {
    id: 'vingardente',
    n: 'Usar',
    dica: 'No lugar da salvaguarda contra a morte: levanta com metade dos PV; inimigos a 9 m sofrem 2d8 + CAR e ficam cegos',
    quando: doXanathar('bruxo', 'celestial', 14),
    recurso: 'Vingança Ardente'
  },
  {
    id: 'amaldicoa',
    n: 'Amaldiçoar',
    dica: 'Ação bônus, 1 minuto: soma a proficiência ao dano contra ele e tem crítico com 19 ou 20',
    quando: deSuplemento('bruxo', 'laminamaldita', 1),
    recurso: 'Maldição da Lâmina Maldita'
  },
  {
    id: 'malditomorreu',
    n: 'O amaldiçoado morreu',
    dica: 'Recupera nível de bruxo + CAR PV; no 14º, pode passar a maldição ao inimigo marcado, sem recuperar',
    quando: ficha => !!(ficha.dmgX || {}).hexblade && deSuplemento('bruxo', 'laminamaldita', 1)(ficha)
  },
  {
    id: 'dadivaelem',
    n: 'Usar',
    dica: 'Ação bônus: voo de 9 m, pairando, por 10 minutos',
    quando: deSuplemento('bruxo', 'genio', 6),
    recurso: 'Dádiva Elemental (voo)'
  },
  {
    id: 'tentagarra',
    n: 'PV dos Tentáculos',
    dica: 'Ao conjurar Tentáculos Negros: PV temporários iguais ao nível de bruxo',
    quando: deSuplemento('bruxo', 'insondavel', 10)
  },
  /* Clérigo */
  {
    id: 'olhossepultura',
    n: 'Olhos da Sepultura',
    dica: 'Ação: até o fim do seu próximo turno, uma marca no mapa mostra onde está cada morto-vivo a até 18 m, mesmo invisível',
    quando: deSuplemento('clerigo', 'sepultura', 1),
    recurso: 'Olhos da Sepultura'
  },
  {
    id: 'transmorfa',
    n: 'Transformar',
    dica: 'Ação bônus, 1 minuto: PV temporários e o benefício da sua linhagem',
    quando: f => /^transmorfo/.test(f.especie || ''),
    recurso: 'Transformação'
  },
  {
    id: 'voosombrio',
    n: 'Transformar',
    dica: 'Ação bônus, 1 minuto: PV temporários, +3 m de deslocamento e resistência a necrótico',
    quando: f => f.especie === 'worgen',
    recurso: 'Voo Sombrio'
  },
  {
    id: 'cheiro',
    n: 'Marcar o Cheiro',
    dica: 'Ação bônus: marca (🎯) uma criatura a até 3 m; você sabe onde ela está a até 18 m, mesmo invisível',
    quando: f => f.especie === 'transmorfo_caca',
    recurso: 'Marcar o Cheiro'
  },
  {
    id: 'guardalmas',
    n: 'Guardião das Almas',
    dica: 'Quando um inimigo morre a até 9 m: você ou o aliado marcado recupera PV iguais aos dados de vida dele',
    quando: deSuplemento('clerigo', 'sepultura', 17)
  },
  {
    id: 'exigencia',
    n: 'Exigência da Ordem',
    dica: 'Ação: criaturas a até 9 m fazem SAB ou ficam enfeitiçadas até o fim do seu próximo turno; podem largar o que seguram',
    quando: deSuplemento('clerigo', 'ordem', 2),
    recurso: 'canal_c'
  },
  {
    id: 'iraordem',
    n: 'Ira da Ordem',
    dica: '1×/turno, com o Golpe Divino: o próximo aliado que acertar o alvo causa mais 2d8 psíquico',
    quando: deSuplemento('clerigo', 'ordem', 17)
  },
  {
    id: 'balsamopaz',
    n: 'Bálsamo da Paz',
    dica: 'Ação: ande sem provocar ataques; cada aliado marcado por quem você passar recupera 2d6 + SAB',
    quando: deSuplemento('clerigo', 'paz', 2),
    recurso: 'canal_c'
  },
  {
    id: 'passosnoite',
    n: 'Usar',
    dica: 'Ação bônus, na penumbra ou no escuro: voo igual ao deslocamento por 1 minuto',
    quando: deSuplemento('clerigo', 'crepusculo', 6),
    recurso: 'Passos da Noite'
  },
  /* Druida */
  {
    id: 'balsamoverao',
    n: 'Curar',
    dica: 'Ação bônus: você ou um aliado marcado a até 36 m; ele também ganha 1 PV temporário por dado',
    quando: deSuplemento('druida', 'sonhos', 2),
    recurso: 'Bálsamo da Corte de Verão (d6)'
  },
  { id: 'caminhosoc', n: 'Usar', dica: 'Ação bônus: teletransporte de até 18 m', quando: deSuplemento('druida', 'sonhos', 10), recurso: 'Caminhos Ocultos' },
  {
    id: 'espguardiao',
    n: 'Espírito Guardião',
    dica: 'As feras e fadas invocadas que você marcar, na aura do totem, recuperam metade do seu nível de druida',
    quando: deSuplemento('druida', 'pastor', 10)
  },
  {
    id: 'cauteriza',
    n: 'Usar',
    dica: 'Reação, quando alguém entra na chama: cura ou queima o marcado em 2d10 + SAB',
    quando: deSuplemento('druida', 'fogoselvagem', 10),
    recurso: 'Chamas Cauterizantes'
  },
  {
    id: 'infestacao',
    n: 'Erguer',
    dica: 'Reação, quando uma fera ou humanoide morre a até 3 m: ele volta como zumbi com 1 PV por 1 hora',
    quando: deSuplemento('druida', 'esporos', 6),
    recurso: 'Infestação Fúngica'
  },
  /* Feiticeiro */
  { id: 'asastransc', n: 'Asas Transcendentais', dica: 'Ação bônus: voo de 9 m até você dispensar', quando: deSuplemento('feiticeiro', 'almafavorecida', 14) },
  {
    id: 'recsublime',
    n: 'Usar',
    dica: 'Ação bônus, com menos da metade dos PV: recupera metade dos PV máximos',
    quando: deSuplemento('feiticeiro', 'almafavorecida', 18),
    recurso: 'Recuperação Sublime'
  },
  {
    id: 'andasombra',
    n: 'Caminhar nas Sombras',
    dica: 'Ação bônus, na penumbra ou no escuro: teletransporte de até 36 m',
    quando: deSuplemento('feiticeiro', 'sombras', 14)
  },
  {
    id: 'umbral',
    n: 'Forma Umbral',
    dica: 'Ação bônus e 6 pontos, 1 minuto: resistência a todo dano, menos energia e radiante, e atravessa criaturas e objetos',
    quando: deSuplemento('feiticeiro', 'sombras', 18),
    recurso: 'pontos'
  },
  /* Guerreiro e Ladino */
  {
    id: 'investferoz',
    n: 'Investida Feroz',
    dica: '1×/turno, ao acertar depois de andar 3 m em linha reta: FOR ou cai',
    quando: deSuplemento('guerreiro', 'cavaleiro', 15)
  },
  {
    id: 'ajudatatica',
    n: 'Mestre de Tática',
    dica: 'Ação bônus: Ajudar contra um inimigo a até 9 m; o próximo ataque de um aliado nele tem vantagem',
    quando: deSuplemento('ladino', 'mentor', 3)
  },
  {
    id: 'penachar',
    n: 'Penachar',
    dica: 'Ação: Persuasão contra a Intuição do alvo. Hostil: desvantagem contra os outros. Não hostil: enfeitiçado por 1 minuto',
    quando: deSuplemento('ladino', 'espadachim', 9)
  },
  {
    id: 'fantasmal',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: voo de 3 m, ataques contra você com desvantagem, atravessa criaturas e objetos',
    quando: deSuplemento('ladino', 'fantasma', 13),
    recurso: 'Caminhada Fantasmal'
  },
  /* Monge */
  {
    id: 'tecbebada',
    n: 'Técnica Bêbada',
    dica: 'Com a Rajada de Golpes: Desengajar e +3 m até o fim do turno',
    quando: deSuplemento('monge', 'bebado', 3)
  },
  {
    id: 'balancobebado',
    n: 'Balanço Bêbado',
    dica: 'Reação e 1 ponto, quando alguém erra você de perto: o ataque acerta outra criatura a 1,5 m',
    quando: deSuplemento('monge', 'bebado', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'agucar',
    n: 'Aguçar a Lâmina',
    dica: 'Ação bônus, até 3 pontos: esse mesmo bônus no ataque e no dano por 1 minuto',
    quando: ficha => deSuplemento('monge', 'kensei', 11)(ficha) && !ficha.agucar,
    recurso: pontosDoMonge
  },
  { id: 'fimagucar', n: 'Encerrar Aguçar', dica: 'Tira o bônus de Aguçar a Lâmina', quando: ficha => +ficha.agucar > 0 },
  {
    id: 'arcoabras',
    n: 'Mãos Flamejantes',
    dica: 'Depois de atacar, ação bônus, 2 pontos ou mais: quem você marcar no cone de 4,5 m faz DES ou sofre 3d6 de fogo, +1d6 por ponto a mais',
    quando: deSuplemento('monge', 'almasolar', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'escudosolar',
    n: 'Escudo Solar',
    dica: 'Ação bônus: acende ou apaga a luz. Acesa, a reação fere em 5 + SAB radiante quem acertar você de perto',
    rotulo: ficha => ((ficha.dmgX || {}).escudosolar ? 'Apagar o Escudo Solar' : 'Acender o Escudo Solar'),
    quando: deSuplemento('monge', 'almasolar', 17)
  },
  {
    id: 'faceastral',
    n: 'Face Astral',
    dica: 'Ação bônus e 1 ponto, 10 minutos: enxerga no escuro a 36 m e tem vantagem em Intuição e Intimidação',
    quando: deSuplemento('monge', 'astral', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'astraldesperta',
    n: 'Forma Desperta',
    dica: 'Ação bônus e 5 pontos, 10 minutos: braços, face e corpo juntos, +2 na CA e três ataques com os braços',
    quando: deSuplemento('monge', 'astral', 17),
    recurso: pontosDoMonge
  },
  /* Paladino */
  {
    id: 'presconquista',
    n: 'Presença Conquistadora',
    dica: 'Ação: criaturas a até 9 m fazem SAB ou ficam amedrontadas por 1 minuto, repetindo no fim de cada turno',
    quando: deSuplemento('paladino', 'conquista', 3),
    recurso: 'canal_p'
  },
  {
    id: 'repreende',
    n: 'Repreender o Violento',
    dica: 'Reação, quando alguém a até 9 m fere outra pessoa: SAB e sofre radiante igual ao dano que causou, ou metade',
    quando: deSuplemento('paladino', 'redencao', 3),
    recurso: 'canal_p'
  },
  {
    id: 'emissario',
    n: 'Emissário da Redenção',
    dica: 'Liga ou desliga: resistência a todo dano de criaturas, e quem acerta você sofre metade em radiante',
    rotulo: ficha => ((ficha.dmgX || {}).emissario ? 'Emissário: desligar' : 'Emissário da Redenção'),
    quando: deSuplemento('paladino', 'redencao', 20)
  },
  {
    id: 'vontadevig',
    n: 'Vontade do Vigilante',
    dica: 'Ação, 1 minuto: você e até CAR aliados a 9 m têm vantagem em salvaguardas de INT, SAB e CAR',
    quando: deSuplemento('paladino', 'vigilantes', 3),
    recurso: 'canal_p'
  },
  {
    id: 'abjuraextra',
    n: 'Abjurar o Extraplanar',
    dica: 'Ação: aberrações, celestiais, corruptores, elementais e fadas marcados a até 9 m fazem SAB ou fogem por 1 minuto',
    quando: deSuplemento('paladino', 'vigilantes', 3),
    recurso: 'canal_p'
  },
  /* Patrulheiro */
  {
    id: 'sentidocacador',
    n: 'Usar',
    dica: 'Ação: descobre imunidades, resistências e vulnerabilidades do marcado a até 18 m',
    quando: deSuplemento('patrulheiro', 'exterminador', 3),
    recurso: 'Sentido do Caçador'
  },
  {
    id: 'nemesis',
    n: 'Usar',
    dica: 'Reação, quando alguém a até 18 m conjura ou se teletransporta: SAB ou não consegue',
    quando: deSuplemento('patrulheiro', 'exterminador', 11),
    recurso: 'Nêmesis do Conjurador'
  },
  {
    id: 'golpedistante',
    n: 'Golpe Distante',
    dica: 'Na ação Atacar, antes de cada ataque: teletransporte de até 3 m',
    quando: deSuplemento('patrulheiro', 'horizonte', 11)
  },
  {
    id: 'mararasteja',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: voo de 3 m, pairando',
    quando: deSuplemento('patrulheiro', 'enxame', 7),
    recurso: 'Maré Rastejante'
  }
);

/* exported danosDeSuplementos, criticoDaMaldicao, corpoFungico, reacoesDeSuplementos */
