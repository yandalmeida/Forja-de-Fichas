/* ---- invocações: Invocar Fera, Fada, Morto-Vivo, Elemental, Celestial, Aberração, Constructo, Corruptor e Gerado das Sombras.
   Conjurar na mesa cria o token do espírito ao lado de quem conjurou, com a ficha montada no formato dos monstros (dados.mon):
   CA, PV, ataques e ataques múltiplos escalam com o círculo usado. O espírito some quando a concentração acaba ou quando
   chega a 0 PV (concMinha). Dados do token: invDe (ficha), invMag (magia), invSrc (token de quem conjurou), ts.
   Fichas tiradas dos textos próprios do site (magtxt.js). ---- */
const INV_MAG = {
  'invocar fera': {
    nv: 2,
    esp: 'Espírito Bestial',
    tam: 'Pequeno',
    tipoM: 'Fera',
    ca: 11,
    pv: 20,
    pvF: { Terra: 30, Água: 30 },
    por: 5,
    at: { for: 18, des: 11, con: 16, int: 4, sab: 14, car: 5 },
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    formas: {
      Ar: { desl: '9 m, Voo 18 m', tr: [['Voo Rasante', 'Não provoca Ataques de Oportunidade ao voar para fora do alcance de um inimigo.']] },
      Terra: {
        desl: '9 m, Escalada 9 m',
        tr: [['Táticas de Matilha', 'Vantagem no ataque se um aliado dele, não Incapacitado, estiver a até 1,5 m do alvo.']]
      },
      Água: {
        desl: '9 m, Natação 9 m',
        tr: [
          ['Táticas de Matilha', 'Vantagem no ataque se um aliado dele, não Incapacitado, estiver a até 1,5 m do alvo.'],
          ['Respirar na Água', 'Só respira debaixo d’água.']
        ]
      }
    },
    ac: [{ n: 'Dilacerar', d: '1d8', k: 4, td: 'Perfurante' }]
  },
  'invocar fada': {
    nv: 3,
    esp: 'Espírito Feérico',
    tam: 'Pequeno',
    tipoM: 'Fada',
    ca: 12,
    pv: 30,
    por: 10,
    at: { for: 13, des: 16, con: 14, int: 14, sab: 11, car: 16 },
    imuC: 'Enfeitiçado',
    sent: 'Visão no escuro 18 m',
    idi: 'Silvestre, entende os idiomas que você fala',
    desl: '9 m, Voo 9 m',
    formas: {
      Furioso: { bo: 'Teletransporta-se até 9 m e tem Vantagem no próximo ataque antes do fim do turno.' },
      Alegre: {
        bo: 'Teletransporta-se até 9 m; uma criatura a até 3 m faz SAB contra a CD das suas magias ' + 'ou fica Enfeitiçada por 1 minuto ou até sofrer dano.'
      },
      Travesso: { bo: 'Teletransporta-se até 9 m e enche de Escuridão mágica um cubo de 3 m a até 1,5 m ' + 'dele, até o fim do próximo turno dele.' }
    },
    ac: [{ n: 'Lâmina Feérica', d: '2d6', k: 3, td: 'Energia' }],
    boN: 'Passo Feérico'
  },
  'invocar morto-vivo': {
    nv: 3,
    esp: 'Espírito Morto-vivo',
    tam: 'Médio',
    tipoM: 'Morto-vivo',
    ca: 11,
    pv: 30,
    pvF: { Esquelético: 20 },
    por: 10,
    at: { for: 12, des: 16, con: 15, int: 4, sab: 10, car: 9 },
    imu: 'Necrótico, Veneno',
    imuC: 'Amedrontado, Envenenado, Exaustão, Paralisado',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    desl: '9 m',
    formas: {
      Fantasmagórico: {
        desl: '9 m, Voo 12 m (pairando)',
        tr: [
          [
            'Passagem Incorpórea',
            'Atravessa criaturas e objetos como Terreno Difícil; se terminar o turno dentro de ' + 'um objeto, sai e sofre 1d10 de Energia a cada 1,5 m.'
          ]
        ],
        ac: [{ n: 'Toque Mortal', d: '1d8', k: 3, td: 'Necrótico', t: 'O alvo fica Amedrontado até o fim do próximo turno dele.' }]
      },
      Pútrido: {
        tr: [
          [
            'Aura Pestilenta',
            'Quem começa o turno a até 1,5 m dele (exceto você) faz CON contra a CD das suas magias ' + 'ou fica Envenenado até o início do próximo turno.'
          ]
        ],
        ac: [{ n: 'Garra Podre', d: '1d6', k: 3, td: 'Cortante', t: 'Se o alvo estiver Envenenado, fica Paralisado até o fim do próximo turno dele.' }]
      },
      Esquelético: { ac: [{ n: 'Raio Tumular', d: '2d4', k: 3, td: 'Necrótico', al: 'distância 45 m' }] }
    }
  },
  'invocar elemental': {
    nv: 4,
    esp: 'Espírito Elemental',
    tam: 'Médio',
    tipoM: 'Elemental',
    ca: 11,
    pv: 50,
    por: 10,
    at: { for: 18, des: 15, con: 17, int: 4, sab: 10, car: 16 },
    imu: 'Veneno',
    imuC: 'Envenenado, Exaustão, Paralisado, Petrificado',
    sent: 'Visão no escuro 18 m',
    idi: 'Primordial, entende os idiomas que você conhece',
    formas: {
      Ar: {
        desl: '12 m, Voo 12 m (pairando)',
        res: 'Elétrico, Trovejante',
        td: 'Elétrico',
        tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']]
      },
      Terra: { desl: '12 m, Escavação 12 m', res: 'Cortante, Perfurante', td: 'Concussão' },
      Fogo: { desl: '12 m', imu: 'Fogo, Veneno', td: 'Fogo', tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']] },
      Água: { desl: '12 m, Natação 12 m', res: 'Ácido', td: 'Frio', tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']] }
    },
    ac: [{ n: 'Pancada', d: '1d10', k: 4, td: '*' }]
  },
  'invocar celestial': {
    nv: 5,
    esp: 'Espírito Celestial',
    tam: 'Grande',
    tipoM: 'Celestial',
    ca: 11,
    pv: 40,
    por: 10,
    at: { for: 16, des: 14, con: 16, int: 10, sab: 14, car: 16 },
    res: 'Radiante',
    imuC: 'Amedrontado, Enfeitiçado',
    sent: 'Visão no escuro 18 m',
    idi: 'Celestial, entende os idiomas que você conhece',
    desl: '9 m, Voo 12 m',
    tr: [['Toque Curativo (1/dia)', 'Toca outra criatura, que recupera 2d8 + nível da magia PV.']],
    formas: {
      Vingador: { ac: [{ n: 'Arco Radiante', d: '2d6', k: 2, td: 'Radiante', al: 'distância 180 m' }] },
      Defensor: {
        caX: 2,
        ac: [{ n: 'Maça Radiante', d: '1d10', k: 3, td: 'Radiante', t: 'Ele ou outra criatura que ele vê a até 3 m do alvo ganha 1d10 PV temporários.' }]
      }
    }
  },
  'invocar aberração': {
    nv: 4,
    esp: 'Espírito Aberrante',
    tam: 'Médio',
    tipoM: 'Aberração',
    ca: 11,
    pv: 40,
    por: 10,
    at: { for: 16, des: 10, con: 15, int: 16, sab: 10, car: 6 },
    imu: 'Psíquico',
    sent: 'Visão no escuro 18 m',
    idi: 'Dialeto Subterrâneo, entende os idiomas que você conhece',
    desl: '9 m',
    formas: {
      Observador: { desl: '9 m, Voo 9 m (pairando)', ac: [{ n: 'Raio Ocular', d: '1d8', k: 3, td: 'Psíquico', al: 'distância 45 m' }] },
      'Devorador de Mentes': {
        tr: [
          [
            'Aura Sussurrante',
            'No início do turno dele, se não estiver Incapacitado, cada criatura a até 1,5 m (exceto ' +
              'você) faz SAB contra a CD das suas magias ou sofre 2d6 psíquico.'
          ]
        ],
        ac: [{ n: 'Pancada Psíquica', d: '1d8', k: 3, td: 'Psíquico' }]
      },
      Slaad: {
        tr: [['Regeneração', 'Recupera 5 PV no início do turno dele se tiver ao menos 1.']],
        ac: [{ n: 'Garra', d: '1d10', k: 3, td: 'Cortante', t: 'O alvo não pode recuperar PV até o início do próximo turno do espírito.' }]
      }
    }
  },
  'invocar constructo': {
    nv: 4,
    esp: 'Espírito Constructo',
    tam: 'Médio',
    tipoM: 'Constructo',
    ca: 13,
    pv: 40,
    por: 15,
    at: { for: 18, des: 10, con: 18, int: 14, sab: 11, car: 5 },
    res: 'Veneno',
    imuC: 'Amedrontado, Enfeitiçado, Envenenado, Exaustão, Paralisado',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você conhece',
    desl: '9 m',
    formas: {
      Barro: {
        re: [
          [
            'Revide Furioso',
            'Quando sofre dano de uma criatura, faz uma Pancada contra ela se puder; senão, anda ' +
              'até metade do deslocamento na direção dela sem provocar Ataques de Oportunidade.'
          ]
        ]
      },
      Metal: { tr: [['Corpo Aquecido', 'Quem acerta o espírito corpo a corpo, ou começa o turno agarrado com ele, sofre 1d10 de fogo.']] },
      Pedra: {
        tr: [
          [
            'Letargia Pétrea',
            'Quando uma criatura que ele vê começa o turno a até 3 m, pode exigir SAB contra a ' +
              'CD das suas magias: se falhar, até o próximo turno dela, sem Ataques de Oportunidade ' +
              'e com metade do deslocamento.'
          ]
        ]
      }
    },
    ac: [{ n: 'Pancada', d: '1d8', k: 4, td: 'Concussão' }]
  },
  'invocar corruptor': {
    nv: 6,
    esp: 'Espírito Corruptor',
    tam: 'Grande',
    tipoM: 'Corruptor',
    ca: 12,
    pv: 50,
    pvF: { Diabo: 40, Yugoloth: 60 },
    por: 15,
    at: { for: 13, des: 16, con: 15, int: 10, sab: 10, car: 16 },
    res: 'Fogo',
    imu: 'Veneno',
    imuC: 'Envenenado',
    sent: 'Visão no escuro 18 m',
    idi: 'Abissal, Infernal, telepatia 18 m',
    tr: [['Resistência à Magia', 'Vantagem nas salvaguardas contra magias e outros efeitos mágicos.']],
    formas: {
      Demônio: {
        desl: '12 m, Escalada 12 m',
        tr: [
          [
            'Estertor',
            'Ao chegar a 0 PV ou quando a magia acaba, explode: quem estiver a até 3 m faz DES ' +
              'contra a CD das suas magias, 2d10 + nível da magia de fogo (metade se passar).'
          ]
        ],
        ac: [{ n: 'Mordida', d: '1d12', k: 3, td: 'Necrótico' }]
      },
      Diabo: {
        desl: '12 m, Voo 18 m',
        tr: [['Visão do Diabo', 'Escuridão mágica não atrapalha a Visão no escuro dele.']],
        ac: [{ n: 'Lançar Chama', d: '2d6', k: 3, td: 'Fogo', al: 'distância 45 m' }]
      },
      Yugoloth: {
        desl: '12 m',
        ac: [{ n: 'Garras', d: '1d8', k: 3, td: 'Cortante', t: 'Depois do ataque, acertando ou não, pode se teletransportar até 9 m.' }]
      }
    }
  },
  'invocar gerado das sombras': {
    nv: 3,
    esp: 'Espírito das Sombras',
    tam: 'Médio',
    tipoM: 'Monstruosidade',
    ca: 11,
    pv: 35,
    por: 15,
    at: { for: 13, des: 16, con: 15, int: 4, sab: 10, car: 16 },
    res: 'Necrótico',
    imuC: 'Amedrontado',
    sent: 'Visão no escuro 36 m',
    idi: 'entende os idiomas que você fala',
    desl: '12 m',
    tr: [
      [
        'Grito Pavoroso (1/dia)',
        'Cada criatura a até 9 m faz SAB contra a CD das suas magias ou fica Amedrontada por ' + '1 minuto (repete no fim de cada turno).'
      ]
    ],
    formas: {
      Fúria: { tr: [['Frenesi de Terror', 'Vantagem nos ataques contra criaturas Amedrontadas.']] },
      Desespero: { tr: [['Peso da Mágoa', 'Quem começa o turno a até 1,5 m dele (exceto você) perde 6 m de deslocamento até o início do próximo turno.']] },
      Medo: { tr: [['Furtividade nas Sombras', 'Em penumbra ou escuridão, pode Esconder como ação bônus.']] }
    },
    ac: [{ n: 'Rasgo Gélido', d: '1d12', k: 3, td: 'Frio' }]
  }
};
const INV_EN = {
  'summon beast': 'invocar fera',
  'summon fey': 'invocar fada',
  'summon undead': 'invocar morto-vivo',
  'summon elemental': 'invocar elemental',
  'summon celestial': 'invocar celestial',
  'summon aberration': 'invocar aberração',
  'summon construct': 'invocar constructo',
  'summon fiend': 'invocar corruptor',
  'summon shadowspawn': 'invocar gerado das sombras'
};
const invChave = n => {
  n = String(n || '')
    .trim()
    .toLowerCase();
  return INV_MAG[n] ? n : INV_EN[n] || null;
};
/* ficha do espírito no formato dos monstros (o mesmo de srdmon.js), para o card e os ataques do token funcionarem como os de um monstro */
function invMon(k, forma, lv, st) {
  const D = INV_MAG[k],
    F_ = (D.formas || {})[forma] || {},
    n = Math.max(D.nv, +lv || D.nv),
    tdF = F_.td;
  const ac = (F_.ac || D.ac).map(a => ({
    n: a.n,
    atk: st.atk,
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
function invFormaHTML(k, lv, nome) {
  const D = INV_MAG[k];
  return (
    `<h3>✨ ${esc(D.esp)}</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Escolha a forma do espírito (${lv}º círculo). Ele aparece` +
    ` ao seu lado, age logo depois de você e some quando a concentração acaba ou quando chega a 0 PV.</p>` +
    `<div class="grid" style="display:grid;gap:8px">${Object.keys(D.formas)
      .map(fm => {
        const m = invMon(k, fm, lv, { atk: 0 });
        return (
          `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px" data-a="invforma"` +
          ` data-k="${esc(k)}" data-v="${esc(fm)}" data-l="${lv}" data-n="${esc(nome)}">` +
          `<b>${esc(fm)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br><small class="mute">${esc(m.ac.map(a => a.n + ' ' + a.dano + ' ' + a.td.toLowerCase()).join(' · '))}</small>` +
          `</button>`
        );
      })
      .join('')}</div>`
  );
}
async function invCria(f, lv, k, forma, nome) {
  const eu = aoeMeuTok(),
    D = INV_MAG[k];
  if (!SES || !eu || !D || MP.v2 === false || sesCpr(SES) || !$('#mapa')) return;
  lv = Math.max(D.nv, +lv || D.nv);
  if (!forma || !D.formas[forma]) {
    setTimeout(() => modal(invFormaHTML(k, lv, nome || k)), 80);
    return;
  }
  let st = { atk: 0, dc: 10 };
  try {
    const cc = calc(f),
      sp = (f.magias || []).find(m => invChave(m.nome) === k) || {};
    st = spStats(f, cc, sp);
  } catch (e) {}
  const m = invMon(k, forma, lv, st),
    c = mpCel(),
    tam = MP_TAMV[m.tam] || 1,
    x = Math.max(0, Math.min(mpW(), eu.x + ((tam + (+eu.tam || 1)) / 2) * c)),
    y = eu.y,
    mag = nome || k;
  const dd = { mon: m, hp: m.pv, max: m.pv, ca: m.ca, temp: 0, cond: [], pub: true, invDe: f.id, invMag: mag, invSrc: eu.id, ts: Date.now() };
  const velho = [...MP.toks.values()].find(t => t.dados && t.dados.invSrc === eu.id && t.dados.invMag === mag && mpPode(t));
  if (velho) {
    const q = { x, y, tam };
    mpSnap(q);
    velho.x = q.x;
    velho.y = q.y;
    movGrava(velho);
    await mpDadosSalva(velho, dd);
  } else if (
    !(await mpNovoTok({
      dono: SBuser.id,
      nome: m.nome + ' de ' + (f.nome || '?'),
      cor: '#7c5cbf',
      img: tkaMon(m),
      tam,
      x,
      y,
      dados: { ...dd, and: andDe(eu) || undefined }
    }))
  )
    return;
  invIni(eu, mag);
  sesAvisoTxt(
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
function invIni(eu, mag) {
  if (!iniLigada()) return;
  const t = [...MP.toks.values()].find(x => x.dados && x.dados.invSrc === eu.id && x.dados.invMag === mag);
  if (!t) return;
  const E_ = iniEnts();
  if (E_.some(e => entTem(e, t))) return;
  const meu = E_.find(e => e.dados.u === SBuser.id || e.dados.tok === eu.id);
  if (!meu) return;
  moSalva({
    id: 'ie-' + SES.id + '-' + t.id,
    tipo: 'ie',
    dono: SBuser.id,
    dados: { n: nomeVisto(t), v: +meu.dados.v || 0, d: (+meu.dados.d || 0) - 0.5, tok: t.id }
  });
}
/* some quando a concentração acaba ou quando chega a 0 PV (chamado por concMinha) */
function invVigia(mt, f) {
  if (!mt || !f || !MP.toks) return;
  const fora = [...MP.toks.values()].filter(t => {
    const d = t.dados || {};
    return d.invSrc === mt.id && d.invMag && mpPode(t) && Date.now() - (+d.ts || 0) > 3000 && ((f.conc || '') !== d.invMag || (+d.hp || 0) <= 0);
  });
  if (fora.length) {
    tokApagar(fora.map(t => t.id));
    sesAvisoTxt('✨ ' + fora.map(t => nomeVisto(t)).join(', ') + ' desapareceu' + (fora.length > 1 ? 'ram' : '') + '.');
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
function companheiroMon(f, c, tipo) {
  const D = COMPANHEIROS[tipo],
    n = nvCl(f, 'patrulheiro'),
    sab = c.m.sab,
    pv = (D.pv || 5) + (D.pv || 5) * n,
    atk = c.pb + sab,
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
    r: 'Companheiro Primitivo de ' + (f.nome || 'patrulheiro') + ' (' + n + 'º nível)'
  };
}
function companheiroHTML(f, c) {
  const botoes = Object.entries(COMPANHEIROS)
    .map(([k, D]) => {
      const m = companheiroMon(f, c, k);
      return (
        `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px" data-a="compcria" data-v="${k}">` +
        `<b>${esc(D.n)}</b> · CA ${m.ca}, ${m.pv} PV, ${esc(m.desl)}<br><small class="mute">${esc(m.ac[0].n + ' +' + m.ac[0].atk + ' · ' + m.ac[0].dano)}</small></button>`
      );
    })
    .join('');
  return `<h3>Companheiro Primitivo</h3><p class="mute" style="font-size:13px;margin:0 0 10px">A fera aparece ao seu lado no mapa. Trocar de fera, só no descanso longo.</p><div style="display:grid;gap:8px">${botoes}</div>`;
}
async function companheiroCria(f, tipo) {
  const eu = aoeMeuTok();
  if (!SES || !eu || !$('#mapa')) return sesAvisoTxt('Abra a mesa e ponha o seu token no mapa para chamar o companheiro.');
  const c = calc(f),
    m = companheiroMon(f, c, tipo),
    cel = mpCel(),
    x = Math.max(0, Math.min(mpW(), eu.x + cel)),
    y = eu.y;
  const dd = { mon: m, hp: m.pv, max: m.pv, ca: m.ca, temp: 0, cond: [], pub: true, compDe: f.id, compSrc: eu.id, ts: Date.now() };
  const velho = [...MP.toks.values()].find(t => t.dados && t.dados.compSrc === eu.id && mpPode(t));
  if (velho) await mpDadosSalva(velho, dd);
  else if (
    !(await mpNovoTok({
      dono: SBuser.id,
      nome: m.nome + ' de ' + (f.nome || '?'),
      cor: '#3f8f4f',
      img: tkaMon(m),
      tam: 1,
      x,
      y,
      dados: { ...dd, and: andDe(eu) || undefined }
    }))
  )
    return;
  sesAvisoTxt(
    '🌿 ' + m.nome + ' está ao seu lado: CA ' + m.ca + ', ' + m.pv + ' PV, ' + m.desl + '. ' + m.ac[0].n + ' +' + m.ac[0].atk + ' (' + m.ac[0].dano + ').'
  );
}

