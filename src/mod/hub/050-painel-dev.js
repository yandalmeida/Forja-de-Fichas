/* ================= PAINEL DO DEV =================
   Só aparece para quem o banco diz que é dev (eh_dev()). Três abas:
   - Sugestões: as sugestões e bugs (020-fale-com-a-forja.js);
   - Denúncias: o que as pessoas denunciaram (tabela denuncias), com o perfil do alvo;
   - Medalhas: dar uma medalha especial a alguém pelo código de amizade, ou tirar. */

const painel = { aba: 'sugestoes' };
const DENUNCIA_TX = { nova: 'Nova', vista: 'Vista', resolvida: 'Resolvida' };

/* nome de cada pessoa a partir do id (uma consulta para a lista inteira) */
async function nomesDe(ids) {
  const unicos = [...new Set(ids.filter(Boolean))];
  if (!unicos.length) return {};
  const resposta = await SB.from('perfis').select('user_id,nome,codigo').in('user_id', unicos);
  return Object.fromEntries((resposta.data || []).map(p => [p.user_id, p]));
}

async function abaDenuncias() {
  const resposta = await SB.from('denuncias').select('*').order('criada', { ascending: false }).limit(200);
  const lista = resposta.data || [];
  if (!lista.length) return '<p class="mute">Nenhuma denúncia.</p>';
  const nomes = await nomesDe(lista.flatMap(d => [d.alvo, d.de]));
  const nome = id => esc((nomes[id] || {}).nome || 'perfil apagado');
  return (
    '<div class="faleLista">' +
    lista
      .map(
        d =>
          `<article class="faleItem" data-estado="${d.estado === 'resolvida' ? 'feita' : d.estado}"><header><b>${nome(d.alvo)}</b>` +
          `<small>${dataCurta(d.criada)} · ${esc(d.tipo)} · denunciado por ${nome(d.de)}</small>` +
          `<span class="faleEstado">${DENUNCIA_TX[d.estado]}</span></header><p>${esc(d.motivo)}</p>` +
          '<div class="row" style="gap:6px;flex-wrap:wrap">' +
          `<button class="btn sm" data-a="perfilver" data-v="${d.alvo}">Ver perfil</button>` +
          ['vista', 'resolvida']
            .map(e => `<button class="btn sm${d.estado === e ? ' pri' : ''}" data-a="denunciaestado" data-v="${d.id}" data-k="${e}">${DENUNCIA_TX[e]}</button>`)
            .join('') +
          '</div></article>'
      )
      .join('') +
    '</div>'
  );
}

async function abaMedalhas() {
  const resposta = await SB.from('medalhas').select('*').order('dada', { ascending: false }).limit(200);
  const lista = resposta.data || [];
  const nomes = await nomesDe(lista.map(m => m.user_id));
  const opcoes = Object.entries(MEDALHAS)
    .filter(([chave]) => !['dev', 'fundador'].includes(chave) && !/^(mestre|jogador|fichas)_|^artesao$/.test(chave))
    .map(([chave, d]) => `<option value="${chave}">${d.icone} ${esc(d.nome)}</option>`)
    .join('');
  const dadas = lista.length
    ? lista
        .map(m => {
          const d = MEDALHAS[m.chave] || { icone: '★', nome: m.chave };
          return (
            `<div class="painelMedalha"><span class="medalha" data-nivel="${d.nivel || 'ouro'}"><i>${d.icone}</i><b>${esc(d.nome)}</b></span>` +
            `<span>${esc((nomes[m.user_id] || {}).nome || '?')}</span>` +
            `<span class="hubConta"><button data-a="medalhatira" data-v="${m.user_id}" data-k="${esc(m.chave)}">Tirar</button></span></div>`
          );
        })
        .join('')
    : '<p class="mute">Nenhuma medalha especial dada ainda.</p>';
  return (
    '<label for="md-cod">Código de amizade da pessoa</label><input id="md-cod" placeholder="FORJA-XXXXXX" autocomplete="off" style="text-transform:uppercase">' +
    `<label for="md-chave">Medalha</label><select id="md-chave">${opcoes}</select>` +
    '<p id="md-aviso" class="mute" role="status"></p><button class="btn pri" data-a="medalhada">Dar medalha</button>' +
    `<h4>Já dadas</h4><div class="hubAmigos">${dadas}</div>`
  );
}

const ABAS = { sugestoes: ['Sugestões', abaSugestoes], denuncias: ['Denúncias', abaDenuncias], medalhas: ['Medalhas', abaMedalhas] };

async function abrePainelDev() {
  const abas = Object.entries(ABAS)
    .map(([k, [nome]]) => `<button data-a="painelaba" data-v="${k}" class="${painel.aba === k ? 'on' : ''}">${nome}</button>`)
    .join('');
  const topo = `<h3>Painel do dev</h3><div class="seg" role="tablist" aria-label="Painel">${abas}</div>`;
  modal(topo + '<p class="mute">Carregando…</p>');
  const corpo = await ABAS[painel.aba][1]();
  modal(topo + `<div class="painelCorpo">${corpo}</div>`);
}

async function daMedalha() {
  const codigo = $('#md-cod').value.trim().toUpperCase();
  const chave = $('#md-chave').value;
  const aviso = $('#md-aviso');
  const pessoa = (await SB.from('perfis').select('user_id,nome').eq('codigo', codigo).maybeSingle()).data;
  if (!pessoa) return (aviso.textContent = 'Nenhum perfil com esse código.');
  const resposta = await SB.from('medalhas').insert({ user_id: pessoa.user_id, chave });
  if (resposta.error) return (aviso.textContent = /duplicate|unique/i.test(resposta.error.message) ? pessoa.nome + ' já tem essa medalha.' : 'Não deu para dar a medalha.');
  avisoHub('Medalha dada a ' + pessoa.nome + '.');
  abrePainelDev();
}

Object.assign(act, {
  painelaba(b) {
    painel.aba = b.dataset.v;
    abrePainelDev();
  },
  async denunciaestado(b) {
    await SB.from('denuncias').update({ estado: b.dataset.k }).eq('id', +b.dataset.v);
    abrePainelDev();
  },
  medalhada() {
    daMedalha();
  },
  async medalhatira(b) {
    await SB.from('medalhas').delete().eq('user_id', b.dataset.v).eq('chave', b.dataset.k);
    abrePainelDev();
  }
});
