/* ---- ações da ficha: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  fsis(b) {
    mudaFicha(f => (f.sis = b.dataset.v));
  },
  perpok(botao) {
    const escolha = escolhaDePericias;
    escolhaDePericias = null;
    if (botao.dataset.v === '1') {
      const ficha = fichaAberta();
      escolha.gs.forEach((g, i) =>
        (escolha.sel[i] || []).slice(0, g.q).forEach(k => {
          periciasDoNivel(ficha, k);
          if (k.startsWith('t:')) {
            ficha.ferr = ficha.ferr || {};
            ficha.ferr[k.slice(2)] = 2;
          } else ficha.skills[k] = g.t === 'prof' ? Math.max(1, ficha.skills[k] || 0) : 2;
        })
      );
      salvaFicha(ficha);
      desenhaFicha();
    }
    fechaJanela();
    if (escolha.depois) escolha.depois();
  },
  hbtalnovo() {
    talentoNovo = {
      nome: '',
      cat: (escolhaDeTalento && escolhaDeTalento.cats && escolhaDeTalento.cats[0]) || 'geral',
      a: '',
      r: '',
      sk: [],
      ini: false,
      pvn: 0,
      desl: 0,
      ca: 0,
      pas: 0
    };
    desenhaTalentoNovo();
  },
  hbtset(b) {
    const k = b.dataset.k;
    talentoNovo[k] = k === 'ini' ? !!b.dataset.v : +b.dataset.v;
    desenhaTalentoNovo();
  },
  hbtsk(b) {
    const k = b.dataset.v,
      i = talentoNovo.sk.indexOf(k);
    i < 0 ? talentoNovo.sk.push(k) : talentoNovo.sk.splice(i, 1);
    desenhaTalentoNovo();
  },
  hbtvoltar() {
    talentoNovo = null;
    desenhaEscolhaDeTalento();
  },
  hbtsalvar() {
    const talento = talentoNovo;
    if (!talento.nome.trim()) {
      const i = $('#hbt-n');
      i.style.borderColor = 'var(--acc)';
      i.focus();
      return;
    }
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tal',
      nome: talento.nome.trim(),
      cat: talento.cat,
      a: talento.a === 'todos' ? ['for', 'des', 'con', 'int', 'sab', 'car'] : talento.a ? [talento.a] : [],
      ini: !!talento.ini,
      pvn: +talento.pvn || 0,
      desl: +talento.desl || 0,
      ca: +talento.ca || 0,
      pas: +talento.pas || 0,
      sk: talento.sk.slice(),
      r: talento.r,
      updatedAt: Date.now()
    };
    gravaCriacoes();
    registraCriacoes();
    if (typeof enviaCriacao === 'function') enviaCriacao(id);
    talentoNovo = null;
    escolhaDeTalento.k = 'hb_' + id;
    desenhaEscolhaDeTalento();
  },
  tab(b) {
    abaDaFicha = b.dataset.v;
    desenhaFicha();
  },
  insp() {
    mudaFicha(f => (f.insp = !f.insp));
  },
  gest() {
    mudaFicha(f => {
      if (f.gest) delete f.gest;
      else f.gest = 1;
    });
  },
  attr(botao) {
    mudaFicha(ficha => {
      const a = botao.dataset.k;
      const old = calcula(ficha).pv;
      ficha.attr[a] = Math.max(1, Math.min(30, ficha.attr[a] + +botao.dataset.v));
      const nw = calcula(ficha).pv;
      if (nw > old) ficha.pv.atual += nw - old;
    });
  },
  save(b) {
    mudaFicha(f => (f.saves[b.dataset.v] = f.saves[b.dataset.v] ? 0 : 1));
  },
  skill(b) {
    mudaFicha(f => {
      const k = b.dataset.v;
      f.skills[k] = ((f.skills[k] || 0) + 1) % 3;
    });
  },
  idiadd() {
    const valor = $('#idi-s').value;
    if (valor === '__outro') {
      abreJanela(
        `<h3>Outro idioma</h3><div><label for="idi-n">Nome do idioma</label><input id="idi-n"></div>` +
          `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="idisalva">Adicionar</button></div>`
      );
      return;
    }
    mudaFicha(f => {
      if (!f.idiomas.includes(valor)) f.idiomas.push(valor);
    });
  },
  idirm(b) {
    mudaFicha(f => f.idiomas.splice(+b.dataset.v, 1));
  },
  feradd() {
    const valor = $('#fer-s').value;
    if (valor)
      mudaFicha(f => {
        f.ferr[valor] = f.ferr[valor] || 1;
      });
  },
  ferrm(b) {
    mudaFicha(f => {
      delete f.ferr[b.dataset.v];
    });
  },
  ferlv(b) {
    mudaFicha(f => {
      const k = b.dataset.v;
      f.ferr[k] = f.ferr[k] === 2 ? 1 : 2;
    });
  },
  ferr(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      k = botao.dataset.v,
      d = PROFS.FN[k] || [k, k, 'int'];
    rolaD20(d[1], ferramentaBonus(ficha, contas, k), {
      ...comVantagem(tokenDaFichaAberta(), 'chk', '', desvantagemDaArmadura(contas, (ficha.ferA || {})[k] || d[2])),
      ...minimoDoDragao(ficha, (ficha.ferA || {})[k] || d[2])
    });
  },
  chk(b) {
    const contas = calcula(fichaAberta()),
      a = b.dataset.v;
    rolaD20('Teste de ' + NOME_DO_ATRIBUTO[a], contas.m[a] + contas.it.chk, {
      ...comVantagem(tokenDaFichaAberta(), 'chk', a, desvantagemDaArmadura(contas, a)),
      ...minimoDoDragao(fichaAberta(), a)
    });
  },
  svr(b) {
    const contas = calcula(fichaAberta()),
      a = b.dataset.v,
      mf = minhaFicha(),
      AB = SESSAO && mf && fichaAberta() && mf.id === fichaAberta().id ? auraMinha() : { v: 0 };
    rolaD20(
      'Salvaguarda de ' + NOME_DO_ATRIBUTO[a] + (AB.v ? ' (' + AB.n + ' ' + comSinal(AB.v) + ')' : ''),
      contas.sv[a] + AB.v,
      comVantagem(tokenDaFichaAberta(), 'sv', a, desvantagemDaArmadura(contas, a))
    );
  },
  skr(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      k = botao.dataset.v,
      sa = (ficha.skA || {})[k] || (PERICIAS.find(x => x[0] === k) || [])[2];
    rolaD20(NOME_DA_PERICIA[k], contas.sk[k], {
      ...comVantagem(tokenDaFichaAberta(), 'chk', sa, desvantagemDaArmadura(contas, sa, k === 'furt' && contas.furtDes)),
      ...minimoDoDragao(ficha, sa)
    });
  },
  ini() {
    const f = fichaAberta(),
      c = calcula(f);
    rolaD20('Iniciativa', c.ini, comVantagem(tokenDaFichaAberta(), 'ini', '', { adv: c.iniVant, ...desvantagemDaArmadura(c, f.iniA || 'des') }));
  },
  atk(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      arma = ficha.armas[+botao.dataset.v],
      ataque = contaDoAtaque(ficha, arma, contas),
      sT = tokenDaFichaAberta();
    if (situacaoLigada(sT)) ataque.sit = 1;
    const extras = extrasDoAtaque(ficha, contas, arma, ataque);
    if (!municaoPode(ficha, arma, () => act.atk(botao))) return;
    if (!podeAgir(() => act.atk(botao))) return;
    if (!confirmaAtaque(alcanceDaArma(arma), tokenDaFichaAberta(), () => act.atk(botao))) return;
    if (!recargaPode(ficha, arma, () => act.atk(botao))) return;
    pedeAcao(
      'atk',
      g_ => {
        gastaAcao(g_);
        marcaRecarga(g_, ficha, arma);
        municaoGasta(ficha, arma);
        const BD = bonusAtaque(extras);
        if (extras.gAtk.length)
          setTimeout(() => {
            gastaDanoExtra(extras.gAtk);
            desligaDanoExtra(extras.offAtk);
          }, 0);
        const viaR = COMBATE.viaReac;
        COMBATE.viaReac = false;
        rolaD20('Ataque · ' + arma.nome + (BD.txt ? ' (' + BD.txt + ')' : '') + (viaR ? ' · ⚡ reação' : ''), ataque.hit + extras.hit + BD.v, {
          cbOk: true,
          ecoOk: true,
          src: (tokenDaFichaAberta() || {}).id,
          ...(ataque.sit ? { sitW: arma, sitF: ficha.id } : {}),
          ...(extras.adv ? { adv: true } : {}),
          ataque: true,
          alc: alcanceDaArma(arma),
          tipo: arma.tipo || '',
          crit: contas.crit,
          mst: maestriaAplicavel(ficha, arma, ataque, contas),
          after: {
            label: 'Dano · ' + arma.nome + (extras.labs.length ? ' + ' + extras.labs.join(' + ') : ''),
            expr: juntaDano(ataque.dmg, extras.e.concat(extras.cx ? [extras.cx] : [])),
            partes: [
              ...partesDoDano(extras.cx ? ataque.dmg + '+' + extras.cx : ataque.dmg, arma.tipo),
              ...extras.e.map((e, q) => [String(e).replace(/^\+/, ''), extras.et[q] || tiposDe(arma.tipo)[0] || arma.tipo || ''])
            ],
            fl: (itemFunciona(arma) && (+arma.bonus || bonusDeDanoDe(arma) || arma.fx) ? 'm' : '') + defesasIgnoradas(ficha, { w: arma }),
            gasta: extras.gasta,
            off: extras.off
          },
          ...(armaBase(arma) === 'Rede' ? redeExtra(ficha, contas) : {}),
          ...desvantagemDaArmadura(contas, ataque.a)
        });
      },
      { src: tokenDaFichaAberta() || undefined }
    );
  },
  dmg(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      arma = ficha.armas[+botao.dataset.v],
      k = contaDoAtaque(ficha, arma, contas),
      extras = extrasDoAtaque(ficha, contas, arma, k);
    rolaLivre('Dano · ' + arma.nome + (extras.labs.length ? ' + ' + extras.labs.join(' + ') : ''), juntaDano(k.dmg, extras.e));
    gastaDanoExtra(extras.gasta);
    desligaDanoExtra(extras.off);
  },
  atrtest() {
    const ficha = fichaAberta();
    if (!ficha) return;
    const sel = (id, cur, def, lab, auto) =>
      `<div><label for="${id.replace(':', '-')}">${esc(lab)}</label><select id="${id.replace(':', '-')}" data-sat="${id}">` +
      `<option value="">${auto || 'Padrão (' + NOME_DO_ATRIBUTO[def] + ')'}</option>` +
      ATRIBUTOS.map(a => `<option value="${a}"${cur === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
      `</select></div>`;
    const ws = (ficha.armas || [])
      .map((x, i) => sel('w:' + i, x.attr && x.attr !== 'auto' ? x.attr : '', 'for', x.nome, 'Automático (FOR, ou DES em acuidade/distância)'))
      .join('');
    const fs = Object.keys(ficha.ferr || {})
      .map(k => {
        const d = PROFS.FN[k] || [k, k, 'int'];
        return sel('fer:' + k, (ficha.ferA || {})[k] || '', d[2], d[1]);
      })
      .join('');
    abreJanela(
      `<h2>Atributos dos testes</h2>` +
        `<p class="mute" style="font-size:13px">Troque o atributo que cada teste usa (ex.: Intimidação com Força). O que` +
        ` estiver diferente do padrão fica em dourado na ficha. O atributo de conjuração fica na aba` +
        ` ${ehSw(fichaAberta()) ? 'Poderes' : 'Magias'}.</p>\n  <h3 style="margin-top:14px">Combate</h3>` +
        `<div class="f2">${sel('ini:x', ficha.iniA || '', 'des', 'Iniciativa')}` +
        `</div>${ws ? `<div class="f2">${ws}</div>` : ''}\n  <h3 style="margin-top:14px">Perícias</h3>` +
        `<p class="mute" style="font-size:13px">Em cada perícia: o atributo principal, um segundo atributo para somar (ex.:` +
        ` Clérigo com SAB + INT em Religião) e um bônus fixo.</p>` +
        `<div class="skxg"><span></span><b>Atributo</b><b>+ Atributo</b><b>+ Bônus</b>` +
        PERICIAS.map(([k, n, a]) => {
          const X = (ficha.skX || {})[k] || {};
          return (
            `<span>${esc(n)}</span><select id="sk-${k}" data-sat="sk:${k}" aria-label="Atributo de ${esc(n)}">` +
            `<option value="">Padrão (${NOME_DO_ATRIBUTO[a]})</option>` +
            ATRIBUTOS.map(x => `<option value="${x}"${(ficha.skA || {})[k] === x ? ' selected' : ''}>${NOME_DO_ATRIBUTO[x]}</option>`).join('') +
            `</select><select id="skx-${k}" data-sat="skx:${k}" aria-label="Atributo somado em ${esc(n)}">` +
            `<option value="">—</option>` +
            ATRIBUTOS.map(x => `<option value="${x}"${X.a === x ? ' selected' : ''}>+ ${NOME_DO_ATRIBUTO[x]}</option>`).join('') +
            `</select>` +
            `<input type="number" id="skb-${k}" data-sat="skb:${k}" value="${+X.b || ''}" placeholder="0"` +
            ` aria-label="Bônus fixo em ${esc(n)}">`
          );
        }).join('') +
        `</div>\n  ` +
        (fs ? `<h3 style="margin-top:14px">Ferramentas</h3><div class="f2">${fs}</div>` : '') +
        `\n  <div class="row" style="justify-content:space-between;margin-top:14px;gap:8px">` +
        `<button class="btn ghost" data-a="atrreset">Voltar tudo ao padrão</button>` +
        `<button class="btn pri" data-a="fechamodal">Pronto</button></div>`
    );
  },
  hpd() {
    const v0 = +leValorDePv();
    if (!v0) return;
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      tp0 = ($('#hpvt') || {}).value || '',
      rd = Math.min(v0, reducaoDeDano(ficha, contas) + (tp0 ? redPesada(ficha, contas, tp0) : 0)),
      tk0 = tokenDaFichaAberta(),
      reduzido = danoDepoisDasDefesas(tk0 ? defesasDoToken(tk0) : defesasDaFicha(ficha).filter(x => x.on), tp0, v0 - rd),
      valor = reduzido.v,
      tx0 = [
        v0 + (tp0 ? ' de ' + tp0 : ''),
        rd ? '− ' + rd + ' (' + esc(reducaoDeDano(ficha, contas) ? redNome(ficha) : 'Armadura pesada') + ')' : '',
        reduzido.txt ? esc(reduzido.txt) + ' → ' + valor : ''
      ]
        .filter(Boolean)
        .join(' · ');
    if (rd || reduzido.txt)
      setTimeout(() => {
        if (!ficha.conc || !valor) mostraRolagem({ label: 'Dano sofrido', total: '−' + valor, det: tx0 });
      }, 0);
    if (!valor) return;
    let avisoMorte = '';
    mudaFicha(ficha => {
      let resta = valor;
      if (ficha.protArc) {
        const P = protecaoArcanaAbsorve(ficha, calcula(ficha), { v: resta, txt: '' });
        if (P.txt) setTimeout(() => avisaNaMesa('🛡 ' + P.txt + '.'), 0);
        resta = P.v;
      }
      const t = Math.min(+ficha.pv.temp || 0, resta);
      ficha.pv.temp = (+ficha.pv.temp || 0) - t;
      resta -= t;
      const jaCaido = ficha.pv.atual <= 0,
        S0 = SESSAO && ficha.pv.atual > 0 && resta >= ficha.pv.atual && efeitoSalva0(tk0);
      if (S0) efeitoSalvou(tk0, S0);
      const sobra = resta - ficha.pv.atual; // o que passa de 0 PV
      ficha.pv.atual = Math.max(S0 ? 1 : 0, ficha.pv.atual - resta);
      if (ficha.pv.atual === 0 && ficha.conc) ficha.conc = '';
      if (!resta || S0 || ehCpr(ficha)) return;
      ficha.morte = ficha.morte || { s: 0, f: 0 };
      // regras de dano com 0 PV: o que sobra igual ou maior que o máximo de PV mata na hora; dano já caído conta uma falha
      if (!jaCaido && sobra >= calcula(ficha).pv) {
        ficha.morte.f = 3;
        avisoMorte = 'O dano que passou de 0 PV é igual ou maior que o máximo de PV: morte instantânea.';
      } else if (jaCaido) {
        ficha.morte.f = Math.min(3, (+ficha.morte.f || 0) + 1);
        avisoMorte = 'Dano com 0 PV conta uma falha no teste contra a morte (um acerto crítico conta duas).';
      }
    });
    if (avisoMorte) setTimeout(() => mostraRolagem({ label: 'Dano sofrido', total: '−' + valor, det: avisoMorte }), 0);
    const f = fichaAberta();
    if (f.conc && !temTalento(f, ['de_ferro'])) {
      const dc = Math.min(30, Math.max(10, Math.floor(valor / 2)));
      mostraRolagem({
        label: 'Dano sofrido',
        total: '−' + valor,
        det: (rd || reduzido.txt ? tx0 + ' · ' : '') + 'Concentrando em ' + esc(f.conc),
        after: { kind: 'conc', dc }
      });
    }
  },
  hpc() {
    const v = +leValorDePv();
    if (!v) return;
    mudaFicha(f => {
      f.pv.atual = Math.min(calcula(f).pv, f.pv.atual + v);
      if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
    });
  },
  hpt() {
    const v = +leValorDePv();
    if (!v) return;
    let g;
    mudaFicha(f => {
      g = ganhaPvTemporario(f, v, '');
    });
    mostraRolagem({ label: 'PV temporários', total: g.ok ? '+' + v : '=' + g.a, det: g.txt });
  },
  morte(botao) {
    mudaFicha(f => {
      const k = botao.dataset.k,
        i = +botao.dataset.v;
      f.morte[k] = f.morte[k] === i + 1 ? i : i + 1;
    });
  },
  rmorte() {
    if (tokenDaFichaAberta()) {
      morteRola();
      return;
    }
    const mv = juntaVantagem(vantagemDaEspecie(fichaAberta(), { v: [], d: [] }), modoDoD20 === 1, modoDoD20 === -1),
      r1 = sorteiaFace(20),
      natural = mv ? Math[mv > 0 ? 'max' : 'min'](r1, sorteiaFace(20)) : r1;
    mudaFicha(f => {
      if (natural === 20) {
        f.pv.atual = 1;
        f.morte = { s: 0, f: 0 };
      } else if (natural === 1) f.morte.f = Math.min(3, f.morte.f + 2);
      else if (natural >= 10) f.morte.s = Math.min(3, f.morte.s + 1);
      else f.morte.f = Math.min(3, f.morte.f + 1);
    });
    mostraRolagem({
      label: 'Teste contra a morte',
      total: natural,
      det: natural === 20 ? 'Recupera 1 PV!' : natural === 1 ? 'Duas falhas' : natural >= 10 ? 'Sucesso' : 'Falha',
      nat: natural
    });
  },
  hd(b) {
    const ficha = fichaAberta(),
      i = +b.dataset.v,
      contas = calcula(ficha),
      d = CLASSES[ficha.classes[i].c].d;
    const r = (tracosDe(ficha) || {}).hd ? { total: d, det: 'máximo de d' + d + ' (Cura Troll)' } : rolaExpressao('1d' + d);
    const hx = (tracosDe(ficha) || {}).hdx || 0,
      heal = Math.max(0, r.total + contas.m.con + hx);
    mudaFicha(x => {
      x.hd[i] = (+x.hd[i] || 0) + 1;
      x.pv.atual = Math.min(contas.pv, x.pv.atual + heal);
    });
    mostraRolagem({
      label: 'Dado de vida (cura)',
      total: heal,
      det: r.det + ' ' + comSinal(contas.m.con) + ' CON' + (hx ? ' +' + hx + ' ' + especieDe(ficha).n : '')
    });
  },
  curto() {
    mudaFicha(ficha => {
      swDescanso(ficha, 'curto');
      {
        const r = { ...(ficha.rx || {}) };
        ['implac', 'golpe', 'fanat'].forEach(k => delete r[k]);
        if (ficha.sis === '2014') delete r.sombrio;
        ficha.rx = r;
      }
      ficha.pactUsed = 0;
      poderesDosItens(ficha).forEach(({ p }) => {
        if (p.rest === 'curto') delete ficha.res['ip_' + p.id];
      });
      (ficha.magias || []).forEach(m => {
        if (m.usos && m.usos.r === 'curto') m.usos.u = 0;
      });
      recursosDaFicha(ficha, calcula(ficha)).forEach(r => {
        if (r.rest === 'curto' || r.rest === 'combate') ficha.res[r.id] = 0;
        else if (r.rest === 'curto1') ficha.res[r.id] = Math.max(0, (+ficha.res[r.id] || 0) - 1);
      });
    });
    mostraAviso('Descanso curto: espaços de pacto e recursos de descanso curto recuperados. Gaste dados de vida para curar.');
    liderInspirador(); // 40-ficha/065
  },
  longo() {
    mudaFicha(ficha => {
      swDescanso(ficha, 'longo');
      pressagioRola(ficha); // Presságio (40-ficha/192)
      ficha.rx = {};
      (ficha.magias || []).forEach(m => {
        if (m.usos && ['curto', 'longo', 'dia'].includes(m.usos.r || 'longo')) m.usos.u = 0;
      });
      delete ficha.pv.auxilio; // o Auxílio dura 8 horas (40-ficha/196)
      ficha.pv.atual = calcula(ficha).pv;
      ficha.pv.temp = 0;
      ficha.slots = {};
      ficha.pactUsed = 0;
      ficha.hd = dadosDeVidaAposDescanso(ficha);
      ficha.morte = { s: 0, f: 0 };
      {
        const g = {};
        poderesDosItens(ficha).forEach(({ p }) => {
          const k = 'ip_' + p.id;
          if (p.rest === 'nunca' && ficha.res[k]) g[k] = ficha.res[k];
        });
        recursosDaFicha(ficha, calcula(ficha)).forEach(r => {
          if (r.rest === 'nunca' && ficha.res[r.id]) g[r.id] = ficha.res[r.id];
        });
        ficha.res = g;
      }
      ficha.conc = '';
      fimDeCombateNaFicha(ficha); // Fúria, Arma Sagrada e Voto de Inimizade não passam do descanso longo
      ficha.inataOn = false;
      ficha.protArc = false;
      if (ficha.estrela) poeConstelacao(ficha, ''); // a Forma Estrelada dura 10 minutos // a Proteção Arcana do abjurador some no descanso longo e volta ao conjurar uma abjuração
    });
    if (SESSAO && MAPA.toks) {
      const fid = (fichaAberta() || {}).id;
      MAPA.toks.forEach(t => {
        if (t.dados && t.dados.corcelDe === fid && t.dados.corUso && podeMexerNoToken(t)) salvaDadosDoToken(t, { corUso: 0 });
      });
    }
    exaustaoAposDescansoLongo();
    liderInspirador();
    mostraAviso('Descanso longo: PV, dados de vida, magias e recursos restaurados.');
  },
  lvl() {
    const ficha = fichaAberta();
    if (calcula(ficha).lvl >= nivelMaximo(ficha)) return;
    subidaDeNivel = {
      ci: 0,
      nc: Object.keys(CLASSES).find(k => !ficha.classes.some(x => x.c === k) && especieLiberada(ficha, CLASSES[k])), // a mesma lista da tela (sem classes de outro mundo)
      hp: regraMeuNivel(ficha) !== null && regrasDaMesa().pv === 'rolar' ? 'rolar' : 'media',
      roll: null,
      sk: '',
      subTxt: '',
      asi: '2',
      a1: 'for',
      a2: 'des',
      tal: '',
      tal2: '',
      epA: 'for',
      err: ''
    };
    const pri = {};
    ficha.classes.forEach((x, i) => (pri[i] = x));
    const m = calcula(ficha).m;
    subidaDeNivel.a1 = ATRIBUTOS.reduce((b, a) => (m[a] > m[b] ? a : b), 'for');
    subidaDeNivel.a2 = ATRIBUTOS.find(a => a !== subidaDeNivel.a1);
    subidaDeNivel.epA = subidaDeNivel.a1;
    desenhaSubida();
  },
  luset(b) {
    subidaDeNivel[b.dataset.k] = b.dataset.v;
    subidaDeNivel.err = '';
    desenhaSubida();
  },
  luroll(b) {
    subidaDeNivel.roll = sorteiaFace(+b.dataset.v);
    desenhaSubida();
  },
  luok() {
    aplicaSubida();
  },
  lvldesce() {
    const ficha = fichaAberta(),
      h = (ficha.nvh || []).slice(-1)[0];
    if (calcula(ficha).lvl < 2) return;
    let ci = h ? ficha.classes.findIndex(x => x.c === h.c && +x.n === +h.n) : -1;
    if (ci < 0) ci = ficha.classes.length - 1;
    descidaDeNivel = { ci, fica: [], as: '', a1: 'for', a2: 'des', mag: true };
    desenhaDescida();
  },
  ldok() {
    const ficha = fichaAberta(),
      bk = JSON.stringify(ficha),
      I = descidaInfo(ficha, descidaDeNivel.ci),
      c = descidaAplica(ficha, { ...descidaDeNivel, at: descidaAt(I) }),
      id = ficha.id;
    descidaDeNivel = null;
    salvaFicha(ficha);
    fechaJanela();
    desenhaFicha();
    desfaz('Desceu para o nível ' + c.lvl + '.', () => {
      const o = JSON.parse(bk);
      Object.keys(fichas[id]).forEach(k => {
        if (!(k in o)) delete fichas[id][k];
      });
      Object.assign(fichas[id], o);
      salvaFicha(fichas[id]);
      if (view === 'ficha') desenhaFicha();
    });
  },
  escsub(b) {
    escSub(+b.dataset.v);
  },
  setsub(b) {
    const i = +b.dataset.k,
      k = b.dataset.v,
      t = k === 'custom' ? $('#subtxt').value.trim() || 'Homebrew' : '';
    fechaJanela();
    mudaFicha(f => {
      const x = f.classes[i];
      x.sk = k;
      x.sub = nomeDaSubclasse(x.c, k, t);
    });
    abaDaFicha = 'carac';
    desenhaFicha();
  },
  res(botao) {
    mudaFicha(f => {
      const k = botao.dataset.k,
        j = +botao.dataset.v,
        u = +(f.res[k] || 0);
      f.res[k] = j < u ? j : j + 1;
    });
  },
  resq(botao) {
    mudaFicha(ficha => {
      const r = recursosDaFicha(ficha, calcula(ficha)).find(x => x.id === botao.dataset.k);
      if (!r) return;
      ficha.res[r.id] = Math.max(0, Math.min(r.max, (+ficha.res[r.id] || 0) + +botao.dataset.v));
    });
  },
  resroll(botao) {
    const id = botao.dataset.r,
      ac = RECURSOS_DE_USAR[id],
      ficha = fichaAberta();
    if (!ac || !ficha || soLeitura) {
      rolaLivre(botao.dataset.l, botao.dataset.k);
      return;
    }
    const contas = calcula(ficha),
      recurso = recursosDaFicha(ficha, contas).find(x => x.id === id);
    if (!recurso || recurso.max - (+(ficha.res || {})[id] || 0) <= 0) {
      avisaNaMesa('Sem usos de ' + (recurso ? recurso.n : 'recurso') + ' até o descanso.');
      return;
    }
    const rolagem = rolaExpressao(botao.dataset.k),
      valor = Math.max(0, rolagem.total),
      token = SESSAO ? tokenDaFichaAberta() : null;
    mudaFicha(g => {
      g.res = g.res || {};
      g.res[id] = (+g.res[id] || 0) + 1;
    });
    if (token && ac.eco && idDoTurnoAtual(token)) gastaAcao(ac.eco, token);
    if (ac.k === 'cura') {
      if (token) danoAplica(token.id, valor, '', ficha.nome, true);
      else
        mudaFicha(g => {
          g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + valor);
        });
    } else if (ac.k === 'temp') {
      mudaFicha(g => {
        ganhaPvTemporario(g, valor, recurso.n);
      });
    }
    mostraRolagem({
      label: (ac.ic || '') + ' ' + recurso.n,
      total: ac.k === 'temp' ? '+' + valor + ' temp.' : '+' + valor,
      det: esc(rolagem.det || botao.dataset.k) + (ac.tx ? ' · ' + esc(ac.tx(ficha)) : ''),
      mudo: true
    });
  },
  ferem(botao) {
    mudaFicha(f => {
      f.fe = f.fe || {};
      f.fe[botao.dataset.k] = { ...(f.fe[botao.dataset.k] || {}), off: 1 };
    });
    caracteristicaAvisaRemove(botao.dataset.n);
  },
  ftpick() {
    abreEscolhaDeTalento({});
  },
  ftsel(b) {
    escolhaDeTalento.k = b.dataset.v;
    escolhaDeTalento.sk = [];
    escolhaDeTalento.ex = '';
    escolhaDeTalento.a = '';
    desenhaEscolhaDeTalento();
  },
  ftback() {
    escolhaDeTalento.k = null;
    desenhaEscolhaDeTalento();
  },
  ftset(b) {
    escolhaDeTalento[b.dataset.k] = b.dataset.v;
    desenhaEscolhaDeTalento();
  },
  ftsk(b) {
    const k = b.dataset.v,
      i = escolhaDeTalento.sk.indexOf(k);
    i < 0 ? escolhaDeTalento.sk.push(k) : escolhaDeTalento.sk.splice(i, 1);
    if (escolhaDeTalento.ex === k) escolhaDeTalento.ex = '';
    desenhaEscolhaDeTalento();
  },
  ftok() {
    const o = escolhaDeTalento;
    fechaJanela();
    mudaFicha(f => adicionaTalento(f, o.k, { src: o.src, a: o.a, sk: o.sk, ex: o.ex, ab: o.ab }));
    abaDaFicha = 'carac';
    desenhaFicha();
  },
  ftrm(b) {
    mudaFicha(f => tiraTalento(f, +b.dataset.v));
  },
  psipick(b) {
    psionicoEscolhe(b.dataset.v);
  },
  formaentrar(b) {
    const i = +b.dataset.v,
      besta = window.BESTAS[i],
      ficha = fichaAberta();
    if (!ficha || !besta) return;
    const R_ = recursosDaFicha(ficha, calcula(ficha)).find(x => x.id === 'forma'),
      ja = !!ficha.forma;
    if (!ja && R_ && R_.max - (+(ficha.res || {}).forma || 0) <= 0) {
      avisaNaMesa('Sem usos de Forma Selvagem até o descanso.');
      return;
    }
    mudaFicha(ficha => {
      const L = formaLimite(ficha);
      ficha.forma = { i, pv: besta[4] };
      if (!ja) {
        ficha.res = ficha.res || {};
        ficha.res.forma = (+ficha.res.forma || 0) + 1;
        if (L && L.temp) ganhaPvTemporario(ficha, L.temp, 'Forma Selvagem');
      }
    });
    formaNoToken(fichaAberta(), besta);
    mostraRolagem({
      label: 'Forma Selvagem',
      total: '✓',
      det: 'Agora em forma de ' + esc(besta[0]) + ' (CA ' + besta[3] + (fichaAberta().sis === '2014' ? ', ' + besta[4] + ' PV da fera' : '') + ').'
    });
  },
  formasair(b) {
    mudaFicha(f => {
      f.forma = null;
    });
    formaNoToken(fichaAberta(), null);
  },
  formapv(botao) {
    mudaFicha(f => {
      if (!f.forma) return;
      const B = window.BESTAS[f.forma.i];
      f.forma.pv = Math.max(0, Math.min(B[4], f.forma.pv + +botao.dataset.v));
      if (f.forma.pv === 0) {
        f.forma = null;
        setTimeout(() => formaNoToken(fichaAberta(), null), 0);
        mostraRolagem({ label: 'Forma Selvagem', total: '0', det: 'A forma caiu a 0 PV: você volta ao normal.' });
      }
    });
  },
  bestatk(b) {
    const B = window.BESTAS[+b.dataset.v],
      [nome, bo, dm] = B[13][+b.dataset.k].split('|'),
      m = dm.match(/^(\d+d\d+(?:[+-]\d+)?|\d+)/);
    rolaD20(B[0] + ' · ' + nome, +bo, {
      crit: 20,
      ...(SESSAO && tokenDaFichaAberta()
        ? { ataque: true, src: tokenDaFichaAberta().id, alc: { t: 'cac', n: 1.5 }, tipo: (dm.match(/cortante|perfurante|concussão/) || [''])[0] }
        : {}),
      after: m ? { label: 'Dano · ' + nome, expr: m[1] } : null
    });
  },
  manpick(b) {
    manobraEscolhe(b.dataset.v);
  },
  escpick(b) {
    abreEscolha(b.dataset.g);
  },
  escadd(b) {
    const ficha = fichaAberta(),
      g = b.dataset.g,
      it = escGrupos(ficha).find(x => x.g.id === g);
    ficha.esc = ficha.esc || {};
    const a = (ficha.esc[g] = ficha.esc[g] || []);
    if (it && a.length >= it.max) {
      mostraRolagem({ label: it.g.n, total: '—', det: 'Limite de ' + it.max + ' no seu nível.' });
      return;
    }
    if (!a.includes(b.dataset.v)) a.push(b.dataset.v);
    salvaFicha(ficha);
    fechaJanela();
    desenhaFicha();
  },
  escdel(b) {
    const ficha = fichaAberta(),
      a = (ficha.esc || {})[b.dataset.g] || [];
    ficha.esc[b.dataset.g] = a.filter(x => x !== b.dataset.v);
    salvaFicha(ficha);
    desenhaFicha();
  },
  escroll(botao) {
    const ficha = fichaAberta(),
      g = window.ESC.G.find(x => x.id === botao.dataset.g),
      o = g && g.o.find(x => x[0] === botao.dataset.v);
    if (!o) return;
    let e = o[4].roll;
    if (g.id === 'tiros' && +(ficha.classes.find(x => x.c === 'guerreiro') || {}).n >= 18) e = multiplicaDados(e, 2);
    const r = rolaExpressao(e);
    mostraRolagem({ label: o[1], total: r.total, det: r.det });
  },
  fichamais(botao) {
    // repete o que a linha de botões oferece agora: some o que não existe, e na ficha só de leitura o que está desligado
    const topo = botao.closest('.sum');
    const itens = [
      ['lvl', topo.querySelector('[data-a=lvl]')?.textContent.replace('⬆', '').trim()],
      ['lvldesce', 'Descer de nível'],
      ['flabre', 'Resumo da ficha'],
      ['dicas', PERFIL.dicas ? 'Esconder dicas' : 'Mostrar dicas']
    ].filter(([acao]) => topo.querySelector(`[data-a=${acao}]:not(:disabled)`));
    abreMenu(
      botao,
      itens.map(([acao, texto]) => ({ acao, texto }))
    );
  },
  fbmais(botao) {
    const elemento = $('.fbmais');
    if (!elemento) return;
    elemento.hidden = !elemento.hidden;
    botao.setAttribute('aria-expanded', String(!elemento.hidden));
  },
  invpick() {
    invocacaoEscolhe();
  },
  invadd(botao) {
    const ficha = fichaAberta(),
      bx = classeDeBruxo(ficha),
      max = window.INV_N(ficha.sis, +bx.n);
    ficha.inv = ficha.inv || [];
    if (ficha.inv.length >= max) {
      mostraRolagem({ label: 'Invocações', total: '—', det: 'Limite de ' + max + ' no seu nível. Remova uma para escolher outra.' });
      return;
    }
    let k = botao.dataset.v;
    if (ficha.inv.some(z => z.split('#')[0] === k)) k += '#' + uid();
    ficha.inv.push(k);
    salvaFicha(ficha);
    fechaJanela();
    desenhaFicha();
  },
  invdel(b) {
    const f = fichaAberta();
    f.inv.splice(+b.dataset.v, 1);
    salvaFicha(f);
    desenhaFicha();
  },
  setpacto(b) {
    const f = fichaAberta();
    f.pacto = f.pacto === b.dataset.v ? '' : b.dataset.v;
    salvaFicha(f);
    desenhaFicha();
  },
  setface(b) {
    const f = fichaAberta();
    f.face = b.dataset.v;
    salvaFicha(f);
    desenhaFicha();
  },
  petpick() {
    petiscoEscolhe();
  },
  petadd(botao) {
    const ficha = fichaAberta(),
      petiscos = contaDosPetiscos(ficha);
    ficha.pet = ficha.pet || [];
    if (ficha.pet.length >= petiscos.known) {
      mostraRolagem({ label: 'Petiscos', total: '—', det: 'Você já conhece ' + petiscos.known + '. Esqueça um para aprender outro.' });
      return;
    }
    ficha.pet.push(botao.dataset.v);
    salvaFicha(ficha);
    fechaJanela();
    desenhaFicha();
  },
  petdel(b) {
    const f = fichaAberta();
    f.pet = (f.pet || []).filter(x => x !== b.dataset.v);
    salvaFicha(f);
    desenhaFicha();
  },
  petuse(b) {
    usaPetisco(b.dataset.v);
  },
  mcest(b) {
    const f = fichaAberta();
    masmorraEstilo(f, calcula(f), b.dataset.v);
  },
  mcteste() {
    const f = fichaAberta(),
      c = calcula(f),
      sb = c.sv ? c.sv.sab : c.m.sab,
      r = rolaExpressao('1d20' + (sb >= 0 ? '+' : '') + sb);
    mostraRolagem({ label: 'Teste de estresse (SAB)', total: r.total, det: r.det + ' · na falha, ganhe o estresse do evento' });
  },
  mcafl() {
    const ficha = fichaAberta(),
      masmorra = masmorraDe(ficha);
    if (masmorra.afl.length >= 3) {
      mostraRolagem({ label: 'Surto mental', total: '!', det: 'Mais de 3 aflições: o personagem fica catatônico.' });
    }
    let dado,
      aflicao,
      i = 0;
    do {
      dado = 1 + Math.floor(Math.random() * 100);
      aflicao = MASMORRAS_CRUEIS.afl.find(x => dado <= x[0]);
      i++;
    } while (masmorra.afl.includes(aflicao[1]) && i < 50);
    masmorra.afl.push(aflicao[1]);
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({
      label: 'Aflição',
      total: dado,
      det:
        aflicao[1] +
        ' · ' +
        Object.entries(aflicao[2])
          .map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + SIGLA_DO_ATRIBUTO[k])
          .join(', ')
    });
  },
  mcafldel(botao) {
    const ficha = fichaAberta(),
      m = masmorraDe(ficha);
    m.afl.splice(+botao.dataset.v, 1);
    salvaFicha(ficha);
    desenhaFicha();
  },
  mccura() {
    const ficha = fichaAberta(),
      masmorra = masmorraDe(ficha),
      dado = 1 + Math.floor(Math.random() * 20);
    let det;
    if (dado === 1) {
      det = 'Falha crítica: ganhe uma nova aflição.';
    } else if (dado < 10) det = 'Falha: a aflição continua.';
    else if (dado < 20) {
      masmorra.afl.pop();
      det = 'Sucesso: a última aflição foi curada.';
    } else {
      masmorra.afl = [];
      masmorra.est = 0;
      det = 'Sucesso crítico: todas as aflições e o estresse somem.';
    }
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({ label: 'Remoção de aflição', total: dado, det: det + ' · 1 tentativa por semana' });
  },
  mcfer() {
    const ficha = fichaAberta(),
      masmorra = masmorraDe(ficha),
      d = Math.floor(Math.random() * 6),
      ex = masmorra.fer.find(w => w.a === d);
    if (ex) {
      ex.s = Math.min(3, ex.s + 1);
      ex.t = false;
    } else masmorra.fer.push({ a: d, s: 0, t: false });
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({ label: 'Ferida persistente', total: d + 1, det: MASMORRAS_CRUEIS.fer[d][0] + (ex ? ' · a ferida reabre e piora' : ' · ferida menor') });
  },
  mcfertrat(b) {
    const ficha = fichaAberta(),
      w = masmorraDe(ficha).fer[+b.dataset.v];
    w.t = true;
    salvaFicha(ficha);
    desenhaFicha();
  },
  mcfercic(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      masmorra = masmorraDe(ficha),
      i = +botao.dataset.v,
      ferida = masmorra.fer[i],
      dc = 10 + 5 * ferida.s,
      rolagem = rolaExpressao('1d20' + (contas.m.con >= 0 ? '+' : '') + contas.m.con),
      ok = rolagem.total >= dc;
    if (ok) {
      if (ferida.s === 0) masmorra.fer.splice(i, 1);
      else {
        ferida.s--;
      }
    }
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({
      label: 'Cicatrizar (' + MASMORRAS_CRUEIS.fer[ferida.a][0] + ')',
      total: rolagem.total,
      det: rolagem.det + ' · CD ' + dc + (ok ? ' · melhora um passo' : ' · sem melhora')
    });
  },
  mcles() {
    const ficha = fichaAberta(),
      m = masmorraDe(ficha),
      d = Math.floor(Math.random() * 10);
    m.les.push(MASMORRAS_CRUEIS.les[d]);
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({ label: 'Lesão permanente', total: d + 1, det: MASMORRAS_CRUEIS.les[d] });
  },
  mclesdel(botao) {
    const ficha = fichaAberta(),
      m = masmorraDe(ficha);
    m.les.splice(+botao.dataset.v, 1);
    salvaFicha(ficha);
    desenhaFicha();
  },
  mcdef() {
    const f = fichaAberta(),
      contas = calcula(f),
      ab = +(document.getElementById('mc-atk').value || 0),
      cd = 22 + ab,
      d = 1 + Math.floor(Math.random() * 20),
      t = d + contas.ca;
    mostraRolagem({
      label: 'Defesa ativa · CD ' + cd,
      total: t,
      det: 'd20 (' + d + ') + CA ' + contas.ca + ' · ' + (d === 1 ? 'acerto crítico!' : t >= cd ? 'evitou o ataque' : 'foi atingido')
    });
<<<<<<< HEAD
  },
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
  ljadd(botao) {
    const produto = itensDaLoja().find(y => y.id === botao.dataset.v);
    if (!produto) return;
    const L = LOJA.cesta.find(l => l.id === produto.id && !produto.base);
    if (L) L.q++;
    else {
      const bw = produto.base === 'w' ? 17 : produto.base === 'a' ? 'malha' : null;
      LOJA.cesta.push({
        id: produto.id,
        n: produto.n,
        q: 1,
        base: produto.base || '',
        b: bw,
        pr: produto.pr + (produto.base === 'w' ? PRECO_ARMAS[ARMAS_DND[17][0]] || 0 : produto.base === 'a' ? PRECO_ARMADURAS.malha || 0 : 0)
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
    const TIPO = /^(celestial|corruptor|morto-vivo|enxame de mortos-vivos)/i,
      ach = [...MAPA.toks.values()]
        .filter(
          t =>
            t.id !== token.id && !(t.oculto && !SESSAO.souMestre) && t.dados && t.dados.mon && TIPO.test(t.dados.mon.tipoM || '') && metrosEntre(token, t) <= 18
        )
        .sort((a, b) => metrosEntre(token, a) - metrosEntre(token, b));
    ach.forEach(t => {
      try {
        mostraPing({ x: t.x, y: t.y, n: 'Sentido Divino', c: '#f5c542' });
      } catch (e) {}
    });
    mostraRolagem({
      label: '✦ Sentido Divino',
      total: ach.length ? String(ach.length) : 'nada',
      det:
        (ach.length
          ? ach
              .map(t => `<b>${esc(nomeVisto(t))}</b> (${esc(String(t.dados.mon.tipoM).split(' (')[0].toLowerCase())}, ${Math.round(metrosEntre(token, t))} m)`)
              .join(' · ') + `<br>`
          : 'Nenhum celestial, corruptor ou morto-vivo a até 18 m.<br>') +
        `<span class="mute">${esc(txt)} Quem estiver atrás de cobertura total não aparece: o mestre confere.</span>`,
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
    rolaD20('Ataque mágico · ' + botao.dataset.l, +botao.dataset.v, { ataque: true, cbOk: true, eco: 'ac', fxMag: true, src: (tokenDaFichaAberta() || {}).id });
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
      f.magias.splice(i, 1);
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
    mudaFicha(f => {
      const m = f.magias[+b.dataset.v];
      m.prep = !m.prep;
    });
  },
  rmmag(b) {
    mudaFicha(f => f.magias.splice(+b.dataset.v, 1));
  },
  rmclasse(b) {
    mudaFicha(f => {
      f.classes.splice(+b.dataset.v, 1);
      f.hd = {};
    });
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
    const rolagem = rolaExpressao(quantos + 'd' + cfg.lado),
      v = Math.max(0, rolagem.total);
    fechaJanela();
    gastaUsos(id, quantos);
    curaNoAlvo(ficha, contas, alvo, v);
    mostraRolagem({
      label: '✨ ' + recurso.n.replace(/ \(d\d+\)$/, '') + (alvo && alvo !== token ? ' · ' + infoDoToken(alvo).nome : ''),
      total: '+' + v,
      det: esc(rolagem.det || quantos + 'd' + cfg.lado) + ' · restam ' + (resta - quantos),
      mudo: true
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
    mudaFicha(ficha => {
      if (!trocando) {
        ficha.res = ficha.res || {};
        ficha.res.forma = (+ficha.res.forma || 0) + 1;
      }
      poeConstelacao(ficha, k);
    });
    avisaNaMesa('✨ Forma Estrelada: ' + CONSTELACOES[k].n + '. ' + CONSTELACOES[k].t);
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
=======
>>>>>>> 6864ede (Ações da mesa e da ficha em arquivos por assunto)
  }
});
