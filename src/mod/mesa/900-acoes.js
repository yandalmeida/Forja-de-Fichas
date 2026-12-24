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
    src: area.tok || null,
    org: areaTemOrigem(area),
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
        alc: alcanceDaArma(arma),
        tipo: arma.tipo || '',
        crit: c.crit,
        src: token.id,
        after: { label: 'Dano · ' + arma.nome, expr: ataque.dmg }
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
    const hp = Math.max(0, (+dados.hp || 0) - quanto);
    const cond = [...(dados.cond || [])];
    if (hp === 0 && !cond.includes('inconsciente') && !cond.includes('morto') && !dados.mon) cond.push('inconsciente');
    salvaDadosDoToken(token, { hp, temp: tmp, cond });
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
    salvaDadosDoToken(token, { alt: undefined, ...(q && !imu ? { cond: [...new Set([...((token.dados || {}).cond || []), 'caido'])] } : {}) });
    if (q) {
      const rolagem = rolaExpressao(q + 'd6');
      mostraRolagem({ label: infoDoToken(token).nome + ' · Queda de ' + textoEmMetros(a), total: rolagem.total, det: rolagem.det + ' de concussão' });
      publicaNaMesa({ label: infoDoToken(token).nome + ' · Queda de ' + textoEmMetros(a), total: rolagem.total, det: rolagem.det + ' de concussão' });
      danoAplica(token.id, rolagem.total, 'concussão', 'Queda', false, true);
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
    if (area.zmov) {
      await moveZona(area);
      return;
    }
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
  async cenacarrega(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Trocar o mapa?';
      return;
    }
    botao.disabled = true;
    await cenaCarrega(botao.dataset.v);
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
    mostraRolagem({ label: 'Tabela · ' + (criacao.nome || ''), total: '📜', det: `<b style="font-size:16px">${esc(res.t)}</b><br>d${total} = ${sorteado}` });
    if (SESSAO) publicaNaMesa({ label: 'Tabela · ' + (criacao.nome || ''), total: sorteado, det: 'd' + total + ' → ' + res.t });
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
        (objeto.dados.dano.mg ? 'ms' : '') + (objeto.dados.dano.ig || '')
      );
    } catch (e) {
      return;
    }
    const tpD = /=/.test(rolagem.tipo) ? rolagem.tipo : tipoDoDano(objeto.dados.dano);
    botao.disabled = true;
    const dados = objeto.dados,
      porT = new Map(respostasDaSalvaguarda(objeto.id).map(x => [x.dados.tok, x.dados]));
    const out = [];
    for (const tid of dados.alvos || []) {
      const token = MAPA.toks.get(tid);
      if (!token) continue;
      const rr = porT.get(tid);
      const v = danoDaSalvaguarda(dados, rr, rolagem.total);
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
  }
});
