/* ================= SESSÃO (mesa compartilhada) ================= */
let sesChat = [],
  sesChatLast = 0,
  sesChatOff = false,
  sesNaoLidas = 0,
  chatAberto = false;
let SES = null,
  sesMembros = [],
  sesRol = [],
  sesLast = 0,
  sesIv = null,
  sesTM = 0,
  sesSecreto = false,
  sesCodIn = '',
  sesMsg = '';
const SES_K = 'forja.sessao';
/* ---------- tela para TV (#tv) ----------
   Abre a mesa como quem só assiste: vê o que os jogadores veem, sem controles, e nunca grava nada. */
const TV = location.hash === '#tv';
function tvLiga(u) {
  document.body.classList.add('tv');
  const nada = () => {
      const r = { data: null, error: null },
        o = new Proxy(function () {}, { get: (_, k) => (k === 'then' ? (a, b) => Promise.resolve(r).then(a, b) : () => o), apply: () => o });
      return o;
    },
    f0 = SB.from.bind(SB);
  SB.from = t => {
    const q = f0(t);
    ['insert', 'update', 'upsert', 'delete'].forEach(k => {
      q[k] = nada;
    });
    return q;
  };
  SBuser = { id: 'tv', email: '', user_metadata: { nick: 'TV' } };
  let sid = null;
  try {
    sid = localStorage.getItem(SES_K);
  } catch (e) {}
  const fim = ok => {
    view = 'sessao';
    sesAba = 'mapa';
    MP.cheio = true;
    renderSessao();
    if (!ok) $('#v-sessao').innerHTML = '<p style="text-align:center;margin-top:30vh">Abra a sessão na outra janela e tente de novo.</p>';
    tvBarra();
    setInterval(tvBarra, 1000);
  };
  if (!sid) {
    fim(false);
    return;
  }
  sesAbrir(sid).then(fim);
}
function tvBarra() {
  let b = $('#tvBar');
  if (!b) {
    b = document.createElement('div');
    b.id = 'tvBar';
    document.body.appendChild(b);
  }
  const I = SES && iniObj(),
    on = !!(I && I.dados && I.dados.on),
    L = on ? iniEnts().filter(e => !e.oculto) : [],
    i = L.findIndex(e => e.id === I.dados.vez),
    O = i < 0 ? L : [...L.slice(i), ...L.slice(0, i)],
    h = on
      ? `<span class="r">Rodada ${I.dados.r || 1}</span>` +
        O.slice(0, 7)
          .map((e, k) => `<span class="${k || i < 0 ? '' : 'on'}">${esc(e.dados.n || '?')}</span>`)
          .join('')
      : '';
  if (b._h !== h) {
    b.innerHTML = h;
    b._h = h;
  }
  b.hidden = !on;
}
function tvOuve(p) {
  if (!TV || !p) return;
  const mp = $('#mapa');
  if (!mp) return;
  if (p.fit) {
    MP.tvV = null;
    mpFit();
    return;
  }
  if (!(p.w > 0 && isFinite(p.x) && isFinite(p.y))) return;
  MP.tvV = p;
  andAuto();
  tvMira();
}
function tvMira() {
  const p = MP.tvV,
    mp = $('#mapa');
  if (!mp) return;
  if (!p) {
    mpFit();
    return;
  }
  const r = mp.getBoundingClientRect(),
    q = Math.min(r.width / p.w, r.height / (p.h || p.w)),
    cl = Math.max(0.05, Math.min(6, q));
  MP.vw = { x: r.width / 2 - p.x * cl, y: r.height / 2 - p.y * cl, z: cl, ok: true };
  mpAplicaVista();
}
if (TV) addEventListener('resize', () => setTimeout(tvMira, 60));
let tvT = 0;
function tvManda() {
  if (!MP.tvS || !SES || !SES.souMestre) return;
  clearTimeout(tvT);
  tvT = setTimeout(() => {
    const mp = $('#mapa');
    if (!mp) return;
    const r = mp.getBoundingClientRect(),
      a = mpMundo(r.left, r.top),
      b = mpMundo(r.right, r.bottom);
    mpSend('tv', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: b.x - a.x, h: b.y - a.y });
  }, 90);
}
const sesNick = () => nickDe(SBuser) || String((SBuser && SBuser.email) || 'Jogador').split('@')[0];
const sesLink = id => location.origin + location.pathname + '#sessao/' + id;
function sesCodigo() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let x = '';
  for (let i = 0; i < 6; i++) x += a[rnd(a.length) - 1];
  return x;
}
function sesFechaLocal() {
  mpReset();
  SES = null;
  sesImgs = [];
  sesImgLast = 0;
  sesImgNovas = 0;
  setTimeout(mesaAplica);
  sesMembros = [];
  sesRol = [];
  sesLast = 0;
  sesChat = [];
  sesChatLast = 0;
  sesNaoLidas = 0;
  chatAberto = false;
  setTimeout(sesDock);
  clearInterval(sesIv);
  sesIv = null;
  if (!TV)
    try {
      localStorage.removeItem(SES_K);
    } catch (e) {}
}
/* trocarModo: abrir a mesa leva o site para o sistema dela. Ao recarregar a página com uma mesa guardada, só troca se a pessoa
   estiver na tela da mesa; na tela inicial o sistema escolhido por ela continua valendo */
