/* ================= COMBATE AUTOMÁTICO ================= */
/* Guardado no token (dados.eco e dados.efs). O app do mestre processa a virada dos turnos.
   cfg.eco = economia de ações · cfg.van = vantagem por condição · cfg.efx = efeitos e durações */
const regraLigada = k => combateTravado() && configDoCombate()[k] !== false;
const entradaDoToken = t => (t ? entradasDaIniciativa().find(e => entradaTemToken(e, t)) || null : null);
const condicoesDe = t => (t ? infoDoToken(t).cond : []);
const efeitosDoToken = t => (t && t.dados && t.dados.efs) || [];
const nomeDaCondicao = k => (CONDICOES.find(c => c[0] === k) || [undefined, undefined, k])[2].split(' (')[0];
const SEM_ACAO = ['incapacitado', 'atordoado', 'paralisado', 'petrificado', 'inconsciente', 'morto'];
const incapacitadoPor = t => {
  const L = condicoesDe(t);
  return SEM_ACAO.find(k => L.includes(k)) || '';
};
/* surpresa: 2024 rola a iniciativa com desvantagem; 2014 não age, não anda nem reage até o fim do primeiro turno */
const surpresaDe = token => {
  const I = iniciativaLigada() && objetoDaIniciativa(),
    e = I && entradaDoToken(token);
  return !!(e && e.dados.sur && !(+(I.dados.tf || {})[e.id] || 0) && regraDe(token) === '2014');
};
const exaustaoDe = t => (condicoesDe(t).includes('exausto') ? Math.max(1, +(t.dados || {}).exa || 1) : 0);
function regraDe(t) {
  const f = t && infoDoToken(t).f;
  if (f) return f.sis === '2014' ? '2014' : '2024';
  const L = membrosDaMesa.map(m => fichaDoMembro(m.user_id).f).filter(Boolean);
  return L.length && L.every(x => x.sis === '2014') ? '2014' : '2024';
}
/* ataques bônus de característica que gastam um uso do recurso (o botão da ação bônus confere e gasta) */
const tokenDaFichaAberta = () => {
  if (!SESSAO || !MAPA.toks) return null;
  const f = fichaAberta(),
    m = minhaFicha();
  return f && m && f.id === m.id ? meuTokenNaCena() : null;
};

