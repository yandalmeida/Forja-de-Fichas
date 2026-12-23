/* ================= AÇÕES ================= */
Object.assign(act, {
  cancelar() {
    w = null;
    go('inicio');
  },
  exemplo,
  wnext() {
    w.step++;
    renderWz();
    scrollTo(0, 0);
  },
  wprev() {
    w.step--;
    renderWz();
    scrollTo(0, 0);
  },
  wpackall(b) {
    w.packs = packTodos(b.dataset.v, w.sis);
    w.sk = '';
    renderWz();
  },
  fpackall(b) {
    upd(f => {
      f.packs = packTodos(b.dataset.v, f.sis);
    });
  },
  wpack(b) {
    const p = b.dataset.v,
      i = w.packs.indexOf(p);
    i < 0 ? w.packs.push(p) : w.packs.splice(i, 1);
    w.sk = '';
    renderWz();
  },
  fpack(b) {
    upd(f => {
      const p = b.dataset.v,
        i = f.packs.indexOf(p);
      i < 0 ? f.packs.push(p) : f.packs.splice(i, 1);
    });
  },
  fotorm() {
    FAJ = null;
    upd(f => {
      delete f.foto;
      delete f.fotoPos;
    });
  },
  fotoaj() {
    const f = F();
    FAJ = f && FAJ !== f.id ? f.id : null;
    renderFicha();
  },
  fotoajc() {
    upd(f => {
      delete f.fotoPos;
    });
  },
  wferc(b) {
    const L = (w.ferC = w.ferC || []),
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    renderWz();
  },
  wferb(b) {
    const L = (w.ferB = w.ferB || []),
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    renderWz();
  },
  wgp(b) {
    const i = +b.dataset.i,
      k = b.dataset.v,
      L = (w.gp[i] = w.gp[i] || []),
      j = L.indexOf(k);
    j < 0 ? L.push(k) : L.splice(j, 1);
    renderWz();
  },
  pgp(b) {
    const i = +b.dataset.i,
      k = b.dataset.v,
      L = (perp.sel[i] = perp.sel[i] || []),
      j = L.indexOf(k);
    j < 0 ? L.push(k) : L.splice(j, 1);
    renderPerp();
  },
  criar,
  idisalva() {
    const n = $('#idi-n').value.trim();
    if (!n) return;
    closeModal();
    upd(f => {
      if (!f.idiomas.includes(n)) f.idiomas.push(n);
    });
  },
  atrreset() {
    upd(f => {
      delete f.skA;
      delete f.skX;
      delete f.ferA;
      delete f.iniA;
      (f.armas || []).forEach(x => (x.attr = 'auto'));
    });
    closeModal();
  },
  dxsalva() {
    const n = $('#dx-n').value.trim(),
      e = $('#dx-e').value.trim().replace(/\s+/g, ''),
      so = $('#dx-s').value,
      q = $('#dx-q').value.trim();
    try {
      if (!n || !/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i.test(e)) throw 0;
      parse(e);
    } catch (_) {
      show({ label: 'Dano extra', total: '—', det: 'Preencha o nome e um dano válido, como 1d6 ou 2d8+2.' });
      return;
    }
    closeModal();
    upd(f => {
      f.dmgCustom = [...(f.dmgCustom || []), { id: 'cx' + Date.now().toString(36), n, e: e.replace(/^\+/, ''), so, q }];
    });
  },
  addarma() {
    const v = $('#addw').value;
    if (v === 'custom') {
      act.eqnova();
      return;
    }
    const x = WP[+v];
    upd(f => f.armas.push({ nome: x[0], dado: wpDado(x, f.sis), tipo: x[2], flag: x[3], prof: true, bonus: 0, attr: 'auto' }));
  },
  eqnova() {
    eqAbre(EQR || eqArma(null, 'add'));
  },
  fevolta(b) {
    upd(f => {
      const e = (f.fe || {})[b.dataset.v];
      if (!e) return;
      delete e.off;
      if (!Object.keys(e).length) delete f.fe[b.dataset.v];
    });
  },
  fevoltaad(b) {
    upd(f => {
      f.feats.push(...(f.feRem || []).splice(+b.dataset.v, 1));
      f.feats.sort((a, b) => (+a.nv || 0) - (+b.nv || 0));
    });
  },
  resvolta(b) {
    upd(f => {
      const e = (f.rsx || {})[b.dataset.v];
      if (!e) return;
      delete e.off;
      if (!Object.keys(e).length) delete f.rsx[b.dataset.v];
    });
  },
  hbedit(b) {
    hbe = clone(HB[b.dataset.id]);
    if (hbe.tipo === 'esp') hbe = { ...novoHB('esp'), ...hbe, id: hbe.id };
    if (hbe.tipo === 'sub') {
      hbe.feats = hbe.feats || [];
      hbe.rs = hbe.rs || [];
    }
    if (hbe.tipo === 'tal') hbe.a = hbe.a || [];
    if (hbe.tipo === 'mag') hbe.cl = hbe.cl || [];
    if (hbe.tipo === 'bg') {
      hbe.a = hbe.a || [];
      hbe.sk = hbe.sk || [];
    }
    if (hbe.tipo === 'mon') hbe = { ...MON0(), ...hbe, at: { ...MON0().at, ...(hbe.at || {}) } };
    renderHbe();
  },
  monver(b) {
    const h = HB[b.dataset.id];
    if (!h) return;
    const m = { ...MON0(), ...h, at: { ...MON0().at, ...(h.at || {}) } };
    modal(
      monHTML(m) +
        (`<div class="row" style="justify-content:space-between;margin-top:14px;gap:8px"><span class="row" style="gap:8px">` +
          `<button class="btn" data-a="hbedit" data-id="${esc(h.id)}">Editar</button><button class="btn ghost" data-a="mondup" data-id="${esc(h.id)}">Duplicar</button>` +
          `</span><button class="btn pri" data-a="fechamodal">Fechar</button></div>`)
    );
  },
  mondup(b) {
    const h = clone(HB[b.dataset.id]);
    h.id = uid();
    h.nome = (h.nome || 'Monstro') + ' (cópia)';
    h.updatedAt = Date.now();
    HB[h.id] = h;
    persistHB();
    pushHB(h.id);
    closeModal();
    renderOficina();
  },
  monsv_(b) {
    const h0 = HB[b.dataset.id] || MONX[b.dataset.id];
    if (!h0) return;
    const h = { ...MON0(), ...h0, at: { ...MON0().at, ...(h0.at || {}) } },
      x = h[b.dataset.g][+b.dataset.i],
      dn = monDano(h, x);
    const volta = tokDeMon(h.id) ? CB.volta : null;
    const ar = areaAuto() ? areaDe(x.t, x.n) : null;
    if (
      ar &&
      SES &&
      $('#mapa') &&
      aoeIniciar({
        ...ar,
        nome: h.nome + ' · ' + x.n,
        sv: x.sv,
        cd: x.cd,
        dano: dn ? { expr: dn, tipo: x.td || '', metade: /Metade do dano/i.test(x.t || '') } : null,
        tok: String(h.id || '').startsWith('tk_') ? String(h.id).slice(3) : null,
        inst: true,
        estorna: () => monVolta(volta)
      })
    )
      return;
    if (!(typeof SES !== 'undefined' && SES && MP && MP.alvos)) {
      show({ label: x.n, total: 'CD ' + x.cd, det: 'Salvaguarda de ' + AN[x.sv] + '. Na mesa, marque os alvos no mapa para pedir a rolagem.' });
      return;
    }
    svPedir({
      src: (tokDeMon(h.id) || {}).id,
      at: x.sv,
      cd: x.cd,
      nome: h.nome + ' · ' + x.n,
      dano: dn ? { expr: dn, tipo: x.td || '', metade: /Metade do dano/i.test(x.t || '') } : null
    }).then(ok => {
      if (ok) {
        closeModal();
        show({ label: x.n, total: '🛡', det: 'Salvaguarda de ' + AN[x.sv] + ' CD ' + x.cd + ' pedida a ' + MP.alvos.size + ' alvo(s).' });
      }
    });
  },
  monatk_(b) {
    const h0 = HB[b.dataset.id] || MONX[b.dataset.id];
    if (!h0) return;
    MP.atkTok = String(h0.id || '').startsWith('tk_') ? String(h0.id).slice(3) : null;
    setTimeout(() => {
      MP.atkTok = null;
    }, 0);
    const h = { ...MON0(), ...h0, at: { ...MON0().at, ...(h0.at || {}) } },
      x = h[b.dataset.g][+b.dataset.i],
      dn = monDano(h, x),
      tk_ = MP.atkTok && MP.toks.get(MP.atkTok);
    if (tk_ || !h.nome) h.nome = tk_ ? mpInfo(tk_).nome : 'Criatura';
    rollD20(h.nome + ' · ' + x.n, monAtk(h, x), {
      ataque: true,
      alc: alcMon(x),
      eco: 'nada',
      tipo: x.td || '',
      crit: 20,
      after: dn ? { label: 'Dano · ' + x.n + (x.td ? ' (' + x.td + ')' : ''), expr: dn, partes: monPartes(h, x) } : null
    });
  },
  conta() {
    contaModal();
  },
  tfegenp(b) {
    const x = TKGEN[+b.dataset.g];
    if (x) {
      TFE.img = tkGenDe(x);
      if (!TFE.tam && x[3] !== 1) TFE.tam = String(x[3]);
    }
    tfeRender();
  },
  tfevolta() {
    tfeRender();
  },
  fonteOk(b) {
    const f = F();
    if (!f) return;
    const c = calc(f),
      R_ = allRes(f, c).find(x => x.id === 'pontos'),
      lv = +b.dataset.v,
      usados = +(f.res || {}).pontos || 0,
      CU = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 };
    closeModal();
    if (b.dataset.k === 'cria') {
      if (R_.max - usados < CU[lv]) return;
      upd(g => {
        g.res = g.res || {};
        g.res.pontos = usados + CU[lv];
        g.slots[lv] = (+g.slots[lv] || 0) - 1;
      });
      show({ label: '✨ Fonte de Magia', total: lv + 'º', det: 'Criou um espaço de ' + lv + 'º círculo (−' + CU[lv] + ' pontos).', mudo: true });
      return;
    }
    const ganha = Math.min(lv, usados);
    upd(g => {
      g.res = g.res || {};
      g.res.pontos = usados - ganha;
      g.slots[lv] = (+g.slots[lv] || 0) + 1;
    });
    show({
      label: '✨ Fonte de Magia',
      total: '+' + ganha,
      det: 'Gastou um espaço de ' + lv + 'º círculo e recuperou ' + ganha + ' ponto' + (ganha === 1 ? '' : 's') + '.',
      mudo: true
    });
  },
  async centelhaV(b) {
    const f = F();
    if (!f) return;
    closeModal();
    const c = calc(f),
      R_ = allRes(f, c).find(x => x.id === 'canal_c'),
      k = b.dataset.v,
      cd = 8 + c.pb + c.m.sab,
      tk = SES ? tokDaFicha() : null;
    let al = SES ? [...MP.alvos].map(id => MP.toks.get(id)).filter(Boolean) : [];
    if (al.length > 1) {
      sesAvisoTxt('A Centelha Divina vai em uma criatura só.');
      return;
    }
    const a = al[0];
    if (a && tk && a.id !== tk.id && tokQuad(tk, a) * (+mpG().m || 1.5) > 9) {
      sesAvisoTxt(mpInfo(a).nome + ' está a mais de 9 m.');
      return;
    }
    if (k !== 'cura' && !a) {
      if (SES) {
        sesAvisoTxt('Marque quem vai sofrer o dano.');
        return;
      }
    }
    upd(g => {
      g.res = g.res || {};
      g.res.canal_c = (+g.res.canal_c || 0) + 1;
    });
    if (tk && ecoK(tk)) ecoGasta('ac', tk);
    if (k === 'cura') {
      const r = rollExpr(R_.roll),
        v = Math.max(0, r.total);
      if (SES && (a || tk)) danoAplica((a || tk).id, v, '', f.nome, true);
      else
        upd(g => {
          g.pv.atual = Math.min(c.pv, (+g.pv.atual || 0) + v);
        });
      show({ label: '✨ Centelha Divina', total: '+' + v, det: esc((a ? mpInfo(a).nome : f.nome) + ' recupera ' + v + ' PV (' + R_.roll + ').'), mudo: true });
      return;
    }
    if (!SES) {
      const r = rollExpr(R_.roll);
      show({ label: '✨ Centelha Divina · ' + k, total: r.total, det: esc('Dano ' + k + '; CON CD ' + cd + ' reduz à metade.'), mudo: true });
      return;
    }
    svPedir({ alvos: [a.id], at: 'con', cd, nome: 'Centelha Divina', dano: { expr: R_.roll, tipo: k, metade: true }, src: tk && tk.id });
  },
  recuperaOk(b) {
    const f = F();
    if (!f) return;
    const c = calc(f),
      R_ = allRes(f, c).find(x => x.id === b.dataset.r),
      Q = R_ && recDe(f, R_);
    if (!Q) return;
    const L = [...document.querySelectorAll('[data-recl]')]
        .map(x => [+x.dataset.recl, Math.max(0, Math.min(+x.max, Math.floor(+x.value || 0)))])
        .filter(([, q]) => q > 0),
      tot = L.reduce((a, [lv, q]) => a + lv * q, 0);
    if (!tot) {
      $('#rec-err').textContent = 'Escolha ao menos um espaço.';
      return;
    }
    if (tot > Q.orc) {
      $('#rec-err').textContent = 'Passou do limite: ' + tot + ' de ' + Q.orc + ' em círculos.';
      return;
    }
    closeModal();
    upd(g => {
      L.forEach(([lv, q]) => {
        g.slots[lv] = Math.max(0, (+g.slots[lv] || 0) - q);
      });
      g.res = g.res || {};
      g.res[R_.id] = (+g.res[R_.id] || 0) + 1;
    });
    show({
      label: '✨ ' + R_.n,
      total: '+' + L.reduce((a, [, q]) => a + q, 0),
      det: esc('Recuperou ' + L.map(([lv, q]) => q + '× ' + lv + 'º').join(', ') + '.'),
      mudo: true
    });
  },
  ofpnovaok(b) {
    const n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    const p = (b.dataset.v ? b.dataset.v + '/' : '') + n;
    closeModal();
    mudaPastasDoPerfil(ofTipo, L => (L.includes(p) ? L : [...L, p]));
    PASTAS_FECHADAS.delete(ofTipo + '|' + (b.dataset.v || ''));
    renderOficina();
  },
  ofprenok(b) {
    const p = b.dataset.v,
      n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    const q = p.split('/').slice(0, -1).concat(n).join('/'),
      tr = x => (x === p ? q : x.startsWith(p + '/') ? q + x.slice(p.length) : x);
    closeModal();
    if (q === p) return;
    mudaPastasDoPerfil(ofTipo, L => [...new Set(L.map(tr))]);
    Object.values(HB).forEach(h => {
      if (h && !h.deleted && h.tipo === ofTipo && h.pasta && tr(h.pasta) !== h.pasta) moverParaPasta(h.id, tr(h.pasta));
    });
    renderOficina();
  },
  ofpdelok(b) {
    const p = b.dataset.v,
      pai = p.split('/').slice(0, -1).join('/');
    closeModal();
    mudaPastasDoPerfil(ofTipo, L => L.filter(x => x !== p && !x.startsWith(p + '/')));
    Object.values(HB).forEach(h => {
      if (h && !h.deleted && h.tipo === ofTipo && h.pasta && (h.pasta === p || h.pasta.startsWith(p + '/'))) moverParaPasta(h.id, pai);
    });
    renderOficina();
  },
  ofmoverok(b) {
    closeModal();
    moverParaPasta(b.dataset.id, b.dataset.v || '');
    renderOficina();
  },
  ofmovernovo(b) {
    const n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    closeModal();
    mudaPastasDoPerfil(ofTipo, L => (L.includes(n) ? L : [...L, n]));
    moverParaPasta(b.dataset.id, n);
    renderOficina();
  },
  maosCura(b) {
    const f = F();
    if (!f) return;
    const c = calc(f),
      R_ = allRes(f, c).find(x => x.id === 'maos'),
      left = R_ ? R_.max - (+(f.res || {}).maos || 0) : 0,
      cs = [...document.querySelectorAll('[data-maosc]:checked')].map(x => x.dataset.maosc),
      v = Math.max(0, Math.min(left - 5 * cs.length, Math.round(+($('#maos-v') || {}).value || 0)));
    if (5 * cs.length > left) {
      sesAvisoTxt('A reserva não basta para tirar ' + cs.length + ' condição(ões).');
      return;
    }
    if (!v && !cs.length) return;
    closeModal();
    const tid = b.dataset.v,
      gasto = v + 5 * cs.length;
    upd(g => {
      g.res = g.res || {};
      g.res.maos = (+g.res.maos || 0) + gasto;
      if (!tid && v) g.pv.atual = Math.min(c.pv, (+g.pv.atual || 0) + v);
    });
    if (tid && SES && v) danoAplica(tid, v, '', f.nome, true);
    if (cs.length && SES) {
      const t = tid ? MP.toks.get(tid) : tokDaFicha();
      if (t) {
        const d = t.dados || {},
          cc = (d.cond || []).filter(k => !cs.includes(k));
        if (mpPode(t)) mpDadosSalva(t, { cond: cc, efs: efsDe(t).map(e => ({ ...e, cond: (e.cond || []).filter(z => !cs.includes(z)) })) });
        else sesPublica({ label: 'Cura pelas Mãos · ' + f.nome, total: '✋', det: 'Mestre: tirar ' + cs.join(', ') + ' de ' + mpInfo(t).nome + '.' });
      }
    }
    const nmA = tid && MP.toks.get(tid) ? mpInfo(MP.toks.get(tid)).nome : f.nome;
    if (SES) sesPublica({ label: 'Cura pelas Mãos · ' + f.nome + ' → ' + nmA, total: v, det: 'Gastou ' + v + ' da reserva (restam ' + (left - gasto) + ').' });
    show({
      label: '✋ Cura pelas Mãos',
      total: '+' + v,
      det: esc(
        nmA +
          (v ? ' recupera ' + v + ' PV' : '') +
          (cs.length ? (v ? ' e ' : ' ') + 'perde ' + cs.join(', ') : '') +
          '. Restam ' +
          (left - gasto) +
          ' na reserva.'
      ),
      mudo: true
    });
  },
  mwok(b) {
    const k = b.dataset.k,
      d = TL.I[k],
      x = WP[+$('#mw-b').value];
    closeModal();
    upd(f => {
      const nm = d.arma ? `${x[0]} +${d.arma}` : `${d.n} (${x[0]})`;
      if (d.dano || d.cargas || d.cd) {
        addItem(f, k);
        f.itens[f.itens.length - 1].n = nm;
      }
      f.armas.push({
        base: x[0],
        props: wpProps(x[0]),
        nome: nm,
        dado: x[1],
        tipo: x[2],
        flag: x[3],
        prof: true,
        bonus: +d.arma || 0,
        bdano: +d.arma || 0,
        attr: 'auto',
        kg: WPKG[x[0]] || 0,
        ativa: true,
        fx: d.fx || null,
        sintReq: !!d.sint,
        sint: false,
        obs: d.arma ? '' : String(d.r || '')
      });
    });
    show({ label: 'Arma mágica', total: '✓', det: 'Adicionada ao inventário como arma ativa (aparece em Combate).' });
  },
  maok(b) {
    const k = b.dataset.k,
      d = TL.I[k],
      q = $('#ma-b').value;
    closeModal();
    upd(f => {
      migDef(f);
      const id = uid(),
        N = +d.fx.ca || 0;
      f.defesa.push({ id, t: 'armadura', k: q, n: ARM[q][0] + ' +' + N, bonus: N, kg: ARMKG[q] || 0, sintReq: !!d.sint, sint: false });
      f.defArm = id;
      syncDef(f);
    });
  },
  ipuse(b) {
    pwUsa(b.dataset.v);
  },
  lermais(b, e) {
    if (e) e.stopPropagation();
    const el = b.previousElementSibling;
    if (!el) return;
    const k = el.dataset.ck;
    clampAbertos.has(k) ? clampAbertos.delete(k) : clampAbertos.add(k);
    ajustaClamps();
  },
  mptp() {
    if (!SES.souMestre) return;
    const on = !MP.tpAb;
    mpFerrFecha('tpAb');
    MP.tpAb = on;
    MP.tpA = null;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? tpBoxHTML() : '';
    if (!MO.last) moCarrega();
    tpRender();
    renderSessaoBar();
  },
  async rgcria(b) {
    const { n, fi } = CB.rgN || {};
    if (!n) return;
    const tema = modoSis() === 'cpr' ? { sis: 'cpr' } : modoSis() === 'sw5e' ? { rg: rgLe(), sis: 'sw5e' } : { rg: rgLe() };
    b.disabled = true;
    let id = '',
      err = null;
    for (let k = 0; k < 4; k++) {
      id = sesCodigo();
      const r = await SB.from('sessoes').insert({ id, nome: n, mestre: SBuser.id, tema });
      err = r && r.error;
      if (!err) break;
      if (!/duplicate|unique/i.test(err.message || '')) break;
    }
    closeModal();
    if (err) {
      sesMsg = 'Não foi possível criar a sessão. Confira se o SQL de sessões foi rodado no Supabase. Detalhe: ' + (err.message || err);
      renderSessao();
      return;
    }
    const j = await SB.rpc('entrar_sessao', { p_sessao: id, p_nick: sesNick(), p_ficha: fi });
    if (j.error) {
      sesMsg = 'Detalhe: ' + j.error.message;
      renderSessao();
      return;
    }
    sesLista = null;
    sesListaT = 0;
    await sesAbrir(id);
    location.hash = 'sessao';
    renderSessao();
  },
  tkartem() {
    const t = MP.toks.get(CB.tka),
      m = t && (t.dados || {}).mon,
      u = m && tkaMon(m);
    if (u) mpTrocaImg(t, u);
    closeModal();
  },
  tkarteg(b) {
    const t = MP.toks.get(CB.tka),
      u = tkGenDe(TKGEN[+b.dataset.i]);
    if (t && u) mpTrocaImg(t, u);
    closeModal();
  },
  async rgsalva(b) {
    const rg = rgLe(),
      a = rgDe();
    b.disabled = true;
    if (await rgGrava({ rg, ...(!a || a.nv !== rg.nv ? { nvl: undefined } : {}) })) closeModal();
    else b.disabled = false;
  },
  async rgxpok(b) {
    const v = Math.trunc(+$('#rgx-v').value || 0),
      L = [...document.querySelectorAll('[data-rgx]')].filter(x => x.checked).map(x => x.dataset.rgx);
    if (!v || !L.length) {
      $('#rgx-v').focus();
      return;
    }
    const q = $('#rgx-d').checked ? Math.trunc(v / L.length) : v;
    if (!q) return;
    const xp = { ...((SES.tema || {}).xp || {}) };
    L.forEach(u => (xp[u] = Math.max(0, rgXp(u) + q)));
    b.disabled = true;
    if (await rgGrava({ xp })) {
      closeModal();
      sesPublica({
        label: '⭐ Experiência',
        total: (q > 0 ? '+' : '') + nMil(q) + ' XP',
        det:
          L.length > 1
            ? 'Para cada um de ' + L.length + ' personagens.'
            : 'Para ' + ((sesMembros.find(m => m.user_id === L[0]) || {}).nick || 'um jogador') + '.'
      });
    } else b.disabled = false;
  },
  mpregua() {
    MP.regua = !MP.regua;
    MP.rg = null;
    mpSend('rg', { u: SBuser.id, a: null });
    if (MP.regua) mpFerrFecha('regua');
    const b = $('[data-a=mpregua]');
    if (b) {
      b.classList.toggle('pri', MP.regua);
      b.setAttribute('aria-pressed', MP.regua);
    }
    const mp = $('#mapa');
    if (mp) mp.classList.toggle('regua', MP.regua);
    mpRender();
  },
  mpgrade() {
    MP.gradeAb = !MP.gradeAb;
    const bx = $('#mpGradeBox');
    if (bx) bx.innerHTML = MP.gradeAb ? mpGradeBoxHTML() : '';
    renderSessaoBar();
    if (!MP.gradeAb) {
      MP.lastMeta = 0;
      mpCarregaMeta();
    }
  },
  mpmapa() {
    modal(mpMapaModalHTML());
  },
  tkgofusa(b) {
    const x = TKGEN[+b.dataset.i];
    if (!x) return;
    closeModal();
    hbe = novoHB('tok');
    Object.assign(hbe, { nome: x[1], pasta: x[0], img: tkGenDe(x) || '', cor: x[4], tam: x[3] });
    renderHbe();
  },
  async mpmeu() {
    if (!SES) return;
    await mpNovoTok({ dono: SBuser.id, membro: SBuser.id, tam: tamTok(minhaFicha()) });
  },
  aurarm(b) {
    const tk = MP.toks.get(b.dataset.v);
    if (!tk) return;
    const L = [...((tk.dados || {}).auras || [])];
    L.splice(+b.dataset.k, 1);
    mpDadosSalva(tk, { auras: L.length ? L : undefined });
  },
  auraautooff(b) {
    const tk = MP.toks.get(b.dataset.v);
    if (tk) mpDadosSalva(tk, { auraAutoOff: true });
  },
  areatog() {
    try {
      localStorage.areaAuto = areaAuto() ? '0' : '1';
    } catch (e) {}
    renderSessaoBar();
    show({
      label: 'Áreas de magia',
      total: areaAuto() ? '🎯' : '—',
      det: areaAuto() ? 'Ao conjurar uma magia em área, a mesa abre o modo de mirar.' : 'Magias em área não abrem mais o modo de mirar; use os alvos marcados.'
    });
  },
  fxtog() {
    try {
      localStorage.fxOff = fxOn() ? '1' : '0';
      PF.ef = { ...(PF.ef || {}), fx: fxOn() };
      PFsalva();
    } catch (e) {}
    renderSessaoBar();
    if (fxOn()) {
      const t = aoeMeuTok() || [...MP.toks.values()][0];
      if (t) fxPlay({ k: 'burst', x: t.x, y: t.y, r: mpCel() * 1.5, c: 'radian' }, true);
    }
    show({
      label: 'Efeitos animados',
      total: fxOn() ? '✨' : '—',
      det: fxOn() ? 'Ligados neste aparelho.' : 'Desligados neste aparelho (os outros continuam vendo).'
    });
  },
  andabre() {
    if (SES.souMestre) modal(andModal());
  },
  async andnomeok(b) {
    const o = MO.m.get(b.dataset.v),
      n = $('#and-n').value.trim();
    if (o && n) await andGrava({ id: o.id, dados: { ...o.dados, n } });
    modal(andModal());
    renderSessaoBar();
  },
  tvabre() {
    const w = window.open(location.pathname + '#tv', 'forja-tv');
    show({
      label: 'Tela para TV',
      total: '↗',
      det: w
        ? 'Abriu uma janela só com o mapa, como os jogadores veem. Arraste para a TV ou projetor ' + 'e use F11 para tela cheia.'
        : 'O navegador bloqueou a janela. Permita pop-ups para este site e toque de novo.'
    });
  },
  tvsegue() {
    MP.tvS = !MP.tvS;
    if (MP.tvS) tvManda();
    else mpSend('tv', { fit: 1 });
    renderSessaoBar();
  },
  encabrir() {
    if (SES && SES.souMestre) {
      if (!MO.last) moCarrega();
      encAbre();
    }
  },
  natkok() {
    const f = minhaFicha(),
      v = Math.floor(+$('#na-v').value || 0);
    if (!f) return;
    if (v > 0) f.nAtk = Math.min(20, v);
    else delete f.nAtk;
    save(f);
    closeModal();
    iniRender();
  },
  mondesc(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    mpDadosSalva(t, { mu: undefined });
    act.mpmonver({ dataset: { v: t.id } });
    sesAvisoTxt('Usos de ' + mpInfo(t).nome + ' recuperados.');
  },
  lebote(b) {
    act.monatk_(b);
  },
  ctajuda(b) {
    const t = MP.toks.get((CB.ct || {}).t),
      a = MP.toks.get(b.dataset.v);
    closeModal();
    if (t && a) ajudaFaz(t, a);
  },
  mpcenas() {
    if (!SES.souMestre) return;
    if (!MO.last) moCarrega();
    modal(cenasModalHTML());
  },
  mpsaque() {
    if (!SES.souMestre) return;
    if (sesCpr(SES) && typeof act.cpSaque === 'function') return act.cpSaque(); // mesmo botão (Tokens → Saques) nos três sistemas
    if (!MO.last) moCarrega();
    MP.sqItens = [{ n: '', q: 1 }];
    MP.sqF = {};
    modal(saqueModalHTML());
  },
  sqver() {
    sqRecebeModal();
  },
  async imgedsalva(b) {
    const id = +b.dataset.v,
      x = sesImgs.find(y => +y.id === id);
    if (!x) return;
    if (sesImgSemTit) {
      const st = $('#iv-st');
      if (st) st.innerHTML = 'Para editar, o mestre precisa rodar o arquivo <b>supabase_imagens_titulo.sql</b> ' + 'no Supabase e recarregar a página.';
      return;
    }
    const titulo = $('#iv-t').value.trim().slice(0, 120) || null,
      legenda = $('#iv-l').value.trim().slice(0, 300) || null,
      st = $('#iv-st');
    if (st) st.textContent = 'Salvando…';
    const r = await SB.from('sessao_imagens').update({ titulo, legenda }).eq('id', id).select('id');
    if (r && !r.error && Array.isArray(r.data) && !r.data.length) {
      if (st) st.innerHTML = 'O banco não deixou salvar. O mestre precisa rodar o arquivo <b>supabase_imagens_titulo.sql</b> no Supabase.';
      return;
    }
    if (r && r.error) {
      if (st)
        st.textContent = /permission|policy|denied|titulo/i.test(r.error.message || '')
          ? 'Sem permissão para editar. Rode o supabase_imagens_titulo.sql no Supabase.'
          : 'Não foi possível salvar: ' + r.error.message;
      return;
    }
    x.titulo = titulo;
    x.legenda = legenda;
    imgVer(id);
    if ($('#sesImgs')) $('#sesImgs').innerHTML = imgGradeHTML();
  },
  versair() {
    const v = RO_INFO.volta || 'inicio',
      modoAntes = RO_INFO.modoAntes;
    RO = false;
    RO_INFO = {};
    delete fichas[RO_ID];
    document.body.classList.remove('ro');
    cur = null;
    location.hash = v;
    if (modoAntes) poeModo(modoAntes);
  },
  temareset() {
    upd(f => {
      delete f.tema;
    });
  },
  pvb(b) {
    upd(f => {
      f.pv.bonus = (+f.pv.bonus || 0) + +b.dataset.v;
      const c = calc(f);
      if (+b.dataset.v > 0) f.pv.atual = Math.min(c.pv, f.pv.atual + 1);
    });
  },
  spdmg(b) {
    const m = F().magias[+b.dataset.v];
    rollFree(m.nome, m.dano);
  },
  addmag() {
    const n = $('#mg-n').value.trim();
    if (!n) {
      $('#mg-n').focus();
      return;
    }
    const d = $('#mg-d').value.trim();
    if (d) {
      try {
        parse(d);
      } catch (e) {
        $('#mg-d').style.borderColor = 'var(--acc)';
        return;
      }
    }
    upd(f => f.magias.push({ nome: n, nv: +$('#mg-l').value, dano: d, prep: true, cls: defCls(f, calc(f)) }));
  },
  lvlup() {
    upd(f => {
      const old = calc(f).pv;
      if (calc(f).lvl >= maxL(f)) return;
      f.classes[0].n++;
      f.pv.atual += calc(f).pv - old;
    });
  },
  addclasse() {
    upd(f => {
      if (calc(f).lvl >= maxL(f)) return;
      const old = calc(f).pv;
      const k = Object.keys(CL).find(k => !f.classes.some(x => x.c === k));
      f.classes.push({ c: k, n: 1, sub: '' });
      f.pv.atual += calc(f).pv - old;
    });
  },
  copiar(b) {
    const t = $('#exp').value;
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(t))
      .then(() => (b.textContent = 'Copiado ✓'))
      .catch(() => {
        $('#exp').select();
        b.textContent = 'Selecionado — use Ctrl+C';
      });
  },
  doimport() {
    try {
      const o = JSON.parse($('#imp').value);
      if (o && o.sis === 'cpr' && o.cp) {
        delete o.dono;
        delete o.semConta;
        delete o.compartilhada;
        const f = norm({ ...o, id: uid(), deleted: false });
        closeModal();
        save(f);
        openFicha(f.id);
        return;
      }
      if (!o || !Array.isArray(o.classes) || !o.attr || !o.classes.every(c => CL[c.c])) throw 0;
      delete o.dono;
      delete o.semConta;
      delete o.compartilhada;
      const f = Object.assign(
        {
          especie: 'humano',
          bg: 'soldado',
          saves: {},
          skills: {},
          armadura: 'nenhuma',
          pv: { atual: 1, temp: 0, bonus: 0 },
          hd: {},
          morte: { s: 0, f: 0 },
          armas: [],
          slots: {},
          magias: [],
          moedas: { pc: 0, pp: 0, po: 0 },
          talentos: '',
          equip: '',
          notas: '',
          nome: 'Importado',
          jogador: '',
          alinhamento: ''
        },
        o,
        { id: uid(), deleted: false }
      );
      if (!SPT(f)[f.especie]) f.especie = 'humano';
      if (!BGT(f)[f.bg] && f.bg !== 'custom') f.bg = 'soldado';
      if (!ARM[f.armadura]) f.armadura = 'nenhuma';
      norm(f);
      closeModal();
      save(f);
      openFicha(f.id);
    } catch (e) {
      $('#imperr').textContent = 'Não consegui ler essa ficha. Confira se o texto foi copiado inteiro.';
    }
  },
  doapagar() {
    const f = F();
    closeModal();
    f.deleted = true;
    save(f);
    cur = null;
    go('inicio');
    desfaz('“' + esc(f.nome || 'Ficha') + '” apagada.', () => {
      f.deleted = false;
      save(f);
      if (view === 'inicio') renderHome();
    });
  },
  veratualiza(b) {
    b.disabled = true;
    b.textContent = 'Salvando…';
    const ids = Object.keys(fichas).filter(id => tmr[id]);
    setTimeout(() => location.reload(), ids.length && Date.now() - lastEdit < 5000 ? 2600 : 300);
  },
  novtenta() {
    renderNov();
  },
  verdepois() {
    VER.adia = Date.now() + 30 * 60000;
    const b = $('#verBar');
    if (b) b.classList.remove('on');
  },
  undo() {
    const fn = undoFn;
    undoFn = null;
    clearTimeout(undoT);
    const el = $('#undoBar');
    if (el) el.classList.remove('on');
    if (fn) fn();
  },
  undofecha() {
    undoFn = null;
    clearTimeout(undoT);
    const el = $('#undoBar');
    if (el) el.classList.remove('on');
  },
  fcmenu(b, e) {
    if (e) e.stopPropagation();
    const f = fichas[b.dataset.id];
    if (!f) return;
    modal(
      `<h3>${esc(f.nome || 'Sem nome')}</h3><p class="mute" style="margin:0 0 10px;font-size:14px">${esc(ehCpr(f) ? cpLinha(f) : classLine(f))}</p>` +
        `<div class="grid" style="gap:8px"><button class="btn" data-a="abrir" data-id="${esc(f.id)}" style="justify-content:flex-start">📖 Abrir ficha</button>` +
        `<button class="btn" data-a="fcdup" data-id="${esc(f.id)}" style="justify-content:flex-start">⧉ Duplicar</button>` +
        `<button class="btn" data-a="fccomp" data-id="${esc(f.id)}" style="justify-content:flex-start">🔗 Compartilhar por link</button>` +
        (`<button class="btn" data-a="fcexp" data-id="${esc(f.id)}" style="justify-content:flex-start">⇪ Exportar</button>${ehCpr(f) ? '' : `<button class="btn" data-a="fctok" data-id="${esc(f.id)}" style="justify-content:flex-start">✨ Editar token</button>`}<button` +
          ` class="btn ghost" data-a="fcdel" data-id="${esc(f.id)}" style="justify-content:flex-start;color:var(--acc)">🗑 Apagar</button>`) +
        `</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="fechamodal">Fechar</button>` +
        `</div>`
    );
  },
  // compartilhar por link pelo menu ⋯ da ficha: o mesmo cartão da aba Personagem do D&D, para os três sistemas
  fccomp(b) {
    const f = fichas[b.dataset.id];
    if (!f) return;
    cur = f.id;
    modal(
      compHTML(f).replace('data-a="compart"', 'data-a="fccompliga"') +
        `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  fccompliga(b) {
    // sem upd(): ele redesenha a ficha mesmo fora dela (e a do Cyberpunk troca o tema da tela inicial)
    const f = fichas[cur];
    if (!f) return;
    f.compartilhada = !!b.checked;
    if (f.compartilhada) f.donoNick = nickDe(SBuser) || (SBuser && SBuser.email ? SBuser.email.split('@')[0] : '');
    save(f);
    if (view === 'ficha') renderFicha();
    setTimeout(() => act.fccomp({ dataset: { id: cur } }), 50); // redesenha para mostrar (ou tirar) o link
  },
  fcdup(b) {
    const f = fichas[b.dataset.id];
    if (!f) return;
    const n = clone(f);
    n.id = uid();
    n.nome = (f.nome || 'Ficha') + ' (cópia)';
    delete n.updatedAt;
    // a cópia nasce fechada: compartilhar por link é escolha de cada ficha
    delete n.compartilhada;
    delete n.donoNick;
    save(n);
    closeModal();
    if (view === 'inicio') renderHome();
    show({ label: 'Ficha duplicada', total: '⧉', det: esc(n.nome) });
  },
  fcexp(b) {
    cur = b.dataset.id;
    closeModal();
    act.exportar();
  },
  fctok(b) {
    closeModal();
    ofTipo = 'tok';
    if (location.hash !== '#oficina') location.hash = '#oficina';
    setTimeout(() => modal(ftokEdHTML(b.dataset.id)), 150);
  },
  fcdel(b) {
    const f = fichas[b.dataset.id];
    if (!f) return;
    closeModal();
    f.deleted = true;
    save(f);
    if (cur === f.id) cur = null;
    if (view === 'inicio') renderHome();
    desfaz('“' + esc(f.nome || 'Ficha') + '” apagada.', () => {
      f.deleted = false;
      save(f);
      if (view === 'inicio') renderHome();
    });
  }
});
let undoT = null,
  undoFn = null;
let HZR = null;
function desfaz(msg, fn, ms, bt) {
  if (bt === 'Refazer' && SES) {
    const f0 = fn;
    HZR = {
      t: Date.now(),
      sid: SES.id,
      tx: String(msg)
        .replace(/<[^>]*>/g, '')
        .replace(/^.*?Desfeito: /, '')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&'),
      fn: () => {
        HZR = null;
        f0();
      }
    };
    fn = HZR.fn;
    if (typeof hzPinta === 'function') hzPinta();
  }
  let el = $('#undoBar');
  if (!el) {
    el = document.createElement('div');
    el.id = 'undoBar';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  undoFn = fn;
  el.innerHTML = `<span>${msg}</span>${bt === '' ? '' : `<button data-a="undo">${bt || 'Desfazer'}</button>`}<button class="ux" data-a="undofecha" aria-label="Fechar">×</button>`;
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(undoT);
  undoT = setTimeout(() => {
    el.classList.remove('on');
    undoFn = null;
  }, ms || 8000);
}
function toast2(msg) {
  show({ label: 'Descanso', total: '✓', det: esc(msg) });
}
