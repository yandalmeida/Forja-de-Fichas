/* ---------- Classes de 2024 (e o que valia igual em 2014) do 12º ao 20º nível, e restos da leva 3 ----------
   Cada função diz onde é chamada. temSubclasse e gastaRecurso vêm de 40-ficha/192. */

/* ---- Ao rolar iniciativa ----
   Chamada por rolaIniciativa (mod/mesa/040) com o token de quem rola, e pelo botão de iniciativa da ficha (mod/ficha/900) sem token.
   Mexe só na ficha de quem está jogando: se o mestre rolou por outro jogador, avisa na mesa. */
function fichaQueRolouIniciativa(token) {
  if (!token) return (SESSAO && minhaFicha()) || fichaAberta();
  if (!token.membro || !usuarioLogado || token.membro !== usuarioLogado.id) return null;
  const membro = (typeof membrosDaMesa !== 'undefined' ? membrosDaMesa : []).find(m => m.user_id === usuarioLogado.id);
  return (membro && membro.ficha_id && fichas[membro.ficha_id]) || fichaAberta();
}

/* o que cada característica recupera; devolve os textos do que aconteceu */
function recuperacoesNaIniciativa(ficha) {
  const contas = calcula(ficha);
  const recursos = recursosDaFicha(ficha, contas);
  const maximo = id => (recursos.find(r => r.id === id) || { max: 0 }).max;
  const gasto = id => +(ficha.res || {})[id] || 0;
  const restam = id => maximo(id) - gasto(id);
  const poe = (id, valor) => (ficha.res[id] = Math.max(0, valor));
  const v14 = ficha.sis === '2014';
  const notas = [];
  ficha.res = ficha.res || {};

  // Fúria Persistente (bárbaro 15º, 2024): recupera todos os usos de Fúria, 1×/descanso longo
  if (!v14 && gasto('furia') > 0 && restam('furiap') > 0) {
    poe('furia', 0);
    poe('furiap', gasto('furiap') + 1);
    notas.push('Fúria Persistente: todos os usos de Fúria de volta');
  }
  // Inspiração Superior (bardo 18º em 2024: até ter 2; 20º em 2014: 1 se não tiver nenhuma)
  const bardo = nivelNaClasse(ficha, 'bardo');
  if (maximo('insp') > 0 && ((!v14 && bardo >= 18 && restam('insp') < 2) || (v14 && bardo >= 20 && restam('insp') < 1))) {
    poe('insp', maximo('insp') - (v14 ? 1 : 2));
    notas.push('Inspiração Superior: ' + restam('insp') + ' Inspiração(ões) de Bardo');
  }
  // Metabolismo Extraordinário (monge 2º, 2024), senão Foco Perfeito (15º); em 2014, Perfeição (20º): 4 de ki se não tiver nenhum
  const monge = nivelNaClasse(ficha, 'monge');
  if (!v14 && monge >= 2) {
    const metabolismo = recursos.find(r => r.id === 'metab');
    const ferido = (+ficha.pv?.atual || 0) < contas.pv;
    if (metabolismo && restam('metab') > 0 && (gasto('foco') > 0 || ferido)) {
      const cura = rolaExpressao(metabolismo.roll || '1d6+' + monge);
      poe('foco', 0);
      poe('metab', gasto('metab') + 1);
      ficha.pv.atual = Math.min(contas.pv, (+ficha.pv.atual || 0) + Math.max(0, cura.total));
      if (ficha.pv.atual > 0) ficha.morte = { s: 0, f: 0 };
      notas.push('Metabolismo Extraordinário: Foco cheio e +' + cura.total + ' PV (' + cura.det + ')');
    } else if (monge >= 15 && maximo('foco') >= 4 && restam('foco') <= 3) {
      poe('foco', maximo('foco') - 4);
      notas.push('Foco Perfeito: 4 Pontos de Foco');
    }
  }
  if (v14 && monge >= 20 && maximo('ki') > 0 && restam('ki') < 1) {
    poe('ki', maximo('ki') - 4);
    notas.push('Perfeição: 4 pontos de ki');
  }
  // Arquidruida (druida 20º, 2024): sem Forma Selvagem, recupera um uso
  if (!v14 && nivelNaClasse(ficha, 'druida') >= 20 && maximo('forma') > 0 && restam('forma') < 1) {
    poe('forma', gasto('forma') - 1);
    notas.push('Arquidruida: 1 uso de Forma Selvagem');
  }
  // Implacável (guerreiro Mestre de Batalha 15º, 2014): sem dados de superioridade, recupera um
  if (v14 && temSubclasse(ficha, 'guerreiro', 'mestre', 15, 99) && maximo('sup') > 0 && restam('sup') < 1) {
    poe('sup', gasto('sup') - 1);
    notas.push('Implacável: 1 dado de superioridade');
  }
  recuperaDisparoOuEspirito(ficha, notas); // Arqueiro Arcano e Samurai (213)
  recuperaSeAcabou(ficha, notas); // Legião de Um (247)
  ritmoNaIniciativa(ficha, notas); // Reflexos Wuju (251)
  return notas;
}

