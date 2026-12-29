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
      d = PROFS.FN[k] || [k, k, 'int'],
      vantagem = comVantagem(tokenDaFichaAberta(), 'chk', '', desvantagemDaArmadura(contas, (ficha.ferA || {})[k] || d[2]));
    rolaD20(d[1], ferramentaBonus(ficha, contas, k), {
      daFicha: fichaAberta().id,
      ...vantagem,
      dd: [...(vantagem.dd || []), ...dadosNaFerramenta(ficha, k)], // 1d4 da Marca do Dragão com ferramentas (40-ficha/218)
      ...minimoDoDragao(ficha, (ficha.ferA || {})[k] || d[2])
    });
  },
  chk(b) {
    const contas = calcula(fichaAberta()),
      a = b.dataset.v;
    rolaD20('Teste de ' + NOME_DO_ATRIBUTO[a], contas.m[a] + contas.it.chk, {
      daFicha: fichaAberta().id,
      ...comVantagem(tokenDaFichaAberta(), 'chk', a, desvantagemDaArmadura(contas, a)),
      ...minimoDoDragao(fichaAberta(), a),
      ...(a === 'car' && (fichaAberta().dmgX || {}).labia ? { min: 15 } : {}), // magia Lábia
      ...poderIndomavel(fichaAberta(), a, contas.m[a] + contas.it.chk) // 40-ficha/201
    });
  },
  svr(b) {
    const contas = calcula(fichaAberta()),
      a = b.dataset.v,
      mf = minhaFicha(),
      AB = SESSAO && mf && fichaAberta() && mf.id === fichaAberta().id ? auraMinha() : { v: 0 };
    rolaD20('Salvaguarda de ' + NOME_DO_ATRIBUTO[a] + (AB.v ? ' (' + AB.n + ' ' + comSinal(AB.v) + ')' : ''), contas.sv[a] + AB.v, {
      daFicha: fichaAberta().id,
      ...comVantagem(tokenDaFichaAberta(), 'sv', a, desvantagemDaArmadura(contas, a)),
      ...poderIndomavel(fichaAberta(), a, contas.sv[a] + AB.v, true)
    });
  },
  skr(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      k = botao.dataset.v,
      sa = (ficha.skA || {})[k] || (PERICIAS.find(x => x[0] === k) || [])[2],
      vantagem = comVantagem(tokenDaFichaAberta(), 'chk', sa, {
        pericia: k,
        ...desvantagemDaArmadura(contas, sa, k === 'furt' && contas.furtDes),
        ...((contas.it.skv && contas.it.skv[k]) || andaNaSurdina(ficha, k) || olhaComCalma(ficha, k) ? { adv: true } : {}) // vantagem dada por item (Capa Élfica, Olhos de Águia...)
      });
    const daMagia = bonusNaPericia(tokenDaFichaAberta(), k); // Passos sem Rastro (mod/mesa/060)
    rolaD20(NOME_DA_PERICIA[k] + (daMagia ? ' (' + comSinal(daMagia) + ' de magia)' : ''), contas.sk[k] + daMagia, {
      daFicha: fichaAberta().id,
      ...vantagem,
      dd: [...(vantagem.dd || []), ...dadosNaPericia(ficha, k)], // 1d4 da Marca do Dragão e parecidos (40-ficha/218)
      ...minimoDoDragao(ficha, sa),
      ...pisoDaPericia(ficha, k), // Talento Confiável, Língua de Prata (40-ficha/214)
      ...poderIndomavel(ficha, sa, contas.sk[k]) // 40-ficha/201
    });
    gastaTesteArmado(ficha, k); // mod/ficha/242
  },
  ini() {
    const f = fichaAberta(),
      c = calcula(f);
    rolaD20('Iniciativa', c.ini, {
      daFicha: f.id,
      ...comVantagem(tokenDaFichaAberta(), 'ini', '', { adv: c.iniVant, ...desvantagemDaArmadura(c, f.iniA || 'des') })
    });
    recuperaNaIniciativa(null); // Fúria Persistente, Metabolismo, Foco Perfeito... (40-ficha/201)
  },
  atk(botao) {
    const ficha = fichaAberta(),
      contas = calcula(ficha),
      arma = ficha.armas[+botao.dataset.v],
      ataque = contaDoAtaque(ficha, arma, contas),
      sT = tokenDaFichaAberta();
    if (!armaServeNaForma(ficha, arma)) return avisaNaMesa('🐾 Em Forma Selvagem, só os ataques da fera.'); // 256
    if (situacaoLigada(sT)) ataque.sit = 1;
    escolheAlvoDoVoto(ficha); // Voto de Inimizade (250)
    escolheAlvoDoArco(ficha); // Arco Juramentado (250)
    escolheAlvoDaMarca(ficha); // Marca do Caçador e Bruxaria (254)
    const extras = extrasDoAtaque(ficha, contas, arma, ataque);
    const criaFlecha = flechaDeEnergia(ficha, contas, arma); // Tiro Arcano (40-ficha/238): sem munição
    if (!criaFlecha && !municaoPode(ficha, arma, () => act.atk(botao), swMunicaoDoAtaque(ficha, arma))) return;
    if (!temArmaNaMao(ficha, arma, () => act.atk(botao))) return;
    if (!podeAgir(() => act.atk(botao))) return;
    if (!confirmaAtaque(alcanceDoGolpe(ficha, arma), tokenDaFichaAberta(), () => act.atk(botao))) return;
    if (!recargaPode(ficha, arma, () => act.atk(botao))) return;
    if (ataqueSoDoPacto(ficha, arma)) return; // Lâmina Sedenta (255)
    pedeAcao(
      'atk',
      g_ => {
        gastaAcao(g_ && { ...g_, arma });
        marcaRecarga(g_, ficha, arma);
        if (!criaFlecha) municaoGasta(ficha, arma, swMunicaoDoAtaque(ficha, arma));
        arremessaArma(ficha, arma);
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
          alc: alcanceDoGolpe(ficha, arma),
          tipo: tipoDeDanoDaArma(ficha, arma) || '',
          crit: ataque.crit,
          mst: maestriaAplicavel(ficha, arma, ataque, contas),
          after: {
            label: 'Dano · ' + arma.nome + (extras.labs.length ? ' + ' + extras.labs.join(' + ') : ''),
            expr: juntaDano(ataque.rola, extras.e.concat(extras.cx ? [extras.cx] : [])),
            partes: [
              ...partesDoDano(extras.cx ? ataque.rola + '+' + extras.cx : ataque.rola, tipoDeDanoDaArma(ficha, arma)), // Pacto da Lâmina (40-ficha/255)
              ...extras.e.map((e, q) => [String(e).replace(/^\+/, ''), extras.et[q] || tiposDe(tipoDeDanoDaArma(ficha, arma))[0] || arma.tipo || ''])
            ],
            fl: marcaDaArma(ficha, contas, arma), // 221
            gasta: extras.gasta,
            off: extras.off
          },
          ...(arma.fera === undefined ? {} : { noAcerto: efeitoDaFera(arma, sT) }), // 256
          ...(armaBase(arma) === 'Rede' ? redeExtra(ficha, contas) : {}),
          ...swExtrasDoAtaque(ficha, arma, ataque, contas),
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
    rolaLivre('Dano · ' + arma.nome + (extras.labs.length ? ' + ' + extras.labs.join(' + ') : ''), juntaDano(k.rola, extras.e));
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
        ficha.morte.f = falhasQueMatam(ficha);
        avisoMorte = 'O dano que passou de 0 PV é igual ou maior que o máximo de PV: morte instantânea.';
      } else if (jaCaido) {
        ficha.morte.f = Math.min(falhasQueMatam(ficha), (+ficha.morte.f || 0) + 1);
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
      ganhaPv(f, calcula(f).pv, v);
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
      r1 = d20DaFicha(fichaAberta()), // Sortudo do halfling (40-ficha/199)
      r2 = mv ? d20DaFicha(fichaAberta()) : r1,
      natural = mv > 0 ? Math.max(r1, r2) : Math.min(r1, r2),
      antes = { morte: clone(fichaAberta().morte), pv: fichaAberta().pv.atual },
      dona = fichaAberta().id;
    const aplica = (d20, titulo) => {
      mudaFicha(f => {
        f.morte = clone(antes.morte);
        f.pv.atual = antes.pv;
        if (d20 === 20) {
          f.pv.atual = 1;
          f.morte = { s: 0, f: 0 };
        } else if (d20 === 1) f.morte.f = Math.min(falhasQueMatam(f), f.morte.f + 2);
        else if (d20 >= 10) f.morte.s = Math.min(3, f.morte.s + 1);
        else f.morte.f = Math.min(falhasQueMatam(f), f.morte.f + 1);
      });
      mostraRolagem({
        label: titulo,
        total: d20,
        det: d20 === 20 ? 'Recupera 1 PV!' : d20 === 1 ? 'Duas falhas' : d20 >= 10 ? 'Sucesso' : 'Falha',
        nat: d20,
        insp:
          d20 < 10 && podeUsarInspiracao(fichaAberta(), mv)
            ? {
                ficha: dona,
                // desfaz a falha e conta só o novo resultado
                refaz: ficha =>
                  fichaAberta() &&
                  fichaAberta().id === dona &&
                  aplica(rolaComInspiracao(ficha, { nat: d20, outro: mv ? Math.max(r1, r2) : null, modo: mv }).nat, titulo + ' · ' + nomeDaInspiracao(ficha))
              }
            : null
      });
    };
    aplica(natural, 'Teste contra a morte');
  },
  hd(b) {
    const ficha = fichaAberta(),
      i = +b.dataset.v,
      contas = calcula(ficha),
      d = CLASSES[ficha.classes[i].c].d;
    const r = (tracosDe(ficha) || {}).hd ? { total: d, det: 'máximo de d' + d + ' (Cura Troll)' } : rolaExpressao('1d' + d);
    const hx = ((tracosDe(ficha) || {}).hdx || 0) + curaDoSadhaka(ficha), // Concentração Inabalável (40-ficha/239)
      heal = curaMinimaDoDuravel(ficha, contas, Math.max(0, r.total + contas.m.con + hx)); // Durável de 2014 (40-ficha/199)
    mudaFicha(x => {
      x.hd[i] = (+x.hd[i] || 0) + 1;
      ganhaPv(x, contas.pv, heal);
    });
    mostraRolagem({
      label: 'Dado de vida (cura)',
      total: heal,
      det: r.det + ' ' + comSinal(contas.m.con) + ' CON' + (hx ? ' +' + hx + ' ' + (curaDoSadhaka(ficha) ? 'Concentração Inabalável' : especieDe(ficha).n) : '')
    });
  },
  curto() {
    mudaFicha(ficha => {
      swDescanso(ficha, 'curto');
      ashlaNaFicha(ficha, 0); // Ashla e veneno na arma duram 1 minuto (mod/ficha/224 e 225)
      venenoSeca(ficha);
      descansoDoHomebrew1(ficha); // ritual, forma híbrida e mutagênicos (40-ficha/209)
      descansoDoHomebrew2(ficha); // 40-ficha/210
      descansoDeSuplementos(ficha); // 40-ficha/213
      descansoDosOficiais(ficha); // 40-ficha/215
      descansoDoPrestigio(ficha); // mod/ficha/217
      descansoDoJogador(ficha); // mod/ficha/243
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
    resilienciaCelestial(); // 40-ficha/198
  },
  longo() {
    mudaFicha(ficha => {
      swDescanso(ficha, 'longo');
      descansoDoHomebrew1(ficha); // 40-ficha/209
      descansoLongoDaBase(ficha); // 40-ficha/212
      descansoDosOutrosOficiais(ficha); // mod/ficha/247
      descansoDoHomebrew2(ficha); // 40-ficha/210
      descansoDeSuplementos(ficha); // 40-ficha/213
      descansoDosOficiais(ficha); // 40-ficha/215
      descansoDoPrestigio(ficha); // mod/ficha/217
      descansoDosTracos(ficha); // mod/ficha/242
      descansoDeTasha(ficha); // mod/ficha/245
      descansoDeXanathar(ficha); // mod/ficha/246
      descansoDoJogador(ficha); // mod/ficha/243
      limpaMagiasDePergaminho(ficha); // mod/ficha/220
      pressagioRola(ficha); // Presságio (40-ficha/192)
      ficha.rx = {};
      (ficha.magias || []).forEach(m => {
        if (m.usos && ['curto', 'longo', 'dia'].includes(m.usos.r || 'longo')) m.usos.u = 0;
      });
      delete ficha.pv.auxilio; // o Auxílio dura 8 horas (40-ficha/196)
      delete ficha.pv.consumido; // Consumo de Energia (mod/ficha/260)
      ashlaNaFicha(ficha, 0); // mod/ficha/225
      delete ficha.armaMagica; // Arma Mágica (40-ficha/196)
      delete ficha.pocoes; // poções de 1 hora (40-ficha/197)
      delete ficha.montarias; // as montarias voltam com PV cheios e a ação bônus do corcel (40-ficha/194)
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
          const sobram = ficha.res[k] && gastosDepoisDoDescanso(p, +ficha.res[k]); // mod/ficha/227
          if (sobram) g[k] = sobram;
        });
        recursosDaFicha(ficha, calcula(ficha)).forEach(r => {
          if (r.rest === 'nunca' && ficha.res[r.id]) g[r.id] = ficha.res[r.id];
        });
        ficha.res = g;
      }
      descarregaRunas(ficha); // Filho das Runas (mod/ficha/216)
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
    resilienciaCelestial(); // 40-ficha/198
    descansoLongo14A(); // Bênção da Forja (40-ficha/202)
    mostraAviso('Descanso longo: PV, dados de vida, magias e recursos restaurados.');
  },
  lvl() {
    const ficha = fichaAberta();
    if (nivelCompleto(ficha) >= nivelMaximo(ficha)) return;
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
    const podem = classesQuePodemDescer(ficha); // gestalt (041)
    if (!podem.includes(ci)) ci = podem[podem.length - 1];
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
    continuaGestalt('lvldesce');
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
          ganhaPv(g, contas.pv, valor);
        });
    } else if (ac.k === 'temp') {
      mudaFicha(g => {
        ganhaPvTemporario(g, valor, recurso.n);
      });
    }
    aoUsarRecursoDosLivros(id, ficha); // Grito de Batalha (40-ficha/208)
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
    if (o.depois) o.depois();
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
    if ((!ja || noMeuTurno(tokenDaFichaAberta())) && R_ && R_.max - (+(ficha.res || {}).forma || 0) <= 0) {
      avisaNaMesa('Sem usos de Forma Selvagem até o descanso.');
      return;
    }
    // fora do turno, trocar de fera é corrigir a escolha: não gasta outro uso
    const troca = ja && !noMeuTurno(tokenDaFichaAberta());
    const transforma = () => {
      mudaFicha(ficha => {
        const L = formaLimite(ficha);
        ficha.forma = { i, pv: besta[4] };
        if (!troca) {
          ficha.res = ficha.res || {};
          ficha.res.forma = (+ficha.res.forma || 0) + 1;
          if (L && L.temp) ganhaPvTemporario(ficha, L.temp, 'Forma Selvagem');
        }
      });
      formaNoToken(fichaAberta(), besta);
      mostraRolagem({
        label: 'Forma Selvagem',
        total: '✓',
        det:
          'Agora em forma de ' +
          esc(besta[0]) +
          ' (CA ' +
          calcula(fichaAberta()).ca +
          (fichaAberta().sis === '2014' ? ', ' + besta[4] + ' PV da fera' : '') +
          ').'
      });
    };
    gastaComAForma(ficha, false, transforma); // ação ou ação bônus (256)
  },
  formasair() {
    gastaComAForma(fichaAberta(), true, () => {
      mudaFicha(ficha => {
        ficha.forma = null;
      });
      formaNoToken(fichaAberta(), null);
    });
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
    const minha = fichaAberta();
    // transformado: o mesmo ataque da lista de armas, com alvo, ação e danos extras (256)
    const naLista = minha.forma && minha.forma.i === +b.dataset.v ? (minha.armas || []).findIndex(arma => arma.fera !== undefined) : -1;
    if (naLista >= 0) return act.atk({ dataset: { v: String(naLista + +b.dataset.k) } });
    const B = window.BESTAS[+b.dataset.v],
      [nome, bo, dm] = B[13][+b.dataset.k].split('|'),
      m = dm.match(/^(\d+d\d+(?:[+-]\d+)?|\d+)/),
      daFera = (dm.match(/cortante|perfurante|concussão/) || [''])[0],
      tipo = (fichaAberta().dmgX || {}).luzlua && fichaAberta().forma ? 'radiante' : daFera; // Formas do Círculo Aprimoradas (40-ficha/243)
    rolaD20(B[0] + ' · ' + nome, +bo, {
      crit: 20,
      ...(SESSAO && tokenDaFichaAberta() ? { ataque: true, src: tokenDaFichaAberta().id, alc: { t: 'cac', n: 1.5 }, tipo } : {}),
      after: m ? { label: 'Dano · ' + nome, expr: m[1], ...(tipo ? { partes: [[m[1], tipo]] } : {}), ...(feraMagica(fichaAberta()) ? { fl: 'm' } : {}) } : null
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
    const opcao = it && it.g.o.find(o => o[0] === b.dataset.v);
    const antes = new Set(escGrupos(ficha).map(x => x.g.id));
    if (!a.includes(b.dataset.v) || (opcao && podeRepetir(opcao, a))) a.push(b.dataset.v);
    salvaFicha(ficha);
    fechaJanela();
    desenhaFicha();
    // a opção abriu outra escolha (Estrategista de Maestria → qual maestria): já mostra a lista
    const nova = escGrupos(ficha).find(x => !antes.has(x.g.id));
    if (nova) abreEscolha(nova.g.id);
  },
  escdel(b) {
    const ficha = fichaAberta(),
      a = (ficha.esc || {})[b.dataset.g] || [];
    const posicao = a.lastIndexOf(b.dataset.v); // só uma: a mesma opção pode estar ali duas vezes
    ficha.esc[b.dataset.g] = a.filter((x, i) => i !== posicao);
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
  },
  /* montarias (40-ficha/194, mod/ficha/197): a ficha vem do botão (data-f, quando a janela foi aberta pela Oficina) ou é a aberta */
  montficha(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) abreFichaDaMontaria(ficha, botao.dataset.m);
  },
  montdano(botao) {
    mudaPvDaMontaria(botao.dataset.m, -1);
  },
  montcura(botao) {
    mudaPvDaMontaria(botao.dataset.m, 1);
  },
  montacao() {
    mudaFicha(ficha => {
      const corcel = ((ficha.montarias = ficha.montarias || {}).corcel = ficha.montarias.corcel || {});
      corcel.uso = !corcel.uso;
    });
  },
  corcelficha() {
    const ficha = fichaAberta();
    if (ficha) abreJanela(corcelFichaHTML(ficha));
  },
  corcelescolhe(botao) {
    const tipo = botao.dataset.v,
      ficha = fichaDoBotao(botao);
    if (!TIPOS_DE_CORCEL[tipo] || !ficha) return;
    mudaFichaDaMontaria(ficha, f => {
      f.corcelTipo = tipo;
    });
    abreJanela(corcelFichaHTML(ficha));
  },
  montnova(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) escolheMontariaNova(ficha);
  },
  montadd(botao) {
    acrescentaMontaria(botao);
  },
  montaddnova(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) personalizaMontaria(ficha, 'mx_' + uid(), true);
  },
  montperso(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) personalizaMontaria(ficha, botao.dataset.m);
  },
  montoriginal(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) voltaMontariaAoOriginal(ficha, botao.dataset.m);
  },
  monttira(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) tiraMontaria(ficha, botao.dataset.m);
  },
  montitens(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) abreJanela(itensDaMontariaHTML(ficha, botao.dataset.m));
  },
  montitem(botao) {
    if (botao.dataset.fecha) {
      fechaJanela();
      mudaFicha(ficha => {
        const item = (ficha.itens || [])[+botao.dataset.v];
        if (item) item.mont = botao.dataset.m;
      });
      return montariaMandaPvAoToken(fichaAberta(), botao.dataset.m); // a barda pode trocar a imagem do token
    }
    const ficha = fichaDoBotao(botao);
    if (ficha) poeItemNaMontaria(ficha, +botao.dataset.v, botao.dataset.m);
  },
  montimgrm(botao) {
    const ficha = fichaDoBotao(botao);
    if (ficha) trocaImagemDaMontaria(ficha, botao.dataset.m, botao.dataset.k, '');
  },
  itmont(botao) {
    itemParaMontaria(+botao.dataset.v);
  },
  async montmapa(botao) {
    const ficha = fichaAberta();
    if (ficha) montariaNoMapa(ficha, botao.dataset.m); // mod/mesa/156
  }
});
