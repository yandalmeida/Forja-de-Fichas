/* ================= PODERES QUE AINDA SE RESOLVIAM À MÃO =================
   Contas e botões; o que cada botão faz está em mod/ficha/259, pelo mesmo id.
   Na ficha: contaCinzenta e magiaNaArma guardam uma magia já paga, { nome, lv }; formaAlterada é a opção escolhida em Alterar-se. */

/* ---- Alterar-se: as três formas ---- */
const ALTERAR_SE = 'Alterar-se';
const FORMAS_DE_ALTERAR = { agua: 'Adaptação aquática', aparencia: 'Mudar de aparência', armas: 'Armas naturais' };
const temAlteracaoMaravilhosa = oficial('mago', 'au24_transmutador24', 3);
/* '' se não está concentrado em Alterar-se */
const formaAlteradaDe = ficha => (ficha.conc === ALTERAR_SE && ficha.formaAlterada) || '';
/* 2024: ataque e dano com o atributo de conjuração. 2014: FOR, arma mágica com + 1. Alteração Maravilhosa: 2d6 */
function armasDaFormaAlterada(ficha) {
  if (formaAlteradaDe(ficha) !== FORMAS_DE_ALTERAR.armas) return [];
  const de2014 = ficha.sis === '2014';
  const maravilhosa = temAlteracaoMaravilhosa(ficha);
  const magia = (ficha.magias || []).find(({ nome }) => nome === ALTERAR_SE) || {};
  const attr = de2014 ? 'for' : contaDaMagia(ficha, calcula(ficha), magia).ab;
  return [{ nome: FORMAS_DE_ALTERAR.armas + (maravilhosa ? ' (2d6)' : ''), dado: maravilhosa ? '2d6' : '1d6', tipo: 'cortante', attr, bonus: de2014 ? 1 : 0 }];
}
/* Alteração Maravilhosa: aparência mudada dá vantagem em Enganação (fontesFx, 10-nucleo/050) */
const fontesDaFormaAlterada = ficha =>
  formaAlteradaDe(ficha) === FORMAS_DE_ALTERAR.aparencia && temAlteracaoMaravilhosa(ficha) ? [['Alteração Maravilhosa', { skv: { enga: 1 } }]] : [];
/* ... e armas naturais, vantagem para manter a concentração (conjuradorDeGuerra, 160) */
const formaFirmaConcentracao = ficha => formaAlteradaDe(ficha) === FORMAS_DE_ALTERAR.armas && temAlteracaoMaravilhosa(ficha);

/* ---- magia guardada na arma, solta no próximo acerto ---- */
const GUARDAM_NA_ARMA = [
  { n: 'Canalização Diabólica', quando: oficial('cacador', 'bh_almaprofana', 11), classe: 'bruxo' },
  { n: 'Encantar Lâmina', quando: oficial('ninja', 'nj_shinobi', 20), alvoUnico: true, vantagem: true },
  { n: 'Magia Concentrada', quando: oficial('espadachim', 'ee2_conjurador', 10) }
];
const poderQueGuardaNaArma = ficha => GUARDAM_NA_ARMA.find(({ quando }) => quando(ficha));
const nomeDaMagiaGuardada = ({ nome, lv }) => nome + (lv ? ' (' + lv + 'º)' : '');

ACOES_DOS_LIVROS.push(
  {
    id: 'mudaforma',
    n: 'Mudar a forma',
    dica: 'Ação: troca a opção de Alterar-se por outra, enquanto a magia dura',
    rotulo: ficha => 'Alterar-se: ' + (formaAlteradaDe(ficha) || 'escolher a forma').toLowerCase(),
    quando: ficha => ficha.conc === ALTERAR_SE
  },
  {
    id: 'nadorapido',
    n: 'Disparada na água',
    dica: 'Ação bônus, só dentro da água: Disparada',
    quando: ficha => formaAlteradaDe(ficha) === FORMAS_DE_ALTERAR.agua && temAlteracaoMaravilhosa(ficha)
  },
  {
    id: 'suspensao',
    n: 'Prender uma magia',
    dica: 'Conjura uma magia com espaço de até 4º círculo e a prende numa conta por 1 hora; soltar depois gasta uma ação',
    quando: ficha => oficial('mago', 'egw_cronurgia', 10)(ficha) && !ficha.contaCinzenta,
    recurso: 'Suspensão Arcana'
  },
  {
    id: 'soltaconta',
    n: 'Soltar a conta',
    dica: 'Ação: a magia presa na conta acontece agora, sem gastar espaço. Marque antes os alvos',
    rotulo: ficha => 'Soltar a conta: ' + nomeDaMagiaGuardada(ficha.contaCinzenta),
    quando: ficha => !!ficha.contaCinzenta
  },
  {
    id: 'perdeconta',
    n: 'A conta foi destruída',
    dica: 'A conta (CA 15, 1 PV) foi destruída ou a hora acabou: a magia se perde',
    quando: ficha => !!ficha.contaCinzenta
  },
  {
    id: 'guardanaarma',
    n: 'Guardar magia na arma',
    dica: 'Paga a magia agora; ela acontece sozinha no próximo acerto com arma',
    rotulo: ficha => poderQueGuardaNaArma(ficha).n + ': guardar uma magia',
    quando: ficha => !!poderQueGuardaNaArma(ficha) && !ficha.magiaNaArma
  },
  {
    id: 'largadaarma',
    n: 'Desfazer a magia da arma',
    dica: 'A magia guardada se perde. Ela já sai sozinha no próximo acerto com arma',
    rotulo: ficha => 'Na arma: ' + nomeDaMagiaGuardada(ficha.magiaNaArma) + ' · desfazer',
    quando: ficha => !!ficha.magiaNaArma
  },
  {
    id: 'tipodaarma',
    n: 'Tipo da magia na arma',
    dica: 'A opção da magia guardada: o tipo de dano, por exemplo',
    rotulo: ficha => 'Magia na arma: ' + ficha.magiaNaArma.tipo.toLowerCase(),
    quando: ficha => !!(ficha.magiaNaArma || {}).tipo
  },
  {
    id: 'lamfantasma',
    n: 'Lâmina Fantasma',
    dica: 'Ação: um ataque com a Lâmina Mental contra o alvo marcado, com a CA dele valendo 10',
    quando: oficial('mistico', 'mi_lamina', 14)
  },
  {
    id: 'atenuacao',
    n: 'Atenuação Elementar',
    dica: 'Ligada, a próxima disciplina de ácido, frio, fogo, elétrico ou trovejante gasta 1 ponto psi a mais e ignora a resistência',
    rotulo: ficha => 'Atenuação Elementar: ' + (ficha.atenuacao ? 'ligada' : 'desligada'),
    quando: oficial('mistico', 'mi_wujen', 3)
  },
  {
    id: 'frenesibebado',
    n: 'Frenesi Embriagado',
    dica: 'Depois da Defesa Paciente: anda de novo o seu deslocamento e ataca, desarmado, cada inimigo a até 1,5 m. Use outra vez a cada parada',
    quando: oficial('monge', 'ww24_cervejas', 17)
  }
);
/* exported armasDaFormaAlterada, fontesDaFormaAlterada, formaFirmaConcentracao */
