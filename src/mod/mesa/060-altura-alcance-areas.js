/* ---- altura: conta em alcance, áreas e oportunidade; subir ou descer gasta movimento ---- */
function alturaMuda(quem, quanto, ok) {
  const token = corpoDe(quem); // montado, quem sobe ou desce é a montaria
  const alturaAntes = alturaDe(token),
    distancia = Math.abs(quanto - alturaAntes) * custoDoPasso(token);
  if (distancia < 0.01) return;
  if (economiaLigada(token) && ehAVezDoToken(token)) {
    const e = economiaDe(token),
      lim = limiteDeMovimento(token),
      ja = +e.mv || 0;
    if (limiteDeAcoesLigado() && ja + distancia > lim + 0.05) {
      avisaNaMesa('👣 Sem movimento: precisa de ' + textoEmMetros(distancia) + ' e restam ' + textoEmMetros(Math.max(0, lim - ja)) + '.');
      return;
    }
    const o = (token.dados || {}).alt;
    token.dados = { ...(token.dados || {}), alt: quanto };
    const ameacas = quemTemOportunidade(token, token.x, token.y, token.x, token.y, alturaAntes);
    token.dados = { ...token.dados, alt: o };
    if (ameacas.length && !ok && (!SESSAO.souMestre || token.membro === usuarioLogado.id)) {
      COMBATE.alt = { t: token.id, v: quanto };
      abreJanela(
        `<h3>⚡ Isso provoca ataque de oportunidade</h3>` +
          `<p>Você sai do alcance de <b>${ameacas.map(E => esc(nomeVisto(E))).join(', ')}</b>.</p><div style="display:grid;gap:8px">` +
          `<button class="btn pri" data-a="altok">Seguir mesmo assim</button>` +
          `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
      );
      return;
    }
    gravaEconomia(token, { mv: ja + distancia });
    numeroFlutuante(token.id, '👣 ' + textoEmMetros(ja + distancia) + ' de ' + textoEmMetros(lim), '#7dd3fc');
    if (ameacas.length) avisaOportunidade(token, ameacas);
  }
  salvaDadosDoToken(token, { alt: quanto || undefined });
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
const VISAO_NO_TEXTO = /(?:percep[çc][ãa]o [àa]s cegas|vis[ãa]o verdadeira)\s*(\d+(?:[.,]\d+)?)/gi;
const MAGIAS_QUE_TAPAM =
  /^(nuvem de insetos|muralha de areia|escurid[ãa]o|nuvem de n[ée]voa|n[ée]voa|fome de hadar|escurid[ãa]o enlouquecedora|chuva [áa]cida|bast[ãa]o de fuma[çc]a|bomba fumegante)/i;
function visaoEspecie(t) {
  const m = infoDoToken(t).mon,
    v = visaoDoInvisivel(t);
  let r = v && +v.r ? +v.r : 0;
  if (m) for (const x of String(m.sent || '').matchAll(VISAO_NO_TEXTO)) r = Math.max(r, +x[1].replace(',', '.'));
  efeitosDoToken(t).forEach(e => (r = Math.max(r, +e.vi || 0))); // Visão da Força (SW5e)
  return Math.max(r, sentidosDoToken(t).ve); // espécie, estilo de luta e habilidades (225)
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
function motivoDeNaoVer(quemOlha, alvo) {
  try {
    if (!SESSAO || !regraLigada('luz') || !quemOlha || !alvo || quemOlha.id === alvo.id) return '';
    const distancia = metrosEntre(quemOlha, alvo);
    if (distancia <= visaoEspecie(quemOlha)) return '';
    // Visão do Diabo: da invocação ou de um item (sentidosDoToken, mod/mesa/225)
    const diabo =
      distancia <= sentidosDoToken(quemOlha).diabo + 0.01 ||
      (!!infoDoToken(quemOlha).f &&
        (infoDoToken(quemOlha).f.inv || []).some(x => /vis[ãa]o d[oe] diabo/i.test(((window.INV || {})[String(x).split('#')[0]] || {}).n || '')) &&
        distancia <= 36.01);
    for (const objeto of OBJETOS_DA_MESA.m.values()) {
      if (objeto.tipo !== 'area' || !objeto.dados || !objeto.dados.a || andarDoObjeto(objeto) !== andarDe(alvo)) continue;
      const n = String((objeto.dados.z && objeto.dados.z.n) || objeto.dados.n || '');
      if (!MAGIAS_QUE_TAPAM.test(n) || (diabo && /^escurid[ãa]o$/i.test(n))) continue;
      const G = geometriaDaArea(objeto.dados);
      if (areaContem(G, quemOlha.x, quemOlha.y) || areaContem(G, alvo.x, alvo.y)) return /^escurid/i.test(n) ? 'escuridão mágica' : 'névoa';
    }
    const c = configDaLuz();
    if (c.on && (c.amb || 'escuro') === 'escuro' && !diabo && distancia > visaoNoEscuro(quemOlha) + 0.01 && !iluminado(alvo)) return 'escuro';
  } catch (e) {}
  return '';
}
/* ---- agarrar, empurrar, ajudar e esconder ---- */
/* Ação Astuta e afins: usa a ação bônus se ela estiver livre */
function caRapida(t, v) {
  const f = infoDoToken(t).f;
  if (!f || ehCpr(f) || economiaDe(t).bo) return 'ac';
  if (nivelNaClasse(f, 'patrulheiro') >= 3 && patrulheiroRapido(f, t, v)) return 'bo'; // mod/ficha/241
  if (v === 'dash' && totemEmFuria(f, 'aguia')) return 'bo'; // Totêmico de 2014 (40-ficha/192)
  if (v === 'dash' && avatarDaVelocidadePerto(t)) return 'bo'; // mod/ficha/258
  return nivelNaClasse(f, 'ladino') >= 2 || (v !== 'esc' && f.sis !== '2014' && nivelNaClasse(f, 'monge') >= 2) ? 'bo' : 'ac';
}
const fichaDoMonstro = t => {
  const m = infoDoToken(t).mon;
  return m ? { ...monstroVazio(), ...m, at: { ...monstroVazio().at, ...(m.at || {}) } } : null;
};
const bonusDaDisputa = (t, k) => {
  const i = infoDoToken(t),
    h = fichaDoMonstro(t);
  return (i.f ? calcula(i.f).sk[k] || 0 : h ? periciaDoMonstro(h, k) : 0) + bonusNaPericia(t, k);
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
  const V = vantagemNoTeste(token, 'chk', k === 'atle' ? 'for' : k === 'acro' || k === 'furt' ? 'des' : 'sab', k),
    m = juntaVantagem(V),
    a = sorteiaFace(20),
    x = m ? sorteiaFace(20) : a,
    n = m > 0 ? Math.max(a, x) : Math.min(a, x),
    ficha = infoDoToken(token).f,
    dados = rolaDadosExtras(ficha ? dadosNaPericia(ficha, k) : []), // Marca da Passagem e parecidos (40-ficha/218)
    b = bonusDaDisputa(token, k) + V.pen + dados.v;
  return {
    t: n + b,
    tx: 'd20[' + n + '] ' + comSinal(b - dados.v) + (dados.txt ? ' ' + dados.txt : '') + ' = ' + (n + b),
    nat: n,
    outro: m ? (n === a ? x : a) : null,
    modo: m,
    b
  };
};
/* a disputa que o meu personagem perdeu pode ser refeita com a Inspiração (130); passou: diz se um total dá certo */
async function disputaComInspiracao(token, disputa, passou, titulo) {
  const ficha = token.membro === usuarioLogado.id && minhaFicha();
  if (!ficha || passou(disputa.t)) return disputa;
  const chance = await inspiracaoNaFalha(ficha, disputa, `${titulo}: <b>${disputa.t}</b> não foi o bastante.`);
  if (!chance) return disputa;
  const total = chance.nat + disputa.b;
  return { ...disputa, nat: chance.nat, t: total, tx: `${disputa.tx} · Inspiração d20[${chance.novo}] = ${total}` };
}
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
  const inimigos = inimigosPerto(token),
    P = quemEstaPresoPor(token),
    grandeDemais = x => (+x.tam || 1) > Math.max(1, +token.tam || 1) + 1,
    al = inimigos.find(x => MAPA.alvos.has(x.id)) || inimigos.find(x => !grandeDemais(x));
  COMBATE.ct = { t: token.id };
  return (
    `<h3>✊ Agarrar ou empurrar</h3>` +
    (P.length
      ? `<div class="cfgl" style="margin-bottom:10px">` +
        P.map(
          x =>
            `<button class="cfgi" data-a="ctlarga" data-v="${esc(x.id)}"><b>Soltar ${esc(nomeVisto(x))}</b>` +
            `<small>Você está agarrando. Soltar não gasta nada</small></button>`
        ).join('') +
        `</div>`
      : '') +
    (al
      ? `<p class="mute" style="font-size:14px;margin:0 0 10px">` +
        (regraDe(token) === '2014'
          ? 'Seu Atletismo contra o Atletismo ou a Acrobacia do alvo.'
          : 'O alvo faz salvaguarda de Força ou Destreza contra CD ' + cdDaDisputa(token) + '.') +
        ` Conta como um ataque.</p><label for="ct-a">Em quem</label><select id="ct-a">` +
        inimigos
          .map(
            x =>
              `<option value="${esc(x.id)}"${grandeDemais(x) ? ' disabled' : ''}${x.id === al.id ? ' selected' : ''}` +
              `>${esc(nomeVisto(x))}${grandeDemais(x) ? ' (grande demais)' : ''}</option>`
          )
          .join('') +
        `</select><div style="display:grid;gap:8px;margin-top:12px">` +
        `<button class="btn pri" data-a="ctfaz" data-v="aga">Agarrar: o deslocamento dele vira 0</button>` +
        `<button class="btn" data-a="ctfaz" data-v="der">Derrubar: ele fica caído</button>` +
        `<button class="btn" data-a="ctfaz" data-v="emp">Empurrar 1,5 m para longe</button></div>`
      : `<p>${inimigos.length ? 'Quem está ao seu lado é grande demais para isso.' : 'Nenhum inimigo ao seu lado.'}</p>`) +
    `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
function caminhoLivreDoEmpurrao(token, x, y) {
  if (x < 0 || y < 0 || x > larguraDoMapa() || y > alturaDoMapa()) return false;
  return !muros(andarDe(token)).some(
    o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && segmentosCruzam([token.x, token.y], [x, y], o.dados.pts[i - 1], p))
  );
}
/* quem controla o alvo move o token para longe (mt metros), até onde não houver parede */
function empurra(token, sid, mt) {
  const s = MAPA.toks.get(sid);
  if (!token || !s) return;
  if (!podeMexerNoToken(token)) {
    // o banco só deixa o dono (ou o mestre) mover: pede a quem controla o alvo
    pedeCondicoes([token.id], [], 'Empurrão', { src: sid, emp: 1, mt: +mt || 1.5 });
    return;
  }
  // metros negativos puxam para perto de quem causou (Chicote de Espinhos), sem passar por cima dele
  const puxa = +mt < 0,
    dx = token.x - s.x,
    dy = token.y - s.y,
    m = Math.max(Math.abs(dx), Math.abs(dy)) || 1,
    metrosPorQuadrado = +gradeDoMapa().m || 1.5,
    pedidos = Math.max(1, Math.round(Math.abs(+mt || 1.5) / metrosPorQuadrado)),
    passos = puxa ? Math.min(pedidos, Math.round(m / tamanhoDaCelula()) - 1) : pedidos;
  if (passos <= 0) return;
  // cada eixo só anda se o empurrão for de fato naquela direção (reto ou na diagonal)
  const lado = d => (Math.abs(d) > m * 0.4 ? Math.sign(d) * (puxa ? -1 : 1) : 0);
  const destino = quadrados => [token.x + lado(dx) * tamanhoDaCelula() * quadrados, token.y + lado(dy) * tamanhoDaCelula() * quadrados];
  // com parede ou borda no caminho, vai até onde dá
  let andados = passos;
  while (andados && !caminhoLivreDoEmpurrao(token, ...destino(andados))) andados--;
  if (!andados) {
    avisaNaMesa('🧱 ' + esc(infoDoToken(token).nome) + ' não tem para onde ser empurrado.');
    return;
  }
  const [x, y] = destino(andados);
  const x0 = token.x,
    y0 = token.y;
  token.x = x;
  token.y = y;
  gravaMovimento(token);
  zonaAndou(token, x0, y0);
  avisaNaMesa('✊ ' + esc(infoDoToken(token).nome) + (puxa ? ' foi puxado ' : ' foi empurrado ') + textoEmMetros(andados * metrosPorQuadrado) + '.');
}
async function disputaResolve(token, alvo, v) {
  const nome = { aga: 'Agarrar', der: 'Derrubar', emp: 'Empurrar' }[v],
    cd = cdDaDisputa(token),
    cond = v === 'aga' ? ['agarrado'] : v === 'der' ? ['caido'] : [],
    ef = v === 'aga' ? { src: token.id, livre: 1, esc: cd } : v === 'emp' ? { src: token.id, emp: 1 } : null;
  if (v !== 'emp' && imuneCondicao(alvo, cond[0])) {
    avisaNaMesa('🛡 ' + esc(nomeVisto(alvo)) + ' é imune a ' + nomeDaCondicao(cond[0]) + '.');
    return;
  }
  if (regraDe(token) !== '2014') {
    pedeSalvaguarda({ at: disputaAt(alvo), cd, nome: nome, alvos: [alvo.id], cond, ef: ef || { src: token.id }, src: token.id });
    return;
  }
  const k = disputaMelhor(alvo),
    B_ = rolaDisputa(alvo, k),
    disputa = await disputaComInspiracao(token, rolaDisputa(token, 'atle'), total => total > B_.t, nome),
    ok = disputa.t > B_.t,
    det =
      `Atletismo ${disputa.tx}<br>${esc(nomeVisto(alvo))}: ${k === 'acro' ? 'Acrobacia' : 'Atletismo'} ${B_.tx}<br>` +
      `<b>${ok ? 'Conseguiu' : 'Não conseguiu'}</b>`;
  mostraRolagem({ label: infoDoToken(token).nome + ' · ' + nome, total: disputa.t, det });
  publicaNaMesa({ label: infoDoToken(token).nome + ' · ' + nome, total: disputa.t, det });
  if (ok) pedeCondicoes([alvo.id], cond, nome, ef);
}
async function disputaEscapa(token) {
  const e = efeitosDoToken(token).find(x => (x.cond || []).includes('agarrado')),
    fonte = e && MAPA.toks.get(e.src),
    pericia = disputaMelhor(token),
    v14 = regraDe(token) === '2014',
    contraria = v14 && fonte ? rolaDisputa(fonte, 'atle') : null,
    cd = contraria ? contraria.t : (e && e.esc) || (fonte ? cdDaDisputa(fonte) : 0),
    passou = total => !cd || (contraria ? total > cd : total >= cd),
    disputa = await disputaComInspiracao(token, rolaDisputa(token, pericia), passou, 'Soltar-se'),
    ok = cd ? passou(disputa.t) : null;
  if (ok) {
    if (e) tiraEfeito(token.id, [e.id]);
    else salvaDadosDoToken(token, { cond: ((token.dados || {}).cond || []).filter(x => x !== 'agarrado') });
  }
  const O = {
    label: infoDoToken(token).nome + ' · Soltar-se',
    total: disputa.t,
    det:
      (pericia === 'acro' ? 'Acrobacia ' : 'Atletismo ') +
      disputa.tx +
      (cd
        ? (contraria ? ' contra ' + cd + ' de ' + esc(nomeVisto(fonte)) : ' contra CD ' + cd) + `<br><b>${ok ? 'Escapou' : 'Continua agarrado'}</b>`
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
async function esconde(token) {
  const v14 = regraDe(token) === '2014',
    lista = [...MAPA.toks.values()].filter(x => opostos(x, token) && !incapacitadoPor(x) && estaDePe(x)),
    pas = x => {
      const f = infoDoToken(x).f;
      const bonus = f ? (+calcula(f).pas || 10) + bonusNaPericia(x, 'perc') : 10 + bonusDaDisputa(x, 'perc');
      // vantagem e desvantagem valem 5 na Percepção passiva
      return bonus + 5 * juntaVantagem(vantagemNoTeste(x, 'chk', 'sab', 'perc'));
    },
    cd = v14 ? Math.max(0, ...lista.map(pas)) : 15,
    disputa = await disputaComInspiracao(token, rolaDisputa(token, 'furt'), total => total >= cd, 'Esconder'),
    ok = disputa.t >= cd;
  if (ok) poeEfeito(token, ['invisivel'], 'Escondido', { src: token.id, atk: 2, livre: 1 });
  const O = {
    label: infoDoToken(token).nome + ' · Esconder',
    total: disputa.t,
    det:
      `Furtividade ${disputa.tx}<br><b>${ok ? 'Escondido' : 'Não conseguiu'}</b>` +
      (ok ? ': acaba quando atacar, conjurar ou for encontrado.' : v14 ? ': alguém percebeu.' : ': precisava de 15.')
  };
  mostraRolagem(O);
  publicaNaMesa({ ...O, det: ok ? 'Escondeu-se.' : 'Tentou se esconder.' });
}

/* ---- vantagem e desvantagem pelas condições ---- */
/* distância entre as bordas dos tokens; 1 = adjacentes */
const veInvisivel = (a, b) => {
  // 2014: esconder-se não é ficar invisível, então enxergar o invisível não acha quem está escondido (em 2024, acha)
  if (estaEscondido(b) && regraDe(a) === '2014') return false;
  const v = visaoDoInvisivel(a);
  if (v && (!+v.r || metrosEntre(a, b) <= +v.r + 0.01)) return true;
  if (efeitosDoToken(a).some(e => e.vo)) return true;
  if (metrosEntre(a, b) <= sentidosDoToken(a).vinv + 0.01) return true; // item que vê o invisível (Manto dos Olhos)
  return metrosEntre(a, b) <= visaoEspecie(a) + 0.01 && cobertura(a, b) !== 9; // percepção às cegas não passa de parede
};
/* regra opcional: você e um aliado em lados ou cantos opostos do mesmo inimigo */
function flanco(atacante, alvo) {
  const r = (tamanhoDaCelula() * Math.max(1, +corpoDe(alvo).tam || 1)) / 2, // montado, vale o espaço da montaria
    lado = O => {
      const dx = O.x - atacante.x,
        dy = O.y - atacante.y,
        f = (d, p, c) => (Math.abs(d) < 1e-6 ? (Math.abs(p - c) < r ? [-9e9, 9e9] : null) : [(c - r - p) / d, (c + r - p) / d].sort((x, y) => x - y)),
        X = f(dx, atacante.x, alvo.x),
        Y = f(dy, atacante.y, alvo.y);
      if (!X || !Y) return false;
      const en = Math.max(X[0], Y[0]),
        sa = Math.min(X[1], Y[1]),
        q = 0.06;
      if (en > sa + q) return false;
      return (X[0] >= en - q && X[1] <= sa + q) || (Y[0] >= en - q && Y[1] <= sa + q);
    };
  return [...MAPA.toks.values()].some(
    token =>
      token.id !== atacante.id &&
      token.id !== alvo.id &&
      ladoDe(token) === ladoDe(atacante) &&
      opostos(token, alvo) &&
      planoDe(token) === planoDe(alvo) &&
      !incapacitadoPor(token) &&
      estaDePe(token) &&
      !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0) &&
      quadradosEntre(token, alvo) <= 1 &&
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
function vantagemContraOAlvo(atacante, alvo, pt, conta) {
  if (alvo) {
    const condicoes = condicoesDe(alvo),
      n = k => 'alvo ' + nomeDaCondicao(k);
    ['atordoado', 'cego', 'contido', 'paralisado', 'petrificado', 'inconsciente'].forEach(k => {
      if (condicoes.includes(k)) conta.v.push(n(k));
    });
    const perto = pt ? true : atacante ? metrosEntre(atacante, alvo) <= 1.51 : null;
    if (condicoes.includes('caido') && perto !== null) perto ? conta.v.push(n('caido')) : conta.d.push(n('caido') + ' e longe');
    const semVer = !!atacante && atacaSemVer(atacante, alvo); // Sentidos Selvagens, Ponta Mental (225)
    if (condicoes.includes('invisivel') && !semVer && !(atacante && veInvisivel(atacante, alvo))) conta.d.push(n('invisivel'));
    if (atacante) {
      const s1 = motivoDeNaoVer(atacante, alvo),
        s2 = motivoDeNaoVer(alvo, atacante);
      if (s1 && !semVer) conta.d.push('não enxerga o alvo (' + s1 + ')');
      if (s2) conta.v.push('alvo não enxerga você (' + s2 + ')');
    }
    if (
      idDoTurnoAtual(alvo) &&
      economiaDe(alvo).esq &&
      !incapacitadoPor(alvo) &&
      deslocamentoDe(alvo).v > 0 &&
      !(atacante && ((condicoesDe(atacante).includes('invisivel') && !veInvisivel(alvo, atacante)) || motivoDeNaoVer(alvo, atacante)))
    )
      conta.d.push('alvo esquivando');
    efeitosDoToken(alvo).forEach(e => {
      if (+e.ac > 0) conta.v.push(e.n);
      if (+e.ac < 0) conta.d.push(e.n);
      if (e.vx && atacante && e.src === atacante.id) conta.v.push(e.n);
    });
    if (perto && (condicoes.includes('paralisado') || condicoes.includes('inconsciente'))) conta.crit = true;
  }
}
function vantagemDoAtacante(atacante, alvo, conta, mag) {
  if (atacante) {
    const condicoes = condicoesDe(atacante),
      r14 = regraDe(atacante) === '2014';
    ['caido', 'cego', 'contido', 'envenenado'].forEach(k => {
      if (condicoes.includes(k)) conta.d.push(nomeDaCondicao(k));
    });
    if (condicoes.includes('amedrontado') && veFonteDoMedo(atacante)) conta.d.push(nomeDaCondicao('amedrontado'));
    if (!r14 && alvo && condicoes.includes('agarrado')) {
      const q = efeitosDoToken(atacante).find(e => (e.cond || []).includes('agarrado') && e.src);
      if (q && q.src !== alvo.id) conta.d.push('Agarrado por outro');
    }
    const x = exaustaoDe(atacante);
    if (x) {
      if (r14) {
        if (x >= 3) conta.d.push('Exausto ' + x);
      } else conta.pen -= 2 * x;
    }
    if (condicoes.includes('invisivel') && !(alvo && (veInvisivel(alvo, atacante) || estaMarcadoPor(alvo, atacante)))) conta.v.push('Invisível');
    efeitosDoToken(atacante).forEach(e => {
      if (+e.aa > 0 && !(e.sarma && mag)) conta.v.push(e.n); // sarma: só com arma (Avatar Espiritual)
      if (+e.aa < 0 || (e.due && alvo && e.src && alvo.id !== e.src) || (e.dsrc && alvo && alvo.id === e.src)) conta.d.push(e.n);
    });
    if (alvo && infoDoToken(atacante).mon && /aberra|celest|elemental|fada|fe[ée]ric|corruptor|[íi]nfero|morto/i.test(infoDoToken(atacante).mon.tipoM || ''))
      efeitosDoToken(alvo).forEach(e => {
        if (e.pz) conta.d.push(e.n);
      });
    if (
      alvo &&
      condicoes.length >= 0 &&
      infoDoToken(atacante).f &&
      temTalento(infoDoToken(atacante).f, ['as_fascinio']) &&
      condicoesDe(alvo).includes('enfeiticado')
    )
      conta.v.push('Fascínio Traiçoeiro');
  }
}
function vantagemPorTracos(atacante, alvo, pt, conta) {
  if (atacante) {
    const info = infoDoToken(atacante),
      t = info.f && tracosDe(info.f);
    if (t && t.fre && info.pv && info.pv[0] > 0 && info.pv[0] * 2 <= info.pv[1]) conta.v.push('Frenesi Sangrento');
    if (alvo && info.f && nivelNaClasse(info.f, 'ladino') >= 3 && /assassino$/.test(subclasseDe(info.f, 'ladino'))) {
      if (naoAgiu(alvo)) conta.v.push('Assassinar');
      // 2014: acerto contra quem está surpreso é crítico
      if (criticoDoAssassino(info.f, alvo)) conta.crit = true;
    }
    // Agarrador (2014 e 2024): vantagem contra quem você está agarrando
    if (
      alvo &&
      info.f &&
      temTalento(info.f, ['agarrador', 'agarrador14']) &&
      efeitosDoToken(alvo).some(e => (e.cond || []).includes('agarrado') && e.src === atacante.id)
    )
      conta.v.push('Agarrador');
    if (alvo && totemDoLoboAjuda(atacante, alvo)) conta.v.push('Totem do Lobo'); // 40-ficha/192
    if (totemDaAguiaProtege(alvo, pt)) conta.d.push('Totem da Águia');
    if (escaparDaHorda(alvo, pt)) conta.d.push('Escapar da Horda'); // 40-ficha/198
    if (sintoniaDoUrsoAtrapalha(atacante, alvo)) conta.d.push('Sintonia do Urso');
  }
}
function vantagemNoAtaque(atacante, alvo, pt, alc) {
  const conta = { v: [], d: [], pen: 0, crit: false, dd: [], db: [], cob: 0, av: '' };
  if (!SESSAO) return conta;
  if (atacante)
    efeitosDoToken(atacante).forEach(e => {
      if (e.da) conta.dd.push([e.da, e.n]);
    });
  if (alvo)
    efeitosDoToken(alvo).forEach(e => {
      if (e.dc) conta.db.push([e.dc, e.n]);
      if (e.dcs && atacante && e.src === atacante.id) conta.db.push(['-' + e.dcs, e.n]);
      if (e.desvDe && atacante && e.src === atacante.id) conta.d.push(e.n); // mod/ficha/255
    });
  // Vento Protetor e Investidura de Vento (mod/ficha/219): só armas à distância
  if (alvo && alc && alc.t === 'dist' && !alc.mag && efeitosDoToken(alvo).some(e => e.adist)) conta.d.push('Vento');
  if (escudoApanhaFlechas(alvo, alc)) conta.db.push(['-2', 'Escudo Apanha-Flechas']); // 40-ficha/214
  if (itemAtrapalhaMagia(alvo, alc)) conta.d.push('Escudo Guarda-Magia'); // 40-ficha/227
  if (furiaAtrapalhaMagia(alvo, alc)) conta.d.push('Fúria Absorvente'); // 40-ficha/230
  vantagemPeloAlcance(conta, atacante, alvo, alc, pt);
  if (!regraLigada('van')) return conta;
  if (atacante && alvo && regraMarcada('flq') && quadradosEntre(atacante, alvo) <= 1 && !(alc && alc.t === 'dist') && flanco(atacante, alvo))
    conta.v.push('Flanqueando');
  vantagemPorTracos(atacante, alvo, pt, conta);
  const imagem = imagemDeslocadaDo(alvo); // Capa do Deslocamento (mod/mesa/238)
  if (imagem) conta.d.push(imagem);
  vantagemDoAtacante(atacante, alvo, conta, !!alc && !!alc.mag);
  vantagemContraOAlvo(atacante, alvo, pt, conta);
  vantagemDosPatrulheiros(atacante, alvo, conta); // mod/ficha/241
  if (votoDeInimizadeContra(atacante, alvo)) conta.v.push('Voto de Inimizade'); // mod/mesa/239
  if (naRajadaDaFera(atacante)) conta.v.push('Tocado pela Fera'); // mod/ficha/263
  if (emDuelo(atacante, alvo)) conta.v.push('Combate Singular'); // mod/ficha/240
  if (combatenteMontado(atacante, alvo, alc)) conta.v.push('Combatente Montado'); // 40-ficha/198
  if (pontariaAgucada(atacante, alc)) conta.v.push('Pontaria Aguçada'); // 40-ficha/236
  if (taticasDeMatilha(atacante, alvo)) conta.v.push('Táticas de Matilha'); // mod/ficha/208
  if (typeof desvantagemDeSubclasses14b === 'function') desvantagemDeSubclasses14b(atacante, alvo, conta); // Marca Inabalável (40-ficha/203)
  vantagemDasClassesAltas(atacante, alvo, conta); // Caçador Preciso, Elusivo (40-ficha/201)
  if (atacante && alvo && !conta.cob && quadradosEntre(atacante, alvo) <= 1 && canhaoDaCobertura(alvo)) conta.cob = 2; // canhão do Artilheiro (40-ficha/204)
  if (alvo && efeitosDoToken(alvo).some(e => e.n === 'Transe da Ordem')) conta.v = []; // ninguém tem vantagem contra ele
  return conta;
}
/* salvaguardas e testes da criatura t */
const efeitoVivo = e => !!((e.cond || []).length || e.per || e.rep || e.aa || e.ac || e.sm || e.livre || efeitoTemNumero(e));
function efeitoResta(efeito) {
  const partes = [];
  if (efeito.rest != null)
    partes.push(
      efeito.rest >= 10
        ? Math.ceil(efeito.rest / 10) + ' min'
        : efeito.rest > 1
          ? efeito.rest + ' rodadas'
          : (efeito.q === 'fim' ? 'até o fim' : 'até o começo') +
            ' do turno de ' +
            (nomeVisto(MAPA.toks.get(efeito.anc)) === '?' ? 'quem causou' : nomeVisto(MAPA.toks.get(efeito.anc)))
    );
  if (efeito.zn) partes.push('enquanto estiver na área');
  if (efeito.conc) partes.push('concentração');
  if (efeito.rep) partes.push('salvaguarda de ' + NOME_DO_ATRIBUTO[efeito.rep.at] + ' encerra');
  return partes.join(' · ') || 'até tirar';
}
const nomesDosAtributos = lista =>
  String(lista).split(' ').length === 6
    ? 'todos os atributos'
    : String(lista)
        .split(' ')
        .map(a => NOME_DO_ATRIBUTO[a])
        .join(', ');
const nomesDasPericias = lista =>
  String(lista)
    .split(' ')
    .map(p => NOME_DA_PERICIA[p] || p)
    .join(', ');
function efeitoDetalhe(efeito) {
  const partes = [];
  if ((efeito.cond || []).length) partes.push(efeito.cond.map(nomeDaCondicao).join(', '));
  if (efeito.per)
    partes.push(
      efeito.per.tp === 'temp'
        ? efeito.per.e + ' PV temporários no começo do turno'
        : (efeito.per.cura ? 'cura ' : '') +
            efeito.per.e +
            (efeito.per.tp ? ' ' + efeito.per.tp : '') +
            ' no ' +
            (efeito.per.q === 'ini' ? 'começo' : 'fim') +
            ' do turno'
    );
  if (efeito.ca) partes.push('CA ' + comSinal(+efeito.ca));
  if (efeito.cac) partes.push('CA ' + comSinal(+efeito.cac) + ' contra corpo a corpo');
  if (efeito.dk) partes.push(efeito.dk + ' nos testes');
  for (const k in efeito.skm || {}) partes.push(comSinal(+efeito.skm[k]) + ' em ' + (NOME_DA_PERICIA[k] || k));
  if (efeito.desvDe) partes.push('desvantagem para quem o acertou, até o fim do turno');
  if (efeito.da || efeito.ds)
    partes.push((efeito.da || efeito.ds) + ' em ' + [efeito.da && 'ataques', efeito.ds && 'salvaguardas'].filter(Boolean).join(' e '));
  if (efeito.dc) partes.push('quem ataca: ' + efeito.dc);
  if (efeito.bi) partes.push('Inspiração de Bardo: soma ' + efeito.bi + ' a uma rolagem de d20');
  if (efeito.vx) partes.push('vantagem no próximo ataque de ' + nomeVisto(MAPA.toks.get(efeito.src)));
  if (efeito.vel) partes.push('deslocamento ×' + String(efeito.vel).replace('.', ','));
  if (efeito.vel0) partes.push('deslocamento 0');
  if (efeito.sr) partes.push('sem reações');
  if (efeito.sbo) partes.push('sem ações bônus');
  if (efeito.vmg) partes.push('vantagem em salvaguardas contra magia');
  if (efeito.uds) partes.push('só na próxima salvaguarda');
  if (efeito.hxq) partes.push('+' + efeito.hxq + ' de dano em cada ataque que o acerta');
  if (efeito.tkn) partes.push('desvantagem em testes de ' + nomesDosAtributos(efeito.tkn));
  if (efeito.scura) partes.push('não recupera PV');
  if (efeito.due) partes.push('desvantagem para atacar outros' + (efeito.src ? ' que não ' + nomeVisto(MAPA.toks.get(efeito.src)) : ''));
  if (efeito.san) partes.push('quem atacar faz ' + SIGLA_DO_ATRIBUTO[efeito.sanA || 'sab'] + (efeito.san > 1 ? ' CD ' + efeito.san : ''));
  if (efeito.maj) partes.push('no primeiro acerto do turno, o atacante faz CAR CD ' + efeito.maj + ' ou erra');
  if (efeito.vp) partes.push('deslocamento ' + comSinal(+efeito.vp) + ' m');
  if (efeito.img) partes.push(efeito.img + (efeito.img > 1 ? ' duplicatas' : ' duplicata'));
  if (efeito.ret) partes.push('quem acertar de perto sofre ' + efeito.ret + (efeito.rtp ? ' de ' + efeito.rtp : ''));
  ['res', 'imu', 'vul'].forEach(k => {
    if (efeito[k]) {
      const T = tiposDe(efeito[k]);
      partes.push(NOME_DA_DEFESA[k].toLowerCase() + ': ' + textoDosTiposDeDano({ t: T }));
    }
  });
  if (efeito.ac) partes.push('ataques contra: ' + (efeito.ac > 0 ? 'vantagem' : 'desvantagem'));
  if (efeito.aa) partes.push('ataques dele: ' + (efeito.aa > 0 ? 'vantagem' : 'desvantagem'));
  if (efeito.sm) partes.push('salvaguardas: ' + (efeito.sm > 0 ? 'vantagem' : 'desvantagem'));
  if (efeito.dw) partes.push('na primeira vez que cairia a 0 PV, fica com 1');
  if (efeito.cm) partes.push(efeito.cm === 'arc' ? 'CA 13 + DES sem armadura' : 'CA mínima ' + efeito.cm);
  if (efeito.vv) partes.push('voo ' + efeito.vv + ' m');
  if (efeito.dve) partes.push('visão no escuro ' + efeito.dve + ' m');
  if (efeito.pz) partes.push('desvantagem para aberrações, celestiais, corruptores, elementais, fadas e mortos-vivos que o ataquem');
  if (efeito.tp) partes.push('vantagem em testes e salvaguardas de ' + nomesDosAtributos(efeito.tp));
  if (efeito.tps) partes.push('vantagem em salvaguardas de ' + nomesDosAtributos(efeito.tps));
  if (efeito.vpe) partes.push('vantagem em ' + nomesDasPericias(efeito.vpe));
  if (efeito.dpe) partes.push('desvantagem em ' + nomesDasPericias(efeito.dpe));
  if (efeito.tk) partes.push('vantagem em testes de ' + nomesDosAtributos(efeito.tk));
  if (efeito.tn) partes.push('desvantagem em testes e salvaguardas de ' + nomesDosAtributos(efeito.tn));
  if (efeito.dm) partes.push('dano dele: ' + String(efeito.dm).replace('-', '−'));
  if (efeito.hx)
    partes.push(
      '+' + efeito.hx + (efeito.hxt ? '' : ' necrótico') + ' quando ' + (efeito.src ? nomeVisto(MAPA.toks.get(efeito.src)) : 'quem amaldiçoou') + ' acerta'
    );
  if (efeito.dsrc) partes.push('desvantagem para atacar ' + (efeito.src ? nomeVisto(MAPA.toks.get(efeito.src)) : 'quem amaldiçoou'));
  if (efeito.ic) partes.push('imune a ' + [].concat(efeito.ic).map(nomeDaCondicao).join(' e '));
  if (efeito.armaTp) partes.push('armas causam dano de ' + efeito.armaTp);
  if (efeito.adist) partes.push('desvantagem em ataques com arma à distância contra ele');
  if (efeito.nt) partes.push(efeito.nt);
  return partes.join(' · ');
}
/* monta o efeito para um alvo, a partir do molde M */
function efeitoMonta(token, conds, de, molde) {
  const efeito = { id: 'ef' + uid(), n: String(de || 'Efeito').slice(0, 60), cond: [...conds], src: molde.src || null, ts: Date.now() };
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
    'cac', // CA só contra corpo a corpo (Duelista Defensivo, 20-mesa/080)
    'vel',
    'vel0',
    'vp',
    'img',
    'ret',
    'rtp',
    'rtmp',
    'due',
    'san',
    'sanA',
    'sanN',
    'maj',
    'dw',
    'cm',
    'vv',
    'pz',
    'tp',
    'tps',
    'tk',
    'tn',
    'dm',
    'dmt', // tipo do dano de dm, se não for o do ataque (disciplinas psiônicas, mod/ficha/257)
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
    'dadosMg', // dano a mais de um golpe (40-ficha/235, 236 e 239)
    'critMeu', // margem de crítico de um golpe: Punho de Ferro (40-ficha/239)
    'vmg', // vantagem em salvaguardas contra magia
    'vpe', // perícias com vantagem: 'furt perc'
    'dpe', // e com desvantagem
    'vven', // e contra veneno: antitoxina (mod/ficha/262)
    'semcrit', // críticos contra ele viram acertos comuns
    'hxt', // tipo do dano de hx
    'sarma', // aa só com arma
    'semimu', // com semres: perde também a imunidade
    'sbo', // sem ações bônus
    'uds', // sai depois da próxima salvaguarda (gastaNaSalvaguarda)
    'tkn', // atributos com desvantagem nos testes
    'hxq', // dano extra de qualquer ataque que acerte
    'hxu', // e só no próximo acerto
    'bif', // Inspiração Infalível (mod/ficha/245)
    'scura',
    'bi',
    'gm',
    'pres',
    'adist',
    'sn', // sente onde estão as criaturas, sem ver (225)
    'vi', // percepção às cegas ou visão verdadeira, em metros
    'vo', // vê o invisível
    'dve', // visão no escuro, em metros
    'loc', // quem pôs o efeito sabe onde o token está
    'skm', // bônus numa perícia só: { furt: 10 } (Passos sem Rastro)
    'desvDe', // ataques de quem pôs o efeito têm desvantagem
    'dcs', // tira isto dos ataques de quem pôs o efeito (Defesa contra Ataques Múltiplos, SW5e)
    'crt', // crítico a partir deste número contra o token (40-ficha/221)
    'seCond', // vel0 só enquanto o token tiver esta condição: Medo Paralisante (mod/ficha/240)
    'armaTp', // tipo do dano das armas dele: Golpes Longínquos, Ataque Misericordioso (40-ficha/240)
    'semMatar', // o dano das armas dele não mata
    'semres',
    'eng', // engolido (mod/mesa/162)
    'fch', // ferida que uma cura fecha (mod/mesa/160)
    'rcp' // cura quando o token sofre dano (recompoeAoFerir, mod/ficha/222)
  ].forEach(k => {
    if (molde[k]) efeito[k] = molde[k];
  });
  if (molde.per) efeito.per = { ...molde.per };
  if (molde.rep) efeito.rep = { ...molde.rep };
  if (molde.n) {
    const anc = molde.anc === 'src' && molde.src && MAPA.toks.get(molde.src) ? molde.src : token.id,
      at = MAPA.toks.get(anc);
    efeito.anc = anc;
    efeito.q = molde.q || 'ini';
    efeito.rest = molde.n + (!molde.ja && efeito.q === 'fim' && at && iniciativaLigada() && ehAVezDoToken(at) ? 1 : 0);
  }
  return efeito;
}
function efeitoDanoMuda(pendente) {
  if (!SESSAO || !regraLigada('efx') || pendente.efdm || !pendente.atq || !pendente.alvos || !pendente.alvos.length) return;
  pendente.efdm = 1;
  const q = pendente.atq[pendente.alvos[0]],
    token = q && q.s && MAPA.toks.get(q.s);
  if (!token) return;
  const partes = () => (pendente.partes && pendente.partes.length ? pendente.partes : (pendente.partes = partesDoDano(pendente.expr, pendente.tipo))),
    nome = [];
  efeitosDoToken(token).forEach(e => {
    if (!e.dm) return;
    const me = String(e.dm).startsWith('-');
    if (/^ms/.test(pendente.fl || '') && e.dm !== '-1d8') return;
    let x = String(e.dm);
    if (me) {
      const r = rolaExpressao(x.slice(1));
      x = '-' + r.total;
    }
    const L = partes();
    if (e.dmt && !me) L.push([x.replace(/^\+/, ''), e.dmt]);
    else L[0] = [L[0][0] + (me ? x : '+' + x.replace(/^\+/, '')), L[0][1]];
    nome.push(e.n + ' ' + x.replace('-', '−'));
    if (e.uma) setTimeout(() => tiraEfeito(token.id, [e.id]), 0); // Cólera Arcana: num ataque só
  });
  const hx = efeitosDoToken(MAPA.toks.get(pendente.alvos[0])).find(e => e.hx && e.src === token.id);
  if (hx && pendente.alvos.every(id => efeitosDoToken(MAPA.toks.get(id)).some(e => e.hx && e.src === token.id))) {
    partes().push([hx.hx, hx.hxt === '=' ? partes()[0][1] : 'necrótico']); // hxt '=': o tipo do ataque (Retaliação Resoluta)
    nome.push(hx.n + ' +' + hx.hx);
  }
  const extraDeTodos = efeitosDoToken(MAPA.toks.get(pendente.alvos[0])).find(e => e.hxq); // Roda do Infortúnio: qualquer atacante
  if (extraDeTodos && pendente.alvos.length === 1) {
    const [primeira] = partes();
    partes().push([extraDeTodos.hxq, extraDeTodos.hxt || primeira[1]]);
    if (extraDeTodos.hxu) setTimeout(() => tiraEfeito(pendente.alvos[0], [extraDeTodos.id]), 0); // só no próximo acerto (Lançador de Raios)
    nome.push(extraDeTodos.n + ' +' + extraDeTodos.hxq);
  }
  armaDosJuramentos(pendente, token, partes); // mod/ficha/240
  if (nome.length) pendente.label += ' · ' + nome.join(' · ');
}
/* efeitos que valem só na próxima salvaguarda (uds) saem depois que ela é rolada */
function gastaNaSalvaguarda(token) {
  const usados = efeitosDoToken(token).filter(efeito => efeito.uds);
  if (!usados.length) return;
  tiraEfeito(
    token.id,
    usados.map(efeito => efeito.id)
  );
}
/* palavras de poder: quem controla o alvo confere os PV e aplica o efeito certo */
function resolvePericiaPassiva(token, de, molde) {
  const info = infoDoToken(token),
    hp = info.pv ? info.pv[0] : null,
    r14 = molde.pp.endsWith('14'),
    chave = molde.pp.replace('14', ''),
    novoMolde = { ...molde };
  delete novoMolde.pp;
  const so = x => ({ src: molde.src, ...x });
  if (hp == null) {
    avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' não tem PV marcados. Aplique à mão.');
    return null;
  }
  const mata = () => {
      avisaNaMesa('💀 ' + de + ': ' + esc(info.nome) + ' tinha ' + hp + ' PV e morre.');
      aplicaDanoDe(molde.src, token.id, hp + (info.temp || 0) + (token.membro ? info.pv[1] : 0), '', de, false, true);
      return null;
    },
    nada = x => {
      avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' ' + x);
      return null;
    };
  const outra = palavraDePoderQueFaltava(chave, token, de, novoMolde, hp); // Palavra de Poder: Dor (20-mesa/061)
  if (outra !== undefined) return outra;
  if (chave === 'atordoar') {
    if (hp <= 150) return { c: ['atordoado'], M: novoMolde };
    return r14 ? nada('tem PV demais. Sem efeito.') : { c: [], M: so({ vel0: 1, n: 1, q: 'ini', anc: 'src' }) };
  }
  if (chave === 'matar') {
    if (hp <= 100) return mata();
    if (r14) return nada('tem PV demais. Sem efeito.');
    const r = rolaExpressao('12d12');
    avisaNaMesa('🎭 ' + de + ': ' + esc(info.nome) + ' resiste à morte e sofre ' + r.total + ' psíquico.');
    aplicaDanoDe(molde.src, token.id, r.total, 'psíquico', de, false, true);
    return null;
  }
  if (chave === 'divina') {
    if (hp <= 20) return mata();
    const q = hp <= 30 ? [['atordoado', 'cego', 'surdo'], 600] : hp <= 40 ? [['cego', 'surdo'], 100] : hp <= 50 ? [['surdo'], 10] : null;
    return q ? { c: q[0], M: so({ n: q[1], q: 'ini', anc: 'alvo' }) } : nada('tem mais de 50 PV. Só seres de outros planos são expulsos.');
  }
  return { c: [], M: novoMolde };
}
/* Proteção contra a Morte e afins: a primeira queda a 0 PV vira 1 */
const imuneCondicao = (token, k) => {
  const m = infoDoToken(token).mon,
    f = infoDoToken(token).f;
  return (
    !!auraImune(token, k) ||
    !!(f && condicaoImunidadeFicha(f)[k]) ||
    efeitosDoToken(token).some(e => [].concat(e.ic || []).includes(k)) ||
    (k === 'amedrontado' && semGemeo(infoDoToken(token).f)) || // Gêmeos Khenra (40-ficha/242)
    !!(m && m.imuC && !(k === 'amedrontado' && auraDeDanacaoVence(token)) && tiraAcentos(m.imuC).includes(tiraAcentos(nomeDaCondicao(k)).slice(0, -1)))
  );
};
/* aplica num token que eu controlo */
/* um molde pode trazer outro em `mais` (outra duração, empurrão, caído); tmx: só em quem é desse tamanho ou menor (mod/mesa/161) */
function poeEfeito(token, conds, de, molde) {
  const postas = grandeDemais(token, molde) ? [] : poeUmEfeito(token, conds, de, molde);
  if (!molde || !molde.mais) return postas;
  const { rot = ' (começo)', ...outro } = molde.mais;
  return [...postas, ...poeEfeito(MAPA.toks.get(token.id) || token, outro.cond || [], de + rot, outro)];
}
/* Vórtice Temporal (mod/ficha/233): volta para onde estava antes do primeiro passo do turno */
function devolveAoComecoDoTurno(token) {
  const { x0, y0 } = economiaDe(token);
  if (x0 == null || y0 == null || (x0 === token.x && y0 === token.y)) return avisaNaMesa('🌀 ' + esc(nomeVisto(token)) + ' não se moveu neste turno.');
  token.x = x0;
  token.y = y0;
  gravaMovimento(token);
  avisaNaMesa('🌀 ' + esc(nomeVisto(token)) + ' volta para onde começou o turno.');
}
/* fere: { e, tp } rola o dano na hora; zera: tira todos os PV (A Piada Mortal, mod/ficha/231) */
function fereAoPor(token, de, { src, fere, zera }) {
  const { pv, temp } = infoDoToken(token);
  const rolagem = fere ? rolaExpressao(fere.e) : null;
  const total = rolagem ? rolagem.total : (pv ? pv[0] : 0) + (+temp || 0);
  if (!total) return;
  avisaNaMesa('🎭 ' + de + ': ' + esc(nomeVisto(token)) + (zera ? ' cai a 0 PV.' : ' sofre ' + total + ' de ' + fere.tp + ' (' + rolagem.det + ').'));
  aplicaDanoDe(src, token.id, total, fere ? fere.tp : '', de, false, true);
}
function poeUmEfeito(token, conds, de, molde) {
  if (molde && molde.eng) soltaAgarrao(token); // mod/mesa/162
  if (molde && molde.exa) {
    ganhaExaustao(token, +molde.exa); // mod/mesa/161
    return [];
  }
  if (molde && molde.aux) {
    auxilioNoToken(token, +molde.aux); // magia Auxílio (40-ficha/196)
    return [];
  }
  if (molde && molde.ash) {
    ashlaNoToken(token, +molde.ash); // SW5e (mod/ficha/225)
    return [];
  }
  if (molde && molde.volta) {
    devolveAoComecoDoTurno(token);
    return [];
  }
  if (molde && (molde.fere || molde.zera)) {
    fereAoPor(token, de, molde);
    return [];
  }
  if (molde && molde.seg) {
    segue(token, +molde.seg[0] || 0, +molde.seg[1] || 0);
    return [];
  }
  if (molde && molde.emp) {
    empurra(token, molde.src, molde.mt);
    if (!molde.vel0) return [];
    molde = { ...molde, emp: undefined }; // puxão com deslocamento 0 (Galhos da Árvore): o efeito continua
  }
  if (molde && molde.pp) {
    const r = resolvePericiaPassiva(token, de, molde);
    if (!r) return [];
    conds = r.c;
    molde = r.M;
  }
  const dados = token.dados || {},
    tem = dados.cond || [],
    imu = molde && molde.fura ? [] : conds.filter(k => imuneCondicao(token, k)), // fura: Pavor Atormentador (mod/ficha/237)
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
  if (molde && regraLigada('efx')) {
    const e = efeitoMonta(token, add, de, molde),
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
  const efeito = efeitosDoToken(token).find(x => +x.img > 0);
  if (!efeito || (src && condicoesDe(src).includes('cego'))) return '';
  const imagens = +efeito.img,
    r14 = regraDe(token) === '2014';
  let des,
    some = true,
    texto;
  if (r14) {
    const d = sorteiaFace(20),
      al = imagens >= 3 ? 6 : imagens === 2 ? 8 : 11;
    texto = '1d20[' + d + '], precisava de ' + al + '+';
    des = d >= al;
    if (des) {
      const f = infoDoToken(token).f;
      some = tot >= 10 + (f ? calcula(f).m.des : 2);
    }
  } else {
    const D = Array.from({ length: imagens }, () => sorteiaFace(6));
    texto = imagens + 'd6[' + D.join(',') + ']';
    des = D.some(x => x >= 3);
  }
  if (!des) return '';
  if (some)
    setTimeout(() => {
      const n = imagens - 1;
      if (n > 0 && podeMexerNoToken(token)) salvaDadosDoToken(token, { efs: efeitosDoToken(token).map(x => (x.id === efeito.id ? { ...x, img: n } : x)) });
      else if (n <= 0) tiraEfeito(token.id, [efeito.id]);
      else
        gravaObjeto({
          id: 'cn' + uid(),
          tipo: 'cnd',
          dados: { tok: token.id, mb: token.membro || null, add: [], img: [efeito.id, n], de: meuApelido(), ts: Date.now() }
        });
    }, 0);
  return `<b style="color:#a78bfa">acertou uma duplicata</b> <small>(${texto}${some ? ', some' : ', resiste'})</small>`;
}
/* Armadura de Agathys, Escudo de Fogo: quem acerta corpo a corpo sofre o dano de volta */
function efeitoRevida(token, src, perto) {
  if (!src || !perto || src.id === token.id || !regraLigada('efx')) return;
  efeitosDoToken(token)
    .filter(e => e.ret)
    .forEach((efeito, i) => {
      if (efeito.rtmp) {
        const i_ = infoDoToken(token),
          tp = i_.f ? +(i_.f.pv || {}).temp || 0 : +(token.dados || {}).temp || 0;
        if (!tp) return;
      }
      setTimeout(
        () => {
          try {
            const rolagem = rolaExpressao(String(efeito.ret));
            avisaNaMesa(
              '🔥 ' +
                esc(efeito.n) +
                ': ' +
                esc(nomeVisto(src)) +
                ' sofre ' +
                rolagem.total +
                (efeito.rtp ? ' de ' + esc(efeito.rtp) : '') +
                ' por acertar ' +
                esc(nomeVisto(token)) +
                '.'
            );
            danoAplica(src.id, rolagem.total, efeito.rtp || '', efeito.n, false, true);
          } catch (x) {}
        },
        500 + i * 200
      );
    });
}
/* quem atacou perde Invisibilidade etc.; alvo perde “próximo ataque” */
