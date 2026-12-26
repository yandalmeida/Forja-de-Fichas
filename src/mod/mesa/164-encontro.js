/* ================= MONTAR ENCONTRO =================
   Conta a dificuldade pelo XP das criaturas, guarda encontros da mesa (objeto 'enc', só do mestre) e põe tudo no mapa, escondido.
   ENCONTRO.L = [{ k, q, chefe }]: k 'h:id' (criação sua) ou 's:id' (bestiário); chefe = como ela vira chefe (montaChefe, mod/oficina/085).
   O sorteio de um encontro pronto está em 165; as tabelas que põem criaturas no mapa, em 166. */
/* ---- montar encontro: XP por personagem de 2024 (baixa, moderada, alta) e de 2014 (fácil a mortal, com multiplicador) ---- */
const ENCONTRO_XP = {
  2024: {
    n: ['Baixa', 'Moderada', 'Alta'],
    t: [
      [50, 75, 100],
      [100, 150, 200],
      [150, 225, 400],
      [250, 375, 500],
      [500, 750, 1100],
      [600, 1000, 1400],
      [750, 1300, 1700],
      [1000, 1700, 2100],
      [1300, 2000, 2600],
      [1600, 2300, 3100],
      [1900, 2900, 4100],
      [2200, 3700, 4700],
      [2600, 4200, 5400],
      [2900, 4900, 6200],
      [3300, 5400, 7800],
      [3800, 6100, 9800],
      [4500, 7200, 11700],
      [5000, 8700, 14200],
      [5500, 10700, 17200],
      [6400, 13200, 22000]
    ]
  },
  2014: {
    n: ['Fácil', 'Média', 'Difícil', 'Mortal'],
    t: [
      [25, 50, 75, 100],
      [50, 100, 150, 200],
      [75, 150, 225, 400],
      [125, 250, 375, 500],
      [250, 500, 750, 1100],
      [300, 600, 900, 1400],
      [350, 750, 1100, 1700],
      [450, 900, 1400, 2100],
      [550, 1100, 1600, 2400],
      [600, 1200, 1900, 2800],
      [800, 1600, 2400, 3600],
      [1000, 2000, 3000, 4500],
      [1100, 2200, 3400, 5100],
      [1250, 2500, 3800, 5700],
      [1400, 2800, 4300, 6400],
      [1600, 3200, 4800, 7200],
      [2000, 3900, 5900, 8800],
      [2100, 4200, 6300, 9500],
      [2400, 4900, 7300, 10900],
      [2800, 5700, 8500, 12700]
    ]
  }
};
/* pcs = níveis; L = [{nd, q, peso}]. peso: chefe com mais vida conta como mais de uma criatura (estimativa do site) */
function encontroCalcula(sis, pcs, L) {
  const tabela = ENCONTRO_XP[sis],
    quantos = L.reduce((a, x) => a + x.q, 0),
    xp = L.reduce((a, x) => a + Math.round((XP_POR_DESAFIO[x.nd] || 0) * (x.peso || 1)) * x.q, 0),
    lim = tabela.n.map((_, i) => pcs.reduce((a, l) => a + tabela.t[Math.max(1, Math.min(20, l)) - 1][i], 0));
  let multiplicador = 1;
  if (sis === '2014' && quantos) {
    const E = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
    let k = quantos === 1 ? 1 : quantos === 2 ? 2 : quantos <= 6 ? 3 : quantos <= 10 ? 4 : quantos <= 14 ? 5 : 6;
    if (pcs.length < 3) k++;
    else if (pcs.length >= 6) k--;
    multiplicador = E[k];
  }
  const aj = Math.round(xp * multiplicador);
  let dificuldade = -1;
  if (sis === '2014')
    lim.forEach((v, i) => {
      if (aj >= v) dificuldade = i;
    });
  else if (xp) {
    dificuldade = lim.findIndex(v => xp <= v);
    if (dificuldade < 0) dificuldade = 3;
  }
  return {
    n: quantos,
    xp,
    m: multiplicador,
    aj,
    lim,
    d: dificuldade,
    nome: !quantos ? '' : sis === '2014' ? (dificuldade < 0 ? 'Trivial' : tabela.n[dificuldade]) : dificuldade === 3 ? 'Acima de alta' : tabela.n[dificuldade],
    // a recompensa usa o XP de verdade: o peso do chefe só serve para medir a dificuldade
    cada: pcs.length ? Math.floor(L.reduce((soma, x) => soma + (XP_POR_DESAFIO[x.nd] || 0) * x.q, 0) / pcs.length) : 0
  };
}
const encontroPcs = () => {
  const lista = membrosDaMesa
    .filter(m => m.user_id !== SESSAO.mestre)
    .map(m => fichaDoMembro(m.user_id).f)
    .filter(Boolean)
    .map(nivelDaFicha)
    .filter(Boolean);
  return lista.length ? lista : [1, 1, 1, 1];
};
const monstroDoEncontro = k => (k.startsWith('h:') ? CRIACOES[k.slice(2)] : monstrosDoModo()[k.slice(2)]);
function encontroTodos() {
  const lista = Object.values(CRIACOES)
    .filter(h => h && !h.deleted && h.tipo === 'mon' && criacaoDoModo(h))
    .map(h => ['h:' + h.id, h, 1]);
  Object.values(monstrosDoModo()).forEach(m => lista.push(['s:' + m.id, m, 0]));
  return lista;
}
const desafioEmNumero = x => (String(x).includes('/') ? 1 / +String(x).split('/')[1] : +x || 0);
function encontroBuscaHTML() {
  const busca = tiraAcentos(ENCONTRO.q).trim(),
    m = busca.match(/\bnd\s*(\d+(?:\/\d)?)/),
    texto = busca.replace(/\bnd\s*\S*/, '').trim(),
    nv = ENCONTRO.pcs.length ? ENCONTRO.pcs.reduce((a, b) => a + b, 0) / ENCONTRO.pcs.length : 1;
  const ini = h => ((' ' + tiraAcentos(h.nome)).includes(' ' + texto) ? 1 : 0),
    lista = encontroTodos()
      .filter(
        ([, h]) =>
          (!m || String(h.nd) === m[1]) &&
          (!texto || tiraAcentos(h.nome + ' ' + (h.en || '') + ' ' + (h.tipoM || '')).includes(texto)) &&
          (busca || desafioEmNumero(h.nd) <= nv)
      )
      .sort(
        (a, b) =>
          b[2] - a[2] ||
          (texto ? ini(b[1]) - ini(a[1]) : 0) ||
          (busca ? 0 : desafioEmNumero(b[1].nd) - desafioEmNumero(a[1].nd)) ||
          a[1].nome.localeCompare(b[1].nome, 'pt')
      )
      .slice(0, 40);
  return (
    lista
      .map(
        ([k, h, meu]) =>
          `<button class="enci" data-a="encmais" data-v="${esc(k)}"><b>${esc(h.nome)}</b>` +
          `<small>ND ${esc(h.nd)} · ${(XP_POR_DESAFIO[h.nd] || 0).toLocaleString('pt-BR')} XP${meu ? ' · sua' : ''}</small>` +
          `<span aria-hidden="true">+</span></button>`
      )
      .join('') || '<p class="mute" style="font-size:14px">Nenhuma criatura com isso.</p>'
  );
}
function encontroRecursoHTML() {
  const L = linhasParaConta(ENCONTRO.L),
    conta = encontroCalcula(ENCONTRO.sis, ENCONTRO.pcs, L),
    T = ENCONTRO_XP[ENCONTRO.sis],
    maximo = Math.max(conta.lim[conta.lim.length - 1] * 1.15, conta.aj) || 1,
    fx = v => v.toLocaleString('pt-BR');
  return (
    `<div class="encr"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px"><b class="encd d` +
    (conta.n ? Math.max(0, conta.d) + (ENCONTRO.sis === '2014' ? 0 : 1) : 'n') +
    `">${conta.nome || 'Sem criaturas'}</b><span class="mute">` +
    (conta.n ? fx(conta.aj) + ' XP' + (conta.m !== 1 ? ' (×' + String(conta.m).replace('.', ',') + ')' : '') : '') +
    `</span></div><div class="encb"><i style="width:${Math.min(100, (conta.aj / maximo) * 100)}%"></i>` +
    conta.lim.map((v, i) => `<u style="left:${(v / maximo) * 100}%" title="${T.n[i]}: ${fx(v)} XP"></u>`).join('') +
    `</div><div class="encl">` +
    conta.lim.map((v, i) => `<span>${T.n[i]} <b>${fx(v)}</b></span>`).join('') +
    `</div>` +
    (conta.n
      ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${conta.n} criatura${conta.n > 1 ? 's' : ''}. Cada personagem ganha` +
        ` ${fx(conta.cada)} XP na vitória.${ENCONTRO.L.some(x => x.chefe && x.chefe.vida > 1) ? ' O chefe pesa mais na conta por ter vida extra: é uma estimativa do site.' : ''}</p>`
      : '') +
    `</div>`
  );
}
function encontroMeioHTML() {
  return `${
    ENCONTRO.L.map((x, i) => {
      const h = monstroDoEncontro(x.k);
      return (
        `<div class="encx"><span><b>${esc(h ? h.nome : 'Criatura apagada')}</b> ` +
        `<small class="mute">ND ${esc(h ? h.nd : '?')}${x.chefe ? ' · ' + esc(chefePorExtenso(x.chefe)) : ''}</small></span>` +
        `<button class="btn sm ghost${x.chefe ? ' on' : ''}" data-a="encchefe" data-i="${i}" aria-pressed="${!!x.chefe}" title="${x.chefe ? 'Voltar a ser comum' : 'Virar chefe'}"` +
        ` aria-label="${x.chefe ? 'Voltar a ser comum' : 'Virar chefe'}">👑</button>` +
        `<button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="-1" aria-label="Menos um">−</button><b>${x.q}</b>` +
        `<button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="1" aria-label="Mais um">+</button></div>`
      );
    }).join('') || '<p class="mute" style="font-size:14px;margin:4px 0">Toque nas criaturas para montar o encontro.</p>'
  }${encontroRecursoHTML()}${perigoAoMontarHTML(encontroCalcula(ENCONTRO.sis, ENCONTRO.pcs, linhasParaConta(ENCONTRO.L)))}`;
}
function encontroHTML() {
  if (!ENCONTRO.sis)
    ENCONTRO.sis =
      membrosDaMesa
        .map(m => fichaDoMembro(m.user_id).f)
        .filter(Boolean)
        .every(f => f.sis === '2014') && membrosDaMesa.some(m => fichaDoMembro(m.user_id).f)
        ? '2014'
        : '2024';
  if (!ENCONTRO.pcs) ENCONTRO.pcs = encontroPcs();
  const salvos = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'enc' && o.dados).sort((a, b) => String(a.dados.n).localeCompare(String(b.dados.n)));
  return (
    `<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:nowrap">` +
    `<h3 style="margin:0">Montar encontro</h3><button class="x" data-a="fechamodal" aria-label="Fechar">×</button></div>\n ` +
    `<div class="row" style="gap:10px;align-items:flex-end;margin:10px 0"><div style="flex:1;min-width:200px">` +
    `<label for="enc-p">Níveis do grupo</label>` +
    `<input id="enc-p" inputmode="numeric" value="${esc(ENCONTRO.pcs.join(', '))}" placeholder="Ex.: 5, 5, 4, 5"></div>` +
    `<div class="seg" style="width:auto">` +
    ['2014', '2024']
      .map(s => `<button data-a="encsis" data-v="${s}" class="${ENCONTRO.sis === s ? 'on' : ''}" aria-pressed="${ENCONTRO.sis === s}">${s}</button>`)
      .join('') +
    `</div></div>\n ` +
    (salvos.length
      ? `<div class="chips" style="margin-bottom:10px">` +
        salvos.map(o => `<button class="chip${ENCONTRO.id === o.id ? ' on' : ''}" data-a="encabre" data-v="${esc(o.id)}">${esc(o.dados.n)}</button>`).join('') +
        `</div>`
      : '') +
    `\n ${sorteioDeEncontroHTML()}<div class="encg">` + // mod/mesa/165
    `<div>` +
    `<input id="enc-q" type="search" value="${esc(ENCONTRO.q)}" placeholder="Buscar: goblin, morto-vivo, nd 3"` +
    ` aria-label="Buscar criatura"><div class="encs" id="encS">${encontroBuscaHTML()}</div></div>` +
    `<div id="encM">${encontroMeioHTML()}</div></div>\n ` +
    `<div class="row" style="gap:8px;align-items:flex-end;margin-top:12px"><div style="flex:1;min-width:160px">` +
    `<label for="enc-n">Nome para guardar</label>` +
    `<input id="enc-n" maxlength="60" value="${esc(ENCONTRO.nome)}" placeholder="Ex.: Emboscada na ponte"></div>` +
    (ENCONTRO.id ? `<button class="btn ghost" data-a="encapaga" style="color:var(--acc)">Apagar</button>` : '') +
    `<button class="btn" data-a="encguarda">Guardar</button>` +
    `<button class="btn pri" data-a="encmapa">Pôr no mapa, escondidas</button></div>`
  );
}
function abreEncontro() {
  abreJanela(encontroHTML());
  const c = $('#modalroot .modal>div') || $('#modalroot .modal');
  if (c) c.classList.add('encw');
}
function desenhaEncontro() {
  const m = $('#encM');
  if (m) m.innerHTML = encontroMeioHTML();
}
document.addEventListener('input', evento => {
  if (evento.target.id === 'enc-q') {
    ENCONTRO.q = evento.target.value;
    $('#encS').innerHTML = encontroBuscaHTML();
  } else if (evento.target.id === 'enc-p') {
    ENCONTRO.pcs = (evento.target.value.match(/\d+/g) || []).map(x => Math.max(1, Math.min(20, +x))).slice(0, 12);
    desenhaEncontro();
  } else if (evento.target.id === 'enc-n') ENCONTRO.nome = evento.target.value;
});

/* ---- do encontro para o mapa ---- */
/* o monstro da linha, já como chefe quando for o caso. O criador de chefe mora na Oficina: carregue o módulo antes */
function monstroDaLinha({ k, chefe }) {
  const base = monstroDoEncontro(k);
  if (!base || !chefe) return base;
  return montaChefe({ ...chefe, nome: '', base: { ...monstroVazio(), ...clone(base) } });
}
/* põe as linhas no mapa, uma fileira por criatura; devolve quantas entraram e os nomes */
async function poeEncontroNoMapa(linhas) {
  if (linhas.some(linha => linha.chefe)) await modulo('oficina');
  const postas = [];
  let fileira = 0;
  for (const linha of linhas) {
    const doLivro = monstroDaLinha(linha);
    if (!doLivro) continue;
    const token = tokenDeMonstro(doLivro);
    if (!(await novoToken({ ...token, dados: { ...token.dados, enc: 1 }, oculto: true, oy: fileira * tamanhoDaCelula() }, linha.q))) break;
    fileira += Math.max(1, token.tam);
    postas.push([linha.q, doLivro.nome]);
  }
  if (postas.length) desenhaIniciativa(); // o painel já aberto passa a oferecer o começo da luta (168)
  return postas;
}
Object.assign(act, {
  encsis(b) {
    ENCONTRO.sis = b.dataset.v;
    abreEncontro();
  },
  encmais(b) {
    const k = b.dataset.v,
      x = ENCONTRO.L.find(y => y.k === k && !y.chefe);
    if (x) x.q = Math.min(20, x.q + 1);
    else if (ENCONTRO.L.length < 15) ENCONTRO.L.push({ k, q: 1 });
    desenhaEncontro();
  },
  encq(botao) {
    const x = ENCONTRO.L[+botao.dataset.i];
    if (!x) return;
    x.q += +botao.dataset.v;
    if (x.q < 1) ENCONTRO.L.splice(+botao.dataset.i, 1);
    else x.q = Math.min(20, x.q);
    desenhaEncontro();
  },
  encabre(b) {
    const objeto = OBJETOS_DA_MESA.m.get(b.dataset.v);
    if (!objeto) return;
    if (ENCONTRO.id === objeto.id) {
      ENCONTRO.id = '';
      ENCONTRO.nome = '';
      ENCONTRO.L = [];
    } else {
      ENCONTRO.id = objeto.id;
      ENCONTRO.nome = objeto.dados.n;
      ENCONTRO.L = clone(objeto.dados.L || []);
    }
    abreEncontro();
  },
  async encguarda() {
    const n = ENCONTRO.nome.trim();
    if (!n) {
      const i = $('#enc-n');
      i.focus();
      i.placeholder = 'Dê um nome primeiro';
      return;
    }
    if (!ENCONTRO.L.length) return;
    const id = ENCONTRO.id || 'enc-' + uid();
    if (await gravaObjeto({ id, tipo: 'enc', oculto: true, dados: { n, L: ENCONTRO.L } })) {
      ENCONTRO.id = id;
      abreEncontro();
      avisaNaMesa('Encontro guardado. Só você vê.');
    }
  },
  async encapaga(botao) {
    if (!botao.dataset.ok) {
      botao.dataset.ok = 1;
      botao.textContent = 'Apagar mesmo?';
      return;
    }
    const id = ENCONTRO.id;
    ENCONTRO.id = '';
    ENCONTRO.nome = '';
    ENCONTRO.L = [];
    await apagaObjetos(id);
    abreEncontro();
  },
  async encmapa(botao) {
    if (!ENCONTRO.L.length || !SESSAO.souMestre) return;
    botao.disabled = true;
    const postas = await poeEncontroNoMapa(ENCONTRO.L);
    const criadas = postas.reduce((soma, [quantas]) => soma + quantas, 0);
    fechaJanela();
    if (criadas)
      mostraRolagem({
        label: 'Encontro',
        total: '+' + criadas,
        det: criadas + ' criatura(s) no centro do mapa, escondidas dos jogadores. Arraste para o lugar. Na hora da luta:<br>' + botaoDeComecarHTML() // mod/mesa/168
      });
  }
});
