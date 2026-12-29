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
const recursosDaFicha = (f, c) => pocoDoSadhaka(f, recursoEdita(f, c, recursosSemEdicao(f, c))); // pocoDoSadhaka: 40-ficha/239
const recursosSemEdicao = (ficha, contas) => {
  const daClasse = REGRAS_DND.recursos(ficha, contas);
  return daClasse.concat(
    recursoDasManobrasDeFora(ficha, daClasse), // 40-ficha/267
    recursosDasEscolhas(ficha, contas),
    swRecursosDeCombate(ficha, contas), // superioridade, foco, fúria e contadores do SW5e (10-nucleo/026 e 029)
    (ficha.tfs || []).filter(x => +x.usos > 0).map(x => ({ id: 'tf_' + x.id, n: x.n + ' (transformação)', max: +x.usos, rest: x.rest || 'longo' })),
    (ficha.tl || [])
      .map(talento => {
        const d = TALENTOS_E_ITENS.T[talento.k];
        if (!d || !d.fx || !d.fx.res) return [];
        const nivel = nivelDaFicha(ficha);
        return []
          .concat(d.fx.res)
          .map((r, i) =>
            (r.nv || 1) > nivel || contadorSubstituido(ficha, talento, r)
              ? null
              : {
                  id: 'ft_' + talento.k + (i ? '_' + i : ''),
                  n: r.n,
                  max: r.max === 'pb' ? contas.pb : r.max === 'atr' ? Math.max(1, contas.m[talento.a] || 0) : r.max,
                  rest: r.rest,
                  roll: r.roll
                }
          )
          .filter(Boolean)
          .map(recurso => melhoraRecursoDaMarca(ficha, contas, recurso)); // 40-ficha/230
      })
      .flat()
  );
};
const talentoMagia = (f, d) =>
  ((d.mag || {})[1] || []).filter(m => MAGIAS_DND.porNome[m.toLowerCase()] && !f.magias.some(x => String(x.nome).toLowerCase() === m.toLowerCase()));
