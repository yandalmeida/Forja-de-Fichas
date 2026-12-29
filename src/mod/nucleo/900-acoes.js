function salvaEquipamentoDaOficina(item, fim) {
  const criacao = {
    ...(CRIACOES[item.id] ? clone(CRIACOES[item.id]) : {}),
    ...(item.mundo ? { mundo: item.mundo } : {}), // criação da Oficina do SW5e
    id: item.id,
    nome: item.nome.trim(),
    kg: Math.max(0, +item.kg || 0),
    r: String(item.r || '').trim(),
    updatedAt: Date.now()
  };
  if (item.tp === 'arma')
    Object.assign(criacao, {
      tipo: 'arma',
      base: item.base,
      dado: String(item.dado).trim(),
      tipo2: equipamentoCelula(item),
      flag: item.flag,
      props: item.props.slice(),
      bonus: +item.bt || 0,
      bdano: +item.bd || 0,
      mcr: +item.mc || 0,
      contra: danosContraProntos(item),
      sintReq: !!item.sint
    });
  else Object.assign(criacao, { tipo: 'armd', cat: item.cat, ca: +item.cab || 0 });
  CRIACOES[criacao.id] = criacao;
  gravaCriacoes();
  enviaCriacao(criacao.id);
  registraCriacoes();
  fim();
  if (view === 'oficina') desenhaOficina();
}
function avisaSintoniaCheia(ficha) {
  const limite = limiteDeSintonia(ficha);
  mostraRolagem({
    label: 'Sintonização',
    total: limite + '/' + limite,
    det: `Você já está sintonizado com ${limite} itens. Desfaça uma sintonização primeiro.`
  });
}
/* dano rolado com alvos vai direto para eles, sem perguntar (pedido do dono, 28/12). As reações do alvo aparecem para ele
   na hora do dano e as reduções entram sozinhas (danoAplica). "Não letal" e "Ignorar resistência" se marcam antes de rolar,
   no aviso do ataque (COMBATE.nlProx e COMBATE.igProx). A cura vai direto só para quem foi marcado antes de conjurar
   (pendente.marcados); sem marca, continua pelo botão, para escolher em quem. */
