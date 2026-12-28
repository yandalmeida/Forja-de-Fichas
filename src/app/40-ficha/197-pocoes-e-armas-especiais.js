/* ---------- Poções com efeito e armas mágicas especiais ----------
   Poções que não curam: beber aplica o efeito na ficha (Força de Gigante) e, na mesa, no seu token (Invisibilidade, Velocidade...).
   Efeitos que duram ficam em ficha.pocoes [{ k, n }] até o descanso longo ou o "Encerrar" da faixa (faixaDosEfeitosAtivosHTML).
   Armas: Espada Flamejante (acesa: +2d6 de fogo), Ladra de Vidas e Espada Afiada (dados a mais no crítico), Matadoras (contra o tipo
   de criatura marcado). A arma do catálogo guarda a chave em arma.mk (ganhaArmaMagica); fichas antigas são achadas pelo nome. */

/* o que cada poção faz. ficha: soma nas contas enquanto dura; mesa: efeito no token (mesmo formato do EFEITO_MAGIA);
   rodadas: duração na mesa (600 = 1 hora); escolhe: pergunta um tipo de dano antes */
const POCOES_COM_EFEITO = {
  p_forca_colina: { ficha: { set: { for: 21 } }, txt: 'Força 21 por 1 hora' },
  p_forca_gelo: { ficha: { set: { for: 23 } }, txt: 'Força 23 por 1 hora' },
  p_forca_nuvem: { ficha: { set: { for: 27 } }, txt: 'Força 27 por 1 hora' },
  p_forca_tempestade: { ficha: { set: { for: 29 } }, txt: 'Força 29 por 1 hora' },
  p_diminuir: {
    mesa: { dm: '-1d4', nt: 'uma categoria de tamanho menor, desvantagem em Força' },
    rodadas: 1500,
    txt: 'encolhe: −1d4 no dano com armas e desvantagem em Força'
  },
  p_gasosa: {
    mesa: { vv: 3, res: 'concussão, cortante, perfurante não mágico', nt: 'forma de névoa: não pode atacar nem conjurar' },
    rodadas: 600,
    txt: 'vira névoa por 1 hora: voo de 3 m e resistência a dano não mágico'
  },
  p_mente: { mesa: { nt: 'Detectar Pensamentos, CD 13' }, rodadas: 100, txt: 'Detectar Pensamentos (CD 13) por 10 minutos' },
  p_clarividencia: { mesa: { nt: 'Clarividência' }, rodadas: 100, txt: 'Clarividência por 10 minutos, sem se concentrar' },
  oleo_escorrega: { mesa: { nt: 'Movimentação Livre' }, rodadas: 4800, txt: 'Movimentação Livre por 8 horas' },
  filtro_amor: { cond: ['enfeiticado'], rodadas: 600, txt: 'enfeitiçado por 1 hora pela primeira criatura que vir' },
  p_forca_fogo: { ficha: { set: { for: 25 } }, txt: 'Força 25 por 1 hora' },
  p_heroismo: { temp: 10, mesa: { da: '1d4', ds: '1d4' }, rodadas: 600, txt: '10 PV temporários e +1d4 em ataques e salvaguardas por 1 hora' },
  p_invis: { mesa: { atk: 2 }, cond: ['invisivel'], rodadas: 600, txt: 'invisível por 1 hora (acaba ao atacar ou conjurar)' },
  p_voo: { voo: true, rodadas: 600, txt: 'voo igual ao seu deslocamento por 1 hora' },
  p_velocidade: { mesa: { ca: 2, vel: 2 }, rodadas: 10, txt: 'Velocidade por 1 minuto (+2 CA, deslocamento dobrado, uma ação a mais)' },
  p_resist: { escolhe: true, rodadas: 600, txt: 'resistência ao tipo escolhido por 1 hora' },
  p_crescer: { mesa: { tp: 'for', dm: '+1d4', nt: 'uma categoria de tamanho maior' }, rodadas: 600, txt: 'cresce: +1d4 no dano com armas e vantagem em Força' },
  p_vitalidade: { cura: true, txt: 'sem exaustão e sem veneno' },
  p_veneno: { veneno: '3d6', txt: 'era veneno' },
  oleo_afiado: { mesa: { da: '+3', dm: '+3' }, rodadas: 600, txt: 'a arma ganha +3 no ataque e no dano por 1 hora' },
  /* poções do pacote extra (pm) */
  pm_arcovoltaico: { mesa: { dm: '+1d4', nt: 'elétrico, corpo a corpo' }, rodadas: 600, txt: '+1d4 elétrico nos acertos corpo a corpo por 1 hora' },
  pm_sangueacido: { mesa: { res: 'ácido' }, rodadas: 600, txt: 'resistência a ácido por 1 hora' },
  pm_gavinhas: {
    mesa: { res: 'radiante', nt: '4 ataques de gavinha: ação bônus, +6, 1d6 + 3 necrótico a 3 m' },
    rodadas: 10,
    txt: 'resistência a radiante e gavinhas por 1 minuto'
  },
  pm_auraardente: {
    mesa: { res: 'frio', nt: '1 de fogo em quem estiver a 1,5 m quando você ferir alguém de perto' },
    rodadas: 600,
    txt: 'resistência a frio por 1 hora'
  },
  pm_auraglacial: {
    mesa: { res: 'fogo', nt: '1 de frio em quem estiver a 1,5 m quando você ferir alguém de perto' },
    rodadas: 600,
    txt: 'resistência a fogo por 1 hora'
  },
  pm_aterramento: { mesa: { res: 'elétrico', nt: 'vale também para quem estiver a 3 m' }, rodadas: 600, txt: 'resistência a elétrico por 1 hora' },
  pm_luta: { mesa: { da: '+1', nt: 'corpo a corpo; +2 em ataques de oportunidade' }, rodadas: 600, txt: '+1 nos ataques corpo a corpo por 1 hora' },
  pm_aceleracao: { mesa: { ca: 1, vel: 1.5, nt: 'uma ação extra limitada a cada dois turnos' }, rodadas: 10, txt: '+1 na CA e deslocamento +50% por 1 minuto' },
  pm_repulsao: {
    mesa: { ret: '1d4', rtp: 'energia', nt: 'quem acertar de perto também faz CON 13 ou é empurrado 3 m' },
    rodadas: 10,
    txt: 'repele quem acertar você de perto por 1 minuto'
  }
};
/* as chaves do catálogo de itens mágicos vêm com m_ na frente (m_p_voo) */
const semPrefixo = chave => String(chave || '').replace(/^m_/, '');
const pocaoComEfeito = chave => POCOES_COM_EFEITO[semPrefixo(chave)] || null;

