function masmorraEstilo(ficha, contas, v) {
  const masmorra = masmorraDe(ficha),
    antes = +masmorra.est || 0;
  let g = +v;
  if (g > 0) g = Math.max(0, g + masmorraStressMod(ficha, contas));
  masmorra.est = Math.max(0, Math.min(250, antes + g));
  const cruzou = [100, 150, 175].filter(t => antes < t && masmorra.est >= t);
  salvaFicha(ficha);
  desenhaFicha();
  mostraRolagem({
    label: g >= 0 ? 'Estresse +' + g : 'Estresse ' + g,
    total: masmorra.est,
    det: (cruzou.length ? 'Passou de ' + cruzou.join(', ') + ': role uma Aflição. ' : '') + (masmorra.est >= 200 ? 'Ponto de ruptura!' : '')
  });
}

function danoPsionico(spec, cost, mn) {
  if (!spec) return '';
  const [partes, ...rest] = spec.split(' '),
    tipo = rest.join(' ');
  let e;
  if (partes[0] === 'x') {
    const b = partes.slice(1),
      m = b.match(/^(\d+)d(\d+)$/);
    e = m ? m[1] * cost + 'd' + m[2] : String(+b * cost);
  } else if (partes.includes('+')) {
    const [b, x] = partes.split('+'),
      mb = b.match(/^(\d+)d(\d+)$/),
      mx = x.match(/^(\d+)d(\d+)$/);
    e = +mb[1] + +mx[1] * Math.max(0, cost - mn) + 'd' + mb[2];
  } else e = partes;
  return { e, tipo };
}
function psionicoEscolhe(tipo) {
  const ficha = fichaAberta(),
    c = calcula(ficha),
    psionico = contaDoPsionico(ficha, c);
  if (!psionico) return;
  const ps = ficha.psi;
  const linhas =
    tipo === 't'
      ? Object.entries(PSIONICA_DND.T).map(([k, t]) => [k, t[0], t[3]])
      : Object.entries(PSIONICA_DND.D)
          .map(([k, d]) => [k, d.n, PSIONICA_DND.ORD[d.o] + ' · ' + d.foco])
          .sort((a, b) => (PSIONICA_DND.D[a[0]].o === psionico.ord ? 0 : 1) - (PSIONICA_DND.D[b[0]].o === psionico.ord ? 0 : 1) || a[1].localeCompare(b[1]));
  const tem = new Set(tipo === 't' ? ps.tal : ps.disc);
  abreJanela(
    `<h3>` +
      (tipo === 't' ? 'Talentos psiônicos' : 'Disciplinas psiônicas') +
      `</h3>` +
      (tipo === 'd' && psionico.ord ? '<p class="mute" style="margin-top:0;font-size:14px">As da sua ordem aparecem primeiro.</p>' : '') +
      `<div class="grid">` +
      linhas
        .map(
          ([k, n, d]) =>
            `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr)` +
            ` auto;gap:8px;align-items:center"><div><b>${esc(n)}</b><div class="mute" style="font-size:14px">${esc(d)}</div></div>` +
            (tem.has(k)
              ? '<span class="mute" style="font-weight:700">✓</span>'
              : `<button class="btn sm pri" data-a="psiadd" data-k="${tipo}" data-v="${k}" aria-label="Adicionar ${esc(n)}">+</button>`) +
            `</div>`
        )
        .join('') +
      `</div><div class="row" style="justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function usaPsionico(k, j) {
  const ficha = fichaAberta(),
    c = calcula(ficha),
    psionico = contaDoPsionico(ficha, c),
    disciplina = PSIONICA_DND.D[k],
    opcao = disciplina && disciplina.op[j];
  if (!opcao || !psionico) return;
  const rg = Array.isArray(opcao[1]),
    mn = rg ? opcao[1][0] : opcao[1];
  let cost = mn;
  if (rg) {
    const el = $('#psc-' + k + '-' + j);
    cost = Math.max(mn, Math.min(opcao[1][1], psionico.lim, +(el && el.value) || mn));
  }
  const forma = comoPagarPsi(ficha, cost, ecoDaPsionica(opcao[2])); // Consumo de Energia e Maestria (260)
  if (forma === 'psi' && cost > psionico.left) {
    mostraRolagem({ label: opcao[0], total: '—', det: `Pontos psi insuficientes (${psionico.left} restantes, precisa de ${cost}).` });
    return;
  }
  // na mesa: gasta a ação, pede a salvaguarda e aplica o dano e o efeito (257)
  const [nome, , tempo, duracao, kind, spec, texto] = opcao;
  if (psionicaCuidou({ nome, custo: cost, tempo, duracao, kind, dano: danoPsionico(spec, cost, mn), texto })) return;
  pagaPsi(ficha, cost, forma);
  let aviso = ` · ${cost} psi gasto${cost > 1 ? 's' : ''}`;
  if (/^C/.test(opcao[3])) {
    if (ficha.conc && ficha.conc !== opcao[0]) aviso += ' · encerrou ' + ficha.conc;
    ficha.conc = opcao[0];
  }
  const dm = danoPsionico(opcao[5], cost, mn),
    lab = disciplina.n + ': ' + opcao[0];
  if (opcao[4] === 'TEMP' && dm) {
    const rolagem = rolaExpressao(dm.e),
      g = ganhaPvTemporario(ficha, rolagem.total, opcao[0]);
    salvaFicha(ficha);
    desenhaFicha();
    mostraRolagem({ label: lab + ' · PV temporários', total: g.ok ? '+' + rolagem.total : rolagem.total, det: rolagem.det + ' · ' + g.txt + aviso });
    return;
  }
  salvaFicha(ficha);
  desenhaFicha();
  if (opcao[4] === 'ATQ') {
    rolaD20(lab + ' · ataque', psionico.atk, { crit: 20, after: dm ? { label: 'Dano · ' + opcao[0], expr: dm.e } : null });
    return;
  }
  if (opcao[4] === 'CURA' && dm) {
    const r = rolaExpressao(dm.e);
    mostraRolagem({ label: lab + ' · cura', total: r.total, det: r.det + aviso, after: { kind: 'heal', v: r.total } });
    return;
  }
  if (ATRIBUTO_DA_SIGLA[opcao[4]]) {
    const sv = `CD ${psionico.dc} · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[opcao[4]]]}`;
    if (dm) {
      const rolagem = rolaExpressao(dm.e);
      mostraRolagem({
        label: lab + ' · ' + sv,
        total: rolagem.total,
        det: rolagem.det + (dm.tipo ? ' ' + esc(dm.tipo) : '') + ` · metade: ${Math.floor(rolagem.total / 2)}` + aviso
      });
    } else mostraRolagem({ label: lab, total: 'CD ' + psionico.dc, det: 'Salvaguarda de ' + NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[opcao[4]]] + aviso });
    return;
  }
  if (dm) {
    const r = rolaExpressao(dm.e);
    mostraRolagem({ label: lab + (dm.tipo ? ' · ' + dm.tipo : ''), total: r.total, det: r.det + aviso });
    return;
  }
  mostraRolagem({ label: 'Disciplina', total: '✦', det: esc(lab) + aviso });
}
function psionicoTalento(chave) {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    psionico = contaDoPsionico(ficha, contas),
    talento = PSIONICA_DND.T[chave];
  if (!talento || !psionico) return;
  const tier = contas.lvl >= 17 ? 4 : contas.lvl >= 11 ? 3 : contas.lvl >= 5 ? 2 : 1;
  const bonus = (psionico.n >= 8 ? contas.m.int : 0) + (ficha.psi.foco === 'assalto' && chave === 'impulso' ? 2 : 0);
  if (psionicaCuidou(talentoComoUso(talento, tier, bonus))) return; // 257
  if (!talento[2]) {
    mostraRolagem({
      label: 'Talento',
      total: talento[1] ? 'CD ' + psionico.dc : '✦',
      det: esc(talento[0]) + (talento[1] ? ' · salvaguarda de ' + NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[talento[1]]] : '')
    });
    return;
  }
  const m = talento[2].match(/^(\d+)d(\d+)$/),
    e = m[1] * tier + 'd' + m[2] + (bonus ? comSinal(bonus) : '');
  const r = rolaExpressao(e);
  mostraRolagem({ label: talento[0] + ` · CD ${psionico.dc} · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[talento[1]]]}`, total: r.total, det: r.det });
}
