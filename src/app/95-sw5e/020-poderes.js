/* ================= SW5e: PODERES NA FICHA =================
   A ficha de SW5e usa a aba de magias do D&D (lista, catálogo, conjurar, rolagens, mesa) com três trocas:
   - no lugar dos espaços de magia, o quadro de pontos de Força e de Tecnologia (swPontosHTML);
   - conjurar gasta círculo + 1 pontos e permite potencializar até o círculo máximo (swOpcoesPontos, swGastaPontos);
   - CD e ataque saem do atributo da escola do poder: SAB na luz, CAR na sombra, SAB ou CAR nos universais, INT na
     tecnologia (swAtributos).
   Os números vêm de swPoderesCalcula (10-nucleo/025-sw5e-conteudo.js), que fica em calc(f).swp.
   Na ficha: f.swPts {forca, tec} = pontos gastos; f.swAlto {forca:[círculos], tec:[...]} = círculos altos já usados desde o
   descanso longo; f.swUni = atributo dos poderes universais; f.swAtr = atributo que soma nos pontos de Força. */

const SW_NOME_TIPO = { forca: 'Força', tec: 'Tecnologia' };

/* tipo (forca/tec) de um poder da ficha, pela escola da definição */
function swTipoDoPoder(f, sp) {
  const d = magiaDoCatalogo(f, sp.nome);
  return d && d.swTipo ? d.swTipo : d && d.esc === 'Tecnologia' ? 'tec' : 'forca';
}

/* CD e ataque de um poder; devolve null se a ficha não conjura esse tipo (aí vale o cálculo normal do motor) */
function swAtributos(ficha, contas, magia) {
  const P = contas.swp;
  if (!P) return null;
  const magiaDoLivro = magiaDoCatalogo(ficha, magia.nome),
    tipo = swTipoDoPoder(ficha, magia),
    T = P[tipo];
  if (!T) return null;
  const esc = magiaDoLivro && T.escolas[magiaDoLivro.esc] ? magiaDoLivro.esc : Object.keys(T.escolas)[0],
    x = T.escolas[esc];
  return { ab: x.atr, md: contas.m[x.atr], dc: x.cd, atk: x.atk, adv: false };
}

