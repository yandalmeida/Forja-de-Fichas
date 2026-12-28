function fazAcaoDeMovimento(token, acao) {
  pedeAcao(
    acao === 'esq' ? 'ac' : caRapida(token, acao),
    g => {
      gastaAcao(g, token);
      const p = acao === 'dash' ? { dx: (+economiaDe(token).dx || 0) + 1 } : { [acao]: 1 };
      gravaEconomia(token, p);
      if (acao === 'des') reacoesAoDesengajar(token);
      desenhaIniciativa();
      const N = {
        dash: [
          '🏃',
          (mesaEhCyberpunk(SESSAO) ? 'Correndo' : 'Disparada') + ': seu movimento aumentou para ' + textoEmMetros(limiteDeMovimento(token)) + ' neste turno.'
        ],
        esq: ['🛡', 'Esquivando até o começo do próximo turno: ataques contra você têm desvantagem e suas ' + 'salvaguardas de Destreza têm vantagem.'],
        des: ['💨', 'Desengajado: seu movimento não provoca ataques de oportunidade neste turno.']
      }[acao];
      mostraRolagem({ label: infoDoToken(token).nome, total: N[0], det: N[1] });
      publicaNaMesa({ label: infoDoToken(token).nome + ' · ' + { dash: 'Disparada', esq: 'Esquivar', des: 'Desengajar' }[acao], total: N[0], det: '' });
    },
    { src: token }
  );
}
function preparadaNaMesa(token, v) {
  const p = preparadaVale(token);
  if (!p) return;
  if (v === 'prepx') {
    gravaEconomia(token, { prep: undefined });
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
    MAPA.oa = [...MAPA.oa, { id: 'pr' + uid(), e: token.id, a, ts: Date.now(), vi: 1, mot: { n: 'Ação preparada', prep: 1 } }];
    act.oaatk({ dataset: { v: MAPA.oa[MAPA.oa.length - 1].id, k: '0' } });
  } else soltaPreparada(token, a);
}
function agarraNaMesa(token) {
  const inimigos = inimigosPerto(token);
  if (!inimigos.length) {
    avisaNaMesa('Chegue ao lado de um inimigo para ajudar um aliado a atacá-lo.');
    return;
  }
  if (inimigos.length === 1) {
    usaAjuda(token, inimigos[0]);
    return;
  }
  COMBATE.ct = { t: token.id };
  abreJanela(
    `<h3>🤝 Ajudar contra quem?</h3><div class="cfgl">` +
      inimigos.map(x => `<button class="cfgi" data-a="ctajuda" data-v="${esc(x.id)}"><b>${esc(nomeVisto(x))}</b></button>`).join('') +
      `</div><div class="row" style="justify-content:flex-end;margin-top:10px">` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
function cpRecarregaNaMesa(token) {
  const arma = cpRecargaArma(token);
  if (!arma) return;
  pedeAcao(
    'ac',
    g => {
      gastaAcao(g, token);
      const f = token.membro === usuarioLogado.id ? minhaFicha() : null;
      const w = f && ehCpr(f) ? f.cp.armas.find(x => x.n === arma.n && +x.cap === +arma.cap && (+x.mun || 0) < +x.cap) : null;
      if (w) {
        w.mun = +w.cap;
        salvaFicha(f);
        const m = membrosDaMesa.find(y => y.user_id === usuarioLogado.id);
        if (m) m.ficha = clone(f);
        if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
      }
      avisaNaMesa('🎒 ' + infoDoToken(token).nome + ' recarregou ' + (arma.n || 'a arma') + (w ? ' (' + w.mun + '/' + w.cap + ')' : '') + '.');
      desenhaIniciativa();
    },
    { src: token }
  );
}
function cpEstabiliza(token) {
  const ficha = minhaFicha();
  if (!ficha || !ehCpr(ficha)) return;
  const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(x => x && x.id !== token.id),
    alvo = al || token;
  if (al && quadradosEntre(token, al) > 1) {
    avisaNaMesa('Para estabilizar, chegue a 2 m de ' + infoDoToken(al).nome + '.');
    return;
  }
  const pv = infoDoToken(alvo).pv || [],
    hp = +pv[0],
    maximo = +pv[1];
  if (!maximo || hp >= maximo) {
    avisaNaMesa(infoDoToken(alvo).nome + ' não está ferido.');
    return;
  }
  pedeAcao(
    'ac',
    g => {
      gastaAcao(g, token);
      const contas = cpCalcula(ficha),
        ks = ['primeiros_socorros', 'medicamentos'].map(k => [k, +ficha.cp.per[k] || 0]).sort((a, b) => b[1] - a[1])[0],
        pericia = cpPericiaDe(ks[0]),
        dv = hp < 1 ? 15 : hp <= Math.ceil(maximo / 2) ? 13 : 10,
        rolagem = cpRolaDado(contas.at.tec + ks[1] + contas.mod),
        ok = rolagem.total > dv;
      const det =
        cpConta(rolagem, [['TEC', contas.at.tec], [pericia ? pericia[1] : ks[0], ks[1]], ...(contas.mod ? [['ferimento', contas.mod]] : [])]) +
        `<div class="cpres${ok ? ' hit' : ''}"><span>DV ${dv} (` +
        (hp < 1 ? 'mortalmente' : hp <= Math.ceil(maximo / 2) ? 'gravemente' : 'levemente') +
        ` ferido)</span><b>${ok ? 'estabilizou' : 'não conseguiu'}</b></div>` +
        (ok ? `<small class="cpnota cpnl">${hp < 1 ? 'Volta a 1 PV e sai do estado mortal. ' : ''}Agora cura TCO por dia de descanso.</small>` : '');
      if (ok && hp < 1) danoAplica(alvo.id, 1 - hp, '', ficha.nome, true);
      publicaNaMesa({ label: 'Estabilizar · ' + infoDoToken(alvo).nome, total: rolagem.total, det, nat: rolagem.implode ? 1 : undefined });
      mostraRolagem({ label: 'Estabilizar ' + infoDoToken(alvo).nome, total: rolagem.total, det, mudo: true, fica: true });
      desenhaIniciativa();
    },
    { src: token }
  );
}
/* a zona (nuvem, muralha...) mudou de lugar: quem ficou dentro sofre o efeito de entrar */
async function moveZona(A) {
  const objeto = OBJETOS_DA_MESA.m.get(A.zmov);
  MAPA.aoe = null;
  desenhaAreaCaixa();
  desenhaMapaObjetos();
  devolveArea(A);
  if (!objeto) return;
  const geometria = geometriaDaArea(objeto.dados),
    N = { ...objeto, dados: { ...objeto.dados, a: { x: Math.round(A.a.x), y: Math.round(A.a.y) }, b: { x: Math.round(A.b.x), y: Math.round(A.b.y) } } };
  await gravaObjeto(N);
  const G1 = geometriaDaArea(N.dados);
  // zona que se move de propósito (Esfera Flamejante: z.mov): quem ela alcança sofre o efeito, mesmo que a zona não fira quem entra
  const gatilho = N.dados.z && N.dados.z.mov ? 'mov' : 'ent';
  if (iniciativaLigada()) for (const t of [...MAPA.toks.values()]) if (!zonaAlcanca(geometria, t) && zonaAlcanca(G1, t)) await zonaGatilho(N, gatilho, t);
}
/* a área fica no mapa: poucos segundos se for instantânea, ou como zona se durar */
function criaZonaDaMagia(area, alvos) {
  const id = 'ar' + uid();
  gravaObjeto({
    id,
    tipo: 'area',
    dono: usuarioLogado.id,
    dados: {
      f: area.f,
      ...(area.W ? { w: Math.round(area.W) } : {}),
      a: { x: Math.round(area.a.x), y: Math.round(area.a.y) },
      b: { x: Math.round(area.b.x), y: Math.round(area.b.y) },
      cor: '#f97316',
      n: String(area.nome || '').slice(0, 60),
      ...(area.z ? { z: { ...area.z, L: Math.round(area.L), m: area.m, ...(area.alt ? { alt: area.alt } : {}) } } : {})
    }
  });
  if (area.z && area.z.cast && iniciativaLigada()) {
    const o = OBJETOS_DA_MESA.m.get(id);
    alvos.forEach(t => zonaGatilho(o, 'ent', t));
  }
  if (area.inst)
    setTimeout(() => {
      if (OBJETOS_DA_MESA.m.has(id)) apagaObjetos(id);
    }, 3500);
}
async function pedeSalvaguardaDaArea(area, alvos) {
  const ok = await pedeSalvaguarda({
    mg: area.mg,
    at: area.sv,
    cd: area.cd,
    nome: area.nome,
    dano: area.dano || null,
    cond: area.cond || null,
    ef: area.ef || null,
    efOk: area.efOk,
    src: area.src || area.tok || null,
    org: areaTemOrigem(area),
    ...(area.naSalvaguarda ? area.naSalvaguarda(alvos.map(t => t.id)) : {}), // maestrias do SW5e (mod/ficha/224)
    semFx: true
  });
  if (ok)
    mostraRolagem({
      label: area.nome,
      total: '🛡 ' + alvos.length,
      det:
        'Salvaguarda de ' +
        NOME_DO_ATRIBUTO[area.sv] +
        ' CD ' +
        area.cd +
        ' pedida a: ' +
        alvos.map(t => esc(nomeVisto(t))).join(', ') +
        '. O dano rola no painel do mapa.'
    });
}
/* ataque de oportunidade (ou preparado): pela ficha de outro jogador, pela sua ou pelo monstro */
function atacaComAReacao(token, oportunidade, indice) {
  const info = infoDoToken(token);
  if (info.f && token.membro !== usuarioLogado.id) {
    const f = info.f,
      c = fichaDoMembro(token.membro).c || calcula(f),
      arma = f.armas[indice];
    if (arma) {
      const ataque = contaDoAtaque(f, arma, c);
      rolaD20('Ataque · ' + arma.nome + ' (' + info.nome + ') · ⚡ reação', ataque.hit, {
        cbOk: true,
        ecoOk: true,
        ataque: true,
        alc: alcanceDoGolpe(f, arma),
        tipo: arma.tipo || '',
        crit: ataque.crit,
        src: token.id,
        ...swExtrasDoAtaque(f, arma, ataque, c),
        after: { label: 'Dano · ' + arma.nome, expr: ataque.rola }
      });
    }
  } else if (info.f) {
    const ficha = minhaFicha();
    if (ficha) {
      if (view === 'sessao') idDaFichaAberta = ficha.id;
      if (oportunidade.mot && oportunidade.mot.res) {
        ficha.res = ficha.res || {};
        ficha.res[oportunidade.mot.res] = (+ficha.res[oportunidade.mot.res] || 0) + 1;
        salvaFicha(ficha);
      }
      act.atk({ dataset: { v: String(indice) } });
      if (oportunidade.mot && oportunidade.mot.dado)
        [COMBATE.pend, danoEsperando].forEach(p => {
          if (p && !p.kind && p.expr && !p.rev) {
            p.rev = 1;
            p.partes = [...(p.partes || partesDoDano(p.expr, p.tipo)), [oportunidade.mot.dado, p.tipo || '']];
            p.label += ' + ' + oportunidade.mot.n;
            p.sit = (p.sit || []).filter(z => z.id !== 'manobra');
          }
        });
    }
  } else {
    monstrosMostrados['tk_' + token.id] = { ...monstroVazio(), ...info.mon, id: 'tk_' + token.id, nome: info.nome };
    act.monatk_({ dataset: { id: 'tk_' + token.id, g: 'ac', i: String(indice) } });
  }
}
/* ---- ações da mesa: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
/* gasta a ação (ou a ação bônus) do token e faz */
function gastaEFaz(token, tipo, faz) {
  const gasta = gasto => {
    gastaAcao(gasto, token);
    faz();
    desenhaIniciativa();
  };
  pedeAcao(tipo, gasta, { src: token });
}
const semCaido = condicoes => (condicoes || []).filter(k => k !== 'caido');
/* desfaz o movimento deste turno */
function voltaAoComecoDoTurno(token) {
  const economia = economiaDe(token);
  if (economia.x0 == null) return;
  token.x = economia.x0;
  token.y = economia.y0;
  gravaEconomia(token, { mv: +economia.mb || 0, ...(economia.mb ? {} : { x0: undefined, y0: undefined }) });
  gravaMovimento(token);
  desenhaIniciativa();
}
/* levantar custa metade do deslocamento */
function levantaDoChao(token) {
  const usado = +economiaDe(token).mv || 0;
  const deslocamento = deslocamentoDe(token);
  const custo = deslocamento.v / 2;
  if (!deslocamento.v || limiteDeMovimento(token) - usado < custo - 0.05) {
    avisaNaMesa('Sem movimento suficiente para levantar (precisa de ' + textoEmMetros(custo) + ').');
    return;
  }
  const efeitos = efeitosDoToken(token)
    .map(x => ({ ...x, cond: semCaido(x.cond) }))
    .filter(efeitoVivo);
  salvaDadosDoToken(token, { cond: semCaido((token.dados || {}).cond), efs: efeitos.length ? efeitos : undefined });
  gravaEconomia(token, { mv: usado + custo });
  desenhaIniciativa();
  quedaReageSw([token.id], true); // 223
}
/* botões do painel de turno (ecoac): o que cada um faz; os que não estão aqui são de movimento */
const ACOES_DO_TURNO = {
  volta: voltaAoComecoDoTurno,
  lev: levantaDoChao,
  prep: token => abreJanela(preparadaHTML(token)),
  aga: token => abreJanela(disputaHTML(token)),
  sol: token => gastaEFaz(token, 'ac', () => disputaEscapa(token)),
  esc: token => gastaEFaz(token, caRapida(token, 'esc'), () => esconde(token)),
  aju: agarraNaMesa,
  solta: preparadaNaMesa,
  prepx: preparadaNaMesa
};
/* no Cyberpunk, levantar gasta a ação */
const ACOES_DO_TURNO_CP = {
  estab: token => cpEstabiliza(token),
  rec: token => cpRecarregaNaMesa(token),
  lev: token => gastaEFaz(token, 'ac', () => salvaDadosDoToken(token, { cond: semCaido((token.dados || {}).cond) }))
};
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
  sfxtoca(botao) {
    const chave = botao.dataset.v,
      som = somTodos().find(y => y.k === chave);
    if (!som || !SESSAO.souMestre) return;
    if (SONS_PRONTOS[chave] && SONS_PRONTOS[chave][1] === 'Contínuos') {
      if (SONS.so || (SONS.prev || []).includes(chave)) {
        const P = SONS.prev || [];
        SONS.prev = P.includes(chave) ? P.filter(y => y !== chave) : [...P, chave];
        tocaContinuos();
        desenhaSons();
        return;
      }
      const o = objetoDeAmbiente('som'),
        L = somMesa(),
        n = L.includes(chave) ? L.filter(y => y !== chave) : [...L, chave];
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
    somSoa(chave, som.v);
    botao.parentNode.classList.add('toca');
    setTimeout(() => botao.parentNode.classList.remove('toca'), 400);
    if (SONS.so) return;
    if (!MAPA.rt) {
      avisaNaMesa('Sem conexão ao vivo agora: só você ouviu.');
      return;
    }
    mandaParaMesa('sfx', { k: chave, v: som.v });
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
    const novo = somNovo,
      c = contextoDeAudio();
    if (!novo.b || !c) return;
    paraSons();
    await c.resume();
    const n = c.createBufferSource(),
      g = c.createGain();
    n.buffer = novo.b;
    g.gain.value = novo.vol / 100;
    n.connect(g);
    g.connect(SONS.g);
    SONS.ativos.add(n);
    n.onended = () => SONS.ativos.delete(n);
    n.start(0, novo.ini, novo.dur);
  },
  async sfxsalva(botao) {
    leFormularioDeSom();
    const novo = somNovo,
      erro = t => {
        novo.err = t;
        abreJanela(somNovoHTML());
      };
    if (!novo.nome) {
      erro('Dê um nome ao som.');
      return;
    }
    if (!novo.id && !novo.b && !/^https:\/\/\S+$/i.test(novo.url || '')) {
      erro('Escolha um arquivo ou cole um link que comece com https.');
      return;
    }
    if (!novo.id && !novo.b && idDoYoutube(novo.url)) {
      erro('Link do YouTube funciona em Ambiente, na aba Música. Aqui precisa ser um arquivo de áudio.');
      return;
    }
    botao.disabled = true;
    let resposta;
    try {
      if (novo.id) resposta = await SUPABASE.from('sons').update({ nome: novo.nome, grupo: novo.grupo, vol: novo.vol }).eq('id', novo.id);
      else {
        const d = novo.b
          ? somInteiro()
            ? 'data:' + novo.mime + ';base64,' + paraBase64(novo.ab)
            : 'data:audio/wav;base64,' + paraBase64(somWav(novo.b, novo.ini, novo.dur))
          : novo.url.slice(0, 500);
        resposta = await SUPABASE.from('sons').insert({ user_id: usuarioLogado.id, nome: novo.nome, grupo: novo.grupo, vol: novo.vol, dados: d });
      }
    } catch (e) {
      resposta = { error: e };
    }
    if (resposta && resposta.error) {
      erro(
        /limite de 30/.test(resposta.error.message || '')
          ? 'Você já tem 30 sons. Apague um para guardar outro.'
          : 'Não foi possível guardar: ' + (resposta.error.message || 'sem conexão') + '.'
      );
      return;
    }
    somNovo = null;
    fechaJanela();
    if (!novo.id) {
      SONS.g0 = novo.grupo && !GRUPOS_DE_SOM.includes(novo.grupo) ? novo.grupo : 'Meus sons';
      SONS.q = '';
      const q = $('#sfx-q');
      if (q) q.value = '';
    }
    await puxaSons();
  },
  async sfxapaga(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para apagar';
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
  almcat(botao) {
    ALMANAQUE.cat = botao.dataset.v;
    ALMANAQUE.q = '';
    ALMANAQUE.ab.clear();
    document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    desenhaAlmanaque();
    const r = botao.closest('.alm');
    if (r && !r.closest('.modal')) r.scrollIntoView({ block: 'nearest' });
  },
  almver(b) {
    const e = leAlmanaque().find(x => x.n === b.dataset.v),
      elemento = b.closest('.alm');
    if (!e || !elemento) return;
    ALMANAQUE.ab.add(e.i);
    if (ALMANAQUE.q || (ALMANAQUE.cat && ALMANAQUE.cat !== e.g)) {
      ALMANAQUE.q = '';
      ALMANAQUE.cat = e.g;
      document.querySelectorAll('.almq').forEach(i => (i.value = ''));
    }
    desenhaAlmanaque();
    const d = elemento.querySelector(`[data-almi="${e.i}"]`);
    if (d) {
      d.scrollIntoView({ block: 'center' });
      d.querySelector('summary').focus({ preventScroll: true });
    }
  },
  /* Abjurar Inimigos (paladino 2024, 9º): Canalizar Divindade; até CAR alvos a 18 m fazem SAB ou ficam amedrontados 1 minuto */
  corceltipo(botao) {
    fechaJanela();
    const f = (SESSAO && minhaFicha()) || fichaAberta();
    if (f) corcelCria(f, +botao.dataset.l || 2, botao.dataset.v);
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
  ardil(botao) {
    fechaJanela();
    const token = MAPA.toks.get(botao.dataset.id),
      f = minhaFicha();
    if (!token || !f) return;
    const c = calcula(f),
      cd = 8 + c.m.des + c.pb,
      escolha = botao.dataset.v;
    if (escolha === 'rec') {
      gravaEconomia(token, { des: 1 });
      reacoesAoDesengajar(token);
      avisaNaMesa('Golpe Ardiloso (Recuar): mova até metade do deslocamento sem provocar ataques de ' + 'oportunidade. Tire 1d6 do Ataque Furtivo.');
      desenhaIniciativa();
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== token.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o alvo do Ataque Furtivo.');
      return;
    }
    if (escolha === 'der' && (+al[0].tam || 1) > 2) {
      avisaNaMesa('Derrubar só funciona em criaturas Grandes ou menores.');
      return;
    }
    pedeSalvaguarda({
      alvos: [al[0].id],
      at: escolha === 'ven' ? 'con' : 'des',
      cd,
      nome: 'Golpe Ardiloso',
      cond: [escolha === 'ven' ? 'envenenado' : 'caido'],
      ...(escolha === 'ven' ? { ef: { src: token.id, ...(duracaoDoEfeito('1 minuto') || {}), rep: { at: 'con', cd, q: 'fim' } } } : {}),
      src: token.id
    });
    avisaNaMesa('Golpe Ardiloso: tire 1d6 do Ataque Furtivo.');
  },
  rpusa(b) {
    usaReacaoPedida(+b.dataset.v, b.dataset.k);
  },
  prepok() {
    const preparo = COMBATE.prep,
      token = preparo && MAPA.toks.get(preparo.t);
    if (!token || !podeMexerNoToken(token)) return;
    const valor = $('#pp-g').value,
      r = $('#pp-r').value,
      texto = $('#pp-t').value.trim().slice(0, 80),
      x = $('#pp-x').value.trim().slice(0, 80);
    if (r === 'x' && !x) {
      $('#pp-x').focus();
      return;
    }
    const p = {
      g: valor,
      r: r === 'x' ? { t: 'txt', n: x } : { ...preparo.O[+r][1] },
      ...(valor === 'perto' ? { m: +$('#pp-m').value } : {}),
      ...(valor !== 'mao' && $('#pp-a').value ? { alv: $('#pp-a').value } : {}),
      ...(valor === 'mao' && texto ? { tx: texto } : {})
    };
    fechaJanela();
    fazPreparada(token, p);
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
    desenhaIniciativa();
  },
  // o mestre segue por um jogador que está esperando uma reação (mod/mesa/090)
  rppula(b) {
    const espera = REACOES_PEDIDAS.alheias.get(b.dataset.v);
    if (espera) mandaReacao({ k: 'pula', id: b.dataset.v }, espera.de);
    REACOES_PEDIDAS.alheias.delete(b.dataset.v);
    desenhaIniciativa();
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
      token = MAPA.toks.get(COMBATE.confSrc);
    marcaAlvos([]);
    fechaJanela();
    if (token && g) confirmaAtaque(null, token, g);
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
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    if (SESSAO && mesaEhCyberpunk(SESSAO)) {
      MAPA.sel = token.id;
      abreJanela(cpJanelaDeAtaqueHTML());
      return;
    }
    janelaDoAtaqueRapido(token);
  },
  aqrola(b) {
    const token = MAPA.toks.get(b.dataset.v),
      dano = $('#aq-d').value.trim();
    if (!token) return;
    if (dano) {
      try {
        leExpressao(dano);
      } catch (e) {
        $('#aq-d').style.borderColor = 'var(--acc)';
        return;
      }
    }
    const ataque = { b: +$('#aq-b').value || 0, d: dano, tp: $('#aq-t').value, al: $('#aq-a').value };
    fechaJanela();
    if (!iguaisEmJson((token.dados || {}).aqr, ataque)) salvaDadosDoToken(token, { aqr: ataque });
    const alc = ataque.al === 'dist' ? { t: 'dist', r: null } : { t: 'cac', n: ataque.al === 'cac3' ? 3 : 1.5 },
      go = () => {
        if (!podeAgir(go) || !confirmaAtaque(alc, token, go)) return;
        MAPA.atkTok = token.id;
        try {
          rolaD20(infoDoToken(token).nome + ' · Ataque', ataque.b, {
            ataque: true,
            cbOk: true,
            alc,
            tipo: ataque.tp,
            src: token.id,
            after: dano ? { label: 'Dano · ' + infoDoToken(token).nome, expr: dano } : null
          });
        } finally {
          MAPA.atkTok = null;
        }
      };
    go();
  },
  tpset(botao) {
    const o = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    if (!o) return;
    gravaObjeto({ ...o, dados: { ...o.dados, [botao.dataset.k]: botao.checked } }).then(desenhaCaixaDePassagens);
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
  async sescriar(botao) {
    const n = $('#ses-n').value.trim().slice(0, 60);
    if (!n) {
      $('#ses-n').focus();
      return;
    }
    const fi = $('#ses-f2').value;
    COMBATE.rgN = { n, fi };
    if (modoDoSite() === 'cpr') return act.rgcria(botao || {});
    abreJanela(
      `<h3>Regras de ${esc(n)}</h3>` +
        `<p class="mute" style="font-size:14px;margin:0 0 10px">Os jogadores veem estas regras na mesa, e quem criar personagem` +
        ` por ela já começa com elas.</p>` +
        regraForm(modoDoSite() === 'sw5e' ? { ...REGRAS_PADRAO, sis: 'sw5e' } : REGRAS_PADRAO, modoDoSite()) +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="rgcria">Criar mesa</button></div>`
    );
  },
  async sesentrar() {
    const id = $('#ses-c').value.trim().toUpperCase();
    if (!id) {
      $('#ses-c').focus();
      return;
    }
    const valor = $('#ses-f').value;
    const j = await SUPABASE.rpc('entrar_sessao', { p_sessao: id, p_nick: meuApelido(), p_ficha: valor });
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
    if (valor && fichas[valor] && mundoDe(fichas[valor]) !== mundoDaMesa(SESSAO)) {
      await SUPABASE.from('sessao_membros').update({ ficha_id: null }).eq('sessao', id).eq('user_id', usuarioLogado.id);
      await puxaMembros();
      const sistema = SISTEMAS[mundoDaMesa(SESSAO)].nome;
      avisaNaMesa(`Esta mesa é de ${sistema}: o seu personagem é de outro sistema e não entrou. Escolha um personagem de ${sistema} no alto da mesa.`);
    }
    location.hash = 'sessao';
    desenhaMesa();
  },
  tkarte(b) {
    const token = MAPA.toks.get(b.dataset.v);
    if (!token) return;
    const m = (token.dados || {}).mon;
    COMBATE.tka = token.id;
    abreJanela(
      `<h3>Arte pronta</h3>` +
        (m
          ? `<button class="btn" data-a="tkartem" style="width:100%;gap:12px;margin-bottom:10px">` +
            `<img src="${arteDoMonstro(m, 112) || ''}" alt=""` +
            ` style="width:48px;height:48px;border-radius:50%"> Usar a arte de ${esc(m.nome || 'monstro')}</button>`
          : '') +
        tkGenHTML()
          .replace('<details id="tk-gen"', '<details id="tk-gen" open')
          .replace(/data-a="tkgcria"/g, 'data-a="tkarteg"')
          .replace(/<button class="tkgs"[^>]*>⭐<\/button>/g, '')
          .replace(/<p class="mute"[^>]*>Usa a quantidade.*?<\/p>/, '') +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  async sespriv(botao) {
    if (!SESSAO) return;
    const membro = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (!membro) return;
    const privada = !membro.privada;
    botao.disabled = true;
    const resposta = await SUPABASE.from('sessao_membros').update({ privada: privada }).eq('sessao', SESSAO.id).eq('user_id', usuarioLogado.id);
    if (resposta && resposta.error) {
      botao.disabled = false;
      avisaNaMesa('Não foi possível mudar: ' + resposta.error.message);
      return;
    }
    membro.privada = privada;
    publicaAuras();
    mandaParaMesa('mb', {});
    desenhaMesa(true);
    mostraRolagem({
      label: 'Sua ficha',
      total: privada ? '🔒' : '✓',
      det: privada ? 'Agora só você e o mestre veem a sua ficha nesta mesa. Nome e foto continuam aparecendo.' : 'A mesa toda pode ver a sua ficha de novo.'
    });
  },
  rgedita() {
    if (!SESSAO || !SESSAO.souMestre) return;
    abreJanela(
      `<h3>Regras da mesa</h3>` +
        regraForm(regrasDaMesa() || REGRAS_PADRAO, mundoDaMesa(SESSAO)) +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="rgsalva">Salvar</button></div>`
    );
  },
  async rgnivel(botao) {
    const r = regrasDaMesa();
    if (!r) return;
    const n = Math.min(20, (+(SESSAO.tema.nvl || 0) || +r.nv) + 1);
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo: nível ' + n;
      return;
    }
    botao.disabled = true;
    if (await gravaRegras({ nvl: n })) publicaNaMesa({ label: '⭐ Nível liberado', total: String(n), det: 'A mesa pode subir para o nível ' + n + '.' });
  },
  rgxp(botao) {
    if (!SESSAO || !SESSAO.souMestre) return;
    const jogadores = membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre),
      v = botao && botao.dataset.v ? +botao.dataset.v : '';
    abreJanela(
      `<h3>Dar XP</h3>` +
        (jogadores.length
          ? `<div><label for="rgx-v">Quantidade de XP</label>` +
            `<input id="rgx-v" type="number" inputmode="numeric" value="${v}" placeholder="Ex.: 450"></div>` +
            `<label style="margin-top:12px">Quem recebe</label>` +
            jogadores
              .map(
                m =>
                  `<label class="row" style="gap:8px;margin:4px 0;cursor:pointer;color:var(--ink)">` +
                  `<input type="checkbox" data-rgx="${esc(m.user_id)}" checked style="width:20px;min-height:20px;flex:none"> <span>` +
                  esc((m.ficha && m.ficha.nome) || (m.card && m.card.nome) || m.nick || 'Jogador') +
                  ` <span class="mute">${comMilhar(xpDe(m.user_id))} XP</span></span></label>`
              )
              .join('') +
            `<label class="row" style="gap:8px;margin-top:10px;cursor:pointer">` +
            `<input type="checkbox" id="rgx-d" checked` +
            ` style="width:20px;min-height:20px;flex:none"> Dividir o total entre eles</label>` +
            `<p class="mute" style="font-size:13px;margin:6px 0 0">Um número negativo tira XP.</p>`
          : '<p>Ainda não há jogadores na mesa.</p>') +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        (jogadores.length ? '<button class="btn pri" data-a="rgxpok">Dar XP</button>' : '') +
        `</div>`
    );
  },
  rgficha() {
    const regras = regrasDaMesa();
    if (!regras) return;
    rascunho = mundoDaMesa(SESSAO) === 'sw5e' ? swNovoRascunho() : novoRascunho(); // mesa de SW5e cria ficha de SW5e
    if (regras.sis !== 'livre' && !ehSw(rascunho)) {
      rascunho.sis = regras.sis;
      if (!antecedentesDaEdicao(rascunho)[rascunho.bg]) rascunho.bg = 'soldado';
    }
    rascunho.nivel = Math.max(1, nivelLiberado(usuarioLogado.id) || +regras.nv || 1);
    if (regras.atr !== 'livre') rascunho.metodo = regras.atr;
    rascunho.mesa = SESSAO.id;
    vaiPara('nova');
  },
  async sessair() {
    if (!SESSAO) return;
    const nome = SESSAO.nome;
    mesaFechaLocal();
    minhasMesas = null;
    relogioDaLista = 0;
    mesaVaiLista();
    mostraRolagem({ label: 'Sessão', total: '↩', det: 'Você saiu de ' + esc(nome) + '. Ela continua na lista para você voltar quando quiser.' });
  },
  async sesvolta(botao) {
    const id = botao.dataset.v;
    if (SESSAO && SESSAO.id === id) {
      location.hash = 'sessao';
      return;
    }
    botao.disabled = true;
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
  async sesdeixar(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para deixar';
      return;
    }
    const id = botao.dataset.v;
    if (SESSAO && SESSAO.id === id) mesaFechaLocal();
    await SUPABASE.from('sessao_membros').delete().eq('sessao', id).eq('user_id', usuarioLogado.id);
    minhasMesas = (minhasMesas || []).filter(x => x.id !== id);
    desenhaMesa();
  },
  async sesfim(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para encerrar';
      return;
    }
    if (!SESSAO) return;
    await SUPABASE.from('sessoes').delete().eq('id', SESSAO.id);
    mesaFechaLocal();
    minhasMesas = null;
    relogioDaLista = 0;
    mesaVaiLista();
  },
  async sesrm(botao) {
    if (!SESSAO) return;
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Confirmar remoção';
      return;
    }
    botao.disabled = true;
    const u = botao.dataset.u,
      m = membrosDaMesa.find(x => x.user_id === u),
      resposta = await SUPABASE.from('sessao_bloqueios').insert({ sessao: SESSAO.id, user_id: u, nick: String((m && m.nick) || 'Jogador').slice(0, 30) });
    const d = await SUPABASE.from('sessao_membros').delete().eq('sessao', SESSAO.id).eq('user_id', u);
    if (d && d.error) {
      avisaNaMesa('Não foi possível remover: ' + d.error.message);
      botao.disabled = false;
      return;
    }
    if (resposta && resposta.error && resposta.error.code !== '23505') avisaNaMesa('Removido, mas não foi possível impedir a volta: ' + resposta.error.message);
    await mesaBloqueioPuxa();
    puxaMembros();
    mandaParaMesa('mb', {});
  },
  async seslibera(botao) {
    if (!SESSAO) return;
    botao.disabled = true;
    const r = await SUPABASE.from('sessao_bloqueios').delete().eq('sessao', SESSAO.id).eq('user_id', botao.dataset.u);
    if (r && r.error) {
      avisaNaMesa('Não foi possível liberar: ' + r.error.message);
      botao.disabled = false;
      return;
    }
    await mesaBloqueioPuxa();
    desenhaMesa(true);
    avisaNaMesa('Liberado: já pode entrar de novo com o código.');
  },
  async seslimpa(botao) {
    if (!SESSAO) return;
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para limpar';
      return;
    }
    await SUPABASE.from('sessao_rolagens').delete().eq('sessao', SESSAO.id);
    rolagensDaMesa = [];
    desenhaMesa();
  },
  mpzoom(botao) {
    const mp = $('#mapa');
    if (!mp) return;
    const r = mp.getBoundingClientRect();
    zoomNoPonto(+botao.dataset.v > 0 ? 1.25 : 0.8, r.width / 2, r.height / 2);
  },
  mpfit() {
    enquadraMapa();
  },
  mpbarramais() {
    trocaBarraEnxuta();
  },
  mpguiafecha() {
    dispensaGuia();
  },
  mpconversa() {
    abreOuFechaConversa();
  },
  mpconvfiltro(botao) {
    MAPA.convFiltro = botao.dataset.v;
    redesenhaConversaNoMapa();
  },
  mprail() {
    MAPA.railAb = !MAPA.railAb;
    desenhaBarraDaMesa();
  },
  mpirmeu() {
    vaiAoMeuToken();
  },
  mptela() {
    mapaImersivo(!MAPA.cheio);
  },
  async mpgsalva(botao) {
    if (!SESSAO) return;
    const now = Date.now(),
      grade = gradeDoMapa();
    let resposta;
    botao.disabled = true;
    if (MAPA.meta && !MAPA.meta.local) resposta = await SUPABASE.from('sessao_mapa').update({ grade: grade, v: now }).eq('sessao', SESSAO.id);
    else
      resposta = await SUPABASE.from('sessao_mapa').upsert({
        sessao: SESSAO.id,
        img: null,
        w: larguraDoMapa(),
        h: alturaDoMapa(),
        grade: grade,
        v: now,
        iv: 0
      });
    botao.disabled = false;
    if (resposta && resposta.error) {
      avisaNaMesa('Não foi possível salvar a grade: ' + resposta.error.message);
      return;
    }
    MAPA.meta = { ...(MAPA.meta || {}), grade: grade, v: now, iv: (MAPA.meta && MAPA.meta.iv) || 0, w: larguraDoMapa(), h: alturaDoMapa() };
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
    const elemento = $('#mp-st'),
      id = +b.dataset.v;
    try {
      if (elemento) elemento.textContent = 'Carregando imagem…';
      let u = imagensAbertas[id];
      if (!u) {
        const r = await SUPABASE.from('sessao_imagens').select('img').eq('id', id).maybeSingle();
        if (r.error || !r.data) throw r.error || new Error('não encontrada');
        u = imagensAbertas[id] = r.data.img;
      }
      await salvaMapa(imagemSegura(u));
      fechaJanela();
    } catch (e) {
      if (elemento) elemento.textContent = 'Não foi possível usar essa imagem. ' + ((e && e.message) || '');
    }
  },
  async mpsemimg(b) {
    const tk = MAPA.toks.get(b.dataset.v);
    if (tk) trocaImagemDoToken(tk, '');
  }
});
