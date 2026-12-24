/* ---------- Poções com efeito e armas mágicas especiais ----------
   Poções que não curam: beber aplica o efeito na ficha (Força de Gigante) e, na mesa, no seu token (Invisibilidade, Velocidade...).
   Efeitos que duram ficam em ficha.pocoes [{ k, n }] até o descanso longo ou o "Encerrar" da faixa (faixaDosEfeitosAtivosHTML).
   Armas: Espada Flamejante (acesa: +2d6 de fogo), Ladra de Vidas e Espada Afiada (dados a mais no crítico), Matadoras (contra o tipo
   de criatura marcado). A arma do catálogo guarda a chave em arma.mk (ganhaArmaMagica); fichas antigas são achadas pelo nome. */

/* o que cada poção faz. ficha: soma nas contas enquanto dura; mesa: efeito no token (mesmo formato do EFEITO_MAGIA);
   rodadas: duração na mesa (600 = 1 hora); escolhe: pergunta um tipo de dano antes */
const POCOES_COM_EFEITO = {
  p_forca_colina: { ficha: { set: { for: 21 } }, txt: 'Força 21 por 1 hora' },
  p_forca_fogo: { ficha: { set: { for: 25 } }, txt: 'Força 25 por 1 hora' },
  p_heroismo: { temp: 10, mesa: { da: '1d4', ds: '1d4' }, rodadas: 600, txt: '10 PV temporários e +1d4 em ataques e salvaguardas por 1 hora' },
  p_invis: { mesa: { atk: 2 }, cond: ['invisivel'], rodadas: 600, txt: 'invisível por 1 hora (acaba ao atacar ou conjurar)' },
  p_voo: { voo: true, rodadas: 600, txt: 'voo igual ao seu deslocamento por 1 hora' },
  p_velocidade: { mesa: { ca: 2, vel: 2 }, rodadas: 10, txt: 'Velocidade por 1 minuto (+2 CA, deslocamento dobrado, uma ação a mais)' },
  p_resist: { escolhe: true, rodadas: 600, txt: 'resistência ao tipo escolhido por 1 hora' },
  p_crescer: { mesa: { tp: 'for', dm: '+1d4', nt: 'uma categoria de tamanho maior' }, rodadas: 600, txt: 'cresce: +1d4 no dano com armas e vantagem em Força' },
  p_vitalidade: { cura: true, txt: 'sem exaustão e sem veneno' },
  p_veneno: { veneno: '3d6', txt: 'era veneno' }
};
const TIPOS_DA_RESISTENCIA = [
  'ácido',
  'contundente',
  'cortante',
  'elétrico',
  'energia',
  'fogo',
  'frio',
  'necrótico',
  'perfurante',
  'psíquico',
  'radiante',
  'trovão',
  'veneno'
];
/* as chaves do catálogo de itens mágicos vêm com m_ na frente (m_p_voo) */
const semPrefixo = chave => String(chave || '').replace(/^m_/, '');
const pocaoComEfeito = chave => POCOES_COM_EFEITO[semPrefixo(chave)] || null;

/* bebe a poção (act.itusar, mod/nucleo/900): aplica o efeito e gasta uma; devolve false se não é uma destas */
function bebePocao(ficha, indice, tipoEscolhido) {
  const item = ficha.itens[indice];
  const pocao = item && pocaoComEfeito(item.k);
  if (!pocao) return false;
  if (pocao.escolhe && !tipoEscolhido) {
    abreJanela(
      '<h3>✨ ' +
        esc(item.n) +
        '</h3><p>Resistência a qual tipo de dano?</p><div class="row">' +
        TIPOS_DA_RESISTENCIA.map(t => '<button class="btn sm" data-a="itusar" data-v="' + indice + '" data-t="' + t + '">' + t + '</button>').join('') +
        '</div>'
    );
    return true;
  }
  const nome = item.n;
  mudaFicha(f => {
    if (pocao.ficha || pocao.voo) f.pocoes = [...(f.pocoes || []).filter(p => p.k !== item.k), { k: item.k, n: nome }];
    if (pocao.temp) ganhaPvTemporario(f, pocao.temp, nome);
    const x = f.itens[indice];
    x.q = (+x.q || 1) - 1;
    if (x.q <= 0) f.itens.splice(indice, 1);
  });
  pocaoNaMesa(ficha, pocao, nome, tipoEscolhido);
  if (pocao.veneno) {
    const rolagem = rolaExpressao(pocao.veneno);
    mudaFicha(f => (f.pv.atual = Math.max(0, f.pv.atual - rolagem.total)));
    mostraRolagem({ label: '✨ ' + nome, total: '−' + rolagem.total, det: rolagem.det + ' de veneno (e envenenado por 1 hora)' });
    return true;
  }
  mostraAviso('✨ ' + nome + ': ' + (tipoEscolhido ? 'resistência a ' + tipoEscolhido + ' por 1 hora' : pocao.txt) + '.');
  return true;
}

