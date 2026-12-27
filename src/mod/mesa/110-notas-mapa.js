/* ---- notas no mapa ---- */
function desenhaNotas() {
  const box = $('#mapaNotas');
  if (!box) return;
  const celula = tamanhoDaCelula(),
    L = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'nota' && noAndarAtual(o) && o.dados);
  box.innerHTML = L.map(o => {
    const dados = o.dados,
      t = String(dados.t || '')
        .split('\n')[0]
        .slice(0, 28);
    return (
      `<button class="nota${o.oculto ? ' oc' : ''}" data-a="notaver" data-v="${esc(o.id)}"` +
      ` style="left:${+dados.x}px;top:${+dados.y}px;font-size:${Math.max(10, celula * 0.42)}px" aria-label="Nota: ${esc(t)}">` +
      `<span>📌</span>` +
      (t ? `<b style="font-size:${Math.max(9, celula * 0.2)}px">${esc(t)}</b>` : '') +
      `</button>`
    );
  }).join('');
}
function notaModal(objeto, novo) {
  const dados = objeto.dados,
    pode = novo || podeMexerNoObjeto(objeto),
    souMestre = SESSAO.souMestre;
  abreJanela(
    `<h3>${novo ? 'Nova nota' : 'Nota'}</h3>` +
      (pode
        ? `<label for="nt-t">Texto</label>` +
          `<textarea id="nt-t" maxlength="2000" style="min-height:110px"` +
          ` placeholder="Ex.: Armadilha de fosso (CD 13)">${esc(dados.t || '')}</textarea>\n ` +
          `<label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0">` +
          `<input type="checkbox" id="nt-o"${objeto.oculto ? ' checked' : ''} style="width:20px;min-height:20px"> ` +
          (souMestre ? 'Só eu vejo (escondida dos jogadores)' : 'Só eu e o mestre vemos') +
          `</label>`
        : `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(dados.t || '')}</p>`) +
      `\n <p class="mute" style="font-size:13px;margin:8px 0 0">${novo ? '' : 'De ' + esc(nickMembro(objeto.dono))}</p>\n ` +
      `<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">` +
      (!novo && pode ? `<button class="btn ghost" data-a="notarm" data-v="${esc(objeto.id)}" style="color:var(--acc)">Apagar</button>` : '<span></span>') +
      `<span class="row" style="gap:8px"><button class="btn" data-a="fechamodal">${pode ? 'Cancelar' : 'Fechar'}</button>` +
      (pode ? `<button class="btn pri" data-a="notasalva" data-v="${esc(objeto.id)}">Salvar</button>` : '') +
      `</span></div>`
  );
  MAPA.notaEd = objeto;
}
function notaNova(w) {
  notaModal(
    { id: 'nt' + uid(), tipo: 'nota', dono: usuarioLogado.id, oculto: !!SESSAO.souMestre, dados: { x: Math.round(w.x), y: Math.round(w.y), t: '' } },
    true
  );
}
function mapaNotaCaixaHTML() {
  return (
    `<div class="card" style="margin:0 0 8px">` +
    `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><b>📌 Toque no mapa para colocar uma nota.</b>` +
    `<span class="mute" style="font-size:13px;flex:1">Tocar numa nota abre para ler ou editar.</span>` +
    `<button class="btn sm pri" data-a="mpnota">Pronto</button></div></div>`
  );
}
function leFormularioDeSaque() {
  const F_ = (MAPA.sqF = MAPA.sqF || {});
  if ($('#sq-n')) {
    F_.n = $('#sq-n').value;
    F_.p = $('#sq-p').value;
    F_.po = $('#sq-po').value;
  }
  document.querySelectorAll('[data-sqi]').forEach(el => {
    const x = MAPA.sqItens[+el.dataset.sqi];
    if (x) x[el.dataset.k] = el.dataset.k === 'q' ? +el.value || 1 : el.value;
  });
}
function fechaFerramentas(exceto) {
  if (exceto !== 'regua' && MAPA.regua) act.mpregua();
  if (exceto !== 'fog' && MAPA.fogAb) act.mpfog();
  ['areaAb', 'desAb', 'notaAb', 'murAb', 'tpAb', 'gatAb'].forEach(k => {
    if (k !== exceto) MAPA[k] = false;
  });
  MAPA.wd = null;
  MAPA.tpA = null;
  const bx = $('#mpAreaBox');
  if (bx)
    bx.innerHTML = MAPA.areaAb
      ? mapaAreaCaixaHTML()
      : MAPA.desAb
        ? mapaDesCaixaHTML()
        : MAPA.notaAb
          ? mapaNotaCaixaHTML()
          : MAPA.murAb
            ? mapaMuroCaixaHTML()
            : MAPA.tpAb
              ? passagemCaixaHTML()
              : MAPA.gatAb
                ? gatilhoCaixaHTML()
                : '';
  desenhaMapaMuros();
  desenhaPassagens();
}

/* ---- cenas ---- */
const TIPOS_DA_CENA = ['des', 'nota', 'area', 'muro', 'luz', 'tp', 'gat'];
/* grava muitos objetos de uma vez só */
async function gravaVariosObjetos(L) {
  for (let i = 0; i < L.length; i += 200) {
    const P = L.slice(i, i + 200)
      .map(o => (MAPA.and && !MAPA.andN && TIPOS_POR_ANDAR.includes(o.tipo) && o.dados.and === undefined ? { ...o, dados: { ...o.dados, and: MAPA.and } } : o))
      .map(o => ({ id: o.id, sessao: SESSAO.id, tipo: o.tipo, dono: o.dono || usuarioLogado.id, oculto: !!o.oculto, dados: o.dados }));
    const r = await insereInsistindo('sessao_objs', P);
    if (r && r.error) {
      erroNoObjeto(r.error);
      return false;
    }
    P.forEach(o => {
      OBJETOS_DA_MESA.m.set(o.id, o);
      marcaMovimento(o.id);
    });
  }
  desenhaObjetos();
  return true;
}
/* ---- mapa pronto com paredes: formato Universal VTT (dd2vtt, uvtt, df2vtt), que guarda tudo em quadrados ---- */
function vttLe(txt) {
  const j = JSON.parse(txt),
    r = j.resolution || {},
    largura = +(r.map_size || {}).x,
    altura = +(r.map_size || {}).y;
  if (!(largura > 0 && altura > 0 && largura <= 500 && altura <= 500)) throw new Error('o arquivo não diz o tamanho do mapa');
  let img = String(j.image || '').replace(/\s/g, '');
  if (!img) throw new Error('o arquivo não tem a imagem do mapa');
  if (!/^data:/.test(img)) img = 'data:image/' + (img.startsWith('/9j/') ? 'jpeg' : img.startsWith('UklG') ? 'webp' : 'png') + ';base64,' + img;
  const o = r.map_origin || {},
    ox = +o.x || 0,
    oy = +o.y || 0,
    ponto = p => (p && isFinite(p.x) && isFinite(p.y) ? [+p.x - ox, +p.y - oy] : null),
    lin = L => (Array.isArray(L) ? L : []).map(l => (Array.isArray(l) ? l : []).map(ponto).filter(Boolean)).filter(l => l.length > 1);
  return {
    W: largura,
    H: altura,
    img,
    paredes: [...lin(j.line_of_sight), ...lin(j.objects_line_of_sight)].slice(0, 4000),
    portas: (Array.isArray(j.portals) ? j.portals : [])
      .map(p => ({ pts: (p.bounds || []).map(ponto).filter(Boolean), aberta: p.closed === false }))
      .filter(p => p.pts.length > 1)
      .slice(0, 500),
    luzes: (Array.isArray(j.lights) ? j.lights : [])
      .map(l => ({ p: ponto(l.position), r: Math.max(0, Math.min(60, +l.range || 0)) }))
      .filter(l => l.p && l.r)
      .slice(0, 300)
  };
}
/* tira pontos no meio de uma reta */
const enxugaPontos = P =>
  P.filter((p, i) => {
    if (!i || i === P.length - 1) return true;
    const a = P[i - 1],
      b = P[i + 1];
    return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 0.5;
  });
