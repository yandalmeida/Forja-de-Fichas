/* ---- dados e bônus vindos de efeitos, alcance e cobertura ---- */
/* efeito: da/ds = dado em ataques/salvaguardas, dc = dado em quem ataca o alvo, ca = bônus na CA, vel = multiplicador */
function rolaDadosExtras(L, label) {
  let v = 0;
  const p = [];
  (L || []).forEach(([x, n]) => {
    if (label && String(label).includes(n)) return;
    try {
      const r = rolaExpressao(x);
      v += r.total;
      p.push(esc(n) + ' ' + (r.total < 0 ? '' : '+') + r.det);
    } catch (e) {}
  });
  return { v, txt: p.join(' · ') };
}
const ALCANCE_D = {
    'Arco curto': [24, 96],
    'Arco longo': [45, 180],
    'Besta leve': [24, 96],
    'Besta pesada': [30, 120],
    'Besta de mão': [9, 36],
    Funda: [9, 36],
    Zarabatana: [7.5, 30],
    Mosquete: [12, 36],
    Pistola: [9, 27],
    Dardo: [6, 18],
    Rede: [1.5, 4.5]
  },
  ALCANCE_A = { Adaga: [6, 18], Azagaia: [9, 36], Machadinha: [6, 18], Lança: [6, 18], 'Martelo leve': [6, 18], Tridente: [6, 18] };
