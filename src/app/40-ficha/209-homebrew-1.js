/* ---------- Caçador de Sangue, Ninja, Xamã e Pirata (bloco H da frente automacao-dnd) ----------
   Reaproveita os botões dos livros extras (ACOES_DOS_LIVROS, 40-ficha/208): aqui entram as ações destas classes e o que muda nas contas.
   O que cada botão faz está em mod/ficha/209, pelo mesmo id.
   Na ficha: dmgX.ritual (Ritual Vermelho ligado), dmgX.hibrida (forma híbrida), ritualTipo (qual ritual) e mutagenicos (os bebidos). */

/* ---- Caçador de Sangue ---- */
const RITUAIS_VERMELHOS = {
  chamas: ['Chamas', 'fogo'],
  gelo: ['Congelamento', 'frio'],
  tempestade: ['Tempestade', 'elétrico'],
  rugido: ['Rugido', 'trovejante'],
  eter: ['Éter', 'psíquico'],
  morto: ['Morto', 'necrótico'],
  alvorada: ['Alvorada', 'radiante']
};
/* os rituais escolhidos em Escolhas de classe; o da Alvorada vem com os Espectros */
function rituaisDaFicha(ficha) {
  const escolhidos = ((ficha.esc || {}).rituais || []).filter(id => RITUAIS_VERMELHOS[id]);
  return ehDoLivro(ficha, 'cacador', 'bh_espectros', 3) ? [...escolhidos, 'alvorada'] : escolhidos;
}
function ritualEmUso(ficha) {
  const rituais = rituaisDaFicha(ficha);
  return rituais.includes(ficha.ritualTipo) ? ficha.ritualTipo : rituais[0] || '';
}
const facesDoRitual = nivel => (nivel >= 16 ? 10 : nivel >= 11 ? 8 : nivel >= 6 ? 6 : 4);
/* Maestria Sanguinária (20º): com menos de 1/4 dos PV, o dado de ritual sai sempre no máximo */
function dadoDoRitual(ficha, contas) {
  const nivel = nivelNaClasse(ficha, 'cacador');
  const faces = facesDoRitual(nivel);
  const noMaximo = nivel >= 20 && (+ficha.pv.atual || 0) < contas.pv / 4;
  return noMaximo ? String(faces) : '1d' + faces;
}
/* o Ritual Vermelho custa PV máximo enquanto dura (pvNaConta, 10-nucleo/055) */
function pvQueORitualTira(ficha) {
  const nivel = nivelNaClasse(ficha, 'cacador');
  return (ficha.dmgX || {}).ritual && nivel && nivel < 20 ? nivel : 0;
}
function danosDoCacadorDeSangue(ficha, contas, add) {
  const nivel = nivelNaClasse(ficha, 'cacador');
  if (!nivel) return;
  const [nome, tipo] = RITUAIS_VERMELHOS[ritualEmUso(ficha)] || ['', ''];
  const custo = nivel < 20 ? ' · PV máximo −' + nivel + ' enquanto durar' : '';
  const dado = dadoDoRitual(ficha, contas);
  add({
    id: 'ritual',
    n: nome ? 'Ritual: ' + nome : 'Ritual Vermelho',
    e: dado,
    tp: tipo,
    q: 'arma imbuída (ação bônus)' + custo + ' · ' + (tipo || 'escolha o ritual em Escolhas de classe')
  });
  const ligado = !!(ficha.dmgX || {}).ritual;
  if (ligado && nome === 'Alvorada' && (nivel >= 11 || alvosDoTipo(/morto-vivo|mortos-vivos/i)))
    add({ id: 'alvorada', n: 'Ritual da Alvorada', e: String(Math.max(1, contas.m.sab)), tp: 'radiante', sempre: true, q: 'soma SAB · radiante' });
  if (ligado && ((ficha.esc || {}).maldicoes || []).includes('marcado'))
    add({
      id: 'marcado',
      n: 'Maldição do Marcado',
      e: dado,
      tp: tipo,
      liga: 'maldito',
      q: 'ação bônus · até o fim do turno, o ritual causa o dobro no alvo · ' + tipo
    });
  // Transformação Avançada (11º): + metade da proficiência no ataque, só com as garras
  if ((ficha.dmgX || {}).hibrida && nivel >= 11)
    add({
      id: 'garrasatq',
      n: 'Transformação Avançada',
      e: '',
      hit: Math.floor(contas.pb / 2),
      w: W => W.arma.nome === GARRAS_HIBRIDAS,
      sempre: true,
      q: 'só com as garras'
    });
  if ((ficha.dmgX || {}).hibrida)
    add({
      id: 'hibridano',
      n: 'Transformação Híbrida',
      e: String(Math.floor(contas.pb / 2)),
      w: W => W.corpo,
      sempre: true,
      q: 'corpo a corpo, na forma híbrida'
    });
}

