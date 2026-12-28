/* ataque com jogada do espírito: bônus de ataque mágico de quem conjurou, dano com + (k + círculo) */
function ataqueDoInvocado(a, conta, circulo, tdF) {
  return {
    n: a.n,
    atk: conta.atk,
    a: 'mag',
    al: a.al || 'alcance 1,5 m',
    dano: a.d + '+' + (a.k + circulo),
    td: a.td === '*' ? tdF || 'Concussão' : a.td,
    t: a.t || ''
  };
}
function monstroInvocado(chave, forma, nivel, conta) {
  const molde = MAGIAS_DE_INVOCAR[chave],
    formaEscolhida = (molde.formas || {})[forma] || {},
    circulo = Math.max(molde.nv, +nivel || molde.nv),
    tdF = formaEscolhida.td;
  const ac = (formaEscolhida.ac || molde.ac).map(a =>
    a.sv
      ? // ataque com salvaguarda (Arma de Sopro do Espírito Dracônico): CD das magias de quem conjurou
        { n: a.n, atk: '', sv: a.sv, cd: conta.dc, dano: a.d, td: a.td === '*' ? tdF || 'Energia' : a.td, t: a.t || '' }
      : ataqueDoInvocado(a, conta, circulo, tdF)
  );
  const tr = [...(molde.tr || []), ...(formaEscolhida.tr || [])].map(([n_, t]) => ({ n: n_, t }));
  const vezes = Math.max(1, Math.floor(circulo / 2));
  tr.push({
    n: 'Ataques Múltiplos',
    t:
      'Faz ' +
      vezes +
      ' ataque' +
      (vezes > 1 ? 's' : '') +
      (molde.sopro ? ' de Dilacerar e usa a Arma de Sopro' : '') +
      ' por ação. Age logo depois de você e obedece aos seus comandos.'
  });
  return {
    id: 'inv_' + chave.replace(/\W+/g, '_'),
    nome: molde.esp + (forma ? ' (' + forma + ')' : ''),
    tam: molde.tam,
    tipoM: molde.tipoM,
    ali: 'Neutro',
    ca: molde.ca + circulo + (formaEscolhida.caX || 0),
    caN: '',
    pv: ((molde.pvF && molde.pvF[forma]) || molde.pv) + molde.por * (circulo - molde.nv),
    pvD: '',
    desl: formaEscolhida.desl || molde.desl || '9 m',
    at: { ...molde.at },
    nd: '—',
    svP: [],
    skP: [],
    skE: [],
    vul: '',
    res: formaEscolhida.res || molde.res || '',
    imu: formaEscolhida.imu || molde.imu || '',
    imuC: molde.imuC || '',
    sent: molde.sent,
    idi: molde.idi,
    tr,
    ac,
    bo: formaEscolhida.bo ? [{ n: molde.boN || 'Ação bônus', t: formaEscolhida.bo }] : [],
    re: (formaEscolhida.re || []).map(([n_, t]) => ({ n: n_, t })),
    le: [],
    leN: 0,
    r: 'Magia ' + chave.replace(/^./, c => c.toUpperCase()) + ' (' + circulo + 'º círculo)'
  };
}
function invocacaoFormaHTML(chave, nivel, nome) {
  const D = MAGIAS_DE_INVOCAR[chave];
  return (
    `<h3>✨ ${esc(D.esp)}</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">Escolha a forma do espírito (${nivel}º círculo). Ele aparece ao` +
    ` seu lado, age logo depois de você e some quando a concentração acaba ou quando chega a 0 PV.</p>` +
    `<div class="grid" style="display:grid;gap:8px">` +
    Object.keys(D.formas)
      .map(fm => {
        const m = monstroInvocado(chave, fm, nivel, { atk: 0 });
        return (
          `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px"` +
          ` data-a="invforma" data-k="${esc(chave)}" data-v="${esc(fm)}" data-l="${nivel}" data-n="${esc(nome)}">` +
          `<b>${esc(fm)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br><small class="mute">` +
          esc(m.ac.map(a => a.n + ' ' + a.dano + ' ' + a.td.toLowerCase()).join(' · ')) +
          `</small></button>`
        );
      })
      .join('') +
    `</div>`
  );
}
async function criaInvocacao(ficha, nivel, chave, forma, nome) {
  const eu = meuTokenNaCena(),
    D = MAGIAS_DE_INVOCAR[chave];
  if (!SESSAO || !eu || !D || MAPA.v2 === false || mesaEhCyberpunk(SESSAO) || !$('#mapa')) return;
  nivel = Math.max(D.nv, +nivel || D.nv);
  if (!forma || !D.formas[forma]) {
    setTimeout(() => abreJanela(invocacaoFormaHTML(chave, nivel, nome || chave)), 80);
    return;
  }
  let conta = { atk: 0, dc: 10 };
  try {
    const cc = calcula(ficha),
      sp = (ficha.magias || []).find(m => invocacaoChave(m.nome) === chave) || {};
    conta = contaDaMagia(ficha, cc, sp);
  } catch (e) {}
  const monstro = monstroInvocado(chave, forma, nivel, conta),
    c = tamanhoDaCelula(),
    tam = TAMANHO_EM_QUADRADOS[monstro.tam] || 1,
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + ((tam + (+corpoDe(eu).tam || 1)) / 2) * c)),
    y = eu.y,
    mag = nome || chave;
  const dd = {
    mon: monstro,
    hp: monstro.pv,
    max: monstro.pv,
    ca: monstro.ca,
    temp: 0,
    cond: [],
    pub: true,
    invDe: ficha.id,
    invMag: mag,
    invSrc: eu.id,
    ...(D.semConc || COMBATE.feraLivre === mag ? { invFica: 1 } : {}), // Feras de Mau Agouro (mod/ficha/248); Familiar de Batalha: não depende de concentração
    ts: Date.now()
  };
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados.invSrc === eu.id && t.dados.invMag === mag && podeMexerNoToken(t));
  if (velho) {
    const q = { x, y, tam };
    encaixaNaGrade(q);
    velho.x = q.x;
    velho.y = q.y;
    gravaMovimento(velho);
    await salvaDadosDoToken(velho, dd);
  } else if (
    !(await novoToken({
      dono: usuarioLogado.id,
      nome: monstro.nome + ' de ' + (ficha.nome || '?'),
      cor: '#7c5cbf',
      img: arteDoMonstro(monstro),
      tam,
      x,
      y,
      dados: { ...dd, and: andarDe(eu) || undefined }
    }))
  )
    return;
  iniciativaDaInvocacao(eu, mag);
  avisaNaMesa(
    '✨ ' +
      monstro.nome +
      ' surgiu ao seu lado: CA ' +
      monstro.ca +
      ', ' +
      monstro.pv +
      ' PV, ' +
      monstro.desl +
      '. ' +
      monstro.ac.map(a => a.n + ' +' + a.atk + ' (' + a.dano + ' ' + a.td.toLowerCase() + ')').join('; ') +
      '.'
  );
}
/* em combate, o espírito entra na iniciativa logo depois de quem conjurou (mesmo valor, desempate um pouco menor) */
function iniciativaDaInvocacao(eu, mag) {
  if (!iniciativaLigada()) return;
  const token = [...MAPA.toks.values()].find(x => x.dados && x.dados.invSrc === eu.id && x.dados.invMag === mag);
  if (!token) return;
  const E_ = entradasDaIniciativa();
  if (E_.some(e => entradaTemToken(e, token))) return;
  const meu = E_.find(e => e.dados.u === usuarioLogado.id || e.dados.tok === eu.id);
  if (!meu) return;
  gravaObjeto({
    id: 'ie-' + SESSAO.id + '-' + token.id,
    tipo: 'ie',
    dono: usuarioLogado.id,
    dados: { n: nomeVisto(token), v: +meu.dados.v || 0, d: (+meu.dados.d || 0) - 0.5, tok: token.id }
  });
}
/* some quando a concentração acaba ou quando chega a 0 PV (chamado por cuidaDaMinhaConcentracao) */
function invocacaoVigia(token, ficha) {
  if (!token || !ficha || !MAPA.toks) return;
  canhaoSofreuDano(token, ficha); // Canhão Explosivo de 2024 (mod/ficha/231)
  const fora = [...MAPA.toks.values()].filter(t => {
    const d = t.dados || {};
    return (
      d.invSrc === token.id &&
      d.invMag &&
      podeMexerNoToken(t) &&
      Date.now() - (+d.ts || 0) > 3000 &&
      ((!d.invFica && (ficha.conc || '') !== d.invMag) || (+d.hp || 0) <= 0)
    );
  });
  if (fora.length) {
    tokenApagar(fora.map(t => t.id));
    avisaNaMesa('✨ ' + fora.map(t => nomeVisto(t)).join(', ') + ' desapareceu' + (fora.length > 1 ? 'ram' : '') + '.');
  }
}

