/* ================= TALENTOS ================= */
const CATEGORIA_DE_TALENTO = {
  origem: 'Origem',
  geral: 'Geral',
  estilo: 'Estilo de Luta',
  epica: 'Dádiva Épica',
  racial: 'Racial',
  sombria: 'Dádiva Sombria',
  marca: 'Marca do Dragão',
  pacto: 'Pacto Planar'
};
const recursosDaFicha = (f, c) => recursoEdita(f, c, recursosSemEdicao(f, c));
const recursosSemEdicao = (ficha, contas) =>
  REGRAS_DND.recursos(ficha, contas).concat(
    recursosDasEscolhas(ficha, contas),
    swRecursosDeCombate(ficha), // dados de superioridade do SW5e (10-nucleo/026-sw5e-opcoes.js)
    (ficha.tfs || []).filter(x => +x.usos > 0).map(x => ({ id: 'tf_' + x.id, n: x.n + ' (transformação)', max: +x.usos, rest: x.rest || 'longo' })),
    (ficha.tl || [])
      .map(t => {
        const d = TALENTOS_E_ITENS.T[t.k];
        if (!d || !d.fx || !d.fx.res) return [];
        const lv = nivelDaFicha(ficha);
        return []
          .concat(d.fx.res)
          .map((r, i) =>
            (r.nv || 1) > lv
              ? null
              : {
                  id: 'ft_' + t.k + (i ? '_' + i : ''),
                  n: r.n,
                  max: r.max === 'pb' ? contas.pb : r.max === 'atr' ? Math.max(1, contas.m[t.a] || 0) : r.max,
                  rest: r.rest,
                  roll: r.roll
                }
          )
          .filter(Boolean);
      })
      .flat()
  );
const talentoMagia = (f, d) =>
  ((d.mag || {})[1] || []).filter(m => MAGIAS_DND.porNome[m.toLowerCase()] && !f.magias.some(x => String(x.nome).toLowerCase() === m.toLowerCase()));
