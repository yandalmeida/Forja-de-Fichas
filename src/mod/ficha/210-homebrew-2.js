/* ---------- Cavaleiro do Dragão, Espadachim Espiritual, Acadêmico e Místico: o que cada botão faz (bloco I) ----------
   Botões e contas em 40-ficha/210; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

const ELEMENTOS_DO_ESPIRITO = ['elétrico', 'frio', 'fogo', 'veneno'];
const guardaNaFicha =
  chave =>
  ({ escolha }) =>
    mudaFicha(ficha => {
      ficha[chave] = escolha;
    });
const comoEscolhas = lista => () => lista.map(item => [item, item]);
/* tira do meu token os efeitos com este nome */
function encerraEfeito(eu, nome) {
  const iguais = eu ? efeitosDoToken(eu).filter(efeito => efeito.n === nome) : [];
  if (iguais.length)
    tiraEfeito(
      eu.id,
      iguais.map(efeito => efeito.id)
    );
}
/* devolve usos gastos de um recurso (id) */
function devolveUsos(id, quantos) {
  mudaFicha(ficha => {
    ficha.res = { ...(ficha.res || {}), [id]: Math.max(0, (+(ficha.res || {})[id] || 0) - quantos) };
  });
}

/* ---- Espadachim Espiritual ---- */
const MANIFESTACAO = 'Manifestação Espiritual';
function manifesta({ eu, contas, escolha }) {
  const sabedoria = Math.max(1, contas.m.sab);
  ligaNaFicha(escolha, true);
  if (eu) pedeCondicoes([eu.id], [], MANIFESTACAO, { ...porUmMinuto(eu), ca: escolha === 'manifprot' ? sabedoria : -sabedoria });
}
function encerraManifestacao({ eu }) {
  ligaNaFicha('manifprot', false);
  ligaNaFicha('manifdev', false);
  encerraEfeito(eu, MANIFESTACAO);
}
function absorveEspiritos({ escolha }) {
  mudaFicha(ficha => {
    ficha.espiritos = Math.max(0, (+ficha.espiritos || 0) + +escolha);
  });
}

/* ---- Acadêmico ---- */
const dadosDeSuperioridadeLivres = ({ ficha, contas }) => {
  const recurso = recursosDaFicha(ficha, contas).find(r => r.id === 'supacad');
  return recurso ? usosQueSobram(ficha, recurso) : 0;
};
const aliadosMarcados = (eu, metros) => tokensMarcados().filter(token => token.id !== eu.id && !opostos(token, eu) && metrosEntre(eu, token) <= metros + 0.1);
function daDadosDeSuperioridade({ eu, contas, ficha }) {
  const aliados = aliadosMarcados(eu, 18);
  const { roll } = recursosDaFicha(ficha, contas).find(r => r.id === 'supacad');
  mudaFicha(f => {
    f.res = { ...(f.res || {}), supacad: (+(f.res || {}).supacad || 0) + aliados.length };
  });
  pedeCondicoes(idsDos(aliados), [], 'Chamado à Vitória', { ...porUmMinuto(eu), bi: roll.replace(/^1/, '') });
}

/* ---- Místico ---- */
const PSI_POR_BONUS = { 1: 2, 2: 5, 4: 7 };
const pontosPsiLivres = ({ ficha, recurso }) => usosQueSobram(ficha, recurso);

