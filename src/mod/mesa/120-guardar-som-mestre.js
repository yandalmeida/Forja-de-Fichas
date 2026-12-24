/* ---- guardar um som do mestre ---- */
const SOM_MAX = 500000;
let somNovo = null;
function somWav(b, ini, dur) {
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
const paraBase64 = ab => {
  const a = new Uint8Array(ab);
  let s = '';
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192));
  return btoa(s);
};
const SOM_MIME = {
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
async function somArquivo(f) {
  somNovo.b = null;
  somNovo.ab = null;
  somNovo.err = '';
  if (!f) return;
  if (f.size > 25000000) {
    somNovo.err = 'Arquivo grande demais. Use um de até 25 MB; só um trecho curto é guardado.';
    return;
  }
  try {
    const ab = await f.arrayBuffer(),
      ex = (f.name.split('.').pop() || '').toLowerCase();
    somNovo.mime = SOM_MIME[ex] || (/^audio\/[a-z0-9.+-]+$/.test(f.type) ? f.type : 'audio/mpeg');
    somNovo.ab = ab;
    somNovo.b = await somDecodifica(ab.slice(0));
    somNovo.ini = 0;
    somNovo.dur = Math.min(somNovo.b.duration, f.size <= SOM_MAX ? somNovo.b.duration : 10);
    if (!somNovo.nome)
      somNovo.nome = f.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .slice(0, 40);
  } catch (e) {
    somNovo.ab = null;
    somNovo.err = 'Este aparelho não conseguiu ler o arquivo. Tente MP3, OGG ou WAV.';
  }
}
const somInteiro = () => somNovo.ab && somNovo.ab.byteLength <= SOM_MAX && somNovo.ini < 0.01 && somNovo.dur >= somNovo.b.duration - 0.05,
  sonsDaMesa = x => String(Math.round(x * 10) / 10).replace('.', ',');
function somNovoHTML() {
  const N = somNovo,
    e = N.id,
    gs = [...new Set([...(SONS.L || []).map(x => x.grupo).filter(Boolean), ...GRUPOS_DE_SOM.slice(0, 5)])];
  return (
    `<h3>${e ? 'Editar som' : 'Adicionar som'}</h3>\n ` +
    (e
      ? ''
      : `<label for="sx-f">Arquivo de áudio</label>` +
        `<label class="btn" style="cursor:pointer;justify-content:center">${N.b ? 'Trocar arquivo' : 'Escolher arquivo'}` +
        `<input type="file" id="sx-f" accept="audio/*,.mp3,.ogg,.wav,.m4a,.opus,.flac" hidden></label>` +
        (N.b
          ? `<p class="mute" style="margin:0;font-size:14px">${sonsDaMesa(N.b.duration)} s no total. ` +
            (somInteiro() ? 'Será guardado inteiro.' : 'Será guardado o trecho abaixo, de até 10 s.') +
            `</p><div class="mini"><div><label for="sx-i">Começa em (s)</label>` +
            `<input id="sx-i" type="number" inputmode="decimal" min="0" max="${Math.max(0, N.b.duration - 0.1).toFixed(1)}"` +
            ` step="0.1" value="${(+N.ini).toFixed(1)}"></div><div><label for="sx-d">Duração (s)</label>` +
            `<input id="sx-d" type="number" inputmode="decimal" min="0.1" step="0.1" value="${(+N.dur).toFixed(1)}"></div></div>`
          : `<label for="sx-u">Ou um link direto</label>` +
            `<input id="sx-u" value="${esc(N.url || '')}" placeholder="https://… .mp3 ou .ogg" inputmode="url">`)) +
    `\n <div class="mini"><div><label for="sx-n">Nome</label>` +
    `<input id="sx-n" maxlength="40" value="${esc(N.nome || '')}" placeholder="Ex.: Grito do lich"></div>` +
    `<div><label for="sx-g">Grupo</label>` +
    `<input id="sx-g" maxlength="30" value="${esc(N.grupo || '')}" list="sx-gl" placeholder="Ex.: Campanha">` +
    `<datalist id="sx-gl">${gs.map(g => `<option value="${esc(g)}">`).join('')}</datalist></div></div>\n ` +
    `<label for="sx-v">Volume do som</label><input id="sx-v" type="range" min="10" max="100" value="${N.vol}">` +
    (N.err ? `<p style="color:var(--acc);margin:0" role="alert">${esc(N.err)}</p>` : '') +
    `\n <div class="row" style="justify-content:space-between;gap:8px">` +
    (e
      ? '<button class="btn ghost" data-a="sfxapaga" style="color:var(--acc)">Apagar</button>'
      : `<button class="btn ghost" data-a="sfxprova"${N.b ? '' : ' disabled'}>▶ Ouvir</button>`) +
    `<span class="row" style="gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="sfxsalva">Guardar</button></span></div>`
  );
}
function leFormularioDeSom() {
  const v = i => {
      const e = $(i);
      return e ? e.value : undefined;
    },
    n = x => parseFloat(String(x).replace(',', '.'));
  if (v('#sx-n') !== undefined) {
    somNovo.nome = v('#sx-n').trim();
    somNovo.grupo = v('#sx-g').trim();
    somNovo.vol = +v('#sx-v');
  }
  if (v('#sx-u') !== undefined) somNovo.url = v('#sx-u').trim();
  if (somNovo.b && v('#sx-i') !== undefined) {
    const D = somNovo.b.duration,
      i = n(v('#sx-i')),
      d = n(v('#sx-d'));
    somNovo.ini = Math.max(0, Math.min(D - 0.05, isFinite(i) ? i : 0));
    somNovo.dur = Math.max(0.05, Math.min(D - somNovo.ini, isFinite(d) ? d : 10));
    if (!somInteiro()) somNovo.dur = Math.min(10, somNovo.dur);
  }
}
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (!somNovo || !alvoDoClique) return;
  if (alvoDoClique.id === 'sx-f') {
    leFormularioDeSom();
    const f = alvoDoClique.files[0],
      N = somNovo;
    await somArquivo(f);
    if (somNovo === N && $('#sx-n')) abreJanela(somNovoHTML());
  } else if (alvoDoClique.id === 'sx-i' || alvoDoClique.id === 'sx-d') {
    leFormularioDeSom();
    abreJanela(somNovoHTML());
  }
});
document.addEventListener('input', e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id === 'sfx-q') {
    SONS.q = alvoDoClique.value;
    desenhaSons();
  } else if (alvoDoClique.id === 'sfx-v') {
    SONS.vol = +alvoDoClique.value;
    somGrava('sfxVol', SONS.vol);
    sfxVolAplica();
  }
});