/* ---- economia de ações ---- */
/* a chave muda quando começa um turno da criatura: assim tudo volta sozinho, até a reação */
function idDoTurnoAtual(t) {
  const iniciativa = objetoDaIniciativa(),
    e = entradaDoToken(t);
  if (!iniciativa || !iniciativa.dados || !iniciativa.dados.on || !e || MAPA.v2 === false) return null;
  return (iniciativa.dados.cid || 'x') + '|' + (+(iniciativa.dados.tt || {})[e.id] || 0);
}
function economiaDe(t) {
  const k = idDoTurnoAtual(t),
    e = ((t && t.dados) || {}).eco;
  return k && e && e.k === k ? e : { k };
}
function gravaEconomia(token, p) {
  const k = idDoTurnoAtual(token);
  if (!k || !podeMexerNoToken(token)) return;
  pvDaFichaEconomia(token, (token.dados || {}).eco, { ...economiaDe(token), ...p, k });
  return salvaDadosDoToken(token, { eco: { ...economiaDe(token), ...p, k } });
}
const economiaLigada = t => !!(t && regraLigada('eco') && iniciativaLigada() && idDoTurnoAtual(t));
const limiteDeAcoesLigado = () => regraLigada('eco') && configDoCombate().lim !== false;
/* lê na ficha quantos ataques a ação Atacar dá e de onde vêm os ataques de ação bônus */
function gastaAcao(gasto, token) {
  token = token || meuTokenNaCena();
  if (!gasto || !token || !idDoTurnoAtual(token)) return;
  const economia = economiaDe(token);
  if (gasto.tp === 'atkc') {
    gravaEconomia(token, { atq: Math.max(0, (+economia.atq || 0) - 1) });
    return;
  }
  if (gasto.tp === 'atk') {
    const i = infoDoToken(token);
    gravaEconomia(token, { ac: (+economia.ac || 0) + 1, atq: (i.f && !ehCpr(i.f) ? quantosAtaques(i.f) : i.mon ? ataquesDoMonstro(i.mon).n : 100) - 1 });
    return;
  }
  if (gasto.tp === 'ac') gravaEconomia(token, { ac: (+economia.ac || 0) + 1 });
  else if (gasto.tp === 'bo') gravaEconomia(token, { bo: 1, ...(gasto.q > 1 ? { atq: (+economia.atq || 0) + gasto.q - 1 } : {}) });
  else if (gasto.tp === 'usa') gravaEconomia(token, { mu: 1 });
  else if (gasto.tp === 're') gravaEconomia(token, { re: 1 });
}
/* regra de Recarga: eco.rcs = armas com Recarga já disparadas nesta ação */
function recargaPode(ficha, w, go) {
  const token = tokenDaFichaAberta();
  if (COMBATE.recJa) {
    COMBATE.recJa = false;
    return true;
  }
  if (!combateTravado() || !regraMarcada('rec') || !economiaLigada(token) || !ehAVezDoToken(token) || COMBATE.viaReac || !temRecarga(ficha, w)) return true;
  const economia = economiaDe(token);
  if (!((+economia.atq || 0) > 0) || (economia.rcs || []).filter(n => n === w.nome).length < Math.max(1, +w.q || 1)) return true;
  COMBATE.rec = { go, t: token.id };
  abreJanela(
    `<h3>🔫 ${esc(w.nome)} precisa recarregar</h3>` +
      `<p>Armas com Recarga disparam uma vez por ação. Você ainda tem ${+economia.atq} ataque(s) nesta ação para usar com` +
      ` outra arma.</p><div style="display:grid;gap:8px">` +
      (temAcaoSobrando(economia) ? '<button class="btn pri" data-a="recvai" data-v="nova">Usar outra ação para disparar</button>' : '') +
      (SESSAO.souMestre || !limiteDeAcoesLigado() ? '<button class="btn" data-a="recvai" data-v="livre">Disparar mesmo assim</button>' : '') +
      `<button class="btn ghost" data-a="fechamodal">Escolher outra arma</button></div>`
  );
  return false;
}
/* janela com o que ainda dá para fazer: ataque bônus, Surto de Ação, liberar */
function acaoUsadaHTML(tipo, souMestre, economia, inc, lim, sl, acao, bos, tit, txt, bt) {
  return (
    `<h3>⏳ ${esc(tit)}</h3><p>${txt}</p><div style="display:grid;gap:8px">` +
    (!inc ? bos.map((b, k) => bt('bo', '✦ ' + esc(b.n) + ' (' + b.q + ' ataque' + (b.q > 1 ? 's' : '') + ', ação bônus)', !k, k)).join('') : '') +
    (!inc && acao && !economia.bo && !bos.length
      ? bt('bo', tipo === 'atk' ? 'Atacar com a ação bônus (se uma habilidade permitir)' : 'Usar como ação bônus (se uma habilidade permitir)')
      : '') +
    (!inc && sl > 0 && acao ? bt('surto', '⚡ Surto de Ação (' + sl + ' restante' + (sl > 1 ? 's' : '') + ')') : '') +
    (!inc && acao && (souMestre || !lim) ? bt('acx', 'Dar uma ação extra (Acelerar, item…)') : '') +
    (souMestre || !lim
      ? bt('livre', souMestre ? '🔓 Liberar desta vez' : 'Fazer mesmo assim, sem gastar nada')
      : `<p class="mute" style="margin:0;font-size:13px">Tem uma ação extra por magia ou item? O mestre pode liberar no painel de combate.</p>`) +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
function motivoDoBloqueio(tipo, inc, acao) {
  return inc
    ? 'Nessa condição não dá para usar ações, ações bônus nem reações.'
    : acao
      ? tipo === 'atk'
        ? 'Todos os ataques da ação deste turno já foram feitos.'
        : 'A ação deste turno já foi gasta.'
      : tipo === 'bo'
        ? 'Só dá para usar uma ação bônus por turno.'
        : 'Ela volta no começo do próximo turno.';
}
/* por que a ação pedida não pode ser feita agora */
function tituloDoBloqueio(tipo, souMestre, inc, quem, acao) {
  return inc
    ? (souMestre ? quem + ' está ' : 'Você está ') + nomeDaCondicao(inc)
    : acao
      ? 'Ação já usada'
      : tipo === 'bo'
        ? 'Ação bônus já usada'
        : 'Reação já usada';
}
/* o que a ação pedida gasta da economia do turno; null se não sobrou */
function gastoPossivel(tipo, economia, temA, mm) {
  return tipo === 'atk'
    ? temA
      ? { tp: 'atkc' }
      : temAcaoSobrando(economia)
        ? { tp: 'atk' }
        : null
    : tipo === 'ac'
      ? mm && (+economia.ac || 0) > 0 && mm.usa && !economia.mu
        ? { tp: 'usa' }
        : mm && (+economia.ac || 0) > 0 && temA
          ? { tp: 'atkc' }
          : temAcaoSobrando(economia)
            ? { tp: tipo }
            : null
      : tipo === 'bo'
        ? economia.bo
          ? null
          : { tp: tipo }
        : economia.re
          ? null
          : { tp: tipo };
}
function pedeAcao(tipo, cb, o = {}) {
  const token = o.src || meuTokenNaCena();
  if (COMBATE.livre) {
    COMBATE.livre = false;
    cb(null);
    return;
  }
  if (!tipo || !economiaLigada(token)) {
    cb(null);
    return;
  }
  if (mesaEhCyberpunk(SESSAO)) {
    const e = economiaDe(token);
    if (temAcaoSobrando(e)) {
      cb({ tp: 'ac' });
      return;
    }
    if (SESSAO.souMestre || !limiteDeAcoesLigado()) {
      avisaNaMesa('⚠ ' + infoDoToken(token).nome + ' já usou a ação neste turno.');
      cb(null);
      return;
    }
    avisaNaMesa('⏳ Você já usou a ação deste turno. Em Cyberpunk cada turno tem 1 ação e 1 movimento.');
    return;
  }
  const souMestre = SESSAO.souMestre,
    economia = economiaDe(token),
    inc = motivoDeNaoAgir(token),
    info = infoDoToken(token),
    quem = info.nome,
    lim = limiteDeAcoesLigado(),
    meuT = token.membro === usuarioLogado.id,
    fora = souMestre && !ehAVezDoToken(token) && tipo !== 're';
  if (fora) tipo = 're'; /* mestre agindo fora da vez da criatura = reação */
  const temA = (+economia.atq || 0) > 0,
    mm = !token.membro && info.mon ? ataquesDoMonstro(info.mon) : null;
  const gasto = gastoPossivel(tipo, economia, temA, mm);
  if (gasto && !inc) {
    if (fora) avisaNaMesa('⚡ ' + quem + ' usou a reação.');
    cb(gasto);
    return;
  }
  if (!lim && souMestre) {
    avisaNaMesa(
      inc
        ? '⚠ ' + quem + ' está ' + nomeDaCondicao(inc) + ' e não poderia agir.'
        : '⚠ ' + quem + ' já usou ' + { atk: 'a ação', ac: 'a ação', bo: 'a ação bônus', re: 'a reação' }[tipo] + ' neste turno.'
    );
    cb(gasto);
    return;
  }
  const f = meuT ? minhaFicha() : info.f,
    c = f && calcula(f),
    su = meuT && f && recursosDaFicha(f, c).find(x => x.id === 'surto'),
    sl = su ? su.max - (+(f.res || {}).surto || 0) : 0,
    acao = tipo === 'atk' || tipo === 'ac',
    A_ = f ? ataquesPorAcao(f) : { bo: [] },
    bos = tipo === 'atk' && !economia.bo ? A_.bo : [];
  COMBATE.eco = { cb, tp: tipo, t: token.id, bos };
  const tit = tituloDoBloqueio(tipo, souMestre, inc, quem, acao);
  const txt = motivoDoBloqueio(tipo, inc, acao);
  const bt = (v, n, pri, k) =>
    `<button class="btn${pri ? ' pri' : ''}" data-a="ecoesc" data-v="${v}"${k !== undefined ? ` data-k="${k}"` : ''}` + ` style="width:100%">${n}</button>`;
  abreJanela(acaoUsadaHTML(tipo, souMestre, economia, inc, lim, sl, acao, bos, tit, txt, bt));
}
/* tempo de conjuração → tipo de ação */
const tipoDeAcaoDaMagia = d => {
  const t = String((d && d.t) || 'Ação');
  return /rea[çc]/i.test(t) ? 're' : /b[ôo]nus/i.test(t) ? 'bo' : /^\s*(1\s*)?a[çc][ãa]o/i.test(t) ? 'ac' : null;
};
/* deslocamento que vale agora */
function deslocamentoDe(token) {
  const info = infoDoToken(token),
    contas = token.membro ? fichaDoMembro(token.membro).c : null;
  let velocidade = 0;
  if (SESSAO && mesaEhCyberpunk(SESSAO)) {
    const L = info.cond || [];
    if (L.includes('morto')) return { v: 0, mot: 'Morto' };
    if (L.includes('agarrado')) return { v: 0, mot: 'Agarrado' };
    /* agarrado por alguém na mesa (90-cyberpunk/070): sem Movimento; é arrastado por quem agarra */
    const quemAgarra = [...MAPA.toks.values()].find(o => o.dados && o.dados.agarra === token.id);
    if (quemAgarra) return { v: 0, mot: 'Agarrado por ' + infoDoToken(quemAgarra).nome + ': sem Movimento' };
    if (L.includes('caido')) return { v: 0, mot: 'Caído: use Levantar' };
    const vc = montariaDe(token);
    if (vc && vc.dados && vc.dados.veic) return { v: (+vc.dados.mov || 20) * 2, mot: 'Dirigindo ' + infoDoToken(vc).nome + ' (MOV do veículo)' };
    const mv = contas && contas.at ? contas.at.mov : +(token.dados || {}).mov || 5;
    return { v: mv * 2, mot: contas && contas.ferido === 'mortal' ? 'Mortalmente ferido (−6 MOV)' : '' };
  }
  if (contas) velocidade = Math.max(+contas.desl || 0, +contas.voo || 0);
  else if (info.mon) velocidade = Math.max(0, ...(String(info.mon.desl || '').match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.')));
  if (!velocidade && +(token.dados || {}).desl) velocidade = +token.dados.desl;
  if (!velocidade) velocidade = 9;
  efeitosDoToken(token).forEach(e => {
    if (+e.vv) velocidade = Math.max(velocidade, +e.vv);
  });
  const L = info.cond,
    r14 = regraDe(token) === '2014',
    z = ['agarrado', 'contido', 'paralisado', 'petrificado', 'inconsciente', 'morto', ...(r14 ? ['atordoado'] : [])].find(k => L.includes(k));
  if (z) return { v: 0, mot: nomeDaCondicao(z) };
  if (surpresaDe(token)) return { v: 0, mot: 'Surpreso' };
  // dobrar o deslocamento duas vezes (Botas e Poção de Velocidade) não quadruplica: vale o maior que acelera e o maior que freia · bloco L
  let acelera = 1,
    freia = 1;
  for (const e of efeitosDoToken(token)) {
    if (e.vel0) return { v: 0, mot: e.n };
    if (+e.vel > 1) acelera = Math.max(acelera, +e.vel);
    else if (+e.vel > 0) freia = Math.min(freia, +e.vel);
    if (+e.vp) velocidade += +e.vp;
  }
  velocidade *= acelera * freia;
  const chocado = L.includes('chocado'); // SW5e: metade do deslocamento
  if (chocado) velocidade /= 2;
  const x = exaustaoDe(token);
  if (x) {
    if (r14) {
      if (x >= 5) return { v: 0, mot: 'Exausto ' + x };
      if (x >= 2) return { v: velocidade / 2, mot: 'Exausto ' + x };
    } else return { v: Math.max(0, velocidade - 1.5 * x), mot: 'Exausto ' + x };
  }
  return { v: velocidade, mot: chocado ? 'Chocado' : '' };
}
function vinculoVital(ids, p, k) {
  if (!SESSAO || !MAPA.toks) return;
  ids.forEach(id => {
    const token = MAPA.toks.get(id),
      F_ = token && token.membro && fichaDoMembro(token.membro);
    if (!F_ || !F_.f) return;
    const S = [...MAPA.toks.values()].find(t => t.dados && t.dados.corcelDe === F_.f.id && t.dados.corTipo);
    if (!S || p.alvos.includes(S.id) || (p.foi || []).includes(S.id) || quadradosEntre(S, token) > 1 || (+S.dados.hp || 0) >= (+S.dados.max || 0)) return;
    const v = Math.floor(((p.vs || {})[id] ?? p.v) * (k || 1));
    if (v > 0) {
      danoAplica(S.id, v, '', 'Vínculo Vital', true);
      avisaNaMesa('♞ Vínculo Vital: ' + nomeVisto(S) + ' recupera ' + v + ' PV junto com ' + nomeVisto(token) + '.');
    }
  });
}
