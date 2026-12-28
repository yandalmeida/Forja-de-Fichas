/* ================= GUIA DE XANATHAR: o que os botões de 40-ficha/246 fazem ================= */

/* ---- ganchos ---- */
/* Olhar Constante (Inquiridor 9º): vantagem se andou no máximo metade do deslocamento no turno (act.skr, mod/ficha/900) */
const olhaComCalma = (ficha, pericia) => (pericia === 'perc' || pericia === 'inve') && deSuplemento('ladino', 'inquiridor', 9)(ficha) && andouPouco();
/* Invocador Poderoso (Pastor 6º): feras e fadas invocadas têm 2 PV a mais por dado de vida, e os golpes contam como mágicos
   (poeCriaturaDoLivro, mod/ficha/234) */
function invocadorPoderoso(ficha, criatura) {
  if (!deSuplemento('druida', 'pastor', 6)(ficha) || !/^(besta|fada)/i.test(criatura.tipoM || '')) return criatura;
  const dados = +(String(criatura.pvD || '').match(/^(\d+)d/) || [])[1] || 0;
  return {
    ...criatura,
    pv: (+criatura.pv || 1) + 2 * dados,
    tr: [...(criatura.tr || []), { n: 'Invocador Poderoso', t: 'Os golpes naturais contam como mágicos.' }]
  };
}
/* Cura Fortalecida (Alma Favorecida 6º): os dados abaixo da média da próxima cura rolam de novo (rolaCuraDaMagia, mod/ficha/161) */
function curaFortalecida(ficha) {
  if (!ficha.curaForte) return undefined;
  ligaNoCampo('curaForte', 0);
  return { n: 99 };
}
const ligaNoCampo = (campo, valor) =>
  mudaFicha(ficha => {
    ficha[campo] = valor;
  });
/* Passo Etéreo (Horizonte 7º): volta no fim do turno (virada do turno, mod/mesa/070) */
function voltaDoPassoEtereo(token, momento) {
  if (momento === 'fim' && (token.dados || {}).passoEt) salvaDadosDoToken(token, { plano: undefined, passoEt: undefined });
}
/* descanso longo (act.longo, mod/ficha/900): muda a ficha recebida */
function descansoDeXanathar(ficha) {
  delete ficha.sombraRoubada;
  delete ficha.curaForte;
}

const deUmaMao = arma => !ARMAS_DE_DUAS_MAOS.has(arma.base || arma.nome) && !(arma.props || []).includes('duas');
const serveAoKensei = arma => !(arma.props || []).some(p => /^(pesada|especial)/i.test(p)) || /arco longo/i.test(arma.base || arma.nome);
const nomesDasArmas = (ficha, serve) => [...new Set((ficha.armas || []).filter(serve).map(({ nome }) => nome))];
const quedaOuIncapaz = eu => (infoDoToken(eu).pv || [1])[0] <= 0 || !!incapacitadoPor(eu);

