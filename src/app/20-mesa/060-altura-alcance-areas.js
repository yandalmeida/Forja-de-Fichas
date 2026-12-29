/* o espaço que o token ocupa. Montado, o cavaleiro vale em qualquer quadrado da montaria (resposta oficial de Jeremy Crawford, 08/11/2017): o alcance
   dele conta da borda dela, e quem alcança a montaria alcança também o cavaleiro. No Cyberpunk a "montaria" é um veículo, com regra própria */
const corpoDe = token => (token.dados && token.dados.mont && !(SESSAO && mesaEhCyberpunk(SESSAO)) && montariaDe(token)) || token;
/* montado, a altura é a da montaria: ela é que voa */
const alturaDe = o => {
  const corpo = corpoDe(o);
  return +(corpo.alt ?? (corpo.dados || {}).alt) || 0;
};
const quadradosEntre = (umToken, outroToken) => {
  const a = corpoDe(umToken),
    b = corpoDe(outroToken);
  if (a.dados && b.dados && andarDe(a) !== andarDe(b)) return 9999;
  const h = Math.max(
      0,
      Math.round(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / tamanhoDaCelula() - (Math.max(1, +a.tam || 1) + Math.max(1, +b.tam || 1)) / 2 + 1)
    ),
    A_ = alturaDe(a),
    B_ = alturaDe(b);
  if (A_ === B_) return h;
  return Math.max(h, Math.ceil(Math.abs(A_ - B_) / (+gradeDoMapa().m || 1.5) - 0.01) - Math.max(1, +(A_ < B_ ? a : b).tam || 1) + 1);
};
const metrosEntre = (a, b) => quadradosEntre(a, b) * (+gradeDoMapa().m || 1.5);
function rodada1() {
  const I = objetoDaIniciativa();
  return !!(I && I.dados && I.dados.on && (+I.dados.r || 1) === 1);
}
/* tp, tps, tn, tk e tkn guardam um ou mais atributos ('int sab car'); vpe e dpe, as perícias com vantagem e com desvantagem */
const estaNaLista = (lista, valor) => !!valor && !!lista && String(lista).split(' ').includes(valor);
function vantagemNoTeste(token, tipo, at, pericia) {
  const conta = { v: [], d: [], pen: 0, falha: '', dd: [] };
  if (!SESSAO || !token) return conta;
  if (tipo === 'sv')
    efeitosDoToken(token).forEach(e => {
      if (e.ds) conta.dd.push([e.ds, e.n]);
    });
  if (tipo === 'chk')
    efeitosDoToken(token).forEach(e => {
      if (e.dk) conta.dd.push([e.dk, e.n]); // dado nos testes (Orientação)
    });
  if (!regraLigada('van')) return conta;
  const condicoes = condicoesDe(token),
    r14 = regraDe(token) === '2014',
    x = exaustaoDe(token);
  if (x) {
    if (!r14) conta.pen -= 2 * x;
    else if (tipo === 'sv' ? x >= 3 : x >= 1) conta.d.push('Exausto ' + x);
  }
  if (at === 'car' && (tipo === 'sv' || tipo === 'chk') && window.auraDoJuramento && window.auraDoJuramento(token, 'ordenacao'))
    conta.d.push('Aura de Autoridade');
  if (tipo === 'sv') {
    if (at === 'for' || at === 'des') {
      const k = ['atordoado', 'paralisado', 'petrificado', 'inconsciente'].find(k => condicoes.includes(k));
      if (k) conta.falha = nomeDaCondicao(k);
    }
    if (at === 'des') {
      if (condicoes.includes('contido')) conta.d.push('Contido');
      if (idDoTurnoAtual(token) && economiaDe(token).esq && !incapacitadoPor(token) && deslocamentoDe(token).v > 0) conta.v.push('Esquivando');
    }
    efeitosDoToken(token).forEach(e => {
      if (+e.sm > 0 || estaNaLista(e.tps, at) || estaNaLista(e.tp, at)) conta.v.push(e.n);
      if (+e.sm < 0 || estaNaLista(e.tn, at)) conta.d.push(e.n);
    });
  } else {
    ['amedrontado', 'envenenado'].forEach(k => {
      if (condicoes.includes(k)) conta.d.push(nomeDaCondicao(k));
    });
    // a iniciativa é um teste de Destreza. tk e tkn valem só nos testes (Aprimorar Atributo, Bruxaria), não nas salvaguardas
    const atributo = tipo === 'ini' ? 'des' : at;
    efeitosDoToken(token).forEach(e => {
      if ([e.tp, e.tk].some(lista => estaNaLista(lista, atributo)) || estaNaLista(e.vpe, pericia)) conta.v.push(e.n);
      if ([e.tn, e.tkn].some(lista => estaNaLista(lista, atributo)) || estaNaLista(e.dpe, pericia)) conta.d.push(e.n);
    });
    if (tipo === 'ini' && !r14) {
      if (condicoes.includes('invisivel')) conta.v.push('Invisível');
      if (incapacitadoPor(token)) conta.d.push(nomeDaCondicao(incapacitadoPor(token)));
    }
  }
  return conta;
}
/* Sorte do Bêbado (mod/ficha/246): a próxima rolagem com desvantagem fica sem ela. Some depois da rolagem toda, com todos os alvos */
function ficaComDesvantagem(tem) {
  if (!tem || !COMBATE.anulaDesvantagem) return tem;
  setTimeout(() => (COMBATE.anulaDesvantagem = false), 0);
  return false;
}
const juntaVantagem = (A_, adv, dis) => {
  const a = adv || A_.v.length > 0,
    d = ficaComDesvantagem(dis || A_.d.length > 0);
  return a && d ? 0 : a ? 1 : d ? -1 : 0;
};
const textoDaVantagem = A_ =>
  [
    A_.v.length ? '▲ ' + A_.v.map(esc).join(', ') : '',
    A_.d.length ? '▼ ' + A_.d.map(esc).join(', ') : '',
    A_.v.length && A_.d.length ? 'se anulam' : '',
    A_.pen ? 'exaustão ' + A_.pen : '',
    A_.cob ? '🧱 ' + (A_.cob === 5 ? 'três quartos de cobertura' : 'meia cobertura') + ' (+' + A_.cob + ' CA)' : '',
    A_.cobS ? '🧱 ' + (A_.cobS === 5 ? 'três quartos de cobertura' : 'meia cobertura') + ' (+' + A_.cobS + ')' : '',
    A_.av ? `<b style="color:#f59e0b">⚠ ${esc(A_.av)}</b>` : ''
  ]
    .filter(Boolean)
    .join(' · ');