/* ---- Companheiro Primitivo (patrulheiro Mestre das Feras de 2024): a fera vira token com ficha (dados.mon), no modelo das invocações.
   Não depende de concentração; fica até cair a 0 PV ou ser trocada. Dados do token: compDe (ficha), compSrc (token do patrulheiro). ---- */
const COMPANHEIROS = {
  terra: {
    n: 'Fera da Terra',
    desl: '12 m, Escalada 12 m',
    at: { for: 14, des: 14, con: 15, int: 8, sab: 14, car: 11 },
    golpe: { n: 'Golpe da Fera', d: '1d8', k: 2, td: 'Contundente, cortante ou perfurante' },
    tr: [['Investida', 'Se correr ao menos 6 m em linha reta até o alvo antes de acertar: +1d6 de dano e, se for Grande ou menor, fica caído.']]
  },
  mar: {
    n: 'Fera do Mar',
    desl: '1,5 m, Natação 18 m',
    at: { for: 14, des: 14, con: 15, int: 8, sab: 14, car: 11 },
    golpe: { n: 'Golpe da Fera', d: '1d6', k: 2, td: 'Contundente ou perfurante' },
    tr: [
      ['Anfíbio', 'Respira ar e água.'],
      ['Agarrar', 'Ao acertar, o alvo fica agarrado (CD para escapar = a das suas magias).']
    ]
  },
  ceu: {
    n: 'Fera do Céu',
    desl: '3 m, Voo 18 m',
    at: { for: 6, des: 16, con: 13, int: 8, sab: 14, car: 11 },
    golpe: { n: 'Golpe da Fera', d: '1d4', k: 3, td: 'Cortante' },
    tr: [['Voo Rasante', 'Não provoca ataques de oportunidade ao voar para fora do alcance de um inimigo.']],
    pv: 4
  }
};
function companheiroMonstro(ficha, contas, tipo) {
  const molde = COMPANHEIROS[tipo],
    nivel = nivelNaClasse(ficha, 'patrulheiro'),
    sab = contas.m.sab,
    pv = (molde.pv || 5) + (molde.pv || 5) * nivel,
    atk = contas.pb + sab,
    ataques = nivel >= 11 ? 2 : 1;
  return {
    id: 'comp_' + tipo,
    nome: molde.n,
    tam: 'Médio',
    tipoM: 'Fera',
    ali: 'Neutro',
    ca: 13 + sab,
    caN: 'armadura natural',
    pv,
    pvD: '',
    desl: molde.desl,
    at: { ...molde.at },
    nd: '—',
    svP: [],
    skP: [],
    skE: [],
    vul: '',
    res: '',
    imu: '',
    imuC: '',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    tr: [
      ...molde.tr.map(([n_, t]) => ({ n: n_, t })),
      {
        n: 'Vínculo Primitivo',
        t:
          'Age no seu turno e só se esquiva, a não ser que você use a ação bônus para comandar uma ação ou troque um dos seus ataques pelo golpe dela' +
          (ataques > 1 ? '; ao comandar o golpe, ataca duas vezes (Fúria Bestial).' : '.')
      },
      ...(ataques > 1 ? [{ n: 'Ataques Múltiplos', t: 'Faz dois ataques de Golpe da Fera (Fúria Bestial).' }] : [])
    ],
    ac: [
      {
        n: molde.golpe.n,
        atk,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: molde.golpe.d + '+' + (molde.golpe.k + sab),
        td: molde.golpe.td.split(' ')[0],
        t: molde.golpe.td
      }
    ],
    bo: [],
    re: [],
    le: [],
    leN: 0,
    r: 'Companheiro Primitivo de ' + (ficha.nome || 'patrulheiro') + ' (' + nivel + 'º nível)'
  };
}
function companheiroHTML(ficha, contas) {
  const botoes = Object.entries(COMPANHEIROS)
    .map(([k, D]) => {
      const m = companheiroMonstro(ficha, contas, k);
      return (
        `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px"` +
        ` data-a="compcria" data-v="${k}"><b>${esc(D.n)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br>` +
        `<small class="mute">${esc(m.ac[0].n + ' +' + m.ac[0].atk + ' · ' + m.ac[0].dano)}</small></button>`
      );
    })
    .join('');
  return (
    `<h3>Companheiro Primitivo</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">A fera aparece ao seu lado no mapa. Trocar de fera, só no` +
    ` descanso longo.</p><div style="display:grid;gap:8px">${botoes}</div>`
  );
}
async function companheiroCria(ficha, tipo) {
  const eu = meuTokenNaCena();
  if (!SESSAO || !eu || !$('#mapa')) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa para chamar o companheiro.');
  const c = calcula(ficha),
    monstro = companheiroMonstro(ficha, c, tipo),
    cel = tamanhoDaCelula(),
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + ((1 + (+corpoDe(eu).tam || 1)) / 2) * cel)),
    y = eu.y;
  const dd = { mon: monstro, hp: monstro.pv, max: monstro.pv, ca: monstro.ca, temp: 0, cond: [], pub: true, compDe: ficha.id, compSrc: eu.id, ts: Date.now() };
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados.compSrc === eu.id && podeMexerNoToken(t));
  if (velho) await salvaDadosDoToken(velho, dd);
  else if (
    !(await novoToken({
      dono: usuarioLogado.id,
      nome: monstro.nome + ' de ' + (ficha.nome || '?'),
      cor: '#3f8f4f',
      img: arteDoMonstro(monstro),
      tam: 1,
      x,
      y,
      dados: { ...dd, and: andarDe(eu) || undefined }
    }))
  )
    return;
  avisaNaMesa(
    '🌿 ' +
      monstro.nome +
      ' está ao seu lado: CA ' +
      monstro.ca +
      ', ' +
      monstro.pv +
      ' PV, ' +
      monstro.desl +
      '. ' +
      monstro.ac[0].n +
      ' +' +
      monstro.ac[0].atk +
      ' (' +
      monstro.ac[0].dano +
      ').'
  );
}

