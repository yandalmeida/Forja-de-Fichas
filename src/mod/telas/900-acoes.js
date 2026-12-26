/* ---- ações das telas (início, assistente): o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  /* Nova ficha, igual nos três sistemas: quem saiu no meio do assistente pode continuar de onde parou (antes só o Cyberpunk
     oferecia, com o confirm() do navegador). O rascunho de cada sistema fica na memória: cw no Cyberpunk, w no D&D e no SW5e. */
  nova() {
    const m = modoDoSite(),
      andamento =
        m === 'cpr' ? rascunhoCyberpunk && rascunhoCyberpunk.passo > 0 : rascunho && rascunho.step > 0 && (m === 'sw5e') === (rascunho.mundo === 'sw5e');
    if (!andamento) return act.novazero();
    abreJanela(
      `<h3>Continuar a ficha?</h3><p class="mute" style="margin:0 0 12px">Você saiu do assistente no meio de uma ficha` +
        ((m === 'cpr' ? rascunhoCyberpunk.nome : rascunho.nome) ? ` (<b>${esc(m === 'cpr' ? rascunhoCyberpunk.nome : rascunho.nome)}</b>)` : '') +
        `. Quer continuar de onde parou?</p><div class="row" style="justify-content:flex-end;gap:8px">` +
        `<button class="btn" data-a="novazero">Começar outra</button>` +
        `<button class="btn pri" data-a="novacont">Continuar</button></div>`
    );
  },
  novacont() {
    fechaJanela();
    vaiPara('nova');
  },
  novazero() {
    fechaJanela();
    const m = modoDoSite();
    if (m === 'cpr') rascunhoCyberpunk = cpNovoRascunho();
    else rascunho = m === 'sw5e' ? swNovoRascunho() : novoRascunho();
    vaiPara('nova');
  },
  abrir(b) {
    abreFicha(b.dataset.id);
  },
  foraenv(b) {
    const ficha = fichas[b.dataset.id];
    if (!ficha || !meuId) return;
    ficha.dono = meuId;
    salvaFicha(ficha);
    desenhaListaDeFichas();
  },
  foradel(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Toque de novo para confirmar';
      return;
    }
    delete fichas[botao.dataset.id];
    gravaNoAparelho();
    desenhaListaDeFichas();
  },
  tray() {
    mostraBandeja(!$('#tray').classList.contains('open'));
  },
  modo(b) {
    modoDoD20 = +b.dataset.v;
    document.querySelectorAll('#modo button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.marcaModo').forEach(marca => {
      marca.hidden = !modoDoD20;
      marca.textContent = modoDoD20 > 0 ? 'VAN' : 'DES';
    });
  },
  limparhist() {
    historicoDeRolagens.length = 0;
    desenhaHistorico();
  },
  wbgca(b) {
    const c = rascunho.bgc,
      a = b.dataset.v;
    c.a = c.a.includes(a) ? c.a.filter(x => x !== a) : c.a.length < 3 ? [...c.a, a] : c.a;
    desenhaAssistente();
  },
  wbgcsk(b) {
    const c = rascunho.bgc,
      k = b.dataset.v;
    c.sk = c.sk.includes(k) ? c.sk.filter(x => x !== k) : c.sk.length < 2 ? [...c.sk, k] : c.sk;
    desenhaAssistente();
  },
  wset(b) {
    const k = b.dataset.k;
    rascunho[k] = k === 'escudo' ? !!b.dataset.v : b.dataset.v;
    if (k === 'sis') {
      rascunho.sk = '';
      if (!especiesDaEdicao(rascunho)[rascunho.especie]) rascunho.especie = 'humano';
      if (!antecedentesDaEdicao(rascunho)[rascunho.bg] && rascunho.bg !== 'custom') rascunho.bg = 'soldado';
      rascunho.re = [];
    }
    desenhaAssistente();
  },
  wre(b) {
    const a = b.dataset.v;
    rascunho.re = rascunho.re || [];
    const i = rascunho.re.indexOf(a);
    i < 0 ? rascunho.re.push(a) : rascunho.re.splice(i, 1);
    desenhaAssistente();
  },
  wbgsk(b) {
    const k = b.dataset.v;
    rascunho.bgSk = periciasDoAntecedente(rascunho).slice();
    const i = rascunho.bgSk.indexOf(k);
    i < 0 ? rascunho.bgSk.push(k) : rascunho.bgSk.splice(i, 1);
    desenhaAssistente();
  },
  pb(b) {
    const a = b.dataset.k,
      v = rascunho.pb[a] + +b.dataset.v;
    if (v >= 8 && v <= 15) rascunho.pb[a] = v;
    desenhaAssistente();
  },
  rolarattr() {
    rascunho.rolls = Array.from({ length: 6 }, () => {
      const r = [sorteiaFace(6), sorteiaFace(6), sorteiaFace(6), sorteiaFace(6)].sort((a, b) => b - a);
      return r[0] + r[1] + r[2];
    }).sort((a, b) => b - a);
    rascunho.asg = { for: 0, des: 1, con: 2, int: 3, sab: 4, car: 5 };
    desenhaAssistente();
  },
  skc(b) {
    const k = b.dataset.v,
      i = rascunho.skC.indexOf(k);
    i < 0 ? rascunho.skC.push(k) : rascunho.skC.splice(i, 1);
    desenhaAssistente();
  },
  /* gestalt no assistente (10-nucleo/054) */
  wgest() {
    if (rascunho.gest) {
      delete rascunho.gest;
      rascunho.mc = [];
    } else {
      rascunho.gest = 1;
      acertaRascunhoGestalt(rascunho);
    }
    desenhaAssistente();
  },
  mcadd() {
    const d = rascunho;
    d.mc = d.mc || [];
    const usadas = new Set([d.classe, ...d.mc.map(x => x.c)]);
    const c = Object.keys(CLASSES).find(k => !usadas.has(k) && especieLiberada(d, CLASSES[k]) && !CLASSES[k].prest);
    if (!c) return;
    d.mc.push({ c, n: 1, sk: '' });
    desenhaAssistente();
  },
  mcdel(b) {
    rascunho.mc.splice(+b.dataset.v, 1);
    desenhaAssistente();
  },
  woext(b) {
    rascunho.ouroUsar = !!b.checked;
    desenhaAssistente();
  },
  worol() {
    rascunho.ouroExtra = null;
    desenhaAssistente();
  },
  wesc(b) {
    const g = b.dataset.g,
      k = b.dataset.v,
      L = (rascunho.esc[g] = rascunho.esc[g] || []),
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    desenhaAssistente();
  },
  winv(b) {
    const k = b.dataset.v,
      i = rascunho.inv.indexOf(k);
    i < 0 ? rascunho.inv.push(k) : rascunho.inv.splice(i, 1);
    desenhaAssistente();
  },
  wpacto(b) {
    rascunho.pacto = rascunho.pacto === b.dataset.v ? '' : b.dataset.v;
    desenhaAssistente();
  },
  widi(b) {
    const L = rascunho.idi,
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    desenhaAssistente();
  },
  asiset(b) {
    const e = rascunho.asis[+b.dataset.i];
    e[b.dataset.k] = b.dataset.v;
    desenhaAssistente();
  },
  tobset(botao) {
    const T = rascunho[botao.dataset.slot || 'tob'];
    const k = botao.dataset.k;
    T[k] = k === 'ini' ? !!botao.dataset.v : +botao.dataset.v;
    desenhaAssistente();
  },
  tobsk(b) {
    const T = rascunho[b.dataset.slot || 'tob'],
      k = b.dataset.v,
      i = T.sk.indexOf(k);
    i < 0 ? T.sk.push(k) : T.sk.splice(i, 1);
    desenhaAssistente();
  },
  skh(b) {
    const k = b.dataset.v,
      i = rascunho.skH.indexOf(k);
    i < 0 ? rascunho.skH.push(k) : rascunho.skH.splice(i, 1);
    desenhaAssistente();
  },
  ske(b) {
    const k = b.dataset.v,
      i = rascunho.skE.indexOf(k);
    i < 0 ? rascunho.skE.push(k) : rascunho.skE.splice(i, 1);
    desenhaAssistente();
  },
  warma(b) {
    const k = +b.dataset.v,
      i = rascunho.armas.indexOf(k);
    i < 0 ? rascunho.armas.push(k) : rascunho.armas.splice(i, 1);
    desenhaAssistente();
  },
  d20() {
    d20Rola();
  },
  sis(botao) {
    if (botao.dataset.v) {
      poeModo(botao.dataset.v);
      return;
    }
    // o botão do topo não diz para onde vai: abre o menu com os três sistemas
    abreMenu(
      botao,
      Object.entries(SISTEMAS).map(([chave, sistema]) => ({ acao: 'sis', valor: chave, texto: sistema.nome, atual: chave === modoDoSite() }))
    );
  },
  d10() {
    cpD10();
  },
  brasas() {
    const v = fundoLigado();
    BRASAS.lig = !v;
    try {
      localStorage.brasasOff = v ? '1' : '0';
    } catch (e) {}
    PERFIL.ef = { ...(PERFIL.ef || {}), brasas: !v };
    guardaPerfil();
  },
  importar() {
    abreJanela(
      `<h3>Importar ficha</h3><div><label for="impf">Escolha o arquivo da ficha</label>` +
        `<input id="impf" type="file"` +
        ` accept="${sistemaAtual().pdf ? '.pdf,application/pdf,' : ''}.json,application/json,text/plain">` +
        `<p class="mute" style="font-size:14px;margin:8px 0 0">` +
        (sistemaAtual().pdf
          ? `<b>PDF:</b> ` +
            (modoDoSite() === 'cpr'
              ? 'a folha de Cyberpunk RED preenchida no computador (em inglês ou português) ou impressa em PDF.'
              : 'a ficha preenchida no computador ou exportada do D&D Beyond.') +
            ` O site lê, você confere e ele cria a ficha. O arquivo não sai do seu aparelho.<br>`
          : '<b>PDF:</b> ainda não lê fichas de SW5e em PDF.<br>') +
        `<b>.json:</b> uma ficha exportada da Forja ou do criador de fichas do sw5e.com.</p></div><details>` +
        `<summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">Colar o texto` +
        ` da ficha</summary><label for="imp" class="so-leitor">Texto exportado</label>` +
        `<textarea id="imp" style="min-height:140px;font-size:13px"></textarea></details>` +
        `<p id="imperr" style="color:var(--acc);margin:0"></p><div class="row" style="justify-content:flex-end">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="doimport">Importar</button></div>`
    );
  },
  nada() {},
  /* sortear nome no assistente do D&D e do SW5e (030-telas/065) */
  wnomesorte() {
    if (!rascunho) return;
    rascunho.nome = nomeSorteado(ehSw(rascunho) ? 'sw5e' : 'dnd');
    const i = $('#w-nome');
    if (i) i.value = rascunho.nome;
  }
});
