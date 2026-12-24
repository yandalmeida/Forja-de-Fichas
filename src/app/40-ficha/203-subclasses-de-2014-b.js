/* ---------- Subclasses de 2014 (PHB, Xanathar e Tasha): Guerreiro, Ladino, Mago, Monge, Paladino e Patrulheiro ----------
   Bloco B da seção 2 do levantamento (docs/frentes/automacao-dnd-levantamento.md). Cada função diz onde é chamada.
   As subclasses de livros diferentes podem ter a mesma chave depois de subclasseDe tirar o prefixo (o Cavaleiro do Xanathar
   e o Cavaleiro Arcano são 'cavaleiro'; o Espadachim do Xanathar e o de Warcraft são 'espadachim'), então aqui a chave crua
   (f.classes[].sk) é conferida com o prefixo do livro. */

/* prefixos com que cada livro aparece na chave crua: na ficha de 2014 (xge14_) e na de 2024, que também aceita o pacote (xge_) */
const PREFIXOS_DO_LIVRO = { phb: ['', 'phb14_'], xge: ['xge_', 'xge14_'], tce: ['tce_', 'tce14_'] };

/* tem a subclasse daquele livro e o nível (níveis de 2014; na ficha de 2024 o que vinha antes do 3º passa para o 3º) */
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
  if (ligado.cancao && +ficha.cancaoCa && temSub14(ficha, 'mago', 'tce', 'cantante', 2)) lista.push(['Canção da Lâmina', +ficha.cancaoCa]);
  // Magia Duradoura (Mago de Guerra, 10º): +2 na CA enquanto se concentra
  if (ficha.conc && temSub14(ficha, 'mago', 'xge', 'guerra', 10)) lista.push(['Magia Duradoura', 2]);
  return lista;
}

/* ================= Disparo Arcano (Arqueiro Arcano, 3º) =================
   O acerto com arco já foi rolado; o botão aplica a opção no alvo marcado (🎯). CD 8 + INT + proficiência; dados dobram no 18º. */
const DISPAROS_ARCANOS = {
  banir: { n: 'Flecha Banidora', at: 'car', cond: ['incapacitado'], ef: { vel0: 1, n: 1, q: 'fim', anc: 'alvo' }, dano18: ['2d6', 'energia'] },
  seduzir: { n: 'Flecha Sedutora', dano: ['2d6', 'psíquico'], at: 'sab', cond: ['enfeiticado'], ef: { n: 1, q: 'ini', anc: 'src' } },
  explosiva: { n: 'Flecha Explosiva', dano: ['2d6', 'energia'], area: 3 },
  debil: { n: 'Flecha Debilitante', dano: ['2d6', 'necrótico'], at: 'con', cond: [], ef: { n: 1, q: 'ini', anc: 'src' } },
  agarr: { n: 'Flecha Agarradora', dano: ['2d6', 'veneno'], ef: { vp: -3, n: 10, q: 'ini', anc: 'src' } },
  perfur: { n: 'Flecha Perfurante', at: 'des', tiro: 'perfurante', meio: true },
  busca: { n: 'Flecha Buscadora', at: 'des', tiro: 'energia', meio: true },
  sombria: { n: 'Flecha Sombria', dano: ['2d6', 'psíquico'], at: 'sab', cond: ['cego'], ef: { n: 1, q: 'ini', anc: 'src' } }
};
const dobraDados = expressao => expressao.replace(/^(\d+)d/, (_, n) => 2 * n + 'd');

function disparoArcanoJanela() {
  const ficha = fichaAberta();
  const conhecidos = ((ficha && ficha.esc) || {}).tiros || [];
  const opcoes = Object.entries(DISPAROS_ARCANOS).filter(([k]) => !conhecidos.length || conhecidos.includes(k));
  abreJanela(
    '<h3>Disparo Arcano</h3><p class="mute" style="margin:0 0 10px">Depois de acertar com o arco, marque (🎯) o alvo e escolha.</p>' +
      '<div style="display:grid;gap:8px">' +
      opcoes.map(([k, d]) => `<button class="btn" data-a="disparoarc" data-v="${k}">${esc(d.n)}</button>`).join('') +
      '</div>'
  );
}