/* ---- ambiente: música, relógio, clima ---- */
const objetoDeAmbiente = k => SESSAO && OBJETOS_DA_MESA.m.get(k + '-' + SESSAO.id);
/* música */
const MUSICA = {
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
function idDoYoutube(u) {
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
      const elemento = document.createElement('script');
      elemento.id = 'ytapi';
      elemento.src = 'https://www.youtube.com/iframe_api';
      elemento.onerror = () => no(new Error('YouTube bloqueado'));
      document.head.appendChild(elemento);
    }
    setTimeout(() => no(new Error('YouTube não carregou')), 12000);
  });
}
function somPara() {
  try {
    if (MUSICA.a) {
      MUSICA.a.pause();
      MUSICA.a.removeAttribute('src');
    }
  } catch (e) {}
  MUSICA.a = null;
  try {
    if (MUSICA.yt && MUSICA.yt.stopVideo) MUSICA.yt.stopVideo();
  } catch (e) {}
}
function somVolumeAplica() {
  const v = MUSICA.mudo ? 0 : MUSICA.vol;
  try {
    if (MUSICA.a) MUSICA.a.volume = v / 100;
  } catch (e) {}
  try {
    if (MUSICA.yt && MUSICA.yt.setVolume) MUSICA.yt.setVolume(v);
  } catch (e) {}
}
async function somAplica() {
  tocaContinuos();
  const o = objetoDeAmbiente('som'),
    dados = o && o.dados,
    tr = dados && dados.play && (dados.lista || [])[+dados.i || 0],
    key = tr ? tr.src + '|' + dados.t0 + '|' + (+dados.pos || 0) + '|' + (dados.loop ? 1 : 0) : null;
  if (key === MUSICA.cur) return;
  const muda = !!MUSICA.cur !== !!key;
  MUSICA.cur = key;
  somPara();
  if (muda && view === 'sessao' && abaDaSessao === 'mapa') desenhaBarraDaMesa();
  if (!key || !MUSICA.ok) return;
  const pos = (+dados.pos || 0) + Math.max(0, (Date.now() - (+dados.t0 || Date.now())) / 1000);
  MUSICA.loop = !!dados.loop;
  const id = idDoYoutube(tr.src);
  if (id) {
    await tocaNoYoutube(id, key, pos);
    return;
  }
  tocaArquivo(tr.src, !!dados.loop, pos);
}
async function tocaNoYoutube(id, key, pos) {
  try {
    await ytApi();
    if (MUSICA.cur !== key) return;
    let box = $('#ytBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ytBox';
      box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:fixed;left:-10000px;top:0;width:240px;height:140px;pointer-events:none';
      box.innerHTML = '<div id="ytP"></div>';
      document.body.appendChild(box);
    }
    if (!MUSICA.yt)
      MUSICA.yt = new YT.Player('ytP', {
        height: 140,
        width: 240,
        videoId: id,
        playerVars: { autoplay: 1, start: Math.floor(pos), controls: 0, playsinline: 1 },
        events: {
          onReady: e => {
            somVolumeAplica();
            try {
              e.target.seekTo(pos, true);
              e.target.playVideo();
            } catch (_) {}
          },
          onStateChange: e => {
            if (e.data === 0 && MUSICA.loop) {
              e.target.seekTo(0, true);
              e.target.playVideo();
            }
          }
        }
      });
    else {
      MUSICA.yt.loadVideoById({ videoId: id, startSeconds: pos });
      somVolumeAplica();
    }
  } catch (e) {
    avisaNaMesa('Não foi possível tocar o vídeo do YouTube aqui (' + e.message + ').');
  }
}
function tocaArquivo(endereco, repete, pos) {
  const a = new Audio();
  MUSICA.a = a;
  a.src = endereco;
  a.loop = repete;
  a.preload = 'auto';
  somVolumeAplica();
  a.addEventListener(
    'loadedmetadata',
    () => {
      try {
        a.currentTime = a.duration && isFinite(a.duration) ? (repete ? pos % a.duration : Math.min(pos, a.duration)) : pos;
      } catch (e) {}
    },
    { once: true }
  );
  a.play().catch(() => {
    if (MUSICA.a === a) {
      MUSICA.ok = false;
      MUSICA.cur = null;
      desenhaBarraDaMesa();
    }
  });
  a.onerror = () => {
    if (MUSICA.a === a) avisaNaMesa('Não foi possível tocar essa música. Use um link direto de MP3/OGG ou do YouTube.');
  };
}
function somHTML() {
  const o = objetoDeAmbiente('som'),
    dados = (o && o.dados) || { lista: [] },
    souMestre = SESSAO.souMestre,
    L = dados.lista || [];
  return (
    (souMestre
      ? `<div class="expr"><input id="som-n" maxlength="60" placeholder="Nome (ex.: Taverna)">` +
        `<input id="som-u" placeholder="Link do YouTube ou de um MP3/OGG">` +
        `<button class="btn sm" data-a="somadd">+</button></div>` +
        `<p class="mute" style="font-size:12px;margin:4px 0 8px">Funciona com link do YouTube ou link direto de um arquivo de` +
        ` áudio (MP3/OGG).</p>`
      : '') +
    `\n <div style="display:grid;gap:6px">` +
    (L.map(
      (t, i) =>
        `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px` +
        (dados.play && +dados.i === i ? ';border-color:var(--gold)' : '') +
        `">` +
        `<span style="flex:1;min-width:0;overflow-wrap:anywhere">${dados.play && +dados.i === i ? '🔊 ' : ''}` +
        `<b>${esc(t.n || 'Faixa')}</b> ` +
        `<span class="mute" style="font-size:12px">${idDoYoutube(t.src) ? 'YouTube' : 'áudio'}</span></span>` +
        (souMestre
          ? `<button class="btn sm${dados.play && +dados.i === i ? '' : ' pri'}" data-a="somplay" data-v="${i}" title="` +
            (dados.play && +dados.i === i ? 'Recomeçar' : 'Tocar para todos') +
            `">${dados.play && +dados.i === i ? '↺' : '▶'}</button>` +
            `<button class="x" data-a="somrm" data-v="${i}" aria-label="Tirar faixa">×</button>`
          : '') +
        `</div>`
    ).join('') || '<p class="mute" style="margin:0">Nenhuma faixa ainda.</p>') +
    `</div>\n ` +
    (souMestre
      ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">` +
        `<button class="btn sm" data-a="somstop"${dados.play ? '' : ' disabled'}>⏹ Parar para todos</button>` +
        `<label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">` +
        `<input type="checkbox" data-a="somloop"${dados.loop ? ' checked' : ''}` +
        ` style="width:18px;min-height:18px"> Repetir</label></div>`
      : '') +
    `\n <label style="margin-top:12px" for="som-v">Seu volume (só no seu aparelho)</label>` +
    `<div class="row" style="gap:8px;align-items:center">` +
    `<input id="som-v" type="range" min="0" max="100" value="${MUSICA.vol}" style="flex:1">` +
    `<button class="btn sm" data-a="sommudo">${MUSICA.mudo ? '🔇 Mudo' : '🔊'}</button></div>\n ` +
    `<label style="margin-top:12px" for="sfx-v">Volume dos efeitos sonoros</label>` +
    `<input id="sfx-v" type="range" min="0" max="100" value="${SONS.vol}" style="width:100%">` +
    (souMestre ? '<button class="btn sm" data-a="sfxdomodal" style="margin-top:10px">🔊 Abrir efeitos sonoros</button>' : '') +
    `\n ` +
    (!MUSICA.ok && dados.play ? '<button class="btn pri" data-a="somok" style="width:100%;margin-top:10px">🔊 Ouvir a música da mesa</button>' : '')
  );
}
/* relógio */
const MESES_PADRAO = 'Janeiro, Fevereiro, Março, Abril, Maio, Junho, Julho, Agosto, Setembro, Outubro, Novembro, Dezembro';
function textoDoRelogio(d) {
  d = d || {};
  const min = Math.max(0, +d.min || 0),
    dia = Math.floor(min / 1440),
    hm = min % 1440,
    h = Math.floor(hm / 60),
    mi = hm % 60,
    ms = String(d.meses || MESES_PADRAO)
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
function atualizaCalendario() {
  descansoDoGrupoConfere();
  const elemento = $('#relChip'),
    r = objetoDeAmbiente('rel');
  if (elemento && r) elemento.textContent = textoDoRelogio(r.dados);
  else if (!!elemento !== !!r && view === 'sessao' && abaDaSessao === 'mapa') desenhaBarraDaMesa();
}
function calendarioHTML() {
  const r = objetoDeAmbiente('rel'),
    dados = (r && r.dados) || { min: 8 * 60, meses: MESES_PADRAO, dm: 30, ano: 1 };
  return (
    `<p style="font-size:20px;margin:0 0 10px;font-weight:800">${esc(textoDoRelogio(dados))}</p>\n ` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">` +
    [
      [-60, '−1 h'],
      [10, '+10 min'],
      [60, '+1 h'],
      [480, '+8 h (descanso longo)'],
      [1440, '+1 dia']
    ]
      .map(([v, n]) => `<button class="btn sm" data-a="relmais" data-v="${v}">${n}</button>`)
      .join('') +
    `</div>\n <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${botoesDeDescansoDoGrupo()}</div>\n ` +
    `<div class="mini" style="margin-top:10px"><div><label for="rel-h">Hora (HH:MM)</label>` +
    `<input id="rel-h" value="${String(Math.floor((dados.min % 1440) / 60)).padStart(2, '0')}` +
    `:${String(dados.min % 60).padStart(2, '0')}"></div><div><label for="rel-d">Dia nº (desde o início)</label>` +
    `<input id="rel-d" type="number" min="1" value="${Math.floor(dados.min / 1440) + 1}"></div>` +
    `<div><label for="rel-a">Ano inicial</label><input id="rel-a" type="number" value="${esc(dados.ano ?? 1)}"></div>` +
    `<div><label for="rel-dm">Dias por mês</label>` +
    `<input id="rel-dm" type="number" min="1" value="${esc(dados.dm || 30)}"></div></div>\n ` +
    `<label for="rel-m" style="margin-top:8px">Meses (separados por vírgula)</label>` +
    `<input id="rel-m" value="${esc(dados.meses || MESES_PADRAO)}">\n ` +
    `<div class="row" style="gap:8px;justify-content:space-between;margin-top:10px">` +
    (r ? '<button class="btn sm ghost" data-a="relrm" style="color:var(--acc)">Esconder o relógio</button>' : '<span></span>') +
    `<button class="btn sm pri" data-a="relsalva">Salvar</button></div>` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">A hora aparece na barra do mapa para toda a mesa.</p>`
  );
}
function gravaCalendario(min, extra) {
  const r = objetoDeAmbiente('rel'),
    d = { ...((r && r.dados) || { meses: MESES_PADRAO, dm: 30, ano: 1 }), min: Math.max(0, min), ...(extra || {}) };
  return gravaObjeto({ id: 'rel-' + SESSAO.id, tipo: 'rel', dados: d });
}
/* Descanso do grupo: o mestre adianta o relógio (1 h ou 8 h) e deixa um pedido no próprio relógio (dados.desc);
   cada jogador vê o pedido uma vez e escolhe aplicar o descanso na ficha (descansoDoGrupoConfere, a cada atualização) */
/* o descanso do grupo segue as regras do sistema da mesa: no Cyberpunk não há descanso curto ou longo, e sim dias de descanso
   (cura PV igual à TCO por dia, cpsDescanso em cpr-abas/025); no D&D e no SW5e, curto e longo */
function botoesDeDescansoDoGrupo() {
  if (mesaEhCyberpunk(SESSAO)) return '<button class="btn sm" data-a="grupodesc" data-v="dia">🌙 Um dia de descanso do grupo</button>';
  return (
    `<button class="btn sm" data-a="grupodesc" data-v="curto">🌙 Descanso curto do grupo</button>` +
    `<button class="btn sm" data-a="grupodesc" data-v="longo">🌙 Descanso longo do grupo</button>`
  );
}
const NOME_DO_DESCANSO = { curto: 'curto', longo: 'longo', dia: 'de um dia' };
const MINUTOS_DO_DESCANSO = { curto: 60, longo: 480, dia: 1440 };
function descansoDoGrupo(tipo) {
  const r = objetoDeAmbiente('rel');
  const minutos = MINUTOS_DO_DESCANSO[tipo] || 60;
  gravaCalendario(((r && +r.dados.min) || 480) + minutos, { desc: { t: tipo, id: uid(), ts: Date.now() } }).then(() => abreJanela(ambienteJanelaHTML()));
  efeitosPassamTempo(minutos);
  avisaNaMesa('🌙 Descanso ' + NOME_DO_DESCANSO[tipo] + ' do grupo pedido: cada jogador confirma na própria ficha.');
}
function descansoDoGrupoConfere() {
  const r = objetoDeAmbiente('rel');
  const pedido = r && r.dados && r.dados.desc;
  if (!pedido || !SESSAO || SESSAO.souMestre || Date.now() - (+pedido.ts || 0) > 30 * 60 * 1000) return;
  const chave = 'forja.desc.' + SESSAO.id;
  let visto = '';
  try {
    visto = localStorage.getItem(chave) || '';
  } catch (e) {}
  if (visto === pedido.id || !minhaFicha()) return;
  try {
    localStorage.setItem(chave, pedido.id);
  } catch (e) {}
  const tipo = NOME_DO_DESCANSO[pedido.t] ? pedido.t : 'curto';
  /* descanso de outro sistema (uma mesa antiga, por exemplo) não vale para esta ficha */
  if ((tipo === 'dia') !== ehCpr(minhaFicha())) return;
  abreJanela(
    `<h3>🌙 Descanso ${NOME_DO_DESCANSO[tipo]}</h3>` +
      `<p>O mestre encerrou um descanso ${NOME_DO_DESCANSO[tipo]} do grupo. Aplicar na sua ficha?</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Agora não</button>` +
      `<button class="btn pri" data-a="grupodescaplica" data-v="${tipo}">Aplicar</button></div>`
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
const CLIMA = { t: 'nenhum', i: 2, ps: [], raf: 0, fl: 0 };
function climaAplica() {
  const o = objetoDeAmbiente('clima'),
    dados = (o && o.dados) || { t: 'nenhum' };
  const k = dados.t + '|' + (+dados.i || 2);
  const elemento = $('#mapaClima');
  if (k === CLIMA.k && (CLIMA.raf || dados.t === 'nenhum')) {
    if (elemento) elemento.hidden = dados.t === 'nenhum';
    return;
  }
  CLIMA.k = k;
  CLIMA.t = dados.t;
  CLIMA.i = Math.max(1, Math.min(3, +dados.i || 2));
  CLIMA.ps = [];
  cancelAnimationFrame(CLIMA.raf);
  CLIMA.raf = 0;
  if (elemento) {
    elemento.getContext('2d').clearRect(0, 0, elemento.width, elemento.height);
    elemento.hidden = dados.t === 'nenhum';
  }
  if (dados.t !== 'nenhum') CLIMA.raf = requestAnimationFrame(desenhaClima);
}
function desenhaFolhas(W, H, x) {
  CLIMA.ps.forEach(p => {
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
function desenhaChuva(W, H, x, t, I, red) {
  x.strokeStyle = t === 'tempestade' ? 'rgba(200,215,255,.55)' : 'rgba(190,210,255,.45)';
  x.lineWidth = 1.2;
  x.beginPath();
  const sp = t === 'tempestade' ? 22 : 15,
    vx = t === 'tempestade' ? -5 : -2;
  CLIMA.ps.forEach(p => {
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
    if (CLIMA.fl > 0) {
      x.fillStyle = `rgba(255,255,255,${CLIMA.fl / 30})`;
      x.fillRect(0, 0, W, H);
      CLIMA.fl--;
    } else if (!red && Math.random() < 0.004 * I) CLIMA.fl = 12;
  }
}
function desenhaClima() {
  const elemento = $('#mapaClima');
  if (!elemento || CLIMA.t === 'nenhum' || !SESSAO) {
    CLIMA.raf = 0;
    CLIMA.k = null;
    return;
  }
  if (document.hidden || view !== 'sessao' || abaDaSessao !== 'mapa') {
    CLIMA.raf = requestAnimationFrame(desenhaClima);
    return;
  }
  const W = elemento.clientWidth,
    H = elemento.clientHeight;
  if (!W || !H) {
    CLIMA.raf = requestAnimationFrame(desenhaClima);
    return;
  }
  if (elemento.width !== W) elemento.width = W;
  if (elemento.height !== H) elemento.height = H;
  const x = elemento.getContext('2d'),
    t = CLIMA.t,
    I = CLIMA.i,
    red = matchMedia('(prefers-reduced-motion:reduce)').matches;
  x.clearRect(0, 0, W, H);
  const alvo = Math.round(
    (t === 'chuva' ? 110 : t === 'tempestade' ? 260 : t === 'neve' ? 70 : t === 'brasas' ? 45 : t === 'folhas' ? 22 : 6) *
      I *
      (red ? 0.3 : 1) *
      Math.min(2, (W * H) / 600000 + 0.4)
  );
  while (CLIMA.ps.length < alvo)
    CLIMA.ps.push({ x: Math.random() * W, y: Math.random() * H, v: 0.6 + Math.random(), r: Math.random(), a: Math.random() * 6.28 });
  if (CLIMA.ps.length > alvo) CLIMA.ps.length = alvo;
  if (t === 'chuva' || t === 'tempestade') {
    desenhaChuva(W, H, x, t, I, red);
  } else if (t === 'neve') {
    x.fillStyle = 'rgba(255,255,255,.85)';
    CLIMA.ps.forEach(p => {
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
    CLIMA.ps.forEach((p, k) => {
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
    CLIMA.ps.forEach(p => {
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
    desenhaFolhas(W, H, x);
  }
  CLIMA.raf = requestAnimationFrame(desenhaClima);
}
function climaHTML() {
  const o = objetoDeAmbiente('clima'),
    dados = (o && o.dados) || { t: 'nenhum', i: 2 };
  return (
    `<div class="chips">` +
    CLIMAS.map(([k, n]) => `<button class="chip${dados.t === k ? ' on' : ''}" data-a="climaset" data-v="${k}">${n}</button>`).join('') +
    `</div>\n <label style="margin-top:10px">Intensidade</label><div class="seg" style="max-width:360px">` +
    [1, 2, 3]
      .map(n => `<button data-a="climai" data-v="${n}" class="${(+dados.i || 2) === n ? 'on' : ''}">${['Leve', 'Média', 'Forte'][n - 1]}</button>`)
      .join('') +
    `</div><p class="mute" style="font-size:12px;margin:6px 0 0">Aparece por cima do mapa para toda a mesa.</p>`
  );
}
function ambienteJanelaHTML() {
  const tb = MAPA.ambTab || 'som';
  return (
    `<h3>🎭 Ambiente</h3><div class="seg" style="margin-bottom:12px">` +
    [
      ['som', '🎵 Música'],
      ['rel', '🕰 Relógio'],
      ['clima', '🌦 Clima']
    ]
      .map(([k, n]) => `<button data-a="ambtab" data-v="${k}" class="${tb === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>` +
    (OBJETOS_DA_MESA.off
      ? '<p class="mute">Rode o arquivo <b>supabase_mesa2.sql</b> no Supabase para usar o ambiente.</p>'
      : tb === 'som'
        ? somHTML()
        : tb === 'rel'
          ? calendarioHTML()
          : climaHTML()) +
    `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
/* tabelas aleatórias */
function tabelaJanelaHTML() {
  const lista = Object.values(CRIACOES)
    .filter(h => h && !h.deleted && h.tipo === 'tab')
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  return (
    `<h3>📜 Tabelas aleatórias</h3>` +
    (lista.length
      ? `<div style="display:grid;gap:6px;max-height:55vh;overflow:auto">` +
        lista
          .map(criacao => {
            const quantos = tabelaLinhas(criacao).length;
            return (
              `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px">` +
              `<span style="flex:1;min-width:0"><b>${esc(criacao.nome || 'Tabela')}</b> ` +
              `<span class="mute" style="font-size:12px">${quantos} resultado${quantos === 1 ? '' : 's'}</span></span>` +
              `<button class="btn sm pri" data-a="tabrola" data-id="${esc(criacao.id)}">🎲 Rolar</button></div>`
            );
          })
          .join('') +
        `</div>`
      : '<p class="mute">Você ainda não tem tabelas.</p>') +
    `\n <p class="mute" style="font-size:12px;margin:8px 0 0">O resultado vai para a mesa (com 🤫 ligado, ` +
    (SESSAO && SESSAO.souMestre ? 'só você vê' : 'só você e o mestre veem') +
    `). Crie e edite tabelas na Oficina, aba Tabelas.</p>` +
    `<div class="row" style="justify-content:space-between;margin-top:10px">` +
    `<button class="btn sm" data-a="tabnova">+ Nova tabela</button>` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* ---- névoa dinâmica: paredes, portas, luzes e visão ---- */
const configDaLuz = () => {
  const o = SESSAO && OBJETOS_DA_MESA.m.get('din-' + SESSAO.id);
  return (o && o.dados) || { on: false, amb: 'escuro' };
};
const muros = (a = MAPA.and || '') =>
  [...OBJETOS_DA_MESA.m.values()].filter(
    o => o.tipo === 'muro' && ((o.dados && o.dados.and) || '') === a && o.dados && Array.isArray(o.dados.pts) && o.dados.pts.length > 1
  );
const luzes = (a = MAPA.and || '') => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'luz' && o.dados && (o.dados.and || '') === a);
function luzSegundos(a) {
  const S = [];
  muros(a).forEach(o => {
    const d = o.dados;
    if (d.porta && d.aberta) return;
    for (let i = 1; i < d.pts.length; i++) S.push([d.pts[i - 1][0], d.pts[i - 1][1], d.pts[i][0], d.pts[i][1]]);
  });
  const w = larguraDoMapa(),
    h = alturaDoMapa();
  S.push([0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]);
  return S;
}
function linhaDeVisaoPoligono(ox, oy, S) {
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
function luzPath(x, P, k) {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0] * k, p[1] * k) : x.moveTo(p[0] * k, p[1] * k)));
  x.closePath();
}
function visaoNoEscuro(token) {
  const d = token.dados || {};
  if (d.ve !== undefined && d.ve !== '') return Math.max(0, +d.ve || 0);
  const info = infoDoToken(token);
  if (info.f) {
    const T = tracosDe(info.f),
      tf = transformacaoAtiva(info.f);
    return Math.max((T && +T.dv) || 0, (tf && +tf.dv) || 0);
  }
  if (info.mon) {
    const m = String(info.mon.sent || '').match(/vis[ãa]o no escuro\s*(\d+(?:[.,]\d+)?)/i);
    return m ? +m[1].replace(',', '.') : 0;
  }
  return 0;
}
function luzMeus() {
  if (!SESSAO) return [];
  if (TV) return [...MAPA.toks.values()].filter(t => !!t.membro && andarDe(t) === (MAPA.and || ''));
  const M = SESSAO.souMestre;
  return [...MAPA.toks.values()].filter(
    t => andarDe(t) === (MAPA.and || '') && (M ? MAPA.dinVerJog && !!t.membro : t.dono === usuarioLogado.id || t.membro === usuarioLogado.id)
  );
}
function luzMask() {
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    k = Math.min(1, 2048 / Math.max(largura, altura)),
    W = Math.ceil(largura * k),
    H = Math.ceil(altura * k),
    cfg = configDaLuz(),
    S = luzSegundos(),
    celula = tamanhoDaCelula(),
    mpc = celula / (+gradeDoMapa().m || 1.5);
  const elemento = document.createElement('canvas');
  elemento.width = W;
  elemento.height = H;
  const maximo = elemento.getContext('2d');
  const T = document.createElement('canvas');
  T.width = W;
  T.height = H;
  const texto = T.getContext('2d');
  const Ls = luzes().map(o => ({ x: +o.dados.x, y: +o.dados.y, r: (+o.dados.r || 6) * mpc, r2: (+o.dados.r2 || 0) * mpc }));
  const LP = Ls.map(l => linhaDeVisaoPoligono(l.x, l.y, S));
  luzMeus().forEach(token => {
    const P = linhaDeVisaoPoligono(token.x, token.y, S);
    texto.globalCompositeOperation = 'source-over';
    texto.clearRect(0, 0, W, H);
    texto.fillStyle = '#000';
    if (cfg.amb === 'claro') {
      texto.fillRect(0, 0, W, H);
    } else {
      const ve = visaoNoEscuro(token) * mpc,
        lz = Math.max(0, +(token.dados || {}).lz || 0) * mpc,
        R = Math.max(ve, lz, celula * 0.6);
      texto.beginPath();
      texto.arc(token.x * k, token.y * k, R * k, 0, 6.2832);
      texto.fill();
      Ls.forEach((l, i) => {
        texto.save();
        luzPath(texto, LP[i], k);
        texto.clip();
        texto.beginPath();
        texto.arc(l.x * k, l.y * k, (l.r + l.r2) * k, 0, 6.2832);
        texto.fill();
        texto.restore();
      });
    }
    texto.globalCompositeOperation = 'destination-in';
    luzPath(texto, P, k);
    texto.fill();
    maximo.drawImage(T, 0, 0);
  });
  return { M: elemento, k, W, H };
}
function desenhaLuz() {
  const elemento = $('#mapaDin');
  if (!elemento) return;
  const cfg = configDaLuz(),
    souMestre = SESSAO && SESSAO.souMestre,
    largura = larguraDoMapa(),
    altura = alturaDoMapa();
  const on = !!cfg.on && !OBJETOS_DA_MESA.off && (!souMestre || MAPA.dinVerJog);
  if (!on) {
    elemento.hidden = true;
    MAPA.dinVis = null;
    desenhaMapaMuros();
    return;
  }
  const { M: mask, k, W, H } = luzMask();
  if (elemento.width !== W) elemento.width = W;
  if (elemento.height !== H) elemento.height = H;
  elemento.style.width = largura + 'px';
  elemento.style.height = altura + 'px';
  elemento.hidden = false;
  const x = elemento.getContext('2d');
  const ek = SESSAO.id + '|' + W + 'x' + H + '|' + (MAPA.meta && MAPA.meta.iv) + '|' + (MAPA.and || '');
  if (LUZ_DINAMICA.expK !== ek) {
    LUZ_DINAMICA.expK = ek;
    LUZ_DINAMICA.mem = LUZ_DINAMICA.mem || new Map();
    LUZ_DINAMICA.exp = LUZ_DINAMICA.mem.get(ek);
    if (!LUZ_DINAMICA.exp) {
      LUZ_DINAMICA.exp = document.createElement('canvas');
      LUZ_DINAMICA.exp.width = W;
      LUZ_DINAMICA.exp.height = H;
      if (LUZ_DINAMICA.mem.size > 5) LUZ_DINAMICA.mem.delete(LUZ_DINAMICA.mem.keys().next().value);
      LUZ_DINAMICA.mem.set(ek, LUZ_DINAMICA.exp);
    }
  }
  LUZ_DINAMICA.exp.getContext('2d').drawImage(mask, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, W, H);
  x.fillStyle = souMestre ? 'rgba(10,8,14,.72)' : '#09080b';
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'destination-out';
  x.globalAlpha = 0.42;
  x.drawImage(LUZ_DINAMICA.exp, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(mask, 0, 0);
  x.globalCompositeOperation = 'source-over';
  MAPA.dinVis = { x: mask.getContext('2d'), k };
  desenhaMapaMuros();
}
function luzVeNoPonto(px, py) {
  const V = MAPA.dinVis;
  if (!V) return true;
  try {
    return V.x.getImageData(Math.floor(px * V.k), Math.floor(py * V.k), 1, 1).data[3] > 40;
  } catch (e) {
    return true;
  }
}
function luzAgenda() {
  cancelAnimationFrame(LUZ_DINAMICA.raf);
  LUZ_DINAMICA.raf = requestAnimationFrame(() => {
    LUZ_DINAMICA.raf = 0;
    if (view === 'sessao' && abaDaSessao === 'mapa') {
      const a = MAPA.dinVis;
      desenhaLuz();
      if (!!a !== !!MAPA.dinVis || MAPA.dinVis) desenhaMapaTokens(true);
    }
  });
}
function desenhaMapaMuros() {
  const elemento = $('#mapaMuros');
  if (!elemento) return;
  const souMestre = SESSAO && SESSAO.souMestre,
    z = MAPA.vw.z || 1,
    largura = larguraDoMapa(),
    altura = alturaDoMapa();
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  const edita = souMestre && MAPA.murAb;
  let o = '';
  muros().forEach(m => {
    const dados = m.dados,
      P = dados.pts;
    if (!dados.porta && !edita) return;
    const pts = P.map(p => p.join(',')).join(' ');
    if (dados.porta) {
      const a = P[0],
        b = P[P.length - 1],
        maximo = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      o +=
        `<polyline points="${pts}" fill="none" stroke="${dados.aberta ? '#22c55e' : '#3b82f6'}"` +
        ` stroke-width="${(edita ? 6 : 4) / z}"` +
        ` stroke-linecap="round"${dados.aberta ? ` stroke-dasharray="${8 / z} ${6 / z}"` : ''} opacity="${edita ? 1 : 0.85}"/>`;
      if (souMestre)
        o +=
          `<g class="porta" data-a="porta" data-v="${esc(m.id)}" style="pointer-events:auto;cursor:pointer">` +
          `<circle cx="${maximo}" cy="${my}" r="${13 / z}" fill="${dados.aberta ? '#14532d' : '#1e3a8a'}" stroke="#fff"` +
          ` stroke-width="${2 / z}"/>` +
          `<text x="${maximo}" y="${my + 5 / z}" font-size="${13 / z}" text-anchor="middle">${dados.aberta ? '🔓' : '🚪'}</text>` +
          `</g>`;
    } else
      o +=
        `<polyline points="${pts}" fill="none" stroke="#f97316" stroke-width="${5 / z}" stroke-linecap="round"` +
        ` stroke-linejoin="round"/>` +
        P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${4 / z}" fill="#f97316"/>`).join('');
  });
  if (edita)
    luzes().forEach(l => {
      o +=
        `<circle cx="${l.dados.x}" cy="${l.dados.y}" r="${15 / z}" fill="#facc15" stroke="#000" stroke-width="${2 / z}"/>` +
        `<text x="${l.dados.x}" y="${+l.dados.y + 5 / z}" font-size="${14 / z}" text-anchor="middle">💡</text>`;
    });
  if (MAPA.wd) {
    const a = MAPA.wd.a,
      b = MAPA.wd.b;
    o +=
      `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${MAPA.murF === 'porta' ? '#3b82f6' : '#f97316'}"` +
      ` stroke-width="${5 / z}" stroke-dasharray="${8 / z} ${5 / z}" stroke-linecap="round"/>`;
  }
  elemento.innerHTML = o;
}
function encaixaPonto(ponto) {
  const celula = tamanhoDaCelula(),
    g = gradeDoMapa(),
    ox = +g.ox || 0,
    oy = +g.oy || 0,
    sx = Math.round((ponto.x - ox) / (celula / 2)) * (celula / 2) + ox,
    sy = Math.round((ponto.y - oy) / (celula / 2)) * (celula / 2) + oy;
  return Math.hypot(sx - ponto.x, sy - ponto.y) < celula * 0.22 ? [Math.round(sx), Math.round(sy)] : [Math.round(ponto.x), Math.round(ponto.y)];
}
function muroAperta(ponto) {
  const f = MAPA.murF || 'parede';
  if (f === 'luz') {
    anotaDesfazer('luz', () =>
      gravaObjeto({
        id: 'lz' + uid(),
        tipo: 'luz',
        oculto: false,
        dados: { x: Math.round(ponto.x), y: Math.round(ponto.y), r: +MAPA.luzR || 6, r2: +MAPA.luzR2 || 6 }
      })
    );
    return;
  }
  if (f === 'apaga') {
    muroApagaEm(ponto);
    return;
  }
  const p = encaixaPonto(ponto);
  MAPA.wd = { a: p, b: p };
}
function muroSolta() {
  const d = MAPA.wd;
  MAPA.wd = null;
  if (!d || Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) < 6) {
    desenhaMapaMuros();
    return;
  }
  const f = MAPA.murF || 'parede';
  if (f === 'parede') {
    const celula = tamanhoDaCelula(),
      last = MAPA.murLast && OBJETOS_DA_MESA.m.get(MAPA.murLast);
    if (last && !last.dados.porta) {
      const P = last.dados.pts,
        e = P[P.length - 1];
      if (Math.hypot(e[0] - d.a[0], e[1] - d.a[1]) < celula * 0.3) {
        anotaDesfazer('parede', () => gravaObjeto({ ...last, dados: { ...last.dados, pts: [...P, d.b] } }));
        return;
      }
    }
    const id = 'mu' + uid();
    MAPA.murLast = id;
    anotaDesfazer('parede', () => gravaObjeto({ id, tipo: 'muro', oculto: false, dados: { pts: [d.a, d.b] } }));
  } else anotaDesfazer('porta', () => gravaObjeto({ id: 'po' + uid(), tipo: 'muro', oculto: false, dados: { pts: [d.a, d.b], porta: true, aberta: false } }));
}
function muroApagaEm(ponto) {
  const z = MAPA.vw.z || 1,
    th = 14 / z;
  const lista = luzes()
    .filter(l => Math.hypot(l.dados.x - ponto.x, l.dados.y - ponto.y) < th + 4)
    .map(o => o.id);
  if (lista.length) {
    anotaDesfazer('luz apagada', () => apagaObjetos(lista));
    return;
  }
  let best = null,
    bd = th;
  muros().forEach(m => {
    const P = m.dados.pts;
    for (let i = 1; i < P.length; i++) {
      const dd = distanciaAoSegmento(ponto.x, ponto.y, P[i - 1], P[i]);
      if (dd < bd) {
        bd = dd;
        best = m;
      }
    }
  });
  if (best) anotaDesfazer(best.dados.porta ? 'porta apagada' : 'parede apagada', () => apagaObjetos(best.id));
}
function mapaMuroCaixaHTML() {
  const f = MAPA.murF || 'parede',
    cfg = configDaLuz();
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">\n ` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:0">` +
    `<input type="checkbox" data-a="dinon"${cfg.on ? ' checked' : ''} style="width:20px;min-height:20px"> ` +
    `<b>Visão dinâmica</b></label>\n <div class="seg" style="width:auto">` +
    [
      ['escuro', '🌑 Escuro'],
      ['claro', '☀ Claro']
    ]
      .map(([k, n]) => `<button data-a="dinamb" data-v="${k}" class="${(cfg.amb || 'escuro') === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>\n <div class="seg" style="width:auto">` +
    [
      ['parede', '🧱 Parede'],
      ['porta', '🚪 Porta'],
      ['luz', '💡 Luz'],
      ['apaga', '🧽 Apagar']
    ]
      .map(([k, n]) => `<button data-a="murf" data-v="${k}" class="${f === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>\n ` +
    (f === 'luz'
      ? `<span class="row" style="gap:6px;align-items:center;font-size:13px">Luz forte ` +
        `<input type="number" min="0" step="1.5" value="${esc(MAPA.luzR || 6)}" data-luz="r"` +
        ` style="width:64px;min-height:34px"> m + penumbra ` +
        `<input type="number" min="0" step="1.5" value="${esc(MAPA.luzR2 || 6)}" data-luz="r2"` +
        ` style="width:64px;min-height:34px"> m</span>`
      : '') +
    `\n <label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">` +
    `<input type="checkbox" data-a="dinver"${MAPA.dinVerJog ? ' checked' : ''}` +
    ` style="width:18px;min-height:18px"> Ver como os jogadores</label>\n <span style="flex:1"></span>` +
    `<button class="btn sm ghost" data-a="obvolta"${objetosParaDesfazer().length ? '' : ' disabled'}` +
    ` title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    `<button class="btn sm ghost" data-a="murlimpa">Apagar tudo</button>` +
    `<button class="btn sm pri" data-a="mpmur">Pronto</button></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Arraste para traçar paredes (começar no fim da última continua a` +
    ` mesma parede; encaixa nos cantos da grade). Portas: arraste o vão; depois toque no ícone 🚪 para abrir ou fechar.` +
    ` Luzes: toque onde fica a tocha/lareira. Com a visão ligada, cada jogador só vê o que os tokens dele enxergam (luz,` +
    ` visão no escuro e paredes); no Claro, só as paredes bloqueiam. Lugares já vistos ficam na penumbra.` +
    (OBJETOS_DA_MESA.off ? ' <b>Rode o supabase_mesa2.sql no Supabase.</b>' : '') +
    `</p></div>`
  );
}

/* ---- alvos, acerto automático, aplicar dano, salvaguardas e concentração ---- */
MAPA.alvos = MAPA.alvos || new Set();
MAPA.alvosOut = MAPA.alvosOut || {};
const chaveDosResolvidos = () => 'forja.dfeito.' + (SESSAO ? SESSAO.id : '');
function jaResolvidos() {
  try {
    return new Set(JSON.parse(localStorage.getItem(chaveDosResolvidos()) || '[]'));
  } catch (e) {
    return new Set();
  }
}
function marcaResolvido(id) {
  const s = jaResolvidos();
  s.add(id);
  try {
    localStorage.setItem(chaveDosResolvidos(), JSON.stringify([...s].slice(-300)));
  } catch (e) {}
}
function alvoNomes() {
  return [...MAPA.alvos]
    .map(id => MAPA.toks.get(id))
    .filter(Boolean)
    .map(t => infoDoToken(t).nome);
}
function marcaAlvos(ids) {
  MAPA.alvos = new Set(ids.filter(id => MAPA.toks.has(id)));
  mandaParaMesa('alvo', { u: usuarioLogado.id, n: meuApelido(), ids: [...MAPA.alvos] });
  desenhaMapaTokens();
  desenhaBarraDaMesa();
}
function alvoTem(t) {
  if (MAPA.alvos.has(t.id)) return 2;
  return Object.values(MAPA.alvosOut).some(x => x && (x.ids || []).includes(t.id)) ? 1 : 0;
}
const tipoDoDano = o => {
  const t = (o && o.tipo) || '';
  return o && (o.mg || o.ig) ? comMarcaNoTipo(t, (o.mg ? 'ms' : '') + (o.ig || '')) : t;
};
/* o que esta ficha ignora: talentos, características, itens em uso e a arma usada */
let defesaNova = null;
function defesaNovaHTML() {
  const d = defesaNova;
  return (
    `<h3>🛡 ` +
    (d.tok ? 'Defesas de ' + esc(infoDoToken(MAPA.toks.get(d.tok)).nome) : 'Nova defesa') +
    `</h3>` +
    (d.tok ? '' : `<label for="dn-n">De onde vem</label><input id="dn-n" maxlength="60" value="${esc(d.n)}" placeholder="Ex.: Bênção do templo">`) +
    (d.tok ? ['res', 'imu', 'vul'] : ['x'])
      .map(
        k =>
          (d.tok
            ? `<label style="margin-top:10px">${NOME_DA_DEFESA[k]}</label>`
            : `<div class="seg" style="margin:10px 0 6px">` +
              Object.keys(NOME_DA_DEFESA)
                .map(q => `<button data-a="dntp" data-v="${q}" class="${d.tp === q ? 'on' : ''}">${NOME_DA_DEFESA[q]}</button>`)
                .join('') +
              `</div>`) +
          `<div class="chips">` +
          [...TIPOS_DE_DANO, 'todos']
            .map(n => {
              const L = d.tok ? d[k] : d.t,
                on = n === 'todos' ? L.length === TIPOS_DE_DANO.length : L.includes(n);
              return `<button class="chip${on ? ' on' : ''}" data-a="dnt" data-k="${k}" data-v="${n}">${n}</button>`;
            })
            .join('') +
          `</div>`
      )
      .join('') +
    `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="dnok">Salvar</button></div>`
  );
}
const defesaGuarda = () => {
  if (defesaNova && $('#dn-n')) defesaNova.n = $('#dn-n').value;
};
/* magias com tipo à escolha: pergunta antes de gastar; as aleatórias sorteiam */
function numeroFlutuante(tid, txt, cor) {
  const token = MAPA.toks.get(tid),
    elemento = $('#mapaFx');
  if (!token || !elemento) return;
  const el = document.createElement('div');
  el.className = 'flt';
  el.style.cssText = `left:${token.x}px;top:${token.y - (+token.tam || 1) * tamanhoDaCelula() * 0.55}px;color:${cor};font-size:${Math.max(16, tamanhoDaCelula() * 0.42)}px`;
  el.textContent = txt;
  elemento.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}
function concentracaoTesta(token, dano) {
  const dados = token.dados || {};
  if (!(dados.cond || []).includes('concentrando') || dano <= 0) return null;
  const dc = Math.min(regraDe(token) === '2014' ? 999 : 30, Math.max(10, Math.floor(dano / 2)));
  const mon = dados.mon ? { ...monstroVazio(), ...dados.mon, at: { ...monstroVazio().at, ...(dados.mon.at || {}) } } : null,
    V = vantagemNoTeste(token, 'sv', 'con'),
    mod = (mon ? salvaguardaDoMonstro(mon, 'con') : 0) + V.pen + rolaDadosExtras(V.dd).v,
    vm = juntaVantagem(V),
    n1 = sorteiaFace(20),
    n2 = vm ? sorteiaFace(20) : n1,
    n = vm > 0 ? Math.max(n1, n2) : Math.min(n1, n2),
    tot = n + mod,
    ok = tot >= dc;
  return { dc, tot, ok, txt: `Concentração CD ${dc}: d20[${n}] ${comSinal(mod)} = ${tot} → ${ok ? 'manteve' : 'perdeu'}` };
}
