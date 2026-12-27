/* ================= NOVOS ARQUÉTIPOS: LADINO =================
   Contas e botões dos seis arquétipos, conferidos no livro. O que cada botão faz está em mod/ficha/237, pelo mesmo id. */
const doLadino = (chave, nivel) => doNovoArquetipo('ladino', chave, nivel);

/* fontesFx (10-nucleo/050). ficha.naSombra: 'sombra' ou 'luz', escolhido no botão da Camuflagem Sombria */
function fontesDosLadinos(ficha) {
  const fontes = [];
  if (doLadino('tesouros', 9)(ficha)) fontes.push(['Evitar o Perigo', { escal: 6 }]);
  if (doLadino('sombras', 3)(ficha) && ficha.naSombra === 'sombra') fontes.push(['Camuflagem Sombria', { skv: { furt: 1 } }]);
  if (doLadino('face', 3)(ficha)) fontes.push(['Presença Intimidante', { skv: { inti: 1 } }]);
  return fontes;
}

/* Técnica da Lâmina Furtiva (17º): Prestidigitação no lugar da CA; se o golpe errar, revida (reacaoFicha, 20-mesa/080) */
function reacoesDosLadinos(ficha, contas, ataque) {
  if (!ataque || ataque.c === false || ataque.n === 20 || !efeitoNoTokenDaFicha(ficha, 'Técnica da Lâmina Furtiva')) return [];
  let escapou = false;
  const troca = valor => {
    const dado = sorteiaFace(20);
    const total = dado + contas.sk.pres;
    escapou = total > ataque.t;
    const texto = 'Prestidigitação d20[' + dado + '] ' + comSinal(contas.sk.pres) + ' = ' + total + ' contra ' + ataque.t;
    return { v: escapou ? 0 : valor, tx: texto + (escapou ? ': o ataque errou' : ': ainda acerta') };
  };
  const apos = () => escapou && window.revideDaLaminaFurtiva(ataque.s);
  return [{ n: 'Técnica da Lâmina Furtiva', d: 'a sua CA vira um teste de Prestidigitação; se ele errar, você revida', fx: troca, ac: 1, apos }];
}

