/* ================= PODERES QUE AINDA SE RESOLVIAM À MÃO: o que os botões de 40-ficha/259 fazem ================= */

/* ---- Alterar-se ---- */
const NOTA_DA_FORMA = {
  [FORMAS_DE_ALTERAR.agua]: 'respira na água e nada com o seu deslocamento',
  [FORMAS_DE_ALTERAR.aparencia]: 'muda de rosto, voz e altura; não muda os seus números',
  [FORMAS_DE_ALTERAR.armas]: 'garras, presas ou chifres: a arma está nos seus ataques'
};
EFEITO_MAGIA['alterar-se'] = { cond: [], quando: 'sempre', eu: 2 };
MAGIAS_COM_ESCOLHA['alterar-se'] = {
  q: 'Qual forma?',
  op: Object.fromEntries(Object.entries(NOTA_DA_FORMA).map(([forma, nt]) => [forma, { quando: 'sempre', eu: 2, nt }]))
};
/* ao conjurar (comecaConcentracao, 161): a ficha é salva por quem chama */
function guardaFormaAlterada(ficha, magia, doLivro) {
  if (magia === ALTERAR_SE) ficha.formaAlterada = (doLivro && doLivro.tpE) || '';
}

/* ---- magias guardadas: já pagas, esperam a hora de acontecer ---- */
/* as formas de pagar cada magia pronta, como escolhas [["posição:modo:círculo", rótulo]]. Círculo maior só para magia que cresce */
function magiasQueDaParaGuardar({ ficha, contas }, { ate = 9, serve = () => true } = {}) {
  const espacos = espacosLivres(ficha, contas)
    .map(espaco => (String(espaco)[0] === 'p' ? { modo: 'pact', lv: +String(espaco).slice(1) } : { modo: 'slot', lv: +espaco }))
    .filter(({ lv }) => lv <= ate);
  return (ficha.magias || []).flatMap((magia, i) => {
    const doLivro = magiaDoCatalogo(ficha, magia.nome);
    if (!(+magia.nv > 0) || magia.prep === false || !doLivro || !serve(doLivro, magia)) return [];
    const servem = espacos.filter(({ lv }) => lv >= +magia.nv);
    return (doLivro.up ? servem : servem.slice(0, 1)).map(({ modo, lv }) => [
      `${i}:${modo}:${lv}`,
      `${magia.nome} (${lv}º${modo === 'pact' ? ', pacto' : ''})`
    ]);
  });
}
/* gasta o espaço e devolve { nome, lv } */
function pagaParaGuardar(ficha, escolha) {
  const [i, modo, lv] = String(escolha).split(':');
  if (modo === 'pact') ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
  else ficha.slots = { ...ficha.slots, [lv]: (+(ficha.slots || {})[lv] || 0) + 1 };
  return { nome: ficha.magias[+i].nome, lv: +lv };
}
/* conjura sem gastar nada; false se a magia já não está na ficha */
function conjuraAGuardada({ nome, lv }, tipo) {
  const i = (fichaAberta().magias || []).findIndex(magia => magia.nome === nome);
  if (i < 0) {
    mostraAviso(nome + ' não está mais na sua lista de magias.');
    return false;
  }
  COMBATE.tpE = tipo ? { i, t: tipo, ok: 1 } : null;
  conjuraMagia(i, 'free', lv);
  return true;
}
const tiposDaGuardada = (ficha, { nome }) => (tipoPergunta(magiaDoCatalogo(ficha, nome)) || []).map(tipo => [tipo, tipo]);
/* a conta e a magia da arma não passam de um descanso (descansoDosNovosOficiais, 248) */
function perdeMagiaGuardada(ficha) {
  delete ficha.contaCinzenta;
  delete ficha.magiaNaArma;
}
const tempoDeConjurar = ({ ficha, escolha }) => {
  const magia = ficha.magias[+String(escolha).split(':')[0]];
  const { t: tempo = '' } = magiaDoCatalogo(ficha, magia.nome) || {};
  return /b[ôo]nus/i.test(tempo) ? 'bo' : /rea[çc]/i.test(tempo) ? 're' : 'ac';
};
const semMagiaParaGuardar = 'nenhuma magia pronta com espaço livre serve.';