async function vttPoe(file, diz) {
  diz('Lendo o arquivo…');
  if (file.size > 80e6) throw new Error('arquivo grande demais (máximo de 80 MB)');
  const vtt = vttLe(await file.text()),
    [cab, b64] = vtt.img.split(','),
    b = new Blob([Uint8Array.from(atob(b64), ch => ch.charCodeAt(0))], { type: cab.slice(5).split(';')[0] });
  diz('Preparando a imagem…');
  let imagem = await comprimeImagem(b, 2400, 0.82);
  if (imagem.length > 3300000) imagem = await comprimeImagem(b, 1800, 0.72);
  if (imagem.length > 3300000) imagem = await comprimeImagem(b, 1400, 0.65);
  const im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('a imagem do arquivo não abriu'));
      i.src = imagem;
    }),
    escala = MAPA.and ? larguraDoMapa() / vtt.W : im.naturalWidth / vtt.W;
  diz('Enviando o mapa…');
  const velhos = [...OBJETOS_DA_MESA.m.values()].filter(o => ['muro', 'luz'].includes(o.tipo) && noAndarAtual(o)).map(o => o.id);
  await salvaMapa(imagem, { ...gradeDoMapa(), cel: Math.round(escala * 1000) / 1000, ox: 0, oy: 0 });
  if (velhos.length) await apagaObjetos(velhos);
  const px = P => enxugaPontos(P.map(p => [Math.round(p[0] * escala), Math.round(p[1] * escala)])),
    m = +gradeDoMapa().m || 1.5;
  diz('Enviando paredes e luzes…');
  const ok = await gravaVariosObjetos([
    ...vtt.paredes.map(P => ({ id: 'mu' + uid(), tipo: 'muro', dados: { pts: px(P) } })),
    ...vtt.portas.map(p => ({ id: 'po' + uid(), tipo: 'muro', dados: { pts: px(p.pts), porta: true, aberta: p.aberta } })),
    ...vtt.luzes.map(l => ({
      id: 'lz' + uid(),
      tipo: 'luz',
      dados: {
        x: Math.round(l.p[0] * escala),
        y: Math.round(l.p[1] * escala),
        r: Math.round(((l.r * m) / 2) * 10) / 10,
        r2: Math.round(((l.r * m) / 2) * 10) / 10
      }
    }))
  ]);
  if (!ok) throw new Error('o mapa entrou, mas as paredes não');
  {
    let k = 0;
    for (const token of MAPA.toks.values())
      if (token.x > larguraDoMapa() || token.y > alturaDoMapa()) {
        token.x = Math.min(larguraDoMapa() - escala / 2, larguraDoMapa() / 2 + ((k % 6) - 2.5) * escala);
        token.y = Math.min(alturaDoMapa() - escala / 2, alturaDoMapa() / 2 + Math.floor(k / 6) * escala);
        k++;
        encaixaNaGrade(token);
        await gravaMovimento(token);
      }
  }
  if (vtt.paredes.length) await gravaObjeto({ id: 'din-' + SESSAO.id, tipo: 'din', dados: { ...configDaLuz(), on: true } });
  return vtt;
}
function miniDe(src, max) {
  return new Promise(ok => {
    if (!src) {
      ok('');
      return;
    }
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)),
        elemento = document.createElement('canvas');
      elemento.width = Math.round(im.naturalWidth * k);
      elemento.height = Math.round(im.naturalHeight * k);
      elemento.getContext('2d').drawImage(im, 0, 0, elemento.width, elemento.height);
      try {
        ok(elemento.toDataURL('image/jpeg', 0.7));
      } catch (e) {
        ok('');
      }
    };
    im.onerror = () => ok('');
    im.src = src;
  });
}
const cenas = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cena').sort((a, b) => (+b.dados.ts || 0) - (+a.dados.ts || 0));
async function cenaSalva(nome, id) {
  if (!SESSAO || !SESSAO.souMestre) return false;
  if (OBJETOS_DA_MESA.off) {
    erroNoObjeto({ message: 'sessao_objs' });
    return false;
  }
  const toks = [...MAPA.toks.values()]
    .filter(t => !t.membro)
    .map(token => ({
      nome: token.nome,
      cor: token.cor,
      x: token.x,
      y: token.y,
      tam: token.tam,
      oculto: !!token.oculto,
      dados: token.dados || null,
      img: MAPA.imgs[token.id] || null,
      img2: MAPA.imgs2[token.id] || null
    }));
  const memb = [...MAPA.toks.values()].filter(t => t.membro).map(t => ({ membro: t.membro, x: t.x, y: t.y, tam: t.tam, and: andarDe(t) }));
  const objs = [...OBJETOS_DA_MESA.m.values()]
    .filter(o => TIPOS_DA_CENA.includes(o.tipo))
    .map(o => ({ tipo: o.tipo, dono: o.dono, oculto: !!o.oculto, dados: o.dados }));
  let grande = JSON.stringify({ img: MAPA.img || null, toks }),
    aviso = '';
  if (grande.length > 4400000) {
    grande = JSON.stringify({ img: MAPA.img || null, toks: toks.map(t => ({ ...t, img: null, img2: null })) });
    aviso = ' As imagens dos tokens ficaram de fora porque a cena ficou grande demais.';
  }
  if (grande.length > 4400000) {
    avisaNaMesa('A imagem do mapa é grande demais para salvar como cena.');
    return false;
  }
  const dados = {
    v2: 1,
    din: configDaLuz(),
    nome: nome || 'Cena',
    ts: Date.now(),
    meta: { w: larguraDoMapa(), h: alturaDoMapa(), grade: gradeDoMapa(), fog: MAPA.and ? MAPA.fogB || '' : MAPA.fog ? mapaNevoaTexto() : '' },
    memb,
    objs,
    nt: toks.length,
    mini: await miniDe(MAPA.img, 220)
  };
  const objeto = id && OBJETOS_DA_MESA.m.get(id),
    oid = id || 'cn' + uid();
  dados.ands = andares().map(o => ({ id: o.id, d: o.dados }));
  const r = objeto
    ? await SUPABASE.from('sessao_objs').update({ dados, grande: grande, atualizado: new Date().toISOString() }).eq('id', oid)
    : await SUPABASE.from('sessao_objs').insert({ id: oid, sessao: SESSAO.id, tipo: 'cena', dono: usuarioLogado.id, oculto: true, dados, grande: grande });
  if (r && r.error) {
    if (/grande|column/i.test(r.error.message || '')) avisaNaMesa('Rode de novo o arquivo supabase_mesa2.sql no Supabase (ele ganhou a parte das cenas).');
    else erroNoObjeto(r.error);
    return false;
  }
  await cenaAndares(oid, dados.ands);
  OBJETOS_DA_MESA.m.set(oid, { id: oid, sessao: SESSAO.id, tipo: 'cena', dono: usuarioLogado.id, oculto: true, dados });
  MAPA.cenaId = oid;
  mostraRolagem({ label: 'Cenas', total: '✓', det: 'Cena "' + dados.nome + '" salva.' + aviso });
  return true;
}
/* cópia da imagem de cada andar, guardada junto da cena */
async function cenaAndares(cid, L) {
  const velhos = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cand' && o.dados.c === cid).map(o => o.id);
  if (velhos.length) await apagaObjetos(velhos);
  for (const a of L) {
    const i = await baixaAndar(a.id),
      o = { id: 'cand' + uid(), sessao: SESSAO.id, tipo: 'cand', dono: usuarioLogado.id, oculto: true, dados: { c: cid, a: a.id } };
    const r = await SUPABASE.from('sessao_objs').insert({ ...o, grande: i || null });
    if (r && r.error) avisaNaMesa('A imagem de ' + a.d.n + ' não entrou na cena: ' + r.error.message);
    else OBJETOS_DA_MESA.m.set(o.id, o);
  }
}
async function cenaPoeAndares(cid, L) {
  vaiAoAndar('');
  const v = andares().map(o => o.id);
  if (v.length) await apagaObjetos(v);
  const de = new Map();
  for (const a of L) {
    const objeto = [...OBJETOS_DA_MESA.m.values()].find(o => o.tipo === 'cand' && o.dados.c === cid && o.dados.a === a.id);
    let i = '';
    if (objeto) {
      const r = await SUPABASE.from('sessao_objs').select('grande').eq('id', objeto.id).maybeSingle();
      i = imagemSegura(r && r.data && r.data.grande) || '';
    }
    const id = 'an' + uid();
    de.set(a.id, id);
    await gravaAndar({ id, dados: { ...a.d, iv: Date.now() } }, i);
  }
  return de;
}
function linhasDeTokensDaCena(G, an) {
  return (G.toks || []).map(token => {
    const linha = {
      id: uid(),
      sessao: SESSAO.id,
      dono: usuarioLogado.id,
      membro: null,
      nome: token.nome || null,
      cor: token.cor || null,
      img: imagemSegura(token.img) || null,
      x: +token.x || 0,
      y: +token.y || 0,
      tam: +token.tam || 1,
      oculto: !!token.oculto
    };
    if (MAPA.v2 !== false) {
      if (token.dados) linha.dados = an(token.dados);
      if (imagemSegura(token.img2)) linha.img2 = token.img2;
    }
    return linha;
  });
}
async function cenaCriaTokens(rows) {
  if (rows.length) {
    const ri = await insereTokensComFotos(rows, linhas => SUPABASE.from('sessao_tokens').insert(linhas)); // a foto vai para sessao_fotos (108)
    if (ri && ri.error) avisaNaMesa('Alguns tokens da cena não puderam ser criados: ' + ri.error.message);
    else
      rows.forEach(t => {
        MAPA.imgs[t.id] = t.img || '';
        if (t.img2) MAPA.imgs2[t.id] = t.img2;
        const x = { ...t };
        delete x.img;
        delete x.img2;
        MAPA.toks.set(t.id, x);
      });
  }
}
async function cenaTrocaObjetos(dados, an) {
  /* cenas antigas não tinham paredes: nelas, as paredes atuais ficam */
  const ob = dados.objs || [],
    troca = dados.v2 ? TIPOS_DA_CENA : ['des', 'nota', 'area'],
    vo = [...OBJETOS_DA_MESA.m.values()].filter(o => troca.includes(o.tipo)).map(o => o.id);
  if (vo.length) await apagaObjetos(vo);
  await gravaVariosObjetos(
    ob
      .filter(o => TIPOS_DA_CENA.includes(o.tipo))
      .map(o => ({ id: o.tipo.slice(0, 2) + uid(), tipo: o.tipo, dono: o.dono || usuarioLogado.id, oculto: !!o.oculto, dados: an(o.dados) }))
  );
  if (dados.din) await gravaObjeto({ id: 'din-' + SESSAO.id, tipo: 'din', dados: dados.din });
}
/* viagem diz quem vai junto e onde aparece (115-trocar-de-cena.js); sem ela, vão os personagens, para o lugar guardado */
async function cenaCarrega(id, viagem) {
  const elemento = $('#cn-st');
  if (elemento) elemento.textContent = 'Carregando a cena…';
  let r;
  try {
    r = await SUPABASE.from('sessao_objs').select('dados,grande').eq('id', id).maybeSingle();
  } catch (e) {
    r = { error: e };
  }
  if (!r || r.error || !r.data) {
    if (elemento) elemento.textContent = 'Não foi possível abrir a cena.';
    return;
  }
  const dados = r.data.dados || {},
    meta = dados.meta || {};
  let grande = {};
  try {
    grande = seguro(JSON.parse(r.data.grande || '{}'));
  } catch (e) {}
  const now = Date.now(),
    img = imagemSegura(grande.img) || null,
    row = {
      sessao: SESSAO.id,
      img,
      w: +meta.w || MAPA_PADRAO.w,
      h: +meta.h || MAPA_PADRAO.h,
      grade: meta.grade || MAPA_PADRAO.grade,
      v: now,
      iv: img ? now : 0
    };
  let resposta = await SUPABASE.from('sessao_mapa').upsert(MAPA.v2 === false ? row : { ...row, fog: meta.fog || '' });
  if (resposta && resposta.error && /fog/i.test(resposta.error.message || '')) resposta = await SUPABASE.from('sessao_mapa').upsert(row);
  if (resposta && resposta.error) {
    if (elemento) elemento.textContent = 'Não foi possível trocar o mapa: ' + resposta.error.message;
    return;
  }
  MAPA.meta = { v: now, iv: row.iv, w: row.w, h: row.h, grade: { ...MAPA_PADRAO.grade, ...(row.grade || {}) } };
  MAPA.img = img;
  MAPA.fogB = meta.fog || '';
  if (!MAPA.and) leNevoa(meta.fog || '');
  MAPA.vw.ok = false;
  const AM = await cenaPoeAndares(id, dados.ands || []),
    an = d => {
      if (!d) return d;
      const q = { ...d };
      if (q.and) {
        if (AM.has(q.and)) q.and = AM.get(q.and);
        else delete q.and;
      }
      if (q.b && q.b.and) q.b = { ...q.b, and: AM.get(q.b.and) || '' };
      return q;
    };
  viagem = viagem || { quem: 'personagens', onde: 'guardado' };
  const viajantes = quemViaja(viagem);
  DESFAZER_DO_MESTRE.mudo++; // o desfazer não volta uma troca de cena pela metade
  try {
    await deixaParaTras(viajantes);
    await cenaCriaTokens(linhasDeTokensDaCena(grande, an));
    await cenaTrocaObjetos(dados, an);
    await chegaNaCena(viajantes, viagem, dados, an); // por último: as paredes da cena nova já estão no lugar
  } finally {
    DESFAZER_DO_MESTRE.mudo--;
  }
  MAPA.cenaId = id;
  fechaJanela();
  desenhaMapa();
  mandaParaMesa('mapa', {});
  mandaParaMesa('fog', { s: meta.fog || '' });
  desenhaChegada();
  mostraRolagem({ label: 'Cenas', total: '🎬', det: 'Cena "' + (dados.nome || '') + '" carregada.' });
}
function cenasJanelaHTML() {
  const L = cenas();
  return (
    `<h3>🎬 Cenas</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">Uma cena guarda o mapa, a grade, a névoa, os tokens (dos` +
    ` jogadores, só o lugar), os desenhos, as notas, as áreas, as paredes, as luzes, os teleportes e as` +
    ` armadilhas. Só o mestre vê.</p>\n <div class="expr">` +
    `<input id="cn-n" maxlength="60" placeholder="Nome da cena (ex.: Taverna do Javali)">` +
    `<button class="btn pri" data-a="cenanova">Salvar o mapa atual</button></div>\n ` +
    `<div style="display:grid;gap:8px;margin-top:12px;max-height:55vh;overflow:auto">` +
    (L.map(
      cena =>
        `<div class="card" style="margin:0;padding:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">` +
        (cena.dados.mini
          ? `<img src="${imagemSegura(cena.dados.mini)}" alt="" style="width:84px;height:56px;object-fit:cover;border-radius:6px">`
          : '<div style="width:84px;height:56px;border-radius:6px;background:#ebe4d6"></div>') +
        `<div style="flex:1;min-width:120px"><b>${esc(cena.dados.nome || 'Cena')}</b>` +
        (MAPA.cenaId === cena.id ? ' <span class="mute">(atual)</span>' : '') +
        `<div class="mute" style="font-size:12px">${+cena.dados.nt || 0} tokens · ${(cena.dados.objs || []).length}` +
        ` desenhos/notas/áreas</div></div><div class="row" style="gap:6px;flex-wrap:wrap">` +
        `<button class="btn sm pri" data-a="cenacarrega" data-v="${esc(cena.id)}">Carregar</button>` +
        `<button class="btn sm" data-a="cenaatualiza" data-v="${esc(cena.id)}"` +
        ` title="Substitui esta cena pelo mapa atual">Atualizar</button>` +
        `<button class="btn sm ghost" data-a="cenarm" data-v="${esc(cena.id)}" style="color:var(--acc)">Apagar</button></div>` +
        `</div>`
    ).join('') || '<p class="mute" style="margin:0">Nenhuma cena salva ainda.</p>') +
    `</div>${foraDeCenaHTML()}\n <p class="mute" id="cn-st" style="font-size:13px;margin:8px 0 0">` +
    (OBJETOS_DA_MESA.off
      ? 'Rode o arquivo supabase_mesa2.sql no Supabase para usar as cenas.'
      : 'Ao carregar, você escolhe quem vai junto. O mapa atual sai: salve antes se quiser guardá-lo.') +
    `</p><div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* ---- saques ---- */
const saques = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'saque').sort((a, b) => (+b.dados.ts || 0) - (+a.dados.ts || 0));
/* a sobra vai uma peça por pessoa */
const divideMoedas = (po, n) => Array.from({ length: n }, (_, i) => Math.floor(po / n) + (i < po % n ? 1 : 0));
const quemPegouSaque = id => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'sqok' && o.dados && o.dados.sq === id);
function saquesPendentes() {
  if (!SESSAO || SESSAO.souMestre || !usuarioLogado) return [];
  return saques().filter(o => {
    const p = o.dados.para;
    if (p !== 'todos' && p !== usuarioLogado.id) return false;
    if (o.dados.so && !o.dados.so.includes(usuarioLogado.id)) return false; // só para alguns (fim do combate, 169)
    const pg = quemPegouSaque(o.id);
    return p === 'todos' ? !pg.length : !pg.some(x => x.dono === usuarioLogado.id);
  });
}
/* o saque segue o sistema da mesa: só itens dele no catálogo e, no SW5e, créditos no lugar das peças de ouro (guardados em po) */
const saqueEhSw5e = () => mundoDaMesa(SESSAO) === 'sw5e';
const saqueItensDoSistema = () => Object.entries(TALENTOS_E_ITENS.I).filter(([, item]) => item && item.n && ehPacoteSw(item.pk) === saqueEhSw5e());
const saqueMoeda = () => (saqueEhSw5e() ? 'cr' : 'PO');
function saqueItensTexto(d) {
  return [...(d.itens || []).map(x => (+x.q > 1 ? x.q + '× ' : '') + x.n), ...(+d.po ? [d.po + ' ' + saqueMoeda()] : [])].join(', ') || 'nada';
}
function saqueModalHTML() {
  const lista = saques(),
    mem = membrosDaMesa.filter(m => m.user_id !== usuarioLogado.id);
  MAPA.sqItens = MAPA.sqItens || [{ n: '', q: 1 }];
  return (
    `<h3>🎁 Saque</h3><datalist id="sq-dl">` +
    saqueItensDoSistema()
      .slice(0, 1500)
      .map(([, i]) => `<option value="${esc(i.n)}">`)
      .join('') +
    `</datalist>\n <div class="mini"><div><label for="sq-n">Nome</label>` +
    `<input id="sq-n" maxlength="60" placeholder="Ex.: Baú do ogro" value="${esc((MAPA.sqF || {}).n || '')}"></div>` +
    `<div><label for="sq-p">Para</label><select id="sq-p">` +
    `<option value="todos">Qualquer jogador (o primeiro que pegar)</option>` +
    `<option value="div"${(MAPA.sqF || {}).p === 'div' ? ' selected' : ''}>O grupo:` +
    ` ${saqueEhSw5e() ? 'créditos divididos' : 'ouro dividido'}, cada um pega os itens que quiser</option>` +
    mem
      .map(
        m =>
          `<option value="${esc(m.user_id)}"${(MAPA.sqF || {}).p === m.user_id ? ' selected' : ''}>${esc(m.nick || 'Jogador')}` +
          (m.ficha && m.ficha.nome ? ' (' + esc(m.ficha.nome) + ')' : '') +
          `</option>`
      )
      .join('') +
    `</select></div><div><label for="sq-po">${saqueEhSw5e() ? 'Créditos' : 'Peças de ouro'}</label>` +
    `<input id="sq-po" type="number" min="0" inputmode="numeric" placeholder="0" value="${esc((MAPA.sqF || {}).po || '')}">` +
    `</div>` +
    ((regrasDaMesa() || {}).prog === 'xp'
      ? `<div><label for="sq-xp">XP para dividir</label><input id="sq-xp" type="number" min="0" inputmode="numeric" placeholder="0"></div>`
      : '') +
    `</div>\n ` +
    `<label style="margin-top:8px">Itens ` +
    `<span class="mute" style="font-weight:500">(digite para buscar no catálogo ou escreva qualquer nome)</span></label>` +
    `<div id="sq-its">` +
    MAPA.sqItens
      .map(
        (x, i) =>
          `<div class="expr" style="margin-top:6px">` +
          `<input list="sq-dl" data-sqi="${i}" data-k="n" value="${esc(x.n)}" placeholder="Item">` +
          `<input type="number" min="1" data-sqi="${i}" data-k="q" value="${esc(x.q)}" style="max-width:70px"` +
          ` aria-label="Quantidade"><button class="x" data-a="sqrm" data-v="${i}" aria-label="Tirar item">×</button></div>`
      )
      .join('') +
    `</div>\n <div class="row" style="justify-content:space-between;margin-top:8px;gap:8px">` +
    `<button class="btn sm" data-a="sqadd">+ Item</button>` +
    `<button class="btn pri" data-a="sqenvia">Enviar saque</button></div>\n ` +
    (lista.length
      ? `<label style="margin-top:14px">Enviados</label><div style="display:grid;gap:6px;max-height:30vh;overflow:auto">` +
        lista
          .map(o => {
            const pg = quemPegouSaque(o.id);
            return (
              `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px">` +
              `<span style="flex:1;min-width:0;font-size:14px"><b>${esc(o.dados.nome || 'Saque')}</b> → ` +
              (o.dados.para === 'todos' ? 'qualquer um' : esc(nickMembro(o.dados.para))) +
              `<br><span class="mute">${esc(saqueItensTexto(o.dados))}</span><br>` +
              (pg.length ? '✅ Pego por ' + pg.map(x => esc(nickMembro(x.dono))).join(', ') : '<span class="mute">⏳ Ainda não pego</span>') +
              `</span><button class="x" data-a="sqapaga" data-v="${esc(o.id)}" aria-label="Apagar saque">×</button></div>`
            );
          })
          .join('') +
        `</div>`
      : '') +
    `\n <p class="mute" id="sq-st" style="font-size:13px;margin:8px 0 0">` +
    (OBJETOS_DA_MESA.off
      ? 'Rode o arquivo supabase_mesa2.sql no Supabase para usar os saques.'
      : 'O jogador recebe um aviso e, ao aceitar, os itens e o ouro vão direto para o inventário da ficha dele.') +
    `</p><div class="row" style="justify-content:flex-end;margin-top:8px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function saqueRecebeJanela() {
  const L = saquesPendentes();
  if (!L.length) {
    fechaJanela();
    return;
  }
  abreJanela(
    `<h3>🎁 Você recebeu um saque!</h3>` +
      L.map(
        o =>
          `<div class="card" style="margin:8px 0 0;padding:10px"><b>${esc(o.dados.nome || 'Saque')}</b>` +
          (o.dados.para === 'todos' ? ' <span class="mute">(para quem pegar primeiro)</span>' : '') +
          `<p style="margin:6px 0">${esc(saqueItensTexto(o.dados))}</p>` +
          `<button class="btn sm pri" data-a="sqpega" data-v="${esc(o.id)}">Colocar no inventário</button></div>`
      ).join('') +
      `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
      `<button class="btn" data-a="fechamodal">Depois</button></div>`
  );
}
function saqueChecaNovo() {
  if (!SESSAO || SESSAO.souMestre) return;
  OBJETOS_DA_MESA.sqV = OBJETOS_DA_MESA.sqV || new Set();
  const novos = saquesPendentes().filter(o => !OBJETOS_DA_MESA.sqV.has(o.id));
  novos.forEach(o => OBJETOS_DA_MESA.sqV.add(o.id));
  if (novos.length) {
    if (!$('#modalroot').innerHTML) saqueRecebeJanela();
    else avisaNaMesa('🎁 Você recebeu um saque! Toque em 🎁 no mapa para ver.');
  }
  if (view === 'sessao' && abaDaSessao === 'mapa') desenhaBarraDaMesa();
}