/* ---- comandar o Companheiro Primitivo: gasta a sua ação bônus e abre o Golpe da Fera do token dela
   (no 11º, Fúria Bestial: a ficha dela tem Ataques Múltiplos, então o golpe vale duas vezes na mesma ação). ---- */
function companheiroDoMeuToken() {
  const eu = meuTokenNaCena();
  return eu ? [...MAPA.toks.values()].find(t => t.dados && t.dados.compSrc === eu.id && podeMexerNoToken(t)) : null;
}
function companheiroComanda() {
  const eu = meuTokenNaCena(),
    fera = companheiroDoMeuToken();
  if (!SESSAO || !eu) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa.');
  if (!fera) return avisaNaMesa('Chame o companheiro primeiro (botão Companheiro).');
  pedeAcao('bo', g => {
    gastaAcao(g, eu);
    abreAtaqueDoToken(fera, 0);
  });
}
// abre o ataque i da ficha de monstro de um token seu, como se você clicasse no card dele
function abreAtaqueDoToken(t, i) {
  const mon = (t.dados || {}).mon;
  if (!mon || !(mon.ac || [])[i]) return;
  monstrosMostrados['tk_' + t.id] = { ...monstroVazio(), ...mon, id: 'tk_' + t.id, nome: nomeVisto(t) };
  if (!MAPA.alvos || !MAPA.alvos.size) avisaNaMesa('🌿 ' + nomeVisto(t) + ': marque o alvo (🎯) e use o ataque no card dela.');
  else act.monatk({ dataset: { id: 'tk_' + t.id, g: 'ac', i: String(i) } });
}

