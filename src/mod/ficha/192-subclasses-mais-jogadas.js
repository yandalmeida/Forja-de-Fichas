/* ---------- Subclasses mais jogadas (leva 4, A14 e A15) ----------
   Esculpir Magias (Evocação), Presságio (Adivinhação), Preservar a Vida (Vida), Manto de Inspiração (Glamour),
   Surto de Magia Selvagem, Ira da Tempestade (Tempestade). Cada uma diz onde é chamada. */

/* Esculpir Magias (mago Evocação, 2º em 2014 / 3º em 2024): numa magia de evocação com salvaguarda, até 1 + círculo criaturas
   aliadas na área (você pode estar entre elas) passam sozinhas e não sofrem dano. Chamada por pedeSalvaguarda (mesa): tira essas da lista. */
function esculpirMagias(p, alvos) {
  const fonte = p.src && MAPA.toks.get(p.src);
  const f = fonte ? infoDoToken(fonte).f : null;
  const magia = MAGIAS_DND.porNome[String(p.nome || '').toLowerCase()];
  if (!f || !magia || !/^evo/i.test(magia.esc || '') || !temSubclasse(f, 'mago', 'evocacao', 2, 3)) return alvos;
  const limite = 1 + (+magia.nv || 0);
  const aliados = alvos.filter(id => !opostos(fonte, MAPA.toks.get(id))).slice(0, limite);
  if (!aliados.length) return alvos;
  const nomes = aliados.map(id => nomeVisto(MAPA.toks.get(id))).join(', ');
  avisaNaMesa('✨ Esculpir Magias: ' + esc(nomes) + ' ficam de fora (passam e não sofrem dano).');
  return alvos.filter(id => !aliados.includes(id));
}

/* Presságio (mago Adivinhação, 2º em 2014 / 3º em 2024): no descanso longo, rola dois d20 (três no 14º) e guarda.
   Depois troca uma salvaguarda sua pelo valor guardado (salvaguardaOpcoes). O recurso "Presságio" mostra os valores. */
function pressagioRola(ficha) {
  if (!temSubclasse(ficha, 'mago', 'adivinhacao', 2, 3)) return;
  const quantos = nivelNaClasse(ficha, 'mago') >= 14 ? 3 : 2;
  ficha.pressagio = Array.from({ length: quantos }, () => sorteiaFace(20));
  const r = recursoPorNome(ficha, ['Presságio', 'Prodígio']);
  if (r && ficha.res) delete ficha.res[r.id];
  mostraAviso(nomeDoPressagio(ficha) + ': ' + ficha.pressagio.join(' e ') + '. Dá para trocar uma rolagem de d20 por um desses valores.');
}
function pressagioGasta(ficha, valor) {
  const lista = pressagioLivres(ficha).slice();
  const i = lista.indexOf(valor);
  if (i >= 0) lista.splice(i, 1);
  ficha.pressagio = lista;
  const r = recursoPorNome(ficha, ['Presságio', 'Prodígio']);
  if (!r) return;
  ficha.res = ficha.res || {};
  ficha.res[r.id] = (+ficha.res[r.id] || 0) + 1;
}

/* Presságio em outra criatura (mago Adivinhação): o adivinho escolhe um valor guardado e um alvo marcado no mapa; a próxima
   salvaguarda ou ataque desse alvo usa o valor no lugar do d20 (efeito "pres" no token, até o fim do próximo turno do adivinho).
   Leem com pressagioDoToken: salvaguarda (mod/mesa/130 para criaturas do mestre, mod/mesa/900 para personagens) e ataque
   (10-nucleo/090-dados, para quem ataca). */
function pressagioEmOutro(valor) {
  const ficha = fichaAberta();
  const eu = SESSAO && tokenDaFichaAberta();
  if (!ficha || !eu) return mostraAviso(nomeDoPressagio(ficha || {}) + ': use na mesa, com o seu token no mapa e o alvo marcado (🎯).');
  if (!pressagioLivres(ficha).includes(+valor)) return mostraAviso('Esse valor não está mais guardado.');
  const alvos = [...MAPA.alvos].filter(id => id !== eu.id && MAPA.toks.has(id));
  if (alvos.length !== 1) return mostraAviso('Marque uma criatura (🎯) para receber o ' + nomeDoPressagio(ficha) + '.');
  const alvo = MAPA.toks.get(alvos[0]);
  pedeCondicoes(alvos, [], nomeDoPressagio(ficha) + ' (' + valor + ')', { src: eu.id, n: 1, q: 'fim', anc: 'src', pres: +valor });
  pressagioGasta(ficha, +valor);
  salvaFicha(ficha);
  if (view === 'ficha') desenhaFicha();
  avisaNaMesa(
    '🔮 ' + esc(ficha.nome || 'O adivinho') + ' prevê o destino de ' + esc(nomeVisto(alvo)) + ': a próxima salvaguarda ou ataque tem d20 = ' + valor + '.'
  );
}