function disparoArcano(chave) {
  const ficha = fichaAberta();
  const disparo = DISPAROS_ARCANOS[chave];
  if (!ficha || !disparo || !temSub14(ficha, 'guerreiro', 'xge', 'arqueiro', 3)) return;
  const contas = calcula(ficha);
  const recurso = recursoDaSub14(ficha, contas, 'Disparo Arcano');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Disparo Arcano (voltam no descanso curto).');
  fechaJanela();
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? inimigosMarcados(eu) : [];
  if (eu && !alvos.length) return mostraAviso('Disparo Arcano: marque (🎯) o alvo da flecha.');
  gastaRecurso(recurso.id);
  const aprimorado = nivelNaClasse(ficha, 'guerreiro') >= 18;
  const cd = 8 + contas.pb + contas.m.int;
  const dano = disparo.dano ? [aprimorado ? dobraDados(disparo.dano[0]) : disparo.dano[0], disparo.dano[1]] : aprimorado && disparo.dano18;
  if (!eu) return mostraAviso(disparo.n + ': CD ' + cd + (dano ? ' · ' + dano[0] + ' ' + dano[1] : '') + '. Aplique no alvo.');
  if (disparo.tiro) return disparoSemRolagem(ficha, contas, disparo, eu, alvos, cd, aprimorado);
  const atingidos = disparo.area ? tokensPerto(alvos[0], disparo.area) : alvos.slice(0, 1);
  if (dano) {
    const rolagem = rolaExpressao(dano[0]);
    atingidos.forEach(t => aplicaDanoDe(eu.id, t.id, rolagem.total, dano[1], disparo.n));
  }
  if (disparo.at)
    pedeSalvaguarda({ alvos: [alvos[0].id], at: disparo.at, cd, nome: disparo.n, cond: disparo.cond || [], src: eu.id, ef: { src: eu.id, ...disparo.ef } });
  else if (disparo.ef) pedeCondicoes([alvos[0].id], [], disparo.n, { src: eu.id, ...disparo.ef });
  avisaNaMesa('🏹 ' + esc(ficha.nome || 'Arqueiro') + ' usa ' + disparo.n + (dano ? ' (' + dano[0] + ' ' + dano[1] + ')' : '') + '.');
}

/* criaturas a até `metros` de um token (ele incluído) */
const tokensPerto = (centro, metros) => [...MAPA.toks.values()].filter(t => t.id === centro.id || metrosEntre(centro, t) <= metros + 0.01);

/* Perfurante e Buscadora: sem rolagem de ataque; DES contra o dano da flecha + 1d6 (2d6 no 18º), metade se passar */
function disparoSemRolagem(ficha, contas, disparo, eu, alvos, cd, aprimorado) {
  const arco = (ficha.armas || []).find(w => w.ativa !== false && /arco/i.test(w.nome || '')) || { dado: '1d8' };
  const expr = arco.dado + '+' + (aprimorado ? '2d6' : '1d6') + comSinal(contas.m.des);
  pedeSalvaguarda({ alvos: alvos.map(t => t.id), at: 'des', cd, nome: disparo.n, dano: { expr, tipo: disparo.tiro, metade: true }, cond: [], src: eu.id });
}

/* ================= Poder Gigante e runas (Cavaleiro Rúnico) ================= */
function poderGigante(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'guerreiro', 'tce', 'runico', 3)) return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), gigante: false }));
    if (eu) tiraEfeitoPeloNome(eu, 'Poder Gigante');
    return mostraAviso('Poder Gigante encerrado.');
  }
  const recurso = recursoDaSub14(ficha, calcula(ficha), 'Poder Gigante');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Poder Gigante.');
  const faz = () => {
    gastaRecurso(recurso.id);
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), gigante: true }));
    if (eu) pedeCondicoes([eu.id], [], 'Poder Gigante', { src: eu.id, tp: 'for', n: 10, q: 'ini', anc: 'src' });
    const enorme = nivelNaClasse(ficha, 'guerreiro') >= 18 ? ' (ou Enorme, com +1,5 m de alcance)' : '';
    mostraAviso('Poder Gigante: Grande' + enorme + ' por 1 minuto, vantagem em FOR e +dano 1×/turno (entra no dano da arma).');
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

