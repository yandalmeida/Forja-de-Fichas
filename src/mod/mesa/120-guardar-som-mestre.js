/* ---- guardar um som do mestre ---- */
const SFX_MAX = 500000;
let sfxN = null;
function sfxWav(b, ini, dur) {
  const sr = 22050,
    n = Math.max(1, Math.floor(dur * sr)),
    o = new ArrayBuffer(44 + n * 2),
    d = new DataView(o),
    w = (p, t) => {
      for (let i = 0; i < t.length; i++) d.setUint8(p + i, t.charCodeAt(i));
    };
  w(0, 'RIFF');
  d.setUint32(4, 36 + n * 2, true);
  w(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, sr, true);
  d.setUint32(28, sr * 2, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  w(36, 'data');
  d.setUint32(40, n * 2, true);
  const C = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)),
    r = b.sampleRate / sr,
    p0 = ini * b.sampleRate,
    fz = Math.min(n, Math.floor(sr * 0.03));
  for (let i = 0; i < n; i++) {
    const a = Math.floor(p0 + i * r),
      z = Math.max(a + 1, Math.floor(p0 + (i + 1) * r));
    let s = 0,
      q = 0;
    for (let j = a; j < z && j < b.length; j++) {
      for (const c of C) s += c[j];
      q += C.length;
    }
    let v = q ? s / q : 0;
    if (i > n - fz) v *= (n - i) / fz;
    d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true);
  }
  return o;
}
const sfxParaB64 = ab => {
  const a = new Uint8Array(ab);
  let s = '';
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192));
  return btoa(s);
};
const SFX_MIME = {
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  webm: 'audio/webm',
  flac: 'audio/flac'
};
async function sfxArquivo(f) {
  sfxN.b = null;
  sfxN.ab = null;
  sfxN.err = '';
  if (!f) return;
  if (f.size > 25000000) {
    sfxN.err = 'Arquivo grande demais. Use um de até 25 MB; só um trecho curto é guardado.';
    return;
  }
  try {
    const ab = await f.arrayBuffer(),
      ex = (f.name.split('.').pop() || '').toLowerCase();
    sfxN.mime = SFX_MIME[ex] || (/^audio\/[a-z0-9.+-]+$/.test(f.type) ? f.type : 'audio/mpeg');
    sfxN.ab = ab;
    sfxN.b = await sfxDecodifica(ab.slice(0));
    sfxN.ini = 0;
    sfxN.dur = Math.min(sfxN.b.duration, f.size <= SFX_MAX ? sfxN.b.duration : 10);
    if (!sfxN.nome)
      sfxN.nome = f.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .slice(0, 40);
  } catch (e) {
    sfxN.ab = null;
    sfxN.err = 'Este aparelho não conseguiu ler o arquivo. Tente MP3, OGG ou WAV.';
  }
}
const sfxInteiro = () => sfxN.ab && sfxN.ab.byteLength <= SFX_MAX && sfxN.ini < 0.01 && sfxN.dur >= sfxN.b.duration - 0.05,
  sfxS = x => String(Math.round(x * 10) / 10).replace('.', ',');
