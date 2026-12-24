/* ---- ações da mesa: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  fechamodal(b, e) {
    if (e.target === b || b.tagName === 'BUTTON') fechaJanela();
  },
  morterola() {
    fechaJanela();
    morteRola();
  },
  sfxabre() {
    fechaPaineis();
    SONS.ab ? fechaSons() : somAbre();
  },
  sfxfecha() {
    fechaSons();
  },
  sfxdomodal() {
    fechaJanela();
    if (!SONS.ab) somAbre();
  },
  sfxgrupo(b) {
    SONS.g0 = b.dataset.v;
    SONS.q = '';
    const q = $('#sfx-q');
    if (q) q.value = '';
    desenhaSons();
  },
  sfxfav(b) {
    const k = b.dataset.v;
    SONS.fav.has(k) ? SONS.fav.delete(k) : SONS.fav.add(k);
    somGrava('sfxFav', [...SONS.fav].slice(-60).join(','));
    desenhaSons();
  },
  sfxso(b) {
    SONS.so = b.checked;
    if (!SONS.so && (SONS.prev || []).length) {
      SONS.prev = [];
      tocaContinuos();
      desenhaSons();
    }
  },
  sfxpara() {
    paraSons();
    SONS.prev = [];
    mandaParaMesa('sfx', { k: 'para' });
    const o = objetoDeAmbiente('som');
    if (o && (o.dados.fx || []).length)
      gravaObjeto({ ...o, dados: { ...o.dados, fx: [] } }).then(() => {
        tocaContinuos();
        desenhaSons();
      });
    else {
      tocaContinuos();
      desenhaSons();
    }
  },
  sfxtoca(b) {
    const k = b.dataset.v,
      x = somTodos().find(y => y.k === k);
    if (!x || !SESSAO.souMestre) return;
    if (SONS_PRONTOS[k] && SONS_PRONTOS[k][1] === 'Contínuos') {
      if (SONS.so || (SONS.prev || []).includes(k)) {
        const P = SONS.prev || [];
        SONS.prev = P.includes(k) ? P.filter(y => y !== k) : [...P, k];
        tocaContinuos();
        desenhaSons();
        return;
      }
      const o = objetoDeAmbiente('som'),
        L = somMesa(),
        n = L.includes(k) ? L.filter(y => y !== k) : [...L, k];
      if (n.length > 4) {
        avisaNaMesa('Até 4 sons contínuos ao mesmo tempo.');
        return;
      }
      gravaObjeto({
        id: 'som-' + SESSAO.id,
        tipo: 'som',
        ...(o || {}),
        dados: { lista: [], i: 0, play: false, loop: true, ...((o && o.dados) || {}), fx: n }
      }).then(() => {
        tocaContinuos();
        desenhaSons();
      });
      return;
    }
    somSoa(k, x.v);
    b.parentNode.classList.add('toca');
    setTimeout(() => b.parentNode.classList.remove('toca'), 400);
    if (SONS.so) return;
    if (!MAPA.rt) {
      avisaNaMesa('Sem conexão ao vivo agora: só você ouviu.');
      return;
    }
    mandaParaMesa('sfx', { k, v: x.v });
  },
  sfxnovo() {
    if ((SONS.L || []).length >= 30) {
      avisaNaMesa('Você já tem 30 sons. Apague um para guardar outro.');
      return;
    }
    somNovo = { nome: '', grupo: ['Favoritos', 'Meus sons', ...GRUPOS_DE_SOM].includes(SONS.g0) ? '' : SONS.g0 || '', vol: 100, ini: 0, dur: 0 };
    abreJanela(somNovoHTML());
  },
  sfxedita(b) {
    const x = (SONS.L || []).find(y => y.id === b.dataset.v);
    if (!x) return;
    somNovo = { id: x.id, nome: x.nome, grupo: x.grupo, vol: x.vol };
    abreJanela(somNovoHTML());
  },
  async sfxprova() {
    leFormularioDeSom();
    const N = somNovo,
      c = contextoDeAudio();
    if (!N.b || !c) return;
    paraSons();
    await c.resume();
    const n = c.createBufferSource(),
      g = c.createGain();
    n.buffer = N.b;
    g.gain.value = N.vol / 100;
    n.connect(g);
    g.connect(SONS.g);
    SONS.ativos.add(n);
    n.onended = () => SONS.ativos.delete(n);
    n.start(0, N.ini, N.dur);
  },
  async sfxsalva(b) {
    leFormularioDeSom();
    const N = somNovo,
      erro = t => {
        N.err = t;
        abreJanela(somNovoHTML());
      };
    if (!N.nome) {
      erro('Dê um nome ao som.');
      return;
    }
    if (!N.id && !N.b && !/^https:\/\/\S+$/i.test(N.url || '')) {
      erro('Escolha um arquivo ou cole um link que comece com https.');
      return;
    }
    if (!N.id && !N.b && idDoYoutube(N.url)) {
      erro('Link do YouTube funciona em Ambiente, na aba Música. Aqui precisa ser um arquivo de áudio.');
      return;
    }
    b.disabled = true;
    let r;
    try {
      if (N.id) r = await SUPABASE.from('sons').update({ nome: N.nome, grupo: N.grupo, vol: N.vol }).eq('id', N.id);
      else {
        const d = N.b
          ? somInteiro()
            ? 'data:' + N.mime + ';base64,' + paraBase64(N.ab)
            : 'data:audio/wav;base64,' + paraBase64(somWav(N.b, N.ini, N.dur))
          : N.url.slice(0, 500);
        r = await SUPABASE.from('sons').insert({ user_id: usuarioLogado.id, nome: N.nome, grupo: N.grupo, vol: N.vol, dados: d });
      }
    } catch (e) {
      r = { error: e };
    }
    if (r && r.error) {
      erro(
        /limite de 30/.test(r.error.message || '')
          ? 'Você já tem 30 sons. Apague um para guardar outro.'
          : 'Não foi possível guardar: ' + (r.error.message || 'sem conexão') + '.'
      );
      return;
    }
    somNovo = null;
    fechaJanela();
    if (!N.id) {
      SONS.g0 = N.grupo && !GRUPOS_DE_SOM.includes(N.grupo) ? N.grupo : 'Meus sons';
      SONS.q = '';
      const q = $('#sfx-q');
      if (q) q.value = '';
    }
    await puxaSons();
  },
  async sfxapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = somNovo.id,
      r = await SUPABASE.from('sons').delete().eq('id', id);
    if (r && r.error) {
      avisaNaMesa('Não foi possível apagar: ' + r.error.message);
      return;
    }
    SONS.buf.delete(id);
    SONS.fav.delete('u:' + id);
    somGrava('sfxFav', [...SONS.fav].join(','));
    somNovo = null;
    fechaJanela();
    puxaSons();
  },
  almabre() {
    fechaPaineis();
    almanaqueAbre();
  },
  almed(b) {
    ALMANAQUE.ed = b.dataset.v;
    desenhaAlmanaque();
  },
  almcat(b) {
    ALMANAQUE.cat = b.dataset.v;
    ALMANAQUE.q = '';
    ALMANAQUE.ab.clear();
    document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    desenhaAlmanaque();
    const r = b.closest('.alm');
    if (r && !r.closest('.modal')) r.scrollIntoView({ block: 'nearest' });
  },
  almver(b) {
    const e = leAlmanaque().find(x => x.n === b.dataset.v),
      cx = b.closest('.alm');
    if (!e || !cx) return;
    ALMANAQUE.ab.add(e.i);
    if (ALMANAQUE.q || (ALMANAQUE.cat && ALMANAQUE.cat !== e.g)) {
      ALMANAQUE.q = '';
      ALMANAQUE.cat = e.g;
      document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    }
    desenhaAlmanaque();
    const d = cx.querySelector(`[data-almi="${e.i}"]`);
    if (d) {
      d.scrollIntoView({ block: 'center' });
      d.querySelector('summary').focus({ preventScroll: true });
    }
  },
  /* Abjurar Inimigos (paladino 2024, 9º): Canalizar Divindade; até CAR alvos a 18 m fazem SAB ou ficam amedrontados 1 minuto */
  corceltipo(b) {
    fechaJanela();
    const f = (SESSAO && minhaFicha()) || fichaAberta();
    if (f) corcelCria(f, +b.dataset.l || 2, b.dataset.v);
  },
  coracao(b) {
    const m = MAPA.toks.get(b.dataset.v);
    if (m) corcelAcao(m);
  },
  cpPnjCura(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (t)
      salvaDadosDoToken(t, { crit: undefined }).then(() => {
        try {
          desenhaPainelDoToken();
        } catch (e) {}
      });
  },
  ardil(b) {
    fechaJanela();
    const t = MAPA.toks.get(b.dataset.id),
      f = minhaFicha();
    if (!t || !f) return;
    const c = calcula(f),
      cd = 8 + c.m.des + c.pb,
      v = b.dataset.v;
    if (v === 'rec') {
      gravaEconomia(t, { des: 1 });
      reacoesAoDesengajar(t);
      avisaNaMesa('Golpe Ardiloso (Recuar): mova até metade do deslocamento sem provocar ataques de ' + 'oportunidade. Tire 1d6 do Ataque Furtivo.');
      desenhaIniciativa();
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== t.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o alvo do Ataque Furtivo.');
      return;
    }
    if (v === 'der' && (+al[0].tam || 1) > 2) {
      avisaNaMesa('Derrubar só funciona em criaturas Grandes ou menores.');
      return;
    }
    pedeSalvaguarda({
      alvos: [al[0].id],
      at: v === 'ven' ? 'con' : 'des',
      cd,
      nome: 'Golpe Ardiloso',
      cond: [v === 'ven' ? 'envenenado' : 'caido'],
      ...(v === 'ven' ? { ef: { src: t.id, ...(duracaoDoEfeito('1 minuto') || {}), rep: { at: 'con', cd, q: 'fim' } } } : {}),
      src: t.id
    });
    avisaNaMesa('Golpe Ardiloso: tire 1d6 do Ataque Furtivo.');
  },
  rpusa(b) {
    usaReacaoPedida(+b.dataset.v, b.dataset.k);
  },
  prepok() {
    const S = COMBATE.prep,
      t = S && MAPA.toks.get(S.t);
    if (!t || !podeMexerNoToken(t)) return;
    const g = $('#pp-g').value,
      r = $('#pp-r').value,
      tx = $('#pp-t').value.trim().slice(0, 80),
      x = $('#pp-x').value.trim().slice(0, 80);
    if (r === 'x' && !x) {
      $('#pp-x').focus();
      return;
    }
    const p = {
      g,
      r: r === 'x' ? { t: 'txt', n: x } : { ...S.O[+r][1] },
      ...(g === 'perto' ? { m: +$('#pp-m').value } : {}),
      ...(g !== 'mao' && $('#pp-a').value ? { alv: $('#pp-a').value } : {}),
      ...(g === 'mao' && tx ? { tx } : {})
    };
    fechaJanela();
    fazPreparada(t, p);
  },
  acsegue() {
    [...REACOES_PEDIDAS.ped.values()].filter(S => S.tp === 'ac').forEach(S => S.fim(null));
  },
  revai(b) {
    if (respostaDaReacao) respostaDaReacao(+b.dataset.v);
  },
  rpsegue(b) {
    const S = REACOES_PEDIDAS.ped.get(b.dataset.v);
    if (S) S.fim(null);
  },
  moncast(b) {
    monstroConjura(b.dataset.id, +b.dataset.v);
  },
  confok() {
    confereSegue();
  },
  confalvo(b) {
    marcaAlvos([b.dataset.v]);
    confereSegue();
  },
  conftroca() {
    const g = COMBATE.confGo,
      t = MAPA.toks.get(COMBATE.confSrc);
    marcaAlvos([]);
    fechaJanela();
    if (t && g) confirmaAtaque(null, t, g);
  },
  pendrola() {
    const p = COMBATE.pend;
    if (!p) return;
    danoEsperando = p;
    COMBATE.pend = null;
    act.dano();
    desenhaIniciativa();
  },
  pendfora() {
    COMBATE.pend = null;
    if (MAPA.dnPend) MAPA.dnPend.ok = 1;
    desenhaIniciativa();
  },
  aqrab(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    if (SESSAO && mesaEhCyberpunk(SESSAO)) {
      MAPA.sel = t.id;
      abreJanela(cpJanelaDeAtaqueHTML());
      return;
    }
    janelaDoAtaqueRapido(t);
  },
  aqrola(b) {
    const t = MAPA.toks.get(b.dataset.v),
      d = $('#aq-d').value.trim();
    if (!t) return;
    if (d) {
      try {
        leExpressao(d);
      } catch (e) {
        $('#aq-d').style.borderColor = 'var(--acc)';
        return;
      }
    }
    const q = { b: +$('#aq-b').value || 0, d, tp: $('#aq-t').value, al: $('#aq-a').value };
    fechaJanela();
    if (!iguaisEmJson((t.dados || {}).aqr, q)) salvaDadosDoToken(t, { aqr: q });
    const alc = q.al === 'dist' ? { t: 'dist', r: null } : { t: 'cac', n: q.al === 'cac3' ? 3 : 1.5 },
      go = () => {
        if (!podeAgir(go) || !confirmaAtaque(alc, t, go)) return;
        MAPA.atkTok = t.id;
        try {
          rolaD20(infoDoToken(t).nome + ' · Ataque', q.b, {
            ataque: true,
            cbOk: true,
            alc,
            tipo: q.tp,
            src: t.id,
            after: d ? { label: 'Dano · ' + infoDoToken(t).nome, expr: d } : null
          });
        } finally {
          MAPA.atkTok = null;
        }
      };
    go();
  },
  tpset(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, [b.dataset.k]: b.checked } }).then(desenhaCaixaDePassagens);
  },
  tpdel(b) {
    anotaDesfazer('teleporte apagado', () => apagaObjetos(b.dataset.v));
    avisaApagado(1, 'Teleporte apagado.');
    setTimeout(desenhaCaixaDePassagens, 30);
  },
  mpnotas() {
    const cp = !!(minhaFicha() && ehCpr(minhaFicha()));
    if (FICHA_RAPIDA.ab && (cp ? abaDoCyberpunk === 'notas' : abaDaFicha === 'notas')) {
      fechaFichaRapida();
      return;
    }
    if (!FICHA_RAPIDA.ab) abreFichaRapida();
    if (!FICHA_RAPIDA.ab) return;
    if (cp) abaDoCyberpunk = 'notas';
    else abaDaFicha = 'notas';
    desenhaFicha();
    desenhaBarraDaMesa();
  },
  async sescriar(b) {
    const n = $('#ses-n').value.trim().slice(0, 60);
    if (!n) {
      $('#ses-n').focus();
      return;
    }
    const fi = $('#ses-f2').value;
    COMBATE.rgN = { n, fi };
    if (modoDoSite() === 'cpr') return act.rgcria(b || {});
    abreJanela(
      `<h3>Regras de ${esc(n)}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Os jogadores veem estas regras na mesa, e quem criar` +
        (` personagem por ela já começa com elas.</p>${regraForm(modoDoSite() === 'sw5e' ? { ...REGRAS_PADRAO, sis: 'sw5e' } : REGRAS_PADRAO, modoDoSite())}<div class="row"` +
          ` style="justify-content:flex-end;gap:8px;margin-top:14px">`) +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="rgcria">Criar mesa</button>` +
        `</div>`
    );
  },
  async sesentrar() {
    const id = $('#ses-c').value.trim().toUpperCase();
    if (!id) {
      $('#ses-c').focus();
      return;
    }
    const fi = $('#ses-f').value;
    const j = await SUPABASE.rpc('entrar_sessao', { p_sessao: id, p_nick: meuApelido(), p_ficha: fi });
    if (j.error) {
      mensagemDaSessao = j.error.message || 'Não foi possível entrar.';
      codigoDoConvite = id;
      desenhaMesa();
      return;
    }
    if ($('#ses-pv') && $('#ses-pv').checked) {
      const q = await SUPABASE.from('sessao_membros').update({ privada: false }).eq('sessao', id).eq('user_id', usuarioLogado.id);
      if (q && q.error) avisaNaMesa('Você entrou, mas não foi possível abrir a sua ficha: ' + q.error.message);
    }
    codigoDoConvite = '';
    minhasMesas = null;
    relogioDaLista = 0;
    if (!(await abreMesa(id))) {
      mensagemDaSessao = 'Não foi possível abrir a sessão.';
      desenhaMesa();
      return;
    }
    if (fi && fichas[fi] && mundoDe(fichas[fi]) !== mundoDaMesa(SESSAO)) {
      await SUPABASE.from('sessao_membros').update({ ficha_id: null }).eq('sessao', id).eq('user_id', usuarioLogado.id);
      await puxaMembros();
      const sistema = SISTEMAS[mundoDaMesa(SESSAO)].nome;
      avisaNaMesa(`Esta mesa é de ${sistema}: o seu personagem é de outro sistema e não entrou. Escolha um personagem de ${sistema} no alto da mesa.`);
    }
    location.hash = 'sessao';
    desenhaMesa();
  },
  tkarte(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const m = (t.dados || {}).mon;
    COMBATE.tka = t.id;
    abreJanela(
      `<h3>Arte pronta</h3>` +
        (m
          ? `<button class="btn" data-a="tkartem" style="width:100%;gap:12px;margin-bottom:10px"><img src="${arteDoMonstro(m, 112) || ''}" alt="" style="width:48px;height:48px;border-radius:50%">` +
            ` Usar a arte de ${esc(m.nome || 'monstro')}</button>`
          : '') +
        tkGenHTML()
          .replace('<details id="tk-gen"', '<details id="tk-gen" open')
          .replace(/data-a="tkgcria"/g, 'data-a="tkarteg"')
          .replace(/<button class="tkgs"[^>]*>⭐<\/button>/g, '')
          .replace(/<p class="mute"[^>]*>Usa a quantidade.*?<\/p>/, '') +
        '<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>'
    );
  },
  async sespriv(b) {
    if (!SESSAO) return;
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (!m) return;
    const v = !m.privada;
    b.disabled = true;
    const r = await SUPABASE.from('sessao_membros').update({ privada: v }).eq('sessao', SESSAO.id).eq('user_id', usuarioLogado.id);
    if (r && r.error) {
      b.disabled = false;
      avisaNaMesa('Não foi possível mudar: ' + r.error.message);
      return;
    }
    m.privada = v;
    publicaAuras();
    mandaParaMesa('mb', {});
    desenhaMesa(true);
    mostraRolagem({
      label: 'Sua ficha',
      total: v ? '🔒' : '✓',
      det: v ? 'Agora só você e o mestre veem a sua ficha nesta mesa. Nome e foto continuam aparecendo.' : 'A mesa toda pode ver a sua ficha de novo.'
    });
  },
  rgedita() {
    if (!SESSAO || !SESSAO.souMestre) return;
    abreJanela(
      `<h3>Regras da mesa</h3>${regraForm(regrasDaMesa() || REGRAS_PADRAO, mundoDaMesa(SESSAO))}<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="rgsalva">Salvar</button>` +
        `</div>`
    );
  },
  async rgnivel(b) {
    const r = regrasDaMesa();
    if (!r) return;
    const n = Math.min(20, (+(SESSAO.tema.nvl || 0) || +r.nv) + 1);
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo: nível ' + n;
      return;
    }
    b.disabled = true;
    if (await gravaRegras({ nvl: n })) publicaNaMesa({ label: '⭐ Nível liberado', total: String(n), det: 'A mesa pode subir para o nível ' + n + '.' });
  },
  rgxp(b) {
    if (!SESSAO || !SESSAO.souMestre) return;
    const P = membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre),
      v = b && b.dataset.v ? +b.dataset.v : '';
    abreJanela(
      `<h3>Dar XP</h3>` +
        (P.length
          ? `<div><label for="rgx-v">Quantidade de XP</label><input id="rgx-v" type="number" inputmode="numeric" value="${v}" placeholder="Ex.: 450">` +
            (`</div><label style="margin-top:12px">Quem recebe</label>` +
              P.map(
                m =>
                  `<label class="row" style="gap:8px;margin:4px 0;cursor:pointer;color:var(--ink)"><input type="checkbox" data-rgx="${esc(m.user_id)}"` +
                  ` checked style="width:20px;min-height:20px;flex:none"> <span>${esc((m.ficha && m.ficha.nome) || (m.card && m.card.nome) || m.nick || 'Jogador')} <span` +
                  ` class="mute">${comMilhar(xpDe(m.user_id))} XP</span>` +
                  `</span></label>`
              ).join('') +
              `<label` +
              ` class="row" style="gap:8px;margin-top:10px;cursor:pointer">`) +
            `<input type="checkbox" id="rgx-d" checked style="width:20px;min-height:20px;flex:none"> Dividir o total entre eles</label>` +
            `<p class="mute" style="font-size:13px;margin:6px 0 0">Um número negativo tira XP.</p>`
          : '<p>Ainda não há jogadores na mesa.</p>') +
        `<div` +
        ` class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>${P.length ? '<button class="btn pri" data-a="rgxpok">Dar XP</button>' : ''}</div>`
    );
  },
  rgficha() {
    const r = regrasDaMesa();
    if (!r) return;
    rascunho = mundoDaMesa(SESSAO) === 'sw5e' ? swNovoRascunho() : novoRascunho(); // mesa de SW5e cria ficha de SW5e
    if (r.sis !== 'livre' && !ehSw(rascunho)) {
      rascunho.sis = r.sis;
      if (!antecedentesDaEdicao(rascunho)[rascunho.bg]) rascunho.bg = 'soldado';
    }
    rascunho.nivel = Math.max(1, nivelLiberado(usuarioLogado.id) || +r.nv || 1);
    if (r.atr !== 'livre') rascunho.metodo = r.atr;
    rascunho.mesa = SESSAO.id;
    vaiPara('nova');
  },
  async sessair() {
    if (!SESSAO) return;
    const n = SESSAO.nome;
    mesaFechaLocal();
    minhasMesas = null;
    relogioDaLista = 0;
    mesaVaiLista();
    mostraRolagem({ label: 'Sessão', total: '↩', det: 'Você saiu de ' + esc(n) + '. Ela continua na lista para você voltar quando quiser.' });
  },
  async sesvolta(b) {
    const id = b.dataset.v;
    if (SESSAO && SESSAO.id === id) {
      location.hash = 'sessao';
      return;
    }
    b.disabled = true;
    if (SESSAO) mesaFechaLocal();
    const x = (minhasMesas || []).find(y => y.id === id);
    if (x && !x.membro) {
      const j = await SUPABASE.rpc('entrar_sessao', { p_sessao: id, p_nick: meuApelido(), p_ficha: '' });
      if (j.error) {
        mensagemDaSessao = j.error.message;
        desenhaMesa();
        return;
      }
    }
    if (!(await abreMesa(id))) {
      mensagemDaSessao = 'Não foi possível abrir a mesa. Talvez ela tenha sido encerrada.';
      minhasMesas = null;
      relogioDaLista = 0;
      desenhaMesa();
      return;
    }
    location.hash = 'sessao';
    desenhaMesa();
  },
  async sesdeixar(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para deixar';
      return;
    }
    const id = b.dataset.v;
    if (SESSAO && SESSAO.id === id) mesaFechaLocal();
    await SUPABASE.from('sessao_membros').delete().eq('sessao', id).eq('user_id', usuarioLogado.id);
    minhasMesas = (minhasMesas || []).filter(x => x.id !== id);
    desenhaMesa();
  },
  async sesfim(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para encerrar';
      return;
    }
    if (!SESSAO) return;
    await SUPABASE.from('sessoes').delete().eq('id', SESSAO.id);
    mesaFechaLocal();
    minhasMesas = null;
    relogioDaLista = 0;
    mesaVaiLista();
  },
  async sesrm(b) {
    if (!SESSAO) return;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar remoção';
      return;
    }
    b.disabled = true;
    const u = b.dataset.u,
      m = membrosDaMesa.find(x => x.user_id === u),
      q = await SUPABASE.from('sessao_bloqueios').insert({ sessao: SESSAO.id, user_id: u, nick: String((m && m.nick) || 'Jogador').slice(0, 30) });
    const d = await SUPABASE.from('sessao_membros').delete().eq('sessao', SESSAO.id).eq('user_id', u);
    if (d && d.error) {
      avisaNaMesa('Não foi possível remover: ' + d.error.message);
      b.disabled = false;
      return;
    }
    if (q && q.error && q.error.code !== '23505') avisaNaMesa('Removido, mas não foi possível impedir a volta: ' + q.error.message);
    await mesaBloqueioPuxa();
    puxaMembros();
  },
  async seslibera(b) {
    if (!SESSAO) return;
    b.disabled = true;
    const r = await SUPABASE.from('sessao_bloqueios').delete().eq('sessao', SESSAO.id).eq('user_id', b.dataset.u);
    if (r && r.error) {
      avisaNaMesa('Não foi possível liberar: ' + r.error.message);
      b.disabled = false;
      return;
    }
    await mesaBloqueioPuxa();
    desenhaMesa(true);
    avisaNaMesa('Liberado: já pode entrar de novo com o código.');
  },
  async seslimpa(b) {
    if (!SESSAO) return;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para limpar';
      return;
    }
    await SUPABASE.from('sessao_rolagens').delete().eq('sessao', SESSAO.id);
    rolagensDaMesa = [];
    desenhaMesa();
  },
  mpzoom(b) {
    const mp = $('#mapa');
    if (!mp) return;
    const r = mp.getBoundingClientRect();
    zoomNoPonto(+b.dataset.v > 0 ? 1.25 : 0.8, r.width / 2, r.height / 2);
  },
  mpfit() {
    enquadraMapa();
  },
  mptela() {
    mapaImersivo(!MAPA.cheio);
  },
  async mpgsalva(b) {
    if (!SESSAO) return;
    const now = Date.now(),
      g = gradeDoMapa();
    let r;
    b.disabled = true;
    if (MAPA.meta && !MAPA.meta.local) r = await SUPABASE.from('sessao_mapa').update({ grade: g, v: now }).eq('sessao', SESSAO.id);
    else r = await SUPABASE.from('sessao_mapa').upsert({ sessao: SESSAO.id, img: null, w: larguraDoMapa(), h: alturaDoMapa(), grade: g, v: now, iv: 0 });
    b.disabled = false;
    if (r && r.error) {
      avisaNaMesa('Não foi possível salvar a grade: ' + r.error.message);
      return;
    }
    MAPA.meta = { ...(MAPA.meta || {}), grade: g, v: now, iv: (MAPA.meta && MAPA.meta.iv) || 0, w: larguraDoMapa(), h: alturaDoMapa() };
    delete MAPA.meta.local;
    MAPA.gradeAb = false;
    $('#mpGradeBox').innerHTML = '';
    desenhaBarraDaMesa();
    mandaParaMesa('mapa', {});
    mostraRolagem({ label: 'Grade', total: '✓', det: 'Grade salva para toda a mesa.' });
  },
  async mpbranco() {
    try {
      await salvaMapa(null);
      fechaJanela();
    } catch (e) {
      const st = $('#mp-st');
      if (st) st.textContent = 'Não foi possível salvar: ' + (e.message || e);
    }
  },
  async mpdaimg(b) {
    const st = $('#mp-st'),
      id = +b.dataset.v;
    try {
      if (st) st.textContent = 'Carregando imagem…';
      let u = imagensAbertas[id];
      if (!u) {
        const r = await SUPABASE.from('sessao_imagens').select('img').eq('id', id).maybeSingle();
        if (r.error || !r.data) throw r.error || new Error('não encontrada');
        u = imagensAbertas[id] = r.data.img;
      }
      await salvaMapa(imagemSegura(u));
      fechaJanela();
    } catch (e) {
      if (st) st.textContent = 'Não foi possível usar essa imagem. ' + ((e && e.message) || '');
    }
  },
  async mpsemimg(b) {
    const tk = MAPA.toks.get(b.dataset.v);
    if (tk) trocaImagemDoToken(tk, '');
  },
  tkgcat(b) {
    document.querySelectorAll('#tk-gen [data-a=tkgcat]').forEach(x => x.classList.toggle('on', x === b));
    bancoDeTokensFiltra();
  },
  tkbpasta(b) {
    document.querySelectorAll('#tk-bib [data-a=tkbpasta]').forEach(x => x.classList.toggle('on', x === b));
    const p = b.dataset.v;
    document.querySelectorAll('#tk-bl .tkg[data-p]').forEach(x => (x.hidden = !!p && x.dataset.p !== p));
  },
  async tkgcria(b) {
    const x = TOKENS_GENERICOS[+b.dataset.i];
    if (!x) return;
    const q = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    b.disabled = true;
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
        q
      )
    )
      fechaJanela();
    else b.disabled = false;
  },
  tkgsalva(b) {
    const x = TOKENS_GENERICOS[+b.dataset.i];
    if (!x) return;
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tok',
      nome: x[1],
      pasta: x[0],
      img: imagemGenerica(x) || '',
      cor: x[4],
      tam: x[3],
      pv: '',
      ca: '',
      dados: {},
      updatedAt: Date.now()
    };
    gravaCriacoes();
    enviaCriacao(id);
    b.textContent = '✓';
    b.disabled = true;
    mostraRolagem({ label: 'Biblioteca', total: '⭐', det: x[1] + ' guardado na pasta ' + x[0] + '.' });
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
      o = CRIACOES[id] || { id, tipo: 'tok', dados: {} };
    const n = $('#tkb-n').value.trim() || 'Token';
    Object.assign(o, {
      nome: n,
      pasta: $('#tkb-p').value.trim() || 'Geral',
      img: imagemDoTokenNovo || '',
      cor: $('#tkb-c').value,
      tam: +$('#tkb-t').value || 1,
      pv: $('#tkb-pv').value === '' ? '' : +$('#tkb-pv').value,
      ca: $('#tkb-ca').value === '' ? '' : +$('#tkb-ca').value,
      updatedAt: Date.now()
    });
    CRIACOES[id] = o;
    gravaCriacoes();
    enviaCriacao(id);
    if (SESSAO) abreJanela(mapaTokenJanelaHTML());
    else fechaJanela();
    mostraRolagem({ label: 'Biblioteca', total: '⭐', det: n + ' salvo em ' + o.pasta + '.' });
  },
  tkbrm(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const h = CRIACOES[b.dataset.id];
    if (h) {
      h.deleted = true;
      h.updatedAt = Date.now();
      gravaCriacoes();
      enviaCriacao(h.id);
    }
    if (SESSAO) abreJanela(mapaTokenJanelaHTML());
    else fechaJanela();
  },
  cpPnjRec(b) {
    const t = MAPA.toks.get(b.dataset.id),
      j = +b.dataset.v;
    if (!t || !podeMexerNoToken(t)) return;
    const L = ((t.dados || {}).armas || []).map((w, i) => (i === j ? { ...w, mun: w.cap } : w));
    pedeAcao(
      'ac',
      g => {
        gastaAcao(g, t);
        salvaDadosDoToken(t, { armas: L });
        avisaNaMesa('🎒 ' + infoDoToken(t).nome + ' recarregou.');
      },
      { src: t }
    );
  },
  cpInimigo(b) {
    const k = b.dataset.v,
      x = cpIniciativaDe(k);
    if (!x) return;
    MAPA.tkIni = MAPA.tkIni === k ? null : k;
    if (MAPA.tkIni) {
      $('#tk-n').value = x.n;
      $('#tk-pv').value = x.pv;
      $('#tk-ca').value = x.pb.corpo;
      if ($('#tk-ref')) $('#tk-ref').value = x.at.ref;
    }
    document.querySelectorAll('[data-a=cpInimigo]').forEach(c => c.classList.toggle('on', c.dataset.v === MAPA.tkIni));
    const ix = $('#tk-inix');
    if (ix) ix.innerHTML = MAPA.tkIni ? cpIniciativaResumo(k) : 'Toque num inimigo para preencher PV, PB, REF, Evasão e armas.';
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
  async mptokcria(b) {
    const n = $('#tk-n').value.trim().slice(0, 40) || 'Criatura',
      q = Math.max(1, Math.min(20, +$('#tk-q').value || 1));
    b.disabled = true;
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
        q
      )
    )
      fechaJanela();
    else b.disabled = false;
  },
  async mpaddmembro(b) {
    const u = b.dataset.u;
    b.disabled = true;
    const mf = (membrosDaMesa.find(m => m.user_id === u) || {}).ficha;
    if (await novoToken({ dono: u, membro: u, tam: tamanhoDoToken(mf) })) fechaJanela();
    else b.disabled = false;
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
  async mptokmon(b) {
    const h = CRIACOES[b.dataset.id];
    if (!h) return;
    return tokenMonstroCria(b, h);
  },
  mpmonver(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t || !t.dados || !t.dados.mon) return;
    const m = { ...monstroVazio(), ...t.dados.mon, at: { ...monstroVazio().at, ...(t.dados.mon.at || {}) } };
    m.id = 'tk_' + t.id;
    monstrosMostrados[m.id] = m;
    const i = infoDoToken(t);
    abreJanela(
      (usosDoToken(t) && Object.keys(usosDoToken(t)).length
        ? `<button class="btn sm ghost" data-a="mondesc" data-v="${esc(t.id)}" style="float:right">🌙 Recuperar usos</button>`
        : '') +
        (i.pv ? `<p class="mute" style="margin:0 0 6px">No mapa: <b>PV ${i.pv[0]}/${i.pv[1]}</b>${i.temp ? ' +' + i.temp + ' temp.' : ''}</p>` : '') +
        fichaDoMonstroHTML({ ...m, nome: i.nome }) +
        `<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  },
  mpdano(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    let v = Math.max(0, +$('#mp-q').value || 0);
    if (!v) return;
    {
      const tp = ($('#mp-qt') || {}).value || '',
        q = danoDepoisDasDefesas(defesasDoToken(t), tp, v);
      if (q.txt) avisaNaMesa(esc(infoDoToken(t).nome) + ': ' + v + ' de ' + tp + ' → ' + q.v + ' (' + esc(q.txt) + ')');
      v = q.v;
      if (!v) return;
    }
    const d = t.dados || {};
    let tmp = +d.temp || 0;
    const u = Math.min(tmp, v);
    tmp -= u;
    v -= u;
    const hp = Math.max(0, (+d.hp || 0) - v);
    const cond = [...(d.cond || [])];
    if (hp === 0 && !cond.includes('inconsciente') && !cond.includes('morto') && !d.mon) cond.push('inconsciente');
    salvaDadosDoToken(t, { hp, temp: tmp, cond });
    registraNoResumo({ tok: t.id, v: v + u, s: null, ko: (+d.hp || 0) > 0 && hp === 0 });
  },
  mpcura(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const v = Math.max(0, +$('#mp-q').value || 0);
    if (!v) return;
    const d = t.dados || {};
    const hp = Math.min(+d.max || 9999, (+d.hp || 0) + v);
    salvaDadosDoToken(t, { hp, cond: (d.cond || []).filter(k => !(k === 'inconsciente' && hp > 0)) });
  },
  mpcond(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t) return;
    const d = t.dados || {},
      k = b.dataset.v,
      c = [...(d.cond || [])];
    const i = c.indexOf(k);
    if (i >= 0) c.splice(i, 1);
    else c.push(k);
    let ef = {};
    if (i >= 0 && efeitosDoToken(t).some(e => (e.cond || []).includes(k))) {
      const L = efeitosDoToken(t)
        .map(e => ({ ...e, cond: (e.cond || []).filter(z => z !== k) }))
        .filter(e => (e.cond || []).length || e.per || e.aa || e.ac || e.sm || efeitoTemNumero(e));
      ef = { efs: L.length ? L : undefined };
    }
    salvaDadosDoToken(t, { cond: c, ...ef, ...(k === 'exausto' ? { exa: i >= 0 ? undefined : 1 } : {}) });
  },
  mpexa(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t) return;
    const e = Math.max(1, Math.min(6, (+(t.dados || {}).exa || 1) + +b.dataset.v));
    salvaDadosDoToken(t, { exa: e, ...(e === 6 ? { cond: [...new Set([...((t.dados || {}).cond || []), 'morto'])] } : {}) });
    if (e === 6) avisaNaMesa('💀 ' + esc(infoDoToken(t).nome) + ' chegou a 6 níveis de exaustão e morre.');
  },
  mpalt(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t || !podeMexerNoToken(t) || !podeAndar(t)) return;
    const m = +gradeDoMapa().m || 1.5;
    alturaMuda(t, Math.max(0, Math.min(300, alturaDe(t) + m * +b.dataset.v)));
  },
  altok() {
    const a = COMBATE.alt;
    COMBATE.alt = null;
    fechaJanela();
    const t = a && MAPA.toks.get(a.t);
    if (t) alturaMuda(t, a.v, true);
  },
  mpcai(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t || !podeMexerNoToken(t)) return;
    const a = alturaDe(t),
      q = Math.min(20, Math.floor(a / 3));
    if (!a) return;
    const imu = imuneCondicao(t, 'caido');
    salvaDadosDoToken(t, { alt: undefined, ...(q && !imu ? { cond: [...new Set([...((t.dados || {}).cond || []), 'caido'])] } : {}) });
    if (q) {
      const r = rolaExpressao(q + 'd6');
      mostraRolagem({ label: infoDoToken(t).nome + ' · Queda de ' + textoEmMetros(a), total: r.total, det: r.det + ' de concussão' });
      publicaNaMesa({ label: infoDoToken(t).nome + ' · Queda de ' + textoEmMetros(a), total: r.total, det: r.det + ' de concussão' });
      danoAplica(t.id, r.total, 'concussão', 'Queda', false, true);
    } else avisaNaMesa(esc(infoDoToken(t).nome) + ' desceu ao chão.');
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
  async aoeok(b) {
    const A = MAPA.aoe;
    if (!A) return;
    const L = alvosDaArea();
    if (!L.length && !A.z && !A.zmov) return;
    if (A.zmov) {
      const o = OBJETOS_DA_MESA.m.get(A.zmov);
      MAPA.aoe = null;
      desenhaAreaCaixa();
      desenhaMapaObjetos();
      devolveArea(A);
      if (!o) return;
      const G0 = geometriaDaArea(o.dados),
        N = { ...o, dados: { ...o.dados, a: { x: Math.round(A.a.x), y: Math.round(A.a.y) }, b: { x: Math.round(A.b.x), y: Math.round(A.b.y) } } };
      await gravaObjeto(N);
      const G1 = geometriaDaArea(N.dados);
      if (iniciativaLigada()) for (const t of [...MAPA.toks.values()]) if (!zonaAlcanca(G0, t) && zonaAlcanca(G1, t)) await zonaGatilho(N, 'ent', t);
      return;
    }
    b.disabled = true;
    setTimeout(() => devolveArea(A), 50);
    const id = 'ar' + uid();
    gravaObjeto({
      id,
      tipo: 'area',
      dono: usuarioLogado.id,
      dados: {
        f: A.f,
        ...(A.W ? { w: Math.round(A.W) } : {}),
        a: { x: Math.round(A.a.x), y: Math.round(A.a.y) },
        b: { x: Math.round(A.b.x), y: Math.round(A.b.y) },
        cor: '#f97316',
        n: String(A.nome || '').slice(0, 60),
        ...(A.z ? { z: { ...A.z, L: Math.round(A.L), m: A.m, ...(A.alt ? { alt: A.alt } : {}) } } : {})
      }
    });
    if (A.z && A.z.cast && iniciativaLigada()) {
      const o = OBJETOS_DA_MESA.m.get(id);
      L.forEach(t => zonaGatilho(o, 'ent', t));
    }
    if (A.inst)
      setTimeout(() => {
        if (OBJETOS_DA_MESA.m.has(id)) apagaObjetos(id);
      }, 3500);
    try {
      fxArea(A, (A.dano && A.dano.tipo) || A.nome);
    } catch (e) {}
    MAPA.alvos = new Set(L.map(t => t.id));
    MAPA.aoe = null;
    desenhaAreaCaixa();
    desenhaMapaObjetos();
    desenhaMapaTokens();
    desenhaBarraDaMesa();
    if (A.z && (!L.length || !A.sv || A.z.semSv)) {
      MAPA.alvos = new Set();
      desenhaMapaTokens();
      desenhaBarraDaMesa();
      mostraRolagem({ label: A.nome, total: '🌀', det: 'Área criada. ' + esc(zonaTexto(A.z)) });
      return;
    }
    if (A.sv) {
      const ok = await pedeSalvaguarda({
        mg: A.mg,
        at: A.sv,
        cd: A.cd,
        nome: A.nome,
        dano: A.dano || null,
        cond: A.cond || null,
        ef: A.ef || null,
        src: A.tok || null,
        org: areaTemOrigem(A),
        semFx: true
      });
      if (ok)
        mostraRolagem({
          label: A.nome,
          total: '🛡 ' + L.length,
          det:
            'Salvaguarda de ' +
            NOME_DO_ATRIBUTO[A.sv] +
            ' CD ' +
            A.cd +
            ' pedida a: ' +
            L.map(t => esc(nomeVisto(t))).join(', ') +
            '. O dano rola no painel do mapa.'
        });
    } else mostraRolagem({ label: A.nome, total: '🎯 ' + L.length, det: L.length + ' alvo(s) marcados: ' + L.map(t => esc(nomeVisto(t))).join(', ') });
  },
  aoeanel() {
    const A = MAPA.aoe;
    if (!A || !A.anel) return;
    const mm = +gradeDoMapa().m || 1.5,
      c = tamanhoDaCelula();
    if (A.f === 'linha') {
      A.f0 = { f: 'linha', L: A.L, W: A.W };
      A.f = 'circ';
      A.L = (A.anel / mm) * c;
      A.W = 0;
      const cx = A.a ? A.a.x : centroDaTela().x,
        cy = A.a ? A.a.y : centroDaTela().y;
      A.a = { x: cx, y: cy };
      A.b = { x: cx + A.L, y: cy };
    } else {
      A.f = 'linha';
      A.L = A.f0.L;
      A.W = A.f0.W;
      A.fix = false;
      A.b = { x: A.a.x + A.L, y: A.a.y };
    }
    desenhaAreaCaixa();
    desenhaMapaObjetos();
  },
  async aoesem() {
    const A = MAPA.aoe;
    if (!A) return;
    MAPA.aoe = null;
    desenhaAreaCaixa();
    desenhaMapaObjetos();
    devolveArea(A);
    if (A.sv && MAPA.alvos && MAPA.alvos.size) {
      const ok = await pedeSalvaguarda({ mg: A.mg, at: A.sv, cd: A.cd, nome: A.nome, dano: A.dano || null, cond: A.cond || null, ef: A.ef || null });
      if (ok) mostraRolagem({ label: A.nome, total: '🛡', det: 'Salvaguarda pedida aos ' + MAPA.alvos.size + ' alvo(s) marcados.' });
    } else
      mostraRolagem({
        label: A.nome,
        total: A.sv ? 'CD ' + A.cd : '✦',
        det: A.sv
          ? 'Sem área: marque os alvos com 🎯 e use 🛡 Pedir salvaguarda (CD ' +
            A.cd +
            ', ' +
            NOME_DO_ATRIBUTO[A.sv] +
            ').' +
            (A.dano ? ' Dano: ' + esc(A.dano.expr) + '.' : '')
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
    MAPA.selTool = !MAPA.selTool;
    if (MAPA.selTool) {
      MAPA.areaAb = MAPA.desAb = MAPA.notaAb = MAPA.regua = false;
    } else {
      MAPA.msel = new Set();
      desenhaSelecao();
    }
    const m = $('#mapa');
    if (m) m.classList.toggle('seltool', !!MAPA.selTool);
    desenhaBarraDaMesa();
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
    const tk = MAPA.toks.get(b.dataset.v);
    if (!tk) return;
    const n = $('#au-n').value.trim() || 'Aura',
      r = Math.max(0.5, +$('#au-r').value || 3),
      cor = $('#au-c').value,
      sv = Math.max(0, +$('#au-s').value || 0),
      res = $('#au-d').value;
    fechaJanela();
    const L = [...((tk.dados || {}).auras || [])];
    L.push({ n, r, cor, sv, ...(res ? { res } : {}) });
    salvaDadosDoToken(tk, { auras: L });
  },
  auraautoon(b) {
    const tk = MAPA.toks.get(b.dataset.v);
    if (tk) salvaDadosDoToken(tk, { auraAutoOff: undefined });
  },
  mselimpa() {
    MAPA.msel = new Set();
    desenhaSelecao();
  },
  mselalvo() {
    const { T } = selecaoItens();
    MAPA.alvos = new Set(T.map(t => t.id));
    desenhaMapaTokens();
    desenhaBarraDaMesa();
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
      tk = T.filter(podeMexerNoToken),
      ob = O.filter(podeMexerNoObjeto);
    if (ob.length) {
      anotaDesfazer('objetos apagados', () => apagaObjetos(ob.map(o => o.id)));
      if (!tk.length) avisaApagado(ob.length, 'Objeto apagado.', 'objetos apagados.');
    }
    MAPA.msel = new Set();
    MAPA.sel = null;
    desenhaSelecao();
    if (tk.length) await tokenApagar(tk.map(t => t.id));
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
    const F_ = fichaDoMembro(usuarioLogado.id);
    if (!F_.c) return;
    if (SESSAO && mesaEhCyberpunk(SESSAO)) {
      if (!SESSAO.souMestre && combateTravado() && !iniciativaAberta()) {
        avisaNaMesa('A iniciativa abre quando o mestre ativar o modo combate.');
        return;
      }
      if (!SESSAO.souMestre && iniciativaLigada() && combateTravado() && entradasDaIniciativa().some(e => e.dados.u === usuarioLogado.id)) {
        avisaNaMesa('O combate já começou: a iniciativa não pode mais ser rolada de novo.');
        return;
      }
      const t = meuTokenNaCena() || { id: '', membro: usuarioLogado.id, dados: {} },
        X = cpIniciativaToken(t);
      if (!X) return;
      if (!t.id) X.o.dados.tok = null;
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
    const f = F_.f,
      c = F_.c,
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
    const t = MAPA.toks.get(b.dataset.v);
    if (t && !iniciativaLigada()) return;
    desenhaIniciativa();
    if (t) mapaFoca(t);
  },
  async inimapa() {
    if (!SESSAO.souMestre) return;
    const ja = new Set(entradasDaIniciativa().flatMap(e => [e.dados.tok || 'u:' + e.dados.u, ...(e.dados.toks || [])]));
    let n = 0;
    const out = [],
      grp = regraMarcada('grp'),
      gs = new Map();
    for (const t of MAPA.toks.values()) {
      if (MAPA._iniSo && !MAPA._iniSo.has(t.id)) continue;
      if (t.membro) {
        if (ja.has('u:' + t.membro) || ja.has(t.id)) continue;
        const X = iniciativaDoToken(t);
        if (X) out.push(X.o);
      } else {
        if (ja.has(t.id)) continue;
        if (grp && (t.dados || {}).mon) {
          const k = nomeDoGrupo(t) + '|' + !!t.oculto + '|' + ladoDe(t);
          (gs.get(k) || gs.set(k, []).get(k)).push(t);
        } else out.push(iniciativaDoToken(t).o);
      }
    }
    for (const [k, T] of gs) {
      const b = nomeDoGrupo(T[0]),
        e = entradasDaIniciativa().find(x => x.dados.gn === k);
      if (e) {
        const ids = [...new Set([...(e.dados.toks || [e.dados.tok]), ...T.map(t => t.id)])];
        out.push({ ...e, dados: { ...e.dados, toks: ids, n: textoDoGrupo(b, ids.length) } });
        continue;
      }
      const o = iniciativaDoToken(T[0]).o;
      if (T.length > 1 || grp) {
        o.dados.gn = k;
        o.dados.toks = T.map(t => t.id);
        o.dados.n = T.length > 1 ? textoDoGrupo(b, T.length) : o.dados.n;
      }
      out.push(o);
    }
    for (const o of out) {
      if (await gravaObjeto(o)) n++;
    }
    mostraRolagem({ label: 'Iniciativa', total: n ? '+' + n : '—', det: n ? n + ' entraram na iniciativa.' : 'Todos os tokens do mapa já estão na lista.' });
  },
  async initok(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t || !podeMexerNoToken(t) || OBJETOS_DA_MESA.initOcup) return;
    OBJETOS_DA_MESA.initOcup = true;
    try {
      if (!OBJETOS_DA_MESA.last) await carregaObjetosDaMesa();
      if (entradaDoToken(t)) {
        desenhaIniciativa();
        return;
      }
      const X = iniciativaDoToken(t);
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
    const t = MAPA.toks.get(b.dataset.v),
      e = t && entradaDoToken(t);
    if (!e || !podeMexerNoObjeto(e) || (!SESSAO.souMestre && iniciativaLigada())) return;
    const g = tiraDoGrupo(e, [t.id]);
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
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    abreJanela(
      `<h3>Nome do andar</h3><input id="and-n" maxlength="40" value="${esc(o.dados.n)}" aria-label="Nome do andar">` +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="andabre">Voltar</button>` +
        `<button class="btn pri" data-a="andnomeok" data-v="${esc(o.id)}">Salvar</button></div>`
    );
  },
  async andleva(b) {
    const a = b.dataset.v,
      L = [...MAPA.toks.values()].filter(t => t.membro && andarDe(t) !== a);
    for (const t of L) await salvaDadosDoToken(t, { and: a || undefined });
    vaiAoAndar(a);
    abreJanela(janelaDeAndares());
    avisaNaMesa(L.length ? 'O grupo está em ' + nomeDoAndar(a) + '.' : 'O grupo já estava aqui.');
  },
  async andapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.classList.add('on');
      b.textContent = 'Apagar?';
      return;
    }
    const a = b.dataset.v,
      nm = nomeDoAndar(a);
    for (const t of [...MAPA.toks.values()].filter(t => andarDe(t) === a)) await salvaDadosDoToken(t, { and: undefined });
    vaiAoAndar('');
    const ids = [...OBJETOS_DA_MESA.m.values()]
      .filter(o => (TIPOS_POR_ANDAR.includes(o.tipo) && (o.dados || {}).and === a) || (o.tipo === 'tp' && o.dados.b && o.dados.b.and === a))
      .map(o => o.id);
    andarNoDesfazer.delete(a);
    await apagaObjetos([a, ...ids]);
    abreJanela(janelaDeAndares());
    avisaNaMesa(nm + ' apagado. Os tokens dele foram para o térreo.');
  },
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
    const o = COMBATE.gatE,
      v = k => $('#ga-' + k).value.trim(),
      on = k => ($('#ga-' + k).checked ? 1 : 0);
    if (!o) return;
    const dn = v('d');
    if (dn)
      try {
        leExpressao(dn);
      } catch (e) {
        $('#ga-st').textContent = 'Não entendi o dano. Use algo como 2d6.';
        return;
      }
    const D = {
      ...o.dados,
      n: v('n') || 'Armadilha',
      tx: v('t'),
      q: +v('q') || 1,
      quem: v('w'),
      sv: v('s'),
      cd: +v('c') || 10,
      dano: dn,
      tp: v('p'),
      cond: v('k'),
      para: on('para'),
      uma: on('uma'),
      perg: on('perg'),
      voo: on('voo')
    };
    fechaJanela();
    await gravaObjeto({ ...o, dados: D });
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
  async gatapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar mesmo?';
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
  encq(b) {
    const x = ENCONTRO.L[+b.dataset.i];
    if (!x) return;
    x.q += +b.dataset.v;
    if (x.q < 1) ENCONTRO.L.splice(+b.dataset.i, 1);
    else x.q = Math.min(20, x.q);
    desenhaEncontro();
  },
  encabre(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    if (ENCONTRO.id === o.id) {
      ENCONTRO.id = '';
      ENCONTRO.nome = '';
      ENCONTRO.L = [];
    } else {
      ENCONTRO.id = o.id;
      ENCONTRO.nome = o.dados.n;
      ENCONTRO.L = clone(o.dados.L || []);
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
  async encapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar mesmo?';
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
      n = 0;
    for (const x of ENCONTRO.L) {
      const h = monstroDoEncontro(x.k);
      if (!h) continue;
      const m = { ...monstroVazio(), ...h, at: { ...monstroVazio().at, ...(h.at || {}) } },
        s = clone(m),
        pv = pvDoMonstro(m),
        tam = TAMANHO_EM_QUADRADOS[m.tam] || 1;
      delete s.img;
      delete s.updatedAt;
      if (
        !(await novoToken(
          {
            dono: usuarioLogado.id,
            nome: m.nome,
            cor: null,
            img: imagemSegura(m.img) || arteDoMonstro(m),
            tam,
            oculto: true,
            oy: y * tamanhoDaCelula(),
            dados: { mon: s, hp: pv, max: pv, ca: +m.ca || 10, temp: 0, cond: [], pub: false }
          },
          x.q
        ))
      )
        break;
      y += Math.max(1, tam);
      n += x.q;
    }
    fechaJanela();
    if (n)
      mostraRolagem({
        label: 'Encontro',
        total: '+' + n,
        det: n + ' criatura(s) no centro do mapa, escondidas dos jogadores. Arraste para o lugar e mostre quando quiser.'
      });
  },
  covabre() {
    if (SESSAO.souMestre) abreJanela(covilJanela());
  },
  async covok() {
    const L = $('#cov-t')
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
    if (await gravaObjeto({ id: 'cov-' + SESSAO.id, tipo: 'cov', oculto: true, dados: { ...((o || {}).dados || {}), L } }))
      if (!entradasDaIniciativa().some(e => e.id === idDoCovil()))
        await gravaObjeto({ id: idDoCovil(), tipo: 'ie', dados: { n: 'Covil', v: 20, d: -99, tok: null } });
    desenhaIniciativa();
  },
  covtira() {
    fechaJanela();
    tiraDaIniciativa([idDoCovil()]);
  },
  covusa(b) {
    const o = objetoDoCovil(),
      I = objetoDaIniciativa(),
      i = +b.dataset.v,
      x = o && (o.dados.L || [])[i];
    if (!x || !I) return;
    gravaObjeto({ ...o, dados: { ...o.dados, u: i, r: +I.dados.r || 1 } });
    const O = { label: 'Ação de covil · ' + x.n, total: '⚡', det: esc(x.t) };
    mostraRolagem(O);
    publicaNaMesa(O);
    desenhaIniciativa();
  },
  async inisur(b) {
    const e = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!SESSAO.souMestre || !e) return;
    const D = { ...e.dados },
      t = MAPA.toks.get(D.tok) || [...MAPA.toks.values()].find(x => entradaTemToken(e, x));
    if (!t) return;
    let tx;
    if (D.sur) {
      delete D.sur;
      if (D.v0 != null) {
        D.v = D.v0;
        delete D.v0;
      }
      tx = 'não está mais surpreso.';
    } else {
      D.sur = 1;
      if (regraDe(t) === '2014') tx = 'está surpreso: não age, não anda e não reage até o fim do primeiro turno.';
      else {
        const c = t.membro ? fichaDoMembro(t.membro).c : null,
          mon = (t.dados || {}).mon,
          h = mon ? { ...monstroVazio(), ...mon, at: { ...monstroVazio().at, ...(mon.at || {}) } } : null,
          n = sorteiaFace(20) + (c ? c.ini : h ? iniciativaDoMonstro(h) : 0) + vantagemNoTeste(t, 'ini').pen;
        D.v0 = D.v;
        D.v = c && c.iniVant ? n : Math.min(+D.v || 0, n);
        tx = 'está surpreso: iniciativa com desvantagem, de ' + D.v0 + ' para ' + D.v + '.';
      }
    }
    await gravaObjeto({ ...e, dados: D });
    avisaNaMesa('❗ ' + esc(D.n || '?') + ' ' + tx);
  },
  iniini() {
    const L = entradasDaIniciativa();
    if (!L.length) return;
    gravaObjeto({
      id: 'ini-' + SESSAO.id,
      tipo: 'ini',
      dados: { on: true, prep: false, r: 1, vez: L[0].id, vp: lugarNaFila(L[0]), cid: uid(), tt: { [L[0].id]: 1 }, tf: {}, pvp: pvpPelosLados() }
    }).then(ok => {
      if (ok) {
        resumoGarante();
        monstroInicio(L[0]);
        efeitosNoTurno(L[0], 'ini', false);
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
  async inimeufim(b) {
    const I = objetoDaIniciativa();
    if (!I || !ehMinhaVez()) return;
    b.disabled = true;
    const ok = await gravaObjeto({ id: 'fimt-' + usuarioLogado.id + '-' + uid(), tipo: 'fimt', dados: { vez: I.dados.vez, ts: Date.now() } });
    if (ok) {
      const el = elementoDoAviso();
      el.innerHTML = 'Turno encerrado. Passando a vez…';
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 3000);
    } else b.disabled = false;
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
  natk() {
    const f = minhaFicha();
    if (!f) return;
    const g = f.nAtk;
    delete f.nAtk;
    const a = ataquesPorAcao(f);
    if (g) f.nAtk = g;
    abreJanela(
      `<h3>⚔ Ataques por ação</h3><p class="mute" style="margin:0 0 8px">Pela ficha de ${esc(f.nome || '')}: <b>${a.n}</b>${a.de ? ' (' + esc(a.de) + ')' : ''}.` +
        ` Mude só se uma regra da casa ou item der outro número.</p>` +
        (`<label for="na-v">Quantidade (vazio = automático)</label><input id="na-v" type="number" min="1" max="20" inputmode="numeric" value="${esc(g || '')}"` +
          ` placeholder="${a.n}">`) +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="natkok">Salvar</button></div>`
    );
  },
  oanao(b) {
    MAPA.oa = MAPA.oa.filter(o => o.id !== b.dataset.v);
    if ($('#oam')) fechaReacao();
    setTimeout(oportunidadeProx, 300);
    fechaJanela();
    desenhaSalvaguardas();
  },
  oaatk(b) {
    const o = MAPA.oa.find(x => x.id === b.dataset.v);
    MAPA.oa = MAPA.oa.filter(x => x !== o);
    if ($('#oam')) fechaReacao();
    fechaJanela();
    desenhaSalvaguardas();
    if (!o) return;
    const E = MAPA.toks.get(o.e);
    let k = +b.dataset.k;
    if (!E || !MAPA.toks.has(o.a) || !podeMexerNoToken(E)) return;
    if (economiaDe(E).re) {
      avisaNaMesa('A reação já foi usada.');
      return;
    }
    if (o.mot && o.mot.prep) {
      const p = preparadaVale(E);
      if (!p) return;
      if (p.r.t !== 'arma') {
        soltaPreparada(E, o.a);
        return;
      }
      k = +p.r.k;
      gravaEconomia(E, { prep: undefined });
    }
    if (/^m\d+$/.test(b.dataset.k)) {
      oportunidadeMagia(E, o.a, +b.dataset.k.slice(1));
      return;
    }
    gravaEconomia(E, { re: 1 });
    if (E.membro === usuarioLogado.id) COMBATE.reac = true;
    desenhaIniciativa();
    if (k < 0) return;
    marcaAlvos([o.a]);
    COMBATE.oa = true;
    COMBATE.passe = true;
    COMBATE.livre = true;
    COMBATE.viaReac = true;
    try {
      const i = infoDoToken(E);
      if (i.f && E.membro !== usuarioLogado.id) {
        const f = i.f,
          c = fichaDoMembro(E.membro).c || calcula(f),
          w = f.armas[k];
        if (w) {
          const K = contaDoAtaque(f, w, c);
          rolaD20('Ataque · ' + w.nome + ' (' + i.nome + ') · ⚡ reação', K.hit, {
            cbOk: true,
            ecoOk: true,
            ataque: true,
            alc: alcanceDaArma(w),
            tipo: w.tipo || '',
            crit: c.crit,
            src: E.id,
            after: { label: 'Dano · ' + w.nome, expr: K.dmg }
          });
        }
      } else if (i.f) {
        const f = minhaFicha();
        if (f) {
          if (view === 'sessao') idDaFichaAberta = f.id;
          if (o.mot && o.mot.res) {
            f.res = f.res || {};
            f.res[o.mot.res] = (+f.res[o.mot.res] || 0) + 1;
            salvaFicha(f);
          }
          act.atk({ dataset: { v: String(k) } });
          if (o.mot && o.mot.dado)
            [COMBATE.pend, danoEsperando].forEach(p => {
              if (p && !p.kind && p.expr && !p.rev) {
                p.rev = 1;
                p.partes = [...(p.partes || partesDoDano(p.expr, p.tipo)), [o.mot.dado, p.tipo || '']];
                p.label += ' + ' + o.mot.n;
                p.sit = (p.sit || []).filter(z => z.id !== 'manobra');
              }
            });
        }
      } else {
        monstrosMostrados['tk_' + E.id] = { ...monstroVazio(), ...i.mon, id: 'tk_' + E.id, nome: i.nome };
        act.monatk_({ dataset: { id: 'tk_' + E.id, g: 'ac', i: String(k) } });
      }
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
  monrec(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t || !podeMexerNoToken(t)) return;
    const k = b.dataset.v,
      [g, i] = k.split('.'),
      x = ((infoDoToken(t).mon || {})[g] || [])[+i],
      u = usosDoMonstro(x),
      M = { ...usosDoToken(t) };
    if (u.rec) {
      M.rec = { ...(M.rec || {}) };
      if (M.rec[k]) delete M.rec[k];
      else M.rec[k] = 1;
    } else if (g === 'tr') {
      M.rl = ((+M.rl || 0) + 1) % (u.dia + 1);
    } else if (u.dia) {
      M.dia = { ...(M.dia || {}), [k]: ((+(M.dia || {})[k] || 0) + 1) % (u.dia + 1) };
    }
    salvaDadosDoToken(t, { mu: M });
    desenhaIniciativa();
    if ($('#modalroot .statb')) act.mpmonver({ dataset: { v: t.id } });
  },
  lepassa(b) {
    MAPA.leX = MAPA.leX || {};
    MAPA.leX[b.dataset.id] = vezAtual();
    desenhaSalvaguardas();
  },
  leusa(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t) return;
    const i = +b.dataset.i,
      m = infoDoToken(t).mon,
      x = m.le[i],
      nome = infoDoToken(t).nome,
      d = { id: 'tk_' + t.id, g: 'le', i: String(i) };
    monstrosMostrados[d.id] = { ...monstroVazio(), ...m, id: d.id, nome };
    const k = x.atk !== '' && x.atk != null ? -2 : leAtaque(m, x);
    if (k === -2) {
      act.monatk({ dataset: d });
      desenhaSalvaguardas();
      return;
    }
    if (x.cd && x.sv) {
      act.monsv({ dataset: d });
      desenhaSalvaguardas();
      return;
    }
    marcaUsoDoMonstro(t, 'le', i);
    desenhaSalvaguardas();
    if (k >= 0 && MAPA.alvos.size) {
      act.monatk_({ dataset: { ...d, g: 'ac', i: String(k) } });
      publicaNaMesa({ label: nome + ' · 👑 ' + x.n, total: '👑', det: '' });
      return;
    }
    mostraRolagem({ label: nome + ' · 👑 ' + x.n, total: '👑', det: esc(x.t || '') + (k >= 0 ? '<br>Marque o alvo com 🎯 e ataque:' : '') });
    if (k >= 0) {
      const D = $('#toast');
      const z = document.createElement('div');
      z.className = 'row';
      z.style.cssText = 'justify-content:center;margin-top:10px';
      z.innerHTML = `<button class="btn sm pri" data-a="lebote" data-id="${esc(d.id)}" data-g="ac" data-i="${k}">⚔ ${esc(m.ac[k].n)}</button>`;
      D.appendChild(z);
    }
  },
  usarl(b) {
    const sv = OBJETOS_DA_MESA.m.get(b.dataset.v),
      t = MAPA.toks.get(b.dataset.t),
      r = sv && respostasDaSalvaguarda(sv.id).find(x => x.dados.tok === b.dataset.t);
    if (!r || !t || resistenciasLendarias(t) < 1) return;
    salvaDadosDoToken(t, { mu: { ...usosDoToken(t), rl: (+usosDoToken(t).rl || 0) + 1 } });
    gravaObjeto({ ...r, dados: { ...r.dados, ok: true, vt: 'Resistência Lendária' } });
    publicaNaMesa({ label: infoDoToken(t).nome + ' · Resistência Lendária', total: '👑', det: 'A falha virou sucesso' });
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
  defapaga(b) {
    window._defOpen = true;
    mudaFicha(f => {
      f.defM = (f.defM || []).filter(x => x.id !== b.dataset.v);
    });
  },
  ignel(b) {
    const v = b.dataset.v;
    mudaFicha(f => {
      const n = ignoraPorAdepto(f);
      let L = (f.ignE || []).slice(0, n);
      L = L.includes(v) ? L.filter(x => x !== v) : [...L, v].slice(-n);
      f.ignE = L;
    });
  },
  defnova2() {
    defesaNova = { n: '', tp: 'res', t: [] };
    abreJanela(defesaNovaHTML());
  },
  deftok(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const m = infoDoToken(t).mon || {},
      d = t.dados || {},
      q = k => [...new Set([...tiposDe(m[k]), ...tiposDe(d[k])])];
    defesaNova = { tok: t.id, res: q('res'), imu: q('imu'), vul: q('vul') };
    abreJanela(defesaNovaHTML());
  },
  dntp(b) {
    defesaGuarda();
    defesaNova.tp = b.dataset.v;
    abreJanela(defesaNovaHTML());
  },
  dnt(b) {
    defesaGuarda();
    const k = defesaNova.tok ? b.dataset.k : 't',
      n = b.dataset.v,
      L = defesaNova[k];
    defesaNova[k] = n === 'todos' ? (L.length === TIPOS_DE_DANO.length ? [] : TIPOS_DE_DANO.slice()) : L.includes(n) ? L.filter(x => x !== n) : [...L, n];
    abreJanela(defesaNovaHTML());
  },
  dnok() {
    defesaGuarda();
    const d = defesaNova;
    if (!d) return;
    if (d.tok) {
      const t = MAPA.toks.get(d.tok);
      fechaJanela();
      if (!t) return;
      const m = (t.dados || {}).mon,
        p = {};
      ['res', 'imu', 'vul'].forEach(k => (p[k] = d[k].join(', ') || undefined));
      salvaDadosDoToken(
        t,
        m
          ? {
              mon: {
                ...m,
                ...Object.fromEntries(
                  ['res', 'imu', 'vul'].map(k => [k, tiposDe(m[k]).slice().sort().join() === d[k].slice().sort().join() ? m[k] || '' : p[k] || ''])
                )
              },
              res: undefined,
              imu: undefined,
              vul: undefined
            }
          : p
      );
      avisaNaMesa('🛡 Defesas de ' + esc(infoDoToken(t).nome) + ' atualizadas.');
      return;
    }
    if (!d.t.length) {
      avisaNaMesa('Escolha pelo menos um tipo de dano.');
      return;
    }
    fechaJanela();
    window._defOpen = true;
    mudaFicha(f => {
      f.defM = [...(f.defM || []), { id: uid(), n: d.n.trim().slice(0, 60) || 'Criada por você', tp: d.tp, t: d.t }];
    });
  },
  reacusa(b) {
    reacaoResolve(+b.dataset.v);
  },
  ecoesc(b) {
    const E_ = COMBATE.eco;
    COMBATE.eco = null;
    fechaJanela();
    if (!E_) return;
    const t = MAPA.toks.get(E_.t);
    if (!t) return;
    const v = b.dataset.v,
      e = economiaDe(t);
    if (v === 'livre') {
      E_.cb(null);
      return;
    }
    if (v === 'bo') {
      const x = (E_.bos || [])[+b.dataset.k];
      if (x && x.res) {
        const f = minhaFicha(),
          c = f && calcula(f),
          q = f && recursosDaFicha(f, c).find(z => x.res.includes(z.id));
        if (q) {
          if (q.max - (+(f.res || {})[q.id] || 0) < 1) {
            avisaNaMesa('Sem ' + q.n + ' para ' + x.n + '.');
            return;
          }
          f.res = f.res || {};
          f.res[q.id] = (+f.res[q.id] || 0) + 1;
          salvaFicha(f);
          if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
        }
      }
      E_.cb({ tp: 'bo', q: x ? x.q : 1 });
      return;
    }
    if (v === 'surto') {
      const f = minhaFicha();
      if (f) {
        f.res = f.res || {};
        f.res.surto = (+f.res.surto || 0) + 1;
        salvaFicha(f);
        if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
        investidaArcana(f); // Cavaleiro Arcano (40-ficha/192)
      }
    }
    gravaEconomia(t, { acx: (+e.acx || 0) + 1 });
    E_.cb({ tp: E_.tp });
  },
  ecotog(b) {
    const t = MAPA.toks.get(b.dataset.id);
    if (!t || !podeMexerNoToken(t)) return;
    const e = economiaDe(t),
      k = b.dataset.v;
    if (limiteDeAcoesLigado() && !SESSAO.souMestre && (k === 'ac' ? !temAcaoSobrando(e) : e[k])) {
      avisaNaMesa('🔒 Com os limites ligados, só o mestre devolve o que já foi usado.');
      return;
    }
    if (k === 'ac') gravaEconomia(t, temAcaoSobrando(e) ? { ac: (+e.ac || 0) + 1 } : { ac: Math.max(0, (+e.ac || 0) - 1), atq: 0 });
    else gravaEconomia(t, { [k]: e[k] ? undefined : 1 });
    if (k === 're') COMBATE.reac = !!economiaDe(t).re;
    desenhaIniciativa();
  },
  ecoac(b) {
    const t = MAPA.toks.get(b.dataset.id),
      v = b.dataset.v;
    if (!t || !podeMexerNoToken(t)) return;
    const e = economiaDe(t);
    if (['mira', 'paci', 'vento'].includes(v) && economiaClasse(t, v)) return;
    if (v === 'volta') {
      if (e.x0 == null) return;
      t.x = e.x0;
      t.y = e.y0;
      gravaEconomia(t, { mv: +e.mb || 0, ...(e.mb ? {} : { x0: undefined, y0: undefined }) });
      gravaMovimento(t);
      desenhaIniciativa();
      return;
    }
    if (v === 'estab' && mesaEhCyberpunk(SESSAO)) {
      const f = minhaFicha();
      if (!f || !ehCpr(f)) return;
      const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(x => x && x.id !== t.id),
        alvo = al || t;
      if (al && quadradosEntre(t, al) > 1) {
        avisaNaMesa('Para estabilizar, chegue a 2 m de ' + infoDoToken(al).nome + '.');
        return;
      }
      const pv = infoDoToken(alvo).pv || [],
        hp = +pv[0],
        mx = +pv[1];
      if (!mx || hp >= mx) {
        avisaNaMesa(infoDoToken(alvo).nome + ' não está ferido.');
        return;
      }
      pedeAcao(
        'ac',
        g => {
          gastaAcao(g, t);
          const c = cpCalcula(f),
            ks = ['primeiros_socorros', 'medicamentos'].map(k => [k, +f.cp.per[k] || 0]).sort((a, b) => b[1] - a[1])[0],
            P = cpPericiaDe(ks[0]),
            dv = hp < 1 ? 15 : hp <= Math.ceil(mx / 2) ? 13 : 10,
            r = cpRolaDado(c.at.tec + ks[1] + c.mod),
            ok = r.total > dv;
          const det =
            cpConta(r, [['TEC', c.at.tec], [P ? P[1] : ks[0], ks[1]], ...(c.mod ? [['ferimento', c.mod]] : [])]) +
            (`<div class="cpres${ok ? ' hit' : ''}"><span>DV ${dv} (${hp < 1 ? 'mortalmente' : hp <= Math.ceil(mx / 2) ? 'gravemente' : 'levemente'} ferido)</span>` +
              `<b>${ok ? 'estabilizou' : 'não conseguiu'}</b></div>`) +
            (ok ? `<small class="cpnota cpnl">${hp < 1 ? 'Volta a 1 PV e sai do estado mortal. ' : ''}Agora cura TCO por dia de descanso.</small>` : '');
          if (ok && hp < 1) danoAplica(alvo.id, 1 - hp, '', f.nome, true);
          publicaNaMesa({ label: 'Estabilizar · ' + infoDoToken(alvo).nome, total: r.total, det, nat: r.implode ? 1 : undefined });
          mostraRolagem({ label: 'Estabilizar ' + infoDoToken(alvo).nome, total: r.total, det, mudo: true, fica: true });
          desenhaIniciativa();
        },
        { src: t }
      );
      return;
    }
    if (v === 'rec' && mesaEhCyberpunk(SESSAO)) {
      const a = cpRecargaArma(t);
      if (!a) return;
      pedeAcao(
        'ac',
        g => {
          gastaAcao(g, t);
          const f = t.membro === usuarioLogado.id ? minhaFicha() : null;
          const w = f && ehCpr(f) ? f.cp.armas.find(x => x.n === a.n && +x.cap === +a.cap && (+x.mun || 0) < +x.cap) : null;
          if (w) {
            w.mun = +w.cap;
            salvaFicha(f);
            const m = membrosDaMesa.find(y => y.user_id === usuarioLogado.id);
            if (m) m.ficha = clone(f);
            if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
          }
          avisaNaMesa('🎒 ' + infoDoToken(t).nome + ' recarregou ' + (a.n || 'a arma') + (w ? ' (' + w.mun + '/' + w.cap + ')' : '') + '.');
          desenhaIniciativa();
        },
        { src: t }
      );
      return;
    }
    if (v === 'lev' && mesaEhCyberpunk(SESSAO)) {
      pedeAcao(
        'ac',
        g => {
          gastaAcao(g, t);
          salvaDadosDoToken(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido') });
          desenhaIniciativa();
        },
        { src: t }
      );
      return;
    }
    if (v === 'lev') {
      const V = deslocamentoDe(t),
        c = V.v / 2;
      if (!V.v || limiteDeMovimento(t) - (+e.mv || 0) < c - 0.05) {
        avisaNaMesa('Sem movimento suficiente para levantar (precisa de ' + textoEmMetros(c) + ').');
        return;
      }
      const L = efeitosDoToken(t)
        .map(x => ({ ...x, cond: (x.cond || []).filter(k => k !== 'caido') }))
        .filter(efeitoVivo);
      salvaDadosDoToken(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido'), efs: L.length ? L : undefined });
      gravaEconomia(t, { mv: (+e.mv || 0) + c });
      desenhaIniciativa();
      return;
    }
    if (v === 'prep') {
      abreJanela(preparadaHTML(t));
      return;
    }
    if (v === 'aga') {
      abreJanela(disputaHTML(t));
      return;
    }
    if (v === 'sol') {
      pedeAcao(
        'ac',
        g => {
          gastaAcao(g, t);
          disputaEscapa(t);
          desenhaIniciativa();
        },
        { src: t }
      );
      return;
    }
    if (v === 'esc') {
      pedeAcao(
        caRapida(t, 'esc'),
        g => {
          gastaAcao(g, t);
          esconde(t);
          desenhaIniciativa();
        },
        { src: t }
      );
      return;
    }
    if (v === 'aju') {
      const L = inimigosPerto(t);
      if (!L.length) {
        avisaNaMesa('Chegue ao lado de um inimigo para ajudar um aliado a atacá-lo.');
        return;
      }
      if (L.length === 1) {
        usaAjuda(t, L[0]);
        return;
      }
      COMBATE.ct = { t: t.id };
      abreJanela(
        `<h3>🤝 Ajudar contra quem?</h3><div class="cfgl">` +
          L.map(x => `<button class="cfgi" data-a="ctajuda" data-v="${esc(x.id)}"><b>${esc(nomeVisto(x))}</b></button>`).join('') +
          `</div>` +
          `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    if (v === 'solta' || v === 'prepx') {
      const p = preparadaVale(t);
      if (!p) return;
      if (v === 'prepx') {
        gravaEconomia(t, { prep: undefined });
        limpaPreparada();
        desenhaIniciativa();
        return;
      }
      const a = p.alv || [...MAPA.alvos][0] || '';
      if (p.r.t === 'arma') {
        if (!a) {
          avisaNaMesa('Marque um alvo no mapa antes de soltar o ataque.');
          return;
        }
        MAPA.oa = [...MAPA.oa, { id: 'pr' + uid(), e: t.id, a, ts: Date.now(), vi: 1, mot: { n: 'Ação preparada', prep: 1 } }];
        act.oaatk({ dataset: { v: MAPA.oa[MAPA.oa.length - 1].id, k: '0' } });
      } else soltaPreparada(t, a);
      return;
    }
    pedeAcao(
      v === 'esq' ? 'ac' : caRapida(t, v),
      g => {
        gastaAcao(g, t);
        const p = v === 'dash' ? { dx: (+economiaDe(t).dx || 0) + 1 } : { [v]: 1 };
        gravaEconomia(t, p);
        if (v === 'des') reacoesAoDesengajar(t);
        desenhaIniciativa();
        const N = {
          dash: [
            '🏃',
            (mesaEhCyberpunk(SESSAO) ? 'Correndo' : 'Disparada') + ': seu movimento aumentou para ' + textoEmMetros(limiteDeMovimento(t)) + ' neste turno.'
          ],
          esq: ['🛡', 'Esquivando até o começo do próximo turno: ataques contra você têm desvantagem e suas ' + 'salvaguardas de Destreza têm vantagem.'],
          des: ['💨', 'Desengajado: seu movimento não provoca ataques de oportunidade neste turno.']
        }[v];
        mostraRolagem({ label: infoDoToken(t).nome, total: N[0], det: N[1] });
        publicaNaMesa({ label: infoDoToken(t).nome + ' · ' + { dash: 'Disparada', esq: 'Esquivar', des: 'Desengajar' }[v], total: N[0], det: '' });
      },
      { src: t }
    );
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
    const o = OBJETOS_DA_MESA.m.get(DIARIO.id),
      c = o && DIARIO.tx.get(o.id);
    if (!c || !podeMexerNoObjeto(o)) return;
    DIARIO.ed = { id: o.id, t: o.dados.t || '', c: o.dados.c || 'Outros', o: !!o.oculto, x: c.x };
    desenhaDiario(true);
  },
  diacancela(b) {
    const m = $('#dia-x') && DIARIO.ed && $('#dia-x').value !== DIARIO.ed.x;
    if (m && !b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Descartar o texto?';
      return;
    }
    DIARIO.ed = null;
    desenhaDiario(true);
  },
  diasalva() {
    return diaGrava();
  },
  async diaapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = b.dataset.v;
    DIARIO.ed = null;
    DIARIO.id = '';
    DIARIO.tx.delete(id);
    await apagaObjetos(id);
    desenhaDiario(true);
  },
  ctfaz(b) {
    const t = MAPA.toks.get((COMBATE.ct || {}).t),
      s = $('#ct-a'),
      a = s && MAPA.toks.get(s.value),
      v = b.dataset.v;
    fechaJanela();
    if (!t || !a || !podeMexerNoToken(t)) return;
    pedeAcao(
      'atk',
      g => {
        gastaAcao(g, t);
        disputaResolve(t, a, v);
        desenhaIniciativa();
      },
      { src: t }
    );
  },
  ctlarga(b) {
    const t = MAPA.toks.get((COMBATE.ct || {}).t),
      a = MAPA.toks.get(b.dataset.v);
    fechaJanela();
    if (t && a)
      tiraEfeito(
        a.id,
        efeitosDoToken(a)
          .filter(e => e.n === 'Agarrar' && e.src === t.id)
          .map(e => e.id)
      );
  },
  movok(b) {
    const m = COMBATE.mov;
    COMBATE.mov = null;
    fechaJanela();
    const t = m && MAPA.toks.get(m.t);
    if (!t) return;
    t.x = m.x;
    t.y = m.y;
    if (b.dataset.v === 'des') {
      gastaAcao({ tp: caRapida(t, 'des') }, t);
      gravaEconomia(t, { des: 1 });
      reacoesAoDesengajar(t);
    }
    const e = economiaDe(t),
      oaL = [...new Set(m.S.flatMap(s => quemTemOportunidade(t, ...s)))];
    if (b.dataset.v === 'dash') {
      gastaAcao({ tp: caRapida(t, 'dash') }, t);
      gravaEconomia(t, { dx: (+e.dx || 0) + 1 });
    }
    gravaEconomia(t, { mv: (+e.mv || 0) + m.d, ...(oaL.length ? { x0: m.x, y0: m.y, mb: (+e.mv || 0) + m.d } : e.x0 == null ? { x0: m.x0, y0: m.y0 } : {}) });
    if (oaL.length) avisaOportunidade(t, oaL);
    m.S.forEach(s => movimentoReage(t, ...s));
    gravaMovimento(t);
    zonaAnda(t, m.S);
    levaPreso(t, m.x - m.x0, m.y - m.y0);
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
  efxc(b) {
    const on = !b.classList.contains('on');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  },
  efcria(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const v = id => {
        const x = $('#' + id);
        return x ? x.value.trim() : '';
      },
      cond = [...document.querySelectorAll('#efx-c .chip.on')].map(x => x.dataset.v),
      per = v('efx-pe'),
      M = { src: v('efx-s') || null, livre: 1 };
    if (per) {
      try {
        leExpressao(per);
      } catch (e) {
        $('#efx-st').textContent = 'Não entendi os dados de dano. Use algo como 1d6 ou 2d4+1.';
        $('#efx-pe').focus();
        return;
      }
      const tp = v('efx-pt');
      M.per = { q: v('efx-pq'), e: per, tp: tp === 'cura' ? '' : tp, ...(tp === 'cura' ? { cura: 1 } : {}) };
    }
    const d = v('efx-d');
    if (d) {
      const [n, q, anc] = d === 'rod' ? [Math.max(1, Math.min(600, +v('efx-r') || 1)), 'ini', 'src'] : d.split('|');
      Object.assign(M, { n: +n, q, anc });
    }
    if (v('efx-sa')) M.rep = { at: v('efx-sa'), cd: +v('efx-sc') || 10, q: v('efx-sq') };
    ['ac', 'aa', 'sm'].forEach(k => {
      if (v('efx-' + k)) M[k] = +v('efx-' + k);
    });
    if (+v('efx-ca')) M.ca = +v('efx-ca');
    if (v('efx-df') && v('efx-dt')) M[v('efx-df')] = v('efx-dt');
    const dx = v('efx-da').replace(/^\+/, '').replace('−', '-');
    if (dx) {
      try {
        leExpressao(dx);
      } catch (e) {
        $('#efx-st').textContent = 'Não entendi o dado extra. Use 1d4 ou -1d4.';
        $('#efx-da').focus();
        return;
      }
      const w = v('efx-dx');
      if (w.includes('a')) M.da = dx;
      if (w.includes('s')) M.ds = dx;
    }
    const ex = cond.length || per || M.rep || M.ac || M.aa || M.sm || efeitoTemNumero(M),
      nome = v('efx-n') || (cond.length ? cond.map(nomeDaCondicao).join(', ') : 'Efeito');
    if (!ex && !v('efx-n')) {
      $('#efx-st').textContent = 'Dê um nome ou escolha pelo menos uma condição, dano ou bônus.';
      return;
    }
    if ($('#efx-k').checked) {
      M.conc = 1;
      const s = MAPA.toks.get(M.src),
        i = s && infoDoToken(s);
      if (i && i.f) {
        if (!i.f.conc) {
          $('#efx-st').textContent = i.nome + ' não está se concentrando em nada. Desmarque a opção ou conjure a magia antes.';
          return;
        }
        M.mag = i.f.conc;
      } else if (s && podeMexerNoToken(s) && !i.cond.includes('concentrando'))
        salvaDadosDoToken(s, { cond: [...((s.dados || {}).cond || []), 'concentrando'] });
    }
    const ids = [t.id, ...($('#efx-al') && $('#efx-al').checked ? [...MAPA.alvos].filter(id => id !== t.id) : [])];
    fechaJanela();
    pedeCondicoes(ids, cond, nome, M);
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
        : 'Tokens ficam exatamente onde você soltar. Dica: com o encaixe ligado, segure Alt ' + 'ao soltar para posicionar livre.'
    });
  },
  rsver() {
    if (leResumo() && resumoDoCombate.ev.length) abreJanela(resumoHTML(somaResumo(), true));
  },
  rsmostra(b) {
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
    b.disabled = true;
    b.textContent = '✓ Mostrado';
  },
  recvai(b) {
    const R_ = COMBATE.rec;
    COMBATE.rec = null;
    fechaJanela();
    const t = R_ && MAPA.toks.get(R_.t);
    if (!t) return;
    if (b.dataset.v === 'nova') {
      gravaEconomia(t, { atq: 0, rcs: [] });
    } else COMBATE.recJa = true;
    COMBATE.conf = true;
    try {
      R_.go();
    } finally {
      COMBATE.conf = COMBATE.recJa = false;
    }
  },
  inifim(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para confirmar';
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
  },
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
  deslimpa(b) {
    const todos = b.dataset.v === 'todos' && SESSAO.souMestre;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar?';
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
    const t = MAPA.toks.get(b.dataset.id);
    if (!t) return;
    const a = [...((t.dados || {}).aneis || [])],
      c = b.dataset.v,
      i = a.indexOf(c);
    if (i >= 0) a.splice(i, 1);
    else {
      a.push(c);
      if (a.length > 3) a.shift();
    }
    salvaDadosDoToken(t, { aneis: a.length ? a : undefined });
  },
  mptrv(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (t) salvaDadosDoToken(t, { trava: (t.dados || {}).trava ? undefined : 1 });
  },
  async cenanova(b) {
    const n = $('#cn-n').value.trim();
    b.disabled = true;
    b.textContent = 'Salvando…';
    if (await cenaSalva(n || 'Cena ' + (cenas().length + 1))) abreJanela(cenasJanelaHTML());
    else {
      b.disabled = false;
      b.textContent = 'Salvar o mapa atual';
    }
  },
  async cenaatualiza(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Substituir?';
      return;
    }
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    b.disabled = true;
    if (await cenaSalva(o.dados.nome, o.id)) abreJanela(cenasJanelaHTML());
  },
  async cenacarrega(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Trocar o mapa?';
      return;
    }
    b.disabled = true;
    await cenaCarrega(b.dataset.v);
  },
  async cenarm(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar?';
      return;
    }
    await apagaObjetos([b.dataset.v, ...[...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cand' && o.dados.c === b.dataset.v).map(o => o.id)]);
    abreJanela(cenasJanelaHTML());
  },
  mptokbib(b) {
    const h = CRIACOES[b.dataset.id];
    if (!h) return;
    const q = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    b.disabled = true;
    novoToken(
      {
        dono: usuarioLogado.id,
        nome: h.nome,
        cor: h.cor || null,
        img: imagemSegura(h.img) || null,
        img2: imagemSegura(h.img2) || null,
        tam: +h.tam || 1,
        oculto: !!($('#tk-o') && $('#tk-o').checked),
        dados: {
          ...(h.dados || {}),
          ...(+h.pv ? { hp: +h.pv, max: +h.pv } : {}),
          ...(h.ca !== '' && h.ca != null ? { ca: +h.ca } : {}),
          cond: [],
          pub: !SESSAO.souMestre
        }
      },
      q
    ).then(ok => {
      if (ok) fechaJanela();
      else b.disabled = false;
    });
  },
  mptoksalva(b) {
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const i = infoDoToken(t),
      d = { ...(t.dados || {}) };
    delete d.cond;
    delete d.efs;
    delete d.eco;
    delete d.mu;
    delete d.zt;
    delete d.exa;
    delete d.forma;
    delete d.trava;
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tok',
      pasta: d.mon ? 'Monstros' : 'Geral',
      nome: i.nome0 || i.nome,
      img: MAPA.imgs[t.id] || '',
      img2: MAPA.imgs2[t.id] || '',
      cor: t.cor || '',
      tam: +t.tam || 1,
      pv: +d.max || '',
      ca: d.ca ?? '',
      dados: d,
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
  async sqenvia(b) {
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
      G = membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre && m.ficha_id);
    if (xp && G.length) {
      b.disabled = true;
      const q = Math.floor(xp / G.length),
        X = { ...((SESSAO.tema || {}).xp || {}) };
      G.forEach(m => (X[m.user_id] = xpDe(m.user_id) + q));
      if (await gravaRegras({ xp: X }))
        publicaNaMesa({ label: 'Experiência', total: '+' + comMilhar(q) + ' XP', det: 'Para cada um dos ' + G.length + ' personagens.' });
      $('#sq-xp').value = '';
      b.disabled = false;
      if (!itens.length && !po) {
        mostraRolagem({ label: 'Experiência', total: '+' + comMilhar(q) + ' XP', det: 'Para cada personagem.' });
        return;
      }
    }
    if ($('#sq-p').value === 'div' && (itens.length || po)) {
      if (!G.length) {
        $('#sq-st').textContent = 'Ninguém da mesa tem personagem escolhido ainda.';
        return;
      }
      b.disabled = true;
      const nm = $('#sq-n').value.trim().slice(0, 40) || 'Saque',
        ts = Date.now(),
        R_ = divideMoedas(po, G.length),
        L = [
          ...(po
            ? G.map((m, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nm + ': sua parte', para: m.user_id, itens: [], po: R_[i], ts } })).filter(
                o => o.dados.po > 0
              )
            : []),
          ...itens.map((x, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nm, para: 'todos', itens: [x], po: 0, ts: ts - i - 1 } }))
        ];
      if (await gravaVariosObjetos(L)) {
        MAPA.sqItens = [{ n: '', q: 1 }];
        MAPA.sqF = {};
        abreJanela(saqueModalHTML());
        mostraRolagem({
          label: 'Saque dividido',
          total: po ? R_[R_.length - 1] + (R_[0] !== R_[R_.length - 1] ? ' ou ' + R_[0] : '') + ' ' + saqueMoeda() : '🎁',
          det: (po ? 'Para cada um dos ' + G.length + ' personagens.' : '') + (itens.length ? ' Cada item fica com quem pegar primeiro.' : '')
        });
      } else b.disabled = false;
      return;
    }
    if (!itens.length && !po) {
      $('#sq-st').textContent = 'Coloque pelo menos um item ou ouro.';
      return;
    }
    b.disabled = true;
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
    } else b.disabled = false;
  },
  sqapaga(b) {
    const ids = [b.dataset.v, ...quemPegouSaque(b.dataset.v).map(o => o.id)];
    apagaObjetos(ids);
    setTimeout(() => abreJanela(saqueModalHTML()), 50);
  },
  async sqpega(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    const fid = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id,
      f = fid && fichas[fid];
    if (!f) {
      mostraRolagem({ label: 'Saque', total: '—', det: 'Escolha o seu personagem na sessão (topo da página) para receber o saque.' });
      return;
    }
    if (o.dados.para === 'todos' && quemPegouSaque(o.id).length) {
      mostraRolagem({ label: 'Saque', total: '—', det: 'Alguém já pegou esse saque.' });
      saqueRecebeJanela();
      return;
    }
    b.disabled = true;
    const ok = await gravaObjeto({ id: 'sqok-' + o.id + '-' + usuarioLogado.id, tipo: 'sqok', dono: usuarioLogado.id, dados: { sq: o.id, ts: Date.now() } });
    if (!ok) {
      b.disabled = false;
      return;
    }
    f.itens = f.itens || [];
    (o.dados.itens || []).forEach(x => {
      const q = Math.max(1, +x.q || 1);
      if (x.k && TALENTOS_E_ITENS.I[x.k]) {
        for (let i = 0; i < q; i++) adicionaItem(f, x.k);
      } else f.itens.push({ k: '', n: x.n, q, kg: 0, eq: false, sint: false, max: 0, cg: 0 });
    });
    f.moedas = f.moedas || { pc: 0, pp: 0, po: 0 };
    f.moedas.po = (+f.moedas.po || 0) + (+o.dados.po || 0);
    salvaFicha(f);
    mostraRolagem({ label: 'Saque · ' + (f.nome || ''), total: '🎁', det: 'Foi para o inventário: ' + saqueItensTexto(o.dados) });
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
  somrm(b) {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    const d = { ...o.dados },
      i = +b.dataset.v;
    d.lista = d.lista.filter((_, k) => k !== i);
    if (d.play && +d.i === i) d.play = false;
    else if (+d.i > i) d.i--;
    gravaObjeto({ ...o, dados: d }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somplay(b) {
    MUSICA.ok = true;
    const o = objetoDeAmbiente('som');
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, i: +b.dataset.v, play: true, t0: Date.now(), pos: 0 } }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somstop() {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, play: false } }).then(() => abreJanela(ambienteJanelaHTML()));
  },
  somloop(b) {
    const o = objetoDeAmbiente('som');
    if (!o) return;
    const d = o.dados,
      pos = d.play ? (+d.pos || 0) + (Date.now() - (+d.t0 || Date.now())) / 1000 : 0;
    gravaObjeto({ ...o, dados: { ...d, loop: b.checked, t0: Date.now(), pos } });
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
  async grupodescaplica(b) {
    fechaJanela();
    const f = minhaFicha();
    if (!f) return;
    idDaFichaAberta = f.id; // o descanso age na ficha aberta (F())
    /* Cyberpunk: um dia de descanso (cpr-abas/025); nunca o descanso curto ou longo do D&D numa ficha de Cyberpunk */
    if (ehCpr(f)) {
      if (b.dataset.v !== 'dia') return;
      await moduloCpr('cpr-abas');
      if (act.cpsDescanso) act.cpsDescanso();
      return;
    }
    if (b.dataset.v === 'dia') return;
    if (b.dataset.v === 'longo') act.longo();
    else act.curto();
  },
  relmais(b) {
    const r = objetoDeAmbiente('rel');
    gravaCalendario(((r && +r.dados.min) || 480) + +b.dataset.v).then(() => abreJanela(ambienteJanelaHTML()));
    efeitosPassamTempo(+b.dataset.v); // efeitos de minutos e horas vencem fora do combate (060)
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
    const h = CRIACOES[b.dataset.id];
    if (!h) return;
    const L = tabelaLinhas(h);
    if (!L.length) return;
    const W = L.reduce((a, x) => a + x.p, 0),
      n = sorteiaFace(W);
    let acc = 0,
      res = L[0];
    for (const x of L) {
      acc += x.p;
      if (n <= acc) {
        res = x;
        break;
      }
    }
    fechaJanela();
    mostraRolagem({ label: 'Tabela · ' + (h.nome || ''), total: '📜', det: '<b style="font-size:16px">' + esc(res.t) + '</b><br>d' + W + ' = ' + n });
    if (SESSAO) publicaNaMesa({ label: 'Tabela · ' + (h.nome || ''), total: n, det: 'd' + W + ' → ' + res.t });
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
  murlimpa(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar paredes, portas e luzes?';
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
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    const d = { ...o.dados };
    delete d.z;
    fechaJanela();
    gravaObjeto({ ...o, dados: d });
  },
  zonaok(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!o) return;
    const v = id => $('#' + id).value.trim(),
      on = id => [...document.querySelectorAll('#' + id + ' .chip.on')].map(x => x.dataset.v),
      w = on('zn-w'),
      de = v('zn-d'),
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
    const a = o.dados.z || {},
      z = { ...a, n: v('zn-n') || 'Área', tr: [], dif: $('#zn-f').checked ? 1 : 0 };
    if (w.length && (de || cond.length)) {
      const x = {
        w,
        ...(de ? { dano: { expr: de, tipo: v('zn-t'), metade: $('#zn-m').checked } } : {}),
        ...(cond.length ? { cond, ef: { ...(((a.tr || [])[0] || {}).ef || {}), src: a.src || null, zn: 1 } } : {})
      };
      if (v('zn-s')) {
        x.sv = v('zn-s');
        x.cd = +v('zn-c') || 10;
      } else x.auto = 1;
      z.tr.push(x);
      (a.tr || []).slice(1).forEach(y => z.tr.push(y));
    }
    const r = Math.floor(+v('zn-r'));
    if (r > 0) {
      z.rest = r;
      z.q = z.q || 'ini';
      z.anc = z.anc || null;
    } else delete z.rest;
    fechaJanela();
    gravaObjeto({ ...o, dados: { ...o.dados, n: z.n, z } });
    MAPA.selH = '';
    desenhaPainelDoToken();
  },
  zonamove(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v),
      d = o && o.dados,
      z = d && d.z;
    if (!z || !podeMexerNoObjeto(o)) return;
    const L = Math.max(Math.abs(d.b.x - d.a.x), Math.abs(d.b.y - d.a.y));
    comecaArea({ f: d.f, m: (L / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5), livre: 1, nome: 'Mover ' + z.n, lab: geometriaDaArea(d).lab, zmov: o.id });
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
  async svenvia(b) {
    const de = $('#sv-d').value.trim();
    if (de) {
      try {
        leExpressao(de);
      } catch (e) {
        $('#sv-d').focus();
        return;
      }
    }
    b.disabled = true;
    const ok = await pedeSalvaguarda({
      at: $('#sv-a').value,
      cd: +$('#sv-cd').value || 10,
      nome: $('#sv-n').value.trim(),
      dano: de ? { expr: de, tipo: $('#sv-t').value, metade: $('#sv-m').checked } : null
    });
    if (ok) fechaJanela();
    else b.disabled = false;
  },
  async svrola(b) {
    const sv = OBJETOS_DA_MESA.m.get(b.dataset.v),
      t = MAPA.toks.get(b.dataset.t),
      por = !!(t && SESSAO.souMestre && t.membro && t.membro !== usuarioLogado.id),
      f = por ? fichaDoMembro(t.membro).f : minhaFicha();
    if (!sv || !t) return;
    if (respostasDaSalvaguarda(sv.id).some(x => x.dados.tok === t.id)) {
      if (!por) fechaJanela();
      return;
    }
    if (!f) {
      avisaNaMesa('Sem ficha para rolar por ' + infoDoToken(t).nome + '.');
      return;
    }
    const c = calcula(f),
      at = sv.dados.at,
      AB = auraSalvaguardaBonus(t),
      V = ajusteDaSalvaguarda(vantagemNoTeste(t, 'sv', at), t, sv),
      DD = rolaDadosExtras(V.dd),
      bonus = c.sv[at] + AB.v + V.pen + DD.v,
      pen = desvantagemDaArmadura(c, at),
      m = juntaVantagem(V, modoDoD20 === 1, modoDoD20 === -1 || pen.dis),
      a = sorteiaFace(20),
      x = m ? sorteiaFace(20) : null;
    let n = m === 1 ? Math.max(a, x) : m === -1 ? Math.min(a, x) : a,
      hl = '';
    const presagio = pressagioDoToken(t); // Presságio de um adivinho (40-ficha/192): troca o d20
    if (presagio) {
      n = +presagio.pres;
      hl = presagio.n + ': o d20 vira ' + n;
      tiraEfeito(t.id, [presagio.id]);
    }
    if (!presagio && n === 1 && /halfling|pequenino/i.test(especieDe(f).n)) {
      n = sorteiaFace(20);
      hl = 'Sorte de halfling: o 1 virou ' + n;
    }
    let tot = n + bonus,
      ok = !V.falha && tot >= sv.dados.cd,
      rsg = '';
    b.disabled = true;
    marcaResolvido('svp-' + sv.id + '-' + t.id);
    if (!por) {
      MAPA.svPrompt = null;
      fechaJanela();
      if (!ok && !V.falha && regraLigada('rea')) {
        const r = await salvaguardaResgata(f, c, t, sv, { n, tot, b: bonus, cd: +sv.dados.cd });
        n = r.n;
        tot = r.tot;
        ok = tot >= sv.dados.cd;
        rsg = r.tx;
      }
    }
    await gravaObjeto({
      id: 'svr-' + sv.id + '-' + t.id,
      tipo: 'svr',
      dados: {
        sv: sv.id,
        tok: t.id,
        t: tot,
        n,
        ok,
        ...(salvaguardaEvasao(t, sv) ? { ev: 1 } : {}),
        ...(salvaguardaCirculo(t, sv) ? { cp: 1 } : {}),
        ...(V.falha ? { vt: 'falha automática: ' + V.falha } : {})
      }
    });
    mostraRolagem({
      label: (por ? infoDoToken(t).nome + ' · ' : '') + 'Salvaguarda de ' + NOME_DO_ATRIBUTO[at] + ' · CD ' + sv.dados.cd,
      total: tot,
      det:
        `d20[${a}${x ? ',' + x : ''}] ${comSinal(bonus)}${AB.v ? ' (inclui ' + esc(AB.n) + ' ' + comSinal(AB.v) + ')' : ''} · ` +
        (ok ? '<b style="color:#2f9e6a">PASSOU</b>' : '<b style="color:var(--acc)">FALHOU</b>') +
        (V.falha ? ' (automático: ' + esc(V.falha) + ')' : '') +
        ([textoDaVantagem(V), DD.txt, hl, rsg].filter(Boolean).length
          ? '<br>' + [textoDaVantagem(V), DD.txt, esc(hl), esc(rsg)].filter(Boolean).join(' · ')
          : ''),
      nat: n
    });
  },
  async svdano(b) {
    const sv = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!sv || !sv.dados.dano) return;
    {
      const falta = (sv.dados.alvos || []).filter(id => MAPA.toks.has(id) && !respostasDaSalvaguarda(sv.id).some(x => x.dados.tok === id));
      if (falta.length && !b.dataset.ok) {
        b.dataset.ok = 1;
        b.textContent = 'Faltam ' + falta.length + ': contar como falha?';
        return;
      }
    }
    let r;
    try {
      r = rolaPartes(partesDoDano(sv.dados.dano.expr, sv.dados.dano.tipo), false, (sv.dados.dano.mg ? 'ms' : '') + (sv.dados.dano.ig || ''));
    } catch (e) {
      return;
    }
    const tpD = /=/.test(r.tipo) ? r.tipo : tipoDoDano(sv.dados.dano);
    b.disabled = true;
    const d = sv.dados,
      porT = new Map(respostasDaSalvaguarda(sv.id).map(x => [x.dados.tok, x.dados]));
    const out = [];
    for (const tid of d.alvos || []) {
      const t = MAPA.toks.get(tid);
      if (!t) continue;
      const rr = porT.get(tid);
      const v = danoDaSalvaguarda(d, rr, r.total);
      if (v > 0) {
        await aplicaDanoDe(d.src || ([...MAPA.toks.values()].find(x => x.membro && x.membro === sv.dono) || {}).id, tid, v, tpD, d.nome || meuApelido());
        out.push(infoDoToken(t).nome + ' −' + v);
      }
    }
    if (d.cond) {
      const fal = (d.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
      if (fal.length) {
        pedeCondicoes(fal, d.cond, d.nome, d.ef);
        out.push('🎭 ' + fal.length + ' com condição');
      }
      efeitoDeQuemPassou(d, porT);
    }
    mostraRolagem({ label: (d.nome || 'Dano') + ' · ' + d.dano.expr, total: r.total, det: r.det + '<br>' + esc(out.join(' · ') || 'ninguém sofreu dano') });
    if (SESSAO) publicaNaMesa({ label: (d.nome || 'Dano') + ' · ' + d.dano.expr, total: r.total, det: out.join(' · ') });
    apagaObjetos([sv.id, ...respostasDaSalvaguarda(sv.id).map(x => x.id)]);
  },
  svcond(b) {
    const sv = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!sv || !sv.dados.cond) return;
    const d = sv.dados,
      porT = new Map(respostasDaSalvaguarda(sv.id).map(x => [x.dados.tok, x.dados])),
      fal = (d.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
    pedeCondicoes(fal, d.cond, d.nome, d.ef);
    efeitoDeQuemPassou(d, porT);
    mostraRolagem({
      label: d.nome || 'Condição',
      total: '🎭 ' + fal.length,
      det: fal.length ? fal.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') : 'Ninguém falhou.'
    });
    apagaObjetos([sv.id, ...respostasDaSalvaguarda(sv.id).map(x => x.id)]);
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
    const t = MAPA.toks.get(b.dataset.v);
    if (!t) return;
    const v = !t.oculto;
    const r = await gravaColunasDoToken(t.id, { oculto: v });
    if (r && r.error) {
      avisaNaMesa('Não foi possível: ' + r.error.message);
      return;
    }
    t.oculto = v;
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
    const t = MAPA.toks.get(b.dataset.v);
    act.fechatoast();
    if (!t || !podeMexerNoToken(t)) return;
    if (economiaLigada(t)) gastaAcao({ tp: 're' }, t);
    salvaDadosDoToken(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido') });
    numeroFlutuante(t.id, '♞ Caiu de pé', '#7dd3fc');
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
        '<h3>Personalizar mesa</h3><p>Para personalizar a mesa, rode antes o arquivo <b>supabase_mesa.sql</b> ' +
          'no Supabase.</p><div class="row" style="justify-content:flex-end"><button class="btn ' +
          'pri" data-a="fechamodal">Ok</button></div>'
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
      o = { tema, tema_v: Date.now() };
    if (temaNovoDaMesa.fundo !== undefined) {
      o.fundo = temaNovoDaMesa.fundo;
      delete tema.fv;
    } else tema.fv = versaoDoFundo(SESSAO);
    const st = $('#mt-st');
    if (st) st.textContent = 'Salvando…';
    const r = await SUPABASE.from('sessoes').update(o).eq('id', SESSAO.id);
    if (r && r.error) {
      if (st) st.textContent = 'Não foi possível salvar. Confira se o supabase_mesa.sql foi rodado. Detalhe: ' + r.error.message;
      return;
    }
    SESSAO.tema = tema;
    SESSAO.tema_v = o.tema_v;
    if (o.fundo !== undefined) SESSAO.fundo = o.fundo;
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
      `<label for="iv-t">Título</label><input id="iv-t" maxlength="120" value="${esc(x.titulo || '')}"><label for="iv-l" style="margin-top:8px">Legenda</label>` +
      `<input id="iv-l" maxlength="300" value="${esc(x.legenda || '')}"><div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px">` +
      `<span class="mute" id="iv-st" style="font-size:13px;flex:1"></span><button class="btn sm pri" data-a="imgedsalva" data-v="${x.id}">Salvar</button>` +
      `</div>`;
    $('#iv-t').focus();
  },
  async imgdel(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = +b.dataset.v;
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
    const t = `Entre na minha sessão "${SESSAO.nome}" em A Forja: ${mesaLink(SESSAO.id)} (código ${SESSAO.id})`;
    const ok = () => mostraRolagem({ label: 'Convite copiado', total: '✓', det: 'Mande para a mesa. O código é ' + SESSAO.id + '.' });
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard
        .writeText(t)
        .then(ok, () =>
          abreJanela(
            `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px">` +
              `<button class="btn" data-a="fechamodal">Fechar</button></div>`
          )
        );
    else
      abreJanela(
        `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px">` +
          `<button class="btn" data-a="fechamodal">Fechar</button></div>`
      );
  },
  sestopo() {
    MAPA.topoAb = !MAPA.topoAb;
    desenhaMesa();
  },
  invforma(b) {
    fechaJanela();
    const f = (SESSAO && minhaFicha()) || fichaAberta();
    if (f) criaInvocacao(f, +b.dataset.l, b.dataset.k, b.dataset.v, b.dataset.n);
  },
  maoab(b) {
    fechaJanela();
    const t = MAPA.toks.get(b.dataset.id),
      f = minhaFicha();
    if (!t || !f) return;
    const c = calcula(f),
      cd = 8 + c.m.sab + c.pb,
      v = b.dataset.v,
      v14 = f.sis === '2014',
      al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== t.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o alvo da Rajada de Golpes.');
      return;
    }
    if (v === 'con') {
      pedeCondicoes([al[0].id], [], 'Mão Aberta', {
        src: t.id,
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
      at: v === 'emp' ? 'for' : 'des',
      cd,
      nome: 'Mão Aberta: ' + (v === 'emp' ? 'Empurrar' : 'Derrubar'),
      cond: v === 'der' ? ['caido'] : [],
      ef: v === 'emp' ? { src: t.id, emp: 1, mt: 4.5 } : null, // quem falhar é empurrado 4,5 m (empurra, 20-mesa/060)
      src: t.id
    });
  },
  /* Companheiro Primitivo e Animar Objetos (150-invocacoes) */
  compcomanda() {
    companheiroComanda();
  },
  async objanima(b) {
    const f = (SESSAO && minhaFicha()) || fichaAberta();
    if (!f) return;
    const quantos = {};
    document.querySelectorAll('#modalroot [data-obj]').forEach(i => (quantos[i.dataset.obj] = Math.max(0, Math.floor(+i.value || 0))));
    const erro = await animarObjetosCria(f, +b.dataset.l, b.dataset.n, quantos);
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
  }
});
