/* ---------- Características de subclasse que eram só texto (leva 3 da frente automacao-dnd) ----------
   Cada função diz onde é chamada. temSubclasse e recursoPorNome vêm de 40-ficha/192. */

/* dano a mais nas magias, somado à expressão do dano (danoDaConjuracao, mod/ficha/161):
   - Evocação Fortalecida (mago Evocação, 10º): + INT numa magia de evocação de mago;
   - Alma Radiante (bruxo Celestial, 6º): + CAR numa magia que causa dano radiante ou de fogo. */
function danoDaSubclasseNaMagia(ficha, contas, doLivro, magia, expressao) {
  if (!expressao || !doLivro) return expressao;
  let total = afinidadeElemental(ficha, contas, doLivro, expressao); // Afinidade Elemental (40-ficha/192)
  const deMago = !magia.cls || magia.cls === 'mago';
  if (/^evo/i.test(doLivro.esc || '') && deMago && temSubclasse(ficha, 'mago', 'evocacao', 10, 10) && contas.m.int > 0) total += '+' + contas.m.int;
  const tipos = tiposDe(doLivro.tipo || '');
  const radianteOuFogo = tipos.includes('radiante') || tipos.includes('fogo');
  if (radianteOuFogo && temSubclasse(ficha, 'bruxo', 'celestial', 6, 6) && contas.m.car > 0) total += '+' + contas.m.car;
  total = danoDoArtificeNaMagia(ficha, contas, doLivro, magia, total); // 40-ficha/204
  if (typeof danoDosLivrosNaMagia === 'function') total += danoDosLivrosNaMagia(ficha, contas, doLivro, magia); // 40-ficha/208
  return total;
}

/* Truque Potente (mago Evocação, 6º em 2014 / 3º em 2024): quem passa na salvaguarda de um truque seu sofre metade do dano.
   Chamada por danoComSalvaguarda (mod/ficha/161). O meio dano no erro de um truque de ataque (2024) fica com quem joga. */
const truquePotente = (ficha, circulo) => !(+circulo > 0) && temSubclasse(ficha, 'mago', 'evocacao', 6, 3);

/* Passo das Sombras (monge da Sombra, 6º): na penumbra ou no escuro, ação bônus para se teletransportar até 18 m;
   vantagem no próximo ataque corpo a corpo antes do fim do turno. A luz do lugar fica com quem joga. Botão no recurso de Foco/ki. */
function passoDasSombras() {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Passo das Sombras: use na mesa, com o seu token no mapa.');
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    pedeCondicoes([eu.id], [], 'Passo das Sombras', { src: eu.id, aa: 1, uma: 1, n: 1, q: 'fim', anc: 'src', ja: 1 });
    comecaTeleporte(eu, 18, 'Passo das Sombras'); // mod/mesa/155-teleporte
  });
}

/* Destruição Inspiradora (paladino da Glória, 3º em 2024): logo depois da Destruição Divina, gasta Canalizar Divindade e divide
   2d8 + nível de paladino em PV temporários entre quem quiser a até 9 m. Aqui: divide por igual entre os aliados de pé a até 9 m
   (você incluso). Fora da mesa, ficam com você. */
function destruicaoInspiradora() {
  const ficha = fichaAberta();
  const canal = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'canal_p');
  if (!canal || (+(ficha.res || {}).canal_p || 0) >= canal.max) return mostraAviso('Sem usos de Canalizar Divindade.');
  gastaRecurso('canal_p');
  const rolagem = rolaExpressao('2d8+' + nivelNaClasse(ficha, 'paladino'));
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? aliadosPerto(9) : [];
  if (!alvos.length) {
    ganhaPvTemporario(fichaAberta(), rolagem.total, 'Destruição Inspiradora');
    salvaFicha(fichaAberta());
  }
  const parte = Math.floor(rolagem.total / Math.max(1, alvos.length));
  alvos.forEach(t => aplicaDanoDe(eu.id, t.id, parte, 'temp', 'Destruição Inspiradora', true));
  const quem = alvos.length ? alvos.map(t => nomeVisto(t)).join(', ') + ' (' + parte + ' cada)' : 'você';
  mostraRolagem({ label: '✨ Destruição Inspiradora', total: rolagem.total, det: esc(rolagem.det + ' PV temporários para ' + quem), mudo: true });
}