/* ---- Animar Objetos (regras de 2024): até o seu modificador de conjuração em objetos (Médio ou menor = 1, Grande = 2, Enorme = 3).
   Cada um vira um token com a ficha de Objeto Animado; somem quando a concentração acaba ou a 0 PV (invocacaoVigia, pelo invMag). ---- */
const OBJETOS_ANIMADOS = {
  medio: { n: 'Médio ou menor', tam: 'Médio', custo: 1, pv: 10, d: '1d4', soma: false, sobe: '1d4' },
  grande: { n: 'Grande', tam: 'Grande', custo: 2, pv: 20, d: '2d6', soma: true, sobe: '1d6' },
  enorme: { n: 'Enorme', tam: 'Enorme', custo: 3, pv: 40, d: '2d12', soma: true, sobe: '1d12' }
};
/* Animar Objetos de 2014: até 10 objetos (+2 por círculo acima do 5º); Grande vale 2 e Enorme vale 4. Ataque e dano fixos da tabela. */
const OBJETOS_ANIMADOS_2014 = {
  miudo: { n: 'Miúdo', tam: 'Miúdo', custo: 1, ca: 18, pv: 20, atk: 8, d: '1d4+4', at: { for: 4, des: 18 } },
  pequeno: { n: 'Pequeno', tam: 'Pequeno', custo: 1, ca: 16, pv: 25, atk: 6, d: '1d8+2', at: { for: 6, des: 14 } },
  medio: { n: 'Médio', tam: 'Médio', custo: 1, ca: 13, pv: 40, atk: 5, d: '2d6+1', at: { for: 10, des: 12 } },
  grande: { n: 'Grande', tam: 'Grande', custo: 2, ca: 10, pv: 50, atk: 6, d: '2d10+2', at: { for: 14, des: 10 } },
  enorme: { n: 'Enorme', tam: 'Enorme', custo: 4, ca: 10, pv: 80, atk: 8, d: '2d12+4', at: { for: 18, des: 6 } }
};
const tabelaDosObjetos = ficha => (ficha && ficha.sis === '2014' ? OBJETOS_ANIMADOS_2014 : OBJETOS_ANIMADOS);
/* quantos pontos de objetos: 2024 = modificador de conjuração; 2014 = 10 + 2 por círculo acima do 5º */
const limiteDosObjetos = (ficha, st, nivel) => (ficha && ficha.sis === '2014' ? 10 + 2 * Math.max(0, (+nivel || 5) - 5) : Math.max(1, +st.md || 1));
function objetoAnimado2014(tamanho, nivel) {
  const molde = OBJETOS_ANIMADOS_2014[tamanho];
  return {
    ...monstroVazio(),
    id: 'objeto14_' + tamanho,
    nome: 'Objeto Animado (' + molde.tam + ')',
    tam: molde.tam,
    tipoM: 'Constructo',
    ali: 'Sem tendência',
    ca: molde.ca,
    pv: molde.pv,
    desl: '9 m',
    at: { for: molde.at.for, des: molde.at.des, con: 10, int: 3, sab: 3, car: 1 },
    nd: '—',
    imu: 'psíquico, veneno',
    imuC: 'amedrontado, enfeiticado, envenenado, paralisado',
    sent: 'Percepção às cegas 9 m',
    tr: [{ n: 'Sob comando', t: 'Age na sua vez, como você mandar (ação bônus para comandar). Sem comando, só se defende.' }],
    ac: [{ n: 'Pancada', atk: molde.atk, al: 'alcance 1,5 m', dano: molde.d, td: 'Concussão', t: 'Jogada de ataque corpo a corpo.' }],
    r: 'Animar Objetos (' + (+nivel || 5) + 'º círculo, regra de 2014)'
  };
}
function objetoAnimadoMonstro(tamanho, st, nivel, em2014) {
  if (em2014) return objetoAnimado2014(tamanho, nivel);
  const molde = OBJETOS_ANIMADOS[tamanho],
    acima = Math.max(0, (+nivel || 5) - 5),
    extra = acima ? '+' + acima + molde.sobe.slice(1) : '',
    soma = 3 + (molde.soma ? +st.md || 0 : 0);
  return {
    ...monstroVazio(),
    id: 'objeto_' + tamanho,
    nome: 'Objeto Animado (' + molde.tam + ')',
    tam: molde.tam,
    tipoM: 'Constructo',
    ali: 'Sem tendência',
    ca: 15,
    pv: molde.pv,
    desl: '9 m',
    at: { for: 16, des: 10, con: 10, int: 3, sab: 3, car: 1 },
    nd: '—',
    imu: 'psíquico, veneno',
    imuC: 'amedrontado, enfeiticado, envenenado, exaustão, paralisado',
    sent: 'Percepção às cegas 9 m',
    idi: 'entende os idiomas que você conhece',
    tr: [{ n: 'Sob comando', t: 'Age logo depois de você. Sem comando (sua ação bônus), só se esquiva.' }],
    ac: [{ n: 'Pancada', atk: +st.atk || 0, al: 'alcance 1,5 m', dano: molde.d + extra + '+' + soma, td: 'Energia', t: 'Jogada de ataque corpo a corpo.' }],
    r: 'Animar Objetos (' + (+nivel || 5) + 'º círculo)'
  };
}
function animarObjetosHTML(f, nivel, nome) {
  const st = dadosDoObjetoAnimado(f, nome),
    em2014 = f.sis === '2014',
    limite = limiteDosObjetos(f, st, nivel);
  const linha = ([k, D]) => {
    const m = objetoAnimadoMonstro(k, st, nivel, em2014);
    return (
      `<label class="row" style="justify-content:space-between;gap:10px"><span>` +
      `<b>${esc(D.n)}</b> (vale ${D.custo}) · ${m.pv} PV, CA ${m.ca}<br>` +
      `<small class="mute">Pancada +${m.ac[0].atk} · ${esc(m.ac[0].dano)} de energia</small></span>` +
      `<input type="number" min="0" max="${limite}" value="${k === (em2014 ? 'miudo' : 'medio') ? limite : 0}" data-obj="${k}" style="width:64px"` +
      ` aria-label="Quantos ${esc(D.n)}"></label>`
    );
  };
  return (
    `<h3>✨ Animar Objetos</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">Você anima até ${limite} ponto(s) de objetos` +
    (em2014 ? ' (10, mais 2 por círculo acima do 5º)' : ' (o seu modificador de conjuração)') +
    `. Eles aparecem ao seu lado e somem quando a concentração acaba.</p>` +
    `<div style="display:grid;gap:10px">${Object.entries(tabelaDosObjetos(f)).map(linha).join('')}</div>` +
    `<p id="objAviso" class="mute" role="status" style="font-size:13px"></p>` +
    `<button class="btn pri" data-a="objanima" data-l="${+nivel || 5}" data-n="${esc(nome)}">Animar</button>`
  );
}
function dadosDoObjetoAnimado(ficha, nome) {
  try {
    const sp = (ficha.magias || []).find(m => String(m.nome).toLowerCase() === String(nome).toLowerCase()) || {};
    return contaDaMagia(ficha, calcula(ficha), sp);
  } catch (e) {
    return { atk: 0, md: 1 };
  }
}
async function animarObjetosCria(ficha, nivel, nome, quantos) {
  const eu = meuTokenNaCena();
  if (!SESSAO || !eu || !$('#mapa')) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa.');
  const st = dadosDoObjetoAnimado(ficha, nome),
    tabela = tabelaDosObjetos(ficha),
    limite = limiteDosObjetos(ficha, st, nivel),
    custo = Object.entries(quantos).reduce((s, [k, n]) => s + (tabela[k] ? tabela[k].custo * n : 0), 0);
  if (custo > limite) return 'Passou do limite: ' + custo + ' de ' + limite + '.';
  if (!custo) return 'Escolha ao menos um objeto.';
  const celula = tamanhoDaCelula();
  let i = 0;
  for (const [k, n] of Object.entries(quantos))
    for (let j = 0; j < n; j++) {
      const monstro = objetoAnimadoMonstro(k, st, nivel, ficha.sis === '2014'),
        tam = TAMANHO_EM_QUADRADOS[monstro.tam] || 1,
        angulo = (i++ * Math.PI) / 3,
        q = {
          x: eu.x + Math.cos(angulo) * celula * ((1 + (+corpoDe(eu).tam || 1) + tam) / 2),
          y: eu.y + Math.sin(angulo) * celula * ((1 + (+corpoDe(eu).tam || 1) + tam) / 2),
          tam
        };
      encaixaNaGrade(q);
      await novoToken({
        dono: usuarioLogado.id,
        nome: monstro.nome + ' de ' + (ficha.nome || '?'),
        cor: '#8a6d3b',
        img: arteDoMonstro(monstro),
        tam,
        x: Math.max(0, Math.min(larguraDoMapa(), q.x)),
        y: Math.max(0, q.y),
        dados: {
          mon: monstro,
          hp: monstro.pv,
          max: monstro.pv,
          ca: monstro.ca,
          temp: 0,
          cond: [],
          pub: true,
          invDe: ficha.id,
          invMag: nome,
          invSrc: eu.id,
          ts: Date.now(),
          and: andarDe(eu) || undefined
        }
      });
    }
  avisaNaMesa('✨ ' + i + ' objeto(s) animado(s). Use a ação bônus (botão Comandar objetos, na ficha) para eles atacarem.');
  return '';
}

