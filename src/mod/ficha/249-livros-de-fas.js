/* ================= LIVROS DE FÃS: o que os botões de 40-ficha/249 fazem ================= */

/* ---- ganchos ---- */
/* Âncora Gestalt (Domínio da Mente 6º): + 2 em INT, SAB e CAR para o clérigo e aliados a 3 m. Presença Sedutora (Político 11º): humanoides a 9 m têm
   desvantagem contra os efeitos dele de enfeitiçar e amedrontar (ajusteDaSalvaguarda, mod/mesa/130) */
function salvaguardaPertoDosFas(token, { at: atributo, cond, src }, vantagem) {
  const temClerigo = perto => {
    if (opostos(perto, token) || metrosEntre(perto, token) > 3.1 || !estaDePe(perto)) return false;
    const { f: ficha } = infoDoToken(perto);
    return !!ficha && !ehCpr(ficha) && oficial('clerigo', 'exe_mentepsi', 6)(ficha);
  };
  if (['int', 'sab', 'car'].includes(atributo) && [...MAPA.toks.values()].some(temClerigo)) vantagem.dd.push(['2', 'Âncora Gestalt']);
  const fonte = src && MAPA.toks.get(src);
  const { f: politico } = (fonte && infoDoToken(fonte)) || {};
  const encanta = (cond || []).some(condicao => condicao === 'enfeiticado' || condicao === 'amedrontado');
  if (!encanta || !politico || ehCpr(politico) || !oficial('academico', 'sc_politico', 11)(politico)) return;
  if (/^humanoide/i.test(tipoDaCriatura(token)) && metrosEntre(fonte, token) <= 9.1) vantagem.d.push('Presença Sedutora');
}
/* Crítico Hemorrágico (Pistoleiro 18º): mais metade do dano no fim do próximo turno do alvo (depoisDoDanoDosLivros, mod/ficha/208) */
function criticoHemorragico(pendente, ficha, eu) {
  const [alvo] = pendente.alvos || [];
  const metade = Math.floor((+pendente.v || 0) / 2);
  if (!pendente.crit || !pendente.atq || !metade || !MAPA.toks.has(alvo) || !oficial('guerreiro', 'crm_pistoleiro', 18)(ficha)) return;
  const daArma = (ficha.armas || []).some(arma => ehArmaDeFogo(arma) && String(pendente.rotulo || pendente.label || '').includes(arma.nome));
  if (daArma)
    pedeCondicoes([alvo], [], 'Crítico Hemorrágico', {
      src: eu.id,
      n: 1,
      q: 'fim',
      anc: 'alvo',
      per: { e: String(metade), tp: String(pendente.tipo || '').split(';')[0], q: 'fim' }
    });
}
/* Espírito de Sacrifício (Vidente do Perdão 6º): magia com espaço cura o aliado mais ferido a 18 m no valor do círculo (pagaMagia, mod/ficha/161) */
function espiritoDeSacrificio(ficha, circulo) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || !oficial('xama', 'xm_perdao', 6)(ficha)) return;
  const falta = token => {
    const { pv } = infoDoToken(token);
    return pv ? pv[1] - pv[0] : 0;
  };
  const [ferido] = aliadosDoBotao(eu, 18)
    .filter(token => falta(token) > 0)
    .sort((a, b) => falta(b) - falta(a));
  if (ferido) aplicaDanoDe(eu.id, ferido.id, +circulo, '', 'Espírito de Sacrifício', true);
}
/* Vontade de Ferro (Licantropo 15º): táticas de matilha na forma híbrida (taticasDeMatilha, mod/ficha/208) */
const cacaEmMatilha = ficha => !!(ficha.dmgX || {}).hibrida && oficial('cacador', 'bh_licantropo', 15)(ficha);

/* ---- passos ---- */
const armaDesarmada = arma => /desarmad|punho|artes marciais/i.test(arma.nome || '');
const DESARMADOS = ['tecbebado', 'relampazul'];
const HIGHLANDER = 'Highlander';
function maisUmaRodadaDeHighlander(eu) {
  const efs = efeitosDoToken(eu).map(efeito => (String(efeito.n).startsWith(HIGHLANDER) ? { ...efeito, rest: (+efeito.rest || 0) + 1 } : efeito));
  salvaDadosDoToken(eu, { efs });
}
const umaVezPorTurno =
  id =>
  ({ eu }) =>
    iniciativaLigada() && situacaoUsou(eu, id) ? 'só uma vez por turno.' : '';
