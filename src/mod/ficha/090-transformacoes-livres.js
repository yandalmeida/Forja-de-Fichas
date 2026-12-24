const TRANSFORMACAO_CA = [
  ['nao', 'Não muda'],
  ['bonus', 'Bônus'],
  ['fixo', 'Fixa'],
  ['fixodes', 'Base + DES']
];
function editorDeTransformacaoNova() {
  return {
    id: uid(),
    n: '',
    orig: '',
    acao: 'Ação bônus',
    dur: '',
    usos: 0,
    rest: 'longo',
    pvt: '',
    img: '',
    tam: '',
    caM: 'nao',
    ca: '',
    desl: '',
    voo: '',
    paira: false,
    nado: '',
    escal: '',
    cav: '',
    dv: '',
    vcega: '',
    res: [],
    imu: [],
    atq: [],
    efx: ''
  };
}
function ataqueDaFormaHTML(ataque, i) {
  return (
    `<div class="card" style="padding:10px">` +
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
    `<input data-tfea="${i}.n" value="${esc(ataque.n)}" placeholder="Ex.: Mordida" aria-label="Nome do ataque">` +
    `<button class="x" data-a="tferm" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
    `<div><label>Dano</label><input data-tfea="${i}.dado" value="${esc(ataque.dado)}" placeholder="1d6"></div>` +
    `<div><label>Tipo</label><select data-tfea="${i}.tipo">` +
    TIPOS_DE_DANO.map(d => `<option${ataque.tipo === d ? ' selected' : ''}>${d}</option>`).join('') +
    `</select></div><div><label>Atributo</label><select data-tfea="${i}.attr">` +
    [
      ['for', 'Força'],
      ['des', 'Destreza'],
      ['f', 'Maior entre FOR e DES'],
      ['car', 'Carisma']
    ]
      .map(([k, n]) => `<option value="${k}"${ataque.attr === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div></div></div>`
  );
}
function transformacaoEditorHTML() {
  const transformacao = transformacaoEditada,
    ficha = fichaAberta(),
    num = (k, lab, ph) =>
      `<div><label for="tfe-${k}">${lab}</label>` +
      `<input id="tfe-${k}" data-tfe="${k}" type="number" inputmode="decimal" step="0.5" min="0"` +
      ` value="${esc(transformacao[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}></div>`,
    txt = (k, lab, ph) =>
      `<div><label for="tfe-${k}">${lab}</label>` +
      `<input id="tfe-${k}" data-tfe="${k}" value="${esc(transformacao[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}></div>`,
    chip = (k, v) => `<button class="chip ${(transformacao[k] || []).includes(v) ? 'on' : ''}" data-a="tfetog" data-k="${k}" data-v="${v}">${v}</button>`;
  return (
    `<div id="tfEd"><h3>` +
    ((ficha.tfs || []).some(y => y.id === transformacao.id) ? 'Editar' : 'Nova') +
    ` transformação</h3>\n ` +
    `<div class="mini">${txt('n', 'Nome da forma', 'Ex.: Forma Morcego')}${txt('orig', 'Origem', 'Ex.: Fruta Komori Komori (Zoan)')}` +
    `</div>\n <label>Aparência do token nesta forma</label>` +
    `<div class="row" style="gap:12px;align-items:center;flex-wrap:wrap;padding:10px;border-radius:12px;background:repeating-conic-gradient(#d6d3cd` +
    ` 0 25%,#e7e5e0 0 50%) 0 0/20px 20px">${tokenPreviaHTML(ficha, 72, transformacao.img || undefined)}` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">` +
    `<label class="btn sm" style="cursor:pointer">🖼 ${transformacao.img ? 'Trocar imagem' : 'Enviar imagem'}` +
    `<input type="file" accept="image/*" hidden data-tfeimg="1"></label>` +
    `<button class="btn sm ghost" data-a="tfegen">🧩 Genérico</button>` +
    (transformacao.img ? '<button class="btn sm ghost" data-a="tfesemimg">Usar a imagem normal</button>' : '') +
    `</div></div>\n <div class="mini" style="margin-top:8px"><div class="tamg">` +
    `<label for="tfe-tam">Tamanho do token</label>` +
    seletorDeTamanho('id="tfe-tam" data-tfe="tam"', transformacao.tam, ['', 'Não muda'], 'tf') +
    `${caixaDeTamanho(transformacao.tam, 'tf')}</div>\n  <div><label for="tfe-acao">Para transformar</label>` +
    `<select id="tfe-acao" data-tfe="acao">` +
    ['Ação', 'Ação bônus', 'Reação', 'Sem ação'].map(v => `<option${transformacao.acao === v ? ' selected' : ''}>${v}</option>`).join('') +
    `</select></div>${txt('dur', 'Duração', 'Ex.: até desfazer, 1 hora')}</div>\n ` +
    `<div class="mini">${num('usos', 'Usos (0 = à vontade)', '0')}<div><label for="tfe-rest">Recupera</label>` +
    `<select id="tfe-rest" data-tfe="rest">` +
    [
      ['curto', 'Descanso curto'],
      ['longo', 'Descanso longo']
    ]
      .map(([v, n]) => `<option value="${v}"${transformacao.rest === v ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div>` +
    txt('pvt', 'PV temporários ao transformar', 'Ex.: 2d8+5 ou 10') +
    `</div>\n ` +
    `<label style="margin-top:6px">Corpo na forma ` +
    `<span class="mute" style="font-weight:500">(em branco = igual ao normal)</span></label>\n <div class="mini">` +
    `<div><label for="tfe-caM">CA</label><select id="tfe-caM" data-tfe="caM">` +
    TRANSFORMACAO_CA.map(([v, n]) => `<option value="${v}"${(transformacao.caM || 'nao') === v ? ' selected' : ''}>${n}</option>`).join('') +
    `</select></div>` +
    (transformacao.caM && transformacao.caM !== 'nao'
      ? num(
          'ca',
          transformacao.caM === 'bonus' ? 'Bônus de CA' : transformacao.caM === 'fixo' ? 'CA fixa' : 'Base (soma DES)',
          transformacao.caM === 'fixodes' ? '13' : '2'
        )
      : '') +
    `${num('desl', 'Deslocamento a pé (m)', 'igual')}</div>\n <div class="mini">` +
    TIPOS_DE_DESLOCAMENTO.map(([k, n]) => num(k, n + ' (m)', '0')).join('') +
    `</div>\n <div class="chips" style="margin:6px 0">` +
    `<button class="chip ${transformacao.paira ? 'on' : ''}" data-a="tfetog" data-k="paira">🪶 Pode pairar</button></div>\n ` +
    `<div class="mini">${num('dv', 'Visão no escuro (m)', '0')}${num('vcega', 'Percepção às cegas / ecolocalização (m)', '0')}` +
    `</div>\n <label>Resistências na forma</label>` +
    `<div class="chips">${TIPOS_DE_DANO.map(v => chip('res', v)).join('')}</div>\n <label>Imunidades na forma</label>` +
    `<div class="chips">${TIPOS_DE_DANO.map(v => chip('imu', v)).join('')}</div>\n <label>Ataques da forma</label>` +
    (transformacao.atq || []).map((a, i) => ataqueDaFormaHTML(a, i)).join('') +
    `\n <button class="btn sm" data-a="tfeadd">+ Ataque</button>\n ` +
    `<div><label for="tfe-efx">Outros efeitos e lembretes</label>` +
    `<textarea id="tfe-efx" data-tfe="efx" style="min-height:70px"` +
    ` placeholder="Ex.: vantagem em Percepção pela audição; não pode nadar (usuário de fruta).">${esc(transformacao.efx || '')}` +
    `</textarea></div>\n <p id="tfeerr" style="color:var(--acc);margin:6px 0 0"></p>\n ` +
    `<div class="row" style="justify-content:space-between;margin-top:10px;gap:8px">` +
    ((ficha.tfs || []).some(y => y.id === transformacao.id)
      ? '<button class="btn ghost" data-a="tfedel" style="color:var(--acc)">Apagar</button>'
      : '<span></span>') +
    `<span class="row" style="gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="tfesalva">Salvar</button></span></div></div>`
  );
}
function desenhaEditorDeTransformacao() {
  abreJanela(transformacaoEditorHTML());
}
async function transformacaoNoToken(f, on, transformacao) {
  if (!SESSAO || typeof meuTokenNaCena !== 'function') return;
  const token = meuTokenNaCena();
  if (!token) return;
  const dados = token.dados || {};
  if (on) {
    const patch = { forma: 1, tf: transformacao.id, nome2: transformacao.n };
    if (dados.tf === undefined && dados.nome2 !== undefined) patch.nome2o = dados.nome2;
    if (transformacao.tam && +transformacao.tam !== +token.tam) {
      patch.tamo = dados.tamo || +token.tam || 1;
      token.tam = +transformacao.tam;
      encaixaNaGrade(token);
      await gravaColunasDoToken(token.id, { tam: token.tam, x: token.x, y: token.y });
    }
    if (transformacao.img) MAPA.imgs2[token.id] = transformacao.img;
    await salvaDadosDoToken(token, patch, transformacao.img ? { i2: transformacao.img } : undefined);
    token.tam = +transformacao.tam || token.tam;
    desenhaMapaTokens();
  } else {
    const patch = { forma: undefined, tf: undefined, nome2: dados.nome2o, nome2o: undefined, tamo: undefined };
    if (dados.tamo) {
      token.tam = +dados.tamo;
      encaixaNaGrade(token);
      await gravaColunasDoToken(token.id, { tam: token.tam, x: token.x, y: token.y });
    }
    await salvaDadosDoToken(token, patch);
  }
}