ACOES_DOS_LIVROS.push(
  {
    id: 'invasor',
    n: 'Procurar ou desarmar',
    dica: 'Rola com vantagem: achar armadilhas (Investigação) ou abrir e desarmar (ferramentas de ladrão)',
    quando: doLadino('tesouros', 3)
  },
  {
    id: 'fugasobre',
    n: 'Atravessar a barreira',
    dica: 'Ação: escolha no mapa o ponto do outro lado de uma parede de até 1,5 m, não mágica',
    quando: doLadino('tesouros', 17)
  },
  {
    id: 'camuflasombra',
    n: 'Camuflagem Sombria',
    dica: 'Diga onde você está: na sombra, vantagem em Furtividade e desvantagem para quem ataca você',
    rotulo: ficha => 'Onde estou: ' + ({ sombra: 'nas sombras', luz: 'luz plena' }[ficha.naSombra] || 'escolher'),
    quando: doLadino('sombras', 3)
  },
  {
    id: 'projecaosombra',
    n: 'Projeção Sombria',
    dica: 'Escondido nas sombras, ação: um ataque corpo a corpo que sai de outra sombra, a até 15 m, sem revelar você',
    quando: doLadino('sombras', 9)
  },
  {
    id: 'viagemumbral',
    n: 'Entrar na Umbra',
    dica: 'Ação: some para o Plano das Sombras até o começo do seu próximo turno, com o dobro do deslocamento',
    quando: doLadino('sombras', 13),
    recurso: 'Viagem Umbral'
  },
  {
    id: 'umbralgratis',
    n: 'Viagem Umbral na forma',
    dica: 'Em Forma de Sombra, uma vez por rodada: o mesmo, sem gastar uso',
    quando: ficha => doLadino('sombras', 17)(ficha) && !!efeitoNoTokenDaFicha(ficha, 'Forma de Sombra')
  },
  {
    id: 'formasombra',
    n: 'Assumir a forma',
    dica: 'Ação, 1 minuto: resistência física não mágica; vantagem para atacar nas sombras, desvantagem na luz plena',
    quando: doLadino('sombras', 17),
    recurso: 'Forma de Sombra'
  },
  {
    id: 'intimidou',
    n: 'Intimidei',
    dica: 'Depois de vencer em Intimidação: o marcado fica amedrontado até o começo do seu próximo turno',
    quando: doLadino('face', 3)
  },
  {
    id: 'apavora',
    n: 'Ataque Apavorante',
    dica: 'Ao acertar corpo a corpo quem não via você: SAB ou amedrontado por 1 minuto',
    quando: doLadino('face', 3)
  },
  {
    id: 'pesadelofurt',
    n: 'Pesadelo Furtivo',
    dica: 'Ação bônus: Furtividade CD 15 para sumir da visão do marcado, que está amedrontado por você',
    quando: doLadino('face', 9)
  },
  {
    id: 'invertemedo',
    n: 'Devolver o medo',
    dica: 'Reação, ao passar numa salvaguarda contra medo: quem tentou faz SAB ou fica amedrontado',
    quando: doLadino('face', 13)
  },
  {
    id: 'pavoratorm',
    n: 'Pavor Atormentador',
    dica: 'Reação: o marcado terminou o turno amedrontado por você e sofre 4d10 psíquico',
    quando: doLadino('face', 17)
  },
  {
    id: 'maoinvisivel',
    n: 'Mão Invisível',
    dica: 'Ação, contra quem está surpreso: um ataque com arma leve perfurante que ele só percebe depois',
    quando: doLadino('invisivel', 3)
  },
  {
    id: 'laminaveloz',
    n: 'Sacar e atacar',
    dica: 'Ação bônus: um ataque com arma leve perfurante, com vantagem e Ataque Furtivo a mais',
    quando: doLadino('invisivel', 3),
    recurso: 'Lâmina Veloz'
  },
  {
    id: 'somenamultidao',
    n: 'Sumir',
    dica: 'Ação bônus, atrás de um aliado ou barreira maior que você: invisível por até 1 minuto',
    quando: doLadino('invisivel', 13),
    recurso: 'Desaparecer na Multidão'
  },
  {
    id: 'laminafurtiva',
    n: 'Ativar a técnica',
    dica: 'Ação bônus, 1 minuto: a reação troca a CA por Prestidigitação e revida se o golpe errar',
    quando: doLadino('invisivel', 17),
    recurso: 'Técnica da Lâmina Furtiva'
  },
  {
    id: 'furtovida',
    n: 'Drenar',
    dica: 'Num acerto que valeria Ataque Furtivo, recuse o dano extra dele: CON ou necrótico, e você se cura',
    quando: doLadino('larapio', 3),
    recurso: 'Furto de Vida'
  },
  {
    id: 'sentevida',
    n: 'Sentir Vida',
    dica: 'Ação, Percepção CD 15: conta as criaturas vivas a até 18 m; com uma marcada, diz se está abaixo da metade dos PV',
    quando: doLadino('larapio', 9)
  },
  {
    id: 'drenamistica',
    n: 'Drenar o espaço',
    dica: 'Num acerto que valeria Ataque Furtivo, recuse o dano extra dele: CAR ou perde o espaço mais alto, até o 5º',
    quando: doLadino('larapio', 13),
    recurso: 'Drenar Energia Mística'
  },
  {
    id: 'armadrenada',
    n: 'Arma com a energia drenada',
    dica: 'O alvo perdeu o espaço: por 1 minuto, a arma conta como mágica e soma o círculo ao dano',
    quando: doLadino('larapio', 13),
    numero: 'Círculo do espaço que ele perdeu (1 a 5)'
  },
  {
    id: 'usurpaalma',
    n: 'Usurpar a Alma',
    dica: 'Ao acertar um Ataque Furtivo corpo a corpo em quem está com menos de 40 PV: CON ou morre',
    quando: doLadino('larapio', 17)
  },
  {
    id: 'copiahab',
    n: 'Copiar',
    dica: 'Marque a criatura (ND até metade do seu nível) e escolha a habilidade: Intuição CD 10',
    quando: doLadino('mimetizador', 3),
    recurso: 'Copiar Habilidade'
  },
  {
    id: 'simulaavanc',
    n: 'Simular',
    dica: 'O mesmo com habilidade de uso limitado: Intuição CD 15, para usar uma vez em 1 hora',
    quando: doLadino('mimetizador', 9),
    recurso: 'Simulação Avançada'
  },
  {
    id: 'simulamagia',
    n: 'Copiar magia',
    dica: 'Ao ver a magia ser conjurada: Intuição CD 15 + círculo, para conjurá-la uma vez em 1 hora',
    quando: doLadino('mimetizador', 13),
    recurso: 'Simular Conjuração',
    numero: 'Círculo da magia'
  },
  {
    id: 'usurpacarac',
    n: 'Usurpar',
    dica: 'Ação e um toque: com a Intuição certa, o marcado faz CAR ou fica 1 hora sem a habilidade escolhida',
    quando: doLadino('mimetizador', 17),
    recurso: 'Usurpar Característica'
  }
);

/* exported fontesDosLadinos, reacoesDosLadinos */
