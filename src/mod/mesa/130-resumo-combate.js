/* ---- resumo do combate ----
   cada app avisa o mestre do dano e da cura que aplicou; s = token que causou */
let resumoDoCombate = null;
const chaveDoResumo = () => 'forja.resumo.' + (SESSAO ? SESSAO.id : '');
function leResumo() {
  if (resumoDoCombate && resumoDoCombate.ses === SESSAO.id) return resumoDoCombate;
  try {
    resumoDoCombate = JSON.parse(localStorage.getItem(chaveDoResumo()) || 'null');
  } catch (e) {
    resumoDoCombate = null;
  }
  if (!resumoDoCombate || !Array.isArray(resumoDoCombate.ev)) resumoDoCombate = null;
  return resumoDoCombate;
}
const gravaResumo = () => {
  try {
    localStorage.setItem(chaveDoResumo(), JSON.stringify(resumoDoCombate));
  } catch (e) {}
};
function resumoGarante() {
  const I = objetoDaIniciativa(),
    cid = I && I.dados && I.dados.on && I.dados.cid;
  if (!cid) return null;
  leResumo();
  if (!resumoDoCombate || resumoDoCombate.cid !== cid) {
    resumoDoCombate = { ses: SESSAO.id, cid, ini: Date.now(), ev: [] };
    gravaResumo();
  }
  return resumoDoCombate;
}
function registraNoResumo(o) {
  if (!SESSAO || !iniciativaLigada() || !(o.v > 0)) return;
  if (SESSAO.souMestre) resumoPoe(o);
  else mandaParaMesa('rs', o);
}
function resumoPoe(o) {
  if (!SESSAO || !SESSAO.souMestre || !o || !resumoGarante() || resumoDoCombate.ev.length > 3000) return;
  const t = MAPA.toks.get(o.tok),
    f = o.s && MAPA.toks.get(o.s),
    i = t && infoDoToken(t);
  if (!t) return;
  resumoDoCombate.ev.push({
    tok: t.id,
    nm: i.nome,
    v: Math.max(0, Math.min(9999, Math.round(+o.v) || 0)),
    ...(o.cura ? { cura: 1 } : {}),
    ...(f ? { s: f.id, sn: infoDoToken(f).nome } : {}),
    ...(o.ko ? { ko: 1, xp: !t.membro && i.mon && ladoDe(t) !== 'ali' ? XP_POR_DESAFIO[i.mon.nd] || 0 : 0 } : {}),
    ...(o.oid ? { oid: String(o.oid) } : {}),
    ts: Date.now()
  });
  gravaResumo();
}
/* o mestre desfez: tira do resumo o que saiu junto */
function desfazNoResumo(E_) {
  if (!leResumo()) return;
  const o = new Set(E_.pc.map(x => x.oid).filter(Boolean)),
    h = new Set(E_.it.filter(i => i.g === 'd' && (i.k === 'hp' || i.k === 'temp')).map(i => i.id)),
    n = resumoDoCombate.ev.length;
  resumoDoCombate.ev = resumoDoCombate.ev.filter(e => !(e.oid && o.has(e.oid)) && !(h.has(e.tok) && e.ts >= E_.h - 200 && e.ts <= E_.t + 600));
  if (resumoDoCombate.ev.length !== n) gravaResumo();
}
function somaResumo() {
  const M = new Map(),
    g = (id, n) => M.get(id) || M.set(id, { n, c: 0, s: 0, h: 0, k: 0 }).get(id),
    ko = new Map();
  resumoDoCombate.ev.forEach(e => {
    const a = g(e.tok, e.nm),
      b = e.s && g(e.s, e.sn);
    if (e.cura) {
      if (b) b.h += e.v;
      ko.delete(e.tok);
      return;
    }
    a.s += e.v;
    if (b && e.s !== e.tok) b.c += e.v;
    if (e.ko) {
      if (b && e.s !== e.tok) b.k++;
      ko.set(e.tok, +e.xp || 0);
    }
  });
  const L = [...M.values()]
      .sort((a, b) => b.c - a.c || b.h - a.h || b.s - a.s)
      .slice(0, 40)
      .map(x => [String(x.n).slice(0, 60), x.c, x.s, x.h, x.k]),
    xp = [...ko.values()].reduce((a, x) => a + x, 0);
  return {
    L,
    r: +resumoDoCombate.r || 1,
    min: Math.max(1, Math.round(((resumoDoCombate.fim || Date.now()) - resumoDoCombate.ini) / 60000)),
    xp,
    pj: +resumoDoCombate.pj || 0
  };
}
function resumoHTML(R_, M) {
  const n = v => Math.max(0, Math.round(+v) || 0),
    L = (R_.L || []).filter(Array.isArray).slice(0, 40);
  return (
    `<h3>🏁 Resumo do combate</h3><p class="mute" style="margin:0 0 10px">${n(R_.r)} rodada${n(R_.r) === 1 ? '' : 's'} · ${n(R_.min)} min</p>` +
    `<div style="overflow-x:auto"><table class="rst"><thead><tr><th>Criatura</th><th>Causou</th><th>Sofreu</th>` +
    (`<th>Curou</th><th>Derrubou</th></tr></thead><tbody>` +
      L.map(x => `<tr><td>${esc(String(x[0]).slice(0, 60))}</td>${[1, 2, 3, 4].map(i => `<td>${n(x[i]) || '—'}</td>`).join('')}</tr>`).join('') +
      `</tbody>`) +
    (`</table></div>` +
      (M && R_.xp
        ? `<p style="margin:10px 0 0">⭐ <b>${n(R_.xp).toLocaleString('pt-BR')} XP</b> dos inimigos derrotados` +
          (R_.pj > 1 ? ' · ' + Math.floor(R_.xp / R_.pj).toLocaleString('pt-BR') + ' para cada um dos ' + R_.pj + ' personagens' : '') +
          ` <span` +
          (` class="mute" style="font-size:13px">(só você vê)</span>` +
            ((regrasDaMesa() || {}).prog === 'xp' ? ` <button class="btn sm" data-a="rgxp" data-v="${n(R_.xp)}">Dar este XP à mesa</button>` : '') +
            `</p>`)
        : '') +
      (M
        ? '<p class="mute" style="font-size:13px;margin:8px 0 0">Conta o dano e a cura aplicados ' +
          'pela mesa durante o combate. PV mudados direto na ficha não entram.</p>'
        : '') +
      `<div` +
      ` class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">${M ? '<button class="btn" data-a="rsmostra">Mostrar para a mesa</button>' : ''}<button` +
      ` class="btn pri" data-a="fechamodal">Fechar</button>`) +
    `</div>`
  );
}
function resumoFecha() {
  const I = objetoDaIniciativa();
  if (!leResumo() || !I || !I.dados || resumoDoCombate.cid !== I.dados.cid || !resumoDoCombate.ev.length) return false;
  resumoDoCombate.fim = Date.now();
  resumoDoCombate.r = +I.dados.r || 1;
  resumoDoCombate.pj = new Set(
    entradasDaIniciativa()
      .map(e => e.dados.u)
      .filter(Boolean)
  ).size;
  gravaResumo();
  return true;
}
/* quem está agindo, quando o dano não diz */
function danoAutor() {
  if (!SESSAO.souMestre) {
    const t = meuTokenNaCena();
    return t ? t.id : null;
  }
  const L = iniciativaLigada() ? [...MAPA.toks.values()].filter(t => ehAVezDoToken(t) && !t.membro) : [],
    t = L.find(x => x.id === MAPA.vezTok) || L.find(estaDePe);
  return t ? t.id : null;
}
function aplicaDanoDe(src, ...a) {
  const k = COMBATE.fonte;
  COMBATE.fonte = src || null;
  try {
    return danoAplica(...a);
  } finally {
    COMBATE.fonte = k;
  }
}
/* aplica dano/cura: direto quando posso, senão pede para quem pode */
async function danoAplica(tid, v, tipo, de, cura, mudo, cr, q) {
  const t = MAPA.toks.get(tid);
  if (!t || !v) return;
  // Toque Arrepiante (efeito scura): não recupera PV enquanto durar
  if (cura && efeitosDoToken(t).some(e => e.scura)) {
    avisaNaMesa('💀 ' + esc(infoDoToken(t).nome) + ' não pode recuperar PV agora (Toque Arrepiante).');
    return;
  }
  if (cura)
    try {
      mostraEfeitoVisual({ k: 'cura', x: t.x, y: t.y, r: tamanhoDaCelula() * (+t.tam || 1) * 0.7, c: 'cura' });
    } catch (e) {}
  const M = SESSAO.souMestre,
    me = usuarioLogado.id,
    src = COMBATE.fonte || (q && q.s) || danoAutor(),
    k0 = COMBATE.fonte;
  if (t.membro === me || (!t.membro && (M || t.dono === me))) {
    COMBATE.fonte = src;
    try {
      if (t.membro) danoNaFicha(t, v, tipo, de, cura, cr, q);
      else danoNoToken(t, v, tipo, de, cura, me, q);
    } finally {
      COMBATE.fonte = k0;
    }
    return;
  }
  const oid = 'dn' + uid();
  if (M && t.membro) anotaDanoNoPersonagem({ oid, tok: tid, mb: t.membro, nm: infoDoToken(t).nome, v, cura: !!cura });
  await gravaObjeto({
    id: oid,
    tipo: 'dano',
    dados: {
      tok: tid,
      mb: t.membro || null,
      v,
      tp: tipo || '',
      de: de || meuApelido(),
      u: me,
      cura: !!cura,
      ...(cr ? { cr: 1 } : {}),
      ...(q ? { q } : {}),
      ...(src ? { s: src } : {}),
      ts: Date.now()
    }
  });
  if (!mudo)
    mostraRolagem({
      label: cura ? 'Cura enviada' : 'Dano enviado',
      total: (cura ? '+' : '−') + v,
      det:
        esc(infoDoToken(t).nome) +
        (t.membro
          ? ' · entra na ficha do jogador assim que o app dele estiver aberto (fica guardado por ' + '24 h se ele estiver offline)'
          : ' · o mestre aplica')
    });
}
function curaMorto(t, de) {
  if (SESSAO.souMestre || COMBATE.quem === SESSAO.mestre || /reviv|reviver|ressur|reencarn|toque da vida/i.test(de || '')) return false;
  const tx = '💀 ' + infoDoToken(t).nome + ' está morto: cura comum não funciona. Use uma magia de ressurreição.';
  avisaNaMesa(esc(tx));
  publicaNaMesa({ label: infoDoToken(t).nome, total: '💀', det: 'Está morto: a cura não teve efeito.' });
  return true;
}
function danoNoToken(t, v, tipo, de, cura, uAtk, q) {
  if (!cura && q && q.cp && SESSAO && mesaEhCyberpunk(SESSAO)) return cpDanoAtaqueToken(t, v, de, q.cp);
  if (SESSAO && mesaEhCyberpunk(SESSAO)) {
    if (cura && tipo === 'temp') return;
    const d = t.dados || {},
      hp0 = +d.hp || 0,
      hp = cura ? Math.min(+d.max || 9999, hp0 + v) : hp0 - v;
    salvaDadosDoToken(t, { hp });
    registraNoResumo({ tok: t.id, v: cura ? hp - hp0 : v, cura: !!cura, s: COMBATE.fonte, ko: !cura && hp0 > 0 && hp <= 0 });
    const tx = (cura ? '+' : '−') + v;
    numeroFlutuante(t.id, tx, cura ? '#22c55e' : '#ef4444');
    mandaParaMesa('fx', { tok: t.id, txt: tx, cor: cura ? '#22c55e' : '#ef4444' });
    const st = +d.max ? (hp < 1 ? ' · 💀 Mortalmente ferido' : hp <= Math.ceil(+d.max / 2) ? ' · Gravemente ferido' : '') : '';
    avisaNaMesa(infoDoToken(t).nome + ': ' + tx + ' PV' + (de ? ' · de ' + de : '') + st);
    return;
  }
  if (cura && condicoesDe(t).includes('morto') && uAtk !== SESSAO.mestre && !/reviv|ressur|reencarn/i.test(de || '')) {
    avisaNaMesa('💀 ' + esc(infoDoToken(t).nome) + ' está morto: a cura não teve efeito.');
    return;
  }
  if (cura && tipo === 'temp') {
    if (v > (+(t.dados || {}).temp || 0)) {
      salvaDadosDoToken(t, { temp: v });
      numeroFlutuante(t.id, '+' + v + ' temp.', '#60a5fa');
    }
    return;
  }
  if (!cura && q && reacaoSegura(t, v, tipo, de, 0, q, uAtk)) return;
  const d = t.dados || {},
    hp0 = +d.hp || 0;
  const R_ = cura ? { v, txt: '' } : danoDepoisDasDefesas(defesasDoToken(t), tipo, v),
    val = R_.v;
  let hp = +d.hp || 0,
    tmp = +d.temp || 0;
  const cond = [...(d.cond || [])];
  let extra = '';
  if (cura) {
    hp = Math.min(+d.max || 9999, hp + val);
    const k = cond.indexOf('inconsciente');
    if (hp > 0 && k >= 0) cond.splice(k, 1);
  } else {
    const u = Math.min(tmp, val);
    tmp -= u;
    hp = Math.max(0, hp - (val - u));
    {
      const S0 = hp === 0 && hp0 > 0 && efeitoSalva0(t);
      if (S0) {
        hp = 1;
        efeitoSalvou(t, S0);
      } else if (
        hp === 0 &&
        hp0 > 0 &&
        d.mon &&
        (d.mon.tr || []).some(x => /^fortitude (de )?mort/i.test(x.n || '')) &&
        !/radiante/i.test(String(tipo || '')) &&
        !(q && (q.n === 20 || q.vt > 0))
      ) {
        const b = salvaguardaDoMonstro({ ...monstroVazio(), ...d.mon, at: { ...monstroVazio().at, ...(d.mon.at || {}) } }, 'con'),
          k = sorteiaFace(20),
          cd = 5 + (val - u),
          ok = k + b >= cd;
        if (ok) hp = 1;
        extra += ' · Fortitude Morta-viva: CON d20[' + k + '] ' + comSinal(b) + ' = ' + (k + b) + ' contra CD ' + cd + (ok ? ', ficou com 1 PV' : ', caiu');
      }
    }
    if (hp === 0 && hp0 > 0 && q && q.nl) {
      if (regraDe(t) !== '2014') hp = 1;
      if (!cond.includes('inconsciente')) cond.push('inconsciente');
      extra += ' · desacordado, dano não letal';
    }
    if (hp === 0 && !d.mon && !cond.includes('inconsciente') && !cond.includes('morto')) cond.push('inconsciente');
    const C =
      (hp === 0 || (q && q.nl && cond.includes('inconsciente'))) && hp0 > 0 && cond.includes('concentrando')
        ? { ok: false, txt: 'perdeu a concentração' }
        : concentracaoTesta(t, val);
    if (C) {
      extra += ' · ' + C.txt;
      if (!C.ok) {
        const k = cond.indexOf('concentrando');
        if (k >= 0) cond.splice(k, 1);
      }
    }
  }
  salvaDadosDoToken(t, { hp, temp: tmp, cond });
  registraNoResumo({ tok: t.id, v: cura ? hp - hp0 : val, cura: !!cura, s: COMBATE.fonte, ko: !cura && hp0 > 0 && hp === 0 });
  if (!cura && hp0 > 0 && hp === 0 && !t.membro)
    setTimeout(() => abateAvisa({ tok: t.id, x: t.x, y: t.y, tam: +t.tam || 1, u: uAtk || null, n: infoDoToken(t).nome }), 0);
  const tx = (cura ? '+' : '−') + val;
  numeroFlutuante(t.id, tx, cura ? '#22c55e' : '#ef4444');
  mandaParaMesa('fx', { tok: t.id, txt: tx, cor: cura ? '#22c55e' : '#ef4444' });
  avisaNaMesa(`${esc(infoDoToken(t).nome)}: ${tx} PV${R_.txt ? ' (' + esc(R_.txt) + ')' : ''}${de ? ' · de ' + esc(de) : ''}${extra}`);
}
/* Conjuração Focada (2014): dano não quebra a concentração em magias de conjuração */
const concentracaoFoca = f => {
  const d = MAGIAS_DND.porNome[String(f.conc || '').toLowerCase()];
  return !!d && /^conj|^con$/i.test(d.e || d.esc || '') && opcoesDeFeitico(f).some(x => /^Conjuração Focada$/i.test(x.n));
};
function quedaSegura(f, c) {
  const r = recursosDaFicha(f, c).find(z => /^Resistência Implacável/i.test(z.n) && z.max - (+(f.res || {})[z.id] || 0) > 0);
  if (r) {
    f.res = { ...(f.res || {}), [r.id]: (+(f.res || {})[r.id] || 0) + 1 };
    return { hp: 1, tx: 'Resistência Implacável: ficou com 1 PV' };
  }
  if ((f.dmgX || {}).furia && opcoesDeFeitico(f).some(x => /^Fúria Implacável$/i.test(x.n))) {
    const n = +(f.rx || {}).implac || 0,
      cd = 10 + 5 * n,
      d = sorteiaFace(20),
      tot = d + c.sv.con,
      ok = tot >= cd,
      hp = f.sis === '2014' ? 1 : 2 * nivelNaClasse(f, 'barbaro');
    f.rx = { ...(f.rx || {}), implac: n + 1 };
    return {
      hp: ok ? hp : 0,
      tx:
        'Fúria Implacável: CON d20[' + d + '] ' + comSinal(c.sv.con) + ' = ' + tot + ' contra CD ' + cd + (ok ? ', ficou com ' + hp + ' PV' : ', não resistiu')
    };
  }
  return null;
}
function cpDanoNaFicha(t, f, v, de, cura) {
  const c0 = cpCalcula(f),
    a0 = +f.pv.atual || 0;
  f.pv.atual = cura ? Math.min(c0.pv, a0 + v) : a0 - v;
  f.pv.temp = 0;
  if (f.pv.atual >= 1) {
    f.cp.morteN = 0;
    f.cp.morto = false;
  }
  salvaFicha(f);
  const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (m) m.ficha = clone(f);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
  desenhaMapaTokens();
  const tx = (cura ? '+' : '−') + v,
    c = cpCalcula(f);
  numeroFlutuante(t.id, tx, cura ? '#22c55e' : '#ef4444');
  mandaParaMesa('fx', { tok: t.id, txt: tx, cor: cura ? '#22c55e' : '#ef4444' });
  registraNoResumo({
    tok: t.id,
    v: cura ? f.pv.atual - a0 : v,
    cura: !!cura,
    s: COMBATE.fonte,
    ko: !cura && a0 > 0 && f.pv.atual <= 0,
    oid: COMBATE.ref || null
  });
  const fer =
    c.ferido === 'mortal'
      ? ' · 💀 Mortalmente ferido: −4 em tudo, −6 em MOV e Resistência à Morte no começo de cada turno'
      : c.ferido === 'grave'
        ? ' · Gravemente ferido: −2 em tudo'
        : '';
  mostraRolagem({
    label: (cura ? 'Cura recebida' : 'Dano recebido') + (de ? ' · de ' + de : ''),
    total: tx,
    det: `${esc(f.nome || '')}: ${f.pv.atual}/${c.pv} PV${fer}`
  });
}
function danoNaFicha(t, v, tipo, de, cura, cr, q) {
  {
    const f0 = minhaFicha();
    if (f0 && ehCpr(f0)) return !cura && q && q.cp ? cpDanoAtaqueFicha(t, f0, v, de, q.cp) : cpDanoNaFicha(t, f0, v, de, cura);
  }
  {
    /* Forma Selvagem de 2014: a fera tem PV próprios; o que sobra passa para o druida */ const f0 = minhaFicha(),
      WB = f0 && !cura && f0.sis === '2014' && f0.forma && window.BESTAS && window.BESTAS[f0.forma.i];
    if (WB && v > 0) {
      const p0 = +f0.forma.pv || 0;
      if (v < p0) {
        f0.forma.pv = p0 - v;
        salvaFicha(f0);
        const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
        if (m) m.ficha = clone(f0);
        if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f0.id) desenhaFicha();
        desenhaMapaTokens();
        numeroFlutuante(t.id, '−' + v, '#ef4444');
        mandaParaMesa('fx', { tok: t.id, txt: '−' + v, cor: '#ef4444' });
        mostraRolagem({
          label: 'Dano na forma de ' + WB[0] + (de ? ' · de ' + de : ''),
          total: '−' + v,
          det: esc(WB[0] + ': ' + f0.forma.pv + '/' + WB[4] + ' PV')
        });
        return;
      }
      v -= p0;
      f0.forma = null;
      salvaFicha(f0);
      formaNoToken(f0, null);
      avisaNaMesa('A forma de ' + WB[0] + ' caiu a 0 PV: você volta ao normal' + (v > 0 ? ' e o resto do dano (' + v + ') passa para você.' : '.'));
      if (v <= 0) {
        desenhaMapaTokens();
        return;
      }
    }
  }
  if (cura && tipo === 'temp') {
    const f = minhaFicha();
    if (!f) return;
    f.pv = f.pv || { atual: calcula(f).pv, temp: 0 };
    const g = ganhaPvTemporario(f, v, de);
    if (!g.ok) return;
    salvaFicha(f);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m) m.ficha = clone(f);
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
    desenhaMapaTokens();
    numeroFlutuante(t.id, '+' + v + ' temp.', '#60a5fa');
    return;
  }
  if (!cura && reacaoSegura(t, v, tipo, de, cr, q)) return;
  const f = minhaFicha();
  if (f && cura && (f.morte || {}).f >= 3 && curaMorto(t, de)) {
    return;
  }
  if (!f) {
    avisaNaMesa('Recebeu ' + v + ' de ' + (cura ? 'cura' : 'dano') + ', mas escolha seu personagem na sessão para aplicar.');
    return;
  }
  const c = calcula(f);
  const rd = cura ? 0 : Math.min(v, reducaoDeDano(f, c) + redPesada(f, c, tipo)),
    R_ = cura ? { v, txt: '' } : protecaoArcanaAbsorve(f, c, danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get(t.id) || t), tipo, Math.max(0, v - rd))),
    val = R_.v;
  R_.txt = esc(R_.txt);
  if (rd) R_.txt = (R_.txt ? R_.txt + ' · ' : '') + esc(reducaoDeDano(f, c) ? redNome(f) : 'Armadura pesada') + ' −' + rd;
  f.pv = f.pv || { atual: c.pv, temp: 0 };
  const ft0 = fichaFoto(f),
    rs0 = +f.pv.atual || 0;
  if (cura) {
    f.pv.atual = Math.min(c.pv, (+f.pv.atual || 0) + val);
    if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
    if (rs0 === 1 && ((t.dados || {}).cond || []).includes('inconsciente') && podeMexerNoToken(t))
      salvaDadosDoToken(t, { cond: t.dados.cond.filter(k => k !== 'inconsciente') });
  } else {
    const u = Math.min(+f.pv.temp || 0, val),
      pv0 = +f.pv.atual || 0,
      M_ = (f.morte = f.morte || { s: 0, f: 0 }),
      S0 = pv0 > 0 && val - u >= pv0 && efeitoSalva0(t),
      S1 = !S0 && pv0 > 0 && val - u >= pv0 && val - u - pv0 < c.pv ? quedaSegura(f, c) : null;
    if (S0) efeitoSalvou(t, S0);
    if (S1) R_.txt = (R_.txt ? R_.txt + ' · ' : '') + esc(S1.tx);
    if (val - u > 0 && !S0) {
      if (val - u - pv0 >= c.pv) {
        M_.f = 3;
        R_.txt = (R_.txt ? R_.txt + ' · ' : '') + '💀 dano massivo: morte instantânea';
      } else if (pv0 === 0 && M_.f < 3) {
        if (M_.s >= 3) M_.s = 0;
        M_.f = Math.min(3, M_.f + (cr ? 2 : 1));
        R_.txt = (R_.txt ? R_.txt + ' · ' : '') + '💀 ' + (cr ? 'duas falhas' : 'uma falha') + ' contra a morte (' + M_.f + '/3)';
      }
    }
    f.pv.temp = (+f.pv.temp || 0) - u;
    f.pv.atual = Math.max(S0 ? 1 : S1 ? S1.hp : 0, (+f.pv.atual || 0) - (val - u));
    if (f.pv.atual === 0 && rs0 > 0 && q && q.nl && M_.f < 3) {
      if (f.sis === '2014') M_.s = 3;
      else {
        f.pv.atual = 1;
        salvaDadosDoToken(MAPA.toks.get(t.id) || t, { cond: [...new Set([...((t.dados || {}).cond || []), 'inconsciente'])] });
      }
      if (f.conc) f.conc = '';
      R_.txt = (R_.txt ? R_.txt + ' · ' : '') + 'desacordado, dano não letal';
    }
    if (f.pv.atual === 0 && f.conc) f.conc = '';
    respostaAoFerimento(t, q, val - u);
  }
  registraNoResumo({
    tok: t.id,
    v: cura ? (+f.pv.atual || 0) - rs0 : val,
    cura: !!cura,
    s: COMBATE.fonte,
    ko: !cura && rs0 > 0 && !(+f.pv.atual > 0),
    oid: COMBATE.ref || null
  });
  if (COMBATE.ref) guardaDesenhosDoMestre(COMBATE.ref, ft0, fichaFoto(f));
  else if (SESSAO.souMestre) anotaDanoNoPersonagem({ own: { a: ft0, d: fichaFoto(f) }, nm: f.nome || 'Você', v: val, cura: !!cura });
  salvaFicha(f);
  const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (m) m.ficha = clone(f);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
  desenhaMapaTokens();
  const tx = (cura ? '+' : '−') + val;
  numeroFlutuante(t.id, tx, cura ? '#22c55e' : '#ef4444');
  mandaParaMesa('fx', { tok: t.id, txt: tx, cor: cura ? '#22c55e' : '#ef4444' });
  const conc =
    !cura && val > 0 && f.conc && !temTalento(f, ['de_ferro']) && !concentracaoFoca(f)
      ? Math.min(f.sis === '2014' ? 999 : 30, Math.max(10, Math.floor(val / 2)))
      : 0;
  mostraRolagem({
    label: (cura ? 'Cura recebida' : 'Dano recebido') + (de ? ' · de ' + de : ''),
    total: tx,
    det:
      `${esc(f.nome || '')}: ${f.pv.atual}/${c.pv} PV${f.pv.temp ? ' (+' + f.pv.temp + ' temp.)' : ''}${R_.txt ? ' · ' + R_.txt : ''}` +
      `${conc ? ' · concentrando em ' + esc(f.conc) : ''}`,
    after: conc ? { kind: 'sconc', dc: conc, matador: feridoPorMatadorDeMagos() } : null
  });
}
/* Matador de Magos (2014 e 2024): quem ele fere faz a salvaguarda de concentração com desvantagem */
function feridoPorMatadorDeMagos() {
  const fonte = COMBATE.fonte && MAPA.toks.get(COMBATE.fonte);
  const atacante = fonte ? infoDoToken(fonte).f : null;
  return !!atacante && temTalento(atacante, ['matamagos', 'matamagos14']);
}
function semConcentracaoRola(dc, matador) {
  const f = minhaFicha();
  if (!f) return;
  const c = calcula(f),
    AB = auraMinha(),
    V0 = conjuradorDeGuerra(f, vantagemNoTeste(meuTokenNaCena(), 'sv', 'con')),
    V = matador ? { ...V0, d: [...V0.d, 'Matador de Magos'] } : V0,
    DD = rolaDadosExtras(V.dd),
    vm = juntaVantagem(V, modoDoD20 === 1, modoDoD20 === -1),
    piso = minimoDoDragao(f, 'conc').min || 0, // Forma Estrelada (Dragão): 9 ou menos vale 10
    a = Math.max(piso, sorteiaFace(20)),
    b = vm ? Math.max(piso, sorteiaFace(20)) : null,
    nat = vm === 1 ? Math.max(a, b) : vm === -1 ? Math.min(a, b) : a,
    t = nat + c.sv.con + AB.v + V.pen + DD.v,
    ok = t >= dc,
    nome = f.conc;
  if (!ok) {
    f.conc = '';
    salvaFicha(f);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m) m.ficha = clone(f);
    desenhaMapaTokens();
  }
  mostraRolagem({
    label: `Concentração (CD ${dc})`,
    total: t,
    det:
      `d20[${a}${b ? ',' + b : ''}] ${comSinal(c.sv.con + AB.v)}${AB.v ? ' (inclui ' + esc(AB.n) + ')' : ''} · ` +
      (ok ? 'manteve ' + esc(nome) : 'perdeu ' + esc(nome)) +
      ([textoDaVantagem(V), DD.txt].filter(Boolean).length ? '<br>' + [textoDaVantagem(V), DD.txt].filter(Boolean).join(' · ') : ''),
    nat
  });
}
/* processa pedidos de dano dos outros */
function danoResolve() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  const M = SESSAO.souMestre,
    fe = jaResolvidos(),
    agora = Date.now();
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'dano' && o.dados)
    .forEach(o => {
      const d = o.dados;
      let t = MAPA.toks.get(d.tok);
      if (M && agora - (+d.ts || 0) > 24 * 3600 * 1000) {
        apagaObjetos(o.id);
        return;
      }
      if (fe.has(o.id) || o.dono === usuarioLogado.id) return;
      if (!t && d.mb === usuarioLogado.id) t = { id: d.tok, membro: d.mb, dados: {} };
      if (!t) return;
      const meu = t.membro ? t.membro === usuarioLogado.id : M;
      if (M && !meu && t.membro && agora - (+d.ts || 0) < 60000)
        anotaDanoNoPersonagem({ oid: o.id, tok: t.id, mb: t.membro, nm: infoDoToken(t).nome, v: +d.v || 0, cura: !!d.cura });
      if (!meu) return;
      if (t.membro && !minhaFicha()) return;
      marcaResolvido(o.id);
      COMBATE.fonte = d.s || null;
      try {
        if (t.membro) {
          COMBATE.ref = o.id;
          COMBATE.quem = d.u || null;
          try {
            danoNaFicha(t, +d.v || 0, d.tp, d.de, d.cura, d.cr, d.q);
          } finally {
            COMBATE.ref = null;
            COMBATE.quem = null;
          }
        } else {
          danoNoToken(t, +d.v || 0, d.tp, d.de, d.cura, d.u || null, d.q);
          apagaObjetos(o.id);
        }
      } finally {
        COMBATE.fonte = null;
      }
    });
}
/* salvaguardas */
const salvaguardasPedidas = () =>
  [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'sv' && o.dados).sort((a, b) => (+a.dados.ts || 0) - (+b.dados.ts || 0));