/* ---- efeitos sonoros ----
   Os prontos são desenhados aqui, em código (nenhum arquivo de terceiros). Os do mestre ficam na tabela "sons". */
const GRUPOS_DE_SOM = ['Combate', 'Magia', 'Cenário', 'Criaturas', 'Momentos', 'Contínuos'];
function ruidoDoKit(audio, saida, nb, x) {
  const { f = 1000, q = 0.7, tp: tipo = 'lowpass', v: volume = 0.3, lfo } = x,
    ruido = audio.createBufferSource(),
    filtro = audio.createBiquadFilter(),
    ganho = audio.createGain();
  ruido.buffer = nb;
  ruido.loop = true;
  filtro.type = tipo;
  filtro.frequency.value = f;
  filtro.Q.value = q;
  ganho.gain.value = volume;
  if (lfo) {
    const l = audio.createOscillator(),
      lg = audio.createGain();
    l.frequency.value = lfo[0];
    lg.gain.value = volume * lfo[1];
    l.connect(lg);
    lg.connect(ganho.gain);
    l.start();
    if (lfo[2]) {
      const fg = audio.createGain();
      fg.gain.value = lfo[2];
      l.connect(fg);
      fg.connect(filtro.frequency);
    }
  }
  ruido.connect(filtro);
  filtro.connect(ganho);
  ganho.connect(saida);
  ruido.start(0);
}
function tomDoKit(audio, env, quando, duracao, x) {
  const { w = 'sine', f = 440, f2, v = 0.5, a = 0.005, h = 0, lp, vib, trem } = x || {},
    oscilador = audio.createOscillator();
  oscilador.type = w;
  oscilador.frequency.setValueAtTime(f, quando);
  [].concat(f2 || []).forEach((y, i, L) => oscilador.frequency.exponentialRampToValueAtTime(y, quando + (duracao * (i + 1)) / L.length));
  let sai = env(quando, duracao, v, a, h);
  if (trem) {
    const g = audio.createGain(),
      l = audio.createOscillator(),
      lg = audio.createGain();
    g.gain.value = 1 - trem[1] / 2;
    l.frequency.value = trem[0];
    lg.gain.value = trem[1] / 2;
    l.connect(lg);
    lg.connect(g.gain);
    l.start(quando);
    l.stop(quando + duracao);
    g.connect(sai);
    sai = g;
  }
  if (lp) {
    const b = audio.createBiquadFilter();
    b.type = 'lowpass';
    b.frequency.value = lp;
    b.connect(sai);
    sai = b;
  }
  if (vib) {
    const l = audio.createOscillator(),
      lg = audio.createGain();
    l.frequency.value = vib[0];
    lg.gain.value = vib[1];
    l.connect(lg);
    lg.connect(oscilador.frequency);
    l.start(quando);
    l.stop(quando + duracao);
  }
  oscilador.connect(sai);
  oscilador.start(quando);
  oscilador.stop(quando + duracao + 0.02);
}
/* r = ruído filtrado, s = tom, m = vários tons de metal; tempos em segundos */
const somKit = (audio, saida, rnd) => {
  const nb = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  const env = (t, d, v, a, h) => {
    const g = audio.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    if (h) g.gain.setValueAtTime(v, t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(saida);
    return g;
  };
  const sons = {
    rnd,
    r(quando, duracao, x) {
      const { f = 1000, f2, q = 1, tp: tipo = 'bandpass', v = 1, a = 0.004, h = 0 } = x || {},
        n = audio.createBufferSource(),
        b = audio.createBiquadFilter();
      n.buffer = nb;
      n.loop = true;
      b.type = tipo;
      b.Q.value = q;
      b.frequency.setValueAtTime(f, quando);
      if (f2) b.frequency.exponentialRampToValueAtTime(f2, quando + duracao);
      n.connect(b);
      b.connect(env(quando, duracao, v, a, h));
      n.start(quando, rnd() * 1.5);
      n.stop(quando + duracao + 0.02);
    },
    s(t, d, x) {
      tomDoKit(audio, env, t, d, x);
    },
    m(t, d, L, v, w) {
      L.forEach((f, i) => sons.s(t, d * (1 - i * 0.09), { w: w || 'triangle', f, v: (v || 0.3) / (1 + i * 0.35) }));
    },
    /* ruído contínuo, com ondulação lenta */
    n(d, x) {
      ruidoDoKit(audio, saida, nb, x);
    }
  };
  return sons;
};
/* chave:[nome,grupo,duração,busca,desenho] */
const SONS_PRONTOS = {
  espada: [
    'Espadas se chocam',
    'Combate',
    0.9,
    'lâmina metal ataque',
    k => {
      k.m(0, 0.7, [1870, 2760, 3830, 5210, 6900], 0.34);
      k.r(0, 0.05, { tp: 'highpass', f: 5000, v: 0.8 });
      k.m(0.13, 0.5, [2100, 3120, 4400], 0.14);
    }
  ],
  flecha: [
    'Flecha',
    'Combate',
    0.6,
    'arco disparo',
    k => {
      k.r(0, 0.3, { f: 2600, f2: 900, q: 2, v: 0.6, a: 0.1 });
      k.s(0.29, 0.16, { f: 190, f2: 80, v: 0.9 });
      k.r(0.29, 0.05, { tp: 'lowpass', f: 900, v: 0.9 });
    }
  ],
  golpe: [
    'Golpe',
    'Combate',
    0.4,
    'soco impacto pancada',
    k => {
      k.s(0, 0.28, { f: 160, f2: 45, v: 1 });
      k.r(0, 0.09, { tp: 'lowpass', f: 1300, v: 0.8 });
    }
  ],
  escudo: [
    'Bloqueio de escudo',
    'Combate',
    0.6,
    'defesa madeira',
    k => {
      k.s(0, 0.2, { w: 'triangle', f: 330, f2: 190, v: 0.8 });
      k.m(0, 0.45, [610, 985, 1480], 0.25);
      k.r(0, 0.06, { f: 1500, v: 0.9 });
    }
  ],
  critico: [
    'Acerto crítico',
    'Combate',
    1.8,
    'crítico forte',
    k => {
      k.s(0, 1.4, { f: 75, f2: 32, v: 1 });
      k.r(0, 0.6, { tp: 'lowpass', f: 2600, f2: 180, v: 0.9 });
      k.m(0.02, 1.5, [392, 588, 784], 0.18);
    }
  ],
  tambor: [
    'Tambores de guerra',
    'Combate',
    2.4,
    'batalha marcha',
    k => {
      [0, 0.5, 0.75, 1, 1.5].forEach((t, i) => {
        k.s(t, 0.6, { f: 120, f2: 52, v: i % 2 ? 0.7 : 1 });
        k.r(t, 0.05, { tp: 'lowpass', f: 700, v: 0.5 });
      });
    }
  ],
  trompa: [
    'Trompa de guerra',
    'Combate',
    2.4,
    'corneta chifre chamado',
    k => {
      [
        [0, 0.7, 147],
        [0.65, 1.7, 220]
      ].forEach(([t, d, f]) => {
        k.s(t, d, { w: 'sawtooth', f: f * 0.97, f2: f, v: 0.4, a: 0.12, h: d * 0.5, lp: 900 });
        k.s(t, d, { w: 'sawtooth', f: f * 1.005, v: 0.3, a: 0.15, h: d * 0.5, lp: 700 });
      });
    }
  ],
  magia: [
    'Magia lançada',
    'Magia',
    1.3,
    'conjurar arcano feitiço',
    k => {
      k.s(0, 0.7, { f: 380, f2: 1500, v: 0.35, a: 0.08, trem: [18, 0.6] });
      for (let i = 0; i < 9; i++) k.s(0.25 + i * 0.07, 0.5, { f: 1400 + k.rnd() * 2600, v: 0.14 });
    }
  ],
  explosao: [
    'Explosão',
    'Magia',
    2.4,
    'bola de fogo bomba',
    k => {
      k.r(0, 2.2, { tp: 'lowpass', f: 3400, f2: 70, v: 1 });
      k.s(0, 1.4, { f: 95, f2: 28, v: 1 });
      k.r(0.03, 0.3, { f: 900, v: 0.6 });
    }
  ],
  fogo: [
    'Jato de fogo',
    'Magia',
    1.4,
    'chamas queimar',
    k => {
      k.r(0, 1.3, { f: 420, f2: 1300, q: 0.6, v: 1, a: 0.25 });
      k.r(0.1, 1.1, { tp: 'lowpass', f: 300, v: 0.8, a: 0.2 });
    }
  ],
  eletrico: [
    'Raio',
    'Magia',
    0.9,
    'elétrico choque relâmpago',
    k => {
      k.s(0, 0.14, { w: 'square', f: 2600, f2: 110, v: 0.5 });
      for (let i = 0; i < 12; i++) k.r(0.03 + k.rnd() * 0.6, 0.03 + k.rnd() * 0.04, { tp: 'highpass', f: 2400 + k.rnd() * 3000, v: 0.8 });
      k.s(0.04, 0.7, { w: 'sawtooth', f: 100, v: 0.22, trem: [43, 1], lp: 2400 });
    }
  ],
  gelo: [
    'Gelo',
    'Magia',
    1.2,
    'frio congelar cristal',
    k => {
      k.s(0, 0.9, { f: 1700, f2: 3500, v: 0.2, a: 0.05 });
      for (let i = 0; i < 14; i++) k.s(k.rnd() * 0.8, 0.14, { w: 'triangle', f: 2900 + k.rnd() * 3600, v: 0.22 });
      k.r(0, 0.5, { tp: 'highpass', f: 6000, v: 0.25, a: 0.1 });
    }
  ],
  cura: [
    'Cura',
    'Magia',
    1.7,
    'curar bênção luz sagrado',
    k => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => {
        k.s(i * 0.1, 1.2, { f, v: 0.3, a: 0.02 });
        k.s(i * 0.1, 0.9, { f: f * 2, v: 0.07, a: 0.02 });
      });
    }
  ],
  teleporte: [
    'Teletransporte',
    'Magia',
    1,
    'portal passo nebuloso',
    k => {
      k.s(0, 0.4, { f: 180, f2: 2500, v: 0.4, a: 0.02 });
      k.r(0.05, 0.45, { f: 700, f2: 6500, q: 3, v: 0.7, a: 0.2 });
      k.s(0.45, 0.45, { f: 1900, f2: 240, v: 0.25 });
    }
  ],
  maldicao: [
    'Maldição',
    'Magia',
    2.2,
    'sombrio necrótico mal',
    k => {
      [110, 116.5, 164.8].forEach(f => k.s(0, 2.1, { w: 'sawtooth', f, f2: f * 0.72, v: 0.35, a: 0.3, h: 0.6, lp: 620, trem: [5, 0.5] }));
      k.r(0.2, 1.7, { f: 500, f2: 180, q: 4, v: 0.4, a: 0.5 });
    }
  ],
  trovao: [
    'Trovão',
    'Cenário',
    3.6,
    'tempestade raio chuva',
    k => {
      k.r(0, 0.12, { tp: 'highpass', f: 1800, v: 0.5 });
      [
        [0, 1.4, 1],
        [0.55, 1.8, 0.8],
        [1.3, 2.1, 0.6]
      ].forEach(([t, d, v]) => k.r(t, d, { tp: 'lowpass', f: 700, f2: 55, q: 0.5, v, a: 0.04 }));
      k.s(0, 1.6, { f: 60, f2: 26, v: 0.7 });
    }
  ],
  range: [
    'Porta rangendo',
    'Cenário',
    1.7,
    'ranger abrir dobradiça',
    k => {
      let t = 0;
      for (let i = 0; i < 26; i++) {
        const f = 70 + Math.sin(i / 4) * 26 + k.rnd() * 14;
        k.s(t, 0.07, { w: 'sawtooth', f: f * 5, f2: f * 6.2, v: 0.3, lp: 2300 });
        t += 0.035 + k.rnd() * 0.045;
      }
    }
  ],
  bate: [
    'Porta batendo',
    'Cenário',
    0.8,
    'fechar estrondo',
    k => {
      k.s(0, 0.4, { f: 120, f2: 38, v: 1 });
      k.r(0, 0.28, { tp: 'lowpass', f: 620, v: 1 });
      k.r(0.06, 0.12, { f: 1800, v: 0.35 });
      k.m(0.07, 0.2, [900, 1410], 0.12);
    }
  ],
  sino: ['Sino', 'Cenário', 4.2, 'igreja templo alarme hora', k => k.m(0, 4, [147, 294, 349, 441, 588, 806, 1176], 0.42, 'sine')],
  passos: [
    'Passos',
    'Cenário',
    2.3,
    'andar alguém vindo',
    k =>
      [0, 0.52, 1.06, 1.58].forEach(t => {
        k.r(t, 0.1, { tp: 'lowpass', f: 480, v: 1 });
        k.s(t, 0.09, { f: 95, f2: 55, v: 0.7 });
        k.r(t + 0.1, 0.07, { f: 1300, v: 0.14 });
      })
  ],
  armadilha: [
    'Armadilha',
    'Cenário',
    0.9,
    'clique mecanismo disparo',
    k => {
      k.r(0, 0.03, { tp: 'highpass', f: 3200, v: 0.9 });
      k.s(0, 0.05, { w: 'square', f: 900, v: 0.25 });
      k.r(0.17, 0.08, { f: 2300, f2: 900, v: 0.8 });
      k.m(0.22, 0.5, [1500, 2310, 3340], 0.3);
    }
  ],
  bau: [
    'Baú abrindo',
    'Cenário',
    1.2,
    'tesouro tampa',
    k => {
      k.r(0, 0.04, { f: 2300, v: 0.6 });
      let t = 0.1;
      for (let i = 0; i < 12; i++) {
        k.s(t, 0.06, { w: 'sawtooth', f: 300 + i * 14 + k.rnd() * 50, v: 0.25, lp: 1900 });
        t += 0.04 + k.rnd() * 0.02;
      }
      k.s(0.75, 0.25, { f: 130, f2: 60, v: 0.9 });
      k.r(0.75, 0.1, { tp: 'lowpass', f: 800, v: 0.6 });
    }
  ],
  moedas: [
    'Moedas',
    'Cenário',
    1,
    'dinheiro ouro pagamento',
    k => {
      for (let i = 0; i < 9; i++) k.m(k.rnd() * 0.55, 0.24, [3300 + k.rnd() * 2600, 5200 + k.rnd() * 2400], 0.26);
    }
  ],
  vidro: [
    'Vidro quebrando',
    'Cenário',
    1.1,
    'janela garrafa estilhaço',
    k => {
      k.r(0, 0.2, { tp: 'highpass', f: 3600, v: 1 });
      for (let i = 0; i < 16; i++) k.s(0.02 + k.rnd() * 0.6, 0.16, { w: 'triangle', f: 2600 + k.rnd() * 5000, v: 0.24 });
    }
  ],
  agua: [
    'Mergulho',
    'Cenário',
    1.1,
    'água cair splash',
    k => {
      k.r(0, 0.6, { f: 900, f2: 350, q: 0.6, v: 1, a: 0.02 });
      for (let i = 0; i < 8; i++) {
        const f = 300 + k.rnd() * 600;
        k.s(0.2 + k.rnd() * 0.6, 0.09, { f, f2: f * 1.9, v: 0.25 });
      }
    }
  ],
  rugido: [
    'Rugido',
    'Criaturas',
    2.2,
    'dragão monstro fera',
    k => {
      k.s(0, 2, { w: 'sawtooth', f: 105, f2: [135, 52], v: 0.7, a: 0.18, h: 0.6, lp: 760, trem: [27, 0.7] });
      k.s(0, 2, { w: 'sawtooth', f: 71, f2: [88, 40], v: 0.5, a: 0.2, h: 0.6, lp: 520 });
      k.r(0.05, 1.8, { f: 520, f2: 210, q: 0.8, v: 0.7, a: 0.25, h: 0.4 });
    }
  ],
  uivo: [
    'Uivo',
    'Criaturas',
    3,
    'lobo lobisomem noite',
    k => {
      k.s(0, 2.8, { f: 300, f2: [610, 640, 600, 390], v: 0.5, a: 0.25, h: 1.5, vib: [5.5, 9] });
      k.s(0, 2.7, { f: 602, f2: [1222, 1280, 1200, 780], v: 0.1, a: 0.3, h: 1.4, vib: [5.5, 18] });
    }
  ],
  corvo: [
    'Corvo',
    'Criaturas',
    1.1,
    'ave grasnar pássaro',
    k =>
      [0, 0.42].forEach(t => {
        k.s(t, 0.28, { w: 'sawtooth', f: 640, f2: 470, v: 0.5, a: 0.02, h: 0.08, lp: 2400, trem: [62, 0.8] });
        k.r(t, 0.25, { f: 1500, q: 2, v: 0.4, a: 0.02 });
      })
  ],
  fantasma: [
    'Fantasma',
    'Criaturas',
    3,
    'espírito assombração lamento',
    k => {
      k.s(0, 2.8, { f: 520, f2: [610, 330], v: 0.4, a: 0.8, h: 0.6, vib: [4.2, 16] });
      k.s(0.2, 2.6, { f: 388, f2: [455, 250], v: 0.25, a: 0.8, h: 0.5, vib: [3.6, 12] });
      k.r(0.1, 2.5, { f: 1100, f2: 500, q: 6, v: 0.3, a: 0.9 });
    }
  ],
  coracao: [
    'Coração batendo',
    'Momentos',
    2.6,
    'tensão medo batimento',
    k =>
      [0, 0.85, 1.7].forEach(t => {
        k.s(t, 0.2, { f: 75, f2: 42, v: 1 });
        k.s(t + 0.24, 0.2, { f: 62, f2: 38, v: 0.75 });
      })
  ],
  vitoria: [
    'Vitória',
    'Momentos',
    2.4,
    'fanfarra sucesso comemorar',
    k =>
      [
        [0, 0.22, 392],
        [0.18, 0.22, 523],
        [0.36, 0.22, 659],
        [0.54, 1.7, 784],
        [0.54, 1.7, 523],
        [0.54, 1.7, 659]
      ].forEach(([t, d, f]) => {
        k.s(t, d, { w: 'sawtooth', f, v: 0.24, a: 0.02, h: d * 0.5, lp: 2300 });
        k.s(t, d, { w: 'triangle', f: f * 1.003, v: 0.25, a: 0.02, h: d * 0.5 });
      })
  ],
  derrota: [
    'Derrota',
    'Momentos',
    2.6,
    'fracasso triste morte',
    k =>
      [
        [0, 0.5, 311],
        [0.45, 0.5, 294],
        [0.9, 0.5, 277],
        [1.35, 1.2, 233]
      ].forEach(([t, d, f]) => {
        k.s(t, d, { w: 'sawtooth', f, v: 0.3, a: 0.03, h: d * 0.4, lp: 1100 });
        k.s(t, d, { w: 'triangle', f: f / 2, v: 0.35, a: 0.03, h: d * 0.4 });
      })
  ],
  suspense: [
    'Suspense',
    'Momentos',
    3.6,
    'tensão perigo mistério',
    k => {
      [55, 58.3, 82.4].forEach(f => k.s(0, 3.4, { w: 'sawtooth', f, v: 0.4, a: 1.2, h: 1.2, lp: 380, trem: [7, 0.5] }));
      [987, 1046].forEach(f => k.s(1.5, 1.9, { f, v: 0.09, a: 0.9, h: 0.4, trem: [9, 0.7] }));
    }
  ],
  descoberta: [
    'Descoberta',
    'Momentos',
    1.6,
    'segredo pista achado',
    k =>
      [659, 831, 988, 1319].forEach((f, i) => {
        k.s(i * 0.13, 0.9, { w: 'triangle', f, v: 0.35, a: 0.01 });
        k.s(i * 0.13 + 0.02, 0.7, { f: f * 2, v: 0.1 });
      })
  ],
  relogio: [
    'Tique-taque',
    'Momentos',
    3.1,
    'tempo relógio pressa',
    k =>
      [0, 0.5, 1, 1.5, 2, 2.5].forEach((t, i) => {
        k.r(t, 0.03, { f: i % 2 ? 2100 : 2900, q: 5, v: 1 });
        k.s(t, 0.04, { f: i % 2 ? 900 : 1250, v: 0.4 });
      })
  ],
  chuva: [
    'Chuva',
    'Contínuos',
    9,
    'tempestade água',
    k => {
      k.n(9, { tp: 'bandpass', f: 3000, q: 0.35, v: 0.34 });
      k.n(9, { f: 500, v: 0.16 });
      for (let i = 0; i < 150; i++) k.r(k.rnd() * 8.9, 0.03, { f: 2500 + k.rnd() * 4000, q: 4, v: 0.3 });
    }
  ],
  vento: [
    'Vento',
    'Contínuos',
    9,
    'montanha neve frio',
    k => {
      k.n(9, { tp: 'bandpass', f: 430, q: 1.6, v: 0.7, lfo: [0.222, 0.55, 190] });
      k.n(9, { tp: 'bandpass', f: 900, q: 3, v: 0.25, lfo: [0.111, 0.8, 300] });
    }
  ],
  fogueira: [
    'Fogueira',
    'Contínuos',
    9,
    'acampamento lareira fogo',
    k => {
      k.n(9, { f: 260, v: 0.5, lfo: [0.333, 0.3, 40] });
      for (let i = 0; i < 110; i++) k.r(k.rnd() * 8.9, 0.012 + k.rnd() * 0.03, { f: 900 + k.rnd() * 3800, q: 2, v: 0.25 + k.rnd() * 0.75 });
    }
  ],
  mar: [
    'Mar',
    'Contínuos',
    9,
    'ondas praia navio',
    k => {
      k.n(9, { f: 650, v: 0.55, lfo: [0.222, 0.75, 320] });
      k.n(9, { tp: 'highpass', f: 2600, v: 0.1, lfo: [0.222, 0.95] });
    }
  ],
  rio: [
    'Rio',
    'Contínuos',
    9,
    'riacho cachoeira água',
    k => {
      k.n(9, { tp: 'bandpass', f: 750, q: 0.5, v: 0.42 });
      for (let i = 0; i < 130; i++) {
        const f = 350 + k.rnd() * 900;
        k.s(k.rnd() * 8.8, 0.07, { f, f2: f * 1.6, v: 0.13 });
      }
    }
  ],
  noite: [
    'Noite na floresta',
    'Contínuos',
    9,
    'grilos mata acampamento',
    k => {
      k.n(9, { f: 420, v: 0.12, lfo: [0.111, 0.4, 60] });
      for (let t = 0; t < 8.8; t += 0.62) for (let j = 0; j < 4; j++) k.s(t + j * 0.055, 0.04, { f: 4250, v: 0.22, a: 0.008 });
      for (let t = 0.3; t < 8.7; t += 0.97) for (let j = 0; j < 3; j++) k.s(t + j * 0.07, 0.05, { f: 3600, v: 0.1, a: 0.01 });
    }
  ],
  caverna: [
    'Caverna',
    'Contínuos',
    9,
    'gotas masmorra eco',
    k => {
      k.n(9, { f: 150, v: 0.5, lfo: [0.111, 0.4, 30] });
      for (let i = 0; i < 9; i++) {
        const t = 0.2 + i * 0.95 + k.rnd() * 0.4,
          f = 900 + k.rnd() * 900;
        [0, 0.19, 0.38].forEach((e, j) => {
          if (t + e < 8.8) k.s(t + e, 0.14, { f, f2: f * 1.35, v: 0.5 / (1 + j * 2) });
        });
      }
    }
  ]
};
Object.setPrototypeOf(SONS_PRONTOS, null);
function contextoDeAudio() {
  if (SONS.cx) return SONS.cx;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  const c = (SONS.cx = new C());
  SONS.g = c.createGain();
  SONS.g.gain.value = volumeReal();
  const l = c.createDynamicsCompressor();
  SONS.g.connect(l);
  l.connect(c.destination);
  return c;
}
const volumeReal = () => Math.pow(SONS.vol / 100, 1.6);
/* o navegador só libera som depois de um toque: aproveita o primeiro toque dentro da mesa */
document.addEventListener(
  'pointerdown',
  () => {
    if (!SESSAO) return;
    const c = contextoDeAudio();
    if (c && c.state !== 'running') c.resume().catch(() => {});
  },
  true
);
/* desenha o efeito uma vez, iguala o volume e guarda; os contínuos emendam o fim no começo */
async function somDesenha(chave) {
  if (SONS.buf.has(chave)) return SONS.buf.get(chave);
  const somPronto = SONS_PRONTOS[chave];
  if (!somPronto) throw new Error('som desconhecido');
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    sr = 32000,
    amostras = Math.ceil(somPronto[2] * sr),
    pr = (async () => {
      const gravador = new O(1, amostras, sr);
      let x = 0;
      for (const ch of chave) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
      somPronto[4](
        somKit(gravador, gravador.destination, () => {
          x = (x * 1664525 + 1013904223) >>> 0;
          return x / 4294967296;
        })
      );
      const b = await gravador.startRendering(),
        a = b.getChannelData(0);
      let out = b;
      if (somPronto[1] === 'Contínuos') {
        const f = sr,
          L = amostras - f;
        out = gravador.createBuffer(1, L, sr);
        const y = out.getChannelData(0);
        for (let i = 0; i < L; i++) y[i] = i < f ? a[i] * Math.sqrt(i / f) + a[i + L] * Math.sqrt(1 - i / f) : a[i];
      }
      const y = out.getChannelData(0);
      let p = 0;
      for (let i = 0; i < y.length; i++) p = Math.max(p, Math.abs(y[i]));
      const g = p ? (somPronto[1] === 'Contínuos' ? 0.5 : 0.85) / p : 1;
      for (let i = 0; i < y.length; i++) y[i] *= g;
      return out;
    })();
  SONS.buf.set(chave, pr);
  pr.catch(() => SONS.buf.delete(chave));
  return pr;
}
const somEmBase64 = u => {
  const b = atob(u.slice(u.indexOf(',') + 1)),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
};
const somDecodifica = ab =>
  new Promise((ok, no) => {
    const p = contextoDeAudio().decodeAudioData(ab, ok, no);
    if (p && p.catch) p.catch(no);
  });
