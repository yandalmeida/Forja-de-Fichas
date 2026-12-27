/* ================= NOVOS ARQUÉTIPOS: BARDO =================
   Botões e contas dos seis colégios, conferidos no livro. O que cada botão faz está em mod/ficha/231, pelo mesmo id.
   Sorte no Jogo continua em 40-ficha/216. */
/* perícias com vantagem o tempo todo (fontesFx, 10-nucleo/050) */
function fontesDoBardoDosArquetipos(ficha) {
  if (doNovoArquetipo('bardo', 'virtuosismo', 3)(ficha)) return [['Personalidade Forte', { skv: { pers: 1, inti: 1 } }]];
  if (doNovoArquetipo('bardo', 'fortuna', 3)(ficha)) return [['Sorte no Jogo, Sorte no Amor', { skv: { pers: 1 } }]];
  return [];
}

ACOES_DOS_LIVROS.push(
  {
    id: 'cancao',
    n: 'Canções de Desbravador',
    dica: 'Uma Inspiração e um espaço de magia: escolha a canção e o círculo',
    quando: doNovoArquetipo('bardo', 'busca', 3)
  },
  {
    id: 'refrao',
    n: 'Refrão',
    dica: 'Ação bônus: o benefício da canção para você ou um aliado marcado a até 9 m, por 1 minuto',
    quando: doNovoArquetipo('bardo', 'busca', 6),
    recurso: 'Refrão de Desbravador'
  },
  {
    id: 'combinar',
    n: 'Combinar',
    dica: 'Ação bônus: outra canção no mesmo turno, com espaço de até o 5º círculo',
    quando: doNovoArquetipo('bardo', 'busca', 14)
  },
  {
    id: 'satirizar',
    n: 'Satirizar',
    dica: 'Ação: um alvo a até 9 m faz SAB ou fica irritado por 1 minuto, sem ações bônus',
    quando: doNovoArquetipo('bardo', 'comedia', 3),
    recurso: 'insp'
  },
  {
    id: 'facarir',
    n: 'Faça-os Rir',
    dica: 'Ação: inimigos a até 6 m fazem SAB ou ficam incapacitados. Nos turnos seguintes, a ação prolonga o riso sem gastar Inspiração',
    quando: doNovoArquetipo('bardo', 'comedia', 6)
  },
  {
    id: 'piadamortal',
    n: 'Contar',
    dica: 'Ação e uma Inspiração: SAB; com 50 PV ou menos, cai a 0 PV. Passar ainda causa 5d10 psíquico',
    quando: doNovoArquetipo('bardo', 'comedia', 14),
    recurso: 'A Piada Mortal'
  },
  {
    id: 'manipsorte',
    n: 'Rolar de novo',
    dica: 'Reação: você ou um aliado a até 9 m rola de novo o d20 e fica com o segundo resultado',
    quando: doNovoArquetipo('bardo', 'fortuna', 6),
    recurso: 'Manipular a Sorte'
  },
  {
    id: 'rodainfort',
    n: 'Girar',
    dica: 'Ação e uma Inspiração: um inimigo a até 18 m faz CAR ou sofre o azar que o dado mandar, por 1 minuto',
    quando: doNovoArquetipo('bardo', 'fortuna', 14),
    recurso: 'Roda do Infortúnio'
  },
  {
    id: 'subconsciente',
    n: 'Inspiração Subconsciente',
    dica: 'Reação: um alvo a até 9 m subtrai o dado da próxima salvaguarda',
    quando: doNovoArquetipo('bardo', 'quietude', 3),
    recurso: 'insp'
  },
  {
    id: 'imperceptivel',
    n: 'Testar',
    dica: 'Ao conjurar: Enganação contra a Percepção passiva de quem está em volta',
    quando: doNovoArquetipo('bardo', 'quietude', 6),
    recurso: 'Magia Imperceptível'
  },
  {
    id: 'vozalem',
    n: 'Conjurar',
    dica: 'Ação: Silêncio de 6 m de raio que anda com você, por 10 minutos',
    quando: doNovoArquetipo('bardo', 'quietude', 14),
    recurso: 'Voz Além do Som'
  },
  {
    id: 'lamuriante',
    n: 'Melodia Lamuriante',
    dica: 'Ação: um alvo a até 18 m fica sem ações bônus e reações, e subtrai o dado do próximo ataque',
    quando: doNovoArquetipo('bardo', 'pavor', 3),
    recurso: 'insp'
  },
  {
    id: 'assustadora',
    n: 'Canção Assustadora',
    dica: 'Ação: um alvo a até 18 m faz SAB menos o dado ou fica amedrontado por 1 minuto',
    quando: doNovoArquetipo('bardo', 'pavor', 6),
    recurso: 'insp'
  },
  {
    id: 'atormentadora',
    n: 'Música Atormentadora',
    dica: 'Ação bônus, ao conjurar em um só inimigo: ele subtrai o dado da próxima salvaguarda',
    quando: doNovoArquetipo('bardo', 'pavor', 14),
    recurso: 'insp'
  },
  {
    id: 'desmoralizar',
    n: 'Desmoralizar',
    dica: 'Ação, depois de passar contra o medo: ele tem desvantagem para atacar você, e você tem vantagem contra ele',
    quando: doNovoArquetipo('bardo', 'virtuosismo', 3)
  },
  {
    id: 'acordedistr',
    n: 'Acorde Distrativo',
    dica: 'Reação, quando alguém a até 18 m conjura: SAB menos o dado ou perde a magia e o espaço',
    quando: doNovoArquetipo('bardo', 'virtuosismo', 6),
    recurso: 'insp'
  },
  {
    id: 'revelacao',
    n: 'Tocar',
    dica: 'Ação: sentido sísmico de 18 m; ação bônus a cada turno para manter, até 1 minuto',
    quando: doNovoArquetipo('bardo', 'virtuosismo', 14),
    recurso: 'Música de Revelação'
  }
);

/* exported fontesDoBardoDosArquetipos */
