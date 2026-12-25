const caracteristicaBases = f => {
  const g = { ...f, fe: {}, rsx: {}, feats: [] };
  return recursosDaFicha(g, calcula(g)).filter(r => !r.ipw);
};
/* editor de uma característica de classe, subclasse ou espécie */
function textoDeEditar(chave, orig, nome) {
  const ficha = fichaAberta(),
    edicao = edicaoDaCaracteristica(ficha, chave),
    cur = (ficha.txt || {})[chave],
    bases = caracteristicaBases(ficha),
    lig = edicao.u
      ? 'novo'
      : edicao.rid !== undefined
        ? edicao.rid
          ? 'r:' + edicao.rid
          : 'nao'
        : (bases.find(r => tiraAcentos(r.n) === tiraAcentos(nome)) || {}).id
          ? 'r:' + bases.find(r => tiraAcentos(r.n) === tiraAcentos(nome)).id
          : 'nao';
  caracteristicaEditada = { tipo: 'txt', k: chave, orig, nome, B: bases };
  abreJanela(
    `<h3>Editar característica</h3>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">As mudanças valem só para esta ficha.</p>\n ` +
      `<label for="ed-n">Nome</label><input id="ed-n" maxlength="80" value="${esc(edicao.n || nome)}">\n ` +
      `<label for="ed-t" style="margin-top:8px">Texto</label>` +
      `<textarea id="ed-t" style="min-height:150px;white-space:pre-wrap">${esc(cur != null ? cur : orig)}</textarea>\n ` +
      `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><label for="ed-us">Usos</label>` +
      `<select id="ed-us"><option value="nao"${lig === 'nao' ? ' selected' : ''}>Sem contador</option>` +
      `<option value="novo"${lig === 'novo' ? ' selected' : ''}>Criar contador para ela</option>` +
      (bases.length
        ? `<optgroup label="Usar um recurso que já existe">` +
          bases
            .map(
              r =>
                `<option value="r:${esc(r.id)}"${lig === 'r:' + r.id ? ' selected' : ''}` +
                `>${esc(((ficha.rsx || {})[r.id] || {}).n || r.n)}${r.max ? ' (' + r.max + ')' : ''}</option>`
            )
            .join('') +
          `</optgroup>`
        : '') +
      `</select><div id="ed-uf" style="margin-top:8px">${editorUsoHTML(ficha, lig, edicao, bases)}</div></div>\n ` +
      `<p class="mute" id="ed-st"` +
      ` style="font-size:13px;margin:8px 0 0">O contador aparece em Recursos, na aba Combate.</p>\n ` +
      `<div class="row" style="justify-content:space-between;margin-top:12px;gap:8px;flex-wrap:wrap">` +
      `<span class="row" style="gap:8px">` +
      (cur != null || (ficha.fe && ficha.fe[chave]) ? '<button class="btn ghost" data-a="edrestaura">Restaurar original</button>' : '') +
      `<button class="btn ghost" data-a="edesconde" style="color:var(--acc)">Remover</button></span><div class="row">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="edsalva">Salvar</button></div></div>`
  );
}
/* editor de um recurso da aba Combate */
function recursoJanela(id) {
  const ficha = fichaAberta(),
    c = calcula(ficha),
    r = recursosDaFicha(ficha, c).find(x => x.id === id);
  if (!r) return;
  const e = (ficha.rsx || {})[id] || {},
    o = r._o || r;
  caracteristicaEditada = { tipo: 'res', id, prop: !!r.prop, o };
  const own = r.prop ? Object.values(ficha.fe || {}).find(x => x && x.u && x.u.id === id) || (ficha.feats || []).find(x => x && x.u && x.u.id === id) : null;
  abreJanela(
    `<h3>Editar recurso</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Vale só para esta ficha.</p>` +
      `<label for="ed-n">Nome</label><input id="ed-n" maxlength="80" value="${esc(r.n)}"><div style="margin-top:8px">` +
      (own ? formularioDeUsos(ficha, own.u) : formularioDeUsos(ficha, usoDeRecurso(ficha, o), o.max)) +
      `</div><div class="row" style="justify-content:space-between;margin-top:12px">` +
      (!r.prop
        ? `<span class="row" style="gap:8px">` +
          (Object.keys(e).length ? '<button class="btn ghost" data-a="resrest">Restaurar original</button>' : '') +
          `<button class="btn ghost" data-a="resrem" style="color:var(--acc)">Remover</button></span>`
        : '<span></span>') +
      `<div class="row"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="ressalva">Salvar</button></div></div>`
  );
}
