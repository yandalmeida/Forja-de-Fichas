/* ---- dados e bônus vindos de efeitos, alcance e cobertura ---- */
/* efeito: da/ds = dado em ataques/salvaguardas, dc = dado em quem ataca o alvo, ca = bônus na CA, vel = multiplicador */
function ddRola(L, label) {
  let v = 0;
  const p = [];
  (L || []).forEach(([x, n]) => {
    if (label && String(label).includes(n)) return;
    try {
      const r = rollExpr(x);
      v += r.total;
      p.push(esc(n) + ' ' + (r.total < 0 ? '' : '+') + r.det);
    } catch (e) {}
  });
  return { v, txt: p.join(' · ') };
}
const ALC_D = {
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
  ALC_A = { Adaga: [6, 18], Azagaia: [9, 36], Machadinha: [6, 18], Lança: [6, 18], 'Martelo leve': [6, 18], Tridente: [6, 18] };
const alcArma = w => {
  const b = baseArma(w) || '',
    P = w.props || [];
  if (w.flag === 'r') return { t: 'dist', r: ALC_D[b] || null };
  return { t: 'cac', n: P.includes('alcance') || ARM_ALC.test(w.base || w.nome || '') ? 3 : 1.5, arr: ALC_A[b] || (P.includes('arremesso') ? [6, 18] : null) };
};
const alcNum = s => +String(s).replace(',', '.');
function alcMon(x) {
  const s = String((x && x.al) || (x && /^\s*Ataque/i.test(x.t || '') ? x.t.split(/Acerto/i)[0].replace(/^[^,]*,/, '') : '')),
    c = s.match(/alcance (\d+(?:,\d+)?)/i) || s.match(/^\s*(\d+(?:,\d+)?) m\s*$/i),
    d = s.match(/distância (\d+(?:,\d+)?)(?:\/(\d+(?:,\d+)?))?/i) || s.match(/(\d+(?:,\d+)?)\s*\/\s*(\d+(?:,\d+)?)/),
    r = d ? [alcNum(d[1]), alcNum(d[2] || d[1])] : null;
  return c ? { t: 'cac', n: alcNum(c[1]), arr: r } : r ? { t: 'dist', r } : null;
}
function alcMagia(d) {
  const s = String((d && d.a) || '');
  if (/toque/i.test(s)) return { t: 'cac', n: 1.5 };
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return { t: 'dist', r: m ? [alcNum(m[1]), alcNum(m[1])] : null };
}
const temTal = (f, L) => !!f && (f.tl || []).some(x => L.includes(x.k));
const MAG_EXTRA = new Set([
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
const ZON = {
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
  'muralha de fogo': { w: 'ent fim', depois: 1 },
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
  escuridão: { w: '' }, // a zona escurece a área: quem está dentro ou do outro lado não é visto (NEV_RX, 20-mesa/060)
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
const metadeDe = (nv, n, d) => (d && d.met ? d.met : String(n || '').toLowerCase() === 'prisão mental' ? 2 : nv > 0 && !semMetade(n));
const zonaDe = (d, sp) => ZON[String((d && d.n) || (sp && sp.nome) || '').toLowerCase()] || null;
function feitosDe(f) {
  const L = [];
  (f.classes || []).forEach(x => {
    const l = Math.min(30, +x.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(f, x, i).forEach(z => L.push({ n: z.n, t: String(z.t || ''), c: x.c, l, k: z.k }));
      } catch (e) {
        break;
      }
    }
  });
  (f.feats || []).forEach(z => {
    if (z && z.n && feVale(f, z)) L.push({ n: z.n, t: String(z.t || ''), c: /^[cs]:/.test(z.g || '') ? z.g.slice(2) : '', l: feNivel(f, z) });
  });
  return L;
}
const MAG_EN_ = new Proxy(
  {},
  {
    get(o, k) {
      if (!o.__) o.__ = Object.fromEntries(Object.entries(MAG_EN).map(([a, b]) => [b.toLowerCase(), a.toLowerCase()]));
      return o.__[k];
    }
  }
);
/* espaço mais barato para uma magia */
function magBarata(f, c, nome) {
  const i = (f.magias || []).findIndex(
    m =>
      (q => q === nome || MAG_EN_[q] === nome)(
        String(m.nome || '')
          .trim()
          .toLowerCase()
      ) && m.prep !== false
  );
  if (i < 0) return null;
  const sp = f.magias[i],
    nv = +sp.nv || 1;
  if (sp.usos && +sp.usos.max > (+sp.usos.u || 0)) return { i, modo: 'uso', lv: nv, tx: 'uso sem espaço' };
  if (ehSw(f)) return swPoderBarato(f, c, i, nv);
  for (let L = nv; L <= 9; L++) if ((c.slots[L - 1] || 0) - (+f.slots[L] || 0) > 0) return { i, modo: 'slot', lv: L, tx: 'espaço de ' + L + 'º' };
  if (c.pact && c.pact.lv >= nv && c.pact.q - (+f.pactUsed || 0) > 0) return { i, modo: 'pact', lv: c.pact.lv, tx: 'espaço de pacto' };
  return null;
}
