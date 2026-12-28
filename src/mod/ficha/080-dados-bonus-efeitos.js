/* ataques mágicos corpo a corpo que o alcance do livro ("Pessoal", "9 m") esconde: sem desvantagem com inimigo colado. arremesso: a mão solta
   a chama a essa distância (em 2014, 9 m: 10-nucleo/010) */
const ALCANCE_DO_ATAQUE_MAGICO = {
  'chicote de espinhos': { t: 'cac', n: 9 },
  'toque vampírico': { t: 'cac', n: 1.5 },
  'lâmina flamejante': { t: 'cac', n: 1.5 },
  'lâmina sombria': { t: 'cac', n: 1.5 },
  'selvageria primal': { t: 'cac', n: 1.5 },
  'produzir chamas': { t: 'dist', r: [18, 18] },
  'coroa de estrelas': { t: 'dist', r: [36, 36] }
};
function alcanceMagia(d) {
  const proprio = d && ALCANCE_DO_ATAQUE_MAGICO[String(d.n || '').toLowerCase()];
  if (proprio) return d.arremesso ? { t: 'dist', r: [d.arremesso, d.arremesso] } : { ...proprio };
  const s = String((d && d.a) || '');
  if (/toque/i.test(s)) return { t: 'cac', n: 1.5 };
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return { t: 'dist', r: m ? [numeroDoAlcance(m[1]), numeroDoAlcance(m[1])] : null };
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
  if (temAmuleto(ficha)) V.v.push('Lembranças dos Mortos'); // 40-ficha/245
  return V;
};
async function morteRola() {
  const ficha = minhaFicha();
  if (!ficha || (+ficha.pv.atual || 0) > 0) return;
  ficha.morte = ficha.morte || { s: 0, f: 0 };
  const t = meuTokenNaCena(),
    V = vantagemDaEspecie(ficha, t ? vantagemNoTeste(t, 'sv', '') : { v: [], d: [], pen: 0, dd: [] }),
    modo = juntaVantagem(V, modoDoD20 === 1, modoDoD20 === -1),
    primeiro = typeof d20DaFicha === 'function' ? d20DaFicha(ficha) : sorteiaFace(20), // Sortudo do halfling (40-ficha/199)
    segundo = modo ? (typeof d20DaFicha === 'function' ? d20DaFicha(ficha) : sorteiaFace(20)) : primeiro,
    extras = rolaDadosExtras(V.dd);
  let natural = modo > 0 ? Math.max(primeiro, segundo) : Math.min(primeiro, segundo),
    tot = natural + V.pen + extras.v,
    texto;
  if (natural === 1 || (natural !== 20 && tot < 10)) {
    const outro = modo ? Math.max(primeiro, segundo) : null;
    const chance = await inspiracaoNaFalha(ficha, { nat: natural, outro, modo }, `Teste contra a morte: <b>${tot}</b>, precisava de 10.`); // mod/mesa/130
    if (chance) {
      extras.txt = [extras.txt, `Inspiração: d20[${chance.novo}]`].filter(Boolean).join(' · ');
      natural = chance.nat;
      tot = natural + V.pen + extras.v;
    }
  }
  if (natural === 20) {
    ficha.pv.atual = 1;
    ficha.morte = { s: 0, f: 0 };
    texto = 'Recupera 1 PV e acorda!';
  } else if (natural === 1) {
    ficha.morte.f = Math.min(falhasQueMatam(ficha), ficha.morte.f + 2);
    texto = 'Duas falhas';
  } else if (tot >= 10) {
    ficha.morte.s = Math.min(3, ficha.morte.s + 1);
    texto = 'Sucesso';
  } else {
    ficha.morte.f = Math.min(falhasQueMatam(ficha), ficha.morte.f + 1);
    texto = 'Falha';
  }
  if (ficha.morte.f >= falhasQueMatam(ficha)) texto += ' · 💀 morreu';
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
  'ossos da terra',
  'armadilha explosiva'
]);
const semMetade = n => SEM_METADE.has(String(n || '').toLowerCase());
/* o que sofre quem passa na salvaguarda: false nada, true metade, 2 o dano todo */
const metadeNoSucesso = (nv, n, d) => (d && d.met ? d.met : String(n || '').toLowerCase() === 'prisão mental' ? 2 : nv > 0 && !semMetade(n));
const zonaDe = (d, sp) => EFEITOS_DAS_ZONAS[String((d && d.n) || (sp && sp.nome) || '').toLowerCase()] || null;
function zonaMolde(ficha, magiaDoLivro, magia, st, kind, dm) {
  if (!SESSAO || !regraLigada('zon') || !magiaDoLivro || (/instant/i.test(magiaDoLivro.dur || '') && !(zonaDe(magiaDoLivro, magia) || {}).fica)) return null;
  const doLivro = zonaDe(magiaDoLivro, magia),
    mt = meuTokenNaCena(),
    zona = { n: magia.nome, src: mt ? mt.id : null, tr: [] },
    D = duracaoDoEfeito(magiaDoLivro.dur);
  if (D) {
    zona.rest = D.n;
    zona.q = D.q;
    zona.anc = zona.src;
  }
  if (doLivro && doLivro.dura) {
    // chão que fica por um tempo depois de uma magia instantânea (Erupção Flamejante)
    zona.rest = doLivro.dura.n;
    zona.q = doLivro.dura.q;
    zona.anc = zona.src;
  }
  if (magiaDoLivro.conc) {
    zona.conc = 1;
    zona.mag = magia.nome;
  }
  if (!doLivro) return zona;
  ['em', 'op', 'dif', 'mov', 'cp', 'fica'].forEach(k => {
    if (doLivro[k]) zona[k] = 1;
  });
  if (doLivro.am) zona.am = 1; // Campo Antimagia (barreiraContraMagia) · bloco L
  if (doLivro.gi) zona.gi = +doLivro.gi; // Globo de Invulnerabilidade; num círculo maior, miraAreaDaMagia sobe · bloco L
  const w = String((ficha.sis === '2014' && doLivro.w14) || doLivro.w)
    .split(' ')
    .filter(Boolean);
  if (w.length) {
    const entrada = { w };
    const ig = ficha.tl ? marcasDaMagia(ficha, magiaDoLivro) : '';
    if (dm) entrada.dano = { expr: dm, tipo: magiaDoLivro.tipo || '', metade: metadeNoSucesso(+magia.nv, magiaDoLivro.n || magia.nome), mg: 1, ig };
    if (doLivro.auto || doLivro.depois || !(doLivro.sv || ATRIBUTO_DA_SIGLA[kind])) entrada.auto = 1;
    else {
      entrada.sv = doLivro.sv || ATRIBUTO_DA_SIGLA[kind];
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
  if (doLivro.camadas) zona.tr.push(...doLivro.camadas(ficha.sis === '2014', st.dc, ficha)); // Muralha Prismática
  zona.semSv = doLivro.semSv ? 1 : 0;
  zona.cast = doLivro.cast ? 1 : 0;
  return zona;
}
