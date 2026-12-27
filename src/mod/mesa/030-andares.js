/* ================= ANDARES =================
   Um andar é um objeto da mesa com imagem própria: troca o mapa de baixo sem trocar a cena.
   Veio da antiga 030-invisibilidade-enxerga.js (separado em 26/12 para a mesa ficar por assunto). */
const andarDoObjeto = o => {
  const d = o.dados,
    s = d.z && d.z.em && d.z.src && MAPA.toks.get(d.z.src);
  return s ? andarDe(s) : d.and || '';
};
const andares = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'andar' && o.dados).sort((a, b) => (+a.dados.ord || 0) - (+b.dados.ord || 0));
const nomeDoAndar = id => (id ? (OBJETOS_DA_MESA.m.get(id) || { dados: {} }).dados.n || 'Andar' : 'Térreo');
const noAndarAtual = o => andarDoObjeto(o) === (MAPA.and || '');
/* jogador e TV acompanham o andar do próprio personagem */
function andAuto() {
  if (!SESSAO) return;
  let a = MAPA.and || '';
  if (a && !OBJETOS_DA_MESA.m.has(a) && OBJETOS_DA_MESA.last) a = '';
  if (!SESSAO.souMestre) {
    if (TV && MAPA.tvV && MAPA.tvV.an != null) a = MAPA.tvV.an;
    else {
      const t = (TV ? null : meuTokenNaCena()) || [...MAPA.toks.values()].find(t => (TV ? t.membro : tokenEhMeu(t)));
      a = t ? andarDe(t) : '';
    }
    if (a && !OBJETOS_DA_MESA.m.has(a)) a = '';
  }
  if (a !== (MAPA.and || '')) vaiAoAndar(a);
}
function vaiAoAndar(a) {
  a = a && OBJETOS_DA_MESA.m.has(a) ? a : '';
  if ((MAPA.and || '') === a) return;
  MAPA.and = a;
  MAPA.wd = null;
  MAPA.tpA = MAPA.tpAb ? MAPA.tpA : null;
  MAPA.murLast = null;
  const o = a && OBJETOS_DA_MESA.m.get(a);
  leNevoa(a ? o.dados.fog || '' : MAPA.fogB || '');
  if (a) baixaAndar(a);
  if ($('#mapa')) {
    const v = { ...MAPA.vw };
    desenhaMapa();
    MAPA.vw = v;
    aplicaVista();
    desenhaNotas();
    desenhaMapaMuros();
    desenhaPassagens();
    desenhaBarraDaMesa();
  }
}
async function baixaAndar(id) {
  const objeto = OBJETOS_DA_MESA.m.get(id);
  if (!objeto) return null;
  const c = andarNoDesfazer.get(id);
  if (c && c.v === objeto.dados.iv) return c.i;
  if (c && c.car === objeto.dados.iv) return null;
  andarNoDesfazer.set(id, { ...(c || {}), car: objeto.dados.iv });
  let r;
  try {
    r = await SUPABASE.from('sessao_objs').select('grande').eq('id', id).maybeSingle();
  } catch (e) {
    r = null;
  }
  if (!r || r.error || !r.data) {
    andarNoDesfazer.delete(id);
    return null;
  }
  const i = imagemSegura(r.data.grande) || '';
  andarNoDesfazer.set(id, { v: objeto.dados.iv, i });
  if ((MAPA.and || '') === id && $('#mapa')) desenhaMapa();
  return i;
}
const andImagem = () => {
  if (!MAPA.and) return MAPA.img;
  const o = OBJETOS_DA_MESA.m.get(MAPA.and),
    c = andarNoDesfazer.get(MAPA.and);
  if (o && (!c || c.v !== o.dados.iv)) setTimeout(() => baixaAndar(MAPA.and), 0);
  return (c && c.i) || null;
};
async function gravaAndar(objeto, img) {
  const ex = OBJETOS_DA_MESA.m.has(objeto.id),
    linha = { id: objeto.id, sessao: SESSAO.id, tipo: 'andar', dono: usuarioLogado.id, oculto: false, dados: objeto.dados };
  let r;
  try {
    r = ex
      ? await SUPABASE.from('sessao_objs')
          .update({ dados: objeto.dados, ...(img !== undefined ? { grande: img } : {}), atualizado: new Date().toISOString() })
          .eq('id', objeto.id)
      : await SUPABASE.from('sessao_objs').insert({ ...linha, grande: img || null });
  } catch (e) {
    r = { error: e };
  }
  if (r && r.error) {
    erroNoObjeto(r.error);
    return false;
  }
  OBJETOS_DA_MESA.m.set(objeto.id, linha);
  marcaMovimento(objeto.id);
  if (img !== undefined) andarNoDesfazer.set(objeto.id, { v: objeto.dados.iv, i: img || '' });
  mandaParaMesa('obj', { o: linha });
  desenhaObjetos();
  return true;
}
function janelaDeAndares() {
  const lista = andares(),
    n = a => [...MAPA.toks.values()].filter(t => andarDe(t) === a).length,
    li = (id, nome) =>
      `<div class="andl${(MAPA.and || '') === id ? ' on' : ''}">` +
      `<button class="andn" data-a="andvai" data-v="${esc(id)}"><b>${esc(nome)}</b>` +
      `<small>${n(id)} token${n(id) === 1 ? '' : 's'}</small></button>` +
      (id ? `<button class="x" data-a="andapaga" data-v="${esc(id)}" aria-label="Apagar ${esc(nome)}">×</button>` : '') +
      (id
        ? `<button class="btn sm ghost" data-a="andnome" data-v="${esc(id)}">Renomear</button>` +
          `<label class="btn sm ghost" style="cursor:pointer">Imagem` +
          `<input type="file" accept="image/*" data-andimg="${esc(id)}" hidden></label>`
        : '') +
      `<button class="btn sm ghost" data-a="andleva" data-v="${esc(id)}">Trazer o grupo</button></div>`;
  return (
    `<h3>Andares</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">Toque num andar para vê-lo. Cada jogador vê o andar do próprio` +
    ` personagem. Para ligar dois andares com uma escada, use Teleportes: marque a entrada, troque de andar e marque a` +
    ` saída.</p><div style="display:grid;gap:6px">` +
    [...lista]
      .reverse()
      .map(o => li(o.id, o.dados.n))
      .join('') +
    `${li('', 'Térreo')}</div>` +
    `<label class="btn pri" style="cursor:pointer;width:100%;margin-top:12px">Novo andar: escolher a imagem` +
    `<input type="file" accept="image/*" data-andimg="" hidden></label>` +
    `<p class="mute" id="and-st" role="status"` +
    ` style="font-size:13px;margin:8px 0 0">Use imagens do mesmo tamanho do térreo, para as paredes e a grade baterem.</p>` +
    `<div class="row" style="justify-content:flex-end;margin-top:8px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
async function andImagemPreparada(f) {
  let u = await comprimeImagem(f, 2400, 0.82);
  if (u.length > 3300000) u = await comprimeImagem(f, 1800, 0.72);
  if (u.length > 3300000) u = await comprimeImagem(f, 1400, 0.65);
  return u;
}
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.dataset && alvoDoClique.dataset.tkand !== undefined) {
    const token = MAPA.toks.get(alvoDoClique.dataset.tkand);
    if (token) {
      await salvaDadosDoToken(token, { and: alvoDoClique.value || undefined });
      MAPA.sel = null;
      desenhaMapaTokens();
      avisaNaMesa(infoDoToken(token).nome + ' foi para ' + nomeDoAndar(alvoDoClique.value) + '.');
    }
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.andvai !== undefined) {
    vaiAoAndar(alvoDoClique.value);
    return;
  }
  if (!alvoDoClique.dataset || alvoDoClique.dataset.andimg === undefined || !alvoDoClique.files || !alvoDoClique.files[0]) return;
  const elemento = $('#and-st'),
    id = alvoDoClique.dataset.andimg;
  if (elemento) elemento.textContent = 'Preparando a imagem…';
  try {
    const u = await andImagemPreparada(alvoDoClique.files[0]),
      objeto = id && OBJETOS_DA_MESA.m.get(id),
      L = andares(),
      n = L.length + 1;
    if (
      await gravaAndar(
        objeto ? { id, dados: { ...objeto.dados, iv: Date.now() } } : { id: 'an' + uid(), dados: { n: n + 'º andar', ord: n, iv: Date.now() } },
        u
      )
    ) {
      if (!id) vaiAoAndar(andares().slice(-1)[0].id);
      abreJanela(janelaDeAndares());
      desenhaMapa();
    } else if (elemento) elemento.textContent = 'Não foi possível salvar o andar.';
  } catch (err) {
    if (elemento) elemento.textContent = 'Não foi possível usar essa imagem. ' + (err.message || '');
  }
});
