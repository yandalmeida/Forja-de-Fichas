/* ================= COMBATE AUTOMÁTICO ================= */
/* Guardado no token (dados.eco e dados.efs). O app do mestre processa a virada dos turnos.
   cfg.eco = economia de ações · cfg.van = vantagem por condição · cfg.efx = efeitos e durações */
const cbOn = k => cbTrava() && cbCfg()[k] !== false;
const iniEntDe = t => (t ? iniEnts().find(e => entTem(e, t)) || null : null);
const condDe = t => (t ? mpInfo(t).cond : []);
const efsDe = t => (t && t.dados && t.dados.efs) || [];
const condNm = k => (MP_COND.find(c => c[0] === k) || [undefined, undefined, k])[2].split(' (')[0];
const mtTxt = n => String(Math.round(n * 10) / 10).replace('.', ',') + ' m';
const SEM_ACAO = ['incapacitado', 'atordoado', 'paralisado', 'petrificado', 'inconsciente', 'morto'];
const incapDe = t => {
  const L = condDe(t);
  return SEM_ACAO.find(k => L.includes(k)) || '';
};
/* surpresa: 2024 rola a iniciativa com desvantagem; 2014 não age, não anda nem reage até o fim do primeiro turno */
const surpDe = t => {
  const I = iniLigada() && iniObj(),
    e = I && iniEntDe(t);
  return !!(e && e.dados.sur && !(+(I.dados.tf || {})[e.id] || 0) && regraDe(t) === '2014');
};
const paraDe = t => incapDe(t) || (surpDe(t) ? 'surpreso' : '');
const exaDe = t => (condDe(t).includes('exausto') ? Math.max(1, +(t.dados || {}).exa || 1) : 0);
function regraDe(t) {
  const f = t && mpInfo(t).f;
  if (f) return f.sis === '2014' ? '2014' : '2024';
  const L = sesMembros.map(m => mpFicha(m.user_id).f).filter(Boolean);
  return L.length && L.every(x => x.sis === '2014') ? '2014' : '2024';
}
/* ataques bônus de característica que gastam um uso do recurso (o botão da ação bônus confere e gasta) */
const RES_DO_ATAQUE_BONUS = { 'Sacerdote da Guerra': ['sacerdote'] };
const tokDaFicha = () => {
  if (!SES || !MP.toks) return null;
  const f = F(),
    m = minhaFicha();
  return f && m && f.id === m.id ? aoeMeuTok() : null;
};

/* ---- economia de ações ---- */
/* a chave muda quando começa um turno da criatura: assim tudo volta sozinho, até a reação */
function ecoK(t) {
  const I = iniObj(),
    e = iniEntDe(t);
  if (!I || !I.dados || !I.dados.on || !e || MP.v2 === false) return null;
  return (I.dados.cid || 'x') + '|' + (+(I.dados.tt || {})[e.id] || 0);
}
function ecoDe(t) {
  const k = ecoK(t),
    e = ((t && t.dados) || {}).eco;
  return k && e && e.k === k ? e : { k };
}
function ecoSet(t, p) {
  const k = ecoK(t);
  if (!k || !mpPode(t)) return;
  fhEco(t, (t.dados || {}).eco, { ...ecoDe(t), ...p, k });
  return mpDadosSalva(t, { eco: { ...ecoDe(t), ...p, k } });
}
const ecoLig = t => !!(t && cbOn('eco') && iniLigada() && ecoK(t));
const ecoTemAc = e => (+e.ac || 0) < 1 + (+e.acx || 0);
function cbReacUsada() {
  const t = aoeMeuTok();
  return t && ecoK(t) ? !!ecoDe(t).re : CB.reac;
}
/* limites: ligado, ninguém passa da conta; o mestre pode liberar caso a caso */
const limOn = () => cbOn('eco') && cbCfg().lim !== false;
/* lê na ficha quantos ataques a ação Atacar dá e de onde vêm os ataques de ação bônus */
const NUMX = { um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, cinco: 5, seis: 6 };
function contaAtq(n, t, lv) {
  n = String(n || '');
  t = String(t || '');
  let q = 0,
    m;
  if ((m = t.match(/^\s*(?:você\s+)?ataca (duas|três|tres|quatro|cinco|seis) vezes/i))) q = NUMX[m[1].toLowerCase()];
  else if ((m = t.match(/(dois|três|tres|quatro|cinco|seis) ataques (?:por|com a|na) ação/i))) q = NUMX[m[1].toLowerCase()];
  else if (/^ataque extra\b/i.test(n) && !/ação bônus|reação/i.test(t)) q = 2;
  if (q && (m = t.match(/\((três|quatro|cinco|seis) no (\d+)º\)/i)) && lv >= +m[2]) q = Math.max(q, NUMX[m[1].toLowerCase()]);
  return q;
}
const ATQI = {};
function atkInfo(f) {
  const k = f.id + '|' + (f.updatedAt || 0) + '|' + (f.nAtk || '') + '|' + (f.armas || []).length + '|' + (f.conc || ''); // a concentração muda os ataques bônus (Aljava Veloz)
  if (ATQI[f.id] && ATQI[f.id].k === k) return ATQI[f.id].v;
  const v14 = f.sis === '2014',
    lvT = nvF(f),
    L = [],
    bo = [];
  let n = 1,
    de = '',
    mais = 0;
  (f.classes || []).forEach(x => {
    const l = Math.min(30, +x.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(f, x, i).forEach(z => L.push([z.n, z.t, l]));
      } catch (e) {
        break;
      }
    }
  });
  (f.feats || []).forEach(z => {
    if (feVale(f, z)) L.push([z.n, z.t, feNivel(f, z)]);
  });
  (f.inv || []).forEach(z => {
    const I = (window.INV || {})[String(z).split('#')[0]];
    if (I) L.push([I.n, I.r, lvT]);
  });
  (f.tl || []).forEach(z => {
    const T = TL.T[z.k];
    if (T) L.push([T.n, T.r, lvT]);
  });
  L.forEach(([a, t, l]) => {
    const q = contaAtq(a, t, l);
    if (q > n) {
      n = q;
      de = a;
    }
    if (/um ataque a mais[^.]*ação (de Ataque|Atacar)/i.test(t || '')) mais = 1;
    if (
      /ataque[^.;]{0,60}(como|com (a|sua)?) ?ação bônus|ação bônus:?,? (faz )?(um )?ataque\b/i.test(t || '') &&
      !/fera|familiar|dragão (faz|ataca|para)|provocar ataques/i.test(t || '') &&
      !bo.some(b => b.n === a) &&
      !/^Artes Marciais$/i.test(a)
    )
      bo.push({ n: a, q: 1, ...(RES_DO_ATAQUE_BONUS[a] ? { res: RES_DO_ATAQUE_BONUS[a] } : {}) });
  });
  n += mais;
  const b = w => baseArma(w) || '',
    leve = w => (w.props || []).includes('leve') || W_LEVE.includes(b(w)),
    Lv = (f.armas || []).filter(w => leve(w) && (!v14 || w.flag !== 'r')),
    qt = Lv.reduce((a, w) => a + Math.max(1, +w.q || 1), 0);
  if (qt > 1) {
    let ta = false;
    try {
      ta = !v14 && Lv.some(w => /talho/i.test(JSON.stringify(maestDe(f, w.nome, w) || '')));
    } catch (e) {}
    if (ta) {
      n++;
      de = [de, 'Talho'].filter(Boolean).join(' + ');
    } else bo.unshift({ n: 'Segunda arma leve', q: 1 });
  }
  // Aljava Veloz: enquanto concentra nela, a ação bônus faz dois ataques com arco ou besta
  if (/^aljava veloz$/i.test(f.conc || '') && (f.armas || []).some(w => /arco|besta/i.test(baseArma(w) || w.nome || '')))
    bo.unshift({ n: 'Aljava Veloz', q: 2 });
  const mg = (f.classes || []).find(x => x.c === 'monge');
  if (mg) {
    bo.unshift({ n: 'Artes Marciais', q: 1 });
    if (+mg.n >= 2) bo.unshift({ n: 'Rajada de Golpes', q: !v14 && +mg.n >= 10 ? 3 : 2, res: ['foco', 'ki'] });
  }
  if (+f.nAtk > 0) {
    n = Math.min(20, +f.nAtk);
    de = 'ajustado na ficha';
  }
  const v = { n, de, bo: bo.slice(0, 5) };
  ATQI[f.id] = { k, v };
  return v;
}
const nAtaques = f => atkInfo(f).n;
/* monstros: soma o que está em Ataques Múltiplos */
function monMulti(m) {
  const multi = a => /ataques? m[uú]ltiplos|multiataque/i.test(a.n || '');
  const x = ((m && m.ac) || []).find(multi) || ((m && m.tr) || []).find(multi); // invocações e companheiro guardam nos traços
  if (!x) return { n: 1, usa: false };
  const t = String(x.t || '')
    .split('.')[0]
    .split(/,? ou (?=faz|dois|duas|três|quatro)/i)[0];
  let n = 0;
  (t.match(/\b(um|uma|dois|duas|três|quatro|cinco|seis)(?= (?:ataques?|de|com) ?)/gi) || []).forEach(q => (n += NUMX[q.toLowerCase()] || 0));
  return { n: n || 99, usa: /\busa\b|pode usar/i.test(x.t || '') };
}
function ecoGasta(g, t) {
  t = t || aoeMeuTok();
  if (!g || !t || !ecoK(t)) return;
  const e = ecoDe(t);
  if (g.tp === 'atkc') {
    ecoSet(t, { atq: Math.max(0, (+e.atq || 0) - 1) });
    return;
  }
  if (g.tp === 'atk') {
    const i = mpInfo(t);
    ecoSet(t, { ac: (+e.ac || 0) + 1, atq: (i.f && !ehCpr(i.f) ? nAtaques(i.f) : i.mon ? monMulti(i.mon).n : 100) - 1 });
    return;
  }
  if (g.tp === 'ac') ecoSet(t, { ac: (+e.ac || 0) + 1 });
  else if (g.tp === 'bo') ecoSet(t, { bo: 1, ...(g.q > 1 ? { atq: (+e.atq || 0) + g.q - 1 } : {}) });
  else if (g.tp === 'usa') ecoSet(t, { mu: 1 });
  else if (g.tp === 're') ecoSet(t, { re: 1 });
}
/* regra de Recarga: eco.rcs = armas com Recarga já disparadas nesta ação */
const temRecarga = (f, w) =>
  !!w &&
  ((w.props || []).length ? w.props.includes('recarga') : wpProps(baseArma(w) || '').includes('recarga')) &&
  !/ignora (a )?recarga|sem recarga/i.test(w.obs || '') &&
  !(temTal(f, ['besteiro', 'besta14']) && /besta/i.test(baseArma(w) || w.nome)) &&
  !(temTal(f, ['t_atirador', 't_atirador_14']) && /pistola|mosquete|rifle|arma de fogo/i.test((baseArma(w) || '') + ' ' + w.nome));
