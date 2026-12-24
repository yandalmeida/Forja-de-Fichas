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
  return total;
}

/* Truque Potente (mago Evocação, 6º em 2014 / 3º em 2024): quem passa na salvaguarda de um truque seu sofre metade do dano.
   Chamada por danoComSalvaguarda (mod/ficha/161). O meio dano no erro de um truque de ataque (2024) fica com quem joga. */
const truquePotente = (ficha, circulo) => !(+circulo > 0) && temSubclasse(ficha, 'mago', 'evocacao', 6, 3);

/* Formas do Círculo (druida da Lua, 3º em 2024): na Forma Selvagem a CA é a maior entre a da fera e 13 + SAB.
   Chamada pela conta da CA da forma (forma selvagem, 40-ficha/070). */
function caDasFormasDoCirculo(ficha, contas, caDaFera) {
  if (ficha.sis === '2014' || !temSubclasse(ficha, 'druida', 'lua', 3, 3)) return caDaFera;
  return Math.max(+caDaFera || 0, 13 + (contas.m.sab || 0));
}

/* Lâminas Psíquicas (ladino Alma Cortante, 3º): ataques que aparecem sozinhos na lista. Lâmina principal 1d6 psíquico,
   a segunda (ação bônus, depois de atacar com a primeira) 1d4; acuidade, arremesso 18 m. Iguais em 2014 e 2024. */
function laminasPsiquicas(ficha) {
  if (!temSubclasse(ficha, 'ladino', 'alma', 3, 3)) return [];
  const [principal, segunda] = ['1d6', '1d4'];
  const lamina = (nome, dado) => ({
    nome,
    dado,
    tipo: 'psíquico',
    flag: 'f',
    attr: 'auto',
    prof: true,
    bonus: 0,
    props: ['leve', 'arremesso'],
    ativa: true,
    psi: 1
  });
  return [lamina('Lâmina Psíquica', principal), lamina('Lâmina Psíquica (ação bônus)', segunda)];
}

/* põe (ou tira) as Lâminas Psíquicas em ficha.armas, marcadas com psi: 1, conforme a subclasse; chamada por desenhaFicha */
function sincronizaLaminasPsiquicas(ficha) {
  const devia = laminasPsiquicas(ficha);
  const tem = (ficha.armas || []).filter(arma => arma.psi);
  if (devia.length === tem.length && devia.every((arma, i) => tem[i].dado === arma.dado)) return;
  ficha.armas = [...(ficha.armas || []).filter(arma => !arma.psi), ...devia];
  salvaFicha(ficha);
}

/* Passo das Sombras (monge da Sombra, 6º): na penumbra ou no escuro, ação bônus para se teletransportar até 18 m;
   vantagem no próximo ataque corpo a corpo antes do fim do turno. A luz do lugar fica com quem joga. Botão no recurso de Foco/ki. */
function passoDasSombras() {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Passo das Sombras: use na mesa, com o seu token no mapa.');
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    pedeCondicoes([eu.id], [], 'Passo das Sombras', { src: eu.id, aa: 1, uma: 1, n: 1, q: 'fim', anc: 'src' });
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
  const escolhas = ficha.esc || {};
  return [...(escolhas.cacador14 || []), ...(escolhas.cacador24 || [])].includes('escapar');
}

/* botões destas características nos recursos (botoesExtrasDoRecurso, 40-ficha/192) */
function botoesDaSubclasseNoRecurso(ficha, recurso, desligado) {
  if (recurso.id === 'ki' && temSubclasse(ficha, 'monge', 'sombra', 6, 6))
    return `<button class="btn sm" data-a="passosombras" title="Ação bônus: teletransporte de até 18 m e vantagem no próximo ataque">Passo das Sombras</button>`;
  if (recurso.id === 'canal_p' && ficha.sis !== '2014' && temSubclasse(ficha, 'paladino', 'gloria', 3, 3))
    return `<button class="btn sm" data-a="destinspira"${desligado} title="Depois da Destruição Divina: 2d8 + nível em PV temporários para o grupo">Destruição Inspiradora</button>`;
  if (recurso.id === 'sb_zel')
    return `<button class="btn sm" data-a="presencazelosa"${desligado} title="Vantagem em ataques e salvaguardas para até 10 aliados">Usar</button>`;
  return '';
}

Object.assign(act, {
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

/* exported escaparDaHorda, resilienciaCelestial, truquePotente, danoDaSubclasseNaMagia, caDasFormasDoCirculo, sincronizaLaminasPsiquicas, botoesDaSubclasseNoRecurso */
