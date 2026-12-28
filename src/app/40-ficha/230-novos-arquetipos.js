/* ================= NOVOS ARQUÉTIPOS (Biblioteca Élfica) =================
   Contas, botões e danos das subclasses, conferidos no livro. O que cada botão faz está em mod/ficha/230, pelo mesmo id.
   O que já existia deste livro continua em 40-ficha/208, 216 e 229. */
const doNovoArquetipo = (classe, chave, nivel) => ficha => ehDoLivro(ficha, classe, 'na_' + chave, nivel);
const estaNaFuria = ficha => !!((ficha || {}).dmgX || {}).furia;

/* perícias que a subclasse treina: [classe, subclasse, nível, perícias] (periciasNaConta, 10-nucleo/055) */
const PERICIAS_DOS_ARQUETIPOS = [
  ['guerreiro', 'atirador', 7, ['acro']],
  ['ladino', 'face', 3, ['inti']],
  ['ladino', 'mimetizador', 3, ['enga', 'intu']],
  ['mago', 'arquearia', 2, ['perc']],
  ['mago', 'demonologia', 2, ['pers', 'enga']],
  ['mago', 'planar', 2, ['arca']],
  ['mago', 'teurgia', 2, ['reli']],
  ['patrulheiro', 'urbano', 3, ['pers']]
];
const periciaDoArquetipo = (ficha, pericia) =>
  PERICIAS_DOS_ARQUETIPOS.some(([classe, chave, nivel, pericias]) => pericias.includes(pericia) && doNovoArquetipo(classe, chave, nivel)(ficha));

/* ---- Bárbaro ---- */
/* Guerreiro Urso: a forma dura a fúria (mod/ficha/208, FORMA_DE_URSO) */
const naFormaDeUrso = ficha => estaNaFuria(ficha) && doNovoArquetipo('barbaro', 'urso', 3)(ficha);
/* FOR 19, 21 no 9º e 23 no 16º, se não for maior (fontesFx, 10-nucleo/050) */
function fontesDosArquetipos(ficha) {
  // Ligação com a Terra Natal (Protetor Tribal, 6º), ligada pelo botão
  if ((ficha.dmgX || {}).terranatal && doNovoArquetipo('barbaro', 'protetor', 6)(ficha)) return [['Terra Natal', { skv: { atle: 1, furt: 1, sobr: 1 } }]];
  if (!naFormaDeUrso(ficha)) return [];
  const nivel = nivelNaClasse(ficha, 'barbaro');
  return [['Forma de Urso', { set: { for: nivel >= 16 ? 23 : nivel >= 9 ? 21 : 19 } }]];
}
/* mordida e garras no nível de agora (armasDosLivros, 40-ficha/208) */
function armasDoUrso(ficha) {
  if (!naFormaDeUrso(ficha)) return [];
  const nivel = nivelNaClasse(ficha, 'barbaro');
  return [
    ['Mordida de urso', nivel >= 11 ? '2d8' : '1d8', 'perfurante'],
    ['Garras de urso', nivel >= 5 && nivel < 11 ? '2d4' : '2d6', 'cortante']
  ];
}
function danosDosArquetipos({ ficha }, add) {
  if (naFormaDeUrso(ficha) && nivelNaClasse(ficha, 'barbaro') >= 11)
    add({ id: 'ursoarma', n: 'Urso Grande', e: '1d6', q: 'só nos ataques com arma empunhada, na forma de urso' });
}
FONTES_DE_DANO_EXTRA.push(danosDosArquetipos);

/* Furioso Imortal: o 1º nível de exaustão não conta (exaustaoDe, 20-mesa/050) e só cinco falhas matam */
const exaustaoQueNaoConta = ficha => (ficha && doNovoArquetipo('barbaro', 'imortal', 6)(ficha) ? 1 : 0);
const falhasQueMatam = ficha => (ficha && doNovoArquetipo('barbaro', 'imortal', 14)(ficha) ? 5 : 3);

/* Raivoso Elemental: Trilha Primordial (6º), em metros (movimentoDoQueEstaLigado, 40-ficha/229) */
const trilhaPrimordial = ficha => (doNovoArquetipo('barbaro', 'elemental', 6)(ficha) ? { agua: ['nado', 6], terra: ['escal', 6] }[ficha.elemFuria] : null);

ACOES_DOS_LIVROS.push(
  {
    id: 'ritualmist',
    n: 'Ritual de Misticismo',
    dica: '10 minutos e um espaço de magia: visão no escuro de 18 m e vantagem em testes de SAB por 1 hora por círculo',
    quando: doNovoArquetipo('barbaro', 'runico', 6)
  },
  {
    id: 'percepcega',
    n: 'Percepção às Cegas',
    dica: 'Com o Ritual de Misticismo ativo, ação bônus: percepção às cegas de 9 m até o começo do seu próximo turno',
    quando: doNovoArquetipo('barbaro', 'runico', 6)
  },
  {
    id: 'cicatrizrit',
    n: 'Cicatriz Ritualística',
    dica: 'Ao conjurar a magia de uma cicatriz preparada: o benefício escolhido no ritual, conforme o círculo',
    quando: doNovoArquetipo('barbaro', 'runico', 14)
  },
  {
    id: 'supersticioso',
    n: 'Supersticioso Revoltado',
    dica: 'Reação, quando o inimigo marcado conjura a até 9 m: faz SAB ou perde a magia e o espaço',
    quando: doNovoArquetipo('barbaro', 'desistente', 10)
  },
  {
    id: 'furiaabsorve',
    n: 'Fúria Absorvente',
    dica: 'Reação ao passar numa salvaguarda contra magia, em fúria: soma o círculo ao ataque e ao dano corpo a corpo',
    quando: ficha => estaNaFuria(ficha) && doNovoArquetipo('barbaro', 'desistente', 14)(ficha),
    numero: 'Círculo da magia (truque conta como 1)'
  },
  {
    id: 'terranatal',
    n: 'Terra Natal',
    dica: 'Liga ou desliga: você está no terreno da sua tribo. Vantagem em salvaguardas de FOR e DES, e em Atletismo, Furtividade e Sobrevivência',
    rotulo: ficha => 'Terra Natal: ' + ((ficha.dmgX || {}).terranatal ? 'sim' : 'não'),
    quando: doNovoArquetipo('barbaro', 'protetor', 6)
  },
  {
    id: 'defensortribo',
    n: 'Defensor da Tribo',
    dica: 'Reação: um aliado marcado caiu ou ficou paralisado. Você corre até ele, e ninguém pode atacá-lo enquanto você estiver ali',
    quando: doNovoArquetipo('barbaro', 'protetor', 10)
  }
);

/* exported periciaDoArquetipo, fontesDosArquetipos, armasDoUrso, exaustaoQueNaoConta, falhasQueMatam, trilhaPrimordial */