/* ---- Animar Mortos: um Esqueleto (de ossos) ou um Zumbi (de um cadáver), mais dois por círculo acima do 3º. Ficha do SRD (SRDMON).
   Não depende de concentração: fica até cair a 0 PV ou o mestre tirar. Dados do token: animDe (ficha), animSrc (token de quem conjurou). ---- */
const MORTOS_ANIMADOS = { esqueleto: 'srd_skeleton', zumbi: 'srd_zombie' };
const quantosMortosAnimados = nivel => 1 + 2 * Math.max(0, (+nivel || 3) - 3);
function mortosAnimadosHTML(nivel, nome) {
  const quantos = quantosMortosAnimados(nivel);
  return (
    `<h3>✨ ${esc(nome)}</h3>` +
    `<p class="mute">${quantos} criatura${quantos > 1 ? 's' : ''} (${nivel}º círculo). De ossos vem um Esqueleto; de um cadáver, um Zumbi.` +
    ` Elas aparecem ao seu lado e obedecem por 24 horas (ação bônus para comandar).</p>` +
    `<div class="row">` +
    Object.keys(MORTOS_ANIMADOS)
      .map(k => `<button class="btn" data-a="animamortos" data-k="${k}" data-l="${nivel}">${k === 'esqueleto' ? 'Esqueletos' : 'Zumbis'}</button>`)
      .join('') +
    `</div>`
  );
}
async function mortosAnimadosCria(ficha, nivel, qual) {
  const eu = meuTokenNaCena();
  const servos = servosMortosVivos(ficha); // Necromancia (mod/ficha/221)
  const doBestiario = typeof SRDMON !== 'undefined' && SRDMON.find(m => m.id === MORTOS_ANIMADOS[qual]);
  if (!SESSAO || !eu || !doBestiario) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa.');
  const molde = servos.ajusta(doBestiario);
  const celula = tamanhoDaCelula();
  const quantos = quantosMortosAnimados(nivel) + servos.extra;
  for (let i = 0; i < quantos; i++) {
    const angulo = (i * Math.PI) / 3;
    const lugar = {
      x: eu.x + Math.cos(angulo) * celula * (1 + (+corpoDe(eu).tam || 1) / 2),
      y: eu.y + Math.sin(angulo) * celula * (1 + (+corpoDe(eu).tam || 1) / 2),
      tam: 1
    };
    encaixaNaGrade(lugar);
    await novoToken({
      dono: usuarioLogado.id,
      nome: molde.nome + ' de ' + (ficha.nome || '?') + (quantos > 1 ? ' ' + (i + 1) : ''),
      cor: '#6b5b4b',
      img: arteDoMonstro(molde),
      tam: 1,
      x: Math.max(0, Math.min(larguraDoMapa(), lugar.x)),
      y: Math.max(0, lugar.y),
      dados: {
        mon: clone(molde),
        hp: molde.pv,
        max: molde.pv,
        ca: molde.ca,
        temp: 0,
        cond: [],
        pub: true,
        animDe: ficha.id,
        animSrc: eu.id,
        and: andarDe(eu) || undefined
      }
    });
  }
  avisaNaMesa(
    '✨ ' + quantos + ' ' + (qual === 'esqueleto' ? 'esqueleto' : 'zumbi') + (quantos > 1 ? 's' : '') + ' de ' + esc(ficha.nome || '?') + ' se levantam.'
  );
}
/* exported mortosAnimadosHTML, mortosAnimadosCria */