const respostasDaSalvaguarda = id => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'svr' && o.dados && o.dados.sv === id);
async function pedeSalvaguarda(p) {
  let alvos = (p.alvos || [...MAPA.alvos]).filter(id => MAPA.toks.has(id));
  alvos = esculpirMagias(p, alvos); // Esculpir Magias (40-ficha/192): aliados na área ficam de fora
  if (!alvos.length) {
    avisaNaMesa('Marque os alvos primeiro (🎯 no card do token ou na área).');
    return false;
  }
  // Magia Elevada escolhida há pouco (metaGasta): vale para esta salvaguarda
  const elevada = Date.now() - (+COMBATE.metaElevada || 0) < 120000;
  if (elevada) {
    COMBATE.metaElevada = 0;
    if (alvos.length > 1) avisaNaMesa('✨ Magia Elevada: com vários alvos, combine com o mestre qual deles tem desvantagem.');
  }
  const ok = await gravaObjeto({
    id: 'sv' + uid(),
    tipo: 'sv',
    dados: {
      at: p.at,
      cd: +p.cd || 10,
      nome: String(p.nome || '').slice(0, 60),
      alvos,
      dano: p.dano || null,
      cond: p.cond && (p.cond.length || p.ef) ? p.cond : null,
      ef: p.ef || null,
      // Magia Elevada: um alvo tem desvantagem nesta salvaguarda (com vários alvos, o mestre escolhe; fica no aviso)
      ...(elevada && alvos.length === 1 ? { elev: alvos[0] } : {}),
      // efeito em quem PASSA (Golpe Atordoante de 2024: deslocamento pela metade e vantagem no próximo ataque contra ele)
      ...(p.efOk ? { efOk: p.efOk } : {}),
      ...(p.mg ? { mg: 1 } : {}),
      ...(p.org ? { org: { x: Math.round(p.org.x), y: Math.round(p.org.y) } } : {}),
      src: p.src || danoAutor(),
      de: meuApelido(),
      ts: Date.now()
    }
  });
  if (ok) {
    MAPA.svAb = true;
    desenhaSalvaguardas();
    if (!p.semFx)
      try {
        alvos.forEach(id => {
          const t = MAPA.toks.get(id);
          if (t)
            mostraEfeitoVisual({ k: 'pulso', x: t.x, y: t.y, r: tamanhoDaCelula() * (+t.tam || 1) * 0.9, c: coresDoEfeito((p.dano && p.dano.tipo) || p.nome) });
        });
      } catch (e) {}
  }
  return ok;
}
/* vantagens que dependem de contra o quê é a salvaguarda */
const SALVAGUARDA_CONDICAO = { enfeiticado: /enfeiti|encant/, amedrontado: /amedront/, envenenado: /venen/, paralisado: /paralis/ };
function ajusteDaSalvaguarda(V, t, sv) {
  try {
    const d = sv.dados,
      at = d.at,
      mg = !!(d.mg || (d.dano && d.dano.mg)),
      C = d.cond || [],
      i = infoDoToken(t),
      vv = n => {
        if (!V.v.includes(n)) V.v.push(n);
      };
    if (i.mon && !i.f)
      (i.mon.tr || []).forEach(x => {
        if (mg && /^resist[êe]ncia [àa] magia/i.test(x.n || '')) vv(String(x.n).replace(/\s*\(.*/, ''));
      });
    if (d.elev && d.elev === t.id) V.d.push('Magia Elevada');
    if (mg && golpeMisticoVale(t, d.src)) V.d.push('Golpe Místico'); // Cavaleiro Arcano (40-ficha/192)
    const f = i.f;
    if (f) {
      const T = tracosDe(f);
      ((T && T.van) || []).forEach(s => {
        const x = tiraAcentos(s);
        if (!/salvaguarda|^contra/.test(x)) return;
        const at_ = / de /.test(x.split('contra')[0]) ? ATRIBUTOS.filter(a => new RegExp('\\b' + a + '\\b').test(x.split('contra')[0])) : null;
        if (at_ && at_.length && !at_.includes(at)) return;
        const c = x.split('contra')[1];
        if (
          !c ||
          (/magia/.test(c) && mg) ||
          C.some(k => SALVAGUARDA_CONDICAO[k] && SALVAGUARDA_CONDICAO[k].test(c)) ||
          (/venen/.test(c) && d.dano && /veneno/.test(String(d.dano.tipo || '')))
        )
          vv(especieDe(f).n);
      });
      if (at === 'des' && !incapacitadoPor(t) && opcoesDeFeitico(f).some(x => /^Sentido de Perigo$/i.test(x.n))) vv('Sentido de Perigo');
      if (at === 'for' && (f.dmgX || {}).furia) vv('Fúria');
      if (mg) {
        const x = opcoesDeFeitico(f).find(x => /^Resistência [àa] Magia$/i.test(x.n));
        if (x) vv(x.n);
      }
    }
    if (mg && circuloDePoderProtege(t)) vv('Círculo de Poder');
    const cb = salvaguardaCobre(t, sv);
    if (cb) {
      V.cobS = cb;
      V.dd.push([String(cb), cb === 5 ? 'três quartos de cobertura' : 'meia cobertura']);
    }
  } catch (e) {}
  return V;
}
/* Evasão: quem passa não sofre nada, quem falha sofre metade */
function salvaguardaEvasao(t, sv) {
  const d = sv.dados;
  if (d.at !== 'des' || !d.dano || !d.dano.metade || d.dano.metade === 2 || incapacitadoPor(t)) return false;
  const i = infoDoToken(t);
  return i.f ? opcoesDeFeitico(i.f).some(x => /^Evasão$/i.test(x.n)) : !!(i.mon && (i.mon.tr || []).some(x => /^evas[ãa]o/i.test(x.n || '')));
}
const danoDaSalvaguarda = (d, r, tot) =>
  r && r.cp && r.ok ? 0 : r && r.ev ? (r.ok ? 0 : Math.floor(tot / 2)) : r && r.ok ? salvaguardaParte(d.dano, tot) : tot;
/* o que a própria pessoa pode usar depois de falhar */
function ajudasNaSalvaguarda(E, t, d) {
  const K = E.membro ? fichaDoMembro(E.membro) : {},
    f = K.f,
    c = K.c,
    O = [];
  if (!f || !c || (E.id !== t.id && metrosEntre(E, t) > 9.01) || (+f.pv.atual || 0) <= 0) return O;
  const r = recursosDaFicha(f, c).find(z => /^Lampejo de Genialidade/i.test(z.n)),
    n = r ? r.max - (+(f.res || {})[r.id] || 0) : 0,
    b = Math.max(1, c.m.int);
  if (r && n > 0 && +d.tot + b >= +d.cd)
    O.push({ n: 'Lampejo de Genialidade', d: 'soma ' + b + ': ' + (+d.tot + b) + ' contra CD ' + +d.cd + ' · gasta 1 uso (' + n + ')', res: r.id, soma: b });
  if (f.sis !== '2014' && (d.cond || []).some(k => k === 'enfeiticado' || k === 'amedrontado') && opcoesDeFeitico(f).some(x => /^Contraencanto$/i.test(x.n)))
    O.push({ n: 'Contraencanto', d: 'rola de novo, com vantagem', van: 1 });
  return O.filter(o => modoDaReacao(f, o.n) !== 'n');
}
function salvaguardaAjudaUsa(x, o, resp) {
  const E = MAPA.toks.get(x.e),
    f = minhaFicha();
  if (!f) {
    resp(null);
    return;
  }
  gravaEconomia(E, { re: 1 });
  COMBATE.reac = true;
  if (o.res) {
    f.res = f.res || {};
    f.res[o.res] = (+f.res[o.res] || 0) + 1;
  }
  salvaFicha(f);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
  publicaNaMesa({
    label: infoDoToken(E).nome + ' · 🤝 ' + o.n,
    total: o.soma ? '+' + o.soma : '▲',
    det: esc('na salvaguarda de ' + nomeVisto(MAPA.toks.get(x.ds.t)))
  });
  desenhaIniciativa();
  resp({ n: o.n, soma: o.soma || 0, van: o.van ? 1 : 0 });
}
/* falhou: oferece o que ainda pode virar o resultado */
async function salvaguardaResgata(f, c, t, sv, r) {
  const ja = new Set(),
    d = sv.dados,
    tx = [],
    refaz = (van, b, maior) => {
      const a = sorteiaFace(20),
        x = van ? sorteiaFace(20) : a,
        k = Math.max(a, x),
        n = maior ? Math.max(r.n, k) : k;
      r.n = n;
      r.tot = n + r.b + (b || 0);
      tx.push('novo d20[' + a + (van ? ',' + x : '') + ']' + (b ? ' +' + b : '') + ' = ' + r.tot);
    };
  for (let i = 0; i < 6 && r.tot < r.cd; i++) {
    const O = salvaguardaOpcoes(f, c, d.at, r, ja);
    if (!O.length) break;
    const k = await reacaoEscolhe(
      '⚡ A salvaguarda falhou',
      `Salvaguarda de ${NOME_DO_ATRIBUTO[d.at]}${d.nome ? ' contra ' + esc(d.nome) : ''}: <b>${r.tot}</b> contra CD <b>${r.cd}</b>. Quer usar algo?`,
      O,
      f
    );
    if (k < 0) break;
    const o = O[k];
    ja.add(o.n);
    const g = minhaFicha() || f;
    if (o.res) {
      g.res = g.res || {};
      g.res[o.res] = (+g.res[o.res] || 0) + 1;
    }
    if (o.rx) g.rx = { ...(g.rx || {}), [o.rx[0]]: o.rx[1] };
    if (o.insp) g.insp = false;
    if (o.pressagio) pressagioGasta(g, o.pressagio);
    salvaFicha(g);
    f = g;
    tx.push(o.n);
    if (o.passa) r.tot = Math.max(r.tot, r.cd);
    else if (o.pressagio) {
      r.tot += o.pressagio - r.n;
      r.n = o.pressagio;
      tx.push('Presságio: d20 vira ' + o.pressagio + ' = ' + r.tot);
    } else if (o.vinte) {
      r.n = 20;
      r.tot = 20 + r.b;
    } else if (o.soma) {
      const q = rolaExpressao(o.soma);
      r.tot += q.total;
      tx.push('+' + q.total + ' = ' + r.tot);
    } else refaz(false, o.b, o.maior);
  }
  if (r.tot < r.cd && regraLigada('aju')) {
    const ds = { t: t.id, at: d.at, cd: r.cd, tot: r.tot, cond: d.cond || [], nome: d.nome || '' },
      L = [...MAPA.toks.values()].filter(E => {
        try {
          return (
            (E.id === t.id ? temReacaoLivre(E) && alcancaODono(E) : podeAjudar(E, t) && metrosEntre(E, t) <= 9.01) &&
            (fichaEscondida(E) || ajudasNaSalvaguarda(E, t, ds).length)
          );
        } catch (e) {
          return false;
        }
      });
    if (L.length) {
      const A_ = await pedeReacao('sv', ds, L);
      if (A_ && SESSAO) {
        tx.push(A_.r.n);
        if (A_.r.van) refaz(true);
        else {
          r.tot += +A_.r.soma || 0;
          tx.push('+' + (+A_.r.soma || 0) + ' = ' + r.tot);
        }
      }
    }
  }
  r.tx = tx.join(' · ');
  return r;
}
function salvaguardaRolaMonstro(sv, t) {
  const d = t.dados || {},
    mon = d.mon ? { ...monstroVazio(), ...d.mon, at: { ...monstroVazio().at, ...(d.mon.at || {}) } } : null,
    V = ajusteDaSalvaguarda(vantagemNoTeste(t, 'sv', sv.dados.at), t, sv),
    DD = rolaDadosExtras(V.dd),
    mod = (mon ? salvaguardaDoMonstro(mon, sv.dados.at) : +(d.sv || {})[sv.dados.at] || 0) + V.pen + DD.v,
    vm = juntaVantagem(V),
    n1 = sorteiaFace(20),
    n2 = vm ? sorteiaFace(20) : n1,
    presagio = pressagioDoToken(t), // Presságio de um adivinho (40-ficha/192): troca o d20
    n = presagio ? +presagio.pres : vm > 0 ? Math.max(n1, n2) : Math.min(n1, n2),
    tot = n + mod;
  if (presagio) tiraEfeito(t.id, [presagio.id]);
  return gravaObjeto({
    id: 'svr-' + sv.id + '-' + t.id,
    tipo: 'svr',
    dados: {
      sv: sv.id,
      tok: t.id,
      t: tot,
      n,
      ok: !V.falha && tot >= sv.dados.cd,
      ...(salvaguardaEvasao(t, sv) ? { ev: 1 } : {}),
      ...(salvaguardaCirculo(t, sv) ? { cp: 1 } : {}),
      ...(textoDaVantagem(V) || V.falha ? { vt: V.falha ? 'falha automática: ' + V.falha : textoDaVantagem(V).replace(/&[^;]+;/g, '') } : {})
    }
  });
}
/* efeito para quem passou na salvaguarda (d.efOk: lista de moldes, cada um vira um efeito) */
function efeitoDeQuemPassou(d, porT) {
  if (!d.efOk) return;
  const passaram = (d.alvos || []).filter(tid => (porT.get(tid) || {}).ok);
  if (!passaram.length) return;
  // nomes diferentes: dois efeitos com o mesmo nome e a mesma origem se substituem (pedeCondicoes)
  for (const molde of [].concat(d.efOk)) pedeCondicoes(passaram, [], d.nome + (molde.rot ? ': ' + molde.rot : ' (passou)'), molde);
}
const condicoesJaPostas = new Set(); /* condições sem dano entram sozinhas depois que todos rolam */
function salvaguardaAutoCondicao() {
  if (!regraLigada('sva')) return;
  salvaguardasPedidas().forEach(sv => {
    const d = sv.dados;
    if (!d.cond || d.dano || d.efx || condicoesJaPostas.has(sv.id) || !(sv.dono === usuarioLogado.id || (SESSAO.souMestre && Date.now() - (+d.ts || 0) > 4000)))
      return;
    const A_ = (d.alvos || []).filter(id => MAPA.toks.has(id)),
      R_ = respostasDaSalvaguarda(sv.id);
    if (!A_.length || !A_.every(id => R_.some(x => x.dados.tok === id))) return;
    if (R_.some(x => !x.dados.ok && MAPA.toks.get(x.dados.tok) && !MAPA.toks.get(x.dados.tok).membro && resistenciasLendarias(MAPA.toks.get(x.dados.tok))))
      return;
    condicoesJaPostas.add(sv.id);
    setTimeout(() => {
      if (SESSAO && OBJETOS_DA_MESA.m.has(sv.id)) act.svcond({ dataset: { v: sv.id } });
    }, 1400);
  });
}
function salvaguardaResolve() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  const M = SESSAO.souMestre,
    fe = jaResolvidos();
  salvaguardaAutoCondicao();
  /* pedido respondido pelo mestre ou cancelado: fecha a janela do jogador */
  if (
    MAPA.svPrompt &&
    $('#svpm') &&
    !salvaguardasPedidas().some(sv =>
      (sv.dados.alvos || []).some(tid => 'svp-' + sv.id + '-' + tid === MAPA.svPrompt && !respostasDaSalvaguarda(sv.id).some(r => r.dados.tok === tid))
    )
  ) {
    MAPA.svPrompt = null;
    fechaJanela();
  }

  salvaguardasPedidas().forEach(sv => {
    const feitos = new Set(respostasDaSalvaguarda(sv.id).map(r => r.dados.tok));
    (sv.dados.alvos || []).forEach(tid => {
      const t = MAPA.toks.get(tid);
      if (!t || feitos.has(tid)) return;
      const k = 'svp-' + sv.id + '-' + tid;
      if (!t.membro && M) {
        if (fe.has(k)) return;
        marcaResolvido(k);
        salvaguardaRolaMonstro(sv, t);
        return;
      }
      if (t.membro === usuarioLogado.id) {
        if (fe.has(k) || MAPA.svPrompt === k) return;
        MAPA.svPrompt = k;
        pedeSalvaguardaNaMesa(sv, t);
      }
    });
  });
}
function pedeSalvaguardaNaMesa(sv, t) {
  const d = sv.dados,
    f = minhaFicha();
  if ($('#modalroot').innerHTML && !$('#svpm')) {
    setTimeout(() => {
      MAPA.svPrompt = null;
    }, 2500);
    return;
  }
  abreJanela(
    `<div id="svpm"><h3>🛡 Salvaguarda de ${NOME_DO_ATRIBUTO[d.at]}</h3><p style="font-size:17px;margin:0 0 6px"><b>CD ${d.cd}</b>${d.nome ? ' · ' + esc(d.nome) : ''}</p>` +
      (`<p class="mute" style="margin:0 0 12px">Pedida por ${esc(d.de || '?')} para ${esc(infoDoToken(t).nome)}.` +
        (d.dano ? ` Em falha: ${esc(d.dano.expr)} ${esc(d.dano.tipo || '')}${metadeTx(d.dano.metade)}.` : '') +
        `</p>
` +
        (` ` +
          (f
            ? `${(() => {
                const V = ajusteDaSalvaguarda(vantagemNoTeste(t, 'sv', d.at), t, sv),
                  x = textoDaVantagem(V);
                return V.falha
                  ? `<p style="color:var(--acc);font-weight:700">Você está ${esc(V.falha)}: falha automaticamente.</p>`
                  : x
                    ? `<p style="font-size:13px">${x}</p>`
                    : '';
              })()}<button` +
              ` class="btn pri" data-a="svrola" data-v="${esc(sv.id)}" data-t="${esc(t.id)}" style="width:100%">🎲 Rolar salvaguarda (${comSinal(calcula(f).sv[d.at])})</button>`
            : '<p>Escolha seu personagem na sessão para rolar.</p>') +
          `</div>`))
  );
}
function salvaguardaPainelHTML() {
  const M = SESSAO.souMestre,
    L = salvaguardasPedidas().filter(o => M || o.dono === usuarioLogado.id);
  if (!L.length) return '';
  return L.map(sv => {
    const d = sv.dados,
      R_ = respostasDaSalvaguarda(sv.id),
      porT = new Map(R_.map(r => [r.dados.tok, r.dados])),
      pode = podeMexerNoObjeto(sv);
    const lin = (d.alvos || [])
      .map(tid => {
        const t = MAPA.toks.get(tid),
          r = porT.get(tid);
        return (
          `<span class="svl ${r ? (r.ok ? 'ok' : 'no') : ''}">${r ? (r.ok ? '✅' : '❌') : '⏳'} ${esc(nomeVisto(t))}` +
          (r ? ' <b>' + r.t + '</b>' + (r.vt ? ' <small>' + esc(r.vt) + '</small>' : '') : '') +
          (M && r && !r.ok && t && !t.membro && !d.efx && resistenciasLendarias(t)
            ? `<button class="btn sm" data-a="usarl" data-v="${esc(sv.id)}" data-t="${esc(t.id)}" style="margin-left:6px" title="Resistência Lendária:` +
              ` transforma a falha em sucesso">👑 Resistir (${resistenciasLendarias(t)})</button>`
            : '') +
          (M && !r && t && t.membro && t.membro !== usuarioLogado.id && fichaDoMembro(t.membro).f
            ? `<button class="btn sm" data-a="svrola" data-v="${esc(sv.id)}" data-t="${esc(t.id)}" style="margin-left:6px" title="Se o jogador estiver` +
              ` fora, role com a ficha dele">🎲 Rolar por ele</button>`
            : '') +
          `</span>`
        );
      })
      .join('');
    const todos = R_.length >= (d.alvos || []).length;
    return (
      `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">` +
      (`<b>🛡 ${NOME_DO_ATRIBUTO[d.at]} CD ${d.cd}${d.nome ? ' · ' + esc(d.nome) : ''}</b>` +
        (d.cond ? `<span class="mute" style="font-size:12px">🎭 ${esc(d.cond.map(nomeDaCondicao).join(', ') || 'Efeito')} se falhar</span>` : '') +
        `<span` +
        ` class="mute" style="font-size:13px">${R_.length}/${(d.alvos || []).length} rolaram</span>`) +
      (`<span style="flex:1"></span>
  ` +
        (d.dano && pode
          ? `<button class="btn sm${todos ? ' pri' : ''}" data-a="svdano" data-v="${esc(sv.id)}">🎲 Rolar e aplicar ${esc(d.dano.expr)}` +
            `${d.dano.tipo ? ' ' + esc(d.dano.tipo) : ''}</button>`
          : '') +
        (d.cond && !d.dano && pode
          ? `<button class="btn sm${todos ? ' pri' : ''}" data-a="svcond" data-v="${esc(sv.id)}">🎭 Aplicar a quem falhou</button>`
          : '') +
        (pode ? `<button class="x" data-a="svfecha" data-v="${esc(sv.id)}" aria-label="Fechar salvaguarda">×</button>` : '') +
        `</div>`) +
      `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${lin}</div></div>`
    );
  }).join('');
}
function desenhaSalvaguardas() {
  const b = $('#mpSvBox');
  if (!b) return;
  const h = combateExtraHTML() + salvaguardaPainelHTML();
  if (b._h !== h || !b.innerHTML) {
    b._h = h;
    b.innerHTML = h;
  }
}
function salvaguardaJanelaHTML(p) {
  p = p || {};
  const nm = alvoNomes();
  return (
    `<h3>🛡 Pedir salvaguarda</h3><p class="mute" style="margin:0 0 10px">Alvos: <b>${nm.map(esc).join(', ') || 'nenhum'}</b>` +
    (`</p>
 <div class="mini"><div><label for="sv-a">Atributo</label><select id="sv-a">` +
      ATRIBUTOS.map(a => `<option value="${a}"${(p.at || 'des') === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
      `</select>`) +
    `</div><div><label for="sv-cd">CD</label><input id="sv-cd" type="number" min="1" inputmode="numeric" value="${esc(p.cd || 13)}">` +
    `</div><div><label for="sv-n">Nome (opcional)</label><input id="sv-n" maxlength="60" value="${esc(p.nome || '')}" placeholder="Ex.: Bola de Fogo">` +
    `</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="sv-d">Dano em falha (opcional)</label>` +
    `<input id="sv-d" placeholder="Ex.: 8d6" value="${esc((p.dano || {}).expr || '')}"></div><div><label for="sv-t">Tipo</label>` +
    (`<select id="sv-t"><option value="">—</option>` +
      TIPOS_DE_DANO.map(t => `<option${((p.dano || {}).tipo || '') === t ? ' selected' : ''}>${t}</option>`).join('') +
      `</select>`) +
    (`</div></div>
 <label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0"><input type="checkbox" id="sv-m"` +
      `${!p.dano || p.dano.metade ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Metade do dano se passar</label>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Cada jogador recebe o pedido para rolar; os` +
      ` monstros o mestre rola sozinho. Depois um toque rola o dano e aplica: inteiro em quem falhou, metade em quem passou, já contando resistências.</p>
` +
      ` <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="svenvia"${nm.length ? '' : ' disabled'}>Pedir</button>` +
    `</div>`
  );
}
function alvoBarHTML() {
  const n = MAPA.alvos ? MAPA.alvos.size : 0;
  if (!n) return '';
  return (
    `<span class="alvochip">🎯 ${n} alvo${n > 1 ? 's' : ''}${mesaEhCyberpunk(SESSAO) ? '' : '<button data-a="svnovo" title="Pedir salvaguarda dos alvos">🛡</button>'}<button` +
    ` data-a="alvolimpa" title="Limpar alvos" aria-label="Limpar alvos">✕</button>` +
    `</span>`
  );
}
/* ---- ping ---- */
function mapaPing(w) {
  const p = { x: w.x, y: w.y, n: meuApelido(), c: '#f5c542' };
  mostraPing(p);
  mandaParaMesa('ping', p);
  if (navigator.vibrate)
    try {
      navigator.vibrate(30);
    } catch (e) {}
}
function mostraPing(p) {
  const fx = $('#mapaFx');
  if (!fx || !isFinite(p.x) || !isFinite(p.y)) return;
  const c = tamanhoDaCelula() * 1.6,
    el = document.createElement('div');
  el.className = 'ping';
  el.style.cssText = `left:${p.x}px;top:${p.y}px;width:${c}px;height:${c}px;--pc:${/^#[0-9a-f]{6}$/i.test(p.c || '') ? p.c : '#f5c542'}`;
  el.innerHTML = `<i></i><i></i><b style="font-size:${Math.max(10, tamanhoDaCelula() * 0.22)}px">${esc(p.n || '')}</b>`;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
