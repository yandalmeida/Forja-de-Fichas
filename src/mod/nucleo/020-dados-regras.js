const municaoNome = w => {
  const b = armaBase(w) || '';
  return /arco/i.test(b)
    ? ['Flechas', 20]
    : /besta/i.test(b)
      ? ['Virotes', 20]
      : b === 'Funda'
        ? ['Balas de funda', 20]
        : b === 'Zarabatana'
          ? ['Agulhas', 50]
          : FOGO.includes(b)
            ? ['Balas', 10]
            : ['Munição', 20];
};
const municaoPareceItem = x => /flecha|virote|bala|muni[çc]|agulha|cartucho|proj[ée]til|dardo|seta/i.test(x.n || '') && !/escudo|luvas/i.test(x.n || '');
/* transforma "Flechas (20)" ×2 em 40 flechas e dá um id ao item */
function municaoPrepara(x) {
  if (!x.mid) x.mid = uid();
  const m = String(x.n).match(/^(.*?)\s*\((\d+)\)\s*$/);
  if (m && !x.unp) {
    const n = +m[2];
    x.n = m[1];
    x.unp = n;
    x.q = (+x.q || 1) * n;
    x.kg = Math.round(((+x.kg || 0) / n) * 10000) / 10000;
  }
  return x;
}
/* aviso quando acabou; true = pode atirar */
function municaoJanelaHTML(ficha, i) {
  const arma = ficha.armas[i],
    cur_ = itemDeMunicao(ficha, arma),
    [nome, quantidade] = municaoNome(arma),
    I = (ficha.itens || []).map((x, k) => [x, k]),
    A_ = I.filter(([x]) => municaoPareceItem(x)),
    B_ = I.filter(([x]) => !municaoPareceItem(x)),
    op = ([x, k]) => `<option value="i${k}"${cur_ === x ? ' selected' : ''}>${esc(x.n)} (×${+x.q || 1})</option>`,
    sel = cur_ ? '' : A_.length ? '' : 'novo';
  return (
    `<h3>🎯 Munição de ${esc(arma.nome)}</h3><p class="mute" style="margin:0 0 8px">Cada ataque com a arma gasta 1 do inventário.</p>` +
    (`<div><label for="mu-s">De onde sai</label><select id="mu-s" data-mus><option value="novo"${sel === 'novo' ? ' selected' : ''}>➕ Criar` +
      (` munição nova</option>` +
        (A_.length
          ? `<optgroup label="Munição no inventário">${A_.map((o, j) => (!cur_ && !j ? op(o).replace('">', '" selected>') : op(o))).join('')}</optgroup>`
          : '') +
        (B_.length ? `<optgroup label="Outros itens">${B_.map(op).join('')}</optgroup>` : '') +
        `<option`) +
      ` value="nao"${arma.mun === '' ? ' selected' : ''}>Não contar munição desta arma</option>`) +
    `</select></div>
 <div class="mini" id="mu-nv" style="margin-top:8px"${sel === 'novo' ? '' : ' hidden'}>` +
    `<div style="grid-column:span 2"><label for="mu-n">Nome</label><input id="mu-n" maxlength="60" value="${esc(nome)}">` +
    `</div><div><label for="mu-q">Quantidade</label><input id="mu-q" type="number" min="0" max="9999" inputmode="numeric" value="${quantidade}">` +
    (`</div></div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Pacotes como “Flechas (20)” viram 20 unidades. Munição com +1, +2` +
      ` ou +3 no nome soma no ataque e no dano.</p>
 <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="munok" data-v="${i}">Salvar</button>` +
    `</div>`
  );
}

/* o que vem junto com o modelo */