function sfxNovoHTML() {
  const N = sfxN,
    e = N.id,
    gs = [...new Set([...(SFX.L || []).map(x => x.grupo).filter(Boolean), ...SFXG.slice(0, 5)])];
  return (
    `<h3>${e ? 'Editar som' : 'Adicionar som'}</h3>
 ${e ? '' : `<label for="sx-f">Arquivo de áudio</label><label class="btn" style="cursor:pointer;justify-content:center">${N.b ? 'Trocar arquivo' : 'Escolher arquivo'}<input` + ` type="file" id="sx-f" accept="audio/*,.mp3,.ogg,.wav,.m4a,.opus,.flac" hidden>` + `</label>${N.b ? `<p class="mute" style="margin:0;font-size:14px">${sfxS(N.b.duration)} s no total. ${sfxInteiro() ? 'Será guardado inteiro.' : 'Será guardado o trecho abaixo, de até 10 s.'}</p>` + (`<div class="mini"><div><label for="sx-i">Começa em (s)</label><input id="sx-i" type="number" inputmode="decimal" min="0" max="${Math.max(0, N.b.duration - 0.1).toFixed(1)}"` + ` step="0.1" value="${(+N.ini).toFixed(1)}">`) + `</div><div><label for="sx-d">Duração (s)</label><input id="sx-d" type="number" inputmode="decimal" min="0.1" step="0.1" value="${(+N.dur).toFixed(1)}">` + `</div></div>` : `<label for="sx-u">Ou um link direto</label><input id="sx-u" value="${esc(N.url || '')}" placeholder="https://… .mp3 ou .ogg" inputmode="url">`}`}
` +
    ` <div class="mini">` +
    `<div><label for="sx-n">Nome</label><input id="sx-n" maxlength="40" value="${esc(N.nome || '')}" placeholder="Ex.: Grito do lich">` +
    `</div><div><label for="sx-g">Grupo</label><input id="sx-g" maxlength="30" value="${esc(N.grupo || '')}" list="sx-gl" placeholder="Ex.: Campanha">` +
    `<datalist id="sx-gl">${gs.map(g => `<option value="${esc(g)}">`).join('')}</datalist></div></div>
 <label for="sx-v">Volume do som</label>` +
    (`<input id="sx-v" type="range" min="10" max="100" value="${N.vol}">${N.err ? `<p style="color:var(--acc);margin:0" role="alert">${esc(N.err)}</p>` : ''}
` +
      ` <div class="row" style="justify-content:space-between;gap:8px">${e ? '<button class="btn ghost" data-a="sfxapaga" style="color:var(--acc)">Apagar</button>' : `<button class="btn ghost" data-a="sfxprova"${N.b ? '' : ' disabled'}>▶ Ouvir</button>`}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="sfxsalva">Guardar</button>` +
    `</span></div>`
  );
}
function sfxForm() {
  const v = i => {
      const e = $(i);
      return e ? e.value : undefined;
    },
    n = x => parseFloat(String(x).replace(',', '.'));
  if (v('#sx-n') !== undefined) {
    sfxN.nome = v('#sx-n').trim();
    sfxN.grupo = v('#sx-g').trim();
    sfxN.vol = +v('#sx-v');
  }
  if (v('#sx-u') !== undefined) sfxN.url = v('#sx-u').trim();
  if (sfxN.b && v('#sx-i') !== undefined) {
    const D = sfxN.b.duration,
      i = n(v('#sx-i')),
      d = n(v('#sx-d'));
    sfxN.ini = Math.max(0, Math.min(D - 0.05, isFinite(i) ? i : 0));
    sfxN.dur = Math.max(0.05, Math.min(D - sfxN.ini, isFinite(d) ? d : 10));
    if (!sfxInteiro()) sfxN.dur = Math.min(10, sfxN.dur);
  }
}
document.addEventListener('change', async e => {
  const t = e.target;
  if (!sfxN || !t) return;
  if (t.id === 'sx-f') {
    sfxForm();
    const f = t.files[0],
      N = sfxN;
    await sfxArquivo(f);
    if (sfxN === N && $('#sx-n')) modal(sfxNovoHTML());
  } else if (t.id === 'sx-i' || t.id === 'sx-d') {
    sfxForm();
    modal(sfxNovoHTML());
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'sfx-q') {
    SFX.q = t.value;
    sfxPinta();
  } else if (t.id === 'sfx-v') {
    SFX.vol = +t.value;
    sfxGrava('sfxVol', SFX.vol);
    sfxVolAplica();
  }
});

/* ---- ambiente: música, relógio, clima ---- */
const ambO = k => SES && MO.m.get(k + '-' + SES.id);
/* música */
const SOM = {
  a: null,
  yt: null,
  ok: false,
  cur: null,
  vol: (() => {
    try {
      return +(localStorage.somVol || 70);
    } catch (e) {
      return 70;
    }
  })(),
  mudo: false,
  loop: false
};
function ytId(u) {
  const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}
function ytApi() {
  return new Promise((ok, no) => {
    if (window.YT && YT.Player) return ok();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try {
        prev && prev();
      } catch (e) {}
      ok();
    };
    if (!document.getElementById('ytapi')) {
      const s = document.createElement('script');
      s.id = 'ytapi';
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => no(new Error('YouTube bloqueado'));
      document.head.appendChild(s);
    }
    setTimeout(() => no(new Error('YouTube não carregou')), 12000);
  });
}
function somPara() {
  try {
    if (SOM.a) {
      SOM.a.pause();
      SOM.a.removeAttribute('src');
    }
  } catch (e) {}
  SOM.a = null;
  try {
    if (SOM.yt && SOM.yt.stopVideo) SOM.yt.stopVideo();
  } catch (e) {}
}
function somVolAplica() {
  const v = SOM.mudo ? 0 : SOM.vol;
  try {
    if (SOM.a) SOM.a.volume = v / 100;
  } catch (e) {}
  try {
    if (SOM.yt && SOM.yt.setVolume) SOM.yt.setVolume(v);
  } catch (e) {}
}
async function somAplica() {
  sfxLoops();
  const o = ambO('som'),
    d = o && o.dados,
    tr = d && d.play && (d.lista || [])[+d.i || 0],
    key = tr ? tr.src + '|' + d.t0 + '|' + (+d.pos || 0) + '|' + (d.loop ? 1 : 0) : null;
  if (key === SOM.cur) return;
  const muda = !!SOM.cur !== !!key;
  SOM.cur = key;
  somPara();
  if (muda && view === 'sessao' && sesAba === 'mapa') renderSessaoBar();
  if (!key || !SOM.ok) return;
  const pos = (+d.pos || 0) + Math.max(0, (Date.now() - (+d.t0 || Date.now())) / 1000);
  SOM.loop = !!d.loop;
  const id = ytId(tr.src);
  if (id) {
    try {
      await ytApi();
      if (SOM.cur !== key) return;
      let box = $('#ytBox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'ytBox';
        box.setAttribute('aria-hidden', 'true');
        box.style.cssText = 'position:fixed;left:-10000px;top:0;width:240px;height:140px;pointer-events:none';
        box.innerHTML = '<div id="ytP"></div>';
        document.body.appendChild(box);
      }
      if (!SOM.yt)
        SOM.yt = new YT.Player('ytP', {
          height: 140,
          width: 240,
          videoId: id,
          playerVars: { autoplay: 1, start: Math.floor(pos), controls: 0, playsinline: 1 },
          events: {
            onReady: e => {
              somVolAplica();
              try {
                e.target.seekTo(pos, true);
                e.target.playVideo();
              } catch (_) {}
            },
            onStateChange: e => {
              if (e.data === 0 && SOM.loop) {
                e.target.seekTo(0, true);
                e.target.playVideo();
              }
            }
          }
        });
      else {
        SOM.yt.loadVideoById({ videoId: id, startSeconds: pos });
        somVolAplica();
      }
    } catch (e) {
      sesAvisoTxt('Não foi possível tocar o vídeo do YouTube aqui (' + e.message + ').');
    }
    return;
  }
  const a = new Audio();
  SOM.a = a;
  a.src = tr.src;
  a.loop = !!d.loop;
  a.preload = 'auto';
  somVolAplica();
  a.addEventListener(
    'loadedmetadata',
    () => {
      try {
        a.currentTime = a.duration && isFinite(a.duration) ? (d.loop ? pos % a.duration : Math.min(pos, a.duration)) : pos;
      } catch (e) {}
    },
    { once: true }
  );
  a.play().catch(() => {
    if (SOM.a === a) {
      SOM.ok = false;
      SOM.cur = null;
      renderSessaoBar();
    }
  });
  a.onerror = () => {
    if (SOM.a === a) sesAvisoTxt('Não foi possível tocar essa música. Use um link direto de MP3/OGG ou do YouTube.');
  };
}
function somHTML() {
  const o = ambO('som'),
    d = (o && o.dados) || { lista: [] },
    M = SES.souMestre,
    L = d.lista || [];
  return (
    `${M ? `<div class="expr"><input id="som-n" maxlength="60" placeholder="Nome (ex.: Taverna)"><input id="som-u" placeholder="Link do YouTube ou de um MP3/OGG">` + (`<button class="btn sm" data-a="somadd">+</button></div><p class="mute" style="font-size:12px;margin:4px 0 8px">Funciona com link do` + ` YouTube ou link direto de um arquivo de áudio (MP3/OGG).</p>`) : ''}
` +
    ` <div style="display:grid;gap:6px">${L.map((t, i) => `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px${d.play && +d.i === i ? ';border-color:var(--gold)' : ''}">` + (`<span style="flex:1;min-width:0;overflow-wrap:anywhere">${d.play && +d.i === i ? '🔊 ' : ''}<b>${esc(t.n || 'Faixa')}</b> <span class="mute"` + ` style="font-size:12px">${ytId(t.src) ? 'YouTube' : 'áudio'}</span>`) + `</span>${M ? `<button class="btn sm${d.play && +d.i === i ? '' : ' pri'}" data-a="somplay" data-v="${i}" title="${d.play && +d.i === i ? 'Recomeçar' : 'Tocar para todos'}">${d.play && +d.i === i ? '↺' : '▶'}</button>` + `<button class="x" data-a="somrm" data-v="${i}" aria-label="Tirar faixa">×</button>` : ''}</div>`).join('') || '<p class="mute" style="margin:0">Nenhuma faixa ainda.</p>'}</div>
` +
    ` ${M ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" data-a="somstop"${d.play ? '' : ' disabled'}>⏹` + ` Parar para todos</button>` + (`<label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px"><input type="checkbox" data-a="somloop"${d.loop ? ' checked' : ''} style="width:18px;min-height:18px">` + ` Repetir</label>`) + `</div>` : ''}
` +
    ` <label style="margin-top:12px" for="som-v">Seu volume (só no seu aparelho)</label>` +
    `<div class="row" style="gap:8px;align-items:center"><input id="som-v" type="range" min="0" max="100" value="${SOM.vol}" style="flex:1">` +
    (`<button class="btn sm" data-a="sommudo">${SOM.mudo ? '🔇 Mudo' : '🔊'}</button></div>
 <label style="margin-top:12px" for="sfx-v">Volume` +
      ` dos efeitos sonoros</label>`) +
    (`<input id="sfx-v" type="range" min="0" max="100" value="${SFX.vol}" style="width:100%">${M ? '<button class="btn sm" data-a="sfxdomodal" style="margin-top:10px">🔊 Abrir efeitos sonoros</button>' : ''}
` +
      ` ${!SOM.ok && d.play ? '<button class="btn pri" data-a="somok" style="width:100%;margin-top:10px">🔊 Ouvir a música da mesa</button>' : ''}`)
  );
}
/* relógio */
const MESES_PAD = 'Janeiro, Fevereiro, Março, Abril, Maio, Junho, Julho, Agosto, Setembro, Outubro, Novembro, Dezembro';
function relTxt(d) {
  d = d || {};
  const min = Math.max(0, +d.min || 0),
    dia = Math.floor(min / 1440),
    hm = min % 1440,
    h = Math.floor(hm / 60),
    mi = hm % 60,
    ms = String(d.meses || MESES_PAD)
      .split(',')
      .map(x => x.trim())
      .filter(Boolean),
    dm = Math.max(1, +d.dm || 30),
    nm = ms.length || 12,
    mes = Math.floor(dia / dm) % nm,
    ano = (+d.ano || 1) + Math.floor(dia / (dm * nm));
  const ic = h >= 5 && h < 7 ? '🌅' : h >= 7 && h < 17 ? '☀' : h >= 17 && h < 19 ? '🌇' : '🌙';
  return `${ic} ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')} · ${(dia % dm) + 1} de ${ms[mes] || 'Mês ' + (mes + 1)}, ${ano}`;
}
function relAtualiza() {
  descansoDoGrupoConfere();
  const c = $('#relChip'),
    r = ambO('rel');
  if (c && r) c.textContent = relTxt(r.dados);
  else if (!!c !== !!r && view === 'sessao' && sesAba === 'mapa') renderSessaoBar();
}
function relHTML() {
  const r = ambO('rel'),
    d = (r && r.dados) || { min: 8 * 60, meses: MESES_PAD, dm: 30, ano: 1 };
  return (
    `<p style="font-size:20px;margin:0 0 10px;font-weight:800">${esc(relTxt(d))}</p>
 <div class="row" style="gap:6px;flex-wrap:wrap">${[
   [-60, '−1 h'],
   [10, '+10 min'],
   [60, '+1 h'],
   [480, '+8 h (descanso longo)'],
   [1440, '+1 dia']
 ]
   .map(([v, n]) => `<button class="btn sm" data-a="relmais" data-v="${v}">${n}</button>`)
   .join('')}</div>
 <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-a="grupodesc" data-v="curto">🌙 Descanso curto do grupo</button>` +
    `<button class="btn sm" data-a="grupodesc" data-v="longo">🌙 Descanso longo do grupo</button></div>
` +
    ` <div class="mini" style="margin-top:10px">` +
    `<div><label for="rel-h">Hora (HH:MM)</label><input id="rel-h" value="${String(Math.floor((d.min % 1440) / 60)).padStart(2, '0')}:${String(d.min % 60).padStart(2, '0')}">` +
    `</div><div><label for="rel-d">Dia nº (desde o início)</label><input id="rel-d" type="number" min="1" value="${Math.floor(d.min / 1440) + 1}">` +
    `</div><div><label for="rel-a">Ano inicial</label><input id="rel-a" type="number" value="${esc(d.ano ?? 1)}">` +
    `</div><div><label for="rel-dm">Dias por mês</label><input id="rel-dm" type="number" min="1" value="${esc(d.dm || 30)}">` +
    (`</div></div>
 <label for="rel-m" style="margin-top:8px">Meses (separados por vírgula)</label><input id="rel-m" value="${esc(d.meses || MESES_PAD)}">
` +
      ` <div class="row" style="gap:8px;justify-content:space-between;margin-top:10px">${r ? '<button class="btn sm ghost" data-a="relrm" style="color:var(--acc)">Esconder o relógio</button>' : '<span></span>'}<button` +
      ` class="btn sm pri" data-a="relsalva">Salvar</button>`) +
    `</div><p class="mute" style="font-size:12px;margin:6px 0 0">A hora aparece na barra do mapa para toda a mesa.</p>`
  );
}
function relGrava(min, extra) {
  const r = ambO('rel'),
    d = { ...((r && r.dados) || { meses: MESES_PAD, dm: 30, ano: 1 }), min: Math.max(0, min), ...(extra || {}) };
  return moSalva({ id: 'rel-' + SES.id, tipo: 'rel', dados: d });
}
/* Descanso do grupo: o mestre adianta o relógio (1 h ou 8 h) e deixa um pedido no próprio relógio (dados.desc);
   cada jogador vê o pedido uma vez e escolhe aplicar o descanso na ficha (descansoDoGrupoConfere, a cada atualização) */
function descansoDoGrupo(tipo) {
  const r = ambO('rel');
  const minutos = tipo === 'longo' ? 480 : 60;
  relGrava(((r && +r.dados.min) || 480) + minutos, { desc: { t: tipo, id: uid(), ts: Date.now() } }).then(() => modal(ambModalHTML()));
  efeitosPassamTempo(minutos);
  sesAvisoTxt('🌙 Descanso ' + tipo + ' do grupo pedido: cada jogador confirma na própria ficha.');
}
function descansoDoGrupoConfere() {
  const r = ambO('rel');
  const pedido = r && r.dados && r.dados.desc;
  if (!pedido || !SES || SES.souMestre || Date.now() - (+pedido.ts || 0) > 30 * 60 * 1000) return;
  const chave = 'forja.desc.' + SES.id;
  let visto = '';
  try {
    visto = localStorage.getItem(chave) || '';
  } catch (e) {}
  if (visto === pedido.id || !minhaFicha()) return;
  try {
    localStorage.setItem(chave, pedido.id);
  } catch (e) {}
  modal(
    `<h3>🌙 Descanso ${pedido.t === 'longo' ? 'longo' : 'curto'}</h3><p>O mestre encerrou um descanso ${pedido.t === 'longo' ? 'longo' : 'curto'} do grupo. ` +
      `Aplicar na sua ficha?</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Agora não</button>` +
      `<button class="btn pri" data-a="grupodescaplica" data-v="${pedido.t === 'longo' ? 'longo' : 'curto'}">Aplicar</button></div>`
  );
}
/* clima */
const CLIMAS = [
  ['nenhum', '☀ Nenhum'],
  ['chuva', '🌧 Chuva'],
  ['tempestade', '⛈ Tempestade'],
  ['neve', '❄ Neve'],
  ['neblina', '🌫 Neblina'],
  ['brasas', '🔥 Brasas'],
  ['folhas', '🍂 Folhas']
];
const CL_ = { t: 'nenhum', i: 2, ps: [], raf: 0, fl: 0 };
function climaAplica() {
  const o = ambO('clima'),
    d = (o && o.dados) || { t: 'nenhum' };
  const k = d.t + '|' + (+d.i || 2);
  const cv = $('#mapaClima');
  if (k === CL_.k && (CL_.raf || d.t === 'nenhum')) {
    if (cv) cv.hidden = d.t === 'nenhum';
    return;
  }
  CL_.k = k;
  CL_.t = d.t;
  CL_.i = Math.max(1, Math.min(3, +d.i || 2));
  CL_.ps = [];
  cancelAnimationFrame(CL_.raf);
  CL_.raf = 0;
  if (cv) {
    cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    cv.hidden = d.t === 'nenhum';
  }
  if (d.t !== 'nenhum') CL_.raf = requestAnimationFrame(climaLoop);
}
function climaLoop() {
  const cv = $('#mapaClima');
  if (!cv || CL_.t === 'nenhum' || !SES) {
    CL_.raf = 0;
    CL_.k = null;
    return;
  }
  if (document.hidden || view !== 'sessao' || sesAba !== 'mapa') {
    CL_.raf = requestAnimationFrame(climaLoop);
    return;
  }
  const W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H) {
    CL_.raf = requestAnimationFrame(climaLoop);
    return;
  }
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  const x = cv.getContext('2d'),
    t = CL_.t,
    I = CL_.i,
    red = matchMedia('(prefers-reduced-motion:reduce)').matches;
  x.clearRect(0, 0, W, H);
  const alvo = Math.round(
    (t === 'chuva' ? 110 : t === 'tempestade' ? 260 : t === 'neve' ? 70 : t === 'brasas' ? 45 : t === 'folhas' ? 22 : 6) *
      I *
      (red ? 0.3 : 1) *
      Math.min(2, (W * H) / 600000 + 0.4)
  );
  while (CL_.ps.length < alvo) CL_.ps.push({ x: Math.random() * W, y: Math.random() * H, v: 0.6 + Math.random(), r: Math.random(), a: Math.random() * 6.28 });
  if (CL_.ps.length > alvo) CL_.ps.length = alvo;
  if (t === 'chuva' || t === 'tempestade') {
    x.strokeStyle = t === 'tempestade' ? 'rgba(200,215,255,.55)' : 'rgba(190,210,255,.45)';
    x.lineWidth = 1.2;
    x.beginPath();
    const sp = t === 'tempestade' ? 22 : 15,
      vx = t === 'tempestade' ? -5 : -2;
    CL_.ps.forEach(p => {
      x.moveTo(p.x, p.y);
      x.lineTo(p.x + vx * 1.4, p.y + sp * 1.1);
      p.y += sp * p.v;
      p.x += vx * p.v;
      if (p.y > H) {
        p.y = -20;
        p.x = Math.random() * (W + 60);
      }
      if (p.x < -30) p.x = W + 20;
    });
    x.stroke();
    if (t === 'tempestade') {
      if (CL_.fl > 0) {
        x.fillStyle = `rgba(255,255,255,${CL_.fl / 30})`;
        x.fillRect(0, 0, W, H);
        CL_.fl--;
      } else if (!red && Math.random() < 0.004 * I) CL_.fl = 12;
    }
  } else if (t === 'neve') {
    x.fillStyle = 'rgba(255,255,255,.85)';
    CL_.ps.forEach(p => {
      x.beginPath();
      x.arc(p.x, p.y, 1 + p.r * 2.4, 0, 6.28);
      x.fill();
      p.y += 0.6 + p.v * 0.9;
      p.a += 0.02;
      p.x += Math.sin(p.a) * 0.6;
      if (p.y > H + 5) {
        p.y = -5;
        p.x = Math.random() * W;
      }
    });
  } else if (t === 'neblina') {
    CL_.ps.forEach((p, k) => {
      const r = Math.max(W, H) * (0.25 + p.r * 0.25);
      const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(225,225,230,${0.1 * I})`);
      g.addColorStop(1, 'rgba(225,225,230,0)');
      x.fillStyle = g;
      x.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      p.x += (0.15 + p.v * 0.2) * (k % 2 ? 1 : -1);
      if (p.x < -r) p.x = W + r;
      if (p.x > W + r) p.x = -r;
    });
  } else if (t === 'brasas') {
    CL_.ps.forEach(p => {
      x.fillStyle = `rgba(255,${120 + Math.round(p.r * 90)},40,${0.5 + 0.5 * Math.sin(p.a)})`;
      x.beginPath();
      x.arc(p.x, p.y, 1 + p.r * 1.8, 0, 6.28);
      x.fill();
      p.y -= 0.5 + p.v * 0.8;
      p.a += 0.08;
      p.x += Math.sin(p.a * 0.5) * 0.5;
      if (p.y < -5) {
        p.y = H + 5;
        p.x = Math.random() * W;
      }
    });
  } else if (t === 'folhas') {
    CL_.ps.forEach(p => {
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.a);
      x.fillStyle = ['#c2410c', '#d97706', '#a16207', '#9a3412'][Math.floor(p.r * 4)];
      x.beginPath();
      x.ellipse(0, 0, 6, 3, 0, 0, 6.28);
      x.fill();
      x.restore();
      p.y += 0.7 + p.v * 0.7;
      p.x += 1.2 + Math.sin(p.a) * 0.8;
      p.a += 0.03;
      if (p.y > H + 10 || p.x > W + 10) {
        p.y = -10;
        p.x = Math.random() * W - 60;
      }
    });
  }
  CL_.raf = requestAnimationFrame(climaLoop);
}
function climaHTML() {
  const o = ambO('clima'),
    d = (o && o.dados) || { t: 'nenhum', i: 2 };
  return (
    `<div class="chips">${CLIMAS.map(([k, n]) => `<button class="chip${d.t === k ? ' on' : ''}" data-a="climaset" data-v="${k}">${n}</button>`).join('')}</div>
` +
    ` <label style="margin-top:10px">Intensidade</label>` +
    `<div class="seg" style="max-width:360px">${[1, 2, 3].map(n => `<button data-a="climai" data-v="${n}" class="${(+d.i || 2) === n ? 'on' : ''}">${['Leve', 'Média', 'Forte'][n - 1]}</button>`).join('')}</div>` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">Aparece por cima do mapa para toda a mesa.</p>`
  );
}
function ambModalHTML() {
  const tb = MP.ambTab || 'som';
  return (
    `<h3>🎭 Ambiente</h3><div class="seg" style="margin-bottom:12px">${[
      ['som', '🎵 Música'],
      ['rel', '🕰 Relógio'],
      ['clima', '🌦 Clima']
    ]
      .map(([k, n]) => `<button data-a="ambtab" data-v="${k}" class="${tb === k ? 'on' : ''}">${n}</button>`)
      .join(
        ''
      )}</div>${MO.off ? '<p class="mute">Rode o arquivo <b>supabase_mesa2.sql</b> no Supabase para usar o ambiente.</p>' : tb === 'som' ? somHTML() : tb === 'rel' ? relHTML() : climaHTML()}<div` +
    ` class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
/* tabelas aleatórias */
function tabModalHTML() {
  const L = Object.values(HB)
    .filter(h => h && !h.deleted && h.tipo === 'tab')
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  return (
    `<h3>📜 Tabelas aleatórias</h3>${
      L.length
        ? `<div style="display:grid;gap:6px;max-height:55vh;overflow:auto">${L.map(h => {
            const n = tabLinhas(h).length;
            return (
              `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px">` +
              `<span style="flex:1;min-width:0"><b>${esc(h.nome || 'Tabela')}</b> <span class="mute" style="font-size:12px">${n} resultado${n === 1 ? '' : 's'}</span>` +
              `</span><button class="btn sm pri" data-a="tabrola" data-id="${esc(h.id)}">🎲 Rolar</button></div>`
            );
          }).join('')}</div>`
        : '<p class="mute">Você ainda não tem tabelas.</p>'
    }
` +
    ` <p class="mute" style="font-size:12px;margin:8px 0 0">O resultado vai para a mesa (com 🤫 ligado, ${SES && SES.souMestre ? 'só você vê' : 'só você e o mestre veem'}).` +
    ` Crie e edite tabelas na Oficina, aba Tabelas.</p>` +
    `<div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn sm" data-a="tabnova">+ Nova tabela</button>` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* ---- névoa dinâmica: paredes, portas, luzes e visão ---- */
const dinCfg = () => {
  const o = SES && MO.m.get('din-' + SES.id);
  return (o && o.dados) || { on: false, amb: 'escuro' };
};
const muros = (a = MP.and || '') =>
  [...MO.m.values()].filter(
    o => o.tipo === 'muro' && ((o.dados && o.dados.and) || '') === a && o.dados && Array.isArray(o.dados.pts) && o.dados.pts.length > 1
  );
const luzes = (a = MP.and || '') => [...MO.m.values()].filter(o => o.tipo === 'luz' && o.dados && (o.dados.and || '') === a);
function dinSegs(a) {
  const S = [];
  muros(a).forEach(o => {
    const d = o.dados;
    if (d.porta && d.aberta) return;
    for (let i = 1; i < d.pts.length; i++) S.push([d.pts[i - 1][0], d.pts[i - 1][1], d.pts[i][0], d.pts[i][1]]);
  });
  const w = mpW(),
    h = mpH();
  S.push([0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]);
  return S;
}
function losPoly(ox, oy, S) {
  const ang = [];
  S.forEach(s => {
    [
      [s[0], s[1]],
      [s[2], s[3]]
    ].forEach(([x, y]) => {
      const a = Math.atan2(y - oy, x - ox);
      ang.push(a - 1e-4, a, a + 1e-4);
    });
  });
  ang.sort((a, b) => a - b);
  const P = [];
  for (const a of ang) {
    const dx = Math.cos(a),
      dy = Math.sin(a);
    let best = Infinity;
    for (const s of S) {
      const sx = s[2] - s[0],
        sy = s[3] - s[1],
        den = dx * sy - dy * sx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((s[0] - ox) * sy - (s[1] - oy) * sx) / den,
        u = ((s[0] - ox) * dy - (s[1] - oy) * dx) / den;
      if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < best) best = t;
    }
    if (best < Infinity) P.push([ox + dx * best, oy + dy * best]);
  }
  return P;
}
function dinPath(x, P, k) {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0] * k, p[1] * k) : x.moveTo(p[0] * k, p[1] * k)));
  x.closePath();
}
function dinVe(t) {
  const d = t.dados || {};
  if (d.ve !== undefined && d.ve !== '') return Math.max(0, +d.ve || 0);
  const i = mpInfo(t);
  if (i.f) {
    const T = trOf(i.f),
      tf = tfAtiva(i.f);
    return Math.max((T && +T.dv) || 0, (tf && +tf.dv) || 0);
  }
  if (i.mon) {
    const m = String(i.mon.sent || '').match(/vis[ãa]o no escuro\s*(\d+(?:[.,]\d+)?)/i);
    return m ? +m[1].replace(',', '.') : 0;
  }
  return 0;
}
function dinMeus() {
  if (!SES) return [];
  if (TV) return [...MP.toks.values()].filter(t => !!t.membro && andDe(t) === (MP.and || ''));
  const M = SES.souMestre;
  return [...MP.toks.values()].filter(t => andDe(t) === (MP.and || '') && (M ? MP.dinVerJog && !!t.membro : t.dono === SBuser.id || t.membro === SBuser.id));
}
function dinMask() {
  const w = mpW(),
    h = mpH(),
    k = Math.min(1, 2048 / Math.max(w, h)),
    W = Math.ceil(w * k),
    H = Math.ceil(h * k),
    cfg = dinCfg(),
    S = dinSegs(),
    c = mpCel(),
    mpc = c / (+mpG().m || 1.5);
  const M = document.createElement('canvas');
  M.width = W;
  M.height = H;
  const mx = M.getContext('2d');
  const T = document.createElement('canvas');
  T.width = W;
  T.height = H;
  const tx = T.getContext('2d');
  const Ls = luzes().map(o => ({ x: +o.dados.x, y: +o.dados.y, r: (+o.dados.r || 6) * mpc, r2: (+o.dados.r2 || 0) * mpc }));
  const LP = Ls.map(l => losPoly(l.x, l.y, S));
  dinMeus().forEach(t => {
    const P = losPoly(t.x, t.y, S);
    tx.globalCompositeOperation = 'source-over';
    tx.clearRect(0, 0, W, H);
    tx.fillStyle = '#000';
    if (cfg.amb === 'claro') {
      tx.fillRect(0, 0, W, H);
    } else {
      const ve = dinVe(t) * mpc,
        lz = Math.max(0, +(t.dados || {}).lz || 0) * mpc,
        R = Math.max(ve, lz, c * 0.6);
      tx.beginPath();
      tx.arc(t.x * k, t.y * k, R * k, 0, 6.2832);
      tx.fill();
      Ls.forEach((l, i) => {
        tx.save();
        dinPath(tx, LP[i], k);
        tx.clip();
        tx.beginPath();
        tx.arc(l.x * k, l.y * k, (l.r + l.r2) * k, 0, 6.2832);
        tx.fill();
        tx.restore();
      });
    }
    tx.globalCompositeOperation = 'destination-in';
    dinPath(tx, P, k);
    tx.fill();
    mx.drawImage(T, 0, 0);
  });
  return { M, k, W, H };
}
function dinRender() {
  const cv = $('#mapaDin');
  if (!cv) return;
  const cfg = dinCfg(),
    M = SES && SES.souMestre,
    w = mpW(),
    h = mpH();
  const on = !!cfg.on && !MO.off && (!M || MP.dinVerJog);
  if (!on) {
    cv.hidden = true;
    MP.dinVis = null;
    mpMurosRender();
    return;
  }
  const { M: mask, k, W, H } = dinMask();
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  cv.hidden = false;
  const x = cv.getContext('2d');
  const ek = SES.id + '|' + W + 'x' + H + '|' + (MP.meta && MP.meta.iv) + '|' + (MP.and || '');
  if (DIN.expK !== ek) {
    DIN.expK = ek;
    DIN.mem = DIN.mem || new Map();
    DIN.exp = DIN.mem.get(ek);
    if (!DIN.exp) {
      DIN.exp = document.createElement('canvas');
      DIN.exp.width = W;
      DIN.exp.height = H;
      if (DIN.mem.size > 5) DIN.mem.delete(DIN.mem.keys().next().value);
      DIN.mem.set(ek, DIN.exp);
    }
  }
  DIN.exp.getContext('2d').drawImage(mask, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, W, H);
  x.fillStyle = M ? 'rgba(10,8,14,.72)' : '#09080b';
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'destination-out';
  x.globalAlpha = 0.42;
  x.drawImage(DIN.exp, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(mask, 0, 0);
  x.globalCompositeOperation = 'source-over';
  MP.dinVis = { x: mask.getContext('2d'), k };
  mpMurosRender();
}
function dinVe_(px, py) {
  const V = MP.dinVis;
  if (!V) return true;
  try {
    return V.x.getImageData(Math.floor(px * V.k), Math.floor(py * V.k), 1, 1).data[3] > 40;
  } catch (e) {
    return true;
  }
}
function dinAgenda() {
  cancelAnimationFrame(DIN.raf);
  DIN.raf = requestAnimationFrame(() => {
    DIN.raf = 0;
    if (view === 'sessao' && sesAba === 'mapa') {
      const a = MP.dinVis;
      dinRender();
      if (!!a !== !!MP.dinVis || MP.dinVis) mpToksRender(true);
    }
  });
}
function mpMurosRender() {
  const s = $('#mapaMuros');
  if (!s) return;
  const M = SES && SES.souMestre,
    z = MP.vw.z || 1,
    w = mpW(),
    h = mpH();
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const edita = M && MP.murAb;
  let o = '';
  muros().forEach(m => {
    const d = m.dados,
      P = d.pts;
    if (!d.porta && !edita) return;
    const pts = P.map(p => p.join(',')).join(' ');
    if (d.porta) {
      const a = P[0],
        b = P[P.length - 1],
        mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      o += `<polyline points="${pts}" fill="none" stroke="${d.aberta ? '#22c55e' : '#3b82f6'}" stroke-width="${(edita ? 6 : 4) / z}" stroke-linecap="round"${d.aberta ? ` stroke-dasharray="${8 / z} ${6 / z}"` : ''} opacity="${edita ? 1 : 0.85}"/>`;
      if (M)
        o +=
          `<g class="porta" data-a="porta" data-v="${esc(m.id)}" style="pointer-events:auto;cursor:pointer"><circle cx="${mx}" cy="${my}" r="${13 / z}"` +
          ` fill="${d.aberta ? '#14532d' : '#1e3a8a'}" stroke="#fff" stroke-width="${2 / z}"/>` +
          `<text x="${mx}" y="${my + 5 / z}" font-size="${13 / z}" text-anchor="middle">${d.aberta ? '🔓' : '🚪'}</text>` +
          `</g>`;
    } else
      o +=
        `<polyline points="${pts}" fill="none" stroke="#f97316" stroke-width="${5 / z}" stroke-linecap="round" stroke-linejoin="round"/>` +
        P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${4 / z}" fill="#f97316"/>`).join('');
  });
  if (edita)
    luzes().forEach(l => {
      o +=
        `<circle cx="${l.dados.x}" cy="${l.dados.y}" r="${15 / z}" fill="#facc15" stroke="#000" stroke-width="${2 / z}"/>` +
        `<text x="${l.dados.x}" y="${+l.dados.y + 5 / z}" font-size="${14 / z}" text-anchor="middle">💡</text>`;
    });
  if (MP.wd) {
    const a = MP.wd.a,
      b = MP.wd.b;
    o +=
      `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${MP.murF === 'porta' ? '#3b82f6' : '#f97316'}" stroke-width="${5 / z}"` +
      ` stroke-dasharray="${8 / z} ${5 / z}" stroke-linecap="round"/>`;
  }
  s.innerHTML = o;
}
function snapP(w) {
  const c = mpCel(),
    g = mpG(),
    ox = +g.ox || 0,
    oy = +g.oy || 0,
    sx = Math.round((w.x - ox) / (c / 2)) * (c / 2) + ox,
    sy = Math.round((w.y - oy) / (c / 2)) * (c / 2) + oy;
  return Math.hypot(sx - w.x, sy - w.y) < c * 0.22 ? [Math.round(sx), Math.round(sy)] : [Math.round(w.x), Math.round(w.y)];
}
function murDown(w) {
  const f = MP.murF || 'parede';
  if (f === 'luz') {
    obGrava('luz', () =>
      moSalva({ id: 'lz' + uid(), tipo: 'luz', oculto: false, dados: { x: Math.round(w.x), y: Math.round(w.y), r: +MP.luzR || 6, r2: +MP.luzR2 || 6 } })
    );
    return;
  }
  if (f === 'apaga') {
    murApagaEm(w);
    return;
  }
  const p = snapP(w);
  MP.wd = { a: p, b: p };
}
function murUp() {
  const d = MP.wd;
  MP.wd = null;
  if (!d || Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) < 6) {
    mpMurosRender();
    return;
  }
  const f = MP.murF || 'parede';
  if (f === 'parede') {
    const c = mpCel(),
      last = MP.murLast && MO.m.get(MP.murLast);
    if (last && !last.dados.porta) {
      const P = last.dados.pts,
        e = P[P.length - 1];
      if (Math.hypot(e[0] - d.a[0], e[1] - d.a[1]) < c * 0.3) {
        obGrava('parede', () => moSalva({ ...last, dados: { ...last.dados, pts: [...P, d.b] } }));
        return;
      }
    }
    const id = 'mu' + uid();
    MP.murLast = id;
    obGrava('parede', () => moSalva({ id, tipo: 'muro', oculto: false, dados: { pts: [d.a, d.b] } }));
  } else obGrava('porta', () => moSalva({ id: 'po' + uid(), tipo: 'muro', oculto: false, dados: { pts: [d.a, d.b], porta: true, aberta: false } }));
}
function murApagaEm(w) {
  const z = MP.vw.z || 1,
    th = 14 / z;
  const L = luzes()
    .filter(l => Math.hypot(l.dados.x - w.x, l.dados.y - w.y) < th + 4)
    .map(o => o.id);
  if (L.length) {
    obGrava('luz apagada', () => moApaga(L));
    return;
  }
  let best = null,
    bd = th;
  muros().forEach(m => {
    const P = m.dados.pts;
    for (let i = 1; i < P.length; i++) {
      const dd = dSeg(w.x, w.y, P[i - 1], P[i]);
      if (dd < bd) {
        bd = dd;
        best = m;
      }
    }
  });
  if (best) obGrava(best.dados.porta ? 'porta apagada' : 'parede apagada', () => moApaga(best.id));
}
function mpMurBoxHTML() {
  const f = MP.murF || 'parede',
    cfg = dinCfg();
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">
 <label class="row" style="gap:8px;cursor:pointer;margin:0">` +
    `<input type="checkbox" data-a="dinon"${cfg.on ? ' checked' : ''} style="width:20px;min-height:20px"> <b>Visão dinâmica</b>` +
    (`</label>
 <div class="seg" style="width:auto">${[
   ['escuro', '🌑 Escuro'],
   ['claro', '☀ Claro']
 ]
   .map(([k, n]) => `<button data-a="dinamb" data-v="${k}" class="${(cfg.amb || 'escuro') === k ? 'on' : ''}">${n}</button>`)
   .join('')}</div>
` +
      ` <div class="seg" style="width:auto">${[
        ['parede', '🧱 Parede'],
        ['porta', '🚪 Porta'],
        ['luz', '💡 Luz'],
        ['apaga', '🧽 Apagar']
      ]
        .map(([k, n]) => `<button data-a="murf" data-v="${k}" class="${f === k ? 'on' : ''}">${n}</button>`)
        .join('')}</div>
` +
      ` ${f === 'luz' ? `<span class="row" style="gap:6px;align-items:center;font-size:13px">Luz forte <input type="number" min="0" step="1.5" value="${esc(MP.luzR || 6)}"` + ` data-luz="r" style="width:64px;min-height:34px"> m + penumbra <input type="number" min="0" step="1.5" value="${esc(MP.luzR2 || 6)}"` + ` data-luz="r2" style="width:64px;min-height:34px"> m</span>` : ''}
` +
      ` <label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">`) +
    (`<input type="checkbox" data-a="dinver"${MP.dinVerJog ? ' checked' : ''} style="width:18px;min-height:18px"> Ver como os jogadores</label>
` +
      ` <span style="flex:1">`) +
    `</span><button class="btn sm ghost" data-a="obvolta"${obLe().length ? '' : ' disabled'} title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    `<button class="btn sm ghost" data-a="murlimpa">Apagar tudo</button><button class="btn sm pri" data-a="mpmur">Pronto</button>` +
    (`</div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Arraste para traçar paredes (começar no fim da última continua a mesma` +
      ` parede; encaixa nos cantos da grade). Portas: arraste o vão; depois toque no ícone 🚪 para abrir ou fechar. Luzes: toque onde fica` +
      ` a tocha/lareira. Com a visão ligada, cada jogador só vê o que os tokens dele enxergam (luz, visão no escuro e paredes); no Claro, só` +
      ` as paredes bloqueiam. Lugares já vistos ficam na penumbra.${MO.off ? ' <b>Rode o supabase_mesa2.sql no Supabase.</b>' : ''}</p>`) +
    `</div>`
  );
}

/* ---- alvos, acerto automático, aplicar dano, salvaguardas e concentração ---- */
MP.alvos = MP.alvos || new Set();
MP.alvosOut = MP.alvosOut || {};
const DFK = () => 'forja.dfeito.' + (SES ? SES.id : '');
function dFeito() {
  try {
    return new Set(JSON.parse(localStorage.getItem(DFK()) || '[]'));
  } catch (e) {
    return new Set();
  }
}
function dFeitoAdd(id) {
  const s = dFeito();
  s.add(id);
  try {
    localStorage.setItem(DFK(), JSON.stringify([...s].slice(-300)));
  } catch (e) {}
}
function alvoNomes() {
  return [...MP.alvos]
    .map(id => MP.toks.get(id))
    .filter(Boolean)
    .map(t => mpInfo(t).nome);
}
function alvoSet(ids) {
  MP.alvos = new Set(ids.filter(id => MP.toks.has(id)));
  mpSend('alvo', { u: SBuser.id, n: sesNick(), ids: [...MP.alvos] });
  mpToksRender();
  renderSessaoBar();
}
function alvoTem(t) {
  if (MP.alvos.has(t.id)) return 2;
  return Object.values(MP.alvosOut).some(x => x && (x.ids || []).includes(t.id)) ? 1 : 0;
}
const igPoe = (tipo, ig) => (!tipo || !ig ? tipo : !/;/.test(tipo) ? tipo + ';!' + ig : tipo + (/!/.test(tipo) ? ',' : '!') + ig);
const tpDano = o => {
  const t = (o && o.tipo) || '';
  return o && (o.mg || o.ig) ? tipoFl(t, (o.mg ? 'ms' : '') + (o.ig || '')) : t;
};
/* o que esta ficha ignora: talentos, características, itens em uso e a arma usada */
const defLista = (tx, tp, n) =>
  String(tx || '')
    .split(/[;.]/)
    .filter(x => x.trim() && !/empunhad/i.test(x))
    .map(x => ({ tp, t: tiposDe(x), nm: /n[ãa]o[- ]m[áa]gic/i.test(x), n, on: true }))
    .filter(x => x.t.length);
function defDe(t) {
  const i = mpInfo(t),
    d = (t && t.dados) || {},
    L = t && t.x != null ? auraDef(t) : [];
  if (i.f) L.push(...defFicha(i.f).filter(x => x.on));
  else if (i.mon) ['res', 'imu', 'vul'].forEach(k => L.push(...defLista(i.mon[k], k, '')));
  ['res', 'imu', 'vul'].forEach(k => L.push(...defLista(d[k], k, '')));
  efsDe(t).forEach(e => {
    ['res', 'imu', 'vul'].forEach(k => {
      if (e[k]) L.push({ tp: k, t: tiposDe(e[k]), n: e.n, on: true });
    });
  });
  if (i.cond.includes('petrificado')) {
    L.push({ tp: 'res', t: DTIPOS, n: 'Petrificado', on: true });
    if (regraDe(t) === '2014') L.push({ tp: 'imu', t: ['veneno'], n: 'Petrificado', on: true });
  }
  return L;
}
/* dano depois das defesas: {v, txt, m}. Cada tipo é calculado em separado; resistência e vulnerabilidade não acumulam com elas mesmas */
function danoCalc(L, tipo, v) {
  const q = tipoLe(tipo),
    S = q.p.reduce((a, x) => a + x[1], 0) || 1,
    tx = [];
  let falta = v,
    out = 0;
  const bate = (x, n) => x.t.includes(n) && !(x.nm && q.m) && !(x.sp && !q.s);
  q.p.forEach(([n, p], i) => {
    const a = i === q.p.length - 1 ? falta : Math.min(falta, Math.round((v * p) / S));
    falta -= a;
    const g = k => L.find(x => x.tp === k && bate(x, n)),
      de = x => (x && x.n ? ' (' + x.n + ')' : ''),
      im = g('imu'),
      re0 = g('res'),
      ig = q.ig.includes('*') || q.ig.includes(n),
      re = ig ? null : re0,
      vu = g('vul');
    if (ig && re0 && !im) tx.push((q.p.length > 1 ? n + ': ' : '') + 'ignora resistência');
    let r = a;
    if (im) {
      r = 0;
      tx.push((q.p.length > 1 ? n + ': ' : '') + 'imune' + de(im));
    } else {
      if (re) {
        r = Math.floor(r / 2);
        tx.push((q.p.length > 1 ? n + ': ' : '') + 'resistência' + de(re));
      }
      if (vu) {
        r *= 2;
        tx.push((q.p.length > 1 ? n + ': ' : '') + 'vulnerável' + de(vu));
      }
    }
    out += r;
  });
  return { v: out, txt: tx.join(' · '), mudou: out !== v || tx.length > 0 };
}
/* Mestre em Armadura Pesada: só dano físico, vestindo armadura pesada */
function defPainel(f) {
  const L = defFicha(f),
    on = L.filter(x => x.on && x.t.length),
    ro = RO && f.id === RO_ID,
    res = k => [...new Set(on.filter(x => x.tp === k).map(x => defTp(x) + (x.nm ? ' não mágico' : '') + (x.sp ? ' de magias' : '')))].join(', ');
  const resumo = ['res', 'imu', 'vul']
    .filter(res)
    .map(k => DEF_N[k] + ': ' + res(k))
    .join(' · ');
  return (
    `<details class="pvmax defd"${window._defOpen ? ' open' : ''}><summary>🛡 Defesas contra dano ${resumo ? `<span style="color:var(--gold)">· ${esc(resumo)}</span>` : '<span class="mute">(nenhuma)</span>'}${ignAdep(f) > (f.ignE || []).length ? ' <span style="color:var(--acc)">· ⚠ escolha o tipo do Adepto Elemental</span>' : ''}</summary>` +
    (`<p class="mute" style="font-size:13px;margin:6px 0">O dano recebido na mesa já entra com estes cortes. As que dependem de ação, forma` +
      ` ou duração começam desligadas: ligue quando valerem.</p>`) +
    `<div style="display:grid;gap:8px">${L.map(x => `<div class="defl"><button class="chip${x.on ? ' on' : ''}" data-a="defliga" data-v="${esc(x.k)}" aria-pressed="${x.on}"${ro || (x.fur !== undefined && false) ? ' disabled' : ''}>${x.on ? '✓ ' : ''}${DEF_N[x.tp]}${x.t.length ? ': ' + esc(defTp(x)) : ''}${x.nm ? ' (não mágico)' : ''}${x.sp ? ' (só de magias)' : ''}</button>` + ` <small class="mute">${esc(x.n)}${x.fur !== undefined ? ' · junto com o bônus de Fúria' : x.sit && !x.on ? ' · ligue quando valer' : ''}</small>${x.man && !ro ? `<button class="x" data-a="defapaga" data-v="${esc(x.man)}" aria-label="Apagar ${esc(x.n)}">×</button>` : ''}${(x.esc || ((f.defE || {})[x.k] && f.defE[x.k].t)) && !ro ? `<div class="chips" style="margin-top:4px">${x.t.length ? '' : '<span style="color:var(--acc);font-size:13px">⚠ escolha o tipo:</span>'}${(x.op || DTIPOS).map(n => `<button class="chip${x.t.includes(n) ? ' on' : ''}" data-a="deftipo" data-v="${esc(x.k)}" data-k="${n}" data-n="${x.esc ? x.n2 || 1 : 1}"` + ` style="min-height:28px;font-size:12px">${n}</button>`).join('')}</div>` : ''}</div>`).join('') || '<p class="mute" style="margin:0;font-size:13px">Nada encontrado nas características, ' + 'espécie, talentos e itens em uso.</p>'}</div>${(() => {
      const t = !ro && tokDaFicha(),
        A_ = t ? auraDef(t) : [];
      return A_.length
        ? `<p style="margin:8px 0 0;font-size:14px">✨ <b>De auras por perto:</b> ${A_.map(x => esc(DEF_N[x.tp].toLowerCase() + ' a ' + defTp(x) + (x.sp ? ' (só de magias)' : '') + ' · ' + x.n)).join('; ')}</p>`
        : '';
    })()}${ignPainel(f, ro)}${ro ? '' : '<button class="btn sm" data-a="defnova2" style="margin-top:8px">+ Defesa</button>'}</details>`
  );
}
function ignPainel(f, ro) {
  const n = ignAdep(f),
    S = (f.ignE || []).slice(0, n),
    o = tipoLe('x;' + ignDe(f)).ig.filter(x => x[0] !== '^');
  return `${n ? `<div style="margin-top:10px"><b>🔥 Adepto Elemental</b><p class="mute" style="font-size:13px;margin:2px 0 6px">${S.length ? 'Suas magias ignoram resistência a este tipo, e 1 no dado vale 2.' : '<span style="color:var(--acc)">⚠ Escolha o tipo' + (n > 1 ? ' (' + n + ')' : '') + ' para o talento funcionar.</span>'}</p>` + `<div class="chips">${IGN_EL.map(t => `<button class="chip${S.includes(t) ? ' on' : ''}" data-a="ignel" data-v="${t}" aria-pressed="${S.includes(t)}"${ro ? ' disabled' : ''}>${t}</button>`).join('')}</div>` + `</div>` : ''}${o.length ? `<p style="margin:8px 0 0;font-size:14px">🗡 <b>Seu dano ignora resistência a:</b> ${esc(o.includes('*') ? 'todo dano' : o.join(', '))}</p>` : ''}`;
}
let DFN = null;
function defNovaHTML() {
  const d = DFN;
  return (
    `<h3>🛡 ${d.tok ? 'Defesas de ' + esc(mpInfo(MP.toks.get(d.tok)).nome) : 'Nova defesa'}</h3>${d.tok ? '' : `<label for="dn-n">De onde vem</label><input id="dn-n" maxlength="60" value="${esc(d.n)}" placeholder="Ex.: Bênção do templo">`}${(d.tok
      ? ['res', 'imu', 'vul']
      : ['x']
    )
      .map(
        k =>
          `${
            d.tok
              ? `<label style="margin-top:10px">${DEF_N[k]}</label>`
              : `<div class="seg" style="margin:10px 0 6px">${Object.keys(DEF_N)
                  .map(q => `<button data-a="dntp" data-v="${q}" class="${d.tp === q ? 'on' : ''}">${DEF_N[q]}</button>`)
                  .join('')}</div>`
          }<div` +
          ` class="chips">${[...DTIPOS, 'todos']
            .map(n => {
              const L = d.tok ? d[k] : d.t,
                on = n === 'todos' ? L.length === DTIPOS.length : L.includes(n);
              return `<button class="chip${on ? ' on' : ''}" data-a="dnt" data-k="${k}" data-v="${n}">${n}</button>`;
            })
            .join('')}</div>`
      )
      .join('')}<div` +
    ` class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="dnok">Salvar</button>` +
    `</div>`
  );
}
const defGuarda = () => {
  if (DFN && $('#dn-n')) DFN.n = $('#dn-n').value;
};
/* magias com tipo à escolha: pergunta antes de gastar; as aleatórias sorteiam */
function mpFloat(tid, txt, cor) {
  const t = MP.toks.get(tid),
    fx = $('#mapaFx');
  if (!t || !fx) return;
  const el = document.createElement('div');
  el.className = 'flt';
  el.style.cssText = `left:${t.x}px;top:${t.y - (+t.tam || 1) * mpCel() * 0.55}px;color:${cor};font-size:${Math.max(16, mpCel() * 0.42)}px`;
  el.textContent = txt;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}
function concTesta(t, dano) {
  const d = t.dados || {};
  if (!(d.cond || []).includes('concentrando') || dano <= 0) return null;
  const dc = Math.min(regraDe(t) === '2014' ? 999 : 30, Math.max(10, Math.floor(dano / 2)));
  const mon = d.mon ? { ...MON0(), ...d.mon, at: { ...MON0().at, ...(d.mon.at || {}) } } : null,
    V = vanTeste(t, 'sv', 'con'),
    mod = (mon ? monSv(mon, 'con') : 0) + V.pen + ddRola(V.dd).v,
    vm = vanM(V),
    n1 = rnd(20),
    n2 = vm ? rnd(20) : n1,
    n = vm > 0 ? Math.max(n1, n2) : Math.min(n1, n2),
    tot = n + mod,
    ok = tot >= dc;
  return { dc, tot, ok, txt: `Concentração CD ${dc}: d20[${n}] ${sg(mod)} = ${tot} → ${ok ? 'manteve' : 'perdeu'}` };
}
