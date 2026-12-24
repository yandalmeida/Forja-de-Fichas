/* ================= SAQUE DO CYBERPUNK RED =================
   O mestre manda eurodólares e equipamento para os jogadores. Usa os mesmos objetos da mesa que o saque do D&D ('saque' do mestre,
   'sqok' de quem pegou), com dados.sis = 'cpr'. Os eurodólares vão como um item {n:'500 eb', eb:500}, para o aviso do jogador ler certo.
   Itens com o nome do Mercado Noturno viram dados de verdade na ficha (arma, armadura, cyberware, granada...): a entrega é a do Mercado. */

const saque = { nome: '', para: 'todos', eb: '', itens: [{ n: '', q: 1 }] };

/* catálogo inteiro do Mercado (todas as fontes), para buscar pelo nome */
async function catalogo() {
  const mercado = await modulo('cpr-mercado');
  const fontes = Object.keys((window.CPR && CPR.FONTES) || { core: 1 });
  return { mercado, itens: mercado.mercadoItens({ cp: { fontes } }) };
}
const semAcento = texto =>
  tiraAcentos(
    String(texto || '')
      .trim()
      .toLowerCase()
  );
function achaNoCatalogo(itens, nome) {
  const alvo = semAcento(nome);
  return itens.find(item => semAcento(item.n) === alvo);
}

const saquesDoCyberpunk = () => saques().filter(o => o.dados && o.dados.sis === 'cpr');
const ebDoSaque = dados => (dados.itens || []).reduce((soma, item) => soma + (+item.eb || 0), 0);

