/* ================= AURAS E EFEITOS =================
   Auras que o token carrega, efeitos de magia e ataque (projéteis, explosões, linhas) e a animação deles.
   Veio da antiga 030-invisibilidade-enxerga.js (separado em 26/12). */
const AURAS_PRONTAS = [
  ['Aura de Proteção', 3, '#f5c542', 'car'],
  ['Aura de Coragem', 3, '#f59e0b', ''],
  ['Aura de Devoção', 3, '#fde68a', ''],
  ['Guardiões Espirituais', 4.5, '#a78bfa', ''],
  ['Manto do Cruzado', 9, '#ef4444', ''],
  ['Aura de Vitalidade', 9, '#22c55e', ''],
  ['Aura de Vida', 9, '#34d399', ''],
  ['Aura de Pureza', 9, '#60a5fa', ''],
  ['Aura de Ódio', 3, '#7f1d1d', '']
];
/* com a ficha privada, os colegas não leem a aura dela: o app do dono põe só o efeito no token */
function publicaAuras() {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  try {
    const token = SESSAO && meuTokenNaCena(),
      membro = SESSAO && membrosDaMesa.find(x => x.user_id === usuarioLogado.id),
      ficha = minhaFicha();
    if (!token || !membro) return;
    let lista = [];
    if (membro.privada && ficha && !(token.dados || {}).auraAutoOff && +ficha.pv.atual > 0) {
      const contas = calcula(ficha),
        n = nivelNaClasse(ficha, 'paladino');
      if (n >= 6)
        lista.push({
          n: 'Aura de ' + (n >= 10 ? 'Proteção e Coragem' : 'Proteção'),
          r: n >= 18 ? 9 : 3,
          cor: '#f5c542',
          sv: Math.max(1, contas.m.car),
          auto: 1
        });
      opcoesDeFeitico(ficha).forEach(x => {
        const texto = String(x.t || '');
        if (AURAS_CONTRA_CONDICAO.enfeiticado.test(x.n)) lista.push({ n: x.n, r: raioDaAura(x) });
        if (!AURA_TX.test(texto) || !/resist|imun/i.test(texto)) return;
        defesasNoTexto(texto)
          .filter(z => !z.sit && !z.esc && z.t.length)
          .forEach(z => lista.push({ n: x.n, r: raioDaAura(x), res: z.t.join(', '), tp: z.tp }));
      });
    }
    const a = (token.dados || {}).aup || [];
    if (!iguaisEmJson(a, lista)) salvaDadosDoToken(token, { aup: lista.length ? lista : undefined });
  } catch (e) {}
}
const auraDados = t => {
  const d = (t && t.dados) || {};
  return [...(d.auras || []), ...(infoDoToken(t).f ? [] : d.aup || [])];
};
function aurasDoToken(token) {
  const dados = token.dados || {},
    lista = [];
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return lista;
  const info = infoDoToken(token),
    ficha = info.f;
  if (ficha && !dados.auraAutoOff) {
    try {
      const contas = calcula(ficha),
        n = nivelNaClasse(ficha, 'paladino');
      if (n >= 6) {
        const r = n >= 18 ? 9 : 3,
          cor = n >= 10 ? 'Proteção e Coragem' : 'Proteção';
        lista.push({ id: 'auto', n: 'Aura de ' + cor, r, cor: '#f5c542', sv: Math.max(1, contas.m.car), auto: true });
      }
    } catch (e) {}
  }
  (dados.auras || []).forEach((a, k) => {
    if (a && a.on !== false) lista.push({ ...a, id: k });
  });
  if (!ficha)
    (dados.aup || []).forEach((a, k) => {
      if (a && a.sv) lista.push({ ...a, id: 'p' + k, auto: true });
    });
  if (dados.mon && !dados.auraAutoOff) lista.push(...circulosDoMonstro(token)); // mod/mesa/162
  if (info.cond.includes('inconsciente') || info.cond.includes('incapacitado') || info.cond.includes('morto') || (info.pv && info.pv[0] <= 0 && info.ficha))
    return lista.filter(a => !a.auto && !/prote|coragem|devo/i.test(a.n));
  return lista;
}
function auraSalvaguardaBonus(alvo) {
  if (!SESSAO || !alvo) return { v: 0, n: '' };
  const cel = tamanhoDaCelula(),
    metros = +gradeDoMapa().m || 1.5;
  let best = { v: 0, n: '' };
  const aliado = t => !!(t.membro || (t.dono && SESSAO.mestre && t.dono !== SESSAO.mestre));
  if (!aliado(alvo)) return best;
  MAPA.toks.forEach(src => {
    if (!aliado(src) || planoDe(src) !== planoDe(alvo)) return;
    aurasDoToken(src).forEach(aura => {
      const bonus =
        aura.sv === 'car'
          ? (() => {
              try {
                const f = infoDoToken(src).f;
                return f ? Math.max(1, calcula(f).m.car) : 0;
              } catch (e) {
                return 0;
              }
            })()
          : +aura.sv || 0;
      if (!bonus) return;
      const dist = (Math.hypot(src.x - alvo.x, src.y - alvo.y) / cel) * metros - (((+corpoDe(src).tam || 1) + (+corpoDe(alvo).tam || 1)) / 2) * metros;
      if (dist <= +aura.r + 0.01 && bonus > best.v) best = { v: bonus, n: aura.n };
    });
  });
  return best;
}
/* resistências e imunidades que uma aura dá a quem está perto. A própria ficha de quem tem a aura já conta a dela */
const auraPerto = (a, b, r) =>
  (Math.hypot(a.x - b.x, a.y - b.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5) -
    (((+corpoDe(a).tam || 1) + (+corpoDe(b).tam || 1)) / 2) * (+gradeDoMapa().m || 1.5) <=
  +r + 0.01;
function auraFontes(token) {
  if (!SESSAO || !MAPA.toks) return [];
  return [...MAPA.toks.values()].filter(
    s =>
      ladoDe(s) === ladoDe(token) &&
      planoDe(s) === planoDe(token) &&
      !incapacitadoPor(s) &&
      !infoDoToken(s).cond.includes('morto') &&
      !(infoDoToken(s).pv && infoDoToken(s).pv[0] <= 0)
  );
}
const raioDaAura = x => {
  const g = String(x.t).match(/(\d+(?:,\d+)?) m \((\d+(?:,\d+)?) m no (\d+)º\)/);
  if (g) return +g[+x.l >= +g[3] ? 2 : 1].replace(',', '.');
  const m = String(x.t).match(/(\d+(?:,\d+)?) m\b/);
  return m ? +m[1].replace(',', '.') : x.c === 'paladino' && x.l >= 18 ? 9 : 3;
};
function auraImune(token, k) {
  const rx = AURAS_CONTRA_CONDICAO[k];
  if (!rx) return '';
  try {
    for (const s of auraFontes(token)) {
      const info = infoDoToken(s),
        c = auraDados(s).find(a => a && a.on !== false && rx.test(a.n) && auraPerto(s, token, a.r));
      if (c) return c.n + ' de ' + info.nome;
      if (!info.f || (s.dados || {}).auraAutoOff) continue;
      const x = opcoesDeFeitico(info.f).find(z => rx.test(z.n));
      if (x && auraPerto(s, token, raioDaAura(x))) return x.n + ' de ' + info.nome;
    }
  } catch (e) {}
  return '';
}
const CORES_DOS_EFEITOS = {
  fogo: ['#ff5a00', '#ffd23f', '#ff1e00'],
  frio: ['#a5f3fc', '#ffffff', '#38bdf8'],
  eletr: ['#fde047', '#bfdbfe', '#ffffff'],
  acid: ['#84cc16', '#d9f99d', '#3f6212'],
  venen: ['#22c55e', '#a855f7', '#14532d'],
  necrot: ['#7e22ce', '#111827', '#c4b5fd'],
  radian: ['#fde68a', '#fffbeb', '#f59e0b'],
  psiqu: ['#f472b6', '#e9d5ff', '#c026d3'],
  trovej: ['#60a5fa', '#eef2ff', '#1d4ed8'],
  energ: ['#a78bfa', '#ede9fe', '#7c3aed'],
  cura: ['#4ade80', '#fde68a', '#dcfce7'],
  fis: ['#e5e7eb', '#9ca3af', '#ffffff']
};
function coresDoEfeito(t) {
  const k = tiraAcentos(String(t || '').toLowerCase());
  for (const c in CORES_DOS_EFEITOS) if (k.includes(tiraAcentos(c))) return c;
  return 'energ';
}
function mostraEfeitoVisual(recado, remoto) {
  if (!recado || !$('#mapaFx')) return;
  if (!remoto) mandaParaMesa('fxa', recado);
  if (!efeitosVisuaisLigados()) return;
  const cores = CORES_DOS_EFEITOS[recado.c] || CORES_DOS_EFEITOS.energ,
    n = performance.now();
  const efeito = { ...recado, cs: cores, t0: n, ps: [] };
  const cel = tamanhoDaCelula();
  const dur = { burst: 1000, cone: 950, linha: 750, proj: 0, slash: 380, cura: 1300, pulso: 900 }[recado.k] || 900;
  if (recado.k === 'proj') {
    const d = Math.hypot(recado.b.x - recado.a.x, recado.b.y - recado.a.y);
    efeito.fly = Math.min(700, 220 + (d / cel) * 45);
    efeito.dur = efeito.fly + 520;
  } else efeito.dur = dur;
  const sorteio = Math.random;
  if (recado.k === 'burst' || recado.k === 'pulso') {
    for (let i = 0; i < (recado.k === 'burst' ? 90 : 20); i++) {
      const an = sorteio() * 6.283,
        sp = (0.35 + sorteio() * 0.75) * recado.r;
      efeito.ps.push({ an, sp, s: (0.05 + sorteio() * 0.12) * cel, c: cores[i % 3] });
    }
  }
  if (recado.k === 'cone') {
    const L = Math.hypot(recado.b.x - recado.a.x, recado.b.y - recado.a.y),
      ang = Math.atan2(recado.b.y - recado.a.y, recado.b.x - recado.a.x);
    efeito.L = L;
    efeito.ang = ang;
    for (let i = 0; i < 110; i++)
      efeito.ps.push({
        an: ang + (sorteio() - 0.5) * 2 * 0.4636,
        sp: (0.45 + sorteio() * 0.6) * L,
        d: sorteio() * 0.35,
        s: (0.06 + sorteio() * 0.14) * cel,
        c: cores[i % 3]
      });
  }
  if (recado.k === 'cura') {
    for (let i = 0; i < 34; i++)
      efeito.ps.push({
        x: (sorteio() - 0.5) * recado.r * 1.6,
        y: (sorteio() - 0.2) * recado.r,
        v: (0.6 + sorteio()) * recado.r,
        d: sorteio() * 0.4,
        s: (0.04 + sorteio() * 0.07) * cel,
        c: cores[i % 3]
      });
  }
  EFEITOS_VISUAIS.L.push(efeito);
  if (!EFEITOS_VISUAIS.raf) EFEITOS_VISUAIS.raf = requestAnimationFrame(passoDosEfeitos);
}
function passoDosEfeitos(now) {
  const elemento = $('#mapaFx');
  if (!elemento) {
    EFEITOS_VISUAIS.L = [];
    EFEITOS_VISUAIS.raf = 0;
    return;
  }
  const r = elemento.getBoundingClientRect(),
    dpr = Math.min(2, devicePixelRatio || 1),
    largura = Math.round(r.width * dpr),
    altura = Math.round(r.height * dpr);
  if (elemento.width !== largura || elemento.height !== altura) {
    elemento.width = largura;
    elemento.height = altura;
  }
  const pincel = elemento.getContext('2d');
  pincel.setTransform(1, 0, 0, 1, 0, 0);
  pincel.clearRect(0, 0, largura, altura);
  const z = MAPA.vw.z || 1;
  pincel.setTransform(dpr * z, 0, 0, dpr * z, dpr * MAPA.vw.x, dpr * MAPA.vw.y);
  pincel.globalCompositeOperation = 'source-over';
  const cel = tamanhoDaCelula();
  EFEITOS_VISUAIS.L = EFEITOS_VISUAIS.L.filter(o => {
    const t = Math.max(0, (now - o.t0) / o.dur);
    if (t >= 1) return false;
    desenhaEfeitosVisuais(pincel, o, t, now, cel);
    return true;
  });
  pincel.globalCompositeOperation = 'source-over';
  if (EFEITOS_VISUAIS.L.length) EFEITOS_VISUAIS.raf = requestAnimationFrame(passoDosEfeitos);
  else {
    pincel.setTransform(1, 0, 0, 1, 0, 0);
    pincel.clearRect(0, 0, largura, altura);
    EFEITOS_VISUAIS.raf = 0;
  }
}
function pontoDeLuz(g, x, y, s, c, a) {
  if (!(s > 0.1)) return;
  g.globalAlpha = Math.max(0, Math.min(1, a));
  const gr = g.createRadialGradient(x, y, 0, x, y, s);
  gr.addColorStop(0, c);
  gr.addColorStop(0.45, c + 'cc');
  gr.addColorStop(1, c + '00');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, s, 0, 6.283);
  g.fill();
}
function desenhaProjetil(pincel, efeito, now, cel, cor) {
  const el = Math.max(0, now - efeito.t0),
    fl = Math.min(1, el / efeito.fly),
    x = efeito.a.x + (efeito.b.x - efeito.a.x) * fl,
    y = efeito.a.y + (efeito.b.y - efeito.a.y) * fl;
  if (fl < 1) {
    const ang = Math.atan2(efeito.b.y - efeito.a.y, efeito.b.x - efeito.a.x);
    if (efeito.seta) {
      pincel.globalAlpha = 1;
      pincel.strokeStyle = '#e7e5e4';
      pincel.lineWidth = 2.5;
      pincel.beginPath();
      pincel.moveTo(x - Math.cos(ang) * cel * 0.45, y - Math.sin(ang) * cel * 0.45);
      pincel.lineTo(x, y);
      pincel.stroke();
    } else {
      for (let i = 0; i < 8; i++) {
        const q = Math.max(0, fl - i * 0.025);
        pontoDeLuz(
          pincel,
          efeito.a.x + (efeito.b.x - efeito.a.x) * q,
          efeito.a.y + (efeito.b.y - efeito.a.y) * q,
          cel * (0.28 - i * 0.025),
          cor[i % 3],
          0.9 - i * 0.1
        );
      }
    }
  } else {
    const titulo = (el - efeito.fly) / (efeito.dur - efeito.fly);
    const rr = cel * (efeito.seta ? 0.35 : 0.8);
    pontoDeLuz(pincel, efeito.b.x, efeito.b.y, rr * Math.min(1, titulo * 4), efeito.seta ? '#ffffff' : cor[1], (1 - titulo) * 0.9);
    pincel.globalAlpha = 1 - titulo;
    pincel.strokeStyle = efeito.seta ? '#fca5a5' : cor[0];
    pincel.lineWidth = 2;
    pincel.beginPath();
    pincel.arc(efeito.b.x, efeito.b.y, rr * (0.4 + titulo), 0, 6.283);
    pincel.stroke();
  }
}
function desenhaLinhaDeMagia(pincel, o, t, cel, cor) {
  const origem = o.a,
    b = o.b,
    comprimento = Math.hypot(b.x - origem.x, b.y - origem.y),
    ux = (b.x - origem.x) / comprimento,
    uy = (b.y - origem.y) / comprimento,
    avanco = Math.min(1, t * 2.2),
    ex = origem.x + ux * comprimento * avanco,
    ey = origem.y + uy * comprimento * avanco,
    al = t < 0.55 ? 1 : (1 - t) / 0.45,
    grossura = o.w || cel * 0.5;
  if (o.c === 'eletr') {
    pincel.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      pincel.globalAlpha = al * (k ? 0.6 : 1);
      pincel.strokeStyle = cor[k];
      pincel.lineWidth = k ? 2 : cel * 0.12;
      pincel.beginPath();
      pincel.moveTo(origem.x, origem.y);
      const N = Math.max(4, Math.round(comprimento / (cel * 0.6)));
      for (let i = 1; i <= N; i++) {
        const q = i / N;
        if (q > avanco) break;
        const j = (Math.random() - 0.5) * grossura * 1.2;
        pincel.lineTo(origem.x + ux * comprimento * q - uy * j, origem.y + uy * comprimento * q + ux * j);
      }
      pincel.stroke();
    }
  } else {
    pincel.lineCap = 'round';
    pincel.globalAlpha = al * 0.45;
    pincel.strokeStyle = cor[0];
    pincel.lineWidth = grossura;
    pincel.beginPath();
    pincel.moveTo(origem.x, origem.y);
    pincel.lineTo(ex, ey);
    pincel.stroke();
    pincel.globalAlpha = al;
    pincel.strokeStyle = cor[1];
    pincel.lineWidth = grossura * 0.35;
    pincel.beginPath();
    pincel.moveTo(origem.x, origem.y);
    pincel.lineTo(ex, ey);
    pincel.stroke();
  }
  pontoDeLuz(pincel, ex, ey, grossura * 1.2, cor[1], al);
}
function desenhaExplosao(pincel, efeito, tempo, cel, ez, c) {
  const x = efeito.x,
    y = efeito.y;
  if (efeito.k === 'burst') {
    pontoDeLuz(pincel, x, y, efeito.r * Math.min(1, tempo * 4) * 0.9, c[1], (1 - tempo) * 0.9);
    pontoDeLuz(pincel, x, y, efeito.r * Math.min(1, tempo * 2.5), c[0], (1 - tempo) * 0.6);
  }
  pincel.globalAlpha = Math.max(0, 1 - tempo);
  pincel.strokeStyle = c[0];
  pincel.lineWidth = cel * 0.12 * (1 - tempo) + 1;
  pincel.beginPath();
  pincel.arc(x, y, efeito.r * ez, 0, 6.283);
  pincel.stroke();
  if (efeito.k === 'pulso') {
    pincel.beginPath();
    pincel.arc(x, y, efeito.r * Math.max(0, ez - 0.25), 0, 6.283);
    pincel.stroke();
  }
  efeito.ps.forEach(p => pontoDeLuz(pincel, x + Math.cos(p.an) * p.sp * ez, y + Math.sin(p.an) * p.sp * ez, p.s * (1.4 - tempo), p.c, 1 - tempo));
}
function desenhaEfeitosVisuais(pincel, efeito, tempo, now, cel) {
  const ez = 1 - Math.pow(1 - tempo, 3),
    cores = efeito.cs;
  if (efeito.k === 'burst' || efeito.k === 'pulso') {
    desenhaExplosao(pincel, efeito, tempo, cel, ez, cores);
  } else if (efeito.k === 'cone') {
    efeito.ps.forEach(p => {
      const titulo = Math.max(0, (tempo - p.d) / (1 - p.d));
      if (titulo <= 0) return;
      const e2 = 1 - Math.pow(1 - titulo, 2);
      pontoDeLuz(pincel, efeito.a.x + Math.cos(p.an) * p.sp * e2, efeito.a.y + Math.sin(p.an) * p.sp * e2, p.s * (1 + titulo * 1.5), p.c, (1 - titulo) * 0.95);
    });
    pincel.globalAlpha = (1 - tempo) * 0.25;
    pincel.fillStyle = cores[0];
    pincel.beginPath();
    pincel.moveTo(efeito.a.x, efeito.a.y);
    pincel.arc(efeito.a.x, efeito.a.y, efeito.L * ez, efeito.ang - 0.4636, efeito.ang + 0.4636);
    pincel.closePath();
    pincel.fill();
  } else if (efeito.k === 'linha') {
    desenhaLinhaDeMagia(pincel, efeito, tempo, cel, cores);
  } else if (efeito.k === 'proj') {
    desenhaProjetil(pincel, efeito, now, cel, cores);
  } else if (efeito.k === 'slash') {
    const raio = cel * 0.75,
      st = -2.4 + ez * 2.6;
    pincel.globalAlpha = 1 - tempo;
    pincel.strokeStyle = '#ffffff';
    pincel.lineCap = 'round';
    pincel.lineWidth = cel * 0.1 * (1 - tempo) + 1;
    pincel.beginPath();
    pincel.arc(efeito.x, efeito.y, raio, st - 1.1, st);
    pincel.stroke();
    pincel.strokeStyle = '#fca5a5';
    pincel.lineWidth = 2;
    pincel.beginPath();
    pincel.arc(efeito.x, efeito.y, raio * 0.85, st - 0.9, st);
    pincel.stroke();
  } else if (efeito.k === 'cura') {
    efeito.ps.forEach(p => {
      const tt = Math.max(0, (tempo - p.d) / (1 - p.d));
      if (tt <= 0) return;
      pontoDeLuz(pincel, efeito.x + p.x, efeito.y + p.y - p.v * tt, p.s * (1.5 - tt), p.c, Math.sin(tt * 3.1416));
    });
    pincel.globalAlpha = (1 - tempo) * 0.8;
    pincel.strokeStyle = cores[0];
    pincel.lineWidth = 2;
    pincel.beginPath();
    pincel.arc(efeito.x, efeito.y, efeito.r * (0.6 + ez * 0.6), 0, 6.283);
    pincel.stroke();
  }
  pincel.globalAlpha = 1;
}
function fxArea(A, tipo) {
  const c = coresDoEfeito(tipo),
    cel = tamanhoDaCelula();
  if (A.f === 'cone') mostraEfeitoVisual({ k: 'cone', a: A.a, b: A.b, c });
  else if (A.f === 'linha') mostraEfeitoVisual({ k: 'linha', a: A.a, b: A.b, c, w: A.W || 0 });
  else if (A.f === 'cubo') {
    const L = Math.abs(A.b.x - A.a.x);
    mostraEfeitoVisual({ k: 'burst', x: (A.a.x + A.b.x) / 2, y: (A.a.y + A.b.y) / 2, r: L * 0.7, c });
  } else mostraEfeitoVisual({ k: 'burst', x: A.a.x, y: A.a.y, r: Math.max(cel * 0.6, Math.hypot(A.b.x - A.a.x, A.b.y - A.a.y)), c });
}

/* ---- efeitos animados de magias e ataques ---- */
const EFEITOS_VISUAIS = { L: [], raf: 0 };
