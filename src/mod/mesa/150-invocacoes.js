function monstroInvocado(k, forma, nivel, conta) {
  const D = MAGIAS_DE_INVOCAR[k],
    F_ = (D.formas || {})[forma] || {},
    n = Math.max(D.nv, +nivel || D.nv),
    tdF = F_.td;
  const ac = (F_.ac || D.ac).map(a => ({
    n: a.n,
    atk: conta.atk,
    a: 'mag',
    al: a.al || 'alcance 1,5 m',
    dano: a.d + '+' + (a.k + n),
    td: a.td === '*' ? tdF || 'Concussão' : a.td,
    t: a.t || ''
  }));
  const tr = [...(D.tr || []), ...(F_.tr || [])].map(([n_, t]) => ({ n: n_, t }));
  tr.push({
    n: 'Ataques Múltiplos',
    t:
      'Faz ' +
      Math.max(1, Math.floor(n / 2)) +
      ' ataque' +
      (Math.floor(n / 2) > 1 ? 's' : '') +
      ' por ação. Age logo depois de você e obedece aos seus comandos.'
  });
  return {
    id: 'inv_' + k.replace(/\W+/g, '_'),
    nome: D.esp + (forma ? ' (' + forma + ')' : ''),
    tam: D.tam,
    tipoM: D.tipoM,
    ali: 'Neutro',
    ca: D.ca + n + (F_.caX || 0),
    caN: '',
    pv: ((D.pvF && D.pvF[forma]) || D.pv) + D.por * (n - D.nv),
    pvD: '',
    desl: F_.desl || D.desl || '9 m',
    at: { ...D.at },
    nd: '—',
    svP: [],
    skP: [],
    skE: [],
    vul: '',
    res: F_.res || D.res || '',
    imu: F_.imu || D.imu || '',
    imuC: D.imuC || '',
    sent: D.sent,
    idi: D.idi,
    tr,
    ac,
    bo: F_.bo ? [{ n: D.boN || 'Ação bônus', t: F_.bo }] : [],
    re: (F_.re || []).map(([n_, t]) => ({ n: n_, t })),
    le: [],
    leN: 0,
    r: 'Magia ' + k.replace(/^./, c => c.toUpperCase()) + ' (' + n + 'º círculo)'
  };
}
function invocacaoFormaHTML(k, nivel, nome) {
  const D = MAGIAS_DE_INVOCAR[k];
  return (
    `<h3>✨ ${esc(D.esp)}</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Escolha a forma do espírito (${nivel}º círculo). Ele aparece` +
    ` ao seu lado, age logo depois de você e some quando a concentração acaba ou quando chega a 0 PV.</p>` +
    (`<div class="grid" style="display:grid;gap:8px">` +
      Object.keys(D.formas)
        .map(fm => {
          const m = monstroInvocado(k, fm, nivel, { atk: 0 });
          return (
            `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px" data-a="invforma"` +
            ` data-k="${esc(k)}" data-v="${esc(fm)}" data-l="${nivel}" data-n="${esc(nome)}">` +
            (`<b>${esc(fm)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br><small class="mute">` +
              esc(m.ac.map(a => a.n + ' ' + a.dano + ' ' + a.td.toLowerCase()).join(' · ')) +
              `</small>`) +
            `</button>`
          );
        })
        .join('') +
      `</div>`)
  );
}
async function criaInvocacao(ficha, nivel, k, forma, nome) {
  const eu = meuTokenNaCena(),
    D = MAGIAS_DE_INVOCAR[k];
  if (!SESSAO || !eu || !D || MAPA.v2 === false || mesaEhCyberpunk(SESSAO) || !$('#mapa')) return;
  nivel = Math.max(D.nv, +nivel || D.nv);
  if (!forma || !D.formas[forma]) {
    setTimeout(() => abreJanela(invocacaoFormaHTML(k, nivel, nome || k)), 80);
    return;
  }
  let conta = { atk: 0, dc: 10 };
  try {
    const cc = calcula(ficha),
      sp = (ficha.magias || []).find(m => invocacaoChave(m.nome) === k) || {};
    conta = contaDaMagia(ficha, cc, sp);
  } catch (e) {}
  const m = monstroInvocado(k, forma, nivel, conta),
    c = tamanhoDaCelula(),
    tam = TAMANHO_EM_QUADRADOS[m.tam] || 1,
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + ((tam + (+eu.tam || 1)) / 2) * c)),
    y = eu.y,
    mag = nome || k;
  const dd = { mon: m, hp: m.pv, max: m.pv, ca: m.ca, temp: 0, cond: [], pub: true, invDe: ficha.id, invMag: mag, invSrc: eu.id, ts: Date.now() };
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
      nome: m.nome + ' de ' + (ficha.nome || '?'),
      cor: '#7c5cbf',
      img: arteDoMonstro(m),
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
      m.nome +
      ' surgiu ao seu lado: CA ' +
      m.ca +
      ', ' +
      m.pv +
      ' PV, ' +
      m.desl +
      '. ' +
      m.ac.map(a => a.n + ' +' + a.atk + ' (' + a.dano + ' ' + a.td.toLowerCase() + ')').join('; ') +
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
  const fora = [...MAPA.toks.values()].filter(t => {
    const d = t.dados || {};
    return (
      d.invSrc === token.id && d.invMag && podeMexerNoToken(t) && Date.now() - (+d.ts || 0) > 3000 && ((ficha.conc || '') !== d.invMag || (+d.hp || 0) <= 0)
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
  const D = COMPANHEIROS[tipo],
    n = nivelNaClasse(ficha, 'patrulheiro'),
    sab = contas.m.sab,
    pv = (D.pv || 5) + (D.pv || 5) * n,
    atk = contas.pb + sab,
    ataques = n >= 11 ? 2 : 1;
  return {
    id: 'comp_' + tipo,
    nome: D.n,
    tam: 'Médio',
    tipoM: 'Fera',
    ali: 'Neutro',
    ca: 13 + sab,
    caN: 'armadura natural',
    pv,
    pvD: '',
    desl: D.desl,
    at: { ...D.at },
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
      ...D.tr.map(([n_, t]) => ({ n: n_, t })),
      {
        n: 'Vínculo Primitivo',
        t:
          'Age no seu turno e só se esquiva, a não ser que você use a ação bônus para comandar uma ação ou troque um dos seus ataques pelo golpe dela' +
          (ataques > 1 ? '; ao comandar o golpe, ataca duas vezes (Fúria Bestial).' : '.')
      },
      ...(ataques > 1 ? [{ n: 'Ataques Múltiplos', t: 'Faz dois ataques de Golpe da Fera (Fúria Bestial).' }] : [])
    ],
    ac: [{ n: D.golpe.n, atk, a: 'mag', al: 'alcance 1,5 m', dano: D.golpe.d + '+' + (D.golpe.k + sab), td: D.golpe.td.split(' ')[0], t: D.golpe.td }],
    bo: [],
    re: [],
    le: [],
    leN: 0,
    r: 'Companheiro Primitivo de ' + (ficha.nome || 'patrulheiro') + ' (' + n + 'º nível)'
  };
}
function companheiroHTML(ficha, contas) {
  const botoes = Object.entries(COMPANHEIROS)
    .map(([k, D]) => {
      const m = companheiroMonstro(ficha, contas, k);
      return (
        `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px" data-a="compcria" data-v="${k}">` +
        (`<b>${esc(D.n)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br><small class="mute">` +
          `${esc(m.ac[0].n + ' +' + m.ac[0].atk + ' · ' + m.ac[0].dano)}</small></button>`)
      );
    })
    .join('');
  return (
    `<h3>Companheiro Primitivo</h3><p class="mute" style="font-size:13px;margin:0 0 10px">A fera aparece ao seu lado no mapa. Trocar de fera,` +
    ` só no descanso longo.</p><div style="display:grid;gap:8px">${botoes}</div>`
  );
}
async function companheiroCria(ficha, tipo) {
  const eu = meuTokenNaCena();
  if (!SESSAO || !eu || !$('#mapa')) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa para chamar o companheiro.');
  const c = calcula(ficha),
    m = companheiroMonstro(ficha, c, tipo),
    cel = tamanhoDaCelula(),
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + cel)),
    y = eu.y;
  const dd = { mon: m, hp: m.pv, max: m.pv, ca: m.ca, temp: 0, cond: [], pub: true, compDe: ficha.id, compSrc: eu.id, ts: Date.now() };
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados.compSrc === eu.id && podeMexerNoToken(t));
  if (velho) await salvaDadosDoToken(velho, dd);
  else if (
    !(await novoToken({
      dono: usuarioLogado.id,
      nome: m.nome + ' de ' + (ficha.nome || '?'),
      cor: '#3f8f4f',
      img: arteDoMonstro(m),
      tam: 1,
      x,
      y,
      dados: { ...dd, and: andarDe(eu) || undefined }
    }))
  )
    return;
  avisaNaMesa(
    '🌿 ' + m.nome + ' está ao seu lado: CA ' + m.ca + ', ' + m.pv + ' PV, ' + m.desl + '. ' + m.ac[0].n + ' +' + m.ac[0].atk + ' (' + m.ac[0].dano + ').'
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
function objetoAnimadoMonstro(tamanho, st, nivel) {
  const D = OBJETOS_ANIMADOS[tamanho],
    acima = Math.max(0, (+nivel || 5) - 5),
    extra = acima ? '+' + acima + D.sobe.slice(1) : '',
    soma = 3 + (D.soma ? +st.md || 0 : 0);
  return {
    ...monstroVazio(),
    id: 'objeto_' + tamanho,
    nome: 'Objeto Animado (' + D.tam + ')',
    tam: D.tam,
    tipoM: 'Constructo',
    ali: 'Sem tendência',
    ca: 15,
    pv: D.pv,
    desl: '9 m',
    at: { for: 16, des: 10, con: 10, int: 3, sab: 3, car: 1 },
    nd: '—',
    imu: 'psíquico, veneno',
    imuC: 'amedrontado, enfeiticado, envenenado, exaustão, paralisado',
    sent: 'Percepção às cegas 9 m',
    idi: 'entende os idiomas que você conhece',
    tr: [{ n: 'Sob comando', t: 'Age logo depois de você. Sem comando (sua ação bônus), só se esquiva.' }],
    ac: [{ n: 'Pancada', atk: +st.atk || 0, al: 'alcance 1,5 m', dano: D.d + extra + '+' + soma, td: 'Energia', t: 'Jogada de ataque corpo a corpo.' }],
    r: 'Animar Objetos (' + (+nivel || 5) + 'º círculo)'
  };
}
function animarObjetosHTML(f, nivel, nome) {
  const st = dadosDoObjetoAnimado(f, nome),
    limite = Math.max(1, +st.md || 1);
  const linha = ([k, D]) => {
    const m = objetoAnimadoMonstro(k, st, nivel);
    return (
      `<label class="row" style="justify-content:space-between;gap:10px"><span><b>${esc(D.n)}</b> (vale ${D.custo}) · ${m.pv} PV, CA 15<br>` +
      `<small class="mute">Pancada +${m.ac[0].atk} · ${esc(m.ac[0].dano)} de energia</small></span>` +
      (`<input type="number" min="0" max="${limite}" value="${k === 'medio' ? limite : 0}" data-obj="${k}" style="width:64px" aria-label="Quantos` +
        ` ${esc(D.n)}"></label>`)
    );
  };
  return (
    `<h3>✨ Animar Objetos</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Você anima até ${limite} ponto(s) de objetos ` +
    `(o seu modificador de conjuração). Eles aparecem ao seu lado e somem quando a concentração acaba.</p>` +
    `<div style="display:grid;gap:10px">${Object.entries(OBJETOS_ANIMADOS).map(linha).join('')}</div>` +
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
    limite = Math.max(1, +st.md || 1),
    custo = Object.entries(quantos).reduce((s, [k, n]) => s + OBJETOS_ANIMADOS[k].custo * n, 0);
  if (custo > limite) return 'Passou do limite: ' + custo + ' de ' + limite + '.';
  if (!custo) return 'Escolha ao menos um objeto.';
  const celula = tamanhoDaCelula();
  let i = 0;
  for (const [k, n] of Object.entries(quantos))
    for (let j = 0; j < n; j++) {
      const m = objetoAnimadoMonstro(k, st, nivel),
        tam = TAMANHO_EM_QUADRADOS[m.tam] || 1,
        angulo = (i++ * Math.PI) / 3,
        q = { x: eu.x + Math.cos(angulo) * celula * (1 + tam / 2), y: eu.y + Math.sin(angulo) * celula * (1 + tam / 2), tam };
      encaixaNaGrade(q);
      await novoToken({
        dono: usuarioLogado.id,
        nome: m.nome + ' de ' + (ficha.nome || '?'),
        cor: '#8a6d3b',
        img: arteDoMonstro(m),
        tam,
        x: Math.max(0, Math.min(larguraDoMapa(), q.x)),
        y: Math.max(0, q.y),
        dados: {
          mon: m,
          hp: m.pv,
          max: m.pv,
          ca: m.ca,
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
