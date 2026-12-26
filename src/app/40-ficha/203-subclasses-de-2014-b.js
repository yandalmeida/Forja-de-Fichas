/* ---------- Subclasses de 2014 (PHB, Xanathar e Tasha): Guerreiro, Ladino, Mago, Monge, Paladino e Patrulheiro ----------
   Bloco B da seção 2 do levantamento (docs/frentes/automacao-dnd-levantamento.md). Cada função diz onde é chamada.
   As subclasses de livros diferentes podem ter a mesma chave depois de subclasseDe tirar o prefixo (o Cavaleiro do Xanathar
   e o Cavaleiro Arcano são 'cavaleiro'; o Espadachim do Xanathar e o de Warcraft são 'espadachim'), então aqui a chave crua
   (f.classes[].sk) é conferida com o prefixo do livro. */

/* prefixos com que cada livro aparece na chave crua: na ficha de 2014 (xge14_) e na de 2024, que também aceita o pacote (xge_) */
const PREFIXOS_DO_LIVRO = { phb: ['', 'phb14_'], xge: ['xge_', 'xge14_'], tce: ['tce_', 'tce14_'] };

/* tem a subclasse daquele livro e o nível (níveis de 2014; na ficha de 2024 o que vinha antes do 3º passa para o 3º) */
/* Lâmina Cantante: Tasha (2º em 2014) e a reedição de 2024 (fr24, 3º) */
const chaveDoMago = ficha => ((ficha.classes || []).find(c => c.c === 'mago') || {}).sk || '';
const cantanteDe2024 = (ficha, nivel) => chaveDoMago(ficha) === 'fr24_cantante24' && nivelNaClasse(ficha, 'mago') >= Math.max(3, nivel);
const ehCantante = (ficha, nivel) => temSub14(ficha, 'mago', 'tce', 'cantante', nivel) || cantanteDe2024(ficha, nivel);

function temSub14(ficha, classe, livro, chave, nivel) {
  if (!ficha || !ficha.classes) return false;
  const chaveCrua = (ficha.classes.find(c => c.c === classe) || {}).sk || '';
  if (!PREFIXOS_DO_LIVRO[livro].some(prefixo => chaveCrua === prefixo + chave)) return false;
  return nivelNaClasse(ficha, classe) >= (ficha.sis === '2014' ? nivel : Math.max(3, nivel));
}

/* recurso da ficha pelo nome, sem calcular a ficha de novo (as contas vêm de quem chama) */
const recursoDaSub14 = (ficha, contas, nome) => recursosDaFicha(ficha, contas).find(r => r.n === nome) || null;
const sobraDoRecurso = (ficha, recurso) => (recurso ? recurso.max - (+(ficha.res || {})[recurso.id] || 0) : 0);
const recursoDoMonge = (ficha, contas) => recursosDaFicha(ficha, contas).find(r => r.id === 'ki' || r.id === 'foco') || null;
const ehRecursoDoMonge = recurso => recurso.id === 'ki' || recurso.id === 'foco';

/* inimigos marcados (🎯) no mapa, até `metros` do meu token (sem limite quando metros não vem) */
function inimigosMarcados(eu, metros) {
  return [...MAPA.alvos]
    .map(id => MAPA.toks.get(id))
    .filter(t => t && t.id !== eu.id && opostos(t, eu) && (metros == null || metrosEntre(eu, t) <= metros + 0.01));
}