/* Ordem do Mutante. efeito(m, nivel): o que entra nas contas (m = nível de mutação); res e vul: tipos de dano; aviso: o que fica com quem joga */
const MUTAGENICOS = {
  celeridade: { n: 'Celeridade', efeito: m => ({ mais: { des: [m, m], sab: [-m, 0] } }) },
  familiar: { n: 'Familiarizado', aviso: 'vantagem em testes de INT e desvantagem em testes de CAR' },
  impermeavel: { n: 'Impermeável', res: 'perfurante', vul: 'cortante' },
  mobilidade: { n: 'Mobilidade', efeito: m => ({ ini: -2 * m }), aviso: 'imune a agarrado e impedido (e a paralisado no 11º)' },
  noturna: { n: 'Visão Noturna', aviso: 'visão no escuro de 18 m (ou +18 m) e sensibilidade à luz solar' },
  potencia: { n: 'Potência', efeito: m => ({ mais: { for: [m, m], des: [-m, 0] } }) },
  rapidez: { n: 'Rapidez', efeito: (m, nivel) => ({ desl: nivel >= 15 ? 6 : 4.5 }), aviso: 'desvantagem em testes de DES' },
  sagacidade: { n: 'Sagacidade', efeito: m => ({ mais: { sab: [m, m] }, ca: -m }) },
  protegido: { n: 'Protegido', res: 'cortante', vul: 'concussão' },
  inquebravel: { n: 'Inquebrável', res: 'concussão', vul: 'perfurante' },
  cautela: { n: 'Cautela', efeito: m => ({ ini: 2 * m }), aviso: 'desvantagem em Percepção' },
  reconstrucao: { n: 'Reconstrução', efeito: () => ({ desl: -3 }), aviso: 'em combate, regenera PV no começo de cada turno' },
  eterM: { n: 'Éter', efeito: () => ({ voo: 6 }), aviso: 'desvantagem em testes de FOR e DES' },
  crueldade: { n: 'Crueldade', aviso: 'ação bônus para um ataque com arma e desvantagem em salvaguardas' },
  precisaoM: { n: 'Precisão', aviso: 'curas recebidas pela metade' }
};
const nivelDeMutacao = ficha => Math.ceil(nivelNaClasse(ficha, 'cacador') / 4);
const mutagenicosAtivos = ficha =>
  ehDoLivro(ficha, 'cacador', 'bh_mutante', 3) ? (ficha.mutagenicos || []).filter(id => MUTAGENICOS[id]).map(id => MUTAGENICOS[id]) : [];
/* o que os mutagênicos ativos somam nas contas (fontesFx, 10-nucleo/050) */
function fontesDosMutagenicos(ficha) {
  const comEfeito = mutagenicosAtivos(ficha).filter(mutagenico => mutagenico.efeito);
  return comEfeito.map(mutagenico => [mutagenico.n, mutagenico.efeito(nivelDeMutacao(ficha), nivelNaClasse(ficha, 'cacador'))]);
}
/* Precisão: crítico com 19 ou 20; a partir do 12º, com 18 (criticoNaConta, 10-nucleo/055) */
function criticoDoMutagenico(ficha) {
  if (!mutagenicosAtivos(ficha).includes(MUTAGENICOS.precisaoM)) return 20;
  return nivelNaClasse(ficha, 'cacador') >= 12 ? 18 : 19;
}
/* resistências e fraquezas dos mutagênicos e da forma híbrida (defesasDaFicha, 20-mesa/120) */
function defesasDoCacadorDeSangue(ficha) {
  const defesas = mutagenicosAtivos(ficha).flatMap(({ n, res, vul }) =>
    res
      ? [
          { k: 'muta.r' + res, n, tp: 'res', t: [res] },
          { k: 'muta.v' + vul, n, tp: 'vul', t: [vul] }
        ]
      : []
  );
  if ((ficha.dmgX || {}).hibrida) defesas.push({ k: 'hibrida.r', n: 'Transformação Híbrida', tp: 'res', t: ['concussão', 'cortante', 'perfurante'], nm: true });
  return defesas;
}
/* faixa "Efeito ativo" (40-ficha/197) */
const linhasDosMutagenicos = ficha =>
  mutagenicosAtivos(ficha).map(({ n, aviso }) => [
    'Mutagênico ' + n + (aviso ? ' (' + aviso + ')' : ''),
    'fimmutagenico',
    Object.keys(MUTAGENICOS).find(id => MUTAGENICOS[id].n === n)
  ]);