function recuperaNaIniciativa(token) {
  const ficha = fichaQueRolouIniciativa(token);
  if (!ficha) {
    const outro = token && token.membro && infoDoToken(token).f;
    if (outro && !ehCpr(outro) && recuperacoesNaIniciativa(clone(outro)).length)
      avisaNaMesa('⚔ ' + esc(nomeVisto(token)) + ' recupera recursos ao rolar iniciativa: role pela própria ficha ou ajuste à mão.');
    return [];
  }
  if (ehCpr(ficha)) return [];
  const notas = recuperacoesNaIniciativa(ficha);
  if (!notas.length) return notas;
  salvaFicha(ficha);
  const membro = SESSAO && membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (membro && membro.ficha_id === ficha.id) membro.ficha = clone(ficha);
  if (fichaAberta() && fichaAberta().id === ficha.id && typeof desenhaFicha === 'function') desenhaFicha();
  if (SESSAO) {
    if (typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
    avisaNaMesa('⚔ ' + esc(ficha.nome || 'Personagem') + ' · ' + esc(notas.join(' · ')) + '.');
  } else mostraAviso('⚔ ' + notas.join(' · ') + '.');
  return notas;
}

/* ---- Vantagem nos ataques (chamada por vantagemNoAtaque, mod/mesa/060, no fim da conta) ----
   - Caçador Preciso (patrulheiro 17º, 2024): vantagem contra o alvo da sua Marca do Caçador;
   - Elusivo (ladino 18º, 2014 e 2024): nenhum ataque contra ele tem vantagem, se não estiver incapacitado. */
function vantagemDasClassesAltas(atacante, alvo, conta) {
  const quemAtaca = atacante && infoDoToken(atacante).f;
  if (alvo && quemAtaca && quemAtaca.sis !== '2014' && nivelNaClasse(quemAtaca, 'patrulheiro') >= 17) {
    if (danoExtraLigado(quemAtaca, { id: 'marca', conc: 'Marca do Caçador' }) && quemAtaca.marcaAlvo === alvo.id) conta.v.push('Caçador Preciso');
  }
  const alvoFicha = alvo && infoDoToken(alvo).f;
  if (alvoFicha && nivelNaClasse(alvoFicha, 'ladino') >= 18 && !incapacitadoPor(alvo) && conta.v.length) {
    conta.v.length = 0;
    conta.d.push('Elusivo (sem vantagem contra ele)');
  }
}

/* Caçador Implacável (patrulheiro 13º, 2024): sofrer dano não quebra a concentração na Marca do Caçador.
   Chamada por cdDaConcentracao (mod/mesa/131): true = não precisa da salvaguarda. */
const cacadorImplacavel = ficha =>
  !!ficha && ficha.sis !== '2014' && nivelNaClasse(ficha, 'patrulheiro') >= 13 && /marca do ca[çc]ador/i.test(ficha.conc || '');

/* Poder Indomável (bárbaro 18º): o total de um teste (e, em 2024, de uma salvaguarda) de Força não fica abaixo do valor de Força.
   Devolve { min } para o d20 (rolaD20), como o minimoDoDragao. Chamada pelos testes e salvaguardas da ficha (mod/ficha/900). */
function poderIndomavel(ficha, atributo, bonus, salvaguarda) {
  if (!ficha || atributo !== 'for' || nivelNaClasse(ficha, 'barbaro') < 18) return {};
  if (salvaguarda && ficha.sis === '2014') return {};
  const minimo = calcula(ficha).at.for - (+bonus || 0);
  return minimo > 1 ? { min: Math.min(20, minimo) } : {};
}

/* Cura Suprema (clérigo da Vida 17º): os dados de cura das magias contam o máximo. Chamada por rolaCuraDaMagia (mod/ficha/161). */
const curaSuprema = ficha => temSubclasse(ficha, 'clerigo', 'vida', 17, 17);
/* Feitiçaria Inata dura 1 minuto. Em combate, anota a rodada em que acaba: no começo do seu turno, 10 rodadas depois
   (confereFimDaInata, chamada pela mesa na "Sua vez"); fora de combate, dura até desligar, acabar o combate ou descansar */
function rodadaDoFimDaInata() {
  const iniciativa = (objetoDaIniciativa() || {}).dados;
  return iniciativa && iniciativa.on ? { cid: iniciativa.cid || 'x', r: (+iniciativa.r || 1) + 10 } : null;
}
function confereFimDaInata(iniciativa) {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null,
    fim = ficha && ficha.inataOn && ficha.inataAte;
  if (!fim || !iniciativa || fim.cid !== (iniciativa.cid || 'x') || (+iniciativa.r || 1) < fim.r) return false;
  ficha.inataOn = false;
  delete ficha.inataAte;
  salvaFicha(ficha);
  if (view === 'ficha' && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  avisaNaMesa('✨ A Feitiçaria Inata acabou: passou 1 minuto.');
  return true;
}
function feiticariaEncarnada(ficha) {
  if (!encarnadaPode(ficha)) return false;
  mudaFicha(g => {
    g.inataOn = true;
    g.inataAte = rodadaDoFimDaInata();
    g.res = g.res || {};
    g.res.pontos = (+g.res.pontos || 0) + 2;
  });
  mostraRolagem({
    label: '✨ Feitiçaria Encarnada',
    total: '−2 pontos',
    det: 'Feitiçaria Inata ativa por 1 minuto, paga com 2 Pontos de Feitiçaria. Pode usar até duas Metamagias em cada magia.',
    mudo: true
  });
  return true;
}

/* Apoteose Arcana (feiticeiro 20º, 2024): durante a Feitiçaria Inata, uma Metamagia por turno sai de graça.
   Chamada por metaGasta (mod/ficha/160) com o custo total; devolve o custo que fica (sem a Metamagia mais cara). */
function apoteoseArcana(ficha, custos, total) {
  if (!ficha || ficha.sis === '2014' || !ficha.inataOn || nivelNaClasse(ficha, 'feiticeiro') < 20 || !custos.length) return total;
  const turno = SESSAO && typeof situacaoTurno === 'function' ? situacaoTurno() : '';
  if (turno && COMBATE.apoteose === turno) return total;
  COMBATE.apoteose = turno || 'fora';
  const gratis = Math.max(...custos);
  avisaNaMesa('✨ Apoteose Arcana: uma Metamagia sem custo (−' + gratis + ').');
  return Math.max(0, total - gratis);
}

/* o token marcado (🎯) para as características de um alvo só */
function alvoMarcadoUnico(nome) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    mostraAviso(nome + ': use na mesa, com o seu token no mapa e o alvo marcado (🎯).');
    return null;
  }
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (alvos.length !== 1) {
    mostraAviso(nome + ': marque (🎯) uma criatura.');
    return null;
  }
  return { eu, alvo: alvos[0] };
}
/* CD da classe para características (não magias): sem o +1 da Feitiçaria Inata, que vale só para magias de feiticeiro */
const cdDeMagiaDa = (contas, classe) => {
  const conjurador = (contas.casters || []).find(c => c.c === classe);
  return conjurador ? conjurador.dc - (conjurador.inata || 0) : 8 + contas.pb;
};