const alcanceDaArma = w => {
  const b = armaBase(w) || '',
    P = w.props || [];
  const doSw5e = w.swk ? swAlcanceDaArma(w) : null;
  if (w.flag === 'r') return { t: 'dist', r: doSw5e || ALCANCE_D[b] || null };
  return {
    t: 'cac',
    n: P.includes('alcance') || ARMADURA_ALCANCE.test(w.base || w.nome || '') ? 3 : 1.5,
    arr: doSw5e || ALCANCE_A[b] || (P.includes('arremesso') ? [6, 18] : null)
  };
};
const numeroDoAlcance = s => +String(s).replace(',', '.');
function alcanceDoMonstro(x) {
  const s = String((x && x.al) || (x && /^\s*Ataque/i.test(x.t || '') ? x.t.split(/Acerto/i)[0].replace(/^[^,]*,/, '') : '')),
    c = s.match(/alcance (\d+(?:,\d+)?)/i) || s.match(/^\s*(\d+(?:,\d+)?) m\s*$/i),
    d = s.match(/distância (\d+(?:,\d+)?)(?:\/(\d+(?:,\d+)?))?/i) || s.match(/(\d+(?:,\d+)?)\s*\/\s*(\d+(?:,\d+)?)/),
    r = d ? [numeroDoAlcance(d[1]), numeroDoAlcance(d[2] || d[1])] : null;
  return c ? { t: 'cac', n: numeroDoAlcance(c[1]), arr: r } : r ? { t: 'dist', r } : null;
}
function alcanceMagia(d) {
  const s = String((d && d.a) || '');
  if (/toque/i.test(s)) return { t: 'cac', n: 1.5 };
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return { t: 'dist', r: m ? [numeroDoAlcance(m[1]), numeroDoAlcance(m[1])] : null };
}
const temTalento = (f, L) => !!f && (f.tl || []).some(x => L.includes(x.k));
const santuarioJaTestado = new Set();
function santuarioDeixaAtacar(src, go) {
  if (!SESSAO || !src || !iniciativaLigada() || !regraLigada('efx') || COMBATE.livre) return true;
  for (const id of MAPA.alvos) {
    const token = MAPA.toks.get(id),
      e = token && efeitosDoToken(token).find(x => x.san);
    if (!e || id === src.id) continue;
    const chave = src.id + '|' + id + '|' + situacaoTurno() + '|' + e.id;
    if (santuarioJaTestado.has(chave)) continue;
    const info = infoDoToken(src),
      cd = Math.max(1, +e.san || 13);
    let resultado;
    if (info.f) {
      const contas = calcula(info.f),
        AB = auraSalvaguardaBonus(src),
        V = vantagemNoTeste(src, 'sv', 'sab'),
        m = juntaVantagem(V),
        a = sorteiaFace(20),
        x = m ? sorteiaFace(20) : a,
        n = m > 0 ? Math.max(a, x) : Math.min(a, x),
        b = contas.sv.sab + AB.v + V.pen + rolaDadosExtras(V.dd).v;
      resultado = { ok: n + b >= cd, tx: 'd20[' + n + '] ' + comSinal(b) + ' = ' + (n + b) };
    } else {
      const dados = src.dados || {},
        mon = dados.mon ? { ...monstroVazio(), ...dados.mon, at: { ...monstroVazio().at, ...(dados.mon.at || {}) } } : null,
        V = vantagemNoTeste(src, 'sv', 'sab'),
        m = juntaVantagem(V),
        a = sorteiaFace(20),
        x = m ? sorteiaFace(20) : a,
        n = m > 0 ? Math.max(a, x) : Math.min(a, x),
        b = (mon ? salvaguardaDoMonstro(mon, 'sab') : +(dados.sv || {}).sab || 0) + V.pen + rolaDadosExtras(V.dd).v;
      resultado = { ok: n + b >= cd, tx: 'd20[' + n + '] ' + comSinal(b) + ' = ' + (n + b) };
    }
    const tx = '🛡 Santuário protege ' + esc(nomeVisto(token)) + ': SAB CD ' + cd + ', ' + resultado.tx;
    avisaNaMesa(tx + (resultado.ok ? '. Pode atacar.' : '. Precisa escolher outro alvo.'));
    if (resultado.ok) {
      santuarioJaTestado.add(chave);
      continue;
    }
    COMBATE.confGo = go;
    COMBATE.confSrc = src.id;
    abreJanela(
      `<h3>🛡 Santuário</h3>` +
        `<p>` +
        `<b>${esc(nomeVisto(token))}` +
        `</b> está sob Santuário e ${esc(nomeVisto(src))} falhou na salvaguarda de SAB (${esc(resultado.tx)}, CD ${cd}).</p>` +
        `<p class="mute" style="font-size:13px">Nada foi gasto. Escolha outro alvo ou perca o ataque.</p>` +
        `<div style="display:grid;gap:8px"><button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button>` +
        `<button class="btn" data-a="fechamodal">Perder o ataque</button></div>`
    );
    return false;
  }
  return true;
}
function confirmaAtaque(alc, src, go, opcoes = {}) {
  if (!opcoes.varios && !santuarioDeixaAtacar(src, go)) return false;
  if (COMBATE.conf) {
    COMBATE.conf = false;
    return true;
  }
  if (!SESSAO || !src || !iniciativaLigada() || !regraLigada('alc') || COMBATE.oa || COMBATE.viaReac || COMBATE.livre || MAPA.v2 === false) return true;
  COMBATE.confGo = go;
  COMBATE.confSrc = src.id;
  const alv = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (!alv.length) {
    const lista = [...MAPA.toks.values()]
      .filter(
        token =>
          token.id !== src.id &&
          andarDe(token) === andarDe(src) &&
          (SESSAO.souMestre ||
            (!token.oculto && tokenVisivel(token) && planoVisivel(token) && (token.dono === usuarioLogado.id || !nevoaTapa(token.x, token.y)))) &&
          !infoDoToken(token).cond.includes('morto') &&
          !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0 && !token.membro)
      )
      .map(t => ({ t, m: metrosEntre(src, t), op: opostos(t, src), av: avisoDoAtaque(src, t, alc) }))
      .sort((a, b) => b.op - a.op || !!a.av - !!b.av || a.m - b.m)
      .slice(0, 12);
    if (!lista.length) return true;
    abreJanela(
      `<h3>🎯 Em quem?</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Nenhum alvo marcado. Escolha um` +
        (opcoes.varios ? ', ou cancele e marque vários com 🎯 nos tokens' : '') +
        `.</p><div class="cfgl" style="max-height:50vh;overflow:auto">` +
        lista
          .map(
            x =>
              `<button class="cfgi" data-a="confalvo" data-v="${esc(x.t.id)}"><b>${esc(nomeVisto(x.t))}</b>` +
              `<i>${textoEmMetros(x.m)}</i>${x.av ? `<small>⚠ ${esc(x.av)}</small>` : ''}</button>`
          )
          .join('') +
        `</div><div class="row" style="justify-content:space-between;margin-top:12px">` +
        `<button class="btn ghost" data-a="confok">Rolar sem alvo</button>` +
        `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
    );
    return false;
  }
  const R_ = alv.map(t => [t, avisoDoAtaque(src, t, alc)]).filter(x => x[1]);
  if (!R_.length) return true;
  abreJanela(
    `<h3>⚠ Confira o alvo</h3>` +
      R_.map(([t, a]) => `<p style="margin:0 0 6px"><b>${esc(nomeVisto(t))}</b>: ${esc(a)}.</p>`).join('') +
      `<p class="mute" style="font-size:13px">Nada foi gasto ainda.</p><div style="display:grid;gap:8px">` +
      `<button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button>` +
      `<button class="btn" data-a="confok">Seguir mesmo assim</button>` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
  return false;
}
const MAGIA_EXTRA = new Set([
  'fonte de luar',
  'bruxaria',
  'marca do caçador',
  'favor divino',
  'manto do cruzado',
  'arma elemental',
  'conjurar elementais menores',
  'mortalha espiritual',
  'golpe do zéfiro',
  'arma sagrada',
  'flechas flamejantes',
  'sombra de moil',
  'transformação de tenser',
  'absorver elementos'
]);
/* quem pode receber a cura: os alvos marcados ou, sem alvo, os aliados no mapa */
function curaAlvos() {
  if (!SESSAO || !MAPA.toks) return [];
  const eu = tokenDaFichaAberta(),
    ok = t => !eu || t.id === eu.id || !opostos(t, eu),
    a = [...MAPA.alvos].filter(id => MAPA.toks.has(id)),
    al = a.filter(id => ok(MAPA.toks.get(id)));
  if (al.length) return al;
  return [
    ...new Set([
      ...(eu ? [eu.id] : []),
      ...[...MAPA.toks.values()].filter(t => (t.membro || t.dono === usuarioLogado.id) && ok(t) && !t.oculto).map(t => t.id),
      ...a
    ])
  ].slice(0, 8);
}
/* tira da iniciativa sem perder o lugar: se era a vez, passa antes */
const vantagemDaEspecie = (ficha, V) => {
  const t = tracosDe(ficha);
  if (t && t.mo) V.v.push(especieDe(ficha).n);
  if (temTalento(ficha, ['duravel'])) V.v.push('Durável');
  return V;
};
function morteRola() {
  const ficha = minhaFicha();
  if (!ficha || (+ficha.pv.atual || 0) > 0) return;
  ficha.morte = ficha.morte || { s: 0, f: 0 };
  const t = meuTokenNaCena(),
    V = vantagemDaEspecie(ficha, t ? vantagemNoTeste(t, 'sv', '') : { v: [], d: [], pen: 0, dd: [] }),
    modo = juntaVantagem(V, modoDoD20 === 1, modoDoD20 === -1),
    primeiro = typeof d20DaFicha === 'function' ? d20DaFicha(ficha) : sorteiaFace(20), // Sortudo do halfling (40-ficha/199)
    segundo = modo ? (typeof d20DaFicha === 'function' ? d20DaFicha(ficha) : sorteiaFace(20)) : primeiro,
    natural = modo > 0 ? Math.max(primeiro, segundo) : Math.min(primeiro, segundo),
    extras = rolaDadosExtras(V.dd),
    tot = natural + V.pen + extras.v;
  let texto;
  if (natural === 20) {
    ficha.pv.atual = 1;
    ficha.morte = { s: 0, f: 0 };
    texto = 'Recupera 1 PV e acorda!';
  } else if (natural === 1) {
    ficha.morte.f = Math.min(3, ficha.morte.f + 2);
    texto = 'Duas falhas';
  } else if (tot >= 10) {
    ficha.morte.s = Math.min(3, ficha.morte.s + 1);
    texto = 'Sucesso';
  } else {
    ficha.morte.f = Math.min(3, ficha.morte.f + 1);
    texto = 'Falha';
  }
  if (ficha.morte.f >= 3) texto += ' · 💀 morreu';
  else if (ficha.morte.s >= 3) texto += ' · estável';
  else if (natural !== 20) texto += ` · ${ficha.morte.s} sucesso(s), ${ficha.morte.f} falha(s)`;
  salvaFicha(ficha);
  const mb = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (mb) mb.ficha = clone(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  desenhaMapaTokens();
  mostraRolagem({
    label: 'Teste contra a morte',
    total: tot,
    det: `d20[${primeiro}${modo ? ',' + segundo : ''}]${extras.txt ? ' ' + extras.txt : ''} · ` + texto,
    nat: natural
  });
}

/* ---- zonas: áreas que continuam agindo no mapa ----
   dados.z = {n, tr:[{w:['ent','ini','fim','passo'],sv,cd,auto,dano:{expr,tipo,metade},cond,ef}], src, em, L, m, op, dif, mov, conc, mag, rest, q, anc} */
const EFEITOS_DAS_ZONAS = {
  teia: { w: 'ent ini', semSv: 1, cond: ['contido'], dif: 1 },
  graxa: { w: 'ent fim', cond: ['caido'], dif: 1, solto: 1 },
  'nuvem fétida': { w: 'ini', semSv: 1, cond: ['envenenado'], dur: { n: 1, q: 'fim', anc: 'alvo', ja: 1 } },
  'nuvem de adagas': { w: 'ent fim', w14: 'ent ini', auto: 1, cast: 1, mov: 1 },
  'crescer espinhos': { w: 'passo', auto: 1, dif: 1 },
  'fome de hadar': { w: 'ini', auto: 1, dif: 1, mais: { w: 'fim', sv: 'des', expr: '2d6', tipo: 'ácido' } },
  'esfera flamejante': { w: 'fim', semSv: 1, mov: 1 },
  'raio lunar': { w: 'ent fim', w14: 'ent ini', mov: 1 },
  'guardiões espirituais': { w: 'ent fim', w14: 'ent ini', semSv: 1, em: 1, op: 1, dif: 1 },
  'círculo de poder': { w: '', em: 1, cp: 1 }, // aura de 9 m que acompanha quem conjurou (circuloDePoderProtege)
  'globo de invulnerabilidade': { w: '', em: 1, gi: 5 }, // magias até o 5º círculo, vindas de fora, não afetam quem está dentro (barreiraContraMagia)
  'campo antimagia': { w: '', em: 1, am: 1 }, // nenhuma magia entra nem sai (barreiraContraMagia)
  'muralha de fogo': { w: 'ent fim', depois: 1 },
  // o guardião some depois de causar 60 de dano: isso fica com o mestre (apagar a zona)
  'guardião da fé': { w: 'ent ini', semSv: 1, op: 1 },
  'tempestade de granizo': { w: 'ent ini', semSv: 1, cond: ['caido'], dif: 1, solto: 1 },
  'conjurar seres da floresta': { w: 'ent fim', semSv: 1, em: 1, op: 1 },
  'tentáculos negros': { w: 'ent fim', w14: 'ent ini', cond: ['contido'], dif: 1 },
  'névoa mortal': { w: 'ent fim', w14: 'ent ini', mov: 1 },
  'praga de insetos': { w: 'ent fim', dif: 1 },
  'barreira de lâminas': { w: 'ent fim', w14: 'ent ini', dif: 1 },
  'muralha de espinhos': { w: 'ent fim', dif: 1 },
  'conjurar celestial': { w: 'ent fim', semSv: 1, op: 1, mov: 1 },
  'nuvem incendiária': { w: 'ent fim', mov: 1 },
  'criar fogueira': { w: 'ent fim' },
  'diabo de poeira': { w: 'fim', mov: 1 },
  'esfera tempestuosa': { w: 'fim', dif: 1 },
  'tempestade de radiância': { w: 'ent fim' },
  alvorada: { w: 'fim', mov: 1 },
  'turbilhão marinho': { w: 'ini', semSv: 1, dif: 1 },
  'radiância nauseante': { w: 'ent ini', semSv: 1 },
  redemoinho: { w: 'ent', mov: 1 },
  'escuridão enlouquecedora': { w: 'ini', semSv: 1 },
  'presença régia': { w: 'ent fim', semSv: 1, em: 1, op: 1, cond: ['caido'], solto: 1 },
  silêncio: { w: '' },
  escuridão: { w: '' }, // a zona escurece a área: quem está dentro ou do outro lado não é visto (MAGIAS_QUE_TAPAM, 20-mesa/060)
  'muralha de força': { w: '' },
  'muralha de pedra': { w: '' },
  'névoa obscurecente': { w: '' }
};
/* magias em que passar na salvaguarda evita todo o dano, e não só metade */
const SEM_METADE = new Set([
  'cão fiel',
  'golpe constritor',
  'conjurar animais',
  'desintegrar',
  'cordão de flechas',
  'força fantasmagórica',
  'tentáculos negros',
  'conjurar elemental',
  'contágio',
  'infusão cáustica de tasha',
  'catapulta',
  'tremor de terra',
  'esfera tempestuosa',
  'turbilhão marinho',
  'radiância nauseante',
  'ira da natureza',
  'ossos da terra'
]);
const semMetade = n => SEM_METADE.has(String(n || '').toLowerCase());
/* o que sofre quem passa na salvaguarda: false nada, true metade, 2 o dano todo */
const metadeNoSucesso = (nv, n, d) => (d && d.met ? d.met : String(n || '').toLowerCase() === 'prisão mental' ? 2 : nv > 0 && !semMetade(n));
const zonaDe = (d, sp) => EFEITOS_DAS_ZONAS[String((d && d.n) || (sp && sp.nome) || '').toLowerCase()] || null;
function zonaMolde(ficha, magiaDoLivro, magia, st, kind, dm) {
  if (!SESSAO || !regraLigada('zon') || !magiaDoLivro || /instant/i.test(magiaDoLivro.dur || '')) return null;
  const doLivro = zonaDe(magiaDoLivro, magia),
    mt = meuTokenNaCena(),
    zona = { n: magia.nome, src: mt ? mt.id : null, tr: [] },
    D = duracaoDoEfeito(magiaDoLivro.dur);
  if (D) {
    zona.rest = D.n;
    zona.q = D.q;
    zona.anc = zona.src;
  }
  if (magiaDoLivro.conc) {
    zona.conc = 1;
    zona.mag = magia.nome;
  }
  if (!doLivro) return zona;
  ['em', 'op', 'dif', 'mov', 'cp'].forEach(k => {
    if (doLivro[k]) zona[k] = 1;
  });
  if (doLivro.am) zona.am = 1; // Campo Antimagia (barreiraContraMagia) · bloco L
  if (doLivro.gi) zona.gi = +doLivro.gi; // Globo de Invulnerabilidade; num círculo maior, miraAreaDaMagia sobe · bloco L
  const w = String((ficha.sis === '2014' && doLivro.w14) || doLivro.w)
    .split(' ')
    .filter(Boolean);
  if (w.length) {
    const entrada = { w };
    const ig = ficha.tl ? defesasIgnoradas(ficha, { mag: 1 }) : '';
    if (dm) entrada.dano = { expr: dm, tipo: magiaDoLivro.tipo || '', metade: metadeNoSucesso(+magia.nv, magiaDoLivro.n || magia.nome), mg: 1, ig };
    if (doLivro.auto || doLivro.depois || !ATRIBUTO_DA_SIGLA[kind]) entrada.auto = 1;
    else {
      entrada.sv = ATRIBUTO_DA_SIGLA[kind];
      entrada.cd = st.dc;
    }
    if (doLivro.cond) {
      entrada.cond = doLivro.cond;
      if (!doLivro.solto)
        entrada.ef = { src: zona.src, zn: 1, ...(doLivro.dur || {}), ...(magiaDoLivro.conc && !doLivro.dur ? { conc: 1, mag: magia.nome } : {}) };
      if (doLivro.dur) delete entrada.ef.zn;
    }
    zona.tr.push(entrada);
  }
  if (doLivro.mais)
    zona.tr.push({ w: [doLivro.mais.w], sv: doLivro.mais.sv, cd: st.dc, dano: { expr: doLivro.mais.expr, tipo: doLivro.mais.tipo, metade: false, mg: 1 } });
  zona.semSv = doLivro.semSv ? 1 : 0;
  zona.cast = doLivro.cast ? 1 : 0;
  return zona;
}
/* uma vez por turno para cada zona e criatura */
const ELEM = ['acido', 'frio', 'fogo', 'eletrico', 'trovejante'];
function opcoesDeFeitico(ficha) {
  const lista = [];
  (ficha.classes || []).forEach(classe => {
    const l = Math.min(30, +classe.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(ficha, classe, i).forEach(z => lista.push({ n: z.n, t: String(z.t || ''), c: classe.c, l, k: z.k }));
      } catch (e) {
        break;
      }
    }
  });
  (ficha.feats || []).forEach(z => {
    if (z && z.n && caracteristicaVale(ficha, z))
      lista.push({ n: z.n, t: String(z.t || ''), c: /^[cs]:/.test(z.g || '') ? z.g.slice(2) : '', l: nivelParaCaracteristica(ficha, z) });
  });
  return lista;
}
const NOME_DA_MAGIA_EM_PORTUGUES = new Proxy(
  {},
  {
    get(o, k) {
      if (!o.__) o.__ = Object.fromEntries(Object.entries(MAGIA_EM_INGLES).map(([a, b]) => [b.toLowerCase(), a.toLowerCase()]));
      return o.__[k];
    }
  }
);
/* espaço mais barato para uma magia */
function magiaMaisBarata(ficha, contas, nome) {
  const i = (ficha.magias || []).findIndex(
    magia =>
      (q => q === nome || NOME_DA_MAGIA_EM_PORTUGUES[q] === nome)(
        String(magia.nome || '')
          .trim()
          .toLowerCase()
      ) && magia.prep !== false
  );
  if (i < 0) return null;
  const sp = ficha.magias[i],
    nv = +sp.nv || 1;
  if (sp.usos && +sp.usos.max > (+sp.usos.u || 0)) return { i, modo: 'uso', lv: nv, tx: 'uso sem espaço' };
  if (ehSw(ficha)) return swPoderBarato(ficha, contas, i, nv);
  for (let L = nv; L <= 9; L++) if ((contas.slots[L - 1] || 0) - (+ficha.slots[L] || 0) > 0) return { i, modo: 'slot', lv: L, tx: 'espaço de ' + L + 'º' };
  if (contas.pact && contas.pact.lv >= nv && contas.pact.q - (+ficha.pactUsed || 0) > 0) return { i, modo: 'pact', lv: contas.pact.lv, tx: 'espaço de pacto' };
  return null;
}
function poeAparar(ficha, contas, q, O, recursos) {
  {
    const g = recursos.find(z => z.id === 'sup'),
      m = g && String(g.roll || '').match(/d(\d+)/),
      n_ = g ? g.max - (+(ficha.res || {}).sup || 0) : 0;
    if (q && q.c !== false && m && n_ > 0 && Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('aparar'))) {
      const b = ficha.sis === '2014' ? contas.m.des : Math.max(contas.m.des, contas.m.for);
      O.push({
        n: 'Aparar',
        d: 'reduz 1d' + m[1] + comSinal(b) + ' · gasta 1 dado de superioridade (' + n_ + ')',
        res: 'sup',
        fx: y => {
          const r = rolaExpressao('1d' + m[1] + comSinal(b));
          return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
        }
      });
    }
  }
}
/* lê no texto da característica o que a reação faz: reduz, corta à metade, soma na CA ou faz errar */
function reacaoDeCaracteristica(ficha, contas, dano, ataque, ev, busca, ele, ca, opcoes, add) {
  opcoes.forEach(opcao => {
    const texto = opcao.t;
    if (
      !/rea[çc][ãa]o/i.test(texto) ||
      /aliado|acrobacia|crítico ou golpe|queda/i.test(texto) ||
      /^(Canalizar Divindade|Espíritos do Além|Manobra de Proteção)$/i.test(opcao.n)
    )
      return;
    if (/^Defesa Superior do Caçador$/i.test(opcao.n) && ficha.sis === '2014' && !((ficha.esc || {}).cacador14 || []).includes('esquivasob')) return;
    let achado;
    if (/^(Defletir Projéteis|Desviar Ataques)$/i.test(opcao.n)) {
      if (!ataque || (/Projéteis/i.test(opcao.n) && ataque.c !== false) || (opcao.l < 13 && !/concuss|perfur|cortan/.test(busca) && busca)) return;
      add(opcao, 'reduz 1d10' + comSinal(contas.m.des + opcao.l), y => {
        const r = rolaExpressao('1d10' + comSinal(contas.m.des + opcao.l));
        return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
      });
      return;
    }
    if (ataque && /metade/i.test(texto) && /dano/i.test(texto)) {
      add(opcao, 'metade do dano: ' + Math.floor(dano / 2), y => Math.floor(y / 2));
      return;
    }
    if (/resistência/i.test(texto) && /dano/i.test(texto) && (!/elemental|ácido, elétrico/i.test(texto) || ele) && (ataque || !/ataque/i.test(texto))) {
      add(opcao, 'resistência: ' + Math.floor(dano / 2), y => Math.floor(y / 2));
      return;
    }
    if ((achado = texto.match(/rea[çc][ãa]o:? \+(\d+) na CA/i)) && ev(+achado[1])) {
      add(opcao, `CA ${ca + +achado[1]} contra ${ataque.t}: o ataque erra`, () => 0, 1);
      return;
    }
    if ((/faz um ataque errar/i.test(texto) || /^Eu Ilusório$/i.test(opcao.n)) && ataque) {
      add(opcao, 'o ataque erra', () => 0, 1);
    }
  });
}
function reacaoFicha(ficha, contas, token, dano, tipo, ataque, de) {
  const O = [],
    ev = b => ataque && ataque.n !== 20 && ataque.t < (ataque.ca ?? contas.ca) + b,
    busca = tiraAcentos(tipo || ''),
    ele = ELEM.some(e => busca.includes(e)),
    ca = ataque ? (ataque.ca ?? contas.ca) : contas.ca;
  const M = magiaMaisBarata(ficha, contas, 'escudo arcano');
  if (M && (ev(5) || /mísseis mágicos/i.test(de || '')))
    O.push({
      n: 'Escudo Arcano',
      d: ataque ? `CA ${ca + 5} contra ${ataque.t}: o ataque erra · gasta ${M.tx}` : 'anula os mísseis · gasta ' + M.tx,
      fx: () => 0,
      mag: M,
      cast: 1,
      ...(/mísseis mágicos/i.test(de || '') ? {} : { ac: 1 })
    });
  const opcoes = opcoesDeFeitico(ficha),
    recursos = recursosDaFicha(ficha, contas),
    vis = new Set(),
    add = (x, d, fx, ac) => {
      if (vis.has(x.n)) return;
      const fe = edicaoDaCaracteristica(ficha, x.k),
        recurso = recursos.find(z => (fe.u ? z.id === fe.u.id : fe.rid !== undefined ? z.id === fe.rid : tiraAcentos(z.n) === tiraAcentos(x.n)) && +z.max > 0);
      if (recurso && recurso.max - (+(ficha.res || {})[recurso.id] || 0) < 1) return;
      vis.add(x.n);
      O.push({ n: x.n, d: d + (recurso ? ' · gasta 1 uso' : ''), fx, res: recurso && recurso.id, ...(ac ? { ac: 1 } : {}) });
    };
  reacaoDeCaracteristica(ficha, contas, dano, ataque, ev, busca, ele, ca, opcoes, add);
  if (token) {
    const A_ = opcoesDeAjuda(token, token, { v: dano, tipo, q: ataque, de });
    A_.forEach(o => {
      if (!vis.has(o.n)) {
        vis.add(o.n);
        O.push(o);
      }
    });
  }
  if (
    temTalento(ficha, ['duelista', 'duelista14']) &&
    ataque &&
    ataque.c !== false &&
    ev(contas.pb) &&
    (ficha.armas || []).some(w => w.ativa !== false && (w.flag === 'f' || ARMAS_DE_ACUIDADE.includes(armaBase(w))))
  )
    O.push({ n: 'Duelista Defensivo', d: `CA ${ca + contas.pb} contra ${ataque.t}: o ataque erra`, fx: () => 0, ac: 1 });
  poeAparar(ficha, contas, ataque, O, recursos);
  const E_ = ele && magiaMaisBarata(ficha, contas, 'absorver elementos');
  if (E_)
    O.push({
      n: 'Absorver Elementos',
      d: 'resistência a ' + tipo + ': ' + Math.floor(dano / 2) + ' · gasta ' + E_.tx,
      fx: y => ({ v: Math.floor(y / 2), tx: `seu próximo acerto corpo a corpo causa +${E_.lv}d6 ${tipo}` }),
      mag: E_
    });
  const I_ = ataque && ataque.s && MAPA.toks.has(ataque.s) && magiaMaisBarata(ficha, contas, 'repreensão infernal');
  if (I_) O.push({ n: 'Repreensão Infernal', d: 'sofre o dano e revida contra ' + nomeVisto(MAPA.toks.get(ataque.s)), fx: y => y, depois: I_.i });
  const ira = iraDaTempestadeOpcao(ficha, contas, ataque); // 40-ficha/192
  if (ira) O.push(ira);
  const defesa = inspiracaoDefesaOpcao(token, contas, ataque); // 40-ficha/192
  if (defesa) O.push(defesa);
  O.push(...reacoesDaSubclasse(ficha, contas)); // Fuga Nebulosa, Campo Protetor (40-ficha/198)
  if (typeof reacoesDosLivros === 'function') O.push(...reacoesDosLivros(ficha, contas, ataque)); // 40-ficha/208
  if (typeof reacoesDeSubclasses14b === 'function') O.push(...reacoesDeSubclasses14b(ficha, contas, ataque, dano)); // Deflexão Arcana... (40-ficha/203)
  if (typeof reacoesDaEspecie === 'function') O.push(...reacoesDaEspecie(ficha, contas, ataque)); // Pedra e Tempestade do golias (40-ficha/199)
  if (typeof reacoesDasSubclasses14A === 'function') O.push(...reacoesDasSubclasses14A(ficha, contas, token, dano, tipo, ataque)); // 40-ficha/202
  return O.filter(o => modoDaReacao(ficha, o.n) !== 'n');
}
/* opções de monstro, para o mestre */
