/* ================= LIVROS DE FÃS: O QUE AINDA ERA SÓ TEXTO =================
   Warcraft, Tal'Dorei, Runeterra, Explorando Eberron, Bruxa-Rainha, Aranha, Wuju, Pistoleiro, Caçador de Sangue, Ninja, Místico, Xamã, Pirata,
   Cavaleiro do Dragão, Espadachim Espiritual, Cozinheiro e Acadêmico. Contas e botões aqui; o que cada botão faz está em mod/ficha/249, pelo mesmo
   id. O que já funcionava está em 209 a 211, 216 e 217.
   Na ficha: armaGhaal (o nome da arma) e ghaalEssencia ('mente firme' ou o elemento), do Adepto da Forja. */

/* ---- contas ---- */
/* Intenção Cruel (Pistoleiro 18º): 19 ou 20 com arma de fogo (criticoDaArma, 10-nucleo/029) */
const criticoDoPistoleiro = (ficha, arma) => (oficial('guerreiro', 'crm_pistoleiro', 18)(ficha) && ehArmaDeFogo(arma) ? 19 : 20);
/* Proeza do Perseguidor (Licantropo 7º) */
const fontesDosFas = ficha => (oficial('cacador', 'bh_licantropo', 7)(ficha) ? [['Proeza do Perseguidor', { desl: 3 }]] : []);
/* Prodígio dos Truques (Inovador 5º): + 1, 2 no 9º e 3 no 15º no ataque e na CD dos truques, sem somar com o bônus do foco (contaDaMagia, 160) */
function bonusDoTruque(ficha, magia, doFoco) {
  if (+magia.nv !== 0 || !oficial('artifice', 'exe_inovador', 5)(ficha)) return 0;
  const nivel = nivelNaClasse(ficha, 'artifice');
  return Math.max(0, (nivel >= 15 ? 3 : nivel >= 9 ? 2 : 1) - doFoco);
}
/* Ghaal'shaarat (Adepto da Forja): + 1, 2 no 8º e 3 no 13º na arma escolhida, sem somar com o bônus dela; Arma Perfeita (15º): + 1d6 de um elemento */
const ESSENCIAS_DO_GHAAL = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'];
const temGhaal = oficial('artifice', 'exe_forja', 3);
const ehGhaal = (ficha, arma) => !!ficha.armaGhaal && (arma || {}).nome === ficha.armaGhaal;
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  if (!ficha.armaGhaal || !temGhaal(ficha)) return;
  const nivel = nivelNaClasse(ficha, 'artifice');
  const arma = (ficha.armas || []).find(({ nome }) => nome === ficha.armaGhaal) || {};
  const bonus = (nivel >= 13 ? 3 : nivel >= 8 ? 2 : 1) - (+arma.bonus || 0);
  const naArma = { w: W => ehGhaal(ficha, W.arma), sempre: true };
  if (bonus > 0) add({ id: 'ghaal', n: "Ghaal'shaarat", e: String(bonus), hit: bonus, ...naArma, q: 'na arma escolhida' });
  if (nivel >= 15 && ESSENCIAS_DO_GHAAL.includes(ficha.ghaalEssencia))
    add({ id: 'ghaalel', n: 'Arma Perfeita', e: '1d6', tp: ficha.ghaalEssencia, ...naArma, q: 'na arma escolhida · ' + ficha.ghaalEssencia });
});
/* cura mágica a mais em quem recebe: Mais Denso que Água (curaNosPv, mod/mesa/131) */
const curaAMais = (ficha, contas, de) => (oficial('mago', 'tdr_sangue', 14)(ficha) && MAGIAS_DND.porNome[String(de || '').toLowerCase()] ? contas.pb : 0);

/* ---- um ataque a mais com arma ----
   [id, classe, chave, nível, economia, nome, dica, vale também à distância] */