function recPode(f, w, go) {
  const t = tokDaFicha();
  if (CB.recJa) {
    CB.recJa = false;
    return true;
  }
  if (!cbTrava() || !cbLig('rec') || !ecoLig(t) || !iniVezTok(t) || CB.viaReac || !temRecarga(f, w)) return true;
  const e = ecoDe(t);
  if (!((+e.atq || 0) > 0) || (e.rcs || []).filter(n => n === w.nome).length < Math.max(1, +w.q || 1)) return true;
  CB.rec = { go, t: t.id };
  modal(
    `<h3>🔫 ${esc(w.nome)} precisa recarregar</h3><p>Armas com Recarga disparam uma vez por ação. Você ainda tem ${+e.atq} ataque(s) nesta` +
      ` ação para usar com outra arma.</p>` +
      (`<div style="display:grid;gap:8px">${ecoTemAc(e) ? '<button class="btn pri" data-a="recvai" data-v="nova">Usar outra ação para disparar</button>' : ''}${SES.souMestre || !limOn() ? '<button class="btn" data-a="recvai" data-v="livre">Disparar mesmo assim</button>' : ''}<button` +
        ` class="btn ghost" data-a="fechamodal">Escolher outra arma</button>`) +
      `</div>`
  );
  return false;
}
function recMarca(g, f, w) {
  const t = tokDaFicha();
  if (!g || !t || !ecoK(t) || (g.tp !== 'atk' && g.tp !== 'atkc')) return;
  const a = g.tp === 'atkc' ? ecoDe(t).rcs || [] : [],
    n = temRecarga(f, w) ? [...a, w.nome] : a;
  if (n.length || (ecoDe(t).rcs || []).length) ecoSet(t, { rcs: n });
}
/* pede uma ação. cb(g) roda quando puder seguir; g diz o que gastar (null = nada) */
function ecoPede(tp, cb, o = {}) {
  const t = o.src || aoeMeuTok();
  if (CB.livre) {
    CB.livre = false;
    cb(null);
    return;
  }
  if (!tp || !ecoLig(t)) {
    cb(null);
    return;
  }
  if (sesCpr(SES)) {
    const e = ecoDe(t);
    if (ecoTemAc(e)) {
      cb({ tp: 'ac' });
      return;
    }
    if (SES.souMestre || !limOn()) {
      sesAvisoTxt('⚠ ' + mpInfo(t).nome + ' já usou a ação neste turno.');
      cb(null);
      return;
    }
    sesAvisoTxt('⏳ Você já usou a ação deste turno. Em Cyberpunk cada turno tem 1 ação e 1 movimento.');
    return;
  }
  const M = SES.souMestre,
    e = ecoDe(t),
    inc = paraDe(t),
    i = mpInfo(t),
    quem = i.nome,
    lim = limOn(),
    meuT = t.membro === SBuser.id,
    fora = M && !iniVezTok(t) && tp !== 're';
  if (fora) tp = 're'; /* mestre agindo fora da vez da criatura = reação */
  const temA = (+e.atq || 0) > 0,
    mm = !t.membro && i.mon ? monMulti(i.mon) : null;
  const g =
    tp === 'atk'
      ? temA
        ? { tp: 'atkc' }
        : ecoTemAc(e)
          ? { tp: 'atk' }
          : null
      : tp === 'ac'
        ? mm && (+e.ac || 0) > 0 && mm.usa && !e.mu
          ? { tp: 'usa' }
          : mm && (+e.ac || 0) > 0 && temA
            ? { tp: 'atkc' }
            : ecoTemAc(e)
              ? { tp }
              : null
        : tp === 'bo'
          ? e.bo
            ? null
            : { tp }
          : e.re
            ? null
            : { tp };
  if (g && !inc) {
    if (fora) sesAvisoTxt('⚡ ' + quem + ' usou a reação.');
    cb(g);
    return;
  }
  if (!lim && M) {
    sesAvisoTxt(
      inc
        ? '⚠ ' + quem + ' está ' + condNm(inc) + ' e não poderia agir.'
        : '⚠ ' + quem + ' já usou ' + { atk: 'a ação', ac: 'a ação', bo: 'a ação bônus', re: 'a reação' }[tp] + ' neste turno.'
    );
    cb(g);
    return;
  }
  const f = meuT ? minhaFicha() : i.f,
    c = f && calc(f),
    su = meuT && f && allRes(f, c).find(x => x.id === 'surto'),
    sl = su ? su.max - (+(f.res || {}).surto || 0) : 0,
    acao = tp === 'atk' || tp === 'ac',
    A_ = f ? atkInfo(f) : { bo: [] },
    bos = tp === 'atk' && !e.bo ? A_.bo : [];
  CB.eco = { cb, tp, t: t.id, bos };
  const tit = inc ? (M ? quem + ' está ' : 'Você está ') + condNm(inc) : acao ? 'Ação já usada' : tp === 'bo' ? 'Ação bônus já usada' : 'Reação já usada';
  const txt = inc
    ? 'Nessa condição não dá para usar ações, ações bônus nem reações.'
    : acao
      ? tp === 'atk'
        ? 'Todos os ataques da ação deste turno já foram feitos.'
        : 'A ação deste turno já foi gasta.'
      : tp === 'bo'
        ? 'Só dá para usar uma ação bônus por turno.'
        : 'Ela volta no começo do próximo turno.';
  const bt = (v, n, pri, k) =>
    `<button class="btn${pri ? ' pri' : ''}" data-a="ecoesc" data-v="${v}"${k !== undefined ? ` data-k="${k}"` : ''} style="width:100%">${n}</button>`;
  modal(
    `<h3>⏳ ${esc(tit)}</h3><p>${txt}</p><div style="display:grid;gap:8px">${!inc ? bos.map((b, k) => bt('bo', '✦ ' + esc(b.n) + ' (' + b.q + ' ataque' + (b.q > 1 ? 's' : '') + ', ação bônus)', !k, k)).join('') : ''}${!inc && acao && !e.bo && !bos.length ? bt('bo', tp === 'atk' ? 'Atacar com a ação bônus (se uma habilidade permitir)' : 'Usar como ação bônus (se uma habilidade permitir)') : ''}${!inc && sl > 0 && acao ? bt('surto', '⚡ Surto de Ação (' + sl + ' restante' + (sl > 1 ? 's' : '') + ')') : ''}${!inc && acao && (M || !lim) ? bt('acx', 'Dar uma ação extra (Acelerar, item…)') : ''}${M || !lim ? bt('livre', M ? '🔓 Liberar desta vez' : 'Fazer mesmo assim, sem gastar nada') : '<p class="mute" style="margin:0;font-size:13px">Tem uma ação extra por magia ou item? ' + 'O mestre pode liberar no painel de combate.</p>'}<button` +
      ` class="btn ghost" data-a="fechamodal">Cancelar</button>` +
      `</div>`
  );
}
/* tempo de conjuração → tipo de ação */
const ecoMagTp = d => {
  const t = String((d && d.t) || 'Ação');
  return /rea[çc]/i.test(t) ? 're' : /b[ôo]nus/i.test(t) ? 'bo' : /^\s*(1\s*)?a[çc][ãa]o/i.test(t) ? 'ac' : null;
};
/* deslocamento que vale agora */
function velDe(t) {
  const i = mpInfo(t),
    c = t.membro ? mpFicha(t.membro).c : null;
  let v = 0;
  if (SES && sesCpr(SES)) {
    const L = i.cond || [];
    if (L.includes('morto')) return { v: 0, mot: 'Morto' };
    if (L.includes('agarrado')) return { v: 0, mot: 'Agarrado' };
    if (L.includes('caido')) return { v: 0, mot: 'Caído: use Levantar' };
    const vc = montDe(t);
    if (vc && vc.dados && vc.dados.veic) return { v: (+vc.dados.mov || 20) * 2, mot: 'Dirigindo ' + mpInfo(vc).nome + ' (MOV do veículo)' };
    const mv = c && c.at ? c.at.mov : +(t.dados || {}).mov || 5;
    return { v: mv * 2, mot: c && c.ferido === 'mortal' ? 'Mortalmente ferido (−6 MOV)' : '' };
  }
  if (c) v = Math.max(+c.desl || 0, +c.voo || 0);
  else if (i.mon) v = Math.max(0, ...(String(i.mon.desl || '').match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.')));
  if (!v && +(t.dados || {}).desl) v = +t.dados.desl;
  if (!v) v = 9;
  efsDe(t).forEach(e => {
    if (+e.vv) v = Math.max(v, +e.vv);
  });
  const L = i.cond,
    r14 = regraDe(t) === '2014',
    z = ['agarrado', 'contido', 'paralisado', 'petrificado', 'inconsciente', 'morto', ...(r14 ? ['atordoado'] : [])].find(k => L.includes(k));
  if (z) return { v: 0, mot: condNm(z) };
  if (surpDe(t)) return { v: 0, mot: 'Surpreso' };
  for (const e of efsDe(t)) {
    if (e.vel0) return { v: 0, mot: e.n };
    if (e.vel) v *= +e.vel;
    if (+e.vp) v += +e.vp;
  }
  const chocado = L.includes('chocado'); // SW5e: metade do deslocamento
  if (chocado) v /= 2;
  const x = exaDe(t);
  if (x) {
    if (r14) {
      if (x >= 5) return { v: 0, mot: 'Exausto ' + x };
      if (x >= 2) return { v: v / 2, mot: 'Exausto ' + x };
    } else return { v: Math.max(0, v - 1.5 * x), mot: 'Exausto ' + x };
  }
  return { v, mot: chocado ? 'Chocado' : '' };
}
const movLim = t => velDe(t).v * (1 + (+ecoDe(t).dx || 0));
/* quanto custa cada quadrado: rastejar e arrastar alguém somam 1 cada */
const tamPos = t => {
    const x = +t.tam || 1;
    return x < 1 ? 0 : x < 2 ? 1 : x < 3 ? 2 : x < 4 ? 3 : 4;
  },
  movArr = t => ctPreso(t).some(x => tamPos(t) - tamPos(x) < 2);
const movK = t => 1 + (condDe(t).includes('caido') ? 1 : 0) + (movArr(t) ? 1 : 0);
/* trechos do caminho: P = pontos já marcados, do começo até a última curva */
const movSegs = (t, x0, y0, P) => {
  const L =
      P && P.length
        ? [...P, [t.x, t.y]]
        : [
            [x0, y0],
            [t.x, t.y]
          ],
    S = L.slice(1)
      .map((b, i) => [...L[i], ...b])
      .filter(s => Math.hypot(s[2] - s[0], s[3] - s[1]) > 1);
  return S.length ? S : [[x0, y0, t.x, t.y]];
};
const cruzaMuro = (x0, y0, x1, y1, a) =>
  muros(a).some(o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && cruza([x0, y0], [x1, y1], o.dados.pts[i - 1], p)));
const muroSegura = t => !!SES && !SES.souMestre && cbOn('par') && plB(t) === 'material' && muros(andDe(t)).length > 0;
/* volta até o último quadrado antes da parede */
function paredeCorta(t, sx, sy, x, y) {
  if (!cruzaMuro(sx, sy, x, y)) return [x, y];
  const n = Math.ceil(Math.hypot(x - sx, y - sy) / (mpCel() / 4));
  for (let k = n - 1; k > 0; k--) {
    const q = { x: sx + ((x - sx) * k) / n, y: sy + ((y - sy) * k) / n, tam: t.tam };
    mpSnap(q);
    if (!cruzaMuro(sx, sy, q.x, q.y)) return [q.x, q.y];
  }
  return [sx, sy];
}
/* curva: parar um instante com o token (ou tecla Q) prende o trecho; voltar ao começo limpa */
function dragPonto() {
  const D = MP.drag,
    t = D && MP.toks.get(D.id);
  if (!t || !D.moved) return;
  const q = { x: t.x, y: t.y, tam: t.tam };
  mpSnap(q);
  const S = D.P[D.P.length - 1];
  if (Math.hypot(q.x - S[0], q.y - S[1]) < mpCel() * 0.5) return;
  if (muroSegura(t) && cruzaMuro(S[0], S[1], q.x, q.y)) return;
  D.gasto = (D.gasto || 0) + movDist(t, S[0], S[1], q.x, q.y);
  D.P.push([q.x, q.y]);
  D.sx = q.x;
  D.sy = q.y;
  if (D.r !== undefined && isFinite(D.r)) {
    D.r = movRaio(t, D.gasto);
    movCaixa({ r: D.r, x0: D.sx, y0: D.sy }, t);
  }
  if (navigator.vibrate)
    try {
      navigator.vibrate(20);
    } catch (e) {}
  mpReguaRender();
}
function dragLimpa() {
  const D = MP.drag,
    t = D && MP.toks.get(D.id);
  if (!t) return;
  D.P = [[D.x0, D.y0]];
  D.sx = D.x0;
  D.sy = D.y0;
  D.gasto = 0;
  if (D.r !== undefined && isFinite(D.r)) {
    D.r = movRaio(t);
    movCaixa({ r: D.r, x0: D.sx, y0: D.sy }, t);
  }
  mpReguaRender();
}
/* quem está agarrado vai junto */
function levaPreso(t, dx, dy) {
  if (Math.hypot(dx, dy) < 1) return;
  ctPreso(t).forEach(x => {
    if (mpPode(x)) segue(x, dx, dy);
    else condPede([x.id], [], 'Arrastado por ' + mpInfo(t).nome, { src: t.id, seg: [Math.round(dx), Math.round(dy)] });
  });
}
function segue(t, dx, dy) {
  const x0 = t.x,
    y0 = t.y;
  t.x = Math.max(0, Math.min(mpW(), t.x + dx));
  t.y = Math.max(0, Math.min(mpH(), t.y + dy));
  movGrava(t);
  zonaAndou(t, x0, y0);
}
/* ---- montar e desmontar ---- */
function montPode(r, m) {
  if (!r || !m || r === m || montDe(m) || montDe(r) || cavDe(r) || andDe(r) !== andDe(m)) return false;
  const c = cavDe(m);
  if (c && c !== r) return false;
  const tm = +m.tam || 1,
    tr = +r.tam || 1,
    veic = !!(m.dados && m.dados.veic);
  /* no Cyberpunk a "montaria" é um veículo, de qualquer tamanho */ if (SES && sesCpr(SES) && !veic) return false;
  if (!veic && (tm < 2 || tm <= tr)) return false;
  const pv = mpInfo(m).pv;
  if (pv && pv[1] > 0 && pv[0] <= 0) return false;
  const F_ = r.membro ? mpFicha(r.membro) : {};
  if (!(SES.souMestre || mpPode(m) || (F_.f && m.dados && m.dados.corcelDe === F_.f.id))) return false;
  return Math.max(Math.abs(r.x - m.x), Math.abs(r.y - m.y)) / mpCel() - (tm + tr) / 2 <= 0.3;
}
/* custo de montar/desmontar no turno: metade do deslocamento; -1 = não sobra */
function montCusto(r) {
  if (SES && sesCpr(SES)) return 0;
  if (!ecoLig(r) || !iniVezTok(r) || (SES.souMestre && r.membro && r.membro !== SBuser.id)) return 0;
  const h = velDe(r).v / 2,
    ja = +ecoDe(r).mv || 0;
  return movLim(r) - ja + 0.05 < h ? -1 : h;
}
function montLivre(r, m) {
  const c = mpCel(),
    tr = +r.tam || 1,
    D = ((tr + (+m.tam || 1)) / 2) * c,
    L = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ].map(([a, b]) => {
      const q = { x: m.x + a * D, y: m.y + b * D, tam: tr };
      mpSnap(q);
      q.x = Math.max(0, Math.min(mpW(), q.x));
      q.y = Math.max(0, Math.min(mpH(), q.y));
      return q;
    });
  const ocup = q =>
    [...MP.toks.values()].some(
      o =>
        o !== r &&
        o !== m &&
        andDe(o) === andDe(r) &&
        Math.abs(o.x - q.x) < (((+o.tam || 1) + tr) / 2) * c - 1 &&
        Math.abs(o.y - q.y) < (((+o.tam || 1) + tr) / 2) * c - 1
    );
  return L.find(q => !ocup(q) && !cruzaMuro(m.x, m.y, q.x, q.y, andDe(r))) || L.find(q => !ocup(q)) || L[0];
}
async function montar(r, m) {
  if (!r || !m || !mpPode(r)) return;
  if (!montPode(r, m)) {
    sesAvisoTxt('♞ ' + nomeVisto(m) + ' precisa estar ao lado, livre e ser maior que o cavaleiro.');
    return;
  }
  const h = montCusto(r);
  if (h < 0) {
    sesAvisoTxt('♞ Montar custa metade do deslocamento (' + mtTxt(velDe(r).v / 2) + ') e não sobra o bastante neste turno.');
    return;
  }
  if (h) ecoSet(r, { mv: (+ecoDe(r).mv || 0) + h });
  r.x = m.x;
  r.y = m.y;
  const p = mpDadosSalva(r, { mont: m.id });
  movGrava(r);
  mpFloat(r.id, '♞ Montou', '#f5d7a8');
  await p;
}
async function desmontar(r, o = {}) {
  if (!r || !mpPode(r)) return;
  const m = montDe(r);
  if (!o.cai) {
    const h = montCusto(r);
    if (h < 0) {
      sesAvisoTxt('♞ Desmontar custa metade do deslocamento (' + mtTxt(velDe(r).v / 2) + ') e não sobra o bastante neste turno.');
      return;
    }
    if (h) ecoSet(r, { mv: (+ecoDe(r).mv || 0) + h });
  }
  const q = m ? montLivre(r, m) : { x: r.x, y: r.y },
    p = { mont: undefined },
    cd = [...((r.dados || {}).cond || [])];
  if (o.cai && !cd.includes('caido')) {
    cd.push('caido');
    p.cond = cd;
  }
  r.x = q.x;
  r.y = q.y;
  const pr = mpDadosSalva(r, p);
  movGrava(r);
  if (!o.cai) mpFloat(r.id, '♞ Desmontou', '#f5d7a8');
  await pr;
}
async function montCai(r, m) {
  const nm = mpInfo(r).nome,
    mn = mpInfo(m).nome;
  await desmontar(r, { cai: 1 });
  show({
    label: 'Montaria caiu',
    total: '♞',
    det:
      `${esc(mn)} caiu a 0 PV e ${esc(nm)} foi ao chão (Caído). Com a reação, dá para cair de pé.<br><button class="btn sm pri" data-a="montpe"` +
      ` data-v="${esc(r.id)}" style="margin-top:8px">Cair de pé (reação)</button>`,
    fica: true
  });
}
/* montaria que some do mapa ou cai a 0 PV derruba o cavaleiro (só quem responde por ele grava) */
function montVigia() {
  if (!SES || MP.v2 === false) return;
  MP.montQ = MP.montQ || new Set();
  MP.toks.forEach(r => {
    const id = r.dados && r.dados.mont;
    if (!id || MP.montQ.has(r.id) || !montResp(r)) return;
    const m = MP.toks.get(id),
      fim = () => MP.montQ.delete(r.id);
    if (!m) {
      MP.montQ.add(r.id);
      mpDadosSalva(r, { mont: undefined }).finally(fim);
      sesAvisoTxt('♞ ' + mpInfo(r).nome + ' desmontou: a montaria saiu do mapa.');
      return;
    }
    const pv = mpInfo(m).pv;
    if (pv && pv[1] > 0 && pv[0] <= 0) {
      MP.montQ.add(r.id);
      montCai(r, m).finally(fim);
    }
  });
}
function montPainel(t, pode) {
  if (SES && sesCpr(SES)) return cpVeicPainel(t, pode);
  return corcelHTML(t, pode) + montPainel0(t, pode);
}
function montPainel0(t, pode) {
  if (MP.v2 === false) return '';
  const m = montDe(t),
    cv = cavDe(t);
  if (m)
    return (
      `<div class="mpmont">♞ Montado em <b>${esc(nomeVisto(m))}</b>${pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(t.id)}">Desmontar</button>` : ''}<button` +
      ` class="btn sm ghost" data-a="montsel" data-v="${esc(m.id)}">Selecionar montaria</button>` +
      `</div>`
    );
  if (cv)
    return (
      `<div class="mpmont">♞ Levando <b>${esc(nomeVisto(cv))}</b><button class="btn sm ghost" data-a="montsel" data-v="${esc(cv.id)}">Selecionar cavaleiro</button>` +
      `</div>`
    );
  if (!pode) return '';
  const L = [...MP.toks.values()].filter(x => (!x.oculto || SES.souMestre) && montPode(t, x));
  return L.length
    ? `<div class="mpmont">${L.map(x => `<button class="btn sm" data-a="montar" data-v="${esc(t.id)}" data-m="${esc(x.id)}">♞ Montar em ${esc(nomeVisto(x))}</button>`).join('')}</div>`
    : '';
}
/* Encontrar Montaria: cria (ou renova) o corcel ao lado do conjurador */
const COR_T = {
  cel: ['Celestial', 'radiante', 'Toque Curativo', '✨', 'Cura 2d8 + o círculo da magia em uma criatura a até 1,5 m do corcel.'],
  fey: ['Feérico', 'psíquico', 'Passo Feérico', '🌀', 'Teleporta o corcel, com o cavaleiro, para um ponto a até 18 m.'],
  dem: [
    'Infernal',
    'necrótico',
    'Olhar Funesto',
    '👁',
    'Uma criatura a até 18 m faz SAB contra a sua CD de magia ou fica Amedrontada até o fim do seu próximo turno.'
  ]
};
/* Encontrar Montaria (2024): escolher o tipo do corcel antes de ele surgir */
function corcelTipoHTML(f, lv) {
  return (
    `<h3>♞ Que corcel atende ao chamado?</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Corcel sobrenatural do ${lv}º círculo:` +
    ` CA ${10 + lv}, ${5 + 10 * lv} PV, 18 m de deslocamento${lv >= 4 ? ' e 18 m de voo' : ''}. Investida: ataque com o seu bônus de magia,` +
    ` 1d8+${lv} de dano do tipo do corcel. Cada tipo tem uma ação bônus que volta no descanso longo.</p>` +
    `<div class="grid" style="display:grid;gap:8px">${Object.entries(COR_T)
      .map(
        ([k, x]) =>
          `<button class="btn${f.corcelTipo === k ? ' pri' : ''}" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px"` +
          ` data-a="corceltipo" data-v="${k}" data-l="${lv}">` +
          `<b>${x[3]} ${x[0]}</b> · dano ${x[1]}<br><small class="mute">${esc(x[2])}: ${esc(x[4])}</small></button>`
      )
      .join('')}</div>`
  );
}
async function corcelCria(f, lv, tipo) {
  const eu = aoeMeuTok();
  if (!SES || !eu || MP.v2 === false || sesCpr(SES) || !$('#mapa')) return;
  lv = Math.max(2, +lv || 2);
  const v14 = f.sis === '2014',
    ca = v14 ? 11 : 10 + lv,
    pv = v14 ? 19 : 5 + 10 * lv,
    c = mpCel();
  if (!v14 && !COR_T[tipo]) {
    setTimeout(() => modal(corcelTipoHTML(f, lv)), 80);
    return;
  }
  let ex = {};
  if (!v14) {
    let st = { atk: 0, dc: 10 };
    try {
      const cc = calc(f),
        sp = (f.magias || []).find(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim())) || { cls: 'paladino' };
      st = spStats(f, cc, sp);
    } catch (e) {}
    ex = {
      corTipo: tipo,
      corLv: lv,
      corAtk: st.atk,
      corCd: st.dc,
      corUso: 0,
      voo: lv >= 4 ? 18 : undefined,
      aqr: { b: st.atk, d: '1d8+' + lv, tp: COR_T[tipo][1], al: 'cac' }
    };
    if (f.corcelTipo !== tipo)
      upd(g => {
        g.corcelTipo = tipo;
      });
  }
  const nome = 'Corcel ' + (v14 ? '' : COR_T[tipo][0] + ' ') + 'de ' + (f.nome || 'Paladino'),
    dd = { hp: pv, max: pv, ca, pub: true, corcelDe: f.id, desl: 18, ...ex },
    x = Math.max(0, Math.min(mpW(), eu.x + ((1 + (+eu.tam || 1)) / 2) * c)),
    y = eu.y;
  const velho = [...MP.toks.values()].find(t => t.dados && t.dados.corcelDe === f.id && mpPode(t));
  if (velho) {
    const q = { x, y, tam: velho.tam };
    mpSnap(q);
    velho.x = q.x;
    velho.y = q.y;
    movGrava(velho);
    await mpDadosSalva(velho, { hp: pv, max: pv, ca, cond: [], ...ex });
    if (f.tokImgCorcel && (MP.imgs[velho.id] || '') !== f.tokImgCorcel) mpTrocaImg(velho, f.tokImgCorcel);
  } else {
    const u = f.tokImgCorcel || tkGenDe(tkGenN('Cavalo'));
    if (!(await mpNovoTok({ dono: SBuser.id, nome, cor: '#a8683a', img: u, tam: 2, x, y, dados: { ...dd, cond: [], and: andDe(eu) || undefined } }))) return;
  }
  sesAvisoTxt(
    '♞ ' +
      nome +
      ' ' +
      (velho ? 'voltou' : 'surgiu') +
      ' ao seu lado: CA ' +
      ca +
      ', ' +
      pv +
      ' PV, 18 m de deslocamento' +
      (ex.voo ? ' e de voo' : '') +
      '. Toque no seu token para montar.'
  );
}
/* ações do corcel (2024): Investida pelo Atacar do token; a ação bônus do tipo volta no descanso longo */
/* Vínculo Vital (Encontrar Montaria de 2024): quando o cavaleiro recupera PV de uma magia de 1º círculo ou mais, o corcel recupera o mesmo se estiver a até 1,5 m */
function vinculoVital(ids, p, k) {
  if (!SES || !MP.toks) return;
  ids.forEach(id => {
    const T = MP.toks.get(id),
      F_ = T && T.membro && mpFicha(T.membro);
    if (!F_ || !F_.f) return;
    const S = [...MP.toks.values()].find(t => t.dados && t.dados.corcelDe === F_.f.id && t.dados.corTipo);
    if (!S || p.alvos.includes(S.id) || (p.foi || []).includes(S.id) || tokQuad(S, T) > 1 || (+S.dados.hp || 0) >= (+S.dados.max || 0)) return;
    const v = Math.floor(((p.vs || {})[id] ?? p.v) * (k || 1));
    if (v > 0) {
      danoAplica(S.id, v, '', 'Vínculo Vital', true);
      sesAvisoTxt('♞ Vínculo Vital: ' + nomeVisto(S) + ' recupera ' + v + ' PV junto com ' + nomeVisto(T) + '.');
    }
  });
}
function corcelHTML(t, pode) {
  const d = t.dados || {},
    x = COR_T[d.corTipo];
  if (!x) return '';
  return `<div class="mpmont">${x[3]} Corcel ${esc(x[0])} (${+d.corLv || 2}º) · ataque +${+d.corAtk || 0}, 1d8+${+d.corLv || 2} ${esc(x[1])}${pode ? `<button class="btn sm" data-a="coracao" data-v="${esc(t.id)}"${d.corUso ? ' disabled title="Volta no descanso longo"' : ''}>${esc(x[2])}${d.corUso ? ' (usado)' : ''}</button>` : ''}</div>`;
}
function corcelCav(m) {
  const c = cavDe(m);
  return (
    c ||
    [...MP.toks.values()].find(t => {
      const F_ = t.membro && mpFicha(t.membro);
      return F_ && F_.f && F_.f.id === (m.dados || {}).corcelDe;
    }) ||
    null
  );
}
async function corcelAcao(m) {
  const d = m.dados || {},
    k = d.corTipo,
    x = COR_T[k];
  if (!x || d.corUso) return;
  const lv = +d.corLv || 2,
    al = [...MP.alvos].map(id => MP.toks.get(id)).filter(a => a && a.id !== m.id),
    cav = corcelCav(m),
    m2 = +mpG().m || 1.5;
  if (k === 'cel') {
    const a = al.length === 1 ? al[0] : cav;
    if (!a) {
      sesAvisoTxt('Marque quem o corcel vai curar (a até 1,5 m).');
      return;
    }
    if (a !== cavDe(m) && tokQuad(m, a) > 1) {
      sesAvisoTxt(mpInfo(a).nome + ' está longe: o Toque Curativo alcança 1,5 m do corcel.');
      return;
    }
    const r = rollExpr('2d8+' + lv);
    await mpDadosSalva(m, { corUso: 1 });
    danoAplica(a.id, r.total, '', nomeVisto(m), true);
    show({ label: '✨ Toque Curativo', total: '+' + r.total, det: esc(mpInfo(a).nome + ' recupera ' + r.total + ' PV (2d8+' + lv + ').'), mudo: true });
    return;
  }
  if (k === 'dem') {
    if (al.length !== 1) {
      sesAvisoTxt('Marque um alvo para o Olhar Funesto (a até 18 m).');
      return;
    }
    const a = al[0];
    if (tokQuad(m, a) * m2 > 18) {
      sesAvisoTxt(mpInfo(a).nome + ' está a mais de 18 m do corcel.');
      return;
    }
    if (
      await svPedir({
        alvos: [a.id],
        at: 'sab',
        cd: +d.corCd || 10,
        nome: 'Olhar Funesto',
        cond: ['amedrontado'],
        ef: { src: (cav || m).id, n: 1, q: 'fim', anc: 'src' },
        src: m.id
      })
    )
      mpDadosSalva(m, { corUso: 1 });
    return;
  }
  MP.feyStep = m.id;
  sesAvisoTxt('🌀 Passo Feérico: toque no mapa onde o corcel deve aparecer (até 18 m). Toque no ' + 'próprio corcel para cancelar.');
}
async function corcelFey(m, w) {
  MP.feyStep = null;
  const m2 = +mpG().m || 1.5,
    q = { x: Math.max(0, Math.min(mpW(), w.x)), y: Math.max(0, Math.min(mpH(), w.y)), tam: m.tam };
  mpSnap(q);
  const dq = Math.max(Math.abs(q.x - m.x), Math.abs(q.y - m.y)) / mpCel();
  if (dq * m2 > 18 + 0.01) {
    sesAvisoTxt('Longe demais: o Passo Feérico vai até 18 m.');
    return;
  }
  m.x = q.x;
  m.y = q.y;
  mpTokPos(m);
  mpSend('mv', { id: m.id, x: m.x, y: m.y });
  await movGrava(m);
  await mpDadosSalva(m, { corUso: 1 });
  const c = cavDe(m);
  if (c) {
    c.x = m.x;
    c.y = m.y;
    mpTokPos(c);
    movGrava(c);
  }
  mpFloat(m.id, '🌀 Passo Feérico', '#a855f7');
  mpSend('fx', { tok: m.id, txt: '🌀 Passo Feérico', cor: '#a855f7' });
}
/* amedrontado não chega mais perto de quem causa o medo, se enxerga a criatura */
function medoDe(t, S) {
  if (!condDe(t).includes('amedrontado')) return null;
  for (const e of efsDe(t)) {
    const s = (e.cond || []).includes('amedrontado') && e.src !== t.id && MP.toks.get(e.src);
    if (!s || semVer(t, s)) continue;
    if (S.some(q => Math.hypot(q[2] - s.x, q[3] - s.y) < Math.hypot(q[0] - s.x, q[1] - s.y) - mpCel() * 0.25)) return s;
  }
  return null;
}
const movDist = (t, x0, y0, x1 = t.x, y1 = t.y) => {
  const q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / mpCel(),
    n = Math.abs(q - Math.round(q)) < 0.12 ? Math.round(q) : q;
  return (n * movK(t) + difExtra(t, x0, y0, x1, y1)) * (+mpG().m || 1.5);
};
async function movGrava(t) {
  mpTokPos(t);
  mpSend('mv', { id: t.id, x: t.x, y: t.y });
  const r = await tokCols(t.id, { x: t.x, y: t.y, atualizado: new Date().toISOString() });
  if (r && r.error) sesAvisoTxt('Não foi possível mover: ' + r.error.message);
}
/* até onde o token pode ser arrastado agora, em pixels (Infinity = sem limite) */
function movRaio(t, ja = 0) {
  if (!t || !limOn() || !ecoLig(t) || !iniVezTok(t) || (SES.souMestre && t.membro && t.membro !== SBuser.id)) return Infinity;
  const q = Math.max(0, movLim(t) - (+ecoDe(t).mv || 0) - ja) / (+mpG().m || 1.5) / movK(t);
  return (mpG().on && snapOn() ? Math.floor(q + 0.02) : q) * mpCel();
}
function movCaixa(d, t) {
  let b = $('#movBox');
  if (!d || !isFinite(d.r)) {
    if (b) b.remove();
    return;
  }
  const box = $('#mapaToks');
  if (!box) return;
  if (!b) {
    b = document.createElement('div');
    b.id = 'movBox';
    b.className = 'movbox';
    box.prepend(b);
  }
  const R_ = d.r + (mpCel() * Math.max(1, +t.tam || 1)) / 2;
  b.style.cssText = `left:${d.x0 - R_}px;top:${d.y0 - R_}px;width:${2 * R_}px;height:${2 * R_}px`;
}
/* depois de soltar o token: conta o movimento; false = segurou e perguntou */
function movConta(t, x0, y0, P) {
  if (!ecoLig(t) || !iniVezTok(t)) return true;
  const S = movSegs(t, x0, y0, P),
    alheio = SES.souMestre && !!t.membro && t.membro !== SBuser.id,
    d = S.reduce((a, s) => a + movDist(t, ...s), 0);
  if (d < 0.05) return true;
  if (!alheio && cbOn('efx')) {
    const s = medoDe(t, S);
    if (s) {
      const tx = '😨 ' + esc(nomeVisto(t)) + ' está amedrontado por ' + esc(nomeVisto(s)) + ' e não pode se aproximar.';
      sesAvisoTxt(tx);
      if (limOn() && !SES.souMestre) {
        t.x = x0;
        t.y = y0;
        mpTokPos(t);
        mpSend('mv', { id: t.id, x: t.x, y: t.y });
        return false;
      }
    }
  }
  const e = ecoDe(t),
    lim = movLim(t),
    ja = +e.mv || 0,
    ini = e.x0 == null ? { x0, y0 } : {};
  const oaL = [...new Set(S.flatMap(s => oaQuem(t, ...s)))],
    cabe = alheio || (SES.souMestre && !limOn()) || ja + d <= lim + 0.05 || (limOn() && lim - ja > 0.05 && ja + d <= lim + (+mpG().m || 1.5) * 0.6);
  if (cabe && oaL.length && (!SES.souMestre || t.membro === SBuser.id)) {
    const x = t.x,
      y = t.y;
    t.x = x0;
    t.y = y0;
    mpTokPos(t);
    mpSend('mv', { id: t.id, x: t.x, y: t.y });
    CB.mov = { t: t.id, x, y, x0, y0, S, d: limOn() ? Math.min(d, lim - ja) : d };
    modal(
      `<h3>⚡ Isso provoca ataque de oportunidade</h3><p>Você sai do alcance de <b>${oaL.map(E => esc(nomeVisto(E))).join(', ')}</b>, que pode` +
        ` atacar com a reação.</p>` +
        (`<div style="display:grid;gap:8px"><button class="btn pri" data-a="movok" data-v="oa">Mover mesmo assim</button>${(ecoTemAc(e) || acRapida(t, 'des') === 'bo') && !incapDe(t) ? '<button class="btn" data-a="movok" data-v="des">💨 Desengajar antes (gasta a ação' + (acRapida(t, 'des') === 'bo' ? ' bônus' : '') + ')</button>' : ''}<button` +
          ` class="btn ghost" data-a="fechamodal">Cancelar</button>`) +
        `</div>`
    );
    return false;
  }
  if (alheio || (SES.souMestre && !limOn()) || ja + d <= lim + 0.05 || (limOn() && lim - ja > 0.05 && ja + d <= lim + (+mpG().m || 1.5) * 0.6)) {
    const u = limOn() ? Math.min(lim, ja + d) : ja + d;
    ecoSet(t, { mv: u, ...ini });
    mpFloat(t.id, '👣 ' + mtTxt(u) + ' de ' + mtTxt(lim), ja + d > lim + 0.05 ? '#f87171' : '#7dd3fc');
    if (oaL.length) {
      oaAvisa(t, oaL);
      ecoSet(t, { x0: t.x, y0: t.y, mb: u });
    }
    S.forEach(s => movReage(t, ...s));
    levaPreso(t, t.x - x0, t.y - y0);
    return true;
  }
  const V = velDe(t),
    x = t.x,
    y = t.y,
    dash = V.v > 0 && (ecoTemAc(e) || acRapida(t, 'dash') === 'bo') && !incapDe(t) && ja + d <= lim + V.v + 0.05;
  t.x = x0;
  t.y = y0;
  mpTokPos(t);
  mpSend('mv', { id: t.id, x: t.x, y: t.y });
  CB.mov = { t: t.id, x, y, x0, y0, S, d };
  modal(
    `<h3>👣 ${V.v ? 'Movimento insuficiente' : 'Você não pode se mover'}</h3><p>${V.v ? `Esse caminho gasta <b>${mtTxt(d)}</b>${condDe(t).includes('caido') ? ' (rastejando custa mais)' : ''}${movArr(t) ? ' (arrastando alguém custa mais)' : ''} e` + ` restam <b>${mtTxt(Math.max(0, lim - ja))}</b>.` : `Seu deslocamento é 0: você está <b>${esc(V.mot)}</b>.`}</p>` +
      (`<div style="display:grid;gap:8px">${dash ? '<button class="btn pri" data-a="movok" data-v="dash">🏃 Usar ' + (sesCpr(SES) ? 'Correr' : 'Disparada') + ' (gasta a ação' + (acRapida(t, 'dash') === 'bo' ? ' bônus' : '') + ')</button>' : ''}${SES.souMestre || !limOn() ? `<button class="btn" data-a="movok" data-v="livre">${SES.souMestre ? '🔓 Liberar este movimento' : 'Mover mesmo assim'}</button>` : ''}<button` +
        ` class="btn ghost" data-a="fechamodal">Cancelar</button>`) +
      `</div>`
  );
  return false;
}
function atkLinha(t, e) {
  const i = mpInfo(t),
    A_ = i.f ? atkInfo(i.f) : null,
    mm = !A_ && i.mon ? monMulti(i.mon) : null,
    n = A_ ? A_.n : mm ? mm.n : 0;
  if (!n || n > 20) return '';
  const r = (+e.atq || 0) + (ecoTemAc(e) ? n : 0),
    tot = Math.max(n, r),
    pode = t.membro === SBuser.id;
  return `<div class="atkp" title="Ataques que ainda pode fazer neste turno com a ação"><span>Ataques ${r}/${tot}</span>${tot <= 8 ? Array.from({ length: tot }, (_, k) => `<i class="${k < r ? '' : 'g'}"></i>`).join('') : ''}${pode ? `<button class="x" data-a="natk" title="Corrigir a quantidade de ataques" aria-label="Corrigir a quantidade de ataques" style="font-size:12px">✎</button>` : ''}${A_ && A_.de ? `<small class="mute">${esc(A_.de)}</small>` : ''}${A_ && A_.bo.length && !e.bo ? `<small class="mute">✦ Com a ação bônus: ${esc(A_.bo.map(b => b.n + (b.q > 1 ? ' (' + b.q + ')' : '')).join(', '))}</small>` : ''}${e.rai && e.rai.q > 0 ? `<small>✨ ${esc(e.rai.n)}: ${e.rai.q} raio(s) restante(s)</small>` : ''}</div>`;
}
/* painel de ações, dentro da iniciativa */
/* turno de Cyberpunk: 1 ação de movimento (MOV × 2 m) + 1 ação. Correr gasta a ação e dá mais um movimento */
/* arma do token que mais precisa de munição (a de menos balas em proporção) */
function cpRecArma(t) {
  if (!t || !t.membro) return null;
  const F_ = mpFicha(t.membro),
    f = F_ && F_.f;
  if (!f || !ehCpr(f)) return null;
  return (f.cp.armas || []).filter(a => +a.cap > 0 && (+a.mun || 0) < +a.cap).sort((a, b) => (+a.mun || 0) / a.cap - (+b.mun || 0) / b.cap)[0] || null;
}
function cpEcoHTML(t, M) {
  const mv = iniVezTok(t),
    e = ecoDe(t),
    lim = movLim(t),
    V = velDe(t),
    resta = Math.max(0, lim - (+e.mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    acOk = ecoTemAc(e);
  const b = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(t.id)}" title="${tt}">${n}</button>`;
  return (
    `<div class="ecob cpeco">${M || t.membro !== SBuser.id ? `<div class="cpecot">Turno de ${esc(mpInfo(t).nome)}</div>` : ''}
 <div class="ecol">` +
    (`<button class="ecoc${acOk ? '' : ' us'}" data-a="ecotog" data-v="ac" data-id="${esc(t.id)}" aria-pressed="${!acOk}" title="${acOk ? 'Disponível. Toque para marcar como usada' : 'Usada. Toque para devolver'}">⚔` +
      ` Ação</button>`) +
    `<button class="btn sm${acOk || +e.atq > 0 ? ' pri' : ''}" data-a="cpatq"${acOk || +e.atq > 0 ? '' : ' disabled'}>🎯 Atacar${+e.atq > 0 ? ' (mais ' + e.atq + ')' : ''}</button>` +
    `</div>
 ${
   mv
     ? `<div class="ecom" title="${esc(V.mot)}"><span>👣 ${mtTxt(resta)} de ${mtTxt(lim)}</span><i><b style="width:${pct}%">` +
       `</b></i></div>${V.mot ? `<div class="cpecot" style="margin:4px 0 0">${esc(V.mot)}</div>` : ''}
 <div class="ecog">${acOk ? b('dash', '🏃 Correr', 'Gasta a ação para ter mais uma ação de movimento') : ''}${acOk && t.membro === SBuser.id ? b('estab', '➕ Estabilizar', 'Gasta a ação: TEC + Primeiros Socorros (ou Medicamentos) contra DV 10, 13 ou 15, ' + 'num alvo marcado a 2 m ou em você') : ''}${acOk && t.membro === SBuser.id && cpRecArma(t) ? b('rec', '🎒 Recarregar', 'Gasta a ação para recarregar ' + esc(cpRecArma(t).n || 'a arma')) : ''}${condDe(t).includes('caido') ? b('lev', '⬆ Levantar', 'Gasta a ação para se levantar') : ''}${(+e.mv || 0) > (+e.mb || 0) && e.x0 != null ? b('volta', '⟲ Refazer', 'Volta para onde o turno começou') : ''}</div>`
     : ''
 }</div>`
  );
}
/* ações bônus de classe no painel do turno: Mira Firme (ladino 3), Defesa Paciente e Passo do Vento (monge 2) */
function ecoClasseHTML(t, b) {
  const f = mpInfo(t).f;
  if (!f || sesCpr(SES)) return '';
  let s = '';
  if (f.sis !== '2014' && nvCl(f, 'ladino') >= 5)
    s += b('ardil', '🎯 Golpe Ardiloso', 'Depois de acertar com o Ataque Furtivo: troque 1d6 do dano por Veneno, Derrubar ou Recuar');
  if (nvCl(f, 'ladino') >= 3)
    s += b('mira', '🎯 Mira Firme', 'Ação bônus, sem ter se movido: vantagem no próximo ataque deste turno; deslocamento 0 até o fim do turno');
  if (nvCl(f, 'monge') >= 2) {
    const k = f.sis === '2014' ? 'ki' : 'foco';
    s +=
      b('paci', '🛡 Defesa Paciente', 'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Esquivar' + (f.sis === '2014' ? '' : ' e Desengajar')) +
      b('vento', '💨 Passo do Vento', 'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Disparada e Desengajar, salto dobrado');
    if (/mao$/.test(skDe(f, 'monge')) && nvCl(f, 'monge') >= 3)
      s += b('maoab', '✋ Mão Aberta', 'Depois de acertar com a Rajada de Golpes: Empurrar, Derrubar ou Confundir');
  }
  return s;
}
function ecoClasse(t, v) {
  const f = t.membro === SBuser.id ? minhaFicha() : null;
  if (!f) return false;
  const e = ecoDe(t);
  if (v === 'ardil') {
    const c = calc(f),
      cd = 8 + c.m.des + c.pb,
      al = [...MP.alvos].map(i => MP.toks.get(i)).filter(x => x && x.id !== t.id);
    modal(
      `<h3>🎯 Golpe Ardiloso</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Tire 1d6 do Ataque Furtivo. CD ${cd}.${al.length === 1 ? ' Alvo: ' + esc(nomeVisto(al[0])) + '.' : ' Marque o alvo no mapa.'}</p>` +
        `<div style="display:grid;gap:8px"><button class="btn" data-a="ardil" data-v="ven" data-id="${esc(t.id)}">Veneno · CON ou Envenenado por 1 minuto</button>` +
        `<button class="btn" data-a="ardil" data-v="der" data-id="${esc(t.id)}">Derrubar · DES ou Caído (Grande ou menor)</button>` +
        `<button class="btn" data-a="ardil" data-v="rec" data-id="${esc(t.id)}">Recuar · mova metade do deslocamento sem provocar</button>` +
        `</div>`
    );
    return true;
  }
  if (v === 'maoab') {
    const c = calc(f),
      cd = 8 + c.m.sab + c.pb,
      v14 = f.sis === '2014',
      al = [...MP.alvos].map(i => MP.toks.get(i)).filter(x => x && x.id !== t.id);
    modal(
      `<h3>✋ Técnica da Mão Aberta</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Para quem você acertou com a Rajada de Golpes.` +
        ` CD ${cd}.${al.length === 1 ? ' Alvo: ' + esc(nomeVisto(al[0])) + '.' : ' Marque o alvo no mapa.'}</p>` +
        `<div style="display:grid;gap:8px"><button class="btn" data-a="maoab" data-v="emp" data-id="${esc(t.id)}">Empurrar · FOR ou é empurrado até 4,5 m</button>` +
        `<button class="btn" data-a="maoab" data-v="der" data-id="${esc(t.id)}">Derrubar · DES ou Caído</button>` +
        `<button class="btn" data-a="maoab" data-v="con" data-id="${esc(t.id)}">${v14 ? 'Sem reações · não pode usar reações até o fim do seu próximo turno' : 'Confundir · sem ataques de oportunidade até o começo do próximo turno dele'}</button>` +
        `</div>`
    );
    return true;
  }
  if (v === 'mira') {
    if (+e.mv > 0) {
      sesAvisoTxt('Mira Firme só antes de se mover neste turno.');
      return true;
    }
    ecoPede(
      'bo',
      g => {
        ecoGasta(g, t);
        condPede([t.id], [], 'Mira Firme', { src: t.id, aa: 1, atk: 2, vel0: 1, n: 1, q: 'fim', anc: 'src', ja: 1 });
        iniRender();
      },
      { src: t }
    );
    return true;
  }
  if (v === 'paci' || v === 'vento') {
    const k = f.sis === '2014' ? 'ki' : 'foco',
      c = calc(f),
      R_ = allRes(f, c).find(x => x.id === k);
    if (!R_ || R_.max - (+(f.res || {})[k] || 0) <= 0) {
      sesAvisoTxt('Sem pontos de ' + (k === 'ki' ? 'ki' : 'foco') + '.');
      return true;
    }
    ecoPede(
      'bo',
      g => {
        ecoGasta(g, t);
        upd(G_ => {
          G_.res = G_.res || {};
          G_.res[k] = (+G_.res[k] || 0) + 1;
        });
        if (v === 'paci') ecoSet(t, { esq: 1, ...(f.sis === '2014' ? {} : { des: 1 }) });
        else {
          ecoSet(t, { dx: (+e.dx || 0) + 1, des: 1 });
          desReage(t);
        }
        sesAvisoTxt(
          (v === 'paci' ? '🛡 Defesa Paciente' : '💨 Passo do Vento') +
            ': ' +
            mpInfo(t).nome +
            (v === 'paci' ? ' está esquivando' + (f.sis === '2014' ? '' : ' e desengajado') : ' em disparada e desengajado') +
            '.'
        );
        iniRender();
      },
      { src: t }
    );
    return true;
  }
  return false;
}
function ecoHTML() {
  if (!SES || !iniLigada() || !cbOn('eco') || MP.v2 === false) return '';
  const M = SES.souMestre,
    I = iniObj(),
    ev = MO.m.get(I.dados.vez);
  const GR = M && ev ? entToks(ev) : [],
    t = M
      ? GR.find(x => x.id === MP.vezTok && tokDePe(x)) || GR.find(tokDePe) || GR[0]
      : [...MP.toks.values()].find(x => iniVezTok(x) && x.dono === SBuser.id) || aoeMeuTok();
  if (!t || !ecoK(t)) return '';
  if (sesCpr(SES)) return cpEcoHTML(t, M);
  const mv = iniVezTok(t),
    e = ecoDe(t),
    lim = movLim(t),
    inc = paraDe(t),
    V = velDe(t);
  const ch = (k, ic, n, us) =>
    `<button class="ecoc${us ? ' us' : ''}" data-a="ecotog" data-v="${k}" data-id="${esc(t.id)}" aria-pressed="${us ? 'true' : 'false'}"` +
    ` title="${us ? 'Usada. Toque para devolver' : 'Disponível. Toque para marcar como usada'}">${ic} ${n}</button>`;
  const resta = Math.max(0, lim - (+e.mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    ac = (+e.acx || 0) + 1 - (+e.ac || 0);
  const b = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(t.id)}" title="${tt}">${n}</button>`;
  return (
    `<div class="ecob">${GR.length > 1 ? `<div class="chips" role="group" aria-label="Criaturas do grupo" style="margin-bottom:6px">${GR.map(x => `<button class="chip${x.id === t.id ? ' on' : ''}" data-a="veztok" data-v="${esc(x.id)}" aria-pressed="${x.id === t.id}" style="min-height:32px;font-size:13px${tokDePe(x) ? '' : ';opacity:.45'}">${esc(mpInfo(x).nome)}${tokDePe(x) ? (ecoTemAc(ecoDe(x)) ? '' : ' ✓') : ' 💀'}</button>`).join('')}</div>` : ''}${M || t.membro !== SBuser.id ? `<div class="mute" style="font-size:12px;margin-bottom:4px">Ações de ${esc(mpInfo(t).nome)}</div>` : ''}${inc ? `<div style="font-size:13px;color:#f87171;margin-bottom:4px">🚫 ${condNm(inc)}: não pode agir.</div>` : ''}
` +
    ` <div class="ecol">${ch('ac', '⚔', ac > 1 ? 'Ação ×' + ac : 'Ação', ac <= 0)}${ch('bo', '✦', 'Bônus', !!e.bo)}${ch('re', '⚡', 'Reação', !!e.re)}</div>
` +
    ` ${mv ? atkLinha(t, e) : ''}${M && mv ? monEspHTML(t) : ''}
 ${
   mv
     ? `<div class="ecom" title="${esc(V.mot)}"><span>👣 ${mtTxt(resta)} de ${mtTxt(lim)}</span><i><b style="width:${pct}%">` +
       `</b></i></div>${V.mot ? `<div class="mute" style="font-size:12px">Deslocamento reduzido: ${esc(V.mot)}</div>` : ''}
 <div class="ecog">${b('dash', '🏃 Disparada', 'Dobra o movimento deste turno')}${b('esq', '🛡 Esquivar', 'Ataques contra você têm desvantagem e você tem vantagem em salvaguardas de Destreza até o seu próximo turno')}${b('des', '💨 Desengajar', 'Seu movimento não provoca ataques de oportunidade neste turno')}${b('prep', '⏳ Preparar', 'Escolhe um gatilho e o que fazer com a reação quando ele acontecer')}${b('aga', '✊ Agarrar', 'Agarra, derruba ou empurra um inimigo ao alcance. Conta como um ataque')}${b('aju', '🤝 Ajudar', 'O próximo ataque de um aliado contra um inimigo ao seu lado tem vantagem')}${b('esc', '🙈 Esconder', 'Rola Furtividade para sumir da vista dos inimigos')}${ecoClasseHTML(t, b)}${condDe(t).includes('agarrado') ? b('sol', '🔓 Soltar-se', 'Tenta escapar de quem agarrou') : ''}${condDe(t).includes('caido') ? b('lev', '⬆ Levantar', 'Gasta metade do deslocamento') : ''}${(+e.mv || 0) > (+e.mb || 0) && e.x0 != null ? b('volta', '⟲ Refazer', 'Volta para onde o turno começou') : ''}</div>`
     : ''
 }
` +
    ` ${e.prep && e.prep.r && mpPode(t) ? `<div class="prepl"><span>⏳ <b>Preparado:</b> ${esc(prepTx(e.prep))}</span><span class="row" style="gap:6px">${e.re ? '' : b('solta', '⚡ Soltar agora', 'Use quando o gatilho acontecer e o site não perceber')}${b('prepx', 'Desistir', 'Perde a ação preparada')}</span>` + `</div>` : ''}
` +
    ` ${e.esq || e.des || e.dx ? `<div class="mute" style="font-size:12px;margin-top:4px">${[e.esq && '🛡 Esquivando', e.des && '↩ Desengajado', e.dx && '🏃 Em disparada'].filter(Boolean).join(' · ')}</div>` : ''}
` +
    ` ${
      efsDe(t).length
        ? `<div style="font-size:12px;margin-top:5px">${efsDe(t)
            .map(x => '⏱ ' + esc(x.n) + ' <span class="mute">(' + esc(efResta(x)) + ')</span>')
            .join('<br>')}</div>`
        : ''
    }</div>`
  );
}