function aplicaDanoSozinho() {
  const pendente = MAPA.dnPend;
  if (!SESSAO || !pendente || pendente.ok || !(pendente.alvos || []).length) return;
  if (pendente.cura && !pendente.marcados) return;
  if (COMBATE.igProx) pendente.ig = '*';
  if (COMBATE.nlProx && podeNL(pendente)) pendente.nl = 1;
  COMBATE.igProx = COMBATE.nlProx = false;
  pendente.auto = 1;
  pendente.alvos.filter(id => !(pendente.foi || []).includes(id)).forEach(id => act.aplicadano({ dataset: { v: id } }));
}
/* rola o dano para os alvos marcados e deixa pronto para aplicar */
function rolaDanoNosAlvos(pendente) {
  window.poderSemLimites(pendente); // mod/ficha/258
  window.golpeGuiado(pendente); // mod/ficha/260
  // dano extra de 1×/turno que entrou numa magia (Ira do Gênio): conta como usado neste turno (10-nucleo/081)
  (pendente.umaVez || []).forEach(id => MAPA.toks.has(pendente.umaVezDe) && situacaoMarca(MAPA.toks.get(pendente.umaVezDe), id));
  const mis = pendente.misto && pendente.misto.length,
    PT = pendente.partes && pendente.partes.length ? pendente.partes : partesDoDano(pendente.expr, pendente.tipo),
    rola1 = c => {
      const q = rolaPartes(PT, c, pendente.fl, pendente.minArma, pendente.rr); // rr: Magia Potencializada
      if (!/[a-zà-ú]/i.test(q.tipo.split(';')[0])) q.tipo = pendente.tipo || '';
      return q;
    },
    rola = pendente.selvagem ? melhorDeDuas(rola1) : rola1, // Atacante Selvagem (40-ficha/065)
    rolagem = rola(pendente.crit && !mis),
    rc = mis ? rola(true) : null,
    vs = {},
    tps = {};
  if (rc)
    pendente.misto.forEach(id => {
      vs[id] = rc.total;
      tps[id] = rc.tipo;
    });
  {
    const rk = rc || (pendente.crit ? rolagem : null);
    if (rk && pendente.atq)
      (mis ? pendente.misto : pendente.alvos).forEach(id => {
        if (pendente.atq[id]) Object.assign(pendente.atq[id], { vn: rk.norm, vt: rk.total });
      });
  }
  MAPA.dnPend = {
    alvos: pendente.alvos,
    atq: pendente.atq || null,
    v: rolagem.total,
    vs,
    tps,
    cr: mis ? pendente.misto : !!pendente.crit,
    tipo: rolagem.tipo,
    rotulo: pendente.label || '', // o nome do ataque
    de: pendente.de || meuApelido()
  };
  mostraRolagem({
    label: pendente.label + (pendente.crit && !mis ? ' · crítico!' : ''),
    total: rolagem.total,
    det:
      rolagem.det +
      (rc ? `<br>Crítico em ` + pendente.misto.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') + `: <b>${rc.total}</b> · ${rc.det}` : '') +
      (rolagem.tipo ? ' · ' + esc(textoDoTipoDeDano(rolagem.tipo)) : ''),
    nat: rolagem.nat,
    critDmg: pendente.crit,
    aplica: true
  });
  depoisDoDanoDosLivros(pendente); // Forma do Pavor (40-ficha/208)
}
/* ---- ações do núcleo: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  dado(b) {
    const v = b.dataset.v;
    if (v === '20') rolaD20('d20', 0);
    else rolaLivre(/d/.test(v) ? v : 'd' + v, /d/.test(v) ? v : '1d' + v);
  },
  dano() {
    const pendente = danoEsperando;
    if (!pendente) return;
    if (pendente.espera && esperasDaReacao.has(pendente.espera)) {
      esperasDaReacao.get(pendente.espera).p = pendente;
      avisaNaMesa('⏳ O alvo pode reagir. O dano sai assim que ele responder.');
      desenhaIniciativa();
      return;
    }
    if (pendente.sit && pendente.sit.length && !pendente.sitOk) {
      COMBATE.pend = pendente;
      situacaoAbre(pendente);
      return;
    }
    if (!pendente.kind) COMBATE.pend = null;
    if (pendente.gasta || pendente.off) {
      gastaDanoExtra(pendente.gasta);
      desligaDanoExtra(pendente.off);
      pendente.gasta = pendente.off = null;
    }
    if (pendente.kind === 'heal') {
      mudaFicha(f => {
        ganhaPv(f, calcula(f).pv, pendente.v);
        if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
      });
      danoEsperando = null;
      $('#toast').classList.remove('show');
      return;
    }
    if (pendente.kind === 'conc') {
      rolaConcentracao(pendente.dc);
      return;
    }
    if (pendente.kind === 'sconc') {
      rolaTesteDeConcentracao(pendente); // mod/mesa/240
      return;
    }
    efeitoDanoMuda(pendente);
    if (SESSAO && pendente.alvos && pendente.alvos.length) {
      try {
        rolaDanoNosAlvos(pendente);
      } catch (e) {
        rolaLivre(pendente.label, pendente.expr, pendente.crit);
      }
      return;
    }
    rolaLivre(pendente.label, pendente.expr, pendente.crit);
  },
  fechatoast() {
    clearTimeout(relogioDoAviso);
    $('#toast').classList.remove('show');
  },
  sitliga(b) {
    const q = COMBATE.sit && COMBATE.sit.q[b.dataset.v];
    if (q) {
      q.on = !q.on;
      situacaoDesenha();
    }
  },
  sitesp(botao) {
    const q = COMBATE.sit && COMBATE.sit.q[botao.dataset.v];
    if (q) {
      q.v = botao.dataset.k;
      situacaoDesenha();
    }
  },
  sitefx(botao) {
    const q = COMBATE.sit && COMBATE.sit.q[botao.dataset.v];
    if (!q) return;
    q.efx = q.efx === botao.dataset.k ? '' : botao.dataset.k;
    situacaoDesenha();
  },
  sitman(botao) {
    const S = COMBATE.sit,
      q = S && S.q.manobra,
      k = botao.dataset.k;
    if (!q) return;
    q.mn = q.mn === k ? '' : k;
    situacaoDesenha();
  },
  sitgol(botao) {
    const S = COMBATE.sit,
      o = S && S.p.sit.find(x => x.id === 'furtivo'),
      q = S && S.q.furtivo,
      k = botao.dataset.k;
    if (!q) return;
    if (q.g.includes(k)) q.g = q.g.filter(x => x !== k);
    else q.g = o.gmax === 1 ? [k] : [...q.g, k];
    situacaoDesenha();
  },
  sitvai(botao) {
    const S = COMBATE.sit;
    if (!S) return;
    fechaJanela();
    COMBATE.pend = null;
    if (botao.dataset.v === '0') Object.values(S.q).forEach(q => (q.on = false));
    situacaoAplica(S.p, S.q);
    desenhaIniciativa();
  },
  inspusa() {
    usaInspiracaoNoResultado();
  },
  inspataque() {
    usaInspiracaoNoAtaque();
  },
  siterro(b) {
    const E_ = COMBATE.sitE,
      x = E_ && E_.L.find(y => y.d.id === b.dataset.v);
    if (!x) return;
    COMBATE.sitE = null;
    fechaJanela();
    if (x.d.gastaAtk) gastaDanoExtra([{ res: x.d.gastaAtk }]);
    if (x.d.marca && E_.src) situacaoMarca(E_.src, x.d.id); // 1×/turno, sem recurso (Matador de Inimigos)
    let v = x.d.hit || 0;
    if (x.d.hitD) v += rolaExpressao(x.d.hitD).total;
    E_.refaz(v, x.d.n + ' ' + comSinal(v));
  },
  dxtog(botao) {
    if (botao.dataset.v === 'marca' && SESSAO) {
      const f1 = fichaAberta(),
        al = [...MAPA.alvos];
      if (f1 && !(f1.dmgX || {}).marca)
        mudaFicha(g => {
          g.marcaAlvo = al.length === 1 ? al[0] : null;
        });
      if (al.length === 1) avisaNaMesa('🎯 Marca do Caçador em ' + nomeVisto(MAPA.toks.get(al[0])) + ': o dado extra só entra contra ele.');
    }
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      id = botao.dataset.v,
      extra = danosExtras(ficha, contas).find(d => d.id === id);
    if (extra && extra.liga && !danoExtraLigado(ficha, extra)) {
      const recurso = recursosDaFicha(ficha, contas).find(x => x.id === extra.liga),
        livre = recurso ? recurso.max - (+(ficha.res || {})[extra.liga] || 0) : 0;
      if (livre <= 0) {
        mostraRolagem({ label: extra.n, total: '✕', det: 'Sem usos de ' + (recurso ? recurso.n : 'recurso') + ' sobrando. Eles voltam no descanso.' });
        return;
      }
      mudaFicha(f => {
        f.dmgX = f.dmgX || {};
        f.dmgX[id] = true;
        f.res = f.res || {};
        f.res[extra.liga] = (+f.res[extra.liga] || 0) + 1;
      });
      mostraRolagem({ label: extra.n, total: '✓', det: 'Ligado. Gastou 1 ' + recurso.n + ' (' + (livre - 1) + ' sobrando). Desligue quando o efeito acabar.' });
      if (id === 'furia' && typeof aoEntrarEmFuria === 'function') aoEntrarEmFuria(); // subclasses de bárbaro (40-ficha/190)
      aoLigarDanoDosLivros(id); // 40-ficha/208
      return;
    }
    mudaFicha(f => {
      f.dmgX = f.dmgX || {};
      f.dmgX[id] = extra ? !danoExtraLigado(f, extra) : !f.dmgX[id];
    });
    aoLigarDanoDosLivros(id); // 40-ficha/208
  },
  dxslot(botao) {
    mudaFicha(f => {
      f.dmgX = f.dmgX || {};
      const v = botao.dataset.v;
      f.dmgX.smite = String(f.dmgX.smite) === v ? false : v;
    });
  },
  dxrm(botao) {
    mudaFicha(f => {
      f.dmgCustom = (f.dmgCustom || []).filter(d => d.id !== botao.dataset.v);
      if (f.dmgX) delete f.dmgX[botao.dataset.v];
    });
  },
  dxnovo() {
    abreJanela(
      `<h2>Dano extra personalizado</h2>` +
        `<p class="mute" style="font-size:13px">Para habilidades de homebrew, itens ou magias que somam dano aos ataques com` +
        ` arma.</p><label for="dx-n">Nome</label><input id="dx-n" placeholder="Ex.: Lâmina Flamejante">` +
        `<label for="dx-e">Dano a somar</label><input id="dx-e" placeholder="Ex.: 1d6 ou 2d8+2">` +
        `<label for="dx-s">Vale para</label><select id="dx-s"><option value="">Todas as armas</option>` +
        `<option value="corpo">Só corpo a corpo</option><option value="dist">Só à distância</option></select>` +
        `<label for="dx-q">Observação (opcional)</label><input id="dx-q" placeholder="Ex.: 1×/turno, fogo">` +
        `<div class="row" style="justify-content:flex-end;margin-top:14px;gap:8px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="dxsalva">Adicionar</button></div>`
    );
  },
  rmarma(b) {
    mudaFicha(f => swDevolveModificacoes(f, f.armas.splice(+b.dataset.v, 1)[0]));
  },
  eqset(botao) {
    criacaoAberta[botao.dataset.k] = botao.dataset.v;
    if (botao.dataset.k === 'cat') {
      const e = botao.dataset.v === 'e',
        P = { l: 11, m: 14, p: 16, e: 2 },
        c = +criacaoAberta.cab || 0;
      if (Object.values(P).includes(c) || e !== c < 10) criacaoAberta.cab = P[botao.dataset.v];
      criacaoAberta.tp = e ? 'escudo' : 'armadura';
    }
    redesenhaEditor();
  },
  eqprop(botao) {
    const k = botao.dataset.v,
      L = criacaoAberta.props,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    botao.classList.toggle('on', i < 0);
    botao.setAttribute('aria-pressed', i < 0);
    previaDoItem();
  },
  eqsalva() {
    if (!equipamentoVale()) return;
    const item = criacaoAberta,
      fim = () => {
        criacaoAberta = null;
        fechaJanela();
      };
    if (item.modo === 'hb') {
      salvaEquipamentoDaOficina(item, fim);
      return;
    }
    const f0 = fichaAberta(),
      old = item.modo === 'edit' ? equipamentoIdx(f0) : null;
    if (item.modo === 'edit' && !old) return fim();
    if (item.tp === 'arma') {
      const o = equipamentoMonta(item, old),
        wi = item.i;
      itemNoEditor = null;
      fim();
      mudaFicha(f => {
        if (old) {
          const a = item.quais === 'uma' ? separaUmaArma(f, wi) : f.armas[wi];
          Object.assign(a, o);
          if (!a.sintReq) a.sint = false;
        } else f.armas.push({ ...o, ativa: true, sint: false });
      });
      const ficha = fichaAberta(),
        k = old ? Math.min(wi, ficha.armas.length - 1) : ficha.armas.findLastIndex(arma => arma.nome === o.nome),
        w = ficha.armas[k];
      if (w && usaMunicao(w) && w.mun === undefined) abreJanela(municaoJanelaHTML(ficha, k));
      return;
    }
    const novo = {
        n: String(item.nome || '').trim() || old.n,
        bonus: +item.ca || 0,
        kg: Math.max(0, +item.kg || 0),
        sintReq: !!item.sint,
        fx: equipamentoEfeitoVisual(item, old.fx),
        pw: item.pw,
        obs: item.r || ''
      },
      i = item.i;
    if (old.t === 'armadura') {
      novo.k = item.ab;
      if (novo.n === old.n && ARMADURAS[old.k] && old.n === ARMADURAS[old.k][0] && item.ab !== old.k) {
        novo.n = ARMADURAS[item.ab][0];
        if (novo.kg === (PESO_DA_ARMADURA[old.k] || 0)) novo.kg = PESO_DA_ARMADURA[item.ab] || 0;
      }
    } else novo.base = Math.max(0, +item.eb || 0);
    fim();
    mudaFicha(ficha => {
      const x = ficha.defesa[i];
      Object.assign(x, novo);
      if (!x.sintReq) x.sint = false;
      sincronizaDefesa(ficha);
    });
  },
  novafeat(b) {
    janelaDeEditar('feat', -1, b.dataset.v || '');
  },
  rmfeat(botao) {
    const n = (fichaAberta().feats[+botao.dataset.v] || {}).n;
    mudaFicha(f => {
      f.feRem = f.feRem || [];
      f.feRem.push(...f.feats.splice(+botao.dataset.v, 1));
    });
    caracteristicaAvisaRemove(n);
  },
  feapaga(b) {
    mudaFicha(f => {
      (f.feRem || []).splice(+b.dataset.v, 1);
    });
  },
  feacervo(b) {
    const g = $('#ed-g');
    caracteristicaAcervoJanela(g ? g.value : b.dataset.v || '');
  },
  feusa(b) {
    const x = filtroDoAcervo.L[+b.dataset.v],
      g = filtroDoAcervo.g;
    janelaDeEditar('feat', -1, g, { n: x.n, t: x.t, ...(/^[cs]:/.test(g) ? {} : { nv: '' }), ...(g ? {} : { de: x.o }) });
  },
  resrem() {
    const e = caracteristicaEditada;
    fechaJanela();
    mudaFicha(f => {
      f.rsx = f.rsx || {};
      f.rsx[e.id] = { ...(f.rsx[e.id] || {}), off: e.o.n };
    });
  },
  hbdel() {
    const criacao = CRIACOES[criacaoAberta.id];
    criacao.deleted = true;
    criacao.updatedAt = Date.now();
    gravaCriacoes();
    enviaCriacao(criacao.id);
    registraCriacoes();
    fechaJanela();
    criacaoAberta = null;
    desenhaOficina();
  },
  pfset(b) {
    const { k, v } = b.dataset;
    if (k === 'texto' || k === 'tam') {
      if (v) PERFIL[k] = v;
      else delete PERFIL[k];
    } else {
      PERFIL.tema = { ...(PERFIL.tema || {}) };
      if (v) PERFIL.tema[k] = v;
      else delete PERFIL.tema[k];
    }
    guardaPerfil();
    desenhaConta();
  },
  pftema(b) {
    const t = TEMAS[+b.dataset.v][1],
      f = (PERFIL.tema || {}).fonte;
    PERFIL.tema = { ...t, ...(f ? { fonte: f } : {}) };
    guardaPerfil();
    desenhaConta();
  },
  pftog(b) {
    const k = b.dataset.k,
      l = b.getAttribute('aria-pressed') !== 'true';
    PERFIL.ef = { ...(PERFIL.ef || {}), [k]: l };
    guardaPerfil();
    desenhaConta();
  },
  pfreset() {
    delete PERFIL.tema;
    delete PERFIL.texto;
    delete PERFIL.tam;
    guardaPerfil();
    desenhaConta();
  },
  pffotorm() {
    delete PERFIL.foto;
    PERFIL.semFoto = true;
    guardaPerfil();
    publicaMinhaFoto();
    desenhaConta();
  },
  lgmodo(b) {
    modoDoLogin = b.dataset.v;
    loginTela();
  },
  semconta() {
    try {
      localStorage.setItem('forja.semconta', '1');
    } catch (e) {}
    fecharLogin();
    // saiu do modo visitante: da apresentação, segue para o sistema escolhido (30-telas/015)
    marcaVisitante(false);
    if (view === 'entrada') vaiPara('inicio');
    mostraRolagem({
      label: 'Sem conta',
      total: '✓',
      det: 'Suas fichas ficam salvas neste navegador. Use o botão Entrar no topo quando quiser criar uma conta.'
    });
  },
  entrarconta() {
    authSupabase(false);
  },
  criarconta() {
    authSupabase(true);
  },
  esquecisenha() {
    pedirNovaSenha();
  },
  /* senha nova depois de entrar pelo link do e-mail de recuperação */
  async salvasenhanova() {
    const senha = $('#rs-s1').value;
    const repetida = $('#rs-s2').value;
    const msg = $('#rs-msg');
    if (senha.length < 6) {
      msg.textContent = 'A senha precisa ter pelo menos 6 caracteres.';
      return;
    }
    if (senha !== repetida) {
      msg.textContent = 'As duas senhas não são iguais.';
      return;
    }
    msg.textContent = 'Salvando…';
    try {
      const r = await SUPABASE.auth.updateUser({ password: senha });
      if (r.error) throw r.error;
      fechaJanela();
      mostraRolagem({ label: 'Senha nova', total: '✓', det: 'Pronto. Use a senha nova da próxima vez que entrar.' });
    } catch (e) {
      msg.textContent = /same|different/i.test(e.message || '')
        ? 'A senha nova precisa ser diferente da antiga.'
        : 'Não foi possível salvar. Detalhe: ' + (e.message || e);
    }
  },
  sairconta() {
    sairSupabase();
  },
  biusa() {
    const token = tokenDaFichaAberta(),
      e = token && efeitosDoToken(token).find(x => x.bi);
    if (!e || !ultimaInspiracao) return;
    const rolagem = rolaExpressao('1' + e.bi),
      U = ultimaInspiracao;
    ultimaInspiracao = null;
    tiraEfeito(token.id, [e.id]);
    const O = { label: U.l + ' + Inspiração de Bardo', total: U.t + rolagem.total, det: esc('Era ' + U.t + '; somou ' + rolagem.total + ' (' + e.bi + ').') };
    mostraRolagem({ ...O, mudo: true });
    publicaNaMesa(O);
    window.ofereceODadoDeVolta(token, e); // mod/ficha/245
  },
  defuso(b) {
    mudaFicha(ficha => {
      const defesa = ficha.defesa[+b.dataset.v];
      if (!defesa) return;
      const key = defesa.t === 'armadura' ? 'defArm' : 'defEsc';
      ficha[key] = ficha[key] === defesa.id ? '' : defesa.id;
      sincronizaDefesa(ficha);
    });
  },
  defrm(b) {
    mudaFicha(ficha => {
      const x = ficha.defesa.splice(+b.dataset.v, 1)[0];
      if (x && x.id === ficha.defArm) ficha.defArm = '';
      if (x && x.id === ficha.defEsc) ficha.defEsc = '';
      swDevolveModificacoes(ficha, x);
      sincronizaDefesa(ficha);
    });
  },
  defedit(botao) {
    const f = fichaAberta(),
      x = f.defesa[+botao.dataset.v];
    if (x) abreEditorDeItem(equipamentoDefesa(x, +botao.dataset.v));
  },
  armativa(b) {
    mudaFicha(f => {
      const a = f.armas[+b.dataset.v];
      if (a) a.ativa = a.ativa === false;
    });
  },
  /* − e + da pilha de armas iguais (10-nucleo/052) */
  armaquantas(b) {
    mudaFicha(f => {
      const arma = f.armas[+b.dataset.v];
      if (!arma) return;
      // com armas no chão, tirar uma é dizer que ela se perdeu
      if (+b.dataset.d < 0 && quantasArmas(arma) > 1 && arma.arremessadas) arma.arremessadas = quantasNoChao(arma) - 1;
      arma.q = Math.min(999, Math.max(1, quantasArmas(arma) + +b.dataset.d));
    });
  },
  armedit(b) {
    const f = fichaAberta(),
      i = +b.dataset.v,
      w = f.armas[i];
    if (w) abreEditorDeItem(equipamentoArma(w, 'edit', i));
  },
  eqsint(botao) {
    const ficha = fichaAberta(),
      arr = botao.dataset.t === 'w' ? ficha.armas : ficha.defesa,
      x = arr[+botao.dataset.v];
    if (!x) return;
    if (!x.sint && itensSintonizados(ficha) >= limiteDeSintonia(ficha)) {
      avisaSintoniaCheia(ficha);
      return;
    }
    mudaFicha(f => {
      const y = (botao.dataset.t === 'w' ? f.armas : f.defesa)[+botao.dataset.v];
      y.sint = !y.sint;
    });
  },
  iteq(b) {
    mudaFicha(ficha => {
      const x = ficha.itens[+b.dataset.v];
      const old = calcula(ficha).pv;
      x.eq = !x.eq;
      const nw = calcula(ficha).pv;
      if (nw > old) ficha.pv.atual += nw - old;
    });
  },
  itsint(b) {
    const f = fichaAberta(),
      item = f.itens[+b.dataset.v];
    if (!item.sint && itensSintonizados(f) >= limiteDeSintonia(f)) {
      avisaSintoniaCheia(f);
      return;
    }
    mudaFicha(ficha => {
      const old = calcula(ficha).pv;
      item.sint = !item.sint;
      if (item.sint) item.eq = true;
      const nw = calcula(ficha).pv;
      if (nw > old) ficha.pv.atual += nw - old;
    });
  },
  italq(b) {
    if (window.usaItemEmCombate(+b.dataset.v)) return; // na mesa: mod/ficha/262
    const f = fichaAberta(),
      i = +b.dataset.v,
      item = f.itens[i],
      d = TALENTOS_E_ITENS.I[item.k];
    mudaFicha(f => {
      item.q = (+item.q || 1) - 1;
      if (item.q <= 0) f.itens.splice(i, 1);
    });
    const cd = d.cd ? ` · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[d.cd.split(' ')[0]]]} CD ${d.cd.split(' ')[1]}` : '';
    if (d.dano) {
      const r = rolaExpressao(d.dano);
      mostraRolagem({ label: item.n + cd, total: r.total, det: r.det + (d.cd ? ` · metade: ${Math.floor(r.total / 2)}` : '') });
    } else mostraRolagem({ label: item.n, total: d.cd ? 'CD ' + d.cd.split(' ')[1] : '✦', det: esc(d.r) });
  },
  itusar(b) {
    const f = fichaAberta(),
      i = +b.dataset.v,
      item = f.itens[i],
      d = TALENTOS_E_ITENS.I[item.k];
    if (!d.uso) {
      fechaJanela();
      bebePocao(f, i, b.dataset.t); // poções com efeito (40-ficha/197)
      return;
    }
    const rolagem = rolaExpressao(d.uso);
    mudaFicha(ficha => {
      ganhaPv(ficha, calcula(ficha).pv, rolagem.total);
      if (ficha.pv.atual > 0) ficha.morte = { s: 0, f: 0 };
      item.q = (+item.q || 1) - 1;
      if (item.q <= 0) ficha.itens.splice(i, 1);
    });
    mostraRolagem({ label: item.n, total: '+' + rolagem.total, det: rolagem.det + ' · PV aplicados' });
  },
  itq(botao) {
    mudaFicha(f => {
      const i = +botao.dataset.v,
        x = f.itens[i];
      x.q = Math.max(0, (x.q === undefined || x.q === '' ? 1 : +x.q || 0) + +botao.dataset.d);
      if (x.q === 0 && !(f.armas || []).some(w => w.mun && w.mun === x.mid)) f.itens.splice(i, 1);
    });
  },
  ipslot(b) {
    fechaJanela();
    usaPoder(b.dataset.v, b.dataset.k);
  },
  pwadd() {
    poderesEditados.push({ id: uid(), n: '', ac: 'ac', ef: '', v: '', nv: 0, max: 1, rest: 'longo' });
    redesenhaPoderes();
    const L = document.querySelectorAll('[data-pw$=".n"]');
    if (L.length) L[L.length - 1].focus();
  },
  pwrm(b) {
    poderesEditados.splice(+b.dataset.v, 1);
    redesenhaPoderes();
  },
  itcg(botao) {
    mudaFicha(f => {
      const x = f.itens[+botao.dataset.v];
      x.cg = Math.max(0, Math.min(x.max, (+x.cg || 0) + +botao.dataset.d));
    });
  },
  itrm(b) {
    mudaFicha(f => {
      f.itens.splice(+b.dataset.v, 1);
      if (f.pv.atual > calcula(f).pv) f.pv.atual = calcula(f).pv;
    });
  },
  gnovo() {
    mudaFicha(f => {
      f.grupos = f.grupos || [];
      f.grupos.push({ id: uid(), n: 'Novo grupo', notas: [{ id: uid(), t: '', x: '' }] });
    });
    setTimeout(() => {
      const l = document.querySelectorAll('[data-gn]');
      const i = l[l.length - 1];
      if (i) {
        i.focus();
        i.select();
      }
    }, 50);
  },
  gtoggle(b) {
    const k = b.dataset.v;
    gruposFechados.has(k) ? gruposFechados.delete(k) : gruposFechados.add(k);
    desenhaFicha();
  },
  gdel(botao) {
    const f = fichaAberta(),
      g = f.grupos[+botao.dataset.v];
    if (!g) return;
    if (g.notas.some(n => n.t || n.x) && botao.dataset.ok !== '1') {
      botao.dataset.ok = '1';
      botao.textContent = 'Apagar?';
      botao.style.width = 'auto';
      botao.style.padding = '0 8px';
      setTimeout(() => {
        if (botao.isConnected) {
          botao.dataset.ok = '';
          botao.textContent = '×';
          botao.style.width = '';
          botao.style.padding = '';
        }
      }, 3000);
      return;
    }
    mudaFicha(f => f.grupos.splice(+botao.dataset.v, 1));
  },
  nimgver(b) {
    const nota = fichaAberta().grupos[+b.dataset.g].notas[+b.dataset.i],
      u = nota && nota.im && nota.im[+b.dataset.k];
    if (!u) return;
    abreJanela(
      `<h3>${esc(nota.t || 'Anotação')}</h3>` +
        `<img src="${imagemSegura(u)}" alt=""` +
        ` style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px;background:var(--panel2)">` +
        `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  nimgrm(botao) {
    mudaFicha(f => {
      const n = f.grupos[+botao.dataset.g].notas[+botao.dataset.i];
      if (n && n.im) n.im.splice(+botao.dataset.k, 1);
    });
  },
  nnova(b) {
    mudaFicha(f => f.grupos[+b.dataset.v].notas.push({ id: uid(), t: '', x: '' }));
  },
  ndel(botao) {
    const f = fichaAberta(),
      n = f.grupos[+botao.dataset.g].notas[+botao.dataset.v];
    if ((n.t || n.x) && botao.dataset.ok !== '1') {
      botao.dataset.ok = '1';
      botao.textContent = 'Apagar?';
      botao.style.width = 'auto';
      botao.style.padding = '0 8px';
      setTimeout(() => {
        if (botao.isConnected) {
          botao.dataset.ok = '';
          botao.textContent = '×';
          botao.style.width = '';
          botao.style.padding = '';
        }
      }, 3000);
      return;
    }
    mudaFicha(f => f.grupos[+botao.dataset.g].notas.splice(+botao.dataset.v, 1));
  },
  edesconde() {
    const e = caracteristicaEditada;
    fechaJanela();
    act.ferem({ dataset: { k: e.k, n: edicaoDaCaracteristica(fichaAberta(), e.k).n || e.nome } });
  },
  resrest() {
    const e = caracteristicaEditada;
    fechaJanela();
    mudaFicha(f => {
      if (f.rsx) delete f.rsx[e.id];
    });
  },
  ressalva() {
    const edicao = caracteristicaEditada,
      nome = $('#ed-n').value.trim(),
      usos = leUsos();
    if (!usos) return;
    fechaJanela();
    mudaFicha(ficha => {
      if (edicao.prop) {
        for (const k in ficha.fe || {})
          if (ficha.fe[k].u && ficha.fe[k].u.id === edicao.id) {
            ficha.fe[k].u = { ...usos, id: edicao.id };
            if (nome) ficha.fe[k].n = nome;
          }
        (ficha.feats || []).forEach(caracteristica => {
          if (caracteristica.u && caracteristica.u.id === edicao.id) {
            caracteristica.u = { ...usos, id: edicao.id };
            if (nome) caracteristica.n = nome;
          }
        });
      } else gravaResumoEditado(ficha, edicao.o, nome || edicao.o.n, usos);
    });
  },
  edrestaura() {
    const e = caracteristicaEditada;
    fechaJanela();
    mudaFicha(f => {
      if (e.tipo === 'txt') {
        if (f.txt) delete f.txt[e.k];
        if (f.fe) delete f.fe[e.k];
        const p = e.B && e.B.find(r => tiraAcentos(r.n) === tiraAcentos(e.nome));
        if (p && f.rsx) delete f.rsx[p.id];
      } else delete f.tl[e.i].rx;
    });
  },
  edsalva() {
    const salva = SALVA_EDICAO[caracteristicaEditada.tipo];
    if (salva) salva(caracteristicaEditada);
  },
  async salvanick() {
    const n = $('#ac-nick').value.trim().slice(0, 30),
      msg = $('#ac-mn');
    msg.textContent = 'Salvando…';
    try {
      const r = await SUPABASE.auth.updateUser({ data: { nick: n } });
      if (r.error) throw r.error;
      usuarioLogado = (r.data && r.data.user) || { ...usuarioLogado, user_metadata: { ...(usuarioLogado.user_metadata || {}), nick: n } };
      contaPinta();
      {
        const h = $('#v-conta .ctopo h1');
        if (h) h.textContent = n || 'Sua conta';
      }
      msg.textContent = 'Apelido salvo.';
    } catch (e) {
      msg.textContent = 'Não foi possível salvar. Detalhe: ' + (e.message || e);
    }
  },
  async salvasenha() {
    const valor = $('#ac-s1').value,
      b2 = $('#ac-s2').value,
      msg = $('#ac-msg');
    if (valor.length < 6) {
      msg.textContent = 'A senha precisa ter pelo menos 6 caracteres.';
      return;
    }
    if (valor !== b2) {
      msg.textContent = 'As duas senhas não são iguais.';
      return;
    }
    msg.textContent = 'Trocando…';
    try {
      const r = await SUPABASE.auth.updateUser({ password: valor });
      if (r.error) throw r.error;
      $('#ac-s1').value = '';
      $('#ac-s2').value = '';
      msg.textContent = 'Senha trocada. Use a nova senha da próxima vez que entrar.';
    } catch (e) {
      msg.textContent = /same|different/i.test(e.message || '')
        ? 'A nova senha precisa ser diferente da atual.'
        : 'Não foi possível trocar. Detalhe: ' + (e.message || e);
    }
  },
  compart(b) {
    mudaFicha(f => {
      f.compartilhada = !!b.checked;
      if (f.compartilhada) f.donoNick = apelidoDe(usuarioLogado) || (usuarioLogado && usuarioLogado.email ? usuarioLogado.email.split('@')[0] : '');
    });
  },
  compcopia() {
    const elemento = $('#comp-l');
    try {
      navigator.clipboard.writeText(elemento.value).then(
        () => mostraRolagem({ label: 'Link copiado', total: '✓', det: 'Mande para seus amigos.' }),
        () => {
          elemento.select();
          document.execCommand('copy');
          mostraRolagem({ label: 'Link copiado', total: '✓', det: 'Mande para seus amigos.' });
        }
      );
    } catch (e) {
      elemento.select();
      document.execCommand('copy');
    }
  },
  fhvolta(b) {
    desfazNaFicha(b.dataset.v);
  },
  munlig(b) {
    const f = fichaAberta(),
      i = +b.dataset.v;
    if (f && f.armas[i]) abreJanela(municaoJanelaHTML(f, i));
  },
  munok(b) {
    const i = +b.dataset.v,
      valor = $('#mu-s').value,
      nome = $('#mu-n').value.trim() || 'Munição',
      q = Math.max(0, Math.min(9999, Math.floor(+$('#mu-q').value || 0)));
    fechaJanela();
    mudaFicha(ficha => {
      const arma = ficha.armas[i];
      if (!arma) return;
      if (valor === 'nao') {
        arma.mun = '';
        return;
      }
      let x;
      if (valor === 'novo') {
        x = { k: '', n: nome, q, kg: 0, eq: false, sint: false, max: 0, cg: 0 };
        ficha.itens.push(x);
        x.mid = uid();
        x.unp = 1;
      } else {
        x = ficha.itens[+valor.slice(1)];
        if (!x) return;
        municaoPrepara(x);
      }
      arma.mun = x.mid;
      municaoNaArma(arma, x); // SW5e: lançadores usam o dado da munição (mod/ficha/224)
    });
  },
  munq(botao) {
    mudaFicha(f => {
      const x = (f.itens || []).find(y => y.mid === botao.dataset.v);
      if (x) {
        x.q = Math.max(0, (+x.q || 0) + +botao.dataset.k);
      }
    });
  },
  munrec(botao) {
    let r = 0,
      nome = '';
    mudaFicha(f => {
      const item = (f.itens || []).find(y => y.mid === botao.dataset.v);
      if (item) {
        r = Math.floor((+item.mg || 0) / 2);
        nome = item.n;
        item.q = (+item.q || 0) + r;
        item.mg = 0;
      }
    });
    if (r) mostraRolagem({ label: nome, total: '+' + r, det: 'Metade do que foi disparado, recuperada.' });
  },
  munsem() {
    fechaJanela();
    const g = COMBATE.munGo;
    COMBATE.munGo = null;
    COMBATE.semMun = true;
    try {
      if (g) g();
    } finally {
      COMBATE.semMun = false;
    }
  },
  naoletal(botao) {
    const p = MAPA.dnPend;
    if (!p) return;
    p.nl = p.nl ? 0 : 1;
    botao.setAttribute('aria-pressed', !!p.nl);
    botao.textContent = (p.nl ? '✓ ' : '') + 'Não letal';
    clearTimeout(relogioDoAviso);
    relogioDoAviso = setTimeout(() => $('#toast').classList.remove('show'), 12000);
  },
  // antes de rolar o dano: o próximo dano ignora resistências (aplicaDanoSozinho)
  naoletalantes(botao) {
    COMBATE.nlProx = !COMBATE.nlProx;
    botao.setAttribute('aria-pressed', String(!!COMBATE.nlProx));
    botao.textContent = (COMBATE.nlProx ? '✓ ' : '') + 'Não letal';
  },
  ignresantes(botao) {
    COMBATE.igProx = !COMBATE.igProx;
    botao.setAttribute('aria-pressed', String(!!COMBATE.igProx));
    botao.textContent = (COMBATE.igProx ? '✓ ' : '') + 'Ignorar resistência';
  },
  ignres(botao) {
    const p = MAPA.dnPend;
    if (!p) return;
    p.ig = p.ig ? '' : '*';
    botao.setAttribute('aria-pressed', !!p.ig);
    botao.textContent = (p.ig ? '✓ ' : '') + 'Ignorar resistência';
    clearTimeout(relogioDoAviso);
    relogioDoAviso = setTimeout(() => $('#toast').classList.remove('show'), 12000);
  },
  aplicadano(botao) {
    const pendente = MAPA.dnPend;
    if (!pendente) return;
    pendente.foi = pendente.foi || [];
    const ids = (botao.dataset.v === 'todos' ? pendente.alvos : [botao.dataset.v]).filter(id => !pendente.foi.includes(id)),
      multiplo = +botao.dataset.k || 1;
    pendente.foi.push(...ids);
    if (pendente.alvos.every(id => pendente.foi.includes(id))) pendente.ok = 1;
    setTimeout(desenhaIniciativa, 0);
    ids.forEach(id =>
      danoAplica(
        id,
        Math.floor(((pendente.vs || {})[id] ?? pendente.v) * multiplo),
        comIgnoradosNoTipo((pendente.tps || {})[id] ?? pendente.tipo, pendente.ig),
        pendente.de,
        !!pendente.cura,
        false,
        pendente.cr === true || (Array.isArray(pendente.cr) && pendente.cr.includes(id)),
        pendente.nl ? { ...((pendente.atq || {})[id] || {}), nl: 1 } : (pendente.atq || {})[id] || null
      )
    );
    // Portador da Luz: dano radiante de magia devolve a Cura pelas Mãos (mod/ficha/258)
    if (!pendente.cura)
      window.infusaoDeLuz(
        ids.map(id => ({ id, tipo: (pendente.tps || {})[id] ?? pendente.tipo, valor: Math.floor(((pendente.vs || {})[id] ?? pendente.v) * multiplo) }))
      );
    if (pendente.cura && +pendente.nv >= 1) vinculoVital(ids, pendente, multiplo);
    if (pendente.cura && pendente.cv && !pendente.cvOk) {
      const eu = tokenDaFichaAberta();
      if (eu && ids.some(id => id !== eu.id)) {
        pendente.cvOk = 1;
        danoAplica(eu.id, pendente.cv, '', 'Curandeiro Abençoado', true);
        avisaNaMesa('✨ Curandeiro Abençoado: você recupera ' + pendente.cv + ' PV.');
      }
    }
    botao.disabled = true;
    botao.textContent = '✓ aplicado';
  },
  trtog(botao) {
    mudaFicha(f => {
      f.treinoX = f.treinoX || {};
      const k = botao.dataset.v;
      f.treinoX[k] = !f.treinoX[k];
    });
  },
  trarmadd() {
    const valor = $('#tr-arma').value;
    if (!valor) return;
    mudaFicha(f => {
      f.treinoX = f.treinoX || {};
      f.treinoX.armas = [...new Set([...(f.treinoX.armas || []), valor])];
    });
  },
  trarmrm(botao) {
    mudaFicha(f => {
      f.treinoX = f.treinoX || {};
      f.treinoX.armas = (f.treinoX.armas || []).filter(x => x !== botao.dataset.v);
    });
  },
  tema(botao) {
    mudaFicha(f => {
      f.tema = f.tema || {};
      const k = botao.dataset.k,
        v = botao.dataset.v;
      if (v) f.tema[k] = v;
      else delete f.tema[k];
    });
  },
  iefecha() {
    if (criacaoAberta && criacaoAberta.tipo === 'eq') itemNoEditor = null;
    else refDoEditor = null;
    criacaoAberta = null;
    fechaJanela();
  },
  ietipo(b) {
    criacaoAberta.tp = b.dataset.v;
    redesenhaEditor();
  },
  ierar(b) {
    criacaoAberta.rar = b.dataset.v;
    redesenhaEditor();
  },
  iemag(botao) {
    const v = +botao.dataset.v;
    criacaoAberta[botao.dataset.k] = v;
    if (botao.dataset.k === 'bt') {
      criacaoAberta.bd = v;
      criacaoAberta._sep = false;
    }
    redesenhaEditor();
  },
  iesep() {
    criacaoAberta._sep = true;
    redesenhaEditor('#ie-bt');
  },
  iemais(botao) {
    const i = $('#ie-' + botao.dataset.k),
      v = Math.max(+i.min, Math.min(+i.max, (+i.value || 0) + +botao.dataset.d));
    i.value = v;
    criacaoAberta[botao.dataset.k] = v;
    previaDoItem();
  },
  /* dano contra um tipo de criatura (40-ficha/226) */
  iecadd() {
    const danos = (criacaoAberta.contra = criacaoAberta.contra || []);
    danos.push({ d: '', t: '', q: '' });
    redesenhaEditor('#iec-d' + (danos.length - 1));
  },
  iecrm({ dataset }) {
    criacaoAberta.contra.splice(+dataset.v, 1);
    redesenhaEditor('[data-a=iecadd]');
  },
  iebadd(b) {
    const k = b.dataset.k,
      h = criacaoAberta;
    bonusAbertos.add(k);
    if (k === 'setA') {
      h.setA = h.setA || 'for';
      h.setV = +h.setV || 19;
    } else if (k !== 'dres' && k !== 'dimu') h[k] = +h[k] || 1;
    redesenhaEditor('#ie-' + k);
  },
  iebrm(b) {
    const k = b.dataset.k;
    bonusAbertos.delete(k);
    criacaoAberta[k] = k === 'dres' || k === 'dimu' || k === 'setA' ? '' : 0;
    redesenhaEditor(`[data-a=iebadd][data-k=${k}]`);
  },
  iesalva() {
    const naF = criacaoAberta._f && !CRIACOES[criacaoAberta.id],
      o = efeitoDeItemFecha();
    if (!o) return;
    CRIACOES[o.id] = o;
    gravaCriacoes();
    registraCriacoes();
    if (typeof enviaCriacao === 'function') enviaCriacao(o.id);
    refDoEditor = null;
    criacaoAberta = null;
    fechaJanela();
    if (!naF) {
      if (view === 'oficina') desenhaOficina();
      return;
    }
    const eqT = !!o.sub;
    mudaFicha(ficha => {
      if (eqT) {
        atualizaDefesas(ficha);
        equipamentoDeCriacao(ficha, CRIACOES[o.id]);
        return;
      }
      adicionaItem(ficha, 'hb_' + o.id);
      {
        const item = ficha.itens[ficha.itens.length - 1];
        if (item && o.sint && itensSintonizados(ficha) < limiteDeSintonia(ficha)) {
          item.sint = true;
          item.eq = true;
        } else if (item && !o.sint && (o.pw.length || (TALENTOS_E_ITENS.I['hb_' + o.id] || {}).fx)) item.eq = true;
      }
    });
    mostraRolagem({
      label: esc(o.nome),
      total: '✦',
      det:
        'Item criado e adicionado ao inventário' +
        (o.sub === 'arma' ? ' (arma ativa em Combate)' : o.sub === 'armadura' ? ' (armadura vestida)' : o.sub === 'escudo' ? ' (escudo empunhado)' : '')
    });
  },
  invgedit(b) {
    const f = fichaAberta(),
      g = f.invGrupos.find(x => x.id === b.dataset.v);
    if (g) janelaDoGrupo(f, g);
  },
  invgok(botao) {
    const nome = $('#ig-n').value.trim().slice(0, 40);
    if (!nome) {
      $('#ig-n').focus();
      return;
    }
    const pai = $('#ig-p').value,
      tipos = [...document.querySelectorAll('.igt:checked')].map(x => x.value),
      gid = botao.dataset.g,
      mv = botao.dataset.m;
    fechaJanela();
    mudaFicha(ficha => {
      atualizaGruposDoInventario(ficha);
      let grupo = gid && ficha.invGrupos.find(x => x.id === gid);
      if (grupo) {
        grupo.n = nome;
        grupo.pai = gruposDentro(ficha, grupo.id).has(pai) ? grupo.pai : pai;
        grupo.tipos = tipos;
      } else {
        grupo = { id: uid(), n: nome, pai, tipos };
        ficha.invGrupos.push(grupo);
      }
      if (mv) {
        const [k, ix] = mv.split(':'),
          arr = k === 'w' ? ficha.armas : k === 'd' ? ficha.defesa : ficha.itens,
          o = arr[+ix];
        if (o) o.grupo = grupo.id;
      }
    });
  },
  invgrm(b) {
    const id = b.dataset.v;
    mudaFicha(f => {
      const g = f.invGrupos.find(x => x.id === id);
      if (!g) return;
      f.invGrupos.forEach(x => {
        if (x.pai === id) x.pai = g.pai || '';
      });
      f.invGrupos = f.invGrupos.filter(x => x.id !== id);
      [...f.itens, ...f.armas, ...f.defesa].forEach(x => {
        if (x.grupo === id) delete x.grupo;
      });
    });
  }
});
