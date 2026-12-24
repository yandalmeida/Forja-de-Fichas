/* ---- ações da mesa: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  fechamodal(b, e) {
    if (e.target === b || b.tagName === 'BUTTON') closeModal();
  },
  morterola() {
    closeModal();
    morteRola();
  },
  sfxabre() {
    mpSubFecha();
    SFX.ab ? sfxFecha() : sfxAbre();
  },
  sfxfecha() {
    sfxFecha();
  },
  sfxdomodal() {
    closeModal();
    if (!SFX.ab) sfxAbre();
  },
  sfxgrupo(b) {
    SFX.g0 = b.dataset.v;
    SFX.q = '';
    const q = $('#sfx-q');
    if (q) q.value = '';
    sfxPinta();
  },
  sfxfav(b) {
    const k = b.dataset.v;
    SFX.fav.has(k) ? SFX.fav.delete(k) : SFX.fav.add(k);
    sfxGrava('sfxFav', [...SFX.fav].slice(-60).join(','));
    sfxPinta();
  },
  sfxso(b) {
    SFX.so = b.checked;
    if (!SFX.so && (SFX.prev || []).length) {
      SFX.prev = [];
      sfxLoops();
      sfxPinta();
    }
  },
  sfxpara() {
    sfxPara();
    SFX.prev = [];
    mpSend('sfx', { k: 'para' });
    const o = ambO('som');
    if (o && (o.dados.fx || []).length)
      moSalva({ ...o, dados: { ...o.dados, fx: [] } }).then(() => {
        sfxLoops();
        sfxPinta();
      });
    else {
      sfxLoops();
      sfxPinta();
    }
  },
  sfxtoca(b) {
    const k = b.dataset.v,
      x = sfxTodos().find(y => y.k === k);
    if (!x || !SES.souMestre) return;
    if (SFXB[k] && SFXB[k][1] === 'Contínuos') {
      if (SFX.so || (SFX.prev || []).includes(k)) {
        const P = SFX.prev || [];
        SFX.prev = P.includes(k) ? P.filter(y => y !== k) : [...P, k];
        sfxLoops();
        sfxPinta();
        return;
      }
      const o = ambO('som'),
        L = sfxMesa(),
        n = L.includes(k) ? L.filter(y => y !== k) : [...L, k];
      if (n.length > 4) {
        sesAvisoTxt('Até 4 sons contínuos ao mesmo tempo.');
        return;
      }
      moSalva({ id: 'som-' + SES.id, tipo: 'som', ...(o || {}), dados: { lista: [], i: 0, play: false, loop: true, ...((o && o.dados) || {}), fx: n } }).then(
        () => {
          sfxLoops();
          sfxPinta();
        }
      );
      return;
    }
    sfxSoa(k, x.v);
    b.parentNode.classList.add('toca');
    setTimeout(() => b.parentNode.classList.remove('toca'), 400);
    if (SFX.so) return;
    if (!MP.rt) {
      sesAvisoTxt('Sem conexão ao vivo agora: só você ouviu.');
      return;
    }
    mpSend('sfx', { k, v: x.v });
  },
  sfxnovo() {
    if ((SFX.L || []).length >= 30) {
      sesAvisoTxt('Você já tem 30 sons. Apague um para guardar outro.');
      return;
    }
    sfxN = { nome: '', grupo: ['Favoritos', 'Meus sons', ...SFXG].includes(SFX.g0) ? '' : SFX.g0 || '', vol: 100, ini: 0, dur: 0 };
    modal(sfxNovoHTML());
  },
  sfxedita(b) {
    const x = (SFX.L || []).find(y => y.id === b.dataset.v);
    if (!x) return;
    sfxN = { id: x.id, nome: x.nome, grupo: x.grupo, vol: x.vol };
    modal(sfxNovoHTML());
  },
  async sfxprova() {
    sfxForm();
    const N = sfxN,
      c = sfxCx();
    if (!N.b || !c) return;
    sfxPara();
    await c.resume();
    const n = c.createBufferSource(),
      g = c.createGain();
    n.buffer = N.b;
    g.gain.value = N.vol / 100;
    n.connect(g);
    g.connect(SFX.g);
    SFX.ativos.add(n);
    n.onended = () => SFX.ativos.delete(n);
    n.start(0, N.ini, N.dur);
  },
  async sfxsalva(b) {
    sfxForm();
    const N = sfxN,
      erro = t => {
        N.err = t;
        modal(sfxNovoHTML());
      };
    if (!N.nome) {
      erro('Dê um nome ao som.');
      return;
    }
    if (!N.id && !N.b && !/^https:\/\/\S+$/i.test(N.url || '')) {
      erro('Escolha um arquivo ou cole um link que comece com https.');
      return;
    }
    if (!N.id && !N.b && ytId(N.url)) {
      erro('Link do YouTube funciona em Ambiente, na aba Música. Aqui precisa ser um arquivo de áudio.');
      return;
    }
    b.disabled = true;
    let r;
    try {
      if (N.id) r = await SB.from('sons').update({ nome: N.nome, grupo: N.grupo, vol: N.vol }).eq('id', N.id);
      else {
        const d = N.b
          ? sfxInteiro()
            ? 'data:' + N.mime + ';base64,' + sfxParaB64(N.ab)
            : 'data:audio/wav;base64,' + sfxParaB64(sfxWav(N.b, N.ini, N.dur))
          : N.url.slice(0, 500);
        r = await SB.from('sons').insert({ user_id: SBuser.id, nome: N.nome, grupo: N.grupo, vol: N.vol, dados: d });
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
    sfxN = null;
    closeModal();
    if (!N.id) {
      SFX.g0 = N.grupo && !SFXG.includes(N.grupo) ? N.grupo : 'Meus sons';
      SFX.q = '';
      const q = $('#sfx-q');
      if (q) q.value = '';
    }
    await sfxPuxa();
  },
  async sfxapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const id = sfxN.id,
      r = await SB.from('sons').delete().eq('id', id);
    if (r && r.error) {
      sesAvisoTxt('Não foi possível apagar: ' + r.error.message);
      return;
    }
    SFX.buf.delete(id);
    SFX.fav.delete('u:' + id);
    sfxGrava('sfxFav', [...SFX.fav].join(','));
    sfxN = null;
    closeModal();
    sfxPuxa();
  },
  almabre() {
    mpSubFecha();
    almAbre();
  },
  almed(b) {
    ALM.ed = b.dataset.v;
    almPinta();
  },
  almcat(b) {
    ALM.cat = b.dataset.v;
    ALM.q = '';
    ALM.ab.clear();
    document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    almPinta();
    const r = b.closest('.alm');
    if (r && !r.closest('.modal')) r.scrollIntoView({ block: 'nearest' });
  },
  almver(b) {
    const e = almLe().find(x => x.n === b.dataset.v),
      cx = b.closest('.alm');
    if (!e || !cx) return;
    ALM.ab.add(e.i);
    if (ALM.q || (ALM.cat && ALM.cat !== e.g)) {
      ALM.q = '';
      ALM.cat = e.g;
      document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    }
    almPinta();
    const d = cx.querySelector(`[data-almi="${e.i}"]`);
    if (d) {
      d.scrollIntoView({ block: 'center' });
      d.querySelector('summary').focus({ preventScroll: true });
    }
  },
  /* Abjurar Inimigos (paladino 2024, 9º): Canalizar Divindade; até CAR alvos a 18 m fazem SAB ou ficam amedrontados 1 minuto */
  corceltipo(b) {
    closeModal();
    const f = (SES && minhaFicha()) || F();
    if (f) corcelCria(f, +b.dataset.l || 2, b.dataset.v);
  },
  coracao(b) {
    const m = MP.toks.get(b.dataset.v);
    if (m) corcelAcao(m);
  },
  cpPnjCura(b) {
    const t = MP.toks.get(b.dataset.id);
    if (t)
      mpDadosSalva(t, { crit: undefined }).then(() => {
        try {
          mpSelRender();
        } catch (e) {}
      });
  },
  ardil(b) {
    closeModal();
    const t = MP.toks.get(b.dataset.id),
      f = minhaFicha();
    if (!t || !f) return;
    const c = calc(f),
      cd = 8 + c.m.des + c.pb,
      v = b.dataset.v;
    if (v === 'rec') {
      ecoSet(t, { des: 1 });
      desReage(t);
      sesAvisoTxt('Golpe Ardiloso (Recuar): mova até metade do deslocamento sem provocar ataques de ' + 'oportunidade. Tire 1d6 do Ataque Furtivo.');
      iniRender();
      return;
    }
    const al = [...MP.alvos].map(i => MP.toks.get(i)).filter(x => x && x.id !== t.id);
    if (al.length !== 1) {
      sesAvisoTxt('Marque o alvo do Ataque Furtivo.');
      return;
    }
    if (v === 'der' && (+al[0].tam || 1) > 2) {
      sesAvisoTxt('Derrubar só funciona em criaturas Grandes ou menores.');
      return;
    }
    svPedir({
      alvos: [al[0].id],
      at: v === 'ven' ? 'con' : 'des',
      cd,
      nome: 'Golpe Ardiloso',
      cond: [v === 'ven' ? 'envenenado' : 'caido'],
      ...(v === 'ven' ? { ef: { src: t.id, ...(efDur('1 minuto') || {}), rep: { at: 'con', cd, q: 'fim' } } } : {}),
      src: t.id
    });
    sesAvisoTxt('Golpe Ardiloso: tire 1d6 do Ataque Furtivo.');
  },
  rpusa(b) {
    rpUsa(+b.dataset.v, b.dataset.k);
  },
  prepok() {
    const S = CB.prep,
      t = S && MP.toks.get(S.t);
    if (!t || !mpPode(t)) return;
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
    closeModal();
    prepFaz(t, p);
  },
  acsegue() {
    [...RP.ped.values()].filter(S => S.tp === 'ac').forEach(S => S.fim(null));
  },
  revai(b) {
    if (reaEsc) reaEsc(+b.dataset.v);
  },
  rpsegue(b) {
    const S = RP.ped.get(b.dataset.v);
    if (S) S.fim(null);
  },
  moncast(b) {
    monCast(b.dataset.id, +b.dataset.v);
  },
  confok() {
    confSegue();
  },
  confalvo(b) {
    alvoSet([b.dataset.v]);
    confSegue();
  },
  conftroca() {
    const g = CB.confGo,
      t = MP.toks.get(CB.confSrc);
    alvoSet([]);
    closeModal();
    if (t && g) atkConf(null, t, g);
  },
  pendrola() {
    const p = CB.pend;
    if (!p) return;
    pendingDmg = p;
    CB.pend = null;
    act.dano();
    iniRender();
  },
  pendfora() {
    CB.pend = null;
    if (MP.dnPend) MP.dnPend.ok = 1;
    iniRender();
  },
  aqrab(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    if (SES && sesCpr(SES)) {
      MP.sel = t.id;
      modal(cpAtqModalHTML());
      return;
    }
    aqrModal(t);
  },
  aqrola(b) {
    const t = MP.toks.get(b.dataset.v),
      d = $('#aq-d').value.trim();
    if (!t) return;
    if (d) {
      try {
        parse(d);
      } catch (e) {
        $('#aq-d').style.borderColor = 'var(--acc)';
        return;
      }
    }
    const q = { b: +$('#aq-b').value || 0, d, tp: $('#aq-t').value, al: $('#aq-a').value };
    closeModal();
    if (!igualJ((t.dados || {}).aqr, q)) mpDadosSalva(t, { aqr: q });
    const alc = q.al === 'dist' ? { t: 'dist', r: null } : { t: 'cac', n: q.al === 'cac3' ? 3 : 1.5 },
      go = () => {
        if (!cbPode(go) || !atkConf(alc, t, go)) return;
        MP.atkTok = t.id;
        try {
          rollD20(mpInfo(t).nome + ' · Ataque', q.b, {
            ataque: true,
            cbOk: true,
            alc,
            tipo: q.tp,
            src: t.id,
            after: d ? { label: 'Dano · ' + mpInfo(t).nome, expr: d } : null
          });
        } finally {
          MP.atkTok = null;
        }
      };
    go();
  },
  tpset(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    moSalva({ ...o, dados: { ...o.dados, [b.dataset.k]: b.checked } }).then(tpBox);
  },
  tpdel(b) {
    obGrava('teleporte apagado', () => moApaga(b.dataset.v));
    obApagou(1, 'Teleporte apagado.');
    setTimeout(tpBox, 30);
  },
  mpnotas() {
    const cp = !!(minhaFicha() && ehCpr(minhaFicha()));
    if (FR.ab && (cp ? cpTab === 'notas' : tab === 'notas')) {
      frFecha();
      return;
    }
    if (!FR.ab) frAbre();
    if (!FR.ab) return;
    if (cp) cpTab = 'notas';
    else tab = 'notas';
    renderFicha();
    renderSessaoBar();
  },
  async sescriar(b) {
    const n = $('#ses-n').value.trim().slice(0, 60);
    if (!n) {
      $('#ses-n').focus();
      return;
    }
    const fi = $('#ses-f2').value;
    CB.rgN = { n, fi };
    if (modoSis() === 'cpr') return act.rgcria(b || {});
    modal(
      `<h3>Regras de ${esc(n)}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Os jogadores veem estas regras na mesa, e quem criar` +
        (` personagem por ela já começa com elas.</p>${rgForm(modoSis() === 'sw5e' ? { ...RG0, sis: 'sw5e' } : RG0, modoSis())}<div class="row"` +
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
    const j = await SB.rpc('entrar_sessao', { p_sessao: id, p_nick: sesNick(), p_ficha: fi });
    if (j.error) {
      sesMsg = j.error.message || 'Não foi possível entrar.';
      sesCodIn = id;
      renderSessao();
      return;
    }
    if ($('#ses-pv') && $('#ses-pv').checked) {
      const q = await SB.from('sessao_membros').update({ privada: false }).eq('sessao', id).eq('user_id', SBuser.id);
      if (q && q.error) sesAvisoTxt('Você entrou, mas não foi possível abrir a sua ficha: ' + q.error.message);
    }
    sesCodIn = '';
    sesLista = null;
    sesListaT = 0;
    if (!(await sesAbrir(id))) {
      sesMsg = 'Não foi possível abrir a sessão.';
      renderSessao();
      return;
    }
    if (fi && fichas[fi] && mundoDe(fichas[fi]) !== sesMundo(SES)) {
      await SB.from('sessao_membros').update({ ficha_id: null }).eq('sessao', id).eq('user_id', SBuser.id);
      await sesPuxaMembros();
      const sistema = SISTEMAS[sesMundo(SES)].nome;
      sesAvisoTxt(`Esta mesa é de ${sistema}: o seu personagem é de outro sistema e não entrou. Escolha um personagem de ${sistema} no alto da mesa.`);
    }
    location.hash = 'sessao';
    renderSessao();
  },
  tkarte(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    const m = (t.dados || {}).mon;
    CB.tka = t.id;
    modal(
      `<h3>Arte pronta</h3>` +
        (m
          ? `<button class="btn" data-a="tkartem" style="width:100%;gap:12px;margin-bottom:10px"><img src="${tkaMon(m, 112) || ''}" alt="" style="width:48px;height:48px;border-radius:50%">` +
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
    if (!SES) return;
    const m = sesMembros.find(x => x.user_id === SBuser.id);
    if (!m) return;
    const v = !m.privada;
    b.disabled = true;
    const r = await SB.from('sessao_membros').update({ privada: v }).eq('sessao', SES.id).eq('user_id', SBuser.id);
    if (r && r.error) {
      b.disabled = false;
      sesAvisoTxt('Não foi possível mudar: ' + r.error.message);
      return;
    }
    m.privada = v;
    auraPub();
    mpSend('mb', {});
    renderSessao(true);
    show({
      label: 'Sua ficha',
      total: v ? '🔒' : '✓',
      det: v ? 'Agora só você e o mestre veem a sua ficha nesta mesa. Nome e foto continuam aparecendo.' : 'A mesa toda pode ver a sua ficha de novo.'
    });
  },
  rgedita() {
    if (!SES || !SES.souMestre) return;
    modal(
      `<h3>Regras da mesa</h3>${rgForm(rgDe() || RG0, sesMundo(SES))}<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="rgsalva">Salvar</button>` +
        `</div>`
    );
  },
  async rgnivel(b) {
    const r = rgDe();
    if (!r) return;
    const n = Math.min(20, (+(SES.tema.nvl || 0) || +r.nv) + 1);
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo: nível ' + n;
      return;
    }
    b.disabled = true;
    if (await rgGrava({ nvl: n })) sesPublica({ label: '⭐ Nível liberado', total: String(n), det: 'A mesa pode subir para o nível ' + n + '.' });
  },
  rgxp(b) {
    if (!SES || !SES.souMestre) return;
    const P = sesMembros.filter(m => m.user_id !== SES.mestre),
      v = b && b.dataset.v ? +b.dataset.v : '';
    modal(
      `<h3>Dar XP</h3>` +
        (P.length
          ? `<div><label for="rgx-v">Quantidade de XP</label><input id="rgx-v" type="number" inputmode="numeric" value="${v}" placeholder="Ex.: 450">` +
            (`</div><label style="margin-top:12px">Quem recebe</label>` +
              P.map(
                m =>
                  `<label class="row" style="gap:8px;margin:4px 0;cursor:pointer;color:var(--ink)"><input type="checkbox" data-rgx="${esc(m.user_id)}"` +
                  ` checked style="width:20px;min-height:20px;flex:none"> <span>${esc((m.ficha && m.ficha.nome) || (m.card && m.card.nome) || m.nick || 'Jogador')} <span` +
                  ` class="mute">${nMil(rgXp(m.user_id))} XP</span>` +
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
    const r = rgDe();
    if (!r) return;
    w = sesMundo(SES) === 'sw5e' ? swNovoRascunho() : newDraft(); // mesa de SW5e cria ficha de SW5e
    if (r.sis !== 'livre' && !ehSw(w)) {
      w.sis = r.sis;
      if (!BGT(w)[w.bg]) w.bg = 'soldado';
    }
    w.nivel = Math.max(1, rgNivel(SBuser.id) || +r.nv || 1);
    if (r.atr !== 'livre') w.metodo = r.atr;
    w.mesa = SES.id;
    go('nova');
  },
  async sessair() {
    if (!SES) return;
    const n = SES.nome;
    sesFechaLocal();
    sesLista = null;
    sesListaT = 0;
    sesVaiLista();
    show({ label: 'Sessão', total: '↩', det: 'Você saiu de ' + esc(n) + '. Ela continua na lista para você voltar quando quiser.' });
  },
  async sesvolta(b) {
    const id = b.dataset.v;
    if (SES && SES.id === id) {
      location.hash = 'sessao';
      return;
    }
    b.disabled = true;
    if (SES) sesFechaLocal();
    const x = (sesLista || []).find(y => y.id === id);
    if (x && !x.membro) {
      const j = await SB.rpc('entrar_sessao', { p_sessao: id, p_nick: sesNick(), p_ficha: '' });
      if (j.error) {
        sesMsg = j.error.message;
        renderSessao();
        return;
      }
    }
    if (!(await sesAbrir(id))) {
      sesMsg = 'Não foi possível abrir a mesa. Talvez ela tenha sido encerrada.';
      sesLista = null;
      sesListaT = 0;
      renderSessao();
      return;
    }
    location.hash = 'sessao';
    renderSessao();
  },
  async sesdeixar(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para deixar';
      return;
    }
    const id = b.dataset.v;
    if (SES && SES.id === id) sesFechaLocal();
    await SB.from('sessao_membros').delete().eq('sessao', id).eq('user_id', SBuser.id);
    sesLista = (sesLista || []).filter(x => x.id !== id);
    renderSessao();
  },
  async sesfim(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para encerrar';
      return;
    }
    if (!SES) return;
    await SB.from('sessoes').delete().eq('id', SES.id);
    sesFechaLocal();
    sesLista = null;
    sesListaT = 0;
    sesVaiLista();
  },
  async sesrm(b) {
    if (!SES) return;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar remoção';
      return;
    }
    b.disabled = true;
    const u = b.dataset.u,
      m = sesMembros.find(x => x.user_id === u),
      q = await SB.from('sessao_bloqueios').insert({ sessao: SES.id, user_id: u, nick: String((m && m.nick) || 'Jogador').slice(0, 30) });
    const d = await SB.from('sessao_membros').delete().eq('sessao', SES.id).eq('user_id', u);
    if (d && d.error) {
      sesAvisoTxt('Não foi possível remover: ' + d.error.message);
      b.disabled = false;
      return;
    }
    if (q && q.error && q.error.code !== '23505') sesAvisoTxt('Removido, mas não foi possível impedir a volta: ' + q.error.message);
    await sesBloqPuxa();
    sesPuxaMembros();
  },
  async seslibera(b) {
    if (!SES) return;
    b.disabled = true;
    const r = await SB.from('sessao_bloqueios').delete().eq('sessao', SES.id).eq('user_id', b.dataset.u);
    if (r && r.error) {
      sesAvisoTxt('Não foi possível liberar: ' + r.error.message);
      b.disabled = false;
      return;
    }
    await sesBloqPuxa();
    renderSessao(true);
    sesAvisoTxt('Liberado: já pode entrar de novo com o código.');
  },
  async seslimpa(b) {
    if (!SES) return;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para limpar';
      return;
    }
    await SB.from('sessao_rolagens').delete().eq('sessao', SES.id);
    sesRol = [];
    renderSessao();
  },
  mpzoom(b) {
    const mp = $('#mapa');
    if (!mp) return;
    const r = mp.getBoundingClientRect();
    mpZoomEm(+b.dataset.v > 0 ? 1.25 : 0.8, r.width / 2, r.height / 2);
  },
  mpfit() {
    mpFit();
  },
  mptela() {
    mpImersivo(!MP.cheio);
  },
  async mpgsalva(b) {
    if (!SES) return;
    const now = Date.now(),
      g = mpG();
    let r;
    b.disabled = true;
    if (MP.meta && !MP.meta.local) r = await SB.from('sessao_mapa').update({ grade: g, v: now }).eq('sessao', SES.id);
    else r = await SB.from('sessao_mapa').upsert({ sessao: SES.id, img: null, w: mpW(), h: mpH(), grade: g, v: now, iv: 0 });
    b.disabled = false;
    if (r && r.error) {
      sesAvisoTxt('Não foi possível salvar a grade: ' + r.error.message);
      return;
    }
    MP.meta = { ...(MP.meta || {}), grade: g, v: now, iv: (MP.meta && MP.meta.iv) || 0, w: mpW(), h: mpH() };
    delete MP.meta.local;
    MP.gradeAb = false;
    $('#mpGradeBox').innerHTML = '';
    renderSessaoBar();
    mpSend('mapa', {});
    show({ label: 'Grade', total: '✓', det: 'Grade salva para toda a mesa.' });
  },
  async mpbranco() {
    try {
      await mpSalvaMapa(null);
      closeModal();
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
      let u = imgCache[id];
      if (!u) {
        const r = await SB.from('sessao_imagens').select('img').eq('id', id).maybeSingle();
        if (r.error || !r.data) throw r.error || new Error('não encontrada');
        u = imgCache[id] = r.data.img;
      }
      await mpSalvaMapa(okImg(u));
      closeModal();
    } catch (e) {
      if (st) st.textContent = 'Não foi possível usar essa imagem. ' + ((e && e.message) || '');
    }
  },
  async mpsemimg(b) {
    const tk = MP.toks.get(b.dataset.v);
    if (tk) mpTrocaImg(tk, '');
  },
  tkgcat(b) {
    document.querySelectorAll('#tk-gen [data-a=tkgcat]').forEach(x => x.classList.toggle('on', x === b));
    tkgFiltra();
  },
  tkbpasta(b) {
    document.querySelectorAll('#tk-bib [data-a=tkbpasta]').forEach(x => x.classList.toggle('on', x === b));
    const p = b.dataset.v;
    document.querySelectorAll('#tk-bl .tkg[data-p]').forEach(x => (x.hidden = !!p && x.dataset.p !== p));
  },
  async tkgcria(b) {
    const x = TKGEN[+b.dataset.i];
    if (!x) return;
    const q = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    b.disabled = true;
    if (
      await mpNovoTok(
        {
          dono: SBuser.id,
          nome: x[1],
          cor: x[4],
          img: tkGenDe(x),
          tam: x[3],
          oculto: !!($('#tk-o') && $('#tk-o').checked),
          dados: { cond: [], pub: !SES.souMestre }
        },
        q
      )
    )
      closeModal();
    else b.disabled = false;
  },
  tkgsalva(b) {
    const x = TKGEN[+b.dataset.i];
    if (!x) return;
    const id = uid();
    HB[id] = { id, tipo: 'tok', nome: x[1], pasta: x[0], img: tkGenDe(x) || '', cor: x[4], tam: x[3], pv: '', ca: '', dados: {}, updatedAt: Date.now() };
    persistHB();
    pushHB(id);
    b.textContent = '✓';
    b.disabled = true;
    show({ label: 'Biblioteca', total: '⭐', det: x[1] + ' guardado na pasta ' + x[0] + '.' });
  },
  tkbedit(b) {
    modal(tkBibEdHTML(b.dataset.id || ''));
  },
  tkbsemimg() {
    TKB_IMG = null;
    const p = $('#tkb-prev');
    if (p) p.innerHTML = '<span class="tkgi" style="width:56px;height:56px;background:var(--panel2)">?</span>';
  },
  tkbsalva(b) {
    const id = b.dataset.id || uid(),
      o = HB[id] || { id, tipo: 'tok', dados: {} };
    const n = $('#tkb-n').value.trim() || 'Token';
    Object.assign(o, {
      nome: n,
      pasta: $('#tkb-p').value.trim() || 'Geral',
      img: TKB_IMG || '',
      cor: $('#tkb-c').value,
      tam: +$('#tkb-t').value || 1,
      pv: $('#tkb-pv').value === '' ? '' : +$('#tkb-pv').value,
      ca: $('#tkb-ca').value === '' ? '' : +$('#tkb-ca').value,
      updatedAt: Date.now()
    });
    HB[id] = o;
    persistHB();
    pushHB(id);
    if (SES) modal(mpTokModalHTML());
    else closeModal();
    show({ label: 'Biblioteca', total: '⭐', det: n + ' salvo em ' + o.pasta + '.' });
  },
  tkbrm(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para apagar';
      return;
    }
    const h = HB[b.dataset.id];
    if (h) {
      h.deleted = true;
      h.updatedAt = Date.now();
      persistHB();
      pushHB(h.id);
    }
    if (SES) modal(mpTokModalHTML());
    else closeModal();
  },
  cpPnjRec(b) {
    const t = MP.toks.get(b.dataset.id),
      j = +b.dataset.v;
    if (!t || !mpPode(t)) return;
    const L = ((t.dados || {}).armas || []).map((w, i) => (i === j ? { ...w, mun: w.cap } : w));
    ecoPede(
      'ac',
      g => {
        ecoGasta(g, t);
        mpDadosSalva(t, { armas: L });
        sesAvisoTxt('🎒 ' + mpInfo(t).nome + ' recarregou.');
      },
      { src: t }
    );
  },
  cpInimigo(b) {
    const k = b.dataset.v,
      x = cpIniDe(k);
    if (!x) return;
    MP.tkIni = MP.tkIni === k ? null : k;
    if (MP.tkIni) {
      $('#tk-n').value = x.n;
      $('#tk-pv').value = x.pv;
      $('#tk-ca').value = x.pb.corpo;
      if ($('#tk-ref')) $('#tk-ref').value = x.at.ref;
    }
    document.querySelectorAll('[data-a=cpInimigo]').forEach(c => c.classList.toggle('on', c.dataset.v === MP.tkIni));
    const ix = $('#tk-inix');
    if (ix) ix.innerHTML = MP.tkIni ? cpIniResumo(k) : 'Toque num inimigo para preencher PV, PB, REF, Evasão e armas.';
  },
  async mptoknovo() {
    tkImg = null;
    MP.tkIni = null;
    await sesPuxaMembros();
    if (SES) modal(mpTokModalHTML());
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
      await mpNovoTok(
        {
          dono: SBuser.id,
          nome: n,
          cor: $('#tk-c').value,
          img: tkImg,
          tam: +$('#tk-t').value || 1,
          oculto: !!($('#tk-o') && $('#tk-o').checked),
          dados: (() => {
            const pv = +$('#tk-pv').value || 0,
              ca = $('#tk-ca').value;
            const ref = $('#tk-ref') ? +$('#tk-ref').value || 0 : 0,
              rf = { ...(ref ? { ref } : {}), ...cpIniDados() };
            return pv || ca !== ''
              ? { hp: pv || undefined, max: pv || undefined, ca: ca === '' ? undefined : +ca, temp: 0, cond: [], pub: !SES.souMestre, ...rf }
              : { cond: [], pub: !SES.souMestre, ...rf };
          })()
        },
        q
      )
    )
      closeModal();
    else b.disabled = false;
  },
  async mpaddmembro(b) {
    const u = b.dataset.u;
    b.disabled = true;
    const mf = (sesMembros.find(m => m.user_id === u) || {}).ficha;
    if (await mpNovoTok({ dono: u, membro: u, tam: tamTok(mf) })) closeModal();
    else b.disabled = false;
  },
  mptrava() {
    MP.trava = !MP.trava;
    try {
      localStorage.mpTrava = MP.trava ? '1' : '0';
    } catch (e) {}
    renderSessaoBar();
    show({
      label: 'Mapa',
      total: MP.trava ? '🔒' : '🔓',
      det: MP.trava
        ? 'Visão travada: arrastar e a roda do mouse não movem mais o mapa. Para mover mesmo ' +
          'assim, arraste com o botão do meio do mouse ou segurando Ctrl (ou Espaço); Ctrl + ' +
          'roda dá zoom.'
        : 'Visão destravada.'
    });
  },
  mpfog() {
    if (!SES || !SES.souMestre) return;
    if (!MP.fogAb) mpFerrFecha('fog');
    MP.fogAb = !MP.fogAb;
    if (MP.fogAb) {
      mpFogOk();
      if (MP.regua) act.mpregua();
    }
    const bx = $('#mpFogBox');
    if (bx) bx.innerHTML = MP.fogAb ? mpFogBoxHTML() : '';
    renderSessaoBar();
    mpFogRender();
  },
  mpfogon(b) {
    const F = mpFogOk();
    F.on = b.checked;
    mpFogRender();
    mpToksRender();
    mpFogSalva();
  },
  mpfogf(b) {
    MP.fogFer[b.dataset.k] = b.dataset.v;
    const bx = $('#mpFogBox');
    if (bx) bx.innerHTML = mpFogBoxHTML();
  },
  mpfogtudo(b) {
    const F = mpFogOk();
    F.bits.fill(+b.dataset.v);
    if (!F.on) {
      F.on = true;
      const bx = $('#mpFogBox');
      if (bx) bx.innerHTML = mpFogBoxHTML();
    }
    mpFogRender();
    mpToksRender();
    mpFogSalva();
  },
  async mptokmon(b) {
    const h = HB[b.dataset.id];
    if (!h) return;
    return tokMonCria(b, h);
  },
  mpmonver(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t || !t.dados || !t.dados.mon) return;
    const m = { ...MON0(), ...t.dados.mon, at: { ...MON0().at, ...(t.dados.mon.at || {}) } };
    m.id = 'tk_' + t.id;
    MONX[m.id] = m;
    const i = mpInfo(t);
    modal(
      (muDe(t) && Object.keys(muDe(t)).length
        ? `<button class="btn sm ghost" data-a="mondesc" data-v="${esc(t.id)}" style="float:right">🌙 Recuperar usos</button>`
        : '') +
        (i.pv ? `<p class="mute" style="margin:0 0 6px">No mapa: <b>PV ${i.pv[0]}/${i.pv[1]}</b>${i.temp ? ' +' + i.temp + ' temp.' : ''}</p>` : '') +
        monHTML({ ...m, nome: i.nome }) +
        `<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  },
  mpdano(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    let v = Math.max(0, +$('#mp-q').value || 0);
    if (!v) return;
    {
      const tp = ($('#mp-qt') || {}).value || '',
        q = danoCalc(defDe(t), tp, v);
      if (q.txt) sesAvisoTxt(esc(mpInfo(t).nome) + ': ' + v + ' de ' + tp + ' → ' + q.v + ' (' + esc(q.txt) + ')');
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
    mpDadosSalva(t, { hp, temp: tmp, cond });
    rsReg({ tok: t.id, v: v + u, s: null, ko: (+d.hp || 0) > 0 && hp === 0 });
  },
  mpcura(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    const v = Math.max(0, +$('#mp-q').value || 0);
    if (!v) return;
    const d = t.dados || {};
    const hp = Math.min(+d.max || 9999, (+d.hp || 0) + v);
    mpDadosSalva(t, { hp, cond: (d.cond || []).filter(k => !(k === 'inconsciente' && hp > 0)) });
  },
  mpcond(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t) return;
    const d = t.dados || {},
      k = b.dataset.v,
      c = [...(d.cond || [])];
    const i = c.indexOf(k);
    if (i >= 0) c.splice(i, 1);
    else c.push(k);
    let ef = {};
    if (i >= 0 && efsDe(t).some(e => (e.cond || []).includes(k))) {
      const L = efsDe(t)
        .map(e => ({ ...e, cond: (e.cond || []).filter(z => z !== k) }))
        .filter(e => (e.cond || []).length || e.per || e.aa || e.ac || e.sm || efNum(e));
      ef = { efs: L.length ? L : undefined };
    }
    mpDadosSalva(t, { cond: c, ...ef, ...(k === 'exausto' ? { exa: i >= 0 ? undefined : 1 } : {}) });
  },
  mpexa(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t) return;
    const e = Math.max(1, Math.min(6, (+(t.dados || {}).exa || 1) + +b.dataset.v));
    mpDadosSalva(t, { exa: e, ...(e === 6 ? { cond: [...new Set([...((t.dados || {}).cond || []), 'morto'])] } : {}) });
    if (e === 6) sesAvisoTxt('💀 ' + esc(mpInfo(t).nome) + ' chegou a 6 níveis de exaustão e morre.');
  },
  mpalt(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t || !mpPode(t) || !cbMove(t)) return;
    const m = +mpG().m || 1.5;
    altMuda(t, Math.max(0, Math.min(300, altDe(t) + m * +b.dataset.v)));
  },
  altok() {
    const a = CB.alt;
    CB.alt = null;
    closeModal();
    const t = a && MP.toks.get(a.t);
    if (t) altMuda(t, a.v, true);
  },
  mpcai(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t || !mpPode(t)) return;
    const a = altDe(t),
      q = Math.min(20, Math.floor(a / 3));
    if (!a) return;
    const imu = imuneCond(t, 'caido');
    mpDadosSalva(t, { alt: undefined, ...(q && !imu ? { cond: [...new Set([...((t.dados || {}).cond || []), 'caido'])] } : {}) });
    if (q) {
      const r = rollExpr(q + 'd6');
      show({ label: mpInfo(t).nome + ' · Queda de ' + mtTxt(a), total: r.total, det: r.det + ' de concussão' });
      sesPublica({ label: mpInfo(t).nome + ' · Queda de ' + mtTxt(a), total: r.total, det: r.det + ' de concussão' });
      danoAplica(t.id, r.total, 'concussão', 'Queda', false, true);
    } else sesAvisoTxt(esc(mpInfo(t).nome) + ' desceu ao chão.');
    mpToksRender();
  },
  mpforma(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    mpDadosSalva(t, { forma: (t.dados || {}).forma ? undefined : 1 });
  },
  mpsec() {
    sesSecreto = !sesSecreto;
    renderSessaoBar();
    show({
      label: 'Rolagens',
      total: sesSecreto ? '🤫' : '🎲',
      det: sesSecreto
        ? SES && SES.souMestre
          ? 'Escondidas: só você vê as suas rolagens.'
          : 'Escondidas: só você e o mestre veem.'
        : 'Suas rolagens voltam a aparecer para a mesa.'
    });
  },
  mparea() {
    const on = !MP.areaAb;
    mpFerrFecha('areaAb');
    MP.areaAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = MP.areaAb ? mpAreaBoxHTML() : '';
    renderSessaoBar();
  },
  areaf(b) {
    MP.areaF = b.dataset.v;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = mpAreaBoxHTML();
  },
  areacor(b) {
    MP.areaCor = b.dataset.v;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = mpAreaBoxHTML();
  },
  arealimpa(b) {
    const todas = b.dataset.v === 'todas' && SES.souMestre;
    const L = [...MO.m.values()].filter(o => o.tipo === 'area' && (todas || o.dono === SBuser.id)).map(o => o.id);
    obGrava('áreas apagadas', () => moApaga(L));
    obApagou(L.length, 'Área apagada.', 'áreas apagadas.');
    MP.selO = null;
    MP.selH = '';
    mpSelRender();
  },
  arearm(b) {
    obGrava('área apagada', () => moApaga(b.dataset.v));
    obApagou(1, 'Área apagada.');
    MP.selO = null;
    MP.selH = '';
    mpSelRender();
  },
  mpficha() {
    FR.ab ? frFecha() : frAbre();
  },
  async aoeok(b) {
    const A = MP.aoe;
    if (!A) return;
    const L = aoeAlvos();
    if (!L.length && !A.z && !A.zmov) return;
    if (A.zmov) {
      const o = MO.m.get(A.zmov);
      MP.aoe = null;
      aoeBoxRender();
      mpObjsRender();
      aoeVolta(A);
      if (!o) return;
      const G0 = areaGeo(o.dados),
        N = { ...o, dados: { ...o.dados, a: { x: Math.round(A.a.x), y: Math.round(A.a.y) }, b: { x: Math.round(A.b.x), y: Math.round(A.b.y) } } };
      await moSalva(N);
      const G1 = areaGeo(N.dados);
      if (iniLigada()) for (const t of [...MP.toks.values()]) if (!zonaTem(G0, t) && zonaTem(G1, t)) await zonaGatilho(N, 'ent', t);
      return;
    }
    b.disabled = true;
    setTimeout(() => aoeVolta(A), 50);
    const id = 'ar' + uid();
    moSalva({
      id,
      tipo: 'area',
      dono: SBuser.id,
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
    if (A.z && A.z.cast && iniLigada()) {
      const o = MO.m.get(id);
      L.forEach(t => zonaGatilho(o, 'ent', t));
    }
    if (A.inst)
      setTimeout(() => {
        if (MO.m.has(id)) moApaga(id);
      }, 3500);
    try {
      fxArea(A, (A.dano && A.dano.tipo) || A.nome);
    } catch (e) {}
    MP.alvos = new Set(L.map(t => t.id));
    MP.aoe = null;
    aoeBoxRender();
    mpObjsRender();
    mpToksRender();
    renderSessaoBar();
    if (A.z && (!L.length || !A.sv || A.z.semSv)) {
      MP.alvos = new Set();
      mpToksRender();
      renderSessaoBar();
      show({ label: A.nome, total: '🌀', det: 'Área criada. ' + esc(zonaTxt(A.z)) });
      return;
    }
    if (A.sv) {
      const ok = await svPedir({
        mg: A.mg,
        at: A.sv,
        cd: A.cd,
        nome: A.nome,
        dano: A.dano || null,
        cond: A.cond || null,
        ef: A.ef || null,
        src: A.tok || null,
        org: aoeOrg(A),
        semFx: true
      });
      if (ok)
        show({
          label: A.nome,
          total: '🛡 ' + L.length,
          det: 'Salvaguarda de ' + AN[A.sv] + ' CD ' + A.cd + ' pedida a: ' + L.map(t => esc(nomeVisto(t))).join(', ') + '. O dano rola no painel do mapa.'
        });
    } else show({ label: A.nome, total: '🎯 ' + L.length, det: L.length + ' alvo(s) marcados: ' + L.map(t => esc(nomeVisto(t))).join(', ') });
  },
  aoeanel() {
    const A = MP.aoe;
    if (!A || !A.anel) return;
    const mm = +mpG().m || 1.5,
      c = mpCel();
    if (A.f === 'linha') {
      A.f0 = { f: 'linha', L: A.L, W: A.W };
      A.f = 'circ';
      A.L = (A.anel / mm) * c;
      A.W = 0;
      const cx = A.a ? A.a.x : mpCentro().x,
        cy = A.a ? A.a.y : mpCentro().y;
      A.a = { x: cx, y: cy };
      A.b = { x: cx + A.L, y: cy };
    } else {
      A.f = 'linha';
      A.L = A.f0.L;
      A.W = A.f0.W;
      A.fix = false;
      A.b = { x: A.a.x + A.L, y: A.a.y };
    }
    aoeBoxRender();
    mpObjsRender();
  },
  async aoesem() {
    const A = MP.aoe;
    if (!A) return;
    MP.aoe = null;
    aoeBoxRender();
    mpObjsRender();
    aoeVolta(A);
    if (A.sv && MP.alvos && MP.alvos.size) {
      const ok = await svPedir({ mg: A.mg, at: A.sv, cd: A.cd, nome: A.nome, dano: A.dano || null, cond: A.cond || null, ef: A.ef || null });
      if (ok) show({ label: A.nome, total: '🛡', det: 'Salvaguarda pedida aos ' + MP.alvos.size + ' alvo(s) marcados.' });
    } else
      show({
        label: A.nome,
        total: A.sv ? 'CD ' + A.cd : '✦',
        det: A.sv
          ? 'Sem área: marque os alvos com 🎯 e use 🛡 Pedir salvaguarda (CD ' +
            A.cd +
            ', ' +
            AN[A.sv] +
            ').' +
            (A.dano ? ' Dano: ' + esc(A.dano.expr) + '.' : '')
          : 'Conjurada sem área.'
      });
  },
  aoecancela() {
    const A = MP.aoe;
    MP.aoe = null;
    aoeBoxRender();
    mpObjsRender();
    aoeVolta(A, true);
    if (A && A.estorna) {
      A.estorna();
      show({ label: A.nome, total: '↩', det: 'Cancelado. O que tinha sido gasto foi devolvido.' });
    }
  },
  mppiscaroff(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    mpDadosSalva(t, { piscar: undefined, ...(t.dados && t.dados.piscarEt ? { plano: undefined, piscarEt: undefined } : {}) });
  },
  mpseltool() {
    MP.selTool = !MP.selTool;
    if (MP.selTool) {
      MP.areaAb = MP.desAb = MP.notaAb = MP.regua = false;
    } else {
      MP.msel = new Set();
      mselRender();
    }
    const m = $('#mapa');
    if (m) m.classList.toggle('seltool', !!MP.selTool);
    renderSessaoBar();
  },
  mselbarra() {
    if (!SES.souMestre) return;
    const T = mselItens().T.filter(t => !t.membro);
    const v = !T.every(t => t.dados && t.dados.barra);
    T.forEach(t => mpDadosSalva(t, { barra: v ? true : undefined }));
    show({
      label: 'Barra de vida',
      total: v ? '❤' : '—',
      det: v ? T.length + ' token(s): os jogadores veem a barra, sem números.' : 'Barra escondida dos jogadores.'
    });
  },
  auracria(b) {
    const tk = MP.toks.get(b.dataset.v);
    if (!tk) return;
    const n = $('#au-n').value.trim() || 'Aura',
      r = Math.max(0.5, +$('#au-r').value || 3),
      cor = $('#au-c').value,
      sv = Math.max(0, +$('#au-s').value || 0),
      res = $('#au-d').value;
    closeModal();
    const L = [...((tk.dados || {}).auras || [])];
    L.push({ n, r, cor, sv, ...(res ? { res } : {}) });
    mpDadosSalva(tk, { auras: L });
  },
  auraautoon(b) {
    const tk = MP.toks.get(b.dataset.v);
    if (tk) mpDadosSalva(tk, { auraAutoOff: undefined });
  },
  mselimpa() {
    MP.msel = new Set();
    mselRender();
  },
  mselalvo() {
    const { T } = mselItens();
    MP.alvos = new Set(T.map(t => t.id));
    mpToksRender();
    renderSessaoBar();
    show({ label: 'Alvos', total: '🎯 ' + T.length, det: T.map(t => esc(nomeVisto(t))).join(', ') });
  },
  mselsv() {
    act.mselalvo();
    setTimeout(() => act.svnovo(), 0);
  },
  async mselini() {
    if (!SES.souMestre) return;
    MP._iniSo = new Set(mselItens().T.map(t => t.id));
    try {
      await act.inimapa();
    } finally {
      MP._iniSo = null;
    }
    MP.iniAb = true;
    iniRender();
  },
  async mselocul() {
    if (!SES.souMestre) return;
    const { T, O } = mselItens();
    const v = !T.concat(O).every(x => x.oculto);
    for (const t of T) {
      const r = await tokCols(t.id, { oculto: v });
      if (!(r && r.error)) t.oculto = v;
    }
    for (const o of O) moSalva({ ...o, oculto: v });
    mpToksRender();
    mselRender();
    show({ label: 'Seleção', total: v ? '🙈' : '👁', det: v ? 'Ocultos dos jogadores.' : 'Visíveis para os jogadores.' });
  },
  async mselrm(b) {
    const { T, O } = mselItens(),
      tk = T.filter(mpPode),
      ob = O.filter(moPode);
    if (ob.length) {
      obGrava('objetos apagados', () => moApaga(ob.map(o => o.id)));
      if (!tk.length) obApagou(ob.length, 'Objeto apagado.', 'objetos apagados.');
    }
    MP.msel = new Set();
    MP.sel = null;
    mselRender();
    if (tk.length) await tokApagar(tk.map(t => t.id));
    else {
      mpToksRender();
      renderSessaoBar();
    }
  },
  mpsubvolta() {
    mpSubFecha();
    renderSessaoBar();
  },
  mpgrp(b) {
    const n = MP.grp === b.dataset.v ? null : b.dataset.v;
    mpSubFecha();
    MP.grp = n;
    if (MP.grp && (MP.sel || MP.selO)) {
      MP.sel = null;
      MP.selO = null;
      MP.selH = '';
      mpToksRender();
    }
    renderSessaoBar();
  },
  dsfvai() {
    const u = hzUlt();
    if (u) u.fn();
    else sesAvisoTxt('↶ Nada para desfazer.');
  },
  obvolta() {
    if (!obVolta()) sesAvisoTxt('↶ Nada para desfazer no mapa.');
  },
  dsfhist() {
    dsfModal();
  },
  dsfrefaz() {
    const r = HZR;
    if (!r) return;
    HZR = null;
    r.fn();
    const b = $('#undoBar');
    if (b) b.classList.remove('on');
  },
  dsfate(b) {
    closeModal();
    dsfVolta(+b.dataset.v || 1);
  },
  inicfg() {
    MP.iniCfg = !MP.iniCfg;
    iniRender();
  },
  initab(b) {
    MP.iniTab = b.dataset.v;
    iniRender();
  },
  inimais() {
    MP.iniMais = !MP.iniMais;
    iniRender();
  },
  iniaddab() {
    MP.iniAdd = !MP.iniAdd;
    iniRender();
    const n = $('#ini-n');
    if (n) n.focus();
  },
  inifoca(b) {
    mpFoca(MP.toks.get(b.dataset.id));
  },
  mpini() {
    MP.iniAb = !MP.iniAb;
    MP.iniCfg = false;
    iniRender();
    if (MP.iniAb && !MO.last) moCarrega();
    renderSessaoBar();
  },
  inimeu() {
    const F_ = mpFicha(SBuser.id);
    if (!F_.c) return;
    if (SES && sesCpr(SES)) {
      if (!SES.souMestre && cbTrava() && !iniModo()) {
        sesAvisoTxt('A iniciativa abre quando o mestre ativar o modo combate.');
        return;
      }
      if (!SES.souMestre && iniLigada() && cbTrava() && iniEnts().some(e => e.dados.u === SBuser.id)) {
        sesAvisoTxt('O combate já começou: a iniciativa não pode mais ser rolada de novo.');
        return;
      }
      const t = aoeMeuTok() || { id: '', membro: SBuser.id, dados: {} },
        X = cpIniTok(t);
      if (!X) return;
      if (!t.id) X.o.dados.tok = null;
      moSalva(X.o).then(() => iniRender());
      show({ label: 'Iniciativa', total: X.R_.v, det: X.R_.det });
      return;
    }
    if (!SES.souMestre && cbTrava() && !iniModo()) {
      sesAvisoTxt('A iniciativa abre quando o mestre ativar o modo combate.');
      return;
    }
    if (!SES.souMestre && iniLigada() && cbTrava() && iniEnts().some(e => e.dados.u === SBuser.id)) {
      sesAvisoTxt('O combate já começou: a iniciativa não pode mais ser rolada de novo.');
      return;
    }
    const f = F_.f,
      c = F_.c,
      R_ = iniRola(c.ini, c.iniVant, aoeMeuTok()),
      tok = [...MP.toks.values()].find(t => t.membro === SBuser.id);
    show({ label: 'Iniciativa · ' + (f.nome || sesNick()), total: R_.v, det: R_.det });
    moSalva({
      id: 'ie-' + SES.id + '-' + SBuser.id,
      tipo: 'ie',
      dono: SBuser.id,
      dados: { n: f.nome || sesNick(), v: R_.v, d: c.m.des, tok: tok ? tok.id : null, u: SBuser.id }
    });
  },
  veztok(b) {
    MP.vezTok = b.dataset.v;
    const t = MP.toks.get(b.dataset.v);
    if (t && !iniLigada()) return;
    iniRender();
    if (t) mpFoca(t);
  },
  async inimapa() {
    if (!SES.souMestre) return;
    const ja = new Set(iniEnts().flatMap(e => [e.dados.tok || 'u:' + e.dados.u, ...(e.dados.toks || [])]));
    let n = 0;
    const out = [],
      grp = cbLig('grp'),
      gs = new Map();
    for (const t of MP.toks.values()) {
      if (MP._iniSo && !MP._iniSo.has(t.id)) continue;
      if (t.membro) {
        if (ja.has('u:' + t.membro) || ja.has(t.id)) continue;
        const X = iniDoTok(t);
        if (X) out.push(X.o);
      } else {
        if (ja.has(t.id)) continue;
        if (grp && (t.dados || {}).mon) {
          const k = grpNome(t) + '|' + !!t.oculto + '|' + ladoDe(t);
          (gs.get(k) || gs.set(k, []).get(k)).push(t);
        } else out.push(iniDoTok(t).o);
      }
    }
    for (const [k, T] of gs) {
      const b = grpNome(T[0]),
        e = iniEnts().find(x => x.dados.gn === k);
      if (e) {
        const ids = [...new Set([...(e.dados.toks || [e.dados.tok]), ...T.map(t => t.id)])];
        out.push({ ...e, dados: { ...e.dados, toks: ids, n: grpTx(b, ids.length) } });
        continue;
      }
      const o = iniDoTok(T[0]).o;
      if (T.length > 1 || grp) {
        o.dados.gn = k;
        o.dados.toks = T.map(t => t.id);
        o.dados.n = T.length > 1 ? grpTx(b, T.length) : o.dados.n;
      }
      out.push(o);
    }
    for (const o of out) {
      if (await moSalva(o)) n++;
    }
    show({ label: 'Iniciativa', total: n ? '+' + n : '—', det: n ? n + ' entraram na iniciativa.' : 'Todos os tokens do mapa já estão na lista.' });
  },
  async initok(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t || !mpPode(t) || MO.initOcup) return;
    MO.initOcup = true;
    try {
      if (!MO.last) await moCarrega();
      if (iniEntDe(t)) {
        iniRender();
        return;
      }
      const X = iniDoTok(t);
      if (!X) {
        sesAvisoTxt('Escolha uma ficha na aba Mesa para rolar a iniciativa deste personagem.');
        return;
      }
      if (await moSalva(X.o)) {
        show({
          label: 'Iniciativa · ' + X.o.dados.n,
          total: X.R_.v,
          det: X.R_.det + (iniModo() ? '' : '<br>Já está na lista. A ordem começa quando o mestre iniciar o combate.')
        });
        iniRender();
      }
    } finally {
      MO.initOcup = false;
    }
  },
  async initoksai(b) {
    const t = MP.toks.get(b.dataset.v),
      e = t && iniEntDe(t);
    if (!e || !moPode(e) || (!SES.souMestre && iniLigada())) return;
    const g = grpSem(e, [t.id]);
    if (g) await moSalva(g);
    else await iniTira([e.id]);
    iniRender();
  },
  iniadd() {
    const n = $('#ini-n').value.trim().slice(0, 40),
      v = $('#ini-v').value;
    if (!n || v === '') return;
    moSalva({ id: 'ie-x' + uid(), tipo: 'ie', dados: { n, v: +v || 0, d: 0, tok: null } });
    $('#ini-n').value = '';
    $('#ini-v').value = '';
  },
  inirm(b) {
    iniTira([b.dataset.v]);
  },
  andvai(b) {
    andVai(b.dataset.v);
    modal(andModal());
  },
  andnome(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    modal(
      `<h3>Nome do andar</h3><input id="and-n" maxlength="40" value="${esc(o.dados.n)}" aria-label="Nome do andar">` +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="andabre">Voltar</button>` +
        `<button class="btn pri" data-a="andnomeok" data-v="${esc(o.id)}">Salvar</button></div>`
    );
  },
  async andleva(b) {
    const a = b.dataset.v,
      L = [...MP.toks.values()].filter(t => t.membro && andDe(t) !== a);
    for (const t of L) await mpDadosSalva(t, { and: a || undefined });
    andVai(a);
    modal(andModal());
    sesAvisoTxt(L.length ? 'O grupo está em ' + andNome(a) + '.' : 'O grupo já estava aqui.');
  },
  async andapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.classList.add('on');
      b.textContent = 'Apagar?';
      return;
    }
    const a = b.dataset.v,
      nm = andNome(a);
    for (const t of [...MP.toks.values()].filter(t => andDe(t) === a)) await mpDadosSalva(t, { and: undefined });
    andVai('');
    const ids = [...MO.m.values()]
      .filter(o => (AND_T.includes(o.tipo) && (o.dados || {}).and === a) || (o.tipo === 'tp' && o.dados.b && o.dados.b.and === a))
      .map(o => o.id);
    ANDI.delete(a);
    await moApaga([a, ...ids]);
    modal(andModal());
    sesAvisoTxt(nm + ' apagado. Os tokens dele foram para o térreo.');
  },
  mpgat() {
    const on = !MP.gatAb;
    mpFerrFecha('gatAb');
    MP.gatAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? gatBoxHTML() : '';
    tpRender();
    renderSessaoBar();
  },
  gatvai() {
    const g = CB.gat;
    closeModal();
    const o = g && MO.m.get(g.o),
      t = g && MP.toks.get(g.t);
    if (o && t) gatDispara(o, t);
  },
  async gatsalva() {
    const o = CB.gatE,
      v = k => $('#ga-' + k).value.trim(),
      on = k => ($('#ga-' + k).checked ? 1 : 0);
    if (!o) return;
    const dn = v('d');
    if (dn)
      try {
        parse(dn);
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
    closeModal();
    await moSalva({ ...o, dados: D });
    tpRender();
  },
  async gatarma() {
    const o = CB.gatE;
    closeModal();
    if (o) {
      await moSalva({ ...o, dados: { ...o.dados, off: undefined } });
      tpRender();
    }
  },
  async gatapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar mesmo?';
      return;
    }
    const o = CB.gatE;
    closeModal();
    if (o) {
      await moApaga(o.id);
      tpRender();
    }
  },
  encsis(b) {
    ENC.sis = b.dataset.v;
    encAbre();
  },
  encmais(b) {
    const k = b.dataset.v,
      x = ENC.L.find(y => y.k === k);
    if (x) x.q = Math.min(20, x.q + 1);
    else if (ENC.L.length < 15) ENC.L.push({ k, q: 1 });
    encPinta();
  },
  encq(b) {
    const x = ENC.L[+b.dataset.i];
    if (!x) return;
    x.q += +b.dataset.v;
    if (x.q < 1) ENC.L.splice(+b.dataset.i, 1);
    else x.q = Math.min(20, x.q);
    encPinta();
  },
  encabre(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    if (ENC.id === o.id) {
      ENC.id = '';
      ENC.nome = '';
      ENC.L = [];
    } else {
      ENC.id = o.id;
      ENC.nome = o.dados.n;
      ENC.L = clone(o.dados.L || []);
    }
    encAbre();
  },
  async encguarda() {
    const n = ENC.nome.trim();
    if (!n) {
      const i = $('#enc-n');
      i.focus();
      i.placeholder = 'Dê um nome primeiro';
      return;
    }
    if (!ENC.L.length) return;
    const id = ENC.id || 'enc-' + uid();
    if (await moSalva({ id, tipo: 'enc', oculto: true, dados: { n, L: ENC.L } })) {
      ENC.id = id;
      encAbre();
      sesAvisoTxt('Encontro guardado. Só você vê.');
    }
  },
  async encapaga(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar mesmo?';
      return;
    }
    const id = ENC.id;
    ENC.id = '';
    ENC.nome = '';
    ENC.L = [];
    await moApaga(id);
    encAbre();
  },
  async encmapa(b) {
    if (!ENC.L.length || !SES.souMestre) return;
    b.disabled = true;
    let y = 0,
      n = 0;
    for (const x of ENC.L) {
      const h = encMon(x.k);
      if (!h) continue;
      const m = { ...MON0(), ...h, at: { ...MON0().at, ...(h.at || {}) } },
        s = clone(m),
        pv = monPV(m),
        tam = MP_TAMV[m.tam] || 1;
      delete s.img;
      delete s.updatedAt;
      if (
        !(await mpNovoTok(
          {
            dono: SBuser.id,
            nome: m.nome,
            cor: null,
            img: okImg(m.img) || tkaMon(m),
            tam,
            oculto: true,
            oy: y * mpCel(),
            dados: { mon: s, hp: pv, max: pv, ca: +m.ca || 10, temp: 0, cond: [], pub: false }
          },
          x.q
        ))
      )
        break;
      y += Math.max(1, tam);
      n += x.q;
    }
    closeModal();
    if (n)
      show({
        label: 'Encontro',
        total: '+' + n,
        det: n + ' criatura(s) no centro do mapa, escondidas dos jogadores. Arraste para o lugar e mostre quando quiser.'
      });
  },
  covabre() {
    if (SES.souMestre) modal(covModal());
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
    closeModal();
    const o = covObj();
    if (await moSalva({ id: 'cov-' + SES.id, tipo: 'cov', oculto: true, dados: { ...((o || {}).dados || {}), L } }))
      if (!iniEnts().some(e => e.id === covEnt())) await moSalva({ id: covEnt(), tipo: 'ie', dados: { n: 'Covil', v: 20, d: -99, tok: null } });
    iniRender();
  },
  covtira() {
    closeModal();
    iniTira([covEnt()]);
  },
  covusa(b) {
    const o = covObj(),
      I = iniObj(),
      i = +b.dataset.v,
      x = o && (o.dados.L || [])[i];
    if (!x || !I) return;
    moSalva({ ...o, dados: { ...o.dados, u: i, r: +I.dados.r || 1 } });
    const O = { label: 'Ação de covil · ' + x.n, total: '⚡', det: esc(x.t) };
    show(O);
    sesPublica(O);
    iniRender();
  },
  async inisur(b) {
    const e = MO.m.get(b.dataset.v);
    if (!SES.souMestre || !e) return;
    const D = { ...e.dados },
      t = MP.toks.get(D.tok) || [...MP.toks.values()].find(x => entTem(e, x));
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
        const c = t.membro ? mpFicha(t.membro).c : null,
          mon = (t.dados || {}).mon,
          h = mon ? { ...MON0(), ...mon, at: { ...MON0().at, ...(mon.at || {}) } } : null,
          n = rnd(20) + (c ? c.ini : h ? monIni(h) : 0) + vanTeste(t, 'ini').pen;
        D.v0 = D.v;
        D.v = c && c.iniVant ? n : Math.min(+D.v || 0, n);
        tx = 'está surpreso: iniciativa com desvantagem, de ' + D.v0 + ' para ' + D.v + '.';
      }
    }
    await moSalva({ ...e, dados: D });
    sesAvisoTxt('❗ ' + esc(D.n || '?') + ' ' + tx);
  },
  iniini() {
    const L = iniEnts();
    if (!L.length) return;
    moSalva({
      id: 'ini-' + SES.id,
      tipo: 'ini',
      dados: { on: true, prep: false, r: 1, vez: L[0].id, vp: iniPos(L[0]), cid: uid(), tt: { [L[0].id]: 1 }, tf: {}, pvp: pvpAuto() }
    }).then(ok => {
      if (ok) {
        rsGarante();
        monInicio(L[0]);
        efTurno(L[0], 'ini', false);
      }
    });
  },
  inipasso(b) {
    if (!SES.souMestre) return;
    iniAvanca(+b.dataset.v);
  },
  inimodo() {
    if (!SES.souMestre) return;
    const I = iniObj();
    MP.iniAb = true;
    moSalva({ id: 'ini-' + SES.id, tipo: 'ini', dados: { ...((I && I.dados) || {}), on: false, prep: true, r: 1 } });
    renderSessaoBar();
  },
  inimeum() {
    closeModal();
    act.inimeu();
  },
  async inimeufim(b) {
    const I = iniObj();
    if (!I || !cbMinhaVez()) return;
    b.disabled = true;
    const ok = await moSalva({ id: 'fimt-' + SBuser.id + '-' + uid(), tipo: 'fimt', dados: { vez: I.dados.vez, ts: Date.now() } });
    if (ok) {
      const el = sesAvisoEl();
      el.innerHTML = 'Turno encerrado. Passando a vez…';
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 3000);
    } else b.disabled = false;
  },
  cbreac() {
    closeModal();
    CB.reac = true;
    CB.passe = true;
    CB.viaReac = true;
    const g = CB.go;
    CB.go = null;
    {
      const t = aoeMeuTok();
      if (t) ecoSet(t, { re: 1 });
    }
    iniRender();
    CB.livre = true;
    try {
      if (g) g();
    } finally {
      CB.livre = false;
      CB.viaReac = false;
      CB.passe = false;
    }
  },
  natk() {
    const f = minhaFicha();
    if (!f) return;
    const g = f.nAtk;
    delete f.nAtk;
    const a = atkInfo(f);
    if (g) f.nAtk = g;
    modal(
      `<h3>⚔ Ataques por ação</h3><p class="mute" style="margin:0 0 8px">Pela ficha de ${esc(f.nome || '')}: <b>${a.n}</b>${a.de ? ' (' + esc(a.de) + ')' : ''}.` +
        ` Mude só se uma regra da casa ou item der outro número.</p>` +
        (`<label for="na-v">Quantidade (vazio = automático)</label><input id="na-v" type="number" min="1" max="20" inputmode="numeric" value="${esc(g || '')}"` +
          ` placeholder="${a.n}">`) +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="natkok">Salvar</button></div>`
    );
  },
  oanao(b) {
    MP.oa = MP.oa.filter(o => o.id !== b.dataset.v);
    if ($('#oam')) reaFecha();
    setTimeout(oaProx, 300);
    closeModal();
    svRender();
  },
  oaatk(b) {
    const o = MP.oa.find(x => x.id === b.dataset.v);
    MP.oa = MP.oa.filter(x => x !== o);
    if ($('#oam')) reaFecha();
    closeModal();
    svRender();
    if (!o) return;
    const E = MP.toks.get(o.e);
    let k = +b.dataset.k;
    if (!E || !MP.toks.has(o.a) || !mpPode(E)) return;
    if (ecoDe(E).re) {
      sesAvisoTxt('A reação já foi usada.');
      return;
    }
    if (o.mot && o.mot.prep) {
      const p = prepVale(E);
      if (!p) return;
      if (p.r.t !== 'arma') {
        prepSolta(E, o.a);
        return;
      }
      k = +p.r.k;
      ecoSet(E, { prep: undefined });
    }
    if (/^m\d+$/.test(b.dataset.k)) {
      oaMagia(E, o.a, +b.dataset.k.slice(1));
      return;
    }
    ecoSet(E, { re: 1 });
    if (E.membro === SBuser.id) CB.reac = true;
    iniRender();
    if (k < 0) return;
    alvoSet([o.a]);
    CB.oa = true;
    CB.passe = true;
    CB.livre = true;
    CB.viaReac = true;
    try {
      const i = mpInfo(E);
      if (i.f && E.membro !== SBuser.id) {
        const f = i.f,
          c = mpFicha(E.membro).c || calc(f),
          w = f.armas[k];
        if (w) {
          const K = atkOf(f, w, c);
          rollD20('Ataque · ' + w.nome + ' (' + i.nome + ') · ⚡ reação', K.hit, {
            cbOk: true,
            ecoOk: true,
            ataque: true,
            alc: alcArma(w),
            tipo: w.tipo || '',
            crit: c.crit,
            src: E.id,
            after: { label: 'Dano · ' + w.nome, expr: K.dmg }
          });
        }
      } else if (i.f) {
        const f = minhaFicha();
        if (f) {
          if (view === 'sessao') cur = f.id;
          if (o.mot && o.mot.res) {
            f.res = f.res || {};
            f.res[o.mot.res] = (+f.res[o.mot.res] || 0) + 1;
            save(f);
          }
          act.atk({ dataset: { v: String(k) } });
          if (o.mot && o.mot.dado)
            [CB.pend, pendingDmg].forEach(p => {
              if (p && !p.kind && p.expr && !p.rev) {
                p.rev = 1;
                p.partes = [...(p.partes || partesDe(p.expr, p.tipo)), [o.mot.dado, p.tipo || '']];
                p.label += ' + ' + o.mot.n;
                p.sit = (p.sit || []).filter(z => z.id !== 'manobra');
              }
            });
        }
      } else {
        MONX['tk_' + E.id] = { ...MON0(), ...i.mon, id: 'tk_' + E.id, nome: i.nome };
        act.monatk_({ dataset: { id: 'tk_' + E.id, g: 'ac', i: String(k) } });
      }
    } finally {
      CB.oa = CB.passe = CB.livre = CB.viaReac = false;
    }
  },
  monlib() {
    const g = CB.mon;
    CB.mon = null;
    closeModal();
    if (g) g();
  },
  monrec(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t || !mpPode(t)) return;
    const k = b.dataset.v,
      [g, i] = k.split('.'),
      x = ((mpInfo(t).mon || {})[g] || [])[+i],
      u = monUso(x),
      M = { ...muDe(t) };
    if (u.rec) {
      M.rec = { ...(M.rec || {}) };
      if (M.rec[k]) delete M.rec[k];
      else M.rec[k] = 1;
    } else if (g === 'tr') {
      M.rl = ((+M.rl || 0) + 1) % (u.dia + 1);
    } else if (u.dia) {
      M.dia = { ...(M.dia || {}), [k]: ((+(M.dia || {})[k] || 0) + 1) % (u.dia + 1) };
    }
    mpDadosSalva(t, { mu: M });
    iniRender();
    if ($('#modalroot .statb')) act.mpmonver({ dataset: { v: t.id } });
  },
  lepassa(b) {
    MP.leX = MP.leX || {};
    MP.leX[b.dataset.id] = leVez();
    svRender();
  },
  leusa(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t) return;
    const i = +b.dataset.i,
      m = mpInfo(t).mon,
      x = m.le[i],
      nome = mpInfo(t).nome,
      d = { id: 'tk_' + t.id, g: 'le', i: String(i) };
    MONX[d.id] = { ...MON0(), ...m, id: d.id, nome };
    const k = x.atk !== '' && x.atk != null ? -2 : leAtq(m, x);
    if (k === -2) {
      act.monatk({ dataset: d });
      svRender();
      return;
    }
    if (x.cd && x.sv) {
      act.monsv({ dataset: d });
      svRender();
      return;
    }
    monMarca(t, 'le', i);
    svRender();
    if (k >= 0 && MP.alvos.size) {
      act.monatk_({ dataset: { ...d, g: 'ac', i: String(k) } });
      sesPublica({ label: nome + ' · 👑 ' + x.n, total: '👑', det: '' });
      return;
    }
    show({ label: nome + ' · 👑 ' + x.n, total: '👑', det: esc(x.t || '') + (k >= 0 ? '<br>Marque o alvo com 🎯 e ataque:' : '') });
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
    const sv = MO.m.get(b.dataset.v),
      t = MP.toks.get(b.dataset.t),
      r = sv && svRes(sv.id).find(x => x.dados.tok === b.dataset.t);
    if (!r || !t || rlResta(t) < 1) return;
    mpDadosSalva(t, { mu: { ...muDe(t), rl: (+muDe(t).rl || 0) + 1 } });
    moSalva({ ...r, dados: { ...r.dados, ok: true, vt: 'Resistência Lendária' } });
    sesPublica({ label: mpInfo(t).nome + ' · Resistência Lendária', total: '👑', det: 'A falha virou sucesso' });
  },
  defliga(b) {
    const k = b.dataset.v,
      x = defFicha(F()).find(z => z.k === k);
    if (!x) return;
    window._defOpen = true;
    upd(f => {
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
    upd(f => {
      f.defE = f.defE || {};
      const e = (f.defE[k] = f.defE[k] || {});
      e.t = (e.t || []).includes(n) ? e.t.filter(x => x !== n) : [...(e.t || []), n];
    });
  },
  defapaga(b) {
    window._defOpen = true;
    upd(f => {
      f.defM = (f.defM || []).filter(x => x.id !== b.dataset.v);
    });
  },
  ignel(b) {
    const v = b.dataset.v;
    upd(f => {
      const n = ignAdep(f);
      let L = (f.ignE || []).slice(0, n);
      L = L.includes(v) ? L.filter(x => x !== v) : [...L, v].slice(-n);
      f.ignE = L;
    });
  },
  defnova2() {
    DFN = { n: '', tp: 'res', t: [] };
    modal(defNovaHTML());
  },
  deftok(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    const m = mpInfo(t).mon || {},
      d = t.dados || {},
      q = k => [...new Set([...tiposDe(m[k]), ...tiposDe(d[k])])];
    DFN = { tok: t.id, res: q('res'), imu: q('imu'), vul: q('vul') };
    modal(defNovaHTML());
  },
  dntp(b) {
    defGuarda();
    DFN.tp = b.dataset.v;
    modal(defNovaHTML());
  },
  dnt(b) {
    defGuarda();
    const k = DFN.tok ? b.dataset.k : 't',
      n = b.dataset.v,
      L = DFN[k];
    DFN[k] = n === 'todos' ? (L.length === DTIPOS.length ? [] : DTIPOS.slice()) : L.includes(n) ? L.filter(x => x !== n) : [...L, n];
    modal(defNovaHTML());
  },
  dnok() {
    defGuarda();
    const d = DFN;
    if (!d) return;
    if (d.tok) {
      const t = MP.toks.get(d.tok);
      closeModal();
      if (!t) return;
      const m = (t.dados || {}).mon,
        p = {};
      ['res', 'imu', 'vul'].forEach(k => (p[k] = d[k].join(', ') || undefined));
      mpDadosSalva(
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
      sesAvisoTxt('🛡 Defesas de ' + esc(mpInfo(t).nome) + ' atualizadas.');
      return;
    }
    if (!d.t.length) {
      sesAvisoTxt('Escolha pelo menos um tipo de dano.');
      return;
    }
    closeModal();
    window._defOpen = true;
    upd(f => {
      f.defM = [...(f.defM || []), { id: uid(), n: d.n.trim().slice(0, 60) || 'Criada por você', tp: d.tp, t: d.t }];
    });
  },
  reacusa(b) {
    reacResolve(+b.dataset.v);
  },
  ecoesc(b) {
    const E_ = CB.eco;
    CB.eco = null;
    closeModal();
    if (!E_) return;
    const t = MP.toks.get(E_.t);
    if (!t) return;
    const v = b.dataset.v,
      e = ecoDe(t);
    if (v === 'livre') {
      E_.cb(null);
      return;
    }
    if (v === 'bo') {
      const x = (E_.bos || [])[+b.dataset.k];
      if (x && x.res) {
        const f = minhaFicha(),
          c = f && calc(f),
          q = f && allRes(f, c).find(z => x.res.includes(z.id));
        if (q) {
          if (q.max - (+(f.res || {})[q.id] || 0) < 1) {
            sesAvisoTxt('Sem ' + q.n + ' para ' + x.n + '.');
            return;
          }
          f.res = f.res || {};
          f.res[q.id] = (+f.res[q.id] || 0) + 1;
          save(f);
          if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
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
        save(f);
        if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
        investidaArcana(f); // Cavaleiro Arcano (40-ficha/192)
      }
    }
    ecoSet(t, { acx: (+e.acx || 0) + 1 });
    E_.cb({ tp: E_.tp });
  },
  ecotog(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t || !mpPode(t)) return;
    const e = ecoDe(t),
      k = b.dataset.v;
    if (limOn() && !SES.souMestre && (k === 'ac' ? !ecoTemAc(e) : e[k])) {
      sesAvisoTxt('🔒 Com os limites ligados, só o mestre devolve o que já foi usado.');
      return;
    }
    if (k === 'ac') ecoSet(t, ecoTemAc(e) ? { ac: (+e.ac || 0) + 1 } : { ac: Math.max(0, (+e.ac || 0) - 1), atq: 0 });
    else ecoSet(t, { [k]: e[k] ? undefined : 1 });
    if (k === 're') CB.reac = !!ecoDe(t).re;
    iniRender();
  },
  ecoac(b) {
    const t = MP.toks.get(b.dataset.id),
      v = b.dataset.v;
    if (!t || !mpPode(t)) return;
    const e = ecoDe(t);
    if (['mira', 'paci', 'vento'].includes(v) && ecoClasse(t, v)) return;
    if (v === 'volta') {
      if (e.x0 == null) return;
      t.x = e.x0;
      t.y = e.y0;
      ecoSet(t, { mv: +e.mb || 0, ...(e.mb ? {} : { x0: undefined, y0: undefined }) });
      movGrava(t);
      iniRender();
      return;
    }
    if (v === 'estab' && sesCpr(SES)) {
      const f = minhaFicha();
      if (!f || !ehCpr(f)) return;
      const al = [...MP.alvos].map(id => MP.toks.get(id)).find(x => x && x.id !== t.id),
        alvo = al || t;
      if (al && tokQuad(t, al) > 1) {
        sesAvisoTxt('Para estabilizar, chegue a 2 m de ' + mpInfo(al).nome + '.');
        return;
      }
      const pv = mpInfo(alvo).pv || [],
        hp = +pv[0],
        mx = +pv[1];
      if (!mx || hp >= mx) {
        sesAvisoTxt(mpInfo(alvo).nome + ' não está ferido.');
        return;
      }
      ecoPede(
        'ac',
        g => {
          ecoGasta(g, t);
          const c = cpCalc(f),
            ks = ['primeiros_socorros', 'medicamentos'].map(k => [k, +f.cp.per[k] || 0]).sort((a, b) => b[1] - a[1])[0],
            P = cpPerDe(ks[0]),
            dv = hp < 1 ? 15 : hp <= Math.ceil(mx / 2) ? 13 : 10,
            r = cpRola(c.at.tec + ks[1] + c.mod),
            ok = r.total > dv;
          const det =
            cpConta(r, [['TEC', c.at.tec], [P ? P[1] : ks[0], ks[1]], ...(c.mod ? [['ferimento', c.mod]] : [])]) +
            (`<div class="cpres${ok ? ' hit' : ''}"><span>DV ${dv} (${hp < 1 ? 'mortalmente' : hp <= Math.ceil(mx / 2) ? 'gravemente' : 'levemente'} ferido)</span>` +
              `<b>${ok ? 'estabilizou' : 'não conseguiu'}</b></div>`) +
            (ok ? `<small class="cpnota cpnl">${hp < 1 ? 'Volta a 1 PV e sai do estado mortal. ' : ''}Agora cura TCO por dia de descanso.</small>` : '');
          if (ok && hp < 1) danoAplica(alvo.id, 1 - hp, '', f.nome, true);
          sesPublica({ label: 'Estabilizar · ' + mpInfo(alvo).nome, total: r.total, det, nat: r.implode ? 1 : undefined });
          show({ label: 'Estabilizar ' + mpInfo(alvo).nome, total: r.total, det, mudo: true, fica: true });
          iniRender();
        },
        { src: t }
      );
      return;
    }
    if (v === 'rec' && sesCpr(SES)) {
      const a = cpRecArma(t);
      if (!a) return;
      ecoPede(
        'ac',
        g => {
          ecoGasta(g, t);
          const f = t.membro === SBuser.id ? minhaFicha() : null;
          const w = f && ehCpr(f) ? f.cp.armas.find(x => x.n === a.n && +x.cap === +a.cap && (+x.mun || 0) < +x.cap) : null;
          if (w) {
            w.mun = +w.cap;
            save(f);
            const m = sesMembros.find(y => y.user_id === SBuser.id);
            if (m) m.ficha = clone(f);
            if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
          }
          sesAvisoTxt('🎒 ' + mpInfo(t).nome + ' recarregou ' + (a.n || 'a arma') + (w ? ' (' + w.mun + '/' + w.cap + ')' : '') + '.');
          iniRender();
        },
        { src: t }
      );
      return;
    }
    if (v === 'lev' && sesCpr(SES)) {
      ecoPede(
        'ac',
        g => {
          ecoGasta(g, t);
          mpDadosSalva(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido') });
          iniRender();
        },
        { src: t }
      );
      return;
    }
    if (v === 'lev') {
      const V = velDe(t),
        c = V.v / 2;
      if (!V.v || movLim(t) - (+e.mv || 0) < c - 0.05) {
        sesAvisoTxt('Sem movimento suficiente para levantar (precisa de ' + mtTxt(c) + ').');
        return;
      }
      const L = efsDe(t)
        .map(x => ({ ...x, cond: (x.cond || []).filter(k => k !== 'caido') }))
        .filter(efVivo);
      mpDadosSalva(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido'), efs: L.length ? L : undefined });
      ecoSet(t, { mv: (+e.mv || 0) + c });
      iniRender();
      return;
    }
    if (v === 'prep') {
      modal(prepHTML(t));
      return;
    }
    if (v === 'aga') {
      modal(ctHTML(t));
      return;
    }
    if (v === 'sol') {
      ecoPede(
        'ac',
        g => {
          ecoGasta(g, t);
          ctEscapa(t);
          iniRender();
        },
        { src: t }
      );
      return;
    }
    if (v === 'esc') {
      ecoPede(
        acRapida(t, 'esc'),
        g => {
          ecoGasta(g, t);
          esconde(t);
          iniRender();
        },
        { src: t }
      );
      return;
    }
    if (v === 'aju') {
      const L = ctPerto(t);
      if (!L.length) {
        sesAvisoTxt('Chegue ao lado de um inimigo para ajudar um aliado a atacá-lo.');
        return;
      }
      if (L.length === 1) {
        ajudaFaz(t, L[0]);
        return;
      }
      CB.ct = { t: t.id };
      modal(
        `<h3>🤝 Ajudar contra quem?</h3><div class="cfgl">` +
          L.map(x => `<button class="cfgi" data-a="ctajuda" data-v="${esc(x.id)}"><b>${esc(nomeVisto(x))}</b></button>`).join('') +
          `</div>` +
          `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    if (v === 'solta' || v === 'prepx') {
      const p = prepVale(t);
      if (!p) return;
      if (v === 'prepx') {
        ecoSet(t, { prep: undefined });
        prepLimpa();
        iniRender();
        return;
      }
      const a = p.alv || [...MP.alvos][0] || '';
      if (p.r.t === 'arma') {
        if (!a) {
          sesAvisoTxt('Marque um alvo no mapa antes de soltar o ataque.');
          return;
        }
        MP.oa = [...MP.oa, { id: 'pr' + uid(), e: t.id, a, ts: Date.now(), vi: 1, mot: { n: 'Ação preparada', prep: 1 } }];
        act.oaatk({ dataset: { v: MP.oa[MP.oa.length - 1].id, k: '0' } });
      } else prepSolta(t, a);
      return;
    }
    ecoPede(
      v === 'esq' ? 'ac' : acRapida(t, v),
      g => {
        ecoGasta(g, t);
        const p = v === 'dash' ? { dx: (+ecoDe(t).dx || 0) + 1 } : { [v]: 1 };
        ecoSet(t, p);
        if (v === 'des') desReage(t);
        iniRender();
        const N = {
          dash: ['🏃', (sesCpr(SES) ? 'Correndo' : 'Disparada') + ': seu movimento aumentou para ' + mtTxt(movLim(t)) + ' neste turno.'],
          esq: ['🛡', 'Esquivando até o começo do próximo turno: ataques contra você têm desvantagem e suas ' + 'salvaguardas de Destreza têm vantagem.'],
          des: ['💨', 'Desengajado: seu movimento não provoca ataques de oportunidade neste turno.']
        }[v];
        show({ label: mpInfo(t).nome, total: N[0], det: N[1] });
        sesPublica({ label: mpInfo(t).nome + ' · ' + { dash: 'Disparada', esq: 'Esquivar', des: 'Desengajar' }[v], total: N[0], det: '' });
      },
      { src: t }
    );
  },
  diaabre(b) {
    DIA.ed = null;
    DIA.id = b.dataset.v;
    DIA.car = '';
    diaPinta(true);
    const p = $('#diaP');
    if (p && matchMedia('(max-width:760px)').matches) p.scrollIntoView({ block: 'start' });
  },
  diafecha() {
    DIA.id = '';
    DIA.ed = null;
    diaPinta(true);
  },
  dianova() {
    DIA.ed = { id: '', t: '', c: 'Sessões', o: false, x: '' };
    diaPinta(true);
    const i = $('#dia-t');
    if (i) i.focus();
  },
  diaedita() {
    const o = MO.m.get(DIA.id),
      c = o && DIA.tx.get(o.id);
    if (!c || !moPode(o)) return;
    DIA.ed = { id: o.id, t: o.dados.t || '', c: o.dados.c || 'Outros', o: !!o.oculto, x: c.x };
    diaPinta(true);
  },
  diacancela(b) {
    const m = $('#dia-x') && DIA.ed && $('#dia-x').value !== DIA.ed.x;
    if (m && !b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Descartar o texto?';
      return;
    }
    DIA.ed = null;
    diaPinta(true);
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
    DIA.ed = null;
    DIA.id = '';
    DIA.tx.delete(id);
    await moApaga(id);
    diaPinta(true);
  },
  ctfaz(b) {
    const t = MP.toks.get((CB.ct || {}).t),
      s = $('#ct-a'),
      a = s && MP.toks.get(s.value),
      v = b.dataset.v;
    closeModal();
    if (!t || !a || !mpPode(t)) return;
    ecoPede(
      'atk',
      g => {
        ecoGasta(g, t);
        ctResolve(t, a, v);
        iniRender();
      },
      { src: t }
    );
  },
  ctlarga(b) {
    const t = MP.toks.get((CB.ct || {}).t),
      a = MP.toks.get(b.dataset.v);
    closeModal();
    if (t && a)
      efTira(
        a.id,
        efsDe(a)
          .filter(e => e.n === 'Agarrar' && e.src === t.id)
          .map(e => e.id)
      );
  },
  movok(b) {
    const m = CB.mov;
    CB.mov = null;
    closeModal();
    const t = m && MP.toks.get(m.t);
    if (!t) return;
    t.x = m.x;
    t.y = m.y;
    if (b.dataset.v === 'des') {
      ecoGasta({ tp: acRapida(t, 'des') }, t);
      ecoSet(t, { des: 1 });
      desReage(t);
    }
    const e = ecoDe(t),
      oaL = [...new Set(m.S.flatMap(s => oaQuem(t, ...s)))];
    if (b.dataset.v === 'dash') {
      ecoGasta({ tp: acRapida(t, 'dash') }, t);
      ecoSet(t, { dx: (+e.dx || 0) + 1 });
    }
    ecoSet(t, { mv: (+e.mv || 0) + m.d, ...(oaL.length ? { x0: m.x, y0: m.y, mb: (+e.mv || 0) + m.d } : e.x0 == null ? { x0: m.x0, y0: m.y0 } : {}) });
    if (oaL.length) oaAvisa(t, oaL);
    m.S.forEach(s => movReage(t, ...s));
    movGrava(t);
    zonaAnda(t, m.S);
    levaPreso(t, m.x - m.x0, m.y - m.y0);
    iniRender();
  },
  cbopt(b) {
    if (!SES.souMestre) return;
    const k = b.dataset.v,
      on = ['pvp', 'rec', 'grp', 'flq'].includes(k) ? !cbLig(k) : cbCfg()[k] === false;
    moSalva({ id: 'cfg-' + SES.id, tipo: 'cfg', dados: { ...cbCfg(), [k]: on } }).then(() => {
      iniRender();
      mpToksRender();
    });
  },
  eftira(b) {
    efTira(b.dataset.id, b.dataset.v);
  },
  efnovo(b) {
    const t = MP.toks.get(b.dataset.v);
    if (t) modal(efModalHTML(t));
  },
  efxc(b) {
    const on = !b.classList.contains('on');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  },
  efcria(b) {
    const t = MP.toks.get(b.dataset.v);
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
        parse(per);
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
        parse(dx);
      } catch (e) {
        $('#efx-st').textContent = 'Não entendi o dado extra. Use 1d4 ou -1d4.';
        $('#efx-da').focus();
        return;
      }
      const w = v('efx-dx');
      if (w.includes('a')) M.da = dx;
      if (w.includes('s')) M.ds = dx;
    }
    const ex = cond.length || per || M.rep || M.ac || M.aa || M.sm || efNum(M),
      nome = v('efx-n') || (cond.length ? cond.map(condNm).join(', ') : 'Efeito');
    if (!ex && !v('efx-n')) {
      $('#efx-st').textContent = 'Dê um nome ou escolha pelo menos uma condição, dano ou bônus.';
      return;
    }
    if ($('#efx-k').checked) {
      M.conc = 1;
      const s = MP.toks.get(M.src),
        i = s && mpInfo(s);
      if (i && i.f) {
        if (!i.f.conc) {
          $('#efx-st').textContent = i.nome + ' não está se concentrando em nada. Desmarque a opção ou conjure a magia antes.';
          return;
        }
        M.mag = i.f.conc;
      } else if (s && mpPode(s) && !i.cond.includes('concentrando')) mpDadosSalva(s, { cond: [...((s.dados || {}).cond || []), 'concentrando'] });
    }
    const ids = [t.id, ...($('#efx-al') && $('#efx-al').checked ? [...MP.alvos].filter(id => id !== t.id) : [])];
    closeModal();
    condPede(ids, cond, nome, M);
  },
  cbtrava() {
    if (!SES.souMestre) return;
    const on = !cbTrava();
    moSalva({ id: 'cfg-' + SES.id, tipo: 'cfg', dados: { ...cbCfg(), trava: on } }).then(() => {
      renderSessaoBar();
      iniRender();
    });
    show({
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
      localStorage.mpSnap = snapOn() ? '0' : '1';
    } catch (e) {}
    renderSessaoBar();
    const bx = $('#mpGradeBox');
    if (bx && MP.gradeAb) bx.innerHTML = mpGradeBoxHTML();
    show({
      label: 'Grade',
      total: '🧲',
      det: snapOn()
        ? 'Tokens voltam a encaixar no centro dos quadrados.'
        : 'Tokens ficam exatamente onde você soltar. Dica: com o encaixe ligado, segure Alt ' + 'ao soltar para posicionar livre.'
    });
  },
  rsver() {
    if (rsLe() && RS.ev.length) modal(rsHTML(rsCalc(), true));
  },
  rsmostra(b) {
    const R_ = rsCalc();
    mpSend('rsm', { L: R_.L, r: R_.r, min: R_.min });
    sesPublica({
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
    const R_ = CB.rec;
    CB.rec = null;
    closeModal();
    const t = R_ && MP.toks.get(R_.t);
    if (!t) return;
    if (b.dataset.v === 'nova') {
      ecoSet(t, { atq: 0, rcs: [] });
    } else CB.recJa = true;
    CB.conf = true;
    try {
      R_.go();
    } finally {
      CB.conf = CB.recJa = false;
    }
  },
  inifim(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para confirmar';
      return;
    }
    const ids = iniEnts().map(e => e.id),
      rs = rsFecha();
    const I = iniObj();
    if (I) ids.push(I.id);
    const nf = efFimCombate();
    if (rs)
      setTimeout(() => {
        if ($('#modalroot').innerHTML) sesAvisoTxt('🏁 O resumo do combate está no painel de combate.');
        else modal(rsHTML(rsCalc(), true));
      }, 350);
    moApaga(ids);
    MO.vez = undefined;
    CB.reac = false;
    if (nf) sesAvisoTxt('⏱ Combate encerrado: ' + nf + ' efeito(s) de até 1 minuto acabaram.');
  },
  mpdes() {
    const on = !MP.desAb;
    mpFerrFecha('desAb');
    MP.desAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mpDesBoxHTML() : '';
    renderSessaoBar();
  },
  mpnota() {
    const on = !MP.notaAb;
    mpFerrFecha('notaAb');
    MP.notaAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mpNotaBoxHTML() : '';
    renderSessaoBar();
  },
  desf(b) {
    MP.desF = b.dataset.v;
    $('#mpAreaBox').innerHTML = mpDesBoxHTML();
  },
  descor(b) {
    MP.desCor = b.dataset.v;
    if (MP.desF === 'bor') MP.desF = 'livre';
    $('#mpAreaBox').innerHTML = mpDesBoxHTML();
  },
  desw(b) {
    MP.desW = +b.dataset.v;
    $('#mpAreaBox').innerHTML = mpDesBoxHTML();
  },
  desoc(b) {
    MP.desOc = b.checked;
  },
  deslimpa(b) {
    const todos = b.dataset.v === 'todos' && SES.souMestre;
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Confirmar?';
      return;
    }
    const L = [...MO.m.values()].filter(o => o.tipo === 'des' && (todos || o.dono === SBuser.id)).map(o => o.id);
    obGrava('desenhos apagados', () => moApaga(L));
    obApagou(L.length, 'Desenho apagado.', 'desenhos apagados.');
    $('#mpAreaBox').innerHTML = mpDesBoxHTML();
  },
  notaver(b) {
    const o = MO.m.get(b.dataset.v);
    if (o) notaModal(o, false);
  },
  notasalva() {
    const o = MP.notaEd;
    if (!o) return;
    const t = $('#nt-t').value.trim();
    if (!t) {
      closeModal();
      return;
    }
    obGrava('nota', () => moSalva({ ...o, oculto: $('#nt-o').checked, dados: { ...o.dados, t } }));
    closeModal();
    MP.notaEd = null;
  },
  notarm(b) {
    obGrava('nota apagada', () => moApaga(b.dataset.v));
    closeModal();
    obApagou(1, 'Nota apagada.');
  },
  mpanel(b) {
    const t = MP.toks.get(b.dataset.id);
    if (!t) return;
    const a = [...((t.dados || {}).aneis || [])],
      c = b.dataset.v,
      i = a.indexOf(c);
    if (i >= 0) a.splice(i, 1);
    else {
      a.push(c);
      if (a.length > 3) a.shift();
    }
    mpDadosSalva(t, { aneis: a.length ? a : undefined });
  },
  mptrv(b) {
    const t = MP.toks.get(b.dataset.v);
    if (t) mpDadosSalva(t, { trava: (t.dados || {}).trava ? undefined : 1 });
  },
  async cenanova(b) {
    const n = $('#cn-n').value.trim();
    b.disabled = true;
    b.textContent = 'Salvando…';
    if (await cenaSalva(n || 'Cena ' + (cenas().length + 1))) modal(cenasModalHTML());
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
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    b.disabled = true;
    if (await cenaSalva(o.dados.nome, o.id)) modal(cenasModalHTML());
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
    await moApaga([b.dataset.v, ...[...MO.m.values()].filter(o => o.tipo === 'cand' && o.dados.c === b.dataset.v).map(o => o.id)]);
    modal(cenasModalHTML());
  },
  mptokbib(b) {
    const h = HB[b.dataset.id];
    if (!h) return;
    const q = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
    b.disabled = true;
    mpNovoTok(
      {
        dono: SBuser.id,
        nome: h.nome,
        cor: h.cor || null,
        img: okImg(h.img) || null,
        img2: okImg(h.img2) || null,
        tam: +h.tam || 1,
        oculto: !!($('#tk-o') && $('#tk-o').checked),
        dados: {
          ...(h.dados || {}),
          ...(+h.pv ? { hp: +h.pv, max: +h.pv } : {}),
          ...(h.ca !== '' && h.ca != null ? { ca: +h.ca } : {}),
          cond: [],
          pub: !SES.souMestre
        }
      },
      q
    ).then(ok => {
      if (ok) closeModal();
      else b.disabled = false;
    });
  },
  mptoksalva(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    const i = mpInfo(t),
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
    HB[id] = {
      id,
      tipo: 'tok',
      pasta: d.mon ? 'Monstros' : 'Geral',
      nome: i.nome0 || i.nome,
      img: MP.imgs[t.id] || '',
      img2: MP.imgs2[t.id] || '',
      cor: t.cor || '',
      tam: +t.tam || 1,
      pv: +d.max || '',
      ca: d.ca ?? '',
      dados: d,
      updatedAt: Date.now()
    };
    persistHB();
    pushHB(id);
    modal(
      tkBibEdHTML(id)
        .replace(
          '<h3>Editar token</h3>',
          '<h3>⭐ Guardado na biblioteca</h3><p class="mute" style="font-size:13px;margin:0 0 ' + '8px">Escolha a pasta e ajuste o que quiser.</p>'
        )
        .replace('data-a="mptoknovo">Voltar', 'data-a="fechamodal">Fechar')
    );
  },
  sqadd() {
    sqLe();
    MP.sqItens.push({ n: '', q: 1 });
    modal(saqueModalHTML());
  },
  sqrm(b) {
    sqLe();
    MP.sqItens.splice(+b.dataset.v, 1);
    if (!MP.sqItens.length) MP.sqItens.push({ n: '', q: 1 });
    modal(saqueModalHTML());
  },
  async sqenvia(b) {
    sqLe();
    const itens = MP.sqItens
        .filter(x => x.n.trim())
        .map(x => {
          const n = x.n.trim().slice(0, 80),
            k = (sqItensDoSistema().find(([, item]) => item.n.toLowerCase() === n.toLowerCase()) || [])[0];
          return { n, q: Math.max(1, Math.min(999, +x.q || 1)), k: k || '' };
        }),
      po = Math.max(0, +$('#sq-po').value || 0);
    const xp = Math.max(0, Math.trunc(+($('#sq-xp') || {}).value || 0)),
      G = sesMembros.filter(m => m.user_id !== SES.mestre && m.ficha_id);
    if (xp && G.length) {
      b.disabled = true;
      const q = Math.floor(xp / G.length),
        X = { ...((SES.tema || {}).xp || {}) };
      G.forEach(m => (X[m.user_id] = rgXp(m.user_id) + q));
      if (await rgGrava({ xp: X })) sesPublica({ label: 'Experiência', total: '+' + nMil(q) + ' XP', det: 'Para cada um dos ' + G.length + ' personagens.' });
      $('#sq-xp').value = '';
      b.disabled = false;
      if (!itens.length && !po) {
        show({ label: 'Experiência', total: '+' + nMil(q) + ' XP', det: 'Para cada personagem.' });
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
        R_ = divPo(po, G.length),
        L = [
          ...(po
            ? G.map((m, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nm + ': sua parte', para: m.user_id, itens: [], po: R_[i], ts } })).filter(
                o => o.dados.po > 0
              )
            : []),
          ...itens.map((x, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: nm, para: 'todos', itens: [x], po: 0, ts: ts - i - 1 } }))
        ];
      if (await moVarios(L)) {
        MP.sqItens = [{ n: '', q: 1 }];
        MP.sqF = {};
        modal(saqueModalHTML());
        show({
          label: 'Saque dividido',
          total: po ? R_[R_.length - 1] + (R_[0] !== R_[R_.length - 1] ? ' ou ' + R_[0] : '') + ' ' + sqMoeda() : '🎁',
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
    const ok = await moSalva({
      id: 'sq' + uid(),
      tipo: 'saque',
      dados: { nome: $('#sq-n').value.trim().slice(0, 60) || 'Saque', para: $('#sq-p').value, itens, po, ts: Date.now() }
    });
    if (ok) {
      MP.sqItens = [{ n: '', q: 1 }];
      MP.sqF = {};
      modal(saqueModalHTML());
      show({ label: 'Saque', total: '🎁', det: 'Saque enviado.' });
    } else b.disabled = false;
  },
  sqapaga(b) {
    const ids = [b.dataset.v, ...sqPegos(b.dataset.v).map(o => o.id)];
    moApaga(ids);
    setTimeout(() => modal(saqueModalHTML()), 50);
  },
  async sqpega(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    const fid = (sesMembros.find(m => m.user_id === SBuser.id) || {}).ficha_id,
      f = fid && fichas[fid];
    if (!f) {
      show({ label: 'Saque', total: '—', det: 'Escolha o seu personagem na sessão (topo da página) para receber o saque.' });
      return;
    }
    if (o.dados.para === 'todos' && sqPegos(o.id).length) {
      show({ label: 'Saque', total: '—', det: 'Alguém já pegou esse saque.' });
      sqRecebeModal();
      return;
    }
    b.disabled = true;
    const ok = await moSalva({ id: 'sqok-' + o.id + '-' + SBuser.id, tipo: 'sqok', dono: SBuser.id, dados: { sq: o.id, ts: Date.now() } });
    if (!ok) {
      b.disabled = false;
      return;
    }
    f.itens = f.itens || [];
    (o.dados.itens || []).forEach(x => {
      const q = Math.max(1, +x.q || 1);
      if (x.k && TL.I[x.k]) {
        for (let i = 0; i < q; i++) addItem(f, x.k);
      } else f.itens.push({ k: '', n: x.n, q, kg: 0, eq: false, sint: false, max: 0, cg: 0 });
    });
    f.moedas = f.moedas || { pc: 0, pp: 0, po: 0 };
    f.moedas.po = (+f.moedas.po || 0) + (+o.dados.po || 0);
    save(f);
    show({ label: 'Saque · ' + (f.nome || ''), total: '🎁', det: 'Foi para o inventário: ' + sqItensTxt(o.dados) });
    setTimeout(sqRecebeModal, 400);
  },
  mpamb() {
    if (!SES.souMestre) return;
    if (!MO.last) moCarrega();
    modal(ambModalHTML());
  },
  ambtab(b) {
    MP.ambTab = b.dataset.v;
    modal(ambModalHTML());
  },
  somver() {
    if (!SES.souMestre) {
      modal(
        `<h3>🎵 Música da mesa</h3>${somHTML()}<div class="row" style="justify-content:flex-end;margin-top:12px">` +
          `<button class="btn" data-a="fechamodal">Fechar</button></div>`
      );
      return;
    }
    MP.ambTab = 'som';
    modal(ambModalHTML());
  },
  somok() {
    SOM.ok = true;
    SOM.cur = null;
    somAplica();
    closeModal();
    renderSessaoBar();
  },
  somadd() {
    const u = $('#som-u').value.trim(),
      o = ambO('som'),
      d = { lista: [], i: 0, play: false, loop: true, ...((o && o.dados) || {}) },
      n = $('#som-n').value.trim() || 'Faixa ' + (d.lista.length + 1);
    if (!/^https?:\/\//i.test(u)) {
      $('#som-u').focus();
      return;
    }
    d.lista = [...d.lista, { n: n.slice(0, 60), src: u.slice(0, 500) }];
    moSalva({ id: 'som-' + SES.id, tipo: 'som', dados: d }).then(() => modal(ambModalHTML()));
  },
  somrm(b) {
    const o = ambO('som');
    if (!o) return;
    const d = { ...o.dados },
      i = +b.dataset.v;
    d.lista = d.lista.filter((_, k) => k !== i);
    if (d.play && +d.i === i) d.play = false;
    else if (+d.i > i) d.i--;
    moSalva({ ...o, dados: d }).then(() => modal(ambModalHTML()));
  },
  somplay(b) {
    SOM.ok = true;
    const o = ambO('som');
    if (!o) return;
    moSalva({ ...o, dados: { ...o.dados, i: +b.dataset.v, play: true, t0: Date.now(), pos: 0 } }).then(() => modal(ambModalHTML()));
  },
  somstop() {
    const o = ambO('som');
    if (!o) return;
    moSalva({ ...o, dados: { ...o.dados, play: false } }).then(() => modal(ambModalHTML()));
  },
  somloop(b) {
    const o = ambO('som');
    if (!o) return;
    const d = o.dados,
      pos = d.play ? (+d.pos || 0) + (Date.now() - (+d.t0 || Date.now())) / 1000 : 0;
    moSalva({ ...o, dados: { ...d, loop: b.checked, t0: Date.now(), pos } });
  },
  sommudo() {
    SOM.mudo = !SOM.mudo;
    somVolAplica();
    const b = document.querySelector('[data-a=sommudo]');
    if (b) b.textContent = SOM.mudo ? '🔇 Mudo' : '🔊';
    renderSessaoBar();
  },
  grupodesc(b) {
    const tipo = ['curto', 'longo', 'dia'].includes(b.dataset.v) ? b.dataset.v : 'curto';
    descansoDoGrupo(tipo);
  },
  async grupodescaplica(b) {
    closeModal();
    const f = minhaFicha();
    if (!f) return;
    cur = f.id; // o descanso age na ficha aberta (F())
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
    const r = ambO('rel');
    relGrava(((r && +r.dados.min) || 480) + +b.dataset.v).then(() => modal(ambModalHTML()));
    efeitosPassamTempo(+b.dataset.v); // efeitos de minutos e horas vencem fora do combate (060)
  },
  relsalva() {
    const hm = ($('#rel-h').value || '').trim().match(/^(\d{1,2})(?:[:h](\d{1,2}))?$/),
      h = hm ? Math.min(23, +hm[1]) : 8,
      mi = hm && hm[2] ? Math.min(59, +hm[2]) : 0,
      dia = Math.max(1, +$('#rel-d').value || 1);
    moSalva({
      id: 'rel-' + SES.id,
      tipo: 'rel',
      dados: {
        min: (dia - 1) * 1440 + h * 60 + mi,
        ano: +$('#rel-a').value || 1,
        dm: Math.max(1, +$('#rel-dm').value || 30),
        meses: $('#rel-m').value.trim() || MESES_PAD
      }
    }).then(() => modal(ambModalHTML()));
  },
  relrm() {
    moApaga('rel-' + SES.id).then(() => modal(ambModalHTML()));
  },
  climaset(b) {
    const o = ambO('clima');
    moSalva({ id: 'clima-' + SES.id, tipo: 'clima', dados: { i: 2, ...((o && o.dados) || {}), t: b.dataset.v } }).then(() => modal(ambModalHTML()));
  },
  climai(b) {
    const o = ambO('clima');
    moSalva({ id: 'clima-' + SES.id, tipo: 'clima', dados: { t: 'nenhum', ...((o && o.dados) || {}), i: +b.dataset.v } }).then(() => modal(ambModalHTML()));
  },
  mptab() {
    modal(tabModalHTML());
  },
  tabnova() {
    closeModal();
    location.hash = '#oficina';
    setTimeout(() => {
      ofTipo = 'tab';
      renderOficina();
      hbe = novoHB('tab');
      renderHbe();
    }, 200);
  },
  tabrola(b) {
    const h = HB[b.dataset.id];
    if (!h) return;
    const L = tabLinhas(h);
    if (!L.length) return;
    const W = L.reduce((a, x) => a + x.p, 0),
      n = rnd(W);
    let acc = 0,
      res = L[0];
    for (const x of L) {
      acc += x.p;
      if (n <= acc) {
        res = x;
        break;
      }
    }
    closeModal();
    show({ label: 'Tabela · ' + (h.nome || ''), total: '📜', det: '<b style="font-size:16px">' + esc(res.t) + '</b><br>d' + W + ' = ' + n });
    if (SES) sesPublica({ label: 'Tabela · ' + (h.nome || ''), total: n, det: 'd' + W + ' → ' + res.t });
  },
  mpmur() {
    if (!SES.souMestre) return;
    const on = !MP.murAb;
    mpFerrFecha('murAb');
    MP.murAb = on;
    const bx = $('#mpAreaBox');
    if (bx) bx.innerHTML = on ? mpMurBoxHTML() : '';
    if (!MO.last) moCarrega();
    mpMurosRender();
    renderSessaoBar();
  },
  murf(b) {
    MP.murF = b.dataset.v;
    $('#mpAreaBox').innerHTML = mpMurBoxHTML();
  },
  dinon(b) {
    moSalva({ id: 'din-' + SES.id, tipo: 'din', dados: { ...dinCfg(), on: b.checked } });
  },
  dinamb(b) {
    moSalva({ id: 'din-' + SES.id, tipo: 'din', dados: { ...dinCfg(), amb: b.dataset.v } }).then(() => {
      const bx = $('#mpAreaBox');
      if (bx && MP.murAb) bx.innerHTML = mpMurBoxHTML();
    });
  },
  dinver(b) {
    MP.dinVerJog = b.checked;
    DIN.key = '';
    mpToksRender();
  },
  murlimpa(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Apagar paredes, portas e luzes?';
      return;
    }
    const L = [...muros(), ...luzes()].map(o => o.id);
    obGrava('paredes e luzes apagadas', () => moApaga(L));
    obApagou(L.length, 'Parede apagada.', 'paredes, portas e luzes apagadas.');
    MP.murLast = null;
    $('#mpAreaBox').innerHTML = mpMurBoxHTML();
  },
  porta(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o || !SES.souMestre) return;
    moSalva({ ...o, dados: { ...o.dados, aberta: !o.dados.aberta } });
  },
  mpalvo(b) {
    const id = b.dataset.v;
    const s = new Set(MP.alvos);
    s.has(id) ? s.delete(id) : s.add(id);
    alvoSet([...s]);
    MP.selH = '';
    mpSelRender();
  },
  alvolimpa() {
    alvoSet([]);
  },
  zonaed(b) {
    const o = MO.m.get(b.dataset.v);
    if (o && moPode(o)) modal(zonaModalHTML(o));
  },
  zonarm(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    const d = { ...o.dados };
    delete d.z;
    closeModal();
    moSalva({ ...o, dados: d });
  },
  zonaok(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    const v = id => $('#' + id).value.trim(),
      on = id => [...document.querySelectorAll('#' + id + ' .chip.on')].map(x => x.dataset.v),
      w = on('zn-w'),
      de = v('zn-d'),
      cond = on('zn-k');
    if (de) {
      try {
        parse(de);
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
    closeModal();
    moSalva({ ...o, dados: { ...o.dados, n: z.n, z } });
    MP.selH = '';
    mpSelRender();
  },
  zonamove(b) {
    const o = MO.m.get(b.dataset.v),
      d = o && o.dados,
      z = d && d.z;
    if (!z || !moPode(o)) return;
    const L = Math.max(Math.abs(d.b.x - d.a.x), Math.abs(d.b.y - d.a.y));
    aoeIniciar({ f: d.f, m: (L / mpCel()) * (+mpG().m || 1.5), livre: 1, nome: 'Mover ' + z.n, lab: areaGeo(d).lab, zmov: o.id });
  },
  areaalvos(b) {
    const o = MO.m.get(b.dataset.v);
    if (!o) return;
    const G = areaGeo(o.dados);
    alvoSet([...MP.toks.values()].filter(t => (SES.souMestre || !t.oculto) && geoTem(G, t.x, t.y)).map(t => t.id));
    MP.selO = null;
    MP.selH = '';
    mpSelRender();
  },
  svnovo() {
    if (!cbPode(() => act.svnovo())) return;
    modal(svModalHTML(MP.svPre || {}));
    MP.svPre = null;
  },
  async svenvia(b) {
    const de = $('#sv-d').value.trim();
    if (de) {
      try {
        parse(de);
      } catch (e) {
        $('#sv-d').focus();
        return;
      }
    }
    b.disabled = true;
    const ok = await svPedir({
      at: $('#sv-a').value,
      cd: +$('#sv-cd').value || 10,
      nome: $('#sv-n').value.trim(),
      dano: de ? { expr: de, tipo: $('#sv-t').value, metade: $('#sv-m').checked } : null
    });
    if (ok) closeModal();
    else b.disabled = false;
  },
  async svrola(b) {
    const sv = MO.m.get(b.dataset.v),
      t = MP.toks.get(b.dataset.t),
      por = !!(t && SES.souMestre && t.membro && t.membro !== SBuser.id),
      f = por ? mpFicha(t.membro).f : minhaFicha();
    if (!sv || !t) return;
    if (svRes(sv.id).some(x => x.dados.tok === t.id)) {
      if (!por) closeModal();
      return;
    }
    if (!f) {
      sesAvisoTxt('Sem ficha para rolar por ' + mpInfo(t).nome + '.');
      return;
    }
    const c = calc(f),
      at = sv.dados.at,
      AB = auraSvBonus(t),
      V = svExtra(vanTeste(t, 'sv', at), t, sv),
      DD = ddRola(V.dd),
      bonus = c.sv[at] + AB.v + V.pen + DD.v,
      pen = penX(c, at),
      m = vanM(V, modo === 1, modo === -1 || pen.dis),
      a = rnd(20),
      x = m ? rnd(20) : null;
    let n = m === 1 ? Math.max(a, x) : m === -1 ? Math.min(a, x) : a,
      hl = '';
    const presagio = pressagioDoToken(t); // Presságio de um adivinho (40-ficha/192): troca o d20
    if (presagio) {
      n = +presagio.pres;
      hl = presagio.n + ': o d20 vira ' + n;
      efTira(t.id, [presagio.id]);
    }
    if (!presagio && n === 1 && /halfling|pequenino/i.test(spOf(f).n)) {
      n = rnd(20);
      hl = 'Sorte de halfling: o 1 virou ' + n;
    }
    let tot = n + bonus,
      ok = !V.falha && tot >= sv.dados.cd,
      rsg = '';
    b.disabled = true;
    dFeitoAdd('svp-' + sv.id + '-' + t.id);
    if (!por) {
      MP.svPrompt = null;
      closeModal();
      if (!ok && !V.falha && cbOn('rea')) {
        const r = await svResgata(f, c, t, sv, { n, tot, b: bonus, cd: +sv.dados.cd });
        n = r.n;
        tot = r.tot;
        ok = tot >= sv.dados.cd;
        rsg = r.tx;
      }
    }
    await moSalva({
      id: 'svr-' + sv.id + '-' + t.id,
      tipo: 'svr',
      dados: {
        sv: sv.id,
        tok: t.id,
        t: tot,
        n,
        ok,
        ...(svEvasao(t, sv) ? { ev: 1 } : {}),
        ...(svCirculo(t, sv) ? { cp: 1 } : {}),
        ...(V.falha ? { vt: 'falha automática: ' + V.falha } : {})
      }
    });
    show({
      label: (por ? mpInfo(t).nome + ' · ' : '') + 'Salvaguarda de ' + AN[at] + ' · CD ' + sv.dados.cd,
      total: tot,
      det:
        `d20[${a}${x ? ',' + x : ''}] ${sg(bonus)}${AB.v ? ' (inclui ' + esc(AB.n) + ' ' + sg(AB.v) + ')' : ''} · ` +
        (ok ? '<b style="color:#2f9e6a">PASSOU</b>' : '<b style="color:var(--acc)">FALHOU</b>') +
        (V.falha ? ' (automático: ' + esc(V.falha) + ')' : '') +
        ([vanTxt(V), DD.txt, hl, rsg].filter(Boolean).length ? '<br>' + [vanTxt(V), DD.txt, esc(hl), esc(rsg)].filter(Boolean).join(' · ') : ''),
      nat: n
    });
  },
  async svdano(b) {
    const sv = MO.m.get(b.dataset.v);
    if (!sv || !sv.dados.dano) return;
    {
      const falta = (sv.dados.alvos || []).filter(id => MP.toks.has(id) && !svRes(sv.id).some(x => x.dados.tok === id));
      if (falta.length && !b.dataset.ok) {
        b.dataset.ok = 1;
        b.textContent = 'Faltam ' + falta.length + ': contar como falha?';
        return;
      }
    }
    let r;
    try {
      r = rolaPartes(partesDe(sv.dados.dano.expr, sv.dados.dano.tipo), false, (sv.dados.dano.mg ? 'ms' : '') + (sv.dados.dano.ig || ''));
    } catch (e) {
      return;
    }
    const tpD = /=/.test(r.tipo) ? r.tipo : tpDano(sv.dados.dano);
    b.disabled = true;
    const d = sv.dados,
      porT = new Map(svRes(sv.id).map(x => [x.dados.tok, x.dados]));
    const out = [];
    for (const tid of d.alvos || []) {
      const t = MP.toks.get(tid);
      if (!t) continue;
      const rr = porT.get(tid);
      const v = svDanoDe(d, rr, r.total);
      if (v > 0) {
        await danoDe(d.src || ([...MP.toks.values()].find(x => x.membro && x.membro === sv.dono) || {}).id, tid, v, tpD, d.nome || sesNick());
        out.push(mpInfo(t).nome + ' −' + v);
      }
    }
    if (d.cond) {
      const fal = (d.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
      if (fal.length) {
        condPede(fal, d.cond, d.nome, d.ef);
        out.push('🎭 ' + fal.length + ' com condição');
      }
      efeitoDeQuemPassou(d, porT);
    }
    show({ label: (d.nome || 'Dano') + ' · ' + d.dano.expr, total: r.total, det: r.det + '<br>' + esc(out.join(' · ') || 'ninguém sofreu dano') });
    if (SES) sesPublica({ label: (d.nome || 'Dano') + ' · ' + d.dano.expr, total: r.total, det: out.join(' · ') });
    moApaga([sv.id, ...svRes(sv.id).map(x => x.id)]);
  },
  svcond(b) {
    const sv = MO.m.get(b.dataset.v);
    if (!sv || !sv.dados.cond) return;
    const d = sv.dados,
      porT = new Map(svRes(sv.id).map(x => [x.dados.tok, x.dados])),
      fal = (d.alvos || []).filter(tid => {
        const rr = porT.get(tid);
        return rr && !rr.ok;
      });
    condPede(fal, d.cond, d.nome, d.ef);
    efeitoDeQuemPassou(d, porT);
    show({
      label: d.nome || 'Condição',
      total: '🎭 ' + fal.length,
      det: fal.length ? fal.map(id => esc(nomeVisto(MP.toks.get(id)))).join(', ') : 'Ninguém falhou.'
    });
    moApaga([sv.id, ...svRes(sv.id).map(x => x.id)]);
  },
  svfecha(b) {
    moApaga([b.dataset.v, ...svRes(b.dataset.v).map(x => x.id)]);
  },
  mpdesel() {
    MP.selO = null;
    MP.selH = '';
    MP.sel = null;
    mpToksRender();
  },
  async mpocul(b) {
    const t = MP.toks.get(b.dataset.v);
    if (!t) return;
    const v = !t.oculto;
    const r = await tokCols(t.id, { oculto: v });
    if (r && r.error) {
      sesAvisoTxt('Não foi possível: ' + r.error.message);
      return;
    }
    t.oculto = v;
    mpToksRender();
  },
  async mptokrm(b) {
    await tokApagar([b.dataset.v]);
  },
  montar(b) {
    montar(MP.toks.get(b.dataset.v), MP.toks.get(b.dataset.m));
  },
  desmontar(b) {
    desmontar(MP.toks.get(b.dataset.v));
  },
  montsel(b) {
    if (!MP.toks.has(b.dataset.v)) return;
    MP.sel = b.dataset.v;
    mpToksRender();
  },
  montpe(b) {
    const t = MP.toks.get(b.dataset.v);
    act.fechatoast();
    if (!t || !mpPode(t)) return;
    if (ecoLig(t)) ecoGasta({ tp: 're' }, t);
    mpDadosSalva(t, { cond: ((t.dados || {}).cond || []).filter(k => k !== 'caido') });
    mpFloat(t.id, '♞ Caiu de pé', '#7dd3fc');
  },
  sesaba(b) {
    if (MP.cheio) mpImersivo(false);
    sesAba = b.dataset.v;
    if (sesAba === 'imagens') {
      sesImgNovas = 0;
      if (sesImgSemTit) imgTitCheca();
      else imgMetaAtualiza();
    }
    renderSessao();
  },
  mesaperso() {
    if (!SES) return;
    if (SES.semTema) {
      modal(
        '<h3>Personalizar mesa</h3><p>Para personalizar a mesa, rode antes o arquivo <b>supabase_mesa.sql</b> ' +
          'no Supabase.</p><div class="row" style="justify-content:flex-end"><button class="btn ' +
          'pri" data-a="fechamodal">Ok</button></div>'
      );
      return;
    }
    mtNovo = {};
    modal(mesaModalHTML());
  },
  mtcor(b) {
    $('#mt-c').value = b.dataset.v;
    document.querySelectorAll('.mtcor').forEach(x => x.classList.toggle('on', x === b));
  },
  mtsemfundo() {
    mtNovo.fundo = null;
    const pv = $('#mt-pv');
    if (pv) {
      pv.style.background = 'var(--bg)';
      pv.textContent = 'Sem imagem';
    }
  },
  async mtsalva() {
    if (!SES) return;
    const tema = { ...(SES.tema || {}), cor: $('#mt-c').value, esc: +$('#mt-e').value },
      o = { tema, tema_v: Date.now() };
    if (mtNovo.fundo !== undefined) {
      o.fundo = mtNovo.fundo;
      delete tema.fv;
    } else tema.fv = temaFv(SES);
    const st = $('#mt-st');
    if (st) st.textContent = 'Salvando…';
    const r = await SB.from('sessoes').update(o).eq('id', SES.id);
    if (r && r.error) {
      if (st) st.textContent = 'Não foi possível salvar. Confira se o supabase_mesa.sql foi rodado. Detalhe: ' + r.error.message;
      return;
    }
    SES.tema = tema;
    SES.tema_v = o.tema_v;
    if (o.fundo !== undefined) SES.fundo = o.fundo;
    mtNovo = {};
    closeModal();
    mesaAplica();
    renderSessao();
  },
  imgver(b) {
    imgVer(b.dataset.v);
  },
  imged(b) {
    const x = sesImgs.find(y => +y.id === +b.dataset.v);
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
    await SB.from('sessao_imagens').delete().eq('id', id);
    sesImgs = sesImgs.filter(x => +x.id !== id);
    delete imgCache[id];
    closeModal();
    renderSessao();
  },
  async imgfundo(b) {
    const id = +b.dataset.v,
      u = imgCache[id];
    if (!u || !SES) return;
    const tema = { ...(SES.tema || {}) },
      o = { fundo: u, tema, tema_v: Date.now() };
    delete tema.fv;
    const r = await SB.from('sessoes').update(o).eq('id', SES.id);
    if (r && r.error) return;
    SES.fundo = u;
    SES.tema = tema;
    SES.tema_v = o.tema_v;
    closeModal();
    mesaAplica();
    show({ label: 'Mesa', total: '✓', det: 'Imagem definida como fundo da mesa.' });
  },
  chatdock() {
    chatAberto = !chatAberto;
    if (chatAberto) sesNaoLidas = 0;
    sesDock();
    if (chatAberto)
      setTimeout(() => {
        const i = $('#chatDock input');
        if (i && matchMedia('(pointer:fine)').matches) i.focus();
      }, 50);
  },
  sessec(b) {
    sesSecreto = !!b.checked;
  },
  sesver(b) {
    location.hash = 'mesa/' + b.dataset.u;
  },
  sescopia() {
    if (!SES) return;
    const t = `Entre na minha sessão "${SES.nome}" em A Forja: ${sesLink(SES.id)} (código ${SES.id})`;
    const ok = () => show({ label: 'Convite copiado', total: '✓', det: 'Mande para a mesa. O código é ' + SES.id + '.' });
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard
        .writeText(t)
        .then(ok, () =>
          modal(
            `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px">` +
              `<button class="btn" data-a="fechamodal">Fechar</button></div>`
          )
        );
    else
      modal(
        `<h3>Convite</h3><textarea readonly style="min-height:90px">${esc(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px">` +
          `<button class="btn" data-a="fechamodal">Fechar</button></div>`
      );
  },
  sestopo() {
    MP.topoAb = !MP.topoAb;
    renderSessao();
  },
  invforma(b) {
    closeModal();
    const f = (SES && minhaFicha()) || F();
    if (f) invCria(f, +b.dataset.l, b.dataset.k, b.dataset.v, b.dataset.n);
  },
  maoab(b) {
    closeModal();
    const t = MP.toks.get(b.dataset.id),
      f = minhaFicha();
    if (!t || !f) return;
    const c = calc(f),
      cd = 8 + c.m.sab + c.pb,
      v = b.dataset.v,
      v14 = f.sis === '2014',
      al = [...MP.alvos].map(i => MP.toks.get(i)).filter(x => x && x.id !== t.id);
    if (al.length !== 1) {
      sesAvisoTxt('Marque o alvo da Rajada de Golpes.');
      return;
    }
    if (v === 'con') {
      condPede([al[0].id], [], 'Mão Aberta', {
        src: t.id,
        n: 1,
        q: v14 ? 'fim' : 'ini',
        anc: v14 ? 'src' : 'alvo',
        nt: v14 ? 'não pode usar reações' : 'não pode fazer ataques de oportunidade'
      });
      sesAvisoTxt(
        '✋ Mão Aberta: ' +
          nomeVisto(al[0]) +
          (v14 ? ' não pode usar reações até o fim do seu próximo turno.' : ' não faz ataques de oportunidade até o começo do próximo turno dele.')
      );
      return;
    }
    svPedir({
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
    const f = (SES && minhaFicha()) || F();
    if (!f) return;
    const quantos = {};
    document.querySelectorAll('#modalroot [data-obj]').forEach(i => (quantos[i.dataset.obj] = Math.max(0, Math.floor(+i.value || 0))));
    const erro = await animarObjetosCria(f, +b.dataset.l, b.dataset.n, quantos);
    if (erro) $('#objAviso').textContent = erro;
    else closeModal();
  },
  objcomanda() {
    const eu = aoeMeuTok();
    if (!SES || !eu) return sesAvisoTxt('Abra a mesa e ponha o seu token no mapa.');
    ecoPede('bo', g => {
      ecoGasta(g, eu);
      sesAvisoTxt('✨ Objetos comandados: neste turno cada um pode atacar (Pancada, no card de cada objeto).');
    });
  }
});