/* ================= dano e bônus nas armas (entra em FONTES_DE_DANO_EXTRA, 10-nucleo/081) ================= */
function danosDeSubclasses14b({ ficha, contas }, add) {
  const ligado = ficha.dmgX || {};
  const guerreiro = nivelNaClasse(ficha, 'guerreiro');
  // Poder Gigante (Cavaleiro Rúnico, 3º): enquanto dura, 1×/turno +1d6 (1d8 no 10º, 1d10 no 18º)
  if (ligado.gigante && temSub14(ficha, 'guerreiro', 'tce', 'runico', 3))
    add({ id: 'gigante', n: 'Poder Gigante', e: guerreiro >= 18 ? '1d10' : guerreiro >= 10 ? '1d8' : '1d6', q: '1×/turno, com Poder Gigante ligado' });
  // Marca Inabalável (Cavaleiro do Xanathar, 3º): o ataque de ação bônus contra o marcado que feriu outra pessoa
  const marca = temSub14(ficha, 'guerreiro', 'xge', 'cavaleiro', 3) && recursoDaSub14(ficha, contas, 'Ataque da Marca Inabalável');
  if (marca)
    add({
      id: 'marcainab',
      n: 'Ataque da Marca Inabalável',
      e: String(Math.floor(guerreiro / 2)),
      adv: true,
      gasta: marca.id,
      w: W => W.corpo,
      q: 'ação bônus contra o alvo marcado que feriu outra pessoa · vantagem · gasta 1 uso ao rolar o dano e desliga sozinho'
    });
  danosDoMonge14(ficha, contas, ligado, add);
  danosDoLadino14(ficha, ligado, add);
  // Canção da Vitória (Lâmina Cantante, 14º): na Canção da Lâmina, + INT no dano corpo a corpo com arma
  if (ligado.cancao && temSub14(ficha, 'mago', 'tce', 'cantante', 14))
    add({
      id: 'cancaovit',
      n: 'Canção da Vitória',
      e: String(Math.max(1, contas.m.int)),
      w: W => W.corpo,
      sempre: true,
      q: 'na Canção da Lâmina · corpo a corpo'
    });
  // Emboscador Terrível (Perseguidor Obscuro, 3º): o ataque a mais do primeiro turno causa +1d8 (na mesa, só na 1ª rodada)
  const primeiraRodada = !SESSAO || (typeof rodada1 === 'function' && rodada1());
  if (primeiraRodada && temSub14(ficha, 'patrulheiro', 'xge', 'perseguidor', 3))
    add({ id: 'emboscador', n: 'Emboscador Terrível', e: '1d8', q: 'primeiro turno do combate, no ataque a mais da ação Atacar' });
  // Enxame Reunido (Guardião do Enxame, 3º): 1×/turno, logo depois de acertar; 1d8 no 11º
  if (temSub14(ficha, 'patrulheiro', 'tce', 'enxame', 3))
    add({
      id: 'enxame',
      n: 'Enxame Reunido',
      e: nivelNaClasse(ficha, 'patrulheiro') >= 11 ? '1d8' : '1d6',
      tp: 'perfurante',
      q: '1×/turno ao acertar · perfurante (ou, no lugar, empurrar 4,5 m ou mover você 1,5 m)'
    });
}

function danosDoMonge14(ficha, contas, ligado, add) {
  if (temSub14(ficha, 'monge', 'xge', 'kensei', 3))
    add({ id: 'dispkensei', n: 'Disparo do Kensei', e: '1d4', w: W => W.dist, q: 'ação bônus · cada acerto com a arma de kensei à distância neste turno' });
  const ki = recursoDoMonge(ficha, contas);
  if (ki && temSub14(ficha, 'monge', 'xge', 'kensei', 6))
    add({
      id: 'golpehabil',
      n: 'Golpe Hábil',
      e: dadoArtesMarciais(ficha),
      gasta: ki.id,
      q: '1×/turno, ao acertar com arma de kensei · gasta 1 ponto de ki ao rolar o dano e desliga sozinho'
    });
  // Corpo da Forma Astral (11º): com os Braços Astrais, 1×/turno mais um dado de Artes Marciais
  if (ligado.bracos && temSub14(ficha, 'monge', 'tce', 'astral', 11))
    add({ id: 'corpoastral', n: 'Corpo da Forma Astral', e: dadoArtesMarciais(ficha), q: '1×/turno, golpe com os Braços Astrais · energia' });
}

function danosDoLadino14(ficha, ligado, add) {
  if (!temSub14(ficha, 'ladino', 'xge', 'inquiridor', 3)) return;
  // Combatente Perspicaz (3º): ligado depois de vencer a Intuição contra a Enganação do alvo; o Furtivo vale sem vantagem (alvosDoFurtivo)
  add({
    id: 'perspicaz',
    n: 'Combatente Perspicaz',
    e: '',
    q: 'ligue depois de vencer Intuição × Enganação do alvo (ação bônus) · 1 minuto de Ataque Furtivo contra ele sem precisar de vantagem'
  });
  // Olhar da Fraqueza (17º): +3d6 no Furtivo contra o alvo do Combatente Perspicaz
  if (ligado.perspicaz && temSub14(ficha, 'ladino', 'xge', 'inquiridor', 17))
    add({ id: 'olharfraq', n: 'Olhar da Fraqueza', e: '3d6', q: 'junto do Ataque Furtivo contra o alvo do Combatente Perspicaz' });
}

/* Combatente Perspicaz ligado: o Ataque Furtivo vale sem vantagem (se não houver desvantagem). Chamada por alvosDoFurtivo (10-nucleo/080). */
const furtivoPerspicaz = ficha => !!(ficha.dmgX || {}).perspicaz && temSub14(ficha, 'ladino', 'xge', 'inquiridor', 3);

