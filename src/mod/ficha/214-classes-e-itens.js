/* ---------- Características de classe e itens mágicos: o que cada botão faz ----------
   Botões e contas em 40-ficha/214; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* Talento Confiável (ladino, 11º em 2014 / 7º em 2024) e Língua de Prata (bardo da Eloquência): d20 de 9 ou menos vale 10.
   Chamada por act.skr (mod/ficha/900) */
function pisoDaPericia(ficha, pericia) {
  const proficiente = +(ficha.skills || {})[pericia] >= 1;
  const confiavel = proficiente && daClasse('ladino', 11, 7)(ficha);
  const eloquente = (pericia === 'pers' || pericia === 'enga') && deSuplemento('bardo', 'eloquencia', 3)(ficha);
  if ((ficha.dmgX || {}).labia && ['pers', 'enga', 'inti', 'atua'].includes(pericia)) return { min: 15 }; // magia Lábia (mod/ficha/219)
  return confiavel || eloquente ? { min: 10 } : {};
}
/* Bote Instintivo (bárbaro 7º em 2024): meio deslocamento a mais ao entrar em fúria (aoEntrarEmFuria, mod/ficha/190) */
function boteInstintivo(ficha) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || !iniciativaLigada() || ficha.sis === '2014' || !daClasse('barbaro', 7)(ficha)) return;
  gravaEconomia(eu, { dx: (+economiaDe(eu).dx || 0) + 0.5 });
  avisaNaMesa('🌀 Bote Instintivo: ande mais metade do seu deslocamento neste turno.');
}
/* gasta um espaço da escolha ('3' ou 'p5' do pacto) e devolve um uso do recurso */
function trocaEspacoPorUso(espaco, recurso) {
  mudaFicha(ficha => {
    if (espaco.startsWith('p')) ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
    else ficha.slots[espaco] = (+ficha.slots[espaco] || 0) + 1;
    ficha.res[recurso] = Math.max(0, (+ficha.res[recurso] || 0) - 1);
  });
}
const trocaDeEspaco = recurso => ({
  impede: situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
  escolhas: espacosDeMagia,
  faz: ({ escolha }) => trocaEspacoPorUso(escolha, recurso)
});
function tiraCargas(ficha, chave, quantas) {
  const item = cargasDaArma(ficha, chave);
  if (item) item.cg = Math.max(0, +item.cg - quantas);
}
const gastaCargas = (chave, quantas) => mudaFicha(ficha => tiraCargas(ficha, chave, quantas));

/* habilidade de item que pede salvaguarda dos marcados (usaPoder, 10-nucleo/050).
   poder.sv: { at, cd, dano, tipo, metade, cond, rep, n, m } */
function salvaguardaDoItem(poder, nome, token, item) {
  const alvos = token ? idsDos(marcadosSemMim(token)) : [];
  if (!alvos.length) return mostraAviso(nome + ': marque (🎯) os alvos e peça a salvaguarda na mesa (CD ' + poder.sv.cd + ').');
  const { at, cd, dano, metade, cond = [], rep, n, m, sempre } = poder.sv,
    tipo = poder.sv.tipo === 'sopro' ? tipoDoSopro(item) : poder.sv.tipo; // Arma da Fúria do Dragão: o tipo escolhido na arma (40-ficha/197)
  // sempre: o dano entra passando ou não; a salvaguarda é só contra a condição (Amuleto de Sangue)
  if (sempre) alvos.forEach(id => danoAplica(id, rolaExpressao(dano).total, tipo, nome));
  pedeSalvaguarda({
    alvos,
    at,
    cd,
    nome,
    cond,
    src: token.id,
    ...(dano && !sempre ? { dano: { expr: dano, tipo, metade: !!metade } } : {}),
    ...(cond.length || m ? { ef: { src: token.id, ...(n ? { n, q: 'ini', anc: 'src' } : {}), ...(rep ? { rep: { at, cd } } : {}), ...(m || {}) } } : {})
  });
}

const CONDICOES_DA_AUTORRESTAURACAO = ['enfeiticado', 'amedrontado', 'envenenado'];
Object.assign(PASSOS_DOS_LIVROS, {
  fonteinsp: trocaDeEspaco('insp'),
  ressurgeforma: trocaDeEspaco('forma'),
  mentetatica: {
    faz() {
      const { total } = rolaExpressao('1d10');
      mostraRolagem({ label: 'Mente Tática', total: '+' + total, det: 'some ao teste que falhou; se ainda falhar, recupere o uso de Retomar o Fôlego' });
    }
  },
  quedalenta: {
    eco: 're',
    numero: 'Quanto dano de queda você sofreria?',
    faz({ ficha, eu, escolha }) {
      const resto = Math.max(0, +escolha - 5 * nivelNaClasse(ficha, 'monge'));
      if (!resto) return mostraAviso('Queda Lenta: você não sofre dano da queda.');
      if (eu) return aplicaDanoDe(eu.id, eu.id, resto, 'concussão', 'Queda');
      mudaFicha(f => {
        f.pv.atual = Math.max(0, (+f.pv.atual || 0) - resto);
      });
      mostraAviso('Queda Lenta: você sofre ' + resto + ' de concussão.');
    }
  },
  autorrestaura: {
    mesa: true,
    impede: ({ eu }) => (condicoesDe(eu).some(c => CONDICOES_DA_AUTORRESTAURACAO.includes(c)) ? '' : 'você não está enfeitiçado, amedrontado nem envenenado.'),
    escolhas: ({ eu }) => CONDICOES_DA_AUTORRESTAURACAO.filter(c => condicoesDe(eu).includes(c)).map(c => [c, nomeDaCondicao(c)]),
    faz: ({ eu, escolha }) => restauraCondicao(eu.id, escolha, 'Autorrestauração')
  },
  cajadogolpe: {
    mesa: true,
    impede: umMarcado(3),
    escolhas: ({ ficha }) => ['1', '2', '3'].filter(n => +n <= cargasDaArma(ficha, 'cajado_golpe').cg).map(n => [n, n + 'd6']),
    faz(situacao) {
      gastaCargas('cajado_golpe', +situacao.escolha);
      fereUm(situacao, situacao.escolha + 'd6', 'energia', 'Cajado do Golpe');
    }
  },
  paralisa: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz({ eu }) {
      gastaCargas('varinha_paralisia', 1);
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'con',
        cd: 15,
        nome: 'Varinha da Paralisia',
        cond: ['paralisado'],
        src: eu.id,
        ef: { ...porUmMinuto(eu), rep: { at: 'con', cd: 15 } }
      });
    }
  }
});

/* Escudo Apanha-Flechas: ataques à distância contra quem o segura têm −2 (o +2 na CA), sem gastar nada (vantagemNoAtaque, mod/mesa/060) */
function escudoApanhaFlechas(alvo, alcance) {
  const ficha = alvo && alcance && alcance.t === 'dist' && infoDoToken(alvo).f;
  return !!ficha && itemVestido(ficha, 'escudo_flechas');
}
