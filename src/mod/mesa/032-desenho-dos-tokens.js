/* ================= DESENHO DOS TOKENS =================
   Cada token no mapa: imagem ou cor, anéis, barra de vida, condições, luz, régua e a atualização de tudo (desenhaMapaTokens).
   Veio da antiga 030-invisibilidade-enxerga.js (separado em 26/12). */
function desenhaAurasDoToken(cel, token, pvis, el) {
  {
    const AU = pvis === 1 || SESSAO.souMestre ? aurasDoToken(token) : [];
    let elemento = el.querySelector('.tkauras');
    if (AU.length) {
      if (!elemento) {
        elemento = document.createElement('div');
        elemento.className = 'tkauras';
        el.prepend(elemento);
      } else if (elemento !== el.firstChild) el.prepend(elemento);
      const m = +gradeDoMapa().m || 1.5,
        s0 = (+token.tam || 1) * cel;
      elemento.innerHTML = AU.map(a => {
        const D = s0 + 2 * (+a.r / m) * cel;
        return (
          `<i style="width:${D}px;height:${D}px;border-color:${esc(a.cor || '#f5c542')};background:${esc(a.cor || '#f5c542')}1f"` +
          ` title="${esc(a.n)} · ${a.r} m"></i>`
        );
      }).join('');
    } else if (elemento) elemento.remove();
  }
}
/* imagem do token (com o enquadramento escolhido) ou, sem imagem, a cor: usado no mapa e na fila do combate */
const imagemDoTokenEstilo = info =>
  info.img
    ? `background-image:url('${info.img}')${info.f && !info.f.tokImg && info.f.foto && info.img === imagemSegura(info.f.foto) ? fotoAntecedenteEstilo(info.f) : info.fotoPos ? fotoAntecedenteEstilo({ fotoPos: info.fotoPos }) : ''}`
    : `background:${esc(info.cor)}`;