/* várias criaturas iguais em volta de um token, oito por volta (mod/ficha/219). sufixo: "de Fulano"; extras: marcas de quem é dona delas */
async function poeVariasCriaturas(eu, monstro, quantos, sufixo, extras, colunas = {}) {
  const celula = tamanhoDaCelula();
  const lado = TAMANHO_EM_QUADRADOS[monstro.tam] || 1;
  for (let i = 0; i < quantos; i++) {
    const volta = 1 + Math.floor(i / 8);
    const angulo = (i * Math.PI) / 4;
    const distancia = celula * (volta + (lado + (+corpoDe(eu).tam || 1)) / 2 - 0.5);
    const lugar = { x: eu.x + Math.cos(angulo) * distancia, y: eu.y + Math.sin(angulo) * distancia, tam: lado };
    encaixaNaGrade(lugar);
    await novoToken({
      dono: usuarioLogado.id,
      nome: monstro.nome + (quantos > 1 ? ' ' + (i + 1) : '') + sufixo,
      cor: '#6b5b4b',
      img: arteDoMonstro(monstro),
      tam: lado,
      x: Math.max(0, Math.min(larguraDoMapa(), lugar.x)),
      y: Math.max(0, lugar.y),
      ...colunas,
      dados: {
        mon: clone(monstro),
        hp: monstro.pv,
        max: monstro.pv,
        ca: monstro.ca,
        temp: 0,
        cond: [],
        pub: true,
        ts: Date.now(),
        and: andarDe(eu) || undefined,
        ...extras
      }
    });
  }
}
