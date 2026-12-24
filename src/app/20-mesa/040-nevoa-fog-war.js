const DESFAZER_DO_MESTRE = { L: [], g: null, mudo: 0, com: new Map(), vi: new Set(), sid: null, rt: 0 },
  DESFAZER_MAX = 40;
const copiaFunda = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const DESFAZER_K = {
  eco: 'ação ou movimento',
  exa: 'exaustão',
  plano: 'plano',
  vinv: 'ver invisível',
  auras: 'auras',
  lado: 'lado',
  mu: 'usos',
  mon: 'ficha',
  max: 'PV máximos',
  ca: 'CA'
};
function desfazerTexto(registro) {
  const partes = [];
  if (registro.ini) partes.push('Turno: ' + registro.ini.de + ' → ' + registro.ini.pa);
  const ids = [...new Set(registro.it.map(i => i.id))];
  ids.forEach(id => {
    const lista = registro.it.filter(i => i.id === id),
      pvs = [],
      doTipo = k => lista.find(i => i.k === k);
    const hp = doTipo('hp'),
      te = doTipo('temp'),
      co = doTipo('cond'),
      ef = doTipo('efs');
    if (hp) {
      const v = (+hp.d || 0) - (+hp.a || 0);
      pvs.push(hp.a === undefined ? 'PV definidos' : (v < 0 ? '−' + -v : '+' + v) + ' PV');
    }
    if (te && !hp) {
      const v = (+te.d || 0) - (+te.a || 0);
      pvs.push((v < 0 ? '−' + -v : '+' + v) + ' PV temp.');
    }
    if (co) {
      const a = co.a || [],
        d = co.d || [];
      d.filter(k => !a.includes(k)).forEach(k => pvs.push('+ ' + nomeDaCondicao(k)));
      a.filter(k => !d.includes(k)).forEach(k => pvs.push('− ' + nomeDaCondicao(k)));
    } else if (ef) {
      const a = ef.a || [],
        d = ef.d || [],
        n = d.filter(e => !a.some(x => x.id === e.id)),
        s_ = a.filter(e => !d.some(x => x.id === e.id));
      n.forEach(e => pvs.push('+ ' + e.n));
      s_.forEach(e => pvs.push('− ' + e.n));
      if (!n.length && !s_.length && !registro.ini) pvs.push('efeitos');
    }
    if (doTipo('x') || doTipo('y')) pvs.push('moveu');
    if (doTipo('tam')) pvs.push('tamanho');
    if (doTipo('oculto')) pvs.push(doTipo('oculto').d ? 'ocultou' : 'mostrou');
    if (!pvs.length) {
      const o = [...new Set(lista.map(i => DESFAZER_K[i.k] || 'alteração'))];
      if (!registro.ini) pvs.push(o.slice(0, 2).join(', '));
    }
    if (pvs.length) partes.push(lista[0].nm + ': ' + pvs.slice(0, 3).join(', '));
  });
  registro.pc.forEach(x => partes.push(x.nm + ': ' + (x.cura ? '+' : '−') + x.v + ' PV'));
  return partes.slice(0, 3).join(' · ') + (partes.length > 3 ? ' · mais ' + (partes.length - 3) : '') || 'Alteração';
}
const desfazerUltimo = () =>
  SESSAO && SESSAO.souMestre && DESFAZER_DO_MESTRE.sid === SESSAO.id ? DESFAZER_DO_MESTRE.L[DESFAZER_DO_MESTRE.L.length - 1] : null;
function desfazerVolta(n) {
  if (!SESSAO || !SESSAO.souMestre || OBJETOS_DA_MESA.avz) return;
  const falhas = [];
  let perd = [];
  for (let i = 0; i < (n || 1); i++) {
    const E_ = desfazerUltimo();
    if (!E_ || (DESFAZER_DO_MESTRE.g && DESFAZER_DO_MESTRE.g === E_)) break;
    DESFAZER_DO_MESTRE.L.pop();
    perd = perd.concat(desfazerAplica(E_, true));
    desfazNoResumo(E_);
    falhas.push(E_);
  }
  if (!falhas.length) {
    avisaNaMesa('↶ Nada para desfazer.');
    return;
  }
  desenhaDesfazerDoMestre();
  const texto =
      '↶ Desfeito: ' +
      esc(falhas.length > 1 ? falhas.length + ' mudanças' : desfazerTexto(falhas[0])) +
      (perd.length ? ` <small>(não deu: ${esc([...new Set(perd)].join(', '))})</small>` : ''),
    pode = falhas.every(E_ => !E_.pc.length && !E_.objs.length);
  desfaz(
    texto,
    () => {
      if (!pode) return;
      [...falhas].reverse().forEach(E_ => {
        desfazerAplica(E_, false);
        E_.t = 0;
        DESFAZER_DO_MESTRE.L.push(E_);
      });
      desenhaDesfazerDoMestre();
      avisaNaMesa('↷ Refeito.');
    },
    9000,
    pode ? 'Refazer' : ''
  );
}
const DESFAZER_OBJETOS = { L: [], g: null, sid: null },
  objetosParaDesfazer = () => {
    if (!SESSAO) return [];
    if (DESFAZER_OBJETOS.sid !== SESSAO.id) {
      DESFAZER_OBJETOS.sid = SESSAO.id;
      DESFAZER_OBJETOS.L = [];
    }
    return DESFAZER_OBJETOS.L;
  };