Object.assign(PASSOS_DOS_LIVROS, {
  roubasombra: { eco: 're', faz: () => ligaNoCampo('sombraRoubada', 1) },
  vestesombra: {
    eco: ({ ficha }) => (+ficha.sombraRoubada === 2 ? 'bo' : 'ac'),
    faz({ eu, ficha }) {
      const nome = 'Manto dos Sussurros';
      const vestida = +ficha.sombraRoubada === 2;
      ligaNoCampo('sombraRoubada', vestida ? 0 : 2);
      if (!eu) return;
      if (vestida) tiraEfeitoPeloNome(eu, nome);
      else pedeCondicoes([eu.id], [], nome, { ...porUmaHora(eu), nt: 'aparência, voz e lembranças de outra pessoa; Intuição contra Enganação +5' });
    }
  },
  armamaldita: {
    impede: ({ ficha }) => (nomesDasArmas(ficha, deUmaMao).length ? '' : 'a ficha não tem arma que sirva (não pode ser de duas mãos).'),
    escolhas: ({ ficha }) => nomesDasArmas(ficha, deUmaMao).map(nome => [nome, nome]),
    faz: ({ escolha }) => ligaNoCampo('armaMaldita', escolha)
  },
  chamafiel: {
    mesa: true,
    impede: ({ eu }) => (quedaOuIncapaz(eu) ? '' : 'só ao cair a 0 PV ou ficar incapacitado.'),
    escolhas: () => criaturasAte(['Besta'], 2),
    faz: situacao => poeCriaturaDoLivro(situacao, 'Chamado de Fidelidade', { quantas: 4, semConc: true })
  },
  curaforte: {
    impede: ({ ficha }) => (ficha.curaForte ? 'já está pronta para a próxima cura.' : ''),
    faz: () => ligaNoCampo('curaForte', 1)
  },
  olhardetalhe: {
    eco: 'bo',
    escolhas: () => [
      ['perc', 'Percepção: alguém ou algo escondido'],
      ['inve', 'Investigação: pistas']
    ],
    faz: ({ escolha }) => act.skr({ dataset: { v: escolha } })
  },
  olharinflex: {
    eco: 'ac',
    faz: () => avisaNaMesa('👁 Olhar Inflexível: percebe ilusões, metamorfos e magias que enganam os sentidos a até 9 m, sem saber o que escondem.')
  },
  manobraeleg: { eco: 'bo', faz: () => ligaNaFicha('testeArmado', 'manobraeleg') },
  sortebebado: {
    custo: () => 2,
    impede: () => (COMBATE.anulaDesvantagem ? 'já está valendo para a próxima rolagem.' : ''),
    faz() {
      COMBATE.anulaDesvantagem = true; // juntaVantagem, 20-mesa/060
      avisaNaMesa('🍶 Sorte do Bêbado: a próxima rolagem com desvantagem fica sem ela.');
    }
  },
  armakensei: {
    impede: ({ ficha }) => (nomesDasArmas(ficha, serveAoKensei).length ? '' : 'a ficha não tem arma que sirva (sem Pesada nem Especial).'),
    escolhas: ({ ficha }) => nomesDasArmas(ficha, serveAoKensei).map(nome => [nome, ((ficha.armasKensei || []).includes(nome) ? '✓ ' : '') + nome]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        const antes = ficha.armasKensei || [];
        ficha.armasKensei = antes.includes(escolha) ? antes.filter(nome => nome !== escolha) : [...antes, escolha].slice(-quantasArmasDeKensei(ficha));
      })
  },
  apararagil: {
    mesa: true,
    impede: ({ ficha }) =>
      (ficha.armas || []).some(arma => arma.ativa !== false && arma.flag !== 'r' && armaDeKensei(ficha, arma))
        ? ''
        : 'precisa de uma arma de kensei corpo a corpo na mão.',
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Aparar Ágil', { ...ateMeuProximoTurno(eu), ca: 2 })
  },
  passoetereo: {
    eco: 'bo',
    mesa: true,
    faz({ eu }) {
      salvaDadosDoToken(eu, { plano: 'etereo', passoEt: 1 });
      avisaNaMesa('👻 Passo Etéreo: ' + esc(infoDoToken(eu).nome) + ' anda pelo Plano Etéreo e volta no fim do turno.');
    }
  }
});

/* exported olhaComCalma, invocadorPoderoso, curaFortalecida, voltaDoPassoEtereo, descansoDeXanathar */

const quantasArmasDeKensei = ficha => 2 + [6, 11, 17].filter(nivel => nivelNaClasse(ficha, 'monge') >= nivel).length;
const kenseiEhMagica = (ficha, arma) => ehKensei(6)(ficha) && armaDeKensei(ficha, arma); // Uno com a Lâmina (act.atk, mod/ficha/900)
/* Nascido para a Sela (Cavaleiro do Xanathar, 3º): montar e desmontar custam 1,5 m (montariaCusto, mod/mesa/050) */
const nasceuNaSela = ficha => !!ficha && !ehCpr(ficha) && doXanathar('guerreiro', 'cavaleiro', 3)(ficha);
/* Frenesi do Bêbado (17º): três golpes a mais na Rajada, em criaturas diferentes (ataquesPorAcao, mod/mesa/050) */
const golpesDoFrenesi = ficha => (deSuplemento('monge', 'bebado', 17)(ficha) ? 3 : 0);
