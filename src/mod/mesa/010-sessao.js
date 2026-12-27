/* ================= SESSÃO (mesa compartilhada) ================= */
let mensagensDaMesa = [];
let mesaChatUltimo = 0;
let mesaChatDesligado = false;
let mesaNaoLidas = 0;
let chatAberto = false;
function ligaTv(u) {
  document.body.classList.add('tv');
  const nada = () => {
      const r = { data: null, error: null },
        o = new Proxy(function () {}, { get: (_, k) => (k === 'then' ? (a, b) => Promise.resolve(r).then(a, b) : () => o), apply: () => o });
      return o;
    },
    f0 = SUPABASE.from.bind(SUPABASE);
  SUPABASE.from = t => {
    const q = f0(t);
    ['insert', 'update', 'upsert', 'delete'].forEach(k => {
      q[k] = nada;
    });
    return q;
  };
  usuarioLogado = { id: 'tv', email: '', user_metadata: { nick: 'TV' } };
  let sid = null;
  try {
    sid = localStorage.getItem(CHAVE_DA_SESSAO);
  } catch (e) {}
  const fim = ok => {
    view = 'sessao';
    abaDaSessao = 'mapa';
    MAPA.cheio = true;
    desenhaMesa();
    if (!ok) $('#v-sessao').innerHTML = '<p style="text-align:center;margin-top:30vh">Abra a sessão na outra janela e tente de novo.</p>';
    tvBarra();
    setInterval(tvBarra, 1000);
  };
  if (!sid) {
    fim(false);
    return;
  }
  abreMesa(sid).then(fim);
}
function tvBarra() {
  let elemento = $('#tvBar');
  if (!elemento) {
    elemento = document.createElement('div');
    elemento.id = 'tvBar';
    document.body.appendChild(elemento);
  }
  const iniciativa = SESSAO && objetoDaIniciativa(),
    on = !!(iniciativa && iniciativa.dados && iniciativa.dados.on),
    L = on ? entradasDaIniciativa().filter(e => !e.oculto) : [],
    i = L.findIndex(e => e.id === iniciativa.dados.vez),
    O = i < 0 ? L : [...L.slice(i), ...L.slice(0, i)],
    h = on
      ? `<span class="r">Rodada ${iniciativa.dados.r || 1}</span>` +
        O.slice(0, 7)
          .map((e, k) => `<span class="${k || i < 0 ? '' : 'on'}">${esc(e.dados.n || '?')}</span>`)
          .join('')
      : '';
  if (elemento._h !== h) {
    elemento.innerHTML = h;
    elemento._h = h;
  }
  elemento.hidden = !on;
}
function tvOuve(p) {
  if (!TV || !p) return;
  const mp = $('#mapa');
  if (!mp) return;
  if (p.fit) {
    MAPA.tvV = null;
    enquadraMapa();
    return;
  }
  if (!(p.w > 0 && isFinite(p.x) && isFinite(p.y))) return;
  MAPA.tvV = p;
  andAuto();
  tvMira();
}
function tvMira() {
  const p = MAPA.tvV,
    elemento = $('#mapa');
  if (!elemento) return;
  if (!p) {
    enquadraMapa();
    return;
  }
  const r = elemento.getBoundingClientRect(),
    q = Math.min(r.width / p.w, r.height / (p.h || p.w)),
    cl = Math.max(0.05, Math.min(6, q));
  MAPA.vw = { x: r.width / 2 - p.x * cl, y: r.height / 2 - p.y * cl, z: cl, ok: true };
  aplicaVista();
}
if (TV) addEventListener('resize', () => setTimeout(tvMira, 60));
let relogioDaTv = 0;
function mandaParaTv() {
  if (!MAPA.tvS || !SESSAO || !SESSAO.souMestre) return;
  clearTimeout(relogioDaTv);
  relogioDaTv = setTimeout(() => {
    const mp = $('#mapa');
    if (!mp) return;
    const r = mp.getBoundingClientRect(),
      a = pontoNoMapa(r.left, r.top),
      b = pontoNoMapa(r.right, r.bottom);
    mandaParaMesa('tv', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: b.x - a.x, h: b.y - a.y });
  }, 90);
}
const mesaLink = id => location.origin + location.pathname + '#sessao/' + id;
function mesaCodigo() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let x = '';
  for (let i = 0; i < 6; i++) x += a[sorteiaFace(a.length) - 1];
  return x;
}
function mesaFechaLocal() {
  limpaMapa();
  avisosNoMapa = [];
  SESSAO = null;
  imagensDaMesa = [];
  mesaImagemUltimo = 0;
  mesaImagemNovas = 0;
  setTimeout(mesaAplica);
  membrosDaMesa = [];
  rolagensDaMesa = [];
  ultimaRolagem = 0;
  mensagensDaMesa = [];
  mesaChatUltimo = 0;
  mesaNaoLidas = 0;
  chatAberto = false;
  setTimeout(desenhaBotaoDaMesa);
  clearInterval(relogioDaMesa);
  relogioDaMesa = null;
  if (!TV)
    try {
      localStorage.removeItem(CHAVE_DA_SESSAO);
    } catch (e) {}
}
/* trocarModo: abrir a mesa leva o site para o sistema dela. Ao recarregar a página com uma mesa guardada, só troca se a pessoa
   estiver na tela da mesa; na tela inicial o sistema escolhido por ela continua valendo */
/* trocar de mesa começa na aba Mesa; voltar para a mesma continua onde a pessoa estava */
let ultimaMesaAberta = '';
/* o celular descarta a página em segundo plano: ao voltar, a pessoa cai na mesma aba (no meio da luta, no mapa) */
const CHAVE_DA_ABA = 'forja.aba';
function guardaAbaDaMesa() {
  if (!SESSAO) return;
  try {
    sessionStorage.setItem(CHAVE_DA_ABA, SESSAO.id + '|' + abaDaSessao);
  } catch (e) {}
}
function voltaParaAAba() {
  try {
    const [mesa, aba] = (sessionStorage.getItem(CHAVE_DA_ABA) || '').split('|');
    if (mesa === SESSAO.id && aba) abaDaSessao = aba;
  } catch (e) {}
}
window.addEventListener('pagehide', guardaAbaDaMesa);
document.addEventListener('visibilitychange', () => document.hidden && guardaAbaDaMesa());
async function abreMesa(id, trocarModo = true) {
  try {
    let resposta = await SUPABASE.from('sessoes').select('id,nome,mestre,tema,tema_v').eq('id', id).maybeSingle();
    let semTema = false;
    if (resposta.error) {
      semTema = true;
      resposta = await SUPABASE.from('sessoes').select('id,nome,mestre').eq('id', id).maybeSingle();
    }
    if (resposta.error || !resposta.data) throw 0;
    SESSAO = { ...resposta.data, souMestre: resposta.data.mestre === usuarioLogado.id, semTema, fundo: null };
    if (!ultimaMesaAberta) voltaParaAAba();
    else if (ultimaMesaAberta !== SESSAO.id) abaDaSessao = 'mesa';
    ultimaMesaAberta = SESSAO.id;
    if (trocarModo && mundoDaMesa(SESSAO) !== modoDoSite()) {
      PERFIL.sis = mundoDaMesa(SESSAO);
      guardaPerfil();
    }
    limpaMapa();
    mapaSub();
    if (versaoDoFundo(SESSAO)) await mesaFundoPuxa();
    imagensDaMesa = [];
    mesaImagemUltimo = 0;
    mesaImagemDesligado = false;
    mesaImagemNovas = 0;
    await puxaImagens(true);
    try {
      localStorage.setItem(CHAVE_DA_SESSAO, SESSAO.id);
    } catch (e) {}
    rolagensDaMesa = [];
    ultimaRolagem = 0;
    await puxaMembros();
    if (!SESSAO) return false;
    await mesaBloqueioPuxa();
    if (!SESSAO) return false;
    await puxaRolagens(true);
    mensagensDaMesa = [];
    mesaChatUltimo = 0;
    mesaChatDesligado = false;
    await puxaChat(true);
    desenhaBotaoDaMesa();
    clearInterval(relogioDaMesa);
    relogioDaMesa = setInterval(() => {
      if (!SESSAO || document.hidden) return;
      if (horaDePuxarNovidades()) puxaNovidadesDaMesa();
      mapaPassa();
      passaObjetosDaMesa();
      if (Date.now() - relogioDosMembros > (MAPA.rt ? 60000 : 15000)) {
        puxaMembros();
        mesaTemaMarca();
      }
    }, 3000);
    return true;
  } catch (e) {
    mesaFechaLocal();
    return false;
  }
}
/* rolagens, mensagens e imagens dos outros. Com o canal ao vivo ligado, quem manda avisa (sinal "novo", 020-mapa-sessao.js) e elas chegam na
   hora; a consulta de tempos em tempos fica de reserva, para um aviso perdido. Sem o canal, ela é o único caminho e roda a cada 3 s */
