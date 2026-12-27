/* ---------- Marcas do Dragão: o que os botões fazem e o que a evolução muda ao conjurar pela marca ----------
   As contas e os botões estão em app/40-ficha/230. */

/* gasta dados de vida da ficha, dos maiores para os menores; devolve o total rolado, ou null se faltarem dados */
function rolaDadosDeVida(quantos) {
  const ficha = fichaAberta();
  const livres = ficha.classes
    .map((classe, i) => ({ i, faces: +(CLASSES[classe.c] || {}).d || 8, sobra: dadosDeVidaDaClasse(ficha, i) - (+(ficha.hd || {})[i] || 0) }))
    .filter(dado => dado.sobra > 0)
    .sort((a, b) => b.faces - a.faces)
    .flatMap(dado => Array(dado.sobra).fill(dado));
  if (livres.length < quantos) return null;
  const usados = livres.slice(0, quantos);
  mudaFicha(f => {
    f.hd = { ...(f.hd || {}) };
    usados.forEach(({ i }) => (f.hd[i] = (+f.hd[i] || 0) + 1));
  });
  return usados.reduce((soma, { faces }) => soma + sorteiaFace(faces), 0);
}
const dadosDeVidaSobrando = ficha => ficha.classes.reduce((soma, _, i) => soma + Math.max(0, dadosDeVidaDaClasse(ficha, i) - (+(ficha.hd || {})[i] || 0)), 0);
const temDadoDeVida = ({ ficha }) => (dadosDeVidaSobrando(ficha) ? '' : 'você não tem dados de vida.');
function ganhaTemporarios(valor, de) {
  let texto = '';
  mudaFicha(f => (texto = ganhaPvTemporario(f, valor, de).txt));
  return texto;
}

/* a exaustão do token cai 1 nível; quem não é meu recebe o aviso */
function aliviaExaustao(token) {
  if (!condicoesDe(token).includes('exausto')) return;
  if (!podeMexerNoToken(token)) return avisaNaMesa('✨ ' + esc(nomeVisto(token)) + ' perde 1 nível de exaustão: ajuste no token.');
  const nivel = Math.max(1, +(token.dados || {}).exa || 1);
  salvaDadosDoToken(token, nivel > 1 ? { exa: nivel - 1 } : { exa: undefined, cond: condicoesDe(token).filter(c => c !== 'exausto') });
}
const porUmaHoraDaMarca = eu => ({ src: eu.id, n: 600, q: 'ini', anc: 'src' });
const outrosAliados = (eu, quantos) =>
  aliadosDoBotao(eu, 9)
    .filter(token => token.id !== eu.id)
    .slice(0, quantos);
/* só os aliados que a pessoa marcou (🎯): a escolha é dela */
const aliadosEscolhidos = (eu, quantos) =>
  tokensMarcados()
    .filter(token => token.id !== eu.id && !opostos(token, eu) && metrosEntre(eu, token) <= 9.1)
    .slice(0, quantos);

function naoEhBicho({ eu }) {
  const alvo = umInimigoPerto(eu, 9);
  if (!alvo) return 'marque (🎯) uma criatura a até 9 m.';
  const tipo = tipoDaCriaturaDoToken(alvo);
  return !tipo || ehDoTipo(tipo, 'Fera') || ehDoTipo(tipo, 'Besta') || ehDoTipo(tipo, 'Monstruosidade') ? '' : 'só funciona em feras e monstruosidades.';
}

