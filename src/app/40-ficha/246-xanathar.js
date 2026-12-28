/* ================= GUIA DE XANATHAR: O QUE AINDA ERA SÓ TEXTO =================
   Contas e botões aqui; o que cada botão faz está em mod/ficha/246, pelo mesmo id. O que já funcionava está em 202, 203 e 213.
   Na ficha: armaMaldita (Guerreiro Maldito), armasKensei (nomes), sombraRoubada (Manto dos Sussurros: 1 guardada, 2 vestida) e
   curaForte (Cura Fortalecida armada). */

/* ---- armas ---- */
const ehKensei = nivel => deSuplemento('monge', 'kensei', nivel);
const armaDeKensei = (ficha, arma) => ehKensei(3)(ficha) && (ficha.armasKensei || []).includes(arma.nome);
const quantasArmasDeKensei = ficha => 2 + [6, 11, 17].filter(nivel => nivelNaClasse(ficha, 'monge') >= nivel).length;
const armaDoMaldito = (ficha, arma) => !!ficha.armaMaldita && ficha.armaMaldita === arma.nome && deSuplemento('bruxo', 'laminamaldita', 1)(ficha);
/* atributo que a subclasse deixa usar, se for melhor (contaDoAtaque, 10-nucleo/080): CAR na arma do Guerreiro Maldito, DES na de kensei */
function atributoDaArmaEscolhida(ficha, arma, contas, automatico) {
  const melhor = [armaDoMaldito(ficha, arma) && 'car', armaDeKensei(ficha, arma) && 'des'].filter(Boolean);
  return melhor.find(atributo => contas.m[atributo] > contas.m[automatico]) || '';
}
/* a arma de kensei é arma de monge: usa o dado de Artes Marciais, se for maior */
function dadoDoKensei(ficha, arma) {
  if (!armaDeKensei(ficha, arma)) return arma.dado;
  const faces = dado => +(String(dado).match(/^1d(\d+)$/) || [])[1] || Infinity;
  const marcial = dadoArtesMarciais(ficha);
  return faces(marcial) > faces(arma.dado) ? marcial : arma.dado;
}
const treinoDaArmaEscolhida = (ficha, arma) => armaDeKensei(ficha, arma); // profArma, 10-nucleo/080
const kenseiEhMagica = (ficha, arma) => ehKensei(6)(ficha) && armaDeKensei(ficha, arma); // Uno com a Lâmina (act.atk, mod/ficha/900)

TESTES_ARMADOS.manobraeleg = ['Manobra Elegante', ['acro', 'atle']]; // vantagem num teste só (40-ficha/242)

/* ---- botões ---- */
const mantoDosSussurros = deSuplemento('bardo', 'sussurros', 6);
ACOES_DOS_LIVROS.push(
  {
    id: 'roubasombra',
    n: 'Capturar',
    dica: 'Reação, quando um humanoide morre a até 9 m: guarda a sombra dele até um descanso longo',
    quando: ficha => mantoDosSussurros(ficha) && !ficha.sombraRoubada,
    recurso: 'Manto dos Sussurros'
  },
  {
    id: 'vestesombra',
    n: 'Vestir a sombra',
    dica: 'Ação, 1 hora: a aparência, a voz e as lembranças superficiais da pessoa. Quem desconfiar rola contra a sua Enganação +5',
    rotulo: ficha => (+ficha.sombraRoubada === 2 ? 'Desfazer a sombra' : 'Vestir a sombra'),
    quando: ficha => mantoDosSussurros(ficha) && !!ficha.sombraRoubada
  },
  {
    id: 'armamaldita',
    n: 'Guerreiro Maldito',
    dica: 'Depois de um descanso longo: a arma (que não seja de duas mãos) que usa CAR no ataque e no dano',
    rotulo: ficha => 'Guerreiro Maldito: ' + (ficha.armaMaldita || 'escolher arma'),
    quando: deSuplemento('bruxo', 'laminamaldita', 1)
  },
  {
    id: 'chamafiel',
    n: 'Usar',
    dica: 'Ao cair a 0 PV ou ficar incapacitado: quatro feras de ND 2 ou menor protegem você por 1 hora, sem concentração',
    quando: deSuplemento('druida', 'pastor', 14),
    recurso: 'Chamado de Fidelidade'
  },
  {
    id: 'curaforte',
    n: 'Cura Fortalecida',
    dica: '1 ponto de feitiçaria: na sua próxima magia de cura, os dados abaixo da média rolam de novo',
    rotulo: ficha => 'Cura Fortalecida' + (ficha.curaForte ? ' (pronta)' : ''),
    quando: ficha => doXanathar('feiticeiro', 'almafavorecida', 6)(ficha),
    recurso: 'pontos'
  },
  {
    id: 'olhardetalhe',
    n: 'Olhar do Detalhe',
    dica: 'Ação bônus: Percepção para achar alguém escondido, ou Investigação para achar pistas',
    quando: deSuplemento('ladino', 'inquiridor', 3)
  },
  {
    id: 'olharinflex',
    n: 'Usar',
    dica: 'Ação: percebe ilusões, metamorfos e magias que enganam os sentidos a até 9 m',
    quando: deSuplemento('ladino', 'inquiridor', 13),
    recurso: 'Olhar Inflexível'
  },
  {
    id: 'manobraeleg',
    n: 'Manobra Elegante',
    dica: 'Ação bônus: vantagem no próximo teste de Acrobacia ou Atletismo neste turno',
    quando: deSuplemento('ladino', 'espadachim', 13)
  },
  {
    id: 'sortebebado',
    n: 'Sorte do Bêbado',
    dica: 'Antes de rolar, 2 pontos: o próximo teste, ataque ou salvaguarda com desvantagem fica sem ela',
    quando: deSuplemento('monge', 'bebado', 11),
    recurso: pontosDoMonge
  },
  {
    id: 'armakensei',
    n: 'Armas de kensei',
    dica: 'Escolhe ou tira uma arma: proficiência, DES e o dado de Artes Marciais; mágica no 6º nível',
    rotulo: ficha => 'Armas de kensei: ' + ((ficha.armasKensei || []).join(', ') || 'escolher'),
    quando: ehKensei(3)
  },
  {
    id: 'apararagil',
    n: 'Aparar Ágil',
    dica: 'Depois de um golpe desarmado na ação Atacar, com a arma de kensei na mão: +2 na CA até o começo do seu próximo turno',
    quando: ehKensei(3)
  },
  {
    id: 'passoetereo',
    n: 'Usar',
    dica: 'Ação bônus: você passa ao Plano Etéreo e volta no fim do turno',
    quando: deSuplemento('patrulheiro', 'horizonte', 7),
    recurso: 'Passo Etéreo'
  }
);
/* Nascido para a Sela (Cavaleiro do Xanathar, 3º): montar e desmontar custam 1,5 m (montariaCusto, mod/mesa/050) */
const nasceuNaSela = ficha => !!ficha && !ehCpr(ficha) && doXanathar('guerreiro', 'cavaleiro', 3)(ficha);
/* Frenesi do Bêbado (17º): três golpes a mais na Rajada, em criaturas diferentes (ataquesPorAcao, mod/mesa/050) */
const golpesDoFrenesi = ficha => (deSuplemento('monge', 'bebado', 17)(ficha) ? 3 : 0);

/* exported atributoDaArmaEscolhida, dadoDoKensei, treinoDaArmaEscolhida, kenseiEhMagica, nasceuNaSela, golpesDoFrenesi */
