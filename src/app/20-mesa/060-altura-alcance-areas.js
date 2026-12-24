const alturaDe = o => +(o.alt ?? (o.dados || {}).alt) || 0;
const quadradosEntre = (a, b) => {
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
function vantagemNoTeste(token, tipo, at) {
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
      if (+e.sm > 0 || e.tps === at || e.tp === at) conta.v.push(e.n);
      if (+e.sm < 0 || e.tn === at) conta.d.push(e.n);
    });
  } else {
    ['amedrontado', 'envenenado'].forEach(k => {
      if (condicoes.includes(k)) conta.d.push(nomeDaCondicao(k));
    });
    if (tipo === 'chk' && at)
      efeitosDoToken(token).forEach(e => {
        if (e.tp === at || e.tk === at) conta.v.push(e.n); // tk: só nos testes (Aprimorar Atributo)
        if (e.tn === at) conta.d.push(e.n);
      });
    if (tipo === 'ini' && !r14) {
      if (condicoes.includes('invisivel')) conta.v.push('Invisível');
      if (incapacitadoPor(token)) conta.d.push(nomeDaCondicao(incapacitadoPor(token)));
    }
  }
  return conta;
}
const juntaVantagem = (A_, adv, dis) => {
  const a = adv || A_.v.length > 0,
    d = dis || A_.d.length > 0;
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
  const A_ = vantagemNoTeste(t, tipo, at);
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

/* ---- efeitos com duração ---- */
/* efs: {id,n,cond[],rest,q:'ini'|'fim',anc:token,src:token,conc,mag,per:{q,e,tp,cura},rep:{at,cd,q,falha},aa,ac,sm,atk,uma,pre[]} */
const efeitoTemNumero = efeito =>
    !!(
      efeito &&
      (efeito.dw ||
        efeito.cm ||
        efeito.vv ||
        efeito.pz ||
        efeito.tp ||
        efeito.tps ||
        efeito.tn ||
        efeito.dm ||
        efeito.hx ||
        efeito.dsrc ||
        efeito.ic ||
        efeito.nt ||
        efeito.pp ||
        efeito.due ||
        efeito.san ||
        efeito.vp ||
        efeito.img ||
        efeito.ret ||
        efeito.da ||
        efeito.ds ||
        efeito.dk ||
        efeito.dc ||
        efeito.ca ||
        efeito.vel ||
        efeito.vel0 ||
        efeito.res ||
        efeito.imu ||
        efeito.vul ||
        efeito.vx ||
        efeito.emp ||
        efeito.sr ||
        efeito.scura ||
        efeito.bi)
    ),
  efeitoTemX = e => !!(e && ((e.cond || []).length || e.rep || e.retN || e.ac || e.aa || e.per || efeitoTemNumero(e)));
const efeitoSalva0 = t => (t && regraLigada('efx') ? efeitosDoToken(t).find(e => e.dw) : null),
  efeitoSalvou = (t, e) => {
    setTimeout(() => tiraEfeito(t.id, [e.id]), 0);
    avisaNaMesa('🛡 ' + esc(e.n) + ': ' + esc(infoDoToken(t).nome) + ' fica com 1 PV.');
  };
/* frases de características e traços como "Imune a enfeitiçado". Só valem as que não dependem de ativar algo; "em fúria" vale com a fúria ligada */
const CONDICOES_NO_TEXTO = {
  amedrontado: /amedrontad/,
  agarrado: /agarrad/,
  atordoado: /atordoad/,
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
      /aliados|\bquem\b|nao afeta|criatura|\balvo|inimig|ingerid[^,]*$|\bminutos?\b|\bacao\b|\breacao\b|\bfica\b|se tornam/.test(s) ||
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
  } catch (e) {}
  imunidadesEmCache[ficha.id] = { k: chave, v: imunidades };
  return imunidades;
}
function efeitosDeQuemAtacou(token, alvos, mag) {
  if (!SESSAO || !regraLigada('efx')) return;
  if (token) {
    const s = efeitosDoToken(token).filter(e => e.atk === 2 || (e.atk === 1 && !mag));
    if (s.length) {
      tiraEfeito(
        token.id,
        s.map(e => e.id)
      );
      avisaNaMesa('⏱ ' + s.map(e => e.n).join(', ') + ' acabou em ' + infoDoToken(token).nome + '.');
    }
  }
  (alvos || []).forEach(t => {
    const s = efeitosDoToken(t).filter(e => e.uma);
    if (s.length)
      tiraEfeito(
        t.id,
        s.map(e => e.id)
      );
  });
}
/* magias conhecidas que impõem condição: preenche o que a ficha não diz */
const ATE_O_TURNO_DE_QUEM_FEZ = { n: 1, q: 'fim', anc: 'src' },
  ATE_O_TURNO_DO_ALVO = { n: 1, q: 'fim', anc: 'alvo' };