/* ================= CA a mais na ficha (bonusDeCaProprios, 10-nucleo/055) =================
   Não chama calcula (seria uma conta dentro da outra): a Canção guarda a INT do momento em que foi ligada. */
function caDeSubclasses14b(ficha) {
  const lista = [];
  const ligado = ficha.dmgX || {};
  if (ligado.cancao && +ficha.cancaoCa && ehCantante(ficha, 2)) lista.push(['Canção da Lâmina', +ficha.cancaoCa]);
  // Magia Duradoura (Mago de Guerra, 10º): +2 na CA enquanto se concentra
  if (ficha.conc && temSub14(ficha, 'mago', 'xge', 'guerra', 10)) lista.push(['Magia Duradoura', 2]);
  return lista;
}

/* ================= reações ao sofrer dano (reacaoFicha, 20-mesa/080) ================= */
function reacoesDeSubclasses14b(ficha, contas, ataque, dano) {
  const opcoes = [];
  const ca = ataque ? (ataque.ca ?? contas.ca) : contas.ca;
  // Deflexão Arcana (Mago de Guerra, 2º): +2 na CA contra o ataque; depois, só truques até o fim do próximo turno
  if (ataque && ataque.n !== 20 && ataque.t < ca + 2 && temSub14(ficha, 'mago', 'xge', 'guerra', 2))
    opcoes.push({
      n: 'Deflexão Arcana',
      d: `CA ${ca + 2} contra ${ataque.t}: o ataque erra · depois, só truques até o fim do seu próximo turno`,
      fx: () => 0,
      ac: 1,
      apos: () => blindagemDefletora(ficha)
    });
  const canto = cancaoDaDefesa(ficha, contas);
  if (canto) opcoes.push(canto);
  // Força diante da Morte (Samurai, 18º): o dano que levaria a 0 PV fica para depois de um turno extra
  const forca = temSub14(ficha, 'guerreiro', 'xge', 'samurai', 18) && recursoDaSub14(ficha, contas, 'Força diante da Morte');
  if (forca && sobraDoRecurso(ficha, forca) > 0 && dano >= (+(ficha.pv || {}).atual || 0) + (+(ficha.pv || {}).temp || 0))
    opcoes.push({
      n: 'Força diante da Morte',
      d: 'cai a 0 PV, mas joga um turno extra agora; dano nesse turno conta como falha contra a morte · gasta 1 uso',
      res: forca.id,
      fx: y => y,
      apos: () => avisaNaMesa('⚔ Força diante da Morte: ' + esc(ficha.nome || 'o samurai') + ' joga um turno extra antes de cair inconsciente.')
    });
  return opcoes;
}

/* Canção da Defesa (Lâmina Cantante, 10º): na Canção, gasta o menor espaço livre e reduz o dano em 5 × o círculo */
function cancaoDaDefesa(ficha, contas) {
  if (!(ficha.dmgX || {}).cancao || !ehCantante(ficha, 10)) return null;
  const livre = espacosLivres(ficha, contas)[0];
  if (livre == null) return null;
  const pacto = String(livre)[0] === 'p';
  const circulo = pacto ? +String(livre).slice(1) : +livre;
  return {
    n: 'Canção da Defesa',
    d: 'reduz ' + 5 * circulo + ' · gasta ' + (pacto ? 'espaço de pacto' : 'espaço de ' + circulo + 'º'),
    fx: valor => {
      if (pacto) ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
      else ficha.slots[circulo] = (+ficha.slots[circulo] || 0) + 1;
      salvaFicha(ficha);
      return { v: Math.max(0, valor - 5 * circulo), tx: 'reduziu ' + 5 * circulo };
    }
  };
}

/* Blindagem Defletora (Mago de Guerra, 14º): ao usar a Deflexão, até três inimigos marcados a até 18 m sofrem metade do nível de mago */
function blindagemDefletora(ficha) {
  if (!temSub14(ficha, 'mago', 'xge', 'guerra', 14)) return;
  const eu = tokenDaFichaAberta();
  const alvos = eu ? inimigosMarcados(eu, 18).slice(0, 3) : [];
  const valor = Math.floor(nivelNaClasse(ficha, 'mago') / 2);
  if (!alvos.length)
    return mostraAviso('Blindagem Defletora: até três criaturas a até 18 m sofrem ' + valor + ' de energia (marque-as com 🎯 da próxima vez).');
  alvos.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'energia', 'Blindagem Defletora'));
}

