/* ---- ações da mesa: notas, desenhos, cenas, saque, som, clima, muros, zonas, salvaguardas, montaria e imagens (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  mpnota() {
    const on = !MAPA.notaAb;
    fechaFerramentas('notaAb');
    MAPA.notaAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mapaNotaCaixaHTML() : '';
    desenhaBarraDaMesa();
  },
  desf(b) {
    MAPA.desF = b.dataset.v;
    $('#mpAreaBox').innerHTML = mapaDesCaixaHTML();
  },
  descor(b) {
    MAPA.desCor = b.dataset.v;
    if (MAPA.desF === 'bor') MAPA.desF = 'livre';
    $('#mpAreaBox').innerHTML = mapaDesCaixaHTML();
  },
  desw(b) {
    MAPA.desW = +b.dataset.v;
    $('#mpAreaBox').innerHTML = mapaDesCaixaHTML();
  },
  desoc(b) {
    MAPA.desOc = b.checked;
  },
  deslimpa(botao) {
    const todos = botao.dataset.v === 'todos' && SESSAO.souMestre;
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Confirmar?';
      return;
    }
    const L = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'des' && (todos || o.dono === usuarioLogado.id)).map(o => o.id);
    anotaDesfazer('desenhos apagados', () => apagaObjetos(L));
    avisaApagado(L.length, 'Desenho apagado.', 'desenhos apagados.');
    $('#mpAreaBox').innerHTML = mapaDesCaixaHTML();
  },
  notaver(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (o) notaModal(o, false);
  },
  notasalva() {
    const o = MAPA.notaEd;
    if (!o) return;
    const t = $('#nt-t').value.trim();
    if (!t) {
      fechaJanela();
      return;
    }
    anotaDesfazer('nota', () => gravaObjeto({ ...o, oculto: $('#nt-o').checked, dados: { ...o.dados, t } }));
    fechaJanela();
    MAPA.notaEd = null;
  },
  notarm(b) {
    anotaDesfazer('nota apagada', () => apagaObjetos(b.dataset.v));
    fechaJanela();
    avisaApagado(1, 'Nota apagada.');
  },
  mpanel(b) {
    const token = MAPA.toks.get(b.dataset.id);
    if (!token) return;
    const a = [...((token.dados || {}).aneis || [])],
      c = b.dataset.v,
      i = a.indexOf(c);
    if (i >= 0) a.splice(i, 1);
    else {
      a.push(c);
      if (a.length > 3) a.shift();
    }
    salvaDadosDoToken(token, { aneis: a.length ? a : undefined });
  },
  mptrv(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (t) salvaDadosDoToken(t, { trava: (t.dados || {}).trava ? undefined : 1 });
  },
  async cenanova(botao) {
    const n = $('#cn-n').value.trim();
    botao.disabled = true;
    botao.textContent = 'Salvando…';
    if (await cenaSalva(n || 'Cena ' + (cenas().length + 1))) abreJanela(cenasJanelaHTML());
    else {
      botao.disabled = false;
      botao.textContent = 'Salvar o mapa atual';
    }
  },
  async cenaatualiza(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Substituir?';
      return;
    }
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    if (!objeto) return;
    botao.disabled = true;
    if (await cenaSalva(objeto.dados.nome, objeto.id)) abreJanela(cenasJanelaHTML());
  },
  cenacarrega(botao) {
    const cena = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    if (!cena) return;
    MAPA.viagem = novaViagem(cena);
    abreJanela(`<div id="viagem" class="viagem">${viagemHTML()}</div>`);
  },
  async viaja(botao) {
    const viagem = MAPA.viagem;
    if (!viagem) return;
    botao.disabled = true;
    await cenaCarrega(viagem.cena, viagem);
    botao.disabled = false;
  },
  chegafim() {
    encerraChegada();
  },
  async trazdefora(botao) {
    botao.disabled = true;
    await trazDeFora(botao.dataset.v);
    abreJanela(cenasJanelaHTML());
  },
  async cenarm(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Apagar?';
      return;
    }
    await apagaObjetos([botao.dataset.v, ...[...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cand' && o.dados.c === botao.dataset.v).map(o => o.id)]);
    abreJanela(cenasJanelaHTML());
  },
  mptokbib(botao) {
    const criacao = CRIACOES[botao.dataset.id];
    if (!criacao) return;
    const quantos = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    botao.disabled = true;
    novoToken(
      {
        dono: usuarioLogado.id,
        nome: criacao.nome,
        cor: criacao.cor || null,
        img: imagemSegura(criacao.img) || null,
        img2: imagemSegura(criacao.img2) || null,
        tam: +criacao.tam || 1,
        oculto: !!($('#tk-o') && $('#tk-o').checked),
        dados: {
          ...(criacao.dados || {}),
          ...(+criacao.pv ? { hp: +criacao.pv, max: +criacao.pv } : {}),
          ...(criacao.ca !== '' && criacao.ca != null ? { ca: +criacao.ca } : {}),
          cond: [],
          pub: !SESSAO.souMestre
        }
      },
      quantos
    ).then(ok => {
      if (ok) fechaJanela();
      else botao.disabled = false;
    });
  },
  mptoksalva(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const info = infoDoToken(token),
      dados = { ...(token.dados || {}) };
    delete dados.cond;
    delete dados.efs;
    delete dados.eco;
    delete dados.mu;
    delete dados.zt;
    delete dados.exa;
    delete dados.forma;
    delete dados.trava;
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tok',
      pasta: dados.mon ? 'Monstros' : 'Geral',
      nome: info.nome0 || info.nome,
      img: MAPA.imgs[token.id] || '',
      img2: MAPA.imgs2[token.id] || '',
      cor: token.cor || '',
      tam: +token.tam || 1,
      pv: +dados.max || '',
      ca: dados.ca ?? '',
      dados: dados,
      updatedAt: Date.now()
    };
    gravaCriacoes();
    enviaCriacao(id);
    abreJanela(
      tokenBibliotecaEditorHTML(id)
        .replace(
          '<h3>Editar token</h3>',
          '<h3>⭐ Guardado na biblioteca</h3><p class="mute" style="font-size:13px;margin:0 0 ' + '8px">Escolha a pasta e ajuste o que quiser.</p>'
        )
        .replace('data-a="mptoknovo">Voltar', 'data-a="fechamodal">Fechar')
    );
  },
  sqadd() {
    leFormularioDeSaque();
    MAPA.sqItens.push({ n: '', q: 1 });
    abreJanela(saqueModalHTML());
  },
  sqrm(b) {
    leFormularioDeSaque();
    MAPA.sqItens.splice(+b.dataset.v, 1);
    if (!MAPA.sqItens.length) MAPA.sqItens.push({ n: '', q: 1 });
    abreJanela(saqueModalHTML());
  },
  async sqenvia(botao) {
    leFormularioDeSaque();
    const itens = MAPA.sqItens
        .filter(x => x.n.trim())
        .map(x => {
          const n = x.n.trim().slice(0, 80),
            k = (saqueItensDoSistema().find(([, item]) => item.n.toLowerCase() === n.toLowerCase()) || [])[0];
          return { n, q: Math.max(1, Math.min(999, +x.q || 1)), k: k || '' };
        }),
      po = Math.max(0, +$('#sq-po').value || 0);
    const xp = Math.max(0, Math.trunc(+($('#sq-xp') || {}).value || 0)),
      jogadores = membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre && m.ficha_id);
    if (xp && jogadores.length) {
      botao.disabled = true;
      const q = Math.floor(xp / jogadores.length),
        X = { ...((SESSAO.tema || {}).xp || {}) };
      jogadores.forEach(m => (X[m.user_id] = xpDe(m.user_id) + q));
      if (await gravaRegras({ xp: X }))
        publicaNaMesa({ label: 'Experiência', total: '+' + comMilhar(q) + ' XP', det: 'Para cada um dos ' + jogadores.length + ' personagens.' });
      $('#sq-xp').value = '';
      botao.disabled = false;
      if (!itens.length && !po) {
        mostraRolagem({ label: 'Experiência', total: '+' + comMilhar(q) + ' XP', det: 'Para cada personagem.' });
        return;
      }
    }
    if ($('#sq-p').value === 'div' && (itens.length || po)) {
      if (!jogadores.length) {
        $('#sq-st').textContent = 'Ninguém da mesa tem personagem escolhido ainda.';
        return;
      }
      botao.disabled = true;
      const nome = $('#sq-n').value.trim().slice(0, 40) || 'Saque',
        ts = Date.now(),
        partes = divideMoedas(po, jogadores.length),
        lista = [
          ...(po
            ? jogadores
                .map((m, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nome + ': sua parte', para: m.user_id, itens: [], po: partes[i], ts } }))
                .filter(o => o.dados.po > 0)
            : []),
          ...itens.map((x, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nome, para: 'todos', itens: [x], po: 0, ts: ts - i - 1 } }))
        ];
      if (await gravaVariosObjetos(lista)) {
        MAPA.sqItens = [{ n: '', q: 1 }];
        MAPA.sqF = {};
        abreJanela(saqueModalHTML());
        mostraRolagem({
          label: 'Saque dividido',
          total: po ? partes[partes.length - 1] + (partes[0] !== partes[partes.length - 1] ? ' ou ' + partes[0] : '') + ' ' + saqueMoeda() : '🎁',
          det: (po ? 'Para cada um dos ' + jogadores.length + ' personagens.' : '') + (itens.length ? ' Cada item fica com quem pegar primeiro.' : '')
        });
      } else botao.disabled = false;
      return;
    }
    if (!itens.length && !po) {
      $('#sq-st').textContent = 'Coloque pelo menos um item ou ouro.';
      return;
    }
    botao.disabled = true;
    const ok = await gravaObjeto({
      id: 'sq' + uid(),
      tipo: 'saque',
      dados: { nome: $('#sq-n').value.trim().slice(0, 60) || 'Saque', para: $('#sq-p').value, itens, po, ts: Date.now() }
    });
    if (ok) {
      MAPA.sqItens = [{ n: '', q: 1 }];
      MAPA.sqF = {};
      abreJanela(saqueModalHTML());
      mostraRolagem({ label: 'Saque', total: '🎁', det: 'Saque enviado.' });
    } else botao.disabled = false;
  },
  sqapaga(b) {
    const ids = [b.dataset.v, ...quemPegouSaque(b.dataset.v).map(o => o.id)];
    apagaObjetos(ids);
    setTimeout(() => abreJanela(saqueModalHTML()), 50);
  },
  async sqpega(botao) {
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    if (!objeto) return;
    const fid = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id,
      ficha = fid && fichas[fid];
    if (!ficha) {
      mostraRolagem({ label: 'Saque', total: '—', det: 'Escolha o seu personagem na sessão (topo da página) para receber o saque.' });
      return;
    }
    if (objeto.dados.para === 'todos' && quemPegouSaque(objeto.id).length) {
      mostraRolagem({ label: 'Saque', total: '—', det: 'Alguém já pegou esse saque.' });
      saqueRecebeJanela();
      return;
    }
    botao.disabled = true;
    const ok = await gravaObjeto({
      id: 'sqok-' + objeto.id + '-' + usuarioLogado.id,
      tipo: 'sqok',
      dono: usuarioLogado.id,
      dados: { sq: objeto.id, ts: Date.now() }
    });
    if (!ok) {
      botao.disabled = false;
      return;
    }
    ficha.itens = ficha.itens || [];
    (objeto.dados.itens || []).forEach(item => {
      const q = Math.max(1, +item.q || 1);
      if (item.k && TALENTOS_E_ITENS.I[item.k]) {
        for (let i = 0; i < q; i++) adicionaItem(ficha, item.k);
      } else ficha.itens.push({ k: '', n: item.n, q, kg: 0, eq: false, sint: false, max: 0, cg: 0 });
    });
    ficha.moedas = ficha.moedas || { pc: 0, pp: 0, po: 0 };
    ficha.moedas.po = (+ficha.moedas.po || 0) + (+objeto.dados.po || 0);
    salvaFicha(ficha);
    mostraRolagem({ label: 'Saque · ' + (ficha.nome || ''), total: '🎁', det: 'Foi para o inventário: ' + saqueItensTexto(objeto.dados) });
    setTimeout(saqueRecebeJanela, 400);
  },
  mpamb() {
    if (!SESSAO.souMestre) return;
    if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    abreJanela(ambienteJanelaHTML());
  },
  ambtab(b) {
    MAPA.ambTab = b.dataset.v;
    abreJanela(ambienteJanelaHTML());
  },
  somver() {
    if (!SESSAO.souMestre) {
      abreJanela(
        `<h3>🎵 Música da mesa</h3>${somHTML()}<div class="row" style="justify-content:flex-end;margin-top:12px">` +
          `<button class="btn" data-a="fechamodal">Fechar</button></div>`
      );
      return;
    }
    MAPA.ambTab = 'som';
    abreJanela(ambienteJanelaHTML());
  },
  somok() {
    MUSICA.ok = true;
    MUSICA.cur = null;
    somAplica();
    fechaJanela();
    desenhaBarraDaMesa();
  },
  somadd() {
    const u = $('#som-u').value.trim(),
      o = objetoDeAmbiente('som'),
      d = { lista: [], i: 0, play: false, loop: true, ...((o && o.dados) || {}) },
      n = $('#som-n').value.trim() || 'Faixa ' + (d.lista.length + 1);
    if (!/^https?:\/\//i.test(u)) {
      $('#som-u').focus();
      return;
    }
    d.lista = [...d.lista, { n: n.slice(0, 60), src: u.slice(0, 500) }];
    gravaObjeto({ id: 'som-' + SESSAO.id, tipo: 'som', dados: d }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somrm(botao) {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    const d = { ...o.dados },
      i = +botao.dataset.v;
    d.lista = d.lista.filter((_, k) => k !== i);
    if (d.play && +d.i === i) d.play = false;
    else if (+d.i > i) d.i--;
    gravaObjeto({ ...o, dados: d }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somplay(botao) {
    MUSICA.ok = true;
    const o = objetoDeAmbiente('som');
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, i: +botao.dataset.v, play: true, t0: Date.now(), pos: 0 } }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somstop() {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, play: false } }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somloop(botao) {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    const d = o.dados,
      pos = d.play ? (+d.pos || 0) + (Date.now() - (+d.t0 || Date.now())) / 1000 : 0;
    gravaObjeto({ ...o, dados: { ...d, loop: botao.checked, t0: Date.now(), pos } });
  },
  sommudo() {
    MUSICA.mudo = !MUSICA.mudo;
    somVolumeAplica();
    const b = document.querySelector('[data-a=sommudo]');
    if (b) b.textContent = MUSICA.mudo ? '🔇 Mudo' : '🔊';
    desenhaBarraDaMesa();
  },
  grupodesc(b) {
    const tipo = ['curto', 'longo', 'dia'].includes(b.dataset.v) ? b.dataset.v : 'curto';
    descansoDoGrupo(tipo);
  },
  async grupodescaplica(botao) {
    fechaJanela();
    const ficha = minhaFicha();
    if (!ficha) return;
    idDaFichaAberta = ficha.id; // o descanso age na ficha aberta (F())
    /* Cyberpunk: um dia de descanso (cpr-abas/025); nunca o descanso curto ou longo do D&D numa ficha de Cyberpunk */
    if (ehCpr(ficha)) {
      if (botao.dataset.v !== 'dia') return;
      await moduloCpr('cpr-abas');
      if (act.cpsDescanso) act.cpsDescanso();
      return;
    }
    if (botao.dataset.v === 'dia') return;
    if (botao.dataset.v === 'longo') act.longo();
    else act.curto();
  },
  relmais(botao) {
    const r = objetoDeAmbiente('rel');
    gravaCalendario(((r && +r.dados.min) || 480) + +botao.dataset.v).then(() => abreJanela(ambienteJanelaHTML()));
    efeitosPassamTempo(+botao.dataset.v); // efeitos de minutos e horas vencem fora do combate (060)
  },
  relsalva() {
    const hm = ($('#rel-h').value || '').trim().match(/^(\d{1,2})(?:[:h](\d{1,2}))?$/),
      h = hm ? Math.min(23, +hm[1]) : 8,
      mi = hm && hm[2] ? Math.min(59, +hm[2]) : 0,
      dia = Math.max(1, +$('#rel-d').value || 1);
    gravaObjeto({
      id: 'rel-' + SESSAO.id,
      tipo: 'rel',
      dados: {
        min: (dia - 1) * 1440 + h * 60 + mi,
        ano: +$('#rel-a').value || 1,
        dm: Math.max(1, +$('#rel-dm').value || 30),
        meses: $('#rel-m').value.trim() || MESES_PADRAO
      }
    }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  relrm() {
    apagaObjetos('rel-' + SESSAO.id).then(() => abreJanela(ambienteJanelaHTML()));
  },
  climaset(b) {
    const o = objetoDeAmbiente('clima');
    gravaObjeto({ id: 'clima-' + SESSAO.id, tipo: 'clima', dados: { i: 2, ...((o && o.dados) || {}), t: b.dataset.v } }).then(() =>
      abreJanela(ambienteJanelaHTML())
    );
  },
  climai(b) {
    const o = objetoDeAmbiente('clima');
    gravaObjeto({ id: 'clima-' + SESSAO.id, tipo: 'clima', dados: { t: 'nenhum', ...((o && o.dados) || {}), i: +b.dataset.v } }).then(() =>
      abreJanela(ambienteJanelaHTML())
    );
  },
  mptab() {
    abreJanela(tabelaJanelaHTML());
  },
  tabnova() {
    fechaJanela();
    location.hash = '#oficina';
    setTimeout(() => {
      tipoNaOficina = 'tab';
      desenhaOficina();
      criacaoAberta = criacaoNova('tab');
      desenhaEditorDeCriacao();
    }, 200);
  },
  tabrola(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    const L = tabelaLinhas(criacao);
    if (!L.length) return;
    const total = L.reduce((a, x) => a + x.p, 0),
      sorteado = sorteiaFace(total);
    let acc = 0,
      res = L[0];
    for (const x of L) {
      acc += x.p;
      if (sorteado <= acc) {
        res = x;
        break;
      }
    }
    fechaJanela();
    const lido = leResultadoDaTabela(res.t); // mod/mesa/166
    const resultado = {
      label: 'Tabela · ' + (criacao.nome || ''),
      total: '📜',
      det: `<b style="font-size:16px">${esc(lido.frase)}</b><br>d${total} = ${sorteado}`
    };
    mostraRolagem(resultado);
    if (SESSAO) publicaNaMesa({ label: resultado.label, total: sorteado, det: 'd' + total + ' → ' + lido.frase });
    criaturasDaTabelaNoMapa(lido, resultado);
  },
  mpmur() {
    if (!SESSAO.souMestre) return;
    const on = !MAPA.murAb;
    fechaFerramentas('murAb');
    MAPA.murAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mapaMuroCaixaHTML() : '';
    if (!OBJETOS_DA_MESA.last) carregaObjetosDaMesa();
    desenhaMapaMuros();
    desenhaBarraDaMesa();
  },
  murf(b) {
    MAPA.murF = b.dataset.v;
    $('#mpAreaBox').innerHTML = mapaMuroCaixaHTML();
  },
  dinon(b) {
    gravaObjeto({ id: 'din-' + SESSAO.id, tipo: 'din', dados: { ...configDaLuz(), on: b.checked } });
  },
  dinamb(b) {
    gravaObjeto({ id: 'din-' + SESSAO.id, tipo: 'din', dados: { ...configDaLuz(), amb: b.dataset.v } }).then(() => {
      const bx = $('#mpAreaBox');
      if (bx && MAPA.murAb) bx.innerHTML = mapaMuroCaixaHTML();
    });
  },
  dinver(b) {
    MAPA.dinVerJog = b.checked;
    LUZ_DINAMICA.key = '';
    desenhaMapaTokens();
  },
  murlimpa(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Apagar paredes, portas e luzes?';
      return;
    }
    const L = [...muros(), ...luzes()].map(o => o.id);
    anotaDesfazer('paredes e luzes apagadas', () => apagaObjetos(L));
    avisaApagado(L.length, 'Parede apagada.', 'paredes, portas e luzes apagadas.');
    MAPA.murLast = null;
    $('#mpAreaBox').innerHTML = mapaMuroCaixaHTML();
  },
  porta(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o || !SESSAO.souMestre) return;
    gravaObjeto({ ...o, dados: { ...o.dados, aberta: !o.dados.aberta } });
  },
  mpalvo(b) {
    const id = b.dataset.v;
    const s = new Set(MAPA.alvos);
    s.has(id) ? s.delete(id) : s.add(id);
    marcaAlvos([...s]);
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  alvolimpa() {
    marcaAlvos([]);
  },
  zonaed(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (o && podeMexerNoObjeto(o)) abreJanela(zonaJanelaHTML(o));
  },
  zonarm(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto) return;
    const d = { ...objeto.dados };
    delete d.z;
    fechaJanela();
    gravaObjeto({ ...objeto, dados: d });
  },
  zonaok(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto) return;
    const valorDe = id => $('#' + id).value.trim(),
      on = id => [...document.querySelectorAll('#' + id + ' .chip.on')].map(x => x.dataset.v),
      quando = on('zn-w'),
      de = valorDe('zn-d'),
      cond = on('zn-k');
    if (de) {
      try {
        leExpressao(de);
      } catch (e) {
        $('#zn-st').textContent = 'Não entendi o dano. Use algo como 2d6.';
        $('#zn-d').focus();
        return;
      }
    }
    const antiga = objeto.dados.z || {},
      nova = { ...antiga, n: valorDe('zn-n') || 'Área', tr: [], dif: $('#zn-f').checked ? 1 : 0 };
    if (quando.length && (de || cond.length)) {
      const x = {
        w: quando,
        ...(de ? { dano: { expr: de, tipo: valorDe('zn-t'), metade: $('#zn-m').checked } } : {}),
        ...(cond.length ? { cond, ef: { ...(((antiga.tr || [])[0] || {}).ef || {}), src: antiga.src || null, zn: 1 } } : {})
      };
      if (valorDe('zn-s')) {
        x.sv = valorDe('zn-s');
        x.cd = +valorDe('zn-c') || 10;
      } else x.auto = 1;
      nova.tr.push(x);
      (antiga.tr || []).slice(1).forEach(y => nova.tr.push(y));
    }
    const r = Math.floor(+valorDe('zn-r'));
    if (r > 0) {
      nova.rest = r;
      nova.q = nova.q || 'ini';
      nova.anc = nova.anc || null;
    } else delete nova.rest;
    fechaJanela();
    gravaObjeto({ ...objeto, dados: { ...objeto.dados, n: nova.n, z: nova } });
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  zonamove(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v),
      dados = objeto && objeto.dados,
      z = dados && dados.z;
    if (!z || !podeMexerNoObjeto(objeto)) return;
    const L = Math.max(Math.abs(dados.b.x - dados.a.x), Math.abs(dados.b.y - dados.a.y));
    comecaArea({
      f: dados.f,
      m: (L / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5),
      livre: 1,
      nome: 'Mover ' + z.n,
      lab: geometriaDaArea(dados).lab,
      zmov: objeto.id
    });
  },
  areaalvos(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    const G = geometriaDaArea(o.dados);
    marcaAlvos([...MAPA.toks.values()].filter(t => (SESSAO.souMestre || !t.oculto) && areaContem(G, t.x, t.y)).map(t => t.id));
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  svnovo() {
    if (!podeAgir(() => act.svnovo())) return;
    abreJanela(salvaguardaJanelaHTML(MAPA.svPre || {}));
    MAPA.svPre = null;
  },
  async svenvia(botao) {
    const de = $('#sv-d').value.trim();
    if (de) {
      try {
        leExpressao(de);
      } catch (e) {
        $('#sv-d').focus();
        return;
      }
    }
    botao.disabled = true;
    const ok = await pedeSalvaguarda({
      at: $('#sv-a').value,
      cd: +$('#sv-cd').value || 10,
      nome: $('#sv-n').value.trim(),
      dano: de ? { expr: de, tipo: $('#sv-t').value, metade: $('#sv-m').checked } : null
    });
    if (ok) fechaJanela();
    else botao.disabled = false;
  },
  async svrola(botao) {
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v),
      token = MAPA.toks.get(botao.dataset.t),
      por = !!(token && SESSAO.souMestre && token.membro && token.membro !== usuarioLogado.id),
      ficha = por ? fichaDoMembro(token.membro).f : minhaFicha();
    if (!objeto || !token) return;
    if (respostasDaSalvaguarda(objeto.id).some(x => x.dados.tok === token.id)) {
      if (!por) fechaJanela();
      return;
    }
    if (!ficha) {
      avisaNaMesa('Sem ficha para rolar por ' + infoDoToken(token).nome + '.');
      return;
    }
    const contas = calcula(ficha),
      at = objeto.dados.at,
      aura = auraSalvaguardaBonus(token),
      vantagem = ajusteDaSalvaguarda(vantagemNoTeste(token, 'sv', at), token, objeto),
      extras = rolaDadosExtras(vantagem.dd),
      bonus = contas.sv[at] + aura.v + vantagem.pen + extras.v,
      pen = desvantagemDaArmadura(contas, at),
      m = juntaVantagem(vantagem, modoDoD20 === 1, modoDoD20 === -1 || pen.dis),
      primeiro = sorteiaFace(20),
      segundo = m ? sorteiaFace(20) : null;
    let natural = m === 1 ? Math.max(primeiro, segundo) : m === -1 ? Math.min(primeiro, segundo) : primeiro,
      hl = '';
    const presagio = pressagioDoToken(token); // Presságio de um adivinho (40-ficha/192): troca o d20
    if (presagio) {
      natural = +presagio.pres;
      hl = presagio.n + ': o d20 vira ' + natural;
      tiraEfeito(token.id, [presagio.id]);
    }
    if (!presagio && natural === 1 && /halfling|pequenino/i.test(especieDe(ficha).n)) {
      natural = sorteiaFace(20);
      hl = 'Sorte de halfling: o 1 virou ' + natural;
    }
    let tot = natural + bonus,
      ok = !vantagem.falha && tot >= objeto.dados.cd,
      rsg = '';
    botao.disabled = true;
    marcaResolvido('svp-' + objeto.id + '-' + token.id);
    if (!por) {
      MAPA.svPrompt = null;
      fechaJanela();
      if (!ok && !vantagem.falha && regraLigada('rea')) {
        const r = await salvaguardaResgata(ficha, contas, token, objeto, { n: natural, tot, b: bonus, cd: +objeto.dados.cd });
        natural = r.n;
        tot = r.tot;
        ok = tot >= objeto.dados.cd;
        rsg = r.tx;
      }
    }
    await gravaObjeto({
      id: 'svr-' + objeto.id + '-' + token.id,
      tipo: 'svr',
      dados: {
        sv: objeto.id,
        tok: token.id,
        t: tot,
        n: natural,
        ok,
        ...(salvaguardaEvasao(token, objeto) ? { ev: 1 } : {}),
        ...(salvaguardaCirculo(token, objeto) ? { cp: 1 } : {}),
        ...(vantagem.falha ? { vt: 'falha automática: ' + vantagem.falha } : {})
      }
    });
    mostraRolagem({
      label: (por ? infoDoToken(token).nome + ' · ' : '') + 'Salvaguarda de ' + NOME_DO_ATRIBUTO[at] + ' · CD ' + objeto.dados.cd,
      total: tot,
      det:
        `d20[${primeiro}${segundo ? ',' + segundo : ''}] ${comSinal(bonus)}${aura.v ? ' (inclui ' + esc(aura.n) + ' ' + comSinal(aura.v) + ')' : ''} · ` +
        (ok ? '<b style="color:#2f9e6a">PASSOU</b>' : '<b style="color:var(--acc)">FALHOU</b>') +
        (vantagem.falha ? ' (automático: ' + esc(vantagem.falha) + ')' : '') +
        ([textoDaVantagem(vantagem), extras.txt, hl, rsg].filter(Boolean).length
          ? '<br>' + [textoDaVantagem(vantagem), extras.txt, esc(hl), esc(rsg)].filter(Boolean).join(' · ')
          : ''),
      nat: natural
    });
  },
  async svdano(botao) {
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    if (!objeto || !objeto.dados.dano) return;
    {
      const falta = (objeto.dados.alvos || []).filter(id => MAPA.toks.has(id) && !respostasDaSalvaguarda(objeto.id).some(x => x.dados.tok === id));
      if (falta.length && !botao.dataset.ok) {
        botao.dataset.ok = 1;
        botao.textContent = 'Faltam ' + falta.length + ': contar como falha?';
        return;
      }
    }
    let rolagem;
    try {
      rolagem = rolaPartes(
        partesDoDano(objeto.dados.dano.expr, objeto.dados.dano.tipo),
        false,
        (objeto.dados.dano.mg ? 'ms' : '') + (objeto.dados.dano.ig || ''),
        0,
        objeto.dados.dano.rr // Magia Potencializada
      );
    } catch (e) {
      return;
    }
    const tpD = /=/.test(rolagem.tipo) ? rolagem.tipo : tipoDoDano(objeto.dados.dano);
    botao.disabled = true;
    const dados = objeto.dados,
      porT = new Map(respostasDaSalvaguarda(objeto.id).map(x => [x.dados.tok, x.dados]));
    const out = [];
    const linhas = [];
    for (const tid of dados.alvos || []) {
      const token = MAPA.toks.get(tid);
      if (!token) continue;
      const rr = porT.get(tid);
      const v = danoDaSalvaguarda(dados, rr, rolagem.total);
      linhas.push({ token, resposta: rr, valor: v });
      if (v > 0) {
        await aplicaDanoDe(
          dados.src || ([...MAPA.toks.values()].find(x => x.membro && x.membro === objeto.dono) || {}).id,
          tid,
          v,
          tpD,
          dados.nome || meuApelido()
        );
        out.push(infoDoToken(token).nome + ' −' + v);
      }
    }
    if (dados.cond) {
      const fal = (dados.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
      if (fal.length) {
        pedeCondicoes(fal, dados.cond, dados.nome, dados.ef);
        out.push('🎭 ' + fal.length + ' com condição');
      }
      efeitoDeQuemPassou(dados, porT);
    }
    mostraRolagem({
      label: (dados.nome || 'Dano') + ' · ' + dados.dano.expr,
      total: rolagem.total,
      det: `${rolagem.det}<br>${esc(out.join(' · ') || 'ninguém sofreu dano')}`
    });
    if (SESSAO) publicaNaMesa({ label: (dados.nome || 'Dano') + ' · ' + dados.dano.expr, total: rolagem.total, det: out.join(' · ') });
    mostraResultadoDaSalvaguarda(dados, linhas, rolagem, tpD); // mod/mesa/172
    apagaObjetos([objeto.id, ...respostasDaSalvaguarda(objeto.id).map(x => x.id)]);
  },
  svcond(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto || !objeto.dados.cond) return;
    const dados = objeto.dados,
      porT = new Map(respostasDaSalvaguarda(objeto.id).map(x => [x.dados.tok, x.dados])),
      fal = (dados.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
    pedeCondicoes(fal, dados.cond, dados.nome, dados.ef);
    efeitoDeQuemPassou(dados, porT);
    mostraRolagem({
      label: dados.nome || 'Condição',
      total: '🎭 ' + fal.length,
      det: fal.length ? fal.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') : 'Ninguém falhou.'
    });
    const linhas = (dados.alvos || []).filter(id => MAPA.toks.has(id)).map(id => ({ token: MAPA.toks.get(id), resposta: porT.get(id), valor: 0 }));
    if (!condicoesJaPostas.has(objeto.id)) mostraResultadoDaSalvaguarda(dados, linhas); // mod/mesa/172; a que entra sozinha não abre janela
    apagaObjetos([objeto.id, ...respostasDaSalvaguarda(objeto.id).map(x => x.id)]);
  },
  svfecha(b) {
    apagaObjetos([b.dataset.v, ...respostasDaSalvaguarda(b.dataset.v).map(x => x.id)]);
  },
  mpdesel() {
    MAPA.selO = null;
    MAPA.selH = '';
    MAPA.sel = null;
    desenhaMapaTokens();
  },
  async mpocul(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const v = !token.oculto;
    const r = await gravaColunasDoToken(token.id, { oculto: v });
    if (r && r.error) {
      avisaNaMesa('Não foi possível: ' + r.error.message);
      return;
    }
    token.oculto = v;
    desenhaMapaTokens();
  },
  async mptokrm(b) {
    await tokenApagar([b.dataset.v]);
  },
  montar(b) {
    montar(MAPA.toks.get(b.dataset.v), MAPA.toks.get(b.dataset.m));
  },
  desmontar(b) {
    desmontar(MAPA.toks.get(b.dataset.v));
  },
  montsel(b) {
    if (!MAPA.toks.has(b.dataset.v)) return;
    MAPA.sel = b.dataset.v;
    desenhaMapaTokens();
  },
  montpe(b) {
    const token = MAPA.toks.get(b.dataset.v);
    act.fechatoast();
    if (!token || !podeMexerNoToken(token)) return;
    if (economiaLigada(token)) gastaAcao({ tp: 're' }, token);
    salvaDadosDoToken(token, { cond: ((token.dados || {}).cond || []).filter(k => k !== 'caido') });
    numeroFlutuante(token.id, '♞ Caiu de pé', '#7dd3fc');
  },
  sesaba(b) {
    if (MAPA.cheio) mapaImersivo(false);
    abaDaSessao = b.dataset.v;
    if (abaDaSessao === 'imagens') {
      mesaImagemNovas = 0;
      if (mesaImagemSemTitulo) imagemTituloCheca();
      else imagemMetaAtualiza();
    }
    desenhaMesa();
  },
  mesaperso() {
    if (!SESSAO) return;
    if (SESSAO.semTema) {
      abreJanela(
        `<h3>Personalizar mesa</h3><p>Para personalizar a mesa, rode antes o arquivo <b>supabase_mesa.sql</b> no Supabase.</p>` +
          `<div class="row" style="justify-content:flex-end"><button class="btn pri" data-a="fechamodal">Ok</button></div>`
      );
      return;
    }
    temaNovoDaMesa = {};
    abreJanela(mesaModalHTML());
  },
  mtcor(b) {
    $('#mt-c').value = b.dataset.v;
    document.querySelectorAll('.mtcor').forEach(x => x.classList.toggle('on', x === b));
  },
  mtsemfundo() {
    temaNovoDaMesa.fundo = null;
    const pv = $('#mt-pv');
    if (pv) {
      pv.style.background = 'var(--bg)';
      pv.textContent = 'Sem imagem';
    }
  },
  async mtsalva() {
    if (!SESSAO) return;
    const tema = { ...(SESSAO.tema || {}), cor: $('#mt-c').value, esc: +$('#mt-e').value },
      mudancas = { tema, tema_v: Date.now() };
    if (temaNovoDaMesa.fundo !== undefined) {
      mudancas.fundo = temaNovoDaMesa.fundo;
      delete tema.fv;
    } else tema.fv = versaoDoFundo(SESSAO);
    const elemento = $('#mt-st');
    if (elemento) elemento.textContent = 'Salvando…';
    const r = await SUPABASE.from('sessoes').update(mudancas).eq('id', SESSAO.id);
    if (r && r.error) {
      if (elemento) elemento.textContent = 'Não foi possível salvar. Confira se o supabase_mesa.sql foi rodado. Detalhe: ' + r.error.message;
      return;
    }
    SESSAO.tema = tema;
    SESSAO.tema_v = mudancas.tema_v;
    if (mudancas.fundo !== undefined) SESSAO.fundo = mudancas.fundo;
    temaNovoDaMesa = {};
    fechaJanela();
    mesaAplica();
    desenhaMesa();
  },
  imgver(b) {
    abreImagem(b.dataset.v);
  },
  imged(b) {
    const x = imagensDaMesa.find(y => +y.id === +b.dataset.v);
    if (!x) return;
    $('#iv-h').innerHTML =
      `<label for="iv-t">Título</label><input id="iv-t" maxlength="120" value="${esc(x.titulo || '')}">` +
      `<label for="iv-l" style="margin-top:8px">Legenda</label>` +
      `<input id="iv-l" maxlength="300" value="${esc(x.legenda || '')}">` +
      `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px">` +
      `<span class="mute" id="iv-st" style="font-size:13px;flex:1"></span>` +
      `<button class="btn sm pri" data-a="imgedsalva" data-v="${x.id}">Salvar</button></div>`;
    $('#iv-t').focus();
  },
  async imgdel(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = +botao.dataset.v;
    await SUPABASE.from('sessao_imagens').delete().eq('id', id);
    imagensDaMesa = imagensDaMesa.filter(x => +x.id !== id);
    delete imagensAbertas[id];
    fechaJanela();
    desenhaMesa();
  },
  async imgfundo(b) {
    const id = +b.dataset.v,
      u = imagensAbertas[id];
    if (!u || !SESSAO) return;
    const tema = { ...(SESSAO.tema || {}) },
      o = { fundo: u, tema, tema_v: Date.now() };
    delete tema.fv;
    const r = await SUPABASE.from('sessoes').update(o).eq('id', SESSAO.id);
    if (r && r.error) return;
    SESSAO.fundo = u;
    SESSAO.tema = tema;
    SESSAO.tema_v = o.tema_v;
    fechaJanela();
    mesaAplica();
    mostraRolagem({ label: 'Mesa', total: '✓', det: 'Imagem definida como fundo da mesa.' });
  },
  chatdock() {
    chatAberto = !chatAberto;
    if (chatAberto) mesaNaoLidas = 0;
    desenhaBotaoDaMesa();
    if (chatAberto)
      setTimeout(() => {
        const i = $('#chatDock input');
        if (i && matchMedia('(pointer:fine)').matches) i.focus();
      }, 50);
  },
  sessec(b) {
    mesaSecreto = !!b.checked;
  },
  sesver(b) {
    location.hash = 'mesa/' + b.dataset.u;
  },
  sescopia() {
    if (!SESSAO) return;
    const convite = `Entre na minha sessão "${SESSAO.nome}" em A Forja: ${mesaLink(SESSAO.id)} (código ${SESSAO.id})`;
    const ok = () => mostraRolagem({ label: 'Convite copiado', total: '✓', det: 'Mande para a mesa. O código é ' + SESSAO.id + '.' });
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard
        .writeText(convite)
        .then(ok, () =>
          abreJanela(
            `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(convite)}</textarea>` +
              `<div class="row" style="justify-content:flex-end;margin-top:8px">` +
              `<button class="btn" data-a="fechamodal">Fechar</button></div>`
          )
        );
    else
      abreJanela(
        `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(convite)}</textarea>` +
          `<div class="row" style="justify-content:flex-end;margin-top:8px">` +
          `<button class="btn" data-a="fechamodal">Fechar</button></div>`
      );
  },
  sestopo() {
    MAPA.topoAb = !MAPA.topoAb;
    desenhaMesa();
  },
  invforma(botao) {
    fechaJanela();
    const f = (SESSAO && minhaFicha()) || fichaAberta();
    if (f) criaInvocacao(f, +botao.dataset.l, botao.dataset.k, botao.dataset.v, botao.dataset.n);
  },
  maoab(botao) {
    fechaJanela();
    const token = MAPA.toks.get(botao.dataset.id),
      ficha = minhaFicha();
    if (!token || !ficha) return;
    const c = calcula(ficha),
      cd = 8 + c.m.sab + c.pb,
      escolha = botao.dataset.v,
      v14 = ficha.sis === '2014',
      al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== token.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o alvo da Rajada de Golpes.');
      return;
    }
    if (escolha === 'con') {
      pedeCondicoes([al[0].id], [], 'Mão Aberta', {
        src: token.id,
        n: 1,
        q: v14 ? 'fim' : 'ini',
        anc: v14 ? 'src' : 'alvo',
        nt: v14 ? 'não pode usar reações' : 'não pode fazer ataques de oportunidade'
      });
      avisaNaMesa(
        '✋ Mão Aberta: ' +
          nomeVisto(al[0]) +
          (v14 ? ' não pode usar reações até o fim do seu próximo turno.' : ' não faz ataques de oportunidade até o começo do próximo turno dele.')
      );
      return;
    }
    pedeSalvaguarda({
      alvos: [al[0].id],
      at: escolha === 'emp' ? 'for' : 'des',
      cd,
      nome: 'Mão Aberta: ' + (escolha === 'emp' ? 'Empurrar' : 'Derrubar'),
      cond: escolha === 'der' ? ['caido'] : [],
      ef: escolha === 'emp' ? { src: token.id, emp: 1, mt: 4.5 } : null, // quem falhar é empurrado 4,5 m (empurra, 20-mesa/060)
      src: token.id
    });
  },
  /* Companheiro Primitivo e Animar Objetos (150-invocacoes) */
  compcomanda() {
    companheiroComanda();
  },
  async objanima(botao) {
    const ficha = (SESSAO && minhaFicha()) || fichaAberta();
    if (!ficha) return;
    const quantos = {};
    document.querySelectorAll('#modalroot [data-obj]').forEach(i => (quantos[i.dataset.obj] = Math.max(0, Math.floor(+i.value || 0))));
    const erro = await animarObjetosCria(ficha, +botao.dataset.l, botao.dataset.n, quantos);
    if (erro) $('#objAviso').textContent = erro;
    else fechaJanela();
  },
  objcomanda() {
    const eu = meuTokenNaCena();
    if (!SESSAO || !eu) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa.');
    pedeAcao('bo', g => {
      gastaAcao(g, eu);
      avisaNaMesa('✨ Objetos comandados: neste turno cada um pode atacar (Pancada, no card de cada objeto).');
    });
  },
  /* Animar Mortos: escolheu esqueletos ou zumbis (150-invocacoes) */
  async animamortos(botao) {
    const ficha = (SESSAO && minhaFicha()) || fichaAberta();
    if (!ficha) return;
    fechaJanela();
    await mortosAnimadosCria(ficha, +botao.dataset.l, botao.dataset.k);
  }
});