/* Preservar a Vida (clérigo Vida, Canalizar Divindade; 2º em 2014 / 3º em 2024): cura 5 × nível de clérigo, dividida entre
   aliados a até 9 m que estão com menos da metade dos PV, cada um até a metade. Divide do mais ferido para o menos. */
function preservarVida() {
  const ficha = fichaAberta();
  if (!ficha || !(temSubclasse(ficha, 'clerigo', 'vida', 2, 3) || oficial('clerigo', 'psa_solidariedade', 2)(ficha))) return;
  const c = calcula(ficha);
  const canal = recursosDaFicha(ficha, c).find(r => r.id === 'canal_c');
  if (!canal || (+(ficha.res || {}).canal_c || 0) >= canal.max) return mostraAviso('Sem usos de Canalizar Divindade.');
  if (!SESSAO || !tokenDaFichaAberta()) return mostraAviso('Preservar a Vida: use na mesa, com o seu token no mapa, para escolher quem recebe a cura.');
  let sobra = 5 * nivelNaClasse(ficha, 'clerigo');
  const feridos = aliadosPerto(9)
    .map(t => ({ t, pv: infoDoToken(t).pv }))
    .filter(x => x.pv && x.pv[1] > 0 && x.pv[0] < x.pv[1] / 2)
    .sort((a, b) => a.pv[0] / a.pv[1] - b.pv[0] / b.pv[1]);
  if (!feridos.length) return mostraAviso('Preservar a Vida: ninguém a até 9 m está com menos da metade dos PV.');
  const curados = [];
  for (const x of feridos) {
    const cura = Math.min(sobra, Math.floor(x.pv[1] / 2) - x.pv[0]);
    if (cura <= 0) continue;
    aplicaDanoDe(tokenDaFichaAberta().id, x.t.id, cura, '', 'Preservar a Vida', true);
    curados.push(nomeVisto(x.t) + ' +' + cura);
    sobra -= cura;
    if (sobra <= 0) break;
  }
  mudaFicha(g => {
    g.res = g.res || {};
    g.res.canal_c = (+g.res.canal_c || 0) + 1;
  });
  avisaNaMesa('✨ Preservar a Vida: ' + esc(curados.join(', ')) + '.');
}

/* Manto de Inspiração (bardo Glamour, 3º): ação bônus, gasta uma Inspiração de Bardo; até CAR criaturas a até 18 m (você incluído)
   ganham PV temporários (2014: 5/8/11/14 pelo nível; 2024: duas vezes o dado de inspiração) e podem usar a reação para andar. */
function mantoDeInspiracao() {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'bardo', 'glamour', 3, 3)) return;
  const contas = calcula(ficha);
  const insp = recursosDaFicha(ficha, contas).find(r => r.id === 'insp');
  if (!insp || (+(ficha.res || {}).insp || 0) >= insp.max) return mostraAviso('Sem Inspiração de Bardo.');
  const nv = nivelNaClasse(ficha, 'bardo');
  const valor = ficha.sis === '2014' ? (nv >= 15 ? 14 : nv >= 10 ? 11 : nv >= 5 ? 8 : 5) : rolaExpressao('2' + String(insp.roll).replace(/^1/, '')).total;
  mudaFicha(g => {
    g.res = g.res || {};
    g.res.insp = (+g.res.insp || 0) + 1;
  });
  if (!SESSAO || !tokenDaFichaAberta()) {
    ganhaPvTemporario(fichaAberta(), valor, 'Manto de Inspiração');
    salvaFicha(fichaAberta());
    return mostraAviso('Manto de Inspiração: ' + valor + ' PV temporários para até ' + Math.max(1, contas.m.car) + ' criaturas a até 18 m.');
  }
  const alvos = aliadosPerto(18).slice(0, Math.max(1, contas.m.car));
  alvos.forEach(t => aplicaDanoDe(tokenDaFichaAberta().id, t.id, valor, 'temp', 'Manto de Inspiração', true));
  avisaNaMesa(
    '✨ Manto de Inspiração: ' + valor + ' PV temporários para ' + esc(alvos.map(t => nomeVisto(t)).join(', ')) + '. Quem ganhou pode usar a reação para andar.'
  );
}

