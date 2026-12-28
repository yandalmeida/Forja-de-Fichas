/* ================= BRUXO E PATRULHEIRO: O QUE AINDA ERA SÓ TEXTO =================
   Contas e botões; o que cada botão faz está em mod/ficha/255, pelo mesmo id.
   Na ficha: armaPacto (nome da arma do Pacto da Lâmina) e tipoPacto (o dano dela em 2024, se não for o normal). */
const temInvocacao = (ficha, chaves) => (ficha.inv || []).some(escolhida => chaves.includes(String(escolhida).split('#')[0]));
const temPactoDaLamina = ficha =>
  nivelNaClasse(ficha, 'bruxo') > 0 && (temInvocacao(ficha, ['pactolam24']) || (ficha.sis === '2014' && ficha.pacto === 'lamina'));
const ehArmaDoPacto = (ficha, arma) => !!ficha.armaPacto && ficha.armaPacto === (arma || {}).nome && temPactoDaLamina(ficha);
/* CAR na arma do pacto: em 2024, para todo pacto; em 2014 só o Guerreiro Maldito dá isso, e vale também para ela (40-ficha/246) */
const pactoUsaCarisma = (ficha, arma) => ehArmaDoPacto(ficha, arma) && (ficha.sis !== '2014' || deSuplemento('bruxo', 'laminamaldita', 1)(ficha));
/* Golpe Sobrenatural e Bebedor de Vida pedem a arma do pacto; ficha que ainda não escolheu qual é continua como antes */
const soComArmaDoPacto = ficha => (ficha.armaPacto && temPactoDaLamina(ficha) ? golpe => ehArmaDoPacto(ficha, golpe.arma) : undefined);

const taticasDoCacador = ficha => (ficha.esc || {})[ficha.sis === '2014' ? 'cacador14' : 'cacador24'] || [];
const temTatica = (ficha, tatica) => daBase('patrulheiro', 'cacador', 3, 3)(ficha) && taticasDoCacador(ficha).includes(tatica);
const temMaleficio = chave => ficha => ficha.sis === '2014' && temInvocacao(ficha, [chave]);
ACOES_DOS_LIVROS.push(
  {
    id: 'armapacto',
    n: 'Pacto da Lâmina',
    dica: 'A arma do pacto: você é proficiente e, em 2024, usa CAR no ataque e no dano. Invocar na luta gasta a ação bônus (2014: a ação)',
    rotulo: ficha => 'Pacto da Lâmina: ' + (ficha.armaPacto || 'escolher arma'),
    quando: temPactoDaLamina
  },
  {
    id: 'tipopacto',
    n: 'Dano do pacto',
    dica: 'O tipo de dano da arma do pacto: o normal dela, necrótico, psíquico ou radiante',
    rotulo: ficha => 'Dano do pacto: ' + (ficha.tipoPacto || 'normal'),
    quando: ficha => ficha.sis !== '2014' && !!ficha.armaPacto && temPactoDaLamina(ficha)
  },
  {
    id: 'enlouquece',
    n: 'Malefício Enlouquecedor',
    dica: 'Ação bônus: CAR de dano psíquico no alvo da sua Bruxaria, a até 9 m, e nos inimigos a até 1,5 m dele',
    quando: temMaleficio('enlouq')
  },
  {
    id: 'persegue',
    n: 'Malefício Implacável',
    dica: 'Ação bônus: aparece ao lado do alvo da sua Bruxaria, se ele estiver a até 9 m',
    quando: temMaleficio('implacavel')
  },
  {
    id: 'horda',
    n: 'Destruidor de Hordas',
    dica: '1×/turno: outro ataque com a mesma arma. Marque (🎯) uma criatura diferente, a até 1,5 m da que você atacou',
    quando: ficha => temTatica(ficha, 'hordas')
  },
  {
    id: 'girocacador',
    n: 'Ataque Giratório',
    dica: 'Ação: um ataque corpo a corpo contra cada inimigo a até 1,5 m, com um d20 para cada',
    quando: ficha => ficha.sis === '2014' && temTatica(ficha, 'giro')
  },
  {
    id: 'rajadacacador',
    n: 'Rajada',
    dica: 'Ação: um ataque à distância contra cada inimigo a até 3 m de um ponto, com um d20 e uma munição para cada',
    quando: ficha => ficha.sis === '2014' && temTatica(ficha, 'rajada')
  }
);
/* exported pactoUsaCarisma, soComArmaDoPacto */