function tiraEfeitoPeloNome(token, nome) {
  const ids = efeitosDoToken(token)
    .filter(e => e.n === nome)
    .map(e => e.id);
  if (ids.length) tiraEfeito(token.id, ids);
}

/* runas que dá para invocar com um toque: Fogo (no alvo acertado), Pedra (alvo marcado), Colina e Gelo (em você) */
function invocaRuna(runa) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'guerreiro', 'tce', 'runico', 3)) return;
  const contas = calcula(ficha);
  const nome = { fogo: 'Runa do Fogo', pedra: 'Runa da Pedra', colina: 'Runa da Colina', gelo: 'Runa do Gelo' }[runa];
  const recurso = recursoDaSub14(ficha, contas, nome);
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso(nome + ' já foi invocada (volta no descanso curto).');
  const cd = 8 + contas.pb + contas.m.con;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if ((runa === 'fogo' || runa === 'pedra') && eu && !alvo) return mostraAviso(nome + ': marque (🎯) o alvo.');
  gastaRecurso(recurso.id);
  if (!eu) return mostraAviso(nome + ' invocada (CD ' + cd + '). Aplique o efeito à mão.');
  if (runa === 'fogo') {
    const rolagem = rolaExpressao('2d6');
    aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'fogo', nome);
    const queima = { src: eu.id, n: 10, q: 'ini', anc: 'src', per: { e: '2d6', tp: 'fogo', q: 'ini' }, rep: { at: 'for', cd } };
    pedeSalvaguarda({ alvos: [alvo.id], at: 'for', cd, nome, cond: ['impedido'], src: eu.id, ef: queima });
  }
  if (runa === 'pedra') {
    const ef = { src: eu.id, vel0: 1, n: 10, q: 'ini', anc: 'src', rep: { at: 'sab', cd } };
    pedeSalvaguarda({ alvos: [alvo.id], at: 'sab', cd, nome, cond: ['enfeiticado', 'incapacitado'], src: eu.id, ef });
  }
  if (runa === 'colina') pedeCondicoes([eu.id], [], nome, { src: eu.id, res: 'contundente,cortante,perfurante', n: 10, q: 'ini', anc: 'src' });
  if (runa === 'gelo') avisaNaMesa('❄ Runa do Gelo: +2 em testes e salvaguardas de FOR e CON por 10 minutos.');
  else avisaNaMesa('✨ ' + esc(ficha.nome || 'Cavaleiro Rúnico') + ' invoca a ' + nome + '.');
}

/* ================= Canção da Lâmina (Lâmina Cantante, 2º) =================
   Ação bônus, 1 minuto: + INT na CA (caDeSubclasses14b) e +3 m de deslocamento (efeito no token). Acaba com o combate. */
function cancaoDaLamina(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'mago', 'tce', 'cantante', 2)) return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), cancao: false }));
    if (eu) tiraEfeitoPeloNome(eu, 'Canção da Lâmina');
    return mostraAviso('Canção da Lâmina encerrada.');
  }
  const contas = calcula(ficha);
  const recurso = recursoDaSub14(ficha, contas, 'Canção da Lâmina');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem usos de Canção da Lâmina.');
  if (ficha.escudo) return mostraAviso('Canção da Lâmina: não funciona com escudo.');
  const inteligencia = Math.max(1, contas.m.int);
  const faz = () => {
    gastaRecurso(recurso.id);
    mudaFicha(g => {
      g.dmgX = { ...(g.dmgX || {}), cancao: true };
      g.cancaoCa = inteligencia;
    });
    if (eu) pedeCondicoes([eu.id], [], 'Canção da Lâmina', { src: eu.id, vp: 3, n: 10, q: 'ini', anc: 'src' });
    mostraAviso('Canção da Lâmina: +' + inteligencia + ' na CA e na concentração, +3 m de deslocamento e vantagem em Acrobacia por 1 minuto.');
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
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
  if (!(ficha.dmgX || {}).cancao || !temSub14(ficha, 'mago', 'tce', 'cantante', 10)) return null;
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

/* Surto de Poder (Mago de Guerra, 6º): 1×/turno, depois de causar dano com magia de mago, um alvo sofre metade do nível de mago em energia */
function surtoDePoder() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'mago', 'xge', 'guerra', 6)) return;
  const recurso = recursoDaSub14(ficha, calcula(ficha), 'Surto de Poder');
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso('Sem Surtos de Poder guardados.');
  const valor = Math.max(1, Math.floor(nivelNaClasse(ficha, 'mago') / 2));
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if (eu && !alvo) return mostraAviso('Surto de Poder: marque (🎯) o alvo que a magia acabou de ferir.');
  gastaRecurso(recurso.id);
  if (!eu) return mostraAviso('Surto de Poder: +' + valor + ' de energia num alvo da magia.');
  aplicaDanoDe(eu.id, alvo.id, valor, 'energia', 'Surto de Poder');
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

