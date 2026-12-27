/* ================= NOVOS ARQUÉTIPOS: FEITICEIRO =================
   Contas, reações e botões das seis origens, conferidos no livro. O que cada botão faz está em mod/ficha/235, pelo mesmo id.
   A escolha do elemento e a Energia Penetrante continuam em 40-ficha/216 e mod/ficha/216. */
const daOrigem = (chave, nivel) => doNovoArquetipo('feiticeiro', chave, nivel);
/* efeito com este nome no token desta ficha, se ela é a que está aberta na mesa */
function efeitoNoTokenDaFicha(ficha, nome) {
  const aberta = SESSAO && fichaAberta();
  const token = aberta && ficha && aberta.id === ficha.id && tokenDaFichaAberta();
  return (token && efeitosDoToken(token).find(efeito => efeito.n === nome)) || null;
}

/* ---- Feitiçaria da Espada ----
   Lâmina Encantada (14º): a propriedade fica em ficha.laminaEnc e vale enquanto a concentração durar */
const LAMINA_ENCANTADA = 'Lâmina Encantada';
const laminaEncantadaDe = ficha => (ficha && ficha.conc === LAMINA_ENCANTADA && daOrigem('espada', 14)(ficha) ? ficha.laminaEnc : '');
const criticoDaLaminaEncantada = ficha => (laminaEncantadaDe(ficha) === 'critico' ? 19 : 20);
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  const magia = efeitoNoTokenDaFicha(ficha, 'Magia da Espada');
  if (magia)
    add({ id: 'magiaespada', n: 'Magia da Espada', e: magia.dadosMg, w: W => W.corpo, sempre: true, tp: 'energia', q: 'até o fim do turno · energia' });
  if (efeitoNoTokenDaFicha(ficha, 'Estilo Místico de Batalha'))
    add({ id: 'estilomist', n: 'Estilo Místico', e: String(Math.max(1, contas.m.car)), w: W => W.corpo, q: 'primeiro acerto corpo a corpo da rodada' });
  const lamina = laminaEncantadaDe(ficha);
  const elemento = lamina && tiposDe(lamina)[0];
  if (elemento) add({ id: 'laminaenc', n: LAMINA_ENCANTADA, e: '1d8', sempre: true, tp: elemento, q: 'enquanto se concentrar · ' + elemento });
});
OPORTUNIDADES_DE_DANO.estilomist = { t: 1, rodada: 1 };
/* corpo a corpo conta como mágico enquanto houver espaço de magia (rolagem de dano, mod/ficha/900) */
const espadaDoFeiticeiroEhMagica = (ficha, contas, arma) =>
  arma.flag !== 'r' && daOrigem('espada', 1)(ficha) && espacosLivres(ficha, contas).some(espaco => +espaco > 0);

/* ---- defesas (defesasDosLivros, 40-ficha/208) ---- */
function defesasDasOrigens(ficha) {
  const defesa = (n, tp, tipo) => [{ k: 'livro.' + tiraAcentos(n), n, tp, t: [tipo] }];
  if (ficha.elemLinhagem && daOrigem('elemental', 1)(ficha)) return defesa('Despertar Poder Inerente', 'res', ficha.elemLinhagem);
  if (!daOrigem('mutavel', 1)(ficha)) return [];
  const clima = { gelado: 'frio', quente: 'fogo' }[ficha.climaAdaptado];
  return [
    ...(clima ? defesa('Adaptação Climática', 'res', clima) : []),
    ...(daOrigem('mutavel', 14)(ficha) ? defesa('Metabolismo Resistente', 'imu', 'veneno') : [])
  ];
}
/* Influência Abissal: vantagem o tempo todo (fontesFx, 10-nucleo/050) */
const fontesDasOrigens = ficha => (daOrigem('abissal', 1)(ficha) ? [['Influência Abissal', { skv: { inti: 1, pers: 1 } }]] : []);
/* Energia Penetrante (9º): as magias do elemento passam pela resistência (defesasIgnoradas, 20-mesa/120) */
const elementoQuePenetra = ficha => (ficha && daOrigem('elemental', 9)(ficha) && ficha.elemLinhagem) || '';
/* Mutação Sobrevivente (18º): crítico vira acerto normal (criticoViraNormal, 40-ficha/197) */
const mutacaoSobrevivente = ficha => daOrigem('mutavel', 18)(ficha);

/* Pele Reflexiva (Mutável, 6º): metade, e depois a pergunta de revidar com um espaço (reacaoFicha, 20-mesa/080) */
function reacoesDasOrigens(ficha, contas, ataque, dano, tipo) {
  if (!ataque || !daOrigem('mutavel', 6)(ficha)) return [];
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n === 'Pele Reflexiva');
  const elementos = tiposDe(tipo).filter(nome => !DANOS_FISICOS.includes(nome));
  if (!recurso || usosQueSobram(ficha, recurso) < 1 || !elementos.length) return [];
  const apos = () => window.perguntaSeReflete(ataque.s, elementos[0]);
  return [{ n: 'Pele Reflexiva', d: 'metade do dano: ' + Math.floor(dano / 2) + ' · gasta 1 uso', res: recurso.id, fx: valor => Math.floor(valor / 2), apos }];
}