/* ---- comandar o Companheiro Primitivo: gasta a sua ação bônus e abre o Golpe da Fera do token dela
   (no 11º, Fúria Bestial: a ficha dela tem Ataques Múltiplos, então o golpe vale duas vezes na mesma ação). ---- */
function companheiroDoMeuToken() {
  const eu = aoeMeuTok();
  return eu ? [...MP.toks.values()].find(t => t.dados && t.dados.compSrc === eu.id && mpPode(t)) : null;
}
function companheiroComanda() {
  const eu = aoeMeuTok(),
    fera = companheiroDoMeuToken();
  if (!SES || !eu) return sesAvisoTxt('Abra a mesa e ponha o seu token no mapa.');
  if (!fera) return sesAvisoTxt('Chame o companheiro primeiro (botão Companheiro).');
  ecoPede('bo', g => {
    ecoGasta(g, eu);
    abreAtaqueDoToken(fera, 0);
  });
}
// abre o ataque i da ficha de monstro de um token seu, como se você clicasse no card dele
function abreAtaqueDoToken(t, i) {
  const mon = (t.dados || {}).mon;
  if (!mon || !(mon.ac || [])[i]) return;
  MONX['tk_' + t.id] = { ...MON0(), ...mon, id: 'tk_' + t.id, nome: nomeVisto(t) };
  if (!MP.alvos || !MP.alvos.size) sesAvisoTxt('🌿 ' + nomeVisto(t) + ': marque o alvo (🎯) e use o ataque no card dela.');
  else act.monatk({ dataset: { id: 'tk_' + t.id, g: 'ac', i: String(i) } });
}