/* Marca Inabalável: desvantagem para o marcado atacar outro que não quem marcou, se estiver a até 1,5 m dele.
   Chamada por vantagemNoAtaque (mod/mesa/060). */
function desvantagemDeSubclasses14b(atacante, alvo, conta) {
  if (!atacante || !alvo) return;
  const marca = efeitosDoToken(atacante).find(e => e.mi && e.src && e.src !== alvo.id);
  const quemMarcou = marca && MAPA.toks.get(marca.src);
  if (quemMarcou && metrosEntre(atacante, quemMarcou) <= 1.51) conta.d.push('Marca Inabalável');
}

/* ================= errou: rolar de novo (ofereceVirarOErro, 10-nucleo/092) =================
   Mestre Duelista (Espadachim, 17º, 1×/descanso curto): de novo com vantagem. Precisão Infalível (Kensei, 17º) e Agitação
   Perseguidora (Perseguidor Obscuro, 11º): 1×/turno, de novo. Devolve true se ofereceu (a janela de "errou por pouco" fica de fora). */
function novaChanceNoErro(ficha, rolagem, doAlvo, refaz) {
  if (!doAlvo || doAlvo.n == null || !rolagem.src) return false;
  const contas = calcula(ficha);
  const duelista = temSub14(ficha, 'ladino', 'xge', 'espadachim', 17) && recursoDaSub14(ficha, contas, 'Mestre Duelista');
  const opcoes = [];
  if (sobraDoRecurso(ficha, duelista) > 0) opcoes.push(['duelista', 'Mestre Duelista (com vantagem, gasta o uso)']);
  if (temSub14(ficha, 'monge', 'xge', 'kensei', 17) && !situacaoUsou(rolagem.src, 'precisao')) opcoes.push(['precisao', 'Precisão Infalível (1×/turno)']);
  if (temSub14(ficha, 'patrulheiro', 'xge', 'perseguidor', 11) && !situacaoUsou(rolagem.src, 'agitacao'))
    opcoes.push(['agitacao', 'Agitação Perseguidora (outro ataque, 1×/turno)']);
  if (!opcoes.length) return false;
  COMBATE.novaChance = { refaz, antigo: doAlvo.t, bonus: doAlvo.t - doAlvo.n, src: rolagem.src.id, duelista: duelista && duelista.id };
  setTimeout(
    () =>
      abreJanela(
        '<h3>🎯 Errou</h3><p>Quer rolar o ataque de novo?</p><div style="display:grid;gap:8px">' +
          opcoes.map(([k, n]) => `<button class="btn" data-a="novachance" data-v="${k}">${esc(n)}</button>`).join('') +
          '<button class="btn ghost" data-a="fechamodal">Deixar errar</button></div>'
      ),
    500
  );
  return true;
}