/* som guardado pelo mestre: cada aparelho baixa uma vez */
async function somBaixa(id) {
  if (SONS.buf.has(id)) return SONS.buf.get(id);
  const sid = SESSAO.id,
    pr = (async () => {
      const r = await SUPABASE.rpc('som_da_sessao', { p_sessao: sid, p_id: id });
      if (r.error) throw r.error;
      const d = r.data;
      if (typeof d !== 'string' || !d) throw new Error('som não encontrado');
      if (/^https:\/\//.test(d)) return { link: d };
      if (!/^data:audio\//.test(d)) throw new Error('formato inválido');
      return somDecodifica(somEmBase64(d));
    })();
  SONS.buf.set(id, pr);
  pr.catch(() => SONS.buf.delete(id));
  return pr;
}
async function somSoa(chave, volume) {
  if (window.__soa) window.__soa.push([chave, volume]); // testes: registra cada som que tocou
  const audio = contextoDeAudio();
  if (!audio) return;
  if (audio.state !== 'running') {
    await Promise.race([audio.resume().catch(() => {}), new Promise(r => setTimeout(r, 350))]);
    if (audio.state !== 'running') {
      avisaNaMesa('🔊 Toque na tela para ouvir os efeitos sonoros da mesa.');
      return;
    }
  }
  const ep = SONS.ep || 0;
  try {
    const amostra = chave.startsWith('u:') ? await somBaixa(chave.slice(2)) : await somDesenha(chave);
    if ((SONS.ep || 0) !== ep) return;
    const vv = Math.max(0, Math.min(100, volume == null ? 100 : +volume || 0)) / 100;
    if (amostra.link) {
      const a = new Audio(amostra.link);
      a.volume = Math.min(1, volumeReal() * vv);
      a._v = vv;
      SONS.ativos.add(a);
      a.onended = a.onerror = () => SONS.ativos.delete(a);
      await a.play();
      return;
    }
    if (SONS.ativos.size > 15) somCala(SONS.ativos.values().next().value);
    const n = audio.createBufferSource(),
      g = audio.createGain();
    n.buffer = amostra;
    g.gain.value = vv;
    n.connect(g);
    g.connect(SONS.g);
    SONS.ativos.add(n);
    n.onended = () => SONS.ativos.delete(n);
    n.start();
  } catch (e) {
    if (SESSAO && SESSAO.souMestre) avisaNaMesa('Não foi possível tocar esse som' + (e && e.message ? ': ' + e.message : '') + '.');
  }
}
const somCala = valor => {
  SONS.ativos.delete(valor);
  try {
    valor.pause ? valor.pause() : valor.stop();
  } catch (e) {}
};
function paraSons(tudo) {
  SONS.ep = (SONS.ep || 0) + 1;
  [...SONS.ativos].forEach(somCala);
  if (tudo) {
    SONS.loops.forEach(l => l.para());
    SONS.loops.clear();
  }
}
function sfxVolAplica() {
  const v = volumeReal();
  if (SONS.g) SONS.g.gain.value = v;
  SONS.ativos.forEach(n => {
    if (n.pause) n.volume = Math.min(1, v * n._v);
  });
}
/* contínuos: ficam no estado da mesa, para quem entra depois também ouvir */
const somMesa = () => {
  const o = objetoDeAmbiente('som'),
    L = o && o.dados && o.dados.fx;
  return Array.isArray(L) ? L.filter(k => SONS_PRONTOS[k] && SONS_PRONTOS[k][1] === 'Contínuos').slice(0, 4) : [];
};
async function tocaContinuos() {
  if (!SESSAO) {
    paraSons(true);
    return;
  }
  const L = new Set([...somMesa(), ...(SONS.prev || [])]);
  SONS.loops.forEach((l, k) => {
    if (!L.has(k)) {
      l.para();
      SONS.loops.delete(k);
    }
  });
  for (const chave of L) {
    if (SONS.loops.has(chave)) continue;
    const audio = contextoDeAudio();
    if (!audio) return;
    const ganho = audio.createGain(),
      continuo = {
        n: null,
        fim: false,
        para() {
          continuo.fim = true;
          try {
            ganho.gain.cancelScheduledValues(0);
            ganho.gain.setValueAtTime(ganho.gain.value, audio.currentTime);
            ganho.gain.linearRampToValueAtTime(0, audio.currentTime + 0.6);
            if (continuo.n) continuo.n.stop(audio.currentTime + 0.65);
          } catch (e) {}
        }
      };
    SONS.loops.set(chave, continuo);
    try {
      const b = await somDesenha(chave);
      if (continuo.fim) continue;
      const n = audio.createBufferSource();
      n.buffer = b;
      n.loop = true;
      ganho.gain.setValueAtTime(0, audio.currentTime);
      ganho.gain.linearRampToValueAtTime(1, audio.currentTime + 1.2);
      n.connect(ganho);
      ganho.connect(SONS.g);
      n.start();
      continuo.n = n;
    } catch (e) {
      SONS.loops.delete(chave);
    }
  }
}
/* chega do mestre */
function somOuve(recado) {
  if (!recado || !SESSAO || SESSAO.souMestre) return;
  if (recado.k === 'para') {
    paraSons();
    return;
  }
  const k = String(recado.k || '');
  if (!SONS_PRONTOS[k] && !/^u:[0-9a-f-]{36}$/.test(k)) return;
  const t = Date.now();
  SONS.rec = SONS.rec.filter(x => t - x < 2000);
  if (SONS.rec.length >= 12) return;
  SONS.rec.push(t);
  somSoa(k, recado.v);
}
async function puxaSons() {
  if (!SESSAO || !SESSAO.souMestre) return;
  try {
    const r = await SUPABASE.from('sons').select('id,nome,grupo,vol,criada').eq('user_id', usuarioLogado.id).order('nome', { ascending: true });
    if (r.error) throw r.error;
    SONS.L = r.data || [];
    SONS.err = '';
  } catch (e) {
    SONS.L = SONS.L || [];
    SONS.err = 'Não foi possível carregar os seus sons. Os prontos continuam funcionando.';
  }
  desenhaSons();
}
const somTodos = () => [
  ...(SONS.L || []).map(x => ({ k: 'u:' + x.id, n: x.nome, g: x.grupo || 'Meus sons', v: x.vol, meu: 1, b: '' })),
  ...Object.entries(SONS_PRONTOS).map(([k, d]) => ({ k, n: d[0], g: d[1], b: d[3], v: 100 }))
];
function gruposDeSom() {
  const m = [...new Set((SONS.L || []).map(x => x.grupo || 'Meus sons'))].filter(g => !GRUPOS_DE_SOM.includes(g)).sort((a, b) => a.localeCompare(b));
  return ['Favoritos', ...m, ...(m.includes('Meus sons') ? [] : ['Meus sons']), ...GRUPOS_DE_SOM];
}
function somListaHTML() {
  const busca = tiraAcentos(SONS.q).trim(),
    T = somTodos(),
    grupo = SONS.g0 || 'Favoritos',
    L = busca
      ? T.filter(x => tiraAcentos(x.n + ' ' + x.b + ' ' + x.g).includes(busca))
      : grupo === 'Favoritos'
        ? T.filter(x => SONS.fav.has(x.k))
        : T.filter(x => x.g === grupo || (grupo === 'Meus sons' && x.meu)),
    on = new Set([...somMesa(), ...(SONS.prev || [])]);
  return (
    (SONS.err ? `<p class="mute sfxv">${esc(SONS.err)}</p>` : '') +
    (L.map(
      x =>
        `<div class="sfxi${on.has(x.k) ? ' on' : ''}"><button data-a="sfxtoca" data-v="${esc(x.k)}"` +
        (SONS_PRONTOS[x.k] && SONS_PRONTOS[x.k][1] === 'Contínuos' ? ` aria-pressed="${on.has(x.k)}"` : '') +
        `>${esc(x.n)}</button>` +
        (x.meu ? `<button class="x" data-a="sfxedita" data-v="${esc(x.k.slice(2))}" aria-label="Editar ${esc(x.n)}" title="Editar">✎</button>` : '') +
        `<button class="x${SONS.fav.has(x.k) ? ' fav' : ''}" data-a="sfxfav" data-v="${esc(x.k)}"` +
        ` aria-pressed="${SONS.fav.has(x.k)}" aria-label="Favoritar ${esc(x.n)}" title="Favorito">★</button></div>`
    ).join('') ||
      `<p class="mute sfxv">` +
        (busca
          ? 'Nenhum som com esse nome.'
          : grupo === 'Favoritos'
            ? 'Toque na estrela de um som para guardá-lo aqui.'
            : 'Você ainda não guardou nenhum som. Envie um arquivo ou cole um link.') +
        `</p>`)
  );
}
const somChips = () =>
  gruposDeSom()
    .map(g => `<button class="${!SONS.q && (SONS.g0 || 'Favoritos') === g ? 'on' : ''}" data-a="sfxgrupo" data-v="${esc(g)}">${esc(g)}</button>`)
    .join('');
function desenhaSons() {
  const elemento = $('#sfxP');
  if (!elemento) return;
  elemento.querySelector('.sfxl').innerHTML = somListaHTML();
  elemento.querySelector('.sfxg').innerHTML = somChips();
}
function somAbre() {
  if (!SESSAO || !SESSAO.souMestre) return;
  fechaSons();
  const el = document.createElement('aside');
  el.id = 'sfxP';
  el.setAttribute('aria-label', 'Efeitos sonoros');
  el.innerHTML =
    `<div class="sfxh"><b>🔊 Efeitos sonoros</b>` +
    `<button class="btn sm ghost" data-a="sfxpara" title="Silencia tudo para a mesa inteira">⏹ Parar</button>` +
    `<button class="x" data-a="sfxfecha" aria-label="Fechar efeitos">×</button></div>` +
    `<input type="search" id="sfx-q" value="${esc(SONS.q)}" placeholder="Buscar um som" aria-label="Buscar um som"` +
    ` autocomplete="off"><div class="sfxg">${somChips()}</div><div class="sfxl">${somListaHTML()}</div><div class="sfxf">` +
    `<button class="btn sm" data-a="sfxnovo">+ Adicionar som</button><label class="row" title="Testa sem a mesa ouvir">` +
    `<input type="checkbox" data-a="sfxso"${SONS.so ? ' checked' : ''}> Só eu ouço</label>` +
    `<input type="range" id="sfx-v" min="0" max="100" value="${SONS.vol}" aria-label="Volume dos efeitos no seu aparelho"` +
    ` title="Volume no seu aparelho"></div>`;
  document.body.appendChild(el);
  SONS.ab = true;
  if (!SONS.L) puxaSons();
}
function fechaSons() {
  const e = $('#sfxP');
  if (e) e.remove();
  SONS.ab = false;
}