const LUNAR = 'Mente de Duas Luas';
/* o que cada dose faz; a CD é a das magias de bruxo */
const DOSES_DA_BRUXA = {
  cura: 'Progenitora: cura 2d4 + CAR',
  temp: 'Progenitora: PV temporários (4 × círculo do pacto)',
  fascina: 'Donzela: CAR ou fascinado',
  sono: 'Velha: CAR ou dorme',
  medo: 'Velha: CAR ou amedrontado',
  amor: 'Velha: CAR ou apaixonado'
};
const CONDICAO_DA_DOSE = { fascina: 'enfeiticado', sono: 'inconsciente', medo: 'amedrontado', amor: 'enfeiticado' };
function serveADose(situacao) {
  const { eu, contas, escolha } = situacao;
  const nome = 'Infusão da Bruxa';
  if (escolha === 'cura') return aplicaDanoDe(eu.id, aliadoOuEu(eu, 1.5).id, Math.max(1, rolaExpressao('2d4' + comSinal(contas.m.car)).total), '', nome, true);
  if (escolha === 'temp') return aplicaDanoDe(eu.id, aliadoOuEu(eu, 1.5).id, 4 * ((contas.pact || {}).l || 1), 'temp', nome, true);
  const alvo = umInimigoPerto(eu, 1.5);
  if (!alvo) return mostraAviso(nome + ': marque (🎯) quem bebe, a até 1,5 m.');
  pedeSalvaguarda({ alvos: [alvo.id], at: 'car', cd: cdDeMagiaDa(contas, 'bruxo'), nome, cond: [CONDICAO_DA_DOSE[escolha]], src: eu.id, ef: porUmMinuto(eu) });
}
const FORMAS_PERFEITAS = {
  coracao: 'Coração Forjado: reação, + SAB na CA',
  manto: 'Manto do Pesadelo: até 3 marcados a 9 m',
  viajante: 'Lâmina do Viajante: 1d8 de veneno e CON',
  fera: 'Tocado pela Fera: Rajada com 3 ataques e vantagem'
};
function assumeFormaPerfeita(situacao) {
  const { eu, ficha, contas, escolha } = situacao;
  // é uma escolha só: a Rajada da fera fica ligada até a pessoa usar outra forma (rajadaEDaFera, 40-ficha/263)
  mudaFicha(f => {
    f.formaPerfeita = escolha;
  });
  if (escolha === 'fera') return avisaNaMesa('🐾 Tocado pela Fera: a sua Rajada de Golpes tem três ataques, com vantagem.');
  if (escolha === 'coracao') return pedeCondicoes([eu.id], [], 'Coração Forjado', { ...ateMeuProximoTurno(eu), ca: Math.max(1, contas.m.sab) });
  const alvos = marcadosNoAlcance(eu, 9);
  if (!alvos.length) return mostraAviso('Forma Perfeita: marque (🎯) os alvos a até 9 m.');
  if (escolha === 'manto')
    return alvos.slice(0, 3).forEach(alvo => aplicaDanoDe(eu.id, alvo.id, Math.floor(nivelNaClasse(ficha, 'monge') / 2), 'psíquico', 'Manto do Pesadelo'));
  fereUm(situacao, '1d8', 'veneno', 'Lâmina do Viajante');
  testeDe(situacao, [alvos[0]], 'sab', { at: 'con', nome: 'Lâmina do Viajante', cond: ['envenenado'], ef: ateMeuProximoTurno(eu, true) });
}
const ghaalServe = arma => arma.ativa !== false && alcanceDaArma(arma).t === 'cac' && !armaDesarmada(arma);

