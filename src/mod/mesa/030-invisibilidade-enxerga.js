const andarDoObjeto = o => {
  const d = o.dados,
    s = d.z && d.z.em && d.z.src && MAPA.toks.get(d.z.src);
  return s ? andarDe(s) : d.and || '';
};
const andares = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'andar' && o.dados).sort((a, b) => (+a.dados.ord || 0) - (+b.dados.ord || 0));
const nomeDoAndar = id => (id ? (OBJETOS_DA_MESA.m.get(id) || { dados: {} }).dados.n || 'Andar' : 'Térreo');
const noAndarAtual = o => andarDoObjeto(o) === (MAPA.and || '');
/* jogador e TV acompanham o andar do próprio personagem */
function andAuto() {
  if (!SESSAO) return;
  let a = MAPA.and || '';
  if (a && !OBJETOS_DA_MESA.m.has(a) && OBJETOS_DA_MESA.last) a = '';
  if (!SESSAO.souMestre) {
    if (TV && MAPA.tvV && MAPA.tvV.an != null) a = MAPA.tvV.an;
    else {
      const t = (TV ? null : meuTokenNaCena()) || [...MAPA.toks.values()].find(t => (TV ? t.membro : tokenEhMeu(t)));
      a = t ? andarDe(t) : '';
    }
    if (a && !OBJETOS_DA_MESA.m.has(a)) a = '';
  }
  if (a !== (MAPA.and || '')) vaiAoAndar(a);
}
function vaiAoAndar(a) {
  a = a && OBJETOS_DA_MESA.m.has(a) ? a : '';
  if ((MAPA.and || '') === a) return;
  MAPA.and = a;
  MAPA.wd = null;
  MAPA.tpA = MAPA.tpAb ? MAPA.tpA : null;
  MAPA.murLast = null;
  const o = a && OBJETOS_DA_MESA.m.get(a);
  leNevoa(a ? o.dados.fog || '' : MAPA.fogB || '');
  if (a) baixaAndar(a);
  if ($('#mapa')) {
    const v = { ...MAPA.vw };
    desenhaMapa();
    MAPA.vw = v;
    aplicaVista();
    desenhaNotas();
    desenhaMapaMuros();
    desenhaPassagens();
    desenhaBarraDaMesa();
  }
}
async function baixaAndar(id) {
  const objeto = OBJETOS_DA_MESA.m.get(id);
  if (!objeto) return null;
  const c = andarNoDesfazer.get(id);
  if (c && c.v === objeto.dados.iv) return c.i;
  if (c && c.car === objeto.dados.iv) return null;
  andarNoDesfazer.set(id, { ...(c || {}), car: objeto.dados.iv });
  let r;
  try {
    r = await SUPABASE.from('sessao_objs').select('grande').eq('id', id).maybeSingle();
  } catch (e) {
    r = null;
  }
  if (!r || r.error || !r.data) {
    andarNoDesfazer.delete(id);
    return null;
  }
  const i = imagemSegura(r.data.grande) || '';
  andarNoDesfazer.set(id, { v: objeto.dados.iv, i });
  if ((MAPA.and || '') === id && $('#mapa')) desenhaMapa();
  return i;
}
const andImagem = () => {
  if (!MAPA.and) return MAPA.img;
  const o = OBJETOS_DA_MESA.m.get(MAPA.and),
    c = andarNoDesfazer.get(MAPA.and);
  if (o && (!c || c.v !== o.dados.iv)) setTimeout(() => baixaAndar(MAPA.and), 0);
  return (c && c.i) || null;
};
async function gravaAndar(objeto, img) {
  const ex = OBJETOS_DA_MESA.m.has(objeto.id),
    linha = { id: objeto.id, sessao: SESSAO.id, tipo: 'andar', dono: usuarioLogado.id, oculto: false, dados: objeto.dados };
  let r;
  try {
    r = ex
      ? await SUPABASE.from('sessao_objs')
          .update({ dados: objeto.dados, ...(img !== undefined ? { grande: img } : {}), atualizado: new Date().toISOString() })
          .eq('id', objeto.id)
      : await SUPABASE.from('sessao_objs').insert({ ...linha, grande: img || null });
  } catch (e) {
    r = { error: e };
  }
  if (r && r.error) {
    erroNoObjeto(r.error);
    return false;
  }
  OBJETOS_DA_MESA.m.set(objeto.id, linha);
  marcaMovimento(objeto.id);
  if (img !== undefined) andarNoDesfazer.set(objeto.id, { v: objeto.dados.iv, i: img || '' });
  mandaParaMesa('obj', { o: linha });
  desenhaObjetos();
  return true;
}
function janelaDeAndares() {
  const lista = andares(),
    n = a => [...MAPA.toks.values()].filter(t => andarDe(t) === a).length,
    li = (id, nome) =>
      `<div class="andl${(MAPA.and || '') === id ? ' on' : ''}">` +
      `<button class="andn" data-a="andvai" data-v="${esc(id)}"><b>${esc(nome)}</b>` +
      `<small>${n(id)} token${n(id) === 1 ? '' : 's'}</small></button>` +
      (id ? `<button class="x" data-a="andapaga" data-v="${esc(id)}" aria-label="Apagar ${esc(nome)}">×</button>` : '') +
      (id
        ? `<button class="btn sm ghost" data-a="andnome" data-v="${esc(id)}">Renomear</button>` +
          `<label class="btn sm ghost" style="cursor:pointer">Imagem` +
          `<input type="file" accept="image/*" data-andimg="${esc(id)}" hidden></label>`
        : '') +
      `<button class="btn sm ghost" data-a="andleva" data-v="${esc(id)}">Trazer o grupo</button></div>`;
  return (
    `<h3>Andares</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">Toque num andar para vê-lo. Cada jogador vê o andar do próprio` +
    ` personagem. Para ligar dois andares com uma escada, use Teleportes: marque a entrada, troque de andar e marque a` +
    ` saída.</p><div style="display:grid;gap:6px">` +
    [...lista]
      .reverse()
      .map(o => li(o.id, o.dados.n))
      .join('') +
    `${li('', 'Térreo')}</div>` +
    `<label class="btn pri" style="cursor:pointer;width:100%;margin-top:12px">Novo andar: escolher a imagem` +
    `<input type="file" accept="image/*" data-andimg="" hidden></label>` +
    `<p class="mute" id="and-st" role="status"` +
    ` style="font-size:13px;margin:8px 0 0">Use imagens do mesmo tamanho do térreo, para as paredes e a grade baterem.</p>` +
    `<div class="row" style="justify-content:flex-end;margin-top:8px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
async function andImagemPreparada(f) {
  let u = await comprimeImagem(f, 2400, 0.82);
  if (u.length > 3300000) u = await comprimeImagem(f, 1800, 0.72);
  if (u.length > 3300000) u = await comprimeImagem(f, 1400, 0.65);
  return u;
}
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.dataset && alvoDoClique.dataset.tkand !== undefined) {
    const token = MAPA.toks.get(alvoDoClique.dataset.tkand);
    if (token) {
      await salvaDadosDoToken(token, { and: alvoDoClique.value || undefined });
      MAPA.sel = null;
      desenhaMapaTokens();
      avisaNaMesa(infoDoToken(token).nome + ' foi para ' + nomeDoAndar(alvoDoClique.value) + '.');
    }
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.andvai !== undefined) {
    vaiAoAndar(alvoDoClique.value);
    return;
  }
  if (!alvoDoClique.dataset || alvoDoClique.dataset.andimg === undefined || !alvoDoClique.files || !alvoDoClique.files[0]) return;
  const elemento = $('#and-st'),
    id = alvoDoClique.dataset.andimg;
  if (elemento) elemento.textContent = 'Preparando a imagem…';
  try {
    const u = await andImagemPreparada(alvoDoClique.files[0]),
      objeto = id && OBJETOS_DA_MESA.m.get(id),
      L = andares(),
      n = L.length + 1;
    if (
      await gravaAndar(
        objeto ? { id, dados: { ...objeto.dados, iv: Date.now() } } : { id: 'an' + uid(), dados: { n: n + 'º andar', ord: n, iv: Date.now() } },
        u
      )
    ) {
      if (!id) vaiAoAndar(andares().slice(-1)[0].id);
      abreJanela(janelaDeAndares());
      desenhaMapa();
    } else if (elemento) elemento.textContent = 'Não foi possível salvar o andar.';
  } catch (err) {
    if (elemento) elemento.textContent = 'Não foi possível usar essa imagem. ' + (err.message || '');
  }
});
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
      const dist = (Math.hypot(src.x - alvo.x, src.y - alvo.y) / cel) * metros - (((+src.tam || 1) + (+alvo.tam || 1)) / 2) * metros;
      if (dist <= +aura.r + 0.01 && bonus > best.v) best = { v: bonus, n: aura.n };
    });
  });
  return best;
}
/* resistências e imunidades que uma aura dá a quem está perto. A própria ficha de quem tem a aura já conta a dela */
const auraPerto = (a, b, r) =>
  (Math.hypot(a.x - b.x, a.y - b.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5) - (((+a.tam || 1) + (+b.tam || 1)) / 2) * (+gradeDoMapa().m || 1.5) <=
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
function desenhaAurasDoToken(cel, token, pvis, el) {
  {
    const AU = pvis === 1 || SESSAO.souMestre ? aurasDoToken(token) : [];
    let elemento = el.querySelector('.tkauras');
    if (AU.length) {
      if (!elemento) {
        elemento = document.createElement('div');
        elemento.className = 'tkauras';
        el.prepend(elemento);
      } else if (elemento !== el.firstChild) el.prepend(elemento);
      const m = +gradeDoMapa().m || 1.5,
        s0 = (+token.tam || 1) * cel;
      elemento.innerHTML = AU.map(a => {
        const D = s0 + 2 * (+a.r / m) * cel;
        return (
          `<i style="width:${D}px;height:${D}px;border-color:${esc(a.cor || '#f5c542')};background:${esc(a.cor || '#f5c542')}1f"` +
          ` title="${esc(a.n)} · ${a.r} m"></i>`
        );
      }).join('');
    } else if (elemento) elemento.remove();
  }
}
/* imagem do token (com o enquadramento escolhido) ou, sem imagem, a cor: usado no mapa e na fila do combate */
const imagemDoTokenEstilo = info =>
  info.img
    ? `background-image:url('${info.img}')${info.f && !info.f.tokImg && info.f.foto && info.img === imagemSegura(info.f.foto) ? fotoAntecedenteEstilo(info.f) : info.fotoPos ? fotoAntecedenteEstilo({ fotoPos: info.fotoPos }) : ''}`
    : `background:${esc(info.cor)}`;
function aneisDoTokenHTML(cel, token, info, pv, ini, alv) {
  return (
    (token.dados && Array.isArray(token.dados.aneis) && token.dados.aneis.length
      ? `<span class="tkan" style="box-shadow:` +
        token.dados.aneis
          .slice(0, 3)
          .map((c, k) => `0 0 0 ${(k + 1) * Math.max(2, cel * 0.05)}px ${/^#[0-9a-f]{6}$/i.test(c) ? c : '#fff'}`)
          .join(',') +
        `"></span>`
      : '') +
    (alv ? `<span class="tkalvo${alv === 2 ? ' meu' : ''}"></span>` : '') +
    `<div class="tkr ${anelClasse(info.anel)}" style="${anelVariaveis(info.cor, info.anel)}"><div class="tki" style="` +
    imagemDoTokenEstilo(info) +
    (info.cond.includes('morto') || (pv && pv[0] <= 0) ? ';filter:grayscale(1) brightness(.7)' : '') +
    `">${info.img ? '' : esc(ini)}</div>`
  );
}
function refazLuzSeMudou() {
  {
    const config = configDaLuz(),
      dk = config.on
        ? [
            config.amb,
            MAPA.and || '',
            OBJETOS_DA_MESA.ver,
            MAPA.dinVerJog ? 1 : 0,
            larguraDoMapa(),
            alturaDoMapa(),
            MAPA.meta && MAPA.meta.iv,
            ...luzMeus().map(t => t.x + ',' + t.y + ',' + ((t.dados || {}).ve ?? '') + ',' + ((t.dados || {}).lz ?? ''))
          ].join('|')
        : 'off' + OBJETOS_DA_MESA.ver;
    if (dk !== LUZ_DINAMICA.key) {
      LUZ_DINAMICA.key = dk;
      luzAgenda();
    }
  }
}
/* o token aparece nesta tela? (andar, oculto, invisível, plano, névoa e escuridão) */
function tokenAparece(token) {
  const souMestre = SESSAO.souMestre;
  if ((token.oculto && !souMestre) || andarDe(token) !== (MAPA.and || '')) return false;
  if ((tokenInvisivel(token) && !souMestre && !podeVerInvocacao(token)) || !planoVisivel(token)) {
    if (MAPA.sel === token.id) MAPA.sel = null;
    return false;
  }
  if (souMestre || token.dono === usuarioLogado.id) return true;
  if (nevoaTapa(token.x, token.y)) return false;
  return !MAPA.dinVis || token.membro === usuarioLogado.id || luzVeNoPonto(token.x, token.y) || percebidoAsCegas(token);
}
/* o elemento do token no mapa; cria se for novo */
function elementoDoToken(box, token) {
  const existente = box.querySelector(`[data-tok="${CSS.escape(token.id)}"]`);
  if (existente) return existente;
  const el = document.createElement('div');
  el.className = 'tok nasce'; // sem deslizar: o primeiro lugar não vem do canto da tela
  el.dataset.tok = token.id;
  box.appendChild(el);
  return el;
}
/* o maior fica por baixo, para não esconder os pequenos */
const camadaPeloTamanho = tamanho => (tamanho <= 1 ? 4 : tamanho <= 2 ? 3 : tamanho <= 3 ? 2 : tamanho <= 4 ? 1 : 0);
function barraDeVidaDoTokenHTML(info, soBarra, pv, pct, tipo) {
  return pv
    ? `<span class="tkhp">` +
        `<i style="width:${pct}%;background:${pct <= 25 ? '#c0262d' : pct <= 50 ? '#c77a12' : '#b3263a'}">` +
        `</i>${tipo ? `<i class="tmp" style="width:${tipo}%"></i>` : ''}` +
        (soBarra ? '' : `<b>${pv[0]}/${pv[1]}${info.temp ? ' +' + info.temp : ''}</b>`) +
        `</span>`
    : '';
}
function desenhaToken(box, cel, token) {
  const inv = tokenInvisivel(token),
    pvis = planoVisivel(token),
    pl = planoBase(token);
  const montaria = montariaDe(token);
  if (montaria) montariaSincroniza(token, montaria);
  const info = infoDoToken(token),
    tv = info.imgMont ? Math.max(+token.tam || 1, +(montaria || {}).tam || 1) : +token.tam || 1,
    sz = tv * cel;
  MAPA.tv = MAPA.tv || new Map();
  MAPA.tv.set(token.id, tv);
  const el = elementoDoToken(box, token);
  const ver = info.pub || podeMexerNoToken(token),
    soBarra = !ver && !!(token.dados && token.dados.barra),
    pv = ver || soBarra ? info.pv : null,
    pct = pv ? Math.max(0, Math.min(100, (pv[0] / Math.max(1, pv[1])) * 100)) : null,
    tipo = pv && info.temp ? Math.min(100, (info.temp / Math.max(1, pv[1])) * 100) : 0,
    ini = (info.nome || '?')
      .trim()
      .split(/\s+/)
      .map(w => w[0] || '')
      .join('')
      .slice(0, 2)
      .toUpperCase();
  const cds = info.cond.map(k => CONDICOES.find(c => c[0] === k)).filter(Boolean),
    cRing = condicaoAneis(token.id, cds, info.exa, sz),
    alv = alvoTem(token);
  const html =
    `${aneisDoTokenHTML(cel, token, info, pv, ini, alv)}` +
    `</div>${cRing.h}${barraDeVidaDoTokenHTML(info, soBarra, pv, pct, tipo)}` +
    (ver && info.ca != null && !isNaN(info.ca) ? `<span class="tkca">${info.ca}</span>` : '') +
    (alturaDe(token) ? `<span class="tkalt" title="Altura">↑${textoEmMetros(alturaDe(token))}</span>` : '') +
    (info.mont && !info.imgMont ? `<span class="tkmont" title="Montado">♞</span>` : '') +
    `<span class="tkn"` +
    (cRing.ext ? ` style="margin-top:${Math.round(cRing.ext)}px"` : '') +
    `>${token.dados && token.dados.trava ? '🔒 ' : ''}${esc(info.nome)}${token.oculto ? ' (oculto)' : ''}${inv && !SESSAO.souMestre && !tokenEhMeu(token) ? ' 👁' : ''}${pl !== 'material' ? ' ' + nomeDoPlano(pl)[2] : ''}` +
    `</span>`;
  if (el._h !== html) {
    el.innerHTML = html;
    el._h = html;
  }
  el.style.width = el.style.height = sz + 'px';
  el.style.zIndex = info.mont ? 6 : camadaPeloTamanho(+token.tam || 1);
  const cavaleiro = info.cav && MAPA.toks.get(info.cav);
  el.classList.toggle('montH', !!(cavaleiro && montariaImagemDe(cavaleiro)));
  el.style.fontSize = Math.max(9, cel * 0.2) + 'px';
  el.classList.toggle('oc', !!token.oculto);
  /* Cyberpunk: anel da NET em quem está conectado e ícone de terminal no ponto de acesso */
  el.classList.toggle('netlig', !!(token.dados && token.dados.net));
  el.classList.toggle('netponto', !!(token.dados && token.dados.netp));
  el.classList.toggle('invis', inv);
  desenhaAurasDoToken(cel, token, pvis, el);
  el.dataset.plano = pl;
  el.classList.toggle('outrop', pvis === 2);
  el.classList.toggle('hpb', !!pv);
  el.classList.toggle('vez', ehAVezDoToken(token));
  marcaDeFerido(el, token, info);
  marcaDaMira(el, token);
  el.classList.toggle('naarea', !!(MAPA.naArea && MAPA.naArea.has(token.id)));
  el.classList.toggle('sel', MAPA.sel === token.id);
  el.classList.toggle('msel', !!(MAPA.msel && MAPA.msel.has('tk:' + token.id)));
  el.classList.toggle('meu', podeMexerNoToken(token));
  el.setAttribute('aria-label', info.nome + (el.classList.contains('ferido') ? ', muito ferido' : ''));
  posicionaToken(token, el);
}
function desenhaMapaTokens() {
  if (typeof cpNetMesaRepinta === 'function') cpNetMesaRepinta();
  const box = $('#mapaToks');
  if (!box) {
    return;
  }
  cuidaDosAlvosMarcados(); // mod/mesa/055
  redesenhaDescanso(); // a vida de quem descansou chega depois da resposta (174)
  desenhaGuiaDaMesa();
  andAuto();
  if (iniciativaLigada() && !MAPA.iniAg) {
    MAPA.iniAg = true;
    setTimeout(() => {
      MAPA.iniAg = false;
      desenhaIniciativa();
      desenhaSalvaguardas();
    }, 0);
  }
  const cel = tamanhoDaCelula(),
    vivos = new Set();
  refazLuzSeMudou();
  MAPA.toks.forEach(token => {
    if (!tokenAparece(token)) return;
    vivos.add(token.id);
    desenhaToken(box, cel, token);
  });
  box.querySelectorAll('.tok').forEach(el => {
    if (!vivos.has(el.dataset.tok)) el.remove();
  });
  desenhaPresencas(box, cel); // quem eu sinto e não vejo (225)
  confereOcultos(); // quem os jogadores sentiriam (226)
  desenhaPainelDoToken();
  montariaVigia();
  montariaDevolvePv(); // o dano da montaria volta para a ficha (156)
  acompanhaChegada();
  agendaAparencias();
}
function posicionaToken(token, el) {
  {
    const montaria = montariaDe(token);
    if (montaria) montariaSincroniza(token, montaria);
    const r = cavaleiroDe(token);
    if (r && r !== montaria) {
      montariaSincroniza(r, token);
      posicionaToken(r);
    }
  }
  el = el || document.querySelector(`#mapaToks [data-tok="${CSS.escape(token.id)}"]`);
  if (!el) return;
  const s = ((MAPA.tv && MAPA.tv.get(token.id)) || +token.tam || 1) * tamanhoDaCelula();
  el.style.transform = `translate(${token.x - s / 2}px,${token.y - s / 2}px)`;
  if (el.classList.contains('nasce')) requestAnimationFrame(() => el.classList.remove('nasce'));
  if (MAPA.sel === token.id) requestAnimationFrame(posicionaPainelDoToken);
}
function encaixaNaGrade(token) {
  const grade = gradeDoMapa();
  if (!grade.on || !gradeImantada() || MAPA.altSnap) return;
  const celula = tamanhoDaCelula(),
    n = +token.tam || 1,
    ox = +grade.ox || 0,
    oy = +grade.oy || 0,
    off = n < 1 || Math.round(n) % 2 ? celula / 2 : 0;
  token.x = ox + Math.round((token.x - ox - off) / celula) * celula + off;
  token.y = oy + Math.round((token.y - oy - off) / celula) * celula + off;
}
function desenhaMapaRegua() {
  const elemento = $('#mapaRegua');
  if (!elemento) return;
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    grade = gradeDoMapa(),
    celula = tamanhoDaCelula(),
    zoom = MAPA.vw.z || 1;
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  const lista = [];
  if (MAPA.rg) lista.push({ ...MAPA.rg, eu: 1 });
  const arraste = linhaDoArraste(); // 107-caminho-do-token.js
  if (arraste) lista.push(arraste);
  Object.values(MAPA.rgOut).forEach(x => {
    if (x && (x.pts || x.a) && x.b) lista.push(x);
  });
  const meuDesl = (() => {
    const F_ = fichaDoMembro(usuarioLogado && usuarioLogado.id);
    return F_.c ? (F_.f && ehCpr(F_.f) ? F_.c.at.mov * 2 : +F_.c.desl || 0) : 0;
  })();
  elemento.innerHTML = lista
    .map(regua => {
      const pontos = [...(regua.pts || [regua.a]), regua.b];
      let quadrados = 0;
      for (let i = 1; i < pontos.length; i++)
        quadrados += Math.round(Math.max(Math.abs(pontos[i].x - pontos[i - 1].x), Math.abs(pontos[i].y - pontos[i - 1].y)) / celula);
      const mt = quadrados * (+grade.m || 1.5),
        m = String(Math.round(mt * 10) / 10).replace('.', ','),
        fs = 15 / zoom,
        passou = regua.eu && meuDesl && mt > meuDesl + 0.01,
        cor = regua.cor || (regua.eu ? (passou ? '#f87171' : '#f5c542') : '#7dd3fc');
      return (
        `<polyline points="${pontos.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${cor}" stroke-width="${3 / zoom}"` +
        ` stroke-dasharray="${9 / zoom} ${6 / zoom}" stroke-linecap="round" stroke-linejoin="round"/>` +
        pontos.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${(i === 0 || i === pontos.length - 1 ? 5 : 3.5) / zoom}" fill="${cor}"/>`).join('') +
        (regua.rotulo
          ? rotuloDoArrasteSVG(regua, zoom)
          : `<text x="${regua.b.x + 12 / zoom}" y="${regua.b.y - 12 / zoom}" font-size="${fs}" fill="#fff" stroke="#000"` +
            ` stroke-width="${3.5 / zoom}" paint-order="stroke" font-family="system-ui,sans-serif"` +
            ` font-weight="800">${quadrados} ${quadrados === 1 ? 'quadrado' : 'quadrados'} · ${m} m` +
            (regua.eu && meuDesl ? ' de ' + String(meuDesl).replace('.', ',') + ' m' : '') +
            `${regua.n && !regua.eu ? ' · ' + esc(regua.n) : ''}</text>`) +
        (regua.eu && regua.fim && pontos.length
          ? `<text x="${regua.b.x + 12 / zoom}" y="${regua.b.y + 8 / zoom}" font-size="${11 / zoom}" fill="#fff" stroke="#000"` +
            ` stroke-width="${3 / zoom}" paint-order="stroke"` +
            ` font-family="system-ui,sans-serif">arraste do ponto final para continuar</text>`
          : '')
      );
    })
    .join('');
}
function condicoesDoTokenHTML(token, info, cds) {
  return (
    (info.cond.length
      ? `<div class="chips" style="margin-top:8px">` +
        info.cond
          .map(k => CONDICOES.find(c => c[0] === k))
          .filter(Boolean)
          .map(
            c =>
              `<button class="chip on" data-a="mpcond" data-id="${esc(token.id)}" data-v="${c[0]}" title="Tirar">` +
              `<span class="cdot" style="background:${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}"></span>${c[2]} ×</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `<details class="mpconds"${window._cdOpen ? ' open' : ''}>` +
    `<summary>Condições${info.cond.length ? ' (' + info.cond.length + ')' : ''}</summary>` +
    `<div class="chips" style="margin-top:6px">` +
    cds
      .map(
        c =>
          `<button class="chip${info.cond.includes(c[0]) ? ' on' : ''}" data-a="mpcond" data-id="${esc(token.id)}"` +
          ` data-v="${c[0]}"><span class="cdot" style="background:${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}"></span>${c[2]}` +
          (c[0] === 'exausto' && info.cond.includes('exausto') ? ' ' + (info.exa || 1) : '') +
          `</button>`
      )
      .join('') +
    `</div>`
  );
}
/* o que se usa em toda rodada: dano e cura (Enter aplica o dano). Os números ficam em "Mais opções" */
function monstroNoTokenHTML(token) {
  return (
    `<div class="expr" style="margin-top:8px">` +
    `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">` +
    `<button class="btn sm" data-a="mpdano" data-v="${esc(token.id)}" style="color:var(--acc)">− Dano</button>` +
    `<button class="btn sm" data-a="mpcura" data-v="${esc(token.id)}" style="color:var(--ok)">+ Cura</button></div>` +
    `<div style="margin-top:6px">${tipoSelecionado('mp-qt')}</div>\n`
  );
}
function numerosDoMonstroHTML(token, dados) {
  const campo = (k, nome, valor) =>
    `<div><label for="mpst-${k}">${nome}</label>` +
    `<input id="mpst-${k}" type="number" inputmode="numeric" data-mpst="${k}" data-id="${esc(token.id)}" value="${esc(valor)}"></div>`;
  return (
    `<div class="mini mpshp" style="margin-top:8px">` +
    campo('hp', 'PV', dados.hp ?? '') +
    campo('max', 'PV máx.', dados.max ?? '') +
    campo('temp', 'PV temp.', dados.temp || '') +
    campo('ca', 'CA', dados.ca ?? '') +
    `</div>`
  );
}
function pnjDoCyberpunkHTML(token, dados, st) {
  return (
    `<div class="mini mpshp cpnpc">${st('hp', 'PV')}${st('max', 'PV máx.')}${st('ref', 'REF')}${st('ca', 'PB corpo')}${st('cab', 'PB cabeça')}${st('esq', 'Evasão')}${st('mov', 'MOV')}` +
    `</div><p class="cpnpch">Evasão = DES + perícia Evasão.` +
    (cpPnjMod(dados) ? ` Ferido: ${cpPnjMod(dados)} em ataques e Evasão.` : '') +
    ((dados.crit || []).length
      ? `<br>Lesões: <b>${dados.crit.map(x => esc(x.n)).join(', ')}</b>` +
        (() => {
          const o = cpCriticoModificadores({ crit: dados.crit });
          return (
            (o.mov ? ` · MOV ${o.mov}` : '') +
            (o.dist ? ` · ${o.dist} à distância` : '') +
            (o.cc ? ` · ${o.cc} corpo a corpo` : '') +
            (o.semEsq ? ' · sem esquiva' : '')
          );
        })() +
        ` <button class="btn sm ghost" data-a="cpPnjCura" data-id="${esc(token.id)}">Tirar lesões</button>`
      : '') +
    `</p>` +
    ((dados.armas || []).length
      ? `<div class="cpnpcw">` +
        dados.armas
          .map(
            (w, j) =>
              `<div class="cpnpcwl"><span>` +
              `<b>${esc(w.n)}</b> · ${esc(w.dano)} · base ${w.base}${w.cap ? ` · <b>${+w.mun || 0}/${w.cap}</b>` : ''}</span>` +
              (w.cap && (+w.mun || 0) < w.cap
                ? `<button class="btn sm ghost" data-a="cpPnjRec" data-id="${esc(token.id)}" data-v="${j}">🎒 Recarregar</button>`
                : '') +
              `</div>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n  <div class="expr" style="margin-top:8px">` +
    `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">`
  );
}
function aneisDeMarcacaoHTML(token, pode) {
  let maximo = '';
  if (pode)
    maximo +=
      `<label style="margin-top:10px">Anéis de marcação</label>` +
      `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">` +
      ANEL_COR.map(
        ([c, n]) =>
          `<button class="mtcor${((token.dados || {}).aneis || []).includes(c) ? ' on' : ''}" data-a="mpanel"` +
          ` data-id="${esc(token.id)}" data-v="${c}" style="background:${c}" aria-label="Anel ${n}" title="${n}"></button>`
      ).join('') +
      `<span style="flex:1"></span>` +
      `<button class="btn sm${(token.dados || {}).trava ? ' pri' : ' ghost'}" data-a="mptrv" data-v="${esc(token.id)}">` +
      ((token.dados || {}).trava ? '🔒 Posição travada' : '🔓 Travar posição') +
      `</button></div>`;
  return maximo;
}
/* o mestre escolhe o que os jogadores veem: os números, só a barra ou nada */
function mostrarVidaHTML(token, dados, valores) {
  return (
    `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0;font-size:13px">` +
    `<input type="checkbox" data-mppub="${esc(token.id)}"${dados.pub ? ' checked' : ''}` +
    ` style="width:18px;min-height:18px"> Mostrar ${valores} aos jogadores</label>` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0;font-size:13px"` +
    ` title="Os jogadores veem a barra diminuir, sem os números">` +
    `<input type="checkbox" data-mpbarra="${esc(token.id)}"${dados.barra ? ' checked' : ''}${dados.pub ? ' disabled' : ''}` +
    ` style="width:18px;min-height:18px"> Mostrar só a barra de vida (sem números)</label>`
  );
}
function segundaFormaHTML(token, info, dados) {
  return (
    `<label style="margin-top:10px">Segunda forma${info.ficha ? ' (transformação)' : ''}</label>` +
    `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label class="btn sm" style="cursor:pointer">` +
    (MAPA.imgs2[token.id] ? 'Trocar imagem da 2ª forma' : 'Imagem da 2ª forma') +
    `<input type="file" accept="image/*" data-mpimg2="${esc(token.id)}" hidden></label>` +
    (MAPA.imgs2[token.id] ? `<img src="${imagemSegura(MAPA.imgs2[token.id])}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">` : '') +
    `<input data-mpst="nome2" data-id="${esc(token.id)}" value="${esc(dados.nome2 || '')}"` +
    ` placeholder="Nome da forma (ex.: Urso)" aria-label="Nome da 2ª forma" style="flex:1;min-width:140px">` +
    (MAPA.imgs2[token.id] || dados.nome2
      ? `<button class="btn sm${dados.forma ? ' pri' : ''}" data-a="mpforma"` +
        ` data-v="${esc(token.id)}">${dados.forma ? '↩ Voltar à forma normal' : '⇄ Transformar'}</button>`
      : '') +
    `</div>`
  );
}
function visaoELuzDoTokenHTML(token, dados) {
  return (
    `<div class="mini" style="margin-top:10px"><div><label for="mpst-ve">Visão no escuro (m)</label>` +
    `<input id="mpst-ve" type="number" min="0" step="1.5" data-mpst="ve" data-id="${esc(token.id)}"` +
    ` value="${esc(dados.ve ?? '')}" placeholder="` +
    visaoNoEscuro({ ...token, dados: { ...dados, ve: undefined } }) +
    `"></div><div><label for="mpst-lz">Luz que carrega (m)</label>` +
    `<input id="mpst-lz" type="number" min="0" step="1.5" data-mpst="lz" data-id="${esc(token.id)}"` +
    ` value="${esc(dados.lz ?? '')}" placeholder="0 (tocha: 12)"></div></div>`
  );
}
function alturaDoTokenHTML(token, a, q) {
  return (
    `<div class="altl"><span>Altura</span>` +
    `<button class="btn sm ghost" data-a="mpalt" data-id="${esc(token.id)}" data-v="-1"` +
    ` aria-label="Descer"${a ? '' : ' disabled'}>−</button><b>${a ? textoEmMetros(a) : 'no chão'}</b>` +
    `<button class="btn sm ghost" data-a="mpalt" data-id="${esc(token.id)}" data-v="1" aria-label="Subir">+</button>` +
    (a
      ? `<button class="btn sm" data-a="mpcai" data-id="${esc(token.id)}"` +
        ` title="Cai até o chão${q ? ': ' + q + 'd6 de concussão e fica caído' : ''}">Cair${q ? ' (' + q + 'd6)' : ''}</button>`
      : '') +
    `</div>`
  );
}
/* para quem não controla o token: as condições, sem botões */
function condicoesEscritasHTML(info) {
  return (
    `<p style="margin:8px 0 0;font-size:14px">` +
    info.cond
      .map(k => {
        const c = CONDICOES.find(x => x[0] === k);
        return c
          ? `<span class="cdot" style="background:${(CORES_DAS_CONDICOES[k] || ['#888'])[0]}">` +
              `</span>${esc(c[2])}${k === 'exausto' && info.exa ? ' ' + info.exa : ''}`
          : '';
      })
      .join(' · ') +
    `</p>`
  );
}
function exaustaoDoTokenHTML(token, info) {
  return info.cond.includes('exausto')
    ? `<div class="row" style="gap:6px;align-items:center;margin-top:6px">` +
        `<span class="mute" style="font-size:13px">Nível de exaustão</span>` +
        `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(token.id)}" data-v="-1">−</button><b>${info.exa || 1}</b>` +
        `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(token.id)}" data-v="1">+</button></div>`
    : '';
}
function mapaSelecionadoExtra(token, info, pode) {
  const dados = token.dados || {},
    souMestre = SESSAO.souMestre,
    CPM = mesaEhCyberpunk(SESSAO);
  let html = '',
    maximo = '';
  if (pode && !info.ficha && CPM) {
    const st = (k, n) =>
      `<div><label for="mpst-${k}">${n}</label>` +
      `<input id="mpst-${k}" type="number" inputmode="numeric" data-mpst="${k}" data-id="${esc(token.id)}"` +
      ` value="${esc(dados[k] ?? '')}"></div>`;
    html +=
      `${pnjDoCyberpunkHTML(token, dados, st)}` +
      `<button class="btn sm" data-a="mpdano" data-v="${esc(token.id)}" style="color:var(--acc)">− Dano</button>` +
      `<button class="btn sm" data-a="mpcura" data-v="${esc(token.id)}" style="color:var(--ok)">+ Cura</button></div>\n  ` +
      `<p class="mute" style="font-size:12px;margin:6px 0 0">Com REF 8 ou mais e a Evasão preenchida, o PNJ esquiva de tiros` +
      ` sozinho. Sem PB da cabeça, vale o do corpo.</p>`;
    if (souMestre) maximo += mostrarVidaHTML(token, dados, 'PV e PB');
  } else if (pode && !info.ficha) {
    html += monstroNoTokenHTML(token);
    maximo += numerosDoMonstroHTML(token, dados);
    if (souMestre) maximo += mostrarVidaHTML(token, dados, 'PV e CA');
  } else if (pode && info.ficha)
    maximo +=
      `<p class="mute" style="font-size:13px;margin:8px 0 0">` +
      (CPM ? 'PV e PB vêm da ficha do personagem.' : 'PV, PV temporário e CA vêm da ficha do personagem.') +
      `</p>`;
  html += montariaPainel(token, pode);
  const cds = CPM ? CONDICOES.filter(c => ['caido', 'agarrado', 'cego', 'morto'].includes(c[0])) : condicoesDoSistema();
  if (pode) html += `${condicoesDoTokenHTML(token, info, cds)}</details>` + exaustaoDoTokenHTML(token, info);
  else if (info.cond.length) html += condicoesEscritasHTML(info);
  if (pode && MAPA.v2 !== false) {
    const a = alturaDe(token),
      q = Math.min(20, Math.floor(a / 3));
    // no chão, a altura é opção rara; no ar, fica à vista (com o "Cair")
    if (a) html += alturaDoTokenHTML(token, a, q);
    else maximo += alturaDoTokenHTML(token, a, q);
  }
  html += efeitoCardHTML(token, pode);
  if (pode && configDaLuz().on) maximo += visaoELuzDoTokenHTML(token, dados);
  if (pode && !info.ficha && !CPM) {
    const dd = ['res', 'imu', 'vul']
      .map(k => {
        const T = [...new Set([...tiposDe((info.mon || {})[k]), ...tiposDe(dados[k])])];
        return T.length ? NOME_DA_DEFESA[k] + ': ' + textoDosTiposDeDano({ t: T }) : '';
      })
      .filter(Boolean)
      .join(' · ');
    maximo +=
      `<div style="margin-top:10px">` +
      `<button class="btn sm ghost" data-a="deftok" data-v="${esc(token.id)}">🛡 Defesas contra dano</button> ` +
      `<small class="mute">${esc(dd || 'nenhuma')}</small></div>`;
  }
  maximo += aneisDeMarcacaoHTML(token, pode);
  if (podeCopiar(token))
    maximo +=
      `<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm ghost" data-a="mselcopia" title="Copiar (Ctrl+C); cole com Ctrl+V">⧉ Copiar</button>` +
      (mesaEhCyberpunk(SESSAO) && souMestre // lá o editor do inimigo já tem o seu Duplicar, com outro apelido
        ? ''
        : `<button class="btn sm ghost" data-a="mseldup" title="Põe uma cópia ao lado (Ctrl+D)">➕ Duplicar</button>`) +
      `</div>`;
  if (pode && mapaTransforma(token)) maximo += segundaFormaHTML(token, info, dados);
  return { main: html, mais: maximo };
}
function aurasDoPainelHTML(token, AU) {
  return (
    `<div style="margin-top:8px"><label style="margin:0 0 4px">✨ Auras</label>` +
    (AU.length
      ? AU.map(
          a =>
            `<div class="row" style="gap:6px;align-items:center;font-size:12.5px;margin:2px 0">` +
            `<i style="width:12px;height:12px;border-radius:50%;border:2px dashed ${esc(a.cor || '#f5c542')};display:inline-block">` +
            `</i><span style="flex:1">${esc(a.n)} · ${a.r} m` +
            (a.sv ? ` · salvaguardas +${a.sv === 'car' ? 'CAR' : a.sv}` : '') +
            `${a.res ? ' · resistência: ' + esc(a.res) : ''}${a.auto ? ' <span class="mute">(da ficha)</span>' : ''}</span>` +
            `<button class="x" data-a="${a.auto ? 'auraautooff' : 'aurarm'}" data-v="${esc(token.id)}" data-k="${a.id}"` +
            ` aria-label="Tirar ${esc(a.n)}">×</button></div>`
        ).join('')
      : '<p class="mute" style="font-size:12px;margin:0">Nenhuma aura.</p>') +
    ((token.dados || {}).auraAutoOff
      ? `<button class="btn sm ghost" data-a="auraautoon" data-v="${esc(token.id)}" style="margin-top:4px">Mostrar aura da ficha</button>`
      : '') +
    `\n  <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">` +
    `<select data-aurapre="${esc(token.id)}" style="flex:1;min-width:140px"><option value="">+ Adicionar aura…</option>` +
    AURAS_PRONTAS.map((p, k) => `<option value="${k}">${esc(p[0])} (${p[1]} m)</option>`).join('') +
    `<option value="custom">Outra (personalizada)…</option>`
  );
}
function opcoesDoTokenHTML(token, souMestre) {
  return (
    `<div class="mpsl"><div class="tamg"><label>Tamanho ` +
    seletorDeTamanho(`data-mptam="${esc(token.id)}"`, token.tam, null, 'mp:' + token.id) +
    `</label>${caixaDeTamanho(token.tam, 'mp:' + token.id)}</div>` +
    (MAPA.v2 !== false
      ? (souMestre
          ? `<label title="Decide quem provoca ataque de oportunidade em quem">🚩 Lado <select data-mplado="${esc(token.id)}">` +
            [
              ['', 'Automático'],
              ['ali', 'Aliado dos jogadores'],
              ['ini', 'Inimigo'],
              ['solo', 'Por conta própria'],
              ['neu', 'Neutro']
            ]
              .map(([k, n]) => `<option value="${k}"${((token.dados || {}).lado || '') === k ? ' selected' : ''}>${n}</option>`)
              .join('') +
            `</select></label>`
          : '') +
        (mesaEhCyberpunk(SESSAO)
          ? ''
          : `<label title="Em que plano de existência o token está">🌀 Plano <select data-mpplano="${esc(token.id)}">` +
            PLANOS.map(([k, n, ic]) => `<option value="${k}"${planoBase(token) === k ? ' selected' : ''}>${ic} ${n}</option>`).join('') +
            `</select></label>`) +
        (souMestre && andares().length
          ? `<label>Andar <select data-tkand="${esc(token.id)}">` +
            [['', 'Térreo'], ...andares().map(o => [o.id, o.dados.n])]
              .map(([k, n]) => `<option value="${esc(k)}"${andarDe(token) === k ? ' selected' : ''}>${esc(n)}</option>`)
              .join('') +
            `</select></label>`
          : '') +
        `${(() => {
          const v = visaoDoInvisivel(token),
            cur = v ? String(+v.r || 0) : '';
          return `${
            mesaEhCyberpunk(SESSAO)
              ? ''
              : `<label title="Enxerga criaturas invisíveis (Ver o Invisível, Visão da Verdade, percepção às cegas…)">👁 Vê invisível ` +
                `<select data-mpvinv="${esc(token.id)}"><option value=""${cur === '' ? ' selected' : ''}>Não</option>` +
                `<option value="0"${cur === '0' ? ' selected' : ''}>Sem limite</option>` +
                [3, 9, 18, 36].map(r => `<option value="${r}"${cur === String(r) ? ' selected' : ''}>Até ${r} m</option>`).join('') +
                `</select></label>`
          }`;
        })()}`
      : '')
  );
}
/* só o ícone, no canto da linha "Mais opções": sempre à vista, sem gastar uma linha do cartão */
const lixeiraDoTokenHTML = token =>
  `<button class="mplixo" data-a="mptokrm" data-v="${esc(token.id)}" title="Remover do mapa (tecla Delete). Dá para desfazer." aria-label="Remover token">🗑</button>`;
function topoDoPainelHTML(token, info, pode, ver) {
  return (
    `<div class="mpsh"><b class="mpsn">${esc(info.nome)}</b>` +
    (token.oculto ? '<span class="mute" title="Oculto dos jogadores">🙈</span>' : '') +
    (ver && info.pv
      ? `<span class="mpsv"><b>PV</b> ${info.pv[0]}/${info.pv[1]}` + (info.temp ? ` <span style="color:#60a5fa">+${info.temp}</span>` : '') + `</span>`
      : '') +
    (ver && info.ca != null && !isNaN(info.ca) ? `<span class="mpsv"><b>${mesaEhCyberpunk(SESSAO) ? 'PB' : 'CA'}</b> ${info.ca}</span>` : '') +
    `<button class="x" data-a="mpdesel" aria-label="Fechar">×</button></div>\n  <div class="mpsb">` +
    `<button class="btn sm${MAPA.alvos.has(token.id) ? ' pri' : ''}" data-a="mpalvo" data-v="${esc(token.id)}"` +
    ` title="Marcar como alvo dos seus ataques e magias. Atalho: toque duas vezes no token.">🎯 Alvo</button>` +
    (pode
      ? iniciativaTokenBotao(token) +
        (!info.mon && !info.ficha && MAPA.v2 !== false
          ? `<button class="btn sm" data-a="aqrab" data-v="${esc(token.id)}" title="Ataque para token sem ficha">🗡 Atacar</button>`
          : '')
      : '') +
    (info.mon && pode ? `<button class="btn sm" data-a="mpmonver" data-v="${esc(token.id)}">📖 Ficha</button>` : '') +
    (token.membro && token.membro === usuarioLogado.id
      ? `<button class="btn sm" data-a="mpficha" aria-label="Minha ficha">🧾 Ficha</button>`
      : token.membro && info.ficha
        ? `<button class="btn sm" data-a="sesver" data-u="${esc(token.membro)}">📖 Ficha</button>`
        : '') +
    (pode && token.dados && token.dados.piscar
      ? `<button class="btn sm ghost" data-a="mppiscaroff" data-v="${esc(token.id)}">👻 Desligar Piscar</button>`
      : '') +
    `</div>`
  );
}
function desenhaPainelDoToken() {
  const box = $('#mapaSel');
  if (!box || MAPA.selIn) return;
  if (MAPA.tamMexe && MAPA.sel && box.querySelector('.tamx:not([hidden])')) {
    posicionaPainelDoToken();
    return;
  }
  const token = MAPA.sel && MAPA.toks.get(MAPA.sel);
  if (token && MAPA.grp && !paineisAbertos().length) {
    MAPA.grp = null;
    desenhaBarraDaMesa();
  }
  let html = '';
  if (!token && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO)) html = mapaAreaCard(OBJETOS_DA_MESA.m.get(MAPA.selO));
  if (token) {
    const info = infoDoToken(token),
      pode = podeMexerNoToken(token),
      souMestre = SESSAO.souMestre,
      ver = info.pub || pode;
    const topo = topoDoPainelHTML(token, info, pode, ver);
    const mais =
      `${pode ? opcoesDoTokenHTML(token, souMestre) + `</div>` : ''}\n  <div class="mpsb">` +
      (pode && !token.membro
        ? `<label class="btn sm ghost" style="cursor:pointer">🖼 ${MAPA.imgs[token.id] ? 'Trocar imagem' : 'Pôr imagem'}` +
          `<input type="file" accept="image/*" data-mpimg1="${esc(token.id)}" hidden></label>` +
          `<button class="btn sm ghost" data-a="tkarte" data-v="${esc(token.id)}">🧩 Arte pronta</button>` +
          (MAPA.imgs[token.id] ? `<button class="btn sm ghost" data-a="mpsemimg" data-v="${esc(token.id)}">Sem imagem</button>` : '')
        : '') +
      (pode && !token.membro
        ? `<button class="btn sm ghost" data-a="mptoksalva" data-v="${esc(token.id)}"` +
          ` title="Guardar este token pronto para usar em outras sessões">⭐ Biblioteca</button>`
        : '') +
      (souMestre
        ? `<button class="btn sm ghost" data-a="mpocul" data-v="${esc(token.id)}" title="Oculto não existe para os jogadores, nem para os sentidos deles. Para quem está ali sem ser visto, use a condição Invisível">` +
          (token.oculto ? '👁 Mostrar aos jogadores' : '🙈 Ocultar dos jogadores') +
          `</button>`
        : '') +
      `</div>`;
    const ex =
      MAPA.v2 === false
        ? {
            main: '',
            mais: pode
              ? `<p class="mute" style="font-size:12px;margin:6px 0 0">Para PV, CA, condições e 2ª forma nos tokens, rode o arquivo ` +
                `<b>supabase_mapa2.sql</b> no Supabase.</p>`
              : ''
          }
        : mapaSelecionadoExtra(token, info, pode);
    const AU = aurasDoToken(token),
      auH = pode && MAPA.v2 !== false && !mesaEhCyberpunk(SESSAO) ? aurasDoPainelHTML(token, AU) + `</select></div></div>` : '';
    const temMais = pode || souMestre;
    const voltaAoTurno = iniciativaLigada() && MAPA.iniAb ? '<button class="soGaveta voltaTurno" data-a="mpdesel">Voltar ao turno</button>' : '';
    html =
      `<div class="card mpsel">${topo}${ex.main}` +
      (temMais
        ? `<div class="mpfim">${pode ? lixeiraDoTokenHTML(token) : ''}` +
          `<details class="mpmais"${MAPA.selMais ? ' open' : ''}><summary>Mais opções</summary>${mais}${auH}${ex.mais}</details></div>`
        : '') +
      `${voltaAoTurno}</div>`;
  }
  if (MAPA.selH !== html || (!html && box.innerHTML)) {
    MAPA.selIn = true;
    try {
      box.innerHTML = html;
    } finally {
      MAPA.selIn = false;
    }
    MAPA.selH = html;
  }
  posicionaPainelDoToken();
}
function posicionaPainelDoToken() {
  const box = $('#mapaSel'),
    elemento = $('.mpstage');
  if (!box || !elemento) return;
  if (!box.innerHTML) {
    box.style.visibility = 'hidden';
    largaCartaoDaGaveta();
    return;
  }
  if (gavetaDaMesa()) {
    poeCartaoNaGaveta(box);
    return;
  }
  // mudando o tamanho do token: o cartão fica parado, senão o controle foge do mouse
  if (MAPA.tamMexe && box.style.visibility === 'visible' && box.style.left) return;
  const token = MAPA.sel && MAPA.toks.get(MAPA.sel),
    objeto = !token && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO);
  const sr = elemento.getBoundingClientRect();
  let ax,
    ay,
    rr = 0;
  if (token) {
    const el = document.querySelector(`#mapaToks [data-tok="${CSS.escape(token.id)}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      ax = r.left + r.width / 2 - sr.left;
      ay = r.top + r.height / 2 - sr.top;
      rr = r.width / 2;
    }
  } else if (objeto && objeto.dados && objeto.dados.a) {
    const z = MAPA.vw.z || 1;
    ax = MAPA.vw.x + objeto.dados.a.x * z;
    ay = MAPA.vw.y + objeto.dados.a.y * z;
  }
  if (ax == null) {
    ax = sr.width / 2;
    ay = sr.height / 2;
  }
  const gap = 12,
    mg = 8;
  box.style.maxHeight = '';
  const largura = box.offsetWidth;
  let altura,
    x,
    y,
    larguraDaTela = sr.width;
  {
    const pi = $('#mpIni');
    if (pi && !pi.hidden && !pi.classList.contains('min')) {
      const q = pi.getBoundingClientRect(),
        lim = q.left - sr.left;
      if (q.width < sr.width * 0.6 && lim - 66 >= largura + mg && ax < lim + rr) larguraDaTela = lim;
    }
  }
  x = ladoLivreDoCartao(token, ax, ay, rr + gap, box, larguraDaTela - mg, mg);
  if (x != null) {
    x = Math.max(mg, Math.min(larguraDaTela - largura - mg, x));
    box.style.maxHeight = Math.max(160, sr.height - 2 * mg) + 'px';
    altura = box.offsetHeight;
    y = Math.max(mg, Math.min(sr.height - altura - mg, ay - altura / 2));
  } else {
    x = Math.max(mg, Math.min(larguraDaTela - largura - mg, ax - largura / 2));
    const baixo = sr.height - (ay + rr + gap) - mg,
      cima = ay - rr - gap - mg;
    if (baixo >= cima) {
      box.style.maxHeight = Math.max(140, baixo) + 'px';
      altura = box.offsetHeight;
      y = ay + rr + gap;
    } else {
      box.style.maxHeight = Math.max(140, cima) + 'px';
      altura = box.offsetHeight;
      y = ay - rr - gap - altura;
    }
    y = Math.max(mg, Math.min(sr.height - altura - mg, y));
  }
  box.style.left = Math.round(x) + 'px';
  box.style.top = Math.round(y) + 'px';
  box.style.visibility = 'visible';
}
function montaMapa() {
  const elemento = $('#mapa');
  if (!elemento || elemento._ok) return;
  elemento._ok = 1;
  elemento.addEventListener('pointerdown', mapaAperta);
  elemento.addEventListener('pointermove', mapaMove);
  elemento.addEventListener('pointerup', mapaSolta);
  elemento.addEventListener('pointercancel', mapaSolta);
  elemento.addEventListener('mousedown', e => {
    if (e.button === 1) e.preventDefault();
  });
  elemento.addEventListener('auxclick', e => {
    if (e.button === 1) e.preventDefault();
  });
  elemento.addEventListener(
    'wheel',
    evento => {
      if ((MAPA.trava && !evento.ctrlKey && !evento.metaKey) || evento.target.closest('.mpov')) return;
      evento.preventDefault();
      const r = elemento.getBoundingClientRect();
      zoomNoPonto(Math.exp(-evento.deltaY * 0.0015), evento.clientX - r.left, evento.clientY - r.top);
    },
    { passive: false }
  );
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      vistaAcompanhaTamanho();
      acomodaFila();
    }).observe(elemento);
  desenhaMapa();
  if (!MAPA.carreg) {
    MAPA.carreg = true;
    MAPA.lastMeta = 0;
    carregaMeta();
    carregaTokens();
  }
}
/* dois dedos: aproximar e afastar o mapa */
function comecaPinca() {
  clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    MAPA.wd = null;
    desenhaMapaMuros();
  }
  if (MAPA.dd) {
    MAPA.dd = null;
    desenhaMapaObjetos();
  }
  if (MAPA.ad) {
    MAPA.ad = null;
    desenhaMapaObjetos();
  }
  if (MAPA.fd) {
    MAPA.fd = null;
    desenhaMapaNevoa();
  }
  if (MAPA.drag) mapaArrastaFim(true);
  if (MAPA.sb || MAPA.gd) {
    if (MAPA.gd && MAPA.gd.moved) selecaoSoltar(MAPA.gd, true);
    MAPA.sb = MAPA.gd = null;
    desenhaSelecao();
  }
  MAPA.pan = null;
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg = null;
    desenhaMapaRegua();
  }
  const [a, b] = [...MAPA.ptr.values()];
  MAPA.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
}
/* a ferramenta aberta (área, seleção, gatilho, passagem, muro, nota, desenho, névoa) usa o toque; true = usou */
function ferramentaAperta(evento) {
  if (MAPA.tele && MAPA.ptr.size === 1) {
    teleporteNoToque(pontoNoMapa(evento.clientX, evento.clientY)); // magia de teleporte (155-teleporte)
    return true;
  }
  if (MAPA.aoe && MAPA.ptr.size === 1) {
    if (MAPA.aoe.f === 'linha' && !MAPA.aoe.tok) MAPA.aoe.fix = false;
    posicionaArea(pontoNoMapa(evento.clientX, evento.clientY));
    MAPA.aoe.arr = true;
    return true;
  }
  if (MAPA.ptr.size === 1 && (MAPA.selTool || evento.shiftKey) && !MAPA.murAb && !MAPA.fogAb && !MAPA.areaAb && !MAPA.desAb && !MAPA.regua) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY),
      tk = evento.target.closest('.tok'),
      chave = tk ? 'tk:' + tk.dataset.tok : selecaoObjEm(ponto);
    if (evento.shiftKey && chave) {
      selecaoTog(chave);
      MAPA.ptr.delete(evento.pointerId);
      return true;
    }
    if (MAPA.selTool && selecaoAperta(ponto, chave, evento.shiftKey)) return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.gatAb && SESSAO.souMestre && !evento.target.closest('.tok')) {
    MAPA.ptr.delete(evento.pointerId);
    gatilhoAperta(pontoNoMapa(evento.clientX, evento.clientY));
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.tpAb && SESSAO.souMestre && !evento.target.closest('.tok')) {
    MAPA.ptr.delete(evento.pointerId);
    passagemAperta(pontoNoMapa(evento.clientX, evento.clientY));
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.murAb && SESSAO.souMestre) {
    muroAperta(pontoNoMapa(evento.clientX, evento.clientY));
    desenhaMapaMuros();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.notaAb && !evento.target.closest('.nota')) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.ptr.delete(evento.pointerId);
    notaNova(w);
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.desAb) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.desF === 'bor') {
      MAPA.dd = { bor: true };
      desApagaEm(ponto);
    } else MAPA.dd = { k: MAPA.desF || 'livre', pts: [[Math.round(ponto.x), Math.round(ponto.y)]], b: ponto };
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.areaAb && !MAPA.regua && !MAPA.fogAb) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.ad = { a: w, b: w };
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.fogAb && SESSAO.souMestre && !MAPA.regua) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.fd = { a: w, b: w, pin: MAPA.fogFer.f === 'pin' };
    if (MAPA.fd.pin) mapaNevoaPinta(w);
    desenhaMapaNevoa();
    return true;
  }
  return false;
}
function comecaAArrastarOMapa(e) {
  e.preventDefault();
  const elemento = $('#mapa');
  try {
    elemento.setPointerCapture(e.pointerId);
  } catch (_) {}
  MAPA.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  MAPA.tap = null;
  MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: e.clientX, cy: e.clientY, forca: true };
  elemento.classList.add('panforca');
}
function mapaAperta(evento) {
  if (evento.target.closest('.mpov')) return;
  const forca = evento.button === 1 || (evento.button === 0 && (evento.ctrlKey || evento.metaKey || MAPA.espaco));
  if (forca) {
    comecaAArrastarOMapa(evento);
    return;
  }
  if (evento.button > 0 || evento.target.closest('.porta') || (evento.target.closest('.nota') && !MAPA.desAb)) return;
  const mp = $('#mapa');
  try {
    mp.setPointerCapture(evento.pointerId);
  } catch (_) {}
  MAPA.ptr.set(evento.pointerId, { x: evento.clientX, y: evento.clientY, x0: evento.clientX, y0: evento.clientY });
  if (MAPA.ptr.size === 2 && MAPA.trava) {
    MAPA.pan = null;
    if (MAPA.fd) {
      MAPA.fd = null;
      desenhaMapaNevoa();
    }
    return;
  }
  if (ferramentaAperta(evento)) return;
  if (MAPA.ptr.size === 2) {
    comecaPinca();
    return;
  }
  let elemento = evento.target.closest('.tok'),
    t = elemento && MAPA.toks.get(elemento.dataset.tok);
  if (MAPA.feyStep && MAPA.ptr.size === 1) {
    const token = MAPA.toks.get(MAPA.feyStep);
    if (!token || (t && t.id === token.id)) {
      MAPA.feyStep = null;
      if (token) avisaNaMesa('Passo Feérico cancelado.');
      return;
    }
    passoDoCorcelFeerico(token, pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  const tocado = t;
  {
    const montaria = t && !MAPA.regua && montariaDe(t);
    if (montaria && podeMexerNoToken(montaria) && !(montaria.dados && montaria.dados.trava)) {
      t = montaria;
      elemento = document.querySelector(`#mapaToks [data-tok="${CSS.escape(montaria.id)}"]`) || elemento;
    }
  } /* arrastar o cavaleiro montado leva a montaria (e ele junto) */
  if (MAPA.regua) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.rg && MAPA.rg.fim && Math.hypot(ponto.x - MAPA.rg.b.x, ponto.y - MAPA.rg.b.y) < tamanhoDaCelula() * 0.75) {
      MAPA.rg.pts.push(MAPA.rg.b);
      MAPA.rg.fim = false;
    } else MAPA.rg = { pts: [ponto], b: ponto };
    desenhaMapaRegua();
    return;
  }
  if (t && MAPA.msel.has('tk:' + t.id)) {
    const juntos = selecaoEncaixe();
    if (juntos.T.length > 1 && juntos.T.some(x => x.id === t.id)) {
      MAPA.gd = { w0: pontoNoMapa(evento.clientX, evento.clientY), moved: false, it: juntos, abre: tocado.id };
      return;
    }
  } /* um dos escolhidos leva todos, mesmo com a ferramenta desligada */
  if (t && podeMexerNoToken(t) && !(t.dados && t.dados.trava)) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.drag = { id: t.id, dx: t.x - w.x, dy: t.y - w.y, x0: t.x, y0: t.y, sx: t.x, sy: t.y, P: [[t.x, t.y]], moved: false, last: 0, o: tocado.id };
    elemento.classList.add('arr');
    comecaCoracaoDoArrasto(t.id);
    return;
  }
  MAPA.tap = t ? t.id : '';
  MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: evento.clientX, cy: evento.clientY };
  clearTimeout(MAPA.lp);
  if (!t) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.lp = setTimeout(() => {
      if (MAPA.pan && MAPA.tap !== null && MAPA.ptr.size === 1) {
        MAPA.pan = null;
        MAPA.tap = null;
        mapaPing(ponto);
      }
    }, 600);
  }
}
function arrastaToken(evento, longe) {
  const token = MAPA.toks.get(MAPA.drag.id);
  if (!token) return;
  if (MAPA.drag.bloq) return;
  if (longe && !MAPA.drag.moved) {
    if (!podeAndar(token)) {
      MAPA.drag.bloq = true;
      return;
    }
    const alcance = alcanceDoMovimento(token);
    if (alcance < 1) {
      MAPA.drag.bloq = true;
      const V = deslocamentoDe(token);
      avisaNaMesa(
        V.v
          ? '👣 Movimento esgotado neste turno.' +
              (temAcaoSobrando(economiaDe(token)) ? ' Use 🏃 Disparada para andar mais.' : '') +
              (SESSAO.souMestre ? ' Para mover livre, desligue 🔒 Limites no painel.' : '')
          : '👣 ' + infoDoToken(token).nome + ' está ' + V.mot + ' e não pode se mover.'
      );
      return;
    }
    MAPA.drag.r = alcance;
    MAPA.difT = zonas().some(o => o.dados.z.dif);
    caixaDeMovimento(MAPA.drag, token);
  }
  if (longe) MAPA.drag.moved = true;
  if (!MAPA.drag.moved) return;
  const w = pontoNoMapa(evento.clientX, evento.clientY);
  token.x = w.x + MAPA.drag.dx;
  token.y = w.y + MAPA.drag.dy;
  {
    const arrasto = MAPA.drag;
    caminhoDeVolta(arrasto, token);
    if (!arrasto.q || Math.hypot(evento.clientX - arrasto.q[0], evento.clientY - arrasto.q[1]) > 6) {
      arrasto.q = [evento.clientX, evento.clientY];
      clearTimeout(arrasto.pt);
      arrasto.pt = setTimeout(arrastaPonto, 450);
    }
    if (arrasto.r !== undefined && isFinite(arrasto.r)) {
      token.x = Math.max(arrasto.sx - arrasto.r, Math.min(arrasto.sx + arrasto.r, token.x));
      token.y = Math.max(arrasto.sy - arrasto.r, Math.min(arrasto.sy + arrasto.r, token.y));
      if (MAPA.difT) {
        const P = trechoDificil(token, { x0: arrasto.sx, y0: arrasto.sy, r: arrasto.r }, token.x, token.y);
        token.x = P[0];
        token.y = P[1];
      }
    }
    if (muroSegura(token)) {
      const P = paredeCorta(token, arrasto.sx, arrasto.sy, token.x, token.y);
      token.x = P[0];
      token.y = P[1];
    }
    desenhaMapaRegua();
  }
  posicionaToken(token);
  if (zonas().some(o => o.dados.z.em && o.dados.z.src === token.id)) desenhaMapaObjetos();
  const n = Date.now();
  if (n - MAPA.drag.last > 60) {
    MAPA.drag.last = n;
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  }
}
/* muro, desenho, área e névoa acompanham o dedo; true = usou */
function ferramentaMove(evento) {
  if (MAPA.wd) {
    MAPA.wd.b = encaixaPonto(pontoNoMapa(evento.clientX, evento.clientY));
    desenhaMapaMuros();
    return true;
  }
  if (MAPA.dd) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.dd.bor) desApagaEm(ponto);
    else if (MAPA.dd.k === 'livre') {
      const L = MAPA.dd.pts[MAPA.dd.pts.length - 1];
      if (Math.hypot(ponto.x - L[0], ponto.y - L[1]) > 4 / (MAPA.vw.z || 1) && MAPA.dd.pts.length < 1500)
        MAPA.dd.pts.push([Math.round(ponto.x), Math.round(ponto.y)]);
    } else MAPA.dd.b = ponto;
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ad) {
    MAPA.ad.b = pontoNoMapa(evento.clientX, evento.clientY);
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.fd) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.fd.pin) mapaNevoaPinta(w, MAPA.fd.b);
    MAPA.fd.b = w;
    desenhaMapaNevoa();
    return true;
  }
  return false;
}
function mapaMove(evento) {
  const ponteiro = MAPA.ptr.get(evento.pointerId);
  if (!ponteiro) return;
  ponteiro.x = evento.clientX;
  ponteiro.y = evento.clientY;
  if (MAPA.aoe && MAPA.aoe.arr) {
    posicionaArea(pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  if (MAPA.sb) {
    selecaoEstica(pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  if (MAPA.gd) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    if (Math.hypot(evento.clientX - ponteiro.x0, evento.clientY - ponteiro.y0) > 5) MAPA.gd.moved = true;
    if (MAPA.gd.moved) selecaoArrasta(w.x - MAPA.gd.w0.x, w.y - MAPA.gd.w0.y);
    return;
  }
  const longe = Math.hypot(evento.clientX - ponteiro.x0, evento.clientY - ponteiro.y0) > 5;
  if (longe) {
    clearTimeout(MAPA.lp);
    if (MAPA.pan || MAPA.drag || MAPA.pinch) paineisTransparentes(true);
  }
  if (ferramentaMove(evento)) return;
  if (MAPA.pinch && MAPA.ptr.size === 2 && !MAPA.trava) {
    const [a, b] = [...MAPA.ptr.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y),
      r = $('#mapa').getBoundingClientRect();
    if (MAPA.pinch.d > 0) zoomNoPonto(d / MAPA.pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    MAPA.pinch.d = d;
    return;
  }
  if (MAPA.drag) {
    arrastaToken(evento, longe);
    return;
  }
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.b = pontoNoMapa(evento.clientX, evento.clientY);
    desenhaMapaRegua();
    const n = Date.now();
    if (!MAPA.rg.t || n - MAPA.rg.t > 80) {
      MAPA.rg.t = n;
      mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    }
    return;
  }
  if (MAPA.pan) {
    if (longe) MAPA.tap = null;
    if (MAPA.trava && !MAPA.pan.forca) return;
    MAPA.vw.x = MAPA.pan.x + evento.clientX - MAPA.pan.cx;
    MAPA.vw.y = MAPA.pan.y + evento.clientY - MAPA.pan.cy;
    MAPA.vw.ok = true;
    aplicaVista();
  }
}
/* o que estava acontecendo quando o dedo ou o mouse soltou, na ordem em que vale: [nome em MAPA, o que fazer].
   O gesto sai de MAPA antes; "cancelado" é quando o navegador interrompe o toque */
const FIM_DOS_GESTOS = [
  [
    'sb',
    (selecao, cancelado) => {
      if (!cancelado) selecaoFecha(selecao);
      desenhaSelecao();
    }
  ],
  [
    'gd',
    (grupo, cancelado) => {
      if (grupo.moved) selecaoSoltar(grupo, cancelado);
      else if (grupo.tira && !cancelado) selecaoTog(grupo.tira);
      else if (grupo.abre && !cancelado) escolheToken(grupo.abre);
    }
  ],
  [
    'fd',
    (nevoa, cancelado) => {
      if (!cancelado) {
        if (!nevoa.pin) mapaNevoaRetangulo(nevoa.a, nevoa.b);
        mapaNevoaSalva();
      }
      desenhaMapaNevoa();
      desenhaMapaTokens();
    }
  ]
];
const FIM_DOS_DESENHOS = [
  [
    'dd',
    (desenho, cancelado) => {
      if (!cancelado && !desenho.bor) desCria(desenho);
      desenhaMapaObjetos();
    }
  ],
  [
    'ad',
    (area, cancelado) => {
      const tamanho = Math.hypot(area.b.x - area.a.x, area.b.y - area.a.y);
      if (!cancelado && tamanho > tamanhoDaCelula() * 0.4) mapaAreaCria(area);
      desenhaMapaObjetos();
    }
  ]
];
/* termina o primeiro gesto da lista que estiver em curso */
function terminaGesto(gestos, cancelado) {
  const achado = gestos.find(([nome]) => MAPA[nome]);
  if (!achado) return false;
  const [nome, termina] = achado;
  const gesto = MAPA[nome];
  MAPA[nome] = null;
  termina(gesto, cancelado);
  return true;
}
/* soltou depois de um toque sem arrastar: escolhe o token (ou a área) tocado */
function terminaToqueNoMapa(e, ponteiro) {
  MAPA.pan = null;
  if (MAPA.tap !== null && ponteiro && Math.hypot(e.clientX - ponteiro.x0, e.clientY - ponteiro.y0) <= 5) {
    if (chegadaNoToque(pontoNoMapa(e.clientX, e.clientY))) {
      MAPA.tap = null;
      return;
    }
    if (MAPA.tap && alvoDuplo(MAPA.tap)) {
      MAPA.tap = null;
      return;
    }
    if (MAPA.tap) escolheToken(MAPA.tap);
    else {
      clearTimeout(esperaDoCartao);
      MAPA.sel = null;
      MAPA.selO = mapaAreaEm(pontoNoMapa(e.clientX, e.clientY));
      MAPA.selH = '';
      desenhaMapaTokens();
    }
  }
  MAPA.tap = null;
}
function mapaSolta(evento) {
  const cancelado = evento.type === 'pointercancel';
  const ponteiro = MAPA.ptr.get(evento.pointerId);
  MAPA.ptr.delete(evento.pointerId);
  if (!MAPA.ptr.size) paineisTransparentes(false);
  if (MAPA.pan && MAPA.pan.forca) {
    MAPA.pan = null;
    MAPA.tap = null;
    const mapa = $('#mapa');
    if (mapa) mapa.classList.remove('panforca');
    return;
  }
  if (MAPA.ptr.size < 2) MAPA.pinch = null;
  if (MAPA.aoe && MAPA.aoe.arr) {
    MAPA.aoe.arr = false;
    return;
  }
  if (terminaGesto(FIM_DOS_GESTOS, cancelado)) return;
  if (MAPA.drag) {
    mapaArrastaFim(cancelado);
    return;
  }
  clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    if (cancelado) {
      MAPA.wd = null;
      desenhaMapaMuros();
    } else muroSolta();
    return;
  }
  if (terminaGesto(FIM_DOS_DESENHOS, cancelado)) return;
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.fim = true;
    desenhaMapaRegua();
    mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    return;
  }
  if (MAPA.pan) terminaToqueNoMapa(evento, ponteiro);
}
function alvoDuplo(id) {
  const now = Date.now(),
    L = MAPA.lastTap;
  if (L && L.id === id && now - L.ts < 400) {
    MAPA.lastTap = null;
    const t = MAPA.toks.get(id);
    if (!t) return true;
    const s = new Set(MAPA.alvos),
      on = !s.has(id);
    on ? s.add(id) : s.delete(id);
    voltaSelecaoDeAntes(id, L);
    marcaAlvos([...s]);
    try {
      numeroFlutuante(id, on ? '🎯 Alvo' : '✕ Alvo', on ? '#f59e0b' : '#9ca3af');
    } catch (e) {}
    return true;
  }
  MAPA.lastTap = { id, ts: now, sel: MAPA.sel, selO: MAPA.selO };
  return false;
}
/* quem segura um token manda um sinal por segundo, mesmo parado. Sem ele, os outros acham que o aviso envelheceu,
   conferem no banco (que só recebe a posição ao soltar) e voltam o token para o lugar antigo */
let coracaoDoArrasto = 0;
function comecaCoracaoDoArrasto(id) {
  clearInterval(coracaoDoArrasto);
  coracaoDoArrasto = setInterval(() => {
    const t = MAPA.toks.get(id);
    if (t && MAPA.drag && MAPA.drag.id === id) mandaParaMesa('mv', { id, x: t.x, y: t.y, s: 1 });
  }, 1000);
}
function paraCoracaoDoArrasto() {
  clearInterval(coracaoDoArrasto);
  coracaoDoArrasto = 0;
}
async function mapaArrastaFim(cancel) {
  const arrasto = MAPA.drag;
  paraCoracaoDoArrasto();
  MAPA.drag = null;
  caixaDeMovimento(null);
  if (!arrasto) return;
  MAPA.entrada = null; // moveu um token: a vista não acompanha mais a chegada na cena
  clearTimeout(arrasto.pt);
  arrasto.P = arrasto.P || [[arrasto.x0, arrasto.y0]];
  arrasto.sx ??= arrasto.x0;
  arrasto.sy ??= arrasto.y0;
  if (arrasto.moved) desenhaMapaRegua();
  const token = MAPA.toks.get(arrasto.id);
  document.querySelectorAll('.tok.arr').forEach(x => x.classList.remove('arr'));
  if (!token) return;
  if (!arrasto.moved) {
    const q = arrasto.o || token.id;
    if (alvoDuplo(q)) return;
    escolheToken(MAPA.sel === q ? null : q);
    return;
  }
  {
    const montaria = montariaDe(token);
    if (montaria) {
      token.x = montaria.x;
      token.y = montaria.y;
      posicionaToken(token);
      mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
      if (!cancel) {
        avisaNaMesa('♞ ' + infoDoToken(token).nome + ' está montado: mova a montaria (' + nomeVisto(montaria) + ') ou desmonte.');
        MAPA.sel = montaria.id;
        desenhaMapaTokens();
      }
      return;
    }
  }
  if (cancel) {
    token.x = arrasto.x0;
    token.y = arrasto.y0;
    posicionaToken(token);
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
    return;
  }
  token.x = Math.max(0, Math.min(larguraDoMapa(), token.x));
  token.y = Math.max(0, Math.min(alturaDoMapa(), token.y));
  encaixaNaGrade(token);
  if (muroSegura(token)) {
    const q = paredeCorta(token, arrasto.sx, arrasto.sy, token.x, token.y);
    token.x = q[0];
    token.y = q[1];
  }
  const tg = passagemDestino(token),
    S_ = movimentoSegundos(token, arrasto.x0, arrasto.y0, arrasto.P);
  if (!movimentoConta(token, arrasto.x0, arrasto.y0, arrasto.P)) return;
  zonaAnda(token, S_);
  if (tg) {
    token.x = tg.x;
    token.y = tg.y;
    encaixaNaGrade(token);
    if ((tg.and || '') !== andarDe(token)) salvaDadosDoToken(token, { and: tg.and || undefined });
  }
  posicionaToken(token);
  mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  if (tg) {
    numeroFlutuante(token.id, '🌀 ' + (tg.n || 'Teleporte'), '#a855f7');
    mandaParaMesa('fx', { tok: token.id, txt: '🌀 ' + (tg.n || 'Teleporte'), cor: '#a855f7' });
    if (MAPA.sel === token.id) desenhaPainelDoToken();
  }
  const r = await gravaColunasDoToken(token.id, { x: token.x, y: token.y, atualizado: new Date().toISOString() });
  if (r && r.error) {
    avisaNaMesa('Não foi possível mover o token: ' + r.error.message);
    carregaTokens();
  }
}

/* ---- efeitos animados de magias e ataques ---- */
const EFEITOS_VISUAIS = { L: [], raf: 0 };
