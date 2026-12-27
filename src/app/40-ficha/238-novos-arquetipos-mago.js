/* ================= NOVOS ARQUÉTIPOS: MAGO =================
   Contas e botões das seis tradições, conferidas no livro. O que cada botão faz está em mod/ficha/238, pelo mesmo id. */
const doMago = (chave, nivel) => doNovoArquetipo('mago', chave, nivel);
const nivelDeMago = ficha => nivelNaClasse(ficha, 'mago');
const ehArco = arma => /^arco/i.test(armaBase(arma) || arma.nome || '');

/* armas e armaduras que a tradição treina (treinoDe, 10-nucleo/080), nas duas edições */
['2014', '2024'].forEach(edicao => {
  const prefixo = edicao === '2014' ? 'na14_' : 'na_';
  TREINO[edicao].sub.mago = {
    ...(TREINO[edicao].sub.mago || {}),
    [prefixo + 'arquearia']: ['Arco curto,Arco longo', ''],
    [prefixo + 'teurgia']: ['', 'l']
  };
});

/* ---- Arquearia Arcana ---- */
/* com um espaço de 4º ou mais livre, no 7º: flecha de energia, mágica e sem munição (rolagem e munição, mod/ficha/900) */
const flechaDeEnergia = (ficha, contas, arma) => ehArco(arma) && doMago('arquearia', 7)(ficha) && espacosLivres(ficha, contas).some(espaco => +espaco >= 4);
const tiroEhMagico = (ficha, contas, arma) => ehArco(arma) && (!!efeitoNoTokenDaFicha(ficha, 'Tiro Arcano') || flechaDeEnergia(ficha, contas, arma));
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  const tiro = efeitoNoTokenDaFicha(ficha, 'Tiro Arcano');
  if (tiro) add({ id: 'tiroarcanomago', n: 'Tiro Arcano', e: tiro.dadosMg, w: W => ehArco(W.arma), sempre: true, q: 'só neste ataque' });
});

ACOES_DOS_LIVROS.push(
  {
    id: 'tiroarcanomago',
    n: 'Tiro Arcano',
    dica: 'Ação bônus: o próximo ataque com arco é mágico e soma o círculo do maior espaço livre ao dano; não gasta o espaço',
    quando: doMago('arquearia', 2)
  },
  {
    id: 'flechaencant',
    n: 'Encantar',
    dica: 'Ação bônus: o próximo ataque com arco leva uma magia de toque',
    quando: doMago('arquearia', 10),
    recurso: 'Flecha Encantada'
  },
  {
    id: 'soltamagia',
    n: 'A flecha acertou: soltar a magia',
    dica: 'Marque o alvo e conjure a magia de toque: esta conjuração não gasta ação nem olha o alcance, só o espaço',
    quando: ficha => doMago('arquearia', 10)(ficha) && !!efeitoNoTokenDaFicha(ficha, 'Flecha Encantada')
  },
  {
    id: 'chuvaflechas',
    n: 'Disparar',
    dica: 'Ação e um espaço de 5º ou maior: um ataque contra cada marcado (ou cada inimigo ao alcance), ou cinco contra um só',
    quando: doMago('arquearia', 14),
    recurso: 'Chuva de Flechas'
  },
  {
    id: 'convocavil',
    n: 'Convocação Vil',
    dica: 'Ritual de 1 hora, concentração e um espaço de 3º ou maior: um corruptor de ND até 4, +1 por círculo acima do 3º',
    quando: doMago('demonologia', 6)
  },
  {
    id: 'ritualcabala',
    n: 'Convocação com a cabala',
    dica: 'O mesmo ritual, com todos os seguidores: +1 no ND por cultista; depois, cada um faz CON CD 15 ou morre',
    quando: doMago('demonologia', 14)
  },
  {
    id: 'itemalquimico',
    n: 'Usar item alquímico',
    dica: 'Ação: um frasco feito por você, já com INT no dano e a CD 12',
    quando: doMago('alquimia', 2)
  },
  {
    id: 'homunculo',
    n: 'Familiar Homúnculo',
    dica: 'Põe o homúnculo ao seu lado no mapa',
    quando: doMago('alquimia', 2)
  },
  {
    id: 'bombaalq',
    n: 'Arremessar bomba',
    dica: 'Ação: escolha a bomba e mire no mapa, a até 9 m',
    quando: doMago('alquimia', 10),
    recurso: 'Bombas Alquímicas'
  },
  {
    id: 'automato',
    n: 'Ativar autômato',
    dica: 'Escolha a criatura que você construiu: gasta o espaço do ND dela e entra no mapa como constructo; a de antes se desliga',
    quando: doMago('automatos', 2)
  },
  {
    id: 'reconstroiauto',
    n: 'Reconstrução Mística',
    dica: 'Ação e um espaço de magia, tocando o autômato: 1d8 + INT PV, +1d8 por círculo acima do 1º',
    quando: doMago('automatos', 6)
  },
  {
    id: 'convocaauto',
    n: 'Convocar Constructo',
    dica: 'Ação e um espaço um círculo maior: o autômato aparece ativo ao seu lado',
    quando: doMago('automatos', 14)
  },
  {
    id: 'acessoplanar',
    n: 'Viajar',
    dica: 'Ritual de 10 minutos e um espaço de 3º ou maior (5º para os planos mais distantes); leva até quatro voluntários',
    quando: doMago('planar', 6),
    recurso: 'Acesso Planar'
  },
  {
    id: 'voltaplanar',
    n: 'Voltar ao Plano Material',
    dica: 'Ação (ou fim do tempo): todos voltam e ficam atordoados até o fim do próximo turno',
    quando: doMago('planar', 6)
  },
  {
    id: 'misticismo',
    n: 'Misticismo Divino',
    dica: 'Depois de conjurar uma magia de mago: a ação bônus conjura também uma magia de clérigo do seu grimório',
    quando: doMago('teurgia', 6),
    recurso: 'Canalizar Divindade'
  },
  {
    id: 'recuperadiv',
    n: 'Recuperação Divina',
    dica: 'Ação bônus e um espaço de 3º ou maior: recupera o Canalizar Divindade',
    quando: doMago('teurgia', 10)
  },
  {
    id: 'pedeintervencao',
    n: 'Pedir',
    dica: 'Ação: d100; até o seu nível de mago, o seu deus intervém',
    quando: doMago('teurgia', 14),
    recurso: 'Intervenção Divina'
  }
);

/* exported flechaDeEnergia, tiroEhMagico, nivelDeMago */
