/* ================= ESCOLHAS DE CLASSE ================= */
function escGrupos(ficha) {
  const escolhas = window.ESC;
  if (!escolhas) return [];
  const v = ficha.sis === '2014' ? '14' : ficha.sis === '2024' ? '24' : '*',
    out = [];
  escolhas.G.forEach(grupo => {
    if (v === '24' && grupo.o24) grupo = { ...grupo, o: grupo.o24 };
    if (!(grupo.v === '*' || v === '*' || grupo.v === v)) return;
    if (grupo.serve && !grupo.serve(ficha)) return; // Infusões: só o Artífice da Tasha (catalogos/artifice.js)
    if (v === '*' && grupo.v !== '*' && escolhas.G.some(h => h !== grupo && h.n === grupo.n && h.cls === grupo.cls && h.v === '14') && grupo.v === '24') return;
    // SW5e: escolha aberta por outra escolha, talento, arquétipo ou espécie (10-nucleo/026-sw5e-opcoes-dentro.js)
    if (grupo.quantas) {
      const max = ehSw(ficha) === !grupo.promessa ? grupo.quantas(ficha) : 0; // promessa: D&D (266)
      if (max > 0) out.push({ g: grupo, cl: null, n: nivelDaFicha(ficha), max });
      return;
    }
    if (grupo.feat) {
      if ((ficha.tl || []).some(t => t.k === grupo.feat))
        out.push({ g: grupo, cl: null, n: 20, max: typeof grupo.max === 'function' ? grupo.max(ficha) : grupo.max || 1 });
      return;
    }
    ficha.classes.forEach(classe => {
      if (classe.c !== grupo.cls) return;
      if (grupo.sub && !grupo.sub.test(classe.sk || '')) return;
      const n = +classe.n,
        max = escolhas.qtdDe(grupo, n, classe.sk);
      if (!max || (grupo.opc && !grupo.o.some(o => escolhaServe(ficha, o)))) return;
      out.push({ g: grupo, cl: classe, n, max });
    });
  });
  return out;
}
function escolhaServe(ficha, o) {
  const x = o[4];
  if (x && x.sub && !ficha.classes.some(c => c.c === x.cls && x.sub.test(c.sk || ''))) return false;
  if (!o[5]) return true;
  if (ficha.sis === 'hb') return true;
  return pacoteLiberado(ficha, { pk: o[5] }, true) || pacoteLiberado(ficha, { pk: o[5] + '14' }, true);
}
function escOpcoes(ficha) {
  const r = [];
  escGrupos(ficha).forEach(({ g, n }) => {
    ((ficha.esc || {})[g.id] || []).forEach(k => {
      const o = g.o.find(x => x[0] === k);
      if (o && !(g.opc && o[2] > n)) r.push([o, g]);
    });
  });
  return r;
}
function recursosDasEscolhas(ficha, contas) {
  return escOpcoes(ficha)
    .filter(([o, g]) => o[4] && o[4].rs && !(g.id === 'descAcad' && o[0] === 'arcano' && (ficha.magias || []).some(m => m.escolha === 'amador' && m.usos))) // o uso já aparece na magia
    .map(([o, g]) => {
      const recurso = o[4].rs;
      const art = (ficha.classes.find(x => x.c === 'artifice') || {}).n;
      return {
        id: 'esc_' + g.id + '_' + o[0],
        n: recurso.n,
        max:
          typeof recurso.max === 'function'
            ? recurso.max(contas, +(ficha.classes.find(x => x.c === g.cls) || {}).n || 0)
            : g.id === 'runas' && ficha.classes.some(x => x.c === 'guerreiro' && +x.n >= 15)
              ? 2
              : recurso.max === 'pb'
                ? contas.pb
                : recurso.max,
        rest: recurso.rest,
        roll: recurso.roll === 'nivelArt' ? String(art || contas.lvl) : recurso.roll === 'sab8' ? '1d8' + comSinal(contas.m.sab) : recurso.roll,
        info: recurso.roll === 'nivelArt' || recurso.roll === 'sab8' ? 'PV temporários' : undefined
      };
    })
    .filter(r => r.max !== -1);
}
function dicaDaEscolha(g, ficha, contas) {
  if (GRUPOS_DE_MANOBRAS.includes(g.id)) {
    const d = (recursosDaFicha(ficha, contas).find(r => r.id === 'sup') || {}).info || '';
    return `Dado de superioridade ${d || 'd8'} · CD ${8 + contas.pb + Math.max(contas.m.for, contas.m.des)}. ` + g.dica;
  }
  if (g.id === 'maldicoes') return `CD ${8 + contas.pb + contas.m.sab}. ` + g.dica;
  if (g.id === 'mutagenicos') {
    const cl = ficha.classes.find(x => x.c === 'cacador');
    return `Nível de mutação ${Math.ceil(+cl.n / 4)}. ` + g.dica;
  }
  return g.dica || '';
}
function escHTML(ficha, contas) {
  const opcoes = escGrupos(ficha);
  if (!opcoes.length) return '';
  ficha.esc = ficha.esc || {};
  return (
    `<div class="card"><h3>${ehSw(ficha) || opcoes.some(({ g }) => g.promessa) ? 'Escolhas' : 'Escolhas de classe'}</h3>` +
    opcoes
      .map(({ g: grupo, n, max }) => {
        const ch = (ficha.esc[grupo.id] || []).map(k => grupo.o.find(x => x[0] === k)).filter(Boolean);
        const d = dicaDaEscolha(grupo, ficha, contas);
        return (
          `<div style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:baseline">` +
          `<h4 style="margin:0">${esc(grupo.n)}</h4><span class="mute" style="font-size:14px">` +
          (grupo.opc ? (ch.length ? ch.length + ' em uso' : 'nenhuma em uso') : ch.length + '/' + max) +
          `</span></div>` +
          (d ? `<p class="mute" style="font-size:13px;margin:2px 0 6px">${esc(d)}</p>` : '') +
          `\n  ` +
          ch
            .map(
              o =>
                `<div class="wp"><div><b>${esc(o[1])}</b><small class="mute" style="display:block">${esc(o[3])}</small></div>` +
                `<div class="row" style="gap:6px">` +
                (o[4] && o[4].roll ? `<button class="btn sm pri" data-a="escroll" data-g="${grupo.id}" data-v="${o[0]}">${o[4].roll}</button>` : '') +
                `<button class="btn sm" data-a="escdel" data-g="${grupo.id}" data-v="${o[0]}" aria-label="Remover ${esc(o[1])}">✕</button>` +
                `</div></div>`
            )
            .join('') +
          `\n  ` +
          (ch.length > max ? `<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Mais escolhas do que o nível permite.</p>` : '') +
          (ch.length < max
            ? `<button class="btn sm" style="margin-top:6px" data-a="escpick" data-g="${grupo.id}">+ ${grupo.opc ? 'Adicionar' : grupo.quantas ? 'Escolher' : esc(grupo.n)}</button>`
            : '') +
          `</div>`
        );
      })
      .join('') +
    `</div>`
  );
}