Object.assign(PASSOS_DOS_LIVROS, {
  marcainspira: {
    impede: temDadoDeVida,
    escolhas: ({ ficha }) =>
      dadosDeVidaSobrando(ficha) > 1
        ? [
            ['1', '1 dado de vida'],
            ['2', '2 dados de vida']
          ]
        : [['1', '1 dado de vida']],
    faz({ eu, contas, escolha }) {
      const total = rolaDadosDeVida(+escolha || 1);
      const texto = ganhaTemporarios(Math.max(1, total + contas.m.con), 'Marca da Inspiração');
      const alvo = eu && umInimigoPerto(eu, 9);
      if (alvo) aplicaDanoDe(eu.id, alvo.id, total, 'energia', 'Marca da Inspiração');
      mostraRolagem({
        label: 'Marca da Inspiração',
        total,
        det: texto + (alvo ? ' · ' + esc(nomeVisto(alvo)) + ' sofre ' + total + ' de energia' : ' · escolha quem sofre ' + total + ' de energia')
      });
    }
  },
  surtoaberrante: {
    impede: temDadoDeVida,
    faz({ eu }) {
      const total = rolaDadosDeVida(1);
      if (total % 2 === 0) return mostraRolagem({ label: 'Surto Aberrante', total, det: 'par · ' + ganhaTemporarios(total, 'Surto Aberrante') });
      const alvo = eu && (umInimigoPerto(eu, 9) || eu);
      if (alvo) aplicaDanoDe(eu.id, alvo.id, total, 'energia', 'Surto Aberrante');
      mostraRolagem({
        label: 'Surto Aberrante',
        total,
        det: 'ímpar · ' + (alvo ? esc(nomeVisto(alvo)) + ' sofre ' + total + ' de energia' : 'alguém a até 9 m sofre ' + total + ' de energia')
      });
    }
  },
  subjugar: {
    eco: 'ac',
    mesa: true,
    impede: naoEhBicho,
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'sab', {
        at: 'sab',
        nome: 'Subjugar Animal',
        cond: ['amedrontado'],
        ef: ateMeuProximoTurno(situacao.eu)
      })
  },
  hospitalidade: {
    mesa: true,
    faz({ eu, ficha, contas }) {
      const talento = ficha.tl.find(t => t.k === 'gm_hospitalidade');
      const valor = Math.max(1, contas.pb + contas.m[talento.ab || 'sab']);
      const quem = [...new Set([eu, ...aliadosDoBotao(eu, 9)])];
      quem.forEach(token => {
        aplicaDanoDe(eu.id, token.id, valor, 'temp', 'Hospitalidade Inspirada', true);
        aliviaExaustao(token);
      });
      avisaNaMesa('🍞 Hospitalidade Inspirada: ' + valor + ' PV temporários e 1 nível de exaustão a menos para ' + esc(nomesDosTokens(quem)) + '.');
    }
  },
  escritainsp: {
    mesa: true,
    impede: ({ eu }) => (aliadosEscolhidos(eu, 3).length ? '' : 'marque (🎯) até três aliados a até 9 m.'),
    faz({ eu }) {
      const quem = [eu, ...aliadosEscolhidos(eu, 3)];
      pedeCondicoes(idsDos(quem), [], 'Escrita Inspirada', {
        ...porUmaHoraDaMarca(eu),
        nt: 'entende qualquer idioma e fala por telepatia com o grupo a até 1,5 km'
      });
    }
  }
});

/* ---- ao conjurar (conjuraMagia, mod/ficha/161). recurso = o uso grátis que pagou, se foi um ---- */
const AO_CONJURAR_PELA_MARCA = {
  'ver o invisível': {
    evolucao: 'deteccao',
    faz(eu) {
      const [aliado] = aliadosEscolhidos(eu, 1);
      if (!aliado) return avisaNaMesa('👁 Marca Maior da Detecção: marque (🎯) um aliado a até 9 m antes de conjurar para ele também enxergar o invisível.');
      pedeCondicoes([aliado.id], [], 'Ver o Invisível', { ...porUmaHoraDaMarca(eu), vo: 1, nt: 'vê criaturas invisíveis' });
    }
  },
  'marca do caçador': {
    evolucao: 'localizacao',
    faz(eu, conj) {
      const alvo = tokensMarcados().find(token => token.id !== eu.id);
      // loc: quem marcou ataca e é atacado como se visse o alvo (estaMarcadoPor, mod/mesa/225)
      if (alvo)
        pedeCondicoes([alvo.id], [], 'Marca Maior da Localização', {
          ...porUmaHoraDaMarca(eu),
          conc: 1,
          mag: conj.magia.nome,
          loc: { m: 1 },
          nt: 'invisível não o protege de quem o marcou'
        });
    }
  },
  'passo nebuloso': {
    evolucao: 'passagem',
    faz(eu) {
      aliadosEscolhidos(eu, 2).forEach(token => {
        if (podeMexerNoToken(token)) comecaTeleporte(token, 9, 'Marca Maior da Passagem');
        else avisaNaMesa('🌀 Marca Maior da Passagem: ' + esc(nomeVisto(token)) + ' pode usar a reação para se teletransportar até 9 m.');
      });
    }
  },
  'lufada de vento': {
    evolucao: 'tempestade',
    faz(eu, conj) {
      pedeCondicoes([eu.id], [], 'Marca Maior da Tempestade', {
        src: eu.id,
        n: 10,
        q: 'ini',
        anc: 'src',
        conc: 1,
        mag: conj.magia.nome,
        vv: 18,
        nt: 'voo de 18 m'
      });
    }
  }
};
function marcaAoConjurar(conj, recurso) {
  const { ficha, magia } = conj,
    eu = SESSAO && tokenDaFichaAberta(),
    nome = semMaiusculas(magia.nome);
  const regra = ehUsoDaMarca(recurso) && AO_CONJURAR_PELA_MARCA[nome];
  if (eu && regra && temMarcaMaior(ficha, regra.evolucao)) regra.faz(eu, conj);
  // estas duas valem com qualquer forma de conjurar: a mesa lembra do botão
  const contas = calcula(ficha);
  const lembra = (evolucao, daMagia, prefixo) => {
    const contador = nome === daMagia && temMarcaMaior(ficha, evolucao) && recursosDaFicha(ficha, contas).find(r => r.n === prefixo);
    if (contador && usosLivres(ficha, contas, contador.id) > 0) ofereceAcaoDaMarca(evolucao === 'escrita' ? 'escritainsp' : 'hospitalidade', prefixo);
  };
  lembra('hospitalidade', 'purificar alimentos', 'Hospitalidade Inspirada');
  lembra('escrita', 'compreender idiomas', 'Escrita Inspirada');
}
function ofereceAcaoDaMarca(id, nome) {
  const acao = ACOES_DOS_LIVROS.find(a => a.id === id);
  abreJanela(
    `<h3>✦ ${esc(nome)}</h3><p>${esc(acao.dica)}.</p><div class="row" style="justify-content:flex-end;gap:8px">` +
      `<button class="btn" data-a="fechamodal">Agora não</button><button class="btn pri" data-a="livroacao" data-v="${id}" data-e="1">Usar</button></div>`
  );
}