/* junta os extras de um teste da ficha ou de um monstro com as condições do token */
function comVantagem(t, tipo, at, base) {
  const A_ = vantagemNoTeste(t, tipo, at, (base || {}).pericia);
  base = base || {};
  return {
    ...base,
    // teste ou salvaguarda rolados na ficha também podem levar o Presságio de um adivinho (10-nucleo/092)
    ...(t && t.id && (tipo === 'chk' || tipo === 'sv') ? { presDe: t.id } : {}),
    adv: !!base.adv || A_.v.length > 0,
    dis: !!base.dis || A_.d.length > 0,
    pen: A_.pen,
    dd: A_.dd,
    vtxt: textoDaVantagem(A_) + (A_.falha ? `${textoDaVantagem(A_) ? ' · ' : ''}<b style="color:var(--acc)">falha automática (${esc(A_.falha)})</b>` : '')
  };
}
/* frases de características e traços como "Imune a enfeitiçado". Só valem as que não dependem de ativar algo; "em fúria" vale com a fúria ligada */
const CONDICOES_NO_TEXTO = {
  amedrontado: /amedrontad|\bmedo\b/,
  agarrado: /agarrad/,
  atordoado: /atordoad|atordoamento/,
  caido: /\bcaid/,
  cego: /\bceg[oa]|cegueira/,
  contido: /\bcontid|impedid/,
  enfeiticado: /enfeiticad/,
  envenenado: /envenenad|(?<!dano de )\bvenenos?\b/,
  exausto: /exaust/,
  incapacitado: /incapacitad/,
  paralisado: /paralisad/,
  petrificado: /petrificad/,
  surdo: /\bsurd/
};
function condicaoImunidadeTexto(nome, tx, fur) {
  const busca = tiraAcentos(tx || ''),
    achadas = [];
  if (/forma selvagem|\bassume|se transforma|transformad|\bvira\b|invoca|\bao usar\b|\bescolha uma\b|petiscos/.test(busca)) return achadas;
  busca.split(/[.;]/).forEach(s => {
    const m = s.match(/\bimunes? (?:a|ao|aos|as) (.*)/) || s.match(/^(?:\s*em furia,?)?\s*(?:voce )?nao pode (?:ser|ficar) (.*)/);
    if (
      !m ||
      /aliados|\bquem\b|nao afeta|criatura|\balvo|inimig|ingerid(?!.*condicao)[^,]*$|\bminutos?\b|\bacao\b|\breacao\b|\bfica\b|se tornam/.test(s) ||
      (/\bem furia\b/.test(s) && !fur)
    )
      return;
    for (const k in CONDICOES_NO_TEXTO) if (CONDICOES_NO_TEXTO[k].test(m[1])) achadas.push([k, nome]);
  });
  return achadas;
}
const imunidadesEmCache = {};
function condicaoImunidadeFicha(ficha) {
  const fur = !!(ficha.dmgX || {}).furia,
    nivel = nivelDaFicha(ficha),
    chave = (ficha.updatedAt || 0) + '|' + nivel + '|' + ficha.especie + fur + (ficha.tl || []).length + (ficha.feats || []).length;
  if (imunidadesEmCache[ficha.id] && imunidadesEmCache[ficha.id].k === chave) return imunidadesEmCache[ficha.id].v;
  const imunidades = {},
    p = L =>
      L.forEach(([c, n]) => {
        if (!imunidades[c]) imunidades[c] = n;
      });
  try {
    ((tracosDe(ficha) || {}).tr || []).forEach(x => {
      if (!(x[2] > nivel) && !edicaoDaCaracteristica(ficha, 'e:' + ficha.especie + ':' + x[0]).off) p(condicaoImunidadeTexto(x[0], x[1], fur));
    });
    opcoesDeFeitico(ficha).forEach(x => p(condicaoImunidadeTexto(x.n, x.t, fur)));
    (ficha.tl || []).forEach(x => {
      const d = TALENTOS_E_ITENS.T[x.k] || {};
      p(condicaoImunidadeTexto(d.n || x.n, d.r, fur));
    });
    // itens em uso com imunidade a condição (fx.ic, catalogos/poderes_dos_itens.js)
    fontesFx(ficha).forEach(([nome, efeito]) => p([].concat(efeito.ic || []).map(condicao => [condicao, nome])));
  } catch (e) {}
  imunidadesEmCache[ficha.id] = { k: chave, v: imunidades };
  return imunidades;
}
/* o efeito com `uma` e um ajuste nos ataques do próprio dono (Mirar, Tiro Rápido, Passo das Sombras...) vale num ataque só.
   O que também mexe no dano (dm) espera o dano: sai em danoDosEfeitos (mod/mesa/060), ou aqui, se errou */
