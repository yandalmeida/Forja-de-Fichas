/* ---- ações da mesa: gatilhos, encontros, covil, reações, painel do turno, diário, movimento e efeitos (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  mpgat() {
    const on = !MAPA.gatAb;
    fechaFerramentas('gatAb');
    MAPA.gatAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? gatilhoCaixaHTML() : '';
    desenhaPassagens();
    desenhaBarraDaMesa();
  },
  gatvai() {
    const g = COMBATE.gat;
    fechaJanela();
    const o = g && OBJETOS_DA_MESA.m.get(g.o),
      t = g && MAPA.toks.get(g.t);
    if (o && t) gatilhoDispara(o, t);
  },
  async gatsalva() {
    const objeto = COMBATE.gatE,
      valorDe = k => $('#ga-' + k).value.trim(),
      on = k => ($('#ga-' + k).checked ? 1 : 0);
    if (!objeto) return;
    const dn = valorDe('d');
    if (dn)
      try {
        leExpressao(dn);
      } catch (e) {
        $('#ga-st').textContent = 'Não entendi o dano. Use algo como 2d6.';
        return;
      }
    const gatilho = {
      ...objeto.dados,
      n: valorDe('n') || 'Armadilha',
      tx: valorDe('t'),
      q: +valorDe('q') || 1,
      quem: valorDe('w'),
      sv: valorDe('s'),
      cd: +valorDe('c') || 10,
      dano: dn,
      tp: valorDe('p'),
      cond: valorDe('k'),
      para: on('para'),
      uma: on('uma'),
      perg: on('perg'),
      voo: on('voo')
    };
    fechaJanela();
    await gravaObjeto({ ...objeto, dados: gatilho });
    desenhaPassagens();
  },
  async gatarma() {
    const o = COMBATE.gatE;
    fechaJanela();
    if (o) {
      await gravaObjeto({ ...o, dados: { ...o.dados, off: undefined } });
      desenhaPassagens();
    }
  },
  async gatapaga(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Apagar mesmo?';
      return;
    }
    const o = COMBATE.gatE;
    fechaJanela();
    if (o) {
      await apagaObjetos(o.id);
      desenhaPassagens();
    }
  },
  encsis(b) {
    ENCONTRO.sis = b.dataset.v;
    abreEncontro();
  },
  encmais(b) {
    const k = b.dataset.v,
      x = ENCONTRO.L.find(y => y.k === k);
    if (x) x.q = Math.min(20, x.q + 1);
    else if (ENCONTRO.L.length < 15) ENCONTRO.L.push({ k, q: 1 });
    desenhaEncontro();
  },
  encq(botao) {
    const x = ENCONTRO.L[+botao.dataset.i];
    if (!x) return;
    x.q += +botao.dataset.v;
    if (x.q < 1) ENCONTRO.L.splice(+botao.dataset.i, 1);
    else x.q = Math.min(20, x.q);
    desenhaEncontro();
  },
  encabre(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto) return;
    if (ENCONTRO.id === objeto.id) {
      ENCONTRO.id = '';
      ENCONTRO.nome = '';
      ENCONTRO.L = [];
    } else {
      ENCONTRO.id = objeto.id;
      ENCONTRO.nome = objeto.dados.n;
      ENCONTRO.L = clone(objeto.dados.L || []);
    }
    abreEncontro();
  },
  async encguarda() {
    const n = ENCONTRO.nome.trim();
    if (!n) {
      const i = $('#enc-n');
      i.focus();
      i.placeholder = 'Dê um nome primeiro';
      return;
    }
    if (!ENCONTRO.L.length) return;
    const id = ENCONTRO.id || 'enc-' + uid();
    if (await gravaObjeto({ id, tipo: 'enc', oculto: true, dados: { n, L: ENCONTRO.L } })) {
      ENCONTRO.id = id;
      abreEncontro();
      avisaNaMesa('Encontro guardado. Só você vê.');
    }
  },
  async encapaga(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Apagar mesmo?';
      return;
    }
    const id = ENCONTRO.id;
    ENCONTRO.id = '';
    ENCONTRO.nome = '';
    ENCONTRO.L = [];
    await apagaObjetos(id);
    abreEncontro();
  },
  async encmapa(b) {
    if (!ENCONTRO.L.length || !SESSAO.souMestre) return;
    b.disabled = true;
    let y = 0,
      criados = 0;
    for (const linha of ENCONTRO.L) {
      const h = monstroDoEncontro(linha.k);
      if (!h) continue;
      const monstro = { ...monstroVazio(), ...h, at: { ...monstroVazio().at, ...(h.at || {}) } },
        guardado = clone(monstro),
        pv = pvDoMonstro(monstro),
        tam = TAMANHO_EM_QUADRADOS[monstro.tam] || 1;
      delete guardado.img;
      delete guardado.updatedAt;
      if (
        !(await novoToken(
          {
            dono: usuarioLogado.id,
            nome: monstro.nome,
            cor: null,
            img: imagemSegura(monstro.img) || arteDoMonstro(monstro),
            tam,
            oculto: true,
            oy: y * tamanhoDaCelula(),
            dados: { mon: guardado, hp: pv, max: pv, ca: +monstro.ca || 10, temp: 0, cond: [], pub: false }
          },
          linha.q
        ))
      )
        break;
      y += Math.max(1, tam);
      criados += linha.q;
    }
    fechaJanela();
    if (criados)
      mostraRolagem({
        label: 'Encontro',
        total: '+' + criados,
        det: criados + ' criatura(s) no centro do mapa, escondidas dos jogadores. Arraste para o lugar e mostre quando quiser.'
      });
  },
  covabre() {
    if (SESSAO.souMestre) abreJanela(covilJanela());
  },
  async covok() {
    const lista = $('#cov-t')
      .value.split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 20)
      .map(s => {
        const i = s.indexOf(':');
        return i > 0 && i < 60 ? { n: s.slice(0, i).trim(), t: s.slice(i + 1).trim() } : { n: s.slice(0, 60), t: s.slice(60) };
      });
    fechaJanela();
    const o = objetoDoCovil();
    if (await gravaObjeto({ id: 'cov-' + SESSAO.id, tipo: 'cov', oculto: true, dados: { ...((o || {}).dados || {}), L: lista } }))
      if (!entradasDaIniciativa().some(e => e.id === idDoCovil()))
        await gravaObjeto({ id: idDoCovil(), tipo: 'ie', dados: { n: 'Covil', v: 20, d: -99, tok: null } });
    desenhaIniciativa();
  },
  covtira() {
    fechaJanela();
    tiraDaIniciativa([idDoCovil()]);
  },
  covusa(botao) {
    const o = objetoDoCovil(),
      iniciativa = objetoDaIniciativa(),
      i = +botao.dataset.v,
      x = o && (o.dados.L || [])[i];
    if (!x || !iniciativa) return;
    gravaObjeto({ ...o, dados: { ...o.dados, u: i, r: +iniciativa.dados.r || 1 } });
    const O = { label: 'Ação de covil · ' + x.n, total: '⚡', det: esc(x.t) };
    mostraRolagem(O);
    publicaNaMesa(O);
    desenhaIniciativa();
  },
  async inisur(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!SESSAO.souMestre || !objeto) return;
    const entrada = { ...objeto.dados },
      token = MAPA.toks.get(entrada.tok) || [...MAPA.toks.values()].find(x => entradaTemToken(objeto, x));
    if (!token) return;
    let texto;
    if (entrada.sur) {
      delete entrada.sur;
      if (entrada.v0 != null) {
        entrada.v = entrada.v0;
        delete entrada.v0;
      }
      texto = 'não está mais surpreso.';
    } else {
      entrada.sur = 1;
      if (regraDe(token) === '2014') texto = 'está surpreso: não age, não anda e não reage até o fim do primeiro turno.';
      else {
        const c = token.membro ? fichaDoMembro(token.membro).c : null,
          mon = (token.dados || {}).mon,
          h = mon ? { ...monstroVazio(), ...mon, at: { ...monstroVazio().at, ...(mon.at || {}) } } : null,
          n = sorteiaFace(20) + (c ? c.ini : h ? iniciativaDoMonstro(h) : 0) + vantagemNoTeste(token, 'ini').pen;
        entrada.v0 = entrada.v;
        entrada.v = c && c.iniVant ? n : Math.min(+entrada.v || 0, n);
        texto = 'está surpreso: iniciativa com desvantagem, de ' + entrada.v0 + ' para ' + entrada.v + '.';
      }
    }
    await gravaObjeto({ ...objeto, dados: entrada });
    avisaNaMesa('❗ ' + esc(entrada.n || '?') + ' ' + texto);
  },
  iniini() {
    const entradas = entradasDaIniciativa();
    if (!entradas.length) return;
    gravaObjeto({
      id: 'ini-' + SESSAO.id,
      tipo: 'ini',
      dados: {
        on: true,
        prep: false,
        r: 1,
        vez: entradas[0].id,
        vp: lugarNaFila(entradas[0]),
        cid: uid(),
        tt: { [entradas[0].id]: 1 },
        tf: {},
        pvp: pvpPelosLados()
      }
    }).then(ok => {
      if (ok) {
        resumoGarante();
        monstroInicio(entradas[0]);
        efeitosNoTurno(entradas[0], 'ini', false);
      }
    });
  },
  inipasso(b) {
    if (!SESSAO.souMestre) return;
    iniciativaAvanca(+b.dataset.v);
  },
  inimodo() {
    if (!SESSAO.souMestre) return;
    const I = objetoDaIniciativa();
    MAPA.iniAb = true;
    gravaObjeto({ id: 'ini-' + SESSAO.id, tipo: 'ini', dados: { ...((I && I.dados) || {}), on: false, prep: true, r: 1 } });
    desenhaBarraDaMesa();
  },
  inimeum() {
    fechaJanela();
    act.inimeu();
  },
  async inimeufim(botao) {
    const iniciativa = objetoDaIniciativa();
    if (!iniciativa || !ehMinhaVez()) return;
    botao.disabled = true;
    const ok = await gravaObjeto({ id: 'fimt-' + usuarioLogado.id + '-' + uid(), tipo: 'fimt', dados: { vez: iniciativa.dados.vez, ts: Date.now() } });
    if (ok) {
      const el = elementoDoAviso();
      el.innerHTML = 'Turno encerrado. Passando a vez…';
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 3000);
    } else botao.disabled = false;
  },
  cbreac() {
    fechaJanela();
    COMBATE.reac = true;
    COMBATE.passe = true;
    COMBATE.viaReac = true;
    const g = COMBATE.go;
    COMBATE.go = null;
    {
      const t = meuTokenNaCena();
      if (t) gravaEconomia(t, { re: 1 });
    }
    desenhaIniciativa();
    COMBATE.livre = true;
    try {
      if (g) g();
    } finally {
      COMBATE.livre = false;
      COMBATE.viaReac = false;
      COMBATE.passe = false;
    }
  },
  atkmapa(botao) {
    atacaPeloPainel(+botao.dataset.v);
  },
  mirafim() {
    encerraMira();
  },
  magpainel() {
    MAPA.magiasAb = !MAPA.magiasAb;
    desenhaIniciativa();
  },
  castmapa(botao) {
    conjuraPeloPainel(+botao.dataset.v);
  },
  natk() {
    const ficha = minhaFicha();
    if (!ficha) return;
    const g = ficha.nAtk;
    delete ficha.nAtk;
    const a = ataquesPorAcao(ficha);
    if (g) ficha.nAtk = g;
    abreJanela(
      `<h3>⚔ Ataques por ação</h3>` +
        `<p class="mute" style="margin:0 0 8px">Pela ficha de ${esc(ficha.nome || '')}: ` +
        `<b>${a.n}</b>${a.de ? ' (' + esc(a.de) + ')' : ''}. Mude só se uma regra da casa ou item der outro número.</p>` +
        `<label for="na-v">Quantidade (vazio = automático)</label>` +
        `<input id="na-v" type="number" min="1" max="20" inputmode="numeric" value="${esc(g || '')}" placeholder="${a.n}">` +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="natkok">Salvar</button></div>`
    );
  },
  oanao(b) {
    MAPA.oa = MAPA.oa.filter(o => o.id !== b.dataset.v);
    if ($('#oam')) fechaReacao();
    setTimeout(oportunidadeProx, 300);
    fechaJanela();
    desenhaSalvaguardas();
  },
  oaatk(botao) {
    const oportunidade = MAPA.oa.find(x => x.id === botao.dataset.v);
    MAPA.oa = MAPA.oa.filter(x => x !== oportunidade);
    if ($('#oam')) fechaReacao();
    fechaJanela();
    desenhaSalvaguardas();
    if (!oportunidade) return;
    const token = MAPA.toks.get(oportunidade.e);
    let indice = +botao.dataset.k;
    if (!token || !MAPA.toks.has(oportunidade.a) || !podeMexerNoToken(token)) return;
    if (economiaDe(token).re) {
      avisaNaMesa('A reação já foi usada.');
      return;
    }
    if (oportunidade.mot && oportunidade.mot.prep) {
      const p = preparadaVale(token);
      if (!p) return;
      if (p.r.t !== 'arma') {
        soltaPreparada(token, oportunidade.a);
        return;
      }
      indice = +p.r.k;
      gravaEconomia(token, { prep: undefined });
    }
    if (/^m\d+$/.test(botao.dataset.k)) {
      oportunidadeMagia(token, oportunidade.a, +botao.dataset.k.slice(1));
      return;
    }
    gravaEconomia(token, { re: 1 });
    if (token.membro === usuarioLogado.id) COMBATE.reac = true;
    desenhaIniciativa();
    if (indice < 0) return;
    marcaAlvos([oportunidade.a]);
    COMBATE.oa = true;
    COMBATE.passe = true;
    COMBATE.livre = true;
    COMBATE.viaReac = true;
    try {
      atacaComAReacao(token, oportunidade, indice);
    } finally {
      COMBATE.oa = COMBATE.passe = COMBATE.livre = COMBATE.viaReac = false;
    }
  },
  monlib() {
    const g = COMBATE.mon;
    COMBATE.mon = null;
    fechaJanela();
    if (g) g();
  },
  monrec(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token || !podeMexerNoToken(token)) return;
    const chave = botao.dataset.v,
      [g, i] = chave.split('.'),
      x = ((infoDoToken(token).mon || {})[g] || [])[+i],
      usos = usosDoMonstro(x),
      M = { ...usosDoToken(token) };
    if (usos.rec) {
      M.rec = { ...(M.rec || {}) };
      if (M.rec[chave]) delete M.rec[chave];
      else M.rec[chave] = 1;
    } else if (g === 'tr') {
      M.rl = ((+M.rl || 0) + 1) % (usos.dia + 1);
    } else if (usos.dia) {
      M.dia = { ...(M.dia || {}), [chave]: ((+(M.dia || {})[chave] || 0) + 1) % (usos.dia + 1) };
    }
    salvaDadosDoToken(token, { mu: M });
    desenhaIniciativa();
    if ($('#modalroot .statb')) act.mpmonver({ dataset: { v: token.id } });
  },
  lepassa(b) {
    MAPA.leX = MAPA.leX || {};
    MAPA.leX[b.dataset.id] = vezAtual();
    desenhaSalvaguardas();
  },
  leusa(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token) return;
    const i = +botao.dataset.i,
      monstro = infoDoToken(token).mon,
      acao = monstro.le[i],
      nome = infoDoToken(token).nome,
      botaoFalso = { id: 'tk_' + token.id, g: 'le', i: String(i) };
    monstrosMostrados[botaoFalso.id] = { ...monstroVazio(), ...monstro, id: botaoFalso.id, nome };
    const indice = acao.atk !== '' && acao.atk != null ? -2 : leAtaque(monstro, acao);
    if (indice === -2) {
      act.monatk({ dataset: botaoFalso });
      desenhaSalvaguardas();
      return;
    }
    if (acao.cd && acao.sv) {
      act.monsv({ dataset: botaoFalso });
      desenhaSalvaguardas();
      return;
    }
    marcaUsoDoMonstro(token, 'le', i);
    desenhaSalvaguardas();
    if (indice >= 0 && MAPA.alvos.size) {
      act.monatk_({ dataset: { ...botaoFalso, g: 'ac', i: String(indice) } });
      publicaNaMesa({ label: nome + ' · 👑 ' + acao.n, total: '👑', det: '' });
      return;
    }
    mostraRolagem({ label: nome + ' · 👑 ' + acao.n, total: '👑', det: esc(acao.t || '') + (indice >= 0 ? '<br>Marque o alvo com 🎯 e ataque:' : '') });
    if (indice >= 0) {
      const elemento = $('#toast');
      const z = document.createElement('div');
      z.className = 'row';
      z.style.cssText = 'justify-content:center;margin-top:10px';
      z.innerHTML = `<button class="btn sm pri" data-a="lebote" data-id="${esc(botaoFalso.id)}" data-g="ac" data-i="${indice}">⚔ ${esc(monstro.ac[indice].n)}</button>`;
      elemento.appendChild(z);
    }
  },
  usarl(botao) {
    const sv = OBJETOS_DA_MESA.m.get(botao.dataset.v),
      token = MAPA.toks.get(botao.dataset.t),
      r = sv && respostasDaSalvaguarda(sv.id).find(x => x.dados.tok === botao.dataset.t);
    if (!r || !token || resistenciasLendarias(token) < 1) return;
    salvaDadosDoToken(token, { mu: { ...usosDoToken(token), rl: (+usosDoToken(token).rl || 0) + 1 } });
    gravaObjeto({ ...r, dados: { ...r.dados, ok: true, vt: 'Resistência Lendária' } });
    publicaNaMesa({ label: infoDoToken(token).nome + ' · Resistência Lendária', total: '👑', det: 'A falha virou sucesso' });
  },
  defliga(b) {
    const k = b.dataset.v,
      x = defesasDaFicha(fichaAberta()).find(z => z.k === k);
    if (!x) return;
    window._defOpen = true;
    mudaFicha(f => {
      if (x.fur !== undefined) {
        f.dmgX = f.dmgX || {};
        f.dmgX.furia = !x.on;
        return;
      }
      f.defE = f.defE || {};
      f.defE[k] = { ...(f.defE[k] || {}), on: !x.on };
    });
  },
  deftipo(b) {
    const k = b.dataset.v,
      n = b.dataset.k;
    window._defOpen = true;
    mudaFicha(f => {
      f.defE = f.defE || {};
      const e = (f.defE[k] = f.defE[k] || {});
      e.t = (e.t || []).includes(n) ? e.t.filter(x => x !== n) : [...(e.t || []), n];
    });
  },
  defapaga(botao) {
    window._defOpen = true;
    mudaFicha(f => {
      f.defM = (f.defM || []).filter(x => x.id !== botao.dataset.v);
    });
  },
  ignel(b) {
    const v = b.dataset.v;
    mudaFicha(ficha => {
      const n = ignoraPorAdepto(ficha);
      let L = (ficha.ignE || []).slice(0, n);
      L = L.includes(v) ? L.filter(x => x !== v) : [...L, v].slice(-n);
      ficha.ignE = L;
    });
  },
  defnova2() {
    defesaNova = { n: '', tp: 'res', t: [] };
    abreJanela(defesaNovaHTML());
  },
  deftok(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const m = infoDoToken(token).mon || {},
      d = token.dados || {},
      q = k => [...new Set([...tiposDe(m[k]), ...tiposDe(d[k])])];
    defesaNova = { tok: token.id, res: q('res'), imu: q('imu'), vul: q('vul') };
    abreJanela(defesaNovaHTML());
  },
  dntp(b) {
    defesaGuarda();
    defesaNova.tp = b.dataset.v;
    abreJanela(defesaNovaHTML());
  },
  dnt(botao) {
    defesaGuarda();
    const k = defesaNova.tok ? botao.dataset.k : 't',
      n = botao.dataset.v,
      L = defesaNova[k];
    defesaNova[k] = n === 'todos' ? (L.length === TIPOS_DE_DANO.length ? [] : TIPOS_DE_DANO.slice()) : L.includes(n) ? L.filter(x => x !== n) : [...L, n];
    abreJanela(defesaNovaHTML());
  },
  dnok() {
    defesaGuarda();
    const nova = defesaNova;
    if (!nova) return;
    if (nova.tok) {
      const token = MAPA.toks.get(nova.tok);
      fechaJanela();
      if (!token) return;
      const m = (token.dados || {}).mon,
        mudancas = {};
      ['res', 'imu', 'vul'].forEach(k => (mudancas[k] = nova[k].join(', ') || undefined));
      salvaDadosDoToken(
        token,
        m
          ? {
              mon: {
                ...m,
                ...Object.fromEntries(
                  ['res', 'imu', 'vul'].map(k => [k, tiposDe(m[k]).slice().sort().join() === nova[k].slice().sort().join() ? m[k] || '' : mudancas[k] || ''])
                )
              },
              res: undefined,
              imu: undefined,
              vul: undefined
            }
          : mudancas
      );
      avisaNaMesa('🛡 Defesas de ' + esc(infoDoToken(token).nome) + ' atualizadas.');
      return;
    }
    if (!nova.t.length) {
      avisaNaMesa('Escolha pelo menos um tipo de dano.');
      return;
    }
    fechaJanela();
    window._defOpen = true;
    mudaFicha(f => {
      f.defM = [...(f.defM || []), { id: uid(), n: nova.n.trim().slice(0, 60) || 'Criada por você', tp: nova.tp, t: nova.t }];
    });
  },
  reacusa(b) {
    reacaoResolve(+b.dataset.v);
  },
  ecoesc(botao) {
    const pedido = COMBATE.eco;
    COMBATE.eco = null;
    fechaJanela();
    if (!pedido) return;
    const token = MAPA.toks.get(pedido.t);
    if (!token) return;
    const escolha = botao.dataset.v,
      economia = economiaDe(token);
    if (escolha === 'livre') {
      pedido.cb(null);
      return;
    }
    if (escolha === 'bo') {
      const bonus = (pedido.bos || [])[+botao.dataset.k];
      if (bonus && bonus.res) {
        const ficha = minhaFicha(),
          c = ficha && calcula(ficha),
          q = ficha && recursosDaFicha(ficha, c).find(z => bonus.res.includes(z.id));
        if (q) {
          if (q.max - (+(ficha.res || {})[q.id] || 0) < 1) {
            avisaNaMesa('Sem ' + q.n + ' para ' + bonus.n + '.');
            return;
          }
          ficha.res = ficha.res || {};
          ficha.res[q.id] = (+ficha.res[q.id] || 0) + 1;
          salvaFicha(ficha);
          if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
        }
      }
      pedido.cb({ tp: 'bo', q: bonus ? bonus.q : 1 });
      return;
    }
    if (escolha === 'surto') {
      const ficha = minhaFicha();
      if (ficha) {
        ficha.res = ficha.res || {};
        ficha.res.surto = (+ficha.res.surto || 0) + 1;
        salvaFicha(ficha);
        if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
        investidaArcana(ficha); // Cavaleiro Arcano (40-ficha/192)
        aoUsarRecursoDosLivros('surto', ficha); // Dragão Púrpura (40-ficha/208)
      }
    }
    gravaEconomia(token, { acx: (+economia.acx || 0) + 1 });
    pedido.cb({ tp: pedido.tp });
  },
  ecotog(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token || !podeMexerNoToken(token)) return;
    const economia = economiaDe(token),
      k = botao.dataset.v;
    if (limiteDeAcoesLigado() && !SESSAO.souMestre && (k === 'ac' ? !temAcaoSobrando(economia) : economia[k])) {
      avisaNaMesa('🔒 Com os limites ligados, só o mestre devolve o que já foi usado.');
      return;
    }
    if (k === 'ac') gravaEconomia(token, temAcaoSobrando(economia) ? { ac: (+economia.ac || 0) + 1 } : { ac: Math.max(0, (+economia.ac || 0) - 1), atq: 0 });
    else gravaEconomia(token, { [k]: economia[k] ? undefined : 1 });
    if (k === 're') COMBATE.reac = !!economiaDe(token).re;
    desenhaIniciativa();
  },
  ecoac(b) {
    const token = MAPA.toks.get(b.dataset.id);
    const acao = b.dataset.v;
    if (!token || !podeMexerNoToken(token)) return;
    if (['mira', 'paci', 'vento'].includes(acao) && economiaClasse(token, acao)) return;
    const faz = (mesaEhCyberpunk(SESSAO) && ACOES_DO_TURNO_CP[acao]) || ACOES_DO_TURNO[acao];
    if (faz) faz(token, acao);
    else fazAcaoDeMovimento(token, acao);
  },
  diaabre(b) {
    DIARIO.ed = null;
    DIARIO.id = b.dataset.v;
    DIARIO.car = '';
    desenhaDiario(true);
    const p = $('#diaP');
    if (p && matchMedia('(max-width:760px)').matches) p.scrollIntoView({ block: 'start' });
  },
  diafecha() {
    DIARIO.id = '';
    DIARIO.ed = null;
    desenhaDiario(true);
  },
  dianova() {
    DIARIO.ed = { id: '', t: '', c: 'Sessões', o: false, x: '' };
    desenhaDiario(true);
    const i = $('#dia-t');
    if (i) i.focus();
  },
  diaedita() {
    const objeto = OBJETOS_DA_MESA.m.get(DIARIO.id),
      c = objeto && DIARIO.tx.get(objeto.id);
    if (!c || !podeMexerNoObjeto(objeto)) return;
    DIARIO.ed = { id: objeto.id, t: objeto.dados.t || '', c: objeto.dados.c || 'Outros', o: !!objeto.oculto, x: c.x };
    desenhaDiario(true);
  },
  diacancela(botao) {
    const m = $('#dia-x') && DIARIO.ed && $('#dia-x').value !== DIARIO.ed.x;
    if (m && !botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Descartar o texto?';
      return;
    }
    DIARIO.ed = null;
    desenhaDiario(true);
  },
  diasalva() {
    return diaGrava();
  },
  async diaapaga(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = botao.dataset.v;
    DIARIO.ed = null;
    DIARIO.id = '';
    DIARIO.tx.delete(id);
    await apagaObjetos(id);
    desenhaDiario(true);
  },
  ctfaz(b) {
    const token = MAPA.toks.get((COMBATE.ct || {}).t),
      s = $('#ct-a'),
      a = s && MAPA.toks.get(s.value),
      v = b.dataset.v;
    fechaJanela();
    if (!token || !a || !podeMexerNoToken(token)) return;
    pedeAcao(
      'atk',
      g => {
        gastaAcao(g, token);
        disputaResolve(token, a, v);
        desenhaIniciativa();
      },
      { src: token }
    );
  },
  ctlarga(b) {
    const token = MAPA.toks.get((COMBATE.ct || {}).t),
      a = MAPA.toks.get(b.dataset.v);
    fechaJanela();
    if (token && a)
      tiraEfeito(
        a.id,
        efeitosDoToken(a)
          .filter(e => e.n === 'Agarrar' && e.src === token.id)
          .map(e => e.id)
      );
  },
  movok(botao) {
    const movimento = COMBATE.mov;
    COMBATE.mov = null;
    fechaJanela();
    const token = movimento && MAPA.toks.get(movimento.t);
    if (!token) return;
    token.x = movimento.x;
    token.y = movimento.y;
    if (botao.dataset.v === 'des') {
      gastaAcao({ tp: caRapida(token, 'des') }, token);
      gravaEconomia(token, { des: 1 });
      reacoesAoDesengajar(token);
    }
    const economia = economiaDe(token),
      oaL = [...new Set(movimento.S.flatMap(s => quemTemOportunidade(token, ...s)))];
    if (botao.dataset.v === 'dash') {
      gastaAcao({ tp: caRapida(token, 'dash') }, token);
      gravaEconomia(token, { dx: (+economia.dx || 0) + 1 });
    }
    gravaEconomia(token, {
      mv: (+economia.mv || 0) + movimento.d,
      ...(oaL.length
        ? { x0: movimento.x, y0: movimento.y, mb: (+economia.mv || 0) + movimento.d }
        : economia.x0 == null
          ? { x0: movimento.x0, y0: movimento.y0 }
          : {})
    });
    if (oaL.length) avisaOportunidade(token, oaL);
    movimento.S.forEach(s => movimentoReage(token, ...s));
    gravaMovimento(token);
    zonaAnda(token, movimento.S);
    levaPreso(token, movimento.x - movimento.x0, movimento.y - movimento.y0);
    desenhaIniciativa();
  },
  cbopt(b) {
    if (!SESSAO.souMestre) return;
    const k = b.dataset.v,
      on = ['pvp', 'rec', 'grp', 'flq'].includes(k) ? !regraMarcada(k) : configDoCombate()[k] === false;
    gravaObjeto({ id: 'cfg-' + SESSAO.id, tipo: 'cfg', dados: { ...configDoCombate(), [k]: on } }).then(() => {
      desenhaIniciativa();
      desenhaMapaTokens();
    });
  },
  eftira(b) {
    tiraEfeito(b.dataset.id, b.dataset.v);
  },
  efnovo(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (t) abreJanela(efeitoJanelaHTML(t));
  },
  efxc(botao) {
    const on = !botao.classList.contains('on');
    botao.classList.toggle('on', on);
    botao.setAttribute('aria-pressed', on);
  },
  efcria(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const valorDe = id => {
        const x = $('#' + id);
        return x ? x.value.trim() : '';
      },
      cond = [...document.querySelectorAll('#efx-c .chip.on')].map(x => x.dataset.v),
      per = valorDe('efx-pe'),
      molde = { src: valorDe('efx-s') || null, livre: 1 };
    if (per) {
      try {
        leExpressao(per);
      } catch (e) {
        $('#efx-st').textContent = 'Não entendi os dados de dano. Use algo como 1d6 ou 2d4+1.';
        $('#efx-pe').focus();
        return;
      }
      const tp = valorDe('efx-pt');
      molde.per = { q: valorDe('efx-pq'), e: per, tp: tp === 'cura' ? '' : tp, ...(tp === 'cura' ? { cura: 1 } : {}) };
    }
    const d = valorDe('efx-d');
    if (d) {
      const [n, q, anc] = d === 'rod' ? [Math.max(1, Math.min(600, +valorDe('efx-r') || 1)), 'ini', 'src'] : d.split('|');
      Object.assign(molde, { n: +n, q, anc });
    }
    if (valorDe('efx-sa')) molde.rep = { at: valorDe('efx-sa'), cd: +valorDe('efx-sc') || 10, q: valorDe('efx-sq') };
    ['ac', 'aa', 'sm'].forEach(k => {
      if (valorDe('efx-' + k)) molde[k] = +valorDe('efx-' + k);
    });
    if (+valorDe('efx-ca')) molde.ca = +valorDe('efx-ca');
    if (valorDe('efx-df') && valorDe('efx-dt')) molde[valorDe('efx-df')] = valorDe('efx-dt');
    const dx = valorDe('efx-da').replace(/^\+/, '').replace('−', '-');
    if (dx) {
      try {
        leExpressao(dx);
      } catch (e) {
        $('#efx-st').textContent = 'Não entendi o dado extra. Use 1d4 ou -1d4.';
        $('#efx-da').focus();
        return;
      }
      const w = valorDe('efx-dx');
      if (w.includes('a')) molde.da = dx;
      if (w.includes('s')) molde.ds = dx;
    }
    const ex = cond.length || per || molde.rep || molde.ac || molde.aa || molde.sm || efeitoTemNumero(molde),
      nome = valorDe('efx-n') || (cond.length ? cond.map(nomeDaCondicao).join(', ') : 'Efeito');
    if (!ex && !valorDe('efx-n')) {
      $('#efx-st').textContent = 'Dê um nome ou escolha pelo menos uma condição, dano ou bônus.';
      return;
    }
    if ($('#efx-k').checked) {
      molde.conc = 1;
      const token = MAPA.toks.get(molde.src),
        info = token && infoDoToken(token);
      if (info && info.f) {
        if (!info.f.conc) {
          $('#efx-st').textContent = info.nome + ' não está se concentrando em nada. Desmarque a opção ou conjure a magia antes.';
          return;
        }
        molde.mag = info.f.conc;
      } else if (token && podeMexerNoToken(token) && !info.cond.includes('concentrando'))
        salvaDadosDoToken(token, { cond: [...((token.dados || {}).cond || []), 'concentrando'] });
    }
    const ids = [token.id, ...($('#efx-al') && $('#efx-al').checked ? [...MAPA.alvos].filter(id => id !== token.id) : [])];
    fechaJanela();
    pedeCondicoes(ids, cond, nome, molde);
  },
  cbtrava() {
    if (!SESSAO.souMestre) return;
    const on = !combateTravado();
    gravaObjeto({ id: 'cfg-' + SESSAO.id, tipo: 'cfg', dados: { ...configDoCombate(), trava: on } }).then(() => {
      desenhaBarraDaMesa();
      desenhaIniciativa();
    });
    mostraRolagem({
      label: 'Combate automático',
      total: on ? '🤖' : '✋',
      det: on
        ? 'Ligado: com o modo combate ativo, cada jogador ataca, conjura e anda só na sua vez, ' +
          'até acabarem ações e movimento (com uma reação por rodada). Fora de combate, ataques ' +
          'ficam bloqueados.'
        : 'Desligado: os jogadores atacam, conjuram, pedem salvaguardas e movem tokens a qualquer ' +
          'momento. A iniciativa continua funcionando como lista de ordem.'
    });
  },
  snaptog() {
    try {
      localStorage.mpSnap = gradeImantada() ? '0' : '1';
    } catch (e) {}
    desenhaBarraDaMesa();
    const bx = $('#mpGradeBox');
    if (bx && MAPA.gradeAb) bx.innerHTML = mapaGradeCaixaHTML();
    mostraRolagem({
      label: 'Grade',
      total: '🧲',
      det: gradeImantada()
        ? 'Tokens voltam a encaixar no centro dos quadrados.'
        : 'Tokens ficam exatamente onde você soltar. Dica: com o encaixe ligado, segure Alt ao soltar para posicionar livre.'
    });
  },
  rsver() {
    if (leResumo() && resumoDoCombate.ev.length) abreJanela(resumoHTML(somaResumo(), true));
  },
  rsmostra(botao) {
    const R_ = somaResumo();
    mandaParaMesa('rsm', { L: R_.L, r: R_.r, min: R_.min });
    publicaNaMesa({
      label: '🏁 Resumo do combate',
      total: R_.r + ' rod.',
      det: R_.L.filter(x => x[1] || x[3])
        .slice(0, 8)
        .map(x => esc(x[0]) + ': ' + [x[1] ? x[1] + ' de dano' : '', x[3] ? x[3] + ' de cura' : ''].filter(Boolean).join(', '))
        .join(' · ')
    });
    botao.disabled = true;
    botao.textContent = '✓ Mostrado';
  },
  recvai(botao) {
    const R_ = COMBATE.rec;
    COMBATE.rec = null;
    fechaJanela();
    const token = R_ && MAPA.toks.get(R_.t);
    if (!token) return;
    if (botao.dataset.v === 'nova') {
      gravaEconomia(token, { atq: 0, rcs: [] });
    } else COMBATE.recJa = true;
    COMBATE.conf = true;
    try {
      R_.go();
    } finally {
      COMBATE.conf = COMBATE.recJa = false;
    }
  },
  inifim(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para confirmar';
      return;
    }
    const ids = entradasDaIniciativa().map(e => e.id),
      rs = resumoFecha();
    const I = objetoDaIniciativa();
    if (I) ids.push(I.id);
    const nf = efeitoFimCombate();
    if (rs)
      setTimeout(() => {
        if ($('#modalroot').innerHTML) avisaNaMesa('🏁 O resumo do combate está no painel de combate.');
        else abreJanela(resumoHTML(somaResumo(), true));
      }, 350);
    apagaObjetos(ids);
    OBJETOS_DA_MESA.vez = undefined;
    COMBATE.reac = false;
    if (nf) avisaNaMesa('⏱ Combate encerrado: ' + nf + ' efeito(s) de até 1 minuto acabaram.');
  },
  mpdes() {
    const on = !MAPA.desAb;
    fechaFerramentas('desAb');
    MAPA.desAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mapaDesCaixaHTML() : '';
    desenhaBarraDaMesa();
  }
});
