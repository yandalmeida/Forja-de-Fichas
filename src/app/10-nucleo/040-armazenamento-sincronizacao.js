/* ================= ARMAZENAMENTO + SINCRONIZAÇÃO ================= */
const CHAVE_DAS_FICHAS = 'forja.fichas.v1';
let fichas = {};
try {
  fichas = JSON.parse(localStorage.getItem(CHAVE_DAS_FICHAS) || '{}') || {};
} catch (e) {
  fichas = {};
}
let soLeitura = false;
const ID_SO_LEITURA = '__ver';
let INFO_SO_LEITURA = {};
/* ---- gravação no aparelho ----
   Escrever todas as fichas (com fotos, passam de 1 MB) trava a tela por um instante. Por isso a escrita espera a pessoa parar de tocar, e só a ficha
   que mudou é convertida de novo em texto. Fechar, trocar de aba ou recarregar grava na hora o que estiver esperando. */
const GRAVACAO = { textos: new Map(), relogio: 0, desde: 0, avisou: false };
function gravaAgora() {
  clearTimeout(GRAVACAO.relogio);
  GRAVACAO.relogio = GRAVACAO.desde = 0;
  const partes = [];
  for (const id in fichas) {
    if (id === ID_SO_LEITURA) continue;
    const ficha = fichas[id];
    let guardado = GRAVACAO.textos.get(id);
    if (!guardado || guardado.ficha !== ficha || guardado.hora !== ficha.updatedAt) {
      guardado = { ficha, hora: ficha.updatedAt, texto: JSON.stringify(ficha) };
      GRAVACAO.textos.set(id, guardado);
    }
    if (guardado.texto) partes.push(JSON.stringify(id) + ':' + guardado.texto);
  }
  try {
    localStorage.setItem(CHAVE_DAS_FICHAS, '{' + partes.join(',') + '}');
  } catch (e) {
    // sem espaço no aparelho (uns 5 MB): quem não tem conta perderia a mudança sem saber
    if (!nuvemOk && !GRAVACAO.avisou && typeof mostraAviso === 'function') {
      GRAVACAO.avisou = true;
      mostraAviso('Este aparelho ficou sem espaço para guardar as fichas. Entre numa conta ou diminua as fotos para não perder as mudanças.');
    }
  }
}
/* `id`: só essa ficha mudou. Sem ele, todas são convertidas de novo (algo mexeu nas fichas por fora de salvaFicha) */
function gravaNoAparelho(id) {
  if (id) GRAVACAO.textos.delete(id);
  else GRAVACAO.textos.clear();
  GRAVACAO.desde = GRAVACAO.desde || Date.now();
  clearTimeout(GRAVACAO.relogio);
  const espera = Math.max(0, Math.min(600, GRAVACAO.desde + 3000 - Date.now())); // tocando sem parar, grava a cada 3 s
  GRAVACAO.relogio = setTimeout(() => {
    if (window.requestIdleCallback) requestIdleCallback(() => GRAVACAO.relogio && gravaAgora(), { timeout: 1000 });
    else gravaAgora();
  }, espera);
}
const gravaOQueEspera = () => GRAVACAO.relogio && gravaAgora();
addEventListener('pagehide', gravaOQueEspera);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  gravaOQueEspera();
  enviaFichasPendentes();
});
let nuvemDasFichas = null,
  ultimaEdicao = 0,
  meuId = null,
  nuvemOk = false;
/* as outras abas do site neste aparelho: ficha feita numa aparece na lista da mesa aberta na outra */
const outrasAbas = window.BroadcastChannel ? new BroadcastChannel('forja-fichas') : { postMessage() {}, addEventListener() {} };
const enviando = {},
  enviarDeNovo = {},
  relogiosDeEnvio = {},
  horaNaNuvem = {};
