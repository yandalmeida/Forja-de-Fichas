/* ---- ações da Oficina: o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  oftipo(b) {
    tipoNaOficina = b.dataset.v;
    desenhaOficina();
  },
  hbnovo() {
    if (tipoNaOficina === 'tok' && personagensDoToken().length) {
      abreJanela(novoTokenHTML());
      return;
    }
    criacaoAberta = criacaoNova(tipoNaOficina);
    desenhaEditorDeCriacao();
  },
  ofexemplo(botao) {
    const exemplo = exemploDaOficina(botao.dataset.v);
    if (!exemplo) return;
    criacaoAberta = { ...criacaoNova(botao.dataset.v), nome: exemplo.nome, ...clone(exemplo.dados) };
    desenhaEditorDeCriacao();
  },
  srdver(b) {
    const m = monstroDoSrd(b.dataset.id);
    if (!m) return;
    const naMesa = typeof SESSAO !== 'undefined' && SESSAO && MAPA && MAPA.toks;
    abreJanela(
      fichaDoMonstroHTML(m) +
        creditoDoBestiario() +
        `<div class="row" style="justify-content:space-between;margin-top:14px;gap:8px;flex-wrap:wrap">` +
        `<span class="row" style="gap:8px">` +
        (naMesa && $('#mapa') ? `<button class="btn" data-a="mptoksrd" data-id="${m.id}">+ Token</button>` : '') +
        `<button class="btn ghost" data-a="srdcopia" data-id="${m.id}">Copiar para a Oficina</button>` +
        `<button class="btn ghost" data-a="chefebase" data-id="${m.id}">👑 Virar chefe</button></span>` +
        `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  },
  srdcopia(b) {
    const m = monstrosDoModo()[b.dataset.id];
    if (!m) return;
    const h = { ...monstroVazio(), ...clone(m), id: uid(), tipo: 'mon', updatedAt: Date.now(), ...(modoDoSite() === 'sw5e' ? { mundo: 'sw5e' } : {}) };
    delete h.en;
    delete h.fonte;
    CRIACOES[h.id] = h;
    gravaCriacoes();
    enviaCriacao(h.id);
    fechaJanela();
    mostraRolagem({
      label: 'Oficina',
      total: '✓',
      det: m.nome + (modoDoSite() === 'sw5e' ? ' copiado para seus inimigos.' : ' copiado para seus monstros.') + ' Agora dá para editar à vontade.'
    });
    if (view === 'oficina') desenhaOficina();
  },
  srdcat() {
    abreJanela(
      `<h3>📖 ${nomeDoBestiario()}</h3>` +
        `<p class="mute" style="font-size:13px;margin:0 0 8px">Copie um monstro para a Oficina e edite como quiser.</p>` +
        `<input id="of-sq" type="search" placeholder="🔎 Nome, tipo, nd5 ou warcraft" aria-label="Procurar monstro">` +
        `<span class="srdc mute" style="font-size:12px"></span>` +
        `<div id="of-sl" style="max-height:60vh;overflow:auto;margin-top:6px">${srdListaHTML('of')}` +
        `</div>${creditoDoBestiario()}<div class="row" style="justify-content:flex-end;margin-top:10px">` +
        `<button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  },
  monrol(botao) {
    const h0 = CRIACOES[botao.dataset.id] || monstrosMostrados[botao.dataset.id];
    if (!h0) return;
    const h = { ...monstroVazio(), ...h0, at: { ...monstroVazio().at, ...(h0.at || {}) } },
      [t, k] = botao.dataset.k.split(':');
    const token = MAPA.toks && String(h.id || '').startsWith('tk_') ? MAPA.toks.get(String(h.id).slice(3)) : null;
    const X = z => comVantagem(token, z, k);
    if (t === 'ini') rolaD20(h.nome + ' · Iniciativa', iniciativaDoMonstro(h), X('ini'));
    else if (t === 'chk') rolaD20(h.nome + ' · Teste de ' + NOME_DO_ATRIBUTO[k], modificadorDoMonstro(h, k), X('chk'));
    else if (t === 'sv') rolaD20(h.nome + ' · Salvaguarda de ' + NOME_DO_ATRIBUTO[k], salvaguardaDoMonstro(h, k), X('sv'));
    else {
      const atributo = (PERICIAS.find(([pericia]) => pericia === k) || [])[2];
      const deEfeito = bonusNaPericia(token, k); // mod/ficha/060
      const rotulo = h.nome + ' · ' + NOME_DA_PERICIA[k] + (deEfeito ? ' (' + comSinal(deEfeito) + ' de efeito)' : '');
      rolaD20(rotulo, periciaDoMonstro(h, k) + deEfeito, comVantagem(token, 'chk', atributo, { pericia: k }));
    }
  },
  monsv(b) {
    antesDoAtaqueDoMonstro(b, false, () => act.monsv_(b));
  },
  monatk(b) {
    antesDoAtaqueDoMonstro(b, true, () => act.monatk_(b));
  },
  mondmg(botao) {
    const h0 = CRIACOES[botao.dataset.id] || monstrosMostrados[botao.dataset.id];
    if (!h0) return;
    const h = { ...monstroVazio(), ...h0, at: { ...monstroVazio().at, ...(h0.at || {}) } },
      x = h[botao.dataset.g][+botao.dataset.i];
    rolaLivre('Dano · ' + h.nome + ' · ' + x.n + (x.td ? ' (' + x.td + ')' : ''), danoDoMonstro(h, x));
  },
  monsk(b) {
    const k = b.dataset.v,
      h = criacaoAberta;
    h.skP = h.skP || [];
    h.skE = h.skE || [];
    if (h.skE.includes(k)) h.skE = h.skE.filter(x => x !== k);
    else if (h.skP.includes(k)) {
      h.skP = h.skP.filter(x => x !== k);
      h.skE.push(k);
    } else h.skP.push(k);
    desenhaEditorDeCriacao();
  },
  hbset(b) {
    criacaoAberta[b.dataset.k] = b.dataset.v;
    desenhaEditorDeCriacao();
  },
  hbadd(b) {
    const chave = b.dataset.k;
    if (criacaoAberta.tipo === 'esp' && ['etr', 'emag', 'nat', 'rs'].includes(chave)) {
      criacaoAberta[chave] = criacaoAberta[chave] || [];
      criacaoAberta[chave].push(
        chave === 'etr'
          ? { nv: 1, n: '', t: '' }
          : chave === 'emag'
            ? { n: '', nv: 1, u: 'longo', ab: '' }
            : chave === 'nat'
              ? { n: '', dado: '1d6', tipo: 'cortante', attr: 'auto' }
              : { n: '', max: '1', rest: 'longo', roll: '', nv: 1 }
      );
      desenhaEditorDeCriacao();
      return;
    }
    if (GRUPOS_DE_MONSTRO.some(g => g[0] === chave)) {
      criacaoAberta[chave] = criacaoAberta[chave] || [];
      criacaoAberta[chave].push(
        chave === 'tr'
          ? { n: '', k: 'tx', t: '' }
          : chave === 'ac' || chave === 'bo'
            ? { n: '', k: 'atk', atk: 'auto', a: 'for', al: '', alT: 'cac', alN: '1,5', dano: '', td: '', cd: '', sv: '', t: '' }
            : { n: '', k: 'tx', atk: '', a: 'for', al: '', dano: '', td: '', cd: '', sv: '', t: '' }
      );
      desenhaEditorDeCriacao();
      return;
    }
    if (chave === 'mags' || chave === 'cov') {
      criacaoAberta[chave] = [
        ...(criacaoAberta[chave] || []),
        chave === 'mags' ? { n: '', u: '', lv: '' } : { n: '', k: 'sv', sv: 'des', cd: '15', met: 'metade', a: 'for' }
      ];
      desenhaEditorDeCriacao();
      return;
    }
    criacaoAberta[chave].push(
      chave === 'feats'
        ? { nv: criacaoAberta.feats.length ? criacaoAberta.feats[criacaoAberta.feats.length - 1].nv : 3, n: '', t: '' }
        : { n: '', max: '1', rest: 'longo', roll: '', nv: 3 }
    );
    desenhaEditorDeCriacao();
  },
  hbrm(b) {
    criacaoAberta[b.dataset.k].splice(+b.dataset.v, 1);
    desenhaEditorDeCriacao();
  },
  hbtog(b) {
    const k = b.dataset.k,
      v = b.dataset.v;
    if (Array.isArray(criacaoAberta[k])) {
      const i = criacaoAberta[k].indexOf(v);
      i < 0 ? criacaoAberta[k].push(v) : criacaoAberta[k].splice(i, 1);
    } else criacaoAberta[k] = !criacaoAberta[k];
    desenhaEditorDeCriacao();
  },
  hbsave() {
    const criacao = criacaoAberta,
      err = m => {
        $('#hberr').textContent = m;
      };
    if (!String(criacao.nome || '').trim()) return err('Dê um nome.');
    for (const e of [criacao.dado, criacao.up, criacao.uso].filter(Boolean)) {
      try {
        leExpressao(String(e).replace(/\+?mod/g, '+0'));
      } catch (x) {
        return err('Dados inválidos: ' + e);
      }
    }
    if (criacao.tipo === 'mon') {
      const problemas = faltaNoMonstro(criacao); // mod/oficina/081: nada fica pela metade no combate
      if (problemas.length) return err('Para funcionar no combate automático, ' + problemas.slice(0, 4).join(' · ') + '.');
      Object.assign(criacao, monstroPronto(criacao));
      for (const g of GRUPOS_DE_MONSTRO) {
        for (const t of criacao[g[0]] || []) {
          const d = danoDoMonstro(criacao, t);
          if (d) {
            try {
              leExpressao(d);
            } catch (x) {
              return err('Dano inválido em ' + (t.n || g[1]) + ': ' + t.dano);
            }
          }
          if (t.atk !== '' && t.atk !== 'auto' && t.atk != null && isNaN(+t.atk)) return err('Bônus de ataque inválido em ' + (t.n || g[1]));
        }
      }
      try {
        leExpressao(criacao.pvD || '1');
      } catch (x) {
        return err('Dados de vida inválidos: ' + criacao.pvD);
      }
    }
    // criatura de uma montaria (mod/ficha/197): a cópia vai para a ficha, não para as criações
    if (criacao.paraMontaria && typeof guardaMontariaPersonalizada === 'function') return guardaMontariaPersonalizada(criacao);
    for (const r of criacao.rs || []) {
      if (r.roll) {
        try {
          leExpressao(r.roll);
        } catch (x) {
          return err('Dado inválido em ' + (r.n || 'recurso') + ': ' + r.roll);
        }
      }
    }
    if (criacao.tipo === 'tab' && window.mesaCarregada) {
      const perdidas = errosDaTabela(criacao); // mod/oficina/096
      if (perdidas.length) return err('Não achei no bestiário: ' + perdidas.join(', ') + '.');
    }
    if (criacao.tipo === 'mag') {
      const falta = faltaNaMagia(criacao); // mod/oficina/095
      if (falta.length) return err('Para funcionar no combate automático, falta ' + comVirgulas(falta) + '.');
      Object.assign(criacao, magiaComAlcanceEArea(criacao));
      const o = MAGIAS_DND.porNome[criacao.nome.trim().toLowerCase()];
      if (o && !(o.pk === 'hb' && CRIACOES[criacao.id] && CRIACOES[criacao.id].nome.trim().toLowerCase() === criacao.nome.trim().toLowerCase()))
        return err('Já existe uma magia com esse nome.');
    }
    criacao.nome = criacao.nome.trim();
    criacao.updatedAt = Date.now();
    CRIACOES[criacao.id] = clone(criacao);
    gravaCriacoes();
    enviaCriacao(criacao.id);
    registraCriacoes();
    fechaJanela();
    criacaoAberta = null;
    desenhaOficina();
  },
  ftokgen(b) {
    abreJanela(tokenGenericoHTML(b.dataset.id, b.dataset.alvo || ''));
  },
  ftokpick(botao) {
    const id = botao.dataset.id;
    let endereco = '';
    if (botao.dataset.h) {
      const h = CRIACOES[botao.dataset.h];
      endereco = (h && h.img) || '';
    } else {
      const x = TOKENS_GENERICOS[+botao.dataset.g];
      if (x) endereco = imagemGenerica(x);
    }
    if (!endereco) return;
    const al = botao.dataset.alvo || '';
    abreJanela(tokenDaFichaEditorHTML(id));
    mudaTokenDaFicha(id, f => {
      if (al.startsWith('pv:')) {
        const x = (f.tokPv || [])[+al.slice(3)];
        if (x) x.img = endereco;
      } else f.tokImg = endereco;
    });
  },
  ftokpvadd(b) {
    mudaTokenDaFicha(b.dataset.id, f => {
      f.tokPv = f.tokPv || [];
      const usados = f.tokPv.map(x => +x.pct);
      f.tokPv.push({ id: uid(), pct: [50, 25, 75, 10].find(v => !usados.includes(v)) || 50, img: '' });
    });
  },
  ftokpvrm(b) {
    mudaTokenDaFicha(b.dataset.id, f => {
      (f.tokPv || []).splice(+b.dataset.v, 1);
    });
  },
  ftoked(b) {
    abreJanela(tokenDaFichaEditorHTML(b.dataset.id));
  },
  ftokan(botao) {
    mudaTokenDaFicha(botao.dataset.id, f => {
      f.tokAnel = { ...(f.tokAnel || {}), [botao.dataset.k]: botao.dataset.v };
      if (!f.tokAnel[botao.dataset.k]) delete f.tokAnel[botao.dataset.k];
    });
  },
  hbnovotok() {
    fechaJanela();
    criacaoAberta = criacaoNova('tok');
    desenhaEditorDeCriacao();
  },
  ftokrm(b) {
    mudaTokenDaFicha(b.dataset.id, f => {
      delete f[b.dataset.k];
    });
  },
  ofpto(b) {
    const k = tipoNaOficina + '|' + b.dataset.v;
    if (PASTAS_FECHADAS.has(k)) PASTAS_FECHADAS.delete(k);
    else PASTAS_FECHADAS.add(k);
    try {
      localStorage.setItem('forja.ofFecha', JSON.stringify([...PASTAS_FECHADAS]));
    } catch (e) {}
    desenhaOficina();
  },
  ofpnova(b) {
    const pai = b.dataset.v || '';
    abreJanela(
      `<h3>📁 ` +
        (pai ? 'Nova pasta em ' + esc(pai.split('/').pop()) : 'Novo grupo') +
        `</h3><p class="mute" style="font-size:13px;margin:0">` +
        (pai ? 'Ex.: Goblins, Mortos-vivos, Chefes.' : 'Ex.: o nome da mesa ou da campanha. Dentro dele você cria pastas.') +
        `</p><input id="ofp-n" maxlength="60" placeholder="Nome" aria-label="Nome da pasta">` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="ofpnovaok" data-v="${esc(pai)}">Criar</button></div>`
    );
  },
  ofpren(b) {
    const p = b.dataset.v;
    abreJanela(
      `<h3>Renomear pasta</h3><input id="ofp-n" maxlength="60" value="${esc(p.split('/').pop())}" aria-label="Novo nome">` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="ofprenok" data-v="${esc(p)}">Salvar</button></div>`
    );
  },
  ofpdel(b) {
    const p = b.dataset.v,
      quantos = Object.values(CRIACOES).filter(
        h => h && !h.deleted && h.tipo === tipoNaOficina && h.pasta && (h.pasta === p || h.pasta.startsWith(p + '/'))
      ).length;
    abreJanela(
      `<h3>Apagar “${esc(p.split('/').pop())}”?</h3><p>` +
        (quantos
          ? `As ${quantos} criação(ões) de dentro não são apagadas: voltam para ${p.includes('/') ? 'a pasta de cima' : 'fora das pastas'}.`
          : 'A pasta está vazia.') +
        `</p><div class="row" style="justify-content:flex-end;gap:8px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="ofpdelok" data-v="${esc(p)}">Apagar pasta</button></div>`
    );
  },
  ofmover(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    const P = pastasDoTipo(tipoNaOficina);
    abreJanela(
      `<h3>📁 Mover “${esc(criacao.nome || '')}”</h3><div style="display:grid;gap:6px;max-height:50vh;overflow:auto">` +
        `<button class="btn${!criacao.pasta ? ' pri' : ''}" style="justify-content:flex-start" data-a="ofmoverok"` +
        ` data-id="${esc(criacao.id)}" data-v="">Fora das pastas</button>` +
        P.map(
          p =>
            `<button class="btn${criacao.pasta === p ? ' pri' : ''}"` +
            ` style="justify-content:flex-start;padding-left:${12 + 14 * (p.split('/').length - 1)}px" data-a="ofmoverok"` +
            ` data-id="${esc(criacao.id)}" data-v="${esc(p)}">📁 ${esc(p.split('/').pop())}</button>`
        ).join('') +
        `</div><label for="ofp-n" style="margin-top:6px">Ou crie um grupo novo</label><div class="expr">` +
        `<input id="ofp-n" maxlength="60" placeholder="Nome do grupo">` +
        `<button class="btn" data-a="ofmovernovo" data-id="${esc(criacao.id)}">Criar e mover</button></div>`
    );
  },
  async crshare(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao || !usuarioLogado) return;
    const cr = await modulo('compartilhar');
    if (!criacao.compartilhada) cr.marcaCriacao(criacao.id, true);
    abreJanela(cr.compartilharCriacaoHTML(criacao.id));
    if (view === 'oficina') desenhaOficina();
  },
  async crpara(b) {
    (await modulo('compartilhar')).marcaCriacao(b.dataset.id, false);
    fechaJanela();
    if (view === 'oficina') desenhaOficina();
    mostraRolagem({ label: 'Compartilhamento', total: '✓', det: 'O link deixou de funcionar. Quem já guardou uma cópia continua com ela.' });
  },
  crcopia() {
    const elemento = $('#cr-l'),
      ok = () => mostraRolagem({ label: 'Link copiado', total: '✓', det: 'Mande para quem quiser.' });
    const velho = () => {
      elemento.select();
      document.execCommand('copy');
      ok();
    };
    try {
      navigator.clipboard.writeText(elemento.value).then(ok, velho);
    } catch (e) {
      velho();
    }
  },
  async crmesa(botao) {
    const criacao = CRIACOES[botao.dataset.id];
    if (!criacao || !SESSAO) return;
    botao.disabled = true;
    await chatEnvia(
      TIPOS[criacao.tipo][0] +
        ' “' +
        String(criacao.nome || '').slice(0, 80) +
        '”: ' +
        (await modulo('compartilhar')).linkDaCriacao(usuarioLogado.id, criacao.id)
    );
    botao.textContent = '✓ Enviado para a mesa';
  },
  crver(botao) {
    let i = botao.dataset.id;
    try {
      i = decodeURIComponent(i);
    } catch (e) {}
    abreCriacaoRecebida(botao.dataset.u, i);
  },
  async crguarda(b) {
    b.disabled = true;
    await (await modulo('compartilhar')).guardaCriacao(b.dataset.v === 'at');
  },
  tkgof() {
    abreJanela(
      `<h3>🧩 Escolha um token genérico</h3>` +
        `<p class="mute" style="font-size:13px;margin:0 0 8px">Ele vira a base: depois você troca nome, imagem, pasta, tamanho,` +
        ` PV e CA.</p>` +
        tkGenHTML()
          .replace('<details id="tk-gen" style="margin-bottom:12px">', '<details id="tk-gen" open style="margin-bottom:12px">')
          .replace(/data-a="tkgcria"/g, 'data-a="tkgofusa"')
          .replace(/<button class="tkgs"[^>]*>⭐<\/button>/g, '')
          .replace('Usa a quantidade e o "ocultar" abaixo. ⭐ guarda na sua biblioteca para personalizar.', '') +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Cancelar</button></div>`
    );
  },
  async mptoksrd(botao) {
    const h = monstroDoSrd(botao.dataset.id);
    if (!h) return;
    return tokenMonstroCria(botao, h);
  },
  /* lixeira no cartão da Oficina: pede confirmação antes de apagar */
  ofapagar(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    const usado =
      criacao.tipo === 'tok'
        ? 'Mesas que já têm este token no mapa continuam com ele; ele só sai da biblioteca.'
        : 'Fichas que já usam este item podem perder a referência a ele.';
    abreJanela(
      `<h3>🗑 Apagar “${esc(criacao.nome || 'Sem nome')}”?</h3><p>${usado}</p>` +
        `<p class="mute" style="font-size:14px">Isso não pode ser desfeito.</p>\n     ` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="ofapagarok" data-id="${esc(criacao.id)}">Apagar</button></div>`
    );
  },
  /* apagar o token de um personagem: a ficha fica, só o token volta ao retrato e ao anel padrão */
  ftokapagar(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    abreJanela(
      `<h3>🗑 Apagar o token de ${esc(ficha.nome || 'personagem')}?</h3>` +
        `<p>A ficha não é apagada. O token perde a imagem própria, o anel, os estágios de vida e o tamanho escolhido, e as` +
        ` mesas voltam a mostrar o retrato da ficha.</p>` +
        `<p class="mute" style="font-size:14px">Isso não pode ser desfeito.</p>\n     ` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="ftokapagarok" data-id="${esc(ficha.id)}">Apagar o token</button></div>`
    );
  },
  ftokapagarok(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha) return;
    mudaTokenDaFicha(ficha.id, ficha => TOKEN_CAMPOS.forEach(campo => delete ficha[campo]));
    fechaJanela();
    desenhaOficina();
    mostraRolagem({ label: 'Oficina', total: '🗑', det: 'O token de ' + esc(ficha.nome || 'personagem') + ' voltou ao retrato da ficha.' });
  },
  ofapagarok(b) {
    const criacao = CRIACOES[b.dataset.id];
    if (!criacao) return;
    criacao.deleted = true;
    criacao.updatedAt = Date.now();
    gravaCriacoes();
    enviaCriacao(criacao.id);
    registraCriacoes();
    fechaJanela();
    desenhaOficina();
    mostraRolagem({ label: 'Oficina', total: '🗑', det: esc(criacao.nome || 'Item') + ' foi apagado.' });
  }
});
