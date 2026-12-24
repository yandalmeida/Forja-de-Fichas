function desenhaTalentoNovo() {
  const T = talentoNovo;
  abreJanela(
    `<h3>Novo talento homebrew</h3><div class="f2" style="margin:0 0 10px"><div><label for="hbt-n">Nome</label>` +
      `<input id="hbt-n" data-hbt="nome" value="${esc(T.nome)}" placeholder="Ex.: Mestre das Sombras"></div>
 <div>` +
      `<label for="hbt-c">Categoria</label><select id="hbt-c" data-hbt="cat">${Object.entries(CATEGORIA_DE_TALENTO)
        .filter(([k]) => !['sombria', 'marca', 'pacto'].includes(k))
        .map(([k, n]) => `<option value="${k}"${T.cat === k ? ' selected' : ''}>${n}</option>`)
        .join('')}</select>` +
      `</div>
 <div><label for="hbt-a">+1 em atributo</label><select id="hbt-a" data-hbt="a"><option value="">Nenhum</option>` +
      (`<option value="todos"${T.a === 'todos' ? ' selected' : ''}>À escolha (qualquer)</option>` +
        ATRIBUTOS.map(a => `<option value="${a}"${T.a === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
        `</select>`) +
      (`</div></div>
 <label for="hbt-r">Descrição</label><textarea id="hbt-r" data-hbt="r" style="min-height:80px" placeholder="O que o talento` +
        ` faz">${esc(T.r)}</textarea>
 <label style="margin-top:12px">Proficiência em perícias (${T.sk.length}/3)</label>`) +
      (`<div class="chips">` +
        TODAS_AS_PERICIAS.map(
          k =>
            `<button class="chip ${T.sk.includes(k) ? 'on' : ''}" data-a="hbtsk" data-v="${k}" ` +
            `${!T.sk.includes(k) && T.sk.length >= 3 ? 'disabled' : ''}>${NOME_DA_PERICIA[k]}</button>`
        ).join('') +
        `</div>
` +
        ` <label style="margin-top:12px">Bônus automáticos</label>`) +
      (`<div class="chips"><button class="chip ${T.ini ? 'on' : ''}" data-a="hbtset" data-k="ini" data-v="${T.ini ? '' : '1'}">+PB na iniciativa</button>
` +
        (` ` +
          [0, 1, 2]
            .map(
              v =>
                `<button class="chip ${+T.pvn === v ? 'on' : ''}" data-a="hbtset" data-k="pvn" data-v="${v}">${v ? '+' + v + ' PV por nível' : 'Sem PV extra'}</button>`
            )
            .join('') +
          `
`) +
        (` ` +
          [0, 1.5, 3]
            .map(
              v =>
                `<button class="chip ${+T.desl === v ? 'on' : ''}" data-a="hbtset" data-k="desl" data-v="${v}">` +
                (v ? '+' + String(v).replace('.', ',') + ' m' : 'Deslocamento normal') +
                `</button>`
            )
            .join('') +
          `
`) +
        (` ` +
          [0, 1]
            .map(v => `<button class="chip ${+T.ca === v ? 'on' : ''}" data-a="hbtset" data-k="ca" data-v="${v}">${v ? '+1 CA' : 'Sem CA extra'}</button>`)
            .join('') +
          `
`) +
        (` ` +
          [0, 5]
            .map(
              v =>
                `<button class="chip ${+T.pas === v ? 'on' : ''}" data-a="hbtset" data-k="pas" data-v="${v}">${v ? '+5 Percepção passiva' : 'Passiva normal'}</button>`
            )
            .join('') +
          `</div>
`) +
        ` <p class="mute" style="font-size:13px;margin:10px 0 0">Fica salvo na Oficina de Homebrew e pode ser usado em outras fichas.</p>
 <div` +
        ` class="row" style="justify-content:flex-end;margin-top:12px">`) +
      `<button class="btn" data-a="hbtvoltar">Voltar</button><button class="btn pri" data-a="hbtsalvar">Criar e escolher</button>` +
      `</div>`
  );
}
function dadosDeVidaAposDescanso(ficha) {
  if (ficha.sis !== '2014') return {};
  const gastos = { ...(ficha.hd || {}) };
  const nivelTotal = (ficha.classes || []).reduce((soma, x) => soma + (+x.n || 0), 0);
  let volta = Math.max(1, Math.floor(nivelTotal / 2));
  const porDado = (ficha.classes || []).map((x, i) => ({ i, dado: (CLASSES[x.c] || {}).d || 8 })).sort((a, b) => b.dado - a.dado);
  for (const { i } of porDado) {
    const devolvidos = Math.min(volta, +gastos[i] || 0);
    gastos[i] = (+gastos[i] || 0) - devolvidos;
    if (!gastos[i]) delete gastos[i];
    volta -= devolvidos;
  }
  return gastos;
}