const objetoDaIniciativa = () => SESSAO && OBJETOS_DA_MESA.m.get('ini-' + SESSAO.id);
const iniciativaLigada = () => !!(objetoDaIniciativa() && objetoDaIniciativa().dados && objetoDaIniciativa().dados.on);
const COMBATE = { reac: false, go: null, passe: false };
const configDoCombate = () => {
  const o = SESSAO && OBJETOS_DA_MESA.m.get('cfg-' + SESSAO.id);
  return (o && o.dados) || {};
};
const combateTravado = () => !!SESSAO && !OBJETOS_DA_MESA.off && configDoCombate().trava !== false;
const meuTokenNoCombate = t => !!(t && (t.membro === usuarioLogado.id || (!t.membro && t.dono === usuarioLogado.id)));
function ehMinhaVez() {
  const I = objetoDaIniciativa();
  if (!I || !I.dados || !I.dados.on) return false;
  const objeto = OBJETOS_DA_MESA.m.get(I.dados.vez);
  if (!objeto || !objeto.dados) return false;
  if (objeto.dados.u === usuarioLogado.id) return true;
  return [objeto.dados.tok, ...(objeto.dados.toks || [])].some(id => meuTokenNoCombate(id && MAPA.toks.get(id)));
}
function podeAgir(go) {
  if (COMBATE.passe) {
    COMBATE.passe = false;
    return true;
  }
  if (!SESSAO || SESSAO.souMestre || !combateTravado()) return true;
  if (!OBJETOS_DA_MESA.last && !COMBATE.carr) {
    COMBATE.carr = true;
    carregaObjetosDaMesa().then(() => {
      COMBATE.carr = false;
      if (OBJETOS_DA_MESA.last) go();
    });
    return false;
  }
  const I = objetoDaIniciativa();
  if (!I || !I.dados || !I.dados.on) {
    const prep = iniciativaAberta(),
      semIni = prep && !entradasDaIniciativa().some(e => e.dados.u === usuarioLogado.id) && !!fichaDoMembro(usuarioLogado.id).c;
    abreJanela(
      `<h3>⚔ Fora de combate</h3><p>` +
        (prep
          ? 'O mestre está preparando o combate. Role sua iniciativa e espere ele começar: aí cada um age na sua vez.'
          : 'Ataques, magias ofensivas e pedidos de salvaguarda só valem com o combate ativo. ' + 'Peça ao mestre para ativar o modo combate.') +
        `</p><div class="row" style="justify-content:flex-end;gap:8px">` +
        (semIni ? '<button class="btn pri" data-a="inimeum">🎲 Rolar iniciativa</button>' : '') +
        `<button class="btn" data-a="fechamodal">Ok</button></div>`
    );
    return false;
  }
  if (ehMinhaVez()) return true;
  COMBATE.go = go;
  if (SESSAO && mesaEhCyberpunk(SESSAO)) {
    abreJanela(
      `<h3>⏳ Não é sua vez</h3>` +
        `<p>Agora é a vez de ` +
        `<b>${esc(nomeDeQuemEstaNaVez())}</b>. Em Cyberpunk você só age no seu turno; se o mestre deixar, ele libera.</p>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Ok</button></div>`
    );
    return false;
  }
  abreJanela(
    `<h3>⏳ Não é sua vez</h3>` +
      `<p>Agora é a vez de <b>${esc(nomeDeQuemEstaNaVez())}</b>. Fora do seu turno você só age com a sua ` +
      `<b>reação</b>, como um ataque de oportunidade.</p><p class="mute" style="margin:0 0 10px">` +
      (incapacitadoPor(meuTokenNaCena())
        ? '🚫 Você está ' + nomeDaCondicao(incapacitadoPor(meuTokenNaCena())) + ' e não pode usar reações.'
        : gastaReacao()
          ? 'Você já usou a reação nesta rodada. Ela volta no começo do seu turno.'
          : '⚡ Reação disponível.') +
      `</p><div class="row" style="justify-content:flex-end;gap:8px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      (gastaReacao() || incapacitadoPor(meuTokenNaCena()) ? '' : '<button class="btn pri" data-a="cbreac">⚡ Usar reação</button>') +
      `</div>`
  );
  return false;
}
const entradasDaIniciativa = () =>
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'ie')
    .sort(
      (a, b) => (+b.dados.v || 0) - (+a.dados.v || 0) || (+b.dados.d || 0) - (+a.dados.d || 0) || String(a.dados.n || '').localeCompare(String(b.dados.n || ''))
    );
/* uma entrada pode valer por um grupo: dados.toks */
const entradaTemToken = (e, t) =>
  !!(e && e.dados && t) && (e.dados.tok === t.id || (e.dados.toks || []).includes(t.id) || (!!e.dados.u && t.membro === e.dados.u));
function ehAVezDoToken(token) {
  const I = objetoDaIniciativa();
  if (!I || !I.dados.on) return false;
  const e = OBJETOS_DA_MESA.m.get(I.dados.vez);
  return entradaTemToken(e, token);
}
const regraMarcada = k => (k === 'pvp' ? pvpLigado() : k === 'rec' || k === 'grp' || k === 'flq' ? configDoCombate()[k] === true : regraLigada(k));
/* barra de vida e reação de quem está na ordem; jogador só vê a vida de quem tem a vida pública */
const estaDePe = t => !condicoesDe(t).includes('morto') && !(+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0);
