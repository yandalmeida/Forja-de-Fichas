/* ================= AÇÕES ================= */
Object.assign(act, {
  cancelar() {
    rascunho = null;
    vaiPara('inicio');
  },
  exemplo,
  wnext() {
    rascunho.step++;
    desenhaAssistente();
    scrollTo(0, 0);
  },
  wprev() {
    rascunho.step--;
    desenhaAssistente();
    scrollTo(0, 0);
  },
  wpackall(b) {
    rascunho.packs = packTodos(b.dataset.v, rascunho.sis);
    rascunho.sk = '';
    desenhaAssistente();
  },
  fpackall(b) {
    mudaFicha(f => {
      f.packs = packTodos(b.dataset.v, f.sis);
    });
  },
  wpack(b) {
    const p = b.dataset.v,
      i = rascunho.packs.indexOf(p);
    i < 0 ? rascunho.packs.push(p) : rascunho.packs.splice(i, 1);
    rascunho.sk = '';
    desenhaAssistente();
    if (faltaSw5e(rascunho)) carregaSw5e().then(desenhaAssistente, avisaSemSw5e); // pacote opcional do SW5e que ainda não baixou
  },
  fpack(b) {
    mudaFicha(f => {
      const p = b.dataset.v,
        i = f.packs.indexOf(p);
      i < 0 ? f.packs.push(p) : f.packs.splice(i, 1);
    });
    if (faltaSw5e(fichaAberta())) carregaSw5e().then(desenhaFicha, avisaSemSw5e);
  },
  fotorm() {
    fotoEnquadrada = null;
    mudaFicha(f => {
      delete f.foto;
      delete f.fotoPos;
    });
  },
  fotoaj() {
    const f = fichaAberta();
    fotoEnquadrada = f && fotoEnquadrada !== f.id ? f.id : null;
    desenhaFicha();
  },
  fotoajc() {
    mudaFicha(f => {
      delete f.fotoPos;
    });
  },
  wferc(b) {
    const L = (rascunho.ferC = rascunho.ferC || []),
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    desenhaAssistente();
  },
  wferb(b) {
    const L = (rascunho.ferB = rascunho.ferB || []),
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    desenhaAssistente();
  },
  wgp(b) {
    const i = +b.dataset.i,
      k = b.dataset.v,
      L = (rascunho.gp[i] = rascunho.gp[i] || []),
      j = L.indexOf(k);
    j < 0 ? L.push(k) : L.splice(j, 1);
    desenhaAssistente();
  },
  pgp(b) {
    const i = +b.dataset.i,
      k = b.dataset.v,
      L = (escolhaDePericias.sel[i] = escolhaDePericias.sel[i] || []),
      j = L.indexOf(k);
    j < 0 ? L.push(k) : L.splice(j, 1);
    desenhaPericiasNovas();
  },
  criar,
  idisalva() {
    const n = $('#idi-n').value.trim();
    if (!n) return;
    fechaJanela();
    mudaFicha(f => {
      if (!f.idiomas.includes(n)) f.idiomas.push(n);
    });
  },
  atrreset() {
    mudaFicha(f => {
      delete f.skA;
      delete f.skX;
      delete f.ferA;
      delete f.iniA;
      (f.armas || []).forEach(x => (x.attr = 'auto'));
    });
    fechaJanela();
  },
  dxsalva() {
    const nome = $('#dx-n').value.trim(),
      expressao = $('#dx-e').value.trim().replace(/\s+/g, ''),
      valor = $('#dx-s').value,
      q = $('#dx-q').value.trim();
    try {
      if (!nome || !/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i.test(expressao)) throw 0;
      leExpressao(expressao);
    } catch (_) {
      mostraRolagem({ label: 'Dano extra', total: '—', det: 'Preencha o nome e um dano válido, como 1d6 ou 2d8+2.' });
      return;
    }
    fechaJanela();
    mudaFicha(f => {
      f.dmgCustom = [...(f.dmgCustom || []), { id: 'cx' + Date.now().toString(36), n: nome, e: expressao.replace(/^\+/, ''), so: valor, q }];
    });
  },
  addarma() {
    const valor = $('#addw').value;
    if (valor === 'custom') {
      act.eqnova();
      return;
    }
    const x = ARMAS_DND[+valor];
    mudaFicha(f => f.armas.push({ nome: x[0], dado: danoBaseDaArma(x, f.sis), tipo: x[2], flag: x[3], prof: true, bonus: 0, attr: 'auto' }));
  },
  eqnova() {
    abreEditorDeItem(itemNoEditor || equipamentoArma(null, 'add'));
  },
  fevolta(botao) {
    mudaFicha(f => {
      const e = (f.fe || {})[botao.dataset.v];
      if (!e) return;
      delete e.off;
      if (!Object.keys(e).length) delete f.fe[botao.dataset.v];
    });
  },
  fevoltaad(b) {
    mudaFicha(f => {
      f.feats.push(...(f.feRem || []).splice(+b.dataset.v, 1));
      f.feats.sort((a, b) => (+a.nv || 0) - (+b.nv || 0));
    });
  },
  resvolta(botao) {
    mudaFicha(f => {
      const e = (f.rsx || {})[botao.dataset.v];
      if (!e) return;
      delete e.off;
      if (!Object.keys(e).length) delete f.rsx[botao.dataset.v];
    });
  },
  hbedit(b) {
    criacaoAberta = clone(CRIACOES[b.dataset.id]);
    if (criacaoAberta.tipo === 'esp') criacaoAberta = { ...criacaoNova('esp'), ...criacaoAberta, id: criacaoAberta.id };
    if (criacaoAberta.tipo === 'sub') {
      criacaoAberta.feats = criacaoAberta.feats || [];
      criacaoAberta.rs = criacaoAberta.rs || [];
    }
    if (criacaoAberta.tipo === 'tal') criacaoAberta.a = criacaoAberta.a || [];
    if (criacaoAberta.tipo === 'mag') criacaoAberta.cl = criacaoAberta.cl || [];
    if (criacaoAberta.tipo === 'bg') {
      criacaoAberta.a = criacaoAberta.a || [];
      criacaoAberta.sk = criacaoAberta.sk || [];
    }
    if (criacaoAberta.tipo === 'mon') criacaoAberta = { ...monstroVazio(), ...criacaoAberta, at: { ...monstroVazio().at, ...(criacaoAberta.at || {}) } };
    desenhaEditorDeCriacao();
  },
  monver(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    const m = { ...monstroVazio(), ...criacao, at: { ...monstroVazio().at, ...(criacao.at || {}) } };
    abreJanela(
      `${fichaDoMonstroHTML(m)}` +
        `<div class="row" style="justify-content:space-between;margin-top:14px;gap:8px"><span class="row" style="gap:8px">` +
        `<button class="btn" data-a="hbedit" data-id="${esc(criacao.id)}">Editar</button>` +
        `<button class="btn ghost" data-a="mondup" data-id="${esc(criacao.id)}">Duplicar</button>` +
        `<button class="btn ghost" data-a="chefebase" data-id="${esc(criacao.id)}">👑 Virar chefe</button></span>` +
        `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  },
  mondup(b) {
    const h = clone(CRIACOES[b.dataset.id]);
    h.id = uid();
    h.nome = (h.nome || 'Monstro') + ' (cópia)';
    h.updatedAt = Date.now();
    CRIACOES[h.id] = h;
    gravaCriacoes();
    enviaCriacao(h.id);
    fechaJanela();
    desenhaOficina();
  },
  monsv_(botao) {
    const h0 = CRIACOES[botao.dataset.id] || monstrosMostrados[botao.dataset.id];
    if (!h0) return;
    const monstro = { ...monstroVazio(), ...h0, at: { ...monstroVazio().at, ...(h0.at || {}) } },
      acao = monstro[botao.dataset.g][+botao.dataset.i],
      dn = danoDoMonstro(monstro, acao);
    const volta = tokenDoMonstro(monstro.id) ? COMBATE.volta : null;
    // dano no começo de cada turno de quem falha (e, em contOk, também de quem passa)
    const ferida = efeitoContinuo(acao, (tokenDoMonstro(monstro.id) || {}).id, acao.sv, acao.cd);
    const continuo = ferida
      ? { cond: condicoesDoContinuo(acao), ef: ferida, ...(acao.contOk ? { efOk: ferida } : {}) }
      : SESSAO
        ? condicoesNaSalvaguarda(acao, (tokenDoMonstro(monstro.id) || {}).id) // mod/mesa/161
        : {};
    const ar = areaMarcaSozinha() ? areaDaAcao(acao) : null; // mod/mesa/161
    if (
      ar &&
      SESSAO &&
      $('#mapa') &&
      comecaArea({
        ...ar,
        nome: monstro.nome + ' · ' + acao.n,
        sv: acao.sv,
        cd: acao.cd,
        dano: dn ? { expr: dn, tipo: acao.td || '', metade: /Metade do dano/i.test(acao.t || '') } : null,
        tok: String(monstro.id || '').startsWith('tk_') ? String(monstro.id).slice(3) : null,
        ...continuo,
        inst: true,
        soInimigos: acao.quem === 'inimigos',
        estorna: () => devolveUsoDoMonstro(volta)
      })
    )
      return;
    if (!(typeof SESSAO !== 'undefined' && SESSAO && MAPA && MAPA.alvos)) {
      mostraRolagem({
        label: acao.n,
        total: 'CD ' + acao.cd,
        det: 'Salvaguarda de ' + NOME_DO_ATRIBUTO[acao.sv] + '. Na mesa, marque os alvos no mapa para pedir a rolagem.'
      });
      return;
    }
    pedeSalvaguarda({
      src: (tokenDoMonstro(monstro.id) || {}).id,
      at: acao.sv,
      cd: acao.cd,
      nome: monstro.nome + ' · ' + acao.n,
      ...continuo,
      dano: dn ? { expr: dn, tipo: acao.td || '', metade: /Metade do dano/i.test(acao.t || '') } : null
    }).then(ok => {
      if (ok) {
        fechaJanela();
        mostraRolagem({
          label: acao.n,
          total: '🛡',
          det: 'Salvaguarda de ' + NOME_DO_ATRIBUTO[acao.sv] + ' CD ' + acao.cd + ' pedida a ' + MAPA.alvos.size + ' alvo(s).'
        });
      }
    });
  },
  monatk_(botao) {
    const criacao = CRIACOES[botao.dataset.id] || monstrosMostrados[botao.dataset.id];
    if (!criacao) return;
    MAPA.atkTok = String(criacao.id || '').startsWith('tk_') ? String(criacao.id).slice(3) : null;
    setTimeout(() => {
      MAPA.atkTok = null;
    }, 0);
    const h = { ...monstroVazio(), ...criacao, at: { ...monstroVazio().at, ...(criacao.at || {}) } },
      x = h[botao.dataset.g][+botao.dataset.i],
      dn = danoDoMonstro(h, x),
      tk_ = MAPA.atkTok && MAPA.toks.get(MAPA.atkTok);
    if (tk_ || !h.nome) h.nome = tk_ ? infoDoToken(tk_).nome : 'Criatura';
    rolaD20(h.nome + ' · ' + x.n, ataqueDoMonstro(h, x), {
      ataque: true,
      alc: alcanceDoMonstro(x),
      eco: 'nada',
      tipo: x.td || '',
      crit: 20,
      ...continuoDoAtaque(x, MAPA.atkTok), // 50-oficina/085
      ...(SESSAO ? condicoesNoAtaque(x, MAPA.atkTok) : {}), // mod/mesa/161
      after: dn ? { label: 'Dano · ' + x.n + (x.td ? ' (' + x.td + ')' : ''), expr: dn, partes: monstroPartes(h, x) } : null
    });
  },
  conta() {
    contaModal();
  },
  tfegenp(b) {
    const x = TOKENS_GENERICOS[+b.dataset.g];
    if (x) {
      transformacaoEditada.img = imagemGenerica(x);
      if (!transformacaoEditada.tam && x[3] !== 1) transformacaoEditada.tam = String(x[3]);
    }
    desenhaEditorDeTransformacao();
  },
  tfevolta() {
    desenhaEditorDeTransformacao();
  },
  fonteOk(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const c = calcula(ficha),
      R_ = recursosDaFicha(ficha, c).find(x => x.id === 'pontos'),
      nivel = +botao.dataset.v,
      usados = +(ficha.res || {}).pontos || 0,
      CUSTO_DO_CIRCULO = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 };
    fechaJanela();
    if (botao.dataset.k === 'cria') {
      if (R_.max - usados < CUSTO_DO_CIRCULO[nivel]) return;
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.pontos = usados + CUSTO_DO_CIRCULO[nivel];
        g.slots[nivel] = (+g.slots[nivel] || 0) - 1;
      });
      mostraRolagem({
        label: '✨ Fonte de Magia',
        total: nivel + 'º',
        det: 'Criou um espaço de ' + nivel + 'º círculo (−' + CUSTO_DO_CIRCULO[nivel] + ' pontos).',
        mudo: true
      });
      return;
    }
    const ganha = Math.min(nivel, usados);
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.pontos = usados - ganha;
      g.slots[nivel] = (+g.slots[nivel] || 0) + 1;
    });
    mostraRolagem({
      label: '✨ Fonte de Magia',
      total: '+' + ganha,
      det: 'Gastou um espaço de ' + nivel + 'º círculo e recuperou ' + ganha + ' ponto' + (ganha === 1 ? '' : 's') + '.',
      mudo: true
    });
  },
  async centelhaV(b) {
    const ficha = fichaAberta();
    if (!ficha) return;
    fechaJanela();
    const contas = calcula(ficha),
      canal = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_c'),
      escolha = b.dataset.v,
      cd = 8 + contas.pb + contas.m.sab,
      token = SESSAO ? tokenDaFichaAberta() : null;
    let al = SESSAO ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean) : [];
    if (al.length > 1) {
      avisaNaMesa('A Centelha Divina vai em uma criatura só.');
      return;
    }
    const alvo = al[0];
    if (alvo && token && alvo.id !== token.id && quadradosEntre(token, alvo) * (+gradeDoMapa().m || 1.5) > 9) {
      avisaNaMesa(infoDoToken(alvo).nome + ' está a mais de 9 m.');
      return;
    }
    if (escolha !== 'cura' && !alvo) {
      if (SESSAO) {
        avisaNaMesa('Marque quem vai sofrer o dano.');
        return;
      }
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_c = (+g.res.canal_c || 0) + 1;
    });
    if (token && idDoTurnoAtual(token)) gastaAcao('ac', token);
    if (escolha === 'cura') {
      const r = rolaExpressao(canal.roll),
        v = Math.max(0, r.total);
      if (SESSAO && (alvo || token)) danoAplica((alvo || token).id, v, '', ficha.nome, true);
      else
        mudaFicha(g => {
          g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + v);
        });
      mostraRolagem({
        label: '✨ Centelha Divina',
        total: '+' + v,
        det: esc((alvo ? infoDoToken(alvo).nome : ficha.nome) + ' recupera ' + v + ' PV (' + canal.roll + ').'),
        mudo: true
      });
      return;
    }
    if (!SESSAO) {
      const r = rolaExpressao(canal.roll);
      mostraRolagem({
        label: '✨ Centelha Divina · ' + escolha,
        total: r.total,
        det: esc('Dano ' + escolha + '; CON CD ' + cd + ' reduz à metade.'),
        mudo: true
      });
      return;
    }
    pedeSalvaguarda({
      alvos: [alvo.id],
      at: 'con',
      cd,
      nome: 'Centelha Divina',
      dano: { expr: canal.roll, tipo: escolha, metade: true },
      src: token && token.id
    });
  },
  recuperaOk(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const c = calcula(ficha),
      recurso = recursosDaFicha(ficha, c).find(x => x.id === botao.dataset.r),
      Q = recurso && recargaDe(ficha, recurso);
    if (!Q) return;
    const lista = [...document.querySelectorAll('[data-recl]')]
        .map(x => [+x.dataset.recl, Math.max(0, Math.min(+x.max, Math.floor(+x.value || 0)))])
        .filter(([, q]) => q > 0),
      tot = lista.reduce((a, [lv, q]) => a + lv * q, 0);
    if (!tot) {
      $('#rec-err').textContent = 'Escolha ao menos um espaço.';
      return;
    }
    if (tot > Q.orc) {
      $('#rec-err').textContent = 'Passou do limite: ' + tot + ' de ' + Q.orc + ' em círculos.';
      return;
    }
    fechaJanela();
    mudaFicha(g => {
      lista.forEach(([lv, q]) => {
        g.slots[lv] = Math.max(0, (+g.slots[lv] || 0) - q);
      });
      g.res = g.res || {};
      g.res[recurso.id] = (+g.res[recurso.id] || 0) + 1;
    });
    mostraRolagem({
      label: '✨ ' + recurso.n,
      total: '+' + lista.reduce((a, [, q]) => a + q, 0),
      det: esc('Recuperou ' + lista.map(([lv, q]) => q + '× ' + lv + 'º').join(', ') + '.'),
      mudo: true
    });
  },
  ofpnovaok(botao) {
    const n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    const p = (botao.dataset.v ? botao.dataset.v + '/' : '') + n;
    fechaJanela();
    mudaPastasDoPerfil(tipoNaOficina, L => (L.includes(p) ? L : [...L, p]));
    PASTAS_FECHADAS.delete(tipoNaOficina + '|' + (botao.dataset.v || ''));
    desenhaOficina();
  },
  ofprenok(b) {
    const p = b.dataset.v,
      n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    const q = p.split('/').slice(0, -1).concat(n).join('/'),
      tr = x => (x === p ? q : x.startsWith(p + '/') ? q + x.slice(p.length) : x);
    fechaJanela();
    if (q === p) return;
    mudaPastasDoPerfil(tipoNaOficina, L => [...new Set(L.map(tr))]);
    Object.values(CRIACOES).forEach(h => {
      if (h && !h.deleted && h.tipo === tipoNaOficina && h.pasta && tr(h.pasta) !== h.pasta) moverParaPasta(h.id, tr(h.pasta));
    });
    desenhaOficina();
  },
  ofpdelok(b) {
    const p = b.dataset.v,
      pai = p.split('/').slice(0, -1).join('/');
    fechaJanela();
    mudaPastasDoPerfil(tipoNaOficina, L => L.filter(x => x !== p && !x.startsWith(p + '/')));
    Object.values(CRIACOES).forEach(h => {
      if (h && !h.deleted && h.tipo === tipoNaOficina && h.pasta && (h.pasta === p || h.pasta.startsWith(p + '/'))) moverParaPasta(h.id, pai);
    });
    desenhaOficina();
  },
  ofmoverok(b) {
    fechaJanela();
    moverParaPasta(b.dataset.id, b.dataset.v || '');
    desenhaOficina();
  },
  ofmovernovo(botao) {
    const n = nomeDePasta(($('#ofp-n') || {}).value);
    if (!n) return;
    fechaJanela();
    mudaPastasDoPerfil(tipoNaOficina, L => (L.includes(n) ? L : [...L, n]));
    moverParaPasta(botao.dataset.id, n);
    desenhaOficina();
  },
  maosCura(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'maos'),
      left = R_ ? R_.max - (+(ficha.res || {}).maos || 0) : 0,
      cs = [...document.querySelectorAll('[data-maosc]:checked')].map(x => x.dataset.maosc),
      valor = Math.max(0, Math.min(left - 5 * cs.length, Math.round(+($('#maos-v') || {}).value || 0)));
    if (5 * cs.length > left) {
      avisaNaMesa('A reserva não basta para tirar ' + cs.length + ' condição(ões).');
      return;
    }
    if (!valor && !cs.length) return;
    fechaJanela();
    const tid = botao.dataset.v,
      gasto = valor + 5 * cs.length;
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.maos = (+g.res.maos || 0) + gasto;
      if (!tid && valor) g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + valor);
    });
    if (tid && SESSAO && valor) danoAplica(tid, valor, '', ficha.nome, true);
    if (cs.length && SESSAO) {
      const t = tid ? MAPA.toks.get(tid) : tokenDaFichaAberta();
      if (t) {
        const d = t.dados || {},
          cc = (d.cond || []).filter(k => !cs.includes(k));
        if (podeMexerNoToken(t))
          salvaDadosDoToken(t, { cond: cc, efs: efeitosDoToken(t).map(e => ({ ...e, cond: (e.cond || []).filter(z => !cs.includes(z)) })) });
        else
          publicaNaMesa({ label: 'Cura pelas Mãos · ' + ficha.nome, total: '✋', det: 'Mestre: tirar ' + cs.join(', ') + ' de ' + infoDoToken(t).nome + '.' });
      }
    }
    const nmA = tid && MAPA.toks.get(tid) ? infoDoToken(MAPA.toks.get(tid)).nome : ficha.nome;
    if (SESSAO)
      publicaNaMesa({
        label: 'Cura pelas Mãos · ' + ficha.nome + ' → ' + nmA,
        total: valor,
        det: 'Gastou ' + valor + ' da reserva (restam ' + (left - gasto) + ').'
      });
    mostraRolagem({
      label: '✋ Cura pelas Mãos',
      total: '+' + valor,
      det: esc(
        nmA +
          (valor ? ' recupera ' + valor + ' PV' : '') +
          (cs.length ? (valor ? ' e ' : ' ') + 'perde ' + cs.join(', ') : '') +
          '. Restam ' +
          (left - gasto) +
          ' na reserva.'
      ),
      mudo: true
    });
  },
  mwok(b) {
    const k = b.dataset.k,
      doCatalogo = TALENTOS_E_ITENS.I[k],
      arma = ARMAS_DND[+$('#mw-b').value];
    fechaJanela();
    mudaFicha(ficha => {
      const nome = doCatalogo.arma ? `${arma[0]} +${doCatalogo.arma}` : `${doCatalogo.n} (${arma[0]})`;
      if (doCatalogo.dano || doCatalogo.cargas || doCatalogo.cd) {
        adicionaItem(ficha, k);
        ficha.itens[ficha.itens.length - 1].n = nome;
      }
      ficha.armas.push({
        base: arma[0],
        props: propriedadesDaArma(arma[0]),
        nome: nome,
        dado: arma[1],
        tipo: arma[2],
        flag: arma[3],
        prof: true,
        bonus: +doCatalogo.arma || 0,
        bdano: +doCatalogo.arma || 0,
        attr: 'auto',
        kg: PESO_DA_ARMA[arma[0]] || 0,
        ativa: true,
        fx: doCatalogo.fx || null,
        sintReq: !!doCatalogo.sint,
        sint: false,
        obs: doCatalogo.arma ? '' : String(doCatalogo.r || '')
      });
    });
    mostraRolagem({ label: 'Arma mágica', total: '✓', det: 'Adicionada ao inventário como arma ativa (aparece em Combate).' });
  },
  maok(b) {
    const k = b.dataset.k,
      doCatalogo = TALENTOS_E_ITENS.I[k],
      valor = $('#ma-b').value;
    fechaJanela();
    mudaFicha(ficha => {
      atualizaDefesas(ficha);
      const id = uid(),
        N = +doCatalogo.fx.ca || 0;
      ficha.defesa.push({
        id,
        t: 'armadura',
        k: valor,
        n: ARMADURAS[valor][0] + ' +' + N,
        bonus: N,
        kg: PESO_DA_ARMADURA[valor] || 0,
        sintReq: !!doCatalogo.sint,
        sint: false
      });
      ficha.defArm = id;
      sincronizaDefesa(ficha);
    });
  },
  ipuse(b) {
    usaPoder(b.dataset.v);
  },
  lermais(b, e) {
    if (e) e.stopPropagation();
    const el = b.previousElementSibling;
    if (!el) return;
    const k = el.dataset.ck;
    resumosAbertos.has(k) ? resumosAbertos.delete(k) : resumosAbertos.add(k);
    ajustaResumos();
  },
  mptp() {
    if (!SESSAO.souMestre) return;
    const on = !MAPA.tpAb;
    fechaFerramentas('tpAb');
    MAPA.tpAb = on;
    MAPA.tpA = null;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? passagemCaixaHTML() : '';
    if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    desenhaPassagens();
    desenhaBarraDaMesa();
  },
  async rgcria(botao) {
    const { n, fi } = COMBATE.rgN || {};
    if (!n) return;
    const tema = modoDoSite() === 'cpr' ? { sis: 'cpr' } : modoDoSite() === 'sw5e' ? { rg: leRegrasDaTela(), sis: 'sw5e' } : { rg: leRegrasDaTela() };
    botao.disabled = true;
    let id = '',
      err = null;
    for (let k = 0; k < 4; k++) {
      id = mesaCodigo();
      const r = await SUPABASE.from('sessoes').insert({ id, nome: n, mestre: usuarioLogado.id, tema });
      err = r && r.error;
      if (!err) break;
      if (!/duplicate|unique/i.test(err.message || '')) break;
    }
    fechaJanela();
    if (err) {
      mensagemDaSessao = 'Não foi possível criar a sessão. Confira se o SQL de sessões foi rodado no Supabase. Detalhe: ' + (err.message || err);
      desenhaMesa();
      return;
    }
    const j = await SUPABASE.rpc('entrar_sessao', { p_sessao: id, p_nick: meuApelido(), p_ficha: fi });
    if (j.error) {
      mensagemDaSessao = 'Detalhe: ' + j.error.message;
      desenhaMesa();
      return;
    }
    minhasMesas = null;
    relogioDaLista = 0;
    await abreMesa(id);
    location.hash = 'sessao';
    desenhaMesa();
  },
  tkartem() {
    const token = MAPA.toks.get(COMBATE.tka),
      m = token && (token.dados || {}).mon,
      u = m && arteDoMonstro(m);
    if (u) trocaImagemDoToken(token, u);
    fechaJanela();
  },
  tkarteg(b) {
    const t = MAPA.toks.get(COMBATE.tka),
      u = imagemGenerica(TOKENS_GENERICOS[+b.dataset.i]);
    if (t && u) trocaImagemDoToken(t, u);
    fechaJanela();
  },
  async rgsalva(b) {
    const rg = leRegrasDaTela(),
      a = regrasDaMesa();
    b.disabled = true;
    if (await gravaRegras({ rg, ...(!a || a.nv !== rg.nv ? { nvl: undefined } : {}) })) fechaJanela();
    else b.disabled = false;
  },
  async rgxpok(botao) {
    const v = Math.trunc(+$('#rgx-v').value || 0),
      lista = [...document.querySelectorAll('[data-rgx]')].filter(x => x.checked).map(x => x.dataset.rgx);
    if (!v || !lista.length) {
      $('#rgx-v').focus();
      return;
    }
    const q = $('#rgx-d').checked ? Math.trunc(v / lista.length) : v;
    if (!q) return;
    const xp = { ...((SESSAO.tema || {}).xp || {}) };
    lista.forEach(u => (xp[u] = Math.max(0, xpDe(u) + q)));
    botao.disabled = true;
    if (await gravaRegras({ xp })) {
      fechaJanela();
      publicaNaMesa({
        label: '⭐ Experiência',
        total: (q > 0 ? '+' : '') + comMilhar(q) + ' XP',
        det:
          lista.length > 1
            ? 'Para cada um de ' + lista.length + ' personagens.'
            : 'Para ' + ((membrosDaMesa.find(m => m.user_id === lista[0]) || {}).nick || 'um jogador') + '.'
      });
    } else botao.disabled = false;
  },
  mpregua() {
    MAPA.regua = !MAPA.regua;
    MAPA.rg = null;
    mandaParaMesa('rg', { u: usuarioLogado.id, a: null });
    if (MAPA.regua) fechaFerramentas('regua');
    const elemento = $('[data-a=mpregua]');
    if (elemento) {
      elemento.classList.toggle('pri', MAPA.regua);
      elemento.setAttribute('aria-pressed', MAPA.regua);
    }
    const mp = $('#mapa');
    if (mp) mp.classList.toggle('regua', MAPA.regua);
    desenhaMapa();
  },
  mpgrade() {
    MAPA.gradeAb = !MAPA.gradeAb;
    const bx = $('#mpGradeBox');
    if (bx) bx.innerHTML = MAPA.gradeAb ? mapaGradeCaixaHTML() : '';
    desenhaBarraDaMesa();
    if (!MAPA.gradeAb) {
      MAPA.lastMeta = 0;
      carregaMeta();
    }
  },
  mpmapa() {
    abreJanela(janelaDoMapaHTML());
  },
  tkgofusa(b) {
    const x = TOKENS_GENERICOS[+b.dataset.i];
    if (!x) return;
    fechaJanela();
    criacaoAberta = criacaoNova('tok');
    Object.assign(criacaoAberta, { nome: x[1], pasta: x[0], img: imagemGenerica(x) || '', cor: x[4], tam: x[3] });
    desenhaEditorDeCriacao();
  },
  async mpmeu() {
    if (!SESSAO) return;
    // um personagem, um token: se o dele já está no mapa, só mostra onde
    if (meuTokenNaCena()) {
      act.mpirmeu();
      return;
    }
    if ([...(MAPA.foraDeCena || new Map()).values()].some(token => token.membro === usuarioLogado.id)) {
      avisaNaMesa('O mestre deixou o seu personagem fora desta cena. Quando ele trouxer de volta, o token aparece aqui.');
      return;
    }
    await novoToken({ dono: usuarioLogado.id, membro: usuarioLogado.id, tam: tamanhoDoToken(minhaFicha()) });
  },
  aurarm(botao) {
    const token = MAPA.toks.get(botao.dataset.v);
    if (!token) return;
    const L = [...((token.dados || {}).auras || [])];
    L.splice(+botao.dataset.k, 1);
    salvaDadosDoToken(token, { auras: L.length ? L : undefined });
  },
  auraautooff(b) {
    const tk = MAPA.toks.get(b.dataset.v);
    if (tk) salvaDadosDoToken(tk, { auraAutoOff: true });
  },
  areatog() {
    try {
      localStorage.areaAuto = areaMarcaSozinha() ? '0' : '1';
    } catch (e) {}
    desenhaBarraDaMesa();
    mostraRolagem({
      label: 'Áreas de magia',
      total: areaMarcaSozinha() ? '🎯' : '—',
      det: areaMarcaSozinha()
        ? 'Ao conjurar uma magia em área, a mesa abre o modo de mirar.'
        : 'Magias em área não abrem mais o modo de mirar; use os alvos marcados.'
    });
  },
  fxtog() {
    try {
      localStorage.fxOff = efeitosVisuaisLigados() ? '1' : '0';
      PERFIL.ef = { ...(PERFIL.ef || {}), fx: efeitosVisuaisLigados() };
      guardaPerfil();
    } catch (e) {}
    desenhaBarraDaMesa();
    if (efeitosVisuaisLigados()) {
      const t = meuTokenNaCena() || [...MAPA.toks.values()][0];
      if (t) mostraEfeitoVisual({ k: 'burst', x: t.x, y: t.y, r: tamanhoDaCelula() * 1.5, c: 'radian' }, true);
    }
    mostraRolagem({
      label: 'Efeitos animados',
      total: efeitosVisuaisLigados() ? '✨' : '—',
      det: efeitosVisuaisLigados() ? 'Ligados neste aparelho.' : 'Desligados neste aparelho (os outros continuam vendo).'
    });
  },
  andabre() {
    if (SESSAO.souMestre) abreJanela(janelaDeAndares());
  },
  async andnomeok(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v),
      n = $('#and-n').value.trim();
    if (o && n) await gravaAndar({ id: o.id, dados: { ...o.dados, n } });
    abreJanela(janelaDeAndares());
    desenhaBarraDaMesa();
  },
  tvabre() {
    const w = window.open(location.pathname + '#tv', 'forja-tv');
    mostraRolagem({
      label: 'Tela para TV',
      total: '↗',
      det: w
        ? 'Abriu uma janela só com o mapa, como os jogadores veem. Arraste para a TV ou projetor e use F11 para tela cheia.'
        : 'O navegador bloqueou a janela. Permita pop-ups para este site e toque de novo.'
    });
  },
  tvsegue() {
    MAPA.tvS = !MAPA.tvS;
    if (MAPA.tvS) mandaParaTv();
    else mandaParaMesa('tv', { fit: 1 });
    desenhaBarraDaMesa();
  },
  encabrir() {
    if (SESSAO && SESSAO.souMestre) {
      if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
      abreEncontro();
    }
  },
  natkok() {
    const ficha = minhaFicha(),
      v = Math.floor(+$('#na-v').value || 0);
    if (!ficha) return;
    if (v > 0) ficha.nAtk = Math.min(20, v);
    else delete ficha.nAtk;
    salvaFicha(ficha);
    fechaJanela();
    desenhaIniciativa();
  },
  mondesc(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    salvaDadosDoToken(token, { mu: undefined });
    act.mpmonver({ dataset: { v: token.id } });
    avisaNaMesa('Usos de ' + infoDoToken(token).nome + ' recuperados.');
  },
  lebote(b) {
    act.monatk_(b);
  },
  ctajuda(b) {
    const token = MAPA.toks.get((COMBATE.ct || {}).t),
      a = MAPA.toks.get(b.dataset.v);
    fechaJanela();
    if (token && a) usaAjuda(token, a);
  },
  mpcenas() {
    if (!SESSAO.souMestre) return;
    if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    abreJanela(cenasJanelaHTML());
  },
  mpsaque() {
    if (!SESSAO.souMestre) return;
    if (mesaEhCyberpunk(SESSAO) && typeof act.cpSaque === 'function') return act.cpSaque(); // mesmo botão (Tokens → Saques) nos três sistemas
    if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    MAPA.sqItens = [{ n: '', q: 1 }];
    MAPA.sqF = {};
    abreJanela(saqueModalHTML());
  },
  sqver() {
    saqueRecebeJanela();
  },
  async imgedsalva(b) {
    const id = +b.dataset.v,
      imagem = imagensDaMesa.find(y => +y.id === id);
    if (!imagem) return;
    if (mesaImagemSemTitulo) {
      const st = $('#iv-st');
      if (st) st.innerHTML = 'Para editar, o mestre precisa rodar o arquivo <b>supabase_imagens_titulo.sql</b> no Supabase e recarregar a página.';
      return;
    }
    const titulo = $('#iv-t').value.trim().slice(0, 120) || null,
      legenda = $('#iv-l').value.trim().slice(0, 300) || null,
      elemento = $('#iv-st');
    if (elemento) elemento.textContent = 'Salvando…';
    const resposta = await SUPABASE.from('sessao_imagens').update({ titulo, legenda }).eq('id', id).select('id');
    if (resposta && !resposta.error && Array.isArray(resposta.data) && !resposta.data.length) {
      if (elemento) elemento.innerHTML = 'O banco não deixou salvar. O mestre precisa rodar o arquivo <b>supabase_imagens_titulo.sql</b> no Supabase.';
      return;
    }
    if (resposta && resposta.error) {
      if (elemento)
        elemento.textContent = /permission|policy|denied|titulo/i.test(resposta.error.message || '')
          ? 'Sem permissão para editar. Rode o supabase_imagens_titulo.sql no Supabase.'
          : 'Não foi possível salvar: ' + resposta.error.message;
      return;
    }
    imagem.titulo = titulo;
    imagem.legenda = legenda;
    abreImagem(id);
    if ($('#sesImgs')) $('#sesImgs').innerHTML = imagemGradeHTML();
  },
  versair() {
    const v = INFO_SO_LEITURA.volta || 'inicio',
      modoAntes = INFO_SO_LEITURA.modoAntes;
    soLeitura = false;
    INFO_SO_LEITURA = {};
    delete fichas[ID_SO_LEITURA];
    document.body.classList.remove('ro');
    idDaFichaAberta = null;
    location.hash = v;
    if (modoAntes) poeModo(modoAntes);
  },
  temareset() {
    mudaFicha(f => {
      delete f.tema;
    });
  },
  pvb(botao) {
    mudaFicha(ficha => {
      ficha.pv.bonus = (+ficha.pv.bonus || 0) + +botao.dataset.v;
      const c = calcula(ficha);
      if (+botao.dataset.v > 0) ficha.pv.atual = Math.min(c.pv, ficha.pv.atual + 1);
    });
  },
  spdmg(b) {
    const m = fichaAberta().magias[+b.dataset.v];
    rolaLivre(m.nome, m.dano);
  },
  addmag() {
    const nome = $('#mg-n').value.trim();
    if (!nome) {
      $('#mg-n').focus();
      return;
    }
    const d = $('#mg-d').value.trim();
    if (d) {
      try {
        leExpressao(d);
      } catch (e) {
        $('#mg-d').style.borderColor = 'var(--acc)';
        return;
      }
    }
    mudaFicha(f => f.magias.push({ nome: nome, nv: +$('#mg-l').value, dano: d, prep: true, cls: classeQueConjura(f, calcula(f)) }));
  },
  lvlup() {
    mudaFicha(ficha => {
      const old = calcula(ficha).pv;
      if (calcula(ficha).lvl >= nivelMaximo(ficha)) return;
      ficha.classes[0].n++;
      ficha.pv.atual += calcula(ficha).pv - old;
    });
  },
  addclasse() {
    mudaFicha(ficha => {
      if (calcula(ficha).lvl >= nivelMaximo(ficha)) return;
      const old = calcula(ficha).pv;
      const k = Object.keys(CLASSES).find(k => !ficha.classes.some(x => x.c === k));
      ficha.classes.push({ c: k, n: 1, sub: '' });
      ficha.pv.atual += calcula(ficha).pv - old;
    });
  },
  copiar(botao) {
    const t = $('#exp').value;
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(t))
      .then(() => (botao.textContent = 'Copiado ✓'))
      .catch(() => {
        $('#exp').select();
        botao.textContent = 'Selecionado — use Ctrl+C';
      });
  },
  doimport() {
    if (importaDeOutroSite($('#imp').value)) return;
    try {
      const importada = JSON.parse($('#imp').value);
      if (importada && importada.sis === 'cpr' && importada.cp) {
        delete importada.dono;
        delete importada.semConta;
        delete importada.compartilhada;
        const ficha = arrumaFicha({ ...importada, id: uid(), deleted: false });
        fechaJanela();
        salvaFicha(ficha);
        abreFicha(ficha.id);
        return;
      }
      if (!importada || !Array.isArray(importada.classes) || !importada.attr || !importada.classes.every(c => CLASSES[c.c])) throw 0;
      delete importada.dono;
      delete importada.semConta;
      delete importada.compartilhada;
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
        importada,
        { id: uid(), deleted: false }
      );
      if (!especiesDaEdicao(f)[f.especie]) f.especie = 'humano';
      if (!antecedentesDaEdicao(f)[f.bg] && f.bg !== 'custom') f.bg = 'soldado';
      if (!ARMADURAS[f.armadura]) f.armadura = 'nenhuma';
      arrumaFicha(f);
      fechaJanela();
      salvaFicha(f);
      abreFicha(f.id);
    } catch (e) {
      $('#imperr').textContent = 'Não consegui ler essa ficha. Confira se o texto foi copiado inteiro.';
    }
  },
  doapagar() {
    const ficha = fichaAberta();
    fechaJanela();
    ficha.deleted = true;
    salvaFicha(ficha);
    idDaFichaAberta = null;
    vaiPara('inicio');
    desfaz('“' + esc(ficha.nome || 'Ficha') + '” apagada.', () => {
      ficha.deleted = false;
      salvaFicha(ficha);
      if (view === 'inicio') desenhaListaDeFichas();
    });
  },
  veratualiza(b) {
    b.disabled = true;
    b.textContent = 'Salvando…';
    const ids = Object.keys(fichas).filter(id => relogiosDeEnvio[id]);
    setTimeout(() => location.reload(), ids.length && Date.now() - ultimaEdicao < 5000 ? 2600 : 300);
  },
  novtenta() {
    desenhaNovidade();
  },
  verdepois() {
    VERSAO_NOVA.adia = Date.now() + 30 * 60000;
    const b = $('#verBar');
    if (b) b.classList.remove('on');
  },
  undo() {
    const fn = acaoDeDesfazer;
    acaoDeDesfazer = null;
    clearTimeout(relogioDeDesfazer);
    const el = $('#undoBar');
    if (el) el.classList.remove('on');
    if (fn) fn();
  },
  undofecha() {
    acaoDeDesfazer = null;
    clearTimeout(relogioDeDesfazer);
    const el = $('#undoBar');
    if (el) el.classList.remove('on');
  },
  fcmenu(b, e) {
    if (e) e.stopPropagation();
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    abreJanela(
      `<h3>${esc(ficha.nome || 'Sem nome')}</h3>` +
        `<p class="mute" style="margin:0 0 10px;font-size:14px">${esc(ehCpr(ficha) ? cpLinha(ficha) : linhaDasClasses(ficha))}` +
        `</p><div class="grid" style="gap:8px">` +
        `<button class="btn" data-a="abrir" data-id="${esc(ficha.id)}"` +
        ` style="justify-content:flex-start">📖 Abrir ficha</button>` +
        `<button class="btn" data-a="fcdup" data-id="${esc(ficha.id)}" style="justify-content:flex-start">⧉ Duplicar</button>` +
        `<button class="btn" data-a="fccomp" data-id="${esc(ficha.id)}"` +
        ` style="justify-content:flex-start">🔗 Compartilhar por link</button>` +
        `<button class="btn" data-a="fcexp" data-id="${esc(ficha.id)}" style="justify-content:flex-start">⇪ Exportar</button>` +
        (ehCpr(ficha) ? '' : `<button class="btn" data-a="fctok" data-id="${esc(ficha.id)}" style="justify-content:flex-start">✨ Editar token</button>`) +
        `<button class="btn ghost" data-a="fcdel" data-id="${esc(ficha.id)}"` +
        ` style="justify-content:flex-start;color:var(--acc)">🗑 Apagar</button></div>` +
        `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  // compartilhar por link pelo menu ⋯ da ficha: o mesmo cartão da aba Personagem do D&D, para os três sistemas
  fccomp(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    idDaFichaAberta = ficha.id;
    abreJanela(
      compartilharHTML(ficha).replace('data-a="compart"', 'data-a="fccompliga"') +
        `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  fccompliga(botao) {
    // sem upd(): ele redesenha a ficha mesmo fora dela (e a do Cyberpunk troca o tema da tela inicial)
    const ficha = fichas[idDaFichaAberta];
    if (!ficha) return;
    ficha.compartilhada = !!botao.checked;
    if (ficha.compartilhada) ficha.donoNick = apelidoDe(usuarioLogado) || (usuarioLogado && usuarioLogado.email ? usuarioLogado.email.split('@')[0] : '');
    salvaFicha(ficha);
    if (view === 'ficha') desenhaFicha();
    setTimeout(() => act.fccomp({ dataset: { id: idDaFichaAberta } }), 50); // redesenha para mostrar (ou tirar) o link
  },
  fcdup(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    const n = clone(ficha);
    n.id = uid();
    n.nome = (ficha.nome || 'Ficha') + ' (cópia)';
    delete n.updatedAt;
    // a cópia nasce fechada: compartilhar por link é escolha de cada ficha
    delete n.compartilhada;
    delete n.donoNick;
    salvaFicha(n);
    fechaJanela();
    if (view === 'inicio') desenhaListaDeFichas();
    mostraRolagem({ label: 'Ficha duplicada', total: '⧉', det: esc(n.nome) });
  },
  fcexp(b) {
    idDaFichaAberta = b.dataset.id;
    fechaJanela();
    act.exportar();
  },
  fctok(botao) {
    fechaJanela();
    tipoNaOficina = 'tok';
    if (location.hash !== '#oficina') location.hash = '#oficina';
    setTimeout(() => abreJanela(tokenDaFichaEditorHTML(botao.dataset.id)), 150);
  },
  fcdel(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    fechaJanela();
    ficha.deleted = true;
    salvaFicha(ficha);
    if (idDaFichaAberta === ficha.id) idDaFichaAberta = null;
    if (view === 'inicio') desenhaListaDeFichas();
    desfaz('“' + esc(ficha.nome || 'Ficha') + '” apagada.', () => {
      ficha.deleted = false;
      salvaFicha(ficha);
      if (view === 'inicio') desenhaListaDeFichas();
    });
  }
});