/* Tabela do Surto de Magia Selvagem: 50 faixas de 2 no d100. Resumo com palavras nossas (o mestre confere os detalhes). */
const SURTO_SELVAGEM = [
  'Por 1 minuto, role de novo nesta tabela no começo de cada um dos seus turnos (ignore este resultado nas próximas).',
  'Por 1 minuto, você enxerga criaturas invisíveis que estejam à vista.',
  'Um elemental do ar, da água, do fogo ou da terra (à escolha do mestre) aparece perto e fica do seu lado por 1 minuto.',
  'Você conjura Bola de Fogo de 3º círculo centrada em você mesmo.',
  'Você conjura Míssil Mágico de 5º círculo.',
  'Role um d10: sua altura muda tantos centímetros vezes 2,5 (ímpar encolhe, par cresce).',
  'Você conjura Confusão centrada em você mesmo.',
  'Por 1 minuto, recupera 5 PV no começo de cada um dos seus turnos.',
  'Uma barba de penas cresce no seu rosto até o próximo espirro, quando todas as penas voam.',
  'Você conjura Graxa centrada em você mesmo.',
  'Criaturas têm desvantagem na próxima salvaguarda contra a próxima magia sua com salvaguarda, durante 1 minuto.',
  'Sua pele fica azul vibrante até alguém desfazer com Remover Maldição.',
  'Um terceiro olho aparece na sua testa por 1 minuto: vantagem em testes de Sabedoria (Percepção) pela visão.',
  'Por 1 minuto, todas as suas magias com tempo de 1 ação passam a levar só 1 ação bônus.',
  'Você se teletransporta até 18 m para um espaço livre que consiga ver.',
  'Você vai para o Plano Astral até o fim do seu próximo turno e volta ao mesmo lugar (ou ao mais perto livre).',
  'Maximize o dano da próxima magia de dano que você conjurar no próximo minuto.',
  'Role um d10: sua idade muda tantos anos (ímpar rejuvenesce, par envelhece, nunca abaixo de 1 ano).',
  '1d6 flumphs aparecem a até 18 m, com medo de você, por 1 minuto.',
  'Você recupera 2d10 PV.',
  'Você vira um vaso de planta até o começo do seu próximo turno; qualquer dano no vaso acaba com a transformação.',
  'Por 1 minuto, você pode se teletransportar até 6 m com uma ação bônus em cada turno.',
  'Você conjura Levitação em você mesmo.',
  'Um unicórnio controlado pelo mestre aparece a até 1,5 m e some depois de 1 minuto.',
  'Você não consegue falar por 1 minuto; quando tenta, saem bolhas cor-de-rosa da boca.',
  'Um escudo espectral flutua perto de você por 1 minuto: +2 na CA e imune a Míssil Mágico.',
  'Por 5 dias, você é imune a se embriagar com qualquer bebida alcoólica.',
  'Seu cabelo cai, mas volta a crescer em 24 horas.',
  'Por 1 minuto, todo objeto inflamável que você tocar (e que ninguém esteja segurando) pega fogo.',
  'Você recupera o espaço de magia de menor círculo que já gastou.',
  'Por 1 minuto, você precisa gritar sempre que falar.',
  'Você conjura Névoa Obscurecente centrada em você mesmo.',
  'Até três criaturas à sua escolha a até 9 m sofrem 4d10 de dano elétrico.',
  'Você fica amedrontado pela criatura mais próxima até o fim do seu próximo turno.',
  'Toda criatura a até 9 m de você fica invisível por 1 minuto (atacar ou conjurar desfaz para quem fizer).',
  'Você ganha resistência a todo dano por 1 minuto.',
  'Uma criatura aleatória a até 18 m fica envenenada por 1d4 horas.',
  'Você brilha com luz plena num raio de 9 m por 1 minuto; quem terminar o turno a até 1,5 m e conseguir ver fica cego até o fim do próximo turno.',
  'Você conjura Metamorfose em você mesmo; se falhar na salvaguarda, vira uma ovelha pela duração.',
  'Borboletas e pétalas de flor ilusórias flutuam a até 3 m de você por 1 minuto.',
  'Você pode fazer mais uma ação agora mesmo.',
  'Toda criatura a até 9 m de você sofre 1d10 de dano necrótico, e você recupera PV igual ao total causado.',
  'Você conjura Reflexos.',
  'Você conjura Voo numa criatura aleatória a até 18 m.',
  'Você fica invisível até o fim do seu próximo turno (ou até atacar ou conjurar).',
  'Se você morrer no próximo minuto, volta à vida na hora, como se fosse Reencarnação.',
  'Seu tamanho sobe uma categoria por 1 minuto.',
  'Você e toda criatura a até 9 m ficam vulneráveis a dano perfurante por 1 minuto.',
  'Uma música etérea e suave acompanha você por 1 minuto.',
  'Você recupera todos os pontos de feitiçaria gastos.'
];
const efeitoDoSurto = d100 => SURTO_SELVAGEM[Math.min(49, Math.floor((Math.max(1, d100) - 1) / 2))];

