/* ---------- Subclasses mais jogadas (leva 4, A14 e A15) ----------
   Esculpir Magias (Evocação), Presságio (Adivinhação), Preservar a Vida (Vida), Manto de Inspiração (Glamour),
   Surto de Magia Selvagem, Ira da Tempestade (Tempestade). Cada uma diz onde é chamada. */

/* recurso da ficha pelo nome (em 2014 alguns vêm do texto da subclasse, com outro id: "Prodígio" é o Presságio de 2014) */
const recursoPorNome = (f, nomes) => recursosDaFicha(f, calcula(f)).find(r => nomes.includes(r.n)) || null;
const nomeDoPressagio = f => (f.sis === '2014' ? 'Prodígio' : 'Presságio');
/* Cavaleiro Arcano (PHB 2014 e 2024): subclasseDe tira o prefixo do livro, e outras subclasses também se chamam 'cavaleiro'
   (o Cavaleiro do Xanathar, xge14_cavaleiro, e o Cavaleiro Implacável). Aqui vale só a chave do PHB. */
const ehCavaleiroArcano = (f, n2014, n2024) =>
  temSubclasse(f, 'guerreiro', 'cavaleiro', n2014, n2024) &&
  ['cavaleiro', 'phb14_cavaleiro'].includes(((f.classes || []).find(x => x.c === 'guerreiro') || {}).sk);
const temSubclasse = (f, classe, chave, nivel2014, nivel2024) =>
  nivelNaClasse(f, classe) >= (f.sis === '2014' ? nivel2014 : nivel2024) && new RegExp(chave + '$').test(subclasseDe(f, classe) || '');
const pressagioLivres = f => (temSubclasse(f, 'mago', 'adivinhacao', 2, 3) && Array.isArray(f.pressagio) ? f.pressagio : []);

/* o Presságio que está no token (o mais antigo), ou null */
const pressagioDoToken = t => efeitosDoToken(t).find(e => +e.pres >= 1 && +e.pres <= 20) || null;

/* Ira da Tempestade (clérigo Tempestade, 1º em 2014 / 3º em 2024): reação quando alguém a até 1,5 m acerta você:
   ele faz DES ou sofre 2d8 elétrico (metade se passar). Entra nas reações ao dano (reacaoFicha, 20-mesa/080). */
function iraDaTempestadeOpcao(ficha, contas, q) {
  const fonte = q && q.s && MAPA.toks.get(q.s);
  const eu = tokenDaFichaAberta();
  const ira = recursoPorNome(ficha, ['Ira da Tempestade']); // 2024: iratemp; 2014: vem do texto da subclasse
  if (!fonte || !eu || !ira || !temSubclasse(ficha, 'clerigo', 'tempestade', 1, 3) || (+(ficha.res || {})[ira.id] || 0) >= ira.max) return null;
  if (metrosEntre(eu, fonte) > 1.6) return null;
  const cd = 8 + contas.pb + contas.m.sab;
  return {
    n: 'Ira da Tempestade',
    d: '2d8 elétrico em ' + nomeVisto(fonte) + ' (DES, metade se passar) · sofre o dano',
    res: ira.id,
    fx: y => y,
    apos: () =>
      pedeSalvaguarda({ alvos: [fonte.id], at: 'des', cd, nome: 'Ira da Tempestade', dano: { expr: '2d8', tipo: 'elétrico', metade: true }, src: eu.id })
  };
}

/* aliados a até `metros` do meu token (eu incluído), do mais perto ao mais longe */
function aliadosPerto(metros) {
  const eu = tokenDaFichaAberta();
  if (!eu) return [];
  return [...MAPA.toks.values()]
    .filter(t => t.id === eu.id || (!opostos(t, eu) && ladoDe(t) !== 'neu' && metrosEntre(eu, t) <= metros + 0.01 && estaDePe(t)))
    .sort((a, b) => (a.id === eu.id ? -1 : b.id === eu.id ? 1 : metrosEntre(eu, a) - metrosEntre(eu, b)));
}