/* ================= depois de atacar (efeitosDeTerAtacado, 10-nucleo/092) =================
   - Marca Inabalável (Cavaleiro do Xanathar, 3º): quem ele acerta corpo a corpo com arma fica marcado até o fim do próximo turno dele;
     a até 1,5 m dele, o marcado tem desvantagem para atacar outros (desvantagemDeSubclasses14b). Marcar de novo tira a marca antiga.
   - Manter a Linha (10º): acertar um ataque de oportunidade deixa o deslocamento do alvo em 0 até o fim do turno. */
function aoAtacarSubclasses14b(extra, src, alvos, acertos) {
  const ficha = src && infoDoToken(src).f;
  if (!ficha || !acertos.length || !temSub14(ficha, 'guerreiro', 'xge', 'cavaleiro', 3)) return;
  const pertos = acertos.filter(id => {
    const t = MAPA.toks.get(id);
    return t && extra.sitW && metrosEntre(src, t) <= temArmaDeAlcance(src) + 0.01;
  });
  if (pertos.length) {
    [...MAPA.toks.values()].forEach(t => {
      const velhas = efeitosDoToken(t).filter(e => e.mi && e.src === src.id);
      if (velhas.length && !pertos.includes(t.id))
        tiraEfeito(
          t.id,
          velhas.map(e => e.id)
        );
    });
    pedeCondicoes(pertos, [], 'Marca Inabalável', { src: src.id, mi: 1, n: 1, q: 'fim', anc: 'src' });
  }
  if (extra.oa && temSub14(ficha, 'guerreiro', 'xge', 'cavaleiro', 10))
    pedeCondicoes(acertos, [], 'Manter a Linha', { src: src.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo', ja: 1 });
}

/* ================= errou: rolar de novo (ofereceVirarOErro, 10-nucleo/092) =================
   Mestre Duelista (Espadachim, 17º, 1×/descanso curto): de novo com vantagem. Precisão Infalível (Kensei, 17º) e Agitação
   Perseguidora (Perseguidor Obscuro, 11º): 1×/turno, de novo. Devolve true se ofereceu (a janela de "errou por pouco" fica de fora). */
function novaChanceNoErro(ficha, rolagem, doAlvo, refaz, inspiracao) {
  if (!doAlvo || doAlvo.n == null || !rolagem.src) return false;
  const contas = calcula(ficha);
  const duelista = temSub14(ficha, 'ladino', 'xge', 'espadachim', 17) && recursoDaSub14(ficha, contas, 'Mestre Duelista');
  const opcoes = [];
  if (sobraDoRecurso(ficha, duelista) > 0) opcoes.push(['duelista', 'Mestre Duelista (com vantagem, gasta o uso)']);
  if (temSub14(ficha, 'monge', 'xge', 'kensei', 17) && !situacaoUsou(rolagem.src, 'precisao')) opcoes.push(['precisao', 'Precisão Infalível (1×/turno)']);
  if (temSub14(ficha, 'patrulheiro', 'xge', 'perseguidor', 11) && !situacaoUsou(rolagem.src, 'agitacao'))
    opcoes.push(['agitacao', 'Agitação Perseguidora (outro ataque, 1×/turno)']);
  if (!opcoes.length) return false;
  COMBATE.inspAtaque = inspiracao;
  COMBATE.novaChance = { refaz, antigo: doAlvo.t, bonus: doAlvo.t - doAlvo.n, src: rolagem.src.id, duelista: duelista && duelista.id };
  setTimeout(
    () =>
      abreJanela(
        '<h3>🎯 Errou</h3><p>Quer rolar o ataque de novo?</p><div style="display:grid;gap:8px">' +
          opcoes.map(([k, n]) => `<button class="btn" data-a="novachance" data-v="${k}">${esc(n)}</button>`).join('') +
          (inspiracao ? botaoDaInspiracaoNoAtaque(inspiracao) : '') +
          '<button class="btn ghost" data-a="fechamodal">Deixar errar</button></div>'
      ),
    500
  );
  return true;
}

/* ================= botões nos recursos (botoesExtrasDoRecurso, 40-ficha/192) ================= */
function botoesDeSubclasses14b(ficha, recurso, desligado) {
  const botao = (acao, texto, titulo, extra = '') => `<button class="btn sm" data-a="${acao}"${extra}${desligado} title="${titulo}">${texto}</button>`;
  const ligado = ficha.dmgX || {};
  if (recurso.n === 'Disparo Arcano' && temSub14(ficha, 'guerreiro', 'xge', 'arqueiro', 3))
    return botao('disparoarcjan', 'Disparar', 'Depois de acertar com o arco: escolha a flecha mágica');
  if (recurso.n === 'Poder Gigante' && temSub14(ficha, 'guerreiro', 'tce', 'runico', 3))
    return ligado.gigante
      ? `<button class="btn sm" data-a="podergigante" data-v="0">Encerrar</button>`
      : botao('podergigante', 'Usar', 'Ação bônus: Grande, vantagem em FOR e dano extra', ' data-v="1"');
  const runa = { 'Runa do Fogo': 'fogo', 'Runa da Pedra': 'pedra', 'Runa da Colina': 'colina', 'Runa do Gelo': 'gelo' }[recurso.n];
  if (runa && temSub14(ficha, 'guerreiro', 'tce', 'runico', 3)) return botao('invocaruna', 'Invocar', 'Invoca a runa', ` data-v="${runa}"`);
  if (recurso.n === 'Canção da Lâmina' && ehCantante(ficha, 2))
    return ligado.cancao
      ? `<button class="btn sm" data-a="cancaolamina" data-v="0">Encerrar</button>`
      : botao('cancaolamina', 'Cantar', 'Ação bônus: + INT na CA e +3 m de deslocamento', ' data-v="1"');
  if (recurso.n === 'Surto de Poder' && temSub14(ficha, 'mago', 'xge', 'guerra', 6))
    return botao('surtopoder', 'Usar', 'Depois de ferir com magia: + metade do nível de mago em energia no alvo marcado');
  if (ehRecursoDoMonge(recurso)) return botoesDoMonge14(ficha, desligado, ligado);
  if (recurso.n === 'Repreensão Vigilante' && temSub14(ficha, 'paladino', 'tce', 'vigilantes', 15))
    return `<button class="btn sm" data-a="repreensaovig" title="Reação: 2d8 + CAR de energia em quem causou a salvaguarda (marcado)">Revidar</button>`;
  if (recurso.n === 'Espírito Protetor' && temSub14(ficha, 'paladino', 'xge', 'redencao', 15))
    return `<button class="btn sm" data-a="espprotetor" title="Fim do seu turno, abaixo da metade dos PV: 1d6 + metade do nível">Curar</button>`;
  const supremo = { 'Conquistador Invencível': ['xge', 'conquista'], 'Baluarte Mortal': ['tce', 'vigilantes'] }[recurso.n];
  if (supremo && temSub14(ficha, 'paladino', supremo[0], supremo[1], 20)) return botao('pal20de14', 'Usar', recurso.n, ` data-v="${supremo[1]}"`);
  return '';
}

function botoesDoMonge14(ficha, desligado, ligado) {
  let html = '';
  if (temSub14(ficha, 'monge', 'tce', 'astral', 3))
    html += ligado.bracos
      ? `<button class="btn sm" data-a="bracosastrais" data-v="0">Recolher braços</button>`
      : `<button class="btn sm" data-a="bracosastrais" data-v="1"${desligado} title="Ação bônus, 1 ki: DES ou 2 dados de Artes Marciais">Braços Astrais</button>`;
  if (temSub14(ficha, 'monge', 'xge', 'almasolar', 11))
    html += `<button class="btn sm" data-a="explosaocalc"${desligado} title="Ação, 2 ki ou mais: esfera de 6 m, CON ou 2d6 radiante">Explosão Calcinante</button>`;
  return html;
}

/* Raio Solar Radiante (Alma Solar, 3º): ataque à distância de 9 m com DES, dado de Artes Marciais + DES radiante. Fica na lista de
   armas (marcado com solar: 1) enquanto a ficha tiver a subclasse. Chamada por desenhaFicha (40-ficha/020). */
function sincronizaRaioSolar(ficha) {
  const devia = temSub14(ficha, 'monge', 'xge', 'almasolar', 3) ? dadoArtesMarciais(ficha) : '';
  const atual = (ficha.armas || []).find(arma => arma.solar);
  if ((atual ? atual.dado : '') === devia) return;
  const raio = { nome: 'Raio Solar Radiante', dado: devia, tipo: 'radiante', flag: 'r', attr: 'des', prof: true, bonus: 0, props: [], ativa: true, solar: 1 };
  ficha.armas = [...(ficha.armas || []).filter(arma => !arma.solar), ...(devia ? [raio] : [])];
  salvaFicha(ficha);
}

/* exported danosDeSubclasses14b, furtivoPerspicaz, caDeSubclasses14b, reacoesDeSubclasses14b, aoAtacarSubclasses14b, novaChanceNoErro, botoesDeSubclasses14b, sincronizaRaioSolar */