/* Surto de Magia Selvagem (feiticeiro Magia Selvagem, 1º em 2014 / 3º em 2024): depois de conjurar uma magia de 1º círculo ou mais
   com espaço, rola um d20 (2024: o surto vem no 20; 2014: no 1, se o mestre pedir a rolagem). Chamada por conjuraMagia. */
function surtoSelvagem(ficha) {
  if (!temSubclasse(ficha, 'feiticeiro', 'selvagem', 1, 3)) return;
  const v14 = ficha.sis === '2014';
  const d20 = sorteiaFace(20);
  const surto = v14 ? d20 === 1 : d20 === 20;
  if (!surto) return mostraAviso('Magia Selvagem: d20 = ' + d20 + ', sem surto.');
  const d100 = sorteiaFace(100);
  const tx = 'Surto de Magia Selvagem! d20 = ' + d20 + ' · d100 = ' + d100 + ': ' + efeitoDoSurto(d100);
  mostraAviso(tx);
  if (SESSAO) avisaNaMesa('🌀 ' + esc(ficha.nome || 'Feiticeiro') + ': ' + tx);
}

/* gasta um uso de um recurso (pelo id) na ficha aberta */
function gastaRecurso(id) {
  mudaFicha(g => {
    g.res = g.res || {};
    g.res[id] = (+g.res[id] || 0) + 1;
  });
}

/* Espírito Guerreiro (guerreiro Samurai, 3º): ação bônus; vantagem nos ataques com arma até o fim do turno e 5 PV temporários
   (10 no 10º, 15 no 15º). Usa o recurso "Espírito Guerreiro" (vem do catálogo). */
function espiritoGuerreiro() {
  const ficha = fichaAberta();
  const r = ficha && recursoPorNome(ficha, ['Espírito Guerreiro']);
  if (!r || (+(ficha.res || {})[r.id] || 0) >= r.max) return mostraAviso('Sem usos de Espírito Guerreiro.');
  const nv = nivelNaClasse(ficha, 'guerreiro');
  const temp = nv >= 15 ? 15 : nv >= 10 ? 10 : 5;
  gastaRecurso(r.id);
  ganhaPvTemporario(fichaAberta(), temp, 'Espírito Guerreiro');
  salvaFicha(fichaAberta());
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu) pedeCondicoes([eu.id], [], 'Espírito Guerreiro', { src: eu.id, aa: 1, n: 1, q: 'fim', anc: 'src' });
  mostraAviso('Espírito Guerreiro: vantagem nos ataques com arma até o fim do turno e ' + temp + ' PV temporários.');
}

/* Ira do Mar (druida do Mar, 2024, 3º): ação bônus, gasta uma Forma Selvagem; um alvo marcado a até 1,5 m faz CON ou sofre
   SAB d6 de frio (mínimo 1d6) e é empurrado 4,5 m; quem passa não sofre nada. No 10º (Nascido da Tempestade), enquanto dura,
   voo igual ao deslocamento e resistência a elétrico, frio e trovejante. */
