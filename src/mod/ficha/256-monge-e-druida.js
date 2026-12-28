/* ================= MONGE E DRUIDA: o que os botões de 40-ficha/256 fazem, e o custo e o fim da Forma Selvagem ================= */

/* ---- Forma Selvagem ---- */
const noMeuTurno = token => !!SESSAO && !!token && economiaLigada(token) && ehAVezDoToken(token);
/* entrar: ação bônus em 2024 e no Círculo da Lua de 2014; ação para os outros de 2014. Sair: sempre ação bônus */
function gastaComAForma(ficha, saindo, faz) {
  const token = tokenDaFichaAberta();
  if (!noMeuTurno(token)) return faz();
  const comAcao = !saindo && ficha.sis === '2014' && !/(^|_)lua$/.test(subclasseDe(ficha, 'druida') || '');
  pedeAcao(
    comAcao ? 'ac' : 'bo',
    gasto => {
      gastaAcao(gasto, token);
      faz();
    },
    { src: token }
  );
}
/* o que vem escrito depois do dano da fera: "derruba, FOR 11", "agarra, CD 14", "+ 2d6 veneno (CON 11)", "impedido (FOR 12)" */
function efeitoDaFera(arma, eu) {
  const texto = (arma && arma.obs) || '';
  if (!SESSAO || !eu || arma.fera === undefined) return null;
  const [, sigla, cd] = texto.match(/(FOR|CON|DES) (\d+)/) || [];
  const [, veneno] = texto.match(/\+ (\d+d\d+) veneno/) || [];
  const condicao = [
    [/derruba/, 'caido'],
    [/envenenad/, 'envenenado'],
    [/impedido/, 'contido']
  ].find(([pista]) => pista.test(texto));
  return atingidos => {
    if (/agarra/.test(texto)) pedeCondicoes(atingidos, ['agarrado'], arma.nome, { src: eu.id });
    if (sigla && (veneno || condicao))
      pedeSalvaguarda({
        ...{ alvos: atingidos, at: sigla.toLowerCase(), cd: +cd, nome: arma.nome, src: eu.id },
        ...(veneno ? { dano: { expr: veneno, tipo: 'veneno', metade: true } } : {}),
        cond: condicao ? [condicao[1]] : []
      });
    else if (veneno) atingidos.forEach(id => aplicaDanoDe(eu.id, id, rolaExpressao(veneno).total, 'veneno', arma.nome));
  };
}
/* transformado não conjura: só com Magias da Fera (18º) e, em 2024, as magias do Círculo da Lua. Devolve o motivo, ou '' */
function formaImpedeMagia(ficha, magia) {
  const fera = feraAtual(ficha);
  if (!fera || ehSw(ficha) || nivelNaClasse(ficha, 'druida') >= 18) return '';
  const daLua = ficha.sis !== '2014' && daBase('druida', 'lua', NUNCA, 3)(ficha);
  const doCirculo = daLua ? Object.values(REGRAS_DND.subDe(ficha.classes.find(classe => classe.c === 'druida')).mag || {}).flat() : [];
  if (doCirculo.includes(magia.nome)) return '';
  return 'Em forma de ' + fera[0] + ' você não conjura ' + (magia.nome || 'magias') + '. Volte à forma normal antes.';
}
/* a forma acaba com 0 PV; em 2024, também ao ficar incapacitado (cuidaDaMinhaConcentracao, mod/mesa/070) */
function encerraFormaDeQuemCaiu(token, ficha) {
  const fera = feraAtual(ficha);
  if (!fera || ((+ficha.pv.atual || 0) > 0 && (ficha.sis === '2014' || !incapacitadoPor(token)))) return;
  ficha.forma = null;
  salvaFicha(ficha);
  formaNoToken(ficha, null);
  avisaNaMesa('🐾 Você não aguenta mais a forma de ' + esc(fera[0]) + ' e volta ao normal.');
}

