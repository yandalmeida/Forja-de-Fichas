const larguraDoMapa = () => (MAPA.meta && +MAPA.meta.w) || MAPA_PADRAO.w;
const alturaDoMapa = () => (MAPA.meta && +MAPA.meta.h) || MAPA_PADRAO.h;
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
    grossura = 11,
    g = 1.5,
    raio = 50 + 2 + lista.length * (grossura + g) + 1,
    px = ((sz / 2) * raio) / 50;
  const rings = lista
    .map((c, k) => {
      const r = 50 + 2 + k * (grossura + g) + grossura / 2,
        [bg, fg] = CORES_DAS_CONDICOES[c[0]] || ['#64748b', '#fff'],
        nome = (c[2].split(' (')[0] + (c[0] === 'exausto' && exa ? ' ' + exa : '')).toUpperCase(),
        id = `cr${String(tid).replace(/[^\w]/g, '')}_${k}`;
      return (
        `<circle r="${r}" fill="none" stroke="${bg}" stroke-width="${grossura}"` +
        ` stroke-opacity="${c[0] === 'invisivel' ? 0.55 : 0.92}"/>` +
        `<circle r="${r + grossura / 2}" fill="none" stroke="rgb(0 0 0/.35)" stroke-width=".8"/>` +
        `<path id="${id}t" d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0" fill="none"/>` +
        `<path id="${id}b" d="M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0" fill="none"/>` +
        `<text fill="${fg}" font-size="${grossura * 0.7}" font-weight="800" letter-spacing=".6" font-family="system-ui,sans-serif"` +
        ` dominant-baseline="central">` +
        `<textPath href="#${id}t" startOffset="50%" text-anchor="middle">${esc(nome)}</textPath></text>` +
        `<text fill="${fg}" font-size="${grossura * 0.7}" font-weight="800" letter-spacing=".6" font-family="system-ui,sans-serif"` +
        ` dominant-baseline="central">` +
        `<textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(nome)}</textPath></text>`
      );
    })
    .join('');
  return {
    h:
      `<svg class="tkcr" viewBox="${-raio} ${-raio} ${2 * raio} ${2 * raio}"` +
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
/* token criado, mudado ou apagado no banco */
function ouveTokenDoBanco(p) {
  if (p.eventType === 'DELETE') {
    const id = (p.old || {}).id;
    if (id) {
      MAPA.toks.delete(id);
      if (MAPA.sel === id) MAPA.sel = null;
    }
  } else {
    const t = { ...(p.new || {}) };
    if (!t.id) return;
    // com as fotos em sessao_fotos (108), a coluna vem vazia em todo aviso: vazio não apaga a foto da tela, só imagem de verdade (app antigo) entra
    const fotosForaDaLinha = FOTOS_DA_SESSAO.sessao === SESSAO.id && FOTOS_DA_SESSAO.separadas;
    if ('img' in t) {
      if (t.img || !fotosForaDaLinha) MAPA.imgs[t.id] = t.img || '';
      delete t.img;
    }
    if ('img2' in t) {
      if (t.img2 || !fotosForaDaLinha) MAPA.imgs2[t.id] = t.img2 || '';
      delete t.img2;
    }
    avisoConfirmado(t.id);
    const tk = tokenRecebe(t);
    gatilhoVe(tk, t.x, t.y);
  }
  desenhaMapaTokens();
}
/* objeto do mapa criado, mudado ou apagado no banco */
function ouveObjetoDoBanco(p) {
  if (p.eventType === 'DELETE') {
    const id = (p.old || {}).id;
    if (id) {
      marcaApagado(id);
      OBJETOS_DA_MESA.m.delete(id);
    }
  } else if (p.new && p.new.id && !objetoApagado(p.new.id)) recebeObjetoDaMesa(p.new);
  desenhaObjetos();
}
/* sinais rápidos entre as telas da mesma mesa, sem passar pelo banco */
const SINAIS_DA_MESA = {
  /* alguém rolou, escreveu ou mandou imagem. O aviso não leva o conteúdo: cada um busca no banco o que pode ver (rolagem secreta, mensagem privada) */
  novo: p => {
    const puxa = p && { rolagem: puxaRolagens, chat: puxaChat, imagem: puxaImagens }[p.t];
    if (puxa) puxa();
  },
  /* token andando na tela de outra pessoa */
  mv: p => {
    const token = p && MAPA.toks.get(p.id);
    if (!token || (MAPA.drag && MAPA.drag.id === p.id) || !aceitaAviso(p.id, { x: p.x, y: p.y, segura: !!p.s })) return;
    token.x = p.x;
    token.y = p.y;
    guardaComoEstava(p.id, { x: p.x, y: p.y });
    marcaGravacao(p.id, 'c', { x: p.x, y: p.y }, false);
    posicionaToken(token);
    if (zonas().some(o => o.dados.z.em && o.dados.z.src === token.id)) desenhaMapaObjetos();
  },
  /* régua e área que alguém está mostrando */
  rg: p => {
    if (!p) return;
    MAPA.rgOut[p.u] = (p.pts || p.a) && p.b && (p.an || '') === (MAPA.and || '') ? p : null;
    desenhaMapaRegua();
  },
  /* mudou o mapa, a cena ou os ajustes */
  mapa: () => {
    MAPA.lastMeta = 0;
    carregaMeta();
  },
  /* objeto do mapa mudou */
  obj: p => {
    if (p && p.o && p.o.id && !objetoApagado(p.o.id)) {
      OBJETOS_DA_MESA.m.set(p.o.id, p.o);
      marcaMovimento(p.o.id, false);
      desenhaObjetos();
    }
  },
  /* o mestre ocultou: o banco não avisa quem deixou de poder ver, e a tela do jogador guardaria a criatura até a próxima conferência */
  tkoc: p => {
    if (!p || !p.id || SESSAO.souMestre) return;
    MAPA.toks.delete(p.id);
    if (MAPA.alvos.has(p.id)) marcaAlvos([...MAPA.alvos].filter(id => id !== p.id));
    desenhaMapaTokens();
  },
  /* objeto do mapa saiu */
  objdel: p => {
    if (p && p.id) {
      marcaApagado(p.id);
      MOVIMENTOS.delete(p.id);
      OBJETOS_DA_MESA.m.delete(p.id);
      desenhaObjetos();
    }
  },
  /* alguém apontou um lugar */
  ping: p => {
    if (p && (p.an || '') === (MAPA.and || '')) mostraPing(p);
  },
  /* alvos marcados */
  alvo: p => {
    if (p && p.u) {
      MAPA.alvosOut[p.u] = p;
      desenhaMapaTokens();
    }
  },
  /* efeito visual (magia, golpe) */
  fxa: p => {
    if (p) mostraEfeitoVisual(p, true);
  },
  /* som do mestre */
  sfx: p => somOuve(p),
  /* resumo do combate */
  rs: p => resumoPoe(p),
  /* o mestre mostrou o resumo */
  rsm: p => {
    if (!p || !SESSAO || SESSAO.souMestre) return;
    if ($('#modalroot').innerHTML) {
      avisaNaMesa('🏁 O mestre mostrou o resumo do combate.');
      return;
    }
    abreJanela(resumoHTML(p, false));
  },
  /* ficha de um jogador mudou */
  fm: p => fichaOuve(p),
  /* reações pedidas */
  rp: p => ouveReacoesPedidas(p),
  /* número que sobe do token */
  fx: p => {
    if (p) numeroFlutuante(p.tok, p.txt, p.cor);
  },
  /* névoa */
  fog: p => {
    if (p && typeof p.s === 'string') {
      if (!p.an) MAPA.fogB = p.s;
      if ((p.an || '') !== (MAPA.and || '')) return;
      leNevoa(p.s);
      desenhaMapaNevoa();
      desenhaMapaTokens();
    }
  },
  /* tela para TV */
  tv: p => tvOuve(p),
  /* a TV pediu a cena */
  'tv?': () => mandaParaTv(),
  /* visual da mesa */
  tema: () => mesaTemaMarca(),
  /* mudou quem está na mesa; o sorteio espalha os pedidos ao banco */
  mb: () => {
    clearTimeout(MAPA.mbT);
    MAPA.mbT = setTimeout(puxaMembros, 300 + Math.random() * 900);
  },
  /* alguém caiu */
  abate: p => abateRecebe(p),
  /* Passos em Conjunto (mod/ficha/243) */
  inimais: p => somaNaIniciativa(p),
  /* PV mudado por outra pessoa */
  pvf: p => {
    const membro = p && membrosDaMesa.find(x => x.user_id === p.u);
    if (!membro || !membro.ficha) return;
    pvForcadoAplica(membro.ficha, p);
    PV_REGISTRADO.set(p.u, { p, t: Date.now() });
    membro.ficha.updatedAt = Date.now();
    desenhaMapaTokens();
  }
};
function ouveAMesa(canal) {
  canal.on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_tokens', filter: 'sessao=eq.' + SESSAO.id }, ouveTokenDoBanco);
  canal.on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_objs', filter: 'sessao=eq.' + SESSAO.id }, ouveObjetoDoBanco);
  canal.on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_fotos', filter: 'sessao=eq.' + SESSAO.id }, ouveFotoDoBanco); // 108
  for (const [sinal, ouve] of Object.entries(SINAIS_DA_MESA)) canal.on('broadcast', { event: sinal }, ({ payload }) => ouve(payload));
  return canal;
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
      const token = p && (MAPA.toks.get(p.id) || foraDeCena().get(p.id));
      const mudou = p ? { ...(p.p || {}), ...Object.fromEntries((p.rm || []).map(k => [k, undefined])) } : {};
      if (!token || !aceitaAviso(p.id, { dados: mudou })) return;
      if (p.p || p.rm) {
        const q = { ...(p.p || {}) };
        (p.rm || []).forEach(k => (q[k] = undefined));
        mudaDadosDoToken(token, q);
        marcaGravacao(p.id, 'd', q, false);
      } else if (p.i1 === undefined) token.dados = p.d || {};
      if (p.i2 !== undefined) MAPA.imgs2[token.id] = p.i2;
      if (p.i1 !== undefined) MAPA.imgs[token.id] = p.i1;
      if (!(token.dados || {}).fora) MAPA.toks.set(token.id, token);
      separaForaDeCena(token);
      desenhaMapaTokens();
    });
    MAPA.ch = ch;
    ch.on('broadcast', { event: 'ver' }, ({ payload: p }) => verOuve(p)).on('broadcast', { event: 'ver?' }, () => avisaMinhaVersao());
    ch.subscribe(st => {
      if (MAPA.ch === ch) {
        if (st !== 'SUBSCRIBED') OBJETOS_DA_MESA.full = 0;
        else if (MAPA.rt === false && MAPA.rtJa) redeVoltou(); // o canal caiu e voltou: busca o que passou nesse meio-tempo (038)
        MAPA.rt = st === 'SUBSCRIBED';
        const acabouDeEntrar = MAPA.rt && MAPA.avisouEntrada !== sid;
        MAPA.rtJa = MAPA.rtJa || MAPA.rt;
        if (MAPA.rt) {
          MAPA.avisouEntrada = sid;
          if (acabouDeEntrar) mandaParaMesa('mb', {}); // quem já estava na mesa vê a pessoa e o personagem dela na hora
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
  let resposta;
  const consulta = () =>
    SUPABASE.from('sessao_mapa')
      .select('v,iv,w,h,grade' + (MAPA.v2 === false ? '' : ',fog'))
      .eq('sessao', SESSAO.id)
      .maybeSingle();
  try {
    resposta = await consulta();
    if (
      resposta &&
      resposta.error &&
      MAPA.v2 !== false &&
      /fog|dados|img2|column/i.test(resposta.error.message || '') &&
      !/relation|sessao_mapa" does not exist/i.test(resposta.error.message || '')
    ) {
      MAPA.v2 = false;
      resposta = await consulta();
    }
  } catch (e) {
    return;
  }
  MAPA.lastMeta = Date.now();
  if (!SESSAO) return;
  if (resposta.error) {
    if (ehTabelaFaltando(resposta.error)) {
      MAPA.off = true;
      if (view === 'sessao' && abaDaSessao === 'mapa') desenhaMesa();
    }
    return;
  }
  const mapa = resposta.data;
  if (!mapa) {
    if (MAPA.meta && !MAPA.meta.local) {
      MAPA.meta = null;
      MAPA.img = null;
      desenhaMapa();
    } else desenhaGuiaDaMesa();
    return;
  }
  const mudouImg = !MAPA.meta || +MAPA.meta.iv !== +mapa.iv;
  if (MAPA.meta && !MAPA.meta.local && +MAPA.meta.v === +mapa.v && !mudouImg) {
    if (typeof mapa.fog === 'string') {
      const mudou = mapa.fog !== (MAPA.fogB ?? '');
      MAPA.fogB = mapa.fog;
      if (mudou && !MAPA.and && !(MAPA.fogAb && SESSAO.souMestre) && mapa.fog !== (MAPA.fogS || '')) {
        leNevoa(mapa.fog);
        desenhaMapaNevoa();
        desenhaMapaTokens();
      }
    }
    return;
  }
  if (mudouImg) {
    if (+mapa.iv) {
      try {
        const ri = await SUPABASE.from('sessao_mapa').select('img').eq('sessao', SESSAO.id).maybeSingle();
        MAPA.img = imagemSegura(ri.data && ri.data.img) || null;
      } catch (e) {}
    } else MAPA.img = null;
    MAPA.vw.ok = false;
  }
  const fg = mapa.fog;
  delete mapa.fog;
  MAPA.meta = { ...mapa, grade: { ...MAPA_PADRAO.grade, ...(mapa.grade || {}) } };
  MAPA.fogB = fg || '';
  if (!(MAPA.fogAb && SESSAO.souMestre) && !MAPA.and) leNevoa(fg || '');
  desenhaMapa();
}
async function carregaTokens() {
  if (!SESSAO || MAPA.off) return;
  await fotosSeparadas(); // decide antes dos avisos do banco se a foto mora em sessao_fotos (108)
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
  // lista igual à da consulta anterior: nada mudou no banco, então não refaz a mesa (só confere o tamanho do próprio token)
  const assinatura = SESSAO.id + JSON.stringify(r.data || []);
  const igualAoUltimo = assinatura === MAPA.ultimaLista;
  MAPA.ultimaLista = assinatura;
  if (igualAoUltimo && MAPA.toks.size === (r.data || []).length && [...MAPA.toks.values()].every(t => t.id in MAPA.imgs)) {
    confereTamanhoDoMeuToken();
    return;
  }
  const vis = new Set();
  (r.data || []).forEach(t => {
    vis.add(t.id);
    gatilhoVe(tokenRecebe(t), t.x, t.y);
  });
  confereTamanhoDoMeuToken();
  [...foraDeCena().keys()].filter(id => !vis.has(id)).forEach(id => foraDeCena().delete(id));
  [...MAPA.toks.keys()].forEach(id => {
    if (!vis.has(id)) {
      MAPA.toks.delete(id);
      if (MAPA.sel === id) MAPA.sel = null;
    }
  });
  const falta = [...MAPA.toks.values()].filter(t => !(t.id in MAPA.imgs) || imagemFicouVelha(t)).map(t => t.id);
  if (falta.length) {
    try {
      await buscaFotosDosTokens(falta); // sessao_fotos, ou a linha do token se a foto ainda estiver lá (108)
    } catch (e) {}
  }
  desenhaMapaTokens();
  mostraMeuTokenQuandoChega();
}
/* o token do jogador acompanha o tamanho escolhido na ficha (40-ficha/195-tamanho-do-personagem.js):
   ao abrir a mesa, se a ficha tem tamanho escolhido, e depois sempre que o tamanho da ficha mudar */
function confereTamanhoDoMeuToken() {
  if (!usuarioLogado) return;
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
function mapaPassa() {
  if (!SESSAO || MAPA.off || view !== 'sessao' || abaDaSessao !== 'mapa') return;
  mostraSinalAoVivo();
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
    `<div id="mpMselBox">${selecaoCaixaHTML()}</div>` +
    `<div class="mapa${MAPA.regua ? ' regua' : ''}${MAPA.selTool ? (formaDaSelecao()[0] === 'toque' ? ' seltoque' : ' seltool') : ''}" id="mapa"` +
    ` aria-label="Mapa da sessão. Arraste para mover a visão; use a roda do mouse ou dois dedos para zoom.">` +
    `<canvas id="mapaFx" aria-hidden="true"></canvas>` +
    `<div class="mundo" id="mundo"><img id="mapaImg" alt="" draggable="false" hidden>` +
    `<svg id="mapaGrade" aria-hidden="true"></svg><canvas id="mapaFog" aria-hidden="true"></canvas>` +
    `<canvas id="mapaDin" aria-hidden="true" hidden></canvas><svg id="mapaObjs" aria-hidden="true"></svg>` +
    `<svg id="mapaTp" aria-hidden="true"></svg><div id="mapaToks"></div><div id="mapaNotas"></div>` +
    `<svg id="mapaMuros" aria-hidden="true"></svg><svg id="mapaRegua" aria-hidden="true"></svg>` +
    `<svg id="mapaMsel" aria-hidden="true"></svg>` +
    `<div id="mapaSinais"></div></div><canvas id="mapaClima" aria-hidden="true"></canvas><div class="mpdica" id="mpDica"></div><div class="mpvivo" id="mpVivo" hidden></div>` +
    `<div class="mpov${MAPA.iniAb ? '' : ' min'}"` +
    ` id="mpIni"${MAPA.iniAb || iniciativaAberta() ? '' : ' hidden'}>${iniciativaHTML()}</div></div>` +
    `<div id="mapaSel"></div><div id="mpGuia"></div><div id="mpFila"></div><div id="mpAvisos" role="status" aria-live="polite">${avisosNoMapaHTML()}</div><div id="mpConv">${conversaNoMapaHTML()}</div></div></div>`
  );
}
function mapaGrupos() {
  const souMestre = SESSAO.souMestre,
    temMeu = [...MAPA.toks.values()].some(t => t.membro === usuarioLogado.id),
    quantos = saquesPendentes().length;
  const ferramenta = (a, ic, lb, on, x) => ({ a, ic, lb, on: !!on, x: x || '' });
  return [
    souMestre && {
      k: 'cena',
      ic: '🗺',
      lb: 'Cena',
      t: [
        ferramenta('mpmapa', '🗺', 'Imagem do mapa'),
        ferramenta('mpgrade', '▦', 'Grade', MAPA.gradeAb),
        ferramenta('mpfog', '🌫', 'Névoa', MAPA.fogAb),
        ferramenta('mpmur', '🧱', 'Paredes e luz', MAPA.murAb),
        ferramenta('mptp', '🌀', 'Teleportes', MAPA.tpAb),
        ferramenta('mpgat', '⛔', 'Armadilhas', MAPA.gatAb),
        ferramenta('mpcenas', '🎬', 'Cenas'),
        ferramenta('andabre', '🧱', 'Andares'),
        ferramenta('mpamb', '🎭', 'Ambiente')
      ]
    },
    {
      k: 'tok',
      ic: '♟',
      lb: 'Tokens',
      t: [
        ferramenta('mptoknovo', '＋', souMestre ? 'Novo token' : 'Invocação'),
        !!quantosParaColar() && ferramenta('mpcola', '📋', quantosParaColar() > 1 ? `Colar ${quantosParaColar()} tokens` : 'Colar token'),
        !temMeu && ferramenta('mpmeu', '🧍', 'Meu token'),
        souMestre && ferramenta('mpsaque', '🎁', 'Saques'),
        !souMestre && quantos && ferramenta('sqver', '🎁', 'Saque recebido (' + quantos + ')', true),
        ferramenta('snaptog', '🧲', gradeImantada() ? 'Encaixar na grade: ligado' : 'Encaixar na grade: desligado', gradeImantada())
      ]
    },
    {
      k: 'med',
      ic: '📏',
      lb: 'Medir e marcar',
      t: [
        ferramenta('mpregua', '📏', 'Régua', MAPA.regua),
        ferramenta('mparea', '◭', 'Área de efeito', MAPA.areaAb),
        ferramenta('mpdes', '✏', 'Desenho', MAPA.desAb),
        ferramenta('mpnota', '📌', 'Nota', MAPA.notaAb)
      ]
    },
    {
      k: 'cmb',
      ic: '⚔',
      lb: 'Combate',
      t: [
        ferramenta('mpini', '⚔', 'Iniciativa', MAPA.iniAb),
        souMestre && ferramenta('cbtrava', '🤖', combateTravado() ? 'Combate automático: ligado' : 'Combate automático: desligado', combateTravado()),
        souMestre && !iniciativaAberta() && ferramenta('inimodo', '🚩', 'Ativar modo combate'),
        mesaEhCyberpunk(SESSAO) && ferramenta('cpatq', '🎯', 'Atacar'),
        // mesmo botão nos três sistemas: no Cyberpunk, montar encontro abre o gerador de inimigos do livro
        souMestre && ferramenta(mesaEhCyberpunk(SESSAO) ? 'cpGerador' : 'encabrir', '👥', 'Montar encontro'),
        !mesaEhCyberpunk(SESSAO) && ferramenta('svnovo', '🛡', 'Pedir salvaguarda'),
        ferramenta('dsfvai', '↶', 'Desfazer a última mudança'),
        souMestre && ferramenta('dsfhist', '🕘', 'Últimas mudanças'),
        ferramenta('mpsec', '🤫', souMestre ? 'Rolar escondido' : 'Rolar só p/ mestre', mesaSecreto)
      ]
    },
    {
      k: 'mesa',
      ic: '📜',
      lb: 'Extras',
      t: [
        ferramenta('atalhos', '⌨', 'Atalhos'), // mod/mesa/119
        ferramenta('mptab', '📜', 'Tabelas aleatórias'),
        souMestre && ferramenta('descabre', '🌙', 'Descanso do grupo'), // mod/mesa/174
        souMestre && ferramenta('tvabre', '🖼', 'Tela para TV'),
        souMestre && ferramenta('tvsegue', '👁', MAPA.tvS ? 'TV segue minha visão: ligado' : 'TV segue minha visão: desligado', MAPA.tvS),
        ferramenta('fxtog', '✨', efeitosVisuaisLigados() ? 'Efeitos animados: ligados' : 'Efeitos animados: desligados', efeitosVisuaisLigados()),
        ferramenta('areatog', '🎯', areaMarcaSozinha() ? 'Mirar áreas: automático' : 'Mirar áreas: desligado', areaMarcaSozinha())
      ]
    }
  ]
    .filter(Boolean)
    .map(g => ({ ...g, t: g.t.filter(Boolean) }));
}
/* ---- ferramentas do mapa: o mestre vê todas; quem joga vê as do dia a dia, e o resto abre em "Mais" (a escolha fica guardada) ---- */
function guardouBarraInteira() {
  try {
    return localStorage.mapaBarraInteira === '1';
  } catch (e) {
    return false;
  }
}
const barraEnxuta = () => !SESSAO.souMestre && !guardouBarraInteira();
function trocaBarraEnxuta() {
  const inteira = !guardouBarraInteira();
  try {
    localStorage.mapaBarraInteira = inteira ? '1' : '0';
  } catch (e) {}
  desenhaBarraDaMesa();
}
/* Preferências ficam ligadas quase sempre: marcá-las deixava a bolinha acesa sem motivo. Ela só avisa do que está em uso agora */
const PREFERENCIAS_DO_MAPA = ['snaptog', 'fxtog', 'areatog', 'cbtrava'];
const emUsoNoGrupo = grupo => grupo.t.filter(t => t.on && !PREFERENCIAS_DO_MAPA.includes(t.a)).map(t => t.lb.replace(/: ligado$/, ''));
/* item = { acao, icone, nome, dica, ligado, marca (bolinha), secundaria, extra (outros atributos) } */
function ferramentaDaBarraHTML(item) {
  const tecla = teclaNaTela(item.acao); // mod/mesa/119
  const classe = `mpt${item.ligado ? ' on' : ''}${item.marca ? ' tem' : ''}${item.secundaria ? ' sec' : ''}`;
  return (
    `<button class="${classe}" data-a="${item.acao}" data-tip="${item.dica}${tecla ? ` (${esc(tecla)})` : ''}" aria-label="${item.dica}"${item.extra || ''}>` +
    `<span class="ic">${item.icone}</span><span class="nm">${item.nome}</span></button>`
  );
}
function barraDeFerramentasHTML(grupos) {
  const souMestre = SESSAO.souMestre;
  const temMeu = [...MAPA.toks.values()].some(token => token.membro === usuarioLogado.id);
  const grupo = chave => {
    const g = grupos.find(x => x.k === chave);
    // sem token no mapa, ou com saque esperando, "Tokens" é justamente o que a pessoa procura
    const principal = souMestre || chave === 'cmb' || chave === 'med' || (chave === 'tok' && (!temMeu || !!saquesPendentes().length));
    const emUso = g ? emUsoNoGrupo(g) : [];
    return g
      ? ferramentaDaBarraHTML({
          acao: 'mpgrp',
          icone: g.ic,
          nome: g.lb.split(' ')[0],
          dica: g.lb + (emUso.length ? ` (em uso: ${esc(emUso.join(', '))})` : ''),
          ligado: MAPA.grp === g.k,
          marca: !!emUso.length,
          secundaria: !principal,
          extra: ` data-v="${g.k}" aria-expanded="${MAPA.grp === g.k}"`
        })
      : '';
  };
  const naAba = aba => FICHA_RAPIDA.ab && (aba ? abaDaFicha === aba : true);
  const minhas = minhaFicha()
    ? ferramentaDaBarraHTML({ acao: 'mpficha', icone: '🧾', nome: 'Ficha', dica: 'Minha ficha', ligado: naAba(), extra: ` aria-pressed="${naAba()}"` }) +
      ferramentaDaBarraHTML({ acao: 'mpnotas', icone: '📝', nome: 'Notas', dica: 'Anotações', ligado: naAba('notas') })
    : '';
  const regras = ferramentaDaBarraHTML({ acao: 'almabre', icone: '📖', nome: 'Regras', dica: 'Regras do jogo', secundaria: !souMestre });
  const sons = souMestre ? ferramentaDaBarraHTML({ acao: 'sfxabre', icone: '🔊', nome: 'Sons', dica: 'Efeitos sonoros' }) : '';
  const selecao = ferramentaDaBarraHTML({
    acao: 'mpseltool',
    icone: '⬚',
    nome: 'Seleção',
    dica: 'Seleção: selecionar vários',
    ligado: MAPA.selTool,
    secundaria: !souMestre,
    extra: ` aria-expanded="${!!MAPA.selTool}" aria-pressed="${!!MAPA.selTool}"`
  });
  /* Cyberpunk: botão da NET (arquiteturas, pontos de acesso, quem está conectado) */
  const net = typeof cpNetBotaoDoMapa === 'function' ? cpNetBotaoDoMapa() : '';
  const inicio = `${minhas}${botaoDaConversaHTML()}<hr>${fixadasNaBarraHTML()}`;
  if (souMestre) return inicio + regras + sons + selecao + net + ['cena', 'tok', 'med', 'cmb', 'mesa'].map(grupo).join('');
  const inteira = guardouBarraInteira();
  const mais =
    `<button class="mpt mpmaisf" data-a="mpbarramais" aria-expanded="${inteira}" data-tip="${inteira ? 'Mostrar só o principal' : 'Mais ferramentas'}"` +
    ` aria-label="${inteira ? 'Mostrar só o principal' : 'Mais ferramentas'}"><span class="ic">${inteira ? '‹' : '⋯'}</span><span class="nm">${inteira ? 'Menos' : 'Mais'}</span></button>`;
  return inicio + net + grupo('cmb') + grupo('med') + grupo('tok') + selecao + regras + grupo('mesa') + mais;
}
function mapaBarHTML() {
  const grupos = mapaGrupos(),
    so = objetoDeAmbiente('som'),
    tocando = so && so.dados && so.dados.play,
    relogio = objetoDeAmbiente('rel'),
    I = objetoDaIniciativa(),
    on = !!(I && I.dados && I.dados.on);
  const rail = barraDeFerramentasHTML(grupos);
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
    (!on && iniciativaAberta() ? '<span class="cbchip">🚩 Modo combate</span>' : '') +
    (mesaSecreto ? '<button class="mpt on" data-a="mpsec" data-tip="Rolagem escondida">🤫</button>' : '') +
    (tocando
      ? `<button class="mpt" data-a="somver" title="Música">${MUSICA.ok ? (MUSICA.mudo ? '🔇' : '🎵') : '🔊 Ouvir'}</button>`
      : somMesa().length || (!SESSAO.souMestre && SONS.rec.length)
        ? '<button class="mpt" data-a="somver" title="Volume dos sons" aria-label="Volume dos sons">🔊</button>'
        : '') +
    (relogio ? `<span class="relchip" id="relChip" title="Hora e data do jogo">${esc(textoDoRelogio(relogio.dados))}</span>` : '');
  return (
    `<div class="mapabar"><nav class="mprail${MAPA.railAb ? ' aberta' : ''}${barraEnxuta() ? ' enxuta' : ''}" aria-label="Ferramentas do mapa">${botaoDasFerramentasHTML()}${rail}</nav>` +
    `<div class="mpdock">${chips.trim() ? `<div class="grp chips">${chips}</div>` : ''}<div class="grp">` +
    `<button class="mpt${MAPA.trava ? ' on' : ''}" data-a="mptrava" aria-pressed="${MAPA.trava}" title="` +
    (MAPA.trava ? 'Visão travada (mova com o botão do meio ou Ctrl/Espaço + arrastar). Toque para destravar' : 'Travar a visão do mapa') +
    `" aria-label="Travar visão">${MAPA.trava ? '🔒' : '🔓'}</button>` +
    `<button class="mpt soMouse" data-a="mpzoom" data-v="-1" aria-label="Diminuir zoom" title="Diminuir zoom">−</button>` +
    `<button class="mpt soMouse" data-a="mpzoom" data-v="1" aria-label="Aumentar zoom" title="Aumentar zoom">+</button>` +
    (meuTokenNaCena() ? `<button class="mpt" data-a="mpirmeu" aria-label="Ir ao meu token" title="Ir ao meu token (tecla Home)">🧍</button>` : '') +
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
  if (!MAPA.grp) return MAPA.selTool ? menuDaSelecaoHTML() : '';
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
        const tecla = teclaNaTela(t.a);
        const [lb, es] = String(t.lb).split(/: (?=ligado$|desligado$|automático$)/);
        return (
          `<button class="mpt${t.on ? ' on' : ''}" data-a="${t.a}"${t.on !== undefined ? ` aria-pressed="${t.on}"` : ''}>` +
          `<span class="ic">${t.ic}</span><span class="lb">${lb}</span>` +
          (es ? ` <span class="est">${es === 'automático' ? 'ligado' : es}</span>` : '') +
          (tecla ? `<kbd aria-hidden="true">${esc(tecla)}</kbd>` : '') +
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
/* Mapa visto de longe: o nome dos tokens ficaria com 4 ou 5 px, só um risco preto. Abaixo de 7 px ele some, e aparece em tamanho legível
   no token selecionado, no da vez e naquele sob o mouse (60-telas.css, #mundo.longe). */
function ajustaNomesDeLonge(mundo) {
  const letra = Math.max(9, tamanhoDaCelula() * 0.2) * MAPA.vw.z;
  const longe = letra < 7;
  mundo.classList.toggle('longe', longe);
  if (longe) mundo.style.setProperty('--nomeDeLonge', (12 / MAPA.vw.z).toFixed(1) + 'px');
}
function aplicaVista() {
  mandaParaTv();
  const mu = $('#mundo');
  if (mu) mu.style.transform = `translate(${MAPA.vw.x}px,${MAPA.vw.y}px) scale(${MAPA.vw.z})`;
  if (MAPA.sel || MAPA.selO) posicionaPainelDoToken();
  if (MAPA.rg || Object.values(MAPA.rgOut).some(Boolean)) desenhaMapaRegua();
  clearTimeout(MAPA.objT);
  MAPA.objT = setTimeout(() => {
    if (mu) ajustaNomesDeLonge(mu);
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
  anotaTamanhoDaVista();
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
  if (!MAPA.vw.ok) enquadraNoComeco();
  else aplicaVista();
  desenhaGuiaDaMesa();
  desenhaChegada(); // ao voltar para a aba do mapa, a faixa volta junto com o toque que ela pede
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