ACOES_DOS_LIVROS.push(
  {
    id: 'magiaespada',
    n: 'Magia da Espada',
    dica: 'Ação bônus e um espaço: um ataque corpo a corpo e +1d6 de energia (mais 1d6 a cada dois círculos) até o fim do turno',
    quando: daOrigem('espada', 1)
  },
  {
    id: 'estilomist',
    n: 'Assumir postura',
    dica: 'Ação bônus, 1 minuto: PV temporários, + CAR no primeiro acerto da rodada e truque de reação em quem acertar você',
    quando: daOrigem('espada', 6),
    recurso: 'Estilo Místico de Batalha'
  },
  {
    id: 'laminaenc',
    n: LAMINA_ENCANTADA,
    dica: 'Ação, 4 pontos de feitiçaria e concentração, 1 hora: escolha a propriedade da arma',
    quando: daOrigem('espada', 14)
  },
  {
    id: 'canalizadev',
    n: 'Canalização Devastadora',
    dica: 'Reação, ao acertar um crítico corpo a corpo: conjure uma magia do 1º ao 5º círculo no alvo',
    quando: daOrigem('espada', 18)
  },
  {
    id: 'sanguetruque',
    n: 'Sangue no truque',
    dica: 'Sofre 2 de dano: o próximo truque de dano deste turno causa +1d6',
    quando: daOrigem('sangue', 1)
  },
  {
    id: 'sanguemagia',
    n: 'Sangue na magia',
    dica: 'Ação bônus: sofre 1d6 por círculo, e a próxima magia do 1º ao 5º deste turno vale como círculos acima',
    quando: daOrigem('sangue', 1)
  },
  {
    id: 'energiarev',
    n: 'Energia Revigorante',
    dica: 'Ação, 2 pontos de feitiçaria e um espaço: recupera 2d6 PV, +1d6 por círculo acima do 1º',
    quando: daOrigem('sangue', 6)
  },
  {
    id: 'vascular',
    n: 'Explodir',
    dica: 'Ação e 4 a 10 pontos de feitiçaria: criatura viva a até 18 m faz CON ou sofre 10d6 e sangra por 3 rodadas',
    quando: daOrigem('sangue', 18),
    recurso: 'Ataque Vascular'
  },
  {
    id: 'convertelinhagem',
    n: 'Converter para o meu elemento',
    dica: 'Ação bônus, antes de conjurar: a próxima magia de dano deste turno causa o dano da sua linhagem',
    quando: daOrigem('elemental', 1)
  },
  {
    id: 'dadivalinhagem',
    n: 'Dádiva Elemental',
    dica: 'Ação bônus, ao conjurar uma magia de 5º círculo ou mais do seu elemento: poderes dele por 1 minuto',
    quando: daOrigem('elemental', 14)
  },
  {
    id: 'corpoelem',
    n: 'Corpo Elemental',
    dica: 'Ação e 5 pontos de feitiçaria: vira um elemental de ND 5 por 1 hora; use a ficha dele do bestiário',
    quando: daOrigem('elemental', 18)
  },
  {
    id: 'olharlouco',
    n: 'Abrir o terceiro olho',
    dica: 'Ação: um alvo a até 18 m faz SAB ou enlouquece por 1 minuto; se passar, 4d6 psíquico',
    quando: daOrigem('aberrante', 6),
    recurso: 'Olhar Enlouquecedor'
  },
  {
    id: 'reinodistante',
    n: 'Abrir o portal',
    dica: 'Ação: uma aberração de ND até 10 obedece você por 10 minutos',
    quando: daOrigem('aberrante', 18),
    recurso: 'Ser do Reino Distante'
  },
  {
    id: 'aurafogo',
    n: 'Aura de Fogo',
    dica: 'Ação bônus e 3 pontos de feitiçaria, 1 minuto: 2d6 de fogo em quem estiver a até 1,5 m no começo do seu turno. De novo: apaga',
    quando: daOrigem('abissal', 6)
  },
  {
    id: 'passodim',
    n: 'Passo Dimensional',
    dica: 'Ação bônus, ao conjurar uma magia de 1º círculo ou mais: teletransporte de até 9 m',
    quando: daOrigem('abissal', 14)
  },
  {
    id: 'resistedem',
    n: 'Cobrir-se',
    dica: 'Ação bônus e 5 pontos de feitiçaria, 1 minuto: resistência física não mágica e vantagem contra magia',
    quando: daOrigem('abissal', 18),
    recurso: 'Resistência Demoníaca'
  },
  {
    id: 'adaptaclima',
    n: 'Adaptar',
    dica: '1 hora exposto e Sobrevivência CD 10: o corpo se adapta ao ambiente',
    quando: daOrigem('mutavel', 1),
    recurso: 'Adaptação Climática'
  },
  {
    id: 'metabolismo',
    n: 'Metabolismo Resistente',
    dica: 'Ação bônus e 2 pontos de feitiçaria, com menos da metade dos PV: recupera 2d6 + CON',
    quando: daOrigem('mutavel', 14)
  }
);

/* exported criticoDaLaminaEncantada, espadaDoFeiticeiroEhMagica, defesasDasOrigens, fontesDasOrigens, elementoQuePenetra, mutacaoSobrevivente, reacoesDasOrigens */