/* na mesa, o efeito vai para o seu token */
function pocaoNaMesa(ficha, pocao, nome, tipoEscolhido) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return;
  if (pocao.cura) {
    const dados = eu.dados || {};
    salvaDadosDoToken(eu, { cond: (dados.cond || []).filter(c => c !== 'exausto' && c !== 'envenenado'), exa: undefined });
    return;
  }
  if (pocao.veneno) return pedeCondicoes([eu.id], ['envenenado'], nome, { src: eu.id, n: 600, q: 'ini', anc: 'src' });
  const molde = { ...(pocao.mesa || {}) };
  if (tipoEscolhido) molde.res = tipoEscolhido;
  if (pocao.voo) molde.vv = deslocamentoDe(eu).v || 9;
  if (!Object.keys(molde).length && !pocao.cond) return;
  pedeCondicoes([eu.id], pocao.cond || [], nome, { src: eu.id, ...molde, ...(pocao.rodadas ? { n: pocao.rodadas, q: 'ini', anc: 'src' } : {}) });
}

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
  matadora_dragoes: { nome: 'Matadora de Dragões', contra: [/drag/i, '3d6'] },
  matadora_gigantes: { nome: 'Matadora de Gigantes', contra: [/gigante/i, '2d6'] },
  marca_gelo: { nome: 'Marca do Gelo', sempre: ['1d6', 'frio'] },
  esp_ferimento: { nome: 'Espada do Ferimento', ferida: { q: 'ini', e: '1d4', tp: 'necrótico' } }
};
/* chave da arma especial: arma.mk, ou o nome do catálogo no nome da arma (fichas de antes) */
function chaveDaArmaEspecial(arma) {
  if (!arma) return '';
  if (arma.mk && ARMAS_ESPECIAIS[semPrefixo(arma.mk)]) return semPrefixo(arma.mk);
  return Object.keys(ARMAS_ESPECIAIS).find(k => String(arma.nome || '').includes(ARMAS_ESPECIAIS[k].nome)) || '';
}
/* todos os alvos marcados são do tipo de criatura (dragão, gigante) */
function alvosDoTipo(tipo) {
  if (!SESSAO || !MAPA.alvos || !MAPA.alvos.size) return false;
  return [...MAPA.alvos].every(id => {
    const token = MAPA.toks.get(id);
    const mon = token && infoDoToken(token).mon;
    return !!mon && tipo.test(String(mon.tipoM || ''));
  });
}
/* soma o dano da arma especial aos extras do ataque (extrasDoAtaque, 10-nucleo/080) */
function extrasDaArmaEspecial(ficha, arma, extras) {
  // Braçadeiras do Arqueiro (vestidas e sintonizadas): +2 no dano com arcos
  if (/^arco/i.test(String(armaBase(arma) || arma.nome || '')) && itemVestido(ficha, 'luvas_arqueiro')) {
    extras.e.push('2');
    (extras.et = extras.et || []).push('');
    extras.labs.push('Braçadeiras do Arqueiro');
  }
  const especial = ARMAS_ESPECIAIS[chaveDaArmaEspecial(arma)];
  if (!especial || !itemFunciona(arma)) return;
  const soma = (expressao, tipo, rotulo) => {
    extras.e.push(expressao);
    (extras.et = extras.et || []).push(tipo);
    extras.labs.push(rotulo);
  };
  if (especial.acende && arma.acesa) soma('2d6', 'fogo', 'chamas');
  if (especial.crit) soma(especial.crit[0], especial.crit[1], especial.nome + ' (no crítico)');
  if (especial.sempre) soma(especial.sempre[0], especial.sempre[1], especial.nome);
  if (especial.contra && alvosDoTipo(especial.contra[0])) soma(especial.contra[1], arma.tipo || '', especial.nome);
}
/* ao acertar (ataqueNosAlvos, 10-nucleo/092): a Espada do Ferimento abre uma ferida que causa 1d4 necrótico no começo de cada turno
   do alvo até ser tratada (o mestre tira o efeito; aqui dura até 10 minutos) */