/* talento criado na Oficina com lista de magias; os dos livros estão em MAGIAS_DO_TALENTO (40-ficha/161) */
const listaDoTalento = doCatalogo => (doCatalogo.fx || {}).lista || '';
function talentosHTML(ficha, c) {
  return (
    `<div class="card"><h3>Talentos <button class="btn sm pri" data-a="ftpick">+ Talento</button></h3>` +
    ((ficha.tl || [])
      .map((talento, i) => {
        const doCatalogo = TALENTOS_E_ITENS.T[talento.k] || { n: talento.n, r: '' };
        const info = [
          CATEGORIA_DE_TALENTO[doCatalogo.cat],
          talento.src === 'bg' ? 'Antecedente' : talento.src === 'nota' ? '' : talento.src,
          talento.a ? '+1 ' + SIGLA_DO_ATRIBUTO[talento.a] : '',
          talento.sk && talento.sk.length ? talento.sk.map(k => NOME_DA_PERICIA[k]).join(', ') : '',
          talento.ex ? 'Especialização: ' + NOME_DA_PERICIA[talento.ex] : '',
          talento.ab ? 'Conjura com ' + NOME_DO_ATRIBUTO[talento.ab] : ''
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          `<div class="ft" data-tk="${esc(talento.k || '')}"><span class="lv">` +
          (doCatalogo.cat === 'epica' ? '★' : doCatalogo.cat === 'estilo' ? '⚔' : doCatalogo.cat === 'origem' ? '◆' : '●') +
          `</span><div><b data-a="togdesc">` +
          esc(talento.k && talento.k.startsWith('hb_') && CRIACOES[talento.k.slice(3)] ? CRIACOES[talento.k.slice(3)].nome || doCatalogo.n : doCatalogo.n) +
          `</b> ${seloDe(doCatalogo.pk) === 'of' ? '' : seloHTML(doCatalogo.pk) + ' '}` +
          `<em>${esc(info)}${talento.rx != null ? ' · texto editado' : ''}</em>` +
          `<p>${esc(talento.rx != null ? talento.rx : doCatalogo.r)}</p>` +
          escolhasDoTalento(ficha, talento)
            .map(regra => corpoDaEscolhaHTML(ficha, regra))
            .join('') +
          (listaDoTalento(doCatalogo) && !regrasDoTalento(talento.k).length
            ? `<button class="btn sm" data-a="catmag" data-l="${listaDoTalento(doCatalogo)}" data-ab="${talento.ab || talento.a || ''}" data-tag="${esc(doCatalogo.n)}">Escolher magias</button>`
            : '') +
          talentoMagia(ficha, doCatalogo)
            .map(m => `<button class="btn sm" data-a="talmag" data-v="${i}">Adicionar ${esc(m)} às magias</button>`)
            .join(' ') +
          botaoDoTalentoHTML(ficha, talento, i) + // Durável, Telecinético, Envenenador... (40-ficha/199)
          `</div><div class="col-x">` +
          `<button class="x" data-a="edtx" data-t="tal" data-v="${i}" aria-label="Editar texto de ${esc(doCatalogo.n)}"` +
          ` title="Editar texto">✎</button>` +
          `<button class="x" data-a="ftrm" data-v="${i}" aria-label="Remover ${esc(doCatalogo.n)}">×</button></div></div>`
        );
      })
      .join('') || '<p class="mute">Nenhum talento.</p>') +
    `\n <label for="ft-notas" style="margin-top:12px">Anotações de talentos</label>` +
    `<textarea id="ft-notas" data-f="talentos" style="min-height:70px">${esc(ficha.talentos)}</textarea></div>`
  );
}
let escolhaDeTalento = null; // estado do seletor de talentos
function abreEscolhaDeTalento(o) {
  escolhaDeTalento = {
    src: (o && o.src) || '',
    cats: (o && o.cats) || null,
    so: (o && o.so) || null,
    depois: (o && o.depois) || null, // o que abrir depois de confirmar (gestalt: o outro lado do nível)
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
function talentoEscolhidoHTML(ficha) {
  const talento = TALENTOS_E_ITENS.T[escolhaDeTalento.k],
    marca = talento.pede === 'marca' && marcaDaFicha(ficha), // Marca Potente: só o atributo com que a marca conjura
    as = marca ? [atributoDaMarca(ficha, marca)] : talento.a === 'todos' ? ATRIBUTOS : talento.a || [];
  if (as.length && !as.includes(escolhaDeTalento.a))
    escolhaDeTalento.a = as.reduce((b, a) => (ficha.attr[a] < 20 && (!b || ficha.attr[a] > ficha.attr[b]) ? a : b), '') || as[0];
  const escolhas = talento.esc || {};
  return (
    `<h3>${esc(talento.n)}</h3><p class="mute" style="margin:0">${esc(talento.r)}</p>\n  ` +
    (as.length
      ? `<div><label>+1 em</label><div class="chips">` +
        as
          .map(
            a =>
              `<button class="chip ${escolhaDeTalento.a === a ? 'on' : ''}" data-a="ftset" data-k="a" data-v="${a}" ` +
              (ficha.attr[a] >= (talento.cat === 'epica' ? 30 : 20) ? 'disabled' : '') +
              `>${NOME_DO_ATRIBUTO[a]} (${ficha.attr[a]})</button>`
          )
          .join('') +
        `</div></div>`
      : '') +
    `\n  ` +
    (escolhas.pericias
      ? `<div>` +
        `<label>Proficiência em ${escolhas.pericias} perícia${escolhas.pericias > 1 ? 's' : ''} (${escolhaDeTalento.sk.length}/${escolhas.pericias})` +
        `</label><div class="chips">` +
        PERICIAS.map(([k, n]) =>
          ficha.skills[k]
            ? ''
            : `<button class="chip ${escolhaDeTalento.sk.includes(k) ? 'on' : ''}" data-a="ftsk" data-v="${k}" ` +
              (!escolhaDeTalento.sk.includes(k) && escolhaDeTalento.sk.length >= escolhas.pericias ? 'disabled' : '') +
              `>${n}</button>`
        ).join('') +
        `</div></div>`
      : '') +
    `\n  ` +
    (escolhas.espec
      ? `<div><label>Especialização em</label><div class="chips">` +
        PERICIAS.map(([k, n]) =>
          ficha.skills[k] === 1 || escolhaDeTalento.sk.includes(k)
            ? `<button class="chip ${escolhaDeTalento.ex === k ? 'on' : ''}" data-a="ftset" data-k="ex" data-v="${k}">${n}</button>`
            : ''
        ).join('') +
        `</div></div>`
      : '') +
    `\n  ` +
    (escolhas.conj
      ? `<div><label>Atributo de conjuração dessas magias</label><div class="chips">` +
        ['int', 'sab', 'car']
          .map(a => `<button class="chip ${escolhaDeTalento.ab === a ? 'on' : ''}" data-a="ftset" data-k="ab" data-v="${a}">${NOME_DO_ATRIBUTO[a]}</button>`)
          .join('') +
        `</div></div>`
      : '') +
    `\n  <div class="row" style="justify-content:flex-end"><button class="btn" data-a="ftback">Voltar</button>` +
    `<button class="btn pri" data-a="ftok" ` +
    (escolhas.pericias && escolhaDeTalento.sk.length < escolhas.pericias ? 'disabled style="opacity:.5"' : '') +
    `>Adicionar</button></div>`
  );
}
/* a busca de talento acha em português ou em inglês ("Sentinel", "War Caster"); o nome em inglês chega com mod/ingles */
function talentoAchado(chave, talento, busca) {
  const procura = tiraAcentos(busca.toLowerCase().trim());
  return tiraAcentos((talento.n + ' ' + nomeEmInglesNaBusca('talento', chave, redesenhaBuscaDeTalento)).toLowerCase()).includes(procura);
}
function redesenhaBuscaDeTalento() {
  if (!escolhaDeTalento || escolhaDeTalento.k || !$('#ftq')) return;
  const campo = $('#ftq'),
    tinhaFoco = document.activeElement === campo;
  desenhaEscolhaDeTalento();
  const novo = $('#ftq');
  if (novo && tinhaFoco) {
    novo.focus();
    novo.setSelectionRange(novo.value.length, novo.value.length);
  }
}
function listaDeTalentosHTML(ficha) {
  const classes = ficha.classes.map(classe => classe.c),
    talentos = (ficha.tl || []).map(talento => talento.k);
  const list = Object.entries(TALENTOS_E_ITENS.T).filter(
    ([k, d]) =>
      (homebrewLiberado(ficha, d) || pacoteLiberado(ficha, d)) &&
      (!escolhaDeTalento.cats || escolhaDeTalento.cats.includes(d.cat)) &&
      (talentoServe(d, classes, talentos) || (d.pede && escolhaDeTalento.q)) && // o que falta aparece só na busca (40-ficha/230)
      (!escolhaDeTalento.so || escolhaDeTalento.so.includes(k)) &&
      (!escolhaDeTalento.cat || d.cat === escolhaDeTalento.cat) &&
      (!escolhaDeTalento.q || talentoAchado(k, d, escolhaDeTalento.q)) &&
      !(ficha.tl || []).some(t => t.k === k && k !== 'habilidoso')
  );
  return (
    `<h3>Escolher talento` +
    (escolhaDeTalento.src ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(escolhaDeTalento.src)}</span>` : '') +
    `</h3>\n  <div class="expr">` +
    `<input id="ftq" placeholder="Buscar talento (português ou inglês)" value="${esc(escolhaDeTalento.q)}" aria-label="Buscar talento">` +
    (ehSw(ficha)
      ? ''
      : `<select id="ftc" aria-label="Categoria"><option value="">Todas</option>` +
        Object.entries(CATEGORIA_DE_TALENTO)
          .filter(([k]) => !escolhaDeTalento.cats || escolhaDeTalento.cats.includes(k))
          .map(([k, n]) => `<option value="${k}"${escolhaDeTalento.cat === k ? ' selected' : ''}>${n}</option>`)
          .join('') +
        `</select>`) +
    `</div>\n  <div id="ftlist" class="grid" style="gap:8px">` +
    (list
      .map(
        ([k, d]) =>
          `<button class="card" data-a="ftsel" data-v="${k}" style="text-align:left;padding:12px"${talentoServe(d, classes, talentos) ? '' : ' disabled'}>` +
          (talentoServe(d, classes, talentos) ? '' : `<b style="color:var(--acc)">Falta ${esc(nomeDoQueFalta(d))} · </b>`) +
          `<b>${esc(d.n)}</b> ${seloHTML(d.pk)} ` +
          `<span class="mute" style="font-size:13px">${ehSw(ficha) ? '' : CATEGORIA_DE_TALENTO[d.cat]}${ehSw(ficha) ? '' : esc(etiquetaDoLivro(d.pk, ficha))}` +
          (d.a ? (ehSw(ficha) ? '' : ' · ') + '+1 ' + (d.a === 'todos' ? 'qualquer atributo' : d.a.map(a => SIGLA_DO_ATRIBUTO[a]).join('/')) : '') +
          `</span><div class="mute" style="font-size:14px">${esc(d.r)}</div></button>`
      )
      .join('') || '<p class="mute">Nada encontrado.</p>') +
    `</div>\n  <div class="row" style="justify-content:space-between">` +
    (ehSw(fichaAberta()) ? '<span></span>' : '<button class="btn" data-a="hbtalnovo">+ Criar talento homebrew</button>') +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function desenhaEscolhaDeTalento() {
  const ficha = fichaAberta();
  let h;
  if (!escolhaDeTalento.k) {
    h = listaDeTalentosHTML(ficha);
  } else {
    h = talentoEscolhidoHTML(ficha);
  }
  const box = $('#modalroot .modal>div');
  if (box) box.innerHTML = h;
  else abreJanela(h);
}
function adicionaTalento(ficha, k, opcoes) {
  const doCatalogo = TALENTOS_E_ITENS.T[k];
  if (!doCatalogo) return;
  const talento = { k, n: doCatalogo.n, src: opcoes.src || '' };
  if (opcoes.a && doCatalogo.a) {
    talento.a = opcoes.a;
    const teto = doCatalogo.cat === 'epica' ? 30 : 20;
    if (ficha.attr[opcoes.a] >= teto) talento.aSem = true; // já estava no teto: o talento não somou nada, e tirá-lo não pode baixar
    ficha.attr[opcoes.a] = Math.min(teto, ficha.attr[opcoes.a] + 1);
  }
  if (doCatalogo.fx && doCatalogo.fx.saveAttr && opcoes.a && !ficha.saves[opcoes.a]) {
    ficha.saves[opcoes.a] = 1;
    talento.sv = opcoes.a;
  }
  if (doCatalogo.skFix && doCatalogo.skFix.length) opcoes = { ...opcoes, sk: [...new Set([...(opcoes.sk || []), ...doCatalogo.skFix])] };
  if (opcoes.sk && opcoes.sk.length) {
    talento.sk = opcoes.sk.filter(x => !ficha.skills[x]);
    talento.sk.forEach(x => (ficha.skills[x] = 1));
  }
  // "proficiência ou especialização, se já tiver": quem já era proficiente dobra
  const jaTinha = /ou especialização, se já tiver/.test(doCatalogo.r || '') && (doCatalogo.skFix || []).find(x => !talento.sk.includes(x));
  if (jaTinha) opcoes = { ...opcoes, ex: jaTinha };
  if (doCatalogo.exFix && !opcoes.ex) opcoes = { ...opcoes, ex: doCatalogo.exFix };
  if (opcoes.ex && ficha.skills[opcoes.ex] === 1) {
    ficha.skills[opcoes.ex] = 2;
    talento.ex = opcoes.ex;
  }
  if (doCatalogo.esc && doCatalogo.esc.conj) talento.ab = opcoes.ab || 'int';
  const old = calcula(ficha).pv;
  ficha.tl.push(talento);
  const nw = calcula(ficha).pv;
  if (nw > old) ficha.pv.atual += nw - old;
}
function tiraTalento(ficha, i) {
  const talento = ficha.tl[i];
  if (!talento) return;
  if (talento.a && !talento.aSem) ficha.attr[talento.a] = Math.max(1, ficha.attr[talento.a] - 1);
  if (talento.sv) delete ficha.saves[talento.sv];
  if (talento.ex && ficha.skills[talento.ex] === 2) ficha.skills[talento.ex] = 1;
  (talento.sk || []).forEach(x => {
    if (ficha.skills[x] === 1) delete ficha.skills[x];
  });
  ficha.tl.splice(i, 1);
}

/* dados de vida gastos depois de um descanso longo: em 2024 voltam todos; nas regras de 2014 (e no SW5e) volta só metade do total
   de dados (no mínimo 1), começando pelos dados maiores */