function mostraSincronia(s) {
  const el = $('#sync');
  el.className = 'sync' + (s === 'nuvem' ? ' ok' : s === 'erro' ? ' err' : '');
  el.lastElementChild.textContent = {
    nuvem: 'Sincronizado na sua conta',
    erro: 'Salvo só neste aparelho',
    conectando: 'Conectando…',
    local: 'Salvo neste aparelho'
  }[s];
}
/* enquadramento do retrato (usado por norm no carregamento; as telas do retrato ficam em 60-acoes) */
function arrumaFotoPos(ficha) {
  if (!ficha) return;
  const p = ficha.fotoPos;
  if (!p || typeof p !== 'object' || !ficha.foto) {
    delete ficha.fotoPos;
    return;
  }
  const n = (v, a, b, d) => {
    v = +v;
    return v !== null && isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
  };
  ficha.fotoPos = { x: Math.round(n(p.x, 0, 100, 50) * 10) / 10, y: Math.round(n(p.y, 0, 100, 50) * 10) / 10, z: Math.round(n(p.z, 1, 3, 1) * 100) / 100 };
  const r = n(p.r, 0.05, 20, 0);
  if (r) ficha.fotoPos.r = r;
}
/* conserta fichas já gravadas com o erro antigo: talentos vindos do texto (src 'nota') de outra edição/mundo ou repetidos pelo nome */
function limpaTalentosDeTexto(ficha) {
  const vistos = new Set();
  ficha.tl = ficha.tl.filter(talento => {
    const nome = String(talento.n || '').toLowerCase();
    if (talento.src === 'nota') {
      const d = TALENTOS_E_ITENS.T[talento.k];
      if (!d || vistos.has(nome) || !(homebrewLiberado(ficha, d) || pacoteLiberado(ficha, d))) return false;
    }
    vistos.add(nome);
    return true;
  });
}
function arrumaFicha(ficha) {
  if (ehCpr(ficha))
    return typeof cpArrumaFicha === 'function' ? cpArrumaFicha(ficha) : ficha; /* no carregamento, as de Cyberpunk são arrumadas no fim de 90-cyberpunk */
  if (swEsperaCatalogo(ficha)) return ficha; /* SW5e sem o catálogo ainda: arruma quando ele chegar (swRegistraTudo) */
  seguro(ficha);
  arrumaFotoPos(ficha);
  ficha.sis = ficha.sis || '2024';
  ficha.packs = ficha.packs || [];
  if (!ficha.grupos) {
    ficha.grupos = [];
    if (String(ficha.notas || '').trim()) ficha.grupos.push({ id: uid(), n: 'Geral', notas: [{ id: uid(), t: 'Anotações', x: ficha.notas }] });
  }
  if (typeof juntaTotens === 'function') juntaTotens(ficha); // 40-ficha/192
  ficha.idiomas = ficha.idiomas || [];
  ficha.ferr = ficha.ferr || {};
  ficha.res = ficha.res || {};
  ficha.feats = ficha.feats || [];
  ficha.itens = ficha.itens || [];
  if (typeof magiasDosItens === 'function') magiasDosItens(ficha); // varinhas e cajados (40-ficha/175)
  ficha.conc = ficha.conc || '';
  if (!ficha.tl) {
    ficha.tl = [];
    const k = TALENTOS_E_ITENS.BGTAL[ficha.bg];
    if (k) ficha.tl.push({ k, n: TALENTOS_E_ITENS.T[k].n, src: 'bg' });
    // talentos escritos só em texto: cada nome entra uma vez, e só a versão que vale nesta ficha (edição, pacotes e mundo).
    // Antes entravam todas as homônimas (Alerta de 2024, de 2014 e do SW5e juntas: iniciativa +14 na ficha de exemplo).
    const txt = String(ficha.talentos || '').toLowerCase();
    const nomesJa = new Set(ficha.tl.map(t => t.n.toLowerCase()));
    for (const key in TALENTOS_E_ITENS.T) {
      const d = TALENTOS_E_ITENS.T[key],
        nome = d.n.toLowerCase();
      if (key === k || nomesJa.has(nome) || !txt.includes(nome) || !(homebrewLiberado(ficha, d) || pacoteLiberado(ficha, d))) continue;
      nomesJa.add(nome);
      ficha.tl.push({ k: key, n: d.n, src: 'nota' });
    }
  }
  limpaTalentosDeTexto(ficha);
  ficha.hd = ficha.hd || {};
  ficha.slots = ficha.slots || {};
  ficha.magias = ficha.magias || [];
  ficha.armas = ficha.armas || [];
  ficha.moedas = ficha.moedas || { pc: 0, pp: 0, po: 0 };
  ficha.morte = ficha.morte || { s: 0, f: 0 };
  ficha.classes.forEach(classe => {
    if (classe.sk === undefined) {
      const s = REGRAS_DND.SUB[classe.c] || {};
      const k = Object.keys(s).find(k => s[k].n.toLowerCase() === String(classe.sub || '').toLowerCase());
      classe.sk = k || (classe.sub ? 'custom' : '');
    }
  });
  if (typeof veEstadoDaFicha === 'function') veEstadoDaFicha(ficha); // 40-ficha/091 (as do aparelho: aoIniciar de lá)
  return ficha;
}
for (const id in fichas) {
  try {
    arrumaFicha(fichas[id]);
  } catch (e) {}
}
/* minha ficha mudou em algo além de PV, espaços e usos (que já vão na hora): avisa a mesa para buscar */
const filaDeAvisos = { k: {} };
function fichaAvisa(id) {
  if (!SESSAO || !usuarioLogado) return;
  const membro = membrosDaMesa.find(x => x.user_id === usuarioLogado.id),
    ficha = fichas[id];
  if (!membro || membro.ficha_id !== id || !ficha) return;
  if (membro.privada) {
    mandaParaMesa('fm', { u: usuarioLogado.id });
    publicaAuras();
    return;
  }
  const { pv, pvPub, slots, pactUsed, res, conc, morte, tfAtiva, updatedAt, ...x } = ficha,
    k = JSON.stringify(x),
    a = filaDeAvisos.k[id];
  filaDeAvisos.k[id] = k;
  if (a !== k) mandaParaMesa('fm', { u: usuarioLogado.id });
}
function enviaFicha(id) {
  if (!nuvemDasFichas || !fichas[id] || id === ID_SO_LEITURA || fichas[id].dono !== meuId) return;
  if (enviando[id]) {
    enviarDeNovo[id] = 1;
    return enviando[id]; // quem espera o envio espera também a volta seguinte
  }
  enviando[id] = Promise.resolve(nuvemDasFichas.db.doc(nuvemDasFichas.base + '/' + id).set(clone(fichas[id])))
    .then(() => {
      horaNaNuvem[id] = fichas[id] && fichas[id].updatedAt;
      mostraSincronia('nuvem');
      outrasAbas.postMessage({ enviou: id });
      try {
        fichaAvisa(id);
      } catch (e) {}
    })
    .catch(() => mostraSincronia('erro'))
    .finally(() => {
      enviando[id] = 0;
      if (enviarDeNovo[id]) {
        enviarDeNovo[id] = 0;
        return enviaFicha(id);
      }
    });
  return enviando[id];
}
/* manda já as fichas que ainda esperavam a hora de subir (saindo da conta, trocando de aba); espera no máximo 4 s */
function enviaFichasPendentes() {
  const ids = Object.keys(fichas).filter(id => relogiosDeEnvio[id] && (fichas[id].updatedAt || 0) > (horaNaNuvem[id] || 0));
  ids.forEach(id => clearTimeout(relogiosDeEnvio[id]));
  return Promise.race([Promise.all(ids.map(enviaFicha)), new Promise(pronto => setTimeout(pronto, 4000))]);
}
/* ---- desfazer da própria ficha: PV, espaços, usos, itens gastos e concentração ----
   guarda como a ficha estava na gravação anterior. Dano que outra pessoa aplicou não entra: isso é com o mestre */
const HISTORICO_DA_FICHA = { L: [], u: {}, mudo: 0 },
  soNumerosEMarcas = o => {
    const r = {};
    Object.entries(o || {}).forEach(([k, v]) => {
      if (typeof v === 'number' && v) r[k] = v;
    });
    return r;
  };
const retratoDaFicha = ficha => ({
  at: +(ficha.pv || {}).atual || 0,
  te: +(ficha.pv || {}).temp || 0,
  mo: JSON.stringify(ficha.morte || { s: 0, f: 0 }),
  co: ficha.conc || '',
  pu: +ficha.pactUsed || 0,
  sl: soNumerosEMarcas(ficha.slots),
  rs: soNumerosEMarcas(ficha.res),
  hd: soNumerosEMarcas(ficha.hd),
  it: (ficha.itens || []).map(x => [x.n, +x.q || 0, +x.cg || 0]),
  mu: (ficha.magias || []).map(x => [x.nome, +(x.usos || {}).u || 0]),
  nv: (ficha.classes || []).reduce((a, x) => a + (+x.n || 0), 0),
  // Cyberpunk: o desfazer também volta a munição de cada arma (f.cp.armas[].mun)
  cm: ehCpr(ficha) ? ((ficha.cp || {}).armas || []).map(x => [x.n, +x.mun || 0]) : []
});
// PV máximo para o desfazer: o Cyberpunk tem conta própria (cpCalcula)
const pvDaFichaPvMax = f => (ehCpr(f) && typeof cpCalcula === 'function' ? cpCalcula(f).pv : calcula(f).pv);
const mesmoConteudo = (a, b) => JSON.stringify(a) === JSON.stringify(b),
  mesmosNomes = (a, b) => a.length === b.length && a.every((x, i) => x[0] === b[i][0]);