function talentosHTML(ficha, c) {
  return (
    `<div class="card"><h3>Talentos <button class="btn sm pri" data-a="ftpick">+ Talento</button></h3>` +
    ((ficha.tl || [])
      .map((t, i) => {
        const d = TALENTOS_E_ITENS.T[t.k] || { n: t.n, r: '' };
        const info = [
          CATEGORIA_DE_TALENTO[d.cat],
          t.src === 'bg' ? 'Antecedente' : t.src === 'nota' ? '' : t.src,
          t.a ? '+1 ' + SIGLA_DO_ATRIBUTO[t.a] : '',
          t.sk && t.sk.length ? t.sk.map(k => NOME_DA_PERICIA[k]).join(', ') : '',
          t.ex ? 'Especialização: ' + NOME_DA_PERICIA[t.ex] : '',
          t.ab ? 'Conjura com ' + NOME_DO_ATRIBUTO[t.ab] : ''
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          `<div class="ft"><span class="lv">${d.cat === 'epica' ? '★' : d.cat === 'estilo' ? '⚔' : d.cat === 'origem' ? '◆' : '●'}</span>` +
          (`<div><b data-a="togdesc">` +
            esc(t.k && t.k.startsWith('hb_') && CRIACOES[t.k.slice(3)] ? CRIACOES[t.k.slice(3)].nome || d.n : d.n) +
            `</b> ${seloDe(d.pk) === 'of' ? '' : seloHTML(d.pk) + ' '}<em>${esc(info)}${t.rx != null ? ' · texto editado' : ''}</em>`) +
          (`<p>${esc(t.rx != null ? t.rx : d.r)}</p>` +
            (d.fx && d.fx.lista
              ? `<button class="btn sm" data-a="catmag" data-l="${d.fx.lista}" data-ab="${t.ab || ''}" data-tag="${esc(d.n)}">Escolher magias</button>`
              : '') +
            talentoMagia(ficha, d)
              .map(m => `<button class="btn sm" data-a="talmag" data-v="${i}">Adicionar ${esc(m)} às magias</button>`)
              .join(' ') +
            `</div>`) +
          `<div class="col-x"><button class="x" data-a="edtx" data-t="tal" data-v="${i}" aria-label="Editar texto de ${esc(d.n)}" title="Editar texto">✎</button>` +
          `<button class="x" data-a="ftrm" data-v="${i}" aria-label="Remover ${esc(d.n)}">×</button></div></div>`
        );
      })
      .join('') || '<p class="mute">Nenhum talento.</p>') +
    `
` +
    ` <label for="ft-notas" style="margin-top:12px">Anotações de talentos</label>` +
    `<textarea id="ft-notas" data-f="talentos" style="min-height:70px">${esc(ficha.talentos)}</textarea></div>`
  );
}
let escolhaDeTalento = null; // estado do seletor de talentos
function abreEscolhaDeTalento(o) {
  escolhaDeTalento = {
    src: (o && o.src) || '',
    cats: (o && o.cats) || null,
    so: (o && o.so) || null,
    q: '',
    cat: '',
    k: null,
    a: '',
    sk: [],
    ex: '',
    ab: 'int'
  };
  desenhaEscolhaDeTalento();
}
let talentoNovo = null;
function desenhaEscolhaDeTalento() {
  const ficha = fichaAberta();
  let h;
  if (!escolhaDeTalento.k) {
    const list = Object.entries(TALENTOS_E_ITENS.T).filter(
      ([k, d]) =>
        (homebrewLiberado(ficha, d) || pacoteLiberado(ficha, d)) &&
        (!escolhaDeTalento.cats || escolhaDeTalento.cats.includes(d.cat)) &&
        (!escolhaDeTalento.so || escolhaDeTalento.so.includes(k)) &&
        (!escolhaDeTalento.cat || d.cat === escolhaDeTalento.cat) &&
        (!escolhaDeTalento.q || d.n.toLowerCase().includes(escolhaDeTalento.q.toLowerCase())) &&
        !(ficha.tl || []).some(t => t.k === k && k !== 'habilidoso')
    );
    h =
      `<h3>Escolher talento${escolhaDeTalento.src ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(escolhaDeTalento.src)}</span>` : ''}</h3>
` +
      `  <div class="expr">` +
      (`<input id="ftq" placeholder="Buscar talento" value="${esc(escolhaDeTalento.q)}" aria-label="Buscar talento">${
        ehSw(ficha)
          ? ''
          : `<select id="ftc" aria-label="Categoria"><option value="">Todas</option>${Object.entries(CATEGORIA_DE_TALENTO)
              .filter(([k]) => !escolhaDeTalento.cats || escolhaDeTalento.cats.includes(k))
              .map(([k, n]) => `<option value="${k}"${escolhaDeTalento.cat === k ? ' selected' : ''}>${n}</option>`)
              .join('')}</select>`
      }</div>
` +
        (`  <div id="ftlist" class="grid" style="gap:8px">` +
          (list
            .map(
              ([k, d]) =>
                `<button class="card" data-a="ftsel" data-v="${k}" style="text-align:left;padding:12px"><b>${esc(d.n)}</b> ${seloHTML(d.pk)} <span class="mute"` +
                (` style="font-size:13px">${ehSw(ficha) ? '' : CATEGORIA_DE_TALENTO[d.cat]}${ehSw(ficha) ? '' : esc(etiquetaDoLivro(d.pk, ficha))}` +
                  (d.a ? (ehSw(ficha) ? '' : ' · ') + '+1 ' + (d.a === 'todos' ? 'qualquer atributo' : d.a.map(a => SIGLA_DO_ATRIBUTO[a]).join('/')) : '') +
                  `</span>`) +
                `<div class="mute" style="font-size:14px">${esc(d.r)}</div></button>`
            )
            .join('') || '<p class="mute">Nada encontrado.</p>') +
          `</div>
`) +
        `  <div class="row" style="justify-content:space-between">`) +
      ((ehSw(fichaAberta()) ? '<span></span>' : '<button class="btn" data-a="hbtalnovo">+ Criar talento homebrew</button>') +
        `<button class="btn" data-a="fechamodal">Fechar</button>`) +
      `</div>`;
  } else {
    const d = TALENTOS_E_ITENS.T[escolhaDeTalento.k],
      as = d.a === 'todos' ? ATRIBUTOS : d.a || [];
    if (as.length && !as.includes(escolhaDeTalento.a))
      escolhaDeTalento.a = as.reduce((b, a) => (ficha.attr[a] < 20 && (!b || ficha.attr[a] > ficha.attr[b]) ? a : b), '') || as[0];
    const e = d.esc || {};
    h =
      `<h3>${esc(d.n)}</h3><p class="mute" style="margin:0">${esc(d.r)}</p>
  ` +
      (as.length
        ? `<div><label>+1 em</label><div class="chips">` +
          as
            .map(
              a =>
                `<button class="chip ${escolhaDeTalento.a === a ? 'on' : ''}" data-a="ftset" data-k="a" data-v="${a}" ` +
                `${ficha.attr[a] >= (d.cat === 'epica' ? 30 : 20) ? 'disabled' : ''}>${NOME_DO_ATRIBUTO[a]} (${ficha.attr[a]})</button>`
            )
            .join('') +
          `</div>` +
          `</div>`
        : '') +
      `
` +
      (`  ` +
        (e.pericias
          ? `<div><label>Proficiência em ${e.pericias} perícia${e.pericias > 1 ? 's' : ''} (${escolhaDeTalento.sk.length}/${e.pericias})</label>` +
            (`<div class="chips">` +
              PERICIAS.map(([k, n]) =>
                ficha.skills[k]
                  ? ''
                  : `<button class="chip ${escolhaDeTalento.sk.includes(k) ? 'on' : ''}" data-a="ftsk" data-v="${k}" ` +
                    (!escolhaDeTalento.sk.includes(k) && escolhaDeTalento.sk.length >= e.pericias ? 'disabled' : '') +
                    `>${n}</button>`
              ).join('') +
              `</div>`) +
            `</div>`
          : '') +
        `
`) +
      (`  ` +
        (e.espec
          ? `<div><label>Especialização em</label><div class="chips">` +
            PERICIAS.map(([k, n]) =>
              ficha.skills[k] === 1 || escolhaDeTalento.sk.includes(k)
                ? `<button class="chip ${escolhaDeTalento.ex === k ? 'on' : ''}" data-a="ftset" data-k="ex" data-v="${k}">${n}</button>`
                : ''
            ).join('') +
            `</div>` +
            `</div>`
          : '') +
        `
`) +
      (`  ` +
        (e.conj
          ? `<div><label>Atributo de conjuração dessas magias</label><div class="chips">` +
            ['int', 'sab', 'car']
              .map(
                a => `<button class="chip ${escolhaDeTalento.ab === a ? 'on' : ''}" data-a="ftset" data-k="ab" data-v="${a}">${NOME_DO_ATRIBUTO[a]}</button>`
              )
              .join('') +
            `</div>` +
            `</div>`
          : '') +
        `
`) +
      `  <div class="row" style="justify-content:flex-end">` +
      (`<button class="btn" data-a="ftback">Voltar</button><button class="btn pri" data-a="ftok" ` +
        (e.pericias && escolhaDeTalento.sk.length < e.pericias ? 'disabled style="opacity:.5"' : '') +
        `>Adicionar</button>`) +
      `</div>`;
  }
  const box = $('#modalroot .modal>div');
  if (box) box.innerHTML = h;
  else abreJanela(h);
}
function adicionaTalento(ficha, k, o) {
  const d = TALENTOS_E_ITENS.T[k];
  if (!d) return;
  const t = { k, n: d.n, src: o.src || '' };
  if (o.a && d.a) {
    t.a = o.a;
    const teto = d.cat === 'epica' ? 30 : 20;
    if (ficha.attr[o.a] >= teto) t.aSem = true; // já estava no teto: o talento não somou nada, e tirá-lo não pode baixar
    ficha.attr[o.a] = Math.min(teto, ficha.attr[o.a] + 1);
  }
  if (d.fx && d.fx.saveAttr && o.a && !ficha.saves[o.a]) {
    ficha.saves[o.a] = 1;
    t.sv = o.a;
  }
  if (d.skFix && d.skFix.length) o = { ...o, sk: [...new Set([...(o.sk || []), ...d.skFix])] };
  if (o.sk && o.sk.length) {
    t.sk = o.sk.filter(x => !ficha.skills[x]);
    t.sk.forEach(x => (ficha.skills[x] = 1));
  }
  if (d.exFix && !o.ex) o = { ...o, ex: d.exFix };
  if (o.ex && ficha.skills[o.ex] === 1) {
    ficha.skills[o.ex] = 2;
    t.ex = o.ex;
  }
  if (d.esc && d.esc.conj) t.ab = o.ab || 'int';
  const old = calcula(ficha).pv;
  ficha.tl.push(t);
  const nw = calcula(ficha).pv;
  if (nw > old) ficha.pv.atual += nw - old;
}
function tiraTalento(ficha, i) {
  const t = ficha.tl[i];
  if (!t) return;
  if (t.a && !t.aSem) ficha.attr[t.a] = Math.max(1, ficha.attr[t.a] - 1);
  if (t.sv) delete ficha.saves[t.sv];
  if (t.ex && ficha.skills[t.ex] === 2) ficha.skills[t.ex] = 1;
  (t.sk || []).forEach(x => {
    if (ficha.skills[x] === 1) delete ficha.skills[x];
  });
  ficha.tl.splice(i, 1);
}

/* dados de vida gastos depois de um descanso longo: em 2024 voltam todos; nas regras de 2014 (e no SW5e) volta só metade do total
   de dados (no mínimo 1), começando pelos dados maiores */
