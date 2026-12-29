/* ================= PAINEL DO DEV =================
   Só aparece para quem o banco diz que é dev (eh_dev()). Quatro abas:
   - Sugestões: as sugestões e bugs (020-fale-com-a-forja.js);
   - Denúncias: o que as pessoas denunciaram (tabela denuncias), com o perfil do alvo;
   - Doações: quem avisou que fez um Pix, para confirmar e dar a medalha Apoiador (035-ja-doei.js);
   - Medalhas: dar uma medalha especial a alguém pelo código de amizade, ou tirar. */

const painel = { aba: 'sugestoes' };
const DENUNCIA_TEXTO = { nova: 'Nova', vista: 'Vista', resolvida: 'Resolvida' };

/* nome de cada pessoa a partir do id (uma consulta para a lista inteira) */
async function nomesDe(ids) {
  const unicos = [...new Set(ids.filter(Boolean))];
  if (!unicos.length) return {};
  const resposta = await SUPABASE.from('perfis').select('user_id,nome').in('user_id', unicos);
  return Object.fromEntries((resposta.data || []).map(p => [p.user_id, p]));
}

async function abaDenuncias() {
  const resposta = await SUPABASE.from('denuncias').select('*').order('criada', { ascending: false }).limit(200);
  const lista = resposta.data || [];
  if (!lista.length) return '<p class="mute">Nenhuma denúncia.</p>';
  const nomes = await nomesDe(lista.flatMap(d => [d.alvo, d.de]));
  const nome = id => esc((nomes[id] || {}).nome || 'perfil apagado');
  return (
    `<div class="faleLista">` +
    lista
      .map(
        d =>
          `<article class="faleItem" data-estado="${d.estado === 'resolvida' ? 'feita' : d.estado}">` +
          `<header><b>${nome(d.alvo)}</b><small>${dataCurta(d.criada)} · ${esc(d.tipo)} · denunciado por ${nome(d.de)}</small>` +
          `<span class="faleEstado">${DENUNCIA_TEXTO[d.estado]}</span></header><p>${esc(d.motivo)}</p>` +
          `<div class="row" style="gap:6px;flex-wrap:wrap">` +
          `<button class="btn sm" data-a="perfilver" data-v="${d.alvo}">Ver perfil</button>` +
          ['vista', 'resolvida']
            .map(
              e => `<button class="btn sm${d.estado === e ? ' pri' : ''}" data-a="denunciaestado" data-v="${d.id}" data-k="${e}">${DENUNCIA_TEXTO[e]}</button>`
            )
            .join('') +
          `</div></article>`
      )
      .join('') +
    `</div>`
  );
}

async function abaMedalhas() {
  const resposta = await SUPABASE.from('medalhas').select('*').order('dada', { ascending: false }).limit(200);
  const lista = resposta.data || [];
  const nomes = await nomesDe(lista.map(m => m.user_id));
  // todas as medalhas que o dev pode dar, por nível; as automáticas o banco conta sozinho
  const grade = NIVEIS.map(([nivel, titulo]) => {
    const doNivel = Object.keys(MEDALHAS).filter(k => !MEDALHAS[k].auto && MEDALHAS[k].nivel === nivel);
    const botoes = doNivel
      .map(k => `<button type="button" class="medalhaEscolha" data-a="medalhaescolhe" data-v="${k}" aria-pressed="false">${medalhaHTML(k)}</button>`)
      .join('');
    return `<h5>${titulo}</h5><div class="medalhaGrade">${botoes}</div>`;
  }).join('');
  const dadas = lista.length
    ? lista
        .map(m => {
          const d = MEDALHAS[m.chave] || { icone: '★', nome: m.chave };
          return (
            `<div class="painelMedalha"><span class="medalha" data-nivel="${d.nivel || 'ouro'}"><i>${d.icone}</i>` +
            `<b>${esc(d.nome)}</b></span><span>${esc((nomes[m.user_id] || {}).nome || '?')}</span><span class="hubConta">` +
            `<button data-a="medalhatira" data-v="${m.user_id}" data-k="${esc(m.chave)}">Tirar</button></span></div>`
          );
        })
        .join('')
    : '<p class="mute">Nenhuma medalha especial dada ainda.</p>';
  return (
    `<label for="md-cod">Código de amizade da pessoa</label>` +
    `<input id="md-cod" placeholder="FORJA-XXXXXX" autocomplete="off" style="text-transform:uppercase">` +
    `<input type="hidden" id="md-chave" value=""><p class="mute" style="margin:12px 0 4px">Escolha a medalha:</p>` +
    `<div class="medalhaPainel">${grade}</div><p id="md-escolhida" class="hubNota">Nenhuma escolhida.</p>` +
    `<p id="md-aviso" class="mute" role="status"></p><button class="btn pri" data-a="medalhada">Dar medalha</button>` +
    `<h4>Já dadas</h4><div class="hubAmigos">${dadas}</div>`
  );
}

