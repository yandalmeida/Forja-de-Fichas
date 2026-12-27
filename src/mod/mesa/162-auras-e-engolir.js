/* ---------- Auras dos monstros e criaturas engolidas ----------
   Lidas do texto, como as condições (mod/mesa/161). Correm na virada do turno, no aparelho do mestre (efeitosNoTurno, mod/mesa/070).
   leAura(traco) = { quando, r, quem, semMorto, precisaAgir, dano, salva, queima, imune } ou null
     quando: 'fimDoMonstro' (todos em volta, no fim do turno dele) · 'ini' ou 'fim' (quem começa ou termina o próprio turno ali)
     quem: 'inimigos' ou 'todos' · imune: quem passa fica livre desta aura */
const aurasLidas = new WeakMap(); // o texto não muda: lê uma vez por traço
const DANO_NO_TEXTO = /\d+ \((\d+d\d+(?: ?[+-] ?\d+)?)\) de dano (?:de )?([A-Za-zÀ-ú]+)/;
const danoDoTexto = texto => {
  const achado = DANO_NO_TEXTO.exec(texto);
  return achado ? { expr: achado[1].replace(/\s/g, ''), tipo: achado[2] } : null;
};
function leTextoDaAura(traco) {
  const texto = String(traco.t || '');
  const raio = /Emanação de (\d+(?:,\d+)?) m|come(?:ce|ça) o turno a até (\d+(?:,\d+)?) m/.exec(texto);
  if (!raio || /Debaixo d'água/.test(texto)) return null;
  const quando = /No fim de cada turno d/.test(texto)
    ? 'fimDoMonstro'
    : /(?:comece|começa) o turno/.test(texto)
      ? 'ini'
      : /termina o turno/.test(texto)
        ? 'fim'
        : '';
  if (!quando) return null;
  const pedida = /Salvaguarda de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma): CD (\d+)/.exec(texto);
  const salvaguarda = pedida && { at: ATRIBUTO_NO_TEXTO[pedida[1]], cd: +pedida[2] };
  const falha = pedida ? (/Falha:(.*?)(?=Sucesso:|$)/.exec(texto) || ['', ''])[1] : texto;
  const aura = {
    quando,
    r: emMetros(raio[1] || raio[2]),
    quem: /inimigo|à escolha/.test(texto) ? 'inimigos' : 'todos',
    semMorto: /[Qq]uem não é Morto-vivo/.test(texto),
    precisaAgir: /[Ii]ncapacitad/.test(texto),
    dano: danoDoTexto(falha),
    metade: /Metade do dano/i.test(texto),
    queima: /começa(?:m)? a queimar/.test(texto),
    imune: /Sucesso: O alvo fica imune/.test(texto),
    provoca: /Desvantagem nos ataques contra qualquer criatura que não seja/.test(texto),
    salva: salvaguarda && { ...salvaguarda, efeitos: leSalvaguarda(texto.slice(pedida.index), salvaguarda, []) }
  };
  return aura.dano || aura.provoca || (aura.salva && aura.salva.efeitos.length) ? aura : null;
}
function leAura(traco) {
  if (!aurasLidas.has(traco)) aurasLidas.set(traco, leTextoDaAura(traco));
  return aurasLidas.get(traco);
}
const estaVivo = token => {
  const info = infoDoToken(token);
  return !info.cond.includes('morto') && !(!token.membro && info.pv && info.pv[0] <= 0);
};
/* [{ traco, aura }] que valem agora neste token */
function aurasDoMonstro(token) {
  const monstro = (token.dados || {}).mon;
  if (!monstro || !(monstro.tr || []).length || !estaVivo(token)) return [];
  return monstro.tr.map(traco => ({ traco, aura: leAura(traco) })).filter(({ aura }) => aura && !(aura.precisaAgir && incapacitadoPor(token)));
}
const nomeDaImunidade = nome => nome + ': imune';
function alcancadoPelaAura(monstro, { traco, aura }, token) {
  if (token.id === monstro.id || !estaVivo(token) || andarDe(token) !== andarDe(monstro) || planoDe(token) !== planoDe(monstro)) return false;
  if (aura.quem === 'inimigos' && !opostos(token, monstro)) return false;
  if (aura.semMorto && /morto-vivo/i.test(((token.dados || {}).mon || {}).tipoM || '')) return false;
  if (aura.imune && efeitosDoToken(token).some(efeito => efeito.n === nomeDaImunidade(traco.n) && efeito.src === monstro.id)) return false;
  return metrosEntre(monstro, token) <= aura.r + 0.1;
}
/* "começa a queimar": 1d4 de fogo por turno, ou o dado que o próprio monstro diz (Chamas Fortalecidas do Ragnaros) */
function dadoDaQueimadura(monstro) {
  const forte = ((monstro.dados || {}).mon || {}).tr.find(traco => /^Quem queima por causa/.test(traco.t || ''));
  return ((forte && danoDoTexto(forte.t)) || { expr: '1d4' }).expr;
}
async function auraFere(monstro, { traco, aura }, token) {
  const { salva, dano } = aura;
  if (aura.provoca) return pedeCondicoes([token.id], [], traco.n, { src: monstro.id, due: 1, n: 1, q: 'ini', anc: 'alvo' });
  if (salva) {
    const molde = moldeDosEfeitos(salva.efeitos, monstro.id);
    return pedeSalvaguarda({
      alvos: [token.id],
      at: salva.at,
      cd: salva.cd,
      nome: traco.n,
      src: monstro.id,
      auto: 1, // assim que rolar, o resultado entra sozinho (zonaSalvaguardaResolve, mod/mesa/080)
      semFx: true,
      dano: dano ? { ...dano, metade: aura.metade } : null,
      ...(molde ? { cond: molde.cond, ef: molde } : {}),
      ...(aura.imune ? { efOk: { src: monstro.id, livre: 1, rot: 'imune', nt: 'por 24 horas' } } : {})
    });
  }
  const rolagem = rolaExpressao(dano.expr);
  avisaNaMesa('🌀 ' + esc(traco.n) + ': ' + esc(nomeVisto(token)) + ' −' + rolagem.total + ' ' + esc(dano.tipo));
  if (!token.oculto) publicaNaMesa({ label: '🌀 ' + traco.n + ' · ' + nomeVisto(token), total: rolagem.total, det: esc(rolagem.det + ' ' + dano.tipo) });
  await aplicaDanoDe(monstro.id, token.id, rolagem.total, dano.tipo, traco.n, false, true);
  if (aura.queima && !efeitosDoToken(token).some(efeito => efeito.n === 'Em chamas'))
    pedeCondicoes([token.id], [], 'Em chamas', { src: monstro.id, per: { q: 'ini', e: dadoDaQueimadura(monstro), tp: 'Fogo' }, nt: 'uma ação apaga o fogo' });
}
const aurasJaFeitas = new Set(); // voltar e avançar o turno não repete a aura
async function aurasNoTurno(entrada, momento) {
  if (!SESSAO || !SESSAO.souMestre || !regraLigada('zon') || mesaEhCyberpunk(SESSAO)) return;
  const daVez = tokensDaEntrada(entrada);
  const pares = [];
  const junta = (monstro, x, token) => alcancadoPelaAura(monstro, x, token) && pares.push([monstro, x, token]);
  for (const monstro of [...MAPA.toks.values()].filter(t => (t.dados || {}).mon))
    for (const x of aurasDoMonstro(monstro)) {
      if (x.aura.quando === 'fimDoMonstro') {
        if (momento === 'fim' && daVez.some(t => t.id === monstro.id)) [...MAPA.toks.values()].forEach(token => junta(monstro, x, token));
      } else if (x.aura.quando === momento) daVez.forEach(token => junta(monstro, x, token));
    }
  for (const [monstro, x, token] of pares) {
    const chave = [vezDaZona(), momento, monstro.id, x.traco.n, token.id].join('|');
    if (aurasJaFeitas.has(chave)) continue;
    aurasJaFeitas.add(chave);
    await auraFere(monstro, x, token);
  }
}
/* o círculo no mapa (aurasDoToken, mod/mesa/030) */
const COR_DA_AURA = { Fogo: '#f97316', Frio: '#38bdf8', Veneno: '#22c55e', Necrótico: '#7e22ce', Radiante: '#fde047', Psíquico: '#d946ef', Ácido: '#84cc16' };
const circulosDoMonstro = token =>
  aurasDoMonstro(token).map(({ traco, aura }, i) => ({
    id: 'm' + i,
    n: traco.n,
    r: aura.r,
    cor: (aura.dano && COR_DA_AURA[aura.dano.tipo]) || '#b3263a',
    auto: true
  }));

