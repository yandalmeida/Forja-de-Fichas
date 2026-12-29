/* ---- ações da mesa: galeria de tokens, pôr e mudar tokens no mapa, áreas de efeito, seleção, iniciativa e andares (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  tkgcat(b) {
    document.querySelectorAll('#tk-gen [data-a=tkgcat]').forEach(x => x.classList.toggle('on', x === b));
    bancoDeTokensFiltra();
  },
  tkbpasta(b) {
    document.querySelectorAll('#tk-bib [data-a=tkbpasta]').forEach(x => x.classList.toggle('on', x === b));
    const p = b.dataset.v;
    document.querySelectorAll('#tk-bl .tkg[data-p]').forEach(x => (x.hidden = !!p && x.dataset.p !== p));
  },
  async tkgcria(botao) {
    const x = TOKENS_GENERICOS[+botao.dataset.i];
    if (!x) return;
    const quantos = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    botao.disabled = true;
    if (
      await novoToken(
        {
          dono: usuarioLogado.id,
          nome: x[1],
          cor: x[4],
          img: imagemGenerica(x),
          tam: x[3],
          oculto: !!($('#tk-o') && $('#tk-o').checked),
          dados: { cond: [], pub: !SESSAO.souMestre }
        },
        quantos
      )
    )
      fechaJanela();
    else botao.disabled = false;
  },
  tkgsalva(botao) {
    const generico = TOKENS_GENERICOS[+botao.dataset.i];
    if (!generico) return;
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tok',
      nome: generico[1],
      pasta: generico[0],
      img: imagemGenerica(generico) || '',
      cor: generico[4],
      tam: generico[3],
      pv: '',
      ca: '',
      dados: {},
      updatedAt: Date.now()
    };
    gravaCriacoes();
    enviaCriacao(id);
    botao.textContent = '✓';
    botao.disabled = true;
    mostraRolagem({ label: 'Biblioteca', total: '⭐', det: generico[1] + ' guardado na pasta ' + generico[0] + '.' });
  },
  tkbedit(b) {
    abreJanela(tokenBibliotecaEditorHTML(b.dataset.id || ''));
  },
  tkbsemimg() {
    imagemDoTokenNovo = null;
    const p = $('#tkb-prev');
    if (p) p.innerHTML = '<span class="tkgi" style="width:56px;height:56px;background:var(--panel2)">?</span>';
  },
  tkbsalva(b) {
    const id = b.dataset.id || uid(),
      criacao = CRIACOES[id] || { id, tipo: 'tok', dados: {} };
    const nome = $('#tkb-n').value.trim() || 'Token';
    Object.assign(criacao, {
      nome: nome,
      pasta: $('#tkb-p').value.trim() || 'Geral',
      img: imagemDoTokenNovo || '',
      cor: $('#tkb-c').value,
      tam: +$('#tkb-t').value || 1,
      pv: $('#tkb-pv').value === '' ? '' : +$('#tkb-pv').value,
      ca: $('#tkb-ca').value === '' ? '' : +$('#tkb-ca').value,
      updatedAt: Date.now()
    });
    CRIACOES[id] = criacao;
    gravaCriacoes();
    enviaCriacao(id);
    if (SESSAO) abreJanela(mapaTokenJanelaHTML());
    else fechaJanela();
    mostraRolagem({ label: 'Biblioteca', total: '⭐', det: nome + ' salvo em ' + criacao.pasta + '.' });
  },
  tkbrm(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para apagar';
      return;
    }
    const criacao = CRIACOES[botao.dataset.id];
    if (criacao) {
      criacao.deleted = true;
      criacao.updatedAt = Date.now();
      gravaCriacoes();
      enviaCriacao(criacao.id);
    }
    if (SESSAO) abreJanela(mapaTokenJanelaHTML());
    else fechaJanela();
  },
  cpPnjRec(b) {
    const token = MAPA.toks.get(b.dataset.id),
      j = +b.dataset.v;
    if (!token || !podeMexerNoToken(token)) return;
    const lista = ((token.dados || {}).armas || []).map((w, i) => (i === j ? { ...w, mun: w.cap } : w));
    pedeAcao(
      'ac',
      g => {
        gastaAcao(g, token);
        salvaDadosDoToken(token, { armas: lista });
        avisaNaMesa('🎒 ' + infoDoToken(token).nome + ' recarregou.');
      },
      { src: token }
    );
  },
  cpInimigo(b) {
    const chave = b.dataset.v,
      x = cpIniciativaDe(chave);
    if (!x) return;
    MAPA.tkIni = MAPA.tkIni === chave ? null : chave;
    if (MAPA.tkIni) {
      $('#tk-n').value = x.n;
      $('#tk-pv').value = x.pv;
      $('#tk-ca').value = x.pb.corpo;
      if ($('#tk-ref')) $('#tk-ref').value = x.at.ref;
    }
    document.querySelectorAll('[data-a=cpInimigo]').forEach(c => c.classList.toggle('on', c.dataset.v === MAPA.tkIni));
    const ix = $('#tk-inix');
    if (ix) ix.innerHTML = MAPA.tkIni ? cpIniciativaResumo(chave) : 'Toque num inimigo para preencher PV, PB, REF, Evasão e armas.';
  },
  async mptoknovo() {
    imagemDoToken = null;
    MAPA.tkIni = null;
    await puxaMembros();
    if (SESSAO) abreJanela(mapaTokenJanelaHTML());
  },
  tkcor(b) {
    $('#tk-c').value = b.dataset.v;
    document.querySelectorAll('.mtcor').forEach(x => x.classList.toggle('on', x === b));
  },
  async mptokcria(botao) {
    const n = $('#tk-n').value.trim().slice(0, 40) || 'Criatura',
      quantos = Math.max(1, Math.min(20, +$('#tk-q').value || 1));
    botao.disabled = true;
    if (
      await novoToken(
        {
          dono: usuarioLogado.id,
          nome: n,
          cor: $('#tk-c').value,
          img: imagemDoToken,
          tam: +$('#tk-t').value || 1,
          oculto: !!($('#tk-o') && $('#tk-o').checked),
          dados: (() => {
            const pv = +$('#tk-pv').value || 0,
              ca = $('#tk-ca').value;
            const ref = $('#tk-ref') ? +$('#tk-ref').value || 0 : 0,
              rf = { ...(ref ? { ref } : {}), ...cpIniciativaDados() };
            return pv || ca !== ''
              ? { hp: pv || undefined, max: pv || undefined, ca: ca === '' ? undefined : +ca, temp: 0, cond: [], pub: !SESSAO.souMestre, ...rf }
              : { cond: [], pub: !SESSAO.souMestre, ...rf };
          })()
        },
        quantos
      )
    )
      fechaJanela();
    else botao.disabled = false;
  },
  async mpaddmembro(botao) {
    const u = botao.dataset.u;
    botao.disabled = true;
    const mf = (membrosDaMesa.find(m => m.user_id === u) || {}).ficha;
    if (await novoToken({ dono: u, membro: u, tam: tamanhoDoToken(mf) })) fechaJanela();
    else botao.disabled = false;
  },
  mptrava() {
    MAPA.trava = !MAPA.trava;
    try {
      localStorage.mpTrava = MAPA.trava ? '1' : '0';
    } catch (e) {}
    desenhaBarraDaMesa();
    mostraRolagem({
      label: 'Mapa',
      total: MAPA.trava ? '🔒' : '🔓',
      det: MAPA.trava
        ? 'Visão travada: arrastar e a roda do mouse não movem mais o mapa. Para mover mesmo ' +
          'assim, arraste com o botão do meio do mouse ou segurando Ctrl (ou Espaço); Ctrl + ' +
          'roda dá zoom.'
        : 'Visão destravada.'
    });
  },
  mpfog() {
    if (!SESSAO || !SESSAO.souMestre) return;
    if (!MAPA.fogAb) fechaFerramentas('fog');
    MAPA.fogAb = !MAPA.fogAb;
    if (MAPA.fogAb) {
      nevoaValida();
      if (MAPA.regua) act.mpregua();
    }
    const bx = $('#mpFogBox');
    if (bx) bx.innerHTML = MAPA.fogAb ? mapaNevoaCaixaHTML() : '';
    desenhaBarraDaMesa();
    desenhaMapaNevoa();
  },
  mpfogon(b) {
    const F = nevoaValida();
    F.on = b.checked;
    desenhaMapaNevoa();
    desenhaMapaTokens();
    mapaNevoaSalva();
  },
  mpfogf(b) {
    MAPA.fogFer[b.dataset.k] = b.dataset.v;
    const bx = $('#mpFogBox');
    if (bx) bx.innerHTML = mapaNevoaCaixaHTML();
  },
  mpfogtudo(b) {
    const F = nevoaValida();
    F.bits.fill(+b.dataset.v);
    if (!F.on) {
      F.on = true;
      const bx = $('#mpFogBox');
      if (bx) bx.innerHTML = mapaNevoaCaixaHTML();
    }
    desenhaMapaNevoa();
    desenhaMapaTokens();
    mapaNevoaSalva();
  },
  async mptokmon(botao) {
    const h = CRIACOES[botao.dataset.id];
    if (!h) return;
    return tokenMonstroCria(botao, h);
  },
  mpmonver(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token || !token.dados || !token.dados.mon) return;
    const m = { ...monstroVazio(), ...token.dados.mon, at: { ...monstroVazio().at, ...(token.dados.mon.at || {}) } };
    m.id = 'tk_' + token.id;
    monstrosMostrados[m.id] = m;
    const info = infoDoToken(token);
    abreJanela(
      (usosDoToken(token) && Object.keys(usosDoToken(token)).length
        ? `<button class="btn sm ghost" data-a="mondesc" data-v="${esc(token.id)}" style="float:right">🌙 Recuperar usos</button>`
        : '') +
        (info.pv
          ? `<p class="mute" style="margin:0 0 6px">No mapa: <b>PV ${info.pv[0]}/${info.pv[1]}</b>${info.temp ? ' +' + info.temp + ' temp.' : ''}</p>`
          : '') +
        chefeNaMesaHTML(token) + // mod/mesa/160
        `${fichaDoMonstroHTML({ ...m, nome: info.nome })}<div class="row" style="justify-content:flex-end;margin-top:14px">` +
        `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  },
  mpdano(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    let quanto = Math.max(0, +$('#mp-q').value || 0);
    if (!quanto) return;
    {
      const tp = ($('#mp-qt') || {}).value || '',
        q = danoDepoisDasDefesas(defesasDoToken(token), tp, quanto);
      if (q.txt) avisaNaMesa(esc(infoDoToken(token).nome) + ': ' + quanto + ' de ' + tp + ' → ' + q.v + ' (' + esc(q.txt) + ')');
      quanto = q.v;
      if (!quanto) return;
    }
    const dados = token.dados || {};
    let tmp = +dados.temp || 0;
    const u = Math.min(tmp, quanto);
    tmp -= u;
    quanto -= u;
    const caiuPara = Math.max(0, (+dados.hp || 0) - quanto);
    const fase = +dados.hp > 0 ? faseQueVira(token, caiuPara) : -1; // chefe com outra fase (mod/mesa/160)
    const hp = fase >= 0 ? Math.max(1, caiuPara) : caiuPara;
    const cond = [...(dados.cond || [])];
    if (hp === 0 && !cond.includes('inconsciente') && !cond.includes('morto') && !dados.mon) cond.push('inconsciente');
    salvaDadosDoToken(token, { hp, temp: tmp, cond });
    if (fase >= 0) viraFase(token, fase);
    registraNoResumo({ tok: token.id, v: quanto + u, s: null, ko: (+dados.hp || 0) > 0 && hp === 0 });
  },
  mpcura(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const v = Math.max(0, +$('#mp-q').value || 0);
    if (!v) return;
    const d = token.dados || {};
    const hp = Math.min(+d.max || 9999, (+d.hp || 0) + v);
    salvaDadosDoToken(token, { hp, cond: (d.cond || []).filter(k => !(k === 'inconsciente' && hp > 0)) });
  },
  mpcond(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token) return;
    const d = token.dados || {},
      condicao = botao.dataset.v,
      c = [...(d.cond || [])];
    const i = c.indexOf(condicao);
    if (i >= 0) c.splice(i, 1);
    else c.push(condicao);
    let ef = {};
    if (i >= 0 && efeitosDoToken(token).some(e => (e.cond || []).includes(condicao))) {
      const lista = efeitosDoToken(token)
        .map(e => ({ ...e, cond: (e.cond || []).filter(z => z !== condicao) }))
        .filter(e => (e.cond || []).length || e.per || e.aa || e.ac || e.sm || efeitoTemNumero(e));
      ef = { efs: lista.length ? lista : undefined };
    }
    salvaDadosDoToken(token, { cond: c, ...ef, ...(condicao === 'exausto' ? { exa: i >= 0 ? undefined : 1 } : {}) });
  },
  mpexa(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token) return;
    const e = Math.max(1, Math.min(6, (+(token.dados || {}).exa || 1) + +botao.dataset.v));
    salvaDadosDoToken(token, { exa: e, ...(e === 6 ? { cond: [...new Set([...((token.dados || {}).cond || []), 'morto'])] } : {}) });
    if (e === 6) avisaNaMesa('💀 ' + esc(infoDoToken(token).nome) + ' chegou a 6 níveis de exaustão e morre.');
  },
  mpalt(botao) {
    const token = MAPA.toks.get(botao.dataset.id);
    if (!token || !podeMexerNoToken(token) || !podeAndar(token)) return;
    const m = +gradeDoMapa().m || 1.5;
    alturaMuda(token, Math.max(0, Math.min(300, alturaDe(token) + m * +botao.dataset.v)));
  },
  altok() {
    const a = COMBATE.alt;
    COMBATE.alt = null;
    fechaJanela();
    const t = a && MAPA.toks.get(a.t);
    if (t) alturaMuda(t, a.v, true);
  },
  mpcai(b) {
    const token = MAPA.toks.get(b.dataset.id);
    if (!token || !podeMexerNoToken(token)) return;
    const a = alturaDe(token),
      q = Math.min(20, Math.floor(a / 3));
    if (!a) return;
    const imu = imuneCondicao(token, 'caido');
    if (montariaDe(token)) desmontar(token, { cai: 1, noChao: 1 }); // cai da sela
    salvaDadosDoToken(token, { alt: undefined, ...(q && !imu ? { cond: [...new Set([...((token.dados || {}).cond || []), 'caido'])] } : {}) });
    if (q) {
      const rolagem = rolaExpressao(q + 'd6');
      mostraRolagem({ label: infoDoToken(token).nome + ' · Queda de ' + textoEmMetros(a), total: rolagem.total, det: rolagem.det + ' de concussão' });
      publicaNaMesa({ label: infoDoToken(token).nome + ' · Queda de ' + textoEmMetros(a), total: rolagem.total, det: rolagem.det + ' de concussão' });
      aplicaDanoDe(SEM_AUTOR, token.id, rolagem.total, 'concussão', 'Queda', false, true);
    } else avisaNaMesa(esc(infoDoToken(token).nome) + ' desceu ao chão.');
    desenhaMapaTokens();
  },
  mpforma(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    salvaDadosDoToken(t, { forma: (t.dados || {}).forma ? undefined : 1 });
  },
  mpsec() {
    mesaSecreto = !mesaSecreto;
    desenhaBarraDaMesa();
    mostraRolagem({
      label: 'Rolagens',
      total: mesaSecreto ? '🤫' : '🎲',
      det: mesaSecreto
        ? SESSAO && SESSAO.souMestre
          ? 'Escondidas: só você vê as suas rolagens.'
          : 'Escondidas: só você e o mestre veem.'
        : 'Suas rolagens voltam a aparecer para a mesa.'
    });
  },
  mparea() {
    const on = !MAPA.areaAb;
    fechaFerramentas('areaAb');
    MAPA.areaAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = MAPA.areaAb ? mapaAreaCaixaHTML() : '';
    desenhaBarraDaMesa();
  },
  areaf(b) {
    MAPA.areaF = b.dataset.v;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = mapaAreaCaixaHTML();
  },
  areacor(b) {
    MAPA.areaCor = b.dataset.v;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = mapaAreaCaixaHTML();
  },
  arealimpa(b) {
    const todas = b.dataset.v === 'todas' && SESSAO.souMestre;
    const L = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'area' && (todas || o.dono === usuarioLogado.id)).map(o => o.id);
    anotaDesfazer('áreas apagadas', () => apagaObjetos(L));
    avisaApagado(L.length, 'Área apagada.', 'áreas apagadas.');
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  arearm(b) {
    anotaDesfazer('área apagada', () => apagaObjetos(b.dataset.v));
    avisaApagado(1, 'Área apagada.');
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  mpficha() {
    FICHA_RAPIDA.ab ? fechaFichaRapida() : abreFichaRapida();
  },
  async aoeok(botao) {
    const area = MAPA.aoe;
    if (!area) return;
    const alvos = alvosDaArea();
    if (!alvos.length && !area.z && !area.zmov) return;
    const longe = areaPassaDoAlcance(area); // mod/mesa/100
    if (longe)
      return mostraAviso('Longe demais: o ponto está a ' + metrosEscritosNaMira(longe) + ' e o alcance é ' + metrosEscritosNaMira(+area.alcance) + '.');
    if (area.zmov) {
      await moveZona(area);
      return;
    }
    // o preço (ação, granada, munição) só sai agora, com o lugar escolhido; sem poder pagar, a mira continua aberta (mod/ficha/224)
    if (area.paga && !area.paga_) return area.paga(area, () => ((area.paga_ = 1), act.aoeok(botao)));
    botao.disabled = true;
    setTimeout(() => devolveArea(area), 50);
    criaZonaDaMagia(area, alvos);
    try {
      fxArea(area, (area.dano && area.dano.tipo) || area.nome);
    } catch (e) {}
    MAPA.alvos = new Set(alvos.map(t => t.id));
    MAPA.aoe = null;
    desenhaAreaCaixa();
    desenhaMapaObjetos();
    desenhaMapaTokens();
    desenhaBarraDaMesa();
    if (area.z && (!alvos.length || !area.sv || area.z.semSv)) {
      MAPA.alvos = new Set();
      desenhaMapaTokens();
      desenhaBarraDaMesa();
      mostraRolagem({ label: area.nome, total: '🌀', det: 'Área criada. ' + esc(zonaTexto(area.z)) });
      return;
    }
    if (area.depois) return area.depois(alvos, area);
    if (area.sv) {
      await pedeSalvaguardaDaArea(area, alvos);
    } else
      mostraRolagem({
        label: area.nome,
        total: '🎯 ' + alvos.length,
        det: alvos.length + ' alvo(s) marcados: ' + alvos.map(t => esc(nomeVisto(t))).join(', ')
      });
  },
  aoeanel() {
    const area = MAPA.aoe;
    if (!area || !area.anel) return;
    const mm = +gradeDoMapa().m || 1.5,
      celula = tamanhoDaCelula();
    if (area.f === 'linha') {
      area.f0 = { f: 'linha', L: area.L, W: area.W };
      area.f = 'circ';
      area.L = (area.anel / mm) * celula;
      area.W = 0;
      const cx = area.a ? area.a.x : centroDaTela().x,
        cy = area.a ? area.a.y : centroDaTela().y;
      area.a = { x: cx, y: cy };
      area.b = { x: cx + area.L, y: cy };
    } else {
      area.f = 'linha';
      area.L = area.f0.L;
      area.W = area.f0.W;
      area.fix = false;
      area.b = { x: area.a.x + area.L, y: area.a.y };
    }
    desenhaAreaCaixa();
    desenhaMapaObjetos();
  },
  async aoesem() {
    const area = MAPA.aoe;
    if (!area) return;
    MAPA.aoe = null;
    desenhaAreaCaixa();
    desenhaMapaObjetos();
    devolveArea(area);
    if (area.sv && MAPA.alvos && MAPA.alvos.size) {
      const ok = await pedeSalvaguarda({
        mg: area.mg,
        at: area.sv,
        cd: area.cd,
        nome: area.nome,
        dano: area.dano || null,
        cond: area.cond || null,
        ef: area.ef || null
      });
      if (ok) mostraRolagem({ label: area.nome, total: '🛡', det: 'Salvaguarda pedida aos ' + MAPA.alvos.size + ' alvo(s) marcados.' });
    } else
      mostraRolagem({
        label: area.nome,
        total: area.sv ? 'CD ' + area.cd : '✦',
        det: area.sv
          ? 'Sem área: marque os alvos com 🎯 e use 🛡 Pedir salvaguarda (CD ' +
            area.cd +
            ', ' +
            NOME_DO_ATRIBUTO[area.sv] +
            ').' +
            (area.dano ? ' Dano: ' + esc(area.dano.expr) + '.' : '')
          : 'Conjurada sem área.'
      });
  },
  aoecancela() {
    const A = MAPA.aoe;
    MAPA.aoe = null;
    desenhaAreaCaixa();
    desenhaMapaObjetos();
    devolveArea(A, true);
    if (A && A.estorna) {
      A.estorna();
      mostraRolagem({ label: A.nome, total: '↩', det: 'Cancelado. O que tinha sido gasto foi devolvido.' });
    }
  },
  mppiscaroff(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    salvaDadosDoToken(t, { piscar: undefined, ...(t.dados && t.dados.piscarEt ? { plano: undefined, piscarEt: undefined } : {}) });
  },
  mpseltool() {
    if (MAPA.selTool) desligaSelecao();
    else ligaSelecao();
  },
  mpselmenu() {
    MAPA.selMenu = true;
    desenhaBarraDaMesa();
  },
  mpselforma(botao) {
    MAPA.selForma = botao.dataset.v;
    try {
      localStorage.selForma = MAPA.selForma;
    } catch (e) {}
    recolheMenuDaSelecao(true); // o próximo passo é no mapa
    mudouSelecao();
  },
  mpselmodo(botao) {
    MAPA.selModo = botao.dataset.v;
    desenhaBarraDaMesa();
  },
  mpselpega(botao) {
    MAPA.selPega = botao.dataset.v;
    desenhaBarraDaMesa();
  },
  mpselpronta(botao) {
    escolhePronta(botao.dataset.v);
  },
  mselbarra() {
    if (!SESSAO.souMestre) return;
    const T = selecaoItens().T.filter(t => !t.membro);
    const v = !T.every(t => t.dados && t.dados.barra);
    T.forEach(t => salvaDadosDoToken(t, { barra: v ? true : undefined }));
    mostraRolagem({
      label: 'Barra de vida',
      total: v ? '❤' : '—',
      det: v ? T.length + ' token(s): os jogadores veem a barra, sem números.' : 'Barra escondida dos jogadores.'
    });
  },
  auracria(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const n = $('#au-n').value.trim() || 'Aura',
      r = Math.max(0.5, +$('#au-r').value || 3),
      cor = $('#au-c').value,
      sv = Math.max(0, +$('#au-s').value || 0),
      res = $('#au-d').value;
    fechaJanela();
    const L = [...((token.dados || {}).auras || [])];
    L.push({ n, r, cor, sv, ...(res ? { res } : {}) });
    salvaDadosDoToken(token, { auras: L });
  },
  auraautoon(b) {
    const tk = MAPA.toks.get(b.dataset.v);
    if (tk) salvaDadosDoToken(tk, { auraAutoOff: undefined });
  },
  mselcopia(botao) {
    copiaTokens(botao);
  },
  mseldup(botao) {
    duplicaTokens(botao);
  },
  mpcola() {
    MAPA.grp = null;
    colaTokens();
  },
  mselimpa() {
    MAPA.msel = new Set();
    desenhaSelecao();
  },
  mselalvo() {
    const { T } = selecaoItens();
    marcaAlvos(T.map(t => t.id));
    mostraRolagem({ label: 'Alvos', total: '🎯 ' + T.length, det: T.map(t => esc(nomeVisto(t))).join(', ') });
  },
  mselsv() {
    act.mselalvo();
    setTimeout(() => act.svnovo(), 0);
  },
  async mselini() {
    if (!SESSAO.souMestre) return;
    MAPA._iniSo = new Set(selecaoItens().T.map(t => t.id));
    try {
      await act.inimapa();
    } finally {
      MAPA._iniSo = null;
    }
    MAPA.iniAb = true;
    desenhaIniciativa();
  },
  async mselocul() {
    if (!SESSAO.souMestre) return;
    const { T, O } = selecaoItens();
    const v = !T.concat(O).every(x => x.oculto);
    for (const t of T) {
      const r = await gravaColunasDoToken(t.id, { oculto: v });
      if (!(r && r.error)) t.oculto = v;
    }
    for (const o of O) gravaObjeto({ ...o, oculto: v });
    desenhaMapaTokens();
    desenhaSelecao();
    mostraRolagem({ label: 'Seleção', total: v ? '🙈' : '👁', det: v ? 'Ocultos dos jogadores.' : 'Visíveis para os jogadores.' });
  },
  async mselrm(b) {
    const { T, O } = selecaoItens(),
      token = T.filter(podeMexerNoToken),
      ob = O.filter(podeMexerNoObjeto);
    if (ob.length) {
      anotaDesfazer('objetos apagados', () => apagaObjetos(ob.map(o => o.id)));
      if (!token.length) avisaApagado(ob.length, 'Objeto apagado.', 'objetos apagados.');
    }
    MAPA.msel = new Set();
    MAPA.sel = null;
    desenhaSelecao();
    if (token.length) await tokenApagar(token.map(t => t.id));
    else {
      desenhaMapaTokens();
      desenhaBarraDaMesa();
    }
  },
  mpsubvolta() {
    fechaPaineis();
    desenhaBarraDaMesa();
  },
  mpgrp(b) {
    const n = MAPA.grp === b.dataset.v ? null : b.dataset.v;
    if (MAPA.selTool) desligaSelecao(true);
    fechaPaineis();
    MAPA.grp = n;
    if (MAPA.grp && (MAPA.sel || MAPA.selO)) {
      MAPA.sel = null;
      MAPA.selO = null;
      MAPA.selH = '';
      desenhaMapaTokens();
    }
    desenhaBarraDaMesa();
  },
  dsfvai() {
    const u = horizonteUltimo();
    if (u) u.fn();
    else avisaNaMesa('↶ Nada para desfazer.');
  },
  obvolta() {
    if (!desfazObjeto()) avisaNaMesa('↶ Nada para desfazer no mapa.');
  },
  dsfhist() {
    desfazerJanela();
  },
  dsfrefaz() {
    const r = refazerPendente;
    if (!r) return;
    refazerPendente = null;
    r.fn();
    const b = $('#undoBar');
    if (b) b.classList.remove('on');
  },
  dsfate(b) {
    fechaJanela();
    desfazerVolta(+b.dataset.v || 1);
  },
  inicfg() {
    MAPA.iniCfg = !MAPA.iniCfg;
    desenhaIniciativa();
  },
  initab(b) {
    MAPA.iniTab = b.dataset.v;
    desenhaIniciativa();
  },
  inimais() {
    MAPA.iniMais = !MAPA.iniMais;
    desenhaIniciativa();
  },
  iniaddab() {
    MAPA.iniAdd = !MAPA.iniAdd;
    desenhaIniciativa();
    const n = $('#ini-n');
    if (n) n.focus();
  },
  inifoca(b) {
    mapaFoca(MAPA.toks.get(b.dataset.id));
  },
  mpini() {
    MAPA.iniAb = !MAPA.iniAb;
    MAPA.iniCfg = false;
    desenhaIniciativa();
    if (MAPA.iniAb && !OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    desenhaBarraDaMesa();
  },
  inimeu() {
    const dadosDoMembro = fichaDoMembro(usuarioLogado.id);
    if (!dadosDoMembro.c) return;
    if (SESSAO && mesaEhCyberpunk(SESSAO)) {
      if (!SESSAO.souMestre && combateTravado() && !iniciativaAberta()) {
        avisaNaMesa('A iniciativa abre quando o mestre ativar o modo combate.');
        return;
      }
      if (!SESSAO.souMestre && iniciativaLigada() && combateTravado() && entradasDaIniciativa().some(e => e.dados.u === usuarioLogado.id)) {
        avisaNaMesa('O combate já começou: a iniciativa não pode mais ser rolada de novo.');
        return;
      }
      const token = meuTokenNaCena() || { id: '', membro: usuarioLogado.id, dados: {} },
        X = cpIniciativaToken(token);
      if (!X) return;
      if (!token.id) X.o.dados.tok = null;
      gravaObjeto(X.o).then(() => desenhaIniciativa());
      mostraRolagem({ label: 'Iniciativa', total: X.R_.v, det: X.R_.det });
      return;
    }
    if (!SESSAO.souMestre && combateTravado() && !iniciativaAberta()) {
      avisaNaMesa('A iniciativa abre quando o mestre ativar o modo combate.');
      return;
    }
    if (!SESSAO.souMestre && iniciativaLigada() && combateTravado() && entradasDaIniciativa().some(e => e.dados.u === usuarioLogado.id)) {
      avisaNaMesa('O combate já começou: a iniciativa não pode mais ser rolada de novo.');
      return;
    }
    const f = dadosDoMembro.f,
      c = dadosDoMembro.c,
      R_ = rolaIniciativa(c.ini, c.iniVant, meuTokenNaCena()),
      tok = [...MAPA.toks.values()].find(t => t.membro === usuarioLogado.id);
    mostraRolagem({ label: 'Iniciativa · ' + (f.nome || meuApelido()), total: R_.v, det: R_.det });
    gravaObjeto({
      id: 'ie-' + SESSAO.id + '-' + usuarioLogado.id,
      tipo: 'ie',
      dono: usuarioLogado.id,
      dados: { n: f.nome || meuApelido(), v: R_.v, d: c.m.des, tok: tok ? tok.id : null, u: usuarioLogado.id }
    });
  },
  veztok(b) {
    MAPA.vezTok = b.dataset.v;
    const token = MAPA.toks.get(b.dataset.v);
    if (token && !iniciativaLigada()) return;
    desenhaIniciativa();
    if (token) mapaFoca(token);
  },
  async inimapa() {
    if (!SESSAO.souMestre) return;
    const ja = new Set(entradasDaIniciativa().flatMap(e => [e.dados.tok || 'u:' + e.dados.u, ...(e.dados.toks || [])]));
    let criadas = 0;
    const out = [],
      grp = regraMarcada('grp'),
      gs = new Map();
    for (const token of MAPA.toks.values()) {
      if (MAPA._iniSo && !MAPA._iniSo.has(token.id)) continue;
      if (quemLevaNaVez(token) || ((token.dados || {}).montDe && !token.membro)) continue; // a montaria joga na vez do dono
      if (token.membro) {
        if (ja.has('u:' + token.membro) || ja.has(token.id)) continue;
        const X = iniciativaDoToken(token);
        if (X) out.push(X.o);
      } else {
        if (ja.has(token.id)) continue;
        if (grp && (token.dados || {}).mon) {
          const k = nomeDoGrupo(token) + '|' + !!token.oculto + '|' + ladoDe(token);
          (gs.get(k) || gs.set(k, []).get(k)).push(token);
        } else out.push(iniciativaDoToken(token).o);
      }
    }
    for (const [k, tokens] of gs) {
      const b = nomeDoGrupo(tokens[0]),
        e = entradasDaIniciativa().find(x => x.dados.gn === k);
      if (e) {
        const ids = [...new Set([...(e.dados.toks || [e.dados.tok]), ...tokens.map(t => t.id)])];
        out.push({ ...e, dados: { ...e.dados, toks: ids, n: textoDoGrupo(b, ids.length) } });
        continue;
      }
      const o = iniciativaDoToken(tokens[0]).o;
      if (tokens.length > 1 || grp) {
        o.dados.gn = k;
        o.dados.toks = tokens.map(t => t.id);
        o.dados.n = tokens.length > 1 ? textoDoGrupo(b, tokens.length) : o.dados.n;
      }
      out.push(o);
    }
    for (const o of out) {
      if (await gravaObjeto(o)) criadas++;
    }
    mostraRolagem({
      label: 'Iniciativa',
      total: criadas ? '+' + criadas : '—',
      det: criadas ? criadas + ' entraram na iniciativa.' : 'Todos os tokens do mapa já estão na lista.'
    });
  },
  async initok(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token || !podeMexerNoToken(token) || OBJETOS_DA_MESA.initOcup) return;
    OBJETOS_DA_MESA.initOcup = true;
    try {
      if (!OBJETOS_DA_MESA.last) await carregaObjetosDaMesa();
      if (entradaDoToken(token)) {
        desenhaIniciativa();
        return;
      }
      const X = iniciativaDoToken(token);
      if (!X) {
        avisaNaMesa('Escolha uma ficha na aba Mesa para rolar a iniciativa deste personagem.');
        return;
      }
      if (await gravaObjeto(X.o)) {
        mostraRolagem({
          label: 'Iniciativa · ' + X.o.dados.n,
          total: X.R_.v,
          det: X.R_.det + (iniciativaAberta() ? '' : '<br>Já está na lista. A ordem começa quando o mestre iniciar o combate.')
        });
        desenhaIniciativa();
      }
    } finally {
      OBJETOS_DA_MESA.initOcup = false;
    }
  },
  async initoksai(b) {
    const token = MAPA.toks.get(b.dataset.v),
      e = token && entradaDoToken(token);
    if (!e || !podeMexerNoObjeto(e) || (!SESSAO.souMestre && iniciativaLigada())) return;
    const g = tiraDoGrupo(e, [token.id]);
    if (g) await gravaObjeto(g);
    else await tiraDaIniciativa([e.id]);
    desenhaIniciativa();
  },
  iniadd() {
    const n = $('#ini-n').value.trim().slice(0, 40),
      v = $('#ini-v').value;
    if (!n || v === '') return;
    gravaObjeto({ id: 'ie-x' + uid(), tipo: 'ie', dados: { n, v: +v || 0, d: 0, tok: null } });
    $('#ini-n').value = '';
    $('#ini-v').value = '';
  },
  inirm(b) {
    tiraDaIniciativa([b.dataset.v]);
  },
  andvai(b) {
    vaiAoAndar(b.dataset.v);
    abreJanela(janelaDeAndares());
  },
  andnome(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto) return;
    abreJanela(
      `<h3>Nome do andar</h3><input id="and-n" maxlength="40" value="${esc(objeto.dados.n)}" aria-label="Nome do andar">` +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">` +
        `<button class="btn" data-a="andabre">Voltar</button>` +
        `<button class="btn pri" data-a="andnomeok" data-v="${esc(objeto.id)}">Salvar</button></div>`
    );
  },
  async andleva(b) {
    const a = b.dataset.v,
      lista = [...MAPA.toks.values()].filter(t => t.membro && andarDe(t) !== a);
    for (const t of lista) await salvaDadosDoToken(t, { and: a || undefined });
    vaiAoAndar(a);
    abreJanela(janelaDeAndares());
    avisaNaMesa(lista.length ? 'O grupo está em ' + nomeDoAndar(a) + '.' : 'O grupo já estava aqui.');
  },
  async andapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.classList.add('on');
      b.textContent = 'Apagar?';
      return;
    }
    const a = b.dataset.v,
      nome = nomeDoAndar(a);
    for (const t of [...MAPA.toks.values()].filter(t => andarDe(t) === a)) await salvaDadosDoToken(t, { and: undefined });
    vaiAoAndar('');
    const ids = [...OBJETOS_DA_MESA.m.values()]
      .filter(o => (TIPOS_POR_ANDAR.includes(o.tipo) && (o.dados || {}).and === a) || (o.tipo === 'tp' && o.dados.b && o.dados.b.and === a))
      .map(o => o.id);
    andarNoDesfazer.delete(a);
    await apagaObjetos([a, ...ids]);
    abreJanela(janelaDeAndares());
    avisaNaMesa(nome + ' apagado. Os tokens dele foram para o térreo.');
  }
});