/* Véu da Natureza (patrulheiro 14º, 2024): ação bônus, invisível até o fim do seu próximo turno */
function veuDaNatureza() {
  const eu = SESSAO && tokenDaFichaAberta();
  const faz = () => {
    gastaRecurso('veu');
    if (eu) pedeCondicoes([eu.id], ['invisivel'], 'Véu da Natureza', { src: eu.id, n: 1, q: 'fim', anc: 'src' });
    mostraAviso('🌿 Véu da Natureza: invisível até o fim do seu próximo turno.');
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

/* Palma Vibrante (monge da Mão Aberta 17º, 2024): 4 Focos ao acertar; depois, com uma ação, CON ou 10d12 de energia (metade se passar) */
function palmaVibrante(vibrar) {
  const ficha = fichaAberta();
  const contas = calcula(ficha);
  const cd = 8 + contas.pb + contas.m.sab;
  if (vibrar) {
    const alvo = SESSAO && MAPA.toks.get(ficha.palma);
    const eu = SESSAO && tokenDaFichaAberta();
    mudaFicha(g => {
      g.palma = '';
    });
    if (!alvo || !eu) return mostraAviso('Palma Vibrante: CON CD ' + cd + ' ou 10d12 de energia (metade se passar).');
    return pedeSalvaguarda({
      alvos: [alvo.id],
      at: 'con',
      cd,
      nome: 'Palma Vibrante',
      dano: { expr: '10d12', tipo: 'energia', metade: true },
      cond: [],
      src: eu.id
    });
  }
  const foco = recursosDaFicha(ficha, contas).find(r => r.id === 'foco' || r.id === 'ki');
  if (!foco || foco.max - (+(ficha.res || {})[foco.id] || 0) < 4) return mostraAviso('Palma Vibrante: precisa de 4 Focos.');
  const marcado = alvoMarcadoUnico('Palma Vibrante');
  if (!marcado) return;
  mudaFicha(g => {
    g.res = g.res || {};
    g.res[foco.id] = (+g.res[foco.id] || 0) + 4;
    g.palma = marcado.alvo.id;
  });
  avisaNaMesa(
    '🌀 Palma Vibrante em ' + esc(nomeVisto(marcado.alvo)) + ': as vibrações duram ' + nivelNaClasse(ficha, 'monge') + ' dias. Use "Vibrar" para encerrá-las.'
  );
}

/* Arremessar pelo Inferno (bruxo Corruptor 14º, 2024): CAR contra a CD de magia ou 8d10 psíquico e incapacitado até o fim do seu próximo turno */
function arremessarPeloInferno() {
  const ficha = fichaAberta();
  const marcado = alvoMarcadoUnico('Arremessar pelo Inferno');
  if (!marcado) return;
  const contas = calcula(ficha);
  gastaRecurso('sb_inf');
  const corruptor = /corruptor|[íi]nfero|dem[ôo]nio|diabo/i.test((infoDoToken(marcado.alvo).mon || {}).tipoM || '');
  pedeSalvaguarda({
    alvos: [marcado.alvo.id],
    at: 'car',
    cd: cdDeMagiaDa(contas, 'bruxo'),
    nome: 'Arremessar pelo Inferno',
    ...(corruptor ? {} : { dano: { expr: '8d10', tipo: 'psíquico', metade: false } }),
    cond: ['incapacitado'],
    src: marcado.eu.id,
    ef: { src: marcado.eu.id, n: 1, q: 'fim', anc: 'src' }
  });
}

/* Combatente Clarividente (bruxo Grande Antigo 6º, 2024): SAB contra a CD de magia; se falhar, até o fim do seu próximo turno o alvo
   tem desvantagem para atacar você e você tem vantagem para atacá-lo */
function combatenteClarividente() {
  const ficha = fichaAberta();
  const marcado = alvoMarcadoUnico('Combatente Clarividente');
  if (!marcado) return;
  gastaRecurso('sb_clar');
  pedeSalvaguarda({
    alvos: [marcado.alvo.id],
    at: 'sab',
    cd: cdDeMagiaDa(calcula(ficha), 'bruxo'),
    nome: 'Combatente Clarividente',
    cond: [],
    src: marcado.eu.id,
    ef: { src: marcado.eu.id, dsrc: 1, vx: 1, n: 1, q: 'fim', anc: 'src' }
  });
}

/* 20º nível das subclasses de paladino de 2024 (recurso sb_p20): o que dá para pôr na mesa entra; o resto vira aviso */
const PALADINO_20 = {
  devocao:
    'Nimbo Sagrado: 10 minutos de vantagem em salvaguardas contra corruptores e mortos-vivos; inimigos que começam o turno na aura sofrem CAR + proficiência radiante.',
  gloria:
    'Lenda Viva: 10 minutos com vantagem em testes de CAR; reação para rolar de novo uma salvaguarda que falhou; 1×/turno um ataque com arma que errou acerta.',
  ancioes:
    'Campeão Ancestral: 1 minuto; inimigos na aura têm desvantagem contra suas magias e Canalizar Divindade; você recupera 10 PV no começo de cada turno.',
  vinganca:
    'Anjo Vingador: 10 minutos de voo de 18 m; inimigos que começam o turno na aura fazem SAB ou ficam amedrontados, e ataques contra eles têm vantagem.'
};
function paladino20() {
  const ficha = fichaAberta();
  const chave = Object.keys(PALADINO_20).find(k => temSubclasse(ficha, 'paladino', k, 99, 20));
  if (!chave) return;
  const eu = SESSAO && tokenDaFichaAberta();
  const faz = () => {
    gastaRecurso('sb_p20');
    if (eu && chave === 'gloria') pedeCondicoes([eu.id], [], 'Lenda Viva', { src: eu.id, tk: 'car', n: 100, q: 'ini' });
    avisaNaMesa('✨ ' + PALADINO_20[chave]);
  };
  if (!eu) return faz();
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    faz();
  });
}

Object.assign(act, {
  veunatureza() {
    veuDaNatureza();
  },
  palmavibra(b) {
    palmaVibrante(b.dataset.v === '1');
  },
  arremessainf() {
    arremessarPeloInferno();
  },
  clarividente() {
    combatenteClarividente();
  },
  paladino20() {
    paladino20();
  }
});
