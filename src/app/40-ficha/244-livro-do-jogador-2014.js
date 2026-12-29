/* ================= LIVRO DO JOGADOR DE 2014: SUBCLASSES QUE AINDA ERAM SÓ TEXTO =================
   Contas e botões aqui; o que cada botão faz está em mod/ficha/244, pelo mesmo id. O que é igual nas duas edições está no 243.
   Na ficha: erasPericia (Conhecimento das Eras) e pedraTrans (benefício da Pedra de Transmutação). */

/* ---- contas ---- */
/* Aspecto da Besta, Urso (Totêmico 6º): o dobro da carga (capacidadeDeCarga, 10-nucleo/070) */
const cargaDoUrso = ficha => (daBase('barbaro', 'totemico', 6, NUNCA)(ficha) && ((ficha.esc || {}).totem14 || []).includes('urso6') ? 2 : 1);
/* Conhecimento das Eras: a perícia escolhida conta como treinada (periciasNaConta, 10-nucleo/055) */
const periciaDasEras = (ficha, pericia) => ficha.erasPericia === pericia && daBase('clerigo', 'conhecimento', 2, NUNCA)(ficha);

/* Pedra de Transmutação com quem a fez; numa outra criatura, o botão põe um efeito nela */
const ELEMENTOS_DA_PEDRA = ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'];
const temPedra = daBase('mago', 'transmutacao', 6, NUNCA);
const pedraDe = ficha => (ficha.pedraTrans && temPedra(ficha) ? ficha.pedraTrans : '');
function fontesDoJogador14(ficha) {
  const pedra = pedraDe(ficha);
  const fontes = pedra === 'desl' ? [['Pedra de Transmutação', { desl: 3 }]] : [];
  if (totemEmFuria(ficha, 'alce')) fontes.push(['Espírito do Alce', { desl: 4.5 }]);
  return fontes;
}
const pedraFirme = ficha => pedraDe(ficha) === 'con'; // proficiência em salvaguardas de CON (salvaguardasNaConta, 10-nucleo/055)
const defesasDoJogador14 = ficha =>
  ELEMENTOS_DA_PEDRA.includes(pedraDe(ficha)) ? [{ k: 'livro.pedra', n: 'Pedra de Transmutação', tp: 'res', t: [pedraDe(ficha)] }] : [];

/* Matador de Inimigos (patrulheiro 20): + SAB no ataque que errou ou no dano, 1×/turno, contra um inimigo favorito */
const mataFavoritos = ficha => ficha.sis === '2014' && nivelNaClasse(ficha, 'patrulheiro') >= 20;
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  if (mataFavoritos(ficha))
    add({ id: 'matador14', n: 'Matador de Inimigos', e: String(Math.max(1, contas.m.sab)), q: '1×/turno, contra um inimigo favorito (se não usou no ataque)' });
});
OPORTUNIDADES_DE_DANO.matador14 = { t: 1, favorito: 1 }; // favorito: só contra inimigo favorito (situacaoOpcoes, 10-nucleo/080)

