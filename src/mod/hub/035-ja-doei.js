/* ================= "JÁ DOEI": AVISO DE DOAÇÃO (hub) =================
   O Pix cai direto no banco do dono, e o site não fica sabendo. Quem doou avisa aqui (tabela doacoes, banco/2026-12-29_doacoes.sql)
   com o nome que aparece no Pix; o dev confere no extrato e confirma no Painel. Confirmar dá a medalha Apoiador, no próprio banco.
   O nome e o valor só são vistos por quem avisou e pelo dev. */
const DOACAO_TEXTO = { nova: 'Esperando conferir', confirmada: 'Confirmada', recusada: 'Pix não encontrado' };
const doacoes = { esperando: 0 };
const emReais = valor => (+valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* "20", "20,50" ou "R$ 1.020,50"; '' = não disse; null = não deu para entender */
function valorDigitado(texto) {
  const limpo = texto.replace(/R\$|\s/g, '');
  if (!limpo) return '';
  const numero = /,/.test(limpo) ? limpo.replace(/\./g, '').replace(',', '.') : limpo.replace(/\.(?=\d{3}(\D|$))/g, '');
  return /^\d{1,6}(\.\d{1,2})?$/.test(numero) && +numero > 0 ? +numero : null;
}

function doacaoHTML(doacao, rodape, titulo = '') {
  const estado = { confirmada: 'feita' }[doacao.estado] || doacao.estado;
  return (
    `<article class="faleItem" data-estado="${estado}"><header><b>${titulo || (doacao.valor ? emReais(doacao.valor) : 'Doação')}</b>` +
    `<small>${dataCurta(doacao.criada)}</small><span class="faleEstado">${DOACAO_TEXTO[doacao.estado]}</span></header>` +
    `<p>Nome no Pix: <b>${esc(doacao.nome_banco)}</b>${titulo ? '<br>Valor: ' + (doacao.valor ? emReais(doacao.valor) : 'não informado') : ''}</p>${rodape}</article>`
  );
}

/* ---- quem doou ---- */
async function abreJaDoei() {
  if (!SUPABASE || !usuarioLogado) {
    return abreJanela('<h3>Já doei</h3><p>Obrigado! Entre na sua conta e toque aqui de novo: a medalha de Apoiador vai para o seu perfil.</p>');
  }
  abreJanela('<h3>Já doei</h3><p class="mute">Carregando…</p>');
  const resposta = await SUPABASE.from('doacoes').select('*').eq('user_id', usuarioLogado.id).order('criada', { ascending: false }).limit(20);
  if (resposta.error) return abreJanela('<h3>Já doei</h3><p>Não deu para abrir agora. Confira a conexão e tente de novo.</p>');
  const minhas = resposta.data || [];
  const formulario = minhas.some(({ estado }) => estado === 'nova')
    ? '<p>Seu aviso chegou. Assim que o Pix for conferido, a medalha de Apoiador aparece no seu perfil.</p>'
    : `<p>Obrigado por ajudar! Conte como o Pix aparece no banco, para eu achar a sua doação e te dar a medalha de Apoiador.</p>` +
      `<label for="doei-nome">Nome de quem fez o Pix</label>` +
      `<input id="doei-nome" maxlength="80" autocomplete="off" placeholder="Como aparece no banco">` +
      `<label for="doei-valor">Valor (opcional)</label>` +
      `<input id="doei-valor" inputmode="decimal" maxlength="14" autocomplete="off" placeholder="Ex.: 20,00">` +
      `<p class="mute" style="font-size:14px">Só você e o dono da Forja veem isto.</p><p id="doei-aviso" class="mute" role="status"></p>` +
      `<div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="doeienvia">Avisar</button></div>`;
  const lista = minhas
    .map(doacao =>
      doacaoHTML(doacao, doacao.estado === 'nova' ? `<button class="btn sm" data-a="doeidesiste" data-v="${doacao.id}">Cancelar aviso</button>` : '')
    )
    .join('');
  abreJanela(`<h3>Já doei</h3>${formulario}${lista ? `<h4>Meus avisos</h4><div class="faleLista">${lista}</div>` : ''}`);
}

async function avisaDoacao() {
  const aviso = $('#doei-aviso');
  const nome = $('#doei-nome').value.trim();
  const valor = valorDigitado($('#doei-valor').value);
  if (nome.length < 2) return (aviso.textContent = 'Escreva o nome que aparece no Pix.');
  if (valor === null) return (aviso.textContent = 'Não entendi o valor. Escreva assim: 20,00');
  aviso.textContent = 'Enviando…';
  const resposta = await SUPABASE.from('doacoes').insert({ nome_banco: nome, valor: valor || null });
  if (resposta.error) {
    aviso.textContent = /Muitos avisos/.test(resposta.error.message)
      ? 'Muitos avisos seguidos. Tente de novo amanhã.'
      : 'Não deu para enviar agora. Confira a conexão e tente de novo.';
    return;
  }
  avisoHub('Aviso enviado. Obrigado por ajudar a Forja!');
  abreJaDoei();
}

/* ---- o dev: aba "Doações" do Painel (050-painel-dev.js) ---- */
async function contaDoacoes() {
  const resposta = await SUPABASE.from('doacoes').select('id').eq('estado', 'nova').limit(200);
  doacoes.esperando = (resposta.data || []).length;
}

async function abaDoacoes() {
  const resposta = await SUPABASE.from('doacoes').select('*').order('criada', { ascending: false }).limit(200);
  if (resposta.error) return '<p class="mute">Não deu para carregar. Tente de novo.</p>';
  const lista = resposta.data || [];
  doacoes.esperando = lista.filter(({ estado }) => estado === 'nova').length;
  if (!lista.length) return '<p class="mute">Ninguém avisou de doação ainda.</p>';
  const nomes = await nomesDe(lista.map(({ user_id: quem }) => quem));
  const cartao = doacao =>
    doacaoHTML(
      doacao,
      `<div class="row" style="gap:6px;flex-wrap:wrap">` +
        (doacao.estado === 'nova'
          ? `<button class="btn sm pri" data-a="doacaodecide" data-v="${doacao.id}" data-k="sim">Confirmar e dar a medalha</button>` +
            `<button class="btn sm" data-a="doacaodecide" data-v="${doacao.id}" data-k="nao">Não achei o Pix</button>`
          : '') +
        `<button class="btn sm" data-a="perfilver" data-v="${doacao.user_id}">Ver perfil</button></div>`,
      esc((nomes[doacao.user_id] || {}).nome || 'Sem perfil')
    );
  const parte = (titulo, quais) => (quais.length ? `<h4>${titulo}</h4><div class="faleLista">${quais.map(cartao).join('')}</div>` : '');
  return (
    '<p class="mute">Confira no extrato do banco antes de confirmar.</p>' +
    parte(
      'Esperando você',
      lista.filter(({ estado }) => estado === 'nova')
    ) +
    parte(
      'Já decididas',
      lista.filter(({ estado }) => estado !== 'nova')
    )
  );
}

async function decideDoacao(id, confirma) {
  const resposta = await SUPABASE.rpc('decide_doacao', { p_id: id, p_confirma: confirma });
  avisoHub(
    resposta.error ? resposta.error.message || 'Não deu para salvar.' : confirma ? 'Doação confirmada e medalha dada.' : 'Marcada como Pix não encontrado.'
  );
  abrePainelDev();
}

Object.assign(act, {
  jadoei() {
    abreJaDoei();
  },
  doeienvia() {
    avisaDoacao();
  },
  async doeidesiste(botao) {
    await SUPABASE.from('doacoes').delete().eq('id', +botao.dataset.v);
    abreJaDoei();
  },
  doacaodecide(botao) {
    // trava os dois botões: um toque duplo não decide duas vezes
    botao.parentNode.querySelectorAll('button').forEach(x => (x.disabled = true));
    decideDoacao(+botao.dataset.v, botao.dataset.k === 'sim');
  }
});