function guardaParaDesfazer(ficha) {
  const agora = retratoDaFicha(ficha),
    anterior = HISTORICO_DA_FICHA.u[ficha.id];
  HISTORICO_DA_FICHA.u[ficha.id] = agora;
  if (!anterior || HISTORICO_DA_FICHA.mudo || COMBATE.ref || anterior.nv !== agora.nv || mesmoConteudo(anterior, agora)) return;
  const m = (x, y) => mesmosNomes(x, y) || mesmoConteudo(x, y);
  if (!m(anterior.it, agora.it) && mesmoConteudo({ ...anterior, it: 0 }, { ...agora, it: 0 })) return;
  if (!m(anterior.mu, agora.mu) && mesmoConteudo({ ...anterior, mu: 0 }, { ...agora, mu: 0 })) return; // magia posta ou tirada: o desfazer só volta usos
  if (!m(anterior.cm || [], agora.cm || []) && mesmoConteudo({ ...anterior, cm: 0 }, { ...agora, cm: 0 })) return; // arma posta ou tirada no Cyberpunk: nada a desfazer
  const t = Date.now(),
    u = HISTORICO_DA_FICHA.L[HISTORICO_DA_FICHA.L.length - 1];
  if (u && u.id === ficha.id && t - u.t < 500) {
    u.d = agora;
    u.t = t;
    if (mesmoConteudo(u.a, u.d)) HISTORICO_DA_FICHA.L.pop();
  } else {
    HISTORICO_DA_FICHA.L.push({ id: ficha.id, t, a: anterior, d: agora });
    if (HISTORICO_DA_FICHA.L.length > 30) HISTORICO_DA_FICHA.L.shift();
  }
  if (typeof desenhaDesfazer === 'function') desenhaDesfazer();
}
function textoDaMudanca(E_) {
  const { a: antes, d: depois } = E_,
    partes = [],
    ficha = fichas[E_.id],
    sg_ = v => (v > 0 ? '+' : '−') + Math.abs(v);
  if (antes.at !== depois.at) partes.push(sg_(depois.at - antes.at) + ' PV');
  if (antes.te !== depois.te) partes.push(sg_(depois.te - antes.te) + ' PV temp.');
  const ks = (x, y) => [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => (x[k] || 0) !== (y[k] || 0));
  ks(antes.sl, depois.sl).forEach(k => partes.push('espaço de ' + k + 'º'));
  if (antes.pu !== depois.pu) partes.push('espaço de pacto');
  const R_ = ks(antes.rs, depois.rs);
  if (R_.length) {
    let recursos = [];
    try {
      recursos = recursosDaFicha(ficha, calcula(ficha));
    } catch (e) {}
    R_.forEach(k => partes.push((recursos.find(x => x.id === k) || {}).n || 'uso'));
  }
  if (ks(antes.hd, depois.hd).length) partes.push('dado de vida');
  if (mesmosNomes(antes.it, depois.it))
    antes.it.forEach((x, i) => {
      if (!mesmoConteudo(x, depois.it[i])) partes.push(x[0]);
    });
  if (mesmosNomes(antes.mu, depois.mu))
    antes.mu.forEach((x, i) => {
      if (!mesmoConteudo(x, depois.mu[i])) partes.push(x[0]);
    });
  if (mesmosNomes(antes.cm || [], depois.cm || []))
    (antes.cm || []).forEach((x, i) => {
      if (x[1] !== depois.cm[i][1]) partes.push('munição de ' + x[0]);
    });
  if (antes.co !== depois.co) partes.push(depois.co ? 'concentração em ' + depois.co : 'fim da concentração');
  if (antes.mo !== depois.mo && !partes.length) partes.push('teste contra a morte');
  return partes.slice(0, 3).join(', ') + (partes.length > 3 ? ' e mais ' + (partes.length - 3) : '') || 'mudança';
}
function pvDaFichaAplica(registro, volta) {
  const ficha = fichas[registro.id];
  if (!ficha || ficha.deleted) return;
  const para = volta ? registro.a : registro.d,
    deOnde = volta ? registro.d : registro.a,
    ajusta = (cur, x, y) => Math.max(0, (+cur || 0) + x - y);
  ficha.pv = ficha.pv || {};
  ficha.pv.atual = Math.min(pvDaFichaPvMax(ficha), ajusta(ficha.pv.atual, para.at, deOnde.at));
  {
    const armas = (ficha.cp || {}).armas || [];
    if (
      ehCpr(ficha) &&
      mesmosNomes(para.cm || [], deOnde.cm || []) &&
      mesmosNomes(
        para.cm || [],
        armas.map(x => [x.n])
      )
    )
      para.cm.forEach((x, i) => {
        if (x[1] !== deOnde.cm[i][1]) armas[i].mun = ajusta(armas[i].mun, x[1], deOnde.cm[i][1]);
      });
  }
  ficha.pv.temp = ajusta(ficha.pv.temp, para.te, deOnde.te);
  ficha.pactUsed = ajusta(ficha.pactUsed, para.pu, deOnde.pu);
  [
    ['slots', 'sl'],
    ['res', 'rs'],
    ['hd', 'hd']
  ].forEach(([k, q]) => {
    const o = (ficha[k] = ficha[k] || {});
    new Set([...Object.keys(para[q]), ...Object.keys(deOnde[q])]).forEach(i => {
      const x = para[q][i] || 0,
        y = deOnde[q][i] || 0;
      if (x !== y) o[i] = ajusta(o[i], x, y);
    });
  });
  const it = (ficha.itens || []).map(x => [x.n]);
  if (mesmosNomes(para.it, deOnde.it) && mesmosNomes(para.it, it))
    para.it.forEach((x, i) => {
      const y = deOnde.it[i],
        z = ficha.itens[i];
      if (x[1] !== y[1]) z.q = ajusta(z.q, x[1], y[1]);
      if (x[2] !== y[2]) z.cg = ajusta(z.cg, x[2], y[2]);
    });
  const mu = (ficha.magias || []).map(x => [x.nome]);
  if (mesmosNomes(para.mu, deOnde.mu) && mesmosNomes(para.mu, mu))
    para.mu.forEach((x, i) => {
      const y = deOnde.mu[i],
        z = ficha.magias[i];
      if (x[1] !== y[1] && z.usos) z.usos.u = ajusta(z.usos.u, x[1], y[1]);
    });
  if (mesmoConteudo(ficha.conc || '', deOnde.co)) ficha.conc = para.co;
  if (JSON.stringify(ficha.morte || { s: 0, f: 0 }) === deOnde.mo) ficha.morte = JSON.parse(para.mo);
  if (ficha.pv.atual > 0) ficha.morte = { s: 0, f: 0 };
  HISTORICO_DA_FICHA.mudo++;
  try {
    salvaFicha(ficha);
  } finally {
    HISTORICO_DA_FICHA.mudo--;
  }
  if (registro.eco && SESSAO) {
    const token = MAPA.toks.get(registro.eco.t),
      x = volta ? registro.eco.a : registro.eco.d,
      y = volta ? registro.eco.d : registro.eco.a;
    if (token && mesmoConteudo((token.dados || {}).eco, y)) salvaDadosDoToken(token, { eco: copiaFunda(x) });
  }
  if ((view === 'ficha' || (typeof FICHA_RAPIDA !== 'undefined' && FICHA_RAPIDA.ab)) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  if (SESSAO && view === 'sessao') desenhaMapaTokens();
}
/* a ação gasta junto volta junto */
function pvDaFichaEconomia(token, dados, d) {
  if (!SESSAO || SESSAO.souMestre || !token || token.membro !== usuarioLogado.id) return;
  const ficha = minhaFicha(),
    k = () => {
      const u = HISTORICO_DA_FICHA.L[HISTORICO_DA_FICHA.L.length - 1];
      if (u && ficha && u.id === ficha.id && Math.abs(Date.now() - u.t) < 900) {
        if (u.eco) u.eco.d = copiaFunda(d);
        else u.eco = { t: token.id, a: copiaFunda(dados), d: copiaFunda(d) };
      }
    };
  setTimeout(k, 60);
}
const ultimaMudanca = id => {
  for (let i = HISTORICO_DA_FICHA.L.length - 1; i >= 0; i--) if (HISTORICO_DA_FICHA.L[i].id === id) return HISTORICO_DA_FICHA.L[i];
  return null;
};
function desfazNaFicha(id) {
  const E_ = ultimaMudanca(id);
  if (!E_) return false;
  HISTORICO_DA_FICHA.L = HISTORICO_DA_FICHA.L.filter(x => x !== E_);
  pvDaFichaAplica(E_, true);
  desenhaDesfazer();
  desfaz(
    '↶ Desfeito: ' + esc(textoDaMudanca(E_)),
    () => {
      pvDaFichaAplica(E_, false);
      E_.t = Date.now();
      HISTORICO_DA_FICHA.L.push(E_);
      desenhaDesfazer();
      if (view === 'ficha') desenhaFicha();
    },
    9000,
    'Refazer'
  );
  return true;
}
const pvDaFichaBotao = ficha => {
  if (soLeitura && ficha.id === ID_SO_LEITURA) return '';
  const u = ultimaMudanca(ficha.id);
  return u
    ? `<button class="btn ghost" data-a="fhvolta" data-v="${esc(ficha.id)}" title="Desfazer: ${esc(textoDaMudanca(u))}"` +
        ` aria-label="Desfazer: ${esc(textoDaMudanca(u))}">↶ <span class="fhtx">${esc(textoDaMudanca(u))}</span></button>`
    : '';
};
let relogioDoHistorico = 0;
function desenhaDesfazer() {
  clearTimeout(relogioDoHistorico);
  relogioDoHistorico = setTimeout(() => {
    document.querySelectorAll('[data-a=obvolta]').forEach(b => (b.disabled = !objetosParaDesfazer().length));
    if (SESSAO && view === 'sessao' && abaDaSessao === 'mapa') desenhaIniciativa();
  }, 80);
}
function salvaFicha(ficha) {
  if (soLeitura && ficha.id === ID_SO_LEITURA) return;
  poeMagiasSempre(ficha); // 40-ficha/161
  try {
    guardaParaDesfazer(ficha);
  } catch (e) {}
  try {
    if (SESSAO && usuarioLogado) {
      const membro = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
      if (membro && membro.ficha_id === ficha.id) {
        clearTimeout(salvaFicha._pv);
        salvaFicha._pv = setTimeout(() => {
          try {
            if (!membro.privada)
              mandaParaMesa('pvf', {
                u: usuarioLogado.id,
                a: +ficha.pv.atual || 0,
                t: +ficha.pv.temp || 0,
                ta: ficha.tfAtiva || null,
                c: ficha.conc || '',
                m: ficha.morte || null,
                sl: ficha.slots || {},
                pu: +ficha.pactUsed || 0,
                rs: ficha.res || {}
              });
            if (view === 'sessao' && abaDaSessao === 'mapa') desenhaMapaTokens();
          } catch (e) {}
        }, 200);
      }
    }
  } catch (e) {}
  /* resumo de vida e defesa: o que os colegas veem quando a ficha é privada (banco/2026-12-21_pv_publico.sql) */ try {
    if (ehCpr(ficha)) {
      const c = cpCalcula(ficha),
        A = ficha.cp.armad;
      ficha.pvPub = { a: Math.max(0, +ficha.pv.atual || 0), m: c.pv, t: 0, ca: A.corpo && A.corpo.k ? +A.corpo.pbAt || 0 : 0 };
    } else {
      const c = calcula(ficha);
      ficha.pvPub = { a: Math.max(0, +ficha.pv.atual || 0), m: c.pv, t: Math.max(0, +ficha.pv.temp || 0), ca: c.ca };
    }
  } catch (e) {}
  if (meuId) {
    if (!ficha.dono) ficha.dono = meuId;
    delete ficha.semConta;
  } else if (!ficha.dono) ficha.semConta = 1;
  ficha.updatedAt = Date.now();
  ultimaEdicao = Date.now();
  fichas[ficha.id] = ficha;
  // a ficha sobe inteira: com foto passa de 100 KB, então espera mais para juntar vários toques num envio só
  const pesada = ((GRAVACAO.textos.get(ficha.id) || {}).texto || '').length > 100000;
  gravaNoAparelho(ficha.id);
  clearTimeout(relogiosDeEnvio[ficha.id]);
  relogiosDeEnvio[ficha.id] = setTimeout(() => enviaFicha(ficha.id), pesada ? 2000 : 700);
  if (SESSAO) concentracaoMudou(ficha);
  confereTransformacaoLigada(ficha); // 40-ficha/091
}
aoIniciar(async () => {
  try {
    if (!window.claude || !claude.use) {
      mostraSincronia('local');
      return;
    }
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) {
      mostraSincronia('local');
      return;
    }
    const me = await user.id();
    if (!me) {
      mostraSincronia('local');
      return;
    }
    ligarNuvem(db, me);
  } catch (e) {
    mostraSincronia('local');
  }
});
/* biblioteca do banco: vem junto com o site; se falhar, usa a CDN */
let pedidoDoSupabase = null;
function bibliotecaDoSupabase() {
  if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
  return (pedidoDoSupabase =
    pedidoDoSupabase ||
    scriptPoe(window.SUPA_URL || 'lib/supabase.js')
      .then(() => {
        if (!window.supabase || !window.supabase.createClient) throw 0;
        return window.supabase;
      })
      .catch(() => import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'))
      .catch(e => {
        pedidoDoSupabase = null;
        throw e;
      }));
}
function scriptPoe(u) {
  return new Promise((ok, no) => {
    const elemento = document.createElement('script');
    elemento.src = u;
    elemento.onload = () => ok();
    elemento.onerror = () => {
      elemento.remove();
      no(new Error('não carregou ' + u));
    };
    document.head.appendChild(elemento);
  });
}
/* ---- dados pesados: textos das magias e monstros do SRD ----
   no site publicado eles chegam depois da primeira tela (construir.js preenche window.DADOS_URL) */
const DADOS = { p: null, fim: false },
  dadosProntos = () => !!(window.SRD52 && window.MAGTX) && typeof SRDMON !== 'undefined' && typeof MONSTROS_WARCRAFT !== 'undefined';
const dadosPedidos = {},
  baixaDadosUmaVez = u =>
    (dadosPedidos[u] =
      dadosPedidos[u] ||
      scriptPoe(u)
        .catch(() => new Promise(r => setTimeout(r, 1500)).then(() => scriptPoe(u)))
        .catch(e => {
          delete dadosPedidos[u];
          throw e;
        }));
/* no Cyberpunk só as silhuetas dos tokens (tokarte) chegam sozinhas; textos de magias e monstros do D&D esperam alguém precisar
   (um toque em DADOS_ACAO ou a troca para o D&D em poeModo) */
function dadosMesa() {
  return Promise.all((window.DADOS_URL || []).filter(u => /(^|\/)tokarte-/.test(u)).map(baixaDadosUmaVez)).catch(() => {});
}
function dadosInicio() {
  return modoDoSite() === 'cpr' ? dadosMesa() : dadosCarrega();
}
function dadosCarrega() {
  if (dadosProntos()) return Promise.resolve(true);
  if (DADOS.p) return DADOS.p;
  const um = baixaDadosUmaVez;
  return (DADOS.p = Promise.all((window.DADOS_URL || []).map(um))
    .then(
      () => true,
      () => false
    )
    .then(ok => {
      DADOS.p = null;
      DADOS.fim = true;
      if (ok) {
        const a = document.activeElement,
          dig = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
        if (!dig && !$('#modalroot').innerHTML) {
          if (view === 'oficina') desenhaOficina();
          else if (view === 'ficha' && abaDaFicha === 'magias') desenhaFicha();
        }
      }
      return ok;
    }));
}
/* toques que dependem deles esperam a chegada (poucos segundos, e só na primeira visita) */
const DADOS_ACAO = new Set([
  'infomag',
  'cast',
  'castja',
  'magtipo',
  'docast',
  'moncast',
  'reacusa',
  'rpusa',
  'cmdesc',
  'srdver',
  'srdcat',
  'srdcopia',
  'mptoksrd',
  'mptoknovo',
  'addmag',
  'catmag'
]);
function dadosEspera(a, fn) {
  if (dadosProntos() || DADOS.fim || !DADOS_ACAO.has(a) || !(window.DADOS_URL || []).length) return false;
  let foi = false;
  const vai = () => {
    if (!foi) {
      foi = true;
      fn();
    }
  };
  dadosCarrega().then(vai);
  setTimeout(vai, 6000);
  return true;
}
/* ---- limpeza do que vem de fora ----
   todo dado do banco e do canal ao vivo passa por aqui antes de entrar no app. Texto livre (nome, notas,
   descrições) fica como está, porque as telas já o protegem com esc(). Números, identificadores, cores e
   imagens não podem trazer aspas nem sinais de HTML. O teste injecao.py cobre cada campo */
const CAMPOS_NUMERICOS_SEGUROS = new Set(
    (
      'id x y x0 y0 x1 y1 r r2 r3 cd dc v w h sv ca ac q cg cgm max min atual temp hp tam ' +
      'alt ex exa insp p u k lv nv ts larg rest iv tema_v esc cel ox oy m int nat secreta ' +
      'oculto'
    ).split(' ')
  ),
  SUBCAMPOS_NUMERICOS_SEGUROS = new Set('attr fx pv pts slots res usos grade a b morte moedas hd'.split(' ')),
  CAMPOS_DE_IMAGEM_SEGUROS = new Set('img img2 mini foto fundo retrato'.split(' '));
const textoSeguro = v => (typeof v === 'string' ? v.replace(/[<>"'`]/g, '') : v),
  soImagemSegura = v => (typeof v === 'string' && /[<>"'`\\\n]/.test(v) ? '' : v),
  soCorSegura = v => (typeof v === 'string' && !/^[#\w(),.% \/-]*$/.test(v) ? '' : v);
function seguro(ficha, sub, n = 0) {
  if (!ficha || typeof ficha !== 'object' || n > 14) return ficha;
  for (const k in ficha) {
    const v = ficha[k];
    if (v && typeof v === 'object') {
      if (k === 'classes' && Array.isArray(v))
        v.forEach(c => {
          if (c && typeof c === 'object') c.n = textoSeguro(c.n);
        });
      seguro(v, sub || SUBCAMPOS_NUMERICOS_SEGUROS.has(k), n + 1);
    } else if (typeof v === 'string') {
      if (CAMPOS_DE_IMAGEM_SEGUROS.has(k)) ficha[k] = soImagemSegura(v);
      else if (k === 'cor') ficha[k] = soCorSegura(v);
      else if (sub || CAMPOS_NUMERICOS_SEGUROS.has(k)) ficha[k] = textoSeguro(v);
    }
  }
  return ficha;
}
function supabaseComRepeticao(sb) {
  const embrulha = o =>
    new Proxy(o, {
      get(alvo, k) {
        const valor = alvo[k];
        if (typeof valor !== 'function') return valor;
        if (k === 'then')
          return (a, b) =>
            valor.call(
              alvo,
              r => {
                if (r && r.data) seguro(r.data);
                return a ? a(r) : r;
              },
              b
            );
        return (...x) => {
          const y = valor.apply(alvo, x);
          return y && typeof y === 'object' && !(y instanceof Promise) ? embrulha(y) : y;
        };
      }
    });
  return new Proxy(sb, {
    get(t, k) {
      const v = t[k];
      if (k === 'from' || k === 'rpc') return (...x) => embrulha(v.apply(t, x));
      return typeof v === 'function' ? v.bind(t) : v;
    }
  });
}
function ligarNuvem(db, me) {
  nuvemDasFichas = { db, base: 'data/users/' + me };
  meuId = me;
  mostraSincronia('conectando');
  const to = setTimeout(() => mostraSincronia('local'), 10000);
  db.collection(nuvemDasFichas.base).onSnapshot(
    snap => {
      clearTimeout(to);
      let ch = false,
        curCh = false;
      for (const d of snap.docs) {
        const r = d.data();
        if (!r || (r.dono && r.dono !== me)) continue;
        const id = r.id || d.id;
        horaNaNuvem[id] = r.updatedAt || 0;
        const l = fichas[id];
        if (!l || (r.updatedAt || 0) > (l.updatedAt || 0)) {
          fichas[id] = arrumaFicha(clone(r));
          ch = true;
          if (id === idDaFichaAberta) curCh = true;
        }
        if (fichas[id].dono !== me) {
          fichas[id].dono = me;
          ch = true;
        }
      }
      if (!(snap.metadata && snap.metadata.fromCache)) {
        for (const id in fichas) {
          const ficha = fichas[id];
          if (ficha.semConta && !ficha.dono) {
            ficha.dono = me;
            delete ficha.semConta;
            ch = true;
          }
          if (ficha.dono === me && (!(id in horaNaNuvem) || (ficha.updatedAt || 0) > horaNaNuvem[id])) enviaFicha(id);
        }
        if (!nuvemOk) {
          nuvemOk = true;
          ch = true;
        }
        mostraSincronia('nuvem');
      }
      if (ch) {
        gravaNoAparelho();
        if (view === 'inicio') desenhaListaDeFichas();
        else if (view === 'ficha' && curCh && Date.now() - ultimaEdicao > 4000) desenhaFicha();
        else if ((view === 'sessoes' || view === 'sessao') && typeof mesaFichasAtualiza === 'function') mesaFichasAtualiza();
      }
    },
    () => mostraSincronia('erro')
  );
  db.collection(nuvemDasFichas.base + '/lists/hb').onSnapshot(
    snap => {
      let ch = false;
      const seen = {};
      for (const d of snap.docs) {
        const r = d.data();
        if (!r) continue;
        const id = r.id || d.id;
        seen[id] = r.updatedAt || 0;
        const l = CRIACOES[id];
        if (!l || (r.updatedAt || 0) > (l.updatedAt || 0)) {
          CRIACOES[id] = clone(r);
          ch = true;
        }
      }
      if (!(snap.metadata && snap.metadata.fromCache))
        for (const id in CRIACOES) if (!(id in seen) || (CRIACOES[id].updatedAt || 0) > seen[id]) enviaCriacao(id);
      if (ch) {
        gravaCriacoes();
        registraCriacoes();
        if (view === 'oficina') desenhaOficina();
      }
    },
    () => {}
  );
}
/* ---------- Nuvem própria (Supabase), ativada pelo config.js ---------- */
let SUPABASE = null,
  usuarioLogado = null;
function bancoDaConta(sb, uid) {
  const kindOf = p => (p.includes('/lists/hb') ? 'hb' : 'ficha');
  return {
    doc(p) {
      const id = p.split('/').pop(),
        kind = kindOf(p);
      return {
        set: o =>
          sb
            .from('registros')
            .upsert({ user_id: uid, kind, id, data: o, updated_at: new Date().toISOString() }, { onConflict: 'user_id,kind,id' })
            .then(r => {
              if (r.error) throw r.error;
            })
      };
    },
    collection(p) {
      const kind = kindOf(p);
      return {
        onSnapshot(cb, err) {
          /* guarda o que já veio; depois só baixa o que mudou */
          const guardados = new Map();
          let cheio = false,
            ocup = false;
          const consulta = c => sb.from('registros').select(c).eq('user_id', uid).eq('kind', kind),
            poe = L => L.forEach(x => guardados.set(x.id, x)),
            ck = r => {
              if (r.error) throw r.error;
              return r.data || [];
            };
          const load = async () => {
            if (ocup) return;
            ocup = true;
            try {
              if (!cheio) {
                poe(ck(await consulta('id,data,updated_at')));
                cheio = true;
              } else {
                const I = ck(await consulta('id,updated_at')),
                  ids = new Set(I.map(x => x.id)),
                  mud = I.filter(x => !guardados.has(x.id) || guardados.get(x.id).updated_at !== x.updated_at).map(x => x.id);
                [...guardados.keys()].forEach(k => {
                  if (!ids.has(k)) guardados.delete(k);
                });
                if (mud.length) poe(ck(mud.length > 40 ? await consulta('id,data,updated_at') : await consulta('id,data,updated_at').in('id', mud)));
              }
              cb({ docs: [...guardados.values()].map(x => ({ id: x.id, data: () => x.data })), metadata: { fromCache: false } });
            } catch (e) {
              err && err(e);
            } finally {
              ocup = false;
            }
          };
          load();
          /* aba escondida não pergunta nada; ao voltar para ela, confere na hora ("focus" e "visibilitychange" juntos dão uma
             conferência só: load ignora o pedido que chega com outro em andamento) */
          const confere = () => {
            if (usuarioLogado && !document.hidden) load();
          };
          outrasAbas.addEventListener('message', () => usuarioLogado && load()); // mesmo escondida: a pessoa volta e já encontra
          setInterval(confere, 60000);
          addEventListener('focus', confere);
          document.addEventListener('visibilitychange', confere);
        }
      };
    }
  };
}
/* ---------- Esqueci minha senha ----------
   O link do e-mail de recuperação volta para o site com "#...type=recovery" (ou com "#error=..." se venceu).
   O Supabase lê esse endereço ao iniciar e já deixa a pessoa logada; então guardamos o aviso antes, para abrir
   a tela de senha nova logo depois de entrar. */
const RECUPERACAO_DE_SENHA = (() => {
  const endereco = location.hash || '';
  if (/type=recovery/.test(endereco)) return 'trocar';
  if (/error_code=otp_expired|error=access_denied/.test(endereco)) return 'vencido';
  return '';
})();
function senhaNovaModal() {
  abreJanela(
    `<h3>Crie uma senha nova</h3>` +
      `<p class="mute" style="margin-top:0">Você entrou pelo link do e-mail. Escolha a senha que vai usar daqui em diante.` +
      `</p><label for="rs-s1">Nova senha</label>` +
      `<input id="rs-s1" type="password" autocomplete="new-password" placeholder="mínimo 6 caracteres">` +
      `<label for="rs-s2" style="margin-top:8px">Repita a nova senha</label>` +
      `<input id="rs-s2" type="password" autocomplete="new-password">` +
      `<p id="rs-msg" class="mute" role="status" style="font-size:14px;min-height:20px;margin:10px 0 0"></p>` +
      `<div class="row" style="margin-top:8px"><button class="btn pri" data-a="salvasenhanova">Salvar a senha nova</button>` +
      `<button class="btn ghost" data-a="fechamodal">Depois</button></div>`
  );
  setTimeout(() => {
    const campo = $('#rs-s1');
    if (campo) campo.focus();
  }, 50);
}
/* tira o "#access_token..." do endereço, para não ficar na barra nem no histórico */
function limparEnderecoDaRecuperacao() {
  if (/access_token|type=recovery|error_code/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#inicio');
}
/* manda o e-mail com o link para criar senha nova (mesma resposta exista ou não a conta, para não revelar quem tem cadastro) */
async function iniciaSupabase() {
  const N = window.NUVEM;
  if (!N || !N.url || !N.chave || (window.claude && claude.use)) return marcaVisitante(false);
  $('#contaBtn').hidden = false;
  try {
    const lib = window.__supaMock || (await bibliotecaDoSupabase());
    SUPABASE = supabaseComRepeticao(
      lib.createClient(
        String(N.url)
          .trim()
          .replace(/\/(rest|auth)\/v1\/?.*$/, '')
          .replace(/\/+$/, ''),
        String(N.chave).trim()
      )
    );
    if (typeof viradaDoHub === 'function') await viradaDoHub(); // 30-telas/015: uma saída geral no lançamento do hub
    const { data } = await SUPABASE.auth.getSession();
    if (data && data.session) {
      entrouSupabase(data.session.user);
      if (RECUPERACAO_DE_SENHA === 'trocar') {
        limparEnderecoDaRecuperacao();
        senhaNovaModal();
      }
    } else if (RECUPERACAO_DE_SENHA === 'vencido') {
      limparEnderecoDaRecuperacao();
      modoDoLogin = 'entrar';
      loginTela();
      const msg = $('#cx-msg');
      if (msg) msg.textContent = 'O link para criar senha nova venceu ou já foi usado. Escreva seu e-mail e peça outro.';
    } else {
      let sc = null;
      try {
        sc = localStorage.getItem('forja.semconta');
      } catch (e) {}
      // visitante novo vê a apresentação da Forja (30-telas/015-hub); a caixa de entrar abre pelo "Começar a forjar"
      if (!sc) marcaVisitante(true); // 30-telas/015: fica na apresentação até entrar ou seguir sem conta
      if (!sc && !location.hash.slice(1)) vaiPara('entrada');
      else if (!sc && !location.hash.startsWith('#ver/') && telaDoVisitante(location.hash.slice(1).split('/')[0]) !== location.hash.slice(1).split('/')[0])
        abreRota();
      else if (!sc && !location.hash.startsWith('#ver/') && location.hash !== '#entrada') loginTela();
    }
  } catch (e) {
    // sem o banco não há como entrar: libera o site para usar só neste aparelho
    marcaVisitante(false);
    mostraSincronia('erro');
  }
}
const apelidoDe = u => (u && u.user_metadata && u.user_metadata.nick) || '';
function entrouSupabase(usuario) {
  if (TV) {
    ligaTv(usuario);
    return;
  }
  usuarioLogado = usuario;
  if (typeof marcaVisitante === 'function') marcaVisitante(false);
  if (criacaoPendente)
    setTimeout(() => {
      if (criacaoPendente) abreCriacaoRecebida(...criacaoPendente);
    }, 600);
  contaPinta();
  PFpuxa();
  ligarNuvem(bancoDaConta(SUPABASE, usuario.id), usuario.id);
  let sid = null;
  try {
    sid = localStorage.getItem(CHAVE_DA_SESSAO);
  } catch (e) {}
  if (sid)
    abreMesa(sid, view === 'sessao' || view === 'sessoes').then(() => {
      if (view === 'sessao' || view === 'sessoes') desenhaMesa();
    });
  else if (view === 'sessao' || view === 'sessoes') desenhaMesa();
  // quem tem conta começa na página principal da Forja (30-telas/015-hub), a menos que o endereço peça outra tela
  if (!location.hash.slice(1) || view === 'entrada') vaiPara('hub');
  else if (view === 'hub') renderHub();
}
let modoDoLogin = 'entrar'; /* APP_VER fica em src/app/00-versao/010-versao.js */
function loginTela(modo) {
  if (modo) modoDoLogin = modo;
  let el = $('#loginTela');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loginTela';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Entrar em A Forja');
    document.body.appendChild(el);
  }
  const novo = modoDoLogin === 'criar';
  el.innerHTML =
    `<div class="lg"><div class="marca">` +
    `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">` +
    `<path d="M16 2 28.1 9v14L16 30 3.9 23V9Z"/>` +
    `<path stroke-width="1.5" d="M16 7.4 23.5 20.3h-15ZM16 2v5.4L28.1 9l-4.6 11.3 4.6 2.7M16 7.4 3.9 9l4.6 11.3L3.9` +
    ` 23m4.6-2.7L16 30l7.5-9.7"/></svg><h1>A Forja</h1>` +
    `<p>Entre para ver suas mesas, amigos e fichas de D&amp;D, SW5e e Cyberpunk RED em qualquer aparelho.</p></div>` +
    `<button class="lgFecha" data-a="lgfecha" aria-label="Fechar e voltar à apresentação">✕</button>\n <div class="card">` +
    `<div class="seg"><button data-a="lgmodo" data-v="entrar" class="${novo ? '' : 'on'}">Entrar</button>` +
    `<button data-a="lgmodo" data-v="criar" class="${novo ? 'on' : ''}">Criar conta</button></div>\n ` +
    `<div><label for="cx-e">E-mail</label>` +
    `<input id="cx-e" type="email" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="email"` +
    ` inputmode="email"></div>\n <div><label for="cx-s">Senha</label>` +
    `<input id="cx-s" type="password" autocomplete="${novo ? 'new-password' : 'current-password'}"` +
    ` placeholder="mínimo 6 caracteres"></div>` +
    (novo ? '<div><label for="cx-n">Apelido (opcional)</label><input id="cx-n" maxlength="30" ' + 'placeholder="Como seus amigos te conhecem"></div>' : '') +
    `\n <p id="cx-msg" class="mute" style="font-size:14px;min-height:20px;margin:0" role="status"></p>\n ` +
    `<button class="btn pri" data-a="${novo ? 'criarconta' : 'entrarconta'}">${novo ? 'Criar conta e entrar' : 'Entrar'}` +
    `</button>` +
    (novo ? '' : '<button class="btn ghost sm" data-a="esquecisenha">Esqueci minha senha</button>') +
    `</div>\n <div style="text-align:center">` +
    `<button class="btn ghost" data-a="semconta" style="width:100%">Continuar sem conta</button>` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">As fichas ficam salvas só neste navegador. Você pode criar a` +
    ` conta depois.</p></div></div>`;
  setTimeout(() => {
    const i = $('#cx-e');
    if (i) i.focus();
  }, 50);
}
function fecharLogin() {
  const el = $('#loginTela');
  if (el) el.remove();
  if (view === 'inicio' || view === 'entrada') iniciaFundo();
}
function contaModal() {
  if (!SUPABASE) {
    mostraRolagem({ label: 'Conta', total: '—', det: 'Sem conexão com o servidor. Verifique a internet.' });
    return;
  }
  if (usuarioLogado) {
    vaiPara('conta');
    return;
  }
  // na apresentação só existe uma caixa de entrar, a do visual dela
  if (visitante) return loginTela('entrar');
  abreJanela(
    `<h3>Entrar na sua conta</h3>` +
      `<p class="mute" style="margin-top:0">Entre para salvar suas fichas na nuvem e abrir em qualquer aparelho. As fichas` +
      ` que já estão neste navegador vão para a sua conta.</p>\n <div><label for="cx-e">E-mail</label>` +
      `<input id="cx-e" type="email" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="email"></div>` +
      `<div style="margin-top:10px"><label for="cx-s">Senha</label>` +
      `<input id="cx-s" type="password" autocomplete="current-password" placeholder="mínimo 6 caracteres"></div>\n ` +
      `<p id="cx-msg" class="mute" style="font-size:14px;min-height:20px;margin:10px 0 0"></p>\n ` +
      `<div class="row" style="margin-top:8px"><button class="btn pri" data-a="entrarconta">Entrar</button>` +
      `<button class="btn" data-a="criarconta">Criar conta</button>` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>` +
      `<button class="btn ghost sm" data-a="esquecisenha" style="margin-top:8px">Esqueci minha senha</button>`
  );
}
async function authSupabase(novo) {
  const email = $('#cx-e').value.trim().toLowerCase(),
    valor = $('#cx-s').value,
    msg = $('#cx-msg');
  if (!email || valor.length < 6) {
    msg.textContent = 'Preencha o e-mail e uma senha de pelo menos 6 caracteres.';
    return;
  }
  msg.textContent = novo ? 'Criando conta…' : 'Entrando…';
  try {
    const nk = ($('#cx-n') && $('#cx-n').value.trim().slice(0, 30)) || '';
    const resposta = novo
      ? await SUPABASE.auth.signUp(nk ? { email: email, password: valor, options: { data: { nick: nk } } } : { email: email, password: valor })
      : await SUPABASE.auth.signInWithPassword({ email: email, password: valor });
    if (resposta.error) {
      const mensagem = String(resposta.error.message || resposta.error.msg || resposta.error.code || 'erro');
      msg.textContent =
        (/invalid login credentials/i.test(mensagem)
          ? novo
            ? 'Não foi possível criar a conta.'
            : 'E-mail ou senha incorretos (ou a conta ainda não existe: use Criar conta).'
          : /api key|apikey|jwt|unauthorized|no api/i.test(mensagem)
            ? 'A chave do config.js está errada ou incompleta. Confira a Publishable key no Supabase.'
            : /not confirmed/i.test(mensagem)
              ? 'Confirme seu e-mail pelo link enviado e tente entrar de novo.'
              : /already/i.test(mensagem)
                ? 'Esse e-mail já tem conta. Use Entrar.'
                : /email/i.test(mensagem) && /invalid/i.test(mensagem)
                  ? 'O Supabase recusou esse e-mail.'
                  : /signups? not allowed|disabled/i.test(mensagem)
                    ? 'O cadastro está desativado no Supabase (Authentication → Sign In / Providers → Allow new users to sign up).'
                    : /password/i.test(mensagem)
                      ? 'Senha recusada pelo Supabase: use uma senha mais forte.'
                      : 'Não foi possível concluir.') +
        ' Detalhe: ' +
        mensagem;
      return;
    }
    if (!resposta.data.session) {
      msg.textContent = novo
        ? 'Conta criada, mas o Supabase ainda pede confirmação por e-mail (ou esse e-mail já ' +
          'foi cadastrado antes). Confira a caixa de entrada ou desligue "Confirm email" no ' +
          'Supabase e tente Entrar.'
        : 'Não foi possível entrar.';
      return;
    }
    fechaJanela();
    fecharLogin();
    entrouSupabase(resposta.data.session.user);
    mostraRolagem({ label: 'Conta', total: '✓', det: 'Conectado. Suas fichas agora ficam salvas na nuvem.' });
  } catch (err) {
    msg.textContent = 'Não foi possível conectar. Verifique a internet.';
  }
}
aoIniciar(() => iniciaSupabase().finally(soltaCliqueGuardado));