/* ---- a magia na arma ---- */
const EM_AREA = /esfera|cone|linha|cubo|cilindro|emana|raio de|todos|criaturas/i;
const opcoesDaArma = ficha => {
  const { classe, alvoUnico } = poderQueGuardaNaArma(ficha);
  return {
    serve: (doLivro, magia) =>
      (doLivro.kind === 'ATQ' || !!ATRIBUTO_DA_SIGLA[doLivro.kind]) &&
      (!classe || (magia.cls || classe) === classe || doLivro.cl.includes(classe)) &&
      (!alvoUnico || !(areaDaMagia(ficha, doLivro, magia) || EM_AREA.test(doLivro.res)))
  };
};
/* o primeiro acerto com arma solta a magia em quem foi atingido (depoisDoDanoDosLivros, 208) */
function soltaMagiaDaArma({ alvos = [], atq, fl }, ficha) {
  const guardada = ficha.magiaNaArma;
  const [alvo] = alvos;
  const deMagia = String(fl || '').includes('s'); // 'ms': dano de magia, não de arma (danoDoAtaqueMagico, 161)
  if (!guardada || !atq || !alvo || deMagia) return;
  mudaFicha(aberta => delete aberta.magiaNaArma);
  const { vantagem, n } = poderQueGuardaNaArma(ficha) || {};
  const marcadosAntes = [...MAPA.alvos];
  setTimeout(() => {
    marcaAlvos([alvo]);
    avisaNaMesa('✨ ' + (n || 'Magia na arma') + ': ' + esc(nomeDaMagiaGuardada(guardada)) + ' em ' + esc(nomeVisto(MAPA.toks.get(alvo))) + '.');
    // com vantagem (Encantar Lâmina): o ataque mágico ainda rola; a salvaguarda é com desvantagem
    COMBATE.daArma = { vantagem: !!vantagem, n };
    conjuraAGuardada(guardada, guardada.tipo);
    COMBATE.daArma = null;
    if (marcadosAntes.length > 1) setTimeout(() => marcaAlvos(marcadosAntes), 1200);
  }, 500);
}
/* o que a salvaguarda pedida leva (salvaguardaContraMagia, 161) */
const desvantagemDaArma = () => (COMBATE.daArma && COMBATE.daArma.vantagem ? { des: [...MAPA.alvos], desN: COMBATE.daArma.n } : {});
/* a magia de ataque guardada acerta junto com a arma: vai direto para o dano. true = já resolvida (ataqueDaMagia, 161) */
function magiaDaArmaAcerta(conj) {
  const { daArma } = COMBATE;
  if (!daArma) return false;
  conj.comVantagem = daArma.vantagem;
  if (daArma.vantagem) return false;
  const alvos = [...MAPA.alvos];
  if (conj.efC) pedeCondicoes(alvos, conj.efC, conj.magia.nome, conj.efM);
  if (conj.dm) {
    window.rolaDanoNosAlvos({ ...danoDoAtaqueMagico(conj), alvos });
    window.aplicaDanoSozinho();
  }
  return true;
}

/* ---- Frenesi Embriagado ---- */
const FRENESI = 'Frenesi Embriagado';
const jaNoFrenesi = token => situacaoUsou(token, 'frenesi');
const inimigosDoFrenesi = eu => [...MAPA.toks.values()].filter(token => opostos(eu, token) && !semVida(token) && metrosEntre(eu, token) <= 1.6);

