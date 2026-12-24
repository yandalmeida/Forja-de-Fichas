/* ---- ações da ficha: manobras, disciplinas, magias, formas, metamagia e conjurar (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  manadd(botao) {
    mudaFicha(f => {
      f.man = f.man || { k: [], pre: '', post: '' };
      if (!f.man.k.includes(botao.dataset.v)) f.man.k.push(botao.dataset.v);
    });
    manobraEscolhe(botao.dataset.k);
  },
  manrm(botao) {
    mudaFicha(f => {
      const i = f.man.k.indexOf(botao.dataset.v);
      if (i >= 0) f.man.k.splice(i, 1);
      if (f.man.post === botao.dataset.v) f.man.post = '';
    });
  },
  manpost(b) {
    mudaFicha(f => {
      f.man.post = f.man.post === b.dataset.v ? '' : b.dataset.v;
    });
  },
  manuse(b) {
    usaManobra(b.dataset.v);
  },
  psiadd(b) {
    const tipo = b.dataset.k,
      k = b.dataset.v;
    mudaFicha(f => {
      f.psi = f.psi || { disc: [], tal: [], foco: '' };
      const l = tipo === 't' ? f.psi.tal : f.psi.disc;
      if (!l.includes(k)) l.push(k);
    });
    psionicoEscolhe(tipo);
  },
  psirm(botao) {
    mudaFicha(f => {
      const l = f.psi[botao.dataset.k];
      const i = l.indexOf(botao.dataset.v);
      if (i >= 0) l.splice(i, 1);
      if (f.psi.foco === botao.dataset.v) f.psi.foco = '';
    });
  },
  psiuse(b) {
    usaPsionico(b.dataset.k, +b.dataset.v);
  },
  psital(b) {
    psionicoTalento(b.dataset.v);
  },
  psiq(botao) {
    mudaFicha(ficha => {
      const c = calcula(ficha),
        P = contaDoPsionico(ficha, c);
      if (!P) return;
      ficha.res.psi = Math.max(0, Math.min(P.max, (+ficha.res.psi || 0) - +botao.dataset.v));
    });
  },
  catmag(b) {
    catalogoMagia({ l: b.dataset.l || '', ab: b.dataset.ab || '', tag: b.dataset.tag || '', livre: b.dataset.livre === '1' });
  },
  lamatk(botao) {
    const lamina = laminaEscolhida;
    if (!lamina) return;
    fechaJanela();
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      arma = ficha.armas[+botao.dataset.v];
    if (!arma) return;
    const ataque = contaDoAtaque(ficha, arma, contas),
      extras = extrasDoAtaque(ficha, contas, arma, ataque),
      bonus = bonusAtaque(extras);
    if (extras.gAtk.length)
      setTimeout(() => {
        gastaDanoExtra(extras.gAtk);
        desligaDanoExtra(extras.offAtk);
      }, 0);
    const degrau = degrauDoTruque(contas.lvl),
      regra = lamina.X,
      dif = regra.ab ? contas.m[lamina.ab] - contas.m[ataque.a] : 0,
      ag = contas.agonL && contas.agonL.includes(lamina.nome) && contas.agon ? contas.agon : 0,
      ex = [degrau > 1 ? degrau - 1 + 'd' + regra.d : '', ag ? String(ag) : ''].filter(Boolean).join('+'),
      lb = [...extras.labs];
    if (degrau > 1) lb.push(degrau - 1 + 'd' + regra.d + ' ' + regra.tp);
    if (ag) lb.push('Agonizante ' + comSinal(ag));
    let nota = '';
    if (regra.mov) nota = ` · se o alvo se mover por vontade própria antes do seu próximo turno: ${degrau}d8 trovejante`;
    if (regra.salto) nota = ` · outra criatura a 1,5 m do alvo: ${contas.m[lamina.ab] || 0}${degrau > 1 ? '+' + (degrau - 1) + 'd8' : ''} de fogo`;
    rolaD20('Ataque · ' + lamina.lab + ' com ' + arma.nome + (bonus.txt ? ' (' + bonus.txt + ')' : ''), ataque.hit + dif + extras.hit + bonus.v, {
      cbOk: true,
      ecoOk: true,
      src: (tokenDaFichaAberta() || {}).id,
      ...(extras.adv ? { adv: true } : {}),
      ataque: true,
      alc: alcanceDaArma(arma),
      fxMag: true,
      tipo: regra.ab ? arma.tipo || '' : regra.tp,
      crit: contas.crit,
      after: {
        label: 'Dano · ' + arma.nome + (lb.length ? ' + ' + lb.join(' + ') : '') + nota,
        expr: juntaDano(ataque.dmg + (dif ? comSinal(dif) : ''), [...(extras.e || []), ex]),
        gasta: extras.gasta,
        off: extras.off,
        fl: defesasIgnoradas(ficha, { w: arma })
      },
      ...desvantagemDaArmadura(contas, ataque.a)
    });
    if (regra.mov && SESSAO && MAPA.alvos && MAPA.alvos.size)
      setTimeout(
        () =>
          avisaNaMesa(
            '⚡ Lâmina Trovejante: se o alvo se mover por vontade própria antes do seu próximo turno, ele sofre ' +
              degrau +
              'd8 de dano trovejante. Role pelo dado livre (' +
              degrau +
              'd8) se acontecer.'
          ),
        400
      );
  },
  caxadd() {
    const n = $('#cax-n').value.trim() || 'Bônus de CA',
      v = +$('#cax-v').value || 0;
    if (!v) return;
    mudaFicha(f => {
      f.caX = [...(f.caX || []), { id: uid(), n, v, on: true }];
    });
  },
  caxon(botao) {
    mudaFicha(f => {
      const x = (f.caX || [])[+botao.dataset.v];
      if (x) x.on = botao.checked;
    });
  },
  caxrm(b) {
    mudaFicha(f => {
      (f.caX || []).splice(+b.dataset.v, 1);
    });
  },
  caxold() {
    mudaFicha(f => {
      f.caX = [...(f.caX || []), { id: uid(), n: 'Bônus extra', v: +f.caBonus, on: true }];
      f.caBonus = 0;
    });
  },
  espmag(botao) {
    const ficha = fichaAberta(),
      t = tracosDe(ficha),
      m = t && t.mag && t.mag[+botao.dataset.v],
      o = m && especieMagia(ficha, m, calcula(ficha));
    if (!o) return;
    mudaFicha(g => {
      g.magias.push(o);
    });
  },
  espnat(b) {
    const f = fichaAberta(),
      t = tracosDe(f),
      arma = t && t.nat && t.nat[+b.dataset.v];
    if (!arma) return;
    mudaFicha(g => {
      atualizaDefesas(g);
      g.armas.push({
        nome: arma.n,
        dado: arma.dado,
        tipo: arma.tipo,
        flag: arma.attr === 'f' ? 'f' : '',
        prof: true,
        profMan: true,
        bonus: 0,
        attr: arma.attr === 'des' ? 'des' : arma.attr === 'f' ? 'auto' : 'for',
        ativa: true,
        obs: 'Ataque natural da espécie.'
      });
    });
  },
  oftok() {
    tipoNaOficina = 'tok';
    if (location.hash === '#oficina') desenhaOficina();
    else location.hash = '#oficina';
  },
  tfnova() {
    transformacaoEditada = editorDeTransformacaoNova();
    desenhaEditorDeTransformacao();
  },
  tfed(b) {
    const x = (fichaAberta().tfs || [])[+b.dataset.v];
    if (!x) return;
    transformacaoEditada = { ...editorDeTransformacaoNova(), ...clone(x) };
    desenhaEditorDeTransformacao();
  },
  tfetog(b) {
    const k = b.dataset.k,
      v = b.dataset.v;
    if (v === undefined) transformacaoEditada[k] = !transformacaoEditada[k];
    else {
      transformacaoEditada[k] = transformacaoEditada[k] || [];
      const i = transformacaoEditada[k].indexOf(v);
      i < 0 ? transformacaoEditada[k].push(v) : transformacaoEditada[k].splice(i, 1);
    }
    desenhaEditorDeTransformacao();
  },
  tfeadd() {
    transformacaoEditada.atq = transformacaoEditada.atq || [];
    transformacaoEditada.atq.push({ n: '', dado: '1d6', tipo: 'perfurante', attr: 'f' });
    desenhaEditorDeTransformacao();
  },
  tferm(b) {
    transformacaoEditada.atq.splice(+b.dataset.v, 1);
    desenhaEditorDeTransformacao();
  },
  tfesemimg() {
    transformacaoEditada.img = '';
    desenhaEditorDeTransformacao();
  },
  tfegen() {
    abreJanela(
      `<h3>Imagem da forma</h3>` +
        TOKENS_PRONTOS_CATEGORIAS.filter(c => c !== 'Marcadores')
          .map(
            c =>
              `<b class="mute" style="font-size:13px">${esc(c.toUpperCase())}</b>` +
              `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">` +
              TOKENS_GENERICOS.map((x, i) =>
                x[0] === c
                  ? `<button class="btn ghost" data-a="tfegenp" data-g="${i}" title="${esc(x[1])}"` +
                    ` style="padding:4px;width:56px;height:56px;border-radius:50%">` +
                    `<img data-tka="${i}" alt="${esc(x[1])}" style="width:100%;height:100%;border-radius:50%"></button>`
                  : ''
              ).join('') +
              `</div>`
          )
          .join('') +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="tfevolta">Voltar</button></div>`
    );
  },
  tfesalva() {
    const transformacao = transformacaoEditada;
    if (!String(transformacao.n || '').trim()) {
      $('#tfeerr').textContent = 'Dê um nome à forma.';
      return;
    }
    if (transformacao.pvt) {
      try {
        leExpressao(String(transformacao.pvt));
      } catch (e) {
        $('#tfeerr').textContent = 'PV temporários inválidos (ex.: 2d8+5).';
        return;
      }
    }
    for (const a of transformacao.atq || []) {
      if (a.n && a.dado) {
        try {
          leExpressao(a.dado);
        } catch (e) {
          $('#tfeerr').textContent = 'Dano inválido em ' + a.n + '.';
          return;
        }
      }
    }
    transformacao.n = transformacao.n.trim();
    transformacao.atq = (transformacao.atq || []).filter(a => a.n && a.dado);
    fechaJanela();
    const f = fichaAberta(),
      on = f.tfAtiva === transformacao.id;
    mudaFicha(g => {
      g.tfs = g.tfs || [];
      const i = g.tfs.findIndex(y => y.id === transformacao.id);
      if (i >= 0) g.tfs[i] = clone(transformacao);
      else g.tfs.push(clone(transformacao));
    });
    if (on) transformacaoNoToken(fichaAberta(), true, transformacao);
    transformacaoEditada = null;
  },
  tfedel() {
    const id = transformacaoEditada.id;
    fechaJanela();
    const f = fichaAberta();
    if (f.tfAtiva === id) transformacaoNoToken(f, false, null);
    mudaFicha(g => {
      g.tfs = (g.tfs || []).filter(y => y.id !== id);
      if (g.tfAtiva === id) delete g.tfAtiva;
      if (g.res) delete g.res['tf_' + id];
    });
    transformacaoEditada = null;
  },
  tfentra(b) {
    const ficha = fichaAberta(),
      transformacao = (ficha.tfs || [])[+b.dataset.v];
    if (!transformacao) return;
    const rid = 'tf_' + transformacao.id;
    if (+transformacao.usos > 0 && (+(ficha.res || {})[rid] || 0) >= +transformacao.usos) return;
    let pv = null;
    if (transformacao.pvt) {
      try {
        pv = rolaExpressao(String(transformacao.pvt));
      } catch (e) {}
    }
    mudaFicha(ficha => {
      ficha.tfAtiva = transformacao.id;
      if (+transformacao.usos > 0) {
        ficha.res = ficha.res || {};
        ficha.res[rid] = (+ficha.res[rid] || 0) + 1;
      }
      if (pv) pv.g = ganhaPvTemporario(ficha, pv.total, transformacao.n);
    });
    transformacaoNoToken(fichaAberta(), true, transformacao);
    const det = [
      transformacao.acao || '',
      pv ? (pv.g ? pv.g.txt : 'PV temporários: ' + pv.total) + ' [' + pv.det + ']' : '',
      transformacao.efx ? esc(transformacao.efx) : ''
    ]
      .filter(Boolean)
      .join(' · ');
    mostraRolagem({ label: 'Transformação', total: '✓', det: 'Agora em ' + esc(transformacao.n) + (det ? '. ' + det : '') });
    if (SESSAO && typeof publicaNaMesa === 'function') publicaNaMesa({ label: ficha.nome + ' se transforma', total: '✓', det: esc(transformacao.n) });
  },
  tfsai() {
    const f = fichaAberta(),
      transformacao = transformacaoAtiva(f);
    mudaFicha(g => {
      delete g.tfAtiva;
    });
    transformacaoNoToken(fichaAberta(), false, transformacao);
    mostraRolagem({ label: 'Transformação', total: '↩', det: 'De volta à forma normal.' });
  },
  tfatk(b) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      transformacao = transformacaoAtiva(ficha),
      a = transformacao && transformacao.atq.filter(a => a.n && a.dado)[+b.dataset.v];
    if (!a) return;
    const w = transformacaoArma(a),
      ataque = contaDoAtaque(ficha, w, contas);
    rolaD20('Ataque · ' + a.n + ' (' + transformacao.n + ')', ataque.hit, {
      ataque: true,
      tipo: w.tipo,
      crit: contas.crit,
      after: { label: 'Dano · ' + a.n, expr: ataque.dmg }
    });
  },
  tfdmg(b) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      x = transformacaoAtiva(ficha),
      a = x && x.atq.filter(a => a.n && a.dado)[+b.dataset.v];
    if (!a) return;
    rolaLivre('Dano · ' + a.n, contaDoAtaque(ficha, transformacaoArma(a), contas).dmg);
  },
  tempf(botao) {
    const f = fichaAberta(),
      c = calcula(f),
      fonte = temporarioFontes(f, c)[+botao.dataset.v];
    if (!fonte) return;
    let valor = fonte.v,
      det = '';
    if (fonte.v == null) {
      try {
        const r = rolaExpressao(fonte.e);
        valor = r.total;
        det = r.det + ' · ';
      } catch (e) {
        return;
      }
    }
    let g;
    mudaFicha(h => {
      g = ganhaPvTemporario(h, valor, fonte.n);
    });
    mostraRolagem({ label: fonte.n, total: g.ok ? '+' + valor : '=' + g.a, det: det + g.txt });
  },
  invmag(botao) {
    const ficha = fichaAberta(),
      n = botao.dataset.v,
      doLivro = MAGIAS_DND.porNome[n.toLowerCase()],
      inv = (window.INV || {})[String(botao.dataset.k).split('#')[0]] || {},
      maximo = inv.fx && inv.fx.magMax;
    if (!doLivro) {
      mostraRolagem({ label: n, total: '✨', det: 'Conjurada à vontade, sem gastar espaço.' });
      return;
    }
    if (doLivro.kind === 'TEMP' && doLivro.dado) {
      let valor, det;
      if (maximo) {
        valor = maximoDaExpressao(doLivro.dado);
        det = doLivro.dado + ' no máximo = ' + valor;
      } else {
        const r = rolaExpressao(doLivro.dado);
        valor = r.total;
        det = r.det;
      }
      let g;
      mudaFicha(h => {
        g = ganhaPvTemporario(h, valor, doLivro.n);
      });
      mostraRolagem({ label: doLivro.n + ' · ' + (inv.n || 'à vontade'), total: g.ok ? '+' + valor : '=' + g.a, det: det + ' · ' + g.txt });
      return;
    }
    const i = ficha.magias.findIndex(m => String(m.nome).toLowerCase() === doLivro.n.toLowerCase());
    if (i >= 0) {
      conjuraMagia(i, 'free', +doLivro.nv || 0);
      return;
    }
    mostraRolagem({ label: doLivro.n + ' · à vontade', total: '✨', det: 'Conjurada sem gastar espaço. ' + esc(doLivro.res || '') });
  },
  cmpack(botao) {
    mudaFicha(f => {
      f.packs = [...new Set([...(f.packs || []), botao.dataset.v])];
    });
    desenhaCatalogoDeMagias();
    mostraRolagem({ label: 'Livro ligado', total: '📚', det: esc(NOME_DOS_PACOTES[botao.dataset.v] || botao.dataset.v) + ' agora vale nesta ficha.' });
  },
  setterr(botao) {
    mudaFicha(f => {
      const t = REGRAS_DND.subDe(f.classes.find(x => (REGRAS_DND.subDe(x) || {}).terr) || {}),
        L = t && t.terr ? Object.values(t.terr).flatMap(d => Object.values(d).flat()) : [];
      f.terr = botao.dataset.v;
      f.magias = f.magias.filter(m => !(m.tag === 'sempre' && m.terr && L.includes(m.nome)));
    });
  },
  talmag(b) {
    const ficha = fichaAberta(),
      talento = (ficha.tl || [])[+b.dataset.v],
      d = talento && TALENTOS_E_ITENS.T[talento.k];
    if (!d) return;
    const L = talentoMagia(ficha, d);
    mudaFicha(ficha =>
      L.forEach(n => {
        const m = MAGIAS_DND.porNome[n.toLowerCase()];
        ficha.magias.push({ nome: m.n, nv: m.nv, dano: '', prep: true, cls: classeQueConjura(ficha, calcula(ficha)), ab: talento.a || '', tag: 'sempre' });
      })
    );
  },
  artmagt(botao) {
    mudaFicha(f => {
      const te = !!(REGRAS_DND.subDe(f.classes.find(x => x.c === botao.dataset.k) || {}) || {}).terr;
      botao.dataset.v.split('|').forEach(n => {
        const s = MAGIAS_DND.porNome[n.toLowerCase()];
        if (s && !f.magias.some(m => String(m.nome).toLowerCase() === s.n.toLowerCase()))
          f.magias.push({
            nome: s.n,
            nv: s.nv,
            dano: '',
            prep: true,
            cls: botao.dataset.k,
            ab: { monge: 'sab', guerreiro: 'int' }[botao.dataset.k] || '',
            tag: 'sempre',
            ...(te ? { terr: 1 } : {})
          });
      });
    });
  },
  artmag(botao) {
    const s = MAGIAS_DND.porNome[botao.dataset.v.toLowerCase()];
    if (!s) return;
    const f = fichaAberta();
    if (f.magias.some(m => m.nome === s.n)) {
      mostraRolagem({ label: s.n, total: '✓', det: 'Já está na sua lista.' });
      return;
    }
    mudaFicha(f =>
      f.magias.push({
        nome: s.n,
        nv: s.nv,
        dano: '',
        prep: true,
        cls: botao.dataset.k || 'artifice',
        ab: botao.dataset.ab || { monge: 'sab', guerreiro: 'int' }[botao.dataset.k] || '',
        tag: 'sempre'
      })
    );
  },
  cmlivre(b) {
    catalogoDeMagias.livre = !!b.checked;
  },
  cmadd(b) {
    const s = MAGIAS_DND.porNome[b.dataset.v.toLowerCase()];
    if (!s) return;
    mudaFicha(ficha => {
      const c = calcula(ficha);
      let cls = catalogoDeMagias.cl && c.casters.some(x => x.c === catalogoDeMagias.cl) ? catalogoDeMagias.cl : classeQueConjura(ficha, c);
      ficha.magias.push({
        nome: s.n,
        nv: s.nv,
        dano: '',
        prep: true,
        cls,
        ab: catalogoDeMagias.ab || '',
        tag: catalogoDeMagias.tag || '',
        livre: !!catalogoDeMagias.livre
      });
    });
    desenhaCatalogoDeMagias();
  },
  infomag(b) {
    infoMagia(+b.dataset.v);
  },
  cast(b) {
    menuDeConjurar(+b.dataset.v);
  },
  interv14() {
    const f = fichaAberta();
    if (!f) return;
    const nivel = nivelNaClasse(f, 'clerigo'),
      rolagem = rolaExpressao('1d100'),
      ok = nivel >= 20 || rolagem.total <= nivel;
    mudaFicha(g => {
      if (ok) {
        g.res = g.res || {};
        g.res.interv = 1;
      }
    });
    mostraRolagem({
      label: '✨ Intervenção Divina',
      total: nivel >= 20 ? '✓' : rolagem.total,
      det: esc(
        nivel >= 20
          ? 'No 20º nível o pedido funciona sempre.'
          : ok
            ? 'Funcionou (até ' + nivel + '): a divindade intervém. Você só pode pedir de novo em 7 dias.'
            : 'Não funcionou (precisava de até ' + nivel + '). Pode tentar de novo depois de um descanso longo.'
      ),
      mudo: false
    });
  },
  fonte() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      recurso = recursosDaFicha(ficha, contas).find(x => x.id === 'pontos');
    if (!recurso) return;
    const liv = recurso.max - (+(ficha.res || {}).pontos || 0),
      n = nivelNaClasse(ficha, 'feiticeiro'),
      CU = { 1: [2, 2], 2: [3, 3], 3: [5, 5], 4: [6, 7], 5: [7, 9] };
    const cria = Object.entries(CU)
        .filter(([lv, [q, mn]]) => n >= mn)
        .map(
          ([lv, [q]]) =>
            `<button class="btn sm" data-a="fonteOk" data-k="cria" data-v="${lv}"${liv >= q ? '' : ' disabled'}>${lv}º círculo · ${q} pontos</button>`
        )
        .join(''),
      vira = (contas.slots || [])
        .map((q, j) => [j + 1, q - (+ficha.slots[j + 1] || 0)])
        .filter(([lv, fr]) => fr > 0)
        .map(([lv]) => `<button class="btn sm" data-a="fonteOk" data-k="vira" data-v="${lv}">${lv}º círculo → ${lv} ponto${lv > 1 ? 's' : ''}</button>`)
        .join('');
    abreJanela(
      `<h3>✨ Fonte de Magia</h3>` +
        `<p class="mute" style="font-size:13px;margin:0 0 8px">${liv} de ${recurso.max} pontos. Espaços criados somem no descanso` +
        ` longo.</p><b style="font-size:14px">Criar espaço (ação bônus)</b>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 12px">${cria || '<span class="mute">—</span>'}</div>` +
        `<b style="font-size:14px">Transformar espaço em pontos</b>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${vira || '<span class="mute">Sem espaços livres.</span>'}` +
        `</div>`
    );
  },
  metasel(botao) {
    COMBATE.meta = COMBATE.meta || new Set();
    const k = botao.dataset.v;
    if (COMBATE.meta.has(k)) COMBATE.meta.delete(k);
    else COMBATE.meta.add(k);
    botao.classList.toggle('on', COMBATE.meta.has(k));
  },
  docast(botao) {
    {
      const ficha = fichaAberta();
      if (COMBATE.meta && COMBATE.meta.size && ficha) {
        const r_ = metaGasta(ficha, +botao.dataset.l || +(ficha.magias[+botao.dataset.v] || {}).nv);
        if (r_ === false) return;
        salvaFicha(ficha);
      }
    }
    const i = +botao.dataset.v,
      circulo = botao.dataset.k,
      indice = +botao.dataset.l,
      f = fichaAberta(),
      id = f.id,
      magia = f.magias[i],
      token = botao.dataset.rit ? null : tokenDaFichaAberta(),
      g = COMBATE.mag,
      tipoEscolhido = COMBATE.tpE,
      marcarArea = $('#cm-area') ? $('#cm-area').checked : null;
    const em = fn => {
        const c0 = idDaFichaAberta;
        idDaFichaAberta = id;
        try {
          if (fichaAberta() && fichaAberta().magias[i] && fichaAberta().magias[i].nome === magia.nome) fn(fichaAberta(), fichaAberta().magias[i]);
        } finally {
          if (view !== 'sessao') idDaFichaAberta = c0;
        }
      },
      uso = (ficha, m) => {
        if (circulo === 'res') {
          ficha.res = ficha.res || {};
          ficha.res[botao.dataset.r] = (+ficha.res[botao.dataset.r] || 0) + 1;
          salvaFicha(ficha);
          return;
        }
        m.usos.u = Math.min(+m.usos.max, (+m.usos.u || 0) + 1);
        salvaFicha(ficha);
      };
    esperaContramagica(
      token,
      magia.nome,
      +magia.nv ? indice || +magia.nv : 0,
      () =>
        em((f, m) => {
          if (circulo === 'uso' || circulo === 'res') uso(f, m);
          COMBATE.mag = g;
          COMBATE.tpE = tipoEscolhido;
          COMBATE.cmA = marcarArea;
          conjuraMagia(i, circulo === 'uso' || circulo === 'res' ? 'free' : circulo, indice);
        }),
      dev =>
        em((ficha, magia) => {
          COMBATE.mag = COMBATE.tpE = null;
          if (circulo === 'uso' || circulo === 'res') uso(ficha, magia);
          if (!dev) {
            if (circulo === 'slot') ficha.slots[indice] = (+ficha.slots[indice] || 0) + 1;
            if (circulo === 'pact') ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
          }
          if (circulo === 'carga' && magia.def) {
            const y = (ficha.itens || []).find(x => x.n === magia.def.carga);
            if (y) y.cg = Math.max(0, (+y.cg || 0) - custoDaCarga(magia));
          }
          efeitosDeQuemAtacou(token, [], true);
          if (g && g.g) gastaAcao(g.g, token);
          salvaFicha(ficha);
          desenhaFicha();
          desenhaIniciativa();
        })
    );
  },
  /* Canalizar Divindade do clérigo: Centelha Divina (2024) e Expulsar Mortos-Vivos */
  centelha() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(ficha.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    abreJanela(
      `<h3>✨ Centelha Divina</h3><p class="mute" style="font-size:13px;margin:0 0 10px">${esc(R_.roll)} · alguém a até 9 m` +
        (SESSAO ? ' (marque o alvo no mapa; sem alvo, cura você)' : '') +
        `. Dano: Constituição CD ${8 + contas.pb + contas.m.sab} reduz à metade.</p>` +
        `<div class="row" style="gap:8px;flex-wrap:wrap">` +
        `<button class="btn pri" data-a="centelhaV" data-v="cura">✨ Curar</button>` +
        `<button class="btn" data-a="centelhaV" data-v="radiante">☀ Dano radiante</button>` +
        `<button class="btn" data-a="centelhaV" data-v="necrótico">💀 Dano necrótico</button></div>`
    );
  },
  expulsar() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      R_ = recursosDaFicha(ficha, contas).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(ficha.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + contas.pb + contas.m.sab,
      v14 = ficha.sis === '2014',
      token = SESSAO ? tokenDaFichaAberta() : null,
      cl = (ficha.classes.find(x => x.c === 'clerigo') || {}).n || 0,
      dest = v14 ? (cl >= 17 ? '4' : cl >= 14 ? '3' : cl >= 11 ? '2' : cl >= 8 ? '1' : cl >= 5 ? '1/2' : '') : '';
    const txt = v14
      ? 'Mortos-vivos a até 9 m que vejam ou ouçam você fazem SAB CD ' +
        cd +
        '; quem falha fica expulso por 1 minuto (foge e não chega perto; acaba se sofrer dano).' +
        (dest ? ' Quem falhar com ND ' + dest + ' ou menos é destruído.' : '')
      : 'Mortos-vivos à sua escolha a até 9 m fazem SAB CD ' +
        cd +
        '; quem falha fica Amedrontado e Incapacitado por 1 minuto (acaba se sofrer dano).' +
        (cl >= 5 ? ' Destruir Mortos-Vivos (5º): quem falhar também sofre ' + Math.max(1, contas.m.sab) + 'd8 radiante.' : '');
    if (!SESSAO || !token) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_c = (+g.res.canal_c || 0) + 1;
      });
      mostraRolagem({ label: '☀ Expulsar Mortos-Vivos', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== token.id);
    if (!al.length) {
      avisaNaMesa('Marque os mortos-vivos no mapa (a até 9 m).');
      return;
    }
    const lon = al.filter(t => quadradosEntre(token, t) * (+gradeDoMapa().m || 1.5) > 9);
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
      at: 'sab',
      cd,
      nome: 'Expulsar Mortos-Vivos',
      cond: v14 ? ['amedrontado'] : ['amedrontado', 'incapacitado'],
      ef: { src: token.id, ...(duracaoDoEfeito('1 minuto') || {}) },
      src: token.id
    });
    avisaNaMesa(txt);
  },
  /* Golpe Atordoante do monge (5º): 1 ponto, o alvo marcado faz CON */
  recupera(botao) {
    const ficha = fichaAberta();
    if (!ficha) return;
    const contas = calcula(ficha),
      recurso = recursosDaFicha(ficha, contas).find(x => x.id === botao.dataset.r),
      recarga = recurso && recargaDe(ficha, recurso);
    if (!recarga) return;
    if (recurso.max - (+(ficha.res || {})[recurso.id] || 0) <= 0) {
      avisaNaMesa('Já usado: volta no descanso longo.');
      return;
    }
    if (recarga.pact) {
      const P = contas.pact;
      if (!P || !(+ficha.pactUsed > 0)) {
        avisaNaMesa('Nenhum espaço de pacto gasto.');
        return;
      }
      const v = Math.min(+ficha.pactUsed, Math.ceil(P.q / 2));
      mudaFicha(g => {
        g.pactUsed = Math.max(0, (+g.pactUsed || 0) - v);
        g.res = g.res || {};
        g.res[recurso.id] = (+g.res[recurso.id] || 0) + 1;
      });
      mostraRolagem({ label: '✨ ' + recurso.n, total: '+' + v, det: esc('Recuperou ' + v + ' espaço(s) de pacto.'), mudo: true });
      return;
    }
    const gas = (contas.slots || []).map((q, j) => [j + 1, Math.min(q, +ficha.slots[j + 1] || 0)]).filter(([lv, u]) => u > 0 && lv <= recarga.max);
    if (!gas.length) {
      avisaNaMesa('Nenhum espaço gasto até o ' + recarga.max + 'º círculo.');
      return;
    }
    abreJanela(
      `<h3>${esc(recurso.n)}</h3>` +
        `<p class="mute" style="font-size:13px;margin:0 0 10px">Escolha espaços gastos que somem até ${recarga.orc} em círculos` +
        ` (nenhum acima do ${recarga.max}º).</p>` +
        gas
          .map(
            ([lv, u]) =>
              `<label class="row" style="gap:10px;margin:6px 0"><b style="min-width:80px">${lv}º círculo</b>` +
              `<input type="number" min="0" max="${u}" value="0" data-recl="${lv}" style="width:80px">` +
              `<small class="mute">${u} gasto(s)</small></label>`
          )
          .join('') +
        `<p id="rec-err" style="color:var(--acc);margin:6px 0 0"></p>` +
        `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="recuperaOk" data-r="${esc(recurso.id)}">Recuperar</button></div>`
    );
  },
  inata() {
    const ficha = fichaAberta();
    if (!ficha) return;
    if (ficha.inataOn) {
      mudaFicha(g => {
        g.inataOn = false;
      });
      return;
    }
    const c = calcula(ficha),
      R_ = recursosDaFicha(ficha, c).find(x => x.id === 'inata');
    if (!R_ || R_.max - (+(ficha.res || {}).inata || 0) <= 0) {
      if (feiticariaEncarnada(ficha)) return; // 2 Pontos de Feitiçaria (40-ficha/201)
      avisaNaMesa('Sem usos de Feitiçaria Inata.');
      return;
    }
    mudaFicha(g => {
      g.inataOn = true;
      g.res = g.res || {};
      g.res.inata = (+g.res.inata || 0) + 1;
    });
    mostraRolagem({
      label: '✨ Feitiçaria Inata',
      total: '1 min',
      det: 'Suas magias de feiticeiro: +1 na CD e vantagem nas jogadas de ataque. Desligue quando o minuto acabar.',
      mudo: true
    });
  },
  bidar() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const c = calcula(ficha),
      recurso = recursosDaFicha(ficha, c).find(x => x.id === 'insp');
    if (!recurso || recurso.max - (+(ficha.res || {}).insp || 0) <= 0) {
      avisaNaMesa('Sem Inspiração de Bardo.');
      return;
    }
    const token = tokenDaFichaAberta();
    if (!SESSAO || !token) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.insp = (+g.res.insp || 0) + 1;
      });
      mostraRolagem({
        label: '✨ Inspiração de Bardo',
        total: recurso.info,
        det: 'Diga ao aliado: ele soma ' + recurso.info + ' a um teste, ataque ou salvaguarda que fizer em breve.',
        mudo: true
      });
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== token.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o aliado que recebe a inspiração.');
      return;
    }
    if (quadradosEntre(token, al[0]) * (+gradeDoMapa().m || 1.5) > 18) {
      avisaNaMesa(infoDoToken(al[0]).nome + ' está a mais de 18 m.');
      return;
    }
    const go = () => {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.insp = (+g.res.insp || 0) + 1;
      });
      pedeCondicoes([al[0].id], [], 'Inspiração de Bardo', {
        src: token.id,
        bi: recurso.info,
        ...(duracaoDoEfeito(ficha.sis === '2014' ? '10 minutos' : '1 hora') || {})
      });
      avisaNaMesa('✨ ' + infoDoToken(al[0]).nome + ' recebeu Inspiração de Bardo (' + recurso.info + ').');
    };
    if (idDoTurnoAtual(token))
      pedeAcao(
        'bo',
        g => {
          gastaAcao(g, token);
          go();
        },
        { src: token }
      );
    else go();
  },
  /* Restauração Menor/Maior: escolheu a condição que sai (167-dissipar-reviver) */
  restaura(b) {
    fechaJanela();
    restauraCondicao(b.dataset.t, b.dataset.c, b.dataset.m);
  }
});
