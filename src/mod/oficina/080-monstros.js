const TAMANHOS_DE_MONSTRO = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
function monstroEditorHTML(h, inp, tog) {
  const sl = (k, lab, L) =>
    `<div><label for="hb-${k}">${lab}</label><select id="hb-${k}" data-hb="${k}">` +
    L.map(v => `<option${String(h[k]) === v ? ' selected' : ''}>${v}</option>`).join('') +
    `</select>` +
    `</div>`;
  const pb = proficienciaDoDesafio(h.nd);
  let x =
    `<div class="row" style="gap:10px;align-items:center;margin-bottom:4px">` +
    (h.img ? `<img src="${imagemSegura(h.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : '') +
    `<label` +
    ` class="btn sm" style="cursor:pointer">${h.img ? 'Trocar imagem do token' : 'Imagem do token (opcional)'}<input type="file" id="hb-img"` +
    ` accept="image/*" hidden>` +
    `</label>${h.img ? '<button class="btn sm ghost" data-a="hbset" data-k="img" data-v="">Tirar imagem</button>' : ''}</div>` +
    (`<div class="mini">${sl('tam', 'Tamanho', TAMANHOS_DE_MONSTRO)}` +
      `${(() => {
        const out = h.tipoOutro || (h.tipoM && !MONSTRO_TIPOS.includes(h.tipoM));
        return (
          `<div><label for="hb-tipoS">Tipo</label><select id="hb-tipoS" data-hbtipo>` +
          MONSTRO_TIPOS.map(t => `<option${!out && h.tipoM === t ? ' selected' : ''}>${t}</option>`).join('') +
          `<option` +
          ` value="__outro"${out ? ' selected' : ''}>Outro…</option>` +
          (`</select>` +
            (out
              ? `<input data-hb="tipoM" value="${esc(h.tipoM || '')}" placeholder="Digite o tipo" aria-label="Tipo personalizado" style="margin-top:6px">`
              : '') +
            `</div>`)
        );
      })()}` +
      `${inp('ali', 'Alinhamento', { ph: 'Neutro e mau' })}${sl('nd', 'Nível de desafio', NIVEIS_DE_DESAFIO)}</div>
` +
      ` <p class="mute" style="font-size:13px;margin:-4px 0 0">ND ${esc(h.nd)}: bônus de proficiência +${pb} · ${(XP_POR_DESAFIO[h.nd] || 0).toLocaleString('pt-BR')} XP</p>
` +
      (` <div class="mini">${inp('ca', 'CA', { n: 1 })}${inp('caN', 'Origem da CA', { ph: 'armadura natural' })}` +
        `${inp('pvD', 'Dados de vida', { ph: '8d10+16' })}${inp('pv', 'PV fixo (opcional)', { n: 1, ph: String(pvDoMonstro({ ...h, pv: '' })) })}` +
        `${inp('desl', 'Deslocamento', { ph: '9 m, voo 18 m' })}${inp('ini', 'Iniciativa (opcional)', { ph: comSinal(modificadorDoMonstro(h, 'des')) })}</div>
`) +
      ` <label>Atributos</label>`) +
    (`<div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr))">` +
      ATRIBUTOS.map(
        a =>
          `<div><label for="hb-at-${a}" style="text-align:center">${SIGLA_DO_ATRIBUTO[a]} <span class="mute">${comSinal(modificadorDoMonstro(h, a))}</span>` +
          `</label><input id="hb-at-${a}" data-hbat="${a}" type="number" inputmode="numeric" value="${esc(h.at[a])}">` +
          `</div>`
      ).join('') +
      `</div>
` +
      ` <div>`) +
    (`<label>Salvaguardas proficientes</label><div class="chips">` +
      ATRIBUTOS.map(a =>
        tog('svP', a, NOME_DO_ATRIBUTO[a] + ' ' + comSinal(modificadorDoMonstro(h, a) + ((h.svP || []).includes(a) ? pb : 0)), (h.svP || []).includes(a))
      ).join('') +
      `</div>`) +
    `</div>
 <div><label>Perícias <span class="mute" style="font-weight:500">(toque 1× proficiente, 2× especialista, 3× tira)</span>` +
    (`</label><div class="chips">` +
      PERICIAS.map(([k, n]) => {
        const e = (h.skE || []).includes(k),
          p = (h.skP || []).includes(k);
        return `<button class="chip ${p || e ? 'on' : ''}" data-a="monsk" data-v="${k}">${e ? '◉ ' : p ? '● ' : ''}${n}${p || e ? ' ' + comSinal(periciaDoMonstro(h, k)) : ''}</button>`;
      }).join('') +
      `</div>`) +
    (`</div>
 <div class="mini">${inp('vul', 'Vulnerabilidades', { ph: 'fogo' })}` +
      `${inp('res', 'Resistências', { ph: 'frio; concussão não mágica' })}${inp('imu', 'Imunidades a dano', { ph: 'veneno' })}` +
      `${inp('imuC', 'Imunidades a condição', { ph: 'envenenado, amedrontado' })}${inp('sent', 'Sentidos', { ph: 'visão no escuro 18 m' })}` +
      `${inp('idi', 'Idiomas', { ph: 'Comum, Dracônico' })}</div>`);
  GRUPOS_DE_MONSTRO.forEach(([g, n, n1]) => {
    x +=
      `<label style="margin-top:6px">${n}` +
      (g === 'le'
        ? ` <span class="mute" style="font-weight:500">(usos por rodada)</span> <input data-hb="leN" type="number" min="0" max="9" value="${esc(h.leN)}"` +
          ` style="width:64px;display:inline-block;min-height:34px" aria-label="Ações lendárias por rodada">`
        : '') +
      `</label>` +
      (h[g] || [])
        .map((t, i) => {
          const ata = g !== 'tr';
          return (
            `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
            (`<input data-hbl="${g}.${i}.n" value="${esc(t.n)}" placeholder="Nome (ex.: ${g === 'tr' ? 'Faro Aguçado' : g === 're' ? 'Aparar' : 'Mordida'})"` +
              ` aria-label="Nome">`) +
            (`<button class="x" data-a="hbrm" data-k="${g}" data-v="${i}" aria-label="Remover">×</button></div>
  ` +
              (ata
                ? `<div class="mini"><div><label>Ataque</label><select data-hbl="${g}.${i}.atk">` +
                  [
                    ['', 'Sem rolagem de ataque'],
                    ['auto', 'Automático (mod + prof.)'],
                    ['fixo', 'Bônus fixo']
                  ]
                    .map(
                      ([k, nn]) =>
                        `<option value="${k}"${(k === 'fixo' ? t.atk !== '' && t.atk !== 'auto' && t.atk != null : String(t.atk ?? '') === k) ? ' selected' : ''}>${nn}</option>`
                    )
                    .join('') +
                  `</select>` +
                  (`</div>` +
                    (t.atk !== '' && t.atk !== 'auto' && t.atk != null
                      ? `<div><label>Bônus</label><input type="number" data-hbl="${g}.${i}.atk" value="${esc(t.atk === 'fixo' ? '' : t.atk)}"></div>`
                      : '') +
                    `<div>`) +
                  (`<label>Atributo</label><select data-hbl="${g}.${i}.a">` +
                    ATRIBUTOS.map(a => `<option value="${a}"${(t.a || 'for') === a ? ' selected' : ''}>${SIGLA_DO_ATRIBUTO[a]}</option>`).join('') +
                    `</select>`) +
                  `</div><div><label>Alcance</label><input data-hbl="${g}.${i}.al" value="${esc(t.al || '')}" placeholder="1,5 m ou 24/96 m">` +
                  `</div><div><label>Dano</label><input data-hbl="${g}.${i}.dano" value="${esc(t.dano || '')}" placeholder="2d6+mod">` +
                  `</div><div><label>Tipo de dano</label><input data-hbl="${g}.${i}.td" value="${esc(t.td || '')}" placeholder="cortante">` +
                  `</div><div><label>CD de salvaguarda</label><input data-hbl="${g}.${i}.cd" value="${esc(t.cd || '')}" placeholder="13">` +
                  (`</div><div><label>Salvaguarda de</label><select data-hbl="${g}.${i}.sv"><option value="">—</option>` +
                    ATRIBUTOS.map(a => `<option value="${a}"${t.sv === a ? ' selected' : ''}>${SIGLA_DO_ATRIBUTO[a]}</option>`).join('') +
                    `</select>`) +
                  `</div></div>`
                : '') +
              `
` +
              `  <textarea data-hbl="${g}.${i}.t" style="min-height:56px" placeholder="O que faz" aria-label="Descrição">${esc(t.t || '')}</textarea>`) +
            `</div>`
          );
        })
        .join('') +
      `<button class="btn sm" data-a="hbadd" data-k="${g}">+ ${n1}</button>`;
  });
  x +=
    `<p class="mute" style="font-size:13px;margin:0">No dano, <b>mod</b> vira o modificador do atributo escolhido (ex.: 2d6+mod). O ataque` +
    ` automático soma esse modificador e o bônus de proficiência do ND.</p>` +
    `<div><label for="hb-r">Notas e história</label><textarea id="hb-r" data-hb="r">${esc(h.r || '')}</textarea>` +
    `</div>`;
  return x;
}