GOLPES_DOS_FAS.forEach(([id, , , , eco, nome]) => {
  const serve = DESARMADOS.includes(id) ? armaDesarmada : () => true;
  PASSOS_DOS_LIVROS[id] = {
    eco,
    mesa: true,
    impede: situacao => umMarcado(180)(situacao) || (eco ? '' : umaVezPorTurno(id)(situacao)),
    escolhas: ({ ficha }) => armasPara(ficha, serve),
    faz(situacao) {
      situacaoMarca(situacao.eu, id);
      if (id === 'tecbebado') pedeCondicoes([situacao.eu.id], [], nome, { ...ateOFimDesteTurno(situacao.eu), vp: 3 });
      golpeComArma(situacao, nome, { comOportunidades: true });
    }
  };
});
Object.assign(PASSOS_DOS_LIVROS, {
  /* Warcraft */
  aspectocav: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Aspecto dos Cavaleiros', { ...porMinutos(eu, 10), livre: 1, nt: 'usa qualquer runa' })
  },
  auraportador: { mesa: true, faz: ({ eu }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 9).id, rolaExpressao('1d6').total, '', 'Aura do Portador da Luz', true) },
  libertasag: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Libertação Sagrada', { ...porMinutos(eu, 10), livre: 1, nt: 'luz do sol na aura' })
  },
  libertacura: {
    mesa: true,
    impede: ({ eu }) => (efeitosDoToken(eu).some(efeito => efeito.n === 'Libertação Sagrada') ? '' : 'use a Libertação Sagrada primeiro.'),
    faz: ({ eu, contas }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 9).id, Math.max(1, contas.m.car + contas.pb), '', 'Libertação Sagrada', true)
  },
  /* Tal'Dorei */
  duasluas: {
    mesa: true,
    impede: ({ ficha }) => (ficha.conc ? '' : 'concentre-se na primeira magia antes.'),
    faz: ({ eu, ficha }) =>
      pedeCondicoes([eu.id], [], LUNAR, {
        ...porUmaHora(eu),
        livre: 1,
        nt: 'mantém ' + ficha.conc + ' e mais uma; concentração com desvantagem, e se falhar perde as duas'
      })
  },
  aprimorasig: {
    eco: 're',
    mesa: true,
    escolhas({ ficha }) {
      const recurso = recursoPorNome(ficha, ['Aprimoramento: salvaguarda']);
      return [['teste', 'Teste de FOR, DES ou CON'], ...(recurso && usosQueSobram(ficha, recurso) > 0 ? [['salva', 'Salvaguarda de FOR, DES ou CON']] : [])];
    },
    faz({ eu, ficha, escolha }) {
      const nome = 'Aprimoramento Sigílico';
      if (escolha === 'teste') return pedeCondicoes([eu.id], [], nome, { ...ateOFimDesteTurno(eu), livre: 1, tk: 'for des con' });
      gastaRecurso(recursoPorNome(ficha, ['Aprimoramento: salvaguarda']).id);
      pedeCondicoes([eu.id], [], nome, { ...ateMeuProximoTurno(eu), sm: 1, uds: 1, nt: 'só em FOR, DES ou CON' });
    }
  },
  inscricoes: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Inscrições Manifestas', { ...porUmMinuto(eu), livre: 1, nt: 'glifos e armadilhas a 18 m brilham' })
  },
  canalsangue: {
    mesa: true,
    impede: ({ ficha, contas }) => ((+ficha.pv.atual || 0) < contas.pv ? '' : 'só com os PV abaixo do máximo.'),
    escolhas: () => [1, 2, 3, 4, 6, 10, 20].map(dados => [String(dados), 'Até ' + 50 * dados + ' PO: ' + dados + 'd10']),
    // sem tipo: nenhuma resistência reduz
    faz: ({ eu, escolha }) => aplicaDanoDe(eu.id, eu.id, rolaExpressao(escolha + 'd10').total, '', 'Canalização de Sangue')
  },
  /* Runeterra e Explorando Eberron */
  visaoaura: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(36),
    faz(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 36);
      const ef = { src: situacao.eu.id, n: 14400, q: 'ini', anc: 'src', livre: 1, loc: 1, nt: 'você sabe os PV, as intenções e onde está' };
      testeDe(situacao, [alvo], 'sab', { at: 'sab', nome: 'Visão da Aura', cond: [], ef });
    }
  },
  vozcomando: {
    eco: 're',
    mesa: true,
    impede: ({ eu }) =>
      aliadosMarcados(eu, 36).some(token => efeitosDoToken(token).some(efeito => efeito.bi)) ? '' : 'marque (🎯) um aliado com o seu dado de Inspiração.',
    faz({ eu }) {
      const aliado = aliadosMarcados(eu, 36).find(token => efeitosDoToken(token).some(efeito => efeito.bi));
      const inspiracao = efeitosDoToken(aliado).find(efeito => efeito.bi);
      tiraEfeito(aliado.id, [inspiracao.id]);
      pedeCondicoes([aliado.id], [], 'Voz de Comando', {
        ...ateOFimDesteTurno(eu),
        dm: '+1' + String(inspiracao.bi).replace(/^1/, ''),
        uma: 1,
        nt: 'mais um ataque com arma'
      });
      avisaNaMesa('🎵 Voz de Comando: ' + esc(nomeVisto(aliado)) + ' faz mais um ataque com arma, com o dado no dano.');
    }
  },
  formaperf: {
    mesa: true,
    escolhas: () => Object.entries(FORMAS_PERFEITAS),
    eco: ({ escolha }) => (escolha === 'coracao' ? 're' : ''),
    faz: assumeFormaPerfeita
  },
  ghaal: {
    impede: ({ ficha }) => ((ficha.armas || []).some(ghaalServe) ? '' : 'a ficha não tem arma corpo a corpo.'),
    escolhas: ({ ficha }) => (ficha.armas || []).filter(ghaalServe).map(({ nome }) => [nome, nome]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.armaGhaal = escolha;
      })
  },
  ghaalperf: {
    escolhas: () => [['mente firme', 'Mente firme: resiste a psíquico'], ...ESSENCIAS_DO_GHAAL.map(tipo => [tipo, '+ 1d6 de ' + tipo])],
    faz({ eu, escolha }) {
      const nome = 'Arma Perfeita';
      mudaFicha(ficha => {
        ficha.ghaalEssencia = escolha;
      });
      if (!eu) return;
      tiraEfeitoPeloNome(eu, nome);
      tiraEfeitoPeloNome(eu, nome + ' (coragem)');
      if (ESSENCIAS_DO_GHAAL.includes(escolha)) return;
      pedeCondicoes([eu.id], [], nome, { ...ATE_O_DESCANSO(eu), res: 'psíquico', ic: 'enfeiticado' });
      pedeCondicoes([eu.id], [], nome + ' (coragem)', { ...ATE_O_DESCANSO(eu), ic: 'amedrontado' });
    }
  },
  /* Bruxa-Rainha e Aranha */
  infusaobruxa: { mesa: true, escolhas: () => Object.entries(DOSES_DA_BRUXA), faz: serveADose },
  curaaranha: { ...PASSOS_DOS_LIVROS.curafera },
  conjmaiores: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) as criaturas que você conjurou.'),
    faz: ({ eu }) => aliadosMarcados(eu, 36).forEach(token => aplicaDanoDe(eu.id, token.id, 30, 'temp', 'Conjurações Maiores', true))
  },
  /* Lâmina Wuju */
  highlander: {
    eco: 'bo',
    mesa: true,
    custo: () => 2,
    faz({ eu }) {
      mudaFicha(ficha => {
        delete ficha.highPausa; // a Meditação pode segurar a contagem de novo (251)
      });
      pedeCondicoes([eu.id], [], HIGHLANDER, { src: eu.id, n: 3, q: 'ini', anc: 'src', vp: 3, ic: 'agarrado', nt: 'nada reduz o seu deslocamento' });
      pedeCondicoes([eu.id], [], HIGHLANDER + ' (sem contido)', { src: eu.id, n: 3, q: 'ini', anc: 'src', ic: 'contido' });
    }
  },
  highmais: {
    mesa: true,
    impede: ({ eu }) => (efeitosDoToken(eu).some(efeito => efeito.n === HIGHLANDER) ? umaVezPorTurno('highmais')({ eu }) : 'ative o Highlander primeiro.'),
    faz({ eu }) {
      situacaoMarca(eu, 'highmais');
      maisUmaRodadaDeHighlander(eu);
    }
  },
  cacadaimpl: {
    impede: ({ eu }) => (eu ? umaVezPorTurno('cacadaimpl')({ eu }) : ''),
    faz({ eu, ficha }) {
      if (eu) situacaoMarca(eu, 'cacadaimpl');
      const pontos = recursoPorNome(ficha, ['Pontos Wuju']);
      if (pontos) devolveUsos(pontos.id, 1);
    }
  },
  /* Caçador de Sangue e Ninja */
  metabestranho: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Metabolismo Estranho', { ...porUmMinuto(eu), livre: 1, nt: 'sem o efeito colateral de um mutagênico' })
  },
  sifaoalmas: {
    faz: () =>
      mudaFicha(ficha => {
        if (+ficha.pactUsed > 0) ficha.pactUsed--;
        else {
          const circulo = Object.keys(ficha.slots)
            .filter(nivel => +ficha.slots[nivel] > 0)
            .pop();
          ficha.slots[circulo]--;
        }
      })
  },
  visaofant: {
    mesa: true,
    faz({ eu }) {
      const nome = 'Visão Fantasmagórica';
      mudaFicha(ficha => {
        ficha.conc = nome;
      });
      pedeCondicoes([eu.id], [], nome, { ...porUmMinuto(eu), vo: 1, conc: 1, mag: nome, nt: 'vê o Etéreo' });
    }
  },
  /* Místico, Pirata, Cavaleiro do Dragão, Espadachim Espiritual e Cozinheiro */
  ondapsi: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Onda Psiônica', { ...ateMeuProximoTurno(eu), sm: -1, uds: 1 })
  },
  ataquenocivo: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Ataque Nocivo', { ...ateMeuProximoTurno(eu), sm: -1, uds: 1 })
  },
  auraterrivel: {
    mesa: true,
    impede: ({ eu }) => (marcadosNoAlcance(eu, 36).length ? '' : 'marque (🎯) os inimigos a até 36 m.'),
    escolhas: () => [
      ['lealdade', 'Juram lealdade por 1 hora'],
      ['dano', 'Sofrem 6d12 psíquico']
    ],
    faz({ eu, contas, escolha }) {
      const alvos = marcadosNoAlcance(eu, 36).slice(0, 5 + Math.max(0, contas.m.car));
      if (escolha === 'lealdade')
        return pedeCondicoes(idsDos(alvos), ['enfeiticado'], 'Aura Terrível', { ...porUmaHora(eu), nt: '12d12 psíquico quando acabar' });
      const { total } = rolaExpressao('6d12');
      alvos.forEach(alvo => aplicaDanoDe(eu.id, alvo.id, total, 'psíquico', 'Aura Terrível'));
    }
  },
  interlend: {
    eco: 're',
    mesa: true,
    impede: umMarcado(1.5),
    faz: ({ eu }) => avisaNaMesa('🐉 Interferência Lendária: ' + esc(nomeVisto(umInimigoPerto(eu, 1.5))) + ' perde a ação ou resistência lendária.')
  },
  canalizadrag: {
    mesa: true,
    escolhas: () => [1, 2, 3, 4, 5, 6, 7].map(carisma => [String(carisma), 'CAR do dragão: +' + carisma]),
    faz: ({ eu, escolha }) => pedeCondicoes([eu.id], [], 'Poder do Dragão', { ...porUmMinuto(eu), dm: '+' + escolha })
  },
  caminhasomb: {
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], ['invisivel'], 'Caminhante das Sombras', {
        ...ateMeuProximoTurno(eu),
        nt: 'está no Plano das Sombras: só volta no seu próximo turno'
      })
  },
  impulsaoarc: {
    eco: 're',
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => avisaNaMesa('✨ Impulsão Arcana: conjure agora uma magia em ' + esc(nomeVisto(umInimigoPerto(eu, 36))) + '.')
  }
});

/* exported salvaguardaPertoDosFas, criticoHemorragico, espiritoDeSacrificio, cacaEmMatilha */

/* cura mágica a mais em quem recebe: Mais Denso que Água (curaNosPv, mod/mesa/131) */
const curaAMais = (ficha, contas, de) => (oficial('mago', 'tdr_sangue', 14)(ficha) && MAGIAS_DND.porNome[String(de || '').toLowerCase()] ? contas.pb : 0);
