/* ================= TALENTOS ================= */
const CATN = {
  origem: 'Origem',
  geral: 'Geral',
  estilo: 'Estilo de Luta',
  epica: 'Dádiva Épica',
  racial: 'Racial',
  sombria: 'Dádiva Sombria',
  marca: 'Marca do Dragão',
  pacto: 'Pacto Planar'
};
const allRes = (f, c) => resEdita(f, c, allRes0(f, c));
const allRes0 = (f, c) =>
  R.recursos(f, c).concat(
    escRes(f, c),
    swRecursosDeCombate(f), // dados de superioridade do SW5e (10-nucleo/026-sw5e-opcoes.js)
    (f.tfs || []).filter(x => +x.usos > 0).map(x => ({ id: 'tf_' + x.id, n: x.n + ' (transformação)', max: +x.usos, rest: x.rest || 'longo' })),
    (f.tl || [])
      .map(t => {
        const d = TL.T[t.k];
        if (!d || !d.fx || !d.fx.res) return [];
        const lv = nvF(f);
        return []
          .concat(d.fx.res)
          .map((r, i) =>
            (r.nv || 1) > lv
              ? null
              : {
                  id: 'ft_' + t.k + (i ? '_' + i : ''),
                  n: r.n,
                  max: r.max === 'pb' ? c.pb : r.max === 'atr' ? Math.max(1, c.m[t.a] || 0) : r.max,
                  rest: r.rest,
                  roll: r.roll
                }
          )
          .filter(Boolean);
      })
      .flat()
  );
const talMag = (f, d) =>
  ((d.mag || {})[1] || []).filter(m => MG.porNome[m.toLowerCase()] && !f.magias.some(x => String(x.nome).toLowerCase() === m.toLowerCase()));