function iraDoMar() {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'druida', 'mar', 99, 3)) return;
  const contas = calcula(ficha);
  const forma = recursosDaFicha(ficha, contas).find(r => r.id === 'forma');
  if (!forma || (+(ficha.res || {}).forma || 0) >= forma.max) return mostraAviso('Sem usos de Forma Selvagem.');
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? [...MAPA.alvos].filter(id => MAPA.toks.has(id) && metrosEntre(eu, MAPA.toks.get(id)) <= 1.6) : [];
  gastaRecurso('forma');
  if (eu && temSubclasse(ficha, 'druida', 'mar', 99, 10))
    pedeCondicoes([eu.id], [], 'Nascido da Tempestade', {
      src: eu.id,
      vv: contas.desl,
      res: 'elétrico, frio, trovejante',
      n: 100,
      q: 'ini',
      anc: 'src'
    });
  if (!eu || !alvos.length)
    return mostraAviso('Ira do Mar: o borrifo fica a até 1,5 m de você por 10 minutos. Na mesa, marque (🎯) quem está nele antes de usar.');
  pedeSalvaguarda({
    alvos: alvos.slice(0, 1),
    at: 'con',
    cd: 8 + contas.pb + contas.m.sab,
    nome: 'Ira do Mar',
    dano: { expr: Math.max(1, contas.m.sab) + 'd6', tipo: 'frio', metade: false },
    cond: [],
    src: eu.id,
    ef: { src: eu.id, emp: 1, mt: 4.5 }
  });
}

/* Ajuda da Terra (druida da Terra de 2024, 3º): gasta Forma Selvagem; esfera de 3 m a até 18 m. Quem estiver nela faz CON:
   2d6 necrótico (3d6 no 10º, 4d6 no 14º), metade se passar; um aliado à escolha na esfera recupera o mesmo número de dados em PV.
   Na mesa: os inimigos marcados (🎯) fazem a salvaguarda; o aliado marcado (ou você) recebe a cura. */
function ajudaDaTerra() {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'druida', 'terra', 99, 3)) return;
  const contas = calcula(ficha);
  const forma = recursosDaFicha(ficha, contas).find(r => r.id === 'forma');
  if (!forma || (+(ficha.res || {}).forma || 0) >= forma.max) return mostraAviso('Sem usos de Forma Selvagem.');
  const nivel = nivelNaClasse(ficha, 'druida');
  const dados = (nivel >= 14 ? 4 : nivel >= 10 ? 3 : 2) + 'd6';
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    gastaRecurso('forma');
    return mostraAviso('Ajuda da Terra: ' + dados + ' necrótico (CON, metade se passar) numa esfera de 3 m; um aliado nela recupera ' + dados + ' PV.');
  }
  const marcados = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  const inimigos = marcados.filter(t => opostos(t, eu));
  const aliado = marcados.find(t => !opostos(t, eu)) || eu;
  if (!inimigos.length && aliado === eu && !marcados.length)
    return mostraAviso('Ajuda da Terra: marque (🎯) os inimigos na esfera e, se quiser, o aliado que recebe a cura.');
  gastaRecurso('forma');
  const cura = rolaExpressao(dados).total;
  aplicaDanoDe(eu.id, aliado.id, cura, '', 'Ajuda da Terra', true);
  avisaNaMesa('🌿 Ajuda da Terra: ' + esc(nomeVisto(aliado)) + ' recupera ' + cura + ' PV.');
  if (inimigos.length)
    pedeSalvaguarda({
      alvos: inimigos.map(t => t.id),
      at: 'con',
      cd: 8 + contas.pb + contas.m.sab,
      nome: 'Ajuda da Terra',
      dano: { expr: dados, tipo: 'necrótico', metade: true },
      cond: [],
      src: eu.id
    });
}

/* Espírito Totêmico do Urso (druida do Pastor, 2º, Xanathar): ação bônus, aura de 9 m por 1 minuto; as criaturas escolhidas
   ganham 5 + nível de druida PV temporários (e vantagem em FOR, lembrada no aviso). Na mesa: os aliados marcados (🎯) ou,
   sem marcação, os aliados a até 9 m de você. */
function espiritoDoUrso() {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'druida', 'pastor', 2, 99)) return;
  const espirito = recursoPorNome(ficha, ['Espírito Totêmico']);
  if (!espirito || (+(ficha.res || {})[espirito.id] || 0) >= espirito.max) return mostraAviso('O Espírito Totêmico já foi usado neste descanso.');
  const valor = 5 + nivelNaClasse(ficha, 'druida');
  gastaRecurso(espirito.id);
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    ganhaPvTemporario(fichaAberta(), valor, 'Espírito do Urso');
    salvaFicha(fichaAberta());
    return mostraAviso('Espírito do Urso: ' + valor + ' PV temporários para quem você escolher na aura de 9 m; vantagem em FOR lá dentro.');
  }
  const marcados = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && !opostos(t, eu));
  const alvos = marcados.length ? marcados : aliadosPerto(9);
  alvos.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Espírito do Urso', true));
  avisaNaMesa(
    '✨ Espírito do Urso: ' +
      valor +
      ' PV temporários para ' +
      esc(alvos.map(t => nomeVisto(t)).join(', ')) +
      '. Na aura: vantagem em testes e salvaguardas de FOR.'
  );
}