/* Golpe Místico (guerreiro Cavaleiro Arcano, 10º, 2014 e 2024): quem ele acerta com arma fica marcado (efeito com gm) até o fim
   do próximo turno dele; nesse tempo, a salvaguarda contra uma magia dele tem desvantagem (ajusteDaSalvaguarda, mod/mesa/130).
   Chamada pela rolagem de ataque com arma (10-nucleo/090-dados), com os alvos acertados. */
function golpeMisticoMarca(f, src, acertados) {
  if (!SESSAO || !src || !acertados || !acertados.length || !ehCavaleiroArcano(f, 10, 10)) return;
  pedeCondicoes(acertados.slice(), [], 'Golpe Místico', { src: src.id, n: 1, q: 'fim', anc: 'src', gm: 1 });
}

/* Lamentos do Túmulo (ladino Fantasma, Tasha, 3º): logo depois do Ataque Furtivo, outra criatura a até 9 m do primeiro alvo sofre
   dano necrótico igual a metade dos dados do Furtivo (para cima). Usos = DES por descanso longo (recurso do catálogo).
   situacaoAplica (mod/nucleo/080) guarda em COMBATE.lamento quem foi acertado; o botão aparece no dano (show, 090-dados). */
const ehFantasma = ficha => temSubclasse(ficha, 'ladino', 'fantasma', 3, 3) || temSubclasse(ficha, 'ladino', 'fantasma24', 3, 3);
function lamentoMarca(f, src, alvos) {
  if (!f || !src || !alvos.length || !ehFantasma(f)) return;
  COMBATE.lamento = { src: src.id, primeiro: alvos[0], ts: Date.now() };
}
function lamentoPode() {
  const ficha = fichaAberta();
  const L = COMBATE.lamento;
  if (!ficha || !L || Date.now() - L.ts > 120000 || !ehFantasma(ficha)) return false;
  const r = recursoPorNome(ficha, ['Lamentos do Túmulo']);
  return !!r && (+(ficha.res || {})[r.id] || 0) < r.max;
}

/* escolha de um grupo de escolhas de classe (escolhas.js), ex.: escolhaDe(f, 'totem') = 'lobo' */
const escolhaDe = (f, grupo) => ((f && f.esc) || {})[grupo]?.[0] || '';

/* bárbaro Totêmico de 2014 em fúria com este animal escolhido */
/* totem14: urso3, aguia3... Até 29/12/2026 havia uma segunda pergunta igual (esc.totem: urso, aguia...); arrumaFicha junta as duas */
function juntaTotens(ficha) {
  const { totem, totem14 = [] } = ficha.esc || {};
  if (!totem) return;
  if (totem[0] && !totem14.some(k => /[a-z]3$/.test(k))) ficha.esc.totem14 = [totem[0] + '3', ...totem14];
  delete ficha.esc.totem;
}
const TOTEM_SEM_ARMADURA_PESADA = ['aguia', 'alce'];
function totemEmFuria(f, animal) {
  if (!f || f.sis !== '2014' || !(f.dmgX || {}).furia || !temSubclasse(f, 'barbaro', 'totemico', 3, 99)) return false;
  if (TOTEM_SEM_ARMADURA_PESADA.includes(animal) && usaArmaduraPesada(f)) return false;
  return escolhaDe(f, 'totem') === animal || ((f.esc || {}).totem14 || []).includes(animal + '3');
}

/* Sintonia Totêmica (bárbaro Totêmico de 2014, 14º): o animal escolhido para o 14º nível em "Espíritos Totêmicos" (escolhas.js,
   grupo totem14: urso14, aguia14 ou lobo14). Vale só em fúria. */
function sintoniaTotemica(f, animal) {
  if (!f || f.sis !== '2014' || !(f.dmgX || {}).furia || !temSubclasse(f, 'barbaro', 'totemico', 14, 99)) return false;
  return ((f.esc || {}).totem14 || []).includes(animal + '14');
}

/* Águia: em fúria, deslocamento de voo igual ao normal (cai se terminar o turno no ar). movimentoDe (090-transformacoes) soma. */
const sintoniaDaAguiaVoa = f => sintoniaTotemica(f, 'aguia');