/* Marca Maior da Localização: com o uso grátis à mão, a Marca do Caçador alcança o dobro (pedeAcaoParaConjurar, mod/ficha/160) */
function alcancePelaMarca(ficha, magia, alcance) {
  const dobra = alcance && alcance.n && temMarcaMaior(ficha, 'localizacao') && semMaiusculas(magia.nome) === 'marca do caçador';
  if (!dobra) return alcance;
  const contas = calcula(ficha),
    recurso = recursoDaMagiaGratis(ficha, contas, magia.nome);
  return ehUsoDaMarca(recurso) && usosLivres(ficha, contas, recurso) > 0 ? { ...alcance, n: alcance.n * 2 } : alcance;
}

/* ---- Marca Maior do Trato: acertou de perto, montado; a montaria pode reagir (depoisDoDanoDosLivros, mod/ficha/208) ---- */
function montariaReage(eu, ficha, pendente) {
  if (!pendente.corpoACorpo || pendente.errou || !temMarcaMaior(ficha, 'trato')) return;
  const montaria = montariaDe(eu),
    alvo = MAPA.toks.get((pendente.alvos || [])[0]),
    golpe = alvo && pendente.atq && pendente.atq[alvo.id];
  if (!montaria || !golpe || golpe.c === false || metrosEntre(montaria, alvo) > 1.51 || (economiaLigada(montaria) && economiaDe(montaria).re)) return;
  // montaria do mestre: quem mexe nela é ele
  if (!podeMexerNoToken(montaria))
    return avisaNaMesa(
      '🐎 Marca Maior do Trato: ' + esc(nomeVisto(montaria)) + ' pode usar a reação para atacar ' + esc(nomeVisto(alvo)) + ' ou se mover. Peça ao mestre.'
    );
  const ataques = ((montaria.dados || {}).mon || {}).ac || [];
  abreJanela(
    `<h3>🐎 ${esc(nomeVisto(montaria))} pode reagir</h3><p>Marca Maior do Trato: a montaria usa a reação para atacar ${esc(nomeVisto(alvo))} ou se mover até o deslocamento dela.</p>` +
      `<div class="row" style="flex-wrap:wrap;gap:8px">` +
      ataques
        .map(
          (ataque, i) =>
            `<button class="btn pri" data-a="montariareage" data-v="${esc(montaria.id)}" data-k="${i}" data-t="${esc(alvo.id)}">⚔ ${esc(ataque.n)}</button>`
        )
        .join('') +
      `<button class="btn" data-a="montariareage" data-v="${esc(montaria.id)}">👣 Mover</button><button class="btn ghost" data-a="fechamodal">Agora não</button></div>`
  );
}
Object.assign(act, {
  montariareage({ dataset }) {
    fechaJanela();
    const montaria = MAPA.toks.get(dataset.v);
    if (!montaria) return;
    gravaEconomia(montaria, { re: 1 });
    if (dataset.k === undefined) return avisaNaMesa('🐎 ' + esc(nomeVisto(montaria)) + ' se move até o deslocamento dela, com a reação.');
    marcaAlvos([dataset.t]);
    window.abreAtaqueDoToken(montaria, +dataset.k); // mod/mesa/150
  }
});