function aneisDoTokenHTML(cel, token, info, pv, ini, alv) {
  return (
    (token.dados && Array.isArray(token.dados.aneis) && token.dados.aneis.length
      ? `<span class="tkan" style="box-shadow:` +
        token.dados.aneis
          .slice(0, 3)
          .map((c, k) => `0 0 0 ${(k + 1) * Math.max(2, cel * 0.05)}px ${/^#[0-9a-f]{6}$/i.test(c) ? c : '#fff'}`)
          .join(',') +
        `"></span>`
      : '') +
    (alv ? `<span class="tkalvo${alv === 2 ? ' meu' : ''}"></span>` : '') +
    `<div class="tkr ${anelClasse(info.anel)}" style="${anelVariaveis(info.cor, info.anel)}"><div class="tki" style="` +
    imagemDoTokenEstilo(info) +
    (info.cond.includes('morto') || (pv && pv[0] <= 0) ? ';filter:grayscale(1) brightness(.7)' : '') +
    `">${info.img ? '' : esc(ini)}</div>`
  );
}
function refazLuzSeMudou() {
  {
    const config = configDaLuz(),
      dk = config.on
        ? [
            config.amb,
            MAPA.and || '',
            OBJETOS_DA_MESA.ver,
            MAPA.dinVerJog ? 1 : 0,
            larguraDoMapa(),
            alturaDoMapa(),
            MAPA.meta && MAPA.meta.iv,
            ...luzMeus().map(t => t.x + ',' + t.y + ',' + ((t.dados || {}).ve ?? '') + ',' + ((t.dados || {}).lz ?? ''))
          ].join('|')
        : 'off' + OBJETOS_DA_MESA.ver;
    if (dk !== LUZ_DINAMICA.key) {
      LUZ_DINAMICA.key = dk;
      luzAgenda();
    }
  }
}
/* o token aparece nesta tela? (andar, oculto, invisível, plano, névoa e escuridão) */
function tokenAparece(token) {
  const souMestre = SESSAO.souMestre;
  if ((token.oculto && !souMestre) || andarDe(token) !== (MAPA.and || '')) return false;
  if ((tokenInvisivel(token) && !souMestre && !podeVerInvocacao(token)) || !planoVisivel(token)) {
    if (MAPA.sel === token.id) MAPA.sel = null;
    return false;
  }
  if (souMestre || token.dono === usuarioLogado.id) return true;
  if (nevoaTapa(token.x, token.y)) return false;
  return !MAPA.dinVis || token.membro === usuarioLogado.id || luzVeNoPonto(token.x, token.y) || percebidoAsCegas(token);
}
/* o elemento do token no mapa; cria se for novo */
function elementoDoToken(box, token) {
  const existente = box.querySelector(`[data-tok="${CSS.escape(token.id)}"]`);
  if (existente) return existente;
  const el = document.createElement('div');
  el.className = 'tok nasce'; // sem deslizar: o primeiro lugar não vem do canto da tela
  el.dataset.tok = token.id;
  box.appendChild(el);
  return el;
}
/* o maior fica por baixo, para não esconder os pequenos */
const camadaPeloTamanho = tamanho => (tamanho <= 1 ? 4 : tamanho <= 2 ? 3 : tamanho <= 3 ? 2 : tamanho <= 4 ? 1 : 0);
function barraDeVidaDoTokenHTML(info, soBarra, pv, pct, tipo) {
  return pv
    ? `<span class="tkhp">` +
        `<i style="width:${pct}%;background:${pct <= 25 ? '#c0262d' : pct <= 50 ? '#c77a12' : '#b3263a'}">` +
        `</i>${tipo ? `<i class="tmp" style="width:${tipo}%"></i>` : ''}` +
        (soBarra ? '' : `<b>${pv[0]}/${pv[1]}${info.temp ? ' +' + info.temp : ''}</b>`) +
        `</span>`
    : '';
}
function desenhaToken(box, cel, token) {
  const inv = tokenInvisivel(token),
    pvis = planoVisivel(token),
    pl = planoBase(token);
  const montaria = montariaDe(token);
  if (montaria) montariaSincroniza(token, montaria);
  const info = infoDoToken(token),
    tv = info.imgMont ? Math.max(+token.tam || 1, +(montaria || {}).tam || 1) : +token.tam || 1,
    sz = tv * cel;
  MAPA.tv = MAPA.tv || new Map();
  MAPA.tv.set(token.id, tv);
  const el = elementoDoToken(box, token);
  const ver = info.pub || podeMexerNoToken(token),
    soBarra = !ver && !!(token.dados && token.dados.barra),
    pv = ver || soBarra ? info.pv : null,
    pct = pv ? Math.max(0, Math.min(100, (pv[0] / Math.max(1, pv[1])) * 100)) : null,
    tipo = pv && info.temp ? Math.min(100, (info.temp / Math.max(1, pv[1])) * 100) : 0,
    ini = (info.nome || '?')
      .trim()
      .split(/\s+/)
      .map(w => w[0] || '')
      .join('')
      .slice(0, 2)
      .toUpperCase();
  const cds = info.cond.map(k => CONDICOES.find(c => c[0] === k)).filter(Boolean),
    cRing = condicaoAneis(token.id, cds, info.exa, sz),
    alv = alvoTem(token);
  const html =
    `${aneisDoTokenHTML(cel, token, info, pv, ini, alv)}` +
    `</div>${cRing.h}${barraDeVidaDoTokenHTML(info, soBarra, pv, pct, tipo)}` +
    (ver && info.ca != null && !isNaN(info.ca) ? `<span class="tkca">${info.ca}</span>` : '') +
    (alturaDe(token) ? `<span class="tkalt" title="Altura">↑${textoEmMetros(alturaDe(token))}</span>` : '') +
    (info.mont && !info.imgMont ? `<span class="tkmont" title="Montado">♞</span>` : '') +
    `<span class="tkn"` +
    (cRing.ext ? ` style="margin-top:${Math.round(cRing.ext)}px"` : '') +
    `>${token.dados && token.dados.trava ? '🔒 ' : ''}${esc(info.nome)}${token.oculto ? ' (oculto)' : ''}${inv && !SESSAO.souMestre && !tokenEhMeu(token) ? ' 👁' : ''}${pl !== 'material' ? ' ' + nomeDoPlano(pl)[2] : ''}` +
    `</span>`;
  if (el._h !== html) {
    el.innerHTML = html;
    el._h = html;
  }
  el.style.width = el.style.height = sz + 'px';
  el.style.zIndex = info.mont ? 6 : camadaPeloTamanho(+token.tam || 1);
  const cavaleiro = info.cav && MAPA.toks.get(info.cav);
  el.classList.toggle('montH', !!(cavaleiro && montariaImagemDe(cavaleiro)));
  el.style.fontSize = Math.max(9, cel * 0.2) + 'px';
  el.classList.toggle('oc', !!token.oculto);
  /* Cyberpunk: anel da NET em quem está conectado e ícone de terminal no ponto de acesso */
  el.classList.toggle('netlig', !!(token.dados && token.dados.net));
  el.classList.toggle('netponto', !!(token.dados && token.dados.netp));
  el.classList.toggle('invis', inv);
  desenhaAurasDoToken(cel, token, pvis, el);
  el.dataset.plano = pl;
  el.classList.toggle('outrop', pvis === 2);
  el.classList.toggle('hpb', !!pv);
  el.classList.toggle('vez', ehAVezDoToken(token));
  marcaDeFerido(el, token, info);
  marcaDaMira(el, token);
  el.classList.toggle('naarea', !!(MAPA.naArea && MAPA.naArea.has(token.id)));
  el.classList.toggle('sel', MAPA.sel === token.id);
  el.classList.toggle('msel', !!(MAPA.msel && MAPA.msel.has('tk:' + token.id)));
  el.classList.toggle('meu', podeMexerNoToken(token));
  el.setAttribute('aria-label', info.nome + (el.classList.contains('ferido') ? ', muito ferido' : ''));
  posicionaToken(token, el);
}
function desenhaMapaTokens() {
  if (typeof cpNetMesaRepinta === 'function') cpNetMesaRepinta();
  const box = $('#mapaToks');
  if (!box) {
    return;
  }
  cuidaDosAlvosMarcados(); // mod/mesa/055
  redesenhaDescanso(); // a vida de quem descansou chega depois da resposta (174)
  desenhaGuiaDaMesa();
  andAuto();
  if (iniciativaLigada() && !MAPA.iniAg) {
    MAPA.iniAg = true;
    setTimeout(() => {
      MAPA.iniAg = false;
      desenhaIniciativa();
      desenhaSalvaguardas();
    }, 0);
  }
  const cel = tamanhoDaCelula(),
    vivos = new Set();
  refazLuzSeMudou();
  MAPA.toks.forEach(token => {
    if (!tokenAparece(token)) return;
    vivos.add(token.id);
    desenhaToken(box, cel, token);
  });
  box.querySelectorAll('.tok').forEach(el => {
    if (!vivos.has(el.dataset.tok)) el.remove();
  });
  desenhaPresencas(box, cel); // quem eu sinto e não vejo (225)
  confereOcultos(); // quem os jogadores sentiriam (226)
  desenhaPainelDoToken();
  montariaVigia();
  montariaDevolvePv(); // o dano da montaria volta para a ficha (156)
  acompanhaChegada();
  agendaAparencias();
}
function posicionaToken(token, el) {
  {
    const montaria = montariaDe(token);
    if (montaria) montariaSincroniza(token, montaria);
    const r = cavaleiroDe(token);
    if (r && r !== montaria) {
      montariaSincroniza(r, token);
      posicionaToken(r);
    }
  }
  el = el || document.querySelector(`#mapaToks [data-tok="${CSS.escape(token.id)}"]`);
  if (!el) return;
  const s = ((MAPA.tv && MAPA.tv.get(token.id)) || +token.tam || 1) * tamanhoDaCelula();
  el.style.transform = `translate(${token.x - s / 2}px,${token.y - s / 2}px)`;
  if (el.classList.contains('nasce')) requestAnimationFrame(() => el.classList.remove('nasce'));
  if (MAPA.sel === token.id) requestAnimationFrame(posicionaPainelDoToken);
}
function encaixaNaGrade(token) {
  const grade = gradeDoMapa();
  if (!grade.on || !gradeImantada() || MAPA.altSnap) return;
  const celula = tamanhoDaCelula(),
    n = +token.tam || 1,
    ox = +grade.ox || 0,
    oy = +grade.oy || 0,
    off = n < 1 || Math.round(n) % 2 ? celula / 2 : 0;
  token.x = ox + Math.round((token.x - ox - off) / celula) * celula + off;
  token.y = oy + Math.round((token.y - oy - off) / celula) * celula + off;
}
function desenhaMapaRegua() {
  const elemento = $('#mapaRegua');
  if (!elemento) return;
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    grade = gradeDoMapa(),
    celula = tamanhoDaCelula(),
    zoom = MAPA.vw.z || 1;
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  const lista = [];
  if (MAPA.rg) lista.push({ ...MAPA.rg, eu: 1 });
  const arraste = linhaDoArraste(); // 107-caminho-do-token.js
  if (arraste) lista.push(arraste);
  Object.values(MAPA.rgOut).forEach(x => {
    if (x && (x.pts || x.a) && x.b) lista.push(x);
  });
  const meuDesl = (() => {
    const F_ = fichaDoMembro(usuarioLogado && usuarioLogado.id);
    return F_.c ? (F_.f && ehCpr(F_.f) ? F_.c.at.mov * 2 : +F_.c.desl || 0) : 0;
  })();
  elemento.innerHTML = lista
    .map(regua => {
      const pontos = [...(regua.pts || [regua.a]), regua.b];
      let quadrados = 0;
      for (let i = 1; i < pontos.length; i++)
        quadrados += Math.round(Math.max(Math.abs(pontos[i].x - pontos[i - 1].x), Math.abs(pontos[i].y - pontos[i - 1].y)) / celula);
      const mt = quadrados * (+grade.m || 1.5),
        m = String(Math.round(mt * 10) / 10).replace('.', ','),
        fs = 15 / zoom,
        passou = regua.eu && meuDesl && mt > meuDesl + 0.01,
        cor = regua.cor || (regua.eu ? (passou ? '#f87171' : '#f5c542') : '#7dd3fc');
      return (
        `<polyline points="${pontos.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${cor}" stroke-width="${3 / zoom}"` +
        ` stroke-dasharray="${9 / zoom} ${6 / zoom}" stroke-linecap="round" stroke-linejoin="round"/>` +
        pontos.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${(i === 0 || i === pontos.length - 1 ? 5 : 3.5) / zoom}" fill="${cor}"/>`).join('') +
        (regua.rotulo
          ? rotuloDoArrasteSVG(regua, zoom)
          : `<text x="${regua.b.x + 12 / zoom}" y="${regua.b.y - 12 / zoom}" font-size="${fs}" fill="#fff" stroke="#000"` +
            ` stroke-width="${3.5 / zoom}" paint-order="stroke" font-family="system-ui,sans-serif"` +
            ` font-weight="800">${quadrados} ${quadrados === 1 ? 'quadrado' : 'quadrados'} · ${m} m` +
            (regua.eu && meuDesl ? ' de ' + String(meuDesl).replace('.', ',') + ' m' : '') +
            `${regua.n && !regua.eu ? ' · ' + esc(regua.n) : ''}</text>`) +
        (regua.eu && regua.fim && pontos.length
          ? `<text x="${regua.b.x + 12 / zoom}" y="${regua.b.y + 8 / zoom}" font-size="${11 / zoom}" fill="#fff" stroke="#000"` +
            ` stroke-width="${3 / zoom}" paint-order="stroke"` +
            ` font-family="system-ui,sans-serif">arraste do ponto final para continuar</text>`
          : '')
      );
    })
    .join('');
}
