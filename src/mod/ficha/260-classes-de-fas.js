/* ================= CLASSES DE FÃS E DE PRESTÍGIO: o que os botões de 40-ficha/260 fazem ================= */

/* ---- salvaguardas (ajusteDaSalvaguarda, mod/mesa/130) ---- */
function salvaguardaDasClassesDeFas(token, { at: atributo }, vantagem) {
  const { f: ficha } = infoDoToken(token);
  if (!ficha || ehCpr(ficha)) return;
  if (atributo === 'car' && nivelNaClasse(ficha, 'acolito') >= 3) vantagem.v.push('Pele da Danação');
  // Defesas Calculadas (Acadêmico 14º): + INT contra o que ele consegue ver
  if (nivelNaClasse(ficha, 'academico') >= 14 && !condicoesDe(token).includes('cego'))
    vantagem.dd.push([String(Math.max(0, calcula(ficha).m.int)), 'Defesas Calculadas']);
}

/* ---- Místico: outras formas de pagar uma disciplina (usaPsionicaNaMesa, 257, e usaPsionico, 150) ---- */
/* os pontos especiais da Maestria valem até o fim do turno em que foram abertos */
function maestriaAberta(ficha) {
  const eu = SESSAO && tokenDaFichaAberta();
  const { pontos = 0, turno } = ficha.psiMaestria || {};
  return pontos > 0 && eu && turno === idDoTurnoAtual(eu) ? pontos : 0;
}
/* 'maestria', 'pv' ou 'psi': de onde sai o custo; tempo: 'ac', 'bo' ou outro */
function comoPagarPsi(ficha, custo, tempo) {
  if (!custo) return 'psi';
  if ((tempo === 'ac' || tempo === 'bo') && maestriaAberta(ficha) >= custo) return 'maestria';
  return ficha.consomePsi ? 'pv' : 'psi';
}
/* muda a ficha, sem salvar */
function pagaPsi(ficha, custo, forma) {
  if (forma === 'maestria') {
    ficha.psiMaestria = { ...ficha.psiMaestria, pontos: ficha.psiMaestria.pontos - custo };
    return;
  }
  if (forma === 'pv') {
    delete ficha.consomePsi;
    ficha.pv.atual = Math.max(0, (+ficha.pv.atual || 0) - custo);
    ficha.pv.consumido = (+ficha.pv.consumido || 0) + custo; // volta no descanso longo
    return;
  }
  ficha.res = { ...(ficha.res || {}), psi: (+(ficha.res || {}).psi || 0) + custo };
}

/* ---- Ataque Guiado (Lâmina Eterna 2º): o próximo acerto com arma ignora resistências (rolaDanoNosAlvos, mod/nucleo/900) ---- */
function golpeGuiado(pendente) {
  const ficha = pendente.atq && fichaAberta();
  const deMagia = String(pendente.fl || '')
    .split('!')[0]
    .includes('s');
  if (!ficha || !ficha.golpeGuiado || deMagia) return;
  const marcas = pendente.fl || '';
  pendente.fl = marcas + (marcas.includes('!') ? ',' : '!') + '*';
  mudaFicha(aberta => delete aberta.golpeGuiado);
}

/* ---- Golpe Acelerado (Fênix de Jade 9º): quanto custa conjurar (pedeAcaoParaConjurar, 160) ---- */
const tempoComGolpeAcelerado = (ficha, tempo) => (tempo === 'ac' && ficha.magiaAcelerada ? 'bo' : tempo);
function gastaGolpeAcelerado(ficha, tempo) {
  if (tempoComGolpeAcelerado(ficha, tempo) !== tempo) mudaFicha(aberta => delete aberta.magiaAcelerada);
}

const EXECUCAO = 'Execução Relâmpago';
Object.assign(PASSOS_DOS_LIVROS, {
  forcamente: {
    eco: '',
    escolhas: ({ ficha }) =>
      ['sab', ...SALVAGUARDAS_DA_MENTE].filter(atributo => atributo !== (ficha.forcaMente || 'sab')).map(atributo => [atributo, atributo.toUpperCase()]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        if (escolha === 'sab') delete ficha.forcaMente;
        else ficha.forcaMente = escolha;
      })
  },
  consomepsi: { eco: '', faz: () => mudaFicha(ficha => (ficha.consomePsi = 1)) },
  maestriapsi: {
    eco: 'ac',
    mesa: true,
    faz({ eu, ficha }) {
      const pontos = nivelNaClasse(ficha, 'mistico') >= 15 ? 11 : 9;
      mudaFicha(aberta => (aberta.psiMaestria = { pontos, turno: idDoTurnoAtual(eu) }));
      mostraAviso('🧠 ' + pontos + ' pontos especiais até o fim do turno: use as disciplinas agora.');
    }
  },
  seguirinimigo: avisoNaMesa('re', '🏴 Seguir o Inimigo: o pirata acompanha o alvo do duelo.'),
  mestreesgrima: {
    eco: '',
    mesa: true,
    impede: situacao => umMarcado(1.5)(situacao) || (economiaDe(situacao.eu).re ? '' : 'só depois de usar o Adepto em Esgrima como reação.'),
    escolhas: ({ ficha }) => armasPara(ficha, () => true),
    faz: situacao => golpeComArma(situacao, 'Mestre da Esgrima', { comOportunidades: true })
  },
  marcamorte: {
    eco: '',
    mesa: true,
    impede: umMarcado(180),
    faz: ({ eu }) =>
      pedeSalvaguarda({ alvos: idsDos(marcadosSemMim(eu)), at: 'con', cd: 15, nome: 'Marca da Morte', cond: ['incapacitado'], src: eu.id, ef: porUmMinuto(eu) })
  },
  ataqueguiado: { eco: 'bo', faz: () => mudaFicha(ficha => (ficha.golpeGuiado = 1)) },
  ilhatemporal: {
    eco: 're',
    mesa: true,
    impede: umMarcado(180),
    escolhas: ({ ficha }) => armasPara(ficha, () => true),
    faz(situacao) {
      const [alvo] = marcadosSemMim(situacao.eu);
      const arma = situacao.ficha.armas[+situacao.escolha];
      for (let golpe = quantosAtaques(situacao.ficha, arma); golpe > 0; golpe--) golpeDeArma(situacao, alvo, arma, 'Ilha Temporal');
    }
  },
  golpeacelerado: { eco: '', faz: () => mudaFicha(ficha => (ficha.magiaAcelerada = 1)) },
  execrelampago: {
    eco: '',
    mesa: true,
    impede({ eu }) {
      if (!economiaDe(eu).re) return 'você ainda tem a sua reação.';
      return efeitosDoToken(eu).some(({ n }) => n === EXECUCAO) ? 'já usou nesta rodada.' : '';
    },
    faz({ eu }) {
      gravaEconomia(eu, { re: undefined });
      pedeCondicoes([eu.id], [], EXECUCAO, { ...ateMeuProximoTurno(eu), livre: 1, nt: 'já usou a reação extra desta rodada' });
    }
  }
});