function usaNovaChance(tipo) {
  const chance = COMBATE.novaChance;
  fechaJanela();
  if (!chance) return;
  COMBATE.novaChance = null;
  const src = MAPA.toks.get(chance.src);
  const dados = tipo === 'duelista' ? [sorteiaFace(20), sorteiaFace(20)] : [sorteiaFace(20)];
  const d20 = Math.max(...dados);
  if (tipo === 'duelista') gastaRecurso(chance.duelista);
  else if (src) situacaoMarca(src, tipo);
  const nome = { duelista: 'Mestre Duelista', precisao: 'Precisão Infalível', agitacao: 'Agitação Perseguidora' }[tipo];
  // refaz soma ao total antigo: passa a diferença entre o total novo e o antigo
  const novoTotal = d20 + chance.bonus;
  chance.refaz(novoTotal - chance.antigo, nome + ' d20[' + dados.join(',') + ']');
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
  if (recurso.n === 'Canção da Lâmina' && temSub14(ficha, 'mago', 'tce', 'cantante', 2))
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

/* Braços da Forma Astral (Forma Astral, 3º): ação bônus e 1 ki; inimigos marcados a até 3 m fazem DES ou sofrem dois dados de Artes
   Marciais de energia. Ficam ligados (dmgX.bracos) até recolher ou o combate acabar. */
function bracosAstrais(ligar) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'monge', 'tce', 'astral', 3)) return;
  if (!ligar) {
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), bracos: false }));
    return mostraAviso('Braços Astrais recolhidos.');
  }
  const contas = calcula(ficha);
  const ki = recursoDoMonge(ficha, contas);
  if (sobraDoRecurso(ficha, ki) < 1) return mostraAviso('Braços Astrais: precisa de 1 ponto de ki.');
  const eu = SESSAO && tokenDaFichaAberta();
  const dados = '2' + dadoArtesMarciais(ficha).slice(1);
  const cd = 8 + contas.pb + contas.m.sab;
  const faz = () => {
    gastaRecurso(ki.id);
    mudaFicha(g => (g.dmgX = { ...(g.dmgX || {}), bracos: true }));
    const alvos = eu ? inimigosMarcados(eu, 3) : [];
    if (alvos.length)
      pedeSalvaguarda({
        alvos: alvos.map(t => t.id),
        at: 'des',
        cd,
        nome: 'Braços Astrais',
        dano: { expr: dados, tipo: 'energia', metade: false },
        cond: [],
        src: eu.id
      });
    mostraAviso(
      'Braços Astrais: golpes com +1,5 m de alcance, SAB no ataque e no dano, dano de energia. Quem estava a 3 m: DES CD ' + cd + ' ou ' + dados + '.'
    );
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Explosão Calcinante (Alma Solar, 11º): ação e 2 ki; esfera de 6 m; CON ou 2d6 radiante (quem passa não sofre nada); cada ki a mais,
   até 3, soma 2d6. Na mesa: os inimigos marcados fazem a salvaguarda. */
function explosaoCalcinante(extra) {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'monge', 'xge', 'almasolar', 11)) return;
  const contas = calcula(ficha);
  const ki = recursoDoMonge(ficha, contas);
  const sobra = sobraDoRecurso(ficha, ki);
  if (sobra < 2) return mostraAviso('Explosão Calcinante: precisa de 2 pontos de ki.');
  if (extra == null)
    return abreJanela(
      '<h3>Explosão Calcinante</h3><p>Pontos de ki a mais (cada um soma 2d6):</p><div class="row">' +
        [0, 1, 2, 3]
          .filter(n => n + 2 <= sobra)
          .map(n => `<button class="btn sm" data-a="explosaocalc" data-v="${n}">+${n} (${2 + 2 * n}d6)</button>`)
          .join('') +
        '</div>'
    );
  fechaJanela();
  mudaFicha(g => {
    g.res = g.res || {};
    g.res[ki.id] = (+g.res[ki.id] || 0) + 2 + extra;
  });
  const dados = 2 + 2 * extra + 'd6';
  const cd = 8 + contas.pb + contas.m.sab;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? inimigosMarcados(eu) : [];
  if (!alvos.length) return mostraAviso('Explosão Calcinante: ' + dados + ' radiante, CON CD ' + cd + ' (quem passa não sofre nada).');
  pedeSalvaguarda({
    alvos: alvos.map(t => t.id),
    at: 'con',
    cd,
    nome: 'Explosão Calcinante',
    dano: { expr: dados, tipo: 'radiante', metade: false },
    cond: [],
    src: eu.id
  });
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

/* ================= paladinos 15º e 20º ================= */
/* Repreensão Vigilante (Vigilantes, 15º): reação quando você ou alguém a até 9 m passa numa salvaguarda de INT, SAB ou CAR;
   quem causou (marcado) sofre 2d8 + CAR de energia */
