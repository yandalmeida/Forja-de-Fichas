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
  if (SW_NOME_TIPO[sp.swPaga]) return sp.swPaga; // aprendido por um arquétipo que o conjura com os pontos do outro tipo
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
  const esc = magiaDoLivro && T.escolas[magiaDoLivro.esc] ? magiaDoLivro.esc : T.escolas.Universal ? 'Universal' : Object.keys(T.escolas)[0],
    x = T.escolas[esc];
  return { ab: x.atr, md: contas.m[x.atr], dc: x.cd, atk: x.atk, adv: false };
}

/* quadro de pontos da aba Poderes */
function swPontosHTML(ficha, c) {
  const poderes = c.swp;
  if (!poderes) return '';
  const tipos = Object.keys(poderes);
  if (!tipos.length)
    return (
      `<div class="info" style="margin-bottom:12px">Esta ficha não conjura poderes ainda. Consulares, Guardiões e Sentinelas` +
      ` usam a Força; Engenheiros e Batedores (a partir do 2º nível), a Tecnologia. Alguns arquétipos também conjuram.</div>`
    );
  const conhecidos = tipo =>
    ficha.magias.filter(m => {
      const d = magiaDoCatalogo(ficha, m.nome);
      return d && d.swTipo === tipo && !m.aExtra; // os de talento, arquétipo e espécie não contam no limite
    }).length;
  return (
    `<div class="cols swpts">` +
    tipos
      .map(tipo => {
        const conta = poderes[tipo],
          nome = SW_NOME_TIPO[tipo],
          nk = conhecidos(tipo);
        const escolas = Object.entries(conta.escolas)
          .map(([e, x]) => `<div class="stat"><small>${e} · ${SIGLA_DO_ATRIBUTO[x.atr]}</small><b>CD ${x.cd} · ${x.atk >= 0 ? '+' : ''}${x.atk}</b></div>`)
          .join('');
        const altos = [];
        for (let n = conta.limite; n <= conta.circuloMax; n++)
          altos.push(
            `<span class="chip${conta.altos.includes(n) ? ' on' : ''}" title="` +
              (conta.altos.includes(n) ? 'Já usado: volta no descanso longo' : 'Disponível') +
              `">${n}º</span>`
          );
        return (
          `<div class="card"><h3>Pontos de ${nome}</h3>\n      ` +
          `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">\n        ` +
          `<button class="btn sm" data-a="swpts" data-k="${tipo}" data-v="1"` +
          ` aria-label="Gastar 1 ponto de ${nome}">−</button>\n        ` +
          `<b class="swptsn" style="font-size:28px;min-width:90px;text-align:center">${conta.resta}` +
          `<span class="mute" style="font-size:16px">/${conta.max}</span></b>\n        ` +
          `<button class="btn sm" data-a="swpts" data-k="${tipo}" data-v="-1"` +
          ` aria-label="Recuperar 1 ponto de ${nome}">+</button>\n        ` +
          `<span class="mute" style="font-size:14px">volta no descanso ${tipo === 'tec' ? 'curto ou longo' : 'longo'}</span>` +
          `</div>\n      <div class="mini" style="margin-top:10px">${escolas}</div>\n      ` +
          `<p style="margin:10px 0 0;font-size:14px">Círculo máximo <b>${conta.circuloMax}º</b> · conhecidos ` +
          `<b style="color:${nk > conta.conhecidos ? 'var(--acc)' : 'inherit'}">${nk}/${conta.conhecidos}` +
          `</b> · um poder de círculo N custa N + 1 pontos</p>\n      ` +
          (altos.length
            ? `<p style="margin:6px 0 0;font-size:14px">Uma vez por descanso longo: ` +
              `<span class="chips" style="display:inline-flex">${altos.join('')}</span></p>`
            : '') +
          `\n      ` +
          (tipo === 'forca'
            ? `<div class="row" style="gap:12px;flex-wrap:wrap;margin-top:10px;font-size:14px">\n        ` +
              `<label class="row" style="gap:6px;margin:0">Universais com ` +
              `<select data-swset="swUni" style="width:auto;min-height:36px">` +
              ['sab', 'car'].map(a => `<option value="${a}"${conta.escolas.Universal.atr === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
              `</select></label>\n        <label class="row" style="gap:6px;margin:0">Pontos somam ` +
              `<select data-swset="swAtr" style="width:auto;min-height:36px">` +
              ['sab', 'car'].map(a => `<option value="${a}"${conta.atrPontos === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
              `</select></label></div>`
            : '') +
          `\n    </div>`
        );
      })
      .join('') +
    `</div>`
  );
}

/* Voto do Devoto (monge): o poder custa pontos de foco iguais ao círculo */
const swFocoDaFicha = (ficha, c) => recursosDaFicha(ficha, c).find(r => /foco/i.test(r.n));
function swOpcaoDeFoco(ficha, c, i, nv) {
  const foco = swFocoDaFicha(ficha, c);
  if (!foco) return [];
  const resta = foco.max - (+(ficha.res || {})[foco.id] || 0);
  const circuloMax = porNivel([
    [1, 1],
    [7, 2],
    [13, 3],
    [17, 4]
  ])(nivelNaClasse(ficha, 'sw_monge'));
  const opcoes = [];
  for (let n = nv; n <= circuloMax; n++) {
    const jaUsado = n >= 4 && ((ficha.swAlto || {}).foco || []).includes(n); // o de 4º círculo: um por descanso longo
    opcoes.push(
      `<button class="btn${n === nv ? ' pri' : ''}" data-a="docast" data-v="${i}" data-k="pontos" data-l="${n}" ${resta >= n && !jaUsado ? '' : 'disabled'}>` +
        `${n}º círculo <span style="opacity:.8">(${n} de foco, tem ${resta})</span></button>`
    );
  }
  return opcoes;
}
/* botões do menu "Conjurar": um por círculo, do círculo do poder até o máximo (potencializar) */
function swOpcoesPontos(ficha, c, i, nv) {
  const P = c.swp;
  if (!P) return [];
  const sp = ficha.magias[i];
  if (sp.swPaga === 'foco') return swOpcaoDeFoco(ficha, c, i, nv);
  const usoLivre = sp.usos && !P[swTipoDoPoder(ficha, sp)]; // de talento, numa ficha que não conjura: só o uso por descanso
  if (usoLivre) return [];
  const tipo = swTipoDoPoder(ficha, sp),
    conta = P[tipo];
  if (!conta) return [`<span class="mute">Esta ficha não conjura poderes de ${SW_NOME_TIPO[tipo]}.</span>`];
  const op = [];
  for (let n = nv; n <= conta.circuloMax; n++) {
    const custo = n + 1,
      usado = n >= conta.limite && conta.altos.includes(n),
      pode = conta.resta >= custo && !usado;
    op.push(
      `<button class="btn${n === nv ? ' pri' : ''}" data-a="docast" data-v="${i}" data-k="pontos"` +
        ` data-l="${n}" ${pode ? '' : 'disabled'} title="` +
        (usado ? 'Círculo alto já usado: volta no descanso longo' : '') +
        `">${n}º círculo <span style="opacity:.8">(${custo} pts)</span></button>`
    );
  }
  if (nv > conta.circuloMax) op.push(`<span class="mute">Acima do seu círculo máximo (${conta.circuloMax}º).</span>`);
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
  if (magia.swPaga === 'foco') {
    const foco = swFocoDaFicha(ficha, c);
    const usados = foco ? +(ficha.res || {})[foco.id] || 0 : 0;
    if (!foco || foco.max - usados < nivel) return false;
    ficha.res = { ...ficha.res, [foco.id]: usados + nivel };
    if (nivel >= 4) ficha.swAlto = { ...ficha.swAlto, foco: [...((ficha.swAlto || {}).foco || []), nivel] };
    return true;
  }
  const P = c.swp,
    tipo = swTipoDoPoder(ficha, magia),
    conta = P && P[tipo];
  if (!conta) return false;
  const custo = nivel + 1;
  if (conta.resta < custo) {
    mostraRolagem({ label: magia.nome, total: '—', det: `Faltam pontos de ${SW_NOME_TIPO[tipo]}: precisa de ${custo}, tem ${conta.resta}.` });
    return false;
  }
  if (nivel >= conta.limite && conta.altos.includes(nivel)) {
    mostraRolagem({ label: magia.nome, total: '—', det: `O ${nivel}º círculo só pode ser usado uma vez por descanso longo.` });
    return false;
  }
  ficha.swPts = { ...(ficha.swPts || {}), [tipo]: conta.usados + custo };
  if (nivel >= conta.limite) ficha.swAlto = { ...(ficha.swAlto || {}), [tipo]: [...conta.altos, nivel] };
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