async function sesAbrir(id, trocarModo = true) {
  try {
    let r = await SB.from('sessoes').select('id,nome,mestre,tema,tema_v').eq('id', id).maybeSingle();
    let semTema = false;
    if (r.error) {
      semTema = true;
      r = await SB.from('sessoes').select('id,nome,mestre').eq('id', id).maybeSingle();
    }
    if (r.error || !r.data) throw 0;
    SES = { ...r.data, souMestre: r.data.mestre === SBuser.id, semTema, fundo: null };
    if (trocarModo && sesMundo(SES) !== modoSis()) {
      PF.sis = sesMundo(SES);
      PFsalva();
    }
    mpReset();
    mpSub();
    if (temaFv(SES)) await mesaFundoPuxa();
    sesImgs = [];
    sesImgLast = 0;
    sesImgOff = false;
    sesImgNovas = 0;
    await sesPuxaImg(true);
    try {
      localStorage.setItem(SES_K, SES.id);
    } catch (e) {}
    sesRol = [];
    sesLast = 0;
    await sesPuxaMembros();
    if (!SES) return false;
    await sesBloqPuxa();
    if (!SES) return false;
    await sesPuxaRol(true);
    sesChat = [];
    sesChatLast = 0;
    sesChatOff = false;
    await sesPuxaChat(true);
    sesDock();
    clearInterval(sesIv);
    sesIv = setInterval(() => {
      if (!SES || document.hidden) return;
      sesPuxaRol();
      sesPuxaChat();
      sesPuxaImg();
      mpTick();
      moTick();
      if (Date.now() - sesTM > (MP.rt ? 60000 : 15000)) {
        sesPuxaMembros();
        mesaTemaChk();
      }
    }, 3000);
    return true;
  } catch (e) {
    sesFechaLocal();
    return false;
  }
}
async function sesPuxaRol(ini) {
  if (!SES) return;
  const q = SB.from('sessao_rolagens').select('*').eq('sessao', SES.id);
  let r;
  try {
    r = ini ? await q.order('id', { ascending: false }).limit(40) : await q.gt('id', sesLast).order('id', { ascending: true }).limit(50);
  } catch (e) {
    return;
  }
  if (!r || r.error || !SES) return;
  const L = (r.data || []).filter(x => +x.id > sesLast).sort((a, b) => a.id - b.id);
  if (!L.length) return;
  L.forEach(x => {
    sesLast = Math.max(sesLast, +x.id);
    sesRol.unshift(x);
  });
  sesRol = sesRol.slice(0, 80);
  if (!ini) {
    const out = L.filter(x => x.user_id !== SBuser.id);
    // dados 3D: quem está na mesa vê os dados dos outros caindo (as rolagens secretas ficam de fora)
    out
      .filter(x => !x.secreta)
      .slice(-3)
      .forEach(x => dados3dMostra(x.det));
    if (TV) {
      const p = out.filter(x => !x.secreta);
      if (p.length) sesAviso(p[p.length - 1]);
    } else if (out.length && view !== 'sessao') sesAviso(out[out.length - 1]);
  }
  if (view === 'sessao') renderSessao(true);
}
const PVR = new Map();
function pvfAplica(f, p) {
  f.pv = { ...(f.pv || {}), atual: +p.a || 0, temp: +p.t || 0 };
  if (p.ta) f.tfAtiva = p.ta;
  else delete f.tfAtiva;
  if (p.c !== undefined) f.conc = p.c;
  if (p.m) f.morte = p.m;
  /* espaços e usos: os outros apps precisam deles para saber quem pode reagir */ if (p.sl && typeof p.sl === 'object') f.slots = { ...p.sl };
  if (p.pu !== undefined) f.pactUsed = +p.pu || 0;
  if (p.rs && typeof p.rs === 'object') f.res = { ...p.rs };
}
async function sesPuxaMembros() {
  if (!SES) return;
  sesTM = Date.now();
  let r;
  try {
    r = await SB.rpc('membros_sessao', { p_sessao: SES.id });
  } catch (e) {
    return;
  }
  if (!r || r.error || !SES) return;
  setTimeout(() => {
    try {
      const g = minhaFicha();
      if (g && !g.pvPub && !RO) save(g);
    } catch (e) {}
  }, 50); /* ficha sem o resumo de PV: grava uma vez para os colegas verem a barra */
  const L = Array.isArray(r.data) ? r.data : [];
  if (!TV && !L.some(m => m.user_id === SBuser.id)) {
    const n = SES.nome;
    sesFechaLocal();
    sesAvisoTxt('A sessão “' + n + '” foi encerrada ou você saiu dela.');
    if (view === 'sessao') renderSessao();
    return;
  }
  /* a ficha do banco pode ser mais velha que o último aviso de PV e concentração */
  L.forEach(m => {
    const x = PVR.get(m.user_id);
    if (x && m.ficha && Date.now() - x.t < 4000) {
      pvfAplica(m.ficha, x.p);
      delete mpFC[m.user_id];
    }
  });
  sesMembros = L;
  if (view === 'sessao') renderSessao(true);
  setTimeout(auraPub, 0);
}
function sesPublica(r) {
  if (!SES || !SBuser || RO) return;
  const f = view === 'ficha' && F() ? F() : null,
    mf = (sesMembros.find(m => m.user_id === SBuser.id) || {}).ficha_id,
    pn = f ? f.nome : (fichas[mf] && fichas[mf].nome) || '';
  const det = String(r.det || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
  Promise.resolve(
    SB.from('sessao_rolagens').insert({
      sessao: SES.id,
      user_id: SBuser.id,
      nick: sesNick(),
      personagem: pn,
      label: String(r.label || '').slice(0, 120),
      total: String(r.total),
      det,
      nat: r.nat === 20 || r.isCrit ? 20 : r.nat === 1 ? 1 : null,
      secreta: !!sesSecreto
    })
  )
    .then(() => sesPuxaRol())
    .catch(() => {});
}
function sesAvisoEl() {
  let el = $('#sesAv');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sesAv';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}
function sesAviso(x) {
  const el = sesAvisoEl();
  el.innerHTML = `🎲 <b>${esc(x.nick || 'Jogador')}</b>${x.personagem ? ' (' + esc(x.personagem) + ')' : ''} · ${esc(x.label || '')} · <b style="font-size:17px;${x.nat === 20 ? 'color:var(--gold)' : x.nat === 1 ? 'color:var(--acc)' : ''}">${esc(x.total)}</b>${x.secreta ? ' 🔒' : ''}`;
  el.className = 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 5000);
}
function sesAvisoTxt(t) {
  const el = sesAvisoEl();
  el.textContent = t;
  el.className = 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 6000);
}
const sesHora = t => {
  try {
    return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
};
function sesFeedHTML() {
  return sesRol.length
    ? sesRol
        .map(
          x =>
            `<div><span style="min-width:0"><b>${esc(x.nick || 'Jogador')}</b>${x.personagem ? ` <span class="mute">(${esc(x.personagem)})</span>` : ''} ·` +
            ` ${esc(x.label || '')}${x.secreta ? ' <span title="Só o mestre e quem rolou veem">🔒</span>' : ''}<small class="mute" style="display:block;overflow-wrap:anywhere">${esc(x.det || '')} ·` +
            ` ${sesHora(x.criada)}</small>` +
            `</span><b class="tot" style="${+x.nat === 20 ? 'color:var(--gold)' : +x.nat === 1 ? 'color:var(--acc)' : ''}">${esc(x.total)}</b>` +
            `</div>`
        )
        .join('')
    : '<p class="mute" style="margin:0">Nenhuma rolagem ainda. Abra sua ficha e role: aparece aqui para todos.</p>';
}
async function sesBloqPuxa() {
  if (!SES || !SES.souMestre) return;
  const S = SES;
  try {
    const r = await SB.from('sessao_bloqueios').select('user_id,nick').eq('sessao', S.id);
    S.bloq = (r && !r.error && r.data) || [];
  } catch (e) {
    S.bloq = [];
  }
}
function sesBloqHTML() {
  const L = (SES && SES.souMestre && SES.bloq) || [];
  return L.length
    ? `<div class="card"><b>Removidos da mesa</b><p class="mute" style="font-size:13px;margin:2px 0 6px">Não conseguem entrar com o código` +
        ` até você liberar.</p>${L.map(x => `<div class="row" style="gap:8px;justify-content:space-between;margin-top:6px"><span>${esc(x.nick || 'Jogador')}</span>` + `<button class="btn sm" data-a="seslibera" data-u="${esc(x.user_id)}">Deixar voltar</button></div>`).join('')}</div>`
    : '';
}
/* cartão de um jogador de Cyberpunk na aba Mesa */
function cpMesaCard(m, f, c) {
  const eu = m.user_id === SBuser.id,
    mestre = m.user_id === SES.mestre,
    pv = +f.pv.atual || 0,
    A = f.cp.armad,
    pb = p => (A[p] && A[p].k ? A[p].pbAt : 0),
    fer = c.ferido === 'mortal' ? 'Mortalmente ferido' : c.ferido === 'grave' ? 'Gravemente ferido' : '';
  return (
    `<div class="card" style="margin:0;${temaCor(f) ? 'border-left:4px solid ' + temaCor(f) : ''}"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${f.foto ? fotoImg(f, `width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;border:2px solid ${anelCor(f) || 'transparent'}`) : ''}<div` +
    ` style="min-width:0;flex:1">` +
    `<b style="overflow-wrap:anywhere">${esc(f.nome || 'Sem nome')}</b><small class="mute" style="display:block">${mestre ? '👑 ' : ''}${esc(m.nick || 'Jogador')}${eu ? ' (você)' : ''}${mestre ? ' · mestre' : ''}</small>` +
    (`</div></div>
 ${m.privada ? `<div class="meta" style="margin-top:6px">🔒 Ficha privada${eu ? (mestre ? ': só você vê' : ': só você e o mestre veem') : ': só o jogador e você veem'}</div>` : ''}
` +
      ` <div class="meta" style="margin-top:6px">${esc(cpLinha(f))}</div>`) +
    `<div class="cpmcs"><span class="pv">PV ${pv}/${c.pv}</span><span title="Poder de bloqueio da armadura (cabeça/corpo)">PB ${pb('cabeca')}/${pb('corpo')}</span>` +
    `<span>REF ${c.at.ref}</span><span>Hum. ${c.hum}</span></div>
 <div class="hpbar" style="margin:6px 0 0">` +
    `<i style="width:${Math.max(0, Math.min(100, (pv / Math.max(1, c.pv)) * 100))}%;background:${fer ? 'var(--acc)' : 'var(--sup)'}">` +
    `</i></div>${fer ? `<div class="meta" style="margin-top:6px;color:var(--acc);font-weight:700">${fer}</div>` : ''}
 <div class="row" style="gap:6px;margin-top:8px">` +
    `<button class="btn sm" data-a="sesver" data-u="${esc(m.user_id)}">${eu ? 'Abrir minha ficha' : 'Ver ficha'}</button>${eu ? `<button class="btn sm ghost" data-a="sespriv" aria-pressed="${!!m.privada}">${m.privada ? 'Abrir para a mesa' : '🔒 Deixar privada'}</button>` : ''}${SES.souMestre && !eu ? `<button class="btn sm ghost" data-a="sesrm" data-u="${esc(m.user_id)}" style="color:var(--acc)">Remover</button>` : ''}</div>` +
    `</div>`
  );
}
function sesMesaHTML() {
  return sesMesaLista() + (sesCpr(SES) ? cpNetMesaCard() : '') + sesBloqHTML();
}
function sesMesaLista() {
  const RG_ = rgDe();
  return sesMembros
    .map(m => {
      let f = null,
        c = null;
      try {
        if (m.ficha && !m.ficha.deleted) {
          f = norm(clone(m.ficha));
          if (mundoDe(f) !== sesMundo(SES)) f = null;
          else c = ehCpr(f) ? cpCalc(f) : calc(f);
        }
      } catch (e) {
        f = null;
      }
      if (f && ehCpr(f)) return cpMesaCard(m, f, c);
      const eu = m.user_id === SBuser.id,
        mestre = m.user_id === SES.mestre,
        pv = c ? Math.max(0, +f.pv.atual || 0) : 0,
        cd = m.card || {},
        foto = f ? f.foto : okImg(cd.foto),
        av = c && RG_ && (eu || SES.souMestre) ? rgAvisos(f, c, m.user_id) : [],
        alvo = c ? rgNivel(m.user_id) : null;
      return (
        `<div class="card" style="margin:0;${f && temaCor(f) ? 'border-left:4px solid ' + temaCor(f) : ''}"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${foto ? fotoImg(f || {}, `width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;border:2px solid ${(f && anelCor(f)) || 'transparent'}`, '', '', foto) : ''}<div` +
        ` style="min-width:0;flex:1">` +
        `<b style="overflow-wrap:anywhere">${f ? esc(f.nome || 'Sem nome') : m.privada && cd.nome ? esc(cd.nome) : '<span class="mute">Sem personagem</span>'}</b>` +
        `<small class="mute" style="display:block">${mestre ? '👑 ' : ''}${esc(m.nick || 'Jogador')}${eu ? ' (você)' : ''}${mestre ? ' · mestre' : ''}</small>` +
        (`</div></div>
   ${m.privada ? `<div class="meta" style="margin-top:6px">🔒 Ficha privada${f ? (eu ? (mestre ? ': só você vê' : ': só você e o mestre veem') : ': só o jogador e você veem') : ''}</div>` : ''}
` +
          `   ${f ? `<div class="meta" style="margin-top:6px">${esc(classLine(f))} · ${esc((spOf(f) || {}).n || '')}</div>` + `<div class="st" style="margin-top:4px"><span>Nível ${c.lvl}</span><span>CA ${c.ca}</span><span>PV ${pv}/${c.pv}${+f.pv.temp ? ' +' + f.pv.temp : ''}</span>` + `</div><div class="hpbar" style="margin:6px 0 0"><i style="width:${Math.min(100, (pv / Math.max(1, c.pv)) * 100)}%;background:${pv <= c.pv / 4 ? 'var(--acc)' : 'var(--sup)'}">` + `</i></div>` : ''}
` +
          `   ${RG_ && RG_.prog === 'xp' && !mestre ? `<div class="meta" style="margin-top:6px">${rgXpTx(m.user_id)}</div>` : ''}
   ${alvo && c.lvl < alvo ? `<div class="meta" style="margin-top:6px;color:var(--gold);font-weight:700">Pode subir para o nível ${alvo}</div>` : ''}${av.length ? `<div class="meta" style="margin-top:6px">⚠ ${av.join(' · ')}</div>` : ''}
` +
          `   <div class="row" style="gap:6px;margin-top:8px">${f ? `<button class="btn sm" data-a="sesver" data-u="${esc(m.user_id)}">${eu ? 'Abrir minha ficha' : 'Ver ficha'}</button>` : ''}${eu && f ? `<button class="btn sm ghost" data-a="sespriv" aria-pressed="${!!m.privada}">${m.privada ? 'Abrir para a mesa' : '🔒 Deixar privada'}</button>` : ''}${!eu && verAntigo(m.user_id) ? '<span style="font-size:13px;color:var(--acc);align-self:center" title="Peça para ' + 'recarregar a página">⚠ página antiga aberta</span>' : ''}${SES.souMestre && !eu ? `<button class="btn sm ghost" data-a="sesrm" data-u="${esc(m.user_id)}" style="color:var(--acc)">Remover</button>` : ''}</div>`) +
        `</div>`
      );
    })
    .join('');
}
/* ---------- regras da mesa: ficam no tema da sessão, que só o mestre grava ---------- */
const RG0 = { sis: '2024', prog: 'marcos', nv: 1, pv: 'livre', atr: 'livre', hb: 'sim', txt: '' },
  RG_OP = {
    sis: [
      'Regras',
      [
        ['2024', 'D&D 2024'],
        ['2014', 'D&D 5e (2014)'],
        ['livre', 'Cada um escolhe'],
        ['sw5e', 'SW5e (regras do 5e de 2014)']
      ]
    ],
    prog: [
      'Como sobe de nível',
      [
        ['marcos', 'Marcos: o mestre libera'],
        ['xp', 'Experiência (XP)'],
        ['livre', 'Sem controle']
      ]
    ],
    nv: ['Nível inicial', Array.from({ length: 20 }, (_, i) => [String(i + 1), String(i + 1)])],
    pv: [
      'PV ao subir de nível',
      [
        ['livre', 'Cada um escolhe'],
        ['media', 'Média'],
        ['rolar', 'Rolar o dado']
      ]
    ],
    atr: [
      'Atributos',
      [
        ['livre', 'Cada um escolhe'],
        ['padrao', 'Arranjo padrão'],
        ['compra', 'Compra de pontos'],
        ['rolagem', 'Rolar 4d6']
      ]
    ],
    hb: [
      'Conteúdo',
      [
        ['sim', 'Homebrew liberado'],
        ['nao', 'Só oficial']
      ]
    ]
  };
const XPT = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000],
  xpNivel = x => XPT.filter(v => x >= v).length,
  nMil = n => (+n || 0).toLocaleString('pt-BR');
