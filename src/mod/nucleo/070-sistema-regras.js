const usoOk = r => {
  try {
    leExpressao(r);
    return true;
  } catch (e) {
    return false;
  }
};
/* aplica as mudanças da ficha nos recursos e soma os contadores criados pelo jogador */
function leUsos() {
  const valor = $('#us-m').value,
    v = Math.floor(+$('#us-v').value || 0),
    roll = $('#us-d').value.trim();
  if (roll && !usoOk(roll)) {
    $('#us-d').style.borderColor = 'var(--acc)';
    $('#us-d').focus();
    return null;
  }
  const q = valor === 'auto' ? { m: valor } : valor.startsWith('cl:') ? { m: 'cl', c: valor.slice(3), v } : { m: valor, v };
  if (valor === 'fixo') q.v = Math.max(0, v);
  return { q, rest: $('#us-r').value, roll };
}
function gravaResumoEditado(f, o, nome, u) {
  const e = {};
  if (nome && nome !== o.n) e.n = nome;
  if (u.q.m !== 'auto') e.q = u.q;
  if (u.rest !== (o.rest || 'longo')) e.rest = u.rest;
  if (u.roll !== (o.roll || '')) e.roll = u.roll;
  f.rsx = f.rsx || {};
  if (Object.keys(e).length) f.rsx[o.id] = e;
  else delete f.rsx[o.id];
}
/* características adicionadas pelo jogador: t.g = 'c:classe' | 's:classe' (subclasse) | 'e:espécie' | '' (solta) */
/* nível do personagem: a soma das classes ou, com classes em paralelo (gestalt), a maior delas */
function caracteristicaAcervo(ficha) {
  const lista = [],
    ja = new Set(),
    add = (o, n, t, nv, q) => {
      const k = o + '|' + n + '|' + t;
      if (ja.has(k)) return;
      ja.add(k);
      lista.push({ o, n, t, nv, q: tiraAcentos(o + ' ' + n) });
    };
  for (const c in CLASSES)
    for (const k of ['', ...Object.keys(REGRAS_DND.SUB[c] || {}).filter(k => pacoteLiberado(ficha, REGRAS_DND.SUB[c][k]))])
      for (let l = 1; l <= 20; l++)
        (REGRAS_DND.doNivel(c, l, k, ficha.sis) || []).forEach(t => {
          if (t.sub || /^Aumento no Valor|^Dádiva Épica/.test(t.n) || (k && !t.de)) return;
          add(CLASSES[c].n + (t.de ? ' · ' + t.de : ''), t.n, t.t, l);
        });
  const S = especiesDaEdicao(ficha);
  for (const e in S) {
    const t = tracosDe({ ...ficha, especie: e });
    ((t && t.tr) || []).forEach(x => add('Espécie · ' + S[e].n, x[0], x[1], x[2] || ''));
  }
  return lista;
}
let filtroDoAcervo = null;
function caracteristicaAcervoLista() {
  const q = tiraAcentos($('#fac-q').value.trim()).split(/\s+/).filter(Boolean),
    lista = filtroDoAcervo.L.map((x, i) => [x, i]).filter(([x]) => q.every(w => x.q.includes(w))),
    m = lista.slice(0, 60);
  $('#fac-l').innerHTML =
    m
      .map(
        ([x, i]) =>
          `<button class="cfgi" data-a="feusa" data-v="${i}"><b>${esc(x.n)}</b><i>${x.nv ? 'nível ' + x.nv : ''}</i><small>` +
          `<b>${esc(x.o)}</b> — ${esc(String(x.t || '').slice(0, 160))}${String(x.t || '').length > 160 ? '…' : ''}</small>` +
          `</button>`
      )
      .join('') +
    (lista.length > 60
      ? `<p class="mute" style="font-size:13px">Mostrando 60 de ${lista.length}. Escreva mais para filtrar.</p>`
      : lista.length
        ? ''
        : '<p class="mute">Nada encontrado.</p>');
}
function caracteristicaAcervoJanela(g) {
  const f = fichaAberta();
  filtroDoAcervo = { g, L: caracteristicaAcervo(f) };
  abreJanela(
    `<h3>📖 Copiar do acervo</h3>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">Escolha uma característica de qualquer classe, subclasse ou` +
      ` espécie. Você pode mudar tudo antes de salvar.</p><label for="fac-q">Buscar</label>` +
      `<input id="fac-q" placeholder="Nome, classe ou espécie" autocomplete="off">` +
      `<div id="fac-l" class="cfgl" style="max-height:50vh;overflow:auto"></div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="novafeat" data-v="${esc(g)}">Voltar</button></div>`
  );
  caracteristicaAcervoLista();
  $('#fac-q').addEventListener('input', caracteristicaAcervoLista);
}
