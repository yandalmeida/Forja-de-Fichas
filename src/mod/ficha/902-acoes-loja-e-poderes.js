/* ---- ações da ficha: loja, itens, espaços de magia, músicas, estilo, exportar e poderes de classe (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  ljabre() {
    LOJA.lista = null;
    LOJA.cesta = [];
    LOJA.q = '';
    desenhaLoja();
  },
  ljcat(b) {
    LOJA.cat = b.dataset.v;
    if (LOJA.cat !== 'magicos' && LOJA.cat !== 'pocoes') LOJA.rar = '';
    desenhaLoja();
    const i = $('#lj-q');
    if (i && document.activeElement === i) i.blur();
  },
  ljrar(b) {
    LOJA.rar = b.dataset.v;
    desenhaLoja();
  },
  ljler(botao) {
    const cartao = botao.closest('.lj-it');
    const produto = itensDaLoja().find(y => y.id === botao.dataset.v);
    if (!cartao || !produto) return;
    const aberto = cartao.classList.toggle('aberto');
    botao.setAttribute('aria-expanded', aberto);
    botao.textContent = aberto ? 'Fechar' : 'Ler tudo';
    const detalhes = cartao.querySelector('.lj-tudo');
    if (detalhes) detalhes.remove();
    if (aberto) cartao.querySelector('.lj-pe').insertAdjacentHTML('beforebegin', detalhesDaLojaHTML(produto));
  },
  ljadd(botao) {
    const produto = itensDaLoja().find(y => y.id === botao.dataset.v);
    if (!produto) return;
    const L = LOJA.cesta.find(l => l.id === produto.id && !produto.base);
    if (L) L.q++;
    else {
      const armaduraInicial = produto.opcoes ? (produto.opcoes.includes('malha') ? 'malha' : produto.opcoes[0]) : 'malha';
      const bw = produto.base === 'w' ? 17 : produto.base === 'a' ? armaduraInicial : null;
      LOJA.cesta.push({
        id: produto.id,
        n: produto.n,
        q: 1,
        base: produto.base || '',
        b: bw,
        ...(produto.opcoes ? { opcoes: produto.opcoes } : {}),
        pr: produto.pr + (produto.base === 'w' ? PRECO_ARMAS[ARMAS_DND[17][0]] || 0 : produto.base === 'a' ? PRECO_ARMADURAS[armaduraInicial] || 0 : 0)
      });
    }
    desenhaCesta();
    botao.textContent = '✓ Na cesta';
    setTimeout(() => {
      if (botao.isConnected) botao.textContent = '+ Cesta';
    }, 900);
  },
  ljq(botao) {
    const l = LOJA.cesta[+botao.dataset.v];
    if (!l) return;
    l.q = Math.max(0, l.q + +botao.dataset.k);
    if (!l.q) LOJA.cesta.splice(+botao.dataset.v, 1);
    desenhaCesta();
  },
  ljdel(b) {
    LOJA.cesta.splice(+b.dataset.v, 1);
    desenhaCesta();
  },
  ljver() {
    LOJA.ab = !LOJA.ab;
    const el = $('#lj-cesta');
    if (el) el.classList.toggle('ab', LOJA.ab);
    desenhaCesta();
  },
  ljpag(b) {
    LOJA.pagar = b.dataset.v === '1';
    desenhaCesta();
  },
  ljok() {
    const ficha = fichaAberta();
    if (!ficha || !LOJA.cesta.length) return;
    const tot = totalDaCesta();
    let moedas = null;
    if (LOJA.pagar) {
      moedas = pagarComMoedas(moedasDaFicha(ficha), tot * 100);
      if (!moedas) {
        avisaNaMesa('Moedas insuficientes.');
        return;
      }
    }
    const cesta = LOJA.cesta.slice(),
      nItens = cesta.reduce((a, l) => a + l.q, 0);
    mudaFicha(ficha => {
      cesta.forEach(l => levarDaLoja(ficha, l));
      if (moedas) {
        ficha.moedas = ficha.moedas || {};
        ficha.moedas.po = moedas.po;
        ficha.moedas.pp = moedas.pp;
        ficha.moedas.pc = moedas.pc;
      }
    });
    LOJA.cesta = [];
    fechaJanela();
    mostraRolagem({
      label: '💰 Compra feita',
      total: nItens + (nItens > 1 ? ' itens' : ' item'),
      det: esc(cesta.map(l => (l.q > 1 ? l.q + '× ' : '') + l.n).join(', ')) + (LOJA.pagar ? ' · pagou ' + esc(precoTexto(tot)) : ' · sem custo'),
      mudo: true
    });
  },
  flhp(botao) {
    const i = botao.closest('.flado') && botao.closest('.flado').querySelector('.fl-v'),
      v = i && i.value;
    if (!+v) return;
    valorDePvForcado = v;
    try {
      ({ d: act.hpd, c: act.hpc, t: act.hpt })[botao.dataset.v]();
    } finally {
      valorDePvForcado = null;
    }
  },
  flabre() {
    const f = fichaAberta();
    if (!f) return;
    abreJanela(ladoDaFichaHTML(f, calcula(f)));
    const i = document.activeElement;
    if (i && i.classList.contains('fl-v')) i.blur();
  },
  dicas() {
    PERFIL.dicas = !PERFIL.dicas;
    guardaPerfil();
    document.documentElement.classList.toggle('dicas', !!PERFIL.dicas);
    desenhaFicha();
  },
  mgk(b) {
    filtroDeMagias.k = b.dataset.v;
    document.querySelectorAll('[data-a=mgk]').forEach(x => x.classList.toggle('on', x.dataset.v === filtroDeMagias.k));
    magiaFiltra();
  },
  magiadenovo() {
    usarMagiaDeNovo();
  },
  denovoqual(botao) {
    fechaJanela();
    usarMagiaDeNovo(botao.dataset.v);
  },
  criaturamagia(botao) {
    poeCriaturasDaMagia(botao.dataset.v); // mod/ficha/219
  },
  atordoar(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const id = botao.dataset.r,
      contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === id);
    if (!R_ || R_.max - (+(ficha.res || {})[id] || 0) <= 0) {
      avisaNaMesa('Sem ' + (R_ ? R_.n : 'pontos') + '.');
      return;
    }
    const cd = 8 + contas.pb + contas.m.sab,
      v14 = ficha.sis === '2014',
      token = SESSAO ? tokenDaFichaAberta() : null,
      texto = v14
        ? 'CON CD ' + cd + ' ou atordoado até o fim do seu próximo turno.'
        : 'CON CD ' +
          cd +
          (' ou atordoado até o começo do seu próximo turno; se passar, deslocamento pela metade ' + 'e o próximo ataque contra ele tem vantagem.');
    if (!SESSAO || !token) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res[id] = (+g.res[id] || 0) + 1;
      });
      mostraRolagem({ label: 'Golpe Atordoante', total: 'CD ' + cd, det: esc(texto), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== token.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque a criatura que você acertou.');
      return;
    }
    if (!v14 && situacaoUsou(token, 'atordoar')) {
      avisaNaMesa('Golpe Atordoante: só uma vez por turno.');
      return;
    }
    situacaoMarca(token, 'atordoar');
    mudaFicha(g => {
      g.res = g.res || {};
      g.res[id] = (+g.res[id] || 0) + 1;
    });
    pedeSalvaguarda({
      alvos: [al[0].id],
      at: 'con',
      cd,
      nome: 'Golpe Atordoante',
      cond: ['atordoado'],
      ef: { src: token.id, n: 1, q: v14 ? 'fim' : 'ini', anc: 'src' },
      // 2024: quem passa fica com o deslocamento pela metade e o próximo ataque contra ele tem vantagem, até o começo do seu turno
      efOk: v14
        ? null
        : [
            { src: token.id, n: 1, q: 'ini', anc: 'src', vel: 0.5, rot: 'lento' },
            { src: token.id, n: 1, q: 'ini', anc: 'src', ac: 1, uma: 1, rot: 'exposto' }
          ],
      src: token.id
    });
    golpeFocado(ficha, token, al[0]); // 248
  },
  radiancia() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(ficha.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + contas.pb + contas.m.sab,
      cl = nivelNaClasse(ficha, 'clerigo'),
      token = SESSAO ? tokenDaFichaAberta() : null,
      txt =
        'Dissipa Escuridão mágica a até 9 m; as criaturas que você escolher na área fazem CON CD ' +
        cd +
        ' ou sofrem 2d10+' +
        cl +
        ' radiante (metade se passarem).';
    if (!SESSAO || !token) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_c = (+g.res.canal_c || 0) + 1;
      });
      mostraRolagem({ label: '☀ Radiância da Aurora', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== token.id);
    if (!al.length) {
      avisaNaMesa('Marque no mapa quem a luz atinge (a até 9 m).');
      return;
    }
    const lon = al.filter(t => metrosEntre(token, t) > 9);
    if (lon.length) {
      avisaNaMesa('Fora dos 9 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_c = (+g.res.canal_c || 0) + 1;
    });
    if (idDoTurnoAtual(token)) gastaAcao('ac', token);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'con',
      cd,
      nome: 'Radiância da Aurora',
      dano: { expr: '2d10+' + cl, tipo: 'radiante', metade: true },
      src: token.id
    });
    avisaNaMesa(txt);
  },
  iranat() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_p');
    if (!R_ || R_.max - (+(ficha.res || {}).canal_p || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + contas.pb + contas.m.car,
      token = SESSAO ? tokenDaFichaAberta() : null,
      txt =
        'Criaturas que você escolher a até 4,5 m fazem FOR CD ' + cd + ' ou ficam Contidas por 1 minuto, repetindo a salvaguarda no fim de cada turno delas.';
    if (!SESSAO || !token) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_p = (+g.res.canal_p || 0) + 1;
      });
      mostraRolagem({ label: '🌿 Ira da Natureza', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== token.id);
    if (!al.length) {
      avisaNaMesa('Marque no mapa os alvos (a até 4,5 m).');
      return;
    }
    const lon = al.filter(t => metrosEntre(token, t) > 4.5);
    if (lon.length) {
      avisaNaMesa('Fora dos 4,5 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_p = (+g.res.canal_p || 0) + 1;
    });
    if (idDoTurnoAtual(token)) gastaAcao('ac', token);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'for',
      cd,
      nome: 'Ira da Natureza',
      cond: ['contido'],
      ef: { src: token.id, ...(duracaoDoEfeito('1 minuto') || {}), rep: { at: 'for', cd, q: 'fim' } },
      src: token.id
    });
    avisaNaMesa(txt);
  },
  sentido() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      v14 = ficha.sis === '2014',
      rid = v14 ? 'sentido' : 'canal_p',
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === rid);
    if (!R_ || R_.max - (+(ficha.res || {})[rid] || 0) <= 0) {
      avisaNaMesa(v14 ? 'Sem usos de Sentido Divino (voltam no descanso longo).' : 'Sem usos de Canalizar Divindade.');
      return;
    }
    const token = SESSAO ? tokenDaFichaAberta() : null,
      txt = v14
        ? 'Até o fim do seu próximo turno você sabe onde está e de que tipo é qualquer celestial, ' +
          'corruptor ou morto-vivo a até 18 m sem cobertura total, e percebe lugares e objetos ' +
          'consagrados ou profanados.'
        : 'Por 10 minutos você percebe celestiais, corruptores e mortos-vivos a até 18 m (sem ' + 'cobertura total) e lugares consagrados ou profanados.';
    mudaFicha(g => {
      g.res = g.res || {};
      g.res[rid] = (+g.res[rid] || 0) + 1;
    });
    if (token && idDoTurnoAtual(token)) gastaAcao(v14 ? 'ac' : 'bo', token);
    if (!token) {
      mostraRolagem({ label: '✦ Sentido Divino', total: '18 m', det: esc(txt), mudo: true });
      return;
    }
    const sente = { m: 18, q: 'divino', cob: 1, tipo: 1 };
    const duracao = v14 ? { n: 1, q: 'fim' } : { n: 100, q: 'ini' };
    const nota = 'sente onde estão celestiais, corruptores e mortos-vivos a até 18 m';
    pedeCondicoes([token.id], [], 'Sentido Divino', { src: token.id, anc: 'src', ...duracao, sn: sente, nt: nota });
    const achados = [...MAPA.toks.values()]
      .filter(t => !(t.oculto && !SESSAO.souMestre) && sentidoAlcanca(token, t, sente))
      .filter(t => !(t.dados && t.dados.corcelDe && t.dados.corcelDe === (fichaAberta() || {}).id)) // o próprio corcel celestial não entra na lista
      .map(t => ({ t, metros: metrosEntre(token, t) }))
      .sort((a, b) => a.metros - b.metros);
    const linha = ({ t, metros }) => `<b>${esc(nomeVisto(t))}</b> (${esc(tipoDaCriatura(t).split(' (')[0].toLowerCase())}, ${Math.round(metros)} m)`;
    mostraRolagem({
      label: '✦ Sentido Divino',
      total: achados.length ? String(achados.length) : 'nada',
      det:
        (achados.length ? achados.map(linha).join(' · ') : 'Nenhum celestial, corruptor ou morto-vivo a até 18 m, por enquanto.') +
        `<br><span class="mute">${esc(txt)} Quem você sente e não vê fica com uma marca no mapa enquanto o sentido durar. Se houver alguém que o mestre escondeu, ele é avisado.</span>`,
      mudo: true
    });
  },
  abjurar() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_p');
    if (!R_ || R_.max - (+(ficha.res || {}).canal_p || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const maximo = Math.max(1, contas.m.car),
      cd = 8 + contas.pb + contas.m.car,
      token = SESSAO ? tokenDaFichaAberta() : null;
    if (!SESSAO || !token) {
      mostraRolagem({
        label: 'Abjurar Inimigos',
        total: 'CD ' + cd,
        det: esc(
          'Até ' +
            maximo +
            ' criatura(s) que você veja a até 18 m fazem salvaguarda de SAB CD ' +
            cd +
            ' ou ficam amedrontadas por 1 minuto (ou até sofrerem dano).'
        ),
        mudo: true
      });
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_p = (+g.res.canal_p || 0) + 1;
      });
      return;
    }
    let al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== token.id);
    if (!al.length) {
      avisaNaMesa('Marque os alvos no mapa primeiro (até ' + maximo + ').');
      return;
    }
    const lon = al.filter(t => quadradosEntre(token, t) * (+gradeDoMapa().m || 1.5) > 18);
    if (lon.length) {
      avisaNaMesa('Fora dos 18 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    if (al.length > maximo) {
      avisaNaMesa('Abjurar Inimigos alcança até ' + maximo + ' criatura(s) (seu modificador de Carisma).');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_p = (+g.res.canal_p || 0) + 1;
    });
    if (idDoTurnoAtual(token)) gastaAcao('ac', token);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'sab',
      cd,
      nome: 'Abjurar Inimigos',
      cond: ['amedrontado'],
      ef: { src: token.id, ...(duracaoDoEfeito('1 minuto') || {}) },
      src: token.id
    });
  },
  /* Cura pelas Mãos: tira da reserva e cura você ou o alvo marcado no mapa */
  maosUsar() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const c = calcula(ficha),
      R_ = recursosDaFicha(ficha, c).find(x => x.id === 'maos');
    if (!R_) return;
    const left = R_.max - (+(ficha.res || {}).maos || 0),
      al = SESSAO && MAPA.alvos && [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(Boolean),
      nmA = al ? infoDoToken(al).nome : ficha.nome;
    abreJanela(
      `<h3>✋ Cura pelas Mãos</h3><p class="mute">Reserva: <b>${left}</b> de ${R_.max}. Toque numa criatura: ` +
        (al ? 'o alvo marcado no mapa' : 'você mesmo (marque um alvo no mapa para curar outra pessoa)') +
        `.</p><label>Quanto curar` +
        `<input id="maos-v" type="number" inputmode="numeric" min="0" max="${left}" value="${Math.min(left, 5)}"></label>` +
        (() => {
          const pal = (ficha.classes.find(x => x.c === 'paladino') || {}).n || 0,
            lista = [
              ['envenenado', 'Envenenado'],
              ...(ficha.sis !== '2014' && pal >= 14
                ? [
                    ['cego', 'Cego'],
                    ['enfeiticado', 'Enfeitiçado'],
                    ['surdo', 'Surdo'],
                    ['amedrontado', 'Amedrontado'],
                    ['paralisado', 'Paralisado'],
                    ['atordoado', 'Atordoado']
                  ]
                : [])
            ];
          return (
            `<p class="mute" style="font-size:13px;margin:10px 0 4px">Tirar condições (5 pontos cada` +
            (ficha.sis !== '2014' && pal >= 14 ? ', Toque Restaurador' : '') +
            `):</p><div class="row" style="gap:6px;flex-wrap:wrap">` +
            lista
              .map(
                ([k, n]) =>
                  `<label class="chip" style="cursor:pointer"><input type="checkbox" data-maosc="${k}" style="width:16px;min-height:16px"> ${n}</label>`
              )
              .join('') +
            `</div>`
          );
        })() +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="maosCura" data-v="${al ? esc(al.id) : ''}">Curar ${esc(nmA)}</button></div>`
    );
  },
  endconc() {
    mudaFicha(f => (f.conc = ''));
  },
  fimmagiaativa() {
    mudaFicha(f => {
      delete f.magiaAtiva;
      delete f.magiaAtivaNv;
    });
  },
  rconc() {
    rolaConcentracao(10);
  },
  itadd() {
    encheCatalogoDeItens();
    const valor = $('#it-k').value,
      doCatalogo = TALENTOS_E_ITENS.I[valor];
    if (doCatalogo && doCatalogo.eqt && CRIACOES[valor.slice(3)]) {
      mudaFicha(f => {
        atualizaDefesas(f);
        equipamentoDeCriacao(f, CRIACOES[valor.slice(3)]);
      });
      mostraRolagem({ label: doCatalogo.n, total: '✓', det: 'Adicionado em Armas, armaduras e escudos.' });
      return;
    }
    if (doCatalogo && EH_ESCUDO_ANTIGO.test(valor)) {
      mudaFicha(ficha => {
        atualizaDefesas(ficha);
        const id = uid();
        ficha.defesa.push({ id, t: 'escudo', n: doCatalogo.n, base: 2, bonus: +doCatalogo.fx.ca || 0, kg: 3, sintReq: !!doCatalogo.sint, sint: false });
        ficha.defEsc = id;
        sincronizaDefesa(ficha);
      });
      return;
    }
    if (doCatalogo && EH_ARMADURA_ANTIGA.test(valor)) {
      abreJanela(
        `<h3>${esc(doCatalogo.n)}</h3><div><label for="ma-b">Armadura base</label><select id="ma-b">` +
          armaduraDoModo(fichaAberta())
            .filter(([q]) => q !== 'nenhuma')
            .map(([q, v]) => `<option value="${q}">${v[0]} (CA ${v[1]})</option>`)
            .join('') +
          `</select></div><div class="row" style="justify-content:flex-end">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="maok" data-k="${valor}">Adicionar</button></div>`
      );
      return;
    }
    if (doCatalogo && doCatalogo.fixa) {
      mudaFicha(f => ganhaArmaMagica(f, valor, doCatalogo)); // já é uma arma certa: não pergunta a base
      return;
    }
    if (doCatalogo && doCatalogo.arma !== undefined) {
      abreJanela(
        `<h3>${esc(doCatalogo.n)}</h3><p class="mute" style="margin:0">${esc(doCatalogo.r || '')}</p><div><label for="mw-b">Arma base</label>` +
          `<select id="mw-b">` +
          ARMAS_DND.map((x, i) => `<option value="${i}">${x[0]} (${x[1]})</option>`).join('') +
          `</select></div><div class="row" style="justify-content:flex-end">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="mwok" data-k="${valor}">Adicionar</button></div>`
      );
      return;
    }
    mudaFicha(f => adicionaItem(f, valor));
  },
  eqadd() {
    const valor = $('#eq-add').value;
    if (valor === 'wcustom') {
      act.eqnova();
      return;
    }
    if (valor[0] === 's' || valor[0] === 'S') {
      swEquipamentoAdiciona(valor);
      return;
    } /* arma ou escudo do SW5e */
    if (valor[0] === 'h') {
      const criacao = CRIACOES[valor.slice(1)];
      if (!criacao) return;
      mudaFicha(f =>
        f.armas.push({
          base: criacao.base || '',
          nome: criacao.nome || 'Arma',
          dado: criacao.dado || '1d6',
          tipo: criacao.tipo2 || 'cortante',
          flag: criacao.flag || '',
          props: (criacao.props || []).slice(),
          profMan: '',
          bonus: +criacao.bonus || 0,
          bdano: +criacao.bdano || 0,
          mcr: +criacao.mcr || 0,
          contra: clone(criacao.contra || []),
          attr: 'auto',
          kg: +criacao.kg || 0,
          sintReq: !!criacao.sintReq,
          obs: criacao.r || '',
          ativa: true,
          sint: false
        })
      );
      return;
    }
    if (valor[0] === 'E') {
      const criacao = CRIACOES[valor.slice(1)];
      if (!criacao) return;
      mudaFicha(ficha => {
        atualizaDefesas(ficha);
        const id = uid();
        ficha.defesa.push({ id, t: 'escudo', n: criacao.nome || 'Escudo', base: +criacao.ca || 2, bonus: 0, kg: +criacao.kg || 0 });
        if (!ficha.defEsc) ficha.defEsc = id;
        sincronizaDefesa(ficha);
      });
      return;
    }
    if (valor[0] === 'w') {
      const x = ARMAS_DND[+valor.slice(1)];
      mudaFicha(f => f.armas.push({ nome: x[0], dado: x[1], tipo: x[2], flag: x[3], prof: true, bonus: 0, attr: 'auto', ativa: true }));
      return;
    }
    mudaFicha(ficha => {
      atualizaDefesas(ficha);
      const id = uid();
      if (valor[0] === 'a') {
        const k = valor.slice(1);
        ficha.defesa.push({ id, t: 'armadura', k, n: ARMADURAS[k][0], bonus: 0, kg: PESO_DA_ARMADURA[k] || 0 });
        if (!ficha.defArm) ficha.defArm = id;
      } else {
        ficha.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
        if (!ficha.defEsc) ficha.defEsc = id;
      }
      sincronizaDefesa(ficha);
    });
  },
  itcustom() {
    const n = $('#ic-n').value.trim();
    if (!n) {
      $('#ic-n').focus();
      return;
    }
    mudaFicha(f =>
      f.itens.push({ k: '', n, q: Math.max(1, +$('#ic-q').value || 1), kg: Math.max(0, +$('#ic-kg').value || 0), eq: false, sint: false, max: 0, cg: 0 })
    );
  },
  slot(botao) {
    mudaFicha(f => {
      const k = botao.dataset.k,
        j = +botao.dataset.v,
        u = +(f.slots[k] || 0);
      f.slots[k] = j < u ? j : j + 1;
    });
  },
  pact(b) {
    mudaFicha(f => {
      const j = +b.dataset.v,
        u = +f.pactUsed || 0;
      f.pactUsed = j < u ? j : j + 1;
    });
  },
  spatk(botao) {
    const v = () => act.spatk(botao);
    if (SESSAO && tokenDaFichaAberta() && (!podeAgir(v) || !confirmaAtaque(null, tokenDaFichaAberta(), v))) return;
    const inata = botao.dataset.adv ? { adv: true, vtxt: 'Feitiçaria Inata' } : {}; // 40-ficha/020
    rolaD20('Ataque mágico · ' + botao.dataset.l, +botao.dataset.v, {
      ataque: true,
      cbOk: true,
      eco: 'ac',
      fxMag: true,
      src: (tokenDaFichaAberta() || {}).id,
      ...inata
    });
  },
  glu(b, e) {
    if (e && e.target.closest('.lermais')) return;
    const n = 30;
    for (let i = 0; i < n; i++) {
      const elemento = document.createElement('div');
      elemento.className = 'bolha';
      const sz = 8 + Math.random() * 34;
      elemento.style.cssText =
        `left:${Math.random() * 100}vw;width:${sz}px;height:${sz}px;--t:${3 + Math.random() * 3}s;--dx:${Math.random() * 80 - 40}px;animation-delay:` +
        `${Math.random() * 1.2}s`;
      document.body.appendChild(elemento);
      setTimeout(() => elemento.remove(), 7500);
    }
    const frases = [
        'Glu glu glu! 🐟',
        "O personagem respira fundo… debaixo d'água.",
        'Um peixe sábio aprova este nome.',
        'Você ganhou Inspiração por pura glugluzice.'
      ],
      fr = frases[Math.floor(Math.random() * frases.length)];
    const ficha = fichaAberta();
    if (fr.includes('Inspiração') && ficha && !ficha.insp) {
      ficha.insp = true;
      salvaFicha(ficha);
      desenhaFicha();
    }
    mostraRolagem({ label: 'Glu glu glu', total: '🐟', det: fr });
  },
  edtx(botao) {
    if (botao.dataset.t === 'txt') {
      textoDeEditar(botao.dataset.k, botao.dataset.o, botao.dataset.n);
      return;
    }
    janelaDeEditar(botao.dataset.t, +botao.dataset.v);
  },
  resed(b) {
    recursoJanela(b.dataset.v);
  },
  mcnova() {
    abreJanela(magiaPropriaHTML(null));
  },
  mcedit(b) {
    abreJanela(magiaPropriaHTML(+b.dataset.v));
  },
  efrep(b) {
    if (efeitoEditado) {
      if (b.checked) efeitoEditado.rep = 1;
      else delete efeitoEditado.rep;
    }
  },
  eftog(botao) {
    if (!efeitoEditado) return;
    const k = botao.dataset.k,
      v = botao.dataset.v;
    efeitoEditado[k] = efeitoEditado[k] || [];
    const i = efeitoEditado[k].indexOf(v);
    if (i >= 0) efeitoEditado[k].splice(i, 1);
    else efeitoEditado[k].push(v);
    botao.classList.toggle('on', i < 0);
    botao.setAttribute('aria-pressed', i < 0);
  },
  mcsalva(botao) {
    const nome = $('#mc-n').value.trim(),
      elemento = $('#mc-err');
    if (!nome) {
      $('#mc-n').focus();
      elemento.textContent = 'Dê um nome à magia.';
      return;
    }
    const dado = $('#mc-d').value.trim();
    if (dado) {
      try {
        leExpressao(dado.replace(/mod/gi, '0'));
      } catch (e) {
        elemento.textContent = 'Os dados não estão num formato válido (ex.: 3d8, 2d4+mod).';
        return;
      }
    }
    const ef = clone(efeitoEditado || {});
    ['cond', 'condEu'].forEach(k => {
      if (ef[k] && !ef[k].length) delete ef[k];
    });
    const valor = $('#mc-at').value,
      am = +$('#mc-am').value || 0,
      af = $('#mc-af').value,
      as = +$('#mc-as').value || 0,
      aw = +$('#mc-aw').value || 0,
      ar = af && as ? { f: af, m: as, ...(aw && (af === 'linha' || af === 'muralha') ? { w: aw } : {}) } : null,
      arL = ar ? areaDaDefesa(ar).lab : '',
      alcTxt =
        valor === 'toque'
          ? 'Toque'
          : valor === 'vista'
            ? 'Visão'
            : valor === 'ilim'
              ? 'Ilimitado'
              : valor === 'dist'
                ? am
                  ? String(am).replace('.', ',') + ' m'
                  : '—'
                : 'Pessoal';
    const def = {
      kind: $('#mc-k').value,
      dado,
      tipo: $('#mc-tp').value.trim(),
      up: $('#mc-up').value.trim(),
      t: $('#mc-t').value.trim() || 'Ação',
      a: alcTxt + (arL ? ' (' + arL.charAt(0).toLowerCase() + arL.slice(1) + ')' : ''),
      alc: { t: valor, m: am || '' },
      ar,
      cd: +$('#mc-cd').value || '',
      carga: $('#mc-cg').value || '',
      dur: $('#mc-du').value.trim() || 'Instantânea',
      conc: $('#mc-c').checked,
      res: $('#mc-r').value.trim(),
      ef: Object.keys(ef).length ? ef : null
    };
    const i = botao.dataset.v != null ? +botao.dataset.v : null,
      f0 = fichaAberta();
    if (f0.magias.some((m, k) => k !== i && String(m.nome).toLowerCase() === nome.toLowerCase())) {
      elemento.textContent = 'Já existe uma magia com esse nome na ficha.';
      return;
    }
    if (i == null && MAGIAS_DND.porNome[nome.toLowerCase()]) {
      elemento.textContent = 'Já existe uma magia do livro com esse nome. Use outro nome ou adicione pelo catálogo.';
      return;
    }
    const nv = +$('#mc-l').value;
    fechaJanela();
    mudaFicha(ficha => {
      if (i != null) {
        const magia = ficha.magias[i];
        magia.nome = nome;
        magia.nv = nv;
        magia.dano = dado;
        magia.def = def;
      } else ficha.magias.push({ nome: nome, nv, dano: dado, prep: true, cls: classeQueConjura(ficha, calcula(ficha)), def });
    });
  },
  mgrm(b) {
    const i = +b.dataset.v;
    fechaJanela();
    mudaFicha(f => {
      tiraMagia(f, i); // mod/ficha/229
    });
  },
  musalva(b) {
    const i = +b.dataset.v,
      maximo = Math.max(0, Math.min(20, +$('#mu-max').value || 0)),
      valor = $('#mu-r').value;
    fechaJanela();
    mudaFicha(f => {
      const m = f.magias[i];
      if (maximo) m.usos = { max: maximo, u: Math.min(maximo, (m.usos && +m.usos.u) || 0), r: valor };
      else delete m.usos;
    });
  },
  musopip(botao, e) {
    if (e) e.stopPropagation();
    mudaFicha(f => {
      const m = f.magias[+botao.dataset.v],
        j = +botao.dataset.k;
      m.usos.u = j < (+m.usos.u || 0) ? j : j + 1;
    });
  },
  semdesc() {
    mudaFicha(f => {
      f.semDesc = f.semDesc === false;
    });
    descricaoMostra.clear();
  },
  togdesc(b) {
    const elemento = b.parentElement.querySelector('p');
    if (!elemento) return;
    const k = chaveTxt(elemento.textContent);
    descricaoMostra.has(k) ? descricaoMostra.delete(k) : descricaoMostra.add(k);
    elemento.classList.toggle('mostra', descricaoMostra.has(k));
  },
  frfecha() {
    fechaFichaRapida();
  },
  frcompleta() {
    const ficha = minhaFicha();
    fechaFichaRapida(true);
    if (ficha) {
      idDaFichaAberta = ficha.id;
      vaiPara('ficha');
    }
  },
  magtipo(botao) {
    COMBATE.tpE = { i: +botao.dataset.v, t: botao.dataset.k, ok: 1 };
    fechaJanela();
    menuDeConjurar(+botao.dataset.v);
  },
  castja(b) {
    fechaJanela();
    menuDeConjurar(+b.dataset.v, true);
  },
  cmdesc(botao) {
    const box = botao.nextElementSibling;
    if (!box) return;
    const ab = box.hidden;
    if (ab && !box.innerHTML) box.innerHTML = magiaTextoHTML(fichaAberta(), botao.dataset.v);
    box.hidden = !ab;
    botao.setAttribute('aria-expanded', ab);
    botao.textContent = ab ? 'Ocultar descrição ▴' : 'Descrição completa ▾';
  },
  estpick() {
    abreEscolhaDeTalento({ src: 'Estilo de Luta', cats: ['estilo'] });
  },
  imnovo() {
    efeitoDeItemAbre(refDoEditor && !CRIACOES[refDoEditor.id] ? refDoEditor : criacaoNova('item'), true);
  },
  invgnovo() {
    novoGrupoInvocacao('');
  },
  invmodo(botao) {
    mudaFicha(ficha => {
      atualizaGruposDoInventario(ficha);
      ficha.invModo = botao.dataset.v;
      if (ficha.invModo === 'manual' && !ficha.invGrupos.length)
        [
          ['Armas', ['arma', 'municao']],
          ['Armaduras e escudos', ['armadura', 'escudo']],
          ['Itens mágicos', ['magico']],
          ['Consumíveis', ['consumivel']],
          ['Ferramentas e kits', ['ferramenta']],
          ['Equipamento', ['equip', 'outro']]
        ].forEach(([n, t]) => ficha.invGrupos.push({ id: uid(), n, pai: '', tipos: t }));
    });
  },
  pvreset() {
    mudaFicha(ficha => {
      ficha.pv.bonus = 0;
      const c = calcula(ficha);
      if (ficha.pv.atual > c.pv) ficha.pv.atual = c.pv;
    });
  },
  livre(b) {
    mudaFicha(f => {
      const m = f.magias[+b.dataset.v];
      m.livre = !m.livre;
      if (m.livre) m.prep = true;
    });
  },
  prep(b) {
    if (fichaAberta().magias[+b.dataset.v].tag === 'sempre' && !ehSw(fichaAberta()))
      return mostraAviso('Esta magia está sempre preparada e não conta no limite.');
    mudaFicha(f => {
      const m = f.magias[+b.dataset.v];
      m.prep = !m.prep;
    });
  },
  rmmag(b) {
    mudaFicha(f => tiraMagia(f, +b.dataset.v));
  },
  rmclasse(b) {
    mudaFicha(f => {
      f.classes.splice(+b.dataset.v, 1);
      f.hd = {};
      if (f.gest && ladosDaFicha(f).length < 2) delete f.gest;
      acertaSalvaguardasDoGestalt(f);
    });
  },
  exportarPdf() {
    modulo('exportar-pdf').then(M => M.pedeModeloFichaPdf(fichaAberta()));
  },
  exportar() {
    const j = JSON.stringify(fichaAberta(), null, 1);
    abreJanela(
      `<h3>Exportar ficha</h3>` +
        `<p class="mute" style="margin:0">Copie o texto abaixo e guarde onde quiser. Use “Importar” na tela inicial para trazer` +
        ` de volta.</p><textarea id="exp" readonly style="min-height:220px;font-size:13px">${esc(j)}</textarea>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button>` +
        `<button class="btn pri" data-a="copiar">Copiar</button></div>`
    );
  },
  apagar() {
    abreJanela(
      `<h3>Apagar “${esc(fichaAberta().nome)}”?</h3>` +
        `<p class="mute" style="margin:0">A ficha some de todos os seus aparelhos. Se quiser guardar uma cópia, exporte antes.` +
        `</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="doapagar">Apagar</button></div>`
    );
  },
  /* Mão da Cura (Guerreiro da Misericórdia, 190-subclasses-mesa): 1 ponto, cura dado de Artes Marciais + SAB; no 6º tira uma condição */
  maocura(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      id = botao.dataset.r,
      { resta } = usosRestantes(ficha, contas, id);
    if (resta <= 0) return avisaNaMesa('Sem pontos para a Mão da Cura.');
    const token = SESSAO ? tokenDaFichaAberta() : null,
      { alvo, erro } = token ? alvoDaCura(token) : {};
    if (erro) return avisaNaMesa(erro);
    const cura = () => {
      const rolagem = rolaExpressao(dadoArtesMarciais(ficha) + comSinal(contas.m.sab)),
        v = Math.max(0, rolagem.total);
      gastaUsos(id, 1);
      curaNoAlvo(ficha, contas, alvo, v);
      const tirou = alvo && nivelNaClasse(ficha, 'monge') >= 6 ? tiraCondicaoDoMedico(alvo) : '';
      mostraRolagem({
        label: '✋ Mão da Cura' + (alvo && alvo !== token ? ' · ' + infoDoToken(alvo).nome : ''),
        total: '+' + v,
        det: esc(rolagem.det || '') + (tirou ? ' · Toque do Médico: tirou ' + esc(nomeDaCondicao(tirou)) : ''),
        mudo: true
      });
    };
    if (id === 'sb_raj')
      cura(); // troca um golpe da Rajada, que já gastou a ação bônus
    else usaGastando('ac', cura);
  },
  /* Luz Curativa e Guerreiro dos Deuses: escolher quantos dados gastar */
  dadoscura(botao) {
    const f = fichaAberta();
    if (!f) return;
    abreJanela(reservaDeCuraHTML(f, calcula(f), botao.dataset.r));
  },
  dadoscurafaz(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      id = botao.dataset.r,
      cfg = RESERVAS_DE_CURA[id],
      { R_: recurso, resta } = usosRestantes(ficha, contas, id),
      quantos = Math.min(+botao.dataset.v || 1, resta, cfg ? cfg.maxPorUso(ficha, contas) : 0);
    if (!cfg || !recurso || quantos <= 0) return;
    const token = SESSAO ? tokenDaFichaAberta() : null,
      { alvo, erro } = token ? (cfg.outros ? alvoDaCura(token) : { alvo: token }) : {};
    if (erro) return avisaNaMesa(erro);
    fechaJanela();
    usaGastando('bo', () => {
      const rolagem = rolaExpressao(quantos + 'd' + cfg.lado),
        v = Math.max(0, rolagem.total);
      gastaUsos(id, quantos);
      curaNoAlvo(ficha, contas, alvo, v);
      mostraRolagem({
        label: '✨ ' + recurso.n.replace(/ \(d\d+\)$/, '') + (alvo && alvo !== token ? ' · ' + infoDoToken(alvo).nome : ''),
        total: '+' + v,
        det: esc(rolagem.det || quantos + 'd' + cfg.lado) + ' · restam ' + (resta - quantos),
        mudo: true
      });
    });
  },
  /* Forma Estrelada (190-subclasses-mesa) */
  estrela() {
    const f = fichaAberta();
    if (f) abreJanela(constelacaoHTML(f, !!f.estrela));
  },
  estrelaliga(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      trocando = !!ficha.estrela;
    if (trocando && nivelNaClasse(ficha, 'druida') < 10) return avisaNaMesa('Só no 10º nível dá para trocar a constelação sem sair da forma.');
    if (!trocando && usosRestantes(ficha, contas, 'forma').resta <= 0) return avisaNaMesa('Sem usos de Forma Selvagem.');
    const k = botao.dataset.v;
    fechaJanela();
    const poe = () => {
      mudaFicha(ficha => {
        if (!trocando) {
          ficha.res = ficha.res || {};
          ficha.res.forma = (+ficha.res.forma || 0) + 1;
        }
        poeConstelacao(ficha, k);
      });
      avisaNaMesa('✨ Forma Estrelada: ' + CONSTELACOES[k].n + '. ' + CONSTELACOES[k].t);
    };
    if (trocando)
      poe(); // trocar de constelação (10º) não gasta ação
    else usaGastando('bo', poe);
  },
  estreladesliga() {
    mudaFicha(g => poeConstelacao(g, ''));
    avisaNaMesa('A Forma Estrelada acabou.');
  },
  /* bárbaros de 2024 em fúria (190-subclasses-mesa) */
  ferafuria(b) {
    const k = b.dataset.v;
    fechaJanela();
    mudaFicha(g => {
      g.feraFuria = k;
    });
    avisaNaMesa('Fúria do Selvagem: ' + FERAS_DA_FURIA[k].n + '. ' + FERAS_DA_FURIA[k].t);
  },
  forcavital() {
    const f = fichaAberta();
    if (f) forcaVital(f);
  },
  /* Companheiro Primitivo (20-mesa/150-invocacoes) */
  companheiro() {
    const f = fichaAberta();
    if (f) abreJanela(companheiroHTML(f, calcula(f)));
  },
  compcria(botao) {
    const f = fichaAberta();
    fechaJanela();
    if (f) companheiroCria(f, botao.dataset.v);
  },
  /* Passo Distante e Galhos da Árvore (190-subclasses-mesa) */
  passodistante() {
    passoDistante();
  },
  galhos() {
    const f = fichaAberta();
    if (f) galhosDaArvore(f);
  },
  /* Espada Flamejante: acende ou apaga (ação bônus na regra; 40-ficha/197) */
  soproescolhe(b) {
    const indice = +b.dataset.v,
      arma = (fichaAberta().armas || [])[indice];
    if (!arma) return;
    abreJanela(
      `<h3>🔥 ${esc(arma.nome)}</h3><p class="mute" style="font-size:14px">Qual o tipo de dano do sopro do dragão que a arma absorveu?</p>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap">` +
        TIPOS_DE_SOPRO.map(
          tipo => `<button class="btn${arma.sopro === tipo ? ' pri' : ''}" data-a="soprotipo" data-v="${indice}" data-k="${tipo}">${tipo}</button>`
        ).join('') +
        `</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button></div>`
    );
  },
  soprotipo(b) {
    fechaJanela();
    mudaFicha(f => {
      const arma = f.armas[+b.dataset.v];
      if (arma && TIPOS_DE_SOPRO.includes(b.dataset.k)) arma.sopro = b.dataset.k;
    });
  },
  acendearma(b) {
    mudaFicha(f => {
      const arma = f.armas[+b.dataset.v];
      if (arma) arma.acesa = !arma.acesa;
    });
  },
  mwok(b) {
    const k = b.dataset.k,
      doCatalogo = TALENTOS_E_ITENS.I[k],
      base = +$('#mw-b').value;
    fechaJanela();
    mudaFicha(ficha => ganhaArmaMagica(ficha, k, doCatalogo, base)); // o mesmo caminho da loja (mod/ficha/180)
    mostraRolagem({ label: 'Arma mágica', total: '✓', det: 'Adicionada ao inventário como arma ativa (aparece em Combate).' });
  },
  /* fora da mesa: o alvo é (ou deixa de ser) desse tipo de criatura (40-ficha/226) */
  contraarma({ dataset }) {
    mudaFicha(f => {
      const arma = f.armas[+dataset.v];
      if (arma) arma.alvoTipo = arma.alvoTipo === dataset.k ? '' : dataset.k;
    });
  },
  /* faixa de efeitos ativos: encerra uma poção ou a Arma Mágica de 2024 (40-ficha/197) */
  fimpocao(b) {
    mudaFicha(f => (f.pocoes || []).splice(+b.dataset.v, 1));
  },
  fimarmamagica() {
    mudaFicha(f => delete f.armaMagica);
  }
});