function armaEspecialNoAcerto(arma, atacante, acertos) {
  const especial = ARMAS_ESPECIAIS[chaveDaArmaEspecial(arma)];
  if (!especial || !especial.ferida || !itemFunciona(arma)) return;
  pedeCondicoes(acertos, [], 'Ferida da ' + especial.nome, { src: atacante.id, per: { ...especial.ferida }, n: 100, q: 'ini', anc: 'alvo' });
}
/* botão de acender a Espada Flamejante, ao lado do ataque */
function botaoDaArmaEspecialHTML(ficha, arma, indice) {
  const especial = ARMAS_ESPECIAIS[chaveDaArmaEspecial(arma)];
  if (!especial || !especial.acende) return '';
  return (
    `<div style="margin-top:4px"><button class="chip ${arma.acesa ? 'on' : ''}" data-a="acendearma" data-v="${indice}">` +
    `${arma.acesa ? '🔥 Acesa' : 'Acender'}</button></div>`
  );
}
/* Armadura e Anel de Resistência: o tipo de dano é escolhido no inventário e fica no texto do item (obs), que itemDefesa lê */
const ITENS_DE_RESISTENCIA_ESCOLHIDA = ['arm_resist', 'anel_resist'];
function botaoDoTipoDeResistenciaHTML(item, indice) {
  if (!ITENS_DE_RESISTENCIA_ESCOLHIDA.includes(semPrefixo(item.k))) return '';
  const tipo = (String(item.obs || '').match(/Resistência a ([^.]+)/) || [])[1];
  return `<button class="chip${tipo ? ' on' : ''}" data-a="itrestipo" data-v="${indice}">${tipo ? 'Resiste a ' + esc(tipo) : 'Escolher o tipo'}</button>`;
}
function escolheTipoDeResistencia(indice, tipo) {
  if (!tipo)
    return abreJanela(
      '<h3>Resistência a qual tipo?</h3><div class="row">' +
        TIPOS_DA_RESISTENCIA.map(t => `<button class="btn sm" data-a="itrestipo" data-v="${indice}" data-t="${t}">${t}</button>`).join('') +
        '</div>'
    );
  fechaJanela();
  mudaFicha(f => {
    const item = f.itens[indice];
    if (item) item.obs = 'Resistência a ' + tipo + '.';
  });
}
Object.assign(act, {
  itrestipo(b) {
    escolheTipoDeResistencia(+b.dataset.v, b.dataset.t);
  }
});
/* a ficha tem o item do catálogo (chave sem m_) e, se ele pedir, está sintonizado */
const itemVestido = (ficha, chave) => !!((ficha && ficha.itens) || []).find(x => semPrefixo(x.k) === chave && !(pedeSintonia(x) && !x.sint));
/* Armadura de Adamante: chamada por resultadoNoAlvo (10-nucleo/092) com o token atingido */
function criticoViraNormal(token) {
  const ficha = token && infoDoToken(token).f;
  return !!ficha && (itemVestido(ficha, 'arm_adamante') || defesasEmUso(ficha).some(d => /adamante/i.test(d.n || '')));
}
/* exported armaEspecialNoAcerto, criticoViraNormal, botaoDoTipoDeResistenciaHTML, itemVestido, bebePocao, fontesDasPocoes, pocaoDeVooAtiva, faixaDosEfeitosAtivosHTML, extrasDaArmaEspecial, botaoDaArmaEspecialHTML */
