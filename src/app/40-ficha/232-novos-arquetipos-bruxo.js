/* ================= NOVOS ARQUÉTIPOS: BRUXO =================
   Contas, reações e botões dos seis patronos, conferidos no livro. O que cada botão faz está em mod/ficha/232, pelo mesmo id.
   Poder Angelical e Vigor do Herói continuam em 40-ficha/208 e mod/ficha/208. */
const doPatrono = (chave, nivel) => doNovoArquetipo('bruxo', chave, nivel);

/* ---- O Supragênio: o gênio escolhido fica em ficha.supragenio ---- */
const SUPRAGENIOS = {
  dao: { n: 'Dao', tipo: 'ácido', pericia: 'atle' },
  djinni: { n: 'Djinni', tipo: 'elétrico', pericia: 'acro' },
  efreeti: { n: 'Efreeti', tipo: 'fogo', pericia: 'inti' },
  marid: { n: 'Marid', tipo: 'frio' }
};
const supragenioDe = ficha => (ficha && doPatrono('supragenio', 1)(ficha) && SUPRAGENIOS[ficha.supragenio]) || null;
/* resistência do gênio; Dança da Morte (o texto dela tem botão, então a leitura automática deixaria a imunidade desligada) */
function defesasDosPatronos(ficha) {
  if (doPatrono('morte', 14)(ficha)) return [{ k: 'livro.dancamorte', n: 'Dança da Morte', tp: 'imu', t: ['necrótico', 'veneno'] }];
  const genio = supragenioDe(ficha);
  return genio ? [{ k: 'livro.supragenio', n: 'Traço do Sultão Planar', tp: 'res', t: [genio.tipo] }] : [];
}
const ehPseudoTita = ficha => !!((ficha || {}).dmgX || {}).pseudotita && doPatrono('tita', 14)(ficha);
/* perícia do gênio e Força 21 do Pseudo-Titã (fontesFx, 10-nucleo/050) */
function fontesDosPatronos(ficha) {
  const genio = supragenioDe(ficha);
  if (genio && genio.pericia) return [['Traço do Sultão Planar', { skv: { [genio.pericia]: 1 } }]];
  return ehPseudoTita(ficha) ? [['Pseudo-Titã', { set: { for: 21 } }]] : [];
}
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  if (ehPseudoTita(ficha)) add({ id: 'pseudotita', n: 'Pseudo-Titã', e: '1d8', sempre: true, q: 'ataques com arma, enquanto a forma durar' });
});

/* ---- reações ao dano (reacaoFicha, 20-mesa/080) ---- */
function reacoesDosPatronos(ficha, contas, ataque, dano) {
  const usoLivre = nome => {
    const recurso = recursosDaFicha(ficha, contas).find(r => r.n === nome);
    return recurso && usosQueSobram(ficha, recurso) > 0 ? recurso : null;
  };
  const vacuo = doPatrono('vazio', 6)(ficha) && usoLivre('Proteção do Vácuo');
  if (vacuo) return [{ n: 'Proteção do Vácuo', d: 'não sofre nada dessa fonte · gasta 1 uso', res: vacuo.id, fx: () => 0 }];
  const retaliacao = ataque && doPatrono('heroico', 1)(ficha) && usoLivre('Retaliação Resoluta');
  if (!retaliacao) return [];
  const vida = (+ficha.pv.atual || 0) + (+ficha.pv.temp || 0);
  const cairia = vida > 0 && dano >= vida;
  if (!cairia && !foiCritico({ q: ataque })) return [];
  const reacao = { n: 'Retaliação Resoluta', res: retaliacao.id, apos: () => window.marcaParaRetaliar(ataque.s) };
  const premio = ' · vantagem e +1d8 contra quem atacou · gasta 1 uso';
  const opcoes = [{ ...reacao, d: 'metade do dano: ' + Math.floor(dano / 2) + premio, fx: valor => Math.floor(valor / 2) }];
  if (cairia) opcoes.unshift({ ...reacao, d: 'fica com 1 PV' + premio, fx: valor => Math.min(valor, vida - 1) });
  return opcoes;
}

