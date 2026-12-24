/* ---- ações da ficha: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  fsis(b) {
    mudaFicha(f => (f.sis = b.dataset.v));
  },
  perpok(b) {
    const p = escolhaDePericias;
    escolhaDePericias = null;
    if (b.dataset.v === '1') {
      const f = fichaAberta();
      p.gs.forEach((g, i) =>
        (p.sel[i] || []).slice(0, g.q).forEach(k => {
          periciasDoNivel(f, k);
          if (k.startsWith('t:')) {
            f.ferr = f.ferr || {};
            f.ferr[k.slice(2)] = 2;
          } else f.skills[k] = g.t === 'prof' ? Math.max(1, f.skills[k] || 0) : 2;
        })
      );
      salvaFicha(f);
      desenhaFicha();
    }
    fechaJanela();
    if (p.depois) p.depois();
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
    const T = talentoNovo;
    if (!T.nome.trim()) {
      const i = $('#hbt-n');
      i.style.borderColor = 'var(--acc)';
      i.focus();
      return;
    }
    const id = uid();
    CRIACOES[id] = {
      id,
      tipo: 'tal',
      nome: T.nome.trim(),
      cat: T.cat,
      a: T.a === 'todos' ? ['for', 'des', 'con', 'int', 'sab', 'car'] : T.a ? [T.a] : [],
      ini: !!T.ini,
      pvn: +T.pvn || 0,
      desl: +T.desl || 0,
      ca: +T.ca || 0,
      pas: +T.pas || 0,
      sk: T.sk.slice(),
      r: T.r,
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
  attr(b) {
    mudaFicha(f => {
      const a = b.dataset.k;
      const old = calcula(f).pv;
      f.attr[a] = Math.max(1, Math.min(30, f.attr[a] + +b.dataset.v));
      const nw = calcula(f).pv;
      if (nw > old) f.pv.atual += nw - old;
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
    const v = $('#idi-s').value;
    if (v === '__outro') {
      abreJanela(
        `<h3>Outro idioma</h3><div><label for="idi-n">Nome do idioma</label><input id="idi-n"></div><div class="row" style="justify-content:flex-end;margin-top:12px">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="idisalva">Adicionar</button>` +
          `</div>`
      );
      return;
    }
    mudaFicha(f => {
      if (!f.idiomas.includes(v)) f.idiomas.push(v);
    });
  },
  idirm(b) {
    mudaFicha(f => f.idiomas.splice(+b.dataset.v, 1));
  },
  feradd() {
    const k = $('#fer-s').value;
    if (k)
      mudaFicha(f => {
        f.ferr[k] = f.ferr[k] || 1;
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
  ferr(b) {
    const f = fichaAberta(),
      c = calcula(f),
      k = b.dataset.v,
      d = PROFS.FN[k] || [k, k, 'int'];
    rolaD20(d[1], ferramentaBonus(f, c, k), {
      ...comVantagem(tokenDaFichaAberta(), 'chk', '', desvantagemDaArmadura(c, (f.ferA || {})[k] || d[2])),
      ...minimoDoDragao(f, (f.ferA || {})[k] || d[2])
    });
  },
  chk(b) {
    const c = calcula(fichaAberta()),
      a = b.dataset.v;
    rolaD20('Teste de ' + NOME_DO_ATRIBUTO[a], c.m[a] + c.it.chk, {
      ...comVantagem(tokenDaFichaAberta(), 'chk', a, desvantagemDaArmadura(c, a)),
      ...minimoDoDragao(fichaAberta(), a)
    });
  },
  svr(b) {
    const c = calcula(fichaAberta()),
      a = b.dataset.v,
      mf = minhaFicha(),
      AB = SESSAO && mf && fichaAberta() && mf.id === fichaAberta().id ? auraMinha() : { v: 0 };
    rolaD20(
      'Salvaguarda de ' + NOME_DO_ATRIBUTO[a] + (AB.v ? ' (' + AB.n + ' ' + comSinal(AB.v) + ')' : ''),
      c.sv[a] + AB.v,
      comVantagem(tokenDaFichaAberta(), 'sv', a, desvantagemDaArmadura(c, a))
    );
  },
  skr(b) {
    const f = fichaAberta(),
      c = calcula(f),
      k = b.dataset.v,
      sa = (f.skA || {})[k] || (PERICIAS.find(x => x[0] === k) || [])[2];
    rolaD20(NOME_DA_PERICIA[k], c.sk[k], {
      ...comVantagem(tokenDaFichaAberta(), 'chk', sa, desvantagemDaArmadura(c, sa, k === 'furt' && c.furtDes)),
      ...minimoDoDragao(f, sa)
    });
  },
  ini() {
    const f = fichaAberta(),
      c = calcula(f);
    rolaD20('Iniciativa', c.ini, comVantagem(tokenDaFichaAberta(), 'ini', '', { adv: c.iniVant, ...desvantagemDaArmadura(c, f.iniA || 'des') }));
  },
  atk(b) {
    const f = fichaAberta(),
      c = calcula(f),
      x = f.armas[+b.dataset.v],
      k = contaDoAtaque(f, x, c),
      sT = tokenDaFichaAberta();
    if (situacaoLigada(sT)) k.sit = 1;
    const X = extrasDoAtaque(f, c, x, k);
    if (!municaoPode(f, x, () => act.atk(b))) return;
    if (!podeAgir(() => act.atk(b))) return;
    if (!confirmaAtaque(alcanceDaArma(x), tokenDaFichaAberta(), () => act.atk(b))) return;
    if (!recargaPode(f, x, () => act.atk(b))) return;
    pedeAcao(
      'atk',
      g_ => {
        gastaAcao(g_);
        marcaRecarga(g_, f, x);
        municaoGasta(f, x);
        const BD = bonusAtaque(X);
        if (X.gAtk.length)
          setTimeout(() => {
            gastaDanoExtra(X.gAtk);
            desligaDanoExtra(X.offAtk);
          }, 0);
        const viaR = COMBATE.viaReac;
        COMBATE.viaReac = false;
        rolaD20('Ataque · ' + x.nome + (BD.txt ? ' (' + BD.txt + ')' : '') + (viaR ? ' · ⚡ reação' : ''), k.hit + X.hit + BD.v, {
          cbOk: true,
          ecoOk: true,
          src: (tokenDaFichaAberta() || {}).id,
          ...(k.sit ? { sitW: x, sitF: f.id } : {}),
          ...(X.adv ? { adv: true } : {}),
          ataque: true,
          alc: alcanceDaArma(x),
          tipo: x.tipo || '',
          crit: c.crit,
          mst: maestriaAplicavel(f, x, k, c),
          after: {
            label: 'Dano · ' + x.nome + (X.labs.length ? ' + ' + X.labs.join(' + ') : ''),
            expr: juntaDano(k.dmg, X.e.concat(X.cx ? [X.cx] : [])),
            partes: [
              ...partesDoDano(X.cx ? k.dmg + '+' + X.cx : k.dmg, x.tipo),
              ...X.e.map((e, q) => [String(e).replace(/^\+/, ''), X.et[q] || tiposDe(x.tipo)[0] || x.tipo || ''])
            ],
            fl: (itemFunciona(x) && (+x.bonus || bonusDeDanoDe(x) || x.fx) ? 'm' : '') + defesasIgnoradas(f, { w: x }),
            gasta: X.gasta,
            off: X.off
          },
          ...(armaBase(x) === 'Rede' ? redeExtra(f, c) : {}),
          ...desvantagemDaArmadura(c, k.a)
        });
      },
      { src: tokenDaFichaAberta() || undefined }
    );
  },
  dmg(b) {
    const f = fichaAberta(),
      c = calcula(f),
      x = f.armas[+b.dataset.v],
      k = contaDoAtaque(f, x, c),
      X = extrasDoAtaque(f, c, x, k);
    rolaLivre('Dano · ' + x.nome + (X.labs.length ? ' + ' + X.labs.join(' + ') : ''), juntaDano(k.dmg, X.e));
    gastaDanoExtra(X.gasta);
    desligaDanoExtra(X.off);
  },
  atrtest() {
    const f = fichaAberta();
    if (!f) return;
    const sel = (id, cur, def, lab, auto) =>
      `<div><label for="${id.replace(':', '-')}">${esc(lab)}</label><select id="${id.replace(':', '-')}" data-sat="${id}">` +
      (`<option value="">${auto || 'Padrão (' + NOME_DO_ATRIBUTO[def] + ')'}</option>` +
        ATRIBUTOS.map(a => `<option value="${a}"${cur === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
        `</select>`) +
      `</div>`;
    const ws = (f.armas || [])
      .map((x, i) => sel('w:' + i, x.attr && x.attr !== 'auto' ? x.attr : '', 'for', x.nome, 'Automático (FOR, ou DES em acuidade/distância)'))
      .join('');
    const fs = Object.keys(f.ferr || {})
      .map(k => {
        const d = PROFS.FN[k] || [k, k, 'int'];
        return sel('fer:' + k, (f.ferA || {})[k] || '', d[2], d[1]);
      })
      .join('');
    abreJanela(
      `<h2>Atributos dos testes</h2><p class="mute" style="font-size:13px">Troque o atributo que cada teste usa (ex.: Intimidação com Força).` +
        ` O que estiver diferente do padrão fica em dourado na ficha. O atributo de conjuração fica na aba ${ehSw(fichaAberta()) ? 'Poderes' : 'Magias'}.</p>
` +
        `  <h3 style="margin-top:14px">Combate</h3>` +
        `<div class="f2">${sel('ini:x', f.iniA || '', 'des', 'Iniciativa')}</div>${ws ? `<div class="f2">${ws}</div>` : ''}
  <h3 style="margin-top:14px">Perícias</h3>` +
        (`<p class="mute" style="font-size:13px">Em cada perícia: o atributo principal, um segundo atributo para somar (ex.: Clérigo com SAB +` +
          ` INT em Religião) e um bônus fixo.</p>`) +
        (`<div class="skxg"><span></span><b>Atributo</b><b>+ Atributo</b><b>+ Bônus</b>` +
          PERICIAS.map(([k, n, a]) => {
            const X = (f.skX || {})[k] || {};
            return (
              `<span>${esc(n)}</span><select id="sk-${k}" data-sat="sk:${k}" aria-label="Atributo de ${esc(n)}"><option value="">Padrão (${NOME_DO_ATRIBUTO[a]})</option>` +
              ATRIBUTOS.map(x => `<option value="${x}"${(f.skA || {})[k] === x ? ' selected' : ''}>${NOME_DO_ATRIBUTO[x]}</option>`).join('') +
              `</select>` +
              (`<select id="skx-${k}" data-sat="skx:${k}" aria-label="Atributo somado em ${esc(n)}"><option value="">—</option>` +
                ATRIBUTOS.map(x => `<option value="${x}"${X.a === x ? ' selected' : ''}>+ ${NOME_DO_ATRIBUTO[x]}</option>`).join('') +
                `</select>`) +
              `<input type="number" id="skb-${k}" data-sat="skb:${k}" value="${+X.b || ''}" placeholder="0" aria-label="Bônus fixo em ${esc(n)}">`
            );
          }).join('') +
          `</div>
` +
          `  ${fs ? `<h3 style="margin-top:14px">Ferramentas</h3><div class="f2">${fs}</div>` : ''}
  <div class="row" style="justify-content:space-between;margin-top:14px;gap:8px">`) +
        `<button class="btn ghost" data-a="atrreset">Voltar tudo ao padrão</button><button class="btn pri" data-a="fechamodal">Pronto</button>` +
        `</div>`
    );
  },
  hpd() {
    const v0 = +leValorDePv();
    if (!v0) return;
    const f0 = fichaAberta(),
      c0 = calcula(f0),
      tp0 = ($('#hpvt') || {}).value || '',
      rd = Math.min(v0, reducaoDeDano(f0, c0) + (tp0 ? redPesada(f0, c0, tp0) : 0)),
      tk0 = tokenDaFichaAberta(),
      RC_ = danoDepoisDasDefesas(tk0 ? defesasDoToken(tk0) : defesasDaFicha(f0).filter(x => x.on), tp0, v0 - rd),
      v = RC_.v,
      tx0 = [
        v0 + (tp0 ? ' de ' + tp0 : ''),
        rd ? '− ' + rd + ' (' + esc(reducaoDeDano(f0, c0) ? redNome(f0) : 'Armadura pesada') + ')' : '',
        RC_.txt ? esc(RC_.txt) + ' → ' + v : ''
      ]
        .filter(Boolean)
        .join(' · ');
    if (rd || RC_.txt)
      setTimeout(() => {
        if (!f0.conc || !v) mostraRolagem({ label: 'Dano sofrido', total: '−' + v, det: tx0 });
      }, 0);
    if (!v) return;
    let avisoMorte = '';
    mudaFicha(f => {
      let d = v;
      if (f.protArc) {
        const P = protecaoArcanaAbsorve(f, calcula(f), { v: d, txt: '' });
        if (P.txt) setTimeout(() => avisaNaMesa('🛡 ' + P.txt + '.'), 0);
        d = P.v;
      }
      const t = Math.min(+f.pv.temp || 0, d);
      f.pv.temp = (+f.pv.temp || 0) - t;
      d -= t;
      const jaCaido = f.pv.atual <= 0,
        S0 = SESSAO && f.pv.atual > 0 && d >= f.pv.atual && efeitoSalva0(tk0);
      if (S0) efeitoSalvou(tk0, S0);
      const sobra = d - f.pv.atual; // o que passa de 0 PV
      f.pv.atual = Math.max(S0 ? 1 : 0, f.pv.atual - d);
      if (f.pv.atual === 0 && f.conc) f.conc = '';
      if (!d || S0 || ehCpr(f)) return;
      f.morte = f.morte || { s: 0, f: 0 };
      // regras de dano com 0 PV: o que sobra igual ou maior que o máximo de PV mata na hora; dano já caído conta uma falha
      if (!jaCaido && sobra >= calcula(f).pv) {
        f.morte.f = 3;
        avisoMorte = 'O dano que passou de 0 PV é igual ou maior que o máximo de PV: morte instantânea.';
      } else if (jaCaido) {
        f.morte.f = Math.min(3, (+f.morte.f || 0) + 1);
        avisoMorte = 'Dano com 0 PV conta uma falha no teste contra a morte (um acerto crítico conta duas).';
      }
    });
    if (avisoMorte) setTimeout(() => mostraRolagem({ label: 'Dano sofrido', total: '−' + v, det: avisoMorte }), 0);
    const f = fichaAberta();
    if (f.conc && !temTalento(f, ['de_ferro'])) {
      const dc = Math.min(30, Math.max(10, Math.floor(v / 2)));
      mostraRolagem({
        label: 'Dano sofrido',
        total: '−' + v,
        det: (rd || RC_.txt ? tx0 + ' · ' : '') + 'Concentrando em ' + esc(f.conc),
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
  morte(b) {
    mudaFicha(f => {
      const k = b.dataset.k,
        i = +b.dataset.v;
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
      r = mv ? Math[mv > 0 ? 'max' : 'min'](r1, sorteiaFace(20)) : r1;
    mudaFicha(f => {
      if (r === 20) {
        f.pv.atual = 1;
        f.morte = { s: 0, f: 0 };
      } else if (r === 1) f.morte.f = Math.min(3, f.morte.f + 2);
      else if (r >= 10) f.morte.s = Math.min(3, f.morte.s + 1);
      else f.morte.f = Math.min(3, f.morte.f + 1);
    });
    mostraRolagem({
      label: 'Teste contra a morte',
      total: r,
      det: r === 20 ? 'Recupera 1 PV!' : r === 1 ? 'Duas falhas' : r >= 10 ? 'Sucesso' : 'Falha',
      nat: r
    });
  },
  hd(b) {
    const f = fichaAberta(),
      i = +b.dataset.v,
      c = calcula(f),
      d = CLASSES[f.classes[i].c].d;
    const r = (tracosDe(f) || {}).hd ? { total: d, det: 'máximo de d' + d + ' (Cura Troll)' } : rolaExpressao('1d' + d);
    const hx = (tracosDe(f) || {}).hdx || 0,
      heal = Math.max(0, r.total + c.m.con + hx);
    mudaFicha(x => {
      x.hd[i] = (+x.hd[i] || 0) + 1;
      x.pv.atual = Math.min(c.pv, x.pv.atual + heal);
    });
    mostraRolagem({ label: 'Dado de vida (cura)', total: heal, det: r.det + ' ' + comSinal(c.m.con) + ' CON' + (hx ? ' +' + hx + ' ' + especieDe(f).n : '') });
  },
  curto() {
    mudaFicha(f => {
      swDescanso(f, 'curto');
      {
        const r = { ...(f.rx || {}) };
        ['implac', 'golpe', 'fanat'].forEach(k => delete r[k]);
        if (f.sis === '2014') delete r.sombrio;
        f.rx = r;
      }
      f.pactUsed = 0;
      poderesDosItens(f).forEach(({ p }) => {
        if (p.rest === 'curto') delete f.res['ip_' + p.id];
      });
      (f.magias || []).forEach(m => {
        if (m.usos && m.usos.r === 'curto') m.usos.u = 0;
      });
      recursosDaFicha(f, calcula(f)).forEach(r => {
        if (r.rest === 'curto' || r.rest === 'combate') f.res[r.id] = 0;
        else if (r.rest === 'curto1') f.res[r.id] = Math.max(0, (+f.res[r.id] || 0) - 1);
      });
    });
    mostraAviso('Descanso curto: espaços de pacto e recursos de descanso curto recuperados. Gaste dados de vida para curar.');
    liderInspirador(); // 40-ficha/065
  },
  longo() {
    mudaFicha(f => {
      swDescanso(f, 'longo');
      pressagioRola(f); // Presságio (40-ficha/192)
      f.rx = {};
      (f.magias || []).forEach(m => {
        if (m.usos && ['curto', 'longo', 'dia'].includes(m.usos.r || 'longo')) m.usos.u = 0;
      });
      delete f.pv.auxilio; // o Auxílio dura 8 horas (40-ficha/196)
      f.pv.atual = calcula(f).pv;
      f.pv.temp = 0;
      f.slots = {};
      f.pactUsed = 0;
      f.hd = dadosDeVidaAposDescanso(f);
      f.morte = { s: 0, f: 0 };
      {
        const g = {};
        poderesDosItens(f).forEach(({ p }) => {
          const k = 'ip_' + p.id;
          if (p.rest === 'nunca' && f.res[k]) g[k] = f.res[k];
        });
        recursosDaFicha(f, calcula(f)).forEach(r => {
          if (r.rest === 'nunca' && f.res[r.id]) g[r.id] = f.res[r.id];
        });
        f.res = g;
      }
      f.conc = '';
      fimDeCombateNaFicha(f); // Fúria, Arma Sagrada e Voto de Inimizade não passam do descanso longo
      f.inataOn = false;
      f.protArc = false;
      if (f.estrela) poeConstelacao(f, ''); // a Forma Estrelada dura 10 minutos // a Proteção Arcana do abjurador some no descanso longo e volta ao conjurar uma abjuração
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
    const f = fichaAberta();
    if (calcula(f).lvl >= nivelMaximo(f)) return;
    subidaDeNivel = {
      ci: 0,
      nc: Object.keys(CLASSES).find(k => !f.classes.some(x => x.c === k) && especieLiberada(f, CLASSES[k])), // a mesma lista da tela (sem classes de outro mundo)
      hp: regraMeuNivel(f) !== null && regrasDaMesa().pv === 'rolar' ? 'rolar' : 'media',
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
    f.classes.forEach((x, i) => (pri[i] = x));
    const m = calcula(f).m;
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
    const f = fichaAberta(),
      h = (f.nvh || []).slice(-1)[0];
    if (calcula(f).lvl < 2) return;
    let ci = h ? f.classes.findIndex(x => x.c === h.c && +x.n === +h.n) : -1;
    if (ci < 0) ci = f.classes.length - 1;
    descidaDeNivel = { ci, fica: [], as: '', a1: 'for', a2: 'des', mag: true };
    desenhaDescida();
  },
  ldok() {
    const f = fichaAberta(),
      bk = JSON.stringify(f),
      I = descidaInfo(f, descidaDeNivel.ci),
      c = descidaAplica(f, { ...descidaDeNivel, at: descidaAt(I) }),
      id = f.id;
    descidaDeNivel = null;
    salvaFicha(f);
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
  res(b) {
    mudaFicha(f => {
      const k = b.dataset.k,
        j = +b.dataset.v,
        u = +(f.res[k] || 0);
      f.res[k] = j < u ? j : j + 1;
    });
  },
  resq(b) {
    mudaFicha(f => {
      const r = recursosDaFicha(f, calcula(f)).find(x => x.id === b.dataset.k);
      if (!r) return;
      f.res[r.id] = Math.max(0, Math.min(r.max, (+f.res[r.id] || 0) + +b.dataset.v));
    });
  },
  resroll(b) {
    const id = b.dataset.r,
      ac = RECURSOS_DE_USAR[id],
      f = fichaAberta();
    if (!ac || !f || soLeitura) {
      rolaLivre(b.dataset.l, b.dataset.k);
      return;
    }
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === id);
    if (!R_ || R_.max - (+(f.res || {})[id] || 0) <= 0) {
      avisaNaMesa('Sem usos de ' + (R_ ? R_.n : 'recurso') + ' até o descanso.');
      return;
    }
    const rr = rolaExpressao(b.dataset.k),
      v = Math.max(0, rr.total),
      tk = SESSAO ? tokenDaFichaAberta() : null;
    mudaFicha(g => {
      g.res = g.res || {};
      g.res[id] = (+g.res[id] || 0) + 1;
    });
    if (tk && ac.eco && idDoTurnoAtual(tk)) gastaAcao(ac.eco, tk);
    if (ac.k === 'cura') {
      if (tk) danoAplica(tk.id, v, '', f.nome, true);
      else
        mudaFicha(g => {
          g.pv.atual = Math.min(c.pv, (+g.pv.atual || 0) + v);
        });
    } else if (ac.k === 'temp') {
      mudaFicha(g => {
        ganhaPvTemporario(g, v, R_.n);
      });
    }
    mostraRolagem({
      label: (ac.ic || '') + ' ' + R_.n,
      total: ac.k === 'temp' ? '+' + v + ' temp.' : '+' + v,
      det: esc(rr.det || b.dataset.k) + (ac.tx ? ' · ' + esc(ac.tx(f)) : ''),
      mudo: true
    });
  },
  ferem(b) {
    mudaFicha(f => {
      f.fe = f.fe || {};
      f.fe[b.dataset.k] = { ...(f.fe[b.dataset.k] || {}), off: 1 };
    });
    caracteristicaAvisaRemove(b.dataset.n);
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
      B = window.BESTAS[i],
      f0 = fichaAberta();
    if (!f0 || !B) return;
    const R_ = recursosDaFicha(f0, calcula(f0)).find(x => x.id === 'forma'),
      ja = !!f0.forma;
    if (!ja && R_ && R_.max - (+(f0.res || {}).forma || 0) <= 0) {
      avisaNaMesa('Sem usos de Forma Selvagem até o descanso.');
      return;
    }
    mudaFicha(f => {
      const L = formaLimite(f);
      f.forma = { i, pv: B[4] };
      if (!ja) {
        f.res = f.res || {};
        f.res.forma = (+f.res.forma || 0) + 1;
        if (L && L.temp) ganhaPvTemporario(f, L.temp, 'Forma Selvagem');
      }
    });
    formaNoToken(fichaAberta(), B);
    mostraRolagem({
      label: 'Forma Selvagem',
      total: '✓',
      det: 'Agora em forma de ' + esc(B[0]) + ' (CA ' + B[3] + (fichaAberta().sis === '2014' ? ', ' + B[4] + ' PV da fera' : '') + ').'
    });
  },
  formasair(b) {
    mudaFicha(f => {
      f.forma = null;
    });
    formaNoToken(fichaAberta(), null);
  },
  formapv(b) {
    mudaFicha(f => {
      if (!f.forma) return;
      const B = window.BESTAS[f.forma.i];
      f.forma.pv = Math.max(0, Math.min(B[4], f.forma.pv + +b.dataset.v));
      if (f.forma.pv === 0) {
        f.forma = null;
        setTimeout(() => formaNoToken(fichaAberta(), null), 0);
        mostraRolagem({ label: 'Forma Selvagem', total: '0', det: 'A forma caiu a 0 PV: você volta ao normal.' });
      }
    });
  },
  bestatk(b) {
    const B = window.BESTAS[+b.dataset.v],
      [nm, bo, dm] = B[13][+b.dataset.k].split('|'),
      m = dm.match(/^(\d+d\d+(?:[+-]\d+)?|\d+)/);
    rolaD20(B[0] + ' · ' + nm, +bo, {
      crit: 20,
      ...(SESSAO && tokenDaFichaAberta()
        ? { ataque: true, src: tokenDaFichaAberta().id, alc: { t: 'cac', n: 1.5 }, tipo: (dm.match(/cortante|perfurante|concussão/) || [''])[0] }
        : {}),
      after: m ? { label: 'Dano · ' + nm, expr: m[1] } : null
    });
  },
  manpick(b) {
    manobraEscolhe(b.dataset.v);
  },
  escpick(b) {
    abreEscolha(b.dataset.g);
  },
  escadd(b) {
    const f = fichaAberta(),
      g = b.dataset.g,
      it = escGrupos(f).find(x => x.g.id === g);
    f.esc = f.esc || {};
    const a = (f.esc[g] = f.esc[g] || []);
    if (it && a.length >= it.max) {
      mostraRolagem({ label: it.g.n, total: '—', det: 'Limite de ' + it.max + ' no seu nível.' });
      return;
    }
    if (!a.includes(b.dataset.v)) a.push(b.dataset.v);
    salvaFicha(f);
    fechaJanela();
    desenhaFicha();
  },
  escdel(b) {
    const f = fichaAberta(),
      a = (f.esc || {})[b.dataset.g] || [];
    f.esc[b.dataset.g] = a.filter(x => x !== b.dataset.v);
    salvaFicha(f);
    desenhaFicha();
  },
  escroll(b) {
    const f = fichaAberta(),
      g = window.ESC.G.find(x => x.id === b.dataset.g),
      o = g && g.o.find(x => x[0] === b.dataset.v);
    if (!o) return;
    let e = o[4].roll;
    if (g.id === 'tiros' && +(f.classes.find(x => x.c === 'guerreiro') || {}).n >= 18) e = multiplicaDados(e, 2);
    const r = rolaExpressao(e);
    mostraRolagem({ label: o[1], total: r.total, det: r.det });
  },
  fichamais(b) {
    // repete o que a linha de botões oferece agora: some o que não existe, e na ficha só de leitura o que está desligado
    const topo = b.closest('.sum');
    const itens = [
      ['lvl', topo.querySelector('[data-a=lvl]')?.textContent.replace('⬆', '').trim()],
      ['lvldesce', 'Descer de nível'],
      ['flabre', 'Resumo da ficha'],
      ['dicas', PERFIL.dicas ? 'Esconder dicas' : 'Mostrar dicas']
    ].filter(([acao]) => topo.querySelector(`[data-a=${acao}]:not(:disabled)`));
    abreMenu(
      b,
      itens.map(([acao, texto]) => ({ acao, texto }))
    );
  },
  fbmais(b) {
    const m = $('.fbmais');
    if (!m) return;
    m.hidden = !m.hidden;
    b.setAttribute('aria-expanded', String(!m.hidden));
  },
  invpick() {
    invocacaoEscolhe();
  },
  invadd(b) {
    const f = fichaAberta(),
      bx = classeDeBruxo(f),
      max = window.INV_N(f.sis, +bx.n);
    f.inv = f.inv || [];
    if (f.inv.length >= max) {
      mostraRolagem({ label: 'Invocações', total: '—', det: 'Limite de ' + max + ' no seu nível. Remova uma para escolher outra.' });
      return;
    }
    let k = b.dataset.v;
    if (f.inv.some(z => z.split('#')[0] === k)) k += '#' + uid();
    f.inv.push(k);
    salvaFicha(f);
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
  petadd(b) {
    const f = fichaAberta(),
      P = contaDosPetiscos(f);
    f.pet = f.pet || [];
    if (f.pet.length >= P.known) {
      mostraRolagem({ label: 'Petiscos', total: '—', det: 'Você já conhece ' + P.known + '. Esqueça um para aprender outro.' });
      return;
    }
    f.pet.push(b.dataset.v);
    salvaFicha(f);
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
    const f = fichaAberta(),
      m = masmorraDe(f);
    if (m.afl.length >= 3) {
      mostraRolagem({ label: 'Surto mental', total: '!', det: 'Mais de 3 aflições: o personagem fica catatônico.' });
    }
    let d,
      a,
      i = 0;
    do {
      d = 1 + Math.floor(Math.random() * 100);
      a = MASMORRAS_CRUEIS.afl.find(x => d <= x[0]);
      i++;
    } while (m.afl.includes(a[1]) && i < 50);
    m.afl.push(a[1]);
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({
      label: 'Aflição',
      total: d,
      det:
        a[1] +
        ' · ' +
        Object.entries(a[2])
          .map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + SIGLA_DO_ATRIBUTO[k])
          .join(', ')
    });
  },
  mcafldel(b) {
    const f = fichaAberta(),
      m = masmorraDe(f);
    m.afl.splice(+b.dataset.v, 1);
    salvaFicha(f);
    desenhaFicha();
  },
  mccura() {
    const f = fichaAberta(),
      m = masmorraDe(f),
      d = 1 + Math.floor(Math.random() * 20);
    let det;
    if (d === 1) {
      det = 'Falha crítica: ganhe uma nova aflição.';
    } else if (d < 10) det = 'Falha: a aflição continua.';
    else if (d < 20) {
      m.afl.pop();
      det = 'Sucesso: a última aflição foi curada.';
    } else {
      m.afl = [];
      m.est = 0;
      det = 'Sucesso crítico: todas as aflições e o estresse somem.';
    }
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({ label: 'Remoção de aflição', total: d, det: det + ' · 1 tentativa por semana' });
  },
  mcfer() {
    const f = fichaAberta(),
      m = masmorraDe(f),
      d = Math.floor(Math.random() * 6),
      ex = m.fer.find(w => w.a === d);
    if (ex) {
      ex.s = Math.min(3, ex.s + 1);
      ex.t = false;
    } else m.fer.push({ a: d, s: 0, t: false });
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({ label: 'Ferida persistente', total: d + 1, det: MASMORRAS_CRUEIS.fer[d][0] + (ex ? ' · a ferida reabre e piora' : ' · ferida menor') });
  },
  mcfertrat(b) {
    const f = fichaAberta(),
      w = masmorraDe(f).fer[+b.dataset.v];
    w.t = true;
    salvaFicha(f);
    desenhaFicha();
  },
  mcfercic(b) {
    const f = fichaAberta(),
      c = calcula(f),
      m = masmorraDe(f),
      i = +b.dataset.v,
      w = m.fer[i],
      dc = 10 + 5 * w.s,
      r = rolaExpressao('1d20' + (c.m.con >= 0 ? '+' : '') + c.m.con),
      ok = r.total >= dc;
    if (ok) {
      if (w.s === 0) m.fer.splice(i, 1);
      else {
        w.s--;
      }
    }
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({
      label: 'Cicatrizar (' + MASMORRAS_CRUEIS.fer[w.a][0] + ')',
      total: r.total,
      det: r.det + ' · CD ' + dc + (ok ? ' · melhora um passo' : ' · sem melhora')
    });
  },
  mcles() {
    const f = fichaAberta(),
      m = masmorraDe(f),
      d = Math.floor(Math.random() * 10);
    m.les.push(MASMORRAS_CRUEIS.les[d]);
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({ label: 'Lesão permanente', total: d + 1, det: MASMORRAS_CRUEIS.les[d] });
  },
  mclesdel(b) {
    const f = fichaAberta(),
      m = masmorraDe(f);
    m.les.splice(+b.dataset.v, 1);
    salvaFicha(f);
    desenhaFicha();
  },
  mcdef() {
    const f = fichaAberta(),
      c = calcula(f),
      ab = +(document.getElementById('mc-atk').value || 0),
      cd = 22 + ab,
      d = 1 + Math.floor(Math.random() * 20),
      t = d + c.ca;
    mostraRolagem({
      label: 'Defesa ativa · CD ' + cd,
      total: t,
      det: 'd20 (' + d + ') + CA ' + c.ca + ' · ' + (d === 1 ? 'acerto crítico!' : t >= cd ? 'evitou o ataque' : 'foi atingido')
    });
  },
  manadd(b) {
    mudaFicha(f => {
      f.man = f.man || { k: [], pre: '', post: '' };
      if (!f.man.k.includes(b.dataset.v)) f.man.k.push(b.dataset.v);
    });
    manobraEscolhe(b.dataset.k);
  },
  manrm(b) {
    mudaFicha(f => {
      const i = f.man.k.indexOf(b.dataset.v);
      if (i >= 0) f.man.k.splice(i, 1);
      if (f.man.post === b.dataset.v) f.man.post = '';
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
    const tp = b.dataset.k,
      k = b.dataset.v;
    mudaFicha(f => {
      f.psi = f.psi || { disc: [], tal: [], foco: '' };
      const l = tp === 't' ? f.psi.tal : f.psi.disc;
      if (!l.includes(k)) l.push(k);
    });
    psionicoEscolhe(tp);
  },
  psirm(b) {
    mudaFicha(f => {
      const l = f.psi[b.dataset.k];
      const i = l.indexOf(b.dataset.v);
      if (i >= 0) l.splice(i, 1);
      if (f.psi.foco === b.dataset.v) f.psi.foco = '';
    });
  },
  psiuse(b) {
    usaPsionico(b.dataset.k, +b.dataset.v);
  },
  psital(b) {
    psionicoTalento(b.dataset.v);
  },
  psiq(b) {
    mudaFicha(f => {
      const c = calcula(f),
        P = contaDoPsionico(f, c);
      if (!P) return;
      f.res.psi = Math.max(0, Math.min(P.max, (+f.res.psi || 0) - +b.dataset.v));
    });
  },
  catmag(b) {
    catalogoMagia({ l: b.dataset.l || '', ab: b.dataset.ab || '', tag: b.dataset.tag || '', livre: b.dataset.livre === '1' });
  },
  lamatk(b) {
    const L = laminaEscolhida;
    if (!L) return;
    fechaJanela();
    const f = fichaAberta(),
      c = calcula(f),
      x = f.armas[+b.dataset.v];
    if (!x) return;
    const k = contaDoAtaque(f, x, c),
      Xd = extrasDoAtaque(f, c, x, k),
      BD = bonusAtaque(Xd);
    if (Xd.gAtk.length)
      setTimeout(() => {
        gastaDanoExtra(Xd.gAtk);
        desligaDanoExtra(Xd.offAtk);
      }, 0);
    const T = degrauDoTruque(c.lvl),
      X = L.X,
      dif = X.ab ? c.m[L.ab] - c.m[k.a] : 0,
      ag = c.agonL && c.agonL.includes(L.nome) && c.agon ? c.agon : 0,
      ex = [T > 1 ? T - 1 + 'd' + X.d : '', ag ? String(ag) : ''].filter(Boolean).join('+'),
      lb = [...Xd.labs];
    if (T > 1) lb.push(T - 1 + 'd' + X.d + ' ' + X.tp);
    if (ag) lb.push('Agonizante ' + comSinal(ag));
    let nota = '';
    if (X.mov) nota = ` · se o alvo se mover por vontade própria antes do seu próximo turno: ${T}d8 trovejante`;
    if (X.salto) nota = ` · outra criatura a 1,5 m do alvo: ${c.m[L.ab] || 0}${T > 1 ? '+' + (T - 1) + 'd8' : ''} de fogo`;
    rolaD20('Ataque · ' + L.lab + ' com ' + x.nome + (BD.txt ? ' (' + BD.txt + ')' : ''), k.hit + dif + Xd.hit + BD.v, {
      cbOk: true,
      ecoOk: true,
      src: (tokenDaFichaAberta() || {}).id,
      ...(Xd.adv ? { adv: true } : {}),
      ataque: true,
      alc: alcanceDaArma(x),
      fxMag: true,
      tipo: X.ab ? x.tipo || '' : X.tp,
      crit: c.crit,
      after: {
        label: 'Dano · ' + x.nome + (lb.length ? ' + ' + lb.join(' + ') : '') + nota,
        expr: juntaDano(k.dmg + (dif ? comSinal(dif) : ''), [...(Xd.e || []), ex]),
        gasta: Xd.gasta,
        off: Xd.off,
        fl: defesasIgnoradas(f, { w: x })
      },
      ...desvantagemDaArmadura(c, k.a)
    });
    if (X.mov && SESSAO && MAPA.alvos && MAPA.alvos.size)
      setTimeout(
        () =>
          avisaNaMesa(
            '⚡ Lâmina Trovejante: se o alvo se mover por vontade própria antes do seu próximo turno, ele sofre ' +
              T +
              'd8 de dano trovejante. Role pelo dado livre (' +
              T +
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
  caxon(b) {
    mudaFicha(f => {
      const x = (f.caX || [])[+b.dataset.v];
      if (x) x.on = b.checked;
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
  espmag(b) {
    const f = fichaAberta(),
      t = tracosDe(f),
      m = t && t.mag && t.mag[+b.dataset.v],
      o = m && especieMagia(f, m, calcula(f));
    if (!o) return;
    mudaFicha(g => {
      g.magias.push(o);
    });
  },
  espnat(b) {
    const f = fichaAberta(),
      t = tracosDe(f),
      a = t && t.nat && t.nat[+b.dataset.v];
    if (!a) return;
    mudaFicha(g => {
      atualizaDefesas(g);
      g.armas.push({
        nome: a.n,
        dado: a.dado,
        tipo: a.tipo,
        flag: a.attr === 'f' ? 'f' : '',
        prof: true,
        profMan: true,
        bonus: 0,
        attr: a.attr === 'des' ? 'des' : a.attr === 'f' ? 'auto' : 'for',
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
              `<b class="mute" style="font-size:13px">${esc(c.toUpperCase())}</b><div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">` +
              TOKENS_GENERICOS.map((x, i) =>
                x[0] === c
                  ? `<button class="btn ghost" data-a="tfegenp" data-g="${i}" title="${esc(x[1])}" style="padding:4px;width:56px;height:56px;border-radius:50%">` +
                    `<img data-tka="${i}" alt="${esc(x[1])}" style="width:100%;height:100%;border-radius:50%"></button>`
                  : ''
              ).join('') +
              `</div>`
          )
          .join('') +
        `<div` +
        ` class="row" style="justify-content:flex-end">` +
        `<button class="btn" data-a="tfevolta">Voltar</button></div>`
    );
  },
  tfesalva() {
    const x = transformacaoEditada;
    if (!String(x.n || '').trim()) {
      $('#tfeerr').textContent = 'Dê um nome à forma.';
      return;
    }
    if (x.pvt) {
      try {
        leExpressao(String(x.pvt));
      } catch (e) {
        $('#tfeerr').textContent = 'PV temporários inválidos (ex.: 2d8+5).';
        return;
      }
    }
    for (const a of x.atq || []) {
      if (a.n && a.dado) {
        try {
          leExpressao(a.dado);
        } catch (e) {
          $('#tfeerr').textContent = 'Dano inválido em ' + a.n + '.';
          return;
        }
      }
    }
    x.n = x.n.trim();
    x.atq = (x.atq || []).filter(a => a.n && a.dado);
    fechaJanela();
    const f = fichaAberta(),
      on = f.tfAtiva === x.id;
    mudaFicha(g => {
      g.tfs = g.tfs || [];
      const i = g.tfs.findIndex(y => y.id === x.id);
      if (i >= 0) g.tfs[i] = clone(x);
      else g.tfs.push(clone(x));
    });
    if (on) transformacaoNoToken(fichaAberta(), true, x);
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
    const f = fichaAberta(),
      x = (f.tfs || [])[+b.dataset.v];
    if (!x) return;
    const rid = 'tf_' + x.id;
    if (+x.usos > 0 && (+(f.res || {})[rid] || 0) >= +x.usos) return;
    let pv = null;
    if (x.pvt) {
      try {
        pv = rolaExpressao(String(x.pvt));
      } catch (e) {}
    }
    mudaFicha(g => {
      g.tfAtiva = x.id;
      if (+x.usos > 0) {
        g.res = g.res || {};
        g.res[rid] = (+g.res[rid] || 0) + 1;
      }
      if (pv) pv.g = ganhaPvTemporario(g, pv.total, x.n);
    });
    transformacaoNoToken(fichaAberta(), true, x);
    const det = [x.acao || '', pv ? (pv.g ? pv.g.txt : 'PV temporários: ' + pv.total) + ' [' + pv.det + ']' : '', x.efx ? esc(x.efx) : '']
      .filter(Boolean)
      .join(' · ');
    mostraRolagem({ label: 'Transformação', total: '✓', det: 'Agora em ' + esc(x.n) + (det ? '. ' + det : '') });
    if (SESSAO && typeof publicaNaMesa === 'function') publicaNaMesa({ label: f.nome + ' se transforma', total: '✓', det: esc(x.n) });
  },
  tfsai() {
    const f = fichaAberta(),
      x = transformacaoAtiva(f);
    mudaFicha(g => {
      delete g.tfAtiva;
    });
    transformacaoNoToken(fichaAberta(), false, x);
    mostraRolagem({ label: 'Transformação', total: '↩', det: 'De volta à forma normal.' });
  },
  tfatk(b) {
    const f = fichaAberta(),
      c = calcula(f),
      x = transformacaoAtiva(f),
      a = x && x.atq.filter(a => a.n && a.dado)[+b.dataset.v];
    if (!a) return;
    const w = transformacaoArma(a),
      k = contaDoAtaque(f, w, c);
    rolaD20('Ataque · ' + a.n + ' (' + x.n + ')', k.hit, { ataque: true, tipo: w.tipo, crit: c.crit, after: { label: 'Dano · ' + a.n, expr: k.dmg } });
  },
  tfdmg(b) {
    const f = fichaAberta(),
      c = calcula(f),
      x = transformacaoAtiva(f),
      a = x && x.atq.filter(a => a.n && a.dado)[+b.dataset.v];
    if (!a) return;
    rolaLivre('Dano · ' + a.n, contaDoAtaque(f, transformacaoArma(a), c).dmg);
  },
  tempf(b) {
    const f = fichaAberta(),
      c = calcula(f),
      x = temporarioFontes(f, c)[+b.dataset.v];
    if (!x) return;
    let v = x.v,
      det = '';
    if (x.v == null) {
      try {
        const r = rolaExpressao(x.e);
        v = r.total;
        det = r.det + ' · ';
      } catch (e) {
        return;
      }
    }
    let g;
    mudaFicha(h => {
      g = ganhaPvTemporario(h, v, x.n);
    });
    mostraRolagem({ label: x.n, total: g.ok ? '+' + v : '=' + g.a, det: det + g.txt });
  },
  invmag(b) {
    const f = fichaAberta(),
      n = b.dataset.v,
      d = MAGIAS_DND.porNome[n.toLowerCase()],
      inv = (window.INV || {})[String(b.dataset.k).split('#')[0]] || {},
      mx = inv.fx && inv.fx.magMax;
    if (!d) {
      mostraRolagem({ label: n, total: '✨', det: 'Conjurada à vontade, sem gastar espaço.' });
      return;
    }
    if (d.kind === 'TEMP' && d.dado) {
      let v, det;
      if (mx) {
        v = maximoDaExpressao(d.dado);
        det = d.dado + ' no máximo = ' + v;
      } else {
        const r = rolaExpressao(d.dado);
        v = r.total;
        det = r.det;
      }
      let g;
      mudaFicha(h => {
        g = ganhaPvTemporario(h, v, d.n);
      });
      mostraRolagem({ label: d.n + ' · ' + (inv.n || 'à vontade'), total: g.ok ? '+' + v : '=' + g.a, det: det + ' · ' + g.txt });
      return;
    }
    const i = f.magias.findIndex(m => String(m.nome).toLowerCase() === d.n.toLowerCase());
    if (i >= 0) {
      conjuraMagia(i, 'free', +d.nv || 0);
      return;
    }
    mostraRolagem({ label: d.n + ' · à vontade', total: '✨', det: 'Conjurada sem gastar espaço. ' + esc(d.res || '') });
  },
  cmpack(b) {
    mudaFicha(f => {
      f.packs = [...new Set([...(f.packs || []), b.dataset.v])];
    });
    desenhaCatalogoDeMagias();
    mostraRolagem({ label: 'Livro ligado', total: '📚', det: esc(NOME_DOS_PACOTES[b.dataset.v] || b.dataset.v) + ' agora vale nesta ficha.' });
  },
  setterr(b) {
    mudaFicha(f => {
      const t = REGRAS_DND.subDe(f.classes.find(x => (REGRAS_DND.subDe(x) || {}).terr) || {}),
        L = t && t.terr ? Object.values(t.terr).flatMap(d => Object.values(d).flat()) : [];
      f.terr = b.dataset.v;
      f.magias = f.magias.filter(m => !(m.tag === 'sempre' && m.terr && L.includes(m.nome)));
    });
  },
  talmag(b) {
    const f = fichaAberta(),
      t = (f.tl || [])[+b.dataset.v],
      d = t && TALENTOS_E_ITENS.T[t.k];
    if (!d) return;
    const L = talentoMagia(f, d);
    mudaFicha(g =>
      L.forEach(n => {
        const m = MAGIAS_DND.porNome[n.toLowerCase()];
        g.magias.push({ nome: m.n, nv: m.nv, dano: '', prep: true, cls: classeQueConjura(g, calcula(g)), ab: t.a || '', tag: 'sempre' });
      })
    );
  },
  artmagt(b) {
    mudaFicha(f => {
      const te = !!(REGRAS_DND.subDe(f.classes.find(x => x.c === b.dataset.k) || {}) || {}).terr;
      b.dataset.v.split('|').forEach(n => {
        const s = MAGIAS_DND.porNome[n.toLowerCase()];
        if (s && !f.magias.some(m => String(m.nome).toLowerCase() === s.n.toLowerCase()))
          f.magias.push({
            nome: s.n,
            nv: s.nv,
            dano: '',
            prep: true,
            cls: b.dataset.k,
            ab: { monge: 'sab', guerreiro: 'int' }[b.dataset.k] || '',
            tag: 'sempre',
            ...(te ? { terr: 1 } : {})
          });
      });
    });
  },
  artmag(b) {
    const s = MAGIAS_DND.porNome[b.dataset.v.toLowerCase()];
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
        cls: b.dataset.k || 'artifice',
        ab: b.dataset.ab || { monge: 'sab', guerreiro: 'int' }[b.dataset.k] || '',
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
    mudaFicha(f => {
      const c = calcula(f);
      let cls = catalogoDeMagias.cl && c.casters.some(x => x.c === catalogoDeMagias.cl) ? catalogoDeMagias.cl : classeQueConjura(f, c);
      f.magias.push({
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
    const n = nivelNaClasse(f, 'clerigo'),
      r = rolaExpressao('1d100'),
      ok = n >= 20 || r.total <= n;
    mudaFicha(g => {
      if (ok) {
        g.res = g.res || {};
        g.res.interv = 1;
      }
    });
    mostraRolagem({
      label: '✨ Intervenção Divina',
      total: n >= 20 ? '✓' : r.total,
      det: esc(
        n >= 20
          ? 'No 20º nível o pedido funciona sempre.'
          : ok
            ? 'Funcionou (até ' + n + '): a divindade intervém. Você só pode pedir de novo em 7 dias.'
            : 'Não funcionou (precisava de até ' + n + '). Pode tentar de novo depois de um descanso longo.'
      ),
      mudo: false
    });
  },
  fonte() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'pontos');
    if (!R_) return;
    const liv = R_.max - (+(f.res || {}).pontos || 0),
      n = nivelNaClasse(f, 'feiticeiro'),
      CU = { 1: [2, 2], 2: [3, 3], 3: [5, 5], 4: [6, 7], 5: [7, 9] };
    const cria = Object.entries(CU)
        .filter(([lv, [q, mn]]) => n >= mn)
        .map(
          ([lv, [q]]) =>
            `<button class="btn sm" data-a="fonteOk" data-k="cria" data-v="${lv}"${liv >= q ? '' : ' disabled'}>${lv}º círculo · ${q} pontos</button>`
        )
        .join(''),
      vira = (c.slots || [])
        .map((q, j) => [j + 1, q - (+f.slots[j + 1] || 0)])
        .filter(([lv, fr]) => fr > 0)
        .map(([lv]) => `<button class="btn sm" data-a="fonteOk" data-k="vira" data-v="${lv}">${lv}º círculo → ${lv} ponto${lv > 1 ? 's' : ''}</button>`)
        .join('');
    abreJanela(
      `<h3>✨ Fonte de Magia</h3><p class="mute" style="font-size:13px;margin:0 0 8px">${liv} de ${R_.max} pontos. Espaços criados somem no descanso longo.</p>` +
        (`<b style="font-size:14px">Criar espaço (ação bônus)</b><div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 12px">` +
          `${cria || '<span class="mute">—</span>'}</div>`) +
        (`<b style="font-size:14px">Transformar espaço em pontos</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">` +
          `${vira || '<span class="mute">Sem espaços livres.</span>'}</div>`)
    );
  },
  metasel(b) {
    COMBATE.meta = COMBATE.meta || new Set();
    const k = b.dataset.v;
    if (COMBATE.meta.has(k)) COMBATE.meta.delete(k);
    else COMBATE.meta.add(k);
    b.classList.toggle('on', COMBATE.meta.has(k));
  },
  docast(b) {
    {
      const f_ = fichaAberta();
      if (COMBATE.meta && COMBATE.meta.size && f_) {
        const r_ = metaGasta(f_, +b.dataset.l || +(f_.magias[+b.dataset.v] || {}).nv);
        if (r_ === false) return;
        salvaFicha(f_);
      }
    }
    const i = +b.dataset.v,
      k = b.dataset.k,
      l = +b.dataset.l,
      f = fichaAberta(),
      id = f.id,
      m = f.magias[i],
      tk = b.dataset.rit ? null : tokenDaFichaAberta(),
      g = COMBATE.mag,
      tE = COMBATE.tpE,
      cA = $('#cm-area') ? $('#cm-area').checked : null;
    const em = fn => {
        const c0 = idDaFichaAberta;
        idDaFichaAberta = id;
        try {
          if (fichaAberta() && fichaAberta().magias[i] && fichaAberta().magias[i].nome === m.nome) fn(fichaAberta(), fichaAberta().magias[i]);
        } finally {
          if (view !== 'sessao') idDaFichaAberta = c0;
        }
      },
      uso = (f, m) => {
        if (k === 'res') {
          f.res = f.res || {};
          f.res[b.dataset.r] = (+f.res[b.dataset.r] || 0) + 1;
          salvaFicha(f);
          return;
        }
        m.usos.u = Math.min(+m.usos.max, (+m.usos.u || 0) + 1);
        salvaFicha(f);
      };
    esperaContramagica(
      tk,
      m.nome,
      +m.nv ? l || +m.nv : 0,
      () =>
        em((f, m) => {
          if (k === 'uso' || k === 'res') uso(f, m);
          COMBATE.mag = g;
          COMBATE.tpE = tE;
          COMBATE.cmA = cA;
          conjuraMagia(i, k === 'uso' || k === 'res' ? 'free' : k, l);
        }),
      dev =>
        em((f, m) => {
          COMBATE.mag = COMBATE.tpE = null;
          if (k === 'uso' || k === 'res') uso(f, m);
          if (!dev) {
            if (k === 'slot') f.slots[l] = (+f.slots[l] || 0) + 1;
            if (k === 'pact') f.pactUsed = (+f.pactUsed || 0) + 1;
          }
          if (k === 'carga' && m.def) {
            const y = (f.itens || []).find(x => x.n === m.def.carga);
            if (y) y.cg = Math.max(0, (+y.cg || 0) - custoDaCarga(m));
          }
          efeitosDeQuemAtacou(tk, [], true);
          if (g && g.g) gastaAcao(g.g, tk);
          salvaFicha(f);
          desenhaFicha();
          desenhaIniciativa();
        })
    );
  },
  /* Canalizar Divindade do clérigo: Centelha Divina (2024) e Expulsar Mortos-Vivos */
  centelha() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(f.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    abreJanela(
      `<h3>✨ Centelha Divina</h3><p class="mute" style="font-size:13px;margin:0 0 10px">${esc(R_.roll)} · alguém a até 9 m` +
        `${SESSAO ? ' (marque o alvo no mapa; sem alvo, cura você)' : ''}.` +
        ` Dano: Constituição CD ${8 + c.pb + c.m.sab} reduz à metade.</p>` +
        `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="centelhaV" data-v="cura">✨ Curar</button>` +
        (`<button class="btn" data-a="centelhaV" data-v="radiante">☀ Dano radiante</button><button class="btn" data-a="centelhaV" data-v="necrótico">💀` +
          ` Dano necrótico</button>`) +
        `</div>`
    );
  },
  expulsar() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(f.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + c.pb + c.m.sab,
      v14 = f.sis === '2014',
      tk = SESSAO ? tokenDaFichaAberta() : null,
      cl = (f.classes.find(x => x.c === 'clerigo') || {}).n || 0,
      dest = v14 ? (cl >= 17 ? '4' : cl >= 14 ? '3' : cl >= 11 ? '2' : cl >= 8 ? '1' : cl >= 5 ? '1/2' : '') : '';
    const txt = v14
      ? 'Mortos-vivos a até 9 m que vejam ou ouçam você fazem SAB CD ' +
        cd +
        '; quem falha fica expulso por 1 minuto (foge e não chega perto; acaba se sofrer dano).' +
        (dest ? ' Quem falhar com ND ' + dest + ' ou menos é destruído.' : '')
      : 'Mortos-vivos à sua escolha a até 9 m fazem SAB CD ' +
        cd +
        '; quem falha fica Amedrontado e Incapacitado por 1 minuto (acaba se sofrer dano).' +
        (cl >= 5 ? ' Destruir Mortos-Vivos (5º): quem falhar também sofre ' + Math.max(1, c.m.sab) + 'd8 radiante.' : '');
    if (!SESSAO || !tk) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_c = (+g.res.canal_c || 0) + 1;
      });
      mostraRolagem({ label: '☀ Expulsar Mortos-Vivos', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== tk.id);
    if (!al.length) {
      avisaNaMesa('Marque os mortos-vivos no mapa (a até 9 m).');
      return;
    }
    const lon = al.filter(t => quadradosEntre(tk, t) * (+gradeDoMapa().m || 1.5) > 9);
    if (lon.length) {
      avisaNaMesa('Fora dos 9 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_c = (+g.res.canal_c || 0) + 1;
    });
    if (idDoTurnoAtual(tk)) gastaAcao('ac', tk);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'sab',
      cd,
      nome: 'Expulsar Mortos-Vivos',
      cond: v14 ? ['amedrontado'] : ['amedrontado', 'incapacitado'],
      ef: { src: tk.id, ...(duracaoDoEfeito('1 minuto') || {}) },
      src: tk.id
    });
    avisaNaMesa(txt);
  },
  /* Golpe Atordoante do monge (5º): 1 ponto, o alvo marcado faz CON */
  recupera(b) {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === b.dataset.r),
      Q = R_ && recargaDe(f, R_);
    if (!Q) return;
    if (R_.max - (+(f.res || {})[R_.id] || 0) <= 0) {
      avisaNaMesa('Já usado: volta no descanso longo.');
      return;
    }
    if (Q.pact) {
      const P = c.pact;
      if (!P || !(+f.pactUsed > 0)) {
        avisaNaMesa('Nenhum espaço de pacto gasto.');
        return;
      }
      const v = Math.min(+f.pactUsed, Math.ceil(P.q / 2));
      mudaFicha(g => {
        g.pactUsed = Math.max(0, (+g.pactUsed || 0) - v);
        g.res = g.res || {};
        g.res[R_.id] = (+g.res[R_.id] || 0) + 1;
      });
      mostraRolagem({ label: '✨ ' + R_.n, total: '+' + v, det: esc('Recuperou ' + v + ' espaço(s) de pacto.'), mudo: true });
      return;
    }
    const gas = (c.slots || []).map((q, j) => [j + 1, Math.min(q, +f.slots[j + 1] || 0)]).filter(([lv, u]) => u > 0 && lv <= Q.max);
    if (!gas.length) {
      avisaNaMesa('Nenhum espaço gasto até o ' + Q.max + 'º círculo.');
      return;
    }
    abreJanela(
      `<h3>${esc(R_.n)}</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Escolha espaços gastos que somem até ${Q.orc} em círculos` +
        (` (nenhum acima do ${Q.max}º).</p>` +
          gas
            .map(
              ([lv, u]) =>
                `<label class="row" style="gap:10px;margin:6px 0"><b style="min-width:80px">${lv}º círculo</b><input type="number" min="0" max="${u}"` +
                ` value="0" data-recl="${lv}" style="width:80px">` +
                `<small class="mute">${u} gasto(s)</small></label>`
            )
            .join('') +
          `<p`) +
        ` id="rec-err" style="color:var(--acc);margin:6px 0 0">` +
        `</p><div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="recuperaOk" data-r="${esc(R_.id)}">Recuperar</button></div>`
    );
  },
  inata() {
    const f = fichaAberta();
    if (!f) return;
    if (f.inataOn) {
      mudaFicha(g => {
        g.inataOn = false;
      });
      return;
    }
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'inata');
    if (!R_ || R_.max - (+(f.res || {}).inata || 0) <= 0) {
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
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'insp');
    if (!R_ || R_.max - (+(f.res || {}).insp || 0) <= 0) {
      avisaNaMesa('Sem Inspiração de Bardo.');
      return;
    }
    const tk = tokenDaFichaAberta();
    if (!SESSAO || !tk) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.insp = (+g.res.insp || 0) + 1;
      });
      mostraRolagem({
        label: '✨ Inspiração de Bardo',
        total: R_.info,
        det: 'Diga ao aliado: ele soma ' + R_.info + ' a um teste, ataque ou salvaguarda que fizer em breve.',
        mudo: true
      });
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== tk.id);
    if (al.length !== 1) {
      avisaNaMesa('Marque o aliado que recebe a inspiração.');
      return;
    }
    if (quadradosEntre(tk, al[0]) * (+gradeDoMapa().m || 1.5) > 18) {
      avisaNaMesa(infoDoToken(al[0]).nome + ' está a mais de 18 m.');
      return;
    }
    const go = () => {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.insp = (+g.res.insp || 0) + 1;
      });
      pedeCondicoes([al[0].id], [], 'Inspiração de Bardo', { src: tk.id, bi: R_.info, ...(duracaoDoEfeito(f.sis === '2014' ? '10 minutos' : '1 hora') || {}) });
      avisaNaMesa('✨ ' + infoDoToken(al[0]).nome + ' recebeu Inspiração de Bardo (' + R_.info + ').');
    };
    if (idDoTurnoAtual(tk))
      pedeAcao(
        'bo',
        g => {
          gastaAcao(g, tk);
          go();
        },
        { src: tk }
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
  ljadd(b) {
    const x = itensDaLoja().find(y => y.id === b.dataset.v);
    if (!x) return;
    const L = LOJA.cesta.find(l => l.id === x.id && !x.base);
    if (L) L.q++;
    else {
      const bw = x.base === 'w' ? 17 : x.base === 'a' ? 'malha' : null;
      LOJA.cesta.push({
        id: x.id,
        n: x.n,
        q: 1,
        base: x.base || '',
        b: bw,
        pr: x.pr + (x.base === 'w' ? PRECO_ARMAS[ARMAS_DND[17][0]] || 0 : x.base === 'a' ? PRECO_ARMADURAS.malha || 0 : 0)
      });
    }
    desenhaCesta();
    b.textContent = '✓ Na cesta';
    setTimeout(() => {
      if (b.isConnected) b.textContent = '+ Cesta';
    }, 900);
  },
  ljq(b) {
    const l = LOJA.cesta[+b.dataset.v];
    if (!l) return;
    l.q = Math.max(0, l.q + +b.dataset.k);
    if (!l.q) LOJA.cesta.splice(+b.dataset.v, 1);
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
    const f = fichaAberta();
    if (!f || !LOJA.cesta.length) return;
    const tot = totalDaCesta();
    let M = null;
    if (LOJA.pagar) {
      M = pagarComMoedas(moedasDaFicha(f), tot * 100);
      if (!M) {
        avisaNaMesa('Moedas insuficientes.');
        return;
      }
    }
    const C = LOJA.cesta.slice(),
      nItens = C.reduce((a, l) => a + l.q, 0);
    mudaFicha(g => {
      C.forEach(l => levarDaLoja(g, l));
      if (M) {
        g.moedas = g.moedas || {};
        g.moedas.po = M.po;
        g.moedas.pp = M.pp;
        g.moedas.pc = M.pc;
      }
    });
    LOJA.cesta = [];
    fechaJanela();
    mostraRolagem({
      label: '💰 Compra feita',
      total: nItens + (nItens > 1 ? ' itens' : ' item'),
      det: esc(C.map(l => (l.q > 1 ? l.q + '× ' : '') + l.n).join(', ')) + (LOJA.pagar ? ' · pagou ' + esc(precoTexto(tot)) : ' · sem custo'),
      mudo: true
    });
  },
  flhp(b) {
    const i = b.closest('.flado') && b.closest('.flado').querySelector('.fl-v'),
      v = i && i.value;
    if (!+v) return;
    valorDePvForcado = v;
    try {
      ({ d: act.hpd, c: act.hpc, t: act.hpt })[b.dataset.v]();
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
  atordoar(b) {
    const f = fichaAberta();
    if (!f) return;
    const id = b.dataset.r,
      c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === id);
    if (!R_ || R_.max - (+(f.res || {})[id] || 0) <= 0) {
      avisaNaMesa('Sem ' + (R_ ? R_.n : 'pontos') + '.');
      return;
    }
    const cd = 8 + c.pb + c.m.sab,
      v14 = f.sis === '2014',
      tk = SESSAO ? tokenDaFichaAberta() : null,
      tx = v14
        ? 'CON CD ' + cd + ' ou atordoado até o fim do seu próximo turno.'
        : 'CON CD ' +
          cd +
          (' ou atordoado até o começo do seu próximo turno; se passar, deslocamento pela metade ' + 'e o próximo ataque contra ele tem vantagem.');
    if (!SESSAO || !tk) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res[id] = (+g.res[id] || 0) + 1;
      });
      mostraRolagem({ label: 'Golpe Atordoante', total: 'CD ' + cd, det: esc(tx), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== tk.id);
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
      ef: { src: tk.id, n: 1, q: v14 ? 'fim' : 'ini', anc: 'src' },
      // 2024: quem passa fica com o deslocamento pela metade e o próximo ataque contra ele tem vantagem, até o começo do seu turno
      efOk: v14
        ? null
        : [
            { src: tk.id, n: 1, q: 'ini', anc: 'src', vel: 0.5, rot: 'lento' },
            { src: tk.id, n: 1, q: 'ini', anc: 'src', ac: 1, uma: 1, rot: 'exposto' }
          ],
      src: tk.id
    });
  },
  radiancia() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'canal_c');
    if (!R_ || R_.max - (+(f.res || {}).canal_c || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + c.pb + c.m.sab,
      cl = nivelNaClasse(f, 'clerigo'),
      tk = SESSAO ? tokenDaFichaAberta() : null,
      txt =
        'Dissipa Escuridão mágica a até 9 m; as criaturas que você escolher na área fazem CON CD ' +
        cd +
        ' ou sofrem 2d10+' +
        cl +
        ' radiante (metade se passarem).';
    if (!SESSAO || !tk) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_c = (+g.res.canal_c || 0) + 1;
      });
      mostraRolagem({ label: '☀ Radiância da Aurora', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== tk.id);
    if (!al.length) {
      avisaNaMesa('Marque no mapa quem a luz atinge (a até 9 m).');
      return;
    }
    const lon = al.filter(t => metrosEntre(tk, t) > 9);
    if (lon.length) {
      avisaNaMesa('Fora dos 9 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_c = (+g.res.canal_c || 0) + 1;
    });
    if (idDoTurnoAtual(tk)) gastaAcao('ac', tk);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'con',
      cd,
      nome: 'Radiância da Aurora',
      dano: { expr: '2d10+' + cl, tipo: 'radiante', metade: true },
      src: tk.id
    });
    avisaNaMesa(txt);
  },
  iranat() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'canal_p');
    if (!R_ || R_.max - (+(f.res || {}).canal_p || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const cd = 8 + c.pb + c.m.car,
      tk = SESSAO ? tokenDaFichaAberta() : null,
      txt =
        'Criaturas que você escolher a até 4,5 m fazem FOR CD ' + cd + ' ou ficam Contidas por 1 minuto, repetindo a salvaguarda no fim de cada turno delas.';
    if (!SESSAO || !tk) {
      mudaFicha(g => {
        g.res = g.res || {};
        g.res.canal_p = (+g.res.canal_p || 0) + 1;
      });
      mostraRolagem({ label: '🌿 Ira da Natureza', total: 'CD ' + cd, det: esc(txt), mudo: true });
      return;
    }
    const al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== tk.id);
    if (!al.length) {
      avisaNaMesa('Marque no mapa os alvos (a até 4,5 m).');
      return;
    }
    const lon = al.filter(t => metrosEntre(tk, t) > 4.5);
    if (lon.length) {
      avisaNaMesa('Fora dos 4,5 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_p = (+g.res.canal_p || 0) + 1;
    });
    if (idDoTurnoAtual(tk)) gastaAcao('ac', tk);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'for',
      cd,
      nome: 'Ira da Natureza',
      cond: ['contido'],
      ef: { src: tk.id, ...(duracaoDoEfeito('1 minuto') || {}), rep: { at: 'for', cd, q: 'fim' } },
      src: tk.id
    });
    avisaNaMesa(txt);
  },
  sentido() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      v14 = f.sis === '2014',
      rid = v14 ? 'sentido' : 'canal_p',
      R_ = recursosDaFicha(f, c).find(x => x.id === rid);
    if (!R_ || R_.max - (+(f.res || {})[rid] || 0) <= 0) {
      avisaNaMesa(v14 ? 'Sem usos de Sentido Divino (voltam no descanso longo).' : 'Sem usos de Canalizar Divindade.');
      return;
    }
    const tk = SESSAO ? tokenDaFichaAberta() : null,
      txt = v14
        ? 'Até o fim do seu próximo turno você sabe onde está e de que tipo é qualquer celestial, ' +
          'corruptor ou morto-vivo a até 18 m sem cobertura total, e percebe lugares e objetos ' +
          'consagrados ou profanados.'
        : 'Por 10 minutos você percebe celestiais, corruptores e mortos-vivos a até 18 m (sem ' + 'cobertura total) e lugares consagrados ou profanados.';
    mudaFicha(g => {
      g.res = g.res || {};
      g.res[rid] = (+g.res[rid] || 0) + 1;
    });
    if (tk && idDoTurnoAtual(tk)) gastaAcao(v14 ? 'ac' : 'bo', tk);
    if (!tk) {
      mostraRolagem({ label: '✦ Sentido Divino', total: '18 m', det: esc(txt), mudo: true });
      return;
    }
    const TIPO = /^(celestial|corruptor|morto-vivo|enxame de mortos-vivos)/i,
      ach = [...MAPA.toks.values()]
        .filter(
          t => t.id !== tk.id && !(t.oculto && !SESSAO.souMestre) && t.dados && t.dados.mon && TIPO.test(t.dados.mon.tipoM || '') && metrosEntre(tk, t) <= 18
        )
        .sort((a, b) => metrosEntre(tk, a) - metrosEntre(tk, b));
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
              .map(
                t =>
                  '<b>' +
                  esc(nomeVisto(t)) +
                  '</b> (' +
                  esc(String(t.dados.mon.tipoM).split(' (')[0].toLowerCase()) +
                  ', ' +
                  Math.round(metrosEntre(tk, t)) +
                  ' m)'
              )
              .join(' · ') + '<br>'
          : 'Nenhum celestial, corruptor ou morto-vivo a até 18 m.<br>') +
        '<span class="mute">' +
        esc(txt) +
        ' Quem estiver atrás de cobertura total não aparece: o mestre confere.</span>',
      mudo: true
    });
  },
  abjurar() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'canal_p');
    if (!R_ || R_.max - (+(f.res || {}).canal_p || 0) <= 0) {
      avisaNaMesa('Sem usos de Canalizar Divindade.');
      return;
    }
    const mx = Math.max(1, c.m.car),
      cd = 8 + c.pb + c.m.car,
      tk = SESSAO ? tokenDaFichaAberta() : null;
    if (!SESSAO || !tk) {
      mostraRolagem({
        label: 'Abjurar Inimigos',
        total: 'CD ' + cd,
        det: esc(
          'Até ' +
            mx +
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
    let al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && t.id !== tk.id);
    if (!al.length) {
      avisaNaMesa('Marque os alvos no mapa primeiro (até ' + mx + ').');
      return;
    }
    const lon = al.filter(t => quadradosEntre(tk, t) * (+gradeDoMapa().m || 1.5) > 18);
    if (lon.length) {
      avisaNaMesa('Fora dos 18 m: ' + lon.map(t => infoDoToken(t).nome).join(', ') + '.');
      return;
    }
    if (al.length > mx) {
      avisaNaMesa('Abjurar Inimigos alcança até ' + mx + ' criatura(s) (seu modificador de Carisma).');
      return;
    }
    mudaFicha(g => {
      g.res = g.res || {};
      g.res.canal_p = (+g.res.canal_p || 0) + 1;
    });
    if (idDoTurnoAtual(tk)) gastaAcao('ac', tk);
    pedeSalvaguarda({
      alvos: al.map(t => t.id),
      at: 'sab',
      cd,
      nome: 'Abjurar Inimigos',
      cond: ['amedrontado'],
      ef: { src: tk.id, ...(duracaoDoEfeito('1 minuto') || {}) },
      src: tk.id
    });
  },
  /* Cura pelas Mãos: tira da reserva e cura você ou o alvo marcado no mapa */
  maosUsar() {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === 'maos');
    if (!R_) return;
    const left = R_.max - (+(f.res || {}).maos || 0),
      al = SESSAO && MAPA.alvos && [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(Boolean),
      nmA = al ? infoDoToken(al).nome : f.nome;
    abreJanela(
      `<h3>✋ Cura pelas Mãos</h3><p class="mute">Reserva: <b>${left}</b> de ${R_.max}. Toque numa criatura: ` +
        (al ? 'o alvo marcado no mapa' : 'você mesmo (marque um alvo no mapa para curar outra pessoa)') +
        `.</p>` +
        `<label>Quanto curar<input id="maos-v" type="number" inputmode="numeric" min="0" max="${left}" value="${Math.min(left, 5)}">` +
        (`</label>` +
          `${(() => {
            const pal = (f.classes.find(x => x.c === 'paladino') || {}).n || 0,
              L = [
                ['envenenado', 'Envenenado'],
                ...(f.sis !== '2014' && pal >= 14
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
              `<p class="mute" style="font-size:13px;margin:10px 0 4px">Tirar condições (5 pontos cada${f.sis !== '2014' && pal >= 14 ? ', Toque Restaurador' : ''}):</p>` +
              (`<div class="row" style="gap:6px;flex-wrap:wrap">` +
                L.map(
                  ([k, n]) =>
                    `<label class="chip" style="cursor:pointer"><input type="checkbox" data-maosc="${k}" style="width:16px;min-height:16px"> ${n}</label>`
                ).join('') +
                `</div>`)
            );
          })()}<div` +
          ` class="row" style="justify-content:flex-end;gap:8px;margin-top:10px">`) +
        `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="maosCura" data-v="${al ? esc(al.id) : ''}">Curar ${esc(nmA)}</button>` +
        `</div>`
    );
  },
  endconc() {
    mudaFicha(f => (f.conc = ''));
  },
  rconc() {
    rolaConcentracao(10);
  },
  itadd() {
    const k = $('#it-k').value,
      d = TALENTOS_E_ITENS.I[k];
    if (d && d.eqt && CRIACOES[k.slice(3)]) {
      mudaFicha(f => {
        atualizaDefesas(f);
        equipamentoDeCriacao(f, CRIACOES[k.slice(3)]);
      });
      mostraRolagem({ label: d.n, total: '✓', det: 'Adicionado em Armas, armaduras e escudos.' });
      return;
    }
    if (d && EH_ESCUDO_ANTIGO.test(k)) {
      mudaFicha(f => {
        atualizaDefesas(f);
        const id = uid();
        f.defesa.push({ id, t: 'escudo', n: d.n, base: 2, bonus: +d.fx.ca || 0, kg: 3, sintReq: !!d.sint, sint: false });
        f.defEsc = id;
        sincronizaDefesa(f);
      });
      return;
    }
    if (d && EH_ARMADURA_ANTIGA.test(k)) {
      abreJanela(
        `<h3>${esc(d.n)}</h3><div><label for="ma-b">Armadura base</label><select id="ma-b">${armaduraDoModo(fichaAberta())
          .filter(([q]) => q !== 'nenhuma')
          .map(([q, v]) => `<option value="${q}">${v[0]} (CA ${v[1]})</option>`)
          .join('')}</select>` +
          `</div><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="maok" data-k="${k}">Adicionar</button></div>`
      );
      return;
    }
    if (d && d.arma !== undefined) {
      abreJanela(
        `<h3>${esc(d.n)}</h3><p class="mute" style="margin:0">${esc(d.r || '')}</p><div><label for="mw-b">Arma base</label>` +
          `<select id="mw-b">${ARMAS_DND.map((x, i) => `<option value="${i}">${x[0]} (${x[1]})</option>`).join('')}</select>` +
          `</div><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="mwok" data-k="${k}">Adicionar</button></div>`
      );
      return;
    }
    mudaFicha(f => adicionaItem(f, k));
  },
  eqadd() {
    const v = $('#eq-add').value;
    if (v === 'wcustom') {
      act.eqnova();
      return;
    }
    if (v[0] === 's' || v[0] === 'S') {
      swEquipamentoAdiciona(v);
      return;
    } /* arma ou escudo do SW5e */
    if (v[0] === 'h') {
      const h = CRIACOES[v.slice(1)];
      if (!h) return;
      mudaFicha(f =>
        f.armas.push({
          base: h.base || '',
          nome: h.nome || 'Arma',
          dado: h.dado || '1d6',
          tipo: h.tipo2 || 'cortante',
          flag: h.flag || '',
          props: (h.props || []).slice(),
          profMan: '',
          bonus: +h.bonus || 0,
          bdano: +h.bdano || 0,
          attr: 'auto',
          kg: +h.kg || 0,
          sintReq: !!h.sintReq,
          obs: h.r || '',
          ativa: true,
          sint: false
        })
      );
      return;
    }
    if (v[0] === 'E') {
      const h = CRIACOES[v.slice(1)];
      if (!h) return;
      mudaFicha(f => {
        atualizaDefesas(f);
        const id = uid();
        f.defesa.push({ id, t: 'escudo', n: h.nome || 'Escudo', base: +h.ca || 2, bonus: 0, kg: +h.kg || 0 });
        if (!f.defEsc) f.defEsc = id;
        sincronizaDefesa(f);
      });
      return;
    }
    if (v[0] === 'w') {
      const x = ARMAS_DND[+v.slice(1)];
      mudaFicha(f => f.armas.push({ nome: x[0], dado: x[1], tipo: x[2], flag: x[3], prof: true, bonus: 0, attr: 'auto', ativa: true }));
      return;
    }
    mudaFicha(f => {
      atualizaDefesas(f);
      const id = uid();
      if (v[0] === 'a') {
        const k = v.slice(1);
        f.defesa.push({ id, t: 'armadura', k, n: ARMADURAS[k][0], bonus: 0, kg: PESO_DA_ARMADURA[k] || 0 });
        if (!f.defArm) f.defArm = id;
      } else {
        f.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
        if (!f.defEsc) f.defEsc = id;
      }
      sincronizaDefesa(f);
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
  slot(b) {
    mudaFicha(f => {
      const k = b.dataset.k,
        j = +b.dataset.v,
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
  spatk(b) {
    const v = () => act.spatk(b);
    if (SESSAO && tokenDaFichaAberta() && (!podeAgir(v) || !confirmaAtaque(null, tokenDaFichaAberta(), v))) return;
    rolaD20('Ataque mágico · ' + b.dataset.l, +b.dataset.v, { ataque: true, cbOk: true, eco: 'ac', fxMag: true, src: (tokenDaFichaAberta() || {}).id });
  },
  glu(b, e) {
    if (e && e.target.closest('.lermais')) return;
    const n = 30;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'bolha';
      const sz = 8 + Math.random() * 34;
      d.style.cssText =
        `left:${Math.random() * 100}vw;width:${sz}px;height:${sz}px;--t:${3 + Math.random() * 3}s;--dx:${Math.random() * 80 - 40}px;animation-delay:` +
        `${Math.random() * 1.2}s`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 7500);
    }
    const frases = [
        'Glu glu glu! 🐟',
        "O personagem respira fundo… debaixo d'água.",
        'Um peixe sábio aprova este nome.',
        'Você ganhou Inspiração por pura glugluzice.'
      ],
      fr = frases[Math.floor(Math.random() * frases.length)];
    const f = fichaAberta();
    if (fr.includes('Inspiração') && f && !f.insp) {
      f.insp = true;
      salvaFicha(f);
      desenhaFicha();
    }
    mostraRolagem({ label: 'Glu glu glu', total: '🐟', det: fr });
  },
  edtx(b) {
    if (b.dataset.t === 'txt') {
      textoDeEditar(b.dataset.k, b.dataset.o, b.dataset.n);
      return;
    }
    janelaDeEditar(b.dataset.t, +b.dataset.v);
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
  eftog(b) {
    if (!efeitoEditado) return;
    const k = b.dataset.k,
      v = b.dataset.v;
    efeitoEditado[k] = efeitoEditado[k] || [];
    const i = efeitoEditado[k].indexOf(v);
    if (i >= 0) efeitoEditado[k].splice(i, 1);
    else efeitoEditado[k].push(v);
    b.classList.toggle('on', i < 0);
    b.setAttribute('aria-pressed', i < 0);
  },
  mcsalva(b) {
    const n = $('#mc-n').value.trim(),
      er = $('#mc-err');
    if (!n) {
      $('#mc-n').focus();
      er.textContent = 'Dê um nome à magia.';
      return;
    }
    const dado = $('#mc-d').value.trim();
    if (dado) {
      try {
        leExpressao(dado.replace(/mod/gi, '0'));
      } catch (e) {
        er.textContent = 'Os dados não estão num formato válido (ex.: 3d8, 2d4+mod).';
        return;
      }
    }
    const ef = clone(efeitoEditado || {});
    ['cond', 'condEu'].forEach(k => {
      if (ef[k] && !ef[k].length) delete ef[k];
    });
    const at = $('#mc-at').value,
      am = +$('#mc-am').value || 0,
      af = $('#mc-af').value,
      as = +$('#mc-as').value || 0,
      aw = +$('#mc-aw').value || 0,
      ar = af && as ? { f: af, m: as, ...(aw && (af === 'linha' || af === 'muralha') ? { w: aw } : {}) } : null,
      arL = ar ? areaDaDefesa(ar).lab : '',
      alcTxt =
        at === 'toque'
          ? 'Toque'
          : at === 'vista'
            ? 'Visão'
            : at === 'ilim'
              ? 'Ilimitado'
              : at === 'dist'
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
      alc: { t: at, m: am || '' },
      ar,
      cd: +$('#mc-cd').value || '',
      carga: $('#mc-cg').value || '',
      dur: $('#mc-du').value.trim() || 'Instantânea',
      conc: $('#mc-c').checked,
      res: $('#mc-r').value.trim(),
      ef: Object.keys(ef).length ? ef : null
    };
    const i = b.dataset.v != null ? +b.dataset.v : null,
      f0 = fichaAberta();
    if (f0.magias.some((m, k) => k !== i && String(m.nome).toLowerCase() === n.toLowerCase())) {
      er.textContent = 'Já existe uma magia com esse nome na ficha.';
      return;
    }
    if (i == null && MAGIAS_DND.porNome[n.toLowerCase()]) {
      er.textContent = 'Já existe uma magia do livro com esse nome. Use outro nome ou adicione pelo catálogo.';
      return;
    }
    const nv = +$('#mc-l').value;
    fechaJanela();
    mudaFicha(f => {
      if (i != null) {
        const m = f.magias[i];
        m.nome = n;
        m.nv = nv;
        m.dano = dado;
        m.def = def;
      } else f.magias.push({ nome: n, nv, dano: dado, prep: true, cls: classeQueConjura(f, calcula(f)), def });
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
      mx = Math.max(0, Math.min(20, +$('#mu-max').value || 0)),
      r = $('#mu-r').value;
    fechaJanela();
    mudaFicha(f => {
      const m = f.magias[i];
      if (mx) m.usos = { max: mx, u: Math.min(mx, (m.usos && +m.usos.u) || 0), r };
      else delete m.usos;
    });
  },
  musopip(b, e) {
    if (e) e.stopPropagation();
    mudaFicha(f => {
      const m = f.magias[+b.dataset.v],
        j = +b.dataset.k;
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
    const p = b.parentElement.querySelector('p');
    if (!p) return;
    const k = chaveTxt(p.textContent);
    descricaoMostra.has(k) ? descricaoMostra.delete(k) : descricaoMostra.add(k);
    p.classList.toggle('mostra', descricaoMostra.has(k));
  },
  frfecha() {
    fechaFichaRapida();
  },
  frcompleta() {
    const f = minhaFicha();
    fechaFichaRapida(true);
    if (f) {
      idDaFichaAberta = f.id;
      vaiPara('ficha');
    }
  },
  magtipo(b) {
    COMBATE.tpE = { i: +b.dataset.v, t: b.dataset.k, ok: 1 };
    fechaJanela();
    menuDeConjurar(+b.dataset.v);
  },
  castja(b) {
    fechaJanela();
    menuDeConjurar(+b.dataset.v, true);
  },
  cmdesc(b) {
    const box = b.nextElementSibling;
    if (!box) return;
    const ab = box.hidden;
    if (ab && !box.innerHTML) box.innerHTML = magiaTextoHTML(fichaAberta(), b.dataset.v);
    box.hidden = !ab;
    b.setAttribute('aria-expanded', ab);
    b.textContent = ab ? 'Ocultar descrição ▴' : 'Descrição completa ▾';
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
  invmodo(b) {
    mudaFicha(f => {
      atualizaGruposDoInventario(f);
      f.invModo = b.dataset.v;
      if (f.invModo === 'manual' && !f.invGrupos.length)
        [
          ['Armas', ['arma', 'municao']],
          ['Armaduras e escudos', ['armadura', 'escudo']],
          ['Itens mágicos', ['magico']],
          ['Consumíveis', ['consumivel']],
          ['Ferramentas e kits', ['ferramenta']],
          ['Equipamento', ['equip', 'outro']]
        ].forEach(([n, t]) => f.invGrupos.push({ id: uid(), n, pai: '', tipos: t }));
    });
  },
  pvreset() {
    mudaFicha(f => {
      f.pv.bonus = 0;
      const c = calcula(f);
      if (f.pv.atual > c.pv) f.pv.atual = c.pv;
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
      `<h3>Exportar ficha</h3><p class="mute" style="margin:0">Copie o texto abaixo e guarde onde quiser. Use “Importar” na tela inicial para trazer de volta.</p>` +
        `<textarea id="exp" readonly style="min-height:220px;font-size:13px">${esc(j)}</textarea><div class="row" style="justify-content:flex-end">` +
        `<button class="btn" data-a="fechamodal">Fechar</button><button class="btn pri" data-a="copiar">Copiar</button>` +
        `</div>`
    );
  },
  apagar() {
    abreJanela(
      `<h3>Apagar “${esc(fichaAberta().nome)}”?</h3><p class="mute" style="margin:0">A ficha some de todos os seus aparelhos. Se quiser guardar uma cópia, exporte antes.</p>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="doapagar">Apagar</button></div>`
    );
  },
  /* Mão da Cura (Guerreiro da Misericórdia, 190-subclasses-mesa): 1 ponto, cura dado de Artes Marciais + SAB; no 6º tira uma condição */
  maocura(b) {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      id = b.dataset.r,
      { resta } = usosRestantes(f, c, id);
    if (resta <= 0) return avisaNaMesa('Sem pontos para a Mão da Cura.');
    const tk = SESSAO ? tokenDaFichaAberta() : null,
      { alvo, erro } = tk ? alvoDaCura(tk) : {};
    if (erro) return avisaNaMesa(erro);
    const rolagem = rolaExpressao(dadoArtesMarciais(f) + comSinal(c.m.sab)),
      v = Math.max(0, rolagem.total);
    gastaUsos(id, 1);
    curaNoAlvo(f, c, alvo, v);
    const tirou = alvo && nivelNaClasse(f, 'monge') >= 6 ? tiraCondicaoDoMedico(alvo) : '';
    mostraRolagem({
      label: '✋ Mão da Cura' + (alvo && alvo !== tk ? ' · ' + infoDoToken(alvo).nome : ''),
      total: '+' + v,
      det: esc(rolagem.det || '') + (tirou ? ' · Toque do Médico: tirou ' + esc(nomeDaCondicao(tirou)) : ''),
      mudo: true
    });
  },
  /* Luz Curativa e Guerreiro dos Deuses: escolher quantos dados gastar */
  dadoscura(b) {
    const f = fichaAberta();
    if (!f) return;
    abreJanela(reservaDeCuraHTML(f, calcula(f), b.dataset.r));
  },
  dadoscurafaz(b) {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      id = b.dataset.r,
      cfg = RESERVAS_DE_CURA[id],
      { R_, resta } = usosRestantes(f, c, id),
      q = Math.min(+b.dataset.v || 1, resta, cfg ? cfg.maxPorUso(f, c) : 0);
    if (!cfg || !R_ || q <= 0) return;
    const tk = SESSAO ? tokenDaFichaAberta() : null,
      { alvo, erro } = tk ? (cfg.outros ? alvoDaCura(tk) : { alvo: tk }) : {};
    if (erro) return avisaNaMesa(erro);
    const rolagem = rolaExpressao(q + 'd' + cfg.lado),
      v = Math.max(0, rolagem.total);
    fechaJanela();
    gastaUsos(id, q);
    curaNoAlvo(f, c, alvo, v);
    mostraRolagem({
      label: '✨ ' + R_.n.replace(/ \(d\d+\)$/, '') + (alvo && alvo !== tk ? ' · ' + infoDoToken(alvo).nome : ''),
      total: '+' + v,
      det: esc(rolagem.det || q + 'd' + cfg.lado) + ' · restam ' + (resta - q),
      mudo: true
    });
  },
  /* Forma Estrelada (190-subclasses-mesa) */
  estrela() {
    const f = fichaAberta();
    if (f) abreJanela(constelacaoHTML(f, !!f.estrela));
  },
  estrelaliga(b) {
    const f = fichaAberta();
    if (!f) return;
    const c = calcula(f),
      trocando = !!f.estrela;
    if (trocando && nivelNaClasse(f, 'druida') < 10) return avisaNaMesa('Só no 10º nível dá para trocar a constelação sem sair da forma.');
    if (!trocando && usosRestantes(f, c, 'forma').resta <= 0) return avisaNaMesa('Sem usos de Forma Selvagem.');
    const k = b.dataset.v;
    fechaJanela();
    mudaFicha(g => {
      if (!trocando) {
        g.res = g.res || {};
        g.res.forma = (+g.res.forma || 0) + 1;
      }
      poeConstelacao(g, k);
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
  compcria(b) {
    const f = fichaAberta();
    fechaJanela();
    if (f) companheiroCria(f, b.dataset.v);
  },
  /* Passo Distante e Galhos da Árvore (190-subclasses-mesa) */
  passodistante() {
    passoDistante();
  },
  galhos() {
    const f = fichaAberta();
    if (f) galhosDaArvore(f);
  }
});
