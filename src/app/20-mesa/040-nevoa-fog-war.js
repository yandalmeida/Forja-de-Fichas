const copiaFunda = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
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
const todasAsEntradas = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'ie');
const entradaPropria = (e, t) =>
  !!(e && e.dados && t) && (e.dados.tok === t.id || (e.dados.toks || []).includes(t.id) || (!!e.dados.u && t.membro === e.dados.u));
/* a montaria age na vez de quem a leva: o dono dela (montada ou não) ou quem está em cima. Devolve o token dessa pessoa, ou null.
   Criatura do mestre que leva outra e já tem lugar próprio na fila continua com o seu */
function quemLevaNaVez(token) {
  if (!token || token.membro || !SESSAO || mesaEhCyberpunk(SESSAO)) return null;
  const naFila = t => todasAsEntradas().some(e => entradaPropria(e, t));
  const idDaFicha = ((token.dados || {}).montDe || {}).f || (token.dados || {}).corcelDe;
  const dono = idDaFicha && membrosDaMesa.find(membro => membro.ficha_id === idDaFicha);
  const cavaleiro = cavaleiroDe(token);
  const donoNoMapa = dono && [...MAPA.toks.values()].find(t => t.membro === dono.user_id);
  const quem = cavaleiro && cavaleiro.membro ? cavaleiro : donoNoMapa || cavaleiro;
  if (!quem || !naFila(quem)) return null;
  return quem.membro || !naFila(token) ? quem : null;
}
/* linha antiga só da montaria: some da fila, porque ela já joga na vez de quem a leva */
const soDeMontaria = e => {
  const ids = [e.dados.tok, ...(e.dados.toks || [])].filter(Boolean);
  return !e.dados.u && ids.length > 0 && ids.every(id => quemLevaNaVez(MAPA.toks && MAPA.toks.get(id)));
};
const entradasDaIniciativa = () =>
  todasAsEntradas()
    .filter(e => !soDeMontaria(e))
    .sort(
      (a, b) => (+b.dados.v || 0) - (+a.dados.v || 0) || (+b.dados.d || 0) - (+a.dados.d || 0) || String(a.dados.n || '').localeCompare(String(b.dados.n || ''))
    );
/* uma entrada pode valer por um grupo: dados.toks */
const entradaTemToken = (e, t) => entradaPropria(e, quemLevaNaVez(t) || t);
function ehAVezDoToken(token) {
  const I = objetoDaIniciativa();
  if (!I || !I.dados.on) return false;
  const e = OBJETOS_DA_MESA.m.get(I.dados.vez);
  return entradaTemToken(e, token);
}
/* barra de vida e reação de quem está na ordem; jogador só vê a vida de quem tem a vida pública */
const estaDePe = t => !condicoesDe(t).includes('morto') && !(+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0);