const RESERVA_DAS_NOVIDADES = 12000;
let ultimaPuxada = 0;
const horaDePuxarNovidades = () => !MAPA.rt || Date.now() - ultimaPuxada >= RESERVA_DAS_NOVIDADES;
function puxaNovidadesDaMesa() {
  ultimaPuxada = Date.now();
  puxaRolagens();
  puxaChat();
  puxaImagens();
}
/* voltou para a aba: não espera a próxima volta do relógio */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && SESSAO && relogioDaMesa) puxaNovidadesDaMesa();
});
async function puxaRolagens(ini) {
  if (!SESSAO) return;
  const q = SUPABASE.from('sessao_rolagens').select('*').eq('sessao', SESSAO.id);
  let r;
  try {
    r = ini ? await q.order('id', { ascending: false }).limit(40) : await q.gt('id', ultimaRolagem).order('id', { ascending: true }).limit(50);
  } catch (e) {
    return;
  }
  if (!r || r.error || !SESSAO) return;
  const lista = (r.data || []).filter(x => +x.id > ultimaRolagem).sort((a, b) => a.id - b.id);
  if (!lista.length) return;
  lista.forEach(x => {
    ultimaRolagem = Math.max(ultimaRolagem, +x.id);
    rolagensDaMesa.unshift(x);
  });
  rolagensDaMesa = rolagensDaMesa.slice(0, 80);
  if (!ini) {
    const out = lista.filter(x => x.user_id !== usuarioLogado.id);
    // dados 3D: quem está na mesa vê os dados dos outros caindo (as rolagens secretas ficam de fora)
    out
      .filter(x => !x.secreta)
      .slice(-3)
      .forEach(x => dados3dMostra(x.det));
    if (TV) {
      const p = out.filter(x => !x.secreta);
      if (p.length) avisoDaMesa(p[p.length - 1]);
    } else if (view === 'sessao') chegouRolagem(out);
    else if (out.length) avisoDaMesa(out[out.length - 1]);
  }
  desenhaConversaNoMapa();
  if (view === 'sessao') desenhaMesa(true);
}
const PV_REGISTRADO = new Map();
function pvForcadoAplica(f, p) {
  f.pv = { ...(f.pv || {}), atual: +p.a || 0, temp: +p.t || 0 };
  if (p.ta) f.tfAtiva = p.ta;
  else delete f.tfAtiva;
  if (p.c !== undefined) f.conc = p.c;
  if (p.m) f.morte = p.m;
  /* espaços e usos: os outros apps precisam deles para saber quem pode reagir */ if (p.sl && typeof p.sl === 'object') f.slots = { ...p.sl };
  if (p.pu !== undefined) f.pactUsed = +p.pu || 0;
  if (p.rs && typeof p.rs === 'object') f.res = { ...p.rs };
}
async function puxaMembros() {
  if (!SESSAO) return;
  relogioDosMembros = Date.now();
  let resposta;
  try {
    resposta = await SUPABASE.rpc('membros_sessao', { p_sessao: SESSAO.id });
  } catch (e) {
    return;
  }
  if (!resposta || resposta.error || !SESSAO) return;
  setTimeout(() => {
    try {
      const g = minhaFicha();
      if (g && !g.pvPub && !soLeitura) salvaFicha(g);
    } catch (e) {}
  }, 50); /* ficha sem o resumo de PV: grava uma vez para os colegas verem a barra */
  const linhas = Array.isArray(resposta.data) ? resposta.data : [];
  if (!TV && !linhas.some(m => m.user_id === usuarioLogado.id)) {
    const n = SESSAO.nome;
    mesaFechaLocal();
    avisaNaMesa('A sessão “' + n + '” foi encerrada ou você saiu dela.');
    if (view === 'sessao') desenhaMesa();
    return;
  }
  linhas.forEach(mantemPvRecente);
  // a lista chega a cada minuto: só refaz a mesa se alguém entrou, saiu ou mudou (ficha, PV, personagem)
  const antes = JSON.stringify(membrosDaMesa);
  membrosDaMesa = linhas;
  if (view === 'sessao' && JSON.stringify(linhas) !== antes) desenhaMesa(true);
  setTimeout(publicaAuras, 0);
}
function publicaNaMesa(rolagem) {
  if (!SESSAO || !usuarioLogado || soLeitura) return;
  const f = view === 'ficha' && fichaAberta() ? fichaAberta() : null,
    mf = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id,
    pn = f ? f.nome : (fichas[mf] && fichas[mf].nome) || '';
  const det = String(rolagem.det || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
  const linha = {
    sessao: SESSAO.id,
    user_id: usuarioLogado.id,
    nick: meuApelido(),
    personagem: pn,
    label: String(rolagem.label || '').slice(0, 120),
    total: String(rolagem.total),
    det,
    nat: rolagem.nat === 20 || rolagem.isCrit ? 20 : rolagem.nat === 1 ? 1 : null,
    secreta: !!mesaSecreto
  };
  insisteNaRede(() => SUPABASE.from('sessao_rolagens').insert(linha))
    .then(() => {
      mandaParaMesa('novo', { t: 'rolagem' });
      return puxaRolagens();
    })
    .catch(() => {});
}
function avisoDaMesa(x) {
  const el = elementoDoAviso();
  el.innerHTML =
    `🎲 <b>${esc(x.nick || 'Jogador')}</b>${x.personagem ? ' (' + esc(x.personagem) + ')' : ''} · ${esc(x.label || '')} · ` +
    `<b style="font-size:17px;` +
    (x.nat === 20 ? 'color:var(--gold)' : x.nat === 1 ? 'color:var(--acc)' : '') +
    `">${esc(x.total)}</b>${x.secreta ? ' 🔒' : ''}`;
  el.className = 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 5000);
}
const horaDaMesa = t => {
  try {
    return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
};
function mesaFeedHTML() {
  return rolagensDaMesa.length
    ? rolagensDaMesa
        .map(
          x =>
            `<div><span style="min-width:0"><b>${esc(x.nick || 'Jogador')}</b>` +
            (x.personagem ? ` <span class="mute">(${esc(x.personagem)})</span>` : '') +
            ` · ${esc(x.label || '')}` +
            (x.secreta ? ' <span title="Só o mestre e quem rolou veem">🔒</span>' : '') +
            `<small class="mute" style="display:block;overflow-wrap:anywhere">${esc(x.det || '')} · ${horaDaMesa(x.criada)}</small>` +
            `</span><b class="tot" style="` +
            (+x.nat === 20 ? 'color:var(--gold)' : +x.nat === 1 ? 'color:var(--acc)' : '') +
            `">${esc(x.total)}</b></div>`
        )
        .join('')
    : '<p class="mute" style="margin:0">Nenhuma rolagem ainda. Abra sua ficha e role: aparece aqui para todos.</p>';
}
async function mesaBloqueioPuxa() {
  if (!SESSAO || !SESSAO.souMestre) return;
  const S = SESSAO;
  try {
    const r = await SUPABASE.from('sessao_bloqueios').select('user_id,nick').eq('sessao', S.id);
    S.bloq = (r && !r.error && r.data) || [];
  } catch (e) {
    S.bloq = [];
  }
}
function mesaBloqueioHTML() {
  const L = (SESSAO && SESSAO.souMestre && SESSAO.bloq) || [];
  return L.length
    ? `<div class="card"><b>Removidos da mesa</b>` +
        `<p class="mute" style="font-size:13px;margin:2px 0 6px">Não conseguem entrar com o código até você liberar.</p>` +
        L.map(
          x =>
            `<div class="row" style="gap:8px;justify-content:space-between;margin-top:6px"><span>${esc(x.nick || 'Jogador')}</span>` +
            `<button class="btn sm" data-a="seslibera" data-u="${esc(x.user_id)}">Deixar voltar</button></div>`
        ).join('') +
        `</div>`
    : '';
}
/* cartão de um jogador de Cyberpunk na aba Mesa */
function cpMesaCard(membro, ficha, contas) {
  const eu = membro.user_id === usuarioLogado.id,
    mestre = membro.user_id === SESSAO.mestre,
    pv = +ficha.pv.atual || 0,
    A = ficha.cp.armad,
    pb = p => (A[p] && A[p].k ? A[p].pbAt : 0),
    fer = contas.ferido === 'mortal' ? 'Mortalmente ferido' : contas.ferido === 'grave' ? 'Gravemente ferido' : '';
  return (
    `<div class="card" style="margin:0;` +
    (corDoTema(ficha) ? 'border-left:4px solid ' + corDoTema(ficha) : '') +
    `"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">` +
    (ficha.foto
      ? imagemDaFoto(ficha, `width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;border:2px solid ${corDoAnel(ficha) || 'transparent'}`)
      : '') +
    `<div style="min-width:0;flex:1"><b style="overflow-wrap:anywhere">${esc(ficha.nome || 'Sem nome')}</b>` +
    `<small class="mute" style="display:block">${mestre ? '👑 ' : ''}${esc(membro.nick || 'Jogador')}${eu ? ' (você)' : ''}${mestre ? ' · mestre' : ''}` +
    `</small></div></div>\n ` +
    (membro.privada
      ? `<div class="meta" style="margin-top:6px">🔒 Ficha privada` +
        (eu ? (mestre ? ': só você vê' : ': só você e o mestre veem') : ': só o jogador e você veem') +
        `</div>`
      : '') +
    `\n <div class="meta" style="margin-top:6px">${esc(cpLinha(ficha))}</div>` +
    `<div class="cpmcs"><span class="pv">PV ${pv}/${contas.pv}</span>` +
    `<span title="Poder de bloqueio da armadura (cabeça/corpo)">PB ${pb('cabeca')}/${pb('corpo')}</span>` +
    `<span>REF ${contas.at.ref}</span><span>Hum. ${contas.hum}</span></div>\n ` +
    `<div class="hpbar" style="margin:6px 0 0">` +
    `<i style="width:${Math.max(0, Math.min(100, (pv / Math.max(1, contas.pv)) * 100))}` +
    `%;background:${fer ? 'var(--acc)' : 'var(--sup)'}"></i></div>` +
    (fer ? `<div class="meta" style="margin-top:6px;color:var(--acc);font-weight:700">${fer}</div>` : '') +
    `\n <div class="row" style="gap:6px;margin-top:8px">` +
    `<button class="btn sm" data-a="sesver"` +
    ` data-u="${esc(membro.user_id)}">${eu ? 'Abrir minha ficha' : 'Ver ficha'}</button>` +
    (eu
      ? `<button class="btn sm ghost" data-a="sespriv"` +
        ` aria-pressed="${!!membro.privada}">${membro.privada ? 'Abrir para a mesa' : '🔒 Deixar privada'}</button>`
      : '') +
    (SESSAO.souMestre && !eu ? `<button class="btn sm ghost" data-a="sesrm" data-u="${esc(membro.user_id)}" style="color:var(--acc)">Remover</button>` : '') +
    `</div></div>`
  );
}
function abaMesaHTML() {
  return listaDaAbaMesa() + (mesaEhCyberpunk(SESSAO) ? cpNetMesaCard() : '') + mesaBloqueioHTML();
}
function listaDaAbaMesa() {
  const regras = regrasDaMesa();
  return membrosDaMesa
    .map(membro => {
      let ficha = null,
        contas = null;
      try {
        if (membro.ficha && !membro.ficha.deleted) {
          ficha = arrumaFicha(clone(membro.ficha));
          if (mundoDe(ficha) !== mundoDaMesa(SESSAO)) ficha = null;
          else contas = ehCpr(ficha) ? cpCalcula(ficha) : calcula(ficha);
        }
      } catch (e) {
        ficha = null;
      }
      if (ficha && ehCpr(ficha)) return cpMesaCard(membro, ficha, contas);
      const eu = membro.user_id === usuarioLogado.id,
        mestre = membro.user_id === SESSAO.mestre,
        pv = contas ? Math.max(0, +ficha.pv.atual || 0) : 0,
        cd = membro.card || {},
        foto = ficha ? ficha.foto : imagemSegura(cd.foto),
        av = contas && regras && (eu || SESSAO.souMestre) ? regraAvisos(ficha, contas, membro.user_id) : [],
        alvo = contas ? nivelLiberado(membro.user_id) : null;
      return (
        `<div class="card" style="margin:0;` +
        (ficha && corDoTema(ficha) ? 'border-left:4px solid ' + corDoTema(ficha) : '') +
        `"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">` +
        (foto
          ? imagemDaFoto(
              ficha || {},
              `width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;border:2px solid ${(ficha && corDoAnel(ficha)) || 'transparent'}`,
              '',
              '',
              foto
            )
          : '') +
        `<div style="min-width:0;flex:1"><b style="overflow-wrap:anywhere">` +
        (ficha ? esc(ficha.nome || 'Sem nome') : membro.privada && cd.nome ? esc(cd.nome) : '<span class="mute">Sem personagem</span>') +
        `</b>` +
        `<small class="mute" style="display:block">${mestre ? '👑 ' : ''}${esc(membro.nick || 'Jogador')}${eu ? ' (você)' : ''}${mestre ? ' · mestre' : ''}` +
        `</small></div></div>\n   ` +
        (membro.privada
          ? `<div class="meta" style="margin-top:6px">🔒 Ficha privada` +
            (ficha ? (eu ? (mestre ? ': só você vê' : ': só você e o mestre veem') : ': só o jogador e você veem') : '') +
            `</div>`
          : '') +
        `\n   ` +
        (ficha
          ? `<div class="meta" style="margin-top:6px">${esc(linhaDasClasses(ficha))} · ${esc((especieDe(ficha) || {}).n || '')}</div>` +
            `<div class="st" style="margin-top:4px"><span>Nível ${contas.lvl}</span><span>CA ${contas.ca}</span>` +
            `<span>PV ${pv}/${contas.pv}${+ficha.pv.temp ? ' +' + ficha.pv.temp : ''}</span></div>` +
            `<div class="hpbar" style="margin:6px 0 0">` +
            `<i style="width:${Math.min(100, (pv / Math.max(1, contas.pv)) * 100)}` +
            `%;background:${pv <= contas.pv / 4 ? 'var(--acc)' : 'var(--sup)'}"></i></div>`
          : '') +
        `\n   ` +
        (regras && regras.prog === 'xp' && !mestre ? `<div class="meta" style="margin-top:6px">${regraXpTexto(membro.user_id)}</div>` : '') +
        `\n   ` +
        (alvo && contas.lvl < alvo ? `<div class="meta" style="margin-top:6px;color:var(--gold);font-weight:700">Pode subir para o nível ${alvo}</div>` : '') +
        (av.length ? `<div class="meta" style="margin-top:6px">⚠ ${av.join(' · ')}</div>` : '') +
        `\n   <div class="row" style="gap:6px;margin-top:8px">` +
        (ficha ? `<button class="btn sm" data-a="sesver" data-u="${esc(membro.user_id)}">${eu ? 'Abrir minha ficha' : 'Ver ficha'}</button>` : '') +
        (eu && ficha
          ? `<button class="btn sm ghost" data-a="sespriv"` +
            ` aria-pressed="${!!membro.privada}">${membro.privada ? 'Abrir para a mesa' : '🔒 Deixar privada'}</button>`
          : '') +
        (!eu && verAntigo(membro.user_id)
          ? '<span style="font-size:13px;color:var(--acc);align-self:center" title="Peça para ' + 'recarregar a página">⚠ página antiga aberta</span>'
          : '') +
        (SESSAO.souMestre && !eu
          ? `<button class="btn sm ghost" data-a="sesrm" data-u="${esc(membro.user_id)}" style="color:var(--acc)">Remover</button>`
          : '') +
        `</div></div>`
      );
    })
    .join('');
}
/* ---------- regras da mesa: ficam no tema da sessão, que só o mestre grava ---------- */
const regraXpTexto = u => {
  const x = xpDe(u),
    n = xpNivel(x);
  return `⭐ ${comMilhar(x)} XP${n < 20 ? ` · faltam ${comMilhar(XP_POR_NIVEL[n] - x)} para o nível ${n + 1}` : ''}`;
};
const usaConteudoProprio = f => !ehSw(f) && (f.sis === 'hb' || (f.packs || []).some(p => seloDe(f.sis === '2014' ? p + '14' : p) === 'hb'));
function regraAvisos(ficha, c, u) {
  const regras = regrasDaMesa(),
    o = [],
    al = nivelLiberado(u);
  if (!regras) return o;
  if (regras.sis !== 'livre' && regras.sis !== 'sw5e' && !ehSw(ficha) && ficha.sis !== regras.sis)
    o.push('ficha de regras ' + (ficha.sis === 'hb' ? 'homebrew' : ficha.sis) + ', mesa de ' + regras.sis);
  if (al && c.lvl > al) o.push('nível ' + c.lvl + ', a mesa está no ' + al);
  if (regras.hb === 'nao' && usaConteudoProprio(ficha)) o.push('usa homebrew');
  return o;
}
const textoDaRegra = (r, k) => (OPCOES_DE_REGRA[k][1].find(x => x[0] === String(r[k])) || ['', ''])[1];
function regraHTML() {
  const regras = regrasDaMesa(),
    souMestre = SESSAO && SESSAO.souMestre;
  if (!regras)
    return souMestre && !SESSAO.semTema
      ? `<div class="card" style="margin:14px 0 0">` +
          `<div class="row" style="justify-content:space-between;gap:10px"><span>Esta mesa ainda não tem regras definidas.</span>` +
          `<button class="btn sm" data-a="rgedita">Definir as regras</button></div></div>`
      : '';
  const nv = +(SESSAO.tema.nvl || 0) || +regras.nv,
    lista = [
      ['Regras', mundoDaMesa(SESSAO) === 'sw5e' ? 'SW5e (regras do 5e de 2014)' : textoDaRegra(regras, 'sis')],
      [
        'Nível',
        regras.prog === 'xp' ? 'Por XP, a partir do ' + regras.nv : regras.prog === 'marcos' ? nv + ', por marcos' : 'Cada um cuida, a partir do ' + regras.nv
      ],
      ['PV ao subir', textoDaRegra(regras, 'pv')],
      ['Atributos', textoDaRegra(regras, 'atr')],
      ['Conteúdo', textoDaRegra(regras, 'hb')]
    ];
  const eu = membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {};
  return (
    `<div class="card rgc"><div class="row" style="justify-content:space-between;gap:10px">` +
    `<h3 style="margin:0">Regras da mesa</h3><div class="row" style="gap:6px">` +
    (souMestre && regras.prog === 'xp' ? '<button class="btn sm pri" data-a="rgxp">⭐ Dar XP</button>' : '') +
    (souMestre && regras.prog === 'marcos' && nv < 20 ? `<button class="btn sm pri" data-a="rgnivel">Liberar o nível ${nv + 1}</button>` : '') +
    (souMestre ? '<button class="btn sm ghost" data-a="rgedita">Editar</button>' : '') +
    (!souMestre && !eu.ficha_id ? '<button class="btn sm pri" data-a="rgficha">+ Criar personagem com estas regras</button>' : '') +
    `</div></div>\n <dl class="rgl">` +
    lista.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('') +
    `</dl>${regras.txt ? `<p class="rgt">${esc(regras.txt)}</p>` : ''}</div>`
  );
}
/* opções de cada campo para o sistema da mesa: mesa de SW5e só tem a regra do SW5e; mesa de D&D não oferece o SW5e */
const regraOpcoes = (k, L, mundo) => (k !== 'sis' ? L : mundo === 'sw5e' ? L.filter(([v]) => v === 'sw5e') : L.filter(([v]) => v !== 'sw5e'));
const regraForm = (regras, mundo = 'dnd') =>
  `<div class="rgf">` +
  Object.entries(OPCOES_DE_REGRA)
    .map(
      ([k, [n, L]]) =>
        `<div><label for="rg-${k}">${n}</label><select id="rg-${k}">` +
        regraOpcoes(k, L, mundo)
          .map(([v, t]) => `<option value="${v}"${v === String(regras[k]) ? ' selected' : ''}>${t}</option>`)
          .join('') +
        `</select></div>`
    )
    .join('') +
  `</div><div style="margin-top:10px"><label for="rg-txt">Regras da casa (opcional)</label>` +
  `<textarea id="rg-txt" maxlength="1500" style="min-height:80px"` +
  ` placeholder="Ex.: poção como ação bônus; crítico dobra os dados e soma o máximo.">${esc(regras.txt || '')}</textarea>` +
  `</div>`;
const leRegrasDaTela = () => {
  const o = {};
  Object.keys(OPCOES_DE_REGRA).forEach(k => (o[k] = $('#rg-' + k).value));
  o.nv = +o.nv;
  o.txt = $('#rg-txt').value.trim().slice(0, 1500);
  return o;
};
/* o fundo da mesa pode ter megabytes: fv guarda a versão dele, para regra e XP não baixarem a imagem de novo */
const versaoDoFundo = s => +((s.tema || {}).fv != null ? s.tema.fv : s.tema_v) || 0;
async function gravaRegras(p) {
  if (!SESSAO || !SESSAO.souMestre) return false;
  const S = SESSAO,
    tema = { ...(S.tema || {}), ...p, fv: versaoDoFundo(S) },
    o = { tema, tema_v: Date.now() };
  const r = await insisteNaRede(() => SUPABASE.from('sessoes').update(o).eq('id', S.id));
  if (r && r.error) {
    avisaNaMesa('Não foi possível salvar: ' + r.error.message);
    return false;
  }
  if (SESSAO !== S) return false;
  S.tema = tema;
  S.tema_v = o.tema_v;
  mandaParaMesa('tema', {});
  desenhaMesa(true);
  return true;
}
/* o que mudou para mim desde a última leitura */
function regraMudou(campo) {
  if (!SESSAO || !usuarioLogado || SESSAO.souMestre) return;
  const u = usuarioLogado.id,
    r = regrasDaMesa();
  if (!r) return;
  const d = r.prog === 'xp' ? xpDe(u) - campo.x : 0,
    n = nivelLiberado(u);
  if (d)
    avisaNaMesa(
      '⭐ ' +
        (d > 0 ? 'Você ganhou ' + comMilhar(d) : 'O mestre tirou ' + comMilhar(-d)) +
        ' XP.' +
        (campo.n && n > campo.n ? ' Já pode subir para o nível ' + n + '!' : '')
    );
  else if (campo.n && n > campo.n) avisaNaMesa('⭐ O mestre liberou o nível ' + n + '.');
  if ((d || n !== campo.n) && view === 'ficha' && fichaAberta() && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)))
    desenhaFicha();
}
function mesaFichasAtualiza() {
  // a lista de quem vai entrar numa mesa e a do alto da mesa já aberta
  document.querySelectorAll('#ses-f, [data-sesf]').forEach(lista => {
    const escolhida = lista.value;
    lista.innerHTML =
      `<option value="">Nenhum (só assistir)</option>` +
      mesaFichas()
        .map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`)
        .join('');
    lista.value = escolhida;
  });
}
function minhasMesasHTML() {
  if (minhasMesas === null || Date.now() - relogioDaLista > 60000) {
    if (Date.now() - relogioDaLista > 1500) setTimeout(mesaListaPuxa, 0);
  }
  const lista = [...(minhasMesas || [])]
      .filter(x => mundoDaMesa(x) === modoDoSite())
      .sort((a, b) => (SESSAO && b.id === SESSAO.id) - (SESSAO && a.id === SESSAO.id)),
    outras = (minhasMesas || []).length - lista.length,
    nota = outras
      ? `<p class="mute" style="margin:8px 0 0;font-size:13px">Você tem ${outras} mesa${outras > 1 ? 's' : ''} de outros` +
        ` sistemas: troque o sistema na tela inicial para ver.</p>`
      : '';
  if (minhasMesas === null) return '<p class="mute" style="margin:0">Carregando suas mesas…</p>';
  if (!lista.length)
    return (
      `<p class="mute" style="margin:0">Você ainda não participa de nenhuma mesa` +
      (modoDoSite() !== 'dnd' ? ' de ' + SISTEMAS[modoDoSite()].nome : '') +
      `. Entre com o código que o mestre mandou ou crie a sua.</p>${nota}`
    );
  return (
    lista
      .map(x => {
        const fc = x.ficha_id && fichas[x.ficha_id] && !fichas[x.ficha_id].deleted ? fichas[x.ficha_id] : null,
          ab = !!SESSAO && SESSAO.id === x.id;
        return (
          `<div class="sesi${ab ? ' on' : ''}"><button class="sesib" data-a="sesvolta" data-v="${esc(x.id)}">` +
          (fc ? avatarFicha(fc) : `<span class="av ic" aria-hidden="true">${x.souMestre ? '👑' : '🎲'}</span>`) +
          `<span class="sesit"><b>${esc(x.nome || 'Mesa')}</b><small>${x.souMestre ? 'Você é o mestre' : 'Jogador'}` +
          (fc ? ' · ' + esc(fc.nome || 'Sem nome') : x.souMestre ? '' : ' · sem personagem') +
          `</small><small>Código <span class="sescod">${esc(x.id)}</span></small></span>` +
          `<span class="sesab">${ab ? 'Voltar à mesa' : 'Abrir'}</span></button>` +
          (x.souMestre ? '' : `<button class="btn sm ghost" data-a="sesdeixar" data-v="${esc(x.id)}">Deixar a mesa</button>`) +
          `</div>`
        );
      })
      .join('') + nota
  );
}
const mesaFichas = () =>
  Object.values(fichas)
    .filter(f => !f.deleted && mundoDe(f) === modoDoSite() && f.id !== ID_SO_LEITURA && f.dono === meuId)
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
/* lista das mesas de que a pessoa participa: não fecha a mesa aberta, só mostra todas */
function desenhaListaDeMesas() {
  $('#v-sessao').innerHTML = '';
  mesaListaEm($('#v-sessoes'));
}
function mesaListaEm(el) {
  const topo = `<section class="sum"><div><h1>Sessões</h1><div class="sub">As mesas de que você participa</div></div></section>`;
  if (!window.NUVEM || !window.NUVEM.url) {
    el.innerHTML = `${topo}` + `<div class="info">Sessões funcionam no site com contas (Supabase). Nesta versão não há banco de dados conectado.</div>`;
    return;
  }
  if (!SUPABASE || !usuarioLogado) {
    el.innerHTML =
      topo +
      conviteDaMesaHTML(
        `<p class="mute">A mesa fica guardada na conta, para o grupo todo ver a mesma coisa.</p>` +
          `<button class="btn pri" data-a="conta">Entrar ou criar conta</button>`
      );
    return;
  }
  const ops = v =>
    `<option value="">${v}</option>` +
    mesaFichas()
      .map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`)
      .join('');
  el.innerHTML =
    `${topo}` +
    (mensagemDaSessao ? `<div class="info" style="border-left:4px solid var(--acc);margin-bottom:12px">${esc(mensagemDaSessao)}</div>` : '') +
    `\n  <div class="sesl" id="sesLst">${minhasMesasHTML()}</div>\n  <div class="cols" style="margin-top:20px">` +
    `<div class="card"><h3>Entrar com um código</h3><div><label for="ses-c">Código da mesa</label>` +
    `<input id="ses-c" placeholder="Ex.: K7Q2MZ" autocomplete="off" autocapitalize="characters"` +
    ` value="${esc(codigoDoConvite)}" style="text-transform:uppercase;letter-spacing:2px"></div>\n   ` +
    `<div><label for="ses-f">Personagem que você vai usar</label>` +
    `<select id="ses-f">${ops('Nenhum (só assistir)')}</select></div>\n   ` +
    `<label class="row" style="gap:8px;margin-top:10px;cursor:pointer;flex-wrap:nowrap">` +
    `<input type="checkbox" id="ses-pv"` +
    ` style="width:20px;min-height:20px;flex:none"> Abrir a minha ficha para a mesa toda ver</label>` +
    `<p class="mute" style="font-size:13px;margin:4px 0 0">Sem marcar, só você e o mestre veem. Dá para mudar depois.` +
    `</p>\n   <button class="btn pri" data-a="sesentrar" style="margin-top:10px">Entrar</button></div>\n  ` +
    `<div class="card"><h3>Criar uma mesa</h3><div><label for="ses-n">Nome da mesa</label>` +
    `<input id="ses-n" placeholder="Ex.: Mesa de sexta, Campanha da Glu"></div>\n   ` +
    `<div><label for="ses-f2">Seu personagem (opcional)</label>` +
    `<select id="ses-f2">${ops('Nenhum (só mestrar)')}</select></div>\n   ` +
    `<button class="btn pri" data-a="sescriar" style="margin-top:10px">Criar mesa</button>` +
    `<p class="mute" style="font-size:14px;margin:8px 0 0">` +
    (modoDoSite() === 'cpr'
      ? 'Você vira o mestre. Só entram personagens de Cyberpunk RED.'
      : 'Você vira o mestre e escolhe as regras no passo seguinte (dá para mudar depois). Só entram personagens de ' + esc(sistemaAtual().nome) + '.') +
    `</p></div></div>`;
  mensagemDaSessao = '';
}
function mesaVaiLista() {
  if (location.hash === '#sessoes') desenhaListaDeMesas();
  else location.hash = 'sessoes';
}
function botoesDasAbasHTML() {
  return (
    `<button role="tab" data-a="sesaba" data-v="mesa" aria-selected="${abaDaSessao === 'mesa'}"` +
    ` class="${abaDaSessao === 'mesa' ? 'on' : ''}">Mesa</button>` +
    `<button role="tab" data-a="sesaba" data-v="mapa" aria-selected="${abaDaSessao === 'mapa'}"` +
    ` class="${abaDaSessao === 'mapa' ? 'on' : ''}">Mapa</button>` +
    `<button role="tab" data-a="sesaba" data-v="imagens" aria-selected="${abaDaSessao === 'imagens'}"` +
    ` class="${abaDaSessao === 'imagens' ? 'on' : ''}">Imagens` +
    (mesaImagemNovas ? ` <span class="badge">${mesaImagemNovas}</span>` : '') +
    `</button>` +
    `<button role="tab" data-a="sesaba" data-v="diario" aria-selected="${abaDaSessao === 'diario'}"` +
    ` class="${abaDaSessao === 'diario' ? 'on' : ''}">Diário</button>` +
    `<button role="tab" data-a="sesaba" data-v="regras" aria-selected="${abaDaSessao === 'regras'}"` +
    ` class="${abaDaSessao === 'regras' ? 'on' : ''}">Regras</button></div>\n `
  );
}
/* no mapa, uma linha só com o essencial; nas outras abas, o cartão com o personagem escolhido */
function topoDaMesaHTML(minhas, eu, ddM, meuNome, compacto) {
  return compacto
    ? `<div class="card sescomp">` +
        `<a class="btn sm ghost" href="#sessoes" aria-label="Voltar para as sessões" title="Voltar para as sessões"` +
        ` style="padding:0 10px">←</a><div style="min-width:0;flex:1"><div class="sn">${esc(SESSAO.nome)}</div>` +
        `<div class="sc">Código <b>${esc(SESSAO.id)}</b>` +
        `<span>${meuNome ? ' · ' + esc(meuNome) : ''}${SESSAO.souMestre ? ' · mestre' : ''}</span></div></div>` +
        `<button class="btn sm pri" data-a="sescopia" title="Copiar convite" aria-label="Copiar convite">🔗` +
        `<span class="frx"> Convite</span></button>` +
        `<button class="btn sm ghost" data-a="sessair"` +
        ` title="Fecha a mesa nesta tela. Você continua membro.">Sair</button>${ddM}` +
        `<button class="btn sm ghost" data-a="sestopo" aria-label="Mostrar detalhes da mesa"` +
        ` title="Mostrar detalhes (trocar personagem)">▾</button></div>`
    : `<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">` +
        `<div style="min-width:0"><h3 style="margin:0;overflow-wrap:anywhere">${esc(SESSAO.nome)}</h3>` +
        `<p class="mute" style="margin:4px 0 0;font-size:14px">Código: ` +
        `<b style="letter-spacing:2px;color:var(--ink)">${esc(SESSAO.id)}</b>${SESSAO.souMestre ? ' · você é o mestre' : ''}` +
        `</p></div><div class="row" style="gap:6px"><button class="btn sm pri" data-a="sescopia">Copiar convite</button>` +
        `<button class="btn sm ghost" data-a="sessair"` +
        ` title="Fecha a mesa nesta tela. Você continua membro e volta pela lista de sessões.">Sair</button>${ddM}` +
        (abaDaSessao === 'mapa' ? '<button class="btn sm ghost" data-a="sestopo" aria-label="Recolher" title="Recolher">▴</button>' : '') +
        `</div></div>\n  <div class="mini" style="margin-top:10px"><div><label for="ses-mf">Seu personagem nesta sessão</label>` +
        `<select id="ses-mf" data-sesf><option value="">Nenhum (só assistir)</option>` +
        minhas.map(f => `<option value="${esc(f.id)}"${f.id === eu.ficha_id ? ' selected' : ''}>${esc(f.nome || 'Sem nome')}</option>`).join('') +
        `</select></div></div></div>`;
}
function mesaChatERolagensHTML(CPM) {
  return (
    `<div id="sesRg">${CPM ? '' : regraHTML()}</div><h3 style="margin:16px 0 8px">Na mesa</h3>` +
    `<div class="sesmesa" id="sesMesa">${abaMesaHTML()}</div>\n ` +
    `<div class="cols sescols" style="margin-top:16px;align-items:start"><div class="card" style="margin:0">` +
    `<h3 style="margin:0 0 8px">Chat</h3>${chatCaixaHTML('sesChatL')}</div>\n <div class="card" style="margin:0">` +
    `<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">Rolagens</h3>` +
    (SESSAO.souMestre ? '<button class="btn sm ghost" data-a="seslimpa">Limpar</button>' : '') +
    `</div>\n  <label class="row" style="gap:8px;cursor:pointer;margin:8px 0">` +
    `<input type="checkbox" data-a="sessec"${mesaSecreto ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Rolar escondido (só o mestre vê)</label>\n  ` +
    `<p class="mute" style="font-size:13px;margin:0 0 8px">Role pela sua ficha ou pela bandeja de dados: tudo aparece aqui` +
    ` e para a mesa. Atualiza a cada poucos segundos.</p>\n  ` +
    `<div class="sesfeed" id="sesFeed">${mesaFeedHTML()}</div></div></div>`
  );
}
function desenhaMesa(soft) {
  const el = $('#v-sessao');
  if (view === 'sessoes') {
    if (!soft) desenhaListaDeMesas();
    return;
  }
  if (soft && SESSAO && $('#mapa')) {
    desenhaMapaTokens();
    return;
  }
  if (soft && SESSAO && abaDaSessao === 'regras' && $('#v-sessao .alm')) return;
  if (soft && SESSAO && abaDaSessao === 'diario' && $('#dia')) {
    desenhaDiario();
    return;
  }
  if (soft && SESSAO && ($('#sesFeed') || $('#sesImgs'))) {
    if ($('#sesFeed')) {
      $('#sesFeed').innerHTML = mesaFeedHTML();
      $('#sesMesa').innerHTML = abaMesaHTML();
      if ($('#sesRg') && !mesaEhCyberpunk(SESSAO)) $('#sesRg').innerHTML = regraHTML();
    }
    if ($('#sesImgs')) $('#sesImgs').innerHTML = imagemGradeHTML();
    return;
  }
  const topo =
    `<div class="row" style="margin:18px 0 8px;align-items:center;gap:10px">` +
    `<a class="btn sm ghost" href="#sessoes">← Sessões</a><h2 style="margin:0">Sessão</h2></div>`;
  if (!SESSAO || !SUPABASE || !usuarioLogado) {
    $('#v-sessoes').innerHTML = '';
    el.classList.remove('mapaAberto', 'topoCurto'); // saiu da mesa: sem isto o topo do site seguia escondido no celular
    mesaListaEm(el);
    return;
  }
  const minhas = mesaFichas();
  const eu = membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {};
  const CPM = mesaEhCyberpunk(SESSAO),
    ddM = SESSAO.souMestre
      ? `<details class="dd"><summary class="btn sm ghost" aria-label="Mais opções da mesa">⋯</summary><div class="ddm">` +
        `<button class="btn sm ghost" data-a="sfxabre">🔊 Efeitos sonoros</button>` +
        (CPM ? '' : '<button class="btn sm ghost" data-a="rgedita">📜 Regras da mesa</button>') +
        `<button class="btn sm ghost" data-a="mesaperso">🎨 Personalizar a mesa</button>` +
        `<button class="btn sm ghost" data-a="sesfim" style="color:var(--acc)">⛔ Encerrar a sessão</button></div></details>`
      : '',
    meuNome = (minhas.find(f => f.id === eu.ficha_id) || {}).nome;
  const compacto = abaDaSessao === 'mapa' && !MAPA.topoAb;
  el.classList.toggle('mapaAberto', abaDaSessao === 'mapa'); // o mapa usa a largura toda (60-telas.css)
  el.classList.toggle('topoCurto', compacto);
  el.innerHTML =
    `${compacto ? '' : topo}${topoDaMesaHTML(minhas, eu, ddM, meuNome, compacto)}\n ` +
    `<div class="seg sesabas" role="tablist" aria-label="Seções da sessão">${botoesDasAbasHTML()}` +
    (abaDaSessao === 'regras'
      ? `<div class="card" style="margin:12px 0 0"><h3>Almanaque de regras${CPM ? ' · Cyberpunk RED' : ''}</h3>${almanaqueHTML()}</div>`
      : abaDaSessao === 'diario'
        ? diaHTML()
        : abaDaSessao === 'imagens'
          ? imagemAbaHTML()
          : abaDaSessao === 'mapa'
            ? mapaAbaHTML()
            : mesaChatERolagensHTML(CPM));
  mesaAplica();
  if (abaDaSessao === 'imagens') mesaImagemNovas = 0;
  if (abaDaSessao === 'mapa') {
    montaMapa();
    desenhaFilaDoCombate();
    setTimeout(publicaAuras, 2500);
  }
  const elemento = $('#sesChatL');
  if (elemento) {
    elemento.scrollTop = elemento.scrollHeight;
    elemento.dataset.ini = '1';
  }
  if (vendoAConversa()) mesaNaoLidas = 0;
}

/* ---------- almanaque de regras ---------- */
const ALMANAQUE_ICONES = { d20: '🎲', sword: '⚔', bolt: '⚡', target: '🎯', heart: '❤', mask: '🎭', wand: '✨', map: '🗺', user: '👤' };
/* numa mesa de Cyberpunk (ou no modo Cyberpunk) o almanaque é o de Cyberpunk RED */
function edicaoDoAlmanaque() {
  if (almanaqueEhCyberpunk()) return '24';
  if (almanaqueEhSw5e()) return '14'; // SW5e usa as regras de 2014
  if (ALMANAQUE.ed) return ALMANAQUE.ed;
  const f = SESSAO && minhaFicha();
  if (f) return f.sis === '2014' ? '14' : '24';
  const n = SESSAO ? membrosDaMesa.filter(m => (m.ficha || {}).sis === '2014').length : 0;
  return n && n * 2 > membrosDaMesa.filter(m => m.ficha).length ? '14' : '24';
}
function almanaqueBusca(procura, edicao) {
  const palavras = tiraAcentos(procura)
    .split(/[^a-z0-9']+/)
    .filter(x => x && !/^(de|da|do|das|dos|e|o|a|os|as|em|no|na|um|uma|com|como|que|para|pra|por|eu|ao|posso|funciona)$/.test(x))
    .map(x => (x.length > 4 ? x.replace(/(oes|aes)$/, '').replace(/s$/, '') : x));
  if (!palavras.length) return null;
  const ini = (t, w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, '.')).test(t);
  return leAlmanaque()
    .map(e => {
      let p = 0;
      const b = edicao === '14' ? e.b14 : e.b24;
      for (const w of palavras) {
        const v = ini(e.bn, w) ? 12 : ini(e.bk, w) ? 7 : ini(b, w) ? 2 : w.length > 3 && (e.bn + ' ' + e.bk).includes(w) ? 1 : 0;
        if (!v) return null;
        p += v;
      }
      if (e.bn === tiraAcentos(procura).trim()) p += 20;
      else if (e.bn.startsWith(palavras[0])) p += 3;
      return { e, p };
    })
    .filter(Boolean)
    .sort((a, b) => b.p - a.p || a.e.i - b.e.i)
    .map(x => x.e);
}
const almanaqueItem = (e, ed, ab, g) =>
  `<details class="almi" data-almi="${e.i}"${ab ? ' open' : ''}>` +
  `<summary><b>${esc(e.n)}</b>${g ? `<small>${esc(e.g)}</small>` : ''}</summary>` +
  `<div class="almc">${almanaqueCorpo(e, ed)}</div></details>`;
function almanaqueLista() {
  const edicao = edicaoDoAlmanaque(),
    almanaque = leAlmanaque(),
    A_ = almanaqueBusca(ALMANAQUE.q, edicao);
  if (A_)
    return A_.length
      ? `<p class="mute almn">` +
          (A_.length === 1 ? '1 regra encontrada' : A_.length + ' regras encontradas') +
          `</p>` +
          A_.map((e, i) =>
            almanaqueItem(e, edicao, ALMANAQUE.ab.has(e.i) || A_.length === 1 || (i === 0 && A_[0].bn.startsWith(tiraAcentos(ALMANAQUE.q).trim())), 1)
          ).join('')
      : `<div class="almz"><b>Nada encontrado para “${esc(ALMANAQUE.q)}”.</b>` +
          `<p class="mute">Tente uma palavra só, como “agarrar”, “descanso” ou “cobertura”. Nomes em inglês também funcionam.</p>` +
          `</div>`;
  const G = [...new Set(almanaque.map(e => e.g))].filter(g => !ALMANAQUE.cat || g === ALMANAQUE.cat);
  return G.map(g => {
    const M = almanaque.filter(e => e.g === g);
    return (
      `<section class="alms"><h4>${ALMANAQUE_ICONES[M[0].ic] || ''} ${esc(g)}</h4>` +
      M.map(e => almanaqueItem(e, edicao, ALMANAQUE.ab.has(e.i))).join('') +
      `</section>`
    );
  }).join('');
}
const almanaqueTemas = () => {
  const L = leAlmanaque();
  return [['', 'Tudo', L.length], ...[...new Set(L.map(e => e.g))].map(g => [g, g, L.filter(e => e.g === g).length])]
    .map(
      ([v, n, q]) =>
        `<button class="${ALMANAQUE.cat === v && !ALMANAQUE.q ? 'on' : ''}" data-a="almcat" data-v="${esc(v)}"` +
        ` aria-pressed="${ALMANAQUE.cat === v && !ALMANAQUE.q}">${esc(n)} <small>${q}</small></button>`
    )
    .join('');
};
const almanaqueEditorHTML = () =>
  almanaqueEhCyberpunk() || almanaqueEhSw5e()
    ? ''
    : ['24', '14']
        .map(
          v =>
            `<button data-a="almed" data-v="${v}" class="${edicaoDoAlmanaque() === v ? 'on' : ''}"` +
            ` aria-pressed="${edicaoDoAlmanaque() === v}">20${v}</button>`
        )
        .join('');
function almanaqueHTML() {
  return (
    `<div class="alm"><div class="almtopo"><input type="search" class="almq" value="${esc(ALMANAQUE.q)}" placeholder="` +
    (almanaqueEhCyberpunk() ? 'Buscar uma regra: esquivar, cobertura, disparo automático…' : 'Buscar uma regra: agarrar, cobertura, concentração…') +
    `" aria-label="Buscar uma regra" autocomplete="off">` +
    `<div class="seg almed" role="group"` +
    ` aria-label="Edição das regras"${almanaqueEhCyberpunk() || almanaqueEhSw5e() ? ' hidden' : ''}` +
    `>${almanaqueEditorHTML()}</div></div>` +
    `<div class="almg"><nav class="almnav" aria-label="Temas">${almanaqueTemas()}</nav>` +
    `<div class="almr" aria-live="polite">${almanaqueLista()}</div></div></div>`
  );
}
function desenhaAlmanaque() {
  document.querySelectorAll('.alm').forEach(a => {
    a.querySelector('.almr').innerHTML = almanaqueLista();
    a.querySelector('.almnav').innerHTML = almanaqueTemas();
    a.querySelector('.almed').innerHTML = almanaqueEditorHTML();
  });
}
function almanaqueAbre(q) {
  if (q !== undefined) {
    ALMANAQUE.q = q;
    ALMANAQUE.cat = '';
  }
  abreJanela(
    `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap">` +
      `<h3 style="margin:0">📖 Almanaque de regras</h3>` +
      `<button class="x" data-a="fechamodal" aria-label="Fechar">×</button></div>${almanaqueHTML()}`
  );
  $('#modalroot .modal>div').classList.add('almw');
  if (matchMedia('(pointer:coarse)').matches && document.activeElement) document.activeElement.blur();
}
let relogioDoAlmanaque = 0;
document.addEventListener('input', e => {
  if (!e.target.classList || !e.target.classList.contains('almq')) return;
  ALMANAQUE.q = e.target.value;
  clearTimeout(relogioDoAlmanaque);
  relogioDoAlmanaque = setTimeout(() => {
    ALMANAQUE.ab.clear();
    desenhaAlmanaque();
  }, 120);
});
document.addEventListener(
  'toggle',
  evento => {
    const i = evento.target.dataset && evento.target.dataset.almi;
    if (i === undefined) return;
    evento.target.open ? ALMANAQUE.ab.add(+i) : ALMANAQUE.ab.delete(+i);
  },
  true
);

/* ---------- tema da mesa e imagens ---------- */
const CORES_MESA = ['#b3263a', '#c2410c', '#b7791f', '#2f855a', '#0f766e', '#2563eb', '#6d28d9', '#be185d', '#475569'];
async function imagemGrande(file) {
  let u = await comprimeImagem(file, 1600, 0.82);
  if (u.length > 2300000) u = await comprimeImagem(file, 1200, 0.7);
  if (u.length > 2300000) u = await comprimeImagem(file, 900, 0.6);
  return u;
}
async function mesaFundoPuxa() {
  if (!SESSAO || SESSAO.semTema) return;
  try {
    const r = await SUPABASE.from('sessoes').select('fundo').eq('id', SESSAO.id).maybeSingle();
    if (!r.error && r.data) SESSAO.fundo = r.data.fundo || null;
  } catch (e) {}
}
async function mesaTemaMarca() {
  if (!SESSAO || SESSAO.semTema) return;
  try {
    const resposta = await SUPABASE.from('sessoes').select('tema,tema_v').eq('id', SESSAO.id).maybeSingle();
    if (resposta.error || !resposta.data || !SESSAO) return;
    if (+resposta.data.tema_v !== +SESSAO.tema_v) {
      const a = { x: xpDe(usuarioLogado.id), n: nivelLiberado(usuarioLogado.id) },
        fv = versaoDoFundo(SESSAO);
      SESSAO.tema = resposta.data.tema || {};
      SESSAO.tema_v = resposta.data.tema_v;
      if (versaoDoFundo(SESSAO) !== fv) await mesaFundoPuxa();
      mesaAplica();
      regraMudou(a);
      if (view === 'sessao' && abaDaSessao === 'mesa') desenhaMesa(true);
    }
  } catch (e) {}
}
function mesaAplica() {
  const el = $('#v-sessao');
  let elemento = $('#mesaFundo');
  const tema = (SESSAO && SESSAO.tema) || {},
    on = !!(SESSAO && view === 'sessao');
  if (el) {
    if (on && tema.cor) corPoe(el.style, tema.cor);
    else {
      el.style.removeProperty('--acc');
      el.style.removeProperty('--accInk');
    }
  }
  if (on && SESSAO.fundo) {
    if (!elemento) {
      elemento = document.createElement('div');
      elemento.id = 'mesaFundo';
      elemento.setAttribute('aria-hidden', 'true');
      document.body.prepend(elemento);
    }
    const e = Math.max(0, Math.min(95, tema.esc === undefined ? 60 : +tema.esc));
    elemento.style.backgroundImage = `linear-gradient(color-mix(in srgb,var(--bg) ${e}%,transparent),color-mix(in srgb,var(--bg) ${e}%,transparent)),url("${SESSAO.fundo}")`;
    elemento.hidden = false;
  } else if (elemento) elemento.hidden = true;
}
function mesaModalHTML() {
  const tema = (SESSAO && SESSAO.tema) || {},
    cor = tema.cor || '#b3263a',
    fu = temaNovoDaMesa.fundo !== undefined ? temaNovoDaMesa.fundo : SESSAO.fundo;
  return (
    `<h3>Personalizar mesa</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 8px">Vale para todos que estão na sessão.</p>\n ` +
    `<label>Cor da mesa</label><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">` +
    CORES_MESA.map(
      c => `<button class="mtcor${c === cor ? ' on' : ''}" data-a="mtcor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`
    ).join('') +
    `<input type="color" id="mt-c" value="${esc(cor)}" aria-label="Outra cor"` +
    ` style="width:44px;height:36px;padding:2px;min-height:36px"></div>\n ` +
    `<label style="margin-top:12px">Imagem de fundo</label>` +
    `<div id="mt-pv" style="height:120px;border-radius:12px;border:1px solid` +
    ` var(--line);background:${fu ? `center/cover url("${fu}")` : 'var(--bg)'}` +
    `;display:grid;place-items:center;color:var(--mute);font-size:14px">${fu ? '' : 'Sem imagem'}</div>\n ` +
    `<div class="row" style="gap:8px;margin-top:8px"><label class="btn sm" style="cursor:pointer">Escolher imagem` +
    `<input type="file" id="mt-f" accept="image/*" hidden></label>` +
    (fu ? '<button class="btn sm ghost" data-a="mtsemfundo">Remover imagem</button>' : '') +
    `</div>\n ` +
    `<label for="mt-e" style="margin-top:12px">Escurecer o fundo (para ler melhor): ` +
    `<b id="mt-ev">${tema.esc === undefined ? 60 : +tema.esc}%</b></label>` +
    `<input type="range" id="mt-e" min="0" max="90" step="5" value="${tema.esc === undefined ? 60 : +tema.esc}"` +
    ` style="width:100%">\n <p class="mute" id="mt-st" style="font-size:13px;margin:6px 0 0"></p>\n ` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="mtsalva">Salvar</button></div>`
  );
}
async function puxaImagens(ini) {
  if (!SESSAO || mesaImagemDesligado) return;
  const mk = () => {
    const q = SUPABASE.from('sessao_imagens')
      .select('id,user_id,nick,legenda,mini,criada' + (mesaImagemSemTitulo ? '' : ',titulo'))
      .eq('sessao', SESSAO.id);
    return ini ? q.order('id', { ascending: false }).limit(60) : q.gt('id', mesaImagemUltimo).order('id', { ascending: true }).limit(30);
  };
  let resposta;
  try {
    resposta = await mk();
    if (resposta && resposta.error && !mesaImagemSemTitulo && /titulo/i.test(resposta.error.message || '')) {
      mesaImagemSemTitulo = true;
      resposta = await mk();
    }
  } catch (e) {
    return;
  }
  if (!resposta || !SESSAO) return;
  if (resposta.error) {
    if (/sessao_imagens|relation|does not exist|schema cache/i.test(resposta.error.message || '')) mesaImagemDesligado = true;
    return;
  }
  const lista = (resposta.data || []).filter(x => +x.id > mesaImagemUltimo).sort((a, b) => a.id - b.id);
  if (!lista.length) return;
  lista.forEach(x => {
    mesaImagemUltimo = Math.max(mesaImagemUltimo, +x.id);
    imagensDaMesa.unshift(x);
  });
  imagensDaMesa = imagensDaMesa.slice(0, 120);
  if (!ini) {
    const out = lista.filter(x => x.user_id !== usuarioLogado.id);
    if (out.length && !(view === 'sessao' && abaDaSessao === 'imagens')) {
      mesaImagemNovas += out.length;
      if (view === 'sessao' && abaDaSessao === 'mapa') {
        const b = document.querySelector('[data-a=sesaba][data-v=imagens]');
        if (b) b.innerHTML = `Imagens <span class="badge">${mesaImagemNovas}</span>`;
      }
      const m = out[out.length - 1];
      const el = elementoDoAviso();
      el.innerHTML =
        `🖼 ` +
        `<b>${esc(m.nick || 'Jogador')}` +
        `</b> enviou ${out.length > 1 ? out.length + ' imagens' : 'uma imagem'}${m.legenda ? ': ' + esc(String(m.legenda).slice(0, 80)) : ''}`;
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 6000);
      if (view === 'sessao' && abaDaSessao !== 'mapa') {
        desenhaMesa();
        return;
      }
    }
  }
  if (view === 'sessao') desenhaMesa(true);
}
async function imagemTituloCheca() {
  if (!SESSAO) return;
  try {
    const r = await SUPABASE.from('sessao_imagens').select('id,titulo').eq('sessao', SESSAO.id).limit(1);
    if (r && !r.error) {
      mesaImagemSemTitulo = false;
      await imagemMetaAtualiza();
      if (view === 'sessao' && abaDaSessao === 'imagens') desenhaMesa();
    }
  } catch (e) {}
}
async function imagemMetaAtualiza() {
  if (!SESSAO || mesaImagemDesligado || mesaImagemSemTitulo || !imagensDaMesa.length) return;
  try {
    const resposta = await SUPABASE.from('sessao_imagens')
      .select('id,titulo,legenda')
      .eq('sessao', SESSAO.id)
      .in(
        'id',
        imagensDaMesa.map(x => +x.id)
      );
    if (resposta.error || !resposta.data) return;
    let mud = false;
    resposta.data.forEach(d => {
      const x = imagensDaMesa.find(y => +y.id === +d.id);
      if (x && (x.titulo !== d.titulo || x.legenda !== d.legenda)) {
        x.titulo = d.titulo;
        x.legenda = d.legenda;
        mud = true;
      }
    });
    if (mud && $('#sesImgs')) $('#sesImgs').innerHTML = imagemGradeHTML();
  } catch (e) {}
}
function imagemGradeHTML() {
  const q = tiraAcentos(buscaDeImagem).trim(),
    L = q ? imagensDaMesa.filter(x => tiraAcentos((x.titulo || '') + ' ' + (x.legenda || '') + ' ' + (x.nick || '')).includes(q)) : imagensDaMesa;
  if (q && !L.length) return '<p class="mute" style="margin:0">Nenhuma imagem com esse título.</p>';
  return L.length
    ? L.map(
        x =>
          `<button class="imgcard" data-a="imgver" data-v="${x.id}"` +
          ` aria-label="Abrir imagem ${x.titulo ? esc(x.titulo) + ' ' : ''}de` +
          ` ${esc(x.nick || 'Jogador')}${x.legenda ? ': ' + esc(x.legenda) : ''}"><img src="${x.mini}" alt="" loading="lazy">` +
          `<span>` +
          (x.titulo ? `<b style="display:block;overflow-wrap:anywhere">${esc(x.titulo)}</b>` : '') +
          (x.titulo ? esc(x.nick || 'Jogador') : `<b>${esc(x.nick || 'Jogador')}</b>`) +
          `${x.legenda ? ' · ' + esc(x.legenda) : ''}<small>${horaDaMesa(x.criada)}</small></span></button>`
      ).join('')
    : '<p class="mute" style="margin:0">Nenhuma imagem ainda. Mande mapas, retratos, cenas ' + 'ou o que quiser mostrar à mesa.</p>';
}
function imagemAbaHTML() {
  if (mesaImagemDesligado)
    return (
      `<div class="info" style="margin-top:12px">As imagens ainda não foram ativadas no banco. Peça para quem cuida do` +
      ` Supabase rodar o arquivo <b>supabase_mesa.sql</b>.</div>`
    );
  return (
    `<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Mandar imagem</h3>` +
    `<input id="si-t" maxlength="120" placeholder="Título (opcional)" aria-label="Título da imagem"` +
    ` style="margin-bottom:8px"><div class="expr">` +
    `<input id="si-l" maxlength="300" placeholder="Legenda (opcional)" aria-label="Legenda da imagem">` +
    `<label class="btn pri" style="cursor:pointer">Escolher imagem` +
    `<input type="file" id="si-f" accept="image/*" multiple hidden></label></div>` +
    `<p class="mute" id="si-st"` +
    ` style="font-size:13px;margin:6px 0 0">A imagem é reduzida antes de enviar para ficar leve.</p></div>\n ` +
    `<input id="si-q" type="search" value="${esc(buscaDeImagem)}" placeholder="🔎 Pesquisar pelo título"` +
    ` aria-label="Pesquisar imagens pelo título" style="margin-top:12px">` +
    (mesaImagemSemTitulo
      ? `<p class="mute" style="font-size:13px;margin:6px 0 0">` +
        (SESSAO && SESSAO.souMestre
          ? `O banco ainda não tem a coluna de título: rode o arquivo ` +
            `<b>supabase_imagens_titulo.sql</b> no Supabase. Até lá o título vai junto da legenda e a edição fica desligada.`
          : 'O mestre ainda precisa ativar os títulos no banco. Até lá o título vai junto da legenda.') +
        `</p>`
      : '') +
    `\n <div class="imggrid" id="sesImgs">${imagemGradeHTML()}</div>`
  );
}
async function imagemEnvia(files) {
  if (!SESSAO || !files.length) return;
  const elemento = $('#si-st'),
    leg = ($('#si-l') || {}).value || '',
    tit = (($('#si-t') || {}).value || '').trim().slice(0, 120);
  let ok = 0;
  for (const fl of files) {
    try {
      if (elemento) elemento.textContent = `Enviando ${ok + 1} de ${files.length}…`;
      const img = await imagemGrande(fl),
        mini = await comprimeImagem(fl, 360, 0.7);
      const resposta = await SUPABASE.from('sessao_imagens').insert({
        sessao: SESSAO.id,
        user_id: usuarioLogado.id,
        nick: meuApelido(),
        legenda:
          (mesaImagemSemTitulo && tit ? [tit + (files.length > 1 ? ' ' + (ok + 1) : ''), leg.trim()].filter(Boolean).join(' — ') : leg.trim()).slice(0, 300) ||
          null,
        mini,
        img,
        ...(tit && !mesaImagemSemTitulo ? { titulo: files.length > 1 ? tit + ' ' + (ok + 1) : tit } : {})
      });
      if (resposta && resposta.error) throw resposta.error;
      ok++;
    } catch (e) {
      if (/sessao_imagens|relation|does not exist|schema cache/i.test((e && e.message) || '')) {
        mesaImagemDesligado = true;
        desenhaMesa();
        return;
      }
      if (elemento) elemento.textContent = 'Não foi possível enviar: ' + ((e && e.message) || e);
      return;
    }
  }
  if ($('#si-l')) $('#si-l').value = '';
  if ($('#si-t')) $('#si-t').value = '';
  if (elemento) elemento.textContent = ok > 1 ? ok + ' imagens enviadas.' : 'Imagem enviada.';
  mandaParaMesa('novo', { t: 'imagem' });
  await puxaImagens();
}
async function abreImagem(id) {
  const imagem = imagensDaMesa.find(y => +y.id === +id);
  if (!imagem) return;
  abreJanela(
    `<div id="iv-h"><h3 style="overflow-wrap:anywhere;margin-bottom:2px">${esc(imagem.titulo || imagem.legenda || 'Imagem')}</h3>` +
      (imagem.titulo && imagem.legenda ? `<p style="margin:0 0 4px;overflow-wrap:anywhere">${esc(imagem.legenda)}</p>` : '') +
      `</div>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">Enviada por ` +
      `<b>${esc(imagem.nick || 'Jogador')}</b> · ${horaDaMesa(imagem.criada)}</p>` +
      `<div id="iv-c" style="display:grid;place-items:center;min-height:160px">` +
      `<img src="${imagem.mini}" alt="${esc(imagem.legenda || 'Imagem da sessão')}"` +
      ` style="max-width:100%;max-height:70vh;border-radius:10px;filter:blur(2px)"></div>\n  ` +
      `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap">` +
      (imagem.user_id === usuarioLogado.id || SESSAO.souMestre
        ? `<button class="btn ghost" data-a="imgdel" data-v="${imagem.id}" style="color:var(--acc)">Apagar</button>` +
          `<button class="btn ghost" data-a="imged" data-v="${imagem.id}">✎ Editar título e legenda</button>`
        : '') +
      (SESSAO.souMestre && !SESSAO.semTema ? `<button class="btn ghost" data-a="imgfundo" data-v="${imagem.id}">Usar como fundo da mesa</button>` : '') +
      `<a class="btn" id="iv-d" download="imagem-sessao-${imagem.id}.jpg" hidden>Baixar</a>` +
      `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
  );
  let endereco = imagensAbertas[id];
  if (!endereco) {
    try {
      const r = await SUPABASE.from('sessao_imagens').select('img').eq('id', +id).maybeSingle();
      if (r.error || !r.data) throw 0;
      endereco = imagensAbertas[id] = r.data.img;
    } catch (e) {
      const c = $('#iv-c');
      if (c) c.insertAdjacentHTML('beforeend', '<p class="mute">Não foi possível carregar a imagem completa.</p>');
      return;
    }
  }
  const elemento = $('#iv-c img');
  if (elemento) {
    elemento.src = endereco;
    elemento.style.filter = '';
  }
  const d = $('#iv-d');
  if (d) {
    d.href = endereco;
    d.hidden = false;
  }
}
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id === 'si-f' && alvoDoClique.files && alvoDoClique.files.length) {
    const L = [...alvoDoClique.files];
    alvoDoClique.value = '';
    imagemEnvia(L);
  }
  if (alvoDoClique.id === 'mt-f' && alvoDoClique.files && alvoDoClique.files[0]) {
    const elemento = $('#mt-st');
    try {
      if (elemento) elemento.textContent = 'Preparando imagem…';
      temaNovoDaMesa.fundo = await imagemGrande(alvoDoClique.files[0]);
      const pv = $('#mt-pv');
      if (pv) {
        pv.style.background = `center/cover url("${temaNovoDaMesa.fundo}")`;
        pv.textContent = '';
      }
      if (elemento) elemento.textContent = 'Imagem pronta. Clique em Salvar.';
    } catch (err) {
      if (elemento) elemento.textContent = err.message || 'Não foi possível abrir essa imagem.';
    }
  }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'fq') {
    buscaDeFicha = e.target.value;
    desenhaListaDeFichas();
    return;
  }
});
document.addEventListener('input', evento => {
  if (evento.target.id === 'som-v') {
    MUSICA.vol = +evento.target.value;
    try {
      localStorage.somVol = MUSICA.vol;
    } catch (_) {}
    somVolumeAplica();
    return;
  }
  if (evento.target.id === 'tk-mq') {
    filtraMonstrosDoToken();
    return;
  }
  if (evento.target.id === 'tk-sq') {
    srdFiltra(evento.target, $('#tk-sl'));
    return;
  }
  if (evento.target.id === 'tk-gq') {
    bancoDeTokensFiltra();
    return;
  }
  if (evento.target.id === 'of-sq') {
    srdFiltra(evento.target, $('#of-sl'));
    return;
  }
  if (evento.target.id === 'si-q') {
    buscaDeImagem = evento.target.value;
    const g = $('#sesImgs');
    if (g) g.innerHTML = imagemGradeHTML();
    return;
  }
  if (evento.target.id === 'mt-e') {
    const v = $('#mt-ev');
    if (v) v.textContent = evento.target.value + '%';
  }
  if (evento.target.id === 'mt-c') document.querySelectorAll('.mtcor').forEach(b => b.classList.remove('on'));
});