const GOLPES_DOS_FAS = [
  [
    'furiaesp',
    'barbaro',
    'ww24_guardiaoesp',
    14,
    '',
    'Fúria dos Espíritos',
    '1×/turno, quando um ataque corpo a corpo saiu com 18 a 20 no dado: mais um ataque'
  ],
  ['tecbebado', 'monge', 'ww24_cervejas', 3, '', 'Técnica do Bêbado', 'Junto da Defesa Paciente com 1 Foco: + 3 m neste turno e um ataque desarmado'],
  ['relampazul', 'monge', 'ww24_cervejas', 11, '', 'Relâmpago Azul', 'Depois de uma reação que não seja magia nem ataque de oportunidade: um ataque desarmado'],
  ['frenesimist', 'cacador', 'bh_almaprofana', 7, 'bo', 'Frenesi Místico', 'Ação bônus, depois de conjurar um truque com a ação: um ataque com arma'],
  ['kogeki', 'ninja', 'nj_lobo', 14, 'bo', 'Kôgeki ni Katto', 'Ação bônus, depois de acertar dois ataques no mesmo alvo: mais um'],
  ['totsugeki', 'ninja', 'nj_lobo', 17, 're', 'Totsugeki', 'Reação, quando um inimigo erra você: um ataque contra ele'],
  [
    'reflexolam',
    'ninja',
    'nj_shinobi',
    6,
    '',
    'Reflexo da Lâmina',
    'Antes ou depois de um truque (e, no 14º, de uma magia de até 2º círculo): um ataque com arma'
  ],
  ['espiritomag', 'espadachim', 'ee2_conjurador', 7, 'bo', 'Espírito Mágico', 'Ação bônus, depois de um truque (no 18º, de qualquer magia): um ataque com arma']
];
GOLPES_DOS_FAS.forEach(([id, classe, chave, nivel, , n, dica]) => ACOES_DOS_LIVROS.push({ id, n, dica, quando: oficial(classe, chave, nivel) }));