Object.assign(PASSOS_DOS_LIVROS, {
  mudaforma: {
    eco: 'ac',
    escolhas: ({ ficha }) =>
      Object.values(FORMAS_DE_ALTERAR)
        .filter(forma => forma !== formaAlteradaDe(ficha))
        .map(forma => [forma, forma]),
    faz({ eu, escolha }) {
      mudaFicha(ficha => (ficha.formaAlterada = escolha));
      if (!eu) return;
      const efs = efeitosDoToken(eu).map(efeito => (efeito.mag === ALTERAR_SE ? { ...efeito, nt: NOTA_DA_FORMA[escolha] } : efeito));
      salvaDadosDoToken(eu, { efs });
      avisaNaMesa('🎭 Alterar-se: ' + escolha.toLowerCase() + '.');
    }
  },
  nadorapido: {
    eco: 'bo',
    mesa: true,
    faz({ eu }) {
      gravaEconomia(eu, { dx: (+economiaDe(eu).dx || 0) + 1 });
      avisaNaMesa('💨 ' + esc(nomeVisto(eu)) + ' em disparada na água.');
    }
  },
  suspensao: {
    eco: tempoDeConjurar,
    impede: situacao => (magiasQueDaParaGuardar(situacao, { ate: 4 }).length ? '' : semMagiaParaGuardar),
    escolhas: situacao => magiasQueDaParaGuardar(situacao, { ate: 4 }),
    faz({ escolha }) {
      mudaFicha(ficha => (ficha.contaCinzenta = pagaParaGuardar(ficha, escolha)));
      mostraAviso('Magia presa na conta por 1 hora. Solte com uma ação.');
    }
  },
  soltaconta: {
    eco: 'ac',
    escolhas: ({ ficha }) => tiposDaGuardada(ficha, ficha.contaCinzenta),
    faz({ ficha, escolha }) {
      const guardada = ficha.contaCinzenta;
      mudaFicha(aberta => delete aberta.contaCinzenta);
      conjuraAGuardada(guardada, escolha);
    }
  },
  perdeconta: { eco: '', faz: () => mudaFicha(ficha => delete ficha.contaCinzenta) },
  guardanaarma: {
    eco: 'ac',
    impede: situacao => (magiasQueDaParaGuardar(situacao, opcoesDaArma(situacao.ficha)).length ? '' : semMagiaParaGuardar),
    escolhas: situacao => magiasQueDaParaGuardar(situacao, opcoesDaArma(situacao.ficha)),
    faz({ escolha }) {
      mudaFicha(ficha => {
        const guardada = pagaParaGuardar(ficha, escolha);
        const [primeiro] = tiposDaGuardada(ficha, guardada)[0] || [];
        ficha.magiaNaArma = { ...guardada, ...(primeiro ? { tipo: primeiro } : {}) };
      });
      mostraAviso('Magia guardada: sai no próximo acerto com arma.');
      if (fichaAberta().magiaNaArma.tipo) usaAcaoDoLivro('tipodaarma'); // Orbe Cromático e afins: qual tipo?
    }
  },
  tipodaarma: {
    eco: '',
    escolhas: ({ ficha }) => tiposDaGuardada(ficha, ficha.magiaNaArma),
    faz: ({ escolha }) => mudaFicha(ficha => (ficha.magiaNaArma = { ...ficha.magiaNaArma, tipo: escolha }))
  },
  largadaarma: { eco: '', faz: () => mudaFicha(ficha => delete ficha.magiaNaArma) },
  lamfantasma: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(1.5),
    escolhas: ({ ficha }) => armasPara(ficha, arma => /^Lâmina Mental/.test(arma.nome || '')),
    faz: situacao => golpeComArma(situacao, 'Lâmina Fantasma', { caFixa: 10 })
  },
  frenesibebado: {
    eco: '',
    mesa: true,
    impede({ eu, ficha }) {
      if (!economiaDe(eu).esq) return 'use antes a Defesa Paciente neste turno.';
      if (!armasPara(ficha, armaDesarmada).length) return 'a ficha não tem um ataque desarmado na lista de armas.';
      return '';
    },
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      if (!jaNoFrenesi(eu)) {
        situacaoMarca(eu, 'frenesi');
        COMBATE.frenesi = { turno: idDoTurnoAtual(eu), ids: [] };
        const { v: deslocamento } = deslocamentoDe(eu);
        pedeCondicoes([eu.id], [], FRENESI, { ...ateOFimDesteTurno(eu), vp: contas.desl || deslocamento });
      }
      const { ids } = COMBATE.frenesi || (COMBATE.frenesi = { ids: [] });
      const alvos = inimigosDoFrenesi(eu).filter(({ id }) => !ids.includes(id));
      if (!alvos.length) return avisaNaMesa('🍺 ' + FRENESI + ': ande até outros inimigos e use de novo.');
      const [[posicao]] = armasPara(ficha, armaDesarmada);
      const acertados = alvos.filter(alvo => {
        ids.push(alvo.id);
        return golpeDeArma(situacao, alvo, ficha.armas[+posicao], FRENESI);
      });
      if (acertados.length)
        pedeSalvaguarda({ alvos: idsDos(acertados), at: 'des', cd: cdDaClasse(contas, 'sab'), nome: FRENESI, cond: ['caido'], src: eu.id, ef: null });
    }
  }
});