/* +1 na CA na forma híbrida sem armadura pesada (caNaConta, 10-nucleo/055) */
const caDaFormaHibrida = (ficha, armaduraPesada) => ((ficha.dmgX || {}).hibrida && !armaduraPesada && ehDoLivro(ficha, 'cacador', 'bh_licantropo', 3) ? 1 : 0);
/* garras da forma híbrida (armasDosLivros, 40-ficha/208) */
const GARRAS_HIBRIDAS = 'Garras híbridas';
function armasDoCacadorDeSangue(ficha) {
  if (!(ficha.dmgX || {}).hibrida || !ehDoLivro(ficha, 'cacador', 'bh_licantropo', 3)) return [];
  const nivel = nivelNaClasse(ficha, 'cacador');
  return [{ nome: GARRAS_HIBRIDAS, dado: nivel >= 18 ? '1d10' : nivel >= 11 ? '1d8' : '1d6', tipo: 'cortante', attr: 'auto', flag: 'f' }];
}

/* ---- Ninja ----
   Golpe Preciso (5º): 1d4, 1d6 no 10º, 2d6 no 14º, 2d8 no 18º, 3d8 no 20º; Hyaku Katto o Utsu (Lobo Solitário 20º) troca o dado por d12 */
function dadoDoGolpePreciso(ficha) {
  const nivel = nivelNaClasse(ficha, 'ninja');
  if (nivel >= 20) return ehDoLivro(ficha, 'ninja', 'nj_lobo', 20) ? '3d12' : '3d8';
  return nivel >= 18 ? '2d8' : nivel >= 14 ? '2d6' : nivel >= 10 ? '1d6' : nivel >= 5 ? '1d4' : '';
}
function danosDoNinja(ficha, add) {
  const dado = dadoDoGolpePreciso(ficha);
  if (dado) add({ id: 'golpeprec', n: 'Golpe Preciso', e: dado, sempre: true, q: 'ataques com arma' });
  // Sempre Alerta (15º): na primeira rodada, vantagem contra quem ainda não agiu
  const aindaNaoAgiu = SESSAO && iniciativaLigada() && rodada1() && tokensMarcados().some(aindaNaoTeveAVez);
  if (nivelNaClasse(ficha, 'ninja') >= 15 && aindaNaoAgiu)
    add({ id: 'sempreal', n: 'Sempre Alerta', e: '', adv: true, sempre: true, q: '1ª rodada, contra quem ainda não agiu' });
}

/* ---- Pirata ---- */
function danosDoPirata(ficha, contas, add) {
  const nivel = nivelNaClasse(ficha, 'pirata');
  if (!nivel) return;
  const faces = nivel >= 19 ? 12 : nivel >= 13 ? 10 : nivel >= 7 ? 8 : 6;
  // Morte Certa (15º): com menos de 1/3 dos PV, o Dado de Duelo dobra
  const morteCerta = nivel >= 15 && (+ficha.pv.atual || 0) < contas.pv / 3;
  add({
    id: 'duelo',
    n: 'Dado de Duelo',
    e: (morteCerta ? 2 : 1) + 'd' + faces,
    q: 'contra o alvo do duelo, a partir do segundo ataque' + (morteCerta ? ' · dobrado pela Morte Certa' : '')
  });
  if (ehDoLivro(ficha, 'pirata', 'pi_astuto', 8))
    add({ id: 'mortecima', n: 'Morte de Cima', e: nivel >= 14 ? '6d6' : '3d6', adv: true, q: 'ao cair de 3 m ou mais sobre um inimigo · vantagem' });
  if (ehDoLivro(ficha, 'pirata', 'pi_astuto', 9))
    add({ id: 'venenopir', n: 'Lâmina envenenada', e: '1d6', tp: 'veneno', q: 'ação bônus para aplicar · veneno' });
}
/* reações do Pirata (reacaoFicha, 20-mesa/080). O +2 do Adepto em Esgrima já sai do texto; no 6º, vira +4 */
function reacoesDoPirata(ficha, contas, ataque) {
  const nivel = nivelNaClasse(ficha, 'pirata');
  if (!nivel || !ataque || ataque.c === false) return [];
  const opcoes = [];
  const ca = ataque.ca ?? contas.ca;
  const erraCom = bonus => ataque.n !== 20 && ataque.t < ca + bonus;
  if (nivel >= 6 && erraCom(4) && !erraCom(2))
    opcoes.push({ n: 'Adepto em Esgrima', d: 'CA ' + (ca + 4) + ' contra ' + ataque.t + ': o ataque erra', fx: () => 0, ac: 1 });
  if (nivel >= 2) {
    const escapa = dano => {
      const teste = rolaExpressao('1d20' + comSinal(contas.sk.acro || 0));
      const passou = teste.total >= dano * 2;
      return { v: passou ? Math.floor(dano / 2) : dano, tx: 'Acrobacia ' + teste.total + (passou ? ': metade, e recua 1,5 m' : ': não escapou') };
    };
    opcoes.push({ n: 'Escorregadio como uma Enguia', d: 'Acrobacia contra o dobro do dano: metade e recua 1,5 m', fx: escapa });
  }
  return opcoes;
}

