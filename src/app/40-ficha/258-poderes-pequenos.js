/* ================= PODERES PEQUENOS QUE FALTAVAM =================
   Botões; o que cada um faz está em mod/ficha/258, pelo mesmo id.
   Na ficha: semLimites e transmutaMais esperam o próximo dano ou magia; cdSombria conta os usos da Constituição Sombria desde o descanso. */
const temInfusaoDeLuz = oficial('paladino', 'ww24_sagrado', 15);
const cdDaConstituicaoSombria = ficha => 15 + 5 * (+ficha.cdSombria || 0);
ACOES_DOS_LIVROS.push(
  {
    id: 'infusaoluz',
    n: 'Infusão de Luz',
    dica: 'Já entra sozinha quando você aplica o dano radiante de uma magia. Use só se foi o mestre quem aplicou: escreva o dano',
    quando: temInfusaoDeLuz
  },
  {
    id: 'semlimites',
    n: 'Usar',
    dica: 'O próximo dano do seu elemento, num ataque, sai no máximo',
    quando: ficha => oficial('espadachim', 'ee2_elemental', 18)(ficha) && !ficha.semLimites,
    recurso: 'Poder sem Limites'
  },
  {
    id: 'sopromeu',
    n: 'Expulsão Dracônica',
    dica: 'Ação: você mesmo sopra, com um uso do sopro do dragão; os alvos marcados fazem DES, metade se passarem',
    quando: oficial('cavdragao', 'cd_matador', 7),
    recurso: 'sopro'
  },
  {
    id: 'transmutamais',
    n: 'Fortalecer a próxima',
    dica: 'A próxima transmutação com espaço, sem ataque nem salvaguarda, conta como um círculo acima',
    quando: ficha => oficial('mago', 'au24_transmutador24', 6)(ficha) && !ficha.transmutaMais,
    recurso: 'Transmutação Fortalecida'
  },
  {
    id: 'consombria',
    n: 'Constituição Sombria',
    dica: 'Quando algo reduziria o seu máximo de PV: CON para evitar. A CD sobe 5 a cada uso e volta a 15 num descanso',
    rotulo: ficha => 'Constituição Sombria: CON CD ' + cdDaConstituicaoSombria(ficha),
    quando: oficial('guerreiro', 'dd24_pesar', 15)
  },
  {
    id: 'cambaleante',
    n: 'Monge Cambaleante',
    dica: 'Depois de outra ação bônus neste turno: Defesa Paciente, por 1 ponto de foco',
    quando: oficial('monge', 'ww24_cervejas', 11),
    recurso: 'foco'
  },
  {
    id: 'palavraseco',
    n: 'Usar',
    dica: 'Dispensa o espírito: a cura, igual aos PV máximos dele, é dividida entre os aliados marcados',
    quando: oficial('xama', 'xm_perdao', 14),
    recurso: 'Palavras Ecoadas'
  }
);