Object.assign(PASSOS_DOS_LIVROS, {
  elemdragao: { escolhas: comoEscolhas(ELEMENTOS_DO_DRAGAO), faz: guardaNaFicha('elemDragao') },
  soprodragao: {
    eco: 'bo',
    mesa: true,
    impede: ({ ficha, eu }) => (!ficha.elemDragao ? 'escolha antes o elemento do dragão.' : marcadosSemMim(eu).length ? '' : 'marque (🎯) quem está na área.'),
    faz: ({ eu, contas, ficha, recurso }) =>
      pedeSalvaguarda({
        alvos: idsDos(marcadosSemMim(eu)),
        at: 'des',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Sopro do Dragão',
        dano: {
          expr: recurso.roll,
          tipo: ficha.elemDragao,
          metade: true,
          ig: ehDoLivro(ficha, 'cavdragao', 'cd_matador', 10) ? '!*,imu2' : '' // Intensidade Inigualável
        },
        cond: [],
        src: eu.id
      })
  },
  rugido: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(40),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 40)),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Rugido do Medo',
        cond: ['amedrontado'],
        src: eu.id,
        ef: porUmMinuto(eu)
      })
  },
  fortdraconica: {
    mesa: true,
    escolhas: () => [
      ['for', 'Força'],
      ['con', 'Constituição']
    ],
    faz: ({ eu, escolha }) => pedeCondicoes([eu.id], [], 'Fortitude Dracônica', { ...ateMeuProximoTurno(eu), tp: escolha })
  },
  voomitico: {
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Voo Mítico', { src: eu.id, vv: contas.desl, n: 600, q: 'ini', anc: 'src' })
  },
  furiadragao: {
    faz({ eu }) {
      ligaNaFicha('furiadragao', true);
      if (eu) pedeCondicoes([eu.id], [], 'Fúria do Dragão', { ...porUmMinuto(eu), livre: 1 });
      mostraAviso('Fúria do Dragão por 1 minuto: +2d10 em cada acerto e mais um ataque. O bônus sai no próximo descanso.');
    }
  },
  semelhanca: { faz: ({ ficha }) => ligaNaFicha('escamas', !(ficha.dmgX || {}).escamas) },
  manifesta: {
    escolhas: () => [
      ['manifprot', 'Espírito Protetor (+SAB na CA)'],
      ['manifdev', 'Ataque Devastador (+SAB no ataque e no dano)']
    ],
    faz: manifesta
  },
  fimmanifesta: { faz: encerraManifestacao },
  espiritos: { escolhas: () => ['1', '5', '10', '50', '-1', '-10'].map(n => [n, (+n > 0 ? '+' : '−') + Math.abs(+n)]), faz: absorveEspiritos },
  elemespirito: { escolhas: comoEscolhas(ELEMENTOS_DO_ESPIRITO), faz: guardaNaFicha('elemEspirito') },
  calafrio: {
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 9).id],
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Ataque de Calafrios',
        dano: { expr: '2d8', tipo: 'psíquico', metade: false },
        cond: ['amedrontado'],
        src: eu.id,
        ef: { src: eu.id }
      })
  },
  marcaespirito: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(18),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 18).id], [], 'Marca Espiritual', { src: eu.id, livre: 1 })
  },
  circulo: {
    mesa: true,
    impede: semInimigos(7.5),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 7.5)),
        at: 'con',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Círculo de Absorção Espiritual',
        dano: { expr: '4d8', tipo: 'necrótico', metade: true },
        cond: [],
        src: eu.id
      });
      avisaNaMesa('✨ Círculo de Absorção: use de novo a cada turno enquanto durar; a cura que você recebe fica com o mestre.');
    }
  },
  analisa: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu, ficha }) => {
      const maximo = ehDoLivro(ficha, 'academico', 'sc_tatico', 11) ? 2 : 1;
      const noAlcance = marcadosSemMim(eu).filter(token => metrosEntre(eu, token) <= 18.1).length;
      return noAlcance >= 1 && noAlcance <= maximo ? '' : 'marque (🎯) ' + (maximo > 1 ? 'até duas criaturas' : 'uma criatura') + ' a até 18 m.';
    },
    faz: ({ eu }) => pedeCondicoes(idsDos(marcadosSemMim(eu)), [], 'Análise Crítica', { ...porUmMinuto(eu), livre: 1 })
  },
  avaliacao: {
    eco: 'ac',
    impede: ({ ficha }) => (+(ficha.res || {}).supacad > 0 ? '' : 'nenhum dado de superioridade gasto.'),
    faz: () => devolveUsos('supacad', 1)
  },
  ataquetotal: {
    eco: 'ac',
    mesa: true,
    faz({ eu, contas }) {
      const aliados = aliadosDoBotao(eu, 18)
        .filter(token => token.id !== eu.id)
        .slice(0, Math.max(1, contas.m.int));
      avisaNaMesa('⚔ Ataque Total: ' + (esc(nomesDosTokens(aliados)) || 'aliados a até 18 m') + ' usam a reação para um ataque com arma.');
    }
  },
  forcapers: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'sab',
        cd: cdDaClasse(contas, 'int'),
        nome: 'Força da Personalidade',
        cond: ['enfeiticado'],
        src: eu.id,
        ef: { src: eu.id }
      })
  },
  chamadovit: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const quantos = aliadosMarcados(situacao.eu, 18).length;
      if (!quantos) return 'marque (🎯) os aliados a até 18 m.';
      return quantos <= dadosDeSuperioridadeLivres(situacao) ? '' : 'faltam dados de superioridade para ' + quantos + ' aliados.';
    },
    faz: daDadosDeSuperioridade
  },
  ressuscitar: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 1.5).some(token => (infoDoToken(token).pv || [1])[0] <= 0) ? '' : 'marque (🎯) alguém com 0 PV a até 1,5 m.'),
    faz({ eu }) {
      const caido = aliadosMarcados(eu, 1.5).find(token => (infoDoToken(token).pv || [1])[0] <= 0);
      aplicaDanoDe(eu.id, caido.id, 1, '', 'Ressuscitar', true);
    }
  },
  recmistica: {
    eco: 'bo',
    escolhas: () => ['1', '2', '3', '4', '5', '6', '7'].map(n => [n, n + ' psi']),
    faz: situacao => recebeDoLivro(situacao, +situacao.escolha, 'Recuperação Mística')
  },
  espectral: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Forma Espectral', { src: eu.id, res: 'todos', nt: 'atravessa objetos', n: 100, q: 'ini', anc: 'src' })
  },
  resilpsi: {
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Resiliência Psiônica', { src: eu.id, per: { e: String(Math.max(1, contas.m.int)), tp: 'temp', q: 'ini' } })
  },
  vontadeimortal: {
    custo: () => 5,
    impede: ({ ficha }) => ((+ficha.pv.atual || 0) <= 0 ? '' : 'só com 0 PV.'),
    faz: situacao => recebeDoLivro(situacao, Math.max(1, nivelNaClasse(situacao.ficha, 'mistico') + situacao.contas.m.con), 'Vontade Imortal')
  },
  aparalamina: { eco: 'bo', mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Aparar com a lâmina', { ...ateMeuProximoTurno(eu), ca: 2 }) },
  aprimoralam: {
    impede: situacao => (pontosPsiLivres(situacao) >= 2 ? '' : 'precisa de 2 pontos psi.'),
    escolhas: situacao =>
      Object.entries(PSI_POR_BONUS)
        .filter(([, custo]) => custo <= pontosPsiLivres(situacao))
        .map(([bonus, custo]) => [bonus, '+' + bonus + ' (' + custo + ' psi)']),
    custo: ({ escolha }) => PSI_POR_BONUS[escolha],
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.laminaMental = +escolha;
      })
  },
  laminacons: { faz: () => devolveUsos('psi', 2) }
});

/* ---- Espadachim Espiritual ---- */
function descansoDoHomebrew2(ficha) {
  delete ficha.laminaMental;
  ['escamas', 'furiadragao', 'manifdev', 'manifprot'].forEach(id => ficha.dmgX && delete ficha.dmgX[id]);
}