/* o que as poções ativas somam nas contas (fontesFx, 10-nucleo/050) */
function fontesDasPocoes(ficha) {
  return (ficha.pocoes || []).map(p => [p.n, (pocaoComEfeito(p.k) || {}).ficha]).filter(([, fx]) => fx);
}
/* voo da Poção de Voo fora da mesa (movimentoDe, 40-ficha/090) */
const pocaoDeVooAtiva = ficha => (ficha.pocoes || []).some(p => (pocaoComEfeito(p.k) || {}).voo);

/* faixa no alto da ficha com poções e a Arma Mágica de 2024 (que não pedem concentração) */
function faixaDosEfeitosAtivosHTML(ficha) {
  const linhas = (ficha.pocoes || []).map((p, i) => [p.n, 'fimpocao', i]);
  if (ficha.armaMagica && ficha.armaMagica.semConc)
    linhas.push(['Arma Mágica (' + ficha.armaMagica.nome + ' +' + ficha.armaMagica.b + ')', 'fimarmamagica', 0]);
  if (typeof linhasDosMutagenicos === 'function') linhas.push(...linhasDosMutagenicos(ficha)); // Ordem do Mutante (209)
  return linhas
    .map(
      ([nome, acao, i]) =>
        `<div class="info row" style="margin-bottom:12px;border-left:4px solid var(--sup);justify-content:space-between">` +
        `<span>Efeito ativo: <b>${esc(nome)}</b></span>` +
        `<button class="btn sm ghost" data-a="${acao}" data-v="${i}">Encerrar</button></div>`
    )
    .join('');
}