/* ---- chamadas únicas dos arquivos compartilhados ---- */
function danosDoHomebrew1({ ficha, contas }, add) {
  danosDoCacadorDeSangue(ficha, contas, add);
  danosDoNinja(ficha, add);
  danosDoPirata(ficha, contas, add);
}
/* o descanso encerra o ritual, a forma híbrida e os mutagênicos (act.curto e act.longo, mod/ficha/900) */
function descansoDoHomebrew1(ficha) {
  delete ficha.mutagenicos;
  ['ritual', 'marcado', 'hibrida'].forEach(id => ficha.dmgX && delete ficha.dmgX[id]);
}

/* ---- os botões ---- */
const temMaldicao = id => ficha => nivelNaClasse(ficha, 'cacador') >= 2 && ((ficha.esc || {}).maldicoes || []).includes(id);
const maldicao = (id, n, dica) => ({ id: 'mald_' + id, n, dica, recurso: 'maldito', quando: temMaldicao(id) });
const naForma = ficha => !!(ficha.dmgX || {}).hibrida;
ACOES_DOS_LIVROS.push(
  {
    id: 'ritualtipo',
    n: 'Trocar ritual',
    dica: 'Escolhe o tipo de dano do Ritual Vermelho; ligue o ritual em Combate',
    quando: f => nivelNaClasse(f, 'cacador') >= 1 && rituaisDaFicha(f).length > 1
  },
  maldicao(
    'amarracao',
    'Amarração',
    'Ação bônus: alvo maior que você a até 6 m faz FOR ou fica com deslocamento 0. Amplificada: qualquer tamanho e dura até passar'
  ),
  maldicao('semolhos', 'Sem Olhos', 'Ação bônus: o próximo ataque de alguém a até 18 m sofre −SAB. Amplificada: todos os ataques até o seu próximo turno'),
  maldicao('fantoche', 'Fantoche Caído', 'Reação quando alguém cai a até 9 m: ele faz um último ataque. Amplificada: + SAB no ataque e no dano'),
  maldicao('desvio', 'Desvio', 'Reação quando um inimigo conjura: + SAB na sua salvaguarda. Amplificada: aliados a 1,5 m também'),
  maldicao('mutuo', 'Sofrimento Mútuo', 'Ação bônus: quem acertar você sofre metade do dano como necrótico, por SAB rodadas. Amplificada: 1 minuto'),
  maldicao('quebra', 'Quebrador de Feitiços', 'Reação: desvantagem num ataque mágico contra você. Amplificada: teste de SAB para anular a magia'),
  maldicao('purgacao', 'Purgação', 'Ação bônus: alguém a até 18 m repete a salvaguarda contra envenenado. Amplificada: também cego, surdo ou paralisado'),
  {
    id: 'hibrida',
    n: 'Transformar',
    dica: 'Ação (ação bônus no 11º): forma híbrida, com garras, +1 na CA, resistência a dano físico e vantagem em Força',
    quando: f => ehDoLivro(f, 'cacador', 'bh_licantropo', 3) && !naForma(f),
    recurso: 'Transformação Híbrida'
  },
  { id: 'fimhibrida', n: 'Voltar ao normal', dica: 'Encerra a forma híbrida', quando: f => ehDoLivro(f, 'cacador', 'bh_licantropo', 3) && naForma(f) },
  {
    id: 'regenera',
    n: 'Regenerar',
    dica: 'No começo do seu turno, com menos da metade dos PV: recupera 1 + CON',
    quando: f => ehDoLivro(f, 'cacador', 'bh_licantropo', 11) && naForma(f)
  },
  {
    id: 'mutagenico',
    n: 'Beber',
    dica: 'Ação bônus: bebe um mutagênico; dura até o próximo descanso, com efeito colateral',
    quando: f => ehDoLivro(f, 'cacador', 'bh_mutante', 3),
    recurso: 'Mutagênicos'
  },
  {
    id: 'reconstroi',
    n: 'Reconstrução',
    dica: 'No começo do seu turno, em combate: recupera 2 × mutação PV',
    quando: f => mutagenicosAtivos(f).includes(MUTAGENICOS.reconstrucao)
  },
  {
    id: 'elevacao',
    n: 'Usar',
    dica: 'Ataque como ação bônus; você vira espectro e atravessa criaturas e objetos até o fim do próximo turno',
    quando: f => ehDoLivro(f, 'cacador', 'bh_espectros', 11),
    recurso: 'Elevação Impulsiva'
  },
  {
    id: 'passosombra',
    n: 'Passo das Sombras',
    dica: 'Ação bônus, 1 ponto: invisível até o fim do próximo turno, ou até atacar ou conjurar',
    quando: f => ehDoLivro(f, 'ninja', 'nj_fantasma', 3),
    recurso: 'Energia Espectral'
  },
  {
    id: 'esquivafant',
    n: 'Esquiva Fantasma',
    dica: 'Ação bônus, 1 ponto: Esquivar até o começo do seu próximo turno',
    quando: f => ehDoLivro(f, 'ninja', 'nj_fantasma', 6),
    recurso: 'Energia Espectral'
  },
  {
    id: 'disparovozes',
    n: 'Usar',
    dica: 'Ação: um alvo a até 18 m faz SAB ou fica enfeitiçado ou amedrontado por 1 hora',
    quando: f => ehDoLivro(f, 'xama', 'xm_perdao', 3),
    recurso: 'Disparo de Vozes'
  },
  {
    id: 'raivaesp',
    n: 'Raiva Espiritual',
    dica: 'Depois de acertar corpo a corpo: gasta um espaço e causa 1d8 psíquico por círculo (até 5d8)',
    quando: f => ehDoLivro(f, 'xama', 'xm_vinganca', 3)
  },
  {
    id: 'escudoesp',
    n: 'Escudo Espiritual',
    dica: 'Dispensa o espírito: por 1 minuto, cada acerto seu dá SAB + CON PV temporários',
    quando: f => ehDoLivro(f, 'xama', 'xm_vinganca', 14)
  },
  {
    id: 'imponente',
    n: 'Usar',
    dica: 'Ação bônus: inimigos do seu tamanho a até 18 m fazem SAB ou ficam amedrontados (no 9º, também 12d4 psíquico, metade se passar)',
    quando: f => ehDoLivro(f, 'pirata', 'pi_temivel', 3),
    recurso: 'Figura Imponente'
  },
  {
    id: 'palavraterror',
    n: 'Usar',
    dica: 'Ação bônus: o alvo do duelo faz SAB ou sofre 2 × CAR psíquico (3 × no 14º) e você tem vantagem contra ele; no 18º, fica paralisado',
    quando: f => ehDoLivro(f, 'pirata', 'pi_temivel', 6),
    recurso: 'Palavras de Terror'
  },
  {
    id: 'tirobarato',
    n: 'Usar',
    dica: 'Ação bônus: o alvo do duelo faz DES ou fica cego até o próximo turno',
    quando: f => ehDoLivro(f, 'pirata', 'pi_astuto', 3),
    recurso: 'Tiro Barato'
  },
  {
    id: 'bomba',
    n: 'Lançar bomba',
    dica: 'Rola o dano da bomba no alvo marcado',
    quando: f => ehDoLivro(f, 'pirata', 'pi_astuto', 3)
  },
  {
    id: 'seguraessa',
    n: 'Usar',
    dica: 'Reação: cancela a ação de uma criatura a até 9 m com um tiro',
    quando: f => nivelNaClasse(f, 'pirata') >= 17,
    recurso: 'seguraessa'
  }
);

/* exported danosDoHomebrew1, pvQueORitualTira, fontesDosMutagenicos, criticoDoMutagenico, defesasDoCacadorDeSangue, linhasDosMutagenicos, caDaFormaHibrida, armasDoCacadorDeSangue, reacoesDoPirata, descansoDoHomebrew1 */