function janelaHTML(nomes) {
  const membros = membrosDaMesa.filter(m => m.user_id !== usuarioLogado.id);
  const opcao = (valor, texto) => `<option value="${esc(valor)}"${saque.para === valor ? ' selected' : ''}>${esc(texto)}</option>`;
  const destinos =
    opcao('todos', 'Qualquer jogador (o primeiro que pegar)') +
    opcao('div', 'O grupo: eurodólares divididos, cada um pega os itens que quiser') +
    membros.map(m => opcao(m.user_id, (m.nick || 'Jogador') + (m.ficha && m.ficha.nome ? ' (' + m.ficha.nome + ')' : ''))).join('');
  const linhas = saque.itens
    .map(
      (item, i) =>
        `<div class="expr" style="margin-top:6px">` +
        `<input list="csq-dl" data-csqi="${i}" data-k="n" value="${esc(item.n)}" placeholder="Item">` +
        `<input type="number" min="1" data-csqi="${i}" data-k="q" value="${item.q}" aria-label="Quantidade"` +
        ` style="max-width:70px"></div>`
    )
    .join('');
  const enviados = saquesDoCyberpunk()
    .map(o => {
      const pegos = quemPegouSaque(o.id);
      return (
        `<div class="row" style="gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px">` +
        `<span style="flex:1;min-width:0;font-size:14px"><b>${esc(o.dados.nome || 'Saque')}</b> → ` +
        (o.dados.para === 'todos' ? 'qualquer um' : esc(nickMembro(o.dados.para))) +
        `<br><span class="mute">${esc(saqueItensTexto(o.dados))}</span><br>` +
        (pegos.length ? '✅ Pego por ' + pegos.map(x => esc(nickMembro(x.dono))).join(', ') : '<span class="mute">⏳ Ainda não pego</span>') +
        `</span><button class="x" data-a="csqApaga" data-v="${esc(o.id)}" aria-label="Apagar saque">×</button></div>`
      );
    })
    .join('');
  return (
    `<h3>🎁 Saque</h3><datalist id="csq-dl">${nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist>` +
    `<div class="mini"><div><label for="csq-n">Nome</label>` +
    `<input id="csq-n" maxlength="60" placeholder="Ex.: Mala do fixer" value="${esc(saque.nome)}"></div>` +
    `<div><label for="csq-p">Para</label><select id="csq-p">${destinos}</select></div>` +
    `<div><label for="csq-eb">Eurodólares (eb)</label>` +
    `<input id="csq-eb" type="number" min="0" inputmode="numeric" placeholder="0" value="${esc(saque.eb)}"></div></div>` +
    `<label style="margin-top:8px">Itens ` +
    `<span class="mute" style="font-weight:500">(o nome do Mercado Noturno entra na ficha como arma, armadura,` +
    ` cyberware...; outro nome vira linha do equipamento)</span></label><div id="csq-its">${linhas}</div>` +
    `<div class="row" style="justify-content:space-between;margin-top:8px;gap:8px">` +
    `<button class="btn sm" data-a="csqMais">+ Item</button>` +
    `<button class="btn pri" data-a="csqEnvia">Enviar saque</button></div>` +
    (enviados ? `<label style="margin-top:14px">Enviados</label><div style="display:grid;gap:6px;max-height:30vh;overflow:auto">${enviados}</div>` : '') +
    `<p class="mute" id="csq-st"` +
    ` style="font-size:13px;margin:8px 0 0">O jogador recebe um aviso e, ao aceitar, os eurodólares e os itens vão direto` +
    ` para a ficha.</p><div class="row" style="justify-content:flex-end;margin-top:8px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

async function abrir() {
  if (!SESSAO || !SESSAO.souMestre) return;
  if (!OBJETOS_DA_MESA.last && typeof carregaObjetosDaMesa === 'function') carregaObjetosDaMesa();
  const { itens } = await catalogo();
  abreJanela(janelaHTML(itens.map(item => item.n)));
}

/* guarda o que já foi digitado antes de redesenhar a janela */
function leJanela() {
  saque.nome = (($('#csq-n') || {}).value || '').trim().slice(0, 60);
  saque.para = ($('#csq-p') || {}).value || 'todos';
  saque.eb = ($('#csq-eb') || {}).value || '';
  document.querySelectorAll('[data-csqi]').forEach(campo => {
    const item = saque.itens[+campo.dataset.csqi];
    if (!item) return;
    if (campo.dataset.k === 'q') item.q = Math.max(1, Math.min(99, Math.round(+campo.value) || 1));
    else item.n = campo.value.trim().slice(0, 80);
  });
}

async function enviar(botao) {
  leJanela();
  const { itens: catalogoDeItens } = await catalogo();
  const itens = saque.itens
    .filter(item => item.n)
    .map(item => {
      const achado = achaNoCatalogo(catalogoDeItens, item.n);
      return achado ? { id: achado.id, n: achado.n, q: item.q } : { n: item.n, q: item.q };
    });
  const eb = Math.max(0, Math.round(+saque.eb) || 0);
  const status = $('#csq-st');
  if (!itens.length && !eb) {
    if (status) status.textContent = 'Coloque pelo menos um item ou eurodólares.';
    return;
  }
  const nome = saque.nome || 'Saque';
  const agora = Date.now();
  const itemDeEb = valor => ({ n: valor.toLocaleString('pt-BR') + ' eb', q: 1, eb: valor });
  let objetos;
  if (saque.para === 'div') {
    /* um pedaço dos eurodólares para cada jogador com personagem; cada item fica com quem pegar primeiro */
    const jogadores = membrosDaMesa.filter(m => m.user_id !== usuarioLogado.id && m.ficha_id);
    if (eb && !jogadores.length) {
      if (status) status.textContent = 'Nenhum jogador com personagem na mesa para dividir os eurodólares.';
      return;
    }
    const partes = eb ? divideMoedas(eb, jogadores.length) : [];
    objetos = [
      ...jogadores
        .map((m, i) => ({ m, valor: partes[i] || 0 }))
        .filter(x => x.valor > 0)
        .map((x, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { sis: 'cpr', nome, para: x.m.user_id, itens: [itemDeEb(x.valor)], po: 0, ts: agora - i } })),
      ...itens.map((item, i) => ({ id: 'sq' + uid(), tipo: 'saque', dados: { sis: 'cpr', nome, para: 'todos', itens: [item], po: 0, ts: agora - 100 - i } }))
    ];
  } else {
    objetos = [
      { id: 'sq' + uid(), tipo: 'saque', dados: { sis: 'cpr', nome, para: saque.para, itens: [...(eb ? [itemDeEb(eb)] : []), ...itens], po: 0, ts: agora } }
    ];
  }
  botao.disabled = true;
  const ok = objetos.length === 1 ? await gravaObjeto(objetos[0]) : await gravaVariosObjetos(objetos);
  if (!ok) {
    botao.disabled = false;
    return;
  }
  Object.assign(saque, { nome: '', para: 'todos', eb: '', itens: [{ n: '', q: 1 }] });
  await abrir();
  mostraRolagem({ label: 'Saque', total: '🎁', det: 'Saque enviado.' });
}

/* jogador aceitou um saque do Cyberpunk: eurodólares para cp.eb, itens do Mercado como dados, o resto como linhas do equipamento */
async function pegar(botao, ficha, objeto) {
  botao.disabled = true;
  const ok = await gravaObjeto({
    id: 'sqok-' + objeto.id + '-' + usuarioLogado.id,
    tipo: 'sqok',
    dono: usuarioLogado.id,
    dados: { sq: objeto.id, ts: Date.now() }
  });
  if (!ok) {
    botao.disabled = false;
    return;
  }
  const { mercado } = await catalogo();
  const itens = objeto.dados.itens || [];
  const doMercado = itens.filter(item => item.id && !item.eb);
  const soltos = itens.filter(item => !item.id && !item.eb);
  const avisos = mercado.entregar(ficha, doMercado);
  if (soltos.length) {
    const linhas = soltos.map(item => item.n + (+item.q > 1 ? ' ×' + item.q : ''));
    ficha.cp.equip = (ficha.cp.equip ? ficha.cp.equip.replace(/\s+$/, '') + '\n' : '') + linhas.join('\n');
  }
  ficha.cp.eb = (+ficha.cp.eb || 0) + ebDoSaque(objeto.dados);
  cpSalvaFicha(ficha);
  mostraRolagem({
    label: 'Saque · ' + (ficha.nome || ''),
    total: '🎁',
    det: esc('Foi para a ficha: ' + saqueItensTexto(objeto.dados) + '.' + (avisos.length ? ' ' + avisos.join(' ') : '')),
    fica: !!avisos.length
  });
  setTimeout(saqueRecebeJanela, 400);
}

Object.assign(act, {
  async csqMais() {
    leJanela();
    saque.itens.push({ n: '', q: 1 });
    await abrir();
  },
  csqEnvia(botao) {
    enviar(botao);
  },
  async csqApaga(botao) {
    leJanela();
    apagaObjetos([botao.dataset.v, ...quemPegouSaque(botao.dataset.v).map(o => o.id)]);
    setTimeout(abrir, 50);
  }
});

export { abrir, pegar };
