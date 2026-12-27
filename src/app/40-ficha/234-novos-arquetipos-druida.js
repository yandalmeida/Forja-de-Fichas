/* ================= NOVOS ARQUÉTIPOS: DRUIDA =================
   Contas e botões dos seis círculos, conferidos no livro. O que cada botão faz está em mod/ficha/234, pelo mesmo id. */
const doCirculo = (chave, nivel) => doNovoArquetipo('druida', chave, nivel);
/* Aspecto de Árvore (Verdejante, 2º): +1 na CA (fontesFx, 10-nucleo/050) */
const fontesDosCirculos = ficha => (doCirculo('verdejante', 2)(ficha) ? [['Aspecto de Árvore', { ca: 1 }]] : []);
/* Drenar Energia (Infestação, 6º): devolve espaços de magia (recargaDe, 10-nucleo/080) */
const drenarEnergia = (ficha, recurso) =>
  recurso.n === 'Drenar Energia' && doCirculo('infestacao', 6)(ficha) ? { orc: Math.floor(nivelNaClasse(ficha, 'druida') / 2), max: 5 } : null;

ACOES_DOS_LIVROS.push(
  {
    id: 'auraantinat',
    n: 'Aura Antinatural',
    dica: 'Quem chegou a até 6 m pela primeira vez faz SAB ou tem desvantagem em testes e salvaguardas; feras e plantas se afastam',
    quando: doCirculo('infestacao', 10)
  },
  {
    id: 'corromper',
    n: 'Corromper',
    dica: 'Ação: oito galhos, quatro espetos ou duas vinhas infectadas; o mestre põe as fichas no mapa',
    quando: doCirculo('infestacao', 14),
    recurso: 'Corromper a Natureza'
  },
  {
    id: 'explodeinfectado',
    n: 'Explodir infectado',
    dica: 'Um infectado caiu a 0 PV: esfera de 3 m, DES CD 15 ou 1d8 necrótico por Dado de Vida dele',
    quando: doCirculo('infestacao', 14),
    numero: 'Quantos Dados de Vida o infectado tem?'
  },
  {
    id: 'ervascurativas',
    n: 'Ervas Curativas',
    dica: 'No fim de um descanso curto: até SAB aliados marcados (ou você) recuperam 1d8 + SAB PV; gasta uso do kit de herbalismo',
    quando: doCirculo('vida', 2)
  },
  {
    id: 'ritualfartura',
    n: 'Fazer o ritual',
    dica: '1 hora: por 24 horas, vantagem em Sobrevivência para achar comida e água, e o dobro delas',
    quando: doCirculo('vida', 6),
    recurso: 'Ritual de Fartura'
  },
  {
    id: 'celebracaovida',
    n: 'Celebrar',
    dica: 'Festa de 8 horas: descanso longo e, por 24 horas, vantagem em testes e salvaguardas de CON e 1 PV por minuto',
    quando: doCirculo('vida', 14),
    recurso: 'Celebração da Vida'
  },
  {
    id: 'encruzilhada',
    n: 'Procurar',
    dica: 'Ritual de 10 minutos: acha passagens para o Plano das Fadas num raio de 10 km',
    quando: doCirculo('fadas', 10),
    recurso: 'Encontrar Encruzilhada'
  },
  {
    id: 'criaturafaeria',
    n: 'Assumir a forma',
    dica: '1 hora: vantagem em salvaguardas contra magia, passo entre árvores e Invisibilidade com a ação bônus',
    quando: doCirculo('fadas', 14),
    recurso: 'Criatura de Faéria'
  },
  {
    id: 'passoarvore',
    n: 'Passo entre árvores',
    dica: 'Na forma feérica, uma vez por turno: gasta 3 m, entra numa árvore viva e sai de outra a até 18 m',
    quando: doCirculo('fadas', 14)
  },
  {
    id: 'invisfaeria',
    n: 'Invisibilidade feérica',
    dica: 'Na forma feérica, em floresta: ação bônus e concentração, Invisibilidade sem gastar espaço',
    quando: doCirculo('fadas', 14)
  },
  {
    id: 'chamadoselv',
    n: 'Chamar',
    dica: 'Ação: uma fera (no 8º, também fada, elemental ou planta) de ND até um terço do nível chega em 1d4 rodadas',
    quando: doCirculo('feras', 2),
    recurso: 'Chamado Selvagem'
  },
  {
    id: 'vinculoselv',
    n: 'Vínculo Selvagem',
    dica: 'Ação bônus: a criatura marcada, sob o seu comando, tem vantagem no próximo ataque',
    quando: doCirculo('feras', 6)
  },
  {
    id: 'fortaleceinv',
    n: 'Fortalecer Invocações',
    dica: 'As criaturas marcadas, que você conjurou, ganham resistência física não mágica (as do Chamado e do Ancião já vêm com ela)',
    quando: doCirculo('feras', 10)
  },
  {
    id: 'convocanciao',
    n: 'Convocar',
    dica: 'Ritual de 1 hora e concentração: fera, fada, elemental ou planta de ND até metade do nível; feras iguais podem somar esse ND',
    quando: doCirculo('feras', 14),
    recurso: 'Convocar Ancião'
  },
  {
    id: 'atalhoplanar',
    n: 'Fazer o ritual',
    dica: '1 hora e um espaço de 3º círculo: Arcanismo CD 15 para achar o portal mais próximo',
    quando: doCirculo('mundos', 6),
    recurso: 'Atalho Planar'
  },
  {
    id: 'protetormundos',
    n: 'Viajar ao plano em perigo',
    dica: 'Ritual de 1 minuto e um espaço de 7º círculo: você e os aliados a até 9 m vão ao plano em desequilíbrio',
    quando: doCirculo('mundos', 14)
  },
  {
    id: 'aliadoplanta',
    n: 'Aliado Planta',
    dica: 'Escolha a planta: ela entra no mapa com a sua proficiência somada e fica até morrer ou ser trocada',
    quando: doCirculo('verdejante', 2)
  },
  {
    id: 'virente',
    n: 'Semear',
    dica: 'Ação: 1d4 árvores frutíferas brotam a até 9 m, cada uma com comida para quatro criaturas',
    quando: doCirculo('verdejante', 10),
    recurso: 'Crescimento Virente'
  },
  {
    id: 'senhorverde',
    n: 'Animar árvore',
    dica: 'Ação e concentração, 1 hora: uma árvore a até 18 m vira um ent sob o seu comando (duas no 20º)',
    quando: doCirculo('verdejante', 14),
    recurso: 'Chamado do Senhor Verdejante'
  }
);

/* exported fontesDosCirculos, drenarEnergia */