const rgDe = () => {
  const r = SES && SES.tema && SES.tema.rg;
  return r && typeof r === 'object' ? { ...RG0, ...r } : null;
};
const rgXp = u => {
  const r = rgDe(),
    x = ((SES.tema || {}).xp || {})[u];
  return x != null ? Math.max(0, +x || 0) : XPT[(r ? +r.nv : 1) - 1] || 0;
};
/* nível que a mesa liberou para a pessoa; null quando o mestre não controla */
function rgNivel(u) {
  const r = rgDe();
  if (!r || u === SES.mestre) return null;
  if (r.prog === 'xp') return Math.max(+r.nv || 1, xpNivel(rgXp(u)));
  return r.prog === 'marcos' ? Math.max(+r.nv || 1, +(SES.tema.nvl || 0)) : null;
}
const rgXpTx = u => {
  const x = rgXp(u),
    n = xpNivel(x);
  return `⭐ ${nMil(x)} XP${n < 20 ? ` · faltam ${nMil(XPT[n] - x)} para o nível ${n + 1}` : ''}`;
};
function rgMeuNivel(f) {
  if (!SES || !SBuser || !f) return null;
  const m = sesMembros.find(x => x.user_id === SBuser.id);
  return m && m.ficha_id === f.id ? rgNivel(m.user_id) : null;
}
/* o conteúdo do SW5e é o oficial do SW5e: uma ficha de SW5e nunca conta como homebrew */
const rgHb = f => !ehSw(f) && (f.sis === 'hb' || (f.packs || []).some(p => seloDe(f.sis === '2014' ? p + '14' : p) === 'hb'));
function rgAvisos(f, c, u) {
  const r = rgDe(),
    o = [],
    al = rgNivel(u);
  if (!r) return o;
  if (r.sis !== 'livre' && r.sis !== 'sw5e' && !ehSw(f) && f.sis !== r.sis)
    o.push('ficha de regras ' + (f.sis === 'hb' ? 'homebrew' : f.sis) + ', mesa de ' + r.sis);
  if (al && c.lvl > al) o.push('nível ' + c.lvl + ', a mesa está no ' + al);
  if (r.hb === 'nao' && rgHb(f)) o.push('usa homebrew');
  return o;
}
const rgTx = (r, k) => (RG_OP[k][1].find(x => x[0] === String(r[k])) || ['', ''])[1];
function rgHTML() {
  const r = rgDe(),
    M = SES && SES.souMestre;
  if (!r)
    return M && !SES.semTema
      ? '<div class="card" style="margin:14px 0 0"><div class="row" style="justify-content:space-between;gap:10px"><span>Esta ' +
          'mesa ainda não tem regras definidas.</span><button class="btn sm" data-a="rgedita">Definir ' +
          'as regras</button></div></div>'
      : '';
  const nv = +(SES.tema.nvl || 0) || +r.nv,
    L = [
      ['Regras', sesMundo(SES) === 'sw5e' ? 'SW5e (regras do 5e de 2014)' : rgTx(r, 'sis')],
      ['Nível', r.prog === 'xp' ? 'Por XP, a partir do ' + r.nv : r.prog === 'marcos' ? nv + ', por marcos' : 'Cada um cuida, a partir do ' + r.nv],
      ['PV ao subir', rgTx(r, 'pv')],
      ['Atributos', rgTx(r, 'atr')],
      ['Conteúdo', rgTx(r, 'hb')]
    ];
  const eu = sesMembros.find(m => m.user_id === SBuser.id) || {};
  return (
    `<div class="card rgc"><div class="row" style="justify-content:space-between;gap:10px"><h3 style="margin:0">Regras da mesa</h3>` +
    `<div class="row" style="gap:6px">${M && r.prog === 'xp' ? '<button class="btn sm pri" data-a="rgxp">⭐ Dar XP</button>' : ''}${M && r.prog === 'marcos' && nv < 20 ? `<button class="btn sm pri" data-a="rgnivel">Liberar o nível ${nv + 1}</button>` : ''}${M ? '<button class="btn sm ghost" data-a="rgedita">Editar</button>' : ''}${!M && !eu.ficha_id ? '<button class="btn sm pri" data-a="rgficha">+ Criar personagem com estas regras</button>' : ''}</div>` +
    `</div>
 <dl class="rgl">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${r.txt ? `<p class="rgt">${esc(r.txt)}</p>` : ''}</div>`
  );
}
/* opções de cada campo para o sistema da mesa: mesa de SW5e só tem a regra do SW5e; mesa de D&D não oferece o SW5e */
const rgOpcoes = (k, L, mundo) => (k !== 'sis' ? L : mundo === 'sw5e' ? L.filter(([v]) => v === 'sw5e') : L.filter(([v]) => v !== 'sw5e'));
const rgForm = (r, mundo = 'dnd') =>
  `<div class="rgf">${Object.entries(RG_OP)
    .map(
      ([k, [n, L]]) =>
        `<div><label for="rg-${k}">${n}</label><select id="rg-${k}">${rgOpcoes(k, L, mundo)
          .map(([v, t]) => `<option value="${v}"${v === String(r[k]) ? ' selected' : ''}>${t}</option>`)
          .join('')}</select>` + `</div>`
    )
    .join('')}</div>` +
  (`<div style="margin-top:10px"><label for="rg-txt">Regras da casa (opcional)</label><textarea id="rg-txt" maxlength="1500" style="min-height:80px"` +
    ` placeholder="Ex.: poção como ação bônus; crítico dobra os dados e soma o máximo.">${esc(r.txt || '')}</textarea>`) +
  `</div>`;
