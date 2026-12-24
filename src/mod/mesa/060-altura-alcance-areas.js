/* ---- altura: conta em alcance, áreas e oportunidade; subir ou descer gasta movimento ---- */
function alturaMuda(token, v, ok) {
  const a0 = alturaDe(token),
    d = Math.abs(v - a0) * custoDoPasso(token);
  if (d < 0.01) return;
  if (economiaLigada(token) && ehAVezDoToken(token)) {
    const e = economiaDe(token),
      lim = limiteDeMovimento(token),
      ja = +e.mv || 0;
    if (limiteDeAcoesLigado() && ja + d > lim + 0.05) {
      avisaNaMesa('👣 Sem movimento: precisa de ' + textoEmMetros(d) + ' e restam ' + textoEmMetros(Math.max(0, lim - ja)) + '.');
      return;
    }
    const o = (token.dados || {}).alt;
    token.dados = { ...(token.dados || {}), alt: v };
    const L = quemTemOportunidade(token, token.x, token.y, token.x, token.y, a0);
    token.dados = { ...token.dados, alt: o };
    if (L.length && !ok && (!SESSAO.souMestre || token.membro === usuarioLogado.id)) {
      COMBATE.alt = { t: token.id, v };
      abreJanela(
        `<h3>⚡ Isso provoca ataque de oportunidade</h3><p>Você sai do alcance de <b>${L.map(E => esc(nomeVisto(E))).join(', ')}</b>.</p>` +
          `<div style="display:grid;gap:8px"><button class="btn pri" data-a="altok">Seguir mesmo assim</button><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    gravaEconomia(token, { mv: ja + d });
    numeroFlutuante(token.id, '👣 ' + textoEmMetros(ja + d) + ' de ' + textoEmMetros(lim), '#7dd3fc');
    if (L.length) avisaOportunidade(token, L);
  }
  salvaDadosDoToken(token, { alt: v || undefined });
  desenhaMapaTokens();
}
/* área no espaço: esfera mede em linha reta, o resto pela altura */
function alturaFora(A_, token) {
  const z = alturaDe(token),
    a = +A_.alt || 0,
    dz = Math.abs(z - a),
    m = +A_.m || 0;
  if (!dz || !m) return false;
  if (A_.f === 'circ') {
    const d = Math.max(0, (Math.hypot(token.x - A_.a.x, token.y - A_.a.y) / tamanhoDaCelula() - (+token.tam || 1) / 2) * (+gradeDoMapa().m || 1.5));
    return Math.hypot(d, dz) > m + 0.01;
  }
  return A_.f === 'cubo' ? z < a - 0.01 || z > a + m + 0.01 : dz > m + 0.01;
}
/* ---- escuridão e névoa: quem enxerga quem ---- */
const VISAO_NO_TEXTO = /(?:percep[çc][ãa]o [àa]s cegas|vis[ãa]o verdadeira)\s*(\d+(?:[.,]\d+)?)/gi,
  MAGIAS_QUE_TAPAM = /^(escurid[ãa]o|nuvem de n[ée]voa|n[ée]voa|fome de hadar|escurid[ãa]o enlouquecedora)/i;
function visaoEspecie(t) {
  const m = infoDoToken(t).mon,
    v = visaoDoInvisivel(t);
  let r = v && +v.r ? +v.r : 0;
  if (m) for (const x of String(m.sent || '').matchAll(VISAO_NO_TEXTO)) r = Math.max(r, +x[1].replace(',', '.'));
  return r;
}
function iluminado(token) {
  const celula = tamanhoDaCelula(),
    mp = celula / (+gradeDoMapa().m || 1.5),
    S = luzSegundos(andarDe(token)),
    ve = (x, y, r) =>
      Math.hypot(token.x - x, token.y - y) <= r * mp + celula * 0.1 && !S.some(s => segmentosCruzam([x, y], [token.x, token.y], [s[0], s[1]], [s[2], s[3]]));
  return (
    luzes(andarDe(token)).some(o => ve(+o.dados.x, +o.dados.y, (+o.dados.r || 6) + (+o.dados.r2 || 0))) ||
    [...MAPA.toks.values()].some(o => +(o.dados || {}).lz > 0 && andarDe(o) === andarDe(token) && (o.id === token.id || ve(o.x, o.y, +o.dados.lz)))
  );
}
/* '' = enxerga */
function motivoDeNaoVer(a, b) {
  try {
    if (!SESSAO || !regraLigada('luz') || !a || !b || a.id === b.id) return '';
    const d = metrosEntre(a, b);
    if (d <= visaoEspecie(a)) return '';
    const diabo =
      infoDoToken(a).f &&
      (infoDoToken(a).f.inv || []).some(x => /vis[ãa]o d[oe] diabo/i.test(((window.INV || {})[String(x).split('#')[0]] || {}).n || '')) &&
      d <= 36.01;
    for (const objeto of OBJETOS_DA_MESA.m.values()) {
      if (objeto.tipo !== 'area' || !objeto.dados || !objeto.dados.a || andarDoObjeto(objeto) !== andarDe(b)) continue;
      const n = String((objeto.dados.z && objeto.dados.z.n) || objeto.dados.n || '');
      if (!MAGIAS_QUE_TAPAM.test(n) || (diabo && /^escurid[ãa]o$/i.test(n))) continue;
      const G = geometriaDaArea(objeto.dados);
      if (areaContem(G, a.x, a.y) || areaContem(G, b.x, b.y)) return /^escurid/i.test(n) ? 'escuridão mágica' : 'névoa';
    }
    const c = configDaLuz();
    if (c.on && (c.amb || 'escuro') === 'escuro' && !diabo && d > visaoNoEscuro(a) + 0.01 && !iluminado(b)) return 'escuro';
  } catch (e) {}
  return '';
}
/* ---- agarrar, empurrar, ajudar e esconder ---- */
/* Ação Astuta e afins: usa a ação bônus se ela estiver livre */
function caRapida(t, v) {
  const f = infoDoToken(t).f;
  if (!f || ehCpr(f) || economiaDe(t).bo) return 'ac';
  return nivelNaClasse(f, 'ladino') >= 2 || (v !== 'esc' && f.sis !== '2014' && nivelNaClasse(f, 'monge') >= 2) ? 'bo' : 'ac';
}
const fichaDoMonstro = t => {
  const m = infoDoToken(t).mon;
  return m ? { ...monstroVazio(), ...m, at: { ...monstroVazio().at, ...(m.at || {}) } } : null;
};
const bonusDaDisputa = (t, k) => {
  const i = infoDoToken(t),
    h = fichaDoMonstro(t);
  return i.f ? calcula(i.f).sk[k] || 0 : h ? periciaDoMonstro(h, k) : 0;
};
function cdDaDisputa(t) {
  const f = infoDoToken(t).f,
    h = fichaDoMonstro(t);
  if (f) {
    const c = calcula(f);
    return 8 + c.pb + Math.max(c.m.for, f.sis !== '2014' && nivelNaClasse(f, 'monge') ? c.m.des : -9);
  }
  return h ? 8 + proficienciaDoDesafio(h.nd) + modificadorDoMonstro(h, 'for') : 10;
}
const disputaAt = token => {
  const i = infoDoToken(token),
    h = fichaDoMonstro(token),
    v = a => (i.f ? calcula(i.f).sv[a] : h ? salvaguardaDoMonstro(h, a) : +((token.dados || {}).sv || {})[a] || 0);
  return v('des') > v('for') ? 'des' : 'for';
};
const rolaDisputa = (token, k) => {
  const V = vantagemNoTeste(token, 'chk', k === 'atle' ? 'for' : k === 'acro' || k === 'furt' ? 'des' : 'sab'),
    m = juntaVantagem(V),
    a = sorteiaFace(20),
    x = m ? sorteiaFace(20) : a,
    n = m > 0 ? Math.max(a, x) : Math.min(a, x),
    b = bonusDaDisputa(token, k) + V.pen;
  return { t: n + b, tx: 'd20[' + n + '] ' + comSinal(b) + ' = ' + (n + b) };
};
const disputaMelhor = t => (bonusDaDisputa(t, 'acro') > bonusDaDisputa(t, 'atle') ? 'acro' : 'atle');
const inimigosPerto = token =>
  [...MAPA.toks.values()].filter(
    x =>
      opostos(x, token) &&
      metrosEntre(x, token) <= 1.51 &&
      planoDe(x) === planoDe(token) &&
      !condicoesDe(x).includes('morto') &&
      !(infoDoToken(x).pv && infoDoToken(x).pv[0] <= 0) &&
      (SESSAO.souMestre || (!x.oculto && tokenVisivel(x)))
  );
const quemEstaPresoPor = t => [...MAPA.toks.values()].filter(x => efeitosDoToken(x).some(e => e.n === 'Agarrar' && e.src === t.id));
function disputaHTML(token) {
  const L = inimigosPerto(token),
    P = quemEstaPresoPor(token),
    g = x => (+x.tam || 1) > Math.max(1, +token.tam || 1) + 1,
    al = L.find(x => MAPA.alvos.has(x.id)) || L.find(x => !g(x));
  COMBATE.ct = { t: token.id };
  return (
    `<h3>✊ Agarrar ou empurrar</h3>` +
    (P.length
      ? `<div class="cfgl" style="margin-bottom:10px">` +
        P.map(
          x =>
            `<button class="cfgi" data-a="ctlarga" data-v="${esc(x.id)}"><b>Soltar ${esc(nomeVisto(x))}</b><small>Você está agarrando. Soltar não gasta nada</small>` +
            `</button>`
        ).join('') +
        `</div>`
      : '') +
    (al
      ? `<p class="mute" style="font-size:14px;margin:0 0 10px">` +
        (regraDe(token) === '2014'
          ? 'Seu Atletismo contra o Atletismo ou a Acrobacia do alvo.'
          : 'O alvo faz salvaguarda de Força ou Destreza contra CD ' + cdDaDisputa(token) + '.') +
        ` Conta` +
        ` como um ataque.</p>` +
        (`<label for="ct-a">Em quem</label><select id="ct-a">` +
          L.map(
            x =>
              `<option value="${esc(x.id)}"${g(x) ? ' disabled' : ''}${x.id === al.id ? ' selected' : ''}>${esc(nomeVisto(x))}${g(x) ? ' (grande demais)' : ''}</option>`
          ).join('') +
          `</select>`) +
        `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn pri" data-a="ctfaz" data-v="aga">Agarrar: o deslocamento dele vira 0</button>` +
        (`<button class="btn" data-a="ctfaz" data-v="der">Derrubar: ele fica caído</button><button class="btn" data-a="ctfaz" data-v="emp">Empurrar` +
          ` 1,5 m para longe</button>`) +
        `</div>`
      : `<p>${L.length ? 'Quem está ao seu lado é grande demais para isso.' : 'Nenhum inimigo ao seu lado.'}</p>`) +
    `<div` +
    ` class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* quem controla o alvo move o token um quadrado para longe, se não houver parede */
function empurra(token, sid, mt) {
  const s = MAPA.toks.get(sid);
  if (!token || !s) return;
  // metros negativos puxam para perto de quem causou (Chicote de Espinhos), sem passar por cima dele
  const puxa = +mt < 0,
    dx = token.x - s.x,
    dy = token.y - s.y,
    m = Math.max(Math.abs(dx), Math.abs(dy)) || 1,
    passos0 = Math.max(1, Math.round(Math.abs(+mt || 1.5) / (+gradeDoMapa().m || 1.5))),
    passos = puxa ? Math.min(passos0, Math.round(m / tamanhoDaCelula()) - 1) : passos0,
    c = tamanhoDaCelula() * passos * (puxa ? -1 : 1);
  if (passos <= 0) return;
  const x = token.x + (Math.abs(dx) > m * 0.4 ? Math.sign(dx) * c : 0),
    y = token.y + (Math.abs(dy) > m * 0.4 ? Math.sign(dy) * c : 0);
  if (
    x < 0 ||
    y < 0 ||
    x > larguraDoMapa() ||
    y > alturaDoMapa() ||
    muros(andarDe(token)).some(
      o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && segmentosCruzam([token.x, token.y], [x, y], o.dados.pts[i - 1], p))
    )
  ) {
    avisaNaMesa('🧱 ' + esc(infoDoToken(token).nome) + ' não tem para onde ser empurrado.');
    return;
  }
  const x0 = token.x,
    y0 = token.y;
  token.x = x;
  token.y = y;
  gravaMovimento(token);
  zonaAndou(token, x0, y0);
  avisaNaMesa('✊ ' + esc(infoDoToken(token).nome) + (puxa ? ' foi puxado ' : ' foi empurrado ') + textoEmMetros(Math.abs(+mt || 1.5)) + '.');
}
function disputaResolve(token, a, v) {
  const N = { aga: 'Agarrar', der: 'Derrubar', emp: 'Empurrar' }[v],
    cd = cdDaDisputa(token),
    cond = v === 'aga' ? ['agarrado'] : v === 'der' ? ['caido'] : [],
    ef = v === 'aga' ? { src: token.id, livre: 1, esc: cd } : v === 'emp' ? { src: token.id, emp: 1 } : null;
  if (v !== 'emp' && imuneCondicao(a, cond[0])) {
    avisaNaMesa('🛡 ' + esc(nomeVisto(a)) + ' é imune a ' + nomeDaCondicao(cond[0]) + '.');
    return;
  }
  if (regraDe(token) !== '2014') {
    pedeSalvaguarda({ at: disputaAt(a), cd, nome: N, alvos: [a.id], cond, ef: ef || { src: token.id }, src: token.id });
    return;
  }
  const disputa = rolaDisputa(token, 'atle'),
    k = disputaMelhor(a),
    B_ = rolaDisputa(a, k),
    ok = disputa.t > B_.t,
    det =
      'Atletismo ' +
      disputa.tx +
      '<br>' +
      esc(nomeVisto(a)) +
      ': ' +
      (k === 'acro' ? 'Acrobacia' : 'Atletismo') +
      ' ' +
      B_.tx +
      '<br><b>' +
      (ok ? 'Conseguiu' : 'Não conseguiu') +
      '</b>';
  mostraRolagem({ label: infoDoToken(token).nome + ' · ' + N, total: disputa.t, det });
  publicaNaMesa({ label: infoDoToken(token).nome + ' · ' + N, total: disputa.t, det });
  if (ok) pedeCondicoes([a.id], cond, N, ef);
}
function disputaEscapa(token) {
  const e = efeitosDoToken(token).find(x => (x.cond || []).includes('agarrado')),
    s = e && MAPA.toks.get(e.src),
    k = disputaMelhor(token),
    disputa = rolaDisputa(token, k),
    v14 = regraDe(token) === '2014',
    B_ = v14 && s ? rolaDisputa(s, 'atle') : null,
    cd = B_ ? B_.t : (e && e.esc) || (s ? cdDaDisputa(s) : 0),
    ok = cd ? (v14 && B_ ? disputa.t > cd : disputa.t >= cd) : null;
  if (ok) {
    if (e) tiraEfeito(token.id, [e.id]);
    else salvaDadosDoToken(token, { cond: ((token.dados || {}).cond || []).filter(x => x !== 'agarrado') });
  }
  const O = {
    label: infoDoToken(token).nome + ' · Soltar-se',
    total: disputa.t,
    det:
      (k === 'acro' ? 'Acrobacia ' : 'Atletismo ') +
      disputa.tx +
      (cd
        ? (B_ ? ' contra ' + cd + ' de ' + esc(nomeVisto(s)) : ' contra CD ' + cd) + '<br><b>' + (ok ? 'Escapou' : 'Continua agarrado') + '</b>'
        : '<br>Compare com a CD de quem agarrou e tire a condição se passar.')
  };
  mostraRolagem(O);
  publicaNaMesa(O);
}
function usaAjuda(token, a) {
  pedeAcao(
    'ac',
    g => {
      gastaAcao(g, token);
      pedeCondicoes([a.id], [], 'Ajuda de ' + infoDoToken(token).nome, { src: token.id, ac: 1, uma: 1, n: 1, q: 'ini', anc: 'src' });
      const O = { label: infoDoToken(token).nome + ' · Ajudar', total: '🤝', det: 'O próximo ataque contra ' + esc(nomeVisto(a)) + ' tem vantagem.' };
      mostraRolagem(O);
      publicaNaMesa(O);
      desenhaIniciativa();
    },
    { src: token }
  );
}
function esconde(token) {
  const v14 = regraDe(token) === '2014',
    disputa = rolaDisputa(token, 'furt'),
    lista = [...MAPA.toks.values()].filter(x => opostos(x, token) && !incapacitadoPor(x) && estaDePe(x)),
    pas = x => {
      const f = infoDoToken(x).f;
      return f ? +calcula(f).pas || 10 : 10 + bonusDaDisputa(x, 'perc');
    },
    cd = v14 ? Math.max(0, ...lista.map(pas)) : 15,
    ok = v14 ? disputa.t >= cd : disputa.t >= 15;
  if (ok) poeEfeito(token, ['invisivel'], 'Escondido', { src: token.id, atk: 2, livre: 1 });
  const O = {
    label: infoDoToken(token).nome + ' · Esconder',
    total: disputa.t,
    det:
      'Furtividade ' +
      disputa.tx +
      '<br><b>' +
      (ok ? 'Escondido' : 'Não conseguiu') +
      '</b>' +
      (ok ? ': acaba quando atacar, conjurar ou for encontrado.' : v14 ? ': alguém percebeu.' : ': precisava de 15.')
  };
  mostraRolagem(O);
  publicaNaMesa({ ...O, det: ok ? 'Escondeu-se.' : 'Tentou se esconder.' });
}

/* ---- vantagem e desvantagem pelas condições ---- */
/* distância entre as bordas dos tokens; 1 = adjacentes */
const veInvisivel = (a, b) => {
  const v = visaoDoInvisivel(a);
  return !!v && (!+v.r || metrosEntre(a, b) <= +v.r + 0.01);
};
/* regra opcional: você e um aliado em lados ou cantos opostos do mesmo inimigo */
function flanco(a, b) {
  const r = (tamanhoDaCelula() * Math.max(1, +b.tam || 1)) / 2,
    lado = O => {
      const dx = O.x - a.x,
        dy = O.y - a.y,
        f = (d, p, c) => (Math.abs(d) < 1e-6 ? (Math.abs(p - c) < r ? [-9e9, 9e9] : null) : [(c - r - p) / d, (c + r - p) / d].sort((x, y) => x - y)),
        X = f(dx, a.x, b.x),
        Y = f(dy, a.y, b.y);
      if (!X || !Y) return false;
      const en = Math.max(X[0], Y[0]),
        sa = Math.min(X[1], Y[1]),
        q = 0.06;
      if (en > sa + q) return false;
      return (X[0] >= en - q && X[1] <= sa + q) || (Y[0] >= en - q && Y[1] <= sa + q);
    };
  return [...MAPA.toks.values()].some(
    token =>
      token.id !== a.id &&
      token.id !== b.id &&
      ladoDe(token) === ladoDe(a) &&
      opostos(token, b) &&
      planoDe(token) === planoDe(b) &&
      !incapacitadoPor(token) &&
      estaDePe(token) &&
      !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0) &&
      quadradosEntre(token, b) <= 1 &&
      lado(token)
  );
}
/* a ataca b (b pode faltar): {v:[motivos],d:[motivos],pen,crit} */
/* 1ª rodada do combate: true se t ainda não teve a vez (Assassinar) */
function naoAgiu(token) {
  if (!rodada1()) return false;
  const I = objetoDaIniciativa(),
    E_ = entradasDaIniciativa(),
    iv = E_.findIndex(e => e.id === I.dados.vez),
    it = E_.findIndex(e => entradaTemToken(e, token));
  return it < 0 || iv < 0 || it > iv;
}
/* amedrontado só atrapalha o ataque enquanto vê quem causou o medo (sem parede no meio, mesmo andar, invisível só se enxerga o invisível);
   sem saber a origem do medo, continua valendo */
function veFonteDoMedo(token) {
  const efeito = efeitosDoToken(token).find(e => (e.cond || []).includes('amedrontado') && e.src && e.src !== token.id);
  const fonte = efeito && MAPA.toks.get(efeito.src);
  if (!fonte) return true;
  if (andarDe(fonte) !== andarDe(token)) return false;
  if (condicoesDe(fonte).includes('invisivel') && !veInvisivel(token, fonte)) return false;
  return !cruzaMuro(token.x, token.y, fonte.x, fonte.y, andarDe(token));
}
/* Assassinar (2014): acerto contra quem está surpreso é crítico */
function criticoDoAssassino(f, alvo, surpreso = surpresaDe(alvo)) {
  return f.sis === '2014' && nivelNaClasse(f, 'ladino') >= 3 && /assassino$/.test(subclasseDe(f, 'ladino')) && surpreso;
}
function vantagemContraOAlvo(a, b, pt, o) {
  if (b) {
    const condicoes = condicoesDe(b),
      n = k => 'alvo ' + nomeDaCondicao(k);
    ['atordoado', 'cego', 'contido', 'paralisado', 'petrificado', 'inconsciente'].forEach(k => {
      if (condicoes.includes(k)) o.v.push(n(k));
    });
    const perto = pt ? true : a ? metrosEntre(a, b) <= 1.51 : null;
    if (condicoes.includes('caido') && perto !== null) perto ? o.v.push(n('caido')) : o.d.push(n('caido') + ' e longe');
    if (condicoes.includes('invisivel') && !(a && veInvisivel(a, b))) o.d.push(n('invisivel'));
    if (a) {
      const s1 = motivoDeNaoVer(a, b),
        s2 = motivoDeNaoVer(b, a);
      if (s1) o.d.push('não enxerga o alvo (' + s1 + ')');
      if (s2) o.v.push('alvo não enxerga você (' + s2 + ')');
    }
    if (
      idDoTurnoAtual(b) &&
      economiaDe(b).esq &&
      !incapacitadoPor(b) &&
      deslocamentoDe(b).v > 0 &&
      !(a && ((condicoesDe(a).includes('invisivel') && !veInvisivel(b, a)) || motivoDeNaoVer(b, a)))
    )
      o.d.push('alvo esquivando');
    efeitosDoToken(b).forEach(e => {
      if (+e.ac > 0) o.v.push(e.n);
      if (+e.ac < 0) o.d.push(e.n);
      if (e.vx && a && e.src === a.id) o.v.push(e.n);
    });
    if (perto && (condicoes.includes('paralisado') || condicoes.includes('inconsciente'))) o.crit = true;
  }
}
function vantagemDoAtacante(a, b, o) {
  if (a) {
    const condicoes = condicoesDe(a),
      r14 = regraDe(a) === '2014';
    ['caido', 'cego', 'contido', 'envenenado'].forEach(k => {
      if (condicoes.includes(k)) o.d.push(nomeDaCondicao(k));
    });
    if (condicoes.includes('amedrontado') && veFonteDoMedo(a)) o.d.push(nomeDaCondicao('amedrontado'));
    if (!r14 && b && condicoes.includes('agarrado')) {
      const q = efeitosDoToken(a).find(e => (e.cond || []).includes('agarrado') && e.src);
      if (q && q.src !== b.id) o.d.push('Agarrado por outro');
    }
    const x = exaustaoDe(a);
    if (x) {
      if (r14) {
        if (x >= 3) o.d.push('Exausto ' + x);
      } else o.pen -= 2 * x;
    }
    if (condicoes.includes('invisivel') && !(b && veInvisivel(b, a))) o.v.push('Invisível');
    efeitosDoToken(a).forEach(e => {
      if (+e.aa > 0) o.v.push(e.n);
      if (+e.aa < 0 || (e.due && b && e.src && b.id !== e.src) || (e.dsrc && b && b.id === e.src)) o.d.push(e.n);
    });
    if (b && infoDoToken(a).mon && /aberra|celest|elemental|fada|fe[ée]ric|corruptor|[íi]nfero|morto/i.test(infoDoToken(a).mon.tipoM || ''))
      efeitosDoToken(b).forEach(e => {
        if (e.pz) o.d.push(e.n);
      });
    if (b && condicoes.length >= 0 && infoDoToken(a).f && temTalento(infoDoToken(a).f, ['as_fascinio']) && condicoesDe(b).includes('enfeiticado'))
      o.v.push('Fascínio Traiçoeiro');
  }
}
function vantagemPorTracos(a, b, pt, o) {
  if (a) {
    const info = infoDoToken(a),
      t = info.f && tracosDe(info.f);
    if (t && t.fre && info.pv && info.pv[0] > 0 && info.pv[0] * 2 <= info.pv[1]) o.v.push('Frenesi Sangrento');
    if (b && info.f && nivelNaClasse(info.f, 'ladino') >= 3 && /assassino$/.test(subclasseDe(info.f, 'ladino'))) {
      if (naoAgiu(b)) o.v.push('Assassinar');
      // 2014: acerto contra quem está surpreso é crítico
      if (criticoDoAssassino(info.f, b)) o.crit = true;
    }
    // Agarrador (2024): vantagem contra quem você está agarrando
    if (
      b &&
      info.f &&
      info.f.sis !== '2014' &&
      temTalento(info.f, ['agarrador']) &&
      efeitosDoToken(b).some(e => (e.cond || []).includes('agarrado') && e.src === a.id)
    )
      o.v.push('Agarrador');
    if (b && totemDoLoboAjuda(a, b)) o.v.push('Totem do Lobo'); // 40-ficha/192
    if (totemDaAguiaProtege(b, pt)) o.d.push('Totem da Águia');
    if (sintoniaDoUrsoAtrapalha(a, b)) o.d.push('Sintonia do Urso');
  }
}
function vantagemNoAtaque(a, b, pt, alc) {
  const o = { v: [], d: [], pen: 0, crit: false, dd: [], db: [], cob: 0, av: '' };
  if (!SESSAO) return o;
  if (a)
    efeitosDoToken(a).forEach(e => {
      if (e.da) o.dd.push([e.da, e.n]);
    });
  if (b)
    efeitosDoToken(b).forEach(e => {
      if (e.dc) o.db.push([e.dc, e.n]);
    });
  vantagemPeloAlcance(o, a, b, alc, pt);
  if (!regraLigada('van')) return o;
  if (a && b && regraMarcada('flq') && quadradosEntre(a, b) <= 1 && !(alc && alc.t === 'dist') && flanco(a, b)) o.v.push('Flanqueando');
  vantagemPorTracos(a, b, pt, o);
  vantagemDoAtacante(a, b, o);
  vantagemContraOAlvo(a, b, pt, o);
  return o;
}
/* salvaguardas e testes da criatura t */
const efeitoVivo = e => !!((e.cond || []).length || e.per || e.rep || e.aa || e.ac || e.sm || e.livre || efeitoTemNumero(e));
function efeitoResta(e) {
  const p = [];
  if (e.rest != null)
    p.push(
      e.rest >= 10
        ? Math.ceil(e.rest / 10) + ' min'
        : e.rest > 1
          ? e.rest + ' rodadas'
          : (e.q === 'fim' ? 'até o fim' : 'até o começo') +
            ' do turno de ' +
            (nomeVisto(MAPA.toks.get(e.anc)) === '?' ? 'quem causou' : nomeVisto(MAPA.toks.get(e.anc)))
    );
  if (e.zn) p.push('enquanto estiver na área');
  if (e.conc) p.push('concentração');
  if (e.rep) p.push('salvaguarda de ' + NOME_DO_ATRIBUTO[e.rep.at] + ' encerra');
  return p.join(' · ') || 'até tirar';
}
function efeitoDetalhe(e) {
  const p = [];
  if ((e.cond || []).length) p.push(e.cond.map(nomeDaCondicao).join(', '));
  if (e.per)
    p.push(
      e.per.tp === 'temp'
        ? e.per.e + ' PV temporários no começo do turno'
        : (e.per.cura ? 'cura ' : '') + e.per.e + (e.per.tp ? ' ' + e.per.tp : '') + ' no ' + (e.per.q === 'ini' ? 'começo' : 'fim') + ' do turno'
    );
  if (e.ca) p.push('CA ' + comSinal(+e.ca));
  if (e.dk) p.push(e.dk + ' nos testes');
  if (e.da || e.ds) p.push((e.da || e.ds) + ' em ' + [e.da && 'ataques', e.ds && 'salvaguardas'].filter(Boolean).join(' e '));
  if (e.dc) p.push('quem ataca: ' + e.dc);
  if (e.bi) p.push('Inspiração de Bardo: soma ' + e.bi + ' a uma rolagem de d20');
  if (e.vx) p.push('vantagem no próximo ataque de ' + nomeVisto(MAPA.toks.get(e.src)));
  if (e.vel) p.push('deslocamento ×' + String(e.vel).replace('.', ','));
  if (e.vel0) p.push('deslocamento 0');
  if (e.sr) p.push('sem reações');
  if (e.scura) p.push('não recupera PV');
  if (e.due) p.push('desvantagem para atacar outros' + (e.src ? ' que não ' + nomeVisto(MAPA.toks.get(e.src)) : ''));
  if (e.san) p.push('quem atacar faz SAB' + (e.san > 1 ? ' CD ' + e.san : ''));
  if (e.vp) p.push('deslocamento ' + comSinal(+e.vp) + ' m');
  if (e.img) p.push(e.img + (e.img > 1 ? ' duplicatas' : ' duplicata'));
  if (e.ret) p.push('quem acertar de perto sofre ' + e.ret + (e.rtp ? ' de ' + e.rtp : ''));
  ['res', 'imu', 'vul'].forEach(k => {
    if (e[k]) {
      const T = tiposDe(e[k]);
      p.push(NOME_DA_DEFESA[k].toLowerCase() + ': ' + textoDosTiposDeDano({ t: T }));
    }
  });
  if (e.ac) p.push('ataques contra: ' + (e.ac > 0 ? 'vantagem' : 'desvantagem'));
  if (e.aa) p.push('ataques dele: ' + (e.aa > 0 ? 'vantagem' : 'desvantagem'));
  if (e.sm) p.push('salvaguardas: ' + (e.sm > 0 ? 'vantagem' : 'desvantagem'));
  if (e.dw) p.push('na primeira vez que cairia a 0 PV, fica com 1');
  if (e.cm) p.push(e.cm === 'arc' ? 'CA 13 + DES sem armadura' : 'CA mínima ' + e.cm);
  if (e.vv) p.push('voo ' + e.vv + ' m');
  if (e.pz) p.push('desvantagem para aberrações, celestiais, corruptores, elementais, fadas e mortos-vivos que o ataquem');
  if (e.tp) p.push('vantagem em testes e salvaguardas de ' + NOME_DO_ATRIBUTO[e.tp]);
  if (e.tps) p.push('vantagem em salvaguardas de ' + NOME_DO_ATRIBUTO[e.tps]);
  if (e.tn) p.push('desvantagem em testes e salvaguardas de ' + NOME_DO_ATRIBUTO[e.tn]);
  if (e.dm) p.push('dano dele: ' + String(e.dm).replace('-', '−'));
  if (e.hx) p.push('+' + e.hx + ' necrótico quando ' + (e.src ? nomeVisto(MAPA.toks.get(e.src)) : 'quem amaldiçoou') + ' acerta');
  if (e.dsrc) p.push('desvantagem para atacar ' + (e.src ? nomeVisto(MAPA.toks.get(e.src)) : 'quem amaldiçoou'));
  if (e.ic) p.push('imune a ' + nomeDaCondicao(e.ic));
  if (e.nt) p.push(e.nt);
  return p.join(' · ');
}
/* monta o efeito para um alvo, a partir do molde M */
function efeitoMonta(token, conds, de, M) {
  const e = { id: 'ef' + uid(), n: String(de || 'Efeito').slice(0, 60), cond: [...conds], src: M.src || null, ts: Date.now() };
  [
    'conc',
    'mag',
    'aa',
    'ac',
    'sm',
    'atk',
    'uma',
    'livre',
    'da',
    'ds',
    'dk',
    'dc',
    'ca',
    'vel',
    'vel0',
    'vp',
    'img',
    'ret',
    'rtp',
    'rtmp',
    'due',
    'san',
    'dw',
    'cm',
    'vv',
    'pz',
    'tp',
    'tps',
    'tn',
    'dm',
    'hx',
    'dsrc',
    'ic',
    'nt',
    'pp',
    'zn',
    'esc',
    'res',
    'imu',
    'vul',
    'vx',
    'sr',
    'scura',
    'bi',
    'gm',
    'pres'
  ].forEach(k => {
    if (M[k]) e[k] = M[k];
  });
  if (M.per) e.per = { ...M.per };
  if (M.rep) e.rep = { ...M.rep };
  if (M.n) {
    const anc = M.anc === 'src' && M.src && MAPA.toks.get(M.src) ? M.src : token.id,
      at = MAPA.toks.get(anc);
    e.anc = anc;
    e.q = M.q || 'ini';
    e.rest = M.n + (!M.ja && e.q === 'fim' && at && iniciativaLigada() && ehAVezDoToken(at) ? 1 : 0);
  }
  return e;
}
function efeitoDanoMuda(p) {
  if (!SESSAO || !regraLigada('efx') || p.efdm || !p.atq || !p.alvos || !p.alvos.length) return;
  p.efdm = 1;
  const q = p.atq[p.alvos[0]],
    token = q && q.s && MAPA.toks.get(q.s);
  if (!token) return;
  const P = () => (p.partes && p.partes.length ? p.partes : (p.partes = partesDoDano(p.expr, p.tipo))),
    nome = [];
  efeitosDoToken(token).forEach(e => {
    if (!e.dm) return;
    const me = String(e.dm).startsWith('-');
    if (/^ms/.test(p.fl || '') && e.dm !== '-1d8') return;
    let x = String(e.dm);
    if (me) {
      const r = rolaExpressao(x.slice(1));
      x = '-' + r.total;
    }
    const L = P();
    L[0] = [L[0][0] + (me ? x : '+' + x.replace(/^\+/, '')), L[0][1]];
    nome.push(e.n + ' ' + x.replace('-', '−'));
  });
  const hx = efeitosDoToken(MAPA.toks.get(p.alvos[0])).find(e => e.hx && e.src === token.id);
  if (hx && p.alvos.every(id => efeitosDoToken(MAPA.toks.get(id)).some(e => e.hx && e.src === token.id))) {
    P().push([hx.hx, 'necrótico']);
    nome.push(hx.n + ' +' + hx.hx);
  }
  if (nome.length) p.label += ' · ' + nome.join(' · ');
}
/* palavras de poder: quem controla o alvo confere os PV e aplica o efeito certo */
function resolvePericiaPassiva(token, de, M) {
  const info = infoDoToken(token),
    hp = info.pv ? info.pv[0] : null,
    r14 = M.pp.endsWith('14'),
    k = M.pp.replace('14', ''),
    B = { ...M };
  delete B.pp;
  const so = x => ({ src: M.src, ...x });
  if (hp == null) {
    avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' não tem PV marcados. Aplique à mão.');
    return null;
  }
  const mata = () => {
      avisaNaMesa('💀 ' + de + ': ' + esc(info.nome) + ' tinha ' + hp + ' PV e morre.');
      aplicaDanoDe(M.src, token.id, hp + (info.temp || 0) + (token.membro ? info.pv[1] : 0), '', de, false, true);
      return null;
    },
    nada = x => {
      avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' ' + x);
      return null;
    };
  if (k === 'atordoar') {
    if (hp <= 150) return { c: ['atordoado'], M: B };
    return r14 ? nada('tem PV demais. Sem efeito.') : { c: [], M: so({ vel0: 1, n: 1, q: 'ini', anc: 'src' }) };
  }
  if (k === 'matar') {
    if (hp <= 100) return mata();
    if (r14) return nada('tem PV demais. Sem efeito.');
    const r = rolaExpressao('12d12');
    avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' resiste à morte e sofre ' + r.total + ' psíquico.');
    aplicaDanoDe(M.src, token.id, r.total, 'psíquico', de, false, true);
    return null;
  }
  if (k === 'divina') {
    if (hp <= 20) return mata();
    const q = hp <= 30 ? [['atordoado', 'cego', 'surdo'], 600] : hp <= 40 ? [['cego', 'surdo'], 100] : hp <= 50 ? [['surdo'], 10] : null;
    return q ? { c: q[0], M: so({ n: q[1], q: 'ini', anc: 'alvo' }) } : nada('tem mais de 50 PV. Só seres de outros planos são expulsos.');
  }
  return { c: [], M: B };
}
/* Proteção contra a Morte e afins: a primeira queda a 0 PV vira 1 */
const imuneCondicao = (token, k) => {
  const m = infoDoToken(token).mon,
    f = infoDoToken(token).f;
  return (
    !!auraImune(token, k) ||
    !!(f && condicaoImunidadeFicha(f)[k]) ||
    efeitosDoToken(token).some(e => e.ic === k) ||
    !!(m && m.imuC && tiraAcentos(m.imuC).includes(tiraAcentos(nomeDaCondicao(k)).slice(0, -1)))
  );
};
/* aplica num token que eu controlo */
function poeEfeito(token, conds, de, M) {
  if (M && M.aux) {
    auxilioNoToken(token, +M.aux); // magia Auxílio (40-ficha/196)
    return [];
  }
  if (M && M.seg) {
    segue(token, +M.seg[0] || 0, +M.seg[1] || 0);
    return [];
  }
  if (M && M.emp) {
    empurra(token, M.src, M.mt);
    return [];
  }
  if (M && M.pp) {
    const r = resolvePericiaPassiva(token, de, M);
    if (!r) return [];
    conds = r.c;
    M = r.M;
  }
  const dados = token.dados || {},
    tem = dados.cond || [],
    imu = conds.filter(k => imuneCondicao(token, k)),
    add = conds.filter(k => !imu.includes(k));
  if (imu.length)
    avisaNaMesa(
      '🛡 ' +
        infoDoToken(token).nome +
        ' é imune a ' +
        imu.map(k => nomeDaCondicao(k) + (auraImune(token, k) ? ' (' + auraImune(token, k) + ')' : '')).join(', ') +
        '.'
    );
  const pat = { cond: [...new Set([...tem, ...add])] };
  if (add.includes('exausto') && !dados.exa) pat.exa = 1;
  if (M && regraLigada('efx')) {
    const e = efeitoMonta(token, add, de, M),
      util = e.rest != null || e.rep || e.per || e.conc || e.aa || e.ac || e.sm || e.livre || e.zn || efeitoTemNumero(e);
    if (util && efeitoVivo(e)) {
      const lista = efeitosDoToken(token).filter(x => !(x.n === e.n && x.src === e.src)),
        de_ = new Set(efeitosDoToken(token).flatMap(x => x.cond || []));
      e.pre = add.filter(k => tem.includes(k) && !de_.has(k));
      if (!e.pre.length) delete e.pre;
      pat.efs = [...lista, e];
    }
  }
  if (add.length || pat.efs) salvaDadosDoToken(token, pat);
  return add;
}
/* tira efeitos por id, junto com as condições que só eles davam */
function tiraPatamarDoEfeito(token, ids) {
  const L = efeitosDoToken(token),
    sai = L.filter(e => ids.includes(e.id)),
    fica = L.filter(e => !ids.includes(e.id));
  let c = [...((token.dados || {}).cond || [])];
  sai.forEach(e =>
    (e.cond || []).forEach(k => {
      if (!(e.pre || []).includes(k) && !fica.some(x => (x.cond || []).includes(k))) c = c.filter(z => z !== k);
    })
  );
  return { efs: fica.length ? fica : undefined, cond: c, ...(c.includes('exausto') ? {} : { exa: undefined }) };
}
function tiraEfeito(tid, ids) {
  const token = MAPA.toks.get(tid);
  if (!token) return;
  ids = [].concat(ids);
  if (!efeitosDoToken(token).some(e => ids.includes(e.id))) return;
  if (podeMexerNoToken(token)) salvaDadosDoToken(token, tiraPatamarDoEfeito(token, ids));
  else gravaObjeto({ id: 'cn' + uid(), tipo: 'cnd', dados: { tok: tid, mb: token.membro || null, add: [], rm: ids, de: meuApelido(), ts: Date.now() } });
}
/* o mestre adiantou o relógio (relmais): efeitos com duração em rodadas (10 por minuto) passam o tempo e os vencidos saem */
/* o que muda num token depois de `minutos`: { vencidos: ids, patch } (patch = null se nada muda) */
function efeitosDepoisDe(token, minutos) {
  const L = efeitosDoToken(token).filter(e => e.rest != null);
  if (!L.length) return { vencidos: [], patch: null };
  const vencidos = L.filter(e => +e.rest <= minutos * 10).map(e => e.id);
  const restantes = efeitosDoToken(token).map(e => (e.rest != null && !vencidos.includes(e.id) ? { ...e, rest: +e.rest - minutos * 10 } : e));
  return { vencidos, patch: vencidos.length ? tiraPatamarDoEfeito({ ...token, dados: { ...token.dados, efs: restantes } }, vencidos) : { efs: restantes } };
}
function efeitosPassamTempo(minutos) {
  if (!SESSAO || !(minutos > 0)) return 0;
  let tirados = 0;
  for (const token of MAPA.toks.values()) {
    const { vencidos, patch } = efeitosDepoisDe(token, minutos);
    if (!patch) continue;
    if (podeMexerNoToken(token)) salvaDadosDoToken(token, patch);
    else if (vencidos.length) tiraEfeito(token.id, vencidos);
    tirados += vencidos.length;
  }
  if (tirados) avisaNaMesa('⏳ O tempo passou: ' + tirados + ' efeito(s) acabaram.');
  return tirados;
}
/* Imagem Espelhada: 2024 rola 1d6 por duplicata (3+ desvia); 2014 rola 1d20 (6+, 8+ ou 11+ conforme sobram 3, 2 ou 1) e a duplicata tem CA 10 + DES */
function imagemDesvia(token, src, tot) {
  const e = efeitosDoToken(token).find(x => +x.img > 0);
  if (!e || (src && condicoesDe(src).includes('cego'))) return '';
  const q = +e.img,
    r14 = regraDe(token) === '2014';
  let des,
    some = true,
    texto;
  if (r14) {
    const d = sorteiaFace(20),
      al = q >= 3 ? 6 : q === 2 ? 8 : 11;
    texto = '1d20[' + d + '], precisava de ' + al + '+';
    des = d >= al;
    if (des) {
      const f = infoDoToken(token).f;
      some = tot >= 10 + (f ? calcula(f).m.des : 2);
    }
  } else {
    const D = Array.from({ length: q }, () => sorteiaFace(6));
    texto = q + 'd6[' + D.join(',') + ']';
    des = D.some(x => x >= 3);
  }
  if (!des) return '';
  if (some)
    setTimeout(() => {
      const n = q - 1;
      if (n > 0 && podeMexerNoToken(token)) salvaDadosDoToken(token, { efs: efeitosDoToken(token).map(x => (x.id === e.id ? { ...x, img: n } : x)) });
      else if (n <= 0) tiraEfeito(token.id, [e.id]);
      else
        gravaObjeto({
          id: 'cn' + uid(),
          tipo: 'cnd',
          dados: { tok: token.id, mb: token.membro || null, add: [], img: [e.id, n], de: meuApelido(), ts: Date.now() }
        });
    }, 0);
  return '<b style="color:#a78bfa">acertou uma duplicata</b> <small>(' + texto + (some ? ', some' : ', resiste') + ')</small>';
}
/* Armadura de Agathys, Escudo de Fogo: quem acerta corpo a corpo sofre o dano de volta */
function efeitoRevida(token, src, perto) {
  if (!src || !perto || src.id === token.id || !regraLigada('efx')) return;
  efeitosDoToken(token)
    .filter(e => e.ret)
    .forEach((e, i) => {
      if (e.rtmp) {
        const i_ = infoDoToken(token),
          tp = i_.f ? +(i_.f.pv || {}).temp || 0 : +(token.dados || {}).tmp || 0;
        if (i_.f && !tp) return;
      }
      setTimeout(
        () => {
          try {
            const rolagem = rolaExpressao(String(e.ret));
            avisaNaMesa(
              '🔥 ' +
                esc(e.n) +
                ': ' +
                esc(nomeVisto(src)) +
                ' sofre ' +
                rolagem.total +
                (e.rtp ? ' de ' + esc(e.rtp) : '') +
                ' por acertar ' +
                esc(nomeVisto(token)) +
                '.'
            );
            danoAplica(src.id, rolagem.total, e.rtp || '', e.n, false, true);
          } catch (x) {}
        },
        500 + i * 200
      );
    });
}
/* quem atacou perde Invisibilidade etc.; alvo perde “próximo ataque” */