/* Espírito do Falcão e do Unicórnio (druida Pastor, 2014, 2º): gastam o Espírito Totêmico e ficam valendo até o fim do combate
   (f.dmgX.falcao / f.dmgX.unicornio; 195-fim-de-combate desliga). Só um espírito por vez. */
const ESPIRITOS_DO_PASTOR = {
  falcao: [
    '🪶',
    'Espírito do Falcão',
    'na aura de 9 m, o druida pode usar a reação para dar vantagem num ataque contra uma criatura na aura; vantagem em Percepção pela visão'
  ],
  unicornio: [
    '✨',
    'Espírito do Unicórnio',
    'cada magia de cura com espaço também cura, em nível de druida, os aliados escolhidos na aura de 9 m; vantagem para achar criaturas na aura'
  ]
};
function espiritoDoPastor(animal) {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'druida', 'pastor', 2, 99) || !ESPIRITOS_DO_PASTOR[animal]) return;
  const espirito = recursoPorNome(ficha, ['Espírito Totêmico']);
  if (!espirito || (+(ficha.res || {})[espirito.id] || 0) >= espirito.max) return mostraAviso('O Espírito Totêmico já foi usado neste descanso.');
  const [icone, nome, efeito] = ESPIRITOS_DO_PASTOR[animal];
  gastaRecurso(espirito.id);
  mudaFicha(g => {
    g.dmgX = { ...(g.dmgX || {}), falcao: animal === 'falcao', unicornio: animal === 'unicornio' };
  });
  const tx = icone + ' ' + nome + ': ' + efeito + '.';
  if (SESSAO) avisaNaMesa(esc(ficha.nome || 'Druida') + ' chama o ' + esc(tx));
  mostraAviso(tx);
}

/* Unicórnio: depois de uma magia de cura com espaço, cada aliado a até 9 m (fora o próprio alvo da magia, que já foi curado)
   recebe PV iguais ao nível de druida. Chamada por conjuraMagia (mod/ficha/160-magias), junto do Cálice. */
function curaDoUnicornio(ficha, jaCurados = []) {
  if (!SESSAO || !ficha || !(ficha.dmgX || {}).unicornio || !temSubclasse(ficha, 'druida', 'pastor', 2, 99)) return;
  const eu = tokenDaFichaAberta();
  if (!eu) return;
  const valor = nivelNaClasse(ficha, 'druida');
  const feridos = aliadosPerto(9).filter(t => !jaCurados.includes(t.id) && (infoDoToken(t).pv || [1, 1])[0] < (infoDoToken(t).pv || [1, 1])[1]);
  if (!feridos.length) return;
  feridos.forEach(t => aplicaDanoDe(eu.id, t.id, valor, '', 'Espírito do Unicórnio', true));
  avisaNaMesa('✨ Espírito do Unicórnio: +' + valor + ' PV para ' + esc(feridos.map(t => nomeVisto(t)).join(', ')) + '.');
}
const golpeMisticoVale = (t, srcId) => !!srcId && efeitosDoToken(t).some(e => e.gm && e.src === srcId);

/* Magia de Guerra (Cavaleiro Arcano de 2014): depois de conjurar um truque com a ação (7º), ou qualquer magia (18º, Aprimorada),
   pode atacar com arma como ação bônus. Só avisa: o ataque fica com quem joga. Chamada por conjuraMagia (mod/ficha/160-magias). */
function magiaDeGuerra(f, circulo) {
  if (!f || f.sis !== '2014' || !ehCavaleiroArcano(f, 7, 99)) return;
  const aprimorada = nivelNaClasse(f, 'guerreiro') >= 18;
  if (+circulo > 0 && !aprimorada) return;
  mostraAviso('Magia de Guerra' + (aprimorada ? ' Aprimorada' : '') + ': você pode atacar com arma como ação bônus.');
}

/* Investida Arcana (Cavaleiro Arcano, 15º): ao usar o Surto de Ação, teletransporte até 9 m para um espaço que veja, antes ou depois
   da ação extra. Só avisa; o token é movido à mão. Chamada pelo Surto de Ação da mesa (mod/mesa/900-acoes, ecoesc). */