/* ---- armas especiais ---- */
const ARMAS_ESPECIAIS = {
  esp_flamejante: { nome: 'Espada Flamejante', acende: true },
  esp_vida: { nome: 'Ladra de Vidas', crit: ['3d6c', 'necrótico'] },
  esp_afiada: { nome: 'Espada Afiada', crit: ['4d6c', 'cortante'] },
  matadora_dragoes: { nome: 'Matadora de Dragões', contra: [{ d: '3d6', q: 'Dragão' }] },
  matadora_gigantes: { nome: 'Matadora de Gigantes', contra: [{ d: '2d6', q: 'Gigante' }] },
  marca_gelo: { nome: 'Marca do Gelo', sempre: ['1d6', 'frio'] },
  esp_sagrada: { nome: 'Vingadora Sagrada', contra: ['Corruptor', 'Morto-vivo'].map(q => ({ d: '2d10', t: 'radiante', q })) },
  esp_solar: { nome: 'Lâmina Solar', contra: [{ d: '1d8', t: 'radiante', q: 'Morto-vivo' }] },
  esp_ferimento: { nome: 'Espada do Ferimento', ferida: { q: 'ini', e: '1d4', tp: 'necrótico' } },
  // Guia do Mestre (catalogos/itens_oficiais.js)
  dm_alaude_trovao: { nome: 'Alaúde do Trovão Retumbante', sempre: ['2d8', 'trovejante'] },
  dm_clava_trovao: { nome: 'Clava Grande Trovejante', sempre: ['1d8', 'trovejante'] },
  dm_varinha_orcus: { nome: 'Varinha de Orcus', sempre: ['2d12', 'necrótico'] },
  dm_espada_kas: { nome: 'Espada de Kas', contra: [{ d: '2d10', t: 'cortante', q: 'Morto-vivo' }] },
  dm_machado_lenhador: { nome: 'Machado do Lenhador', contra: [{ d: '2d6', q: 'Planta' }] },
  // Arma da Fúria do Dragão (Fizban): o tipo do sopro fica em arma.sopro (escolhido no botão ao lado do ataque)
  furia_dragao_1: { nome: 'Fúria do Dragão', sopro: '' },
  furia_dragao_2: { nome: 'Fúria do Dragão', sopro: '1d6' },
  furia_dragao_3: { nome: 'Fúria do Dragão', sopro: '2d6' },
  furia_dragao_4: { nome: 'Fúria do Dragão', sopro: '3d6' }
};
const TIPOS_DE_SOPRO = ['ácido', 'elétrico', 'fogo', 'frio', 'veneno', 'energia', 'necrótico', 'psíquico', 'radiante', 'trovejante'];
const tipoDoSopro = arma => (TIPOS_DE_SOPRO.includes(arma && arma.sopro) ? arma.sopro : 'fogo');
/* 20 no ataque com a Arma da Fúria do Dragão: cada inimigo a até 1,5 m do alvo sofre 5 do tipo do sopro (ataqueNosAlvos, 10-nucleo/092) */
function furiaDoDragaoNo20(arma, atacante, alvos) {
  const especial = especialDaArma(arma);
  if (!especial || especial.sopro === undefined || !itemFunciona(arma)) return;
  const perto = [...MAPA.toks.values()].filter(
    token => !alvos.includes(token) && token !== atacante && opostos(token, atacante) && alvos.some(alvo => metrosEntre(token, alvo) <= 1.51)
  );
  perto.forEach(token => danoAplica(token.id, 5, tipoDoSopro(arma), especial.nome));
  if (perto.length) avisaNaMesa(`🔥 ${especial.nome}: 20 no ataque, 5 de ${tipoDoSopro(arma)} em ${perto.map(nomeVisto).map(esc).join(', ')}.`);
}
/* arma especial pela tabela acima ou pelo campo esp do item no catálogo (catalogos/poderes_dos_itens.js) */
function especialDaArma(arma) {
  const daTabela = ARMAS_ESPECIAIS[chaveDaArmaEspecial(arma)];
  if (daTabela) return daTabela;
  const doCatalogo = arma && arma.mk && TALENTOS_E_ITENS.I[arma.mk];
  return doCatalogo && doCatalogo.esp ? { nome: doCatalogo.n, ...doCatalogo.esp } : undefined;
}
/* chave da arma especial: arma.mk, ou o nome do catálogo no nome da arma (fichas de antes) */
function chaveDaArmaEspecial(arma) {
  if (!arma) return '';
  if (arma.mk && ARMAS_ESPECIAIS[semPrefixo(arma.mk)]) return semPrefixo(arma.mk);
  return Object.keys(ARMAS_ESPECIAIS).find(k => String(arma.nome || '').includes(ARMAS_ESPECIAIS[k].nome)) || '';
}
/* soma o dano da arma especial aos extras do ataque (extrasDoAtaque, 10-nucleo/080) */
function extrasDaArmaEspecial(ficha, arma, extras) {
  // Braçadeiras do Arqueiro (vestidas e sintonizadas): +2 no dano com arcos
  if (/^arco/i.test(String(armaBase(arma) || arma.nome || '')) && itemVestido(ficha, 'luvas_arqueiro')) {
    extras.e.push('2');
    (extras.et = extras.et || []).push('');
    extras.labs.push('Braçadeiras do Arqueiro');
  }
  const soma = (expressao, tipo, rotulo) => {
    extras.e.push(expressao);
    (extras.et = extras.et || []).push(tipo);
    extras.labs.push(rotulo);
  };
  somaDanoContra(arma, soma); // 226
  somaArmaDoSrd(ficha, arma, extras, soma); // 227
  const especial = especialDaArma(arma);
  if (!especial || !itemFunciona(arma)) return;
  if (especial.acende && arma.acesa) soma('2d6', 'fogo', 'chamas');
  if (especial.crit) soma(especial.crit[0], especial.crit[1], especial.nome + ' (no crítico)');
  if (especial.sempre) soma(especial.sempre[0], especial.sempre[1], especial.nome);
  if (especial.sopro) soma(especial.sopro, tipoDoSopro(arma), especial.nome);
}
/* ao acertar (ataqueNosAlvos, 10-nucleo/092): a Espada do Ferimento abre uma ferida que causa 1d4 necrótico no começo de cada turno
   do alvo até ser tratada (o mestre tira o efeito; aqui dura até 10 minutos) */