const valeUmAtaque = (efeito, acertou) => !!efeito.uma && !!(efeito.aa || efeito.da || efeito.dadosMg) && !(efeito.dm && acertou);
function efeitosDeQuemAtacou(token, alvos, mag, acertou, semRevelar) {
  if (!SESSAO || !regraLigada('efx')) return;
  if (token) {
    const s = efeitosDoToken(token).filter(
      e => (e.atk === 2 && !(semRevelar && (e.cond || []).includes('invisivel'))) || (!mag && (e.atk === 1 || valeUmAtaque(e, acertou)))
    );
    if (s.length) {
      tiraEfeito(
        token.id,
        s.map(e => e.id)
      );
      avisaNaMesa('⏱ ' + s.map(e => e.n).join(', ') + ' acabou em ' + infoDoToken(token).nome + '.');
    }
  }
  (alvos || []).forEach(t => {
    const s = efeitosDoToken(t).filter(e => e.uma && !(e.aa || e.da || e.dadosMg));
    if (s.length)
      tiraEfeito(
        t.id,
        s.map(e => e.id)
      );
  });
}
function duracaoDoEfeito(s) {
  s = String(s || '');
  const m = s.match(/(\d+)\s*(rodada|min|hora)/i);
  if (!m) return null;
  return { n: +m[1] * { r: 1, m: 10, h: 600 }[m[2][0].toLowerCase()], q: 'ini', anc: 'src' };
}