/* ---- botões ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'aspectocav',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: o Poder e a Maestria de qualquer runa',
    quando: oficial('paladino', 'ww24_ebano', 20),
    recurso: 'Aspecto dos Cavaleiros'
  },
  {
    id: 'auraportador',
    n: 'Portador da Luz: + 1d6',
    dica: 'Depois de curar alguém sangrando na sua aura: + 1d6 PV no aliado marcado',
    quando: oficial('paladino', 'ww24_sagrado', 7)
  },
  {
    id: 'libertasag',
    n: 'Usar',
    dica: 'Ação bônus, 10 minutos: a aura se enche de luz do sol',
    quando: oficial('paladino', 'ww24_sagrado', 20),
    recurso: 'Libertação Sagrada'
  },
  {
    id: 'libertacura',
    n: 'Libertação Sagrada: curar',
    dica: 'No começo do turno do aliado marcado, sangrando na aura: CAR + proficiência em PV',
    quando: oficial('paladino', 'ww24_sagrado', 20)
  },
  {
    id: 'duasluas',
    n: 'Mente de Duas Luas',
    dica: 'Concentra-se em duas magias do domínio; a segunda fica anotada no seu token',
    quando: oficial('clerigo', 'tdr_lua', 6),
    recurso: 'canal_c'
  },
  {
    id: 'aprimorasig',
    n: 'Aprimoramento Sigílico',
    dica: 'Reação e uma runa: vantagem em FOR, DES ou CON, num teste ou (1×/descanso longo) numa salvaguarda',
    quando: oficial('feiticeiro', 'tdr_runa', 6),
    recurso: 'Runas carregadas'
  },
  {
    id: 'inscricoes',
    n: 'Inscrições Manifestas',
    dica: 'Ação e uma runa: armadilhas, marcas e glifos ocultos a 18 m brilham por 1 minuto',
    quando: oficial('feiticeiro', 'tdr_runa', 6),
    recurso: 'Runas carregadas'
  },
  {
    id: 'canalsangue',
    n: 'Canalização de Sangue',
    dica: 'Paga o componente com sangue: 1d10 necrótico, sem redução, para cada 50 PO',
    quando: oficial('mago', 'tdr_sangue', 2)
  },
  {
    id: 'visaoaura',
    n: 'Visão da Aura',
    dica: 'Ação: o alvo marcado faz SAB; se falhar, você sabe os PV, as intenções e, por 24 horas, onde ele está',
    quando: oficial('monge', 'fan_facaalma', 6)
  },
  {
    id: 'vozcomando',
    n: 'Voz de Comando',
    dica: 'Reação, quando o aliado marcado, com o seu dado de Inspiração, usa Atacar: mais um ataque, com o dado no dano',
    quando: oficial('bardo', 'exe_endecha', 6)
  },
  {
    id: 'formaperf',
    n: 'Forma Perfeita',
    dica: 'Coração Forjado, Manto do Pesadelo ou Lâmina do Viajante',
    quando: oficial('monge', 'exe_armaviva', 17)
  },
  {
    id: 'ghaal',
    n: "Ghaal'shaarat",
    dica: 'No descanso longo: escolhe a arma corpo a corpo que é sua',
    rotulo: ficha => "Ghaal'shaarat: " + (ficha.armaGhaal || 'escolher'),
    quando: temGhaal
  },
  {
    id: 'ghaalperf',
    n: 'Arma Perfeita',
    dica: 'No descanso longo: resistência a psíquico, sem enfeitiçado nem amedrontado, ou + 1d6 de um elemento',
    rotulo: ficha => 'Arma Perfeita: ' + (ficha.ghaalEssencia || 'escolher'),
    quando: ficha => oficial('artifice', 'exe_forja', 15)(ficha) && !!ficha.armaGhaal
  },
  {
    id: 'infusaobruxa',
    n: 'Servir uma dose',
    dica: 'Gasta uma dose da poção: cura, PV temporários, sono, medo ou amor',
    quando: oficial('bruxo', 'br_rainha', 1),
    recurso: 'Infusão da Bruxa (doses)'
  },
  {
    id: 'curaaranha',
    n: 'Curar a fera',
    dica: 'Transformado, ação bônus: gasta um espaço e recupera 1d8 PV por círculo',
    quando: ficha => !!ficha.forma && oficial('druida', 'ar_aranha', 3)(ficha)
  },
  {
    id: 'conjmaiores',
    n: 'Conjurações Maiores',
    dica: 'As criaturas que você acabou de conjurar, marcadas, ganham 30 PV temporários',
    quando: oficial('druida', 'ar_aranha', 14)
  },
  {
    id: 'highlander',
    n: 'Highlander',
    dica: 'Ação bônus e 2 Pontos Wuju, 3 rodadas: + 3 m, sem agarrado, contido nem perda de deslocamento',
    quando: oficial('guerreiro', 'yan_wuju', 15),
    recurso: 'Pontos Wuju'
  },
  {
    id: 'highmais',
    n: 'Highlander: + 1 rodada',
    dica: 'Um inimigo morreu nesta rodada',
    quando: oficial('guerreiro', 'yan_wuju', 15)
  },
  {
    id: 'cacadaimpl',
    n: 'Caçada Implacável',
    dica: '1×/turno, ao derrubar um inimigo: recupera 1 Ponto Wuju',
    quando: oficial('guerreiro', 'yan_wuju', 18)
  },
  {
    id: 'metabestranho',
    n: 'Usar',
    dica: 'Ação bônus: por 1 minuto, ignora o efeito colateral de um mutagênico',
    quando: oficial('cacador', 'bh_mutante', 11),
    recurso: 'Metabolismo Estranho'
  },
  {
    id: 'sifaoalmas',
    n: 'Sifão de Almas',
    dica: 'Ao matar uma criatura de ND 15 ou mais: recupera um espaço de magia',
    quando: ficha =>
      oficial('cacador', 'bh_almaprofana', 18)(ficha) &&
      Object.values(ficha.slots || {})
        .concat(ficha.pactUsed)
        .some(gasto => +gasto > 0)
  },
  {
    id: 'visaofant',
    n: 'Visão Fantasmagórica',
    dica: '1 ponto de Energia Espectral: vê o invisível e o Etéreo por 1 minuto, com concentração',
    quando: oficial('ninja', 'nj_fantasma', 17),
    recurso: 'Energia Espectral'
  },
  {
    id: 'ondapsi',
    n: 'Usar',
    dica: 'Gasta o foco: o alvo marcado tem desvantagem na próxima salvaguarda',
    quando: oficial('mistico', 'mi_desperto', 6),
    recurso: 'Onda Psiônica'
  },
  {
    id: 'auraterrivel',
    n: 'Usar',
    dica: 'Inimigos marcados a até 36 m, até 5 + CAR: SAB; lealdade por 1 hora ou 6d12 psíquico',
    quando: oficial('pirata', 'pi_temivel', 20),
    recurso: 'Aura Terrível'
  },
  {
    id: 'interlend',
    n: 'Usar',
    dica: 'Reação: cancela a ação ou resistência lendária de quem está a 1,5 m',
    quando: oficial('cavdragao', 'cd_matador', 15),
    recurso: 'Interferência Lendária'
  },
  {
    id: 'canalizadrag',
    n: 'Usar',
    dica: '1 minuto: soma o CAR do dragão ao dano',
    quando: oficial('cavdragao', 'cd_dragoon', 15),
    recurso: 'Canalizar o Poder do Dragão'
  },
  {
    id: 'caminhasomb',
    n: 'Usar',
    dica: 'Atravessa o Plano das Sombras até o começo do seu próximo turno',
    quando: oficial('espadachim', 'ee2_ceifeiro', 10),
    recurso: 'Caminhante das Sombras'
  },
  {
    id: 'impulsaoarc',
    n: 'Usar',
    dica: 'Reação, quando erram você: conjura uma magia no atacante',
    quando: oficial('espadachim', 'ee2_conjurador', 15),
    recurso: 'Impulsão Arcana'
  },
  {
    id: 'ataquenocivo',
    n: 'Usar',
    dica: 'O alvo marcado tem desvantagem na próxima salvaguarda, contra o seu petisco',
    quando: oficial('cozinheiro', 'cz_mestrecuca', 14),
    recurso: 'Ataque Nocivo'
  }
);

/* exported criticoDoPistoleiro, fontesDosFas, bonusDoTruque, curaAMais */
