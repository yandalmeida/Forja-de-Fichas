/* Compartilhar criações da Oficina: o link abre a versão atual, e quem recebe guarda uma cópia sua.
   Módulo baixado na primeira vez que alguém compartilha ou abre um link #criacao/... (entrada em 50-oficina/050-compartilhar.js). */
const linkDaCriacao = (u, i) => location.origin + location.pathname + '#criacao/' + u + '/' + encodeURIComponent(i);
/* o que a criação usa de outra criação: talento do antecedente e magias próprias da espécie */
function dependenciasDaCriacao(criacao) {
  const achadas = [];
  if (criacao.tipo === 'bg' && String(criacao.tal || '').startsWith('hb_')) achadas.push(criacao.tal.slice(3));
  if (criacao.tipo === 'esp')
    (criacao.emag || []).forEach(x => {
      const criacao = Object.values(CRIACOES).find(
        criacao =>
          criacao &&
          !criacao.deleted &&
          criacao.tipo === 'mag' &&
          x &&
          x.n &&
          String(criacao.nome || '')
            .trim()
            .toLowerCase() === String(x.n).trim().toLowerCase()
      );
      if (criacao) achadas.push(criacao.id);
    });
  return [...new Set(achadas)].filter(i => CRIACOES[i] && !CRIACOES[i].deleted);
}
function marcaCriacao(id, v) {
  const criacao = CRIACOES[id];
  if (!criacao) return;
  if (v) {
    criacao.compartilhada = true;
    criacao.autor = String(apelidoDe(usuarioLogado) || '').slice(0, 30);
    criacao.deps = dependenciasDaCriacao(criacao);
    criacao.deps.forEach(i => {
      if (!CRIACOES[i].compartilhada) marcaCriacao(i, true);
    });
  } else {
    delete criacao.compartilhada;
    delete criacao.autor;
    delete criacao.deps;
  }
  criacao.updatedAt = Date.now();
  gravaCriacoes();
  enviaCriacao(id);
}
function compartilharCriacaoHTML(id) {
  const criacao = CRIACOES[id],
    l = linkDaCriacao(usuarioLogado.id, id),
    dp = (criacao.deps || []).map(i => CRIACOES[i] && CRIACOES[i].nome).filter(Boolean);
  return (
    `<h3>Compartilhar ${esc(criacao.nome || 'criação')}</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">Quem tem conta abre o link, vê a criação e guarda uma cópia na` +
    ` própria Oficina. A sua continua só sua.${dp.length ? ' Vai junto: ' + esc(dp.join(', ')) + '.' : ''}</p>\n ` +
    `<div class="expr"><input id="cr-l" readonly value="${esc(l)}" aria-label="Link da criação">` +
    `<button class="btn pri" data-a="crcopia">Copiar link</button></div>` +
    (SESSAO
      ? `<button class="btn" data-a="crmesa" data-id="${esc(id)}"` + ` style="margin-top:10px;width:100%">💬 Mandar no chat de ${esc(SESSAO.nome)}</button>`
      : '') +
    `\n ` +
    `<p class="mute" style="font-size:13px;margin:10px 0 0">O link mostra sempre a versão mais nova. Quem já guardou uma` +
    ` cópia decide se quer atualizar.</p>\n <div class="row" style="justify-content:space-between;gap:8px;margin-top:14px">` +
    `<button class="btn ghost" data-a="crpara" data-id="${esc(id)}" style="color:var(--acc)">Parar de compartilhar</button>` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div>`
  );
}
/* só passa o que a ficha daquele tipo conhece, com o formato certo: dados de outra pessoa não podem quebrar o site */
function limpaCriacaoRecebida(recebida) {
  if (!recebida || typeof recebida !== 'object' || !TIPOS[recebida.tipo]) return null;
  const modelo = { ...(recebida.tipo === 'mon' ? monstroVazio() : {}), ...criacaoNova(recebida.tipo) },
    lista = new Set([
      'feats',
      'rs',
      'cl',
      'a',
      'sk',
      'props',
      'pw',
      'etr',
      'nat',
      'emag',
      'res',
      'imu',
      'tr',
      'ac',
      'bo',
      're',
      'le',
      'svP',
      'skP',
      'skE',
      'fases'
    ]),
    limpa = { tipo: recebida.tipo };
  for (const chave in recebida) {
    if (['id', 'deleted', 'compartilhada', 'autor', 'deps', 'origem', 'updatedAt', 'user_id'].includes(chave) || chave.startsWith('__')) continue;
    const v = recebida[chave],
      m = modelo[chave];
    if (v == null) continue;
    if (Array.isArray(m) || (m === undefined && Array.isArray(v))) {
      if (Array.isArray(v)) limpa[chave] = v.slice(0, 200).filter(x => x != null);
    } else if (m && typeof m === 'object') {
      if (typeof v === 'object' && !Array.isArray(v)) limpa[chave] = v;
    } else if (typeof v === 'object') {
      if (chave === 'dados' || chave === 'ef' || (m === undefined && !lista.has(chave))) limpa[chave] = v;
    } else if (typeof v === 'string') limpa[chave] = /^(img|img2|foto)$/.test(chave) ? imagemSegura(v) : v.slice(0, 40000);
    else if (typeof v === 'number' || typeof v === 'boolean') limpa[chave] = v;
  }
  for (const k of lista) if (limpa[k] !== undefined && !Array.isArray(limpa[k]) && Array.isArray(modelo[k])) delete limpa[k];
  ['feats', 'rs', 'etr', 'nat', 'emag', 'tr', 'bo', 're', 'le', 'pw', 'fases'].forEach(k => {
    if (Array.isArray(limpa[k])) limpa[k] = limpa[k].filter(x => typeof x === 'object');
  });
  if (recebida.tipo === 'mon' && Array.isArray(limpa.ac)) limpa.ac = limpa.ac.filter(x => typeof x === 'object');
  limpa.nome = String(limpa.nome || 'Sem nome').slice(0, 120);
  return seguro(clone(limpa));
}
async function crBusca(u, i) {
  const r = await SUPABASE.rpc('criacao_compartilhada', { p_user: u, p_id: i });
  if (r.error) throw r.error;
  const d = r.data;
  if (!d || !TIPOS[d.tipo]) throw new Error('nao');
  return d;
}
const crCopia = (u, i) => Object.values(CRIACOES).find(h => h && !h.deleted && h.origem && h.origem.u === u && h.origem.i === i);
function verCriacaoHTML(criacao) {
  const linha = (a, b) => (b ? `<p style="margin:8px 0 0"><b>${esc(a)}.</b> ${esc(b)}</p>` : ''),
    lista = [];
  if (criacao.tipo === 'mon') {
    const m = { ...monstroVazio(), ...criacao, id: 'cr', at: { ...monstroVazio().at, ...(criacao.at || {}) } };
    monstrosMostrados.cr = m;
    return fichaDoMonstroHTML(m);
  }
  if (criacao.img) lista.push(`<img src="${imagemSegura(criacao.img)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;margin:8px 0">`);
  (criacao.feats || []).forEach(x => lista.push(linha((x.n || '') + (x.nv ? ' (' + x.nv + 'º)' : ''), x.t || ' ')));
  (criacao.etr || []).forEach(x => lista.push(linha(x.n || '', x.t || ' ')));
  if (criacao.tipo === 'tab')
    lista.push(
      `<ol style="margin:8px 0 0;padding-left:22px">` +
        tabelaLinhas(criacao)
          .slice(0, 100)
          .map(x => `<li>${esc(typeof x === 'string' ? x : x.t || x.n || x[1] || '')}</li>`)
          .join('') +
        `</ol>`
    );
  if (criacao.r) lista.push(`<p style="white-space:pre-wrap;margin:8px 0 0">${esc(criacao.r)}</p>`);
  if (criacao.uso) lista.push(linha('Uso', criacao.uso));
  return (
    `<div class="cabecr"><h3 style="margin:0">${esc(criacao.nome)}</h3>` +
    `<p class="mute" style="margin:2px 0 0">${esc(TIPOS[criacao.tipo][0])} · ` +
    esc(
      (() => {
        try {
          return descricaoDaCriacao(criacao);
        } catch (e) {
          return '';
        }
      })()
    ) +
    `</p></div>${lista.join('')}`
  );
}
async function abreCriacaoRecebida(usuario, i) {
  guardaCriacaoPendente([usuario, i]);
  if (!window.NUVEM || !window.NUVEM.url) return;
  if (!usuarioLogado) {
    setTimeout(() => {
      if (!usuarioLogado && criacaoPendente && !$('#loginTela'))
        abreJanela(
          `<h3>Criação compartilhada</h3><p>Entre na sua conta para ver e guardar esta criação.</p>` +
            `<div class="row" style="justify-content:flex-end;gap:8px">` +
            `<button class="btn ghost" data-a="fechamodal">Agora não</button>` +
            `<button class="btn pri" data-a="conta">Entrar</button></div>`
        );
    }, 3000);
    return;
  }
  guardaCriacaoPendente(null);
  if (usuario === usuarioLogado.id && CRIACOES[i] && !CRIACOES[i].deleted) {
    abreJanela(
      verCriacaoHTML({ ...(CRIACOES[i].tipo === 'mon' ? monstroVazio() : {}), ...CRIACOES[i] }) +
        `<p class="mute" style="margin:12px 0 0">Esta criação é sua.</p>` +
        `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
        `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
    return;
  }
  abreJanela('<p class="mute">Carregando a criação…</p>');
  try {
    const d = await crBusca(usuario, i),
      h = limpaCriacaoRecebida(d);
    if (!h) throw 0;
    COMBATE.cr = { u: usuario, i, d };
    const copia = crCopia(usuario, i),
      novo = copia && (+d.updatedAt || 0) > (+copia.origem.v || 0),
      at = d.autor ? String(d.autor).slice(0, 30) : '';
    abreJanela(
      `${verCriacaoHTML(h)}` +
        `<p class="mute" style="margin:14px 0 0">${at ? `Criação de <b>${esc(at)}</b>. ` : ''}` +
        `<span class="selo s-hb">Homebrew</span>` +
        (copia ? (novo ? ' Há uma versão mais nova que a sua cópia.' : ' Você já tem esta criação na Oficina.') : '') +
        `</p><div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px">` +
        `<button class="btn ghost" data-a="fechamodal">Fechar</button>` +
        (copia && novo ? '<button class="btn pri" data-a="crguarda" data-v="at">Atualizar a minha cópia</button>' : '') +
        `<button class="btn${copia ? '' : ' pri'}"` +
        ` data-a="crguarda">${copia ? 'Guardar outra cópia' : 'Guardar na minha Oficina'}</button></div>`
    );
  } catch (e) {
    abreJanela(
      `<h3>Criação não encontrada</h3><p>O link pode estar errado, ou quem criou parou de compartilhar.</p>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn pri" data-a="fechamodal">Fechar</button></div>`
    );
  }
}
async function guardaCriacao(at) {
  const recebida = COMBATE.cr;
  if (!recebida) return;
  const mapa = {},
    poe = async (u, i, d, n) => {
      const limpa = limpaCriacaoRecebida(d);
      if (!limpa) return null;
      const c = at || n ? crCopia(u, i) : null,
        id = c ? c.id : uid();
      mapa[i] = id;
      Object.assign(limpa, { id, updatedAt: Date.now(), origem: { u, i, v: +d.updatedAt || 0, n: String(d.autor || '').slice(0, 30) } });
      if (n < 2)
        for (const k of (Array.isArray(d.deps) ? d.deps : []).slice(0, 10)) {
          if (typeof k !== 'string' || mapa[k]) continue;
          try {
            await poe(u, k, await crBusca(u, k), n + 1);
          } catch (e) {}
        }
      if (limpa.tipo === 'bg' && String(limpa.tal || '').startsWith('hb_')) limpa.tal = mapa[limpa.tal.slice(3)] ? 'hb_' + mapa[limpa.tal.slice(3)] : '';
      CRIACOES[id] = limpa;
      enviaCriacao(id);
      return limpa;
    };
  const h = await poe(recebida.u, recebida.i, recebida.d, 0);
  gravaCriacoes();
  registraCriacoes();
  fechaJanela();
  if (!h) return;
  ofTipoMuda(h.tipo);
  if (view === 'oficina') desenhaOficina();
  mostraRolagem({ label: at ? 'Cópia atualizada' : 'Guardado na Oficina', total: '✓', det: esc(h.nome) + ' está em ' + TIPOS[h.tipo][1] + '.' });
}

export { linkDaCriacao, marcaCriacao, compartilharCriacaoHTML, abreCriacaoRecebida, guardaCriacao, limpaCriacaoRecebida, verCriacaoHTML }; // limpaCriacaoRecebida e verCriacaoHTML: os testes conferem dados de fora
