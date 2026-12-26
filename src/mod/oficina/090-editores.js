function armaNaturalHTML(criacao) {
  return (criacao.nat || [])
    .map(
      (ataque, i) =>
        `<div class="card" style="padding:10px">` +
        `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
        `<input data-hbl="nat.${i}.n" value="${esc(ataque.n)}" placeholder="Ex.: Garras" aria-label="Nome do ataque">` +
        `<button class="x" data-a="hbrm" data-k="nat" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
        `<div><label>Dano</label><input data-hbl="nat.${i}.dado" value="${esc(ataque.dado)}" placeholder="1d6"></div>` +
        `<div><label>Tipo</label><select data-hbl="nat.${i}.tipo">` +
        TIPOS_DE_DANO.map(d => `<option${ataque.tipo === d ? ' selected' : ''}>${d}</option>`).join('') +
        `</select></div><div><label>Atributo</label><select data-hbl="nat.${i}.attr">` +
        [
          ['auto', 'Força'],
          ['des', 'Destreza'],
          ['f', 'Maior entre FOR e DES']
        ]
          .map(([k, n]) => `<option value="${k}"${ataque.attr === k ? ' selected' : ''}>${n}</option>`)
          .join('') +
        `</select></div></div></div>`
    )
    .join('');
}
/* nomes do catálogo, para completar enquanto digita */
const listaDeMagiasHTML = () => `<datalist id="hb-maglist">${MAGIAS_DND.lista.map(x => `<option value="${esc(x.n)}">`).join('')}</datalist>`;
function magiaDaEspecieHTML(magia, i) {
  return (
    `<div class="card" style="padding:10px">` +
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
    `<input data-hbl="emag.${i}.n" list="hb-maglist" value="${esc(magia.n)}"` +
    ` placeholder="Nome da magia (do catálogo ou homebrew)" aria-label="Magia">` +
    `<button class="x" data-a="hbrm" data-k="emag" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
    `<div><label>A partir do nível</label>` +
    `<input type="number" min="1" max="20" data-hbl="emag.${i}.nv" value="${esc(magia.nv)}"></div><div><label>Uso</label>` +
    `<select data-hbl="emag.${i}.u">` +
    [
      ['vontade', 'À vontade / normal'],
      ['longo', '1× por descanso longo'],
      ['curto', '1× por descanso curto']
    ]
      .map(([k, n]) => `<option value="${k}"${magia.u === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div><label>Atributo</label><select data-hbl="emag.${i}.ab"><option value="">Da classe</option>` +
    ['int', 'sab', 'car'].map(a => `<option value="${a}"${magia.ab === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div></div></div>`
  );
}
function tracosDaEspecieHTML(criacao) {
  return (
    ` <label>Traços</label>` +
    (criacao.etr || [])
      .map(
        (t, i) =>
          `<div class="card" style="padding:10px;display:grid;gap:8px">` +
          `<div class="cr" style="grid-template-columns:70px minmax(0,1fr) 32px;margin:0">` +
          `<input type="number" min="1" max="20" inputmode="numeric" data-hbl="etr.${i}.nv" value="${esc(t.nv)}"` +
          ` aria-label="Nível mínimo" placeholder="nv">` +
          `<input data-hbl="etr.${i}.n" value="${esc(t.n)}" placeholder="Nome do traço" aria-label="Nome">` +
          `<button class="x" data-a="hbrm" data-k="etr" data-v="${i}" aria-label="Remover">×</button></div>` +
          `<textarea data-hbl="etr.${i}.t" style="min-height:60px" placeholder="O que ele faz"` +
          ` aria-label="Descrição">${esc(t.t)}</textarea></div>`
      )
      .join('') +
    `\n`
  );
}
function periciasDaEspecieHTML(criacao, tog) {
  return (
    `</div>\n <label>Proficiência em perícias</label><div class="chips">` +
    PERICIAS.map(([k, n]) => tog('sk', k, n, (criacao.sk || []).includes(k))).join('') +
    `</div>\n ` +
    (criacao.sis !== '2024'
      ? `<label>Aumento de atributos ` +
        `<span class="mute" style="font-weight:500">(5e 2014; no 2024 vem do antecedente)</span></label><div class="mini">` +
        ATRIBUTOS.map(
          a =>
            `<div><label for="hb-asi-${a}">${SIGLA_DO_ATRIBUTO[a]}</label>` +
            `<input id="hb-asi-${a}" type="number" inputmode="numeric" min="-2" max="3" data-hbasi="${a}"` +
            ` value="${+(criacao.asi || {})[a] || 0}"></div>`
        ).join('') +
        `</div>`
      : '') +
    `\n`
  );
}
function regrasDaEspecieHTML(criacao, num) {
  return (
    (ehCriacaoSw(criacao)
      ? ''
      : `<div><label>Regras</label><div class="seg">` +
        [
          ['ambos', '2024 e 2014'],
          ['2024', 'Só 2024'],
          ['2014', 'Só 2014']
        ]
          .map(([k, n]) => `<button data-a="hbset" data-k="sis" data-v="${k}" class="${criacao.sis === k ? 'on' : ''}">${n}</button>`)
          .join('') +
        `</div></div>`) +
    `\n <div class="mini"><div><label for="hb-tam">Tamanho</label><select id="hb-tam" data-hb="tam">` +
    TAMS.map(t => `<option${criacao.tam === t ? ' selected' : ''}>${t}</option>`).join('') +
    `</select></div>${num('m', 'Deslocamento (m)')}${num('pv', 'PV extra por nível', '0')}${num('caBase', 'CA natural (base + DES)', '0 = não tem')}` +
    `</div>\n <label>Outros deslocamentos <span class="mute" style="font-weight:500">(em metros; 0 = não tem)</span>`
  );
}
function resistenciaEditadaHTML(recurso, i) {
  return (
    `<div class="card" style="padding:10px;display:grid;gap:8px">` +
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
    `<input data-hbl="rs.${i}.n" value="${esc(recurso.n)}" placeholder="Nome (ex.: Sopro Gélido)" aria-label="Nome do recurso">` +
    `<button class="x" data-a="hbrm" data-k="rs" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
    `<div><label>Usos</label><input data-hbl="rs.${i}.max" value="${esc(recurso.max)}" placeholder="1, pb, mod:con"></div>` +
    `<div><label>Recupera</label><select data-hbl="rs.${i}.rest">` +
    [
      ['curto', 'Descanso curto'],
      ['curto1', '1 no curto, todos no longo'],
      ['longo', 'Descanso longo']
    ]
      .map(([k, n]) => `<option value="${k}"${recurso.rest === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div><label>Dado (opcional)</label>` +
    `<input data-hbl="rs.${i}.roll" value="${esc(recurso.roll)}" placeholder="2d6"></div><div><label>A partir do nível</label>` +
    `<input type="number" min="1" max="20" data-hbl="rs.${i}.nv" value="${esc(recurso.nv)}"></div></div></div>`
  );
}
function especieEditHTML(criacao, inp, tog) {
  const num = (k, lab, ph) =>
    `<div><label for="hb-${k}">${lab}</label>` +
    `<input id="hb-${k}" data-hb="${k}" type="number" inputmode="decimal" step="0.5" min="0"` +
    ` value="${esc(criacao[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}></div>`;
  const rs = (criacao.rs || []).map((r, i) => resistenciaEditadaHTML(r, i)).join('');
  return (
    `${regrasDaEspecieHTML(criacao, num)}</label><div class="mini">` +
    TIPOS_DE_DESLOCAMENTO.map(([k, n]) => num(k, n, '0')).join('') +
    `</div>\n <div class="chips" style="margin:6px 0">${tog('paira', null, '🪶 Pode pairar no ar', criacao.paira)}</div>\n ` +
    `<label>Sentidos</label>` +
    `<div class="mini">${num('dv', 'Visão no escuro (m)', '0')}${num('vcega', 'Percepção às cegas (m)', '0')}</div>\n ` +
    `<div class="mini">` +
    inp('idi', 'Idiomas (separe por vírgula)', { ph: 'Comum, Élfico' }) +
    `${num('idiX', 'Idiomas extras à escolha', '0')}</div>\n <label>Resistências a dano</label><div class="chips">` +
    TIPOS_DE_DANO.map(t => tog('res', t, t, (criacao.res || []).includes(t))).join('') +
    `</div>\n <label>Imunidades a dano</label><div class="chips">` +
    TIPOS_DE_DANO.map(t => tog('imu', t, t, (criacao.imu || []).includes(t))).join('') +
    `</div>\n ` +
    `<div><label for="hb-van">Vantagens fixas <span class="mute" style="font-weight:500">(uma por linha)</span></label>` +
    `<textarea id="hb-van" data-hb="van" style="min-height:60px"` +
    ` placeholder="salvaguardas contra amedrontado">${esc(criacao.van || '')}</textarea>` +
    (periciasDaEspecieHTML(criacao, tog) + tracosDaEspecieHTML(criacao)) +
    ` <button class="btn sm" data-a="hbadd" data-k="etr">+ Traço</button>\n <label>` +
    (ehCriacaoSw(criacao) ? 'Poderes da espécie' : 'Magias da espécie') +
    `</label>` +
    (criacao.emag || []).map((t, i) => magiaDaEspecieHTML(t, i)).join('') +
    `\n ${listaDeMagiasHTML()}\n <button class="btn sm" data-a="hbadd" data-k="emag">+ Magia</button>\n ` +
    `<label>Recursos com usos ` +
    `<span class="mute" style="font-weight:500">(aparecem em Combate → Recursos)</span></label>${rs}` +
    `<button class="btn sm" data-a="hbadd" data-k="rs">+ Recurso</button>\n ` +
    `<label>Ataques naturais ` +
    `<span class="mute" style="font-weight:500">(garras, mordida, chifres…)</span></label>${armaNaturalHTML(criacao)}\n ` +
    `<button class="btn sm" data-a="hbadd" data-k="nat">+ Ataque natural</button>\n ` +
    `<div><label for="hb-r">Descrição (aparência, cultura, lore)</label>` +
    `<textarea id="hb-r" data-hb="r" style="min-height:80px">${esc(criacao.r || '')}</textarea></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:0">Depois de salvar, a raça aparece na escolha de espécie da ficha e do` +
    ` assistente de criação. Os traços, sentidos, resistências e recursos entram sozinhos na ficha.</p>`
  );
}
function aumentoDoTalentoHTML(h, ori) {
  return h.sis !== '2014'
    ? `<div><label>Atributos que ele aumenta no 2024 (${h.a.length}/3)</label><div class="chips">` +
        ATRIBUTOS.map(
          a =>
            `<button class="chip ${h.a.includes(a) ? 'on' : ''}" data-a="hbtog" data-k="a"` +
            ` data-v="${a}" ${!h.a.includes(a) && h.a.length >= 3 ? 'disabled' : ''}>${NOME_DO_ATRIBUTO[a]}</button>`
        ).join('') +
        `</div></div>\n  <div><label for="hb-tal">Talento de origem (2024)</label><select id="hb-tal" data-hb="tal">` +
        `<option value="">— nenhum (o jogador escolhe) —</option>` +
        ori.map(([k, t]) => `<option value="${k}"${h.tal === k ? ' selected' : ''}>${esc(t.n + (t.pk === 'hb' ? ' · Homebrew' : ''))}</option>`).join('') +
        `</select></div>`
    : '';
}
function efeitoDaMagiaHTML(magia) {
  return (
    `<div><label for="hb-kind">Efeito</label><select id="hb-kind" data-hb="kind">` +
    [
      ['', 'Nenhum (só utilidade)'],
      ['ATQ', 'Ataque mágico'],
      ['FOR', 'Salvaguarda de FOR'],
      ['DES', 'Salvaguarda de DES'],
      ['CON', 'Salvaguarda de CON'],
      ['INT', 'Salvaguarda de INT'],
      ['SAB', 'Salvaguarda de SAB'],
      ['CAR', 'Salvaguarda de CAR'],
      ['AUTO', 'Dano automático'],
      ['CURA', 'Cura'],
      ['TEMP', 'PV temporários']
    ]
      .map(([k, n]) => `<option value="${k}"${magia.kind === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select>`
  );
}
function circuloDaMagiaHTML(sw, magia, inp, tog) {
  return (
    `<div class="mini"><div><label for="hb-nv">Círculo</label><select id="hb-nv" data-hb="nv">` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(n => `<option value="${n}"${+magia.nv === n ? ' selected' : ''}>${n ? n + 'º' : sw ? 'À vontade' : 'Truque'}</option>`)
      .join('') +
    `</select></div>` +
    (sw ? swEscolaHTML(magia) : inp('esc', 'Escola', { ph: 'Evocação' })) +
    alcanceDaMagiaHTML(magia) + // mod/oficina/095
    `</div>\n  <div><label>Classes que têm ${sw ? 'o poder' : 'a magia'}</label><div class="chips">` +
    Object.entries(sw ? swClasses() : classesDnd())
      .filter(([, v]) => v.cast || v.listaMag)
      .map(([k, v]) => tog('cl', k, v.n, magia.cl.includes(k)))
      .join('') +
    `</div><p class="mute" style="font-size:13px;margin:4px 0 0">Sem nenhuma marcada, aparece para todas.</p></div>\n  ` +
    `<div class="chips">${tog('conc', null, 'Concentração', magia.conc)}${sw ? '' : tog('rit', null, 'Ritual', magia.rit)}` +
    `</div>\n  <div class="mini">`
  );
}
function recursoDaSubclasseHTML(recurso, i) {
  return (
    `<div class="card" style="padding:10px;display:grid;gap:8px">` +
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
    `<input data-hbl="rs.${i}.n" value="${esc(recurso.n)}" placeholder="Nome (ex.: Golpe Alfa)" aria-label="Nome do recurso">` +
    `<button class="x" data-a="hbrm" data-k="rs" data-v="${i}" aria-label="Remover">×</button></div>\n   <div class="mini">` +
    `<div><label>Usos</label><input data-hbl="rs.${i}.max" value="${esc(recurso.max)}" placeholder="2, pb, lvl, mod:car"></div>` +
    `<div><label>Recupera</label><select data-hbl="rs.${i}.rest">` +
    [
      ['curto', 'Descanso curto'],
      ['curto1', '1 no curto, todos no longo'],
      ['longo', 'Descanso longo']
    ]
      .map(([k, n]) => `<option value="${k}"${recurso.rest === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div><label>Dado (opcional)</label>` +
    `<input data-hbl="rs.${i}.roll" value="${esc(recurso.roll)}" placeholder="1d8"></div><div><label>A partir do nível</label>` +
    `<input type="number" min="1" max="20" data-hbl="rs.${i}.nv" value="${esc(recurso.nv)}"></div></div></div>`
  );
}
function classeDaSubclasseHTML(sw, h) {
  return (
    `<div><label for="hb-classe">Classe</label>` +
    `<select id="hb-classe" data-hb="classe">${opcoesHTML(sw ? swClasses() : classesDnd(), h.classe)}</select></div>\n  ` +
    `<label>Características</label>` +
    h.feats
      .map(
        (caracteristica, i) =>
          `<div class="card" style="padding:10px;display:grid;gap:8px">` +
          `<div class="cr" style="grid-template-columns:70px minmax(0,1fr) 32px;margin:0">` +
          `<input type="number" min="1" max="20" inputmode="numeric" data-hbl="feats.${i}.nv" value="${esc(caracteristica.nv)}"` +
          ` aria-label="Nível">` +
          `<input data-hbl="feats.${i}.n" value="${esc(caracteristica.n)}" placeholder="Nome da característica"` +
          ` aria-label="Nome"><button class="x" data-a="hbrm" data-k="feats" data-v="${i}" aria-label="Remover">×</button></div>` +
          `<textarea data-hbl="feats.${i}.t" style="min-height:60px" placeholder="O que ela faz"` +
          ` aria-label="Descrição">${esc(caracteristica.t)}</textarea></div>`
      )
      .join('') +
    `\n  <button class="btn sm" data-a="hbadd" data-k="feats">+ Característica</button>\n  ` +
    `<label>Recursos com usos <span class="mute" style="font-weight:500">(aparecem na aba Combate)</span>`
  );
}
function tokenEditorHTML(h, inp) {
  return (
    `${inp('pasta', 'Pasta (para organizar)', { ph: 'Geral' })}<div class="row" style="gap:10px;align-items:center">` +
    (h.img ? `<img src="${imagemSegura(h.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : '') +
    `<label class="btn sm" style="cursor:pointer">${h.img ? 'Trocar imagem' : 'Imagem'}` +
    `<input type="file" id="hb-img" accept="image/*" hidden></label>` +
    (h.img2 ? `<img src="${imagemSegura(h.img2)}" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover" title="2ª forma">` : '') +
    `</div>\n  <div class="mini"><div class="tamg"><label for="hb-tam">Tamanho</label>` +
    seletorDeTamanho('id="hb-tam" data-hb="tam"', +h.tam || 1, null, 'hb') +
    `${caixaDeTamanho(+h.tam || 1, 'hb')}</div>${inp('pv', 'PV', { n: 1 })}${inp('ca', 'CA', { n: 1 })}</div>\n  ` +
    `<p class="mute" style="font-size:13px;margin:0">Aparece no + Token do mapa em todas as sessões. Para salvar um token` +
    ` direto do mapa, use ⭐ Biblioteca no card dele.</p>`
  );
}
function tabelaEditorHTML(h) {
  return (
    `<div><label for="hb-linhas">Resultados ` +
    `<span class="mute" style="font-weight:500">(um por linha; "3x Goblins" deixa um resultado 3 vezes mais provável)` +
    `</span></label>` +
    `<textarea id="hb-linhas" data-hb="linhas" style="min-height:200px"` +
    ` placeholder="Um mercador perdido&#10;3x Lobos famintos&#10;Uma tempestade repentina">${esc(h.linhas || '')}` +
    `</textarea></div><p class="mute" style="font-size:13px;margin:0">Role pelo botão 📜 Tabelas no mapa da sessão.</p>`
  );
}
function magiaEditorHTML(sw, h, inp, tog) {
  preparaMagiaParaEditar(h); // mod/oficina/095
  return (
    circuloDaMagiaHTML(sw, h, inp, tog) +
    efeitoDaMagiaHTML(h) +
    `</div>${inp('dado', 'Dados', { ph: '3d8 ou 2d4+mod' })}<div><label for="hb-tipo2">Tipo de dano</label><select id="hb-tipo2" data-hb="tipo2">${opcoesDeTipoDeDano(h.tipo2, 'Nenhum')}</select></div>${inp('up', 'Por círculo acima', { ph: '1d8' })}` +
    `</div>\n  <div><label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(h.r)}</textarea></div>` +
    `<p id="leitura-mag" class="mute" style="font-size:13px;margin:0" aria-live="polite">${leituraDaMagiaHTML(h)}</p>` +
    (() => {
      h.ef = h.ef || {};
      efeitoEditado = h.ef;
      return efeitoEditorHTML(h.ef);
    })()
  );
}
function talentoEditorHTML(h, inp, tog) {
  return (
    `<div><label for="hb-cat">Categoria</label><select id="hb-cat" data-hb="cat">` +
    Object.entries(CATEGORIA_DE_TALENTO)
      .map(([k, n]) => `<option value="${k}"${h.cat === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div>\n  <div><label>Dá +1 em (o jogador escolhe um)</label><div class="chips">` +
    ATRIBUTOS.map(a => tog('a', a, NOME_DO_ATRIBUTO[a], h.a.includes(a))).join('') +
    `</div></div>\n  <div><label>Efeitos automáticos</label>` +
    `<div class="chips">${tog('ini', null, 'Soma proficiência na iniciativa', h.ini)}</div></div>\n  ` +
    `<div class="mini">${inp('pvn', 'PV extra por nível', { n: 1 })}${inp('desl', 'Deslocamento extra (m)', { n: 1 })}${inp('ca', 'Bônus de CA', { n: 1 })}` +
    `</div>\n  <div><label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(h.r)}</textarea></div>`
  );
}
function subclasseEditorHTML(sw, h) {
  return (
    `${classeDaSubclasseHTML(sw, h)}</label>${h.rs.map((r, i) => recursoDaSubclasseHTML(r, i)).join('')}\n  ` +
    `<button class="btn sm" data-a="hbadd" data-k="rs">+ Recurso</button>\n  ` +
    `<p class="mute" style="font-size:13px;margin:0">Usos aceitam um número, <b>pb</b> (bônus de proficiência), ` +
    `<b>lvl</b> (nível na classe) ou <b>mod:car</b> (modificador de um atributo: for, des, con, int, sab, car).</p>`
  );
}
function antecedenteEditorHTML(sw, antecedente, inp, ori) {
  return (
    (sw
      ? ''
      : `<div><label>Regras</label><div class="seg">` +
        [
          ['ambos', '2024 e 2014'],
          ['2024', 'Só 2024'],
          ['2014', 'Só 2014']
        ]
          .map(([k, n]) => `<button data-a="hbset" data-k="sis" data-v="${k}" class="${antecedente.sis === k ? 'on' : ''}">${n}</button>`)
          .join('') +
        `</div></div>`) +
    `\n  ${aumentoDoTalentoHTML(antecedente, ori)}\n  <div><label>Perícias (${antecedente.sk.length}/2)</label><div class="chips">` +
    TODAS_AS_PERICIAS.map(
      k =>
        `<button class="chip ${antecedente.sk.includes(k) ? 'on' : ''}" data-a="hbtog" data-k="sk"` +
        ` data-v="${k}" ${!antecedente.sk.includes(k) && antecedente.sk.length >= 2 ? 'disabled' : ''}>${NOME_DA_PERICIA[k]}</button>`
    ).join('') +
    `</div></div>\n  <div class="mini"><div><label for="hb-fer">Ferramenta</label><select id="hb-fer" data-hb="fer">` +
    `<option value="">— nenhuma —</option>` +
    PROFS.FER.map(t => `<option value="${esc(t[0])}"${antecedente.fer === t[0] ? ' selected' : ''}>${esc(t[1])}</option>`).join('') +
    `</select></div>` +
    (antecedente.sis !== '2024' ? inp('idi', 'Idiomas (2014)', { n: 1 }) : '') +
    `${inp('po', sw ? 'Créditos' : 'Peças de ouro', { n: 1 })}</div>\n  ` +
    `<div><label for="hb-it">Equipamento inicial ` +
    `<span class="mute" style="font-weight:500">(um item por linha)</span></label>` +
    `<textarea id="hb-it" data-hb="it" style="min-height:70px"` +
    ` placeholder="Corda de cânhamo&#10;Roupas de viajante">${esc(antecedente.it || '')}</textarea></div>\n  ` +
    `<div><label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(antecedente.r)}</textarea></div>\n  ` +
    `<p class="mute" style="font-size:13px;margin:0">Aparece na lista de antecedentes ao criar ou editar fichas das regras` +
    ` escolhidas.</p>`
  );
}
function desenhaEditorDeCriacao() {
  if (criacaoAberta.tipo === 'item') return efeitoDeItemAbre(criacaoAberta, false);
  if (criacaoAberta.tipo === 'arma') return abreEditorDeItem({ ...equipamentoArma(criacaoAberta, 'hb'), mundo: criacaoAberta.mundo });
  if (criacaoAberta.tipo === 'armd') return abreEditorDeItem({ ...equipamentoArmd(criacaoAberta), mundo: criacaoAberta.mundo });
  tiposDoModo();
  const sw = ehCriacaoSw(criacaoAberta);
  const criacao = criacaoAberta,
    inp = (k, lab, o = {}) =>
      `<div><label for="hb-${k}">${lab}</label>` +
      `<input id="hb-${k}" data-hb="${k}"` +
      ` value="${esc(criacao[k] ?? '')}` +
      `"${o.n ? ' type="number" inputmode="numeric"' : ''}${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}></div>`;
  const tog = (k, v, lab, on) => `<button class="chip ${on ? 'on' : ''}" data-a="hbtog" data-k="${k}"${v !== null ? ` data-v="${v}"` : ''}>${lab}</button>`;
  let html = `<h3>${CRIACOES[criacao.id] ? 'Editar' : 'Criar'} ${TIPOS[criacao.tipo][0].toLowerCase()}</h3>${inp('nome', 'Nome')}`;
  if (criacao.tipo === 'sub') {
    html += subclasseEditorHTML(sw, criacao);
  } else if (criacao.tipo === 'esp') {
    html += especieEditHTML(criacao, inp, tog);
  } else if (criacao.tipo === 'tal') {
    html += talentoEditorHTML(criacao, inp, tog);
  } else if (criacao.tipo === 'mag') {
    html += magiaEditorHTML(sw, criacao, inp, tog);
  } else if (criacao.tipo === 'bg') {
    const ori = Object.entries(TALENTOS_E_ITENS.T)
      .filter(([k, t]) => t.cat === 'origem')
      .sort((a, b) => a[1].n.localeCompare(b[1].n));
    html += antecedenteEditorHTML(sw, criacao, inp, ori);
  } else if (criacao.tipo === 'mon') {
    html += monstroEditorHTML(criacao, inp, tog);
  } else if (criacao.tipo === 'tab') {
    html += tabelaEditorHTML(criacao);
  } else if (criacao.tipo === 'tok') {
    html += tokenEditorHTML(criacao, inp);
  }
  html +=
    `<p id="hberr" style="color:var(--acc);margin:0"></p><div class="row" style="justify-content:space-between">` +
    (CRIACOES[criacao.id] ? '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>' : '<span></span>') +
    `<span class="row"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="hbsave">Salvar</button></span></div>`;
  const box = $('#modalroot .modal>div');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = html;
    box.scrollTop = st;
  } else abreJanela(html);
}