const PEDRAS = [
  ['escuro', 'Visão no escuro de 18 m'],
  ['desl', '+3 m de deslocamento'],
  ['con', 'Proficiência em salvaguardas de CON'],
  ...ELEMENTOS_DA_PEDRA.map(tipo => [tipo, 'Resistência a ' + tipo])
];
ACOES_DOS_LIVROS.push(
  {
    id: 'eras',
    n: 'Conhecimento das Eras',
    dica: 'Ação: por 10 minutos, proficiência na perícia que você escolher',
    quando: ficha => daBase('clerigo', 'conhecimento', 2, NUNCA)(ficha) && !ficha.erasPericia,
    recurso: 'canal_c'
  },
  {
    id: 'fimeras',
    n: 'Conhecimento das Eras',
    dica: 'Encerra a proficiência emprestada',
    rotulo: ficha => 'Encerrar: ' + (NOME_DA_PERICIA[ficha.erasPericia] || 'Eras'),
    quando: ficha => !!ficha.erasPericia && daBase('clerigo', 'conhecimento', 2, NUNCA)(ficha)
  },
  {
    id: 'lepensa',
    n: 'Ler Pensamentos',
    dica: 'Ação: alguém a até 18 m faz SAB ou você lê os pensamentos dele por 1 minuto',
    quando: daBase('clerigo', 'conhecimento', 6, NUNCA),
    recurso: 'canal_c'
  },
  {
    id: 'sugerepensa',
    n: 'Sugestão (pensamentos)',
    dica: 'Ação: encerra a leitura e conjura Sugestão em quem você está lendo, sem espaço; ele falha sem rolar',
    quando: daBase('clerigo', 'conhecimento', 6, NUNCA)
  },
  {
    id: 'senhornatureza',
    n: 'Senhor da Natureza',
    dica: 'Ação bônus: diz o que as criaturas sob o seu Enfeitiçar Animais e Plantas fazem no próximo turno',
    quando: daBase('clerigo', 'natureza', 17, NUNCA)
  },
  {
    id: 'alceatropela',
    n: 'Sintonia do Alce',
    dica: 'Ação bônus, em fúria: atravessa o espaço de quem está marcado (Grande ou menor); FOR ou cai e sofre 1d12 + FOR',
    quando: ficha => sintoniaTotemica(ficha, 'alce')
  },
  {
    id: 'tigrebote',
    n: 'Sintonia do Tigre',
    dica: 'Ação bônus, em fúria, depois de andar 6 m em linha reta até alguém Grande ou menor: mais um ataque corpo a corpo',
    quando: ficha => sintoniaTotemica(ficha, 'tigre')
  },
  {
    id: 'bombardeio',
    n: 'Bombardeio de Magia',
    dica: '1×/turno, quando um dado do dano da sua magia deu o máximo: rola mais um dado igual no alvo marcado',
    quando: daBase('feiticeiro', 'selvagem', 18, NUNCA)
  },
  {
    id: 'comparainim',
    n: 'Conheça Seu Inimigo',
    dica: 'Fora de combate, depois de 1 minuto observando o alvo marcado: ele é igual, superior ou inferior a você',
    quando: daBase('guerreiro', 'mestre', 7, NUNCA)
  },
  {
    id: 'maomalab',
    n: 'Mão Mágica Malabarista',
    dica: 'Ação bônus: Prestidigitação ou ferramentas de ladrão pela Mão Mágica, a até 9 m',
    quando: daBase('ladino', 'trapaceiro', 3, NUNCA)
  },
  {
    id: 'apagamemoria',
    n: 'Alterar Memórias',
    dica: 'Ação, antes de o encanto acabar: quem você enfeitiçou faz INT ou esquece até 1 + CAR horas',
    quando: daBase('mago', 'encantamento', 14, NUNCA)
  },
  {
    id: 'pedratrans',
    n: 'Pedra de Transmutação',
    dica: 'Escolhe o benefício de quem leva a pedra: você ou o aliado marcado ao lado',
    rotulo: ficha => 'Pedra: ' + ((PEDRAS.find(([chave]) => chave === ficha.pedraTrans) || [])[1] || 'escolher'),
    quando: temPedra
  },
  {
    id: 'artessombrias',
    n: 'Artes Sombrias',
    dica: 'Ação e 2 pontos de ki: Escuridão, Passos sem Rastro, Silêncio ou Visão no Escuro',
    quando: daBase('monge', 'sombra', 3, NUNCA),
    recurso: 'ki'
  },
  {
    id: 'companheiro14',
    n: 'Companheiro animal',
    dica: 'Põe no mapa uma fera Média ou menor de ND 1/4 ou menos, com a sua proficiência somada',
    quando: daBase('patrulheiro', 'feras', 3, NUNCA)
  },
  {
    id: 'mandafera14',
    n: 'Mandar a fera atacar',
    dica: 'Ação: a fera ataca o alvo marcado (dois ataques no 11º). No 5º nível, você também faz um ataque com arma',
    quando: daBase('patrulheiro', 'feras', 3, NUNCA)
  }
);

/* exported cargaDoUrso, periciaDasEras, fontesDoJogador14, pedraFirme, defesasDoJogador14 */