/* ================= engolir =================
   efeito.eng = { d: [[dado, tipo]], lim, cd, sai, de } no engolido (src = quem engoliu). O dano sai no começo do turno do monstro (de: 'dele') ou do engolido.
   dados.engD do monstro soma o dano que veio de dentro neste turno: passou do limite, ele faz CON no fim do turno ou solta todos. */
function leEngolir(acao) {
  const texto = String(acao.t || '');
  const trecho = /(?:engolida|Engolido)[^.]*fica com as? condiç[^.]*?sofre ([^.]*?) no início de cada turno (dela|d[oae] )/.exec(texto);
  if (!trecho || !acao.sv) return null;
  const limite = /sofrer (\d+) ou mais de dano num único turno.*?salvaguarda de Constituição CD (\d+)/.exec(texto);
  const tamanho = /(Miúd[ao]|Pequen[ao]|Médi[ao]|Grande|Enorme) ou menor/.exec(texto);
  const danos = [...trecho[1].matchAll(new RegExp(DANO_NO_TEXTO.source, 'g'))].map(m => [m[1].replace(/\s/g, ''), m[2]]);
  return {
    cond: condicoesNaFrase(trecho[0]),
    livre: 1,
    nt: 'engolido: Cobertura Total contra o que vem de fora',
    ...(tamanho ? { tmx: TAMANHO_NO_TEXTO[tamanho[1]] } : {}),
    eng: { d: danos, lim: limite ? +limite[1] : 0, cd: limite ? +limite[2] : 0, de: trecho[2] === 'dela' ? 'alvo' : 'monstro' }
  };
}
const engolidosPor = monstro => [...MAPA.toks.values()].filter(token => efeitosDoToken(token).some(efeito => efeito.eng && efeito.src === monstro.id));
/* quem está dentro vai para o lugar do monstro sempre que ele se move (gravaMovimento, 050). O aparelho do mestre cuida */
function levaEngolidos(monstro) {
  if (!SESSAO.souMestre || mesaEhCyberpunk(SESSAO)) return;
  engolidosPor(monstro)
    .filter(token => token.x !== monstro.x || token.y !== monstro.y)
    .forEach(token => {
      token.x = monstro.x;
      token.y = monstro.y;
      gravaMovimento(token);
    });
}
function soltaAgarrao(token) {
  const agarroes = efeitosDoToken(token).filter(efeito => (efeito.cond || []).includes('agarrado'));
  if (agarroes.length)
    tiraEfeito(
      token.id,
      agarroes.map(efeito => efeito.id)
    );
}
function soltaEngolidos(monstro, motivo) {
  const presos = engolidosPor(monstro);
  if (!presos.length) return;
  presos.forEach(token => {
    tiraEfeito(
      token.id,
      efeitosDoToken(token)
        .filter(efeito => efeito.eng && efeito.src === monstro.id)
        .map(efeito => efeito.id)
    );
    pedeCondicoes([token.id], ['caido'], 'Engolir', { src: monstro.id });
  });
  avisaNaMesa('🫃 ' + esc(motivo) + ': ' + esc(presos.map(nomeVisto).join(', ')) + (presos.length > 1 ? ' saem' : ' sai') + ', Caído. Arraste para perto.');
}
/* dano que o monstro sofre de quem está dentro dele (danoNoToken, mod/mesa/130) */
function contaDanoDeDentro(monstro, valor, origem) {
  const atacante = origem && MAPA.toks.get(origem);
  const efeito = atacante && efeitosDoToken(atacante).find(e => e.eng && e.src === monstro.id);
  if (!efeito || !(valor > 0)) return;
  const vez = vezDaZona();
  const antes = (monstro.dados || {}).engD;
  salvaDadosDoToken(monstro, { engD: { k: vez, v: (antes && antes.k === vez ? antes.v : 0) + valor, lim: efeito.eng.lim, cd: efeito.eng.cd } });
}
async function engolidosNoTurno(entrada, momento) {
  if (!SESSAO || !SESSAO.souMestre || mesaEhCyberpunk(SESSAO)) return;
  const daVez = new Set(tokensDaEntrada(entrada).map(token => token.id));
  if (momento === 'ini') daVez.forEach(id => levaEngolidos(MAPA.toks.get(id)));
  if (momento === 'ini')
    for (const token of [...MAPA.toks.values()])
      for (const efeito of efeitosDoToken(token).filter(e => e.eng && daVez.has(e.eng.de === 'alvo' ? token.id : e.src)))
        for (const [dado, tipo] of efeito.eng.d) await aplicaDanoDe(efeito.src, token.id, rolaExpressao(dado).total, tipo, efeito.n, false, true);
  if (momento !== 'fim') return;
  const vez = vezDaZona();
  for (const monstro of [...MAPA.toks.values()]) {
    const { engD, mon } = monstro.dados || {};
    if (!engD || engD.k !== vez || !engD.lim || engD.v < engD.lim || !mon) continue;
    const bonus = salvaguardaDoMonstro({ ...monstroVazio(), ...mon }, 'con');
    const dado = sorteiaFace(20);
    const passou = dado + bonus >= engD.cd;
    const nome = infoDoToken(monstro).nome;
    publicaNaMesa({
      label: nome + ' · segurar quem engoliu',
      total: dado + bonus,
      det: 'CON contra CD ' + engD.cd + ': ' + (passou ? 'segurou' : 'soltou todos')
    });
    salvaDadosDoToken(monstro, { engD: undefined });
    if (!passou) soltaEngolidos(monstro, nome + ' regurgita');
  }
}