function armaEspecialNoAcerto(arma, atacante, acertos) {
  const especial = especialDaArma(arma);
  if (!especial || !itemFunciona(arma)) return;
  // Lâmina Suga-Vida: até o fim do próximo turno do alvo
  if (especial.semCura) pedeCondicoes(acertos, [], especial.nome, { src: atacante.id, scura: 1, n: 1, q: 'fim', anc: 'alvo' });
  if (!especial.ferida) return;
  pedeCondicoes(acertos, [], 'Ferida da ' + especial.nome, { src: atacante.id, per: { ...especial.ferida }, n: 100, q: 'ini', anc: 'alvo' });
}
/* botão de acender a Espada Flamejante, ao lado do ataque */
function botaoDaArmaEspecialHTML(ficha, arma, indice) {
  const especial = especialDaArma(arma);
  const contra = danoContraNaFichaHTML(arma, indice); // 226
  if (especial && especial.sopro !== undefined)
    return (
      contra +
      `<div style="margin-top:4px"><button class="chip${arma.sopro ? ' on' : ''}" data-a="soproescolhe" data-v="${indice}"` +
      ` title="O tipo de dano do sopro do dragão que a arma absorveu">🔥 Sopro: ${esc(arma.sopro ? arma.sopro : 'escolher (fogo)')}</button></div>`
    );
  if (!especial || !especial.acende) return contra;
  return (
    contra +
    `<div style="margin-top:4px"><button class="chip ${arma.acesa ? 'on' : ''}" data-a="acendearma" data-v="${indice}">` +
    `${arma.acesa ? '🔥 Acesa' : 'Acender'}</button></div>`
  );
}
/* Armadura e Anel de Resistência: o tipo de dano é escolhido no inventário e fica no texto do item (obs), que itemDefesa lê */
const ITENS_DE_RESISTENCIA_ESCOLHIDA = ['arm_resist', 'anel_resist'];
/* vale para a linha do item (indice = número) e para a armadura vestida nas defesas (item.mk, indice = 'd' + número) */
function botaoDoTipoDeResistenciaHTML(item, indice) {
  const chave = item.mk || item.k; // na armadura vestida, k é o tipo de armadura (placas); a chave do catálogo é mk
  if (!ITENS_DE_RESISTENCIA_ESCOLHIDA.includes(semPrefixo(chave))) return '';
  const doCatalogo = TALENTOS_E_ITENS.I[chave] || {};
  const anotado = item.obs === doCatalogo.r ? '' : String(item.obs || ''); // o texto do catálogo ("um tipo de dano") não é escolha
  const tipo = (anotado.match(/Resistência a ([^.]+)/) || [])[1];
  return `<button class="chip${tipo ? ' on' : ''}" data-a="itrestipo" data-v="${indice}">${tipo ? 'Resiste a ' + esc(tipo) : 'Escolher o tipo'}</button>`;
}
/* a ficha tem o item do catálogo (chave sem m_) e, se ele pedir, está sintonizado */
/* o item do catálogo está em uso: na lista de itens (vestido e sintonizado se pede) ou como armadura ou escudo vestido (40-ficha/229) */
const itemVestido = (ficha, chave) =>
  !!((ficha && ficha.itens) || []).find(x => semPrefixo(x.k) === chave && !(pedeSintonia(x) && !x.sint)) ||
  (!!ficha && defesasEmUso(ficha).some(peca => semPrefixo(peca.mk) === chave && itemFunciona(peca)));
/* Armadura de Adamante: chamada por resultadoNoAlvo (10-nucleo/092) com o token atingido */
function criticoViraNormal(token) {
  if (token && efeitosDoToken(token).some(efeito => efeito.semcrit)) return true; // Corpo de Adamante (mod/ficha/233)
  const ficha = token && infoDoToken(token).f;
  return (
    !!ficha &&
    (corpoFungico(ficha) || mutacaoSobrevivente(ficha) || itemVestido(ficha, 'arm_adamante') || defesasEmUso(ficha).some(d => /adamante/i.test(d.n || '')))
  );
}
/* exported furiaDoDragaoNo20, tipoDoSopro, TIPOS_DE_SOPRO, armaEspecialNoAcerto, criticoViraNormal, botaoDoTipoDeResistenciaHTML, itemVestido, fontesDasPocoes, pocaoDeVooAtiva, faixaDosEfeitosAtivosHTML, extrasDaArmaEspecial, botaoDaArmaEspecialHTML */
