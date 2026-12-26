const TAMANHOS_DE_MONSTRO = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
/* os tipos do livro, ou "Outro" com o nome escrito à mão */
function tipoDoMonstroHTML(h) {
  const out = h.tipoOutro || (h.tipoM && !MONSTRO_TIPOS.includes(h.tipoM));
  return (
    `<div><label for="hb-tipoS">Tipo</label><select id="hb-tipoS" data-hbtipo>` +
    MONSTRO_TIPOS.map(t => `<option${!out && h.tipoM === t ? ' selected' : ''}>${t}</option>`).join('') +
    `<option value="__outro"${out ? ' selected' : ''}>Outro…</option></select>` +
    (out ? `<input data-hb="tipoM" value="${esc(h.tipoM || '')}" placeholder="Digite o tipo" aria-label="Tipo personalizado" style="margin-top:6px">` : '') +
    `</div>`
  );
}
function monstroEditorHTML(monstro, inp, tog) {
  preparaMonstroParaEditar(monstro); // mod/oficina/081
  if (!window.mesaCarregada) carregaMesa().then(atualizaLeituras); // os leitores do combate moram na mesa
  const sl = (k, lab, L) =>
    `<div><label for="hb-${k}">${lab}</label><select id="hb-${k}" data-hb="${k}">` +
    L.map(v => `<option${String(monstro[k]) === v ? ' selected' : ''}>${v}</option>`).join('') +
    `</select></div>`;
  const pb = proficienciaDoDesafio(monstro.nd);
  let html =
    `<div class="row" style="gap:10px;align-items:center;margin-bottom:4px">` +
    (monstro.img ? `<img src="${imagemSegura(monstro.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : '') +
    `<label class="btn sm" style="cursor:pointer">` +
    (monstro.img ? 'Trocar imagem do token' : 'Imagem do token (opcional)') +
    `<input type="file" id="hb-img" accept="image/*" hidden></label>` +
    (monstro.img ? '<button class="btn sm ghost" data-a="hbset" data-k="img" data-v="">Tirar imagem</button>' : '') +
    `</div>` +
    `<div class="mini">${sl('tam', 'Tamanho', TAMANHOS_DE_MONSTRO)}${tipoDoMonstroHTML(monstro)}${inp('ali', 'Alinhamento', { ph: 'Neutro e mau' })}${sl('nd', 'Nível de desafio', NIVEIS_DE_DESAFIO)}` +
    `</div>\n ` +
    `<p class="mute" style="font-size:13px;margin:-4px 0 0">ND ${esc(monstro.nd)}: bônus de proficiência +${pb} ·` +
    ` ${(XP_POR_DESAFIO[monstro.nd] || 0).toLocaleString('pt-BR')} XP</p>\n ` +
    `<div class="mini">${inp('ca', 'CA', { n: 1 })}${inp('caN', 'Origem da CA', { ph: 'armadura natural' })}${inp('pvD', 'Dados de vida', { ph: '8d10+16' })}` +
    inp('pv', 'PV fixo (opcional)', { n: 1, ph: String(pvDoMonstro({ ...monstro, pv: '' })) }) +
    `${inp('desl', 'Deslocamento', { ph: '9 m, voo 18 m' })}` +
    inp('ini', 'Iniciativa (opcional)', { ph: comSinal(modificadorDoMonstro(monstro, 'des')) }) +
    `</div>\n <label>Atributos</label><div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr))">` +
    ATRIBUTOS.map(
      a =>
        `<div><label for="hb-at-${a}" style="text-align:center">${SIGLA_DO_ATRIBUTO[a]} ` +
        `<span class="mute">${comSinal(modificadorDoMonstro(monstro, a))}</span></label>` +
        `<input id="hb-at-${a}" data-hbat="${a}" type="number" inputmode="numeric" value="${esc(monstro.at[a])}"></div>`
    ).join('') +
    `</div>\n <div><label>Salvaguardas proficientes</label><div class="chips">` +
    ATRIBUTOS.map(a =>
      tog(
        'svP',
        a,
        NOME_DO_ATRIBUTO[a] + ' ' + comSinal(modificadorDoMonstro(monstro, a) + ((monstro.svP || []).includes(a) ? pb : 0)),
        (monstro.svP || []).includes(a)
      )
    ).join('') +
    `</div></div>\n ` +
    `<div><label>Perícias ` +
    `<span class="mute" style="font-weight:500">(toque 1× proficiente, 2× especialista, 3× tira)</span></label>` +
    `<div class="chips">` +
    PERICIAS.map(([k, n]) => {
      const e = (monstro.skE || []).includes(k),
        p = (monstro.skP || []).includes(k);
      return (
        `<button class="chip ${p || e ? 'on' : ''}" data-a="monsk"` +
        ` data-v="${k}">${e ? '◉ ' : p ? '● ' : ''}${n}${p || e ? ' ' + comSinal(periciaDoMonstro(monstro, k)) : ''}</button>`
      );
    }).join('') +
    `</div></div>\n <div class="mini">${inp('vul', 'Vulnerabilidades', { ph: 'fogo' })}` +
    inp('res', 'Resistências', { ph: 'frio; concussão não mágica' }) +
    `${inp('imu', 'Imunidades a dano', { ph: 'veneno' })}` +
    inp('imuC', 'Imunidades a condição', { ph: 'envenenado, amedrontado' }) +
    `${inp('sent', 'Sentidos', { ph: 'visão no escuro 18 m' })}${inp('idi', 'Idiomas', { ph: 'Comum, Dracônico' })}</div>`;
  GRUPOS_DE_MONSTRO.forEach(([grupo, n, nomeDeUm]) => {
    html +=
      `<label style="margin-top:6px">${n}` +
      (grupo === 'le'
        ? ` <span class="mute" style="font-weight:500">(usos por rodada)</span> ` +
          `<input data-hb="leN" type="number" min="0" max="9" value="${esc(monstro.leN)}"` +
          ` style="width:64px;display:inline-block;min-height:34px" aria-label="Ações lendárias por rodada">`
        : '') +
      `</label>` +
      (monstro[grupo] || [])
        .map((acao, i) => (acao.conj ? '' : acaoEditorHTML(grupo, acao, i, monstro))) // mod/oficina/082
        .join('') +
      `<button class="btn sm" data-a="hbadd" data-k="${grupo}">+ ${nomeDeUm}</button>`;
  });
  html +=
    magiasDoMonstroHTML(monstro) +
    chefeEditorHTML(monstro) + // mod/oficina/085
    `<p class="mute" style="font-size:13px;margin:0">No dano, ` +
    `<b>mod</b> vira o modificador do atributo escolhido (ex.: 2d6+mod). O ataque automático soma esse modificador e o` +
    ` bônus de proficiência do ND.</p><div><label for="hb-r">Notas e história</label>` +
    `<textarea id="hb-r" data-hb="r">${esc(monstro.r || '')}</textarea></div>${listaDeMagiasHTML()}${window.mesaCarregada ? listaDeCriaturasHTML() : '<datalist id="tab-criaturas"></datalist>'}`;
  return html;
}