const ABAS = {
  sugestoes: ['Sugestões', abaSugestoes],
  denuncias: ['Denúncias', abaDenuncias],
  doacoes: ['Doações', abaDoacoes],
  medalhas: ['Medalhas', abaMedalhas]
};

async function abrePainelDev() {
  const abas = Object.entries(ABAS)
    .map(([k, [nome]]) => `<button data-a="painelaba" data-v="${k}" class="${painel.aba === k ? 'on' : ''}">${nome}</button>`)
    .join('');
  const topo = `<h3>Painel do dev</h3><div class="seg" role="tablist" aria-label="Painel">${abas}</div>`;
  abreJanela(topo + '<p class="mute">Carregando…</p>');
  const corpo = await ABAS[painel.aba][1]();
  abreJanela(topo + `<div class="painelCorpo">${corpo}</div>`);
}

async function daMedalha() {
  const codigo = $('#md-cod').value.trim();
  const aviso = $('#md-aviso');
  if (!codigo) return (aviso.textContent = 'Cole o código de amizade da pessoa.');
  if (!$('#md-chave').value) return (aviso.textContent = 'Escolha uma medalha na grade.');
  // dar_medalha(): só o dev, e o código só é procurado pelo banco (ninguém lista os códigos dos outros)
  const resposta = await SUPABASE.rpc('dar_medalha', { p_codigo: codigo, p_chave: $('#md-chave').value });
  if (resposta.error) return (aviso.textContent = resposta.error.message || 'Não deu para dar a medalha.');
  avisoHub('Medalha dada a ' + resposta.data + '.');
  // se o dev deu a si mesmo, o cartão dele já mostra
  amigos.minhasMedalhas = await SUPABASE.rpc('medalhas_de', { p_user: usuarioLogado.id }).then(
    r => (r && !r.error && r.data) || amigos.minhasMedalhas,
    () => amigos.minhasMedalhas
  );
  abrePainelDev();
}

Object.assign(act, {
  painelaba(b) {
    painel.aba = b.dataset.v;
    abrePainelDev();
  },
  async denunciaestado(b) {
    await SUPABASE.from('denuncias').update({ estado: b.dataset.k }).eq('id', +b.dataset.v);
    abrePainelDev();
  },
  medalhaescolhe(botao) {
    $('#md-chave').value = botao.dataset.v;
    document.querySelectorAll('#modalroot .medalhaEscolha').forEach(x => x.setAttribute('aria-pressed', String(x === botao)));
    const d = MEDALHAS[botao.dataset.v];
    $('#md-escolhida').textContent = `${d.nome}: ${d.texto}`;
    $('#md-aviso').textContent = '';
  },
  medalhada() {
    daMedalha();
  },
  async medalhatira(b) {
    await SUPABASE.from('medalhas').delete().eq('user_id', b.dataset.v).eq('chave', b.dataset.k);
    abrePainelDev();
  }
});