/* Lobo: em fúria, depois de acertar um ataque corpo a corpo, ação bônus para derrubar o alvo Grande ou menor.
   Devolve os alvos que podem cair do dano que está para ser aplicado (show, 090-dados, põe o botão). */
function sintoniaDoLoboAlvos(f = fichaAberta(), eu = SESSAO && tokenDaFichaAberta()) {
  const pendente = MAPA.dnPend;
  if (!eu || !pendente || pendente.cura || !sintoniaTotemica(f, 'lobo') || !pendente.atq) return [];
  return (pendente.alvos || [])
    .map(id => MAPA.toks.get(id))
    .filter(t => t && opostos(t, eu) && (+t.tam || 1) <= 2 && metrosEntre(eu, t) <= 3.01 && !condicoesDe(t).includes('caido'));
}

/* Inspiração em Combate (bardo do Colégio da Bravura, 3º): quem tem o dado dele pode somá-lo a uma rolagem de dano de arma.
   Devolve o efeito de Inspiração do meu token se quem o deu é um bardo da Bravura. */
function inspiracaoEmCombate() {
  const e = inspiracaoDeBardo();
  const bardo = e && e.src && MAPA.toks.get(e.src);
  const f = bardo && infoDoToken(bardo).f;
  return f && temSubclasse(f, 'bardo', 'bravura', 3, 3) ? e : null;
}

/* Inspiração em Combate, defesa: ao ser acertado, reação que rola o dado e soma à CA contra esse ataque (pode fazer errar) */
function inspiracaoDefesaOpcao(token, contas, ataque) {
  if (!token || !ataque || ataque.t == null || ataque.n === 20) return null;
  const e = efeitosDoToken(token).find(x => x.bi);
  const bardo = e && e.src && MAPA.toks.get(e.src);
  const fb = bardo && infoDoToken(bardo).f;
  if (!fb || !temSubclasse(fb, 'bardo', 'bravura', 3, 3)) return null;
  const ca = ataque.ca ?? contas.ca;
  return {
    n: 'Inspiração em Combate',
    d: `rola ${e.bi} e soma à CA ${ca} contra ${ataque.t} · gasta a Inspiração`,
    fx: v => {
      const n = rolaExpressao('1' + e.bi).total;
      tiraEfeito(token.id, [e.id]);
      return ataque.t < ca + n ? { v: 0, tx: `CA ${ca + n}: o ataque errou` } : { v, tx: `somou ${n} à CA, mas não bastou` };
    },
    ac: 1
  };
}