/* Presença Zelosa (bárbaro Fanático, 10º): ação bônus, até 10 aliados a até 18 m (você incluso) têm vantagem nos ataques e nas
   salvaguardas até o começo do seu próximo turno. Gasta o uso (recurso sb_zel). */
function presencaZelosa() {
  const ficha = fichaAberta();
  const recurso = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'sb_zel');
  if (!recurso || (+(ficha.res || {}).sb_zel || 0) >= recurso.max) return mostraAviso('Presença Zelosa já foi usada (volta no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  const faz = () => {
    gastaRecurso('sb_zel');
    const aliados = eu ? aliadosPerto(18).slice(0, 10) : [];
    if (aliados.length)
      pedeCondicoes(
        aliados.map(t => t.id),
        [],
        'Presença Zelosa',
        { src: eu.id, aa: 1, sm: 1, n: 1, q: 'ini', anc: 'src' }
      );
    mostraAviso(
      '⚔ Presença Zelosa: ' +
        (aliados.length ? aliados.map(t => nomeVisto(t)).join(', ') : 'aliados a até 18 m') +
        ' com vantagem nos ataques e salvaguardas até o começo do seu próximo turno.'
    );
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Resiliência Celestial (bruxo Celestial, 10º): ao fim de um descanso curto ou longo, você ganha nível de bruxo + CAR em PV temporários
   e até 5 aliados a até 9 m ganham metade do nível + CAR. Chamada por act.curto e act.longo (mod/ficha/900). */
function resilienciaCelestial() {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'bruxo', 'celestial', 10, 10)) return;
  const contas = calcula(ficha);
  const nivel = nivelNaClasse(ficha, 'bruxo');
  const meu = Math.max(1, nivel + contas.m.car);
  const deles = Math.max(1, Math.floor(nivel / 2) + contas.m.car);
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    ganhaPvTemporario(ficha, meu, 'Resiliência Celestial');
    salvaFicha(ficha);
    return;
  }
  const grupo = aliadosPerto(9).slice(0, 6);
  grupo.forEach(t => aplicaDanoDe(eu.id, t.id, t.id === eu.id ? meu : deles, 'temp', 'Resiliência Celestial', true));
  avisaNaMesa('✨ Resiliência Celestial: ' + meu + ' PV temporários para você e ' + deles + ' para ' + Math.max(0, grupo.length - 1) + ' aliado(s).');
}

/* Escapar da Horda (patrulheiro Caçador, 7º, Táticas Defensivas): ataques de oportunidade contra ele têm desvantagem.
   Chamada por vantagemNoAtaque (mod/mesa/060) com o alvo e oa = é ataque de oportunidade. */
function escaparDaHorda(alvo, oa) {
  const ficha = oa && alvo && infoDoToken(alvo).f;
  if (!ficha) return false;
  if (temEscolhaSw(ficha, 'hab:Escapar da Horda')) return true; // Técnica do Caçador do SW5e
  const escolhas = ficha.esc || {};
  return [...(escolhas.cacador14 || []), ...(escolhas.cacador24 || [])].includes('escapar');
}

/* Explosão Elemental (monge dos Elementos de 2024, 6º): 2 Focos, esfera de 6 m; os inimigos marcados fazem DES contra a CD do Foco
   e sofrem três dados de Artes Marciais do tipo escolhido (metade se passarem). */