const rgLe = () => {
  const o = {};
  Object.keys(RG_OP).forEach(k => (o[k] = $('#rg-' + k).value));
  o.nv = +o.nv;
  o.txt = $('#rg-txt').value.trim().slice(0, 1500);
  return o;
};
/* o fundo da mesa pode ter megabytes: fv guarda a versão dele, para regra e XP não baixarem a imagem de novo */
const temaFv = s => +((s.tema || {}).fv != null ? s.tema.fv : s.tema_v) || 0;
async function rgGrava(p) {
  if (!SES || !SES.souMestre) return false;
  const S = SES,
    tema = { ...(S.tema || {}), ...p, fv: temaFv(S) },
    o = { tema, tema_v: Date.now() };
  const r = await SB.from('sessoes').update(o).eq('id', S.id);
  if (r && r.error) {
    sesAvisoTxt('Não foi possível salvar: ' + r.error.message);
    return false;
  }
  if (SES !== S) return false;
  S.tema = tema;
  S.tema_v = o.tema_v;
  mpSend('tema', {});
  renderSessao(true);
  return true;
}
/* o que mudou para mim desde a última leitura */
function rgMudou(a) {
  if (!SES || !SBuser || SES.souMestre) return;
  const u = SBuser.id,
    r = rgDe();
  if (!r) return;
  const d = r.prog === 'xp' ? rgXp(u) - a.x : 0,
    n = rgNivel(u);
  if (d)
    sesAvisoTxt(
      '⭐ ' + (d > 0 ? 'Você ganhou ' + nMil(d) : 'O mestre tirou ' + nMil(-d)) + ' XP.' + (a.n && n > a.n ? ' Já pode subir para o nível ' + n + '!' : '')
    );
  else if (a.n && n > a.n) sesAvisoTxt('⭐ O mestre liberou o nível ' + n + '.');
  if ((d || n !== a.n) && view === 'ficha' && F() && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) renderFicha();
}
let sesLista = null,
  sesListaT = 0;
/* quando as fichas chegam da nuvem depois da tela de Sessões já desenhada (primeiro login, link de convite), a lista
   "Personagem que você vai usar" é refeita sem perder o que a pessoa já escolheu ou digitou */