function investidaArcana(f) {
  if (!f || !ehCavaleiroArcano(f, 15, 15)) return;
  const tx = 'Investida Arcana: ' + (f.nome || 'o guerreiro') + ' pode se teletransportar até 9 m, antes ou depois da ação extra.';
  mostraAviso(tx);
  if (SESSAO) avisaNaMesa('✨ ' + esc(tx));
}
function lamentoDoTumulo() {
  const ficha = fichaAberta();
  const L = COMBATE.lamento;
  if (!lamentoPode()) return;
  const primeiro = MAPA.toks.get(L.primeiro);
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== L.primeiro && t.id !== L.src);
  if (alvos.length !== 1 || !primeiro)
    return mostraAviso('Marque (🎯) uma outra criatura a até 9 m de ' + (primeiro ? nomeVisto(primeiro) : 'quem você acertou') + '.');
  if (metrosEntre(primeiro, alvos[0]) > 9.01) return mostraAviso('Essa criatura está a mais de 9 m do primeiro alvo.');
  const dados = Math.ceil(Math.ceil(nivelNaClasse(ficha, 'ladino') / 2) / 2);
  const rolagem = rolaExpressao(dados + 'd6');
  gastaRecurso(recursoPorNome(ficha, ['Lamentos do Túmulo']).id);
  COMBATE.lamento = null;
  // Amigo da Morte (17º): o dano necrótico atinge as duas criaturas, a segunda e a primeira
  const feridos = nivelNaClasse(ficha, 'ladino') >= 17 ? [alvos[0], primeiro] : [alvos[0]];
  feridos.forEach(t => aplicaDanoDe(L.src, t.id, rolagem.total, 'necrótico', 'Lamentos do Túmulo'));
  const nomes = feridos.map(t => nomeVisto(t)).join(' e ');
  mostraRolagem({ label: '👻 Lamentos do Túmulo', total: rolagem.total, det: esc(rolagem.det + ' necrótico em ' + nomes), mudo: true });
}

/* Santuário Crepuscular (clérigo Crepúsculo, Canalizar Divindade, 2º): esfera de 9 m por 1 minuto; quem termina o turno nela ganha
   1d6 + nível de clérigo de PV temporários (ou encerra amedrontado/enfeitiçado). Aqui: aplica na hora aos aliados a até 9 m;
   nos turnos seguintes, toque de novo (sem gastar) pelo botão "Usar de novo" do santuário. */
function santuarioCrepuscular(deNovo) {
  const ficha = fichaAberta();
  if (!ficha || !temSubclasse(ficha, 'clerigo', 'crepusculo', 2, 3)) return;
  const c = calcula(ficha);
  const canal = recursosDaFicha(ficha, c).find(r => r.id === 'canal_c');
  if (!deNovo) {
    if (!canal || (+(ficha.res || {}).canal_c || 0) >= canal.max) return mostraAviso('Sem usos de Canalizar Divindade.');
    gastaRecurso('canal_c');
  }
  const valor = () => sorteiaFace(6) + nivelNaClasse(ficha, 'clerigo');
  if (!SESSAO || !tokenDaFichaAberta()) {
    const v = valor();
    ganhaPvTemporario(fichaAberta(), v, 'Santuário Crepuscular');
    salvaFicha(fichaAberta());
    return mostraAviso(
      'Santuário Crepuscular: ' + v + ' PV temporários (quem termina o turno na esfera de 9 m ganha 1d6 + ' + nivelNaClasse(ficha, 'clerigo') + ').'
    );
  }
  const lista = aliadosPerto(9).map(t => {
    const v = valor();
    aplicaDanoDe(tokenDaFichaAberta().id, t.id, v, 'temp', 'Santuário Crepuscular', true);
    return nomeVisto(t) + ' ' + v;
  });
  avisaNaMesa('🌙 Santuário Crepuscular: PV temporários para ' + esc(lista.join(', ')) + '.');
}
const TIPO_DO_DRAGAO = { acido: 'ácido', eletrico: 'elétrico', fogo: 'fogo', veneno: 'veneno', frio: 'frio' };

/* Afinidade Elemental (feiticeiro Dracônico, 6º): magia com dano do tipo do ancestral dracônico soma o CAR ao dano (uma rolagem) */
function afinidadeElemental(f, contas, d, expr) {
  const tipo = TIPO_DO_DRAGAO[escolhaDe(f, 'dragao')];
  if (!expr || !tipo || !d || !temSubclasse(f, 'feiticeiro', 'draconica', 6, 6)) return expr;
  if (!tiposDe(d.tipo || '').includes(tipo) || !(contas.m.car > 0)) return expr;
  return expr + '+' + contas.m.car;
}