const TIPOS_ELEMENTAIS = ['ácido', 'elétrico', 'fogo', 'frio', 'trovão'];
function explosaoElemental(tipo) {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'monge', 'elementos', 99, 6)) return;
  const contas = calcula(ficha);
  // o Foco do monge de 2024 é o recurso 'foco' (o 'ki' é de 2014)
  const foco = recursosDaFicha(ficha, contas).find(r => r.id === 'foco');
  if (!foco || foco.max - (+(ficha.res || {}).foco || 0) < 2) return mostraAviso('Explosão Elemental: precisa de 2 Focos.');
  if (!tipo)
    return abreJanela(
      '<h3>Explosão Elemental</h3><p>Qual elemento?</p><div class="row">' +
        TIPOS_ELEMENTAIS.map(t => `<button class="btn sm" data-a="explosaoel" data-t="${t}">${t}</button>`).join('') +
        '</div>'
    );
  fechaJanela();
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && opostos(t, eu)) : [];
  if (eu && !alvos.length) {
    // esfera de 6 m num ponto a até 36 m (miraParaMarcar, mod/ficha/163)
    const esfera = { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio', alcance: 36 };
    if (miraParaMarcar('Explosão Elemental', esfera, () => explosaoElemental(tipo))) return;
    return mostraAviso('Explosão Elemental: marque (🎯) as criaturas dentro da esfera de 6 m.');
  }
  mudaFicha(f => {
    f.res = f.res || {};
    f.res.foco = (+f.res.foco || 0) + 2;
  });
  const nivel = nivelNaClasse(ficha, 'monge');
  const dados = '3d' + (nivel >= 17 ? 12 : nivel >= 11 ? 10 : nivel >= 5 ? 8 : 6);
  const cd = 8 + contas.pb + contas.m.sab;
  if (!eu) return mostraAviso('Explosão Elemental: ' + dados + ' de ' + tipo + ', DES CD ' + cd + ' (metade se passar), esfera de 6 m.');
  pedeSalvaguarda({ alvos: alvos.map(t => t.id), at: 'des', cd, nome: 'Explosão Elemental', dano: { expr: dados, tipo, metade: true }, cond: [], src: eu.id });
}

/* Magia Cuidadosa (metamagia, escolhida há pouco em metaGasta): até CAR aliados (mínimo 1) entre os alvos passam sozinhos.
   Em 2024 também não sofrem dano; em 2014 passam, mas sofrem a metade de uma magia de meio dano (fica com quem joga). */
function magiaCuidadosa(pedido, alvos) {
  if (!(Date.now() - (+COMBATE.metaCuidadosa || 0) < 120000)) return alvos;
  COMBATE.metaCuidadosa = 0;
  const fonte = pedido.src && MAPA.toks.get(pedido.src);
  const ficha = fonte && infoDoToken(fonte).f;
  if (!ficha) return alvos;
  const limite = Math.max(1, calcula(ficha).m.car);
  const aliados = alvos.filter(id => !opostos(fonte, MAPA.toks.get(id))).slice(0, limite);
  if (!aliados.length) return alvos;
  const nomes = aliados.map(id => nomeVisto(MAPA.toks.get(id))).join(', ');
  const nota = ficha.sis === '2014' && pedido.dano && pedido.dano.metade ? ' (em 2014, sofrem metade do dano: aplique à mão)' : '';
  avisaNaMesa('✨ Magia Cuidadosa: ' + esc(nomes) + ' passam na salvaguarda' + nota + '.');
  return alvos.filter(id => !aliados.includes(id));
}

/* Combatente Montado (talento): montado, vantagem no ataque corpo a corpo contra quem está a pé e é menor que a montaria
   (em 2024, também a até 1,5 m da montaria). Chamada por vantagemNoAtaque (mod/mesa/060). */
function combatenteMontado(atacante, alvo, alcance) {
  if (!atacante || !alvo || (alcance && alcance.t === 'dist')) return false;
  const ficha = infoDoToken(atacante).f;
  if (!ficha || !temTalento(ficha, ['montado', 'montado14'])) return false;
  const montaria = montariaDe(atacante);
  if (!montaria || montariaDe(alvo) || (+alvo.tam || 1) >= (+montaria.tam || 1)) return false;
  return ficha.sis === '2014' || metrosEntre(montaria, alvo) <= 1.6;
}

/* Magia Potencializada (metamagia escolhida há pouco): o dano desta magia rola de novo até CAR dados (mínimo 1), os mais baixos.
   Devolve { rr: quantos } para pôr no dano (danoDoAtaqueMagico e danoComSalvaguarda, mod/ficha/161), ou {}. */
function magiaPotencializada(ficha) {
  if (!(Date.now() - (+COMBATE.metaPotencializada || 0) < 120000)) return {};
  COMBATE.metaPotencializada = 0;
  const dados = +COMBATE.potencializadaDados || Math.max(1, calcula(ficha).m.car); // Explosão Sanguínea usa INT (mod/ficha/221)
  COMBATE.potencializadaDados = 0;
  return { rr: dados };
}

Object.assign(act, {
  explosaoel(b) {
    explosaoElemental(b.dataset.t);
  },
  presencazelosa() {
    presencaZelosa();
  },
  passosombras() {
    passoDasSombras();
  },
  destinspira() {
    destruicaoInspiradora();
  }
});