/* quadro de pontos da aba Poderes */
function swPontosHTML(ficha, c) {
  const P = c.swp;
  if (!P) return '';
  const tipos = Object.keys(P);
  if (!tipos.length)
    return (
      `<div class="info" style="margin-bottom:12px">Esta ficha não conjura poderes ainda. Consulares, Guardiões e Sentinelas usam a Força;` +
      ` Engenheiros e Batedores (a partir do 2º nível), a Tecnologia. Alguns arquétipos também conjuram.</div>`
    );
  const conhecidos = tipo =>
    ficha.magias.filter(m => {
      const d = magiaDoCatalogo(ficha, m.nome);
      return d && d.swTipo === tipo;
    }).length;
  return (
    `<div class="cols swpts">` +
    tipos
      .map(tipo => {
        const T = P[tipo],
          nome = SW_NOME_TIPO[tipo],
          nk = conhecidos(tipo);
        const escolas = Object.entries(T.escolas)
          .map(([e, x]) => `<div class="stat"><small>${e} · ${SIGLA_DO_ATRIBUTO[x.atr]}</small><b>CD ${x.cd} · ${x.atk >= 0 ? '+' : ''}${x.atk}</b></div>`)
          .join('');
        const altos = [];
        for (let n = T.limite; n <= T.circuloMax; n++)
          altos.push(
            `<span class="chip${T.altos.includes(n) ? ' on' : ''}" title="${T.altos.includes(n) ? 'Já usado: volta no descanso longo' : 'Disponível'}">${n}º</span>`
          );
        return (
          `<div class="card"><h3>Pontos de ${nome}</h3>
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">
        <button` +
          ` class="btn sm" data-a="swpts" data-k="${tipo}" data-v="1" aria-label="Gastar 1 ponto de ${nome}">−</button>
        <b class="swptsn"` +
          ` style="font-size:28px;min-width:90px;text-align:center">${T.resta}<span class="mute" style="font-size:16px">/${T.max}</span>` +
          (`</b>
        <button class="btn sm" data-a="swpts" data-k="${tipo}" data-v="-1" aria-label="Recuperar 1 ponto de ${nome}">+</button>
` +
            `        <span class="mute" style="font-size:14px">volta no descanso ${tipo === 'tec' ? 'curto ou longo' : 'longo'}</span>`) +
          (`</div>
      <div class="mini" style="margin-top:10px">${escolas}</div>
      <p style="margin:10px 0 0;font-size:14px">Círculo máximo` +
            ` <b>${T.circuloMax}º</b> · conhecidos <b style="color:${nk > T.conhecidos ? 'var(--acc)' : 'inherit'}">${nk}/${T.conhecidos}</b> · um` +
            (` poder de círculo N custa N + 1 pontos</p>
      ` +
              (altos.length
                ? `<p style="margin:6px 0 0;font-size:14px">Uma vez por descanso longo: <span class="chips" style="display:inline-flex">${altos.join('')}</span></p>`
                : '') +
              `
`) +
            (`      ` +
              (tipo === 'forca'
                ? `<div class="row" style="gap:12px;flex-wrap:wrap;margin-top:10px;font-size:14px">
        <label class="row" style="gap:6px;margin:0">Universais` +
                  (` com <select data-swset="swUni" style="width:auto;min-height:36px">` +
                    ['sab', 'car']
                      .map(a => `<option value="${a}"${T.escolas.Universal.atr === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`)
                      .join('') +
                    `</select>`) +
                  (`</label>
        <label class="row" style="gap:6px;margin:0">Pontos somam <select data-swset="swAtr" style="width:auto;min-height:36px">` +
                    ['sab', 'car'].map(a => `<option value="${a}"${T.atrPontos === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
                    `</select>`) +
                  `</label></div>`
                : '') +
              `
`) +
            `    </div>`)
        );
      })
      .join('') +
    `</div>`
  );
}

/* botões do menu "Conjurar": um por círculo, do círculo do poder até o máximo (potencializar) */
function swOpcoesPontos(ficha, c, i, nv) {
  const P = c.swp;
  if (!P) return [];
  const sp = ficha.magias[i],
    tipo = swTipoDoPoder(ficha, sp),
    T = P[tipo];
  if (!T) return [`<span class="mute">Esta ficha não conjura poderes de ${SW_NOME_TIPO[tipo]}.</span>`];
  const op = [];
  for (let n = nv; n <= T.circuloMax; n++) {
    const custo = n + 1,
      usado = n >= T.limite && T.altos.includes(n),
      pode = T.resta >= custo && !usado;
    op.push(
      `<button class="btn${n === nv ? ' pri' : ''}" data-a="docast" data-v="${i}" data-k="pontos" data-l="${n}" ${pode ? '' : 'disabled'} title="` +
        (usado ? 'Círculo alto já usado: volta no descanso longo' : '') +
        `">${n}º` +
        ` círculo <span style="opacity:.8">(${custo} pts)</span>` +
        `</button>`
    );
  }
  if (nv > T.circuloMax) op.push(`<span class="mute">Acima do seu círculo máximo (${T.circuloMax}º).</span>`);
  return op;
}

/* gasta os pontos ao conjurar; devolve false se não der (sem pontos ou círculo alto já usado) */
/* para a mesa (Preparar, magia no lugar do ataque de oportunidade): o círculo mais baixo que os pontos ainda pagam, como
   magiaMaisBarata faz com os espaços de magia no D&D */
function swPoderBarato(f, contas, i, nv) {
  const sp = f.magias[i],
    tipo = swTipoDoPoder(f, sp),
    T = contas.swp && contas.swp[tipo];
  if (!T) return null;
  for (let n = nv; n <= T.circuloMax; n++) {
    const custo = n + 1,
      altoJaUsado = n >= T.limite && T.altos.includes(n);
    if (T.resta >= custo && !altoJaUsado) return { i, modo: 'pontos', lv: n, tx: `${custo} pts de ${SW_NOME_TIPO[tipo]}` };
  }
  return null;
}
function swGastaPontos(ficha, c, magia, nivel) {
  const P = c.swp,
    tipo = swTipoDoPoder(ficha, magia),
    T = P && P[tipo];
  if (!T) return false;
  const custo = nivel + 1;
  if (T.resta < custo) {
    mostraRolagem({ label: magia.nome, total: '—', det: `Faltam pontos de ${SW_NOME_TIPO[tipo]}: precisa de ${custo}, tem ${T.resta}.` });
    return false;
  }
  if (nivel >= T.limite && T.altos.includes(nivel)) {
    mostraRolagem({ label: magia.nome, total: '—', det: `O ${nivel}º círculo só pode ser usado uma vez por descanso longo.` });
    return false;
  }
  ficha.swPts = { ...(ficha.swPts || {}), [tipo]: T.usados + custo };
  if (nivel >= T.limite) ficha.swAlto = { ...(ficha.swAlto || {}), [tipo]: [...T.altos, nivel] };
  return true;
}

/* descansos: o longo devolve tudo; o curto devolve os pontos de Tecnologia */
function swDescanso(ficha, qual) {
  if (!ehSw(ficha)) return;
  if (qual === 'longo') {
    ficha.swPts = {};
    ficha.swAlto = {};
    return;
  }
  ficha.swPts = { ...(ficha.swPts || {}), tec: 0 };
}

document.addEventListener('change', evento => {
  const k = evento.target.dataset && evento.target.dataset.swset;
  if (!k || !['swUni', 'swAtr'].includes(k)) return;
  mudaFicha(f => {
    f[k] = evento.target.value;
  });
});

Object.assign(act, {
  /* − gasta um ponto, + devolve um (ajuste à mão) */
  swpts(b) {
    const tipo = b.dataset.k,
      d = +b.dataset.v;
    mudaFicha(ficha => {
      const T = (calcula(ficha).swp || {})[tipo];
      if (!T) return;
      ficha.swPts = { ...(ficha.swPts || {}), [tipo]: Math.max(0, Math.min(T.max, T.usados + d)) };
    });
  }
});

/* classe da ficha que conjura poderes (para o catálogo abrir já filtrado nela) */
function swClasseConjuradora(f) {
  const cl = (f.classes || []).find(x => swProgressao(x, 'forca') !== 'none' || swProgressao(x, 'tec') !== 'none');
  return cl ? cl.c : '';
}