function repreensaoVigilante() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'paladino', 'tce', 'vigilantes', 15)) return;
  const contas = calcula(ficha);
  const rolagem = rolaExpressao('2d8' + comSinal(contas.m.car));
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && inimigosMarcados(eu)[0];
  if (!alvo)
    return mostraRolagem({
      label: '🛡 Repreensão Vigilante',
      total: rolagem.total,
      det: esc(rolagem.det + ' de energia em quem causou a salvaguarda'),
      mudo: true
    });
  const faz = () => aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'energia', 'Repreensão Vigilante');
  pedeAcao('re', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Espírito Protetor (Redenção, 15º): no fim do seu turno, abaixo da metade dos PV, recupera 1d6 + metade do nível de paladino */
function espiritoProtetor() {
  const ficha = fichaAberta();
  if (!ficha || !temSub14(ficha, 'paladino', 'xge', 'redencao', 15)) return;
  const contas = calcula(ficha);
  if ((+ficha.pv.atual || 0) * 2 >= contas.pv) return mostraAviso('Espírito Protetor: só abaixo da metade dos PV.');
  const rolagem = rolaExpressao('1d6+' + Math.floor(nivelNaClasse(ficha, 'paladino') / 2));
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu) aplicaDanoDe(eu.id, eu.id, rolagem.total, '', 'Espírito Protetor', true);
  else mudaFicha(g => (g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + rolagem.total)));
  mostraRolagem({ label: '✨ Espírito Protetor', total: rolagem.total, det: esc(rolagem.det + ' PV recuperados'), mudo: true });
}

/* Conquistador Invencível (Conquista, 20º) e Baluarte Mortal (Vigilantes, 20º): ação ou ação bônus, 1 minuto */
const PALADINOS_20 = {
  conquista: ['Conquistador Invencível', 'resistência a todo dano, um ataque a mais na ação Atacar e crítico corpo a corpo com 19 ou 20', 'ac'],
  vigilantes: [
    'Baluarte Mortal',
    'visão verdadeira de 36 m, vantagem contra aberrações, celestiais, corruptores, elementais e fadas; ao ferir, CAR ou banido',
    'bo'
  ]
};
function supremoDoPaladino14(chave) {
  const ficha = fichaAberta();
  const [nome, efeito, acao] = PALADINOS_20[chave] || [];
  if (!ficha || !nome) return;
  const recurso = recursoDaSub14(ficha, calcula(ficha), nome);
  if (sobraDoRecurso(ficha, recurso) < 1) return mostraAviso(nome + ' já foi usado (volta no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  const faz = () => {
    gastaRecurso(recurso.id);
    const res = chave === 'conquista' ? TIPOS_DE_DANO.join(',') : '';
    if (eu) pedeCondicoes([eu.id], [], nome, { src: eu.id, n: 10, q: 'ini', anc: 'src', ...(res ? { res } : {}) });
    const tx = '✨ ' + nome + ' (1 minuto): ' + efeito + '.';
    if (eu) avisaNaMesa(esc(tx));
    mostraAviso(tx);
  };
  if (!eu) return faz();
  pedeAcao(acao, g => {
    gastaAcao(g, eu);
    faz();
  });
}

Object.assign(act, {
  disparoarcjan() {
    disparoArcanoJanela();
  },
  disparoarc(b) {
    disparoArcano(b.dataset.v);
  },
  podergigante(b) {
    poderGigante(b.dataset.v === '1');
  },
  invocaruna(b) {
    invocaRuna(b.dataset.v);
  },
  cancaolamina(b) {
    cancaoDaLamina(b.dataset.v === '1');
  },
  surtopoder() {
    surtoDePoder();
  },
  novachance(b) {
    usaNovaChance(b.dataset.v);
  },
  bracosastrais(b) {
    bracosAstrais(b.dataset.v === '1');
  },
  explosaocalc(b) {
    explosaoCalcinante(b.dataset.v == null ? null : +b.dataset.v);
  },
  repreensaovig() {
    repreensaoVigilante();
  },
  espprotetor() {
    espiritoProtetor();
  },
  pal20de14(b) {
    supremoDoPaladino14(b.dataset.v);
  }
});

/* exported danosDeSubclasses14b, furtivoPerspicaz, caDeSubclasses14b, reacoesDeSubclasses14b, aoAtacarSubclasses14b, desvantagemDeSubclasses14b, novaChanceNoErro, botoesDeSubclasses14b, sincronizaRaioSolar */