const EFEITO_MAGIA = {
  santuário: { cond: [], quando: 'sempre', eu: 1, san: 1, atk: 2 },
  'duelo compelido': { cond: [], due: 1 },
  comando: { cond: [], dur: ATE_O_TURNO_DO_ALVO },
  'olhar penetrante': { cond: [] },
  'rogar maldição': { cond: [] },
  'aumentar/reduzir': { cond: [] },
  'raio enfraquecedor': { cond: [], tn: 'for', dm: '-1d8', rep: 1, v24: 1 },
  heroísmo: { cond: [], quando: 'sempre', eu: 1, ic: 'amedrontado', per: { md: 1, q: 'ini', cura: 1, tp: 'temp' } },
  'proteção contra a morte': { cond: [], quando: 'sempre', eu: 1, dw: 1 },
  'pele de árvore': { cond: [], quando: 'sempre', eu: 1, cm: 17, v14: { cm: 16 } },
  'armadura arcana': { cond: [], quando: 'sempre', eu: 1, cm: 'arc' },
  'proteção contra o bem e o mal': { cond: [], quando: 'sempre', eu: 1, pz: 1 },
  'sinal de esperança': { cond: [], quando: 'sempre', eu: 1, tps: 'sab', nt: 'vantagem contra a morte e cura máxima' },
  voo: { cond: [], quando: 'sempre', eu: 1, vv: 18 },
  'disfarce de outro mundo de tasha': { cond: [], quando: 'sempre', eu: 2, vv: 12, ca: 2 },
  'esfera resiliente': { cond: [], imu: 'todos', nt: 'nada entra nem sai da esfera' },
  telecinésia: { cond: ['contido'], dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'inimigos em toda parte': { cond: [], rep: 1, nt: 'trata todos como inimigos e ataca ao acaso' },
  amizade: { cond: ['enfeiticado'], v24: 1 },
  polimorfia: { cond: [], nt: 'transformado em fera: use a ficha dela' },
  'palavra de poder: atordoar': { cond: [], quando: 'sempre', pp: 'atordoar', rep: 1, repAt: 'con', v14: { pp: 'atordoar14' } },
  'palavra de poder: matar': { cond: [], quando: 'sempre', pp: 'matar', v14: { pp: 'matar14' } },
  'palavra divina': { cond: [], pp: 'divina' },
  borrão: { cond: [], quando: 'sempre', eu: 2, ac: -1 },
  presciência: { cond: [], quando: 'sempre', eu: 1, aa: 1, ac: -1, sm: 1 },
  'aura sagrada': { cond: [], quando: 'sempre', eu: 1, ac: -1, sm: 1 },
  'passos longos': { cond: [], quando: 'sempre', eu: 1, vp: 3 },
  'imagem espelhada': { cond: [], quando: 'sempre', eu: 2, img: 3 },
  'armadura de agathys': { cond: [], quando: 'sempre', eu: 2, retN: 5, rtp: 'frio', rtmp: 1 },
  'escudo de fogo': { cond: [], quando: 'sempre', eu: 2, res: 'frio', ret: '2d8', rtp: 'fogo' },
  'banquete de heróis': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'nuvem fétida': { cond: ['envenenado'], dur: ATE_O_TURNO_DO_ALVO },
  banimento: { cond: ['incapacitado'] },
  confusão: { cond: [], rep: 1 },
  sugestão: { cond: ['enfeiticado'] },
  'sugestão em massa': { cond: ['enfeiticado'] },
  compulsão: { cond: ['enfeiticado'], rep: 1 },
  'dança irresistível': { cond: ['enfeiticado'], aa: -1, ac: 1, rep: 1 },
  missão: { cond: ['enfeiticado'] },
  'carne para pedra': { cond: ['contido'], rep: 1 },
  terremoto: { cond: ['caido'], dur: {} },
  'tempestade de granizo': { cond: ['caido'], dur: {} },
  pirotecnia: { cond: ['cego'], dur: ATE_O_TURNO_DE_QUEM_FEZ },
  laço: { cond: ['contido'], rep: 1 },
  'esfera aquática': { cond: ['contido'], rep: 1 },
  'pele de pedra': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'proteção contra energia': { cond: [], quando: 'sempre', eu: 1, res: '?' },
  'proteção contra veneno': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'forma gasosa': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'investidura de pedra': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'investidura de gelo': { cond: [], quando: 'sempre', eu: 1, imu: 'frio' },
  'investidura de chamas': { cond: [], quando: 'sempre', eu: 1, imu: 'fogo' },
  invulnerabilidade: { cond: [], quando: 'sempre', eu: 1, imu: 'todos' },
  'proteção primordial': { cond: [], quando: 'sempre', eu: 1, res: 'ácido, frio, fogo, elétrico, trovejante' },
  'fortaleza do intelecto': { cond: [], quando: 'sempre', eu: 1, res: 'psíquico' },
  'vazio mental': { cond: [], quando: 'sempre', eu: 1, imu: 'psíquico' },
  'aura de vida': { cond: [], quando: 'sempre', eu: 1, res: 'necrótico' },
  'aura de pureza': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'vínculo protetor': { cond: [], quando: 'sempre', eu: 1, res: 'todos', ca: 1 },
  'sombra de moil': { cond: [], quando: 'sempre', eu: 1, res: 'radiante' },
  'fingir de morto': { cond: [], quando: 'sempre', eu: 1, res: 'todos exceto psíquico' },
  'imobilizar pessoa': { cond: ['paralisado'], rep: 1 },
  'imobilizar monstro': { cond: ['paralisado'], rep: 1 },
  'riso histérico': { cond: ['caido', 'incapacitado'], rep: 1 },
  'padrão hipnótico': { cond: ['enfeiticado', 'incapacitado'] },
  'cegueira/surdez': { cond: [], rep: 1 },
  'raio nauseante': { cond: ['envenenado'], quando: 'acerto', dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'causar medo': { cond: ['amedrontado'], rep: 1 },
  medo: { cond: ['amedrontado'] },
  'enfeitiçar pessoa': { cond: ['enfeiticado'] },
  'enfeitiçar monstro': { cond: ['enfeiticado'] },
  'amizade animal': { cond: ['enfeiticado'] },
  'dominar pessoa': { cond: ['enfeiticado'] },
  'dominar fera': { cond: ['enfeiticado'] },
  'dominar monstro': { cond: ['enfeiticado'] },
  'coroa da loucura': { cond: ['enfeiticado'], rep: 1 },
  sono: { cond: ['incapacitado'], rep: 1, falha: 'inconsciente', v24: 1 },
  teia: { cond: ['contido'] },
  constrição: { cond: ['contido'] },
  'golpe constritor': { cond: ['contido'], per: { q: 'ini', e: '1d6', tp: 'perfurante' } },
  graxa: { cond: ['caido'], dur: {} },
  'onda destrutiva': { cond: ['caido'], dur: {} },
  'presença régia': { cond: ['caido'], dur: {} },
  'tremor de terra': { cond: ['caido'], dur: {} },
  'fogo das fadas': { cond: [], ac: 1 },
  'explosão solar': { cond: ['cego'], rep: 1, dur: { n: 10, q: 'ini', anc: 'src' } },
  'spray de cores': { cond: ['cego'], dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'raio solar': { cond: ['cego'], dur: { n: 1, q: 'ini', anc: 'src' } },
  'muralha de luz': { cond: ['cego'], rep: 1, dur: { n: 10, q: 'ini', anc: 'src' }, semConc: 1 },
  'grito psíquico': { cond: ['atordoado'], rep: 1 },
  'zombaria viciosa': { cond: [], aa: -1, atk: 1, dur: ATE_O_TURNO_DO_ALVO },
  'liberdade de movimento': { cond: [], quando: 'sempre', ic: 'contido', nt: 'ignora terreno difícil; magia não o deixa paralisado nem contido' },
  'recuo acelerado': { cond: [], quando: 'sempre', eu: 1, nt: 'Disparada com a ação bônus' },
  // efeitos secundários dos truques
  'toque chocante': { cond: [], quando: 'acerto', sr: 1, dur: { n: 1, q: 'ini', anc: 'alvo' } },
  'raio de gelo': { cond: [], quando: 'acerto', vp: -3, dur: { n: 1, q: 'ini', anc: 'src' } },
  'toque arrepiante': { cond: [], quando: 'acerto', scura: 1, dur: ATE_O_TURNO_DE_QUEM_FEZ, v14: { dur: { n: 1, q: 'ini', anc: 'src' } } },
  'chicote de espinhos': { cond: [], quando: 'acerto', emp: 1, mt: -3 },
  'lasca mental': { cond: [], ds: '-1d4', dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'raio guiador': { cond: [], ac: 1, uma: 1, quando: 'acerto', dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'flecha ácida': { cond: [], per: { q: 'fim', e: '2d4', tp: 'ácido' }, quando: 'acerto', dur: ATE_O_TURNO_DO_ALVO },
  invisibilidade: { cond: ['invisivel'], quando: 'sempre', eu: 1, atk: 2 },
  'invisibilidade maior': { cond: ['invisivel'], quando: 'sempre', eu: 1 },
  bênção: { cond: [], quando: 'sempre', eu: 1, da: '1d4', ds: '1d4' },
  'onda trovejante': { cond: [], quando: 'falha', emp: 1, mt: 3, semConc: 1 }, // quem falhar é empurrado 3 m
  'aprimorar atributo': { cond: [], quando: 'sempre', eu: 1 }, // o atributo vem de MAGIAS_COM_ESCOLHA (tk)
  'lufada de vento': { cond: [], quando: 'falha', emp: 1, mt: 4.5, semConc: 1 }, // quem falhar na linha é empurrado 4,5 m
  orientação: { cond: [], quando: 'sempre', eu: 1, dk: '1d4' },
  perdição: { cond: [], da: '-1d4', ds: '-1d4' },
  'escudo da fé': { cond: [], quando: 'sempre', eu: 1, ca: 2 },
  'escudo arcano': { cond: [], quando: 'sempre', eu: 2, ca: 5 },
  velocidade: { cond: [], quando: 'sempre', eu: 1, ca: 2, vel: 2 },
  lentidão: { cond: [], ca: -2, vel: 0.5, rep: 1 },
  'proteção de lâminas': { cond: [], quando: 'sempre', eu: 2, dc: '-1d4', v24: 1 },
  // magias que faltavam (1º a 9º; o que precisa de conta própria fica em 20-mesa/061-magias-que-faltavam.js)
  'braços de hadar': { cond: [], sr: 1, dur: { n: 1, q: 'ini', anc: 'alvo' } },
  'sussurros dissonantes': { cond: [], sr: 1, dur: { n: 1, q: 'ini', anc: 'alvo' }, nt: 'gasta a reação fugindo de quem conjurou' },
  'chicote mental de tasha': { cond: [], sr: 1, dur: ATE_O_TURNO_DO_ALVO, nt: 'no próximo turno, só se move, ou usa uma ação, ou uma ação bônus' },
  'prender à terra': { cond: [], nt: 'deslocamento de voo 0; no ar, desce 18 m por rodada sem se ferir' },
  levitação: { cond: [], vel0: 1, nt: 'flutua até 6 m do chão; só se move empurrando ou puxando algo firme' },
  'ponta mental': { cond: [], nt: 'não se esconde de quem conjurou nem fica invisível para ele' },
  'vinha agarradora': { cond: ['agarrado'], quando: 'acerto', nt: 'puxado até 9 m na direção da vinha; escapa contra a CD da magia', v24: 1 },
  'esfera vitriólica': { cond: [], per: { q: 'fim', e: '5d4', tp: 'ácido' }, dur: ATE_O_TURNO_DO_ALVO },
  'assassino fantasmagórico': {
    cond: [],
    aa: -1,
    rep: 1,
    nt: 'desvantagem em testes de atributo; falhar na salvaguarda do fim do turno causa o dano de novo',
    v14: { cond: ['amedrontado'], aa: 0, nt: 'falhar na salvaguarda do fim do turno causa 4d10 psíquico' }
  },
  imolação: { cond: [], rep: 1, nt: 'em chamas: falhar na salvaguarda do fim do turno causa 4d6 de fogo' },
  'estática sináptica': {
    cond: [],
    da: '-1d6',
    dk: '-1d6',
    rep: 1,
    dur: { n: 10, q: 'ini', anc: 'src' },
    nt: '−1d6 nas salvaguardas de CON para manter Concentração'
  },
  'dissipar o bem e o mal': { cond: [], quando: 'sempre', eu: 2, pz: 1, nt: 'pode encerrar um encanto ou banir um extraplanar com um toque' },
  despistar: { cond: ['invisivel'], quando: 'sempre', eu: 2, atk: 2, nt: 'um duplo ilusório fica no seu lugar' },
  'palavra de poder: dor': {
    cond: [],
    quando: 'sempre',
    pp: 'dor',
    aa: -1,
    rep: 1,
    repAt: 'con',
    nt: 'deslocamento máximo de 3 m; desvantagem em testes e salvaguardas, menos de CON; CON antes de conjurar ou a magia falha'
  },
  labirinto: { cond: ['incapacitado'], quando: 'sempre', nt: 'banido para um labirinto; sai com teste de INT CD 20 (ação)' },
  'debilitar mente': {
    cond: [],
    dur: { n: 432000, q: 'ini', anc: 'alvo' },
    nt: 'não conjura magias nem usa a ação Magia; repete a salvaguarda a cada 30 dias',
    v14: { nt: 'Inteligência e Carisma viram 1; não conjura nem entende idiomas; repete a salvaguarda a cada 30 dias' }
  },
  esquecimento: { cond: ['amedrontado'], rep: 1, nt: 'falhar na salvaguarda do fim do turno causa o dano de novo' }
};
const MAGIAS_COM_ESCOLHA = {
  /* Aprimorar Atributo: vantagem nos testes do atributo escolhido em quem você toca (o extra de cada forma de 2014 vai no texto) */
  'aprimorar atributo': {
    q: 'Qual atributo?',
    op: {
      'Força (do Touro)': { quando: 'sempre', eu: 1, tk: 'for', nt: 'carga dobrada' },
      'Destreza (do Gato)': { quando: 'sempre', eu: 1, tk: 'des', nt: 'sem dano de queda de até 6 m' },
      'Constituição (do Urso)': { quando: 'sempre', eu: 1, tk: 'con', nt: 'em 2014, também 2d6 PV temporários' },
      'Inteligência (da Raposa)': { quando: 'sempre', eu: 1, tk: 'int' },
      'Sabedoria (da Coruja)': { quando: 'sempre', eu: 1, tk: 'sab' },
      'Carisma (da Águia)': { quando: 'sempre', eu: 1, tk: 'car' }
    }
  },
  comando: {
    q: 'Qual é a ordem?',
    op: {
      'Aproximar-se': { nt: 'no turno dele, vem direto até você e encerra o turno a 1,5 m' },
      Largar: { nt: 'no turno dele, larga o que segura e encerra o turno' },
      Fugir: { nt: 'passa o turno dele fugindo de você' },
      Cair: { cond: ['caido'], dur: {} },
      Parar: { cond: ['incapacitado'], vel0: 1 }
    }
  },
  'olhar penetrante': {
    q: 'Qual efeito?',
    op: {
      Adormecer: { cond: ['inconsciente'], nt: 'acorda ao sofrer dano' },
      Apavorar: { cond: ['amedrontado'], nt: 'precisa disparar para longe de você' },
      Adoecer: { cond: ['envenenado'], v14: { cond: [], aa: -1, nt: 'desvantagem em testes de atributo' } }
    }
  },
  'cegueira/surdez': { q: 'Cego ou surdo?', op: { Cego: { cond: ['cego'] }, Surdo: { cond: ['surdo'] } } },
  'rogar maldição': {
    q: 'Qual maldição?',
    op: {
      'Dano extra': { hx: '1d8' },
      'Atacar você': { dsrc: 1 },
      'Perder a ação': { nt: 'no começo do turno, SAB ou só pode Esquivar' },
      Força: { tn: 'for' },
      Destreza: { tn: 'des' },
      Constituição: { tn: 'con' },
      Inteligência: { tn: 'int' },
      Sabedoria: { tn: 'sab' },
      Carisma: { tn: 'car' }
    }
  },
  'aumentar/reduzir': {
    q: 'Aumentar ou reduzir?',
    op: {
      Aumentar: { quando: 'sempre', eu: 1, kd: '', tp: 'for', dm: '+1d4', nt: 'uma categoria de tamanho maior' },
      Reduzir: { tn: 'for', dm: '-1d4', nt: 'uma categoria de tamanho menor' }
    }
  }
};
const magiaOp = d => (SESSAO && regraLigada('efx') && d ? MAGIAS_COM_ESCOLHA[String(d.n || '').toLowerCase()] : null);
function efeitoMagia(ficha, magiaDoLivro, magia) {
  if (magiaDoLivro && magiaDoLivro.ef && (magiaDoLivro.ef.cond || []).length) return magiaDoLivro.ef;
  if (!SESSAO || !regraLigada('efx')) return magiaDoLivro && magiaDoLivro.ef;
  const p0 = EFEITO_MAGIA[String((magiaDoLivro && magiaDoLivro.n) || magia.nome || '').toLowerCase()],
    O_ = MAGIAS_COM_ESCOLHA[String((magiaDoLivro && magiaDoLivro.n) || magia.nome || '').toLowerCase()],
    o_ = O_ && (O_.op[magiaDoLivro && magiaDoLivro.tpE] || Object.values(O_.op)[0]),
    p1 = p0 && o_ ? { ...p0, ...o_ } : p0,
    p = p1 && ficha.sis === '2014' && p1.v14 ? { ...p1, ...p1.v14 } : p1;
  if (!p || (p.v24 && ficha.sis === '2014') || (magia.def && !magiaDoLivro.n)) return magiaDoLivro && magiaDoLivro.ef;
  return { ...((magiaDoLivro && magiaDoLivro.ef) || {}), ...p, quando: p.quando || 'falha' };
}
function duracaoDoEfeito(s) {
  s = String(s || '');
  const m = s.match(/(\d+)\s*(rodada|min|hora)/i);
  if (!m) return null;
  return { n: +m[1] * { r: 1, m: 10, h: 600 }[m[2][0].toLowerCase()], q: 'ini', anc: 'src' };
}
function efeitoMolde(ef, magiaDoLivro, magia, conta, kind) {
  if (!ef || !regraLigada('efx')) return null;
  const mt = meuTokenNaCena(),
    molde = { src: mt ? mt.id : null, ...(ef.dur || duracaoDoEfeito(magiaDoLivro && magiaDoLivro.dur) || {}) };
  if (magiaDoLivro && magiaDoLivro.conc && !ef.semConc && !ef.dur) {
    molde.conc = 1;
    molde.mag = magia.nome;
  }
  [
    'aa',
    'ac',
    'sm',
    'atk',
    'uma',
    'da',
    'ds',
    'dc',
    'ca',
    'vel',
    'vp',
    'img',
    'ret',
    'rtp',
    'rtmp',
    'due',
    'dw',
    'cm',
    'vv',
    'pz',
    'tp',
    'tps',
    'tk',
    'tn',
    'dm',
    'hx',
    'dsrc',
    'ic',
    'nt',
    'pp',
    'res',
    'imu',
    'vul',
    'emp', // empurrão: quem falhar é movido mt metros para longe (empurra)
    'mt',
    'sr', // sem reações (Toque Chocante, Braços de Hadar)
    'scura',
    'vel0',
    'dk'
  ].forEach(k => {
    if (ef[k]) molde[k] = ef[k] === '?' ? (magiaDoLivro && magiaDoLivro.tpE) || '' : ef[k];
  });
  if (ef.san) molde.san = conta.dc;
  if (ef.per) molde.per = ef.per.md ? { ...ef.per, e: String(Math.max(1, +conta.md || 1)) } : ef.per;
  if (ef.rep && (ef.repAt || ATRIBUTO_DA_SIGLA[kind]))
    molde.rep = { at: ef.repAt || ATRIBUTO_DA_SIGLA[kind], cd: conta.dc, q: 'fim', ...(ef.falha ? { falha: ef.falha } : {}) };
  return molde;
}