/* ---- Animar Objetos (regras de 2024): até o seu modificador de conjuração em objetos (Médio ou menor = 1, Grande = 2, Enorme = 3).
   Cada um vira um token com a ficha de Objeto Animado; somem quando a concentração acaba ou a 0 PV (invVigia, pelo invMag). ---- */
const OBJETOS_ANIMADOS = {
  medio: { n: 'Médio ou menor', tam: 'Médio', custo: 1, pv: 10, d: '1d4', soma: false, sobe: '1d4' },
  grande: { n: 'Grande', tam: 'Grande', custo: 2, pv: 20, d: '2d6', soma: true, sobe: '1d6' },
  enorme: { n: 'Enorme', tam: 'Enorme', custo: 3, pv: 40, d: '2d12', soma: true, sobe: '1d12' }
};
function objetoAnimadoMon(tamanho, st, lv) {
  const D = OBJETOS_ANIMADOS[tamanho],
    acima = Math.max(0, (+lv || 5) - 5),
    extra = acima ? '+' + acima + D.sobe.slice(1) : '',
    soma = 3 + (D.soma ? +st.md || 0 : 0);
  return {
    ...MON0(),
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
    r: 'Animar Objetos (' + (+lv || 5) + 'º círculo)'
  };
}
function animarObjetosHTML(f, lv, nome) {
  const st = animarObjetosStats(f, nome),
    limite = Math.max(1, +st.md || 1);
  const linha = ([k, D]) => {
    const m = objetoAnimadoMon(k, st, lv);
    return (
      `<label class="row" style="justify-content:space-between;gap:10px"><span><b>${esc(D.n)}</b> (vale ${D.custo}) · ${m.pv} PV, CA 15<br>` +
      `<small class="mute">Pancada +${m.ac[0].atk} · ${esc(m.ac[0].dano)} de energia</small></span>` +
      `<input type="number" min="0" max="${limite}" value="${k === 'medio' ? limite : 0}" data-obj="${k}" style="width:64px" aria-label="Quantos ${esc(D.n)}"></label>`
    );
  };
  return (
    `<h3>🪑 Animar Objetos</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Você anima até ${limite} ponto(s) de objetos ` +
    `(o seu modificador de conjuração). Eles aparecem ao seu lado e somem quando a concentração acaba.</p>` +
    `<div style="display:grid;gap:10px">${Object.entries(OBJETOS_ANIMADOS).map(linha).join('')}</div>` +
    `<p id="objAviso" class="mute" role="status" style="font-size:13px"></p>` +
    `<button class="btn pri" data-a="objanima" data-l="${+lv || 5}" data-n="${esc(nome)}">Animar</button>`
  );
}
function animarObjetosStats(f, nome) {
  try {
    const sp = (f.magias || []).find(m => String(m.nome).toLowerCase() === String(nome).toLowerCase()) || {};
    return spStats(f, calc(f), sp);
  } catch (e) {
    return { atk: 0, md: 1 };
  }
}
async function animarObjetosCria(f, lv, nome, quantos) {
  const eu = aoeMeuTok();
  if (!SES || !eu || !$('#mapa')) return sesAvisoTxt('Abra a mesa e ponha o seu token no mapa.');
  const st = animarObjetosStats(f, nome),
    limite = Math.max(1, +st.md || 1),
    custo = Object.entries(quantos).reduce((s, [k, n]) => s + OBJETOS_ANIMADOS[k].custo * n, 0);
  if (custo > limite) return 'Passou do limite: ' + custo + ' de ' + limite + '.';
  if (!custo) return 'Escolha ao menos um objeto.';
  const c = mpCel();
  let i = 0;
  for (const [k, n] of Object.entries(quantos))
    for (let j = 0; j < n; j++) {
      const m = objetoAnimadoMon(k, st, lv),
        tam = MP_TAMV[m.tam] || 1,
        angulo = (i++ * Math.PI) / 3,
        q = { x: eu.x + Math.cos(angulo) * c * (1 + tam / 2), y: eu.y + Math.sin(angulo) * c * (1 + tam / 2), tam };
      mpSnap(q);
      await mpNovoTok({
        dono: SBuser.id,
        nome: m.nome + ' de ' + (f.nome || '?'),
        cor: '#8a6d3b',
        img: tkaMon(m),
        tam,
        x: Math.max(0, Math.min(mpW(), q.x)),
        y: Math.max(0, q.y),
        dados: {
          mon: m,
          hp: m.pv,
          max: m.pv,
          ca: m.ca,
          temp: 0,
          cond: [],
          pub: true,
          invDe: f.id,
          invMag: nome,
          invSrc: eu.id,
          ts: Date.now(),
          and: andDe(eu) || undefined
        }
      });
    }
  sesAvisoTxt('🪑 ' + i + ' objeto(s) animado(s). Use a ação bônus (botão Comandar objetos, na ficha) para eles atacarem.');
  return '';
}