/* ---- Esquentar Metal: quem segura ou veste o objeto faz CON; se falhar e não largar, tem desvantagem nos ataques ---- */
function metalQueimaQuemSegura(conj) {
  const alvo = SESSAO && [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(Boolean);
  if (!alvo || !conj.token) return;
  const nt = 'larga o objeto; se não puder ou não quiser, também tem desvantagem nos testes de atributo';
  const ef = { src: conj.token.id, aa: -1, n: 1, q: 'ini', anc: 'src', nt };
  pedeSalvaguarda({ mg: 1, alvos: [alvo.id], at: 'con', cd: conj.st.dc, nome: conj.magia.nome, cond: [], ef, src: conj.token.id });
}

/* ---- Monge ---- */
const TODOS_MENOS_ENERGIA = 'ácido, concussão, cortante, elétrico, fogo, frio, necrótico, perfurante, psíquico, radiante, trovejante, veneno';
const UM_MINUTO_PARA_DEVOLVER = 60000;
/* o último ataque que Desviar Ataques ou Defletir Projéteis zerou: COMBATE.desviou = { em, tipo, corpo } (20-mesa/080) */
const ataqueDesviado = () => (COMBATE.desviou && Date.now() - COMBATE.desviou.em < UM_MINUTO_PARA_DEVOLVER ? COMBATE.desviou : null);
const alcanceDaDevolucao = () => ((ataqueDesviado() || {}).corpo ? 1.5 : 18);
const podeDevolver = situacao =>
  !ataqueDesviado() ? 'só depois de zerar o dano de um ataque.' : umMarcado(alcanceDaDevolucao())(situacao) || pedeChi(1)(situacao);
const MENTE_TRANQUILA = ['enfeiticado', 'amedrontado'];
const resistePorUmMinuto = eu => ({ src: eu.id, n: 10, q: 'ini', anc: 'src', res: TODOS_MENOS_ENERGIA });
Object.assign(PASSOS_DOS_LIVROS, {
  golpeforca: { faz: () => mudaFicha(ficha => (ficha.golpeForca = ficha.golpeForca ? 0 : 1)) },
  devolve24: {
    mesa: true,
    impede: podeDevolver,
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      const alvo = umInimigoPerto(eu, alcanceDaDevolucao());
      const { tipo } = ataqueDesviado();
      COMBATE.desviou = null;
      gastaChi(situacao, 1);
      const dano = { expr: dadosMarciais(ficha, 2) + comSinal(contas.m.des), tipo: tipo || 'concussão' };
      pedeSalvaguarda({ alvos: [alvo.id], at: 'des', cd: cdDoMonge(contas), nome: 'Devolver o Ataque', src: eu.id, dano });
    }
  },
  devolve14: {
    mesa: true,
    impede: podeDevolver,
    faz(situacao) {
      const { ficha, contas, eu } = situacao;
      const { tipo } = ataqueDesviado();
      COMBATE.desviou = null;
      gastaChi(situacao, 1);
      const dano = dadoArtesMarciais(ficha) + comSinal(contas.m.des);
      ataqueDoBotao(situacao, umInimigoPerto(eu, 18), { nome: 'Projétil devolvido', atributo: 'des', dano, tipo: tipo || 'perfurante' });
    }
  },
  mentetranquila: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (condicoesDe(eu).some(c => MENTE_TRANQUILA.includes(c)) ? '' : 'você não está enfeitiçado nem amedrontado.'),
    escolhas: ({ eu }) => MENTE_TRANQUILA.filter(c => condicoesDe(eu).includes(c)).map(c => [c, nomeDaCondicao(c)]),
    faz: ({ eu, escolha }) => restauraCondicao(eu.id, escolha, 'Mente Tranquila')
  },
  defesasuperior: {
    mesa: true,
    impede: pedeChi(3),
    faz(situacao) {
      gastaChi(situacao, 3);
      pedeCondicoes([situacao.eu.id], [], 'Defesa Superior', resistePorUmMinuto(situacao.eu));
    }
  },
  corpovazio: {
    eco: 'ac',
    mesa: true,
    impede: pedeChi(4),
    faz(situacao) {
      gastaChi(situacao, 4);
      pedeCondicoes([situacao.eu.id], ['invisivel'], 'Corpo Vazio', resistePorUmMinuto(situacao.eu));
    }
  }
});
/* exported efeitoDaFera, gastaComAForma, formaImpedeMagia, encerraFormaDeQuemCaiu, metalQueimaQuemSegura */
