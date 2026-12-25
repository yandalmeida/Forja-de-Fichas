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
    efx: '',
    liga: '', // poder da ficha que ativa a forma (40-ficha/091)
    volta: true // sai sozinha quando o poder acaba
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
/* "Ativar junto com": tudo na ficha que se usa ou se conjura */
function opcoesDeLigacao(ficha) {
  const recursos = recursosDaFicha(ficha, calcula(ficha)).map(nomeDoRecurso);
  const poderes = recursos.map(nome => ['uso:' + nome, nome]);
  if (recursos.includes('Revelação Celestial')) {
    const formas = Object.keys(FORMAS_CELESTIAIS).map(forma => ['forma:' + forma, nomeDaLigacao('forma:' + forma)]);
    poderes.splice(recursos.indexOf('Revelação Celestial') + 1, 0, ...formas);
  }
  const magias = [...new Set((ficha.magias || []).map(magia => magia.nome).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt'));
  return [
    ['Poderes e recursos', poderes],
    ['Magias', magias.map(nome => ['magia:' + nome, nome])]
  ];
}
function ligacaoHTML(ficha, transformacao) {
  const liga = transformacao.liga || '';
  const grupos = opcoesDeLigacao(ficha);
  const opcao = ([valor, nome]) => `<option value="${esc(valor)}"${valor === liga ? ' selected' : ''}>${esc(nome)}</option>`;
  const sumiu = liga && !grupos.some(([, opcoes]) => opcoes.some(([valor]) => valor === liga));
  return (
    `<div style="margin:10px 0"><label for="tfe-liga">Ativar junto com</label><select id="tfe-liga" data-tfe="liga">` +
    opcao(['', 'Nada: só pelo botão Transformar']) +
    (sumiu ? opcao([liga, nomeDaLigacao(liga) + ' (não está mais na ficha)']) : '') +
    grupos
      .filter(([, opcoes]) => opcoes.length)
      .map(([titulo, opcoes]) => `<optgroup label="${titulo}">${opcoes.map(opcao).join('')}</optgroup>`)
      .join('') +
    `</select><p class="mute" style="font-size:13px;margin:6px 0 0">Usou o poder na ficha, a forma entra sozinha e muda o seu token na mesa.</p>` +
    (liga
      ? `<div class="chips" style="margin:6px 0"><button class="chip ${transformacao.volta !== false ? 'on' : ''}" data-a="tfetog" data-k="volta">` +
        `Voltar ao normal quando o poder acabar</button></div>`
      : '') +
    `</div>`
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
    `</div>\n ${ligacaoHTML(ficha, transformacao)}\n <label>Aparência do token nesta forma</label>` +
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
    `</select></div>${txt('dur', 'Duração', 'Ex.: 1 minuto, 1 hora, até desfazer')}</div>\n ` +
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
/* grava a ficha, atualiza a cópia que a mesa usa e redesenha o que estiver aberto */
function gravaTransformacao(ficha) {
  salvaFicha(ficha);
  const membro = SESSAO && membrosDaMesa.find(m => m.user_id === usuarioLogado.id);
  if (membro && membro.ficha_id === ficha.id) membro.ficha = clone(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
}
/* veste a forma: gasta o uso dela (se tiver), dá os PV temporários e muda o token */
function entraNaTransformacao(idDaFicha, id) {
  const ficha = fichas[idDaFicha];
  const transformacao = ficha && (ficha.tfs || []).find(t => t.id === id);
  if (!transformacao) return;
  const chaveDoUso = 'tf_' + id;
  const usados = +(ficha.res || {})[chaveDoUso] || 0;
  if (+transformacao.usos > 0 && usados >= +transformacao.usos) {
    if (transformacao.liga) mostraAviso(transformacao.n + ': sem usos desta forma até o descanso.');
    return;
  }
  let pv = null;
  if (transformacao.pvt) {
    try {
      pv = rolaExpressao(String(transformacao.pvt));
    } catch (e) {}
  }
  const outra = transformacaoAtiva(ficha);
  ficha.tfAtiva = id;
  if (+transformacao.usos > 0) ficha.res = { ...(ficha.res || {}), [chaveDoUso]: usados + 1 };
  if (pv) pv.g = ganhaPvTemporario(ficha, pv.total, transformacao.n);
  gravaTransformacao(ficha);
  vesteFormaNoToken(ficha, transformacao, outra);
  const det = [
    transformacao.liga ? 'ativada por ' + esc(nomeDaLigacao(transformacao.liga)) : transformacao.acao || '',
    pv ? (pv.g ? pv.g.txt : 'PV temporários: ' + pv.total) + ' [' + pv.det + ']' : '',
    transformacao.efx ? esc(transformacao.efx) : ''
  ]
    .filter(Boolean)
    .join(' · ');
  mostraRolagem({ label: 'Transformação', total: '✓', det: 'Agora em ' + esc(transformacao.n) + (det ? '. ' + det : '') });
  if (SESSAO && typeof publicaNaMesa === 'function') publicaNaMesa({ label: ficha.nome + ' se transforma', total: '✓', det: esc(transformacao.n) });
}
/* trocando de uma forma para outra, a primeira sai antes: assim o tamanho e o nome voltam ao normal */
async function vesteFormaNoToken(ficha, transformacao, outra) {
  if (outra && outra.id !== transformacao.id) await transformacaoNoToken(ficha, false);
  await transformacaoNoToken(ficha, true, transformacao);
}
/* volta ao normal; com `id`, só se a forma ativa ainda for essa */
function saiDaTransformacao(idDaFicha, id) {
  const ficha = fichas[idDaFicha];
  if (!ficha || !ficha.tfAtiva || (id && ficha.tfAtiva !== id)) return;
  delete ficha.tfAtiva;
  gravaTransformacao(ficha);
  transformacaoNoToken(ficha, false);
  mostraRolagem({ label: 'Transformação', total: '↩', det: 'De volta à forma normal.' });
}
async function transformacaoNoToken(f, on, transformacao) {
  if (!SESSAO || typeof meuTokenNaCena !== 'function') return;
  // abrir outra ficha minha durante a sessão não mexe no token de quem está jogando
  if (f && minhaFicha() && minhaFicha().id !== f.id) return;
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