/* ---- escolhas que entram de verdade na ficha (SW5e) ----
   Uma opção com `apl: [o quê, chave]` dá uma perícia, ferramenta, idioma, arma ou poder. ficha.escAp guarda só o que foi posto por aqui,
   para tirar quando a escolha é desfeita (ou quando some o talento, o nível ou a espécie que a abria) sem mexer no que a pessoa marcou. */
const APLICA_ESCOLHA = {
  pericia: {
    poe: (ficha, k) => !ficha.skills[k] && (ficha.skills[k] = 1),
    tira: (ficha, k) => delete ficha.skills[k]
  },
  ferramenta: {
    poe: (ficha, k) => !(ficha.ferr = ficha.ferr || {})[k] && (ficha.ferr[k] = 1),
    tira: (ficha, k) => delete (ficha.ferr || {})[k]
  },
  idioma: {
    poe: (ficha, k) => !(ficha.idiomas = ficha.idiomas || []).includes(k) && ficha.idiomas.push(k),
    tira: (ficha, k) => (ficha.idiomas = (ficha.idiomas || []).filter(x => x !== k))
  },
  // a proficiência com a arma sai de escAp (swProficiente, 95-sw5e/030); as que já estão na ficha são acertadas aqui
  arma: {
    poe: (ficha, k) => swAcertaProficiencia(ficha, k, true),
    tira: (ficha, k) => swAcertaProficiencia(ficha, k, false)
  },
  poder: {
    poe(ficha, k, { paga }) {
      const poder = MAGIAS_DND.porNome[k.toLowerCase()];
      if (!poder || ficha.magias.some(m => m.nome === poder.n)) return false;
      const melhor = modDoValor(+ficha.attr.car || 10) > modDoValor(+ficha.attr.sab || 10) ? 'car' : 'sab';
      const atributo = { Tecnologia: 'int', Luz: 'sab', Sombra: 'car' }[poder.esc] || melhor;
      return ficha.magias.push({
        nome: poder.n,
        nv: poder.nv,
        dano: '',
        prep: true,
        cls: ficha.classes[0].c,
        ab: atributo,
        tag: 'sempre',
        aExtra: 1, // não conta no limite de poderes conhecidos (95-sw5e/020)
        ...(paga === 'uso' ? { usos: { max: 1, u: 0, r: 'longo' } } : paga ? { swPaga: paga } : {})
      });
    },
    tira: (ficha, k) => (ficha.magias = ficha.magias.filter(m => !(m.aExtra && m.nome === k)))
  }
};
function swAcertaProficiencia(ficha, nome, tem) {
  (ficha.armas || []).forEach(arma => {
    if (arma.nome === nome && arma.swk) arma.prof = tem;
  });
  return true;
}
function aplicaEscolhas(ficha) {
  if (ehCpr(ficha) || (soLeitura && ficha.id === ID_SO_LEITURA)) return;
  const antes = ficha.escAp || {};
  const fixas = ehSw(ficha) ? swProficienciasFixas(ficha) : fixasDasPromessas(ficha); // subclasse, espécie e talento (266 e 95-sw5e/090)
  if (!fixas.length && !Object.keys(ficha.esc || {}).length && !Object.keys(antes).length) return;
  const agora = {};
  fixas.forEach(id => (agora[id] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)]));
  escOpcoes(ficha).forEach(([opcao, grupo]) => {
    const efeito = opcao[4];
    if (efeito && efeito.apl) agora[efeito.apl.join(':')] = [...efeito.apl, grupo];
  });
  const guardado = {};
  let mudou = false;
  for (const id in antes) {
    if (agora[id]) guardado[id] = antes[id];
    else {
      if (antes[id]) APLICA_ESCOLHA[id.split(':')[0]].tira(ficha, id.slice(id.indexOf(':') + 1), antes[id]);
      mudou = true;
    }
  }
  for (const id in agora)
    if (!(id in antes)) {
      // 0 = a ficha já tinha: não foi posto por aqui e não sai junto
      // 2 = já era proficiente e ganhou a especialização (266)
      const posto = APLICA_ESCOLHA[agora[id][0]].poe(ficha, agora[id][1], agora[id][2]);
      guardado[id] = posto === 2 ? 2 : posto ? 1 : 0;
      mudou = true;
    }
  if (!mudou) return;
  ficha.escAp = guardado;
  salvaFicha(ficha);
}