function sesFichasAtualiza() {
  const lista = $('#ses-f');
  if (!lista) return;
  const escolhida = lista.value;
  lista.innerHTML =
    '<option value="">Nenhum (só assistir)</option>' +
    sesFichas()
      .map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`)
      .join('');
  lista.value = escolhida;
}
async function sesListaPuxa() {
  if (!SB || !SBuser) return;
  sesListaT = Date.now();
  try {
    const m = await SB.from('sessao_membros').select('sessao,ficha_id').eq('user_id', SBuser.id);
    const mb = (m && m.data) || [],
      ids = [...new Set(mb.map(x => x.sessao))];
    const cols = 'id,nome,mestre,criada,tema',
      sel = async q => {
        let r = await q(cols);
        if (r && r.error) r = await q('id,nome,mestre,criada');
        return r;
      };
    const a = ids.length ? await sel(c => SB.from('sessoes').select(c).in('id', ids)) : { data: [] },
      b = await sel(c => SB.from('sessoes').select(c).eq('mestre', SBuser.id));
    const map = new Map();
    [...((a && a.data) || []), ...((b && b.data) || [])].forEach(x => map.set(x.id, x));
    sesLista = [...map.values()]
      .map(x => ({
        ...x,
        souMestre: x.mestre === SBuser.id,
        ficha_id: (mb.find(y => y.sessao === x.id) || {}).ficha_id || '',
        membro: mb.some(y => y.sessao === x.id)
      }))
      .sort((p, q) => String(q.criada || '').localeCompare(String(p.criada || '')));
  } catch (e) {
    sesLista = [];
  }
  if ((view === 'sessoes' || (view === 'sessao' && !SES)) && $('#sesLst')) $('#sesLst').innerHTML = minhasMesasHTML();
}
function minhasMesasHTML() {
  if (sesLista === null || Date.now() - sesListaT > 60000) {
    if (Date.now() - sesListaT > 1500) setTimeout(sesListaPuxa, 0);
  }
  const L = [...(sesLista || [])].filter(x => sesMundo(x) === modoSis()).sort((a, b) => (SES && b.id === SES.id) - (SES && a.id === SES.id)),
    outras = (sesLista || []).length - L.length,
    nota = outras
      ? `<p class="mute" style="margin:8px 0 0;font-size:13px">Você tem ${outras} mesa${outras > 1 ? 's' : ''} de outros sistemas: troque o sistema` +
        ` na tela inicial para ver.</p>`
      : '';
  if (sesLista === null) return '<p class="mute" style="margin:0">Carregando suas mesas…</p>';
  if (!L.length)
    return (
      `<p class="mute" style="margin:0">Você ainda não participa de nenhuma mesa${modoSis() !== 'dnd' ? ' de ' + SISTEMAS[modoSis()].nome : ''}.` +
      ` Entre com o código que o mestre mandou ou crie a sua.</p>` +
      nota
    );
  return (
    L.map(x => {
      const fc = x.ficha_id && fichas[x.ficha_id] && !fichas[x.ficha_id].deleted ? fichas[x.ficha_id] : null,
        ab = !!SES && SES.id === x.id;
      return (
        `<div class="sesi${ab ? ' on' : ''}"><button class="sesib" data-a="sesvolta" data-v="${esc(x.id)}">${fc ? avFicha(fc) : `<span class="av ic" aria-hidden="true">${x.souMestre ? '👑' : '🎲'}</span>`}<span` +
        ` class="sesit">` +
        `<b>${esc(x.nome || 'Mesa')}</b><small>${x.souMestre ? 'Você é o mestre' : 'Jogador'}${fc ? ' · ' + esc(fc.nome || 'Sem nome') : x.souMestre ? '' : ' · sem personagem'}</small>` +
        `<small>Código <span class="sescod">${esc(x.id)}</span></small></span><span class="sesab">${ab ? 'Voltar à mesa' : 'Abrir'}</span>` +
        `</button>${x.souMestre ? '' : `<button class="btn sm ghost" data-a="sesdeixar" data-v="${esc(x.id)}">Deixar a mesa</button>`}</div>`
      );
    }).join('') + nota
  );
}
const sesFichas = () =>
  Object.values(fichas)
    .filter(f => !f.deleted && mundoDe(f) === modoSis() && f.id !== RO_ID && f.dono === ME)
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
/* lista das mesas de que a pessoa participa: não fecha a mesa aberta, só mostra todas */
function renderSessoes() {
  $('#v-sessao').innerHTML = '';
  sesListaEm($('#v-sessoes'));
}
function sesListaEm(el) {
  const topo = `<section class="sum"><div><h1>Sessões</h1><div class="sub">As mesas de que você participa</div></div></section>`;
  if (!window.NUVEM || !window.NUVEM.url) {
    el.innerHTML = topo + ('<div class="info">Sessões funcionam no site com contas (Supabase). Nesta versão não ' + 'há banco de dados conectado.</div>');
    return;
  }
  if (!SB || !SBuser) {
    el.innerHTML =
      topo +
      ('<div class="info">Entre na sua conta para ver as suas mesas.<br><button class="btn ' +
        'sm pri" data-a="conta" style="margin-top:8px">Entrar</button></div>');
    return;
  }
  const ops = v =>
    `<option value="">${v}</option>${sesFichas()
      .map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`)
      .join('')}`;
  el.innerHTML =
    topo +
    (`${sesMsg ? `<div class="info" style="border-left:4px solid var(--acc);margin-bottom:12px">${esc(sesMsg)}</div>` : ''}
  <div class="sesl"` +
      ` id="sesLst">${minhasMesasHTML()}</div>
  <div class="cols" style="margin-top:20px">` +
      (`<div class="card"><h3>Entrar com um código</h3><div><label for="ses-c">Código da mesa</label><input id="ses-c" placeholder="Ex.: K7Q2MZ"` +
        ` autocomplete="off" autocapitalize="characters" value="${esc(sesCodIn)}" style="text-transform:uppercase;letter-spacing:2px">`) +
      `</div>
   <div><label for="ses-f">Personagem que você vai usar</label><select id="ses-f">${ops('Nenhum (só assistir)')}</select>` +
      (`</div>
   <label class="row" style="gap:8px;margin-top:10px;cursor:pointer;flex-wrap:nowrap"><input type="checkbox" id="ses-pv" style="width:20px;min-height:20px;flex:none">` +
        ` Abrir a minha ficha para a mesa toda ver</label>`) +
      (`<p class="mute" style="font-size:13px;margin:4px 0 0">Sem marcar, só você e o mestre veem. Dá para mudar depois.</p>
   <button class="btn` +
        ` pri" data-a="sesentrar" style="margin-top:10px">Entrar</button>`) +
      (`</div>
  <div class="card"><h3>Criar uma mesa</h3><div><label for="ses-n">Nome da mesa</label><input id="ses-n" placeholder="Ex.: Mesa` +
        ` de sexta, Campanha da Glu">`) +
      `</div>
   <div><label for="ses-f2">Seu personagem (opcional)</label><select id="ses-f2">${ops('Nenhum (só mestrar)')}</select>` +
      `</div>
   <button class="btn pri" data-a="sescriar" style="margin-top:10px">Criar mesa</button><p class="mute" style="font-size:14px;margin:8px 0 0">${
     modoSis() === 'cpr'
       ? 'Você vira o mestre. Só entram personagens de Cyberpunk RED.'
       : 'Você vira o mestre e escolhe as regras no passo seguinte (dá para mudar depois). Só entram personagens de ' + esc(sistemaAtual().nome) + '.'
   }</p></div>` +
      `</div>`);
  sesMsg = '';
}
function sesVaiLista() {
  if (location.hash === '#sessoes') renderSessoes();
  else location.hash = 'sessoes';
}
function renderSessao(soft) {
  const el = $('#v-sessao');
  if (view === 'sessoes') {
    if (!soft) renderSessoes();
    return;
  }
  if (soft && SES && $('#mapa')) {
    mpToksRender();
    return;
  }
  if (soft && SES && sesAba === 'regras' && $('#v-sessao .alm')) return;
  if (soft && SES && sesAba === 'diario' && $('#dia')) {
    diaPinta();
    return;
  }
  if (soft && SES && ($('#sesFeed') || $('#sesImgs'))) {
    if ($('#sesFeed')) {
      $('#sesFeed').innerHTML = sesFeedHTML();
      $('#sesMesa').innerHTML = sesMesaHTML();
      if ($('#sesRg') && !sesCpr(SES)) $('#sesRg').innerHTML = rgHTML();
    }
    if ($('#sesImgs')) $('#sesImgs').innerHTML = imgGradeHTML();
    return;
  }
  const topo =
    `<div class="row" style="margin:18px 0 8px;align-items:center;gap:10px"><a class="btn sm ghost" href="#sessoes">← Sessões</a>` +
    `<h2 style="margin:0">Sessão</h2></div>`;
  if (!SES || !SB || !SBuser) {
    $('#v-sessoes').innerHTML = '';
    sesListaEm(el);
    return;
  }
  const minhas = sesFichas();
  const eu = sesMembros.find(m => m.user_id === SBuser.id) || {};
  const CPM = sesCpr(SES),
    ddM = SES.souMestre
      ? '<details class="dd"><summary class="btn sm ghost" aria-label="Mais opções da mesa">⋯</summary><div ' +
        'class="ddm"><button class="btn sm ghost" data-a="sfxabre">🔊 Efeitos sonoros</button>' +
        (CPM ? '' : '<button class="btn sm ghost" data-a="rgedita">📜 Regras da mesa</button>') +
        ('<button class="btn sm ghost" data-a="mesaperso">🎨 Personalizar a mesa</button><button ' +
          'class="btn sm ghost" data-a="sesfim" style="color:var(--acc)">⛔ Encerrar a sessão</button></div></details>')
      : '',
    meuNome = (minhas.find(f => f.id === eu.ficha_id) || {}).nome;
  const compacto = sesAba === 'mapa' && !MP.topoAb;
  el.innerHTML =
    (compacto ? '' : topo) +
    (compacto
      ? `<div class="card sescomp"><a class="btn sm ghost" href="#sessoes" aria-label="Voltar para as sessões" title="Voltar para as sessões"` +
        ` style="padding:0 10px">←</a>` +
        `<div style="min-width:0;flex:1"><div class="sn">${esc(SES.nome)}</div><div class="sc">Código <b>${esc(SES.id)}</b>` +
        (`<span>${meuNome ? ' · ' + esc(meuNome) : ''}${SES.souMestre ? ' · mestre' : ''}</span></div></div><button class="btn sm pri" data-a="sescopia"` +
          ` title="Copiar convite" aria-label="Copiar convite">🔗<span class="frx"> Convite</span>`) +
        (`</button><button class="btn sm ghost" data-a="sessair" title="Fecha a mesa nesta tela. Você continua membro.">Sair</button>${ddM}<button` +
          ` class="btn sm ghost" data-a="sestopo" aria-label="Mostrar detalhes da mesa" title="Mostrar detalhes (trocar personagem)">▾</button>`) +
        `</div>`
      : `<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">` +
        (`<div style="min-width:0"><h3 style="margin:0;overflow-wrap:anywhere">${esc(SES.nome)}</h3><p class="mute" style="margin:4px 0 0;font-size:14px">Código:` +
          ` <b style="letter-spacing:2px;color:var(--ink)">${esc(SES.id)}</b>${SES.souMestre ? ' · você é o mestre' : ''}</p>`) +
        `</div><div class="row" style="gap:6px"><button class="btn sm pri" data-a="sescopia">Copiar convite</button>` +
        `<button class="btn sm ghost" data-a="sessair" title="Fecha a mesa nesta tela. Você continua membro e volta pela lista de sessões.">Sair</button>${ddM}${sesAba === 'mapa' ? '<button class="btn sm ghost" data-a="sestopo" aria-label="Recolher" title="Recolher">▴</button>' : ''}</div>` +
        `</div>
  <div class="mini" style="margin-top:10px"><div><label for="ses-mf">Seu personagem nesta sessão</label>` +
        `<select id="ses-mf" data-sesf><option value="">Nenhum (só assistir)</option>${minhas.map(f => `<option value="${esc(f.id)}"${f.id === eu.ficha_id ? ' selected' : ''}>${esc(f.nome || 'Sem nome')}</option>`).join('')}</select>` +
        `</div></div></div>`) +
    (`
 <div class="seg sesabas" role="tablist" aria-label="Seções da sessão" style="margin:14px 0 4px"><button role="tab" data-a="sesaba"` +
      ` data-v="mesa" aria-selected="${sesAba === 'mesa'}" class="${sesAba === 'mesa' ? 'on' : ''}">Mesa</button>` +
      `<button role="tab" data-a="sesaba" data-v="mapa" aria-selected="${sesAba === 'mapa'}" class="${sesAba === 'mapa' ? 'on' : ''}">Mapa</button>` +
      `<button role="tab" data-a="sesaba" data-v="imagens" aria-selected="${sesAba === 'imagens'}" class="${sesAba === 'imagens' ? 'on' : ''}">Imagens${sesImgNovas ? ` <span class="badge">${sesImgNovas}</span>` : ''}</button>` +
      `<button role="tab" data-a="sesaba" data-v="diario" aria-selected="${sesAba === 'diario'}" class="${sesAba === 'diario' ? 'on' : ''}">Diário</button>` +
      `<button role="tab" data-a="sesaba" data-v="regras" aria-selected="${sesAba === 'regras'}" class="${sesAba === 'regras' ? 'on' : ''}">Regras</button>` +
      `</div>
 ${
   sesAba === 'regras'
     ? `<div class="card" style="margin:12px 0 0"><h3>Almanaque de regras${CPM ? ' · Cyberpunk RED' : ''}</h3>${almHTML()}</div>`
     : sesAba === 'diario'
       ? diaHTML()
       : sesAba === 'imagens'
         ? imgAbaHTML()
         : sesAba === 'mapa'
           ? mapaAbaHTML()
           : `<div id="sesRg">${CPM ? '' : rgHTML()}</div><h3 style="margin:16px 0 8px">Na mesa</h3><div class="sesmesa" id="sesMesa">${sesMesaHTML()}</div>
` +
             ` <div class="cols sescols" style="margin-top:16px;align-items:start">` +
             `<div class="card" style="margin:0"><h3 style="margin:0 0 8px">Chat</h3>${chatBoxHTML('sesChatL')}</div>
 <div class="card" style="margin:0">` +
             (`<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">Rolagens</h3>${SES.souMestre ? '<button class="btn sm ghost" data-a="seslimpa">Limpar</button>' : ''}</div>
` +
               `  <label class="row" style="gap:8px;cursor:pointer;margin:8px 0">`) +
             (`<input type="checkbox" data-a="sessec"${sesSecreto ? ' checked' : ''} style="width:20px;min-height:20px"> Rolar escondido (só o mestre` +
               ` vê)</label>
  <p class="mute" style="font-size:13px;margin:0 0 8px">Role pela sua ficha ou pela bandeja de dados: tudo aparece aqui` +
               ` e para a mesa. Atualiza a cada poucos segundos.</p>
  <div class="sesfeed" id="sesFeed">${sesFeedHTML()}</div>`) +
             `</div></div>`
 }`);
  mesaAplica();
  if (sesAba === 'imagens') sesImgNovas = 0;
  if (sesAba === 'mapa') {
    mpMontar();
    setTimeout(auraPub, 2500);
  }
  const cl = $('#sesChatL');
  if (cl) {
    cl.scrollTop = cl.scrollHeight;
    cl.dataset.ini = '1';
  }
  sesNaoLidas = 0;
}

/* ---------- almanaque de regras ---------- */
const ALM = { q: '', ed: '', cat: '', ab: new Set(), L: null };
const ALM_IC = { d20: '🎲', sword: '⚔', bolt: '⚡', target: '🎯', heart: '❤', mask: '🎭', wand: '✨', map: '🗺', user: '👤' };
/* numa mesa de Cyberpunk (ou no modo Cyberpunk) o almanaque é o de Cyberpunk RED */
const almCpr = () => modoSis() === 'cpr';
// no SW5e: as regras de 2014 do D&D sem o tema Magia (poderes usam pontos) e com o que o SW5e muda (almanaque_sw5e.js)
const almSw = () => modoSis() === 'sw5e';
function almTexto() {
  if (almCpr()) return window.ALMTX_CPR || '';
  const base = window.ALMTX || '';
  if (!almSw()) return base;
  const semMagia = base.replace(/^## Magia\|[^\n]*\n[\s\S]*?(?=^## )/m, '');
  return semMagia + '\n' + (window.ALMTX_SW || '');
}
function almLe() {
  const cp = modoSis();
  if (ALM.L && ALM.Lcp === cp) return ALM.L;
  ALM.Lcp = cp;
  ALM.ab.clear();
  const L = [];
  let g = '',
    ic = '',
    e = null;
  almTexto()
    .split('\n')
    .forEach(l => {
      if (l.startsWith('## ')) {
        [g, ic] = l.slice(3).split('|');
        return;
      }
      if (l.startsWith('# ')) {
        const [n, k] = l.slice(2).split(' ~ ');
        e = { i: L.length, n, k: k || '', g, ic, tx: [], ver: [] };
        L.push(e);
        return;
      }
      if (!e || !l.trim()) return;
      if (l.startsWith('> ')) {
        e.ver = l
          .slice(2)
          .split(';')
          .map(x => x.trim());
        return;
      }
      const m = l.match(/^@(14|24) (.*)$/);
      e.tx.push(m ? [m[1], m[2]] : ['', l]);
    });
  L.forEach(e => {
    e.bn = semAc(e.n);
    e.bk = semAc(e.k);
    e.b24 = semAc(
      e.tx
        .filter(x => x[0] !== '14')
        .map(x => x[1])
        .join(' ')
    );
    e.b14 = semAc(
      e.tx
        .filter(x => x[0] !== '24')
        .map(x => x[1])
        .join(' ')
    );
    e.dif = e.tx.some(x => x[0]);
  });
  return (ALM.L = L);
}
/* edição de partida: a da ficha de quem abriu; o mestre segue a maioria da mesa */
function almEd() {
  if (almCpr()) return '24';
  if (almSw()) return '14'; // SW5e usa as regras de 2014
  if (ALM.ed) return ALM.ed;
  const f = SES && minhaFicha();
  if (f) return f.sis === '2014' ? '14' : '24';
  const n = SES ? sesMembros.filter(m => (m.ficha || {}).sis === '2014').length : 0;
  return n && n * 2 > sesMembros.filter(m => m.ficha).length ? '14' : '24';
}
const almNeg = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function almCorpo(e, ed) {
  const L = e.tx.filter(x => !x[0] || x[0] === ed);
  let h = '',
    ul = 0,
    tb = null;
  const fim = () => {
    if (ul) {
      h += '</ul>';
      ul = 0;
    }
    if (tb) {
      h +=
        `<div class="almt"><table class="mdt">${tb.map((r, i) => `<tr>${r.map(c => (i ? `<td>${almNeg(c)}</td>` : `<th>${almNeg(c)}</th>`)).join('')}</tr>`).join('')}</table>` +
        `</div>`;
      tb = null;
    }
  };
  L.forEach(([q, l]) => {
    if (l.startsWith('|')) {
      if (ul) fim();
      const r = l
        .split('|')
        .slice(1, -1)
        .map(x => x.trim());
      if (tb && tb[0].length !== r.length) fim();
      (tb = tb || []).push(r);
      return;
    }
    if (tb) fim();
    if (l.startsWith('- ')) {
      if (!ul) {
        h += '<ul>';
        ul = 1;
      }
      h += `<li>${almNeg(l.slice(2))}</li>`;
      return;
    }
    fim();
    h += `<p>${almNeg(l)}</p>`;
  });
  fim();
  if (e.dif && !almSw())
    h +=
      `<p class="almd">Texto das regras de 20${ed}. <button class="almln" data-a="almed" data-v="${ed === '24' ? '14' : '24'}">Ver como é em` +
      ` 20${ed === '24' ? '14' : '24'}</button>` +
      `</p>`;
  if (e.ver.length)
    h += `<p class="almv">Veja também: ${e.ver.map(n => `<button class="almln" data-a="almver" data-v="${esc(n)}">${esc(n)}</button>`).join(' ')}</p>`;
  return h;
}
/* todas as palavras precisam aparecer; título vale mais que sinônimo, e sinônimo mais que o texto */
function almBusca(q, ed) {
  const P = semAc(q)
    .split(/[^a-z0-9']+/)
    .filter(x => x && !/^(de|da|do|das|dos|e|o|a|os|as|em|no|na|um|uma|com|como|que|para|pra|por|eu|ao|posso|funciona)$/.test(x))
    .map(x => (x.length > 4 ? x.replace(/(oes|aes)$/, '').replace(/s$/, '') : x));
  if (!P.length) return null;
  const ini = (t, w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, '.')).test(t);
  return almLe()
    .map(e => {
      let p = 0;
      const b = ed === '14' ? e.b14 : e.b24;
      for (const w of P) {
        const v = ini(e.bn, w) ? 12 : ini(e.bk, w) ? 7 : ini(b, w) ? 2 : w.length > 3 && (e.bn + ' ' + e.bk).includes(w) ? 1 : 0;
        if (!v) return null;
        p += v;
      }
      if (e.bn === semAc(q).trim()) p += 20;
      else if (e.bn.startsWith(P[0])) p += 3;
      return { e, p };
    })
    .filter(Boolean)
    .sort((a, b) => b.p - a.p || a.e.i - b.e.i)
    .map(x => x.e);
}
const almItem = (e, ed, ab, g) =>
  `<details class="almi" data-almi="${e.i}"${ab ? ' open' : ''}><summary><b>${esc(e.n)}</b>${g ? `<small>${esc(e.g)}</small>` : ''}</summary>` +
  `<div class="almc">${almCorpo(e, ed)}</div></details>`;
function almLista() {
  const ed = almEd(),
    L = almLe(),
    A_ = almBusca(ALM.q, ed);
  if (A_)
    return A_.length
      ? `<p class="mute almn">${A_.length === 1 ? '1 regra encontrada' : A_.length + ' regras encontradas'}</p>${A_.map((e, i) => almItem(e, ed, ALM.ab.has(e.i) || A_.length === 1 || (i === 0 && A_[0].bn.startsWith(semAc(ALM.q).trim())), 1)).join('')}`
      : `<div class="almz"><b>Nada encontrado para “${esc(ALM.q)}”.</b><p class="mute">Tente uma palavra só, como “agarrar”, “descanso” ou “cobertura”.` +
          ` Nomes em inglês também funcionam.</p>` +
          `</div>`;
  const G = [...new Set(L.map(e => e.g))].filter(g => !ALM.cat || g === ALM.cat);
  return G.map(g => {
    const M = L.filter(e => e.g === g);
    return `<section class="alms"><h4>${ALM_IC[M[0].ic] || ''} ${esc(g)}</h4>${M.map(e => almItem(e, ed, ALM.ab.has(e.i))).join('')}</section>`;
  }).join('');
}
const almTemas = () => {
  const L = almLe();
  return [['', 'Tudo', L.length], ...[...new Set(L.map(e => e.g))].map(g => [g, g, L.filter(e => e.g === g).length])]
    .map(
      ([v, n, q]) =>
        `<button class="${ALM.cat === v && !ALM.q ? 'on' : ''}" data-a="almcat" data-v="${esc(v)}" aria-pressed="${ALM.cat === v && !ALM.q}">${esc(n)} <small>${q}</small>` +
        `</button>`
    )
    .join('');
};
const almEdHTML = () =>
  almCpr() || almSw()
    ? ''
    : ['24', '14']
        .map(v => `<button data-a="almed" data-v="${v}" class="${almEd() === v ? 'on' : ''}" aria-pressed="${almEd() === v}">20${v}</button>`)
        .join('');
function almHTML() {
  return (
    `<div class="alm"><div class="almtopo"><input type="search" class="almq" value="${esc(ALM.q)}" placeholder="${almCpr() ? 'Buscar uma regra: esquivar, cobertura, disparo automático…' : 'Buscar uma regra: agarrar, cobertura, concentração…'}"` +
    ` aria-label="Buscar uma regra" autocomplete="off">` +
    `<div class="seg almed" role="group" aria-label="Edição das regras"${almCpr() || almSw() ? ' hidden' : ''}>${almEdHTML()}</div>` +
    `</div><div class="almg"><nav class="almnav" aria-label="Temas">${almTemas()}</nav><div class="almr" aria-live="polite">${almLista()}</div>` +
    `</div></div>`
  );
}
function almPinta() {
  document.querySelectorAll('.alm').forEach(a => {
    a.querySelector('.almr').innerHTML = almLista();
    a.querySelector('.almnav').innerHTML = almTemas();
    a.querySelector('.almed').innerHTML = almEdHTML();
  });
}
function almAbre(q) {
  if (q !== undefined) {
    ALM.q = q;
    ALM.cat = '';
  }
  modal(
    `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><h3 style="margin:0">📖 Almanaque de regras</h3>` +
      `<button class="x" data-a="fechamodal" aria-label="Fechar">×</button></div>${almHTML()}`
  );
  $('#modalroot .modal>div').classList.add('almw');
  if (matchMedia('(pointer:coarse)').matches && document.activeElement) document.activeElement.blur();
}
let almTm = 0;
document.addEventListener('input', e => {
  if (!e.target.classList || !e.target.classList.contains('almq')) return;
  ALM.q = e.target.value;
  clearTimeout(almTm);
  almTm = setTimeout(() => {
    ALM.ab.clear();
    almPinta();
  }, 120);
});
document.addEventListener(
  'toggle',
  e => {
    const i = e.target.dataset && e.target.dataset.almi;
    if (i === undefined) return;
    e.target.open ? ALM.ab.add(+i) : ALM.ab.delete(+i);
  },
  true
);

/* ---------- tema da mesa e imagens ---------- */
let sesImgSemTit = false,
  imgQ = '',
  sesImgs = [],
  sesImgLast = 0,
  sesImgOff = false,
  sesImgNovas = 0,
  sesAba = 'mesa',
  imgCache = {},
  mtNovo = {};
const CORES_MESA = ['#b3263a', '#c2410c', '#b7791f', '#2f855a', '#0f766e', '#2563eb', '#6d28d9', '#be185d', '#475569'];
function imgComprime(file, max, q) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, max / Math.max(im.width, im.height)),
          cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * sc));
        cv.height = Math.max(1, Math.round(im.height * sc));
        const cx = cv.getContext('2d');
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, cv.width, cv.height);
        cx.drawImage(im, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL('image/jpeg', q));
      };
      im.onerror = () => no(new Error('Não foi possível abrir essa imagem.'));
      im.src = r.result;
    };
    r.onerror = () => no(r.error);
    r.readAsDataURL(file);
  });
}
async function imgGrande(file) {
  let u = await imgComprime(file, 1600, 0.82);
  if (u.length > 2300000) u = await imgComprime(file, 1200, 0.7);
  if (u.length > 2300000) u = await imgComprime(file, 900, 0.6);
  return u;
}
async function mesaFundoPuxa() {
  if (!SES || SES.semTema) return;
  try {
    const r = await SB.from('sessoes').select('fundo').eq('id', SES.id).maybeSingle();
    if (!r.error && r.data) SES.fundo = r.data.fundo || null;
  } catch (e) {}
}
async function mesaTemaChk() {
  if (!SES || SES.semTema) return;
  try {
    const r = await SB.from('sessoes').select('tema,tema_v').eq('id', SES.id).maybeSingle();
    if (r.error || !r.data || !SES) return;
    if (+r.data.tema_v !== +SES.tema_v) {
      const a = { x: rgXp(SBuser.id), n: rgNivel(SBuser.id) },
        fv = temaFv(SES);
      SES.tema = r.data.tema || {};
      SES.tema_v = r.data.tema_v;
      if (temaFv(SES) !== fv) await mesaFundoPuxa();
      mesaAplica();
      rgMudou(a);
      if (view === 'sessao' && sesAba === 'mesa') renderSessao(true);
    }
  } catch (e) {}
}
function mesaAplica() {
  const el = $('#v-sessao');
  let bg = $('#mesaFundo');
  const t = (SES && SES.tema) || {},
    on = !!(SES && view === 'sessao');
  if (el) {
    if (on && t.cor) corPoe(el.style, t.cor);
    else {
      el.style.removeProperty('--acc');
      el.style.removeProperty('--accInk');
    }
  }
  if (on && SES.fundo) {
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'mesaFundo';
      bg.setAttribute('aria-hidden', 'true');
      document.body.prepend(bg);
    }
    const e = Math.max(0, Math.min(95, t.esc === undefined ? 60 : +t.esc));
    bg.style.backgroundImage = `linear-gradient(color-mix(in srgb,var(--bg) ${e}%,transparent),color-mix(in srgb,var(--bg) ${e}%,transparent)),url("${SES.fundo}")`;
    bg.hidden = false;
  } else if (bg) bg.hidden = true;
}
function mesaModalHTML() {
  const t = (SES && SES.tema) || {},
    cor = t.cor || '#b3263a',
    fu = mtNovo.fundo !== undefined ? mtNovo.fundo : SES.fundo;
  return (
    `<h3>Personalizar mesa</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Vale para todos que estão na sessão.</p>
 <label>Cor da mesa</label>` +
    (`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${CORES_MESA.map(c => `<button class="mtcor${c === cor ? ' on' : ''}" data-a="mtcor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<input` +
      ` type="color" id="mt-c" value="${esc(cor)}" aria-label="Outra cor" style="width:44px;height:36px;padding:2px;min-height:36px">`) +
    (`</div>
 <label style="margin-top:12px">Imagem de fundo</label><div id="mt-pv" style="height:120px;border-radius:12px;border:1px solid` +
      ` var(--line);background:${fu ? `center/cover url("${fu}")` : 'var(--bg)'};display:grid;place-items:center;color:var(--mute);font-size:14px">${fu ? '' : 'Sem imagem'}</div>
` +
      ` <div class="row" style="gap:8px;margin-top:8px">`) +
    `<label class="btn sm" style="cursor:pointer">Escolher imagem<input type="file" id="mt-f" accept="image/*" hidden>` +
    (`</label>${fu ? '<button class="btn sm ghost" data-a="mtsemfundo">Remover imagem</button>' : ''}</div>
 <label for="mt-e" style="margin-top:12px">Escurecer` +
      ` o fundo (para ler melhor): <b id="mt-ev">${t.esc === undefined ? 60 : +t.esc}%</b>`) +
    (`</label><input type="range" id="mt-e" min="0" max="90" step="5" value="${t.esc === undefined ? 60 : +t.esc}" style="width:100%">
 <p` +
      ` class="mute" id="mt-st" style="font-size:13px;margin:6px 0 0">`) +
    `</p>
 <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="mtsalva">Salvar</button></div>`
  );
}
async function sesPuxaImg(ini) {
  if (!SES || sesImgOff) return;
  const mk = () => {
    const q = SB.from('sessao_imagens')
      .select('id,user_id,nick,legenda,mini,criada' + (sesImgSemTit ? '' : ',titulo'))
      .eq('sessao', SES.id);
    return ini ? q.order('id', { ascending: false }).limit(60) : q.gt('id', sesImgLast).order('id', { ascending: true }).limit(30);
  };
  let r;
  try {
    r = await mk();
    if (r && r.error && !sesImgSemTit && /titulo/i.test(r.error.message || '')) {
      sesImgSemTit = true;
      r = await mk();
    }
  } catch (e) {
    return;
  }
  if (!r || !SES) return;
  if (r.error) {
    if (/sessao_imagens|relation|does not exist|schema cache/i.test(r.error.message || '')) sesImgOff = true;
    return;
  }
  const L = (r.data || []).filter(x => +x.id > sesImgLast).sort((a, b) => a.id - b.id);
  if (!L.length) return;
  L.forEach(x => {
    sesImgLast = Math.max(sesImgLast, +x.id);
    sesImgs.unshift(x);
  });
  sesImgs = sesImgs.slice(0, 120);
  if (!ini) {
    const out = L.filter(x => x.user_id !== SBuser.id);
    if (out.length && !(view === 'sessao' && sesAba === 'imagens')) {
      sesImgNovas += out.length;
      if (view === 'sessao' && sesAba === 'mapa') {
        const b = document.querySelector('[data-a=sesaba][data-v=imagens]');
        if (b) b.innerHTML = 'Imagens <span class="badge">' + sesImgNovas + '</span>';
      }
      const m = out[out.length - 1];
      const el = sesAvisoEl();
      el.innerHTML = `🖼 <b>${esc(m.nick || 'Jogador')}</b> enviou ${out.length > 1 ? out.length + ' imagens' : 'uma imagem'}${m.legenda ? ': ' + esc(String(m.legenda).slice(0, 80)) : ''}`;
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 6000);
      if (view === 'sessao' && sesAba !== 'mapa') {
        renderSessao();
        return;
      }
    }
  }
  if (view === 'sessao') renderSessao(true);
}
const semAc = t =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
async function imgTitCheca() {
  if (!SES) return;
  try {
    const r = await SB.from('sessao_imagens').select('id,titulo').eq('sessao', SES.id).limit(1);
    if (r && !r.error) {
      sesImgSemTit = false;
      await imgMetaAtualiza();
      if (view === 'sessao' && sesAba === 'imagens') renderSessao();
    }
  } catch (e) {}
}
async function imgMetaAtualiza() {
  if (!SES || sesImgOff || sesImgSemTit || !sesImgs.length) return;
  try {
    const r = await SB.from('sessao_imagens')
      .select('id,titulo,legenda')
      .eq('sessao', SES.id)
      .in(
        'id',
        sesImgs.map(x => +x.id)
      );
    if (r.error || !r.data) return;
    let mud = false;
    r.data.forEach(d => {
      const x = sesImgs.find(y => +y.id === +d.id);
      if (x && (x.titulo !== d.titulo || x.legenda !== d.legenda)) {
        x.titulo = d.titulo;
        x.legenda = d.legenda;
        mud = true;
      }
    });
    if (mud && $('#sesImgs')) $('#sesImgs').innerHTML = imgGradeHTML();
  } catch (e) {}
}
function imgGradeHTML() {
  const q = semAc(imgQ).trim(),
    L = q ? sesImgs.filter(x => semAc((x.titulo || '') + ' ' + (x.legenda || '') + ' ' + (x.nick || '')).includes(q)) : sesImgs;
  if (q && !L.length) return '<p class="mute" style="margin:0">Nenhuma imagem com esse título.</p>';
  return L.length
    ? L.map(
        x =>
          `<button class="imgcard" data-a="imgver" data-v="${x.id}" aria-label="Abrir imagem ${x.titulo ? esc(x.titulo) + ' ' : ''}de ${esc(x.nick || 'Jogador')}${x.legenda ? ': ' + esc(x.legenda) : ''}">` +
          `<img src="${x.mini}" alt="" loading="lazy"><span>${x.titulo ? `<b style="display:block;overflow-wrap:anywhere">${esc(x.titulo)}</b>` : ''}${x.titulo ? esc(x.nick || 'Jogador') : `<b>${esc(x.nick || 'Jogador')}</b>`}${x.legenda ? ' · ' + esc(x.legenda) : ''}<small>${sesHora(x.criada)}</small>` +
          `</span></button>`
      ).join('')
    : '<p class="mute" style="margin:0">Nenhuma imagem ainda. Mande mapas, retratos, cenas ' + 'ou o que quiser mostrar à mesa.</p>';
}
function imgAbaHTML() {
  if (sesImgOff)
    return (
      '<div class="info" style="margin-top:12px">As imagens ainda não foram ativadas no ' +
      'banco. Peça para quem cuida do Supabase rodar o arquivo <b>supabase_mesa.sql</b>.</div>'
    );
  return (
    `<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Mandar imagem</h3><input id="si-t" maxlength="120" placeholder="Título` +
    ` (opcional)" aria-label="Título da imagem" style="margin-bottom:8px">` +
    `<div class="expr"><input id="si-l" maxlength="300" placeholder="Legenda (opcional)" aria-label="Legenda da imagem">` +
    `<label class="btn pri" style="cursor:pointer">Escolher imagem<input type="file" id="si-f" accept="image/*" multiple hidden>` +
    `</label></div><p class="mute" id="si-st" style="font-size:13px;margin:6px 0 0">A imagem é reduzida antes de enviar para ficar leve.</p>` +
    (`</div>
 <input id="si-q" type="search" value="${esc(imgQ)}" placeholder="🔎 Pesquisar pelo título" aria-label="Pesquisar imagens pelo` +
      ` título" style="margin-top:12px">${sesImgSemTit ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${SES && SES.souMestre ? 'O banco ainda não tem a coluna de título: rode o arquivo <b>supabase_imagens_titulo.sql</b> ' + 'no Supabase. Até lá o título vai junto da legenda e a edição fica desligada.' : 'O mestre ainda precisa ativar os títulos no banco. Até lá o título vai junto da legenda.'}</p>` : ''}
` +
      ` <div class="imggrid" id="sesImgs">${imgGradeHTML()}</div>`)
  );
}
async function imgEnvia(files) {
  if (!SES || !files.length) return;
  const st = $('#si-st'),
    leg = ($('#si-l') || {}).value || '',
    tit = (($('#si-t') || {}).value || '').trim().slice(0, 120);
  let ok = 0;
  for (const fl of files) {
    try {
      if (st) st.textContent = `Enviando ${ok + 1} de ${files.length}…`;
      const img = await imgGrande(fl),
        mini = await imgComprime(fl, 360, 0.7);
      const r = await SB.from('sessao_imagens').insert({
        sessao: SES.id,
        user_id: SBuser.id,
        nick: sesNick(),
        legenda:
          (sesImgSemTit && tit ? [tit + (files.length > 1 ? ' ' + (ok + 1) : ''), leg.trim()].filter(Boolean).join(' — ') : leg.trim()).slice(0, 300) || null,
        mini,
        img,
        ...(tit && !sesImgSemTit ? { titulo: files.length > 1 ? tit + ' ' + (ok + 1) : tit } : {})
      });
      if (r && r.error) throw r.error;
      ok++;
    } catch (e) {
      if (/sessao_imagens|relation|does not exist|schema cache/i.test((e && e.message) || '')) {
        sesImgOff = true;
        renderSessao();
        return;
      }
      if (st) st.textContent = 'Não foi possível enviar: ' + ((e && e.message) || e);
      return;
    }
  }
  if ($('#si-l')) $('#si-l').value = '';
  if ($('#si-t')) $('#si-t').value = '';
  if (st) st.textContent = ok > 1 ? ok + ' imagens enviadas.' : 'Imagem enviada.';
  await sesPuxaImg();
}
async function imgVer(id) {
  const x = sesImgs.find(y => +y.id === +id);
  if (!x) return;
  modal(
    `<div id="iv-h"><h3 style="overflow-wrap:anywhere;margin-bottom:2px">${esc(x.titulo || x.legenda || 'Imagem')}</h3>${x.titulo && x.legenda ? `<p style="margin:0 0 4px;overflow-wrap:anywhere">${esc(x.legenda)}</p>` : ''}</div>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">Enviada por <b>${esc(x.nick || 'Jogador')}</b> · ${sesHora(x.criada)}</p>` +
      (`<div id="iv-c" style="display:grid;place-items:center;min-height:160px"><img src="${x.mini}" alt="${esc(x.legenda || 'Imagem da sessão')}"` +
        ` style="max-width:100%;max-height:70vh;border-radius:10px;filter:blur(2px)">`) +
      (`</div>
  <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap">${x.user_id === SBuser.id || SES.souMestre ? `<button class="btn ghost" data-a="imgdel" data-v="${x.id}" style="color:var(--acc)">Apagar</button><button class="btn ghost" data-a="imged"` + ` data-v="${x.id}">✎ Editar título e legenda</button>` : ''}${SES.souMestre && !SES.semTema ? `<button class="btn ghost" data-a="imgfundo" data-v="${x.id}">Usar como fundo da mesa</button>` : ''}<a` +
        ` class="btn" id="iv-d" download="imagem-sessao-${x.id}.jpg" hidden>Baixar</a>`) +
      `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
  );
  let u = imgCache[id];
  if (!u) {
    try {
      const r = await SB.from('sessao_imagens').select('img').eq('id', +id).maybeSingle();
      if (r.error || !r.data) throw 0;
      u = imgCache[id] = r.data.img;
    } catch (e) {
      const c = $('#iv-c');
      if (c) c.insertAdjacentHTML('beforeend', '<p class="mute">Não foi possível carregar a imagem completa.</p>');
      return;
    }
  }
  const c = $('#iv-c img');
  if (c) {
    c.src = u;
    c.style.filter = '';
  }
  const d = $('#iv-d');
  if (d) {
    d.href = u;
    d.hidden = false;
  }
}
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'si-f' && t.files && t.files.length) {
    const L = [...t.files];
    t.value = '';
    imgEnvia(L);
  }
  if (t.id === 'mt-f' && t.files && t.files[0]) {
    const st = $('#mt-st');
    try {
      if (st) st.textContent = 'Preparando imagem…';
      mtNovo.fundo = await imgGrande(t.files[0]);
      const pv = $('#mt-pv');
      if (pv) {
        pv.style.background = `center/cover url("${mtNovo.fundo}")`;
        pv.textContent = '';
      }
      if (st) st.textContent = 'Imagem pronta. Clique em Salvar.';
    } catch (err) {
      if (st) st.textContent = err.message || 'Não foi possível abrir essa imagem.';
    }
  }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'fq') {
    fichaQ = e.target.value;
    renderHome();
    return;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'som-v') {
    SOM.vol = +e.target.value;
    try {
      localStorage.somVol = SOM.vol;
    } catch (_) {}
    somVolAplica();
    return;
  }
  if (e.target.id === 'tk-mq') {
    filtraMonstrosDoToken();
    return;
  }
  if (e.target.id === 'tk-sq') {
    srdFiltra(e.target, $('#tk-sl'));
    return;
  }
  if (e.target.id === 'tk-gq') {
    tkgFiltra();
    return;
  }
  if (e.target.id === 'of-sq') {
    srdFiltra(e.target, $('#of-sl'));
    return;
  }
  if (e.target.id === 'si-q') {
    imgQ = e.target.value;
    const g = $('#sesImgs');
    if (g) g.innerHTML = imgGradeHTML();
    return;
  }
  if (e.target.id === 'mt-e') {
    const v = $('#mt-ev');
    if (v) v.textContent = e.target.value + '%';
  }
  if (e.target.id === 'mt-c') document.querySelectorAll('.mtcor').forEach(b => b.classList.remove('on'));
});