/* Totem do Lobo (bárbaro Totêmico, 2014): em fúria, os aliados dele têm vantagem nos ataques corpo a corpo contra inimigos a até
   1,5 m dele. Chamada por vantagemNoAtaque (mesa) com o atacante a e o alvo b. */
function totemDoLoboAjuda(a, b) {
  if (!a || !b || metrosEntre(a, b) > 1.51) return false;
  for (const W of MAPA.toks.values()) {
    if (W.id === a.id || opostos(W, a) || !opostos(W, b) || metrosEntre(W, b) > 1.51) continue;
    if (totemEmFuria(infoDoToken(W).f, 'lobo')) return true;
  }
  return false;
}

/* Totem da Águia: em fúria, ataques de oportunidade contra o bárbaro têm desvantagem (vantagemNoAtaque, com oa = ataque de oportunidade) */
function totemDaAguiaProtege(b, oa) {
  return !!(oa && b && totemEmFuria(infoDoToken(b).f, 'aguia'));
}

/* Urso: inimigos a até 1,5 m do bárbaro têm desvantagem nos ataques contra qualquer outro alvo. vantagemNoAtaque (mesa): a ataca b. */
function sintoniaDoUrsoAtrapalha(a, b) {
  if (!a || !b) return false;
  for (const W of MAPA.toks.values()) {
    if (W.id === a.id || W.id === b.id || !opostos(W, a) || metrosEntre(W, a) > 1.51) continue;
    if (sintoniaTotemica(infoDoToken(W).f, 'urso')) return true;
  }
  return false;
}

/* soma n ao primeiro tipo de um dano com partes ("cortante=7+fogo=3"); sem partes, o tipo não guarda valores */
function tipoSomaPrimeiro(tipo, n) {
  const [base, resto] = String(tipo || '').split(/(?=;)/);
  if (!/=/.test(base)) return tipo;
  const partes = base.split('+');
  const [nome, valor] = partes[0].split('=');
  partes[0] = nome + '=' + ((+valor || 0) + n);
  return partes.join('+') + (resto || '');
}

Object.assign(act, {
  espurso() {
    espiritoDoUrso();
  },
  lamento() {
    lamentoDoTumulo();
  },
  pressagiooutro(b) {
    pressagioEmOutro(+b.dataset.v);
  },
  esppastor(b) {
    espiritoDoPastor(b.dataset.v);
  },
  ajudaterra() {
    ajudaDaTerra();
  },
  /* Inspiração em Combate: rola o dado, soma ao dano que está para ser aplicado e gasta a Inspiração */
  /* Sintonia do Lobo: derruba quem foi acertado e gasta a ação bônus */
  loboderruba() {
    const eu = tokenDaFichaAberta();
    const alvos = sintoniaDoLoboAlvos();
    if (!eu || !alvos.length) return;
    pedeCondicoes(
      alvos.map(t => t.id),
      ['caido'],
      'Sintonia do Lobo'
    );
    if (idDoTurnoAtual(eu)) gravaEconomia(eu, { bo: 1 });
    avisaNaMesa('🐺 Sintonia do Lobo: ' + esc(alvos.map(t => nomeVisto(t)).join(', ')) + ' cai no chão (ação bônus).');
    mostraAviso('Alvo derrubado.');
  },
  bidano() {
    const token = tokenDaFichaAberta();
    const e = inspiracaoEmCombate();
    const P = MAPA.dnPend;
    if (!token || !e || !P) return;
    const n = rolaExpressao('1' + e.bi).total;
    tiraEfeito(token.id, [e.id]);
    P.v += n;
    P.tipo = tipoSomaPrimeiro(P.tipo, n);
    Object.keys(P.vs || {}).forEach(id => (P.vs[id] += n));
    Object.keys(P.tps || {}).forEach(id => (P.tps[id] = tipoSomaPrimeiro(P.tps[id], n)));
    mostraRolagem({ label: 'Dano + Inspiração em Combate', total: P.v, det: esc('Somou ' + n + ' (' + e.bi + ') ao dano.'), aplica: true });
  },
  preservarvida() {
    preservarVida();
  },
  mantoinsp() {
    mantoDeInspiracao();
  },
  espguerreiro() {
    espiritoGuerreiro();
  },
  iramar() {
    iraDoMar();
  },
  santuario(b) {
    santuarioCrepuscular(b.dataset.v === '1');
  }
});
