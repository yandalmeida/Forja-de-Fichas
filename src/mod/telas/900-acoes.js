/* ---- ações das telas (início, assistente): o que os botões data-a="..." desta área fazem (o objeto act é criado em 10-nucleo/005-act.js) ---- */
Object.assign(act, {
  /* Nova ficha, igual nos três sistemas: quem saiu no meio do assistente pode continuar de onde parou (antes só o Cyberpunk
     oferecia, com o confirm() do navegador). O rascunho de cada sistema fica na memória: cw no Cyberpunk, w no D&D e no SW5e. */
  nova() {
    const m = modoSis(),
      andamento = m === 'cpr' ? cw && cw.passo > 0 : w && w.step > 0 && (m === 'sw5e') === (w.mundo === 'sw5e');
    if (!andamento) return act.novazero();
    modal(
      `<h3>Continuar a ficha?</h3><p class="mute" style="margin:0 0 12px">Você saiu do assistente no meio de uma ficha${
        (m === 'cpr' ? cw.nome : w.nome) ? ' (<b>' + esc(m === 'cpr' ? cw.nome : w.nome) + '</b>)' : ''
      }. Quer continuar de onde parou?</p>` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="novazero">Começar outra</button>` +
        `<button class="btn pri" data-a="novacont">Continuar</button></div>`
    );
  },
  novacont() {
    closeModal();
    go('nova');
  },
  novazero() {
    closeModal();
    const m = modoSis();
    if (m === 'cpr') cw = cpNovoRasc();
    else w = m === 'sw5e' ? swNovoRascunho() : newDraft();
    go('nova');
  },
  abrir(b) {
    openFicha(b.dataset.id);
  },
  foraenv(b) {
    const f = fichas[b.dataset.id];
    if (!f || !ME) return;
    f.dono = ME;
    save(f);
    renderHome();
  },
  foradel(b) {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'Toque de novo para confirmar';
      return;
    }
    delete fichas[b.dataset.id];
    persist();
    renderHome();
  },
  tray() {
    mostraBandeja(!$('#tray').classList.contains('open'));
  },
  modo(b) {
    modo = +b.dataset.v;
    document.querySelectorAll('#modo button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.marcaModo').forEach(marca => {
      marca.hidden = !modo;
      marca.textContent = modo > 0 ? 'VAN' : 'DES';
    });
  },
  limparhist() {
    hist.length = 0;
    renderHist();
  },
  wbgca(b) {
    const c = w.bgc,
      a = b.dataset.v;
    c.a = c.a.includes(a) ? c.a.filter(x => x !== a) : c.a.length < 3 ? [...c.a, a] : c.a;
    renderWz();
  },
  wbgcsk(b) {
    const c = w.bgc,
      k = b.dataset.v;
    c.sk = c.sk.includes(k) ? c.sk.filter(x => x !== k) : c.sk.length < 2 ? [...c.sk, k] : c.sk;
    renderWz();
  },
  wset(b) {
    const k = b.dataset.k;
    w[k] = k === 'escudo' ? !!b.dataset.v : b.dataset.v;
    if (k === 'sis') {
      w.sk = '';
      if (!SPT(w)[w.especie]) w.especie = 'humano';
      if (!BGT(w)[w.bg] && w.bg !== 'custom') w.bg = 'soldado';
      w.re = [];
    }
    renderWz();
  },
  wre(b) {
    const a = b.dataset.v;
    w.re = w.re || [];
    const i = w.re.indexOf(a);
    i < 0 ? w.re.push(a) : w.re.splice(i, 1);
    renderWz();
  },
  wbgsk(b) {
    const k = b.dataset.v;
    w.bgSk = bgPericias(w).slice();
    const i = w.bgSk.indexOf(k);
    i < 0 ? w.bgSk.push(k) : w.bgSk.splice(i, 1);
    renderWz();
  },
  pb(b) {
    const a = b.dataset.k,
      v = w.pb[a] + +b.dataset.v;
    if (v >= 8 && v <= 15) w.pb[a] = v;
    renderWz();
  },
  rolarattr() {
    w.rolls = Array.from({ length: 6 }, () => {
      const r = [rnd(6), rnd(6), rnd(6), rnd(6)].sort((a, b) => b - a);
      return r[0] + r[1] + r[2];
    }).sort((a, b) => b - a);
    w.asg = { for: 0, des: 1, con: 2, int: 3, sab: 4, car: 5 };
    renderWz();
  },
  skc(b) {
    const k = b.dataset.v,
      i = w.skC.indexOf(k);
    i < 0 ? w.skC.push(k) : w.skC.splice(i, 1);
    renderWz();
  },
  mcadd() {
    const d = w;
    d.mc = d.mc || [];
    const usadas = new Set([d.classe, ...d.mc.map(x => x.c)]);
    const c = Object.keys(CL).find(k => !usadas.has(k) && spOk(d, CL[k]) && !CL[k].prest);
    if (!c) return;
    d.mc.push({ c, n: 1, sk: '' });
    renderWz();
  },
  mcdel(b) {
    w.mc.splice(+b.dataset.v, 1);
    renderWz();
  },
  woext(b) {
    w.ouroUsar = !!b.checked;
    renderWz();
  },
  worol() {
    w.ouroExtra = null;
    renderWz();
  },
  wesc(b) {
    const g = b.dataset.g,
      k = b.dataset.v,
      L = (w.esc[g] = w.esc[g] || []),
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    renderWz();
  },
  winv(b) {
    const k = b.dataset.v,
      i = w.inv.indexOf(k);
    i < 0 ? w.inv.push(k) : w.inv.splice(i, 1);
    renderWz();
  },
  wpacto(b) {
    w.pacto = w.pacto === b.dataset.v ? '' : b.dataset.v;
    renderWz();
  },
  widi(b) {
    const L = w.idi,
      k = b.dataset.v,
      i = L.indexOf(k);
    i < 0 ? L.push(k) : L.splice(i, 1);
    renderWz();
  },
  asiset(b) {
    const e = w.asis[+b.dataset.i];
    e[b.dataset.k] = b.dataset.v;
    renderWz();
  },
  tobset(b) {
    const T = w[b.dataset.slot || 'tob'];
    const k = b.dataset.k;
    T[k] = k === 'ini' ? !!b.dataset.v : +b.dataset.v;
    renderWz();
  },
  tobsk(b) {
    const T = w[b.dataset.slot || 'tob'],
      k = b.dataset.v,
      i = T.sk.indexOf(k);
    i < 0 ? T.sk.push(k) : T.sk.splice(i, 1);
    renderWz();
  },
  skh(b) {
    const k = b.dataset.v,
      i = w.skH.indexOf(k);
    i < 0 ? w.skH.push(k) : w.skH.splice(i, 1);
    renderWz();
  },
  ske(b) {
    const k = b.dataset.v,
      i = w.skE.indexOf(k);
    i < 0 ? w.skE.push(k) : w.skE.splice(i, 1);
    renderWz();
  },
  warma(b) {
    const k = +b.dataset.v,
      i = w.armas.indexOf(k);
    i < 0 ? w.armas.push(k) : w.armas.splice(i, 1);
    renderWz();
  },
  d20() {
    d20Rola();
  },
  sis(b) {
    if (b.dataset.v) {
      poeModo(b.dataset.v);
      return;
    }
    // o botão do topo não diz para onde vai: abre o menu com os três sistemas
    abreMenu(
      b,
      Object.entries(SISTEMAS).map(([chave, sistema]) => ({ acao: 'sis', valor: chave, texto: sistema.nome, atual: chave === modoSis() }))
    );
  },
  d10() {
    cpD10();
  },
  brasas() {
    const v = brLig();
    BR.lig = !v;
    try {
      localStorage.brasasOff = v ? '1' : '0';
    } catch (e) {}
    PF.ef = { ...(PF.ef || {}), brasas: !v };
    PFsalva();
  },
  importar() {
    modal(
      `<h3>Importar ficha</h3><div><label for="impf">Escolha o arquivo da ficha</label><input id="impf" type="file" accept="` +
        `${sistemaAtual().pdf ? '.pdf,application/pdf,' : ''}.json,application/json,text/plain">` +
        (`<p class="mute" style="font-size:14px;margin:8px 0 0">` +
          (sistemaAtual().pdf
            ? `<b>PDF:</b> ` +
              (modoSis() === 'cpr'
                ? 'a folha de Cyberpunk RED preenchida no computador (em inglês ou português) ou impressa em PDF.'
                : 'a ficha preenchida no computador ou exportada do D&D Beyond.') +
              ` O` +
              ` site lê, você confere e ele cria a ficha. O arquivo não sai do seu aparelho.<br>`
            : '<b>PDF:</b> ainda não lê fichas de SW5e em PDF.<br>')) +
        (`<b>.json:</b> uma ficha exportada da Forja.</p></div><details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">Colar` +
          ` o texto exportado da Forja</summary>`) +
        `<label for="imp" class="so-leitor">Texto exportado</label><textarea id="imp" style="min-height:140px;font-size:13px">` +
        `</textarea></details><p id="imperr" style="color:var(--acc);margin:0"></p><div class="row" style="justify-content:flex-end">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="doimport">Importar</button>` +
        `</div>`
    );
  },
  nada() {},
  /* sortear nome no assistente do D&D e do SW5e (030-telas/065) */
  wnomesorte() {
    if (!w) return;
    w.nome = nomeSorteado(ehSw(w) ? 'sw5e' : 'dnd');
    const i = $('#w-nome');
    if (i) i.value = w.nome;
  }
});