/* botões a mais na linha de um recurso (recursosHTML, 030-recursos-classe) */
function botoesExtrasDoRecurso(ficha, recurso, restam) {
  if (soLeitura) return '';
  const desligado = restam > 0 ? '' : ' disabled';
  if (recurso.id === 'canal_c' && (temSubclasse(ficha, 'clerigo', 'vida', 2, 3) || oficial('clerigo', 'psa_solidariedade', 2)(ficha)))
    return `<button class="btn sm" data-a="preservarvida"${desligado} title="Cura 5 × nível entre aliados feridos a até 9 m">Preservar a Vida</button>`;
  if (recurso.id === 'canal_c' && temSubclasse(ficha, 'clerigo', 'crepusculo', 2, 3))
    return (
      `<button class="btn sm" data-a="santuario"${desligado} title="PV temporários para aliados a até 9 m">Santuário</button>` +
      `<button class="btn sm" data-a="santuario" data-v="1"` +
      ` title="Mais uma rodada do santuário (sem gastar)">De novo</button>`
    );
  if (recurso.n === 'Espírito Guerreiro' && /samurai$/.test(subclasseDe(ficha, 'guerreiro') || ''))
    return `<button class="btn sm" data-a="espguerreiro"${desligado} title="Vantagem nos ataques e PV temporários">Usar</button>`;
  if (recurso.id === 'forma' && temSubclasse(ficha, 'druida', 'mar', 99, 3))
    return `<button class="btn sm" data-a="iramar"${desligado} title="Borrifo do mar: CON ou frio e empurrão">Ira do Mar</button>`;
  if (recurso.id === 'forma' && temSubclasse(ficha, 'druida', 'terra', 99, 3))
    return (
      `<button class="btn sm" data-a="ajudaterra"${desligado}` + ` title="Esfera de 3 m: CON ou dano necrótico; um aliado nela se cura">Ajuda da Terra</button>`
    );
  if (recurso.n === 'Espírito Totêmico' && temSubclasse(ficha, 'druida', 'pastor', 2, 99))
    return (
      `<button class="btn sm" data-a="espurso"${desligado} title="Urso: PV temporários para os aliados na aura">Urso</button>` +
      `<button class="btn sm" data-a="esppastor" data-v="falcao"${desligado}` +
      ` title="Falcão: reação para dar vantagem num ataque na aura">Falcão</button>` +
      `<button class="btn sm" data-a="esppastor" data-v="unicornio"${desligado}` +
      ` title="Unicórnio: magias de cura também curam a aura">Unicórnio</button>`
    );
  if ((recurso.id === 'pressagio' || recurso.n === nomeDoPressagio(ficha)) && SESSAO && pressagioLivres(ficha).length)
    return [...new Set(pressagioLivres(ficha))]
      .map(
        v =>
          `<button class="btn sm" data-a="pressagiooutro" data-v="${v}"` +
          ` title="Dar este valor ao alvo marcado: a próxima salvaguarda ou ataque dele usa ${v}">🔮 ${v}</button>`
      )
      .join('');
  if (recurso.id === 'insp' && temSubclasse(ficha, 'bardo', 'glamour', 3, 3))
    return `<button class="btn sm" data-a="mantoinsp"${desligado} title="PV temporários para até CAR criaturas a até 18 m">Manto</button>`;
  const de2014 = typeof botoesDeSubclasses14b === 'function' ? botoesDeSubclasses14b(ficha, recurso, desligado) : ''; // 40-ficha/203
  if (de2014) return de2014;
  return (
    botoesDaSubclasseNoRecurso(ficha, recurso, desligado) ||
    (typeof botoesDasSubclasses14A === 'function' ? botoesDasSubclasses14A(ficha, recurso, desligado) : '') ||
    (typeof botoesDasClassesAltas === 'function' ? botoesDasClassesAltas(ficha, recurso, desligado) : '')
  ); // 40-ficha/198, 202 e 201
}
/* exported lamentoMarca, lamentoPode, pressagioEmOutro, pressagioDoToken, magiaDeGuerra, investidaArcana, golpeMisticoMarca, golpeMisticoVale, curaDoUnicornio, sintoniaTotemica, sintoniaDoUrsoAtrapalha, sintoniaDaAguiaVoa, sintoniaDoLoboAlvos, inspiracaoEmCombate, inspiracaoDefesaOpcao, tipoSomaPrimeiro, afinidadeElemental, totemDoLoboAjuda, totemDaAguiaProtege, esculpirMagias, pressagioRola, pressagioLivres, pressagioGasta, nomeDoPressagio, iraDaTempestadeOpcao, surtoSelvagem, botoesExtrasDoRecurso */

/* Vingador Implacável (paladino Vingança, 7º): ao acertar um ataque de oportunidade, ele pode andar até metade do deslocamento
   na mesma reação, sem provocar ataques de oportunidade. Em 2024 o alvo também fica com deslocamento 0 até o fim do turno.
   Chamada por efeitosDeTerAtacado (10-nucleo/092) quando um ataque de oportunidade acerta. */
function vingadorImplacavel(token, acertos) {
  const ficha = infoDoToken(token).f;
  if (!ficha || !temSubclasse(ficha, 'paladino', 'vinganca', 7, 7)) return;
  if (ficha.sis !== '2014') pedeCondicoes(acertos, [], 'Vingador Implacável', { src: token.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo', ja: 1 });
  const metade = Math.floor(deslocamentoDe(token).v / 2 / 1.5) * 1.5;
  avisaNaMesa(
    '⚔ Vingador Implacável: ' + esc(nomeVisto(token)) + ' pode andar até ' + metade + ' m agora, sem provocar ataques de oportunidade (arraste o token).'
  );
}