ACOES_DOS_LIVROS.push(
  {
    id: 'toquemortal',
    n: 'Tocar',
    dica: 'Ação: mata um humanoide marcado a 0 PV, ao seu lado, e ele se levanta como zumbi seu (no máximo dois)',
    quando: doPatrono('morte', 6),
    recurso: 'Toque Mortal'
  },
  {
    id: 'dancamorte',
    n: 'Comandar morto-vivo',
    dica: 'Ação bônus: Persuasão CD 10 + ND; se passar, ele obedece uma ordem como na magia Comando',
    quando: doPatrono('morte', 14)
  },
  {
    id: 'avatarespirit',
    n: 'Possuir',
    dica: 'Ação, 1 hora: resistência física, vantagem com armas, ataque extra na ação bônus e + CAR nas salvaguardas',
    quando: doPatrono('heroico', 14),
    recurso: 'Avatar Espiritual'
  },
  {
    id: 'salvaheroica',
    n: 'Reagir com magia',
    dica: 'Reação: um inimigo a até 9 m atacou um aliado. Conjure sem gastar a ação: ofensiva no inimigo ou defensiva no aliado',
    quando: doPatrono('heroico', 10),
    recurso: 'Salvaguarda Heroica'
  },
  {
    id: 'supragenio',
    n: 'Gênio do patrono',
    dica: 'Dao, djinni, efreeti ou marid: define a resistência, a perícia e o elemento das magias',
    rotulo: ficha => 'Gênio: ' + (SUPRAGENIOS[ficha.supragenio] || { n: 'escolher' }).n,
    quando: doPatrono('supragenio', 1)
  },
  {
    id: 'conjelemental',
    n: 'Conjuração Elemental',
    dica: 'Ação bônus, antes de conjurar: a próxima magia de dano deste turno vira o elemento do gênio, com +1d6 (+2d6 no 12º)',
    quando: doPatrono('supragenio', 6)
  },
  {
    id: 'formaprodigiosa',
    n: 'Assumir',
    dica: 'Ação, 10 minutos: voo com o seu deslocamento e imunidade ao elemento do gênio',
    quando: doPatrono('supragenio', 10),
    recurso: 'Forma Prodigiosa'
  },
  {
    id: 'desejoordem',
    n: 'Pedir um desejo',
    dica: 'Ação: d100 até o nível de bruxo + CAR, e o patrono conjura Desejo por você (automático no 20º)',
    quando: doPatrono('supragenio', 14)
  },
  {
    id: 'manipenergia',
    n: 'Manipulação de Energia',
    dica: 'Ação bônus, antes de conjurar: a próxima magia de ataque deste turno troca de tipo e causa +1d8',
    quando: doPatrono('tita', 1)
  },
  {
    id: 'incentivotita',
    n: 'Incentivar',
    dica: 'Ação: aliados a até 18 m ficam imunes a medo e encanto, com vantagem em testes e salvaguardas, até o fim do seu próximo turno',
    quando: doPatrono('tita', 6),
    recurso: 'Incentivo Titânico'
  },
  {
    id: 'pseudotita',
    n: 'Pseudo-Titã',
    dica: 'Ação bônus, 1 minuto: Força 21, +1d8 com arma, acerto corpo a corpo atordoa (CON CD 15), voo e nado. Toque de novo para voltar',
    rotulo: ficha => 'Pseudo-Titã: ' + (ehPseudoTita(ficha) ? 'voltar ao normal' : 'crescer'),
    quando: doPatrono('tita', 14)
  },
  {
    id: 'toquevazio',
    n: 'Toque do Vazio',
    dica: 'Ação: ataque mágico corpo a corpo, 1d8 + CAR de frio, e CON ou fica contido',
    quando: doPatrono('vazio', 1)
  },
  {
    id: 'toquevaziomais',
    n: 'Somar o Toque do Vazio',
    dica: 'Ação bônus, ao acertar uma magia de ataque corpo a corpo: soma o dano e a salvaguarda do Toque do Vazio',
    quando: doPatrono('vazio', 8)
  },
  {
    id: 'esquecimento',
    n: 'Apagar memória',
    dica: 'Ação: um alvo a até 18 m faz INT ou esquece as últimas 24 horas',
    quando: doPatrono('vazio', 10),
    recurso: 'Manto do Esquecimento'
  },
  {
    id: 'esferaoblit',
    n: 'Criar esfera',
    dica: 'Ação e concentração, 1 minuto: quem termina o turno no espaço dela ou ao lado sofre 4d6 de energia',
    quando: doPatrono('vazio', 14),
    recurso: 'Esfera de Obliteração'
  }
);

/* exported defesasDosPatronos, fontesDosPatronos, reacoesDosPatronos */
