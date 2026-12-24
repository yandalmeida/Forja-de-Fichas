const larguraDoMapa = () => (MAPA.meta && +MAPA.meta.w) || MAPA_PADRAO.w,
  alturaDoMapa = () => (MAPA.meta && +MAPA.meta.h) || MAPA_PADRAO.h;
const ehTabelaFaltando = e => {
  const s = (e && e.message) || '';
  return (
    !/row-level|policy|permission|42501/i.test(s + ' ' + ((e && e.code) || '')) && /sessao_mapa|sessao_tokens|relation|does not exist|schema cache/i.test(s)
  );
}; /* recusa da RLS não é tabela faltando: não desliga o mapa */
const montariaResponde = r =>
  !!(SESSAO && usuarioLogado && (r.membro ? r.membro === usuarioLogado.id : r.dono === usuarioLogado.id || (SESSAO.souMestre && !r.dono)));
/* o cavaleiro fica sempre em cima da montaria; quem responde por ele grava a posição */
function montariaSincroniza(token, m) {
  if (token.x === m.x && token.y === m.y) return false;
  token.x = m.x;
  token.y = m.y;
  if (montariaResponde(token)) {
    MAPA.montT = MAPA.montT || {};
    clearTimeout(MAPA.montT[token.id]);
    MAPA.montT[token.id] = setTimeout(() => {
      const v = MAPA.toks.get(token.id),
        montaria = v && montariaDe(v);
      if (v && montaria && (!MAPA.drag || MAPA.drag.id !== montaria.id)) {
        v.x = montaria.x;
        v.y = montaria.y;
        gravaMovimento(v);
      }
    }, 400);
  }
  return true;
}
const CORES_DAS_CONDICOES = {
  chocado: ['#38bdf8', '#0b1220'],
  amedrontado: ['#f8fafc', '#991b1b'],
  agarrado: ['#dc2626', '#fff'],
  atordoado: ['#facc15', '#1f2937'],
  caido: ['#3b82f6', '#fff'],
  cego: ['#eab308', '#fff'],
  contido: ['#f97316', '#fff'],
  enfeiticado: ['#f472b6', '#fff'],
  envenenado: ['#15803d', '#fff'],
  exausto: ['#991b1b', '#fff'],
  incapacitado: ['#1e3a8a', '#fff'],
  inconsciente: ['#ffffff', '#111827'],
  invisivel: ['#e5e7eb', '#475569'],
  paralisado: ['#6d28d9', '#fff'],
  petrificado: ['#9ca3af', '#fff'],
  surdo: ['#5b1a1a', '#fff'],
  concentrando: ['#06b6d4', '#fff'],
  morto: ['#111111', '#f5f5f5']
};
function condicaoAneis(tid, cds, exa, sz) {
  if (!cds.length) return { h: '', ext: 0 };
  const lista = cds.slice(0, 4),
    w = 11,
    g = 1.5,
    R = 50 + 2 + lista.length * (w + g) + 1,
    px = ((sz / 2) * R) / 50;
  const rings = lista
    .map((c, k) => {
      const r = 50 + 2 + k * (w + g) + w / 2,
        [bg, fg] = CORES_DAS_CONDICOES[c[0]] || ['#64748b', '#fff'],
        nome = (c[2].split(' (')[0] + (c[0] === 'exausto' && exa ? ' ' + exa : '')).toUpperCase(),
        id = `cr${String(tid).replace(/[^\w]/g, '')}_${k}`;
      return (
        `<circle r="${r}" fill="none" stroke="${bg}" stroke-width="${w}"` +
        ` stroke-opacity="${c[0] === 'invisivel' ? 0.55 : 0.92}"/>` +
        `<circle r="${r + w / 2}" fill="none" stroke="rgb(0 0 0/.35)" stroke-width=".8"/>` +
        `<path id="${id}t" d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0" fill="none"/>` +
        `<path id="${id}b" d="M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0" fill="none"/>` +
        `<text fill="${fg}" font-size="${w * 0.7}" font-weight="800" letter-spacing=".6" font-family="system-ui,sans-serif"` +
        ` dominant-baseline="central">` +
        `<textPath href="#${id}t" startOffset="50%" text-anchor="middle">${esc(nome)}</textPath></text>` +
        `<text fill="${fg}" font-size="${w * 0.7}" font-weight="800" letter-spacing=".6" font-family="system-ui,sans-serif"` +
        ` dominant-baseline="central">` +
        `<textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(nome)}</textPath></text>`
      );
    })
    .join('');
  return {
    h:
      `<svg class="tkcr" viewBox="${-R} ${-R} ${2 * R} ${2 * R}"` +
      ` style="width:${2 * px}px;height:${2 * px}px;left:${sz / 2 - px}px;top:${sz / 2 - px}px"` +
      ` aria-hidden="true">${rings}</svg>` +
      (cds.length > 4 ? `<span class="tkcmais">+${cds.length - 4}</span>` : ''),
    ext: px - sz / 2
  };
}
/* ---- tamanho do token: categorias ou valor livre, em quadrados ---- */
const tamanhoLimite = v => Math.max(TAMANHO_MIN, Math.min(TAMANHO_MAX, Math.round((+v || 1) * 100) / 100));
function sincronizaTamanho(elemento, v, de) {
  elemento.querySelectorAll('[data-tamn]').forEach(i => {
    if (i === de) return;
    if (i.type === 'range' && v > +i.max) i.max = v;
    i.value = v;
  });
  elemento.querySelector('small').textContent = tamanhoDica(v);
}
document.addEventListener(
  'change',
  evento => {
    const alvoDoClique = evento.target;
    if (!alvoDoClique || !alvoDoClique.dataset) return;
    if (alvoDoClique.dataset.tams !== undefined) {
      const o = alvoDoClique.selectedOptions[0],
        c = !!(o && o.dataset.cust !== undefined),
        elemento = alvoDoClique.closest('.tamg').querySelector('.tamx');
      if (c) tamanhoPersonalizado = alvoDoClique.dataset.tams || null;
      else if (tamanhoPersonalizado === alvoDoClique.dataset.tams) tamanhoPersonalizado = null;
      elemento.hidden = !c;
      if (c) sincronizaTamanho(elemento, +alvoDoClique.value || 1);
      return;
    }
    if (alvoDoClique.dataset.tamn !== undefined) {
      evento.stopPropagation();
      const elemento = alvoDoClique.closest('.tamx'),
        se = elemento.closest('.tamg').querySelector('[data-tams]'),
        v = tamanhoLimite(alvoDoClique.value);
      MAPA.tamMexe = false;
      se.querySelector('[data-cust]').value = v;
      se.querySelector('[data-cust]').selected = true;
      sincronizaTamanho(elemento, v);
      se.dispatchEvent(new Event('change', { bubbles: true }));
    }
  },
  true
);
/* prévia ao vivo no mapa enquanto arrasta ou digita */
document.addEventListener(
  'input',
  evento => {
    const alvoDoClique = evento.target;
    if (!alvoDoClique || !alvoDoClique.dataset || alvoDoClique.dataset.tamn === undefined) return;
    evento.stopPropagation();
    if (!(+alvoDoClique.value > 0)) return;
    const elemento = alvoDoClique.closest('.tamx'),
      se = elemento.closest('.tamg').querySelector('[data-tams]'),
      v = tamanhoLimite(alvoDoClique.value),
      o = se.querySelector('[data-cust]');
    o.value = v;
    o.selected = true;
    sincronizaTamanho(elemento, v, alvoDoClique);
    const token = se.dataset.mptam && MAPA.toks.get(se.dataset.mptam);
    if (token) {
      tamanhoPersonalizado = se.dataset.tams;
      MAPA.tamMexe = true;
      token.tam = v;
      desenhaMapaTokens();
    }
  },
  true
);
document.addEventListener(
  'focusout',
  e => {
    if (e.target && e.target.dataset && e.target.dataset.tamn !== undefined) MAPA.tamMexe = false;
  },
  true
);
const TAMANHO_EM_QUADRADOS = { Miúdo: 0.5, Pequeno: 1, Médio: 1, Grande: 2, Enorme: 3, Imenso: 4 };
function podeTransforma(f) {
  if (!f) return false;
  if ((f.classes || []).some(x => x.c === 'druida' || ['besta', 'licantropo', 'mutante', 'mutavel'].includes(x.sk))) return true;
  if (/metamorf|shifter|mutav|licantrop|lobisom|transmorf/i.test(f.especie || '')) return true;
  if ((f.magias || []).some(m => /^metamorfose/i.test(m.nome || ''))) return true;
  return (f.inv || []).some(k => String(k).startsWith('escultor'));
}
const mapaTransforma = t => {
  const i = infoDoToken(t);
  return !!(SESSAO && (SESSAO.souMestre || !t.membro || podeTransforma(i.f) || MAPA.imgs2[t.id] || (i.f && i.f.tokImg2)));
};
/* avisos do banco e das outras telas da mesa */
function ouveAMesa(ch) {
  return ch
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_tokens', filter: 'sessao=eq.' + SESSAO.id }, p => {
      if (p.eventType === 'DELETE') {
        const id = (p.old || {}).id;
        if (id) {
          MAPA.toks.delete(id);
          if (MAPA.sel === id) MAPA.sel = null;
        }
      } else {
        const t = { ...(p.new || {}) };
        if (!t.id) return;
        if ('img' in t) {
          MAPA.imgs[t.id] = t.img || '';
          delete t.img;
        }
        if ('img2' in t) {
          MAPA.imgs2[t.id] = t.img2 || '';
          delete t.img2;
        }
        const tk = tokenRecebe(t);
        gatilhoVe(tk, t.x, t.y);
      }
      desenhaMapaTokens();
    })
    .on('broadcast', { event: 'mv' }, ({ payload: p }) => {
      const token = p && MAPA.toks.get(p.id);
      if (!token || (MAPA.drag && MAPA.drag.id === p.id)) return;
      token.x = p.x;
      token.y = p.y;
      guardaComoEstava(p.id, { x: p.x, y: p.y });
      marcaGravacao(p.id, 'c', { x: p.x, y: p.y }, false);
      posicionaToken(token);
      if (zonas().some(o => o.dados.z.em && o.dados.z.src === token.id)) desenhaMapaObjetos();
    })
    .on('broadcast', { event: 'rg' }, ({ payload: p }) => {
      if (!p) return;
      MAPA.rgOut[p.u] = (p.pts || p.a) && p.b && (p.an || '') === (MAPA.and || '') ? p : null;
      desenhaMapaRegua();
    })
    .on('broadcast', { event: 'mapa' }, () => {
      MAPA.lastMeta = 0;
      carregaMeta();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_objs', filter: 'sessao=eq.' + SESSAO.id }, p => {
      if (p.eventType === 'DELETE') {
        const id = (p.old || {}).id;
        if (id) {
          marcaApagado(id);
          OBJETOS_DA_MESA.m.delete(id);
        }
      } else if (p.new && p.new.id && !objetoApagado(p.new.id)) recebeObjetoDaMesa(p.new);
      desenhaObjetos();
    })
    .on('broadcast', { event: 'obj' }, ({ payload: p }) => {
      if (p && p.o && p.o.id && !objetoApagado(p.o.id)) {
        OBJETOS_DA_MESA.m.set(p.o.id, p.o);
        marcaMovimento(p.o.id, false);
        desenhaObjetos();
      }
    })
    .on('broadcast', { event: 'objdel' }, ({ payload: p }) => {
      if (p && p.id) {
        marcaApagado(p.id);
        MOVIMENTOS.delete(p.id);
        OBJETOS_DA_MESA.m.delete(p.id);
        desenhaObjetos();
      }
    })
    .on('broadcast', { event: 'ping' }, ({ payload: p }) => {
      if (p && (p.an || '') === (MAPA.and || '')) mostraPing(p);
    })
    .on('broadcast', { event: 'alvo' }, ({ payload: p }) => {
      if (p && p.u) {
        MAPA.alvosOut[p.u] = p;
        desenhaMapaTokens();
      }
    })
    .on('broadcast', { event: 'fxa' }, ({ payload: p }) => {
      if (p) mostraEfeitoVisual(p, true);
    })
    .on('broadcast', { event: 'sfx' }, ({ payload: p }) => somOuve(p))
    .on('broadcast', { event: 'rs' }, ({ payload: p }) => resumoPoe(p))
    .on('broadcast', { event: 'rsm' }, ({ payload: p }) => {
      if (!p || !SESSAO || SESSAO.souMestre) return;
      if ($('#modalroot').innerHTML) {
        avisaNaMesa('🏁 O mestre mostrou o resumo do combate.');
        return;
      }
      abreJanela(resumoHTML(p, false));
    })
    .on('broadcast', { event: 'fm' }, ({ payload: p }) => fichaOuve(p))
    .on('broadcast', { event: 'rp' }, ({ payload: p }) => ouveReacoesPedidas(p))
    .on('broadcast', { event: 'fx' }, ({ payload: p }) => {
      if (p) numeroFlutuante(p.tok, p.txt, p.cor);
    })
    .on('broadcast', { event: 'fog' }, ({ payload: p }) => {
      if (p && typeof p.s === 'string') {
        if (!p.an) MAPA.fogB = p.s;
        if ((p.an || '') !== (MAPA.and || '')) return;
        leNevoa(p.s);
        desenhaMapaNevoa();
        desenhaMapaTokens();
      }
    })
    .on('broadcast', { event: 'tv' }, ({ payload: p }) => tvOuve(p))
    .on('broadcast', { event: 'tv?' }, () => mandaParaTv())
    .on('broadcast', { event: 'tema' }, () => mesaTemaMarca())
    .on('broadcast', { event: 'mb' }, () => {
      clearTimeout(MAPA.mbT);
      MAPA.mbT = setTimeout(puxaMembros, 300 + Math.random() * 900);
    })
    .on('broadcast', { event: 'abate' }, ({ payload: p }) => abateRecebe(p))
    .on('broadcast', { event: 'pvf' }, ({ payload: p }) => {
      const membro = p && membrosDaMesa.find(x => x.user_id === p.u);
      if (!membro || !membro.ficha) return;
      pvForcadoAplica(membro.ficha, p);
      PV_REGISTRADO.set(p.u, { p, t: Date.now() });
      membro.ficha.updatedAt = Date.now();
      desenhaMapaTokens();
    });
}
/* ---- realtime ---- */
/* canal privado: o banco só deixa entrar quem é da mesa. Sem ele, o app segue atualizando de tempos em tempos */
async function mapaSub() {
  desligaCanal();
  if (!SESSAO || !SUPABASE || !SUPABASE.channel) return;
  const sid = SESSAO.id;
  try {
    if (SUPABASE.realtime && SUPABASE.realtime.setAuth) await SUPABASE.realtime.setAuth();
  } catch (e) {}
  if (!SESSAO || SESSAO.id !== sid || MAPA.ch) return;
  try {
    const ch = SUPABASE.channel('mesa-' + SESSAO.id, { config: { private: true, broadcast: { self: false } } }),
      on0 = ch.on.bind(ch);
    ch.on = (t, f, cb) => {
      on0(t, f, p => {
        if (p) {
          seguro(p.payload);
          seguro(p.new);
        }
        cb(p);
      });
      return ch;
    };
    ouveAMesa(ch).on('broadcast', { event: 'dd' }, ({ payload: p }) => {
      const token = p && MAPA.toks.get(p.id);
      if (!token) return;
      if (p.p || p.rm) {
        const q = { ...(p.p || {}) };
        (p.rm || []).forEach(k => (q[k] = undefined));
        mudaDadosDoToken(token, q);
        marcaGravacao(p.id, 'd', q, false);
      } else if (p.i1 === undefined) token.dados = p.d || {};
      if (p.i2 !== undefined) MAPA.imgs2[token.id] = p.i2;
      if (p.i1 !== undefined) MAPA.imgs[token.id] = p.i1;
      desenhaMapaTokens();
    });
    MAPA.ch = ch;
    ch.on('broadcast', { event: 'ver' }, ({ payload: p }) => verOuve(p)).on('broadcast', { event: 'ver?' }, () => avisaMinhaVersao());
    ch.subscribe(st => {
      if (MAPA.ch === ch) {
        if (st !== 'SUBSCRIBED') OBJETOS_DA_MESA.full = 0;
        MAPA.rt = st === 'SUBSCRIBED';
        if (MAPA.rt) {
          if (TV) mandaParaMesa('tv?', {});
          avisaMinhaVersao();
          mandaParaMesa('ver?', {});
        }
      }
    });
  } catch (e) {
    MAPA.ch = null;
    MAPA.rt = false;
  }
}
function desligaCanal() {
  if (MAPA.ch) {
    try {
      SUPABASE.removeChannel(MAPA.ch);
    } catch (e) {}
  }
  MAPA.ch = null;
  MAPA.rt = false;
}
function mandaParaMesa(ev, p) {
  if (MAPA.and !== undefined && ['ping', 'rg', 'fog', 'tv'].includes(ev)) p = { ...p, an: MAPA.and || '' };
  if (MAPA.ch && MAPA.rt) {
    try {
      MAPA.ch.send({ type: 'broadcast', event: ev, payload: p });
    } catch (e) {}
  }
}
/* ---- dados ---- */
async function carregaMeta() {
  if (!SESSAO || MAPA.off) return;
  if (MAPA.gradeAb && SESSAO.souMestre) return;
  let r;
  const q = () =>
    SUPABASE.from('sessao_mapa')
      .select('v,iv,w,h,grade' + (MAPA.v2 === false ? '' : ',fog'))
      .eq('sessao', SESSAO.id)
      .maybeSingle();
  try {
    r = await q();
    if (
      r &&
      r.error &&
      MAPA.v2 !== false &&
      /fog|dados|img2|column/i.test(r.error.message || '') &&
      !/relation|sessao_mapa" does not exist/i.test(r.error.message || '')
    ) {
      MAPA.v2 = false;
      r = await q();
    }
  } catch (e) {
    return;
  }
  MAPA.lastMeta = Date.now();
  if (!SESSAO) return;
  if (r.error) {
    if (ehTabelaFaltando(r.error)) {
      MAPA.off = true;
      if (view === 'sessao' && abaDaSessao === 'mapa') desenhaMesa();
    }
    return;
  }
  const d = r.data;
  if (!d) {
    if (MAPA.meta && !MAPA.meta.local) {
      MAPA.meta = null;
      MAPA.img = null;
      desenhaMapa();
    }
    return;
  }
  const mudouImg = !MAPA.meta || +MAPA.meta.iv !== +d.iv;
  if (MAPA.meta && !MAPA.meta.local && +MAPA.meta.v === +d.v && !mudouImg) {
    if (typeof d.fog === 'string') {
      const mudou = d.fog !== (MAPA.fogB ?? '');
      MAPA.fogB = d.fog;
      if (mudou && !MAPA.and && !(MAPA.fogAb && SESSAO.souMestre) && d.fog !== (MAPA.fogS || '')) {
        leNevoa(d.fog);
        desenhaMapaNevoa();
        desenhaMapaTokens();
      }
    }
    return;
  }
  if (mudouImg) {
    if (+d.iv) {
      try {
        const ri = await SUPABASE.from('sessao_mapa').select('img').eq('sessao', SESSAO.id).maybeSingle();
        MAPA.img = imagemSegura(ri.data && ri.data.img) || null;
      } catch (e) {}
    } else MAPA.img = null;
    MAPA.vw.ok = false;
  }
  const fg = d.fog;
  delete d.fog;
  MAPA.meta = { ...d, grade: { ...MAPA_PADRAO.grade, ...(d.grade || {}) } };
  MAPA.fogB = fg || '';
  if (!(MAPA.fogAb && SESSAO.souMestre) && !MAPA.and) leNevoa(fg || '');
  desenhaMapa();
}
async function carregaTokens() {
  if (!SESSAO || MAPA.off) return;
  let r;
  const q = () =>
    SUPABASE.from('sessao_tokens')
      .select('id,sessao,dono,membro,nome,cor,x,y,tam,oculto' + (MAPA.v2 === false ? '' : ',dados'))
      .eq('sessao', SESSAO.id);
  try {
    r = await q();
    if (r && r.error && MAPA.v2 !== false && /dados|column/i.test(r.error.message || '') && !/relation/i.test(r.error.message || '')) {
      MAPA.v2 = false;
      r = await q();
    } else if (r && !r.error) MAPA.v2 = MAPA.v2 === false ? false : true;
  } catch (e) {
    return;
  }
  MAPA.lastPoll = Date.now();
  if (!SESSAO) return;
  if (r.error) {
    if (ehTabelaFaltando(r.error)) {
      MAPA.off = true;
      if (view === 'sessao' && abaDaSessao === 'mapa') desenhaMesa();
    }
    return;
  }
  const vis = new Set();
  (r.data || []).forEach(t => {
    vis.add(t.id);
    gatilhoVe(tokenRecebe(t), t.x, t.y);
  });
  // o token do jogador acompanha o tamanho escolhido na ficha (40-ficha/195-tamanho-do-personagem.js):
  // ao abrir a mesa, se a ficha tem tamanho escolhido, e depois sempre que o tamanho da ficha mudar
  if (usuarioLogado) {
    const minha = fichas[(membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id];
    const escolhido = minha ? +minha.tokTam || 0 : 0;
    if (MAPA.tamConferido !== SESSAO.id) {
      MAPA.tamConferido = SESSAO.id;
      MAPA.tamAplicado = escolhido;
      if (escolhido) tamanhoSegueNaMesa(minha);
    } else if (escolhido !== MAPA.tamAplicado) {
      MAPA.tamAplicado = escolhido;
      if (minha) tamanhoSegueNaMesa(minha);
    }
  }
  [...MAPA.toks.keys()].forEach(id => {
    if (!vis.has(id)) {
      MAPA.toks.delete(id);
      if (MAPA.sel === id) MAPA.sel = null;
    }
  });
  const falta = [...MAPA.toks.values()].filter(t => !(t.id in MAPA.imgs)).map(t => t.id);
  if (falta.length) {
    try {
      const resposta = await SUPABASE.from('sessao_tokens')
        .select('id,img' + (MAPA.v2 === false ? '' : ',img2'))
        .in('id', falta);
      (resposta.data || []).forEach(x => {
        MAPA.imgs[x.id] = x.img || '';
        if ('img2' in x) MAPA.imgs2[x.id] = x.img2 || '';
      });
    } catch (e) {}
  }
  desenhaMapaTokens();
}
function mapaPassa() {
  if (!SESSAO || MAPA.off || view !== 'sessao' || abaDaSessao !== 'mapa') return;
  if (!MAPA.rt || Date.now() - MAPA.lastPoll > 10000) carregaTokens();
  if (Date.now() - MAPA.lastMeta > (MAPA.rt ? 20000 : 6000)) carregaMeta();
}
/* ---- HTML ---- */
function mapaAbaHTML() {
  if (MAPA.off)
    return (
      `<div class="info" style="margin-top:12px">O mapa ainda não foi ativado no banco. Peça para quem cuida do Supabase` +
      ` rodar o arquivo <b>supabase_mapa.sql</b>.</div>`
    );
  const souMestre = SESSAO.souMestre;
  return (
    `<div id="mapaWrap" class="${MAPA.cheio ? 'mpcheio' : ''}"><div class="mpstage">${mapaBarHTML()}<div class="mppan">` +
    `<div id="mpFly">${mapaVooHTML()}</div><div id="mpAoeBox">${areaCaixaHTML()}</div>` +
    `<div id="mpMselBox">${selecaoCaixaHTML()}</div>` +
    `<div id="mpGradeBox">${souMestre && MAPA.gradeAb ? mapaGradeCaixaHTML() : ''}</div>` +
    `<div id="mpFogBox">${souMestre && MAPA.fogAb ? mapaNevoaCaixaHTML() : ''}</div><div id="mpAreaBox">` +
    (MAPA.areaAb
      ? mapaAreaCaixaHTML()
      : MAPA.desAb
        ? mapaDesCaixaHTML()
        : MAPA.notaAb
          ? mapaNotaCaixaHTML()
          : MAPA.murAb && souMestre
            ? mapaMuroCaixaHTML()
            : MAPA.tpAb && souMestre
              ? passagemCaixaHTML()
              : MAPA.gatAb && souMestre
                ? gatilhoCaixaHTML()
                : '') +
    `</div><div id="mpSvBox">${combateExtraHTML() + salvaguardaPainelHTML()}</div></div>\n ` +
    `<div class="mapa${MAPA.regua ? ' regua' : ''}${MAPA.selTool ? ' seltool' : ''}" id="mapa"` +
    ` aria-label="Mapa da sessão. Arraste para mover a visão; use a roda do mouse ou dois dedos para zoom.">` +
    `<canvas id="mapaFx" aria-hidden="true"></canvas>` +
    `<div class="mundo" id="mundo"><img id="mapaImg" alt="" draggable="false" hidden>` +
    `<svg id="mapaGrade" aria-hidden="true"></svg><canvas id="mapaFog" aria-hidden="true"></canvas>` +
    `<canvas id="mapaDin" aria-hidden="true" hidden></canvas><svg id="mapaObjs" aria-hidden="true"></svg>` +
    `<svg id="mapaTp" aria-hidden="true"></svg><div id="mapaToks"></div><div id="mapaNotas"></div>` +
    `<svg id="mapaMuros" aria-hidden="true"></svg><svg id="mapaRegua" aria-hidden="true"></svg>` +
    `<svg id="mapaMsel" aria-hidden="true"></svg>` +
    `<div id="mapaFx"></div></div><canvas id="mapaClima" aria-hidden="true"></canvas><div class="mpdica" id="mpDica"></div>` +
    `<div class="mpov${MAPA.iniAb ? '' : ' min'}"` +
    ` id="mpIni"${MAPA.iniAb || iniciativaAberta() ? '' : ' hidden'}>${iniciativaHTML()}</div></div>` +
    `<div id="mapaSel"></div></div></div>`
  );
}
function mapaGrupos() {
  const souMestre = SESSAO.souMestre,
    temMeu = [...MAPA.toks.values()].some(t => t.membro === usuarioLogado.id),
    quantos = saquesPendentes().length;
  const T = (a, ic, lb, on, x) => ({ a, ic, lb, on: !!on, x: x || '' });
  return [
    souMestre && {
      k: 'cena',
      ic: '🗺',
      lb: 'Cena',
      t: [
        T('mpmapa', '🗺', 'Imagem do mapa'),
        T('mpgrade', '▦', 'Grade', MAPA.gradeAb),
        T('mpfog', '🌫', 'Névoa', MAPA.fogAb),
        T('mpmur', '🧱', 'Paredes e luz', MAPA.murAb),
        T('mptp', '🌀', 'Teleportes', MAPA.tpAb),
        T('mpgat', '⛔', 'Armadilhas', MAPA.gatAb),
        T('mpcenas', '🎬', 'Cenas'),
        T('andabre', '🧱', 'Andares'),
        T('mpamb', '🎭', 'Ambiente')
      ]
    },
    {
      k: 'tok',
      ic: '♟',
      lb: 'Tokens',
      t: [
        T('mptoknovo', '＋', souMestre ? 'Novo token' : 'Invocação'),
        !temMeu && T('mpmeu', '🧍', 'Meu token'),
        souMestre && T('mpsaque', '🎁', 'Saques'),
        !souMestre && quantos && T('sqver', '🎁', 'Saque recebido (' + quantos + ')', true),
        T('snaptog', '🧲', gradeImantada() ? 'Encaixar na grade: ligado' : 'Encaixar na grade: desligado', gradeImantada())
      ]
    },
    {
      k: 'med',
      ic: '📏',
      lb: 'Medir e marcar',
      t: [
        T('mpregua', '📏', 'Régua', MAPA.regua),
        T('mparea', '◭', 'Área de efeito', MAPA.areaAb),
        T('mpdes', '✏', 'Desenho', MAPA.desAb),
        T('mpnota', '📌', 'Nota', MAPA.notaAb)
      ]
    },
    {
      k: 'cmb',
      ic: '⚔',
      lb: 'Combate',
      t: [
        T('mpini', '⚔', 'Iniciativa', MAPA.iniAb),
        souMestre && T('cbtrava', '🤖', combateTravado() ? 'Combate automático: ligado' : 'Combate automático: desligado', combateTravado()),
        souMestre && !iniciativaAberta() && T('inimodo', '🚩', 'Ativar modo combate'),
        mesaEhCyberpunk(SESSAO) && T('cpatq', '🎯', 'Atacar'),
        // mesmo botão nos três sistemas: no Cyberpunk, montar encontro abre o gerador de inimigos do livro
        souMestre && T(mesaEhCyberpunk(SESSAO) ? 'cpGerador' : 'encabrir', '👥', 'Montar encontro'),
        !mesaEhCyberpunk(SESSAO) && T('svnovo', '🛡', 'Pedir salvaguarda'),
        T('dsfvai', '↶', 'Desfazer a última mudança'),
        souMestre && T('dsfhist', '🕘', 'Últimas mudanças'),
        T('mpsec', '🤫', souMestre ? 'Rolar escondido' : 'Rolar só p/ mestre', mesaSecreto)
      ]
    },
    {
      k: 'mesa',
      ic: '📜',
      lb: 'Mesa',
      t: [
        T('mptab', '📜', 'Tabelas aleatórias'),
        souMestre && T('tvabre', '🖼', 'Tela para TV'),
        souMestre && T('tvsegue', '👁', MAPA.tvS ? 'TV segue minha visão: ligado' : 'TV segue minha visão: desligado', MAPA.tvS),
        T('fxtog', '✨', efeitosVisuaisLigados() ? 'Efeitos animados: ligados' : 'Efeitos animados: desligados', efeitosVisuaisLigados()),
        T('areatog', '🎯', areaMarcaSozinha() ? 'Mirar áreas: automático' : 'Mirar áreas: desligado', areaMarcaSozinha())
      ]
    }
  ]
    .filter(Boolean)
    .map(g => ({ ...g, t: g.t.filter(Boolean) }));
}
function mapaBarHTML() {
  const G = mapaGrupos(),
    so = objetoDeAmbiente('som'),
    tocando = so && so.dados && so.dados.play,
    r = objetoDeAmbiente('rel'),
    I = objetoDaIniciativa(),
    on = !!(I && I.dados && I.dados.on);
  const mf = !!minhaFicha();
  const rail =
    (mf
      ? `<button class="mpt${FICHA_RAPIDA.ab ? ' on' : ''}" data-a="mpficha" data-tip="Minha ficha" aria-label="Minha ficha"` +
        ` aria-pressed="${FICHA_RAPIDA.ab}"><span class="ic">🧾</span></button>` +
        `<button class="mpt${FICHA_RAPIDA.ab && abaDaFicha === 'notas' ? ' on' : ''}" data-a="mpnotas" data-tip="Anotações"` +
        ` aria-label="Anotações"><span class="ic">📝</span></button><hr>`
      : '') +
    `<button class="mpt" data-a="almabre" data-tip="Regras do jogo" aria-label="Regras do jogo">` +
    `<span class="ic">📖</span></button>` +
    (SESSAO.souMestre
      ? '<button class="mpt" data-a="sfxabre" data-tip="Efeitos sonoros" aria-label="Efeitos ' + 'sonoros"><span class="ic">🔊</span></button>'
      : '') +
    `<button class="mpt${MAPA.selTool ? ' on' : ''}" data-a="mpseltool"` +
    ` data-tip="Selecionar vários (arraste um retângulo; Shift+clique soma)" aria-label="Selecionar vários"` +
    ` aria-pressed="${!!MAPA.selTool}"><span class="ic">⬚</span></button>` +
    /* Cyberpunk: botão da NET (arquiteturas, pontos de acesso, quem está conectado) */
    (typeof cpNetBotaoDoMapa === 'function' ? cpNetBotaoDoMapa() : '') +
    G.map(
      g =>
        `<button class="mpt${MAPA.grp === g.k ? ' on' : ''}${g.t.some(t => t.on) ? ' tem' : ''}" data-a="mpgrp" data-v="${g.k}"` +
        ` data-tip="${g.lb}" aria-label="${g.lb}" aria-expanded="${MAPA.grp === g.k}"><span class="ic">${g.ic}</span></button>`
    ).join('');
  const chips =
    (andares().length
      ? SESSAO.souMestre
        ? `<label class="andc"><span class="sr">Andar</span><select data-andvai="" aria-label="Andar do mapa">` +
          [...andares()]
            .reverse()
            .map(o => [o.id, o.dados.n])
            .concat([['', 'Térreo']])
            .map(([k, n]) => `<option value="${esc(k)}"${(MAPA.and || '') === k ? ' selected' : ''}>${esc(n)}</option>`)
            .join('') +
          `</select></label>`
        : `<span class="cbchip">${esc(nomeDoAndar(MAPA.and))}</span>`
      : '') +
    `${alvoBarHTML()}` +
    (on
      ? `<span class="cbchip${ehMinhaVez() ? ' minha' : ''}">${ehMinhaVez() ? '⚔ Sua vez' : '⏳ Vez de ' + esc(nomeDeQuemEstaNaVez())}</span>`
      : iniciativaAberta()
        ? '<span class="cbchip">🚩 Modo combate</span>'
        : '') +
    (mesaSecreto ? '<button class="mpt on" data-a="mpsec" data-tip="Rolagem escondida">🤫</button>' : '') +
    (tocando
      ? `<button class="mpt" data-a="somver" title="Música">${MUSICA.ok ? (MUSICA.mudo ? '🔇' : '🎵') : '🔊 Ouvir'}</button>`
      : somMesa().length || (!SESSAO.souMestre && SONS.rec.length)
        ? '<button class="mpt" data-a="somver" title="Volume dos sons" aria-label="Volume dos sons">🔊</button>'
        : '') +
    (r ? `<span class="relchip" id="relChip" title="Hora e data do jogo">${esc(textoDoRelogio(r.dados))}</span>` : '');
  return (
    `<div class="mapabar"><nav class="mprail" aria-label="Ferramentas do mapa">${rail}</nav>` +
    `<div class="mpdock">${chips.trim() ? `<div class="grp chips">${chips}</div>` : ''}<div class="grp">` +
    `<button class="mpt${MAPA.trava ? ' on' : ''}" data-a="mptrava" aria-pressed="${MAPA.trava}" title="` +
    (MAPA.trava ? 'Visão travada (mova com o botão do meio ou Ctrl/Espaço + arrastar). Toque para destravar' : 'Travar a visão do mapa') +
    `" aria-label="Travar visão">${MAPA.trava ? '🔒' : '🔓'}</button>` +
    `<button class="mpt" data-a="mpzoom" data-v="-1" aria-label="Diminuir zoom" title="Diminuir zoom">−</button>` +
    `<button class="mpt" data-a="mpzoom" data-v="1" aria-label="Aumentar zoom" title="Aumentar zoom">+</button>` +
    `<button class="mpt" data-a="mpfit" aria-label="Ver o mapa todo" title="Ver o mapa todo">⤢</button>` +
    `<button class="mpt" data-a="mptela" aria-label="${MAPA.cheio ? 'Sair do modo imersivo' : 'Modo imersivo'}" title="` +
    (MAPA.cheio ? 'Sair do modo imersivo (Esc)' : 'Modo imersivo: mapa em tela cheia') +
    `">${MAPA.cheio ? '✕' : '⛶'}</button></div></div></div>`
  );
}
/* ferramentas que abrem um submenu e a chave que guarda se está aberto */
const PAINEIS_DO_MAPA = {
  mpgrade: 'gradeAb',
  mpfog: 'fogAb',
  mpmur: 'murAb',
  mptp: 'tpAb',
  mpgat: 'gatAb',
  mparea: 'areaAb',
  mpdes: 'desAb',
  mpnota: 'notaAb'
};
const paineisAbertos = () => Object.keys(PAINEIS_DO_MAPA).filter(a => MAPA[PAINEIS_DO_MAPA[a]]);
function fechaPaineis() {
  paineisAbertos().forEach(a => act[a] && act[a]({ dataset: {}, classList: { toggle() {} }, setAttribute() {} }));
}
function mapaVooHTML() {
  if (!MAPA.grp) return '';
  const g = mapaGrupos().find(x => x.k === MAPA.grp);
  if (!g) return '';
  const ab = g.t.find(t => PAINEIS_DO_MAPA[t.a] && MAPA[PAINEIS_DO_MAPA[t.a]]);
  if (ab)
    return (
      `<div class="mpfly um" role="toolbar" aria-label="${g.lb}">` +
      `<button class="mpt" data-a="mpsubvolta" aria-label="Voltar para ${g.lb}"><span class="ic">‹</span><span class="lb">` +
      `<span class="sub">${g.lb} /</span> ${ab.lb}</span></button></div>`
    );
  return (
    `<div class="mpfly" role="toolbar" aria-label="${g.lb}"><b class="t">${g.lb}</b>` +
    g.t
      .map(t => {
        const [lb, es] = String(t.lb).split(/: (?=ligado$|desligado$|automático$)/);
        return (
          `<button class="mpt${t.on ? ' on' : ''}" data-a="${t.a}"${t.on !== undefined ? ` aria-pressed="${t.on}"` : ''}>` +
          `<span class="ic">${t.ic}</span><span class="lb">${lb}</span>` +
          (es ? ` <span class="est">${es === 'automático' ? 'ligado' : es}</span>` : '') +
          `</button>`
        );
      })
      .join('') +
    `</div>`
  );
}
function gradeImantada() {
  try {
    return localStorage.mpSnap !== '0';
  } catch (e) {
    return true;
  }
}
document.addEventListener('change', e => {
  if (e.target.matches && e.target.matches('[data-aoealt]') && MAPA.aoe) {
    MAPA.aoe.alt = Math.max(0, Math.min(300, +e.target.value || 0));
    desenhaAreaCaixa();
    desenhaMapaObjetos();
  }
});
addEventListener('keydown', evento => {
  if (MAPA.drag && MAPA.drag.moved && /^q$/i.test(evento.key)) arrastaPonto();
  if (evento.key === 'Alt') MAPA.altSnap = true;
  if (
    evento.code === 'Space' &&
    !evento.repeat &&
    $('#mapa') &&
    !(evento.target && evento.target.closest && evento.target.closest('input,textarea,select,button,[contenteditable]'))
  ) {
    MAPA.espaco = true;
    $('#mapa').classList.add('espaco');
    evento.preventDefault();
  }
});
addEventListener('keyup', e => {
  if (e.key === 'Alt') MAPA.altSnap = false;
  if (e.code === 'Space') {
    MAPA.espaco = false;
    const m = $('#mapa');
    if (m) m.classList.remove('espaco');
  }
});
addEventListener('blur', () => {
  MAPA.altSnap = false;
  MAPA.espaco = false;
});
function mapaGradeCaixaHTML() {
  const grade = gradeDoMapa();
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end">\n ` +
    `<label class="row" style="gap:6px;cursor:pointer;margin:0">` +
    `<input type="checkbox" data-mpg="on"${grade.on ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Mostrar grade</label>` +
    `<label class="row" style="gap:6px;cursor:pointer;margin:0"` +
    ` title="Preferência sua: vale só para os tokens que você move. Segurar Alt ao soltar também solta do encaixe.">` +
    `<input type="checkbox" data-a="snaptog"${gradeImantada() ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> 🧲 Encaixar tokens na grade</label>\n <div style="flex:2;min-width:180px">` +
    `<label for="mpg-cel">Tamanho do quadrado: <b id="mpg-celv">${grade.cel}</b> px</label>` +
    `<input id="mpg-cel" type="range" min="15" max="300" step="1" value="${grade.cel}" data-mpg="cel" style="width:100%">` +
    `</div>\n <div style="flex:1;min-width:120px"><label for="mpg-ox">Mover grade →</label>` +
    `<input id="mpg-ox" type="range" min="0" max="${grade.cel}" value="${grade.ox}" data-mpg="ox" style="width:100%">` +
    `</div>\n <div style="flex:1;min-width:120px"><label for="mpg-oy">Mover grade ↓</label>` +
    `<input id="mpg-oy" type="range" min="0" max="${grade.cel}" value="${grade.oy}" data-mpg="oy" style="width:100%">` +
    `</div>\n <div><label for="mpg-m">Metros por quadrado</label>` +
    `<input id="mpg-m" type="number" step="0.5" min="0.5" value="${grade.m}" data-mpg="m" style="width:90px"></div>\n ` +
    `<div><label for="mpg-cor">Cor da grade</label><select id="mpg-cor" data-mpg="cor" style="width:auto">` +
    `<option value="escura"${grade.cor !== 'clara' ? ' selected' : ''}>Escura</option>` +
    `<option value="clara"${grade.cor === 'clara' ? ' selected' : ''}>Clara</option></select></div>\n ` +
    `<button class="btn sm pri" data-a="mpgsalva">Salvar grade</button></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Ajuste até as linhas baterem com os quadrados do mapa. Os` +
    ` jogadores veem a mudança quando você salvar.</p></div>`
  );
}
/* ---- desenho ---- */
function aplicaVista() {
  mandaParaTv();
  const mu = $('#mundo');
  if (mu) mu.style.transform = `translate(${MAPA.vw.x}px,${MAPA.vw.y}px) scale(${MAPA.vw.z})`;
  if (MAPA.sel || MAPA.selO) posicionaPainelDoToken();
  if (MAPA.rg || Object.values(MAPA.rgOut).some(Boolean)) desenhaMapaRegua();
  clearTimeout(MAPA.objT);
  MAPA.objT = setTimeout(() => {
    if (MAPA.ad || [...OBJETOS_DA_MESA.m.values()].some(o => o.tipo === 'area' || o.tipo === 'nota')) desenhaMapaObjetos();
    if (MAPA.murAb || [...OBJETOS_DA_MESA.m.values()].some(o => o.tipo === 'muro')) desenhaMapaMuros();
  }, 60);
}
function enquadraMapa() {
  const mp = $('#mapa');
  if (!mp) return;
  const r = mp.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const z = Math.min(r.width / larguraDoMapa(), r.height / alturaDoMapa());
  MAPA.vw = { x: (r.width - larguraDoMapa() * z) / 2, y: (r.height - alturaDoMapa() * z) / 2, z, ok: true };
  aplicaVista();
}
function zoomNoPonto(f, cx, cy) {
  const z0 = MAPA.vw.z,
    z = Math.max(0.08, Math.min(6, z0 * f));
  MAPA.vw.x = cx - ((cx - MAPA.vw.x) * z) / z0;
  MAPA.vw.y = cy - ((cy - MAPA.vw.y) * z) / z0;
  MAPA.vw.z = z;
  MAPA.vw.ok = true;
  aplicaVista();
}
function pontoNoMapa(cx, cy) {
  const r = $('#mapa').getBoundingClientRect();
  return { x: (cx - r.left - MAPA.vw.x) / MAPA.vw.z, y: (cy - r.top - MAPA.vw.y) / MAPA.vw.z };
}
function centroDaTela() {
  const mp = $('#mapa');
  if (!mp) return { x: larguraDoMapa() / 2, y: alturaDoMapa() / 2 };
  const r = mp.getBoundingClientRect();
  const c = pontoNoMapa(r.left + r.width / 2, r.top + r.height / 2);
  return { x: Math.max(0, Math.min(larguraDoMapa(), c.x)), y: Math.max(0, Math.min(alturaDoMapa(), c.y)) };
}
function desenhaMapa() {
  const mp = $('#mapa');
  if (!mp) return;
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    elemento = $('#mundo'),
    im = $('#mapaImg');
  elemento.style.width = largura + 'px';
  elemento.style.height = altura + 'px';
  const IM = andImagem();
  if (IM) {
    if (im.getAttribute('src') !== IM) im.src = IM;
    im.hidden = false;
  } else {
    im.removeAttribute('src');
    im.hidden = true;
  }
  elemento.classList.toggle('branco', !IM);
  desenhaMapaGrade();
  desenhaMapaNevoa();
  desenhaMapaObjetos();
  LUZ_DINAMICA.key = '';
  desenhaMapaTokens();
  desenhaMapaRegua();
  if (!MAPA.vw.ok) enquadraMapa();
  else aplicaVista();
  const d = $('#mpDica');
  if (d) {
    d.textContent = !MAPA.meta
      ? SESSAO.souMestre
        ? 'Use 🗺 Cena → Imagem do mapa para escolher a imagem. Até lá, a mesa usa uma grade em branco.'
        : 'Grade em branco: o mestre ainda não escolheu um mapa.'
      : MAPA.regua
        ? 'Régua: arraste para medir. Todos da mesa veem a medida.'
        : '';
    d.hidden = !d.textContent;
  }
}
function desenhaMapaGrade() {
  const elemento = $('#mapaGrade');
  if (!elemento) return;
  const grade = gradeDoMapa(),
    largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    celula = tamanhoDaCelula(),
    cor = grade.cor === 'clara' ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.45)';
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  elemento.innerHTML = grade.on
    ? `<defs>` +
      `<pattern id="mpgp" width="${celula}" height="${celula}" patternUnits="userSpaceOnUse" x="${+grade.ox || 0}"` +
      ` y="${+grade.oy || 0}">` +
      `<path d="M${celula} 0H0V${celula}" fill="none" stroke="${cor}" stroke-width="${Math.max(1, celula / 45)}"/></pattern>` +
      `</defs><rect width="${largura}" height="${altura}" fill="url(#mpgp)"/>`
    : '';
}