function talentosHTML(f, c) {
  return (
    `<div class="card"><h3>Talentos <button class="btn sm pri" data-a="ftpick">+ Talento</button></h3>${
      (f.tl || [])
        .map((t, i) => {
          const d = TL.T[t.k] || { n: t.n, r: '' };
          const info = [
            CATN[d.cat],
            t.src === 'bg' ? 'Antecedente' : t.src === 'nota' ? '' : t.src,
            t.a ? '+1 ' + AB[t.a] : '',
            t.sk && t.sk.length ? t.sk.map(k => SKN[k]).join(', ') : '',
            t.ex ? 'Especialização: ' + SKN[t.ex] : '',
            t.ab ? 'Conjura com ' + AN[t.ab] : ''
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            `<div class="ft"><span class="lv">${d.cat === 'epica' ? '★' : d.cat === 'estilo' ? '⚔' : d.cat === 'origem' ? '◆' : '●'}</span>` +
            `<div><b data-a="togdesc">${esc(t.k && t.k.startsWith('hb_') && HB[t.k.slice(3)] ? HB[t.k.slice(3)].nome || d.n : d.n)}</b> ${seloDe(d.pk) === 'of' ? '' : seloHTML(d.pk) + ' '}<em>${esc(info)}${t.rx != null ? ' · texto editado' : ''}</em>` +
            `<p>${esc(t.rx != null ? t.rx : d.r)}</p>${d.fx && d.fx.lista ? `<button class="btn sm" data-a="catmag" data-l="${d.fx.lista}" data-ab="${t.ab || ''}" data-tag="${esc(d.n)}">Escolher magias</button>` : ''}${talMag(
              f,
              d
            )
              .map(m => `<button class="btn sm" data-a="talmag" data-v="${i}">Adicionar ${esc(m)} às magias</button>`)
              .join(' ')}</div>` +
            `<div class="col-x"><button class="x" data-a="edtx" data-t="tal" data-v="${i}" aria-label="Editar texto de ${esc(d.n)}" title="Editar texto">✎</button>` +
            `<button class="x" data-a="ftrm" data-v="${i}" aria-label="Remover ${esc(d.n)}">×</button></div></div>`
          );
        })
        .join('') || '<p class="mute">Nenhum talento.</p>'
    }
` +
    ` <label for="ft-notas" style="margin-top:12px">Anotações de talentos</label>` +
    `<textarea id="ft-notas" data-f="talentos" style="min-height:70px">${esc(f.talentos)}</textarea></div>`
  );
}
let ftp = null; // estado do seletor de talentos
function ftPick(o) {
  ftp = { src: (o && o.src) || '', cats: (o && o.cats) || null, so: (o && o.so) || null, q: '', cat: '', k: null, a: '', sk: [], ex: '', ab: 'int' };
  renderFtp();
}
let hbt = null;
function renderHbt() {
  const T = hbt;
  modal(
    `<h3>Novo talento homebrew</h3><div class="f2" style="margin:0 0 10px"><div><label for="hbt-n">Nome</label>` +
      `<input id="hbt-n" data-hbt="nome" value="${esc(T.nome)}" placeholder="Ex.: Mestre das Sombras"></div>
 <div>` +
      `<label for="hbt-c">Categoria</label><select id="hbt-c" data-hbt="cat">${Object.entries(CATN)
        .filter(([k]) => !['sombria', 'marca', 'pacto'].includes(k))
        .map(([k, n]) => `<option value="${k}"${T.cat === k ? ' selected' : ''}>${n}</option>`)
        .join('')}</select>` +
      `</div>
 <div><label for="hbt-a">+1 em atributo</label><select id="hbt-a" data-hbt="a"><option value="">Nenhum</option>` +
      `<option value="todos"${T.a === 'todos' ? ' selected' : ''}>À escolha (qualquer)</option>${A.map(a => `<option value="${a}"${T.a === a ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>` +
      (`</div></div>
 <label for="hbt-r">Descrição</label><textarea id="hbt-r" data-hbt="r" style="min-height:80px" placeholder="O que o talento` +
        ` faz">${esc(T.r)}</textarea>
 <label style="margin-top:12px">Proficiência em perícias (${T.sk.length}/3)</label>`) +
      (`<div class="chips">${ALLSK.map(k => `<button class="chip ${T.sk.includes(k) ? 'on' : ''}" data-a="hbtsk" data-v="${k}" ${!T.sk.includes(k) && T.sk.length >= 3 ? 'disabled' : ''}>${SKN[k]}</button>`).join('')}</div>
` +
        ` <label style="margin-top:12px">Bônus automáticos</label>`) +
      (`<div class="chips"><button class="chip ${T.ini ? 'on' : ''}" data-a="hbtset" data-k="ini" data-v="${T.ini ? '' : '1'}">+PB na iniciativa</button>
` +
        ` ${[0, 1, 2].map(v => `<button class="chip ${+T.pvn === v ? 'on' : ''}" data-a="hbtset" data-k="pvn" data-v="${v}">${v ? '+' + v + ' PV por nível' : 'Sem PV extra'}</button>`).join('')}
` +
        ` ${[0, 1.5, 3].map(v => `<button class="chip ${+T.desl === v ? 'on' : ''}" data-a="hbtset" data-k="desl" data-v="${v}">${v ? '+' + String(v).replace('.', ',') + ' m' : 'Deslocamento normal'}</button>`).join('')}
` +
        ` ${[0, 1].map(v => `<button class="chip ${+T.ca === v ? 'on' : ''}" data-a="hbtset" data-k="ca" data-v="${v}">${v ? '+1 CA' : 'Sem CA extra'}</button>`).join('')}
` +
        ` ${[0, 5].map(v => `<button class="chip ${+T.pas === v ? 'on' : ''}" data-a="hbtset" data-k="pas" data-v="${v}">${v ? '+5 Percepção passiva' : 'Passiva normal'}</button>`).join('')}</div>
` +
        ` <p class="mute" style="font-size:13px;margin:10px 0 0">Fica salvo na Oficina de Homebrew e pode ser usado em outras fichas.</p>
 <div` +
        ` class="row" style="justify-content:flex-end;margin-top:12px">`) +
      `<button class="btn" data-a="hbtvoltar">Voltar</button><button class="btn pri" data-a="hbtsalvar">Criar e escolher</button>` +
      `</div>`
  );
}
function renderFtp() {
  const f = F();
  let h;
  if (!ftp.k) {
    const list = Object.entries(TL.T).filter(
      ([k, d]) =>
        (okHb(f, d) || okPk(f, d)) &&
        (!ftp.cats || ftp.cats.includes(d.cat)) &&
        (!ftp.so || ftp.so.includes(k)) &&
        (!ftp.cat || d.cat === ftp.cat) &&
        (!ftp.q || d.n.toLowerCase().includes(ftp.q.toLowerCase())) &&
        !(f.tl || []).some(t => t.k === k && k !== 'habilidoso')
    );
    h =
      `<h3>Escolher talento${ftp.src ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(ftp.src)}</span>` : ''}</h3>
` +
      `  <div class="expr">` +
      (`<input id="ftq" placeholder="Buscar talento" value="${esc(ftp.q)}" aria-label="Buscar talento">${
        ehSw(f)
          ? ''
          : `<select id="ftc" aria-label="Categoria"><option value="">Todas</option>${Object.entries(CATN)
              .filter(([k]) => !ftp.cats || ftp.cats.includes(k))
              .map(([k, n]) => `<option value="${k}"${ftp.cat === k ? ' selected' : ''}>${n}</option>`)
              .join('')}</select>`
      }</div>
` +
        `  <div id="ftlist" class="grid" style="gap:8px">${list.map(([k, d]) => `<button class="card" data-a="ftsel" data-v="${k}" style="text-align:left;padding:12px"><b>${esc(d.n)}</b> ${seloHTML(d.pk)} <span class="mute"` + ` style="font-size:13px">${ehSw(f) ? '' : CATN[d.cat]}${ehSw(f) ? '' : esc(livroTag(d.pk, f))}${d.a ? (ehSw(f) ? '' : ' · ') + '+1 ' + (d.a === 'todos' ? 'qualquer atributo' : d.a.map(a => AB[a]).join('/')) : ''}</span>` + `<div class="mute" style="font-size:14px">${esc(d.r)}</div></button>`).join('') || '<p class="mute">Nada encontrado.</p>'}</div>
` +
        `  <div class="row" style="justify-content:space-between">`) +
      `${ehSw(F()) ? '<span></span>' : '<button class="btn" data-a="hbtalnovo">+ Criar talento homebrew</button>'}<button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`;
  } else {
    const d = TL.T[ftp.k],
      as = d.a === 'todos' ? A : d.a || [];
    if (as.length && !as.includes(ftp.a)) ftp.a = as.reduce((b, a) => (f.attr[a] < 20 && (!b || f.attr[a] > f.attr[b]) ? a : b), '') || as[0];
    const e = d.esc || {};
    h =
      `<h3>${esc(d.n)}</h3><p class="mute" style="margin:0">${esc(d.r)}</p>
  ${as.length ? `<div><label>+1 em</label><div class="chips">${as.map(a => `<button class="chip ${ftp.a === a ? 'on' : ''}" data-a="ftset" data-k="a" data-v="${a}" ${f.attr[a] >= (d.cat === 'epica' ? 30 : 20) ? 'disabled' : ''}>${AN[a]} (${f.attr[a]})</button>`).join('')}</div>` + `</div>` : ''}
` +
      `  ${e.pericias ? `<div><label>Proficiência em ${e.pericias} perícia${e.pericias > 1 ? 's' : ''} (${ftp.sk.length}/${e.pericias})</label>` + `<div class="chips">${SK.map(([k, n]) => (f.skills[k] ? '' : `<button class="chip ${ftp.sk.includes(k) ? 'on' : ''}" data-a="ftsk" data-v="${k}" ${!ftp.sk.includes(k) && ftp.sk.length >= e.pericias ? 'disabled' : ''}>${n}</button>`)).join('')}</div>` + `</div>` : ''}
` +
      `  ${e.espec ? `<div><label>Especialização em</label><div class="chips">${SK.map(([k, n]) => (f.skills[k] === 1 || ftp.sk.includes(k) ? `<button class="chip ${ftp.ex === k ? 'on' : ''}" data-a="ftset" data-k="ex" data-v="${k}">${n}</button>` : '')).join('')}</div>` + `</div>` : ''}
` +
      `  ${e.conj ? `<div><label>Atributo de conjuração dessas magias</label><div class="chips">${['int', 'sab', 'car'].map(a => `<button class="chip ${ftp.ab === a ? 'on' : ''}" data-a="ftset" data-k="ab" data-v="${a}">${AN[a]}</button>`).join('')}</div>` + `</div>` : ''}
` +
      `  <div class="row" style="justify-content:flex-end">` +
      `<button class="btn" data-a="ftback">Voltar</button><button class="btn pri" data-a="ftok" ${e.pericias && ftp.sk.length < e.pericias ? 'disabled style="opacity:.5"' : ''}>Adicionar</button>` +
      `</div>`;
  }
  const box = $('#modalroot .modal>div');
  if (box) box.innerHTML = h;
  else modal(h);
}
function addFeat(f, k, o) {
  const d = TL.T[k];
  if (!d) return;
  const t = { k, n: d.n, src: o.src || '' };
  if (o.a && d.a) {
    t.a = o.a;
    const teto = d.cat === 'epica' ? 30 : 20;
    if (f.attr[o.a] >= teto) t.aSem = true; // já estava no teto: o talento não somou nada, e tirá-lo não pode baixar
    f.attr[o.a] = Math.min(teto, f.attr[o.a] + 1);
  }
  if (d.fx && d.fx.saveAttr && o.a && !f.saves[o.a]) {
    f.saves[o.a] = 1;
    t.sv = o.a;
  }
  if (d.skFix && d.skFix.length) o = { ...o, sk: [...new Set([...(o.sk || []), ...d.skFix])] };
  if (o.sk && o.sk.length) {
    t.sk = o.sk.filter(x => !f.skills[x]);
    t.sk.forEach(x => (f.skills[x] = 1));
  }
  if (d.exFix && !o.ex) o = { ...o, ex: d.exFix };
  if (o.ex && f.skills[o.ex] === 1) {
    f.skills[o.ex] = 2;
    t.ex = o.ex;
  }
  if (d.esc && d.esc.conj) t.ab = o.ab || 'int';
  const old = calc(f).pv;
  f.tl.push(t);
  const nw = calc(f).pv;
  if (nw > old) f.pv.atual += nw - old;
}
function rmFeat(f, i) {
  const t = f.tl[i];
  if (!t) return;
  if (t.a && !t.aSem) f.attr[t.a] = Math.max(1, f.attr[t.a] - 1);
  if (t.sv) delete f.saves[t.sv];
  if (t.ex && f.skills[t.ex] === 2) f.skills[t.ex] = 1;
  (t.sk || []).forEach(x => {
    if (f.skills[x] === 1) delete f.skills[x];
  });
  f.tl.splice(i, 1);
}

/* dados de vida gastos depois de um descanso longo: em 2024 voltam todos; nas regras de 2014 (e no SW5e) volta só metade do total
   de dados (no mínimo 1), começando pelos dados maiores */
function dadosDeVidaAposDescanso(f) {
  if (f.sis !== '2014') return {};
  const gastos = { ...(f.hd || {}) };
  const nivelTotal = (f.classes || []).reduce((soma, x) => soma + (+x.n || 0), 0);
  let volta = Math.max(1, Math.floor(nivelTotal / 2));
  const porDado = (f.classes || []).map((x, i) => ({ i, dado: (CL[x.c] || {}).d || 8 })).sort((a, b) => b.dado - a.dado);
  for (const { i } of porDado) {
    const devolvidos = Math.min(volta, +gastos[i] || 0);
    gastos[i] = (+gastos[i] || 0) - devolvidos;
    if (!gastos[i]) delete gastos[i];
    volta -= devolvidos;
  }
  return gastos;
}
