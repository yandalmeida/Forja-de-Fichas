/* ================= NOVOS ARQUÉTIPOS: CLÉRIGO =================
   Contas e botões dos seis domínios, conferidos no livro. O que cada botão faz está em mod/ficha/233, pelo mesmo id.
   Golpe Divino e Conjuração Poderosa continuam em 40-ficha/208 e mod/ficha/208; o Sopro Defletor é uma regra de 20-mesa/091. */
const doDominio = (chave, nivel) => doNovoArquetipo('clerigo', chave, nivel);
/* Golpe Divino (8º): o tipo de cada domínio; no Ar, elétrico ou trovejante */
const tipoDoGolpeDivino = ficha =>
  ({ na_agua: 'frio', na_terra: 'ácido', na_ar: ficha.golpeDoAr === 'trovejante' ? 'trovejante' : 'elétrico' })[chaveComLivro(ficha, 'clerigo')];
/* a pedra fica entre os ataques enquanto estiver encantada (armasDosLivros, 40-ficha/208) */
const temPedraEncantada = ficha => !!((ficha || {}).dmgX || {}).pedraencantada && doDominio('terra', 1)(ficha);

ACOES_DOS_LIVROS.push(
  {
    id: 'lancagelo',
    n: 'Arremessar',
    dica: 'Ação bônus: ataque mágico num alvo a até 9 m, 1d6 + SAB perfurante e 1d6 de frio',
    quando: doDominio('agua', 1),
    recurso: 'Lança de Gelo'
  },
  {
    id: 'bolhaprot',
    n: 'Bolha Protetora',
    dica: 'Ação: você ou um aliado marcado a até 18 m ganha resistências por 1 minuto, com metade do deslocamento',
    quando: doDominio('agua', 2),
    recurso: 'canal_c'
  },
  {
    id: 'chuvaacida',
    n: 'Invocar nuvem',
    dica: 'Ação e concentração: 9 m de raio, a até 45 m; DES ou 3d8 de ácido, metade se passar',
    quando: doDominio('agua', 17),
    recurso: 'Chuva Ácida'
  },
  {
    id: 'criacaomenor',
    n: 'Criar objeto',
    dica: 'Ação: um objeto simples não mágico de até 5 kg, por 10 minutos',
    quando: doDominio('criacao', 1),
    recurso: 'Criação Menor'
  },
  {
    id: 'desconstruir',
    n: 'Desconstruir',
    dica: 'Ação: separa um objeto não mágico de até 3 metros cúbicos e 50 kg em matéria-prima',
    quando: doDominio('criacao', 2),
    recurso: 'canal_c'
  },
  {
    id: 'criaconstructo',
    n: 'Criar Constructo',
    dica: 'Ação: um constructo de ND até um terço do nível de clérigo, por 1 minuto; o mestre põe a ficha dele no mapa',
    quando: doDominio('criacao', 6),
    recurso: 'canal_c'
  },
  {
    id: 'corpoadamante',
    n: 'Transformar',
    dica: 'Ação, 1 hora: resistência física não mágica, críticos viram acertos comuns e CA mínima 23',
    quando: doDominio('criacao', 17),
    recurso: 'Corpo de Adamante'
  },
  {
    id: 'surtopsiq',
    n: 'Lançar',
    dica: 'Ação: ataque mágico a até 18 m, 2d6 psíquico; se ficar abaixo da metade dos PV, INT ou atordoado',
    quando: doDominio('mente', 1),
    recurso: 'Surto Psíquico'
  },
  {
    id: 'controlemental',
    n: 'Controle Mental',
    dica: 'Ação: ataque mágico corpo a corpo; se acertar, SAB ou fica sob o seu controle até o fim do próximo turno dele',
    quando: doDominio('mente', 2),
    recurso: 'canal_c'
  },
  {
    id: 'ordemmental',
    n: 'Dar a ordem',
    dica: 'Reação, no começo do turno de quem você controla: atacar, conjurar, correr ou entregar',
    quando: doDominio('mente', 2)
  },
  {
    id: 'deflexaomental',
    n: 'Deflexão Mental',
    dica: 'Reação, ao passar numa salvaguarda de INT ou SAB: o efeito volta para quem o usou',
    quando: doDominio('mente', 6),
    recurso: 'canal_c'
  },
  {
    id: 'mentecorpo',
    n: 'Mente sobre Corpo',
    dica: 'Reação: rola SAB no lugar de uma salvaguarda de FOR, DES ou CON',
    quando: doDominio('mente', 17)
  },
  {
    id: 'pedraencantada',
    n: 'Encantar',
    dica: 'Ação bônus, 1 minuto: a pedra entra nos seus ataques, com 1d10 de concussão mágica',
    quando: ficha => doDominio('terra', 1)(ficha) && !temPedraEncantada(ficha),
    recurso: 'Pedra Encantada'
  },
  {
    id: 'soltapedra',
    n: 'Largar a Pedra Encantada',
    dica: 'O minuto acabou: tira a pedra dos seus ataques',
    quando: temPedraEncantada
  },
  {
    id: 'abracoterra',
    n: 'Abraço da Terra',
    dica: 'Ação: um alvo no chão a até 18 m faz FOR ou fica agarrado por 1 minuto; no 6º, sofre 2d8 + SAB no fim de cada turno',
    quando: doDominio('terra', 2),
    recurso: 'canal_c'
  },
  {
    id: 'golpedoar',
    n: 'Tipo do Golpe Divino',
    dica: 'Troca o dano extra entre elétrico e trovejante',
    rotulo: ficha => 'Golpe Divino: ' + (ficha.golpeDoAr === 'trovejante' ? 'trovejante' : 'elétrico'),
    quando: ficha => ficha.sis === '2014' && doDominio('ar', 8)(ficha)
  },
  {
    id: 'surtotemporal',
    n: 'Acelerar',
    dica: 'Reação no começo do turno: a ação bônus do alvo (ou a sua) também serve para truque, ataque, Desengajar ou Esquivar',
    quando: doDominio('tempo', 1),
    recurso: 'Surto Temporal'
  },
  {
    id: 'acelsubita',
    n: 'Aceleração Súbita',
    dica: 'Ação bônus: mais uma ação neste turno; não dá para conjurar duas magias',
    quando: doDominio('tempo', 2),
    recurso: 'canal_c'
  },
  {
    id: 'vortice',
    n: 'Vórtice Temporal',
    dica: 'Ação: um alvo a até 18 m faz SAB ou fica no vórtice por 1 minuto',
    quando: doDominio('tempo', 6),
    recurso: 'canal_c'
  },
  {
    id: 'puxavortice',
    n: 'Puxar de volta',
    dica: 'Reação, quando alguém no seu vórtice se moveu: ele volta para onde começou o turno',
    quando: doDominio('tempo', 6)
  },
  {
    id: 'voltatempo',
    n: 'Refazer o turno',
    dica: 'Reação no fim do seu turno: tudo volta ao começo dele. O mestre desfaz o que mudou',
    quando: doDominio('tempo', 17),
    recurso: 'Voltar no Tempo'
  }
);

/* exported tipoDoGolpeDivino, temPedraEncantada */
